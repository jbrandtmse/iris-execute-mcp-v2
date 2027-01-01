/**
 * Routine tools for the IRIS Development MCP server.
 *
 * - {@link routineIntermediateTool} - resolve a class name to its compiled-intermediate routine (the macro-expanded form
 *   IRIS actually executes at runtime). Tries `.1.int` first (IRIS's standard compilation output) then `.int` as a
 *   fallback. Uses the Atelier REST API via the shared {@link IrisHttpClient}.
 * - {@link routineObjcodeTool} - read the stored object code of a routine or class: the header, the segments, a window of
 *   the decompressed payload, the method table of a class, and the strings and method blocks of each code routine, all
 *   decoded in TypeScript from the bytes the custom REST service returns (read-only).
 */

import { atelierPath, IrisApiError, type ToolDefinition } from "@iris-mcp/shared";
import { z } from "zod";
import { validateDocName } from "./doc.js";
import { GLOBAL_GET_PARENT_SENTENCE, globalNamespaceField } from "./global.js";
import { formatHexDump } from "./hex-dump.js";
import {
  decodeObjectCode,
  hex,
  OBSERVED_IRIS_VERSION,
  type ObjectCodeHeader,
  type ObjectCodeSegment,
} from "./objcode-decoder.js";
import {
  hex4,
  inspectStructure,
  type MethodBlock,
  type MethodRow,
  type PoolString,
  type RoutineStructure,
} from "./objcode-structure.js";

/** Base URL for the custom ExecuteMCPv2 REST service. */
const BASE_URL = "/api/executemcp/v2";

/**
 * Build the ordered list of Atelier doc candidates for a bare class name.
 *
 * Strips an optional trailing `.cls` suffix (case-insensitive) and returns
 * `[<Name>.1.int, <Name>.int]`. Candidate order matters — `.1.int` is the
 * macro-expanded intermediate IRIS emits during normal class compilation;
 * `.int` is only emitted in legacy or generator-produced cases.
 *
 * `.mac` is intentionally excluded — that's the pre-expansion source
 * routine, which callers can fetch via `iris_doc_get` with an explicit
 * `.mac` name.
 */
export function buildRoutineCandidates(inputName: string): string[] {
  const trimmed = inputName.trim();
  const base = trimmed.replace(/\.cls$/i, "");
  return [`${base}.1.int`, `${base}.int`];
}

// ── iris_routine_intermediate ───────────────────────────────────────

export const routineIntermediateTool: ToolDefinition = {
  name: "iris_routine_intermediate",
  title: "Routine Intermediate",
  description:
    "Given a class name, fetch the compiled-intermediate routine — the macro-expanded form IRIS actually executes at runtime. " +
    "Auto-resolves the class name to the `.1.int` / `.int` candidate IRIS emits during compilation; " +
    "use `iris_doc_get` when you need a specific doc by exact name with extension. " +
    "Use `iris_macro_info` when you need individual macro definitions and source locations rather than the expanded routine body.",
  inputSchema: z.object({
    name: z
      .string()
      .min(1)
      .describe(
        "Class name, with or without the `.cls` suffix (e.g., 'Ens.Director', 'Ens.Director.cls', 'MyApp.Service')",
      ),
    namespace: z
      .string()
      .optional()
      .describe("Target namespace (default: configured)"),
    format: z
      .enum(["udl", "xml"])
      .optional()
      .describe("Atelier document format for returned content (default: server default)"),
  }),
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  scope: "NS",
  handler: async (args, ctx) => {
    const { name, namespace, format } = args as {
      name: string;
      namespace?: string;
      format?: "udl" | "xml";
    };

    // Validate raw input BEFORE stripping `.cls` so `"../foo.cls"` is
    // rejected on the raw input, not on the post-strip `../foo`.
    const nameError = validateDocName(name);
    if (nameError) {
      return {
        content: [{ type: "text" as const, text: nameError }],
        isError: true,
      };
    }

    const ns = ctx.resolveNamespace(namespace);
    const candidates = buildRoutineCandidates(name);
    const candidatesTried: string[] = [];

    for (const candidate of candidates) {
      candidatesTried.push(candidate);

      const encoded = encodeURIComponent(candidate);
      const params = new URLSearchParams();
      if (format) params.set("format", format);
      const qs = params.toString();
      const path = atelierPath(ctx.atelierVersion, ns, `doc/${encoded}`) + (qs ? `?${qs}` : "");

      try {
        const response = await ctx.http.get(path);
        // Atelier doc responses: { result: { name, cat, content: string[] } }
        const docResult = response.result as { name?: string; cat?: string; content?: string[] } | undefined;
        const lines = Array.isArray(docResult?.content) ? docResult.content : [];
        const content = lines.join("\n");

        const structured = {
          name,
          resolvedDoc: candidate,
          namespace: ns,
          content,
          candidatesTried,
        };

        const header = `[IRIS routine] name=${docResult?.name ?? candidate} cat=${docResult?.cat ?? "unknown"}`;
        const textBlob = content.length > 0 ? `${header}\n${content}` : header;

        return {
          content: [{ type: "text" as const, text: textBlob }],
          structuredContent: structured,
        };
      } catch (error: unknown) {
        if (error instanceof IrisApiError && error.statusCode === 404) {
          // Fall through to next candidate
          continue;
        }
        if (
          error instanceof IrisApiError &&
          (error.statusCode === 401 || error.statusCode === 403)
        ) {
          // Auth fail-fast — no point trying next candidate, it will
          // also fail with the same status.
          const authStructured = {
            name,
            namespace: ns,
            candidatesTried,
            statusCode: error.statusCode,
            message: `Authentication or authorization failed (HTTP ${error.statusCode}) while fetching routine for '${name}' in namespace '${ns}'.`,
          };
          return {
            content: [
              {
                type: "text" as const,
                text: authStructured.message,
              },
            ],
            structuredContent: authStructured,
            isError: true,
          };
        }
        // 5xx / other IrisApiError / non-IrisApiError (network misconfig) — re-throw.
        throw error;
      }
    }

    // All candidates 404.
    const notFoundStructured = {
      name,
      namespace: ns,
      candidatesTried,
      hint:
        "No compiled intermediate routine found. The class may not be compiled in this namespace — try iris_doc_compile first.",
    };
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(notFoundStructured, null, 2),
        },
      ],
      structuredContent: notFoundStructured,
      isError: true,
    };
  },
};

// -- iris_routine_objcode -------------------------------------------

/** One subnode of a routine's `^rOBJ` entry, as the route returns it (the value is base64 of at most its first 256 characters). */
interface RouteSubnode {
  name: string;
  length: number;
  base64: string;
}

/** One routine of the route's `result`. */
interface RouteRoutine {
  routine: string;
  storedBase64: string;
  storedLength: number;
  subnodes: RouteSubnode[];
  indexEntry: { timestamp: string; size: number } | null;
  database: { system: string; directory: string };
}

/** The route's `result`. */
interface RouteObjcodeResult {
  name: string;
  namespace: string;
  irisVersion: string;
  resolvedAs: "routine" | "class" | "none";
  classDefined: boolean;
  routines: RouteRoutine[];
}

/** Documented defaults of the window, applied here (the route returns whole values). */
const OBJCODE_DEFAULT_OFFSET = 0;
const OBJCODE_DEFAULT_MAX_LENGTH = 1024;

/** Limits of one response: rows and strings per list, characters (bytes as hex) of one string, block-dump bytes per code routine. */
const METHOD_ROWS_MAX = 64;
const STRING_ITEMS_MAX = 64;
const STRING_CHARS_MAX = 80;
const STRING_HEX_BYTES_MAX = 40;
const BLOCK_BYTES_MAX = 1024;

/** The sentence that labels every structural claim of the response as inference. */
const OBJCODE_INFERENCE =
  `The structure shown is inferred from stored object code observed on IRIS ${OBSERVED_IRIS_VERSION}; ` +
  "InterSystems does not document the format, it may differ on other versions, and in the header and the segment list, bytes whose meaning is not known are returned as unknown.";

/** `text` for a subnode value: only when it is non-empty and every byte is printable ASCII (0x20-0x7E). */
function printableText(bytes: Uint8Array): string | undefined {
  if (bytes.length === 0) return undefined;
  for (const byte of bytes) {
    if (byte < 0x20 || byte > 0x7e) return undefined;
  }
  return Buffer.from(bytes).toString("latin1");
}

/** The counts of one paged list. `nextOffset` is the `offset` that continues a truncated list. */
interface Paged {
  total: number;
  skipped: number;
  returned: number;
  truncated: boolean;
  nextOffset?: number;
}

/** A part of the structure as the response carries it: its page, or the reason it was not decoded. */
type PartOut<T> =
  | ({ decoded: true; inferredFrom: string } & Paged & T)
  | { decoded: false; inferredFrom: string; reason: string };

interface StringOut {
  offset: number;
  length: number;
  wide?: true;
  text?: string;
  hex?: string;
  truncated?: true;
}

interface BlockOut {
  methods: string[];
  offset: number;
  length: number;
  returned: number;
  truncated: boolean;
  dump: string;
}

type MethodTableOut = PartOut<{ entries: Omit<MethodRow, "at">[] }>;
type StringsOut = PartOut<{ items: StringOut[] }>;
type MethodBlocksOut = PartOut<{ items: BlockOut[] }>;

/** One routine of the tool's `structuredContent`. With `method`, the window fields are left out where what was asked could be read. */
interface ObjcodeRoutineOut {
  routine: string;
  database: RouteRoutine["database"];
  indexEntry: RouteRoutine["indexEntry"];
  subnodes: { name: string; length: number; hex: string; text?: string }[];
  storedLength: number;
  decoded: boolean;
  reason?: string;
  header?: ObjectCodeHeader;
  segments?: ObjectCodeSegment[];
  decompressedLength?: number;
  dumpOf?: "decompressed" | "stored";
  offset?: number;
  returned?: number;
  truncated?: boolean;
  nextOffset?: number;
  dump?: string;
  methodTable?: MethodTableOut;
  strings?: StringsOut;
  methodBlocks?: MethodBlocksOut;
}

/** One routine of the route's answer with its stored bytes decoded. */
interface Decoded {
  entry: RouteRoutine;
  stored: Buffer;
  result: ReturnType<typeof decodeObjectCode>;
}

/** The items at or after `offset`, at most `limit` of them. `at` gives an item's payload offset; items are in that order. */
function page<T>(items: T[], at: (item: T) => number, offset: number, limit: number): { paged: Paged; shown: T[] } {
  const from = items.filter((item) => at(item) >= offset);
  const shown = from.slice(0, limit);
  const next = from[limit];
  return {
    shown,
    paged: {
      total: items.length,
      skipped: items.length - from.length,
      returned: shown.length,
      truncated: next !== undefined,
      ...(next !== undefined ? { nextOffset: at(next) } : {}),
    },
  };
}

/** True for a C0 or C1 control character or DEL. */
const isControlCode = (code: number): boolean => code < 32 || (code >= 127 && code <= 159);

/** True when `text` holds a control character or an unpaired surrogate, so it is shown as hex. */
const needsHex = (text: string): boolean =>
  [...text].some((character) => {
    // Iteration pairs surrogates, so a single code unit in the surrogate range is an unpaired one.
    const code = character.codePointAt(0) as number;
    return isControlCode(code) || (code >= 0xd800 && code <= 0xdfff);
  });

/** One string as the response shows it: cut to the limit, with no silent cut. */
function stringOut(item: PoolString): StringOut {
  let shown = item.text.slice(0, STRING_CHARS_MAX);
  let cut = shown.length < item.text.length;
  // A cut between the two units of a surrogate pair drops the half left over.
  if (cut && /[\uD800-\uDBFF]$/.test(shown)) shown = shown.slice(0, -1);
  let asHex: string | undefined;
  if (needsHex(shown)) {
    const bytes = Buffer.from(shown, item.wide ? "utf16le" : "latin1");
    asHex = hex(bytes.subarray(0, STRING_HEX_BYTES_MAX));
    cut ||= bytes.length > STRING_HEX_BYTES_MAX;
    shown = "";
  }
  return {
    offset: item.offset,
    length: item.text.length,
    ...(item.wide ? { wide: true as const } : {}),
    ...(asHex !== undefined ? { hex: asHex } : { text: shown }),
    ...(cut ? { truncated: true as const } : {}),
  };
}

/** Dump the blocks from `offset` on, using at most `budget` bytes in all. */
function pageBlocks(blocks: MethodBlock[], payload: Uint8Array, offset: number, budget: number): { paged: Paged; items: BlockOut[] } {
  const items: BlockOut[] = [];
  let left = budget;
  let skipped = 0;
  let nextOffset: number | undefined;
  for (const block of blocks) {
    const dumps: string[] = [];
    let returned = 0;
    for (const [start, end] of block.ranges) {
      const from = Math.max(start, offset);
      if (from >= end) continue;
      const take = Math.min(end - from, left);
      if (take > 0) dumps.push(formatHexDump(payload.subarray(from, from + take), from));
      returned += take;
      left -= take;
      if (from + take < end) {
        nextOffset = from + take;
        break;
      }
    }
    if (returned > 0) {
      items.push({
        methods: block.methods,
        offset: block.offset,
        length: block.length,
        returned,
        truncated: nextOffset !== undefined,
        dump: dumps.join("\n"),
      });
    } else if (nextOffset === undefined) {
      skipped += 1;
    }
    if (nextOffset !== undefined) break;
  }
  return {
    items,
    paged: {
      total: blocks.length,
      skipped,
      returned: items.length,
      truncated: nextOffset !== undefined,
      ...(nextOffset !== undefined ? { nextOffset } : {}),
    },
  };
}

/**
 * What the caller asked for: the page, the dump size, and the one method, if any, with the rows that carry its name.
 * `tableUnread` is true for a class whose method table was not read: each of its routines then keeps its window.
 */
interface Request {
  offset: number;
  maxLength: number;
  method: string | undefined;
  methodRows: MethodRow[];
  tableUnread: boolean;
}

/** The number after the last dot of a routine's name: 0 for the descriptor `X.0`, 1 for `X.1`. */
const routineNumber = (routine: string): number => Number(routine.slice(routine.lastIndexOf(".") + 1));

/** True when the method table, the method blocks or a row of the method asked for could not be read in this routine. */
const isUnread = (structure: RoutineStructure, methodRows: MethodRow[]): boolean =>
  structure.methodTable?.decoded === false ||
  structure.methodBlocks?.decoded === false ||
  methodRows.some((row) => !row.verified && row.codeRoutine === routineNumber(structure.routine));

/** Add the paged structure parts of one routine to its entry. */
function addParts(out: ObjcodeRoutineOut, structure: RoutineStructure, payload: Uint8Array, request: Request): void {
  const { offset, maxLength, method } = request;
  const table = structure.methodTable;
  if (table?.decoded) {
    const rows =
      method === undefined
        ? page(table.entries, (row) => row.at, offset, METHOD_ROWS_MAX)
        : page(table.entries.filter((row) => row.name === method), (row) => row.at, 0, METHOD_ROWS_MAX);
    out.methodTable = {
      decoded: true,
      inferredFrom: table.inferredFrom,
      ...rows.paged,
      total: table.entries.length,
      entries: rows.shown.map(({ at: _at, ...row }) => row),
    };
  } else if (table) {
    out.methodTable = table;
  }

  const strings = structure.strings;
  if (method === undefined && strings?.decoded) {
    const list = page(strings.items, (item) => item.offset, offset, STRING_ITEMS_MAX);
    out.strings = {
      decoded: true,
      inferredFrom: strings.inferredFrom,
      ...list.paged,
      items: list.shown.map(stringOut),
    };
  } else if (method === undefined && strings && !strings.decoded) {
    out.strings = strings;
  }

  const blocks = structure.methodBlocks;
  if (blocks?.decoded) {
    let wanted = blocks.items;
    if (method !== undefined) {
      const k = routineNumber(structure.routine);
      const starts = new Set(request.methodRows.filter((row) => row.verified && row.codeRoutine === k).map((row) => row.offset));
      wanted = wanted.filter((block) => starts.has(block.offset));
    }
    const list = pageBlocks(wanted, payload, offset, method === undefined ? Math.min(maxLength, BLOCK_BYTES_MAX) : maxLength);
    out.methodBlocks = {
      decoded: true,
      inferredFrom: blocks.inferredFrom,
      ...list.paged,
      total: blocks.items.length,
      items: list.items,
    };
  } else if (blocks) {
    out.methodBlocks = blocks;
  }
}

/** A method name as a line of text shows it: control characters as '.'. */
const printableName = (name: string): string =>
  [...name].map((character) => (isControlCode(character.codePointAt(0) as number) ? "." : character)).join("");

const plural = (count: number, one: string, many: string): string => `${count} ${count === 1 ? one : many}`;

/**
 * The count a part's heading states, with how to continue when the list is cut. With `method`, and with entries skipped by
 * `offset`, the count is followed by what it means.
 */
function countText(part: Paged, one: string, many: string, hint: string, method: string | undefined): string {
  const notes = [
    ...(method !== undefined ? ["the total counts all methods"] : []),
    ...(part.skipped > 0 ? [`${part.skipped} skipped by offset`] : []),
  ];
  const of = `${part.returned} of ${part.total} ${many}`;
  const count =
    notes.length > 0
      ? `${of} (${notes.join("; ")})`
      : part.truncated || part.returned < part.total
        ? of
        : plural(part.total, one, many);
  return part.truncated ? `${count}; truncated, pass offset=${part.nextOffset} to continue${hint}` : count;
}

function rowText(row: Omit<MethodRow, "at">): string {
  const kind = row.propertyMethod ? "property method" : `${row.classMethod ? "class" : "instance"} method${row.private ? ", private" : ""}`;
  const where = row.codeRoutine !== null && row.offset !== null ? `.${row.codeRoutine} at ${hex4(row.offset)}, ` : "";
  const read = row.verified ? plural(row.argumentCount ?? 0, "argument", "arguments") : `unverified (${row.reason})`;
  return `  ${printableName(row.name)}: ${where}${read}, ${kind}`;
}

function stringText(item: StringOut): string {
  const value = item.hex !== undefined ? `hex ${item.hex}` : JSON.stringify(item.text);
  const notes = [...(item.wide ? ["wide"] : []), ...(item.truncated ? [`${item.length} characters, cut`] : [])];
  return `  ${hex4(item.offset)}: ${value}${notes.length > 0 ? ` (${notes.join(", ")})` : ""}`;
}

function blockText(item: BlockOut): string {
  const shown = item.returned < item.length ? `, ${item.returned} shown` : "";
  return `${item.methods.map(printableName).join(", ")}: ${item.length} bytes at ${hex4(item.offset)}${shown}\n${item.dump}`;
}

/** The text sections of a routine's parts. */
function partsText(out: ObjcodeRoutineOut, method: string | undefined): string[] {
  const hint = method === undefined ? " or method=<name> for one method" : "";
  const sections: string[] = [];
  const add = <T extends object>(title: string, name: string, part: PartOut<T> | undefined, body: (part: Paged & T) => [string, string[]]): void => {
    if (!part) return;
    const heading = `${title} of ${name} (inferred from ${part.inferredFrom})`;
    if (!part.decoded) {
      sections.push(`${heading}: not decoded: ${part.reason}`);
      return;
    }
    const [count, lines] = body(part);
    sections.push([`${heading}: ${count}`, ...lines].join("\n"));
  };
  add("Method table", out.routine.slice(0, -2), out.methodTable, (table) => [
    countText(table, "entry", "entries", hint, method),
    table.entries.map(rowText),
  ]);
  add("Strings", out.routine, out.strings, (strings) => [
    countText(strings, "string", "strings", "", method),
    strings.items.map(stringText),
  ]);
  add("Method blocks", out.routine, out.methodBlocks, (blocks) => [
    countText(blocks, "block", "blocks", hint, method),
    blocks.items.map(blockText),
  ]);
  return sections;
}

/** Render one decoded routine; returns its structured entry and its text. */
function inspectRoutine(
  { entry, stored, result: decoded }: Decoded,
  structure: RoutineStructure | undefined,
  request: Request,
): { out: ObjcodeRoutineOut; text: string } {
  const { offset, maxLength, method } = request;
  const bytes = decoded.decoded ? decoded.payload : stored;
  const window = offset >= bytes.length ? bytes.subarray(0, 0) : bytes.subarray(offset, offset + maxLength);
  const returned = window.length;
  const truncated = offset + returned < bytes.length;
  // One method: the payload window is left out, except where what was asked could not be read; then the bytes stay (AD-35).
  const windowed =
    method === undefined || request.tableUnread || !decoded.decoded || (structure !== undefined && isUnread(structure, request.methodRows));

  const out: ObjcodeRoutineOut = {
    routine: entry.routine,
    database: entry.database,
    indexEntry: entry.indexEntry,
    subnodes: entry.subnodes.map((sub) => {
      const value = Buffer.from(sub.base64, "base64");
      const text = printableText(value);
      return { name: sub.name, length: sub.length, hex: hex(value), ...(text !== undefined ? { text } : {}) };
    }),
    storedLength: stored.length,
    decoded: decoded.decoded,
    ...(decoded.decoded
      ? { header: decoded.header, segments: decoded.segments, decompressedLength: decoded.payload.length }
      : { reason: decoded.reason }),
    ...(windowed
      ? {
          dumpOf: decoded.decoded ? "decompressed" : "stored",
          offset,
          returned,
          truncated,
          ...(truncated ? { nextOffset: offset + returned } : {}),
          dump: formatHexDump(window, offset),
        }
      : {}),
  };
  if (decoded.decoded && structure) addParts(out, structure, decoded.payload, request);

  const continuation = truncated ? `; truncated, pass offset=${offset + returned} to continue` : "";
  const showing = windowed ? `; showing ${returned} bytes from offset ${offset}${continuation}` : "";
  const summary = decoded.decoded
    ? `${entry.routine}: stored ${stored.length} bytes, ${decoded.segments.length} ${decoded.segments.length === 1 ? "segment" : "segments"}, ` +
      `decompressed ${decoded.payload.length} bytes, compiled ${decoded.header.compiledAt}${showing}`
    : `${entry.routine}: not decoded (${decoded.reason}); stored bytes shown, ${returned} bytes from offset ${offset}${continuation}`;
  const text = [summary, ...(out.dump ? [out.dump] : []), ...partsText(out, method)].join("\n\n");
  return { out, text };
}

/** Why `method` has no row in this response. */
function methodMissing(
  name: string,
  { resolvedAs, classDefined }: RouteObjcodeResult,
  method: string,
  decoded: Decoded[],
  structures: Map<string, RoutineStructure>,
): string {
  const descriptor = decoded.find(({ entry }) => entry.routine.endsWith(".0"));
  // Hand-written routines named `X.1` to `X.15` answer for the name `X` with no class `X` compiled.
  if (!descriptor && resolvedAs === "class") return `'${name}' has no '.0' with object code, so there is no method table to read`;
  if (!descriptor) {
    const routineOnly = `'${name}' is a routine: only a class has a method table`;
    if (classDefined) return `${routineOnly}; for the class of that name, pass '${name}.cls'`;
    // A name `X.1` to `X.15` can be a code routine of the class `X`, or a hand-written routine; the response cannot tell.
    const cls = /^(.+)\.(?:[1-9]|1[0-5])$/.exec(name)?.[1];
    return cls === undefined ? routineOnly : `${routineOnly}; if it is a code routine of the class '${cls}', ask for '${cls}'`;
  }
  if (!descriptor.result.decoded) return `${descriptor.entry.routine} was not decoded: ${descriptor.result.reason}`;
  const table = structures.get(descriptor.entry.routine)?.methodTable;
  if (table && !table.decoded) return `the method table was not decoded: ${table.reason}`;
  return (
    `no method named '${method}' has an entry in the method table (names are case-sensitive; an abstract method, a method that ` +
    "produced no code and an inherited method the class does not recompile have no entry)"
  );
}

/** Decode every routine, read the structure across them, then page and render each one. */
function inspectRoutines(
  name: string,
  answer: RouteObjcodeResult,
  offset: number,
  maxLength: number,
  method: string | undefined,
): { methodFound: boolean; methodReason?: string; routines: ObjcodeRoutineOut[]; text: string } {
  const decoded: Decoded[] = answer.routines.map((entry) => {
    const stored = Buffer.from(entry.storedBase64, "base64");
    return { entry, stored, result: decodeObjectCode(stored) };
  });
  const structures = new Map(
    inspectStructure(
      decoded.map(({ entry, result }) =>
        result.decoded
          ? { routine: entry.routine, payload: result.payload, segmentLengths: result.segments.map((s) => s.uncompressedLength) }
          : { routine: entry.routine },
      ),
    ).map((structure) => [structure.routine, structure]),
  );

  const methodRows = [...structures.values()].flatMap((structure) =>
    structure.methodTable?.decoded ? structure.methodTable.entries.filter((row) => row.name === method) : [],
  );
  const methodFound = methodRows.length > 0;
  const methodReason = method === undefined || methodFound ? undefined : methodMissing(name, answer, method, decoded, structures);

  // One method of a class whose method table was read: the descriptor, and the code routine that holds its block. With an
  // unread table every routine stays, with its bytes (AD-35).
  let shown = decoded;
  const tableRead = decoded.some(
    ({ entry }) => entry.routine.endsWith(".0") && structures.get(entry.routine)?.methodTable?.decoded === true,
  );
  if (method !== undefined && tableRead) {
    // An unverified row keeps its code routine too, so that the routine's own reason for it is in the response.
    const holders = new Set(methodRows.map((row) => row.codeRoutine));
    shown = decoded.filter(({ entry }) => entry.routine.endsWith(".0") || holders.has(routineNumber(entry.routine)));
  }

  const request: Request = { offset, maxLength, method, methodRows, tableUnread: answer.resolvedAs === "class" && !tableRead };
  const inspected = shown.map((routine) => inspectRoutine(routine, structures.get(routine.entry.routine), request));
  const texts = [...(methodReason !== undefined ? [methodReason] : []), ...inspected.map(({ text }) => text)];
  return {
    methodFound,
    ...(methodReason !== undefined ? { methodReason } : {}),
    routines: inspected.map(({ out }) => out),
    text: texts.join("\n\n"),
  };
}

export const routineObjcodeTool: ToolDefinition = {
  name: "iris_routine_objcode",
  title: "Object Code",
  description:
    "Inspect the stored object code of a routine or class: the compiled bytes IRIS keeps for it, as far as they can be read without running anything. " +
    "Use it to see what is actually stored for compiled code: when it was compiled, how large it is, which database it comes from, or the string constants of a deployed class or an object-code-only routine that has no source to read; " +
    "use iris_routine_intermediate for the readable intermediate code of a class. " +
    "'name' is a routine (for example 'MyApp.Utils.1') or a class (for example 'MyApp.Utils', with or without '.cls'); a class returns each of its code routines '.0' to '.15' that has object code. " +
    "Per routine it returns the stored size, the decoded header (content value, compile time as ISO 8601 with a Raw sibling, segment count), each segment (compression, uncompressed and stored length), " +
    "the entry's subnodes, its routine index entry, the database it is mapped to, and a hex dump of a window of the decompressed payload in the layout of the ZZDUMP terminal command " +
    "(16 bytes per line, 2 hex digits each, a hex offset on each line, control bytes shown as '.'). " +
    "For a class it also returns the method table (each method's name, code routine, payload offset and the argument count read there), " +
    "and for each code routine the strings of its string table and a hex dump of each method's block. " +
    "'method' (exact, case-sensitive) limits the output to one method. " +
    "Per response: 64 method-table rows, 64 strings per code routine of at most 80 characters each (40 bytes when shown as hex), " +
    "and min(maxLength, 1024) bytes of block dumps per code routine (all of maxLength with 'method'). " +
    "A cut list says truncated and gives nextOffset, the 'offset' to pass to continue: 'offset' is a payload offset, and each list and block dump starts at it (with 'method', not the method's table row), so follow one list at a time " +
    "(method-table rows are paged by the place of their entry in '.0', not by the code offset they show). " +
    "A method-table row whose offset does not land on a known block start, or that holds a value instead of an offset, is returned as unverified. " +
    "A constant the compiler placed inside a method's own bytes is not in the string list. " +
    "'offset' (default 0) is the number of payload bytes to skip and 'maxLength' (default 1024, maximum 4096) the number of bytes to dump per routine; " +
    "when the payload is longer the response says truncated and gives nextOffset, the 'offset' to pass to continue. " +
    "A routine that cannot be decoded comes back as decoded false with the reason and a dump of the stored bytes; " +
    "a method table, string list or set of blocks that cannot be read says decoded false with its reason, beside the payload dump. " +
    "A name with no object code is a normal response (found false), and says whether a class of that name exists but was never compiled. " +
    "The structure is inferred from IRIS 2026.2 Build 221U, which InterSystems does not document, and may differ on other versions; " +
    "in the header and the segment list, bytes whose meaning is not known are returned as unknown. This is not a disassembler or a decompiler: it does not name or explain instructions. " +
    "Read-only. Enabled by default and stays on under dataPolicy: block. " +
    GLOBAL_GET_PARENT_SENTENCE,
  inputSchema: z.object({
    name: z
      .string()
      .min(1)
      .max(260)
      .describe(
        "Routine or class name (e.g., 'MyApp.Utils.1' for one routine, 'MyApp.Utils' or 'MyApp.Utils.cls' for a class)",
      ),
    namespace: globalNamespaceField,
    offset: z
      .number()
      .int()
      .min(0)
      .optional()
      .describe(
        "Number of payload bytes to skip (integer >= 0, default 0): the window, the method table, the strings and the method blocks all start at this payload offset; with 'method', the method's table row is shown whatever the offset",
      ),
    maxLength: z
      .number()
      .int()
      .min(1)
      .max(4096)
      .optional()
      .describe(
        "Number of payload bytes to dump per routine (integer from 1 to 4096, default 1024). It also limits the method blocks of each code routine, to min(maxLength, 1024) bytes, or to all of maxLength with 'method'; the method table and the strings have their own limits",
      ),
    method: z
      .string()
      .min(1)
      .max(220)
      .optional()
      .describe("Name of one method of a class (exact, case-sensitive): the output is limited to its method-table row and block"),
  }),
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  scope: "NS",
  mutates: "read",
  parent: "iris_global_get",
  handler: async (args, ctx) => {
    const { name, namespace, offset, maxLength, method } = args as {
      name: string;
      namespace?: string;
      offset?: number;
      maxLength?: number;
      method?: string;
    };

    const ns = ctx.resolveNamespace(namespace);
    const windowOffset = offset ?? OBJCODE_DEFAULT_OFFSET;
    const windowLength = maxLength ?? OBJCODE_DEFAULT_MAX_LENGTH;

    const params = new URLSearchParams();
    params.set("name", name);
    params.set("namespace", ns);
    const path = `${BASE_URL}/routine/objcode?${params.toString()}`;

    try {
      const response = await ctx.http.get(path);
      const result = response.result as RouteObjcodeResult;

      const found = result.resolvedAs !== "none";
      const base = {
        name,
        namespace: result.namespace || ns,
        irisVersion: result.irisVersion,
        inference: OBJCODE_INFERENCE,
        resolvedAs: result.resolvedAs,
        found,
        classDefined: result.classDefined,
      };

      if (!found) {
        const reason = result.classDefined
          ? `class '${name}' exists but has no compiled object code in ${base.namespace}`
          : `no routine or class named '${name}' has object code in ${base.namespace}`;
        return {
          content: [{ type: "text", text: reason }],
          structuredContent: {
            ...base,
            reason,
            offset: windowOffset,
            maxLength: windowLength,
            ...(method !== undefined ? { method, methodFound: false, methodReason: reason } : {}),
            routines: [],
          },
        };
      }

      const inspected = inspectRoutines(name, result, windowOffset, windowLength, method);
      return {
        content: [{ type: "text", text: inspected.text }],
        structuredContent: {
          ...base,
          offset: windowOffset,
          maxLength: windowLength,
          ...(method !== undefined
            ? {
                method,
                methodFound: inspected.methodFound,
                ...(inspected.methodReason !== undefined ? { methodReason: inspected.methodReason } : {}),
              }
            : {}),
          routines: inspected.routines,
        },
      };
    } catch (error: unknown) {
      if (error instanceof IrisApiError) {
        return {
          content: [
            {
              type: "text",
              text: `Error reading object code for '${name}': ${error.message}`,
            },
          ],
          isError: true,
        };
      }
      throw error;
    }
  },
};
