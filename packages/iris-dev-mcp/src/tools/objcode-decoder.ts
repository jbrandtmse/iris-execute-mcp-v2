/**
 * Decoder for the stored object code of a routine (the value of a `^rOBJ(<routine>)` node).
 *
 * InterSystems does not document this format. The layout below was observed on IRIS 2026.2 Build 221U (see
 * {@link OBSERVED_IRIS_VERSION}) and may differ on another version; every structural claim is inference, and bytes whose
 * meaning is not known are returned as `unknown` entries and never named.
 *
 * Observed layout (offsets are 0-based):
 * - bytes 0-3: content value; 4-7: compile time, little-endian Unix seconds; 8-9: unknown;
 *   10-13: the signature `0A 09 00 01`; 14-17: the segment count `n`, little-endian.
 * - the segment directory: entry `k` starts at `18 + 8k` with 2 unknown bytes, then the segment's uncompressed length (a
 *   little-endian u32); 2 bytes (`00 00`) separate consecutive entries.
 * - the segment records start at `16 + 8n`: per segment a little-endian u16 storage method (1 = one Zstandard frame, 0 =
 *   stored raw), a u16 stored length, then that many bytes of data. The last record ends at the value's last byte.
 * - a raw segment of exactly 65,536 bytes does not fit the u16 stored length, which wraps to 0: method 0 with a stored length
 *   of 0 and a directory length of 65,536 holds 65,536 bytes. No other record reads a stored length of 0 that way.
 *
 * The decoder is bounded (AD-35): every length read from the data is checked against the bytes present and a fixed ceiling
 * before it is used, and each frame is decompressed with `maxOutputLength` equal to its directory length, must produce
 * exactly that many bytes and must fill its record. Lengths are all it checks: the frames carry no checksum. It is inert: it
 * only reads bytes, and nothing it reads is executed, evaluated, compiled or loaded. It never throws: any failed check
 * returns `decoded: false` and a one-line reason naming the check and the bytes involved, and the caller shows the stored
 * bytes instead.
 */

import { zstdDecompressSync } from "node:zlib";

/** The IRIS version the layout was observed on. */
export const OBSERVED_IRIS_VERSION = "2026.2 Build 221U";

/** The most segments a value may declare. */
export const SEGMENT_COUNT_MAX = 64;

/** The most uncompressed bytes one segment may declare. A raw segment of this length has a stored length of 0 (the u16 wraps). */
export const SEGMENT_BYTES_MAX = 65536;

/** The signature bytes 10-13 carry, as uppercase hex. */
export const OBJECT_CODE_SIGNATURE = "0A090001";

/** Bytes before the segment directory. */
const HEADER_BYTES = 18;

/** Bytes of one directory entry (2 unknown, 4 length), and of the gap between entries. */
const ENTRY_BYTES = 6;
const GAP_BYTES = 2;

/** Bytes of a segment record's own header (method and stored length). */
const RECORD_HEADER_BYTES = 4;

/** A byte range whose meaning is not known. */
export interface ObjectCodeUnknown {
  offset: number;
  length: number;
  hex: string;
}

/** The decoded header of a stored value. */
export interface ObjectCodeHeader {
  /** Bytes 0-3, as uppercase hex. */
  contentValue: string;
  /** Bytes 4-7 as an ISO 8601 UTC time (second precision). */
  compiledAt: string;
  /** Bytes 4-7 as the unsigned integer read. */
  compiledAtRaw: number;
  segmentCount: number;
  /** The sum of the segments' uncompressed lengths. */
  uncompressedLength: number;
  unknown: ObjectCodeUnknown[];
}

/** One decoded segment. */
export interface ObjectCodeSegment {
  index: number;
  compression: "zstd" | "none";
  uncompressedLength: number;
  /** The bytes of data the segment holds in the stored value (65,536 where the record's u16 wrapped to 0). */
  storedLength: number;
  /** The offset in the stored value at which the segment's data starts. */
  dataOffset: number;
  unknown: ObjectCodeUnknown[];
}

/** The result of {@link decodeObjectCode}. */
export type ObjectCodeDecode =
  | { decoded: true; header: ObjectCodeHeader; segments: ObjectCodeSegment[]; payload: Uint8Array }
  | { decoded: false; reason: string };

/** Uppercase hex of `bytes`. */
export function hex(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("hex").toUpperCase();
}

/** A failed decode with its reason. */
function fail(reason: string): ObjectCodeDecode {
  return { decoded: false, reason };
}

/** The `unknown` entry for `stored[offset, offset + length)`. */
function unknownRange(stored: Uint8Array, offset: number, length: number): ObjectCodeUnknown {
  return { offset, length, hex: hex(stored.subarray(offset, offset + length)) };
}

/**
 * Decode the stored value of one routine. Returns the header, the segments and the decompressed payload, or
 * `decoded: false` and the reason. Never throws.
 */
export function decodeObjectCode(stored: Uint8Array): ObjectCodeDecode {
  try {
    return decode(stored);
  } catch (error: unknown) {
    // Unreachable by construction (every check below is explicit); kept so that the contract holds on any runtime surprise.
    return fail(`unexpected failure while decoding (${error instanceof Error ? error.message : String(error)})`);
  }
}

function decode(stored: Uint8Array): ObjectCodeDecode {
  const total = stored.length;
  if (total < HEADER_BYTES) {
    return fail(`the stored value is ${total} bytes, shorter than the ${HEADER_BYTES}-byte header`);
  }
  const view = new DataView(stored.buffer, stored.byteOffset, stored.byteLength);

  const signature = hex(stored.subarray(10, 14));
  if (signature !== OBJECT_CODE_SIGNATURE) {
    return fail(`bytes 10-13 are ${signature}, expected the signature ${OBJECT_CODE_SIGNATURE}`);
  }

  const segmentCount = view.getUint32(14, true);
  if (segmentCount < 1 || segmentCount > SEGMENT_COUNT_MAX) {
    return fail(`bytes 14-17 give ${segmentCount} segments, outside 1 to ${SEGMENT_COUNT_MAX}`);
  }

  const recordsStart = HEADER_BYTES - GAP_BYTES + (ENTRY_BYTES + GAP_BYTES) * segmentCount;
  if (recordsStart > total) {
    return fail(`the directory of ${segmentCount} segments ends at byte ${recordsStart}, past the ${total} bytes stored`);
  }

  // The directory: every length is checked against the ceiling before anything is allocated from it.
  const directory: { length: number; unknown: ObjectCodeUnknown[] }[] = [];
  for (let k = 0; k < segmentCount; k += 1) {
    const entry = HEADER_BYTES + (ENTRY_BYTES + GAP_BYTES) * k;
    const length = view.getUint32(entry + 2, true);
    if (length < 1 || length > SEGMENT_BYTES_MAX) {
      return fail(`segment ${k} declares ${length} uncompressed bytes (bytes ${entry + 2}-${entry + 5}), outside 1 to ${SEGMENT_BYTES_MAX}`);
    }
    const unknown = [unknownRange(stored, entry, 2)];
    if (k < segmentCount - 1) {
      const gap = unknownRange(stored, entry + ENTRY_BYTES, GAP_BYTES);
      if (gap.hex !== "0000") unknown.push(gap);
    }
    directory.push({ length, unknown });
  }

  // The records: each is checked against the bytes present before its data is read.
  const segments: ObjectCodeSegment[] = [];
  const parts: Uint8Array[] = [];
  let position = recordsStart;
  for (let k = 0; k < segmentCount; k += 1) {
    const entry = directory[k];
    if (!entry) return fail(`segment ${k} has no directory entry`);
    if (position + RECORD_HEADER_BYTES > total) {
      return fail(`segment ${k}'s record header at byte ${position} runs past the ${total} bytes stored`);
    }
    const method = view.getUint16(position, true);
    const storedField = view.getUint16(position + 2, true);
    const wrapped = method === 0 && storedField === 0 && entry.length === SEGMENT_BYTES_MAX;
    const storedLength = wrapped ? SEGMENT_BYTES_MAX : storedField;
    const dataOffset = position + RECORD_HEADER_BYTES;
    if (dataOffset + storedLength > total) {
      return fail(`segment ${k} stores ${storedLength} bytes from byte ${dataOffset}, past the ${total} bytes stored`);
    }
    const data = stored.subarray(dataOffset, dataOffset + storedLength);

    let part: Uint8Array;
    let compression: "zstd" | "none";
    if (method === 0) {
      if (storedLength !== entry.length) {
        return fail(`segment ${k} is stored raw with ${storedLength} bytes but its directory length is ${entry.length}`);
      }
      part = data;
      compression = "none";
    } else if (method === 1) {
      let out: Uint8Array;
      let consumed: number;
      try {
        // With `info`, Node returns the engine beside the output; the installed types do not declare that return shape.
        const result = zstdDecompressSync(data, { maxOutputLength: entry.length, info: true }) as unknown as {
          buffer: Uint8Array;
          engine: { bytesWritten: number };
        };
        out = result.buffer;
        consumed = result.engine.bytesWritten;
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return fail(`segment ${k}'s Zstandard frame (${storedLength} bytes from byte ${dataOffset}) did not decompress: ${message}`);
      }
      if (out.length !== entry.length) {
        return fail(`segment ${k}'s Zstandard frame (${storedLength} bytes from byte ${dataOffset}) produced ${out.length} bytes, the directory says ${entry.length}`);
      }
      if (consumed !== storedLength) {
        return fail(`segment ${k}'s Zstandard frame ends after ${consumed} of the ${storedLength} bytes stored from byte ${dataOffset}`);
      }
      part = out;
      compression = "zstd";
    } else {
      return fail(`segment ${k} has storage method ${method} (bytes ${position}-${position + 1}), expected 0 or 1`);
    }

    parts.push(part);
    segments.push({
      index: k,
      compression,
      uncompressedLength: entry.length,
      storedLength,
      dataOffset,
      unknown: entry.unknown,
    });
    position = dataOffset + storedLength;
  }

  if (position !== total) {
    return fail(`${total - position} bytes follow the last segment, which ends at byte ${position} of ${total}`);
  }

  const payload = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    payload.set(part, at);
    at += part.length;
  }

  const compiledAtRaw = view.getUint32(4, true);
  const header: ObjectCodeHeader = {
    contentValue: hex(stored.subarray(0, 4)),
    compiledAt: new Date(compiledAtRaw * 1000).toISOString().replace(/\.\d{3}Z$/, "Z"),
    compiledAtRaw,
    segmentCount,
    uncompressedLength: payload.length,
    unknown: [unknownRange(stored, 8, 2)],
  };
  return { decoded: true, header, segments, payload };
}
