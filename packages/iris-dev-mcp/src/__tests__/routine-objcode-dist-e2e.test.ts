/**
 * Story 46.2 (AC 46.2.3, AC 46.2.4, AC 46.2.8; Rules #36, #54, #59) - `iris_routine_objcode` end to end, offline: a real
 * MCP client over stdio, the BUILT dev server, and a local HTTP stand-in for IRIS whose route answers are assembled from
 * the committed captures (`fixtures/robj-captures.json`, code this repository authored).
 *
 * The expected payload bytes do not come from the decoder under test. They come from the stored bytes themselves: each
 * Zstandard frame is located by its magic and decompressed here, a raw segment is the tail of the stored value, and the
 * payload's first 8 bytes repeat the header's content value and compile time (observed on the captures).
 */

import { readFileSync } from "node:fs";
import http from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { zstdDecompressSync } from "node:zlib";
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { Client } from "@modelcontextprotocol/client";
import { formatHexDump } from "../tools/hex-dump.js";
import { connectDistServer } from "./dist-client-helpers.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROUTE = "/api/executemcp/v2/routine/objcode";

interface CapturedRoutine {
  routine: string;
  storedBase64: string;
}
interface CapturedFixture {
  name: string;
  resolvedAs: string;
  classDefined: boolean;
  routines: CapturedRoutine[];
}

const FIXTURES = (JSON.parse(readFileSync(path.join(HERE, "fixtures", "robj-captures.json"), "utf8")) as { fixtures: CapturedFixture[] })
  .fixtures;

/** The route's `result` for `name`: a captured class, one captured routine, or nothing. */
function routeResult(name: string, namespace: string): unknown {
  const base = { name, namespace, irisVersion: "IRIS stand-in", classDefined: false };
  const cls = FIXTURES.find((entry) => entry.name === name);
  if (cls) return { ...base, resolvedAs: cls.resolvedAs, classDefined: cls.classDefined, routines: cls.routines };
  const routine = FIXTURES.flatMap((entry) => entry.routines).find((entry) => entry.routine === name);
  return routine ? { ...base, resolvedAs: "routine", routines: [routine] } : { ...base, resolvedAs: "none", routines: [] };
}

const storedOf = (routine: string): Buffer => {
  const found = FIXTURES.flatMap((entry) => entry.routines).find((entry) => entry.routine === routine);
  if (!found) throw new Error(`no captured routine ${routine}`);
  return Buffer.from(found.storedBase64, "base64");
};

/** Every Zstandard frame of a stored value, decompressed, in stored order. Each frame's u16 length precedes its magic. */
function framesOf(stored: Buffer): Buffer[] {
  const magic = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);
  const frames: Buffer[] = [];
  for (let at = stored.indexOf(magic); at >= 0; at = stored.indexOf(magic, at + 1)) {
    frames.push(zstdDecompressSync(stored.subarray(at, at + stored.readUInt16LE(at - 2))));
  }
  return frames;
}

interface Routine {
  routine: string;
  decoded: boolean;
  header?: Record<string, unknown>;
  decompressedLength?: number;
  offset: number;
  returned: number;
  truncated: boolean;
  dump: string;
}
interface Structured {
  found: boolean;
  resolvedAs: string;
  offset: number;
  maxBytes: number;
  routines: Routine[];
}

let server: http.Server;
let client: Client;
/** Every request the built server sent to the object code route. */
let routeRequests: URL[] = [];

beforeAll(async () => {
  server = http.createServer((request, response) => {
    const url = new URL(request.url ?? "/", "http://stand-in");
    if (request.method === "HEAD" && url.pathname === "/api/atelier/") {
      response.statusCode = 200;
      response.end();
    } else if (request.method === "GET" && url.pathname === ROUTE) {
      routeRequests.push(url);
      const result = routeResult(url.searchParams.get("name") ?? "", url.searchParams.get("namespace") ?? "");
      response.setHeader("Content-Type", "application/json");
      response.end(JSON.stringify({ status: { errors: [], summary: "" }, console: [], result }));
    } else {
      response.statusCode = 503;
      response.end();
    }
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  client = await connectDistServer({
    IRIS_HOST: "127.0.0.1",
    IRIS_PORT: String((server.address() as AddressInfo).port),
    IRIS_USERNAME: "stand-in",
    IRIS_PASSWORD: "not-a-real-password",
    IRIS_NAMESPACE: "HSCUSTOM",
  });
}, 60000);

afterAll(async () => {
  await client?.close();
  server?.closeAllConnections();
  await new Promise<void>((resolve) => (server ? server.close(() => resolve()) : resolve()));
});

beforeEach(() => {
  routeRequests = [];
});

async function call(args: Record<string, unknown>): Promise<{ isError: boolean | undefined; text: string; out: Structured }> {
  const result = (await client.callTool({ name: "iris_routine_objcode", arguments: args })) as {
    isError?: boolean;
    content: Array<{ text: string }>;
    structuredContent?: unknown;
  };
  return { isError: result.isError, text: result.content[0]?.text ?? "", out: result.structuredContent as Structured };
}

describe("iris_routine_objcode through the built server and an MCP client (Story 46.2)", () => {
  it("name only: one route request in the configured namespace, and the default window of 1024 bytes from offset 0", async () => {
    const { isError, out } = await call({ name: "ZZ46ObjFixture.Large.1" });

    expect(isError).toBeFalsy();
    expect(routeRequests.map((url) => [...url.searchParams.entries()])).toEqual([
      [["name", "ZZ46ObjFixture.Large.1"], ["namespace", "HSCUSTOM"]],
    ]);
    expect(out).toMatchObject({ found: true, resolvedAs: "routine", offset: 0, maxBytes: 1024 });
    const payload = Buffer.concat(framesOf(storedOf("ZZ46ObjFixture.Large.1")));
    expect(out.routines).toHaveLength(1);
    expect(out.routines[0]).toMatchObject({ decoded: true, returned: 1024, truncated: true, decompressedLength: payload.length });
    expect(out.routines[0]?.dump).toBe(formatHexDump(payload.subarray(0, 1024), 0));
  }, 60000);

  it("returns the whole decoded header of the captured routine", async () => {
    const { out } = await call({ name: "ZZ46ObjFixture.Sample.1", maxBytes: 8 });

    expect(out.routines[0]?.header).toEqual({
      contentValue: "9FC2C96C",
      compiledAt: "2026-12-30T23:52:05Z",
      compiledAtRaw: 1798674725,
      segmentCount: 1,
      uncompressedLength: 284,
      unknown: [{ offset: 8, length: 2, hex: storedOf("ZZ46ObjFixture.Sample.1").subarray(8, 10).toString("hex").toUpperCase() }],
    });
    // The payload starts by repeating the content value and compile time.
    expect(out.routines[0]?.dump).toBe(formatHexDump(storedOf("ZZ46ObjFixture.Sample.1").subarray(0, 8), 0));
  }, 60000);

  it("joins the segments in stored order: a window across the 65,536 boundary and a 4096-byte window further on", async () => {
    const stored = storedOf("ZZ46ObjFixture.Large.1");
    const frames = framesOf(stored);
    expect(frames.map((frame) => frame.length)).toEqual([65536, 65536, 63308]);
    const payload = Buffer.concat(frames);

    const first = await call({ name: "ZZ46ObjFixture.Large.1", maxBytes: 8 });
    const across = await call({ name: "ZZ46ObjFixture.Large.1", offset: 65520, maxBytes: 32 });
    const later = await call({ name: "ZZ46ObjFixture.Large.1", offset: 131000, maxBytes: 4096 });

    expect(first.out.routines[0]?.dump).toBe(formatHexDump(stored.subarray(0, 8), 0));
    expect(across.out.routines[0]?.dump).toBe(formatHexDump(payload.subarray(65520, 65552), 65520));
    expect(later.out.routines[0]).toMatchObject({ offset: 131000, returned: 4096, truncated: true });
    expect(later.out.routines[0]?.dump).toBe(formatHexDump(payload.subarray(131000, 135096), 131000));
  }, 60000);

  it("shows a raw segment's bytes as they are stored: its window is the tail of the stored value", async () => {
    const stored = storedOf("ZZ46ObjFixture.Raw.1");

    const { out } = await call({ name: "ZZ46ObjFixture.Raw.1", offset: 65536, maxBytes: 32 });

    const tail = stored.subarray(stored.length - 8180);
    expect(out.routines[0]?.dump).toBe(formatHexDump(tail.subarray(0, 32), 65536));
    expect(out.routines[0]).toMatchObject({ returned: 32, truncated: true, decompressedLength: 65536 + 8180 });
  }, 60000);

  it("applies offset and maxBytes to each routine of a class separately", async () => {
    const { out, text } = await call({ name: "ZZ46ObjFixture.Mv", offset: 16, maxBytes: 16 });

    const names = ["ZZ46ObjFixture.Mv.0", "ZZ46ObjFixture.Mv.1", "ZZ46ObjFixture.Mv.2"];
    expect(out.routines.map((entry) => entry.routine)).toEqual(names);
    for (const [index, name] of names.entries()) {
      const payload = Buffer.concat(framesOf(storedOf(name)));
      expect(out.routines[index]).toMatchObject({ offset: 16, returned: 16, truncated: true });
      expect(out.routines[index]?.dump).toBe(formatHexDump(payload.subarray(16, 32), 16));
      expect(text).toContain(`${name}: stored ${storedOf(name).length} bytes, 1 segment, decompressed ${payload.length} bytes`);
    }
  }, 60000);

  it("refuses bad bounds with invalid-params and sends the route nothing; the same server then does send a valid call", async () => {
    for (const bad of [{ maxBytes: 4097 }, { maxBytes: 0 }, { offset: -1 }, { offset: 1.5 }]) {
      const result = await call({ name: "ZZ46ObjFixtureRtn", ...bad });
      expect(result.isError, JSON.stringify(bad)).toBe(true);
      expect(result.text, JSON.stringify(bad)).toMatch(/^MCP error -32602: /);
    }
    expect(routeRequests).toHaveLength(0);

    await call({ name: "ZZ46ObjFixtureRtn", maxBytes: 4096 });
    expect(routeRequests).toHaveLength(1);
  }, 60000);

  it("a name with no object code is a normal result in the namespace asked for", async () => {
    const { isError, text, out } = await call({ name: "ZZ46NoSuch", namespace: "USER" });

    expect(isError).toBeFalsy();
    expect(text).toBe("no routine or class named 'ZZ46NoSuch' has object code in USER");
    expect(out).toMatchObject({ found: false, resolvedAs: "none", routines: [] });
  }, 60000);
});
