/**
 * Method table, string table and method blocks of decompressed object code (see `objcode-decoder.ts` for the stored value).
 *
 * InterSystems does not document this layout. It was observed on IRIS 2026.2 Build 221U and may differ on another version;
 * every structural claim is inference. All offsets are 0-based in a routine's decompressed payload, all integers are
 * little-endian, "u16" is two bytes, and a payload is the concatenation of its segments.
 *
 * Descriptor (`<class>.0`):
 * - bytes 16-18 are `C3 97 06`; no code routine has them. Byte 19 is the number `k` of code routines (`.1` to `.k`).
 * - `base` is the u16 at 14 and `w(i)` the u16 at `base + 2i`.
 * - the method table starts at `32 + 8k + 4 w(4) + 2 w(10)`. When bit 1 of byte 24 is set, a segment map comes first there:
 *   a zero byte, a count, then that many pairs (segment index, code routine number).
 * - `w(5)` instance-method entries, then `w(6)` class-method entries, all below `base`: a length byte (0 when a u16 length of
 *   256 or more follows), the name, a kind byte, a u16 value, and a u16 number whose top bit marks a private method. The
 *   name is Latin-1; a name with a character outside Latin-1 is a zero byte and then UTF-16LE.
 * - `w(8)` property-method entries of 10 bytes at `base + 2 (26 + the sum of bytes 26-31)`: two u16 string pointers
 *   (property name and suffix; the method name is both joined), the joined length in characters, a kind byte, a u16 value
 *   and a u16 number. The pointers are those of layout A below: 0x8000 and up is `base + v - 65536`, a length byte and
 *   Latin-1 bytes; a smaller one is `m0 + v`, a wide string. `w(0)` was 0 on every descriptor seen, so `m0` is `base + 2`.
 * - a kind of 1 to 126 makes the value a code offset: the kind is the code routine number, or, with a segment map, the
 *   1-based index of a map pair and the value an offset in that segment. Kinds 0 and 127 and above give no code offset.
 *
 * Block start: `E0`, a flag byte using only bits `0x36`, then the argument count; or `E1`, `E2`, `E3` for 1, 2, 3 arguments.
 *
 * Code routine, layout A (the u16 at 14, `base`, is not 0):
 * - `n = w(0)` string pointers `w(1..n)`; at `m0 = base + 2 (n + 1)` a word count `m`, then `m` words of wide strings (u16
 *   length, UTF-16LE); then the u16 pool size `z`, the u16 line count and that many u16 line offsets.
 * - code runs from 16 to `16 + the last line offset`, inclusive, and that byte is `B8`.
 * - the pool is `[base - z, base)`, after the code: strings of a length byte and Latin-1 bytes, ending exactly at `base`.
 * - a string pointer of 0x8000 and up is `base + v - 65536` (a pool string); a smaller one is `m0 + v` (a wide string).
 *
 * Code routine, layout B (the u16 at 14 is 0: several segments, or a string of 256 characters or more):
 * - byte 126 is the segment count, byte 127 the number `C` of code segments. Code starts at 140 in the first segment and at
 *   offset 1 in the others, and ends at the u16 at 16 of the last code segment, inclusive, with `B8`. Every other code
 *   segment ends with `CF 16 <next segment> 01 00` and zero fill.
 * - `h(i)` is the u16 at `16 + 2i`; for `i` of 4 to 37 it is an offset in the segment named by byte `92 + i - 4` (both 0 =
 *   absent).
 * - the pool starts `h(3)` bytes after the code end and stops at the lowest pointer (6 excepted) past it, crossing segments.
 *   In each segment one zero byte may come before the first string and zero fill follows the last (at most one byte where
 *   the pool stops inside the segment). A length byte of 0 means a u16 length of 256 or more follows.
 * - string pointers: pointer 4 = a count and negative offsets from itself, with wide strings at pointer 5 as in layout A.
 *   Without pointer 4: pointer 14 = a count and offsets, pointer 15 = one segment byte per string (narrow, then wide),
 *   pointer 16 = a count and offsets of the wide strings, which do not overlap.
 *
 * A method's block runs from its offset to the next offset any method entry gives, verified or not, or to the code's end.
 *
 * The module is total, inert and bounded (AD-35): it only reads bytes; every offset and count read from a payload is checked
 * against the payload, and against a ceiling, before use; it never throws; a part that fails a check is `decoded: false` with
 * the reason, and a method entry that fails one is returned unverified.
 */

import { OBSERVED_IRIS_VERSION } from "./objcode-decoder.js";

/** The most method-table entries one class may hold. */
const METHOD_ENTRIES_MAX = 16384;

/** The most strings one code routine may hold. */
const STRINGS_MAX = 65536;

/** What every part carries: where the layout was observed. */
const INFERRED_FROM = `IRIS ${OBSERVED_IRIS_VERSION}`;

/** One routine of a response. `payload` and `segmentLengths` are absent when its header did not decode. */
export interface StructureRoutine {
  routine: string;
  payload?: Uint8Array;
  segmentLengths?: number[];
}

/** One method-table entry. */
export interface MethodRow {
  name: string;
  classMethod?: boolean;
  private?: boolean;
  propertyMethod?: boolean;
  codeRoutine: number | null;
  /** The code offset in the payload of the code routine. */
  offset: number | null;
  argumentCount: number | null;
  /** True only when `offset` lands on an observed block start. */
  verified: boolean;
  reason?: string;
  /** The offset of the entry itself in the descriptor's payload. */
  at: number;
}

/** One string of a string table. */
export interface PoolString {
  /** The offset of the length prefix. */
  offset: number;
  wide: boolean;
  text: string;
}

/** The bytes from one method entry point to the next, in payload order. */
export interface MethodBlock {
  methods: string[];
  offset: number;
  length: number;
  /** The `[start, end)` payload ranges of the block; more than one when it continues in another segment. */
  ranges: [number, number][];
}

/** A part of the structure: its content, or the reason it could not be read. */
export type StructurePart<T> =
  | ({ decoded: true; inferredFrom: string } & T)
  | { decoded: false; inferredFrom: string; reason: string };

export interface RoutineStructure {
  routine: string;
  methodTable?: StructurePart<{ entries: MethodRow[] }>;
  strings?: StructurePart<{ items: PoolString[] }>;
  methodBlocks?: StructurePart<{ items: MethodBlock[] }>;
}

/** A failed check. */
class Fail extends Error {}

function check(condition: boolean, reason: string): asserts condition {
  if (!condition) throw new Fail(reason);
}

/** Run one part's parser; a failed check becomes `decoded: false`. */
function part<T extends object>(read: () => T): StructurePart<T> {
  try {
    return { decoded: true, inferredFrom: INFERRED_FROM, ...read() };
  } catch (error: unknown) {
    // Anything but a failed check is unreachable by construction; reported so that the never-throws contract holds.
    const reason = error instanceof Fail ? error.message : `unexpected failure (${error instanceof Error ? error.message : String(error)})`;
    return { decoded: false, inferredFrom: INFERRED_FROM, reason };
  }
}

/** Checked reads of one payload. */
class Reader {
  private readonly view: DataView;

  constructor(readonly bytes: Uint8Array) {
    this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }

  get length(): number {
    return this.bytes.length;
  }

  u8(at: number): number {
    const value = this.bytes[at];
    check(value !== undefined, `offset ${at} is past the ${this.length} bytes of the payload`);
    return value;
  }

  u16(at: number): number {
    check(at >= 0 && at + 2 <= this.length, `the 2 bytes at offset ${at} run past the ${this.length} bytes of the payload`);
    return this.view.getUint16(at, true);
  }

  latin1(at: number, length: number): string {
    check(at >= 0 && at + length <= this.length, `the ${length} bytes at offset ${at} run past the payload`);
    return Buffer.from(this.bytes.buffer, this.bytes.byteOffset + at, length).toString("latin1");
  }

  utf16(at: number, characters: number): string {
    check(at >= 0 && at + 2 * characters <= this.length, `the ${characters} wide characters at offset ${at} run past the payload`);
    return Buffer.from(this.bytes.buffer, this.bytes.byteOffset + at, 2 * characters).toString("utf16le");
  }
}

/** A payload offset as a dump's line label shows it. */
export const hex4 = (value: number): string => value.toString(16).toUpperCase().padStart(4, "0");

// -- Descriptor -----------------------------------------------------

/** One raw entry of either table. */
interface Entry {
  name: string;
  at: number;
  kind: number;
  value: number;
  number: number;
  table: "instance" | "class" | "property";
}

interface Descriptor {
  map: { segment: number; routine: number }[] | undefined;
  entries: Entry[];
}

const DESCRIPTOR_MARKER = [0xc3, 0x97, 0x06];

/** The name of a method entry: Latin-1 bytes, or, after a zero byte (a character outside Latin-1), UTF-16LE. */
function methodName(r: Reader, at: number, length: number): string {
  if (r.u8(at) !== 0) return r.latin1(at, length);
  check(length >= 3 && length % 2 === 1, `the ${length} bytes of the wide name at offset ${at} do not hold whole characters`);
  return r.utf16(at + 1, (length - 1) / 2);
}

const hasMarker = (payload: Uint8Array): boolean => DESCRIPTOR_MARKER.every((byte, i) => payload[16 + i] === byte);

/** `present` is the number of code routines of the class in the response; 0 when none is. */
function readDescriptor(payload: Uint8Array, present: number): Descriptor {
  const r = new Reader(payload);
  check(r.length >= 32, `the payload is ${r.length} bytes, shorter than a descriptor's 32`);
  check(hasMarker(payload), "bytes 16-18 are not the descriptor marker C39706");
  const base = r.u16(14);
  check(base >= 32 && base <= r.length, `the u16 at 14 gives ${base}, outside 32 to ${r.length}`);
  const k = r.u8(19);
  check(present === 0 || k === present, `byte 19 gives ${k} code routines, ${present} are present`);
  const w = (i: number): number => r.u16(base + 2 * i);

  const instance = w(5);
  const classes = w(6);
  const properties = w(8);
  const total = instance + classes + properties;
  check(total <= METHOD_ENTRIES_MAX, `the tables declare ${total} entries, past the ${METHOD_ENTRIES_MAX} allowed`);

  let q = 32 + 8 * k + 4 * w(4) + 2 * w(10);
  check(q <= base, `the method table would start at ${q}, past the ${base} bytes below the u16 at 14`);
  let map: Descriptor["map"];
  if (r.u8(24) & 2) {
    check(r.u8(q) === 0, `the segment map at offset ${q} does not start with a zero byte`);
    const count = r.u8(q + 1);
    q += 2;
    check(q + 2 * count <= base, `the segment map of ${count} pairs runs past offset ${base}`);
    map = [];
    for (let i = 0; i < count; i += 1, q += 2) map.push({ segment: r.u8(q), routine: r.u8(q + 1) });
  }

  const entries: Entry[] = [];
  for (let i = 0; i < instance + classes; i += 1) {
    check(q < base, `method entry ${i} starts at offset ${q}, past the table's end ${base}`);
    const long = r.u8(q) === 0;
    const length = long ? r.u16(q + 1) : r.u8(q);
    const from = q + (long ? 3 : 1);
    const end = from + length;
    check(length >= (long ? 256 : 1) && end + 5 <= base, `method entry ${i} at offset ${q} does not fit before offset ${base}`);
    entries.push({
      name: methodName(r, from, length),
      at: q,
      kind: r.u8(end),
      value: r.u16(end + 1),
      number: r.u16(end + 3),
      table: i < instance ? "instance" : "class",
    });
    q = end + 5;
  }

  let words = 26;
  for (let i = 26; i < 32; i += 1) words += r.u8(i);
  let at = base + 2 * words;
  check(properties === 0 || at + 10 * properties <= r.length, `the ${properties} property-method entries at offset ${at} run past the payload`);
  const m0 = base + 2 * (w(0) + 1);
  const name = (pointer: number): string => {
    if (pointer >= 2 && pointer < 0x8000) return wideAt(r, m0 + pointer, m0 + 2 + 2 * r.u16(m0)).text;
    const from = base + pointer - 65536;
    check(from >= 32, `a property-method name pointer ${pointer} is outside the descriptor`);
    const length = r.u8(from);
    check(from + 1 + length <= base, `the property-method name at offset ${from} runs past offset ${base}`);
    return r.latin1(from + 1, length);
  };
  for (let i = 0; i < properties; i += 1, at += 10) {
    const property = name(r.u16(at));
    const suffix = name(r.u16(at + 2));
    check(property.length + suffix.length === r.u8(at + 4), `the property-method entry at offset ${at} does not give its name's length`);
    entries.push({ name: property + suffix, at, kind: r.u8(at + 5), value: r.u16(at + 6), number: r.u16(at + 8), table: "property" });
  }
  return { map, entries };
}

/** The argument count of the block that starts at `at`, or undefined when no observed block start is there. */
function argumentCountAt(payload: Uint8Array, at: number): number | undefined {
  const first = payload[at];
  if (first === undefined) return undefined;
  if (first >= 0xe1 && first <= 0xe3) return first - 0xe0;
  if (first !== 0xe0) return undefined;
  const flags = payload[at + 1];
  return flags !== undefined && (flags & ~0x36) === 0 ? payload[at + 2] : undefined;
}

/** Resolve one entry against the code routines of the response. */
function methodRow(entry: Entry, map: Descriptor["map"], codes: Map<number, StructureRoutine>): MethodRow {
  const row: MethodRow = {
    name: entry.name,
    ...(entry.table === "property"
      ? { propertyMethod: true }
      : { classMethod: entry.table === "class", ...(entry.number & 0x8000 ? { private: true } : {}) }),
    codeRoutine: null,
    offset: null,
    argumentCount: null,
    verified: false,
    at: entry.at,
  };
  const unverified = (reason: string): MethodRow => ({ ...row, reason });

  if (entry.kind === 0 || entry.kind >= 127) return unverified(`no code offset: entry kind ${entry.kind}, value ${entry.value}`);
  let segment = 0;
  let routine = entry.kind;
  if (map) {
    const pair = map[entry.kind - 1];
    if (!pair) return unverified(`entry kind ${entry.kind} names a segment map pair that is not there`);
    ({ segment, routine } = pair);
  }
  row.codeRoutine = routine;
  const code = codes.get(routine);
  if (!code?.payload || !code.segmentLengths) {
    if (segment === 0) row.offset = entry.value;
    if (code) return unverified(`code routine .${routine} was not decoded`);
    return unverified(`code routine .${routine} is not in this response${codes.size === 0 ? "; ask for the class" : ""}`);
  }
  const length = code.segmentLengths[segment];
  if (length === undefined) return unverified(`code routine .${routine} has no segment ${segment}`);
  if (entry.value >= length) return unverified(`offset ${entry.value} is past the ${length} bytes of segment ${segment} of code routine .${routine}`);
  row.offset = code.segmentLengths.slice(0, segment).reduce((sum, part) => sum + part, entry.value);
  const count = argumentCountAt(code.payload, row.offset);
  if (count === undefined) return unverified(`offset ${hex4(row.offset)} of code routine .${routine} is not an observed block start`);
  return { ...row, argumentCount: count, verified: true };
}

// -- Code routines --------------------------------------------------

/** Where each segment starts in the payload. */
function segmentStarts(lengths: number[]): number[] {
  let at = 0;
  return lengths.map((length) => {
    const start = at;
    at += length;
    return start;
  });
}

/** The fields of a layout A header. */
function layoutA(r: Reader): { base: number; count: number; m0: number; words: number; pool: number; codeEnd: number } {
  const base = r.u16(14);
  check(base >= 16 && base <= r.length, `the u16 at 14 gives ${base}, outside 16 to ${r.length}`);
  const count = r.u16(base);
  const m0 = base + 2 * (count + 1);
  const words = r.u16(m0);
  const pool = r.u16(m0 + 2 + 2 * words);
  const lines = r.u16(m0 + 4 + 2 * words);
  check(lines >= 1, "the line table is empty");
  const codeEnd = 16 + r.u16(m0 + 4 + 2 * words + 2 * lines);
  check(r.u8(codeEnd) === 0xb8, `the byte at the code's end, offset ${codeEnd}, is not B8`);
  check(codeEnd < base - pool, `the code's end, offset ${codeEnd}, is not before the pool of ${pool} bytes that ends at ${base}`);
  return { base, count, m0, words, pool, codeEnd };
}

interface LayoutB {
  starts: number[];
  lengths: number[];
  codeSegments: number;
  codeEnd: number;
}

function layoutB(r: Reader, lengths: number[]): LayoutB {
  check(r.length >= 140, `the payload is ${r.length} bytes, shorter than a layout B header`);
  const segments = r.u8(126);
  check(segments === lengths.length, `byte 126 gives ${segments} segments, the value has ${lengths.length}`);
  const codeSegments = r.u8(127);
  check(codeSegments >= 1 && codeSegments <= segments, `byte 127 gives ${codeSegments} code segments of ${segments}`);
  const starts = segmentStarts(lengths);
  const offset = r.u16(16);
  const last = codeSegments - 1;
  check(offset < (lengths[last] ?? 0), `the code end ${offset} is past segment ${last}`);
  const codeEnd = (starts[last] ?? 0) + offset;
  check(r.u8(codeEnd) === 0xb8, `the byte at the code's end, offset ${codeEnd}, is not B8`);
  return { starts, lengths, codeSegments, codeEnd };
}

/** The `[start, end)` payload ranges that hold code, in order. */
function codeRanges(payload: Uint8Array, lengths: number[]): [number, number][] {
  const r = new Reader(payload);
  if (r.u16(14) !== 0) return [[16, layoutA(r).codeEnd + 1]];
  const { starts, codeSegments, codeEnd } = layoutB(r, lengths);
  const ranges: [number, number][] = [];
  for (let g = 0; g < codeSegments; g += 1) {
    const segment = starts[g] ?? 0;
    const start = segment + (g === 0 ? 140 : 1);
    let end = codeEnd + 1;
    if (g < codeSegments - 1) {
      const limit = segment + (lengths[g] ?? 0);
      let j = limit - 1;
      while (j > start && payload[j] === 0) j -= 1;
      check(
        j - 3 >= start && j + 1 < limit && payload[j] === 1 && payload[j - 1] === g + 1 && payload[j - 2] === 0x16 && payload[j - 3] === 0xcf,
        `code segment ${g} does not end with the bytes that continue the code in segment ${g + 1}`,
      );
      end = j + 2;
    }
    check(end > start, `code segment ${g} ends before it starts`);
    ranges.push([start, end]);
  }
  return ranges;
}

/** The wide strings that fill `[from, end)` exactly. */
function wideRun(r: Reader, from: number, end: number): PoolString[] {
  check(end <= r.length, `the wide strings at offset ${from} run past the payload`);
  const out: PoolString[] = [];
  for (let at = from; at < end; ) {
    const item = wideAt(r, at, end);
    out.push(item);
    at += 2 + 2 * item.text.length;
  }
  return out;
}

function wideAt(r: Reader, at: number, limit: number): PoolString {
  const length = r.u16(at);
  check(length >= 1 && at + 2 + 2 * length <= limit, `the wide string at offset ${at} does not fit before offset ${limit}`);
  return { offset: at, wide: true, text: r.utf16(at + 2, length) };
}

function stringsA(r: Reader): PoolString[] {
  const { base, count, m0, words, pool } = layoutA(r);
  const narrow: PoolString[] = [];
  for (let at = base - pool; at < base; ) {
    const length = r.u8(at);
    check(length >= 1 && at + 1 + length <= base, `the string at offset ${at} does not fit in the pool that ends at ${base}`);
    narrow.push({ offset: at, wide: false, text: r.latin1(at + 1, length) });
    at += 1 + length;
  }
  const wide = wideRun(r, m0 + 2, m0 + 2 + 2 * words);
  const narrowStarts = new Set(narrow.map((item) => item.offset));
  const wideStarts = new Set(wide.map((item) => item.offset));
  for (let i = 1; i <= count; i += 1) {
    const value = r.u16(base + 2 * i);
    check(
      value >= 0x8000 ? narrowStarts.has(base + value - 65536) : wideStarts.has(m0 + value),
      `string pointer ${i} (${value}) does not point at the start of a string`,
    );
  }
  return [...narrow, ...wide];
}

/** One reading of `[from, end)` as pool strings, or undefined when it does not end exactly. */
function walkPool(r: Reader, from: number, end: number, fill: number): PoolString[] | undefined {
  const out: PoolString[] = [];
  let at = from;
  while (at < end) {
    let length = r.u8(at);
    let header = 1;
    if (length === 0) {
      const long = at + 3 <= end ? r.u16(at + 1) : 0;
      if (long >= 256 && at + 3 + long <= end) {
        length = long;
        header = 3;
      } else {
        if (end - at > fill || r.bytes.subarray(at, end).some((byte) => byte !== 0)) return undefined;
        return out;
      }
    }
    if (at + header + length > end) return undefined;
    out.push({ offset: at, wide: false, text: r.latin1(at + header, length) });
    check(out.length <= STRINGS_MAX, `the pool holds more than ${STRINGS_MAX} strings`);
    at += header + length;
  }
  return out;
}

function stringsB(r: Reader, lengths: number[]): PoolString[] {
  const { starts, codeEnd } = layoutB(r, lengths);
  const absolute = (segment: number, offset: number): number => {
    const start = starts[segment];
    check(start !== undefined && offset <= (lengths[segment] ?? 0), `a pointer names offset ${offset} of segment ${segment}, which is not there`);
    return start + offset;
  };
  const pointer = (i: number): number | undefined => {
    const offset = r.u16(16 + 2 * i);
    const segment = r.u8(92 + i - 4);
    return offset === 0 && segment === 0 ? undefined : absolute(segment, offset);
  };

  let stop: number | undefined;
  for (let i = 4; i < 38; i += 1) {
    if (i === 6) continue;
    const at = pointer(i);
    if (at !== undefined && at > codeEnd && (stop === undefined || at < stop)) stop = at;
  }
  check(stop !== undefined, "no pointer follows the code, so the pool has no end");
  const start = codeEnd + 1 + r.u16(22);
  check(start <= stop, `the pool would start at offset ${start}, past its end ${stop}`);

  const literals: number[] = [];
  let wide: PoolString[] = [];
  const list = pointer(4);
  if (list !== undefined) {
    const count = r.u16(list);
    for (let i = 0; i < count; i += 1) {
      const value = r.u16(list + 2 + 2 * i);
      check(value >= 0x8000, `string pointer ${i} (${value}) is not negative`);
      literals.push(list + value - 65536);
    }
    const area = pointer(5);
    check(area !== undefined, "the wide-string pointer 5 is absent");
    wide = wideRun(r, area + 2, area + 2 + 2 * r.u16(area));
  } else {
    const offsets = pointer(14);
    const segments = pointer(15);
    const wideOffsets = pointer(16);
    const count = offsets === undefined ? 0 : r.u16(offsets);
    const wideCount = wideOffsets === undefined ? 0 : r.u16(wideOffsets);
    check(segments !== undefined || count + wideCount === 0, "the segment-byte pointer 15 is absent");
    for (let i = 0; i < count; i += 1) {
      literals.push(absolute(r.u8((segments as number) + i), r.u16((offsets as number) + 2 + 2 * i)));
    }
    const limits = new Map<number, number>();
    for (let i = 0; i < wideCount; i += 1) {
      const segment = r.u8((segments as number) + count + i);
      const at = absolute(segment, r.u16((wideOffsets as number) + 2 + 2 * i));
      limits.set(at, (starts[segment] ?? 0) + (lengths[segment] ?? 0));
    }
    // Strings that do not overlap hold no more bytes than the payload, so what is built from them is bounded.
    let end = 0;
    for (const [at, limit] of [...limits].sort(([a], [b]) => a - b)) {
      check(at >= end, `the wide string at offset ${at} starts inside the one before it`);
      const item = wideAt(r, at, limit);
      wide.push(item);
      end = at + 2 + 2 * item.text.length;
    }
  }
  literals.sort((a, b) => a - b);

  // Each segment part is decided on its own, so the work stays linear in the pool's size.
  const narrow: PoolString[] = [];
  let next = 0;
  for (let from = start, g = 0; from < stop; ) {
    while (g < lengths.length && from >= (starts[g] ?? 0) + (lengths[g] ?? 0)) g += 1;
    const segmentEnd = (starts[g] ?? 0) + (lengths[g] ?? 0);
    const end = Math.min(segmentEnd, stop);
    check(g < lengths.length && end > from, `the pool runs past the last segment at offset ${from}`);
    const fill = end === segmentEnd ? Number.MAX_SAFE_INTEGER : 1;
    check(next >= literals.length || (literals[next] as number) >= from, "a string pointer does not point at the start of a pool string");
    let after = next;
    while (after < literals.length && (literals[after] as number) < end) after += 1;
    const wanted = literals.slice(next, after);
    next = after;

    const readings = [walkPool(r, from, end, fill)];
    if (r.u8(from) === 0) readings.push(walkPool(r, from + 1, end, fill));
    const accepted = readings.filter((reading): reading is PoolString[] => {
      if (!reading) return false;
      const at = new Set(reading.map((item) => item.offset));
      return wanted.every((literal) => at.has(literal));
    });
    const [reading, other] = accepted;
    check(
      reading !== undefined,
      `no reading of the pool part at offsets ${from} to ${end} ends exactly with every string pointer at a string start`,
    );
    check(
      !other || (other.length === reading.length && other.every((item, i) => item.offset === reading[i]?.offset)),
      `the pool part at offsets ${from} to ${end} reads two different ways`,
    );
    for (const item of reading) narrow.push(item);
    check(narrow.length + wide.length <= STRINGS_MAX, `the routine holds more than ${STRINGS_MAX} strings`);
    from = end;
  }
  check(next === literals.length, "a string pointer points past the pool");
  return [...narrow, ...wide].sort((a, b) => a.offset - b.offset);
}

function readStrings(payload: Uint8Array, lengths: number[]): { items: PoolString[] } {
  const r = new Reader(payload);
  check(r.length >= 18, `the payload is ${r.length} bytes, shorter than a code routine's header`);
  check(!hasMarker(payload), "bytes 16-18 are the descriptor marker C39706, which no code routine has");
  const items = r.u16(14) !== 0 ? stringsA(r) : stringsB(r, lengths);
  check(items.length <= STRINGS_MAX, `the routine holds more than ${STRINGS_MAX} strings`);
  return { items };
}

/** The blocks of one code routine. `rows` are the rows with an offset in it: a verified one starts a block, any one ends it. */
function readBlocks(payload: Uint8Array, lengths: number[], rows: MethodRow[]): { items: MethodBlock[] } {
  const ranges = codeRanges(payload, lengths);
  const methods = new Map<number, string[]>();
  for (const row of rows) {
    if (!row.verified) continue;
    const offset = row.offset as number;
    check(
      ranges.some(([start, end]) => offset >= start && offset < end),
      `method ${row.name} starts at offset ${hex4(offset)}, outside the code`,
    );
    const names = methods.get(offset);
    if (names) names.push(row.name);
    else methods.set(offset, [row.name]);
  }
  const offsets = [...methods.keys()].sort((a, b) => a - b);
  const stops = [...new Set(rows.map((row) => row.offset as number))].sort((a, b) => a - b);
  let first = 0;
  let stop = 0;
  const items = offsets.map((offset): MethodBlock => {
    while (stop < stops.length && (stops[stop] as number) <= offset) stop += 1;
    const next = stops[stop] ?? Number.MAX_SAFE_INTEGER;
    while (first < ranges.length && (ranges[first] as [number, number])[1] <= offset) first += 1;
    const own: [number, number][] = [];
    for (let k = first; k < ranges.length; k += 1) {
      const [start, end] = ranges[k] as [number, number];
      if (start >= next) break;
      const from = Math.max(start, offset);
      const to = Math.min(end, next);
      if (from < to) own.push([from, to]);
    }
    return { methods: methods.get(offset) as string[], offset, length: own.reduce((sum, [a, b]) => sum + b - a, 0), ranges: own };
  });
  return { items };
}

// -- The response ---------------------------------------------------

/**
 * The structure of every routine of one response, in the order given, complete and unpaged: the method table of a
 * descriptor (`<name>.0`), the strings of any other routine, and, where its class's descriptor is in the response, its
 * method blocks. A routine without a payload gets none. Never throws.
 */
export function inspectStructure(routines: StructureRoutine[]): RoutineStructure[] {
  const named = new Map(routines.map((entry) => [entry.routine, entry]));
  const codesOf = (cls: string): Map<number, StructureRoutine> => {
    const codes = new Map<number, StructureRoutine>();
    for (let k = 1; k <= 15; k += 1) {
      const code = named.get(`${cls}.${k}`);
      if (code) codes.set(k, code);
    }
    return codes;
  };

  const tables = new Map<string, StructurePart<{ entries: MethodRow[] }>>();
  for (const { routine, payload } of routines) {
    if (!payload || !routine.endsWith(".0")) continue;
    const cls = routine.slice(0, -2);
    const codes = codesOf(cls);
    tables.set(
      cls,
      part(() => {
        const descriptor = readDescriptor(payload, codes.size);
        return { entries: descriptor.entries.map((entry) => methodRow(entry, descriptor.map, codes)) };
      }),
    );
  }

  return routines.map(({ routine, payload, segmentLengths }): RoutineStructure => {
    if (!payload || !segmentLengths) return { routine };
    if (routine.endsWith(".0")) {
      const table = tables.get(routine.slice(0, -2));
      return table ? { routine, methodTable: table } : { routine };
    }
    const out: RoutineStructure = { routine, strings: part(() => readStrings(payload, segmentLengths)) };
    const suffix = /^(.*)\.([1-9]|1[0-5])$/.exec(routine);
    const cls = suffix?.[1];
    if (cls !== undefined && named.has(`${cls}.0`)) {
      const k = Number(suffix?.[2]);
      const table = tables.get(cls);
      out.methodBlocks = part(() => {
        check(table?.decoded === true, `the method table of ${cls}.0 was not decoded`);
        return readBlocks(payload, segmentLengths, table.entries.filter((row) => row.offset !== null && row.codeRoutine === k));
      });
    }
    return out;
  });
}
