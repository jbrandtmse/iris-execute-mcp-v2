/**
 * Epic 46 capstone gate (Story 46.3, AC 46.3.6 and 46.3.7; Rules #21 and #59): `iris_global_hexdump` and
 * `iris_routine_objcode` through the BUILT dev server and the real SDK client. It is the epic-done gate and runs in the
 * DEFAULT suite. The hermetic legs use a local route stub and need no IRIS; they FAIL (never skip) on a stale or missing
 * dist. The armed legs run against a throwaway IRIS only.
 *
 * Each check names its oracle, the mutation that turns it red and the PATH that mutation runs on (Rule #59). The mutations are
 * recorded in the story spec under `## Verification`; each is a temporary edit that is restored.
 *
 *  H1  hex dump: every committed ZZDUMP capture (`zzdump-captures.json`: narrow, wide, control, empty, `$list`, `$vector`, the
 *      long window) served by the stub comes back unchanged, and `formatHexDump` of the built dist renders the narrow
 *      captures' values to the same text. Oracle: the terminal's own ZZDUMP output, and the values written here from each
 *      capture's `setup`. Mutations: trim each line of the dump in `globalHexdumpTool`, on the path stdio `tools/call` -> the
 *      built tool's handler; show byte 31 as itself in `hex-dump.ts`, on the path of the built function. Rebuild dev for each.
 *      A 32-character window continued by `nextOffset` alone gives the whole `narrow-300` capture. Mutation: no `nextOffset` in
 *      `globalHexdumpTool`, on the same stdio path.
 *  H2  inspector: every class of `robj-captures.json` and `robj-structure-captures.json` gives the stored length IRIS stated,
 *      the decompressed length `^rINDEX` states (`size - 16 - 8n`, `n` the segment count of the stored value) and the method
 *      names and argument counts IRIS compiled (`compiledMethods`, an abstract method without an entry) or the authored sources
 *      declare. Mutations: read `w(5)` for both entry counts of the method table (`objcode-structure.ts`); report the stored or
 *      the decompressed length one too high (`routine.ts`). Rebuild dev for each. Path: the built tool over the stub.
 *  L1  (armed) each capture's `setup` run on IRIS, stored in the global `^ZZ46ObjCapDump` and dumped through the tool equals
 *      the capture. Oracle: the captures. Mutation: as H1, or a change to the route's formatter.
 *  L2  (armed) `ZZ46ObjCap.Plain` (no superclass, another method set in USER) and `ZZ46ObjCap.Child` (registered, one
 *      property) created and compiled through the built server. Plain's decoded table equals its declared methods and argument
 *      counts in both namespaces, where an abstract method has no entry and a method whose whole body is a constant has one
 *      without an offset; every declared method of Child is in its table with its argument count, and every other row is a
 *      property method or a compiled method of the class. Oracle: the sources written here and
 *      `%Dictionary.CompiledMethod` read over Atelier. Mutations: read the argument count from the flag byte of a block start;
 *      drop the rows without an offset; send the configured namespace whatever `namespace` says (the USER table goes red). Path: the real route
 *      `GET /routine/objcode` through the built server. CI runs these legs in `suite prepublish-all` (the file is in
 *      `gateTestFiles`).
 *
 * The armed legs write the global `^ZZ46ObjCapDump` (the harness namespace), the classes `ZZ46ObjCap.Plain` (that namespace
 * and USER) and `ZZ46ObjCap.Child`, and remove all of them, asserting that nothing is left. Needs no IRIS except the armed
 * legs. Cross-package checks live in `@iris-mcp/all` (rule #45).
 */

import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  assertDeployedBootstrapVersion,
  atelierQuery,
  distEntry,
  docFixtures,
  firstText,
  irisTargetFromEnv,
  openWireSession,
  resolveSdkEsmDir,
  skipIfReason,
  staleDistReason,
  startRouteStub,
  stubEnvelope,
  stubTarget,
  teardownRecorder,
  type IrisTarget,
  type RouteStub,
  type WireSession,
} from "./process-gate-helpers.js";
import { liveGateTarget } from "../../../shared/src/test-helpers/live-target.js";
import { throwawayEnvProblems } from "../../../../scripts/throwaway-iris.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..", "..", "..", "..");
const DEV = path.join(REPO_ROOT, "packages", "iris-dev-mcp");

const LIVE = liveGateTarget();
const TEST_TIMEOUT_MS = 120_000;

const DUMP_GLOBAL = "ZZ46ObjCapDump";
const PLAIN = "ZZ46ObjCap.Plain";
const CHILD = "ZZ46ObjCap.Child";
const SECOND_NAMESPACE = "USER";

// -- The oracles ------------------------------------------------------------

interface DumpCapture {
  id: string;
  setup: string;
  dump: string;
  length: number;
  wide: boolean;
  vector: boolean;
  lineRange?: [number, number];
}
interface CompiledMethod {
  name: string;
  argumentCount: number;
  abstract: boolean;
  own: boolean;
}
interface ClassCapture {
  name: string;
  resolvedAs: string;
  classDefined: boolean;
  routines: { routine: string; storedBase64: string; storedLength: number; indexEntry: { size: number } | null }[];
  compiledMethods?: CompiledMethod[];
}
interface CaptureScript {
  AUTHORED_CLASSES: { name: string; methods: { name: string; spec: string }[]; literals: { prefix: string; count: number }[] }[];
}

const fixtureFile = <T>(file: string): T[] =>
  (JSON.parse(readFileSync(path.join(DEV, "src", "__tests__", "fixtures", file), "utf8")) as { fixtures: T[] }).fixtures;

const DUMPS = fixtureFile<DumpCapture>("zzdump-captures.json");
const CLASSES = [...fixtureFile<ClassCapture>("robj-captures.json"), ...fixtureFile<ClassCapture>("robj-structure-captures.json")].filter(
  (entry) => entry.resolvedAs === "class",
);

/** The window of the value a capture shows: the whole value, or the lines its `lineRange` keeps. */
const windowOf = (capture: DumpCapture): { offset: number; maxLength: number; returned: number } => {
  const offset = capture.lineRange ? (capture.lineRange[0] - 1) * 16 : 0;
  const maxLength = capture.lineRange ? (capture.lineRange[1] - capture.lineRange[0] + 1) * 16 : 1024;
  return { offset, maxLength, returned: Math.min(maxLength, capture.length - offset) };
};

/** The captured methods IRIS keeps as a value (their body returns a constant): they have no code offset. */
const VALUE_METHODS = new Set(["ZZ46ObjFixture.Mv Plain", "ZZ46ObjStruct.Kinds Constant"]);

/** The characters of the narrow captures' values, written from each capture's `setup`. */
const NARROW_VALUES: Record<string, number[]> = {
  "narrow-13": [...Buffer.from("Hello, World!", "latin1")],
  "narrow-16": [...Buffer.from("ABCDEFGHIJKLMNOP", "latin1")],
  "narrow-43": [...Buffer.from("The quick brown fox jumps over the lazy dog", "latin1")],
  "narrow-300": Array.from({ length: 300 }, (_, i) => 33 + (i % 94)),
  control: [0, 1, 9, 10, 13, 27, 31, 32, 126, 127, 128, 159, 160, 255, "z".charCodeAt(0)],
  empty: [],
};

// -- The built server over a local route stub -----------------------------------

function sdkEsmDir(): string {
  const stale = ["shared", "iris-dev-mcp"].map((pkg) => staleDistReason(REPO_ROOT, pkg)).find((reason) => reason !== undefined);
  if (stale !== undefined) throw new Error(`The Epic 46 capstone drives the built dev dist, so a stale or missing dist FAILS it: ${stale}`);
  const sdk = resolveSdkEsmDir(REPO_ROOT);
  if (sdk === undefined) throw new Error("Could not resolve the @modelcontextprotocol/client ESM build under node_modules/.pnpm; run pnpm install from the repo root.");
  return sdk;
}

/** A built dev server against a stub that serves the one GET route. */
async function overStub(route: string, reply: (query: Record<string, unknown>) => unknown): Promise<{ stub: RouteStub; session: WireSession }> {
  const sdk = sdkEsmDir();
  const stub = await startRouteStub(route, "GET");
  stub.serving = true;
  stub.reply = (query) => stubEnvelope(reply(query));
  const session = await openWireSession(
    { sdkEsmDir: sdk, entry: distEntry(REPO_ROOT, "iris-dev-mcp"), target: stubTarget(stub.port, "stand-in"), clientName: "epic46-capstone-gate" },
    { IRIS_AUTO_INSTALL: "false" },
  );
  return { stub, session };
}

const structured = <T>(result: { isError?: boolean; content?: Array<{ text?: string }>; structuredContent?: Record<string, unknown> }): T => {
  expect(result.isError, firstText(result)).toBeFalsy();
  return result.structuredContent as unknown as T;
};

// -- H1: the hex dump ---------------------------------------------------------

/** The window of one page of the paging case. */
const PAGE = 32;

describe("Epic 46 capstone H1: the hex dump tool returns every ZZDUMP capture unchanged", () => {
  let server: Awaited<ReturnType<typeof overStub>>;

  const answer = (capture: DumpCapture): Record<string, unknown> => {
    const { offset, returned } = windowOf(capture);
    return {
      dollarData: 1,
      length: capture.length,
      wide: capture.wide,
      vector: capture.vector,
      offset,
      returned,
      truncated: offset + returned < capture.length,
      dump: capture.dump,
    };
  };

  beforeAll(async () => {
    server = await overStub("/api/executemcp/v2/global/dump", (query) => {
      const capture = DUMPS.find((entry) => `"${entry.id}"` === query["subscripts"]) as DumpCapture;
      if (capture.id !== "narrow-300" || query["maxLength"] !== String(PAGE)) return answer(capture);
      // One page: the capture's lines for the query's window (16 characters to a line).
      const offset = Number(query["offset"]);
      const returned = Math.min(PAGE, capture.length - offset);
      const dump = capture.dump.split("\n").slice(offset / 16, Math.ceil((offset + returned) / 16)).join("\n");
      return { ...answer(capture), offset, returned, truncated: offset + returned < capture.length, dump };
    });
  }, TEST_TIMEOUT_MS);

  afterAll(async () => {
    await server?.session.close();
    await server?.stub.close();
  });

  it(
    "each capture's result is the stub's, field for field, with its dump in the text",
    async () => {
      expect(DUMPS.map((capture) => capture.id)).toEqual(expect.arrayContaining(["narrow-13", "wide", "control", "empty"]));
      for (const capture of DUMPS) {
        const { offset, maxLength } = windowOf(capture);
        const result = await server.session.call("iris_global_hexdump", {
          global: DUMP_GLOBAL,
          subscripts: `"${capture.id}"`,
          offset,
          maxLength,
        });

        expect(structured(result), capture.id).toEqual(answer(capture));
        if (capture.dump !== "") expect(firstText(result).endsWith(`\n\n${capture.dump}`), capture.id).toBe(true);
      }
    },
    TEST_TIMEOUT_MS,
  );

  it(
    "narrow-300 read 32 characters at a time by nextOffset alone gives the whole captured dump",
    async () => {
      const capture = DUMPS.find((entry) => entry.id === "narrow-300") as DumpCapture;
      const pages: string[] = [];
      for (let offset: number | undefined = 0; offset !== undefined; ) {
        expect(pages.length, "the paging ends").toBeLessThan(20);
        const out: { dump: string; nextOffset?: number } = structured(
          await server.session.call("iris_global_hexdump", { global: DUMP_GLOBAL, subscripts: `"${capture.id}"`, offset, maxLength: PAGE }),
        );
        pages.push(out.dump);
        offset = out.nextOffset;
      }
      expect(pages).toHaveLength(Math.ceil(capture.length / PAGE));
      expect(pages.join("\n")).toBe(capture.dump);
    },
    TEST_TIMEOUT_MS,
  );

  it("formatHexDump of the built dist renders each narrow capture's value to the captured text", async () => {
    const { formatHexDump } = (await import(pathToFileURL(path.join(DEV, "dist", "tools", "hex-dump.js")).href)) as {
      formatHexDump(bytes: Uint8Array, offset: number): string;
    };
    const narrow = DUMPS.filter((capture) => NARROW_VALUES[capture.id] !== undefined);
    expect(narrow.map((capture) => capture.id)).toEqual(Object.keys(NARROW_VALUES));
    for (const capture of narrow) {
      const bytes = Uint8Array.from(NARROW_VALUES[capture.id] as number[]);
      expect(bytes.length, capture.id).toBe(capture.length);
      expect(formatHexDump(bytes, 0), capture.id).toBe(capture.dump);
    }
  });
});

// -- H2: the object-code inspector ----------------------------------------------

interface Row {
  name: string;
  argumentCount: number | null;
  offset: number | null;
  verified: boolean;
  propertyMethod?: boolean;
}
interface Entry {
  routine: string;
  storedLength: number;
  decoded: boolean;
  decompressedLength: number;
  methodTable?: { decoded: boolean; reason?: string; total: number; nextOffset?: number; entries: Row[] };
}

/** Every row of a class's method table through `session`, paged by `nextOffset`, and the first page's routine entries. */
async function tableOf(session: WireSession, name: string, namespace?: string): Promise<{ rows: Row[]; routines: Entry[] }> {
  const rows: Row[] = [];
  let routines: Entry[] = [];
  let total = 0;
  for (let offset: number | undefined = 0; offset !== undefined; ) {
    const out: { routines: Entry[] } = structured(
      await session.call("iris_routine_objcode", { name, offset, maxLength: 16, ...(namespace === undefined ? {} : { namespace }) }),
    );
    if (offset === 0) routines = out.routines;
    const table = out.routines[0]?.methodTable;
    expect(table?.decoded, `${name}: ${table?.reason}`).toBe(true);
    total = table?.total ?? 0;
    rows.push(...(table?.entries ?? []));
    offset = table?.nextOffset;
  }
  expect(rows, `${name}: the table paged to its end`).toHaveLength(total);
  return { rows, routines };
}

describe("Epic 46 capstone H2: the inspector gives every captured class the lengths and methods IRIS recorded", () => {
  let server: Awaited<ReturnType<typeof overStub>>;
  let script: CaptureScript;

  beforeAll(async () => {
    script = (await import(pathToFileURL(path.join(DEV, "scripts", "capture-robj-fixtures.mjs")).href)) as CaptureScript;
    server = await overStub("/api/executemcp/v2/routine/objcode", (query) => {
      const capture = CLASSES.find((entry) => entry.name === query["name"]) as ClassCapture;
      return {
        name: capture.name,
        namespace: query["namespace"],
        irisVersion: "IRIS stand-in",
        resolvedAs: capture.resolvedAs,
        classDefined: capture.classDefined,
        routines: capture.routines,
      };
    });
  }, TEST_TIMEOUT_MS);

  afterAll(async () => {
    await server?.session.close();
    await server?.stub.close();
  });

  /** `[name, argumentCount]` of every method a capture's table must hold. */
  const expectedMethods = (capture: ClassCapture): Array<[string, number]> => {
    if (capture.compiledMethods) {
      return capture.compiledMethods.filter((method) => method.own && !method.abstract).map((method) => [method.name, method.argumentCount]);
    }
    const source = script.AUTHORED_CLASSES.find((definition) => definition.name === capture.name);
    if (!source) throw new Error(`no authored source for ${capture.name}`);
    return [
      ...source.methods.map((method): [string, number] => [method.name, method.spec === "" ? 0 : method.spec.split(",").length]),
      ...source.literals.flatMap((group) => Array.from({ length: group.count }, (_, i): [string, number] => [`${group.prefix}${i + 1}`, 0])),
    ];
  };

  it(
    "stored length, ^rINDEX's decompressed length, and each recorded method with its argument count",
    async () => {
      expect(CLASSES.length).toBeGreaterThanOrEqual(11);
      for (const capture of CLASSES) {
        const { rows, routines } = await tableOf(server.session, capture.name);

        expect(routines.map((entry) => entry.routine)).toEqual(capture.routines.map((entry) => entry.routine));
        for (const [index, recorded] of capture.routines.entries()) {
          const segments = Buffer.from(recorded.storedBase64, "base64").readUInt32LE(14);
          expect(routines[index], recorded.routine).toMatchObject({
            decoded: true,
            storedLength: recorded.storedLength,
            decompressedLength: (recorded.indexEntry?.size ?? 0) - 16 - 8 * segments,
          });
        }
        for (const [name, count] of expectedMethods(capture)) {
          const found = rows.filter((row) => row.name === name);
          expect(found, `${capture.name} ${name}`).toHaveLength(1);
          // A method IRIS keeps as a value has no code offset, so no count is read for it; every other one has both.
          const value = VALUE_METHODS.has(`${capture.name} ${name}`);
          expect(found[0]?.argumentCount, `${capture.name} ${name}`).toBe(value ? null : count);
        }
        const known =
          capture.compiledMethods?.filter((method) => !method.abstract).map((method) => method.name) ??
          expectedMethods(capture).map(([name]) => name);
        expect(rows.map((row) => row.name).filter((name) => !known.includes(name)), capture.name).toEqual([]);
      }
    },
    TEST_TIMEOUT_MS,
  );
});

// -- The armed legs -----------------------------------------------------------

/** A method of a class the armed leg writes: its arguments, and whether it is an instance, a constant or an abstract method. */
interface Declared {
  name: string;
  args: string[];
  instance?: boolean;
  constant?: boolean;
  abstract?: boolean;
}

/** `Plain` in the harness namespace and in USER: different method sets, so a table from the wrong namespace shows. */
const PLAIN_METHODS: Declared[] = [
  { name: "Two", args: ["a", "b"] },
  { name: "Inst", args: ["a"], instance: true },
  { name: "Five", args: ["a", "b", "c", "d", "e"] },
  { name: "None", args: [] },
  { name: "Constant", args: [], constant: true },
  { name: "Later", args: ["a", "b", "c"], abstract: true },
];
const PLAIN_METHODS_SECOND: Declared[] = [
  { name: "Seven", args: ["a", "b", "c", "d", "e", "f", "g"] },
  { name: "Two", args: ["a"] },
  { name: "Never", args: ["a"], abstract: true },
];
const CHILD_METHODS: Declared[] = [
  { name: "Show", args: ["a", "b", "c", "d"] },
  { name: "Get", args: [], instance: true },
];

const classSource = (name: string, head: string, members: string[], methods: Declared[]): string =>
  [
    `Class ${name}${head}`,
    "{",
    ...members,
    ...methods.flatMap((method) => [
      `${method.instance ? "Method" : "ClassMethod"} ${method.name}(${method.args.join(", ")})${method.abstract ? " [ Abstract ]" : ""}`,
      "{",
      ...(method.abstract ? [] : method.constant ? ["    Quit 1"] : [`    Set x = ${method.args.length > 0 ? method.args.join(" _ ") : "1"}`, "    Quit x"]),
      "}",
    ]),
    "}",
  ].join("\n");

const counts = (methods: Declared[]): Array<[string, number]> =>
  methods.map((method): [string, number] => [method.name, method.args.length]).sort();

const armedSkip = LIVE.skipReason;

describe("Epic 46 capstone armed legs (L1, L2) on a throwaway IRIS", () => {
  let target: IrisTarget;
  let session: WireSession;

  const inNamespace = (namespace: string): IrisTarget => ({ ...target, namespace });
  const namespaces = (): string[] => [target.namespace, SECOND_NAMESPACE];

  /** `$Data` of the scratch global, through the built server. */
  async function dumpGlobalData(): Promise<string> {
    const result = await session.call("iris_execute_command", { command: `Write $Data(^${DUMP_GLOBAL})` });
    return String(structured<{ output: string }>(result).output);
  }

  /** `[name, argument count]` of the methods `%Dictionary.CompiledMethod` lists for `cls`, its own or all. */
  async function compiled(cls: string, namespace: string, own: boolean): Promise<Array<[string, number]>> {
    const rows = await atelierQuery(
      inNamespace(namespace),
      `SELECT Name, $LISTLENGTH(FormalSpecParsed) AS Arguments FROM %Dictionary.CompiledMethod WHERE "parent" = '${cls}'` +
        (own ? ` AND Origin = '${cls}'` : ""),
    );
    return rows.map((row): [string, number] => [String(row["Name"]), Number(row["Arguments"] || 0)]).sort();
  }

  async function removeFixtures(): Promise<void> {
    const recorder = teardownRecorder();
    for (const namespace of namespaces()) {
      for (const name of [CHILD, PLAIN]) {
        await recorder.attempt(`delete ${name} in ${namespace}`, () => docFixtures(session, namespace).removeDoc(`${name}.cls`));
      }
    }
    await recorder.attempt(`kill ^${DUMP_GLOBAL}`, async () => {
      structured(await session.call("iris_execute_command", { command: `Kill ^${DUMP_GLOBAL}` }));
    });
    if (recorder.problems.length > 0) throw new Error(`removing the ZZ46ObjCap fixtures failed: ${recorder.problems.join(" | ")}`);
  }

  beforeAll(async () => {
    if (armedSkip !== undefined) return;
    // Armed: it runs only against a throwaway the harness started, and it never skips from here on.
    const problems = throwawayEnvProblems(process.env);
    if (problems.length > 0) {
      throw new Error(
        "IRIS_REQUIRE_LIVE is set, so the Epic 46 capstone's armed legs may not be skipped, but they create classes and a global, " +
          `so they run only against a throwaway IRIS that scripts/throwaway-iris.mjs started (node scripts/throwaway-iris.mjs exec ...): ${problems.join(" ")}`,
      );
    }
    const sdk = sdkEsmDir();
    target = irisTargetFromEnv();
    if (target.namespace.toUpperCase() === SECOND_NAMESPACE) {
      throw new Error(`the armed legs need two namespaces: IRIS_NAMESPACE is ${target.namespace}, and the second is ${SECOND_NAMESPACE}`);
    }
    // An armed run with an unreachable target FAILS: this throws.
    await atelierQuery(target, "SELECT 1 AS One");

    session = await openWireSession(
      { sdkEsmDir: sdk, entry: distEntry(REPO_ROOT, "iris-dev-mcp"), target, clientName: "epic46-capstone-gate-armed" },
      {},
    );
    await assertDeployedBootstrapVersion(REPO_ROOT, target);
    await removeFixtures();

    const write = async (namespace: string, name: string, source: string): Promise<void> => {
      const docs = docFixtures(session, namespace);
      await docs.putDoc(`${name}.cls`, source);
      await docs.compileDoc(`${name}.cls`);
    };
    await write(target.namespace, PLAIN, classSource(PLAIN, "", [], PLAIN_METHODS));
    await write(SECOND_NAMESPACE, PLAIN, classSource(PLAIN, "", [], PLAIN_METHODS_SECOND));
    await write(target.namespace, CHILD, classSource(CHILD, " Extends %RegisteredObject", ["Property Label As %String;"], CHILD_METHODS));
  }, 600_000);

  afterAll(async () => {
    if (armedSkip !== undefined || session === undefined) return;
    try {
      await removeFixtures();
      expect(await dumpGlobalData(), `^${DUMP_GLOBAL} is gone`).toBe("0");
      for (const namespace of namespaces()) {
        const rows = await atelierQuery(
          inNamespace(namespace),
          "SELECT COUNT(*) AS Classes FROM %Dictionary.ClassDefinition WHERE Name %STARTSWITH 'ZZ46ObjCap.'",
        );
        expect(Number(rows[0]?.["Classes"]), `no ZZ46ObjCap class in ${namespace}`).toBe(0);
        for (const name of [PLAIN, CHILD]) {
          const left = await session.call("iris_routine_objcode", { name, namespace });
          expect(structured<{ found: boolean }>(left).found, `no object code of ${name} in ${namespace}`).toBe(false);
        }
      }
    } finally {
      await session.close();
    }
  }, 300_000);

  it(
    "L1: each capture's value, set from its setup and dumped through the tool, equals the capture",
    async (ctx) => {
      if (skipIfReason(armedSkip, ctx)) return;
      for (const capture of DUMPS) {
        const stored = await session.call("iris_execute_command", { command: `${capture.setup} Set ^${DUMP_GLOBAL}("${capture.id}")=v` });
        expect(stored.isError, `${capture.id}: ${firstText(stored)}`).toBeFalsy();
        const { offset, maxLength, returned } = windowOf(capture);
        const result = await session.call("iris_global_hexdump", {
          global: DUMP_GLOBAL,
          subscripts: `"${capture.id}"`,
          offset,
          maxLength,
        });

        expect(structured(result), capture.id).toMatchObject({
          dump: capture.dump,
          length: capture.length,
          wide: capture.wide,
          vector: capture.vector,
          returned,
        });
      }
    },
    TEST_TIMEOUT_MS,
  );

  it(
    "L2: Plain's table is each namespace's declared methods and argument counts, as IRIS compiled them",
    async (ctx) => {
      if (skipIfReason(armedSkip, ctx)) return;
      for (const [namespace, declared] of [
        [target.namespace, PLAIN_METHODS],
        [SECOND_NAMESPACE, PLAIN_METHODS_SECOND],
      ] as const) {
        const { rows } = await tableOf(session, PLAIN, namespace);

        // The dictionary lists every declared method; the table holds each one but the abstract.
        expect(await compiled(PLAIN, namespace, false), `${namespace}: the dictionary against the source`).toEqual(counts(declared));
        const held = declared.filter((method) => !method.abstract);
        expect(held.length, `${namespace}: an abstract method is declared`).toBe(declared.length - 1);
        expect(rows.map((row) => row.name).sort(), `${namespace}: the table against the source`).toEqual(held.map((method) => method.name).sort());
        for (const method of held) {
          expect(rows.find((row) => row.name === method.name), `${namespace} ${method.name}`).toMatchObject(
            method.constant
              ? { offset: null, argumentCount: null, verified: false, reason: expect.stringMatching(/^no code offset: entry kind \d+, value 1$/) }
              : { offset: expect.any(Number), argumentCount: method.args.length, verified: true },
          );
        }
      }
    },
    TEST_TIMEOUT_MS,
  );

  it(
    "L2: Child's table holds every declared method with its argument count, and nothing that is not its own or compiled",
    async (ctx) => {
      if (skipIfReason(armedSkip, ctx)) return;
      const { rows } = await tableOf(session, CHILD);
      const all = await compiled(CHILD, target.namespace, false);
      const own = await compiled(CHILD, target.namespace, true);

      for (const [name, count] of counts(CHILD_METHODS)) {
        expect(own, `${name} against the dictionary`).toContainEqual([name, count]);
        expect(rows.filter((row) => row.name === name), name).toEqual([expect.objectContaining({ verified: true, argumentCount: count })]);
      }
      for (const row of rows) {
        expect(row.propertyMethod === true || all.some(([name]) => name === row.name), row.name).toBe(true);
      }
      expect(rows.some((row) => row.propertyMethod === true), "the property gives property methods").toBe(true);
    },
    TEST_TIMEOUT_MS,
  );
});
