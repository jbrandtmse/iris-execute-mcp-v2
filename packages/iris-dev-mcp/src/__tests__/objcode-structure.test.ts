/**
 * Story 46.3 (AC 46.3.1 - 46.3.4; AD-35; Rules #36, #54, #58) - the method table, string table and method blocks, offline.
 *
 * The inputs are the stored values of classes and routines AUTHORED IN THIS REPOSITORY (`ZZ46Obj*`, never InterSystems code;
 * DW-799), captured from a throwaway IRIS for Health 2026.2 (Build 221U) by
 * `capture-robj-fixtures.mjs` into `fixtures/robj-captures.json` and, with `--set structure`, into
 * `fixtures/robj-structure-captures.json`. Neither file is ever edited. The oracle of the method table comes from IRIS
 * (`%Dictionary.CompiledMethod`, read in the capture session) and from the authored sources the script exports, not from the
 * module under test. The damage cases are NOT committed: each is built here on a payload copy, by one named byte change.
 */

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { describe, it, expect, beforeAll } from "vitest";
import { decodeObjectCode, OBSERVED_IRIS_VERSION } from "../tools/objcode-decoder.js";
import {
  inspectStructure,
  type MethodBlock,
  type MethodRow,
  type PoolString,
  type RoutineStructure,
  type StructurePart,
  type StructureRoutine,
} from "../tools/objcode-structure.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const INFERRED = `IRIS ${OBSERVED_IRIS_VERSION}`;

interface CompiledMethod {
  name: string;
  argumentCount: number;
  classMethod: boolean;
  private: boolean;
  abstract: boolean;
  own: boolean;
}
interface Fixture {
  id: string;
  name: string;
  resolvedAs: string;
  routines: { routine: string; storedBase64: string }[];
  compiledMethods?: CompiledMethod[];
}
interface CaptureFile {
  capturedWith: string;
  zv: string;
  fixtures: Fixture[];
}
interface Script {
  STRUCTURE_FIXTURES: { id: string; name: string }[];
  STRUCTURE_LITERALS: Record<string, string[]>;
  AUTHORED_CLASSES: {
    name: string;
    methods: { name: string; spec: string }[];
    literals: { prefix: string; count: number }[];
  }[];
  buildSessionScript(fixtures: { id: string; name: string }[]): string;
  parseCapture(
    output: string,
    fixtures: { id: string; name: string }[],
  ): { fixtures: { id: string; compiledMethods?: CompiledMethod[] }[] };
}

const load = (file: string): CaptureFile => JSON.parse(readFileSync(path.join(HERE, "fixtures", file), "utf8")) as CaptureFile;
const BASE = load("robj-captures.json");
const STRUCTURE = load("robj-structure-captures.json");

let script: Script;
beforeAll(async () => {
  script = (await import(pathToFileURL(path.resolve(HERE, "..", "..", "scripts", "capture-robj-fixtures.mjs")).href)) as Script;
});

const fixture = (id: string): Fixture => {
  const found = [...BASE.fixtures, ...STRUCTURE.fixtures].find((entry) => entry.id === id);
  if (!found) throw new Error(`no fixture ${id}`);
  return found;
};

/** A fresh, mutable input for `inspectStructure`: every routine of a fixture, decoded. */
function inputOf(id: string): Required<StructureRoutine>[] {
  return fixture(id).routines.map((entry) => {
    const decoded = decodeObjectCode(Buffer.from(entry.storedBase64, "base64"));
    if (!decoded.decoded) throw new Error(`${entry.routine}: ${decoded.reason}`);
    return {
      routine: entry.routine,
      payload: Buffer.from(decoded.payload),
      segmentLengths: decoded.segments.map((segment) => segment.uncompressedLength),
    };
  });
}

function content<T>(value: StructurePart<T> | undefined): T {
  if (!value) throw new Error("the part is absent");
  expect(value.inferredFrom).toBe(INFERRED);
  if (!value.decoded) throw new Error(value.reason);
  return value;
}

const byRoutine = (out: RoutineStructure[], suffix: string): RoutineStructure => {
  const found = out.find((entry) => entry.routine.endsWith(suffix));
  if (!found) throw new Error(`no routine ${suffix}`);
  return found;
};
const rowsOf = (out: RoutineStructure[]): MethodRow[] => content(byRoutine(out, ".0").methodTable).entries;
const rowOf = (out: RoutineStructure[], name: string): MethodRow => {
  const found = rowsOf(out).find((row) => row.name === name);
  if (!found) throw new Error(`no row ${name}`);
  return found;
};
const stringsOf = (out: RoutineStructure[], suffix: string): PoolString[] => content(byRoutine(out, suffix).strings).items;
const blocksOf = (out: RoutineStructure[], suffix: string): MethodBlock[] => content(byRoutine(out, suffix).methodBlocks).items;

/**
 * The strings of a layout B payload built here: a header, the code end `B8` at 140, the pool, then `after` more bytes of the
 * segment. Pointer 7 ends the pool, and there are no string pointers.
 */
function builtStrings(pool: Buffer, after: number): StructurePart<{ items: PoolString[] }> {
  const header = Buffer.alloc(141);
  header[126] = 1;
  header[127] = 1;
  header.writeUInt16LE(140, 16);
  header.writeUInt16LE(141 + pool.length, 16 + 2 * 7);
  header[140] = 0xb8;
  const payload = Buffer.concat([header, pool, Buffer.alloc(after)]);
  const [out] = inspectStructure([{ routine: "ZZ46ObjBuilt.1", payload, segmentLengths: [payload.length] }]);
  return out?.strings as StructurePart<{ items: PoolString[] }>;
}

describe("the structure fixtures (Story 46.3)", () => {
  it("are the script's structure list, captured on the observed build, and only authored ZZ46ObjStruct code", () => {
    expect(STRUCTURE.capturedWith).toContain("--set structure");
    expect(STRUCTURE.zv).toContain(OBSERVED_IRIS_VERSION.replace(" Build ", " (Build "));
    expect(STRUCTURE.fixtures.map(({ id, name }) => ({ id, name }))).toEqual(script.STRUCTURE_FIXTURES);
    for (const entry of STRUCTURE.fixtures) {
      expect(entry.name).toMatch(/^ZZ46ObjStruct\.[A-Za-z0-9]+$/);
      for (const captured of entry.routines) expect(captured.routine.startsWith(`${entry.name}.`)).toBe(true);
      expect(entry.compiledMethods, entry.id).toBeDefined();
    }
  });

  it("the session deletes what it creates and reads each class's compiled methods", () => {
    const session = script.buildSessionScript(script.STRUCTURE_FIXTURES);
    const deletes = [...session.matchAll(/Delete\("([^"]*)"/g)].map((match) => match[1]);
    expect(deletes).toHaveLength(2 * script.STRUCTURE_FIXTURES.length);
    expect(deletes.every((name) => name?.startsWith("ZZ46ObjStruct."))).toBe(true);
    expect(session.match(/%Dictionary\.CompiledMethod/g)).toHaveLength(script.STRUCTURE_FIXTURES.length);
  });

  it("parseCapture records one compiled-method row per METHOD line", () => {
    const fixtures = [{ id: "empty", name: "ZZ46ObjStruct.Empty" }];
    const output = [
      "@@ZZ46|ZV|IRIS for UnitTest|HSCUSTOM",
      "@@ZZ46|SAVE|ZZ46ObjStruct.Empty|1",
      "@@ZZ46|COMPILE|ZZ46ObjStruct.Empty|1",
      "@@ZZ46|FIXTURE|empty|ZZ46ObjStruct.Empty|1|class",
      "@@ZZ46|ROUTINE|empty|ZZ46ObjStruct.Empty.0",
      "@@ZZ46|STORED|empty|ZZ46ObjStruct.Empty.0|3|AAEC",
      "@@ZZ46|INDEX|empty|ZZ46ObjStruct.Empty.0|0||",
      "@@ZZ46|DEST|empty|ZZ46ObjStruct.Empty.0|^/db/HSCUSTOM/",
      `@@ZZ46|METHOD|empty|${Buffer.from("M\u00e9\u4e2d", "utf8").toString("base64")}|2|1|0|0|1`,
      "@@ZZ46|METHODS|empty|1|100",
      "@@ZZ46|LEFT|ZZ46ObjStruct.Empty|0|0",
    ].join("\n");

    expect(script.parseCapture(output, fixtures).fixtures[0]?.compiledMethods).toEqual([
      { name: "M\u00e9\u4e2d", argumentCount: 2, classMethod: true, private: false, abstract: false, own: true },
    ]);
    // The oracle is never written empty or short: a failed query, a lost row and a missing count are each refused.
    for (const [from, to, stated] of [
      ["METHODS|empty|1|100", "METHODS|empty|1|-99", "1 compiled methods read, the session stated 1, SQLCODE -99"],
      ["METHODS|empty|1|100", "METHODS|empty|2|100", "1 compiled methods read, the session stated 2, SQLCODE 100"],
      ["@@ZZ46|METHODS|empty|1|100\n", "", "1 compiled methods read, the session stated nothing"],
      [/@@ZZ46\|METHOD\|.*\n/, "", "0 compiled methods read, the session stated 1, SQLCODE 100"],
    ] as const) {
      expect(() => script.parseCapture(output.replace(from, to), fixtures), stated).toThrow(`empty: ${stated}`);
    }
  });

  it("parseCapture refuses a class whose private methods were not saved as private", () => {
    const fixtures = [{ id: "kinds", name: "ZZ46ObjStruct.Kinds" }];
    const session = (saved: string[]): string =>
      ["@@ZZ46|ZV|IRIS for UnitTest|HSCUSTOM", "@@ZZ46|SAVE|ZZ46ObjStruct.Kinds|1", "@@ZZ46|COMPILE|ZZ46ObjStruct.Kinds|1", ...saved].join("\n");

    expect(() => script.parseCapture(session([]), fixtures)).toThrow("ZZ46ObjStruct.Kinds: 1 private methods, saved as none");
    expect(() => script.parseCapture(session(["@@ZZ46|PRIVATE|ZZ46ObjStruct.Kinds|0 failed"]), fixtures)).toThrow("saved as 0 failed");
    // A saved one passes this check and stops at the next line the session owes.
    expect(() => script.parseCapture(session(["@@ZZ46|PRIVATE|ZZ46ObjStruct.Kinds|1"]), fixtures)).toThrow("LEFT missing");
  });
});

describe("the method table against IRIS's compiled methods (AC 46.3.2)", () => {
  for (const id of ["kinds", "child", "code", "empty", "text", "text-small", "wide-type", "wide-name"]) {
    it(`${id}: each declared method has one row with its argument count and flags; abstract ones have none; no unknown row`, () => {
      const out = inspectStructure(inputOf(id));
      const rows = rowsOf(out);
      const compiled = fixture(id).compiledMethods as CompiledMethod[];

      for (const method of compiled.filter((entry) => entry.own)) {
        const found = rows.filter((row) => row.name === method.name);
        if (method.abstract) {
          expect(found, method.name).toHaveLength(0);
          continue;
        }
        expect(found, method.name).toHaveLength(1);
        const row = found[0] as MethodRow;
        expect(row.classMethod, method.name).toBe(method.classMethod);
        expect(row.private === true, method.name).toBe(method.private);
        if (method.name === "Constant") {
          expect(row).toMatchObject({ offset: null, argumentCount: null, verified: false });
          expect(row.reason).toMatch(/^no code offset: entry kind \d+, value 1$/);
        } else {
          expect(row, method.name).toMatchObject({ verified: true, argumentCount: method.argumentCount });
        }
      }
      for (const row of rows) expect(compiled.map((entry) => entry.name), row.name).toContain(row.name);
    });
  }

  it("kinds holds the shapes the story names: 0, 2 and 5 arguments, ProcedureBlock = 0, variadic, private, instance, accessors", () => {
    const out = inspectStructure(inputOf("kinds"));
    const counts = ["Args0", "Args2", "Args5", "Open0", "Open1", "Open2", "Open3", "Open4", "Variadic"].map(
      (name) => rowOf(out, name).argumentCount,
    );
    expect(counts).toEqual([0, 2, 5, 0, 1, 2, 3, 4, 2]);
    expect(rowOf(out, "Hidden")).toMatchObject({ private: true, classMethod: true });
    expect(rowOf(out, "Instance")).toMatchObject({ classMethod: false, argumentCount: 2 });
    expect(rowOf(out, "NameGet")).toMatchObject({ classMethod: false, verified: true });
    expect(rowsOf(out).some((row) => row.name === "Nothing")).toBe(false);
    const accessor = rowOf(out, "NameIsValid");
    expect(accessor).toMatchObject({ propertyMethod: true, offset: null, verified: false });
    expect(accessor).not.toHaveProperty("classMethod");
    expect(accessor).not.toHaveProperty("private");
  });

  it("child: the overridden method and the added one, each verified", () => {
    const out = inspectStructure(inputOf("child"));
    expect(rowOf(out, "Args2")).toMatchObject({ verified: true, argumentCount: 2 });
    expect(rowOf(out, "Added")).toMatchObject({ verified: true, argumentCount: 1 });
  });

  it("for robj-captures.json the table holds exactly the methods of the authored sources, with their argument counts", () => {
    const classes = BASE.fixtures.filter((entry) => entry.resolvedAs === "class");
    expect(classes.map((entry) => entry.id)).toEqual(["user-pair", "mvbasic", "multi-segment", "raw-segment", "deployed"]);
    for (const entry of classes) {
      const source = script.AUTHORED_CLASSES.find((definition) => definition.name === entry.name);
      if (!source) throw new Error(`no authored class ${entry.name}`);
      const expected = [
        ...source.methods.map((method) => [method.name, method.spec === "" ? 0 : method.spec.split(",").length]),
        ...source.literals.flatMap((group) => Array.from({ length: group.count }, (_, i) => [`${group.prefix}${i + 1}`, 0])),
      ];
      const rows = rowsOf(inspectStructure(inputOf(entry.id)));
      expect(rows.map((row) => row.name).sort(), entry.id).toEqual(expected.map(([name]) => name).sort());
      for (const [name, count] of expected) {
        const row = rows.find((candidate) => candidate.name === name) as MethodRow;
        expect(row.classMethod, `${entry.id} ${name}`).toBe(true);
        // Only `Plain` of the mvbasic class is kept as a value; every other method has an offset and a count.
        const value = entry.id === "mvbasic" && name === "Plain";
        expect([row.verified, row.argumentCount], `${entry.id} ${name}`).toEqual(value ? [false, null] : [true, count]);
      }
    }
  });
});

describe("the matrix rows (AC 46.3.2 - 46.3.4)", () => {
  it("Sample: Add, Greet and Three at 52, 62 and 68 in .1; 7 strings with the marker; blocks of 10, 6 and 14 bytes", () => {
    const out = inspectStructure(inputOf("user-pair"));

    expect(rowsOf(out).map((row) => [row.name, row.codeRoutine, row.offset, row.argumentCount, row.classMethod, row.verified])).toEqual([
      ["Add", 1, 52, 2, true, true],
      ["Greet", 1, 62, 0, true, true],
      ["Three", 1, 68, 3, true, true],
    ]);
    const strings = stringsOf(out, ".1");
    expect(strings).toHaveLength(7);
    expect(strings.map((item) => item.text)).toContain("ZZ46-OBJ-FIXTURE-MARKER");
    expect(blocksOf(out, ".1").map((block) => [block.methods, block.offset, block.length])).toEqual([
      [["Add"], 52, 10],
      [["Greet"], 62, 6],
      [["Three"], 68, 14],
    ]);
  });

  it("Mv: Plain holds a value, not an offset; Mv is in .2 at 47, and .1 has no block", () => {
    const out = inspectStructure(inputOf("mvbasic"));

    expect(rowOf(out, "Plain")).toMatchObject({
      offset: null,
      argumentCount: null,
      codeRoutine: null,
      verified: false,
      reason: "no code offset: entry kind 133, value 1",
    });
    expect(rowOf(out, "Mv")).toMatchObject({ codeRoutine: 2, offset: 47, verified: true });
    expect(blocksOf(out, ".1")).toEqual([]);
    expect(blocksOf(out, ".2").map((block) => [block.methods, block.offset])).toEqual([[["Mv"], 47]]);
  });

  it("Large: 9 rows, 18 strings of which nine are the 21,000-character literals", () => {
    const out = inspectStructure(inputOf("multi-segment"));

    expect(rowsOf(out)).toHaveLength(9);
    const strings = stringsOf(out, ".1");
    expect(strings).toHaveLength(18);
    expect(strings.filter((item) => item.text.length === 21000)).toHaveLength(9);
  });

  it("code: two code segments, a segment map and a .2; the block that crosses counts both parts and goes on in the next segment", () => {
    const input = inputOf("code");
    const out = inspectStructure(input);
    const one = input.find((entry) => entry.routine.endsWith(".1")) as Required<StructureRoutine>;

    expect(one.segmentLengths.length).toBeGreaterThanOrEqual(2);
    expect(rowsOf(out)).toHaveLength(111);
    expect(rowsOf(out).every((row) => row.verified)).toBe(true);
    expect(rowsOf(out).some((row) => (row.offset as number) >= 65536)).toBe(true);
    expect(rowOf(out, "Mv")).toMatchObject({ codeRoutine: 2, argumentCount: 2 });

    const crossing = blocksOf(out, ".1").filter((block) => block.ranges.length > 1);
    expect(crossing).toHaveLength(1);
    const [[start, end], [next, last]] = crossing[0]?.ranges as [[number, number], [number, number]];
    expect(start).toBe(crossing[0]?.offset);
    expect(next).toBe((one.segmentLengths[0] as number) + 1);
    expect(end).toBeLessThan(next);
    expect(crossing[0]?.length).toBe(end - start + (last - next));
  });

  it("text and text-small: every authored literal of two or more characters is a string with its exact text", () => {
    for (const id of ["text", "text-small"]) {
      const literals = script.STRUCTURE_LITERALS[fixture(id).name] as string[];
      const strings = stringsOf(inspectStructure(inputOf(id)), ".1");
      for (const literal of literals.filter((value) => value.length > 1)) {
        const found = strings.find((item) => item.text === literal);
        expect(found, `${id}: ${literal.slice(0, 24)}`).toBeDefined();
        expect(found?.wide, literal.slice(0, 24)).toBe([...literal].some((ch) => ch.charCodeAt(0) > 255));
      }
    }
  });

  it("a one-character constant is inside its method's block and not in the string table", () => {
    for (const id of ["text", "text-small"]) {
      expect((script.STRUCTURE_LITERALS[fixture(id).name] as string[])[0]).toBe("q");
      const input = inputOf(id);
      const out = inspectStructure(input);
      const payload = input[1]?.payload as Uint8Array;
      const block = blocksOf(out, ".1").find((entry) => entry.methods.includes("L1")) as MethodBlock;

      expect(stringsOf(out, ".1").map((item) => item.text)).not.toContain("q");
      expect([...payload.subarray(block.offset, block.offset + block.length)]).toContain("q".charCodeAt(0));
    }
  });

  it("layout B: the strings of every fixture that has it decode, by both forms of string pointer", () => {
    for (const [id, count] of [
      ["multi-segment", 18],
      ["raw-segment", 8],
      ["code", 117],
      ["text", 14],
    ] as const) {
      const input = inputOf(id);
      expect((input[1]?.payload as Buffer).readUInt16LE(14), id).toBe(0);
      expect(content(byRoutine(inspectStructure(input), ".1").strings).items, id).toHaveLength(count);
    }
  });

  it("a pool that reads two different ways is not decoded, with the reason; no reading is picked", () => {
    // Either one 257-character string after a zero and a u16 length, or, from one byte later, strings of 1, 200 and 55
    // characters.
    const data = Buffer.concat([Buffer.from([200]), Buffer.alloc(200, "a"), Buffer.from([55]), Buffer.alloc(55, "b")]);
    const pool = Buffer.concat([Buffer.from([0, 1, 1]), data]);

    expect(builtStrings(pool, 1)).toEqual({
      decoded: false,
      inferredFrom: INFERRED,
      reason: `the pool part at offsets 141 to ${141 + pool.length} reads two different ways`,
    });
  });

  it("wide strings that overlap are refused before they are built, so a small value cannot make a large response", () => {
    // Layout B with no pointer 4: pointer 16 lists wide strings, pointer 15 their segments. Segment 1 is one repeated byte,
    // so every offset in it reads as a wide string of thousands of characters.
    const count = 100;
    const header = Buffer.alloc(141 + 2 + 2 * count + count);
    header[126] = 2;
    header[127] = 1;
    header.writeUInt16LE(140, 16);
    header[140] = 0xb8;
    header.writeUInt16LE(141, 16 + 2 * 16);
    header.writeUInt16LE(count, 141);
    header.writeUInt16LE(143 + 2 * count, 16 + 2 * 15);
    header.fill(1, 143 + 2 * count);
    const area = Buffer.alloc(65535, 0x3f);
    const read = (step: number): StructurePart<{ items: PoolString[] }> => {
      for (let i = 0; i < count; i += 1) header.writeUInt16LE((i * step) % 40000, 143 + 2 * i);
      const [out] = inspectStructure([
        { routine: "ZZ46ObjOverlap.1", payload: Buffer.concat([header, area]), segmentLengths: [header.length, area.length] },
      ]);
      return out?.strings as StructurePart<{ items: PoolString[] }>;
    };

    expect(read(1)).toEqual({
      decoded: false,
      inferredFrom: INFERRED,
      reason: `the wide string at offset ${header.length + 1} starts inside the one before it`,
    });
    // One string listed many times is one string.
    expect(content(read(0)).items.map((item) => [item.offset, item.wide, item.text.length])).toEqual([[header.length, true, 0x3f3f]]);
  });

  it("two entries with one offset share one block that lists both names", () => {
    const input = inputOf("user-pair");
    const add = rowOf(inspectStructure(input), "Add");
    const greet = rowOf(inspectStructure(input), "Greet");
    const payload = input[0]?.payload as Buffer;
    // The entry is: length byte, name, kind byte, u16 value.
    payload.writeUInt16LE(add.offset as number, greet.at + 1 + "Greet".length + 1);

    expect(blocksOf(inspectStructure(input), ".1").map((block) => [block.methods, block.offset])).toEqual([
      [["Add", "Greet"], add.offset],
      [["Three"], rowOf(inspectStructure(input), "Three").offset],
    ]);
  });

  it("names outside Latin-1 and inside it read as IRIS compiled them, one of 128 characters included", () => {
    const names = rowsOf(inspectStructure(inputOf("wide-name"))).map((row) => row.name);
    expect(names).toEqual(expect.arrayContaining(["\u0394\u03b5\u03bb\u03c4\u03b1", "\u4e2d\u6587", "Caf\u00e9", "Plain"]));
    expect(names).toContain("\u0394" + "\u03b5".repeat(127));
  });

  it("property methods whose property name, or suffix, is outside Latin-1 read as IRIS compiled them (DW-805)", () => {
    const property = "P\u0394\u03b5\u03bb\u03c4\u03b1";
    const rows = rowsOf(inspectStructure(inputOf("wide-name"))).filter((row) => row.propertyMethod);

    expect(rows.map((row) => row.name).sort()).toEqual(
      ["DisplayToLogical", "IsValid", "LogicalToDisplay", "LogicalToOdbc", "Normalize", "Check\u0394\u03b5\u03bb\u03c4\u03b1"]
        .map((suffix) => property + suffix)
        .sort(),
    );
    // The type's own method is compiled into the class, so its row has an offset; the others are kept as values.
    expect(rows.filter((row) => row.verified).map((row) => [row.name, row.argumentCount])).toEqual([
      [`${property}Check\u0394\u03b5\u03bb\u03c4\u03b1`, 1],
    ]);
  });

  it("the two text classes cover both layouts", () => {
    expect((inputOf("text")[1]?.payload as Buffer).readUInt16LE(14)).toBe(0);
    expect((inputOf("text-small")[1]?.payload as Buffer).readUInt16LE(14)).not.toBe(0);
  });

  it("wide strings are wide, counted in characters, in the raw-segment class", () => {
    const wide = stringsOf(inspectStructure(inputOf("raw-segment")), ".1").filter((item) => item.wide);
    expect(wide.map((item) => item.text.length)).toContain(4000);
    expect(wide.every((item) => [...item.text].some((ch) => ch.charCodeAt(0) > 255))).toBe(true);
  });

  it("empty: a method table with no rows, and no code routine", () => {
    const out = inspectStructure(inputOf("empty"));
    expect(out.map((entry) => entry.routine)).toEqual(["ZZ46ObjStruct.Empty.0"]);
    expect(rowsOf(out)).toEqual([]);
  });

  it("X.1 alone has strings and no method blocks; X.0 alone has rows that are unverified for want of .1", () => {
    const [zero, one] = inputOf("user-pair") as [Required<StructureRoutine>, Required<StructureRoutine>];

    const code = inspectStructure([one]);
    expect(content(code[0]?.strings).items).toHaveLength(7);
    expect(code[0]?.methodBlocks).toBeUndefined();
    expect(code[0]?.methodTable).toBeUndefined();

    const rows = rowsOf(inspectStructure([zero]));
    expect(rows.map((row) => [row.name, row.offset])).toEqual([
      ["Add", 52],
      ["Greet", 62],
      ["Three", 68],
    ]);
    for (const row of rows) {
      expect(row).toMatchObject({ verified: false, argumentCount: null, codeRoutine: 1 });
      expect(row.reason).toBe("code routine .1 is not in this response; ask for the class");
    }
  });

  it("a routine that did not decode gets no part, rows that point to it are unverified, and blocks need the table", () => {
    const [zero, one] = inputOf("user-pair") as [Required<StructureRoutine>, Required<StructureRoutine>];

    const noCode = inspectStructure([zero, { routine: one.routine }]);
    expect(noCode[1]).toEqual({ routine: one.routine });
    for (const row of rowsOf(noCode)) expect(row).toMatchObject({ verified: false, reason: "code routine .1 was not decoded" });

    const noTable = inspectStructure([{ routine: zero.routine }, one]);
    expect(noTable[0]).toEqual({ routine: zero.routine });
    expect(noTable[1]?.methodBlocks).toMatchObject({ decoded: false, inferredFrom: INFERRED });
    expect(content(noTable[1]?.strings).items).toHaveLength(7);
  });

  it("a routine that is not a class's has strings only", () => {
    const out = inspectStructure(inputOf("routine"));
    expect(Object.keys(out[0] as RoutineStructure)).toEqual(["routine", "strings"]);
    expect(content(out[0]?.strings).items).toHaveLength(4);
  });
});

describe("the blocks tile the code from the first entry to its end (AC 46.3.4)", () => {
  for (const id of ["user-pair", "multi-segment", "raw-segment", "deployed", "kinds", "child", "code", "text", "text-small", "wide-type", "wide-name"]) {
    it(id, () => {
      const input = inputOf(id);
      const out = inspectStructure(input);
      for (const entry of input.slice(1)) {
        const blocks = blocksOf(out, entry.routine);
        expect(blocks.length, entry.routine).toBeGreaterThan(0);
        const payload = entry.payload as Buffer;
        const ranges = blocks.flatMap((block) => block.ranges);
        for (let i = 1; i < ranges.length; i += 1) {
          const [, end] = ranges[i - 1] as [number, number];
          const [start] = ranges[i] as [number, number];
          if (end === start) continue;
          // The only other step allowed: a segment's closing jump, then offset 1 of the segment it names.
          const jump = [...payload.subarray(end - 5, end)];
          const segment = jump[2] as number;
          expect([jump[0], jump[1], jump[3], jump[4]], entry.routine).toEqual([0xcf, 0x16, 1, 0]);
          expect(start).toBe(entry.segmentLengths.slice(0, segment).reduce((sum, length) => sum + length, 0) + 1);
        }
        const [, last] = ranges[ranges.length - 1] as [number, number];
        expect(payload[last - 1], `${entry.routine}: the code's end byte`).toBe(0xb8);
        for (const block of blocks) expect(block.length).toBe(block.ranges.reduce((sum, [a, b]) => sum + b - a, 0));
      }
    });
  }
});

describe("damaged structure: one byte changed on a payload copy (AC 46.3.3, AD-35)", () => {
  /** Inspect the fixture with `change` applied to the payload of the routine ending `suffix`, beside the undamaged result. */
  function damaged(id: string, suffix: string, change: (payload: Buffer) => void): [RoutineStructure[], RoutineStructure[]] {
    const good = inspectStructure(inputOf(id));
    const input = inputOf(id);
    change(input.find((entry) => entry.routine.endsWith(suffix))?.payload as Buffer);
    return [inspectStructure(input), good];
  }
  const bump = (at: number, by = 1) => (payload: Buffer): void => {
    payload[at] = ((payload[at] as number) + by) & 0xff;
  };
  const reasonOf = (value: StructurePart<object> | undefined): string => {
    if (!value || value.decoded) throw new Error("expected decoded: false");
    expect(value.inferredFrom).toBe(INFERRED);
    return value.reason;
  };

  /** `[reason, the undamaged one]` of one part after `change`; every other part of the response must be unchanged. */
  function refusal(id: string, suffix: string, part: "methodTable" | "strings", change: (payload: Buffer) => void): string {
    const [out, good] = damaged(id, suffix, change);
    expect(byRoutine(good, suffix)[part]?.decoded, `${id}${suffix} before the damage`).toBe(true);
    return reasonOf(byRoutine(out, suffix)[part]);
  }
  /** The offset of an entry's kind byte: it follows the length byte and the name. */
  const kindAt = (row: MethodRow): number => row.at + 1 + row.name.length;
  const u16 = (at: number, value: number) => (payload: Buffer): void => {
    payload.writeUInt16LE(value, at);
  };
  /** Where a descriptor's method table, or the segment map before it, starts, and where its property-method entries start. */
  const tableAt = (p: Buffer): number => {
    const base = p.readUInt16LE(14);
    return 32 + 8 * (p[19] as number) + 4 * p.readUInt16LE(base + 8) + 2 * p.readUInt16LE(base + 20);
  };
  const propertiesAt = (p: Buffer): number => p.readUInt16LE(14) + 2 * (26 + [...p.subarray(26, 32)].reduce((sum, byte) => sum + byte, 0));
  /** The places of a layout A code routine: `base`, its wide area `m0`, the pool size word and the code's end. */
  const placesA = (p: Buffer): { base: number; m0: number; poolAt: number; codeEnd: number } => {
    const base = p.readUInt16LE(14);
    const m0 = base + 2 * (p.readUInt16LE(base) + 1);
    const poolAt = m0 + 2 + 2 * p.readUInt16LE(m0);
    return { base, m0, poolAt, codeEnd: 16 + p.readUInt16LE(poolAt + 2 + 2 * p.readUInt16LE(poolAt + 2)) };
  };

  it("a block start with a flag bit outside 36 hex, or E4, is not an observed one: unverified, no argument count", () => {
    const good = rowsOf(inspectStructure(inputOf("user-pair")));
    const payload = inputOf("user-pair")[1]?.payload as Buffer;
    expect([payload[62], payload[52]]).toEqual([0xe0, 0xe2]);

    for (const [name, at, value] of [
      ["Greet", 63, 0x01],
      ["Greet", 63, 0x08],
      ["Greet", 63, 0x80],
      ["Add", 52, 0xe4],
      ["Add", 52, 0xef],
    ] as const) {
      const [out] = damaged("user-pair", ".1", (p) => (p[at] = value));
      expect(rowOf(out, name), `${name} ${value.toString(16)}`).toMatchObject({
        verified: false,
        argumentCount: null,
        reason: `offset ${name === "Greet" ? "003E" : "0034"} of code routine .1 is not an observed block start`,
      });
      expect(rowsOf(out).filter((row) => row.name !== name)).toEqual(good.filter((row) => row.name !== name));
    }
  });

  it("entry kinds 0 and 127 hold a value, not an offset", () => {
    const add = rowOf(inspectStructure(inputOf("user-pair")), "Add");
    for (const kind of [0, 127]) {
      const [out, good] = damaged("user-pair", ".0", (p) => (p[kindAt(add)] = kind));
      expect(rowOf(out, "Add")).toMatchObject({
        codeRoutine: null,
        offset: null,
        argumentCount: null,
        verified: false,
        reason: `no code offset: entry kind ${kind}, value 52`,
      });
      expect(rowsOf(out).slice(1)).toEqual(rowsOf(good).slice(1));
    }
  });

  it("a map pair, a segment or an offset that is not there: only that row is unverified, with its reason", () => {
    const code = inputOf("code");
    const mv = rowOf(inspectStructure(code), "Mv");
    // The map's third pair is (segment 0, code routine 2), which only `Mv` uses; the pairs follow a zero byte and a count.
    const pair = tableAt(code[0]?.payload as Buffer) + 2 + 2 * 2;
    expect([...(code[0]?.payload as Buffer).subarray(pair, pair + 2)]).toEqual([0, 2]);
    const greet = rowOf(inspectStructure(inputOf("user-pair")), "Greet");

    for (const [id, name, change, reason] of [
      ["code", "Mv", (p: Buffer) => (p[kindAt(mv)] = 100), "entry kind 100 names a segment map pair that is not there"],
      ["code", "Mv", (p: Buffer) => (p[pair] = 9), "code routine .2 has no segment 9"],
      ["code", "Mv", (p: Buffer) => (p[pair + 1] = 7), "code routine .7 is not in this response"],
      ["user-pair", "Greet", u16(kindAt(greet) + 1, 60000), "offset 60000 is past the 284 bytes of segment 0 of code routine .1"],
    ] as const) {
      const [out, good] = damaged(id, ".0", change);
      expect(rowOf(out, name), reason).toMatchObject({ verified: false, argumentCount: null, reason });
      expect(rowsOf(out).filter((row) => row.name !== name)).toEqual(rowsOf(good).filter((row) => row.name !== name));
    }
  });

  it("each check of the descriptor refuses the table and names itself", () => {
    const [user, kinds, code, wide] = ["user-pair", "kinds", "code", "wide-name"].map((id) => inputOf(id)[0]?.payload as Buffer) as [
      Buffer,
      Buffer,
      Buffer,
      Buffer,
    ];
    const map = tableAt(code);
    const entry = propertiesAt(kinds);
    const wideEntry = propertiesAt(wide);
    const wideString = wide.readUInt16LE(14) + 2 + wide.readUInt16LE(wideEntry);
    expect(wide.readUInt16LE(wideString), "the property name's 6 characters").toBe(6);
    const wideRows = rowsOf(inspectStructure(inputOf("wide-name")));
    const cjk = (wideRows.find((row) => row.name === "\u4e2d\u6587") as MethodRow).at;
    const long = (wideRows.find((row) => row.name.length === 128) as MethodRow).at;
    expect([wide[cjk], wide[long], wide.readUInt16LE(long + 1)]).toEqual([5, 0, 257]);

    const cases: [string, (payload: Buffer) => void, string | RegExp][] = [
      ["user-pair", u16(14, 31), "the u16 at 14 gives 31, outside 32 to 288"],
      ["user-pair", u16(user.readUInt16LE(14) + 8, 0x4000), /^the method table would start at \d+, past the 130 bytes below the u16 at 14$/],
      ["code", bump(map), `the segment map at offset ${map} does not start with a zero byte`],
      ["text", (p) => (p[tableAt(p) + 1] = 255), "the segment map of 255 pairs runs past offset 160"],
      ["kinds", bump(entry + 4), `the property-method entry at offset ${entry} does not give its name's length`],
      ["kinds", u16(entry, 0x8000), "a property-method name pointer 32768 is outside the descriptor"],
      ["kinds", u16(entry, 1), "a property-method name pointer 1 is outside the descriptor"],
      ["kinds", u16(kinds.readUInt16LE(14) + 16, 6000), `the 6000 property-method entries at offset ${entry} run past the payload`],
      ["wide-name", u16(wideString, 6000), new RegExp(`^the wide string at offset ${wideString} does not fit before offset \\d+$`)],
      ["wide-name", (p) => (p[cjk] = 4), `the 4 bytes of the wide name at offset ${cjk + 1} do not hold whole characters`],
      ["wide-name", u16(long + 1, 5), new RegExp(`^method entry \\d+ at offset ${long} does not fit before offset ${wide.readUInt16LE(14)}$`)],
    ];
    for (const [id, change, reason] of cases) {
      const given = refusal(id, ".0", "methodTable", change);
      if (typeof reason === "string") expect(given).toBe(reason);
      else expect(given).toMatch(reason);
    }
  });

  it("each check of a code routine's strings and code range refuses the part and names itself", () => {
    const user = inputOf("user-pair")[1]?.payload as Buffer;
    const { base, poolAt, codeEnd } = placesA(user);
    const pool = stringsOf(inspectStructure(inputOf("user-pair")), ".1");
    const last = pool[pool.length - 1] as PoolString;
    const wide = stringsOf(inspectStructure(inputOf("text-small")), ".1").filter((item) => item.wide);
    const lastWide = wide[wide.length - 1] as PoolString;
    const wideEnd = lastWide.offset + 2 + 2 * lastWide.text.length;
    const text = inputOf("text")[1]?.payload as Buffer;
    const large = inputOf("multi-segment")[1] as Required<StructureRoutine>;
    const list = (large.segmentLengths[0] as number) + (large.segmentLengths[1] as number) + (large.payload as Buffer).readUInt16LE(16 + 2 * 14);

    const cases: [string, (payload: Buffer) => void, string | RegExp][] = [
      ["user-pair", (p) => (p[codeEnd] = 0), `the byte at the code's end, offset ${codeEnd}, is not B8`],
      ["user-pair", u16(poolAt, base - codeEnd), `the code's end, offset ${codeEnd}, is not before the pool of ${base - codeEnd} bytes that ends at ${base}`],
      ["user-pair", bump(last.offset), `the string at offset ${last.offset} does not fit in the pool that ends at ${base}`],
      ["text-small", u16(lastWide.offset, lastWide.text.length + 1), `the wide string at offset ${lastWide.offset} does not fit before offset ${wideEnd}`],
      ["text", bump(16), `the byte at the code's end, offset ${text.readUInt16LE(16) + 1}, is not B8`],
      ["text", u16(16, 60000), "the code end 60000 is past segment 0"],
      ["text", (p) => (p[127] = 2), "byte 127 gives 2 code segments of 1"],
      ["text", (p) => (p[92 + 7 - 4] = 200), /^a pointer names offset \d+ of segment 200, which is not there$/],
      ["text", u16(22, 60000), new RegExp(`^the pool would start at offset ${text.readUInt16LE(16) + 1 + 60000}, past its end \\d+$`)],
      ["text", u16(text.readUInt16LE(16 + 2 * 4) + 2, 1), "string pointer 0 (1) is not negative"],
      // The first string pointer of `Large` is an offset in segment 2: past the segment, past the pool, and before a string.
      ["multi-segment", u16(list + 2, 65535), "a pointer names offset 65535 of segment 2, which is not there"],
      ["multi-segment", u16(list + 2, 63100), "a string pointer points past the pool"],
      ["multi-segment", u16(list + 2, 42015), /^no reading of the pool part at offsets \d+ to \d+ ends exactly with every string pointer at a string start$/],
      ["multi-segment", (p) => p.writeUInt16LE(5, list + 2 + 2 * 8), "a string pointer does not point at the start of a pool string"],
    ];
    for (const [id, change, reason] of cases) {
      const given = refusal(id, ".1", "strings", change);
      if (typeof reason === "string") expect(given).toBe(reason);
      else expect(given).toMatch(reason);
    }
  });

  it("the fill after a pool's last string: zeros only, and at most one byte where the pool stops inside the segment", () => {
    const none = (end: number): string => `no reading of the pool part at offsets 141 to ${end} ends exactly with every string pointer at a string start`;
    const texts = (value: StructurePart<{ items: PoolString[] }>): string[] => content(value).items.map((item) => item.text);

    expect(texts(builtStrings(Buffer.from([1, 97, 0]), 1))).toEqual(["a"]);
    expect(texts(builtStrings(Buffer.from([1, 97, 0, 0, 0]), 0))).toEqual(["a"]);
    expect(reasonOf(builtStrings(Buffer.from([1, 97, 0, 0]), 1))).toBe(none(145));
    expect(reasonOf(builtStrings(Buffer.from([1, 97, 0, 7]), 0))).toBe(none(145));
  });

  it("a method that starts outside the code: the blocks are not decoded, and say which method", () => {
    const input = inputOf("user-pair");
    const add = rowOf(inspectStructure(input), "Add");
    // Offset 2 is in the 16 header bytes; a block start is written there, so the row itself is verified.
    (input[0]?.payload as Buffer).writeUInt16LE(2, kindAt(add) + 1);
    (input[1]?.payload as Buffer)[2] = 0xe1;
    const out = inspectStructure(input);

    expect(rowOf(out, "Add")).toMatchObject({ offset: 2, verified: true });
    expect(reasonOf(byRoutine(out, ".1").methodBlocks)).toBe("method Add starts at offset 0002, outside the code");
    expect(stringsOf(out, ".1")).toHaveLength(7);
  });

  it("an offset one too high: that row is unverified, the other rows and the strings are unchanged, and it still ends the block before it", () => {
    const entry = rowOf(inspectStructure(inputOf("user-pair")), "Greet");
    // The entry is: length byte, name, kind byte, u16 value.
    const [out, good] = damaged("user-pair", ".0", bump(entry.at + 1 + "Greet".length + 1));

    expect(rowOf(out, "Greet")).toMatchObject({ verified: false, argumentCount: null, offset: 63 });
    expect(rowOf(out, "Greet").reason).toBe("offset 003F of code routine .1 is not an observed block start");
    expect(rowsOf(out).filter((row) => row.name !== "Greet")).toEqual(rowsOf(good).filter((row) => row.name !== "Greet"));
    expect(byRoutine(out, ".1").strings).toEqual(byRoutine(good, ".1").strings);
    // Add's block does not take Greet's bytes: it ends at the offset Greet's entry gives.
    expect(blocksOf(out, ".1").map((block) => [block.methods, block.offset, block.length])).toEqual([
      [["Add"], 52, 11],
      [["Three"], 68, 14],
    ]);
  });

  it("a method count one too high: the table is not decoded, and says which entry does not fit", () => {
    const input = inputOf("user-pair");
    const base = (input[0]?.payload as Buffer).readUInt16LE(14);
    const three = rowOf(inspectStructure(input), "Three");
    const [out, good] = damaged("user-pair", ".0", bump(base + 2 * 6));

    expect(reasonOf(byRoutine(out, ".0").methodTable)).toBe(`method entry 3 at offset ${kindAt(three) + 5} does not fit before offset ${base}`);
    expect(byRoutine(out, ".1").strings).toEqual(byRoutine(good, ".1").strings);
  });

  it("a method count past the ceiling is refused by name", () => {
    const base = (inputOf("user-pair")[0]?.payload as Buffer).readUInt16LE(14);
    const [out] = damaged("user-pair", ".0", bump(base + 2 * 6 + 1, 0x41));
    expect(reasonOf(byRoutine(out, ".0").methodTable)).toMatch(/past the 16384 allowed/);
    expect(reasonOf(byRoutine(out, ".1").methodBlocks)).toBe("the method table of ZZ46ObjFixture.Sample.0 was not decoded");
  });

  it("a name length one too high: that row takes the kind byte into its name and is not verified; the others are unchanged", () => {
    const entry = rowOf(inspectStructure(inputOf("user-pair")), "Three");
    const [out, good] = damaged("user-pair", ".0", bump(entry.at));

    const row = rowsOf(out).find((candidate) => candidate.at === entry.at);
    expect(row).toMatchObject({ name: "Three\u0001", verified: false, argumentCount: null });
    expect(rowsOf(out).slice(0, 2)).toEqual(rowsOf(good).slice(0, 2));
    expect(rowsOf(out)).toHaveLength(3);
    expect(byRoutine(out, ".1").strings).toEqual(byRoutine(good, ".1").strings);
  });

  it("the descriptor marker: the table is not decoded, the strings are unchanged", () => {
    const [out, good] = damaged("user-pair", ".0", bump(16));
    expect(reasonOf(byRoutine(out, ".0").methodTable)).toBe("bytes 16-18 are not the descriptor marker C39706");
    expect(byRoutine(out, ".1").strings).toEqual(byRoutine(good, ".1").strings);
  });

  it("a string pointer that misses every string start: the strings are not decoded, the table and blocks are unchanged", () => {
    const base = (inputOf("user-pair")[1]?.payload as Buffer).readUInt16LE(14);
    const [out, good] = damaged("user-pair", ".1", bump(base + 2));

    expect(reasonOf(byRoutine(out, ".1").strings)).toMatch(/^string pointer 1 \(\d+\) does not point at the start of a string$/);
    expect(rowsOf(out)).toEqual(rowsOf(good));
    expect(byRoutine(out, ".1").methodBlocks).toEqual(byRoutine(good, ".1").methodBlocks);
  });

  it("layout B's segment count: strings and blocks are not decoded, the table is unchanged", () => {
    const [out, good] = damaged("text", ".1", bump(126));
    expect(reasonOf(byRoutine(out, ".1").strings)).toBe("byte 126 gives 2 segments, the value has 1");
    expect(reasonOf(byRoutine(out, ".1").methodBlocks)).toBe("byte 126 gives 2 segments, the value has 1");
    expect(rowsOf(out)).toEqual(rowsOf(good));
  });

  it("the closing jump of a code segment: the blocks are not decoded, the strings and rows are unchanged", () => {
    const good = inspectStructure(inputOf("code"));
    const crossing = blocksOf(good, ".1").find((block) => block.ranges.length > 1) as MethodBlock;
    // Its first byte, its second, and the number of the segment it names.
    for (const at of [0, 1, 2]) {
      const [out] = damaged("code", ".1", bump((crossing.ranges[0] as [number, number])[1] - 5 + at));

      expect(reasonOf(byRoutine(out, ".1").methodBlocks), `byte ${at}`).toBe(
        "code segment 0 does not end with the bytes that continue the code in segment 1",
      );
      expect(byRoutine(out, ".1").strings).toEqual(byRoutine(good, ".1").strings);
      expect(rowsOf(out)).toEqual(rowsOf(good));
    }
  });

  it("the code routine count: the table is not decoded", () => {
    const [out] = damaged("user-pair", ".0", bump(19));
    expect(reasonOf(byRoutine(out, ".0").methodTable)).toBe("byte 19 gives 2 code routines, 1 are present");
  });
});

describe("every byte of small payloads flipped: no throw and no value past a payload (AD-35)", () => {
  for (const id of ["user-pair", "text", "wide-name"]) {
    it(id, () => {
      const input = inputOf(id);
      const failures: string[] = [];
      for (const entry of input) {
        const payload = entry.payload as Buffer;
        const total = payload.length;
        for (let at = 0; at < total; at += 1) {
          for (const mask of [0x01, 0x80, 0xff]) {
            payload[at] = (payload[at] as number) ^ mask;
            const out = inspectStructure(input);
            const size = (routine: number): number =>
              input.find((candidate) => candidate.routine.endsWith(`.${routine}`))?.payload?.length ?? 0;
            const where = `${entry.routine} byte ${at} ^ ${mask}`;
            for (const [index, part] of out.entries()) {
              for (const value of [part.methodTable, part.strings, part.methodBlocks]) {
                if (value && !value.decoded && /unexpected failure/.test(value.reason)) failures.push(`${where}: ${value.reason}`);
              }
              const own = input[index]?.payload?.length ?? 0;
              if (part.methodTable?.decoded) {
                for (const row of part.methodTable.entries) {
                  if (row.at >= own) failures.push(`${where}: row at ${row.at}`);
                  if (row.verified && (row.offset as number) >= size(row.codeRoutine as number)) failures.push(`${where}: offset ${row.offset}`);
                }
              }
              if (part.strings?.decoded) {
                for (const item of part.strings.items) {
                  if (item.offset + item.text.length * (item.wide ? 2 : 1) >= own) failures.push(`${where}: string at ${item.offset}`);
                }
              }
              if (part.methodBlocks?.decoded) {
                for (const block of part.methodBlocks.items) {
                  if (block.ranges.some(([a, b]) => a < 0 || b > own || a >= b)) failures.push(`${where}: block at ${block.offset}`);
                }
              }
            }
            payload[at] = (payload[at] as number) ^ mask;
          }
        }
      }
      expect(failures.slice(0, 5)).toEqual([]);
    }, 60000);
  }

  it("a payload cut short at any length is refused, or still gives exactly the whole payload's result", () => {
    for (const entry of inputOf("user-pair")) {
      let refused = 0;
      for (let length = 0; length < (entry.payload as Buffer).length; length += 1) {
        const [out] = inspectStructure([
          { ...entry, payload: (entry.payload as Buffer).subarray(0, length), segmentLengths: [length] },
        ]);
        const value = out?.methodTable ?? out?.strings;
        if (!value) throw new Error(`${entry.routine} cut to ${length} bytes has no part`);
        if (!value.decoded) {
          refused += 1;
          expect(value.reason).not.toMatch(/unexpected failure/);
        } else {
          // A payload holds bytes after what a part needs; such a cut must change nothing.
          const [whole] = inspectStructure([entry]);
          expect(value, `${entry.routine} cut to ${length}`).toEqual(whole?.methodTable ?? whole?.strings);
        }
      }
      expect(refused, `${entry.routine}: most cuts are refused`).toBeGreaterThan((entry.payload as Buffer).length / 2);
    }
  });
});

describe("the structure module is inert (AD-35)", () => {
  const source = readFileSync(path.join(HERE, "..", "tools", "objcode-structure.ts"), "utf8");

  it("imports only from objcode-decoder.ts", () => {
    const imports = [...source.matchAll(/^import\s+(?:type\s+)?[^;]*?from\s+"([^"]+)";/gm)].map((match) => match[1]);
    expect(imports).toEqual(["./objcode-decoder.js"]);
  });

  it("has no eval, Function constructor, require, dynamic import or child_process", () => {
    expect(source).not.toMatch(/\beval\b/);
    expect(source).not.toMatch(/\bnew\s+Function\b|\bFunction\s*\(/);
    expect(source).not.toMatch(/\brequire\s*\(/);
    expect(source).not.toMatch(/\bimport\s*\(/);
    expect(source).not.toMatch(/child_process/);
  });

  it("is ASCII only (Rule 14)", () => {
    expect([...source].every((ch) => ch.charCodeAt(0) < 128)).toBe(true);
  });
});

// -- Story 46.3 QA ----------------------------------------------------

describe("what paging relies on, and what the oracle of a long string is (Story 46.3 QA)", () => {
  it("every list is in ascending payload order: rows by entry position, strings and blocks by offset", () => {
    const ascending = (values: number[], label: string): void => {
      for (let i = 1; i < values.length; i += 1) expect(values[i], `${label} item ${i}`).toBeGreaterThan(values[i - 1] as number);
    };
    for (const entry of [...BASE.fixtures, ...STRUCTURE.fixtures]) {
      for (const part of inspectStructure(inputOf(entry.id))) {
        if (part.methodTable) ascending(content(part.methodTable).entries.map((row) => row.at), `${part.routine} rows`);
        if (part.strings) ascending(content(part.strings).items.map((item) => item.offset), `${part.routine} strings`);
        if (part.methodBlocks) ascending(content(part.methodBlocks).items.map((block) => block.offset), `${part.routine} blocks`);
      }
    }
  });

  it("the generated literals of the multi-segment and raw-segment classes are strings with their whole text", () => {
    // The session's generator, repeated here: one seed per class, the character taken from the seed's high bits.
    for (const id of ["multi-segment", "raw-segment"]) {
      const source = script.AUTHORED_CLASSES.find((definition) => definition.name === fixture(id).name) as unknown as {
        seed: number;
        literals: { count: number; kind: string; length: number }[];
      };
      let seed = BigInt(source.seed);
      const expected: string[] = [];
      for (const group of source.literals) {
        for (let i = 0; i < group.count; i += 1) {
          let text = "";
          for (let j = 0; j < group.length; j += 1) {
            seed = (seed * 1103515245n + 12345n) % 2147483648n;
            const high = Number(seed / 65536n);
            text += String.fromCharCode(group.kind === "wide" ? 256 + (high % 55000) : 35 + (high % 92));
          }
          expected.push(text);
        }
      }
      const texts = new Set(stringsOf(inspectStructure(inputOf(id)), ".1").map((item) => item.text));
      expect(expected.length, id).toBeGreaterThan(0);
      expect(expected.map((text) => texts.has(text)), id).toEqual(expected.map(() => true));
    }
  });

  it("65,536 strings are read; one more is refused by name", () => {
    // A layout B payload built here: code end B8 at 140, then one-character strings over three segments. Pointer 7 (in
    // segment 2) ends the pool. Segment 0 holds 32,697 strings and one zero byte, segment 1 32,768.
    const read = (inLast: number): StructurePart<{ items: PoolString[] }> => {
      const pool = (strings: number): Buffer => Buffer.from(Array.from({ length: strings }, () => [1, 97]).flat());
      const header = Buffer.alloc(141);
      header[126] = 3;
      header[127] = 1;
      header.writeUInt16LE(140, 16);
      header.writeUInt16LE(2 * inLast, 16 + 2 * 7);
      header[92 + 7 - 4] = 2;
      header[140] = 0xb8;
      const segments = [Buffer.concat([header, pool(32697), Buffer.from([0])]), pool(32768), pool(inLast)];
      const [out] = inspectStructure([
        { routine: "ZZ46ObjMany.1", payload: Buffer.concat(segments), segmentLengths: segments.map((s) => s.length) },
      ]);
      return out?.strings as StructurePart<{ items: PoolString[] }>;
    };

    expect(content(read(71)).items).toHaveLength(65536);
    expect(read(72)).toEqual({ decoded: false, inferredFrom: INFERRED, reason: "the routine holds more than 65536 strings" });
  });
});
