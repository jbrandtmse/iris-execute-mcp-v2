/**
 * Story 46.2 (AC 46.2.3 visibility/governance; Rules #28, #53, AD-4, AD-5, AD-6, AD-7, AD-26) - the named declarations of
 * `iris_routine_objcode` that the count pins do not name.
 *
 * Written from the spec, not from the implementation: the count tests (`presets.test.ts`, `index.test.ts`) move with any
 * roster, so they cannot tell WHICH tool sits on which side. These tests name the tool. They make no HTTP request to IRIS (the
 * parent-key block starts a server over a mocked fetch). Owner decision 3 (2026-11-29): the tool reads code, not data, so it is
 * NOT covered by `dataPolicy: block`.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  DATA_POLICY_BLOCK_KEYS,
  GOVERNANCE_BASELINE,
  McpServerBase,
  TOOL_PAIRS,
  buildDataPolicyWarning,
  buildParentKeys,
  dataPolicySeed,
} from "@iris-mcp/shared";
import { tools } from "../tools/index.js";
import { toolPresets } from "../tools/presets.js";
import { globalGetTool } from "../tools/global.js";
import { routineObjcodeTool } from "../tools/routine.js";

const KEY = "iris_routine_objcode";

describe("iris_routine_objcode visibility (Story 46.2, Rule #53)", () => {
  it("is in developer.include and core.exclude, and in neither of the other sides", () => {
    expect(toolPresets.developer.include).toContain(KEY);
    expect(toolPresets.developer.exclude).not.toContain(KEY);
    expect(toolPresets.core.exclude).toContain(KEY);
    expect(toolPresets.core.include).not.toContain(KEY);
  });

  it("keeps core at 14 package tools, and puts the tool last in the package array, exactly once", () => {
    expect(toolPresets.core.include).toHaveLength(14);
    expect(tools.filter((tool) => tool.name === KEY)).toHaveLength(1);
    expect(tools.find((tool) => tool.name === KEY)).toBe(routineObjcodeTool);
    expect(tools[tools.length - 1]).toBe(routineObjcodeTool);
  });

  it("is not part of a TOOL_PAIRS group (it is not designed as a unit with another tool)", () => {
    expect(TOOL_PAIRS.flat()).not.toContain(KEY);
  });
});

describe("iris_routine_objcode governance classification (Story 46.2, Rule #28, AD-4, AD-5)", () => {
  it("is a read: mutates read, readOnly and idempotent, not destructive, closed-world, and it is not marked default-enabled", () => {
    expect(routineObjcodeTool.mutates).toBe("read");
    expect(routineObjcodeTool.annotations).toMatchObject({
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    });
    expect(routineObjcodeTool.defaultEnabled).toBeUndefined();
    expect(routineObjcodeTool.scope).toBe("NS");
    expect(routineObjcodeTool.title).toBe("Object Code");
  });

  it("is NOT in the frozen governance baseline (a new read is governed by its classification, never grandfathered)", () => {
    expect(GOVERNANCE_BASELINE.has(KEY)).toBe(false);
    expect([...GOVERNANCE_BASELINE].some((key) => key.startsWith(`${KEY}:`))).toBe(false);
  });
});

describe("iris_routine_objcode data policy (Story 46.2, AD-26, owner decision 3)", () => {
  /** That a call then runs although the parent key is off under block is pinned over the built server (`story-45-4-block-seed-wire.test.ts`). */
  it("is NOT in DATA_POLICY_BLOCK_KEYS, so block seeds nothing for it", () => {
    expect([...DATA_POLICY_BLOCK_KEYS]).not.toContain(KEY);
    expect(dataPolicySeed(KEY, "block")).toBeUndefined();
  });

  it("the startup warning (which lists the covered tools that are on) never names it", () => {
    const redact = buildDataPolicyWarning([{ name: "default", policy: "redact" }], () => true);

    expect(redact).toBeDefined();
    expect(redact).not.toContain(KEY);
  });
});

describe("iris_routine_objcode parent key (Story 46.2, AD-4 parent keys, AD-6)", () => {
  const originalFetch = globalThis.fetch;
  const ENV = ["IRIS_PROFILES", "IRIS_GOVERNANCE", "IRIS_GOVERNANCE_FILE", "IRIS_GOVERNANCE_PRESET", "IRIS_TOOLS_DISABLE", "IRIS_TOOLS_ENABLE", "IRIS_TOOLS_PRESET", "IRIS_SERVER_MANAGER", "IRIS_SM_SERVERS", "IRIS_SM_SETTINGS_PATHS", "IRIS_SM_WORKSPACE", "IRIS_CREDENTIAL_HELPER", "IRIS_DATA_POLICY", "IRIS_AUDIT_LOG", "IRIS_USERNAME", "IRIS_PASSWORD", "IRIS_HOST", "IRIS_NAMESPACE"] as const;
  const saved: Record<string, string | undefined> = Object.fromEntries(ENV.map((name) => [name, process.env[name]]));

  beforeEach(() => {
    const fetchMock = vi.fn();
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 200 }));
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ status: { errors: [] }, console: [], result: { version: "8.0.0" } }), { status: 200, headers: { "Content-Type": "application/json" } }),
    );
    globalThis.fetch = fetchMock;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    vi.spyOn(process, "exit").mockImplementation((() => {}) as any);
    for (const stream of ["error", "warn", "info"] as const) vi.spyOn(console, stream).mockImplementation(() => {});
    for (const name of ENV) delete process.env[name];
    Object.assign(process.env, { IRIS_USERNAME: "u", IRIS_PASSWORD: "p", IRIS_HOST: "default.example.com", IRIS_NAMESPACE: "DEFAULTNS" });
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
    for (const [name, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  });

  /** A started dev server whose object code handler is a spy, and a call through its governance gate. */
  async function start() {
    const handler = vi.fn(async () => ({ content: [{ type: "text" as const, text: "dumped" }] }));
    const server = new McpServerBase({ name: "@iris-mcp/dev", version: "0.0.0", tools: [globalGetTool, { ...routineObjcodeTool, handler }], needsCustomRest: false });
    await server.start("stdio");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const call = (name: string, args: unknown) => { const entry = (server.server as any)._registeredTools[name]; return (entry.callback ?? entry.handler ?? entry.cb)(args); };
    return { handler, call };
  }

  it("declares iris_global_get, which buildParentKeys maps it to over the real dev tools", () => {
    expect(routineObjcodeTool.parent).toBe("iris_global_get");
    expect(new Map(buildParentKeys(tools)).get(KEY)).toBe("iris_global_get");
  });

  it("an explicit disable of iris_global_get turns it off with inheritedFrom, and discovery reports configSource parent", async () => {
    process.env.IRIS_GOVERNANCE = JSON.stringify({ global: { iris_global_get: false } });
    const { handler, call } = await start();

    const result = await call(KEY, { name: "ZZ46ObjFixtureRtn" });
    const discovery = await call("iris_server_profiles", {});

    expect(result.isError).toBe(true);
    expect(result.structuredContent).toEqual({ code: "GOVERNANCE_DISABLED", action: KEY, server: "default", inheritedFrom: "iris_global_get" });
    expect(handler).not.toHaveBeenCalled();
    expect(discovery.structuredContent.governance.configSource[KEY]).toBe("parent");
  });

  it("an explicit setting of its own key still wins over the inherited disable", async () => {
    process.env.IRIS_GOVERNANCE = JSON.stringify({ global: { iris_global_get: false, [KEY]: true } });
    const { handler, call } = await start();

    const result = await call(KEY, { name: "ZZ46ObjFixtureRtn" });

    expect(result.isError).toBeUndefined();
    expect(handler).toHaveBeenCalledTimes(1);
  });
});
