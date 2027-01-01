/**
 * Story 46.2 (AC 46.2.8, AC 46.2.9, the Integration AC; AD-12; Rules #26, #34, #36, #54, #59) - the route and decoder oracle of
 * `iris_routine_objcode`, against a REAL IRIS.
 *
 * `routineObjcodeTool.handler` runs through a real `IrisHttpClient` and the deployed route `GET /routine/objcode`
 * (`ExecuteMCPv2.REST.Routine:ObjCode`); the decoder and the renderer run in this process. Legs:
 *
 *  - the same class compiled in two namespaces (NS1 and NS2): each returns `.0` and `.1` decoded, and its own namespace's
 *    marker is in the decompressed payload of `.1` (Rule #34: the oracle varies with the namespace);
 *  - system routines (`%Library.String`, `%csr.csp.IFBASIC`, `%SYS.TokenAuth`, `%SYS.SHARDSRV`, a ZEN chart routine with a raw
 *    segment, `EnsUtil`): they are InterSystems code, so the gate asserts decoded fields only (decoded true, segment count and
 *    storage methods, lengths that agree with the header and `^rINDEX`, the database) and never stores or compares their bytes
 *    (DW-799); `%Library.String.1` also proves a routine mapped from another database: its `database.directory` is IRISLIB's,
 *    not the class's (AC 46.2.9);
 *  - an authored large class (`ZZ46ObjGate.Large`, nine methods of random printable text) decodes to several segments, and is
 *    the AD-12 pin: `formatHexDump` of stored-byte windows (offset 0 and 65,520, 32 bytes each, the second past 0x10000)
 *    equals the text `globalHexdumpTool` (`GET /global/dump`, formatted on IRIS) returns for the same window of the `^rOBJ`
 *    node;
 *  - an authored class of characters above U+00FF (`ZZ46ObjGate.Wide`), whose first segment IRIS stores raw at exactly 65,536
 *    bytes with a stored length of 0 (DW-800): it decodes, and every literal of its source is in the payload;
 *  - the matrix rows: `.cls` suffix, a routine name, a name with no object code, a class saved but never compiled, and the
 *    names the route refuses before any read;
 *  - a least-privilege account (`%Development:U` plus read on NS1's database, no `%All`, no NS2 database resource) that reads
 *    NS1's class and the IRISLIB routine and is refused on NS2 with IRIS's `<PROTECT>` text;
 *  - Story 46.3 (AC 46.3.1 kept true on the build under test; Rules #34, #54): the method table, strings and method blocks of
 *    six system classes (deployed, persistent, with a `.2`, with methods in more than three segments), paged to the end, decoded
 *    fields only: every part decoded, every row verified or one that holds a value, and each declared, non-abstract method's
 *    argument count, class flag and private flag equal to `%Dictionary.CompiledMethod`; and `ZZ46ObjGate.Sample`, compiled with
 *    different method sets in NS1 and NS2, whose table is each namespace's own.
 *
 * Arming: runs only with `IRIS_REQUIRE_LIVE=1` (or `true`), against the target named by `IRIS_HOST`/`IRIS_PORT`/`IRIS_USERNAME`/
 * `IRIS_PASSWORD`/`IRIS_NAMESPACE` (`@iris-mcp/shared/test-helpers/live-target`). NS1 is `IRIS_NAMESPACE` (HSCUSTOM in CI and in the
 * local recipe), NS2 is `USER`. Every leg also requires `throwawayEnvProblems()` to be empty (`IRIS_THROWAWAY` set by
 * `scripts/throwaway-iris.mjs exec`, `127.0.0.1`, a port that is not 52773 or 1972): the route exists only where the changed embed
 * is deployed, and the legs create a user and a role. Otherwise every leg skips with that reason before any request.
 *
 * Writes the classes `ZZ46ObjGate.Sample` (NS1 and NS2, compiled), `ZZ46ObjGate.Large` and `ZZ46ObjGate.Wide` (NS1, compiled) and
 * `ZZ46ObjGate.NoCode` (NS1, saved, never compiled), the role `Qa462Role` and the user `Qa462Lp`; `afterAll` removes all of them and asserts that nothing named `ZZ46ObjGate` or `Qa462` is left.
 */

import path from "node:path";
import { randomBytes, randomInt } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  IrisApiError,
  IrisHttpClient,
  atelierPath,
  buildToolContext,
  loadConfig,
  negotiateVersion,
  ping,
  type ToolContext,
} from "@iris-mcp/shared";
import { connectDistServer } from "./dist-client-helpers.js";
import { liveConnectionEnv, liveGateTarget } from "@iris-mcp/shared/test-helpers/live-target";
import { docCompileTool } from "../tools/compile.js";
import { docPutTool } from "../tools/doc.js";
import { globalHexdumpTool } from "../tools/global.js";
import { formatHexDump } from "../tools/hex-dump.js";
import { decodeObjectCode } from "../tools/objcode-decoder.js";
import { inspectStructure, type MethodBlock } from "../tools/objcode-structure.js";
import { routineObjcodeTool } from "../tools/routine.js";
import { readStoredLines, removeStored } from "./live-doc-helpers.js";
import { isMissingUserError, namespaceDatabaseResource } from "./live-principal-helpers.js";

const LIVE = liveGateTarget();
const IRIS_HOST = LIVE.target.host;
const IRIS_PORT = LIVE.target.port;
const NS1 = LIVE.target.namespace;
const NS2 = "USER";

const REQUIRE_LIVE = process.env.IRIS_REQUIRE_LIVE === "1" || process.env.IRIS_REQUIRE_LIVE === "true";

const SAMPLE = "ZZ46ObjGate.Sample";
const NOCODE = "ZZ46ObjGate.NoCode";
const LARGE = "ZZ46ObjGate.Large";
/** The large class: this many methods, each returning a literal of this many characters (about 190,000 bytes of code in all). */
const LARGE_METHODS = 9;
const LARGE_LITERAL_LENGTH = 21000;
const WIDE = "ZZ46ObjGate.Wide";
/** The wide class: this many methods, each returning a literal of this many characters above U+00FF (2 bytes each in the payload). */
const WIDE_METHODS = 25;
const WIDE_LITERAL_LENGTH = 2000;
const MARKER1 = "ZZ46-GATE-NS1";
const MARKER2 = "ZZ46-GATE-NS2";
const ROLE = "Qa462Role";
const USER = "Qa462Lp";
const SECURITY_PATH = "/api/executemcp/v2/security";
const ROUTE_PATH = "/api/executemcp/v2/routine/objcode";

const HERE = path.dirname(fileURLToPath(import.meta.url));
/** The throwaway harness, loaded at run time: it lives outside this package's `src` (no declaration, no rootDir entry). */
const HARNESS_URL = pathToFileURL(path.resolve(HERE, "..", "..", "..", "..", "scripts", "throwaway-iris.mjs")).href;

interface RouteRoutine {
  routine: string;
  storedBase64: string;
  storedLength: number;
  subnodes: { name: string; length: number; base64: string }[];
  indexEntry: { timestamp: string; size: number } | null;
  database: { system: string; directory: string };
}
interface RouteResult {
  name: string;
  namespace: string;
  irisVersion: string;
  resolvedAs: "routine" | "class" | "none";
  classDefined: boolean;
  routines: RouteRoutine[];
}
interface ToolStructured {
  namespace: string;
  found: boolean;
  resolvedAs: string;
  classDefined: boolean;
  reason?: string;
  irisVersion: string;
  methodFound?: boolean;
  methodReason?: string;
  routines: Array<{
    routine: string;
    decoded: boolean;
    dumpOf: string;
    segments?: Array<{ compression: string; uncompressedLength: number; storedLength: number }>;
    decompressedLength?: number;
    database: { system: string; directory: string };
    reason?: string;
  }>;
}

let skipReason: string | undefined;
let client: IrisHttpClient;
let ctx: ToolContext;
let lp: ToolContext;
let lpClient: IrisHttpClient;
let atelierVersion = 0;
/** The literals of `ZZ46ObjGate.Wide`, generated per run. */
let wideLiterals: string[] = [];

/** Every class document the gate writes. */
const WRITTEN = [[SAMPLE, NS1], [SAMPLE, NS2], [NOCODE, NS1], [LARGE, NS1], [WIDE, NS1]] as const;

// -- Helpers ---------------------------------------------------------

/** The class source: one class method that returns `marker`. */
const classLines = (name: string, marker: string): string[] => [
  `Class ${name} Extends %RegisteredObject`,
  "{",
  "ClassMethod Marker() As %String",
  "{",
  `    Quit "${marker}"`,
  "}",
  "}",
];

/** A class source with methods `M1`..`M<n>`, each `Quit` of one of `literals` (none may hold a quote). */
const literalClassLines = (name: string, literals: string[]): string[] => [
  `Class ${name} Extends %RegisteredObject`,
  "{",
  ...literals.flatMap((literal, index) => [`ClassMethod M${index + 1}() As %String`, "{", `    Quit "${literal}"`, "}"]),
  "}",
];

/** A random base64 literal of the large class. */
const largeLiteral = (): string => randomBytes(Math.ceil((LARGE_LITERAL_LENGTH * 3) / 4)).toString("base64").slice(0, LARGE_LITERAL_LENGTH);

/** A random literal of characters from U+0100 to U+D7FF (no surrogate), without U+2000-U+206F (line separators and format characters). */
const wideLiteral = (): string =>
  Array.from({ length: WIDE_LITERAL_LENGTH }, () => {
    const code = 0x100 + randomInt(0xd700 - 0x70);
    return String.fromCharCode(code < 0x2000 ? code : code + 0x70);
  }).join("");

/** Save and compile a class through the real tool handlers. */
async function createClass(name: string, namespace: string, marker: string, compile: boolean, source?: string[]): Promise<void> {
  const saved = await docPutTool.handler({ name: `${name}.cls`, content: (source ?? classLines(name, marker)).join("\n"), namespace }, ctx);
  expect(saved.isError, `saving ${name} in ${namespace}: ${saved.content[0]?.text}`).toBeUndefined();
  if (!compile) return;
  const compiled = await docCompileTool.handler({ doc: `${name}.cls`, namespace }, ctx);
  expect(compiled.isError, `compiling ${name} in ${namespace}: ${compiled.content[0]?.text}`).toBeFalsy();
  expect((compiled.structuredContent as { success?: boolean } | undefined)?.success, `compiling ${name} in ${namespace}`).toBe(true);
}

/** The raw route result, read as `_SYSTEM` (or as the given client). */
async function route(name: string, namespace: string, as: IrisHttpClient = client): Promise<RouteResult> {
  const query = `name=${encodeURIComponent(name)}&namespace=${encodeURIComponent(namespace)}`;
  return (await as.get(`${ROUTE_PATH}?${query}`)).result as RouteResult;
}

/** Inspect through the real handler; the response must not be an error. */
async function inspect(context: ToolContext, args: Record<string, unknown>): Promise<ToolStructured> {
  const result = await routineObjcodeTool.handler(args, context);
  expect(result.isError, `inspecting ${JSON.stringify(args)}: ${result.content[0]?.text}`).toBeUndefined();
  return result.structuredContent as unknown as ToolStructured;
}

/** The decompressed payload of a routine, as a Latin-1 string. */
function payloadText(entry: RouteRoutine): string {
  const decoded = decodeObjectCode(Buffer.from(entry.storedBase64, "base64"));
  if (!decoded.decoded) throw new Error(`${entry.routine} did not decode: ${decoded.reason}`);
  return Buffer.from(decoded.payload).toString("latin1");
}

async function userExists(name: string): Promise<boolean> {
  try {
    await client.get(`${SECURITY_PATH}/user/${encodeURIComponent(name)}`);
    return true;
  } catch (error) {
    if (isMissingUserError(error, name)) return false;
    throw error;
  }
}

async function roleExists(name: string): Promise<boolean> {
  const response = await client.get(`${SECURITY_PATH}/role`);
  return (response.result as Array<{ name: string }>).some((role) => role.name === name);
}

/** Remove everything the gate writes: the principals, then the class documents. */
async function removeFixtures(): Promise<void> {
  if (await userExists(USER)) await client.post(`${SECURITY_PATH}/user`, { action: "delete", name: USER });
  if (await roleExists(ROLE)) await client.post(`${SECURITY_PATH}/role`, { action: "delete", name: ROLE });
  for (const [name, namespace] of WRITTEN) {
    await removeStored(client, atelierVersion, namespace, `${name}.cls`);
  }
}

beforeAll(async () => {
  skipReason = LIVE.skipReason;
  if (skipReason === undefined) {
    // The route exists only where the changed embed is deployed, and the legs create a principal: only on a throwaway the harness
    // started, checked before any request is sent.
    const harness = (await import(HARNESS_URL)) as { throwawayEnvProblems(env: NodeJS.ProcessEnv): string[] };
    const problems = harness.throwawayEnvProblems(process.env);
    if (problems.length > 0) {
      skipReason =
        "this gate needs the changed embed and creates a user and a role, so it runs only against a throwaway IRIS that " +
        `scripts/throwaway-iris.mjs started and seeded (node scripts/throwaway-iris.mjs exec ...): ${problems.join(" ")}`;
      return;
    }
    try {
      const config = loadConfig(liveConnectionEnv(LIVE.target));
      client = new IrisHttpClient(config);
      if (!(await ping(client, 3000))) {
        skipReason = `IRIS is not reachable at http://${IRIS_HOST}:${IRIS_PORT} (check IRIS_HOST/IRIS_PORT).`;
      } else {
        atelierVersion = await negotiateVersion(client);
        ctx = buildToolContext("NS", config, client, atelierVersion);
      }
    } catch (error) {
      skipReason = `IRIS availability probe failed: ${error instanceof Error ? error.message : String(error)}`;
    }
  }
  if (skipReason && REQUIRE_LIVE) {
    throw new Error(`IRIS_REQUIRE_LIVE is set, so this gate may not be skipped: ${skipReason}`);
  }
  if (skipReason) return;

  if (NS1.toUpperCase() === NS2) {
    throw new Error(`this gate needs two different namespaces: IRIS_NAMESPACE is ${NS1} and the second namespace is ${NS2}`);
  }
  const resource = await namespaceDatabaseResource(client, NS1);
  await removeFixtures();
  await createClass(SAMPLE, NS1, MARKER1, true);
  // NS2's class has one method more than NS1's, so a table read from the wrong namespace shows (Story 46.3).
  await createClass(SAMPLE, NS2, MARKER2, true, [
    ...classLines(SAMPLE, MARKER2).slice(0, -1),
    "ClassMethod Second(a, b) As %String",
    "{",
    "    Quit a_b",
    "}",
    "}",
  ]);
  await createClass(NOCODE, NS1, MARKER1, false);
  await createClass(LARGE, NS1, MARKER1, true, literalClassLines(LARGE, Array.from({ length: LARGE_METHODS }, largeLiteral)));
  wideLiterals = Array.from({ length: WIDE_METHODS }, wideLiteral);
  await createClass(WIDE, NS1, MARKER1, true, literalClassLines(WIDE, wideLiterals));

  const password = randomBytes(12).toString("hex");
  await client.post(`${SECURITY_PATH}/role`, {
    action: "create",
    name: ROLE,
    description: "Story 46.2 object code gate (disposable)",
    resources: `%Development:U,${resource}:R`,
  });
  await client.post(`${SECURITY_PATH}/user`, { action: "create", name: USER, password, roles: ROLE });
  const lpConfig = loadConfig({ ...liveConnectionEnv(LIVE.target), IRIS_USERNAME: USER, IRIS_PASSWORD: password });
  lpClient = new IrisHttpClient(lpConfig);
  if (!(await ping(lpClient, 3000))) {
    throw new Error(`the least-privilege account ${USER} cannot reach IRIS at http://${IRIS_HOST}:${IRIS_PORT}: its role or password was not accepted`);
  }
  lp = buildToolContext("NS", lpConfig, lpClient, await negotiateVersion(lpClient));
}, 300000);

afterAll(async () => {
  if (skipReason) return;
  await removeFixtures();
  for (const [name, namespace] of WRITTEN) {
    expect(await readStoredLines(client, atelierVersion, namespace, `${name}.cls`), `no ${name} document in ${namespace} after the run`).toBeUndefined();
    const left = await route(name, namespace);
    expect(left, `no ${name} class or object code in ${namespace} after the run`).toMatchObject({ resolvedAs: "none", classDefined: false });
  }
  expect(await userExists(USER), `no ${USER} user after the run`).toBe(false);
  expect(await roleExists(ROLE), `no ${ROLE} role after the run`).toBe(false);
}, 120000);

// -- The Integration AC: the same class in two namespaces ---------------

describe("iris_routine_objcode reads a class in two namespaces (Story 46.2, Integration AC)", () => {
  it("NS1: .0 and .1 decode, and the payload of .1 holds NS1's marker, not NS2's", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    const out = await inspect(ctx, { name: SAMPLE, namespace: NS1 });
    const raw = await route(SAMPLE, NS1);

    expect(out).toMatchObject({ namespace: NS1, found: true, resolvedAs: "class", classDefined: true });
    expect(out.routines.map((entry) => entry.routine)).toEqual([`${SAMPLE}.0`, `${SAMPLE}.1`]);
    expect(out.routines.every((entry) => entry.decoded && entry.dumpOf === "decompressed")).toBe(true);
    const one = payloadText(raw.routines[1] as RouteRoutine);
    expect(one).toContain(MARKER1);
    expect(one).not.toContain(MARKER2);
    expect(out.irisVersion, "the instance's $ZVERSION").toMatch(/^IRIS .*\d{4}\.\d+ \(Build /);
  }, 60000);

  it("NS2: .0 and .1 decode, and the payload of .1 holds NS2's marker, not NS1's", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    const out = await inspect(ctx, { name: SAMPLE, namespace: NS2 });
    const raw = await route(SAMPLE, NS2);

    // NS2 is not the namespace the service runs in, so an answer labelled with the service's own namespace fails here.
    expect(out).toMatchObject({ namespace: NS2, found: true, resolvedAs: "class", classDefined: true });
    expect(out.routines.map((entry) => entry.routine)).toEqual([`${SAMPLE}.0`, `${SAMPLE}.1`]);
    expect(out.routines.every((entry) => entry.decoded)).toBe(true);
    const one = payloadText(raw.routines[1] as RouteRoutine);
    expect(one).toContain(MARKER2);
    expect(one).not.toContain(MARKER1);
    // The two namespaces map to different databases, so the object code is not the same value.
    const first = (await route(SAMPLE, NS1)).routines[1] as RouteRoutine;
    expect(raw.routines[1]?.database.directory).not.toBe(first.database.directory);
  }, 60000);

  it("a .cls suffix resolves the class, and the routine name resolves that one routine", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    const asClass = await inspect(ctx, { name: `${SAMPLE}.cls`, namespace: NS1 });
    const asRoutine = await inspect(ctx, { name: `${SAMPLE}.1`, namespace: NS1 });
    const upper = await inspect(ctx, { name: `${SAMPLE}.CLS`, namespace: NS1 });

    expect(asClass).toMatchObject({ resolvedAs: "class" });
    expect(asClass.routines).toHaveLength(2);
    expect(upper).toMatchObject({ resolvedAs: "class" });
    expect(asRoutine).toMatchObject({ resolvedAs: "routine" });
    expect(asRoutine.routines.map((entry) => entry.routine)).toEqual([`${SAMPLE}.1`]);
  }, 60000);

  it("method on the class's code routine .1 is answered with how to ask for the class", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    const out = await inspect(ctx, { name: `${SAMPLE}.1`, namespace: NS1, method: "Marker" });

    expect(out).toMatchObject({
      resolvedAs: "routine",
      methodFound: false,
      methodReason: `'${SAMPLE}.1' is a routine: only a class has a method table; if it is a code routine of the class '${SAMPLE}', ask for '${SAMPLE}'`,
    });
  }, 60000);
});

// -- The same through the built server and an MCP client ----------------

describe("the built server answers an MCP client from the deployed route (Story 46.2, Integration AC)", () => {
  it("name only reads the configured namespace and a namespace argument reads the other: each dump holds that namespace's marker", async (testCtx) => {
    if (skipReason) return testCtx.skip();
    const mcp = await connectDistServer(liveConnectionEnv(LIVE.target) as Record<string, string>);
    try {
      for (const [args, namespace, marker] of [
        [{}, NS1, MARKER1],
        [{ namespace: NS2 }, NS2, MARKER2],
      ] as const) {
        // Where the marker sits in the payload, so the window the client asks for starts on it.
        const at = payloadText((await route(`${SAMPLE}.1`, namespace)).routines[0] as RouteRoutine).indexOf(marker);
        expect(at, `${marker} is in the payload`).toBeGreaterThanOrEqual(0);

        const result = (await mcp.callTool({
          name: "iris_routine_objcode",
          arguments: { name: `${SAMPLE}.1`, offset: at, maxLength: 16, ...args },
        })) as { isError?: boolean; content: Array<{ text: string }>; structuredContent?: { routines: Array<{ dump: string }> } };

        expect(result.isError, result.content[0]?.text).toBeFalsy();
        // The text column of the one dump line starts with the marker.
        expect(result.structuredContent?.routines[0]?.dump.slice(62, 62 + marker.length)).toBe(marker);
        expect(result.content[0]?.text).toContain(marker);
      }
    } finally {
      await mcp.close();
    }
  }, 120000);
});

// -- AC 46.2.9: a system routine mapped from another database -------------

describe("a system routine mapped from another database (Story 46.2, AC 46.2.9)", () => {
  it("%Library.String.1 read from NS1 decodes and maps to IRISLIB, not to the class's database", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    const system = await inspect(ctx, { name: "%Library.String.1", namespace: NS1 });
    const own = await inspect(ctx, { name: `${SAMPLE}.1`, namespace: NS1 });

    expect(system.routines[0]).toMatchObject({ routine: "%Library.String.1", decoded: true });
    expect(system.routines[0]?.database.directory).toMatch(/irislib\/$/);
    expect(own.routines[0]?.database.directory).not.toMatch(/irislib\/$/);
    expect(system.routines[0]?.database.directory).not.toBe(own.routines[0]?.database.directory);
  }, 60000);
});

// -- System routines: decoded fields only (DW-799) ------------------------

/**
 * The system routines the gate reads. They are InterSystems code, so nothing here stores or compares their bytes: every
 * assertion is on a decoded field, a length that must agree with another field of the same response, or the database.
 */
const SYSTEM_ROUTINES: Array<{
  name: string;
  resolvedAs: "routine" | "class";
  routines: string[];
  note: string;
}> = [
  { name: "%Library.String", resolvedAs: "class", routines: ["%Library.String.0", "%Library.String.1"], note: "a class pair, one segment each" },
  { name: "%csr.csp.IFBASIC", resolvedAs: "class", routines: ["%csr.csp.IFBASIC.0", "%csr.csp.IFBASIC.1", "%csr.csp.IFBASIC.2"], note: "a class with a .2 code routine" },
  { name: "%SYS.TokenAuth", resolvedAs: "class", routines: ["%SYS.TokenAuth.0", "%SYS.TokenAuth.1"], note: "a deployed class" },
  { name: "%SYS.SHARDSRV", resolvedAs: "routine", routines: ["%SYS.SHARDSRV"], note: "several segments, no INT subnode" },
  { name: "%ZEN.Report.Display.Chart.pieChart.1", resolvedAs: "routine", routines: ["%ZEN.Report.Display.Chart.pieChart.1"], note: "a raw (storage method 0) segment" },
  { name: "EnsUtil", resolvedAs: "routine", routines: ["EnsUtil"], note: "object code mapped from ENSLIB" },
];

describe("the route and decoder on system routines, asserted on decoded fields only (Story 46.2, Rules #36, #54, DW-799)", () => {
  for (const entry of SYSTEM_ROUTINES) {
    it(`${entry.name} (${entry.note}): resolves as ${entry.resolvedAs}, every routine decodes, and every length agrees with its header and ^rINDEX entry`, async (testCtx) => {
      if (skipReason) return testCtx.skip();

      const result = await route(entry.name, NS1);
      const out = await inspect(ctx, { name: entry.name, namespace: NS1, maxLength: 64 });

      expect(result.resolvedAs).toBe(entry.resolvedAs);
      expect(result.routines.map((routineEntry) => routineEntry.routine)).toEqual(entry.routines);
      expect(out.routines.every((routineEntry) => routineEntry.decoded), JSON.stringify(out.routines.map((routineEntry) => routineEntry.reason))).toBe(true);
      expect(out.routines.every((routineEntry) => routineEntry.dumpOf === "decompressed")).toBe(true);
      // Facts about the route's own fields that hold on every image.
      for (const routineEntry of result.routines) {
        const stored = Buffer.from(routineEntry.storedBase64, "base64");
        const decoded = decodeObjectCode(stored);
        expect(stored.length, `${routineEntry.routine} storedLength`).toBe(routineEntry.storedLength);
        expect(decoded.decoded, routineEntry.routine).toBe(true);
        if (!decoded.decoded) continue;
        const sum = decoded.segments.reduce((total, segment) => total + segment.uncompressedLength, 0);
        expect(decoded.header.uncompressedLength, `${routineEntry.routine} header length`).toBe(sum);
        expect(decoded.payload.length, `${routineEntry.routine} payload length`).toBe(sum);
        const last = decoded.segments[decoded.segments.length - 1];
        expect(last ? last.dataOffset + last.storedLength : -1, `${routineEntry.routine} last record ends at the last byte`).toBe(stored.length);
        const hasInt = routineEntry.subnodes.some((subnode) => subnode.name === "INT");
        const expectedSize = hasInt ? sum + 16 + 8 * decoded.header.segmentCount : routineEntry.storedLength;
        expect(routineEntry.indexEntry?.size, `${routineEntry.routine} indexEntry.size`).toBe(expectedSize);
        // The index time is the compile time in the compiling machine's local time, so the two are at most 14 hours apart.
        const indexTime = routineEntry.indexEntry?.timestamp ?? "";
        expect(indexTime, `${routineEntry.routine} indexEntry.timestamp`).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
        const hoursApart = Math.abs(Date.parse(`${indexTime.replace(" ", "T")}Z`) - Date.parse(decoded.header.compiledAt)) / 3_600_000;
        expect(hoursApart, `${routineEntry.routine}: indexEntry.timestamp ${indexTime} and compiledAt ${decoded.header.compiledAt}`).toBeLessThan(14.01);
        for (const subnode of routineEntry.subnodes) {
          expect(Buffer.from(subnode.base64, "base64").length, `${routineEntry.routine} subnode ${subnode.name}`).toBe(Math.min(subnode.length, 256));
        }
        expect(routineEntry.database.directory.length, `${routineEntry.routine} database.directory`).toBeGreaterThan(0);
      }
    }, 60000);
  }

  it("%SYS.SHARDSRV has several Zstandard segments, each at most 65,536 bytes and all but the last exactly that, and no INT subnode", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    const result = await route("%SYS.SHARDSRV", NS1);
    const shard = await inspect(ctx, { name: "%SYS.SHARDSRV", namespace: NS1 });

    const segments = shard.routines[0]?.segments ?? [];
    expect(segments.length).toBeGreaterThanOrEqual(2);
    expect(segments.every((segment) => segment.compression === "zstd")).toBe(true);
    expect(segments.slice(0, -1).every((segment) => segment.uncompressedLength === 65536)).toBe(true);
    expect(segments.every((segment) => segment.uncompressedLength <= 65536)).toBe(true);
    expect(result.routines[0]?.subnodes.some((subnode) => subnode.name === "INT")).toBe(false);
  }, 60000);

  it("%SYS.TokenAuth, a deployed class, has a hash subnode and no other", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    const result = await route("%SYS.TokenAuth", NS1);

    expect(result.routines.map((entry) => entry.subnodes.map((subnode) => subnode.name))).toEqual([["hash"], ["hash"]]);
  }, 60000);

  it("the pie chart routine has a raw (storage method 0) segment whose stored length equals its uncompressed length", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    const pie = await inspect(ctx, { name: "%ZEN.Report.Display.Chart.pieChart.1", namespace: NS1 });

    const segments = pie.routines[0]?.segments ?? [];
    expect(segments.map((segment) => segment.compression)).toContain("none");
    for (const segment of segments.filter((candidate) => candidate.compression === "none")) {
      expect(segment.storedLength).toBe(segment.uncompressedLength);
    }
  }, 60000);

  it("EnsUtil is mapped from ENSLIB, not from the class's database", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    const ens = await inspect(ctx, { name: "EnsUtil", namespace: NS1 });
    const own = await inspect(ctx, { name: `${SAMPLE}.1`, namespace: NS1 });

    expect(ens.routines[0]?.database.directory).toMatch(/enslib\/$/);
    expect(ens.routines[0]?.database.directory).not.toBe(own.routines[0]?.database.directory);
  }, 60000);
});

describe("an authored large class decodes to several segments (Story 46.2, AC 46.2.4)", () => {
  it("ZZ46ObjGate.Large.1: all but the last segment are 65,536 bytes, and the lengths agree with the header and ^rINDEX", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    const raw = await route(LARGE, NS1);
    const entry = raw.routines[1] as RouteRoutine;
    const decoded = decodeObjectCode(Buffer.from(entry.storedBase64, "base64"));

    expect(entry.routine).toBe(`${LARGE}.1`);
    if (!decoded.decoded) throw new Error(`${entry.routine} did not decode: ${decoded.reason}`);
    expect(decoded.segments.length).toBeGreaterThanOrEqual(3);
    expect(decoded.segments.every((segment) => segment.compression === "zstd")).toBe(true);
    expect(decoded.segments.slice(0, -1).every((segment) => segment.uncompressedLength === 65536)).toBe(true);
    const sum = decoded.segments.reduce((total, segment) => total + segment.uncompressedLength, 0);
    expect(decoded.header.uncompressedLength).toBe(sum);
    expect(entry.indexEntry?.size).toBe(sum + 16 + 8 * decoded.segments.length);
    expect(entry.storedLength).toBeGreaterThan(65552);
  }, 60000);
});

// -- DW-800: a raw segment of exactly 65,536 bytes ------------------------

describe("a raw segment of exactly 65,536 bytes decodes (Story 46.2, DW-800)", () => {
  it("ZZ46ObjGate.Wide.1: the first record states length 0 and holds 65,536 bytes, and every literal of the source is in the payload", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    const entry = (await route(WIDE, NS1)).routines[1] as RouteRoutine;
    const out = await inspect(ctx, { name: `${WIDE}.1`, namespace: NS1, offset: 65520, maxLength: 32 });

    expect(entry.routine).toBe(`${WIDE}.1`);
    const stored = Buffer.from(entry.storedBase64, "base64");
    const decoded = decodeObjectCode(stored);
    if (!decoded.decoded) throw new Error(`${entry.routine} did not decode: ${decoded.reason}`);
    // The shape this leg is about, read from the stored bytes: directory length 65,536, storage method 0, stored length 0.
    const first = 16 + 8 * decoded.segments.length;
    expect([stored.readUInt32LE(20), stored.readUInt16LE(first), stored.readUInt16LE(first + 2)]).toEqual([65536, 0, 0]);
    expect(decoded.segments[0]).toMatchObject({ compression: "none", uncompressedLength: 65536, storedLength: 65536, dataOffset: first + 4 });
    expect(entry.indexEntry?.size).toBe(decoded.payload.length + 16 + 8 * decoded.segments.length);
    // The independent oracle: IRIS keeps these literals as UTF-16LE, and the source text is this run's own.
    const payload = Buffer.from(decoded.payload);
    expect(wideLiterals.filter((literal) => payload.includes(Buffer.from(literal, "utf16le")))).toHaveLength(WIDE_METHODS);
    expect(out.routines[0]).toMatchObject({ decoded: true, dumpOf: "decompressed", decompressedLength: decoded.payload.length });
  }, 60000);
});

// -- AD-12: the renderer equals the route's formatter --------------------

describe("formatHexDump equals iris_global_hexdump for the same stored bytes (Story 46.2, AD-12)", () => {
  for (const offset of [0, 65520]) {
    it(`${LARGE}.1, 32 bytes from offset ${offset}: the TypeScript text equals the text formatted on IRIS`, async (testCtx) => {
      if (skipReason) return testCtx.skip();
      const stored = Buffer.from(((await route(LARGE, NS1)).routines[1] as RouteRoutine).storedBase64, "base64");
      expect(stored.length, "the authored routine is long enough to hold the window past 0x10000").toBeGreaterThanOrEqual(offset + 32);

      const onIris = await globalHexdumpTool.handler(
        { global: "rOBJ", subscripts: `"${LARGE}.1"`, namespace: NS1, offset, maxLength: 32 },
        ctx,
      );

      expect(onIris.isError, onIris.content[0]?.text).toBeUndefined();
      const dump = (onIris.structuredContent as { dump: string; length: number; wide: boolean }).dump;
      expect((onIris.structuredContent as { length: number }).length).toBe(stored.length);
      expect((onIris.structuredContent as { wide: boolean }).wide).toBe(false);
      expect(formatHexDump(stored.subarray(offset, offset + 32), offset)).toBe(dump);
      expect(dump.split("\n")).toHaveLength(2);
      if (offset === 65520) expect(dump.split("\n").map((line) => line.split(":")[0])).toEqual(["FFF0", "10000"]);
    }, 60000);
  }
});

// -- The matrix rows that are not captures ---------------------------

describe("not found, never compiled and refused names (Story 46.2, AC 46.2.8)", () => {
  it("a name with no object code is a normal response that names the namespace it looked in", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    for (const namespace of [NS1, NS2]) {
      const result = await routineObjcodeTool.handler({ name: "ZZ46NoSuch", namespace }, ctx);

      expect(result.isError).toBeUndefined();
      expect(result.structuredContent).toMatchObject({
        namespace,
        found: false,
        resolvedAs: "none",
        classDefined: false,
        reason: `no routine or class named 'ZZ46NoSuch' has object code in ${namespace}`,
        routines: [],
      });
    }
  }, 60000);

  it("a .cls suffix never resolves a routine: a routine name with .cls is looked up as a class, and there is none", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    const result = await routineObjcodeTool.handler({ name: `${SAMPLE}.1.cls`, namespace: NS1 }, ctx);

    expect(result.isError).toBeUndefined();
    expect(result.structuredContent).toMatchObject({ found: false, resolvedAs: "none", classDefined: false, routines: [] });
  }, 60000);

  it("a class that was saved and never compiled says it exists and has no object code", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    const result = await routineObjcodeTool.handler({ name: NOCODE, namespace: NS1 }, ctx);

    expect(result.isError).toBeUndefined();
    expect(result.structuredContent).toMatchObject({
      found: false,
      resolvedAs: "none",
      classDefined: true,
      reason: `class '${NOCODE}' exists but has no compiled object code in ${NS1}`,
    });
  }, 60000);

  for (const name of ["1x", "a..b", "^x", "A".repeat(256), "A.", ".A", "A b", "A.B;Kill ^X"]) {
    it(`the name ${JSON.stringify(name.length > 20 ? `${name.slice(0, 8)}... (${name.length} characters)` : name)} is refused by the route before any read`, async (testCtx) => {
      if (skipReason) return testCtx.skip();

      const result = await routineObjcodeTool.handler({ name, namespace: NS1 }, ctx);

      expect(result.isError).toBe(true);
      expect(result.content[0]?.text).toContain("Invalid routine or class name");
      expect(result.structuredContent).toBeUndefined();
    }, 60000);
  }

  it("a route request without a name is refused", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    const error = await client.get(`${ROUTE_PATH}?namespace=${NS1}`).then(
      () => undefined,
      (caught: unknown) => caught,
    );

    expect(error).toBeInstanceOf(IrisApiError);
    expect((error as IrisApiError).message).toContain("'name'");
  }, 60000);
});

// -- Least privilege (AC 46.2.8) ----------------------------------------

describe("a least-privilege account reads NS1 and IRISLIB and is refused on NS2 with IRIS's <PROTECT> text (Story 46.2)", () => {
  it("NS1's class and %Library.String.1 decode; NS2's class gives isError with <PROTECT>", async (testCtx) => {
    if (skipReason) return testCtx.skip();
    const resources = (await client.get(`${SECURITY_PATH}/resource`)).result as Array<{ name: string; publicPermission: string }>;
    const ns2Resource = await namespaceDatabaseResource(client, NS2);
    const irislib = resources.find((candidate) => candidate.name === "%DB_IRISLIB");
    const ns2 = resources.find((candidate) => candidate.name === ns2Resource);
    // The refusal below proves nothing if the world can read NS2's database, and the IRISLIB read proves nothing if it cannot.
    expect(irislib, "the resource %DB_IRISLIB exists").toBeDefined();
    expect(irislib?.publicPermission, "%DB_IRISLIB has a public permission with R").toMatch(/R/);
    expect(ns2, `the resource ${ns2Resource} of ${NS2}'s database exists`).toBeDefined();
    expect(ns2?.publicPermission, `${ns2Resource} has a public permission with R, so the refusal leg cannot be meaningful`).not.toMatch(/R/);

    const own = await inspect(lp, { name: SAMPLE, namespace: NS1 });
    const system = await inspect(lp, { name: "%Library.String.1", namespace: NS1 });
    const refused = await routineObjcodeTool.handler({ name: SAMPLE, namespace: NS2 }, lp);

    expect(own.routines.map((entry) => entry.decoded)).toEqual([true, true]);
    expect(system.routines[0]).toMatchObject({ decoded: true });
    expect(refused.isError).toBe(true);
    expect(refused.content[0]?.text).toContain("<PROTECT>");
    expect(refused.content[0]?.text).toMatch(/^Error reading object code for 'ZZ46ObjGate\.Sample': .*<PROTECT>/s);
    expect(refused.structuredContent, "an error carries no result").toBeUndefined();
    // Nothing was written: as _SYSTEM the NS2 class still decodes.
    expect((await inspect(ctx, { name: SAMPLE, namespace: NS2 })).routines.map((entry) => entry.decoded)).toEqual([true, true]);
  }, 60000);

  it("a bad name sent straight to the route for NS2 is refused as a bad name, not <PROTECT>: no switch and no read happen first", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    const error = await lpClient.get(`${ROUTE_PATH}?name=${encodeURIComponent("1x")}&namespace=${NS2}`).then(
      () => undefined,
      (caught: unknown) => caught,
    );

    expect(error, "name 1x must be refused").toBeInstanceOf(IrisApiError);
    expect((error as IrisApiError).message).toContain("Invalid routine or class name");
    expect((error as IrisApiError).message).not.toContain("<PROTECT>");
  }, 60000);
});

// -- Story 46.3: the method table, strings and method blocks ----------

interface Paged {
  decoded: boolean;
  reason?: string;
  total: number;
  truncated: boolean;
  nextOffset?: number;
}
interface Row {
  name: string;
  classMethod?: boolean;
  private?: boolean;
  propertyMethod?: boolean;
  codeRoutine: number | null;
  offset: number | null;
  argumentCount: number | null;
  verified: boolean;
  reason?: string;
}
interface StructureEntry {
  routine: string;
  decoded: boolean;
  segments?: { uncompressedLength: number }[];
  decompressedLength?: number;
  methodTable?: Paged & { entries: Row[] };
  strings?: Paged & { items: { offset: number; length: number; wide?: boolean }[] };
  methodBlocks?: Paged & { items: { methods: string[]; offset: number; length: number; returned: number }[] };
}

/** Inspect through the real handler and return the routine entries. */
async function structureOf(args: Record<string, unknown>): Promise<StructureEntry[]> {
  return (await inspect(ctx, args)).routines as unknown as StructureEntry[];
}

/** Every method IRIS compiled into `cls`, from the dictionary. */
async function compiledMethods(cls: string, namespace: string) {
  const response = await client.post(atelierPath(atelierVersion, namespace, "action/query"), {
    query:
      'SELECT Name, $LISTLENGTH(FormalSpecParsed) AS Arguments, ClassMethod, Private, Abstract, Origin, CodeMode, _Language AS Lang FROM %Dictionary.CompiledMethod WHERE "parent" = ?',
    parameters: [cls],
  });
  const rows = (response.result as { content: Array<Record<string, unknown>> }).content;
  return rows.map((row) => ({
    name: String(row["Name"]),
    argumentCount: Number(row["Arguments"] || 0),
    classMethod: Number(row["ClassMethod"]) === 1,
    private: Number(row["Private"]) === 1,
    abstract: Number(row["Abstract"]) === 1,
    own: row["Origin"] === cls,
    codeMode: String(row["CodeMode"] ?? ""),
    language: String(row["Lang"] ?? ""),
  }));
}

/** Every row of the class's method table, paged to the end by `nextOffset`. */
async function allRows(cls: string): Promise<Row[]> {
  const rows: Row[] = [];
  let total = -1;
  for (let offset: number | undefined = 0; offset !== undefined; ) {
    const table: StructureEntry["methodTable"] = (await structureOf({ name: cls, namespace: NS1, offset, maxLength: 16 }))[0]?.methodTable;
    expect(table?.decoded, `${cls}: ${table?.reason}`).toBe(true);
    total = table?.total ?? -1;
    rows.push(...(table?.entries ?? []));
    offset = table?.nextOffset;
  }
  expect(rows, `${cls}: paged to the end`).toHaveLength(total);
  return rows;
}

/** The longest method block of a class, read by the module from the route's own bytes. */
async function longestBlock(cls: string): Promise<MethodBlock> {
  const raw = await route(cls, NS1);
  const whole = inspectStructure(
    raw.routines.map((routineEntry) => {
      const decoded = decodeObjectCode(Buffer.from(routineEntry.storedBase64, "base64"));
      if (!decoded.decoded) throw new Error(decoded.reason);
      return { routine: routineEntry.routine, payload: decoded.payload, segmentLengths: decoded.segments.map((x) => x.uncompressedLength) };
    }),
  );
  const blocks = whole.flatMap((routine) => (routine.methodBlocks?.decoded ? routine.methodBlocks.items : []));
  return blocks.reduce((best, block) => (block.length > best.length ? block : best));
}

const STRUCTURE_CLASSES = [
  { cls: "%Library.File", code: 1 },
  { cls: "%ASQ.Iterator", code: 1 },
  { cls: "%SYS.TokenAuth", code: 1 },
  { cls: "%csr.csp.IFBASIC", code: 2 },
  { cls: "Ens.BusinessProcess", code: 1 },
  { cls: "HS.FHIR.vDSTU2.Model.Base.ElementDefinition", code: 1 },
];

describe("the structure of system classes, asserted on decoded fields only (Story 46.3, Rules #36, #54, DW-799)", () => {
  for (const entry of STRUCTURE_CLASSES) {
    it(`${entry.cls}: every part decodes, every offset is verified, and the declared methods match the dictionary`, async (testCtx) => {
      if (skipReason) return testCtx.skip();

      const first = await structureOf({ name: entry.cls, namespace: NS1 });
      expect(first.map((routine) => routine.routine)).toEqual(
        Array.from({ length: entry.code + 1 }, (_, k) => `${entry.cls}.${k}`),
      );
      for (const routine of first.slice(1)) {
        expect(routine.strings?.decoded, `${routine.routine}: ${routine.strings?.reason}`).toBe(true);
        expect(routine.methodBlocks?.decoded, `${routine.routine}: ${routine.methodBlocks?.reason}`).toBe(true);
        for (const block of routine.methodBlocks?.items ?? []) {
          expect(block.offset + block.length, routine.routine).toBeLessThanOrEqual(routine.decompressedLength as number);
        }
      }
      expect(JSON.stringify(first).length).toBeLessThanOrEqual(50000);

      const rows = await allRows(entry.cls);
      for (const row of rows) {
        // Without an offset only an entry that holds a value is right: a row that lost its segment or map pair says otherwise.
        if (row.offset !== null) expect(row.verified, `${entry.cls} ${row.name}: ${row.reason}`).toBe(true);
        else expect(row.reason, `${entry.cls} ${row.name}`).toMatch(/^no code offset: entry kind \d+, value \d+$/);
      }
      const declared = (await compiledMethods(entry.cls, NS1)).filter((method) => method.own && !method.abstract);
      // Only a generator that wrote no code, or a JavaScript method, has no entry.
      const absent = declared.filter((method) => !rows.some((row) => row.name === method.name));
      expect(
        absent.filter((method) => !/generator/i.test(method.codeMode) && method.language !== "javascript"),
        `${entry.cls}: declared methods without a row`,
      ).toEqual([]);
      let compared = 0;
      for (const method of declared) {
        const row = rows.find((candidate) => candidate.name === method.name);
        if (!row) continue;
        if (row.argumentCount !== null) {
          compared += 1;
          expect(row.argumentCount, `${entry.cls} ${method.name} arguments`).toBe(method.argumentCount);
        }
        if (!row.propertyMethod) {
          expect([row.classMethod, row.private === true], `${entry.cls} ${method.name} class, private`).toEqual([
            method.classMethod,
            method.private,
          ]);
        }
      }
      expect(compared, `${entry.cls}: declared methods compared`).toBeGreaterThan(0);

      for (let k = 1; k <= entry.code; k += 1) {
        const routine = `${entry.cls}.${k}`;
        let count = 0;
        let total = -1;
        for (let offset: number | undefined = 0; offset !== undefined; ) {
          const read: StructureEntry | undefined = (await structureOf({ name: routine, namespace: NS1, offset, maxLength: 16 }))[0];
          expect(read?.strings?.decoded, `${routine}: ${read?.strings?.reason}`).toBe(true);
          for (const item of read?.strings?.items ?? []) {
            expect(item.offset + item.length * (item.wide ? 2 : 1), routine).toBeLessThan(read?.decompressedLength as number);
          }
          total = read?.strings?.total ?? -1;
          count += read?.strings?.items.length ?? 0;
          offset = read?.strings?.nextOffset;
        }
        expect(count, `${routine}: strings paged to the end`).toBe(total);
      }

      // The longest block of the class, asked for by name: the dump may use all of maxLength.
      const longest = await longestBlock(entry.cls);
      const one = await structureOf({ name: entry.cls, namespace: NS1, method: longest.methods[0], maxLength: 4096 });
      const shown = one.flatMap((routine) => routine.methodBlocks?.items ?? []).find((block) => block.offset === longest.offset);
      expect(shown, `${entry.cls} ${longest.methods[0]}`).toMatchObject({ length: longest.length, returned: Math.min(longest.length, 4096) });
    }, 300000);
  }

  it("at least one of those classes has a block longer than the 1024 bytes a call without method may dump", async (testCtx) => {
    if (skipReason) return testCtx.skip();
    const lengths: number[] = [];
    for (const entry of STRUCTURE_CLASSES) lengths.push((await longestBlock(entry.cls)).length);
    expect(Math.max(...lengths)).toBeGreaterThan(1024);
  }, 300000);

  it("the methods of HS.FHIR.vDSTU2.Model.Base.ElementDefinition start in more than three segments, more than the code fixture's map names", async (testCtx) => {
    if (skipReason) return testCtx.skip();
    const cls = "HS.FHIR.vDSTU2.Model.Base.ElementDefinition";
    const [, one] = await structureOf({ name: cls, namespace: NS1 });
    const lengths = (one?.segments ?? []).map((segment) => segment.uncompressedLength);
    const segmentOf = (offset: number): number => lengths.findIndex((_, i) => offset < lengths.slice(0, i + 1).reduce((sum, length) => sum + length, 0));
    const started = new Set((await allRows(cls)).flatMap((row) => (row.offset === null ? [] : [segmentOf(row.offset)])));

    expect(started.has(-1)).toBe(false);
    expect(started.size).toBeGreaterThan(3);
  }, 60000);
});

describe("the method table is each namespace's own (Story 46.3, Rule #34)", () => {
  it("ZZ46ObjGate.Sample: NS1's table holds Marker only, NS2's holds Marker and Second, each as compiled there", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    for (const [namespace, names] of [
      [NS1, ["Marker"]],
      [NS2, ["Marker", "Second"]],
    ] as const) {
      const [zero] = await structureOf({ name: SAMPLE, namespace });
      expect(zero?.methodTable?.entries.map((row) => row.name), namespace).toEqual([...names]);
      const declared = (await compiledMethods(SAMPLE, namespace)).filter((method) => method.own);
      expect(zero?.methodTable?.entries.map((row) => [row.name, row.argumentCount]), namespace).toEqual(
        declared.map((method) => [method.name, method.argumentCount]).sort(),
      );
    }
  }, 60000);
});
