/**
 * Global operation tools for the IRIS Development MCP server.
 *
 * Provides five tools for managing IRIS globals via the custom REST endpoint:
 * - {@link globalGetTool} — Read a global node value
 * - {@link globalSetTool} — Set a global node value (with verification)
 * - {@link globalKillTool} — Delete a global node or subtree
 * - {@link globalListTool} — List globals in a namespace
 * - {@link globalHexdumpTool} - Hex dump of a global node's value (read-only)
 *
 * All tools call the custom REST service at `/api/executemcp/v2/global`,
 * NOT the Atelier API. Namespace is passed as a query parameter or in
 * the request body.
 */

import { IrisApiError, type ToolDefinition } from "@iris-mcp/shared";
import { z } from "zod";

/** Base URL for the custom ExecuteMCPv2 REST service. */
const BASE_URL = "/api/executemcp/v2";

// -- Shared input fields (iris_global_get, iris_global_hexdump) ---

/** The `global` input: a global name without the caret. */
export const globalNameField = z
  .string()
  .describe("Global name without the caret (e.g., 'MyGlobal', not '^MyGlobal')");

/** The `subscripts` input: a comma-separated subscript string. */
export const globalSubscriptsField = z
  .string()
  .optional()
  .describe("Subscripts as a comma-separated string. Use quotes for string keys: '\"key1\",\"key2\"'. Use plain numbers for numeric keys: '1,2,3'. Leave empty for the root node.");

/** The `namespace` input: the target namespace. */
export const globalNamespaceField = z
  .string()
  .optional()
  .describe("Target namespace (default: configured)");

/** The last sentence of the descriptions of the tools whose parent key is `iris_global_get`. */
export const GLOBAL_GET_PARENT_SENTENCE =
  "Explicitly disabling iris_global_get also turns this tool off, unless this tool's own governance key is set.";

// ── iris_global_get ──────────────────────────────────────────────

export const globalGetTool: ToolDefinition = {
  name: "iris_global_get",
  title: "Get Global",
  description:
    "Read the value of an IRIS global node. Returns the value and whether the node is defined. " +
    "Supports multi-level subscripts passed as a comma-separated string.",
  inputSchema: z.object({
    global: globalNameField,
    subscripts: globalSubscriptsField,
    namespace: globalNamespaceField,
  }),
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  scope: "NS",
  handler: async (args, ctx) => {
    const { global: globalName, subscripts, namespace } = args as {
      global: string;
      subscripts?: string;
      namespace?: string;
    };

    const ns = ctx.resolveNamespace(namespace);

    const params = new URLSearchParams();
    params.set("global", globalName);
    if (subscripts) params.set("subscripts", subscripts);
    params.set("namespace", ns);

    const path = `${BASE_URL}/global?${params.toString()}`;

    try {
      const response = await ctx.http.get(path);
      const result = response.result;
      return {
        content: [
          { type: "text", text: JSON.stringify(result, null, 2) },
        ],
        structuredContent: result,
      };
    } catch (error: unknown) {
      if (error instanceof IrisApiError) {
        return {
          content: [
            {
              type: "text",
              text: `Error reading global '^${globalName}': ${error.message}`,
            },
          ],
          isError: true,
        };
      }
      throw error;
    }
  },
};

// ── iris_global_set ──────────────────────────────────────────────

export const globalSetTool: ToolDefinition = {
  name: "iris_global_set",
  title: "Set Global",
  description:
    "Set the value of an IRIS global node. The value is verified after writing " +
    "and the response includes a verification flag.",
  inputSchema: z.object({
    global: z
      .string()
      .describe("Global name without the caret (e.g., 'MyGlobal')"),
    value: z
      .string()
      .describe("Value to set at the global node"),
    subscripts: z
      .string()
      .optional()
      .describe("Subscripts as a comma-separated string. Use quotes for string keys: '\"key1\",\"key2\"'. Use plain numbers for numeric keys: '1,2,3'. Leave empty for the root node."),
    namespace: z
      .string()
      .optional()
      .describe("Target namespace (default: configured)"),
  }),
  annotations: {
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: true,
    openWorldHint: false,
  },
  scope: "NS",
  handler: async (args, ctx) => {
    const { global: globalName, value, subscripts, namespace } = args as {
      global: string;
      value: string;
      subscripts?: string;
      namespace?: string;
    };

    const ns = ctx.resolveNamespace(namespace);

    const body: Record<string, string> = {
      global: globalName,
      value,
      namespace: ns,
    };
    if (subscripts) body.subscripts = subscripts;

    const path = `${BASE_URL}/global`;

    try {
      const response = await ctx.http.put(path, body);
      const result = response.result;
      return {
        content: [
          { type: "text", text: JSON.stringify(result, null, 2) },
        ],
        structuredContent: result,
      };
    } catch (error: unknown) {
      if (error instanceof IrisApiError) {
        return {
          content: [
            {
              type: "text",
              text: `Error setting global '^${globalName}': ${error.message}`,
            },
          ],
          isError: true,
        };
      }
      throw error;
    }
  },
};

// ── iris_global_kill ─────────────────────────────────────────────

export const globalKillTool: ToolDefinition = {
  name: "iris_global_kill",
  title: "Kill Global",
  description:
    "Delete an IRIS global node or entire subtree. Use with caution — " +
    "this permanently removes data.",
  inputSchema: z.object({
    global: z
      .string()
      .describe("Global name without the caret (e.g., 'MyGlobal')"),
    subscripts: z
      .string()
      .optional()
      .describe("Subscripts as a comma-separated string. Use quotes for string keys: '\"key1\",\"key2\"'. Use plain numbers for numeric keys: '1,2,3'. Leave empty for the root node."),
    namespace: z
      .string()
      .optional()
      .describe("Target namespace (default: configured)"),
  }),
  annotations: {
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: true,
    openWorldHint: false,
  },
  scope: "NS",
  handler: async (args, ctx) => {
    const { global: globalName, subscripts, namespace } = args as {
      global: string;
      subscripts?: string;
      namespace?: string;
    };

    const ns = ctx.resolveNamespace(namespace);

    const params = new URLSearchParams();
    params.set("global", globalName);
    if (subscripts) params.set("subscripts", subscripts);
    params.set("namespace", ns);

    const path = `${BASE_URL}/global?${params.toString()}`;

    try {
      const response = await ctx.http.delete(path);
      const result = response.result;
      return {
        content: [
          { type: "text", text: JSON.stringify(result, null, 2) },
        ],
        structuredContent: result,
      };
    } catch (error: unknown) {
      if (error instanceof IrisApiError) {
        return {
          content: [
            {
              type: "text",
              text: `Error deleting global '^${globalName}': ${error.message}`,
            },
          ],
          isError: true,
        };
      }
      throw error;
    }
  },
};

// ── iris_global_list ─────────────────────────────────────────────

export const globalListTool: ToolDefinition = {
  name: "iris_global_list",
  title: "List Globals",
  description:
    "List globals in an IRIS namespace. Optionally filter by a plain substring " +
    "match on the global name. Filter is case-insensitive by default (matches " +
    "`iris_doc_list` semantics); use caseSensitive:true for the prior behavior. " +
    "Filtering is client-side — all globals are fetched from the server, then " +
    "filtered locally. Large namespaces with thousands of globals may experience " +
    "slower responses when a filter is applied.",
  inputSchema: z.object({
    filter: z
      .string()
      .optional()
      .describe(
        "Case-insensitive plain substring filter on global names (default behavior). " +
        "Just pass the substring — no wildcards needed. Example: 'temp' matches " +
        "'TempData', 'MyTemp', 'IRIS.TempBuffer', and 'temp'. " +
        "Set caseSensitive:true to restore the former case-sensitive behavior.",
      ),
    caseSensitive: z
      .boolean()
      .optional()
      .default(false)
      .describe(
        "When true, the filter match is case-sensitive (legacy behavior). " +
        "Default is false (case-insensitive, matching iris_doc_list semantics).",
      ),
    cursor: z
      .string()
      .optional()
      .describe("Pagination cursor from a previous response's nextCursor field"),
    namespace: z
      .string()
      .optional()
      .describe("Target namespace (default: configured)"),
  }),
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  scope: "NS",
  handler: async (args, ctx) => {
    const { filter, caseSensitive, cursor, namespace } = args as {
      filter?: string;
      caseSensitive?: boolean;
      cursor?: string;
      namespace?: string;
    };

    const ns = ctx.resolveNamespace(namespace);

    const params = new URLSearchParams();
    params.set("namespace", ns);
    // FEAT-8: filter is applied client-side (case-insensitive by default).
    // When caseSensitive:false (default), do NOT send the filter to the server —
    // the server filter is case-sensitive and would pre-exclude case variants
    // (e.g., searching "temp" with a case-sensitive server drops "TempData" before
    // the client can include it in the case-insensitive match). We accept the full
    // list and apply the filter purely client-side in that case.
    // When caseSensitive:true, sending the filter to the server is safe and reduces
    // payload on large namespaces.
    if (filter && (caseSensitive ?? false)) params.set("filter", filter);

    const path = `${BASE_URL}/global/list?${params.toString()}`;

    try {
      const response = await ctx.http.get(path);
      const rawResult = response.result as { globals?: string[]; count?: number; filter?: string };
      let allGlobals: string[] = rawResult.globals ?? [];

      // FEAT-8: client-side filter applied after server response.
      // When caseSensitive:true, perform exact substring match (legacy behavior).
      // When caseSensitive:false (default), lowercase both sides for case-insensitive match.
      // We always apply client-side to ensure consistent semantics regardless of
      // server-side filter behavior (server filter may differ in edge cases).
      if (filter) {
        if (caseSensitive ?? false) {
          // Case-sensitive: exact substring match
          allGlobals = allGlobals.filter((g) => g.includes(filter));
        } else {
          // Case-insensitive (default): lowercase both sides
          const lowerFilter = filter.toLowerCase();
          allGlobals = allGlobals.filter((g) => g.toLowerCase().includes(lowerFilter));
        }
      }

      const { page, nextCursor } = ctx.paginate(allGlobals, cursor);
      const result = {
        globals: page,
        count: page.length,
        ...(filter ? { filter } : {}),
        ...(nextCursor ? { nextCursor } : {}),
      };
      return {
        content: [
          { type: "text", text: JSON.stringify(result, null, 2) },
        ],
        structuredContent: result,
      };
    } catch (error: unknown) {
      if (error instanceof IrisApiError) {
        return {
          content: [
            {
              type: "text",
              text: `Error listing globals: ${error.message}`,
            },
          ],
          isError: true,
        };
      }
      throw error;
    }
  },
};

// -- iris_global_hexdump ------------------------------------------

/** Fields of the dump route's `result`, passed through unchanged; a cut dump adds `nextOffset` in `structuredContent`. */
interface GlobalHexdumpResult {
  dump: string;
  defined: boolean;
  dollarData: number;
  length: number;
  wide: boolean;
  vector: boolean;
  offset: number;
  returned: number;
  truncated: boolean;
}

/** Documented defaults, sent explicitly on every call. */
const HEXDUMP_DEFAULT_OFFSET = 0;
const HEXDUMP_DEFAULT_MAX_LENGTH = 1024;

export const globalHexdumpTool: ToolDefinition = {
  name: "iris_global_hexdump",
  title: "Hex Dump Global",
  description:
    "Hex dump of the value of an IRIS global node, in the layout of the ZZDUMP terminal command: " +
    "16 characters per line with 2 hex digits each (8 per line with 4 digits for a wide value), " +
    "a hex character offset on each line, and a text column where control characters show as '.'. " +
    "Use it to see the exact characters of a value that iris_global_get cannot show: control " +
    "characters, wide characters, and the bytes of $list and $vector values (a $vector is dumped as " +
    "its serialized form). Returns the dump with $Data, the full length, whether the value is wide and " +
    "whether it was a $vector. Reads one window of the value: 'offset' (default 0) is the number of " +
    "characters to skip and 'maxLength' (default 1024, maximum 4096) the number of characters to dump; " +
    "when the value is longer the response says truncated and gives nextOffset, the 'offset' to pass to continue. " +
    "An undefined node is a normal response (defined false). " +
    "Read-only; enabled by default and turned off under dataPolicy: block. " +
    GLOBAL_GET_PARENT_SENTENCE,
  inputSchema: z.object({
    global: globalNameField,
    subscripts: globalSubscriptsField,
    namespace: globalNamespaceField,
    offset: z
      .number()
      .int()
      .min(0)
      .optional()
      .describe("Number of characters to skip before the window (integer >= 0, default 0)"),
    maxLength: z
      .number()
      .int()
      .min(1)
      .max(4096)
      .optional()
      .describe("Number of characters to dump (integer from 1 to 4096, default 1024)"),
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
    const { global: globalName, subscripts, namespace, offset, maxLength } = args as {
      global: string;
      subscripts?: string;
      namespace?: string;
      offset?: number;
      maxLength?: number;
    };

    const ns = ctx.resolveNamespace(namespace);

    const params = new URLSearchParams();
    params.set("global", globalName);
    if (subscripts) params.set("subscripts", subscripts);
    params.set("namespace", ns);
    params.set("offset", String(offset ?? HEXDUMP_DEFAULT_OFFSET));
    params.set("maxLength", String(maxLength ?? HEXDUMP_DEFAULT_MAX_LENGTH));

    const path = `${BASE_URL}/global/dump?${params.toString()}`;

    try {
      const response = await ctx.http.get(path);
      const result = response.result as GlobalHexdumpResult;

      const node = `^${globalName}${subscripts ? `(${subscripts})` : ""}`;
      let summary =
        `${node} in ${ns}: ${result.length} characters, ${result.wide ? "wide" : "narrow"}` +
        `${result.vector ? ", $vector" : ""}, $Data ${result.dollarData}; ` +
        `showing ${result.returned} from offset ${result.offset}`;
      const structured = result.truncated ? { ...result, nextOffset: result.offset + result.returned } : result;
      if ("nextOffset" in structured) {
        summary += `; truncated, pass offset=${structured.nextOffset} to continue`;
      }
      const text = result.dump === "" ? summary : `${summary}\n\n${result.dump}`;

      return {
        content: [{ type: "text", text }],
        structuredContent: structured,
      };
    } catch (error: unknown) {
      if (error instanceof IrisApiError) {
        return {
          content: [
            {
              type: "text",
              text: `Error dumping global '^${globalName}': ${error.message}`,
            },
          ],
          isError: true,
        };
      }
      throw error;
    }
  },
};
