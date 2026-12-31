#!/usr/bin/env node
/**
 * Story 46.2 (Rules #36, #54, #55; DW-799, spine convention "Fixtures captured from IRIS") -- captures the stored object
 * code (`^rOBJ`) of the fixture routines of the `iris_routine_objcode` decoder, in the shape the `GET /routine/objcode`
 * route returns, and writes it to `src/__tests__/fixtures/robj-captures.json`.
 *
 *   node packages/iris-dev-mcp/scripts/capture-robj-fixtures.mjs --state <throwaway state file>
 *
 * Every fixture is code this repository authors: the session creates the classes and the routine below, compiles them in
 * HSCUSTOM, reads their `^rOBJ` and deletes them again. No InterSystems routine or class is read, so no InterSystems object
 * code is committed. Behaviour on system routines is proven live only, by the armed gate, on decoded fields.
 *
 * There is no default target: `--state` names a throwaway container started with `scripts/throwaway-iris.mjs up`, and the
 * capture runs through `scripts/throwaway-iris.mjs session --namespace HSCUSTOM` against it, never against any other
 * instance. The script fails if any authored class or routine, or its object code, is still there afterwards.
 *
 * What it does, per fixture: resolves the name as the route does (a routine with object code, else a class with `.0` to
 * `.15` code routines), then writes one marker line per field: the stored value as base64 (`Base64Encode(value, 1)`), its
 * length, each first-level subnode with a value (name, length, base64 of the first 256 characters), the `^rINDEX` OBJ entry
 * and the `GetRoutineDest` result. Fields are separated by `|`. The session output must hold no carriage return, every
 * base64 value must decode to its stated length, and a fixture that resolves to nothing fails the script by name. The JSON
 * file is written only after the script has parsed its own output back. Nothing in it is edited by hand.
 *
 * Which authored source yields which stored shape (probed on IRIS 2026.2 Build 221U, recorded in the story spec):
 *  - `ZZ46ObjFixture.Sample`: three small class methods, a `.0`/`.1` pair, one segment.
 *  - `ZZ46ObjFixtureRtn`: a routine (MAC), resolved as a routine, one segment, subnodes `INT` and `MAC`.
 *  - `ZZ46ObjFixture.Mv`: a method written in `mvbasic` makes a third code routine, `.2`.
 *  - `ZZ46ObjFixture.Large`: nine methods, each returning a 21,000-character pseudo-random printable literal; the payload
 *    crosses the 65,536-byte segment size, so there are several Zstandard segments.
 *  - `ZZ46ObjFixture.Raw`: the same three large literals plus one method returning 4,000 pseudo-random characters above
 *    U+00FF (about 8,000 bytes that do not compress): the last segment is stored raw (storage method 0).
 *  - `ZZ46ObjFixture.Deployed`: two small methods, compiled and then deployed (`$System.OBJ.MakeClassDeployed`), so the class
 *    has object code and no method source.
 * The literals come from a fixed-seed linear congruential generator, so a recapture produces the same sources.
 */

import { execFileSync } from "node:child_process";
import { closeSync, mkdtempSync, openSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "..", "..", "..");
const throwaway = path.join(repoRoot, "scripts", "throwaway-iris.mjs");
const outFile = path.join(here, "..", "src", "__tests__", "fixtures", "robj-captures.json");

/** The small authored class: a `.0`/`.1` pair in one segment. */
export const USER_CLASS = "ZZ46ObjFixture.Sample";

/** The marker its `Greet` method returns, so a test can find it in the decompressed payload. */
export const USER_MARKER = "ZZ46-OBJ-FIXTURE-MARKER";

/** The authored routine (MAC). */
export const ROUTINE_NAME = "ZZ46ObjFixtureRtn";

/** The authored class with an `mvbasic` method, which has a `.2` code routine. */
export const MV_CLASS = "ZZ46ObjFixture.Mv";

/** The authored class whose payload crosses the segment size. */
export const LARGE_CLASS = "ZZ46ObjFixture.Large";

/** The authored class whose last segment is stored raw. */
export const RAW_CLASS = "ZZ46ObjFixture.Raw";

/** The authored class that is deployed after it is compiled. */
export const DEPLOYED_CLASS = "ZZ46ObjFixture.Deployed";

/** The fixtures: `id` and the name the route is asked for. Every one is created by the session and deleted again. */
export const FIXTURES = [
  { id: "user-pair", name: USER_CLASS },
  { id: "routine", name: ROUTINE_NAME },
  { id: "mvbasic", name: MV_CLASS },
  { id: "multi-segment", name: LARGE_CLASS },
  { id: "raw-segment", name: RAW_CLASS },
  { id: "deployed", name: DEPLOYED_CLASS },
];

/** Marker lines start with this prefix and separate their fields with `|`. */
const MARK = "@@ZZ46|";

/** Quote `text` as an ObjectScript string literal. */
function objectScriptString(text) {
  return `"${text.replace(/"/g, '""')}"`;
}

/** The ObjectScript that writes every field line of the routine named by the local `r` of fixture `f`. */
const EMIT_ROUTINE =
  `Write !,"${MARK}ROUTINE|",f,"|",r ` +
  `Set v=$Get(^rOBJ(r)) ` +
  `Write !,"${MARK}STORED|",f,"|",r,"|",$Length(v),"|",$System.Encryption.Base64Encode(v,1) ` +
  `Set s="" For { Set s=$Order(^rOBJ(r,s)) Quit:s=""  If $Data(^rOBJ(r,s))#2 { Set sv=$Get(^rOBJ(r,s)) ` +
  `Write !,"${MARK}SUB|",f,"|",r,"|",s,"|",$Length(sv),"|",$System.Encryption.Base64Encode($Extract(sv,1,256),1) } } ` +
  `Set x=$Get(^rINDEX(r,"OBJ")) ` +
  `Write !,"${MARK}INDEX|",f,"|",r,"|",$ListValid(x),"|",$ListGet(x,1),"|",$ListGet(x,2) ` +
  `Write !,"${MARK}DEST|",f,"|",r,"|",##class(%SYS.Namespace).GetRoutineDest($Namespace,r,"OBJ")`;

/**
 * The linear congruential step of the literal generators (the classic `1103515245`/`12345` pair, modulo 2^31). The character
 * is taken from the high bits, `seed\65536`, which are the well-mixed ones.
 */
const LCG_STEP = "Set seed=(seed*1103515245+12345)#2147483648";

/** ObjectScript that leaves `length` pseudo-random printable ASCII characters (35 to 126, never a quote) in the local `s`. */
const asciiLiteral = (length) =>
  `Set s="" For j=1:1:${length} { ${LCG_STEP} Set s=s_$Char(35+(seed\\65536#92)) }`;

/** ObjectScript that leaves `length` pseudo-random characters of U+0100 to U+80FF (none is a surrogate) in the local `s`. */
const wideLiteral = (length) =>
  `Set s="" For j=1:1:${length} { ${LCG_STEP} Set s=s_$Char(256+(seed\\65536#55000)) }`;

/**
 * The authored classes. `methods` are written out as they are; `literals` are groups of generated methods, each
 * `Quit "<literal>"`, named `<prefix><n>`. `deploy` deploys the class after its compile.
 */
const AUTHORED_CLASSES = [
  {
    name: USER_CLASS,
    methods: [
      { name: "Add", spec: "a,b", body: "    Quit a+b" },
      { name: "Greet", spec: "", body: `    Quit "${USER_MARKER}"` },
      { name: "Three", spec: "a,b,c", body: "    Quit a_b_c" },
    ],
    literals: [],
  },
  {
    name: MV_CLASS,
    methods: [
      { name: "Plain", spec: "", body: "    Quit 1" },
      { name: "Mv", spec: "", body: "RETURN 2", language: "mvbasic", returnType: "%String" },
    ],
    literals: [],
  },
  {
    name: LARGE_CLASS,
    seed: 20261130,
    methods: [],
    literals: [{ prefix: "A", count: 9, kind: "ascii", length: 21000 }],
  },
  {
    name: RAW_CLASS,
    seed: 20261131,
    methods: [],
    literals: [
      { prefix: "A", count: 3, kind: "ascii", length: 21000 },
      { prefix: "W", count: 1, kind: "wide", length: 4000 },
    ],
  },
  {
    name: DEPLOYED_CLASS,
    methods: [
      { name: "Add", spec: "a,b", body: "    Quit a+b" },
      { name: "Name", spec: "", body: '    Quit "ZZ46-OBJ-FIXTURE-DEPLOYED"' },
    ],
    literals: [],
    deploy: true,
  },
];

/** The authored routine: its MAC source lines. */
const ROUTINE_LINES = [`${ROUTINE_NAME} ; Story 46.2 object-code fixture`, " Quit", "Add(a,b) Quit a+b"];

/** The session lines that create, save and compile one authored class. */
function classLines(definition) {
  const cls = objectScriptString(definition.name);
  const lines = [
    `Do $System.OBJ.Delete(${cls},"-d")`,
    `Set c=##class(%Dictionary.ClassDefinition).%New(${cls}) Set c.Super="%RegisteredObject"` +
      (definition.seed === undefined ? "" : ` Set seed=${definition.seed}`),
  ];
  for (const method of definition.methods) {
    const language = method.language ? `,m.Language=${objectScriptString(method.language)}` : "";
    const returnType = method.returnType ? `,m.ReturnType=${objectScriptString(method.returnType)}` : "";
    lines.push(
      `Set m=##class(%Dictionary.MethodDefinition).%New() Set m.parent=c,m.Name=${objectScriptString(method.name)},` +
        `m.ClassMethod=1,m.FormalSpec=${objectScriptString(method.spec)}${language}${returnType} ` +
        `Do m.Implementation.WriteLine(${objectScriptString(method.body)})`,
    );
  }
  for (const group of definition.literals) {
    const generator = group.kind === "wide" ? wideLiteral(group.length) : asciiLiteral(group.length);
    lines.push(
      `For i=1:1:${group.count} { ${generator} Set m=##class(%Dictionary.MethodDefinition).%New() ` +
        `Set m.parent=c,m.Name=${objectScriptString(group.prefix)}_i,m.ClassMethod=1 ` +
        `Do m.Implementation.WriteLine("    Quit """_s_"""") }`,
    );
  }
  lines.push(`Set st=c.%Save() Write !,"${MARK}SAVE|",${cls},"|",st`);
  lines.push(`Set st=$System.OBJ.Compile(${cls},"ck-d") Write !,"${MARK}COMPILE|",${cls},"|",st`);
  if (definition.deploy) {
    // The open definition objects are dropped first, so the flag is read back from what is stored.
    lines.push(
      `Kill c,m Set st=$System.OBJ.MakeClassDeployed(${cls},"-d") ` +
        `Write !,"${MARK}DEPLOY|",${cls},"|",st,"|",##class(%Dictionary.ClassDefinition).%OpenId(${cls}).Deployed`,
    );
  }
  return lines;
}

/** The session lines that create, save and compile the authored routine. */
function routineLines() {
  const name = objectScriptString(`${ROUTINE_NAME}.MAC`);
  const lines = [
    `Do ##class(%Routine).Delete(${name})`,
    `Set r=##class(%Routine).%New(${name})`,
    ...ROUTINE_LINES.map((line) => `Do r.WriteLine(${objectScriptString(line)})`),
    `Set st=r.Save() Write !,"${MARK}SAVE|",${objectScriptString(ROUTINE_NAME)},"|",st`,
    `Set st=r.Compile("c-d") Write !,"${MARK}COMPILE|",${objectScriptString(ROUTINE_NAME)},"|",st`,
  ];
  return lines;
}

/** The session line that deletes everything authored for the fixture `name` and reports what is left of it. */
function cleanupLines(name) {
  const isRoutine = name === ROUTINE_NAME;
  const n = objectScriptString(name);
  const remove = isRoutine
    ? `Do ##class(%Routine).Delete(${objectScriptString(`${name}.MAC`)})`
    : `Do $System.OBJ.Delete(${n},"-d")`;
  const exists = isRoutine ? "0" : `##class(%Dictionary.ClassDefinition).%ExistsId(${n})`;
  const objNames = isRoutine ? [n] : [0, 1, 2].map((k) => objectScriptString(`${name}.${k}`));
  const data = objNames.map((x) => `$Data(^rOBJ(${x}))`).concat(objNames.map((x) => `$Data(^rINDEX(${x}))`)).join(`,"|",`);
  return [`${remove} Write !,"${MARK}LEFT|",${n},"|",${exists},"|",${data}`];
}

/** Only code this repository authors is created, read and deleted: a fixture name outside this family is refused. */
const AUTHORED_NAME = /^ZZ46Obj[A-Za-z0-9.]*$/;

/** The terminal commands of the capture session for `fixtures`. */
export function buildSessionScript(fixtures) {
  for (const { id, name } of fixtures) {
    if (!AUTHORED_NAME.test(name)) throw new Error(`${id}: '${name}' is not an authored ZZ46Obj name, and the session deletes what it creates`);
  }
  const lines = ['Write !,"@@ZZ46|ZV|",$ZV,"|",$Namespace'];
  const wanted = new Set(fixtures.map(({ name }) => name));
  for (const definition of AUTHORED_CLASSES) {
    if (wanted.has(definition.name)) lines.push(...classLines(definition));
  }
  if (wanted.has(ROUTINE_NAME)) lines.push(...routineLines());
  for (const { id, name } of fixtures) {
    const n = objectScriptString(name);
    lines.push(
      `Set f=${objectScriptString(id)},n=${n} ` +
        `Write !,"${MARK}FIXTURE|",f,"|",n,"|",##class(%Dictionary.ClassDefinition).%ExistsId(n),"|",$Select($Data(^rOBJ(n))#2:"routine",1:"class") ` +
        `If $Data(^rOBJ(n))#2 { Set r=n ${EMIT_ROUTINE} } ` +
        `Else { Set b=$zu(135,23,n) For k=0:1:15 { Set r=b_"."_k If $Data(^rOBJ(r))#2 { ${EMIT_ROUTINE} } } }`,
    );
  }
  for (const { name } of fixtures) lines.push(...cleanupLines(name));
  lines.push("Halt");
  return `${lines.join("\n")}\n`;
}

/** Decode a base64 value and check it against the stated length; returns the length. */
function checkBase64(id, routine, field, base64, statedLength) {
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(base64)) throw new Error(`${id} ${routine}: ${field} is not base64`);
  const length = Buffer.from(base64, "base64").length;
  if (length !== statedLength) {
    throw new Error(`${id} ${routine}: ${field} decodes to ${length} bytes, the session stated ${statedLength}`);
  }
  return length;
}

/** Parse the session output into `{zv, namespace, fixtures}`; throws on anything that does not match the capture contract. */
export function parseCapture(output, fixtures) {
  if (output.includes("\r")) throw new Error("the session output holds a carriage return");
  const rows = output
    .split("\n")
    .map((line) => {
      const at = line.indexOf(MARK);
      return at === -1 ? undefined : line.slice(at + MARK.length).split("|");
    })
    .filter((row) => row !== undefined);
  const zv = rows.find((row) => row[0] === "ZV");
  if (!zv) throw new Error("no $ZV line in the session output");
  for (const { name } of fixtures) {
    for (const kind of ["SAVE", "COMPILE"]) {
      const row = rows.find((candidate) => candidate[0] === kind && candidate[1] === name);
      if (!row || row[2] !== "1") {
        throw new Error(`${name}: ${kind.toLowerCase()} did not return 1 (${row ? row[2] : "no line"})`);
      }
    }
    if (AUTHORED_CLASSES.some((definition) => definition.name === name && definition.deploy)) {
      const row = rows.find((candidate) => candidate[0] === "DEPLOY" && candidate[1] === name);
      if (!row || row[2] !== "1" || row[3] !== "1") {
        throw new Error(`${name}: the class was not deployed (${row ? row.slice(2).join(",") : "no line"})`);
      }
    }
    const left = rows.find((row) => row[0] === "LEFT" && row[1] === name);
    if (!left || left.slice(2).some((value) => value !== "0")) {
      throw new Error(`${name} is still present after the capture (LEFT ${left ? left.slice(2).join(",") : "missing"})`);
    }
  }
  const captured = [];
  for (const { id, name } of fixtures) {
    const header = rows.filter((row) => row[0] === "FIXTURE" && row[1] === id);
    if (header.length !== 1) throw new Error(`${id}: expected one FIXTURE line, found ${header.length}`);
    const routines = [];
    const forFixture = rows.filter((row) => row[1] === id);
    for (const row of forFixture) {
      if (row[0] !== "ROUTINE") continue;
      const routine = row[2];
      const mine = forFixture.filter((candidate) => candidate[2] === routine);
      const stored = mine.find((candidate) => candidate[0] === "STORED");
      const index = mine.find((candidate) => candidate[0] === "INDEX");
      const dest = mine.find((candidate) => candidate[0] === "DEST");
      if (!stored || !index || !dest) throw new Error(`${id} ${routine}: an expected field line is missing`);
      const storedLength = Number(stored[3]);
      checkBase64(id, routine, "storedBase64", stored[4], storedLength);
      const subnodes = mine
        .filter((candidate) => candidate[0] === "SUB")
        .map((candidate) => {
          const length = Number(candidate[4]);
          const base64 = candidate[5];
          checkBase64(id, routine, `subnode ${candidate[3]}`, base64, Math.min(length, 256));
          return { name: candidate[3], length, base64 };
        });
      const indexEntry = index[3] === "1" ? { timestamp: index[4], size: Number(index[5]) } : null;
      const destText = dest.slice(3).join("|");
      const caret = destText.indexOf("^");
      routines.push({
        routine,
        storedBase64: stored[4],
        storedLength,
        subnodes,
        indexEntry,
        database: { system: caret === -1 ? "" : destText.slice(0, caret), directory: caret === -1 ? destText : destText.slice(caret + 1) },
      });
    }
    if (routines.length === 0) {
      throw new Error(`${id}: ${name} has no object code in the capture namespace (the fixture is missing, never dropped)`);
    }
    captured.push({
      id,
      name,
      resolvedAs: header[0][4],
      classDefined: header[0][3] === "1",
      routines,
    });
  }
  return { zv: zv.slice(1, -1).join("|"), namespace: zv[zv.length - 1], fixtures: captured };
}

/** `JSON.stringify` with two-space indentation and every character above U+007E written as a `\uXXXX` escape. */
export function toAsciiJson(value) {
  return JSON.stringify(value, null, 2).replace(
    /[\u007f-\uffff]/g,
    (ch) => `\\u${ch.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
}

function main(argv) {
  const at = argv.indexOf("--state");
  const state = at === -1 ? undefined : argv[at + 1];
  if (!state || state.startsWith("--") || argv.length !== 2) {
    process.stderr.write("usage: node packages/iris-dev-mcp/scripts/capture-robj-fixtures.mjs --state <throwaway state file>\n");
    return 2;
  }
  const dir = mkdtempSync(path.join(tmpdir(), "robj-capture-"));
  try {
    const script = path.join(dir, "capture.script");
    writeFileSync(script, buildSessionScript(FIXTURES), "utf8");
    // The session output goes to a file, not a pipe: the values are hundreds of kilobytes of base64.
    const outPath = path.join(dir, "session.out");
    const outFd = openSync(outPath, "w");
    try {
      execFileSync(
        process.execPath,
        [throwaway, "session", "--state", path.resolve(state), "--namespace", "HSCUSTOM", "--script", script],
        { stdio: ["ignore", outFd, "inherit"], timeout: 540_000 },
      );
    } finally {
      closeSync(outFd);
    }
    const parsed = parseCapture(readFileSync(outPath).toString("utf8"), FIXTURES);
    const document = {
      capturedWith: "node packages/iris-dev-mcp/scripts/capture-robj-fixtures.mjs --state <throwaway state file>",
      zv: parsed.zv,
      capturedAt: new Date().toISOString(),
      namespace: parsed.namespace,
      fixtures: parsed.fixtures,
    };
    const text = `${toAsciiJson(document)}\n`;
    if (JSON.stringify(JSON.parse(text)) !== JSON.stringify(document)) {
      throw new Error("the JSON file does not parse back to the captured document");
    }
    writeFileSync(outFile, text, "utf8");
    process.stdout.write(`wrote ${parsed.fixtures.length} fixtures to ${outFile}\n`);
    return 0;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`capture-robj-fixtures: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}
