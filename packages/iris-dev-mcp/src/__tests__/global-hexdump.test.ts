/**
 * Story 46.1 (AC 46.1.2, AC 46.1.4; Rules #10, #36, #47) - the handler contract of `iris_global_hexdump`, offline.
 *
 * The hex dump is formatted on IRIS, so this file pins what the TypeScript side owns: the request it sends (the documented defaults
 * EXPLICITLY on the wire, the resolved namespace, `subscripts` only when non-empty), the pass-through of the route's `result` as
 * `structuredContent` (no re-rendering), the one-line summary that precedes the dump, the zod bounds, the error text, and the tool's
 * declarations. Whether the route's dump equals the real terminal ZZDUMP is the oracle of `global-hexdump-live-gate.test.ts`.
 *
 * The route results used here are slices of real captures: `fixtures/zzdump-captures.json`, taken from the terminal ZZDUMP command by
 *
 *   node packages/iris-dev-mcp/scripts/capture-zzdump-fixtures.mjs --state <throwaway state file>
 *
 * (the file's `capturedWith` and `zv` record the command and the IRIS build). The last block checks the capture file's own integrity.
 */

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { Client, InMemoryTransport } from "@modelcontextprotocol/client";
import { IrisApiError, IrisHttpClient, McpServerBase, type ToolContext } from "@iris-mcp/shared";
import { globalGetTool, globalHexdumpTool } from "../tools/global.js";
import { tools } from "../tools/index.js";
import { toolPresets } from "../tools/presets.js";
import { createMockHttp, createMockCtx, envelope } from "./test-helpers.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));

interface Capture {
  id: string;
  setup: string;
  dump: string;
  length: number;
  wide: boolean;
  vector: boolean;
  lineRange?: [number, number];
}
interface CaptureFile {
  capturedWith: string;
  zv: string;
  capturedAt: string;
  fixtures: Capture[];
}

const CAPTURE_FILE = JSON.parse(readFileSync(path.join(HERE, "fixtures", "zzdump-captures.json"), "utf8")) as CaptureFile;
const capture = (id: string): Capture => {
  const found = CAPTURE_FILE.fixtures.find((entry) => entry.id === id);
  if (!found) throw new Error(`no capture ${id}`);
  return found;
};

describe("iris_global_hexdump handler (Story 46.1)", () => {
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

  it("sends offset=0 and maxLength=1024 explicitly, the resolved namespace, and no subscripts when there are none", async () => {
    mockHttp.get.mockResolvedValue(envelope({ dump: "", defined: false, dollarData: 0, length: 0, wide: false, vector: false, offset: 0, returned: 0, truncated: false }));

    await globalHexdumpTool.handler({ global: "TestGlobal" }, ctx);

    const url = urlOfCall();
    expect(url.pathname).toBe("/api/executemcp/v2/global/dump");
    expect(url.searchParams.get("global")).toBe("TestGlobal");
    expect(url.searchParams.get("namespace")).toBe("USER");
    expect(url.searchParams.get("offset")).toBe("0");
    expect(url.searchParams.get("maxLength")).toBe("1024");
    expect(url.searchParams.has("subscripts")).toBe(false);
  });

  it("sends the caller's offset, maxLength, subscripts and namespace", async () => {
    mockHttp.get.mockResolvedValue(envelope({ dump: "", defined: true, dollarData: 1, length: 0, wide: false, vector: false, offset: 32, returned: 0, truncated: false }));

    await globalHexdumpTool.handler({ global: "G", subscripts: '"a",2', namespace: "HSCUSTOM", offset: 32, maxLength: 4096 }, ctx);

    const url = urlOfCall();
    expect(url.searchParams.get("subscripts")).toBe('"a",2');
    expect(url.searchParams.get("namespace")).toBe("HSCUSTOM");
    expect(url.searchParams.get("offset")).toBe("32");
    expect(url.searchParams.get("maxLength")).toBe("4096");
  });

  it("passes the route's result through as structuredContent, adds nextOffset to a cut dump, and names the offset to continue from", async () => {
    const full = capture("narrow-300");
    const result = {
      dump: full.dump.split("\n").slice(0, 2).join("\n"),
      defined: true,
      dollarData: 1,
      length: 300,
      wide: false,
      vector: false,
      offset: 0,
      returned: 32,
      truncated: true,
    };
    mockHttp.get.mockResolvedValue(envelope(result));

    const response = await globalHexdumpTool.handler({ global: "G", subscripts: '"narrow-300"', maxLength: 32 }, ctx);

    expect(response.structuredContent).toEqual({ ...result, nextOffset: 32 });
    expect(Object.keys(response.structuredContent as object)).toEqual([...Object.keys(result), "nextOffset"]);
    expect(response.isError).toBeUndefined();
    expect(response.content).toHaveLength(1);
    expect(response.content[0]?.text).toBe(
      `^G("narrow-300") in USER: 300 characters, narrow, $Data 1; showing 32 from offset 0; truncated, pass offset=32 to continue\n\n${result.dump}`,
    );
  });

  it("nextOffset of a later window is its offset plus what it returned, and a dump that reaches the end has no nextOffset", async () => {
    const lines = capture("narrow-300").dump.split("\n");
    const base = { defined: true, dollarData: 1, length: 300, wide: false, vector: false };
    const cut = { ...base, dump: lines.slice(2, 4).join("\n"), offset: 32, returned: 32, truncated: true };
    mockHttp.get.mockResolvedValue(envelope(cut));

    const second = await globalHexdumpTool.handler({ global: "G", offset: 32, maxLength: 32 }, ctx);

    expect(second.structuredContent).toEqual({ ...cut, nextOffset: 64 });
    expect(second.content[0]?.text.split("\n")[0]).toContain("; truncated, pass offset=64 to continue");

    mockHttp.get.mockResolvedValue(envelope({ ...base, dump: lines.slice(18).join("\n"), offset: 288, returned: 12, truncated: false }));
    const last = await globalHexdumpTool.handler({ global: "G", offset: 288 }, ctx);

    expect(last.structuredContent).not.toHaveProperty("nextOffset");
  });

  it("a full window that ends exactly at the end of the value has no nextOffset (Story 46.4 QA)", async () => {
    // The captured 16-character value read with maxLength 16: the window is full, and the route says nothing was cut.
    const whole = capture("narrow-16");
    const result = { dump: whole.dump, defined: true, dollarData: 1, length: 16, wide: false, vector: false, offset: 0, returned: 16, truncated: false };
    mockHttp.get.mockResolvedValue(envelope(result));

    const response = await globalHexdumpTool.handler({ global: "G", maxLength: 16 }, ctx);

    expect(response.structuredContent).toEqual(result);
    expect(response.structuredContent).not.toHaveProperty("nextOffset");
    expect(response.content[0]?.text).not.toContain("truncated");
  });

  it("says wide in the summary, and omits the truncation clause when the window reaches the end", async () => {
    const wide = capture("wide");
    mockHttp.get.mockResolvedValue(
      envelope({ dump: wide.dump, defined: true, dollarData: 1, length: wide.length, wide: true, vector: false, offset: 0, returned: wide.length, truncated: false }),
    );

    const response = await globalHexdumpTool.handler({ global: "G" }, ctx);

    expect(response.content[0]?.text.split("\n")[0]).toBe(`^G in USER: ${wide.length} characters, wide, $Data 1; showing ${wide.length} from offset 0`);
    expect(response.content[0]?.text).not.toContain("truncated");
    expect(response.content[0]?.text.endsWith(wide.dump)).toBe(true);
  });

  it("says $vector in the summary of a vector value, which the route dumps narrow", async () => {
    const vector = capture("vector");
    mockHttp.get.mockResolvedValue(
      envelope({ dump: vector.dump, defined: true, dollarData: 1, length: vector.length, wide: false, vector: true, offset: 0, returned: vector.length, truncated: false }),
    );

    const response = await globalHexdumpTool.handler({ global: "G" }, ctx);

    expect(response.content[0]?.text.split("\n")[0]).toBe(`^G in USER: ${vector.length} characters, narrow, $vector, $Data 1; showing ${vector.length} from offset 0`);
  });

  it("an undefined node is a normal response with a summary and no dump block", async () => {
    const result = { dump: "", defined: false, dollarData: 0, length: 0, wide: false, vector: false, offset: 0, returned: 0, truncated: false };
    mockHttp.get.mockResolvedValue(envelope(result));

    const response = await globalHexdumpTool.handler({ global: "Absent" }, ctx);

    expect(response.isError).toBeUndefined();
    expect(response.structuredContent).toEqual(result);
    expect(response.structuredContent).not.toHaveProperty("nextOffset");
    expect(response.content[0]?.text).toBe("^Absent in USER: 0 characters, narrow, $Data 0; showing 0 from offset 0");
  });

  it("turns an IrisApiError into the error text with isError and no structuredContent", async () => {
    mockHttp.get.mockRejectedValue(
      new IrisApiError(400, [{ error: "Invalid global name '1x'" }], "/api/executemcp/v2/global/dump", "Invalid global name '1x'"),
    );

    const response = await globalHexdumpTool.handler({ global: "1x" }, ctx);

    expect(response.isError).toBe(true);
    expect(response.content[0]?.text).toContain("Error dumping global '^1x': Invalid global name '1x'");
    expect(response.structuredContent).toBeUndefined();
  });

  it("rethrows an error that is not an IrisApiError", async () => {
    mockHttp.get.mockRejectedValue(new Error("boom"));

    await expect(globalHexdumpTool.handler({ global: "G" }, ctx)).rejects.toThrow("boom");
  });
});

describe("iris_global_hexdump declarations (Story 46.1)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("is a read-only NS tool with all four hints, the title Hex Dump Global and mutates read", () => {
    expect(globalHexdumpTool.name).toBe("iris_global_hexdump");
    expect(globalHexdumpTool.title).toBe("Hex Dump Global");
    expect(globalHexdumpTool.scope).toBe("NS");
    expect(globalHexdumpTool.mutates).toBe("read");
    expect(globalHexdumpTool.annotations).toEqual({ readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false });
  });

  it("its description names the layout, the defaults, the ceiling and the default state, and no REST path", () => {
    const text = globalHexdumpTool.description;

    expect(text).toContain("ZZDUMP");
    expect(text).toContain("default 1024");
    expect(text).toContain("maximum 4096");
    expect(text).toContain("enabled by default");
    expect(text).toContain("dataPolicy: block");
    expect(text).toContain("the response says truncated and gives nextOffset, the 'offset' to pass to continue. ");
    expect(text.endsWith("Explicitly disabling iris_global_get also turns this tool off, unless this tool's own governance key is set.")).toBe(true);
    expect(text).not.toMatch(/\/api\/|\/global\/dump/);
  });

  it("shares the global, subscripts and namespace fields with iris_global_get", () => {
    const hexdump = globalHexdumpTool.inputSchema.shape;
    const get = globalGetTool.inputSchema.shape;

    expect(hexdump.global).toBe(get.global);
    expect(hexdump.subscripts).toBe(get.subscripts);
    expect(hexdump.namespace).toBe(get.namespace);
  });

  it("refuses maxLength 5000 and 0, offset -1 and 1.5, and a fractional maxLength, and accepts the bounds", () => {
    const schema = globalHexdumpTool.inputSchema;

    for (const bad of [{ maxLength: 5000 }, { maxLength: 0 }, { maxLength: 1.5 }, { offset: -1 }, { offset: 1.5 }]) {
      expect(schema.safeParse({ global: "G", ...bad }).success, JSON.stringify(bad)).toBe(false);
    }
    for (const good of [{}, { maxLength: 1 }, { maxLength: 4096 }, { offset: 0 }, { offset: 65536, maxLength: 32 }]) {
      expect(schema.safeParse({ global: "G", ...good }).success, JSON.stringify(good)).toBe(true);
    }
    expect(schema.safeParse({}).success, "global is required").toBe(false);
  });

  it("the server refuses a bad bound with an MCP invalid-params error before the handler runs, so no HTTP call is made", async () => {
    const get = vi.spyOn(IrisHttpClient.prototype, "get");
    vi.spyOn(console, "error").mockImplementation(() => {});
    const server = new McpServerBase({ name: "@iris-mcp/dev", version: "0.0.0", tools, toolPresets, needsCustomRest: false });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: "global-hexdump-bounds", version: "0.0.0" });
    await Promise.all([server.server.connect(serverTransport), client.connect(clientTransport)]);
    try {
      // The shape the SDK (@modelcontextprotocol/server 2.4.0) returns, captured over this transport on 2026-11-29: a tool result
      // with isError whose text carries the JSON-RPC invalid-params code and the zod issue's path.
      for (const [bad, parameter] of [
        [{ maxLength: 5000 }, "maxLength"],
        [{ maxLength: 0 }, "maxLength"],
        [{ offset: -1 }, "offset"],
        [{ offset: 1.5 }, "offset"],
      ] as const) {
        const result = (await client.callTool({ name: "iris_global_hexdump", arguments: { global: "G", ...bad } })) as {
          isError?: boolean;
          content: Array<{ text: string }>;
        };
        const text = result.content[0]?.text ?? "";
        expect(result.isError, `${JSON.stringify(bad)} is refused`).toBe(true);
        expect(text.startsWith("MCP error -32602: Input validation error: Invalid arguments for tool iris_global_hexdump:"), text).toBe(true);
        expect(text, JSON.stringify(bad)).toContain(`"${parameter}"`);
      }
    } finally {
      await client.close().catch(() => {});
      await server.server.close().catch(() => {});
    }
    expect(get).not.toHaveBeenCalled();
  });
});

describe("zzdump-captures.json integrity (Story 46.1, Rule #36)", () => {
  it("the header names the capture command and the IRIS build", () => {
    expect(CAPTURE_FILE.capturedWith).toContain("capture-zzdump-fixtures.mjs");
    expect(CAPTURE_FILE.zv).toMatch(/^IRIS .*\(Build \d+U\)/);
    expect(CAPTURE_FILE.capturedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("holds the twelve fixtures of the spec, each with the setup that produced it", () => {
    expect(CAPTURE_FILE.fixtures.map((entry) => entry.id)).toEqual([
      "narrow-13",
      "narrow-16",
      "narrow-43",
      "narrow-300",
      "control",
      "wide",
      "wide-control",
      "surrogate",
      "list",
      "vector",
      "empty",
      "long-65539",
    ]);
    for (const entry of CAPTURE_FILE.fixtures) expect(entry.setup, entry.id).toMatch(/^(Set|Kill) /);
  });

  it("every full capture has ceil(length / per-line) lines with consecutive labels", () => {
    for (const entry of CAPTURE_FILE.fixtures.filter((candidate) => candidate.lineRange === undefined)) {
      const perLine = entry.wide ? 8 : 16;
      const lines = entry.dump === "" ? [] : entry.dump.split("\n");

      expect(lines.length, `${entry.id}: line count`).toBe(Math.ceil(entry.length / perLine));
      lines.forEach((line, index) => {
        expect(line.slice(0, line.indexOf(":")), `${entry.id}: label of line ${index + 1}`).toBe((index * perLine).toString(16).toUpperCase().padStart(4, "0"));
      });
    }
  });

  it("every line of a narrow capture has its text column at index 62, after the hex groups", () => {
    for (const entry of CAPTURE_FILE.fixtures.filter((candidate) => !candidate.wide && candidate.dump !== "")) {
      for (const line of entry.dump.split("\n")) {
        const label = line.slice(0, line.indexOf(":") + 2);
        const groups = line.slice(label.length, 62);
        // Hex groups of two digits and a space each, then padding to column 62; the text follows.
        expect(groups, `${entry.id}: ${line}`).toMatch(/^(?:[0-9A-F]{2} )*\s*$/);
        expect(line.length, `${entry.id}: the text column is not empty`).toBeGreaterThan(62);
      }
    }
  });

  it("the long capture keeps lines 4096 and 4097 and crosses the 0x10000 label", () => {
    const long = capture("long-65539");

    expect(long.lineRange).toEqual([4096, 4097]);
    expect(long.length).toBe(65539);
    expect(long.dump.split("\n").map((line) => line.slice(0, line.indexOf(":")))).toEqual(["FFF0", "10000"]);
  });

  it("the vector capture is 320 characters of a $vector, and the empty capture is empty", () => {
    expect(capture("vector")).toMatchObject({ length: 320, vector: true, wide: false });
    expect(capture("empty")).toMatchObject({ length: 0, dump: "" });
    expect(capture("wide")).toMatchObject({ wide: true });
  });
});
