/**
 * Story 46.1 (AC 46.1.7, AC 46.1.8, the Integration AC; Rules #26, #34, #36, #59) - the route oracle of `iris_global_hexdump`.
 *
 * The hex dump is formatted on IRIS (`ExecuteMCPv2.REST.Global:FormatDump`, behind `GET /global/dump`). Its oracle is the real
 * terminal `ZZDUMP` command, captured once into `fixtures/zzdump-captures.json` by
 *
 *   node packages/iris-dev-mcp/scripts/capture-zzdump-fixtures.mjs --state <throwaway state file>
 *
 * (the file header records the command and `$ZV`). This gate stores each captured value in `^ZZ46HexGate` on the target, drives
 * `globalHexdumpTool.handler` through a real `IrisHttpClient` and the deployed route, and asserts that `structuredContent.dump`
 * equals the capture byte for byte. The `surrogate` capture compares only the first 62 characters of each line (label and hex
 * column): the text column of an unpaired surrogate is whatever the transport makes of it, and the hex is the authority.
 *
 * Legs: every full capture in NS1; the truncation windows (`narrow-300`, `long-65539` across the 0x10000 label); the second
 * namespace (NS2 holds a different value under the same node, so the oracle can vary with the namespace); the undefined, `$Data` 10
 * and offset-past-end nodes; bad bounds sent straight to the route; the four existing `/global` tools; and a least-privilege
 * account (`%Development:U` plus read on NS1's database, no `%All`, no NS2 resource) that dumps NS1 and is refused on NS2 with
 * IRIS's `<PROTECT>` text, the NS2 node unchanged.
 *
 * Arming: runs only with `IRIS_REQUIRE_LIVE=1` (or `true`), against the target named by `IRIS_HOST`/`IRIS_PORT`/`IRIS_USERNAME`/
 * `IRIS_PASSWORD`/`IRIS_NAMESPACE` (`@iris-mcp/shared/test-helpers/live-target`). NS1 is `IRIS_NAMESPACE` (HSCUSTOM in CI and in the
 * local recipe), NS2 is `USER`. Every leg also requires `throwawayEnvProblems()` to be empty (`IRIS_THROWAWAY` set by
 * `scripts/throwaway-iris.mjs exec`, `127.0.0.1`, a port that is not 52773 or 1972): the route exists only where the changed embed
 * is deployed, and the legs create a user and a role. Otherwise every leg skips with that reason before any request.
 *
 * Writes the global `^ZZ46HexGate` in NS1 and NS2, the role `Qa461Role` and the user `Qa461Lp`; `afterAll` removes all of them and
 * asserts that nothing named `ZZ46HexGate` (both namespaces) or `Qa461` (users, roles) is left.
 */

import path from "node:path";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  IrisApiError,
  IrisHttpClient,
  buildToolContext,
  loadConfig,
  negotiateVersion,
  ping,
  type ToolContext,
} from "@iris-mcp/shared";
import { liveConnectionEnv, liveGateTarget } from "@iris-mcp/shared/test-helpers/live-target";
import { globalGetTool, globalHexdumpTool, globalKillTool, globalListTool, globalSetTool } from "../tools/global.js";
import { isMissingUserError, namespaceDatabaseResource } from "./live-principal-helpers.js";

const LIVE = liveGateTarget();
const IRIS_HOST = LIVE.target.host;
const IRIS_PORT = LIVE.target.port;
const NS1 = LIVE.target.namespace;
const NS2 = "USER";

const REQUIRE_LIVE = process.env.IRIS_REQUIRE_LIVE === "1" || process.env.IRIS_REQUIRE_LIVE === "true";

const STEM = "ZZ46HexGate";
const ROLE = "Qa461Role";
const USER = "Qa461Lp";
const SECURITY_PATH = "/api/executemcp/v2/security";
const DUMP_PATH = "/api/executemcp/v2/global/dump";

const HERE = path.dirname(fileURLToPath(import.meta.url));
/** The throwaway harness, loaded at run time: it lives outside this package's `src` (no declaration, no rootDir entry). */
const HARNESS_URL = pathToFileURL(path.resolve(HERE, "..", "..", "..", "..", "scripts", "throwaway-iris.mjs")).href;

interface Capture {
  id: string;
  setup: string;
  dump: string;
  length: number;
  wide: boolean;
  vector: boolean;
  lineRange?: [number, number];
}
interface DumpResult {
  dump: string;
  defined: boolean;
  dollarData: number;
  length: number;
  wide: boolean;
  vector: boolean;
  offset: number;
  returned: number;
  truncated: boolean;
  nextOffset?: number;
}

const CAPTURES: Capture[] = (
  JSON.parse(readFileSync(path.join(HERE, "fixtures", "zzdump-captures.json"), "utf8")) as { fixtures: Capture[] }
).fixtures;
const capture = (id: string): Capture => {
  const found = CAPTURES.find((entry) => entry.id === id);
  if (!found) throw new Error(`no capture ${id}`);
  return found;
};
const FULL_CAPTURES = CAPTURES.filter((entry) => entry.lineRange === undefined);

let skipReason: string | undefined;
let client: IrisHttpClient;
let ctx: ToolContext;
let lp: ToolContext;
let lpClient: IrisHttpClient;

// -- Helpers ---------------------------------------------------------

const subscript = (id: string): string => JSON.stringify(id);

/** Run ObjectScript as `_SYSTEM` through the real `/command` route. */
async function command(source: string, namespace: string): Promise<void> {
  await client.post("/api/executemcp/v2/command", { command: source, namespace });
}

/** Dump through the real handler; the result must not be an error. */
async function dump(context: ToolContext, args: Record<string, unknown>): Promise<DumpResult> {
  const result = await globalHexdumpTool.handler({ global: STEM, ...args }, context);
  expect(result.isError, `dumping ${JSON.stringify(args)}: ${result.content[0]?.text}`).toBeUndefined();
  return result.structuredContent as DumpResult;
}

/** The first 62 characters of every line: the label and the hex column. */
const hexColumn = (text: string): string => text.split("\n").map((line) => line.slice(0, 62)).join("\n");
const lines = (text: string, from: number, to: number): string => text.split("\n").slice(from - 1, to).join("\n");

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

async function listGates(namespace: string): Promise<string[]> {
  const listed = await globalListTool.handler({ filter: STEM, namespace }, ctx);
  expect(listed.isError, `the global listing in ${namespace}`).toBeUndefined();
  return (listed.structuredContent as { globals: string[] }).globals;
}

/** Remove everything the gate writes: the principals, then the global in both namespaces. */
async function removeFixtures(): Promise<void> {
  if (await userExists(USER)) await client.post(`${SECURITY_PATH}/user`, { action: "delete", name: USER });
  if (await roleExists(ROLE)) await client.post(`${SECURITY_PATH}/role`, { action: "delete", name: ROLE });
  for (const namespace of [NS1, NS2]) {
    const killed = await globalKillTool.handler({ global: STEM, namespace }, ctx);
    expect(killed.isError, `killing ^${STEM} in ${namespace}`).toBeUndefined();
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
        ctx = buildToolContext("NS", config, client, await negotiateVersion(client));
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
  for (const entry of CAPTURES) {
    await command(`Kill v ${entry.setup} Set ^${STEM}(${subscript(entry.id)})=v`, NS1);
  }
  // NS2 holds a DIFFERENT value under the same node, so a dump that ignored the namespace would not match.
  await command(`Set ^${STEM}(${subscript("narrow-13")})="ABCDEFGHIJKLMNOP"`, NS2);
  await command(`Set ^${STEM}("parent","child")=1`, NS1);
  await command(`Set ^${STEM}("both")="ab",^${STEM}("both","child")=1`, NS1);

  const password = randomBytes(12).toString("hex");
  await client.post(`${SECURITY_PATH}/role`, {
    action: "create",
    name: ROLE,
    description: "Story 46.1 hex dump gate (disposable)",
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
  expect(await listGates(NS1), `no ${STEM} global in ${NS1} after the run`).toEqual([]);
  expect(await listGates(NS2), `no ${STEM} global in ${NS2} after the run`).toEqual([]);
  expect(await userExists(USER), `no ${USER} user after the run`).toBe(false);
  expect(await roleExists(ROLE), `no ${ROLE} role after the run`).toBe(false);
}, 120000);

// -- The oracle: the deployed route against the ZZDUMP captures ---------

describe("iris_global_hexdump against the deployed route equals the ZZDUMP captures (Story 46.1)", () => {
  for (const entry of FULL_CAPTURES) {
    it(`${entry.id}: the dump equals the capture, with its length, wideness and $vector state`, async (testCtx) => {
      if (skipReason) return testCtx.skip();

      const result = await dump(ctx, { subscripts: subscript(entry.id), namespace: NS1, maxLength: 4096 });

      if (entry.id === "surrogate") {
        expect(hexColumn(result.dump), "the hex column is exact for every code unit").toBe(hexColumn(entry.dump));
      } else {
        expect(result.dump).toBe(entry.dump);
      }
      expect(result.length).toBe(entry.length);
      expect(result.wide).toBe(entry.wide);
      expect(result.vector).toBe(entry.vector);
      expect(result.defined).toBe(true);
      expect(result.dollarData).toBe(1);
      expect(result.offset).toBe(0);
      expect(result.returned).toBe(entry.length);
      expect(result.truncated).toBe(false);
    }, 60000);
  }

  it("narrow-300 with maxLength 32 is the first two capture lines and says to continue; its nextOffset gives lines 3 and 4", async (testCtx) => {
    if (skipReason) return testCtx.skip();
    const full = capture("narrow-300").dump;

    const first = await dump(ctx, { subscripts: subscript("narrow-300"), namespace: NS1, maxLength: 32 });
    const second = await dump(ctx, { subscripts: subscript("narrow-300"), namespace: NS1, offset: first.nextOffset, maxLength: 32 });

    expect(first.dump).toBe(lines(full, 1, 2));
    expect(first).toMatchObject({ length: 300, offset: 0, returned: 32, truncated: true, nextOffset: 32 });
    expect(second.dump).toBe(lines(full, 3, 4));
    expect(second).toMatchObject({ length: 300, offset: 32, returned: 32, truncated: true, nextOffset: 64 });
  }, 60000);

  it("long-65539 with offset 65520 crosses the 0x10000 label and equals the captured lines (FFF0 and 10000)", async (testCtx) => {
    if (skipReason) return testCtx.skip();
    const long = capture("long-65539");

    const result = await dump(ctx, { subscripts: subscript("long-65539"), namespace: NS1, offset: 65520, maxLength: 32 });

    expect(long.lineRange).toEqual([4096, 4097]);
    expect(result.dump).toBe(long.dump);
    expect(result.dump.split("\n").map((line) => line.split(":")[0])).toEqual(["FFF0", "10000"]);
    expect(result).toMatchObject({ length: 65539, offset: 65520, returned: 19, truncated: false });
  }, 60000);

  it("the second namespace returns its own value: NS2's narrow-13 equals the narrow-16 capture, NS1's equals narrow-13", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    const second = await dump(ctx, { subscripts: subscript("narrow-13"), namespace: NS2 });
    const first = await dump(ctx, { subscripts: subscript("narrow-13"), namespace: NS1 });

    expect(second.dump).toBe(capture("narrow-16").dump);
    expect(first.dump).toBe(capture("narrow-13").dump);
    expect(second.dump).not.toBe(first.dump);
  }, 60000);
});

// -- The matrix rows that are not captures ---------------------------

describe("undefined, $Data 10, offset past the end and bad bounds (Story 46.1)", () => {
  it("an undefined node is a normal response", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    const result = await dump(ctx, { subscripts: subscript("absent"), namespace: NS1 });

    expect(result).toEqual({
      dump: "",
      defined: false,
      dollarData: 0,
      length: 0,
      wide: false,
      vector: false,
      offset: 0,
      returned: 0,
      truncated: false,
    });
  }, 60000);

  it("a node with children only has $Data 10 and an empty dump", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    const result = await dump(ctx, { subscripts: subscript("parent"), namespace: NS1 });

    expect(result).toMatchObject({ dump: "", defined: true, dollarData: 10, length: 0, returned: 0, truncated: false });
  }, 60000);

  it("an offset past the end gives an empty dump, the full length and no truncation", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    const result = await dump(ctx, { subscripts: subscript("narrow-13"), namespace: NS1, offset: 20 });

    expect(result).toMatchObject({ dump: "", defined: true, dollarData: 1, length: 13, offset: 20, returned: 0, truncated: false });
  }, 60000);

  it("a node with a value and children has $Data 11 and dumps its own value", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    const result = await dump(ctx, { subscripts: subscript("both"), namespace: NS1 });

    expect(result).toMatchObject({ defined: true, dollarData: 11, length: 2, wide: false, returned: 2, truncated: false });
    expect(result.dump.startsWith("0000: 61 62 ")).toBe(true);
    expect(result.dump.split("\n")).toHaveLength(1);
  }, 60000);

  it("a window of a wide value starts at its absolute character offset and equals the captured second line", async (testCtx) => {
    if (skipReason) return testCtx.skip();
    const wide = capture("wide");

    const result = await dump(ctx, { subscripts: subscript("wide"), namespace: NS1, offset: 8, maxLength: 8 });

    expect(wide.wide).toBe(true);
    expect(result.dump).toBe(lines(wide.dump, 2, 2));
    expect(result.dump.startsWith("0008: ")).toBe(true);
    expect(result).toMatchObject({ length: wide.length, wide: true, offset: 8, returned: wide.length - 8, truncated: false });
  }, 60000);

  it("a write-shaped subscript payload is addressed as literal data: an undefined node and no side effect", async (testCtx) => {
    if (skipReason) return testCtx.skip();
    const payload = await dump(ctx, { subscripts: `$Increment(^${STEM}("side"))`, namespace: NS1 });
    const badName = await globalHexdumpTool.handler({ global: `${STEM}("x")`, namespace: NS1 }, ctx);
    const side = await globalGetTool.handler({ global: STEM, subscripts: subscript("side"), namespace: NS1 }, ctx);

    expect(payload).toMatchObject({ defined: false, dollarData: 0, dump: "" });
    expect(badName.isError, "a reference in the global name is refused").toBe(true);
    expect(side.structuredContent, "the side global was never written").toEqual({ value: "", defined: false });
  }, 60000);

  it("sent without offset and maxLength the route uses its documented defaults (0 and 1024)", async (testCtx) => {
    if (skipReason) return testCtx.skip();
    const query = `global=${STEM}&subscripts=${encodeURIComponent(subscript("long-65539"))}&namespace=${NS1}`;

    const response = await client.get(`${DUMP_PATH}?${query}`);
    const result = response.result as DumpResult;

    expect(result).toMatchObject({ length: 65539, offset: 0, returned: 1024, truncated: true });
    expect(result.dump.split("\n")).toHaveLength(64);
  }, 60000);

  it("an offset of more than eighteen digits is an empty window, not an error", async (testCtx) => {
    if (skipReason) return testCtx.skip();
    const query = `global=${STEM}&subscripts=${encodeURIComponent(subscript("narrow-13"))}&namespace=${NS1}&offset=99999999999999999999`;

    const response = await client.get(`${DUMP_PATH}?${query}`);
    const result = response.result as DumpResult;

    expect(result).toMatchObject({ dump: "", defined: true, length: 13, returned: 0, truncated: false });
  }, 60000);

  for (const [query, parameter] of [
    ["maxLength=5000", "maxLength"],
    ["maxLength=4097", "maxLength"],
    ["maxLength=0", "maxLength"],
    ["maxLength=1.5", "maxLength"],
    ["offset=-1", "offset"],
    ["offset=1.5", "offset"],
  ] as const) {
    it(`sent straight to the route, ${query} is refused with an error that names ${parameter}`, async (testCtx) => {
      if (skipReason) return testCtx.skip();
      const path = `${DUMP_PATH}?global=${STEM}&subscripts=${encodeURIComponent(subscript("narrow-13"))}&namespace=${NS1}&${query}`;

      const error = await client.get(path).then(
        () => undefined,
        (caught: unknown) => caught,
      );

      expect(error, `${query} must be refused`).toBeInstanceOf(IrisApiError);
      expect((error as IrisApiError).message).toContain(`Invalid ${parameter}`);
    }, 60000);
  }

  it("an error IRIS raises during the read, after the namespace switch, is one sanitized error envelope (the Catch path)", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    // `""` builds ^ZZ46HexGate(""), and $Data on a null subscript raises <SUBSCRIPT> inside the read.
    const raised = await globalHexdumpTool.handler({ global: STEM, subscripts: '""', namespace: NS2 }, ctx);
    const after = await dump(ctx, { subscripts: subscript("narrow-13"), namespace: NS1 });

    expect(raised.isError, "the raised error is a tool error").toBe(true);
    expect(raised.content[0]?.text).toMatch(/^Error dumping global '\^ZZ46HexGate': .*<SUBSCRIPT>/s);
    expect(raised.structuredContent, "an error carries no result").toBeUndefined();
    expect(after.dump, "the next request dumps normally").toBe(capture("narrow-13").dump);
  }, 60000);

  it("a bad global name through the handler is the existing refusal text", async (testCtx) => {
    if (skipReason) return testCtx.skip();

    const result = await globalHexdumpTool.handler({ global: "1x", namespace: NS1 }, ctx);

    expect(result.isError).toBe(true);
    expect(result.content[0]?.text).toContain("Invalid global name");
  }, 60000);
});

// -- Back-compat: the four existing /global tools -----------------------

describe("the four existing /global tools answer with exactly their pre-story keys (Story 46.1, AC 46.1.9)", () => {
  it("get, set, kill and list on a node of the gate's global", async (testCtx) => {
    if (skipReason) return testCtx.skip();
    const args = { global: STEM, subscripts: subscript("compat"), namespace: NS1 };

    const set = await globalSetTool.handler({ ...args, value: "x" }, ctx);
    const get = await globalGetTool.handler(args, ctx);
    const listed = await globalListTool.handler({ filter: STEM, namespace: NS1 }, ctx);
    const killed = await globalKillTool.handler(args, ctx);

    expect(Object.keys(set.structuredContent as object)).toEqual(["value", "verified"]);
    expect(get.structuredContent).toEqual({ value: "x", defined: true });
    expect(Object.keys(listed.structuredContent as object)).toEqual(["globals", "count", "filter"]);
    expect(killed.structuredContent).toEqual({ deleted: true, global: STEM, subscripts: subscript("compat") });
  }, 60000);
});

// -- Least privilege (AC 46.1.8) --------------------------------------

describe("a least-privilege account dumps NS1 and is refused on NS2 with IRIS's <PROTECT> text (Story 46.1)", () => {
  it("NS1 returns the capture; NS2 is refused and its node is unchanged", async (testCtx) => {
    if (skipReason) return testCtx.skip();
    const ns2Resource = await namespaceDatabaseResource(client, NS2);
    const resources = (await client.get(`${SECURITY_PATH}/resource`)).result as Array<{ name: string; publicPermission: string }>;
    const entry = resources.find((candidate) => candidate.name === ns2Resource);
    // The refusal below proves nothing if the world can read NS2's database.
    expect(entry, `the resource ${ns2Resource} of ${NS2}'s database exists`).toBeDefined();
    expect(entry?.publicPermission, `${ns2Resource} has a public permission with R, so the refusal leg cannot be meaningful`).not.toMatch(/R/);

    const readable = await dump(lp, { subscripts: subscript("narrow-13"), namespace: NS1 });
    const refused = await globalHexdumpTool.handler({ global: STEM, subscripts: subscript("narrow-13"), namespace: NS2 }, lp);

    expect(readable.dump).toBe(capture("narrow-13").dump);
    expect(refused.isError).toBe(true);
    expect(refused.content[0]?.text).toContain("<PROTECT>");
    // IRIS's own text, carried through SanitizeError (captured live 2026-11-29, IRIS for Health 2026.2): the <PROTECT> is raised at
    // the namespace switch, as an `ERROR #5001: ObjectScript error:` status, and the handler prefixes it with the tool's error lead.
    expect(refused.content[0]?.text).toMatch(/^Error dumping global '\^ZZ46HexGate': .*ERROR #5001: ObjectScript error: <PROTECT>SwitchNamespace/s);
    expect(refused.structuredContent, "an error carries no result").toBeUndefined();
    expect((await dump(ctx, { subscripts: subscript("narrow-13"), namespace: NS2 })).dump).toBe(capture("narrow-16").dump);
  }, 60000);

  it("a bad bound sent straight to the route for NS2 is refused as a bad bound, not <PROTECT>: no switch and no read happen first", async (testCtx) => {
    if (skipReason) return testCtx.skip();
    const path = `${DUMP_PATH}?global=${STEM}&subscripts=${encodeURIComponent(subscript("narrow-13"))}&namespace=${NS2}&maxLength=5000`;

    const error = await lpClient.get(path).then(
      () => undefined,
      (caught: unknown) => caught,
    );

    expect(error, "maxLength=5000 must be refused").toBeInstanceOf(IrisApiError);
    expect((error as IrisApiError).message).toContain("Invalid maxLength");
    expect((error as IrisApiError).message).not.toContain("<PROTECT>");
  }, 60000);
});
