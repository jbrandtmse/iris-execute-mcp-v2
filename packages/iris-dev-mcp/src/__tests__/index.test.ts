import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { McpServerBase } from "@iris-mcp/shared";
import type { McpServerBaseOptions } from "@iris-mcp/shared";
import { tools } from "../tools/index.js";

// ── Tests ───────────────────────────────────────────────────────────

describe("iris-dev-mcp", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("tools/index.ts", () => {
    it("should export an array", () => {
      expect(Array.isArray(tools)).toBe(true);
    });

    it("should export the document CRUD, line-edit, compilation, intelligence, format, SQL, server, global, execute, LOC, env-diff, env-promote, test-status, test-coverage, global hex dump, and object-code tools", () => {
      expect(tools).toHaveLength(34);
      const names = tools.map((t) => t.name);
      expect(names).toContain("iris_doc_get");
      expect(names).toContain("iris_doc_put");
      expect(names).toContain("iris_doc_delete");
      expect(names).toContain("iris_doc_list");
      expect(names).toContain("iris_doc_compile");
      expect(names).toContain("iris_doc_index");
      expect(names).toContain("iris_doc_search");
      expect(names).toContain("iris_macro_info");
      expect(names).toContain("iris_doc_convert");
      expect(names).toContain("iris_doc_xml_export");
      expect(names).toContain("iris_sql_execute");
      expect(names).toContain("iris_sql_analyze");
      expect(names).toContain("iris_server_info");
      expect(names).toContain("iris_server_namespace");
      expect(names).toContain("iris_global_get");
      expect(names).toContain("iris_global_set");
      expect(names).toContain("iris_global_kill");
      expect(names).toContain("iris_global_list");
      expect(names).toContain("iris_execute_command");
      expect(names).toContain("iris_execute_classmethod");
      expect(names).toContain("iris_execute_tests");
      expect(names).toContain("iris_doc_load");
      expect(names).toContain("iris_doc_export");
      expect(names).toContain("iris_package_list");
      expect(names).toContain("iris_routine_intermediate");
      expect(names).toContain("iris_loc_count");
      expect(names).toContain("iris_env_diff");
      expect(names).toContain("iris_env_promote");
      expect(names).toContain("iris_test_status");
      expect(names).toContain("iris_doc_edit");
      expect(names).toContain("iris_sql_query");
      expect(names).toContain("iris_test_coverage");
      expect(names).toContain("iris_global_hexdump");
      expect(names).toContain("iris_routine_objcode");
    });

    it("registers iris_routine_objcode last, after iris_global_hexdump (Story 46.2; iris_global_hexdump was last, after iris_test_coverage, in Story 46.1; iris_test_coverage was last, after iris_sql_query, in Story 40.1; iris_sql_query was last, after iris_doc_edit, in Story 38.5; iris_doc_edit was last, after iris_test_status, in Story 38.4)", () => {
      expect(tools.at(-1)?.name).toBe("iris_routine_objcode");
      expect(tools.at(-2)?.name).toBe("iris_global_hexdump");
      expect(tools.at(-3)?.name).toBe("iris_test_coverage");
      expect(tools.at(-4)?.name).toBe("iris_sql_query");
      expect(tools.at(-5)?.name).toBe("iris_doc_edit");
      expect(tools.at(-6)?.name).toBe("iris_test_status");
    });

    it("should be a ToolDefinition[] accepted by McpServerBaseOptions", () => {
      const opts: McpServerBaseOptions = {
        name: "test",
        version: "0.0.0",
        tools,
      };
      expect(opts.tools).toBe(tools);
    });
  });

  describe("McpServerBase instantiation with doc tools", () => {
    it("should create a server instance with 34 package tools (+1 framework tool)", () => {
      const server = new McpServerBase({
        name: "@iris-mcp/dev",
        version: "0.0.0",
        tools,
      });
      expect(server).toBeDefined();
      // 34 package tools + the framework `iris_server_profiles` discovery tool
      // (Epic 19, decision E1 — registered on every server by the shared base).
      expect(server.toolCount).toBe(35);
    });

    it("should report all tool names", () => {
      const server = new McpServerBase({
        name: "@iris-mcp/dev",
        version: "0.0.0",
        tools,
      });
      expect(server.getToolNames()).toEqual([
        "iris_doc_get",
        "iris_doc_put",
        "iris_doc_delete",
        "iris_doc_list",
        "iris_doc_compile",
        "iris_doc_index",
        "iris_doc_search",
        "iris_macro_info",
        "iris_doc_convert",
        "iris_doc_xml_export",
        "iris_sql_execute",
        "iris_sql_analyze",
        "iris_server_info",
        "iris_server_namespace",
        "iris_global_get",
        "iris_global_set",
        "iris_global_kill",
        "iris_global_list",
        "iris_execute_command",
        "iris_execute_classmethod",
        "iris_execute_tests",
        "iris_doc_load",
        "iris_doc_export",
        "iris_package_list",
        "iris_routine_intermediate",
        "iris_loc_count",
        "iris_env_diff",
        "iris_env_promote",
        "iris_test_status",
        "iris_doc_edit",
        "iris_sql_query",
        "iris_test_coverage",
        "iris_global_hexdump",
        "iris_routine_objcode",
        // The framework discovery tool is registered last by the shared base
        // (Epic 19, decision E1), after the package's own tools.
        "iris_server_profiles",
      ]);
    });

    it("should expose the underlying MCP SDK server", () => {
      const server = new McpServerBase({
        name: "@iris-mcp/dev",
        version: "0.0.0",
        tools,
      });
      expect(server.server).toBeDefined();
    });

    it("should return a tool definition for iris_doc_get", () => {
      const server = new McpServerBase({
        name: "@iris-mcp/dev",
        version: "0.0.0",
        tools,
      });
      const tool = server.getTool("iris_doc_get");
      expect(tool).toBeDefined();
      expect(tool?.name).toBe("iris_doc_get");
    });

    it("should return undefined for unknown tool lookup", () => {
      const server = new McpServerBase({
        name: "@iris-mcp/dev",
        version: "0.0.0",
        tools,
      });
      expect(server.getTool("nonexistent")).toBeUndefined();
    });
  });
});
