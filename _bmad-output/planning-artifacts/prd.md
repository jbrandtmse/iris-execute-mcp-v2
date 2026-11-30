---
stepsCompleted:
  - step-01-init
  - step-02-discovery
  - step-02b-vision
  - step-02c-executive-summary
  - step-03-success
  - step-04-journeys
  - step-05-domain-skipped
  - step-06-innovation
  - step-07-project-type
  - step-08-scoping
  - step-09-functional
  - step-10-nonfunctional
  - step-11-polish
classification:
  projectType: developer_tool
  domain: general
  complexity: medium
  projectContext: greenfield
  deliveryModel: sequential-epics
  mvpScope: all-five-servers
inputDocuments:
  - product-brief-iris-execute-mcp-v2.md
  - product-brief-iris-execute-mcp-v2-distillate.md
  - research/technical-iris-mcp-v2-tools-research-2026-04-05.md
  - research/technical-mcp-server-best-practices-research-2026-04-05.md
  - research/iris-mcp-v2-server-suites-2026-04-05.md
  - research/mcp-specification-reference-2025-11-25.md
documentCounts:
  briefs: 2
  research: 4
  projectDocs: 0
workflowType: 'prd'
---

# Product Requirements Document - iris-execute-mcp-v2

**Author:** Developer
**Date:** 2026-04-05

## Executive Summary

IRIS MCP v2 is an open-source suite of five Model Context Protocol (MCP) servers that deliver full AI controllability of InterSystems IRIS. It replaces the existing `iris-execute-mcp` (8 tools) and `mcp-server-iris` (10 tools) with 111 consolidated tools (plus one framework tool, `iris_server_profiles`, on each server) spanning development, administration, interoperability, operations, and data management — all communicating exclusively through the IRIS web port via HTTP/REST.

The v1 servers proved that AI agents want to work with IRIS. What held them back was coverage (only 18 tools covering basic development) and friction (SuperServer native driver dependency that blocks containerized and remote environments). v2 removes both barriers: comprehensive coverage across every major IRIS management surface, and zero-friction connectivity using the Atelier REST API and a self-bootstrapping custom REST service that requires only `npm install` and web port access.

The suite is delivered as a TypeScript monorepo with five independently installable server packages, each containing 9-22 tools optimized for a specific domain. All five servers constitute the MVP, delivered as a sequence of epics: iris-dev-mcp (development lifecycle), iris-admin-mcp (server infrastructure), iris-interop-mcp (production management), iris-ops-mcp (monitoring and operations), and iris-data-mcp (document databases and analytics). The architecture follows MCP specification v2025-11-25 with cursor-based pagination, tool annotations for client-side safety decisions, dot-namespaced tool names, and structured output schemas.

Target users are IRIS developers using AI coding assistants (primary), system administrators automating IRIS infrastructure (secondary), and operations teams monitoring system health (tertiary).

## Differentiators

- **Web-port only architecture** eliminates the `intersystems-irispython` native driver dependency. One HTTP connection through firewalls, reverse proxies, and containers — no special port configuration.
- **Atelier API first** — 70% of the development server's tools use the battle-tested REST API that powers the VS Code ObjectScript extension. Custom ObjectScript REST services only where Atelier doesn't reach.
- **Self-bootstrapping installation** — servers detect missing IRIS-side components and auto-deploy via the Atelier API. If privileges are insufficient, explicit manual instructions are provided. IPM (`zpm "install iris-execute-mcp-v2"`) serves as a single-command fallback.
- **Suite architecture** keeps each server in the 9-22 tool sweet spot, avoiding the LLM performance cliff that occurs past ~20 tools. GitHub's evidence: reducing from 40 to 13 tools improved benchmarks 2-5% with 400ms latency reduction.
- **Full management surface coverage** — 111 tools across 5 servers (116 advertised entries: each server also advertises `iris_server_profiles`) covering everything from ObjectScript compilation to OAuth2 client registration, production lifecycle management, and Prometheus metrics export.

## Project Classification

- **Project Type:** Developer tool — npm-installable MCP server packages
- **Domain:** General software infrastructure (AI-IRIS connectivity layer)
- **Complexity:** Medium — multiple servers, two API integration paths, MCP spec compliance, auto-bootstrap flow
- **Project Context:** Greenfield TypeScript monorepo (clean break from Python-based v1)
- **Delivery Model:** All five servers in MVP scope, delivered as sequential epics

## Success Criteria

### User Success

- A developer can install any server via `npm install @iris-mcp/dev` and connect to IRIS within 5 minutes with zero IRIS-side manual configuration (self-bootstrap handles it)
- An AI agent (Claude Code, Copilot, Cursor) can perform the full development cycle — read source, edit, compile, run tests, fix errors — without the user leaving the AI conversation
- An administrator can provision a complete IRIS environment (namespace, database, user, roles, web application, SSL, credentials) entirely through AI-directed MCP tool calls
- An integration engineer can start, stop, configure, and debug an Interoperability production through MCP tools without opening the Management Portal

### Business Success (Open-Source Metrics)

- **Adoption:** 500+ npm downloads within 3 months of initial release; 50+ GitHub stars
- **Community engagement:** 10+ external issues or PRs within 6 months indicating real-world usage
- **Ecosystem presence:** Listed in the official MCP registry; referenced in InterSystems community posts
- **v1 migration:** Existing iris-execute-mcp and mcp-server-iris users can migrate to v2 with a documented upgrade path

### Technical Success

- All 111 consolidated tools implemented and functional across all 5 servers
- Zero SuperServer/native driver dependencies — web port HTTP only
- MCP specification compliance: revisions 2025-11-25 (pagination, tool annotations, listChanged, structured output) and 2026-07-28, both served over stdio by one process on the MCP TypeScript SDK v2 (FR161), with form elicitation for the confirmation gates on clients that declare it (FR162; Epic 43)
- Self-bootstrap succeeds fully with %Admin_Manage privileges; degrades gracefully with %Development only
- Each server's *advertised* tool set stays within the MCP best-practice range through visibility presets (Epic 30, FR138). The `core` preset targets about 13 runtime tools per server; that is a guideline, not a hard limit (Project Lead, 2026-10-14). A server's full catalog may exceed the original 25-tool threshold: dev had 29 tools at Epic 37's close and is planned at 31 after Epic 38.
- Tool response times under 2 seconds for read operations, under 10 seconds for compilation/deployment

### Measurable Outcomes

- **Completeness:** 111/111 tools passing integration tests against IRIS Community Edition
- **Reliability:** All Atelier API-based tools match VS Code extension behavior (same endpoints, same error handling)
- **Documentation:** Every tool has a description sufficient for LLM tool selection (tested by having Claude correctly choose the right tool for 20 natural-language prompts)

## User Journeys

### Journey 1: Marcus — The IRIS Developer (Primary, Happy Path)

Marcus is a senior ObjectScript developer at a healthcare organization. He's been using Claude Code for Python and JavaScript projects and loves it, but every time he switches to IRIS work, he's back to copy-pasting between the Terminal, VS Code, and the Management Portal. He installed the v1 `iris-execute-mcp` months ago but gave up after fighting with the Python native driver installation on his locked-down corporate laptop.

**Opening Scene:** Marcus runs `npm install -g @iris-mcp/dev` and adds the server to his Claude Code config. He types his IRIS web port URL and credentials. That's it — no Python, no native drivers, no IT ticket for port 1972.

**Rising Action:** He asks Claude: "Show me all the classes in the MyApp package." Claude calls `iris_doc_list` and returns the class listing. He says "Open MyApp.Service.PatientLookup" — Claude calls `iris_doc_get` and shows the source. He asks Claude to add input validation to the ProcessInput method. Claude edits the code, calls `iris_doc_put` to save, then `iris_doc_compile`. Compilation fails — a typo in a macro. Claude reads the error, fixes it, recompiles. Green.

**Climax:** Marcus says "Run the unit tests for MyApp.Test." Claude calls `iris_execute_tests`, and 14/15 tests pass. One failure — an edge case Marcus hadn't considered. Claude suggests a fix, applies it, recompiles, retests. 15/15 pass. Marcus hasn't left the conversation once.

**Resolution:** What used to be a 45-minute context-switching dance is now a 10-minute flow state. Marcus starts using Claude for all his IRIS work — not just editing, but searching code (`iris_doc_search`), running SQL queries (`iris_sql_execute`), and debugging with globals (`iris_global_get`).

### Journey 2: Priya — The System Administrator (Secondary, Admin Path)

Priya is an IRIS system administrator responsible for provisioning new namespaces for development teams. Every time a new project starts, she manually creates a database, namespace, user accounts, web applications, and SSL configurations through the Management Portal — a 30-minute checklist she's done hundreds of times.

**Opening Scene:** Priya installs `@iris-mcp/admin` and connects it to her IRIS instance. She has %Admin_Manage privileges, so the auto-bootstrap deploys the custom REST service automatically.

**Rising Action:** A new project team needs a development environment. Priya tells Claude: "Create a new namespace called DEVPROJECT with a new database, a developer user account with %Developer role, and a REST web application at /api/devproject." Claude orchestrates the calls: `iris_database_manage` (create), `iris_namespace_manage` (create), `iris_user_manage` (create with roles), `iris_webapp_manage` (create). Each step confirms success.

**Climax:** The team also needs SSL configured for their external API. Priya says "Set up an SSL configuration called DevProjectSSL using the certificates in /opt/certs/." Claude calls `iris_ssl_manage` to create the config, then `iris_webapp_manage` to update the web application with the SSL reference. Done in 2 minutes instead of 15 clicks through the SMP.

**Resolution:** Priya creates a Claude prompt template for "provision new project environment" and uses it every time. What was a 30-minute manual checklist is now a 3-minute conversation. She starts exploring OAuth2 configuration and credential management through the same interface.

### Journey 3: Raj — The Integration Engineer (Secondary, Interop Path)

Raj builds and manages HL7 FHIR integrations using IRIS Interoperability. He spends half his day in the Production Configuration page and the other half reading message traces when things go wrong.

**Opening Scene:** Raj installs `@iris-mcp/interop` alongside the dev server. He's troubleshooting why messages from Hospital B stopped flowing this morning.

**Rising Action:** He asks Claude: "What's the status of the HL7FeedProduction?" Claude calls `iris_production_status` with full item details — the TCP inbound adapter for HospitalB is in error state. He asks "Show me the last 20 error logs for HospitalB.TCPService." Claude calls `iris_production_logs` filtered by item and type. Connection refused — Hospital B changed their firewall rules overnight.

**Climax:** Raj updates the adapter settings: "Change the IP address for HospitalB.TCPService to 10.0.5.42 and restart that item." Claude calls `iris_production_item` to update the setting, then `iris_production_control` to restart just that item. Messages start flowing again. He verifies with `iris_production_messages` — new messages are completing successfully.

**Resolution:** Raj realizes he can do most of his production monitoring and configuration from Claude without ever opening the Management Portal. He starts using `iris_production_queues` to proactively check for backlogs and `iris_lookup_manage` to update routing tables on the fly.

### Journey 4: Marcus Again — First-Time Setup with Limited Privileges (Edge Case)

Marcus tries to install `@iris-mcp/admin` but his account only has %Development privileges, not %Admin_Manage.

**Opening Scene:** The admin server connects and detects the custom REST service is missing. It deploys the ObjectScript classes via Atelier (works with %Development) and compiles them (works). Then it tries to register the web application — and fails.

**Rising Action:** Instead of a cryptic error, the server displays: "Custom REST service classes deployed and compiled successfully. Web application registration requires %Admin_Manage privileges. To complete setup, either: (1) Ask your administrator to run `Do ##class(ExecuteMCPv2.Setup).Configure()` in the %SYS Terminal, or (2) Run `zpm "install iris-execute-mcp-v2"` if IPM is available, or (3) In the SMP, go to System Administration > Security > Applications > Web Applications > Create New..." with full parameter details.

**Climax:** Marcus forwards the instructions to Priya (the admin). She runs the one-liner in Terminal. The web application is registered.

**Resolution:** On Marcus's next connection, the server detects the REST service is fully configured. All admin tools become available. The bootstrapping was a one-time event, and the explicit instructions made it painless to resolve.

### Journey 5: Chen — The Operations Engineer (Tertiary, Ops Path)

Chen is the on-call operations engineer responsible for IRIS system health across three production instances. He monitors dashboards, investigates alerts, and manages scheduled maintenance tasks. Today he's investigating a system alert that fired at 3 AM.

**Opening Scene:** Chen installs `@iris-mcp/ops` and connects it to the production IRIS instance. He asks Claude: "Show me any system alerts from the last 12 hours." Claude calls `iris_metrics_alerts` and returns two alerts — one for high lock contention and one for a failed scheduled task.

**Rising Action:** Chen investigates the lock contention first: "Show me current system locks." Claude calls `iris_locks_list` — a long-running batch job is holding 15 locks. He checks the job details: "List running jobs." Claude calls `iris_jobs_list` and identifies the batch process. He then checks the failed task: "Show me the task execution history for the nightly backup task." Claude calls `iris_task_history` — last night's backup failed with a disk space error. He checks the journal: "Show me journal file information." Claude calls `iris_journal_info` and confirms the journal directory is 92% full.

**Climax:** Chen resolves both issues: "Run the journal purge task immediately." Claude calls `iris_task_run` to execute the purge. He verifies with `iris_metrics_system` — disk utilization drops to 61%. He then checks mirror status: "What's the mirror health?" Claude calls `iris_mirror_status` — both failover members are synchronized and healthy. Finally, he reviews the audit trail: "Show me audit events from the last 24 hours for the SYSTEM user." Claude calls `iris_audit_events` — no unexpected administrative actions.

**Resolution:** Chen documented and resolved both alerts in 15 minutes without opening the Management Portal or SSH-ing into any server. He updates the nightly backup task schedule to run the purge first: Claude calls `iris_task_manage` to modify the task sequence. He also exports the current system configuration for the change management record using `iris_config_manage`.

### Journey 6: Mei — The Data Analyst (Tertiary, Data Path)

Mei is a data analyst who uses IRIS as the backend for a document management system and runs BI reports using DeepSee cubes. She needs to set up a new document collection for a pilot project and run analytics on existing data.

**Opening Scene:** Mei installs `@iris-mcp/data` alongside the dev server. She asks Claude: "Create a new document database called PilotFeedback with properties for respondentId, category, rating, and comments."

**Rising Action:** Claude calls `iris_docdb_manage` to create the database, then `iris_docdb_property` to define the four properties and add an index on category. Mei imports her pilot data: "Insert these 50 feedback documents." Claude calls `iris_docdb_document` for each batch. She verifies: "Find all documents where category is 'usability' and rating is less than 3." Claude calls `iris_docdb_find` with the filter criteria — 12 documents match.

**Climax:** Mei pivots to analytics: "List the available DeepSee cubes." Claude calls `iris_analytics_cubes` — she sees the CustomerSatisfaction cube. "Run an MDX query to show average satisfaction score by region for Q1." Claude calls `iris_analytics_mdx` with her query and returns the pivot table. One region is significantly below average. She triggers a cube rebuild to include the latest data: Claude calls `iris_analytics_cubes` with the build action.

**Resolution:** Mei has stood up a new document collection, populated it, queried it, and run cross-dimensional analytics — all through her AI assistant. She starts building a routine where Claude runs her standard reports weekly using the same tool calls.

### Journey Requirements Summary

| Journey | Capabilities Revealed |
|---------|----------------------|
| Marcus (Developer) | Document CRUD, compilation with error feedback, code search, SQL execution, global access, unit test execution, server connectivity |
| Priya (Administrator) | Database/namespace provisioning, user/role management, web application configuration, SSL setup, auto-bootstrap with full privileges |
| Raj (Integration Engineer) | Production status/control, item-level management, log querying, message tracing, lookup table management, adapter configuration |
| Marcus (Edge Case) | Graceful bootstrap degradation, explicit manual instructions, privilege tier detection, IPM fallback |
| Chen (Operations Engineer) | System alerts, lock monitoring, job listing, task execution/history, journal status, mirror health, audit events, system configuration |
| Mei (Data Analyst) | DocDB create/query/manage, document CRUD, property/index management, DeepSee cube listing, MDX query execution, cube build/sync |

## Innovation & Novel Patterns

### Detected Innovation Areas

- **Suite architecture pattern for MCP servers:** Industry best practice recommends 5-15 tools per server, but no existing MCP server suite implements this as a deliberate multi-server architecture for a single platform. IRIS MCP v2 pioneers the "one server per domain" pattern — a reusable model for any complex platform.
- **Self-bootstrapping server-side components via development API:** Using the Atelier REST API (a development tool API) to auto-deploy production infrastructure (REST services, web applications) is a novel inversion — the client installs its own server-side dependencies through the same protocol it will use for normal operations.
- **Full platform AI controllability:** Moving beyond "AI can query the database" to "AI can administer the entire platform" — including security, infrastructure provisioning, production management, and operational monitoring — represents a paradigm shift in how database platforms are managed.

### Validation Approach

- **Suite architecture:** Validate by measuring LLM tool selection accuracy across suites vs. a monolithic 86-tool server. Expect measurably better tool selection and lower latency with suites.
- **Self-bootstrap:** Validate by testing against IRIS Community Edition with varying privilege levels. Success = full auto-install with %Admin_Manage, graceful degradation with %Development only.
- **Full controllability:** Validate with the end-to-end journey test (namespace → database → user → web app → class → tests → production) executed entirely via MCP tools.

## Developer Tool Specific Requirements

### Installation & Distribution

- **Primary distribution:** npm registry. Every `@iris-mcp/*` package shares one version (`1.0.0` was published 2026-11-21 with provenance, with no beta tag), and every package requires Node.js `>=22.17.0`. Tool counts are the package tools; each server also advertises the framework tool `iris_server_profiles`, so a server lists one more (`fixtures/tools-list-snapshot.json`: 116 entries, 111 package tools plus 5):
  - `@iris-mcp/dev` — Development tools (33 tools, 34 advertised)
  - `@iris-mcp/admin` — Administration tools (26 tools, 27 advertised)
  - `@iris-mcp/interop` — Interoperability tools (24 tools, 25 advertised)
  - `@iris-mcp/ops` — Operations tools (21 tools, 22 advertised)
  - `@iris-mcp/data` — Data & analytics tools (7 tools, 8 advertised)
  - `@iris-mcp/all` — Meta-package that depends on the five servers (it has no `bin`, so it launches nothing)
  - `@iris-mcp/shared` — Shared HTTP client, auth, config, governance and types, with the `iris-mcp-credentials` and `iris-mcp-governance` CLIs
  - `@iris-mcp/client-config` — the `iris-mcp-clients` configuration manager CLI and the skills pack
- **Installation:** Node.js 22.17 or later and one command, with one documented path per client. Clients launch `npx -y @iris-mcp/<pkg>@1` (major pin). There is no global `npm install -g` route.
  - **Claude Code:** the plugin (from 1.1.0), which brings all five servers and the skills pack.
  - **VS Code:** the IRIS MCP Launcher extension (from 1.1.0), on the Visual Studio Marketplace and Open VSX.
  - **Every other client:** `npx -y -p @iris-mcp/client-config@1 iris-mcp-clients apply --client <id> --servers <list>`, which is also the 1.0.x route for every client.
- **Secondary distribution:** IPM registry for the IRIS-side ObjectScript component (from 1.1.0, the first release with the IPM channel). Without it, the first server to connect deploys the classes itself.
- **Release channels (five):** npm, the Visual Studio Marketplace, Open VSX, the IPM registry (with Open Exchange) and the MCP Registry, each published only from a tagged, CI-green commit on `main` through the approved `release` environment. The Claude Code plugin is served from the repository's marketplace file, pinned to the release tag. `v1.0.0` published npm only; the other channels are first used by 1.1.0.
- **IRIS support:** 2023.1 or later, best effort below the oldest CI-tested image; the tested range is 2026.1 to 2026.2.
- **No native dependencies** — pure Node.js, no compiled modules, no Python runtime

### API Surface

- **Inbound:** MCP protocol (JSON-RPC 2.0) via stdio (Streamable HTTP is not yet offered; see FR7)
- **Outbound:** HTTP/REST to IRIS web port — Atelier API (auto-negotiated up to v8) and custom REST service (`/api/executemcp/v2/`)
- **Tool naming convention:** flat `iris_<domain>_<verb>` (lowercase letters, digits and underscores; renamed from dotted names in Epic 9 for Anthropic API compatibility)
- **Tool count per server:** 9-22 (within MCP best practice range)
- **Schema:** JSON Schema 2020-12 for all inputSchema and outputSchema definitions

### MCP Client Compatibility

No custom IDE extension required. Compatible with any MCP client that supports the stdio transport (Streamable HTTP is not yet offered; see FR7):
- Claude Desktop
- Claude Code (CLI and VS Code extension)
- Cursor
- GitHub Copilot (via MCP support)
- Any future MCP-compatible client

Each server is configured independently in the client's MCP configuration with identical connection parameters (host, port, credentials) — only the package/command differs.

### Documentation Requirements

- **Suite-level README:** Explains the 5-server architecture, helps users choose which servers to install, shows quick-start for the most common setup
- **Per-package README:** Installation, configuration, full tool reference with parameters and examples, MCP client config snippets
- **Tool reference:** Auto-generated from tool schemas — name, description, parameters, output schema, annotations
- **Migration guide:** v1 → v2 mapping showing which v1 tools map to which v2 tools, configuration changes, and breaking changes
- **Configuration examples:** MCP client config for Claude Desktop, Claude Code, and Cursor

### Migration Path (v1 → v2)

| v1 Tool | v2 Tool | Server |
|---------|---------|--------|
| `execute_command` | `iris_execute_command` | iris-dev-mcp |
| `execute_classmethod` | `iris_execute_classmethod` | iris-dev-mcp |
| `get_global` | `iris_global_get` | iris-dev-mcp |
| `set_global` | `iris_global_set` | iris-dev-mcp |
| `get_system_info` | `iris_server_info` | iris-dev-mcp |
| `compile_objectscript_class` | `iris_doc_compile` | iris-dev-mcp |
| `compile_objectscript_package` | `iris_doc_compile` | iris-dev-mcp |
| `execute_unit_tests` | `iris_execute_tests` | iris-dev-mcp |
| `execute_sql` | `iris_sql_execute` | iris-dev-mcp |
| `interoperability_production_*` | `iris.production.*` | iris-interop-mcp |

**Breaking changes:** Connection switches from SuperServer (port 1972) to web port (52773). Python native driver replaced with HTTP. Tool names change to dot-namespaced format. Namespace parameter behavior preserved.

### Testing Strategy

- **Unit tests:** Mocked HTTP responses for testing tool parameter validation, error handling, and response parsing in isolation
- **Integration tests:** Every tool tested end-to-end against the local IRIS development instance (connected via VS Code). Each test verifies:
  - Correct HTTP request to IRIS (endpoint, method, headers, body)
  - Successful execution on IRIS
  - Correct response parsing and structured output
  - Error handling for common failure cases (invalid namespace, insufficient privileges, missing resources)
- **Bootstrap tests:** Auto-bootstrap flow tested with varying privilege levels (%Development only, %Admin_Manage)
- **Test environment:** Local IRIS development instance accessible via web port

### Language & Runtime Support

| Runtime/Language | Supported Versions | Notes |
|-----------------|-------------------|-------|
| Node.js | 22 and later (CI tests the floor of 22, 24, 26) | Minimum 22: iris-dev-mcp uses `fs.globSync`; Node 18 and 20 are end-of-life (2025-04-30, 2026-04-30). Decision D4, 2026-10-14 |
| TypeScript | 5.0+ | Source language; compiled to ES2022 JavaScript |
| IRIS | 2023.1+ (best effort below the oldest CI-tested image) | Atelier API v1+ required; v8 for the full feature set. InterSystems' own minimum supported version is 2024.1 (since 2026-07-01); Project Lead decision 2026-10-15 to keep the 2023.1 claim, labelled best effort |
| npm | 9+ | Required for workspace support |

### Representative Tool Call Examples

**iris-dev-mcp — Compile and test a class:**
```json
// Tool: iris_doc_compile
{ "doc": "MyApp.Service.PatientLookup.cls", "flags": "ck" }
// Response: { "status": "success", "errors": [], "time": 0.234 }

// Tool: iris_execute_tests
{ "package": "MyApp.Test", "level": "class" }
// Response: { "passed": 14, "failed": 1, "skipped": 0, "results": [...] }
```

**iris-admin-mcp — Provision a namespace:**
```json
// Tool: iris_namespace_manage
{ "action": "create", "name": "DEVPROJECT", "codeDatabase": "DEVPROJECT-CODE", "dataDatabase": "DEVPROJECT-DATA" }
// Response: { "status": "created", "namespace": "DEVPROJECT" }
```

**iris-interop-mcp — Check production status:**
```json
// Tool: iris_production_status
{ "namespace": "ENSDEMO", "detail": true }
// Response: { "name": "Demo.Production", "status": "Running", "items": [...] }
```

**iris-ops-mcp — Retrieve system metrics:**
```json
// Tool: iris_metrics_system
{}
// Response: { "format": "prometheus", "metrics": "iris_cache_hit_ratio 0.97\n..." }
```

**iris-data-mcp — Query a document database:**
```json
// Tool: iris_docdb_find
{ "database": "PilotFeedback", "filter": { "category": "usability", "rating": { "$lt": 3 } } }
// Response: { "count": 12, "documents": [...] }
```

### Implementation Considerations

- **Node.js minimum version:** 22+ (decision D4, 2026-10-14; see Language & Runtime Support)
- **Build system:** TypeScript with tsconfig project references for monorepo
- **Versioning:** Semver with synchronized versions across all packages in the monorepo
- **Build scripts:** Turborepo tasks for build, test, lint, and type-check

## Product Scope & Phased Development

### MVP Strategy

**MVP Approach:** Platform MVP — all five servers constitute the complete product. Each server delivers incremental value upon release, but the full vision ("full AI controllability of IRIS") requires all five. Sequential epic delivery means users get value as each server ships, not only when all five are complete.

### MVP Feature Set — Sequential Epic Delivery

**Epic 1: Shared Infrastructure**
- TypeScript monorepo setup with npm workspaces
- `@iris-mcp/shared` package: HTTP client with connection pooling, cookie-based auth with Basic Auth fallback, connection health check (`HEAD /api/atelier/`), configuration from environment variables, common types and error handling
- Atelier API version auto-negotiation: call `GET /api/atelier/` at connection, use highest available version (up to v8), graceful degradation with clear error messages for tools requiring newer API versions
- MCP server base: tool registration framework, pagination support, tool annotations, listChanged notifications
- Build and test scripts via Turborepo task orchestration

**Epic 2: iris-dev-mcp (21 tools)**
- Document management via Atelier API (get, put, delete, list, head, modified)
- Compilation (sync and async) via Atelier API
- Code intelligence (index, search, macros) via Atelier API
- XML import/export and format conversion via Atelier API
- SQL execution via Atelier API
- Server info and namespace info via Atelier API
- Integration tests for all Atelier-based tools

**Epic 3: IRIS-Side REST Service + Auto-Bootstrap**
- ExecuteMCPv2.REST.Dispatch and handler classes (ObjectScript)
- ExecuteMCPv2.Setup configuration class
- Auto-bootstrap flow: detect → deploy → compile → configure → fallback instructions
- IPM module.xml for alternative installation
- Global operations (get, set, kill, list) via custom REST
- ObjectScript execution (command, classmethod, unit tests) via custom REST
- Integration tests for all custom REST tools and bootstrap flow

**Epic 4: iris-admin-mcp (22 tools)**
- Namespace and database management via custom REST
- User, role, and resource management via custom REST
- Web application management via custom REST + Atelier
- SSL/TLS configuration management via custom REST
- OAuth2 management via custom REST
- Integration tests for all admin tools

**Epic 5: iris-interop-mcp (19 tools)**
- Production lifecycle (create, control, status, config, items) via custom REST
- Credentials and lookup table management via custom REST
- Rules and transforms via custom REST + InteropEditors API
- Message tracing and queue monitoring via custom REST
- Integration tests for all interop tools

**Epic 6: iris-ops-mcp (16 tools)**
- System metrics, alerts, and interop metrics via Monitor API
- Jobs, locks via Atelier/custom REST
- Journal, mirror, audit, ECP status via custom REST
- Task scheduling (CRUD + run + history) via custom REST
- System configuration management via custom REST
- Integration tests for all ops tools

**Epic 7: iris-data-mcp (9 tools)**
- DocDB operations via DocDB API
- DeepSee/analytics via DeepSee API + custom REST
- REST API management via Mgmnt API
- Debugging and terminal (placeholder for WebSocket in post-MVP)
- Integration tests for all data tools

**Epic 8: Documentation & Release**
- Suite-level README
- Per-package READMEs with tool references
- Migration guide (v1 → v2)
- MCP client configuration examples
- npm publish workflow
- IPM registry publish

### Post-MVP Features

- OAuth2 authentication for MCP servers themselves
- WebSocket-based XDebug and terminal tools (iris-data-mcp enhancement)
- Multi-instance management (connect to multiple IRIS instances)
- Tool usage analytics and audit logging
- `@iris-mcp/all` meta-package with unified configuration

### Vision (Future)

- FHIR/HealthShare-specific MCP server (iris-health-mcp)
- CI/CD pipeline integration (future — GitHub Actions, Jenkins)
- Mirror failover automation tools
- Embedded Python execution tools
- Community-built domain-specific servers on shared infrastructure

### Risk Mitigation Strategy

**Technical Risks:**
- *Atelier API version compatibility:* Auto-negotiate API version at connection time via `GET /api/atelier/`. Use highest available (up to v8). Tools requiring features from newer API versions return clear error messages indicating the minimum version needed. Integration tests run against IRIS Community Edition (latest).
- *Custom REST service deployment failures:* Three-tier fallback (auto → manual instructions → IPM). Integration tests verify all three paths.
- *Tool consolidation usability:* Test `*.manage` pattern tools against natural language prompts. Split back into individual tools if LLM selection accuracy drops below 90%.
- *Suite sprawl:* Risk that 5 servers feels like too many to configure. Mitigate with a meta-package (`@iris-mcp/all`) that installs all five, and clear documentation showing the MCP client config for each server. Each server's config is identical (same host, port, credentials) — just different package names.
- *Bootstrap failure on locked-down instances:* Mitigate with explicit instructions fallback and IPM alternative.

**Market Risks:**
- *MCP ecosystem adoption:* MCP is growing rapidly (spec v2025-11-25, official registry, major client support). Risk is low but mitigated by building on a standard protocol — if MCP wanes, the IRIS-side REST service remains useful independently.
- *IRIS community adoption:* Mitigated by IPM distribution, InterSystems Community posts, and Open Exchange listing.

**Resource Risks:**
- *Reduced capacity:* Epics are independent — can pause after any epic and still ship a useful product. iris-dev-mcp alone (Epics 1-3) already exceeds v1 functionality.
- *IRIS-side REST complexity:* Largest risk. Mitigated by keeping ObjectScript handlers thin (validate → delegate to system classes → return JSON) and reusing patterns across all handler classes.

## Functional Requirements

### Connection & Server Lifecycle

- FR1: MCP client can connect to any IRIS MCP server using IRIS web port URL, username, and password
- FR2: Server can auto-negotiate the Atelier API version supported by the connected IRIS instance
- FR3: Server can maintain a persistent HTTP session with cookie-based authentication to IRIS
- FR4: Server can report its available tools via `tools/list` with cursor-based pagination
- FR5: Server can declare tool annotations (readOnlyHint, destructiveHint, idempotentHint, openWorldHint) for each tool
- FR6: Server can emit `notifications/tools/list_changed` when its tool set changes
- FR7: Server operates via the stdio transport. Any other configured transport, including `http`, is rejected at startup with a clear configuration error. An authenticated Streamable HTTP transport is a post-MVP candidate pending an auth design (decision 2026-10-14, Epic 38 Story 38.1).
- FR7b: Developer can specify an optional `namespace` parameter on any namespace-scoped tool to override the configured default (environment variable `IRIS_NAMESPACE`); system-scoped tools always execute in %SYS. See **Appendix A: Tool Namespace Scope Reference** for the complete per-tool mapping.
- FR7c: Developer can execute namespace-scoped tools in any accessible namespace without affecting the namespace context of other concurrent tool calls or the server's default namespace.

### Auto-Bootstrap & Installation

- FR8: Server can detect whether the IRIS-side custom REST service is installed
- FR9: Server can deploy ObjectScript classes to IRIS via the Atelier API when the REST service is missing, unless the profile's automatic install is off (FR164)
- FR10: Server can compile deployed ObjectScript classes via the Atelier API
- FR11: Server can execute the configuration class method to register the `/api/executemcp` web application
- FR12: Server can detect insufficient privileges during bootstrap and report which steps succeeded and which failed
- FR13: Server can provide explicit manual instructions (Terminal commands, SMP navigation) for completing failed bootstrap steps
- FR14: Server can suggest IPM installation as an alternative when bootstrap partially fails
- FR15: Server can skip completed bootstrap steps on subsequent connections

### Document Management

- FR16: Developer can retrieve the content of any ObjectScript class, routine, CSP page, or include file
- FR17: Developer can create or update documents by pushing content to IRIS
- FR18: Developer can delete one or more documents
- FR19: Developer can list documents in a namespace filtered by category (CLS, RTN, CSP, OTH) and type
- FR20: Developer can check document existence and retrieve modification timestamps
- FR21: Developer can retrieve documents modified since a given timestamp

### Compilation & Build

- FR22: Developer can compile one or more documents with configurable compilation flags
- FR23: Developer can queue asynchronous compilation and poll for completion status
- FR24: Developer can receive detailed compilation errors with source locations

### Code Intelligence

- FR25: Developer can get class structure including methods, properties, parameters, and superclasses
- FR26: Developer can perform full-text search across documents with regex, wildcard, and case-sensitivity options
- FR27: Developer can retrieve macro definitions, source locations, and expansion
- FR28: Developer can convert documents between UDL and XML formats

### XML Import/Export

- FR29: Developer can export documents to legacy XML format
- FR30: Developer can import documents from XML files
- FR31: Developer can list documents contained in XML files before importing

### SQL & Data Access

- FR32: Developer can execute SQL queries with parameterized inputs and configurable row limits
- FR33: Developer can retrieve global values with complex subscript support
- FR34: Developer can set global values with automatic verification
- FR35: Developer can kill global nodes or subtrees
- FR36: Developer can list globals in a namespace with optional filtering

### ObjectScript Execution

- FR37: Developer can execute ObjectScript commands with captured I/O output
- FR38: Developer can call class methods with positional parameters and output parameter support
- FR39: Developer can run unit tests at package, class, or individual method level with structured results

### Namespace & Database Administration

- FR40: Administrator can create, modify, or delete namespaces with code and data database bindings
- FR41: Administrator can list all namespaces with their database associations
- FR42: Administrator can create, modify, or delete databases with full configuration options
- FR43: Administrator can list databases with size, free space, and mount status
- FR44: Administrator can create or delete global, routine, and package mappings between namespaces
- FR45: Administrator can list all mappings for a given namespace

### User & Security Management

- FR46: Administrator can create, modify, or delete user accounts with roles, password, and properties
- FR47: Administrator can retrieve user properties or list all users
- FR48: Administrator can add or remove roles from users
- FR49: Administrator can change or validate user passwords against policy
- FR50: Administrator can create, modify, or delete security roles with resource grants
- FR51: Administrator can list all roles
- FR52: Administrator can create, modify, or delete security resources
- FR53: Administrator can list all resources
- FR54: Administrator can check whether a user or role has specific permissions on a resource

### Web Application Management

- FR55: Administrator can create, modify, or delete CSP/REST web applications with full configuration
- FR56: Administrator can retrieve web application properties
- FR57: Administrator can list all web applications, optionally filtered by namespace

### SSL/TLS & Certificate Management

- FR58: Administrator can create, modify, or delete SSL/TLS configurations
- FR59: Administrator can list all SSL/TLS configurations with their details

### OAuth2 Management

- FR60: Administrator can create OAuth2 server definitions and register client applications
- FR61: Administrator can perform OpenID Connect discovery from an issuer URL
- FR62: Administrator can list OAuth2 configurations and retrieve client details

### Production Lifecycle Management

- FR63: Integration engineer can create or delete Interoperability productions
- FR64: Integration engineer can start, stop, restart, update, or recover productions
- FR65: Integration engineer can get production status with optional item-level detail
- FR66: Integration engineer can get production summary across all namespaces
- FR67: Integration engineer can enable or disable individual config items
- FR68: Integration engineer can get or set config item host and adapter settings
- FR69: Integration engineer can configure production auto-start

### Production Monitoring & Debugging

- FR70: Integration engineer can query production event logs filtered by type, item, and count
- FR71: Integration engineer can view queue status for all production items
- FR72: Integration engineer can trace message flow by session or header ID
- FR73: Integration engineer can list available adapter types by category

### Interoperability Configuration

- FR74: Integration engineer can create, update, or delete Ensemble credentials
- FR75: Integration engineer can list stored credentials
- FR76: Integration engineer can get, set, or delete lookup table entries
- FR77: Integration engineer can import or export lookup tables in XML format
- FR78: Integration engineer can list business rule classes and get rule definitions
- FR79: Integration engineer can list data transformation classes and test transforms with sample input

### REST API Management

- FR80: Integration engineer can create REST applications from OpenAPI specs, delete them, or retrieve their specs

### System Monitoring

- FR81: Operations engineer can retrieve Prometheus-format system metrics
- FR82: Operations engineer can retrieve system alerts
- FR83: Operations engineer can retrieve interoperability volume and interface metrics
- FR84: Operations engineer can list running IRIS jobs and processes
- FR85: Operations engineer can list system locks
- FR86: Operations engineer can view journal file information and list journal files
- FR87: Operations engineer can check mirror configuration, membership, and status
- FR88: Operations engineer can query audit log events
- FR89: Operations engineer can check database integrity status
- FR90: Operations engineer can view license usage and details
- FR91: Operations engineer can check ECP client/server connection status

### Task Scheduling

- FR92: Operations engineer can create, modify, or delete scheduled tasks
- FR93: Operations engineer can list all scheduled tasks with their schedules
- FR94: Operations engineer can execute a task immediately
- FR95: Operations engineer can view task execution history

### System Configuration

- FR96: Operations engineer can retrieve or modify system configuration parameters
- FR97: Operations engineer can retrieve or modify startup configuration
- FR98: Operations engineer can view NLS/locale configuration
- FR99: Operations engineer can export system configuration

### Document Database (DocDB)

- FR100: Data engineer can create or drop document databases; a created database is registered so every other DocDB operation can use it (Epic 44, Story 44.1)
- FR101: Data engineer can insert, retrieve, update, or delete documents by ID
- FR102: Data engineer can query documents with filter criteria
- FR103: Data engineer can create or drop document properties and indexes

### Analytics

- FR104: Analyst can execute MDX queries on DeepSee cubes
- FR105: Analyst can list available cubes or trigger cube build/synchronization

### Debugging (Post-MVP — Deferred to iris-data-mcp v2.1)

FR106 and FR107 (XDebug sessions and terminal WebSocket) are deferred to post-MVP. They require WebSocket transport support not included in the initial MCP server implementation. See Post-MVP Features in Product Scope for details.

### Namespace Browsing and Bulk Export (Epic 10 Addition — 2026-04-20)

- FR108: Developer can list the packages in a namespace at a configurable depth (1 = top-level, N = N-segment rollup), optionally narrowed to a prefix, with the same filter surface as `iris_doc_list` (category, type, generated, system inclusion, modifiedSince). System packages (`%*`) are excluded by default; `system` is tri-state (`false | true | only`) so developers can inspect IRIS internals, user code, or both.
- FR109: Developer can bulk-download documents from a namespace to a local directory, filtered by prefix, category, type, generated state, system inclusion, and modifiedSince. The export is resilient: per-document failures (long paths, disk-full, encoding) are collected into a skipped-items list rather than aborting the batch by default, a `useShortPaths` option maps long path segments to shorten the output for Windows MAX_PATH limits, and a manifest JSON records what was exported so runs can be audited and resumed. Progress is emitted via MCP `notifications/progress` and, by default, the download continues to completion on disk even if the MCP client cancels or times out.

### Macro-Expanded Routine Lookup (Epic 13 Addition — 2026-04-23)

- FR110: Developer can retrieve the compiled-intermediate routine for a class by its bare name, without needing to know IRIS's generation-numbering or extension conventions. The tool resolves the class name to a candidate list (`.1.int`, `.int`) and returns the content of the first candidate that exists, reporting which candidate resolved. On all-candidates-404, returns a structured hint suggesting compilation. Fails fast on authentication or network errors (does not exhaust the candidate list on auth failure). Surfaces the macro-expanded form IRIS actually executes at runtime — distinct from `iris_macro_info` which returns individual macro definitions and source locations, and from `iris_doc_get` which requires a fully-qualified doc name with extension.

### Multi-Server Profiles & Tool Governance (Epic 14 Addition — 2026-06-15)

- FR111: Operator can define multiple named IRIS server profiles (host, port, username, password, namespace, HTTPS) via an `IRIS_PROFILES` JSON environment variable. The existing `IRIS_*` variables define the default profile, preserving backward compatibility (no `IRIS_PROFILES` set → single default server, today's behavior).
- FR112: AI client can target a specific server profile per tool call via an optional `server` parameter present on every tool; omitting it uses the default profile. The `server` parameter carries only the profile name — credentials never appear in tool arguments.
- FR113: Operator can govern tool availability at the subfunction (action) level via an `IRIS_GOVERNANCE` JSON environment variable, resolved as a two-layer cascade `profile.explicit ?? global.explicit ?? defaultSeed`. The default seed enables all existing actions and all new read actions, and disables all new write/change actions.
- FR114: Server enforces governance at call time, rejecting a disabled action with a structured error identifying the action and the target profile. All tools remain advertised (enforcement is per-call because the governing profile is selected per-call).
- FR115: AI client can read the effective governance policy for a given profile via an MCP resource (`iris-governance://{profile}`), advisory only — enforcement does not depend on the client reading it.

### Security & Admin Tools (Epic 15 Addition — 2026-06-15)

- FR116: Administrator can list IRIS services, enable/disable them, and configure their authentication settings (`Security.Services`).
- FR117: Administrator can list, get, create, modify, delete, and test LDAP configurations (`Security.LDAPConfigs`).
- FR118: Administrator can list, get, import, and delete X.509 certificate credentials (`%SYS.X509Credentials`).
- FR119: Administrator can enable/disable auditing, configure audit events, and view/purge/export the audit log (`Security.Events` + `%SYS.Audit`).
- FR120: Administrator can grant and revoke column-level and schema-level SQL privileges (`iris_resource_manage` enhancement).

### Operations Tools (Epic 16 Addition — 2026-06-15)

- FR121: Operator can inspect process detail (stack/variables) and terminate/suspend/resume processes (`%SYS.ProcessQuery` + `SYS.Process`).
- FR122: Operator can mount/dismount databases and run compact/defragment/truncate/expand-volume operations (`SYS.Database`).
- FR123: Operator can run full/incremental/cumulative backups, freeze/thaw the system for external backup, and list backup history (`Backup.General`).

### Interop & Dev Tools (Epic 17 Addition — 2026-06-15)

- FR124: Integration engineer can list/get/set/delete Interoperability System Default Settings (`Ens.Config.DefaultSettings`).
- FR125: Integration engineer can add and remove production config items and set arbitrary host/adapter settings (`iris_production_item` enhancement).
- FR126: Developer can analyze SQL — show execution plan, runtime statistics, index usage, and list currently-running statements (`iris_sql_analyze`).

**Epic 19 — Server & Governance Discovery (added 2026-06-18)**
- FR127: AI client can call a single read tool to discover, for the server it is connected to: (a) the full roster of configured server profiles with each profile's connection metadata **excluding the password** (name, host, port, username, namespace, https, baseUrl, timeout, and which is the default), and (b) the effective governance policy (enabled/disabled action map) for a given profile. The tool is present on every server in the suite, is enabled by default (a `read` action), and its description instructs the client to call it **before** invoking other tools to learn available profiles and governance. With no `IRIS_PROFILES`/`IRIS_GOVERNANCE` set, it reports the single `default` profile and the default-seed policy (today's behavior).

**Epic 20 — Production Recovery / Clean (added 2026-06-30)**
- FR128: Integration engineer can clean an Interoperability production that is stopped in a bad state via a new `clean` action on `iris_production_control`, clearing the transient runtime/queue/job-status state (`Ens.Director.CleanProduction()`) so the production can be started cleanly. `clean` is a last resort: the tool description (and the MCP server `instructions` field) direct the client to try `recover` first and use `clean` only when `recover` does not resolve the problem. The action refuses while the production is running, is truthfully classified `mutates: "write"` but is **enabled by default** (via a new governance "write, default-enabled" mechanism — operators are not required to opt in via `IRIS_GOVERNANCE`, though they may still disable it there). Optionally — behind an explicit `killAppData:true` + `confirm:true` double-gate — it additionally wipes the persistent `^Ens.AppData` application-data global (HL7 sequence numbers, file/FTP done-file tables, batch/control state); the default `clean` never touches `^Ens.AppData`. The same change corrects a latent defect in the existing `recover` action (it passed an argument to the no-arg `RecoverProduction()`).

**Epic 21 — Message Trace Sequence Diagram (added 2026-07-02)**
- FR129: Integration engineer can generate a **Mermaid sequence diagram** from an Interoperability message trace via a new read tool (proposed name `iris_message_diagram`) on `@iris-mcp/interop`. Input is one or more session IDs (plus `labelMode`, `maxRows`, `dedup`, `namespace` options); output is one Mermaid `sequenceDiagram` per session as fenced text plus structured content (`mermaid`, `messageCount`, `warnings[]`, `truncated`). The diagram derives participants from config item names (first-appearance order, sanitized IDs, collision-suffixed, `as` labels), maps `Invocation` to arrow style (Inproc → sync `->>`, Queue → async `-->>`), correlates requests to responses (Inproc by reversed endpoints with `CorrespondingMessageId` confirmation; Queue by `CorrespondingMessageId` with `ReturnQueueName` fallback), compresses repetition (contiguous identical request/response pairs and contiguous identical multi-hop episodes into `loop N times` blocks), flags errored messages (`IsError`/`ErrorStatus` — sanitized), and opens each diagram with a session-metadata header (message count, time span). Generation is best-effort: anomalies produce `%%` warnings and structured `warnings[]`, never a failed call. The generation library is a **clean-room ObjectScript reimplementation** (stakeholder-owned reference tool consulted for functional spec only; no code or sample data embedded) living under `ExecuteMCPv2.Diagram.*` so it deploys via the existing bootstrap with no additional package mappings, exposed through a thin REST endpoint and a thin TS tool wrapper. The tool is classified `mutates: "read"` (enabled by default) and is strictly additive — `iris_production_messages` is unchanged. See [sprint-change-proposal-2026-07-02.md](./sprint-change-proposal-2026-07-02.md).

**Epic 22 — ObjectScript LOC Counter & Deferred-Work Cleanup (added 2026-07-03)**
- FR130: Developer can compute lines-of-code metrics for the ObjectScript documents in a namespace via a new read tool (proposed name `iris_loc_count`) on `@iris-mcp/dev`. Input is a required document-spec filter (e.g. `MyPkg.*.cls,*.mac`; explicit `*` for whole-namespace with a documented timeout caveat), plus `namespace`, `includeGenerated` (default false — compiler-generated documents are excluded to avoid double-counting), `topN`, and `format` options. Every line of every matched document (CLS/MAC/INT/INC) is bucketed into exactly one of: blank, source code, source comment, test code, test comment — honoring all ObjectScript comment syntaxes (`//`, `///`, `;`, `#;`, `##;`, stateful `/* ... */`; preprocessor directives count as code; `#` comments inside `[ Language = python ]` method bodies), masking string literals before marker detection, and classifying test scope via transitive `%UnitTest.TestCase` inheritance plus `Test*`/lifecycle method-level detection. Output is aggregate metrics with percentages plus a capped top-N largest-documents breakdown (structured object + human-readable summary/CSV text). The counting engine is a native ObjectScript reimplementation of the stakeholder-owned reference tool (`../ObjectScriptLOCCounter/`), living under `src/ExecuteMCPv2/` and riding the existing bootstrap; the tool is classified `mutates: "read"` (enabled by default) and is strictly additive. See [sprint-change-proposal-2026-07-03.md](./sprint-change-proposal-2026-07-03.md).

**Epics 23–29 — Feature Differentiation Wave 1 (added 2026-07-07)**

Sourced from the feature-differentiation research and specs ([research/feature-differentiation-research-2026-07-07.md](./research/feature-differentiation-research-2026-07-07.md), [research/feature-specs/](./research/feature-specs/) 01–07); see [sprint-change-proposal-2026-07-07.md](./sprint-change-proposal-2026-07-07.md). All seven are strictly additive under the Epics 14–17 backward-compatibility release gate.

- FR131: Operator can obtain a composite health verdict for an IRIS instance in ONE call via a new read tool `iris_health_check` on `@iris-mcp/ops`: structured `healthy`/`warning`/`critical` verdict with per-area findings (system, memory, databases, journal, mirror, locks, license, ECP, alerts, interop), documented overridable thresholds, raw probe values always returned alongside interpretations, and per-area isolation (a failing probe yields an `error` finding capped at `warning`, and non-configured areas report `notApplicable` without affecting the verdict). Classified `mutates: "read"`, enabled by default. Binding spec: feature-specs/01.
- FR132: Operator can activate a one-word safety preset via `IRIS_GOVERNANCE_PRESET` (`read-only` | `full`): `read-only` blocks every write-classified action across the suite — including grandfathered frozen-baseline writes (classified via a new generated `baseline-classifications` artifact; the frozen baseline file itself is never modified) and Epic-20-style `defaultEnabled` writes — while explicit `IRIS_GOVERNANCE` keys still override at both global and profile layers (cascade: explicit > preset > default seed). Denial errors carry `presetApplied`; `iris_server_profiles` and the governance resource report the active preset; an unknown preset value fails fast at startup. Additionally, `IRIS_SQL_MAX_ROWS` and `IRIS_SQL_TIMEOUT` cap `iris_sql_execute` (clamped values annotated in the response). Unset preset and unset caps are byte-for-byte today's behavior. Binding spec: feature-specs/02.
- FR133: AI client can discover packaged expert workflows via the MCP `prompts` capability (`prompts/list` / `prompts/get`) on all 5 servers — v1 ships 9 parameterized workflow prompts (system health, slow-query diagnosis, message-flow tracing, environment provisioning, security-posture audit, ObjectScript review, deploy-and-test, production-recovery escalation [recover first, `clean` last resort, `killAppData` only with explicit data-loss acceptance], safe external freeze/thaw backup [thaw always, even on failure]; list stakeholder-approved 2026-07-07; two more gated prompts ship with their features — message resend with FR134, environment promotion with FR135) naming exact tool sequences with safety notes — plus a generated installable `skills/` directory mirroring the same content for Claude Code/Copilot skill loaders. A CI validation script asserts every tool name referenced in prompts/skills exists in the live catalog. Prompts are not tools: no governance keys, no tool-count changes; servers with no prompts registered advertise no `prompts` capability (back-compat). Binding spec: feature-specs/03.
- FR134: Integration engineer can resend Interoperability messages via a new tool `iris_message_resend` on `@iris-mcp/interop`: `preview` (read — per-header resendability verdicts, never mutates), `resend` (by header-ID list, 1–100, per-header results with new-header linkage, partial failures continue), and `resendFiltered` (bounded batch: required item + time window ≤ 7 days, status filter, `maxMessages` hard cap 500 refused-not-truncated, `dryRun` default true, execution requires `dryRun:false` AND `confirm:true`). All guards enforced server-side before any mutation; refusals mutate nothing. Resend duplicates downstream data flow, so `resend`/`resendFiltered` are classified `mutates: "write"` and **default-disabled** (deliberately not `defaultEnabled`); the exact `Ens.MessageHeader` resend API is pinned by a mandatory live probe story before implementation. Binding spec: feature-specs/04.
- FR135: Operator can detect cross-environment drift and promote changes between two configured server profiles: `iris_env_diff` (read) compares documents (source-content SHA-256 via a new hash endpoint; package spec required), namespace mappings, System Default Settings (credential-ish values redacted), web apps, and config keys, returning `onlyInSource`/`onlyInTarget`/`differs`/`identical` buckets; `iris_env_promote` turns a diff into an ordered dependency-aware plan (`plan` = read; `onlyInTarget` items become warnings, never deletions) and executes ONLY allowlisted plan steps (`execute` = write, **default-disabled**) gated by `confirm:true`, a plan-content-hash freshness check, the target profile's own governance policy, and halt-on-first-error. The shared framework gains `resolveProfileClient` for second-profile access (additive). Binding spec: feature-specs/05.
- FR136: Developer can request advisory SQL performance findings via a new `advise` action on `iris_sql_analyze`: heuristics over plan text, index dictionary, and tuning metadata (gathered by a new consolidated ObjectScript endpoint) produce `full-scan`, `missing-index` (with suggested DDL, never for system schemas), `stale-stats`, `unused-index`, and `plan-anomaly` findings — each with cited evidence, plan excerpt, and a confidence label; unrecognized plan formats return no findings with an explicit note (never crash or guess); strictly advisory (no write actions in v1). Heuristic fixtures are reference-captured from live plan output (Rule #36 discipline). `advise` is classified `read`, enabled by default; the four existing actions are byte-for-byte unchanged. Binding spec: feature-specs/06.
- FR137: Operator can enable a structured, secrets-free JSONL audit trail of every MCP tool call via `IRIS_AUDIT_LOG` (+ `IRIS_AUDIT_LOG_MAX_MB` rotation, `IRIS_AUDIT_LOG_PARAMS` default-off parameter capture): each entry records timestamp, per-process session UUID + monotonic sequence, server package, tool, action, profile, namespace, outcome (`ok`/`error`/`denied` with governance `denyReason` and `presetApplied`), and duration. Mandatory recursive redaction (password/secret/token/credential key families) runs before anything is queued; audit writes never fail or slow a tool call (post-startup sink failures degrade with a dropped-entries counter; an unwritable path fails fast at startup). Audit logging is server configuration, not a tool — deliberately not bypassable via `IRIS_GOVERNANCE`. Unset ⇒ mechanically-proven no-op. Binding spec: feature-specs/07.

**Epic 30 — Tool Visibility Presets (added 2026-07-12)**

Sourced from the tool-count analysis against the 2026-04-05 MCP best-practices research (5–15 tools per server; performance cliff ~20 — the suite had drifted to 29/27 runtime tools on dev/admin) and the approved spec ([research/feature-specs/11-tool-visibility-presets.md](./research/feature-specs/11-tool-visibility-presets.md)); see [sprint-change-proposal-2026-07-12.md](./sprint-change-proposal-2026-07-12.md). Strictly additive under the standing back-compat release gate.

- FR138: Operator can constrain which tools each MCP server ADVERTISES via a new advertise-time visibility layer, orthogonal to call-time governance: `IRIS_TOOLS_PRESET` (`full` = today's behavior, default; `core` = the everyday ≤13-runtime-tool subset per server, tuned for small/local models; `developer` = persona filter hiding security/enterprise administration) plus `IRIS_TOOLS_DISABLE`/`IRIS_TOOLS_ENABLE` comma lists with trailing-`*` wildcards (resolution `ENABLE > DISABLE > preset > default-visible`). A hidden tool is never registered with the MCP SDK — absent from `tools/list`, calling it returns the standard unknown-tool error, zero context cost. Granularity is per-TOOL only (per-action safety remains governance's job); `iris_server_profiles` is reserved always-visible and reports the active preset with visible/hidden counts (never hidden names); the governance report/resource omit hidden tools' keys so the agent's view stays self-consistent. Preset rosters are explicit per-package include/exclude dispositions enforced at construction (a new tool without a disposition throws — the Rule #28 `mutates` discipline applied to visibility) with pair co-visibility guards (`iris_env_diff`/`iris_env_promote`). Unknown preset values fail fast at startup; unknown tool names warn only (the env block is shared across all 5 servers). Unset env vars ⇒ byte-for-byte today's `tools/list` on every server (mechanical Rule #19 proof). Approved rosters: spec §2.5 (2026-07-12). Binding spec: feature-specs/11.

**Epics 31–33 — Connection & Configuration Management Wave (added 2026-07-25)**

Sourced from the Server Manager / MCP configuration research ([research/technical-iris-server-manager-mcp-connections-research-2026-07-25.md](./research/technical-iris-server-manager-mcp-connections-research-2026-07-25.md) — the binding spec for all three). Three independently shippable features; all strictly additive under the standing back-compat release gate; none adds an MCP tool or governance key (tool counts unchanged everywhere).

- FR139: Developer can source IRIS connection profiles from InterSystems Server Manager definitions instead of embedding them in MCP client config: opt-in `IRIS_SERVER_MANAGER` (`off` default | `auto` | `required`) reads `intersystems.servers` (JSONC, via `jsonc-parser`) from VS Code settings files across product variants (Code, Insiders, VSCodium, Cursor) and scopes (workspace overrides user; `IRIS_SM_SETTINGS_PATHS` escape hatch; `IRIS_SM_SERVERS` allow-list), mapping `webServer` definitions into the existing profile registry AFTER env profiles (explicit `IRIS_PROFILES`/`IRIS_*` config always wins name collisions, logged). Passwords are NEVER read from VS Code SecretStorage (verified unreachable outside VS Code by design); each Server-Manager-sourced profile completes credentials via an ordered chain: explicit env → suite-owned OS keychain entry (service `iris-mcp`, managed by a new `iris-mcp-credentials` CLI: `set`/`delete`/`list`/`test`; `@napi-rs/keyring` as optionalDependency with graceful skip) → configurable `IRIS_CREDENTIAL_HELPER` command (git-credential-style, stdout = password) → excluded-with-named-remediation (`required` escalates to startup failure). Profiles carry redaction-safe `source` provenance (`iris_server_profiles` allow-list + audit `profileSource`); governance and session isolation join on profile name, unchanged. A separate optional VS Code broker extension (`iris-mcp-launcher`) registers a `McpServerDefinitionProvider` that resolves full credentials from the Server Manager authentication provider (`intersystems-server-credentials`, password = `session.accessToken`) at server start and spawns the suite with synthesized `IRIS_*` env — zero secrets in any config file, zero npm-package changes required for that path. Unset `IRIS_SERVER_MANAGER` ⇒ byte-for-byte today's profile resolution (mechanical Rule #19 proof). Binding spec: research doc Feature 1.
- FR140: Operator can supply governance policy via a shared file: new `IRIS_GOVERNANCE_FILE` env var points at a JSON file validated by the SAME `parseGovernanceConfig` rules (fail-fast naming file + var; never silently permissive), merged into the effective cascade as explicit `IRIS_GOVERNANCE` env > file > `IRIS_GOVERNANCE_PRESET` seed > defaults, with per-key `configSource` attribution in `iris_server_profiles` and the governance resource. Because a static file path is the only fully agent-agnostic contract across heterogeneous client config formats (JSON/JSONC/TOML, divergent env expansion), one file drives identical effective policy across every MCP client. Managed by a new `iris-mcp-governance` CLI (`validate`/`get`/`set`/`unset` [±`--profile`]/`preset`/`effective`/`diff` — single-sourced with the shared engine, atomic writes with post-write validation) and later by a governance UI view in the `iris-mcp-launcher` extension (same engine, diff preview, effective-policy pane). Enforcement remains solely in the servers at the existing `dispatchToolCall` gate; no hot-reload in v1 (restart semantics, documented). Unset ⇒ mechanically-proven no-op. Binding spec: research doc Feature 2.
- FR141: Operator can wire and manage the suite across MCP clients from one surface: new `@iris-mcp/client-config` package (not a server-runtime dependency) with a declarative 13-client adapter registry — Claude Code, Claude Desktop, Cursor, VS Code (Copilot), Cline, Roo Code, Windsurf, OpenAI Codex CLI, Gemini CLI, Zed, Goose, Kimi CLI, Kimi Code — capturing per-client format (JSON/JSONC/TOML/YAML), root key (`mcpServers`/`servers`/`mcp_servers`/`context_servers`/`extensions`), per-OS paths, scopes, env-expansion syntax, disable capability, and restart hints. Capabilities: client detection; per-client × per-server **enable/disable** (native `disabled`/`enabled` flags where clients have them, else byte-preserving stash-and-remove via manager state); format-preserving writes (surgical `jsonc-parser` edits; TOML splices bounded to owned tables; comment-preserving YAML) under a universal safety protocol (validate → timestamped backup → edit → re-parse → auto-restore → diff-preview-confirm); entry synthesis in four env modes (`server-manager` [FR139], `env-reference` [client-syntax-aware], `governance-file` [FR140], `explicit` — which requires a typed confirmation before any literal secret); the manager only ever modifies entries it owns (third-party entries read-only, never logged). Surfaces: `iris-mcp-clients` CLI (`detect`/`status`/`apply`/`enable`/`disable`/`remove`/`diff`/`doctor`) and an extension "MCP Clients" view with a **user-selectable client roster** and per-server toggle matrix. Pi is documented as not-MCP-capable (excluded with rationale); JetBrains AI Assistant and Kilo Code are roadmap adapters pending config-surface verification. Binding spec: research doc Feature 3 addendum.

**Epic 34 — `iris_execute_classmethod` Fidelity (added 2026-08-14)**

Sourced from live bug report [docs/bugs-2026-08-14.md](../../docs/bugs-2026-08-14.md) (three reproductions of the Write-output envelope-corruption defect) plus stakeholder request; see [sprint-change-proposal-2026-08-14.md](./sprint-change-proposal-2026-08-14.md). Strictly additive under the standing back-compat release gate; no new tool, no governance key, no tool-count change.

- FR142: Developer can call class methods whose execution writes to the current device — the output is captured server-side (same null-device I/O redirect the `/command` endpoint already uses) and returned as an additive `output` response field, instead of corrupting the JSON envelope as today; can pass `ByRef`/`Output` arguments via explicit marker objects in `args` (`{"byRef": true, "value": <optional initial>}`; omitted `value` = undefined, `Output`-style) with post-call values returned in an additive `byRefValues` field keyed by zero-based argument index — completing FR38's output-parameter clause; and can pass up to 20 positional arguments (raised from 10; a 21st is rejected with a clear error). Plain-scalar-args calls return unchanged `returnValue`/`argCount` plus the new additive fields (mechanical Rule #19 pin); non-marker object arguments are rejected with a validation error (object args are undocumented/unsupported today, so this is non-breaking).
- FR143: Developer can control the wait budget of a unit-test run (`iris_execute_tests` `timeout` parameter, operator default via `IRIS_TEST_TIMEOUT`) and, when a run outlives it, receives a distinct non-error "running" result carrying the run's correlation handles — the Atelier work-queue job id and the `%UnitTest.Result` run index — plus the partial results drained so far, instead of a terminal error; the same handles are returned on every completed run. (Epic 36, Story 36.1)
- FR144: Developer can re-attach to, read, or cancel a previously submitted unit-test run by its correlation handle through a companion read tool (`iris_test_status`: `poll` by job id or run index; `cancel`, write, default-disabled), so a run that outlived the caller's wait budget is never re-submitted to obtain its result. (Epic 36, Story 36.2)
- FR145: Operator running several server profiles keeps a working MCP server when the reserved `default` profile's IRIS instance is unreachable: server startup completes, calls against reachable profiles succeed, calls against the unreachable profile return the standard structured connection error (code, message, recovery suggestion), and that profile recovers on its next call once reachable — no server restart required. The same applies to a single-server install (the server starts and recovers rather than exiting). Invalid configuration remains fail-fast at startup. (Epic 37, Story 37.1)

**Epics 38–42 — Competitive Response, Skills Pack & Published Install (added 2026-10-14)**

Sourced from the Project Lead decision record [decision-record-2026-10-14-distribution-and-skills.md](./decision-record-2026-10-14-distribution-and-skills.md) and the competitive teardown [research/competitive-iris-agentic-dev-mcp-tools-gap-analysis-2026-10-14/research.md](./research/competitive-iris-agentic-dev-mcp-tools-gap-analysis-2026-10-14/research.md); see [sprint-change-proposal-2026-10-14-competitive-skills-distribution.md](./sprint-change-proposal-2026-10-14-competitive-skills-distribution.md) for the Lead decisions S-1 to S-4 and L-1 to L-4.

- FR146: Developer can read a document by 1-based line range (`iris_doc_get` `startLine`/`endLine`) and gets the total line count. (Epic 38, Story 38.2)
- FR147: Developer can edit a document surgically with `iris_doc_edit`: insert, delete or replace line ranges, each guarded by the expected current text. A mismatch is refused with no write, conflicts are never ignored, and the response is a unified diff rather than the whole document. It is a write enabled by default (Lead decision S-3) and blocked under the `read-only` preset. (Epic 38, Story 38.4)
- FR148: A document write that would drop a class's existing Storage definition is refused unless explicitly overridden. (Epic 38, Story 38.3)
- FR149: Operator and developer can confine `iris_sql_execute` to read-only statements, cap the rows a DML statement may affect, receive `%ROWCOUNT`, and count rows without transferring them. A read-classified `iris_sql_query` serves queries under the `read-only` preset (Lead decision L-3). (Epic 38, Story 38.5)
- FR150: Integration engineer can search messages by header fields, by body content (a structured, parameterized filter on a body class) and by Search Table value, within a required scope window (`iris_message_search`). (Epic 39, Stories 39.1, 39.3 and 39.4)
- FR151: Integration engineer can read any message body by header id: HL7 as ER7, XML, persistent objects as JSON, and streams as text (`iris_message_body`). (Epic 39, Story 39.5)
- FR152: Operator can set a per-profile PHI data policy (`block`, `redact` or `allow`; default `redact`, Lead decision L-2) that governs every surface returning body content or body-derived values, including the existing resend preview. (Epic 39, Story 39.2) *(Scope stated 2026-11-24, Epic 45, GitHub issue #1.)* "Governs" means the message tools the PHI scope table lists as governed. The raw-read and code-execution tools (SQL, globals, code execution) and Event Log text under `redact` are outside it and documented as such; under `block` those tools are turned off (FR166).
- FR153: Developer can measure line-by-line coverage of the classes a test run exercises: per class and method, uncovered ranges, Cobertura XML and a target verdict. The run never disturbs another monitor session on a shared instance. (Epic 40, Stories 40.1 and 40.2)
- FR154: Developer can run `%UnitTest.TestProduction` tests without disturbing a different running production. (Epic 40, Story 40.3)
- FR155: Agents get an always-on ObjectScript pre-write rule and 6–10 knowledge skills alongside the generated workflow skills, shipped with the competitor's MIT notice wherever adapted content ships. (Epic 41, Stories 41.1–41.5)
- FR156: Developer can install the skills and rules pack into each supported client's native location from `iris-mcp-clients`, with a dry run, idempotent re-install and uninstall. (Epic 41, Story 41.6)
- FR157: User can install the suite from npm (`@iris-mcp/*` `1.0.0`, Node 22+), with clients launching `@1`. (Epic 42, Stories 42.1 and 42.6)
- FR158: The bootstrap never downgrades IRIS-side classes deployed by a newer build. (Epic 42, Story 42.2)
- FR159: IRIS administrator can install the IRIS-side classes through IPM, with an offline install proof. (Epic 42, Story 42.4)
- FR160: Claude Code users can install the whole suite plus skills as one plugin, and VS Code users can install the extension from the Marketplace or Open VSX. (Epic 42, Stories 42.7 and 42.8)
- FR161: The servers run on the MCP TypeScript SDK v2 before `1.0.0` is published. They behave byte-identically for clients on the 2025-11-25 protocol revision, and also serve revision `2026-07-28` over stdio from the same process, with identical logical content on both. (Epic 43, added 2026-10-15 by Project Lead decision; stdio support verified by live probe on 2026-10-15)
- FR162: On a client that supports MCP elicitation, every confirmation gate asks the human directly before executing; examples are audit purge, promote execute, `clean` with `killAppData`, resend execute and `regenerateStorage`. A decline refuses and changes nothing. The confirmation is bound to the exact arguments and scope shown: if the scope changes before the answer is honored, the human is asked again (Epic 44, Story 44.3). On clients that cannot elicit, today's `confirm: true` contract applies unchanged. (Epic 43, Story 43.3, added 2026-10-15 by Project Lead decision)

**Epic 45 — Security Boundaries (added 2026-11-24)**

Sourced from GitHub issue #1, an external user's security report on commit `9a2f5150`, verified against `1.2.0` by the Planner and decided by the owner on 2026-11-24; see [sprint-change-proposal-2026-11-24.md](./sprint-change-proposal-2026-11-24.md). Three sanctioned behavior changes (AD-15): `S-45.1-sql-privileges`, `S-45.2-read-only-no-install` and `S-45.4-block-raw-tools`.

- FR163: The suite's SQL tools honor the IRIS account's SQL privileges: statements are prepared with privilege checking on, with no switch to turn it off, so an account without a grant on a table is refused and gets rows once granted. (Epic 45, Story 45.1)
- FR164: Operator can turn the automatic install of the IRIS side off (`IRIS_AUTO_INSTALL`, and per profile `autoInstall`; default on). The `read-only` preset forces it off, and an explicit "on" with that preset fails startup naming the conflict. With it off, the server never installs, upgrades or repairs the IRIS side; on a missing or out-of-date IRIS side, the tools that need the custom REST service return a clear refusal naming how to install, and Atelier-only tools keep working. (Epic 45, Story 45.2)
- FR165: IRIS administrator can remove the IRIS side completely: the web application, the `%ALL` package mapping and the classes, plus the `%ALL` namespace and `^UnitTestRoot` only when the recorded install created them and nobody else uses or changed them. (Epic 45, Story 45.3)
- FR166: Under the `block` data policy, the raw-read and code-execution tools (at least `iris_sql_query`, `iris_sql_execute`, `iris_global_get`, `iris_global_list`, `iris_global_hexdump` (Epic 46), `iris_execute_command` and `iris_execute_classmethod`) are turned off for that profile unless an operator re-enables one explicitly; under `redact` or `block`, each server says at startup which of them are enabled. (Epic 45, Story 45.4)
- FR167: Developer can get the value of a global node as a hex dump in ZZDUMP's layout (2 hex digits per character, or 4 when the value has wide characters), with truncation reported, through a read-only tool that runs no code. The dump is formatted server-side on IRIS (only IRIS knows whether a value is wide), never by passing `ZZDUMP` through `iris_execute_command`, which does not honor ZZDUMP's text column and rejects some call forms (`ZZDUMP("x")`) with `<SYNTAX>`; see the proposal's probe record, C1 (owner direction 2026-11-29; spine AD-12 recorded exception). (Epic 46, Story 46.1)
- FR168: Developer can inspect a routine's or class's compiled object code: the decoded header, the decompressed payload as a hex dump, and, for a class, the method table, the name pool and each method block. Structure is labelled as inferred; the tool is read-only and is not a disassembler. (Epic 46, Stories 46.2 and 46.3)

Release requirement (non-functional): releases run only from a tagged commit with green CI, through an approved protected environment, with npm provenance. (Epic 42, Stories 42.3 and 42.5)

### Performance

- Read-only tools (`*.list`, `*.get`, `*.status`, `*.info`) must respond within 2 seconds under normal IRIS load
- Compilation tools must return within 30 seconds for single classes, 120 seconds for full packages
- SQL execution must return first results within 5 seconds (with configurable row limits to prevent unbounded queries)
- Auto-bootstrap (full flow: detect → deploy → compile → configure) must complete within 60 seconds
- Tool listing (`tools/list`) must respond within 500ms regardless of tool count

### Security

- Credentials (IRIS username/password) must never be logged, included in error messages, or exposed in tool responses
- All HTTP communication to IRIS must support HTTPS (TLS) when configured
- The MCP server must not escalate privileges beyond what the connected IRIS user has — IRIS's own permission model is the authority
- **Backward compatibility (hard constraint, Epics 14–17):** all added features are strictly additive. With no `IRIS_PROFILES` and no `IRIS_GOVERNANCE` configured, every server behaves byte-for-byte as it did before — the default profile is synthesized from the existing `IRIS_*` variables, and the governance default seed leaves every previously-available tool action enabled. New `server` parameters are optional; new tools and new write actions are opt-in. No existing tool name, parameter, default, or output shape may change. This is a release gate — the suite has live users.
- **Governance is additive:** governance only adds the *ability* to restrict actions (opt-in) plus default-off for *newly-introduced* write actions; it never disables a capability users have today. *(Sanctioned exception, owner decision (4), 2026-11-24, Epic 45: under the opt-in `block` data policy the raw-read and code-execution tools seed disabled, FR166.)*
- **The trust model (stated 2026-11-24, Epic 45):** governance, the presets, the confirmation dialogs, the audit log and the data policy run in the MCP process and guard the agent, not the IRIS account; the account's privileges are the boundary. The README and `SECURITY.md` say so, including that the read-only preset does not stop a SELECT from calling a `SqlProc` method and that the audit log records MCP tool calls only (Story 45.5).
- Tool annotations must accurately reflect destructive potential — `destructiveHint: true` for all tools that can delete or modify data
- The custom REST service must validate all inputs (type, range, format, and required fields) against the tool's inputSchema before passing to IRIS system classes
- The custom REST service must not expose internal IRIS error details (stack traces, global references) to external callers

### Integration

- Full compliance with MCP specification v2025-11-25 — pagination, tool annotations, listChanged, structured output, outputSchema
- Atelier API compatibility with auto-negotiated versions (v1 through v8)
- HTTP client must handle IRIS session cookies (automatic re-send), CSRF tokens (extract and include in subsequent requests), and connection timeouts (configurable via IRIS_TIMEOUT env var, default 60 seconds, with specific error code on timeout)
- Tool responses must follow the MCP content format (TextContent with optional structuredContent)
- Error responses must use MCP's two-tier model: protocol errors (JSON-RPC) for structural issues, tool execution errors (`isError: true`) with actionable messages for IRIS-side failures

### Reliability

- Connection loss to IRIS must be detected within 2 seconds and reported with an error response containing error code, human-readable message, and recovery suggestion — not silently fail
- Bulk multi-file document operations (e.g., `iris_doc_load`) must not silently produce a misleading success result when a derived identifier (such as an inferred IRIS document/class name) could plausibly diverge from caller intent — where ground truth exists (e.g., a file's own declared class/routine name), the tool must validate against it and surface an explicit, actionable error at the point of divergence rather than deferring to a confusing downstream failure (Epic 35, Story 35.9)
- Tool operations that delegate to an asynchronous server-side job (e.g., `iris_execute_tests` over the Atelier work queue) must never report a still-running job as a terminal failure: expiry of the tool's own wait budget yields a distinct, non-error "running" result carrying the job's durable correlation handles, so the caller can re-attach rather than re-submit — a misleading failure is as harmful as a misleading success (Epic 36)
- An unreachable IRIS instance is a per-profile, per-call condition, never a process-level fatal: server startup must complete when any configured profile — including `default` — cannot be reached, a call against the unreachable profile must return the standard connection error with its recovery suggestion, and the profile must recover on a later call without a server restart. Invalid configuration (malformed policy, missing credentials, unwritable audit path) remains fail-fast at startup — a peer's availability and the operator's configuration are different failure classes (Epic 37)
- HTTP session expiration must be handled with automatic re-authentication
- Auto-bootstrap must be idempotent — safe to run multiple times without side effects
- Failed tool calls must not leave IRIS in an inconsistent state (e.g., partially created namespaces)
- The custom REST service must not leave the IRIS connection in a different namespace after tool execution, even when the tool encounters an error — the namespace must always be restored to the configured default

## Appendix A: Tool Namespace Scope Reference

The following table defines the namespace scope for every tool across all five servers. Tools marked **NS** accept an optional `namespace` parameter. Tools marked **SYS** always execute in %SYS. Tools marked **BOTH** accept an optional namespace for filtering. Tools marked **NONE** have no namespace context.

### iris-dev-mcp

| Tool | Scope | Namespace Parameter |
|------|-------|-------------------|
| `iris_doc_get` | NS | Yes — target namespace |
| `iris_doc_put` | NS | Yes — target namespace |
| `iris_doc_delete` | NS | Yes — target namespace |
| `iris_doc_list` | NS | Yes — target namespace |
| `iris_doc_compile` | NS | Yes — target namespace |
| `iris_doc_search` | NS | Yes — target namespace |
| `iris_doc_index` | NS | Yes — target namespace |
| `iris_doc_xml_export` | NS | Yes — target namespace |
| `iris_doc_convert` | NS | Yes — target namespace |
| `iris_macro_info` | NS | Yes — target namespace |
| `iris_sql_execute` | NS | Yes — target namespace |
| `iris_global_get` | NS | Yes — target namespace |
| `iris_global_set` | NS | Yes — target namespace |
| `iris_global_kill` | NS | Yes — target namespace |
| `iris_global_list` | NS | Yes — target namespace |
| `iris_execute_command` | NS | Yes — target namespace |
| `iris_execute_classmethod` | NS | Yes — target namespace |
| `iris_execute_tests` | NS | Yes — target namespace |
| `iris_server_info` | NONE | No |
| `iris_server_namespace` | NS | Yes — target namespace |

### iris-admin-mcp

| Tool | Scope | Namespace Parameter |
|------|-------|-------------------|
| `iris_namespace_manage` | SYS | No — always %SYS (target namespace is a data parameter) |
| `iris_namespace_list` | NONE | No |
| `iris_database_manage` | SYS | No — always %SYS |
| `iris_database_list` | SYS | No — always %SYS |
| `iris_mapping_manage` | SYS | No — always %SYS (target namespace is a data parameter) |
| `iris_mapping_list` | SYS | No — always %SYS (target namespace is a data parameter) |
| `iris_user_manage` | SYS | No — always %SYS |
| `iris_user_get` | SYS | No — always %SYS |
| `iris_user_roles` | SYS | No — always %SYS |
| `iris_user_password` | SYS | No — always %SYS |
| `iris_role_manage` | SYS | No — always %SYS |
| `iris_role_list` | SYS | No — always %SYS |
| `iris_resource_manage` | SYS | No — always %SYS |
| `iris_resource_list` | SYS | No — always %SYS |
| `iris_permission_check` | SYS | No — always %SYS |
| `iris_webapp_manage` | SYS | No — always %SYS |
| `iris_webapp_get` | SYS | No — always %SYS |
| `iris_webapp_list` | BOTH | Optional — filter by namespace |
| `iris_ssl_manage` | SYS | No — always %SYS |
| `iris_ssl_list` | SYS | No — always %SYS |
| `iris_oauth_manage` | SYS | No — always %SYS |
| `iris_oauth_list` | SYS | No — always %SYS |

### iris-interop-mcp

| Tool | Scope | Namespace Parameter |
|------|-------|-------------------|
| `iris_production_manage` | NS | Yes — target namespace |
| `iris_production_control` | NS | Yes — target namespace |
| `iris_production_status` | NS | Yes — target namespace |
| `iris_production_summary` | NONE | No — queries all namespaces |
| `iris_production_item` | NS | Yes — target namespace |
| `iris_production_autostart` | NS | Yes — target namespace |
| `iris_production_logs` | NS | Yes — target namespace |
| `iris_production_queues` | NS | Yes — target namespace |
| `iris_production_messages` | NS | Yes — target namespace |
| `iris_production_adapters` | NS | Yes — target namespace |
| `iris_credential_manage` | NS | Yes — target namespace |
| `iris_credential_list` | NS | Yes — target namespace |
| `iris_lookup_manage` | NS | Yes — target namespace |
| `iris_lookup_transfer` | NS | Yes — target namespace |
| `iris_rule_list` | NS | Yes — target namespace |
| `iris_rule_get` | NS | Yes — target namespace |
| `iris_transform_list` | NS | Yes — target namespace |
| `iris_transform_test` | NS | Yes — target namespace |
| `iris_interop_rest` | NS | Yes — target namespace |

### iris-ops-mcp

| Tool | Scope | Namespace Parameter |
|------|-------|-------------------|
| `iris_metrics_system` | NONE | No |
| `iris_metrics_alerts` | NONE | No |
| `iris_metrics_interop` | NONE | No |
| `iris_jobs_list` | NONE | No |
| `iris_locks_list` | NONE | No |
| `iris_journal_info` | SYS | No — always %SYS |
| `iris_mirror_status` | SYS | No — always %SYS |
| `iris_audit_events` | SYS | No — always %SYS |
| `iris_database_check` | SYS | No — always %SYS |
| `iris_license_info` | NONE | No |
| `iris_ecp_status` | SYS | No — always %SYS |
| `iris_task_manage` | SYS | No — always %SYS |
| `iris_task_list` | SYS | No — always %SYS |
| `iris_task_run` | SYS | No — always %SYS |
| `iris_task_history` | SYS | No — always %SYS |
| `iris_config_manage` | SYS | No — always %SYS |

### iris-data-mcp

| Tool | Scope | Namespace Parameter |
|------|-------|-------------------|
| `iris_docdb_manage` | NS | Yes — target namespace |
| `iris_docdb_document` | NS | Yes — target namespace |
| `iris_docdb_find` | NS | Yes — target namespace |
| `iris_docdb_property` | NS | Yes — target namespace |
| `iris_analytics_mdx` | NS | Yes — target namespace |
| `iris_analytics_cubes` | NS | Yes — target namespace |
| `iris_debug_session` | NS | Yes — target namespace |
| `iris_debug_terminal` | NS | Yes — target namespace |
| `iris_rest_manage` | NS | Yes — target namespace |

### Scope Summary

| Scope | Count | Description |
|-------|-------|-------------|
| NS | 52 | Namespace-specific — accepts `namespace` parameter |
| SYS | 25 | System-wide — always executes in %SYS |
| BOTH | 1 | Dual scope — optional namespace filter |
| NONE | 8 | No namespace context |
| **Total** | **86** | |
