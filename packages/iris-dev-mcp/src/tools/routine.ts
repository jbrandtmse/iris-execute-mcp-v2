/**
 * Routine tools for the IRIS Development MCP server.
 *
 * - {@link routineIntermediateTool} - resolve a class name to its compiled-intermediate routine (the macro-expanded form
 *   IRIS actually executes at runtime). Tries `.1.int` first (IRIS's standard compilation output) then `.int` as a
 *   fallback. Uses the Atelier REST API via the shared {@link IrisHttpClient}.
 * - {@link routineObjcodeTool} - read the stored object code of a routine or class: the header, the segments and a window
 *   of the decompressed payload, decoded in TypeScript from the bytes the custom REST service returns (read-only).
 */

import { atelierPath, IrisApiError, type ToolDefinition } from "@iris-mcp/shared";
import { z } from "zod";
import { validateDocName } from "./doc.js";
import { globalNamespaceField } from "./global.js";
import { formatHexDump } from "./hex-dump.js";
import {
  decodeObjectCode,
  hex,
  OBSERVED_IRIS_VERSION,
  type ObjectCodeHeader,
  type ObjectCodeSegment,
} from "./objcode-decoder.js";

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
const OBJCODE_DEFAULT_MAX_BYTES = 1024;

/** The sentence that labels every structural claim of the response as inference. */
const OBJCODE_INFERENCE =
  `The structure shown is inferred from stored object code observed on IRIS ${OBSERVED_IRIS_VERSION}; ` +
  "InterSystems does not document the format, it may differ on other versions, and bytes whose meaning is not known are returned as unknown.";

/** `text` for a subnode value: only when it is non-empty and every byte is printable ASCII (0x20-0x7E). */
function printableText(bytes: Uint8Array): string | undefined {
  if (bytes.length === 0) return undefined;
  for (const byte of bytes) {
    if (byte < 0x20 || byte > 0x7e) return undefined;
  }
  return Buffer.from(bytes).toString("latin1");
}

/** One routine of the tool's `structuredContent`. */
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
  dumpOf: "decompressed" | "stored";
  offset: number;
  returned: number;
  truncated: boolean;
  dump: string;
}

/** Decode one routine and render its window; returns the structured entry and its summary line. */
function inspectRoutine(entry: RouteRoutine, offset: number, maxBytes: number): { out: ObjcodeRoutineOut; summary: string } {
  const stored = Buffer.from(entry.storedBase64, "base64");
  const decoded = decodeObjectCode(stored);
  const bytes = decoded.decoded ? decoded.payload : stored;
  const window = offset >= bytes.length ? bytes.subarray(0, 0) : bytes.subarray(offset, offset + maxBytes);
  const returned = window.length;
  const truncated = offset + returned < bytes.length;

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
    dumpOf: decoded.decoded ? "decompressed" : "stored",
    offset,
    returned,
    truncated,
    dump: formatHexDump(window, offset),
  };

  const continuation = truncated ? `; truncated, pass offset=${offset + returned} to continue` : "";
  const summary = decoded.decoded
    ? `${entry.routine}: stored ${stored.length} bytes, ${decoded.segments.length} ${decoded.segments.length === 1 ? "segment" : "segments"}, ` +
      `decompressed ${decoded.payload.length} bytes, compiled ${decoded.header.compiledAt}; showing ${returned} bytes from offset ${offset}${continuation}`
    : `${entry.routine}: not decoded (${decoded.reason}); stored bytes shown, ${returned} bytes from offset ${offset}${continuation}`;
  return { out, summary };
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
    "'offset' (default 0) is the number of payload bytes to skip and 'maxBytes' (default 1024, maximum 4096) the number of bytes to dump per routine; " +
    "when the payload is longer the response says truncated and the offset to continue from. " +
    "What cannot be decoded comes back as decoded false with the reason and a dump of the stored bytes. " +
    "A name with no object code is a normal response (found false), and says whether a class of that name exists but was never compiled. " +
    "The structure is inferred from IRIS 2026.2 Build 221U, which InterSystems does not document, and may differ on other versions; " +
    "bytes whose meaning is not known are returned as unknown. This is not a disassembler or a decompiler: it does not name instructions or decode methods. " +
    "Read-only. Enabled by default and stays on under dataPolicy: block; it is turned off when iris_global_get is turned off, unless its own governance key is set.",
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
      .describe("Number of payload bytes to skip before the window (integer >= 0, default 0)"),
    maxBytes: z
      .number()
      .int()
      .min(1)
      .max(4096)
      .optional()
      .describe("Number of payload bytes to dump per routine (integer from 1 to 4096, default 1024)"),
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
    const { name, namespace, offset, maxBytes } = args as {
      name: string;
      namespace?: string;
      offset?: number;
      maxBytes?: number;
    };

    const ns = ctx.resolveNamespace(namespace);
    const windowOffset = offset ?? OBJCODE_DEFAULT_OFFSET;
    const windowBytes = maxBytes ?? OBJCODE_DEFAULT_MAX_BYTES;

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
          structuredContent: { ...base, reason, offset: windowOffset, maxBytes: windowBytes, routines: [] },
        };
      }

      const inspected = result.routines.map((entry) => inspectRoutine(entry, windowOffset, windowBytes));
      const text = inspected
        .map(({ out, summary }) => (out.dump === "" ? summary : `${summary}\n\n${out.dump}`))
        .join("\n\n");
      return {
        content: [{ type: "text", text }],
        structuredContent: {
          ...base,
          offset: windowOffset,
          maxBytes: windowBytes,
          routines: inspected.map(({ out }) => out),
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
