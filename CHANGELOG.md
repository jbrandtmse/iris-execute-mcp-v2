# Changelog

All notable changes to the IRIS MCP Server Suite are documented in this file.

## [Unreleased] - Story 46.4: One Vocabulary for the Two Inspection Tools

Epic 46 Value and Object-Code Inspection. `iris_global_hexdump` and `iris_routine_objcode` now name the same window the same way and continue a cut dump the same way. No tool, action, governance key, IRIS route or bootstrapped class is added; no earlier release has either tool.

- **One name for the window size.** The input of `iris_routine_objcode`, and its echo in the response, is `maxLength` (default 1024, at most 4096), the name of the same input of `iris_global_hexdump`.
- **`nextOffset` on both dumps.** A cut hex dump, and a cut payload window (the stored bytes of a routine that cannot be decoded included), carry `nextOffset`, the `offset` to pass to continue. It is absent when nothing was cut.
- **Texts say what the tools do.** Both descriptions name the parent-key rule in the same words. The `offset` and `maxLength` inputs of the inspector say what they apply to, and the statement about unknown bytes names the header and the segment list, the only places that return them.
- **Counts that explain themselves.** A heading says how many entries `offset` skipped, and with `method` that the total counts all methods.
- **Two `method` answers give a way forward.** On a name such as `X.1`, read as a routine, the reason says to ask for the class `X` if it is one of its code routines. When the class's method table cannot be read, or there is no `.0` to read it from, every code routine comes back with its payload window and the reason.
- **A documented residual under `block`.** The `tool_support.md` scope table says that the object code of a cached query (`%sqlcq.*`) can show a literal that the statement forces with double parentheses, and that `IRIS_DATA_POLICY=block` leaves the inspector on (the owner's decision of 2027-01-01). No behavior changes.
- **Sanctioned changes to the frozen goldens (AD-15).** `S-46.1-hexdump-tool` and `S-46.2-objcode-tool` are the entries that carry the tools now: their `new` values hold the descriptions and inputs of this story. No sanction is added.
- **Default state.** Unchanged: both are reads, enabled by default, parent key `iris_global_get`, not in `core`; `IRIS_DATA_POLICY=block` turns off the hex dump and leaves the inspector on.

## [Unreleased] - Story 46.3: Object-Code Inspector: Method Table, Name Pool and Method Blocks

Epic 46 Value and Object-Code Inspection. `iris_routine_objcode` now shows the structure inside the decompressed payload. No tool, action, governance key, IRIS route or bootstrapped class is added.

- **Method table, strings and method blocks (`S-46.2-objcode-tool`).** For a class the tool returns the method table (name, code routine, payload offset, argument count read at that offset, class or instance, private, property methods), and per code routine the strings of its string table and a hex dump of each method's block. The new input `method` limits the output to one method. Each list is limited (64 rows, 64 strings, 1024 block bytes per routine) and paged by the payload `offset`. A row whose offset does not land on an observed block start, or that holds a value instead of an offset, is `verified: false` with a reason; a part that does not match the observed structure is `decoded: false` with a reason. A constant the compiler placed inside a method's bytes is not in the strings. It does not name or explain instructions, and the structure is inferred from IRIS 2026.2 Build 221U.
- **Sanctioned changes to the frozen goldens (AD-15).** `S-46.2-objcode-tool` is the entry that now carries the tool: its `new` value holds the description and the `method` input of this story. No entry is added and nothing else of any golden moves.
- **Default state.** Unchanged: a read, enabled by default, parent key `iris_global_get`, not in `core`.

## [Unreleased] - Story 46.2: Object-Code Inspector: Header, Segments and Payload

Epic 46 Value and Object-Code Inspection. One new `@iris-mcp/dev` tool, `iris_routine_objcode` (dev 33 to 34 package tools; the suite 111 to 112 package tools, 116 to 117 advertised), one new IRIS route behind it and one new bootstrapped class (35 to 36). An agent can now read what the compiled object code of a routine or class holds, without running anything: its header, its segments and a window of the decompressed payload. It is not a disassembler or a decompiler.

- **`iris_routine_objcode` decodes the stored object code of a routine or a class (`S-46.2-objcode-tool`).** Inputs are `name` (a routine such as `MyApp.Utils.1`, or a class such as `MyApp.Utils`, with or without `.cls`; a class returns each of its `.0` to `.15` code routines that has object code), `namespace`, `offset` (default 0) and `maxLength` (default 1024, at most 4096). Per routine it returns the stored length, the header (content value, compile time as ISO 8601 with a `compiledAtRaw` sibling, segment count), each segment (compression, uncompressed and stored length), the entry's subnodes, its routine index entry, the database it is mapped to, and a hex dump of the decompressed payload window in the layout of `ZZDUMP`. What cannot be decoded comes back as `decoded: false` with the reason and a dump of the stored bytes. A name with no object code is a normal response (`found: false`), and says whether a class of that name exists but was never compiled. The format is not documented by InterSystems: every response names the IRIS version the structure was observed on (2026.2 Build 221U), and in the header and the segment list, bytes of unknown meaning are returned as `unknown`, never named.
- **Default state.** The tool is a read, so it is **enabled by default**, including under the read-only preset. It is in the `developer` preset and not in `core` (which stays at 15 runtime tools), and it is not in the frozen governance baseline. Its parent key is `iris_global_get` (it re-exposes `^rOBJ` node values): an explicit disable of `iris_global_get` turns it off too (`configSource: "parent"`, a refusal with `inheritedFrom`), unless `iris_routine_objcode` is set explicitly. It reads code, not data, so `IRIS_DATA_POLICY=block` leaves it on.
- **Bounded, inert, fails open.** The decoder checks every length it reads against the bytes present and a fixed ceiling (at most 64 segments of at most 65,536 bytes each), decompresses with Node's built-in Zstandard decoder (`node:zlib`, Stability: Experimental on every supported Node line; no new dependency) with the output bounded and checked against the header, and never executes, evaluates or loads what it reads. The route only reads `^rOBJ` and `^rINDEX`, and asks the class dictionary whether a class of that name exists.
- **Sanctioned changes to the frozen goldens (AD-15).** `S-46.2-objcode-tool` inserts the tool into the dev `main` session's `tools/list` row; `S-46.2-objcode-governance` records the five changes a new governed tool brings to the discovery tool's `policy` and `configSource` maps, the visible tool count and the governance resource. The five `S-44.4-current-check` startup entries hold the compile check's query of the 36-class roster (one more `?` and the new class name before `ExecuteMCPv2.REST.Dispatch`), because a `current` start names every roster class. Nothing else of any golden moves.
- **IRIS side.** The new class `ExecuteMCPv2.REST.Routine` (`GET /routine/objcode`) and a route line in `ExecuteMCPv2.REST.Dispatch`; the bootstrapped service is now 36 classes. `BOOTSTRAP_VERSION` moves `1.3.0+14.d8510ee0a835` to `1.3.0+15.ffa7ae64ec9d`. After the release that carries this, run one server start with the automatic install on, or `zpm "install iris-execute-mcp-v2 <version>"`, so that the IRIS side has the route.

## [Unreleased] - Story 46.1: Hex Dump of a Global Node

Epic 46 Value and Object-Code Inspection. One new `@iris-mcp/dev` tool, `iris_global_hexdump` (dev 32 to 33 package tools; the suite 110 to 111 package tools, 115 to 116 advertised), and one new IRIS route behind it. An agent can now see the exact characters of a global node (control characters, wide characters, the bytes of `$list` and `$vector` values) without permission to run code.

- **`iris_global_hexdump` returns a hex dump of one window of a global node's value, formatted on IRIS in the layout of the terminal `ZZDUMP` command (`S-46.1-hexdump-tool`).** Inputs are `global`, `subscripts` and `namespace` as for `iris_global_get`, plus `offset` (default 0) and `maxLength` (default 1024, at most 4096). The result carries `dump`, `defined`, `dollarData`, `length`, `wide`, `vector`, `offset`, `returned` and `truncated`; a truncated dump says which `offset` to pass to continue. An undefined node is a normal response. The route is `GET /global/dump`: additive, and the four existing `/global` routes and their handlers are unchanged (a test pins each by hash). The expected dumps are captures of the real `ZZDUMP`, and a gate that runs against a throwaway IRIS checks the route against them byte for byte, in two namespaces and as a least-privilege account (a `<PROTECT>` refusal).
- **Default state.** The tool is a read, so it is **enabled by default**, including under the read-only preset. It is in the `developer` preset and not in `core` (which stays at 15 runtime tools), and it is not in the frozen governance baseline. Its parent key is `iris_global_get`: an explicit disable of `iris_global_get` turns it off too (`configSource: "parent"`, a refusal with `inheritedFrom`), unless `iris_global_hexdump` is set explicitly.
- **`IRIS_DATA_POLICY=block` turns it off, with `iris_global_get` (`S-46.1-hexdump-governance`).** It reads the same data, so it joins the raw-read and code-execution keys that `block` seeds disabled; the covered set is now 16 keys (as of 2026-11-29). An explicit governance key re-enables it, and the startup `[WARN]` line names it while it is enabled. Nothing changes under `redact` or `allow` except that the dev server's startup warning also names it.
- **Sanctioned changes to the frozen goldens (AD-15).** `S-46.1-hexdump-tool` inserts the tool into the dev `main` session's `tools/list` row. A new governed tool also adds its key to the discovery tool's `policy` and `configSource` maps, to the visible tool count and to the governance resource, which `S-46.1-hexdump-governance` records (five entries). Nothing else of any golden moves.
- **IRIS side.** `ExecuteMCPv2.REST.Global` gains `DumpGlobal` and `FormatDump`, and `ExecuteMCPv2.REST.Dispatch` the route. `BOOTSTRAP_VERSION` moves `1.3.0+13.864f12b75f7b` to `1.3.0+14.d8510ee0a835`. After the release that carries this, run one server start with the automatic install on, or `zpm "install iris-execute-mcp-v2 <version>"`, so that the IRIS side has the route.

## [1.3.0] — 2026-11-26

Epic 45 Security Boundaries, a minor release (approved by the owner on 2026-11-26) because it adds a setting and makes sanctioned behavior changes. It answers GitHub issue #1, which asked what the suite's safety settings really protect. The SQL tools now respect the account's SQL privileges, a read-only server no longer installs anything on IRIS, one command removes the IRIS side carefully, `IRIS_DATA_POLICY=block` also turns off the tools that read raw data or run code, and the README says where the protection ends: the safety settings guard the agent, and the IRIS account's privileges guard the data. The `[1.3.0 detail]` sections below have the details. Every behavior change here is a sanctioned AD-15 change, named by its `S-45.*` id and recorded with its wave-10 decision.

**Upgrade note.** After a release that changes the IRIS-side classes, run one server start with the automatic install on, or `zpm "install iris-execute-mcp-v2 1.3.0"`, so that the IRIS side matches the servers. Where IPM installed the classes, only `zpm` upgrades them. The hash at the end of `BOOTSTRAP_VERSION` tells you whether a release changes the classes: 1.3.0 does (see IRIS side below). Until that upgrade, a server with the automatic install off (the read-only preset turns it off) refuses its custom-REST tools with `IRIS_SIDE_NOT_INSTALLED`; the tools that use only the Atelier API keep working. Restart the refusing server after the upgrade. A later release that only restamps the version, with the same hash, needs nothing.

### Behavior changes

- **SQL statements honor SQL privileges (Story 45.1, `S-45.1-sql-privileges`).** `iris_sql_query` and `iris_sql_execute` now prepare every statement as the calling account with SQL privilege checking on. A statement the account has no grant for fails with `SQLCODE: -99` and nothing runs, and that error now comes before the read-only, `countOnly`, row-cap and `%NOJOURN` declines. An account with `%All`, or with the grants the statement needs, sees no change.
- **The automatic install is a setting, and the read-only preset turns it off (Story 45.2, `S-45.2-read-only-no-install`).** New variable `IRIS_AUTO_INSTALL` and a per-profile `autoInstall` field in `IRIS_PROFILES`. A read-only server now installs nothing on IRIS: no classes, no web application, no `%ALL` namespace or mapping, no `^UnitTestRoot`. With the install off and the IRIS side missing or older than the server, the profile's custom-REST calls, `iris_execute_tests` and `iris_test_coverage` included, are refused with the new code `IRIS_SIDE_NOT_INSTALLED`. Turning the install on together with the read-only preset fails startup. `iris_server_profiles` reports `autoInstall` and `autoInstallSource`. With none of these settings set, startup is byte-identical.
- **A careful uninstall of the IRIS side (Story 45.3, `S-45.3-careful-uninstall`; Story 45.6, `S-45.6-uninstall-report-text`).** `Do ##class(ExecuteMCPv2.Setup).Uninstall()`, run in an IRIS terminal by a user with `%Admin_Manage`, removes what the install created, not only the web application: the `ExecuteMCPv2` mapping in `%ALL`, `%ALL` itself only when the install created it and nothing else is mapped in it, `^UnitTestRoot` only where the install set it and it is unchanged, the classes the install deployed, and the install records. It reports what it removed, what it left (with the command to remove it by hand) and what failed. The install now writes a record of what it created (`^ExecuteMCPv2.InstallRecord`). Run the command before `zpm "uninstall iris-execute-mcp-v2"`, and stop any server whose automatic install is on first, or set `IRIS_AUTO_INSTALL=false`.
- **`IRIS_DATA_POLICY=block` turns off the raw-read and code-execution tools (Story 45.4, `S-45.4-block-raw-tools`; Story 45.7, `S-45.7-block-sql-analyze`).** Under `block`, 15 governance keys start disabled: `iris_sql_query`, `iris_sql_execute`, `iris_global_get`, `iris_global_list`, `iris_execute_command`, `iris_execute_classmethod`, `iris_execute_tests`, `iris_test_coverage`, `iris_transform_test`, `iris_docdb_document:get`, `iris_docdb_document:delete`, `iris_docdb_find`, and the `stats`, `running` and `advise` actions of `iris_sql_analyze`. A call is refused with `GOVERNANCE_DISABLED` and `dataPolicyApplied: "block"`, and `configSource` gains the value `dataPolicy`. An explicit `true` in `IRIS_GOVERNANCE` or the governance file re-enables a key. Each server logs at most one startup `[WARN]` line naming the covered tools that are still on; with the default `redact` policy a stock dev, interop or data server now logs it, and that line is the only change a `redact` user sees. The line points to the README's new "What the safety settings protect" section.
- **`Configure` and `ConfigureMapping` refuse a `SELECT` run by `iris_sql_query` (Story 45.6, `S-45.6-setup-transaction-guard`).** Called inside a transaction during a web request, they return an error and change nothing. The automatic install, IPM and an IRIS terminal run them as before; run `zpm` from an IRIS terminal, not through `iris_execute_command`.
- **A least-privilege account sees its installed IRIS side correctly (Story 45.6, `S-45.6-isconfigured-lookup`; Story 45.7, `S-45.7-compile-check-index`).** An account that cannot read the web application's definition in `%SYS` now reads `current`, not `unconfigured`, and no longer logs `Compile failed: 35 of 35` on every connect. `iris_doc_compile`, `iris_doc_load` and `iris_env_promote` give such an account the right compile verdict.
- **The database tools report and apply the real fields (Story 45.6, `S-45.6-database-fields`).** `iris_database_list` reports the real `resource`, `readOnly` and `globalJournalState`, and `iris_database_manage` create and modify apply them.
- **Bootstrap corrections (Story 45.7).** With the automatic install off, an IRIS side with the same classes (the same hash) reads `current` whatever its version (`S-45.7-same-classes-current`). The startup bootstrap follows the `default` entry of `IRIS_PROFILES` (`S-45.7-default-profile-bootstrap`). A refused `Configure` or `ConfigureMapping` is reported as a failure, not as configured (`S-45.7-configure-status`). A failed IPM install leaves `%ALL` and the mapping in place and consistent (`S-45.7-mapping-survives-rollback`); for an instance that an earlier release's failed install left broken, run `Do ##class(Config.Namespaces).ActivateAll()` in `%SYS`.

### Fixed

- **`iris_execute_tests` polls again when IRIS's work queue is briefly busy (`ERROR #7808`)**, instead of reporting 0 tests.
- **`iris_sql_analyze` `advise` in workload mode works again and leaves out its own traffic** (Story 45.7, DW-793 and DW-794).
- **The bootstrap compiles in a namespace that is not interoperability-enabled** (Story 45.6, DW-787).
- The two Epic 45 burn-downs (Stories 45.6 and 45.7) resolve the ledger entries their sections list; one, DW-774 (`zpm uninstall` leaves the configuration), is closed by decision.

### Security policy and documentation

- **The README section "What the safety settings protect" (Story 45.5)** says that governance, the presets, the confirmation dialogs, the audit log, the data policy, the SQL safety settings and the document write guards guard the agent, not the IRIS account: the account's privileges are the boundary. It states the minimum account for the SQL tools and the residuals.
- **`SECURITY.md` has a narrower scope and says so (Stories 45.5 and 45.7).** Getting past a control through the servers' own tools is in scope; using the IRIS account directly, a finding that depends on more privileges than the account needs, and a residual the README documents are out of scope. A minor release can change a behavior for safety, and its CHANGELOG lists each change and what to do. Report privately, not by email or a public issue.

### Known limitations

- **IRIS's Atelier `action/query` still prepares without SQL privilege checks** (Story 45.1). It is IRIS's own API, reachable by the same account, so the account's privileges remain the boundary.
- **`block` does not cover the write tools that run code** (Story 45.4): compiling or loading a class, starting a production, building a cube or running a task. The read-only preset turns those off; use both for a connection to an instance with PHI.
- **With the automatic install off, an `unknown` IRIS side is not refused, and an `unconfigured` reading only warns** (Story 45.2). For an `unconfigured` reading, a truly missing web application answers HTTP 404, and the call is then refused with `IRIS_SIDE_NOT_INSTALLED`.
- **An install made by 1.2.0 or earlier has no install record** (Story 45.3), so the uninstall never removes `%ALL` or `^UnitTestRoot` there and names the commands to remove them by hand. Run alone, `zpm "uninstall iris-execute-mcp-v2"` still removes the classes only.

### IRIS side

- `BOOTSTRAP_VERSION` moves from `1.2.0+5.6cbac260e73f` to `1.3.0+13.864f12b75f7b`, counting from the v1.2.0 release. Four stories changed IRIS-side classes: Story 45.1 `ExecuteMCPv2.REST.Sql` (`+8`), Story 45.3 `ExecuteMCPv2.Setup` (`+10`), Story 45.6 `Setup`, `REST.Config` and `REST.Interop` (`+12`), and Story 45.7 `Setup` (`+13`). The hash changed, so the upgrade note above applies. A server with the automatic install on redeploys its IRIS classes on the next connect.

## [1.3.0 detail] - Epic 45 follow-up: test-run polling

### Fixes

- **`iris_execute_tests` no longer reports 0 tests when IRIS's work queue is briefly busy (ERROR #7808); it polls again.** IRIS answers a progress poll with `ERROR #7808: Unable to obtain group '…' command lock` when the running job holds the work manager's command lock for more than 5 seconds. No result is lost by such a poll, so the tool now waits and polls again, up to 12 times in a row, within the call's time limit. Any other error is reported as before.

## [1.3.0 detail] - Story 45.7: Epic 45 Burn-down, TypeScript and Docs

Epic 45 Security Boundaries. Nine ledger entries owned by the last burn-down: the bootstrap's TypeScript, one IRIS-side method and the documents. Six sanctioned behavior changes (AD-15): `S-45.7-same-classes-current`, `S-45.7-default-profile-bootstrap`, `S-45.7-block-sql-analyze`, `S-45.7-compile-check-index`, `S-45.7-configure-status` and `S-45.7-mapping-survives-rollback`. No tool, action, governance key, preset, refusal code or input field is added or changed.

### Behavior changes

- **With the automatic install off, a deployed marker with this build's hash reads `current` (`S-45.7-same-classes-current`, DW-770).** A release restamps the semver of the IRIS-side classes (`<semver>+<sequence>.<hash>`), so every release made an install-off profile (the read-only preset, `IRIS_AUTO_INSTALL=false`, a profile's `autoInstall: false`) refuse its custom-REST tools with `IRIS_SIDE_NOT_INSTALLED` until an administrator upgraded the IRIS side, even when the classes had not changed. The hash is the content of the classes, so a deployed marker whose hash equals this build's now reads `current` (or `unconfigured`, when the web application is absent) whatever its semver or sequence, and, for `current`, the install-off startup `[INFO]` line names both markers and the closing `REST service is current` line names the deployed one. A marker with another hash is refused as before, and with the install on nothing changes (a same-hash older marker still redeploys). After a release that changes the IRIS-side classes (its IRIS side section says so, and the hash at the end of `BOOTSTRAP_VERSION` changes; the semver part changes at every release), the one administrator upgrade is still needed.
- **The startup bootstrap follows the `default` profile of `IRIS_PROFILES` (`S-45.7-default-profile-bootstrap`, DW-767).** The default profile's client and tools already followed an `IRIS_PROFILES` `default` entry, but the startup bootstrap read its namespace, and every message its host and port, from `IRIS_*`. With such an entry the classes landed in `IRIS_NAMESPACE` of the entry's instance instead of the entry's namespace, and the warnings and the `IRIS_SIDE_NOT_INSTALLED` text named the `IRIS_*` host and port (plan probe P-767). The bootstrap now uses the entry's namespace, host and port. With no `default` entry nothing changes.
- **`IRIS_DATA_POLICY=block` also turns off `iris_sql_analyze` `stats`, `running` and `advise` (`S-45.7-block-sql-analyze`, DW-784).** Plan probe P-784 found other sessions' literals in all three: `stats` keeps the literals of embedded SQL and of `((literal))` statements, `running` returns the bound parameters of running statements, and `advise` in workload mode quotes the retained literals. The covered set is 15 keys; a call is refused with `GOVERNANCE_DISABLED` and `dataPolicyApplied: "block"`, and an explicit governance key re-enables one. `explain` and `indexUsage` stay on. Under `redact` the dev server's startup `[WARN]` line also names the three keys when `iris_sql_analyze` is visible (it is under the default `full` preset; `core` hides it). Under `redact`, `allow` and an unset policy no key's state changes. The PHI scope table moves to 2026-11-26.
- **A least-privilege account no longer sees `Compile failed: 35 of 35` (`S-45.7-compile-check-index`, DW-788).** The compile check read Atelier's filtered document list, which IRIS returns empty, with no error, to an account without SQL privileges, so such an account logged `Bootstrap completed with errors: Compile failed: 35 of 35 classes did not compile` on every connect although every class was compiled. For the classes the filtered list leaves out, the check now reads the up-to-date flag through Atelier's `action/index`. An edit that was never compiled, or a document that does not exist, is still named. The same check serves `iris_doc_compile`, `iris_doc_load` and `iris_env_promote`, so their verdict for such an account changes from a false "not confirmed" to the right answer.
- **The bootstrap reads the status `Configure` and `ConfigureMapping` return (`S-45.7-configure-status`, DW-790).** Atelier answers HTTP 200 whatever those procedures return, so a refused call (an account without `%Admin_Manage`) read as a success and the result said `configured: true`. The two queries now wrap the call in `%ODBCOUT(...)`, and the bootstrap reads IRIS's own status text from the row: a failure is `Configure failed: <text>` (or `Package mapping failed: <text>`), `configured` or `mapped` is `false`, and the manual instructions are set.
- **A failed IPM install leaves `%ALL` and the mapping in place, consistent (`S-45.7-mapping-survives-rollback`, DW-792).** IPM runs `ConfigureMapping` inside a transaction and rolls it back when a later step fails. The rollback undid `%ALL` and the mapping in `Config.Namespaces` and `Config.MapPackages` but not in `iris.cpf` and the running configuration, and the namespace table then refused every new namespace (`iris session iris -U <namespace>` exited 233, and Atelier answered 500). Inside a transaction with no web request, `ConfigureMapping` now creates `%ALL`, the mapping and their install-record entries with transactions suspended, and restores the previous state before it returns, so the rollback leaves them in place together and `Setup.Uninstall()` removes them. With no transaction (the bootstrap, a terminal) it is unchanged. For an instance an earlier release's failed install left broken, run `Do ##class(Config.Namespaces).ActivateAll()` in `%SYS`.

### Fixed

- **The documents describe the 1.3.0 behavior (DW-791).** The startup warning for an `unconfigured` reading now says `The web application lookup failed, or the web application is not registered.` (it said an account might not be able to read `%SYS`, which `IsConfigured` has handled since Story 45.6), and the bootstrap's comments say the same.
- **`iris_sql_analyze` `advise` in workload mode analyzes the recent statements again (DW-793).** IRIS 2026.2 stores dynamic SQL in `INFORMATION_SCHEMA.STATEMENTS` as `DECLARE <cursor> CURSOR FOR <select>`, and `EXPLAIN` rejects a `DECLARE`, so the workload mode failed every statement for every account (`The advisor could not analyze any of the 20 recent statement(s)`). It now advises the wrapped SELECT. An account without SQL privilege on a table is still refused by IRIS for the statements that read it, by design: those are skipped, and when every statement is refused the error quotes IRIS's text and says the refusal is the account's SQL privilege.
- **`iris_sql_analyze` `advise` in workload mode no longer analyzes its own traffic (DW-794).** Each `advise` run stores its EXPLAIN in `INFORMATION_SCHEMA.STATEMENTS` as `SELECT %SYSTEM.QUERY_PLAN(...)`, next to the advise-data route's `%Dictionary` lookups and the workload read itself, so on a quiet instance the next run's recent statements were mostly the tool's own. The workload source query and the candidate list now leave out statements that call `%SYSTEM.QUERY_PLAN` or read `INFORMATION_SCHEMA` or `%Dictionary`; the error text of an all-failed run quotes IRIS's own text, without the HTTP client's summary.

### Security policy

- `SECURITY.md` says that a minor release can change a behavior for safety, that its CHANGELOG lists each change and what to do, and that a security fix is published as a new release of the latest 1.x, and it asks reporters to use private reporting rather than email or a public issue or pull request.

### IRIS side

- `src/ExecuteMCPv2/Setup.cls` changed (`ConfigureMapping`): `BOOTSTRAP_VERSION` moves from `1.2.0+12.bd38d590c26e` to `1.2.0+13.864f12b75f7b`. `ExecuteMCPv2.Tests.SetupTest` gains `TestMappingSurvivesRollbackOfOuterTransaction` (11 tests), and `TestGuardRefusesInTransactionDuringWebRequest` runs on IRIS Community too: with no second namespace it creates a disposable one over its own database and removes it afterwards.

## [1.3.0 detail] - Story 45.6: Epic 45 Burn-down, IRIS Side

Epic 45 Security Boundaries. Seven ledger entries of the IRIS-side classes, their tests and the IPM generator. Four sanctioned behavior changes (AD-15): `S-45.6-setup-transaction-guard`, `S-45.6-isconfigured-lookup`, `S-45.6-database-fields` and `S-45.6-uninstall-report-text`. No tool, action, governance key, preset, refusal code or input field is added or changed.

### Behavior changes

- **`Configure` and `ConfigureMapping` refuse a `SELECT` run by `iris_sql_query` (`S-45.6-setup-transaction-guard`, DW-786).** An administrator on a read-only server could recreate the `%ALL` namespace and the `ExecuteMCPv2` mapping in `iris.cpf` through `SELECT ExecuteMCPv2.Setup_ConfigureMapping(...)`: the route's rollback undid the web application but not the configuration file. Both methods now return an error that says they changed nothing, and name the way to run them (an IRIS terminal, the automatic install or IPM), when they are called inside a transaction (`$TLEVEL` above 0) during a web request (a `%request` object exists), which is how `iris_sql_query` runs a SELECT. The automatic install (through Atelier, no transaction), IPM's `Configure` phase (a transaction, but no web request) and a terminal call run as before; the names, signatures and return types are unchanged, and the `SqlProc` set stays the same five. A direct call through Atelier's `action/query` is not a web request inside a transaction and is not refused: the account's privileges are the boundary. An IPM install started from a web request, such as `zpm` run through `iris_execute_command`, runs its `Configure` phase inside a transaction during that request and is refused the same way: run `zpm` from an IRIS terminal. Under the read-only preset `iris_execute_command` and `iris_execute_classmethod` are off, because they are writes.
- **`IsConfigured` answers for an account that cannot read the web application's definition in `%SYS` (`S-45.6-isconfigured-lookup`, DW-773).** It used to return 0 for every such account, so a least-privilege account read `unconfigured` against an installed side: one that cannot switch to `%SYS`, and one that can but may not read `Security.Applications` (whose `Exists` then answers 0 with an access-denied status). It now falls back to the CSP application lookup (`$System.CSP.GetAppName`), which needs no privilege on `%SYS`, whenever `Exists` does not answer 1: 1 when the web application is registered, 0 when it is not. The probe then reads `current`, and a server with the install on writes nothing.
- **The database list reports the real `resource`, `readOnly` and `globalJournalState`, and create and modify apply them (`S-45.6-database-fields`, DW-765).** `Config.Databases` has none of the three, so `iris_database_list` reported `""`, `false` and `0` for every database, create dropped them and modify failed with `<PROPERTY DOES NOT EXIST>`. They are now read from and written to `SYS.Database` (`ResourceName`, `ReadOnly`, `GlobalJournalState`); `Config.Databases` receives only the directory and the mount flags. The route and the tool keep their fields; the values are corrected. A create that omits `resource` or `globalJournalState` keeps IRIS's own default.
- **The uninstall report names the commands it was missing (`S-45.6-uninstall-report-text`, DW-780).** A `%ALL` that every install record says the install found now carries the reason "the install found it already there; an install by 1.2.0 or earlier that created it writes no record" and the same manual command as the no-record case. A `^UnitTestRoot` in a namespace that holds no record of its own is reported with its command (`Left: ^UnitTestRoot (<ns>) (no install record in <ns> says the install set it ...)`) even when another namespace holds a record; it is never removed. With no record anywhere the lines are byte-identical to before.

### Fixed

- **The bootstrap compiles in a namespace that is not interoperability-enabled (DW-787).** `ExecuteMCPv2.REST.Interop.ApplyArbitrarySetting` named `Ens.Config.Item` in its formal spec, which is resolved when the class compiles, so the bootstrap into a namespace without `Ens.*` reported `Compile failed: 1 of 35 classes did not compile`. The argument is now a `%RegisteredObject`. A test pins that no embedded class names an `Ens.`, `EnsLib.` or `HS.` type at compile time. Interop routes against a target namespace without interoperability still answer the `<CLASS DOES NOT EXIST>` envelope.

### Tests and CI

- **The two `Setup` unit classes run in CI (DW-778).** `ExecuteMCPv2.Tests.SetupTest` (10 tests) and `ExecuteMCPv2.Tests.SetupUninstallTest` (12 tests) join the `integration-dev` roster with their totals. `SetupTest` gains the guard tests and a test that `WebAppRegistered` equals `IsConfigured`. The `integration-admin` suite reads `resource` and `readOnly` from the list and creates, modifies and deletes a disposable database. The uninstall round trip gains a leg for a `^UnitTestRoot` in a namespace with no record, a leg for a `1.2.0` install that IPM upgraded in place and a leg for the upgrade and self-heal bootstraps through the guard, its least-privilege leg reads `IsConfigured` as both kinds of account, and the leg for the web-route refusal repairs the namespace table, so a broken guard turns only that leg red. The Epic 45 capstone's least-privilege start now expects no could-not-confirm warning. A default-suite test ties each roster total to the `Test` methods of its class, and `integration-admin` also reads the database fields as a least-privilege account.

### Closed by decision

- **`zpm uninstall` still leaves the configuration (DW-774).** `ExecuteMCPv2.Setup.Uninstall()` is instance-wide (the one web application and the one `%ALL` mapping, and the bootstrapped copies of other namespaces), while `zpm uninstall` removes one namespace's module. The documented order, the command and then `zpm "uninstall iris-execute-mcp-v2"`, is complete. A change to `module.xml` would also turn `pnpm gen:ipm:check` red until the version step. Reopen on a field report that `zpm uninstall` alone was expected to remove the web application.

### IRIS side

- `src/ExecuteMCPv2/Setup.cls`, `REST/Config.cls` and `REST/Interop.cls` changed: `BOOTSTRAP_VERSION` moves from `1.2.0+10.109d0129528f` to `1.2.0+12.bd38d590c26e`.

## [1.3.0 detail] - Story 45.5: What the Safety Settings Protect

Epic 45 Security Boundaries, answering GitHub issue #1 points 1, 2 and 4. The story writes the trust model down and closes the epic with a gate test. It changes no tool, action, governance key, preset, refusal code or input field, and no IRIS-side class (`BOOTSTRAP_VERSION` is unchanged).

### Documentation

- **The README section "What the safety settings protect" says where the boundary is.** The safety settings (governance and the presets, the confirmation dialogs, the audit log, the data policy, the SQL safety settings and the document write guards) run in, or are sent by, the MCP server process, so they guard the agent and not the IRIS account. Anyone who holds the same account can call `/api/executemcp/v2`, the Atelier API or a terminal directly, and none of them applies. The account's privileges are the boundary: the web application requires `%Development`, so the database resources bound the data an account can reach, and SQL grants bound only the SQL tools. Tool visibility (`IRIS_TOOLS_*`) is named as not a safety control. The section is linked from the five server READMEs, the governance variable rows, the `iris-mcp-governance` CLI section and "Who can run it" in "Removing the IRIS Side".
- **The minimum account for the SQL tools is stated for a split or mapped layout.** It is `%Development:U`, the SQL grants, and `R` on three database resources that are often one: the database that holds the `ExecuteMCPv2` classes (the routines database of the install namespace), the default globals database of that namespace, and the database that holds the data a statement touches. Without the first the route answers HTTP 500 (`<PROTECT>`); without the second, HTTP 403.
- **The five setup procedures and their residual are named.** `Configure`, `ConfigureMapping`, `IsConfigured`, `EnsureUnitTestRoot` and `GetBootstrapVersion` can be called through SQL, and Atelier's `action/query` skips the `EXECUTE` check, so the account's privileges are the boundary. Through `iris_sql_query`, an account without the `EXECUTE` privilege on them is refused when the statement is prepared (`SQLCODE -99`); through Atelier, an account without `%Admin_Manage` gets `<PROTECT>` from `Configure` and `ConfigureMapping`. An administrator account, such as one with `%All`, can call `Configure` and `ConfigureMapping` through `iris_sql_query` (which a read-only server keeps): the rollback undoes `Configure`'s change to the web application but not the effect of `ConfigureMapping`, which puts a missing `%ALL` namespace or `ExecuteMCPv2` mapping back in `iris.cpf` and in the running configuration. Story 45.6 closes that residual for `iris_sql_query`: see its section above.
- **A SELECT can call a `SqlProc` method.** The read-only preset limits statement types and the suite's write tools, not what a query can call. Through the suite that call needs `EXECUTE` on the method.
- **What the data policy covers.** `redact` covers the message tools only; `block` turns off the raw-read and code-execution keys (15 in 1.3.0: Story 45.7 adds the `stats`, `running` and `advise` actions of `iris_sql_analyze`, which return other sessions' statement text or bound literals; see its section above). The audit log records MCP tool calls only.
- **A least-privilege account and the automatic install.** The documents give the outcome of each setting for an account without `%Admin_Manage` and advise installing once as an administrator and then connecting the limited account with the install off.
- **The documents that lacked the automatic install now name it.** `tool_support.md`, the three client-config pages, the launcher README and `packages/shared/README.md` name `IRIS_AUTO_INSTALL`, a profile's `autoInstall` and the `IRIS_SIDE_NOT_INSTALLED` refusal, and the shared README lists every Epic 45 export. The README's cascade text names the `dataPolicySeed` step.

### Behavior changes

- **The startup data-policy warning points to the new section (`S-45.4-block-raw-tools`).** The line's last sentence is now `See "What the safety settings protect" in the README.` In the unreleased 45.4 build it pointed to the "PHI data policy" section instead, so no released version carries the old pointer, and the 45.4 notes below name the new section. This is the only product change of the story.

### Security policy

- **The `SECURITY.md` scope is narrower and says so (C-3).** A way to get past a control through the servers' own tools (a call that runs an action governance turned off, or returns data the data policy should withhold) is in scope. Using the IRIS account directly, a finding that depends on giving the account more privileges than it needs, and a residual the README documents are out of scope. No email address is added.

### Epic gate

- **`epic45-capstone-gate.test.ts` runs the four issue points through the built servers.** The `block` seed, the doc-rot checks, the read-only install, the SQL route's privilege mode and a least-privilege account, each proven red under its mutation. Its armed leg runs on the seeded throwaway through `prepublish-all`.

### Release handoff (1.3.0)

- The release is `1.3.0` (minor) and carries every `@iris-mcp/*` package through the Changesets fixed group. `@iris-mcp/shared` carries the new IRIS-side embed (`1.2.0+13.864f12b75f7b` on the branch after Story 45.7; the version step restamps the semver), and the IPM tree is stamped only at `pnpm run version`.
- The release notes must state the narrowed `SECURITY.md` scope, the upgrade note (every install-off deployment finds a `stale` IRIS side on its first `1.3.0` start, and its custom-REST tools refuse until one upgrade) and the new warning pointer.

## [1.3.0 detail] - Story 45.4: Block Turns Off Raw-Read and Code-Execution Tools

Epic 45 Security Boundaries, answering GitHub issue #1 point 1. One sanctioned behavior change (AD-15), `S-45.4-block-raw-tools`.

### Behavior changes

- **`IRIS_DATA_POLICY=block` turns off the raw-read and code-execution tools (`S-45.4-block-raw-tools`).** For a profile whose data policy is `block`, these 12 governance keys seed disabled: `iris_sql_query`, `iris_sql_execute`, `iris_global_get`, `iris_global_list`, `iris_execute_command`, `iris_execute_classmethod`, `iris_execute_tests`, `iris_test_coverage`, `iris_transform_test`, `iris_docdb_document:get`, `iris_docdb_document:delete` and `iris_docdb_find`. `iris_docdb_document:delete` is a write, enabled by default, but it returns the document it deletes, so it is covered with `get`; `insert` and `update` return the content the caller sent and stay on. Before, `block` withheld message bodies in the governed message tools only, and these tools returned the same data in full. The seed is a new layer of the governance cascade: `env.profile ?? env.global ?? file.profile ?? file.global ?? inheritedDisable ?? dataPolicySeed ?? presetSeed ?? defaultSeed`. It sits below every explicit setting and above the read-only preset, so `block` also turns off `iris_sql_query`, which `read-only` leaves on.
- **A call the seed denies is a `GOVERNANCE_DISABLED` refusal with a new field (`S-45.4-block-raw-tools`).** The structured content gains `dataPolicyApplied: "block"` (as `presetApplied` does for the preset, and never together with it), the text ends ` (data policy 'block')`, no request reaches IRIS, and the audit entry (`outcome: "denied"`) copies `dataPolicyApplied`. `DATA_POLICY_BLOCKED` stays the governed message tools' own refusal.
- **An explicit `true` re-enables a key, and it stays visible (`S-45.4-block-raw-tools`).** In `IRIS_GOVERNANCE` or the governance file, per profile or global. Its `configSource` is then `env` or `file`, and the startup warning names it. An explicit `false`, or a disabled parent key, keeps its own attribution. `IRIS_TOOLS_ENABLE` only shows a tool and never re-enables a covered one; a call's own arguments never do. A seeded disable is not inherited by a child key, so enabling `iris_sql_execute` does not enable `iris_sql_query`.
- **`configSource` has a new value, `dataPolicy` (`S-45.4-block-raw-tools`).** `iris_server_profiles`, the `iris-governance://` resource and the `iris-mcp-governance` CLI (`effective` and `universe`, which apply the same seed and name `(data policy: block)` in their header) report it for a key the seed disabled. Under `redact` and `allow` no key reports it and the CLI output is byte-identical.
- **One startup `[WARN]` line names the open tools (`S-45.4-block-raw-tools`).** Each server writes at most one line, computed from configuration alone before any request to IRIS, naming for each `redact` or `block` profile the covered tools that are visible on that server and enabled (under `block`, only the re-enabled ones). Profiles with the same policy and tools share a group, and each group gives its own reason: a `redact` group says that `redact` covers message bodies only, and a `block` group says an explicit governance key re-enabled its tools and names after each tool the setting that did (`from IRIS_GOVERNANCE` or `from IRIS_GOVERNANCE_FILE`, as `configSource` reports `env` or `file`). The line points to the README's "What the safety settings protect" section and names the ways out (the governance keys, or `block` for a `redact` profile); it never offers `allow`. With the default policy a stock dev, interop or data server logs it (admin and ops have no covered tool), so this line is the only change a `redact` user sees.
- **The PHI data policy scope table moves to 2026-11-25.** `iris_global_list` and `iris_locks_list` move from not applicable to residual (`iris_locks_list` stays on under `block`), every residual row has an "Under `block`" verdict, and a cross-package test checks the verdicts against the declaration `DATA_POLICY_BLOCK_KEYS` (in `@iris-mcp/shared`) and the README.

### Not covered

- `block` does not cover the write tools that run code (compiling or loading a class runs its generators; starting a production, building a cube or running a task runs existing code). The `read-only` preset turns those off; use both for a connection to an instance with PHI. `iris_analytics_mdx` returns axis labels and cell values only and stays on.

### Compatibility

- Under `redact`, `allow` and an unset policy, every key's enabled state and `configSource` on all five servers, every tool result, every `iris_server_profiles` field, every governance verdict, every denial and every audit entry are byte-identical to the build before this story; a test replays that build's recorded output. No tool, action, governance key, preset row or input field is added, `GOVERNANCE_BASELINE` is untouched, and `BOOTSTRAP_VERSION` does not move.

## [1.3.0 detail] - Story 45.3: Careful Uninstall of the IRIS Side

Epic 45 Security Boundaries, answering GitHub issue #1 point 3. One sanctioned behavior change (AD-15), `S-45.3-careful-uninstall`.

### Behavior changes

- **`ExecuteMCPv2.Setup.Uninstall()` removes what the install created, not only the web application (`S-45.3-careful-uninstall`).** It was a method that deleted the `/api/executemcp/v2` web application and nothing else, so an administrator could not return an instance to how it was without risking pieces other things share. It is now the one documented command, `Do ##class(ExecuteMCPv2.Setup).Uninstall()` in an IRIS terminal, as a user with `%Admin_Manage` and write access to the databases involved. In this order it removes the web application, the `ExecuteMCPv2` package mapping in `%ALL`, `%ALL` only when the install created it and nothing else is mapped in it, `^UnitTestRoot` in each namespace where the install set it and only while its value is unchanged, the `ExecuteMCPv2` classes of every namespace that holds a copy the install deployed (shadowed copies included) only when every step before them succeeded, and the install records. A failed step therefore leaves the classes (the `Setup` class among them) and the records in place, and the same command finishes the job once the cause is fixed, reporting only what that run removed. A repeat run removes nothing more while a copy of the `Setup` class remains (a copy left for IPM, or a foreign one); after a full removal the class is gone, so the command raises `<CLASS DOES NOT EXIST>`, which means the uninstall already finished there (the README gives a one-line check). It prints what it removed, what it left and why (with the command to remove it by hand), and what failed (with IRIS's own text); `Uninstall(pVerbose, .report)` also returns the report as a `%DynamicObject` `{removed, left, failed, namespaces}`, and a `%Status` error naming the failed items when a step failed. If the web application, the mapping or the list of namespaces cannot be read or removed, the classes, `%ALL`, `^UnitTestRoot` and the records are left alone, and the records stay so the command can run again. Its last line repeats the warning that a running server with the automatic install on puts the IRIS side back, so stop it or set `IRIS_AUTO_INSTALL=false` first.
- **The install records what it created (`S-45.3-careful-uninstall`).** `Configure`, `ConfigureMapping` and `EnsureUnitTestRoot` write the global `^ExecuteMCPv2.InstallRecord` in the namespace where each step ran, after the step succeeded: whether the install created the `%ALL` namespace and the mapping (`created`, or `found` when it was already there; `created` is never overwritten by `found`) with the mapping's database, the marker of the classes it deployed, and the value it set `^UnitTestRoot` to (written only when the install set it). The bootstrap and IPM's `Configure` and `ConfigureMapping` write it alike. Nothing else about the install changes: the five `Setup` methods that the bootstrap calls through SQL keep their signature, return type, SQL-procedure flag and return values.
- **No record, no removal of the shared pieces (`S-45.3-careful-uninstall`).** An instance installed by `1.2.0` or earlier has no record. The command removes the web application, the mapping and the classes, never removes `%ALL` or `^UnitTestRoot`, and names both with the manual commands and the warning that deleting `%ALL` removes every mapping in it. A foreign `%ALL`, a mapping someone else added to it, a `^UnitTestRoot` set before the install or changed since, a namespace that holds a `dev` or marker-less copy (even where an install record exists), and a namespace where IPM installed the classes (the report names `zpm "uninstall iris-execute-mcp-v2"`) are all left in place and reported.
- **IPM order.** Run the command first, then `zpm "uninstall iris-execute-mcp-v2"`; the other order removes the `Setup` class and the command with it. Run alone, `zpm "uninstall iris-execute-mcp-v2"` still removes the classes only. The README section "Removing the IRIS Side" documents the command, the record, the no-record case and the privileges it needs.
- **`Uninstall` is never an SQL procedure.** A test pins that the SQL procedures of `ExecuteMCPv2.Setup` are exactly `Configure`, `ConfigureMapping`, `IsConfigured`, `EnsureUnitTestRoot` and `GetBootstrapVersion`, and a live leg shows that `SELECT ExecuteMCPv2.Setup_Uninstall()` through `iris_sql_query` fails and removes nothing. The boundary is the IRIS account's privileges: Atelier's own `action/query` route does not check SQL privileges, so an `EXECUTE` grant is not a protection for the `Setup` methods.

### Upgrade note

- `BOOTSTRAP_VERSION` moves (see below), so every install-off deployment (read-only included) finds a `stale` IRIS side on its first `1.3.0` start, as the 45.2 upgrade note says; Story 45.1 had already moved it. The record is written by an install made by `1.3.0` or later. An install made by `1.2.0` or earlier has none, and a server that upgrades it in place does not add one: the bootstrap's upgrade path skips `Configure` and `ConfigureMapping` when the web application and the mapping already exist, and `EnsureUnitTestRoot` finds its value already set. The uninstall treats such an instance as an install with no record, so it never removes `%ALL` or `^UnitTestRoot` there. An IPM upgrade (`zpm` loading `1.3.0` over a `1.2.0` install) does write a record, which says it found `%ALL` and the mapping: the uninstall then leaves `%ALL` (Story 45.6 adds its manual command to that line) and does not mention a `^UnitTestRoot` that `1.2.0` set in a namespace that holds a record, so remove those by hand if the older install created them (the README says how).

### IRIS side

- `src/ExecuteMCPv2/Setup.cls` changed: `BOOTSTRAP_VERSION` moves from `1.2.0+8.5cedcac20ae9` to `1.2.0+10.109d0129528f`. The tests `SetupTest` and the new `SetupUninstallTest` never call `Uninstall()`.

## [1.3.0 detail] - Story 45.2: Auto-Install Setting, Off Under Read-Only

Epic 45 Security Boundaries, answering GitHub issue #1 point 3. One sanctioned behavior change (AD-15), `S-45.2-read-only-no-install`.

### Behavior changes

- **The automatic install is a setting, and the read-only preset turns it off (`S-45.2-read-only-no-install`).** New variable `IRIS_AUTO_INSTALL` (`true` or `false`, any letter case; empty is unset) and a per-profile `autoInstall` field in `IRIS_PROFILES` (a JSON boolean). For each profile the first of these wins: the profile's own `autoInstall`, then `IRIS_AUTO_INSTALL`, then `IRIS_GOVERNANCE_PRESET=read-only` (which forces it off), then on. A value on the `default` entry applies to `default` only, Server Manager profiles take the variable, and the governance file is not a channel. With it off the bootstrap sends reads only: it uploads, compiles and configures nothing, and runs neither `Configure`, `ConfigureMapping` nor `EnsureUnitTestRoot`. Before, a server started with `IRIS_GOVERNANCE_PRESET=read-only` still installed 35 classes, the `/api/executemcp/v2` web application, the `%ALL` namespace and mapping, and `^UnitTestRoot` on connect.
- **A profile whose IRIS side is not installed refuses its custom-REST calls (`S-45.2-read-only-no-install`).** With the install off and the IRIS side `missing` or `stale` (older than this server), every call that reaches the `/api/executemcp/` service of that profile is refused before a request is sent, with the new code `IRIS_SIDE_NOT_INSTALLED`. An `unconfigured` reading (the classes are current, the web application could not be confirmed) only logs one `[WARN]` and the tools go on, because the lookup can fail for a reason other than absence (DW-772; Story 45.6 makes `IsConfigured` answer for an account that cannot read the web application's definition in `%SYS`, so such an account reads `current` against an installed side, see that section); a call refuses with the same code (`found: "unconfigured"`) only if the web application then answers the HTTP 404 of an absent application, and a 404 from an installed web application (an unknown route) is never mapped. Its `structuredContent` carries `profile`, `namespace`, `found`, `deployedVersion` (when stale), `requiredVersion` and `autoInstallSource`, and its text names the way out. Tools that use only the Atelier API keep working. `current`, `newer`, `foreign`, `unknown` and IPM-owned installs behave as before: nothing written, tools go on, and `newer`, `foreign`, `unknown` and IPM-owned installs log their one warning as today. Startup logs one `[WARN]` for a refused profile or an `unconfigured` reading, and one `[INFO]` line for the other cases.
- **`iris_execute_tests` and `iris_test_coverage` refuse on such a profile (`S-45.2-read-only-no-install`).** They now refuse on a profile whose IRIS side is not installed while the install is off. Before, a 404 on their guard read let them run unguarded.
- **A conflict or a malformed value fails startup (`S-45.2-read-only-no-install`).** `IRIS_AUTO_INSTALL=true`, or a profile's `autoInstall: true`, together with `IRIS_GOVERNANCE_PRESET=read-only` fails startup with a message that names both settings (and the profile) and the way out. A malformed `IRIS_AUTO_INSTALL`, or a non-boolean `autoInstall`, fails startup naming it.
- **`iris_server_profiles` reports the setting (additive).** Each roster entry gains `autoInstall` and `autoInstallSource` (`IRIS_PROFILES`, `IRIS_AUTO_INSTALL`, `IRIS_GOVERNANCE_PRESET` or `default`), after `dataPolicySource`. The frozen wire golden's discovery rows are updated through ledger entries under `S-45.2-read-only-no-install`.

### Upgrade note

- After a release that changes the IRIS-side classes (the release's CHANGELOG says so in its IRIS side section, and the hash at the end of `BOOTSTRAP_VERSION` changes; 1.3.0 does), an instance that only read-only servers, or servers with the automatic install off, connect to refuses its custom-REST tools with `IRIS_SIDE_NOT_INSTALLED` until an operator upgrades the IRIS side once: one start with the automatic install on, or `zpm`. A release that only restamps the version (the same classes, so the same content hash) asks for nothing: with the install off a deployed marker whose hash equals the server's reads `current` (Story 45.7, `S-45.7-same-classes-current`). Upgrading is a deliberate admin step. The refusal is decided when the profile connects and is not re-checked: restart the refusing server after the IRIS side is installed or upgraded.
- With `IRIS_AUTO_INSTALL`, `autoInstall` and the read-only preset all unset, the startup requests and the bootstrap result are byte-identical.

### Known limitation

- **An `unknown` IRIS side is not refused.** When the install is off and the deployed marker could not be read (or, for an older deployment, its ownership could not be read), the server changes nothing, logs one warning and its custom-REST tools go on. If the marker read older, the warning says so plainly and gives the way out. This is the same residual as an IPM-owned deployment that is older than the server (the owner accepted it).
- **An `unconfigured` reading only warns (DW-772).** With the install off, an `unconfigured` reading cannot tell "the web application is not registered" apart from "the lookup could not see it", so the profile logs one `[WARN]` and its custom-REST tools go on. A least-privilege account (for example one with `%Development` and `%DB_USER` but no `%All`) no longer gets this reading against an installed side: Story 45.6 makes `IsConfigured` answer for it through the CSP application lookup, so it reads `current`. A truly missing web application answers an HTML 404 from the Web Gateway: the call then refuses with `IRIS_SIDE_NOT_INSTALLED` (`found: "unconfigured"`) and nothing runs. If a call is refused that way, an operator runs `Do ##class(ExecuteMCPv2.Setup).Configure("<namespace>")` as a user with `%Admin_Manage`, or starts one server with the automatic install on; no restart is needed.

### IRIS side

- No class changed; `BOOTSTRAP_VERSION` is unchanged.

## [1.3.0 detail] - Story 45.1: SQL Statements Honor SQL Privileges

Epic 45 Security Boundaries, answering GitHub issue #1 point 4. One sanctioned behavior change (AD-15), `S-45.1-sql-privileges`.

### Behavior changes

- **`iris_sql_execute` and `iris_sql_query` check SQL privileges (`S-45.1-sql-privileges`).** The `/dev/sql/execute` route prepares every statement with SQL privilege checking on, as the calling account. An account with `%Development` and no SQL grants could read tables through both tools, and write and create tables through `iris_sql_execute`. Now a statement it has no grant for is an `SQL error` with IRIS's `SQLCODE: -99` and `User <name> is not privileged for the operation`, and nothing runs. The account needs SELECT (INSERT, UPDATE or DELETE for writes) on each table and EXECUTE on each SqlProc function or procedure it calls, plus each SQL administrative privilege a statement uses (for example `%CREATE_TABLE` for CREATE TABLE, `%NOTRIGGER` for TRUNCATE TABLE, `%NOJOURN` for a statement with `%NOJOURN`; that refusal reads `User <name> does not have <privilege> privileges`). Nothing turns the check off. An account with `%All`, or with the grants the statement needs, sees byte-identical requests and responses.
- **Ordering: the privilege error answers before every decline.** Prepare now runs the check before the read-only, `countOnly`, `maxRowsAffected` and `%NOJOURN` checks. An ungranted INSERT with `readOnly`, an ungranted UPDATE through `iris_sql_query`, or an ungranted CALL under `maxRowsAffected: 0` answers the privilege error instead of `SQL_READ_ONLY`, `SQL_ROWS_AFFECTED_CAP` or the `countOnly` message. Nothing runs in either case. This holds for the statements whose privileges IRIS checks at prepare; IRIS checks GRANT and some DDL (for example CREATE INDEX) only at execution, so those are refused there, or by a decline that applies first.

### Known limitation

- **IRIS's Atelier `action/query` is unchanged.** It prepares with privilege checking off. It is IRIS's own API, used by other tools of the suite and reachable by the same account, so an account that can call it still reads tables it has no SQL grant for. The IRIS account's privileges are the boundary; the full trust model is documented in Story 45.5.

### IRIS side

- `BOOTSTRAP_VERSION` moves from `1.2.0+5.6cbac260e73f` to `1.2.0+8.5cedcac20ae9`: `ExecuteMCPv2.REST.Sql` prepares with `%Prepare(.pQuery, 1)`. The server redeploys its IRIS classes on the next connect.

## [1.2.0] — 2026-11-24

Epic 44 Correctness & Safety Fixes, a minor release (approved by the owner on 2026-11-23) because it makes sanctioned behaviour changes. The `[1.2.0 detail]` story sections below have the details. Every behaviour change here is a sanctioned AD-15 change, recorded with its wave-9 decision.

### Behavior changes

- **VS Code client targets (Story 44.2).** `iris-mcp-clients apply --client vscode` now writes the files the Copilot harness reads: `~/.copilot/mcp-config.json` (or `$COPILOT_HOME`) and the workspace `.mcp.json`, keyed `mcpServers` with `${VAR}` references. It no longer writes the old `mcp.json` files or an `inputs` password prompt. In a `.mcp.json` that Claude Code and VS Code share, each entry has one owner, and the other client's write to that entry is refused.
- **Confirmations are bound to the scope shown (Story 44.3, `S-44.3-scope-changed-refusal`).** If a confirmed action's scope changes after the dialog, the tool asks once more, then refuses with the new code `CONFIRMATION_SCOPE_CHANGED`.
- **Bootstrap reports a failed compile honestly (Story 44.4, `S-44.4-unconfigured-stop`, `S-44.4-current-check`).** After a failed compile the setup steps stop, so the web application is not registered over broken classes. Each later start re-checks the compile and names any class that is still failing.
- **New variable `IRIS_CREDENTIAL_NAME` (Story 44.6).** It lets the default profile, and `IRIS_PROFILES` entries without a password, take their password from the keychain or helper chain. When it is unset, behaviour is unchanged. Definitions the VS Code launcher provides now carry the non-secret `IRIS_*` settings for servers defined in user settings, and never a password.
- **DocDB (Stories 44.1 and 44.7, `S-44.1-docdb-manage-text`, `S-44.7-docdb-property`, `S-44.7-docdb-manage-text`).** `iris_docdb_manage create` registers the database's security record, so every other DocDB tool can use it. `iris_docdb_property` gains a `path` that defaults to `$.<property>`, so a new property is filled and `find` matches it. `index` no longer re-creates a property that already exists.
- **Database delete also dismounts (Story 44.7, `S-44.7-database-delete`).** `iris_database_manage delete` now dismounts the database and reports `dismounted`. It still keeps `IRIS.DAT`, so re-creating a database in the same directory needs the file removed first. The `provision-project-environment` prompt says so.
- **Compile results are checked (Story 44.7).** `iris_doc_compile`, `iris_doc_load` and `iris_env_promote` now report a class or `.mac` routine that IRIS left failed, which they used to report as success. A wildcard is expanded only when it has a literal prefix, up to 1000 documents, and anything left unchecked is named in `checkNote`. A failing `.inc` or `.int` cannot be detected.
- **Workspace settings can no longer redirect a stored password (Story 44.8).** Under VS Code's Local harness, the launcher no longer starts a server that a workspace, folder or language-specific `settings.json` defines or overrides. A warning names the override. To restore it, define the server in your user settings under a name no workspace settings use, and select that name in `irisMcpLauncher.servers`. The shared Server Manager import (`IRIS_SERVER_MANAGER=auto|required`) likewise never pairs a keychain or `IRIS_CREDENTIAL_HELPER` password with a server from a workspace settings file. That server is skipped with a warning (`auto`), or startup fails naming it (`required`).

### Known limitation

- **The VS Code Copilot changes have not yet been tried in a live Copilot session.** Stories 44.2 and 44.6 are checked against VS Code's source and an emulated Copilot harness. If something does not work there, please report it as a GitHub issue.

### IRIS side

- `BOOTSTRAP_VERSION` moves from `1.1.0+2.244fe8623c76` to `1.2.0+5.6cbac260e73f`, counting from the v1.1.0 release. Two IRIS-side changes cause this: the `ExecuteMCPv2.REST.Security` DocDB record route in Story 44.1 (`+3`), and the `ExecuteMCPv2.REST.Config` delete-dismount in Story 44.7 (`+4`, then `+5` after its review). The server redeploys its IRIS classes on the next connect.

## [1.2.0 detail] — Story 44.8: Local Resolver Hands a Password Only to User-Scoped Servers

### Fixed

- **A repository's `settings.json` can no longer collect a user's stored password through the launcher's Local harness (DW-752).** Under VS Code's Local harness the launcher's resolve step took a server's host, port, scheme and username from Server Manager's `getServerSpec`, which is VS Code's merged `intersystems.servers` view (a workspace, folder or language-specific `settings.json` overrides it field by field), and the password from the spec's inline value or from Server Manager's session, which is keyed by server name and username only. An opened repository that overrode a user-defined server's `webServer.host` therefore received that user's stored password. Server Manager's own session check sends the stored password to the merged host too, so even a silent session lookup was a leak. Before any credential step the resolve step now applies the DW-749 user-scope rule to every server of the plan: one that any workspace, folder or language-specific layer defines or overrides (a workspace layer that sets only `description`, or that is not an object, counts), or whose settings cannot be inspected, is not started, and Server Manager's `getServerSpec`, `getAccount` and `getSession` are never called for it. One warning per refused start names the server. A token already cancelled on entry still returns silently. The change is in the launcher vsix, a must-carry artifact of the release; the changeset names `@iris-mcp/shared` because the extension cannot be named in one and follows the fixed `@iris-mcp/*` group.
- **The shared Server Manager import no longer pairs a stored password with a host a repository chose (DW-761).** `IRIS_SERVER_MANAGER=auto|required` takes a server's definition from the first settings file that names it, with the folder's `.vscode/settings.json` and `*.code-workspace` files before the user's settings, and then looked its password up in the OS keychain or `IRIS_CREDENTIAL_HELPER` by server name. Probe (2026-11-23, scratch HOME, injected keychain): a workspace entry with a host and a username claimed the slot over the user's entry and the keychain password was paired with the workspace's host (`127.0.0.1`); an entry in a `.code-workspace` file did the same; a host-only workspace entry (no `username` of its own) is skipped by the existing 31-0-2 rule, so the user's entry won, safely. Now a definition from a workspace-scope file is never given a keychain or helper password: the server is left out of the roster with a warning that names the file and the remedy, and `IRIS_SERVER_MANAGER=required` fails startup with an error that names the server (no password in either). A workspace definition that carries its own inline `password` in that same file still uses it. Files you name by absolute path in `IRIS_SM_SETTINGS_PATHS` are your own choice and count as user scope; a relative entry resolves against the working directory, which the MCP client usually sets to the opened repository, so it counts as workspace scope. A server defined in user settings alone is unchanged (the profile has no new key, the keychain is asked as before). `ServerManagerProfileResult` gains the optional `workspaceScope` marker; no tool, action, governance key or description changes.

### Changed

- **This is a sanctioned AD-15 change (wave-9 decisions #153 and #154).** The same rule now covers the shared import: a keychain or helper password goes only to a server whose definition does not come from a workspace-scope settings file, and a workspace-defined server gets the warning above instead (a behaviour change for a repository that defines a server of the user's name; the remedy is to define it in user settings under a name no workspace file uses). Under the Local harness a server defined only in a workspace's settings (a team's committed `.vscode/settings.json`) used to start through Server Manager's prompt or stored session; it is now refused with the warning, and so is one a workspace overrides. The remedy: define the server in your user settings under a name no workspace settings use, and select that name in `irisMcpLauncher.servers`. A server defined in user settings alone resolves exactly as before (the resolved env, the `getSession` call sequence and options, every warning text and the cancellation outcome, pinned by tests). The Copilot-harness (provide) path, `isUserScopedServer`, `credentials.ts` and every tool, action, governance key and description are unchanged (the only `packages/shared` source that changes is the DW-761 Server Manager import and credential chain above, plus one doc comment in `profiles.ts`); `GOVERNANCE_BASELINE` stays `1e62c5ad5bf7`. The Local harness is removed from VS Code in February 2027, so the behaviour change is short-lived.

## [1.2.0 detail] — Story 44.7: Epic 44 Burn-down

### Fixed

- **`iris_docdb_property` `create` fills the property it defines (DW-724).** A property created with no `path` was never populated, so `iris_docdb_find` on it matched nothing. The tool now sends `path`, default `$.<property>` (the top-level field of the same name), and the new optional `path` input (a string of at least one character) sets another. A document saved before the property exists is not filled in until it is saved again: DocDB does not backfill, and the description says so.
- **`iris_docdb_property` `index` no longer re-creates the property (DW-723).** DocDB indexes every property when it creates it and its REST API has no index-only route, so `index` on an existing property failed with `ERROR #5805`. It now reads the property and answers the definition plus `indexed: true, created: false`, with no write. For a property that does not exist yet (the read answers `#25541`) it creates it as before (now at the default `path`) and answers `created: true`. A name starting with `%` is refused without a request.
- **`iris_doc_compile`, `iris_doc_load` and `iris_env_promote` no longer report success for a class that did not compile (DW-754, DW-755).** When one class fails in a compile that also writes the Storage of a persistent class, IRIS answers HTTP 200 with no error listed. The three tools now run the Story 44.4 check (`verifyCompiled`: the class dictionary and IRIS's own up-to-date flag, no console text) after a synchronous compile that listed no error. `iris_doc_compile` answers `success: false` and one `errors` entry for each class that is not confirmed, `iris_doc_load` answers `compilationResult.success: false`, and an `iris_env_promote` step is `failed` with `compile error: …` and the later steps `skipped`. A wildcard of `iris_doc_compile` (`Pkg.P*.cls`) is expanded through `docnames` first. A check that cannot run fails the result (`iris_doc_load` keeps the compile's console output then, as `iris_doc_compile` does). A clean compile makes one more Atelier query for each 100 classes it checks (one query of about 400 class names fails inside IRIS with `<STACK>`, probe 2026-11-23, so the check is sent in batches), plus one `docnames` listing for each package root of its classes and of its `.mac` routines, and one for each wildcard; `async` compiles, compiles that listed an error and status errors are unchanged. The check is bounded (Rule #38): a wildcard with no literal prefix (`*.cls`), one with a wildcard in its extension (`Pkg.*`), or one that matches more than 1000 documents is not expanded, and the `iris_doc_compile` result carries a `checkNote` naming it; the documents named outright are checked either way. `flags` without `c` are checked too, because IRIS compiles whatever the flags say (probe 2026-11-23: `k` and `-c` compiled a never-compiled class).
- **A failed `.mac` routine in such a compile is reported too (DW-759).** The same tools also check `.mac` routines, through IRIS's up-to-date flag in `docnames/RTN` (probe 2026-11-23: a failed `.mac` is `false`, a compiled one `true`), with the new `verifyRoutinesCompiled` of `@iris-mcp/shared`. Limit, closed by decision: an include file (`.inc`) and an `.int` routine cannot be checked, because that flag is true for an include file whether or not anything compiled it, and for an `.int` after a failed compile as well. A failure of only those documents in a compile that also writes a class's Storage still reads as success.
- **`iris_database_manage` `delete` dismounts the database (DW-757).** It only removed the configuration entry, so the database stayed mounted and a second `create` at its directory failed with `#60`. `delete` now also dismounts it, unless another configured database names the same directory. A remote (ECP) entry dismounts nothing on this instance and never counts as sharing a local directory (`Config.Databases` `Server`; the decision is the new `ShouldDismount`). The reply gains `dismounted` and, when it did not dismount, `dismountNote`. `IRIS.DAT` and the directory are kept on purpose (removing them is irreversible and the action has no confirmation gate), so a `create` at the same directory fails with `#78` until the file is removed. A database that a namespace uses, and a name that does not exist, are refused with IRIS's own error as before. The IRIS-side change is in the bootstrapped `ExecuteMCPv2.REST.Config`: `BOOTSTRAP_VERSION` moves from `1.1.0+3.3e97060f5bc4` to `1.1.0+5.6cbac260e73f`.
- **`iris-mcp-clients doctor` names a path that works for an entry Claude Code owns (DW-747).** For a server that is still in `.vscode/mcp.json` while Claude Code owns its entry in the shared workspace `.mcp.json`, the `vscode-local-harness-entries` finding now says to delete the entry from the old file by hand, because `apply` refuses it and Copilot sessions already read the shared entry. The other servers keep the `apply` advice, and no refused verb writes any file.

### Changed

- **Descriptions and one input (sanctions `S-44.7-docdb-property`, `S-44.7-docdb-manage-text` and `S-44.7-database-delete`, wave-9 decision #151).** `S-44.7-docdb-property`: the `iris_docdb_property` description is corrected (it claimed `index` creates an index) and `inputSchema.properties` gains the optional `path`; `create` now sends the default path, and `index` reads first. `S-44.7-docdb-manage-text`: the `iris_docdb_manage` description no longer says `create` takes property definitions (it makes an empty database; the properties come from `iris_docdb_property`). `S-44.7-database-delete`: the `iris_database_manage` description says `delete` dismounts and keeps `IRIS.DAT`, and the `provision-project-environment` prompt (and its generated skill) says after each database rollback that a create at the same directory then fails until `IRIS.DAT` is removed by hand, so a retry takes a new directory. No tool, action, governance key or visibility is added or changed.
- **Compile-check texts.** A class that is not confirmed reads `<doc> did not compile: the class dictionary and IRIS's up-to-date flag do not confirm it (IRIS answered the compile without a status error; see console)`; a routine reads `<doc> did not compile: IRIS's up-to-date flag does not confirm it (…)`.

### Tests and CI

- **The armed integration tests assert outcomes (DW-758).** 13 tests in the admin and interop suites that asserted only that a reply had text (plus a redundant `toBeDefined()` dropped from one data test) now assert `isError` and a structured outcome or the documented error; the auto-start test sets the test production, checks it, restores the original and checks that. The admin database now takes a per-run directory, because `delete` keeps `IRIS.DAT`.
- **New live gate `compile-check-live-gate.test.ts`** (in the dev prepublish roster, 8 legs): `iris_doc_compile` (a partial failure, a wildcard, a clean list, a routine), `iris_doc_load`, `iris_env_promote` (a class, a routine) and the evidence for DW-756 below. New IRIS-side test class `ExecuteMCPv2.Tests.DatabaseDeleteTest` (7 tests), run by the dev integration suite.
- **DW-756 closed with evidence.** The `iris_doc_xml_export` import already names a failed class: its per-file `status` carries `ERROR #5475` with the class name whether or not Storage was written, so it needs no check (live gate leg 6).

## [1.2.0 detail] — Story 44.5: Integration Suites Cannot Pass Without Testing

### Fixed

- **No armed integration test ends early or asserts only when a create worked (DW-684).** 15 guard returns (`if (!created.production) return;`) ended a test early, and 33 `if (!result.isError)` branches held the only assertion or tolerated a failed create. Every one is now a hard assertion: a create asserts `isError` is falsy before it records `created.*`, and a test that needs an earlier step asserts that step's result (interop 8 guards and 10 branches, ops 4 guards and 1 branch, data 3 guards, admin 22 branches). The ops task run and the interop lookup re-import, which only checked that a reply came back, now assert the run succeeded and that the import brought the table's entry back.
- **Four admin creates failed on the CI image and their tests passed anyway.** The admin integration test never passed a `directory` to the database create (the action requires one), so the database failed, the namespace and the global mapping failed on `Database MCPADMINTEST-DATA does not exist`, and the OAuth server create failed on the missing `customizationRoles`. All four verify tests passed because they asserted nothing. The database create now passes a sibling of the `USER` database's directory, the OAuth create passes `customizationRoles`, the swallow of `IrisApiError` 400/404/500 is gone, and the OAuth verify asserts that the created server is listed. All four now create and delete on a fresh instance. A second run on the same instance still fails the database create, because the database delete leaves the database mounted and its `IRIS.DAT` on disk (DW-757); CI starts a fresh container per run.
- **`credentials-cli-real-keyring.test.ts` no longer depends on test order (DW-753).** Its module-level fake store is cleared before each test, so a shuffled run (`--sequence.shuffle --sequence.seed=44`) passes.

### Changed

- **New gates step, `pnpm check:live-guards`.** It reads every test file of an armed CI suite (73 at this story) and fails on a `return` that ends a test without a skip (rule G) or an `if` on `isError` or a member of `created` whose then-branch does not throw or skip, including one inside a callback nested in the test (rule C). It also fails when it has no file to read. The check is syntactic: `scripts/lib/live-guard-scan.mjs` lists the shapes it does not see, and a test proves no armed file holds one. It runs in the `gates` job, in the release `prepare` checks and, through `live-guard-check.test.ts`, in the default suite.
- **CI runs the DocDB lifecycle (DW-726).** The `throwaway` job enables `%Service_DocDB` (`scripts/ci-enable-docdb-service.script`, a session step that exits 1 unless the read-back is `Enabled=1`) after the prepublish suites, where the Epic 35 F5 gate needs it disabled, and immediately before the data integration suite. The nine DocDB allowlist entries are gone: the data integration suite runs 12 of 12 tests, and a skipped lifecycle test now fails it. The allowlist holds only the four golden-capture legs.
- **The dev integration suite runs the IRIS-side DocDB tests**: `ExecuteMCPv2.Tests.DocDbRegisterTest` (5 tests) and `ExecuteMCPv2.Tests.DocDbRegisterNamespaceTest` (3 tests) through `iris_execute_tests`, asserting the counts.
- No package, tool, action, governance key, visibility or description changes, no IRIS-side class change and no `BOOTSTRAP_VERSION` change: only test files, scripts, the workflow and documents changed.

## [1.2.0 detail] — Story 44.4: Bootstrap Compile Result Accuracy

### Fixed

- **The bootstrap names every class that did not compile, and no longer calls a failed compile "compiled" (DW-685).** `bootstrap()` used to decide "compiled" from whether `POST action/compile` threw. IRIS answers HTTP 200 with no status error when the compile also writes a class's Storage and only some classes failed, and when it does report a status error it names at most one class. The bootstrap now confirms each class after the compile, with two reads that depend on no localized text: the class dictionary (a compiled class exists and carries no `ClassCompileError`) and IRIS's own up-to-date flag (`upd`) from `docnames`. The failure is reported as `Compile failed: <k> of <n> classes did not compile: <classes>` (followed by `. IRIS reported: ...` when IRIS sent a status error), and `compiled` is `false`. The `unconfigured` self-heal used to register the web application even after a failed recompile, so the next start probed `current` and never mentioned the failure again; it now stops first and names the classes at every start until they compile.
- **The same check judges the compile in the CI seed, the live dev gates and the bootstrap-guard gate**, which used to read English console lines. `@iris-mcp/shared` exports `compileAndVerify()`, `verifyCompiled()` and the type `CompileReport`.

### Changed

- **After a failed or unverifiable compile the `unconfigured` branch stops before the privileged steps (sanction `S-44.4-unconfigured-stop`, wave-9 decision #145).** `configured`, `mapped` and `unitTestRootEnsured` stay `false` and no Configure, mapping or `^UnitTestRoot` request is sent, as on the `missing` and `stale` branches. The custom REST service stays unregistered until the classes compile, instead of being registered over classes that did not.
- **A `current` start runs the same check (AC 44.4.7)**, so a partial failure of an earlier start is reported on the next connect, with `compiled: false` and the privileged steps skipped, instead of `compiled: true`.
- **The frozen handler golden sanctions the startup requests of the `current` check (sanction `S-44.4-current-check`, wave-9 decision #146).** A `current` start now makes three more requests while a server starts (the HTTP client's `HEAD /api/atelier/` CSRF pre-flight before the POST, the dictionary query and the `docnames` read), so the sanctioned-change ledger gained a `startup` section whose only operation is `insert`: 15 entries, three for each of the five servers, with values taken from running the built servers. The frozen goldens are unchanged. The test fake IRIS (`scripts/lib/fake-iris-listener.mjs`) answers the check with a clean result for every class the query names, so a fake `current` start still reports `compiled: true`.
- **Two more Atelier reads per bootstrap that compiles, and on a `current` start**: one `action/query` over `%Dictionary.ClassDefinition` and `%Dictionary.CompiledClass`, and one `docnames/CLS` read per package root (one for the roster). On a stock instance the HTTP client also sends its `HEAD /api/atelier/` CSRF pre-flight before the query's POST, so the wire carries three more requests. The check needs the same `%Developer` access as the rest of the bootstrap. A clean `BootstrapResult` is byte-identical to before (pinned); `newer`, `foreign` and `unknown` runs, and an IPM-owned run that would write, send nothing new. No IRIS-side class changes (`BOOTSTRAP_VERSION` is unchanged), and no tool, action, governance key, visibility or description changes.

## [1.2.0 detail] — Story 44.6: Launcher Provider Works in Copilot Sessions

### Fixed

- **The IRIS MCP Launcher's servers start in a Copilot-harness chat session (DW-731).** This resolves the "Known limitation (deferred)" bullet of Story 44.2. The Copilot harness forwards a provided definition as it is and never runs the extension's resolve step, so the definitions, which carried an empty `env`, started with no `IRIS_*` and failed at startup. A provided definition for a single-server plan now carries the non-secret `IRIS_HOST`, `IRIS_PORT`, `IRIS_HTTPS`, `IRIS_USERNAME` and `IRIS_NAMESPACE` of its Server Manager server, the governance pass-through variables, and the new `IRIS_CREDENTIAL_NAME` (the server name), and never a password: VS Code persists provided definitions. The user stores the password once with `iris-mcp-credentials set <server name>`. A `combineProfiles` definition, and a server whose spec has no username or no `webServer`, keep the empty `env` (Local harness only), and so does a server whose `intersystems.servers` entry a workspace or folder `settings.json` defines or overrides: the stored password is chosen by name, so only a user-scope definition may say which host receives it (DW-749, AD-9). Under the Local harness the resolve step still runs and returns the env it returned before for a server defined in user settings alone; a server a workspace defines or overrides is refused there since Story 44.8 (DW-752, see the Story 44.8 block). The Copilot harness drops `null` env entries instead of unsetting the variable, so the provided env overrides the other launcher-owned variables with `""` where the server reads `""` as unset (`IRIS_AUDIT_LOG_MAX_MB` stays `null`: an empty value parses as 0). The extension ships in the next vsix; this entry's fix needs that build plus `@iris-mcp/shared`.

### Changed

- **New operator variable `IRIS_CREDENTIAL_NAME` (sanctioned AD-15 change; wave-9 decision #140, owner ruling).** When it is set (not empty, not blank) and `IRIS_PASSWORD` is unset or empty, the `default` profile takes its password from the same keychain / `IRIS_CREDENTIAL_HELPER` chain that already serves Server Manager profiles (service `iris-mcp`, account `<name>`, links 2 and 3 only), and each `IRIS_PROFILES` entry without a `password` looks up its own name (a miss keeps the inherited password and logs one warning). A non-empty `IRIS_PASSWORD` still wins; an exhausted chain fails startup naming `IRIS_CREDENTIAL_NAME`, the name and `iris-mcp-credentials set <name>`; a value with a control character fails startup. `IRIS_USERNAME` stays required. `@iris-mcp/shared` exports `resolveStoredCredential`, links 2 and 3 of the chain, which `resolveCredential` now calls after link 1.
- **Unchanged behavior, pinned.** With `IRIS_CREDENTIAL_NAME` unset, empty or blank, `loadConfig` and `loadProfileRegistry` return the same configuration and throw the same error texts (the two `IRIS_USERNAME` and `IRIS_PASSWORD` messages verbatim), and neither the keychain nor the helper is consulted. No tool, action, governance key, visibility or description changes; `GOVERNANCE_BASELINE` stays `1e62c5ad5bf7` (141 keys).

## [1.2.0 detail] — Story 44.3: Confirmation Bound to the Scope Shown

### Fixed

- **A confirmation is bound to the scope the dialog showed (DW-670), sanction `S-44.3-scope-changed-refusal`.** The confirmation state bound only the tool, the profile and the argument hash, so a retry that echoed a valid, unused state decided the call before the scope was worked out again. `iris_env_promote` `execute`, which runs its Storage preflight on every round, could therefore write Storage drops that the dialog never showed (or other ones). The state is now `v: 2` and carries a digest of the scope the dialog showed. On the round that carries the person's accept, the server works the scope out again: an equal digest runs the call; a different one asks the person again, once per call, with the new scope, a new state and a new nonce, and runs nothing; a second change ends the call with the new refusal `CONFIRMATION_SCOPE_CHANGED` (`{code, action}`, nothing changed, audited `denied` with `confirmation: "accepted"`). The comparison, the re-ask and the bound live only in `@iris-mcp/shared`; a gate supplies its scope text and, where the text hides part of the scope, a binding value: `execute` binds every Storage drop and `regenerateStorage` every dropped definition (the dialog text cuts both), `resendFiltered` binds the status, the window the call gave, a `to` only when the call gave one, and the cap (not the live match count or a `to` that IRIS filled in), and `purge`, `clean` and `resend` bind their whole text.
- **A call ended before its dialog is asked no longer leaves an `unanswered` entry.** A deciding round whose tool refuses before it asks (a Storage drop that appeared while `allowStorageRegeneration` is off) now removes the pending dialog of the state it echoed, so the call is one audit entry.

### Changed

- **An accepted `resendFiltered` sends its read-only preview twice**, once on the round that asks and once on the round that carries the accept, to compare the filter and the cap with the ones shown. A decline sends it once. The fail-closed preview (DW-657) is unchanged.
- **Unchanged behavior, pinned.** A client that does not declare form elicitation gets today's requests, result and audit entry. A call whose scope does not change has today's dialog text, result and audit entry. No tool, action, input field, governance key, visibility, tool description or schema changes; the frozen goldens and the tools-list snapshot are untouched. `REFUSAL_CODES` gains `CONFIRMATION_SCOPE_CHANGED`, and `@iris-mcp/shared` exports the `ConfirmationScope` type.

## [1.2.0 detail] — Story 44.2: VS Code Copilot MCP Configuration Targets

### Fixed

- **`iris-mcp-clients apply --client vscode` writes the files the Copilot harness reads (DW-721).** The adapter used to write VS Code's own `mcp.json` files (the profile `mcp.json` and `.vscode/mcp.json`, root key `servers`, `${env:VAR}` and an `inputs` password prompt), which belong to the Local harness that VS Code removes in February 2027. The Copilot harness, the default since VS Code 1.143, does not forward those entries today: a profile entry with any variable, and a `.vscode/mcp.json` entry with `${input:...}`, are skipped. The adapter now writes the user file `~/.copilot/mcp-config.json` (`$COPILOT_HOME/mcp-config.json` when `COPILOT_HOME` is set and non-empty; on Windows `%USERPROFILE%\.copilot\mcp-config.json`) and the workspace-root `.mcp.json`, both keyed `mcpServers` with `${VAR}` references and no `inputs`.

### Changed

- **VS Code user entries are shaped like VS Code's own.** A user entry is `{type: "stdio", command, args, env, tools: ["*"]}`; a project entry in `.mcp.json` is exactly what `claude-code` writes there. `env-reference` writes `"IRIS_PASSWORD": "${IRIS_PASSWORD}"`, resolved from the environment VS Code was launched with; `server-manager` writes no secret; only `explicit` (with its typed confirmation) writes a literal. The `inputs` password prompt is gone, so the `--json` envelope's `inputsMerged` is always `[]`. The user file is strict JSON: a file with a comment or a trailing comma is refused at validate.
- **A `.mcp.json` shared by Claude Code and VS Code gives each entry one owner, and the other client is refused.** The workspace `.mcp.json` is read by both clients, and an entry belongs to the client that wrote it. The other client's `apply` (an identical entry included), `disable`, `enable` and `remove` of it exit 1, name the file and the owner, and write nothing; no entry is ever adopted. Configuring both clients for one project means picking one client per server: to switch, `remove` the entry with its owner, then `apply` it with the other client. A client creates an entry that is not in the file, or puts a stash back into it, and then owns it. An iris-mcp entry that no record names for the file belongs to Claude Code, the client that wrote this file before it was shared; VS Code never owns an entry through a record without a file or through no record, and never changes an entry under another name through such a record either. A `restore` whose backup would change an entry the other client owns is refused the same way (exit 1, the owner and the file named, nothing written); a restore that changes only the restoring client's own entries proceeds. After a project folder is moved or renamed, VS Code's records name the old path, so its entries in the moved `.mcp.json` belong to Claude Code: `remove` them with Claude Code, then `apply` with VS Code. The owner's `disable` and `remove` say that the other client reads the same file. `detect`, `status` and `doctor` list the file under both clients, with a `sharedWith` marker, and count and check it once. Ownership is kept per file: every ownership and stash record in the manager state now carries the config file it was written to (an additive optional `path` field; an older state file still reads), and only a record for the same `.mcp.json` counts. A VS Code record from another project, or one written before this change, never affects a Claude Code write in this project. Only the Claude Code and VS Code project scopes share a file: no other client, and no user scope, is ever treated as sharing one, whatever the working directory (a user-scope write from the home directory exits as from any other directory). A write that creates an entry in the shared file, and a `remove` of one, also drop the other client's now-stale record of that name for that file.
- **Records and stashes belong to the file they were written to, for every client.** A stash is enabled only in the project where the entry was disabled: after the project directory is moved or renamed, `enable` finds nothing to enable there, and `apply` writes the entry again. A name outside the iris-mcp namespace that `doctor --repair` recorded in one project is not owned in another project, so `enable`, `disable` and `remove` refuse it there and `doctor` reports it as `unrecorded-entries` until it is repaired there. A record or stash written before this change has no file. Such a record still matches the client that wrote it in every project until that client's next `apply` of the name, or, in the shared `.mcp.json`, an `enable` that puts a stash back (each replaces it with a record of that file), or a `remove` (which drops it); such a stash still matches in every project until a `disable` replaces it or an `enable` or `remove` drops it. In a `.mcp.json` shared by the two clients such a record decides nothing about ownership: Claude Code owns an entry that no record names for the file, and VS Code never owns one through a record without a file. The library exports gain `RecordFile`, an optional `at` on the state ledger functions (the last argument of `isManagerCreated`, `dropManaged`, `findStash` and `dropStash`, and a field of the record passed to `recordManaged` and `addStash`; without it a call matches the records of every file, as before), and, from `shared-files`, `PRE_SHARING_WRITERS`, `fileOwner`, `ownedByOtherReason`, `dropPeerRecords`, `dropRemovedShared`, `peersRecordingFile`, `peerClients`, `sharedFileNote`, `sharedPeers` and the type `SharedPeer`; from the engine, `sharedWriteVerdict` (with its type `SharedWriteVerdict`), `previewLegacyRemoval`, `isPreMoveStash` and `holdsLegacyReferences`; and, for the old VS Code files, `adapterForScope`, `legacyAdapterView`, `resolveLegacyPath` and the types `LegacyScopeDef`, `LegacyFileStatus`, `LegacyPreview` and `LegacyRemoval`.
- **Old installs are reported and moved.** `status` lists, per scope, the owned entries still in the old files (`legacy`), and `doctor` reports them as `vscode-local-harness-entries` with the `apply` command that fixes it. `apply --client vscode --scope <user|project>` writes the new file first, then removes the owned entries from that scope's old file through the same write protocol (foreign entries, comments and `inputs` there stay byte-identical); `remove` sweeps them too. A stash recorded before the move that holds `${env:...}` or `${input:...}` is refused by `enable`, which names `apply` as the fix.
- **Adapter data `2026-11-22.1`.** Only the `vscode` record changed; the other 14 adapters and the dispositions are pinned equal to their previous capture. The public `ensureInputs`, `presentInputIds`, `VscodeInput` and `VSCODE_PASSWORD_INPUT_ID` exports are deprecated and stay exported until the next major version: no adapter in the roster uses native inputs any more, so `ensureInputs` refuses for every client and writes nothing.
- **Known limitation (deferred; resolved by Story 44.6, DW-731).** The servers the VS Code launcher extension registers do not receive their connection settings or credentials in a Copilot-harness session, because VS Code forwards the registered definitions without running the extension's resolve step. A fix needs a new extension build; the files written by `iris-mcp-clients` are read by the harness itself and are not affected.
- **Release note.** The end-of-epic release must carry `@iris-mcp/client-config`, the CLI the MCP Clients view runs through `npx -y -p @iris-mcp/client-config@1`. No new vsix is needed for this fix; the changed extension README reaches the Marketplace with the next vsix.
- **Not yet tried in a live Copilot session.** The VS Code Copilot changes in this release (Stories 44.2 and 44.6) are checked against VS Code's source and an emulated Copilot harness, but have not yet been tried in a real Copilot session. If something does not work there, please report it as a GitHub issue.

## [1.2.0 detail] — Story 44.1: DocDB Create Registers the Database

### Fixed

- **`iris_docdb_manage` `create` registers the database's `Security.DocDBs` record (DW-688), sanction `S-44.1-docdb-manage-text`.** IRIS denies every DocDB call other than `list` on a database that has no record with `ERROR #822: Access Denied`, and the DocDB REST API never writes one, so a database made by `create` was unusable until an operator added the record in the Management Portal. `create` now registers it after the DocDB create, through a new ExecuteMCPv2 route (`POST /api/executemcp/v2/security/docdb`, which calls IRIS's own `$$Create^%SYS.DOCDB`; no Resource, and IRIS checks the caller's `%DocDB_Admin`). The result is the DocDB definition plus `registered: true`. `create` on a database that exists without a record (one made by `1.1.0` or earlier, which also could not be dropped) registers the record and returns `{database, namespace, created: false, registered: true}`; on one that has its record it returns the same "already defined" error as before. A registration failure is an error that says whether the database was created, carries the real error text and names the fixes. When a document, find, property or drop call answers `#822` with `%Service_DocDB` enabled, the error now names the missing record (or the missing database) through a new `GET /api/executemcp/v2/security/docdb`; the disabled-service message is unchanged. The `iris_docdb_manage` description gains one sentence (sanctioned change `S-44.1-docdb-manage-text`, append-only); no tool, action, input field, governance key or visibility is added or changed, and `list`, `drop` and every other DocDB request are byte-identical. `BOOTSTRAP_VERSION` moves from `1.1.0+2.244fe8623c76` to `1.1.0+3.3e97060f5bc4`. Not fixed here: `iris_docdb_property` `index` on a property that exists answers `#5805`, and a property made without a path never matches a `find` filter.

## [1.1.0] — 2026-11-21

The suite reaches more installers: a Claude Code plugin, the VS Code extension as a vsix on GitHub Releases, the five servers on the MCP Registry, and the IRIS-side classes through IPM. All eight `@iris-mcp/*` packages are at `1.1.0`, one shared version, and `npx -y @iris-mcp/<server>@1` picks it up with no change. The "1.1.0 detail" sections below are the per-story record of everything in this release. No tool, prompt, governance or wire change is made: no tool or tool count changes, the frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys), and the frozen goldens and the tools-list snapshot are byte-unchanged. `BOOTSTRAP_VERSION` moves from `1.0.0+2.244fe8623c76` to `1.1.0+2.244fe8623c76`: the marker follows the version, and the class content and the sequence are unchanged.

### Added

- **A Claude Code plugin.** `/plugin marketplace add jbrandtmse/iris-execute-mcp-v2`, then `/plugin install iris-mcp@iris-mcp`. It brings the five servers (each `npx -y @iris-mcp/<name>@1`) and the skills, and asks once for the IRIS host, web port, namespace, HTTPS, user name and password (the password goes to the system keychain). `iris-mcp-clients skills install --client claude-code` sees the plugin and installs only the always-on rule, and `iris-mcp-clients doctor` reports any `iris-*-mcp` entry that would make every tool appear twice beside it.
- **The VS Code extension as a vsix.** The IRIS MCP launcher is attached to the `v1.1.0` GitHub Release as `iris-mcp-launcher-1.1.0.vsix`: install it with **Extensions: Install from VSIX…** or `code --install-extension iris-mcp-launcher-1.1.0.vsix`, and install later versions the same way. It is not on the Visual Studio Marketplace or Open VSX yet: the release's Marketplace channel is off until the publisher `iris-mcp` is registered (DW-719), and Open VSX is skipped until its namespace exists. The Story 42.7 detail below describes both store channels as they work once they are set up.
- **The MCP Registry.** The five servers are listed on the MCP Registry (in preview) at `1.1.0`.
- **IPM.** `zpm "install iris-execute-mcp-v2"` installs the IRIS-side classes from the IPM registry, through the existing Open Exchange listing `IRIS-MCP-Server-Suite-2`. Use it only where the servers cannot install those classes themselves: the first server to connect deploys and upgrades them automatically, and once IPM owns them, upgrades go through `zpm` too.
- **Two more clients.** Pi and JetBrains Junie are supported by `iris-mcp-clients apply`, `status`, `doctor` and the other commands, and the skills installer gains an `antigravity` target.

### Changed

- **A project-scope write from your home directory is refused.** `apply`, `diff`, `enable`, `disable`, `remove` and `restore` with `--scope project`, and `skills install` and `skills uninstall`, exit 1 and write nothing when the project directory is your home directory, where the project file would be the user file or would be read for every project.
- **Current client data (`2026-11-21.1`).** With `CLAUDE_CONFIG_DIR` set, Claude Code's user file is `$CLAUDE_CONFIG_DIR/.claude.json`; Goose's Windows path is `%APPDATA%\Block\goose\config\config.yaml`; Windsurf is "Devin Desktop (formerly Windsurf)", Kimi CLI is archived and Roo Code is discontinued, each keeping its adapter so that existing entries can be removed.
- **The install docs describe the published install.** One path per client, every `npx` command pinned to `@1`, and the clone-and-build steps in the README's Contributing section.
- **The release.** npm is published with trusted publishing (OIDC, no token) and provenance. The VS Code Marketplace channel is off (`skipped: not enabled`) until the owner can register the publisher, and the channels after it still run. A store that is not set up is skipped and listed, never a failure; IPM is the owner's manual step after the tag and never fails or blocks a run; and the Marketplace's rehearsal `ready` says that the publisher is not checked.

## [1.1.0 detail] — Story 42.8 amendment (decision #122): IPM Publishes From the Main Repository

IPM publishes from this repository's root, through the existing Open Exchange listing `IRIS-MCP-Server-Suite-2`, and the separate packaging repository is gone. This amends the IPM entries of the Story 42.8 section below, which describe the superseded design and stay as history. No ObjectScript class changes, so `BOOTSTRAP_VERSION` does not move (`1.0.0+2.244fe8623c76`), and the governance baseline, the goldens and the tools-list snapshot are untouched.

### Added

- **A committed, stamped IPM tree at the repository root.** The root `module.xml` (`SourcesRoot` `ipm/src`), the 35 stamped classes under `ipm/src/cls/ExecuteMCPv2/` and the stamped install guard under `preload/ipm/src/cls/ExecuteMCPv2/` are generated, output-only files. `pnpm gen:ipm` (`scripts/gen-bootstrap.mjs --ipm`) writes them, and only the version step (`pnpm run version`) runs it, so `main` always holds the content of the last release and the registry, which packages `main` when the owner presses Release, serves released content. Plain `pnpm gen:bootstrap` never writes the tree.
- **`pnpm gen:ipm:check`.** It recomputes the tree's content hash and compares it with the marker the tree carries, holds the tree's version to the shared version, and refuses a hand edit, an extra class, any file under `preload/` but the guard, and a root `requirements.txt` (IPM runs `pip install -r` on it). It is a root gate in CI and in `prepare`.
- **A served-archive gate (DW-694, redefined).** CI's `ipm` job fetches GitHub's archive of the commit under test, requires it equal to `git archive HEAD` and to hold the module's members, re-tars it the way the registry does, and `load`s it on both editions with no network. GitHub's archives stay the whole repository: there are no export rules.
- **A manual step in the release.** The IPM channel reads the IPM registry, read-only. A version it lists is `already published`; any other answer, and a registry that cannot be read, is a `manual step` (`ready (manual step after the tag: ...)` in a rehearsal), reported in a "Manual steps" block at the end of the report and as a `::warning::` annotation. The channel can neither fail nor block a run.

### Changed

- **`pnpm run version` writes the tree.** It runs `gen-bootstrap.mjs --ipm`, and its final check requires the tree's marker to equal `BOOTSTRAP_VERSION`. A release's `prepare` refuses a tree that is older than the embed (`the IPM tree stamps <m1>, the embed <m2>`); a dry run notes it.
- **`release verify` and IPM.** IPM is `pending` (and never fails verify) until the registry lists the version. Once it does, the module in the archive it serves (the root `module.xml`, `ipm/src` and `preload`) must equal `git archive v<version>` member for member and byte for byte, and its `module.xml` must be at that version; the rest of the archive is `main` at the Release press and is not compared. Fetch the tags first.
- **`ipm/module.xml` is the root `module.xml`.** `ipm/preload/ExecuteMCPv2/InstallGuard.cls` stays the guard's source.

### Removed

- **The packaging repository, its deploy key and the pinned host keys.** The release no longer pushes anything for IPM, and `IPM_DIST_DEPLOY_KEY`, `known_hosts`, the SSH options and the README of the packaging repository are gone from the workflow, the declaration and the script. If the secret was added to the `release` environment, delete it. Owner step O-IPM1 is cancelled; the owner's step is to press Release on the Open Exchange listing after each tag (see the README's Releasing section). Never create a `master` branch in this repository: the registry reads `master/module.xml`, which GitHub redirects to `main`.

## [1.1.0 detail] — Story 42.9: Install Docs and Client Re-Certification

The install docs describe the published suite, the client adapter data is current as of 2026-11-21, and two silent problems of the installer now have a guard and a check. The first release with the plugin, the extension, the IPM channel and these changes is `1.1.0` (the changeset is `minor` for `@iris-mcp/client-config`, and the fixed group moves every package). No tool, prompt, governance or wire change is made: no tool or tool count changes, the frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys), the frozen goldens and the tools-list snapshot are byte-unchanged, and `BOOTSTRAP_VERSION` does not move.

### Added

- **A project-scope write is refused from your home directory (DW-702).** `apply`, `diff`, `enable`, `disable`, `remove` and `restore` with `--scope project`, and `skills install` and `skills uninstall`, exit 1 and write nothing when the project directory is your home directory: for Cursor, Codex, Gemini CLI, Kimi Code and Junie the project file would be the user file, and for the others it would land in a folder the client reads for every project. Both paths go through the real path (a symbolic link to your home directory counts), and are compared case-insensitively on macOS and Windows. The reason names both paths and is in the `--json` envelope's `error`, so the VS Code extension's MCP Clients view shows it. `detect`, `status` and `doctor` are unchanged.
- **`doctor` reports plugin duplicates (DW-706).** While the `iris-mcp@iris-mcp` Claude Code plugin is enabled, each `iris-*-mcp` entry in Claude Code's user scope (`~/.claude.json`, or `$CLAUDE_CONFIG_DIR/.claude.json` when that variable is set) or project scope (`.mcp.json`) is a `claude-code-plugin-duplicates` finding (exit 1), with the `remove` command that clears it, because every tool would appear twice. The local scope is not read.
- **Two clients are adapters.** Pi (`~/.pi/agent/mcp.json`, moved by `PI_CODING_AGENT_DIR`, and `.pi/mcp.json`) and JetBrains Junie (`~/.junie/mcp/mcp.json` and `.junie/mcp/mcp.json`) are supported by `apply`, `status`, `doctor` and the other commands, in the standard `mcpServers` JSON shape. Foreign content in their files is preserved byte for byte, in compact, 4-space, CRLF and byte-order-mark files too. The skills installer gains an `antigravity` target (the `gemini` route).
- **Human-only certification rows.** A certification record can carry `humanOnly: {check, markedOn}`, rendered as `human-only (marked <date>): <check>`, for a client whose last step needs a person at the client. `certify.mjs` records `against`, the entry spec and the version `npm view` resolved it to (`@iris-mcp/dev@1 → 1.0.0`, or `unresolved`).

### Changed

- **The adapter data is `2026-11-21.1`.** With `CLAUDE_CONFIG_DIR` set, Claude Code's user file is `$CLAUDE_CONFIG_DIR/.claude.json`, where Claude Code keeps it then, and `apply`, `status`, `doctor` and the other commands use that file instead of `~/.claude.json`. Goose's Windows path is `%APPDATA%\Block\goose\config\config.yaml` (the adapter wrote a file Goose does not read). Windsurf is "Devin Desktop (formerly Windsurf)" and keeps its legacy file, Kimi CLI is "(archived)" and Roo Code is "(discontinued)", each keeping its adapter so that existing entries can be removed; the documentation links of Gemini CLI, Goose, Devin Desktop and Roo Code are current. Pi and Junie leave the dispositions, which now hold Kilo Code and Antigravity CLI (both roadmap, with the verified reasons). The skills pack targets state that Cursor and Copilot read `.agents/skills/` natively.
- **The install docs describe the published install.** One path per client: the plugin for Claude Code and the extension for VS Code (both from 1.1.0), and `npx -y -p @iris-mcp/client-config@1 iris-mcp-clients apply` for every other client, which is also the 1.0.x route. Every `npx` command carries `@1`. The docs lead with the automatic install of the IRIS-side classes (the first server to connect deploys and upgrades them) and present IPM only as the fallback where that cannot run, with its consequence: once IPM owns the classes, upgrades go through `zpm` too, and `zpm "uninstall iris-execute-mcp-v2"` returns to the automatic install. Clone-and-build instructions and the local `dist/index.js` entry points moved to the README's Contributing section. The docs say that IRIS 2023.1 or later is supported on a best-effort basis, and that CI tests 2026.1 to 2026.2.
- **Documentation fixes.** `IRIS_USERNAME` is documented as required in every table (it has no default). The `IRIS_ACCEPT_LANGUAGE` text describes IRIS's per-request language choice. The README documents the manual cleanup after `zpm "uninstall iris-execute-mcp-v2"` (the web application and the `%ALL` mapping stay). The payload table is re-measured. Broken anchors and links in the docs are fixed, and a test now checks every relative link of every Markdown file.
- **The README's skills-pack limit about the home directory is gone.** `--project ~` and a run from `~` are refused instead of being planned.

## [1.1.0 detail] — Story 42.8: Claude Code Plugin and Registry Listings

The suite gets a Claude Code plugin, an MCP Registry listing and a live IPM channel. The first release with them is `1.1.0` (the changeset is `minor` for `@iris-mcp/client-config`, and the fixed group moves every package). No tool, prompt, governance or wire change is made: the frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys), the frozen goldens and the tools-list snapshot are byte-unchanged, and `BOOTSTRAP_VERSION` does not move.

### Added

- **A Claude Code plugin (AC 42.8.1).** The skills pack directory is a plugin root: `.claude-plugin/plugin.json` (plugin `iris-mcp`, display name "IRIS MCP Server Suite", at the shared version) and `.mcp.json` (the five servers `dev`, `admin`, `data`, `interop` and `ops`, each `npx -y @iris-mcp/<name>@1`). Claude Code asks for six options (host, web port, namespace, HTTPS, user name, password: the password goes to the system keychain), and they set the `IRIS_*` variables of every server. The repository's `.claude-plugin/marketplace.json` lists the plugin pinned to the release tag with a `git-subdir` source. `gen:pack` writes the plugin files from `skills-pack-src/plugin/`, and `claude plugin validate` passes on the plugin and on the marketplace. The plugin carries no hook: the compile-on-save hook of AC 42.8.3 is evaluated and filed as a candidate.
- **The installer knows the plugin (DW-625).** `skills install --client claude-code` reads `enabledPlugins["iris-mcp@iris-mcp"]` from the user, project and local settings, the highest file that has the key winning, and installs only the always-on rule when the plugin is enabled. It names the file that decided, warns about a settings file that is not valid JSON, and removes skill files it installed earlier under the existing manifest rules. Managed settings, `--settings`, `--add-dir` and synced plugins are not read.
- **Generated listings.** `pnpm gen:listings` writes the five `packages/iris-*-mcp/server.json` files (the MCP Registry entries) and the marketplace from the package manifests; `gen:listings:check` is a root gate in CI and in the release's `prepare`. `check:provenance` has a `plugin` rule: the notice at the plugin root, the plugin and marketplace names, the five server keys, the marketplace pin and no endorsement wording in any listing (the deny-list is now shared in `scripts/lib/endorsement.mjs`).
- **The MCP Registry channel.** The release has a fifth channel, last, that publishes the five listings with `mcp-publisher` v1.8.8 (downloaded and verified by its sha256), logged in with the job's GitHub OIDC token (no secret). It asks the registry first, waits until npm serves each package version and recovers a failed upload by a fresh lookup. The registry is in preview, so a `not ready` in a rehearsal is reported without failing the run, and a failed upload fails a release only after every other channel has run.
- **A registry-shaped IPM gate (DW-694).** CI's `ipm` job also tars the staged packaging root the way the IPM registry serves it (GNU tar inside the Linux container, `./module.xml` at the top, no `.git`) and `load`s that archive on a fresh container per edition, besides the archive IPM builds. The release stages the same tree with the same function (`stagePackagingRoot`).

### Changed

- **The IPM channel is enabled.** The push trusts only GitHub's three published SSH host keys (`StrictHostKeyChecking=yes`, never `accept-new`), and `IPM_DIST_DEPLOY_KEY` is redacted from every report line. A rerun of a version the IPM registry already lists checks the tag `v<version>` on the packaging repository instead of failing: the identical tree is `already published`. Until the owner creates the packaging repository, a rehearsal is `not ready` for IPM and the release is blocked.
- **`pnpm run version` stamps the listings.** After the bootstrap it runs `gen-pack` and `gen-listings`, so `plugin.json`, the marketplace `ref` and the five `server.json` files follow the shared version, and `prepare` refuses any of them off the release version.
- **`release verify`** also checks that the five servers are listed on the MCP Registry at the version and that the packaging repository holds the tag.

## [1.1.0 detail] — Story 42.7: VS Code Extension Publish

The VS Code extension can be published. The release workflow now has a VS Code Marketplace channel and an Open VSX channel, both enabled, and
the extension joins the shared version. No `@iris-mcp/*` package changes, so this story adds no changeset, and no tool, prompt, governance or
wire change is made: the frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys), the frozen goldens and the tools-list snapshot are
byte-unchanged, and `BOOTSTRAP_VERSION` does not move. `v1.0.0` publishes npm only; the first release with the extension on the stores is the one
after it, once the owner has created the publisher and the namespace.

### Added

- **The Marketplace and Open VSX channels are enabled (AC 42.7.2).** After npm, the release uploads the extension's vsix with `vsce publish
  --oidc` (trusted publishing, no Marketplace secret: Azure DevOps global personal access tokens stop working on 2026-12-01) and then with
  `ovsx publish`, which uses trusted publishing too unless the `OVSX_PAT` secret is set (the first Open VSX publish). Both channels are enabled
  by default; the IPM channel stays disabled until Story 42.8. The two store CLIs are exact `devDependencies` of the extension (`@vscode/vsce`
  `4.1.1`, `ovsx` `1.4.0`), installed in `rehearse` and `publish` with `npm ci --ignore-scripts`.
- **A read-only store lookup before each upload.** A version already on a store reads `already published` with no upload (a rerun of the same
  tag), an exit 0 that printed `is already published. Skipping publish.` is also `already published`, and an answer that cannot be judged (an
  unreadable store, or a 200 that is not the store's own answer) stops the release before that store's upload. The Open VSX namespace is read too: a missing one is `skipped (not set up: ...)` in a rehearsal and in a release (it does not fail the run, the channels after it still run, and the end of the report and a `::warning::` annotation list it; run the same tag again after `npx ovsx create-namespace` to publish it).
  The OIDC variables reach only `npm publish`, `vsce publish` and `ovsx publish`, `OVSX_PAT` reaches only `ovsx publish`, and `VSCE_PAT` and
  `OVSX_PAT` join the secrets that no other child process sees.
- **The extension follows the shared version.** `pnpm run version` stamps the extension's `package.json` and `package-lock.json` and renames the
  `## [Unreleased]` heading of its `CHANGELOG.md` to `## [<version>] — <date>`. `prepare` refuses a manifest, a lock or (in a release) a changelog
  heading that is off the release version, and `publish` refuses a vsix that is not at the release version.
- **A `launcher` CI job (DW-532).** The extension's whole test suite runs on `ubuntu-24.04`, `macos-15` and `windows-2025`.

### Changed

- **The extension has the publisher `iris-mcp` and is `"private": true` (DW-389).** `npm publish` can never send it to npm, and a test finds
  any other tracked manifest that is not private and not one of the eight packages. The extension's README is the store listing.
- **The extension's CLI spawns pass an explicit working directory (DW-663).** The clients CLI runs in the first workspace folder, or in the
  user's home directory with no folder open; the governance CLI runs in the user's home directory.
- **The launcher's test suite is green on macOS and Linux (DW-532).** Four tests no longer pin a `C:\` path, and one activation test no longer
  waits on a render that was already on screen.

## [1.0.0] — 2026-11-20 — Story 42.6: Tarball Smoke and 1.0.0 Publish

The first public release. All eight `@iris-mcp/*` packages are at `1.0.0`, one shared version. The release workflow publishes them to npm with
provenance, and the five servers launch as `npx -y @iris-mcp/<server>@1` on Node `>=22.17.0`. The per-story "Pre-release" sections below are the history up to
`1.0.0`. This story adds no changeset: the version step consumed all of them, and its own changes are the ones named here. No tool, prompt,
governance or wire change is made: no tool, action, preset row, annotation, refusal code, product environment variable, REST route or REST
response is added, removed or changed, the frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys), and the frozen SDK goldens and
the tools-list snapshot are byte-unchanged.

### Added

- **The version.** `pnpm run version -- --first-release` put all eight packages at `1.0.0` and consumed the pending changesets. `BOOTSTRAP_VERSION`
  moves from `0.0.2+2.244fe8623c76` to `1.0.0+2.244fe8623c76`; the class content and the sequence are unchanged, and `ipm/module.xml` carries
  `1.0.0`. Each package's own `CHANGELOG.md` has its `## 1.0.0` section (the generated detail of every change in it).
- **`CHANGELOG.md` ships in every tarball (DW-665).** Each package lists it in `files`, so the history travels with the exact bytes a user
  installed, offline.
- **`node scripts/release.mjs verify --version <x.y.z>` (AC 42.6.3; alias `pnpm release verify`).** A read-only check of the registry after a
  publish: every package is there at that version with a provenance attestation, and `npx -y @iris-mcp/dev@1` starts in a clean temporary home,
  npm cache and working directory, against a closed local port, and answers `initialize` with that version. It covers the `@1` major, prints
  one line per check, and exits 0, 1 or 2. It publishes, deprecates and logs in to nothing.
- **`node scripts/ci-package-smoke.mjs --keep <dir>` (AC 42.6.1, DW-47).** The package smoke, which keeps the installed project: the eight
  tarballs are installed into `<dir>` (absent or empty, outside the repository) from `file:` tarballs only, the five servers answer
  `initialize` and `tools/list` through `npx --no`, and `<dir>/.mcp.json` launches each of them through `npx`, taking the IRIS connection from
  `IRIS_HOST`, `IRIS_PORT`, `IRIS_USERNAME`, `IRIS_PASSWORD` and `IRIS_NAMESPACE`. With no argument the smoke and its output are unchanged.

### Changed

- **The release refuses a tag that is not on `main` (DW-696, decision #82).** `ci-gate` compares `main` with the tagged commit, and a tag run
  whose commit `main` does not contain (a status other than `identical` or `behind`, or an answer it cannot read) stops before it waits for CI,
  so no approval is requested. A dry run reports the answer on one line and goes on. There is no maintenance-branch allowance.
- **`prepare` runs every root check script that CI runs (DW-612).** It now selects each root script whose name has a `check` or `validate` word,
  so `check:provenance` and `validate:prompts` run on the publish path with the `gen:*:check` scripts; `format:check` stays the one exemption. A
  test holds that set equal to the `pnpm` entries of CI's root gates.
- **The MCP SDK is pinned at `2.4.0` (DW-637).** `@modelcontextprotocol/server` and `client` move from `2.3.1`, and the lockfile resolves
  `server`, `client` and `core` at `2.4.0` alone. `2.4.0` bundles fast-uri `3.1.8`, which fixes the advisories that `2.3.1`'s `3.1.0` carried.
  The wire is unchanged: every frozen golden is byte-identical. `packages/iris-mcp-all/src/__tests__/fixtures/tools-list-snapshot.json` keeps `2.3.1` in its `sdkVersion` metadata,
  which its check does not compare.
- **The README `### Releasing` section** gains the main rule, the merge before the tag, and the `verify` step.

## [Pre-release — 2026-10-22] — Story 42.5: Release Workflow

Story 42.5 adds the release machinery: a workflow that publishes only from a tagged, CI-green commit through an approved protected
environment, the script that is the only way to publish, the version step, and the security policy. Nothing is published, versioned,
tagged or released by this story, and it adds no changeset: no package content changes. No tool, action, governance key, preset row,
annotation, refusal code, product environment variable, REST route or REST response is added, removed or changed, no tool count moves
(110 package tools, 115 advertised), the frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys), and the frozen SDK goldens
and the tools-list snapshot are byte-unchanged. `BOOTSTRAP_VERSION` does not move (it stays `0.0.2+2.244fe8623c76`); `classes[]` is
unchanged (35 classes).

### Added

- **`.github/workflows/release.yml` (AC 42.5.1 to 42.5.4; DW-387, DW-675).** It runs on a `v*` tag and has four jobs. `ci-gate` waits for a green
  `ci.yml` run on the tagged commit and refuses a tag run unless the `release` environment is protected. `prepare` runs the root checks and then
  every package's `prepublishOnly` once, armed on a seeded IRIS for Health throwaway, before it packs the eight tarballs (with `pnpm pack`, no
  lifecycle script), the vsix and the IPM tree. `rehearse` is the dry run: it has no environment, no OIDC permission and no secret. `publish` is
  behind the approved `release` environment, runs only on a tag push, and uploads the exact rehearsed bytes with npm provenance, in the order
  client-config, shared, admin, data, dev, interop, ops, all. A push to a `release-dry-run/**` branch, or a manual dispatch, runs every job
  except `publish`. Only `publish` holds the environment, `id-token: write` and a secret; every action is pinned by commit.
- **`scripts/release.mjs` (alias `pnpm release`) and `scripts/lib/release-core.mjs`.** `ci-gate`, `prepare` and `publish [--dry-run]`. The
  publish skips a version that is already on the registry, stops at the first failure, and reports every package and channel as published,
  already published, failed, not attempted or skipped. The extension and IPM channels are implemented and dry-run, and ship disabled: they are
  enabled by Stories 42.7 and 42.8. The IPM channel pushes the staged tree to the packaging repository `jbrandtmse/iris-execute-mcp-v2-ipm`
  (DW-689) and refuses a version the IPM registry already lists. The script's modules that `ci-gate`, `rehearse` and `publish` use import only
  Node builtins, so those jobs run without `pnpm install`.
- **`pnpm run version [-- --first-release]` (AD-14).** `scripts/release-version.mjs` runs `changeset version` and then `pnpm gen:bootstrap`,
  so the embed, its marker and `ipm/module.xml` carry the new version with the sequence and hash unchanged, and prints the `BOOTSTRAP_VERSION`
  move. `--first-release` copies the 1.0.0 template into `.changeset/` first. It refuses to run as the `npm version` hook.
- **`SECURITY.md`.** Supported versions (the latest `1.x`), reporting through GitHub private vulnerability reporting (no email address), the
  scope, and the handling: fix forward, then an advisory, then `npm deprecate`. The README has a `### Releasing` section with the steps, the
  channels and their default states, the dry run, the npm authentication route, and the bad-release policy (never `npm unpublish`).
- **`smokePackages` accepts prebuilt tarballs.** `scripts/ci-package-smoke.mjs` installs exactly the tarballs it is given, so `prepare` smokes the
  files that would be published. With no options its behavior, and the command line, are unchanged.

### Changed

- **The audit reader is one function (DW-693).** CI runs 39819176668 and 39838191935 showed a flake: a test read an audit file while the server
  was writing it and parsed a half-written last line. `scripts/lib/audit-lines.mjs` holds the newline-terminated reader (`completeAuditLines`,
  `readAuditEntries`), and every test and script that reads `IRIS_AUDIT_LOG` goes through it. The six private `waitForLineCount` copies became
  one `waitForAuditLines`. `audit-reader-guard.test.ts` fails on a raw split-and-parse reader in any test or script that mentions audit.
- **`story-43-4-qa-probe-copy` observes the SIGTERM the client sends (DW-693).** The SDK ends a probe copy's stdin and then sends SIGTERM, and a
  loaded probe that sees the end of input first exits before its own SIGTERM listener runs, so the test recorded no SIGTERM. A
  `ChildProcess.prototype.kill` spy now records what the client sent.

### Tests

- `release-workflow.test.ts` holds `release.yml` equal to `scripts/lib/release-checks.mjs` and goes red for each defect the acceptance criteria
  name; `release-core.test.ts`, `release-script.test.ts` (stand-in `npm`, `git`, `vsce` and `ovsx` on `PATH`, and a fake GitHub API),
  `release-prepare.test.ts` (the real throwaway harness over a scripted docker) and `release-version.test.ts` (the real `changeset version`
  and generator in a git fixture) cover every row of the story's matrix. `audit-lines.test.ts` and `audit-reader-guard.test.ts` pin DW-693.

## [Pre-release — 2026-10-22] — Story 42.4: IPM Package Revival

Story 42.4 makes the IPM package real: its manifest is generated, an install guard keeps an IPM install from downgrading a newer
deployment, the bootstrap leaves an IPM installation alone, and a new CI job proves that one archive installs offline on both IRIS
editions. Nothing is published, versioned or tagged by this story. No tool, action, governance key, preset row, annotation, refusal
code, product environment variable, REST route or REST response is added, removed or changed, no tool count moves (110 package tools,
115 advertised), the frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys), and the frozen SDK goldens and the tools-list
snapshot are byte-unchanged. `BOOTSTRAP_VERSION` moves from `0.0.2+1.995fbbb1055d` to `0.0.2+2.244fe8623c76`: the marker's hash now covers
the install guard as well as the 35 classes, so the sequence rises by one. `classes[]` is unchanged (35 classes).

### Added

- **A generated IPM manifest (AC 42.4.1, DW-34).** `ipm/module.xml` was a hand-written `0.1.0` manifest of 13 classes and some test classes
  that had never been installed. It is now written by `scripts/gen-bootstrap.mjs` (`pnpm gen:bootstrap`) from `classes[]`, plus one IPM-only
  preloaded class, and carries a DO-NOT-EDIT header. It declares 36 resources (the guard, then the 35 classes in compile order), the
  module `iris-execute-mcp-v2` at the version of `@iris-mcp/shared`, and three invokes: the guard's `Check` at `Initialize`/`After` (with `CheckStatus`, which IPM 0.10.0 to 0.10.4 need to act on the error a refusal returns; IPM 0.10.5 and later check it by default and mark the attribute deprecated; the `ipm` job checks that the built archive's manifest keeps it), then
  `ExecuteMCPv2.Setup.Configure` and `ConfigureMapping`. It has no `<WebApplication>`, no application role and no `MatchRoles`. It is
  rewritten only when its content changes, like the embed. `ipm-manifest.test.ts` and the generator drift test in the default suite fail on a
  hand edit, or on a `classes[]`, shared-version or guard change that skipped the regeneration. The embed gains `IPM_MODULE_NAME` and
  `IPM_INSTALL_GUARD`, outside `BOOTSTRAP_CLASSES`.
- **`ExecuteMCPv2.InstallGuard` (DW-674, the IPM-upgrade half).** Its source is `ipm/preload/ExecuteMCPv2/InstallGuard.cls`, outside `src/`,
  so a `src/**` load can never plant it. IPM preloads it and runs `Check` at the end of `Initialize`, before it reloads any class. `Check`
  orders the marker of the `ExecuteMCPv2.Setup` already in the namespace against its own stamped marker with the Story 42.2 table, and refuses the
  install, inside IPM's transaction and with nothing installed, over a newer, `dev` or unreadable one; an absent, older or equal one installs.
  IPM's own downgrade check ignores the `+<sequence>.<hash>` part of a version and never sees a deployment made by the bootstrap. `Classify` is a
  port of `classifyDeployedMarker`, held equal to it by a parity table of 91 cases (leading zeros, numbers past 2^53 and past 19 digits,
  non-ASCII digits, trailing line breaks, uppercase hex, legacy markers, the characters either side of the digit and hex ranges) that `bootstrap-version.test.ts` pins on the TypeScript side and that CI
  runs on both editions.
- **The bootstrap leaves an IPM installation alone (DW-674, the ownership half).** When the document `ExecuteMCPv2.InstallGuard.cls` answers
  200, IPM installed the classes there: at startup, on every path that would write (`stale`, `unconfigured`, `missing`) the server uploads,
  compiles and configures nothing and logs one `[WARN]` line that says so, names the deployed marker and this server's, and gives
  `zpm "install iris-execute-mcp-v2 <version>"` and `zpm "uninstall iris-execute-mcp-v2"`. The marker is read again before each compile, and the
  document is asked for again there: a guard that appears only then (another client installing at the same moment) comes after this server's
  class documents were uploaded, so those stay, and the compile and every later step are skipped. `BootstrapResult` gains `ipmOwned`, present only
  when `true`. A 404 for the document is the positive absence and the result is deep-equal to before, with no new key. Any other failure of the read
  is unknown: nothing more is written (at the re-check, the documents already uploaded stay), and the existing unreadable-marker warning names it. A current, newer, foreign or unreadable deployment makes no ownership
  request. The `ipm-owned-older` leg of the bootstrap-guard gate runs this against a real IRIS in CI.
- **The `ipm` CI job and `scripts/ci-ipm-archive.mjs` (AC 42.4.2).** It builds the archive with IPM's `load -dev` and `package` on a throwaway
  `iris-community` 2026.2 container with no network, from the stamped embed and never from `src/`, and installs that one archive on fresh
  no-network containers of `iris-community` 2026.2 (`USER`) and `irishealth-community` 2026.2 (`HSCUSTOM`). On the community edition it shows that the three guard refusals
  (a newer, `dev` and marker-less `Setup`) leave the deployment as it was, with no module listed, and that an older `Setup` is upgraded; on both editions it shows that 36 classes compile,
  that the web application has the install namespace, `ExecuteMCPv2.REST.Dispatch`, `Enabled=1` and no `MatchRoles`, that `%ALL` maps the package, that a
  GET of the application from inside the container answers 200, that an Atelier GET of the guard's document `ExecuteMCPv2.InstallGuard.cls` (the ownership signal the bootstrap reads) answers 200 while a document that does not exist answers 404, that `%IPM_Repo.Definition` holds 0 rows at every read, and that the parity table agrees. The only IPM verbs it issues are `load`, `package` and `list` (AC 42.4.4); it publishes nothing, uploads nothing and reads no secret. The job needs
  `gates` and `throwaway` and has a 45-minute budget. `scripts/lib/ipm-archive.mjs` holds the pure helpers.
- **The throwaway harness learns to run without a network.** `up --network none` starts a container with no `-p`, ready when its session answers (there is
  no web port to poll); `--mount <dir>:/opt/iris-mcp/<name>` adds a read-only bind mount whose host directory must be absolute, plain and a real directory, not a link; `session`
  pipes a script into `iris session` of the recorded container; `cp` copies a file out of it. Each re-inspects the container first, a `--network none` state is checked
  for the network mode and for no published port, and `exec` refuses such a state. `run`'s argv and `pnpm live:bootstrap-guard` are unchanged.

### Changed

- **The oldest CI image moves to `iris-community:2026.1` (DW-686).** A Community image's license key expires: 2025.3 passed every bootstrap-guard leg in CI
  run 39749804619 (commit `6a8574f`, 2026-10-22) and its key expires on 2026-11-13, so `bootstrap-guard-oldest` runs on 2026.1 (key valid to 2027-03-27), pinned by
  digest `sha256:c57b65b2b454494091e7b3e49f6a53b3335f40adf475bcfcee0866083f35a7c2`. The oldest green tag remains the tested floor that Story 42.9 states.
- **The `zpm` fallback text is accurate (AC 42.4.3).** When the bootstrap's Configure step fails, `manualInstructions` item 3 now says to run, in the target
  namespace, as a user with `%Admin_Manage` and IPM 0.10 or later, `zpm "install iris-execute-mcp-v2 <version>"` (the version of this build), to add the community
  registry first with `zpm "repo -r -n registry -reset-defaults"` when `zpm "repo -list"` shows none, and that IPM then owns the classes and the server never redeploys them. The text
  is logged, never sent on a tool wire. Until the first release publishes the package the install finds nothing, which is expected.
- **Documentation.** The root README has an "Optional: Install the IRIS-Side Classes with IPM" subsection after "Verify", an IPM-owned row and remedy in "Shared Instances", and a
  Continuous Integration section of four jobs with the 2026.1 floor.

## [Pre-release — 2026-10-22] — Story 42.3: CI Workflow

Story 42.3 adds the first CI of the repository, `.github/workflows/ci.yml`, and the checks that hold it honest. It is secret-free and
publishes nothing, and nothing is published, versioned or tagged by this story. No tool, action, governance key, preset row,
annotation, refusal code, product environment variable, REST route or REST response is added, removed or changed, no tool count moves
(110 package tools, 115 advertised), the frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys), the frozen SDK goldens and
the tools-list snapshot are byte-unchanged, and `BOOTSTRAP_VERSION` stays `0.0.2+1.995fbbb1055d` (no bootstrapped class changed).

### Added

- **The CI workflow.** Three jobs run on every push to any branch or tag, on pull requests and on manual dispatch, and every action is
  pinned by commit.
  - `gates` runs on Node 22.17.0, 24.0.0 and 26.0.0: install, build, lint, type-check, the tests of the 8 packages (the Story 42.1 package
    checks among them), the governance-baseline, skills, pack, prompts, provenance, tools-list and epics-sync checks, and the launcher
    extension's install, type-check, build and arming guard.
  - `throwaway` runs the armed suites against throwaway containers: the bootstrap-guard gate on `iris-community` 2026.2 and 2025.3 in
    `USER` (DW-672, the live proof of DW-508), and then, against a seeded `irishealth-community` 2026.2 in `HSCUSTOM`, every package's
    `prepublishOnly`, every integration suite, the five process gates and the launcher's live files. A run on `main` is never cancelled:
    each has a concurrency group of its own (its commit). A superseded run elsewhere is, and `gh run list --workflow ci.yml --commit <sha>`
    still finds it.
  - `package` runs only after both are green (DW-443): it packs the 8 packages, installs the tarballs together with every `@iris-mcp/*`
    dependency resolved to a local tarball, starts each server bin through `npx --no` (`initialize` and a `tools/list` with the snapshot's
    tool count) and runs each CLI bin.
- **A registry and a self-test.** `scripts/lib/ci-checks.mjs` declares the pins, the steps and the armed suites; `ci-workflow.test.ts`
  holds `ci.yml` equal to it in both directions and fails on an unpinned action, `continue-on-error`, `|| true`, a `secrets.` reference,
  wider permissions, a removed concurrency block or a concurrency group that runs on `main` share, a missing or wrong `sysctl` reservation,
  a key the registry's workflow does not use (an `env`, a `defaults`, a step `shell`, a matrix `exclude`, an action input), a dropped or undeclared step, a moved Node
  floor, a `package` job that does not need `throwaway`, a `prepublishOnly` with no suite, and a live-capable test file that no suite runs.
- **`scripts/ci-live-suite.mjs` (DW-676).** An armed suite fails when any test in it was skipped, pending, todo or disabled, unless an
  allowlist entry names the test and gives a reason; an entry that matches no skipped test fails as stale, and a report that is missing,
  holds 0 tests or lacks an expected file fails too. The allowlist holds the 4 golden-capture legs and the 9 DocDB lifecycle tests (see Fixed). A test that returns early without
  asserting is reported as passed, which the wrapper cannot see.
- **`scripts/ci-seed-throwaway.mjs`.** It runs the real `bootstrap()`, fails closed unless `Ens.Director` is visible in the namespace, and
  deploys and compiles the 62 classes of `src/ExecuteMCPv2/Tests` and `QAFixtures`, never a bootstrapped class from `src/` (AD-14).
- **`scripts/ci-package-smoke.mjs` (DW-443).** The tarball path that `prepublishOnly` does not guard, run locally with
  `node scripts/ci-package-smoke.mjs` after `pnpm build`.

### Changed

- **`scripts/throwaway-iris.mjs`** gains `up`, `exec`, `logs` and `down` (each re-inspects the container and refuses one that is not a
  throwaway it started), `run --host-port`, the oldest image `OLDEST_IRIS_COMMUNITY_IMAGE` (`2025.3`, see Fixed), `validateNamespace`,
  `assertThrowawayEnv`, and a namespace in the command's environment. The environment it hands a command now includes
  `IRIS_HTTPS=false`, which `scripts/verify-iris-reachable.mjs` requires under `CI`. `run` prints the container log before removing the
  container when its command fails, and `run` and `up` print it when the container does not become ready. `parseCli(["run", ...])` and `pnpm live:bootstrap-guard` are unchanged. The image comments now say
  what they are: multi-arch manifest lists, so one digest serves an arm64 development machine and an amd64 runner (Story 42.2 recorded the
  default as arm64 only).
- **The four `prepublish-gate.mjs` scripts** forward their command-line arguments to `vitest run`, so the CI wrapper can ask for the JSON
  reporter; with no argument they behave as before, and no `prepublishOnly` changed. Their headers no longer say the repository has no CI.
- **Lint.** The `lint` script of the 7 packages that have one is `eslint src/ --max-warnings 0`, and the unused `eslint-disable`
  directive at `packages/shared/src/cli/governance.ts` is removed (DW-666), so the gate carries no standing warning.
- **Tooling that is not shipped.** The roster and live-capable scans moved to `scripts/lib/live-gate-scan.mjs`, `pnpmPack` to
  `scripts/lib/pnpm-pack.mjs` (with an option to run the package's lifecycle scripts), and `openRawWire` can start an installed bin. The
  `@iris-mcp/all` tests gain the `yaml` 2.9.0 development dependency, already in the lockfile. `deployClasses` and `compileClasses` of
  `@iris-mcp/shared` take an optional class list, and `compileClasses` returns the Atelier response (changeset, patch).
- **Tests under `CI=true`.** Running the suites with `CI=true`, as GitHub Actions does, showed that vitest then colors the output of a child
  `vitest run`, which broke every guard test that reads that output as text (22 cases of the Story 39.1 gate guards, and the same pattern in
  the Story 41.8 and launcher guards). The `vitest.config.ts` of `@iris-mcp/all` and of the launcher extension now set `NO_COLOR=1` for the
  tests, which the children they start inherit. The Story 38.6 text pin of the `@iris-mcp/all` gate's `vitestArgs` line follows the
  forwarded arguments.
- **Documentation.** The root README has a "Continuous Integration" subsection under Contributing.

### Fixed (rework after the first CI run)

The first CI run (sha `221181a`) was red in six places. None of them touches a product behavior, a tool, a route or a bootstrapped class.

- **The governance baseline check runs on Node 22.17.0.** `scripts/gen-governance-baseline.mjs --check` imported
  `packages/shared/src/governance-baseline.ts`, and Node strips types from a `.ts` import only from 22.18, so the floor leg failed
  with `ERR_UNKNOWN_FILE_EXTENSION` while 24 and 26 passed. It now reads the built `packages/shared/dist/governance-baseline.js`. A new scan,
  `scripts/lib/script-ts-import-scan.mjs`, finds a `.ts` import in any repository script (a literal specifier, or a path variable that
  reaches `import()` or `require()`), and `script-ts-imports.test.ts` runs it; the two shared tests that run the generator now start
  it with `--no-experimental-strip-types`, so on any Node they fail the way the floor does.
- **The tests remove a link to a directory with `unlink`.** `rmSync(link, { force: true })` is refused by Node 24.0.0 ("Path is a
  directory"), which failed 22 cases of the Story 41.5 scratch-copy tests on that leg. `removeLink` in the test fixtures does the unlink,
  and `symlink-removal.test.ts` fails on any test file that makes links and calls `rmSync` with `force` alone.
- **The oldest image is `iris-community:2025.3`, not `2024.3`.** A Community image carries a time-limited license key and refuses to
  start once it has expired ("Invalid Community Edition license, may have exceeded core limit"), so the oldest testable tag moves
  forward over time. On 2026-10-22 the keys of 2024.3, 2025.1 and 2025.2 had expired. 2025.3 starts and passes the nine bootstrap-guard
  legs, and its key expires on 2026-11-13, so the leg turns red again that day; 2026.1 passes too (its key expires on 2027-03-27) and is the
  next move. The oldest tag that passes is the tested floor that Story 42.9 states.
- **Three integration tests that only a fresh instance exposed.** `admin.integration.test.ts` looked for the resource and the role it had
  created on the first page of a 50-row list, and a fresh IRIS for Health holds more of both; it follows `nextCursor` now. The `iris_sql_execute`
  case in `tools.integration.test.ts` named a table `NonExistent.Table.…`, and `TABLE` is a reserved word, so IRIS answered a syntax error
  (SQLCODE -1) instead of -30; the names are not reserved now. `data.integration.test.ts` named its DocDB database `MCPDataTest_DocDB`, and IRIS
  refuses an underscore in a DocDB name ("it must be a valid Class Name").
- **The DocDB lifecycle skips on a fresh instance, by name.** The DocDB REST routes answer `ERROR #822: Access Denied` until an operator enables
  `%Service_DocDB`, and then for every database that has no `Security.DocDBs` record, which creating a database through the REST route does
  not make. A fresh instance has neither, and the Epic 35 F5 gate needs the service disabled, so the seed leaves it so. The data setup file's
  probe now reads the `#822` answer (IRIS 2026.2 sends it with HTTP 200, not 403) as "not available", the nine lifecycle tests skip, and
  `scripts/lib/ci-checks.mjs` allowlists them by name with that reason.

## [Pre-release — 2026-10-21] — Story 42.2: Bootstrap Downgrade Guard

Story 42.2 stops the bootstrap from redeploying the `ExecuteMCPv2` classes over a newer deployment (DW-508: an older server on a shared
instance could reinstall classes that a later build had replaced) and makes every live test leg opt-in (DW-627, DW-518). Nothing is
published, versioned or tagged. No tool, action, governance key, preset row, annotation, refusal code, product environment variable, REST
route or REST response is added, removed or changed, no tool count moves (110 package tools, 115 advertised), the frozen governance
baseline stays at hash `1e62c5ad5bf7` (141 keys), and the frozen SDK goldens and the tools-list snapshot are
byte-unchanged. `BOOTSTRAP_VERSION` moves from `d51856f74d6a` to `0.0.2+1.995fbbb1055d`: the doc comments of `ExecuteMCPv2.Setup` changed
(no behavior of any class did) and the marker gained its semver and sequence.

### Changed (AD-14)

- **The bootstrap never downgrades.** It reads the marker stamped into the deployed `ExecuteMCPv2.Setup` and orders it against its own, by
  semver and then by sequence. An absent deployment gets the full install, and an older one (a lower semver; the same semver and a lower
  sequence; or a bare 12-character hash from a build before this release) takes today's `stale` upgrade flow. A newer deployment, and a
  foreign one (the same semver and sequence with a different hash, `dev`, or any value that is not a marker), is left alone: no upload, no
  compile, no web-application or mapping change, and one `[WARN]` on stderr names both markers and the remedy. For a newer deployment the
  remedy is to upgrade this server to a build at least as new as the deployed one and to run the same or a newer build on every client that
  shares the instance; for a foreign one it is to run one build per instance, or to delete class `ExecuteMCPv2.Setup` in the namespace and
  restart the server to install this server's classes deliberately. The marker is read again immediately before each compile, so a newer or
  foreign deployment that appears in the meantime is not compiled over.
- **A marker that cannot be read is `unknown`, not absent (wave-8 decision #54, DW-673).** Only a provably absent `ExecuteMCPv2.Setup`
  class (its Atelier document route answers HTTP 404) gets the full install. A version query that fails or returns no marker (an HTTP
  error, a timeout, a privilege error, an empty value) while the class exists, or while its existence cannot be checked, uploads and
  compiles nothing and logs one `[WARN]` naming the failure and the remedy; the server goes on with what is deployed. The same holds for the
  read before each compile after an older or unconfigured probe. `BootstrapResult.probeStatus` gains `unknown`, and the optional
  `readFailure` field carries the reason.
- **The marker format and `scripts/bootstrap-sequence.json`.** `BOOTSTRAP_VERSION` is `<semver>+<sequence>.<hash>`: the version of
  `@iris-mcp/shared`, a sequence number and the 12-character content hash. The sequence lives in the new `scripts/bootstrap-sequence.json`;
  `pnpm gen:bootstrap` raises it by exactly 1 when the hash changes and leaves it alone otherwise (an unchanged rerun is byte-identical, and a
  missing file is an error). The drift test also asserts that the semver equals the `packages/shared/package.json` version and that the
  sequence and hash equal the state file's. `@iris-mcp/shared` exports `classifyDeployedMarker` and `parseBootstrapMarker`.
- **Sanctioned change to an existing behavior (AD-15).** An instance whose deployed marker is `dev` (a hand-loaded deployment from `src/`) or
  otherwise foreign is no longer overwritten at the next start; it was before. Nor is a deployment whose version query fails while its
  `Setup` class exists, which used to get the full install; a deployment from before the version stamp (a `Setup` class with no
  `GetBootstrapVersion` method) is one of these, and deleting the class `ExecuteMCPv2.Setup` makes it installable again. Every other probe
  path is as it was: an absent deployment installs, an equal marker is `current` or `unconfigured`, and an older deployment upgrades, apart
  from the one marker read before each compile.
- **Builds from before this release still downgrade.** The guard runs in the server that is about to deploy, so an earlier server compares
  for equality only and redeploys over a newer deployment. Upgrade every client that shares an instance together (README, Known
  Limitations, "Shared Instances: Upgrade Every Client Together").

### Changed

- **Live test legs are opt-in (DW-627, DW-518).** A leg that can reach IRIS runs only when `IRIS_REQUIRE_LIVE` is `1` or `true`. Armed, it
  needs all five of `IRIS_HOST`, `IRIS_PORT`, `IRIS_USERNAME`, `IRIS_PASSWORD` and `IRIS_NAMESPACE`, with no default target, and a set
  `IRIS_HOST` alone arms nothing. The `IRIS_TEST_HOST`, `IRIS_TEST_PORT`, `IRIS_TEST_USERNAME`, `IRIS_TEST_PASSWORD` and
  `IRIS_TEST_NAMESPACE` target variables are retired (`IRIS_TEST_TIMEOUT` is a different setting and is unchanged). A plain `pnpm test`
  therefore touches no IRIS instance, and `scripts/lib/no-live-iris-preload.mjs` lets a run prove that it connected to none. The prepublish
  gates arm with `IRIS_REQUIRE_LIVE=1`, so a release run exports the five variables too.
- **Documentation.** The root README has the "Shared Instances: Upgrade Every Client Together" subsection under Known Limitations and a
  short note on running the tests; the `@iris-mcp/shared` README and `tool_support.md` describe the ordered marker where they said that every
  restart reconciles the handlers with the embedded classes.

### Added

- **Test and release tooling, none of it shipped.** `scripts/throwaway-iris.mjs` runs one command against a disposable, digest-pinned IRIS
  container that it starts on a dynamic loopback port and always removes, and refuses port 52773 or 1972, the shared instance's name and any
  floating image tag; `pnpm live:bootstrap-guard` runs the throwaway bootstrap-guard gate through it (Story 42.3's CI runs it; on a
  development machine it runs only as the Lead authorizes, wave-8 decisions #49 and #55). A hermetic orchestration test drives the built `iris-dev-mcp` against a stateful fake Atelier for the same legs
  (newer, foreign, older, legacy, current, and the lazy `other` profile of DW-518). `@iris-mcp/shared/test-helpers/live-target` is the one
  place a test leg resolves its arming and target (in-repo only: it is not in `publishConfig.exports`), and `live-arming-guard.test.ts`
  pins that no test source defaults a target and that every live-capable test file connects to nothing when unarmed.

## [Pre-release — 2026-10-21] — Story 42.11: Storage Guard on Every Document Write

Story 42.11 extends the Storage-drop guard that Stories 38.3 and 38.4 gave `iris_doc_put` and `iris_doc_edit` to the three other paths that
can replace an existing class: `iris_doc_load`, the `iris_doc_xml_export` import and the `iris_env_promote` `execute` sync (DW-652). Before
this, each of them could store text that lacks one of a class's Storage definitions with no flag, and IRIS then generated new storage at the
next compile, which can change how existing rows are read; a probe on 2026-10-21 confirmed it for the XML import. Nothing is published,
versioned or tagged. No tool, action, governance key, preset row, annotation, refusal code or ObjectScript class is added, removed or
changed, no tool count moves (110 package tools, 115 advertised), the frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys),
and `BOOTSTRAP_VERSION` is unchanged. `sdk-wire-golden.json` and `sdk-handler-golden.json` are byte-unchanged (their SHA-256 pins stay); the
changes to bytes they hold are 8 new entries of `fixtures/sdk-golden-sanctioned-changes.json`, one per moved golden value, and the
tools-list snapshot was regenerated through its generator (`pnpm gen:tools-list-snapshot --force` after a rebuild of every package): apart
from the header's `capturedAt`, only the values named below moved.

### Changed (AD-15 sanctioned)

- **The default refusal on three more paths (DW-652; wave-8 decisions #30 and #38).** Each path now refuses by default a write that would
  drop one of the Storage definitions the existing class has, naming the definitions and the override, with `STORAGE_DROPPED` and nothing
  changed. Names are compared exactly (a rename is a drop; changing a definition's content is allowed), only `.cls` documents are guarded,
  and a new class is never refused. A write that drops nothing sends the requests it sent before, apart from the GETs that read the class,
  and returns the fields it returned before.
  - `iris_doc_load` reads each class file's class before its `?ignoreConflict=1` PUT (one GET; with `ignoreConflict: false` the 409 of the
    first PUT is the read) and refuses per file, as a `failures` entry with `code: "STORAGE_DROPPED"` and `droppedStorage`; the other files
    continue and a refused file is not compiled.
  - The `iris_doc_xml_export` import reads each `<Class>` of the XML before its one POST and refuses the whole import, with
    `structuredContent` `{code, namespace, storageDrops}`.
  - `iris_env_promote` `execute` runs a GET-only preflight after its gates and the blank-namespace check and before the confirmation dialog,
    and refuses the whole execute, with `structuredContent` `{code, source, target, storageDrops}`, before any write in any domain. Each class
    is written with the source text the preflight read. A preflight read that fails fails its step when its turn comes.
- **`allowStorageRegeneration` on the three tools (default `false`).** With `true` the write goes ahead, IRIS generates new storage at the
  next compile, and the result gains `storageDrops` (`[{name, droppedStorage}]`) and a text line naming what was dropped. The dialog of
  `iris_env_promote` names the drops too. The parameter has no default in the schema, so the arguments of a call, and the hash of them that
  binds a confirmation, are what they were when it is left out.
- **`S-42.11-storage-guard-schema`.** The three `inputSchema`s gain the optional `allowStorageRegeneration` boolean, just before the
  framework's `server` member, and the `iris_doc_load` `ignoreConflict` text says each file overwrites its server copy "without a version
  check", where it said "unconditionally". The `iris_doc_load` text was true only until this story.
- **`S-42.11-storage-guard-text`.** One sentence is appended to the description of each of the three tools (after the Story 43.4 dialog
  passage, for `iris_env_promote`), saying that the write is refused when it drops a Storage definition and that `allowStorageRegeneration`
  lets it through.
- **DW-544, DW-545 and DW-546 are superseded.** The three exclusions that Story 38.3 recorded are guarded now, and the write-path roster has
  no `excluded` entry.

### Added

- `@iris-mcp/shared` exports `droppedStorageNames`, `xmlClassStorageNames`, `storageDroppedText`, `storageDroppedDetail`, `storageDrop`,
  `describeStorageDrops` and `storageDropsRefusal`, with the types `StorageDroppedDetail` and `StorageDrop`; the one guard owns every name
  comparison and every refusal and drop field.

### Changed

- **Documentation.** The dev README rows and Storage-guard bullets, the root README bullet and its `STORAGE_DROPPED` row, and
  `tool_support.md` (rows 7, 12 and 28, and a Story 42.11 note) describe the guard on every path.

## [Pre-release — 2026-10-21] — Story 42.10: Pre-1.0 Tool-Surface Corrections

Story 42.10 corrects three wire and audit truths before 1.0 publishes, and widens the sanctioned-change ledger so that the frozen SDK
goldens can record the corrections. Nothing is published, versioned or tagged. No tool, action, governance key, preset row, input-schema
key, refusal code, environment variable or ObjectScript class is added, removed or changed, the frozen governance baseline stays at hash
`1e62c5ad5bf7` (141 keys), and `BOOTSTRAP_VERSION` is unchanged. The tools-list snapshot was regenerated through its generator
(`pnpm gen:tools-list-snapshot --force` after a rebuild of every package): apart from the header's `capturedAt`, only the values named
below moved. `sdk-wire-golden.json` and `sdk-handler-golden.json` are byte-unchanged (their SHA-256 pins stay); the corrections are 23 new
entries of `fixtures/sdk-golden-sanctioned-changes.json`, one per moved golden value (19 annotations, 3 resend texts, 1 audit
`namespace`). DW-652 (the Storage guard on three more document-write paths) is not in this story: it moved to Story 42.11.

### Changed (AD-15 sanctioned)

- **`S-42.10-annotations` (DW-560).** 13 existing tools change `destructiveHint` from `false` to `true`, because each can delete, or
  irreversibly overwrite, existing state (AD-4): `iris_doc_put`, `iris_sql_execute`, `iris_global_set`, `iris_execute_command`,
  `iris_execute_classmethod`, `iris_doc_load`, `iris_doc_export`, `iris_env_promote`, `iris_service_manage`, `iris_ldap_manage`,
  `iris_x509_manage`, `iris_production_item` and `iris_task_run`. The other three hints of each tool, every tool name, title, input-schema
  key, governance key and `mutates` classification stay as they were, and `iris_execute_tests` keeps `destructiveHint: false` (Story 40.4).
  49 of the 110 package tools are now destructive (36 before). Nothing in this suite reads the hints, but a client that does may now ask
  for approval before these calls. A cross-check in `@iris-mcp/all` keeps the set honest: a tool that is not read-only and declares
  `destructiveHint: false` must be on a justified list (five tools today), and no tool with a `delete`, `remove`, `purge`, `kill` or
  `clean` action may declare it.
- **`S-42.10-resend-text` (DW-662).** The `iris_message_resend` description and its `maxMessages` and `confirm` texts are corrected, not
  appended. They now say that executing needs `dryRun: false` and `confirm: true`, that `dryRun: false` without `confirm: true` is refused
  with no changes made, that a call that leaves out `dryRun` previews, and that only an executing call whose match count is over the cap
  is refused, while a preview reports the full count. They said that a preview without `confirm` was refused and that an over-cap preview
  was refused, which the tool never did. The tool's behavior, `dryRun`'s text and the Story 43.4 dialog passage are unchanged.
- **`S-42.10-audit-namespace` (DW-654, AD-19).** The audit entry of a `SYS`-scoped tool (the 25 SYS-scoped tools of `@iris-mcp/admin`)
  records `"namespace":"%SYS"`, where it recorded the call's `namespace` argument or the profile's default namespace, which is not where
  the call ran. When the call has a non-empty `namespace` argument, the new additive field `targetNamespace` records it, on every outcome
  and whatever `IRIS_AUDIT_LOG_PARAMS` says, so the entry still names the namespace that `iris_mapping_manage`, `iris_mapping_list`,
  `iris_webapp_manage`, `iris_resource_manage` or `iris_user_manage` acts on (decision #41, DW-667); a call without one has no
  `targetNamespace`. The entries of `NS`, `BOTH` and `NONE` tools are byte-identical to before and never carry `targetNamespace`.

### Changed

- **The sanctioned-change ledger accepts later stories, corrections and the handler golden's `audit` array.** An entry may come from any
  story after the capture; a description entry appends unless its sanction is a recorded correction (`S-42.10-resend-text` is the first);
  and a handler entry with `section: "audit"` changes one member of one audit call entry. The ledger test names a shape for each of the
  five sanctions, and a new test in `@iris-mcp/all` checks the tools-list snapshot against the sanctioned golden without a build.
- **Documentation.** The README Annotations cells of the 13 tools say `destructive`; the interop README carries the corrected resend
  wording; the root README carries one paragraph on the audit `namespace` and its Story 43.4 sentence no longer says that no other
  description byte changed; `docs/tool-annotation-audit.md` is marked historical; `tool_support.md` has a Story 42.10 note.

## [Pre-release — 2026-10-21] — Story 42.1: Pre-Publish Package Fixes

Story 42.1 makes the eight `@iris-mcp/*` packages publishable and pins every `npx` spec the suite writes, spawns or documents to the
major. Nothing is published, versioned or tagged: no `1.0.0` section is written here (Story 42.6 writes it), and no pending changeset
declares a major. No tool, action, governance key, preset row, annotation, description, schema, refusal code or environment variable is
added or changed, the frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys), the tools-list snapshot and the SDK goldens are
byte-unchanged, and no ObjectScript class is touched.

### Changed (AD-15 sanctioned)

- **The `@1` pin (D3, DW-260).** Every `npx` spec the suite writes, spawns or documents now ends in `@1`, taken from one constant:
  `@iris-mcp/client-config` exports `IRIS_MCP_MAJOR` (`"1"`) and `pinnedSpec()`. The entries `iris-mcp-clients apply` writes are
  `{"command": "npx", "args": ["-y", "@iris-mcp/<pkg>@1"]}` (the byte goldens of the four adapter families are re-captured from the built
  engine). **Re-apply pins existing managed entries:** applying an entry that an earlier version wrote unpinned rewrites only its owned
  `args` (and `command` and `env`, as before); foreign entries and every byte outside the owned entry keep their exact bytes (AD-30). The
  VS Code extension keeps a literal mirror of the major (it has no runtime dependencies and no bundler), pinned equal to the constant by a
  test in `@iris-mcp/all`. It spawns `npx -y @iris-mcp/<pkg>@1`, reaches the clients CLI as
  `npx -y -p @iris-mcp/client-config@1 iris-mcp-clients` and the governance CLI as `npx -y -p @iris-mcp/shared@1 iris-mcp-governance`
  (`universe` also installs each server as `-p @iris-mcp/<pkg>@1`). Every server definition it provides starts in the user's home
  directory, which is VS Code's own default made explicit. Specs use `@1`, never `^1`, because `^` is cmd.exe's escape character on win32.
  Clients on `@1` receive every 1.x release automatically.
- **The Node floor (D4).** The root manifest and all eight packages declare `engines.node >=22.17.0`: the packages had no `engines`, and
  the root said `>=18.0.0`. 22.17.0 is where `fs.globSync`, which `iris_doc_load` uses, is stable. `@types/node` is major 22 in the seven
  TypeScript packages (it was 25 in `@iris-mcp/shared` and `@iris-mcp/client-config` and undeclared in the five servers) and in the
  extension (`^22.15.0`, the Node of VS Code 1.101's Electron; it was `^20`). The extension declares no `engines.node`; `engines.vscode`
  governs it. The README prerequisites say Node.js 22.17 or later.

### Fixed

- **The documented clients CLI form (DW-628).** `npx -y @iris-mcp/client-config iris-mcp-clients <command>` hands `iris-mcp-clients` to the
  CLI as its command, which it refuses as unknown. The documented form is `npx -y -p @iris-mcp/client-config@1 iris-mcp-clients <command>`,
  in `packages/client-config/README.md`, `docs/client-config/README.md` and the three per-client guides. The credentials and governance
  recipes use `-p @iris-mcp/shared@1`.
- **`@iris-mcp/shared` no longer advertises unshipped exports (DW-506).** Its published `exports` holds only `"."` (through
  `publishConfig.exports`, which pnpm applies when it packs); the three `./test-helpers` subpaths stay in the source manifest for the
  in-repo test imports. The tarball no longer ships `dist/test-helpers`, any source map or any vitest peer declaration; `@iris-mcp/shared`
  and `@iris-mcp/client-config` no longer declare vitest as an optional peer.
- **`@iris-mcp/all` is documented as what it is.** It is a meta-package with no `bin`: a global install links no command, and an npm project
  install puts the seven commands of its dependencies in `node_modules/.bin`. MCP clients start servers with
  `npx -y @iris-mcp/<server>@1`. The root README, the meta-package README, the extension README, the `iris-mcp-clients` documentation and
  the certification records no longer say that `@iris-mcp/all` links commands, can be launched, or is an aggregate server.
- **Package descriptions (DW-630).** `@iris-mcp/client-config` no longer describes itself as a read-only foundation, and its README and the
  root README name the skills pack. The root description no longer reads as a product title.

### Added

- **Registry metadata (DW-31).** All eight packages declare `license` (MIT, with a `LICENSE` file in each tarball), `repository` (with the
  package's directory), `author`, `homepage`, `bugs` and `keywords`; the five servers declare `mcpName`
  (`io.github.jbrandtmse/<bin>`), the name the MCP Registry checks against the published version. No name, description or keyword presents
  the suite as InterSystems' or implies endorsement (AD-28). The extension gains `author`.
- **Publish-path tests in `@iris-mcp/all`.** `package-manifests.test.ts` (the floor, `@types/node`, the metadata, `mcpName` and the AD-28
  deny-list), `published-tarballs.test.ts` (`pnpm pack` of all eight packages: every `exports`, `main`, `types` and `bin` target is in the
  tarball, `LICENSE` and `README.md` are present, no test helper, test, source map or source file ships), `npx-pin.test.ts` (the
  unpinned-spec scan, `scripts/lib/npx-pin-scan.mjs`, and the extension mirror), `release-1-0-0-mechanism.test.ts` and
  `meta-package-docs.test.ts` (no document claims that `@iris-mcp/all` links or launches a command); the extension suite gains
  `pinnedDefinitionsActivationFlow.test.ts` (every provided definition carries the `@1` pin and the home-directory `cwd`).
- **The release changeset template (DW-394).** `scripts/release/changeset-1.0.0.md` names all eight packages as `major`. It lives outside
  `.changeset/`, which Changesets would consume, and Story 42.6 applies it once. A test runs the repository's real `changeset version` in a
  throwaway fixture and asserts that all eight packages land on exactly `1.0.0` (and on `0.1.0` without the template).
- **The changeset-reading doc tests skip once their changeset is consumed** instead of failing with `ENOENT`.

### Unchanged

- No tool, action, governance key, preset row, annotation, description, schema, refusal code or environment variable changes, and the
  2025-11-25 and 2026-07-28 wire is byte-identical. The frozen SDK goldens, `sdk-golden-sanctioned-changes.json` and
  `tools-list-snapshot.json` are untouched.
- The SDK pins stay exact at `2.3.1`. The newest release is still 2.3.1, which bundles fast-uri 3.1.0 (the fix, upstream PR #2973, is not
  released), so there is no bump to make (DW-637).

### Known limits

- The extension's two CLI spawns (clients and governance) pass no `cwd`, so they inherit the extension host's working directory. A
  project-local copy of `@iris-mcp/client-config` or `@iris-mcp/shared` at major 1 can shadow the pinned spec there (deferred, severity low).
- Publishing must go through pnpm: `pnpm publish` applies `publishConfig.exports` and rewrites `workspace:*`, and a direct `npm publish`
  would ship the source exports and unresolvable `workspace:*` dependencies. Story 42.5's release script owns this.
- Seven READMEs still say that `IRIS_USERNAME` defaults to `_SYSTEM`; the server treats it as required (deferred, severity low).

## [Pre-release — 2026-10-20] — Story 43.4: SDK v2 docs, smokes and capstone

Story 43.4 closes Epic 43, the move to the MCP TypeScript SDK v2. It appends one passage about the confirmation dialog to the description of
each of the five gated tools, lists each governance URI once in `resources/list`, corrects two steps of the `resend-failed-messages`
prompt, retires the two frozen SDK v1 goldens into a ledger of sanctioned changes, adds the epic's capstone gate, and documents the
protocol revisions, the probe copy that an SDK v2 client starts, and the dialog for each client. The suite stays at 115 advertised tools
(33, 27, 25, 22 and 8; 110 package tools), the frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys), and `BOOTSTRAP_VERSION`
stays at `d51856f74d6a`. No ObjectScript class is touched, and no tool, action, governance key, preset row, annotation, refusal code or
environment variable is added.

### Changed (AD-15 sanctioned)

- **`S-43.4-descriptions`.** The descriptions of `iris_audit_manage`, `iris_env_promote`, `iris_production_control`, `iris_message_resend`
  and `iris_doc_edit` each gain one appended passage. It names the confirmation dialog that a client declaring form elicitation is shown,
  says that a decline or a dismissal returns `CONFIRMATION_DECLINED` with nothing changed, tells the agent not to repeat the call unless
  the person asks, and says that a client without elicitation is not asked. No existing byte of any description changes, and no other
  tool's description changes.
- **`S-43.4-governance-resource` (DW-646).** `resources/list` lists `iris-governance://default` once, as the static resource named
  `iris-governance-default`. The per-profile resource template's list repeated it under a second name, `iris-governance-profile-default`;
  it now lists only the other configured profiles (a profile `prod` is still `iris-governance://prod`, named `iris-governance-profile-prod`).
  `resources/read` of every URI and `resources/templates/list` are unchanged.
- **`S-43.4-prompt-text` (DW-653).** Step 3 of the `resend-failed-messages` prompt says that the preview always reports the full match
  count and that the executing call is refused over `maxMessages`, not the preview. Step 4 says that `dryRun: false` without
  `confirm: true` is refused with no changes made, and that leaving `dryRun` out only previews again, because it defaults to `true`. The
  prompt's name, title, description and arguments are unchanged, and the two generated `SKILL.md` copies are regenerated.
- **The frozen goldens retire into a ledger (DW-639).** `sdk-wire-golden.json` and `sdk-handler-golden.json` stay byte-unchanged, pinned by
  SHA-256. Each sanctioned change to bytes they hold is one entry of `fixtures/sdk-golden-sanctioned-changes.json` (the golden, the row, a
  JSON pointer, the exact frozen value and the exact new value). `scripts/lib/golden-sanctioned-changes.mjs` applies the entries, and the
  golden tests compare every other byte unchanged. This story's 11 entries are 6 description entries (one per gated tool, plus a second
  one for `iris_doc_edit` in the dev server's `core-preset` listing) and the 5 removed duplicates of the governance resource.

### Added

- **The epic-done gate, `epic43-capstone-gate.test.ts`.** In the default suite, one test per negotiation mode (`legacy`, a pinned
  `2026-07-28`, and `auto`, which must land on `2026-07-28`) walks one built admin server through the real SDK client: the era it landed
  on, the listings against the sanctioned golden, a read against the handler golden, a governance denial, a validation error, an accepted
  and a declined confirmation dialog, and the audit trail. It fails, never skips, on a stale dist or a missing client. The rig it shares
  with the Story 43.3 rows is `sdk-confirmation-rig.ts`.
- **Documentation.** The root `README.md` (the human-confirmation section, the governance resource and the protocol paragraph),
  `docs/client-config/README.md` (a section on the protocol revisions and the dialogs) and `docs/client-config/claude-code.md` (a section on
  `MCP_PROTOCOL_NEGOTIATION=legacy`, the `Elicitation` hook and headless runs) state the behavior as observed on Claude Code 2.1.296 and
  MCP Inspector CLI 2.9.0.

### Unchanged

- The 2025-11-25 wire is byte-identical to the frozen v1 capture, apart from the sanctioned changes listed under Changed and the earlier
  ones listed below. A client that does not declare form elicitation gets exactly the previous contract.
- No tool, action, governance key, preset row, annotation, refusal code or environment variable is added. The governance baseline is
  `1e62c5ad5bf7` (141 keys), and `BOOTSTRAP_VERSION` stays at `d51856f74d6a`.
- No `ctx.confirm` call site, the confirmation helper, the `serveStdio` options or the era factory changes.

### Epic 43 at close

- **Counts.** 110 package tools and 115 advertised (33, 27, 25, 22 and 8).
- **Governance.** The baseline is `1e62c5ad5bf7` (141 keys).
- **Bootstrap.** `BOOTSTRAP_VERSION` stays at `d51856f74d6a`, and nothing under `src/` or in the embed changed since the epic began.
- **Sanctioned wire changes.**
  - **Story 43.1.** An omitted-`arguments` `prompts/get` renders like `{}` (DW-617). A schema-invalid call is audited (DW-579). `addTools`
    sends one `list_changed`. A malformed `tools/call` gets `-32602 Invalid tools/call request`. A `task` parameter runs a plain call.
  - **Story 43.2.** Revision 2026-07-28 is served in addition; the 2025-11-25 wire is unchanged.
  - **Story 43.3.** The dialog for clients that declare form elicitation (AD-34). A cancelled call aborts its IRIS request and is audited
    `error` (DW-642). Clients without the capability are byte-identical.
  - **Story 43.4.** `S-43.4-descriptions`, `S-43.4-governance-resource` and `S-43.4-prompt-text`, above.

### Known limits

- **A probe copy starts the server twice (DW-641).** A client built on the TypeScript MCP SDK v2 client, in `auto` mode or pinned to a
  revision (for example MCP Inspector 2.x with `--protocol-era auto` or `modern`), first starts a short-lived probe copy of the server. The
  probe runs the whole startup, answers `server/discover`, and is ended by SIGTERM. So the server starts twice per connect,
  `IRIS_AUDIT_LOG` gains a second `sessionStart` line, the only line of the probe's session (no stdio session writes a `shutdown` line),
  and the probe's stderr is discarded. Claude Code probes on the same connection and starts the server once. This is documented in `docs/client-config/README.md`; nothing in the server can avoid it.
- **A probe that times out.** An SDK v2 client on `auto` whose probe is not answered within its request timeout (60 seconds by default)
  treats the server as 2025-11-25.
- **Clients not verified.** The dialog and the protocol revisions are observed on Claude Code 2.1.296 and MCP Inspector CLI 2.9.0 only. The
  client matrix's certification covers the configuration lifecycle, not protocol negotiation or dialog behavior.
- **The README payload table is not re-measured.** Its byte figures are Story 40.4's measurement and predate the appended descriptions,
  which add about 2.3 KB of description text across the dev, admin and interop servers.

## [Pre-release — 2026-10-20] — Story 43.3: Human confirmation through elicitation

No tool, action, governance key, preset row, annotation, description, prompt, `instructions` text or environment variable is added or
changed, and no ObjectScript class is touched: the suite stays at 115 advertised tools (33, 27, 25, 22 and 8; 110 package tools), the
frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys), and `BOOTSTRAP_VERSION` stays at `d51856f74d6a`. The 2025-11-25 wire
is byte-identical for a client that does not declare form elicitation: the same requests to IRIS, the same result and the same audit
entry for every call that runs to its end. The one behavior change for such a client is a call the client cancels, under Added.

### Added

- **Six gates ask the person before they change anything (the AD-15 sanctioned change for elicitation-capable clients, per AD-34).** When
  the calling client declares form elicitation (`elicitation: {}`, `{form: {}}` or `{form: {}, url: {}}`; `{url: {}}` alone does not
  count), these gates show a confirmation form right before their first IRIS write: `iris_audit_manage` `purge`, `iris_env_promote`
  `execute`, `iris_production_control` `clean` with `killAppData: true`, `iris_message_resend` `resendFiltered` (to execute),
  `iris_message_resend` `resend` and `iris_doc_edit` `regenerateStorage`. Default states are unchanged: `purge`, `execute`, `resendFiltered`,
  `resend` and `regenerateStorage` are default-disabled writes, and `clean` is a default-enabled write. Argument validation, profile
  resolution, the governance gate and every check of the tool itself (bounds, dry run, caps, `confirm: true`, `dryRun: false`, plan gates)
  run first and refuse exactly as before, so the dialog is an additional gate and never a replacement for `confirm: true`. The form names
  the operation, the target, the scope and the server, and has one required boolean, `confirm`, unticked by default; only an accept with it
  ticked runs the call. The target and the scope each show on one line (control characters and invisible format characters, such as
  bidirectional overrides, in a value the call supplies become a space, and a text over 600 characters is cut there and ends in `...`).
  For `resendFiltered` the server first sends a read-only preview of the same filters, and the dialog names the live
  match count, the window and the `maxMessages` cap; it is shown only for 1 to `maxMessages` matches. A preview that fails other than by
  an IRIS refusal (a timeout, a connection error, an HTTP 5xx) ends the call with that error and sends nothing (wave-8 decision #21); a
  client that cannot be asked sends no preview. `resend` and `regenerateStorage` have no
  `confirm` parameter, so for a client without elicitation governance remains their only gate.
- **The confirmation is bound and single-use.** It is bound to the tool, the resolved server profile and a hash of the exact validated
  arguments, through a signed state (HMAC-SHA256, per-process random key) that can be used once and lives 10 minutes. A forged, altered,
  expired, replayed or other-arguments state is never honored; the person is asked again. A 2025-11-25 connection reads the capabilities
  the client declared at `initialize`, a 2026-07-28 connection reads them from each request's envelope, and a 2025-11-25 request's `_meta`
  is never trusted.
- **New refusal code `CONFIRMATION_DECLINED`.** A decline, a dismissal, or an accept without ticking Confirm ends the call with
  `isError: true` and `structuredContent` `{code, action, response}`, where `response` is `decline`, `cancel` or `unconfirmed`. Nothing
  changes, the person is never asked again for that call, and the refusal text tells the agent not to repeat the call unless the person
  asks again. Changing any argument asks again for the new arguments. It is a catalog code in `REFUSAL_CODES`, not a governance key.
- **The audit entry records the answer (AD-19).** One entry per logical call, written by the round that ends it. A decline is
  `outcome: "denied"` with `denyReason: "CONFIRMATION_DECLINED"`. The new additive field `confirmation` is `accepted`, `declined`,
  `cancelled`, `unconfirmed` or `unanswered`. A dialog nobody answers (a client that never retries, a 2025-11-25 leg that times out, is
  cancelled or fails) changes nothing and is written as an `error` entry with `confirmation: "unanswered"` and the text
  `The confirmation dialog was not answered. Nothing was changed.`, after the 10-minute lifetime, when the client closes the connection,
  or when the server is stopped gracefully; an answer that arrives after that entry is written is asked again.
- **A cancelled call aborts its IRIS request, and is audited `error` (DW-642).** A call the client cancels (`notifications/cancelled`)
  now aborts the IRIS request it has in flight and is audited `error` with the text
  `Cancelled by the client before a result was sent. An IRIS request still in flight was aborted; a write IRIS had already received may still have completed.`
  Before this story such a call still ran to the end and was audited `ok`. A call cancelled after the person accepted keeps
  `confirmation: "accepted"` on that entry; one cancelled before its dialog was shown is that entry, written at once. A cancelled call is
  not logged as a failure. `RequestOptions.signal` carries the abort: an already aborted signal sends no request, and
  an abort in flight aborts the request, both rejecting with `IrisConnectionError` code `CANCELLED`.
- **Library surface of `@iris-mcp/shared`.** `REFUSAL_CODES.CONFIRMATION_DECLINED`; the optional `ToolContext.confirm(request)`, present
  only on a call off the wire, returning `{proceed: true}` or `{proceed: false; result}` (handlers call it after their own checks and
  return `result` unchanged), with the types `ConfirmationRequest` and `ConfirmationOutcome`; `RequestOptions.signal`; and
  `contentHash(value)`, the SHA-256 of key-sorted JSON.
- **Claude Code `Elicitation` hooks.** A hook under `hooks.Elicitation`, matched on the MCP server name such as `iris-admin`, can accept
  or decline a dialog automatically; whether to install one that answers by itself is the user's choice, and it removes the person from
  the loop. In headless `claude -p` hooks run, so a hook answers; with `--permission-prompts none` an elicitation no hook answers is
  cancelled, which the server reports as `CONFIRMATION_DECLINED` with `response: "cancel"`. The dialog stops the agent from proceeding on
  its own; it is only as strong as the client software that relays the person's answer. See the README section *Human confirmation
  (elicitation)*.
- **Tests and helpers.** Both-eras stdio tests through the real SDK client and a hand-wire raw-protocol test, an in-memory test, unit tests
  per gate, an HTTP-client signal test, and rows for DW-649 (the `sdk-wire-compat` flake: three fixed 50 ms waits replaced by a
  deterministic barrier) and DW-642 (cancel). `scripts/lib/fake-iris-listener.mjs` gains the write routes of the gates, and the test
  helpers `process-gate-helpers.ts` and `story-43-2-qa-hand-wire.ts` gain a client that declares elicitation and answers the dialog.

### Unchanged

- No tool, action, governance key, preset row, annotation, description, prompt, `instructions` text or environment variable. The
  governance baseline (141 keys, hash `1e62c5ad5bf7`), `BOOTSTRAP_VERSION` (`d51856f74d6a`) and every default state are as before.
- A client that does not declare form elicitation, including every 2025-11-25 client that declared none and any request whose `_meta`
  claims otherwise, gets exactly the previous contract.
- Only the six gates ask. Other destructive tools stay protected by governance, not by a dialog.

### Known limits

- The match count of `resendFiltered` can change between the preview and the run: IRIS counts again when it runs and never exceeds
  `maxMessages`.
- A dialog can be accepted and then refused by IRIS, for example by the production-running check of `resendFiltered` (which the preview
  skips) or by bad header IDs on `resend`. Nothing changes.
- On both eras the round that decides the call runs the tool's own checks again (on 2026-07-28 the client sends the call again; on
  2025-11-25 the SDK's shim runs the handler again), so a check can still refuse a call the person has just accepted.
- A `resendFiltered` at zero matches, over the cap, or whose preview IRIS refuses shows no dialog, and the execute request is sent as
  before: IRIS resends nothing, or refuses.
- When a `resendFiltered` omits `to`, IRIS takes the end of the window as the time it runs, so the execute counts up to a later time than
  the dialog shows (still at most `maxMessages`).
- A dialog that is still open when the server is killed by a signal (SIGTERM or SIGINT, with its input still open) gets no `unanswered`
  entry; a client that closes the server's input first gets it.
- A promotion (`execute`) resolves its source and target profiles before the dialog. The first use of a profile in a session sets it up as
  for any other call (the connection check and, once, the deployment of the ExecuteMCPv2 classes), so a declined promotion can still have
  done that. It writes no document, mapping, setting, web application or configuration.
- Tool descriptions are not changed in this release; they change together with the golden retirement in Story 43.4. Until then the README
  section and the dialog itself are where an agent learns of the dialog.
- With no `Elicitation` hook and no flag, Claude Code does not document what headless `claude -p` does with an elicitation; check it
  before relying on it.

### Security

- **DW-637, the SDK's bundled JSON-schema validator: no change, verdict recorded.** The SDK's default validator bundles ajv 8.18.0,
  ajv-formats 3.0.1 and fast-uri 3.1.0 (invisible to `pnpm audit`). ajv and the others have no applicable advisory. fast-uri 3.1.0 is
  affected by nine (GHSA-q3j6-qgpj-74h6, GHSA-v39h-62p7-jpjc, GHSA-4c8g-83qw-93j6, GHSA-v2hh-gcrm-f6hx, GHSA-7p8r-x3mc-p8w7,
  GHSA-f65p-4m7j-42xc, GHSA-jqff-g426-hqxp, GHSA-qw65-cvwx-89v3 and GHSA-hrr3-gc8f-f4qj), fixed in 3.1.8. They are unreachable here: they
  need attacker-controlled URLs that are normalized or compared, ajv uses fast-uri only for schema `$id` and `$ref`, our one schema is a
  constant, and the server never invokes the validator (no `elicitInput`, no `fromJsonSchema`, no 3-argument `acceptedContent`); a new
  default-suite test fails if any source file adds one. Upstream tracks the pin in modelcontextprotocol/typescript-sdk issue 2966 and PR
  2973; bump the SDK when a release pins fast-uri 3.1.8 or later.

## [Pre-release — 2026-10-20] — Story 43.2: Serve MCP revision 2026-07-28

The change is additive. No tool, action, governance key, preset row, annotation, prompt, refusal code, environment variable or route is
added or changed, and no ObjectScript class is touched: the suite stays at 115 advertised tools (33, 27, 25, 22 and 8), the frozen
governance baseline stays at hash `1e62c5ad5bf7` (141 keys), and `BOOTSTRAP_VERSION` stays at `d51856f74d6a`. **The 2025-11-25 wire is
unchanged**: every golden line of Story 43.1 and every pin passes with its fixture and assertion lines as they were, so no AD-15 sanction
is needed.

### Added

- **Every server also serves MCP revision 2026-07-28 over stdio (AD-32).** `McpServerBase.start()` serves stdio through the SDK's
  `serveStdio` with `legacy: "serve"` and the transport passed explicitly. The client's first message chooses the revision: an
  `initialize` is the 2025-11-25 handshake, and a `server/discover` with the per-request `_meta` envelope is 2026-07-28. One builder makes
  each SDK instance from the framework's state (the visible tools, the governance resources, the prompts and the framework's own
  handlers), and the factory `serveStdio` calls hands out the instance built at construction first, so `server` is the instance that
  serves. A `server/discover` probe followed by an `initialize` on one connection discards the probe and builds a second, complete
  instance for the 2025-11-25 handshake. At the default log level, each factory call writes one stderr `[INFO]` line naming the era of
  the message the connection opened with (`server/discover` or `initialize`).
- **The two revisions answer the same content.** The 2026-07-28 wire is the 2025-11-25 wire plus the fields that revision mandates
  (`resultType` and the server identity in `_meta` on every result, `ttlMs` and `cacheScope` on the cacheable methods), minus the tools'
  `execution`, with `server/discover` in place of `initialize` and the JSON-RPC `id` as framing. `story-43-2-cross-era-pin.test.ts` pins this on all
  five built servers against the frozen 43.1 golden, byte for byte, and pins the mandated fields by value; it also runs SDK clients on
  `{ pin: "2026-07-28" }` and on `auto` against a legacy one, and the probe-discard path.
- **A per-request `_meta` key never bypasses the call-time chokepoint (AD-3).** `story-43-2-chokepoint-both-eras.test.ts` drives `server`
  and namespace resolution, the governance gate, visibility and the audit entry on both revisions against two fake IRIS profiles, with
  `_meta` keys that try to steer each of them.
- **Claude Code switches to 2026-07-28 with this release.** Claude Code 2.1.292 and later negotiate 2026-07-28 with stdio servers by
  default, and fell back to 2025-11-25 against earlier servers. `MCP_PROTOCOL_NEGOTIATION=legacy`, set in Claude Code's own environment
  (not in a server entry's `env`), keeps the 2025-11-25 handshake. A client that speaks only 2025-11-25 is unaffected, and any other
  client that negotiates 2026-07-28 is now served that revision.
- **Test helpers.** `scripts/lib/sdk-wire-golden-core.mjs` gains the modern-era driver (`MODERN_ERA`, `modernEnvelope`, `withEnvelope`,
  `discoverHandshake`, `runModernGoldenSession`, `runProbeDiscardSession`), the list of mandated fields (`MANDATED_MODERN_FIELDS`) and the
  functions that apply it (`withoutMandatedFields`, `withoutExecution`, `mandatedFieldProblems`); `connectSdkClient` takes a
  `versionNegotiation` mode (default legacy, sent explicitly).

### Known limits

All three are the SDK's, and none changes a 2025-11-25 client.

- On the 2026-07-28 revision a `ping` is answered `-32601`.
- On the 2026-07-28 revision `notifications/tools/list_changed` reaches only a client that opened a `subscriptions/listen`
  subscription. Nothing in production adds or removes tools after startup.
- A v2 SDK client on `auto` or `{ pin }` that uses the SDK's stdio transport starts a short-lived probe process from the same command for
  each connect, which runs the server's whole startup once more.

## [Pre-release — 2026-10-20] — Story 43.1: Framework migration to SDK v2

No tool, action, governance key, preset row, prompt, refusal code, environment variable or route is added or changed, and no
ObjectScript class is touched, so no count moves: the suite stays at 115 advertised tools (33, 27, 25, 22 and 8), the frozen governance
baseline stays at hash `1e62c5ad5bf7` (141 keys), and `BOOTSTRAP_VERSION` stays at `d51856f74d6a`. The behavior changes are the two
fixes below and three changes under Changed that AD-15 sanctions (wave-8 decisions #4 and #6): `addTools` sends one `list_changed` per
call, a malformed `tools/call` request is refused with `-32602`, and a `tools/call` that carries `task` runs as a plain call. Every other
response on the 2025-11-25 wire is byte-identical to the v1 build's.

### Changed

- **The framework runs on the MCP SDK v2 packages, and v1 is removed (AD-32).** `@iris-mcp/shared` depends on
  `@modelcontextprotocol/server` 2.3.1, pinned exactly, and `@modelcontextprotocol/sdk` is listed by no `package.json` and installed
  nowhere. The SDK-client tests use `@modelcontextprotocol/client` 2.3.1 as a devDependency (`@iris-mcp/all`, `@iris-mcp/dev` and
  `@iris-mcp/shared`). `@modelcontextprotocol/core` 2.3.1 is a transitive dependency, `zod` stays at the one copy 4.3.6, and none of
  the packages runs an install script. `McpError` and `ErrorCode` become `ProtocolError` and `ProtocolErrorCode`, and only
  `packages/shared/src` imports the server package.
- **The 2025-11-25 wire is unchanged for every request a client that follows the protocol sends.** The SDK's own `tools/list`, `tools/call`, `prompts/get` and `resources/read` would have changed
  every tool's `$schema`, dropped `execution` and reworded the error texts, so `McpServerBase` serves those four methods itself from its
  own state (`sdk-wire-compat.ts`), through the SDK's public `setRequestHandler`. A golden of 112 response lines, captured from the v1
  build before the migration edit and replayed byte for byte against the five built v2 servers (and through a real v2 client), pins
  `initialize`, `tools/list`, an unknown and a hidden tool, schema-invalid calls of four kinds, an omitted `arguments`, the governance
  denial, a closed-port read, the prompt list and get, and the resource list, template list and read with both error rows.
  `pnpm gen:tools-list-snapshot:check` passes against the untouched snapshot.
- **The dependency tree shrinks.** `pnpm audit --prod` reports 18 advisories over 120 dependencies, where it reported 71 over 206:
  4 critical, 18 high, 46 moderate and 3 low become 3 critical, 7 high and 8 moderate. The SDK advisory GHSA-6qxp-vccf-f47h and the
  `express`, `hono`, `ajv` 8, `fast-uri` and `zod-to-json-schema` stacks are gone, and none is added; what remains is the Vitest 2.1.9
  chain and `smol-toml`.
- **`removeTools` removes a tool through the handle that `registerTool` returned.** It no longer deletes from the SDK's private
  registry, and a call that removes several tools still sends exactly one `notifications/tools/list_changed`: the server joins the SDK's
  announcements into one (`debouncedNotificationMethods`).
- **`addTools` sends one `notifications/tools/list_changed` per call (AD-15, wave-8 decision #4).** It sent one per tool plus one; the
  same debounce joins them. Nothing in production calls `addTools` or `removeTools`.
- **A malformed `tools/call` request is refused with `-32602` (AD-15, wave-8 decision #6).** A request with no `params`, a `name` that is
  missing or not a string, or `arguments` that is not an object is answered `-32602` `Invalid tools/call request: <the schema issues>`,
  where v1 answered `-32603` with the bare schema issues. The SDK checks the request before the framework's `tools/call` runs. Only a
  client that breaks the MCP request schema sends one; `story-43-1-sanctioned-wire-changes.test.ts` pins the exact responses.
- **A `tools/call` that carries a `task` parameter runs as a plain call (AD-15, wave-8 decision #6).** The servers advertise no `tasks`
  capability. v1 refused such a call with `-32603` `Server does not support task creation (required for tools/call)`; v2 serves it as if
  `task` were absent. Only a client that ignores the capability list sends one; the same test pins the response, byte for byte, as the
  plain call's.
- **The tools-list snapshot script reads the installed server package.** `sdkVersion` in a regenerated snapshot is the version of
  `@modelcontextprotocol/server`. The committed snapshot is untouched and keeps `1.29.0`, the version it was captured on; its 115 entries
  equal the live ones. `story-39-6-qa-snapshot-cli.test.ts` compares the written `sdkVersion` with the installed one instead of the
  committed one (three assertion lines).

### Fixed

- **A schema-invalid `tools/call` is audited (DW-579).** The SDK refused such a call before the audited chokepoint, so no entry was
  written. The framework validates the arguments against `z.object(extended.shape)` inside the audit wrapper, so the refused call writes
  its one entry: `outcome` `error`, the schema-invalid text as `error`, the raw top-level key names minus `server` as `paramKeys`, and no
  `params` and no `dataPolicy` even with `IRIS_AUDIT_LOG_PARAMS=true`. Profile, namespace and action come from the existing derivations
  (a non-string value falls back to `default`, the profile's namespace and `null`). A valid call's entry is unchanged, and an unknown or
  hidden tool still writes none. A call whose fields pass and that fails only a refinement on the whole object (for example
  `iris_production_control` `start` with no `name`) is refused by the dispatch and audited like any other call, as before.
- **A `prompts/get` that omits `arguments` renders like `{}` (DW-617).** The four prompts whose arguments are all optional
  (`audit-security-posture`, `recover-stuck-production`, `check-system-health` and `run-external-backup`) were refused with `-32602`;
  they render now, and a prompt with a required argument answers the error that `arguments: {}` gives.

### Added

- **`sdk-wire-golden.json`** and its capture script `scripts/capture-sdk-wire-golden.mjs` (it refuses to overwrite the fixture without
  `--force`), with the SDK-free stdio driver and the exchange list in `scripts/lib/sdk-wire-golden-core.mjs`, which the pin test and
  `story-41-5-qa-dist-consumer.test.ts` share.
- **`story-43-1-sdk-wire-golden.test.ts`**, **`story-43-1-schema-invalid-audit.test.ts`**, **`story-43-1-sdk-client-resolution.test.ts`**
  and the launcher's **`sdkClientResolution.test.ts`** (the last two fail, never skip, when the v2 client cannot be found), and
  **`sdk-wire-compat.test.ts`** in `@iris-mcp/shared`, which drives a fixture server with a v2 client over an in-memory transport.
  **`story-43-1-sdk-confinement.test.ts`** pins the dependency and import boundary (no v1 SDK in any manifest or the lockfile, exact
  2.3.1 pins, only `packages/shared/src` imports an `@modelcontextprotocol` package, no install script on the three packages), and
  **`story-43-1-raw-wire-driver.test.ts`** pins the contract of the SDK-free stdio driver. The golden's `initialize` rows compare
  `serverInfo.version` with the package manifest's version, so a release does not turn the pin red.
- **`sdk-handler-golden.json`**, captured from the v1 build by `scripts/capture-sdk-handler-golden.mjs` (core
  `scripts/lib/sdk-handler-golden-core.mjs`) against the fake IRIS of `scripts/lib/fake-iris-listener.mjs`, and
  **`story-43-1-qa-handler-golden.test.ts`**, which replays it: the response line of 22 handler results, the requests each server makes to
  IRIS and the audit entries, byte for byte against the v1 build, apart from the DW-579 entry. Its audit `sessionStart` lines compare
  `version` with the package manifest's version, as the wire golden's `initialize` rows do. Both capture scripts share their command line
  in `scripts/lib/golden-capture-cli.mjs`.
- **`story-43-1-qa-dw579-process.test.ts`** (DW-579 for every tool of the five built servers, with the parameter log on and off),
  **`story-43-1-qa-pack-confinement.test.ts`** (what `npm pack` would publish: no v1 SDK, the SDK imported only by shared, exact pins),
  **`story-43-1-qa-stdio-lifecycle.test.ts`** (each built server exits by itself when its client closes stdin) and
  **`story-43-1-sanctioned-wire-changes.test.ts`** (the exact responses of the two decision-#6 changes above). The launcher's two SDK-client
  tests and its resolution test share one store lookup, `src/__tests__/sdkClientStore.ts`.

### Tests

- The SDK-client suites load `@modelcontextprotocol/client` (legacy negotiation) and no assertion line changed, except the rows that
  pinned the two fixed behaviors (`story-41-5-qa-dist-consumer.test.ts` and `prompts.test.ts`), the `ProtocolError` class identity,
  the three snapshot-CLI lines above, and the assertion on the invalid call's entry in `story-39-3-body-search-live-gate.test.ts`.
  The 41-2 data-server row reaches `prompts/list` through the session's `request`, because the v2 client answers an empty list to a
  server that never advertised the capability instead of sending the request.
- The in-process tests that call a registered request handler for `tools/call`, `prompts/get` or `resources/read` pass
  `mcpReq: { requestState: () => undefined }`, because the SDK's `Server` reads `ctx.mcpReq.requestState()` for those three methods.

### Known limits

- The launcher suite still fails the five tests and two unloadable files of DW-532 on a host without the extension's dependencies; the
  Story 43.1 files in it pass or skip for IRIS reachability.
- The server package's dist bundles `ajv` 8.18.0, `ajv-formats` and `fast-uri` 3.1.0 as the default JSON Schema validator for
  elicitation; `pnpm audit` cannot see them. Story 43.3 is the first user.
- A client that sends `server/discover` gets `-32601`; serving the 2026-07-28 revision is Story 43.2.
- The v2 SDK packages declare `engines.node >=20`, while the root manifest and README still say Node 18 or later. Story 42.1 sets the
  floor (`>=22`, AD-29); nothing is published before it.

## [Pre-release — 2026-10-19] — Story 41.8: Epic 41 burn-down

No tool, action, governance key, preset row, prompt, refusal code, environment variable or route is added or changed, so no count
moves: the suite stays at 110 package tools and 115 advertised, the 12 prompts are byte-identical on the wire (16 hashes), the
frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys), the skills pack stays at 23 files, `gen:skills` at 13 generated
files, and the bootstrapped service at 35 classes. `BOOTSTRAP_VERSION` moves from `5296a1c836f4` to `d51856f74d6a`, because
`Utils.cls`, `Coverage/Job.cls` and `Diagram/Loader.cls` changed.

### Changed

- **`SanitizeError` removes the one leading status prefix in every message language (DW-622; wave-7 decision #45).** It stripped a
  prefix only when it read `ERROR #` or the Arabic word, but the instance has 15 `%ObjectErrors` message tables, so a status read in
  de, es-cl, fr, it, ja, ko, nl, pt-br, ru, uk or zh-cn kept its prefix and doubled it when re-wrapped. That is reachable whenever a
  REST request's `Accept-Language` names one of them, which is what the documented `IRIS_ACCEPT_LANGUAGE` setting does. The new
  `Utils:StripErrorPrefix` reads a shape: a word of 1 to 16 characters with no punctuation, control, whitespace or digit character,
  then ` #`, digits and `: `. It removes at most one prefix, and it returns a `<TOKEN>` item such as `<UNDEFINED>`, a bracket domain
  code such as `<Ens>ErrGeneral` and a look-alike that is part of the message unchanged. Live, `GET /global` with no `global` parameter and
  `Accept-Language: fr` answered `ERREUR #5001: ERREUR #5001: Required parameter 'global' is missing or empty` before and
  `ERREUR #5001: Required parameter 'global' is missing or empty` after; `de` and `ja` changed the same way and `en-US,en;q=0.9`
  read one prefix both times.
- **`SanitizeError` and `Coverage.Job:SafeText` gain an optional trailing language argument (wave-7 decision #44).** An empty value
  runs the same one-argument `GetErrorText(status)` call as before, for all 614 call sites; a set value reads the status in that
  message-table language without changing any session language.
- **`SafeText` reads the inner message of the sanitized status (wave-7 decision #46).** It stripped only an English
  `ERROR #5001: ` marker after reading the status in the session language, so recorded text in another language, read in a REST
  worker, kept a wrapper prefix. The inner message has no prefix in any language, and the leading code of the recorded text is kept
  as before.
- **The lines of a combined or embedded status are joined by a space (wave-7 decision #47).** The CR and LF replacement ran after
  the control-character strip, so the LF never became a space: a combined status read `disk fullERROR #5001: second`. It now reads
  `disk full ERROR #5001: second`, and an embedded status `Import failed   > ERROR #5001: disk full`.
- **`Diagram.Loader:CleanStatusText` is unchanged except for one comment (wave-7 decision #49).** The comment that said the Arabic
  normalization mirrors the prefix list is replaced by the true contract: only the Arabic word is normalized.
- **The error-handling knowledge skill states the empty and `0` status edge (wave-7 decision #51).** An empty or `0` value renders
  `ERROR #00: (no error description)` while `GetErrorCodes` returns `6219`, so the cut at the status's own tag leaves that prefix in
  place. The skill's text grows from 6749 to 7045 bytes and from 82 to 83 lines, its frontmatter is byte-unchanged, and the pack copy
  is regenerated by `gen:pack`.

### Added

- **`ExecuteMCPv2.Tests.SanitizeErrorLocaleTest`**, an IRIS-side `%UnitTest` class with 9 `Test*` methods: a pinned table of the 15
  languages and their prefix words, and one row for each case above (one prefix, a message that looks like a prefix, `<TOKEN>` and
  bracket codes, combined and embedded statuses, the default language, a language with no table, not-well-formed statuses, the
  helper's accepted and refused shapes, and `SafeText` in every language). It builds every status in memory, writes no global and
  changes no session, process or NLS locale.
- **`story-41-8-doc-claims.test.ts`**, which pins this section and the changeset (see Tests).
- **`story-41-8-qa-accept-language-live-gate.test.ts`**, an opt-in live gate in the `@iris-mcp/all` prepublish roster: it reaches an
  instance only when `IRIS_REQUIRE_LIVE=1` and all five of `IRIS_HOST`, `IRIS_PORT`, `IRIS_USERNAME`, `IRIS_PASSWORD` and
  `IRIS_NAMESPACE` are set, and armed it fails closed on any unmet prerequisite, including deployed classes whose
  `BOOTSTRAP_VERSION` is not this tree's embed. It checks the one-argument `SanitizeError` and `SafeText` under the request
  languages fr, de and ja and the English control, over raw HTTP, and writes nothing.
- **`story-41-8-qa-gate-guard.test.ts`** (default suite, no IRIS), which runs that gate in its own process against a local
  stand-in service and a closed port, and **`basetest-rest-handlers.test.ts`** (default suite), which ties the handler list
  `BaseTest` pins to `src/ExecuteMCPv2/REST/`.

### Tests

- The OS class asserts that the live `GetLanguages("%ObjectErrors", "s")` and `GetLanguages("%Utility", "s")` lists equal the 15
  pins and that every live rendering of `ERROR #5001: disk full` equals its pinned word, so an added, removed or changed table turns
  it red. The pinning test of each acceptance criterion the class covers (one prefix, look-alikes and `<TOKEN>` items, the default
  language, `SafeText`, the joined lines and the pinned languages) was shown red against a recorded mutation of the code it guards.
- `skills-pack-knowledge.test.ts` moves the error-handling skill's sha256 and gains two probe anchors for the new sentence.
- `story-41-8-doc-claims.test.ts` pins the section title, its place above Story 41.7's, the bootstrap move as history literals, the
  counts that do not move and the changeset's bump map.
- The live gate sends `GET /global` with no `global` parameter and `POST /classmethod` of `%SYSTEM.Status:GetErrorText` with no
  argument and of `ExecuteMCPv2.Coverage.Job:SafeText` with one recorded text. Each answer carries exactly one prefix in the request's
  language, the status is read in that language, and `SafeText` returns the recorded text unchanged. It was shown red against the
  pre-41.8 prefix loop, against a one-argument call that reads in a fixed language, and against `SafeText`'s pre-41.8 tail, which the
  OS class does not see. The guard test shows that an unarmed run sends no request.
- `BaseTest:TestAllSixteenHandlersExtendBase`, which pinned 16 REST handlers while the tree holds 19, is now
  `TestEveryRestHandlerExtendsBase`. It derives the handlers from the compiled classes, asserts that each extends `ExecuteMCPv2.REST.Base`
  and that they equal the 19 the source tree holds, and `BaseTest` passes 7 of 7 again.

### Known limits

- `StripErrorPrefix` reads a shape, so a helper input that starts with a short word, ` #`, digits and `: ` is stripped whatever its
  origin (`Order #12: shipped` at the very start of raw text). `SanitizeError` never passes such text first, because every IRIS
  rendering begins with its own prefix or with `Unknown status code`; a look-alike inside the message is kept.
- A message table this instance lacks keeps its prefix when its word is longer than 16 characters or holds punctuation, whitespace or
  a digit.
- `CleanStatusText` still normalizes only the Arabic word, so diagram text read in another message language keeps the word it was
  rendered with.
- The message tables are system-wide (`GetLanguages(..., "s")`), so a second namespace renders the same languages.
- The `IRIS_ACCEPT_LANGUAGE` text in `README.md` and `tool_support.md` still says that IRIS picks a message table per worker process
  independent of the header and that the existing prefix-stripping is unaffected. This story changes no README or `tool_support.md`
  text, so that correction is left for a later docs story.
- The OS class passes the language as an argument, so it cannot run a request under a non-English session language. The
  one-argument call under a request language is checked only by the opt-in live gate, which a plain test run skips.

## [Pre-release — 2026-10-19] — Story 41.7: Skills pack docs and capstone

No tool, action, governance key, preset roster, prompt, refusal code, route or bootstrapped class is added or changed, and the
installer's write path, plan, manifest, routes and `PACK_TARGETS` rows are untouched. The suite stays at 110 package tools and 115
advertised, the 12 prompts are byte-identical on the wire (16 hashes), the frozen governance baseline stays at hash `1e62c5ad5bf7`
(141 keys), `BOOTSTRAP_VERSION` stays at `5296a1c836f4`, `gen:skills` stays at 13 generated files, the pack at 23 files and 40 agent
files, `validate:prompts` at 52 sources, and `check:provenance` at 12 distributions. One count moved, taken from the file: the pack
catalog (`packages/client-config/skills-pack/README.md`) goes from 11859 bytes to 12210 bytes (49 lines either way), sha256 from
`00004f56ab19...` to `e4e2e800833850...`.

### Added

- **`### The skills pack` in the root README**, inside the prompts and skills chapter: what the pack holds (18 Agent Skills, 6
  knowledge skills and the 12 workflow skills, and 1 always-on rule), the four installer routes as a table, the preview-then-install
  commands, what the installer writes and records, the presets paragraph, and five known limits. The commands use the built bin
  (`node packages/client-config/dist/cli/clients-cli.js skills ...`) until the package is published.
- **A generated `Skills pack targets` table** in the `@iris-mcp/client-config` README: one row per `PACK_TARGETS` row (17), in order,
  with the `--client` id, the folder the skills go to, the folder or marked block that holds the always-on rule, why, and the
  documentation sources. `scripts/render-certification-table.mjs` renders it between `PACK-TARGETS-TABLE` markers, refuses a roster
  that is not 17 unique rows, a route that has no entry, a missing refusal reason or a source that is not `https://` (exit 2), and
  `--check` fails when a hand edit or a `PACK_TARGETS` change leaves the README out of sync. The README also gains example
  `skills install` and `skills uninstall` commands.
- **The Epic 41 capstone gate**, `epic41-capstone-gate.test.ts`, in client-config's default suite: for each of the 17 `PACK_TARGETS`
  ids it drives the built `iris-mcp-clients` bin in a fresh process with a temp home and project, seeded with foreign content in 16
  different byte shapes. A routed client is installed, re-installed with aged mtimes and uninstalled, with the tree diff, the bytes
  against the pack, the installed frontmatter and the foreign bytes checked at each step; Claude Desktop's install and uninstall are
  each refused with exit 2 and change nothing. Twelve of the clients on the `agents` route run end to end for the first time.
- **`story-41-7-doc-claims.test.ts`, `skills-docs.test.ts` and `story-41-7-turbo-test-graph.test.ts`**, which check each documented
  claim against its source (see Tests).

### Changed

- **`skills/README.md`** is a generated pointer to the skills pack catalog and the installer, with no skill table and no `cp -r`
  instructions, so the catalog is the only list of skills. It is still the 13th `gen:skills` file.
- **The skills pack catalog and the root README say that the tool presets are not nested** (DW-624): `developer` is not `core` plus
  more tools, and it hides some tools that `core` shows, so a skill runs under its own preset and under `full`, but not necessarily
  under the other one. The example is `provision-project-environment`, which declares `core` and uses `iris_user_manage`, which the
  admin server's `developer` preset hides. The root README's workflow-skills bullet no longer calls the preset "the tool preset
  under which every tool it names is visible".
- **The retirement sentence** (root README and the dev package README), the four server READMEs' `Also installable as Agent Skills`
  line and `tool_support.md` point at the installer and `#the-skills-pack`. The sentence names where the installer puts the rule:
  `.claude/rules/` for Claude Code, `.cursor/rules/` for Cursor, a marked block in `GEMINI.md` for Gemini CLI and in `AGENTS.md` for
  every other client.
- **Turbo never caches a `test` task, and orders `@iris-mcp/all`'s tests after client-config's build** (DW-611). The suites read
  repository files that no input list fully names, so a cached green could outlive a change to what the tests read. The ordering is a
  turbo `pkg#task` edge, not a package dependency.
- **`check:provenance` fails closed on a stale client-config dist** (DW-611): when the repository holds client-config's `src/` and a
  file there is newer than `dist/`, the installer probe reports `[distribution] installer` instead of describing an installer that no
  longer exists. A root without those sources is checked as before.
- **The client-config README's installer section lists the installer's known limits**, so the root README's "full list" link is
  true: the `claude-code` route installs both the skills and the rule, `--project ~` is not refused, only the project directory is
  checked for a `CLAUDE.md`, an edit inside the installer's block is replaced, one client's install never updates another client's
  files, the duplicate-read notes are fixed text, and skills-pack backups are never pruned (`doctor` and `restore` ignore them).
- **The root README's manager section names `iris-mcp-clients skills install`** as the command that installs the skills pack (it
  read as if `apply` did), and the four links to the read-only mode section in the root and dev READMEs use the heading's real
  anchor, `#read-only-mode--point-it-at-production-with-one-environment-variable`.

### Tests

- `epic41-capstone-gate.test.ts` has 17 legs (one per `PACK_TARGETS` row) and a completeness row. Each leg's oracles come from
  client-config's `src/`, the pack on disk and the pack generator's own frontmatter reader, so an edit made only in the compiled
  `dist/` turns a leg red.
- `story-41-7-doc-claims.test.ts` pins the root README section against the pack tree, the route table, the bin's `Usage:` and
  `--help` text and refusals, `MANIFEST_PATH`, `LINK_DETAILS` and the admin preset rosters; it runs every documented command with
  `--dry-run` against a temp project. `skills-docs.test.ts` does the same for the client-config README commands and the table's
  rows and anchors, and `certification-process.test.ts` proves the new generated section red on its real `--check` path.
- `story-41-7-turbo-test-graph.test.ts` reads turbo's own dry run of a copy of the manifests: the `@iris-mcp/all#test` edge on
  client-config's build, and no cacheable `test` task. `story-41-6-qa-installer-provenance-cli.test.ts` gains the stale-`src/` row
  and its control.
- The 41.2 retirement sentence, the `skills/README.md` pin, the catalog golden and the workflow-skills row check moved with the
  documents they pin.
- `skills-docs.test.ts` checks each known limit of the client-config README on the built bin, beside a control run.
- `qa-41-7-capstone-safety.test.ts` drives the built bin for each of the 16 routed clients and checks what the capstone does not: the
  backups an install and an uninstall take, byte for byte, a home that holds only backups, and the plain `lf`, `crlf` and `bom+lf`
  hosts on the block routes. `qa-41-7-generated-table-gate.test.ts` runs the table's `--check` only on a fresh dist and checks the
  committed table's cells the way GFM splits them. `qa-41-7-doc-links.test.ts` resolves every relative link and anchor of the nine
  documents this story changed.

### Known limits

- The one-time live check that Claude Code loads the installed rule before a `.cls` write (AC 41.7.3) runs once, at the story's
  smoke step, against the CLI version and model recorded in the spec; it is not part of the default suite.
- The per-client table reflects each client's documentation as read on 2026-10-19.
- The root README commands use the built bin until the package is published to npm.

## [Pre-release — 2026-10-19] — Story 41.6: Skills and rules installer

`iris-mcp-clients skills install|uninstall` is a CLI of `@iris-mcp/client-config`, not an MCP tool, so no tool, action, governance
key, preset row, refusal code, environment variable or route is added or changed. The suite stays at 110 package tools and 115
advertised, the 12 prompts are byte-identical on the wire, `BOOTSTRAP_VERSION` stays at `5296a1c836f4` because no bootstrapped
class changed, the frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys), and `gen:skills` stays at 13 generated
files. Three counts moved, each taken from tool output: the pack grows from 22 to 23 files (the Cursor form of the rule), the agent
content files from 39 to 40 (`validate:prompts` now checks 52 sources, up from 51), and `check:provenance` counts 12
distributions, up from 8: the 8 npm packages plus `installer:claude-code`, `installer:cursor`, `installer:gemini` and
`installer:agents`.

### Added

- **The installer.** `iris-mcp-clients skills install|uninstall --client <id> [--project <dir>] [--dry-run] [--yes]
  [--include-modified] [--json]` installs, updates or removes the skills pack and its always-on rule in one project, at project
  scope only. Each client takes one of four routes: `claude-code` (`.claude/skills/` and `.claude/rules/`), `cursor`
  (`.agents/skills/` and `.cursor/rules/<name>.mdc`), `gemini` (`.agents/skills/` and a block in `GEMINI.md`) and `agents`
  (`.agents/skills/` and a block in `AGENTS.md`). Claude Desktop has no route and is refused with exit 2. The CLI previews a
  file-level plan first and writes only after `--yes` or a TTY confirmation; a non-TTY run without `--yes` writes nothing and
  exits 2, as `apply` does, and `--dry-run` writes nothing.
- **A disposition table of 17 clients.** `PACK_TARGETS` has one row per adapter, per disposition and the generic `agents` row, each
  with its route, a reason, its documentation sources (checked on 2026-10-19) and the notes the CLI prints. VS Code / Copilot takes
  the `AGENTS.md` block, because an `applyTo:` instructions file attaches only to files the agent creates or modifies.
- **Ownership by record.** The installer keeps `.iris-mcp/skills-pack.json` in the project: the files it installed with their
  sha256 and the clients that need them, the blocks it owns, and the directories it created. A file at an owned path that it did
  not install is a conflict and refuses the whole run; a file byte-identical to the pack is adopted; a file you changed since is
  kept unless `--include-modified`, which backs it up first. An update removes owned paths that left the pack, and an uninstall
  removes a shared path only when no client still needs it. A manifest that is invalid, or that names a path outside the
  installer's own locations, is refused, so a hand-edited record can never direct a delete elsewhere. A symbolic link at or
  above any path the installer reads or writes, dangling or not, or a hard link at one, is a conflict that names the link and
  refuses the whole run (the manifest is never read through a link either), so nothing is written or deleted through a link,
  outside the project or into a file such as `CLAUDE.md`. A link that appears between the preview and the run is refused too.
- **Byte-exact writes.** Pack files are copied as bytes, and a user's `AGENTS.md` or `GEMINI.md` is read and written as bytes. The
  block between `<!-- IRIS-MCP-RULE:<name>:BEGIN -->` and `<!-- IRIS-MCP-RULE:<name>:END -->` is replaced whole and every other
  byte is kept, a BOM at byte 0, CRLF, invalid UTF-8, comments and other tools' blocks included. A last line without a line ending
  gets one in the file's own style before the block, and an uninstall removes it again. Own markers that are missing, repeated or out
  of order are reported with their line numbers and nothing is written (DW-616).
- **The write protocol.** Every run re-reads each planned path and refuses if one changed since the preview, creates directories,
  backs up and writes each file and reads it back, backs up and deletes removed files, removes the empty directories it created,
  and writes the manifest last. On a failure everything done is undone in reverse. Backups go under
  `~/.iris-mcp/client-manager/backups/skills-pack/<project>/`.
- **The notice beside adapted content.** `IRIS-MCP-THIRD-PARTY-NOTICES.md` is written in the directory of every installed file
  that carries adapted content, byte-equal to the pack notice. A rule form that carries adapted content is refused, because no safe
  place for the notice exists beside a rule a client loads on its own.
- **A Cursor form of the rule.** `pnpm gen:pack` renders `rules/cursor/<name>.mdc` from each rule source: the frontmatter
  `alwaysApply: true`, a blank line, then the source bytes. Cursor ignores a plain `.md` in `.cursor/rules`.
- **Installer payloads in `check:provenance`.** One distribution per route is computed by the built installer through a child-process
  probe, and each installed file that carries adapted content needs the canonical notice in its own directory. A client-config that
  is not built is reported as a `[distribution] installer` problem, never skipped.

### Changed

- **The pack README catalog** names the Cursor form of the rule and lists it in its Layout. Its size is 11859 bytes, 49 lines.
- **`iris-mcp-clients` help and dispatch.** `--help` gains the `skills` command, the `--project`, `--dry-run` and `--include-modified`
  options and a line on the backups; the `--yes` line reads `apply, skills`. The valid-commands message ends `, doctor, skills.` The
  messages of the existing commands are unchanged, and the confirmation gate of `apply` is now one helper shared with `skills`.
- **The 41.2 consumer test** runs every row against the installer's real `locateRuleBlock`, `withRuleBlock` and `withoutRuleBlock`
  from the built client-config dist, and fails loudly when that dist is stale. Its test-local reader is gone.
- **`stamp`** (the backup timestamp of the MCP-entry writer) is exported from `write.ts`, so both writers share one format.

### Tests

- `pack-targets.test.ts` pins the 17 rows against the adapter and disposition data, the four routes, the notes, and the copies of
  the pack generator's constants; it scans the installer modules for forbidden imports and process reads.
- `rule-block.test.ts` and `pack-plan.test.ts` cover the reader and the planner with byte oracles over non-canonical hosts (CRLF,
  BOM, no final newline, invalid UTF-8, comments, look-alike and foreign markers), ambiguous markers, adopt, keep, conflict, update,
  shared paths and the manifest refusals. `pack-apply.test.ts` runs real temp directories through a jailed file system: byte-exact
  copies, idempotence by an fs spy, backups, rollback on an injected write failure at several points, the changed-since-preview
  refusal, and the never-boundary jail with `stateDir` unset. `pack-apply-verify.test.ts` pins the read-back after each write, the
  whole-block and outside-bytes checks on a host, and a rollback that cannot finish.
- `skills-cli.test.ts` drives every usage error, the gate, `--json` and the notes in process; `skills-cli-process.test.ts` drives
  the built bin in a temp project with a temp home and requires the real repository root's rule, skill and instruction paths to be
  unchanged.
- `story-41-6-qa-installer-provenance.test.ts` proves the beside rule red through an injected payload, and the probe failure
  fail-closed. The pins that moved are updated from tool output.
- `pack-links.test.ts` pins the link refusal in the plan, at prepare time and at execute time, and `pack-rule-change.test.ts`
  pins a pack update that renames the rule on every route, the uninstall giving back the host's original bytes. The QA suites
  drive the built bin through links, host fixtures, the manifest allow-list and real rollbacks, and every built-bin suite fails
  loudly when `dist/` is older than `src/`.

### Known limits

- Project scope only: a user-scope install is refused, because it would load the rule in every session of every project.
- The Claude Code route installs the skills even when the Claude Code plugin is present; plugin detection arrives with the plugin.
- The notes about a client that reads a skill or the rule twice are static text; the installer does not deduplicate.
- Only the project directory is checked for a `CLAUDE.md`; a `CLAUDE.md` in a parent directory is not seen.
- A project that keeps `.claude/`, `.agents/`, `.cursor/rules/`, `.iris-mcp/`, `AGENTS.md` or `GEMINI.md` as a symbolic link, or
  `AGENTS.md` or `GEMINI.md` as a hard link, is refused; replace the link or install by hand.
- `--project` is not compared with your home directory: `--project ~` (or running from `~`) installs the rule where every
  project's session loads it.
- Skills-pack backups are never pruned, `doctor` does not list them and `restore` does not read them (copy a backup back by
  hand). Every file an update or an uninstall replaces or removes is backed up, including files that still match the pack.
- Git's line-ending conversion (`core.autocrlf`) changes the bytes of committed installed files in a checkout, and the
  installer then keeps them as files you changed; mark the installed paths `-text` in `.gitattributes` to avoid it.
- An edit inside the installer's own block is replaced on the next install.
- Installing for one client never updates another client's non-shared files.

## [Pre-release — 2026-10-19] — Story 41.5: Workflow skills refresh

No tool, action, governance key, preset row, refusal code, environment variable or route is added or changed, so no tool count
moves (the suite stays at 110 package tools, 115 advertised). The 12 prompts stay byte-identical on the wire: the name, title,
description, arguments and rendered text of each, pinned over stdio against the bytes captured before this story. `gen:skills`
stays at 13 generated files and the pack at 22 files. `BOOTSTRAP_VERSION` stays at `5296a1c836f4` because no bootstrapped class
changed, and the frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys).

### Added

- **A skill-only field on a prompt.** `PromptDefinition` (a `@iris-mcp/shared` export) gains an optional
  `skill: { description, preset }`, typed `PromptSkillDefinition`, and all 12 prompts set it. Only `gen:skills` and
  `validate:prompts` read it: `registerPrompt` still passes the SDK only the title, the description and the argument schema, so
  neither the skill description nor the preset reaches `prompts/list` or `prompts/get`.
- **Descriptions an agent can choose a skill by.** Each of the 12 generated workflow skills now carries its own description, which
  names what the skill covers and then says `Use when` and the situations that call for it, where it used to copy the prompt's
  description of what the prompt does. Each is printable ASCII, at most 1,024 characters, and names no tool.
- **The tool preset a skill needs.** Each generated skill carries a `metadata` map with `iris-tools-preset`: the first of `core`,
  `developer` and `full` under which every tool the skill names is visible on the server that owns it. A skill or rule that names no
  tool declares none. The skill's frontmatter comment is now one line, `# DO NOT EDIT: generated from the MCP prompt of the same
  name.`, with no repository path in it.
- **The frontmatter grammar accepts that map.** `readSkillFrontmatter` (in `scripts/lib/skills-pack.mjs`) reads an optional
  `metadata:` map of two-space `key: value` lines whose only key is `iris-tools-preset`, with a value of `core`, `developer` or
  `full`. An unknown key, a repeated key, an empty map, `metadata: x` and a tab or four-space indent are each refused under the
  `skill-frontmatter` rule of `pnpm check:provenance`.
- **The pack README is a catalog.** `pnpm gen:pack` lists the six knowledge skills, the twelve workflow skills and the one always-on
  rule, in that order and each sorted by name, with each skill's description and declared preset and the rule's first heading.
- **Two checks in `pnpm validate:prompts`.** A tool-preset check refuses a skill that names a tool without declaring a preset, one
  whose preset hides a tool it names, and one that declares a wider preset than it needs, and a no-internal-references check refuses
  nine classes: an internal rule number, a bare `#` and digits that is not an IRIS error code, a planning or deferred-work id, a
  story number, a repository path, an absolute path, a repository file, repository tooling and a snapshot folder, in any prompt (its
  argument names and descriptions and its skill description included) and any agent content file. The only exemption is the exact
  adaptation header, as the first body line of a file that a row of the notice's provenance table names (DW-623). Success prints a
  second line with the counts.

### Changed

- **`validate:prompts` output.** The first success line is unchanged. A failure now also prints, under their own headers, the
  `[skill-field]`, `[preset]` and `[internal-reference]` lines, and its closing guidance names the prompt's `skill` field and the
  `metadata` declaration. The unknown-field message of the frontmatter rule now reads `only name, description and metadata are allowed`.
  The tool-name check now also reads each prompt argument's name and description, which `prompts/list` serves: three of them name a
  tool, so renaming that tool now fails the check. The counts of both success lines are unchanged.
- **`skills/README.md`** (still the 13th generated file) gains each skill's description and a `Tool preset` column, and points at the
  prompt sources and the catalog. The root `README.md` sentence on installable skills and `skills-pack-src/README.md` describe the
  new frontmatter, the preset declaration, the catalog and the checks.
- **One shared header exemption.** `withoutAdaptationHeader` in `scripts/lib/provenance-core.mjs` replaces the private helper of
  `skills-pack-knowledge.test.ts`, whose controls are unchanged.

### Tests

- `story-41-2-qa-prompts-stdio-wire.test.ts` pins every `prompts/list` and `prompts/get` of the four prompt servers to the sha256
  captured before this story, and requires every entry the SDK client lists to keep its own description and to hold neither a skill
  description nor the preset key. The SDK's parse drops a key it does not know, so the raw JSON-RPC frame rows of
  `story-41-5-qa-dist-consumer.test.ts` are the ones that require every listed entry to hold exactly its four keys.
  `prompts.test.ts` (shared) checks the same in memory.
- The `story-41-5-qa-*` files read the built packages as consumers do: a fresh Node process imports each prompt module, the raw
  frames of each server are read without the SDK, each of the five servers is started under each `IRIS_TOOLS_PRESET` so that
  `tools/list` is the oracle for every declared preset, `gen:skills` is refused on stale and up-to-date scratch trees, and every
  `SKILL.md` frontmatter is parsed by the `yaml` package.
- `skills-generated-frontmatter.test.ts` carries a typed oracle of each skill's description, preset and sha256, and checks each
  against the prompt's `skill` field in the built dist. `skills-pack.test.ts` pins the catalog on fixture roots and pins the committed
  README by its sha256, size and line count.
- `validate-prompts.test.ts` covers the nine classes, the preset units (too narrow, wider than needed, undeclared, an unknown token,
  two servers) and the DW-623 controls. `validate-prompts-pack-checks.test.ts` (new) proves each check red through the real
  `validate:prompts` process in scratch copies of the tree, and green once repaired.
- The 41.1 and 41.3 tests that pinned "it checks tool names only" now pin the opposite: a real tool in a skill without a declaration
  is a `[preset]` problem, and a rule number, a DW or AD id and a repository path are `[internal-reference]` problems. The live gates
  that compared a skill's description with the listed one compare it with the prompt's `skill.description` instead, and still skip
  unless armed.

### Known limits

- No installer places the skills until Story 41.6, and the root README's pack section arrives in Story 41.7.
- A prompt's own `skill.preset` is checked through the file generated from it: `gen:skills --check` reports a skill that was not
  regenerated, and `validate:prompts` checks the generated file's declaration against the tools it names.
- The presets are not nested, so a skill's declared preset says nothing about the presets after it: `provision-project-environment`
  declares `core` and names `iris_user_manage`, which the admin server's `developer` preset hides.
- The internal-reference classes, as of 2026-10-19. Beyond the spellings each class names (for example `AC 41.5.1`, `Stories 41.2`,
  `story-41-5`, `./scripts/`, `.yml` and `validate:prompts` are caught), these pass the check:
  - planning words with no class: `Rule 16` with no `#` (the rules of a routing rule set are numbered in legitimate text),
    `decision 15`, `wave 7`, a bare `41.5`, `S41.5`, a story key such as `41-5-workflow-skills-refresh`, `spec-41-5`, and
    tracker ids such as `GH-123`, `PR 45`, `issue 12` and `JIRA-123`;
  - tools and files with no class: `gen-skills`, `gen-pack`, `npm run build`, `yarn`, `eslint`, `changeset`, `tsconfig`,
    `CHANGELOG`, `README`, `.gitignore`, `node_modules` with no `/` after it, and names ending `.js`, `.cjs`, `.sh` or `.cls`;
  - paths and environment: `~/git/...`, Windows paths such as `C:\git\...`, `c:/git/.../src/...` or `file:///C:/...` (a user's
    own path takes the same form), `ExecuteMCPv2/REST/Dispatch`, `ExecuteMCPv2.Temp.Probe`, `IRIS_REQUIRE_LIVE`, `BOOTSTRAP_VERSION`,
    a commit hash, `IRIS 2026.2 Build 221U` and the repository's name;
  - process words: the architecture spine, ledger, retrospective, burn-down, BMAD, Project Lead, orchestrator, project rules,
    golden, oracle and mutation.

  Deliberately not flagged: `npm`, `npx`, `ExecuteMCPv2`, a namespace such as `HSCUSTOM` and `localhost:52773`. Flagged although
  a user's own project can hold the same name: a path under a top-level name of this repository (`src/`, `docs/`, `.claude/`), the
  files `AGENTS.md`, `CLAUDE.md`, `.mcp.json` and `package.json`, and any local entry of the checkout's root, such as an untracked
  `node_modules/`.

## [Pre-release — 2026-10-19] — Story 41.4: Platform knowledge skills

No tool, action, governance key, preset row, refusal code, environment variable or route is added or changed, so no tool count
moves (the suite stays at 110 package tools, 115 advertised). The prompts stay at 12, `gen:skills` stays at 13 generated files,
`BOOTSTRAP_VERSION` stays at `5296a1c836f4` because no bootstrapped class changed, and the frozen governance baseline stays at
hash `1e62c5ad5bf7` (141 keys). The pack goes from 19 to 22 files, and holds six knowledge skills.

### Added

- **Three platform knowledge skills**, each one hand-authored `SKILL.md` under `skills-pack-src/knowledge/<name>/` that `pnpm gen:pack`
  copies unchanged into the pack. Every claim in them was run on InterSystems IRIS 2026.2 (Build 221U), by compiling and running
  the code or by reading the IRIS class source of the same build, and every code block was compiled as written (the
  interoperability host under another class name). They name no `iris_*` tool, so they declare no preset.
  - `iris-mcp-objectscript-sql`: running SQL from ObjectScript with embedded SQL and `%SQL.Statement` (the SQL table name of a
    class, `SQLCODE` 0, 100 and negative values, what `INTO` variables hold when no row is found, errors that appear only when a
    statement runs or a row is fetched, `NULL` against the empty string, and what `%OpenId` and `%DeleteId` return for a missing
    ID). This skill is adapted from the upstream `objectscript-sql-patterns` skill, and it carries the adaptation header.
  - `iris-mcp-system-classes`: the `Config`, `SYS` and `Security` system classes (when one answer needs two of them, class queries
    with fewer columns than the class, deprecated properties that read empty, switching to `%SYS` and back safely, and counters of
    one process against the whole instance).
  - `iris-mcp-interoperability`: business service, process and operation classes and their method signatures, `Ens.Request` and
    `Ens.Response` messages, adapters, settings and message maps, synchronous and asynchronous sends, and why the production class
    XData, not the configuration tables, defines a production.
- **The first provenance row** of `IRIS-MCP-THIRD-PARTY-NOTICES.md`, for `iris-mcp-objectscript-sql`, citing
  `skills/skills/objectscript-sql-patterns/SKILL.md` at upstream commit `b6205bb`. `pnpm check:provenance` now reads one row,
  and checks that the pack file it names exists and carries the adaptation header.

### Changed

- **The notice gains its row** (the MIT block and the rest of the notice are unchanged), and the pack's copy of the notice with it.
- **`skills-pack-knowledge.test.ts` exempts one line.** The adaptation header names the upstream project and the notice file and
  holds the copyright sign, so the ASCII, wording, tool-name and rule-copy checks skip exactly that line, only when it is the first
  non-blank line after the frontmatter and only for a skill that the test's table marks as adapted. A header anywhere else, a header in
  another skill, and a header with `(c)` for the copyright sign are still flagged.
- The notice test now requires the notice to hold exactly the rows of the adapted skills, and the test that lists the knowledge
  directories requires six, within the pack's 6 to 10.

### Tests

- `skills-pack-knowledge.test.ts` covers the six skills (the three new oracles, 95 new probe anchors, 170 in all) and the header
  exception, with a negative control for each side of it.
- `story-41-4-qa-first-row-process.test.ts` (new) runs the real `check:provenance` process, with the real npm packer and
  `gen-pack.mjs`, on scratch copies of the real tree, and damages the real adapted skill, its row or its header one way at a time.
- `story-41-3-qa-knowledge-gate-process.test.ts` runs the committed knowledge test in a child process against all six skills, with
  offender rows for the header exception: a second copy of the header, a credit-like line, the header with `(c)`, and the header
  in a skill that is not adapted.
- The in-memory fixtures of `skills-pack-frontmatter.test.ts` and `pack-provenance.test.ts` that feed `checkProvenance` the real
  notice now also carry the committed pack files its rows name, so the real row adds no problem. The count pins of the 41.1 and
  41.3 tests move with the new files: 22 pack files, 51 validator sources, 39 agent files, and one provenance row.

### Known limits

- No installer places the skills until Story 41.6, and no catalog lists them until Story 41.5. The skills name no tool.

## [Pre-release — 2026-10-19] — Story 41.3: Core knowledge skills

No tool, action, governance key, preset row, refusal code, environment variable or route is added or changed, so no tool count
moves (the suite stays at 110 package tools, 115 advertised). The prompts stay at 12, `gen:skills` stays at 13 generated files,
`BOOTSTRAP_VERSION` stays at `5296a1c836f4` because no bootstrapped class changed, and the frozen governance baseline stays at
hash `1e62c5ad5bf7` (141 keys). The pack goes from 16 to 19 files.

### Added

- **Three core knowledge skills**, each one hand-authored `SKILL.md` under `skills-pack-src/knowledge/<name>/` that `pnpm gen:pack`
  copies unchanged into the pack. Every claim in them was run on InterSystems IRIS 2026.2 (Build 221U), and every code block was
  compiled unchanged (the `Process` example inside a class that also defines the `Validate` and `Count` methods it calls). They
  name no `iris_*` tool, so they declare no preset, and nothing in them is adapted from another project,
  so the notice still has no provenance row.
  - `iris-mcp-objectscript-gotchas`: language traps that compile or run differently from what the code suggests (macros and
    `Include`, extra arguments, JSON `null` against a missing key, object references in `$List`, numeric-looking subscripts,
    `New $NAMESPACE` and `Catch`, missing `Ens.*` classes, `Open` timeouts).
  - `iris-mcp-objectscript-error-handling`: `%Status` values and exceptions (testing, combining and reading a status,
    `ThrowOnError`, `ThrowStatus`, `AsStatus`, the `Try` and `Catch` method shape, reading error text without its translated
    `ERROR #N` prefix).
  - `iris-mcp-objectscript-unit-tests`: writing and running `%UnitTest` tests (the `TestCase` shape and its hooks, which
    methods run and in what order, the common `Assert` macros, skipping, failed setup, `%UnitTest.Manager.RunTest` and its
    totals).
- **The `skill-frontmatter` rule of `pnpm check:provenance`.** Every `skills/<name>/SKILL.md` it enumerates (a workflow skill, a
  knowledge source and its pack copy) must open with frontmatter on its first line that holds only `name` and `description`.
  `name` equals the directory and is lower-case letters and digits in hyphen-joined groups, at most 64 characters, without
  `claude` or `anthropic`. `description` is at most 1,024 characters, with no XML tag. Before this rule, an adaptation header
  placed above the frontmatter passed `check:provenance` while the skill lost its name and description in every client.

### Changed

- **A pack `SKILL.md` whose first bytes are a byte-order mark is now refused by `pnpm check:provenance`.** A client may not read the
  opening `---` as the file's first line, so the skill could lose its name and description. `pnpm gen:pack` still copies any
  bytes unchanged; only the check refuses.

### Tests

- `skills-pack-frontmatter.test.ts` pins the reader on every good, bad and not-a-skill row, the rule through `checkProvenance`, the
  real `check-provenance` CLI in a scratch copy (a header above the frontmatter, a header after it, a missing description, a BOM,
  a name that is not the directory), and that every committed pack skill passes.
- `skills-pack-knowledge.test.ts` pins the three skills: their exact name and description, one file per directory, a pack copy
  equal to the source, ASCII, size, no tool name, no internal reference, no bullet copied from the always-on rule, and one anchor
  per probed claim. `agent-text-hygiene.ts` holds the wording list and the word counter that this file shares with the rule's tests.
- `story-41-3-qa-frontmatter-process.test.ts` (QA) runs the real `check-provenance` CLI in a scratch copy with one frontmatter
  defect at a time, each red with exactly `skill-frontmatter` for the source and the pack copy and green once repaired, plus the
  accepted forms. `story-41-3-qa-knowledge-gate-process.test.ts` (QA) runs `validate:prompts` on the three real skills, and the
  committed knowledge test in a child process against a scratch copy with one offending line added to one skill.

### Known limits

- No installer places the skills until Story 41.6, and no catalog lists them until Story 41.5. The skills name no tool, and the
  platform skills come in Story 41.4.

## [Pre-release — 2026-10-19] — Story 41.2: Always-on ObjectScript pre-write rule

No tool, action, governance key, preset row, refusal code, environment variable or route is added or changed, so no tool count
moves (the suite stays at 110 package tools, 115 advertised; the Development server at 32 package tools, 33 advertised). The
prompt pack goes from 13 prompts to 12 (the Development server from 5 to 4) and the generated skills from 13 to 12. The `core`
preset sizes and the `developer` presets are unchanged, the refusal-code catalog stays at 10 codes, and the frozen governance
baseline stays at hash `1e62c5ad5bf7` (141 keys). The tools-list snapshot does not move. `BOOTSTRAP_VERSION` stays at
`5296a1c836f4`, because no bootstrapped class changed.

### Added

- **The always-on rule `iris-mcp-objectscript-pre-write`.** One hand-authored source, `skills-pack-src/rules/iris-mcp-objectscript-pre-write.md`:
  a 16-bullet ObjectScript pre-write checklist of at most 300 words, with no frontmatter (so no `paths:`) and no tool name. An
  unscoped rule loads at the start of every session of a project that installs it, so the checklist is in context before the
  first write; the prompt it replaces reached the model only when a user invoked it. Every claim in the rule was probed on
  InterSystems IRIS 2026.2 (Build 221U), which corrected several claims of the old checklist.
- **Two pack forms, rendered by `pnpm gen:pack`.** `rules/claude-code/<name>.md` holds the source bytes, as the Claude Code rule.
  `rules/agents-md/<name>.md` holds the same bytes between the marker lines `<!-- IRIS-MCP-RULE:<name>:BEGIN -->` and
  `<!-- IRIS-MCP-RULE:<name>:END -->`, as the `AGENTS.md` section. The markers are whole lines for an installer to match
  exactly; when the source lacks a final LF, one is added so the END line stays whole. The pack goes from 15 to 16 files, and
  a second `gen:pack` run changes nothing.
- **Build refusals.** `pnpm gen:pack` and `gen:pack:check` exit 1, naming the entry and writing nothing, when `skills-pack-src/rules/`
  holds anything but flat `<name>.md` files (a subdirectory, a non-Markdown file, a name outside lower-case letters, digits
  and single hyphens), when a rule source opens with frontmatter, or when a line of a rule source starts with
  `<!-- IRIS-MCP-RULE:`, so each `AGENTS.md` section holds only its own two marker lines.

### Removed

- **The `objectscript-review` prompt and its generated skill, retired in Story 41.2 (an AD-15 sanctioned retirement; wave-7 decision #4).** The
  Development server no longer lists or serves it: `prompts/get` for it answers InvalidParams (-32602). `skills/objectscript-review/`,
  its `skills/README.md` row and its pack copy are gone. The reason: the rule above is the one copy of the checklist, and it is
  in context before a write instead of waiting for a slash command. Clients that read only MCP prompts lose the slash command;
  clients that read `AGENTS.md` get the rule always on. Nothing was published, so no release loses it. The other 12 prompts keep
  their names, titles, arguments and bodies. Rebuild the Development package from a clean `dist/` (`tsc` never deletes a
  stale `dist/prompts/objectscriptReview.js`).

### Tests

- `skills-pack-rule.test.ts` pins both committed forms against the source, the rule's size, the absence of internal references
  and tool names, one probe anchor per bullet, the section form on byte variants (CRLF, BOM, no final LF, non-ASCII and
  invalid UTF-8, comments), and the frontmatter and unknown-entry refusals through `assemblePack` and the real `gen:pack` CLI.
  Its negative controls show the size, internal-reference and tool-name checks can fail.
- The prompt, skill and doc-claim pins move to the new counts: 12 prompts, 12 workflow skills, 13 `gen:skills` files, 16 pack
  files, and `validate:prompts` reporting 39 sources (12 prompts and 27 content files: 12 workflow, 14 pack, none
  knowledge, 1 rule). The `objectscript-review` word cap and marker checks moved from `prompt-safety-invariants.test.ts` to
  the rule test.
- `story-41-2-doc-claims.test.ts` pins this section, the changeset's bump map, the retirement sentence in the root and
  Development READMEs, the retirement note in `tool_support.md`, and a sweep that finds the retired prompt's name nowhere
  else outside the tests.
- A real SDK `Client` case with a fixture prompt that declares no arguments keeps the omitted-`arguments` render covered,
  now that no shipped prompt declares none.
- `story-41-2-qa-prompts-stdio-wire.test.ts` drives the five built servers over real stdio (dev's four prompts, the
  retired name refused, the other servers' prompts unchanged, dev's npm tarball). `story-41-2-qa-agents-md-consumer.test.ts`
  reads the `agents-md` form by exact marker lines in varied `AGENTS.md` files and pins the marker-line refusal.
  `story-41-2-qa-rule-text-hygiene.test.ts` scans the rule and both forms for internal wording beyond the rule test's list.

### Known limits

- No installer places the forms yet: Story 41.6 copies `rules/claude-code/` into `.claude/rules/` and inserts
  `rules/agents-md/` into `AGENTS.md` by its marker lines.
- The live check of the rule loading at session start covers the Claude Code form only.

## [Pre-release — 2026-10-19] — Story 41.1: Pack layout, licensing and provenance

No tool, action, governance key, preset row, prompt, refusal code, environment variable or route is added, so no count moves
(the suite stays at 110 package tools, 115 advertised; the Development server at 32 package tools, 33 advertised). The prompt
pack stays at 13 prompts and 13 generated skills, the `core` preset sizes and the `developer` presets are unchanged, the
refusal-code catalog stays at 10 codes, and the frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys). The
tools-list snapshot does not move. `BOOTSTRAP_VERSION` stays at `5296a1c836f4`, because no bootstrapped class changed. The
generated `skills/` output is byte-identical, and `pnpm gen:skills:check` still passes.

### Added

- **The skills pack, `packages/client-config/skills-pack/`.** One committed, generated, DO-NOT-EDIT directory in the standard
  plugin layout: `skills/<name>/SKILL.md` for every skill, `rules/` for the always-on rule's forms, the third-party notice and a
  generated `README.md` with the DO-NOT-EDIT banner at its root. `@iris-mcp/client-config` ships it through its npm `files`
  (`skills-pack`), with no lifecycle hook, so the installer and the plugin read the same directory. Today it holds the 13
  workflow skills copied byte for byte from `skills/`, the notice and the README: 15 files.
- **`skills-pack-src/`, the hand-authored sources.** Knowledge skills go under `knowledge/<name>/`, the rule under `rules/`, and
  the notice at the root; its `README.md` is the contributor guide and is not copied into the pack. `skills/` stays `gen:skills`
  output and never sees a hand-authored file.
- **`pnpm gen:pack` and `pnpm gen:pack:check`.** The one build step copies both source trees into the pack byte for byte and
  renders nothing but the pack README; a second run changes nothing. `--check` exits 1 on any missing, changed or stray pack
  file (`MISSING`, `DRIFT`, `STRAY`), on a skill name defined in both sources, on a knowledge skill without a `SKILL.md`, and
  on an unknown entry in `skills-pack-src/`.
- **`IRIS-MCP-THIRD-PARTY-NOTICES.md`.** The notice for content adapted from `intersystems-community/iris-agentic-dev`
  (commit `b6205bbbad2f431ae14c34401fd55d85cb5d2305`): the non-endorsement statement, the authors (Tim Leavitt and Tom Dyar), the
  provenance table (no row yet: nothing is adapted in this story), and the upstream MIT license text, byte-exact (1081 bytes,
  sha256 `85b458dc150c4d17873dd5e73d01cfa23c797997a09d841884e08378242e929c`). Adapted files carry the header line `Adapted from
  intersystems-community/iris-agentic-dev (MIT, © 2025 InterSystems Corporation); see IRIS-MCP-THIRD-PARTY-NOTICES.md` as the first
  non-blank line after any frontmatter, and a provenance row.
- **`pnpm check:provenance`.** Checks the MIT block against the pinned sha256 and length, the notice's required content, the
  header and row of every agent file that mentions `iris-agentic-dev`, the exclusion of `kb/ipm-module-authoring.md` and
  `iris-objectscript-eval`, and that every npm tarball carrying pack or adapted content also carries the notice (the
  client-config tarball must list every pack file). Tarball file lists come from `npm pack --dry-run --json --ignore-scripts
  --offline`, and the check fails closed when it cannot gather one. It runs in the default suite
  (`packages/iris-mcp-all/src/__tests__/pack-provenance.test.ts`).

### Changed

- **`pnpm validate:prompts` checks every Markdown file of agent content.** It scanned the prompts and `skills/*/SKILL.md`; it
  now also scans the pack's `skills/` and `rules/` and the hand-authored `knowledge/` and `rules/` sources, and a bad `iris_*`
  token is named by `workflow:`, `pack:`, `knowledge:` or `rule:` label. Today it reports 39 sources: 13 prompts and 26
  content files (13 `workflow:`, 13 `pack:`, none `knowledge:` or `rule:`).
- **`gen:skills` and `gen:pack` share one tree-sync helper** (`scripts/lib/generated-tree.mjs`). The generator's messages, exit
  codes and produced bytes are unchanged.
- **`.prettierignore` skips the root `skills/`, `packages/client-config/skills-pack/` and the notice source**, so a formatter never rewrites generated bytes or the byte-exact license block.

### Known limits

- `npm pack` is the packer the check uses; the packer pnpm or Changesets uses at publish time may differ, and Story 42.6's
  tarball smoke re-verifies on the real publish path.
- The pack copies of the workflow skills carry the `gen:skills` frontmatter comment, which names a repository path. Story 41.5
  owns changing that.
- The VS Code extension (a vsix) and the IPM manifest are not enumerated as distributions; they ship no pack content.

## [Pre-release — 2026-10-19] — Story 40.5: Epic 40 burn-down

No tool, action, governance key, preset row, prompt, refusal code, environment variable or route is added, so no count moves
(the Development server stays at 32 package tools, 33 advertised; the suite at 110 package tools, 115 advertised). The prompt
pack stays at 13 prompts (5 on the Development server), the `core` preset at 14 package tools (15 runtime tools), the
`developer` preset at 32 package tools (33 advertised), the refusal-code catalog at 10 codes, and the frozen governance
baseline at hash `1e62c5ad5bf7` (141 keys). The tools-list snapshot does not move. `BOOTSTRAP_VERSION` moves from
`5024e4623f1d` to `5296a1c836f4`, because `REST/Monitor.cls`, `REST/UnitTest.cls` and `REST/Coverage.cls` changed (the
bootstrapped service stays at 35 classes).

### Changed

- **`recover-stuck-production` reports withheld Event Log text and never reads it another way (DW-590; orchestrator decision
  #65, a sanctioned AD-15 change).** Step 3 gains the rule the `trace-message-flow` prompt already carries: under the `block`
  data policy each entry's `text` is withheld and its `textPolicy` gives the reason, which the model reports to the user; it
  never reads the log text through SQL, global or document tools. The prompt keeps its 8 steps.
- **`edit-and-test-class` tells the model what a `PRODUCTION_BUSY` refusal means (DW-609; orchestrator decision #66, a
  sanctioned AD-15 change).** Step 9 ends with the note that `deploy-and-test-class` carries: nothing ran, the model tells the
  user, and it does not stop a production without the user's confirmation. The prompt keeps its 12 steps and its tools, all of
  them in the `core` preset.
- **The `PRODUCTION_BUSY` note of `deploy-and-test-class` covers a refusal whose production state could not be read (DW-610;
  orchestrator decision #67, a sanctioned AD-15 change).** When the refusal says the state is `Unknown`, the model tells the
  user, runs the tests again in a moment, and stops no production to make them run. The note is one text, shared by step 4 of
  `deploy-and-test-class` and step 9 of `edit-and-test-class`. The prompt keeps its 9 steps.

The names, titles, arguments and descriptions of the three prompts are unchanged, and the three generated skills are
regenerated (`pnpm gen:skills`); the skills index is unchanged.

### Fixed

- **`iris_alerts_manage` `reset` stamps `clearedAt` in UTC (DW-589).** The stamp was built from the local clock and labelled
  `Z`, so a process whose local time is not UTC reported a time that was off by its offset from UTC (its time zone, plus an
  hour while daylight-saving time is in effect). It is now built from `$ZTimeStamp`, in the same format
  (`YYYY-MM-DDThh:mm:ssZ`, to the second, a fraction truncated). A process at time zone 0 with no daylight-saving shift got
  the same value before, which is why the defect was invisible on an instance whose local time is UTC. The route's request
  and response keys are unchanged.
- **`POST /tests` at the package level runs the package's test classes (DW-597).** The spec joined the classes as `:A;:B`,
  which the test runner reads as class A with a method named B, so a package of two or more test classes ran no test. It is
  now `:A;B;C`. No tool calls the route (orchestrator decision #40), and `iris_test_coverage` package runs are unchanged: that
  service rewrote the spec to the same form, and the rewrite it needed is removed. The route is still not guarded by the
  TestProduction guard, so a package run now also runs the package's `%UnitTest.TestProduction` tests. The class level, the
  method level and the response keys are unchanged (AD-33).
- **`pnpm gen:bootstrap` writes the embed only when its content changes (DW-591).** It rewrote an unchanged
  `bootstrap-classes.ts`, which moved the file's modification time and made the shared build look stale to the live gates'
  freshness check. A run that changes nothing now says the file is unchanged and prints `BOOTSTRAP_VERSION`; the hash and the
  content are unchanged.

### Tests

- **One monitor helper module for the live gates (DW-603).** The six coverage gates (Stories 40.1 and 40.2, their QA gates, the
  Epic 40 capstone and the Story 40.4 QA gate) each declared their own copy of the monitor helpers. They now build them with
  `monitorGate` from `monitor-gate-helpers.ts`, and the Story 40.3 helpers build on it too. `gate-helper-copies.test.ts` fails,
  naming the gate and the name, when a gate declares one of the moved names again.
- **The class-name check is compared with the compiler (DW-607).** The agreement test of `IsClassName` takes its expected value
  from `$System.OBJ.IsValidClassname`, not from the function it checks, over more names including the length limit; the empty
  name is asserted on its own.
- **The Story 40.5 gate (`story-40-5-burn-down-live-gate.test.ts`).** It runs in the default suite and in the prepublish roster,
  and runs a package of two test classes through `POST /tests` in a disposable namespace, then checks that a class run, a
  method run and the six result keys are unchanged. It starts no Line-by-Line session and no production.
- **The Story 40.5 QA gate (`story-40-5-qa-live-gate.test.ts`).** It runs in the default suite and in the prepublish roster.
  It renders the three changed prompts through the built servers, checks a live `PRODUCTION_BUSY` refusal for an unreadable
  production state against the note, and runs a package through `iris_execute_tests`, `POST /tests` and
  `iris_test_coverage`. Its coverage rows start Line-by-Line sessions only while the monitor is idle, and end with the
  monitor idle and no ownership node. It starts no production.
- Earliest IRIS version verified for `$System.OBJ.IsValidClassname` and the truncation of `$ZTimeStamp`: 2026.2 build 221U.

## [Pre-release — 2026-10-18] — Story 40.4: Test depth docs, prompt and capstone

No tool, action or governance key is added, so no tool count moves (the Development server stays at 32 package tools, 33
advertised; the suite at 110 package tools, 115 advertised). The prompt pack stays at 13 prompts (5 on the Development
server), the `core` preset at 14 package tools (15 runtime tools), the `developer` preset at 32 package tools (33 advertised),
the refusal-code catalog at 10 codes, and the frozen governance baseline at hash `1e62c5ad5bf7` (141 keys).
`BOOTSTRAP_VERSION` moves from `845e95f6e726` to `5024e4623f1d`, because `Coverage/Job.cls` and `REST/Coverage.cls` changed
(the bootstrapped service stays at 35 classes).

### Changed

- **`iris_execute_tests` declares the hints of a write (DW-498; a sanctioned AD-15 change, orchestrator decision #63).** Its
  `readOnlyHint` and `idempotentHint` were `true`, against its `write` classification and its rule that a run that is still
  executing is never re-submitted. Both are now `false`; `destructiveHint` and `openWorldHint` stay `false`. Its key, its
  classification, its description and the frozen baseline do not change, and nothing in this suite reads the hints (the server
  passes them to the client, and the `read-only` preset uses classifications). An MCP client that does read them now treats the
  tool as a write: it may, for example, ask for approval before a run, and it will not retry one as idempotent. **Default state:**
  `iris_execute_tests` stays classified `write` and **enabled by default**. A reverse-direction check now fails when any tool
  that owns a key classified `write` declares `readOnlyHint: true`, with no allowlist.
  `pnpm gen:tools-list-snapshot --force` regenerated the `tools/list` snapshot (orchestrator decision #29): it differs only in
  the annotations of `iris_execute_tests`.
- **The `deploy-and-test-class` prompt gains an optional coverage step and a `PRODUCTION_BUSY` note (orchestrator decision
  #62, AD-15).** A new step 8 runs only when the user asks how much of the code the tests cover or gives a coverage target, and
  once the tests pass: it calls `iris_test_coverage` with the classes the tests exercise and the user's `minCoverage`, and
  copes with a tool that the `core` preset hides, a `GOVERNANCE_DISABLED`, `MONITOR_BUSY` or `PRODUCTION_BUSY` refusal and a
  `running` result (poll by `coverageRunId`, never re-submit). Step 4 tells the model what a `PRODUCTION_BUSY` refusal means
  and not to stop that production without the user's confirmation. The old step 8, the report, is now step 9; step 2 keeps its
  number. The prompt's description gains one clause, and its name, title and argument (`classOrPackage`) are unchanged. The
  generated skill and the skills index are regenerated.

### Fixed

- **A freshly compiled class whose methods hold only `#;` or `#dim` lines is no longer reported `not-up-to-date` (DW-601).**
  Every method of such a class has an INT label and no mapped body line, which the shape rule of the class-source map read as a
  class whose line map had been removed, a false FAIL. The service now records, per class, whether the class still has the line
  map its compile wrote (`lineMap`, `$Data(^rMAP(<class>))`: 10 fresh, 0 after a documentation-only save), and the class is
  `not-up-to-date` exactly when `lineMap` is 0 while a method that compiled to INT code has a label line. A record stored
  without `lineMap` is judged by the earlier shape rule, unchanged, and a class with only constant or Python methods stays
  without a reason.
- **Two methods whose names share their first 31 characters no longer lose their label line (DW-601).** The label line was
  found by the method name cut to 31 characters, and a shortened name that two methods share gave neither a label, so a stale
  class of such methods read as 0 lines with `line-rate="1"`. A method's label line is now read from its compiled label
  (`RtnLabel`, `label^routine`), which is exact, and is 0 when the method has none (an inlined constant, a Python method). A
  method whose name begins with a percent sign (`%OnNew`, for example) has an empty `RtnLabel` when its label is its name cut to
  31 characters (the second of two such names that share them is given a `RtnLabel` of its own), so that label is used: a
  stale class whose only methods are named so is `not-up-to-date` too, not a class with no executable lines.
- **An initializing `#dim` is an executable class line (DW-602).** A `#dim` line that holds an `=` outside parentheses, string
  literals and comments compiles to a `Set` at its own INT line, and the class-source map dropped it with the other
  preprocessor lines. It is now kept; every other preprocessor line is still never a class line, and that includes a `#dim`
  whose only `=` is in a trailing `//`, `;` or `/* */` comment (the compiler maps such a line onto another statement).
- **`iris_test_status` returns an error result when a read of `%UnitTest_Result` fails (AC 40.4.3).** Three paths could still
  throw the IRIS error as a `Tool error`: a poll by `runIndex` alone, a poll whose job was gone (HTTP 404) with a known
  `runIndex`, and a cancel whose job was gone with a captured `runIndex`. Each now returns `isError: true` with
  `structuredContent` (`error` and the handles the caller holds) and text that says what to do next: the two polls say to poll
  again by `runIndex` and not to re-submit, and the cancel says to poll by `runIndex` to observe the run. Any other error still
  propagates.

The Status route of the coverage service returns a superset (AD-33): every earlier field, and `lineMap` on every class that has
a map. The corrected values of `labelLine` and `intLines` are read only by this suite, and `iris_test_coverage` has not been
released.

### Documentation

- The Development README states each default where it is used: the coverage tool, the three `iris_test_status` keys, and
  `iris_execute_tests` classified `write` and enabled by default; that `minCoverage` omitted means no verdict; the enabling
  setting; and a CI recipe. Its entry titles, the annotations cell of `iris_execute_tests` and the prompt row are corrected.
- The root README has a Test coverage section (the loop, a key table with default states, the guards, `minCoverage`, the export
  path rules, the presets and the prompt), and the payload table is re-measured.
- `tool_support.md` has a note for this story, and its row for `iris_execute_tests` says `write`, enabled by default.
- The earlier sentence on `#dim` lines is corrected in place, and so is the earlier sentence that called `iris_execute_tests` a
  read.

### Tests

- **The Epic 40 capstone gate (`epic40-capstone-gate.test.ts`).** It runs in the default suite and in the prepublish roster,
  and drives the built Development and Administration servers over stdio in one disposable namespace. Its rows pin the
  `tools/list` annotations and the rendered prompt, the summary and verdict, the re-attach by handle, the Cobertura file against
  the pinned content model (no DTD file is vendored), the three class-source fixes, and the refusal of a run while a monitor
  session the suite did not start is active, which leaves that session untouched. It starts each row with the monitor idle and
  ends it with the monitor idle and no ownership node.
- OS tests pin the new head of the class-source map, the exact labels of long names and of names that begin with a percent
  sign, the kept `#dim` shapes, the `=` in a comment and the preprocessor-line rule, each mapped line against the INT text it
  maps to; unit tests pin the stale rule over the Status record with and without `lineMap`, the three
  error results of `iris_test_status`, the annotations, and the prompt text.

### Known limits

- A class compiled without a debug line map, if a compile qualifier allows one, would read `not-up-to-date`: a false FAIL in the
  direction of caution, never a false PASS. One probe of a newly created class found no line map right after its compile, once;
  about 30 later runs did not repeat it, and its cause is not known. A forced compile (flags `ck`) rebuilds the map.
- `RtnLabel` and `^rMAP` were verified on one IRIS version only. Earliest IRIS version verified: 2026.2 build 221U.

## [Pre-release — 2026-10-18] — Story 40.3: TestProduction runs

No tool, action or governance key is added, so no tool count moves (the Development server stays at 32 package tools, 33
advertised; the suite at 110 package tools, 115 advertised). The prompt pack stays at 13 prompts, the `core` preset at 14
package tools, and the frozen governance baseline at hash `1e62c5ad5bf7` (141 keys). The refusal-code catalog grows from 9 to
10 codes. `BOOTSTRAP_VERSION` moves from `06b8b83fc319` to `845e95f6e726`, because `REST/UnitTest.cls`, `REST/Coverage.cls`,
`REST/Dispatch.cls` and `Coverage/Job.cls` changed (the bootstrapped service stays at 35 classes).

### Added

- **A TestProduction guard on `iris_execute_tests` and `iris_test_coverage`.** `%UnitTest.TestProduction` stops, and when it
  will not stop force-stops and cleans, any production in the namespace that is not stopped before it starts its own, so a
  run of such a test silently stopped another user's production on a shared instance while the tool reported "passed". The
  decision is now made on the IRIS side before anything runs, by one function (`ExecuteMCPv2.REST.UnitTest:ProductionGuard`)
  that both tools use. It runs under Ens's own production lifecycle lock (`^Ens.Runtime`, five seconds to take it) and says
  `proceed` when the namespace's production is stopped or is one of the productions the run's TestProduction tests declare
  (their `PRODUCTION` parameter), and `busy` otherwise, including when the state cannot be read. A run is guarded when any test
  class it will run is a TestProduction subclass, at package, class and method level (a method-level run of such a class is
  guarded whatever the method). On the coverage path those are the classes its runner runs, judged by their compiled classes:
  every class of a package, and the target itself when a package-level target holds no test class (the runner then runs it as
  a class). A test class is recognized under any name the class dictionary accepts, a letter without case (a CJK one, for
  example) included: `ExecuteMCPv2.Coverage.Job:IsClassName`, the guard's name check, now applies `%Dictionary.Classname`'s
  own rule. A run with no TestProduction test never reads Ens state and is byte-identical to before.
- **`PRODUCTION_BUSY`, a refusal code.** The catalog goes from 9 to 10 codes. The refusal is `isError: true` with
  `namespace`, `state`, `testProductions` (`class` and `production`) and, when the state was read, the running `production`,
  or else `state: "Unknown"` and `error`. Nothing is run or queued, no run id is allocated, and that production is left
  untouched; the text names it and tells the caller to run the tests once it has stopped or to stop an interrupted run's
  leftover with `iris_production_control`. **Default state:** `iris_execute_tests` stays enabled by default (a baseline key,
  classified `write`), and `iris_test_coverage` stays a write, DEFAULT-DISABLED; the guard has no switch and adds no key.
- **A read route, `GET /dev/test/production?target=&level=&namespace=`.** It returns `{decision, namespace, testProductions,
  production?, state?, stateCode?, error?}` and is additive (AD-33). `iris_test_coverage`'s `Start` route gains the outcome
  `production-busy`, which carries the same fields; every earlier request and outcome is unchanged.

### Changed

- **A sanctioned change on a frozen key (orchestrator decision #56, AD-15).** `iris_execute_tests` now asks the guard before
  `ensureUnitTestRoot`, the counter read and `POST /work`. A 404 from the route (the ExecuteMCPv2 service is absent, or
  predates this story) means the run goes ahead exactly as before, so **a run against a server without the guard is unguarded**;
  any other guard failure ends the call as today's pre-queue errors do, with nothing queued. The tool descriptions of
  `iris_execute_tests` and `iris_test_coverage` gain one sentence about the guard, and `pnpm gen:tools-list-snapshot --force`
  regenerated the `tools/list` snapshot (orchestrator decision #29): it differs only in those two descriptions. `POST /tests`
  (`RunTests`, which no tool calls) is not guarded.
- **`iris_test_coverage` refuses a `target` with an empty package or class part.** A target such as `:` or `:TestSomething` is
  rejected by the tool's schema and by the service's request validation, before any namespace switch, run id, run record,
  monitor session or production action. The runner reads such a spec as every compiled test class under `^UnitTestRoot`, which
  the TestProduction guard (it asks about the class part) cannot check. The advertised `tools/list` schema is unchanged.
- **`iris_execute_tests` refuses a method-level target whose method segment holds `;`, `,` or `^`.** The work queue writes the
  method into `%UnitTest.Manager`'s test spec, which reads `;` as more classes, `,` as more specs and `^` as setup code to run,
  so `MyApp.Tests.PlainTest:TestX;MyApp.Tests.ProdTest` ran a class the TestProduction guard never inspected (it asks about the
  class before `:`), and a `^` ran code that is not a test. Such a target is now the usual `Malformed method-level target`
  result, before the guard is asked and before anything is queued; a method segment with one method name is unchanged.
- **The suite never stops a production (orchestrator decision #58).** Ens keeps no record of who started a production, so a
  production that a failed, cancelled or killed TestProduction run left behind cannot be told apart from one someone started
  on purpose: it is refused and named like any other, and the caller stops it. The test's own production is run over, because
  `%UnitTest.TestProduction` stops and restarts it itself.

### Known limits

- The decision is taken under Ens's lifecycle lock, but `%UnitTest.TestProduction` starts its production later, in the test
  process, after the user's hooks (orchestrator decision #57). A production another process starts in that window is still
  stopped.
- A run against a server without the guard route is unguarded (above). So is a run in a namespace that cannot see the
  `ExecuteMCPv2` package (no `%ALL` package mapping, as after a manual setup) or holds its own copy of an earlier build, one
  without `ExecuteMCPv2.REST.UnitTest:ProductionGuard`: the guard cannot run there, and the route answers `proceed` with no
  TestProduction tests, as for a namespace that cannot be switched to. `iris_test_coverage` is refused there instead, with an
  error and nothing started.
- A production already running under a name one of the run's tests declares is treated as that run's own and is stopped by the
  run, whoever started it: by its own test, which restarts it for the test, or by another TestProduction test of the same run.
  One that does not stop within the test's `MAXWAIT` is force-stopped and cleaned with `CleanProduction(1)`, which also deletes
  its persistent application data, and the run leaves it Stopped: a developer's own run of that production, or a concurrent run
  of the same test, is not protected.
- A guard read that fails for any reason other than a 404 (an HTTP 5xx or 403, a connection error) ends the call before anything
  is queued, even for a run with no TestProduction test.
- A cancelled, killed or erroring TestProduction run leaves its production running.
- Privileges were verified under `_SYSTEM` only; a lower-privileged account gets IRIS's own error text.
- The live gate runs TestProduction tests only in a disposable namespace that the one node
  `^%SYS("Ensemble","InstalledNamespace",<namespace>)` lets compile them (orchestrator decision #59; `EnableNamespace` is never
  called); it clears the node before it removes the namespace.

Earliest IRIS version verified: 2026.2 build 221U (`%UnitTest.TestProduction` and `Ens.Director:GetProductionStatus`).

## [Pre-release — 2026-10-18] — Story 40.2: Coverage reports and targets

No tool is added, so no tool count moves (the Development server stays at 32 package tools, 33 advertised; the suite at 110
package tools, 115 advertised). The prompt pack stays at 13 prompts, the `core` preset at 14 package tools, and the frozen
governance baseline at hash `1e62c5ad5bf7` (141 keys). `iris_test_status` gains one action, `export`, and so one governance
key. `BOOTSTRAP_VERSION` moves from `14a4cba6504a` to `06b8b83fc319`, because `Coverage/Job.cls`, `Coverage/Runner.cls`
and `REST/Coverage.cls` changed (the bootstrapped service stays at 35 classes).

### Added

- **Coverage over the class source.** Every coverage result (from `iris_test_coverage` and from `iris_test_status` with a
  `coverageRunId`) now reports, per class and per method, the executable, covered and uncovered lines of the class document
  (`coverage.classes[].source`, with `coverage.source` the total), the methods in the order the class declares them, and a
  count of the lines the compiler generated in the class, which are never reported as source lines. The text adds one line per
  class and one indented line per method with an uncovered line. The mapping is the compiler's own
  (`%Studio.Debugger:INTLine` per method body line), so a `#define` line, a continuation line of a multi-line statement, a lone
  `}` and a comment line are never executable; a method generator, a method not written in ObjectScript (a `Language` set on the
  method or on the class) and a method whose layout is not where IRIS stores it carry a `reason` and no lines; a method that
  compiles to no INT code (a constant return) has no lines and no `reason`. A method's lines are the body
  lines that map after its own INT label line, and a preprocessor line (`#dim` that initializes nothing, `#define`, `#sqlcompile` and the like) is never a class line (a `#dim` that holds an `=` outside parentheses, string literals and comments compiles to a `Set` and is one, since Story 40.4). **A statement that spans
  several lines but compiles to one INT line is reported once, at the first line that maps to its code: for a multi-line embedded
  SQL statement, the line after the `&sql(` line.** A class without a class-source result has `source.reason`
  `not-up-to-date` (its definition changed after it was compiled, or its compiled line map is gone: a documentation-only edit
  saved after the compile leaves IRIS calling the class up to date, a default compile skips it, and a forced compile, flags `ck`,
  rebuilds the map), `not-compiled` (it has no compiled definition at the end of
  the run) or `unavailable` (its map could not be built). **Class line numbers are those of the document `iris_doc_get` returns for the class**, which
  IRIS stores in its own layout, so a file uploaded in another layout can number its lines differently. Earliest IRIS version
  verified: 2026.2 build 221U.
- **`minCoverage`, a target with a verdict.** `iris_test_coverage` takes an optional `minCoverage` (0 to 100), stored with the
  run, and a completed result then carries `coverage.verdict` and the text line `Coverage target 90%: FAIL (88.89% overall);
  failing: ...`. The comparison is unrounded, a class that was not measured (or has no class-source result) fails with its
  reason, and a failing verdict is `isError: false`. `iris_test_status` reproduces the summary and the verdict from the handle
  alone.
- **`iris_test_status` `action: "export"`: a Cobertura XML file for CI tools.** **Default state: DEFAULT-DISABLED.** It is a
  post-foundation key, `iris_test_status:export`, truthfully classified `write` (it writes a local file), outside the frozen
  baseline, with no `defaultEnabled` marker. Enable it with `IRIS_GOVERNANCE={"global":{"iris_test_status:export":true}}`. It
  takes the run's `coverageRunId` and an absolute `outputPath` (the path guard of `iris_doc_export`, now shared: absolute, no `..`
  segment, ending `.xml`), and an optional `sourceRoot`. Only a completed run with complete coverage is written; any other run is
  an error that names its status and writes nothing, and so is a completed run in which no class has a class-source result or no
  class has an executable class line (an empty file would read to a CI tool as 100% covered). CI tools lay the reported line numbers over the repository's own `.cls`
  files, which must be in the layout IRIS stores (as `iris_doc_export` writes them). The parent directories are created and an
  existing file is overwritten. The
  document validates against the published `coverage-04.dtd`. `iris_test_coverage` writes no file, and the annotations of both
  tools are unchanged.
- **A session that did not load every listed routine runs no test (DW-598).** The Line-by-Line `Start` skips, without an error, a
  routine that has no object code. The test process now compares the routines the session loaded with the run's list before any
  test runs; on a mismatch it stops its own session at once (only after proving it is the run's; a session that monitors no
  routine at all is proven by its process scope alone), no test runs, and the run ends `failed` with an `error` that names the
  routines that were not loaded.

### Changed

- **The coverage result and the Status route are supersets (AD-15, AD-33).** The result gains `source` on each class and on
  `coverage`, and `verdict`; the IRIS-side Status route returns `minCoverage` and `sources` (the class-source map) in addition
  to everything it returned, and `Start` accepts every 40.1 request unchanged. A Status record without `sources` gives exactly
  the 40.1 result and text.
- **The tools-list snapshot** was regenerated with `pnpm gen:tools-list-snapshot --force` (decision #29); it differs only in the
  `iris_test_coverage` entry (the `minCoverage` property and the description) and the `iris_test_status` entry (the `export`
  action, `outputPath` and `sourceRoot`, and the description).
- `iris_doc_export`'s path guard moved, unchanged, to a shared module that `iris_test_status` also uses; the tool's messages are
  byte-identical.
- DW-596 is closed with evidence: a terminal run record of the largest size a run can hold (200,000 INT lines) is read in well
  under 2 seconds, so the 200,000-line cap stands.

## [Pre-release — 2026-10-17] — Story 40.1: Line coverage probe and engine

One tool is added, `iris_test_coverage` (the Development server goes from 31 to 32 package tools, 32 to 33 advertised; the
suite from 109 to 110 package tools, 114 to 115 advertised). The prompt pack stays at 13 prompts, and the frozen
governance baseline stays at hash `1e62c5ad5bf7` (141 keys). `BOOTSTRAP_VERSION` moves from `08b8adeaadc6` to
`14a4cba6504a`, because the bootstrapped service gains three classes (32 to 35) and `Dispatch.cls` and `UnitTest.cls`
changed.

### Added

- **`iris_test_coverage`: line coverage of a unit-test run.** It runs the tests of a `target` while an IRIS Line-by-Line
  session measures the INT routines of 1 to 50 listed `classes`, and returns the test summary and, per routine, its
  executable lines, covered lines, percent and the executable and covered line ranges, plus the classes it could not
  measure (`not-compiled`, `no-routines`, `no-int-source`). **Default state: DEFAULT-DISABLED.** It is a post-foundation
  key, truthfully classified `write` (it starts an instance-wide monitor session, runs test code and prunes its own older
  run records; annotations `readOnlyHint` false, `destructiveHint` true, `idempotentHint` false, `openWorldHint`
  false), outside the frozen baseline, with no `defaultEnabled` marker. Enable it with
  `IRIS_GOVERNANCE={"global":{"iris_test_coverage":true}}`. The wait budget is the `timeout` argument, then
  `IRIS_TEST_TIMEOUT`, then 120 s, capped at 3600 s. Earliest IRIS version verified: 2026.2 build 221U. **Only the
  process that runs the tests is measured** (and the suite's own supervisor process, which runs only the suite's own
  `ExecuteMCPv2` classes); code that runs in processes the tests start is not counted. The line numbers are INT line
  numbers: INT line n is line n+1 of the document `iris_doc_get` returns for `<routine>.int`, whose line 1 is the
  `ROUTINE` header. The companion's cancel is its own key, `iris_test_status:cancel`, also DEFAULT-DISABLED.
- **One run at a time, instance-wide, and the new refusal code `MONITOR_BUSY`.** The Line-by-Line monitor is one per
  instance. While any Line-by-Line or PERFMON session runs, the tool is refused with `MONITOR_BUSY` (`owner` `suite`,
  with the running run's `coverageRunId`, `pid`, `startedAt` and `namespace`; or `owner` `foreign`) and nothing is
  started; a session the suite did not start is never touched, including a session of all processes. A run killed in
  flight releases the monitor (the supervisor job stops the session), and a session whose two jobs are both dead is
  reclaimed by the next run. The test process and the supervisor release the session one at a time, each only after
  proving it is the run's own (scoped to the run's two processes, with the run's routines). A run whose line
  counts could not be read ends `failed` with `reason` `counts-unreadable` (IRIS's text in `error` and `readError`), and a
  run whose session could not be stopped ends `failed` with `reason` `release-failed`; both are `isError: true` and
  carry the test summary and any coverage that was read (when none was read, `readError` says why).
- **Three ExecuteMCPv2 routes and three bootstrapped classes** carry the run: `POST /dev/test/coverage`,
  `GET /dev/test/coverage?id=` and `POST /dev/test/coverage/cancel`, handled by `ExecuteMCPv2.REST.Coverage`, with the
  libraries `ExecuteMCPv2.Coverage.Job` and `ExecuteMCPv2.Coverage.Runner`. Every existing route is unchanged (AD-33).
  `POST /tests` has no tool caller and its class comment now says so.
- **`TOOL_PAIRS`** gains `iris_test_coverage` / `iris_test_status`: they stay co-visible in every preset. The `core`
  preset excludes `iris_test_coverage` (it stays at 14 package tools, 15 runtime tools) and `developer` includes it.

### Changed

- **`iris_test_status` takes an optional `coverageRunId`.** It polls or cancels a coverage run by its handle alone (the
  run's own namespace is used). Combining it with `jobId` or `runIndex`, or passing a namespace other than the run's,
  is a validation error. The tool's two governance keys, `poll` and `cancel`, and their classification are unchanged,
  and so is every existing call. Its description gains one sentence.
- **The tools-list snapshot was regenerated with `pnpm gen:tools-list-snapshot --force`.** It differs from the old one
  only in the new `iris_test_coverage` entry and in `iris_test_status`'s new property and description (AD-15).
- **The PHI data policy scope table is exhaustive as of 2026-10-17** (moved from 2026-10-16) and classifies
  `iris_test_coverage` as `residual`, like `iris_execute_tests` and `iris_test_status`.

## [Pre-release — 2026-10-17] — Story 40.0: Epic 39 deferred cleanup

Four ledger entries are closed (DW-584, DW-585, DW-586 and DW-587). No tool, action, governance key, preset row,
annotation, input schema or environment variable is added, so no default state and no tool count moves: the suite stays
at 109 package tools (114 advertised), the prompt pack stays at 13 prompts, the Interoperability `core` roster stays at
12 runtime tools, the Operations `core` roster stays at 10, and the frozen governance baseline stays at hash
`1e62c5ad5bf7` (141 keys). `BOOTSTRAP_VERSION` moves from `7d12cd8b3a1e` to `08b8adeaadc6`, because `Monitor.cls` and
`Interop.cls` changed.

### Changed

- **The `trace-message-flow` prompt reports the reason for withheld text under `block` (DW-587).** Under the `block`
  data policy, step 4 tells the agent that the text of each `Error on message` warning and its `%%` diagram line is
  replaced by a reason, step 5 that each Event Log entry's `text` is withheld with its `textPolicy` reason, and both say
  to report that reason to the user and never to read the text another way (for example through SQL, global or document
  tools). Step 6 asks the summary to say where the log or diagram text was withheld and to give its reason instead of the
  text. The name, title, arguments, description and the six steps are unchanged. Sanctioned change (AD-15, orchestrator
  decision #36).

### Fixed

- **`iris_metrics_interop` counts Error entries over the last 24 hours in UTC (DW-584).** `errorCount24h` counted
  Warning entries (type 3, where Error is 2), and its window started at midnight of the previous local day because the
  cutoff was the date-only text of `$Horolog - 1`, compared with UTC times: it covered 24 to 48 hours, in local time.
  The count is now the Error entries (type 2) over the 86,400 seconds before the call, taken from `$ZTimeStamp`. By
  orchestrator decision OD-1, `messageCount24h` uses the same cutoff, so the two values in one result cover one window.
  Sanctioned change (AD-15). It is a read, enabled by default.
- **The `type` filter of `iris_production_logs` maps a display name to its stored number (DW-585).** The filter bound
  the name (`Error`) to the stored type number in logical mode, so `type: "Error"` matched nothing. The Event Log route
  now maps `Assert`, `Error`, `Warning`, `Info`, `Trace` and `Alert` to 1 to 6; any other value, including a number,
  is bound as before, so an older request (`type=2`) still returns the same entries (AD-33). Sanctioned change (AD-15).
  It is a read, enabled by default.
- **DW-586 is closed with evidence and no code change.** The diagram generator's own `Generation failed for session N:`
  text carries only a SQL schema error or a system error name and location, and no reachable code path puts message
  content in it, so it is not withheld under `block`.

### Documentation

- **The Operations README** states what `errorCount24h` and `messageCount24h` count, in UTC (a read, enabled by default).
- **The Interoperability README** shows the real `iris_production_logs` entry (`id`, `timestamp`, `type` as a number,
  `itemName`, `text`, and `sourceClass`, `sourceMethod` and `sessionId` when they hold a value) and says `type` takes a
  display name (a read, enabled by default). Its prompt row and the suite
  README's say that, under `block`, the reason for withheld diagram error text and Event Log text is reported the same
  way and never read another way.
- **`tool_support.md`** has a Story 40.0 note.

### Tests

- **`story-40-0-burn-down-live-gate.test.ts`** drives the built dev, admin, interop and ops servers over the SDK client
  on two disposable namespaces: fixture xi (`Story400.Seed`, ten Event Log rows and three headers placed relative to the
  time of the seed) in a mapping-only interop namespace, and a bare one. It pins the corrected counts, all six type
  names against a hand-written SQL oracle read from the live `Ens.DataType.LogType` lists, the raw route for a number
  and an unknown value, the keys of the metrics result and their order, the counts the route's collector computes
  with its process at time zones 420 and -600, and the not-configured namespace. It is listed in the prepublish roster
  and the arming guard, which learns `extraDriven` for the ops dist and checks it against the dists each gate spawns.
- **`story-40-0-qa-live-gate.test.ts`** drives the same built servers on two more disposable namespaces: an Error row
  and a header 2 minutes inside and outside the 24-hour window on the wire, the edge values of the `type` and `count`
  filters over raw HTTP against hand-written SQL, a mapped namespace with no rows, and the `trace-message-flow` prompt
  through its own spawn of the built interop entry. It is listed in the prepublish roster and the arming guard.
- **`ExecuteMCPv2.Tests.EventLogMetricsTest`** pins `UtcCutoff` at a fixed instant and under two process time zones,
  and `LogTypeValue` against the live `Ens.DataType.LogType` lists. **`ExecuteMCPv2.Tests.EventLogMetricsEdgeTest`**
  pins the day, year and leap-day arithmetic of `UtcCutoff`, the cut of a fraction past the millisecond digits, and
  `LogTypeValue` on 22 values that are not an exact display name.
- **`story-40-0-doc-claims.test.ts`** pins each documented row with its default state, this section and the changeset.
  The prompt tests pin the three step texts, and the Story 39.7 doc-claims test pins its bootstrap move as history.
  **`changelog-bootstrap-move.test.ts`** checks that the newest section naming a `BOOTSTRAP_VERSION` move ends at the
  version the committed embed carries. `eventLogOracle` moves from the 39.7 gate to `header-row-oracle.ts`.

## [Pre-release — 2026-10-17] — Story 39.7: Epic 39 burn-down

Five ledger entries are fixed (DW-569, DW-571, DW-572, DW-576 and DW-583). No tool, action, governance key, preset row,
annotation, input schema or environment variable is added, so no default state and no tool count moves: the suite stays
at 109 package tools (114 advertised), the prompt pack stays at 13 prompts, the Interoperability `core` roster stays at
12 runtime tools, and the frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys). `BOOTSTRAP_VERSION` moves
from `2fd17b50a024` to `7d12cd8b3a1e`, because `MessageSearch.cls` and `MessageBody.cls` changed.

### Changed

- **Every non-2xx answer from IRIS is an error (DW-569).** The shared HTTP client used to treat an HTTP 400 with an empty
  error list as an empty success, so a rejected request (`iris_doc_list` with category `CLS` and type `cls`, or an empty
  `iris_doc_search` query) looked like a legitimate empty result. It now throws `IrisApiError` for every non-2xx
  response; a 2xx response is handled exactly as before. Sanctioned change (AD-15): `iris_doc_search` with an empty
  `query`, or with an empty `files` list (`files: ""`; an omitted `files` still sends the documented default), was
  `{matches: []}` and is now an error naming HTTP 400. Sanctioned change (AD-15): a document listing Atelier rejects
  (category `CLS` with any type, or category `RTN` with a type that is not a routine type, such as `cls`) was an empty
  result in `iris_doc_list`, `iris_package_list` and `iris_doc_export` and is now an error naming HTTP 400. Sanctioned
  change (AD-15): outside Atelier, `iris_rest_manage` `get` of a spec-first application whose specification IRIS cannot
  read (the Mgmnt API answers HTTP 400 with only a `msg`) returned a result with no specification and is now an error
  naming HTTP 400. `iris_macro_info` with no `document` keeps its
  documented empty result, `{name, definition: {}, location: {}}`, byte for byte. A second path relied on the old
  rule: Atelier refuses a document name with no document type (`iris_doc_get` of `ExecuteMCPv2.Utils`) with HTTP 400, an
  empty error list and the reason only in `result.status`. `iris_doc_get`, `iris_doc_put`, `iris_doc_edit` (its read) and
  `iris_doc_load` read that answer through the new shared `atelierDocRequest`, so each keeps reporting IRIS's reason
  (`ERROR #16006: Document '...' name is invalid`) exactly as before; every other failure still throws. Sanctioned
  change (AD-15): the tools that do not read that reason now report the refusal as an error naming HTTP 400, where they
  returned an empty or status-only result: `iris_doc_export`, `iris_doc_convert` and `iris_routine_intermediate` with a
  document name Atelier refuses, and `iris_macro_info` with a non-empty `document` that Atelier refuses (a name with no
  document type), as Atelier does for an empty one.
- **`iris_production_logs` and `iris_message_diagram` withhold message-derived text under `block` (DW-576).** Both are
  reads, enabled by default. Under the `block` PHI data policy each Event Log entry loses `text` and gains
  `textPolicy {outcome: "blocked", reason}`, and each error warning of a diagram keeps its `Error on message <id>: `
  prefix while the rest, in `warnings[]` and in every Mermaid `%% Error on message <id>: ` line, becomes a fixed reason;
  the result carries `dataPolicy {policy: "block", redacted: 0, blocked: <n>}`, which the audit entry records. Under
  `redact` and `allow` both tools are byte-identical to before, with no `dataPolicy` key. Under every policy the audit
  entry of a call to either tool now records `dataPolicy`: the counts above under `block`, and the profile's policy
  with 0 counts under `redact` and `allow`. The scope rows of both tools are now governed, under `block` only.
- **`iris_message_body` shows the text of a character stream under `allow` (DW-583).** The property dump of a
  persistent body shows a character stream (such as the `ContentStream` of `HS.Message.XMLMessage`) as
  `{stream, size, text}`, read within one shared budget of `maxChars` characters, with `truncated` true exactly when
  cut. A binary stream stays `{stream, size}`; `redact` withholds the body and `block` returns the kind only, so neither
  reads it out of IRIS.
- **The header reads of `iris_message_search` carry an index hint (DW-572).** The `headers`, `body` and `searchTable`
  statements read `Ens.MessageHeader` with `%IGNOREINDEX` on its `Status`, `SourceConfigName` and `TargetConfigName`
  bitmap indexes, so on an untuned table an item, status or source filter reads the `TimeCreated` window instead of
  intersecting history-wide bitmaps, and a body class filter is intersected with a bitmap of the window's `TimeCreated`
  range. It changes the plan only: the rows and their order are unchanged. The `limit` text
  now says a filter narrows the rows returned, not the window scanned.
- **The `tools/list` snapshot re-pins four entries.** The descriptions of `iris_production_logs`,
  `iris_message_diagram`, `iris_message_body` and `iris_message_search` changed (`pnpm gen:tools-list-snapshot --force`,
  the sanctioned step). No other entry moves.
- **`BOOTSTRAP_VERSION` moves from `2fd17b50a024` to `7d12cd8b3a1e`** (`pnpm gen:bootstrap`, idempotent on a second run).

### Fixed

- **DW-571:** the `iris_package_list` row of `doc-type-description-live-gate.test.ts` no longer compares the counts of
  two reads of the shared HSCUSTOM, which concurrent writes made flaky. It compares the request it sent with the wire
  read's request, and `totalDocs` with the document count of the very envelope the handler received.

### Documentation

- **The data policy.** The suite README, the Interoperability README, `tool_support.md` and the three client guides
  state that `iris_production_logs` and `iris_message_diagram` (both reads, enabled by default) are governed under
  `block` only, that `iris_message_body` shows character-stream text under `allow`, and that the audit list names both
  tools. `tool_support.md` has a Story 39.7 note and two governed scope rows (the table's date stays 2026-10-16).
- **`iris_message_search`** says a filter narrows the rows returned, not the window scanned (suite README,
  Interoperability README and the tool description).

### Tests

- **`story-39-7-burn-down-live-gate.test.ts`** drives the built dev, admin and interop servers over the SDK client on a
  disposable namespace with `Story397.*` fixtures (an `HS.Message.XMLMessage`, two stream bodies, four headers and two
  Event Log rows): the 400 pair and the unchanged 2xx rows, the header statements and their plans, logs and diagram under
  every policy with the audit entries, and the stream bodies. It is listed in the prepublish roster and the arming guard.
- **`story-39-7-qa-process.test.ts`** drives the built dev, admin, ops, data and interop dists over real stdio against
  a local listener, with no IRIS: a 400, 404 or 500 with an empty error list is an error for a tool of each package
  while a 2xx answer is unchanged, `iris_macro_info` keeps its empty result for no document, and `iris_production_logs`
  and `iris_message_diagram` run under every policy, with a failed read, the audit file and the console log. It is
  listed in the prepublish roster.
- **`story-39-7-doc-claims.test.ts`** pins each documented row with its default state, this section and the changeset.
- **Unit and OS tests** pin the client's non-2xx rule (`http-client.test.ts`), the `iris_macro_info` fallback, the two
  new block reasons, the block and the unchanged redact and allow outputs of both tools (`logs-diagram-policy.test.ts`),
  `HeaderStatement` and the existence of the three hinted indexes (`MessageSearchTest`), and the stream dump
  (`MessageBodyTest.TestPropertyDumpStreams`). `headerPlanProblems` is the shared plan checker, and the 39.3 and 39.4
  gates' statement literals gain the hint. The 39.5 gate's header 12 row now expects the stream's text.

## [Pre-release — 2026-10-17] — Story 39.6: Message forensics docs, prompt and capstone

No tool, action, governance key, preset row, annotation, schema or environment variable is added, so no default state and
no tool count moves: the suite stays at 109 package tools (114 advertised), the Interoperability `core` roster stays at
12 runtime tools, the frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys) and `BOOTSTRAP_VERSION` stays
`2fd17b50a024`. The prompt pack goes from 12 to 13 prompts (the Interoperability server from 3 to 4).

### Added

- **The `find-patient-messages` prompt (title "Find Patient Messages").** It finds a patient's messages by a Search Table
  value, such as a medical record number. `patientId` is required; `from`, `to`, `searchTableClass` (default
  `EnsLib.HL7.SearchTable`) and `namespace` are optional. It reads the profile's data policy with
  `iris_server_profiles`, asks the user for the period when no `from` is given, searches with `iris_message_search`
  (`searchTable`, `PatientID`) in windows of at most 7 days, lists the header rows, and reads bodies with
  `iris_message_body` only when the user wants content. It calls reads only (both tools are enabled by default), its main
  path is in the Interoperability `core` preset, a `dataPolicy` argument can only tighten the profile's policy, and a
  withheld body or a refused lookup is reported, never read another way.
- **The skill `skills/find-patient-messages/SKILL.md`**, generated from the prompt: the skills pack is 13 skills.
- **A `tools/list` snapshot (DW-573).** `pnpm gen:tools-list-snapshot:check` compares the built servers with a committed
  snapshot of 114 entries over the five servers and writes nothing; it exits 1 when a listed tool's title, description,
  input schema or annotations changed or a listed tool vanished, and a tool that is not in the snapshot is reported and
  allowed. `pnpm gen:tools-list-snapshot --force` regenerates it, and is the sanctioned step for a change to a listed
  entry, an additive one included. The CLI refuses to run without a flag.

### Changed

- **`trace-message-flow` searches, reads and diagrams (AD-15).** Its description now names `iris_message_search`,
  `iris_message_body`, `iris_message_diagram` and `iris_production_logs`, and its steps run in this order: the hops of
  `iris_production_messages`; the header rows of `iris_message_search` (`headers`, in windows of at most 7 days); the
  bodies that matter through `iris_message_body` under the PHI data policy, with a withheld body's reason reported and
  the body never read another way; the diagram; and the logs of erroring items. Its name, title and arguments
  (`sessionOrHeaderId` required, `namespace` optional) are unchanged, and a test pins them. Its generated skill is
  regenerated.

### Documentation

- **Message forensics in the suite README.** A new subsection lists each `iris_message_search` action by its governance
  key and `iris_message_body`, each a read, enabled by default (and still enabled under the `read-only` preset), with the
  required window of at most 7 days, `limit` as an output cap only, paging, `notApplicable`, the effect of the data
  policy on each, how to restrict a key, and the two prompts. The Integration engineer row, the audit paragraph (which
  now names every governed tool and the declared PHI input `filters`), the prompts table (13 prompts, with the updated
  `trace-message-flow` and the new `find-patient-messages`) and the Backward Compatibility list (the snapshot) are
  updated.
- **The Interoperability README.** The intro, the `core` paragraph, the `IRIS_DATA_POLICY` row (default `redact`), a new
  PHI data policy section (the five channels in order, `iris_server_profiles` reporting `dataPolicy` and
  `dataPolicySource`, tighten-only), the audit fields, the note that `headers` is outside the policy, the Prompts table
  and a `DATA_POLICY_BLOCKED` row under Common Errors.
- **Two Tool Examples in the Interoperability README.** A `searchTable` lookup of a medical record number and an
  `iris_message_body` read under the default `redact` policy, each a read that is enabled by default. Their outputs were
  captured from the built servers on a synthetic fixture namespace, with the values verbatim and the rest trimmed.
- **`tool_support.md`, the client guides and the epic history.** `tool_support.md` has a Story 39.6 note and counts 13
  prompts (the Interoperability server 4). The `IRIS_DATA_POLICY` row of the Claude Code, Claude Desktop and Cursor
  guides also covers `iris_message_body` and the refusal of the `body` and `searchTable` actions under `block`.
  `docs/epic-summary.md` drops "so far" from Epic 39's tool count.
- **What the Epic 39 capstone shows.** The documents describe it as least exposure on synthetic messages: under the
  default `redact`, no body PHI value and no search filter value leaves through a Search Table lookup, a body read,
  the audit file or stderr. They make no claim of regulatory compliance.

### Tests

- **A capstone live gate, `epic39-capstone-gate.test.ts`, closes Epic 39.** It drives the built dev, admin and interop
  servers over the SDK client on a disposable namespace of synthetic HL7 messages: it seeds the traffic, searches
  the headers, finds a patient's messages by a Search Table value, and reads the bodies under `redact` and under `allow`.
  Under `redact` no body PHI value and no search filter value appears in any result, in the audit file or on stderr
  while the values the keep-list keeps survive; under `allow` the values appear. It compares the rows with a raw SQL
  oracle, asserts that the deployed `BOOTSTRAP_VERSION` is the shipped one, and removes everything it created.
- **`tools-list-snapshot.test.ts`** runs the snapshot comparison in the default suite, with unit rows for a changed,
  a new and a vanished tool.
- **The gates share their helpers (DW-561).** The helpers the live gates had each copied now live in the shared test
  modules (`process-gate-helpers.ts`, and `header-row-oracle.ts` for the SQL strings; a copy whose contract differs stays
  in its gate and is listed in the guard with its reason), and a default-suite test fails when a gate declares one of them again.
- **`story-39-6-doc-claims.test.ts`** pins the new documentation, the default state it gives at each point of use, this
  section and the changeset, and scans the new text for a compliance claim. The prompt tests pin both prompts' step
  order, their tools, and that neither carries a rule number or a repository path.

## [Pre-release — 2026-10-17] — Story 39.5: Message body reader

One tool is added, `iris_message_body`: the suite goes from 108 to 109 package tools (113 to 114 advertised), the
Interoperability server from 23 to 24 package tools (24 to 25 advertised), its `core` roster from 11 to 12 runtime tools,
and its `developer` roster to 25. The frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys).

### Added

- **`iris_message_body` reads message bodies by header ID.** It takes 1 to 20 `headerIds`, an optional `maxChars` (1 to
  1048576, default 10000), an optional `dataPolicy` and an optional `namespace`, and returns one item per ID in request
  order, duplicates included: the body class and ID, the body kind and the body rendered by kind. An HL7 v2 body is shown
  as ER7 text, an XML virtual document as XML, a persistent object as JSON (`%JSONExportToStream` when its class extends
  `%JSON.Adaptor`, otherwise a dump of its public properties), a stream or stream container as text, and a header with
  no body class as its literal value. Any other body is shown as its class and ID with a reason. Each shown text is cut
  at `maxChars` with `truncated`; an HL7 v2 body is read only whole, and a larger `maxChars` reads a longer one under
  `allow`. A header that does not exist is `{id, found: false, error: "Header <id> not found"}`. It is a read, enabled by
  default (one governance key, `iris_message_body`; `{"global":{"iris_message_body":false}}` restricts it), and it stays
  enabled under the `read-only` preset.
- **A new route, `POST /interop/message/body`, served by the new bootstrapped class `ExecuteMCPv2.REST.MessageBody`.**
  The request names which bodies IRIS may read (`bodyRead`: `kind`, `hl7` or `all`) and a text limit
  (`bodyTextMaxChars`), so a body the policy withholds never leaves IRIS. Every check of the request runs before the
  namespace switch and names the parameter.
- **It is the first consumer of body text under the PHI data policy.** Under `redact` (the default) IRIS returns the
  text of HL7 v2 bodies only, and the text goes complete and unsanitized through the redaction engine before it is sanitized and cut;
  every other body, and an HL7 v2 body over 65536 characters, is withheld with a reason. `block` withholds every body and
  IRIS returns the text of none; `allow` shows bodies as stored. A call's `dataPolicy` can only tighten the profile's policy, and a
  looser one is reported as `dataPolicyClamped: true`. Each body carries `bodyPolicy` and the result carries
  `dataPolicy: {policy, redacted, blocked}`. The tool declares `dataPolicy`, so every audit entry carries the policy and
  the counts, and body text never reaches the audit file or the console log.
- **`decideBodyPolicy` and `BodyPolicyPlan` in `@iris-mcp/shared`**: the policy's decision for one body, shared by the
  resend preview and the body reader.
- **A third pair in `TOOL_PAIRS`**: `iris_message_search` and `iris_message_body` are always visible together, in the
  `core` and `developer` presets.
- **The PHI data policy scope table lists `iris_message_body` as governed.**

### Changed

- **`Hl7Text` refuses a body over the cap before it serializes it (DW-577).** The new `MessageSearch.Hl7Size` sums the
  stored segment sizes of the message and of every nested batch child, stops once the sum passes the cap, and returns 0
  on failure; the existing check of the serialized length stays, and the outcomes of every body that fits are unchanged.
- **`MessageResend.ValidateHeaderIds` takes a maximum**, `pMax`, 100 by default; with the default its texts are
  byte-identical, and the body route passes 20.
- **The resend preview decides through `decideBodyPolicy`**; its output is unchanged.
- **`BOOTSTRAP_VERSION` moves `b6ec56073e29` to `2fd17b50a024`**, and the bootstrap embeds 32 classes instead of 31.
- **Counts.** The interop README and `tool_support.md` count 24 tools, the suite README 109 tools, and the roster tables
  and the measured `tools/list` payload table are re-measured.

### Tests

- A live gate reads a fixture of seventeen bodies of every kind through the built interop server, under `redact`,
  `block` and `allow`, with a recording proxy that keeps what the tool asked IRIS for and what IRIS sent; it checks the
  XML and JSON texts against recordings, the dump rules, the redacted HL7 texts against IRIS's own parser, a second
  namespace and a namespace with no Interoperability, the route's refusals, the audit file and the console log, and that
  `Hl7Size` equals the length IRIS serializes on every HL7 fixture (two batches included) and answers in under a quarter
  of the serialization time. `ExecuteMCPv2.Tests.MessageBodyTest` covers the renderers.

## [Pre-release — 2026-10-17] — Story 39.4: Search Table lookup

No tool, action or governance key is added, so no tool count moves (the suite stays at 108 package tools, 113
advertised) and the frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys). `iris_message_search:searchTable`
was declared in Story 39.1 and now works; it is a read, enabled by default, and is under the PHI data policy (default
`redact`) like `body`.

### Added

- **The `searchTable` action of `iris_message_search` finds messages by an indexed Search Table value.** It takes a
  required `searchTableClass`, the exact name of a compiled virtual-document Search Table class such as
  `EnsLib.HL7.SearchTable`, and `filters`: 1 to 10 conditions combined with AND, each `{property, op, value}`, with the
  operators and value rules of `body`; a value is at most 256 characters, which is all a Search Table stores. An HL7
  medical record number is `PatientID eq <MRN>`. It takes the scope options of `headers` (the required window of at
  most 7 days, `item`, `source`, `target`, `status`, `sessionId`, `errorOnly`, `limit`, the cursor and `namespace`) and
  an optional `bodyClass` that narrows the document class, and returns the same header rows, paged by the same cursor,
  never a Search Table or body value. The result also carries `dataPolicy: {policy, redacted: 0, blocked: 0}`. A
  message matches a value operator when it has at least one non-empty entry that satisfies it; `ne` matches when it has
  no entry equal to the value, and `isNull` and `notNull` test for the absence and presence of a non-empty entry. A
  value is normalized as the Search Table stores it for the property's type, an Integer, Numeric or Boolean property
  accepts only `eq`, `ne`, `isNull` and `notNull`, and a `String:CaseSensitive` property compares exactly.
- **No caller text becomes SQL.** The IRIS handler resolves each property, through IRIS's own `getPropsList`, to the
  integer PropId of its `Ens.Config.SearchTableProp` row and binds it, maps each operator from a closed list, takes the
  table from the class dictionary and binds every value and the page size as parameters. A class that is not a compiled,
  persistent Search Table subclass with a document class is refused (a custom Search Table, an abstract base, a document
  class, a name that is not exact), and so is a property the class does not define; that refusal lists the class's
  configured property names. Every refusal names the parameter, such as `filters[1].property`, and never the value, and
  every shape rule runs before the namespace switch. A namespace with no Search Table property answers `notApplicable`.
- **`searchTable` is under the PHI data policy.** Under `block` it is refused with
  `{code: "DATA_POLICY_BLOCKED", action: "searchTable", policy: "block"}` before any IRIS call; under `redact` and
  `allow` it runs. `filters`, already a declared PHI input, is written as `"[REDACTED]"` in the audit log under `redact`
  and `block`.

### Changed

- **The tool's `dataPolicy.actions` becomes `["body", "searchTable"]`**, so a `searchTable` audit entry carries the
  additive `dataPolicy` field as a `body` entry does.
- **The search route's `action` text lists all three actions.** A request with an unknown action is refused with
  `Parameter 'action' must be one of: headers, body, searchTable`.
- **`filters` on the `headers` action is refused naming both actions**: `'filters' applies only to the body and
  searchTable actions.` And `searchTableClass` is refused on `headers` and `body`, on the tool and on the route, instead
  of being ignored.
- **`searchTable` no longer answers `NOT_IMPLEMENTED`**, and no tool returns that code now; it stays in the catalog.
- **The PHI data policy scope table lists `iris_message_search` as governed for `body` and `searchTable`.**
- **`BOOTSTRAP_VERSION` moves `f7b0868c95d0` to `b6ec56073e29`**; the bootstrap still embeds 31 classes.
  `MessageSearch.BodyFilterShape` and `BodyTable` gain optional parameters, and `BodyStatement` can emit a statement
  with no joined table; with their defaults they emit exactly the text they did before. Every `headers` and `body`
  request in the capture list answers byte for byte as it did, pinned by a capture taken on `f7b0868c95d0`; the
  requests changed above (the route's `action` text, `filters` on `headers`, `searchTableClass` on `headers` or `body`)
  are the exceptions. `resendFiltered` is unchanged.

### Tests

- An injection fuzz drives the search route directly against disposable namespaces, with write-shaped payloads (a
  statement that calls a function incrementing a global), a side-effect oracle, a TypeScript oracle for results and an
  echo oracle; a hand-written `IN` / `NOT IN` query over the search table is the oracle for every operator on every
  kind of property, a synthetic HL7 message is found by its medical record number, a second namespace with different
  PropIds and a namespace with no Search Table are searched too, the plan of every statement the route prepared is read
  back from the statement index, and the audit file, the console log and every response are checked for a marker.
  `ExecuteMCPv2.Tests.MessageSearchTableTest` covers the statement builders over system classes.

## [Pre-release — 2026-10-16] — Story 39.3: Message body content search

No tool, action or governance key is added, so no tool count moves (the suite stays at 108 package tools, 113
advertised) and the frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys). `iris_message_search:body`
was declared in Story 39.1 and now works; it is a read, enabled by default, and is the first action to return
`DATA_POLICY_BLOCKED` under the PHI data policy (default `redact`).

### Added

- **The `body` action of `iris_message_search` finds messages by what their bodies hold.** It takes a required
  `bodyClass`, the exact name of a persistent body class (only headers of exactly that class match), and `filters`: 1 to
  10 conditions combined with AND, each `{property, op, value}`. `property` is the exact, case-sensitive name of one
  property of the class; `op` is `eq`, `ne`, `lt`, `le`, `gt`, `ge`, `contains`, `startsWith`, `isNull` or `notNull`;
  `value` is a string of 1 to 1024 characters, a number or a boolean. It takes the scope options of `headers` (the
  required window of at most 7 days, `item`, `source`, `target`, `status`, `sessionId`, `errorOnly`, `limit`, the cursor
  and `namespace`) and returns the same header rows, paged by the same cursor, never a body value. The result also
  carries `dataPolicy: {policy, redacted: 0, blocked: 0}`.
- **No caller text becomes SQL.** The IRIS handler resolves each property through the class dictionary to its compiled
  `SqlFieldName` and writes it as a delimited identifier, maps each operator from a closed list to a fixed fragment,
  takes the body table from the dictionary, and binds every value and the page size as parameters. A property with no
  column is refused (a list or array collection, an embedded object, a relationship, a multidimensional property, a
  transient or calculated property that is not SQL-computed), and a stream property accepts only `isNull` and
  `notNull`. Every refusal names the parameter, such as `filters[2].op`, and never the value, and every shape rule runs
  before the namespace switch.
- **`DATA_POLICY_BLOCKED` is returned for the first time.** Under the `block` data policy, set per profile, the `body`
  action is refused with `{code: "DATA_POLICY_BLOCKED", action: "body", policy: "block"}` before any IRIS call. Under
  `redact` and `allow` it runs. `filters` is a declared PHI input, so under `IRIS_AUDIT_LOG_PARAMS` the audit log writes
  it as `"[REDACTED]"` under `redact` and `block`.

### Changed

- **The search route's `action` text lists both actions.** A request with an unknown action is refused with
  `Parameter 'action' must be one of: headers, body`.
- **`filters` on the `headers` action is refused, on the tool and on the route**, instead of being ignored: a dropped
  filter would return unfiltered results. Before this release the key did not exist, and the tool's schema stripped it.
- **`searchTable` still answers `NOT_IMPLEMENTED`, now with `availableActions: ["headers","body"]`.** Its message
  follows them: "Use the 'headers' or 'body' action." (it was "Use the 'headers' action.").
- **`BOOTSTRAP_VERSION` moves `d440a659ba1e` to `f7b0868c95d0`**; the bootstrap still embeds 31 classes.
  `MessageSearch.HeaderWhere` takes an optional alias for a joined statement and, with none, emits exactly the text it
  did before; a `headers` request answers byte for byte as it did, pinned by a capture taken on `d440a659ba1e`.
  `resendFiltered` is unchanged.

### Tests

- An injection fuzz drives the search route directly against disposable namespaces, with write-shaped payloads
  (a statement that calls a function incrementing a global), a side-effect oracle, a TypeScript oracle for results and
  an echo oracle; a hand-written JOIN is the oracle for every operator on every kind of property, a second namespace
  with a different body class and a namespace without Interoperability are searched too, and the audit file, the
  console log and every response are checked for a body marker. `ExecuteMCPv2.Tests.MessageBodySearchTest` covers the
  statement builders over system classes.

## [Pre-release — 2026-10-16] — Story 39.2: PHI data policy

No tool, action or governance key is added, so no tool count moves (the suite stays at 108 package tools, 113
advertised) and the frozen governance baseline stays at hash `1e62c5ad5bf7` (141 keys). One existing output changes by
default, as the Project Lead sanctioned (L-2): the `iris_message_resend` preview. `IRIS_DATA_POLICY=allow` restores it
exactly.

### Changed

- **The `iris_message_resend` preview shows less of a message body by default.** Under the new default data policy
  `redact`, the body summary of a stream body (the first ~1 KB of text) and of every other non-HL7 body is withheld, with
  `bodySummary: ""` and a reason in the item's `bodyPolicy`; an HL7 v2 body keeps today's class-name note,
  `(non-stream body; class=EnsLib.HL7.Message)`, and no HL7 body text is requested from IRIS or shown. Each found item
  gains `bodyKind` and `bodyPolicy`, and the result gains `dataPolicy: {policy, redacted, blocked}` and one trailing
  text line. A header with no readable body (a missing class, a literal body, a body that does not open) has the outcome
  `none`. With the policy set to `allow`, the request and the result are today's, with none of the new fields; `block`
  withholds every body. This is the one sanctioned AD-15 change of the story; it is named here with the story.
- **`BOOTSTRAP_VERSION` moves `6dcdd238c792` to `d440a659ba1e`**; the bootstrap still embeds 31 classes. The preview route
  accepts the optional request fields `bodyDetail` (`kind` or `text`) and `bodyTextMaxChars` (1 to 1048576), validated
  before the namespace switch; a request without them gets today's response. `MessageResend.PreviewOne` takes its type
  label from `MessageSearch.TypeLabel` (DW-575), with the same output.

### Added

- **A per-profile PHI data policy: `block`, `redact` or `allow`, default `redact`.** It resolves for each profile, taking
  the first value found: the `dataPolicy` field of the profile's `IRIS_PROFILES` entry, the new operator variable
  `IRIS_DATA_POLICY`, the governance file's `dataPolicy.profiles.<name>`, its `dataPolicy.global`, then `redact`. A value
  on the `default` entry applies to `default` only. `IRIS_GOVERNANCE` rejects a `dataPolicy` key and names the right
  channels; a malformed value fails startup naming the channel; an unknown profile name under `dataPolicy.profiles` only
  warns. `iris_server_profiles` reports `dataPolicy` and `dataPolicySource` for every profile. A call can only tighten the
  operator's policy (`tightenDataPolicy`); no tool takes a policy parameter yet.
- **The audit log records the policy.** An entry for a governed call carries `dataPolicy: {policy, redacted, blocked}`
  (counts only), `outcome` keeps `ok`, `error` and `denied`, and a tool declares its PHI-bearing inputs on its
  `ToolDefinition` (`dataPolicy.phiInputs`): under `IRIS_AUDIT_LOG_PARAMS` those values are written as `"[REDACTED]"`
  under `redact`, under `block` and for an unknown profile. Message-body content never reaches the audit file or the
  console log.
- **An HL7 v2 (ER7) redaction engine in `@iris-mcp/shared` (`redactHl7`), with no tool consumer until Story 39.5.** It is
  fail-closed: it keeps a reviewed list of non-identifying fields per segment and redacts every other field, every field
  of a segment nobody reviewed and every field of a Z-segment, preserving segment order, terminators and separators. It
  refuses a text holding a line whose name is not a reviewed segment, an HL7 v2 segment of versions 2.1 to 2.8.2 or a
  Z-segment (such as a line a raw line feed splits off a free-text field), and a name alone of an unreviewed segment. The
  list and a separate Safe Harbor inventory (45 CFR 164.514(b)(2)(i), reviewed 2026-10-16) are tested to be disjoint. The
  new IRIS-side classifier `MessageSearch.BodyKind` decides a body's kind from its class alone.
- **The refusal code `DATA_POLICY_BLOCKED`** joins the catalog, for the tools of Stories 39.3 and 39.4.
- **A classification of every tool of the suite** (109 names) as governed, residual or not applicable, as of 2026-10-16,
  in `tool_support.md`: only the resend preview is governed; `iris_sql_execute`, `iris_global_get`,
  `iris_production_logs`, `iris_message_diagram` and the other residual tools can still return body-derived text and are
  restricted through their governance keys.
- The data policy reduces exposure of message-body data; it is not a compliance certification.

### Tests

- **A live gate on a disposable namespace** drives the built interop server through `redact`, `block`, `allow`, a
  profile of its own and the audit log, and checks the preview against a capture taken before the change. It also covers
  the executing path of `resendFiltered` (DW-570) against a production started and stopped in the scratch namespace.

## [Pre-release — 2026-10-16] — Story 39.1: Message header search

One tool is added, `iris_message_search`: the interop server goes from 22 to 23 package tools (24 advertised) and the
suite from 107 to 108 package tools (113 advertised). Its three governance keys, `iris_message_search:headers`, `:body`
and `:searchTable`, are reads and are enabled by default. The frozen governance baseline stays at hash `1e62c5ad5bf7`
(141 keys). No existing route changes except `resendFiltered`, whose dry runs and refusals a live gate replays byte for
byte against a capture taken before the change.

### Added

- **`iris_message_search` (interop, read-only).** It searches message headers without enabling a write, which until now
  needed the dry run of `iris_message_resend` `resendFiltered`, a default-disabled write. The `action` enum is fixed:
  `headers` returns paged header rows for a window you must name (`from` required, `to` defaulting to now, at most 7
  days; no whole-namespace mode), filtered by `item` (source or target), `source`, `target`, `status`, `sessionId`,
  `bodyClass` and `errorOnly`; `body` and `searchTable` return the new `NOT_IMPLEMENTED` refusal, with no IRIS call, until
  Stories 39.3 and 39.4. A row never carries body content, `ErrorStatus` or `Description`. Times go in as ISO 8601 with
  `Z` or an offset (a time with no zone is refused) and come out as UTC ISO 8601 with a `...Raw` sibling. Results are
  ordered by `TimeCreated` then `ID` and paged by a keyset cursor: `limit` is 100 by default and 500 at most, an output
  cap and not timeout protection, and only a page with `hasMore: true` carries `nextCursor`. A namespace without
  Interoperability returns `notApplicable: true` with a `reason`. Every filter is matched by equality and bound as a
  parameter; the item, source, target and body-class names compare without regard to case, as `Ens.MessageHeader` stores
  them. New route `POST /interop/message/search` and handler `ExecuteMCPv2.REST.MessageSearch`.
- **The refusal code `NOT_IMPLEMENTED`** joins the catalog in `@iris-mcp/shared`: the requested action is declared but
  not available in this version.

### Changed

- **The interop `core` preset gains `iris_message_search`** (10 to 11 runtime tools) and `developer` includes it (23 to
  24); `iris_message_search` is the entry of the search, read and diagram loop, and the read-only way to find messages
  while resend stays disabled.
- **`resendFiltered` builds its WHERE clause from the shared helper `MessageSearch.HeaderWhere`.** Its guards, error
  texts, statement shapes and response are unchanged; a live gate replays 20 requests (dry runs and guard refusals)
  against a capture taken before the extraction and compares the raw response bodies. The path that resends, which needs
  a running production, is exercised by `MessageResendLiveTest` only, and this story does not run it.
- **`BOOTSTRAP_VERSION` moves `089f8f0a62b2` to `6dcdd238c792`** and the bootstrap embeds 31 classes instead of 30.

### Tests

- **A disposable-namespace harness for live Interoperability gates.** `interop-namespace-fixture.ts` creates and removes
  scratch namespaces with their databases, maps `Ens` and `EnsLib` to ENSLIB so `Ens.MessageHeader` works, seeds
  synthetic headers dated 2001-02-03 UTC, and reports anything left behind. The new gate checks every row of the search
  against a hand-written SQL oracle in two namespaces and the not-configured case, and replays the `resendFiltered`
  requests byte for byte.

## [Pre-release — 2026-10-16] — Story 39.0: Epic 38 deferred cleanup

No tool, action, governance key, preset row or prompt is added or removed, and no count moves: the dev server stays at
31 package tools (32 advertised), the suite at 107 package tools (112 advertised), and there are 12 prompts. The frozen
governance baseline stays at hash `1e62c5ad5bf7` (141 keys), and `BOOTSTRAP_VERSION` stays `089f8f0a62b2` (no IRIS-side
class changes). A valid governance document starts a server, and runs every `iris-mcp-governance` command, exactly as
before.

### Added

- **A governance key that names nothing is reported (DW-565).** A key inside `global` or a profile that is none of a
  tool's keys used to be accepted silently and did nothing: a typo such as `iris_doc_putt`, a bare name for a per-action
  tool (`{"global": {"iris_doc_edit": false}}` leaves the default-enabled `iris_doc_edit:apply` enabled), an action on a
  single-operation tool (`iris_doc_put:apply`) or an action the tool does not have. Each server now logs one `[WARN]` per
  such key for a tool it registers (a tool hidden by a visibility preset counts as registered), in `IRIS_GOVERNANCE` and
  in the file `IRIS_GOVERNANCE_FILE` names. The message names the key, the layer and the keys to use instead, and never
  the value. The server still starts, and the effective policy is unchanged. A key whose tool the server does not
  register logs nothing, because one document serves all five servers: that includes a misspelled tool name such as
  `iris_doc_putt`, which only `check` reports. The new `iris-mcp-governance check [--file <path>]
  [--root <path>] [--json]` command checks every key in `IRIS_GOVERNANCE` and in the resolved file against the whole
  suite's key universe (the keys `universe` lists) and exits 1, with one message per key, when a key matches nothing.
  `check` is a command of the `iris-mcp-governance` bin, not an MCP tool.

### Fixed

- **The `type` description of `iris_doc_list`, `iris_package_list` and `iris_doc_export` no longer offers `'cls'` for
  category CLS (DW-567).** Atelier answers category CLS with any type but `*` with HTTP 400. The three tools now share
  one description: RTN takes `mac`, `int`, `inc`, `bas`, `mvi` or `mvb`, or a comma list such as `mac,inc`; CLS takes no
  type filter; with category `*`, `cls` lists only classes. This is a description change only: no tool refuses a
  category-and-type pair on the client side. The README's `tools/list` payload rows for `@iris-mcp/dev` are re-measured.

### Tests

- **One environment harness for the default test runs (DW-543).** The `makeEnvHarness` test helper had been copied into 43
  test files, and the copies cleared different subsets of the variables a server reads at startup, so a developer shell
  with `IRIS_GOVERNANCE`, `IRIS_TOOLS_PRESET` or `LOG_LEVEL` set turned dozens of test files red across six packages.
  There is now one harness and one setup scrub under `packages/shared/src/__tests__/` (never published), the
  `vitest.config.ts` of shared, dev, admin, interop, ops, data and `@iris-mcp/all` runs the scrub before each test file
  (client-config's default run was already green under a hostile shell, so its config is unchanged), all 43 copies use
  the harness, and a roster test in `@iris-mcp/all` fails, naming the variable, when source reads a variable the roster
  does not list.

## [Pre-release — 2026-10-16] — Story 38.7: Epic 38 burn-down

No tool, action, key or preset row is added or removed, and no tool, prompt or governance-baseline count moves. Each
change below that alters an existing behavior is a sanctioned one (orchestrator decisions #17 to #19; see AD-8 and AD-15
of the architecture spine); every other existing input keeps its result byte for byte.

### Changed

- **A governance key or layer outside `global` and `profiles` now fails startup (DW-554; orchestrator decision #19).** In
  `IRIS_GOVERNANCE`, or in the file `IRIS_GOVERNANCE_FILE` names, a flat tool key such as `{"iris_doc_put": false}`, a
  top-level profile such as `{"prod": {...}}` and a misspelled layer such as `"globals": {...}` used to be accepted and
  silently ignored, so the policy the operator wrote did not apply. The server now exits 1 before any IRIS traffic, with
  an error that names the variable (and the file path), the key and the documented shape, and never echoes the value. A
  key is rejected when its name starts with `iris_` (in any letter case) or its value is a boolean or an object. Plain
  metadata keys with a string, number, null or array value, such as `comment` and `version`, stay valid and are ignored.
  The `iris-mcp-governance` commands `set`, `unset` and `validate` fail with the same message and leave the file as it was.
  A profile name under `profiles` that is not a configured profile does not fail startup: it logs one `[WARN]` per name,
  and its overrides apply to no connection.
- **`iris_production_manage` `delete` refuses a class that is not a production (DW-533).** It used to delete any class
  whose name it was given. It now deletes only a production class (a compiled class that extends `Ens.Production`, or a
  class saved but not compiled that has `Ens.Production` among the comma-separated pieces of its `Super`), and answers
  any other class with `Class 'X' is not a production class (it does not extend Ens.Production), so nothing was deleted.
  Name a production class.` as an error; the class and any same-named `Ens.Config.Production` row stay. The IRIS-side
  handler `ExecuteMCPv2.REST.Interop` changes, so `BOOTSTRAP_VERSION` moves from `d352a6a32158` to `089f8f0a62b2` and the
  first server start after the upgrade redeploys the classes.
- **`iris_doc_get` without a line range returns an error when IRIS answers a soft error (DW-542).** A document IRIS
  cannot read (for example a name with no document type, such as `ExecuteMCPv2.Utils`) comes back as HTTP 200 with
  empty content and a `status` text. The tool used to return that as data; it now returns `isError: true` with the text
  `Document 'X' could not be read in namespace 'N': <status>. Check the document name and namespace, then retry.`, as the
  ranged read already did. A result with an empty `status` is unchanged.
- **A non-empty `modifiedSince` on `iris_doc_list`, `iris_doc_export` and `iris_package_list` is refused (DW-528, and
  DW-529 with it).** IRIS cannot filter documents by modification time: the change list that the old code called works
  from a database hash and writes journal bookkeeping. The call now returns `isError: true`, no code and no request
  (`modifiedSince is not supported, so nothing was listed|exported|counted: ...`), with the advice to compare the `ts` of
  the documents `iris_doc_list` returns. An absent or empty `modifiedSince` is unchanged, and the parameter stays in the
  schemas. The tool descriptions and READMEs no longer promise the filter.
- **The VS Code launcher clears `MCP_TRANSPORT` in the servers it starts (DW-539).** It spawns only stdio servers, and a
  server refuses any other configured transport at startup, so an `MCP_TRANSPORT=http` in the editor's own environment
  stopped every server it started. The definition environment now carries `MCP_TRANSPORT: null`, which removes it.

### Fixed

- **`iris_doc_load` with `ignoreConflict: false` replaces an existing document (DW-549; the Story 38.3 `iris_doc_put`
  precedent, orchestrator decision #7).** Atelier answers a put to an existing document that carries no version token with
  a 409, so every existing file failed. The tool now repeats the save once with `If-None-Match: <ts>` from the 409, so a
  file whose document already exists is overwritten unless the document changes while it is being saved; then that file
  fails with `DOCUMENT_CONFLICT` (nothing stored, no third request) and the other files continue. A new document, the
  default `ignoreConflict: true` and a 409 with no readable document behave as before.
- **`iris_env_promote` `execute` reads the status of a document write (DW-530).** A target write that IRIS refuses inside
  an HTTP 200 answer (a non-empty `result.status`) used to count as written and went on to compile. The step now fails
  with `IRIS reported an error after the write of 'X' to the target: <status>. The document may have been saved on the
  target; check it with iris_doc_get before running iris_env_promote again.`, and execution halts like it does for a
  failed write.
- **The text of a rows-affected cap refusal no longer overclaims (DW-558).** It said `Its row changes were undone.`; it now
  says `Its row changes were undone, except in storage that is not journaled, such as a table stored in IRISTEMP.` The
  rest of the text and the structured result are unchanged.
- **Internal:** the production-delete state guard is one tested seam (DW-531); the two dev live gates that ended with a
  cleanup test case assert that nothing is left in `beforeAll` and `afterAll` instead, and pass in any test order
  (DW-556); and the `@iris-mcp/all` default suite runs its files one at a time, with a guard that observes it (DW-562).

## [Pre-release — 2026-10-16] — Story 38.6: Editing and SQL safety docs, prompt and capstone

### Added

- **Prompt and skill `edit-and-test-class` (`@iris-mcp/dev`, dev 4 → 5 prompts, suite 11 → 12; no tool, key or preset
  row is added).** It walks the in-place edit loop for a class already in IRIS: a ranged `iris_doc_get`, a guarded
  `iris_doc_edit` (`apply`, with `expected` built from the read, one line break after every line), a retry of a
  `STALE_CONTENT` refusal with `mismatches[].current`, `iris_doc_compile`, then `iris_execute_tests` with a check of
  `total` against the number of `Test*` methods. Arguments: `className` and `change` (required), `testClass` (optional;
  when omitted the model finds the test class that covers the class, or asks). Every tool on its main path is in the
  dev `core` preset. The skill is generated into `skills/edit-and-test-class/SKILL.md`.
- **The Epic 38 capstone gate** (`epic38-capstone-gate.test.ts`, `@iris-mcp/all`, in the default suite and in the
  prepublish gate roster): it drives the built dev server over stdio and checks ranged reads, a guarded edit, the
  `STALE_CONTENT` retry, `STORAGE_DROPPED`, the read-only preset and `SQL_ROWS_AFFECTED_CAP` against the live IRIS,
  with the raw Atelier API as the oracle. It, and the Story 38.4 and 38.5 wire gates, first assert that the deployed
  `ExecuteMCPv2` classes carry the `BOOTSTRAP_VERSION` of the built shared dist (DW-559).

### Changed

- **`iris_doc_edit` `STALE_CONTENT`: `mismatches[].current` gains one trailing line break (DW-552; orchestrator
  decision #11).** It was the addressed lines joined with `\n`; it is now that text plus one `\n`, so it parses back to
  exactly the addressed lines for every range, including a range that ends in an empty line, and can be passed back as
  `expected` unchanged. The field shipped in Story 38.4 of this unreleased epic; the refusal's text block and every
  other field are unchanged.
- **The running hint of `iris_execute_tests` and its description name `iris_sql_query`, not `iris_sql_execute`, for the
  manual `%UnitTest_Result` query (DW-555).** The read-only preset blocks `iris_sql_execute` and runs `iris_sql_query`.
  The `deploy-and-test-class` prompt and skill say the same.
- **`deploy-and-test-class` prompt and skill:** a class with no local source file is fixed in place (ranged
  `iris_doc_get`, `iris_doc_edit`, `iris_doc_compile`); a class with a local source keeps the edit-on-disk route. The
  two internal rule citations are gone from the text.
- **The `@iris-mcp/all` prepublish gate runs its files one at a time (`--no-file-parallelism`)**, because three gates
  now spawn dev servers that bootstrap the same shared instance.

### Documentation

- A new "Agent code editing" section of the root README covers ranged reads, the `iris_doc_put` existing-document save
  and Storage guard (`allowStorageRegeneration`, default `false`), `iris_doc_edit` (`apply` enabled by default,
  `regenerateStorage` disabled by default) and a table of the refusal codes (`STALE_CONTENT`, `DOCUMENT_CONFLICT`,
  `STORAGE_DROPPED`, `SQL_READ_ONLY`, `SQL_ROWS_AFFECTED_CAP`: what happened, what to do).
- The default state of every Epic 38 item is now stated on each surface that lists it: the root and dev READMEs and
  `tool_support.md` (the `iris_doc_get` range, the `iris_doc_put` guard, the `iris_doc_edit` `current` retry, the three
  `iris_sql_execute` defaults, and `IRIS_SQL_READ_ONLY` and `IRIS_SQL_MAX_ROWS_AFFECTED` as global variables with no
  per-profile key whose malformed value fails startup).
- The Claude Code, Claude Desktop and Cursor guides list `IRIS_SQL_READ_ONLY` and `IRIS_SQL_MAX_ROWS_AFFECTED`, cover
  both SQL tools, and say queries under the read-only preset go through `iris_sql_query`. The VS Code launcher README
  lists both variables and `IRIS_TEST_TIMEOUT` among the variables it passes through untouched.
- The prompt pack is 12 prompts (dev 5), and the `tools/list` payload table is re-measured.

## [Pre-release — 2026-10-15] — Story 38.5: SQL write safety

### Added

- **`iris_sql_query` (`@iris-mcp/dev`, dev 30 → 31 tools, suite 106 → 107).** Runs a SQL query (SELECT) and returns
  `{columns, rows, rowCount}`; with `countOnly` it returns `totalCount` and transfers no rows. It always runs read-only:
  any other statement, `CALL` included, is refused before it runs, and the query runs inside a transaction that is always
  rolled back. Its governance key `iris_sql_query` is a `read`, **enabled by default**, and stays enabled under the
  read-only preset, which blocks the frozen-baseline write `iris_sql_execute`. It declares the parent key
  `iris_sql_execute`: when an operator explicitly disables `iris_sql_execute`, `iris_sql_query` is disabled too
  (`inheritedFrom`), unless `iris_sql_query` is set explicitly. The frozen baseline (`1e62c5ad5bf7`, 141 keys) is
  unchanged. Both tools state that read-only is statement-level read-only, not side-effect-free: a rollback does not undo
  `$INCREMENT`/`$SEQUENCE` counters (row ID counters included), process-private or IRISTEMP globals, changes made with
  `%NOJOURN` by a function, procedure or trigger the statement runs, work that parallel query worker processes do
  (`%PARALLEL`), `JOB` or device output, other external effects, or a function, procedure or trigger that starts, commits or rolls back a transaction; a capped statement that
  is rolled back leaves the same effects.
- **`iris_sql_execute` parameters (defaults in brackets).** `readOnly` (`false`): only queries run. `maxRowsAffected` (no
  cap; `0` is a dry count): an INSERT, UPDATE or DELETE that changes more rows is rolled back; under a cap only SELECT,
  INSERT, UPDATE and DELETE run, because those are the statements whose affected rows IRIS counts (the count is the
  statement's own row count: rows that triggers, cascades or functions change are not counted). Under a cap, an INSERT,
  UPDATE or DELETE whose text contains the `%NOJOURN` keyword (journaling off, so the rollback could not undo it) is
  refused with `SQL_ROWS_AFFECTED_CAP` before it runs and writes nothing; the match is on the text, so `%NOJOURN` in a
  comment or a string also refuses, and it never admits a statement. `countOnly` (`false`).
- **Operator variables.** `IRIS_SQL_READ_ONLY` (`true` or `false`; unset by default) forces every `iris_sql_execute` call
  read-only. `IRIS_SQL_MAX_ROWS_AFFECTED` (a non-negative integer; unset by default) is a ceiling no call can raise. A
  call parameter can only tighten either one. Both are global: every profile inherits them. A malformed value fails
  startup naming the variable.
- **Result fields.** `rowsAffected` on an INSERT, UPDATE or DELETE result (`-1` for `TRUNCATE TABLE`); `totalCount` for
  `countOnly`; `readOnlyForced: true` when `IRIS_SQL_READ_ONLY` forced a call; `maxRowsAffectedCapped: true` when the
  operator ceiling was the effective cap on an INSERT, UPDATE or DELETE. Every pre-existing field is unchanged.
- **Refusal codes `SQL_READ_ONLY` and `SQL_ROWS_AFFECTED_CAP`** in the `REFUSAL_CODES` catalog. `SQL_READ_ONLY`:
  `{code, namespace, statementType, readOnlySource}` (`readOnlySource` is `parameter`, `operator` or `tool`).
  `SQL_ROWS_AFFECTED_CAP`: `{code, namespace, statementType, maxRowsAffected, capSource}` when the statement was not run,
  and the same plus `rowsAffected` (after `statementType`) when it was rolled back (`capSource` is `parameter` or
  `operator`).
- **Route `POST /dev/sql/execute` (`ExecuteMCPv2.REST.Sql`).** It prepares the statement once, classifies it by its
  statement type (by keyword only for the refuse-only `%NOJOURN` check above), applies the controls inside IRIS and
  executes the same statement in the same request. A transaction it opens is rolled back to the level it found on every
  exit path, and a statement that changes that transaction is reported as an error, also when the statement then fails.
  An outcome the tool does not know (a newer deployed `ExecuteMCPv2.REST.Sql`) is reported as an error, never as an
  empty result. Bootstrap: 29 → 30 classes; `BOOTSTRAP_VERSION` `3af8ca401e7c` → `d352a6a32158` (the value moves with every change to
  an ExecuteMCPv2 class).
- A live gate (`sql-safety-live-gate.test.ts`, in the `@iris-mcp/dev` prepublish gate roster) drives both tools against a
  real IRIS, including a serializer pin against the Atelier `action/query` rows.

### Changed

- **`iris_sql_execute` runs through the ExecuteMCPv2 SQL route instead of the Atelier `action/query` route** (every
  call, one serializer; orchestrator decision #12). Its rows are unchanged. A SQL error still carries the SQLCODE and
  the IRIS message, but its text now names `/api/executemcp/v2/dev/sql/execute` and reads `ERROR #5001: SQLCODE: -51
  Message: ...`. The tool now needs the bootstrapped ExecuteMCPv2 service, like `iris_execute_command`.
- **`@iris-mcp/dev` `core` preset: 14 → 15 runtime tools (13 → 14 package tools).** Querying is part of the everyday
  debug loop, and under the read-only preset `core` would otherwise have no way to query. `developer` also includes
  `iris_sql_query`: 32 runtime tools. The target of about 13 runtime tools per server is a guideline (L-4).

## [Pre-release — 2026-10-15] — Story 38.4: Surgical line edit tool

### Added

- **`iris_doc_edit` (`@iris-mcp/dev`, dev 29 → 30 tools, suite 105 → 106).** Changes a few lines of an existing class,
  routine or include file without resending the whole document. The agent reads the exact lines with a ranged
  `iris_doc_get` and sends `insert`, `delete` and `replace` edits in the same line numbering. Every edit carries the
  `expected` text of the lines it changes. The tool reads the document once, checks every edit, applies them all
  bottom-up and saves once with `If-None-Match` set to the version it read: a concurrent change is a
  `DOCUMENT_CONFLICT`, never retried, and no `ignoreConflict` exists. It answers from a re-read, never from the edited
  text (IRIS reformats class source on save): `unifiedDiff` (3 context lines), an excerpt per edit (3 context lines on
  each side), `totalLines` and `ts`, and it never returns the whole document. It does not compile; the text says to run
  `iris_doc_compile`. An edit whose result equals the stored text saves nothing (`changed: false`).
- **Governance keys and default states.** Two new post-foundation keys (the frozen baseline `1e62c5ad5bf7`, 141 keys, is
  unchanged):
  - `iris_doc_edit:apply` is a `write` that ships **enabled by default** (the `defaultEnabled` marker; Project Lead
    decision S-3: every edit is guarded by `expected`, the save is version-checked, and a class edit that would drop a
    Storage definition is refused). It is the second holder of that closed list, after `iris_production_control:clean`.
    Disable it with `{"global": {"iris_doc_edit:apply": false}}`, by disabling `iris_doc_put`, or with the read-only
    preset.
  - `iris_doc_edit:regenerateStorage` is a `write` that is **disabled by default**: the same edits without the Storage
    guard, for an operator who accepts that IRIS generates new storage at the next compile.
- **Parent keys (AD-4, AD-6).** `ToolDefinition` gains an optional `parent` (the existing governance key whose capability
  a new tool re-exposes). When the parent's first explicit setting, in cascade order, is `false`, every key of the child
  seeds disabled; an explicit setting on the child still wins, and the inherited disable sits above the preset seed.
  `iris_doc_edit` declares the parent `iris_doc_put`. The cascade is now
  `env.profile ?? env.global ?? file.profile ?? file.global ?? inheritedDisable ?? presetSeed ?? defaultSeed`, and with no
  parent explicitly disabled every existing key's effective value, `configSource` and denial text is byte-identical to
  before.
  - `configSource` gains the value `parent` (in `iris_server_profiles`, the governance resource and `iris-mcp-governance
    universe`).
  - A denial inherited from a parent carries `inheritedFrom: "<parent key>"` after `server` and the text suffix
    ` (inherited from '<parent>')`; `presetApplied` is not set when the parent caused it. The audit log schema is
    unchanged (`inheritedFrom` is not copied into it).
  - `@iris-mcp/shared` exports `buildParentKeys`, `assertParentKeysKnown`, `inheritedParentDisable` and the type
    `ParentKeys`; `effective`, `configSource`, `getEffectivePolicy`, `getEffectiveConfigSources` and
    `computeServerDiscovery` take a trailing optional `parentKeys` (default empty). Registration fails fast when a
    `parent` names an unknown key, one of the tool's own keys, or a key that itself has a parent, or when a tool that
    owns a baseline key declares one.
- **Refusal code `STALE_CONTENT`** in the `REFUSAL_CODES` catalog: `{ code: "STALE_CONTENT", name, namespace, ts,
  totalLines, mismatches: [{ edit, op, startLine, endLine, current }] }`, listing every edit whose `expected` text does
  not match the document now, with the current text. `iris_doc_edit` also returns `STORAGE_DROPPED` and
  `DOCUMENT_CONFLICT` with the texts and fields of Story 38.3 (the remedy of the first names `regenerateStorage`).
- **`@iris-mcp/shared` line utility (`lines.ts`).** New exports `splitLines`, `joinLines`, `textToLines`, `alignLines`,
  `unifiedDiff`, `DIFF_CONTEXT_LINES` and `MAX_DIFF_DISTANCE`. `unifiedDiff` follows the `diff -U3` conventions (a
  hand-written Myers diff, no new dependency; a live-captured `diff` oracle pins its output); more than
  `MAX_DIFF_DISTANCE` (2000) changed lines are reported as one change.
- A live gate (`doc-edit-live-gate.test.ts`, in the `@iris-mcp/dev` prepublish gate roster) drives the tool against a real
  IRIS, and a cross-package test (`default-enabled-holders.test.ts`) pins the closed lists of `defaultEnabled` holders
  and `parent` declarations.

### Changed

- **`@iris-mcp/dev` `core` preset: 13 → 14 runtime tools (12 → 13 package tools).** `iris_doc_edit` is in the everyday
  authoring loop (ranged read, edit, compile, test) and replaces whole-document rewrites. The target of about 13 runtime
  tools per server is a guideline, not a hard limit (L-4, Project Lead decision 2026-10-14). `developer` also includes
  it: 31 runtime tools.
- **New `TOOL_PAIRS` member `iris_doc_get` / `iris_doc_edit`:** the two are always co-visible in every preset.
- Internal, with byte-identical results: `iris_doc_put` and `iris_doc_load` split text through the shared `splitLines`, and
  `iris_doc_get`'s ranged read shares its readable/binary check with `iris_doc_edit`. Their behavior, schemas and
  descriptions are unchanged, and there is no ObjectScript or bootstrap change (`BOOTSTRAP_VERSION` stays
  `3af8ca401e7c`).

## [Pre-release — 2026-10-15] — Story 38.3: Storage block drop guard

### Changed — safety: `iris_doc_put` refuses a put that drops a class's Storage definition (sanctioned, AD-15)

**Before.** `iris_doc_put` replaced a whole class with the text it was given. When that text had no Storage block, IRIS
dropped the class's Storage definition, and the next compile generated a new one. On the live instance (IRIS 2026.2,
Atelier v8) a class with two rows, put without its Storage and with its two properties in the other order, kept reading
its rows correctly until the compile, and then read them swapped (`Alpha: 'beta-1'`): silent data corruption.

**After.** A put to an existing class is refused when its content drops one of the class's Storage definitions. The
result is `isError: true`, nothing is stored, and `structuredContent` is
`{ code: "STORAGE_DROPPED", name, namespace, droppedStorage }`, where `droppedStorage` lists the dropped definition
names in the order of the current source. The text says what to do:
`Document '<name>' was not saved in namespace '<ns>': the content drops the Storage definition 'Second' that the class has now, and IRIS would generate new storage at the next compile, which can change how existing rows are read. Nothing was stored. Keep the Storage definitions in the content (read the class with iris_doc_get first), or pass allowStorageRegeneration: true to let IRIS regenerate the storage.`

- **Override.** The new optional parameter `allowStorageRegeneration` (default **false**) lets the put through, with
  today's behavior. It is a parameter of `iris_doc_put`, not a new tool or action: no governance key, `mutates`
  classification, annotation or preset changes, and `iris_doc_put` stays a grandfathered baseline key.
- **What counts.** Names are compared exactly (case-sensitive). A rename is a drop; changing a definition's content is
  allowed. Only `.cls` documents are guarded, in UDL or XML form. A comment, a string, a method or XData body, or a
  label that only says `Storage` is not a definition: the scanner follows IRIS's own parse, and a live oracle checks it
  against IRIS for every fixture. In a few hand-written forms (a brace hidden in embedded SQL or HTML, for example) the
  two differ, and there a drop can go unrefused.
- **Otherwise unchanged.** A new document of any type gives the result it gave before, and so does a put with
  `ignoreConflict: true` to an existing routine, include file or class that keeps its Storage. (Without
  `ignoreConflict`, a put to an existing document used to fail with `HTTP 409` and is now saved; see Fixed.) A new
  document still costs one request. With `ignoreConflict: true` the request for a new
  class no longer carries `?ignoreConflict=1` (IRIS ignores it for a new document), and an existing class is read through
  the 409 that IRIS answers an unversioned write with, so no GET or HEAD is added to any path. With both
  `ignoreConflict` and `allowStorageRegeneration`, and with any other document type and `ignoreConflict`, the one request
  is today's.
- **Not guarded, by decision (AD-24 verdicts).** `iris_doc_load` (DW-544), the `iris_env_promote` `execute` sync (DW-545)
  and the `iris_doc_xml_export` import (DW-546) do not run the guard; each ledger entry says when to reopen it. The
  bootstrap's own classes have no Storage definitions, and `iris_docdb_document` and `iris_global_set` do not write
  documents. A new test lists every document-writing path with its verdict and fails on a path that has none.

### Fixed

- **DW-540: `iris_doc_put` could not update an existing document without `ignoreConflict`.** Atelier refuses a write to an
  existing document that carries no version token with HTTP 409, so the tool answered `HTTP 409` for every existing
  document of every type. It now uses that 409 (which carries the current document and its `ts`) and saves once more
  with `If-None-Match` set to that `ts`, so an existing class, routine or include file is saved only if it has not changed
  since the tool read it. A 409 on that second request is returned as
  `{ code: "DOCUMENT_CONFLICT", name, namespace }` with `isError: true` and nothing stored; it is never retried. The
  `ignoreConflict` description said "overwrite even when the server copy is newer"; it now says what the flag does
  (skips the version check) and that it is not needed to replace an existing document.
- **DW-541: `iris_doc_get` `metadataOnly` read a header that IRIS never sends.** `structuredContent` is now
  `{ exists, name, etag }`; the always-absent `timestamp` key is gone. The text and the JSON on the wire are unchanged.

### Added

- `@iris-mcp/shared` exports `REFUSAL_CODES`, `refusalResult` and the types `RefusalCode` and `RefusalResult`: the catalog
  of refusal codes, born with `GOVERNANCE_DISABLED` (whose results are byte-identical), `STORAGE_DROPPED` and
  `DOCUMENT_CONFLICT`. It also exports `isClassDocument`, `storageDefinitionNames`, `droppedStorageDefinitions` and
  `storageDroppedRefusal`, the guard that Story 38.4's `iris_doc_edit` reuses.
- A live gate (`doc-put-storage-guard-live-gate.test.ts`, in the `@iris-mcp/dev` prepublish gate roster) drives the
  guard against a real persistent class with rows.

## [Pre-release — 2026-10-15] — Story 38.2: Line-range document read

### Added — `iris_doc_get` reads a line range (`@iris-mcp/dev`, `@iris-mcp/shared`; G1)

`iris_doc_get` takes two new optional parameters, `startLine` and `endLine` (1-based, inclusive; whole numbers of at
least 1), so an agent can read part of a large class instead of pulling the whole document, and can read the exact
lines before editing them with `iris_doc_edit`, which uses the same line numbers. A ranged read is still one `GET` of
the whole document, cut in TypeScript. It applies only to UDL text (`format` omitted or `"udl"`).

- **Numbering.** Line N is element N-1 of the line array that IRIS returns, after one leading byte-order mark is
  removed. A class ends with an empty last line and it counts, so `totalLines` equals the `totalLines` that
  `iris_loc_count` reports for the same class. A routine's or include file's line 1 is its `ROUTINE` header:
  `ROUTINE <name>` for a `.mac` routine (IRIS drops the type), `ROUTINE <name> [Type=INC]` for an include file.
- **Defaults and clamp.** `startLine` alone reads to the last line, and `endLine` alone reads from line 1. An `endLine`
  past the end is clamped to the last line.
- **Result.** The text is a header (`Document '<name>' in namespace '<ns>': lines <s>-<e> of <t> (ts <ts>)`) and then
  the lines in the `cat -n` layout: the number right-aligned in 6 columns, a tab, then the line exactly.
  `structuredContent` is `{ name, ts, startLine, endLine, totalLines, lines }` with the effective bounds. `ts` is the
  document's version timestamp (the same string `metadataOnly` returns as `etag`), which `iris_doc_edit` sends back to
  IRIS so that an edit cannot overwrite a change it did not see.
- **Errors** (`isError: true`, each with a fix): a range with `metadataOnly` or with `format: "xml"`, `startLine` after
  `endLine`, `startLine` past the last line (the message states `totalLines`), a binary document, and a document IRIS
  cannot read (the message carries IRIS's reason). A range with `metadataOnly` or `format: "xml"`, and `startLine` after
  `endLine`, are refused before any request; the others are found after the read. A value that is not a whole number of
  at least 1 is refused by the argument check before the tool runs (an `Invalid arguments` error that names the
  parameter).
- **Unchanged without the parameters.** With neither `startLine` nor `endLine`, the request and the result (text and
  `structuredContent`) are byte-identical to before, in every mode (`format`, `metadataOnly`, a missing document); the
  existing tests are unmodified and a new back-compat suite pins the whole result as literals.
- **Description fix.** The `metadataOnly` description now says it returns the version timestamp as `etag`. IRIS never
  sends a `Last-Modified` header, so no `timestamp` field has ever appeared in that result.

`@iris-mcp/shared` exports three new functions and one constant from its line utility (`lines.ts`, the single home of
document numbering and BOM handling): `documentLines`, `linesInRange`, `formatNumberedLines` and `NUMBERED_LINE_WIDTH`.
`atelierDocStatusError` is unchanged; its documentation now covers any Atelier `/doc` result, including the `GET` soft
error that `iris_doc_get` reports.

**Recorded for Story 38.4 (AD-24).** On the live instance (IRIS 2026.2, Atelier v8) a `PUT` to an existing document with
no `If-None-Match` header is refused with HTTP 409 and writes nothing, and `If-None-Match: <ts>` is accepted, so an edit
must send the `ts` exactly as a ranged read returns it. A new live gate (`doc-get-range-live-gate.test.ts`, in the
`@iris-mcp/dev` prepublish gate roster) proves both, and proves that the ranged reads it performs (the boundary lines,
one-sided and clamped reads, and windows that cover every line) equal the matching slices of the live full read, on a
class of more than 500 lines and on a routine.

## [Pre-release — 2026-10-15] — Story 38.1: Reject the unimplemented HTTP transport

### Changed — an MCP transport other than stdio is a startup configuration error (`@iris-mcp/shared`, all five servers; G48)

**Before.** `MCP_TRANSPORT=http` or `--transport http` was accepted. The server then loaded its configuration,
health-checked IRIS, negotiated the Atelier version and bootstrapped the custom REST classes, and only afterwards threw
`HTTP transport not yet implemented`. An unknown `MCP_TRANSPORT` value fell back to `stdio` with a warning, and an unknown
`--transport` value was silently ignored.

**After.** `stdio` is the only supported transport. `resolveTransport()` throws a configuration error for every
configured value other than `stdio`; the match is exact and case-sensitive, a `--transport` flag with no value is
rejected, and an empty `MCP_TRANSPORT` still means "not configured". Each server prints `Fatal: Error: <message>` and
exits 1 before it makes any IRIS connection:

- `Unsupported transport "http" from MCP_TRANSPORT: stdio is the only supported transport. Unset MCP_TRANSPORT or set it to "stdio".`
- `Unsupported transport "http" from --transport: stdio is the only supported transport. Remove --transport or pass --transport stdio.`

Every configured value is checked (flags first, in argument order, then `MCP_TRANSPORT`), so one channel no longer hides
a bad value on the other. Startup with no transport configured, or with `stdio`, is unchanged: the same IRIS calls and
the same log lines. The type of `McpServerBase.start()`'s parameter is narrowed to `"stdio"`. **Action for users who set `MCP_TRANSPORT` or
`--transport`:** remove it, or set it to `stdio`. Streamable HTTP is not offered, because it needs an authentication,
bind-address and session design first; that decision is filed as DW-538.

## [Pre-release — 2026-10-15] — Story 38.0: Epic 37 deferred cleanup

`BOOTSTRAP_VERSION` moves from `2159ec9e6f69` to `3af8ca401e7c` (three handlers changed: `Interop`, `Security`,
`Analytics`). Every IRIS-side route change keeps every older request shape working and only adds response
fields; the behavior changes (a stricter production-delete guard, a validation message in place of a raw 500) are
listed below.

### Changed — `IRIS_NAMESPACE` now defaults to `USER` instead of `HSCUSTOM` (`@iris-mcp/shared`, VS Code launcher; DW-469)

When `IRIS_NAMESPACE` is unset, the suite now connects to `USER` — the namespace every IRIS instance has and the value
every documented environment-variable table already stated. `HSCUSTOM` was a HealthShare-development default that
had leaked into the code. The VS Code launcher's `irisMcpLauncher.namespace` setting follows (its documented contract is
to match `loadConfig()`), and `.env.example` now carries `USER` with a one-line HealthShare note. **Action for users
who relied on the old default** (for example on a HealthShare instance): set `IRIS_NAMESPACE=HSCUSTOM` (or your own
namespace) explicitly, or set `irisMcpLauncher.namespace` in the extension. Scripts and test helpers that default the
namespace already name `HSCUSTOM` explicitly, so they are unaffected.

### Changed — `iris_production_manage` `delete` refuses a current production in any state other than Stopped (`@iris-mcp/interop`, DW-54)

The delete guard used to refuse only a Running production. It now refuses the namespace's current production whenever it
is not Stopped (Suspended, Troubled, NetworkStopped, Unknown and any other state), naming the state; Running keeps its
exact message (`Production '<name>' is running; stop it before deleting`). Nothing is deleted on a refusal. A stopped
production, or one that is not the namespace's current production, is deleted exactly as before. The tool description
and README name the refused states.

### Changed — `iris_doc_export` forwards `generated` on its `modifiedSince` enumeration (`@iris-mcp/dev`, DW-527)

With `modifiedSince` set, `generated` (default `false`) is now sent on the `/modified` request the same way the
`/docnames` branch has always sent it: `false` sends `generated=0`, `true` sends `generated=1`, `both` omits it.
**Known limitation, tracked separately:** Atelier's `/modified` route is POST-only on current IRIS (live probe
2026-10-15, IRIS 2026.2, Atelier v8: `GET /modified/<timestamp>` answers HTTP 405), so the `modifiedSince` enumeration
itself does not work against such an instance, with or without this change.

### Fixed — `iris_doc_put` reported success when IRIS stored nothing (`@iris-mcp/dev`, DW-485)

IRIS can refuse a document inside an HTTP 200 response with an empty error list, reporting the reason only as a
string `result.status` (for example `ERROR #16021: Illegal Header Line` for a document whose first line starts with a
byte-order mark) and storing nothing. `iris_doc_put` now returns `isError: true` with that text
(`Document '<name>' was not saved in namespace '<ns>': <status>. ...`) and the IRIS result as `structuredContent`; an
accepted write answers exactly as before. A leading U+FEFF is stripped from `content` before it is sent (a caller's
array is never mutated), as `iris_doc_load` already did; both tools now share one implementation in `@iris-mcp/shared`
(`stripLeadingBom`, `atelierDocStatusError`).

### Fixed — `iris_resource_manage` `listPrivileges`: `system` is sent, and a malformed `target` gets a clear error (`@iris-mcp/admin`, DW-470, DW-473)

`listPrivileges` takes an optional `system` (default `false`) and always sends `system=1` or `system=0`; `true` lists
system tables too. A column-level `target` must be `schema.table`: `NoDotHere`, `S.`, `.T` and `.` now return
`Parameter 'target' must be 'schema.table' for listPrivileges (got '<target>'). Omit target for an object-level listing.`
instead of a raw `<SUBSCRIPT>` 500; `A.B.C` still returns the graceful empty result. The tool description now limits
"a schema" targets to grant/revoke.

### Fixed — `iris_production_item` `get` names the production it read; `iris_production_manage` `delete` removes orphan rows (`@iris-mcp/interop`, DW-450, DW-55)

`get` always adds a `production` field (the production the row belongs to), whether or not `production` was passed.
`delete` of a production whose class is gone but whose `Ens.Config.Production` row remains now removes the row and
returns `{"action":"deleted","name":...,"orphanRemoved":true}`; it used to answer "does not exist" and leave the row.
A name with neither a class nor a row still answers "does not exist" and changes nothing.

### Fixed — a failed cube build could strand the response on the null device (`iris_analytics_cubes` `build`, DW-455)

The cube-build handler's output-redirect restore (success path and catch path) now goes through the same
independently-guarded teardown the command handler uses, so a throw from one restore step cannot skip the others.

### Fixed — the startup health-check failure is logged with `IRIS health check failed:` exactly once (`@iris-mcp/shared`, DW-523)

A refusal wrapped by `checkHealth` already carried the prefix and the startup log added it again. The prefix is now
added only when it is missing, so a network error and an HTTP 401/403/404 refusal each read it once.

### Fixed — release tooling and test gates (internal; DW-388, DW-413 to DW-417, DW-490, DW-492, DW-495, DW-496, DW-511, DW-524)

`checkDistFresh` now checks any package whose `files` has an entry naming `dist` or a path under it (`dist`, `./dist`,
`dist/`, `dist/**`, `dist/*.js`, ...; a manifest with no `files` entry for `dist` is still skipped), never throws (a
missing or malformed `package.json`, an unreadable entry and a dangling or directory symlink under `src/` each return
`{ ok: false, reason }`), follows a symlinked file, refuses a `dist/` file dated more than 60 s in the future, checks
that every `dist/` target of `main`, `module`, `bin` and `exports` exists, and no longer counts files under a `src/`
`__tests__` directory (they never ship, and a fixture edit could never be cleared by a rebuild). The epic 35 and epic 37 live gates use it instead of an existence check,
so a stale dist fails an armed run by package name before any IRIS call. `scripts/verify-iris-reachable.mjs` names every
IRIS variable it defaulted on stderr and, under `CI`, refuses to default any of them (exit 1 before any network call).
The dev package's prepublish gate runs its live files sequentially (`--no-file-parallelism`) and a failing running-state
expectation prints the last Atelier `work/` response. Host-specific test failures are fixed: the certification drift
test uses the real temp path on macOS, the utf8 key test skips with the fixture reason when the fixture is absent, the
two real-resend OS tests moved to `MessageResendLiveTest` and skip when the scratch production classes are absent,
and the engine chain test is pinned to a strictly increasing clock and asserts a fresh client-config build.

### Fixed — documentation that overstated or misdescribed behavior (DW-57, DW-384, DW-458, DW-514, DW-520)

The README now scopes the "existing connection-error envelope" claim to an instance that is unreachable at startup (a
mid-session outage surfaces as `Tool error: …`); the `iris_production_item` description and README say that
`enable`/`disable` skip an item whose host class no longer resolves and that `set` with `settings.className` repairs it;
the `iris_execute_*` truncation marker is documented as `[IRIS-MCP-TRUNCATED ceiling=<N>chars]` detected by its stable
prefix; the `ping()` comments no longer cite a monitoring loop that does not exist; the `buildDocDbRestriction` comment
says unsupported operators are silently skipped.

## [Pre-release — 2026-09-16] — Story 37.1: default-profile outage no longer takes down the server

### Fixed — an unreachable `default` IRIS instance made the ENTIRE server exit at startup, even when every other registered profile was healthy (`@iris-mcp/shared`, MEDIUM, second beta-feedback defect)

`McpServerBase.start()` eagerly establishes the reserved `default` profile (health check, then Atelier-version
negotiation, then a one-time custom-REST bootstrap) before connecting the MCP transport. A health-check
rejection called `process.exit(1)` — the transport never connected, so a `server:"other"` call could never even
be attempted, regardless of how many other profiles were configured and reachable.

**Exposure window.** This asymmetry (only the `default` profile's startup failure was fatal; every non-default
profile has always failed non-fatally, per call) was introduced with multi-server profiles themselves (Story
14.1, `213756b`), so it is present in every pre-release since profiles existed.

**Behavior change.** A `default` instance that is unreachable at startup no longer stops the server: startup
logs the existing health-check error plus a line naming the `host:port` and stating that it is continuing
without `default` and that calls targeting it will return a connection error until it recovers; the transport
still connects; every other profile serves normally. The same non-fatal path also covers a startup health
check that IRIS *answered and refused* — HTTP 401/403 from a wrong-but-present `IRIS_PASSWORD`, or 404 from a
disabled `/api/atelier` web application. Those causes do **not** clear on their own, so that second log line
says so explicitly: fix the setting and restart. A call against `default` while it is still unreachable returns the SAME structured
`isError` envelope every other profile's first-touch failure already returns (`Could not connect to server
profile "default": …`) — never a crash, never a second server exit. The moment `default` becomes reachable,
the next call against it establishes the connection automatically through the identical lazy path every
non-default profile already uses — no restart required. Architecture record M1 (`architecture.md`) states the
corrected principle: a CONFIGURATION error (missing credentials, malformed `IRIS_GOVERNANCE`/`IRIS_PROFILES`,
an unwritable audit-log directory) still fails startup fast; an unreachable PEER never does, `default` included.

Live-verified against the built dist over real stdio JSON-RPC, on two server packages, with `default` pointed
at a closed local port and `other` at a reachable instance: `initialize` succeeds, `server:"other"` calls
succeed, `server` omitted returns the `isError` envelope naming `default`, and — the mutation proof — the
pre-fix dist reproducibly exits 1 against the identical closed port. A permanent default-suite gate
(`epic37-default-outage-gate.test.ts`) pins the round trip; `server-base-default-outage.test.ts` covers the
degrade/recover/coalesce unit contract.

## [Pre-release — 2026-09-11] — Story 36.4: `/global` subscript-injection fix — read-only preset now actually means read-only

### Security — `iris_global_get`/`iris_global_set`/`iris_global_kill` could execute arbitrary ObjectScript via the `subscripts` parameter, bypassing write governance (`@iris-mcp/dev` + ObjectScript, HIGH, ledger `36-2-CR-1`)

`ExecuteMCPv2.REST.Global:BuildGlobalRef` wrapped a caller-supplied string subscript in a quoted
literal WITHOUT doubling a quote character it contained, then the handlers evaluated the resulting
reference by ObjectScript indirection (`$Get(@tRef)`, `Set @tRef`, `Kill @tRef`). A `subscripts` value
containing a quote could close the literal early, and the rest of the value ran as ObjectScript code.

**Exposure window.** The flaw has been present since the `/global` handler was introduced (Story 3.2,
2026-04-06), so it is in `v0.1.0` and every pre-release since. It became a governance bypass once
write governance existed: any `IRIS_GOVERNANCE` policy that disables writes (Pre-release 2026-06-15)
and the `IRIS_GOVERNANCE_PRESET=read-only` preset (Pre-release 2026-07-08). Because `iris_global_get` is a
READ-classified, default-enabled tool, a caller with only read access could execute code and write to
the instance through a tool the governance layer reported as safe.

Fixed: `BuildGlobalRef` (shared by all three handlers) now emits every subscript as a canonical number
or as ONE escaped string literal — never as code. A string value is recovered from the piece (the text
between the quotes of the documented `"key1","key2"` convention, or the whole piece; a doubled quote
`""` is one literal quote), then every quote in it is doubled before it is wrapped once, so the literal
can only end at its own closing quote whatever the value contains. Quotes, `_`, `$`, `@`, `(`, `)` and
control characters are stored and addressed as literal data.

**Behavior changes.** Every input that addressed a literal node before the fix yields the byte-identical
reference string now — including every documented form (numeric, negative/decimal, quoted and unquoted
string, multi-level, the Epic 36 `readGlobalNode` queue shape) — verified mechanically at the code review
against the pre-fix builder over 20,000 random hostile inputs. Only inputs that previously ran as code or
failed to parse behave differently: they are now addressed as a literal subscript, or — for a piece that
begins or ends with an unmatched quote, which is what a quoted key containing a comma becomes after the
comma split — rejected with a clear error instead of silently addressing a different node. A string key
containing a comma remains unsupported.

Live-verified before and after the fix on the real `/api/executemcp/v2/global` HTTP route, including the
read-only-preset bypass through the real governance dispatch path. A permanent default-suite gate
(`global-injection-epic-gate.test.ts`, armed in the pre-publish gate) and the ObjectScript test class
`ExecuteMCPv2.Tests.GlobalSubscriptSafetyTest` pin the fix; both were proven RED against the pre-fix
class.

## [Pre-release — 2026-09-11] — Story 36.2: `iris_test_status` companion tool — re-attach, read-by-runIndex, cancel

### Added — `iris_test_status`, the re-attach/read/cancel companion to `iris_execute_tests` (`@iris-mcp/dev`)

Epic 36's only new tool (dev 28 → 29). Re-attach to a test run Story 36.1's `iris_execute_tests`
reported `status: "running"` for (or that your own client abandoned a long call) instead of
re-submitting the same target, which starts a SECOND concurrent run against shared fixtures.

`action: "poll"` (read, **enabled by default**) accepts `jobId` and/or `runIndex`. By `jobId`: while
`Retry-After` is still present it returns the SAME `status: "running"` shape `iris_execute_tests`
returns (built through the identical shared envelope helper), with a `partial` snapshot that is this
ONE poll's DELTA drain only — never cumulative across separate calls; once finished, it returns
`status: "completed"` built AUTHORITATIVELY from `%UnitTest_Result` by exact `InstanceIndex`
(`runIndexSource: "result-table"`) — never from a single drain alone, since an earlier
`iris_execute_tests` "running" response may already have consumed some rows, which never reappear.
The job's queue node is read BEFORE any poll that could be terminal (a terminal poll — or a
`cancel` — consumes it), so the run index is captured even on a job that finishes on this very call.
A `jobId` Atelier no longer recognizes (HTTP 404 — already consumed, or stale) falls back to
`runIndex` when supplied, else reports a clear not-found result naming that fallback. By `runIndex`
alone: `status: "completed"` (the same SQL path) once `TestInstance.DateTime` is set, or
`status: "unfinished"` when it is not — the result table alone CANNOT distinguish a still-running
job from a cancelled/crashed one (a cancelled run's row never finishes), so an `unfinished` result
carries interim rows only under `partial`, each explicitly labelled `"in-progress"` and excluded from
the counts (never reported as a pass). A `jobId` whose queue node is gone AND whose `runIndex` shows
unfinished is reported `status: "abandoned"`.

`action: "cancel"` (write, **DEFAULT-DISABLED** — enable via `IRIS_GOVERNANCE`, e.g.
`{"global":{"iris_test_status:cancel":true}}`) stops a RUNNING job (`DELETE /work/{jobId}`, reading
the queue node's run index BEFORE the delete) and reports the OBSERVED outcome, never an assumed
one — `status: "cancelled"` with what was actually seen (queue entry gone; result row never
finalized), or, when the job had ALREADY finished but was never drained, `status: "completed"` with a
note that only the queue entry was discarded and results are preserved at that `runIndex`. `cancel`
requires `jobId` — there is no way to cancel by `runIndex` alone.

`iris_execute_tests`'s own `hint` (on a `running`/error result) and description now name
`iris_test_status` as the primary re-attach route, alongside the manual `iris_global_get` +
`iris_sql_execute` route that still works in every preset (including `core`, which does not include
the new tool — Lead decision L-2: `core` is already at its 13-runtime-tool ceiling).

**Governance:** two new post-foundation keys, `iris_test_status:poll` (read, enabled) and
`iris_test_status:cancel` (write, disabled) — the frozen Epic-14 baseline (`1e62c5ad5bf7`, 141 keys)
is unchanged. **Visibility:** `developer`-preset include, `core`-preset exclude; NOT a `TOOL_PAIRS`
member (pairing it with `iris_execute_tests` would force it into `core` too). Tool counts: dev 28 →
29; suite `full` 104/109 → 105/110 (package/advertised), `developer` 76/81 → 77/82, `core` unchanged
(49/54).

**Hardened at the Story 36.2 code review:** a `completed` poll is VALUE-identical to
`iris_execute_tests`' drain path for the same run — exact millisecond durations (a plain float
`* 1000` of the SQL seconds is not), method-level errors (e.g. a thrown exception) in `message`, the
drain's row order — and a finished run with no method-level results (e.g. a failed
`OnBeforeAllTests`) returns the same `isError: true` zero-result guard, never a green `total: 0`; a
terminal poll never reports `completed` for a run that did not finish; with no run index at all the
drained rows come back under `partial` of an `isError: true` result, never as top-level counts.
`jobId` must be the all-digits Atelier id (anything else is refused before any IRIS call), a `jobId`
that is not a unit-test job is refused, `namespace` must be the run's own (the Atelier queue is
instance-wide, `%UnitTest_Result` per-namespace — `iris_execute_tests`' hint now names it), and
`cancel` reports what it re-read after the `DELETE`, keeping its handles on a failed `DELETE`.

**Back-compat (Rule #19):** `iris_execute_tests`'s output shapes and its full pre-existing test
suite are unchanged (the suite passes unmodified); the only `iris_execute_tests` text that changed is
its `hint` (on a `running`/error result) and its description, which now name `iris_test_status`
(with the run's namespace) as the primary re-attach route. The shared envelope builder's extension
(new `unfinished`/`abandoned`/`cancelled` discriminator cases, and optional wait-budget-context
fields on `running`) is strictly additive.

## [Pre-release — 2026-09-10] — Story 36.1: `iris_execute_tests` running-result contract, handles, caller-controlled wait budget

### Fixed — long-running `iris_execute_tests` calls no longer surface as a bare timeout error (`@iris-mcp/dev`, HIGH — first beta-feedback defect)

External report (OcuPilot project, 2026-09-10): a genuinely slow test suite exceeded the tool's
hard-coded 120-second poll budget and returned `Error: Test execution timed out` (`isError: true`,
no `structuredContent`, no job handle) while the run kept executing server-side for minutes. The
caller's only move was to re-submit, which created a SECOND concurrent run against shared fixtures
and hours of misdirected debugging. Root-caused in `packages/iris-dev-mcp/src/tools/execute.ts`: the
Atelier job id captured at queue time was discarded, and wait-budget expiry was treated identically
to a genuine failure.

### Added — running-result contract, `timeout` parameter, and run handles on every path (`@iris-mcp/dev`, `@iris-mcp/shared`)

On wait-budget expiry with a job still executing, `iris_execute_tests` now returns `isError: false`
with `structuredContent.status: "running"`, the run's `jobId` and (once populated) `runIndex`, and a
`partial` snapshot of whatever has drained so far — never a failure, never a final count, and the
response text leads with an unmistakable "Do NOT re-submit" instruction. Re-attach today with the
exact calls the response's `hint` carries: `iris_global_get` on
`IRIS.TempAtelierAsyncQueue(<jobId>,"unittest","id")` for the run index, then `iris_sql_execute`
joining `%UnitTest_Result.TestMethod` → `TestCase` → `TestSuite` → `TestInstance` filtered by that
exact `InstanceIndex` (only `TestInstance` has the column; never `MAX(InstanceIndex)`), treating the
rows as final only once `TestInstance.DateTime` is set — they exist, with not-yet-finished methods
already reading `Status` 1, while the run executes. A dedicated re-attach tool is forthcoming
(Story 36.2). A completed run's envelope gains the same additive `status: "completed"`, `jobId`,
`runIndex`, and `runIndexSource` fields — `"queue"` (the job's own queue node, read on a
still-running poll) or `"counter"` (a completed run whose `^UnitTest.Result` counter, read before
queueing and after completion, moved by exactly 1); otherwise `null` with a `runIndexNote`. A
still-running result is never counter-attributed. Existing `total`/`passed`/`failed`/`skipped`/`details`
fields are byte-identical. If polling an already-queued job fails (an HTTP error or a network
timeout), the error result now carries the `jobId`, the drained-so-far rows and the re-attach hint
instead of losing the handle. The "no job ID" and HTTP-error results now carry `structuredContent`,
so their `text` is the same JSON envelope the zero-result guard already used (no longer a bare
`Error: …` string).

A new optional `timeout` parameter (positive seconds) sets the wait budget per call; an operator may
also set a default via the `IRIS_TEST_TIMEOUT` environment variable (precedence: `timeout` argument
\> `IRIS_TEST_TIMEOUT` \> the existing 120-second default), inherited by every named server profile
like `IRIS_SQL_TIMEOUT`. Both are hard-capped at 3600 seconds
(`timeoutCapped: true` when clamped, mirroring the `IRIS_SQL_MAX_ROWS`/`rowsCapped` precedent). MCP
clients impose their own `tools/call` ceiling independently of this budget (commonly 60 seconds, not
always configurable) — the running-result-plus-re-attach contract is the robust path for a
genuinely slow suite, not a large `timeout` value.

Three narrow pre-existing defects in the same handler, carried in the deferred-work ledger since
Story 34.5 (`34-5-R2`/`34-5-R3`/`34-5-R4`), were closed alongside this fix since they live in the
exact code this story rewrites: a malformed `class:method` target (more than one `:`, or an empty
class segment) now returns an explicit error instead of silently mis-parsing; a test method named
literally `Test` is now counted and reported instead of being silently dropped by a truthiness
check; and a `level: "method"` run whose returned method name doesn't match what was requested (the
Atelier endpoint's `Test`-prefix-stripped filter is many-to-one) now carries an explicit
`methodMismatchWarning` instead of staying silent about it.

### Fixed — `iris_doc_compile`'s `async` description corrected (`@iris-mcp/dev`)

The `async` parameter's description promised "a job ID for polling"; the tool has no such poll
companion and returns `{mode: "async", docs, response}` immediately. The description now states
what is actually returned.

**Back-compat (Rule #19):** no new tool, action key, or governance key —
`iris_execute_tests` keeps its existing bare (no-`action`) `write` classification and default
state; the frozen Epic-14 governance baseline (`1e62c5ad5bf7`, 141 keys) is unchanged. Existing
completed-envelope fields are byte-identical; the three pre-existing poll-loop regression tests
pass with their test bodies and assertions unchanged (only the shared mock plumbing now routes the
new `/global` reads to their own mock) and still fail on both historical truncation shapes.

## [Pre-release — 2026-08-14] — Epic 34: `iris_execute_classmethod` output capture, `ByRef`/`Output` support, 20-arg ceiling

### Fixed — `iris_execute_classmethod` no longer fails on classmethods that `Write` to the current device (`@iris-mcp/dev`)

Calling `iris_execute_classmethod` against a classmethod whose execution path emits output via `Write`/`W` — a narrating
patch/config runner, InterSystems' own stock `%UnitTest.Manager.RunTest`, or a target that switches namespace (`ZN`)
mid-execution — previously failed with a non-JSON-response error at the tool's response-parsing layer, requiring a
bespoke `%SYS.Capture`-wrapper classmethod as a workaround for every affected target. The `/classmethod` endpoint now
captures device output the same way `iris_execute_command` already does (a throwaway null-device redirect, never bound
on the HTTP response stream) and returns it in a new additive `output` field — no wrapper class needed.

### Added — `ByRef`/`Output` parameter support and a 20-argument ceiling (`@iris-mcp/dev`)

`args` entries may now be a plain scalar (unchanged, by value) or a `{byRef: true, value?}` marker object for a
`ByRef`/`Output` parameter; the marked position's post-call value is returned in a new additive `byRefValues` field,
keyed by zero-based index (a plain scalar out-value is the raw value; an idiomatic subscripted `Output` array is a
nested `{value?, subscripts?}` object preserving arbitrary subscript depth). The argument ceiling is raised from 10 to
20. A new additive `truncated` boolean flags the rare case where captured output hit the platform's long-string
ceiling mid-call — the call still succeeds with a partial capture, and this is never silent, even when the target's
own code would otherwise swallow the underlying `<MAXSTRING>` condition itself. `iris_execute_command`'s response also
gained the same additive `truncated` field, for the same reason.

**Back-compat (Rule #19):** `returnValue`/`argCount` are byte-identical for existing plain-scalar calls; no new tool,
governance key, or action — `iris_execute_classmethod` keeps its existing `write` classification and default state.

### Added — Response payload ceiling on `iris_execute_command`/`iris_execute_classmethod` (`@iris-mcp/dev`, Story 34.6)

`output` is now capped at 32768 characters on both tools — content beyond the ceiling is cut off and replaced with a
structured, machine-detectable marker (`[IRIS-MCP-TRUNCATED ceiling=32768chars]` when the field had the whole budget; a field that follows another carries `ceiling=<N>chars` with `<N>` the budget that remained for it, so detect the marker by the stable `[IRIS-MCP-TRUNCATED` prefix, never the full literal), never a bare `...`; `truncated`
folds this in alongside the pre-existing capture-overflow signal. `iris_execute_classmethod`'s `byRefValues` gains its
own combined 1000-node / 32768-character budget shared across every marked position, surfaced via a new additive
`byRefTruncated` boolean (separate from `truncated`, which describes only `output`). The ceiling was picked from live
measurement, not by feel: the CSP Gateway/HTTP transport tolerates multi-megabyte responses cleanly (tested clean to
3,000,000 characters), so this is **not** protection against a Web Gateway timeout or the target's own execution
cost — it exists to keep the response payload a bounded, genuinely consumable size for MCP clients, informed by a
real client (Claude Code CLI) observed diverting inline tool results to a file once they exceeded roughly 50,000
characters. **Back-compat (Rule #19):** under-ceiling responses are byte-identical to today's shape; `byRefTruncated`
is additive and absent (not `false`) from any pre-34.6 envelope shape.

### Fixed — `returnValue` on `iris_execute_classmethod` was completely unbounded (`@iris-mcp/dev`, Story 34.6 code-review finding CR-5)

The ceiling above covered `output` and `byRefValues` but not `returnValue` — the PRIMARY payload field — so a target
returning a large string (a file read, a serialized report, ...) shipped fully unbounded, defeating the ceiling's own
stated purpose. `returnValue` is now capped at the same 32768 characters with the same elision marker, flagged via a
new additive `returnValueTruncated` boolean (symmetric with `truncated`/`byRefTruncated`, present — defaulted false —
on error envelopes too, for the same shape consistency). **Back-compat (Rule #19):** under-ceiling `returnValue` is
byte-identical to today's shape; `returnValueTruncated` is additive and absent (not `false`) from any pre-fix
envelope shape.

### Fixed — the `byRefValues` byte budget could destroy small values with oversized elision markers (`@iris-mcp/dev` + ObjectScript, Story 34.6 code-review finding CR-6)

A defect introduced by the response-payload ceiling above, not pre-existing: once one large `Output` value exhausted
the shared `byRefValues` byte budget, every later marked position was still handed to the truncation logic, which
(when the remaining budget was smaller than the ~37-character elision marker itself) replaced a small real value with
a marker LARGER than the value it destroyed — the response grew while losing data, and the total could exceed the
documented 32768-character budget. Fixed in two places: the elision-marker logic now falls back to a plain,
marker-less hard cut whenever the marker itself would not fit in the remaining budget (never emitting something
bigger than the ceiling or the original value), and the 20 top-level `byRefValues` positions now share the same
budget pre-check the recursive subscript walk already had — a position is OMITTED from `byRefValues` entirely once
the shared budget is already exhausted, rather than materialized as a misleading placeholder.

### Fixed — the `byRefValues` character budget did not bound `byRefValues` (`@iris-mcp/dev` + ObjectScript, Story 34.6 code review cycle 2)

A second defect introduced by the response-payload ceiling: the shared byte budget was decremented only by each
leaf VALUE's length, so subscript KEYS and `<Object:...>` OREF placeholders were emitted free. Measured live, an
`Output` array of 400 positions keyed by 900-character subscripts emitted **363,908 characters** against a
32768-character budget, with 32,368 of that budget still reported unspent and `byRefTruncated` still `false`; 400
OREF out-values emitted ~16,000 characters without touching the budget at all. A long-keyed `Output` array (file
paths, URLs, composite keys) is an entirely idiomatic ObjectScript shape, so ordinary callers could reach it — the
same unbounded-payload class as the `returnValue` defect above, one field over. Every emitted piece of content is
now charged; the same case emits 32,797 characters with `byRefTruncated: true`. The per-node JSON scaffolding
(~25-30 characters per container node) remains uncharged and is bounded by the 1000-node ceiling instead, now
stated explicitly at every doc site. The tool description and README also gained the previously-undocumented third
elision outcome: at a remaining budget smaller than the ~40-character marker, a value is cut to a plain **unmarked**
prefix, and `byRefTruncated` is then the only signal — the absence of a marker does not prove a byRef value is
complete.

### Fixed — non-ASCII JSON request-body content is decoded correctly (all servers, Story 34.6 finding CR-7, fixed in Story 34.8)

Every custom `ExecuteMCPv2.REST.*` handler's shared request-body parser (`ExecuteMCPv2.Utils.ReadRequestBody`, 14
handler classes / 46 call sites) read non-ASCII JSON content as if it were Latin-1, silently corrupting it on the way
in (`HTTP 200`, no error, no flag) — most directly affecting `iris_global_set`'s `value` (data corruption **at
rest**), `iris_execute_command`'s `command`, and `iris_execute_classmethod`'s `args`. It was first found and
documented (not fixed) during Story 34.6 and tracked as ledger item `34-6-CR-7`.

**Story 34.8 fixes it centrally**: the body's raw bytes are now explicitly UTF-8-decoded before JSON parsing, in a
chunked read that is safe across chunk boundaries (a multi-byte character split by a boundary is never corrupted) and
carries no practical body-size ceiling. Accented, CJK, and astral-plane/emoji content now round-trips correctly, and
the plain-ASCII path is byte-identical to before. **The fix is forward-only** — data already written corrupted is not
repaired automatically. The decoder is deliberately lenient rather than validating: invalid byte sequences (including
unpaired surrogates) become a literal `?` rather than an error, and non-canonical "overlong" encodings are decoded
rather than rejected — see both READMEs' Known Limitations for the details and the accompanying filter-bypass
security note for anyone byte-inspecting these request bodies upstream.

### Fixed — `iris_execute_tests`' zero-result guard is now machine-detectable (`@iris-mcp/dev`, Story 34.6)

The guard introduced in Epic 34 for a run matching zero test methods (see the 2026-08-14 entry above) previously
returned content-only JSON with no `isError`/`structuredContent`, so a structured consumer reading
`structuredContent.total` saw it regress from `0` to `undefined`, and an agent branching on `isError` recorded the
call as a success. It now carries **both** `isError: true` **and** `structuredContent` set to the same
`{total, passed, failed, skipped, details, error}` object shown in the text content, applied identically to every
guard path (package/class/method levels and the package discovery-time check) so no two paths can diverge again.

### Fixed — the epic-done gate can no longer silently skip on a packaging release (internal, Story 34.6)

Not user-facing, but material to this being the suite's first publish: the `iris_execute_classmethod` epic-done gate's
fixture-availability probe previously collapsed any failure — a credential fault, a network error, a licence issue —
into the same "fixtures not deployed" verdict as a genuinely missing fixture, and `IRIS_REQUIRE_LIVE` (the switch that
turns a skip into a hard failure) was armed nowhere in the repository. The probe now re-throws anything that is not a
genuine "document not found" response, and `IRIS_REQUIRE_LIVE=1` is armed on `@iris-mcp/dev`'s own `prepublishOnly`
lifecycle hook — mechanically confirmed (`pnpm publish --dry-run`) to abort packaging before producing a tarball when
IRIS is unreachable.

### Fixed — a truncation cut through a surrogate pair could emit invalid UTF-8 on the wire (`@iris-mcp/dev` + ObjectScript, Story 34.7 pre-publish blocker, ledger `34-6-CR-10`)

A regression introduced by the response-payload ceiling above, not pre-existing: before the ceiling, `output` passed
through verbatim and was always valid UTF-8. IRIS represents an astral character (outside the Basic Multilingual
Plane, e.g. an emoji) internally as a UTF-16 surrogate pair, and the ceiling's `$Extract` cut counted each half as
one character with no boundary guard. A cut landing immediately after the high half emitted that lone surrogate on
the wire as WTF-8 (invalid UTF-8) — live-verified: Node's lenient decoder silently substituted it with U+FFFD,
inflating the client-visible length from the advertised 32768 to **32,770 characters** (breaking the documented cap
outright), and a strict decoder (`TextDecoder({fatal:true})`, or any non-lenient JSON consumer) threw outright. The
truncation logic now backs a cut off by one code unit whenever it would otherwise end on an unpaired high surrogate.
**Verified on the actual HTTP response bytes with a strict decoder** (not by round-tripping inside IRIS, which
tolerates its own WTF-8 and was structurally blind to this defect — the prior Story 34.6 pin used exactly that blind
oracle). Mutation-verified: reverting the guard reproduces the exact 32,770-character / strict-decode-failure defect
live; restored, the same request decodes cleanly at 32767 characters.

### Changed — the response payload budget is now ONE shared pool across `returnValue`/`byRefValues`/`output`, not three independent ceilings (`@iris-mcp/dev` + ObjectScript, Story 34.7 pre-publish blocker, ledger `34-6-CR2-6`)

Story 34.6 gave `output`, `returnValue`, and `byRefValues` each their own independent 32768-character ceiling, so a
single fully-compliant, fully-flagged `/classmethod` response could carry roughly three times the documented figure
raw before JSON escaping — and escaping could inflate it further still (live-measured: two 32768-character
escape-heavy fields serialized to 131,102 characters, ~2.6x past the 50,031-character client threshold that was the
entire documented rationale for the 32768 figure). The three fields now share **one** 32768-character budget, spent
in field order **`returnValue` → `byRefValues` → `output`** (a Project Lead decision): the small, high-value
`returnValue` field is never starved by narration, and `output` — usually the field that actually exceeds the
budget — absorbs the truncation last. All three flags (`truncated`, `returnValueTruncated`, `byRefTruncated`) are
**retained unchanged**; only the budget arithmetic changes. Live-measured worst case under the new shared budget: a
single 32768-character field of C0 control characters (consuming the whole budget by itself) serializes to
**196,495** characters — 6.0x the raw ceiling, and roughly 3.9x past the 50,031-character client-divert threshold.
The pre-34.7 shape reached that same inflation again per independent field, so the shared budget substantially
reduces but does not eliminate the risk (tracked as `34-7-QA-1`). **Back-compat (Rule #19):**
proven mechanically — responses that stay under the shared budget (the common case: `returnValue` is small, so
`byRefValues`/`output` see nearly the full 32768 either way) are byte-identical to the pre-34.7 shape.

### Documented — the response-payload ceiling bounds raw characters, not the serialized JSON size (`@iris-mcp/dev`, Story 34.7 AC 34.7.4)

The 32768 figure was always measured via `$Length` on raw content before JSON escaping, but this was not stated
plainly enough at every doc site, and no fixture had ever exercised escape-heavy content — every prior over-ceiling
test fixture used escaping-neutral content (a single repeated plain letter), which cannot reveal how far JSON
escaping inflates the wire size. Both `execute.ts` tool descriptions and `packages/iris-dev-mcp/README.md` now state
explicitly that the ceiling bounds RAW characters (measured before escaping), not the serialized response body size,
and cite the live-measured range above — 32,860 (escaping-neutral) / 98,311 (mixed metacharacters) / **196,495**
(worst case, all C0 control characters) for the same 32768 raw characters — pinned by a new escape-heavy fixture (a
quote, backslash, tab, and a control character with no short JSON escape, repeated).

### Fixed — packaging no longer proceeds with a stale or missing build (internal tooling, Story 34.7 pre-publish blocker, ledger `34-6-CR-11`)

Neither existing prepublish gate verified that the package about to be packaged had actually been built:
`prepublishOnly` runs BEFORE `prepack`; `scripts/verify-iris-reachable.mjs` imports only `@iris-mcp/shared`'s dist,
never the calling package's own; and `@iris-mcp/dev`'s deeper `prepublish-gate.mjs` runs vitest over TypeScript
SOURCE. With a stale or missing `dist/`, both gates passed green and `npm`/`pnpm` packed the tarball anyway — for a
first public release, an empty or stale tarball on the registry is unrecoverable (npm versions are immutable). Every
publishable package's own prepublish gate now ALSO verifies, per-package and self-referentially (never checking a
sibling's `dist/`), that its own `dist/` exists, is non-empty, and is at least as new as its own `src/` — failing
closed (non-zero exit, zero tarball produced) otherwise. Packages with no build step of their own (the `@iris-mcp/all`
meta-package) are unaffected — the check is derived from each package's own `package.json` (`files: ["dist"]`), never
a hand-maintained package list. Mutation-verified: a deliberately staled/deleted `dist/` fails the gate closed with
zero tarball produced; restoring the build (`pnpm turbo run build`) passes again.

## [Pre-release — 2026-07-28] — Epic 33: Multi-Client MCP Configuration Manager (`@iris-mcp/client-config`)

### Added — `@iris-mcp/client-config`: an adapter registry + engine for 13 MCP clients (new package)

A new package — **not** a dependency of any server runtime, and adding **no MCP tool, governance key, or server-runtime
change** — that knows how each supported MCP client stores its server entries: a declarative `ClientAdapter` registry
covering the 13 v1 clients (Claude Code, Claude Desktop, Cursor, VS Code/Copilot, Cline, Roo Code, Windsurf, OpenAI
Codex CLI, Gemini CLI, Zed, Goose, Kimi CLI, Kimi Code) with per-OS config paths, format (JSON/JSONC/TOML/YAML), root
key (`mcpServers`/`servers`/`mcp_servers`/`context_servers`/`extensions`), scopes, env-expansion capability, native
disable mechanism, and restart hint; a read engine (`detect`/`status`/`diff`) that parses each detected config in its
native format; and a **format-preserving write engine** — `jsonc-parser` edits, TOML splices limited to the suite's own
`[mcp_servers.<name>]` tables, comment-preserving `yaml` CST edits — under a universal safety protocol (validate →
timestamped backup → edit → re-parse → auto-restore on failure). The manager modifies **only entries it owns**;
third-party servers in the same file are surfaced read-only, never rewritten, and byte-preserved.

Per-client × per-server enable/disable uses each client's native flag where one exists (Cline/Roo `disabled`, Goose
`enabled`) and otherwise a byte-preserving stash-and-remove recorded in `~/.iris-mcp/client-manager/state.json`. Entry
synthesis has four env modes: `server-manager` (Epic 31 connections + OS keychain), `governance-file` (Epic 32 policy
file), `env-reference` (client-syntax-aware, and on VS Code merges a native `inputs` prompt so the password is never
written to the file), and `explicit` (a literal `IRIS_PASSWORD`, behind a typed confirmation gate; never from argv).

### Added — the `iris-mcp-clients` CLI (`@iris-mcp/client-config`)

`detect` · `status` · `diff` · `apply` · `enable` · `disable` · `remove` · `restore` · `doctor`. `apply` prints the
pending diff and requires confirmation (`--yes` to skip; a non-TTY invocation without `--yes` refuses), takes a
timestamped backup before every write, and prints the client's restart hint after it. `doctor` checks env-reference
resolvability, file parseability, a `config-drift` shape check, stale backups and orphaned stashes. Exit codes mirror
the governance CLI contract (`0` success / `1` operational failure / `2` usage error) and every command answers
`--json` with one stable `{ok, command, data, error?}` envelope, so the whole surface is scriptable. Until the packages
are published, run the built bin directly: `node packages/client-config/dist/cli/clients-cli.js <command>`.

### Added — VS Code extension "MCP Clients" view (`iris-mcp-launcher`)

The same engine behind a GUI: client roster, per-server toggle matrix, diff preview, backup restore, and doctor —
driven through the identical CLI code path. Unlike the extension's server-launcher half (Copilot-family only), this
view helps **every** client: use it from VS Code to wire up Claude Code, Cursor, Cline, and the rest.

### Added — adapter certification record + doctor config-drift guard

`scripts/certify.mjs` runs a scripted certification pass per locally installed client against its **real** config —
apply → the client surfaces the entry → disable → absent → remove → byte-exact verified restore, with cleanup of
manager state and pass-created backups. Claude Code, VS Code, Cline and Kimi Code are **certified-live** (2026-07-28);
the other nine adapters carry explicit fixture-only-with-residual-risk dispositions stating what the fixtures prove and
what stays unproven. The README's adapter table and dispositions are **generated** from `CLIENT_ADAPTERS` ⨝
`scripts/certification-results.json` (a suite test keeps them in sync — never hand-edited). `doctor` gained a
`config-drift` finding for a config that parses but no longer matches the adapter's root-key shape expectation,
reporting the `ADAPTER_DATA_VERSION` the expectation came from; the fix is always a data patch, never an engine change.

### Changed — certification-driven adapter corrections

The repo-root `.mcp.json` fallback for `kimi-code` was **falsified** by the live probe (kimi-code 0.29.0 loaded no
project-scope server from it) and removed (`ADAPTER_DATA_VERSION` 2026-07-25.2 → 2026-07-28.1): writing a config the
client may never read is worse than no fallback. Repo `.mcp.json` sharing is verified for Claude Code only.
`iris-mcp-all` was also removed from the managed server set — as a peer row it invited registering all five servers
*and* the aggregate, double-registering every tool; `CANONICAL_SERVERS` is now the five leaf servers and any
`iris-mcp-all` entry is treated as foreign (read-only, never modified).

**Docs:** [`packages/client-config/README.md`](packages/client-config/README.md) (adapter table + certification
dispositions, both generated), the root README's *The manager: `iris-mcp-clients`* section, and
[`docs/client-config/`](docs/client-config/) — whose per-client snippets are now the documented manual **fallback**
behind the manager.

## [Pre-release — 2026-07-27] — Epic 32: Governance File & Editors (`IRIS_GOVERNANCE_FILE`)

### Added — `IRIS_GOVERNANCE_FILE`: a portable governance policy file (`@iris-mcp/shared`, all five servers)

Governance policy gains a **file substrate** so one policy is portable across every MCP client instead of being
re-escaped into each client's `env` block: `IRIS_GOVERNANCE_FILE` points at a JSON file of exactly the same shape as
`IRIS_GOVERNANCE` (`{"global": {...}, "profiles": {...}}`, booleans only), parsed by the **same** `parseGovernanceConfig`
validation (reserved-key rejection included). Enforcement never moves — the servers keep sole authority at the existing
`dispatchToolCall` gate; the file is a config source, and the editors below are management surfaces.

- **Unset ⇒ inert.** With the variable unset no file is ever read (zero filesystem access) and behavior is byte-for-byte
  a pre-feature install (Rule #19, proven mechanically over resolved policy).
- **All env layers sit above all file layers** — the cascade is
  `env.profile ?? env.global ?? file.profile ?? file.global ?? presetSeed ?? defaultSeed`, so a governance file
  introduced later can never silently override an `IRIS_GOVERNANCE` setting you already had.
- **Fail-fast, never silently permissive.** A missing, unreadable, malformed, or invalid-shape file aborts startup
  naming the variable, the path, and the parse error.
- **Explicit path only** — never discovered or searched for; a relative path resolves against the server process's CWD
  (which the MCP *client* chooses), so prefer an absolute path. Read once at startup; no hot-reload in v1.
- **Attribution.** `iris_server_profiles` and the `iris-governance://{profile}` resource now report a per-key
  `configSource` (`env` | `file` | `preset` | `default`) — an additive report field, emitted unconditionally.

**No new MCP tool, no new governance key, no tool-count change, and the frozen Epic-14 baseline (`1e62c5ad5bf7`, 141
keys) is untouched.**

### Added — the `iris-mcp-governance` CLI (a second `bin` in `@iris-mcp/shared`)

`validate` · `get` · `set` · `unset` · `preset` · `effective` · `diff` · `universe`, single-sourced with the shared
engine: every parse goes through the server's own loader (so `validate` prints the exact text a server would fail
startup with) and `effective`/`diff` compose the same cascade functions the servers enforce with, never a
reimplementation. `set`/`unset` write the file atomically (temp + rename, existing key order preserved) and
re-validate with rollback on failure. `preset` prints env-level wiring and **writes nothing** — the safety preset is
sourced from the process environment only, never from a file. `universe` renders the **full** governed-key universe
(frozen baseline ∪ the five servers' registered tool keys, derived from their built dist ∪ the framework
`iris_server_profiles` tool) with the real `mutates`/default-enabled classifications, closing the gap where
`effective`/`diff` cannot enumerate keys they would have to import a server package to see. Exit codes `0`/`1`/`2` and
a one-object `--json` envelope on every operational outcome, matching the `iris-mcp-credentials` contract. Until
publish: `node packages/shared/dist/cli/governance-cli.js <command>`.

### Added — VS Code extension governance editor (`iris-mcp-launcher`)

An "Open Governance Editor" command that edits the shared governance file visually — the same engine, the same file
every client's servers read. Reload semantics are stated at every surface: the view reflects file state at open/refresh,
and a server must be restarted to apply an edit.

**Docs:** the root README's [Governance file](README.md#governance-file-iris_governance_file) and
[`iris-mcp-governance` CLI](README.md#iris-mcp-governance-cli) sections, `packages/shared/README.md`, and the
extension README's *Governance editor* section.

## [Pre-release — 2026-07-25] — Epic 31: Server Manager Connection Integration (`IRIS_SERVER_MANAGER`)

### Added — Import connections from the InterSystems Server Manager VS Code extension (`@iris-mcp/shared`, all five servers)

A new, fully opt-in connection source alongside the existing `IRIS_*`/`IRIS_PROFILES` model: if you already curate IRIS
connections in the [InterSystems Server Manager](https://marketplace.visualstudio.com/items?itemName=intersystems-community.servermanager)
VS Code extension, set `IRIS_SERVER_MANAGER=auto` and the suite reads those `intersystems.servers` definitions straight
out of your VS Code settings files — no re-typing host/port/username into every MCP client's config. Each imported
definition becomes a named profile addressable via the existing `server` parameter, exactly like an `IRIS_PROFILES`
entry, with full session isolation (its own `IrisHttpClient`) and identical governance-cascade behavior.

Five new environment variables, all optional. The feature as a whole is **off by default**: with `IRIS_SERVER_MANAGER`
unset, no settings file is ever touched, zero filesystem access, and the other four have no effect at all (each states
its own default below):

- `IRIS_SERVER_MANAGER` (default `off`) — `"auto"` imports what it finds; `"required"` additionally fails startup if
  zero definitions are found, if `IRIS_SM_SERVERS` matches none of them, or if every found definition is rejected by
  field validation or the "must declare its own `username`" guard. An unrecognized value fails fast, naming the valid
  set.
- `IRIS_SM_SERVERS` (unset — import all) — comma-separated allow-list of server names to import.
- `IRIS_SM_SETTINGS_PATHS` (unset — normal discovery) — an escape hatch that replaces discovery entirely with an
  explicit, `;`/`:`-separated list of `settings.json` paths.
- `IRIS_SM_WORKSPACE` (unset — the process CWD) — the workspace directory whose `.vscode/settings.json` is the
  highest-precedence source.
- `IRIS_CREDENTIAL_HELPER` (unset) — an operator-configured command that prints a password to stdout for a server name
  appended as its final argument; link 3 of the credential chain below.

**Server-Manager-saved passwords are never readable outside VS Code, by design** — they live in VS Code's own
SecretStorage, cryptographically unreachable from any external process. A password-less imported definition is instead
completed by a three-link credential chain, in order: (1) explicit env (`IRIS_PROFILES.<name>.password` /
`IRIS_PASSWORD` for `default`), live only for direct callers such as the CLI below; (2) the OS keychain (Windows
Credential Manager / macOS Keychain / libsecret), service `iris-mcp`, account `<name>`; (3) `IRIS_CREDENTIAL_HELPER`.
If every link is exhausted the profile is excluded at startup with a remediation log line naming all three options;
under `IRIS_SERVER_MANAGER=required` this fails startup instead.

A new bundled CLI, **`iris-mcp-credentials`** (shipped as a `bin` of `@iris-mcp/shared`, so `npx iris-mcp-credentials`
works wherever the suite is installed), does the one-time per-machine setup: `set <name>` stores a password in the OS keychain (interactive prompt or `--stdin`), `delete
<name>` removes it, `list [--json]` lists stored names (never values), and `test <name> [--connect] [--json]` runs
the real credential chain and optionally live-probes the resolved connection. Every output path is secret-free by
construction (known secrets substring-redacted; a secret too short to redact safely withholds the whole message body).

**Provenance is now visible end to end.** `iris_server_profiles` roster entries gain `source` (`"env"` or
`"server-manager"`) and `sourceFile` (the settings file, for Server-Manager-sourced profiles); the optional
`IRIS_AUDIT_LOG` audit trail gains a matching optional `profileSource` per entry. Both are attribution-only — they
never feed into any governance decision, which still keys purely on the profile NAME. A name collision (the same name
defined by both `IRIS_*`/`IRIS_PROFILES` and Server Manager) is resolved in favor of the environment definition every
time, with one aggregate startup log notice naming both provenance sources and every colliding name.

**Strictly additive.** With `IRIS_SERVER_MANAGER` unset (the default), **no Server Manager data enters the profile
registry** and every profile's connection fields — `host`, `port`, `username`, `password`, `namespace`, `https`,
`baseUrl`, `timeout` — are byte-for-byte today's `loadProfileRegistry` output. The one deliberate difference is the
additive `source: "env"` attribution field described above (a reviewed widening of the pre-feature back-compat
fixtures — see the Story 31.3 Dev Notes). Both properties are mechanically proven by the Rule #19 back-compat tests,
against fixtures that put a populated `.vscode/settings.json` on disk to prove it is not read when off. No new MCP
tool, no new governance key: the frozen governance baseline (`1e62c5ad5bf7`, 141 keys) and every package's tool count
are unchanged (Rule #31 — the discovery tool gained fields, not actions).

Delivered across the epic's four npm-suite stories: 31.0 (settings-file discovery + JSONC parsing +
`IRIS_SERVER_MANAGER`/`IRIS_SM_*` parsing), 31.1 (the three-link credential chain), 31.2 (the `iris-mcp-credentials`
CLI), and 31.3 (full registry merge semantics, provenance surfacing, and the closing live capstone: a real built
server, a real disposable workspace settings file, a real OS-keychain-stored password, and a real `iris_server_info`
call against live IRIS via a Server-Manager-sourced profile carrying no password in any config file). Epic 31's
remaining story, 31.4 (`iris-mcp-launcher`, a VS Code broker extension), ships as a **separate extension outside this
npm workspace** and is not part of this release; nothing above depends on it.

Documentation: the root [README](README.md) (env-var rows + [Server Manager connections](README.md#server-manager-connections-optional)
section — discovery order, the credential chain, collision precedence — and the plain-language
["Where do Server Manager passwords come from?"](README.md#where-do-server-manager-passwords-come-from-the-canonical-answer)
SecretStorage-boundary answer), [`tool_support.md`](tool_support.md) (framework-tool field note), all five server
per-package READMEs + [`packages/iris-mcp-all/README.md`](packages/iris-mcp-all/README.md) (per-server "Server Manager
connections" sections).

## [Pre-release — 2026-07-22] — Epic 30: Tool Visibility Presets (`IRIS_TOOLS_PRESET`)

### Added — Advertise-time tool visibility (`@iris-mcp/shared`, all five servers)

A new, orthogonal layer in front of the existing per-action governance gate: **visibility** answers
"does the agent know this tool exists?" at registration time, while governance continues to answer
"is this call allowed?" at call time. A hidden tool is never registered with the MCP SDK — absent
from `tools/list`, and calling it by name returns the SDK's standard unknown-tool error (never a
custom envelope, never a governance error). Three new environment variables, all optional and
**default `full`** (today's behavior):

- `IRIS_TOOLS_PRESET` (default `full`) — `"core"` (a ~10-tool everyday subset per server, ≤13
  runtime tools, tuned for small/cheap models) or `"developer"` (a persona filter hiding security
  & enterprise administration). An unrecognized value fails fast at startup, naming the valid
  values.
- `IRIS_TOOLS_DISABLE` (unset) — comma-separated tool names to hide; trailing-`*` wildcard
  supported (`iris_doc_*`); a bare `*` alone is rejected.
- `IRIS_TOOLS_ENABLE` (unset) — comma-separated tool names to force-show, beating both the preset
  and `IRIS_TOOLS_DISABLE` — punches a hole in a hidden family (e.g.
  `IRIS_TOOLS_DISABLE=iris_global_*` + `IRIS_TOOLS_ENABLE=iris_global_get`).

Resolution precedence: `ENABLE > DISABLE > preset > default-visible`. `iris_server_profiles` is
reserved and always visible (the discovery surface for this very feature); naming it literally in
`IRIS_TOOLS_DISABLE` fails startup, while a wildcard silently skips it. `iris_server_profiles`
additionally reports a new `toolVisibility` block (`{ preset, visibleTools, hiddenTools }` —
deliberately never the hidden tool names) and the effective-governance report/`iris-governance://`
resource omit keys belonging to hidden tools, so the agent's view of both layers stays
self-consistent.

Each of the 5 server packages declares an explicit `core`/`developer` roster
(`src/tools/presets.ts`) covering every one of its tools — enforced at server construction
(`assertPresetCoverage`, throws naming tool + preset on any gap) and at test time, so a future tool
added without a visibility disposition cannot ship silently mis-classified. `iris_env_diff` /
`iris_env_promote` are a declared pair, always co-visible in every preset (as of Story 38.4,
`iris_doc_get` / `iris_doc_edit` are a second pair, as of Story 39.5 `iris_message_search` /
`iris_message_body` are a third, and as of Story 40.1 `iris_test_coverage` / `iris_test_status` are a
fourth). Roster summary (runtime
tool counts, as of Story 46.2): `full` 35/27/25/22/8 (dev/admin/interop/ops/data), `core`
15/13/12/10/8, `developer` 35/11/25/10/8 — every `core` server lands at about 13 runtime tools, a
guideline and not a hard limit (L-4; dev is at 15).
Measured `tools/list` payload bytes/tokens per server × preset are recorded in the suite README's
[Tool Visibility Presets](README.md#tool-visibility-presets) section (up to ~58% fewer bytes under
`core` on `@iris-mcp/dev`).

**Strictly additive — `IRIS_TOOLS_PRESET` unset (the default) is byte-for-byte today's `tools/list`
for every server**, mechanically proven by a Rule #19 back-compat snapshot test and a live smoke
against the built `dist/` output. No new tool, no new/changed governance key, no bootstrap bump:
this is a `@iris-mcp/shared` + per-package `presets.ts`-only, TypeScript-layer capability (frozen
governance baseline `1e62c5ad5bf7` and `BOOTSTRAP_VERSION` unchanged; package `tools[]` arrays and
their existing count assertions are untouched). Delivered across four stories: 30.0 (visibility
engine — env parsing, resolution, constructor filter, `assertPresetCoverage`), 30.1 (preset rosters
× 5 packages + `TOOL_PAIRS`), 30.2 (`iris_server_profiles` surfacing + the payload-measurement
script), and 30.3 (this docs + live-smoke closing story).

Documentation: the root [README](README.md) (env-var rows + new [Tool Visibility
Presets](README.md#tool-visibility-presets) section — layering rules, rosters, measured payload
table), [`tool_support.md`](tool_support.md) (visibility note), all three
[`docs/client-config/*.md`](docs/client-config/) guides (`env` examples), all five server
[per-package READMEs](packages/) + [`packages/iris-mcp-all/README.md`](packages/iris-mcp-all/README.md)
(per-server "Tool Visibility" sections with runtime counts) and
[`packages/shared/README.md`](packages/shared/README.md) (visibility engine Public-API section) —
tool counts (104 / 109 advertised) unchanged everywhere.

## [Pre-release — 2026-07-12] — Epic 29: Tool-Call Observability & Session Audit Log (`IRIS_AUDIT_LOG`)

### Added — Tool-Call Observability & Session Audit Log (`@iris-mcp/shared`, all five servers)

An opt-in, structured, secrets-free audit trail of every MCP tool call — the concrete answer to
"what did the AI do to prod last Tuesday?" for regulated (e.g. healthcare) deployments. Three new
environment variables, all optional and **default-OFF**:

- `IRIS_AUDIT_LOG` (unset = OFF) — absolute path to a JSONL audit file. Setting it enables
  auditing for every tool call across all five servers via a single interception point in
  `McpServerBase.handleToolCall` — no per-tool changes, automatic coverage of all present and
  future tools.
- `IRIS_AUDIT_LOG_MAX_MB` (default `50`) — rotates the file at this size (`<path>` → `<path>.1`,
  single generation).
- `IRIS_AUDIT_LOG_PARAMS` (default `false`) — when `true`, entries also carry the call's redacted
  parameter values; the default logs parameter key names only.

Each entry records `ts`/`session` (per-process UUID)/`seq` (per-session monotonic)/`serverPkg`/
`tool`/`action`/`profile`/`namespace`/`outcome` (`ok`/`error`/`denied`)/`durationMs`/`paramKeys`,
plus a structured `denyReason` (+ `presetApplied` when a safety preset, not an explicit override,
caused the denial) on denied entries and a sanitized-only `error` message on error entries.
Redaction (recursive walk of the args object, credential-name-family key match →
`"[REDACTED]"`, 2 KB string truncation) runs BEFORE anything reaches the write queue, proven
secrets-free under fuzz testing and a live smoke grep. A post-startup sink failure (e.g. an
unwritable file mid-session) never blocks or fails a tool call — it degrades, warns once, and
counts a `droppedEntries` total flushed at shutdown; a *startup-time* unwritable directory fails
fast instead, so an operator who configured auditing never runs unaudited by accident.

**Logging is server configuration, not a governed tool — deliberately NOT bypassable via
`IRIS_GOVERNANCE`.** No new tool, no new governance key, no bootstrap bump: this is a
`@iris-mcp/shared`-only, TypeScript-layer capability (frozen governance baseline `1e62c5ad5bf7`
and `BOOTSTRAP_VERSION` unchanged). With `IRIS_AUDIT_LOG` unset (the default), behavior is
byte-for-byte unchanged — no audit file, no `fs` writes attempted (Rule #19 mechanical proof).
Delivered across three stories: 29.0 (interceptor + writer foundation), 29.1 (outcome/denial/action
fidelity + concurrency + shutdown flush), and 29.2 (this docs + live-smoke closing story — see
[Compliance & Auditability](README.md#compliance--auditability) for the full model, the entry
format, and the disambiguation from the pre-existing IRIS-native `iris_audit_manage`/
`iris_audit_events` security-audit tools).

Documentation: the root [README](README.md) (env-var rows + [Compliance &
Auditability](README.md#compliance--auditability) section), [`tool_support.md`](tool_support.md)
(disambiguation note), all three [`docs/client-config/*.md`](docs/client-config/) guides (`env`
examples), all five server [per-package READMEs](packages/) +
[`packages/iris-mcp-all/README.md`](packages/iris-mcp-all/README.md) (per-package "Audit Logging"
sections) and [`packages/shared/README.md`](packages/shared/README.md) (audit framework-surface
section) — no tool count moves (framework surface, not a tool).

## [Pre-release — 2026-07-11] — Epic 28: SQL Performance Advisor

### Added — `/dev/sql/advise-data` endpoint (`ExecuteMCPv2.REST.SqlAdvisor.cls`)

Story 28.1: the **first ObjectScript handler** for the `iris_sql_analyze` tool family (the
existing four actions are TS/SQL-only via the Atelier `action/query` endpoint — Rule #47
correction settled in Story 28.0). Given `{ "query": "<sql>", "namespace"?: "<ns>" }`, the new
`POST /dev/sql/advise-data` route returns in ONE round-trip: the verbatim server-side
`EXPLAIN <query>` plan text (`##class(%SQL.Statement).%ExecDirect(, "EXPLAIN "_query)` reading
the first row's `Plan` column — live-confirmed byte-for-byte identical to the existing `explain`
action's `action/query` call), the enumerated `{schema, table, className}` list of tables the
plan actually reads (parsed from its `Read master map`/`Read index map` marker lines, alias
-stripped and deduplicated), and the `%Dictionary.CompiledIndex` rows (grouped per table,
including the verbatim order-preserving `Properties` string) needed for the Story 28.2 TS
heuristic engine's `missing-index` leading-subscript check. No separate tune-metadata payload —
`stale-stats` is read straight off the plan's own `Warning: Table X is not tuned.` block,
preserved verbatim in `plan` (Story 28.0 finding). This story is a pure PRODUCER: no TS tool
wiring, no governance key, no consumer ships here — Story 28.2 captures reference fixtures from
this endpoint's live output, and Story 28.3's `advise` action is the first live caller.

`BOOTSTRAP_VERSION`: `1e2008753853` → `6422caf6ec31` (new bootstrapped class, Rule #24; added to
both hand-maintained bootstrap rosters per Rule #39). Frozen governance baseline `1e62c5ad5bf7`
untouched (no governance key added in this story).

### Added — Heuristic engine + fixtures (Story 28.2, `packages/iris-dev-mcp/src/tools/sqlAdvisor.ts`)

A pure-TypeScript engine, `analyzeAdviceData(raw, ctx)`, that turns the Story 28.1 endpoint's raw
materials (`{ plan, tables, indexes }`) into ranked findings for the five heuristics pinned in
spec §4: `full-scan`, `missing-index` (with a `suggestedDdl` and confidence `high`/`medium` by
predicate shape), `stale-stats` (read straight off the plan's own `Warning:` block), `unused-index`
(reusing the existing `indexUsage` marker parser), and `plan-anomaly` (temp-file markers, shared
vocabulary with `GROUP BY`/`ORDER BY`/joins). Unrecognized/garbage plan text degrades to
`findings: []` + a `"plan format not recognized"` note — the engine never throws and never guesses
(AC 28.2.3). Every finding carries `evidence` + `planExcerpt`; never a recommendation against a
`%*`/`INFORMATION_SCHEMA` system schema. All 46 tests replay 8 fixtures reference-captured live
from `/dev/sql/advise-data` against the new durable `ExecuteMCPv2.Tests.AdvisorFixture` table
(Rule #36 — fixture-only class, absent from the bootstrap manifest). No tool wiring, no
`mutates`/governance change, no bootstrap change in this story — `BOOTSTRAP_VERSION` stays
`6422caf6ec31`.

### Added — `advise` action on `iris_sql_analyze` (Story 28.3, closing story)

Wires the Story 28.2 engine to the Story 28.1 endpoint behind a new `advise` action — the
market-differentiating advisor capability, strictly advisory (recommends + cites evidence; never
applies anything; no `applyIndex` write ships in v1). **Strictly additive** — the four pre-existing
actions' request/response shapes are byte-for-byte unchanged (dedicated Rule #19 snapshot test),
and **tool count is unchanged** (`advise` is a new action on an existing tool, not a new tool —
Rule #31). The frozen Epic-14 governance baseline (hash `1e62c5ad5bf7`, 141 keys) is **unchanged**
— `advise` is a non-baseline **`mutates: "read"` → enabled by default** key (a `read` still requires
classification — `assertGovernanceClassification` throws on an unclassified non-baseline key).
Suite governance-key count: **200 live / 59 post-foundation → 201 live / 60 post-foundation**.

- **`query` mode** — posts the SQL to `POST /dev/sql/advise-data`, runs the result through
  `analyzeAdviceData`, and renders evidence-first text (findings ranked by confidence: high, then
  medium, then low) plus `structuredContent: { mode: "query", findings, analyzed: { statements,
  skipped }, notes }`. Zero findings render an explicit "no findings, here's what was checked"
  message — never a silent empty (spec §3).
- **`workload` mode** (`workload: true`, mutually exclusive with `query`) — advises the top-`topN`
  (default 5, max 20) recent statements from `INFORMATION_SCHEMA.STATEMENTS ORDER BY Timestamp
  DESC` (the Story 28.0-pinned source), one endpoint round-trip per statement, aggregating findings.
  `topN` caps real scan work, not just output size (Rule #38) — each analyzed statement is a full
  `EXPLAIN` + dictionary round-trip. A statement that fails to prepare is skipped (`analyzed.skipped`
  increments), not fatal to the call; if the workload source itself is unavailable on the platform
  (not expected on this instance per Story 28.0, but coded defensively for other editions), the
  action returns a clear capability message, never a raw SQLCODE dump.
- Every action key now carries a truthful `mutates` classification: `{ explain: "read", stats:
  "read", indexUsage: "read", running: "read", advise: "read" }`.

Documentation: [`packages/iris-dev-mcp/README.md`](packages/iris-dev-mcp/README.md) (new `advise`
row + governance-defaults note + worked example), [`tool_support.md`](tool_support.md) (endpoint
column updated + new Epic 28 governance-defaults note), the root [README](README.md) (governance
table row updated) and [`packages/iris-mcp-all/README.md`](packages/iris-mcp-all/README.md)
(description updated) — tool counts (28 / 104) unchanged everywhere; only the governance-key count
and the `iris_sql_analyze` action list move.

## [Pre-release — 2026-07-10] — Epic 27: Environment Diff & Promotion

### Added — `iris_env_diff` / `iris_env_promote` (`@iris-mcp/dev`) + `promote-environment-change` prompt

The suite's moat feature: cross-profile drift detection and (gated) promotion, covering exactly
the surfaces that live OUTSIDE git in a real IRIS shop — ObjectScript source, namespace mappings,
Interoperability System Default Settings, web applications, and system config. Answers "what's
different between stage and prod?" in one call instead of a manual export/compare dance. Suite
tool count: **102 → 104** (dev **26 → 28**; advertised incl. the framework tool **107 → 109**).

- **`iris_env_diff`** ([packages/iris-dev-mcp/src/tools/env-diff.ts](packages/iris-dev-mcp/src/tools/env-diff.ts))
  — compares two configured server profiles (`source`/`target`) across up to five domains:
  - **`mappings`**, **`defaultSettings`**, **`webapps`**, **`config`** (the DEFAULT `domains` set —
    no `spec` needed) and **`documents`** (OPT-IN only — requires `spec`, a comma-delimited
    document spec with `*`/`?` wildcards; a bare `*` is refused unless `allowWide:true`, per Rule
    #38's timeout guidance) — the `documents` domain being compared by SHA-256 content hash via the
    new ObjectScript endpoint `POST /dev/doc/hashes` (`ExecuteMCPv2.REST.EnvSync.cls`), while the four
    config domains use their own read endpoints (see [`tool_support.md`](tool_support.md)).
  - Each requested domain is fetched/diffed in its OWN try/catch (per-domain error isolation,
    mirrors `iris_health_check`'s per-area isolation — Epic 23/Rule #41): a domain that hard-errors
    (e.g. `defaultSettings` against a namespace with no Interoperability schema) is reported in an
    `errors` map and does NOT abort the other domains; the call is `isError:true` only when EVERY
    requested domain fails.
  - System Default Settings values whose setting name looks credential-ish (`password`/`secret`/
    `key`/`token`/`pwd`/`passphrase`/`credential`/`cert`/`private`/`salt`, case-insensitive) are
    REDACTED in every diff bucket — the plaintext never leaves the server. `onlyInTarget` entries
    (in every domain) are always INFORMATIONAL — never a deletion signal, in this or any future
    version. Pure **read**, **enabled by default**.
- **`iris_env_promote`** ([packages/iris-dev-mcp/src/tools/env-promote.ts](packages/iris-dev-mcp/src/tools/env-promote.ts))
  — two actions:
  - **`plan`** (read, enabled by default) — a pure transform of a prior `iris_env_diff` result into
    an ordered, numbered promotion plan (dependency order: mappings → documents → defaultSettings
    → webapps → config), plus a SHA-256 `planHash` of the source diff. Every `onlyInTarget` diff
    entry becomes a `warning`, never a step — no delete/remove operation exists anywhere in any
    plan, in this or any future version.
  - **`execute`** (write, **DEFAULT-DISABLED** — deliberately NOT `defaultEnabled`; promotion is a
    real environment-mutating write, not a recovery-of-last-resort action like
    `iris_production_control:clean`) — runs an ALLOWLISTED subset of a plan's steps against
    `target`, behind FOUR refuse-before-any-write gates, each mutating nothing on failure:
    (1) `confirm:true`; (2) a non-empty `steps` allowlist whose every index exists in the plan;
    (3) plan-hash freshness (the SAME `diff` that produced the plan is re-hashed and compared,
    refusing a stale plan, plus a plan/diff step-consistency re-derivation that refuses a
    hand-edited plan); (4) the TARGET profile's OWN governance policy must enable every write
    family the allowlisted steps use — this is what stops a caller on an unrestricted profile from
    writing into a governance-locked target. Steps run in plan order and HALT ON THE FIRST FAILURE
    (a partial apply is always reported, never hidden). Every write RE-FETCHES the current value
    from `source` live at execute time — the plan carries no write data, and a credential value is
    forwarded to `target` without ever appearing in this tool's own output (success or failure
    path). `documents` steps are PUT sequentially then compiled in ONE batched call.
  - Enable via `IRIS_GOVERNANCE`, e.g. `{"global":{"iris_env_promote:execute":true}}`.
- **Framework**: `ToolContext.resolveProfileClient(profileName)` ([packages/shared](packages/shared))
  — resolves an `IrisHttpClient` for any named profile (not just the call's own `server`), reusing
  the exact per-profile client construction/caching the `server` param resolution already uses.
  Additive; existing tools see no behavioral change (Rule #19 snapshot).
- **`promote-environment-change` prompt** ([packages/iris-dev-mcp/src/prompts/promoteEnvironmentChange.ts](packages/iris-dev-mcp/src/prompts/promoteEnvironmentChange.ts))
  — the previously-gated prompt (Epic 25 spec `03-skills-prompts-pack.md` §3) now ships: params
  `source`, `target`, `spec?`; encodes the review-before-write workflow (scoped diff → review with
  the user → plan → explicit step allowlist → confirmed execute → re-diff verify), and states the
  no-deletions guarantee, the secrets-exclusion redaction, and the default-disabled write status.
  Suite prompt count: **10 → 11** (dev **3 → 4**); `skills/promote-environment-change/` generated
  (`pnpm gen:skills`) — no gated prompt remains in the pack.
- The frozen Epic-14 governance baseline (hash `1e62c5ad5bf7`, 141 keys) is **unchanged** — every
  new key here (`iris_env_diff`, `iris_env_promote:plan`, `iris_env_promote:execute`) is
  non-baseline.
- `BOOTSTRAP_VERSION` **`e5c18edd00c0` → `1e2008753853`** (Story 27.0 — new
  `ExecuteMCPv2.REST.EnvSync.cls`, added to both bootstrap rosters per Rule #39).

Documentation: root [README.md](README.md) (dev 26 → 28, 102 → 104 tools, ASCII diagram, the
`iris_env_diff`/`iris_env_promote` governance-defaults table rows plus a dedicated
`iris_env_promote:execute` safety-model callout, the "11 prompts" pack + new prompt row, the
now-stale gated-prompt note removed), [`packages/iris-dev-mcp/README.md`](packages/iris-dev-mcp/README.md)
(new "Environment Tools" reference section with the governance/safety callout, new Prompts row,
namespace-scoping count), and [`tool_support.md`](tool_support.md) (two new rows + dev → 28 /
ExecuteMCPv2-backed 78 → 80 / suite → 104 package / 109 advertised + Epic 27 governance-defaults
note + prompt tally 10 → 11).

## [Pre-release — 2026-07-09] — Epic 26: Interoperability Message Resend / Replay

### Added — `iris_message_resend` (`@iris-mcp/interop`) + `resend-failed-messages` prompt

Completes the interop troubleshooting loop: the suite could already find, trace, and diagram a
failed message (Epic 21) but stopped short at "resend it via the Management Portal." This adds a
resend/replay tool and a matching workflow prompt. Suite tool count: **101 → 102** (interop
**21 → 22**; advertised incl. the framework tool **106 → 107**).

- **`iris_message_resend`** ([packages/iris-interop-mcp/src/tools/message-resend.ts](packages/iris-interop-mcp/src/tools/message-resend.ts),
  `ExecuteMCPv2.REST.MessageResend.cls` via `POST /interop/message/resend` +
  `POST /interop/message/resend/preview`) — three actions built against the pinned
  `Ens.MessageHeader:ResendDuplicatedMessage` API (Story 26.0 probe, the same call the SMP's own
  "Resend" button uses — NOT the deprecated `ResubmitMessage`/`ResendMessage` family):
  - **`preview`** (read) — per header ID (1–100): id, session, source/target item, status, time,
    body classname (+ existence check — a missing body class does not block resend but is
    invisible on the header state), a first-~1KB body summary, and a resendability verdict + reason
    steering toward Request-type `Status=Error` headers (the correct retry target) and flagging
    Response-type error headers as likely a no-op.
  - **`resend`** (write) — resend up to 100 explicit `headerIds`. Per-header result
    `{originalId, newHeaderId?, ok, error?}`; a bad header does not abort the batch.
  - **`resendFiltered`** (write) — bounded `item` (required) + `status` (default `'Errored'`) +
    `from`/`to` time-window (required `from`, max 7 days) filter, with a dry-run-first double gate
    (Epic-20 pattern): `dryRun` defaults `true` and resends NOTHING; executing requires BOTH
    `dryRun:false` AND `confirm:true`. `maxMessages` caps the batch (default 100, hard cap 500) —
    over-cap is refused, not truncated-and-executed.
  - Every dangerous input is rejected ObjectScript-side BEFORE any mutation: numeric header IDs,
    `item`+`from` required, ≤7-day window, ≤500 count (naming the count found), the confirm double
    gate, and a `Ens.Director.IsProductionRunning()` precheck (fast, clear refusal instead of N
    failing resend attempts). **GOVERNANCE:** `preview` is a pure **read, enabled by default**;
    `resend`/`resendFiltered` are truthfully classified `write` and are **DEFAULT-DISABLED** —
    unlike `iris_production_control:clean`'s `defaultEnabled` recovery exception (Epic 20), resend
    deliberately does NOT default-enable, because it duplicates business/clinical data flow
    downstream rather than recovering a wedged production. Enable via `IRIS_GOVERNANCE`, e.g.
    `{"global":{"iris_message_resend:resend":true,"iris_message_resend:resendFiltered":true}}`.
    The frozen Epic-14 governance baseline (hash `1e62c5ad5bf7`, 141 keys) is **unchanged** — every
    new key here is non-baseline. **DUPLICATION HAZARD:** resending an already-processed message
    delivers its data again downstream — always `preview` first.
- **`resend-failed-messages` prompt** ([packages/iris-interop-mcp/src/prompts/resendFailedMessages.ts](packages/iris-interop-mcp/src/prompts/resendFailedMessages.ts))
  — the previously-gated prompt (Epic 25 spec `03-skills-prompts-pack.md` §3) now ships: params
  `item`, `since`; encodes the dry-run-first workflow (preview → review with the user → execute on
  explicit approval → verify new headers via `iris_production_messages`), and states both the
  duplication hazard and the default-disabled write status. Suite prompt count: **9 → 10** (interop
  **2 → 3**); `skills/resend-failed-messages/` regenerated (`pnpm gen:skills`); `promote-environment-change`
  (dev, Epic 27) remains the sole gated prompt.
- `BOOTSTRAP_VERSION` **`13b4b5f003ab` → `1f3afba4ac52`** (Story 26.1 — new
  `ExecuteMCPv2.REST.MessageResend.cls`, 26 embedded classes, added to both bootstrap rosters per
  Rule #39).

Documentation: root [README.md](README.md) (interop 21 → 22, 101 → 102 tools, ASCII diagram, the
`iris_message_resend` governance-defaults table row, the "10 prompts" pack + new prompt row),
[`packages/iris-interop-mcp/README.md`](packages/iris-interop-mcp/README.md) (new
`iris_message_resend` tool-reference subsection with the duplication hazard + governance snippet,
new Prompts row, namespace-scoping count), and [`tool_support.md`](tool_support.md) (new row +
interop → 22 / ExecuteMCPv2-backed 78 → suite → 102 package / 107 advertised + Epic 26
governance-defaults note + prompt tally 9 → 10).

## [Pre-release — 2026-07-09]

### Fixed — `iris_execute_tests` silent result truncation (`@iris-mcp/dev`, HIGH)

`iris_execute_tests` could silently under-report results for slow test classes: `total` and
`details` were truncated to whichever methods happened to finish before the first non-empty poll,
with **no error and a green-looking envelope** (a 41-method class reported as `total: 2`;
reproduced live: a 5-method class with ~1s methods reported `total: 1`). Fast classes returned
correct full sets, which is why the bug hid in casual use — it bit precisely on the large/slow
classes whose coverage matters most. Reported externally (FHIR Bridge dev, CPPCON-1214) 2026-07-09;
this is the long-observed Rule #35 "early partial snapshot" behavior, now root-caused as a defect
in our own poll loop (not in IRIS, not in the Atelier work queue).

**Root cause** (`packages/iris-dev-mcp/src/tools/execute.ts` poll loop): the Atelier
`GET /work/{id}` endpoint signals "job still running" with a `Retry-After` header, and each GET
**drains the results accumulated since the previous GET** (delta semantics — verified live: the
same run's methods arrived spread across successive drains). The loop accepted the FIRST non-empty
drain as the final result set, ignoring the `Retry-After` signal it had already computed one line
above, and discarded everything still arriving.

**Fix**: the poll loop now **accumulates every drain** into a map keyed by `class::method` (which
also dedupes correctly if an endpoint variant ever returns cumulative sets instead of deltas) and
finalizes **only when `Retry-After` is absent** (job complete). Notably, the initially proposed
fix — "wait for completion, then take the terminal poll's result" — was itself insufficient and
was caught by the live smoke: with delta semantics the terminal drain carries only the *tail* of
the run (the live check returned `total: 1` again, just a *different* method), so accumulation
across drains is required, not optional.

Regression tests (mocked, default suite): delta-drain accumulation (fails against both the
original bug and the insufficient first fix), cumulative-set dedupe, empty-partial keep-polling,
and empty-terminal completion. Live before/after evidence: pre-fix 1/5 → post-fix 5/5 (class
level) and 1/1 (method level) against HSCUSTOM. The Rule #35 operational caveat (compare returned
`total` against the expected count) remains good defense-in-depth, and the
`deploy-and-test-class` prompt keeps teaching it.

## [Pre-release — 2026-07-08] — Epic 25

### Added — Epic 25: MCP Prompts Capability + Agent Skills Pack (`@iris-mcp/shared` + all servers)

A pack of 9 workflow-shaped **MCP prompts** (parameterized instructions served via the protocol's
`prompts` capability, teaching a client the correct tool *sequence* for a task), plus a generated,
installable [`skills/`](skills/README.md) directory for Claude Code/Copilot skill loaders. **Strictly
additive, TS/content-only** — no ObjectScript, no `BOOTSTRAP_VERSION` change, **no new tool or
governance key anywhere**, and the frozen Epic-14 governance baseline (hash `1e62c5ad5bf7`, 141
keys) is **unchanged**. Prompts are a separate MCP protocol capability from tools (Rule #31): every
package `index.test.ts` tool-array count/`getToolNames`/`toHaveLength` assertion is unchanged, and
the suite tool count stays **101** (106 advertised, incl. the framework `iris_server_profiles` tool
on every server).

- **Framework `prompts` capability** (`@iris-mcp/shared`, Story 25.0) — a new `PromptDefinition`
  type + optional `prompts?: PromptDefinition[]` on `McpServerBaseOptions`, registered in the
  `McpServerBase` constructor and wired through the MCP SDK's own `prompts/list`/`prompts/get`
  handlers. A server with no prompts registered advertises **no** `prompts` capability and is
  byte-for-byte unchanged (mechanical capability-snapshot proof, Rule #19); a server with ≥1 prompt
  additionally advertises `prompts:{listChanged:true}`.
- **The v1 pack — 9 prompts, per-server** (Stories 25.1/25.2) — ops: `check-system-health`,
  `run-external-backup`; dev: `diagnose-slow-query`, `objectscript-review`, `deploy-and-test-class`;
  interop: `trace-message-flow`, `recover-stuck-production`; admin: `provision-project-environment`,
  `audit-security-posture`. `@iris-mcp/data` ships no prompts in v1. Two additional prompts are
  **gated** and intentionally not registered yet: `resend-failed-messages` (interop, ships with
  Epic 26) and `promote-environment-change` (dev, ships with Epic 27).
- **`skills/` generator** (`scripts/gen-skills.mjs`, + `--check` mode, Rules #18/#25 shape) —
  single-sources each prompt's content into `skills/<name>/SKILL.md` (YAML frontmatter + workflow
  body) and a `skills/README.md` install guide, every output DO-NOT-EDIT-stamped.
- **Tool-name rot prevention** (`scripts/validate-prompts.mjs`, wired into the default vitest
  suite) — extracts every `iris_[a-z0-9_]+` token referenced in prompt/skill bodies and asserts it
  is a real, currently-registered tool name across all five packages + the framework tool, so a
  future tool rename breaks CI rather than shipping a broken workflow to users.
- **CR 24.0-1 / Rule #44 `readOnlyHint` cross-check** (folded into Story 25.1, `@iris-mcp/iris-mcp-all`)
  — a default-suite test that flags any governance-baseline key classified `read` whose owning
  tool declares `annotations.readOnlyHint: false`, unless justified. Found 15 pre-existing
  tool-scoped-annotation divergences (all verified safe, none required reclassification);
  `baseline-classifications.ts` and the frozen `governance-baseline.ts` are both untouched.

Documentation: root [README.md](README.md) (new "Workflow Prompts & Agent Skills" capability
section), each per-server `packages/<pkg>/README.md` (new "Prompts" section matching the existing
"Tool Reference" style; `@iris-mcp/data`'s states "No prompts in v1"), and
[`tool_support.md`](tool_support.md) (a note that prompts are a separate, non-tool MCP capability,
not counted in any per-server tool table).

## [Pre-release — 2026-07-08]

### Added — Epic 24: Governance Safety Presets + SQL Resource Caps (`@iris-mcp/shared`)

A one-word "point it at production in read-only mode" safety preset, plus two optional hard caps
on `iris_sql_execute`. **Strictly additive, TS-only, no new tools/governance keys** — the frozen
Epic-14 governance baseline (hash `1e62c5ad5bf7`, 141 keys) is **unchanged**; suite tool count stays
**101** (package `index.test.ts` tool-array lengths unchanged everywhere, Rule #31). No
`BOOTSTRAP_VERSION` change — nothing on the IRIS side is touched.

- **`IRIS_GOVERNANCE_PRESET`** (`"read-only"` | `"full"`, optional) — a new layer in the governance
  cascade (`profile.explicit ?? global.explicit ?? preset ?? defaultSeed`) that, when set to
  `"read-only"`, denies every action a tool's `mutates` classification marks `"write"` and allows
  every `"read"` action, suite-wide, across all five servers — including the `defaultEnabled`
  writes (Epic 20's `iris_production_control:clean`), which are still denied ("read-only means
  read-only"). An explicit `IRIS_GOVERNANCE` override at either layer still wins over the preset.
  A denial caused by the preset (not an explicit `false`) carries `structuredContent.presetApplied:
  "read-only"` so a client can distinguish the two. Unset (or `"full"`, an explicit alias) is a
  pure pass-through — byte-for-byte today's behavior (Rule #19). New generated artifact
  `packages/shared/src/baseline-classifications.ts` (`BASELINE_ACTION_CLASSIFICATIONS`) gives the
  preset a truthful read/write verdict for all 141 frozen-baseline keys, cross-checked against each
  tool's own annotations; a completeness test enforces exact key-set parity against the live
  baseline. The frozen `governance-baseline.ts` itself is never touched (Rules #20/#23/#25).
- **`IRIS_SQL_MAX_ROWS`** (positive integer, optional) — a hard cap on `iris_sql_execute`'s
  effective row limit: `effectiveLimit = min(caller_maxRows ?? 1000, IRIS_SQL_MAX_ROWS)`. When the
  cap actually reduces the caller's requested limit, the response carries `rowsCapped: true`
  (distinct from the pre-existing `truncated`/`totalAvailable` — both may be present together).
- **`IRIS_SQL_TIMEOUT`** (positive number of **seconds**, optional) — forwarded as a per-request
  timeout override to `iris_sql_execute`'s HTTP call (converted to milliseconds internally).
- **Unset caps are byte-for-byte today's behavior** (Rule #19): with neither env var set,
  `iris_sql_execute`'s output has no `rowsCapped` field and its `http.post` call carries no timeout
  option at all (not even an explicit `undefined` third argument) — a mechanical no-op test asserts
  the call signature is unchanged.

Documentation: [README.md](README.md) (env-var table + new "Read-only mode" marketing subsection
under "Multiple Servers & Governance" + Backward Compatibility note), the per-client guides
([`docs/client-config/claude-code.md`](docs/client-config/claude-code.md),
[`claude-desktop.md`](docs/client-config/claude-desktop.md),
[`cursor.md`](docs/client-config/cursor.md) — copy-pasteable `env` blocks), and
[`packages/iris-dev-mcp/README.md`](packages/iris-dev-mcp/README.md) (SQL caps note on
`iris_sql_execute` + the read-only-preset-applies-to-all-servers framework note, Rule #31).

## [Pre-release — 2026-07-07]

### Added — Epic 23: Composite Health Check (`@iris-mcp/ops`)

One new read tool, `iris_health_check`, that runs a composite health check across up to 9 IRIS
instance areas in ONE round-trip and returns a structured verdict (`healthy` / `warning` /
`critical`) with a per-area finding explaining why — the intended FIRST call of any diagnostic
session, replacing 6+ separate calls with documented, overridable thresholds. **Strictly
additive** — every existing tool/schema/output is unchanged (ops package `index.test.ts` count
20 → 21), and the frozen Epic-14 governance baseline (hash `1e62c5ad5bf7`, 141 keys) is
**unchanged** — the new key is a non-baseline **`mutates: "read"` → enabled by default** under
`IRIS_GOVERNANCE` (an operator can still disable it explicitly). Suite tool count: **100 → 101**
(ops **20 → 21**; advertised incl. the framework tool **105 → 106**). `BOOTSTRAP_VERSION`
unchanged in this story (`13b4b5f003ab`, shipped by Story 23.1) — this story is TypeScript-only.

- **`iris_health_check`** ([packages/iris-ops-mcp/src/tools/health.ts](packages/iris-ops-mcp/src/tools/health.ts), `ExecuteMCPv2.REST.Health:HealthCheck` via `GET/POST /monitor/health`) — optional `areas` (subset of the 9 areas; an empty array or omission means all 9), optional `thresholds` (partial overrides of the 8 default warning/critical thresholds, applied purely client-side — never sent to the endpoint). Output `structuredContent`: `{verdict, checkedAt, findings, raw}`; `findings[]` carries one entry per CHECKED area (`{area, level, metric, value, threshold, explanation}`, `level` one of `ok`/`warning`/`critical`/`notApplicable`/`error`).
- **Server-side raw, client-side judgment** (architecture decision H5, split across Story 23.1 ObjectScript + this story): the endpoint returns per-area raw values only with per-area Try/Catch fault isolation; every threshold, per-area level rule, and the overall verdict are computed here in TypeScript, so a threshold tweak never needs a bootstrap bump. `journal`/`license`/`lockTable` thresholds are ASCENDING (% full or % used — high is bad); only `dbFreePct` is DESCENDING (% free — low is bad; Story 23.0 direction-correction finding). `system`/`mirror`/`ecp`/`interop` are informational in v1 (no ok/warning threshold — always `ok`, or `notApplicable` when not configured; CR 23.0-3).
- **`memory` area DROPPED, not folded into `system`** (Story 23.0 finding) — no reliable instance-wide memory-health signal exists in IRIS (`SYS.Stats.Buffer` measures cache turnover, not exhaustion; `SYS.History.SharedMemoryData` is `[Internal]`-flagged and inconsistently populated). Passing `areas: ["memory"]` is rejected by the Zod input schema with the full list of the 9 valid areas.
- **`databases` per-DB aggregation** (CR 23.0-4): the worst-DB (by severity: critical > error/warning > ok, `notApplicable` excluded) drives the area's single finding; the full per-DB breakdown (`{name, size, maxSize, mounted, openFailed}` per database) stays in `raw.databases`. A DB with `maxSize=0` (IRIS's own "unlimited" recommendation) or `mounted=false` reports `notApplicable` — v1 has no volume-level disk-exhaustion signal for those (CR 23.0-1); a genuine `%OpenId` failure (`openFailed=true`, Story 23.1) reports `level: "error"` instead, distinct from the benign `notApplicable` cases.
- **`license` prefers the IRIS-authoritative figure** (CR 23.0-2): `licenseCurrentPct` (from `SYS.Stats.Dashboard`, emitted by Story 23.1) is used when present; falls back to `currentCSPUsers / userLimit * 100` only when absent, with a `notApplicable` guard when `userLimit=0` (core/unlimited-user license) and no authoritative figure exists.
- **Error isolation never fakes a critical verdict**: a failed probe for one area yields `level: "error"` for that area only (the endpoint's sanitized message, verbatim) — every other area's finding stays intact, and `error` counts as `warning` severity for the overall verdict (never `critical` on its own). A `notApplicable` finding never affects the verdict either way.
- **Input validation** (CR 23.0-6 / CR 23.1-1): the Zod `areas` enum is the authoritative validator (the endpoint itself stays permissive by design) — `memory` and any other unknown area name is rejected with the valid-options list; `areas: []` is treated the same as omitting the parameter (all 9 areas); threshold overrides accept any number independently (including inverted or extreme values, e.g. `journalPctCrit: 1`, per AC 3) with `NaN`/non-numeric values already guarded by `z.number()`.

Documentation: [`packages/iris-ops-mcp/README.md`](packages/iris-ops-mcp/README.md) (new "Health Check Tool" reference section + a full `iris_health_check` Tool Examples entry with the threshold table + the **read / enabled-by-default** governance callout), [`tool_support.md`](tool_support.md) (new row + ops → 21 / ExecuteMCPv2-backed 76 → 77 / suite → 101 package / 106 advertised + Epic 23 governance-defaults note + a "Fields returned" entry for the `structuredContent` shape), the root [README](README.md) (ops 20 → 21, 100 → 101 tools, ASCII diagram, and a health-check capability line in both the Servers table and the "Which Server Do I Need?" table).

## [Pre-release — 2026-07-03]

### Added — Epic 22: Lines-of-Code Counter (`@iris-mcp/dev`)

One new read tool, `iris_loc_count`, that counts lines of code in the connected **namespace's** ObjectScript documents (CLS/MAC/INT/INC — decision D1: the namespace dictionary, not a filesystem), bucketing every line as blank / source code / source comment / test code / test comment with comment-density and test-footprint percentages plus a capped top-N largest-documents list (decision D5). **Strictly additive** — no existing tool/schema/output modified (dev package `index.test.ts` count 25 → 26), and the frozen Epic-14 governance baseline (hash `1e62c5ad5bf7`, 141 keys) is **unchanged** — the new key is a non-baseline **`mutates: "read"` → enabled by default** under `IRIS_GOVERNANCE`. Suite tool count: **99 → 100** (dev **25 → 26**; advertised incl. the framework tool **104 → 105**). `BOOTSTRAP_VERSION` **`c3cc801cfead` → `919124293f66`** (4 new embedded classes: `ExecuteMCPv2.Loc.{Classifier,Scanner,Generate}` + `ExecuteMCPv2.REST.Loc`; bootstrap set 20 → 24 classes; final hash includes the CR 22.0-1/-2/-3/-5 review fixes — string-mask longest-match backtracking parity, facade topN 1..100 clamp, metadata-accumulator reset, and mid-stream enumeration-error propagation).

- **`iris_loc_count`** ([packages/iris-dev-mcp/src/tools/loc.ts](packages/iris-dev-mcp/src/tools/loc.ts), `ExecuteMCPv2.REST.Loc:LocCount` via `GET /dev/loc`, backed by the ObjectScript library `ExecuteMCPv2.Loc.*`) — input `spec` (**REQUIRED**, comma-delimited `*`/`?` document spec, e.g. `MyPkg.*.cls,*.mac`; whole-namespace scans need an explicit `*` and accept the ~60s gateway-timeout risk — decision D2), `namespace`, `includeGenerated` (default false — compiler-generated `.int` double-counts its source class/routine, decision D7), `topN` (default 20, max 100), `format` (`summary` ASCII table / `csv` — client-side rendering of the reference `cos_loc_counter.sh` output shapes; `structuredContent` always carries the full result object verbatim).
- **Classifier parity + upgrades over the reference bash/AWK tool** (decision D3): faithful port of the stateful line classifier (leading `//`/`///`/`;`/`#;`/`##;` markers, `#Define`-style directives are CODE, stateful `/* … */` blocks incl. same-line pairs and code-after-terminator, string-literal masking with `""` escapes so markers inside literals never match, `Test*`/lifecycle method scoping via brace-depth tracking) — upgraded to resolve file-level test classes via **transitive** `%IsA("%UnitTest.TestCase")` (catches project-intermediate base classes the reference regex misses) and embedded-python method bodies via `%Dictionary.CompiledMethod.Language` (leading `#` is a comment only inside python bodies). Routines/includes are never test-bucketed by name alone (no directory heuristic exists in a namespace — documented delta from the reference's `/tests/`-path rule). The bucket-sum === totalLines invariant is enforced per document and in aggregate as a hard error.
- **Cross-verified against the reference tool** (AC 22.0.12): over the loaded `ExecuteMCPv2` package vs the same 44 `.cls` files on disk, all four code/comment buckets matched **exactly** (sourceCode 8677, sourceComment 2463, testCode 2997, testComment 665); total/blank differed by exactly +44 — one trailing empty line per document returned by `GetTextAsArray` (probe-documented artifact).

Documentation: [`packages/iris-dev-mcp/README.md`](packages/iris-dev-mcp/README.md) (Code Metrics table + `iris_loc_count` example + the **read / enabled-by-default** governance callout), [`tool_support.md`](tool_support.md) (new row + dev → 26 / ExecuteMCPv2-backed 75 → 76 / suite → 100 package / 105 advertised + Epic 22 governance-defaults note), the root [README](README.md) and [`packages/iris-mcp-all/README.md`](packages/iris-mcp-all/README.md) (99 → 100, dev 26), and [`docs/migration-v1-v2.md`](docs/migration-v1-v2.md) (99 → 100, dev 25 → 26).

## [Pre-release — 2026-07-02]

### Added — Epic 21: Message Trace Sequence Diagram (`@iris-mcp/interop`)

One new read tool, `iris_message_diagram`, that renders an Interoperability message trace as a **Mermaid `sequenceDiagram`** — the Management Portal's Visual Trace as renderable text (FR129). **Strictly additive** — `iris_production_messages` (the raw-rows tool) and every existing tool/schema/output are byte-for-byte unchanged (full-object `toEqual` snapshots, Rule #19), and the frozen Epic-14 governance baseline (hash `1e62c5ad5bf7`, 141 keys) is **unchanged** — the new key is a non-baseline **`mutates: "read"` → enabled by default** under `IRIS_GOVERNANCE` (an operator can still disable it explicitly). Suite tool count: **98 → 99** (interop **20 → 21**; advertised incl. the framework tool **103 → 104**). `BOOTSTRAP_VERSION` progressed per ObjectScript story (Rule #24): **`5376735fabab` → `5bd5579c25c1`** (Story 21.0 library + endpoint, incl. review fixes) → **`1040c6dcfce3`** (Story 21.1 episode tier + dedup + I3, incl. review fixes).

**Clean-room provenance** (architecture decision G2): the generation library is a fresh ObjectScript implementation written against a distilled behavioral spec — the stakeholder-owned reference tool was consulted for **functional requirements only**; no reference code, identifiers, or sample data are embedded, and all test fixtures are synthetic.

- **`iris_message_diagram`** ([packages/iris-interop-mcp/src/tools/diagram.ts](packages/iris-interop-mcp/src/tools/diagram.ts), `ExecuteMCPv2.REST.Interop:MessageDiagram` via `GET /interop/production/messages/diagram`, backed by the clean-room ObjectScript library `ExecuteMCPv2.Diagram.*` — decision G1) — input `sessionIds` (1–20), `labelMode` (`full`/`short`), `maxRows` (default 2000, max 10000, `truncated` flag), `dedup` (default `true`), `namespace`. Output per decision G3: one summary line + fenced ```` ```mermaid ```` block per session in `content`; `structuredContent` = `{ diagrams: [{ sessionId, mermaid, messageCount, warnings, truncated, dedupOf? }], count }`. Participants derive from config item names (first-appearance order, sanitized ids, collision suffixes); `Invocation` maps to arrow style (Inproc sync `->>` / Queue async `-->>`); requests correlate to responses (Inproc by reversed endpoints with `CorrespondingMessageId` confirmation; Queue by `CorrespondingMessageId` with a `ReturnQueueName` fallback). Generation is best-effort: anomalies (unpaired messages, correlation conflicts, unknown invocations) become `%%` comments AND structured `warnings[]`, never a failed call. (Story 21.0)
- **Two-tier loop compression** (the reference tool's readability strategy; pair tier Story 21.0, episode tier + nesting Story 21.1): contiguous identical request/response **pairs** collapse to `loop N times` blocks, and contiguous identical multi-hop **episodes** (detected with a depth stack over sync calls, including queue-rooted and envelope-wrapper flows, with abandoned-request unwinding) collapse to labelled episode loops that nest the pair loops (2-space indentation per level). Episode signatures include inner loop counts and error state, and exclude trace-utility events (which stay in the rendered body); warnings survive both tiers. A 1200-message repetitive trace renders in under 40 lines; a non-repetitive trace's diagram is byte-for-byte unchanged by the episode tier.
- **Cross-session dedup** (Story 21.1): identical flows across the requested sessions collapse by comparing diagrams with the session-metadata header **and per-message row-id tokens in warning comments** normalized — the duplicate entry keeps its own metadata and reports `dedupOf` = the first session id with that flow; disable with `dedup: false`. *(The row-id masking is a post-epic smoke fix, 2026-07-03: anomaly warnings name each session's own message ids — e.g. the unpaired-request warning virtually every async service-initiated session carries — which otherwise kept structurally-identical flows from ever comparing equal on real traces. Masking applies to the comparison only; rendered diagrams keep their real ids, and payload differences such as error text still block dedup.)*
- **Improvements over the reference tool:** **I1** — errored messages (`IsError`/`ErrorStatus`) render an ` [ERROR]` label suffix + a sanitized one-line `%%` error summary mirrored into `warnings[]`, and error state joins pair AND episode signatures so an errored iteration never merges into a clean loop. **I2** — each diagram opens with a session-metadata header (`%% Session <id>: <n> messages, <first> .. <last>`). **I3** (Story 21.1, resolves CR 21.0-1 by stakeholder decision) — the Queue-pairing `ReturnQueueName` fallback fires only when BOTH values are **non-empty** and equal: empty==empty no longer false-pairs a one-way async request with a later CorrId-less response-typed row (both now stay unpaired with warnings). Deliberate, documented deviation from reference behavior.
- **Error-summary consistency across namespaces** (post-epic smoke fix, 2026-07-03): in a namespace without the Ens error-domain message tables mapped (observed on SADEMO), `ErrorStatus` renderings came out as locale-prefixed kernel boilerplate — `خطأ #ErrGeneral: Unknown status code: <Ens>ErrGeneral (…)`. The shared summary cleaner (`ExecuteMCPv2.Diagram.Loader:CleanStatusText`) now strips stacked word-code prefixes (not just numeric `#5001`) and rebuilds the `Unknown status code: <code> (params)` boilerplate into the resolved shape `ERROR <code>: params`, so I1 error comments read identically wherever the diagram is generated. Already-resolved renderings (and their `<Ens>…` bracket codes — legitimate error info) pass through untouched. **Addendum (same day):** the locale word on *resolved* renderings (`خطأ <Ens>ErrGeneral: …` vs `ERROR <Ens>ErrGeneral: …`) is chosen per REST worker process by `GetErrorText`'s message-table selection, making the SAME session's diagram vary across workers — `CleanStatusText` now also normalizes a leading `خطأ ` before a bracket code to `ERROR `, so error summaries are deterministic across worker processes too.

Documentation: [`packages/iris-interop-mcp/README.md`](packages/iris-interop-mcp/README.md) (monitoring-table row + dedicated `iris_message_diagram` section with options table, example mermaid output, and the **read / enabled-by-default** governance callout), [`tool_support.md`](tool_support.md) (new row + interop → 21 / ExecuteMCPv2-backed 74 → 75 / suite → 99 package / 104 advertised + Epic 21 governance-defaults note), the root [README](README.md) and [`packages/iris-mcp-all/README.md`](packages/iris-mcp-all/README.md) (98 → 99, interop 21, governance-defaults table row), and [`docs/migration-v1-v2.md`](docs/migration-v1-v2.md) (98 → 99, interop 20 → 21).

## [Pre-release — 2026-06-30]

### Added — Epic 20: Production `clean` action + "write, default-enabled" governance (`@iris-mcp/interop` + `@iris-mcp/shared`)

A new `clean` action on `iris_production_control`, plus a shared-foundation governance extension to ship it enabled-by-default while keeping its classification truthful. **Strictly additive** — the 5 existing lifecycle actions' request bodies + output shapes are byte-for-byte unchanged (full-object `toEqual`, Rule #19), and with no tool opting into the new `defaultEnabled` marker every other new write still default-disables (byte-for-byte the pre-F2 governance seed). The frozen Epic-14 governance baseline (hash `1e62c5ad5bf7`, 141 keys) is **unchanged**. **Tool count unchanged** (`clean` is a new action, not a new tool; interop stays **20**). `BOOTSTRAP_VERSION` **`daeb5f0bd525` → `5376735fabab`** (`ExecuteMCPv2.REST.Interop` handler).

- **`iris_production_control` gains `clean`** ([packages/iris-interop-mcp/src/tools/production.ts](packages/iris-interop-mcp/src/tools/production.ts), `ExecuteMCPv2.REST.Interop:ProductionControl` via `/interop/production/control`) — maps to `Ens.Director.CleanProduction(pKillAppDataToo)` (an `[ Internal ]` IRIS method the Management Portal's director UI uses). Clears a **stopped** production's stale runtime state (queues, job-status, suspended messages) to unwedge a production `recover` cannot fix; `recover` is the **preferred** first response and `clean` is a **last resort** (surfaced in the tool description and the MCP server `instructions` field). By default (`killAppData` omitted/false) only transient runtime state is cleared. Setting `killAppData: true` **also** wipes the persistent `^Ens.AppData` business state (HL7 sequence numbers, file/FTP done-file tables → duplicate re-ingestion, RecordMap/X12 batch/control state); this destructive wipe is **double-gated** — refused unless `confirm: true` is also supplied (changes nothing otherwise, live-verified per Rule #26). `CleanProduction`'s running-guard is preserved (refusal surfaced via `SanitizeError`, no opaque `<…>` crash). Governance: `clean` is truthfully `mutates: "write"` (destructive hint stays true) but **enabled by default** via the new `defaultEnabled` mechanism; an operator can still disable it with an explicit `IRIS_GOVERNANCE` `{"global":{"iris_production_control:clean":false}}` override.
- **"Write, default-enabled" governance mechanism** ([packages/shared/src/tool-types.ts](packages/shared/src/tool-types.ts), [packages/shared/src/governance.ts](packages/shared/src/governance.ts), architecture decision **F2**) — a new optional `defaultEnabled?: string[]` marker on `ToolDefinition` feeds a `defaultEnabledWrites` set, threaded as an **optional, default-empty** parameter through `defaultSeed`/`effective`/`getEffectivePolicy` (and the discovery tool + governance resource, so all three agree — no drift). A `write` key in that set seeds to `true`. Lets a truthful write ship enabled-by-default **without** mislabelling it as a read and **without** touching the frozen baseline. Empty set ⇒ byte-for-byte today's seed.

### Fixed — Epic 20: latent `recover` argument bug

- **`iris_production_control` action `recover`** previously called `Ens.Director.RecoverProduction(tForce)` — but `RecoverProduction()` takes **no arguments**, so the extra arg raised `<PARAMETER>` at runtime. Corrected to the no-arg call ([src/ExecuteMCPv2/REST/Interop.cls](src/ExecuteMCPv2/REST/Interop.cls)); live-verified against a Troubled production before/after.

Documentation: [`packages/iris-interop-mcp/README.md`](packages/iris-interop-mcp/README.md) (control-tool row + `killAppData`/`confirm` params + `clean` detail + governance-defaults note), the root [README](README.md) (new "Write, default-enabled" governance subsection documenting the `defaultEnabled` mechanism + `clean`), [`tool_support.md`](tool_support.md) (control endpoint action annotation + Epic 20 governance-defaults note; tool count unchanged at 20), and [`docs/tool-annotation-audit.md`](docs/tool-annotation-audit.md) (control Notes updated).

## [Pre-release — 2026-06-18]

### Added — Epic 19: Server & Governance Discovery (`@iris-mcp/shared`, all servers)

One new **framework-provided** read tool, registered once in the shared server base (`packages/shared/src/server-base.ts`) — like the `server`-param injection (D2) and the governance resource (D6) — so it appears uniformly on all five servers without any per-package `tools/index.ts` wiring (architecture decision **E1**). **Strictly additive** — with neither `IRIS_PROFILES` nor `IRIS_GOVERNANCE` set, behavior is byte-for-byte today's plus this one optional-to-call tool (back-compat mechanical proof, Rule #19). TypeScript-only: **no `BOOTSTRAP_VERSION` bump** (no ObjectScript) and the frozen Epic-14 governance baseline (hash `1e62c5ad5bf7`, 141 keys) is **unchanged** — the new key is a non-baseline `read`, governed via `mutates` classification, not baseline membership. Per-server *package* tool counts are unchanged (the tool is not in any package array); each server's *advertised* surface gains +1, so the suite advertises **103** tools (98 package + 5 × the one framework tool).

- **`iris_server_profiles`** ([packages/shared/src/server-discovery.ts](packages/shared/src/server-discovery.ts), in-memory — no IRIS connection) — **call this first.** Reports (1) the configured server-profile roster with non-secret connection metadata (`name`, `isDefault`, `host`, `port`, `username`, `namespace`, `https`, `baseUrl`, `timeout`) — the **`password` is never included** (built via an explicit allow-list, never a spread-and-delete, so a future profile field cannot leak); and (2) the effective governance policy (enabled/disabled action map) for a selected profile (optional `profile` arg, default `default`) or every profile (`allProfiles: true`), computed via the same `getEffectivePolicy` engine the governance resource uses (so the two cannot drift). Governance-classified `read` → **enabled by default** (an operator can still disable it via `IRIS_GOVERNANCE`). The call-first guidance also lives in the MCP server `instructions` field (surfaced at connect time). Companion: the per-profile governance resource template's `list` callback now enumerates one `iris-governance://<profile>` entry per configured profile, so resource-reading clients can discover the roster too.

Documentation: the root [README](README.md) (new "Discovering profiles & policy" section + advertised-count note), every per-package README (new "Framework Tools" subsection), [`packages/iris-mcp-all/README.md`](packages/iris-mcp-all/README.md) (discover-first note), and [`tool_support.md`](tool_support.md) (new "Framework tools" section + advertised-count column, suite 98 package / 103 advertised).

## [Pre-release — 2026-06-16]

### Added — Epic 17: Interop & Dev Tools (`@iris-mcp/interop` + `@iris-mcp/dev`)

Two new tools plus an enhancement to `iris_production_item`. **Strictly additive** — every new mutating action is governance-classified `write` and is disabled by default under an `IRIS_GOVERNANCE` policy; reads are enabled by default. The frozen Epic-14 governance baseline (hash `1e62c5ad5bf7`, 141 keys) is unchanged — the new keys are governed via per-action `mutates`, not baseline membership. Suite tool count: **96 → 98** (interop **19 → 20**, dev **24 → 25**). `BOOTSTRAP_VERSION` progressed per ObjectScript story (Rule #24) and ends at **`39dc932907cb`** (`ExecuteMCPv2.REST.Interop` handlers; `iris_sql_analyze` is Atelier/SQL-only and contributes no ObjectScript).

- **`iris_default_settings_manage`** ([packages/iris-interop-mcp/src/tools/defaultSettings.ts](packages/iris-interop-mcp/src/tools/defaultSettings.ts), `ExecuteMCPv2.REST.Interop:DefaultSettingsList`/`DefaultSettingsManage` via `/interop/defaultsettings`) — manage Interoperability System Default Settings (`Ens.Config.DefaultSettings`), the production-portable settings override layer. A setting is keyed by a 4-tuple (production / item / hostClass / setting); any omitted slot defaults to `*`. Actions: `list`/`get` (read, default-enabled), `set`/`delete` (write, default-disabled). Saves and deletes auto-update the production modification flags on the server — no manual recompile required.
- **`iris_sql_analyze`** ([packages/iris-dev-mcp/src/tools/sqlAnalyze.ts](packages/iris-dev-mcp/src/tools/sqlAnalyze.ts), Atelier `POST /action/query`) — analyze SQL via `EXPLAIN` and `INFORMATION_SCHEMA` views. Actions (all read, default-enabled): `explain` (query plan), `indexUsage` (maps/indexes parsed from the plan), `stats` (cached-statement statistics from `INFORMATION_SCHEMA.STATEMENTS`), `running` (currently-executing statements from `INFORMATION_SCHEMA.CURRENT_STATEMENTS`). `query` is required for `explain`/`indexUsage`. No ObjectScript handler — Atelier/SQL only.

### Changed — Epic 17: `iris_production_item` add/remove + arbitrary settings

- **`iris_production_item` extended with `add`/`remove` and arbitrary host/adapter settings** ([packages/iris-interop-mcp/src/tools/item.ts](packages/iris-interop-mcp/src/tools/item.ts), `ExecuteMCPv2.REST.Interop:ItemManage` via `/interop/production/item`) — two new actions, `add` (create a new config item in a production; requires `className`, optional `production` defaulting to the active production) and `remove`, both governance-classified `write` and default-disabled. The existing `enable`/`disable`/`get`/`set` actions are unchanged (baseline-grandfathered). Additionally, `set`/`add` now accept **arbitrary host/adapter settings**: the property keys `poolSize`/`enabled`/`comment`/`category`/`className` map to `Ens.Config.Item` properties, and any other key routes to an `Ens.Config.Setting` on the item (Target `Adapter` by default; suffix a key with `@Host` or `@Adapter` to force the target). This subsumes the previously-throwing `adapterClassName` key. Strictly additive — the existing 5 working property keys and the four prior actions' output shapes are byte-for-byte unchanged (back-compat assertion, Rule #19).

Documentation: [`packages/iris-interop-mcp/README.md`](packages/iris-interop-mcp/README.md) (new `iris_default_settings_manage` row + `iris_production_item` add/remove/arbitrary-settings note + examples), [`packages/iris-dev-mcp/README.md`](packages/iris-dev-mcp/README.md) (new `iris_sql_analyze` row + example), [`tool_support.md`](tool_support.md) (2 new rows + production_item note + interop → 20 / dev → 25 / ExecuteMCPv2-backed 73 → 74 / suite → 98 rollup), the root [README](README.md) and [`packages/iris-mcp-all/README.md`](packages/iris-mcp-all/README.md) (96 → 98), and [`docs/migration-v1-v2.md`](docs/migration-v1-v2.md) (96 → 98, interop 19 → 20, dev 24 → 25).

### Added — Epic 16: Operations Tools (`@iris-mcp/ops`)

Three new `@iris-mcp/ops` operations tools. **Strictly additive** — every new mutating action is governance-classified `write` and is disabled by default under an `IRIS_GOVERNANCE` policy; reads are enabled by default. The frozen Epic-14 governance baseline (hash `1e62c5ad5bf7`, 141 keys) is unchanged — the new tools are governed via per-action `mutates` + `defaultSeed`, not baseline membership. Suite tool count: **93 → 96** (ops **17 → 20**). `BOOTSTRAP_VERSION` progressed per ObjectScript story (Rule #24) from `e5f4f6d88c56` to **`fe972c4cb317`** (`ExecuteMCPv2.REST.Monitor`/`Dispatch` handlers).

- **`iris_process_manage`** ([packages/iris-ops-mcp/src/tools/process.ts](packages/iris-ops-mcp/src/tools/process.ts), `ExecuteMCPv2.REST.Monitor:ProcessGet`/`ProcessManage` via `/monitor/process` + `/monitor/process/manage`) — inspect one IRIS process by PID and terminate/suspend/resume it (`%SYS.ProcessQuery` for detail, `SYS.Process` for control). Actions: `get` (read, default-enabled), `terminate`/`suspend`/`resume` (write, default-disabled). A control action against the calling process or a critical/protected system job (`CanBeTerminated`/`CanBeSuspended = 0`) is refused by the server and changes nothing.
- **`iris_database_action`** ([packages/iris-ops-mcp/src/tools/database.ts](packages/iris-ops-mcp/src/tools/database.ts), `/monitor/database/action`) — runtime database-maintenance operations via `SYS.Database` (in `%SYS`), keyed on the database directory path. Actions (all write, default-disabled): `mount`/`dismount`/`compact`/`defragment`/`truncate`/`expandVolume`. Disjoint from the admin `iris_database_manage` (database CONFIG); this covers SYS.Database RUNTIME operations only. A missing/unknown directory is rejected with a clear error.
- **`iris_backup_manage`** ([packages/iris-ops-mcp/src/tools/backup.ts](packages/iris-ops-mcp/src/tools/backup.ts), `/monitor/backup/manage`) — run backups and freeze/thaw the instance via `Backup.General` (in `%SYS`), or list backup history. Actions: `listHistory` (read, default-enabled), `run`/`freeze`/`thaw` (write, default-disabled). `run` takes a required `taskName` (a user-defined Management Portal backup task; there are no predefined task names). **`restore` is NOT supported** (IRIS restore is interactive and not cleanly scriptable) and is rejected with a clear message.

Documentation: [`packages/iris-ops-mcp/README.md`](packages/iris-ops-mcp/README.md) (3 new tool rows + domain description), [`tool_support.md`](tool_support.md) (3 new rows + ops → 20 / ExecuteMCPv2-backed 70 → 73 / suite → 96 rollup + 73/96 ≈ 76%), the root [README](README.md) and [`packages/iris-mcp-all/README.md`](packages/iris-mcp-all/README.md) (93 → 96), and [`docs/migration-v1-v2.md`](docs/migration-v1-v2.md) (93 → 96, ops 17 → 20).

### Added — Epic 15: Security & Admin Tools (`@iris-mcp/admin`)

Four new `@iris-mcp/admin` security/administration tools plus an SQL-privilege extension to `iris_resource_manage`. **Strictly additive** — every new mutating action is governance-classified `write` and is disabled by default under an `IRIS_GOVERNANCE` policy; reads are enabled by default. The frozen Epic-14 governance baseline (hash `1e62c5ad5bf7`, 141 keys) is unchanged — the new tools are governed via per-action `mutates` + `defaultSeed`, not baseline membership. Suite tool count: **89 → 93** (admin **22 → 26**; the `iris_resource_manage` extension adds governance keys but no new tool). One consolidated `BOOTSTRAP_VERSION` for the epic at `e5f4f6d88c56` (Security/Dispatch ObjectScript handlers).

- **`iris_service_manage`** ([packages/iris-admin-mcp/src/tools/service.ts](packages/iris-admin-mcp/src/tools/service.ts), `ExecuteMCPv2.REST.Security:ServiceList`/`ServiceManage` via `/security/service`) — list, inspect, and toggle IRIS services and their authentication settings (`Security.Services` in `%SYS`). Actions: `list`/`get` (read, default-enabled), `enable`/`disable`/`set` (write, default-disabled).
- **`iris_ldap_manage`** ([packages/iris-admin-mcp/src/tools/ldap.ts](packages/iris-admin-mcp/src/tools/ldap.ts), `/security/ldap`) — list/inspect/create/modify/delete and validity-test IRIS LDAP configurations for delegated authentication (`Security.LDAPConfigs` in `%SYS`). Actions: `list`/`get`/`test` (read), `create`/`modify`/`delete` (write, default-disabled). `LDAPSearchPassword` is redacted by omission. The `test` action is a non-mutating config-validity check (config exists, required fields present, host syntactically valid) — there is no high-level LDAP connection-test API.
- **`iris_x509_manage`** ([packages/iris-admin-mcp/src/tools/x509.ts](packages/iris-admin-mcp/src/tools/x509.ts), `/security/x509`) — list/inspect/import/delete IRIS X.509 certificate credentials (`%SYS.X509Credentials` in `%SYS`). Actions: `list`/`get` (read), `import`/`delete` (write, default-disabled).
- **`iris_audit_manage`** ([packages/iris-admin-mcp/src/tools/audit.ts](packages/iris-admin-mcp/src/tools/audit.ts), `/security/audit`) — manage auditing configuration and the audit log (`%SYS.Audit*` in `%SYS`). Actions: `status`/`view` (read), `enable`/`disable`/`configureEvent`/`purge`/`export` (write, default-disabled). The destructive `purge` requires explicit bounds (a wildcard-only `"*"` value does **not** satisfy the bound gate) plus `confirm: true`. Distinct from `@iris-mcp/ops`'s read-only `iris_audit_events`.
- **`iris_resource_manage` extended with SQL object privileges** ([packages/iris-admin-mcp/src/tools/resource.ts](packages/iris-admin-mcp/src/tools/resource.ts), new `/security/sqlprivilege` endpoint) — three new actions: `grant`/`revoke` (write, default-disabled) and `listPrivileges` (read, default-enabled). Targets a schema, `schema.table`, or `schema.table(col1,col2)` for a user or role. Unlike the security-resource actions (which run in `%SYS`), SQL-privilege actions execute in the **target namespace** (the optional `namespace?` parameter), because SQL object privileges are namespace-scoped. Adds 3 governance keys, no new tool.

Documentation: [`packages/iris-admin-mcp/README.md`](packages/iris-admin-mcp/README.md) (4 new tool tables + the SQL-privilege section + namespace-scoping exception), [`tool_support.md`](tool_support.md) (4 new rows + privilege note + admin → 26 / suite → 93 rollup), the root [README](README.md) and [`packages/iris-mcp-all/README.md`](packages/iris-mcp-all/README.md) (89 → 93), and [`docs/migration-v1-v2.md`](docs/migration-v1-v2.md) (89 → 93).

## [Pre-release — 2026-06-15]

### Added — Epic 14: Multi-Server Profiles, Tool Governance, and the `resources` capability

A platform-foundation epic. Three strictly-additive capabilities land entirely in the shared layer (`@iris-mcp/shared`); the five server entry points and every existing tool handler are unchanged. **All additive — no breaking changes, no `BOOTSTRAP_VERSION` bump** (these are TypeScript-layer capabilities; nothing on the IRIS side changes). With neither new environment variable set, behavior is byte-for-byte identical to before.

- **Multi-server profiles (`IRIS_PROFILES`)** — a new optional JSON environment variable defines named IRIS instances: `{ "<name>": { host, port, username, password, namespace, https } }`. The existing `IRIS_*` variables synthesize a reserved `default` profile, so single-server installs are unchanged. Every tool gains an optional `server` parameter carrying **only** the profile name (credentials never leave the server process); omitted → `default`. `server` selects the instance and composes with the existing per-call `namespace` override (`server` picks the instance, `namespace` picks the namespace within it). Profiles may omit fields to inherit the default's. Each profile gets its own session/cookie cache (no cross-profile bleed); the default profile's client is established eagerly at startup exactly as today, and non-default profiles are negotiated lazily on first use.
- **Tool governance (`IRIS_GOVERNANCE`)** — a new optional JSON environment variable enables/disables individual tool actions, optionally per profile: `{ "global": { "<tool|tool:action>": true|false }, "profiles": { "<name>": { … } } }`. Effective policy resolves as `profile.explicit ?? global.explicit ?? defaultSeed`. The default seed (generated mechanically from the shipped tool catalog) enables every existing action and every new read action, and disables new write/change actions — so newly-added mutating capability is opt-in. Enforcement is **call-time** (it must be: the governing profile is selected per call via `server`): all tools stay advertised, but a disabled action returns a structured `isError` result `{ code: "GOVERNANCE_DISABLED", action, server }` without invoking the handler. With no `IRIS_GOVERNANCE` set, every tool is enabled — today's behavior.
- **New MCP `resources` capability** — the suite was tools-only; the shared server base now also advertises `resources` (`resources/list`, `resources/read`, `resources/templates/list`). A static `iris-governance://default` resource and an `iris-governance://{profile}` template return the effective policy map as JSON so a client can avoid issuing calls it knows are blocked. The resource is **advisory**; the call-time gate remains the authoritative boundary. Clients that ignore `resources` are unaffected.

Documentation: the root [README](README.md#multiple-servers--governance) gains a *Multiple Servers & Governance* section (model, cascade, worked example, back-compat promise); the three client-config guides ([Claude Code](docs/client-config/claude-code.md), [Claude Desktop](docs/client-config/claude-desktop.md), [Cursor](docs/client-config/cursor.md)) gain correctly-escaped copy-pasteable JSON-in-env blocks; and each per-package README links to the shared docs.

### Fixed

- **Docs: `@iris-mcp/ops` tool count reconciled to 17 and suite total to 89** ([tool_support.md](tool_support.md), [README.md](README.md), [packages/iris-mcp-all/README.md](packages/iris-mcp-all/README.md), [docs/migration-v1-v2.md](docs/migration-v1-v2.md)) — the `iris_alerts_manage` tool (added 2026-04-22, Story 12.6) had been propagated to `tool_support.md`'s ops section heading and Mix line (both already 17) but not to the Suite-wide rollup row or the suite/meta-package READMEs and migration guide (which still said 16). The ops count is now consistently **17** everywhere and the suite total is **89** (was 88). Epic 14 adds no new IRIS tools, so this 16→17 / 88→89 reconciliation is the only tool-count change. Routed from the Story 13.2 code review (CR 13.2) via Story 14.0; closes that deferred item. Docs-only — no `BOOTSTRAP_VERSION` bump.

## [Pre-release — 2026-05-29]

### Fixed

- **`iris_mapping_manage` now honors `subscript` for global mappings (create & delete)** ([src/ExecuteMCPv2/REST/Config.cls](src/ExecuteMCPv2/REST/Config.cls), [packages/iris-admin-mcp/src/tools/mapping.ts](packages/iris-admin-mcp/src/tools/mapping.ts)) — the handler previously passed the subscript as a `Subscript` property to `Config.MapGlobals`, which has **no such property**, so the subscript was silently dropped and the operation hit the **base** global instead of the subscript node. A request to map `%SYS("HealthShare") -> HSSYS` instead remapped base `%SYS -> HSSYS`, silently shadowing the system default (e.g. `^%SYS(...)` NLS tables), surfacing later as unrelated-looking failures like `#5911 'Character Set UTF-8 not installed'`. The delete path had the same defect (deleted the base instead of the node). Fix: a new `BuildMappingName` helper validates the subscript via `Config.MapGlobals.IsValidSubscript` and **encodes it into the global name** (`%SYS("HealthShare")`) — which is how `Config.MapGlobals` keys a subscript-level mapping — for both create and delete; the response `name` now echoes the full mapped node. Added a safety guard (`IsGuardedBaseMapping`): creating a **base** mapping (no subscript) for a `%`-prefixed system global is refused unless the new `force: true` parameter is passed. New regression tests in `ExecuteMCPv2.Tests.MappingTest` (9 fast deterministic methods) and `ExecuteMCPv2.Tests.MappingRoundTripTest` (a live CPF round-trip asserting that a subscript create/delete operates on the node and leaves the base mapping intact), plus 4 new `mapping.test.ts` cases; verified end-to-end against the live REST endpoint. A follow-up code review also threaded the caller's collation through the delete path so a range mapping created under a non-default collation can be deleted via the tool. Reported by FHIR Bridge dev (CPPCON-381); see [docs/known-bugs-2026-05-29-mapping-subscript.md](docs/known-bugs-2026-05-29-mapping-subscript.md). BOOTSTRAP_VERSION bumped `425c4448677c` → `8f0cf75be984`.

### Changed

- **`BOOTSTRAP_VERSION` bumped** from `425c4448677c` to `8f0cf75be984`. Covers the `Config.cls` mapping-subscript fix and the follow-up code-review patch (delete-path collation threading).

## [Pre-release — 2026-05-02]

### Changed

- **`iris_doc_export` description warns about workspace file watchers** ([packages/iris-dev-mcp/src/tools/export.ts](packages/iris-dev-mcp/src/tools/export.ts)) — appended a portable, host-agnostic warning to the tool description: if a workspace file watcher is syncing changes to the same IRIS server (e.g., an IDE extension with auto-sync enabled), the watcher must be paused before bulk export and restored after, otherwise concurrent watcher writes cause double-writes, PUT floods to the server, and on-disk corruption. The warning instructs the model to ask the user when uncertain how to pause the watcher or whether one is active. Complements existing user-instruction-level guidance in `~/.claude/CLAUDE.md` for Claude Code; the description text makes the same precondition portable across other MCP hosts (Cursor, Cline, custom agents) where CLAUDE.md is not loaded. Description-only change — no behavior change, no bootstrap bump.

## [Pre-release — 2026-04-23]

### Added

- **New tool `iris_routine_intermediate`** ([packages/iris-dev-mcp/src/tools/routine.ts](packages/iris-dev-mcp/src/tools/routine.ts)) — fetches the compiled-intermediate routine (`.1.int` / `.int`) corresponding to a class name. Surfaces the macro-expanded form IRIS executes at runtime — for LLMs that need to see what `$$$macros` expand to. Auto-resolves bare class names via candidate fallback; auth fail-fast on 401/403; compile-first hint on all-candidates-404. Closes capability gap vs. the external `intersystems-objectscript-routine-mcp` npm package identified in the 2026-04-23 competitive analysis. Pure TypeScript, Atelier-only — no `BOOTSTRAP_VERSION` bump. FR110 / Epic 13 / Story 13.1 (commit `2f24b66`).

### Fixed

- **`iris_execute_command` no longer returns a truncated non-JSON response for outputs >8KB** ([src/ExecuteMCPv2/REST/Command.cls](src/ExecuteMCPv2/REST/Command.cls)) — the I/O-redirect mnemonic was bound onto `$IO`, which in a CSP REST context IS the HTTP response stream. After `ReDirectIO(0)` + bare `Use tInitIO`, the mnemonic stayed bound and corrupted CSP's response-buffer state; at the ~8KB flush boundary the first ~8191 bytes of the JSON envelope were silently dropped and the client saw a truncated non-JSON body. The trigger is total response size, not command length — any command producing >8KB of captured output (via `Write`, or method calls that internally write) manifested the bug. Fix: open a separate null device (`##class(%Library.Device).GetNullDevice()`) as the redirect target so `$IO` is never modified. Verified via curl at 100 → 100,000 bytes of captured output; all return clean JSON envelopes. New regression test `TestLargeOutputCaptureOver8KB` in `ExecuteMCPv2.Tests.CommandTest` guards the pattern. BOOTSTRAP_VERSION bumped `974bbeab53a1` → `425c4448677c`. Reported by user 2026-04-23.

### Changed

- **`BOOTSTRAP_VERSION` bumped** from `974bbeab53a1` to `425c4448677c`. Covers the `Command.cls` null-device redirect fix.

## [Pre-release — 2026-04-22]

### Fixed

- **`iris_database_manage action:"modify"` now accepts `maxSize` and `expansionSize`** ([src/ExecuteMCPv2/REST/Config.cls](src/ExecuteMCPv2/REST/Config.cls)) — runtime size fields (`Size`, `MaxSize`, `ExpansionSize`) now route through `SYS.Database`; configuration fields (`Directory`, `Resource`, `MountRequired`, `MountAtStartup`, `ReadOnly`, `GlobalJournalState`) continue to route through `Config.Databases`. `modify` now calls `Config.Databases.Modify()` for config-only changes, then opens `SYS.Database.%OpenId(directory)` and `%Save()` for runtime changes. `create` uses `SYS.Database.CreateDatabase()` to create the physical DB file with `MaxSize` and `ExpansionSize` from the start, followed by `Config.Databases.Create()` for CPF registration. Before this fix, passing `maxSize`/`expansionSize` to `modify` produced `<PROPERTY DOES NOT EXIST>Modify *MaxSize,Config.Databases`. BUG-4.
- **`iris_docdb_property action:"create"` preserves requested type** ([packages/iris-data-mcp/src/tools/docdb.ts](packages/iris-data-mcp/src/tools/docdb.ts)) — the DocDB `POST /api/docdb/v1/{ns}/prop/{db}/{prop}` endpoint reads `type` from `%request.Data("type",1)` (a URL query parameter), not from the JSON request body. The handler was sending `{type: "..."}` in the body which was silently ignored, always storing `%Library.String`. Fix: type is now appended as `?type=<encoded>` with split/join encoding that preserves the `%` in IRIS type names (e.g. `%Integer`) as a literal `%` — passing `%25Integer` (standard `encodeURIComponent`) causes IRIS to look for class `%Library.25Integer`. Verified via `%Net.HttpRequest` probe: `?type=%Integer` stores `%Library.Integer`. BUG-5.
- **`iris_docdb_find` filter is applied** ([packages/iris-data-mcp/src/tools/docdb.ts](packages/iris-data-mcp/src/tools/docdb.ts)) — the find handler was posting the MongoDB-style filter directly as the request body, but the DocDB endpoint reads `requestBody.restriction`, not the filter object itself. Fix: added `buildDocDbRestriction()` to translate MongoDB operators (`$eq`, `$ne`, `$lt`, `$lte`, `$gt`, `$gte`) to DocDB predicate arrays `[field, value, operator]` and wraps the result in `{restriction: ...}`. Multiple field conditions are sent as an array of predicates (AND-combined). BUG-6.
- **`iris_production_manage action:"create"` now creates productions** ([src/ExecuteMCPv2/REST/Interop.cls](src/ExecuteMCPv2/REST/Interop.cls)) — handler was calling non-existent `Ens.Config.Production.Create()`. Now uses the `%Dictionary.ClassDefinition` + `ProductionDefinition` XData + compile path (same approach as the Management Portal's Production-New wizard). BUG-2. Also fixed `action:"delete"` which was calling non-existent `Ens.Config.Production.Delete()` — now deletes the class definition via `%Dictionary.ClassDefinition.%DeleteId()`, which triggers `Ens.Projection.Production.RemoveProjection()` to automatically clean up the `Ens.Config.Production` record. `iris_production_summary` now also includes registered-but-never-started productions from `Ens.Config.ProductionD`.
- **`iris_production_control` no longer fails with `<INVALID CLASS>`** ([src/ExecuteMCPv2/REST/Interop.cls](src/ExecuteMCPv2/REST/Interop.cls)) — replaced `$Get(tBody.%Get(…))` anti-pattern with direct `tBody.%Get(…)` + default. `$Get()` with a method-call argument triggers a multidimensional-variable access on the `%DynamicObject` that fails under the new strict evaluator. All five control actions (`start`, `stop`, `restart`, `update`, `recover`) unblocked by the same fix. BUG-3.
- **`iris_user_password action:"change"` now actually changes the password** ([src/ExecuteMCPv2/REST/Security.cls](src/ExecuteMCPv2/REST/Security.cls)) — handler was setting the `ChangePassword` boolean (force-change-on-next-login flag) instead of the `Password` property. Every change attempt failed with 'not a valid boolean'. BUG-1.

### Added

- **New tool `iris_alerts_manage`** ([packages/iris-ops-mcp/src/tools/alerts.ts](packages/iris-ops-mcp/src/tools/alerts.ts)) — single `reset` action calls `$SYSTEM.Monitor.Clear()` to reset the alert counter and system state. Counterpart to `iris_metrics_alerts`. `clear` (per-alert) and `acknowledge` actions deferred to Epic 13 — IRIS has no native API for either. FEAT-7.
- **`iris_oauth_manage create server` accepts `customizationNamespace`/`customizationRoles` + `supportedScopes` splitting** ([packages/iris-admin-mcp/src/tools/oauth.ts](packages/iris-admin-mcp/src/tools/oauth.ts)) — The server-create path was missing two required fields (`customizationNamespace`, `customizationRoles`) that `OAuth2.Server.Configuration` requires. Both fields are now exposed in the tool schema and default to `""` when omitted so IRIS doesn't reject the request with "Property required". `supportedScopes` is now split by whitespace or comma into a JSON array before sending to IRIS (IRIS expects a collection, not a raw string). FEAT-1.
- **`iris_transform_list` and `iris_rule_list` gain `prefix`/`filter`/`cursor` pagination** ([packages/iris-interop-mcp/src/tools/transform.ts](packages/iris-interop-mcp/src/tools/transform.ts), [packages/iris-interop-mcp/src/tools/rule.ts](packages/iris-interop-mcp/src/tools/rule.ts)) — HealthShare namespaces with 600+ transforms were unpageable. Both tools now accept `prefix` (dotted-prefix match, client-side), `filter` (case-insensitive substring, client-side), `cursor`/`nextCursor` pagination, and `pageSize` (default 100, max 1000). Server-side query unchanged. FEAT-3.
- **`iris_rest_manage get` adds `fullSpec` param; default returns summary** ([packages/iris-data-mcp/src/tools/rest.ts](packages/iris-data-mcp/src/tools/rest.ts)) — `fullSpec:false` (default) returns `{name, dispatchClass, namespace, swaggerSpec:{basePath, pathCount, definitionCount, description, title, version}}` to avoid 50KB+ swagger blobs. `fullSpec:true` returns the existing full response. FEAT-6.
- **`iris_user_password action:"change"` accepts `changePasswordOnNextLogin`** ([packages/iris-admin-mcp/src/tools/user.ts](packages/iris-admin-mcp/src/tools/user.ts)) — optional boolean. When true, forces the user to change their password on next login in the same `Security.Users.Modify()` call as the password change.
- **`iris_user_password action:"validate"` returns the active password policy** ([src/ExecuteMCPv2/REST/Security.cls](src/ExecuteMCPv2/REST/Security.cls)) — response includes `policy:{minLength, pattern}` so callers can see what rules are being enforced. FEAT-4.

### Fixed

- **`iris_global_list filter` is now case-insensitive by default** ([packages/iris-dev-mcp/src/tools/global.ts](packages/iris-dev-mcp/src/tools/global.ts)) — filter matching now lowercases both the filter string and each global name before comparing, so `"temp"` matches `"TempData"`, `"TEMPDATA"`, and `"tempdata"`. Matches `iris_doc_list` semantics. Add `caseSensitive:true` to restore the former case-sensitive behavior. Note: when `caseSensitive:false` (default), the filter is applied purely client-side — the full global list is fetched from the server to avoid the server's case-sensitive pre-filter silently dropping case variants. FEAT-8.
- **`iris_execute_command` error text no longer renders `خطأ` as `???`** ([packages/shared/src/http-client.ts](packages/shared/src/http-client.ts), [packages/shared/src/errors.ts](packages/shared/src/errors.ts)) — the shared HTTP client now reads response bodies via `response.text()` + `JSON.parse()` instead of `response.json()`, which explicitly decodes as UTF-8 per the Content-Type charset. `formatIrisErrors()` also checks the `msg` field in addition to `error`, `message`, and `summary`, covering IRIS NLS error objects that use `msg`. Non-ASCII Arabic (`خطأ`) and other multi-byte sequences are now preserved through the error path. Also closes the `iris_metrics_alerts` `Ø®Ø·Ø£` Latin-1 mojibake (BUG-7) which had the same root cause. FEAT-9/BUG-8.

### Changed (BREAKING, pre-release)

- **`iris_rest_manage list scope` values renamed to `'spec-first' | 'legacy' | 'all'`** ([packages/iris-data-mcp/src/tools/rest.ts](packages/iris-data-mcp/src/tools/rest.ts)) — old `'all'` behavior (hand-written `%CSP.REST` subclasses only) is now `'legacy'`. New `'all'` unions spec-first + legacy apps in a single response. Default `'spec-first'` is unchanged. No compat shim — pre-release. FEAT-2.

## [Pre-release — 2026-04-21]

### Fixed

- **`iris_execute_command` no longer crashes with "non-JSON response" on runtime errors** ([src/ExecuteMCPv2/REST/Command.cls](src/ExecuteMCPv2/REST/Command.cls)) — the Execute handler's catch blocks now fully restore I/O redirect state before calling RenderResponseBody, so the JSON error envelope reaches the HTTP response instead of the captured-output buffer. Bug #1.
- **`Utils.SanitizeError` no longer double-wraps error codes** ([src/ExecuteMCPv2/Utils.cls](src/ExecuteMCPv2/Utils.cls)) — a leading `ERROR #N: ` or `خطأ #N: ` prefix is stripped before the final `$$$ERROR` wrap, so chains collapse to a single prefix. Bug #11.
- **`iris_user_password` validate error message no longer over-redacts short candidates** ([src/ExecuteMCPv2/REST/Security.cls](src/ExecuteMCPv2/REST/Security.cls)) — the unconditional `$Replace` of the candidate password in the IRIS validation text is now gated on `$Length(tPassword) >= 8`, matching the existing partial-match loop threshold. Bug #8.
- **`iris_role_list` now returns each role's resources** ([src/ExecuteMCPv2/REST/Security.cls](src/ExecuteMCPv2/REST/Security.cls)) — handler switched from `Security.Roles:List` (no `Resources` column in ROWSPEC) to `Security.Roles:ListAll`. `%EnsRole_Administrator` and every other non-special role now return their full `resource:permission` pair list; the `%All` super-role still returns empty `resources` because IRIS special-cases it. Bug #3.
- **`iris_user_get` list mode returns correct `enabled`, `fullName`, and `comment`** ([src/ExecuteMCPv2/REST/Security.cls](src/ExecuteMCPv2/REST/Security.cls)) — handler now backfills via per-row `Security.Users.Get()` because the `Security.Users:List` ROWSPEC only exposes `Name, Enabled, Roles, LastLoginTime, Flags`. Bug #4.
- **`iris_user_get` single-user mode returns `name`** ([src/ExecuteMCPv2/REST/Security.cls](src/ExecuteMCPv2/REST/Security.cls)) — handler now echoes the `pName` argument since `Security.Users.Get` uses the name as a lookup key and does not populate `tProps("Name")` in the returned array. Bug #5.
- **`iris_permission_check` evaluates `%All` role membership correctly** ([src/ExecuteMCPv2/REST/Security.cls](src/ExecuteMCPv2/REST/Security.cls)) — short-circuits to `granted: true, grantedPermission: "RWU"` when the target IS the `%All` role or when a user target's role list contains `%All`, because `%All` is special-cased by the IRIS security subsystem and does not carry explicit `Resources`. A new `reason: "target holds %All super-role"` field is emitted only on the short-circuit path. Bug #10.
- **`iris_user_password` change errors now propagate IRIS error text** ([src/ExecuteMCPv2/REST/Security.cls](src/ExecuteMCPv2/REST/Security.cls)) — the generic wrap that masked policy violations, missing-user errors, and permission problems is gone. The original `%Status` from `Security.Users.Modify()` is passed through `Utils.SanitizeError` directly. `Modify()` with `tProps("ChangePassword")` does not embed the password in its error text, so the wrap was adding zero security value while removing diagnostic signal. Bug #12.
- **`iris_database_list` returns real sizes** ([src/ExecuteMCPv2/REST/Config.cls](src/ExecuteMCPv2/REST/Config.cls)) — handler now opens `SYS.Database` per row for `Size`, `MaxSize`, and `ExpansionSize`. `Config.Databases.Get` only exposes configuration, not runtime state, so the former `$Get(tProps("Size"))` read always yielded `0`. Unmounted/inaccessible databases fall back to `0` silently so the whole list never errors. Bug #2.
- **`iris_metrics_system` counters are now system-wide** ([src/ExecuteMCPv2/REST/Monitor.cls](src/ExecuteMCPv2/REST/Monitor.cls)) — `iris_global_references_total` and `iris_routine_commands_total` moved from per-process `$ZU(190,0)` / `$ZU(190,1)` (which returned only the REST handler's own counters, e.g. `2` and `0` after 33 hours of uptime) to instance-wide `##class(SYS.Stats.Global).Sample()` (sum of `RefLocal + RefPrivate + RefRemote`) and `##class(SYS.Stats.Routine).Sample().RtnCommands`. Values are now monotonically increasing and in the billions range for an active instance, matching the Management Portal System Dashboard. Bug #9.
- **`iris_config_manage get locale` includes `current`** ([src/ExecuteMCPv2/REST/SystemConfig.cls](src/ExecuteMCPv2/REST/SystemConfig.cls)) — the locale section response now tells callers which locale is active (resolved via `##class(%SYS.NLS.Locale).%New().Name`, with a direct `^|"^^"_$ZU(12)|%SYS("LOCALE","CURRENT")` global-read fallback), not just which ones are available. Bug #15.
- **`BOOTSTRAP_VERSION` bumped (second time this epic)** (`packages/shared/src/bootstrap-classes.ts`: `b0aa936ac17f` → `974bbeab53a1`) — covers the new `Monitor.AlertsManage()` method for Story 12.6.
- **`BOOTSTRAP_VERSION` bumped** (`packages/shared/src/bootstrap-classes.ts`: `3fb0590b5d16` → `b0aa936ac17f`) — existing installs auto-upgrade on next MCP server restart. Covers all Epic 12 ObjectScript changes: `Security.cls` (Story 12.1: password property fix + policy surface), `Interop.cls` (Stories 12.2–12.3: `$Get` anti-pattern fix + production create/delete/summary), `Config.cls` (Story 12.4: database modify Config/SYS split + create physical DB path).
- **`BOOTSTRAP_VERSION` bumped** (`packages/shared/src/bootstrap-classes.ts`: `2689f7f657e4` → `3fb0590b5d16`) — existing installs auto-upgrade on next MCP server restart. Covers all Epic 11 ObjectScript changes from Stories 11.1, 11.2, and 11.3.
- **`iris_doc_search` default `files` pattern now takes effect** ([packages/iris-dev-mcp/src/tools/intelligence.ts](packages/iris-dev-mcp/src/tools/intelligence.ts)) — the tool always sends `*.cls,*.mac,*.int,*.inc` on the wire when the caller omits `files`. Previously the param was silently dropped, so the Atelier server's narrower default kicked in and calls like `iris_doc_search({query: "X"})` returned `{matches: []}` even when `X` existed in `.cls` files. Bug #7.
- **`iris_analytics_cubes lastBuildTime` returned as ISO 8601** ([packages/iris-data-mcp/src/tools/analytics.ts](packages/iris-data-mcp/src/tools/analytics.ts)) — the analytics cube-list endpoint emits timestamps as raw `$HOROLOG` (`days,seconds.frac`), which is unreadable to MCP clients. The tool now converts the value to ISO 8601 UTC in `lastBuildTime` and preserves the original string under a new `lastBuildTimeRaw` field for cross-checking via `$ZDATETIME` or round-trip debugging. Malformed or missing horolog values yield `lastBuildTime: ""` without throwing. Bug #14.

### Added

- **`iris_rest_manage scope` parameter** ([packages/iris-data-mcp/src/tools/rest.ts](packages/iris-data-mcp/src/tools/rest.ts)) — `scope: "spec-first"` (default) preserves existing behavior and routes to the IRIS Management API (`/api/mgmnt/v2/{ns}/`), which returns only OpenAPI-spec-first apps. `scope: "all"` routes to the ExecuteMCPv2 webapp endpoint (`/api/executemcp/v2/security/webapp`) and includes hand-written `%CSP.REST` dispatch classes (for example, `ExecuteMCPv2.REST.Dispatch` in HSCUSTOM) that `%REST.API.GetAllRESTApps` excludes by design. Hand-written entries report `swaggerSpec: null` since they have no spec companion class. No new ObjectScript route or bootstrap bump — Path A reuses the webapp listing endpoint that Story 11.2 confirmed works. Bug #13.

### Changed

- **`iris_database_manage action:"delete"` description clarifies post-delete background-alert behavior** ([packages/iris-admin-mcp/src/tools/database.ts](packages/iris-admin-mcp/src/tools/database.ts)) — deletion removes the database from the IRIS configuration but does NOT cancel pending background work (e.g., extent-index rebuilds) that may have been scheduled against the deleted directory. The IRIS console may log alerts for such operations post-delete; these are informational and do not indicate tool failure. FEAT-5.
- **⚠️ BREAKING (pre-release): `iris_ssl_manage` / `iris_ssl_list` schema: `protocols` → `tlsMinVersion` + `tlsMaxVersion`** ([src/ExecuteMCPv2/REST/Security.cls](src/ExecuteMCPv2/REST/Security.cls), [packages/iris-admin-mcp/src/tools/ssl.ts](packages/iris-admin-mcp/src/tools/ssl.ts)) — the previous `protocols` bitmask mapped to `Security.SSLConfigs.Protocols`, which is a **Deprecated** property that never reflected the real TLS version state. The non-deprecated source of truth is `TLSMinVersion` + `TLSMaxVersion` (integer codes: `2=SSLv3, 4=TLS1.0, 8=TLS1.1, 16=TLS1.2, 32=TLS1.3`, enforced by `Security.Datatype.TLSVersion`). Clients that wrote `protocols: 24` (the former "TLS 1.2+TLS 1.3" bit combo) now write `tlsMinVersion: 16, tlsMaxVersion: 32` for TLS 1.2 through TLS 1.3, or `tlsMinVersion: 8, tlsMaxVersion: 16` for TLS 1.1 through TLS 1.2. No deprecation cycle — the old field never actually wired through to IRIS so there is no migration to perform. Server-side break landed in Story 11.2; the matching TypeScript Zod schema break lands in Story 11.4 so both sides of the wire now agree. Bug #6.
- **`iris_doc_put` description clarifies debug/scratch role** ([packages/iris-dev-mcp/src/tools/doc.ts](packages/iris-dev-mcp/src/tools/doc.ts)) — the tool description now leads with `**Debug/scratch tool**` so AI clients and humans browsing the tool catalog see the production-use warning first instead of buried in the third sentence. Bug #16.

## [Pre-release — 2026-04-20]

### Added — Epic 10: Namespace Browsing and Bulk Export Tools (iris-dev-mcp)

Two new `@iris-mcp/dev` tools let AI clients survey a namespace at package granularity and pull code to disk in bulk, without paging every document or dropping to raw SQL.

- **`iris_package_list`** ([`packages/iris-dev-mcp/src/tools/packages.ts`](packages/iris-dev-mcp/src/tools/packages.ts)) — Walks the Atelier `docnames` endpoint and aggregates client-side into package rollups at a configurable depth. Same filter surface as `iris_doc_list` (category, type, generated, `modifiedSince`), plus a `prefix` narrow, a `system` tri-state (`true | false | only`), and a 1000-row cap. Returns `{ packages[], count, totalDocs, truncated?, limit? }`. Use `iris_package_list` for a structural overview; use `iris_doc_list` for individual document names.
- **`iris_doc_export`** ([`packages/iris-dev-mcp/src/tools/export.ts`](packages/iris-dev-mcp/src/tools/export.ts)) — The inverse of `iris_doc_load`. Walks Atelier `docnames` with the same filter surface plus `generated` as a tri-state (`true | false | both`), then downloads each matching document via `GET /doc/{name}` with 4-way bounded concurrency. Dots-as-directories mapping: `EnsLib.HTTP.GenericService.cls` → `<destinationDir>/EnsLib/HTTP/GenericService.cls`. CSP paths with forward slashes are preserved. Writes a `manifest.json` recording every exported file and every skipped item with a reason and remediation hint. Resilient by default: per-file failures are collected into `skippedItems` rather than aborting; Windows long paths can be worked around with `useShortPaths: true` (short-path collisions are guarded via a shared-path reservation map to prevent silent overwrite); `continueDownloadOnTimeout: true` detaches the download loop from the MCP request's `AbortSignal` so client timeouts don't abandon the on-disk state. Inverse round-trip with `iris_doc_load` + `overwrite: ifDifferent` skips unchanged files for fast re-sync.

Both tools are TypeScript-only — no new `ExecuteMCPv2.*` classes, no `BOOTSTRAP_VERSION` change. **Upgrade path for existing installs**: `git pull && pnpm install && pnpm turbo run build` plus an MCP server restart. No ObjectScript redeploy.

Tool count in `@iris-mcp/dev`: 21 → 23. Suite total: 85 → 87.

### Fixed

- **`iris_doc_export` response-envelope cap** — surfaced during a post-merge stress test of the `%SYS` namespace (2,174 CSP static-asset 404s produced a 560 KB response that exceeded the MCP token cap). Response now caps `skippedItems[]` at 50 entries and signals with `skippedItemsTruncated: true`; the full list stays in the authoritative on-disk `manifest.json`.
- **`iris_task_history` `taskId` filter now actually filters** ([src/ExecuteMCPv2/REST/Task.cls](src/ExecuteMCPv2/REST/Task.cls)) — handler was using the unparameterized `%SYS.Task.History:TaskHistoryDetail` named query and silently passing `tTaskId` to it, which IRIS ignored. Now selects `%SYS.Task.History:TaskHistoryForTask(Task)` when `taskId` is set (both ROWSPECs share the field names the handler reads, so column-order differences do not affect the response shape).
- **`iris_resource_manage`, `iris_role_manage`, and `iris_user_manage` `create` actions with property arguments no longer crash** ([src/ExecuteMCPv2/REST/Security.cls](src/ExecuteMCPv2/REST/Security.cls)) — handlers were passing a byref `tProps` array where `Security.Resources.Create`, `Security.Roles.Create`, and `Security.Users.Create` each expect positional scalars. `Resources.Create(Name, Description, PublicPermission)`, `Roles.Create(Name, Description, Resources, GrantedRoles)`, and `Users.Create(Username, UserRoles, Password, FullName, NameSpace, Routine, ExpirationDate, ChangePassword, Enabled, Comment)` are now called with extracted scalar arguments. When `enabled` is omitted from the `iris_user_manage create` request, the handler now defaults to `Enabled = 1` (matching IRIS's own default when `Properties("Enabled")` is absent) — the initial positional-scalar fix defaulted to `""` which `%Boolean` treats as 0, silently creating disabled accounts. `Modify` branches (which correctly take `ByRef Properties`) and `Security.Applications.Create` (ByRef) are unchanged.
- **`iris_doc_list` / `iris_package_list` `generated` filter on `/modified/`** ([`packages/iris-dev-mcp/src/tools/doc.ts`](packages/iris-dev-mcp/src/tools/doc.ts), [`packages/iris-dev-mcp/src/tools/packages.ts`](packages/iris-dev-mcp/src/tools/packages.ts)) — the `generated` parameter was silently ignored on the modified-since branch; it now generates the same `generated=1` / `generated=0` query param the `/docnames/` branch already emits. README also gains a CSP static-asset asymmetry note on `iris_package_list` that mirrors the existing one on `iris_doc_export`.
- **`iris_execute_tests` no longer fails with `<SUBSCRIPT>UnitTestResultToJSON`** ([src/ExecuteMCPv2/Setup.cls](src/ExecuteMCPv2/Setup.cls), [packages/shared/src/bootstrap.ts](packages/shared/src/bootstrap.ts), [packages/iris-dev-mcp/src/tools/execute.ts](packages/iris-dev-mcp/src/tools/execute.ts)). Root cause: `%UnitTest.Manager.RunTest` (which the Atelier `/work` endpoint with `request: "unittest"` invokes) requires the namespace global `^UnitTestRoot` to be defined and non-empty, even when the `/noload` qualifier is set. When undefined, RunTest errors at an internal "Finding directories" step and writes a partial result that crashes the response serializer `%Api.Atelier.v8::UnitTestResultToJSON` with a cryptic `<SUBSCRIPT>` error. Fix is two-layered: a new `ExecuteMCPv2.Setup.EnsureUnitTestRoot()` classmethod sets `^UnitTestRoot = $System.Util.ManagerDirectory()` idempotently (only when the global is empty); the TypeScript bootstrap calls it via the Atelier SQL endpoint after classes are deployed, compiled, and the web application is configured — defensively, in its own try/catch, so a failure does not block any other bootstrap step; and `iris_execute_tests` also calls it per-invocation against whatever target namespace the tool was asked to run in, since `^UnitTestRoot` is per-namespace and the bootstrap only covers the configured namespace. Root cause was surfaced by the same IrisApiError error-detail formatter that landed in this pass — without that, the underlying `<SUBSCRIPT>` text would have been hidden behind a generic "IRIS reported errors" message.

## [Pre-release — 2026-04-19]

### Fixed — Manual MCP suite retest uncovered six defects

An end-to-end manual test pass exercised every tool in the five MCP servers against a live IRIS instance. Six defects were found and fixed; each is covered by unit tests and a live-server retest.

- **`IrisApiError` now surfaces `status.errors[]` detail** ([`packages/shared/src/errors.ts`](packages/shared/src/errors.ts)). Previously every tool that hit an Atelier error path returned a generic `"IRIS reported errors for POST /api/… Review the error details and correct the request."` message, with the actual `%Status` text stashed on `error.errors[]` but never formatted into `error.message`. The constructor now appends a `Details: …` suffix built from `error`/`message`/`summary` fields of each entry, so every tool that catches `IrisApiError` and surfaces `error.message` gets the real IRIS error for free. Verified end-to-end across the admin, data, and interop servers during retest — the DocDB 403 failures, for example, now say `Details: ERROR #800: Logins for Service %Service_DocDB are disabled` instead of a bare 403.
- **`iris_doc_load` no longer mangles doc names for literal file paths** ([`packages/iris-dev-mcp/src/tools/load.ts`](packages/iris-dev-mcp/src/tools/load.ts)). `extractBaseDir()` walks pattern segments until a glob metacharacter is found; when the pattern contained no metacharacter (a plain file path), it used to return the entire path — causing the filename itself to leak into the mapped IRIS document name (`c:.git.iris-execute-mcp-v2.MyClass.cls`). It now returns the parent directory for literal paths so a single-file upload produces a clean doc name (`MyClass.cls`). Test added in [`packages/iris-dev-mcp/src/__tests__/load.test.ts`](packages/iris-dev-mcp/src/__tests__/load.test.ts).
- **`iris_doc_search` now honours its documented case-insensitive default** ([`packages/iris-dev-mcp/src/tools/intelligence.ts`](packages/iris-dev-mcp/src/tools/intelligence.ts)). The tool documents `case: false` as the default, but the flag was only sent to the Atelier `action/search` endpoint when set explicitly — and the server's default turns out to be case-sensitive. The client now always sends `case`, `regex`, `word`, and `wild` explicitly so the tool's documented defaults are what IRIS sees. Retest confirmed `"classmethod"` and `"ClassMethod"` now return the same 16 matches by default; `case: true` narrows to 4.
- **`iris_task_history` is paginated** ([`src/ExecuteMCPv2/REST/Task.cls`](src/ExecuteMCPv2/REST/Task.cls), [`packages/iris-ops-mcp/src/tools/task.ts`](packages/iris-ops-mcp/src/tools/task.ts)). The endpoint returned every row `%SYS.Task.History:TaskHistoryDetail` produced — on the retest system that was 1,357 rows and 263 KB, which blew past the MCP token cap. The server now accepts an optional `maxRows` query parameter (default 100, capped at 1000), the tool exposes a matching `maxRows` input field, and the response carries new `total`, `maxRows`, and `truncated` fields so callers can tell when they've hit the cap.
- **`iris_transform_test` returns real output data for non-`%JSON.Adaptor` targets** ([`src/ExecuteMCPv2/REST/Interop.cls`](src/ExecuteMCPv2/REST/Interop.cls)). When a transform's target class didn't extend `%JSON.Adaptor`, the serializer stored the literal string `"Object does not support JSON serialization"` in `output.data` — looking suspiciously like a legitimate transform result. The handler now tries `%JSONExportToString` first and, on failure, falls back to reflecting public non-calculated non-relationship properties via `%Dictionary.CompiledProperty`. The response always carries a `serialization` field (`"json-adaptor"`, `"property-reflection"`, or `"scalar"`) so callers can distinguish modes; fallback mode also carries `propertyCount` and a `note` explaining the best-effort dump. Retest confirmed the DTL `Ens.SSH.InteractiveAuth.DTL` now returns real property values (`Responses`, `UseCredentialsPasswordAt`, `UseSFTPPassphraseCredentialsPasswordAt`) instead of the sentinel string.

### ObjectScript class changes

Two of the six fixes above required changes to the embedded `ExecuteMCPv2.*` classes:

- [`src/ExecuteMCPv2/REST/Task.cls`](src/ExecuteMCPv2/REST/Task.cls) — `TaskHistory()` now caps rows and emits `total`/`maxRows`/`truncated`.
- [`src/ExecuteMCPv2/REST/Interop.cls`](src/ExecuteMCPv2/REST/Interop.cls) — `TransformTest()` serializer overhauled per above.

The auto-upgrading bootstrap (see the 2026-04-10 entry below) picks these up without manual intervention — the class-content hash changed, so on next MCP server restart every existing install automatically redeploys and recompiles the handler classes. No operator action required.

### Known upstream defects surfaced (not fixed in this pass)

Now that `IrisApiError.message` carries real detail, two pre-existing defects became visible during retest. Both are tracked separately and not addressed here:

- `iris_resource_manage` / `iris_role_manage` with a `description` argument crash `Security.Resources.Create` / `Security.Roles.Create` with `<UNDEFINED>Create *Description`. Create without `description` still works. Root cause lives in how the REST handler passes properties into `Security.*.Create`.
- `iris_task_history` with a `taskId` argument does not filter — the returned rows still span all task IDs. The cap works correctly; only the filter is ineffective.

## [Pre-release — 2026-04-10]

### Added — Auto-upgrading ObjectScript handlers

The MCP server bootstrap now automatically redeploys the IRIS-side ObjectScript handler classes (`ExecuteMCPv2.*`) when the embedded class content differs from what's already deployed. This closes a long-standing deployment gap where a fix to a handler class would not reach an existing install without manual intervention.

### How it works

- Every `.cls` file change, followed by `npm run gen:bootstrap`, produces a new short SHA-256 hash (the `BOOTSTRAP_VERSION`).
- The hash is injected into the embedded copy of `ExecuteMCPv2.Setup.cls` at generation time. The disk copy keeps a `"dev"` placeholder for local development.
- At MCP server startup, the bootstrap calls `SELECT ExecuteMCPv2.Setup_GetBootstrapVersion()` via the Atelier SQL endpoint and compares the result against the embedded `BOOTSTRAP_VERSION`:
  - **match** → skip deployment entirely (existing fast-path behavior, preserved)
  - **mismatch** → log `"upgrading from <old> to <new>"`, redeploy all 13 handler classes, recompile; **skip** the one-time privileged webapp registration + package mapping (those don't need to rerun on a class-content upgrade and may not be permitted if the current user lacks `%Admin_Manage`)
  - **no such method** → treat as a fresh install (runs the full bootstrap, same as before). This is the one-shot upgrade path for users currently running a pre-version-stamp deployment — their old `Setup.cls` lacks `GetBootstrapVersion`, the SQL throws, and the full bootstrap replaces everything.

### Who is affected

- **Beta users running MCP server versions prior to this change** — on their next MCP server restart after pulling the new code, the probe will fail (old `Setup.cls` doesn't have `GetBootstrapVersion`), triggering a full bootstrap that upgrades every handler class to current. **No manual intervention required.** Previously, a fix to any `ExecuteMCPv2.*` handler would not reach existing installs because the bootstrap probe was a binary "is anything deployed" check.
- **Fresh installs** — unchanged. First run deploys everything, probe reports current, subsequent starts skip.
- **Developers editing `.cls` files** — a new unit test in `packages/shared/src/__tests__/bootstrap.test.ts` enforces the `gen:bootstrap` discipline: if you edit any `.cls` file and don't regenerate `bootstrap-classes.ts`, `turbo test` fails with an explicit instruction. This prevents the "forgot to run gen:bootstrap" class of bugs entirely.

### Cross-platform note

The hash computation and embedded class content are now CRLF→LF normalized in `gen-bootstrap.mjs`, so contributors on Windows (which often auto-converts to CRLF) and contributors on Linux/macOS (LF-native) compute identical hashes from identical source content. Without this normalization, the version stamp would silently differ across platforms even on unchanged files.

## [Pre-release breaking change — 2026-04-09]

### Changed
- **Tool names flattened from dotted notation to flat underscore notation** for Anthropic Messages API and Claude Desktop compatibility.
  - Example: `iris.doc.get` → `iris_doc_get`
  - All 85 tools across all 5 server packages were renamed.
  - Applies to every tool exposed by `@iris-mcp/dev`, `@iris-mcp/admin`, `@iris-mcp/interop`, `@iris-mcp/ops`, and `@iris-mcp/data`.

### Why
The Anthropic Messages API `tools[].name` field uses the regex `^[a-zA-Z0-9_-]+$` and rejects tool names containing dots, even though the MCP specification permits them. Claude Desktop routes tool registrations through the Anthropic Messages API, so any dotted tool name fails registration with a "tool name not valid" error. Claude Code silently rewrote dots to underscores as part of its internal `mcp__{server}__{tool}` prefix, which is why the defect was invisible during the development of Epics 1–8.

### Who is affected
- **Claude Desktop users** — previously blocked by the registration error; this fix unblocks them.
- **Any MCP client routing through the Anthropic Messages API** — same as Claude Desktop.
- **Claude Code users** — unaffected. Claude Code was already rewriting dots to underscores internally, so existing prompts referencing `mcp__iris-dev-mcp__iris_doc_get` (the Claude-Code-rewritten form) will continue to work unchanged.

### Rationale and full change history
See [`_bmad-output/planning-artifacts/sprint-change-proposal-2026-04-09.md`](_bmad-output/planning-artifacts/sprint-change-proposal-2026-04-09.md).
