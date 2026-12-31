/**
 * Story 46.2 (AC 46.2.3, AC 46.2.4, AC 46.2.8; Rules #10, #36, #46, #54) - the handler contract of
 * `iris_routine_objcode`, offline.
 *
 * The route is mocked with a `result` assembled from real captures of code this repository authors (`ZZ46ObjFixture*`, never
 * InterSystems code; DW-799): `fixtures/robj-captures.json`, taken from a throwaway IRIS for Health 2026.2 by
 *
 *   node packages/iris-dev-mcp/scripts/capture-robj-fixtures.mjs --state <throwaway state file>
 *
 * in the shape `GET /routine/objcode` returns. The exact byte and segment counts pinned below are those of the committed file. What this file pins is what the TypeScript side owns: the request, the
 * decode, the window over the payload, the summary text, the not-found and undecodable responses, the zod bounds and the
 * declarations. That a refused bound sends the route nothing is pinned by `routine-objcode-dist-e2e.test.ts`, whose server is
 * started. Whether the route returns those fields is the oracle of `routine-objcode-live-gate.test.ts`.
 */

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { Client, InMemoryTransport } from "@modelcontextprotocol/client";
import { IrisApiError, McpServerBase, type ToolContext } from "@iris-mcp/shared";
import { globalNamespaceField } from "../tools/global.js";
import { formatHexDump } from "../tools/hex-dump.js";
import { decodeObjectCode } from "../tools/objcode-decoder.js";
import { tools } from "../tools/index.js";
import { toolPresets } from "../tools/presets.js";
import { routineObjcodeTool } from "../tools/routine.js";
import { createMockHttp, createMockCtx, envelope } from "./test-helpers.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));

interface CapturedRoutine {
  routine: string;
  storedBase64: string;
  storedLength: number;
  subnodes: { name: string; length: number; base64: string }[];
  indexEntry: { timestamp: string; size: number } | null;
  database: { system: string; directory: string };
}
interface CapturedFixture {
  id: string;
  name: string;
  resolvedAs: string;
  classDefined: boolean;
  routines: CapturedRoutine[];
}

const FIXTURES = (JSON.parse(readFileSync(path.join(HERE, "fixtures", "robj-captures.json"), "utf8")) as { fixtures: CapturedFixture[] })
  .fixtures;
const fixture = (id: string): CapturedFixture => {
  const found = FIXTURES.find((entry) => entry.id === id);
  if (!found) throw new Error(`no fixture ${id}`);
  return found;
};

/** The route's `result` for a captured fixture. */
const routeResult = (id: string, overrides: Record<string, unknown> = {}) => {
  const captured = fixture(id);
  return {
    name: captured.name,
    namespace: "USER",
    irisVersion: "IRIS for UNIX test 2026.2 (Build 221U)",
    resolvedAs: captured.resolvedAs,
    classDefined: captured.classDefined,
    routines: captured.routines,
    ...overrides,
  };
};

interface Structured {
  name: string;
  namespace: string;
  irisVersion: string;
  inference: string;
  resolvedAs: string;
  found: boolean;
  classDefined: boolean;
  reason?: string;
  offset: number;
  maxBytes: number;
  routines: Array<{
    routine: string;
    database: { system: string; directory: string };
    indexEntry: { timestamp: string; size: number } | null;
    subnodes: Array<{ name: string; length: number; hex: string; text?: string }>;
    storedLength: number;
    decoded: boolean;
    reason?: string;
    header?: { segmentCount: number; compiledAt: string; compiledAtRaw: number; uncompressedLength: number };
    segments?: Array<{ index: number; compression: string; uncompressedLength: number; storedLength: number }>;
    decompressedLength?: number;
    dumpOf: string;
    offset: number;
    returned: number;
    truncated: boolean;
    dump: string;
  }>;
}

const payloadOf = (entry: CapturedRoutine): Uint8Array => {
  const decoded = decodeObjectCode(Buffer.from(entry.storedBase64, "base64"));
  if (!decoded.decoded) throw new Error(decoded.reason);
  return decoded.payload;
};

describe("iris_routine_objcode handler (Story 46.2)", () => {
  let mockHttp: ReturnType<typeof createMockHttp>;
  let ctx: ToolContext;

  beforeEach(() => {
    mockHttp = createMockHttp();
    ctx = createMockCtx(mockHttp);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const urlOfCall = (): URL => new URL(`http://x${mockHttp.get.mock.calls[0]?.[0] as string}`);

  it("asks the route for the name in the resolved namespace, and for nothing else", async () => {
    mockHttp.get.mockResolvedValue(envelope(routeResult("routine")));

    await routineObjcodeTool.handler({ name: "ZZ46ObjFixtureRtn" }, ctx);
    await routineObjcodeTool.handler({ name: "ZZ46ObjFixture.Sample.cls", namespace: "HSCUSTOM" }, ctx);

    const first = urlOfCall();
    expect(first.pathname).toBe("/api/executemcp/v2/routine/objcode");
    expect(first.searchParams.get("name")).toBe("ZZ46ObjFixtureRtn");
    expect(first.searchParams.get("namespace")).toBe("USER");
    expect([...first.searchParams.keys()].sort()).toEqual(["name", "namespace"]);
    const second = new URL(`http://x${mockHttp.get.mock.calls[1]?.[0] as string}`);
    expect(second.searchParams.get("name")).toBe("ZZ46ObjFixture.Sample.cls");
    expect(second.searchParams.get("namespace")).toBe("HSCUSTOM");
  });

  it("a one-segment routine decodes: header, segment, version, inference label, and the first window", async () => {
    const captured = fixture("user-pair").routines[1] as CapturedRoutine;
    mockHttp.get.mockResolvedValue(envelope(routeResult("user-pair", { routines: [captured], resolvedAs: "routine" })));

    const response = await routineObjcodeTool.handler({ name: captured.routine }, ctx);
    const out = response.structuredContent as unknown as Structured;
    const payload = payloadOf(captured);

    expect(response.isError).toBeUndefined();
    expect(out).toMatchObject({
      name: "ZZ46ObjFixture.Sample.1",
      namespace: "USER",
      irisVersion: "IRIS for UNIX test 2026.2 (Build 221U)",
      resolvedAs: "routine",
      found: true,
      classDefined: true,
      offset: 0,
      maxBytes: 1024,
    });
    expect(out.inference).toContain("2026.2 Build 221U");
    expect(out.inference).toContain("inferred");
    expect(out.routines).toHaveLength(1);
    const routine = out.routines[0] as Structured["routines"][number];
    expect(routine).toMatchObject({
      routine: "ZZ46ObjFixture.Sample.1",
      decoded: true,
      storedLength: 259,
      decompressedLength: payload.length,
      dumpOf: "decompressed",
      offset: 0,
      returned: payload.length,
      truncated: false,
    });
    expect(routine.header?.segmentCount).toBe(1);
    expect(routine.header?.uncompressedLength).toBe(payload.length);
    expect(routine.segments).toEqual([expect.objectContaining({ index: 0, compression: "zstd", uncompressedLength: payload.length })]);
    expect(routine.dump).toBe(formatHexDump(payload, 0));
    expect(routine.reason).toBeUndefined();
    expect(routine.database).toEqual(captured.database);
    expect(routine.indexEntry).toEqual(captured.indexEntry);
    expect(response.content).toHaveLength(1);
    expect(response.content[0]?.text).toBe(
      `ZZ46ObjFixture.Sample.1: stored 259 bytes, 1 segment, decompressed ${payload.length} bytes, compiled ${routine.header?.compiledAt}; ` +
        `showing ${payload.length} bytes from offset 0\n\n${routine.dump}`,
    );
  });

  it("windows the payload: maxBytes 32 then offset 32 give labels 0000/0010 then 0020/0030, and the continuation offset", async () => {
    const captured = fixture("user-pair").routines[1] as CapturedRoutine;
    mockHttp.get.mockResolvedValue(envelope(routeResult("user-pair", { routines: [captured], resolvedAs: "routine" })));
    const payload = payloadOf(captured);

    const first = await routineObjcodeTool.handler({ name: captured.routine, maxBytes: 32 }, ctx);
    const second = await routineObjcodeTool.handler({ name: captured.routine, offset: 32, maxBytes: 32 }, ctx);

    const one = (first.structuredContent as unknown as Structured).routines[0] as Structured["routines"][number];
    const two = (second.structuredContent as unknown as Structured).routines[0] as Structured["routines"][number];
    expect(one).toMatchObject({ offset: 0, returned: 32, truncated: true });
    expect(two).toMatchObject({ offset: 32, returned: 32, truncated: true });
    expect(one.dump.split("\n").map((line) => line.slice(0, 4))).toEqual(["0000", "0010"]);
    expect(two.dump.split("\n").map((line) => line.slice(0, 4))).toEqual(["0020", "0030"]);
    expect(one.dump).toBe(formatHexDump(payload.subarray(0, 32), 0));
    expect(two.dump).toBe(formatHexDump(payload.subarray(32, 64), 32));
    expect((first.structuredContent as unknown as Structured).maxBytes).toBe(32);
    expect(first.content[0]?.text.split("\n")[0]).toMatch(/showing 32 bytes from offset 0; truncated, pass offset=32 to continue$/);
    expect(second.content[0]?.text.split("\n")[0]).toMatch(/showing 32 bytes from offset 32; truncated, pass offset=64 to continue$/);
  });

  it("an offset past the end returns nothing: returned 0, an empty dump, not truncated, and a summary with no dump block", async () => {
    const captured = fixture("user-pair").routines[1] as CapturedRoutine;
    const length = payloadOf(captured).length;
    mockHttp.get.mockResolvedValue(envelope(routeResult("user-pair", { routines: [captured], resolvedAs: "routine" })));

    const response = await routineObjcodeTool.handler({ name: captured.routine, offset: length + 100 }, ctx);

    const routine = (response.structuredContent as unknown as Structured).routines[0] as Structured["routines"][number];
    expect(routine).toMatchObject({ returned: 0, dump: "", truncated: false, decoded: true });
    expect(response.content[0]?.text).toBe(
      `ZZ46ObjFixture.Sample.1: stored 259 bytes, 1 segment, decompressed ${length} bytes, compiled ${routine.header?.compiledAt}; showing 0 bytes from offset ${length + 100}`,
    );
  });

  it("a window that ends exactly at the payload's end is not truncated", async () => {
    const captured = fixture("user-pair").routines[1] as CapturedRoutine;
    const length = payloadOf(captured).length;
    mockHttp.get.mockResolvedValue(envelope(routeResult("user-pair", { routines: [captured], resolvedAs: "routine" })));

    const response = await routineObjcodeTool.handler({ name: captured.routine, offset: length - 16, maxBytes: 16 }, ctx);

    expect((response.structuredContent as unknown as Structured).routines[0]).toMatchObject({ returned: 16, truncated: false });
  });

  it("a class returns every code routine, both decoded, separated by a blank line", async () => {
    mockHttp.get.mockResolvedValue(envelope(routeResult("mvbasic")));

    const response = await routineObjcodeTool.handler({ name: "ZZ46ObjFixture.Mv", maxBytes: 16 }, ctx);
    const out = response.structuredContent as unknown as Structured;

    expect(out).toMatchObject({ resolvedAs: "class", found: true, classDefined: true });
    expect(out.routines.map((entry) => entry.routine)).toEqual(["ZZ46ObjFixture.Mv.0", "ZZ46ObjFixture.Mv.1", "ZZ46ObjFixture.Mv.2"]);
    expect(out.routines.every((entry) => entry.decoded)).toBe(true);
    expect(response.content[0]?.text.split("\n\n")).toHaveLength(6);
    expect(response.content[0]?.text).toContain("ZZ46ObjFixture.Mv.2: stored 154 bytes");
  });

  it("a multi-segment routine lists its segments, and a raw segment reports compression none", async () => {
    const large = fixture("multi-segment").routines[1] as CapturedRoutine;
    const raw = fixture("raw-segment").routines[1] as CapturedRoutine;
    mockHttp.get.mockResolvedValue(envelope(routeResult("multi-segment", { routines: [large], resolvedAs: "routine" })));
    const multi = await routineObjcodeTool.handler({ name: large.routine }, ctx);
    mockHttp.get.mockResolvedValue(envelope(routeResult("raw-segment", { routines: [raw], resolvedAs: "routine" })));
    const rawResponse = await routineObjcodeTool.handler({ name: raw.routine }, ctx);

    const multiOut = (multi.structuredContent as unknown as Structured).routines[0] as Structured["routines"][number];
    expect(multiOut.segments?.map((segment) => segment.uncompressedLength)).toEqual([65536, 65536, 63308]);
    expect(multiOut.decompressedLength).toBe(194380);
    expect(multi.content[0]?.text.split("\n")[0]).toMatch(/^ZZ46ObjFixture\.Large\.1: stored 157306 bytes, 3 segments, decompressed 194380 bytes, compiled /);
    const rawOut = (rawResponse.structuredContent as unknown as Structured).routines[0] as Structured["routines"][number];
    expect(rawOut.segments?.[1]).toMatchObject({ compression: "none", storedLength: 8180, uncompressedLength: 8180 });
  });

  it("returns the subnodes as hex, with text only for printable values", async () => {
    mockHttp.get.mockResolvedValue(envelope(routeResult("routine")));

    const response = await routineObjcodeTool.handler({ name: "ZZ46ObjFixtureRtn", maxBytes: 16 }, ctx);

    const subnodes = ((response.structuredContent as unknown as Structured).routines[0] as Structured["routines"][number]).subnodes;
    expect(subnodes.map((sub) => sub.name)).toEqual(["INT", "MAC"]);
    for (const sub of subnodes) {
      expect(sub.hex).toMatch(/^[0-9A-F]+$/);
      expect(sub.text).toBe(Buffer.from(sub.hex, "hex").toString("latin1"));
      expect(sub.length).toBe(sub.hex.length / 2);
    }
    // No authored source produces a `hash` subnode (system routines do): this derived case gives a captured routine a 20-byte
    // non-printable subnode value of the length the hash has, built here from counting bytes (not object code).
    const twenty = Buffer.from(Array.from({ length: 20 }, (_, index) => index * 13 + 1));
    const captured = fixture("routine").routines[0] as CapturedRoutine;
    const derived = { ...captured, subnodes: [{ name: "hash", length: 20, base64: twenty.toString("base64") }] };
    mockHttp.get.mockResolvedValue(envelope(routeResult("routine", { routines: [derived] })));
    const hashed = await (async () => {
      const r = await routineObjcodeTool.handler({ name: "ZZ46ObjFixtureRtn", maxBytes: 16 }, ctx);
      return ((r.structuredContent as unknown as Structured).routines[0] as Structured["routines"][number]).subnodes[0];
    })();
    expect(hashed?.name).toBe("hash");
    expect(hashed?.length).toBe(20);
    expect(hashed?.hex).toHaveLength(40);
    expect(hashed?.text).toBeUndefined();
  });

  it("not found is a normal response: found false, resolvedAs none, the reason, not isError", async () => {
    mockHttp.get.mockResolvedValue(envelope({ name: "ZZ46NoSuch", namespace: "USER", irisVersion: "v", resolvedAs: "none", classDefined: false, routines: [] }));

    const response = await routineObjcodeTool.handler({ name: "ZZ46NoSuch" }, ctx);

    const reason = "no routine or class named 'ZZ46NoSuch' has object code in USER";
    expect(response.isError).toBeUndefined();
    expect(response.content).toEqual([{ type: "text", text: reason }]);
    expect(response.structuredContent).toMatchObject({ name: "ZZ46NoSuch", found: false, resolvedAs: "none", classDefined: false, reason, routines: [] });
  });

  it("a class that exists but was never compiled says so, and is still not an error", async () => {
    mockHttp.get.mockResolvedValue(envelope({ name: "ZZ46ObjGate.NoCode", namespace: "USER", irisVersion: "v", resolvedAs: "none", classDefined: true, routines: [] }));

    const response = await routineObjcodeTool.handler({ name: "ZZ46ObjGate.NoCode" }, ctx);

    const reason = "class 'ZZ46ObjGate.NoCode' exists but has no compiled object code in USER";
    expect(response.isError).toBeUndefined();
    expect(response.content[0]?.text).toBe(reason);
    expect(response.structuredContent).toMatchObject({ found: false, classDefined: true, reason });
  });

  it("an undecodable routine comes back decoded false with the reason and a dump of the stored bytes", async () => {
    const captured = fixture("user-pair").routines[1] as CapturedRoutine;
    const stored = Buffer.from(captured.storedBase64, "base64");
    stored[10] = 0x0b;
    const damaged = { ...captured, storedBase64: stored.toString("base64") };
    mockHttp.get.mockResolvedValue(envelope(routeResult("user-pair", { routines: [damaged], resolvedAs: "routine" })));

    const response = await routineObjcodeTool.handler({ name: captured.routine, maxBytes: 64 }, ctx);

    const routine = (response.structuredContent as unknown as Structured).routines[0] as Structured["routines"][number];
    expect(response.isError).toBeUndefined();
    expect(routine).toMatchObject({ decoded: false, dumpOf: "stored", storedLength: 259, returned: 64, truncated: true });
    expect(routine.reason).toMatch(/bytes 10-13 are 0B090001/);
    expect(routine.header).toBeUndefined();
    expect(routine.segments).toBeUndefined();
    expect(routine.decompressedLength).toBeUndefined();
    expect(routine.dump).toBe(formatHexDump(stored.subarray(0, 64), 0));
    expect(response.content[0]?.text.split("\n")[0]).toBe(
      `ZZ46ObjFixture.Sample.1: not decoded (${routine.reason}); stored bytes shown, 64 bytes from offset 0; truncated, pass offset=64 to continue`,
    );
  });

  it("turns an IrisApiError into the error text with isError and no structuredContent", async () => {
    mockHttp.get.mockRejectedValue(
      new IrisApiError(400, [{ error: "Invalid routine or class name '1x'" }], "/api/executemcp/v2/routine/objcode", "Invalid routine or class name '1x'"),
    );

    const response = await routineObjcodeTool.handler({ name: "1x" }, ctx);

    expect(response.isError).toBe(true);
    expect(response.content[0]?.text.startsWith("Error reading object code for '1x': Invalid routine or class name '1x'")).toBe(true);
    expect(response.structuredContent).toBeUndefined();
  });

  it("rethrows an error that is not an IrisApiError", async () => {
    mockHttp.get.mockRejectedValue(new Error("boom"));

    await expect(routineObjcodeTool.handler({ name: "ZZ46ObjFixtureRtn" }, ctx)).rejects.toThrow("boom");
  });
});

describe("iris_routine_objcode declarations (Story 46.2)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("is a read-only NS tool with all four hints, the title Object Code, mutates read and the parent iris_global_get", () => {
    expect(routineObjcodeTool.name).toBe("iris_routine_objcode");
    expect(routineObjcodeTool.title).toBe("Object Code");
    expect(routineObjcodeTool.scope).toBe("NS");
    expect(routineObjcodeTool.mutates).toBe("read");
    expect(routineObjcodeTool.parent).toBe("iris_global_get");
    expect(routineObjcodeTool.defaultEnabled).toBeUndefined();
    expect(routineObjcodeTool.annotations).toEqual({ readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false });
  });

  it("its description states when to use it, the inference, the limits, the defaults and ceiling and the default state, and names no REST path", () => {
    const text = routineObjcodeTool.description;

    expect(text).toContain("Use it to see what is actually stored for compiled code");
    expect(text).toContain("use iris_routine_intermediate for the readable intermediate code of a class");
    expect(text).toContain("2026.2 Build 221U");
    expect(text).toContain("may differ on other versions");
    expect(text).toContain("not a disassembler");
    expect(text).toContain("default 1024");
    expect(text).toContain("maximum 4096");
    expect(text).toContain("Enabled by default");
    expect(text).toContain("dataPolicy: block");
    expect(text).toContain("iris_global_get");
    expect(text).not.toMatch(/\/api\/|\/routine\/objcode/);
  });

  it("shares the namespace field with iris_global_get", () => {
    expect(routineObjcodeTool.inputSchema.shape.namespace).toBe(globalNamespaceField);
  });

  it("refuses maxBytes 5000 and 0, offset -1 and 1.5, a fractional maxBytes, an empty name and a 261-character name, and accepts the bounds", () => {
    const schema = routineObjcodeTool.inputSchema;

    for (const bad of [{ maxBytes: 5000 }, { maxBytes: 0 }, { maxBytes: 1.5 }, { offset: -1 }, { offset: 1.5 }, { name: "" }, { name: "A".repeat(261) }]) {
      expect(schema.safeParse({ name: "ZZ46ObjFixtureRtn", ...bad }).success, JSON.stringify(bad)).toBe(false);
    }
    for (const good of [{}, { maxBytes: 1 }, { maxBytes: 4096 }, { offset: 0 }, { offset: 65536, maxBytes: 32 }, { name: "A".repeat(260) }]) {
      expect(schema.safeParse({ name: "ZZ46ObjFixtureRtn", ...good }).success, JSON.stringify(good)).toBe(true);
    }
    expect(schema.safeParse({}).success, "name is required").toBe(false);
  });

  it("the server refuses a bad bound with an MCP invalid-params error that names the parameter", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const server = new McpServerBase({ name: "@iris-mcp/dev", version: "0.0.0", tools, toolPresets, needsCustomRest: false });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: "routine-objcode-bounds", version: "0.0.0" });
    await Promise.all([server.server.connect(serverTransport), client.connect(clientTransport)]);
    try {
      for (const [bad, parameter] of [
        [{ maxBytes: 5000 }, "maxBytes"],
        [{ maxBytes: 0 }, "maxBytes"],
        [{ offset: -1 }, "offset"],
        [{ offset: 1.5 }, "offset"],
      ] as const) {
        const result = (await client.callTool({ name: "iris_routine_objcode", arguments: { name: "ZZ46ObjFixtureRtn", ...bad } })) as {
          isError?: boolean;
          content: Array<{ text: string }>;
        };
        const text = result.content[0]?.text ?? "";
        expect(result.isError, `${JSON.stringify(bad)} is refused`).toBe(true);
        expect(text.startsWith("MCP error -32602: Input validation error: Invalid arguments for tool iris_routine_objcode:"), text).toBe(true);
        expect(text, JSON.stringify(bad)).toContain(`"${parameter}"`);
      }
    } finally {
      await client.close().catch(() => {});
      await server.server.close().catch(() => {});
    }
  });

  it("a call with every optional field omitted passes the SDK's argument parsing (it reaches the server's connection gate, not an input error)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const server = new McpServerBase({ name: "@iris-mcp/dev", version: "0.0.0", tools, toolPresets, needsCustomRest: false });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: "routine-objcode-omitted", version: "0.0.0" });
    await Promise.all([server.server.connect(serverTransport), client.connect(clientTransport)]);
    try {
      const result = (await client.callTool({ name: "iris_routine_objcode", arguments: { name: "ZZ46ObjFixture.Sample.1" } })) as {
        isError?: boolean;
        content: Array<{ text: string }>;
      };
      // The server was never started, so the call stops at the connection gate: validation of `{ name }` alone passed.
      expect(result.content[0]?.text).toBe("Server not initialised: IRIS connection not established.");
    } finally {
      await client.close().catch(() => {});
      await server.server.close().catch(() => {});
    }
  });
});
