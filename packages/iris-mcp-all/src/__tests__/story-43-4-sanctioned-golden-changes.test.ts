/**
 * Story 43.4 (DW-639; AD-15; Rules #19, #36, #59), widened by Story 42.10 (DW-560, DW-662, DW-654) - the frozen SDK v1 goldens retire
 * through one ledger of sanctioned changes.
 *
 * `fixtures/sdk-wire-golden.json` and `fixtures/sdk-handler-golden.json` are frozen captures of the SDK v1 build. They are never
 * edited and never recaptured. Every change that AD-15 sanctions to bytes they hold is one entry of
 * `fixtures/sdk-golden-sanctioned-changes.json`, and the golden tests compare the live bytes with the frozen capture plus those
 * entries (`scripts/lib/golden-sanctioned-changes.mjs`). This file keeps the ledger honest. It pins:
 *  - both frozen files byte for byte, by SHA-256;
 *  - the entries of every story by id and order (43.4 first, then 42.10, 42.11, 44.1, 44.4 and 44.7), so adding or removing one is a visible change of this file;
 *  - a shape for each sanction: how many entries it holds, which golden and operation, what the pointer may name, and
 *    whether a description entry appends (S-43.4-descriptions) or corrects (S-42.10-resend-text). A sanction with no shape fails;
 *    S-44.4-current-check holds the 15 startup inserts (Story 44.4, AC 44.4.8), three per server, written from the spec;
 *  - each entry's `old` against the value before it: the frozen value at its pointer, or the `new` of the entry before it;
 *  - that the sanctioned wire golden differs from the frozen one in exactly the rows the entries name, and the sanctioned handler golden
 *    in exactly the rows and the audit elements they name (a call entry only), every other byte as frozen;
 *  - that every sanction id is named, in backticks, in the CHANGELOG entry of its story;
 *  - the loader's refusals (a wrong `old`, an unresolvable pointer, an unknown row, a duplicate id, a no-op, a non-append, a
 *    non-canonical frozen line, a bad audit entry) on in-memory clones, and its operations (`remove` an array element, rewrite one
 *    handler row, change one member of an audit element).
 *
 * Needs no IRIS and no built dist: it reads documents only.
 */

import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import { REPO_ROOT } from "./pack-fixture";
import {
  IGNORE_CONFLICT_AFTER,
  IGNORE_CONFLICT_BEFORE,
  STORAGE_GUARD_PROPERTY,
  STORAGE_GUARD_SENTENCE,
  STORAGE_GUARD_TOOLS,
} from "./story-42-11-texts";
import { GOLDEN_RELATIVE_PATH } from "../../../../scripts/lib/sdk-wire-golden-core.mjs";
import { HANDLER_GOLDEN_RELATIVE_PATH } from "../../../../scripts/lib/sdk-handler-golden-core.mjs";
import {
  SANCTIONED_CHANGES_RELATIVE_PATH,
  applySanctionedChanges,
  readSanctionedChanges,
  readSanctionedGolden,
  validateSanctionedChanges,
  valueAt,
} from "../../../../scripts/lib/golden-sanctioned-changes.mjs";

/** SHA-256 of the frozen wire golden, committed once in 5892022. */
const FROZEN_WIRE_SHA256 = "602231cca4abe8a01af7eb04ac7acb852a16f1b841408d3b8dc2c1c3a08edbc9";
/** SHA-256 of the frozen handler golden, committed once in 5d3d9e1. */
const FROZEN_HANDLER_SHA256 = "6abbd4b30794cec908312ed2dc007a2319da2c020144bc738bfe7fd91665c869";

/** The Story 43.4 entries (wave-8 decision #24), in ledger order. */
const STORY_43_4_IDS = [
  "43.4/description/iris_env_promote@dev-main",
  "43.4/description/iris_doc_edit@dev-main",
  "43.4/description/iris_doc_edit@dev-core-preset",
  "43.4/description/iris_audit_manage@admin-main",
  "43.4/description/iris_production_control@interop-main",
  "43.4/description/iris_message_resend@interop-main",
  "43.4/governance-resource/dev",
  "43.4/governance-resource/admin",
  "43.4/governance-resource/interop",
  "43.4/governance-resource/ops",
  "43.4/governance-resource/data",
];

/** The Story 42.10 entries (wave-8 decisions #38 to #40), in ledger order: 19 annotations, 3 resend texts, 1 audit namespace. */
const STORY_42_10_IDS = [
  "42.10/annotations/iris_doc_put@dev-main",
  "42.10/annotations/iris_doc_put@dev-core-preset",
  "42.10/annotations/iris_sql_execute@dev-main",
  "42.10/annotations/iris_sql_execute@dev-core-preset",
  "42.10/annotations/iris_global_set@dev-main",
  "42.10/annotations/iris_global_set@dev-core-preset",
  "42.10/annotations/iris_execute_command@dev-main",
  "42.10/annotations/iris_execute_command@dev-core-preset",
  "42.10/annotations/iris_execute_classmethod@dev-main",
  "42.10/annotations/iris_execute_classmethod@dev-core-preset",
  "42.10/annotations/iris_doc_load@dev-main",
  "42.10/annotations/iris_doc_load@dev-core-preset",
  "42.10/annotations/iris_doc_export@dev-main",
  "42.10/annotations/iris_env_promote@dev-main",
  "42.10/annotations/iris_service_manage@admin-main",
  "42.10/annotations/iris_ldap_manage@admin-main",
  "42.10/annotations/iris_x509_manage@admin-main",
  "42.10/annotations/iris_production_item@interop-main",
  "42.10/annotations/iris_task_run@ops-main",
  "42.10/resend-text/description@interop-main",
  "42.10/resend-text/maxMessages@interop-main",
  "42.10/resend-text/confirm@interop-main",
  "42.10/audit-namespace/iris_namespace_list@admin-handler",
];

/**
 * The Story 42.11 entries (wave-8 decisions #43 to #45), in ledger order: the four `inputSchema.properties` replacements, then the four
 * description appends, each for `iris_doc_load` (main, core preset), `iris_doc_xml_export` and `iris_env_promote`.
 */
const STORY_42_11_IDS = [
  "42.11/storage-guard-schema/iris_doc_load@dev-main",
  "42.11/storage-guard-schema/iris_doc_load@dev-core-preset",
  "42.11/storage-guard-schema/iris_doc_xml_export@dev-main",
  "42.11/storage-guard-schema/iris_env_promote@dev-main",
  "42.11/storage-guard-text/iris_doc_load@dev-main",
  "42.11/storage-guard-text/iris_doc_load@dev-core-preset",
  "42.11/storage-guard-text/iris_doc_xml_export@dev-main",
  "42.11/storage-guard-text/iris_env_promote@dev-main",
];

/** The Story 44.1 entry (S-44.1-docdb-manage-text): the one sentence appended to the `iris_docdb_manage` description. */
const STORY_44_1_IDS = ["44.1/docdb-manage-text/iris_docdb_manage@data-main"];

/** The sentence Story 44.1 appends (after one space) to the `iris_docdb_manage` description, written from its spec. */
const DOCDB_REGISTER_SENTENCE =
  "'create' also registers the database's Security.DocDBs record, which every other DocDB call on that database requires, and on a database that exists without one it registers the missing record.";

/**
 * The Story 44.4 entries (S-44.4-current-check, wave-9 decision #146): the three startup requests that a `current` start's compile check
 * adds, at the indexes 6, 7 and 8 of each server's frozen six, for the five servers in the golden's order. Their values come from running the
 * built servers against the fake listener, never from this file.
 */
const STORY_44_4_IDS = [
  "iris-dev-mcp",
  "iris-admin-mcp",
  "iris-interop-mcp",
  "iris-ops-mcp",
  "iris-data-mcp",
].flatMap((server) => [6, 7, 8].map((index) => `44.4/startup/${server}@${index}`));

/**
 * The Story 44.7 entries (wave-9 decision #151), in ledger order: the `iris_docdb_property` description correction and its `inputSchema.properties`
 * replacement (S-44.7-docdb-property), the `iris_docdb_manage` description correction (S-44.7-docdb-manage-text) and the `iris_database_manage`
 * description correction plus the matching rollback note of the `provision-project-environment` prompt's rendered text (S-44.7-database-delete).
 * One row each: only the `main` session of the data and admin servers lists these tools and renders that prompt.
 */
const STORY_44_7_IDS = [
  "44.7/docdb-property-text/iris_docdb_property@data-main",
  "44.7/docdb-property-schema/iris_docdb_property@data-main",
  "44.7/docdb-manage-text/iris_docdb_manage@data-main",
  "44.7/database-delete/iris_database_manage@admin-main",
  "44.7/database-delete-prompt/provision-project-environment@admin-main",
];

/** The Story 45.2 entries (S-45.2-read-only-no-install): per server, the roster entry of `structuredContent` and the text block of the `call:server-profiles` row. */
const STORY_45_2_IDS = ["dev", "admin", "interop", "ops", "data"].flatMap((server) => [`45.2/discovery-roster/${server}`, `45.2/discovery-text/${server}`]);

/**
 * The Story 46.1 entries: `iris_global_hexdump` inserted into the dev `main` session's tools-list row (S-46.1-hexdump-tool), and the five
 * changes that a new governed tool brings to the dev server's other answers (S-46.1-hexdump-governance): its key in the discovery tool's
 * `policy` and `configSource` maps, the discovery text that carries them, the visible tool count, and the governance resource.
 */
const STORY_46_1_IDS = [
  "46.1/insert/iris_global_hexdump@dev-main",
  "46.1/discovery-text/dev",
  "46.1/discovery-policy/dev",
  "46.1/discovery-config-source/dev",
  "46.1/discovery-visible-tools/dev",
  "46.1/governance-resource/dev",
];

/**
 * The Story 46.2 entries: `iris_routine_objcode` inserted into the dev `main` session's tools-list row (S-46.2-objcode-tool), and the five
 * changes it brings to the dev server's other answers (S-46.2-objcode-governance), the same five as Story 46.1's, each applied on top of 46.1's.
 */
const STORY_46_2_IDS = [
  "46.2/insert/iris_routine_objcode@dev-main",
  "46.2/discovery-text/dev",
  "46.2/discovery-policy/dev",
  "46.2/discovery-config-source/dev",
  "46.2/discovery-visible-tools/dev",
  "46.2/governance-resource/dev",
];

/** The entry ids of each story, in the order the ledger lists the stories (landing order). */
const STORIES: Array<[string, string[]]> = [
  ["43.4", STORY_43_4_IDS],
  ["42.10", STORY_42_10_IDS],
  ["42.11", STORY_42_11_IDS],
  ["44.1", STORY_44_1_IDS],
  ["44.4", STORY_44_4_IDS],
  ["44.7", STORY_44_7_IDS],
  ["45.2", STORY_45_2_IDS],
  ["46.1", STORY_46_1_IDS],
  ["46.2", STORY_46_2_IDS],
];

/** The 13 tools Story 42.10 flips to `destructiveHint: true` (decision #39), by server. Written from the spec, never read from the ledger. */
const FLIPPED_TOOLS: Record<string, string[]> = {
  "iris-dev-mcp": [
    "iris_doc_put",
    "iris_sql_execute",
    "iris_global_set",
    "iris_execute_command",
    "iris_execute_classmethod",
    "iris_doc_load",
    "iris_doc_export",
    "iris_env_promote",
  ],
  "iris-admin-mcp": ["iris_service_manage", "iris_ldap_manage", "iris_x509_manage"],
  "iris-interop-mcp": ["iris_production_item"],
  "iris-ops-mcp": ["iris_task_run"],
};

/** The three `iris_message_resend` pointers Story 42.10 corrects (tool 21 of the interop `main` tools-list). */
const RESEND_POINTERS = [
  "/result/tools/21/description",
  "/result/tools/21/inputSchema/properties/maxMessages/description",
  "/result/tools/21/inputSchema/properties/confirm/description",
];

interface Row {
  label: string;
  line: string;
  [member: string]: unknown;
}

interface WireGolden {
  servers: Record<string, { sessions: Record<string, { rows: Row[] }> }>;
}

interface HandlerGolden {
  servers: Record<string, { startup: unknown; rows: Row[]; audit: Array<Record<string, unknown>> }>;
}

interface Change {
  id: string;
  sanction: string;
  story: string;
  golden: "wire" | "handler";
  server: string;
  session?: string;
  label?: string;
  section?: string;
  pointer: string;
  op: "replace" | "remove" | "insert";
  old?: unknown;
  new?: unknown;
  appendOnly?: boolean;
}

/** How a sanction's entries treat the text they replace: `append` only appends, `correction` replaces it, `none` is no text change. */
type TextKind = "append" | "correction" | "none";

/** The shape one sanction's entries must have. `check` returns a problem per way the entry is not that shape. */
interface Shape {
  story: string;
  count: number;
  golden: "wire" | "handler";
  op: "replace" | "remove" | "insert";
  text: TextKind;
  check: (change: Change, frozenToolName: string | undefined) => string[];
}

const sha256 = (relative: string): string => createHash("sha256").update(readFileSync(path.join(REPO_ROOT, relative))).digest("hex");
const frozenWire = JSON.parse(readFileSync(path.join(REPO_ROOT, GOLDEN_RELATIVE_PATH), "utf8")) as WireGolden;
const frozenHandler = JSON.parse(readFileSync(path.join(REPO_ROOT, HANDLER_GOLDEN_RELATIVE_PATH), "utf8")) as HandlerGolden;
/** The committed ledger as written, so that a ledger the loader refuses fails its own rows below and not this file's import. */
const changes = (JSON.parse(readFileSync(path.join(REPO_ROOT, SANCTIONED_CHANGES_RELATIVE_PATH), "utf8")) as { changes: Change[] }).changes;

/** The rows of a wire golden, keyed `server/session/label`. */
function wireRows(golden: WireGolden): Map<string, Row> {
  const rows = new Map<string, Row>();
  for (const [server, entry] of Object.entries(golden.servers)) {
    for (const [session, body] of Object.entries(entry.sessions)) {
      for (const row of body.rows) rows.set(`${server}/${session}/${row.label}`, row);
    }
  }
  return rows;
}

/** The rows of a handler golden, keyed `server/label`. */
function handlerRows(golden: HandlerGolden): Map<string, Row> {
  const rows = new Map<string, Row>();
  for (const [server, entry] of Object.entries(golden.servers)) {
    for (const row of entry.rows) rows.set(`${server}/${row.label}`, row);
  }
  return rows;
}

const keyOf = (change: Change): string =>
  change.golden === "wire" ? `${change.server}/${change.session}/${change.label}` : `${change.server}/${change.label}`;

/** The decoded tokens of RFC 6901 pointer `pointer` (the pointers of the ledger carry no `~`). */
const tokensOf = (pointer: string): string[] => pointer.slice(1).split("/");

/** The audit element an `audit` entry names, keyed `server/index`. */
const auditKeyOf = (change: Change): string => `${change.server}/${tokensOf(change.pointer)[0]}`;

type Container = Record<string, unknown> | unknown[];

/** Put the entry's `old` back at its pointer inside `root`, undoing the entry (`pointer` is relative to `root`). */
function restoreAt(root: unknown, pointer: string, change: Change): void {
  const tokens = tokensOf(pointer);
  let parent = root as Container;
  for (const token of tokens.slice(0, -1)) parent = (parent as Record<string, Container>)[token] as Container;
  const last = tokens[tokens.length - 1] as string;
  if (change.op === "insert" && Array.isArray(parent)) parent.splice(Number(last), 1);
  else if (change.op === "remove" && Array.isArray(parent)) parent.splice(Number(last), 0, structuredClone(change.old));
  else (parent as Record<string, unknown>)[last] = structuredClone(change.old);
}

/** The name of the tool at `/result/tools/<i>/...` of the frozen row that `change` names, or `undefined` when it names no tool. */
function frozenToolName(change: Change): string | undefined {
  const index = /^\/result\/tools\/(\d+)\//.exec(change.pointer)?.[1];
  const row = change.golden === "wire" ? wireRows(frozenWire).get(keyOf(change)) : undefined;
  if (index === undefined || row === undefined) return undefined;
  return (JSON.parse(row.line) as { result: { tools: Array<{ name: string }> } }).result.tools[Number(index)]?.name;
}

/** The value the frozen golden holds where `change` points; `undefined` when it holds nothing there. */
function frozenValueAt(change: Change): unknown {
  if (change.section === "audit") return valueAt(frozenHandler.servers[change.server]?.audit, change.pointer);
  const row = (change.golden === "wire" ? wireRows(frozenWire) : handlerRows(frozenHandler)).get(keyOf(change));
  return row === undefined ? undefined : valueAt(JSON.parse(row.line), change.pointer);
}

/** `[problem]` when `violated`, else no problem. */
const unmet = (violated: boolean, problem: string): string[] => (violated ? [problem] : []);

const isPlainRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * What is wrong with an `inputSchema.properties` entry of Story 42.11: `new` must be `old` (the frozen object) with the one member
 * `allowStorageRegeneration` inserted just before the framework's `server`, the Design Notes property in it, every other member
 * deep-equal to the frozen one, and, for `iris_doc_load` only, the `ignoreConflict` text corrected.
 */
function storagePropertiesProblems(change: Change, toolName: string | undefined): string[] {
  const before = change.old;
  const after = change.new;
  if (!isPlainRecord(before) || !isPlainRecord(after) || toolName === undefined) return [`${change.id}: old and new must be the properties objects of a named tool`];
  const oldKeys = Object.keys(before);
  const expectedKeys = [...oldKeys.slice(0, -1), "allowStorageRegeneration", "server"];
  const problems = [
    ...unmet(oldKeys[oldKeys.length - 1] !== "server", `${change.id}: the frozen properties end with the framework's server`),
    ...unmet(oldKeys.includes("allowStorageRegeneration"), `${change.id}: the frozen properties have no allowStorageRegeneration`),
    ...unmet(
      JSON.stringify(Object.keys(after)) !== JSON.stringify(expectedKeys),
      `${change.id}: new must be the frozen members with allowStorageRegeneration just before server (got ${Object.keys(after).join(",")})`,
    ),
    ...unmet(!isDeepStrictEqual(after["allowStorageRegeneration"], STORAGE_GUARD_PROPERTY[toolName]), `${change.id}: the new member is not the Design Notes property of ${toolName}`),
  ];
  for (const key of oldKeys) {
    const frozenMember = before[key];
    const corrected = toolName === "iris_doc_load" && key === "ignoreConflict";
    if (corrected) {
      problems.push(...unmet(!isPlainRecord(frozenMember) || frozenMember["description"] !== IGNORE_CONFLICT_BEFORE, `${change.id}: the frozen ignoreConflict text is not the one Story 42.11 corrects`));
    }
    const wanted = corrected && isPlainRecord(frozenMember) ? { ...frozenMember, description: IGNORE_CONFLICT_AFTER } : frozenMember;
    problems.push(...unmet(!isDeepStrictEqual(after[key], wanted), `${change.id}: member ${key} must be ${corrected ? "the frozen member with the corrected text" : "unchanged"}`));
  }
  return problems;
}

/** The class documents the compile check of a `current` start names (the 36-class roster of `bootstrap-classes.ts`), counted from the spec of Story 44.4. */
const CURRENT_CHECK_CLASS_COUNT = 36;

/**
 * What is wrong with a Story 44.4 startup entry, written from the spec (AC 44.4.7, AC 44.4.8): a `current` start sends, after its two
 * probe reads, a HEAD of the Atelier root (the HTTP client's CSRF pre-flight, sent before each POST while no token is held), then the dictionary query of the compile check over
 * the roster's class names (one `?` and one `parameters` name each), then one `docnames/CLS?filter=ExecuteMCPv2.` GET. The three go in
 * as indexes 6, 7 and 8 of the server's six frozen startup requests, in that order, and nowhere else.
 */
function currentCheckProblems(change: Change): string[] {
  const request = change.new as { method?: unknown; url?: unknown; body?: unknown } | undefined;
  const problems = [
    ...unmet(change.section !== "startup", `${change.id}: must address the startup array`),
    ...unmet(change.id !== `44.4/startup/${change.server}@${tokensOf(change.pointer)[0]}`, `${change.id}: the id must be 44.4/startup/<server>@<index>`),
    ...unmet(hasOwn(change, "old") || hasOwn(change, "label") || hasOwn(change, "session"), `${change.id}: an insert has no old, label or session`),
  ];
  const index = tokensOf(change.pointer)[0];
  if (index === "6") {
    problems.push(...unmet(request?.method !== "HEAD" || request.url !== "/api/atelier/" || request.body !== "", `${change.id}: index 6 is the HEAD of the Atelier root`));
  } else if (index === "7") {
    const body = typeof request?.body === "string" ? (JSON.parse(request.body) as { query?: string; parameters?: string[] }) : {};
    const marks = (body.query ?? "").match(/\?/g)?.length ?? 0;
    const names = body.parameters ?? [];
    problems.push(
      ...unmet(request?.method !== "POST" || request.url !== "/api/atelier/v8/HSCUSTOM/action/query", `${change.id}: index 7 is the POST of action/query`),
      ...unmet(
        !/^SELECT d\.ID AS ID, .* FROM %Dictionary\.ClassDefinition d LEFT JOIN %Dictionary\.CompiledClass c ON c\.ID = d\.ID WHERE d\.ID IN \(\?(, \?)*\)$/.test(body.query ?? ""),
        `${change.id}: index 7 is the dictionary query of the compile check`,
      ),
      ...unmet(Object.keys(body).sort().join(",") !== "parameters,query", `${change.id}: the body holds exactly query and parameters`),
      ...unmet(marks !== names.length || names.length !== CURRENT_CHECK_CLASS_COUNT, `${change.id}: one ? and one parameter for each of the ${CURRENT_CHECK_CLASS_COUNT} roster classes`),
      ...unmet(new Set(names).size !== names.length || names.some((name) => !/^ExecuteMCPv2\.[A-Za-z.]+$/.test(name) || name.endsWith(".cls")), `${change.id}: the parameters are distinct ExecuteMCPv2 class names without .cls`),
    );
  } else if (index === "8") {
    problems.push(
      ...unmet(request?.method !== "GET" || request.url !== "/api/atelier/v8/HSCUSTOM/docnames/CLS?filter=ExecuteMCPv2." || request.body !== "", `${change.id}: index 8 is the docnames GET of the ExecuteMCPv2 package`),
    );
  } else {
    problems.push(`${change.id}: the index must be 6, 7 or 8`);
  }
  return problems;
}

const hasOwn = (object: object, key: string): boolean => Object.prototype.hasOwnProperty.call(object, key);

/** The two members Story 45.2 adds to a roster entry of `iris_server_profiles`, in the order the server writes them (right after `dataPolicySource`). */
function rosterWithAutoInstall(entry: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(entry)) {
    out[key] = value;
    if (key === "dataPolicySource") {
      out["autoInstall"] = true;
      out["autoInstallSource"] = "default";
    }
  }
  return out;
}

/**
 * What is wrong with a Story 45.2 entry, written from the spec (AC 45.2.1): the discovery tool's roster entry gains `autoInstall` (a boolean)
 * and `autoInstallSource`, right after `dataPolicySource`, and nothing else changes. A built server with nothing configured reports `true` from
 * `default`. The change is in the `call:server-profiles` row, twice: the roster entry of `structuredContent` and the text block that carries the
 * same document (the document's text is `JSON.stringify(document, null, 2)`).
 */
function discoveryRosterProblems(change: Change): string[] {
  const problems = [
    ...unmet(change.session !== "main" || change.label !== "call:server-profiles", `${change.id}: must change the call:server-profiles row of the main session`),
    ...unmet(!/^45\.2\/discovery-(roster|text)\/[a-z]+$/.test(change.id), `${change.id}: the id must be 45.2/discovery-roster/<server> or 45.2/discovery-text/<server>`),
  ];
  if (change.pointer === "/result/structuredContent/profiles/0") {
    if (!isPlainRecord(change.old) || !isPlainRecord(change.new)) return [...problems, `${change.id}: old and new must be roster entries`];
    return [
      ...problems,
      ...unmet(hasOwn(change.old, "autoInstall"), `${change.id}: the frozen roster entry has no autoInstall`),
      ...unmet(JSON.stringify(change.new) !== JSON.stringify(rosterWithAutoInstall(change.old)), `${change.id}: new must be the frozen entry with autoInstall: true and autoInstallSource: "default" right after dataPolicySource`),
    ];
  }
  if (change.pointer === "/result/content/0/text") {
    try {
      const document = JSON.parse(String(change.old)) as { profiles: Array<Record<string, unknown>> };
      document.profiles = document.profiles.map(rosterWithAutoInstall);
      return [...problems, ...unmet(change.new !== JSON.stringify(document, null, 2), `${change.id}: new must be the frozen document text with each roster entry gaining the two members`)];
    } catch {
      return [...problems, `${change.id}: old must be the discovery document's JSON text`];
    }
  }
  return [...problems, `${change.id}: the pointer must be the roster entry of structuredContent or the text block`];
}

/** The seventeen sanctions the ledger registers, written from the specs of Stories 43.4, 42.10, 42.11, 44.1, 44.4, 44.7, 45.2, 46.1 and 46.2. */
const SANCTIONS: Record<string, Shape> = {
  "S-43.4-descriptions": {
    story: "43.4",
    count: 6,
    golden: "wire",
    op: "replace",
    text: "append",
    check: (change) => unmet(!/^\/result\/tools\/\d+\/description$/.test(change.pointer), `${change.id}: must point at a tool's description`),
  },
  "S-43.4-governance-resource": {
    story: "43.4",
    count: 5,
    golden: "wire",
    op: "remove",
    text: "none",
    check: (change) => unmet(change.pointer !== "/result/resources/1" || change.label !== "resources-list", `${change.id}: must remove /result/resources/1 of resources-list`),
  },
  "S-42.10-annotations": {
    story: "42.10",
    count: 19,
    golden: "wire",
    op: "replace",
    text: "none",
    check: (change, toolName) => [
      ...unmet(change.label !== "tools-list", `${change.id}: must change the tools-list row`),
      ...unmet(!/^\/result\/tools\/\d+\/annotations\/destructiveHint$/.test(change.pointer), `${change.id}: must point at one tool's destructiveHint`),
      ...unmet(change.old !== false || change.new !== true, `${change.id}: must flip destructiveHint from false to true`),
      ...unmet(toolName === undefined || !(FLIPPED_TOOLS[change.server] ?? []).includes(toolName), `${change.id}: the tool at its pointer (${String(toolName)}) must be one of the 13 flipped tools of its server`),
    ],
  },
  "S-42.10-resend-text": {
    story: "42.10",
    count: 3,
    golden: "wire",
    op: "replace",
    text: "correction",
    check: (change) => [
      ...unmet(change.server !== "iris-interop-mcp" || change.session !== "main" || change.label !== "tools-list", `${change.id}: must correct the interop main tools-list`),
      ...unmet(!RESEND_POINTERS.includes(change.pointer), `${change.id}: must correct tool 21 at one of the three resend text pointers`),
    ],
  },
  "S-42.10-audit-namespace": {
    story: "42.10",
    count: 1,
    golden: "handler",
    op: "replace",
    text: "none",
    check: (change) => [
      ...unmet(change.server !== "iris-admin-mcp" || change.section !== "audit" || change.pointer !== "/1/namespace", `${change.id}: must change /1/namespace of the admin audit array`),
      ...unmet(change.old !== "HSCUSTOM" || change.new !== "%SYS", `${change.id}: must change the namespace from HSCUSTOM to %SYS`),
    ],
  },
  "S-42.11-storage-guard-schema": {
    story: "42.11",
    count: 4,
    golden: "wire",
    op: "replace",
    text: "none",
    check: (change, toolName) => [
      ...unmet(change.server !== "iris-dev-mcp" || change.label !== "tools-list", `${change.id}: must change a tools-list row of the dev server`),
      ...unmet(!/^\/result\/tools\/\d+\/inputSchema\/properties$/.test(change.pointer), `${change.id}: must replace one tool's inputSchema properties object`),
      ...unmet(!(STORAGE_GUARD_TOOLS as readonly string[]).includes(String(toolName)), `${change.id}: the tool at its pointer (${String(toolName)}) must be one of the three storage-guard tools`),
      ...storagePropertiesProblems(change, toolName),
    ],
  },
  "S-42.11-storage-guard-text": {
    story: "42.11",
    count: 4,
    golden: "wire",
    op: "replace",
    text: "append",
    check: (change, toolName) => {
      const sentence = toolName === undefined ? undefined : STORAGE_GUARD_SENTENCE[toolName];
      return [
        ...unmet(change.server !== "iris-dev-mcp" || change.label !== "tools-list", `${change.id}: must append to a tools-list row of the dev server`),
        ...unmet(!/^\/result\/tools\/\d+\/description$/.test(change.pointer), `${change.id}: must point at a tool's description`),
        ...unmet(sentence === undefined, `${change.id}: the tool at its pointer (${String(toolName)}) must be one of the three storage-guard tools`),
        ...unmet(
          sentence !== undefined && change.new !== `${String(change.old)}${sentence.separator}${sentence.sentence}`,
          `${change.id}: new must be old, the spec's separator and the spec's sentence`,
        ),
      ];
    },
  },
  "S-44.1-docdb-manage-text": {
    story: "44.1",
    count: 1,
    golden: "wire",
    op: "replace",
    text: "append",
    check: (change, toolName) => [
      ...unmet(change.server !== "iris-data-mcp" || change.label !== "tools-list", `${change.id}: must append to a tools-list row of the data server`),
      ...unmet(!/^\/result\/tools\/\d+\/description$/.test(change.pointer), `${change.id}: must point at a tool's description`),
      ...unmet(toolName !== "iris_docdb_manage", `${change.id}: the tool at its pointer (${String(toolName)}) must be iris_docdb_manage`),
      ...unmet(change.new !== `${String(change.old)} ${DOCDB_REGISTER_SENTENCE}`, `${change.id}: new must be old, one space and the spec's sentence`),
    ],
  },
  "S-44.4-current-check": {
    story: "44.4",
    count: 15,
    golden: "handler",
    op: "insert",
    text: "none",
    check: (change) => currentCheckProblems(change),
  },
  "S-44.7-docdb-property": {
    story: "44.7",
    count: 2,
    golden: "wire",
    op: "replace",
    text: "correction",
    check: (change, toolName) => [
      ...unmet(change.server !== "iris-data-mcp" || change.label !== "tools-list", `${change.id}: must change a tools-list row of the data server`),
      ...unmet(toolName !== "iris_docdb_property", `${change.id}: the tool at its pointer (${String(toolName)}) must be iris_docdb_property`),
      ...docdbPropertyProblems(change),
    ],
  },
  "S-44.7-docdb-manage-text": {
    story: "44.7",
    count: 1,
    golden: "wire",
    op: "replace",
    text: "correction",
    check: (change, toolName) => [
      ...unmet(change.server !== "iris-data-mcp" || change.label !== "tools-list", `${change.id}: must change a tools-list row of the data server`),
      ...unmet(!/^\/result\/tools\/\d+\/description$/.test(change.pointer), `${change.id}: must point at a tool's description`),
      ...unmet(toolName !== "iris_docdb_manage", `${change.id}: the tool at its pointer (${String(toolName)}) must be iris_docdb_manage`),
      ...unmet(!String(change.old).includes("with optional property definitions"), `${change.id}: the frozen text is the one that claims create takes property definitions`),
      ...unmet(String(change.new).includes("property definitions") || !String(change.new).includes("'create' creates an empty document database; define its properties with iris_docdb_property."), `${change.id}: the corrected text says create makes an empty database whose properties iris_docdb_property defines`),
      ...unmet(!String(change.new).includes(DOCDB_REGISTER_SENTENCE), `${change.id}: the Story 44.1 sentence stays`),
    ],
  },
  "S-45.2-read-only-no-install": {
    story: "45.2",
    count: 10,
    golden: "wire",
    op: "replace",
    text: "correction",
    check: (change) => discoveryRosterProblems(change),
  },
  "S-46.1-hexdump-tool": {
    story: "46.1",
    count: 1,
    golden: "wire",
    op: "insert",
    text: "none",
    check: (change) => newToolProblems(change, HEXDUMP_SPEC),
  },
  "S-46.1-hexdump-governance": {
    story: "46.1",
    count: 5,
    golden: "wire",
    op: "replace",
    text: "correction",
    check: (change) => newToolGovernanceProblems(change, HEXDUMP_SPEC),
  },
  "S-46.2-objcode-tool": {
    story: "46.2",
    count: 1,
    golden: "wire",
    op: "insert",
    text: "none",
    check: (change) => newToolProblems(change, OBJCODE_SPEC),
  },
  "S-46.2-objcode-governance": {
    story: "46.2",
    count: 5,
    golden: "wire",
    op: "replace",
    text: "correction",
    check: (change) => newToolGovernanceProblems(change, OBJCODE_SPEC),
  },
  "S-44.7-database-delete": {
    story: "44.7",
    count: 2,
    golden: "wire",
    op: "replace",
    text: "correction",
    check: (change, toolName) => (change.label === "prompts-get:with-arguments" ? provisionRollbackProblems(change) : [
      ...unmet(change.server !== "iris-admin-mcp" || change.label !== "tools-list", `${change.id}: must change a tools-list row of the admin server`),
      ...unmet(!/^\/result\/tools\/\d+\/description$/.test(change.pointer), `${change.id}: must point at a tool's description`),
      ...unmet(toolName !== "iris_database_manage", `${change.id}: the tool at its pointer (${String(toolName)}) must be iris_database_manage`),
      ...unmet(
        !String(change.new).includes("dismounts it") ||
          !String(change.new).includes("IRIS.DAT and directory stay on disk") ||
          !String(change.new).includes("fails until that file is removed") ||
          !String(change.new).includes("does NOT cancel pending background work"),
        `${change.id}: the corrected text says delete dismounts, keeps IRIS.DAT and the directory, makes a create at that directory fail, and keeps the background-work note`,
      ),
    ]),
  },
};

/** What a new governed read-only tool brings to the dev server's goldens: its story, its key, its title and its inputs (written from its spec). */
interface NewToolSpec {
  /** The story that adds the tool, and its sanction ids. */
  story: string;
  /** The tool's name, its title, and the inputs of its `tools/list` entry (the framework's `server` last) with the required ones. */
  tool: string;
  title: string;
  inputs: string[];
  required: string[];
  /** The tools that earlier stories inserted before this one, so the index is the frozen row's length minus one plus this number. */
  earlierInserts: number;
}

const HEXDUMP_SPEC: NewToolSpec = {
  story: "46.1",
  tool: "iris_global_hexdump",
  title: "Hex Dump Global",
  inputs: ["global", "subscripts", "namespace", "offset", "maxLength", "server"],
  required: ["global"],
  earlierInserts: 0,
};

const OBJCODE_SPEC: NewToolSpec = {
  story: "46.2",
  tool: "iris_routine_objcode",
  title: "Object Code",
  inputs: ["name", "namespace", "offset", "maxLength", "method", "server"],
  required: ["name"],
  earlierInserts: 1,
};

/**
 * What is wrong with the tool-insert entry of a story that adds a governed read-only tool to the dev server (S-46.1-hexdump-tool,
 * S-46.2-objcode-tool), written from the spec (AC 46.1.2 and 46.2.3, AD-4, AD-7): the tool is inserted into the dev server's `main`
 * tools-list row as the tool before the framework's `iris_server_profiles` (the last), so its index is the number of tools the frozen
 * row holds minus one, plus the tools earlier stories inserted. It is read-only with all four hints and its own title and inputs.
 */
function newToolProblems(change: Change, spec: NewToolSpec): string[] {
  const tool = change.new as { name?: unknown; title?: unknown; inputSchema?: { required?: unknown; properties?: Record<string, unknown> }; annotations?: unknown } | undefined;
  const frozenRow = wireRows(frozenWire).get("iris-dev-mcp/main/tools-list");
  const frozenTools = frozenRow === undefined ? [] : (JSON.parse(frozenRow.line) as { result: { tools: Array<{ name: string }> } }).result.tools;
  const index = frozenTools.length - 1 + spec.earlierInserts;
  const id = `${spec.story}/insert/${spec.tool}@dev-main`;
  return [
    ...unmet(change.server !== "iris-dev-mcp" || change.session !== "main" || change.label !== "tools-list", `${change.id}: must insert into the dev server's main tools-list row`),
    ...unmet(change.id !== id, `${change.id}: the id must be ${id}`),
    ...unmet(hasOwn(change, "old"), `${change.id}: an insert has no old`),
    ...unmet(change.pointer !== `/result/tools/${index}`, `${change.id}: the tool goes just before the framework's iris_server_profiles (index ${index})`),
    ...unmet(frozenTools.at(-1)?.name !== "iris_server_profiles", `${change.id}: the frozen row ends with the framework's iris_server_profiles`),
    ...unmet(frozenTools.some((entry) => entry.name === spec.tool), `${change.id}: the frozen row does not hold the tool`),
    ...unmet(tool?.name !== spec.tool || tool.title !== spec.title, `${change.id}: the tool is ${spec.tool}, titled ${spec.title}`),
    ...unmet(
      JSON.stringify(tool?.annotations) !== JSON.stringify({ readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }),
      `${change.id}: read-only with all four hints`,
    ),
    ...unmet(
      JSON.stringify(Object.keys(tool?.inputSchema?.properties ?? {})) !== JSON.stringify(spec.inputs) ||
        JSON.stringify(tool?.inputSchema?.required) !== JSON.stringify(spec.required),
      `${change.id}: the inputs are ${spec.inputs.join(", ")} and only ${spec.required.join(", ")} is required`,
    ),
  ];
}

/** `members` with the entry `[key, value]` inserted just before the framework's `iris_server_profiles`, the last member. */
function withToolKey(members: Record<string, unknown>, key: string, value: unknown): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [member, memberValue] of Object.entries(members)) {
    if (member === "iris_server_profiles") out[key] = value;
    out[member] = memberValue;
  }
  return out;
}

/** The discovery document / governance document `document` with the new key of `tool` in its policy and configSource maps. */
function withToolGovernance(document: Record<string, unknown>, where: Record<string, unknown>, tool: string): Record<string, unknown> {
  const policy = where["policy"] as Record<string, unknown>;
  const configSource = where["configSource"] as Record<string, unknown>;
  where["policy"] = withToolKey(policy, tool, true);
  where["configSource"] = withToolKey(configSource, tool, "default");
  return document;
}

/**
 * What is wrong with one governance entry of a story that adds a governed read-only tool (S-46.1-hexdump-governance,
 * S-46.2-objcode-governance), written from the spec (AD-4, AD-6): the tool adds its governance key, enabled by default (`true`, source
 * `default`), just before the framework's `iris_server_profiles` in the `policy` and `configSource` maps of the dev server's discovery
 * document and governance resource, and raises the visible tool count by one. The two text entries are the JSON texts that carry those
 * maps (the discovery text is `JSON.stringify(document, null, 2)`, the resource text is `JSON.stringify(document)`); each is the old text
 * with exactly those changes.
 */
function newToolGovernanceProblems(change: Change, spec: NewToolSpec): string[] {
  const problems = [
    ...unmet(change.server !== "iris-dev-mcp" || change.session !== "main", `${change.id}: must change the dev server's main session`),
    ...unmet(hasOwn(change, "section") || hasOwn(change, "appendOnly"), `${change.id}: a plain row change`),
  ];
  const parsed = (text: unknown): Record<string, unknown> => JSON.parse(String(text)) as Record<string, unknown>;
  const id = (name: string): string => `${spec.story}/${name}/dev`;
  switch (change.id) {
    case id("discovery-policy"):
    case id("discovery-config-source"): {
      const policy = change.id.includes("policy");
      const expected = withToolKey(change.old as Record<string, unknown>, spec.tool, policy ? true : "default");
      return [
        ...problems,
        ...unmet(change.label !== "call:server-profiles", `${change.id}: must change the call:server-profiles row`),
        ...unmet(
          change.pointer !== `/result/structuredContent/governance/${policy ? "policy" : "configSource"}`,
          `${change.id}: must replace the ${policy ? "policy" : "configSource"} map of the governance block`,
        ),
        ...unmet(Object.keys(change.old as object).at(-1) !== "iris_server_profiles" || hasOwn(change.old as object, spec.tool), `${change.id}: the earlier map ends with iris_server_profiles and lacks the key`),
        ...unmet(JSON.stringify(change.new) !== JSON.stringify(expected), `${change.id}: new must be the old map with the key just before iris_server_profiles (${policy ? "true" : '"default"'})`),
      ];
    }
    case id("discovery-visible-tools"):
      return [
        ...problems,
        ...unmet(change.label !== "call:server-profiles" || change.pointer !== "/result/structuredContent/toolVisibility/visibleTools", `${change.id}: must change the visible tool count of the discovery document`),
        ...unmet(typeof change.old !== "number" || change.new !== change.old + 1, `${change.id}: new must be old + 1`),
      ];
    case id("discovery-text"): {
      const document = parsed(change.old);
      const governance = document["governance"] as Record<string, unknown>;
      withToolGovernance(document, governance, spec.tool);
      (document["toolVisibility"] as { visibleTools: number }).visibleTools += 1;
      return [
        ...problems,
        ...unmet(change.label !== "call:server-profiles" || change.pointer !== "/result/content/0/text", `${change.id}: must change the text block of the call:server-profiles row`),
        ...unmet(change.new !== JSON.stringify(document, null, 2), `${change.id}: new must be the old document text with the two keys and the visible count + 1`),
      ];
    }
    case id("governance-resource"): {
      const document = parsed(change.old);
      withToolGovernance(document, document, spec.tool);
      return [
        ...problems,
        ...unmet(change.label !== "resources-read:default" || change.pointer !== "/result/contents/0/text", `${change.id}: must change the text of the default governance resource`),
        ...unmet(change.new !== JSON.stringify(document), `${change.id}: new must be the old resource text with the two keys`),
      ];
    }
    default:
      return [...problems, `${change.id}: not a registered S-${spec.story}-${spec.tool} governance entry`];
  }
}

/** The rollback sentence the `provision-project-environment` prompt gains after each database delete (S-44.7-database-delete). */
const PROVISION_ROLLBACK_SENTENCE =
  "Delete keeps the database's IRIS.DAT in its directory, so a later create at the same directory fails until that file is removed by hand; retry with a new directory instead.";

/**
 * What is wrong with the S-44.7-database-delete entry on the `provision-project-environment` prompt: it rewrites the rendered text of
 * the admin `main` session's `prompts-get:with-arguments` row, and the only change is the rollback sentence after each of the two
 * database deletes (steps 1 and 2); every other byte of the text is as frozen.
 */
function provisionRollbackProblems(change: Change): string[] {
  const before = String(change.old);
  const after = String(change.new);
  const expected = before.replace(
    /(\*Rollback: `iris_database_manage` action 'delete' with `name: "demo(?:DATA|CODE)"`\.)\*/g,
    `$1 ${PROVISION_ROLLBACK_SENTENCE}*`,
  );
  return [
    ...unmet(change.server !== "iris-admin-mcp" || change.session !== "main", `${change.id}: must change the admin server's main session`),
    ...unmet(change.pointer !== "/result/messages/0/content/text", `${change.id}: must point at the rendered prompt text`),
    ...unmet(expected === before, `${change.id}: the frozen text has the two database rollback notes`),
    ...unmet(after !== expected, `${change.id}: new must be the frozen text with the rollback sentence after each database delete, and nothing else changed`),
  ];
}

/**
 * What is wrong with one S-44.7-docdb-property entry, written from the spec of Story 44.7 (Design Notes, Decisions): the description
 * entry says `create` fills the property from `path` (default `$.<property>`), that earlier documents are not filled in until saved
 * again, and what `index` does; the schema entry is the frozen properties object plus exactly one new member, `path`, a string of at
 * least one character, just before `namespace`, with every other member as frozen.
 */
function docdbPropertyProblems(change: Change): string[] {
  if (/^\/result\/tools\/\d+\/description$/.test(change.pointer)) {
    const text = String(change.new);
    return [
      ...unmet(!String(change.old).includes("'index' creates an index on a property for faster queries."), `${change.id}: the frozen text is the one that claims index creates an index`),
      ...unmet(!text.includes("'path'") || !text.includes("'$.<property>'"), `${change.id}: create is filled from 'path', default '$.<property>'`),
      ...unmet(!text.includes("saved again"), `${change.id}: documents saved before the property exists are not filled in until saved again`),
      ...unmet(!text.includes("DocDB indexes every property it creates"), `${change.id}: DocDB indexes every property it creates`),
      ...unmet(!text.includes("'index' reports an existing property as indexed without writing anything, and creates a property that does not exist yet"), `${change.id}: what index does`),
      ...unmet(text.includes("creates an index on a property for faster queries"), `${change.id}: the false claim is gone`),
    ];
  }
  if (!/^\/result\/tools\/\d+\/inputSchema\/properties$/.test(change.pointer)) return [`${change.id}: must point at the description or the inputSchema properties`];
  const before = change.old;
  const after = change.new;
  if (!isPlainRecord(before) || !isPlainRecord(after)) return [`${change.id}: old and new must be properties objects`];
  const keys = Object.keys(after);
  const path = after["path"];
  return [
    ...unmet(keys.join(",") !== "action,database,property,type,path,namespace,server", `${change.id}: the members are the frozen ones plus path, just before namespace`),
    ...unmet(!isPlainRecord(path) || path["type"] !== "string" || path["minLength"] !== 1 || typeof path["description"] !== "string", `${change.id}: path is a string of at least one character with a description`),
    ...Object.keys(before).flatMap((key) => unmet(!isDeepStrictEqual(after[key], before[key]), `${change.id}: member ${key} must be as frozen`)),
  ];
}

/**
 * What is wrong with how `entries` use `shapes`: a sanction with no shape, an entry that is not its sanction's story, golden or
 * operation, an append that is not marked `appendOnly`, a correction under an append-only sanction or an append mark on a sanction that
 * does not append, an entry the sanction's own check refuses, and a sanction whose entry count is not the registered one.
 */
function shapeProblems(entries: Change[], shapes: Record<string, Shape>, toolNameOf: (change: Change) => string | undefined): string[] {
  const problems: string[] = [];
  const seen = new Map<string, number>();
  for (const change of entries) {
    const shape = shapes[change.sanction];
    if (shape === undefined) {
      problems.push(`${change.id}: the sanction ${change.sanction} has no registered shape`);
      continue;
    }
    seen.set(change.sanction, (seen.get(change.sanction) ?? 0) + 1);
    if (change.story !== shape.story) problems.push(`${change.id}: story ${change.story}, but ${change.sanction} belongs to Story ${shape.story}`);
    if (change.golden !== shape.golden) problems.push(`${change.id}: golden ${change.golden}, but ${change.sanction} changes the ${shape.golden} golden`);
    if (change.op !== shape.op) problems.push(`${change.id}: op ${change.op}, but ${change.sanction} uses ${shape.op}`);
    if (shape.text === "append" && change.appendOnly !== true) problems.push(`${change.id}: ${change.sanction} only appends, so its entry must be appendOnly (a correction is refused)`);
    if (shape.text !== "append" && change.appendOnly === true) problems.push(`${change.id}: ${change.sanction} does not append, so its entry must not be appendOnly`);
    problems.push(...shape.check(change, toolNameOf(change)));
  }
  for (const [sanction, shape] of Object.entries(shapes)) {
    if ((seen.get(sanction) ?? 0) !== shape.count) problems.push(`${sanction}: ${seen.get(sanction) ?? 0} entries, registered ${shape.count}`);
  }
  return problems;
}

/** An in-memory wire change that is valid until a test breaks one member. */
const GOOD_WIRE_CHANGE: Change = {
  id: "t/good",
  sanction: "S-43.4-descriptions",
  story: "43.4",
  golden: "wire",
  server: "iris-admin-mcp",
  session: "main",
  label: "tools-list",
  pointer: "/result/tools/25/description",
  op: "replace",
  old: (JSON.parse(wireRows(frozenWire).get("iris-admin-mcp/main/tools-list")!.line) as { result: { tools: Array<{ description: string }> } }).result.tools[25]!.description,
  new: "replacement",
};

/** An in-memory handler audit change that is valid until a test breaks one member. */
const GOOD_AUDIT_CHANGE: Change = {
  id: "t/audit",
  sanction: "S-42.10-audit-namespace",
  story: "42.10",
  golden: "handler",
  server: "iris-admin-mcp",
  section: "audit",
  pointer: "/1/namespace",
  op: "replace",
  old: "HSCUSTOM",
  new: "%SYS",
};

/** An in-memory wire tools-list insert that is valid until a test breaks one member. */
const GOOD_TOOL_INSERT: Change = {
  id: "t/tool",
  sanction: "S-46.1-hexdump-tool",
  story: "46.1",
  golden: "wire",
  server: "iris-dev-mcp",
  session: "main",
  label: "tools-list",
  pointer: "/result/tools/0",
  op: "insert",
  new: { name: "iris_probe_tool", title: "Probe", inputSchema: { type: "object", properties: {} } },
};

/** An in-memory handler startup insert that is valid until a test breaks one member. */
const GOOD_STARTUP_CHANGE: Change = {
  id: "t/startup",
  sanction: "S-44.4-current-check",
  story: "44.4",
  golden: "handler",
  server: "iris-admin-mcp",
  section: "startup",
  pointer: "/6",
  op: "insert",
  new: { method: "HEAD", url: "/api/atelier/", body: "" },
};

describe("the frozen goldens", () => {
  it("sdk-wire-golden.json is byte-unchanged", () => {
    expect(sha256(GOLDEN_RELATIVE_PATH)).toBe(FROZEN_WIRE_SHA256);
  });

  it("sdk-handler-golden.json is byte-unchanged", () => {
    expect(sha256(HANDLER_GOLDEN_RELATIVE_PATH)).toBe(FROZEN_HANDLER_SHA256);
  });
});

describe("the ledger", () => {
  it("passes the loader's own validation: the schema, unique ids, no no-op, and appends that append", () => {
    expect(() => readSanctionedChanges(REPO_ROOT)).not.toThrow();
    expect(readSanctionedChanges(REPO_ROOT)).toHaveLength(changes.length);
  });

  it("holds the entries of Story 43.4, then Story 42.10, then Story 42.11, then Story 44.1, then Story 44.4, then Story 44.7, then Story 45.2, then Story 46.1, then Story 46.2, each story's ids in order, and no other entry", () => {
    expect(changes.map((change) => change.id)).toEqual(STORIES.flatMap(([, ids]) => ids));
    for (const [story, ids] of STORIES) {
      expect(changes.filter((change) => change.story === story).map((change) => change.id), `Story ${story}`).toEqual(ids);
    }
    expect(STORY_43_4_IDS).toHaveLength(11);
    expect(STORY_42_10_IDS).toHaveLength(23);
    expect(STORY_42_11_IDS).toHaveLength(8);
    expect(STORY_44_1_IDS).toHaveLength(1);
    expect(STORY_44_4_IDS).toHaveLength(15);
    expect(STORY_44_7_IDS).toHaveLength(5);
    expect(STORY_45_2_IDS).toHaveLength(10);
    expect(STORY_46_1_IDS).toHaveLength(6);
    expect(STORY_46_2_IDS).toHaveLength(6);
    expect(SANCTIONED_CHANGES_RELATIVE_PATH).toBe("packages/iris-mcp-all/src/__tests__/fixtures/sdk-golden-sanctioned-changes.json");
  });

  it("every entry's old is the value before it: the frozen value at its pointer, or the new value of the entry before it for that pointer", () => {
    const lastNew = new Map<string, unknown>();
    // A tools-list insert has no old: it adds a tool the frozen row never held.
    for (const change of changes.filter((candidate) => candidate.section !== "startup" && candidate.op !== "insert")) {
      const row = change.section === "audit" ? change.server : keyOf(change);
      const chain = `${change.golden}|${change.section ?? "rows"}|${row}|${change.pointer}`;
      const expected = lastNew.has(chain) ? lastNew.get(chain) : frozenValueAt(change);
      expect(expected, `${change.id}: the frozen golden holds something at ${change.pointer}`).not.toBeUndefined();
      expect(change.old, `${change.id}: old`).toEqual(expected);
      lastNew.set(chain, change.new);
    }
  });

  it("no entry is a no-op, and a description entry under S-43.4-descriptions only appends a sentence that names the dialog", () => {
    for (const change of changes) {
      if (change.op === "replace") expect(change.new, `${change.id}: new differs from old`).not.toEqual(change.old);
      else if (change.op === "insert") expect(Object.prototype.hasOwnProperty.call(change, "old"), `${change.id}: an insert carries no old`).toBe(false);
      else expect(Object.prototype.hasOwnProperty.call(change, "new"), `${change.id}: a remove carries no new`).toBe(false);
    }
    for (const change of changes.filter((candidate) => candidate.sanction === "S-43.4-descriptions")) {
      expect(change.op, change.id).toBe("replace");
      expect(change.appendOnly, change.id).toBe(true);
      expect(change.pointer, change.id).toMatch(/^\/result\/tools\/\d+\/description$/);
      const before = change.old as string;
      const after = change.new as string;
      expect(after.startsWith(before), `${change.id}: new starts with old`).toBe(true);
      expect(after.length, `${change.id}: new is longer`).toBeGreaterThan(before.length);
      const suffix = after.slice(before.length);
      expect(suffix, `${change.id}: the appended sentence names form elicitation`).toContain("form elicitation");
      expect(suffix, `${change.id}: the appended sentence names the refusal`).toContain("CONFIRMATION_DECLINED");
    }
    for (const change of changes.filter((candidate) => candidate.sanction === "S-43.4-governance-resource")) {
      expect(change.op, change.id).toBe("remove");
      expect(change.pointer, change.id).toBe("/result/resources/1");
      expect(change.label, change.id).toBe("resources-list");
    }
  });

  it("each server's startup entries insert at an index inside the array as it stands, in file order, and the frozen startup holds six requests", () => {
    for (const [server, session] of Object.entries(frozenHandler.servers)) {
      const frozenLength = (session.startup as unknown[]).length;
      expect(frozenLength, `${server}: the frozen startup`).toBe(6);
      let length = frozenLength;
      for (const change of changes.filter((candidate) => candidate.section === "startup" && candidate.server === server)) {
        expect(change.op, change.id).toBe("insert");
        expect(Number(tokensOf(change.pointer)[0]), `${change.id}: the index is in range`).toBeLessThanOrEqual(length);
        length += 1;
      }
      expect(length, `${server}: three requests inserted`).toBe(frozenLength + 3);
    }
    expect(changes.filter((candidate) => candidate.section === "startup").map((candidate) => candidate.golden)).toEqual(Array(15).fill("handler"));
  });

  it("every sanction is registered with a shape, and each entry has its sanction's shape (an append appends, a correction is registered as one)", () => {
    expect(shapeProblems(changes, SANCTIONS, frozenToolName)).toEqual([]);
    expect(Object.keys(SANCTIONS).sort()).toEqual([...new Set(changes.map((change) => change.sanction))].sort());
  });

  it("S-42.10-annotations holds one entry for each flipped tool in each frozen tools-list row that lists it, and none for any other tool", () => {
    const expected: string[] = [];
    for (const [key, row] of wireRows(frozenWire)) {
      if (!key.endsWith("/tools-list")) continue;
      const [server, session] = key.split("/") as [string, string];
      const listed = (JSON.parse(row.line) as { result: { tools: Array<{ name: string }> } }).result.tools.map((tool) => tool.name);
      for (const tool of FLIPPED_TOOLS[server] ?? []) if (listed.includes(tool)) expected.push(`${server}/${session}/${tool}`);
    }
    const entered = changes.filter((change) => change.sanction === "S-42.10-annotations").map((change) => `${change.server}/${change.session}/${frozenToolName(change)}`);
    expect(entered.sort()).toEqual(expected.sort());
    expect(expected).toHaveLength(19);
  });

  it("each Story 42.11 sanction holds one entry for each storage-guard tool in each frozen dev tools-list row that lists it, and none for any other tool", () => {
    const expected: string[] = [];
    for (const [key, row] of wireRows(frozenWire)) {
      if (!key.startsWith("iris-dev-mcp/") || !key.endsWith("/tools-list")) continue;
      const session = key.split("/")[1] as string;
      const listed = (JSON.parse(row.line) as { result: { tools: Array<{ name: string }> } }).result.tools.map((tool) => tool.name);
      for (const tool of STORAGE_GUARD_TOOLS) if (listed.includes(tool)) expected.push(`${session}/${tool}`);
    }
    for (const sanction of ["S-42.11-storage-guard-schema", "S-42.11-storage-guard-text"]) {
      const entered = changes.filter((change) => change.sanction === sanction).map((change) => `${change.session}/${frozenToolName(change)}`);
      expect(entered.sort(), sanction).toEqual([...expected].sort());
    }
    expect(expected).toHaveLength(4);
  });

  it("a Story 42.11 schema entry holds the frozen properties as old, and the frozen properties lack the new member", () => {
    for (const change of changes.filter((candidate) => candidate.sanction === "S-42.11-storage-guard-schema")) {
      const old = change.old as Record<string, unknown>;
      expect(Object.keys(old), `${change.id}: the frozen properties do not have the parameter`).not.toContain("allowStorageRegeneration");
      expect(old, `${change.id}: old is the frozen object`).toEqual(frozenValueAt(change));
      expect(Object.keys(old).at(-1), `${change.id}: the framework's server is last`).toBe("server");
    }
  });

  it("the Story 42.11 shape checks fail on a member after server, a changed member, a wrong text, a wrong separator and a wrong tool", () => {
    const schemaEntry = changes.find((change) => change.id === "42.11/storage-guard-schema/iris_doc_xml_export@dev-main")!;
    const properties = schemaEntry.new as Record<string, unknown>;
    const { allowStorageRegeneration, server, ...others } = properties;
    const afterServer = { ...others, server, allowStorageRegeneration };
    const textEntry = changes.find((change) => change.id === "42.11/storage-guard-text/iris_doc_xml_export@dev-main")!;
    const problemsOf = (entry: Change): string => shapeProblems(changes.map((change) => (change.id === entry.id ? entry : change)), SANCTIONS, frozenToolName).join("\n");

    expect(problemsOf({ ...schemaEntry, new: afterServer })).toContain("must be the frozen members with allowStorageRegeneration just before server");
    expect(problemsOf({ ...schemaEntry, new: { ...properties, action: { type: "string" } } })).toContain("member action must be unchanged");
    expect(problemsOf({ ...schemaEntry, new: { ...properties, allowStorageRegeneration: { description: "x", type: "boolean" } } })).toContain("the new member is not the Design Notes property");
    expect(problemsOf({ ...textEntry, new: `${String(textEntry.old)}\n\n${STORAGE_GUARD_SENTENCE["iris_doc_xml_export"]!.sentence}` })).toContain("new must be old, the spec's separator and the spec's sentence");
    expect(problemsOf({ ...textEntry, new: `${String(textEntry.old)}${STORAGE_GUARD_SENTENCE["iris_doc_xml_export"]!.separator}x` })).toContain("new must be old, the spec's separator and the spec's sentence");
    expect(problemsOf({ ...schemaEntry, pointer: "/result/tools/0/inputSchema/properties" })).toContain("must be one of the three storage-guard tools");
  });

  it("the shape check fails on an unregistered sanction, a correction under an append-only sanction, a wrong story and a wrong count", () => {
    const entry = changes.find((change) => change.id === "42.10/resend-text/description@interop-main")!;
    const none = (): undefined => undefined;
    expect(shapeProblems([{ ...entry, sanction: "S-42.10-unregistered" }], SANCTIONS, none)).toContain(
      "42.10/resend-text/description@interop-main: the sanction S-42.10-unregistered has no registered shape",
    );
    const asAppend = { ...SANCTIONS, "S-42.10-resend-text": { ...SANCTIONS["S-42.10-resend-text"]!, text: "append" as const } };
    expect(shapeProblems(changes, asAppend, frozenToolName).join("\n")).toContain("42.10/resend-text/description@interop-main: S-42.10-resend-text only appends");
    const appendEntry = changes.find((change) => change.id === "43.4/description/iris_audit_manage@admin-main")!;
    const { appendOnly: _appendOnly, ...asCorrection } = appendEntry;
    expect(shapeProblems(changes.map((change) => (change === appendEntry ? asCorrection : change)), SANCTIONS, frozenToolName).join("\n")).toContain(
      "43.4/description/iris_audit_manage@admin-main: S-43.4-descriptions only appends",
    );
    expect(shapeProblems(changes.map((change) => (change === entry ? { ...entry, story: "43.4" } : change)), SANCTIONS, frozenToolName)).toContain(
      "42.10/resend-text/description@interop-main: story 43.4, but S-42.10-resend-text belongs to Story 42.10",
    );
    const audit = changes.find((change) => change.id === "42.10/audit-namespace/iris_namespace_list@admin-handler")!;
    expect(shapeProblems(changes.filter((change) => change !== audit), SANCTIONS, frozenToolName)).toContain("S-42.10-audit-namespace: 0 entries, registered 1");
    const flipped = changes.find((change) => change.id === "42.10/annotations/iris_task_run@ops-main")!;
    expect(shapeProblems(changes.map((change) => (change === flipped ? { ...flipped, server: "iris-dev-mcp" } : change)), SANCTIONS, frozenToolName).join("\n")).toContain(
      "42.10/annotations/iris_task_run@ops-main: the tool at its pointer",
    );
  });
});

describe("the sanctioned goldens", () => {
  it("the wire golden differs from the frozen one in exactly the rows the entries name, every other row and every other field as frozen", () => {
    const sanctioned = readSanctionedGolden(REPO_ROOT, "wire") as WireGolden;
    const before = wireRows(frozenWire);
    const after = wireRows(sanctioned);
    expect([...after.keys()]).toEqual([...before.keys()]);
    const named = new Set(changes.filter((change) => change.golden === "wire").map(keyOf));
    const differing = [...before.keys()].filter((key) => before.get(key)!.line !== after.get(key)!.line);
    expect(differing.sort()).toEqual([...named].sort());
    for (const key of before.keys()) {
      const { line: frozenLine, ...frozenRest } = before.get(key)!;
      const { line: sanctionedLine, ...sanctionedRest } = after.get(key)!;
      expect(sanctionedRest, `${key}: no field but line moves`).toEqual(frozenRest);
      if (!named.has(key)) expect(sanctionedLine, `${key}: the line is the frozen one`).toBe(frozenLine);
    }
    for (const key of named) {
      const line = after.get(key)!.line;
      expect(JSON.stringify(JSON.parse(line)), `${key}: the sanctioned line is canonical JSON`).toBe(line);
    }
    const { servers: frozenServers, ...frozenHeader } = frozenWire as WireGolden & Record<string, unknown>;
    const { servers: sanctionedServers, ...sanctionedHeader } = sanctioned as WireGolden & Record<string, unknown>;
    expect(sanctionedHeader).toEqual(frozenHeader);
    expect(Object.keys(sanctionedServers)).toEqual(Object.keys(frozenServers));
  });

  it("the handler golden differs from the frozen one in exactly the rows and the audit elements the entries name, and only in the members they name", () => {
    const sanctioned = readSanctionedGolden(REPO_ROOT, "handler") as HandlerGolden;
    const handlerChanges = changes.filter((change) => change.golden === "handler");
    const namedRows = new Set(handlerChanges.filter((change) => change.section === undefined).map(keyOf));
    const namedAudit = new Set(handlerChanges.filter((change) => change.section === "audit").map(auditKeyOf));
    expect(namedAudit.size, "the ledger names an audit element").toBeGreaterThan(0);
    const { servers: frozenServers, ...frozenHeader } = frozenHandler as HandlerGolden & Record<string, unknown>;
    const { servers: sanctionedServers, ...sanctionedHeader } = sanctioned as HandlerGolden & Record<string, unknown>;
    expect(sanctionedHeader).toEqual(frozenHeader);
    expect(Object.keys(sanctionedServers)).toEqual(Object.keys(frozenServers));

    for (const [server, frozenSession] of Object.entries(frozenHandler.servers)) {
      const session = sanctioned.servers[server]!;
      // The startup requests are the frozen ones plus the entries' inserts, each at the index its pointer names, in file order.
      const startup = structuredClone(frozenSession.startup) as unknown[];
      for (const change of handlerChanges.filter((candidate) => candidate.section === "startup" && candidate.server === server)) {
        startup.splice(Number(tokensOf(change.pointer)[0]), 0, change.new);
      }
      expect(session.startup, `${server}: the startup requests are the frozen ones with the entries' inserts`).toEqual(startup);
      const insertedHere = handlerChanges.filter((candidate) => candidate.section === "startup" && candidate.server === server).length;
      expect((session.startup as unknown[]).length, `${server}: nothing but the entries' requests was added`).toBe((frozenSession.startup as unknown[]).length + insertedHere);
      expect(session.rows.map((row) => row.label), `${server}: the same rows`).toEqual(frozenSession.rows.map((row) => row.label));
      for (const [index, frozenRow] of frozenSession.rows.entries()) {
        const key = `${server}/${frozenRow.label}`;
        const { line: frozenLine, ...frozenRest } = frozenRow;
        const { line: sanctionedLine, ...sanctionedRest } = session.rows[index]!;
        expect(sanctionedRest, `${key}: no field but line moves`).toEqual(frozenRest);
        if (!namedRows.has(key)) expect(sanctionedLine, `${key}: the line is the frozen one`).toBe(frozenLine);
      }
      expect(session.audit, `${server}: the same number of audit elements`).toHaveLength(frozenSession.audit.length);
      for (const [index, frozenElement] of frozenSession.audit.entries()) {
        const key = `${server}/${index}`;
        const now = session.audit[index]!;
        if (!namedAudit.has(key)) {
          expect(now, `${key}: the audit element is the frozen one`).toEqual(frozenElement);
          continue;
        }
        expect(frozenElement, `${key}: a named audit element is a call entry`).toHaveProperty("seq");
        expect(now, `${key}: the named audit element moved`).not.toEqual(frozenElement);
        const restored = structuredClone(now);
        for (const change of handlerChanges.filter((candidate) => candidate.section === "audit" && auditKeyOf(candidate) === key).reverse()) {
          const member = `/${tokensOf(change.pointer).slice(1).join("/")}`;
          expect(valueAt(restored, member), `${change.id}: the sanctioned element holds new`).toEqual(change.new);
          restoreAt(restored, member, change);
        }
        expect(restored, `${key}: with the named members restored the element is the frozen one`).toEqual(frozenElement);
      }
    }
  });

  it("with every entry undone in reverse order, each named wire row is the frozen one, so no entry moved anything but its own value", () => {
    const sanctioned = wireRows(readSanctionedGolden(REPO_ROOT, "wire") as WireGolden);
    const frozen = wireRows(frozenWire);
    const wireChanges = changes.filter((candidate) => candidate.golden === "wire");
    for (const key of new Set(wireChanges.map(keyOf))) {
      const now = JSON.parse(sanctioned.get(key)!.line) as unknown;
      const then = JSON.parse(frozen.get(key)!.line) as unknown;
      for (const change of wireChanges.filter((candidate) => keyOf(candidate) === key).reverse()) {
        if (change.op === "replace" || change.op === "insert") expect(valueAt(now, change.pointer), `${change.id}: the sanctioned row holds new`).toEqual(change.new);
        else expect(valueAt(now, change.pointer), `${change.id}: the removed value is gone`).not.toEqual(change.old);
        restoreAt(now, change.pointer, change);
      }
      expect(now, `${key}: with the entries undone the row is the frozen one`).toEqual(then);
    }
  });
});

describe("the CHANGELOG names every sanction", () => {
  const changelog = readFileSync(path.join(REPO_ROOT, "CHANGELOG.md"), "utf8");

  /** The CHANGELOG entry whose heading names `Story <story>:`, up to the next `## ` heading; `undefined` when there is none. */
  function entryOf(text: string, story: string): string | undefined {
    const heading = new RegExp(`^## [^\\n]*Story ${story.replace(".", "\\.")}:[^\\n]*$`, "m").exec(text);
    if (heading === null) return undefined;
    const start = heading.index;
    const next = text.indexOf("\n## ", start + 1);
    return text.slice(start, next === -1 ? undefined : next);
  }

  /** What is missing from `text` for the (story, sanction) pairs of `entries`: the story's entry, or a sanction id in backticks. */
  function changelogProblems(entries: Change[], text: string): string[] {
    const problems: string[] = [];
    for (const pair of new Set(entries.map((change) => `${change.story} ${change.sanction}`))) {
      const [story, sanction] = pair.split(" ") as [string, string];
      const entry = entryOf(text, story);
      if (entry === undefined) problems.push(`${sanction}: the CHANGELOG has no entry whose heading names Story ${story}:`);
      else if (!entry.includes(`\`${sanction}\``)) problems.push(`${sanction}: the Story ${story} entry of the CHANGELOG does not name it in backticks`);
    }
    return problems;
  }

  it("each sanction id appears, in backticks, in the entry of its story", () => {
    const pairs = [...new Set(changes.map((change) => `${change.story} ${change.sanction}`))];
    expect(pairs.sort()).toEqual([
      "42.10 S-42.10-annotations",
      "42.10 S-42.10-audit-namespace",
      "42.10 S-42.10-resend-text",
      "42.11 S-42.11-storage-guard-schema",
      "42.11 S-42.11-storage-guard-text",
      "43.4 S-43.4-descriptions",
      "43.4 S-43.4-governance-resource",
      "44.1 S-44.1-docdb-manage-text",
      "44.4 S-44.4-current-check",
      "44.7 S-44.7-database-delete",
      "44.7 S-44.7-docdb-manage-text",
      "44.7 S-44.7-docdb-property",
      "45.2 S-45.2-read-only-no-install",
      "46.1 S-46.1-hexdump-governance",
      "46.1 S-46.1-hexdump-tool",
      "46.2 S-46.2-objcode-governance",
      "46.2 S-46.2-objcode-tool",
    ]);
    expect(changelogProblems(changes, changelog)).toEqual([]);
  });

  it("the check fails on a sanction id the entry does not name in backticks, and on a story with no entry", () => {
    const entry43 = "## [Pre-release] - Story 43.4: close\n\n`S-43.4-descriptions` and S-43.4-governance-resource\n";
    expect(changelogProblems(changes.filter((change) => change.story === "43.4"), entry43)).toEqual([
      "S-43.4-governance-resource: the Story 43.4 entry of the CHANGELOG does not name it in backticks",
    ]);
    expect(changelogProblems(changes.filter((change) => change.story === "42.10"), entry43)).toEqual([
      "S-42.10-annotations: the CHANGELOG has no entry whose heading names Story 42.10:",
      "S-42.10-resend-text: the CHANGELOG has no entry whose heading names Story 42.10:",
      "S-42.10-audit-namespace: the CHANGELOG has no entry whose heading names Story 42.10:",
    ]);
  });
});

describe("the loader refuses what it cannot apply, naming the entry", () => {
  const apply = (entries: Change[]): unknown => applySanctionedChanges(structuredClone(frozenWire), "wire", entries);
  const applyHandler = (entries: Change[]): HandlerGolden => applySanctionedChanges(structuredClone(frozenHandler), "handler", entries) as HandlerGolden;

  it("a wrong old", () => {
    expect(() => apply([{ ...GOOD_WIRE_CHANGE, old: "not the frozen text", new: "x" }])).toThrow(/Sanctioned change 't\/good': old is not the value/);
  });

  it("a pointer that resolves to nothing", () => {
    expect(() => apply([{ ...GOOD_WIRE_CHANGE, pointer: "/result/tools/9999/description" }])).toThrow(/Sanctioned change 't\/good': pointer .* resolves to nothing/);
    expect(() => apply([{ ...GOOD_WIRE_CHANGE, pointer: "/result/tools/01/description" }])).toThrow(/Sanctioned change 't\/good'/);
  });

  it("a row that the golden does not hold", () => {
    expect(() => apply([{ ...GOOD_WIRE_CHANGE, label: "no-such-row" }])).toThrow(/Sanctioned change 't\/good': the golden has no row/);
    expect(() => apply([{ ...GOOD_WIRE_CHANGE, session: "no-such-session" }])).toThrow(/Sanctioned change 't\/good'/);
    expect(() => apply([{ ...GOOD_WIRE_CHANGE, server: "iris-nope-mcp" }])).toThrow(/Sanctioned change 't\/good'/);
  });

  it("a frozen line that is not canonical JSON, because re-serializing it would move bytes no entry names", () => {
    const spaced = structuredClone(frozenWire);
    const row = spaced.servers["iris-admin-mcp"]!.sessions["main"]!.rows.find((candidate) => candidate.label === "tools-list")!;
    row.line = ` ${row.line}`;
    expect(() => applySanctionedChanges(spaced, "wire", [GOOD_WIRE_CHANGE])).toThrow(/Sanctioned change 't\/good': the frozen line .* not canonical JSON/);
  });

  it("a duplicate id, a no-op, an append that is not an append, an unknown key, a missing old and a second pointer form", () => {
    expect(() => validateSanctionedChanges({ description: "d", changes: [GOOD_WIRE_CHANGE, GOOD_WIRE_CHANGE] })).toThrow(/Sanctioned change 't\/good': id is not unique/);
    expect(() => validateSanctionedChanges({ description: "d", changes: [{ ...GOOD_WIRE_CHANGE, old: "same", new: "same" }] })).toThrow(/Sanctioned change 't\/good': new equals old/);
    expect(() => validateSanctionedChanges({ description: "d", changes: [{ ...GOOD_WIRE_CHANGE, old: "abc", new: "abx", appendOnly: true }] })).toThrow(
      /Sanctioned change 't\/good': an appendOnly change must start with old/,
    );
    expect(() => validateSanctionedChanges({ description: "d", changes: [{ ...GOOD_WIRE_CHANGE, old: "abc", new: "abc", appendOnly: true }] })).toThrow(/Sanctioned change 't\/good'/);
    expect(() => validateSanctionedChanges({ description: "d", changes: [{ ...GOOD_WIRE_CHANGE, extra: 1 }] })).toThrow(/Sanctioned change 't\/good': unknown key 'extra'/);
    const { old: _old, ...withoutOld } = GOOD_WIRE_CHANGE;
    expect(() => validateSanctionedChanges({ description: "d", changes: [withoutOld] })).toThrow(/Sanctioned change 't\/good': old is required/);
    expect(() => validateSanctionedChanges({ description: "d", changes: [{ ...GOOD_WIRE_CHANGE, pointer: "result/tools" }] })).toThrow(/Sanctioned change 't\/good': pointer/);
    expect(() => validateSanctionedChanges({ description: "d", changes: [{ ...GOOD_WIRE_CHANGE, session: undefined }] })).toThrow(/Sanctioned change 't\/good': a 'wire' change needs a non-empty session/);
    expect(() => validateSanctionedChanges({ description: "d", changes: [], extra: true })).toThrow(/exactly 'description' and 'changes'/);
  });

  it("an appendOnly change that does append is accepted, and a correction (a replace without appendOnly) is accepted too", () => {
    expect(validateSanctionedChanges({ description: "d", changes: [{ ...GOOD_WIRE_CHANGE, old: "abc", new: "abc def", appendOnly: true }] })).toHaveLength(1);
    expect(validateSanctionedChanges({ description: "d", changes: [{ ...GOOD_WIRE_CHANGE, old: "abc def", new: "abc" }] })).toHaveLength(1);
  });

  it("a malformed audit entry: a label, a section on a wire change, an unknown section, a pointer with no member or no index", () => {
    const validate = (entry: Record<string, unknown>): unknown => validateSanctionedChanges({ description: "d", changes: [entry] });
    expect(validate(GOOD_AUDIT_CHANGE)).toHaveLength(1);
    expect(() => validate({ ...GOOD_AUDIT_CHANGE, label: "namespace-list" })).toThrow(/Sanctioned change 't\/audit': an 'audit' change addresses an element of the audit array and has no label/);
    expect(() => validate({ ...GOOD_WIRE_CHANGE, section: "audit" })).toThrow(/Sanctioned change 't\/good': an 'audit' change must be a 'handler' change/);
    expect(() => validate({ ...GOOD_AUDIT_CHANGE, section: "rows" })).toThrow(/Sanctioned change 't\/audit': section must be 'audit'/);
    expect(() => validate({ ...GOOD_AUDIT_CHANGE, pointer: "/1" })).toThrow(/Sanctioned change 't\/audit': an 'audit' pointer must be/);
    expect(() => validate({ ...GOOD_AUDIT_CHANGE, pointer: "/seq/namespace" })).toThrow(/Sanctioned change 't\/audit': an 'audit' pointer must be/);
    expect(() => validate({ ...GOOD_AUDIT_CHANGE, session: "main" })).toThrow(/Sanctioned change 't\/audit': a 'handler' change has no session/);
    const { label: _label, ...withoutLabel } = GOOD_WIRE_CHANGE;
    expect(() => validate(withoutLabel)).toThrow(/Sanctioned change 't\/good': label must be a non-empty string/);
  });

  it("an audit entry whose element is the sessionStart line, whose index holds no element, whose old is wrong or whose member does not exist", () => {
    expect(() => applyHandler([{ ...GOOD_AUDIT_CHANGE, pointer: "/0/version", old: "0.0.2", new: "0.0.3" }])).toThrow(
      /Sanctioned change 't\/audit': audit element 0 of iris-admin-mcp is not a call entry/,
    );
    expect(() => applyHandler([{ ...GOOD_AUDIT_CHANGE, pointer: "/9/namespace" }])).toThrow(/Sanctioned change 't\/audit': the audit array of iris-admin-mcp has no element 9/);
    expect(() => applyHandler([{ ...GOOD_AUDIT_CHANGE, old: "USER" }])).toThrow(/Sanctioned change 't\/audit': old is not the value at \/1\/namespace in the audit array/);
    expect(() => applyHandler([{ ...GOOD_AUDIT_CHANGE, pointer: "/1/no-such-member" }])).toThrow(/Sanctioned change 't\/audit': pointer \/1\/no-such-member resolves to nothing in the audit array/);
    expect(() => applyHandler([{ ...GOOD_AUDIT_CHANGE, server: "iris-nope-mcp" }])).toThrow(/Sanctioned change 't\/audit'/);
  });

  it("a malformed startup entry: an index out of range, a new of another shape, an old, a replace or remove, an insert elsewhere", () => {
    const validate = (entry: Record<string, unknown>): unknown => validateSanctionedChanges({ description: "d", changes: [entry] });
    expect(validate(GOOD_STARTUP_CHANGE)).toHaveLength(1);
    // Out of range: the frozen startup of the admin server holds six requests, so 7 is past its end; 6 is the end and is fine.
    expect(() => applyHandler([{ ...GOOD_STARTUP_CHANGE, pointer: "/7" }])).toThrow(/Sanctioned change 't\/startup': index 7 is out of range: the startup array of iris-admin-mcp holds 6 requests/);
    expect(applyHandler([{ ...GOOD_STARTUP_CHANGE, pointer: "/6" }]).servers["iris-admin-mcp"]!.startup).toHaveLength(7);
    // The count is the one after the earlier entries of the same server.
    expect(() => applyHandler([GOOD_STARTUP_CHANGE, { ...GOOD_STARTUP_CHANGE, id: "t/second", pointer: "/8" }])).toThrow(/Sanctioned change 't\/second': index 8 is out of range: .* holds 7 requests/);
    expect(applyHandler([GOOD_STARTUP_CHANGE, { ...GOOD_STARTUP_CHANGE, id: "t/second", pointer: "/7" }]).servers["iris-admin-mcp"]!.startup).toHaveLength(8);
    for (const bad of [
      { method: "HEAD", url: "/x" },
      { method: "HEAD", url: "/x", body: "", extra: 1 },
      { method: "HEAD", url: "/x", body: 1 },
      { method: 1, url: "/x", body: "" },
      "HEAD /x",
      [],
      null,
    ]) {
      expect(() => validate({ ...GOOD_STARTUP_CHANGE, new: bad }), JSON.stringify(bad)).toThrow(/Sanctioned change 't\/startup': new must be exactly \{ method, url, body \}/);
    }
    const { new: _new, ...withoutNew } = GOOD_STARTUP_CHANGE;
    expect(() => validate(withoutNew)).toThrow(/Sanctioned change 't\/startup': an 'insert' change needs new/);
    expect(() => validate({ ...GOOD_STARTUP_CHANGE, old: { method: "HEAD", url: "/x", body: "" } })).toThrow(/Sanctioned change 't\/startup': an 'insert' change has no old/);
    expect(() => validate({ ...GOOD_STARTUP_CHANGE, op: "replace", old: "x" })).toThrow(/Sanctioned change 't\/startup': a 'startup' change must be an 'insert'/);
    expect(() => validate({ ...GOOD_STARTUP_CHANGE, op: "remove", old: "x" })).toThrow(/Sanctioned change 't\/startup': a 'startup' change must be an 'insert'/);
    expect(() => validate({ ...GOOD_STARTUP_CHANGE, pointer: "/1/url" })).toThrow(/Sanctioned change 't\/startup': a 'startup' pointer must be \/<index>/);
    expect(() => validate({ ...GOOD_STARTUP_CHANGE, pointer: "/first" })).toThrow(/Sanctioned change 't\/startup': a 'startup' pointer must be \/<index>/);
    expect(() => validate({ ...GOOD_STARTUP_CHANGE, label: "namespace-list" })).toThrow(/Sanctioned change 't\/startup': a 'startup' change addresses an element of the startup array and has no label/);
    expect(() => validate({ ...GOOD_STARTUP_CHANGE, golden: "wire", session: "main" })).toThrow(/Sanctioned change 't\/startup': a 'startup' change must be a 'handler' change/);
    expect(() => validate({ ...GOOD_STARTUP_CHANGE, appendOnly: true })).toThrow(/Sanctioned change 't\/startup': an 'insert' change is never appendOnly/);
    // An insert anywhere else: a row of the wire golden, a row of the handler golden, an audit element.
    expect(() => validate({ ...GOOD_WIRE_CHANGE, op: "insert" })).toThrow(/Sanctioned change 't\/good': an 'insert' change belongs to section 'startup'/);
    expect(() => validate({ ...GOOD_AUDIT_CHANGE, op: "insert" })).toThrow(/Sanctioned change 't\/audit': an 'insert' change belongs to section 'startup'/);
    const { session: _session, ...handlerRow } = GOOD_WIRE_CHANGE;
    expect(() => validate({ ...handlerRow, golden: "handler", op: "insert" })).toThrow(/Sanctioned change 't\/good': an 'insert' change belongs to section 'startup'/);
    // Every request that no entry inserts is the frozen one, whatever the server.
    expect(() => applyHandler([{ ...GOOD_STARTUP_CHANGE, server: "iris-nope-mcp" }])).toThrow(/Sanctioned change 't\/startup': the golden has no startup array for iris-nope-mcp/);
  });

  it("a tools-list insert: accepted for one tool at /result/tools/<index>, refused outside a wire tools-list row, at another pointer, with an old, with a new that is not one tool or when appendOnly", () => {
    const validate = (entry: Record<string, unknown>): unknown => validateSanctionedChanges({ description: "d", changes: [entry] });
    expect(validate(GOOD_TOOL_INSERT)).toHaveLength(1);
    // Outside a wire tools-list row: another wire row, a handler row, an audit element, another pointer of the same row.
    expect(() => validate({ ...GOOD_TOOL_INSERT, label: "resources-list" })).toThrow(/Sanctioned change 't\/tool': an 'insert' change belongs to section 'startup', or to a wire 'tools-list' row at \/result\/tools\/<index>/);
    const { session: _session, ...handlerInsert } = GOOD_TOOL_INSERT;
    expect(() => validate({ ...handlerInsert, golden: "handler" })).toThrow(/Sanctioned change 't\/tool': an 'insert' change belongs to section 'startup', or to a wire 'tools-list' row/);
    expect(() => validate({ ...GOOD_AUDIT_CHANGE, op: "insert" })).toThrow(/Sanctioned change 't\/audit': an 'insert' change belongs to section 'startup', or to a wire 'tools-list' row/);
    for (const pointer of ["/result/tools", "/result/tools/-", "/result/tools/01", "/result/tools/1/description", "/result/resources/0", "/0"]) {
      expect(() => validate({ ...GOOD_TOOL_INSERT, pointer }), pointer).toThrow(/Sanctioned change 't\/tool': an 'insert' change belongs to section 'startup', or to a wire 'tools-list' row/);
    }
    expect(() => validate({ ...GOOD_TOOL_INSERT, old: { name: "x" } })).toThrow(/Sanctioned change 't\/tool': an 'insert' change has no old/);
    const { new: _new, ...withoutNew } = GOOD_TOOL_INSERT;
    expect(() => validate(withoutNew)).toThrow(/Sanctioned change 't\/tool': an 'insert' change needs new/);
    for (const bad of [{ title: "no name" }, { name: "" }, { name: 1 }, "iris_x", ["iris_x"], null]) {
      expect(() => validate({ ...GOOD_TOOL_INSERT, new: bad }), JSON.stringify(bad)).toThrow(/Sanctioned change 't\/tool': new must be exactly one tool object/);
    }
    expect(() => validate({ ...GOOD_TOOL_INSERT, appendOnly: true })).toThrow(/Sanctioned change 't\/tool': an 'insert' change is never appendOnly/);
  });

  it("a tools-list insert applies: the tool is at its index, an index past the end is refused, and no other tool, row or server moves", () => {
    const frozenRow = wireRows(frozenWire).get("iris-admin-mcp/main/tools-list")!;
    const frozenTools = (JSON.parse(frozenRow.line) as { result: { tools: Array<{ name: string }> } }).result.tools;
    const length = frozenTools.length;
    const insert = (pointer: string, id = "t/tool"): Change => ({ ...GOOD_TOOL_INSERT, id, server: "iris-admin-mcp", pointer });
    const toolsOf = (golden: unknown): Array<{ name: string }> =>
      (JSON.parse(wireRows(golden as WireGolden).get("iris-admin-mcp/main/tools-list")!.line) as { result: { tools: Array<{ name: string }> } }).result.tools;

    const middle = applySanctionedChanges(structuredClone(frozenWire), "wire", [insert("/result/tools/3")]);
    expect(toolsOf(middle).map((tool) => tool.name)).toEqual([...frozenTools.slice(0, 3), GOOD_TOOL_INSERT.new, ...frozenTools.slice(3)].map((tool) => (tool as { name: string }).name));
    expect(toolsOf(middle)[3]).toEqual(GOOD_TOOL_INSERT.new);
    // The end of the array is in range; one past it is not; the count is the one after the earlier entries of the row.
    expect(toolsOf(applySanctionedChanges(structuredClone(frozenWire), "wire", [insert(`/result/tools/${length}`)]))).toHaveLength(length + 1);
    expect(() => applySanctionedChanges(structuredClone(frozenWire), "wire", [insert(`/result/tools/${length + 1}`)])).toThrow(
      new RegExp(`Sanctioned change 't/tool': index ${length + 1} is out of range: the 'tools-list' row holds ${length} tools at this point`),
    );
    expect(() => applySanctionedChanges(structuredClone(frozenWire), "wire", [insert("/result/tools/0"), insert(`/result/tools/${length + 2}`, "t/second")])).toThrow(
      new RegExp(`Sanctioned change 't/second': index ${length + 2} is out of range: .* holds ${length + 1} tools`),
    );
    // Every other row and every other server is the frozen one, and a handler golden ignores the entry.
    const rows = wireRows(middle as WireGolden);
    for (const [key, row] of wireRows(frozenWire)) {
      if (key !== "iris-admin-mcp/main/tools-list") expect(rows.get(key), key).toEqual(row);
    }
    expect(applySanctionedChanges(structuredClone(frozenHandler), "handler", [insert("/result/tools/0")])).toEqual(frozenHandler);
  });

  it("a refused audit entry applies nothing: the entries before it are not returned, and the input golden is untouched", () => {
    const input = structuredClone(frozenHandler);
    expect(() => applySanctionedChanges(input, "handler", [GOOD_AUDIT_CHANGE, { ...GOOD_AUDIT_CHANGE, id: "t/second", pointer: "/0/version", old: "0.0.2", new: "0.0.3" }])).toThrow(
      /Sanctioned change 't\/second'/,
    );
    expect(input).toEqual(frozenHandler);
  });
});

describe("the loader's operations", () => {
  it("a remove deletes exactly one array element, and moves nothing else in the row", () => {
    const entry: Change = {
      id: "t/remove",
      sanction: "S-43.4-governance-resource",
      story: "43.4",
      golden: "wire",
      server: "iris-admin-mcp",
      session: "main",
      label: "resources-list",
      pointer: "/result/resources/0",
      op: "remove",
      old: (JSON.parse(wireRows(frozenWire).get("iris-admin-mcp/main/resources-list")!.line) as { result: { resources: unknown[] } }).result.resources[0],
    };
    const sanctioned = wireRows(applySanctionedChanges(structuredClone(frozenWire), "wire", [entry]) as WireGolden);
    const now = JSON.parse(sanctioned.get("iris-admin-mcp/main/resources-list")!.line) as { result: { resources: unknown[] } };
    const then = JSON.parse(wireRows(frozenWire).get("iris-admin-mcp/main/resources-list")!.line) as { result: { resources: unknown[] } };
    expect(now.result.resources).toEqual(then.result.resources.slice(1));
    expect(now.result.resources).toHaveLength(then.result.resources.length - 1);
  });

  it("a handler entry rewrites only the line of its row", () => {
    const row = handlerRows(frozenHandler).get("iris-admin-mcp/namespace-list")!;
    const entry: Change = {
      id: "t/handler",
      sanction: "S-43.4-descriptions",
      story: "43.4",
      golden: "handler",
      server: "iris-admin-mcp",
      label: "namespace-list",
      pointer: "/result/structuredContent/count",
      op: "replace",
      old: 2,
      new: 3,
    };
    const sanctioned = applySanctionedChanges(structuredClone(frozenHandler), "handler", [entry]) as HandlerGolden;
    const changed = handlerRows(sanctioned);
    for (const [key, candidate] of handlerRows(frozenHandler)) {
      if (key === "iris-admin-mcp/namespace-list") continue;
      expect(changed.get(key), key).toEqual(candidate);
    }
    const { line: rewritten, ...rest } = changed.get("iris-admin-mcp/namespace-list")!;
    const { line: original, ...originalRest } = row;
    expect(rest).toEqual(originalRest);
    expect((JSON.parse(rewritten) as { result: { structuredContent: { count: number } } }).result.structuredContent.count).toBe(3);
    expect(rewritten).toBe(original.replace('"count":2', '"count":3'));
    expect(sanctioned.servers["iris-admin-mcp"]!.rows.find((candidate) => candidate.label === "schema-invalid")).toEqual(
      frozenHandler.servers["iris-admin-mcp"]!.rows.find((candidate) => candidate.label === "schema-invalid"),
    );
    expect(sanctioned.servers["iris-admin-mcp"]!.audit, "a row entry leaves the audit array as frozen").toEqual(frozenHandler.servers["iris-admin-mcp"]!.audit);
  });

  it("an audit entry changes one member of one audit element, and no row, no other element and no other server", () => {
    const sanctioned = applySanctionedChanges(structuredClone(frozenHandler), "handler", [GOOD_AUDIT_CHANGE]) as HandlerGolden;
    const admin = sanctioned.servers["iris-admin-mcp"]!;
    const frozenAdmin = frozenHandler.servers["iris-admin-mcp"]!;
    expect(admin.audit[0], "the sessionStart element is frozen").toEqual(frozenAdmin.audit[0]);
    expect(admin.audit[1]).toEqual({ ...frozenAdmin.audit[1], namespace: "%SYS" });
    expect(Object.keys(admin.audit[1]!), "the member keeps its place").toEqual(Object.keys(frozenAdmin.audit[1]!));
    expect(admin.rows, "no row line moves").toEqual(frozenAdmin.rows);
    expect(admin.startup).toEqual(frozenAdmin.startup);
    for (const [server, session] of Object.entries(frozenHandler.servers)) {
      if (server !== "iris-admin-mcp") expect(sanctioned.servers[server], server).toEqual(session);
    }
  });

  it("a startup insert puts exactly its request at its index, moves no other request, and no row, no audit element and no other server", () => {
    const frozenAdmin = frozenHandler.servers["iris-admin-mcp"]!;
    const first = { method: "HEAD", url: "/first", body: "" };
    const second = { method: "GET", url: "/second", body: "" };
    const third = { method: "POST", url: "/third", body: "{}" };
    const sanctioned = applySanctionedChanges(structuredClone(frozenHandler), "handler", [
      { ...GOOD_STARTUP_CHANGE, id: "t/a", pointer: "/0", new: first },
      { ...GOOD_STARTUP_CHANGE, id: "t/b", pointer: "/3", new: second },
      { ...GOOD_STARTUP_CHANGE, id: "t/c", pointer: "/8", new: third },
    ]) as HandlerGolden;
    const admin = sanctioned.servers["iris-admin-mcp"]!;
    const frozen = frozenAdmin.startup as unknown[];
    // After /0 the array is [first, f0..f5]; after /3 it is [first, f0, f1, second, f2..f5]; /8 appends (8 requests precede it).
    expect(admin.startup).toEqual([first, frozen[0], frozen[1], second, frozen[2], frozen[3], frozen[4], frozen[5], third]);
    expect(admin.rows, "no row line moves").toEqual(frozenAdmin.rows);
    expect(admin.audit, "no audit element moves").toEqual(frozenAdmin.audit);
    for (const [server, session] of Object.entries(frozenHandler.servers)) {
      if (server !== "iris-admin-mcp") expect(sanctioned.servers[server], server).toEqual(session);
    }
  });

  it("a startup insert is ignored when the wire golden is applied, and the input golden is untouched", () => {
    expect(applySanctionedChanges(structuredClone(frozenWire), "wire", [GOOD_STARTUP_CHANGE])).toEqual(frozenWire);
    const input = structuredClone(frozenHandler);
    applySanctionedChanges(input, "handler", [GOOD_STARTUP_CHANGE]);
    expect(input).toEqual(frozenHandler);
  });

  it("audit entries on one element apply in file order", () => {
    const first: Change = { ...GOOD_AUDIT_CHANGE, id: "t/first", new: "MIDDLE" };
    const second: Change = { ...GOOD_AUDIT_CHANGE, id: "t/second", old: "MIDDLE", new: "LAST" };
    const sanctioned = applySanctionedChanges(structuredClone(frozenHandler), "handler", [first, second]) as HandlerGolden;
    expect(sanctioned.servers["iris-admin-mcp"]!.audit[1]!["namespace"]).toBe("LAST");
    expect(() => applySanctionedChanges(structuredClone(frozenHandler), "handler", [second, first])).toThrow(/Sanctioned change 't\/second': old is not the value/);
  });

  it("an audit entry is ignored when the wire golden is applied, and a wire entry when the handler golden is applied", () => {
    expect(applySanctionedChanges(structuredClone(frozenWire), "wire", [GOOD_AUDIT_CHANGE])).toEqual(frozenWire);
    expect(applySanctionedChanges(structuredClone(frozenHandler), "handler", [GOOD_WIRE_CHANGE])).toEqual(frozenHandler);
  });

  it("changes to one row apply in file order", () => {
    const first: Change = { ...GOOD_WIRE_CHANGE, id: "t/first", old: GOOD_WIRE_CHANGE.old, new: "middle" };
    const second: Change = { ...GOOD_WIRE_CHANGE, id: "t/second", old: "middle", new: "last" };
    const sanctioned = wireRows(applySanctionedChanges(structuredClone(frozenWire), "wire", [first, second]) as WireGolden);
    const tools = (JSON.parse(sanctioned.get("iris-admin-mcp/main/tools-list")!.line) as { result: { tools: Array<{ description: string }> } }).result.tools;
    expect(tools[25]!.description).toBe("last");
    expect(() => applySanctionedChanges(structuredClone(frozenWire), "wire", [second, first])).toThrow(/Sanctioned change 't\/second': old is not the value/);
  });

  it("the unknown golden kind is refused", () => {
    expect(() => applySanctionedChanges(structuredClone(frozenWire), "nope" as never, [])).toThrow(/golden kind/);
    expect(() => readSanctionedGolden(REPO_ROOT, "nope" as never)).toThrow(/golden kind/);
  });
});
