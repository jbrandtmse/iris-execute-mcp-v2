/**
 * Story 46.2 (AC 46.2.4 - 46.2.7; AD-35; Rules #36, #54, #58) - the object-code decoder, offline.
 *
 * The inputs are the stored values of routines and classes AUTHORED IN THIS REPOSITORY (`ZZ46ObjFixture*`, never InterSystems
 * code; spine convention "Fixtures captured from IRIS", DW-799), compiled on a throwaway IRIS for Health 2026.2 (Build 221U)
 * and captured by
 *
 *   node packages/iris-dev-mcp/scripts/capture-robj-fixtures.mjs --state <throwaway state file>
 *
 * into `fixtures/robj-captures.json` (its `capturedWith` and `zv` record the command and the build). The captures are never
 * edited, so the exact values pinned below (compile time, content value, segment lengths) are those of the committed file and
 * move with a recapture. The corruption cases are NOT committed: each is built here, from one real fixture, by one named byte
 * change, and must come back `decoded: false` with a reason naming the failed check, and without a throw.
 *
 * Shapes no authored source produces are proven live only, on system routines and on decoded fields, by
 * `routine-objcode-live-gate.test.ts`: an entry without an `INT` subnode (so `^rINDEX` size = stored length), a `hash`
 * subnode, and a routine mapped from another database.
 */

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { zstdDecompressSync } from "node:zlib";
import { describe, it, expect } from "vitest";
import {
  decodeObjectCode,
  OBJECT_CODE_SIGNATURE,
  OBSERVED_IRIS_VERSION,
  SEGMENT_BYTES_MAX,
  SEGMENT_COUNT_MAX,
  type ObjectCodeDecode,
} from "../tools/objcode-decoder.js";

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

const FILE = JSON.parse(readFileSync(path.join(HERE, "fixtures", "robj-captures.json"), "utf8")) as {
  capturedWith: string;
  zv: string;
  fixtures: CapturedFixture[];
};

const fixture = (id: string): CapturedFixture => {
  const found = FILE.fixtures.find((entry) => entry.id === id);
  if (!found) throw new Error(`no fixture ${id}`);
  return found;
};

const routine = (id: string, name: string): CapturedRoutine => {
  const found = fixture(id).routines.find((entry) => entry.routine === name);
  if (!found) throw new Error(`no routine ${name} in ${id}`);
  return found;
};

/** A fresh, mutable copy of a routine's stored bytes. */
const storedOf = (entry: CapturedRoutine): Buffer => Buffer.from(entry.storedBase64, "base64");

const SINGLE = routine("user-pair", "ZZ46ObjFixture.Sample.1");
const LARGE = routine("multi-segment", "ZZ46ObjFixture.Large.1");
const RAW = routine("raw-segment", "ZZ46ObjFixture.Raw.1");

/** Decode and require `decoded: false`; returns the reason. */
function undecodable(bytes: Uint8Array): string {
  const result = decodeObjectCode(bytes);
  if (result.decoded) throw new Error("expected decoded: false");
  expect(result.reason).not.toContain("\n");
  expect(result.reason.length).toBeGreaterThan(0);
  return result.reason;
}

/** Decode and require `decoded: true`. */
function decodedOf(bytes: Uint8Array): Extract<ObjectCodeDecode, { decoded: true }> {
  const result = decodeObjectCode(bytes);
  if (!result.decoded) throw new Error(`expected decoded: true, got: ${result.reason}`);
  return result;
}

describe("fixture integrity", () => {
  it("records the command and the IRIS build it was captured with, and has the 6 fixtures", () => {
    expect(FILE.capturedWith).toContain("capture-robj-fixtures.mjs");
    expect(FILE.zv).toContain(OBSERVED_IRIS_VERSION.replace(" Build ", " (Build "));
    expect(FILE.fixtures.map((entry) => entry.id)).toEqual(["user-pair", "routine", "mvbasic", "multi-segment", "raw-segment", "deployed"]);
  });

  it("holds only code this repository authored: every fixture and routine is a ZZ46Obj name in the user database (DW-799)", () => {
    for (const entry of FILE.fixtures) {
      expect(entry.name, entry.id).toMatch(/^ZZ46Obj[A-Za-z0-9.]*$/);
      for (const captured of entry.routines) {
        expect(captured.routine, entry.id).toMatch(/^ZZ46Obj/);
        expect(captured.database.directory, captured.routine).not.toMatch(/irislib|enslib|\/mgr\/$/);
      }
    }
  });

  it("holds the routines the matrix names", () => {
    expect(fixture("user-pair").routines.map((entry) => entry.routine)).toEqual(["ZZ46ObjFixture.Sample.0", "ZZ46ObjFixture.Sample.1"]);
    expect(fixture("mvbasic").routines.map((entry) => entry.routine)).toEqual([
      "ZZ46ObjFixture.Mv.0",
      "ZZ46ObjFixture.Mv.1",
      "ZZ46ObjFixture.Mv.2",
    ]);
    expect(fixture("multi-segment").routines.map((entry) => entry.routine)).toEqual(["ZZ46ObjFixture.Large.0", "ZZ46ObjFixture.Large.1"]);
    expect(fixture("raw-segment").routines.map((entry) => entry.routine)).toEqual(["ZZ46ObjFixture.Raw.0", "ZZ46ObjFixture.Raw.1"]);
    expect(fixture("deployed").routines.map((entry) => entry.routine)).toEqual(["ZZ46ObjFixture.Deployed.0", "ZZ46ObjFixture.Deployed.1"]);
    expect(fixture("deployed")).toMatchObject({ resolvedAs: "class", classDefined: true });
    expect(fixture("routine")).toMatchObject({ resolvedAs: "routine", classDefined: false });
    expect(fixture("routine").routines.map((entry) => entry.routine)).toEqual(["ZZ46ObjFixtureRtn"]);
    expect(fixture("routine").routines[0]?.subnodes.map((sub) => sub.name)).toEqual(["INT", "MAC"]);
    expect(fixture("routine").routines[0]?.database.directory).toMatch(/HSCUSTOM\/$/);
  });
});

describe("decoding every captured routine", () => {
  for (const entry of FILE.fixtures) {
    for (const captured of entry.routines) {
      it(`${captured.routine}: decodes, and the lengths agree with the header and the ^rINDEX entry`, () => {
        const stored = storedOf(captured);
        expect(stored.length).toBe(captured.storedLength);
        const result = decodedOf(stored);
        const sum = result.segments.reduce((total, segment) => total + segment.uncompressedLength, 0);
        expect(result.header.uncompressedLength).toBe(sum);
        expect(result.payload.length).toBe(sum);
        expect(result.header.segmentCount).toBe(result.segments.length);
        // The last record ends at the value's last byte.
        const last = result.segments[result.segments.length - 1];
        expect(last ? last.dataOffset + last.storedLength : -1).toBe(stored.length);
        // The ^rINDEX size: uncompressed + 16 + 8n where the entry has an INT subnode, else the stored length (probe P6). Every
        // authored fixture has an INT subnode; the other branch is proven live, on a system routine, by the armed gate.
        const hasInt = captured.subnodes.some((sub) => sub.name === "INT");
        expect(captured.indexEntry?.size).toBe(hasInt ? sum + 16 + 8 * result.segments.length : captured.storedLength);
        // Rule #11: compiledAt is the converted compiledAtRaw.
        expect(Date.parse(result.header.compiledAt) / 1000).toBe(result.header.compiledAtRaw);
        // The independent oracle: IRIS's own ^rINDEX timestamp is the same instant in the local time of the capturing machine, so it
        // differs from compiledAt by a whole number of hours within the time zones (never by a misread of the four bytes). IRIS writes
        // the index entry after the header, so up to 2 seconds may lie between them.
        const local = Date.parse(`${(captured.indexEntry?.timestamp ?? "").replace(" ", "T")}Z`);
        const offsetHours = (local - Date.parse(result.header.compiledAt)) / 3_600_000;
        const secondsOff = Math.abs(offsetHours - Math.round(offsetHours)) * 3600;
        expect(secondsOff <= 2.001 && Math.abs(offsetHours) < 14.01, `${captured.routine}: ^rINDEX ${captured.indexEntry?.timestamp} vs compiledAt ${result.header.compiledAt}`).toBe(true);
        expect(result.header.compiledAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
        expect(result.header.contentValue).toMatch(/^[0-9A-F]{8}$/);
      });
    }
  }

  it("a one-segment routine: ZZ46ObjFixture.Sample.1 has one zstd segment of header length 308 - 24", () => {
    const result = decodedOf(storedOf(SINGLE));
    expect(result.header.segmentCount).toBe(1);
    expect(result.segments).toHaveLength(1);
    expect(result.segments[0]).toMatchObject({ index: 0, compression: "zstd", uncompressedLength: 284, dataOffset: 28 });
    expect(result.payload.length).toBe((SINGLE.indexEntry?.size ?? 0) - 24);
    expect(result.payload.length).toBe(284);
  });

  it("ZZ46ObjFixture.Sample.1: the compile time is the little-endian value in the captured header (bytes 25 99 35 6B), and ^rINDEX says the same instant", () => {
    const result = decodedOf(storedOf(SINGLE));

    // Captured with the command in this file's header; the `^rINDEX` timestamp is the capturing container's local time (UTC).
    expect(storedOf(SINGLE).subarray(4, 8).toString("hex")).toBe("2599356b");
    expect(result.header.compiledAtRaw).toBe(1798674725);
    expect(result.header.compiledAt).toBe("2026-12-30T23:52:05Z");
    expect(SINGLE.indexEntry?.timestamp).toBe("2026-12-30 23:52:05");
    expect(result.header.contentValue).toBe("9FC2C96C");
  });

  it("ZZ46ObjFixture.Large.1: 3 zstd segments of 65,536, 65,536 and 63,308 bytes, crossing the segment size", () => {
    expect(LARGE.subnodes.map((sub) => sub.name)).toEqual(["INT"]);
    const result = decodedOf(storedOf(LARGE));
    expect(result.header.segmentCount).toBe(3);
    expect(result.segments.map((segment) => segment.compression)).toEqual(["zstd", "zstd", "zstd"]);
    expect(result.segments.map((segment) => segment.uncompressedLength)).toEqual([65536, 65536, 63308]);
    expect(result.header.uncompressedLength).toBe(65536 * 2 + 63308);
    expect(LARGE.storedLength).toBe(157306);
    expect(LARGE.indexEntry?.size).toBe(65536 * 2 + 63308 + 16 + 8 * 3);
  });

  it("ZZ46ObjFixture.Raw.1: the second segment is stored raw (storage method 0), 8,180 bytes", () => {
    const result = decodedOf(storedOf(RAW));
    expect(result.segments).toHaveLength(2);
    expect(result.segments[0]).toMatchObject({ compression: "zstd", uncompressedLength: 65536 });
    expect(result.segments[1]).toMatchObject({ compression: "none", storedLength: 8180, uncompressedLength: 8180 });
  });

  it("the third code routine of a class with an mvbasic method (.2) decodes with the others", () => {
    const names = fixture("mvbasic").routines.map((entry) => entry.routine);
    expect(names).toEqual(["ZZ46ObjFixture.Mv.0", "ZZ46ObjFixture.Mv.1", "ZZ46ObjFixture.Mv.2"]);
    expect(decodedOf(storedOf(routine("mvbasic", "ZZ46ObjFixture.Mv.2"))).segments).toHaveLength(1);
  });

  it("the disposable user class: .1 carries the marker its Greet method returns", () => {
    const entry = routine("user-pair", "ZZ46ObjFixture.Sample.1");
    const text = Buffer.from(decodedOf(storedOf(entry)).payload).toString("latin1");
    expect(text).toContain("ZZ46-OBJ-FIXTURE-MARKER");
    const method = routine("user-pair", "ZZ46ObjFixture.Sample.0");
    expect(Buffer.from(decodedOf(storedOf(method)).payload).toString("latin1")).not.toContain("ZZ46-OBJ-FIXTURE-MARKER");
  });

  it("a deployed class decodes like any other: .1 carries the literal its Name method returns", () => {
    const text = Buffer.from(decodedOf(storedOf(routine("deployed", "ZZ46ObjFixture.Deployed.1"))).payload).toString("latin1");
    expect(text).toContain("ZZ46-OBJ-FIXTURE-DEPLOYED");
  });

  it("returns the unknown bytes by offset, never named", () => {
    const result = decodedOf(storedOf(LARGE));
    expect(result.header.unknown).toHaveLength(1);
    expect(result.header.unknown[0]).toMatchObject({ offset: 8, length: 2 });
    expect(result.header.unknown[0]?.hex).toMatch(/^[0-9A-F]{4}$/);
    expect(result.segments.map((segment) => segment.unknown[0]?.offset)).toEqual([18, 26, 34]);
    for (const segment of result.segments) {
      expect(segment.unknown[0]?.length).toBe(2);
      expect(segment.unknown).toHaveLength(1);
    }
    expect(OBJECT_CODE_SIGNATURE).toBe("0A090001");
  });

  it("a non-zero gap between directory entries is reported as another unknown, and the value still decodes", () => {
    const bytes = storedOf(LARGE);
    expect(bytes[24]).toBe(0);
    bytes[24] = 0x7f;
    const result = decodedOf(bytes);
    expect(result.segments[0]?.unknown.map((entry) => `${entry.offset}:${entry.length}:${entry.hex}`)).toEqual([
      expect.stringMatching(/^18:2:/),
      "24:2:7F00",
    ]);
    expect(result.segments[1]?.unknown).toHaveLength(1);
  });
});

describe("a raw segment of exactly 65,536 bytes: its 16-bit stored length is 0 (DW-800, probe P13)", () => {
  /**
   * `ZZ46ObjFixture.Raw.1` with its first segment (65,536 bytes) stored raw instead of compressed, the way IRIS stores a segment
   * that does not shrink: method 0, stored length 0, then the 65,536 bytes. Header, directory and last record are the captured
   * bytes; the segment's bytes are its captured frame, decompressed here. The live gate reads the shape IRIS itself writes.
   */
  function rawMaximum(): { bytes: Buffer; first: Buffer; last: Buffer } {
    const stored = storedOf(RAW);
    const first = zstdDecompressSync(stored.subarray(36, 36 + stored.readUInt16LE(34)));
    const lastRecord = stored.subarray(stored.length - 8184);
    expect([first.length, lastRecord.readUInt16LE(0), lastRecord.readUInt16LE(2)]).toEqual([65536, 0, 8180]);
    return { bytes: Buffer.concat([stored.subarray(0, 32), Buffer.alloc(4), first, lastRecord]), first, last: lastRecord.subarray(4) };
  }

  it("decodes to the 65,536 bytes it holds followed by the next segment, and reports the bytes held as its stored length", () => {
    const { bytes, first, last } = rawMaximum();

    const result = decodedOf(bytes);

    expect(Buffer.from(result.payload).equals(Buffer.concat([first, last]))).toBe(true);
    expect(result.segments).toHaveLength(2);
    expect(result.segments[0]).toMatchObject({ compression: "none", uncompressedLength: 65536, storedLength: 65536, dataOffset: 36 });
    expect(result.segments[1]).toMatchObject({ compression: "none", uncompressedLength: 8180, storedLength: 8180, dataOffset: 36 + 65536 + 4 });
  });

  it("cut short, it does not decode: inside the raw segment, and one byte before the end", () => {
    const { bytes } = rawMaximum();

    expect(undecodable(bytes.subarray(0, 36 + 65535))).toMatch(/segment 0 stores 65536 bytes from byte 36, past the 65571 bytes stored/);
    expect(undecodable(bytes.subarray(0, bytes.length - 1))).toMatch(/segment 1 stores 8180 bytes from byte 65576, past the 73755 bytes stored/);
  });

  it("no other record reads a stored length of 0 as 65,536: another directory length, another stored length, another method", () => {
    const shorter = rawMaximum().bytes;
    shorter.writeUInt32LE(65535, 20);
    expect(undecodable(shorter)).toMatch(/segment 0 is stored raw with 0 bytes but its directory length is 65535/);

    const stated = rawMaximum().bytes;
    stated.writeUInt16LE(1, 34);
    expect(undecodable(stated)).toMatch(/segment 0 is stored raw with 1 bytes but its directory length is 65536/);

    const compressed = rawMaximum().bytes;
    compressed.writeUInt16LE(1, 32);
    expect(undecodable(compressed)).toMatch(/segment 0's Zstandard frame \(0 bytes from byte 36\) (did not decompress|produced 0 bytes)/);
  });
});

describe("derived corruption: decoded false with a reason, never a throw (AC 46.2.5, AD-35)", () => {
  /** Offsets in a one-segment value: the directory length at 20, the record at 24 (method), 26 (stored length), data at 28. */
  it("a changed signature", () => {
    const bytes = storedOf(SINGLE);
    bytes[10] = 0x0b;
    expect(undecodable(bytes)).toMatch(/bytes 10-13 are 0B090001, expected the signature 0A090001/);
  });

  it("a segment count of 0 and of 65", () => {
    const zero = storedOf(SINGLE);
    zero.writeUInt32LE(0, 14);
    expect(undecodable(zero)).toMatch(/bytes 14-17 give 0 segments, outside 1 to 64/);
    const many = storedOf(SINGLE);
    many.writeUInt32LE(SEGMENT_COUNT_MAX + 1, 14);
    expect(undecodable(many)).toMatch(/bytes 14-17 give 65 segments, outside 1 to 64/);
  });

  it("a segment count whose directory runs past the stored bytes", () => {
    const bytes = storedOf(SINGLE).subarray(0, 40);
    bytes.writeUInt32LE(64, 14);
    expect(undecodable(bytes)).toMatch(/directory of 64 segments ends at byte 528, past the 40 bytes stored/);
  });

  it("a segment length of 65,537 and of 0", () => {
    const big = storedOf(SINGLE);
    big.writeUInt32LE(SEGMENT_BYTES_MAX + 1, 20);
    expect(undecodable(big)).toMatch(/segment 0 declares 65537 uncompressed bytes \(bytes 20-23\), outside 1 to 65536/);
    const none = storedOf(SINGLE);
    none.writeUInt32LE(0, 20);
    expect(undecodable(none)).toMatch(/segment 0 declares 0 uncompressed bytes/);
  });

  it("a record length past the end", () => {
    const bytes = storedOf(SINGLE);
    bytes.writeUInt16LE(bytes.readUInt16LE(26) + 1, 26);
    expect(undecodable(bytes)).toMatch(new RegExp(`segment 0 stores \\d+ bytes from byte 28, past the ${SINGLE.storedLength} bytes stored`));
  });

  it("a record header that runs past the end", () => {
    const bytes = storedOf(SINGLE).subarray(0, 26);
    expect(undecodable(bytes)).toMatch(/segment 0's record header at byte 24 runs past the 26 bytes stored/);
  });

  it("storage method 2", () => {
    const bytes = storedOf(SINGLE);
    bytes.writeUInt16LE(2, 24);
    expect(undecodable(bytes)).toMatch(/segment 0 has storage method 2 \(bytes 24-25\), expected 0 or 1/);
  });

  it("a raw segment whose directory length differs from its stored length", () => {
    const bytes = storedOf(RAW);
    // The second directory entry (n = 2) starts at 18 + 8 = 26; its length is at 28.
    expect(bytes.readUInt32LE(28)).toBe(8180);
    bytes.writeUInt32LE(8181, 28);
    expect(undecodable(bytes)).toMatch(/segment 1 is stored raw with 8180 bytes but its directory length is 8181/);
  });

  it("a frame whose directory length is one more than the bytes it produces (the exact-length check)", () => {
    const bytes = storedOf(SINGLE);
    const length = bytes.readUInt32LE(20);
    bytes.writeUInt32LE(length + 1, 20);
    expect(undecodable(bytes)).toMatch(new RegExp(`produced ${length} bytes, the directory says ${length + 1}`));
  });

  it("a frame whose directory length is below the bytes it produces (the output bound)", () => {
    const bytes = storedOf(SINGLE);
    bytes.writeUInt32LE(bytes.readUInt32LE(20) - 1, 20);
    expect(undecodable(bytes)).toMatch(/segment 0's Zstandard frame \(\d+ bytes from byte 28\) did not decompress/);
  });

  it("a frame truncated by one byte", () => {
    const bytes = storedOf(SINGLE);
    const storedLength = bytes.readUInt16LE(26);
    const truncated = Buffer.from(bytes.subarray(0, bytes.length - 1));
    truncated.writeUInt16LE(storedLength - 1, 26);
    // Node before 26.8 returns the partial output without an error (probe P8): the exact-length check says so; later Nodes throw.
    expect(undecodable(truncated)).toMatch(/segment 0's Zstandard frame \(\d+ bytes from byte 28\) (did not decompress|produced)/);
  });

  it("a frame whose first byte is flipped", () => {
    const bytes = storedOf(SINGLE);
    bytes[28] = (bytes[28] ?? 0) ^ 0xff;
    expect(undecodable(bytes)).toMatch(/segment 0's Zstandard frame \(\d+ bytes from byte 28\) did not decompress/);
  });

  it("bytes between the end of a frame and the end of its record", () => {
    const stored = storedOf(SINGLE);
    const frame = stored.readUInt16LE(26);
    const bytes = Buffer.concat([stored, Buffer.from("excess")]);
    bytes.writeUInt16LE(frame + 6, 26);
    expect(undecodable(bytes)).toBe(`segment 0's Zstandard frame ends after ${frame} of the ${frame + 6} bytes stored from byte 28`);
  });

  it("one trailing byte", () => {
    const bytes = Buffer.concat([storedOf(SINGLE), Buffer.from([0])]);
    expect(undecodable(bytes)).toMatch(new RegExp(`1 bytes follow the last segment, which ends at byte ${SINGLE.storedLength} of ${SINGLE.storedLength + 1}`));
  });

  it("an 8-byte value, an empty value and a value one byte short of the header", () => {
    expect(undecodable(storedOf(SINGLE).subarray(0, 8))).toMatch(/the stored value is 8 bytes, shorter than the 18-byte header/);
    expect(undecodable(new Uint8Array(0))).toMatch(/the stored value is 0 bytes/);
    expect(undecodable(storedOf(SINGLE).subarray(0, 17))).toMatch(/the stored value is 17 bytes/);
  });

  it("a subarray view of a larger buffer decodes the same as a standalone copy", () => {
    const stored = storedOf(SINGLE);
    const padded = Buffer.concat([Buffer.from([1, 2, 3]), stored, Buffer.from([4, 5])]);
    const view = padded.subarray(3, 3 + stored.length);
    const fromView = decodedOf(view);
    const fromCopy = decodedOf(stored);
    expect(Buffer.from(fromView.payload).equals(Buffer.from(fromCopy.payload))).toBe(true);
    expect(fromView.header).toEqual(fromCopy.header);
  });
});

describe("the capture script creates and deletes only authored code (DW-799)", () => {
  /** The script is plain JavaScript outside this package's `src`: loaded at run time, as the live gate loads the throwaway harness. */
  const SCRIPT_URL = pathToFileURL(path.resolve(HERE, "..", "..", "scripts", "capture-robj-fixtures.mjs")).href;
  interface CaptureScript {
    FIXTURES: Array<{ id: string; name: string }>;
    buildSessionScript(fixtures: Array<{ id: string; name: string }>): string;
    parseCapture(
      output: string,
      fixtures: Array<{ id: string; name: string }>,
    ): { zv: string; namespace: string; fixtures: Array<{ id: string; routines: Array<{ routine: string; storedLength: number }> }> };
  }

  it("its fixture list is the committed capture's list, and every name is a ZZ46Obj name", async () => {
    const script = (await import(SCRIPT_URL)) as CaptureScript;

    expect(script.FIXTURES).toEqual(FILE.fixtures.map((entry) => ({ id: entry.id, name: entry.name })));
    for (const entry of script.FIXTURES) expect(entry.name).toMatch(/^ZZ46Obj[A-Za-z0-9.]*$/);
  });

  it("refuses to build a session for a system name, because the session deletes what it creates", async () => {
    const script = (await import(SCRIPT_URL)) as CaptureScript;

    expect(() => script.buildSessionScript([{ id: "system", name: "%Library.String" }])).toThrow(/not an authored ZZ46Obj name/);
    expect(() => script.buildSessionScript([{ id: "system", name: "EnsUtil" }])).toThrow(/not an authored ZZ46Obj name/);
    const built = script.buildSessionScript(script.FIXTURES);
    const deletes = [...built.matchAll(/Delete\("([^"]*)"/g)];
    expect(deletes.length, "the session deletes each fixture before creating it and after reading it").toBe(2 * script.FIXTURES.length);
    for (const deleted of deletes) expect(deleted[1], "every Delete names an authored class or routine").toMatch(/^ZZ46Obj/);
  });

  describe("parseCapture refuses a capture that did not save, compile or clean up", () => {
    const FIXTURE = { id: "rtn", name: "ZZ46ObjFixtureRtn" };
    const rows = (overrides: Record<string, string> = {}): string =>
      [
        "@@ZZ46|ZV|IRIS for UnitTest|HSCUSTOM",
        overrides.save ?? "@@ZZ46|SAVE|ZZ46ObjFixtureRtn|1",
        overrides.compile ?? "@@ZZ46|COMPILE|ZZ46ObjFixtureRtn|1",
        "@@ZZ46|FIXTURE|rtn|ZZ46ObjFixtureRtn|0|routine",
        "@@ZZ46|ROUTINE|rtn|ZZ46ObjFixtureRtn",
        "@@ZZ46|STORED|rtn|ZZ46ObjFixtureRtn|3|AAEC",
        "@@ZZ46|INDEX|rtn|ZZ46ObjFixtureRtn|1|2026-01-01 00:00:00|3",
        "@@ZZ46|DEST|rtn|ZZ46ObjFixtureRtn|^/db/HSCUSTOM/",
        overrides.left ?? "@@ZZ46|LEFT|ZZ46ObjFixtureRtn|0|0|0",
      ]
        .filter((line) => line !== "")
        .join("\n");

    it("accepts a clean capture and returns its routine", async () => {
      const script = (await import(SCRIPT_URL)) as CaptureScript;
      const parsed = script.parseCapture(rows(), [FIXTURE]);

      expect(parsed.namespace).toBe("HSCUSTOM");
      expect(parsed.fixtures[0]?.routines.map((entry) => [entry.routine, entry.storedLength])).toEqual([["ZZ46ObjFixtureRtn", 3]]);
    });

    it.each([
      ["a save that returned 0", { save: "@@ZZ46|SAVE|ZZ46ObjFixtureRtn|0" }, /save did not return 1/],
      ["a compile that returned 0", { compile: "@@ZZ46|COMPILE|ZZ46ObjFixtureRtn|0" }, /compile did not return 1/],
      ["a leftover after the delete", { left: "@@ZZ46|LEFT|ZZ46ObjFixtureRtn|0|1|0" }, /still present after the capture/],
      ["a missing leftover row", { left: "" }, /still present after the capture \(LEFT missing\)/],
    ])("throws by name for %s", async (_label, overrides, message) => {
      const script = (await import(SCRIPT_URL)) as CaptureScript;

      expect(() => script.parseCapture(rows(overrides), [FIXTURE])).toThrow(message);
    });

    it.each([
      ["a class that was not deployed", "@@ZZ46|DEPLOY|ZZ46ObjFixture.Deployed|1|0"],
      ["a missing deploy row", ""],
    ])("throws by name for %s", async (_label, deploy) => {
      const script = (await import(SCRIPT_URL)) as CaptureScript;
      const output = ["@@ZZ46|ZV|IRIS for UnitTest|HSCUSTOM", "@@ZZ46|SAVE|ZZ46ObjFixture.Deployed|1", "@@ZZ46|COMPILE|ZZ46ObjFixture.Deployed|1", deploy].join("\n");

      expect(() => script.parseCapture(output, [{ id: "deployed", name: "ZZ46ObjFixture.Deployed" }])).toThrow(/ZZ46ObjFixture\.Deployed: the class was not deployed/);
    });

    it("throws on a carriage return", async () => {
      const script = (await import(SCRIPT_URL)) as CaptureScript;

      expect(() => script.parseCapture(`${rows()}\r`, [FIXTURE])).toThrow(/carriage return/);
    });
  });
});

describe("the decoder module is inert (AC 46.2.6, AD-35)", () => {
  const source = readFileSync(path.join(HERE, "..", "tools", "objcode-decoder.ts"), "utf8");

  it("imports only node:zlib", () => {
    const imports = [...source.matchAll(/^import\s+(?:type\s+)?[^;]*?from\s+"([^"]+)";/gm)].map((match) => match[1]);
    expect(imports).toEqual(["node:zlib"]);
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
