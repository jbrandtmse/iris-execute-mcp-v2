/**
 * Story 46.1 QA (AC 46.1.2 visibility/governance, AC 46.1.6 `block` coverage; Rules #28, #53, AD-4, AD-5, AD-7, AD-26) -
 * the named declarations of `iris_global_hexdump` that the count pins do not name.
 *
 * Written from the spec, not from the implementation: the count tests (`presets.test.ts`, `index.test.ts`) move with any roster,
 * so they cannot tell WHICH tool sits on which side. These tests name the tool. They make no HTTP request to IRIS (the parent-key
 * block starts a server over a mocked fetch); the wire
 * behaviour of `block` (a denied call reaches no IRIS request) is `story-45-4-block-seed-wire.test.ts` in `@iris-mcp/all`.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  DATA_POLICY_BLOCK_KEYS,
  DATA_POLICY_BLOCK_KEYS_AS_OF,
  GOVERNANCE_BASELINE,
  McpServerBase,
  TOOL_PAIRS,
  buildDataPolicyWarning,
  buildParentKeys,
  dataPolicySeed,
} from "@iris-mcp/shared";
import { tools } from "../tools/index.js";
import { toolPresets } from "../tools/presets.js";
import { globalGetTool, globalHexdumpTool } from "../tools/global.js";

const KEY = "iris_global_hexdump";

describe("iris_global_hexdump visibility (Story 46.1, Rule #53)", () => {
  it("is in developer.include and core.exclude, and in neither of the other sides", () => {
    expect(toolPresets.developer.include).toContain(KEY);
    expect(toolPresets.developer.exclude).not.toContain(KEY);
    expect(toolPresets.core.exclude).toContain(KEY);
    expect(toolPresets.core.include).not.toContain(KEY);
  });

  it("is registered exactly once in the package array", () => {
    expect(tools.filter((tool) => tool.name === KEY)).toHaveLength(1);
    expect(tools.find((tool) => tool.name === KEY)).toBe(globalHexdumpTool);
  });

  it("is not part of a TOOL_PAIRS group (it is not designed as a unit with another tool)", () => {
    expect(TOOL_PAIRS.flat()).not.toContain(KEY);
  });
});

describe("iris_global_hexdump governance classification (Story 46.1, Rule #28, AD-4, AD-5)", () => {
  it("is a read: mutates read, readOnly and idempotent, not destructive, closed-world, and it is not marked default-enabled", () => {
    expect(globalHexdumpTool.mutates).toBe("read");
    expect(globalHexdumpTool.annotations).toMatchObject({
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    });
    expect(globalHexdumpTool.defaultEnabled).toBeUndefined();
    expect(globalHexdumpTool.scope).toBe("NS");
    expect(globalHexdumpTool.title).toBe("Hex Dump Global");
  });

  it("is NOT in the frozen governance baseline (a new read is governed by its classification, never grandfathered)", () => {
    expect(GOVERNANCE_BASELINE.has(KEY)).toBe(false);
    expect([...GOVERNANCE_BASELINE].some((key) => key.startsWith(`${KEY}:`))).toBe(false);
  });
});

describe("iris_global_hexdump block coverage (Story 46.1, AC 46.1.6, AD-26)", () => {
  it("is in DATA_POLICY_BLOCK_KEYS exactly once, directly after iris_global_list, and the as-of date is the one the Story 46.2 sweep set (2026-11-30; 2026-11-29 when this story landed)", () => {
    const keys = [...DATA_POLICY_BLOCK_KEYS];
    expect(keys.filter((key) => key === KEY)).toHaveLength(1);
    expect(keys.indexOf(KEY)).toBe(keys.indexOf("iris_global_list") + 1);
    expect(DATA_POLICY_BLOCK_KEYS_AS_OF).toBe("2026-11-30");
  });

  it("block seeds the key to false (the tool is turned off); redact, allow and no policy leave it untouched", () => {
    expect(dataPolicySeed(KEY, "block")).toBe(false);
    expect(dataPolicySeed(KEY, "redact")).toBeUndefined();
    expect(dataPolicySeed(KEY, "allow")).toBeUndefined();
    expect(dataPolicySeed(KEY, undefined)).toBeUndefined();
  });

  it("the startup warning names it for a redact profile where it is enabled, in declaration order after iris_global_list", () => {
    const warning = buildDataPolicyWarning([{ name: "default", policy: "redact" }], () => true);

    expect(warning).toBeDefined();
    expect(warning).toContain("iris_global_list, iris_global_hexdump, iris_execute_command");
  });

  it("the startup warning does not name it where the tool is off (a block profile without a re-enable, or a key governed to false)", () => {
    const blocked = buildDataPolicyWarning([{ name: "prod", policy: "block" }], (_profile, key) => dataPolicySeed(key, "block") !== false);
    const redactOff = buildDataPolicyWarning([{ name: "default", policy: "redact" }], (_profile, key) => key !== KEY);

    expect(blocked).toBeUndefined();
    expect(redactOff).toBeDefined();
    expect(redactOff).not.toContain(KEY);
  });

  it("an explicit governance key that re-enables it under block is named with the setting that did it", () => {
    const warning = buildDataPolicyWarning(
      [{ name: "prod", policy: "block" }],
      (_profile, key) => key === KEY,
      undefined,
      () => "env",
    );

    expect(warning).toContain(`${KEY} from IRIS_GOVERNANCE`);
  });
});

describe("iris_global_hexdump parent key (Story 46.1, AD-4 parent keys, AD-6)", () => {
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

  /** A started dev server whose hex dump handler is a spy, and a call through its governance gate. */
  async function start() {
    const handler = vi.fn(async () => ({ content: [{ type: "text" as const, text: "dumped" }] }));
    const server = new McpServerBase({ name: "@iris-mcp/dev", version: "0.0.0", tools: [globalGetTool, { ...globalHexdumpTool, handler }], needsCustomRest: false });
    await server.start("stdio");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const call = (name: string, args: unknown) => { const entry = (server.server as any)._registeredTools[name]; return (entry.callback ?? entry.handler ?? entry.cb)(args); };
    return { handler, call };
  }

  it("declares iris_global_get, which buildParentKeys maps it to over the real dev tools", () => {
    expect(globalHexdumpTool.parent).toBe("iris_global_get");
    expect(new Map(buildParentKeys(tools)).get(KEY)).toBe("iris_global_get");
  });

  it("an explicit disable of iris_global_get turns it off with inheritedFrom, and discovery reports configSource parent", async () => {
    process.env.IRIS_GOVERNANCE = JSON.stringify({ global: { iris_global_get: false } });
    const { handler, call } = await start();

    const result = await call(KEY, { global: "G" });
    const discovery = await call("iris_server_profiles", {});

    expect(result.isError).toBe(true);
    expect(result.structuredContent).toEqual({ code: "GOVERNANCE_DISABLED", action: KEY, server: "default", inheritedFrom: "iris_global_get" });
    expect(handler).not.toHaveBeenCalled();
    expect(discovery.structuredContent.governance.configSource[KEY]).toBe("parent");
  });

  it("an explicit setting of its own key still wins over the inherited disable", async () => {
    process.env.IRIS_GOVERNANCE = JSON.stringify({ global: { iris_global_get: false, [KEY]: true } });
    const { handler, call } = await start();

    const result = await call(KEY, { global: "G" });

    expect(result.isError).toBeUndefined();
    expect(handler).toHaveBeenCalledTimes(1);
  });
});
