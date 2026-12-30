/**
 * Tool definitions for the IRIS Development MCP server.
 *
 * Exports all tool definitions to be registered with
 * {@link McpServerBase}. Individual tool modules are imported
 * and combined into a single array.
 */

import type { ToolDefinition } from "@iris-mcp/shared";
import {
  docGetTool,
  docPutTool,
  docDeleteTool,
  docListTool,
} from "./doc.js";
import { docEditTool } from "./doc-edit.js";
import { docCompileTool } from "./compile.js";
import {
  docIndexTool,
  docSearchTool,
  macroInfoTool,
} from "./intelligence.js";
import { docConvertTool, docXmlExportTool } from "./format.js";
import { docLoadTool } from "./load.js";
import { docExportTool } from "./export.js";
import { locCountTool } from "./loc.js";
import { envDiffTool } from "./env-diff.js";
import { envPromoteTool } from "./env-promote.js";
import { packageListTool } from "./packages.js";
import { routineIntermediateTool, routineObjcodeTool } from "./routine.js";
import { sqlExecuteTool, sqlQueryTool } from "./sql.js";
import { sqlAnalyzeTool } from "./sqlAnalyze.js";
import { serverInfoTool, serverNamespaceTool } from "./server.js";
import {
  globalGetTool,
  globalSetTool,
  globalKillTool,
  globalListTool,
  globalHexdumpTool,
} from "./global.js";
import {
  executeCommandTool,
  executeClassMethodTool,
  executeTestsTool,
} from "./execute.js";
import { testStatusTool } from "./test-status.js";
import { testCoverageTool } from "./test-coverage.js";

/** All tool definitions registered by the iris-dev-mcp server. */
export const tools: ToolDefinition[] = [
  docGetTool,
  docPutTool,
  docDeleteTool,
  docListTool,
  docCompileTool,
  docIndexTool,
  docSearchTool,
  macroInfoTool,
  docConvertTool,
  docXmlExportTool,
  sqlExecuteTool,
  sqlAnalyzeTool,
  serverInfoTool,
  serverNamespaceTool,
  globalGetTool,
  globalSetTool,
  globalKillTool,
  globalListTool,
  executeCommandTool,
  executeClassMethodTool,
  executeTestsTool,
  docLoadTool,
  docExportTool,
  packageListTool,
  routineIntermediateTool,
  locCountTool,
  envDiffTool,
  envPromoteTool,
  testStatusTool,
  docEditTool,
  sqlQueryTool,
  testCoverageTool,
  globalHexdumpTool,
  routineObjcodeTool,
];
