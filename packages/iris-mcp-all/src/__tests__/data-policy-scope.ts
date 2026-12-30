/**
 * The PHI data policy's scope (Story 39.2; AD-26): which tool of the suite the policy governs, which tools
 * can still return message-body data outside it, and which cannot, exhaustive as of
 * {@link DATA_POLICY_SCOPE_DATE}.
 *
 *  - `governed`: the tool declares `ToolDefinition.dataPolicy`, and the policy applies to the actions listed.
 *  - `residual`: the tool can return body or body-derived text and is not under the policy. An operator
 *    restricts it through its governance key (`IRIS_GOVERNANCE`, `IRIS_GOVERNANCE_FILE`) or tool visibility.
 *  - `notApplicable`: the tool returns no body or body-derived text.
 *
 * One row per tool name of the suite, the framework's `iris_server_profiles` included. A new tool adds its
 * row in the story that adds it, and `data-policy-scope.test.ts` fails until it does (Rule #56).
 * `tool_support.md` carries the same governed and residual rows for readers.
 *
 * Every residual row also carries a `block` verdict (Story 45.4, decision #169): `"off"` when
 * `IRIS_DATA_POLICY=block` seeds the tool's governance key disabled (an explicit governance key re-enables it),
 * `"on"` when the tool stays on under `block`. An `"off"` row may name the actions it covers
 * (`blockActions`), when only some of the tool's actions are raw reads. The `"off"` rows are exactly the keys of
 * `DATA_POLICY_BLOCK_KEYS`, and `data-policy-scope.test.ts` checks it (Rule #44).
 */

/** The date the classification is exhaustive as of. */
export const DATA_POLICY_SCOPE_DATE = "2026-11-30";

export type DataPolicyScope = "governed" | "residual" | "notApplicable";

/** What `IRIS_DATA_POLICY=block` does to a residual tool. */
export type BlockVerdict = "off" | "on";

export interface DataPolicyScopeRow {
  scope: DataPolicyScope;
  /** For a governed row: the actions the policy governs (`ToolDefinition.dataPolicy.actions`). */
  governedActions?: readonly string[];
  /** One line: why the tool has this scope. */
  reason: string;
  /** For a residual row: whether `block` turns the tool (or the actions in {@link blockActions}) off. */
  block?: BlockVerdict;
  /** For a residual row that `block` turns off for some actions only: those actions. */
  blockActions?: readonly string[];
}

const residual = (reason: string, block: BlockVerdict = "on", blockActions?: readonly string[]): DataPolicyScopeRow => ({
  scope: "residual",
  reason,
  block,
  ...(blockActions !== undefined ? { blockActions } : {}),
});

/** Rows for tools that share one reason. */
function notApplicable(reason: string, names: readonly string[]): Array<[string, DataPolicyScopeRow]> {
  return names.map((name) => [name, { scope: "notApplicable", reason }]);
}

/** The rows, one per tool name; {@link DATA_POLICY_SCOPE} indexes them, so a name may appear only once. */
export const DATA_POLICY_SCOPE_ROWS: ReadonlyArray<readonly [string, DataPolicyScopeRow]> = [
  [
    "iris_message_body",
    {
      scope: "governed",
      reason:
        "Returns message bodies under the policy: block withholds every body; redact shows an HL7 v2 body redacted by the reviewed keep-list and withholds every other body; allow shows bodies as stored.",
    },
  ],
  [
    "iris_production_logs",
    {
      scope: "governed",
      reason:
        "Governed under block only: block withholds each entry's Event Log text with a reason. Under redact and allow the text is shown unchanged, because free text cannot be redacted reliably; restrict it with its governance key.",
    },
  ],
  [
    "iris_message_diagram",
    {
      scope: "governed",
      reason:
        "Governed under block only: block withholds the sanitized ErrorStatus text in error warnings and the diagram with a reason. Under redact and allow it is shown unchanged; restrict it with its governance key.",
    },
  ],
  [
    "iris_message_resend",
    {
      scope: "governed",
      governedActions: ["preview"],
      reason: "The preview's body summary is the one body-derived output; resend and resendFiltered return status texts only.",
    },
  ],
  [
    "iris_message_search",
    {
      scope: "governed",
      governedActions: ["body", "searchTable"],
      reason:
        "The body and searchTable actions are under the policy: refused under block; under redact and allow they return header rows only. The headers action is not: for a header with no body class the body ID is the literal body value, so restrict iris_message_search:headers with its governance key.",
    },
  ],

  ["iris_sql_execute", residual("Runs caller-supplied SQL, which can select message-body columns. Restrict it with its governance key or IRIS_SQL_READ_ONLY.", "off")],
  ["iris_sql_query", residual("Runs caller-supplied SELECTs, which can select message-body columns. Restrict it with its governance key.", "off")],
  [
    "iris_sql_analyze",
    residual(
      "Returns plans and statistics for caller-supplied SQL, which can echo literals; stats returns the statement text of other sessions' statements, running their bound parameters, and advise in workload mode quotes retained literals (plan probe P-784, Story 45.7). Block turns those three actions off; explain and indexUsage stay on. Restrict it with its governance key.",
      "off",
      ["stats", "running", "advise"],
    ),
  ],
  ["iris_global_get", residual("Reads any global node, message bodies included. Restrict it with its governance key.", "off")],
  [
    "iris_global_list",
    residual(
      "Lists the names of the globals of a namespace and no values. It is in the raw-read floor of the owner decision, so block turns it off (Story 45.4).",
      "off",
    ),
  ],
  [
    "iris_global_hexdump",
    residual(
      "Dumps the value of any global node, message bodies included, byte by byte; it reads what iris_global_get reads (Story 46.1). Block turns it off. Restrict it with its governance key.",
      "off",
    ),
  ],
  ["iris_execute_command", residual("Runs caller code whose output is unrestricted. Restrict it with its governance key.", "off")],
  ["iris_execute_classmethod", residual("Calls any class method, whose result and output are unrestricted. Restrict it with its governance key.", "off")],
  ["iris_execute_tests", residual("Returns the text of unit-test results, which can quote data. Restrict it with its governance key.", "off")],
  ["iris_test_status", residual("Returns the text of unit-test results, which can quote data. Restrict it with its governance key.")],
  ["iris_test_coverage", residual("Returns the text of unit-test results, which can quote data. Restrict it with its governance key.", "off")],
  ["iris_doc_get", residual("Returns the source of a document, which can hold message text. Restrict it with its governance key.")],
  ["iris_doc_search", residual("Returns matching lines of document source, which can hold message text. Restrict it with its governance key.")],
  ["iris_doc_convert", residual("Returns document source, which can hold message text. Restrict it with its governance key.")],
  ["iris_doc_xml_export", residual("Returns document source as XML, which can hold message text. Restrict it with its governance key.")],
  ["iris_doc_export", residual("Writes document source to local files, which can hold message text. Restrict it with its governance key.")],
  ["iris_doc_edit", residual("Returns a unified diff and numbered excerpts of the edited document, which can hold message text. Restrict it with its governance key.")],
  ["iris_routine_intermediate", residual("Returns the compiled intermediate code of a routine, which can hold message text. Restrict it with its governance key.")],
  [
    "iris_routine_objcode",
    residual(
      "Returns stored object code, whose string literals can hold message text; it reads code, not data, so block leaves it on (owner decision 3, 2026-11-29). Restrict it with its governance key.",
      "on",
    ),
  ],
  ["iris_macro_info", residual("Returns a macro's definition and expanded value, which are source text and can hold message text. Restrict it with its governance key.")],
  ["iris_rule_get", residual("Returns the source of a rule class (UDL with its rule XML), which can hold message text. Restrict it with its governance key.")],
  ["iris_task_list", residual("Returns each task's last status text, which a task's own code writes and which can quote data. Restrict it with its governance key.")],
  ["iris_task_history", residual("Returns the status and result text of task runs, which a task's own code writes and which can quote data. Restrict it with its governance key.")],
  ["iris_lookup_manage", residual("Returns and sets lookup table values, which can hold identifying data. Restrict it with its governance key.")],
  ["iris_lookup_transfer", residual("Exports whole lookup tables, values included. Restrict it with its governance key.")],
  [
    "iris_production_messages",
    residual("Returns header columns; for a header with no body class the body ID is the literal body value. Restrict it with its governance key."),
  ],
  ["iris_env_diff", residual("Compares configuration values across profiles, lookup values included. Restrict it with its governance key.")],
  ["iris_env_promote", residual("Copies configuration values across profiles, lookup values included. Restrict it with its governance key.")],
  ["iris_transform_test", residual("Returns the output of a transformation run on a caller-supplied message. Restrict it with its governance key.", "off")],
  [
    "iris_docdb_document",
    residual(
      "Returns the content of DocDB documents: get reads one, and delete returns the document it deletes. Restrict it with its governance key.",
      "off",
      ["get", "delete"],
    ),
  ],
  ["iris_docdb_find", residual("Returns the content of DocDB documents that match. Restrict it with its governance key.", "off")],
  ["iris_analytics_mdx", residual("Returns the result data of an MDX query. Restrict it with its governance key.")],
  ["iris_audit_manage", residual("Returns audit configuration and event data, whose descriptions can carry request text. Restrict it with its governance key.")],
  ["iris_audit_events", residual("Returns audit events, whose descriptions can carry request text. Restrict it with its governance key.")],
  [
    "iris_locks_list",
    residual(
      "Returns lock references, whose subscripts can be identifiers (Rule #56, Story 45.4). A monitoring read, so it stays on under block. Restrict it with its governance key.",
    ),
  ],

  ...notApplicable("Returns metadata of documents, routines, packages or the server, or changes a document or global without returning its content.", [
    "iris_doc_put",
    "iris_doc_delete",
    "iris_doc_list",
    "iris_doc_compile",
    "iris_doc_index",
    "iris_doc_load",
    "iris_server_info",
    "iris_server_namespace",
    "iris_global_set",
    "iris_global_kill",
    "iris_package_list",
    "iris_loc_count",
  ]),
  ...notApplicable("Administers namespaces, databases, mappings, users, roles, resources, web applications, SSL and OAuth configuration, and services; returns configuration records, never message data.", [
    "iris_namespace_manage",
    "iris_namespace_list",
    "iris_database_manage",
    "iris_database_list",
    "iris_mapping_manage",
    "iris_mapping_list",
    "iris_user_manage",
    "iris_user_get",
    "iris_user_roles",
    "iris_user_password",
    "iris_role_manage",
    "iris_role_list",
    "iris_resource_manage",
    "iris_resource_list",
    "iris_permission_check",
    "iris_webapp_manage",
    "iris_webapp_get",
    "iris_webapp_list",
    "iris_ssl_manage",
    "iris_ssl_list",
    "iris_oauth_manage",
    "iris_oauth_list",
    "iris_service_manage",
    "iris_ldap_manage",
    "iris_x509_manage",
  ]),
  ...notApplicable("Manages or reports productions, items, queues, credentials, rules, transforms and settings; returns configuration and counts, never body or body-derived text.", [
    "iris_production_manage",
    "iris_production_control",
    "iris_production_status",
    "iris_production_summary",
    "iris_production_item",
    "iris_production_autostart",
    "iris_production_queues",
    "iris_production_adapters",
    "iris_credential_manage",
    "iris_credential_list",
    "iris_rule_list",
    "iris_transform_list",
    "iris_interop_rest",
    "iris_default_settings_manage",
  ]),
  ...notApplicable("Reports metrics, jobs, locks, journals, mirrors, licenses, task schedules, backups and configuration of the instance, never message data.", [
    "iris_metrics_system",
    "iris_metrics_alerts",
    "iris_metrics_interop",
    "iris_alerts_manage",
    "iris_jobs_list",
    "iris_process_manage",
    "iris_journal_info",
    "iris_mirror_status",
    "iris_database_check",
    "iris_database_action",
    "iris_backup_manage",
    "iris_license_info",
    "iris_ecp_status",
    "iris_task_manage",
    "iris_task_run",
    "iris_config_manage",
    "iris_health_check",
  ]),
  ...notApplicable("Manages DocDB structure, analytics cubes or REST applications, and returns definitions, never record or message data.", [
    "iris_docdb_manage",
    "iris_docdb_property",
    "iris_analytics_cubes",
    "iris_rest_manage",
  ]),
  ...notApplicable("The framework's discovery tool reports profile metadata and the governance policy only.", ["iris_server_profiles"]),
];

/** The scope row of every tool name of the suite. */
export const DATA_POLICY_SCOPE: Readonly<Record<string, DataPolicyScopeRow>> = Object.fromEntries(DATA_POLICY_SCOPE_ROWS);
