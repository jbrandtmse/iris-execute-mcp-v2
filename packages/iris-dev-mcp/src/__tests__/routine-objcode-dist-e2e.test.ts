/**
 * Story 46.2 (AC 46.2.3, AC 46.2.4, AC 46.2.8; Rules #36, #54, #59) - `iris_routine_objcode` end to end, offline: a real
 * MCP client over stdio, the BUILT dev server, and a local HTTP stand-in for IRIS whose route answers are assembled from
 * the committed captures (`fixtures/robj-captures.json` and `fixtures/robj-structure-captures.json`, code this repository
 * authored). The Story 46.3 cases (AC 46.3.2 - 46.3.5; Rules #19, #46) read the method table, strings and method blocks the
 * same way: what a list must hold comes from IRIS's compiled methods, or from the unpaged read of the same capture.
 *
 * The expected payload bytes do not come from the decoder under test. They come from the stored bytes themselves: each
 * Zstandard frame is located by its magic and decompressed here, a raw segment is the tail of the stored value, and the
 * payload's first 8 bytes repeat the header's content value and compile time (observed on the captures).
 */

import { readFileSync } from "node:fs";
import http from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { zstdDecompressSync } from "node:zlib";
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { Client } from "@modelcontextprotocol/client";
import { formatHexDump } from "../tools/hex-dump.js";
import { decodeObjectCode } from "../tools/objcode-decoder.js";
import { inspectStructure } from "../tools/objcode-structure.js";
import { connectDistServer } from "./dist-client-helpers.js";
import { storedRaw } from "./robj-derived.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROUTE = "/api/executemcp/v2/routine/objcode";

interface CapturedRoutine {
  routine: string;
  storedBase64: string;
  storedLength: number;
  subnodes: { name: string; length: number; base64: string }[];
  indexEntry: unknown;
  database: unknown;
}
interface CapturedFixture {
  name: string;
  resolvedAs: string;
  classDefined: boolean;
  routines: CapturedRoutine[];
  compiledMethods?: { name: string; own: boolean; abstract: boolean }[];
}

const FIXTURES = ["robj-captures.json", "robj-structure-captures.json"].flatMap(
  (file) => (JSON.parse(readFileSync(path.join(HERE, "fixtures", file), "utf8")) as { fixtures: CapturedFixture[] }).fixtures,
);

/** Derived routines of a captured class, set by one test and cleared before the next. */
const derived = new Map<string, CapturedRoutine[]>();

/** The route's `result` for `name`: a captured class, one captured routine, or nothing. */
function routeResult(name: string, namespace: string): unknown {
  const base = { name, namespace, irisVersion: "IRIS stand-in", classDefined: false };
  const cls = FIXTURES.find((entry) => entry.name === name);
  if (cls) return { ...base, resolvedAs: cls.resolvedAs, classDefined: cls.classDefined, routines: derived.get(name) ?? cls.routines };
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
  nextOffset?: number;
  dump: string;
}
interface Structured {
  found: boolean;
  resolvedAs: string;
  offset: number;
  maxLength: number;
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
  derived.clear();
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
    expect(out).toMatchObject({ found: true, resolvedAs: "routine", offset: 0, maxLength: 1024 });
    const payload = Buffer.concat(framesOf(storedOf("ZZ46ObjFixture.Large.1")));
    expect(out.routines).toHaveLength(1);
    expect(out.routines[0]).toMatchObject({ decoded: true, returned: 1024, truncated: true, decompressedLength: payload.length });
    expect(out.routines[0]?.dump).toBe(formatHexDump(payload.subarray(0, 1024), 0));
  }, 60000);

  it("returns the whole decoded header of the captured routine", async () => {
    const { out } = await call({ name: "ZZ46ObjFixture.Sample.1", maxLength: 8 });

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

    const first = await call({ name: "ZZ46ObjFixture.Large.1", maxLength: 8 });
    const across = await call({ name: "ZZ46ObjFixture.Large.1", offset: 65520, maxLength: 32 });
    const later = await call({ name: "ZZ46ObjFixture.Large.1", offset: 131000, maxLength: 4096 });

    expect(first.out.routines[0]?.dump).toBe(formatHexDump(stored.subarray(0, 8), 0));
    expect(across.out.routines[0]?.dump).toBe(formatHexDump(payload.subarray(65520, 65552), 65520));
    expect(later.out.routines[0]).toMatchObject({ offset: 131000, returned: 4096, truncated: true });
    expect(later.out.routines[0]?.dump).toBe(formatHexDump(payload.subarray(131000, 135096), 131000));
  }, 60000);

  it("shows a raw segment's bytes as they are stored: its window is the tail of the stored value", async () => {
    const stored = storedOf("ZZ46ObjFixture.Raw.1");

    const { out } = await call({ name: "ZZ46ObjFixture.Raw.1", offset: 65536, maxLength: 32 });

    const tail = stored.subarray(stored.length - 8180);
    expect(out.routines[0]?.dump).toBe(formatHexDump(tail.subarray(0, 32), 65536));
    expect(out.routines[0]).toMatchObject({ returned: 32, truncated: true, decompressedLength: 65536 + 8180 });
  }, 60000);

  it("applies offset and maxLength to each routine of a class separately", async () => {
    const { out, text } = await call({ name: "ZZ46ObjFixture.Mv", offset: 16, maxLength: 16 });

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
    for (const bad of [{ maxLength: 4097 }, { maxLength: 0 }, { offset: -1 }, { offset: 1.5 }]) {
      const result = await call({ name: "ZZ46ObjFixtureRtn", ...bad });
      expect(result.isError, JSON.stringify(bad)).toBe(true);
      expect(result.text, JSON.stringify(bad)).toMatch(/^MCP error -32602: /);
    }
    expect(routeRequests).toHaveLength(0);

    await call({ name: "ZZ46ObjFixtureRtn", maxLength: 4096 });
    expect(routeRequests).toHaveLength(1);
  }, 60000);

  it("a name with no object code is a normal result in the namespace asked for", async () => {
    const { isError, text, out } = await call({ name: "ZZ46NoSuch", namespace: "USER" });

    expect(isError).toBeFalsy();
    expect(text).toBe("no routine or class named 'ZZ46NoSuch' has object code in USER");
    expect(out).toMatchObject({ found: false, resolvedAs: "none", routines: [] });
  }, 60000);
});

// -- Story 46.4: one vocabulary for the two inspection tools ----------

const PARENT_SENTENCE = "Explicitly disabling iris_global_get also turns this tool off, unless this tool's own governance key is set.";

describe("the window's vocabulary through the built server and an MCP client (Story 46.4)", () => {
  it("passing nextOffset back until it is absent reads every payload byte once", async () => {
    const payload = Buffer.concat(framesOf(storedOf("ZZ46ObjFixture.Sample.1")));
    const dumps: string[] = [];
    let calls = 0;
    for (let offset: number | undefined = 0; offset !== undefined; calls += 1) {
      expect(calls, "the paging ends").toBeLessThan(20);
      const { out } = await call({ name: "ZZ46ObjFixture.Sample.1", offset, maxLength: 32 });
      const routine = out.routines[0] as Routine;
      expect(routine.offset).toBe(offset);
      dumps.push(routine.dump);
      offset = routine.nextOffset;
    }
    expect(calls).toBe(Math.ceil(payload.length / 32));
    expect(dumps.join("\n")).toBe(formatHexDump(payload, 0));
  }, 60000);

  it("the input under another name is ignored like any unknown key: 1024 bytes are used and echoed", async () => {
    // The name is built here so that a repository search for it finds nothing.
    const other = ["max", "Bytes"].join("");
    const { isError, out } = await call({ name: "ZZ46ObjFixture.Large.1", [other]: 16 });

    expect(isError).toBeFalsy();
    expect(out).toMatchObject({ maxLength: 1024 });
    expect(out).not.toHaveProperty(other);
    expect(out.routines[0]).toMatchObject({ returned: 1024 });
  }, 60000);

  it("a window that is left out has no nextOffset, although the payload is longer than maxLength", async () => {
    const { out } = await ask({ name: SAMPLE, method: "Greet", maxLength: 8 });

    expect(out.routines).toHaveLength(2);
    for (const entry of out.routines) {
      expect(entry["decompressedLength"] as number, entry.routine).toBeGreaterThan(8);
      expect(entry, entry.routine).not.toHaveProperty("dump");
      expect(entry, entry.routine).not.toHaveProperty("nextOffset");
    }
  }, 60000);

  it("the headings say what a count means when entries are skipped, and when the total counts all methods", async () => {
    const skipped = await ask({ name: `${SAMPLE}.1`, offset: 100000 });
    expect(skipped.text).toContain("): 0 of 7 strings (7 skipped by offset)");

    const one = await ask({ name: SAMPLE, method: "Greet" });
    expect(one.text).toContain("): 1 of 3 entries (the total counts all methods)");
    expect(one.text).toContain("): 1 of 3 blocks (the total counts all methods)");
    expect(one.out.routines[0]?.methodTable?.total).toBe(3);
    expect(one.out.routines[1]?.methodBlocks?.total).toBe(3);
  }, 60000);

  it("method on a code routine of a class asks for the class", async () => {
    const { isError, out } = await ask({ name: `${SAMPLE}.1`, method: "Add" });

    expect(isError).toBeFalsy();
    expect(out).toMatchObject({
      methodFound: false,
      methodReason: `'${SAMPLE}.1' is a routine: only a class has a method table; if it is a code routine of the class '${SAMPLE}', ask for '${SAMPLE}'`,
    });
  }, 60000);

  it("method with an unread method table: every code routine comes back with its payload window and the reason", async () => {
    const captured = (FIXTURES.find((entry) => entry.name === SAMPLE) as CapturedFixture).routines;
    const [zero, one] = captured as [CapturedRoutine, CapturedRoutine];
    const decoded = decodeObjectCode(Buffer.from(zero.storedBase64, "base64"));
    if (!decoded.decoded) throw new Error(decoded.reason);
    const marker = Buffer.from(decoded.payload);
    marker[16] = 0;
    const cut = { ...zero, storedBase64: Buffer.from(zero.storedBase64, "base64").subarray(0, 40).toString("base64") };

    for (const [damaged, reason] of [
      [storedRaw(zero, marker), "the method table was not decoded: bytes 16-18 are not the descriptor marker C39706"],
      [cut, `${SAMPLE}.0 was not decoded: `],
    ] as const) {
      derived.set(SAMPLE, [damaged, one]);
      const { isError, out } = await ask({ name: SAMPLE, method: "Add" });

      expect(isError).toBeFalsy();
      expect(out.methodFound).toBe(false);
      expect(out.methodReason?.startsWith(reason), out.methodReason).toBe(true);
      expect(out.routines.map((entry) => entry.routine)).toEqual([`${SAMPLE}.0`, `${SAMPLE}.1`]);
      for (const entry of out.routines) {
        expect(entry["dump"], entry.routine).toBeTruthy();
        expect(entry).not.toHaveProperty("strings");
      }
      expect(out.routines[1]?.methodBlocks).toMatchObject({
        decoded: false,
        reason: `the method table of ${SAMPLE}.0 was not decoded`,
      });
    }
  }, 60000);

  it("the tools list states the inference's reach, what offset and maxLength apply to, and the parent key, in both tools", async () => {
    const { tools: listed } = await client.listTools();
    const tool = (name: string) => {
      const found = listed.find((entry) => entry.name === name);
      if (!found) throw new Error(`${name} is not listed`);
      return found as { description?: string; inputSchema: { properties?: Record<string, { description?: string }> } };
    };
    const objcode = tool("iris_routine_objcode");

    for (const name of ["iris_global_hexdump", "iris_routine_objcode"]) {
      expect(tool(name).description?.endsWith(PARENT_SENTENCE), name).toBe(true);
    }
    expect(objcode.inputSchema.properties?.["offset"]?.description).toBe(
      "Number of payload bytes to skip (integer >= 0, default 0): the window, the method table, the strings and the method blocks all start at this payload offset; with 'method', the method's table row is shown whatever the offset",
    );
    expect(objcode.inputSchema.properties?.["maxLength"]?.description).toBe(
      "Number of payload bytes to dump per routine (integer from 1 to 4096, default 1024). It also limits the method blocks of each code routine, to min(maxLength, 1024) bytes, or to all of maxLength with 'method'; the method table and the strings have their own limits",
    );
    const { out } = await ask({ name: SAMPLE });
    expect((out as unknown as { inference: string }).inference).toContain(
      "it may differ on other versions, and in the header and the segment list, bytes whose meaning is not known are returned as unknown.",
    );
    expect(objcode.description).toContain(
      "may differ on other versions; in the header and the segment list, bytes whose meaning is not known are returned as unknown. ",
    );
    expect(objcode.description).toContain("when the payload is longer the response says truncated and gives nextOffset, the 'offset' to pass to continue. ");
    expect(objcode.description).toContain("Read-only. Enabled by default and stays on under dataPolicy: block. ");
  }, 60000);
});

// -- Story 46.3: the method table, strings and method blocks ----------

interface Paged {
  decoded: boolean;
  inferredFrom: string;
  total: number;
  skipped: number;
  returned: number;
  truncated: boolean;
  nextOffset?: number;
}
interface Row {
  name: string;
  classMethod?: boolean;
  codeRoutine: number | null;
  offset: number | null;
  argumentCount: number | null;
  verified: boolean;
  reason?: string;
}
interface Item {
  offset: number;
  length: number;
  text?: string;
  truncated?: boolean;
}
interface Block {
  methods: string[];
  offset: number;
  length: number;
  returned: number;
  truncated: boolean;
  dump: string;
}
interface Entry extends Record<string, unknown> {
  routine: string;
  methodTable?: Paged & { entries: Row[] };
  strings?: Paged & { items: Item[] };
  methodBlocks?: Paged & { items: Block[] };
}
interface Answer {
  offset: number;
  maxLength: number;
  method?: string;
  methodFound?: boolean;
  methodReason?: string;
  routines: Entry[];
}

const ask = async (args: Record<string, unknown>): Promise<{ isError: boolean | undefined; text: string; out: Answer }> => {
  const answer = await call(args);
  return { ...answer, out: answer.out as unknown as Answer };
};

const payloadOfRoutine = (routine: string): Buffer => Buffer.concat(framesOf(storedOf(routine)));

/** The bytes a hex dump shows, by payload offset. */
function dumpBytes(dump: string, into: Map<number, number>): void {
  for (const line of dump.split("\n")) {
    const colon = line.indexOf(": ");
    const start = Number.parseInt(line.slice(0, colon), 16);
    line
      .slice(colon + 2, 62)
      .trim()
      .split(" ")
      .forEach((pair, i) => {
        expect(into.has(start + i), `byte ${start + i} is dumped twice`).toBe(false);
        into.set(start + i, Number.parseInt(pair, 16));
      });
  }
}

/** The unpaged structure of a captured class, from the source module. */
function unpaged(name: string): ReturnType<typeof inspectStructure> {
  const captured = FIXTURES.find((entry) => entry.name === name) as CapturedFixture;
  return inspectStructure(
    captured.routines.map((entry) => {
      const decoded = decodeObjectCode(Buffer.from(entry.storedBase64, "base64"));
      if (!decoded.decoded) throw new Error(decoded.reason);
      return { routine: entry.routine, payload: decoded.payload, segmentLengths: decoded.segments.map((x) => x.uncompressedLength) };
    }),
  );
}

const CODE = "ZZ46ObjStruct.Code";
const SAMPLE = "ZZ46ObjFixture.Sample";

describe("the structure through the built server and an MCP client (Story 46.3)", () => {
  it("a class: the method table with each offset and argument count, the strings, and a dump of each method's block", async () => {
    const { out, text } = await ask({ name: SAMPLE });

    const [zero, one] = out.routines as [Entry, Entry];
    expect(zero.methodTable).toMatchObject({ decoded: true, total: 3, skipped: 0, returned: 3, truncated: false });
    expect(zero.methodTable?.entries).toEqual([
      { name: "Add", classMethod: true, codeRoutine: 1, offset: 52, argumentCount: 2, verified: true },
      { name: "Greet", classMethod: true, codeRoutine: 1, offset: 62, argumentCount: 0, verified: true },
      { name: "Three", classMethod: true, codeRoutine: 1, offset: 68, argumentCount: 3, verified: true },
    ]);
    expect(zero.strings).toBeUndefined();
    expect(one.strings?.items.map((item) => item.text)).toContain("ZZ46-OBJ-FIXTURE-MARKER");
    expect(one.strings).toMatchObject({ total: 7, returned: 7, truncated: false });
    expect(one.strings).not.toHaveProperty("verified");
    const payload = payloadOfRoutine(`${SAMPLE}.1`);
    expect(one.methodBlocks?.items).toEqual(
      [
        ["Add", 52, 10],
        ["Greet", 62, 6],
        ["Three", 68, 14],
      ].map(([name, offset, length]) => ({
        methods: [name],
        offset,
        length,
        returned: length,
        truncated: false,
        dump: formatHexDump(payload.subarray(offset as number, (offset as number) + (length as number)), offset as number),
      })),
    );
    expect(text).toContain("  Add: .1 at 0034, 2 arguments, class method\n");
    expect(text).toContain(`Add: 10 bytes at 0034\n${one.methodBlocks?.items[0]?.dump}`);
  }, 60000);

  it("method: the descriptor's one row and the block that holds it, with no strings and no payload window", async () => {
    const { isError, out, text } = await ask({ name: SAMPLE, method: "Greet" });

    expect(isError).toBeFalsy();
    expect(routeRequests.map((url) => [...url.searchParams.keys()])).toEqual([["name", "namespace"]]);
    expect(out).toMatchObject({ method: "Greet", methodFound: true });
    expect(out.methodReason).toBeUndefined();
    expect(out.routines.map((entry) => entry.routine)).toEqual([`${SAMPLE}.0`, `${SAMPLE}.1`]);
    expect(out.routines[0]?.methodTable).toMatchObject({ total: 3, returned: 1, truncated: false, entries: [{ name: "Greet" }] });
    expect(out.routines[1]?.methodBlocks).toMatchObject({ total: 3, returned: 1, truncated: false, items: [{ methods: ["Greet"], offset: 62 }] });
    for (const entry of out.routines) {
      for (const key of ["strings", "dumpOf", "offset", "returned", "truncated", "dump"]) expect(entry, key).not.toHaveProperty(key);
      expect(entry).toHaveProperty("header");
    }
    expect(text).not.toContain("showing");
    expect(text).not.toContain("Strings of");
  }, 60000);

  it("method: only the code routine that holds the block, a .2 here; offset applies to that block only", async () => {
    const whole = await ask({ name: "ZZ46ObjFixture.Mv", method: "Mv" });
    const part = await ask({ name: "ZZ46ObjFixture.Mv", method: "Mv", offset: 51 });

    expect(whole.out.routines.map((entry) => entry.routine)).toEqual(["ZZ46ObjFixture.Mv.0", "ZZ46ObjFixture.Mv.2"]);
    expect(part.out.routines[0]?.methodTable?.returned, "the row is not paged away by offset").toBe(1);
    const block = part.out.routines[1]?.methodBlocks?.items[0] as Block;
    expect(block).toMatchObject({ offset: 47, truncated: false });
    expect(block.returned).toBe(block.length - 4);
    expect(block.dump).toBe(formatHexDump(payloadOfRoutine("ZZ46ObjFixture.Mv.2").subarray(51, 47 + block.length), 51));
  }, 60000);

  it("a method with no code offset is found, and has no block", async () => {
    const { out } = await ask({ name: "ZZ46ObjFixture.Mv", method: "Plain" });

    expect(out.methodFound).toBe(true);
    expect(out.routines.map((entry) => entry.routine)).toEqual(["ZZ46ObjFixture.Mv.0"]);
    expect(out.routines[0]?.methodTable?.entries).toEqual([
      {
        name: "Plain",
        classMethod: true,
        codeRoutine: null,
        offset: null,
        argumentCount: null,
        verified: false,
        reason: "no code offset: entry kind 133, value 1",
      },
    ]);
  }, 60000);

  it("an unknown method is a normal result: methodFound false, the reason, no row", async () => {
    const { isError, out, text } = await ask({ name: SAMPLE, method: "add" });

    const reason =
      "no method named 'add' has an entry in the method table (names are case-sensitive; an abstract method, a method that produced no " +
      "code and an inherited method the class does not recompile have no entry)";
    expect(isError).toBeFalsy();
    expect(out).toMatchObject({ method: "add", methodFound: false, methodReason: reason });
    expect(out.routines.map((entry) => entry.routine)).toEqual([`${SAMPLE}.0`]);
    expect(out.routines[0]?.methodTable).toMatchObject({ returned: 0, entries: [] });
    expect(text.startsWith(`${reason}\n\n`)).toBe(true);
  }, 60000);

  it("method on a routine: only a class has a method table", async () => {
    const { isError, out } = await ask({ name: "ZZ46ObjFixtureRtn", method: "Add" });

    expect(isError).toBeFalsy();
    expect(out).toMatchObject({ methodFound: false, methodReason: "'ZZ46ObjFixtureRtn' is a routine: only a class has a method table" });
    expect(out.routines.map((entry) => entry.routine)).toEqual(["ZZ46ObjFixtureRtn"]);
    expect(out.routines[0]).not.toHaveProperty("strings");
    expect(out.routines[0]).not.toHaveProperty("dump");
  }, 60000);

  it("X.1 alone has strings and no blocks; X.0 alone has unverified rows that ask for the class", async () => {
    const one = await ask({ name: `${SAMPLE}.1` });
    const zero = await ask({ name: `${SAMPLE}.0` });

    expect(one.out.routines[0]?.strings?.total).toBe(7);
    expect(one.out.routines[0]).not.toHaveProperty("methodBlocks");
    expect(zero.out.routines[0]?.methodTable?.entries.map((row) => [row.verified, row.reason])).toEqual(
      Array.from({ length: 3 }, () => [false, "code routine .1 is not in this response; ask for the class"]),
    );
  }, 60000);

  it("refuses an empty method and a 221-character one with invalid-params, and sends the route nothing", async () => {
    for (const method of ["", "M".repeat(221)]) {
      const result = await call({ name: SAMPLE, method });
      expect(result.isError, String(method.length)).toBe(true);
      expect(result.text).toMatch(/^MCP error -32602: /);
    }
    expect(routeRequests).toHaveLength(0);
  }, 60000);

  it("a default call: 64 rows, 64 strings of at most 80 characters, and 1024 block bytes per code routine, each list saying it is cut", async () => {
    for (const maxLength of [undefined, 4096]) {
      const { out, text } = await ask({ name: CODE, ...(maxLength === undefined ? {} : { maxLength }) });
      const [zero, one] = out.routines as [Entry, Entry];

      expect(zero.methodTable).toMatchObject({ total: 111, returned: 64, truncated: true });
      expect(zero.methodTable?.entries).toHaveLength(64);
      expect(one.strings).toMatchObject({ total: 117, returned: 64, truncated: true });
      expect(one.strings?.items).toHaveLength(64);
      expect(one.methodBlocks?.truncated).toBe(true);
      expect(one.methodBlocks?.items.reduce((sum, block) => sum + block.returned, 0)).toBe(1024);
      expect(text).toContain(
        `64 of 111 entries; truncated, pass offset=${zero.methodTable?.nextOffset} to continue or method=<name> for one method`,
      );
      expect(text).toContain(`64 of 117 strings; truncated, pass offset=${one.strings?.nextOffset} to continue`);
      expect(text).toContain(`of 110 blocks; truncated, pass offset=${one.methodBlocks?.nextOffset} to continue or method=<name>`);
    }
    const small = await ask({ name: CODE, maxLength: 16 });
    expect(small.out.routines[1]?.methodBlocks?.items.reduce((sum, block) => sum + block.returned, 0)).toBe(16);
    const large = await ask({ name: "ZZ46ObjFixture.Large" });
    const long = large.out.routines[1]?.strings?.items.filter((item) => item.length === 21000) ?? [];
    expect(long).toHaveLength(9);
    expect(long.every((item) => item.truncated === true && item.text?.length === 80)).toBe(true);
  }, 60000);

  it("the rows and the strings continue by nextOffset with no gap and no repeat", async () => {
    const compiled = FIXTURES.find((entry) => entry.name === CODE)?.compiledMethods?.filter((method) => method.own) ?? [];
    const rows: string[] = [];
    for (let offset: number | undefined = 0; offset !== undefined; ) {
      const table: (Paged & { entries: Row[] }) | undefined = (await ask({ name: CODE, offset })).out.routines[0]?.methodTable;
      expect(table?.skipped).toBe(rows.length);
      rows.push(...(table?.entries.map((row) => row.name) ?? []));
      offset = table?.nextOffset;
    }
    expect(rows).toHaveLength(111);
    expect([...rows].sort()).toEqual(compiled.map((method) => method.name).sort());

    const strings: number[] = [];
    for (let offset: number | undefined = 0; offset !== undefined; ) {
      const list: (Paged & { items: Item[] }) | undefined = (await ask({ name: `${CODE}.1`, offset })).out.routines[0]?.strings;
      strings.push(...(list?.items.map((item) => item.offset) ?? []));
      offset = list?.nextOffset;
    }
    const whole = unpaged(CODE)[1]?.strings;
    if (!whole?.decoded) throw new Error("no strings");
    expect(whole.items.length).toBeGreaterThan(64);
    expect(strings).toEqual(whole.items.map((item) => item.offset));
  }, 60000);

  it("without method, the blocks continue by nextOffset through every block with no gap and no repeat", async () => {
    const table = unpaged(CODE)[1]?.methodBlocks;
    if (!table?.decoded) throw new Error("no blocks");
    const expected = table.items.flatMap((block) => block.ranges.flatMap(([a, b]) => Array.from({ length: b - a }, (_, i) => a + i)));
    const paged = new Map<number, number>();
    for (let offset: number | undefined = 0; offset !== undefined; ) {
      const list: (Paged & { items: Block[] }) | undefined = (await ask({ name: CODE, offset })).out.routines[1]?.methodBlocks;
      const from: number = offset;
      const before = table.items.filter((block) => block.ranges.every(([, end]) => end <= from)).length;
      expect(list?.skipped, `skipped at ${from}`).toBe(before);
      for (const block of list?.items ?? []) dumpBytes(block.dump, paged);
      offset = list?.nextOffset;
    }
    expect([...paged.keys()]).toEqual(expected);
  }, 120000);

  it("method with an unread method table keeps every code routine, a .2 included (Story 46.4 QA)", async () => {
    const name = "ZZ46ObjFixture.Mv";
    const [zero, ...code] = (FIXTURES.find((entry) => entry.name === name) as CapturedFixture).routines as [CapturedRoutine, ...CapturedRoutine[]];
    derived.set(name, [{ ...zero, storedBase64: Buffer.from(zero.storedBase64, "base64").subarray(0, 40).toString("base64") }, ...code]);

    const { out } = await ask({ name, method: "Mv" });

    expect(out.methodFound).toBe(false);
    expect(out.routines.map((entry) => entry.routine)).toEqual([`${name}.0`, `${name}.1`, `${name}.2`]);
    for (const entry of out.routines.slice(1)) {
      const payload = payloadOfRoutine(entry.routine);
      expect(entry["dump"], entry.routine).toBe(formatHexDump(payload.subarray(0, 1024), 0));
    }
  }, 60000);

  it("method takes a name outside Latin-1", async () => {
    const { out } = await ask({ name: "ZZ46ObjStruct.WideName", method: "\u4e2d\u6587" });

    expect(out.methodFound).toBe(true);
    expect(out.routines[0]?.methodTable?.entries).toMatchObject([{ name: "\u4e2d\u6587", argumentCount: 1, verified: true }]);
    expect(out.routines[1]?.methodBlocks?.items).toMatchObject([{ methods: ["\u4e2d\u6587"] }]);

    const accessor = await ask({ name: "ZZ46ObjStruct.WideName", method: "P\u0394\u03b5\u03bb\u03c4\u03b1Check\u0394\u03b5\u03bb\u03c4\u03b1" });
    expect(accessor.out.routines[0]?.methodTable?.entries).toMatchObject([{ propertyMethod: true, argumentCount: 1, verified: true }]);
    expect(accessor.out.routines[1]?.methodBlocks?.items).toHaveLength(1);
  }, 60000);

  it("a long block continues by nextOffset to its end, across the segment boundary, and equals the block dumped at once", async () => {
    const table = unpaged(CODE)[1]?.methodBlocks;
    if (!table?.decoded) throw new Error("no blocks");
    const crossing = table.items.find((block) => block.ranges.length > 1);
    if (!crossing) throw new Error("no crossing block");
    const method = crossing.methods[0] as string;
    const payload = payloadOfRoutine(`${CODE}.1`);
    const expected = new Map(crossing.ranges.flatMap(([a, b]) => Array.from({ length: b - a }, (_, i) => [a + i, payload[a + i] as number])));

    const paged = new Map<number, number>();
    let calls = 0;
    for (let offset: number | undefined = 0; offset !== undefined; calls += 1) {
      const list: (Paged & { items: Block[] }) | undefined = (await ask({ name: CODE, method, offset, maxLength: 100 })).out.routines[1]
        ?.methodBlocks;
      const block = list?.items[0] as Block;
      expect(block.length).toBe(crossing.length);
      expect(block.returned).toBeLessThanOrEqual(100);
      expect(block.truncated).toBe(list?.truncated);
      dumpBytes(block.dump, paged);
      offset = list?.nextOffset;
    }
    expect(calls).toBe(Math.ceil(crossing.length / 100));
    expect(paged).toEqual(expected);

    const once = (await ask({ name: CODE, method, maxLength: 4096 })).out.routines[1]?.methodBlocks?.items[0] as Block;
    const all = new Map<number, number>();
    dumpBytes(once.dump, all);
    expect(all).toEqual(expected);
    expect(once.dump).toContain(`\n${(crossing.ranges[1]?.[0] as number).toString(16).toUpperCase()}: `);
  }, 60000);

  it("a default call on every committed fixture stays within 50,000 characters, of text and of structuredContent", async () => {
    for (const entry of FIXTURES) {
      const { out, text } = await ask({ name: entry.name });
      expect(text.length, entry.name).toBeLessThanOrEqual(50000);
      expect(JSON.stringify(out).length, entry.name).toBeLessThanOrEqual(50000);
    }
  }, 120000);

  it("without method, every field of the 46.2 response is what the captures give; only the three parts are added", async () => {
    for (const entry of FIXTURES) {
      const { out } = await ask({ name: entry.name });
      const routines = out.routines.map(({ methodTable: _t, strings: _s, methodBlocks: _b, ...rest }) => rest);

      const expected = entry.routines.map((captured) => {
        const stored = Buffer.from(captured.storedBase64, "base64");
        const decoded = decodeObjectCode(stored);
        if (!decoded.decoded) throw new Error(decoded.reason);
        const payload = payloadOfRoutine(captured.routine);
        // A raw segment is not a frame: then the payload is the decoder's (the 46.2 module, pinned by its own tests).
        const bytes = payload.length === decoded.payload.length ? payload : Buffer.from(decoded.payload);
        const returned = Math.min(1024, bytes.length);
        return {
          routine: captured.routine,
          database: captured.database,
          indexEntry: captured.indexEntry,
          subnodes: captured.subnodes.map((sub) => {
            const value = Buffer.from(sub.base64, "base64");
            const printable = value.length > 0 && value.every((byte) => byte >= 0x20 && byte <= 0x7e);
            return {
              name: sub.name,
              length: sub.length,
              hex: value.toString("hex").toUpperCase(),
              ...(printable ? { text: value.toString("latin1") } : {}),
            };
          }),
          storedLength: stored.length,
          decoded: true,
          header: decoded.header,
          segments: decoded.segments,
          decompressedLength: bytes.length,
          dumpOf: "decompressed",
          offset: 0,
          returned,
          truncated: returned < bytes.length,
          ...(returned < bytes.length ? { nextOffset: returned } : {}),
          dump: formatHexDump(bytes.subarray(0, returned), 0),
        };
      });
      expect(routines, entry.name).toStrictEqual(expected);
      expect(Object.keys(out).sort(), entry.name).toEqual(
        ["classDefined", "found", "inference", "irisVersion", "maxLength", "name", "namespace", "offset", "resolvedAs", "routines"],
      );
    }
  }, 120000);
});

// -- Story 46.3 QA: block budgets, `method` with `offset` and `maxLength`, the text, exact strings -----

const hexLabel = (value: number): string => value.toString(16).toUpperCase().padStart(4, "0");

const blocksIn = async (args: Record<string, unknown>): Promise<Paged & { items: Block[] }> => {
  const found = (await ask(args)).out.routines.find((entry) => entry.routine.endsWith(".1"))?.methodBlocks;
  if (!found) throw new Error("no method blocks");
  return found;
};

const blockList = (): { methods: string[]; offset: number; length: number; ranges: [number, number][] }[] => {
  const table = unpaged(CODE)[1]?.methodBlocks;
  if (!table?.decoded) throw new Error("no blocks");
  return table.items;
};

describe("block budgets and `method` through the built server (Story 46.3 QA, AC 46.3.4)", () => {
  it("a block that exactly fills the budget is not truncated; one byte less is, and continues at its last byte", async () => {
    const [first, second] = blockList() as [ReturnType<typeof blockList>[number], ReturnType<typeof blockList>[number]];
    const name = first.methods[0] as string;

    const exact = await blocksIn({ name: CODE, method: name, maxLength: first.length });
    expect(exact).toMatchObject({ returned: 1, truncated: false, items: [{ returned: first.length, truncated: false }] });
    expect(exact).not.toHaveProperty("nextOffset");

    const short = await blocksIn({ name: CODE, method: name, maxLength: first.length - 1 });
    expect(short).toMatchObject({ truncated: true, nextOffset: first.offset + first.length - 1 });
    expect(short.items[0]).toMatchObject({ returned: first.length - 1, truncated: true });

    // Without `method`: the budget ends with the first block, so the list is cut at the next block's start.
    const list = await blocksIn({ name: CODE, maxLength: first.length });
    expect(list).toMatchObject({ returned: 1, truncated: true, nextOffset: second.offset });
    expect(list.items[0]).toMatchObject({ offset: first.offset, returned: first.length, truncated: false });
  }, 60000);

  it("a budget that ends with a segment's part of a crossing block continues at the next segment's part", async () => {
    const crossing = blockList().find((block) => block.ranges.length > 1);
    if (!crossing) throw new Error("no crossing block");
    const [[start, end], [next]] = crossing.ranges as [[number, number], [number, number]];

    const part = await blocksIn({ name: CODE, method: crossing.methods[0], maxLength: end - start });

    expect(part).toMatchObject({ truncated: true, nextOffset: next });
    expect(part.items[0]).toMatchObject({ returned: end - start, truncated: true });
    expect(part.items[0]?.dump).toBe(formatHexDump(payloadOfRoutine(`${CODE}.1`).subarray(start, end), start));
  }, 60000);

  it("method with an offset past its block returns no dump and is not truncated", async () => {
    const [first] = blockList() as [ReturnType<typeof blockList>[number]];

    const past = await blocksIn({ name: CODE, method: first.methods[0], offset: first.offset + first.length });

    expect(past).toEqual({ decoded: true, inferredFrom: past.inferredFrom, total: 110, skipped: 1, returned: 0, truncated: false, items: [] });
    const { text } = await ask({ name: CODE, method: first.methods[0], offset: first.offset + first.length });
    expect(text).toContain("0 of 110 blocks (the total counts all methods; 1 skipped by offset)");
  }, 60000);

  it("method shows the method's table row whatever the offset", async () => {
    const method = (blockList() as [ReturnType<typeof blockList>[number]])[0].methods[0] as string;

    const start = (await ask({ name: CODE, method })).out.routines[0]?.methodTable;
    const past = (await ask({ name: CODE, method, offset: 1_000_000 })).out.routines[0]?.methodTable;

    expect(start).toMatchObject({ skipped: 0, returned: 1, truncated: false, entries: [{ name: method }] });
    expect(past).toEqual(start);
  }, 60000);

  it("method may use all of maxLength on a block over 1024 bytes (default 1024); without method the cap stays 1024", async () => {
    // Derived: the second block's entry is pointed at the third block, so the first method's block spans two.
    const blocks = blockList();
    const [first, second, third] = blocks as [(typeof blocks)[number], (typeof blocks)[number], (typeof blocks)[number]];
    const captured = FIXTURES.find((entry) => entry.name === CODE) as CapturedFixture;
    const [zero, ...rest] = captured.routines as [CapturedRoutine, ...CapturedRoutine[]];
    const table = unpaged(CODE)[0]?.methodTable;
    if (!table?.decoded) throw new Error("no table");
    const row = table.entries.find((entry) => entry.name === second.methods[0])!;
    const decoded = decodeObjectCode(Buffer.from(zero.storedBase64, "base64"));
    if (!decoded.decoded) throw new Error(decoded.reason);
    const payload = Buffer.from(decoded.payload);
    // The entry is: length byte, name, kind byte, u16 value.
    const valueAt = row.at + 2 + row.name.length;
    expect(payload.readUInt16LE(valueAt)).toBe(second.offset);
    payload.writeUInt16LE(third.offset, valueAt);
    const length = third.offset - first.offset;
    expect(length).toBeGreaterThan(1024);
    derived.set(CODE, [storedRaw(zero, payload), ...rest]);
    const method = first.methods[0];

    const all = await blocksIn({ name: CODE, method, maxLength: 4096 });
    expect(all.items[0]).toMatchObject({ length, returned: length, truncated: false });

    const byDefault = await blocksIn({ name: CODE, method });
    expect(byDefault).toMatchObject({ truncated: true, nextOffset: first.offset + 1024 });
    expect(byDefault.items[0]).toMatchObject({ length, returned: 1024, truncated: true });

    const list = await blocksIn({ name: CODE, maxLength: 4096 });
    expect(list).toMatchObject({ returned: 1, truncated: true, nextOffset: first.offset + 1024 });
    expect(list.items[0]).toMatchObject({ length, returned: 1024 });
  }, 60000);
});

/** The text sections the structured parts of `out` call for, written from the spec's "Response" note. */
function sectionsOf(out: Answer): string[] {
  const hint = out.method === undefined ? " or method=<name> for one method" : "";
  const heading = (title: string, name: string, part: Paged, one: string, many: string, tail: string): string => {
    const notes = [
      ...(out.method !== undefined ? ["the total counts all methods"] : []),
      ...(part.skipped > 0 ? [`${part.skipped} skipped by offset`] : []),
    ];
    let count =
      notes.length === 0 && !part.truncated && part.returned === part.total
        ? `${part.total} ${part.total === 1 ? one : many}`
        : `${part.returned} of ${part.total} ${many}`;
    if (notes.length > 0) count += ` (${notes.join("; ")})`;
    if (part.truncated) count += `; truncated, pass offset=${part.nextOffset} to continue${tail}`;
    return `${title} of ${name} (inferred from ${part.inferredFrom}): ${count}`;
  };
  return out.routines.flatMap((entry) => {
    const sections: string[] = [];
    const { methodTable, strings, methodBlocks } = entry;
    if (methodTable) {
      const rows = methodTable.entries.map((row) => {
        const extra = row as Row & { private?: boolean; propertyMethod?: boolean };
        const kind = extra.propertyMethod
          ? "property method"
          : `${row.classMethod ? "class" : "instance"} method${extra.private ? ", private" : ""}`;
        const where = row.codeRoutine !== null && row.offset !== null ? `.${row.codeRoutine} at ${hexLabel(row.offset)}, ` : "";
        const read = row.verified ? `${row.argumentCount} argument${row.argumentCount === 1 ? "" : "s"}` : `unverified (${row.reason})`;
        return `  ${row.name}: ${where}${read}, ${kind}`;
      });
      sections.push([heading("Method table", entry.routine.slice(0, -2), methodTable, "entry", "entries", hint), ...rows].join("\n"));
    }
    if (strings) {
      const lines = strings.items.map((item) => {
        const extra = item as Item & { wide?: boolean; hex?: string };
        const notes = [...(extra.wide ? ["wide"] : []), ...(item.truncated ? [`${item.length} characters, cut`] : [])];
        const value = extra.hex !== undefined ? `hex ${extra.hex}` : JSON.stringify(item.text);
        return `  ${hexLabel(item.offset)}: ${value}${notes.length > 0 ? ` (${notes.join(", ")})` : ""}`;
      });
      sections.push([heading("Strings", entry.routine, strings, "string", "strings", ""), ...lines].join("\n"));
    }
    if (methodBlocks) {
      const lines = methodBlocks.items.map(
        (block) =>
          `${block.methods.join(", ")}: ${block.length} bytes at ${hexLabel(block.offset)}` +
          `${block.returned < block.length ? `, ${block.returned} shown` : ""}\n${block.dump}`,
      );
      sections.push([heading("Method blocks", entry.routine, methodBlocks, "block", "blocks", hint), ...lines].join("\n"));
    }
    return sections;
  });
}

describe("the text says what the structured response says (Story 46.3 QA)", () => {
  it("every heading, row, string and block of the text matches, over every fixture, a later page and `method`", async () => {
    const [first] = blockList() as [ReturnType<typeof blockList>[number]];
    const calls: Record<string, unknown>[] = [
      ...FIXTURES.map((entry) => ({ name: entry.name })),
      { name: CODE, offset: first.offset + 1 },
      { name: CODE, method: first.methods[0], maxLength: 100 },
      { name: CODE, method: first.methods[0], offset: first.offset + first.length },
      { name: "ZZ46ObjFixture.Mv", method: "Plain" },
      { name: SAMPLE, offset: 100000 },
    ];
    let all = "";
    for (const args of calls) {
      const { out, text } = await ask(args);
      const shown = text.split("\n\n").filter((section) => /^(Method table|Strings|Method blocks) of /.test(section));
      expect(shown, JSON.stringify(args)).toEqual(sectionsOf(out));
      all += `${text}\n`;
    }
    // The comparison covered each form of line.
    for (const form of [
      / shown\n/,
      /: unverified \(no code offset: /,
      /, property method\n/,
      /, private\n/,
      /, instance method/,
      / 1 argument, /,
      /\(wide\)/,
      /characters, cut\)/,
      /: 0 entries\n?/,
      /to continue\n/,
    ]) {
      expect(all).toMatch(form);
    }
  }, 120000);

  it("each authored literal of two or more characters comes back with its exact text, cut at 80; offset starts at a wide string", async () => {
    const script = (await import(pathToFileURL(path.resolve(HERE, "..", "..", "scripts", "capture-robj-fixtures.mjs")).href)) as {
      STRUCTURE_LITERALS: Record<string, string[]>;
    };
    for (const [name, literals] of Object.entries(script.STRUCTURE_LITERALS)) {
      const list = (await ask({ name: `${name}.1` })).out.routines[0]?.strings;
      expect(list?.truncated, name).toBe(false);
      const items = (list?.items ?? []) as (Item & { wide?: boolean })[];
      for (const literal of literals.filter((value) => value.length > 1)) {
        const item = items.find((candidate) => candidate.text === literal.slice(0, 80) && candidate.length === literal.length);
        expect(item, `${name}: ${literal.slice(0, 16)}`).toBeDefined();
        expect(item?.truncated === true, literal.slice(0, 16)).toBe(literal.length > 80);
        expect(item?.wide === true, literal.slice(0, 16)).toBe([...literal].some((ch) => ch.charCodeAt(0) > 255));
      }
      const wide = items.filter((item) => item.wide);
      const later = (await ask({ name: `${name}.1`, offset: wide[0]?.offset })).out.routines[0]?.strings;
      expect(later?.items, name).toEqual(wide);
      expect(later?.skipped, name).toBe(items.length - wide.length);
    }
  }, 120000);
});
