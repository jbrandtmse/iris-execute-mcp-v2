---
stepsCompleted:
  - step-01-validate-prerequisites
  - step-02-design-epics
  - step-03-create-stories
  - step-04-final-validation
inputDocuments:
  - prd.md
  - architecture.md
---

# iris-execute-mcp-v2 - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for iris-execute-mcp-v2, decomposing the requirements from the PRD and Architecture into implementable stories.

## Requirements Inventory

### Functional Requirements

FR1: MCP client can connect to any IRIS MCP server using IRIS web port URL, username, and password
FR2: Server can auto-negotiate the Atelier API version supported by the connected IRIS instance
FR3: Server can maintain a persistent HTTP session with cookie-based authentication to IRIS
FR4: Server can report its available tools via `tools/list` with cursor-based pagination
FR5: Server can declare tool annotations (readOnlyHint, destructiveHint, idempotentHint, openWorldHint) for each tool
FR6: Server can emit `notifications/tools/list_changed` when its tool set changes
FR7: Server can operate via stdio or Streamable HTTP transport
FR7b: Developer can specify an optional `namespace` parameter on any namespace-scoped tool to override the configured default
FR7c: Developer can execute namespace-scoped tools in any accessible namespace without affecting the namespace context of other concurrent tool calls
FR8: Server can detect whether the IRIS-side custom REST service is installed
FR9: Server can deploy ObjectScript classes to IRIS via the Atelier API when the REST service is missing
FR10: Server can compile deployed ObjectScript classes via the Atelier API
FR11: Server can execute the configuration class method to register the `/api/executemcp` web application
FR12: Server can detect insufficient privileges during bootstrap and report which steps succeeded and which failed
FR13: Server can provide explicit manual instructions (Terminal commands, SMP navigation) for completing failed bootstrap steps
FR14: Server can suggest IPM installation as an alternative when bootstrap partially fails
FR15: Server can skip completed bootstrap steps on subsequent connections
FR16: Developer can retrieve the content of any ObjectScript class, routine, CSP page, or include file
FR17: Developer can create or update documents by pushing content to IRIS
FR18: Developer can delete one or more documents
FR19: Developer can list documents in a namespace filtered by category (CLS, RTN, CSP, OTH) and type
FR20: Developer can check document existence and retrieve modification timestamps
FR21: Developer can retrieve documents modified since a given timestamp
FR22: Developer can compile one or more documents with configurable compilation flags
FR23: Developer can queue asynchronous compilation and poll for completion status
FR24: Developer can receive detailed compilation errors with source locations
FR25: Developer can get class structure including methods, properties, parameters, and superclasses
FR26: Developer can perform full-text search across documents with regex, wildcard, and case-sensitivity options
FR27: Developer can retrieve macro definitions, source locations, and expansion
FR28: Developer can convert documents between UDL and XML formats
FR29: Developer can export documents to legacy XML format
FR30: Developer can import documents from XML files
FR31: Developer can list documents contained in XML files before importing
FR32: Developer can execute SQL queries with parameterized inputs and configurable row limits
FR33: Developer can retrieve global values with complex subscript support
FR34: Developer can set global values with automatic verification
FR35: Developer can kill global nodes or subtrees
FR36: Developer can list globals in a namespace with optional filtering
FR37: Developer can execute ObjectScript commands with captured I/O output
FR38: Developer can call class methods with positional parameters and output parameter support
FR39: Developer can run unit tests at package, class, or individual method level with structured results
FR40: Administrator can create, modify, or delete namespaces with code and data database bindings
FR41: Administrator can list all namespaces with their database associations
FR42: Administrator can create, modify, or delete databases with full configuration options
FR43: Administrator can list databases with size, free space, and mount status
FR44: Administrator can create or delete global, routine, and package mappings between namespaces
FR45: Administrator can list all mappings for a given namespace
FR46: Administrator can create, modify, or delete user accounts with roles, password, and properties
FR47: Administrator can retrieve user properties or list all users
FR48: Administrator can add or remove roles from users
FR49: Administrator can change or validate user passwords against policy
FR50: Administrator can create, modify, or delete security roles with resource grants
FR51: Administrator can list all roles
FR52: Administrator can create, modify, or delete security resources
FR53: Administrator can list all resources
FR54: Administrator can check whether a user or role has specific permissions on a resource
FR55: Administrator can create, modify, or delete CSP/REST web applications with full configuration
FR56: Administrator can retrieve web application properties
FR57: Administrator can list all web applications, optionally filtered by namespace
FR58: Administrator can create, modify, or delete SSL/TLS configurations
FR59: Administrator can list all SSL/TLS configurations with their details
FR60: Administrator can create OAuth2 server definitions and register client applications
FR61: Administrator can perform OpenID Connect discovery from an issuer URL
FR62: Administrator can list OAuth2 configurations and retrieve client details
FR63: Integration engineer can create or delete Interoperability productions
FR64: Integration engineer can start, stop, restart, update, or recover productions
FR65: Integration engineer can get production status with optional item-level detail
FR66: Integration engineer can get production summary across all namespaces
FR67: Integration engineer can enable or disable individual config items
FR68: Integration engineer can get or set config item host and adapter settings
FR69: Integration engineer can configure production auto-start
FR70: Integration engineer can query production event logs filtered by type, item, and count
FR71: Integration engineer can view queue status for all production items
FR72: Integration engineer can trace message flow by session or header ID
FR73: Integration engineer can list available adapter types by category
FR74: Integration engineer can create, update, or delete Ensemble credentials
FR75: Integration engineer can list stored credentials
FR76: Integration engineer can get, set, or delete lookup table entries
FR77: Integration engineer can import or export lookup tables in XML format
FR78: Integration engineer can list business rule classes and get rule definitions
FR79: Integration engineer can list data transformation classes and test transforms with sample input
FR80: Integration engineer can create REST applications from OpenAPI specs, delete them, or retrieve their specs
FR81: Operations engineer can retrieve Prometheus-format system metrics
FR82: Operations engineer can retrieve system alerts
FR83: Operations engineer can retrieve interoperability volume and interface metrics
FR84: Operations engineer can list running IRIS jobs and processes
FR85: Operations engineer can list system locks
FR86: Operations engineer can view journal file information and list journal files
FR87: Operations engineer can check mirror configuration, membership, and status
FR88: Operations engineer can query audit log events
FR89: Operations engineer can check database integrity status
FR90: Operations engineer can view license usage and details
FR91: Operations engineer can check ECP client/server connection status
FR92: Operations engineer can create, modify, or delete scheduled tasks
FR93: Operations engineer can list all scheduled tasks with their schedules
FR94: Operations engineer can execute a task immediately
FR95: Operations engineer can view task execution history
FR96: Operations engineer can retrieve or modify system configuration parameters
FR97: Operations engineer can retrieve or modify startup configuration
FR98: Operations engineer can view NLS/locale configuration
FR99: Operations engineer can export system configuration
FR100: Data engineer can create or drop document databases
FR101: Data engineer can insert, retrieve, update, or delete documents by ID
FR102: Data engineer can query documents with filter criteria
FR103: Data engineer can create or drop document properties and indexes
FR104: Analyst can execute MDX queries on DeepSee cubes
FR105: Analyst can list available cubes or trigger cube build/synchronization
FR106: (Deferred post-MVP) Developer can create and manage XDebug sessions
FR107: (Deferred post-MVP) Developer can open interactive terminal sessions via WebSocket

### NonFunctional Requirements

NFR1: Read-only tools (*.list, *.get, *.status, *.info) must respond within 2 seconds under normal IRIS load
NFR2: Compilation tools must return within 30 seconds for single classes, 120 seconds for full packages
NFR3: SQL execution must return first results within 5 seconds (with configurable row limits)
NFR4: Auto-bootstrap (full flow: detect, deploy, compile, configure) must complete within 60 seconds
NFR5: Tool listing (tools/list) must respond within 500ms regardless of tool count
NFR6: Credentials (IRIS username/password) must never be logged, included in error messages, or exposed in tool responses
NFR7: All HTTP communication to IRIS must support HTTPS (TLS) when configured
NFR8: The MCP server must not escalate privileges beyond what the connected IRIS user has
NFR9: Tool annotations must accurately reflect destructive potential (destructiveHint: true for all modify/delete tools)
NFR10: The custom REST service must validate all inputs at the REST boundary before passing to IRIS system classes
NFR11: The custom REST service must not expose internal IRIS error details (stack traces, global references) to external callers
NFR12: Full compliance with MCP specification v2025-11-25 (pagination, tool annotations, listChanged, structured output, outputSchema)
NFR13: Atelier API compatibility with auto-negotiated versions (v1 through v8)
NFR14: HTTP client must handle IRIS session cookies, CSRF tokens, and connection timeouts (configurable via IRIS_TIMEOUT env var, default 60s)
NFR15: Tool responses must follow MCP content format (TextContent with optional structuredContent)
NFR16: Error responses must use MCP two-tier model: protocol errors (JSON-RPC) for structural issues, tool execution errors (isError: true) for IRIS-side failures
NFR17: Connection loss to IRIS must be detected within 2 seconds and reported with actionable error response
NFR18: HTTP session expiration must be handled with automatic re-authentication
NFR19: Auto-bootstrap must be idempotent — safe to run multiple times without side effects
NFR20: Failed tool calls must not leave IRIS in an inconsistent state
NFR21: The custom REST service must not leave the IRIS connection in a different namespace after tool execution, even on error

### Additional Requirements

- Starter Template: Turborepo + pnpm workspaces (npx create-turbo@latest) — impacts Epic 1, Story 1
- Synchronized semver versioning via Changesets across all 7 npm packages
- Atelier API version negotiation algorithm to be resolved during Epic 1 (reference: vscode-objectscript)
- Streamable HTTP transport server configuration to be resolved during Epic 1
- Dual-boundary input validation: TypeScript (Zod) + ObjectScript REST handlers
- Structured logging to stderr with [ERROR], [WARN], [INFO], [DEBUG] prefixes — stdout reserved for MCP protocol
- ObjectScript REST service extends %Atelier.REST for unified three-part response envelope ({status, console, result})
- Read-only boundary enforcement: sources/ and irislib/ directories are never modified
- Build and test orchestration via Turborepo tasks against local IRIS development instance
- CI/CD pipeline (GitHub Actions) and npm publish automation deferred to post-MVP
- IPM module.xml for alternative IRIS-side installation

### UX Design Requirements

N/A — No UI component. This is a suite of MCP server packages (CLI/protocol layer).

### FR Coverage Map

FR1: Epic 1 — MCP client connection via web port
FR2: Epic 1 — Atelier API version auto-negotiation
FR3: Epic 1 — Persistent HTTP session with cookies
FR4: Epic 1 — tools/list with cursor-based pagination
FR5: Epic 1 — Tool annotations declaration
FR6: Epic 1 — tools/list_changed notifications
FR7: Epic 1 — stdio and Streamable HTTP transport
FR7b: Epic 1 — Optional namespace parameter on NS-scoped tools
FR7c: Epic 1 — Namespace isolation between concurrent calls
FR8: Epic 3 — Detect missing custom REST service
FR9: Epic 3 — Deploy ObjectScript classes via Atelier API
FR10: Epic 3 — Compile deployed classes via Atelier API
FR11: Epic 3 — Execute config class method for web app registration
FR12: Epic 3 — Detect insufficient privileges during bootstrap
FR13: Epic 3 — Provide manual fallback instructions
FR14: Epic 3 — Suggest IPM installation alternative
FR15: Epic 3 — Skip completed bootstrap steps on reconnect
FR16: Epic 2 — Retrieve document content
FR17: Epic 2 — Create or update documents
FR18: Epic 2 — Delete documents
FR19: Epic 2 — List documents filtered by category/type
FR20: Epic 2 — Check document existence and timestamps (via iris_doc_get metadata mode)
FR21: Epic 2 — Retrieve documents modified since timestamp (via iris_doc_list modifiedSince filter)
FR22: Epic 2 — Compile documents with configurable flags
FR23: Epic 2 — Queue async compilation and poll status
FR24: Epic 2 — Detailed compilation errors with source locations
FR25: Epic 2 — Class structure (methods, properties, parameters)
FR26: Epic 2 — Full-text search across documents
FR27: Epic 2 — Macro definitions and expansion
FR28: Epic 2 — Convert documents between UDL and XML
FR29: Epic 2 — Export documents to XML format (via iris_doc_xml_export action "export")
FR30: Epic 2 — Import documents from XML (via iris_doc_xml_export action "import")
FR31: Epic 2 — List XML file contents before import (via iris_doc_xml_export action "list")
FR32: Epic 2 — Execute SQL queries with parameters
FR33: Epic 3 — Retrieve global values
FR34: Epic 3 — Set global values with verification
FR35: Epic 3 — Kill global nodes or subtrees
FR36: Epic 3 — List globals with filtering
FR37: Epic 3 — Execute ObjectScript commands
FR38: Epic 3 — Call class methods with parameters
FR39: Epic 3 — Run unit tests with structured results
FR40: Epic 4 — Namespace create/modify/delete
FR41: Epic 4 — List namespaces with database associations
FR42: Epic 4 — Database create/modify/delete
FR43: Epic 4 — List databases with size/status
FR44: Epic 4 — Global/routine/package mappings
FR45: Epic 4 — List mappings for namespace
FR46: Epic 4 — User account create/modify/delete
FR47: Epic 4 — Retrieve user properties or list users
FR48: Epic 4 — Add/remove roles from users
FR49: Epic 4 — Change/validate passwords
FR50: Epic 4 — Security role create/modify/delete
FR51: Epic 4 — List all roles
FR52: Epic 4 — Security resource create/modify/delete
FR53: Epic 4 — List all resources
FR54: Epic 4 — Check permissions on resources
FR55: Epic 4 — Web application create/modify/delete
FR56: Epic 4 — Retrieve web app properties
FR57: Epic 4 — List web apps with namespace filter
FR58: Epic 4 — SSL/TLS config create/modify/delete
FR59: Epic 4 — List SSL/TLS configurations
FR60: Epic 4 — OAuth2 server/client setup
FR61: Epic 4 — OpenID Connect discovery
FR62: Epic 4 — List OAuth2 configurations
FR63: Epic 5 — Create/delete productions
FR64: Epic 5 — Start/stop/restart/update/recover productions
FR65: Epic 5 — Production status with item detail
FR66: Epic 5 — Production summary across namespaces
FR67: Epic 5 — Enable/disable config items
FR68: Epic 5 — Get/set config item settings
FR69: Epic 5 — Configure production auto-start
FR70: Epic 5 — Query production event logs
FR71: Epic 5 — View queue status
FR72: Epic 5 — Trace message flow
FR73: Epic 5 — List adapter types
FR74: Epic 5 — Credential create/update/delete
FR75: Epic 5 — List credentials
FR76: Epic 5 — Lookup table get/set/delete
FR77: Epic 5 — Import/export lookup tables
FR78: Epic 5 — List business rules and definitions
FR79: Epic 5 — List transforms and test with sample input
FR80: Epic 5 — REST API from OpenAPI specs
FR81: Epic 6 — Prometheus-format system metrics
FR82: Epic 6 — System alerts
FR83: Epic 6 — Interoperability metrics
FR84: Epic 6 — List running jobs/processes
FR85: Epic 6 — List system locks
FR86: Epic 6 — Journal file info
FR87: Epic 6 — Mirror status
FR88: Epic 6 — Audit log events
FR89: Epic 6 — Database integrity status
FR90: Epic 6 — License usage/details
FR91: Epic 6 — ECP connection status
FR92: Epic 6 — Task create/modify/delete
FR93: Epic 6 — List scheduled tasks
FR94: Epic 6 — Execute task immediately
FR95: Epic 6 — Task execution history
FR96: Epic 6 — System configuration parameters
FR97: Epic 6 — Startup configuration
FR98: Epic 6 — NLS/locale configuration
FR99: Epic 6 — Export system configuration
FR100: Epic 7 — DocDB create/drop
FR101: Epic 7 — Document insert/retrieve/update/delete
FR102: Epic 7 — Query documents with filters
FR103: Epic 7 — Document properties and indexes
FR104: Epic 7 — MDX queries on DeepSee cubes
FR105: Epic 7 — Cube list/build/sync
FR106: Deferred — XDebug sessions (post-MVP)
FR107: Deferred — Terminal WebSocket (post-MVP)

## Epic List

### Epic 1: Shared Infrastructure & Developer Connection
A developer can install an MCP server package, connect to their IRIS instance, and establish a persistent authenticated session. The shared foundation (HTTP client, auth, config, MCP server base, Atelier version negotiation) is complete and reusable by all subsequent server packages.
**FRs covered:** FR1, FR2, FR3, FR4, FR5, FR6, FR7, FR7b, FR7c
**NFRs addressed:** NFR5, NFR6, NFR7, NFR8, NFR12, NFR13, NFR14, NFR15, NFR16, NFR17, NFR18

### Epic 2: IRIS Development Tools — Atelier API (iris-dev-mcp)
A developer can manage ObjectScript documents (read, write, delete, list), compile code with error feedback, search across codebases, work with macros, execute SQL queries, and get server/namespace info — all through their AI assistant. Covers the Atelier API-based tools.
**FRs covered:** FR16, FR17, FR18, FR19, FR20, FR21, FR22, FR23, FR24, FR25, FR26, FR27, FR28, FR29, FR30, FR31, FR32
**NFRs addressed:** NFR1, NFR2, NFR3

### Epic 3: Custom REST Service, Auto-Bootstrap & Execution Tools
The IRIS-side REST service is deployed (automatically or manually), enabling global operations, ObjectScript command execution, class method calls, and unit test execution. Developers get the remaining iris-dev-mcp tools that require the custom REST backend. The auto-bootstrap flow handles installation transparently.
**FRs covered:** FR8, FR9, FR10, FR11, FR12, FR13, FR14, FR15, FR33, FR34, FR35, FR36, FR37, FR38, FR39
**NFRs addressed:** NFR4, NFR10, NFR11, NFR19, NFR20, NFR21

### Epic 4: IRIS Administration (iris-admin-mcp)
An administrator can provision complete IRIS environments — namespaces, databases, users, roles, resources, web applications, SSL configs, and OAuth2 — entirely through AI-directed MCP tool calls, without opening the Management Portal.
**FRs covered:** FR40, FR41, FR42, FR43, FR44, FR45, FR46, FR47, FR48, FR49, FR50, FR51, FR52, FR53, FR54, FR55, FR56, FR57, FR58, FR59, FR60, FR61, FR62
**NFRs addressed:** NFR9, NFR10, NFR11

### Epic 5: Interoperability Management (iris-interop-mcp)
An integration engineer can create, control, monitor, and debug Interoperability productions — including credentials, lookup tables, rules, transforms, and REST API management — through MCP tools.
**FRs covered:** FR63, FR64, FR65, FR66, FR67, FR68, FR69, FR70, FR71, FR72, FR73, FR74, FR75, FR76, FR77, FR78, FR79, FR80
**NFRs addressed:** NFR1, NFR9, NFR10, NFR11

### Epic 6: Operations & Monitoring (iris-ops-mcp)
An operations engineer can monitor system health, manage scheduled tasks, inspect jobs/locks/journals/mirrors, query audit logs, check license and ECP status, and manage system configuration — all through AI-driven MCP tools.
**FRs covered:** FR81, FR82, FR83, FR84, FR85, FR86, FR87, FR88, FR89, FR90, FR91, FR92, FR93, FR94, FR95, FR96, FR97, FR98, FR99
**NFRs addressed:** NFR1, NFR9, NFR10, NFR11

### Epic 7: Data & Analytics (iris-data-mcp)
A data engineer or analyst can create and query document databases, manage documents and indexes, execute MDX queries on DeepSee cubes, and manage REST APIs — through MCP tools.
**FRs covered:** FR100, FR101, FR102, FR103, FR104, FR105
**Deferred:** FR106, FR107 (XDebug/terminal — post-MVP)
**NFRs addressed:** NFR1, NFR9, NFR10, NFR11

### Epic 8: Documentation & Release Preparation
Users can find comprehensive documentation — suite-level README, per-package tool references, v1-to-v2 migration guide, and MCP client config examples — enabling self-service installation and adoption.
**FRs covered:** Documentation requirements (non-numbered)
**NFRs addressed:** N/A

### Epic 9: Tool Name Flattening for Anthropic API / Claude Desktop Compatibility
A beta-testing defect in Claude Desktop revealed that dotted tool names (`iris.doc.get`) are rejected by the Anthropic Messages API regex `^[a-zA-Z0-9_-]+$`. All 85 tool names are flattened to `iris_<domain>_<verb>`, package READMEs are updated, a regression-guard test is added, and a CHANGELOG entry documents the pre-release breaking change. Unblocks first npm publish. Living planning artifacts (architecture.md, prd.md, epics.md) were updated by the analyst as part of the Sprint Change Proposal on 2026-04-09 and are out of scope for the dev stories.
**FRs covered:** None (cross-cutting cleanup for release compatibility)
**NFRs addressed:** NFR1 (MCP client compatibility)

## Epic 1: Shared Infrastructure & Developer Connection

A developer can install an MCP server package, connect to their IRIS instance, and establish a persistent authenticated session. The shared foundation is complete and reusable by all subsequent server packages.

### Story 1.1: Monorepo Scaffold & Package Structure

As a developer,
I want a properly structured TypeScript monorepo with all package directories and build tooling configured,
So that I have a solid foundation to build all five MCP server packages on.

**Acceptance Criteria:**

**Given** a fresh clone of the repository
**When** I run `npx create-turbo@latest` and restructure into the defined package layout
**Then** the monorepo contains packages/ directory with shared/, iris-dev-mcp/, iris-admin-mcp/, iris-interop-mcp/, iris-ops-mcp/, iris-data-mcp/, and iris-mcp-all/ subdirectories
**And** a root turbo.json defines build, test, lint, and type-check task pipelines with shared as a dependency of all server packages
**And** pnpm-workspace.yaml includes `packages/*`
**And** tsconfig.base.json targets ES2022 with module Node16, moduleResolution Node16, and strict mode enabled
**And** each package has its own tsconfig.json extending the base
**And** ESLint is configured with TypeScript rules at the root
**And** Prettier is configured at the root
**And** Vitest is configured as the test framework
**And** Changesets is configured for synchronized versioning across all packages
**And** .env.example documents IRIS_HOST, IRIS_PORT, IRIS_USERNAME, IRIS_PASSWORD, IRIS_NAMESPACE, IRIS_HTTPS
**And** .gitignore covers node_modules, dist, .env, and build artifacts
**And** `pnpm install` succeeds and `turbo build` runs without errors (even if packages are empty skeletons)

### Story 1.2: HTTP Client, Configuration & Authentication

As a developer,
I want a shared HTTP client that connects to IRIS via the web port with automatic authentication and session management,
So that all MCP server packages can communicate with IRIS reliably without duplicating connection logic.

**Acceptance Criteria:**

**Given** valid IRIS connection parameters in environment variables (IRIS_HOST, IRIS_PORT, IRIS_USERNAME, IRIS_PASSWORD)
**When** IrisHttpClient is instantiated with IrisConnectionConfig loaded from environment variables
**Then** the client sends an initial request with Basic Auth headers to establish a session
**And** the client extracts and stores the IRIS session cookie from the response
**And** subsequent requests include the session cookie instead of re-sending credentials
**And** the client extracts CSRF tokens from response headers and includes them in all POST/PUT/DELETE requests

**Given** a session cookie that has expired (IRIS returns 401)
**When** the client receives a 401 response
**Then** the client automatically retries the request with Basic Auth to re-establish the session
**And** the new session cookie is stored for subsequent requests

**Given** IRIS_HTTPS is set to true
**When** the client makes requests
**Then** all requests use HTTPS protocol

**Given** a request that exceeds the configured timeout (default 30s)
**When** the timeout is reached
**Then** the client throws an IrisConnectionError with a descriptive message

**Given** any error during IRIS communication
**When** the error is logged
**Then** credentials, session cookies, and full request bodies are never included in log output (NFR6)
**And** logging uses console.error() with structured prefixes ([ERROR], [WARN], [INFO], [DEBUG])

**Given** a connection failure (network error, DNS failure)
**When** the client detects the failure
**Then** the client throws an IrisConnectionError with error code, human-readable message, and recovery suggestion

**And** the error class hierarchy is implemented: IrisConnectionError (connection issues), IrisApiError (IRIS 4xx/5xx), McpProtocolError (unknown tool, malformed args)

### Story 1.3: Connection Health & Atelier Version Negotiation

As a developer,
I want the MCP server to verify IRIS connectivity and auto-detect the best Atelier API version at startup,
So that I get immediate feedback on connection problems and optimal API compatibility.

**Acceptance Criteria:**

**Given** a valid IRIS connection
**When** the server starts up
**Then** a health check is performed via `HEAD /api/atelier/` to confirm IRIS is reachable
**And** the server calls `GET /api/atelier/` to retrieve version information
**And** the highest supported Atelier API version (up to v8) is detected and stored for use in all subsequent Atelier API calls
**And** the recommended minimum version is v7

**Given** the IRIS instance supports only an older Atelier API version (e.g., v4)
**When** a tool requires features from a newer version
**Then** the tool returns a clear error message specifying the minimum version needed

**Given** an established connection that is lost
**When** the connection is interrupted
**Then** the loss is detected within 2 seconds (NFR17)
**And** an IrisConnectionError is raised with an actionable error response containing error code, message, and recovery suggestion

**Given** a server startup against an unreachable IRIS instance
**When** the health check fails
**Then** a clear error message is displayed indicating the connection cannot be established
**And** the error includes the configured host, port, and a suggestion to verify the web port is accessible

### Story 1.4: MCP Server Base & Tool Registration Framework

As a developer,
I want a reusable MCP server base class that handles tool registration, validation, pagination, and transport,
So that each server package can focus on tool-specific logic without reimplementing MCP protocol concerns.

**Acceptance Criteria:**

**Given** a server package with an array of ToolDefinition objects
**When** the server is initialized
**Then** all tools are registered with the MCP SDK using their name, title, description, inputSchema (Zod), outputSchema, and annotations

**Given** a client calls `tools/list`
**When** the tool list is requested
**Then** all registered tools are returned with cursor-based pagination (default 50 per page) (FR4)
**And** the response completes within 500ms (NFR5)
**And** each tool includes readOnlyHint, destructiveHint, idempotentHint, and openWorldHint annotations (FR5)

**Given** the tool set changes at runtime (e.g., bootstrap completes and enables previously unavailable tools)
**When** tools are added or removed
**Then** a `notifications/tools/list_changed` notification is emitted (FR6)
**And** note: this is primarily for MCP spec compliance and the bootstrap scenario where tools become available after REST service deployment; static tool registrations do not trigger this

**Given** a tool call with a `namespace` parameter on a namespace-scoped (NS) tool
**When** the handler is invoked
**Then** `ctx.resolveNamespace()` returns the provided namespace, overriding the configured default (FR7b)
**And** the namespace context does not affect other concurrent tool calls (FR7c)

**Given** a tool call on a SYS-scoped tool
**When** the handler is invoked
**Then** the tool always executes in %SYS regardless of any namespace parameter

**Given** a tool call with invalid arguments (wrong types, missing required fields)
**When** Zod validation fails
**Then** a JSON-RPC error (-32602) is returned with a description of the validation failure (NFR16)

**Given** a server configured for stdio transport
**When** the server starts
**Then** it communicates via stdin/stdout using JSON-RPC (FR7)

**Given** a server configured for Streamable HTTP transport
**When** the server starts
**Then** it listens on the configured port and accepts HTTP connections (FR7)

**And** MCP specification v2025-11-25 compliance is maintained for pagination, annotations, listChanged, structured output, and outputSchema (NFR12)
**And** tool responses include both `content` (TextContent) and `structuredContent` when returning data (NFR15)
**And** the @iris-mcp/shared package exports a defined public API via src/index.ts barrel: IrisHttpClient, IrisConnectionConfig, McpServerBase, ToolDefinition, ToolContext, ToolResult, ToolAnnotations, IrisConnectionError, IrisApiError, McpProtocolError, and config/logger utilities

### Story 1.5: Shared Package Integration Tests

As a developer,
I want integration tests that verify the shared infrastructure works against my local IRIS instance,
So that I have confidence the HTTP client, auth, health check, and version negotiation work correctly before building tools.

**Acceptance Criteria:**

**Given** a local IRIS development instance accessible via the web port
**When** the integration test suite runs
**Then** IrisHttpClient successfully authenticates with Basic Auth and receives a session cookie
**And** subsequent requests use the cookie-based session
**And** the health check via `HEAD /api/atelier/` succeeds
**And** Atelier API version negotiation via `GET /api/atelier/` returns a valid version number
**And** CSRF token extraction works correctly for mutating requests

**Given** invalid credentials
**When** the client attempts to authenticate
**Then** an IrisApiError is thrown with an actionable message about invalid credentials

**Given** an incorrect IRIS host or port
**When** the client attempts to connect
**Then** an IrisConnectionError is thrown within 2 seconds

**And** all tests use the Vitest framework
**And** integration test files are named `*.integration.test.ts` to distinguish from unit tests

## Epic 2: IRIS Development Tools — Atelier API (iris-dev-mcp)

A developer can manage ObjectScript documents, compile code with error feedback, search across codebases, work with macros, execute SQL queries, and get server/namespace info — all through their AI assistant via Atelier API-based tools.

### Story 2.0: Epic 1 Deferred Cleanup

*Runtime story created during the epic cycle, not planned in this document; its record is `_bmad-output/implementation-artifacts/2-0-epic-1-deferred-cleanup.md`. Heading added 2026-10-14 so `sprint_plan.py generate` keeps the tracker key `2-0-epic-1-deferred-cleanup` (sprint-change-proposal-2026-10-14-competitive-skills-distribution.md, section 4.2).*

### Story 2.1: iris-dev-mcp Package Setup & Server Entry Point

As a developer,
I want the iris-dev-mcp package initialized with its entry point and connected to the shared infrastructure,
So that I can start registering and using development tools.

**Acceptance Criteria:**

**Given** the @iris-mcp/shared package from Epic 1
**When** the iris-dev-mcp package is created
**Then** packages/iris-dev-mcp/ contains package.json with name @iris-mcp/dev and dependency on @iris-mcp/shared
**And** src/index.ts creates an McpServerBase instance and connects the configured transport (stdio or HTTP)
**And** src/tools/index.ts exports an empty ToolDefinition array (ready for tools to be added)
**And** tsconfig.json extends the base config with project reference to shared
**And** the server starts successfully with `node dist/index.js` and responds to `tools/list` with an empty tool list
**And** `turbo build` builds shared first, then iris-dev-mcp without errors

### Story 2.2: Document CRUD Tools

As a developer,
I want to read, create, update, delete, and list ObjectScript documents through my AI assistant,
So that I can manage source code on IRIS without leaving the AI conversation.

**Acceptance Criteria:**

**Given** a valid IRIS connection with an existing class document
**When** `iris_doc_get` is called with the document name (e.g., "MyApp.Service.cls")
**Then** the document content is returned in UDL format by default (FR16)
**And** an optional `format` parameter allows requesting XML format
**And** an optional `namespace` parameter overrides the default namespace

**Given** new or modified ObjectScript source code
**When** `iris_doc_put` is called with the document name and content
**Then** the document is created or updated on IRIS via the Atelier API (FR17)
**And** the response confirms the save was successful

**Given** one or more existing documents
**When** `iris_doc_delete` is called with the document name(s)
**Then** the specified documents are deleted from IRIS (FR18)
**And** the response confirms deletion

**Given** a namespace with ObjectScript documents
**When** `iris_doc_list` is called with optional category filter (CLS, RTN, CSP, OTH)
**Then** a filtered list of documents in the namespace is returned (FR19)
**And** results support pagination via the server base

**Given** a document that does not exist
**When** `iris_doc_get` is called
**Then** an MCP tool error is returned with `isError: true` and message: "Document '{name}' not found in namespace '{ns}'. Check the document name or try a different namespace."

**And** all four tools follow the ToolDefinition interface with appropriate annotations (readOnlyHint for get/list, destructiveHint for delete)
**And** unit tests with mocked HTTP responses verify parameter validation, response parsing, and error handling for each tool
**And** all tools respond within 2 seconds under normal IRIS load (NFR1)

### Story 2.3: Document Metadata & Modified Tracking

As a developer,
I want to check if a document exists and find documents that changed recently,
So that I can efficiently track modifications without downloading full document contents.

**Acceptance Criteria:**

**Given** an existing document name
**When** `iris_doc_get` is called with a metadata-only option (e.g., HEAD verb on the Atelier /doc/ endpoint)
**Then** the response includes the document's existence status and last modification timestamp without transferring content (FR20)

**Given** a timestamp
**When** `iris_doc_list` is called with a `modifiedSince` filter parameter
**Then** only documents modified since that timestamp are returned (FR21)
**And** an optional namespace parameter scopes the query

**Given** a document that does not exist
**When** `iris_doc_get` is called with metadata-only option
**Then** the response indicates the document does not exist without raising an error

**And** these capabilities are modes of existing tools (iris_doc_get and iris_doc_list), not separate tools — keeping iris-dev-mcp at exactly 20 tools per the PRD specification
**And** responses complete within 2 seconds (NFR1)

### Story 2.4: Compilation Tools

As a developer,
I want to compile ObjectScript documents with detailed error feedback,
So that I can fix compilation issues directly through my AI assistant without switching to the Management Portal.

**Acceptance Criteria:**

**Given** one or more valid document names
**When** `iris_doc_compile` is called with default flags
**Then** synchronous compilation is performed via the Atelier API (FR22)
**And** the response includes success/failure status and compilation time

**Given** compilation flags (e.g., "ck", "cku")
**When** `iris_doc_compile` is called with the flags parameter
**Then** the specified flags are passed to the Atelier compilation endpoint

**Given** a large package or multiple documents
**When** `iris_doc_compile` is called with an async option
**Then** asynchronous compilation is queued and the response includes a job ID for polling completion status (FR23)

**Given** source code with errors
**When** compilation fails
**Then** detailed compilation errors are returned including error message, source document, line number, and character position (FR24)
**And** the response uses isError: false (compilation completed, errors are in the result data)

**Given** a single class compilation
**When** the compilation runs
**Then** it completes within 30 seconds (NFR2)

**Given** a full package compilation
**When** the compilation runs
**Then** it completes within 120 seconds (NFR2)

**And** the tool is annotated as readOnlyHint: false, destructiveHint: false, idempotentHint: true
**And** unit tests with mocked HTTP responses verify compilation flag handling, async polling, and error parsing

### Story 2.5: Code Intelligence Tools

As a developer,
I want to inspect class structures, search across code, and look up macro definitions,
So that I can understand and navigate the IRIS codebase through my AI assistant.

**Acceptance Criteria:**

**Given** a class document name
**When** `iris_doc_index` is called
**Then** the class structure is returned including methods, properties, parameters, and superclasses (FR25)
**And** each member includes its type, signature, and relevant metadata

**Given** a search query (text or regex pattern)
**When** `iris_doc_search` is called with the pattern
**Then** matching documents and locations are returned (FR26)
**And** options for regex, wildcard, and case-sensitivity are supported
**And** an optional namespace parameter scopes the search

**Given** a macro name
**When** `iris_macro_info` is called
**Then** the macro definition, source location, and expanded value are returned (FR27)

**Given** a search with no results
**When** `iris_doc_search` returns empty
**Then** an empty result set is returned (not an error)

**And** all three tools are annotated as readOnlyHint: true
**And** responses complete within 2 seconds (NFR1)

### Story 2.6: Document Format & XML Tools

As a developer,
I want to convert documents between formats and import/export XML,
So that I can work with legacy XML-based workflows and convert between UDL and XML representations.

**Acceptance Criteria:**

**Given** a document in UDL format
**When** `iris_doc_convert` is called with target format XML
**Then** the document is converted and returned in XML format (FR28)

**Given** a document in XML format
**When** `iris_doc_convert` is called with target format UDL
**Then** the document is converted and returned in UDL format (FR28)

**Given** one or more document names
**When** `iris_doc_xml_export` is called with action "export"
**Then** the documents are exported to legacy XML format and the XML content is returned (FR29)

**Given** XML content containing ObjectScript documents
**When** `iris_doc_xml_export` is called with action "import"
**Then** the documents are imported into IRIS from the provided XML content (FR30)

**Given** XML content
**When** `iris_doc_xml_export` is called with action "list"
**Then** a list of documents contained in the XML is returned without importing them (FR31)

**And** FR29-FR31 are handled as action parameters on `iris_doc_xml_export` — no separate tools are created, keeping iris-dev-mcp at exactly 20 tools per the PRD specification
**And** iris_doc_xml_export with action "export"/"list" is annotated as readOnlyHint: true
**And** iris_doc_xml_export with action "import" is annotated as destructiveHint: true
**And** iris_doc_convert is annotated as readOnlyHint: true

### Story 2.7: SQL Execution & Server Info

As a developer,
I want to execute SQL queries and retrieve IRIS server information through MCP tools,
So that I can query data and understand my IRIS environment without leaving the AI conversation.

**Acceptance Criteria:**

**Given** a valid SQL query
**When** `iris_sql_execute` is called with the query string
**Then** the query is executed via the Atelier API and results are returned with column names and row data (FR32)
**And** parameterized inputs are supported to prevent SQL injection
**And** a configurable row limit parameter prevents unbounded result sets (default reasonable limit)

**Given** a SQL query
**When** execution begins
**Then** first results are returned within 5 seconds (NFR3)

**Given** an invalid SQL query
**When** `iris_sql_execute` is called
**Then** an MCP tool error is returned with the SQL error message

**Given** a connected IRIS instance
**When** `iris_server_info` is called
**Then** server information is returned including IRIS version, platform, and instance name
**And** the tool has scope NONE (no namespace context)

**Given** a namespace name
**When** `iris_server_namespace` is called
**Then** namespace details are returned including associated databases and enabled features
**And** the tool has scope NS (accepts namespace parameter)

**And** iris_sql_execute is annotated as readOnlyHint: false (can execute INSERT/UPDATE/DELETE)
**And** iris_server_info and iris_server_namespace are annotated as readOnlyHint: true

### Story 2.8: iris-dev-mcp Unit & Integration Tests

As a developer,
I want unit tests (mocked HTTP) and integration tests (real IRIS) for all Atelier API-based tools,
So that I can verify parameter validation, response parsing, and end-to-end behavior.

**Acceptance Criteria:**

**Given** a local IRIS development instance
**When** the integration test suite runs
**Then** iris_doc_get retrieves an existing class document successfully
**And** iris_doc_put creates a new test document and iris_doc_get confirms it exists
**And** iris_doc_delete removes the test document and iris_doc_head confirms it is gone
**And** iris_doc_list returns documents filtered by category (CLS)
**And** iris_doc_head returns metadata for an existing document
**And** iris_doc_modified returns documents modified in the last hour
**And** iris_doc_compile compiles a valid class successfully and returns compilation errors for an invalid class
**And** iris_doc_index returns class structure for a known class
**And** iris_doc_search finds a known string in a document
**And** iris_macro_info returns definition for a known macro
**And** iris_doc_convert converts between UDL and XML
**And** iris_doc_xml_export exports a document to XML
**And** iris_sql_execute runs a SELECT query and returns results
**And** iris_server_info returns valid server information
**And** iris_server_namespace returns details for the configured namespace

**And** unit tests (`__tests__/*.test.ts`) with mocked HTTP responses verify parameter validation, response parsing, and error handling for every tool
**And** each integration test cleans up any test documents it creates
**And** integration tests are in `__tests__/*.integration.test.ts` files
**And** all tests use the Vitest framework

## Epic 3: Custom REST Service, Auto-Bootstrap & Execution Tools

The IRIS-side REST service is deployed (automatically or manually), enabling global operations, ObjectScript command execution, class method calls, and unit test execution. The auto-bootstrap flow handles installation transparently.

### Story 3.0: Epic 2 Deferred Cleanup

*Runtime story created during the epic cycle, not planned in this document; its record is `_bmad-output/implementation-artifacts/3-0-epic-2-deferred-cleanup.md`. Heading added 2026-10-14 so `sprint_plan.py generate` keeps the tracker key `3-0-epic-2-deferred-cleanup` (sprint-change-proposal-2026-10-14-competitive-skills-distribution.md, section 4.2).*

### Story 3.1: ObjectScript REST Dispatch & Utils Classes

As a developer,
I want the IRIS-side REST service foundation with URL routing and shared utilities,
So that all custom REST handlers have a consistent base for request handling, namespace management, and response formatting.

**Acceptance Criteria:**

**Given** the ExecuteMCPv2 package on IRIS
**When** ExecuteMCPv2.REST.Dispatch is created
**Then** it extends %Atelier.REST and defines the UrlMap for Epic 3 REST endpoints only
**And** initial routes map to handler classes: /command, /classmethod → Command, /tests → UnitTest, /global → Global
**And** the URL prefix is /api/executemcp/v2/
**And** the Dispatch class is designed to be extended in subsequent epics (Epics 4-7) as new handler classes are created — each epic adds its routes to the UrlMap and recompiles Dispatch

**Given** a request to any REST endpoint
**When** the handler processes the request
**Then** the response uses the Atelier-style three-part envelope ({status, console, result}) inherited from %Atelier.REST via RenderResponseBody()
**And** errors are returned via StatusToJSON() converting %Status to structured error objects

**Given** the ExecuteMCPv2.Utils class
**When** a handler needs to switch namespace
**Then** Utils provides a namespace switch helper that saves current $NAMESPACE, switches to the target, and guarantees restore in both normal and error paths
**And** Utils provides input validation helpers for common parameter types (string, integer, boolean, required fields) (NFR10)

**Given** any REST handler encountering an error
**When** the error is returned to the caller
**Then** internal IRIS details (stack traces, global references, $ZERROR) are stripped — only safe, actionable messages are returned (NFR11)

**And** the Dispatch class compiles successfully on IRIS
**And** all ObjectScript follows the handler pattern: namespace save → try → work → RenderResponseBody → catch → RenderResponseBody → restore namespace

### Story 3.2: Global Operations REST Handler & Tools

As a developer,
I want to read, write, delete, and list globals through my AI assistant,
So that I can inspect and manipulate IRIS data structures without using the Terminal.

**Acceptance Criteria:**

**Given** a global name and optional subscripts
**When** `iris_global_get` is called
**Then** the value at the specified global node is returned via the custom REST endpoint GET /api/executemcp/v2/global (FR33)
**And** complex subscript expressions are supported (multi-level, string subscripts)

**Given** a global name, subscripts, and a value
**When** `iris_global_set` is called
**Then** the global value is set via PUT /api/executemcp/v2/global (FR34)
**And** the response includes automatic verification that the value was set correctly

**Given** a global name and optional subscripts
**When** `iris_global_kill` is called
**Then** the specified global node or subtree is deleted via DELETE /api/executemcp/v2/global (FR35)

**Given** a namespace
**When** `iris_global_list` is called with an optional filter pattern
**Then** a list of globals in the namespace is returned (FR36)

**Given** a global operation that would leave IRIS in an inconsistent state
**When** an error occurs mid-operation
**Then** the operation fails cleanly without partial state changes (NFR20)
**And** the namespace is always restored to its original value (NFR21)

**And** the ExecuteMCPv2.REST.Global handler class is created and compiles on IRIS
**And** the four iris.global.* tools are registered in iris-dev-mcp's tool registry (src/tools/global.ts exported via src/tools/index.ts)
**And** iris_global_get and iris_global_list are annotated as readOnlyHint: true
**And** iris_global_set is annotated as destructiveHint: false (creates/updates data)
**And** iris_global_kill is annotated as destructiveHint: true
**And** unit tests with mocked HTTP responses verify parameter validation, response parsing, and error handling
**And** all tools respond within 2 seconds for read operations (NFR1)

### Story 3.3: ObjectScript Execution REST Handler & Tools

As a developer,
I want to execute ObjectScript commands and call class methods through my AI assistant,
So that I can run code on IRIS directly from the AI conversation.

**Acceptance Criteria:**

**Given** a valid ObjectScript command string
**When** `iris_execute_command` is called
**Then** the command is executed on IRIS via POST /api/executemcp/v2/command (FR37)
**And** captured I/O output (Write statements, error messages) is returned in the response

**Given** a class name, method name, and optional positional parameters
**When** `iris_execute_classmethod` is called
**Then** the class method is invoked on IRIS via POST /api/executemcp/v2/classmethod (FR38)
**And** the return value is included in the response
**And** output parameters are supported and returned

**Given** a command or classmethod call that fails
**When** an ObjectScript error occurs
**Then** the error is returned as a structured MCP tool error with an actionable message
**And** internal IRIS error details ($ZERROR, stack traces) are not exposed (NFR11)

**Given** any execution request with a namespace parameter
**When** the handler processes the request
**Then** execution occurs in the specified namespace
**And** the namespace is restored after execution, even on error (NFR21)

**And** the ExecuteMCPv2.REST.Command handler class is created and compiles on IRIS
**And** both tools are registered in iris-dev-mcp's tool registry (src/tools/execute.ts)
**And** both tools are annotated as readOnlyHint: false, destructiveHint: false (general-purpose execution)
**And** unit tests with mocked HTTP responses verify parameter validation, response parsing, and error handling

### Story 3.4: Unit Test Execution REST Handler & Tool

As a developer,
I want to run ObjectScript unit tests through my AI assistant with structured results,
So that I can verify code correctness without leaving the AI conversation.

**Acceptance Criteria:**

**Given** a test package name (e.g., "MyApp.Test")
**When** `iris_execute_tests` is called with level "package"
**Then** all test classes in the package are executed via POST /api/executemcp/v2/tests (FR39)
**And** structured results are returned including: total tests, passed, failed, skipped, and per-test details (class, method, status, message)

**Given** a test class name
**When** `iris_execute_tests` is called with level "class"
**Then** only the specified test class is executed

**Given** a test class name and method name
**When** `iris_execute_tests` is called with level "method"
**Then** only the specified test method is executed

**Given** the REST handler processing a test request
**When** ^UnitTestRoot is not defined in the target namespace
**Then** the handler sets ^UnitTestRoot = "" before running tests (guard pattern)
**And** if ^UnitTestRoot is already defined, its value is preserved

**Given** any test execution
**When** RunTest is called
**Then** the /noload/nodelete qualifiers are always used (tests are pre-compiled via MCP, not loaded from disk)

**Given** test failures
**When** tests complete with failures
**Then** the response includes failure details per test (assertion message, expected vs actual) but isError is false (test execution succeeded, failures are in the result data)

**And** the ExecuteMCPv2.REST.UnitTest handler class is created and compiles on IRIS
**And** the tool is registered in iris-dev-mcp's tool registry (src/tools/execute.ts)
**And** the tool is annotated as readOnlyHint: true (tests observe, don't modify production data)
**And** unit tests with mocked HTTP responses verify parameter validation, response parsing, and error handling

### Story 3.5: Setup Class & IPM Module

As an administrator,
I want a one-command IRIS-side setup option and an IPM package for alternative installation,
So that I can complete server setup manually when auto-bootstrap lacks sufficient privileges.

**Note:** This story must precede the Auto-Bootstrap story because the bootstrap flow calls Setup.Configure().

**Acceptance Criteria:**

**Given** the ExecuteMCPv2.Setup class on IRIS
**When** `Do ##class(ExecuteMCPv2.Setup).Configure()` is called in the %SYS Terminal
**Then** the /api/executemcp web application is registered with the correct configuration (REST dispatch class, allowed authentication methods, CSP application path)
**And** the method returns $$$OK on success or a descriptive %Status error on failure

**Given** the ipm/module.xml file
**When** `zpm "install iris-execute-mcp-v2"` is run on IRIS
**Then** all ExecuteMCPv2 ObjectScript classes are loaded and compiled
**And** the web application is registered via the Setup.Configure() method
**And** the installation is a single-command alternative to auto-bootstrap

**And** ExecuteMCPv2.Setup.cls compiles successfully on IRIS
**And** module.xml references all classes in src/ExecuteMCPv2/ and includes the web application configuration

### Story 3.6: Auto-Bootstrap Flow

As a developer,
I want the MCP server to automatically deploy its IRIS-side components when they're missing,
So that I can start using the server with zero manual IRIS configuration.

**Acceptance Criteria:**

**Given** a fresh IRIS instance with no ExecuteMCPv2 classes installed
**When** any MCP server that requires the custom REST service starts up
**Then** the bootstrap flow detects the REST service is missing via a probe request to /api/executemcp/v2/ (FR8)
**And** ObjectScript classes are deployed to IRIS via the Atelier API PUT /doc endpoint (FR9)
**And** deployed classes are compiled via the Atelier API POST /action/compile (FR10)
**And** the Setup.Configure() class method (from Story 3.5) is called to register the /api/executemcp web application (FR11)

**Given** a user with %Admin_Manage privileges
**When** the full bootstrap flow runs
**Then** all steps complete successfully (deploy, compile, configure web app)
**And** the entire flow completes within 60 seconds (NFR4)

**Given** a user with only %Development privileges (no %Admin_Manage)
**When** the bootstrap runs
**Then** class deployment and compilation succeed
**And** web application registration fails
**And** the server reports which steps succeeded and which failed (FR12)
**And** explicit manual instructions are provided: Terminal command `Do ##class(ExecuteMCPv2.Setup).Configure()`, SMP navigation path, and parameter details (FR13)
**And** IPM installation is suggested as an alternative: `zpm "install iris-execute-mcp-v2"` (FR14)

**Given** a subsequent server connection after successful bootstrap
**When** the bootstrap check runs
**Then** completed steps are detected and skipped (FR15)
**And** the bootstrap is idempotent — running it multiple times has no side effects (NFR19)

**And** bootstrap state tracking is implemented in shared/bootstrap.ts
**And** bootstrap runs only at server startup or reconnection, never during tool execution

### Story 3.7: Epic 3 Unit & Integration Tests

As a developer,
I want unit tests (mocked HTTP) and integration tests (real IRIS) for all custom REST tools and the bootstrap flow,
So that I can verify parameter validation, response parsing, and end-to-end behavior.

**Acceptance Criteria:**

**Given** a local IRIS development instance with the ExecuteMCPv2 REST service deployed
**When** the integration test suite runs
**Then** iris_global_get retrieves a known global value
**And** iris_global_set writes a test global and iris_global_get confirms the value
**And** iris_global_kill removes the test global and iris_global_get confirms it is gone
**And** iris_global_list returns globals in the test namespace
**And** iris_execute_command runs a simple SET command and returns captured output
**And** iris_execute_classmethod calls a known class method and returns the result
**And** iris_execute_tests runs a simple test class and returns structured pass/fail results

**Given** the bootstrap flow
**When** tested against the local IRIS instance
**Then** the bootstrap detects the existing REST service and skips deployment (idempotent behavior)

**And** unit tests (`__tests__/*.test.ts`) with mocked HTTP responses verify parameter validation, response parsing, and error handling for every custom REST tool
**And** each integration test cleans up any test globals or artifacts it creates
**And** integration tests verify namespace restoration after each tool call
**And** integration tests are in `__tests__/*.integration.test.ts` files using Vitest

### Story 3.8: Configurable HTTP Client Timeout

As a developer,
I want the HTTP client timeout to be configurable via an IRIS_TIMEOUT environment variable with a 60-second default,
So that long-running operations like package compilation and unit test execution don't prematurely abort.

**Acceptance Criteria:**

**Given** no IRIS_TIMEOUT environment variable is set
**When** the MCP server starts
**Then** the IrisHttpClient uses a 60,000ms default timeout (up from 30,000ms)

**Given** IRIS_TIMEOUT=120000 is set in the environment
**When** the MCP server starts
**Then** the IrisHttpClient uses 120,000ms as the default timeout

**Given** a tool handler that passes a per-request timeout via RequestOptions.timeout
**When** the request is made
**Then** the per-request timeout overrides the server-level default

**Given** the health check and ping functions
**When** they execute
**Then** they continue to use their own independent timeouts (5s and 2s respectively)

**Given** the .env.example file
**When** a developer reviews configuration options
**Then** IRIS_TIMEOUT is documented with its default value and purpose

**Given** the README.md
**When** a developer is configuring for long-running operations (large compiles, full test suites)
**Then** documentation explains the web server gateway timeout (Apache default ~60s, IIS equivalent) as a separate layer that may need adjustment, with specific instructions for both web servers

**Technical scope:**
- Update IrisConnectionConfig in config.ts to include optional timeout field
- Update loadConfig() to read IRIS_TIMEOUT from environment (default 60000)
- Update McpServerBase.start() in server-base.ts to pass config timeout to IrisHttpClient constructor
- Update .env.example with IRIS_TIMEOUT documentation
- Add web server gateway timeout section to README.md
- Update unit tests for config loading and timeout behavior

### Story 3.9: Bulk Document Load from Disk (iris_doc_load)

As a developer,
I want to load multiple ObjectScript files from a local directory into IRIS in a single tool call,
So that I can efficiently deploy entire packages or project directories without making individual iris_doc_put calls.

**Acceptance Criteria:**

**Given** a directory path with a glob pattern (e.g., "c:/projects/myapp/src/**/*.cls")
**When** `iris_doc_load` is called with the path pattern
**Then** all matching files are read from disk and uploaded to IRIS one by one via the Atelier doc/PUT endpoint

**Given** uploaded files and `compile: true` specified
**When** all uploads complete successfully
**Then** all uploaded documents are compiled via the Atelier action/compile endpoint
**And** compilation results including any errors are returned

**Given** `compile: true` and a `flags` parameter (e.g., "ck")
**When** compilation runs
**Then** the specified compilation flags are passed to the compile endpoint

**Given** a file that fails to upload
**When** the error occurs
**Then** the tool continues uploading remaining files and reports all failures at the end (continue-on-error behavior)

**Given** the `ignoreConflict` parameter is set to true (default)
**When** files are uploaded
**Then** server-side versions are overwritten without conflict checking

**Given** uploaded files
**When** document names are derived from file paths
**Then** the tool maps filesystem paths to IRIS document names correctly (e.g., MyPackage/MyClass.cls -> MyPackage.MyClass.cls)

**Given** the tool completes
**When** results are returned
**Then** the response includes: total files found, files uploaded successfully, files failed, and if compilation was requested, compilation results with any errors

**Technical scope:**
- New tool definition in packages/iris-dev-mcp/src/tools/ (new file, e.g., load.ts)
- Extract compile result parsing from compile.ts into a shared helper function
- Register tool in tools/index.ts
- Supported file types: .cls, .mac, .inc, .int
- Tool annotations: readOnlyHint: false, destructiveHint: false, idempotentHint: true
- Unit tests with mocked filesystem and HTTP responses
- iris-dev-mcp tool count increases from 20 to 21

## Epic 4: IRIS Administration (iris-admin-mcp)

An administrator can provision complete IRIS environments — namespaces, databases, users, roles, resources, web applications, SSL configs, and OAuth2 — entirely through AI-directed MCP tool calls, without opening the Management Portal.

### Story 4.0: Epic 3 Deferred Cleanup

*Runtime story created during the epic cycle, not planned in this document; its record is `_bmad-output/implementation-artifacts/4-0-epic-3-deferred-cleanup.md`. Heading added 2026-10-14 so `sprint_plan.py generate` keeps the tracker key `4-0-epic-3-deferred-cleanup` (sprint-change-proposal-2026-10-14-competitive-skills-distribution.md, section 4.2).*

### Story 4.1: iris-admin-mcp Package Setup & Server Entry Point

As an administrator,
I want the iris-admin-mcp package initialized and connected to the shared infrastructure,
So that I can start registering and using administration tools.

**Acceptance Criteria:**

**Given** the @iris-mcp/shared package from Epic 1
**When** the iris-admin-mcp package is created
**Then** packages/iris-admin-mcp/ contains package.json with name @iris-mcp/admin and dependency on @iris-mcp/shared
**And** src/index.ts creates an McpServerBase instance and connects the configured transport
**And** src/tools/index.ts exports an empty ToolDefinition array
**And** tsconfig.json extends the base config with project reference to shared
**And** the server starts successfully and responds to `tools/list`
**And** `turbo build` builds without errors

### Story 4.2: Namespace & Database Management Tools

As an administrator,
I want to create, modify, delete, and list namespaces and databases through MCP tools,
So that I can provision IRIS environments without the Management Portal.

**Acceptance Criteria:**

**Given** a namespace name, code database, and data database
**When** `iris_namespace_manage` is called with action "create"
**Then** a new namespace is created on IRIS with the specified database bindings via the custom REST endpoint (FR40)
**And** the tool executes in %SYS scope (no namespace parameter — target namespace is a data parameter)

**Given** an existing namespace
**When** `iris_namespace_manage` is called with action "modify"
**Then** the namespace configuration is updated (FR40)

**Given** an existing namespace
**When** `iris_namespace_manage` is called with action "delete"
**Then** the namespace is removed from IRIS (FR40)

**Given** no parameters
**When** `iris_namespace_list` is called
**Then** all namespaces are returned with their associated code and data databases (FR41)

**Given** database configuration parameters (name, directory, size options)
**When** `iris_database_manage` is called with action "create"
**Then** a new database is created with full configuration options (FR42)

**Given** no parameters or optional filters
**When** `iris_database_list` is called
**Then** all databases are returned with size, free space, and mount status (FR43)

**Given** a failed namespace or database operation
**When** an error occurs
**Then** IRIS is not left in an inconsistent state (e.g., no partially created namespaces) (NFR20)

**And** the ExecuteMCPv2.REST.Config handler class is created and compiles on IRIS
**And** the Dispatch UrlMap is extended with /config/:entity route and Dispatch is recompiled
**And** iris_namespace_manage and iris_database_manage are annotated as destructiveHint: true (can delete)
**And** iris_namespace_list and iris_database_list are annotated as readOnlyHint: true
**And** all inputs are validated at the REST boundary (NFR10)
**And** unit tests with mocked HTTP responses verify parameter validation, response parsing, and error handling

### Story 4.3: Namespace Mapping Tools

As an administrator,
I want to create, delete, and list global, routine, and package mappings between namespaces,
So that I can configure cross-namespace data and code access.

**Acceptance Criteria:**

**Given** a source namespace, mapping type (global, routine, or package), and mapping details
**When** `iris_mapping_manage` is called with action "create"
**Then** the specified mapping is created between namespaces (FR44)
**And** the tool executes in %SYS (target namespace is a data parameter)

**Given** an existing mapping
**When** `iris_mapping_manage` is called with action "delete"
**Then** the mapping is removed (FR44)

**Given** a namespace name
**When** `iris_mapping_list` is called
**Then** all global, routine, and package mappings for that namespace are returned (FR45)

**And** iris_mapping_manage is annotated as destructiveHint: true
**And** iris_mapping_list is annotated as readOnlyHint: true

### Story 4.4: User & Password Management Tools

As an administrator,
I want to manage user accounts, assign roles, and handle passwords through MCP tools,
So that I can provision user access without the Management Portal.

**Acceptance Criteria:**

**Given** user account details (username, password, roles, properties)
**When** `iris_user_manage` is called with action "create"
**Then** a new IRIS user account is created with the specified configuration (FR46)

**Given** an existing username
**When** `iris_user_manage` is called with action "modify"
**Then** the user properties are updated (FR46)

**Given** an existing username
**When** `iris_user_manage` is called with action "delete"
**Then** the user account is removed (FR46)

**Given** a username
**When** `iris_user_get` is called
**Then** user properties are returned (roles, status, last login, etc.) (FR47)

**Given** no parameters
**When** `iris_user_get` is called with action "list"
**Then** all users are returned with their properties (FR47)

**Given** a username and a role name
**When** `iris_user_roles` is called with action "add" or "remove"
**Then** the role is added to or removed from the user (FR48)

**Given** a username and a new password
**When** `iris_user_password` is called with action "change"
**Then** the password is updated (FR49)

**Given** a username and a candidate password
**When** `iris_user_password` is called with action "validate"
**Then** the password is checked against IRIS password policy and the result is returned (FR49)

**And** the ExecuteMCPv2.REST.Security handler class is created and compiles on IRIS
**And** the Dispatch UrlMap is extended with /security/:entity route and Dispatch is recompiled
**And** passwords are never included in log output or error messages (NFR6)
**And** iris_user_manage is annotated as destructiveHint: true
**And** iris_user_get is annotated as readOnlyHint: true
**And** all tools execute in %SYS scope
**And** unit tests with mocked HTTP responses verify parameter validation, response parsing, and error handling

### Story 4.5: Role & Resource Management Tools

As an administrator,
I want to manage security roles, resources, and check permissions through MCP tools,
So that I can configure IRIS security without the Management Portal.

**Acceptance Criteria:**

**Given** role details (name, description, resource grants)
**When** `iris_role_manage` is called with action "create"
**Then** a new security role is created with the specified resource grants (FR50)

**Given** an existing role
**When** `iris_role_manage` is called with action "modify" or "delete"
**Then** the role is updated or removed (FR50)

**Given** no parameters
**When** `iris_role_list` is called
**Then** all security roles are returned (FR51)

**Given** resource details (name, description, public permission)
**When** `iris_resource_manage` is called with action "create"
**Then** a new security resource is created (FR52)

**Given** an existing resource
**When** `iris_resource_manage` is called with action "modify" or "delete"
**Then** the resource is updated or removed (FR52)

**Given** no parameters
**When** `iris_resource_list` is called
**Then** all security resources are returned (FR53)

**Given** a user or role name and a resource name
**When** `iris_permission_check` is called
**Then** the response indicates whether the user/role has the specified permission on the resource (FR54)

**And** iris_role_manage and iris_resource_manage are annotated as destructiveHint: true
**And** iris_role_list, iris_resource_list, and iris_permission_check are annotated as readOnlyHint: true

### Story 4.6: Web Application Management Tools

As an administrator,
I want to create, modify, delete, and list CSP/REST web applications through MCP tools,
So that I can configure web access to IRIS without the Management Portal.

**Acceptance Criteria:**

**Given** web application configuration (name, namespace, dispatch class, authentication methods, CSP path)
**When** `iris_webapp_manage` is called with action "create"
**Then** a new web application is registered on IRIS (FR55)

**Given** an existing web application name
**When** `iris_webapp_manage` is called with action "modify"
**Then** the web application configuration is updated (FR55)

**Given** an existing web application name
**When** `iris_webapp_manage` is called with action "delete"
**Then** the web application is removed (FR55)

**Given** a web application name
**When** `iris_webapp_get` is called
**Then** the full web application properties are returned (FR56)

**Given** an optional namespace filter
**When** `iris_webapp_list` is called
**Then** all web applications are returned, optionally filtered by namespace (FR57)
**And** the tool has scope BOTH (accepts optional namespace for filtering)

**And** iris_webapp_manage is annotated as destructiveHint: true
**And** iris_webapp_get is annotated as readOnlyHint: true
**And** iris_webapp_list is annotated as readOnlyHint: true

### Story 4.7: SSL/TLS Configuration Tools

As an administrator,
I want to manage SSL/TLS configurations through MCP tools,
So that I can set up secure communications without the Management Portal.

**Acceptance Criteria:**

**Given** SSL configuration details (name, certificate file paths, key file, CA file, protocols)
**When** `iris_ssl_manage` is called with action "create"
**Then** a new SSL/TLS configuration is created on IRIS (FR58)

**Given** an existing SSL configuration
**When** `iris_ssl_manage` is called with action "modify" or "delete"
**Then** the SSL configuration is updated or removed (FR58)

**Given** no parameters
**When** `iris_ssl_list` is called
**Then** all SSL/TLS configurations are returned with their details (certificate paths, enabled protocols, verification settings) (FR59)

**And** the ExecuteMCPv2.REST.SSL handler is included in the Security handler or created separately
**And** iris_ssl_manage is annotated as destructiveHint: true
**And** iris_ssl_list is annotated as readOnlyHint: true

### Story 4.8: OAuth2 Management Tools

As an administrator,
I want to manage OAuth2 server definitions and client registrations through MCP tools,
So that I can configure OAuth2 authentication without the Management Portal.

**Acceptance Criteria:**

**Given** OAuth2 server definition parameters (issuer URL, scopes, endpoints)
**When** `iris_oauth_manage` is called with action "create" and entity "server"
**Then** a new OAuth2 server definition is created (FR60)

**Given** client registration parameters (client name, redirect URIs, grant types)
**When** `iris_oauth_manage` is called with action "create" and entity "client"
**Then** a new OAuth2 client application is registered (FR60)

**Given** an issuer URL
**When** `iris_oauth_manage` is called with action "discover"
**Then** OpenID Connect discovery is performed and the discovered configuration is returned (FR61)

**Given** no parameters or optional filters
**When** `iris_oauth_list` is called
**Then** OAuth2 configurations are returned including server definitions and registered client details (FR62)

**And** the ExecuteMCPv2.REST.OAuth handler is created and compiles on IRIS
**And** client secrets are never included in log output (NFR6)
**And** iris_oauth_manage is annotated as destructiveHint: true
**And** iris_oauth_list is annotated as readOnlyHint: true

### Story 4.9: iris-admin-mcp Unit & Integration Tests

As an administrator,
I want unit tests (mocked HTTP) and integration tests (real IRIS) for all administration tools,
So that I can verify parameter validation, response parsing, and end-to-end behavior.

**Acceptance Criteria:**

**Given** a local IRIS development instance with the ExecuteMCPv2 REST service deployed
**When** the integration test suite runs
**Then** iris_namespace_manage creates a test namespace and iris_namespace_list confirms it exists
**And** iris_database_manage creates a test database and iris_database_list confirms it exists
**And** iris_mapping_manage creates a test mapping and iris_mapping_list confirms it exists
**And** iris_user_manage creates a test user and iris_user_get confirms the user properties
**And** iris_user_roles adds a role to the test user and confirms assignment
**And** iris_user_password validates a password against policy
**And** iris_role_manage creates a test role and iris_role_list confirms it exists
**And** iris_resource_manage creates a test resource and iris_resource_list confirms it exists
**And** iris_permission_check verifies permissions for the test user/role
**And** iris_webapp_manage creates a test web application and iris_webapp_get confirms its properties
**And** iris_webapp_list returns the test web application
**And** iris_ssl_manage creates a test SSL configuration and iris_ssl_list confirms it exists
**And** iris_oauth_manage creates a test OAuth2 configuration and iris_oauth_list confirms it exists

**And** unit tests (`__tests__/*.test.ts`) with mocked HTTP responses verify parameter validation, response parsing, and error handling for every admin tool
**And** integration test cleanup follows dependency order: remove web apps before namespaces, remove role assignments before roles, remove users before roles they reference
**And** each test cleans up all created resources (users, roles, resources, namespaces, databases, web apps, SSL configs, OAuth configs) after execution
**And** tests verify that cleanup leaves no orphaned objects
**And** integration tests are in `__tests__/*.integration.test.ts` files using Vitest

## Epic 5: Interoperability Management (iris-interop-mcp)

An integration engineer can create, control, monitor, and debug Interoperability productions — including credentials, lookup tables, rules, transforms, and REST API management — through MCP tools.

### Story 5.0: Epic 4 Deferred Cleanup

*Runtime story created during the epic cycle, not planned in this document; its record is `_bmad-output/implementation-artifacts/5-0-epic-4-deferred-cleanup.md`. Heading added 2026-10-14 so `sprint_plan.py generate` keeps the tracker key `5-0-epic-4-deferred-cleanup` (sprint-change-proposal-2026-10-14-competitive-skills-distribution.md, section 4.2).*

### Story 5.1: iris-interop-mcp Package Setup & Server Entry Point

As an integration engineer,
I want the iris-interop-mcp package initialized and connected to the shared infrastructure,
So that I can start registering and using interoperability tools.

**Acceptance Criteria:**

**Given** the @iris-mcp/shared package from Epic 1
**When** the iris-interop-mcp package is created
**Then** packages/iris-interop-mcp/ contains package.json with name @iris-mcp/interop and dependency on @iris-mcp/shared
**And** src/index.ts creates an McpServerBase instance and connects the configured transport
**And** src/tools/index.ts exports an empty ToolDefinition array
**And** tsconfig.json extends the base config with project reference to shared
**And** the server starts successfully and responds to `tools/list`
**And** `turbo build` builds without errors

### Story 5.2: Production Lifecycle Tools

As an integration engineer,
I want to create, delete, start, stop, and monitor Interoperability productions through MCP tools,
So that I can manage production lifecycle without opening the Management Portal.

**Acceptance Criteria:**

**Given** a production class name and namespace
**When** `iris_production_manage` is called with action "create"
**Then** a new Interoperability production is created in the specified namespace (FR63)

**Given** an existing production
**When** `iris_production_manage` is called with action "delete"
**Then** the production is removed (FR63)

**Given** an existing production
**When** `iris_production_control` is called with action "start"
**Then** the production is started (FR64)

**Given** a running production
**When** `iris_production_control` is called with action "stop", "restart", "update", or "recover"
**Then** the corresponding lifecycle action is performed (FR64)

**Given** a namespace with a production
**When** `iris_production_status` is called
**Then** the production status is returned including name, state (Running/Stopped/Suspended/Troubled), and start time (FR65)
**And** when the detail flag is true, item-level status is included (each config item's state, adapter, queue count)

**Given** no parameters
**When** `iris_production_summary` is called
**Then** a summary of productions across all namespaces is returned (FR66)
**And** the tool has scope NONE

**And** the ExecuteMCPv2.REST.Interop handler class is created and compiles on IRIS
**And** the Dispatch UrlMap is extended with /interop/:entity route and Dispatch is recompiled
**And** iris_production_manage is annotated as destructiveHint: true
**And** iris_production_control is annotated as destructiveHint: false (lifecycle management, not data deletion)
**And** iris_production_status and iris_production_summary are annotated as readOnlyHint: true
**And** unit tests with mocked HTTP responses verify parameter validation, response parsing, and error handling
**And** all tools respond within 2 seconds for status queries (NFR1)

### Story 5.3: Production Item & Auto-Start Tools

As an integration engineer,
I want to enable, disable, and configure individual production items and auto-start settings,
So that I can fine-tune production behavior without the Management Portal.

**Acceptance Criteria:**

**Given** a production item name and namespace
**When** `iris_production_item` is called with action "enable"
**Then** the specified config item is enabled (FR67)

**Given** a production item name
**When** `iris_production_item` is called with action "disable"
**Then** the specified config item is disabled (FR67)

**Given** a production item name
**When** `iris_production_item` is called with action "get"
**Then** the config item's host and adapter settings are returned (FR68)

**Given** a production item name and settings to update
**When** `iris_production_item` is called with action "set"
**Then** the config item's host and/or adapter settings are updated (FR68)

**Given** a namespace and production name
**When** `iris_production_autostart` is called with action "get"
**Then** the current auto-start configuration is returned (FR69)

**Given** a namespace, production name, and auto-start flag
**When** `iris_production_autostart` is called with action "set"
**Then** the production auto-start setting is updated (FR69)

**And** iris_production_item with action "get" is annotated as readOnlyHint: true
**And** iris_production_item with action "set"/"enable"/"disable" is annotated as destructiveHint: false
**And** all tools have scope NS

### Story 5.4: Production Monitoring Tools

As an integration engineer,
I want to query production logs, check queue status, trace messages, and list adapters,
So that I can troubleshoot production issues through my AI assistant.

**Acceptance Criteria:**

**Given** a namespace with a production
**When** `iris_production_logs` is called with optional filters (type, item name, count)
**Then** production event log entries are returned matching the filters (FR70)
**And** log entries include timestamp, type (Info/Warning/Error), item name, and message text

**Given** a namespace with a running production
**When** `iris_production_queues` is called
**Then** queue status for all production items is returned including queue count and processing rate (FR71)

**Given** a session ID or header ID
**When** `iris_production_messages` is called
**Then** the message flow trace is returned showing the complete path through the production (FR72)
**And** each step includes source item, target item, message class, timestamp, and status

**Given** an optional category filter (inbound, outbound, process)
**When** `iris_production_adapters` is called
**Then** available adapter types are returned grouped by category (FR73)

**And** all four tools are annotated as readOnlyHint: true
**And** all tools have scope NS
**And** log and message queries respond within 2 seconds (NFR1)

### Story 5.5: Credential & Lookup Table Tools

As an integration engineer,
I want to manage Ensemble credentials and lookup tables through MCP tools,
So that I can configure integration settings without the Management Portal.

**Acceptance Criteria:**

**Given** credential details (ID, username, password)
**When** `iris_credential_manage` is called with action "create"
**Then** a new Ensemble credential is stored (FR74)

**Given** an existing credential ID
**When** `iris_credential_manage` is called with action "update" or "delete"
**Then** the credential is updated or removed (FR74)

**Given** a namespace
**When** `iris_credential_list` is called
**Then** stored credentials are returned (credential IDs and usernames, never passwords) (FR75)

**Given** a lookup table name and key-value pair
**When** `iris_lookup_manage` is called with action "set"
**Then** the lookup table entry is created or updated (FR76)

**Given** a lookup table name and key
**When** `iris_lookup_manage` is called with action "get"
**Then** the value for the specified key is returned (FR76)

**Given** a lookup table name and key
**When** `iris_lookup_manage` is called with action "delete"
**Then** the lookup table entry is removed (FR76)

**Given** a lookup table name and format "xml"
**When** `iris_lookup_transfer` is called with action "export"
**Then** the lookup table is exported in XML format (FR77)

**Given** XML content containing a lookup table
**When** `iris_lookup_transfer` is called with action "import"
**Then** the lookup table is imported from the XML (FR77)

**And** credential passwords are never included in list responses or log output (NFR6)
**And** iris_credential_manage and iris_lookup_manage are annotated as destructiveHint: true
**And** iris_credential_list is annotated as readOnlyHint: true

### Story 5.6: Rules, Transforms & REST API Tools

As an integration engineer,
I want to view business rules, test data transformations, and manage REST APIs through MCP tools,
So that I can inspect and validate integration logic without the Management Portal.

**Acceptance Criteria:**

**Given** a namespace
**When** `iris_rule_list` is called
**Then** all business rule classes in the namespace are returned (FR78)

**Given** a rule class name
**When** `iris_rule_get` is called
**Then** the rule definition is returned including conditions, actions, and routing logic (FR78)

**Given** a namespace
**When** `iris_transform_list` is called
**Then** all data transformation classes in the namespace are returned (FR79)

**Given** a transform class name and sample input data
**When** `iris_transform_test` is called
**Then** the transformation is executed against the sample input and the output is returned (FR79)

**Given** an OpenAPI specification
**When** `iris_interop_rest` is called with action "create"
**Then** a REST application is created from the OpenAPI spec (FR80)

**Given** an existing REST application
**When** `iris_interop_rest` is called with action "delete"
**Then** the REST application is removed (FR80)

**Given** an existing REST application name
**When** `iris_interop_rest` is called with action "get"
**Then** the OpenAPI spec for the REST application is returned (FR80)

**And** iris_rule_list, iris_rule_get, iris_transform_list are annotated as readOnlyHint: true
**And** iris_transform_test is annotated as readOnlyHint: false (executes code)
**And** iris_interop_rest is annotated as destructiveHint: true (can delete)

### Story 5.7: iris-interop-mcp Unit & Integration Tests

As an integration engineer,
I want unit tests (mocked HTTP) and integration tests (real IRIS) for all interoperability tools,
So that I can verify parameter validation, response parsing, and end-to-end behavior.

**Acceptance Criteria:**

**Given** a local IRIS development instance with the ExecuteMCPv2 REST service deployed
**When** the integration test suite runs
**Then** iris_production_manage creates a test production and iris_production_status confirms it exists
**And** iris_production_control starts and stops the test production
**And** iris_production_item retrieves and updates config item settings
**And** iris_production_autostart gets and sets auto-start configuration
**And** iris_production_logs returns event log entries for the test production
**And** iris_production_queues returns queue status
**And** iris_production_adapters returns available adapter types
**And** iris_credential_manage creates a test credential and iris_credential_list confirms it exists
**And** iris_lookup_manage sets and gets a test lookup table entry
**And** iris_lookup_transfer exports and re-imports the test lookup table
**And** iris_rule_list returns business rule classes (if any exist in test namespace)
**And** iris_transform_list returns data transformation classes (if any exist in test namespace)

**And** unit tests (`__tests__/*.test.ts`) with mocked HTTP responses verify parameter validation, response parsing, and error handling for every interop tool
**And** integration test cleanup follows dependency order: stop production before deleting, remove credentials and lookups before production
**And** each test cleans up all created resources (productions, credentials, lookup entries) after execution
**And** integration tests are in `__tests__/*.integration.test.ts` files using Vitest

## Epic 6: Operations & Monitoring (iris-ops-mcp)

An operations engineer can monitor system health, manage scheduled tasks, inspect jobs/locks/journals/mirrors, query audit logs, check license and ECP status, and manage system configuration — all through AI-driven MCP tools.

### Story 6.0: Epic 5 Deferred Cleanup

*Runtime story created during the epic cycle, not planned in this document; its record is `_bmad-output/implementation-artifacts/6-0-epic-5-deferred-cleanup.md`. Heading added 2026-10-14 so `sprint_plan.py generate` keeps the tracker key `6-0-epic-5-deferred-cleanup` (sprint-change-proposal-2026-10-14-competitive-skills-distribution.md, section 4.2).*

### Story 6.1: iris-ops-mcp Package Setup & Server Entry Point

As an operations engineer,
I want the iris-ops-mcp package initialized and connected to the shared infrastructure,
So that I can start registering and using operations and monitoring tools.

**Acceptance Criteria:**

**Given** the @iris-mcp/shared package from Epic 1
**When** the iris-ops-mcp package is created
**Then** packages/iris-ops-mcp/ contains package.json with name @iris-mcp/ops and dependency on @iris-mcp/shared
**And** src/index.ts creates an McpServerBase instance and connects the configured transport
**And** src/tools/index.ts exports an empty ToolDefinition array
**And** tsconfig.json extends the base config with project reference to shared
**And** the server starts successfully and responds to `tools/list`
**And** `turbo build` builds without errors

### Story 6.2: System Metrics & Alerts Tools

As an operations engineer,
I want to retrieve system metrics, alerts, and interoperability performance data through MCP tools,
So that I can monitor IRIS health without dashboards or the Management Portal.

**Acceptance Criteria:**

**Given** a connected IRIS instance
**When** `iris_metrics_system` is called
**Then** system metrics are returned in Prometheus text exposition format (FR81)
**And** metrics include cache hit ratio, database size, process count, and other key indicators
**And** the tool has scope NONE

**Given** a connected IRIS instance
**When** `iris_metrics_alerts` is called
**Then** active system alerts are returned (FR82)
**And** each alert includes severity, category, message, and timestamp
**And** the tool has scope NONE

**Given** a connected IRIS instance
**When** `iris_metrics_interop` is called
**Then** interoperability volume and interface metrics are returned (FR83)
**And** metrics include message throughput, queue depths, and error rates by interface
**And** the tool has scope NONE

**And** the ExecuteMCPv2.REST.Monitor handler class is created and compiles on IRIS
**And** the Dispatch UrlMap is extended with /monitor/:entity route and Dispatch is recompiled
**And** all three tools are annotated as readOnlyHint: true
**And** unit tests with mocked HTTP responses verify parameter validation, response parsing, and error handling
**And** all tools respond within 2 seconds (NFR1)

### Story 6.3: Jobs & Locks Tools

As an operations engineer,
I want to list running IRIS jobs and system locks through MCP tools,
So that I can identify resource contention and long-running processes.

**Acceptance Criteria:**

**Given** a connected IRIS instance
**When** `iris_jobs_list` is called
**Then** all running IRIS jobs and processes are returned (FR84)
**And** each job includes process ID, routine, namespace, state, and start time
**And** the tool has scope NONE

**Given** a connected IRIS instance
**When** `iris_locks_list` is called
**Then** all current system locks are returned (FR85)
**And** each lock includes lock name, owner process ID, lock type, and lock count
**And** the tool has scope NONE

**And** both tools are annotated as readOnlyHint: true
**And** both tools respond within 2 seconds (NFR1)

### Story 6.4: Journal, Mirror & Audit Tools

As an operations engineer,
I want to check journal status, mirror health, and audit logs through MCP tools,
So that I can verify data protection and compliance without the Management Portal.

**Acceptance Criteria:**

**Given** a connected IRIS instance
**When** `iris_journal_info` is called
**Then** journal file information is returned including current journal file, directory, size, and available journal files (FR86)
**And** the tool executes in %SYS scope

**Given** a connected IRIS instance
**When** `iris_mirror_status` is called
**Then** mirror configuration, membership, and synchronization status are returned (FR87)
**And** the response includes member roles (primary/backup/async), sync status, and last sync time
**And** the tool executes in %SYS scope

**Given** optional filters (time range, user, event type)
**When** `iris_audit_events` is called
**Then** matching audit log events are returned (FR88)
**And** each event includes timestamp, user, event type, description, and source
**And** the tool executes in %SYS scope

**And** all three tools are annotated as readOnlyHint: true
**And** all tools respond within 2 seconds (NFR1)

### Story 6.5: Database, License & ECP Tools

As an operations engineer,
I want to check database integrity, license usage, and ECP connection status through MCP tools,
So that I can verify system health and capacity.

**Acceptance Criteria:**

**Given** a connected IRIS instance
**When** `iris_database_check` is called
**Then** database integrity status is returned for all databases or a specified database (FR89)
**And** the response includes last integrity check time and any reported issues
**And** the tool executes in %SYS scope

**Given** a connected IRIS instance
**When** `iris_license_info` is called
**Then** license usage and details are returned (FR90)
**And** the response includes license type, total capacity, current usage, and expiration date
**And** the tool has scope NONE

**Given** a connected IRIS instance
**When** `iris_ecp_status` is called
**Then** ECP client and server connection status is returned (FR91)
**And** the response includes connected data servers, application servers, and connection health
**And** the tool executes in %SYS scope

**And** all three tools are annotated as readOnlyHint: true

### Story 6.6: Task Scheduling Tools

As an operations engineer,
I want to create, manage, and execute scheduled tasks through MCP tools,
So that I can automate IRIS maintenance without the Management Portal.

**Acceptance Criteria:**

**Given** task details (name, class/routine to execute, schedule, namespace)
**When** `iris_task_manage` is called with action "create"
**Then** a new scheduled task is created on IRIS (FR92)

**Given** an existing task ID
**When** `iris_task_manage` is called with action "modify"
**Then** the task configuration is updated (FR92)

**Given** an existing task ID
**When** `iris_task_manage` is called with action "delete"
**Then** the scheduled task is removed (FR92)

**Given** no parameters or optional filters
**When** `iris_task_list` is called
**Then** all scheduled tasks are returned with their schedules, last run time, and next run time (FR93)

**Given** a task ID
**When** `iris_task_run` is called
**Then** the task is executed immediately regardless of its schedule (FR94)
**And** the response confirms execution was triggered

**Given** a task ID
**When** `iris_task_history` is called
**Then** the task execution history is returned including past run times, status (success/failure), and duration (FR95)

**And** the ExecuteMCPv2.REST.Task handler class is created and compiles on IRIS
**And** all tools execute in %SYS scope
**And** iris_task_manage is annotated as destructiveHint: true
**And** iris_task_list and iris_task_history are annotated as readOnlyHint: true
**And** iris_task_run is annotated as destructiveHint: false (triggers execution, doesn't delete)

### Story 6.7: System Configuration Tools

As an operations engineer,
I want to view and modify IRIS system configuration through MCP tools,
So that I can manage system settings without the Management Portal.

**Acceptance Criteria:**

**Given** a configuration section or parameter name
**When** `iris_config_manage` is called with action "get"
**Then** the current value of the specified system configuration parameter is returned (FR96)

**Given** a configuration parameter name and new value
**When** `iris_config_manage` is called with action "set"
**Then** the system configuration parameter is updated (FR96)

**Given** a request for startup configuration
**When** `iris_config_manage` is called with action "get" and section "startup"
**Then** the startup configuration is returned (FR97)

**Given** a request for startup configuration changes
**When** `iris_config_manage` is called with action "set" and section "startup"
**Then** the startup configuration is updated (FR97)

**Given** a request for NLS/locale configuration
**When** `iris_config_manage` is called with action "get" and section "locale"
**Then** the NLS/locale configuration is returned (FR98)

**Given** no parameters
**When** `iris_config_manage` is called with action "export"
**Then** the complete system configuration is exported (FR99)

**And** the ExecuteMCPv2.REST.SystemConfig handler class is created and compiles on IRIS
**And** the tool executes in %SYS scope
**And** iris_config_manage with action "get" and "export" is annotated as readOnlyHint: true
**And** iris_config_manage with action "set" is annotated as destructiveHint: true (modifying system config is high-impact)
**And** inputs are validated at the REST boundary (NFR10)

### Story 6.8: iris-ops-mcp Unit & Integration Tests

As an operations engineer,
I want unit tests (mocked HTTP) and integration tests (real IRIS) for all operations and monitoring tools,
So that I can verify parameter validation, response parsing, and end-to-end behavior.

**Acceptance Criteria:**

**Given** a local IRIS development instance with the ExecuteMCPv2 REST service deployed
**When** the integration test suite runs
**Then** iris_metrics_system returns Prometheus-format metrics
**And** iris_metrics_alerts returns alerts (possibly empty if no active alerts)
**And** iris_metrics_interop returns interoperability metrics
**And** iris_jobs_list returns running jobs
**And** iris_locks_list returns current locks (possibly empty)
**And** iris_journal_info returns journal file information
**And** iris_mirror_status returns mirror configuration (or indicates mirroring is not configured)
**And** iris_audit_events returns audit events for a recent time range
**And** iris_database_check returns integrity status
**And** iris_license_info returns license details
**And** iris_ecp_status returns ECP status (or indicates ECP is not configured)
**And** iris_task_manage creates a test task and iris_task_list confirms it exists
**And** iris_task_run triggers the test task and iris_task_history shows the execution
**And** iris_config_manage retrieves a known system configuration parameter

**And** unit tests (`__tests__/*.test.ts`) with mocked HTTP responses verify parameter validation, response parsing, and error handling for every ops tool
**And** each integration test cleans up any created resources (test tasks) after execution
**And** integration tests do not modify system configuration parameters (read-only testing for config)
**And** integration tests are in `__tests__/*.integration.test.ts` files using Vitest

## Epic 7: Data & Analytics (iris-data-mcp)

A data engineer or analyst can create and query document databases, manage documents and indexes, execute MDX queries on DeepSee cubes, and manage REST APIs — through MCP tools.

### Story 7.0: Epic 6 Deferred Cleanup

*Runtime story created during the epic cycle, not planned in this document; its record is `_bmad-output/implementation-artifacts/7-0-epic-6-deferred-cleanup.md`. Heading added 2026-10-14 so `sprint_plan.py generate` keeps the tracker key `7-0-epic-6-deferred-cleanup` (sprint-change-proposal-2026-10-14-competitive-skills-distribution.md, section 4.2).*

### Story 7.1: iris-data-mcp Package Setup & Server Entry Point

As a data engineer,
I want the iris-data-mcp package initialized and connected to the shared infrastructure,
So that I can start registering and using data and analytics tools.

**Acceptance Criteria:**

**Given** the @iris-mcp/shared package from Epic 1
**When** the iris-data-mcp package is created
**Then** packages/iris-data-mcp/ contains package.json with name @iris-mcp/data and dependency on @iris-mcp/shared
**And** src/index.ts creates an McpServerBase instance and connects the configured transport
**And** src/tools/index.ts exports an empty ToolDefinition array
**And** tsconfig.json extends the base config with project reference to shared
**And** the server starts successfully and responds to `tools/list`
**And** `turbo build` builds without errors

### Story 7.2: Document Database Tools

As a data engineer,
I want to create document databases, manage documents, and query collections through MCP tools,
So that I can work with IRIS document storage without writing SQL or using the Management Portal.

**Acceptance Criteria:**

**Given** a database name and optional property definitions
**When** `iris_docdb_manage` is called with action "create"
**Then** a new document database is created in the specified namespace (FR100)

**Given** an existing document database name
**When** `iris_docdb_manage` is called with action "drop"
**Then** the document database is dropped (FR100)

**Given** a document database name and document content (JSON)
**When** `iris_docdb_document` is called with action "insert"
**Then** a new document is inserted and its generated ID is returned (FR101)

**Given** a document database name and document ID
**When** `iris_docdb_document` is called with action "get"
**Then** the document content is retrieved by ID (FR101)

**Given** a document database name, document ID, and updated content
**When** `iris_docdb_document` is called with action "update"
**Then** the document is updated (FR101)

**Given** a document database name and document ID
**When** `iris_docdb_document` is called with action "delete"
**Then** the document is deleted (FR101)

**Given** a document database name and filter criteria (JSON query)
**When** `iris_docdb_find` is called
**Then** matching documents are returned based on the filter (FR102)
**And** filter supports comparison operators ($eq, $lt, $gt, $ne, etc.)

**Given** a document database name and property definition (name, type)
**When** `iris_docdb_property` is called with action "create"
**Then** a new property is defined on the document database (FR103)

**Given** a document database name and property name
**When** `iris_docdb_property` is called with action "drop"
**Then** the property is removed (FR103)

**Given** a document database name and property name
**When** `iris_docdb_property` is called with action "index"
**Then** an index is created on the specified property (FR103)

**And** iris_docdb_manage is annotated as destructiveHint: true (can drop databases)
**And** iris_docdb_document with action "delete" is annotated as destructiveHint: true
**And** iris_docdb_find is annotated as readOnlyHint: true
**And** all tools have scope NS
**And** all inputs are validated at the REST boundary (NFR10)

### Story 7.3: Analytics Tools

As an analyst,
I want to execute MDX queries and manage DeepSee cubes through MCP tools,
So that I can run analytics and maintain BI infrastructure without the Management Portal.

**Acceptance Criteria:**

**Given** an MDX query string and a namespace
**When** `iris_analytics_mdx` is called
**Then** the MDX query is executed against the specified DeepSee cube and results are returned as a structured pivot table (FR104)
**And** the response includes axis labels, measure values, and dimension members

**Given** an invalid MDX query
**When** `iris_analytics_mdx` is called
**Then** an MCP tool error is returned with the MDX error message

**Given** a namespace
**When** `iris_analytics_cubes` is called with action "list"
**Then** all available DeepSee cubes in the namespace are returned (FR105)
**And** each cube includes its name, source class, last build time, and record count

**Given** a cube name
**When** `iris_analytics_cubes` is called with action "build"
**Then** a full cube rebuild is triggered (FR105)

**Given** a cube name
**When** `iris_analytics_cubes` is called with action "sync"
**Then** an incremental cube synchronization is triggered (FR105)

**And** the ExecuteMCPv2.REST.Analytics handler class is created and compiles on IRIS
**And** iris_analytics_mdx is annotated as readOnlyHint: true
**And** iris_analytics_cubes with action "list" is annotated as readOnlyHint: true
**And** iris_analytics_cubes with action "build"/"sync" is annotated as destructiveHint: false (rebuilds data, doesn't delete)
**And** all tools have scope NS
**And** MDX queries respond within 5 seconds for typical cube sizes (NFR1)

### Story 7.4: REST API Management & Debug Placeholders

As a data engineer,
I want to view and manage REST API dispatch classes on IRIS and have placeholder tools for future debugging capabilities,
So that I can inspect REST services and know that debug features are planned for a future release.

**Acceptance Criteria:**

**Given** a namespace
**When** `iris_rest_manage` is called with action "list"
**Then** available REST API dispatch classes and their URL maps in the namespace are returned

**Given** a REST application name
**When** `iris_rest_manage` is called with action "get"
**Then** the REST application details (dispatch class, URL map, routes) are returned

**Given** an existing REST application
**When** `iris_rest_manage` is called with action "delete"
**Then** the REST application is removed

**Note:** Creating REST applications from OpenAPI specs is handled by `iris_interop_rest` (FR80) in iris-interop-mcp, not this tool. `iris_rest_manage` provides REST API viewing and management from the data/management perspective via the Management API.

**Given** a client that lists tools
**When** `tools/list` is called on iris-data-mcp
**Then** iris_debug_session and iris_debug_terminal are NOT listed (deferred to post-MVP, FR106-FR107)
**And** the debug.ts tool file exists as a placeholder with a code comment indicating these tools are deferred to post-MVP and will require WebSocket transport

**And** iris_rest_manage is annotated as destructiveHint: true (can delete)
**And** the tool has scope NS

### Story 7.5: iris-data-mcp Unit & Integration Tests

As a data engineer,
I want unit tests (mocked HTTP) and integration tests (real IRIS) for all data and analytics tools,
So that I can verify parameter validation, response parsing, and end-to-end behavior.

**Acceptance Criteria:**

**Given** a local IRIS development instance with the ExecuteMCPv2 REST service deployed
**When** the integration test suite runs
**Then** iris_docdb_manage creates a test document database
**And** iris_docdb_property creates a property and an index on the test database
**And** iris_docdb_document inserts a test document and retrieves it by ID
**And** iris_docdb_document updates the test document and confirms the update
**And** iris_docdb_find queries the test database with a filter and returns matching documents
**And** iris_docdb_document deletes the test document and confirms deletion
**And** iris_docdb_manage drops the test database
**And** iris_analytics_cubes lists available cubes (may be empty if no cubes configured)
**And** iris_analytics_mdx executes a simple MDX query against a cube (if cubes exist, otherwise verifies error handling)
**And** iris_rest_manage lists REST applications in the namespace

**And** unit tests (`__tests__/*.test.ts`) with mocked HTTP responses verify parameter validation, response parsing, and error handling for every data tool
**And** integration test cleanup follows dependency order: delete documents before dropping properties/indexes, drop database last
**And** each test cleans up all created resources (test databases, documents) after execution
**And** integration tests are in `__tests__/*.integration.test.ts` files using Vitest

## Epic 8: Documentation & Release Preparation

Users can find comprehensive documentation — suite-level README, per-package tool references, v1-to-v2 migration guide, and MCP client config examples — enabling self-service installation and adoption.

### Story 8.0: Epic 7 Deferred Cleanup

*Runtime story created during the epic cycle, not planned in this document; its record is `_bmad-output/implementation-artifacts/8-0-epic-7-deferred-cleanup.md`. Heading added 2026-10-14 so `sprint_plan.py generate` keeps the tracker key `8-0-epic-7-deferred-cleanup` (sprint-change-proposal-2026-10-14-competitive-skills-distribution.md, section 4.2).*

### Story 8.1: Suite-Level README & Architecture Overview

As a potential user,
I want a clear README that explains what IRIS MCP v2 is, which servers to install, and how to get started,
So that I can quickly understand the project and begin using it.

**Acceptance Criteria:**

**Given** the root of the repository
**When** a user views README.md
**Then** the README includes an overview of the 5-server suite architecture and the problem it solves
**And** a table listing all 5 servers with their domain, tool count, and package name
**And** guidance on which server(s) to install based on user role (developer, admin, integration engineer, ops, data)
**And** a quick-start section showing installation and MCP client configuration for the most common setup (iris-dev-mcp)
**And** a link to each per-package README for detailed tool references
**And** a note about the @iris-mcp/all meta-package for installing everything
**And** prerequisites listed: Node.js 18+, IRIS 2023.1+, web port access

### Story 8.2: Per-Package READMEs & Tool References

As a user of a specific MCP server,
I want detailed documentation for that server including every tool with parameters and examples,
So that I can understand and configure the tools available to me.

**Acceptance Criteria:**

**Given** each of the 5 server packages (dev, admin, interop, ops, data)
**When** a user views the package README.md
**Then** the README includes installation instructions (`npm install -g @iris-mcp/dev`)
**And** environment variable configuration (IRIS_HOST, IRIS_PORT, IRIS_USERNAME, IRIS_PASSWORD, IRIS_NAMESPACE, IRIS_HTTPS)
**And** a complete tool reference table listing every tool with: name, description, key parameters, and annotations
**And** at least one JSON example per tool showing input and expected output
**And** MCP client configuration snippets for Claude Desktop, Claude Code, and Cursor
**And** information about namespace scoping (which tools accept namespace parameter)
**And** error handling guidance (common errors and how to resolve them)

**Given** the @iris-mcp/shared package
**When** a developer views its README.md
**Then** the README documents the public API: IrisHttpClient, config types, error classes, McpServerBase
**And** it is clearly marked as an internal dependency (not installed directly by end users)

### Story 8.3: Migration Guide (v1 to v2)

As an existing v1 user,
I want a migration guide showing how to move from iris-execute-mcp and mcp-server-iris to v2,
So that I can upgrade without losing functionality.

**Acceptance Criteria:**

**Given** the docs/ directory
**When** a v1 user views docs/migration-v1-v2.md
**Then** a complete tool mapping table shows every v1 tool and its v2 equivalent (e.g., execute_command → iris_execute_command in iris-dev-mcp)
**And** breaking changes are clearly listed: connection change (SuperServer port 1972 → web port 52773), Python → Node.js, tool name changes
**And** configuration migration steps show how to update MCP client config from v1 to v2
**And** a note about the namespace parameter behavior being preserved
**And** guidance on uninstalling v1 packages

### Story 8.4: MCP Client Configuration Examples

As a user setting up their AI coding assistant,
I want copy-paste configuration snippets for my specific MCP client,
So that I can connect to IRIS MCP v2 without guessing the configuration format.

**Acceptance Criteria:**

**Given** the docs/client-config/ directory
**When** a Claude Desktop user views docs/client-config/claude-desktop.md
**Then** a complete JSON configuration snippet is provided for adding each server to Claude Desktop's MCP config
**And** the snippet includes all required fields (command, args, env)

**Given** a Claude Code user
**When** they view docs/client-config/claude-code.md
**Then** a complete configuration snippet is provided for Claude Code's MCP settings
**And** instructions cover both CLI and VS Code extension configuration

**Given** a Cursor user
**When** they view docs/client-config/cursor.md
**Then** a complete configuration snippet is provided for Cursor's MCP settings

**And** each config example shows how to configure a single server and how to configure all five
**And** each example documents the environment variables and how to set them

### Story 8.5: Tool Annotation Audit & Cross-Server Validation

As a developer,
I want a systematic validation that all 86 tools have correct and consistent annotations,
So that MCP clients can make accurate safety decisions based on tool metadata (NFR9).

**Acceptance Criteria:**

**Given** all 86 tools across 5 servers
**When** an annotation audit is performed
**Then** every `*.manage` tool with delete action is annotated as destructiveHint: true
**And** every `*.list`, `*.get`, `*.status`, `*.info` tool is annotated as readOnlyHint: true
**And** every tool has all four annotation fields set (readOnlyHint, destructiveHint, idempotentHint, openWorldHint)
**And** no tool has contradictory annotations (e.g., readOnlyHint: true AND destructiveHint: true)
**And** annotation patterns are consistent across servers (same action verbs → same annotations)
**And** the audit results are documented and any discrepancies are corrected

### Story 8.6: Meta-Package (@iris-mcp/all)

As a user who wants all five servers,
I want a single package that installs everything,
So that I don't have to install and configure five packages individually.

**Acceptance Criteria:**

**Given** the iris-mcp-all package
**When** a user runs `npm install -g @iris-mcp/all`
**Then** all five server packages (@iris-mcp/dev, @iris-mcp/admin, @iris-mcp/interop, @iris-mcp/ops, @iris-mcp/data) are installed as dependencies

**Given** the iris-mcp-all package.json
**When** a developer inspects it
**Then** it lists all five servers as dependencies with synchronized version numbers
**And** the package has no source code of its own (pure meta-package)

**Given** the iris-mcp-all README
**When** a user views it
**Then** it explains the meta-package purpose and links to individual server documentation
**And** it shows MCP client configuration for running all five servers

## Epic 9: Tool Name Flattening for Anthropic API / Claude Desktop Compatibility

During beta testing prior to first npm publish, a user attempting to install the IRIS MCP v2 suite in Claude Desktop received *"tool name not valid"* errors. Research confirmed the root cause: the MCP specification permits dots in tool names (`^[a-zA-Z0-9._-]{1,128}$`), but the Anthropic Messages API `tools[].name` field uses a stricter regex (`^[a-zA-Z0-9_-]+$`) that rejects dots. Claude Desktop routes tool registrations through the Anthropic Messages API and rejects them at registration time. Claude Code silently rewrites dots to underscores in its `mcp__{server}__{tool}` prefix, which is why the defect was invisible during the development of Epics 1–8.

The epic flattens all 85 tool names from `iris.<domain>.<verb>` to `iris_<domain>_<verb>`, updates package READMEs and test suites to match, adds a regression-guard unit test that prevents the pattern from ever returning, creates a root CHANGELOG documenting the pre-release breaking change, and performs a live Claude Desktop smoke test to confirm the fix before npm publish.

**Scope:** Mechanical rename across `packages/*/src/tools/` and test files, regeneration of 5 package READMEs, new `tool-naming.test.ts` regression guard, `CHANGELOG.md` creation, clone-install banner update, and a live Claude Desktop compatibility smoke test.

**Out of scope:**
- Historical planning snapshots (product brief, implementation-readiness report, 2026-04-06 sprint-change-proposal, prior epic retrospectives) — frozen as point-in-time records
- Living planning artifacts (`architecture.md`, `prd.md`, `epics.md`) — **already updated by the analyst on 2026-04-09** as part of the Sprint Change Proposal, including a new "Tool Naming Convention" subsection in architecture.md
- Any tool capability or signature change
- Any rename beyond the dot-strip character swap (no server-scoping, no hyphens)

**Driving document:** [`sprint-change-proposal-2026-04-09.md`](sprint-change-proposal-2026-04-09.md)

### Story 9.0: Epic 8 Deferred Cleanup

*Runtime story created during the epic cycle, not planned in this document; its record is `_bmad-output/implementation-artifacts/9-0-epic-8-deferred-cleanup.md`. Heading added 2026-10-14 so `sprint_plan.py generate` keeps the tracker key `9-0-epic-8-deferred-cleanup` (sprint-change-proposal-2026-10-14-competitive-skills-distribution.md, section 4.2).*

### Story 9.1: Rename Tool Identifiers in Source and Tests

As a user of Claude Desktop or any MCP client that routes through the Anthropic Messages API,
I want all IRIS MCP v2 tool names to match `^[a-z0-9_]+$`,
So that the suite registers successfully without "tool name not valid" errors.

**Acceptance Criteria:**

**Given** all 36 tool definition files under `packages/*/src/tools/`
**When** a developer searches for the pattern `name:\s*"iris\.`
**Then** zero matches are returned
**And** all 85 tool definitions use the pattern `name: "iris_<domain>_<verb>"` with only lowercase ASCII letters, digits, and underscores

**Given** the iris-dev-mcp, iris-admin-mcp, iris-interop-mcp, iris-ops-mcp, and iris-data-mcp packages
**When** each package is built (`npm run build`)
**Then** TypeScript compilation succeeds with no errors
**And** each server's `tools/list` returns the expected count with the new flat names when connected via an MCP client

**Given** all test files under `packages/**/__tests__/**/*.test.ts`
**When** a developer searches for the pattern `iris\.[a-z]+\.[a-z]+` (excluding ObjectScript class/file references like `MyClass.cls`)
**Then** zero matches are returned
**And** all test assertions, mock fixtures, and `describe`/`it` block descriptions reference the new flat tool names

**Given** the full test suite
**When** `npm test` is run across the monorepo
**Then** all unit tests pass
**And** all integration tests pass
**And** no test was skipped or disabled to achieve this

**Given** the transformation is mechanical
**When** the pattern `iris\.([a-z_]+)\.([a-z_]+)` is replaced by `iris_$1_$2`
**Then** each of the 85 original tool names maps to exactly one new name with no collisions
**And** tool names remain unique across all 5 server packages

### Story 9.2: Documentation, CHANGELOG, and Regression Guard

As a developer maintaining the IRIS MCP v2 suite,
I want the package READMEs, CHANGELOG, and a regression-guard test to reflect the flat tool naming convention,
So that documentation is accurate and the dot-notation defect can never silently return.

**Acceptance Criteria:**

**Given** the 5 package README files (`packages/iris-dev-mcp/README.md`, `packages/iris-admin-mcp/README.md`, `packages/iris-interop-mcp/README.md`, `packages/iris-ops-mcp/README.md`, `packages/iris-data-mcp/README.md`)
**When** a developer searches each README for the pattern `iris\.[a-z]+\.[a-z]+`
**Then** zero matches are returned
**And** all tool tables, usage examples, and inline references use the flat underscore naming
**And** narrative content (installation, env vars, annotations descriptions) is unchanged except for the tool-name strings

**Given** the `packages/shared/src/__tests__/` directory
**When** a developer inspects the test file list
**Then** a new file `tool-naming.test.ts` exists
**And** the test iterates every tool registered across all 5 server packages
**And** the test asserts every `tool.name` matches `/^[a-z0-9_]{1,64}$/`
**And** the test asserts tool names are unique across the suite (no collisions)
**And** the test passes when run via `npm test`

**Given** the repository root
**When** a developer inspects the file list
**Then** a new `CHANGELOG.md` file exists
**And** its first entry documents the pre-release breaking change with the header "[Pre-release breaking change — 2026-04-09]"
**And** the entry explains the rename (`iris.doc.get` → `iris_doc_get`), the reason (Anthropic API / Claude Desktop compatibility), and the audience impact (Claude Desktop beta users affected, Claude Code users unaffected)

**Given** the root `README.md` pre-release banner
**When** a clone-install beta user reads it after pulling the latest
**Then** the banner includes a one-line note pointing at `CHANGELOG.md` for the breaking change

**Given** the bootstrap generator (`npm run gen:bootstrap`)
**When** the developer runs the generator after stories 9.1 and 9.2 are complete
**Then** the generator produces a diff on `packages/shared/src/bootstrap-classes.ts` that is either empty or contains only changes the developer understands and intends
**And** any non-empty diff is committed as part of Story 9.2

### Story 9.3: Pre-Publish Smoke Test and Beta-User Notification

As a release engineer,
I want a live Claude Desktop installation smoke test and a beta-user notification,
So that the first npm publish ships a suite that is verified to work on the platform that surfaced the original defect.

**Acceptance Criteria:**

**Given** a clean Claude Desktop installation with no prior IRIS MCP configuration
**When** a tester configures Claude Desktop with the iris-dev-mcp server using the config snippet from `docs/client-config/claude-desktop.md`
**And** restarts Claude Desktop
**Then** Claude Desktop loads the server without any "tool name not valid" errors
**And** all 20 iris-dev-mcp tools appear in Claude Desktop's tool list
**And** at least 3 tools can be invoked successfully end-to-end against a live IRIS instance (e.g., `iris_server_info`, `iris_doc_list`, `iris_sql_execute`)

**Given** the same Claude Desktop instance
**When** the tester configures it with all 5 servers (dev, admin, interop, ops, data)
**And** restarts Claude Desktop
**Then** all 5 servers load without errors
**And** the full tool count is visible (85 tools total)

**Given** the beta user who reported the original defect
**When** the tester (or the developer) notifies them that Epic 9 is complete
**Then** the notification points at the relevant CHANGELOG entry
**And** the notification explains that cloning the latest main branch and restarting Claude Desktop should resolve the error

**Given** the full monorepo test suite including the new `tool-naming.test.ts` regression guard
**When** the developer runs `npm test` from the repository root
**Then** all tests pass
**And** the new regression guard test is included in the run

**Given** all success criteria from this epic are met
**When** the developer confirms readiness for first npm publish
**Then** no Epic 9 work items remain open in `sprint-status.yaml`
**And** the path to `npm publish` for each package is unblocked

---

## Epic 10: Namespace Browsing and Bulk Export Tools (iris-dev-mcp)

**Goal**: Let AI clients survey a namespace at package granularity and pull code to disk in bulk, without paging through every document or falling back to raw SQL.

**Scope**: Two new tools in `@iris-mcp/dev`, one doc/rollup story. Both tools use only the Atelier REST API — no new `ExecuteMCPv2.*` classes, so the IRIS-side `BOOTSTRAP_VERSION` is unchanged and existing installs upgrade via `pnpm install && pnpm turbo run build` plus an MCP server restart.

**Functional Requirements (new)**:
- **FR-NEW-1** (package listing): Developer can enumerate the packages in a namespace at a configurable depth (1 = top-level, 2 = two-segment, etc.), optionally narrowed to a prefix, with the same filter surface as `iris_doc_list` (category, type, generated, modifiedSince, system inclusion).
- **FR-NEW-2** (bulk export): Developer can download the content of every document matching a filter (prefix, category, type, generated, modifiedSince) to a local directory, with an optional manifest of written files and error-tolerance controls.

**Stories**:
- 10.1 `iris_package_list` — package listing with depth + prefix
- 10.2 `iris_doc_export` — bulk download to disk
- 10.3 Documentation rollup (README suite + per-package + tool_support.md + CHANGELOG)
- 10.4 `iris_doc_export` response-envelope cap (post-merge bug-fix)
- 10.5 ObjectScript handler bug fixes (post-retro cleanup) — taskId filter, resource/role description
- 10.6 TypeScript + docs cleanup (post-retro polish) — generated flag on /modified/, README CSP symmetry

**Out of scope (deferred)**:
- Round-trip diffing (download → local edit → upload) — handled separately by existing `iris_doc_load` + editor tools.
- Incremental sync / snapshot manifests — deferred to a post-Epic-10 enhancement if demand materializes.

### Story 10.1: `iris_package_list` — Package Listing with Depth + Prefix

**As an** AI client or developer exploring an unfamiliar namespace,
**I want** to list the packages present at a chosen depth with the same filtering surface as `iris_doc_list`,
**so that** I can answer "what's in this namespace?" in one round trip without paginating every document or running raw SQL against `%Dictionary.ClassDefinition`.

**Acceptance Criteria**:

- **AC 10.1.1** — Tool registered as `iris_package_list` in `@iris-mcp/dev`. Flat underscore name per Epic 9 convention. Annotations: `readOnlyHint: true`, `idempotentHint: true`.
- **AC 10.1.2** — Input schema:
  - `depth` (number, optional, default 1) — how many dotted segments to roll up at. `1` = top-level packages, `3` = `Foo.Bar.Baz` rollup.
  - `prefix` (string, optional) — narrow to packages starting with this prefix (e.g., `"EnsLib"`). When combined with `depth`, returns sub-packages at `prefix.*...` up to `depth` segments past the prefix.
  - `category` (enum `CLS | RTN | CSP | OTH | *`, optional, default `*`) — same semantics as `iris_doc_list`.
  - `type` (string, optional) — file extension filter (`cls`, `mac`, `inc`, etc.).
  - `generated` (boolean, optional, default false) — include generated documents.
  - `system` (enum `true | false | only`, optional, default `false`) — controls whether IRIS system packages (`%*`) appear in the rollup:
      - `false` (default) — exclude system packages; only user/project code is counted
      - `true` — include both user/project and system packages
      - `only` — return system packages only (useful for inspecting what's available in `IRISLIB`, `HSLIB`, etc.)
    The filter is applied to the first dotted segment of each document name: a package starts with `%` → system.
  - `modifiedSince` (ISO 8601 string, optional) — when provided, only documents modified since this timestamp contribute to the rollup.
  - `namespace` (string, optional) — per-call namespace override.
- **AC 10.1.3** — Output shape:
  ```json
  {
    "packages": [
      { "name": "EnsLib", "docCount": 1322, "depth": 1 },
      { "name": "Ens",    "docCount":  450, "depth": 1 }
    ],
    "count": 79,
    "namespace": "USER",
    "depth": 1,
    "prefix": null,
    "totalDocs": 6552
  }
  ```
  `docCount` is the number of documents rolled up under that package entry; `totalDocs` is the grand total of documents scanned (before rollup). Rows sorted by `docCount` desc, then `name` asc.
- **AC 10.1.4** — Implementation walks the Atelier `docnames` endpoint using the existing paginated `IrisHttpClient` shape and aggregates client-side. No new IRIS-side endpoint. Pagination follows the same cursor pattern as `iris_doc_list`.
- **AC 10.1.5** — Unit tests in `packages/iris-dev-mcp/src/__tests__/packages.test.ts` cover: default (depth 1, no filters), depth 2 with prefix, system filter `false` / `true` / `only`, modifiedSince propagation, empty namespace, and the category/type combinations already in `list.test.ts`.
- **AC 10.1.6** — Tool description explicitly contrasts with `iris_doc_list` so AI clients pick the right tool: "Use `iris_package_list` when you want a structural overview; `iris_doc_list` when you want individual document names."
- **AC 10.1.7** — When the rollup would return more than 1000 package rows (rare but possible at very high depth), the response is capped and a `truncated: true` flag is returned alongside `limit: 1000`.

**Implementation Notes**:
- Location: new `packages/iris-dev-mcp/src/tools/packages.ts`. Register in `packages/iris-dev-mcp/src/tools/index.ts`.
- Reuses the `IrisHttpClient` in `@iris-mcp/shared` — no new transport code.
- The depth rollup uses `name.split(".").slice(0, depth).join(".")` keyed into a `Map<string, number>` for the count.
- `system: false` is the default because most AI-client questions are about user/project code, not IRIS internals — matches the intent of the `generated: false` default in `iris_doc_list`.

### Story 10.2: `iris_doc_export` — Bulk Download of Documents to Local Files

**As an** AI client or developer who needs a local working copy of IRIS code,
**I want** to download every document matching a filter to a local directory,
**so that** I can read, grep, diff, or version-control IRIS-side code without round-tripping each file through `iris_doc_get`.

**Acceptance Criteria**:

- **AC 10.2.1** — Tool registered as `iris_doc_export` in `@iris-mcp/dev`. Annotations: `readOnlyHint: false` (writes to local disk), `destructiveHint: false` (does not delete local files it didn't create), `idempotentHint: true` (re-running with same args overwrites files with the same content), `openWorldHint: false`.
- **AC 10.2.2** — Input schema (mirrors `iris_doc_list` filtering surface, inverts `iris_doc_load`'s destination):
  - `destinationDir` (string, **required**) — absolute local directory to write files into. Created if it doesn't exist.
  - `prefix` (string, optional) — narrow to documents whose name starts with this value (e.g., `"EnsLib"`, `"MyApp.Services"`). Empty/omitted means all matching documents in the namespace.
  - `category` (enum `CLS | RTN | CSP | OTH | *`, optional, default `*`).
  - `type` (string, optional) — file extension filter (e.g., `cls`, `inc`, `mac`, `int`).
  - `generated` (enum `true | false | both`, optional, default `false`) — `false` = source only, `true` = generated only, `both` = everything.
  - `system` (enum `true | false | only`, optional, default `false`) — same semantics as `iris_package_list`.
  - `modifiedSince` (ISO 8601 string, optional) — only export documents modified since this timestamp.
  - `namespace` (string, optional) — per-call namespace override.
  - `includeManifest` (boolean, optional, default `true`) — when true, write a `manifest.json` in `destinationDir` listing everything downloaded plus any skipped items with reasons.
  - `ignoreErrors` (boolean, optional, default `true`) — when true, per-document failures (long path, disk-full, encoding issues) are logged into the result and the batch continues. When false, the first error aborts the run.
  - `useShortPaths` (boolean, optional, default `false`) — on Windows, map each package segment to its first 8 characters to stay under MAX_PATH. Ignored on non-Windows. When used, the manifest records the mapping so the files can be round-tripped back to their full doc names on upload.
  - `overwrite` (enum `never | ifDifferent | always`, optional, default `ifDifferent`) — skip existing files when the content matches (fast re-sync), always overwrite, or never overwrite (refuse and note in skipped list).
  - `continueDownloadOnTimeout` (boolean, optional, default `true`) — when true, the download loop ignores the MCP request's cancellation/abort signal and runs to completion. Already-written files stay on disk; the manifest is written at the end. When false, cancellation aborts immediately and the tool returns `{ isError: true, partial: true }` with whatever had been exported. Useful when the client times out waiting for the response but you still want the download to finish on disk.
- **AC 10.2.3** — Path mapping: dots-as-directories. `EnsLib.HTTP.GenericService.cls` → `<destinationDir>/EnsLib/HTTP/GenericService.cls`. The helper comes from the shared dev-mcp module alongside `filePathToDocName` / `extractBaseDir` (extract the inverse function during this story so `iris_doc_load` and `iris_doc_export` stay in lockstep).
- **AC 10.2.4** — Output shape:
  ```json
  {
    "destinationDir": "C:/dev/iris-export",
    "namespace": "USER",
    "filtersApplied": { "prefix": "EnsLib", "category": "CLS", "system": false, "generated": "false" },
    "total": 1322,
    "exported": 1319,
    "skipped": 3,
    "skippedItems": [
      {
        "docName": "EnsLib.Some.Deeply.Nested.Package.ReallyLongClassName.cls",
        "reason": "ENAMETOOLONG: local path exceeds 260 characters on Windows",
        "hint": "Rerun with useShortPaths: true, or enable Windows long-path support in the registry (LongPathsEnabled)."
      }
    ],
    "manifest": "C:/dev/iris-export/manifest.json",
    "durationMs": 18432
  }
  ```
  When `ignoreErrors: false` and a failure occurs, the tool returns `isError: true` with the first failure's details and a `partial: true` flag — files already written are left on disk.
- **AC 10.2.5** — `manifest.json` shape (when `includeManifest: true`):
  ```json
  {
    "namespace": "USER",
    "exportedAt": "2026-04-20T14:22:09Z",
    "filtersApplied": { "prefix": "EnsLib", "category": "CLS" },
    "files": [
      { "docName": "EnsLib.HTTP.GenericService.cls", "localPath": "EnsLib/HTTP/GenericService.cls", "bytes": 14582, "modifiedOnServer": "2025-06-04T18:37:28Z" }
    ],
    "skipped": [ /* same shape as in AC 10.2.4 */ ],
    "shortPathMap": null
  }
  ```
  When `useShortPaths: true`, `shortPathMap` is `{ "EnsLib/HTTP/GenericService.cls": "EnsLib/HTTP/GenericSe.cls" }` (original → shortened) so `iris_doc_load` can reconstruct the real doc name on re-upload.
- **AC 10.2.6** — Implementation uses Atelier `GET /docnames` to enumerate (same machinery as `iris_doc_list`) and `GET /doc/{name}` per file for content. Parallelism: fetch up to 4 documents concurrently with a bounded promise queue — streaming per-file writes to disk, no in-memory buffering of the whole batch.
- **AC 10.2.7** — When the resolved filter matches zero documents, the tool returns a successful empty result (`total: 0, exported: 0`) with no manifest written. Not an error.
- **AC 10.2.8** — Unit tests in `packages/iris-dev-mcp/src/__tests__/export.test.ts` cover: small batch success, large batch pagination, `ignoreErrors` true vs false on injected failure, `overwrite: ifDifferent` skip path, `useShortPaths` mapping, manifest structure, and path traversal safety (reject `..` in `destinationDir` or mapped paths).
- **AC 10.2.9** — Progress and cancellation:
  - While the export loop runs, the tool emits MCP `notifications/progress` messages with `progress: exported, total: <total>` at least every **50 files or 2 seconds**, whichever comes first. Clients that honor progress notifications keep the connection alive and show the running count.
  - Cancellation semantics depend on `continueDownloadOnTimeout`:
    - `true` (default) — detach the download from the request's `AbortSignal`. Cancellation does not stop the loop. The tool's eventual return is still sent (best-effort — client may have closed the stream). The manifest at `destinationDir/manifest.json` is the authoritative record of what completed.
    - `false` — honor the `AbortSignal`. Stop the current in-flight `iris_doc_get`, finalize the partial manifest (with `"aborted": true`), return `isError: true, partial: true`.
  - In both modes, a final `manifest.json` is written even on cancellation/error so the caller can recover and resume (`overwrite: ifDifferent` makes re-running cheap).

**Implementation Notes**:
- Location: new `packages/iris-dev-mcp/src/tools/export.ts`. Register in `packages/iris-dev-mcp/src/tools/index.ts`.
- Extracts a shared `docNameToFilePath(docName, basePath, { useShortPaths })` helper — inverse of `filePathToDocName` in `load.ts`. Both helpers live in one spot so the round-trip stays symmetric.
- **Security**: `destinationDir` must be validated — reject if the resolved absolute path contains `..` segments after normalization, or if a mapped doc name (via `useShortPaths`) would write outside `destinationDir`. Mirror the defensive approach in existing `iris_doc_load`.
- **Windows long-path hint**: only emit when `process.platform === "win32"` and the error is `ENAMETOOLONG` or path length exceeds 260.
- **Cancellation detachment**: when `continueDownloadOnTimeout: true`, the handler spawns the download loop with a *new* `AbortController` it owns, rather than passing the request's `ctx.signal` down to `fetch`. This decouples the loop's lifecycle from the request's. The handler still returns a response promise so clients that *are* still listening get the summary; clients that gave up get nothing, but the disk state is correct.
- **Progress emission**: use the MCP SDK's `ctx.sendProgress?.({ progress, total })` helper if available (check `@modelcontextprotocol/sdk` version in `packages/shared`). If the SDK doesn't expose a progress helper, wrap the transport call the same way existing tools batch output. Keep progress calls cheap — don't `JSON.stringify` the full manifest on each tick.
- **Manifest safety on interruption**: write `manifest.json` with a temp name (`.manifest.json.tmp`) during the loop, rename to `manifest.json` on success. If a prior interrupted run left `manifest.json.tmp`, the next `iris_doc_export` invocation can read it to understand what finished and skip via `overwrite: ifDifferent`.

### Story 10.3: Documentation Rollup — README Suite + Per-Package + tool_support.md + CHANGELOG

**As a** user evaluating or upgrading the IRIS MCP Server Suite,
**I want** the new tools documented consistently across the suite and per-package READMEs, the API catalog, and the changelog,
**so that** I can discover, choose, and use them the same way I would any pre-existing tool — and so that existing `@iris-mcp/dev` installs know what the upgrade brings.

**Acceptance Criteria**:

- **AC 10.3.1** — [README.md](../../README.md) (suite-level):
  - Update the `@iris-mcp/dev` row of the Servers table so the tool count reflects the new total (`21` → `23`).
  - Update the bullet description of `@iris-mcp/dev` to mention "package browsing and bulk export" alongside the existing "document CRUD, compilation, …".
  - No other changes — the suite README stays high-level.
- **AC 10.3.2** — [packages/iris-dev-mcp/README.md](../../packages/iris-dev-mcp/README.md):
  - Add `iris_package_list` and `iris_doc_export` to the tool catalog table, in the same column format as the existing rows (Tool / Description / Key Parameters / Annotations).
  - Add two `<details>` example blocks in the "Tool Examples" section, one per tool, showing a realistic input + expected output. For `iris_doc_export`, show both the happy-path result and the skipped-item + manifest shape.
  - Update any "Tools: N" count callouts in the package README to the new number.
- **AC 10.3.3** — [tool_support.md](../../tool_support.md):
  - Add two rows to the `@iris-mcp/dev` table. Both are 🟦 Atelier:
    - `iris_package_list` → `GET /docnames/{cat}/{type}` (aggregated client-side)
    - `iris_doc_export` → `GET /docnames/{cat}/{type}` + `GET /doc/{name}` (bulk)
  - Update the per-table "**Mix:**" line: `15 Atelier · 6 ExecuteMCPv2 · 0 other` → `17 Atelier · 6 ExecuteMCPv2 · 0 other`.
  - Update the "Suite-wide rollup" section totals if it sums Atelier/ExecuteMCPv2 counts.
  - Update the `@iris-mcp/dev` heading count: `(21)` → `(23)`.
- **AC 10.3.4** — [CHANGELOG.md](../../CHANGELOG.md):
  - New `## [Pre-release — 2026-04-20]` entry (or extend the existing 2026-04-20 bug-fix entry with an `### Added` section).
  - Call out that the change is TypeScript-only — no `BOOTSTRAP_VERSION` bump, no ObjectScript redeploy on existing installs.
- **AC 10.3.5** — Discoverability linking in tool descriptions: the `iris_doc_list` and `iris_doc_get` tool descriptions each get a single sentence pointing to the new tool for bulk use cases. E.g., `iris_doc_list`: "For a structural overview at package granularity, see `iris_package_list`." `iris_doc_get`: "To pull many documents at once, see `iris_doc_export`."
- **AC 10.3.6** — Cross-reference check: grep the repo for any document listing tool counts per package (beyond the three files above) and update as found. Known candidates: `_bmad-output/planning-artifacts/prd.md` (FR numbering), `packages/iris-mcp-all/README.md`. Do NOT update `_bmad-output/implementation-artifacts/*` — those are historical sprint logs.

**Implementation Notes**:
- This story lands as the final commit of Epic 10, after 10.1 and 10.2 are merged.
- No code change; pure docs. Lands in one commit.
- PR description should link to Stories 10.1 and 10.2 so the doc delta is reviewable against the tool implementations.

### Story 10.4: `iris_doc_export` response-envelope cap (post-merge bug-fix)

**As an** AI client calling `iris_doc_export` against a namespace with many per-file failures,
**I want** the response envelope to stay under the MCP token cap,
**so that** I can read the exporter's return value even when `skippedItems` is large (e.g., a `%SYS` export where the 2,174 CSP static-asset 404s blow past 560 KB).

**Trigger**: Discovered 2026-04-20 during a post-Epic-10 stress test — exporting all of `%SYS` produced a 559,724-character response that exceeded the MCP token cap. The caller could not read the result; the on-disk manifest was still correct and authoritative. Same defect class as the `iris_task_history` pagination fix landed in the 2026-04-19 bug-fix pass. See [sprint-change-proposal-2026-04-20-story-10-4.md](sprint-change-proposal-2026-04-20-story-10-4.md) for the full trigger analysis.

**Acceptance Criteria**:

- **AC 10.4.1** — Response envelope's `skippedItems[]` is capped at **50 entries** (chosen to stay well under the MCP token cap even for long doc-name + reason strings).
- **AC 10.4.2** — When the cap is hit, the response gains a `skippedItemsTruncated: true` field and the first `content[0].text` line prefixes the summary with "`N skipped items; showing first 50. Full list in manifest.json`". When the cap is not hit, `skippedItemsTruncated` is absent (not `false`) — matches existing `truncated` pattern from `iris_package_list` AC 10.1.7.
- **AC 10.4.3** — `manifest.json` stays **uncapped**. The manifest is the authoritative record of what was exported and what was skipped; capping the manifest would defeat its purpose. Verified via a test case.
- **AC 10.4.4** — The `iris_doc_export` tool `description` field (zod schema) gains one sentence flagging the CSP static-asset asymmetry: *"Note: some namespaces include CSP static assets (e.g., `/csp/.../*.css`) in docnames but return 404 on fetch — pass `category: \"CLS\"` or `\"RTN\"` to exclude them."* This keeps the tool self-documenting for AI clients that don't read the README.
- **AC 10.4.5** — Unit tests in `packages/iris-dev-mcp/src/__tests__/export.test.ts` cover:
  - **Large skipped list (>50 items)** — response includes first 50 + `skippedItemsTruncated: true`; manifest is NOT truncated (contains all items).
  - **Small skipped list (≤50 items)** — response includes all items; `skippedItemsTruncated` is absent.
  - Both tests use injected per-file failures (same mock pattern as existing `ignoreErrors` tests in the file).
- **AC 10.4.6** — CHANGELOG.md gets a short entry appended to the existing `## [Pre-release — 2026-04-20]` section (NOT a new date block — this landed the same day as the Epic 10 rollup): under a new `### Fixed` subheading inside the 2026-04-20 entry, one bullet pointing at the response-cap fix.
- **AC 10.4.7** — Build + tests + lint green. `pnpm turbo run build --filter=@iris-mcp/dev`, `pnpm turbo run test --filter=@iris-mcp/dev` (target: **269/269** = 267 baseline + 2 new), `pnpm turbo run lint --filter=@iris-mcp/dev`.

**Tasks / Subtasks**:

- [ ] **Task 1**: Cap `skippedItems[]` in response
  - [ ] In `packages/iris-dev-mcp/src/tools/export.ts`, after the worker pool finishes and before the response is assembled, compute `skippedItemsTruncated = allSkipped.length > RESPONSE_SKIPPED_CAP` (new `const RESPONSE_SKIPPED_CAP = 50;` at module top).
  - [ ] Response uses `allSkipped.slice(0, RESPONSE_SKIPPED_CAP)`; manifest still uses `allSkipped` (the full array).
  - [ ] Add `skippedItemsTruncated: true` to the response ONLY when the cap is hit. Omit the field otherwise (don't set `false`).
  - [ ] Update the `text` content line: if truncated, prefix with `N skipped items; showing first 50. Full list in manifest.json`.

- [ ] **Task 2**: Tool description update (AC 10.4.4)
  - [ ] Append the CSP-asymmetry sentence to the tool's zod `description` string.
  - [ ] Keep it to one sentence — AI clients read this inline; don't bloat it.

- [ ] **Task 3**: Unit tests (AC 10.4.5)
  - [ ] Add two `it` cases in `export.test.ts`. Mock `IrisHttpClient` to return 60 failed GETs, assert response has 50 items + `skippedItemsTruncated: true`; assert `manifest.skipped.length === 60`.
  - [ ] Mirror test for 10 failed GETs: response has 10 items, NO `skippedItemsTruncated` field.

- [ ] **Task 4**: CHANGELOG (AC 10.4.6)
  - [ ] Append a `### Fixed` subheading inside the existing 2026-04-20 section (the Added section stays above it). One bullet.

- [ ] **Task 5**: Build + validate (AC 10.4.7)

**Implementation Notes**:
- Same pattern as the `iris_task_history` fix from 2026-04-19: server-side cap, `truncated` signal, authoritative full list lives elsewhere (there: `total` vs `count`; here: `manifest.json` vs inline `skippedItems`).
- No changes to `docs/` or per-package READMEs — the README's CSP-asymmetry note was landed manually during the bug-discovery session (not part of this story's commit). The CHANGELOG entry can reference it.
- No `BOOTSTRAP_VERSION` change.

**Out of scope**:
- Capping `files[]` in the response — this is the happy-path list; if someone exports 10k files successfully they still want to see counts (not individual entries). `files[]` is already fine because the response doesn't include per-file paths by default; only counts. (Verify this assumption during implementation — if `files[]` is in the response envelope, also cap it at 50 and note `filesTruncated`.)
- Configurable cap value — 50 is a sensible default; adding a `responseMaxSkipped` parameter is speculative and can be added later if demand shows up.

### Story 10.5: ObjectScript handler bug fixes (post-retro cleanup)

**As a** developer using `iris_task_history`, `iris_resource_manage`, or `iris_role_manage`,
**I want** the documented input parameters to actually work,
**so that** I can filter task history by task ID and create resources/roles with descriptions, instead of silently getting unfiltered results or hitting `<UNDEFINED>` errors.

**Trigger**: Two pre-Epic-10 defects in our `ExecuteMCPv2.REST.*` handlers, surfaced during the 2026-04-19 manual retest pass and documented in [docs/known-bugs-2026-04-20.md](../../docs/known-bugs-2026-04-20.md). Epic 10 retro Action Items #1 and #2. See [sprint-change-proposal-2026-04-20-stories-10-5-and-10-6.md](sprint-change-proposal-2026-04-20-stories-10-5-and-10-6.md) for the full trigger analysis.

**Acceptance Criteria**:

- **AC 10.5.1** — `iris_task_history` with `taskId: <id>` filters to that task only. The `TaskHistory()` classmethod in [src/ExecuteMCPv2/REST/Task.cls](../../src/ExecuteMCPv2/REST/Task.cls) selects `%SYS.Task.History:TaskHistoryForTask(Task)` named query (line 148 of `%SYS.Task.History.cls`) when `tTaskId` is set, and the existing `TaskHistoryDetail(NULL)` query when `tTaskId` is empty. Existing pagination/cap behavior unchanged.
- **AC 10.5.2** — Field-name extraction in `TaskHistory()` works against BOTH named queries (the ROWSPECs differ in column order but both expose the field names the handler reads via `tRS.Get("Task Name")`, `tRS.Get("Task")`, etc.). Verify by inspection of `%SYS.Task.History.cls` ROWSPECs at lines 148 and 170.
- **AC 10.5.3** — `iris_resource_manage create` with a `description` argument succeeds. The `ResourceManage()` classmethod in [src/ExecuteMCPv2/REST/Security.cls](../../src/ExecuteMCPv2/REST/Security.cls) calls `Security.Resources.Create(tName, tDescription, tPublicPermission)` with positional scalars (extracted via `$Get(tProps("Description"))` etc.), NOT `Create(tName, .tProps)` with a byref array. The byref-array call pattern is correct for `Modify` and `Get` (which take `ByRef Properties`), but `Create` takes `Description As %String` as positional arg #2.
- **AC 10.5.4** — `iris_role_manage create` with a `description` argument succeeds. Same fix pattern as AC 10.5.3 applied to `RoleManage()` calling `Security.Roles.Create()` — verify the exact positional argument order in `%SYS:Security.Roles.cls` before fixing (likely `Name, Description, Resources, GrantedRoles` per IRIS conventions, but confirm from the actual class signature).
- **AC 10.5.5** — Unit tests added:
  - In [packages/iris-ops-mcp/src/__tests__/task.test.ts](../../packages/iris-ops-mcp/src/__tests__/task.test.ts): assert handler URL/payload includes the `taskId` query param when set, and confirm the handler's invocation pattern picks the filtered query path. Mock the underlying SQL response shape.
  - In [packages/iris-admin-mcp/src/__tests__/resource.test.ts](../../packages/iris-admin-mcp/src/__tests__/resource.test.ts) and [packages/iris-admin-mcp/src/__tests__/role.test.ts](../../packages/iris-admin-mcp/src/__tests__/role.test.ts): assert `create` with `description` resolves successfully against the mocked IRIS response. (The bug is at the IRIS API call layer; the mock at the HTTP layer doesn't directly simulate it, but the new tests document expected behavior and will catch regressions if anyone reverts the byref pattern.)
- **AC 10.5.6** — Live verification (post-bootstrap-upgrade): re-run the reproductions in [docs/known-bugs-2026-04-20.md](../../docs/known-bugs-2026-04-20.md). `iris_task_history({ taskId: <real-id>, maxRows: 10 })` returns only rows for that task (use a known task from `iris_task_list`). `iris_resource_manage({ action: "create", name: "MCPTestStory105", description: "test" })` succeeds. Same for `iris_role_manage`. Clean up created assets after verification.
- **AC 10.5.7** — `BOOTSTRAP_VERSION` bumps to a new hash; existing installs auto-upgrade via the version-stamped probe on next MCP server restart. The upgrade redeploys + recompiles all 13 handler classes per the standard auto-upgrade flow.
- **AC 10.5.8** — CHANGELOG.md gets two new bullets appended to the existing `## [Pre-release — 2026-04-20]` `### Fixed` section. Each bullet references the relevant `src/ExecuteMCPv2/REST/*.cls` file and the issue. Suggested wording:
  - "**`iris_task_history` taskId filter now actually filters** ([src/ExecuteMCPv2/REST/Task.cls](src/ExecuteMCPv2/REST/Task.cls)) — handler was using the unparameterized `%SYS.Task.History:TaskHistoryDetail` named query and silently passing `tTaskId` to it, which IRIS ignored. Now selects `TaskHistoryForTask(Task)` when filtering."
  - "**`iris_resource_manage` and `iris_role_manage` `create` with `description` no longer crash** ([src/ExecuteMCPv2/REST/Security.cls](src/ExecuteMCPv2/REST/Security.cls)) — handlers were passing a byref array where `Security.Resources.Create` and `Security.Roles.Create` expect positional scalars. Now extracts `Description` (and `PublicPermission`/`Resources`/`GrantedRoles` as appropriate) from the props array and passes positionally."
- **AC 10.5.9** — Build + tests + lint green: `pnpm turbo run build`, `pnpm turbo run test`, `pnpm turbo run lint` (no new warnings on touched files). Target test count growth: ~3 new tests across `task.test.ts`, `resource.test.ts`, `role.test.ts`.

**Tasks / Subtasks**:

- [ ] **Task 1**: Fix `TaskHistory()` in `src/ExecuteMCPv2/REST/Task.cls` (AC 10.5.1, 10.5.2)
  - [ ] Replace the unconditional `Set tRS = ##class(%ResultSet).%New("%SYS.Task.History:TaskHistoryDetail")` with a conditional that picks `TaskHistoryForTask` when `tTaskId '= ""`.
  - [ ] Verify ROWSPEC field names by reading `%SYS.Task.History.cls` lines 148 and 170 (both exposed in the local export at `irissys/%SYS/Task/History.cls` from the Story 10.2 stress-test export). Both queries provide `Task Name`, `Last Start`, `Completed`, `Status`, `Result`, `NameSpace`, `Task`, `Username` — confirm via inspection.
- [ ] **Task 2**: Fix `ResourceManage()` in `src/ExecuteMCPv2/REST/Security.cls` (AC 10.5.3)
  - [ ] In the `create` branch (around line 660), change `Set tSC = ##class(Security.Resources).Create(tName, .tProps)` to extract scalars first: `Set tDescription = $Get(tProps("Description"))`, `Set tPublicPermission = $Get(tProps("PublicPermission"))`, then `Set tSC = ##class(Security.Resources).Create(tName, tDescription, tPublicPermission)`.
  - [ ] Leave `Modify` branch alone — it's already correct (Modify takes `ByRef Properties` per `%SYS:Security.Resources.cls`).
- [ ] **Task 3**: Fix `RoleManage()` in `src/ExecuteMCPv2/REST/Security.cls` (AC 10.5.4)
  - [ ] First, read `%SYS:Security.Roles.cls` `Create` signature to confirm positional argument order (the local export at `irissys/%SYS/Security/Roles.cls` has it).
  - [ ] In the `create` branch, change `Set tSC = ##class(Security.Roles).Create(tName, .tProps)` to extract scalars and call positionally per the confirmed signature.
- [ ] **Task 4**: Unit tests (AC 10.5.5)
  - [ ] Add `it("includes taskId param in URL when set")` to `packages/iris-ops-mcp/src/__tests__/task.test.ts`.
  - [ ] Add `it("creates resource with description without error")` to `packages/iris-admin-mcp/src/__tests__/resource.test.ts`.
  - [ ] Add `it("creates role with description without error")` to `packages/iris-admin-mcp/src/__tests__/role.test.ts`.
- [ ] **Task 5**: Deploy + bootstrap version bump (AC 10.5.7)
  - [ ] Run `npm run gen:bootstrap` after the .cls changes — verifies BOOTSTRAP_VERSION hash changes.
  - [ ] Run `pnpm turbo run build` — picks up the new `bootstrap-classes.ts`.
- [ ] **Task 6**: Live verification (AC 10.5.6)
  - [ ] Deploy via `iris_doc_load src/ExecuteMCPv2/REST/Tas*.cls` + `iris_doc_load src/ExecuteMCPv2/REST/Sec*.cls`, then compile via `iris_doc_compile`.
  - [ ] Reproduce the bugs per [docs/known-bugs-2026-04-20.md](../../docs/known-bugs-2026-04-20.md) — both should now resolve cleanly.
  - [ ] Clean up `MCPTestStory105` resource/role.
- [ ] **Task 7**: CHANGELOG (AC 10.5.8)
  - [ ] Two new bullets in the existing 2026-04-20 `### Fixed` section.
- [ ] **Task 8**: Build + validate (AC 10.5.9)

**Implementation Notes**:
- Same `BOOTSTRAP_VERSION`-bump auto-upgrade pattern as Story 10.4. Existing installs pick up the fix on next MCP server restart.
- Both bugs were detected via the 2026-04-19 retest pass that landed the `IrisApiError.message` enrichment. Without that earlier fix, these would still be hidden behind generic "IRIS reported errors" messages.

**Out of scope**:
- Item 3 (`generated` flag on `/modified/`) and Item 7 (README symmetry) → Story 10.6.
- Other deferred items from the Epic 10 retro: #4 (digit-prefixed package rows), #5 (.manifest.json.tmp leak), #8 (iris_doc_search synthetic-corpus test), #10 (ctx.ensureNamespacePrereq helper) — all COSMETIC or deliberately deferred per retro recommendation.

### Story 10.6: TypeScript + docs cleanup (post-retro polish)

**As a** developer using `iris_doc_list` or `iris_package_list` with `modifiedSince` and a `generated` filter,
**I want** the `generated` flag to actually be honored on the `/modified/{ts}` Atelier branch,
**so that** I get the same filtering behavior whether I'm asking "all docs" or "docs modified since X".

**As a** developer using `iris_package_list` against system namespaces,
**I want** the README to flag the CSP static-asset asymmetry the same way it flags it for `iris_doc_export`,
**so that** I know to pass `category: "CLS"` to avoid the noise.

**Trigger**: Epic 10 retro Action Items #3 and #7. Item #3 was originally surfaced as a deferred LOW from the Story 10.1 code review (in [_bmad-output/implementation-artifacts/deferred-work.md](../../_bmad-output/implementation-artifacts/deferred-work.md)) — the inconsistency was inherited from `iris_doc_list`. Item #7 is the README symmetry follow-up from Story 10.4's CSP-asymmetry note.

**Acceptance Criteria**:

- **AC 10.6.1** — In [packages/iris-dev-mcp/src/tools/packages.ts](../../packages/iris-dev-mcp/src/tools/packages.ts) and [packages/iris-dev-mcp/src/tools/doc.ts](../../packages/iris-dev-mcp/src/tools/doc.ts), the `/modified/{ts}` URL gets `generated=1` or `generated=0` as a query param when the user-provided value is set. Both tools' handlers should set this on BOTH the `/docnames/` branch (already correct in both) AND the `/modified/{ts}` branch (currently missing in both). When `generated` is undefined, do NOT add the param (preserves Atelier's default behavior on both branches).
- **AC 10.6.2** — Unit tests in [packages/iris-dev-mcp/src/__tests__/packages.test.ts](../../packages/iris-dev-mcp/src/__tests__/packages.test.ts) and [packages/iris-dev-mcp/src/__tests__/doc.test.ts](../../packages/iris-dev-mcp/src/__tests__/doc.test.ts) — add tests that assert when `modifiedSince` AND `generated` are both set, the constructed URL contains BOTH the `/modified/<encoded-ts>` path AND the `generated=1` (or `0`) query param. Also assert when `generated` is omitted, the param is absent.
- **AC 10.6.3** — In [packages/iris-dev-mcp/README.md](../../packages/iris-dev-mcp/README.md), the `iris_package_list` `<details>` example block (or its surrounding context) gains a CSP-asymmetry note mirroring the existing one on `iris_doc_export`. Suggested wording:
  > **Note on CSP static assets in system namespaces.** Atelier lists static web files (CSS, JS, images under `/csp/.../`) in `docnames` but they don't behave like normal classes in the rollup — `iris_package_list` buckets them under a synthetic `(csp)` package row to avoid polluting the class-package view. To exclude CSP entirely, pass `category: "CLS"` (classes only) or `category: "RTN"` (routines + include files only).
- **AC 10.6.4** — Build + tests + lint green: `pnpm turbo run build`, `pnpm turbo run test`, `pnpm turbo run lint`. Target test count growth: ~4 new tests in `packages.test.ts` and `doc.test.ts` (2 each: `generated=true` + `generated=false`, with `modifiedSince`).
- **AC 10.6.5** — TypeScript-only change. **No `BOOTSTRAP_VERSION` bump.** Existing installs upgrade via `pnpm install && pnpm turbo run build` + MCP server restart.

**Tasks / Subtasks**:

- [ ] **Task 1**: Fix `iris_doc_list` `/modified/` branch (AC 10.6.1)
  - [ ] In `packages/iris-dev-mcp/src/tools/doc.ts` `docListTool` handler, find the `if (modifiedSince) {…}` block (around line 407). Currently it builds `path = atelierPath(…, "modified/{ts}")` without query params.
  - [ ] After path construction, build `URLSearchParams` and add `generated=1/0` if `generated !== undefined`. Append as `?` query string if the params have any entries.
  - [ ] Mirror the pattern from the `/docnames/` branch (around line 421) which already does this correctly.
- [ ] **Task 2**: Fix `iris_package_list` `/modified/` branch (AC 10.6.1)
  - [ ] Same fix in `packages/iris-dev-mcp/src/tools/packages.ts` — locate the `modifiedSince` branch (mirror the pattern in `doc.ts`).
- [ ] **Task 3**: Unit tests (AC 10.6.2)
  - [ ] Add 2 tests in `packages/iris-dev-mcp/src/__tests__/doc.test.ts`: `it("propagates generated=1 to /modified/ branch")` and `it("propagates generated=0 to /modified/ branch")`. Also confirm the omit case via the existing `modifiedSince` test (assert URL does NOT contain `generated=`).
  - [ ] Same 2 tests in `packages.test.ts`.
- [ ] **Task 4**: README CSP-symmetry note (AC 10.6.3)
  - [ ] Find the `iris_package_list` `<details>` example block in `packages/iris-dev-mcp/README.md`. Append the CSP note as a `> **Note**` blockquote inside the `<details>` block, after the example output.
  - [ ] Cross-reference with the existing CSP note on `iris_doc_export` for tone and content consistency.
- [ ] **Task 5**: Build + validate (AC 10.6.4)

**Implementation Notes**:
- TypeScript-only; no `BOOTSTRAP_VERSION` change. The `iris_doc_list` fix is technically a separate bug (pre-existing, deferred from Story 10.1 code review) but is symmetric and trivial to fix at the same time as `iris_package_list`. Doing both in one shot avoids a future stand-alone story for the same one-line fix in `doc.ts`.
- No CHANGELOG entry strictly required — both items are minor symmetry fixes, not user-facing functional changes worth a separate `### Fixed` bullet. Optional one-line bullet OK at dev agent's discretion: "minor symmetry fixes to `iris_doc_list` and `iris_package_list` `generated` flag handling on the `/modified/` branch + README note for `iris_package_list` CSP behavior".
- README CSP note targets the `<details>` example block to keep the note discoverable next to working code.

**Out of scope**:
- Items 4, 5, 6, 8, 9, 10 from Epic 10 retro action items — all deferred per retro recommendation, none touch this story's surface.

## Epic 11: Post-Publish Bug Fix Batch (IRIS MCP Server Suite)

**Goal**: Fix the 16 defects identified in the 2026-04-21 comprehensive test pass before first npm publish.

**Scope**: Correctness fixes across `src/ExecuteMCPv2/REST/*.cls` handlers and `packages/*/src/tools/*.ts` files. One `BOOTSTRAP_VERSION` bump at end of Story 11.3 covers all ObjectScript edits from Stories 11.1–11.3 in a single auto-upgrade. Inline CHANGELOG + README updates per story — no standalone documentation rollup story because Epic 11 adds zero new tools.

**Bugs addressed**: See [sprint-change-proposal-2026-04-21.md](sprint-change-proposal-2026-04-21.md) for full bug list. 16 bugs across `iris-dev-mcp`, `iris-admin-mcp`, `iris-data-mcp`, `iris-ops-mcp` (server-side in `ExecuteMCPv2.REST.*` for most; TypeScript tool logic for the rest).

**Stories**:
- 11.1 ObjectScript error envelope & sanitization — Bugs #1, #8, #11
- 11.2 Security handler completeness — Bugs #3, #4, #5, #6 (server side), #10, #12. **Breaking (pre-release)**: SSL `protocols` field replaced by `tlsMinVersion` / `tlsMaxVersion`.
- 11.3 Database / metrics / config accuracy + `BOOTSTRAP_VERSION` bump + live verification — Bugs #2, #9, #15
- 11.4 TypeScript tool fixes (non-bootstrap) — Bugs #6 (TS surface), #7, #13, #14, #16

**Out of scope (deferred)**:
- Arabic `خطأ` error-text prefix (IRIS server-side locale `araw` issue; tool-level fix is cosmetic and not worth complicating `Utils.SanitizeError`).
- All Epic 10 retro deferred items (digit-prefixed package rows, `.manifest.json.tmp` leak, synthetic-corpus tests for `iris_doc_search`, `ctx.ensureNamespacePrereq` helper) — unchanged from Epic 10.

### Story 11.1: ObjectScript error envelope & sanitization

**As an** AI client or developer calling `iris_execute_command` or any handler that may propagate an error,
**I want** error responses to be structured JSON with a clear single-wrapped status message,
**so that** I can read the actual error text and react to it instead of hitting an opaque "non-JSON response" crash or a doubly-wrapped `خطأ #5001: خطأ #5001:` chain.

**Trigger**: 2026-04-21 comprehensive test pass. See [sprint-change-proposal-2026-04-21.md](sprint-change-proposal-2026-04-21.md) Bugs #1, #8, #11.

**Acceptance Criteria**:

- **AC 11.1.1** — `iris_execute_command` with any runtime error (bad syntax like `Write "unterminated`, runtime exception like `Set x=1/0`, `<CLASS DOES NOT EXIST>` from `Do ##class(Bad.NonExistent).Method()`) returns a structured JSON error envelope with `isError: true` and a human-readable error text — NOT "IRIS returned a non-JSON response for POST /api/executemcp/v2/command." The `Execute()` classmethod in [src/ExecuteMCPv2/REST/Command.cls](../../src/ExecuteMCPv2/REST/Command.cls) wraps the command-execution body in the same try/catch + `RenderResponseBody(##class(ExecuteMCPv2.Utils).SanitizeError(…))` pattern already used in `Command:ClassMethod()` (for `iris_execute_classmethod`) — the structure is already proven; the defect is that `Execute()` doesn't follow it.
- **AC 11.1.2** — The `SanitizeError()` classmethod in [src/ExecuteMCPv2/Utils.cls](../../src/ExecuteMCPv2/Utils.cls) no longer produces doubly-wrapped error codes. Before: `خطأ #5001: خطأ #5001: Failed to change password for user 'X'`. After: `خطأ #5001: Failed to change password for user 'X'` (single-wrapped). Fix: before prepending a status prefix, strip a leading `^(ERROR|خطأ)\s+#\d+:\s*` from the existing error text so the prefix is only added once.
- **AC 11.1.3** — `iris_user_password action:"validate"` with any candidate password no longer over-redacts the error message. Before: candidate `a` → `"P***ssword does not m***tch length or p***ttern requirements"`. After: candidate `a` → `"Password does not match length or pattern requirements"` (original message intact). Fix: the `SanitizePasswordError()` (or whatever helper is doing the replacement in [src/ExecuteMCPv2/REST/Security.cls](../../src/ExecuteMCPv2/REST/Security.cls) `UserPassword` classmethod) must not do a blind `$Replace()` of the candidate password substring in the *IRIS-returned* error text. Acceptable: redact the candidate password only if it appears in a request-echo field (which we don't return anyway). Simpler acceptable fix: skip the redaction entirely for validate-mode error messages — the client already knows what they sent.
- **AC 11.1.4** — Unit tests added:
  - `packages/iris-dev-mcp/src/__tests__/execute.test.ts` — assert that when the mocked `/api/executemcp/v2/command` endpoint returns a `5xx` with a JSON error body, the tool returns a structured error content block with the status text (exercises the shape; exercises the envelope, not the in-IRIS try/catch).
  - `packages/iris-admin-mcp/src/__tests__/user.test.ts` — `iris_user_password validate` with a single-letter password returns an error message that contains the literal string `"Password does not match"` (proves no `***` substitution).
- **AC 11.1.5** — **Live verification** (post-bootstrap-upgrade in Story 11.3): re-run Bug #1's reproductions — each command listed in the bug report produces a structured JSON error, not a "non-JSON response" crash. Reproductions to verify: `iris_execute_command({command: "Write \"unterminated"})`, `iris_execute_command({command: "Set x = 1/0"})`, `iris_execute_command({command: "Do ##class(Bad.NonExistent).Method()"})`. Same pass for Bug #11 (single-wrapped error code) and Bug #8 (no over-redaction).
- **AC 11.1.6** — CHANGELOG.md gets three new bullets appended to a new `## [Pre-release — 2026-04-21]` block, under `### Fixed`. Each bullet references the affected source file and the bug number from the Sprint Change Proposal:
  - "**`iris_execute_command` no longer crashes with "non-JSON response" on runtime errors** ([src/ExecuteMCPv2/REST/Command.cls](src/ExecuteMCPv2/REST/Command.cls)) — the Execute handler now wraps its body in the same try/catch + `SanitizeError` envelope as the rest of the REST handlers. Bug #1."
  - "**`Utils.SanitizeError` no longer double-wraps error codes** ([src/ExecuteMCPv2/Utils.cls](src/ExecuteMCPv2/Utils.cls)) — `خطأ #5001: خطأ #5001: …` chains collapse to a single prefix. Bug #11."
  - "**`iris_user_password` validate error message no longer over-redacts** ([src/ExecuteMCPv2/REST/Security.cls](src/ExecuteMCPv2/REST/Security.cls)) — candidate-password substring substitution removed from validate-mode error text. Bug #8."
- **AC 11.1.7** — Build + tests + lint green: `pnpm turbo run build`, `pnpm turbo run test`, `pnpm turbo run lint`. Target test count growth: ~2 new tests.

**Tasks / Subtasks**:

- [ ] **Task 1**: Fix `Execute()` error envelope in `src/ExecuteMCPv2/REST/Command.cls` (AC 11.1.1)
  - [ ] Read the current `Execute()` method and compare to `ClassMethod()` in the same file — mirror the try/catch + `RenderResponseBody(##class(ExecuteMCPv2.Utils).SanitizeError(ex.AsStatus()))` pattern.
  - [ ] Keep the namespace-switch / namespace-restore logic intact. Restore namespace on the error path as the first line of the catch block (per `.claude/rules/iris-objectscript-basics.md` guidance).
- [ ] **Task 2**: Fix `SanitizeError()` double-wrapping in `src/ExecuteMCPv2/Utils.cls` (AC 11.1.2)
  - [ ] Before prepending the `خطأ #<code>: ` prefix, check whether the inner text already matches `^(ERROR|خطأ)\s+#\d+:\s*` via `$Locate` / `$Match` or equivalent. If it does, don't re-prefix. Use `$Replace` to strip ONE leading occurrence only, to avoid infinite-prefix strip.
  - [ ] Unit-test coverage: add an ObjectScript `%UnitTest` test (or a TS-side mock test) that passes in a pre-prefixed error and asserts the output is not double-prefixed.
- [ ] **Task 3**: Fix `UserPassword` validate-mode redaction in `src/ExecuteMCPv2/REST/Security.cls` (AC 11.1.3)
  - [ ] Locate the redaction call site (grep for `$Replace` or `$Piece` near the `UserPassword` / `validate` branch). Delete the redaction step for validate-mode error messages, OR guard it with `If tAction="validate" Continue` equivalent.
  - [ ] Confirm that the change mode `action:"change"` redaction (if present) is still intact — that one has a different threat model (we're logging the failure, not echoing the password, but belt-and-braces is fine for change mode).
- [ ] **Task 4**: Unit tests (AC 11.1.4)
  - [ ] Add `it("returns structured error envelope on 500 response")` to `packages/iris-dev-mcp/src/__tests__/execute.test.ts`. Mock `IrisHttpClient` to return a 500 with a JSON body; assert the tool returns `isError: true` and a `text` content block containing the error message.
  - [ ] Add `it("does not redact candidate password in validate error text")` to `packages/iris-admin-mcp/src/__tests__/user.test.ts`. Mock the validate response to return `Password does not match length or pattern requirements`; assert response text does NOT contain `***`.
- [ ] **Task 5**: CHANGELOG (AC 11.1.6)
  - [ ] Create new `## [Pre-release — 2026-04-21]` block at the top of the changelog (above the 2026-04-20 block). `### Fixed` subheading with the three bullets from AC 11.1.6.
- [ ] **Task 6**: Build + validate (AC 11.1.7)
- [ ] **Task 7**: Live verification deferred to Story 11.3 (AC 11.1.5) — Story 11.3 handles the `BOOTSTRAP_VERSION` bump for all three ObjectScript stories and runs live verification for the full set at once.

**Implementation Notes**:
- Order within the story is Command.cls first (most visible bug), Utils.cls second (affects all handlers downstream), Security.cls third (narrower scope).
- The Arabic `خطأ` text comes from the IRIS server's locale (`araw`). It's NOT an MCP tool bug. Do not try to force-translate to English in `SanitizeError` — this would mask locale issues and break users who *want* localized error text. Just stop doubling the prefix.
- Redaction-removal for validate mode is the safer default. If a later security review wants redaction back, it should be a positive opt-in with a clear threat model, not a reflexive `$Replace`.

**Out of scope**:
- Live verification of the fixes — deferred to Story 11.3 where the bootstrap bump lands.
- Error-text normalization / English-forcing — cosmetic, deferred.

### Story 11.2: Security handler completeness (role / user / SSL / permission_check / password-change)

**As an** administrator inspecting IRIS security via MCP tools,
**I want** the list and get responses to actually contain the fields their Zod schemas advertise (resources, enabled, fullName, comment, name, TLS versions) and `permission_check` to correctly evaluate `%All` membership,
**so that** I can trust the tool output for real operations instead of cross-checking every field against `Security.Users.Get()` by hand.

**Trigger**: 2026-04-21 comprehensive test pass. See [sprint-change-proposal-2026-04-21.md](sprint-change-proposal-2026-04-21.md) Bugs #3, #4, #5, #6 (server side), #10, #12.

**Acceptance Criteria**:

- **AC 11.2.1** — `iris_role_list` returns the actual `Resources` for every role. Root cause: `RoleList()` in [src/ExecuteMCPv2/REST/Security.cls](../../src/ExecuteMCPv2/REST/Security.cls) uses the `Security.Roles:List` query, whose ROWSPEC (confirmed in [irissys/Security/Roles.cls](../../irissys/Security/Roles.cls) line 380) is `Name, Description, GrantedRoles, CanBeEdited, EscalationOnly` — **no `Resources` column**. Fix: switch to the `Security.Roles:ListAll` query (ROWSPEC at line 420: `Name, Description, GrantedRoles, Resources, EscalationOnly`). Update the handler to read the `Resources` column from the result set and surface it in the response.
- **AC 11.2.2** — `iris_user_get` list mode (no `name` arg) returns correct `enabled`, `fullName`, and `comment` for every user. Root cause: `UserList()` uses `Security.Users:List` ([irissys/Security/Users.cls](../../irissys/Security/Users.cls) line 798) whose ROWSPEC is `Name, Enabled, Roles, LastLoginTime, Flags` — `Enabled` IS in the ROWSPEC but the handler is dropping it; `FullName` and `Comment` are NOT in the query so the handler must backfill via `Security.Users.Get(name, .props)` per row. Acceptable perf: users count is small (~10 typical); per-row `Get` is fine. If the user count could be large in the future, consider using a `%ResultSet` with `ListAll` named query — confirm whether one exists.
- **AC 11.2.3** — `iris_user_get` single-user mode (with `name` arg) includes the `name` field in the response. Fix: at the top of `UserGet()` in [src/ExecuteMCPv2/REST/Security.cls](../../src/ExecuteMCPv2/REST/Security.cls), set `tResp.%Set("name", pName)` before any early-return paths.
- **AC 11.2.4** — **Breaking (pre-release)**: SSL `protocols` field replaced by `tlsMinVersion` and `tlsMaxVersion`. The underlying `Security.SSLConfigs` object has no `Protocols` property — it has `TLSMinVersion` (4=TLSv1.0, 8=TLSv1.1, 16=TLSv1.2, 32=TLSv1.3) and `TLSMaxVersion`. The fake `protocols` bitmask was never connected. Fix on the ObjectScript side: `SSLList()` and `SSLManage()` in [src/ExecuteMCPv2/REST/Security.cls](../../src/ExecuteMCPv2/REST/Security.cls) stop reading/writing `Protocols` and use `TLSMinVersion` / `TLSMaxVersion` exclusively (call `Security.SSLConfigs.Get(name, .props)` per row to retrieve them, since the `List` query ROWSPEC doesn't include them either — ROWSPEC at [irissys/Security/SSLConfigs.cls](../../irissys/Security/SSLConfigs.cls) line 459 is `Name, Description, Enabled, Type, EnabledInternal, TypeInternal`). The Zod schema break happens in Story 11.4.
- **AC 11.2.5** — `iris_permission_check` correctly evaluates `%All` membership. `_SYSTEM` (holder of `%All`) on `%DB_USER:RW` must return `granted: true`; the `%All` role itself on any resource must return `granted: true`. Root cause (tentative — confirm via Perplexity or direct IRIS doc): the current handler likely uses `$System.Security.Check(resource, permission)` which evaluates the *current session*, not the named target. Fix: use the correct API. Options to evaluate during implementation (research via Perplexity MCP if uncertain):
  1. `Security.Users.CheckUserPermission(name, resource, permission)` — if it exists.
  2. Short-circuit: if the target's effective roles include `%All`, return `granted: true` unconditionally.
  3. Manually walk the target's role list and OR in each role's resource:permission pairs (using `Security.Roles.Get(role, .props)` and parsing `props("Resources")`).
- **AC 11.2.6** — `iris_user_password action:"change"` failure surfaces the underlying `%Status` error text instead of a generic `Failed to change password for user 'X'`. Root cause: handler calls `Security.Users.ChangePassword()` and discards the `%Status`. Fix: capture the status and feed it through `##class(ExecuteMCPv2.Utils).SanitizeError(tSC)` on the error path.
- **AC 11.2.7** — Unit tests added to `packages/iris-admin-mcp/src/__tests__/`:
  - `role.test.ts` — `iris_role_list` mock returns a `Resources` column; assert the tool output contains the resources string for each row.
  - `user.test.ts` — `iris_user_get` list mode mock returns rows with `Enabled=1, FullName="…"`; assert the tool output preserves them. Single-get mode test asserts `name` field is populated from the input argument.
  - `ssl.test.ts` — `iris_ssl_list` mock returns `TLSMinVersion=8, TLSMaxVersion=16`; assert the tool output contains `tlsMinVersion: 8, tlsMaxVersion: 16` (NOT a `protocols` field). `iris_ssl_manage create` with `tlsMinVersion` / `tlsMaxVersion` args passes them on the wire.
  - `permission.test.ts` — `iris_permission_check` with target `_SYSTEM` and the mocked `%All` membership returns `granted: true`. Mirror for target `%All` directly.
  - `user.test.ts` (change mode) — `iris_user_password change` failure propagates the non-generic error text.
- **AC 11.2.8** — **Live verification** (post-bootstrap-upgrade in Story 11.3): re-run Bugs #3, #4, #5, #6, #10, #12 reproductions from the 2026-04-21 test session. Each should now return correct values. Clean up any test assets afterwards.
- **AC 11.2.9** — `packages/iris-admin-mcp/README.md` response-shape section updated for `iris_role_list`, `iris_user_get`, `iris_ssl_list`, `iris_permission_check`. The SSL section carries a clearly marked "**Breaking (pre-release)**" callout explaining the `protocols` → `tlsMinVersion` / `tlsMaxVersion` migration. `tool_support.md` updated with the new "fields returned" notes for each tool.
- **AC 11.2.10** — CHANGELOG.md gets these bullets appended to the `## [Pre-release — 2026-04-21]` block created in Story 11.1:
  - `### Fixed`:
    - "**`iris_role_list` now returns each role's resources** — handler switched from `Security.Roles:List` (no Resources column) to `Security.Roles:ListAll`. Bug #3."
    - "**`iris_user_get` list mode now returns correct enabled / fullName / comment** — handler backfills these via per-row `Security.Users.Get()` since the `Security.Users:List` query ROWSPEC doesn't include FullName or Comment. Bug #4."
    - "**`iris_user_get` single-user mode now returns the `name` field** — handler was dropping it. Bug #5."
    - "**`iris_permission_check` correctly evaluates `%All` role membership** — was returning `granted: false` for `_SYSTEM` and the `%All` role on any resource. Bug #10."
    - "**`iris_user_password` change failures now propagate IRIS error text** — was swallowing the `%Status`. Bug #12."
  - `### Changed` (**Breaking, pre-release**):
    - "**`iris_ssl_manage` / `iris_ssl_list` schema: `protocols` → `tlsMinVersion` + `tlsMaxVersion`** — the previous `protocols` bitmask was disconnected from the underlying `Security.SSLConfigs` shape (Bug #6). Clients that wrote `protocols: 24` now write `tlsMinVersion: 8, tlsMaxVersion: 16` (or `16/32` for TLS 1.2+1.3 explicitly). See [packages/iris-admin-mcp/README.md](packages/iris-admin-mcp/README.md) for the full mapping."
- **AC 11.2.11** — Build + tests + lint green: `pnpm turbo run build`, `pnpm turbo run test`, `pnpm turbo run lint`. Target test count growth: ~6–8 new tests across `role.test.ts`, `user.test.ts`, `ssl.test.ts`, `permission.test.ts`.

**Tasks / Subtasks**:

- [ ] **Task 1**: Fix `RoleList()` — switch to `ListAll` query (AC 11.2.1)
  - [ ] Read `src/ExecuteMCPv2/REST/Security.cls` `RoleList()` method; find the `%ResultSet` instantiation with `"Security.Roles:List"`.
  - [ ] Change to `"Security.Roles:ListAll"`. Confirm ROWSPEC column order in `irissys/Security/Roles.cls` line 420: `Name, Description, GrantedRoles, Resources, EscalationOnly`.
  - [ ] Update the field-name extraction in the while-loop to read `tRS.Get("Resources")` and surface it as `resources` in the response object.
- [ ] **Task 2**: Fix `UserList()` — backfill enabled/fullName/comment (AC 11.2.2)
  - [ ] Read `UserList()` method. The existing handler iterates the List query result set and builds a response array.
  - [ ] Inside the loop, after reading `tName` and `tEnabled` from the query, call `##class(Security.Users).Get(tName, .tProps)` to get a full property array, extract `FullName` / `Comment` from `tProps` and attach to the response row.
  - [ ] Coerce `Enabled` string value to boolean: `Set tEnabled = +tEnabled`.
- [ ] **Task 3**: Fix `UserGet()` — return name in single-user mode (AC 11.2.3)
  - [ ] Near the top of `UserGet()`, set `Do tResp.%Set("name", pName)` before any early-return or error-path branches.
- [ ] **Task 4**: Fix `SSLList()` and `SSLManage()` (AC 11.2.4) — breaking
  - [ ] `SSLList()`: inside the list loop, call `##class(Security.SSLConfigs).Get(tName, .tProps)` per row and surface `tProps("TLSMinVersion")` / `tProps("TLSMaxVersion")` as `tlsMinVersion` / `tlsMaxVersion` in the response. Drop `protocols` entirely.
  - [ ] `SSLManage() action:"create"`: accept `tlsMinVersion` / `tlsMaxVersion` from the request body and pass them to `Security.SSLConfigs.Create()` (confirm signature — likely takes `ByRef Properties` and we put them in the array). Drop `protocols` handling.
  - [ ] `SSLManage() action:"modify"`: same — accept the new fields, pass via `Modify()`.
- [ ] **Task 5**: Fix `PermissionCheck()` (AC 11.2.5)
  - [ ] Research (Perplexity MCP): "InterSystems IRIS check whether named user has permission on resource (not current session)". Confirm the right API.
  - [ ] Implement the chosen fix. Default to the short-circuit approach (`%All` → granted) plus the role-walk approach if no single-call API exists.
- [ ] **Task 6**: Fix `UserPassword() action:"change"` error propagation (AC 11.2.6)
  - [ ] Capture the `%Status` from `Security.Users.ChangePassword()`; on `$$$ISERR(tSC)`, pass through `##class(ExecuteMCPv2.Utils).SanitizeError(tSC)` instead of the generic string.
- [ ] **Task 7**: Unit tests (AC 11.2.7) — 6 new tests minimum.
- [ ] **Task 8**: README + tool_support.md updates (AC 11.2.9)
  - [ ] `packages/iris-admin-mcp/README.md`: update the response-shape tables for the affected tools. Add a **Breaking (pre-release)** callout near the SSL section.
  - [ ] `tool_support.md`: update the "fields returned" notes for roles / users / ssl / permission_check.
- [ ] **Task 9**: CHANGELOG (AC 11.2.10) — 5 `### Fixed` bullets + 1 `### Changed` (breaking) bullet inside the Story-11.1-created 2026-04-21 block.
- [ ] **Task 10**: Build + validate (AC 11.2.11)
- [ ] **Task 11**: Live verification deferred to Story 11.3.

**Implementation Notes**:
- Story 11.2 is the longest of the epic (6 bugs in one file). All are localized — expect < 200 LOC of ObjectScript change total.
- Confirm Security.SSLConfigs TLS version constants (8=1.1, 16=1.2, 32=1.3) against `irissys/Security/SSLConfigs.cls` before documenting in the README. These are the standard IRIS bit values but worth confirming via Perplexity or source inspection.
- The SSL break is intentional and pre-release — document clearly in both README and CHANGELOG. Post-first-publish breaks would need a deprecation cycle.
- For Bug #10 (permission check), the short-circuit path (`%All` → granted) is cheap and correct. The role-walk fallback should match how `Security.Users.EffectivePermissions()` behaves if that API exists in this IRIS version.

**Out of scope**:
- Bootstrap version bump + live verification — Story 11.3.
- TypeScript-side SSL Zod schema rename — Story 11.4 (paired with this story's server-side change).

### Story 11.3: Database / metrics / config accuracy + BOOTSTRAP_VERSION bump + live verification

**As an** operator inspecting IRIS system state via MCP tools,
**I want** database sizes to be real, metrics counters to match the IRIS portal, and `config_manage get locale` to tell me which locale is currently active,
**so that** I can rely on the ops tools instead of cross-checking against `iris_database_check` / `iris_metrics_system / databases[]` / SMP.

**Trigger**: 2026-04-21 comprehensive test pass. See [sprint-change-proposal-2026-04-21.md](sprint-change-proposal-2026-04-21.md) Bugs #2, #9, #15.

**Acceptance Criteria**:

- **AC 11.3.1** — `iris_database_list` reports real `size`, `maxSize`, and `expansionSize` for every database. Verified USER = 11 MB via direct `SYS.Database.%OpenId()` probe; same value is already returned by `iris_database_check` and `iris_metrics_system / databases[]`. Root cause: `DatabaseList()` in [src/ExecuteMCPv2/REST/Config.cls](../../src/ExecuteMCPv2/REST/Config.cls) reads only from `Config.Databases` — the Config-level class does not carry size. Fix: per database, after `Config.Databases.Get(name, .props)`, also `##class(SYS.Database).%OpenId(directory)` and pull `Size`, `MaxSize`, `ExpansionSize` off the returned object. Same pattern as `DatabaseCheck()` in [src/ExecuteMCPv2/REST/Monitor.cls](../../src/ExecuteMCPv2/REST/Monitor.cls) already uses.
- **AC 11.3.2** — `iris_metrics_system` returns accurate `iris_global_references_total` and `iris_routine_commands_total` counters. Verified wrong: values 2 and 0 respectively after 33 hours uptime. Root cause: wrong source. Research via Perplexity MCP — the correct source is almost certainly `%Monitor.System.*` tables, `$SYSTEM.Monitor` helper, or `SYS.Monitor.*` helpers. Candidates to evaluate:
  1. `^$ZMETRIC` global (if directly queryable).
  2. `%Monitor.System.Globals` / `%Monitor.System.Routines` SQL tables.
  3. `$SYSTEM.Monitor.Sample()` API.
  4. `SYS.Stats.Globals()` / `SYS.Stats.Routines()` class methods.
  Implementation must cross-check values against the live IRIS Management Portal's monitor view before merging.
- **AC 11.3.3** — `iris_config_manage get locale` includes the *current* locale name in the response, not just the list of available ones. Fix: in the `locale` branch of `ConfigManage()` in [src/ExecuteMCPv2/REST/SystemConfig.cls](../../src/ExecuteMCPv2/REST/SystemConfig.cls), add `Do tResp.%Set("current", ##class(%SYS.NLS.Locale).GetLanguage())` (or the equivalent API — research via Perplexity if needed; on this instance the current locale is `araw` per the Arabic error text).
- **AC 11.3.4** — `BOOTSTRAP_VERSION` bumps to a new hash after all Story 11.1 + 11.2 + 11.3 ObjectScript changes are in place. `npm run gen:bootstrap` regenerates `bootstrap-classes.ts` covering the updated `Command.cls`, `Utils.cls`, `Security.cls`, `Config.cls`, `Monitor.cls`, and `SystemConfig.cls` content. Existing installs auto-upgrade on next MCP server restart (standard pattern per Stories 10.4, 10.5).
- **AC 11.3.5** — **Live verification** of all ObjectScript fixes in Epic 11 (AC 11.1.5, 11.2.8, and AC 11.3.1–3): after the bootstrap bump deploys, re-run the reproductions for Bugs #1, #2, #3, #4, #5, #6, #8, #9, #10, #11, #12, #15 on a running IRIS instance. Document each as resolved in the story file. Clean up any test assets created during verification.
- **AC 11.3.6** — Unit tests added:
  - `packages/iris-admin-mcp/src/__tests__/database.test.ts` — `iris_database_list` mock returns `Size: 11, MaxSize: 0, ExpansionSize: 0`; assert tool output contains those values.
  - `packages/iris-ops-mcp/src/__tests__/metrics.test.ts` — `iris_metrics_system` mock returns non-zero counters; assert tool output preserves them. (The IRIS-side fix is validated by live verification; the TS test validates the wire-to-response mapping, not the IRIS source.)
  - `packages/iris-ops-mcp/src/__tests__/config.test.ts` — `iris_config_manage get locale` mock includes `current: "enuw"`; assert tool output contains `current`.
- **AC 11.3.7** — Documentation updates:
  - `packages/iris-admin-mcp/README.md`: `iris_database_list` response-shape section notes that sizes are now populated.
  - `packages/iris-ops-mcp/README.md`: `iris_metrics_system` section clarifies which counters are reliable (and ideally cites the source — `$SYSTEM.Monitor`, etc., once confirmed). `iris_config_manage` section mentions `current` field in the `locale` response.
  - `tool_support.md`: update fields-returned notes for the three tools.
- **AC 11.3.8** — CHANGELOG.md entries appended to the `## [Pre-release — 2026-04-21]` block under `### Fixed`:
  - "**`iris_database_list` now returns real `size`, `maxSize`, and `expansionSize`** ([src/ExecuteMCPv2/REST/Config.cls](src/ExecuteMCPv2/REST/Config.cls)) — handler now joins `SYS.Database` per row. Bug #2."
  - "**`iris_metrics_system` counters fixed** ([src/ExecuteMCPv2/REST/Monitor.cls](src/ExecuteMCPv2/REST/Monitor.cls)) — `iris_global_references_total` and `iris_routine_commands_total` now pull from the correct `$SYSTEM.Monitor` / `%Monitor.System.*` source. Bug #9."
  - "**`iris_config_manage get locale` includes `current`** ([src/ExecuteMCPv2/REST/SystemConfig.cls](src/ExecuteMCPv2/REST/SystemConfig.cls)) — response now reports which locale is actually in use, not just which are available. Bug #15."
  - "**`BOOTSTRAP_VERSION` bumped** — existing installs auto-upgrade on next MCP server restart; covers all Epic 11 ObjectScript changes (Stories 11.1, 11.2, 11.3)."
- **AC 11.3.9** — Build + tests + lint green: `pnpm turbo run build`, `pnpm turbo run test`, `pnpm turbo run lint`. Target test count growth: ~3 new tests.

**Tasks / Subtasks**:

- [ ] **Task 1**: Fix `DatabaseList()` in `src/ExecuteMCPv2/REST/Config.cls` (AC 11.3.1)
  - [ ] Inside the list loop, after reading the Config.Databases row, `Set db = ##class(SYS.Database).%OpenId(tDirectory)` and surface `db.Size`, `db.MaxSize`, `db.ExpansionSize` in the response. Handle `$IsObject(db)=0` (unmounted) gracefully — leave sizes as 0 in that case.
- [ ] **Task 2**: Fix `SystemMetrics()` in `src/ExecuteMCPv2/REST/Monitor.cls` (AC 11.3.2)
  - [ ] **Research**: Use Perplexity MCP to confirm the correct IRIS API for global-ref / routine-command counters. Questions: "In IRIS 2025.1, what is the recommended API to get total global references and total routine commands since startup? Is it `SYS.Stats.Globals`, `$SYSTEM.Monitor`, `%Monitor.System.*` SQL tables, or `^$ZMETRIC`?"
  - [ ] Implement using the confirmed API. Cross-check a live call against the SMP monitor view before merging.
- [ ] **Task 3**: Fix `ConfigManage() section:"locale"` in `src/ExecuteMCPv2/REST/SystemConfig.cls` (AC 11.3.3)
  - [ ] Add `Do tResp.%Set("current", …)` using `%SYS.NLS.Locale` or equivalent. Research if uncertain.
- [ ] **Task 4**: Regenerate bootstrap + build (AC 11.3.4)
  - [ ] `npm run gen:bootstrap` — verify the `BOOTSTRAP_VERSION` hash changes.
  - [ ] `pnpm turbo run build` — picks up the new `bootstrap-classes.ts`.
- [ ] **Task 5**: Deploy + live verify (AC 11.3.5)
  - [ ] Deploy via `iris_doc_load src/ExecuteMCPv2/**/*.cls`, compile via `iris_doc_compile`.
  - [ ] Restart the MCP server (or reconnect the client) to trigger the bootstrap probe — confirm new hash takes.
  - [ ] Run through every bug reproduction from Stories 11.1, 11.2, 11.3 (12 bugs total). Document pass/fail per bug in the story file. Clean up test assets.
- [ ] **Task 6**: Unit tests (AC 11.3.6) — 3 new tests.
- [ ] **Task 7**: README + tool_support.md updates (AC 11.3.7)
- [ ] **Task 8**: CHANGELOG (AC 11.3.8) — 4 new bullets.
- [ ] **Task 9**: Build + validate (AC 11.3.9)

**Implementation Notes**:
- Bug #9 is the most uncertain in the epic — the "correct" source for total global refs / routine commands in IRIS 2025.1 isn't something I've independently confirmed. Research first via Perplexity; do NOT guess.
- The bootstrap bump is the last ObjectScript-side action; after this runs, the Epic 11 server-side changes are live. Time the live verification immediately after deploy so any issue is caught while the diff is fresh.
- `Config.Databases` lives in `%SYS` — the handler already does the namespace switch per the project's `namespace-switching-in-rest-handlers` rule. Don't add new switches; reuse the existing save/restore pattern.

**Out of scope**:
- TypeScript tool fixes — Story 11.4.
- Any ObjectScript changes beyond the three files touched here.

### Story 11.4: TypeScript tool fixes (non-bootstrap)

**As an** MCP client or developer using `iris_doc_search`, `iris_rest_manage`, `iris_analytics_cubes`, `iris_ssl_*`, or `iris_doc_put`,
**I want** the tool schemas and response handling to be correct and honest,
**so that** search returns matches with its documented defaults, REST listing includes hand-written dispatch classes when I ask for them, analytics timestamps are human-readable, SSL schemas match the server shape, and `iris_doc_put` is clearly labelled as a debug/scratch tool.

**Trigger**: 2026-04-21 comprehensive test pass. See [sprint-change-proposal-2026-04-21.md](sprint-change-proposal-2026-04-21.md) Bugs #6 (TS surface), #7, #13, #14, #16.

**Acceptance Criteria**:

- **AC 11.4.1** — `iris_doc_search` default `files` pattern takes effect when the caller omits the argument. Before: `iris_doc_search({query: "MyMarker"})` returned `{matches: []}` even when the marker existed in a `.cls` file. After: same call returns matches without requiring `files: "*.cls"` explicitly. Fix in [packages/iris-dev-mcp/src/tools/search.ts](../../packages/iris-dev-mcp/src/tools/search.ts): when `files` is undefined in the handler input, explicitly pass `'*.cls,*.mac,*.int,*.inc'` on the Atelier request — don't rely solely on the Zod default description.
- **AC 11.4.2** — `iris_rest_manage` `action:"list"` gains a `scope` parameter: `"spec-first"` (default, current behavior — calls `%REST.API.GetAllRESTApps` / `GetRESTApps`) or `"all"` (new — calls `%REST.API.GetAllWebRESTApps` / `GetWebRESTApps`, which includes hand-written `%CSP.REST` subclasses without `.spec` companion classes). Verified requirement: in HSCUSTOM, `ExecuteMCPv2.REST.Dispatch` is registered to `/api/executemcp/v2` but is omitted from the current default list output. Research the IRIS API path: the Mgmnt v2 swagger API may have a `scope=all` query param — check via Perplexity MCP or by reading `irislib/%SYS/%Api.Mgmnt.v2.impl.cls`. If the Mgmnt API doesn't support `scope=all`, add a small new ExecuteMCPv2 handler (e.g., `Security.cls` → `RestList()` extended, or a new method in the same file) that wraps `%REST.API.GetAllWebRESTApps` directly.
  - Note: if the new `scope=all` path requires a new ObjectScript handler, this story picks up a small ObjectScript dependency and needs to be sequenced AFTER Story 11.3's bootstrap bump (or bumped separately). Flag this during implementation — if the Mgmnt API alone suffices, 11.4 stays TypeScript-only.
- **AC 11.4.3** — `iris_analytics_cubes lastBuildTime` returned in ISO 8601 format. Before: raw `$HOROLOG` string like `"67360,85964.1540167"`. After: ISO string like `"2026-03-15T23:53:24.154Z"`. Fix in [packages/iris-data-mcp/src/tools/analytics.ts](../../packages/iris-data-mcp/src/tools/analytics.ts): extract a `horologToIso(s: string): string` helper (small — days+seconds math: days since 1841-01-01 in JS → Date). Apply during envelope mapping. Preserve the raw value in a separate `lastBuildTimeRaw` field so debugging is still possible.
- **AC 11.4.4** — **Breaking (pre-release)**: `iris_ssl_manage` / `iris_ssl_list` Zod schemas replace `protocols: number` with `tlsMinVersion: number` and `tlsMaxVersion: number` (paired with Story 11.2's server-side fix). Descriptions document the IRIS TLS-version bitmask values (8=TLSv1.1, 16=TLSv1.2, 32=TLSv1.3 — confirm values against `irissys/Security/SSLConfigs.cls`). The `protocols` field is removed — no compatibility shim (pre-release). Fix in [packages/iris-admin-mcp/src/tools/ssl.ts](../../packages/iris-admin-mcp/src/tools/ssl.ts).
- **AC 11.4.5** — `iris_doc_put` tool description clarified as debug/scratch only. Before: description contains a warning against production use but is easy to miss. After: description leads with "**Debug/scratch tool** — for production code, use `iris_doc_load`. This tool writes content directly to IRIS without creating a file on disk, and is intended for one-off inspection, quick reproductions, or throwaway test classes only." Fix in [packages/iris-dev-mcp/src/tools/doc.ts](../../packages/iris-dev-mcp/src/tools/doc.ts) — update the Zod `description` string on `iris_doc_put`.
- **AC 11.4.6** — Unit tests added:
  - `packages/iris-dev-mcp/src/__tests__/search.test.ts` — `it("passes default files pattern to Atelier when omitted")` — mock the HTTP client and assert the constructed URL query contains `files=%2A.cls%2C%2A.mac%2C%2A.int%2C%2A.inc` (or equivalent). Also an `it("respects user-provided files")` if not already covered.
  - `packages/iris-data-mcp/src/__tests__/rest.test.ts` — `it("scope:all routes to the web-apps endpoint")` — mock and assert the tool calls the new path / parameter. `it("scope:'spec-first' preserves existing behavior")` — assert unchanged behavior.
  - `packages/iris-data-mcp/src/__tests__/analytics.test.ts` — `it("converts lastBuildTime from horolog to ISO")` — mock cube-list response with a known horolog string; assert tool output `lastBuildTime` is the expected ISO string and `lastBuildTimeRaw` is the horolog.
  - `packages/iris-admin-mcp/src/__tests__/ssl.test.ts` — already covered by Story 11.2 AC 11.2.7. No new TS-only tests needed unless the break introduces a new code path.
- **AC 11.4.7** — Documentation updates:
  - `packages/iris-dev-mcp/README.md` — `iris_doc_search` section updated (default files pattern works without explicit arg); `iris_doc_put` description rewrite mirrors the Zod description.
  - `packages/iris-data-mcp/README.md` — `iris_rest_manage` gains a `scope` parameter section; `iris_analytics_cubes` timestamp section shows ISO and `lastBuildTimeRaw`.
  - `packages/iris-admin-mcp/README.md` — SSL section updated with the new Zod schema (paired with Story 11.2's README changes; coordinate to avoid conflict).
  - Top-level `README.md` — status callout mentioning Epic 11 bug-fix batch. No tool count change.
  - `tool_support.md` — no row additions; just field/behavior notes for the changed tools.
- **AC 11.4.8** — CHANGELOG.md entries appended to the `## [Pre-release — 2026-04-21]` block:
  - `### Fixed`:
    - "**`iris_doc_search` default `files` pattern now takes effect** ([packages/iris-dev-mcp/src/tools/search.ts](packages/iris-dev-mcp/src/tools/search.ts)) — previously callers who omitted `files` got empty results despite the schema default. Bug #7."
    - "**`iris_analytics_cubes lastBuildTime` now returned as ISO 8601** ([packages/iris-data-mcp/src/tools/analytics.ts](packages/iris-data-mcp/src/tools/analytics.ts)) — raw `$HOROLOG` value preserved in a new `lastBuildTimeRaw` field. Bug #14."
  - `### Added`:
    - "**`iris_rest_manage` gains a `scope` parameter** — `'spec-first'` (default) preserves existing behavior; `'all'` lists hand-written `%CSP.REST` dispatch classes too (e.g., `ExecuteMCPv2.REST.Dispatch`). Bug #13."
  - `### Changed`:
    - "**`iris_doc_put` description rewritten as debug/scratch tool** — production code should use `iris_doc_load` to ensure source-control round-trip. Bug #16."
  - The SSL Zod schema break is already documented in Story 11.2's `### Changed` bullet — no duplication.
- **AC 11.4.9** — Build + tests + lint green: `pnpm turbo run build`, `pnpm turbo run test`, `pnpm turbo run lint`. Target test count growth: ~4–5 new tests across `search.test.ts`, `rest.test.ts`, `analytics.test.ts`.

**Tasks / Subtasks**:

- [ ] **Task 1**: Fix `iris_doc_search` default files pattern (AC 11.4.1)
  - [ ] In `packages/iris-dev-mcp/src/tools/search.ts` handler, check the input for `files`. If undefined, set `const filesToUse = files ?? '*.cls,*.mac,*.int,*.inc';` and pass to the Atelier URL builder. Confirm the downstream builder URL-encodes correctly.
- [ ] **Task 2**: Fix `iris_rest_manage` scope parameter (AC 11.4.2)
  - [ ] Research: read `irislib/%SYS/%Api.Mgmnt.v2.impl.cls` + `irislib/%SYS/%REST.API.cls` + perhaps `irislib/%SYS/%REST.API.spec.cls`. Determine whether the Mgmnt API has a `scope=all` option or similar.
  - [ ] If yes: add `scope` to the Zod schema; pass through to the Atelier URL.
  - [ ] If no: add a new ObjectScript handler method that wraps `%REST.API.GetAllWebRESTApps`. Bump BOOTSTRAP_VERSION accordingly. (Flag this during implementation — if a bump is needed, coordinate with dev re: merging this story's ObjectScript change into Story 11.3's bundle or accepting a second bump.)
- [ ] **Task 3**: Fix `iris_analytics_cubes` timestamp (AC 11.4.3)
  - [ ] Write `horologToIso(s: string): string` helper. Days = `parseInt(s.split(",")[0])`; seconds = `parseFloat(s.split(",")[1])`. Epoch = `Date.UTC(1840, 11, 31)` (Dec 31, 1840 midnight UTC — IRIS day 0 is 1840-12-31, day 1 is 1841-01-01; confirm via a round-trip test against a known horolog value).
  - [ ] Apply in the analytics response mapping. Add `lastBuildTimeRaw` to preserve the original.
- [ ] **Task 4**: Fix SSL Zod schemas (AC 11.4.4)
  - [ ] In `packages/iris-admin-mcp/src/tools/ssl.ts`, replace `protocols` in the `iris_ssl_list` and `iris_ssl_manage` schemas with `tlsMinVersion` and `tlsMaxVersion`. Document bit values in the description string.
  - [ ] Update the response-mapping code to read these fields from the handler response.
- [ ] **Task 5**: Rewrite `iris_doc_put` description (AC 11.4.5)
  - [ ] Update the Zod `description` string to lead with "**Debug/scratch tool** — for production code, use `iris_doc_load`."
- [ ] **Task 6**: Unit tests (AC 11.4.6) — 4–5 new tests.
- [ ] **Task 7**: README + tool_support.md updates (AC 11.4.7)
  - [ ] Coordinate with Story 11.2's `packages/iris-admin-mcp/README.md` changes — both stories touch the SSL section; either merge them in one commit or sequence 11.4 after 11.2's README merge.
- [ ] **Task 8**: CHANGELOG (AC 11.4.8) — 2 `### Fixed` + 1 `### Added` + 1 `### Changed` bullets in the same 2026-04-21 block.
- [ ] **Task 9**: Build + validate (AC 11.4.9)

**Implementation Notes**:
- Story 11.4 is the only TypeScript-only story (unless Bug #13 forces a new ObjectScript handler — see AC 11.4.2 note).
- Bug #13's fix is the only one in Epic 11 with meaningful implementation uncertainty. Research first.
- The `horologToIso` helper is small but subtle — IRIS day 0 vs day 1 off-by-one is a classic trap. Write the test against a known horolog pair (e.g., use `$ZDATETIME` output on the IRIS server as the oracle for at least one value).
- SSL Zod schema break and server-side break are paired — merge Story 11.2 and Story 11.4 SSL changes in lockstep if possible, since partial state (TS sends `protocols`, server expects `tlsMinVersion`) would break the tool.

**Out of scope**:
- Any ObjectScript handler changes beyond the Bug #13 potential new method — those already landed in Stories 11.1–11.3.
- Arabic error-text normalization (deferred from Story 11.1).

## Epic 12: Post-Epic-11 Bug Fix Batch & Feature Gap Closure

**Goal**: Fix the 8 bugs + 9 feature gaps identified in the 2026-04-22 comprehensive test pass, plus add one new tool (`iris_alerts_manage`). Last quality gate before first npm publish.

**Scope**: Correctness fixes and surface completeness across `src/ExecuteMCPv2/REST/*.cls` handlers and `packages/*/src/tools/*.ts` files. Single `BOOTSTRAP_VERSION` bump at end of Story 12.4 covers all ObjectScript edits from Stories 12.1–12.4 (or 12.6 if the alerts handler is new). Inline CHANGELOG + README + tool_support.md updates per story — no standalone documentation rollup.

**Bugs and gaps addressed**: See [sprint-change-proposal-2026-04-22.md](sprint-change-proposal-2026-04-22.md) for full list. 8 bugs + 9 feature gaps; 3 HIGH severity (password change broken, production create broken, production control broken).

**Stories**:
- 12.1 Password change fix + validate response policy surface — BUG-1, FEAT-4
- 12.2 Production control DynamicObject audit — BUG-3 (affects start/stop/restart/update/recover)
- 12.3 Production create — BUG-2
- 12.4 Database modify Config/SYS split + DocDB type + find filter + DB-delete docs + **BOOTSTRAP_VERSION bump + live verification** — BUG-4, BUG-5, BUG-6, FEAT-5
- 12.5 TypeScript tool surface cleanup — FEAT-1 (OAuth fields), FEAT-2 (rest_manage scope rename — **breaking, pre-release**), FEAT-3 (transform/rule filter), FEAT-6 (swagger summary), FEAT-8 (global-list case), FEAT-9/BUG-8 (UTF-8 decode audit), BUG-7 (if TS-side)
- 12.6 `iris_alerts_manage` new tool — FEAT-7

**Out of scope (deferred)**:
- Arabic `خطأ` error-text prefix (unchanged from Epic 11 — still cosmetic).
- Deeper refactor of the redirect-I/O charset path — only fix if BUG-8 traces to the ObjectScript side rather than TS decode.
- Any changes to Epic 11-era handlers beyond the specific methods these stories touch.

### Story 12.0: Epic 11 Deferred Cleanup

*Runtime story created during the epic cycle, not planned in this document; its record is `_bmad-output/implementation-artifacts/12-0-epic-11-deferred-cleanup.md`. Heading added 2026-10-14 so `sprint_plan.py generate` keeps the tracker key `12-0-epic-11-deferred-cleanup` (sprint-change-proposal-2026-10-14-competitive-skills-distribution.md, section 4.2).*

### Story 12.1: Password change fix + validate response policy surface

**As an** admin calling `iris_user_password action:"change"`,
**I want** the new password to actually be applied to the user's account,
**so that** password rotation works end-to-end and doesn't silently fail with a confusing "not a valid boolean" error.

**Trigger**: 2026-04-22 comprehensive test pass. See [sprint-change-proposal-2026-04-22.md](sprint-change-proposal-2026-04-22.md) BUG-1, FEAT-4.

**Acceptance Criteria**:

- **AC 12.1.1** — `iris_user_password action:"change"` with any existing user and any valid-policy password succeeds. Before: `{Datatype value 'NewPassword' is not a valid boolean > Datatype validation failed on property 'Security.Users:ChangePassword'}`. After: `{action:"changed", username:"<name>"}`. Fix at [src/ExecuteMCPv2/REST/Security.cls:420](../../src/ExecuteMCPv2/REST/Security.cls#L420): change `Set tProps("ChangePassword") = tPassword` to `Set tProps("Password") = tPassword`. The `ChangePassword` property of `Security.Users` is a **boolean** ("force change on next login"), not the password value — verify by reading [irissys/Security/Users.cls](../../irissys/Security/Users.cls) property definitions.
- **AC 12.1.2** — Add `changePasswordOnNextLogin` optional boolean parameter to `iris_user_password action:"change"` so callers can set the "force change" flag alongside the new password. Both get passed in the same `Security.Users.Modify()` call (`tProps("Password")` + `tProps("ChangePassword")`). Default: false.
- **AC 12.1.3** — `iris_user_password action:"validate"` response includes the active password policy. Before: `{action:"validate", valid:true}` regardless of rules. After: `{action:"validate", valid:true, policy:{minLength:N, pattern:"..."}}` where policy fields come from `Security.System.Get()` (or `$SYSTEM.Security.Users.GetPasswordRules()` if present). If no policy is configured, return `policy:{minLength:0, pattern:null}` with a comment field explaining that the instance has no rules. Fix in `Security.cls:UserPassword()` — validate branch.
- **AC 12.1.4** — Unit tests added:
  - `packages/iris-admin-mcp/src/__tests__/user.test.ts` — `it("sends Password property, not ChangePassword, on change")` — mock the HTTP client and assert the request body's `password` field is passed through. Assert response contains `{action:"changed"}`.
  - Same file — `it("forwards changePasswordOnNextLogin when provided")`.
  - Same file — `it("surfaces password policy in validate response")`.
- **AC 12.1.5** — **Live verification** (post-bootstrap-upgrade in Story 12.4): create `TESTMCP_PwdUser`, call `iris_user_password action:"change"` with a new password, then authenticate as that user via `iris_server_info` equivalent (or re-run the change twice to confirm idempotence). Delete TESTMCP_PwdUser after.
- **AC 12.1.6** — CHANGELOG.md entries appended to a new `## [Pre-release — 2026-04-22]` block, under `### Fixed`:
  - "**`iris_user_password action:\"change\"` now actually changes the password** ([src/ExecuteMCPv2/REST/Security.cls](src/ExecuteMCPv2/REST/Security.cls)) — handler was setting the `ChangePassword` boolean (force-change flag) instead of the `Password` property. Every password-change attempt failed with 'not a valid boolean'. BUG-1."
  - `### Added`: "**`iris_user_password action:\"validate\"` now returns the active password policy** ([src/ExecuteMCPv2/REST/Security.cls](src/ExecuteMCPv2/REST/Security.cls)) — callers can see min-length / pattern alongside `valid:true|false`. FEAT-4."
- **AC 12.1.7** — Build + tests + lint green. Target: +3 new TS tests.

**Tasks / Subtasks**:

- [ ] **Task 1**: Fix property-name bug (AC 12.1.1) — one-line change + unit test that would have caught this.
- [ ] **Task 2**: Add `changePasswordOnNextLogin` to change-action branch (AC 12.1.2).
- [ ] **Task 3**: Surface password policy in validate response (AC 12.1.3). Research source: `irissys/%SYS/Security/System.cls` PasswordRules property or `$SYSTEM.Security.Users.PasswordValidate()` signature.
- [ ] **Task 4**: Unit tests (AC 12.1.4).
- [ ] **Task 5**: CHANGELOG + README updates (AC 12.1.6).
- [ ] **Task 6**: Build + validate (AC 12.1.7).
- [ ] **Task 7**: Live verification deferred to Story 12.4 (AC 12.1.5) — same pattern as Epic 11.

**Implementation Notes**:
- This is a one-line ObjectScript fix but it's HIGH severity (fully broken tool). Live-verify with a real password change, not just a unit test. Epic 11's Bug #12 fix touched the same method but didn't exercise the change path — Epic 12 must.
- The `ChangePassword` vs `Password` distinction deserves a rule entry after Epic 12 retro (Rule #15 candidate: "Read the property type, not just the name — `ChangePassword` is a boolean, not a password").

**Out of scope**:
- Any other `Security.Users` property-shape bugs outside the password surface (none identified in the test pass).

### Story 12.2: Production control DynamicObject audit

**As an** interop operator calling `iris_production_control`,
**I want** `stop`, `start`, `restart`, `update`, and `recover` to work,
**so that** I can control production lifecycle without hitting `<INVALID CLASS>` errors.

**Trigger**: 2026-04-22 comprehensive test pass. See [sprint-change-proposal-2026-04-22.md](sprint-change-proposal-2026-04-22.md) BUG-3.

**Acceptance Criteria**:

- **AC 12.2.1** — `iris_production_control action:"stop"` (with a stopped-already or running production) returns a clean response. Before: `<INVALID CLASS>ProductionControl *Class '%Library.DynamicObject' does not support MultiDimensional operations`. After: success envelope or a meaningful error (e.g., "no production running"). Fix in [src/ExecuteMCPv2/REST/Interop.cls](../../src/ExecuteMCPv2/REST/Interop.cls) `ProductionControl()` method: audit every `tBody("key")` pattern and replace with `tBody.%Get("key")` (or equivalent safe accessor on `%Library.DynamicObject`). Per `.claude/rules/iris-objectscript-basics.md` guidance on DynamicObject access.
- **AC 12.2.2** — Same fix applied to all five control actions: `start`, `stop`, `restart`, `update`, `recover`. Verify each action's code path.
- **AC 12.2.3** — Full audit of `Interop.cls` for the same DynamicObject pattern elsewhere in the class. Any other method using `tBody("key")` gets the same fix. Record the full list of fixed methods in the commit message.
- **AC 12.2.4** — Unit tests added:
  - `packages/iris-interop-mcp/src/__tests__/production.test.ts` — `it("stop action returns success envelope")` (mock), `it("start requires name parameter")` (validation path), `it("restart action works end-to-end")` (mock).
- **AC 12.2.5** — **Live verification**: trigger `iris_production_control action:"stop"` on HSCUSTOM (no production running — expect clean error), then create a test production (after Story 12.3 merges), start it, stop it, restart it, verify each works.
- **AC 12.2.6** — CHANGELOG.md `### Fixed`:
  - "**`iris_production_control` no longer fails with `<INVALID CLASS>`** ([src/ExecuteMCPv2/REST/Interop.cls](src/ExecuteMCPv2/REST/Interop.cls)) — DynamicObject multidimensional access replaced with `%Get()` in all five control actions (`start`, `stop`, `restart`, `update`, `recover`) and elsewhere in the class. BUG-3."
- **AC 12.2.7** — Build + tests + lint green. Target: +3 new TS tests.

**Tasks / Subtasks**:

- [ ] **Task 1**: Read full `Interop.cls` and grep for `tBody(` pattern — list every occurrence.
- [ ] **Task 2**: For each occurrence, replace with `tBody.%Get(...)` or `tBody.%IsDefined(...)` as appropriate. Add probe class to confirm the shape before committing.
- [ ] **Task 3**: Unit tests (AC 12.2.4).
- [ ] **Task 4**: CHANGELOG + README updates.
- [ ] **Task 5**: Build + validate.
- [ ] **Task 6**: Live verification deferred to Story 12.4.

**Implementation Notes**:
- The error message "Class '%Library.DynamicObject' does not support MultiDimensional operations" is a classic bug signature. Same pattern probably exists elsewhere in the codebase — consider a grep across all `src/ExecuteMCPv2/REST/*.cls` for `tBody(` as a prophylactic audit, not just Interop.cls. Track findings but keep the story scoped.

**Out of scope**:
- Fixing similar patterns in other `.cls` files (if found, defer to the retro or spin out a separate cleanup story).

### Story 12.3: Production create

**As an** interop administrator calling `iris_production_manage action:"create"`,
**I want** the tool to actually create a new production class,
**so that** I can bootstrap interop work through MCP without resorting to the Management Portal.

**Trigger**: 2026-04-22 comprehensive test pass. See [sprint-change-proposal-2026-04-22.md](sprint-change-proposal-2026-04-22.md) BUG-2.

**Acceptance Criteria**:

- **AC 12.3.1** — `iris_production_manage action:"create"` with a new production name (e.g., `TESTMCP.Prod`) succeeds and produces a compilable empty production class. Before: `<METHOD DOES NOT EXIST>ProductionManage *Create,Ens.Config.Production`. After: `{action:"created", name:"TESTMCP.Prod"}` and the class exists and compiles.
- **AC 12.3.2** — The production shows up in `iris_production_summary` after creation.
- **AC 12.3.3** — `iris_production_manage action:"delete"` on the same production succeeds (already working — regression check only).
- **AC 12.3.4** — Implementation approach: research first. Read [irissys/Ens/Config/Production.cls](../../irissys/Ens/Config/Production.cls) + Mgmnt Portal's production-new flow. Two candidate approaches:
  - **(a)** Class generation: write a minimal `.cls` source that extends `Ens.Production`, upload via Atelier, compile. Use an XData block with `<Production Name="..."/>`.
  - **(b)** Direct `Ens.Config.Production.%New(name).%Save()` if supported.
  - Pick the simpler approach that actually works against IRIS 2025.1. Document the choice in an implementation note.
- **AC 12.3.5** — Unit tests:
  - `packages/iris-interop-mcp/src/__tests__/production.test.ts` — `it("create returns created action with name")` (mock the happy path).
- **AC 12.3.6** — **Live verification**: create `TESTMCP.Prod`, verify via `iris_production_summary` + `iris_doc_get TESTMCP.Prod.cls`, then delete. Confirm cleanup.
- **AC 12.3.7** — CHANGELOG.md `### Fixed`:
  - "**`iris_production_manage action:\"create\"` now creates productions** ([src/ExecuteMCPv2/REST/Interop.cls](src/ExecuteMCPv2/REST/Interop.cls)) — handler was calling a non-existent `Create` method on `Ens.Config.Production`. Now uses {approach (a) or (b) — filled in at implementation}. BUG-2."
- **AC 12.3.8** — Build + tests + lint green. Target: +1–2 new TS tests.

**Tasks / Subtasks**:

- [ ] **Task 1**: Research. Read `irissys/Ens/Config/Production.cls`; check Management Portal behavior via `iris_doc_search` for "production-new"; use Perplexity if needed.
- [ ] **Task 2**: Prototype chosen approach in a temporary `ExecuteMCPv2.Temp.ProductionProbe` class. Verify it produces a valid, compilable production.
- [ ] **Task 3**: Implement in `Interop.cls ProductionManage()` create branch. Delete the probe class.
- [ ] **Task 4**: Unit test.
- [ ] **Task 5**: CHANGELOG + README.
- [ ] **Task 6**: Build + validate.
- [ ] **Task 7**: Live verification deferred to Story 12.4.

**Implementation Notes**:
- Per Rule #14, prefer live-probe over Perplexity for IRIS-specific API shapes. Use `iris_doc_list Ens.Config%` + `iris_doc_get Ens.Config.Production.cls` to read the actual class first.
- The `Ens.Config.Production:%OnNew` and related bootstrap methods may need specific arguments. Test a roundtrip before committing to the approach.

**Out of scope**:
- Adding config items to the production via this tool — that's `iris_production_item`'s job (which already works for existing productions).
- Auto-compiling the generated production — leave that to the caller via `iris_doc_compile`.

### Story 12.4: Database modify Config/SYS split + DocDB + BOOTSTRAP bump + live verification

**As an** admin calling `iris_database_manage action:"modify"` or a data engineer using DocDB tools,
**I want** resizing databases to work, typed DocDB properties to stay typed, and DocDB find filters to actually filter,
**so that** the data-layer tools are usable for real workloads.

**Trigger**: 2026-04-22 comprehensive test pass. See [sprint-change-proposal-2026-04-22.md](sprint-change-proposal-2026-04-22.md) BUG-4, BUG-5, BUG-6, FEAT-5.

**Acceptance Criteria**:

- **AC 12.4.1** — `iris_database_manage action:"modify"` accepting `maxSize` and/or `expansionSize` succeeds. Before: `<PROPERTY DOES NOT EXIST>Modify *MaxSize,Config.Databases`. After: the database's max-size is actually updated and `iris_database_list` reflects the change. Fix in [src/ExecuteMCPv2/REST/Config.cls](../../src/ExecuteMCPv2/REST/Config.cls) `DatabaseManage()` method: when `modify` receives runtime fields (`maxSize`, `expansionSize`, possibly `size`), open `##class(SYS.Database).%OpenId(directory)`, set those properties, `%Save()`. Configuration fields (`globalJournalState`, `readOnly`, `resource`, `mountRequired`, `mountAtStartup`) continue to route through `Config.Databases.Modify()`. Per Rule #3 (Config vs SYS class separation).
- **AC 12.4.2** — `iris_docdb_property action:"create"` with `type:"%Integer"` actually stores the property with `%Integer` type (verifiable via `iris_docdb_property` list or round-trip via `$System.Status.GetErrorText` on a type-mismatch insert). Fix in [packages/iris-data-mcp/src/tools/docdb.ts](../../packages/iris-data-mcp/src/tools/docdb.ts): inspect the Atelier DocDB `POST /api/docdb/v1/{namespace}/prop/{database}/{property}` body shape. If the type field is in the wrong position (path vs body vs query), correct it. Research via `iris_doc_list %DocDB%` + `iris_doc_get %API.DocDB.cls`.
- **AC 12.4.3** — `iris_docdb_find` filter is applied. Before: `{age:{$gt:26}}` returns all documents. After: only documents with `age > 26` are returned. Translate the MongoDB-style filter syntax to IRIS DocDB's `%Find()` / `%ExecuteAll()` SQL-WHERE equivalent. Supported operators: `$eq`, `$ne`, `$lt`, `$lte`, `$gt`, `$gte`. Combine multiple fields with AND.
- **AC 12.4.4** — `iris_database_manage action:"delete"` description updated with a note: "Deletion removes the database from the IRIS configuration but does not cancel pending background work (e.g., extent-index rebuilds) that may have been scheduled against it. The IRIS console may log alerts for such operations post-delete; these are informational and do not indicate tool failure." Fix in [packages/iris-admin-mcp/src/tools/database.ts](../../packages/iris-admin-mcp/src/tools/database.ts) Zod description for the `delete` action. FEAT-5.
- **AC 12.4.5** — **`BOOTSTRAP_VERSION` bump at end of Story 12.4**. Run `pnpm run gen:bootstrap` and commit the updated `packages/shared/src/bootstrap-classes.ts`. The new hash covers all ObjectScript edits from Stories 12.1–12.4 (Security.cls, Interop.cls [×2 stories], Config.cls).
- **AC 12.4.6** — **Live verification pass** (after BOOTSTRAP_VERSION applied to HSCUSTOM):
  - **BUG-1**: `iris_user_password action:"change"` on TESTMCP_PwdUser (create → change → validate-with-new-password → delete) succeeds end-to-end.
  - **BUG-2**: `iris_production_manage action:"create"` on TESTMCP.Prod succeeds; shows up in `iris_production_summary`; delete cleans up.
  - **BUG-3**: `iris_production_control action:"stop"` with no production running returns a clean JSON response; `restart` after creating+starting a production works.
  - **BUG-4**: `iris_database_manage action:"modify"` with `maxSize:20` on TESTMCPDB (recreate the test DB) succeeds; `iris_database_list` shows updated value.
  - **BUG-5**: `iris_docdb_property create {type:"%Integer"}` returns `%Integer` in the list.
  - **BUG-6**: DocDB find with `$gt` returns filtered set, not full set.
  - **Epic 11 regression check**: re-run the 16 Epic 11 verification matrix items — none broken by Epic 12 changes.
- **AC 12.4.7** — Unit tests:
  - `packages/iris-admin-mcp/src/__tests__/database.test.ts` — `it("modify with maxSize routes to SYS.Database path")` (mock), `it("modify with readOnly routes to Config.Databases path")` (mock).
  - `packages/iris-data-mcp/src/__tests__/docdb.test.ts` — `it("property create forwards type parameter")`, `it("find translates $gt to WHERE clause")` (mock), `it("find combines multiple fields with AND")`.
- **AC 12.4.8** — CHANGELOG.md `### Fixed`:
  - "**`iris_database_manage action:\"modify\"` now accepts `maxSize` and `expansionSize`** ([src/ExecuteMCPv2/REST/Config.cls](src/ExecuteMCPv2/REST/Config.cls)) — runtime fields now route through `SYS.Database`; configuration fields continue to route through `Config.Databases`. BUG-4."
  - "**`iris_docdb_property create` now preserves the requested type** ([packages/iris-data-mcp/src/tools/docdb.ts](packages/iris-data-mcp/src/tools/docdb.ts)) — `%Integer`, `%Date`, etc. no longer silently coerced to `%Library.String`. BUG-5."
  - "**`iris_docdb_find` filter is now applied** ([packages/iris-data-mcp/src/tools/docdb.ts](packages/iris-data-mcp/src/tools/docdb.ts)) — `$eq`/`$ne`/`$lt`/`$lte`/`$gt`/`$gte` operators translate to DocDB WHERE clauses. Multiple fields combine with AND. BUG-6."
  - `### Changed`: "**`iris_database_manage action:\"delete\"` description** clarifies post-delete background-alert behavior. FEAT-5."
- **AC 12.4.9** — Build + tests + lint green. Target: +5 new TS tests.

**Tasks / Subtasks**:

- [ ] **Task 1**: Fix database modify Config/SYS split (AC 12.4.1).
- [ ] **Task 2**: Fix DocDB property type forwarding (AC 12.4.2). Research Atelier DocDB endpoint first.
- [ ] **Task 3**: Fix DocDB find filter translation (AC 12.4.3). Define the operator table, implement the translator.
- [ ] **Task 4**: Update database delete description (AC 12.4.4).
- [ ] **Task 5**: Run `pnpm run gen:bootstrap`; commit updated `bootstrap-classes.ts` (AC 12.4.5).
- [ ] **Task 6**: Live verification pass (AC 12.4.6) — the big one.
- [ ] **Task 7**: Unit tests (AC 12.4.7).
- [ ] **Task 8**: CHANGELOG + README updates (AC 12.4.8).
- [ ] **Task 9**: Build + validate (AC 12.4.9).

**Implementation Notes**:
- Story 12.4 is the bootstrap gatekeeper for Epic 12. Order stories 12.1, 12.2, 12.3 before 12.4. Story 12.5 (TS-only) and 12.6 (new handler) come AFTER 12.4's bootstrap bump — 12.6 may require a second bump if the alerts handler lands in a new method; flag during implementation.
- The Config vs SYS split is a candidate new rule after Epic 12 retro — Rule candidate: "when a handler's parameter names match SYS.X runtime properties, route them through SYS.X, not Config.X."

**Out of scope**:
- Supporting `$or`, `$and`, `$not`, `$in` DocDB operators — scope to the 6 comparison operators for this story. Add nested logical operators in a future enhancement.
- Fixing DocDB `index` action (AC 12.4.2 sibling bug from the test pass) — leave to 12.5's feature-gap pass or a separate story.

### Story 12.5: TypeScript tool surface cleanup

**As an** MCP client caller,
**I want** tools to expose the parameters they actually support, reject nonsense defaults, and return consistent filter semantics across servers,
**so that** the suite feels like a single coherent API.

**Trigger**: 2026-04-22 comprehensive test pass. See [sprint-change-proposal-2026-04-22.md](sprint-change-proposal-2026-04-22.md) FEAT-1, FEAT-2, FEAT-3, FEAT-6, FEAT-8, FEAT-9, BUG-7, BUG-8.

**Acceptance Criteria**:

- **AC 12.5.1 (FEAT-1)** — `iris_oauth_manage action:"create" entity:"server"` accepts `customizationNamespace` and `customizationRoles` parameters; `supportedScopes` accepts a space- or comma-separated string and gets split into a JSON array on the wire. Before: create server fails with "required property" errors. After: a minimum-viable OAuth server definition is created successfully. Fix in [packages/iris-admin-mcp/src/tools/oauth.ts](../../packages/iris-admin-mcp/src/tools/oauth.ts).
- **AC 12.5.2 (FEAT-2 — BREAKING, pre-release)** — `iris_rest_manage action:"list"` `scope` values renamed: `"spec-first"` | `"legacy"` | `"all"` (new values). Current values removed. Semantics:
  - `"spec-first"` (default): same as before — only OpenAPI-spec-first apps (via `%REST.API.GetAllRESTApps`).
  - `"legacy"`: only hand-written `%CSP.REST` dispatch classes (via the ExecuteMCPv2 webapp endpoint).
  - `"all"`: union of both — `"spec-first"` items plus `"legacy"` items.
  - Tool description explicitly documents the semantics. Fix in [packages/iris-data-mcp/src/tools/rest.ts](../../packages/iris-data-mcp/src/tools/rest.ts).
- **AC 12.5.3 (FEAT-3)** — `iris_transform_list` and `iris_rule_list` gain `prefix` (client-side dotted-prefix match like `iris_doc_list`) and `filter` (plain-substring match, applied server-side if the IRIS query supports it, else client-side). Mirror the field semantics of `iris_doc_list`. Also add cursor-based pagination (`cursor` + `nextCursor`) if the underlying class count is large — HealthShare installs can have 622+ transforms. Fix in [packages/iris-interop-mcp/src/tools/transforms.ts](../../packages/iris-interop-mcp/src/tools/transforms.ts) and [packages/iris-interop-mcp/src/tools/rules.ts](../../packages/iris-interop-mcp/src/tools/rules.ts).
- **AC 12.5.4 (FEAT-6)** — `iris_rest_manage action:"get"` gains a `fullSpec: boolean = false` parameter. When `fullSpec:false` (default): returns `{name, dispatchClass, namespace, swaggerSpec: {basePath, pathCount, definitionCount, description, title, version}}`. When `fullSpec:true`: returns the full swagger blob as today. Tool description explains the choice. Fix in [packages/iris-data-mcp/src/tools/rest.ts](../../packages/iris-data-mcp/src/tools/rest.ts).
- **AC 12.5.5 (FEAT-8)** — `iris_global_list` `filter` is case-insensitive by default, matching `iris_doc_list` semantics. If the current server-side filter uses ObjectScript's `[` contains operator, wrap both sides in `$ZCONVERT("L")`. Add an optional `caseSensitive:boolean = false` parameter for callers who want the old behavior. Fix in [packages/iris-dev-mcp/src/tools/globals.ts](../../packages/iris-dev-mcp/src/tools/globals.ts) AND [src/ExecuteMCPv2/REST/Global.cls](../../src/ExecuteMCPv2/REST/Global.cls). **This touches ObjectScript — if the change lands in 12.5 rather than 12.4, requires a second bootstrap bump; flag during implementation.** Alternative: implement filter entirely client-side (receive the full list, filter in TS) — loses server-side efficiency but avoids the bump.
- **AC 12.5.6 (FEAT-9 / BUG-8)** — Audit the shared HTTP client's response-body decode path for UTF-8 vs Latin-1. The specific failure: `iris_execute_command` error path renders `خطأ` as `???`, while sibling tools render it correctly. The fix: decode bytes as UTF-8 where they aren't already, OR identify the ObjectScript-side I/O redirect charset quirk and fix it there. Add a unit test that confirms non-ASCII bytes round-trip through a mocked error response.
  - If BUG-7 (`iris_metrics_alerts` mojibake) traces to the same TS-side decode bug, this AC also covers it. If it traces to ObjectScript console-log reader, spin out a follow-up.
- **AC 12.5.7** — Unit tests added:
  - `packages/iris-admin-mcp/src/__tests__/oauth.test.ts` — FEAT-1 (supportedScopes split, customization params).
  - `packages/iris-data-mcp/src/__tests__/rest.test.ts` — FEAT-2 (three scope values), FEAT-6 (summary vs fullSpec).
  - `packages/iris-interop-mcp/src/__tests__/transforms.test.ts` + `rules.test.ts` — FEAT-3 (prefix/filter/pagination).
  - `packages/iris-dev-mcp/src/__tests__/globals.test.ts` — FEAT-8 (case-insensitive filter).
  - Charset decode test — location depends on where the audit fix lands.
- **AC 12.5.8** — CHANGELOG.md:
  - `### Added`: FEAT-1, FEAT-3, FEAT-6 bullets.
  - `### Changed` (BREAKING, pre-release): FEAT-2 scope-value rename.
  - `### Fixed`: FEAT-8, FEAT-9/BUG-8.
- **AC 12.5.9** — Build + tests + lint green. Target: +8 new TS tests.

**Tasks / Subtasks**:

- [ ] **Task 1**: FEAT-1 OAuth server create surface (Zod schema + wire translation).
- [ ] **Task 2**: FEAT-2 `rest_manage scope` rename. Breaking change — update all READMEs and CHANGELOG to flag prominently.
- [ ] **Task 3**: FEAT-3 `transform_list` + `rule_list` prefix/filter/pagination.
- [ ] **Task 4**: FEAT-6 `rest_manage get fullSpec` mode.
- [ ] **Task 5**: FEAT-8 global-list case-insensitive filter. Decide server-side vs client-side; if server-side, coordinate with Story 12.4 bootstrap bump.
- [ ] **Task 6**: FEAT-9/BUG-8 UTF-8 decode audit.
- [ ] **Task 7**: Unit tests (AC 12.5.7).
- [ ] **Task 8**: CHANGELOG + README updates per feature.
- [ ] **Task 9**: Build + validate.

**Implementation Notes**:
- Story 12.5 is TypeScript-only *except* for the FEAT-8 case-insensitive filter question. Prefer the client-side implementation to keep Story 12.5 bootstrap-free. If server-side performance is a concern (large namespaces), bump BOOTSTRAP_VERSION a second time — both are acceptable.
- FEAT-2's breaking change is the second pre-release SSL-class break (first was Epic 11). Make sure the combined migration guide covers both.

**Out of scope**:
- Any tool not in the bullet list above.
- Additional DocDB operators beyond AC 12.4.3's six comparisons.

### Story 12.6: `iris_alerts_manage` new tool

**As an** operator watching IRIS alerts via `iris_metrics_alerts`,
**I want** a counterpart tool that clears or acknowledges alerts,
**so that** I can respond to and dismiss alerts without resorting to the Management Portal or terminal commands.

**Trigger**: 2026-04-22 comprehensive test pass. See [sprint-change-proposal-2026-04-22.md](sprint-change-proposal-2026-04-22.md) FEAT-7.

**Acceptance Criteria**:

- **AC 12.6.1** — New tool `iris_alerts_manage` in `packages/iris-ops-mcp/src/tools/alerts.ts` (or equivalent), registered in the server's tools list. Actions: `clear` (clear a specific alert by index), `clearAll` (clear all active alerts), `acknowledge` (mark alert as acknowledged without removing).
- **AC 12.6.2** — Handler method `AlertsManage()` in `src/ExecuteMCPv2/REST/Monitor.cls` (extending the existing alerts-related code in that class — or a new `Alerts.cls` if cleaner). Research first: `^IRIS.Msg("Errors")` global shape + `$SYSTEM.Event.Clear()` API. Determine whether clear means removing from the console log or from an active-alerts list.
- **AC 12.6.3** — Tool annotations: `readOnlyHint:false`, `destructiveHint:true` (clearing alerts is destructive), `idempotentHint:true`, `openWorldHint:false`.
- **AC 12.6.4** — PRD addition: a new FR in the Operations & Monitoring section (`prd.md`) capturing the alerts-manage capability. Number depends on current PRD state — use the next available FR number.
- **AC 12.6.5** — Unit tests:
  - `packages/iris-ops-mcp/src/__tests__/alerts.test.ts` — `it("clear requires index parameter")`, `it("clearAll clears all active alerts")`, `it("acknowledge returns acknowledgedAt timestamp")`.
- **AC 12.6.6** — **Live verification**: trigger an alert via `iris_execute_command` calling `$SYSTEM.Event.Alert("TESTMCP alert")` in a probe class, verify via `iris_metrics_alerts`, call `iris_alerts_manage action:"clear" index:<n>`, verify via `iris_metrics_alerts` that the alert is gone. Clean up probe class. If Story 12.6 adds a new handler method, run `gen:bootstrap` and verify the second BOOTSTRAP_VERSION bump auto-upgrades the class cleanly.
- **AC 12.6.7** — Documentation:
  - `tool_support.md`: add `iris_alerts_manage` row.
  - `packages/iris-ops-mcp/README.md`: new tool entry.
  - `prd.md`: new FR line.
  - `CHANGELOG.md` `### Added`: "**New tool `iris_alerts_manage`** ([packages/iris-ops-mcp/src/tools/alerts.ts](packages/iris-ops-mcp/src/tools/alerts.ts)) — clear, clearAll, or acknowledge active IRIS alerts. Counterpart to `iris_metrics_alerts`. FEAT-7."
- **AC 12.6.8** — Build + tests + lint green. Target: +3 new TS tests.

**Tasks / Subtasks**:

- [ ] **Task 1**: Research IRIS alert-clearing API. Read `irislib/%SYS/%SYSTEM.Event.cls`; use Perplexity or live-probe as needed.
- [ ] **Task 2**: Design handler method signature. Clear by index? By message match? Both? Decide and document.
- [ ] **Task 3**: Implement ObjectScript handler in `Monitor.cls` or new `Alerts.cls`.
- [ ] **Task 4**: Implement TS tool with Zod schema.
- [ ] **Task 5**: Unit tests.
- [ ] **Task 6**: Live verification (with BOOTSTRAP bump if new handler method).
- [ ] **Task 7**: PRD / tool_support.md / README / CHANGELOG updates.
- [ ] **Task 8**: Build + validate.

**Implementation Notes**:
- Story 12.6 is the only Epic 12 story that adds a new tool. If the IRIS API for clearing alerts is tricky or non-idempotent, consider scope-down to just `acknowledge` (which is additive/safe) and defer `clear`/`clearAll` to a follow-up.
- This story's bootstrap interaction is ambiguous until implementation: if it adds a new ObjectScript method, a second bootstrap bump is needed (12.4 did one; 12.6 may need another). Either accept the double-bump or squeeze 12.6's handler changes into 12.4's ObjectScript commit.

**Out of scope**:
- Alert filtering/query capabilities beyond the current `iris_metrics_alerts` surface — this story is just the CRUD counterpart.
- Audit-log integration for alert-clear actions (future work).

---

## Epic 13: Post-Epic-12 Tooling Enhancements — Macro-Expanded Routine Lookup

**Goal**: Close the capability gap between the IRIS MCP Server Suite and the external `intersystems-objectscript-routine-mcp` server by adding a dedicated tool that resolves a class name to its compiled-intermediate routine — the macro-expanded form that IRIS actually executes and that error traces reference.

**Scope**: One new tool in `@iris-mcp/dev` plus documentation rollup. Pure TypeScript, Atelier-only — no `ExecuteMCPv2.*` classes, so `BOOTSTRAP_VERSION` is unchanged and existing installs upgrade via `pnpm install && pnpm turbo run build` plus an MCP server restart.

**Functional Requirements (new)**:
- **FR110** (macro-expanded routine lookup): Developer can retrieve the compiled-intermediate routine (`.1.int` or `.int`) corresponding to a class, given only the class name — without needing to know IRIS's generation-numbering or extension conventions. The tool resolves the class name to a candidate list (`.1.int` → `.int`) and returns the content of the first candidate that exists. Fails fast on auth or network errors; returns a structured "not compiled" hint on all-candidates-404.

**Stories**:
- 13.1 `iris_routine_intermediate` — class-to-compiled-intermediate routine lookup
- 13.2 Documentation rollup (README suite + per-package + tool_support.md + CHANGELOG + tool-description cross-refs)

**Out of scope (deferred)**:
- Per-alert `clear` by index and alert `acknowledge` (carried forward from Epic 12 `deferred-work.md`) — not absorbed; those remain deferred pending demand.
- Fetching `.mac` (pre-expansion source routine) by class name — `iris_doc_get` handles this via exact name today; add to Epic 13 only if demand materializes.
- Iterating generation numbers beyond `.1.int` (e.g., `.2.int`) — IRIS rarely emits `.N.int` for N > 1 in normal compilation; defer to future hardening pass.

### Story 13.1: `iris_routine_intermediate` — Class-to-Compiled-Intermediate Routine Lookup

**As an** AI client or developer debugging an IRIS class that uses `$$$macros`,
**I want** to fetch the compiled-intermediate routine (`.1.int`) for a class by its bare name,
**so that** I can see what the macros expand to at runtime — the form IRIS actually executes and that error traces reference — without needing to know IRIS's generation-numbering or extension conventions.

**Acceptance Criteria**:

- **AC 13.1.1** — Tool registered as `iris_routine_intermediate` in `@iris-mcp/dev`. Flat underscore name per Epic 9 convention. Annotations: `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, `openWorldHint: false`. `scope: "NS"`.
- **AC 13.1.2** — Input schema:
  - `name` (string, **required**) — class name, with or without the `.cls` suffix (e.g., `"Ens.Director"`, `"Ens.Director.cls"`, `"MyApp.Service"`). Leading `.` or `..` segments rejected by `validateDocName()` (same path-traversal guard used by `iris_doc_get`).
  - `namespace` (string, optional) — per-call namespace override. Defaults to configured namespace.
  - `format` (enum `"udl" | "xml"`, optional, default `"udl"`) — Atelier document format for the returned content. Matches `iris_doc_get`'s `format` param.
- **AC 13.1.3** — Resolution algorithm (mirrors external tool's [buildRoutineDocCandidates](../../sources/intersystems-objectscript-mcp/src/index.ts#L104)):
  1. Strip `.cls` suffix if present.
  2. Build candidate list in order: `<Name>.1.int`, `<Name>.int`.
  3. For each candidate, call `GET /api/atelier/v{N}/{ns}/doc/{candidate}` via the shared `IrisHttpClient`:
     - **Success (200)**: return the candidate's content immediately; record which candidate was resolved.
     - **404**: continue to next candidate.
     - **401/403**: fail fast with auth error — do not continue candidate loop.
     - **5xx transient**: one retry per candidate (aligned with existing `iris_doc_get` retry behavior, if any; otherwise single attempt).
     - **Network misconfig** (`ECONNREFUSED`, `ETIMEDOUT`, etc.): fail fast with connection-hint message.
  4. If all candidates 404: return a structured "not compiled" error suggesting the caller compile the class via `iris_doc_compile` first.
- **AC 13.1.4** — Output shape on success:
  ```json
  {
    "name": "Ens.Director",
    "resolvedDoc": "Ens.Director.1.int",
    "namespace": "%SYS",
    "content": "...lines joined by \\n...",
    "candidatesTried": ["Ens.Director.1.int"]
  }
  ```
  On all-candidates-404:
  ```json
  {
    "name": "Ens.Director",
    "namespace": "%SYS",
    "candidatesTried": ["Ens.Director.1.int", "Ens.Director.int"],
    "hint": "No compiled intermediate routine found. The class may not be compiled in this namespace — try iris_doc_compile first."
  }
  ```
  Returned with `isError: true` in the all-404 case, matching the pattern from `iris_doc_get`.
- **AC 13.1.5** — Implementation location: new `packages/iris-dev-mcp/src/tools/routine.ts`. Register in `packages/iris-dev-mcp/src/tools/index.ts`. Reuses `validateDocName()` and the shared `IrisHttpClient` — no new transport code.
- **AC 13.1.6** — Tool description explicitly contrasts with `iris_doc_get` and `iris_macro_info` so LLMs pick the right tool. Required phrasing:
  > Given a class name, fetch the compiled-intermediate routine — the macro-expanded form IRIS actually executes at runtime. Auto-resolves the class name to the `.1.int` / `.int` candidate IRIS emits during compilation; use `iris_doc_get` when you need a specific doc by exact name with extension. Use `iris_macro_info` when you need individual macro definitions and source locations rather than the expanded routine body.
- **AC 13.1.7** — Cross-reference back-links added:
  - `iris_doc_get` description gets one sentence: "To fetch the macro-expanded compiled intermediate of a class by its bare name, see `iris_routine_intermediate`."
  - `iris_macro_info` description gets one sentence: "For the fully-expanded routine body as IRIS compiles it, see `iris_routine_intermediate`."
- **AC 13.1.8** — Unit tests in new `packages/iris-dev-mcp/src/__tests__/routine.test.ts`:
  - Happy path: `.1.int` resolves on first try; response shape correct.
  - Fallback path: `.1.int` returns 404, `.int` succeeds; `candidatesTried` reflects both.
  - All-404 path: both candidates 404; returns `isError: true` with hint.
  - Auth-failure path: 401 on first candidate; fails fast without trying next.
  - Network-misconfig path: connection-refused error surfaces hint.
  - Namespace override: explicit `namespace` arg overrides configured default.
  - `.cls` suffix stripping: `"Pkg.Class.cls"` and `"Pkg.Class"` produce identical candidate lists.
  - Path traversal rejected: `"../Secret"` returns validation error without making an HTTP call.
- **AC 13.1.9** — No `BOOTSTRAP_VERSION` change. No ObjectScript changes. Verified by test harness: `bootstrap-classes.ts` hash unchanged.
- **AC 13.1.10** — Build + tests + lint green. Target test count growth: +8 dev-mcp tests. Overall: 1145 + 8 = 1153 (approximately, depending on intervening changes).

**Implementation Notes**:
- The external tool's candidate logic is straightforward — port the algorithm (not the code) to match the suite's existing `ToolDefinition` / `IrisHttpClient` idioms.
- The response body from Atelier `/doc/` is `{result: {name, cat, content: [lines]}}`. The `content` array joins with `\n` for the tool's output `content` field. Preserve `cat` and other metadata only if it informs the caller (likely drop to keep the response compact — the key payload is the content string and which candidate resolved).
- Do NOT reuse the external tool's `axios` stack; use the suite's shared `IrisHttpClient` so auth, timeouts, and error handling are unified.
- The `.mac` extension is intentionally **not** in the candidate list. `.mac` is source routine (pre-expansion), not compiled intermediate — a user wanting source routine should use `iris_doc_get` with the explicit `.mac` name. Document this distinction in the tool description's "see also" paragraph.

### Story 13.2: Documentation Rollup — README Suite + Per-Package + tool_support.md + CHANGELOG + Cross-Refs

**As a** user evaluating or upgrading the IRIS MCP Server Suite,
**I want** `iris_routine_intermediate` documented consistently across the suite and per-package READMEs, the API catalog, the changelog, and related tool descriptions,
**so that** I can discover, choose, and use it the same way I would any pre-existing tool — and so that existing `@iris-mcp/dev` installs know what the upgrade brings.

**Acceptance Criteria**:

- **AC 13.2.1** — [README.md](../../README.md) (suite-level):
  - Update the `@iris-mcp/dev` row of the Servers table so the tool count reflects the new total (`23` → `24`).
  - Update the bullet description of `@iris-mcp/dev` to mention "macro-expanded routine lookup" alongside the existing capabilities.
  - No other changes — the suite README stays high-level.
- **AC 13.2.2** — [packages/iris-dev-mcp/README.md](../../packages/iris-dev-mcp/README.md):
  - Add `iris_routine_intermediate` to the tool catalog table in the same column format as existing rows.
  - Add one `<details>` example block in the "Tool Examples" section showing a realistic input (e.g., `Ens.Director`) + expected output including the `resolvedDoc` field.
  - Update any "Tools: N" count callouts in the package README to the new number.
- **AC 13.2.3** — [tool_support.md](../../tool_support.md):
  - Add one row to the `@iris-mcp/dev` table: `iris_routine_intermediate` → 🟦 Atelier → `GET /api/atelier/v{N}/{ns}/doc/{name}` (candidate fallback).
  - Update the per-table "**Mix:**" line: `17 Atelier · 6 ExecuteMCPv2 · 0 other` → `18 Atelier · 6 ExecuteMCPv2 · 0 other`.
  - Update the `@iris-mcp/dev` heading count: `(23)` → `(24)`.
  - Update the "Suite-wide rollup" section totals: `Atelier 17` → `Atelier 18`, `Total 87` → `Total 88`, and the dev-row total `23` → `24`.
- **AC 13.2.4** — [CHANGELOG.md](../../CHANGELOG.md):
  - New `## [Pre-release — 2026-04-23]` entry with an `### Added` section.
  - Entry: "**New tool `iris_routine_intermediate`** ([packages/iris-dev-mcp/src/tools/routine.ts](packages/iris-dev-mcp/src/tools/routine.ts)) — fetches the compiled-intermediate routine (`.1.int` / `.int`) corresponding to a class name, for LLMs that need to see macro-expanded code. Closes capability gap vs. external `intersystems-objectscript-routine-mcp`. FR110 / Epic 13."
  - Call out that the change is TypeScript-only — no `BOOTSTRAP_VERSION` bump, no ObjectScript redeploy on existing installs.
- **AC 13.2.5** — Cross-reference linking in existing tool descriptions (already listed in AC 13.1.7 but verified as part of docs rollup):
  - `iris_doc_get` description: one-sentence pointer added.
  - `iris_macro_info` description: one-sentence pointer added.
- **AC 13.2.6** — Cross-reference check: grep the repo for any document listing tool counts per package (beyond the three files in AC 13.2.1–13.2.3) and update as found. Known candidates: [`_bmad-output/planning-artifacts/prd.md`](../_bmad-output/planning-artifacts/prd.md) (FR numbering), [`packages/iris-mcp-all/README.md`](../../packages/iris-mcp-all/README.md). Do NOT update [`_bmad-output/implementation-artifacts/*`](../_bmad-output/implementation-artifacts/) — those are historical sprint logs.

**Implementation Notes**:
- This story lands as the final commit of Epic 13, after 13.1 is merged.
- No code change; pure docs. Lands in one commit.
- PR description should link to Story 13.1 so the doc delta is reviewable against the tool implementation.

---

# Management Portal Tool Expansion (Epics 14–17 — added 2026-06-15)

Source: [sprint-change-proposal-2026-06-15.md](./sprint-change-proposal-2026-06-15.md) + [research/mcp-tool-expansion-gap-analysis-2026-06-15.md](./research/mcp-tool-expansion-gap-analysis-2026-06-15.md).

> **Backward compatibility — HARD CONSTRAINT (applies to all of Epics 14–17):** Every change in these epics MUST be strictly additive. The suite has live users. With no `IRIS_PROFILES` and no `IRIS_GOVERNANCE` configured, every server must behave byte-for-byte as it does today — the default profile is synthesized from the existing `IRIS_*` variables, and the governance default seed leaves **every previously-available tool action enabled**. New `server` parameters are optional; new tools and new write actions are opt-in. **No existing tool name, parameter, default, output shape, or behavior may change.** Governance only adds the *ability* to restrict (opt-in) plus default-off for *newly-introduced* write actions — it never disables a capability users have today. This is a release gate: any breaking change is a defect.

## Epic 14: Platform Foundation — Multi-Server Profiles & Tool Governance (cross-cutting)

**Goal**: Give the suite two new platform capabilities — address multiple IRIS instances from one running server via named profiles, and govern tool availability at the action level — without breaking any existing single-server, ungoverned configuration.

**Scope**: Shared-core work in `@iris-mcp/shared` (connection resolution, governance engine, `resources` capability) plus a uniform `server` parameter across all five servers. **TypeScript-only — no new ObjectScript classes, so `BOOTSTRAP_VERSION` is unchanged.** Configuration is supplied as JSON blobs in environment variables (`IRIS_PROFILES`, `IRIS_GOVERNANCE`); absence of both = today's exact behavior. **Strictly additive — see the backward-compatibility constraint above.**

> **🔑 De-risking priority (read before starting this epic):** the single highest-risk behavior here is **per-profile session isolation** (arch decision D1) — concurrent calls to different profiles must NEVER share cookies / CSRF token / session state in `IrisHttpClient`. If it's wrong, every multi-server tool call is unsafe. **Treat its tests as the priority verification for the whole epic:** the unit-level isolation test (Story 14.1, **AC 14.1.6**) should go red-to-green early, and the cross-server end-to-end isolation + governance-gate test (Story 14.5, **AC 14.5.6**) gates "Epic 14 done." Prove isolation first; build outward from there.

**Functional Requirements (new)**:
- **FR111**: Operator can define multiple named IRIS server profiles (host, port, username, password, namespace, HTTPS) via an `IRIS_PROFILES` JSON environment variable. The existing `IRIS_*` variables define the default profile, preserving backward compatibility.
- **FR112**: AI client can target a specific server profile per tool call via an optional `server` parameter present on every tool; omitting it uses the default profile. The `server` parameter carries only the profile name — credentials never appear in tool arguments.
- **FR113**: Operator can govern tool availability at the subfunction (action) level via an `IRIS_GOVERNANCE` JSON environment variable, resolved as a two-layer cascade `profile.explicit ?? global.explicit ?? defaultSeed`. The default seed enables all existing actions and all new read actions, and disables all new write/change actions.
- **FR114**: Server enforces governance at call time, rejecting a disabled action with a structured error identifying the action and the target profile. All tools remain advertised (enforcement is per-call because the governing profile is selected per-call).
- **FR115**: AI client can read the effective governance policy for a given profile via an MCP resource (`iris-governance://{profile}`), advisory only.

**Stories**:
- 14.1 Multi-server profiles — config model + connection resolution (shared)
- 14.2 `server` parameter across all tool schemas (all 5 servers)
- 14.3 Governance policy model, action classification & cascade resolution (shared)
- 14.4 Call-time governance enforcement & structured denial error
- 14.5 Governance discovery resource + `resources` capability
- 14.6 Documentation rollup — README + client-config + per-package

**Out of scope (deferred)**:
- Raw per-call connection overrides (url/port/user/pass as params) — named profiles cover the requirement.
- Server-side (IRIS) governance enforcement — enforcement is at the MCP server layer only.
- Profile/policy hot-reload — config read at startup; restart to change.

### Story 14.0: Epic 13 Deferred Cleanup

*Runtime story created during the epic cycle, not planned in this document; its record is `_bmad-output/implementation-artifacts/14-0-epic-13-deferred-cleanup.md`. Heading added 2026-10-14 so `sprint_plan.py generate` keeps the tracker key `14-0-epic-13-deferred-cleanup` (sprint-change-proposal-2026-10-14-competitive-skills-distribution.md, section 4.2).*

### Story 14.1: Multi-Server Profiles — Config Model & Connection Resolution

**As an** operator running the MCP suite against more than one IRIS instance,
**I want** to define named server profiles and have the connection layer resolve the right one per call,
**so that** one running server process can target prod, staging, or dev without separate processes — while my existing single-server setup keeps working untouched.

**Acceptance Criteria**:
- **AC 14.1.1** — `@iris-mcp/shared` parses an `IRIS_PROFILES` env var (JSON object: `{ "<name>": { host, port, username, password, namespace, https } }`) at startup into a profile registry. Malformed JSON fails fast with a clear startup error naming the offending var.
- **AC 14.1.2** — The **default profile** is synthesized from the existing `IRIS_HOST`/`IRIS_PORT`/`IRIS_USERNAME`/`IRIS_PASSWORD`/`IRIS_NAMESPACE`/`IRIS_HTTPS` vars and registered under a reserved name (`default`). When `IRIS_PROFILES` is absent, only the default profile exists — **byte-for-byte today's behavior** (back-compat gate).
- **AC 14.1.3** — A profile in `IRIS_PROFILES` may omit fields; omitted fields inherit from the default profile (so a profile can override just `host`).
- **AC 14.1.4** — `IrisHttpClient` resolves connection config by profile name; sessions/cookies are cached **per profile** (no cross-profile session bleed).
- **AC 14.1.5** — A `resolveProfile(name?)` helper returns the named profile or the default when `name` is undefined; an unknown profile name throws a structured error listing valid profile names.
- **AC 14.1.6** — Unit tests: default-only (no `IRIS_PROFILES`), multi-profile parse, field inheritance, unknown-profile error, per-profile session isolation, malformed-JSON startup failure.
- **AC 14.1.7** — **Lazy per-profile bootstrap (arch decision D8):** the default profile's client is created eagerly at startup (preserving today's bootstrap/health-check/Atelier-negotiation). A non-default profile's client is created on first use; for custom-REST tools, the framework attempts the existing auto-bootstrap flow (`server-base.ts:411-433`) once per profile and, on failure, returns the existing structured "steps succeeded/failed + manual remediation" report (FR12/FR13) as a clear error — never a silent no-op. Atelier-only tools never trigger bootstrap.

**Implementation Notes**:
- Default profile name `default` is reserved; if `IRIS_PROFILES` defines `default`, it overrides the `IRIS_*`-derived one (with a startup warning).
- Credentials never leave the server process — the `server` param (Story 14.2) carries only the profile name.
- Per-profile client registry: `Map<profileName, IrisHttpClient>` with per-profile session/cookie isolation and cached Atelier version (arch decisions D1/D8).

### Story 14.2: `server` Parameter Across All Tool Schemas

**As an** AI client told to "use the prod server",
**I want** every tool to accept an optional `server` profile-name parameter,
**so that** I can target a profile per call without any other change, and omitting it transparently uses the default.

**Acceptance Criteria**:
- **AC 14.2.1** — Every tool in all five servers gains an **optional** `server` (string) parameter: "Named server profile to target for this call (from `IRIS_PROFILES`). Omit to use the default server."
- **AC 14.2.2** — The shared tool-registration helper injects `server` into each tool's Zod schema centrally (not hand-added per tool), so coverage is uniform and future tools inherit it.
- **AC 14.2.3** — `server` resolves via `resolveProfile` (14.1) and selects the connection for that call; concurrent calls with different `server` values do not interfere (analogous to the existing per-call `namespace` override, FR7b/FR7c).
- **AC 14.2.4** — Omitting `server` → default profile. **Existing clients that never send `server` are unaffected** (back-compat gate).
- **AC 14.2.5** — Precedence with `namespace`: `server` selects the instance/profile; `namespace` still overrides the namespace within that profile. Both may be combined.
- **AC 14.2.6** — Tests confirm `server` is present on a representative tool per server, resolution works, unknown-profile errors surface cleanly, and concurrent mixed-profile calls stay isolated.

**Implementation Notes**:
- Inject centrally where tool annotations are applied in `@iris-mcp/shared` registration. Avoid touching each tool file.

### Story 14.3: Governance Policy Model, Action Classification & Cascade Resolution

**As an** operator protecting an instance from unwanted mutations,
**I want** a policy model that enables/disables tool actions with a global baseline and per-profile overrides,
**so that** I can lock down writes globally and tune exceptions per environment, with safe defaults.

**Acceptance Criteria**:
- **AC 14.3.1** — Each tool action carries `mutates: 'read' | 'write'` classification metadata declared at registration.
- **AC 14.3.2** — `@iris-mcp/shared` parses `IRIS_GOVERNANCE` (JSON: `{ "global": { "<tool|tool:action>": true|false }, "profiles": { "<name>": { ... } } }`) at startup; malformed JSON fails fast with a clear error.
- **AC 14.3.3** — The **default seed**: existing actions = enabled; new `read` actions = enabled; new `write` actions = **disabled**. Actions added in Epics 14–17 are tagged (e.g. `isNew: true`) so the seed provably never disables a pre-existing action (back-compat gate).
- **AC 14.3.4** — Effective resolution implements `effective(action, profile) = profile.explicit(action) ?? global.explicit(action) ?? defaultSeed(action)`. A profile override may enable or disable, in either direction.
- **AC 14.3.5** — Resolution is unit-tested across: default-seed only, global-enable of a new write action, profile override down (disable globally-enabled), profile override up (re-enable globally-disabled), silent-profile-inherits-global, and unknown-action handling.
- **AC 14.3.6** — A `getEffectivePolicy(profile)` API returns the full enabled/disabled action map for a profile (consumed by 14.4 enforcement and 14.5 resource).
- **AC 14.3.7** — **Provable back-compat baseline (arch decision D3):** a build-time generator `scripts/gen-governance-baseline.mjs` (mirroring `gen-bootstrap.mjs`) enumerates every existing tool and its `action`-enum values into a checked-in `packages/shared/src/governance-baseline.ts` (generated, output-only — Rule #18; header comment `// DO NOT EDIT — regenerate via pnpm run gen:governance-baseline`). The default seed derives "is this action new?" from membership in this baseline (in-baseline → grandfathered enabled; not-in-baseline → new, read enabled / write disabled). A `gen:governance-baseline` script is added to `package.json` and run wherever `gen:bootstrap` drift is checked. A test asserts that, under an empty `IRIS_GOVERNANCE`, **every** baseline action resolves to enabled — the mechanical proof of "no existing capability disabled by default."

**Implementation Notes**:
- Keep classification co-located with tool registration so it can't drift from the tool set.
- The "new vs existing" distinction for the seed proves back-compat: every action that existed before Epic 14 stays enabled under an empty `IRIS_GOVERNANCE`.

### Story 14.4: Call-Time Governance Enforcement & Structured Denial Error

**As an** operator,
**I want** disabled actions rejected when invoked,
**so that** the policy is actually enforced regardless of which profile a call targets.

**Acceptance Criteria**:
- **AC 14.4.1** — Every tool invocation passes through a governance gate that evaluates `getEffectivePolicy(resolvedProfile)` for the call's resolved `server` profile **before** reaching the handler.
- **AC 14.4.2** — A disabled action returns a structured error (e.g. `action 'iris_backup_manage:run' is disabled by governance policy for server 'prod'`) with a machine-readable code; the IRIS handler is never called.
- **AC 14.4.3** — Enforcement is **call-time** (not advertise-time): all tools remain in `tools/list`. Rationale documented inline — the governing profile is per-call.
- **AC 14.4.4** — Read actions and all existing actions are unaffected when no governance config is present (default seed) — **back-compat gate**.
- **AC 14.4.5** — Tests: denied write action blocked + correct error; same action allowed under a profile that re-enables it; existing action always allowed under empty config; gate runs after profile resolution.

**Implementation Notes**:
- Implement as a wrapper in the shared registration framework so all servers inherit it uniformly.

### Story 14.5: Governance Discovery Resource & `resources` Capability

**As an** AI client,
**I want** to read the effective governance policy for a profile,
**so that** I can avoid attempting blocked actions — without the resource being a security dependency.

**Acceptance Criteria**:
- **AC 14.5.1** — Each server declares the MCP **`resources` capability** in its initialize response (net-new — suite is tools-only today). This is additive: clients that ignore `resources` are unaffected.
- **AC 14.5.2** — Implements `resources/list` (a default/global policy resource) and `resources/templates/list` exposing `iris-governance://{profile}`.
- **AC 14.5.3** — `resources/read` of `iris-governance://{profile}` returns the effective enabled/disabled action map for that profile (from `getEffectivePolicy`), as JSON; unknown profile → structured error.
- **AC 14.5.4** — The resource is **advisory** — the call-time gate (14.4) remains the authoritative boundary; a client that never reads the resource still gets correct enforcement.
- **AC 14.5.5** — Tests: capability advertised, list/templates/read shapes, per-profile policy correctness, unknown-profile error.
- **AC 14.5.6** — **Cross-server foundation integration test (arch decisions D1/D5):** an end-to-end test across at least two servers verifies (a) **per-profile session isolation** — concurrent calls to two profiles do not share cookies / CSRF token / session state (D1); and (b) **uniform governance enforcement** — a write action disabled by policy is rejected at call time identically on each server, while read actions pass (D5). This story explicitly owns the cross-cutting risk that per-story unit tests (e.g. AC 14.1.6) do not cover end-to-end.

**Implementation Notes**:
- Add resource plumbing to the shared server base so all five servers expose it consistently.
- Reference: project MCP spec ref (2025-11-25) confirms `resources/templates/list` and the `resources` capability.
- AC 14.5.6 is the foundation's highest-value test — land it before declaring Epic 14 done.

### Story 14.6: Documentation Rollup — Multi-Server & Governance

**As a** user configuring the suite,
**I want** clear docs for profiles and governance,
**so that** I can set them up correctly with copy-pasteable, correctly-escaped examples.

**Acceptance Criteria**:
- **AC 14.6.1** — Root `README.md`: extend the *Set Environment Variables* table with `IRIS_PROFILES` / `IRIS_GOVERNANCE`; add a *Multiple Servers & Governance* subsection under *Configure Your MCP Client* with worked examples.
- **AC 14.6.2** — `docs/client-config/claude-code.md`, `claude-desktop.md`, `cursor.md`: add profile + governance config blocks per client, with **correctly-escaped JSON-in-env** examples that copy-paste without breaking the client config.
- **AC 14.6.3** — Each per-package README (`iris-dev`, `iris-admin`, `iris-interop`, `iris-ops`, `iris-data`) + `iris-mcp-all`: note the `server` param and link to the shared profile/governance docs.
- **AC 14.6.4** — A worked governance example (enable `iris_backup_manage:run` globally, disable it for the `prod` profile) is shown end-to-end.
- **AC 14.6.5** — Backward-compat statement: "existing single-server `IRIS_*` setups require no changes."
- **AC 14.6.6** — CHANGELOG entry for the foundation feature.

## Epic 15: Security & Admin Tools (iris-admin-mcp)

**Goal**: Close the largest security-management gaps in the portal surface — service toggling, LDAP, X.509 certs, audit, and column/schema SQL privileges — all governed (write actions default-disabled).

**Scope**: New ObjectScript REST handler methods (namespace `%SYS` per Rule #3) for `Security.Services`, `Security.LDAPConfigs`, `%SYS.X509Credentials`, `Security.Events`/`%SYS.Audit`; SQL GRANT/REVOKE for privileges; new TypeScript tools in `@iris-mcp/admin`. **One `BOOTSTRAP_VERSION` bump** at the closing story covers all Epic-15 ObjectScript. Built on the Epic 14 foundation (each tool ships with `server` param + governance classification). **Strictly additive — no existing admin tool changes.**

**Functional Requirements (new)**:
- **FR116**: Administrator can list IRIS services, enable/disable them, and configure their authentication settings (`Security.Services`).
- **FR117**: Administrator can list, get, create, modify, delete, and test LDAP configurations (`Security.LDAPConfigs`).
- **FR118**: Administrator can list, get, import, and delete X.509 certificate credentials (`%SYS.X509Credentials`).
- **FR119**: Administrator can enable/disable auditing, configure audit events, and view/purge/export the audit log (`Security.Events` + `%SYS.Audit`).
- **FR120**: Administrator can grant and revoke column-level and schema-level SQL privileges (`iris_resource_manage` enhancement).

**Stories**:
- 15.1 `iris_service_manage` — Security.Services
- 15.2 `iris_ldap_manage` — Security.LDAPConfigs
- 15.3 `iris_x509_manage` — %SYS.X509Credentials
- 15.4 `iris_audit_manage` — Security.Events + %SYS.Audit
- 15.5 `iris_resource_manage` — column/schema SQL privilege enhancement
- 15.6 BOOTSTRAP_VERSION bump + live verification + documentation rollup

**Out of scope (deferred)**: encryption key management, phone providers (2FA), authentication-method wizards — deferred per research doc Tier 3.

### Story 15.0: Epic 14 Deferred Cleanup

*Runtime story created during the epic cycle, not planned in this document; its record is `_bmad-output/implementation-artifacts/15-0-epic-14-deferred-cleanup.md`. Heading added 2026-10-14 so `sprint_plan.py generate` keeps the tracker key `15-0-epic-14-deferred-cleanup` (sprint-change-proposal-2026-10-14-competitive-skills-distribution.md, section 4.2).*

### Story 15.1: `iris_service_manage` — IRIS Service Configuration
**As an** administrator, **I want** to list and toggle IRIS services and their auth settings, **so that** I can harden an instance (e.g. disable `%Service_Telnet`) via the agent.
**Acceptance Criteria**:
- **AC 15.1.1** — Tool `iris_service_manage` in `@iris-mcp/admin`. Actions: `list`, `get`, `enable`, `disable`, `set`. Annotations: `list`/`get` `readOnlyHint:true`; `enable`/`disable`/`set` `readOnlyHint:false`.
- **AC 15.1.2** — Governance: `enable`/`disable`/`set` classified `mutates:write` → **default-disabled**; `list`/`get` `read` → enabled.
- **AC 15.1.3** — Backed by a `%SYS` handler method reading/writing `Security.Services` (`List`, `Get`, `Modify`); namespace save/restore per Rule (no `New $NAMESPACE`).
- **AC 15.1.4** — Input: `action`, `name` (service, e.g. `%Service_SQL`), `settings` (for `set`/auth), `server` (profile), `namespace`. Output: service list/properties or a structured result.
- **AC 15.1.5** — Errors propagate via `SanitizeError` (Rule #9); `%Status` text preserved.
- **AC 15.1.6** — Unit tests: list, get, enable/disable round-trip (mocked), governance-disabled-by-default assertion.

**Implementation Notes**: Read `Security.Services` source in `irislib`/`irissys` first (Rule #2). Handler likely in a new `ExecuteMCPv2.REST.Security`-adjacent method or a new `Services` handler class.

### Story 15.2: `iris_ldap_manage` — LDAP Configurations
**As an** administrator, **I want** to manage and test LDAP configs, **so that** I can configure delegated auth via the agent.
**Acceptance Criteria**:
- **AC 15.2.1** — Tool with actions `list`, `get`, `create`, `modify`, `delete`, `test`. Read actions read-only; mutating actions default-disabled by governance.
- **AC 15.2.2** — Backed by `Security.LDAPConfigs` (%SYS); `test` exercises a connection check.
- **AC 15.2.3** — Input: `action`, `name`, `settings`, `server`, `namespace`. Output: config(s) / test result.
- **AC 15.2.4** — Sensitive fields (bind password) redacted in output per Rule #9 redaction guidance.
- **AC 15.2.5** — Unit tests cover each action + governance defaults.

**Implementation Notes**: Verify `Security.LDAPConfigs` query/property shape against source (Rule #2). Confirm a test-connection API exists; if not, scope `test` to a config-validity check and note it.

### Story 15.3: `iris_x509_manage` — X.509 Certificate Credentials
**As an** administrator, **I want** to manage X.509 credentials, **so that** I can administer certs used by SSL configs and services.
**Acceptance Criteria**:
- **AC 15.3.1** — Tool with actions `list`, `get`, `import`, `delete`. Read actions read-only; `import`/`delete` default-disabled.
- **AC 15.3.2** — Backed by `%SYS.X509Credentials`.
- **AC 15.3.3** — `import` accepts a certificate (path or base64 per handler capability — determine during impl); `get`/`list` never return private-key material.
- **AC 15.3.4** — Input: `action`, `alias`, cert payload, `server`, `namespace`. Output: credential metadata.
- **AC 15.3.5** — Unit tests + governance defaults.

**Implementation Notes**: Read `%SYS.X509Credentials` source (Rule #2). Confirm import signature/field names via live probe (Rule #16).

### Story 15.4: `iris_audit_manage` — Audit Configuration & Log
**As an** administrator, **I want** to configure auditing and manage the audit log, **so that** I can run compliance operations via the agent.
**Acceptance Criteria**:
- **AC 15.4.1** — Tool actions: `status`, `enable`, `disable`, `configureEvent`, `view`, `purge`, `export`. `status`/`view` read-only; the rest default-disabled.
- **AC 15.4.2** — Backed by `Security.Events` (event config) + `%SYS.Audit` / `$SYSTEM.Security.Audit` (enable/disable, view/purge/export). Complements the read-only ops `audit_events` — note the relationship in the tool description.
- **AC 15.4.3** — `view` supports filtering (event, user, time, max rows); `purge` and `export` are clearly destructive/output operations.
- **AC 15.4.4** — Input: `action`, filter/config params, `server`, `namespace`. Output: status / events / purge count / export location.
- **AC 15.4.5** — Unit tests + governance defaults; `purge` carries `destructiveHint:true`.

**Implementation Notes**: Distinguish instance audit (`%SYS.Audit`) from the Ensemble event log (already covered by `iris_production_logs`). Read sources first (Rule #2).

### Story 15.5: `iris_resource_manage` — Column/Schema SQL Privilege Enhancement
**As an** administrator, **I want** to grant/revoke column- and schema-level SQL privileges, **so that** I can manage fine-grained SQL access (parity with the SMP privilege dialogs).
**Acceptance Criteria**:
- **AC 15.5.1** — Extend `iris_resource_manage` (or add a focused capability) with `grant`/`revoke` for schema- and column-level SQL privileges. New mutating actions default-disabled.
- **AC 15.5.2** — Implemented via SQL `GRANT`/`REVOKE` / `$SYSTEM.SQL.Security` (verify API per Rule #16); mirrors `%CSP.UI.Portal.Dialog.ColumnPriv` / `SchemaPriv` semantics.
- **AC 15.5.3** — Input: target (schema/table/column), privilege (SELECT/INSERT/UPDATE/DELETE/REFERENCES), grantee (user/role), `server`, `namespace`.
- **AC 15.5.4** — Read path lists current grants for a target.
- **AC 15.5.5** — Unit tests + governance defaults.
- **AC 15.5.6** — **Back-compat gate:** all existing `iris_resource_manage` actions, parameters, defaults, and output shapes are unchanged; the privilege capability is purely additive.

**Implementation Notes**: Decide placement (extend `resource_manage` vs new `iris_sql_privilege`) during impl — research doc flags this as an open placement question; recommend extending `resource_manage` to keep the tool count lean. If extending, the existing surface must remain identical.

### Story 15.6: BOOTSTRAP Bump + Live Verification + Documentation Rollup
**Acceptance Criteria**:
- **AC 15.6.1** — Single `BOOTSTRAP_VERSION` bump covering all Epic-15 ObjectScript; regenerate `bootstrap-classes.ts` via `pnpm run gen:bootstrap` (Rule #18 — never hand-edit).
- **AC 15.6.2** — Live-verify each tool on HSCUSTOM (Rule #16): a non-destructive call per tool (e.g. `list`/`get`/`status`).
- **AC 15.6.3** — Per-package README (`iris-admin`) + `tool_support.md` + `iris-mcp-all` + CHANGELOG updated for the 4 new tools + privilege enhancement; tool counts rolled up.
- **AC 15.6.4** — Deploy via glob-prefixed `iris_doc_load` path (Rule #17).

## Epic 16: Operations Tools (iris-ops-mcp)

**Goal**: Add the operational control-plane the ops server is missing — process control, database actions, and backups.

**Scope**: New `%SYS` ObjectScript handlers for `%SYS.ProcessQuery`/`SYS.Process`, `SYS.Database`/`%SYS.DatabaseCompact`/`%SYS.DatabaseDefragment`, `Backup.General`; new tools in `@iris-mcp/ops`. **One `BOOTSTRAP_VERSION` bump** at the closing story. Built on Epic 14 (governed; write actions default-disabled). **Strictly additive — no existing ops tool changes.**

**Functional Requirements (new)**:
- **FR121**: Operator can inspect process detail (stack/variables) and terminate/suspend/resume processes (`%SYS.ProcessQuery` + `SYS.Process`).
- **FR122**: Operator can mount/dismount databases and run compact/defragment/truncate/expand-volume operations (`SYS.Database`).
- **FR123**: Operator can run full/incremental/cumulative backups, freeze/thaw the system for external backup, and list backup history (`Backup.General`).

**Stories**:
- 16.1 `iris_process_manage` — process detail + terminate/suspend/resume
- 16.2 `iris_database_action` — mount/dismount/compact/defragment/truncate/expand
- 16.3 `iris_backup_manage` — run/freeze/thaw/list (restore: verify-first)
- 16.4 BOOTSTRAP_VERSION bump + live verification + documentation rollup

**Out of scope (deferred)**: CSP session management, transaction listing, ECP config — Tier 3.

### Story 16.0: Epic 15 Deferred Cleanup

*Runtime story created during the epic cycle, not planned in this document; its record is `_bmad-output/implementation-artifacts/16-0-epic-15-deferred-cleanup.md`. Heading added 2026-10-14 so `sprint_plan.py generate` keeps the tracker key `16-0-epic-15-deferred-cleanup` (sprint-change-proposal-2026-10-14-competitive-skills-distribution.md, section 4.2).*

### Story 16.1: `iris_process_manage` — Process Detail & Control
**As an** operator, **I want** process detail and the ability to terminate/suspend/resume, **so that** I can manage runaway or stuck processes (extends read-only `jobs_list`).
**Acceptance Criteria**:
- **AC 16.1.1** — Actions: `get` (detail incl. stack/state/routine/namespace via `%SYS.ProcessQuery`), `terminate`, `suspend`, `resume` (via `SYS.Process`). `get` read-only; control actions default-disabled.
- **AC 16.1.2** — `terminate` carries `destructiveHint:true`.
- **AC 16.1.3** — Input: `action`, `pid`, `server`, `namespace`. Output: process detail / action result.
- **AC 16.1.4** — Guard against terminating the calling process / critical system jobs with a clear refusal.
- **AC 16.1.5** — Unit tests + governance defaults.

**Implementation Notes**: Read `%SYS.ProcessQuery` + `SYS.Process` sources (Rule #2); `$SYSTEM.Process.Terminate` semantics.

### Story 16.2: `iris_database_action` — Database Operations
**As an** operator, **I want** to mount/dismount and compact/defragment/truncate/expand databases, **so that** I can run maintenance the admin create/delete tool doesn't cover.
**Acceptance Criteria**:
- **AC 16.2.1** — Actions: `mount`, `dismount`, `compact`, `defragment`, `truncate`, `expandVolume`. All default-disabled (all mutate).
- **AC 16.2.2** — Backed by `SYS.Database`, `%SYS.DatabaseCompact`, `%SYS.DatabaseDefragment`, volume APIs (Config/SYS split per Rule #3).
- **AC 16.2.3** — Input: `action`, `directory` (db), action-specific params, `server`, `namespace`. Output: operation result/status.
- **AC 16.2.4** — Long-running operations return a started/queued status with a way to check progress (or run synchronously with a clear duration note — determine per API during impl).
- **AC 16.2.5** — Unit tests + governance defaults; `truncate`/`dismount` `destructiveHint:true`.

**Implementation Notes**: Read `SYS.Database` + compaction/defrag class sources (Rule #2). Verify mount/dismount API (Config.Databases vs SYS.Database) via live probe (Rule #16).

### Story 16.3: `iris_backup_manage` — Backups
**As an** operator, **I want** to run backups and freeze/thaw the system, **so that** I can perform and audit backups via the agent.
**Acceptance Criteria**:
- **AC 16.3.1** — Actions: `run` (full/incremental/cumulative), `freeze`, `thaw`, `listHistory`. `listHistory` read-only; the rest default-disabled.
- **AC 16.3.2** — Backed by `Backup.General` (+ `^BACKUP`/`^DBREST` where applicable).
- **AC 16.3.3** — **⚠️ Restore path verify-first (Rule #16):** confirm whether `restore` is cleanly scriptable via `Backup.General` or is `^DBREST`-bound; if not cleanly scriptable, **defer `restore`** to a follow-up and document the limitation rather than shipping a half-working action.
- **AC 16.3.4** — Input: `action`, backup type/device/target, `server`, `namespace`. Output: backup result + history.
- **AC 16.3.5** — Unit tests + governance defaults; `run`/`freeze` carry appropriate hints.

**Implementation Notes**: Read `Backup.General` source (Rule #2); probe the restore path live before committing to it (Rule #16).

### Story 16.4: BOOTSTRAP Bump + Live Verification + Documentation Rollup
**Acceptance Criteria**:
- **AC 16.4.1** — Single `BOOTSTRAP_VERSION` bump covering Epic-16 ObjectScript; regenerate `bootstrap-classes.ts` (Rule #18).
- **AC 16.4.2** — Live-verify each tool on HSCUSTOM with a safe call (`get`/`listHistory`); validate counters/monotonicity where relevant (Rule #5).
- **AC 16.4.3** — `iris-ops` README + `tool_support.md` + `iris-mcp-all` + CHANGELOG updated; counts rolled up.
- **AC 16.4.4** — Deploy via glob-prefixed `iris_doc_load` (Rule #17).

## Epic 17: Interop & Dev Tools (iris-interop-mcp + iris-dev-mcp)

**Goal**: Add the remaining selected tools — Interoperability System Default Settings, production-item editing depth, and SQL analysis — across the interop and dev servers.

**Scope**: New `Ens.Config.DefaultSettings` handler + `iris_production_item` handler enhancement (interop, `BOOTSTRAP_VERSION` bump); `iris_sql_analyze` (dev — determine Atelier/SQL-only vs handler-needed during impl). **One `BOOTSTRAP_VERSION` bump** at the closing story (covers interop ObjectScript; dev `sql_analyze` only if it needs a handler). Built on Epic 14. **Strictly additive — the `iris_production_item` enhancement must preserve all existing behavior.**

**Functional Requirements (new)**:
- **FR124**: Integration engineer can list/get/set/delete Interoperability System Default Settings (`Ens.Config.DefaultSettings`).
- **FR125**: Integration engineer can add and remove production config items and set arbitrary host/adapter settings (`iris_production_item` enhancement).
- **FR126**: Developer can analyze SQL — show execution plan, runtime statistics, index usage, and list currently-running statements (`iris_sql_analyze`).

**Stories**:
- 17.1 `iris_default_settings_manage` — Ens.Config.DefaultSettings
- 17.2 `iris_production_item` enhancement — add/remove items + arbitrary settings
- 17.3 `iris_sql_analyze` — plan/stats/index/running
- 17.4 BOOTSTRAP_VERSION bump + live verification + documentation rollup

**Out of scope (deferred)**: rule write/test, pub/sub, workflow, business partners, deployment, archive — all deferred per research doc §5.6 (future epics).

### Story 17.0: Epic 16 Deferred Cleanup

*Runtime story created during the epic cycle, not planned in this document; its record is `_bmad-output/implementation-artifacts/17-0-epic-16-deferred-cleanup.md`. Heading added 2026-10-14 so `sprint_plan.py generate` keeps the tracker key `17-0-epic-16-deferred-cleanup` (sprint-change-proposal-2026-10-14-competitive-skills-distribution.md, section 4.2).*

### Story 17.1: `iris_default_settings_manage` — System Default Settings
**As an** integration engineer, **I want** to manage Interoperability System Default Settings, **so that** I can configure the production-portable settings override layer via the agent.
**Acceptance Criteria**:
- **AC 17.1.1** — Tool in `@iris-mcp/interop`. Actions: `list`, `get`, `set`, `delete`. `list`/`get` read-only; `set`/`delete` default-disabled.
- **AC 17.1.2** — Backed by `Ens.Config.DefaultSettings` (production/item/host/setting/value tuple model — verify shape per Rule #2/#16).
- **AC 17.1.3** — Input: `action`, settings key tuple (production, item, host, setting), `value`, `server`, `namespace`. Output: settings list/result.
- **AC 17.1.4** — Unit tests + governance defaults.

**Implementation Notes**: Read `Ens.Config.DefaultSettings` source (Rule #2); confirm the API for enumerating + upserting default settings.

### Story 17.2: `iris_production_item` — Add/Remove Items + Arbitrary Settings
**As an** integration engineer, **I want** to add and remove production config items and set any host/adapter setting, **so that** I can edit a production fully (today's tool only toggles/sets 6 fixed keys).
**Acceptance Criteria**:
- **AC 17.2.1** — Extend `iris_production_item` with `add` and `remove` actions (create/delete a config item in the production). New mutating actions default-disabled.
- **AC 17.2.2** — Generalize the `settings` object to accept **arbitrary host and adapter setting names** (not just the 6 current keys), validated against the item's host/adapter where feasible.
- **AC 17.2.3** — Backed by `Ens.Config.Production` (item insert/remove) + `Ens.Config.Item`/`Ens.Config.Setting`; production updated/recompiled after edit.
- **AC 17.2.4** — **Back-compat gate:** existing `enable`/`disable`/`get`/`set` behavior unchanged; the 6 known setting keys still work exactly as before; no change to existing parameters, defaults, or output shape.
- **AC 17.2.5** — Unit tests for add/remove + arbitrary-setting set + back-compat of existing keys + governance defaults.

**Implementation Notes**: Read `Ens.Config.Production`/`Ens.Config.Item` sources (Rule #2). Confirm production-update/recompile step.

### Story 17.3: `iris_sql_analyze` — SQL Analysis
**As a** developer, **I want** show-plan, runtime stats, index usage, and running statements, **so that** I can diagnose SQL performance via the agent.
**Acceptance Criteria**:
- **AC 17.3.1** — Tool in `@iris-mcp/dev`. Actions: `explain` (show plan), `stats` (runtime statistics), `indexUsage`, `running` (current statements). All read-only → enabled by default.
- **AC 17.3.2** — Backed by `$SYSTEM.SQL.Explain` / `%SQL.Statement` (plan), `%SYS.PTools.*` (runtime stats), SQL statement index for `running`. Determine Atelier/SQL-only vs new handler during impl (affects whether this contributes to the bootstrap bump).
- **AC 17.3.3** — Input: `action`, `query` (for explain), filter params, `server`, `namespace`. Output: plan/stats/index/running rows.
- **AC 17.3.4** — Unit tests covering each action.

**Implementation Notes**: Prefer Atelier SQL execution where possible (no handler/bootstrap). Probe `$SYSTEM.SQL.Explain` + PTools shape live (Rule #16).

### Story 17.4: BOOTSTRAP Bump + Live Verification + Documentation Rollup
**Acceptance Criteria**:
- **AC 17.4.1** — Single `BOOTSTRAP_VERSION` bump covering Epic-17 ObjectScript (interop default-settings + production-item; dev only if `sql_analyze` needs a handler); regenerate `bootstrap-classes.ts` (Rule #18).
- **AC 17.4.2** — Live-verify each tool/enhancement on HSCUSTOM with safe calls (Rule #16).
- **AC 17.4.3** — `iris-interop` + `iris-dev` READMEs + `tool_support.md` + `iris-mcp-all` + CHANGELOG updated; counts rolled up.
- **AC 17.4.4** — Deploy via glob-prefixed `iris_doc_load` (Rule #17).

## Epic 18: Deferred-Work Cleanup & Hardening (post-Epic-17)

**Goal**: Close the feedback loop from the Epic 17 retrospective — triage the deferred items accumulated across Epics 16–17, resolve the ones worth doing now, and formally re-defer/close the rest with rationale. **Minimal epic: a single cleanup story (18.0); no new feature tools.**

**Scope**: Triage-and-resolve only. Story 18.0 reviews `deferred-work.md` (Epic 17 Action Item #1: CR 17.2-1…-5 + the cross-tool `namespace`-accepted-but-ignored pattern CR 16.1-1/16.2-1/16.3 + generator/drift-test de-dup CR 16.0-1/-2) and the carried `iris_backup_manage restore` deferral (Epic 17 retro AI#4), folds the **include-now** items into 18.0 itself, and re-defers the rest with explicit rationale. **Strictly additive — any code fix must preserve existing behavior; ObjectScript changes (if any) carry a `BOOTSTRAP_VERSION` regen per Rule #24, governance baseline stays frozen `1e62c5ad5bf7` per Rule #23/#25.**

**Stories**:
- 18.0 Epic 17 deferred cleanup — triage all carried deferred items + re-affirm AI#4 backup-restore (the retrospective-review gate authors this story's triage table)

**Out of scope (deferred)**: any new tool, action, or capability; restore action for `iris_backup_manage` (re-affirmed deferred per AI#4 — IRIS restore is interactive with no scriptable classmethod).

### Story 18.0: Epic 17 Deferred Cleanup
**As a** maintainer, **I want** the Epic 16–17 deferred items triaged and the include-now ones resolved, **so that** accumulation does not go silent and the next epic starts from a clean ledger.
**Acceptance Criteria**:
- **AC 18.0.1** — Every open item in `deferred-work.md` originating from Epics 16–17 (CR 16.0-1/-2, CR 16.1-x, CR 16.2-x, CR 16.3-x, CR 17.1-x, CR 17.2-1…-5) plus retro AI#4 is triaged into one of: **include-now** (fixed in this story), **re-defer** (with rationale + target), or **drop/won't-fix** (with rationale). A triage table is recorded in the story file.
- **AC 18.0.2** — Each **include-now** fix is implemented and preserves existing behavior (strictly additive; Rule #19 back-compat where a touched surface has existing consumers).
- **AC 18.0.3** — If any ObjectScript handler is modified, `bootstrap-classes.ts` is regenerated and `BOOTSTRAP_VERSION` moved in this same story (Rule #24); `bootstrap.test.ts` green. If no ObjectScript change, bootstrap hash stays unchanged and that is asserted.
- **AC 18.0.4** — Governance baseline stays frozen (`1e62c5ad5bf7`, 141 keys); `gen:governance-baseline:check` exit 0 (Rule #23/#25); no bare generator run.
- **AC 18.0.5** — `deferred-work.md` is updated: include-now items marked resolved (with the fix), re-deferred items retained with updated rationale/target, dropped items closed with rationale. AI#4 backup-restore re-affirmed as deferred.
- **AC 18.0.6** — Full monorepo test suite green; lint + type-check clean. Any code path touched is exercised by an existing or newly-added test.

**Implementation Notes**: This is a lead-authored triage story (retrospective-review gate). Read `deferred-work.md` Epic 16–17 sections and the Epic 17 retro Action Items. Apply Rule #16 (live-probe) before trusting any IRIS-API claim in a deferred item's suggested resolution. For include-now candidates, prefer low-risk, well-scoped fixes (e.g. the `namespace`-param schema/description cleanup, the generator/drift-test shared-helper de-dup) over reopening larger IRIS-pattern limitations (extent/XData split — keep deferred, mirrors Story 5-3 won't-fix).

## Epic 19: Server & Governance Discovery (added 2026-06-18)

**Goal**: Give an AI client a callable, discover-first way to learn which server profiles are configured (with non-secret connection metadata) and what governance policy is in effect — so it never has to guess or read client config files. Closes the discoverability gap left by the advisory-only Epic 14 governance resource (D6). See [sprint-change-proposal-2026-06-18.md](./sprint-change-proposal-2026-06-18.md).

**Scope**: TypeScript-only, entirely in `@iris-mcp/shared`. A new **framework-provided** read tool registered centrally in the server base (appears on all five servers), reusing the existing profile registry (`profiles.ts`) and `getEffectivePolicy` (`governance.ts`). **No new ObjectScript — `BOOTSTRAP_VERSION` unchanged.** Built on the Epic 14 foundation. **Strictly additive — absent `IRIS_PROFILES`/`IRIS_GOVERNANCE`, the tool reports the single `default` profile and the default-seed policy; no existing tool, schema, or behavior changes.**

**Functional Requirements (new)**: FR127.

**Stories**:
- 19.0 Server & governance discovery tool (+ optional resource-enumeration enhancement) + docs

**Out of scope (deferred)**:
- Profile/policy **hot-reload** — config is still read at startup (consistent with Epic 14 D7); discovery reports the current in-memory state.
- Returning **secrets** of any kind (passwords, tokens) — never.
- A generalized `ResourceDefinition` framework — still YAGNI (Epic 14 D6 stands).

### Story 19.0: Server & Governance Discovery Tool

**As an** AI client connected to a suite server, **I want** a single tool that reports the configured server profiles (with non-secret connection metadata) and the effective governance policy, **so that** I can choose the right `server` profile and avoid blocked actions without reading the client's config files or guessing.

**Acceptance Criteria**:
- **AC 19.0.1** — A new read tool (proposed name `iris_server_profiles`; final name confirmed in dev) is **registered centrally in `@iris-mcp/shared` `server-base.ts`** — framework-provided, NOT added to any package `tools/index.ts` — so it is present on all five servers (dev, admin, interop, ops, data) without per-package wiring.
- **AC 19.0.2** — Output includes a **profile roster**: for each configured profile, `{ name, isDefault, host, port, username, namespace, https, baseUrl, timeout }`. The `password` field is **never** included in the output (verified by an explicit assertion). Roster is built from the profile registry (`profiles.ts`).
- **AC 19.0.3** — Output includes the **effective governance policy** (enabled/disabled action map) computed via the existing `getEffectivePolicy` — the same source the D6 resource uses — so the tool and resource cannot drift. The tool accepts an optional `profile` argument selecting which profile's policy to report (defaults to `default`), and an optional flag to return policy for **all** profiles.
- **AC 19.0.4** — Governance classification: the tool is `mutates: "read"` → **default-enabled**; it is a new non-baseline key and does **not** modify the frozen baseline (`1e62c5ad5bf7`). `assertGovernanceClassification` passes at registration.
- **AC 19.0.5** — The tool **description** instructs the client to call it **first** to discover available profiles and governance before invoking other tools. The MCP server **`instructions`** field (set on the shared server base) reinforces the same guidance so capable clients surface it at connect time.
- **AC 19.0.6** — **Back-compat (mechanical proof, Rule #19):** with neither `IRIS_PROFILES` nor `IRIS_GOVERNANCE` set, the tool reports exactly one profile (`default`, with today's `IRIS_*`-derived connection metadata) and the default-seed policy (every baseline action enabled). A test asserts this "off" state and asserts no existing tool/schema/output changed.
- **AC 19.0.7** — **(Optional companion, recommended)** the per-profile governance resource template's `list` callback enumerates the configured profile names, so resource-reading clients can also discover the roster via `resources/templates/list`. If included, covered by a test; if deferred, recorded as a follow-up.
- **AC 19.0.8** — Unit tests: roster shape + **password-absence assertion**, policy correctness vs `getEffectivePolicy`, optional-`profile` + all-profiles selection, default-only back-compat, presence of the tool on a representative server, governance classification.
- **AC 19.0.9** — Docs rollup: root `README.md` + every per-package README + `tool_support.md` + `iris-mcp-all` document the new tool, its **call-first** guidance, and that it is a **read** (enabled by default) per Rule #30; per-server tool counts bumped; CHANGELOG entry.

**Implementation Notes**:
- Mirror the central-registration mechanics of D2 (`server` injection) / D6 (resource) — the tool is wired once in `server-base.ts`.
- Reuse `profiles.ts` for the roster and `getEffectivePolicy` (`governance.ts`) for policy; do not duplicate either.
- Redaction is the one safety-critical line: construct the output by **allow-listing** non-secret fields, not by deleting `password` from a spread (so a future field addition can't accidentally leak).
- Lead per-story smoke (Rule #22 / #26): drive the built artifact / live server, confirm the roster excludes the password and the policy matches the resource.

## Epic 20: Production Recovery / Clean (added 2026-06-30)

**Goal**: Give integration engineers a way to recover a production wedged in a *non-running* bad state — stale runtime/queue/job-status globals that the soft `recover` action cannot fix — by adding a guarded `clean` action to `iris_production_control` backed by `Ens.Director.CleanProduction()`. See [sprint-change-proposal-2026-06-30.md](./sprint-change-proposal-2026-06-30.md).

**Scope**: One new `clean` action on the existing `iris_production_control` tool — ObjectScript handler (`ExecuteMCPv2.REST.Interop.ProductionControl`) + TS schema (`production.ts`) — **plus** an additive extension to the Epic 14 governance foundation (`@iris-mcp/shared`: `tool-types.ts` + `governance.ts` + `server-base.ts` wiring) providing a "write, default-enabled" mechanism (decision F2). **BOOTSTRAP_VERSION bump required** (Rule #24). Also fixes a latent `recover` defect (extra arg to no-arg `RecoverProduction()`). **Strictly additive** — existing actions/outputs unchanged; `clean` is truthfully `mutates: "write"` but **enabled by default** via the new mechanism (the destructive `^Ens.AppData` wipe remains double-gated and off by default); absent the new marker, every other write stays default-disabled (byte-for-byte today's governance behavior).

**Functional Requirements (new)**: FR128.

**Stories**:
- 20.0 Production `clean` action (+ governance "write, default-enabled" foundation extension + `recover` arg fix) + bootstrap bump + docs

**Out of scope (deferred)**:
- Auto-detecting the bad state and auto-cleaning — operator-initiated only.
- A standalone repair/diagnostics tool — `clean` lives in the existing lifecycle tool.
- Cleaning *across* namespaces in one call — single-namespace per call (consistent with the rest of `iris_production_control`).

### Story 20.0: Production `clean` Action

**As an** integration engineer, **I want** a `clean` action on `iris_production_control` that clears a stopped production's stale runtime state (and, only on explicit double-confirmation, its persistent app data), **so that** I can recover a wedged production that `recover` cannot fix — without manually killing globals at the terminal.

**Acceptance Criteria**:
- **AC 20.0.1** — `iris_production_control` accepts a new `action: "clean"`. The handler validates `clean` as an allowed action and routes it to `##class(Ens.Director).CleanProduction(tKillAppData)`; the success result is `{"action":"cleaned","killAppData":<0|1>}`.
- **AC 20.0.1a** — Preferred-action guidance: the tool **description** states that `recover` is the **preferred** first response to a troubled production and `clean` is a **last resort for when `recover` does not resolve the problem**. The shared MCP server **`instructions`** field carries the same guidance so capable clients surface it at connect time.
- **AC 20.0.2** — Default behavior (`killAppData` omitted/false) passes `pKillAppDataToo=0`: only transient runtime state is cleared (`^IRIS.Temp.EnsRuntimeAppData`, `$$$EnsRuntime`, `$$$EnsQueue`, job-status/request, suspended). `^Ens.AppData` is **not** touched.
- **AC 20.0.3** — The destructive persistent wipe (`killAppData:true`) is **double-gated**: it proceeds only when `confirm:true` is also supplied. `killAppData:true` without `confirm:true` is **refused** with a clear error naming the consequence, and changes nothing (live-verified per Rule #26).
- **AC 20.0.4** — The running-guard is honored: cleaning a running production returns `CleanProduction`'s native refusal ("Cannot clean Production '…' while it is running") via the standard `SanitizeError` envelope — no opaque `<…>` crash.
- **AC 20.0.5** — Governance (decision F2): `iris_production_control:clean` is classified **truthfully** `mutates:"write"` and marked **default-enabled** via the new `defaultEnabled` mechanism, so it resolves **enabled** under empty `IRIS_GOVERNANCE`. It is a new non-baseline key and does **not** modify the frozen baseline (`1e62c5ad5bf7`); `assertGovernanceClassification` passes (it carries `mutates`). The Epic 19 discovery tool and the D6 `iris-governance://` resource both report `clean` enabled (shared `getEffectivePolicy` — no drift). An operator can still disable it via an explicit `IRIS_GOVERNANCE` override (cascade honors explicit `false`).
- **AC 20.0.5a** — Foundation back-compat (Rule #19, capstone-style): with **no** action opting into `defaultEnabled` (the default-empty set), `defaultSeed`/`effective`/`getEffectivePolicy` are byte-for-byte unchanged and **every** existing `write` key still resolves **default-disabled**. A test sweeps the governed write keys and asserts all-disabled under empty config, and asserts `clean` is the only write flipped to enabled by the new marker. The foundation change is exercised on a representative real server (not only the pure functions).
- **AC 20.0.6** — Latent-bug fix: the `recover` action calls `RecoverProduction()` with **no** argument; live-verify `recover` works against a Troubled production before and after.
- **AC 20.0.7** — Back-compat (Rule #19): the 5 existing actions' request bodies and output shapes are unchanged (mechanical assertion — full-object `toEqual` on a representative call per action, or equivalent). No existing tool/schema changed beyond the additive `clean`/`killAppData`/`confirm` fields.
- **AC 20.0.8** — BOOTSTRAP_VERSION: regenerate `bootstrap-classes.ts` and record the from→to hash (Rule #24); `bootstrap.test.ts` green; `bootstrap-classes.ts` not hand-edited (Rule #18).
- **AC 20.0.9** — Tests: `clean` default (no app-data wipe) routing + result shape; `killAppData:true` without `confirm` rejected; `killAppData:true,confirm:true` passes `pKillAppDataToo=1`; running-guard error envelope; governance — `clean` resolves **enabled** by default through the real `handleToolCall` gate, an explicit `IRIS_GOVERNANCE` `false` still disables it, and the all-other-writes-still-disabled sweep (AC 20.0.5a); `recover` no-arg regression.
- **AC 20.0.10** — Docs rollup is a **required, in-scope deliverable of this story** (not a follow-up). Update README and **all linked documentation** so every place that lists `iris_production_control`'s actions includes `clean`. Concretely, this story MUST update:
  - **`packages/iris-interop-mcp/README.md`** — add `clean` to the `iris_production_control` action list + its `<details>`/usage block; document `killAppData`+`confirm` with the `^Ens.AppData` data-loss warning; state `recover` preferred / `clean` last-resort.
  - **Root `README.md`** + **`packages/iris-mcp-all/README.md`** — reflect the new action where the interop tools are described.
  - **`tool_support.md`** — update the `iris_production_control` row/action enumeration to include `clean`.
  - **`docs/migration-v1-v2.md`** and **`docs/tool-annotation-audit.md`** — update wherever `iris_production_control` actions are listed.
  - **Governance docs section** (wherever D3/D6 governance behavior is documented) — document the new `defaultEnabled` "write, default-enabled" mechanism (F2) and that `clean` is a **write but enabled by default** (note *why*: recovery tools should be available out of the box) while still operator-disablable via `IRIS_GOVERNANCE`.
  - **`CHANGELOG.md`** — new entry covering the `clean` action, the F2 governance mechanism, and the `recover` arg fix.
  - **Completeness check:** grep the repo for the action enum (`start`/`stop`/`restart`/`update`/`recover`) across `*.md` and ensure no user-facing list of `iris_production_control` actions is left without `clean` (Rule #30). **Tool count unchanged** (new action, not new tool) — do not bump per-server tool counts.

**Implementation Notes**:
- **Governance F2 mechanism** — implement the "write, default-enabled" extension as the minimal additive change: a `defaultEnabled` marker on `ToolDefinition`, a collector + optional default-empty `defaultEnabledWrites` set threaded through `defaultSeed`/`effective`/`getEffectivePolicy`, wired at the `server-base.ts` call sites. Confirm final naming with the architect (decision F2). Do **not** touch the frozen baseline or misclassify `clean` as a read.
- **Description / instructions wording** — `clean`'s description and the shared `instructions` field must say `recover` is preferred and `clean` is the last resort when `recover` doesn't work (AC 20.0.1a).
- Reuse the existing namespace save/restore + `SanitizeError` + single-`RenderResponseBody` patterns already in `ProductionControl` (Rules #7, namespace-save-restore — no `New $NAMESPACE`).
- `CleanProduction` is `[ Internal ]` (Rule #4) — acceptable (Portal uses it); record the dependency in a code comment so an IRIS-upgrade audit re-verifies.
- The `clean` branch maps `killAppData` → `pKillAppDataToo`; the default `clean` passes `0` (transient state only). Per §2 of the change proposal, the `killAppData` description must name HL7 sequence numbers, done-file re-ingestion, and batch/control state.
- Lead per-story smoke (Rule #22/#26): live-HTTP against the deployed route — confirm default `clean` succeeds on a stopped production, the `killAppData`-without-`confirm` path is **refused** (no change), and `recover` works post-fix.
- Keep the existing `.refine()` name-requiredness intact; `clean` does not require `name`.

## Epic 21: Message Trace Sequence Diagram (added 2026-07-02)

**Goal**: Let an integration engineer (or AI client) turn an Interoperability message trace into a rendered **Mermaid sequence diagram** — request/response pairing, sync vs async arrows, error flags, and loop compression for repetitive flows — via a single read tool, without the Management Portal's Visual Trace. See [sprint-change-proposal-2026-07-02.md](./sprint-change-proposal-2026-07-02.md) (§6 carries the binding behavioral spec, distilled from the stakeholder-owned reference tool `../DiagramTool/`).

**Scope**: One new read tool `iris_message_diagram` (name confirmed in dev) on `@iris-mcp/interop` as a **thin wrapper**; one new clean-room **ObjectScript library** subpackage `ExecuteMCPv2.Diagram.*` under `src/ExecuteMCPv2/Diagram/` (loader, correlator, two-tier compressor, Mermaid writer, callable `Generate` facade) — stakeholder-directed placement so everything rides the existing bootstrap with **no new package mappings and no new npm package** (decision G1); one new thin REST endpoint (`ExecuteMCPv2.REST.Interop` + Dispatch route `GET /interop/production/messages/diagram`). **Clean-room port, not a copy** (decision G2): the proposal's §6 spec is the only implementation input — no reference code or sample data enters this repo. Includes two improvements over the reference: **I1** error-state visualization (`IsError`/`ErrorStatus`, error-in-signature rule) and **I2** session-metadata header. **BOOTSTRAP_VERSION bump in BOTH stories** (each touches ObjectScript — Rule #24). **Strictly additive** — `iris_production_messages` and all existing tools/schemas/outputs unchanged; new governance key `mutates:"read"` → default-enabled (Rule #28); frozen baseline `1e62c5ad5bf7` untouched (Rules #23/#25).

**Functional Requirements (new)**: FR129.

**Stories**:
- 21.0 Diagram library core (loader, correlation, arrows, participants, error flags, pair-level loop compression) + REST endpoint + `iris_message_diagram` tool + bootstrap bump
- 21.1 Episode-level compression + cross-session dedup + docs rollup + bootstrap bump

**Out of scope (deferred)**:
- **File output** — MCP clients persist artifacts; the tool returns text only.
- **SuperSession rollup / cross-session stitching** — one diagram per SessionId.
- **String range selectors** (`"1,5-9"`) — MCP schema takes a JSON array of session IDs.
- **Alternate output formats** (PlantUML, SVG rendering) — Mermaid text only.
- **Mermaid `autonumber`** — considered and rejected (numbering counts rendered lines, misleading under loop compression).
- **Latency annotations** (`TimeProcessed` deltas) and **message-body previews** — candidate future enhancements.

### Story 21.0: Diagram Library Core + Endpoint + Tool

**As an** integration engineer, **I want** a tool that returns a Mermaid sequence diagram for a message-trace session, **so that** I can see how messages flowed through the production — who called whom, sync vs async, request vs response, and where it errored — without opening Visual Trace.

**Acceptance Criteria**:
- **AC 21.0.1** — New ObjectScript subpackage `ExecuteMCPv2.Diagram.*` under `src/ExecuteMCPv2/Diagram/` (indicative decomposition: `Loader`, `Correlator`, `Compressor`, `Writer`, model class(es), and a `Generate(pSessionIds, pOptions, Output pResult)` facade — dev finalizes; class/method/parameter naming per project ObjectScript conventions, no underscores in method names). The library is callable independently of REST.
- **AC 21.0.2** — Loader implements the proposal §6.1 data contract: SQL over `Ens.MessageHeader` (dynamic `%SQL.Statement` with `?` parameters per project handler precedent — amended 2026-07-02 at story creation from the proposal's "embedded-SQL": a compile/first-run dependency on `Ens.MessageHeader` must not enter the shared bootstrap class set, which also deploys to non-interop namespaces; the §6.1 *contract* is the requirement, not the SQL binding style) selecting the 12 columns (ID, Invocation, MessageBodyClassName, SessionId, SourceConfigName, TargetConfigName, ReturnQueueName, CorrespondingMessageId, TimeCreated, Type, IsError, ErrorStatus), **NULL-safe trace filter** `(MessageBodyClassName IS NULL OR MessageBodyClassName <> 'HS.Util.Trace.Request')`, `ORDER BY TimeCreated, ID` with fallback `ORDER BY ID`, `maxRows` cap (default 2000, max 10000) with `truncated` flag, `Type` normalized to `"Request"`/`"Response"`/`""` via the `$$$eMessageType*` macros. Invalid/non-positive sessionId → empty result (not an error). Verify column/enum shapes against `irislib` before implementation (Rule #2/#16).
- **AC 21.0.3** — Correlation + rendering per proposal §6.2: Inproc pairing (forward scan, reversed endpoints, `CorrespondingMessageId` confirm with conflict warning, response arrow forced sync); Queue pairing (`CorrespondingMessageId` primary; `ReturnQueueName`+reversed-endpoints+empty-CorrId fallback; both legs async; never reclassified to sync); unpaired requests/responses emitted with warnings (never dropped); participant registry (first-appearance order, `[A-Za-z0-9_.]` sanitization, `_2`/`_3` collision suffixes, `as` label only when it differs); arrow mapping (Inproc `->>`, Queue `-->>`, unknown → warn + sync); label modes (`full` default / `short` last-dotted-segment); best-effort contract (anomalies are `%%` comments + structured warnings — generation never fails).
- **AC 21.0.4** — **Pair-level loop compression** per proposal §6.3: contiguous identical request/response pair signatures (signature includes both legs' src|dst|label|arrow AND the pair's error state — improvement I1) collapse to `loop N times` blocks; warnings from compressed pairs are deduped and retained.
- **AC 21.0.5** — Improvements I1 + I2: an errored message (`IsError=1`) renders with an ` [ERROR]` label suffix + a **sanitized** one-line `%%` error summary (no internal IRIS details, no caret-globals — Rule #33) mirrored into structured `warnings[]`; each diagram opens with `%% Session <id>: <n> messages, <first TimeCreated> .. <last TimeCreated>`; empty session → minimal valid diagram + `%% No data available` comment.
- **AC 21.0.6** — New thin REST surface: Dispatch route + handler method on `ExecuteMCPv2.REST.Interop` — `GET /interop/production/messages/diagram?sessionIds=<csv>&namespace=&labelMode=&maxRows=` (sessionIds: 1–20 positive integers) returning `{ diagrams: [{ sessionId, mermaid, messageCount, warnings, truncated }], count }`. Thin handler: validate → delegate to facade → render; namespace save/restore + `SanitizeError` + single-`RenderResponseBody` per path (Rule #7); no caret-globals in error text (Rule #33).
- **AC 21.0.7** — New tool `iris_message_diagram` (name confirmed in dev) on `@iris-mcp/interop`: input `{ sessionIds: number[] (min 1, max 20), labelMode?: "full"|"short", maxRows?: number, namespace?: string }` (+ framework `server`); thin wrapper calling the endpoint; output per decision G3 — fenced ` ```mermaid ` block(s) in `content` + `structuredContent`. Annotations: `readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false`. Description follows the 3-sentence pattern, mentions the Visual-Trace-equivalent purpose, and points to `iris_production_messages` for raw rows.
- **AC 21.0.8** — Governance: `iris_message_diagram` carries `mutates: "read"` (Rule #28 — mandatory even for reads) → default-enabled; new non-baseline key; frozen baseline `1e62c5ad5bf7` untouched (`gen:governance-baseline:check` exit 0, bare generator NOT run — Rule #25); `assertGovernanceClassification` passes; a governance test drives the real `handleToolCall` gate.
- **AC 21.0.9** — Back-compat (Rule #19, mechanical): `iris_production_messages`' request body and output shape unchanged (full-object `toEqual` snapshot); no existing tool/schema/output modified; interop package tool count 20 → 21 (`index.test.ts` `toHaveLength` updated — normal package tool, NOT the Rule #31 framework split).
- **AC 21.0.10** — Clean-room provenance (decision G2): no code, identifiers (`MALIB.*`), or sample data from `../DiagramTool/` in the repo; all fixtures synthetic (e.g. `Demo.Service`/`Demo.Process`/`Demo.Operation`); code review explicitly verifies.
- **AC 21.0.11** — BOOTSTRAP_VERSION: regenerate `bootstrap-classes.ts`, record from→to hash (Rule #24); **add the new `Diagram/` classes to the explicit `classes` array in `scripts/gen-bootstrap.mjs`** (amended 2026-07-02 at story creation: the generator uses an ordered class list, NOT a glob — place Diagram classes in dependency order BEFORE `REST/Interop.cls`; Test classes stay OUT of the array); `bootstrap.test.ts` green; `bootstrap-classes.ts` not hand-edited (Rule #18).
- **AC 21.0.12** — Tests: ObjectScript `%UnitTest` classes `ExecuteMCPv2.Tests.Diagram*Test` under `src/ExecuteMCPv2/Tests/` (amended 2026-07-02: actual project test package is `ExecuteMCPv2.Tests`, plural — not the proposal's `ExecuteMCPv2.Test.*`) (≤~500 lines each — split by pipeline stage) with synthetic fixture traces covering: simple sync round-trip; async queue round-trip; mixed Inproc/Queue; NULL `MessageBodyClassName` rows retained; unknown invocation warning; unpaired request; unpaired response emitted standalone; correlation conflict warning; participant collision suffixing; label modes; pair-loop compression (N identical pairs → `loop N times`); errored pair NOT merged into an adjacent clean loop (I1 signature rule); metadata header (I2); empty session; truncation flag. Plus TS wrapper unit tests (mocked HTTP) and the governance + back-compat tests above.
- **AC 21.0.13** — Lead per-story smoke (Rule #22/#26): live against HSCUSTOM — generate a diagram for a real session produced by a demo production; verify the Mermaid renders (paste into a Mermaid renderer), the trace filter excludes `HS.Util.Trace.Request` bodies, an errored message shows the `[ERROR]` flag, and an unknown sessionId returns the empty-diagram path.

**Implementation Notes**:
- Read proposal §6 in full before implementation — it is the binding behavioral spec (data contract, correlation rules, edge-case ledger). §6.4's items are pre-paid reference-tool bugs: encode each as a fixture test FIRST.
- Clean-room discipline: do not open `../DiagramTool/` during dev; work only from proposal §6.
- ObjectScript conventions: `t`/`p` prefixes, try/catch with `%Status`, no argumented QUIT inside try/catch, `%OnNew(initvalue)` in test classes, triple-`$$$` macros; classes on disk first, deploy via `iris_doc_load` with glob-prefixed paths (Rule #17); compile via `compile_objectscript_*` tools.
- `ErrorStatus` text must pass through the existing sanitization discipline before entering a `%%` comment or warning (NFR: no internal IRIS details to clients).
- Multi-session requests loop the facade per session; do not write cross-session SQL.

### Story 21.1: Episode-Level Compression, Cross-Session Dedup & Docs Rollup

**As an** integration engineer tracing high-volume flows, **I want** repetitive multi-hop passes and duplicate session flows compressed, **so that** large traces produce short, readable diagrams instead of hundreds of repeated lines.

**Acceptance Criteria**:
- **AC 21.1.1** — Episode-level compression per proposal §6.3: build multi-hop "episodes" via a depth stack over synchronous (Inproc) calls (sync request pushes, its response pops); episode signatures built from business events only (trace-utility events excluded from signatures but retained in rendered bodies; pair-loops contribute fragments including `LOOPCOUNT=N`; error state included — I1); contiguous identical-signature episodes collapse to an outer `loop N times <representative label>` block; nested rendering with 2-space indentation per level (pair-loops render inside episode loops).
- **AC 21.1.2** — Episode edge cases (proposal §6.4) each covered by a fixture test: abandoned/unanswered sync request unwinds the depth stack (no giant swallowed episode — unwind when a new request's source ≠ top frame's destination, and when a response answers a deeper frame); episode iteration counts are part of the signature (different loop counts never merge); trace events between episodes attach to the previous episode (contiguity preserved); queue-rooted episodes (async request with known paired response) compress; envelope-wrapper flows start episode detection at depth 2 (exact reference heuristic or a documented general simplification — dev's call, recorded).
- **AC 21.1.3** — Cross-session dedup (default ON; `dedup?: boolean` on tool + endpoint to disable): identical diagrams across the requested sessions collapse to one, comparing with the session metadata header normalized (I2); `structuredContent` reports the mapping via `dedupOf`; dedup of an empty/blank input must not error. Warnings survive compression at both levels.
- **AC 21.1.4** — Back-compat within the epic: Story 21.0's fixture outputs for non-repetitive traces are byte-for-byte unchanged (episode compression only activates on repetition); `iris_production_messages` snapshot still green.
- **AC 21.1.5** — Readability made mechanical: a large synthetic trace (e.g. 200 repeated pairs across 3-hop episodes) produces a compact diagram — assert an output line-count threshold.
- **AC 21.1.6** — BOOTSTRAP_VERSION: regenerate + record from→to hash (Rule #24 — this story edits `Diagram/` classes); `bootstrap.test.ts` green; `gen:bootstrap` idempotent at epic close.
- **AC 21.1.7** — Docs rollup (Rule #30): `packages/iris-interop-mcp/README.md` (new tool section + example fenced mermaid output + options incl. `dedup`), root `README.md` + `packages/iris-mcp-all/README.md` (counts + tool mention), `tool_support.md` (new row: 🟥 ExecuteMCPv2 `/interop/production/messages/diagram`; interop 20→21; Mix + rollup totals +1), `docs/migration-v1-v2.md` (interop count refresh), `docs/tool-annotation-audit.md` if it enumerates tools, `CHANGELOG.md` entry (incl. one-line clean-room provenance note). **Default-state callout: `iris_message_diagram` is a read, enabled by default.** Counts cross-verified vs `index.test.ts`.
- **AC 21.1.8** — Lead smoke (Rule #22/#26): live trace of a looping demo-production session → verify `loop N times` blocks render correctly in a Mermaid renderer; dedup verified across two identical sessions; a non-repetitive session's diagram unchanged vs Story 21.0.
- **AC 21.1.9** *(added 2026-07-02 — stakeholder decision, resolves CR 21.0-1)* — **Improvement I3:** the Queue-pairing `ReturnQueueName` fallback fires only when BOTH values are non-empty and equal (empty==empty no longer pairs). Fixture tests: one-way async request + later CorrId-less reverse response-typed row stays UNPAIRED (both warned, not merged into any loop); a legitimate non-empty equal-ReturnQueue fallback pair still pairs. Update the CR 21.0-1 entry in `deferred-work.md` to RESOLVED; document I3 in the proposal-§6.2 note (done at story creation) and the CHANGELOG entry.

**Implementation Notes**:
- The depth-stack/episode algorithm is the epic's risk center — implement against the §6.4 fixtures before wiring into the pipeline.
- The reference's envelope-wrapper heuristic is domain-specific (HS envelope patterns); a simplified general rule is acceptable if fixtures prove equivalent — record the choice in dev notes.
- Dedup normalization compares diagrams with the full `%% Session …` metadata header normalized; report mapping in structured output (no file-style `%% ---` dividers).
- TS changes are limited to the thin wrapper (`dedup` option + `dedupOf` in structured output) — no shared-foundation change.

## Epic 22: ObjectScript LOC Counter & Deferred-Work Cleanup (added 2026-07-03)

**Goal**: Give developers namespace-resident lines-of-code metrics — blank / source code / source comment / test code / test comment buckets with percentages and a top-N largest-documents breakdown — through a single read tool (`iris_loc_count`, name confirmed in dev), reimplementing the stakeholder-owned reference tool (`../ObjectScriptLOCCounter/cos_loc_counter.sh`) natively in ObjectScript. AND burn down the deferred-work ledger per the Epic 21 retro directive: all 14 open items + the Epic 20 operational carry-over reach terminal disposition. See [sprint-change-proposal-2026-07-03.md](./sprint-change-proposal-2026-07-03.md); binding research + ratified decisions D1–D7 in [research/technical-objectscript-loc-counter-2026-07-03.md](./research/technical-objectscript-loc-counter-2026-07-03.md).

**Scope**: One new read tool on `@iris-mcp/dev` backed by a new ObjectScript LOC library under `src/ExecuteMCPv2/` (Epic 21-style library subpackage riding the existing bootstrap — no new package mappings, no new npm package) + thin REST endpoint on Dispatch. **Namespace-resident code only** (decision D1): enumeration via `%Library.RoutineMgr:StudioOpenDialog` (verified `irislib/%Library/RoutineMgr.cls:1082-1114`), source via `%Atelier.v1.Utils.TextServices.GetTextAsArray` (verified `irislib/%Atelier/v1/Utils/TextServices.cls:15`). **Required document-spec filter** (decision D2 — 60s gateway-timeout risk); generated documents excluded by default (decision D7). Reference tool consulted openly (stakeholder-owned, offered as reference — no clean-room constraint, unlike Epic 21 G2); parity is with its *classification semantics*, upgraded where ObjectScript introspection is strictly more reliable (decision D3). Story 22.1 executes the ledger cleanup. **BOOTSTRAP_VERSION bump in each ObjectScript-touching story** (Rule #24). **Strictly additive** — no existing tool/schema/output changes; new governance key `mutates:"read"` → default-enabled (Rule #28); frozen baseline `1e62c5ad5bf7` untouched (Rules #23/#25).

**Functional Requirements (new)**: FR130.

**Stories**:
- 22.0 LOC counter library + REST endpoint + `iris_loc_count` tool + bootstrap bump + docs rollup
- 22.1 Deferred-work ledger burn-down (14 items + Epic 20 retro Action #2 → terminal dispositions) + bootstrap bump if ObjectScript touched

**Out of scope (deferred)**:
- **Filesystem-path scan mode** — namespace-resident code only (D1); auditing an unloaded git checkout is the reference bash tool's job.
- **Background-job / async scan** — synchronous with required scoping (D2); revisit only if real timeout reports arrive.
- **Full per-document detail / pagination** — aggregate + capped top-N only (D5).
- **Embedded-SQL / XData / Storage language-aware sub-parsing** — those lines count as code (deliberate reference-tool carry-over).
- **Multi-namespace rollup in one call** — one namespace per call, consistent with the suite.

### Story 22.0: LOC Counter Library + Endpoint + Tool

**As a** developer, **I want** a tool that counts lines of code in my namespace's ObjectScript documents — separating blank lines, comments, source code, and test code — **so that** I can track codebase size, comment density, and test footprint without exporting source to disk.

**Acceptance Criteria**:
- **AC 22.0.1** — New ObjectScript LOC library under `src/ExecuteMCPv2/` (indicative decomposition: an enumerator/loader, a stateful line-classifier, and a callable facade `Count(pNamespace, pSpec, pOptions, Output pResult)`; dev finalizes class/method naming per project conventions, no underscores in method names). The library is callable independently of REST.
- **AC 22.0.2** — Enumeration via `%Library.RoutineMgr:StudioOpenDialog` with a **required caller-supplied document spec** (e.g. `ExecuteMCPv2.*.cls,*.mac`; decision D2 — whole-namespace requires an explicit `*` and the tool description documents the timeout risk), `Flat=1`, and `ShowGenerated=0` by default with an optional `includeGenerated` flag (decision D7 — generated `.int` double-counts its source `.cls`/`.mac`). Document types covered: CLS, MAC, INT, INC.
- **AC 22.0.3** — Source retrieval via `%Atelier.v1.Utils.TextServices.GetTextAsArray(pFullName, pFlags, .pTextArray)`, iterating the returned line array. **Rule #16 live-probe FIRST**: confirm `pFlags` semantics and storage-section inclusion via a disposable probe class before freezing the implementation; record findings in dev notes (fallbacks per research §3 if the probe surprises: `%Compiler.UDL.TextServices` for classes, `$system.OBJ.ExportUDL`).
- **AC 22.0.4** — Line classification at parity with the reference tool: blank = whitespace-only (CR-tolerant); comment markers as first non-whitespace token `//`, `///`, `;`, `#;`, `##;` (preprocessor directives `#Define`/`#Dim`/`#Include`/`#If...` etc. are CODE); `/* ... */` block comments stateful across lines including same-line open+close and text-after-`*/`; **string literals masked before marker detection** (ObjectScript `"..."` with `""` escape — markers inside strings never match); a line with code before an inline comment counts as code. XData/Storage block lines count as code (deliberate, documented carry-over).
- **AC 22.0.5** — Test bucketing (decision D3 — hybrid): file-level test classification via `$CLASSMETHOD(class,"%IsA","%UnitTest.TestCase")` (transitive — catches project-intermediate base classes the reference regex misses); method-level via `Test*` / `OnBeforeAllTests` / `OnAfterAllTests` / `OnBeforeOneTest` / `OnAfterOneTest` names inside non-test classes, scoped by brace-depth tracking over the masked line; `[ Language = python ]` method bodies resolved via `%Dictionary.CompiledMethod.Language` (not signature regex), within which leading `#` is a comment. Routines/includes are never test-bucketed by name alone (no directory heuristic exists in a namespace — a documented delta from the reference tool's `/tests/`-path rule).
- **AC 22.0.6** — New thin REST surface: Dispatch route + handler method (indicative: `GET /dev/loc?spec=<spec>&namespace=&includeGenerated=&topN=`) — validate → delegate to facade → render; namespace save/restore, `SanitizeError`, single-`RenderResponseBody` per path (Rule #7); no caret-globals in error text (Rule #33).
- **AC 22.0.7** — New tool `iris_loc_count` (name confirmed in dev) on `@iris-mcp/dev`: input `{ spec: string (required), namespace?: string, includeGenerated?: boolean, topN?: number (default 20, max 100), format?: "summary"|"csv" }` (+ framework `server`); `structuredContent` is an OBJECT: `{ filesParsed, totalLines, blankLines, sourceCodeLoc, sourceCommentLoc, testCodeLoc, testCommentLoc, codePct, sourceCodePct, testCodePct, commentPct, whitespacePct, topDocuments: [{name, type, totalLines, codeLoc, commentLoc, isTest}], truncatedTopN }` (decisions D4+D5); `content` text renders the reference tool's summary-table shape (or CSV rows when `format:"csv"`). Annotations `readOnlyHint:true, idempotentHint:true, openWorldHint:false`; wire-explicit defaults per Rule #10 (send documented defaults on the wire, never rely on server-side defaulting).
- **AC 22.0.8** — Governance: `mutates: "read"` (Rule #28 — mandatory even for reads) → default-enabled; new non-baseline key; frozen baseline `1e62c5ad5bf7` untouched (`gen:governance-baseline:check` exit 0, bare generator NOT run — Rule #25); `assertGovernanceClassification` passes; a governance test drives the real `handleToolCall` gate.
- **AC 22.0.9** — Back-compat (Rule #19, mechanical): no existing tool/schema/output modified; dev package tool count 25 → 26 (`index.test.ts` `toHaveLength` updated — normal package tool, not the Rule #31 framework split).
- **AC 22.0.10** — BOOTSTRAP_VERSION: add the new class(es) to the ordered `classes[]` array in `scripts/gen-bootstrap.mjs` (dependency order, before `REST/Dispatch.cls`; Test classes stay OUT), regenerate, record from→to hash (Rule #24); `bootstrap.test.ts` green; `bootstrap-classes.ts` not hand-edited (Rule #18).
- **AC 22.0.11** — Tests: ObjectScript `%UnitTest` classes `ExecuteMCPv2.Tests.Loc*Test` (≤~500 lines each, split by concern) with synthetic fixture sources covering: every comment syntax; `#Define`-is-code vs `#;`-is-comment; markers inside string literals (incl. `""` escapes) not matched; block comment spanning lines, same-line pair, and code-after-`*/`; python-method `#` comments; transitive `%UnitTest` inheritance through an intermediate base; `Test*` method inside a non-test class (brace-depth scoped); lifecycle methods; blank/CR-tolerance; bucket-sum === total invariant. Plus TS wrapper unit tests (mocked HTTP) and the governance + back-compat tests above. Rule #35: verify returned test totals match expected counts before trusting green.
- **AC 22.0.12** — Cross-verification sanity check: run the counter over the loaded `ExecuteMCPv2` package and compare against the reference bash tool run over `src/ExecuteMCPv2/` on disk; buckets need not match exactly (namespace UDL vs disk differences — storage sections, generated exclusions) but each delta is explained in dev notes. Unexplained deltas are defects.
- **AC 22.0.13** — Lead per-story smoke (Rules #22/#26 + **Rule #34 — cross-namespace**): live against HSCUSTOM AND at least one second namespace with different characteristics (e.g. SADEMO); verify the required-spec rejection (missing/empty `spec` refused cleanly), a scoped count returns plausible buckets summing to totalLines, `includeGenerated:true` visibly changes counts, and top-N is capped. If no second populated namespace is available, record that as explicit residual risk.
- **AC 22.0.14** — Docs rollup (Rule #30): `packages/iris-dev-mcp/README.md` (tool section + example), root `README.md` + `packages/iris-mcp-all/README.md` (counts + mention), `tool_support.md` (new row; dev 25→26; totals +1), `docs/migration-v1-v2.md` count refresh, `CHANGELOG.md` entry. **Default-state callout: `iris_loc_count` is a read, enabled by default.** Counts cross-verified vs `index.test.ts`.

**Implementation Notes**:
- Read the research doc §§3–7 in full before implementation — the API choices, the D1–D7 decisions, and the reference-parity table are binding.
- The reference implementation `../ObjectScriptLOCCounter/cos_loc_counter.sh` MAY be consulted directly (stakeholder-owned and offered as reference — no Epic 21-style clean-room constraint); its AWK state machine is the parity model for AC 22.0.4's classifier.
- ObjectScript conventions: `t`/`p` prefixes, try/catch with `%Status`, no argumented QUIT inside try/catch, `%OnNew(initvalue)` in test classes, triple-`$$$` macros; classes on disk first, deploy via `iris_doc_load` with glob-prefixed paths (Rule #17: `src/**/*.cls`); compile via `compile_objectscript_*` tools.
- Per-document classification lookups (`%IsA`, `CompiledMethod.Language`) are once-per-class/method — cheap next to the line scan; do not regex the signature line for language.
- Keep the classifier a pure function of (line array + per-doc metadata) so fixtures drive it without REST.

### Story 22.1: Deferred-Work Ledger Burn-Down

**As a** maintainer, **I want** every open deferred-work item driven to a terminal disposition, **so that** the ledger that three consecutive epics re-deferred is finally cleared and future retro gates start from zero.

**Acceptance Criteria**:
- **AC 22.1.1** — **Terminal disposition for every item; re-deferral is NOT an allowed outcome** (Epic 21 retro directive). Each of the 14 open ledger items + Epic 20 retro Action #2 lands in exactly one of: **resolved** (code/test/doc fix, merged), **closed-with-evidence** (live probe or measurement demonstrates no action needed — evidence recorded), or **closed-by-decision** (stakeholder explicitly accepts the behavior — decision recorded). A disposition table is recorded in the story file and mirrored into `deferred-work.md`.
- **AC 22.1.2** — Expected-resolve subset (code fixes, each strictly additive with tests): **CR 16.0-1** (extract the generator's key-derivation into a shared helper imported by both `gen-governance-baseline.mjs --check` and `governance.test.ts`); **CR 16.0-2** (unit test for the vanished-key exit-1 path against the extracted helper); **CR 16.2-2** (Zod `.min()`/`.max()` on `percentFull`/`targetSize`/`initialSize`); **CR 18.0-1 remaining half** (add is-valid-Ens-host check — e.g. `%IsA("Ens.Host")` + non-abstract — to the `add` className guard); **CR 20.0-1** (per-action honoring of `force`/`timeout` on `iris_production_control`: reject-with-clear-error or document, dev's call recorded); **CR 21.1-2** (Src=Dst self-call depth-stack guard + boundary fixture).
- **AC 22.1.3** — Verify-then-dispose subset (Rule #16 live probe/measurement first, then fix or close-with-evidence): **CR 18.0-2** (probe `(Production,Name)` index collation; fix only if case-sensitive-and-undesirable); **CR 16.3-device** (probe `StartTask` 4th `Device` arg; wire it or drop `device` from the schema); **CR 16.3-thaw-password** (freeze/thaw round-trip on a disposable target; add redaction only if the password is observed in error text); **CR 16.1-3** (measure `ProcessGet` latency; fix only if material); **CR 17.1-1** (live-HTTP `||`-delimiter rejection assertion — satisfiable inside this story's smoke); **CR 21.0-2** (correlator index maps OR a measured demonstration that default `maxRows=2000` keeps worst-case acceptable, with the cap documented).
- **AC 22.1.4** — **CR 21.1-1** (episode rule-A pairloop asymmetry): stakeholder decision point — either extend rule A to pairloops (unwind on `tEv.Req.Src`, fixtures for both groupings) or codify the composite-episode interpretation into proposal-§6.3 text; the choice is recorded and implemented/documented accordingly.
- **AC 22.1.5** — **AI#4** (`iris_backup_manage` restore): terminally closed as won't-fix (IRIS restore is interactive; no scriptable classmethod — re-verified once against current `irissys/Backup/General.cls`), with the handler's clear-rejection behavior confirmed still in place. **Epic 20 retro Action #2**: verify the running MCP servers carry the post-`7aca352` build (or rebuild+reload now); operational close recorded.
- **AC 22.1.6** — If any ObjectScript handler is modified, `bootstrap-classes.ts` regenerated + `BOOTSTRAP_VERSION` moved in this story (Rule #24), `bootstrap.test.ts` green; governance baseline stays frozen `1e62c5ad5bf7`, `gen:governance-baseline:check` exit 0 (Rules #23/#25); full monorepo suite green; lint + type-check clean.
- **AC 22.1.7** — `deferred-work.md` closes at **zero open carried items**. Only items newly surfaced by Epic 22's own code reviews may remain open, each explicitly listed in a fresh section.
- **AC 22.1.8** — Lead smoke (Rules #22/#26): live-HTTP assertions for the guarded-path items fixed here (at minimum: `||`-delimiter rejection per CR 17.1-1; abstract/`%`-class host `add` rejection per CR 18.0-1) — each rejection changes nothing server-side.

**Implementation Notes**:
- Open the Epic 22 retro-review gate against the `deferred-work.md` "Epic 21 retrospective (2026-07-03)" note — the item list there is authoritative; do not re-triage from scratch.
- Probe-first discipline (Rule #16): several items' "suggested resolutions" embed unverified API claims (StartTask device arg, index collation, ExternalThaw error text) — probe before coding.
- Batch ObjectScript edits where sensible to minimize bootstrap churn, but the version still moves in-story per change (Rule #24 — no deferred bump).
- CR 21.1-1's decision point (AC 22.1.4) should be put to the stakeholder early in the story, not discovered at the end.

## Epic 23: Composite Health Check — `iris_health_check` (added 2026-07-07)

**Goal**: One tool call answers "is this IRIS instance healthy?" with a structured verdict (`healthy`/`warning`/`critical`) plus per-area findings and raw values — collapsing the 6+-call diagnostic dance (PRD Journey 5) into the intended *first call* of any AI diagnostic session. First of the seven feature-differentiation epics; see [sprint-change-proposal-2026-07-07.md](./sprint-change-proposal-2026-07-07.md).

**Binding spec**: [research/feature-specs/01-health-check.md](./research/feature-specs/01-health-check.md) + [00-conventions.md](./research/feature-specs/00-conventions.md). The spec's tool contract (§2), probe-source table (§3), and acceptance criteria (§5) are authoritative; ACs below are the distilled epic-level gate.

**Scope**: New read tool `iris_health_check` on `@iris-mcp/ops` (package 20→21) + new ObjectScript route `GET/POST /monitor/health` → `HealthCheck` in `Monitor.cls` (new `Health.cls` only if it would exceed ~400 lines). ObjectScript stays dumb (returns raw per-area values in one round-trip, per-area Try/Catch isolation); the threshold→finding→verdict engine lives in TypeScript (threshold tweaks never bump bootstrap). Areas: `system`, `memory` (probe may fold into `system`), `databases`, `journal`, `mirror`, `locks`, `license`, `ecp`, `alerts`, `interop`. Verdict = worst finding; probe `error` caps at `warning`; `notApplicable` never affects the verdict. Governance `mutates:"read"` → default-enabled (Rule #28). **Strictly additive** (Rule #19). BOOTSTRAP_VERSION bump in Story 23.1 (Rule #24); frozen baseline `1e62c5ad5bf7` untouched (Rules #23/#25).

**Functional Requirements (new)**: FR131.

**Stories**:
- 23.0 Probe & threshold research (spec §4 story 1)
- 23.1 ObjectScript `/monitor/health` endpoint + unit tests + bootstrap bump (spec §4 story 2)
- 23.2 TS tool + verdict engine + docs rollup + live smokes (spec §4 story 3)

**Out of scope**: historical trending / scheduled checks (pairs with Epic 29 later); auto-remediation (findings may NAME the fixing tool, never execute it); per-database deep integrity (exists as `iris_database_check`).

### Story 23.0: Health Probe & Threshold Research

**As a** dev agent, **I want** every `[PROBE]` in spec 01 §3 resolved against live IRIS / `irislib` source, **so that** the endpoint story codes against pinned APIs, not assumptions.

**Acceptance Criteria**:
- **AC 23.0.1** — Every `[PROBE]` row in spec 01 §3 resolved by reading the existing handler source + `irislib`/`irissys` class source (Rules #2/#16): lock-table utilization source, memory/global-buffer instance-wide source (or documented fold into `system`), and confirmation that each remaining area's data-access pattern mirrors the existing handler exactly (Rule #5: instance-wide `SYS.Stats.*` samplers, never per-process `$ZU`).
- **AC 23.0.2** — Default thresholds (spec §2 table) cross-checked against Management Portal dashboard semantics on the live instance; deviations documented with rationale.
- **AC 23.0.3** — Spec 01 §3 table amended in place with pinned properties/methods; all disposable `ExecuteMCPv2.Temp.*` probe classes deleted.

### Story 23.1: ObjectScript `/monitor/health` Endpoint

**As an** operator, **I want** one server-side round-trip that gathers all requested health areas, **so that** the tool is fast and a single failing probe cannot fail the request.

**Acceptance Criteria**:
- **AC 23.1.1** — New Dispatch route `GET/POST /monitor/health` → handler per conventions §3 (namespace save/restore, single `RenderResponseBody`, `SanitizeError`, no caret-globals — Rules #7/#33); response shape `{areas: {...raw...}, errors: {area: "<sanitized>"}}` with per-area Try/Catch isolation.
- **AC 23.1.2** — Area filtering honored (requested subset only); non-configured areas (no mirror, no ECP, non-interop namespace) return cleanly distinguishable not-applicable markers, not errors.
- **AC 23.1.3** — `%UnitTest` coverage: per-area success, per-area error isolation, area filtering (Rule #35 total-count check on every run).
- **AC 23.1.4** — Deploy loop per conventions §3; `gen:bootstrap` regenerated, BOOTSTRAP_VERSION from→to recorded (Rule #24), `bootstrap.test.ts` green; frozen baseline untouched.

### Story 23.2: `iris_health_check` Tool + Docs + Smokes

**As an** operator, **I want** the TS tool to turn raw probe values into an explained verdict, **so that** "check the health of prod" is one call with actionable findings.

**Acceptance Criteria**:
- **AC 23.2.1** — Tool per spec §2 contract (scope `NONE`, read annotations, `mutates:"read"`, optional `areas`/`thresholds` params); threshold/verdict engine unit-tested with fixture raw payloads → expected findings/verdict, including error-isolation, threshold-override, and notApplicable cases.
- **AC 23.2.2** — Spec §5 acceptance criteria 1–8 all pass (no-arg full check < 5s with ≥8 areas; area subset; threshold override flips verdict; notApplicable never affects verdict; probe error ⇒ area `error` + verdict ≤ `warning`; raw always present; governance key enabled by default, explicit `false` blocks).
- **AC 23.2.3** — ops package count tests 20→21; docs rollup per Rule #30 (read/enabled-by-default stated) across all four surfaces.
- **AC 23.2.4** — Live smokes (Rules #22/#26/#34): built dist against HSCUSTOM AND a second namespace; verdict areas plausible vs. Management Portal dashboard; conventions §6 definition-of-done complete.

## Epic 24: Governance Safety Presets & SQL Resource Caps (added 2026-07-07)

**Goal**: Collapse the market's #1 trust demand ("read-only mode") to one word: `IRIS_GOVERNANCE_PRESET=read-only` blocks every write-classified action across the suite while explicit `IRIS_GOVERNANCE` keys still override; plus SQL resource caps (`IRIS_SQL_MAX_ROWS`, `IRIS_SQL_TIMEOUT`). Headline enabled: *"Point it at production in read-only mode with one environment variable."*

**Binding spec**: [research/feature-specs/02-governance-presets.md](./research/feature-specs/02-governance-presets.md) + [00-conventions.md](./research/feature-specs/00-conventions.md).

**Scope**: Pure TS in `@iris-mcp/shared` — no new tools, no ObjectScript, no bootstrap bump. (a) New **generated** artifact `packages/shared/src/baseline-classifications.ts` mapping every frozen-baseline key to `read`/`write` (Rule #20 shape; when in doubt → `write`); the frozen `governance-baseline.ts` is NEVER touched (Rule #23) and the bare generator never run (Rule #25). (b) Cascade extension `profile.explicit ?? global.explicit ?? presetSeed ?? defaultSeed` threaded as optional default-`undefined` params (Epic 20 F2 pattern) — unset preset is **byte-for-byte** today's behavior (Rule #19 mechanical proof). `read-only` also blocks `defaultEnabled` writes (Epic 20's `clean` is blocked); unknown preset fails fast at startup. (c) Surfacing: `iris_server_profiles` reports the preset; the governance resource reflects it; `GOVERNANCE_DISABLED` errors gain `presetApplied`. (d) SQL caps clamp + annotate (`rowsCapped: true`); unset caps are a no-op.

**Functional Requirements (new)**: FR132.

**Stories**:
- 24.0 Baseline classifications artifact + completeness test (spec §3 story 1)
- 24.1 Preset engine + cascade + surfacing + capstones (spec §3 story 2)
- 24.2 SQL caps + docs + live smokes (spec §3 story 3)

**Out of scope**: a `standard` preset (needs a destructiveness taxonomy — defer until read-only ships); per-preset caps bundles; time-boxed write elevation; any change to the frozen baseline or its generator.

### Story 24.0: Baseline Read/Write Classifications

**Acceptance Criteria**:
- **AC 24.0.1** — `baseline-classifications.ts` covers **exactly** the frozen baseline key set (completeness test: missing or extra keys fail naming the key — Rule #20 mechanical proof); keys enumerated by importing `GOVERNANCE_BASELINE`, never hand-copied; DO-NOT-hand-sync header comment present.
- **AC 24.0.2** — Classification review pass recorded: every key classified `read` whose action verb is not list/get/view/status/check/history/explain/stats carries a justification comment; execution tools (`iris_execute_command`, `iris_execute_classmethod`, `iris_doc_put`, `iris_global_set`/`kill`, `*_manage` create/modify/delete) are `write`; when in doubt → `write`.
- **AC 24.0.3** — `gen:governance-baseline:check` exit 0; `governance-baseline.ts` git-clean.

### Story 24.1: Preset Engine & Surfacing

**Acceptance Criteria**:
- **AC 24.1.1** — Cascade gains `presetSeed` between explicit layers and `defaultSeed`, threaded as optional default-`undefined` parameters through `defaultSeed`/`effective`/`getEffectivePolicy` (F2 pattern); spec §4 AC 1 back-compat capstone: unset preset ⇒ `getEffectivePolicy` deep-equals pre-change snapshot for ALL keys (DEFAULT suite, Rule #21).
- **AC 24.1.2** — Read-only capstone over the FULL key universe (not samples): every write-classified key `false` (baseline writes + new-tool writes + `defaultEnabled` writes), every read-classified key `true`; explicit `IRIS_GOVERNANCE` overrides beat the preset at both global and profile layers.
- **AC 24.1.3** — Unknown preset value fails fast at startup naming valid values (mirrors malformed-`IRIS_PROFILES` behavior); `full` behaves as unset.
- **AC 24.1.4** — `iris_server_profiles` reports `preset`; the `iris-governance://{profile}` resource reflects preset-derived policy (one assertion); preset-caused denials carry `presetApplied` in the structured error.

### Story 24.2: SQL Resource Caps + Docs + Smokes

**Acceptance Criteria**:
- **AC 24.2.1** — `IRIS_SQL_MAX_ROWS` clamps `iris_sql_execute`'s effective row limit (response notes `rowsCapped: true` when clamped); `IRIS_SQL_TIMEOUT` wired through the tool's existing timeout plumbing (TS path located first, per spec `[PROBE]`); unset caps mechanically proven no-op.
- **AC 24.2.2** — Docs rollup: README env-var table + governance section, all `docs/client-config/*.md` guides, CHANGELOG — the "point it at prod read-only" story written as a marketing-grade section.
- **AC 24.2.3** — Live smokes (Rules #22/#26): built dist under `IRIS_GOVERNANCE_PRESET=read-only` — a real `iris_global_set` REFUSED with `GOVERNANCE_DISABLED` + `presetApplied`, a real `iris_global_get` succeeds, an explicit `IRIS_GOVERNANCE` re-enable of one write verified live. Spec §4 ACs 1–9 all pass; conventions §6 complete.

## Epic 25: MCP Prompts Capability & Agent Skills Pack (added 2026-07-07)

**Goal**: Package the suite's expertise as MCP `prompts` (protocol-discoverable, parameterized workflow instructions on all 5 servers) and a generated installable `skills/` directory — the direct answer to iris-agentic-dev's most-praised feature, multiplying the 100-tool surface by teaching clients the *sequences*.

**Binding spec**: [research/feature-specs/03-skills-prompts-pack.md](./research/feature-specs/03-skills-prompts-pack.md) + [00-conventions.md](./research/feature-specs/00-conventions.md).

**Scope**: Framework: `PromptDefinition` + optional `prompts` array on `McpServerBase`; capability advertised ONLY when non-empty; `prompts/list` + `prompts/get` wired via the SDK (or direct request handlers mirroring the resources wiring if the installed SDK lacks the registration API — SDK upgrade out of scope). Content: **9 v1 prompts** (list stakeholder-approved 2026-07-07): `check-system-health` [ops], `diagnose-slow-query` [dev], `trace-message-flow` [interop], `provision-project-environment` [admin], `audit-security-posture` [admin], `objectscript-review` [dev], `deploy-and-test-class` [dev], plus two safety-workflow additions approved in the same session — `recover-stuck-production` [interop] (the Epic-20 recover→clean escalation ladder; `killAppData` never suggested without explicit data-loss acceptance) and `run-external-backup` [ops] (freeze → external snapshot → **thaw ALWAYS, even on failure**; never end frozen). Two more are GATED and ship with their features: `resend-failed-messages` (Epic 26, Story 26.3) and `promote-environment-change` (Epic 27, Story 27.4). Single source of truth in `packages/*/src/prompts/`; `scripts/gen-skills.mjs` generates `skills/<name>/SKILL.md` with DO-NOT-EDIT headers + `--check` mode (Rules #18/#25); `scripts/validate-prompts.mjs` asserts every `iris_*` token in prompt/skill bodies is a real tool name, wired into the DEFAULT vitest suite. Prompts are not tools: **no governance keys, no tool-count changes anywhere** (package count tests asserted unchanged; Rule #31-shape docs). TS/content only — no bootstrap bump.

**Functional Requirements (new)**: FR133.

**Stories**:
- 25.0 Framework prompts plumbing + back-compat (spec §5 story 1)
- 25.1 Prompt/skill content + generators + validation (spec §5 story 2)
- 25.2 Docs + live client smoke (spec §5 story 3)

**Out of scope**: prompts embedding live data (schema-aware context injection); Copilot-specific packaging beyond the generic `skills/` layout; the `resend-failed-messages` prompt (Epic 26).

### Story 25.0: Framework `prompts` Capability

**Acceptance Criteria**:
- **AC 25.0.1** — `PromptDefinition` interface + registration per spec §2; servers with an empty/absent prompt array advertise NO `prompts` capability and behave byte-for-byte unchanged (mechanical capability-snapshot test, Rule #19).
- **AC 25.0.2** — `prompts/list` returns registered prompts with arguments; `prompts/get` renders `build(args)` output; unknown name → standard JSON-RPC error matching SDK conventions.
- **AC 25.0.3** — Per-server prompt assignment supported (ops prompts on ops, dev on dev, etc.) with shared/framework prompts possible.

### Story 25.1: Prompt & Skill Content + Generators

**Acceptance Criteria**:
- **AC 25.1.1** — The 9 non-gated prompts authored per spec §3 table (exact tool names/params, safe ordering, safety notes; `objectscript-review` distilled ≤300 words from `.claude/rules/`; `deploy-and-test-class` encodes the Rule #17 glob-path form AND the Rule #35 total-count check; `check-system-health` uses `iris_health_check` from Epic 23; `recover-stuck-production` encodes recover-FIRST / `clean`-last-resort / never-`killAppData`-without-explicit-data-loss-acceptance; `run-external-backup` encodes the thaw-ALWAYS-even-on-failure guarantee and verifies journaling resumed).
- **AC 25.1.2** — `gen-skills.mjs` generates `skills/` (YAML frontmatter + body, DO-NOT-EDIT header, `skills/README.md` install guide); `--check` mode passes in CI and fails when a generated skill is hand-edited (Rules #18/#25).
- **AC 25.1.3** — `validate-prompts.mjs` wired as a default-suite test: every `iris_[a-z0-9_]+` token across all prompt/skill bodies validates against the five packages' tool arrays + framework tool names — a tool rename breaks CI, not users.
- **AC 25.1.4** — v1 prompt list already stakeholder-approved 2026-07-07 (the 9 above + 2 gated); any addition, rename, or removal during dev is re-flagged for approval (content is a product surface).

### Story 25.2: Docs + Live Client Smoke

**Acceptance Criteria**:
- **AC 25.2.1** — Docs rollup: suite README "Prompts" section, per-server README prompt tables, CHANGELOG; documented as a framework surface (Rule #31 shape); tool counts asserted UNCHANGED everywhere.
- **AC 25.2.2** — Live smoke through a real MCP client on built dist: `prompts/list` shows the pack; `prompts/get diagnose-slow-query` renders with an argument; ONE full workflow (`deploy-and-test-class` against a scratch class on live IRIS) executed end-to-end following only the prompt text.
- **AC 25.2.3** — Spec §6 acceptance criteria 1–7 pass; conventions §6 complete.

## Epic 26: Interop Message Resend / Replay — `iris_message_resend` (added 2026-07-07)

**Goal**: Complete the interop troubleshooting loop (PRD Journey 3): find → diagnose → diagram → **resend**, without leaving the AI session for the Management Portal. Highest-frequency interop write in real production support; no MCP competitor offers it. Ships with the strictest write discipline in the interop server — resend duplicates clinical data flow.

**Binding spec**: [research/feature-specs/04-message-resend.md](./research/feature-specs/04-message-resend.md) + [00-conventions.md](./research/feature-specs/00-conventions.md).

**Scope**: New tool `iris_message_resend` on `@iris-mcp/interop` (package 21→22): actions `preview` (read), `resend` (header-ID list, 1–100), `resendFiltered` (bounded filter: required `item` + `from`, window ≤ 7 days, default status `Errored`, `maxMessages` default 100 / **hard cap 500** refuse-not-truncate, **`dryRun` default true**, execute requires `dryRun:false` AND `confirm:true` — Epic 20 double-gate pattern). Governance `mutates: {preview:"read", resend:"write", resendFiltered:"write"}`; writes **default-disabled** — explicitly NOT a `defaultEnabled` candidate (spec §preamble). New Dispatch routes `POST /interop/message/resend` + `/interop/message/resend/preview`; batch enumeration reuses the production-messages query plumbing (no second divergent query); all guards enforced ObjectScript-side before any mutation; per-message Try/Catch (partial failure continues); `horologToIso` reuse (Rule #11). **Story 26.0 is a MANDATORY Rule #16 probe** — the exact `Ens.MessageHeader` resend/resubmit API is unverified until then. BOOTSTRAP_VERSION bump in Story 26.1 (Rule #24); frozen baseline untouched. Story 26.3 also ships the Epic-25-gated `resend-failed-messages` prompt.

**Functional Requirements (new)**: FR134.

**Stories**:
- 26.0 Resend API probe (spec §2 — mandatory Story 0)
- 26.1 ObjectScript handlers + guards + tests + bootstrap bump (spec §6 story 1)
- 26.2 TS tool + governance wiring + tests (spec §6 story 2)
- 26.3 Docs + live smokes + gated prompt (spec §6 story 3)
- 26.4 Deferred-work ledger burn-down (Rule #37 — dedicated terminal-disposition cleanup; created at the Epic 26 retro-review gate per the 2026-07-09 binding decision in `deferred-work.md`; runs LAST, after the feature stories)

**Out of scope (v1)**: edit-and-resend; cross-namespace batch resend; resend scheduling/throttling; automatic root-cause classification.

### Story 26.0: Resend API Probe

**Acceptance Criteria**:
- **AC 26.0.1** — `irislib/EnsPortal/MessageResend.cls` (+`MessageResendEdit` if present) traced to the underlying `Ens.MessageHeader`/`Ens.MessageHeaderBase` method family; real names, signatures, and return values pinned from source (Rules #2/#16).
- **AC 26.0.2** — Disposable `ExecuteMCPv2.Temp.ResendProbe` exercised against a scratch production covering spec §2's matrix: resend of completed vs errored message (new-header linkage captured), stopped/absent target item error shape, production-not-running behavior, missing body class behavior.
- **AC 26.0.3** — Spec §§3–4 amended with pinned signatures + observed semantics (incl. any "production must be running" precondition as a validated error); probe class + scratch artifacts deleted.

### Story 26.1: ObjectScript Resend Handlers & Guards

**Acceptance Criteria**:
- **AC 26.1.1** — Routes + handlers per conventions §3 (validate ALL inputs before namespace switch; single render; SanitizeError, no caret-globals; per-message Try/Catch so one bad header never aborts the batch).
- **AC 26.1.2** — Guards enforced before any mutation: numeric header IDs; `resendFiltered` requires `item` + `from`; window > 7 days refused; count > cap refused (naming the found count); missing `confirm`/`dryRun:false` refused — every refusal returns the standard envelope with `result:{}` and mutates nothing.
- **AC 26.1.3** — `%UnitTest` coverage: all guard refusals, preview shape, and a real single resend + new-header linkage on the scratch production (Rule #35 count check).
- **AC 26.1.4** — Deploy loop + `gen:bootstrap` + BOOTSTRAP_VERSION from→to recorded (Rule #24); frozen baseline untouched.

### Story 26.2: `iris_message_resend` TS Tool

**Acceptance Criteria**:
- **AC 26.2.1** — Tool per spec §3 contract (per-action `mutates` map; truthful `destructiveHint:true`); description states each action, the default-disabled status of the writes WITH the `IRIS_GOVERNANCE` enable snippet, the dry-run-first workflow, the caps, and the duplication hazard.
- **AC 26.2.2** — interop package counts 21→22; governance unit tests: writes default-disabled under empty `IRIS_GOVERNANCE`, policy enable works, `preview` enabled by default (real `handleToolCall` gate).
- **AC 26.2.3** — Unit tests: schema validation, guard-refusal envelope passthrough, per-header result mapping (partial failure), horolog→ISO conversion.

### Story 26.3: Resend Docs + Smokes + Gated Prompt

**Acceptance Criteria**:
- **AC 26.3.1** — Docs rollup (Rule #30): duplication hazard + write-actions-default-disabled stated on all four surfaces.
- **AC 26.3.2** — Live smokes (Rules #26/#34): single resend of a disposable test message on the scratch production with the new header verified via `iris_production_messages`; live refusals — `resendFiltered` without `confirm`, over-cap, unbounded window, governance-disabled write — each verified no-write; second interop-enabled namespace smoke or explicit residual-risk note.
- **AC 26.3.3** — The `resend-failed-messages` prompt added to the Epic 25 pack (content per spec 03 §3, `gen-skills` regenerated, `validate-prompts` green).
- **AC 26.3.4** — Spec §7 acceptance criteria 1–9 pass; conventions §6 complete.

### Story 26.4: Deferred-Work Ledger Burn-Down (Rule #37)

**Context**: Created at the Epic 26 retro-review gate per the BINDING Project-Lead decision (deferred-work.md, 2026-07-09). The Epic-22-own LOW batch has been re-deferred by Epics 23/24/25 (3 consecutive), triggering the Rule #37 ≥3 threshold. This is the dedicated terminal-disposition burn-down. Runs LAST (after 26.0–26.3). Mirrors the Story 22.1 burn-down shape.

**Acceptance Criteria**:
- **AC 26.4.1** — EVERY carried-open LOW item in the ledger (re-triaged live at the gate; the ~16-item set below) is driven to exactly ONE terminal disposition: **resolved** (code/test/doc fix), **closed-with-evidence** (a live probe/measurement/source read demonstrates no action needed), or **closed-by-decision** (stakeholder explicitly accepts the behavior). **Re-deferral is NOT an allowed outcome** for any carried item. Only Epic-26's OWN new review findings may remain open (AC 22.1.7 shape).
- **AC 26.4.2** — Probe-first (Rules #16/#37): every item whose suggested resolution embeds an unverified API/behavior claim is verified via live IRIS probe or `irislib`/`irissys` source read BEFORE its disposition; any disposable probe classes are deleted before commit.
- **AC 26.4.3** — A disposition table (`Item | terminal disposition | evidence`) is recorded in this story AND mirrored into `deferred-work.md`; the ledger visibly closes to ZERO carried-open (only Epic-26-own findings remain).
- **AC 26.4.4** — Any code fixes keep the frozen governance baseline `1e62c5ad5bf7` untouched (`gen:governance-baseline:check` exit 0); any ObjectScript edits regenerate `bootstrap-classes.ts` + record `BOOTSTRAP_VERSION` from→to (Rule #24, idempotent); full monorepo suite green + lint/type-check clean.

**Carried-open set (re-triaged live at the Epic 26 gate — 16 items):**
- Inherited Epic-22/23 LOWs: **CR 22.0-D1** (Loc/Generate.cls scan-abort TOCTOU), **CR 22.0-D2** (Loc/Scanner.cls StudioOpenDialog overlap-order), **CR 22.1-1** (Diagram/Compressor.cls pairloop unreachable), **CR 22.1-2** (gen-governance-baseline.mjs dist-coupling), **CR 23.1-3** (Health.cls result-set close hygiene), **CR 23.1-4** (HealthCheckParseAreas status discarded), **CR 23.1-5** (GET repeated `areas` params read first only), **CR 23.2-1** (health.ts `server` field omission — ToolContext), **CR 23.2-2** (health.ts unknown `errors` key dropped), **CR 23.2-3** (health.ts missing `result` → raw TypeError).
- Epic-25-own LOWs: **CR 25.0-4** (registerPrompt no try/catch), **CR 25.0-5** (duplicate arg-name collapse), **CR 25.1-3** (gen-skills.mjs `--check` stray files), **CR 25.1-4** (arg() empty-string placeholder note-branch), **CR 25.1-6** (all-optional-arg prompts reject omitted `arguments` — SDK limitation), **CR 25.2-1** (prose count numbers not mechanically asserted).

## Epic 27: Environment Diff & Promotion — `iris_env_diff` / `iris_env_promote` (added 2026-07-07)

**Goal**: The moat feature — the only one in the set no competitor can copy without first rebuilding multi-instance profiles. Compare two configured profiles (e.g. `stage` vs `prod`) across code and the configuration surfaces that live OUTSIDE git in real IRIS shops (mappings, System Default Settings, web apps, config), then turn the diff into an ordered, gated promotion plan.

**Binding spec**: [research/feature-specs/05-env-diff-promotion.md](./research/feature-specs/05-env-diff-promotion.md) + [00-conventions.md](./research/feature-specs/00-conventions.md).

**Scope**: Two new tools on `@iris-mcp/dev` (package 26→28): `iris_env_diff` (`mutates:"read"`; domains `documents`/`mappings`/`defaultSettings`/`webapps`/`config`; `spec` REQUIRED when `documents` included — Rule #38; SDS credential-ish values redacted) and `iris_env_promote` (`{plan:"read", execute:"write"}`, `execute` **default-disabled**; plan ordered mappings→documents→SDS→webapps→config; `onlyInTarget` emitted as warnings, NEVER deletions; execute = allowlisted step indices + `confirm:true` + plan-content-hash freshness + **target-profile governance gate** + halt-on-first-error; reuses the existing tools' HTTP code paths, never reimplements handlers). Framework extension in `@iris-mcp/shared`: `ToolContext.resolveProfileClient(profileName)` reusing the existing per-profile client pool (additive — Rule #19 snapshot). One new ObjectScript endpoint `GET/POST /dev/doc/hashes` (small new `EnvSync.cls`): `{name, hash, timestamp}` per doc matching a required spec; SHA-256 over normalized UDL source (`$SYSTEM.Encryption` method name/args `[PROBE]` before use). BOOTSTRAP_VERSION bump in Story 27.0 (Rule #24); frozen baseline untouched. **Prerequisite (RESOLVED 2026-07-07)**: stakeholder accepted **two profiles on the single dev instance** (same host/port, different default namespaces) for build/smoke; Story 27.4 runs the capstone in that shape and records an explicit residual-risk note (no cross-instance / cross-IRIS-version drift coverage). If a second instance is available by 27.4, prefer it. Story 27.4 also ships the Epic-25-gated `promote-environment-change` prompt.

**Functional Requirements (new)**: FR135.

**Stories**:
- 27.0 Framework `resolveProfileClient` + doc-hash endpoint + documents diff (spec §5 story 1)
- 27.1 Remaining diff domains + redaction (spec §5 story 2)
- 27.2 `promote:plan` generator (spec §5 story 3)
- 27.3 `promote:execute` + gates (spec §5 story 4)
- 27.4 Docs + capstone round-trip + rejection smokes (spec §5 story 5)

**Out of scope (v1)**: deletions on target; bidirectional sync; three-way merge; credentials/users/roles promotion (deliberate secrets exclusion, documented); scheduled drift monitoring; compiled-object comparison (source-only by design).

### Story 27.0: Profile Client + Document Hashes + Documents Diff

**Acceptance Criteria**:
- **AC 27.0.1** — `resolveProfileClient(profileName)` on `ToolContext` reuses the exact per-profile client construction/caching of the `server` param path (extracted, not duplicated); unknown profile throws naming known profiles; back-compat snapshot green (existing tools see no change — Rule #19).
- **AC 27.0.2** — `$SYSTEM.Encryption` SHA API probed and pinned (Rule #16); `/dev/doc/hashes` endpoint returns `{name, hash, timestamp}` per matching doc; `spec` required (`*` refused with Rule #38 guidance unless `allowWide:true`); timeout risk documented; conventions §3 handler skeleton; `%UnitTest` coverage.
- **AC 27.0.3** — `iris_env_diff` documents domain works end-to-end across two profiles: `onlyInSource`/`onlyInTarget`/`differs`(+hashes)/`identical` buckets; hash comparison idempotent and timestamp-insensitive under `ignoreTimestamps:true`.
- **AC 27.0.4** — Bootstrap regen + BOOTSTRAP_VERSION from→to recorded (Rule #24).

### Story 27.1: Remaining Diff Domains + Redaction

**Acceptance Criteria**:
- **AC 27.1.1** — `mappings` (full tuples incl. subscript-level), `defaultSettings`, `webapps` (curated property subset, instance-specific paths excluded by default), `config` domains implemented against the existing endpoints per profile; unit tests with fixture payloads for every domain's three buckets.
- **AC 27.1.2** — SDS values whose setting name matches `password`/`secret`/`key` (case-insensitive) reported as `[REDACTED:differs]`/`[REDACTED:identical]` — values never leave the server in diff output (spec §6 AC 6).
- **AC 27.1.3** — `summary.driftCount`/`identicalCount` roll up across domains; `domains` param filters correctly.

### Story 27.2: `promote:plan` Generator

**Acceptance Criteria**:
- **AC 27.2.1** — `plan` (read) transforms a prior diff into ordered steps (mappings → documents put+compile batched → defaultSettings → webapps → config), each `{index, domain, operation, subject, detail, direction}`.
- **AC 27.2.2** — `onlyInTarget` items emitted as `warning` entries; NO delete steps exist anywhere in any plan.
- **AC 27.2.3** — Plans embed a content hash of their source diff (stale-plan protection input for 27.3); unit tests over ordering, warnings, and hash embedding.

### Story 27.3: `promote:execute` + Gates

**Acceptance Criteria**:
- **AC 27.3.1** — `execute` runs ONLY the allowlisted `steps` indices in plan order, halt-on-first-error, per-step completed/failed/skipped statuses; implementation calls the SAME HTTP endpoints the existing tools use.
- **AC 27.3.2** — Refusals, each mutating nothing: missing `confirm:true`; missing/empty `steps` allowlist; plan-hash mismatch vs. supplied diff (stale plan); target profile's governance disabling the underlying write families (refusal names the blocking key).
- **AC 27.3.3** — Governance: `execute` default-disabled under empty `IRIS_GOVERNANCE` (real-gate unit test); `plan` and `iris_env_diff` read/enabled.

### Story 27.4: Env Docs + Capstone Smokes

**Acceptance Criteria**:
- **AC 27.4.1** — Docs rollup (Rule #30): `execute` default-disabled prominently; secrets exclusion + no-deletions guarantees documented; dev package counts 26→28.
- **AC 27.4.2** — Live capstone on two profiles (accepted 2026-07-07 configuration: two profiles on the single dev instance with different default namespaces; use a second instance instead if one is available): seed drift (one class edit, one SDS change, one mapping on source) → diff detects exactly the seeded drift → plan orders it correctly → execute with allowlist promotes it → re-diff shows clean. The smoke record includes the explicit residual-risk note (no cross-instance / cross-IRIS-version coverage in the one-instance shape).
- **AC 27.4.3** — Live rejection smokes (Rule #26): no-confirm, no-allowlist, stale-plan, governance-disabled execute, wide-spec-without-allowWide — all refused, no-write. Rule #34: diff run against a second namespace pair. Spec §6 ACs 1–9 pass; conventions §6 complete.
- **AC 27.4.4** — The gated `promote-environment-change` prompt added to the Epic 25 pack (content per spec 03 §3: scoped diff → user-reviewed plan → explicit allowlist → confirmed execute → re-diff verify; `gen-skills` regenerated, `validate-prompts` green).

## Epic 28: SQL Performance Advisor — `iris_sql_analyze` `advise` Action (added 2026-07-07)

**Goal**: The suite's signature-feature candidate — turn the existing plan/stats primitives into an *advisor* that answers "why is this query slow and what do I do about it?" with evidence-cited, confidence-labeled findings. Strictly advisory: recommends, cites, never applies. Market-proven category (Postgres MCP Pro's raison d'être); IRIS has no native index advisor.

**Binding spec**: [research/feature-specs/06-sql-performance-advisor.md](./research/feature-specs/06-sql-performance-advisor.md) + [00-conventions.md](./research/feature-specs/00-conventions.md).

**Scope**: New `advise` action on the existing `iris_sql_analyze` (`@iris-mcp/dev`) — no new tool; `advise: "read"` added to the per-action `mutates` map; the four existing actions' behavior byte-for-byte unchanged (Rule #19 snapshot). Split architecture: new ObjectScript route `POST /dev/sql/advise-data` returns raw materials (plan text + index dictionary rows + tune metadata) in one response — note this is the tool's FIRST ObjectScript handler (Epic 17 shipped it Atelier/SQL-only), so it becomes a new bootstrap contributor; the heuristic engine lives in TypeScript (fixture-testable, no bootstrap bump per heuristic tweak). Findings: `full-scan`, `missing-index` (+suggested DDL; never for `%*`/system schemas), `stale-stats`, `unused-index`, `plan-anomaly` — each with evidence, plan excerpt, and confidence; unrecognized plan text → `findings: []` + explicit note, never crash or guess. **Story 28.0 is a MANDATORY Rules #14/#16 probe**; all fixture expectations reference-captured from live plans (Rule #36 — non-negotiable). BOOTSTRAP_VERSION bump in Story 28.1 (Rule #24); frozen baseline untouched.

**Functional Requirements (new)**: FR136.

**Stories**:
- 28.0 Statistics & plan-marker probe matrix (spec §6 story 0)
- 28.1 `/dev/sql/advise-data` ObjectScript endpoint + bootstrap bump (spec §6 story 1)
- 28.2 TS heuristic engine + captured fixtures (spec §6 story 2)
- 28.3 `advise` surface + docs + smokes (spec §6 story 3)

**Out of scope (v1)**: `applyIndex` write action (future — would be write/default-disabled); cost-based ranking; historical trends; frozen-plan management; parallel-query/sharding advice.

### Story 28.0: Advisor Probe Matrix

**Acceptance Criteria**:
- **AC 28.0.1** — Plan markers cataloged VERBATIM from live `explain` output over the fixture set (full master-map read, index map read, temp-file build, join strategies) — these strings become the parser's contract; capture IRIS version documented.
- **AC 28.0.2** — Dictionary surface pinned (table→class mapping + index/column enumeration via `%Dictionary.CompiledIndex`); tune-stats surface pinned (prefer whatever the existing `stats` action reads); statement-workload availability on 2023.1+ Community pinned (`INFORMATION_SCHEMA.STATEMENTS` family — underscore naming per Epic 17 finding).
- **AC 28.0.3** — Spec §4 heuristics table amended with pinned sources; `ExecuteMCPv2.Test.AdvisorFixture` scratch schema design recorded; probe classes deleted.

### Story 28.1: `/dev/sql/advise-data` Endpoint

**Acceptance Criteria**:
- **AC 28.1.1** — One consolidated route returns plan text + index dictionary rows + tune metadata for a statement (conventions §3 skeleton; SanitizeError; namespace save/restore); `%UnitTest` shape coverage.
- **AC 28.1.2** — Deploy loop + `gen:bootstrap` (new class added to the ordered `classes[]` array before `REST/Dispatch.cls`) + BOOTSTRAP_VERSION from→to recorded (Rule #24); frozen baseline untouched.

### Story 28.2: Heuristic Engine (TS)

**Acceptance Criteria**:
- **AC 28.2.1** — All five findings implemented per spec §4 triggers/evidence requirements; every heuristic has fires-when-should AND does-NOT-fire-when-shouldn't fixture tests.
- **AC 28.2.2** — ALL expected fixture values reference-captured from the live instance (Rule #36; capture command cited in test comments); fixture set seeded via `ExecuteMCPv2.Test.AdvisorFixture` (missing index fires with correct DDL; properly-indexed case clean; stale-stats fires before TuneTable and clears after).
- **AC 28.2.3** — Unrecognized/garbage plan text → `findings: []` + explicit "plan format not recognized" note (fuzz-tested); zero findings ever emitted without cited evidence + plan excerpt; no recommendations against `%*`/`INFORMATION_SCHEMA`.

### Story 28.3: `advise` Surface + Docs + Smokes

**Acceptance Criteria**:
- **AC 28.3.1** — `advise` added to the action enum + `mutates` map (`read`, enabled by default — Rule #28, real-gate governance test); `query` vs `workload` input modes per spec §3 (workload unavailable on platform → clear capability error, never raw); `topN` documented as analysis-breadth scan work (Rule #38).
- **AC 28.3.2** — Existing four actions byte-for-byte unchanged (snapshot test — Rule #19).
- **AC 28.3.3** — Docs rollup incl. the advisory disclaimer ("recommendations are heuristic; verify with explain before applying"); live smokes: fixture-table advise on HSCUSTOM AND a second namespace (Rule #34); workload mode (or its capability error) live. Spec §7 ACs 1–7 pass; conventions §6 complete.

## Epic 29: Tool-Call Observability & Session Audit Log (added 2026-07-07)

**Goal**: An opt-in, structured, secrets-free audit trail of every MCP tool call — the PRD's own Post-MVP item, the rarest high-value capability in the MCP market, and the concrete answer to "what did the AI do to prod last Tuesday?" Makes the governance layer *visible*: denials become auditable events.

**Binding spec**: [research/feature-specs/07-observability-audit-log.md](./research/feature-specs/07-observability-audit-log.md) + [00-conventions.md](./research/feature-specs/00-conventions.md).

**Scope**: Pure TS in `@iris-mcp/shared` — no new tools, no governance keys, no bootstrap bump. Config: `IRIS_AUDIT_LOG` (JSONL path; unset = OFF = mechanically-proven no-op, Rule #19), `IRIS_AUDIT_LOG_MAX_MB` (default 50, single-generation rotation), `IRIS_AUDIT_LOG_PARAMS` (default `false` — key names only). Interceptor wraps the existing `handleToolCall` single choke point (where the governance gate lives): entry per call with ts/session-UUID/seq/serverPkg/tool/action/profile/namespace/outcome (`ok`|`error`|`denied` + `denyReason`, `presetApplied` when Epic 24 applies — no hard dependency)/durationMs/paramKeys. **Redaction non-negotiable** (spec §4): recursive key-match value replacement + 2KB truncation BEFORE the write queue; `error` carries the sanitized message only. Writer is fire-and-forget (a failed write NEVER fails or slows a tool call — stderr warning + `droppedEntries` counter); unwritable directory fails fast at STARTUP only. Logging is server **configuration, not a tool** — deliberately NOT bypassable via `IRIS_GOVERNANCE`.

**Functional Requirements (new)**: FR137.

**Stories**:
- 29.0 Interceptor + writer + redaction + back-compat (spec §6 story 1)
- 29.1 Outcome fidelity + concurrency (spec §6 story 2)
- 29.2 Docs + live smokes (spec §6 story 3)
- 29.3 Deferred-work ledger burn-down (Rule #37 mandatory — added 2026-07-12; not from the spec)

**Out of scope (v1)**: `iris_audit_sessions` query/replay tool (phase 2 — Rule #31 counting implications); IRIS-global sink; OpenTelemetry export; log shipping; client identity beyond process-session.

### Story 29.0: Audit Interceptor + Writer

**Acceptance Criteria**:
- **AC 29.0.1** — Config parsing + startup fail-fast on unwritable directory (an operator who configured auditing must not run unaudited silently); `sessionStart` header line (session UUID + package + version) on log open.
- **AC 29.0.2** — Entry format per spec §3; redaction per spec §4 with fuzz tests (nested objects, arrays, key-case variants) + the three-nesting-positions password test asserting ZERO occurrences of the value in the emitted line.
- **AC 29.0.3** — Queue + rotation (size-check with stat cache; rename to `<path>.1`); post-startup sink failures degrade (never throw into the tool path; `droppedEntries` counter + final flush line).
- **AC 29.0.4** — Unset `IRIS_AUDIT_LOG` ⇒ mechanical no-op proof: `handleToolCall` output snapshot + assert no fs writes attempted (Rule #19); unit tests with a temp-dir log.

### Story 29.1: Outcome Fidelity + Concurrency

**Acceptance Criteria**:
- **AC 29.1.1** — `ok`/`error`/`denied` outcomes logged with correct fields; denied entries carry structured `denyReason` (+ `presetApplied` when a preset caused the denial); `error` field is the sanitized message only.
- **AC 29.1.2** — `action` extracted from args when the tool's schema has an `action` field, else null; `seq` monotonic per session.
- **AC 29.1.3** — Concurrent calls produce well-formed, non-interleaved JSONL lines (async-ordering test); shutdown flush works.

### Story 29.2: Audit Docs + Smokes

**Acceptance Criteria**:
- **AC 29.2.1** — Docs rollup: README env vars + a "Compliance & Auditability" section (marketing surface — written well), client-config guides, CHANGELOG; documents that logging is config (not governance-bypassable) and the params-off-by-default posture.
- **AC 29.2.2** — Live smoke (Rules #22/#26 shape): built dist with `IRIS_AUDIT_LOG` set; real session covering an ok read, a failing call, and a governance-denied write; three entries' fidelity verified; grep for the test password — zero hits; rotation verified with a tiny `IRIS_AUDIT_LOG_MAX_MB`.
- **AC 29.2.3** — Spec §7 ACs 1–8 pass; conventions §6 complete.

### Story 29.3: Deferred-Work Ledger Burn-Down (added 2026-07-12 — Rule #37 mandatory)

**Context**: Rule #37's ≥3-consecutive-re-deferral threshold trips at Epic 29. The Epic-26-own LOW batch (CR 26.1-1..6, 26.2-1, 26.4-1..3) was re-deferred by Epic 27 and Epic 28 (2 consecutive); a re-defer at Epic 29 would be the 3rd. Binding directive: Epic 28 retro §6 / Action Item #2. This story drives EVERY carried deferred-work item to TERMINAL disposition — re-deferral is NOT an allowed outcome. Placed last (Project Lead decision, 2026-07-12; mirrors the Story 22.1 and Story 26.4 burn-down precedent).

**Scope of carried items** (~40, all LOW except 2 MED; all graceful-today, none shipping defects):
- Epic-26-own (10 LOW): CR 26.1-1..6, 26.2-1, 26.4-1..3
- Epic-27-own (18 LOW): CR 27.0-1/-2/-4/-5/-6, 27.1-4/-5/-7/-8/-9/-10/-11/-12, 27.3-1/-2/-3/-4, 27.4-1
- Epic-28-own (12; 2 MED): CR 28.0-1/-2, 28.1-1(MED)/-2/-3/-4, 28.2-1(MED)/-2/-3/-4, 28.3-1/-2

**Acceptance Criteria**:
- **AC 29.3.1** — Every carried item receives a TERMINAL disposition of exactly one of: **resolved** (code fix applied), **closed-with-evidence** (verified no-repro / already-fixed, with the evidence cited), or **closed-by-decision** (by-design / accepted-limitation / superseded, with rationale). Re-deferral is prohibited. A disposition table (Item | Source | Disposition | Rationale/Evidence) is appended to `deferred-work.md`.
- **AC 29.3.2** — Any item dispositioned **resolved** via a code fix meets Rule #48's higher bar: proven LIVE on the real surface OR mutation-verified (revert → red → restore); a green suite alone is NOT evidence. Each resolved fix carries a regression test pinned from live/real behavior.
- **AC 29.3.3** — Rule #50 / #49 lenses applied where a dispositioned item touches comparison/diff/key logic (the Epic-27 env-diff/env-promote items). Additive back-compat preserved (Rule #19): no change to any existing tool's default-enabled output; frozen governance baseline `1e62c5ad5bf7` untouched; `BOOTSTRAP_VERSION` unchanged unless a resolved fix legitimately touches a bootstrapped class (then dual-roster + idempotence per Rules #39/#24).
- **AC 29.3.4** — The disposition table is mirrored into the ledger (Rule #37) and the Epic 29 retro-review carry-forward is CLEARED (no carried Epic-26/27/28-own items remain open after this story).

## Epic 30: Tool Visibility Presets & Per-Tool Enable/Disable (added 2026-07-12)

**Goal**: Bring every server back inside the research-backed 5–15 tools-per-server window for the clients that need it — without removing anything. The suite has drifted past its own ceiling (dev 29 / admin 27 runtime tools vs. the "cliff at ~20" documented in the 2026-04-05 MCP best-practices research); weaker models (Haiku-class, local LLMs) pay in tool-selection accuracy and per-turn context tokens. This epic adds the missing ADVERTISE-TIME layer: config-driven per-tool visibility with named presets. A hidden tool is never registered — absent from `tools/list`, uncallable (standard MCP unknown-tool error), zero context cost — while call-time governance stays exactly as is.

**Binding spec**: [research/feature-specs/11-tool-visibility-presets.md](./research/feature-specs/11-tool-visibility-presets.md) + [00-conventions.md](./research/feature-specs/00-conventions.md). Preset rosters (spec §2.5) are stakeholder-APPROVED 2026-07-12 — implement as written.

**Scope**: Pure TS — visibility engine in `@iris-mcp/shared` + `presets.ts` rosters in all 5 server packages; no new tools, no governance keys, no governance-engine change, no ObjectScript/bootstrap. Env family: `IRIS_TOOLS_PRESET` (`full` default | `core` | `developer`), `IRIS_TOOLS_DISABLE` / `IRIS_TOOLS_ENABLE` (comma lists, trailing-`*` wildcards). Resolution `ENABLE > DISABLE > preset > default-visible`; the filter runs at the `McpServerBase` constructor registration loop so hidden tools never reach the SDK registry. `iris_server_profiles` is RESERVED always-visible and gains a `toolVisibility` block (preset + visible/hidden COUNTS, never hidden names); the effective-governance report and `iris-governance://` resource omit hidden tools' keys. Rosters are explicit per-preset `include`/`exclude` dispositions with registration-time `assertPresetCoverage` (Rule #28 analog — a tool without a disposition throws at construction) + a `TOOL_PAIRS` co-visibility guard (`iris_env_diff`/`iris_env_promote`). `core` lands every server at ≤13 runtime tools (12/12/9/9/7 package tools on dev/admin/interop/ops/data); `developer` hides security/enterprise administration (28/10/22/9/7). Unset env ⇒ byte-for-byte today's `tools/list` (Rule #19 mechanical snapshot, all 5 servers).

**Functional Requirements (new)**: FR138.

**Stories**:
- 30.0 Visibility engine + env parsing + constructor filter + back-compat proof (spec §3 story 1)
- 30.1 Preset rosters × 5 packages + coverage/pairs guards (spec §3 story 2)
- 30.2 `toolVisibility` surfacing + governance-report consistency + payload measurement (spec §3 story 3)
- 30.3 Docs + live smokes (spec §3 story 4)

**Out of scope (v1)**: per-ACTION visibility (schema surgery — call-time governance owns per-action safety); runtime toggling (`RegisteredTool.enable/disable` + `listChanged`); per-profile visibility (impossible — one `tools/list` per server process); an `operator` preset (roster-only change later); tool consolidation (breaking — future major version); audit-log session-start preset record.

### Story 30.0: Visibility Engine (shared)

**Acceptance Criteria**:
- **AC 30.0.1** — Env parsing with the established fail-fast style: unknown `IRIS_TOOLS_PRESET` value fails startup naming the valid values; bare `*` rejected; unknown tool names in either list WARN without failing startup (the env block is shared across all 5 servers); the same literal name in both lists warns (ENABLE wins); a literal `iris_server_profiles` in `IRIS_TOOLS_DISABLE` fails startup, while wildcards silently skip it.
- **AC 30.0.2** — Resolution per spec §2.2 (`ENABLE > DISABLE > preset > default-visible`, trailing-`*` wildcards); filter applied at the constructor registration loop; a hidden tool is absent from `tools/list` AND calling it returns the SDK's standard unknown-tool error (no custom envelope, no governance error); `addTools()` applies the same filter; a startup log line reports preset + visible/hidden counts + any warnings.
- **AC 30.0.3** — `assertPresetCoverage` (sibling of `assertGovernanceClassification`): for every named preset, `include ∪ exclude` EQUALS the package tool-name set and `include ∩ exclude = ∅`; violation throws at construction naming tool + preset. `full` is reserved (= all tools, not definable in rosters).
- **AC 30.0.4** — Rule #19 back-compat capstone in the DEFAULT suite: with no visibility env vars, each of the 5 servers' registered tool-name set deep-equals its pre-feature snapshot.

### Story 30.1: Preset Rosters (all 5 packages)

**Acceptance Criteria**:
- **AC 30.1.1** — `packages/<pkg>/src/tools/presets.ts` × 5 match spec §2.5 EXACTLY (approved rosters: core 12/12/9/9/7, developer 28/10/22/9/7; data-mcp declares full-inclusion rosters explicitly with empty excludes); wired via `McpServerBaseOptions.toolPresets`.
- **AC 30.1.2** — Per-package coverage tests (the same set-equality as `assertPresetCoverage`, failing with the offending name) + a shared `TOOL_PAIRS` co-visibility test (`iris_env_diff`/`iris_env_promote` together-in or together-out of every preset).
- **AC 30.1.3** — Package `tools[]` arrays and every existing count assertion byte-for-byte unchanged (Rule #31 — no tool counts move anywhere); a test asserts every `core` server is ≤13 runtime tools (roster + the framework `iris_server_profiles`).

### Story 30.2: Surfacing + Payload Measurement

**Acceptance Criteria**:
- **AC 30.2.1** — `iris_server_profiles` output gains `toolVisibility: {preset, visibleTools, hiddenTools}` (preset name + counts only — hidden tool NAMES are deliberately not disclosed; invisible means invisible); present under every configuration including default `full`.
- **AC 30.2.2** — The effective-governance report AND the `iris-governance://{profile}` resource omit keys belonging to hidden tools (one assertion each); `IRIS_GOVERNANCE` keys naming hidden tools remain legal and inert.
- **AC 30.2.3** — New `scripts/measure-tools-payload.mjs` reports, per server × preset: tool count, `tools/list` JSON bytes, ~tokens (bytes/4 heuristic, no new dependency); the measured table is recorded in the README visibility section + story notes.

### Story 30.3: Visibility Docs + Live Smokes

**Acceptance Criteria**:
- **AC 30.3.1** — Docs rollup (Rule #30): root README env-var rows + a "Tool Visibility Presets" section (roster tables, the visibility-vs-governance layering rules, measurement table); `tool_support.md` note; all three `docs/client-config/*.md`; per-server READMEs; CHANGELOG. Prompt-pack sweep: any prompt referencing a tool hidden under `core`/`developer` is softened or the limitation is documented in README.
- **AC 30.3.2** — Live smokes on the built dist in a real Node process (Rules #22/#26): (a) default launch ⇒ `tools/list` identical to pre-feature; (b) `IRIS_TOOLS_PRESET=core` ⇒ list equals the core roster exactly AND a call to a hidden tool name returns the unknown-tool error; (c) `IRIS_TOOLS_DISABLE=iris_global_*` + `IRIS_TOOLS_ENABLE=iris_global_get` ⇒ family hidden, hole punched; (d) invalid preset value ⇒ startup crash naming valid values. Disposable smoke scripts deleted before staging.
- **AC 30.3.3** — Spec §4 ACs 1–11 pass; conventions §6 checklist complete.

## Epic 31: Server Manager Connection Integration (added 2026-07-25)

**Goal**: Let users source IRIS connections from the InterSystems Server Manager VS Code extension instead of embedding host/credentials in MCP client config — in BOTH runtime scenarios: standalone launches (plain-terminal Claude Code, Cursor, any stdio client) via a settings-file reader + credential chain, and in-VS-Code launches via an optional broker extension that resolves SecretStorage credentials at spawn time. Verified hard boundary that shapes the design: `intersystems.servers` definitions are plain JSONC in VS Code settings files (readable anywhere); Server-Manager-saved passwords live in VS Code SecretStorage and are cryptographically unreachable from outside VS Code (no supported extraction/CLI/IPC — never attempted).

**Binding spec**: [research/technical-iris-server-manager-mcp-connections-research-2026-07-25.md](./research/technical-iris-server-manager-mcp-connections-research-2026-07-25.md) (Feature 1: designs F1-D1…F1-D5).

**Scope**: New `packages/shared/src/server-manager-source.ts` (settings discovery across Code/Insiders/VSCodium/Cursor user+workspace scopes; `jsonc-parser` parsing; profile mapping); env family `IRIS_SERVER_MANAGER` (`off` default | `auto` | `required`), `IRIS_SM_SERVERS` (allow-list), `IRIS_SM_SETTINGS_PATHS` (escape hatch), `IRIS_CREDENTIAL_HELPER`; credential chain env → suite-owned OS keychain (`@napi-rs/keyring` as optionalDependency, service `iris-mcp`) → helper command → fail-with-named-remediation; merge into `loadProfileRegistry` AFTER env profiles (explicit env wins collisions, logged); `source: "env" | "server-manager"` provenance through the `iris_server_profiles` allow-list + audit `profileSource`; new `iris-mcp-credentials` CLI (`set`/`delete`/`list`/`test`); optional separate-deliverable VS Code broker extension `iris-mcp-launcher` (`McpServerDefinitionProvider`, gjServAI pattern, `extensionDependencies: ["intersystems-community.servermanager"]`). NO new MCP tools, NO governance keys, NO tool-count changes (Rule #31 silent); governance/audit join on profile NAME unchanged. `superServer` blocks ignored; `/default` marker skipped; legacy inline `password` honored with deprecation log.

**Functional Requirements (new)**: FR139.

**Stories**:
- 31.0 Settings discovery + JSONC parsing + profile mapping + back-compat proof
- 31.1 Credential chain: keychain + helper + fail-fast remediation
- 31.2 `iris-mcp-credentials` CLI
- 31.3 Registry integration + provenance + live end-to-end capstone + docs
- 31.4 Broker extension MVP (`iris-mcp-launcher`, separate deliverable — may trail; nothing depends on it)

**Out of scope (v1)**: live credential-broker daemon (ssh-agent-style IPC — deferred unless the keychain chain proves insufficient); reading VS Code SecretStorage from outside VS Code (unsupported by design — permanently out); hot-reload on settings change (restart semantics, documented); Server Manager `superServer`/native-port connections; writing anything back into `intersystems.servers`.

### Story 31.0: Settings Discovery + Profile Mapping (shared)

**Acceptance Criteria**:
- **AC 31.0.1** — `discoverSettingsFiles(env, platform)` returns candidate files in documented precedence (workspace `.vscode/settings.json` from CWD or `IRIS_SM_WORKSPACE`, then user settings for Code, Code - Insiders, VSCodium, Cursor on win32/darwin/linux); `IRIS_SM_SETTINGS_PATHS` (path-delimited list) replaces discovery entirely; all paths derived from an injectable `env`/`platform` so every branch is unit-testable on any OS.
- **AC 31.0.2** — `parseIntersystemsServers` uses `jsonc-parser`: comments and trailing commas parse; malformed JSONC in one file logs a warning and skips that FILE (never crashes startup in `auto`); `/default` and any `/`-prefixed keys skipped; `webServer.{scheme,host,port,pathPrefix}` + `username` map to the existing `ProfileOverride` shape with the same field validation as `IRIS_PROFILES` (via `mergeProfile`); `superServer` ignored; inline legacy `password` accepted with a deprecation warning naming the credentials CLI.
- **AC 31.0.3** — `IRIS_SERVER_MANAGER` parsing fail-fast on unknown values naming the valid set; `off`/unset ⇒ the new module is never invoked; `required` ⇒ startup fails with an actionable error if zero definitions are **found** (counted before both the `IRIS_SM_SERVERS` filter and credential-completeness exclusion), and — with a distinct error naming `IRIS_SM_SERVERS` — if definitions were found but the allow-list matched none of them; `IRIS_SM_SERVERS` comma allow-list filters imported names (an unknown name WARNs, and fails only in `required` via that second error, never in `auto`). *(Amended during Story 31.0 code review, 2026-07-25: original wording read "if zero definitions **resolve**". Per binding spec F1-D1 — "`required` (fail-fast if zero definitions found)" — credential-completeness escalation is explicitly F1-D2's and lands with **AC 31.1.1** ("`required` mode escalates exhaustion to startup failure"). "Found" is the correct 31.0 semantics; "resolve" would have silently pulled 31.1's credential chain into 31.0. The allow-list clause was added because the two original clauses contradicted each other under `required`.)* *(Amended again 2026-07-25 in Story 31.3, per deferred item 31-1-1: a THIRD `required` check was added — if definitions were found and survived the allow-list, but every single one was rejected by `mergeProfile`'s field validation or the "must declare its own `username`" guard (`resolveServerManagerProfiles` therefore returns an empty array), startup fails naming the count considered and pointing at the per-entry warnings already logged. Pre-31.3, an all-rejected settings file silently started the server with only the `default` profile under `required` — reproduced live with a sole `"port": "not-a-port"` definition.)* *(Amended again 2026-07-26 in Story 32.3, per deferred item 31-3-1 and the 31-3-1/31-4-4 paired decision: a FOURTH `required` failure condition was added — if at least one definition was produced but EVERY one was then discarded by a NAME COLLISION with an env/`IRIS_PROFILES`/reserved-`default` profile in `loadProfileRegistry`'s post-merge filter, startup fails naming the colliding names and the remedy (rename the colliding definition or the conflicting `IRIS_PROFILES` entry), rather than silently starting with only env profiles. The uniform policy recorded with 31-4-4: a collision is never silent on either side of the process boundary — `auto` keeps the single aggregate warning; `required` treats an all-collided source as "no Server-Manager profile reached the registry". Two related Story 32.3 clarifications that do NOT change this AC's check count: parser-level drops (a structurally unusable entry, e.g. no `webServer.host`) now COUNT toward "found"/"considered" so check 3 — not the misleading check 1 — fires for them (31-3-2), and check 3's message notes that a name rejected on first sighting is not reconsidered in lower-precedence files (31-3-3, first-file-wins).)*
- **AC 31.0.4** — Rule #19 mechanical back-compat proof in the default suite: with `IRIS_SERVER_MANAGER` unset, **no Server-Manager data enters the registry** — `loadProfileRegistry` returns exactly the same profile SET as `buildProfileRegistry` (no imported name appears), and every profile's connection fields deep-equal their pre-feature values across the existing profile test matrix (fixtures include a populated `.vscode/settings.json` on disk to prove it is NOT read when off). *(Amended 2026-07-25 in Story 31.3's code review, per Rule 5/#42: the original wording read "`loadProfileRegistry` output deep-equals its pre-feature output", which **AC 31.3.1 contradicted** the moment it mandated `source: "env"` on env profiles — the output object is deliberately, reviewably ONE attribution field wider than pre-feature. The two ACs cannot both be literally true, and Story 31.3 amended 31.0.3/31.1.1 but left this one stale while materially changing what its gate proves. Re-worded to pin the property that actually matters and that the tests actually assert: the switch being off means Server Manager contributes NOTHING, and no CONNECTION field drifted. The comparison is implemented as a `toEqual` against `loadConfig`/`buildProfileRegistry` output with `name`/`source` — and ONLY those two attribution keys — destructured off, with `source === "env"` asserted explicitly immediately before the strip; any additional field, or any drift in `host`/`port`/`password`/`namespace`/`https`/`baseUrl`/`timeout`, still fails. Mutation-verified at that review: seeding an extra `sourceFile` on the default profile ⇒ 5 red; drifting host/port/password/namespace ⇒ 4 red; flipping the unset-mode default from `off` to `auto` ⇒ 8 red, including both on-disk-fixture proofs. Adding an attribution field is NOT a licence to widen the strip further — a future field requires its own reviewed amendment here.)*
- **AC 31.0.5** — Dev Notes document the story-31.1 seam (Rule #52): this story ships profiles WITHOUT passwords marked `credentialStatus: "unresolved"`; 31.1 owns resolution. Unresolved profiles are excluded from the registry at this stage with a single startup log line.

### Story 31.1: Credential Chain (shared)

**Acceptance Criteria**:
- **AC 31.1.1** — Ordered chain per Server-Manager-sourced profile lacking a password: (1) `IRIS_PROFILES.<name>.password` / `IRIS_PASSWORD` for the default-mapped name; (2) OS keychain service `iris-mcp`, account `<serverName>` via `@napi-rs/keyring` declared as **optionalDependency** — when the native module fails to load, the chain SKIPS this link with a debug log (never a crash; verified by a test that mocks the import failure); (3) `IRIS_CREDENTIAL_HELPER` executed with the server name appended as its FINAL argv entry (`argv[1]` for a single-token command; a multi-token command such as `op read op://vault/item <name>` places it later — see the README) — trimmed stdout is the password, non-zero exit skips the link, stderr passed through to logs (scrubbed against any candidate secret), 10s timeout; (4) exhausted ⇒ profile excluded with a log naming ALL remediations verbatim (`iris-mcp-credentials set <name>`, `IRIS_CREDENTIAL_HELPER`, `IRIS_PROFILES`); `required` mode escalates exhaustion to startup failure. *(Amended 2026-07-25 in Story 31.3's docs rollup, per deferred item 31-1-4: the original "as argv[1]" wording was literally accurate only for a single-token `IRIS_CREDENTIAL_HELPER` command — the shipped implementation always appends the server name as the command's FINAL argv entry, which is the AC's actual intent (never shell-interpolated, so no injection risk from a server name containing shell metacharacters) and a safe superset of the literal wording. No behavior changed; docs-only correction, matching the AC 31.0.3 amendment precedent above.)*
- **AC 31.1.2** — Unit tests drive the full chain with injected fake keychain + fake helper (order, first-hit-wins, skip-on-error per link); no test touches a real keychain.
- **AC 31.1.3** — Live smoke (Windows, this machine): password stored in Windows Credential Manager under `iris-mcp/<name>` resolves through the real `@napi-rs/keyring` path; secret never appears in logs or errors (assert on captured output).
- **AC 31.1.4** — Passwords resolved via any link are held in memory only, flow through the existing `IrisHttpClient` construction unchanged, and never appear in `iris_server_profiles` output (existing allow-list test extended to the new fields).

### Story 31.2: `iris-mcp-credentials` CLI

**Acceptance Criteria**:
- **AC 31.2.1** — New bin (in `@iris-mcp/shared` or sibling package per lead call at implementation): `set <serverName>` (hidden interactive prompt — never an argv password; `--stdin` for scripted use), `delete <serverName>`, `list` (names only, never secrets), `test <serverName>` (runs the full 31.1 chain, reports which link resolved, optional `--connect` performs an Atelier HEAD against the mapped profile; output never contains the password). *(Amended 2026-07-25 at the Story 31.2 code review, Rule 5/#42, on a verified-live API constraint: `list`'s "names only, never secrets" is an **output** property. `@napi-rs/keyring@1.3.0`'s only service-scoped enumeration entry point is `findCredentials(service)`, which returns `{account, password}` pairs — there is no account-only call — so the passwords under the service necessarily transit process memory during enumeration. The requirement is therefore that no password is ever printed, logged, serialized, or retained: the CLI extracts `.account` and discards the rest at the first opportunity. Enumeration itself is verified against the Windows Credential Manager; other back-ends may differ, and that caveat is documented at the point of use.)*
- **AC 31.2.2** — Exit codes: 0 success, 1 not-found/unresolved, 2 usage error; errors name remediations; `--json` flag for machine-readable output on `list`/`test`. *(Clarified 2026-07-25 at the Story 31.2 code review: code `1` also covers "the OS keychain is unavailable" and code `2` also covers input errors that are not argv-shaped — an invalid server name, an empty password, an aborted prompt — since the AC fixes exactly three codes. `--json`'s contract is likewise settled: an operational outcome (exit 0 or 1) always emits exactly one JSON object on stdout carrying the remediation in an `error` field on failure, while usage errors (exit 2) stay plain text on stderr because the flags themselves were not understood.)*
- **AC 31.2.3** — Rule #22 dist smoke: fresh Node process runs the built bin end-to-end (`set` via `--stdin` → `test` → `delete`) against the real OS keychain; disposable smoke script deleted before staging.
- **AC 31.2.4** — Docs: README section + `docs/client-config/*.md` gain the two-command standalone recipe (`iris-mcp-credentials set` + `IRIS_SERVER_MANAGER=auto` in the client env block).

### Story 31.3: Registry Integration + Provenance + Capstone

**Acceptance Criteria**:
- **AC 31.3.1** — `loadProfileRegistry(env)` merges resolved Server-Manager profiles after `default` + `IRIS_PROFILES` (collision ⇒ env wins, single log notice naming both sources); merged profiles get `source: "server-manager"`, env profiles `source: "env"`; `ProfileClientRegistry`/session isolation and governance cascade behave identically for both sources (one test each, keyed on a Server-Manager-sourced profile name).
- **AC 31.3.2** — `iris_server_profiles` roster entries gain `source` via the explicit allow-list (doc-comment rule against spread preserved); audit entries gain optional `profileSource`; redaction sweep test re-run over the extended shapes.
- **AC 31.3.3** — Rule #21 genuine live capstone in the default suite where feasible, else a scripted smoke recorded in story notes: define a server in a real workspace `.vscode/settings.json` → store its password via the 31.2 CLI → launch built `iris-dev-mcp` with `IRIS_SERVER_MANAGER=auto` and NO `IRIS_PASSWORD`/`IRIS_PROFILES` password → MCP call `iris_server_info` (default profile from env still required per existing contract; the SM profile addressed via `server` param) succeeds against live IRIS; re-run with `IRIS_SERVER_MANAGER` unset ⇒ SM profile absent (proves the switch).
- **AC 31.3.4** — Rule #34 second-environment discipline: capstone variant proves workspace-scope definitions override user-scope for the same server name, and the Cursor settings path is exercised via `IRIS_SM_SETTINGS_PATHS` (or a real Cursor install if present); Rule #30 docs rollup: env-var rows (`IRIS_SERVER_MANAGER`, `IRIS_SM_SERVERS`, `IRIS_SM_SETTINGS_PATHS`, `IRIS_CREDENTIAL_HELPER`) with default states in root + per-server READMEs and `tool_support.md` note; CHANGELOG.
- **AC 31.3.5** — SecretStorage boundary documented plainly in README ("Server Manager passwords are NOT readable outside VS Code; here are the three ways to complete credentials"), so support questions have a canonical answer.

### Story 31.4: Broker Extension MVP (`iris-mcp-launcher`)

**Acceptance Criteria**:
- **AC 31.4.1** — New VS Code extension (separate repo/package; not in the npm workspace): `extensionDependencies: ["intersystems-community.servermanager"]`; registers a `McpServerDefinitionProvider`; enumerates `api.getServerNames()`; extension settings select which Server Manager servers and which of the 5 suite servers (+ `@iris-mcp/all`) to expose.
- **AC 31.4.2** — `resolveMcpServerDefinition` resolves credentials per the verified pattern: `getServerSpec(name)` → if no password, `getAccount(spec)` + `vscode.authentication.getSession(AUTHENTICATION_PROVIDER, [name, username], {silent:true, account})` → fallback `{createIfNone:true, account}`; password = `session.accessToken`; user cancellation ⇒ definition unresolved with a clear message (no error toast storm); spawns `npx -y @iris-mcp/<pkg>` with synthesized `IRIS_*` env (single-profile) or `IRIS_PROFILES` (multi), plus pass-through governance/audit/visibility env from extension settings.
- **AC 31.4.3** — Credentials exist only in the spawned process env — never written to settings, globalState, or logs (code-review assertion + no-write test where feasible); README documents the client-coverage boundary (Copilot-family consumes VS Code-registered MCP servers; Claude Code does not — verified against current Claude Code docs at implementation time, Rule #16 spirit).
- **AC 31.4.4** — Manual smoke recorded in story notes: Copilot chat lists an iris-dev-mcp tool set via the extension with zero manual config on a machine with Server Manager profiles; cancel-the-prompt path verified; Marketplace/Open Exchange publish checklist drafted (publish itself may be a follow-on decision).

### Story 31.5: Launcher Server-Selection UI (`iris-mcp-launcher`)

**Added 2026-07-26** (post-epic, re-opening Epic 31 per Rule SC-5). Raised by the Project Lead during AC 31.4.4 smoke preparation: the Story-31.4 MVP ships a headless broker with **no commands, no views, and no status surface at all**, so a fresh install does nothing until the user hand-edits `irisMcpLauncher.servers` (default `[]`) — with no way to see which Server Manager servers are even available, no validation of a mistyped name beyond a warning buried in an output channel, and no indication the extension is alive. Neither Story 32.2 (governance UI) nor Story 33.3 (MCP Clients view) covers this surface, so it is genuinely unplanned rather than deferred.

**Why a command and not a settings dropdown**: `contributes.configuration` schemas are static JSON in `package.json` — there is no API to populate a settings enum from servers discovered at runtime. A QuickPick command is the supported pattern for a dynamic roster.

**Scope**: Extension-only, additive. New `contributes.commands` entry + a status bar item + the activation strategy needed to make the status bar visible. NO change to the provider/credential path shipped by 31.4, NO new MCP tools, NO governance keys, NO tool-count change (Rule #31), NO `packages/**` change of any kind.

**Acceptance Criteria**:
- **AC 31.5.1** — New command `IRIS MCP Launcher: Select Servers…` (id `irisMcpLauncher.selectServers`) appears in the Command Palette. It enumerates Server Manager servers through the SAME API path the provider already uses (`getServerNames(scope?, sorted?)`, honoring the `scope` threading fixed in 31.4 review), and presents a **multi-select QuickPick** pre-checked from the current `irisMcpLauncher.servers`, each item showing the server's description/host as `detail` so a user can tell two similarly-named servers apart. Confirming writes the selection back to `irisMcpLauncher.servers`; **cancelling leaves configuration byte-unchanged** (mechanically asserted, not asserted by eye).
- **AC 31.5.2** — *(AMENDED 2026-07-26 at Story 31.5 code review — see the amendment note below.)* The write targets the configuration scope the setting is ALREADY defined in (`inspect()`-driven: workspace → global), falling back to Global when it is defined nowhere. The write scope must match the scope the provider actually READS from, so a selection can never be saved somewhere `readSettings()` will not see it. The chosen scope is named in the post-write confirmation so the user knows which file changed.

  > **Amendment note (original wording → amended, with rationale).** Original: *"(`inspect()`-driven: workspace-folder → workspace → global) … A multi-root workspace must not silently write a folder-scoped value into user settings or vice versa."* The workspace-folder tier is **not implementable as worded** and was removed rather than worked around in code (skill Rule 5). `irisMcpLauncher.servers` declares no `"scope"` in `contributes.configuration`, so it takes VS Code's default **`window`** scope, which folder settings cannot carry; and both the write adapter and the pre-existing READ path (`readSettings`) obtain an **unscoped** `WorkspaceConfiguration`. The installed `@types/vscode@1.125.0` declaration (`index.d.ts:6943-6948`) lists among `WorkspaceConfiguration.update`'s documented throws both *"window configuration to workspace folder"* and *"configuration to workspace folder when `WorkspaceConfiguration` is not scoped to a resource"* — so a WorkspaceFolder-target write is documented to reject, and an unscoped `inspect()` of a window-scoped setting can never populate `workspaceFolderValue`. The tier was therefore a branch the real API can never reach, "proven correct" only by test fakes returning an impossible shape. Making it real would require declaring the setting `resource`-scoped AND threading a resource through the read path too — a larger change that would let a folder-scoped value be written but never read, breaking Integration AC 31.5.8's own premise. The amended AC keeps the underlying intent (never silently write to a file the user did not mean, always name the file) with the tiers the API can actually deliver. Multi-root behavior is unchanged and correct: in a single-folder window VS Code reports `.vscode/settings.json` as `workspaceValue`; in a multi-root window a folder-level `irisMcpLauncher.servers` is inert (window scope) and is neither read nor written by this extension.
- **AC 31.5.3** — A status bar item reports live state — `$(server) IRIS MCP: <n>` when servers are selected, and a discoverable zero-state (e.g. `$(server) IRIS MCP: none`) when the roster is empty — with a tooltip naming the selected servers and packages, and a click action running `irisMcpLauncher.selectServers`. It updates on `onDidChangeConfiguration` without requiring a reload. The zero-state is the load-bearing case: it is the only signal a fresh install gives that the extension is installed and waiting for input.
- **AC 31.5.4** — **Activation strategy is decided and justified in Dev Notes.** The 31.4 MVP ships `activationEvents: []` and is activated implicitly by `contributes.mcpServerDefinitionProviders`, i.e. only when VS Code's MCP subsystem first asks for definitions — under which a status bar item would not appear at startup, defeating AC 31.5.3. Adopt an explicit activation event (`onStartupFinished` is the expected answer) and state the cost accepted (the extension activates for every window). Verify empirically that the status bar item is present after a plain window reload with MCP never exercised.
- **AC 31.5.5** — Failure containment matches the bar set by the 31.4 review: a Server Manager API that throws, is missing, or returns nothing degrades to **exactly one** actionable warning (never a toast storm, never an unhandled rejection out of a command handler), the command still opens with an empty-state message rather than failing silently, and no third-party error text is forwarded to a user surface. **No credential, token, or password may appear in any QuickPick item, tooltip, status bar text, log line, or warning** — extend the existing `containment.test.ts` source-grep (already disk-enumerated, not hand-rostered) to cover the new files.
- **AC 31.5.6** — Writing the setting does not retroactively change already-registered MCP definitions; the confirmation therefore states plainly that a reload (or MCP server restart) is required for changes to take effect, matching how `31.4` provides definitions at registration time. Do NOT silently trigger a reload.
- **AC 31.5.7** — **Back-compat (Rule #19).** With the new command never invoked, behavior is byte-identical to Story 31.4: same definitions, same env synthesis, same credential path. Proven mechanically — an assertion that fails on drift, not a prose claim — and the existing 107-test suite must stay green with no expected-value edits beyond genuinely new surface.

**Integration ACs**:
- **Integration AC 31.5.8** — The value this story WRITES must be exactly what the 31.4 provider READS. Drive the real `readSettings` → `planDefinitions` path against a configuration written by the command's own write helper (not a hand-built literal), asserting the resulting plan matches the selection — including the coercion edge cases `readSettings` already guards (duplicates, non-string members, whitespace). A rename or shape change on either side must fail this test.

**Prereqs**: Story 31.4 (the extension exists). No dependency on Epic 32 or 33.

### Story 31.6: Local Package Path Option (`iris-mcp-launcher`)

**Added 2026-07-26** (post-retro, Epic 31 already re-opened per Rule SC-5 for Story 31.5). Raised by the Project Lead after the Story 31.5 smoke established that **none of the `@iris-mcp/*` packages are published to npm** (`npm view` returns nothing for all five). The extension spawns `npx -y @iris-mcp/<pkg>`, so **every definition it registers currently fails to start on every machine** — the extension is unusable end-to-end until either the packages publish or it can be pointed at a local build. This story delivers the latter, which is also the ordinary development workflow (the Project Lead's own Claude Code config already runs the servers as `node <repo>/packages/iris-<pkg>-mcp/dist/index.js`).

**Scope**: Extension-only, additive. One new setting, an explicit package-key→directory map, fail-closed validation, and the removal of a package key that can never work. NO change to credential resolution, env synthesis, or the QuickPick/status bar shipped by 31.4/31.5. No `packages/**` change, no new MCP tool, no governance key, no tool-count change (Rule #31).

**Acceptance Criteria**:

- **AC 31.6.1** — New setting `irisMcpLauncher.developmentRepoPath` (string, default `""`). Empty ⇒ spawn is **byte-identical to today** (`npx -y @iris-mcp/<pkg>`). Non-empty ⇒ each definition spawns `node <repoPath>/packages/<dir>/dist/index.js` instead. The setting is read through `readSettings()` like every other key (so `packaging.test.ts`'s mechanical `contributes.configuration` ↔ `readSettings()` key-parity test keeps passing) and coerced with the same hostile-input discipline (non-string ⇒ fallback, whitespace trimmed). *(Amended 2026-07-26 in Story 32.3, per deferred item 31-6-3 and skill Rule 5: the interpreter is an implementation detail, not pinned to a bare `node` resolved from the extension host's PATH. The shipped implementation spawns `process.execPath` with `ELECTRON_RUN_AS_NODE=1` — the standard extension-host pattern, which removes the PATH dependency entirely (a user whose `node` exists only in an interactive-shell shim, or VS Code launched from a shortcut with a stale PATH, previously passed every validation and then died at spawn with an opaque ENOENT, bypassing this story's fail-closed design). The AC's intent — a local build is spawned directly, bypassing `npx` — is unchanged; only the "which interpreter" wording was amended.)*
- **AC 31.6.2** — The package-key→directory mapping is an **explicit map, never a derived transformation**. Five packages follow `iris-<key>-mcp`, but the meta-package directory is `iris-mcp-all` — any rule-based derivation silently produces a wrong path. A test cross-checks every entry against the REAL `packages/` directory listing on disk (Rule #51: derive from disk, never a hand-maintained roster asserted against itself).
- **AC 31.6.3** — **Fail closed on a bad path.** If `developmentRepoPath` does not exist, is not a directory, or the derived `dist/index.js` for a selected package is missing, that package registers **no definition** and the user gets **exactly one** actionable warning naming the offending path AND the setting that produced it. Never spawn a guessed or partially-resolved path; never forward a raw `fs` error string to a user surface. A missing build for ONE package must not suppress the others.
- **AC 31.6.4** — **Security posture stated, not implied.** This setting makes the extension execute an arbitrary local file path. It defaults to empty (opt-in), and the README documents it as a development-only setting whose path the user is trusting, in the same section as the client-coverage boundary. No credential handling changes.
- **AC 31.6.5** — **Remove the `all` package key.** `@iris-mcp/all` declares no `main`, no `bin`, no `files` and ships no `dist` — its own README states it "contains no source code of its own... simply declares all five IRIS MCP servers as dependencies". `npx -y @iris-mcp/all` therefore has no executable to run and can never start an MCP server, and local mode has no entry point to target. This is a latent Story 31.4 defect masked only by non-publication. Remove `all` from `contributes.configuration`'s `packages` enum and from `PACKAGE_NPM_NAME`/`SuitePackageKey`. A user whose settings already list `all` gets **one** warning naming the removal and the five individual keys, and the remaining selected packages still register (never drop the whole plan over one stale key). `DEFAULT_PACKAGES` already excludes `all`, so the default path is unchanged.
- **AC 31.6.6** — **Back-compat (Rule #19).** With `developmentRepoPath` unset, every registered definition's `command`, `args` and synthesized `env` are byte-identical to Story 31.5's output. Proven mechanically — an assertion that fails on drift, not a prose claim — including a whole-object comparison rather than a spot-check of selected keys (the 31.5 review's lesson: a 5-key spot-check hid a wrong `IRIS_HTTPS` encoding).
- **AC 31.6.7** — The status bar tooltip surfaces when development mode is active (so a user cannot forget the extension is running local builds rather than published packages), without changing the zero-state or count semantics AC 31.5.3 pinned.

**Integration ACs**:

- **Integration AC 31.6.8** — **A local-path definition must actually start.** Drive the REAL planned `command`/`args` (from `planDefinitions` with `developmentRepoPath` set to this repo) plus the REAL synthesized env into a genuine child process, complete an MCP `initialize` handshake over stdio with the real SDK `Client`, call `tools/list`, and call one tool that reaches live IRIS. Not mocked: this is the first real-runtime evidence in the extension's suite and directly narrows deferred item `31-5-1` (skill Rule 3 gap — `src/extension.ts` is imported by zero tests and there is no Extension-Host tier). Skip (with a recorded reason), never fail, when the monorepo `dist/` is unbuilt or IRIS is unreachable, so the suite stays green on a pristine checkout.

**Prereqs**: Stories 31.4, 31.5. No dependency on Epic 32 or 33. Does NOT depend on npm publication — this story is what makes the extension usable before it.

## Epic 32: Governance File & Editors (added 2026-07-25)

**Goal**: Make one governance policy portable across every MCP client. Client config formats are heterogeneous (JSON/JSONC/TOML, divergent env-expansion syntaxes) — a static file path is the only fully agent-agnostic contract, so governance gains a file substrate (`IRIS_GOVERNANCE_FILE`) that every client can pass as a plain env string, plus a CLI editor now and an extension UI later. Enforcement NEVER moves: the servers keep sole authority at the existing `dispatchToolCall` gate; the file is a config source, the editors are management surfaces.

**Binding spec**: [research/technical-iris-server-manager-mcp-connections-research-2026-07-25.md](./research/technical-iris-server-manager-mcp-connections-research-2026-07-25.md) (Feature 2: designs F2-D1…F2-D3).

**Scope**: Shared-package loader for `IRIS_GOVERNANCE_FILE` (same `parseGovernanceConfig` validation, fail-fast naming file+var; per-key cascade explicit `IRIS_GOVERNANCE` env > file > `IRIS_GOVERNANCE_PRESET` seed > defaults; `configSource` attribution in the effective-policy report); new `iris-mcp-governance` CLI (`validate`/`get`/`set`/`unset`/`preset`/`effective`/`diff`, single-sourced with the shared engine per Rule #45 spirit); extension governance UI view (scaffolds `iris-mcp-launcher` if Epic 31.4 has not shipped — Feature independence preserved). NO new tools, NO governance keys, NO enforcement changes. No hot-reload in v1 (restart semantics uniform with env config, documented).

**Functional Requirements (new)**: FR140.

**Stories**:
- 32.3 Deferred-work ledger burn-down (added 2026-07-26 at the Epic 32 retro-review gate — **executes FIRST**, before all feature work, per the binding Epic 31 phase-1 retro action #1 / phase-2 retro action #1 and Rule #37: the Epic-30-own batch reaches its 3rd consecutive re-deferral at this gate)
- 32.0 `IRIS_GOVERNANCE_FILE` loader + cascade + attribution + back-compat proof
- 32.1 `iris-mcp-governance` CLI
- 32.2 Extension governance UI
- 32.4 Late review-layer findings cleanup (added 2026-07-27 — terminal handling for the 22 Epic-32-own items triaged from review layers that returned AFTER their stories' reviews had closed: 32-3-R1…R15, 32-1-R1…R7, 32-2-R1; **executes LAST**, after 32.2)

**Out of scope (v1)**: file watch/hot-reload; per-agent governance divergence tooling (the point is convergence); any governance channel not readable by the servers themselves; moving enforcement out of `dispatchToolCall`.

### Story 32.0: `IRIS_GOVERNANCE_FILE` Loader (shared)

**Acceptance Criteria**:
- **AC 32.0.1** — Unset var ⇒ mechanically-proven no-op (Rule #19: existing governance test matrix re-run deep-equal under unset-file config). **Scope of that deep-equal (clarified 2026-07-26): it compares the effective POLICY RESOLUTION — the per-key enabled/disabled map and the denial attribution — NOT the serialized report object.** AC 32.0.3's `configSource` is an ADDITIVE report field emitted unconditionally (with no file set it reports `env`/`preset`/`default`), so a literal deep-equal over the raw report would fail by design; assert over resolved policy instead. Set but missing/unreadable/malformed file ⇒ startup fail-fast naming path, var, and parse error (never silently permissive); valid file parsed by the SAME `parseGovernanceConfig` validation (reserved-key rejection included).
- **AC 32.0.2** — Per-key cascade with **ALL env layers above ALL file layers** — ordering fixed 2026-07-26 by Project Lead decision on back-compat grounds: no pre-existing `IRIS_GOVERNANCE` setting may be overridden by a governance file introduced later.
  ```
  profile.env ?? global.env ?? profile.file ?? global.file ?? presetSeed ?? defaultSeed
  ```
  Note the existing cascade ([packages/shared/src/governance.ts:655](../../packages/shared/src/governance.ts#L655)) already has TWO explicit layers (profile, then global) — not one. The file adds two more layers strictly BELOW both env layers; it does **not** interleave per scope (i.e. NOT `profile.env ?? profile.file ?? global.env ?? …`). Implemented so explicit `false` at any layer is honored (nullish-coalescing discipline, matching the existing cascade); matrix test covers env×file×preset combinations including env-true/file-false, env-absent/file-false, and the **ordering discriminator**: `global.env=false` + `profile.file=true` ⇒ effective **false** (global env wins; the rejected interleaved ordering would wrongly yield `true`, so this case is the mechanical proof that ordering A shipped).
- **AC 32.0.3** — `iris_server_profiles` governance view and `iris-governance://` resource report `configSource` per effective key (`env` | `file` | `preset` | `default`); hidden-tool key omission (Epic 30) unchanged.
- **AC 32.0.4** — Docs rows (Rule #43 minimal-docs-with-story): `IRIS_GOVERNANCE_FILE` env row + one-line capability + default state in root README and per-server READMEs.

### Story 32.1: `iris-mcp-governance` CLI

**Acceptance Criteria**:
- **AC 32.1.1** — Commands over a governance file: `validate` (exit 1 on invalid, printing the same error text the servers would); `get <key>` / `set <key> true|false` / `unset <key>` with `--profile <name>` for the profiles layer; `preset read-only|full` (writes nothing to the file — prints guidance that preset is env-level — OR takes `--file-default` per implementation decision recorded in Dev Notes); `effective [--profile]` rendering the same cascade the servers compute by importing the shared functions (single-sourced — no reimplementation); `diff` (file vs defaults).
- **AC 32.1.2** — Writes are atomic (temp file + rename), preserve key ordering where feasible, and `validate` runs automatically post-write with rollback on failure; `--json` output mode on read commands.
- **AC 32.1.3** — Rule #22 dist smoke in a fresh Node process: create file → `set` a write-tool key false → `effective` shows it disabled with `configSource: "file"` → launch a built server with `IRIS_GOVERNANCE_FILE` pointing at it → `iris_server_profiles` reports the same effective policy (live cross-check).
- **AC 32.1.4** — Docs: CLI reference section + recipes showing the same file path wired into Claude Code (`.mcp.json`), Cursor, and Codex (`config.toml` env table) config snippets.

### Story 32.2: Extension Governance UI

**Acceptance Criteria**:
- **AC 32.2.1** — Governance view in `iris-mcp-launcher` (scaffolding the extension with only this view if 31.4 hasn't shipped): tree/webview over the governed key universe derived from the published packages' dist metadata (same derivation the `iris-mcp-all` cross-package tests use — never a hand-maintained list); per-tool/per-action toggles, preset display, per-profile tabs, inline validation errors.
- **AC 32.2.2** — All writes go through the same shared engine as the CLI (one code path); diff preview before save; the UI edits the governance FILE only — it never touches client configs or env.
- **AC 32.2.3** — Effective-policy preview pane renders the full cascade with `configSource` badges, matching `iris_server_profiles` output for a running server byte-for-byte in a recorded check.
  > **Amended 2026-07-27 (Story 32.2 code review, acceptance-auditor finding):** the recorded check is **key-for-key agreement (value + `configSource`) over every key the running server reports** — not literal byte-for-byte output equality: the CLI's `universe` render covers the FULL suite universe (202 keys today) while any one server's `iris_server_profiles` reports only its own registered subset (151 for `iris-dev-mcp`), and the two payloads are shaped differently. "Byte-for-byte" over the server's reported key universe is what the check proved (PASS, recorded in the story's Dev Agent Record). Original wording preserved above; the AC is satisfied by the subset-agreement recorded check.
- **AC 32.2.4** — Manual smoke recorded in story notes: toggle a write tool off in the UI → restart a server launched with `IRIS_GOVERNANCE_FILE` under a real agent → `iris_server_profiles` shows it disabled → calling it returns `GOVERNANCE_DISABLED` (the F2 success-metric round-trip).

### Story 32.3: Deferred-Work Ledger Burn-Down (added 2026-07-26, retro-review gate)

**Executes FIRST in Epic 32.** Mandate: Epic 31 phase-1 retro action #1 + phase-2 retro action #1 (binding), and Rule #37 — the Epic-30-own batch (30-0-1, 30-0-3, 30-0-4, 30-2-1) is at re-deferral count 2 entering this gate; a further carry is its 3rd consecutive. Precedent shape: Stories 22.1 / 26.4 / 29.3. Not a service-introducing story (cleanup/defect-disposition); no Integration AC required.

**Acceptance Criteria**:
- **AC 32.3.1** — TERMINAL disposition for EVERY carried-open item in `deferred-work.md` (44 items: the 4 Epic-30-own at count 2; Epic-31-own 31-0-5, 31-1-2/3/5, 31-2-1…6, 31-3-1…9, 31-4-1…8, 31-5-1…6, 31-6-1…6; plus pre-existing 31-7-1). Each lands in exactly one of **resolved / closed-with-evidence / closed-by-decision**. Re-deferral is NOT an allowed outcome for any carried item — only Epic-32's OWN new review findings may remain open (the AC-22.1.7/26.4.3 shape). Items already moot (e.g. 31-4-9, closed by the 2026-07-26 GUI smoke 6/6) are closed-with-evidence citing that record — verify, do not assume mootness for any other item.
- **AC 32.3.2** — Rule #48 bar on every "resolved" code fix: prove it LIVE on the real surface or MUTATION-verify (revert → red → restore). A green suite is not evidence — these items were deferred precisely because the suite was blind there.
- **AC 32.3.3** — Rule #16 probe-first: any item whose suggested resolution embeds an unverified API claim (e.g. 31-4-5's session-scope keying, 31-7-1's `X-CSRF-Token` expectation) is probed against the real system/docs before disposition; disposable probe artifacts are deleted before commit.
- **AC 32.3.4** — Paired questions decided ONCE, not patched per-side: `31-3-1` + `31-4-4` (reserved name `default`, one policy across both sides of the process boundary) and `31-3-3` + `31-1-2` (the precedence/rescue question) each get a single recorded decision applied uniformly.
- **AC 32.3.5** — The full disposition table is mirrored into `deferred-work.md` with per-item evidence references; every summary tally is derived MECHANICALLY (grep/awk over the disposition column) and cross-checked against any prose count before close (Rule #51 — Story 29.3's off-by-6 hand-count is the standing counterexample).
- **AC 32.3.6** — Back-compat gates green at close: `pnpm turbo run build test lint type-check` all green; `pnpm gen:governance-baseline:check` (the `:check` ONLY, Rule #25) exit 0 with the frozen baseline `1e62c5ad5bf7` byte-unchanged (Rules #23/#25); no tool count moves (Rule #31); extension suite (`extensions/iris-mcp-launcher`) green. No `bootstrap-classes.ts` / `BOOTSTRAP_VERSION` / `src/ExecuteMCPv2/**` change is expected — if any item's resolution genuinely requires ObjectScript, HALT and surface to the lead before proceeding.

### Story 32.4: Late Review-Layer Findings Cleanup (added 2026-07-27)

**Executes LAST in Epic 32.** Epic 32's code reviews suffered a repeated infrastructure failure: the three adversarial review layers (blind-hunter / edge-case-hunter / acceptance-auditor) failed to return before their reviews closed — then returned HOURS LATE with real findings the committed reviews never saw (32.3: 15 deduped items, 6 MEDIUM; 32.1: 6 carried items, 2 MEDIUM; 32.2's review deferred 1 LOW directly into this batch). The lead triaged all of them into `deferred-work.md` (sections "Late-returning Story 32.3 review-layer findings" and "Late-returning Story 32.1 review-layer findings", plus item 32-2-R1). This story drives every one to a terminal disposition so the epic does not close on unexamined MEDIUMs. Cleanup story; no Integration AC required.

**Acceptance Criteria**:
- **AC 32.4.1** — TERMINAL disposition (resolved / closed-with-evidence / closed-by-decision) for all 23 items (amended 2026-07-27: originally read "22" — a hand-count error; the three ranges enumerate 23: 15 + 7 + 1, of which 32-1-R2 was already closed-with-evidence at triage, leaving 22 to disposition in the story): 32-3-R1…R15, 32-1-R1…R7 (R2 already closed-with-evidence at triage — verify, don't re-litigate), 32-2-R1. Verify-before-patch per Rules #16/#48 (blind-layer findings have produced false positives before — e.g. 32-3-R15 may already be closed by the committed 32.3 review's patch #5): every "resolved" is live-proven or mutation-verified; every dismissed-as-false-positive cites the disproving evidence.
- **AC 32.4.2** — The 8 MEDIUMs are fixed or dispositioned with evidence, never waved through: 32-3-R1 (parser-drop terminality vs PD-1), 32-3-R2 (toAbsolute posix/win32), 32-3-R3 (apiShapeWarningSink dedupe), 32-3-R4 (eager Server Manager activation), 32-3-R5 (zero-state status bar), 32-3-R6 (IRIS_HOST inherited-default validation), 32-1-R1 (Case G env hygiene), 32-1-R3 (unknown top-level keys dropped on write).
- **AC 32.4.3** — Dispositions mirrored into `deferred-work.md` in place (per-item, with evidence); tallies mechanically derived (Rule #51).
- **AC 32.4.4** — Back-compat gates green at close (same shape as AC 32.3.6): turbo suite + extension suite green; frozen baseline `1e62c5ad5bf7` byte-unchanged (`:check` only); no tool count moves; no `bootstrap-classes.ts`/`src/ExecuteMCPv2/**` change.

## Epic 33: Multi-Client MCP Configuration Manager (added 2026-07-25)

**Goal**: One surface — CLI and extension UI — that wires the iris-mcp suite into every common MCP client and manages it there: detect installed clients, add/remove the suite's server entries in each client's native config format, and enable/disable individual servers per client, with user-selectable clients in the extension. Kills the per-client copy-paste-JSON ritual and composes with Epics 31/32 for the zero-secrets end state (Server Manager owns connections, the governance file owns policy, the manager owns wiring).

**Binding spec**: [research/technical-iris-server-manager-mcp-connections-research-2026-07-25.md](./research/technical-iris-server-manager-mcp-connections-research-2026-07-25.md) (Feature 3 addendum: §3.1–§3.9, including the verified 13-client capability table).

**Scope**: New `@iris-mcp/client-config` package (NOT a dependency of any server runtime): declarative `ClientAdapter` registry for 13 verified clients — Claude Code, Claude Desktop, Cursor, VS Code (Copilot), Cline, Roo Code, Windsurf, OpenAI Codex CLI, Gemini CLI, Zed, Goose, Kimi CLI, Kimi Code (CLI+VS Code extension share config; also honors repo `.mcp.json`) — with format (JSON/JSONC/TOML/YAML), root key (`mcpServers`/`servers`/`mcp_servers`/`context_servers`/`extensions`), per-OS paths, scopes, env-expansion capability, disable capability, restart hints; detection; format-preserving write engine (`jsonc-parser` edits; TOML section splices limited to owned `[mcp_servers.<name>]` tables; comment-preserving `yaml` CST edits); universal safety protocol (validate → timestamped backup → edit → re-parse → auto-restore on failure → diff-preview-confirm); per-client × per-server enable/disable (native flags: Cline/Roo `disabled`, Goose `enabled`, Codex pending verification; universal byte-preserving stash-and-remove via `~/.iris-mcp/client-manager/state.json`); entry synthesis in four env modes (`server-manager` [needs Epic 31], `env-reference` [client-syntax-aware], `governance-file` [needs Epic 32], `explicit` [typed confirmation gate before any literal secret]); manager modifies ONLY entries it owns; `iris-mcp-clients` CLI (`detect`/`status`/`apply`/`enable`/`disable`/`remove`/`diff`/`doctor`); extension "MCP Clients" view (user-selectable client roster, per-server toggle matrix, diff preview, restart hints; third-party entries read-only). Pi documented as not-MCP-capable (excluded with rationale); JetBrains/Kilo Code roadmap adapters pending verification. NO new MCP tools; no server-runtime changes at all.

**Functional Requirements (new)**: FR141.

**Stories**:
- 33.0 Adapter registry + detection + read/status/diff engine (read-only)
- 33.1 Write engine + backup/restore + enable/disable
- 33.2 `iris-mcp-clients` CLI
- 33.3 Extension "MCP Clients" UI
- 33.4 Adapter certification pass + docs rollup

**Out of scope (v1)**: HTTP-transport MCP entries (suite is stdio); managing third-party servers' entries (read-only listing only); file locking against concurrent client edits (post-write re-parse + restart hints instead, documented); JetBrains/Kilo/Pi adapters; auto-restart of clients after config writes.

### Story 33.0: Adapter Registry + Read Engine

**Acceptance Criteria**:
- **AC 33.0.1** — `ClientAdapter` registry data for all 13 v1 clients matching the binding spec's capability table (id, format, rootKey, scopes with per-OS path templates, entryShape, envExpansion, disableSupport, restartHint, detection rules, docsUrl); paths resolved via injectable env/platform; adapter data is version-stamped.
- **AC 33.0.2** — `detect` reports installed clients (config file and/or app-dir probes) without writing anything; `status` renders the client × iris-mcp-server matrix (present-enabled / present-disabled / absent) by parsing each detected config in its native format — JSONC comments, TOML tables, and YAML all parse via fixtures for every adapter.
- **AC 33.0.3** — `diff` renders the exact pending edit for a hypothetical `apply`/`enable`/`disable` without writing (pure function of current file content + canonical entry) — this story ships the renderer used by 33.1's confirm flow (Rule #52 seam documented in Dev Notes).
- **AC 33.0.4** — Fixture suite per adapter includes files with foreign third-party entries and asserts they are surfaced read-only and NEVER included in any pending-edit rendering; malformed config files yield a per-client `unparseable` status (never a crash).

### Story 33.1: Write Engine + Enable/Disable

**Acceptance Criteria**:
- **AC 33.1.1** — Format-preserving writes: JSON/JSONC via `jsonc-parser` `modify`/`applyEdits` (foreign keys, comments, formatting untouched — golden-file byte comparisons); TOML via text-level splices strictly bounded to owned `[mcp_servers.<name>]`(+`.env`) tables (user comments elsewhere byte-identical); YAML via comment-preserving document edits under `extensions.<name>`.
- **AC 33.1.2** — Safety protocol on every write: pre-parse validate → timestamped backup to `~/.iris-mcp/client-manager/backups/` → edit → re-parse → on parse failure auto-restore backup and report; `restore` command surface exists; no config content ever logged (foreign entries may contain third-party secrets).
- **AC 33.1.3** — Enable/disable: native flag adapters (Cline/Roo `disabled`, Goose `enabled`; Codex `enabled` flag verified live during this story — Rule #16 probe — with stash fallback if absent) toggle in place; stash adapters move the entry byte-preserved into `state.json` and restore it exactly (golden-file round-trip: add → disable → enable → remove ⇒ file byte-equals each expected stage); both directions idempotent.
- **AC 33.1.4** — Ownership rule enforced in code: operations refuse (with a clear error) to modify any entry whose name is outside the iris-mcp namespace and not recorded as manager-created in `state.json`.
- **AC 33.1.5** — Entry synthesis: four env modes rendered per adapter capability (`env-reference` uses `${VAR}` for Claude Code, `${env:VAR}`/`inputs` for VS Code, literal-with-doctor-note for no-expansion clients; `server-manager`/`governance-file` modes hidden when Epics 31/32 are not shipped); `explicit` mode requires a typed confirmation string before writing any literal `IRIS_PASSWORD` and marks the entry `contains-secret` in state.

### Story 33.2: `iris-mcp-clients` CLI

**Acceptance Criteria**:
- **AC 33.2.1** — Full command surface over the engine: `detect`, `status` (`--json`), `apply --client <id> --servers <list> --scope user|project --mode <mode>` (diff + confirm; `--yes` skips), `enable|disable --client <id> --server <name>`, `remove`, `diff`, `doctor` (env-reference resolvability, file parseability, stale-backup and orphaned-stash detection, restart hints).
- **AC 33.2.2** — Rule #22 dist smoke in a fresh Node process against a sandbox HOME: `apply` to fixture Claude Code + Codex + Goose configs (one per format family) → `status` shows enabled → `disable` → `enable` → `remove` → files byte-equal originals.
- **AC 33.2.3** — Exit codes and `--json` stable for scripting; every write path prints the client's restart hint.
- **AC 33.2.4** — Rule #51: any counts the CLI prints (clients detected, servers managed) are derived from the data structures, never hand-authored in copy.

### Story 33.3: Extension "MCP Clients" UI

**Acceptance Criteria**:
- **AC 33.3.1** — "MCP Clients" view in `iris-mcp-launcher` (scaffolding the extension if neither 31.4 nor 32.2 shipped it): detected clients with **user-selectable checkboxes** (roster persisted in extension state); undetected v1 clients listed collapsed with a "not detected" note. **AMENDED 2026-07-28 (Project Lead decision):** the Pi "not MCP-capable" info row and roadmap rows are REMOVED from the view — supported/dispositioned clients are documented in the `@iris-mcp/client-config` README adapter table instead. Original wording: "Pi shown in a 'not MCP-capable' info row with rationale (user-requested client, documented disposition)." Rationale: the UI should present only actionable clients; dispositions are reference material, not a working surface.
- **AC 33.3.2** — Per selected client: the iris-mcp server matrix (the 5 servers) with enable/disable toggles. **AMENDED 2026-07-28 (Project Lead decision):** `iris-mcp-all` REMOVED from the managed server set — as a peer row it invites applying all 5 servers AND the aggregate, double-registering every tool in a client. `iris-mcp-all` remains a real aggregate server for hand-written configs; the manager treats its entries as foreign (read-only). Original wording: "5 servers + `@iris-mcp/all`", with enable/disable toggles driving the 33.1 engine; scope and env-mode pickers respecting adapter capabilities; third-party entries listed read-only.
- **AC 33.3.3** — Every write flows through diff preview → explicit confirm → engine (same single code path as the CLI); post-write the client's restart hint is surfaced; backup/restore reachable from the UI.
- **AC 33.3.4** — Manual smoke recorded in story notes: from the UI, enable `iris-dev-mcp` for two different real clients (e.g. Claude Code + one other installed), verify both agents list the tools after restart; disable for one, verify absence there and continued presence in the other (the F3 success metric).

### Story 33.4: Adapter Certification + Docs

**Acceptance Criteria**:
- **AC 33.4.1** — Live certification per locally available client (minimum: Claude Code, VS Code/Copilot, Cursor, Cline, Codex, Kimi if installable): scripted or recorded manual pass of add → client lists tools → disable → absent → restore; results in a disposition table (certified-live / fixture-only-with-residual-risk note) in the package README (Rule #34 discipline — no silent certification).
- **AC 33.4.2** — Config-surface drift guard: `doctor` warns when a client's config file exists but fails adapter expectations (unknown root key/shape), citing the adapter data version; drift fix procedure documented (data patch + fixture update, no engine change).
- **AC 33.4.3** — Docs rollup (Rule #30): `@iris-mcp/client-config` README (adapter table with per-client paths/formats/disable mechanism/restart hints, certification dispositions); root README section; per-client recipes superseded by `iris-mcp-clients apply` guidance with the old manual snippets retained as fallback; CHANGELOG.
- **AC 33.4.4** — Kimi Code dual-surface verification: one config written to `~/.kimi-code/mcp.json` is confirmed visible in BOTH the Kimi Code CLI/TUI and its VS Code extension; repo `.mcp.json` sharing between Claude Code and Kimi Code verified and documented (binding-spec claim, proven live per Rule #14/#16). *(Amended 2026-07-28, Story 33.4 dev, Rule #42 — the live verification FALSIFIED the spec's `.mcp.json`-fallback claim: kimi-code 0.29.0 loaded NO project-scope server from `.mcp.json` (or from the docs-documented `.kimi-code/mcp.json`) in print mode — a distinctive working probe server answered TOOL-NOT-LOADED — and the official docs document only `.kimi-code/mcp.json`. The AC is therefore satisfied as: CLI/TUI half verified live (user scope), VS Code extension half fixture-only-with-residual-risk (extension not installed), `.mcp.json` sharing verified for the Claude Code side and recorded as FALSIFIED/residual-risk for the Kimi side, with the adapter-data fallback removed (`ADAPTER_DATA_VERSION` → 2026-07-28.1). Project-scope loading may be TUI-only — recorded residual risk.)*

### Story 33.5: Late Findings Cleanup

*Runtime story created during the epic cycle, not planned in this document; its record is `_bmad-output/implementation-artifacts/33-5-late-findings-cleanup.md`. Heading added 2026-10-14 so `sprint_plan.py generate` keeps the tracker key `33-5-late-findings-cleanup` (sprint-change-proposal-2026-10-14-competitive-skills-distribution.md, section 4.2).*

## Epic 34: `iris_execute_classmethod` Fidelity — Write Capture, ByRef/Output Args, 20-Arg Ceiling (added 2026-08-14)

**Goal**: Make `iris_execute_classmethod` faithfully round-trip everything a classmethod invocation produces. Today a target method that `Write`s to the current device corrupts the JSON envelope ("non-JSON response") because `ClassMethod()` in `ExecuteMCPv2.REST.Command` has no I/O capture — unlike `Execute()` 100 lines up in the same class, which already has the null-device redirect pattern. Additionally there is no way to pass or retrieve `ByRef`/`Output` arguments (an unfulfilled part of **FR38**), and the positional-arg ceiling is 10 (raise to 20). Trigger: [docs/bugs-2026-08-14.md](../../docs/bugs-2026-08-14.md) (three live reproductions) + stakeholder request; see [sprint-change-proposal-2026-08-14.md](./sprint-change-proposal-2026-08-14.md).

**Scope**: ObjectScript `ClassMethod()` handler in `Command.cls` (bootstrapped class — Rule #24 BOOTSTRAP_VERSION bump in the handler story) + TS tool `iris_execute_classmethod` in `@iris-mcp/dev`. NO new tool, NO new governance key/action, NO tool-count change (Rule #31 not triggered; #28/#53 not triggered). **Strictly additive** (Rule #19): existing plain-scalar-args calls return the same `returnValue`/`argCount` plus new additive fields. ByRef design (stakeholder-selected): **explicit marker objects** in `args` — an entry that is a JSON object `{"byRef": true, "value": <optional initial>}` is passed by reference (omitted `value` = undefined, `Output`-style); scalar entries unchanged; any other object entry is rejected with a clear error (today undocumented/unsupported). Response adds `output` (captured device output, same mechanism as `/command`) and `byRefValues` (object keyed by zero-based arg index, post-call values of marked args only).

**Functional Requirements (new)**: FR142 (classmethod execution fidelity: device-output capture, `{byRef, value?}` marker args with `byRefValues`, 20-arg ceiling — completes FR38's output-parameter clause; FR37-adjacent capture parity).

**Stories**:
- 34.0 Epic 33 deferred cleanup (created by the `/epic-cycle` retro-review gate; 34.0 is deliberately reserved for it — see note below)
- 34.1 Probe: pin `$ClassMethod` by-ref semantics + capture/namespace-switch interplay
- 34.2 ObjectScript handler: capture + byref markers + 20-arg ladder + bootstrap bump
- 34.3 TS tool surfacing + docs + live smokes (bug-report repros are the epic gate)
- 34.4 Response-path integrity + epic-gate durability (Epic 34 re-opened 2026-08-14 per Rule SC-5; Project Lead escalation of ledger items 34-2-R3, 34-3-R1, 34-3-R4 — see [sprint-change-proposal-2026-08-14-story-34-4.md](./sprint-change-proposal-2026-08-14-story-34-4.md))
- 34.5 TS-layer `truncated` reachability + test-runner zero-result guard (Epic 34 re-opened 2026-08-15, Rule SC-5)
- 34.6 Pre-publish release hardening: output ceiling, armed epic gate, machine-detectable guard (Epic 34 re-opened 2026-08-15, Rule SC-5; Project Lead escalation of 34-2-R2/34-3-R2, 34-4-R1, 34-4-R3, 34-5-R1 ahead of the first npm publish)
- 34.7 Publish blockers: surrogate-safe truncation, shared response budget, build-freshness gate (Epic 34 re-opened 2026-08-16, Rule SC-5; Project Lead escalation of 34-6-CR-10, 34-6-CR2-6, 34-6-CR-11)
- 34.8 Request-body UTF-8 decoding across all REST handlers (Epic 34 re-opened 2026-08-16, Rule SC-5; Project Lead escalation of 34-6-CR-7 before the first publish)

**Story-numbering note (2026-08-14, stakeholder decision)**: this epic's own work starts at **34.1**, departing from the project's usual X.0-is-the-probe convention (Epics 23–33). `/epic-cycle`'s mandatory retro-review gate auto-creates "Story {N}.0: Epic {N-1} Deferred Cleanup" whenever the prior epic's retro or `deferred-work.md` has unresolved items — Epic 33's retro exists and the ledger carries 15 unresolved LOW items from Story 33.5 — so 34.0 is left free for that story rather than colliding with it. Per Rule #37 those items are on their FIRST deferral, so the gate's triage may legitimately re-defer any of them; a burn-down is only mandatory at 3 consecutive re-deferrals.

**Out of scope**: streaming/chunked output for very large captures; `ByRef` object (OREF) arguments; `iris_execute_command` changes (already has capture).

### Story 34.0: Epic 33 Deferred Cleanup

*Runtime story created during the epic cycle, not planned in this document; its record is `_bmad-output/implementation-artifacts/34-0-epic-33-deferred-cleanup.md`. Heading added 2026-10-14 so `sprint_plan.py generate` keeps the tracker key `34-0-epic-33-deferred-cleanup` (sprint-change-proposal-2026-10-14-competitive-skills-distribution.md, section 4.2).*

### Story 34.1: ClassMethod Invocation Probe

**As a** dev agent, **I want** the by-ref and capture claims verified live before coding, **so that** 34.2 codes against pinned behavior, not assumptions (Rules #14/#16).

**Acceptance Criteria**:
- **AC 34.1.1** — Disposable `ExecuteMCPv2.Temp.*` probe proves `$ClassMethod` passes locals by reference (`.tArg`) such that an `Output`/`ByRef` formal's post-call value is readable, including an undefined-in (Output-style) case; exact working call shape recorded.
- **AC 34.1.2** — Probe proves the null-device redirect pattern (from `Execute()`) captures a target method's `Write` output when invoked via `$ClassMethod`, including a target that switches namespace (`ZN`) mid-execution (bug-report reproduction 3's shape).
- **AC 34.1.3** — 20-argument `$ClassMethod` call verified (no undocumented platform arg ceiling below 20); probe classes deleted before commit.

### Story 34.2: Handler — Capture, ByRef Markers, 20-Arg Ladder

**As a** developer, **I want** the `/classmethod` endpoint to capture device output and support marked by-ref args up to 20 positions, **so that** ordinary narrating methods and `Output`-parameter methods work without bespoke wrapper classes.

**Acceptance Criteria**:
- **AC 34.2.1** — `ClassMethod()` wraps target invocation in the same null-device I/O-capture pattern as `Execute()` (Rule #7 discipline: full restore before render, single `RenderResponseBody` per request); captured text returned as additive `output` field; behavior on target runtime error unchanged (sanitized error, Rule #9). **Two binding constraints from the Story 34.1 probe (amended in place 2026-08-14 per Rule #42 — both fail SILENTLY, not loudly):** (a) the `Redirects()` mnemonic entry points MUST remain in a class inside the `%All`-mapped `ExecuteMCPv2` package — every `Write` through the redirected device re-resolves the mnemonic routine by name, so it is the **driver's** package mapping (not the target's) that must survive a target's mid-execution `ZN`; extracting the now-duplicated capture setup into a helper class outside the package breaks cross-namespace capture with `<NOROUTINE>`. (b) `Use tNull::("^"_$ZNAME)` binds the **running routine**, so `ClassMethod()` and `Redirects()` must compile into the SAME generated `.int` — this is stricter than (a). The 21-branch × 20-argument ladder in AC 34.2.3 is a large addition to `Command.cls`, and if IRIS splits it across `Command.1.int`/`Command.2.int`, `$ZNAME` names a routine with no `wstr` label and capture breaks in EVERY namespace. **34.2 must re-run `iris_doc_list(filter="ExecuteMCPv2.REST.Command", generated=true)` after the change and confirm a single generated routine** (verified at review: today only `ExecuteMCPv2.REST.Command.1.int` exists).
- **AC 34.2.2** — Marker objects per epic scope: marked args passed by reference; post-call values returned in additive `byRefValues` (keyed by zero-based index, marked args only); non-marker object args rejected with a clear validation error. **From the Story 34.1 probe (amended 2026-08-14, Rule #42):** (a) the scope's "omitted `value` = undefined, `Output`-style" claim is CONFIRMED live — a dot-passed undefined local leaves the formal `$Data=0` with no error, and where the formal declares a default the default is applied exactly as if the argument were omitted; (b) 34.2 must **not** use string-built indirection (`@tVar`/`$Data(@tVar)`) to collect the 20 out-values — indirection cannot see procedure-block private locals and returns an EMPTY `byRefValues` silently; use a direct-name ladder; (c) **three out-value shapes are unpinned and need an explicit decision in this story**, since only scalar out-values were probed: an out-value left UNDEFINED by the target (a naive `%Set` raises `<UNDEFINED>` and fails the request), a SUBSCRIPTED-ARRAY out-value (`pOut("key")=val` — the idiomatic IRIS `Output` shape, and the bug report's own `Output pSummary` motivator, where `$Data=10`), and an OREF out-value (`returnValue` already has an `$IsObject` guard at `Command.cls:195-199`; out-values have no equivalent). See Story 34.1's "Residual Risk" section. **Decision recorded at Story 34.2 implementation (2026-08-14, Rule #42 — the epic's original `byRefValues` shape assumed scalars only):** per position, after the call, `$Data(tArgN)` decides the encoding — `0` (still undefined): the key is OMITTED from `byRefValues` entirely, never a `null`/error; `1` (plain scalar, no descendants): the RAW scalar value, unwrapped; `10`/`11` (has subscripts, with or without its own top-level value): a nested `%DynamicObject` of shape `{value?, subscripts?}` — `value` present only when `$Data#10=1`, `subscripts` a map of each direct child key to the SAME encoding applied recursively (so a `pOut("key")=val` shape nests one level deep as `{"subscripts":{"key":"val"}}`, and arbitrary-depth subscript trees — e.g. `pOut("a","b")=val` — nest correctly to any depth). An OREF out-value (a target that mutates a by-ref local to hold an object reference rather than a subscript tree) gets the same `$IsObject` guard as `returnValue` — rendered as `<Object:ClassName>` rather than risking a non-JSON-serializable value reaching `RenderResponseBody`.
- **AC 34.2.3** — Argument ladder extended to 20; count-21 rejected with "maximum is 20" error; counts 0/1/10/11/20 covered by `%UnitTest` tests (Rule #35 total check).
- **AC 34.2.4** — Back-compat proof (Rule #19): plain-scalar-args regression test pins `returnValue`/`argCount` unchanged for an existing-shape call.
- **AC 34.2.5** — `gen:bootstrap` regenerated, BOOTSTRAP_VERSION from→to recorded (Rule #24); `bootstrap.test.ts` green; frozen governance baseline untouched (#23/#25).

### Story 34.3: TS Tool Surfacing + Docs + Live Smokes

**As an** AI-agent user, **I want** the tool schema, docs, and live behavior to reflect capture, by-ref, and the 20-arg ceiling, **so that** callers stop needing per-method wrapper classes.

**Acceptance Criteria**:
- **AC 34.3.1** — `iris_execute_classmethod` schema/description updated: args entries may be scalars or `{byRef, value?}` markers; "up to 20 arguments"; response surfaces `output` and `byRefValues` in `structuredContent` (object, not array); annotations, governance keys, and tool counts unchanged.
- **AC 34.3.2** — Vitest: marker pass-through to REST body, additive-response back-compat pin (Rule #19), error surface for rejected object args.
- **AC 34.3.3** — Docs rollup (Rule #30/#43) across ALL surfaces documenting the tool (audited 2026-08-14; Rule #56 — review re-asks "what surface is missing?"): `packages/iris-dev-mcp/README.md` BOTH spots (tool summary table row ~L213 and the `iris_execute_classmethod` detail block ~L915) — 20-arg ceiling, `{byRef, value?}` markers, `output`/`byRefValues` response fields; `docs/migration-v1-v2.md` mapping row note ("Same functionality" → enhanced: output capture + byref + 20 args); `docs/tool_support.md` and root `README.md` currently do not mention the tool — add rows/notes ONLY if the change warrants, else record checked-no-edit-needed; CHANGELOG entry.
- **AC 34.3.4** — Live smokes on built dist (Rules #22/#26/#34): (a) all three bug-report reproduction shapes from docs/bugs-2026-08-14.md pass without wrapper classes — this is the epic-done gate (Rule #21); (b) an `Output`-param method returns its post-call value; (c) a 20-arg call; (d) second-namespace run; bug report annotated with disposition.

### Story 34.4: Response-Path Integrity + Epic-Gate Durability

**Added 2026-08-14 (Epic 34 re-opened, Rule SC-5).** Project Lead escalation of three deferred MEDIUM ledger items after the post-reload smoke review; see [sprint-change-proposal-2026-08-14-story-34-4.md](./sprint-change-proposal-2026-08-14-story-34-4.md). Stories 34.0–34.3 stay `done` and are NOT re-touched (Rule #52 seam discipline) — this story closes documented seams, it does not re-litigate finished work. The `epic34` branch is intact and unmerged, so it is used as-is rather than recreated.

**As a** caller of the ExecuteMCPv2 REST handlers, **I want** a serialization failure to be reported rather than silently shipped as a truncated 200, and the epic's own acceptance legs to be enforced by a gate, **so that** the failure class Epic 34 closed cannot reappear through the response-render path or go undetected by the suite.

**Severity framing (honest):** `34-2-R3` has **no reachable trigger today** — its known trigger (the `$Data=11` OREF case) was fixed at the root in the Story 34.2 review. This is defense-in-depth against a pattern shared by EVERY handler in `ExecuteMCPv2.REST.*`, on a payload surface this epic enlarged more than any other change. It is not a live defect, and the story must not describe it as one.

**Acceptance Criteria**:
- **AC 34.4.1** (`34-2-R3`) — `RenderResponseBody`'s returned `%Status` is captured and acted on wherever it is called in `ExecuteMCPv2.REST.*`: on failure, emit a minimal PRE-VALIDATED error envelope instead of the failed payload. Applied across handlers, not only `Command.cls`. Rule #7 preserved on every path: full I/O restore before render, exactly ONE `RenderResponseBody` per request, namespace restored before render.
- **AC 34.4.2** (`34-3-R1`) — the `truncated` flag is surfaced on the ERROR envelope of BOTH `/classmethod` and `/command`, or is explicitly documented as success-path-only at its point of use. Silent loss is not an allowed outcome.
- **AC 34.4.3** (`34-3-R4`) — AC 34.3.4 legs (b) `Output`-param, (c) 20-arg, (d) second-namespace are enforced by the **DEFAULT** test suite alongside leg (a), joining the existing default-suite gate file (which already carries the fixture-existence probe and the `IRIS_REQUIRE_LIVE` opt-in). A new opt-in task that nothing invokes does NOT satisfy this AC — the repo has no CI (`.github/workflows` absent), so the default suite is the only enforcement surface.
- **AC 34.4.4** — Rule #19 back-compat: every handler touched by AC 34.4.1 keeps its current success-path response byte-identical, proven mechanically per handler.
- **AC 34.4.5** — Rule #48: each fix carries mutation evidence (revert → red → restore byte-identically). AC 34.4.3's new gate legs must be shown RED under a real break.
- **AC 34.4.6** — If `Command.cls`/`Utils.cls` change: BOOTSTRAP_VERSION from→to recorded (Rule #24; current `5ef2df119451`), Constraint C-2 re-verified (single generated `.int`, pinned by `TestCommandCompilesToSingleGeneratedRoutine`), frozen governance baseline unchanged (#23/#25), tool counts unmoved (#31).

**Out of scope**: the remaining open MEDIUMs (`34-1-R5`, `34-1-R8`, `34-2-R2`, `34-2-R4`, `34-2-R5`, `34-3-R2`, `34-3-R3`) and all LOW items stay in the ledger at Rule #37 count 1. The size-cap items (`34-2-R2`/`34-3-R2`) were considered and declined by the Project Lead as roughly doubling the story.

### Story 34.5: TS-Layer `truncated` Reachability + Test-Runner Zero-Result Guard

**Added 2026-08-15 (Epic 34 re-opened, Rule SC-5).** Project Lead escalation of `34-4-R4` and `34-4-R10`. Stories 34.0-34.4 stay `done` and are NOT re-touched (Rule #52).

*Provenance note (2026-08-19, Story 35.8 AC 35.8.2):* this section was ABSENT from `epics.md` while the story stood `done` in `sprint-status.yaml` — the only genuine drift found by the mechanical sync check. The content below is reconstructed from the story file `_bmad-output/implementation-artifacts/34-5-tool-layer-truncated-and-test-runner-guard.md` (story statement and ACs carried over verbatim), not invented.

**As an** AI-agent caller of the IRIS MCP tools, **I want** `truncated` to actually reach me on error responses, and the test runner to refuse to report a zero-result run as success, **so that** an advertised capability is real at the surface I use, and a test run that executed nothing cannot be mistaken for a clean pass.

**Acceptance Criteria**:
- **AC 34.5.1** (`34-4-R4`) — the envelope `result` is preserved on `IrisApiError` in `packages/shared/src/http-client.ts` (or equivalent), and `truncated` is surfaced in the affected tools' **error** responses. Today `http-client.ts` throws `IrisApiError` whenever `status.errors[]` is non-empty, and that type carries only `statusCode`/`errors`/`originalUrl` — the `result` part is dropped, so a REST-layer `truncated` is invisible to every tool caller.
- **AC 34.5.2** (`34-4-R4`) — the README/changeset wording walked back during the Story 34.4 review is **restored to the stronger claim** only once AC 34.5.1 makes it true. Verify the restored text against live behavior, not against intent (Rule #36). If any part remains untrue, the docs must state the accurate narrower reach.
- **AC 34.5.3** (`34-4-R10`) — `iris_execute_tests` gains a zero-result guard on the `class` and `method` branches, mirroring the guard `package` already has: when a run returns no method-level rows, surface an explicit error naming the target and level instead of `total: 0, passed: 0` with no error. A typo'd method name must be distinguishable from a genuine clean run.
- **AC 34.5.4** — all three levels (`package`, `class`, `method`) are pinned by tests: a matching run reports real counts; a non-matching run reports an explicit error. Include the `method`-level case observed live during the 34.4 review (`level: "method"` returning `total: 0` silently).
- **AC 34.5.5** — Rule #19 back-compat: a **successful** run's response shape is unchanged at every level (`total`/`passed`/`failed`/`skipped`/`details`), and `IrisApiError`'s existing consumers keep working — AC 34.5.1 is strictly additive to that type. Proven mechanically, not by prose.
- **AC 34.5.6** — Rule #48: each fix carries mutation evidence (revert → red → restore byte-identically).
- **AC 34.5.7** — Gates: `pnpm turbo run build test lint type-check` green; `pnpm gen:governance-baseline:check` (`:check` ONLY) exit 0 with frozen `1e62c5ad5bf7` / 141 / 201 / 60; tool counts unmoved (Rule #31 — no tool or action is added); changeset added.

**Out of scope** (per the story file's Dev Notes): no ObjectScript change (TS-layer story); the Atelier `/work` unittest endpoint's `Test`-prefix-stripped method-filter semantics, surfaced during this story, were fixed within it (QA Priority 1) as the root cause of `34-4-R10`.

### Story 34.6: Pre-Publish Release Hardening

**Added 2026-08-15 (Epic 34 re-opened, Rule SC-5).** Project Lead escalation ahead of the FIRST npm publish of `@iris-mcp/*` (everything is at `0.0.2` with 9 unreleased changesets; the publish decision has been action item #1 in the Epic 31/32/33 retros). Stories 34.0-34.5 stay `done` and are NOT re-touched (Rule #52). All five escalated items are Epic 34's own review findings, so they close in Epic 34 rather than deferring to Epic 35.

**As a** maintainer about to publish this suite publicly, **I want** the response payload bounded, the epic gate armed so it cannot silently skip at the packaging boundary, and the test-runner guard machine-detectable, **so that** the first public release cannot ship an unbounded payload, a green build whose gate never ran, or an error state that AI-agent consumers read as success.

**Acceptance Criteria**:
- **AC 34.6.1** (`34-2-R2` + `34-3-R2`, resolved together) - ONE documented output ceiling with an explicit elision marker, applied to BOTH `/command` and `/classmethod`. `byRefValues` gains a node/byte budget with a `byRefTruncated` indicator. The ceiling and marker are stated in each tool's description and README. **Rule #38**: the cap truncates the OUTPUT only - the target already did the work - and must NOT be advertised as protection against the work or against a gateway timeout.
- **AC 34.6.2** (`34-4-R1`) - epic-gate leg (d) must be able to FAIL for the property it claims. Replace the namespace-invariant `%SYSTEM.Version.GetVersion()` oracle with a target returning `$NAMESPACE`, asserting `=== "USER"` AND `!== <configured namespace>` (Rules #34/#40 - the namespace-sensitive area must genuinely differ). Apply to BOTH the default-suite gate file and the `custom-rest.integration.test.ts` original.
- **AC 34.6.3** (`34-4-R3`) - the epic gate can no longer silently skip. The fixture probe re-throws anything that is not an `IrisApiError` carrying a not-found envelope (so a credential/network/licence fault fails loudly instead of collapsing into "fixtures not deployed"), AND `IRIS_REQUIRE_LIVE=1` is set in whichever pipeline owns the release. **There is no CI in this repo**, so the packaging/prepublish path is the only enforcement surface - the gate must fail CLOSED when packaging a release.
- **AC 34.6.4** (`34-5-R1`) - the zero-result guard is machine-detectable: it carries `structuredContent` with the same `{total, passed, failed, skipped, details, error}` object AND `isError: true`. **Lead decision (recorded here, not left to the dev):** both, because the guard fires only when the caller named a target that produced nothing - a failed request, not a clean run - and `structuredContent.total` must keep reading `0` rather than becoming `undefined`. Applied to ALL guard paths including the package discovery-time guard, so no two guard paths diverge.
- **AC 34.6.5** - Rule #19: successful runs and under-ceiling responses are byte-identical to today at every level and on both endpoints. Proven mechanically. The ceiling is a deliberate, documented contract change on an UNPUBLISHED package; state it in the changeset.
- **AC 34.6.6** - Rule #48 mutation evidence per fix (revert -> red -> restore byte-identically). AC 34.6.2's leg (d) must be shown RED when `namespace` is dropped; AC 34.6.3's probe must be shown to FAIL LOUDLY on a simulated credential fault rather than skipping.
- **AC 34.6.7** - Gates: `pnpm turbo run build test lint type-check` green; `gen:governance-baseline:check` (`:check` ONLY) exit 0 at frozen `1e62c5ad5bf7`/141/201/60; tool counts unmoved (#31); BOOTSTRAP_VERSION from->to recorded and Constraint C-2 re-verified if any bootstrapped class changes (#24; current `34233b5c9f63`); changeset added.

**Out of scope**: the remaining open MEDIUMs (`34-1-R5`, `34-1-R8`, `34-2-R4` recursion bound, `34-2-R5` null-device leak, `34-3-R3` re-entrancy) and all 43 LOW items stay in the ledger at Rule #37 count 1. The npm publish itself is a separate Project Lead action, not this story.

### Story 34.7: Publish Blockers - Surrogate-Safe Truncation, Shared Response Budget, Build-Freshness Gate

**Added 2026-08-16 (Epic 34 re-opened, Rule SC-5).** Project Lead escalation of the three items the Story 34.6 review flagged as decisions that are only free BEFORE the first npm publish. Stories 34.0-34.6 stay `done` and are NOT re-touched (Rule #52).

**As a** maintainer publishing this suite for the first time, **I want** truncation to never emit invalid UTF-8, the response as a whole to be bounded by the ceiling it advertises, and packaging to refuse a stale build, **so that** the first immutable public release is correct on the wire, honest in its documented limits, and cannot ship an empty tarball.

**Acceptance Criteria**:
- **AC 34.7.1** (`34-6-CR-10`) - truncation is surrogate-boundary aware: a cut MUST NOT leave a lone surrogate. **Story 34.6 introduced this defect** - `$Extract` cuts at a UTF-16 code-unit index with no guard, and live verification showed the raw HTTP body is not valid UTF-8 (IRIS emits a lone `D83D` as WTF-8 `ED A0 BD`), which Node's lenient decoder turns into 3 x U+FFFD - making the client-visible string 32,770 characters and breaking the "capped at 32768" claim outright. A strict decoder errors. Back the cut off to the preceding character boundary.
- **AC 34.7.2** (`34-7`, verification shape for AC 34.7.1) - the pin MUST validate **on the wire with a strict decoder** (`TextDecoder` with `fatal: true`, or equivalent), NOT by round-tripping inside IRIS. The existing test was structurally blind precisely because it round-tripped internally (Rules #36/#54).
- **AC 34.7.3** (`34-6-CR2-6`) - ONE shared response budget replaces the three independent per-field ceilings. **Lead decision, recorded so it is not re-litigated:** spend the budget in field order **`returnValue` -> `byRefValues` -> `output`** - the small, high-value fields are never starved, and narration (usually the large field) absorbs the truncation. The three flags (`truncated` / `returnValueTruncated` / `byRefTruncated`) are RETAINED per the Story 34.6 review's verdict; only the budget arithmetic changes.
- **AC 34.7.4** (`34-6-CR2-6`) - the documented claim must be **accurate and testable**: state plainly what the ceiling bounds (raw characters) and what JSON escaping can do to the serialized body, and pin it with an **escape-heavy fixture** (quotes, backslashes, tabs, control chars). Live measurement showed two 32768-character escape-heavy fields serializing to 131,102 characters, so every escaping-neutral fixture in Story 34.6 was blind to this.
- **AC 34.7.5** (`34-6-CR-11`) - packaging refuses a stale or missing build. Note the ordering trap: `prepublishOnly` runs BEFORE `prepack`; `verify-iris-reachable.mjs` imports only `@iris-mcp/shared`'s dist (never the caller's own) and `prepublish-gate.mjs` runs vitest over TypeScript SOURCE - so today a stale/missing `dist` leaves both gates green while npm packs the tarball. Every publishable package declares `files: ["dist"]` and none declares `prepare`/`prepack`. Fix so each publishable package verifies its OWN `dist` is present and newer than its `src`, or builds it as part of packing. Must fail CLOSED.
- **AC 34.7.6** - Rule #19: under-budget responses stay byte-identical to Story 34.6's behavior wherever the shared budget does not bind. Proven mechanically.
- **AC 34.7.7** - Rule #48 mutation evidence per fix, including: the surrogate guard removed -> the strict-decoder pin RED; the shared budget reverted to per-field -> the worst-case pin RED; a package's `dist` deleted/staled -> packaging RED with zero tarball.
- **AC 34.7.8** - Gates: `pnpm turbo run build test lint type-check` green; `gen:governance-baseline:check` (`:check` ONLY) exit 0 at frozen `1e62c5ad5bf7`/141/201/60; tool counts unmoved (#31); BOOTSTRAP_VERSION from->to recorded and Constraint C-2 re-verified if a bootstrapped class changes (#24; current `ae812159d829`); changeset updated.

**Out of scope**: the remaining open MEDIUM/LOW ledger items. The npm publish itself remains a separate Project Lead action.

### Story 34.8: Request-Body UTF-8 Decoding

**Added 2026-08-16 (Epic 34 re-opened, Rule SC-5).** Project Lead escalation of `34-6-CR-7` ahead of the first npm publish. Stories 34.0-34.7 stay `done` and are NOT re-touched (Rule #52).

**As a** caller sending non-ASCII data through any IRIS MCP tool, **I want** my request body decoded correctly, **so that** accented, CJK and emoji content is not silently corrupted at rest with an HTTP 200 and no error.

**The defect (live-verified, pre-existing across every epic):** `ExecuteMCPv2.Utils.ReadRequestBody` reads the POST body via `%request.GetMimeData("BODY")` and hands it to `%DynamicObject.%FromJSON()`, where UTF-8 is interpreted as Latin-1. `e-acute` (U+00E9) arrives as 2 characters `[195,169]`; CJK as 6 code points; an emoji as 4 - in every case the raw UTF-8 bytes. Server-ORIGINATED Unicode round-trips OUT correctly, so the defect is strictly on the input path. It affects `iris_execute_command`'s `command`, `iris_execute_classmethod`'s `args`, and `iris_global_set`'s `value`, so non-ASCII data is written to globals corrupted. One central fix covers all 14 handler classes / 46 call sites.

**Acceptance Criteria**:
- **AC 34.8.1** - PROBE FIRST (Rules #14/#16). Before changing anything, pin LIVE the correct decode mechanism for this `%CSP.REST` context: what `%request.GetMimeData("BODY")` actually returns, whether `%request.CharSet` / Content-Type charset is honoured, and which of `$ZCONVERT(...,"I","UTF8")`, a stream TranslateTable, or a character-stream copy is correct here. Record the exact working shape. Probe classes deleted before commit.
- **AC 34.8.2** - the fix is central in `ReadRequestBody` (one change, all 14 handlers). Non-ASCII request-body content round-trips correctly: BMP accented, CJK, and astral/surrogate-pair.
- **AC 34.8.3** - **chunk-boundary safety**: if the implementation reads the stream in pieces, a multi-byte UTF-8 sequence straddling a chunk boundary MUST NOT corrupt. Prove it with a fixture that deliberately places a multi-byte character across the boundary. A naive per-chunk `$ZCONVERT` is the obvious wrong answer.
- **AC 34.8.4** - **large-body safety**: a body large enough to exceed the long-string ceiling must not `<MAXSTRING>`. Determine and pin the behaviour; do not trade a silent corruption for a silent failure.
- **AC 34.8.5** - Rule #19: the currently-working ASCII path is byte-identical. Proven mechanically, not by inspection - this is the risk the ledger explicitly flags.
- **AC 34.8.6** - Rule #58 fixture diversity, submitted THROUGH the request body (not server-originated literals): accented BMP, CJK, astral/emoji, mixed ASCII+non-ASCII, non-ASCII in a JSON *key* as well as a value, and non-ASCII inside a `{byRef, value}` marker. Round-trip verified end-to-end through the deployed route.
- **AC 34.8.7** - the "Known Limitations" sections added in Story 34.7 for this defect are UPDATED (root `README.md` and `packages/iris-dev-mcp/README.md`). State explicitly that the fix is **forward-only**: data already written corrupted is NOT repaired.
- **AC 34.8.8** - Rule #48 mutation evidence (revert -> red -> restore byte-identically); Gates: `pnpm turbo run build test lint type-check` green; `gen:governance-baseline:check` (`:check` ONLY) exit 0 at frozen `1e62c5ad5bf7`/141/201/60; tool counts unmoved (#31); BOOTSTRAP_VERSION from->to recorded (#24; current `06b326631504`) and Constraint C-2 re-verified.

**Out of scope**: repairing already-corrupted data at rest; the response path (Story 34.7); all other open ledger items.

---

## Epic 35: Pre-Beta Defect Remediation — Live-Surface Findings (added 2026-08-17)

**Goal**: Close the 2 HIGH and 7 MEDIUM defects found by the post-Epic-34 full-surface verification sweep (2026-08-17), so the beta hand-off ships a suite with no known-broken tool action and no misleading tool contract.

**Context**: The sweep exercised all 109 tools across the 5 servers against a live IRIS 2026.1 instance. Epic 34's own deliverables all passed (device capture, ByRef/Output markers, subscripted arrays, the 20-arg ceiling, surrogate-safe truncation, the shared response budget, and request-path UTF-8 — each verified with a discriminating oracle). Every finding below is a PRE-EXISTING defect in code Epic 34 did not author, invisible to a 2,878-test green suite because no prior activity drove the complete tool surface. Full evidence, source citations and oracles: `sprint-change-proposal-2026-08-17.md`.

**Correct-course addition (2026-08-17):** A tenth, MEDIUM-severity defect — `iris_doc_load` silently drops the IRIS package prefix when a bulk-upload glob pattern places a literal package-directory segment directly before a single-segment wildcard (e.g. `.../ClineTest/*.cls` instead of `.../**/*.cls`) — was reported independently (an external user's Cline transcript, unrelated project) and added to this epic via `/bmad-correct-course`. It is NOT one of the nine sweep findings above and is out of scope for Story 35.8's epic gate (AC 35.8.4, which covers F1-F9 only); it closes in the newly added **Story 35.9**. Full evidence, root cause and repro: `docs/bugs-2026-08-17.md` and `sprint-change-proposal-2026-08-17-doc-load-package-prefix.md`.

**Constraint E-1 (no governance surface change)**: Epic 35 adds NO new tool and NO new action key. Every fix targets an existing tool/action, so no `mutates` classification (#28) and no preset disposition (#53) is required, and tool counts must not move (#31). Any fix tempted to introduce a new ACTION must instead be an additive PARAMETER on the existing action — a new action key would change the governed surface and is out of scope.

**Constraint E-2 (frozen baseline untouched)**: `GOVERNANCE_BASELINE` stays frozen at `1e62c5ad5bf7`/141/201/60. Verify with `gen:governance-baseline:check` ONLY; never run the bare generator (#23/#25).

**Branching (Rules SC-1 / SC-2)**: Epic 35 targets the **`feature/feature-wave-4-classmethod-fidelity`** feature branch (Project Lead decision 2026-08-17) — Epic 35 exists solely to make wave-4's content beta-ready, and wave-4 is the single branch intended to land on `main` afterward. Branch **`epic35`** off it. Two branches match `feature_pattern`, so this line resolves what would otherwise be an SC-7 ambiguity stop; naming is configured in `_bmad/custom/branch-naming.yaml` (`epic_pattern: epic{N}`, `ticket_required: false`).

### Story 35.0: Epic 34 Deferred Cleanup

> **Note for the epic-cycle lead:** this is the conventional retro-review gate story, keyed `35-0-epic-34-deferred-cleanup` to match the `{N}-0-epic-{N-1}-deferred-cleanup` pattern used by all 14 prior gate stories. It is already present in `sprint-status.yaml` as `backlog`; **adopt that key rather than creating a second 35.0 entry.** This heading is deliberately worded so that ANY slug derivation from it (sprint planning re-deriving keys from `epics.md`, or `/bmad-create-story`) produces exactly `35-0-epic-34-deferred-cleanup` and can only ever match the existing row. Do not reword it. Its scope is the retro-review gate plus deferred-work triage, per the ACs below. Epic 35 is the first epic to pre-declare its X.0 section in `epics.md` (prior gate stories were created at runtime and never pre-planned — see AC 35.8.2) because AC 35.0.2's merge precondition had to be stated at planning time. That precondition is now **SATISFIED**: the SC-4 merge completed 2026-08-17 as `6fe1763`.

- **AC 35.0.1** - Standard retro-review gate: read `epic-34-retro-2026-08-17.md` and confirm every action item is either done, carried with an owner, or explicitly closed.
- **AC 35.0.2** - Confirm the SC-4 merge completed and Epic 34's commits are reachable from the wave-4 feature branch (retro §6 branch-reachability risk). If not, HALT and escalate — Epic 35 must not build on an unmerged base.
- **AC 35.0.3** - Triage Epic 34's carried ledger (0 HIGH / 12 MEDIUM / 72 LOW). Record the Rule #37 consecutive-re-deferral count per batch. This epic's own nine findings enter the ledger at count 0.
- **AC 35.0.4** - Rule #57 machinery armed for every review in this epic: bounded-close, frozen-diff snapshot, delivery receipts. Epic 34 closed 9/9 non-degraded; hold that bar.

### Story 35.1: HIGH - `iris_production_item:set` Composite-Key Resolution

- **AC 35.1.1** - `Interop.cls:473` resolves the config item by its FULL composite key. `Ens.Config.Item`'s `Name` index is `(Production, Name)`; the current one-arg `NameExists(tItemName, .tID)` binds `tItemName` to the Production slot and can never match (Rule #27, already codified — this call site did not apply it).
- **AC 35.1.2** - Probe-first (#16): before coding, confirm live which resolution API is correct and available - two-key `NameExists(prod, name, .id)` (verified working: returns 1, id 835 for `ExecuteMCPv2.Temp.SmokeProduction`/`SmokeFileOut`) versus `tProd.FindItemByConfigName(name)` as already used by this handler's `add`/`remove` paths (lines 609/693). Prefer consistency with the sibling paths unless the probe shows otherwise; record the probe output in Dev Notes.
- **AC 35.1.3** - The production is resolved explicitly: from an optional `production` argument when supplied, else the namespace's active production, matching how `add`/`remove` already default it. An item name that is ambiguous across productions yields a clear error naming the candidates, never a silent wrong-row write (#29/#50).
- **AC 35.1.4** - Audit the WHOLE handler for the same one-arg-composite pattern, not just line 473: grep every `NameExists(`/`%OpenId(`/`%ExistsId(` call in `Interop.cls` and `Security.cls` and confirm each passes a complete key. Report the audit result even if no further instances are found (#56 - enumeration completeness is a review question).
- **AC 35.1.5** - Rule #48 mutation evidence: revert the fix, show `set` failing with "Config item not found" on a live item that `get` resolves, restore, show it passing. The regression test is pinned from LIVE behavior, not from the implementation (#36).
- **AC 35.1.6** - Live proof on the real endpoint (#26): create a disposable production with items via class XData (`item:add` is governance-disabled), then `get` -> `set` -> `get` showing the mutation landed, plus `enable`/`disable` still working. Delete the production afterward.

### Story 35.2: HIGH - `iris_analytics_cubes:build` Device-Output Isolation

- **AC 35.2.1** - `Analytics.cls:219`'s `%DeepSee.Utils.%BuildCube()` call no longer lets device output reach the response. The wire body today is `\nERROR #20013: Cube 'NOSUCHCUBE' does not exist{"status":...}` - a correct envelope with prepended device text, unparseable by any JSON client.
- **AC 35.2.2** - Follow the Rule #7 discipline already proven in `Command.cls`: bind the redirect to a throw-away null device, restore FULLY before rendering (`ReDirectIO(0)` then bare `Use tInitIO` - note `Use tInitIO::("")` is a NO-OP), and render EXACTLY ONE response body per request via a single If/Else dispatch after Try/Catch. Do not invent a new mechanism.
- **AC 35.2.3** - Decide and document what happens to the captured text: either discard it or surface it in an additive field. If surfaced it MUST be bounded by `ExecuteMCPv2.Utils.ApplyOutputCeiling` with the structured truncation marker, exactly as `Command.cls` does - an unbounded progress dump is a new instance of the very defect Epic 34 Story 34.6 fixed.
- **AC 35.2.4** - Audit every OTHER call in `Analytics.cls` and the remaining handlers for IRIS APIs that write to the current device without isolation. `%SynchronizeCube` (line 231) is verified clean; enumerate the rest and report the result (#56).
- **AC 35.2.5** - Rule #48 mutation evidence: revert, show the non-JSON body on the wire, restore, show a parseable envelope. Proof is a RAW HTTP body inspection, not an internal round-trip - an in-IRIS check cannot see prepended device bytes (Rule #59: the gate must fail on the path it actually guards, and that path is the wire).
- **AC 35.2.6** - Both paths proven: the ERROR path (verified reproducible today with a nonexistent cube) AND a SUCCESS path. The success path is currently UNVERIFIED because this instance has zero cubes - stand up a minimal disposable cube, or record an explicit residual risk if that proves impractical. Do not assume success is unaffected; `%BuildCube` is documented to emit progress output.

### Story 35.3: MEDIUM - Pin the Request Locale for Error Text

- **AC 35.3.1** - The shared HTTP client sends an explicit `Accept-Language` header (`packages/shared/src/http-client.ts`, header construction ~L183). Today none is sent, and IRIS resolves the effective `*` to the alphabetically-first locale (`araw`), localizing every `%Status` error prefix suite-wide.
- **AC 35.3.2** - Oracle pinned from live behavior (#36), captured 2026-08-17 by curl against `POST /api/executemcp/v2/classmethod` with a nonexistent class: `Accept-Language: *` -> `خطأ #5001: ...`; `Accept-Language: en-US,en;q=0.9` -> `ERROR #5001: ...`; no header -> `ERROR #5001: ...`. Instance locale is `enuw`.
- **AC 35.3.3** - The value is operator-overridable (env var), defaulting to English. Hard-coding English with no escape hatch is wrong for non-English deployments.
- **AC 35.3.4** - **All existing localized-prefix handling is PRESERVED.** This fix addresses ONE of TWO independent mechanisms. Verified still required: `ExecuteMCPv2.Utils.cls:181` strips both `"ERROR #"` and `"خطأ #"` (Rule #8), and `ExecuteMCPv2.Diagram.Loader.cls:168-214` normalizes locale words on resolved renderings because `GetErrorText` picks the message table PER WORKER PROCESS (Rule #13) - a mechanism the request header does not control, found by the 2026-07-03 SADEMO smoke. Removing either would re-open a previously fixed bug. The story must not claim to eliminate localized prefixes wholesale.
- **AC 35.3.5** - `packages/shared/src/__tests__/http-client.test.ts:1084-1129` (the Arabic-prefix UTF-8 preservation test) still passes UNCHANGED. It asserts multi-byte text is not mangled using a MOCKED envelope; it is not a locale test and must not be weakened or deleted to accommodate this change (#54 - a fake must stay something the real API can return, and IRIS can still return Arabic under an operator override).
- **AC 35.3.6** - Live proof across at least two servers that a real error now renders `ERROR #` on the MCP path, plus one call with the override set to a non-English locale showing the header is genuinely honored (proving the knob is not inert - Rule #59).

### Story 35.4: MEDIUM - Bound `iris_resource_manage:listPrivileges`

- **AC 35.4.1** - The action accepts `maxRows` and returns a `cursor`/`nextCursor` for pagination, matching the pagination convention already used by sibling admin list tools.
- **AC 35.4.2** - Measured baseline to beat, captured live 2026-08-17: grantee `_SYSTEM` (holds `%All`) returns **15,341 rows / 2,900,478 characters**, exceeding the client limit and diverting to a file.
- **AC 35.4.3** - Rule #38 stated honestly in the tool description: a `maxRows`/topN cap truncates OUTPUT only - the scan work has already happened. If the scan itself cannot be bounded, say so explicitly rather than implying timeout protection. Prefer pushing the limit into the SQL (`TOP`) so the scan is genuinely bounded, and state which was done.
- **AC 35.4.4** - `%All` short-circuit consistency (#6): a grantee holding `%All` holds every privilege via `SuperUser` with no explicit rows. Consider returning the short-circuit verdict with a reason field - as `iris_permission_check` already does ("target holds %All super-role") - instead of enumerating 15,341 derived rows. If enumeration is kept, justify it in the description.
- **AC 35.4.5** - Rule #19 back-compat: an omitted `maxRows` must not silently change the result shape for callers who fit under the cap. Proven mechanically.

### Story 35.5: MEDIUM - Validate Before Delegating: OAuth Client + `interop_rest` Name

- **AC 35.5.1** - `Security.cls:1792` pre-validates that `serverName` names an existing OAuth2 server definition before calling `%SYS.OAuth2.Registration.RegisterClient(tServerName, .tProps)`. Today only non-emptiness is checked (lines 1770-1776), so a missing definition surfaces as a raw `<PARAMETER>` ObjectScript error. Probe-first (#16) which class actually backs the lookup: `OAuth2.ServerDefinition` does NOT exist on this instance (`COUNT(*) = 0`), so do not assume it.
- **AC 35.5.2** - The error names the real precondition: client registration requires a prior successful `discover`, which itself requires an IRIS SSL/TLS configuration. Verified live: `discover` against `https://accounts.google.com` fails with *"Although Https property is enabled no SSLConfiguration is specified"*. Both prerequisites are documented in the tool description (#43 - the story ships its own minimal docs).
- **AC 35.5.3** - `iris_interop_rest`'s `name` description is corrected. `rest.ts:32` currently reads `"REST application name (e.g., '/myapi')"`, and that documented example is REJECTED: *"Application name is not a valid package name: /claudesmokeapi"*. A package name (`ClaudeSmokeApi`) succeeds. Fix the description to state the package-name contract with a working example; if a path-shaped value should also be accepted, that is a handler change and must be called out as such rather than silently assumed.
- **AC 35.5.4** - Audit the remaining tool descriptions for the same class of defect - a documented example the implementation rejects (#56). At minimum, every `describe()` containing an `e.g.` in the touched packages is checked against its validator. Report the audit result.
- **AC 35.5.5** - Live proof of each corrected contract: the documented example now works, and the rejected form yields a clear validation error rather than a raw ObjectScript error (#26).
- **AC 35.5.6 (lead-directed scope addition, 2026-08-18, mid-dev)** - The `delete` + `entity:"client"` branch (`Security.cls:1824`) calls `OAuth2.Client.Delete(tName)`, which **does not exist** on this instance (verified live: `<METHOD DOES NOT EXIST>`; only `DeleteId` exists) — client-delete is as dead as client-create was, same defect family (pre-2023 API drift), same handler. Fix it in-story (IdKey is `ApplicationName`, so `DeleteId(tName)` resolves), with the same standard of evidence as the create fix: clean not-found behavior probed, live proof leg, ObjectScript route test leg, mutation note. Added under the epic goal "no known-broken tool action"; Constraint E-1 unaffected (no new action key — an existing action's implementation corrected).

### Story 35.6: MEDIUM - `doc_xml_export:import` Compile Parity + `rest_manage:get` Legacy Routing

- **AC 35.6.1** - `iris_doc_xml_export` `import` no longer reports bare success for a document that is not usable. Verified today: `{"imported":["...XmlProbe.cls"]}` followed by `<CLASS DOES NOT EXIST>` on invocation; a separate `iris_doc_compile` fixes it.
- **AC 35.6.2** - Probe-first (#16): determine whether Atelier's `action/xml/load` (`format.ts:163`) accepts a compile qualifier natively, or whether a follow-up compile call is required. Implement whichever is REAL - do not assume the flag exists. Record the probe.
- **AC 35.6.3** - Expressed as an additive `compile` PARAMETER mirroring `iris_doc_load`'s existing `compile`/`flags` options - NOT a new action (Constraint E-1). Default preserves today's behavior (Rule #19); when compile is not requested, the response states plainly that imported documents are uncompiled.
- **AC 35.6.4** - `iris_rest_manage:get` handles legacy dispatch apps. Today `list` with `scope:"all"` returns `/api/executemcp/v2` but `get` on that exact name 404s via the Mgmnt API with *"Check the IRIS web server configuration"* - a misleading message for a by-design limitation (Rule #12: the Mgmnt API lists spec-first apps only). Either route legacy names to the legacy path or return a clear, correct explanation. A name that `list` returns must never fail with a message implying server misconfiguration.
- **AC 35.6.5** - Live proof of the list->get round trip for BOTH scopes: every name returned by `scope:"all"` is resolvable by `get`, or fails with an accurate reason. Spec-first `get` (verified working today) must be unchanged.

### Story 35.7: MEDIUM - DocDB Prerequisite: Actionable Error + Documentation

- **AC 35.7.1** - All four DocDB tools (`iris_docdb_manage`, `_document`, `_find`, `_property`) surface an actionable error when `%Service_DocDB` is disabled. Today all four return a bare `ERROR #822: Access Denied` from `/api/docdb/v1/{ns}`.
- **AC 35.7.2** - Root cause verified live 2026-08-17: `%Service_DocDB.enabled = false` (IRIS default) while the `/api/docdb` webapp exists and IS enabled - so the failure is the service gate, not the webapp and not privileges (`_SYSTEM` holds `%All`).
- **AC 35.7.3** - The error names the fix AND the catch: enabling the service is itself governance-default-disabled (`iris_service_manage:enable`), so the message must point at both routes - the Management Portal, or an `IRIS_GOVERNANCE` override. A user must never be left with "Access Denied" and no path forward.
- **AC 35.7.4** - Detection must not manufacture a state the real system cannot produce (#54): probe how the disabled-service condition is actually distinguishable from a genuine privilege failure, and pin any test fake to that real shape. Do not guess.
- **AC 35.7.5** - Prerequisite documented at the point of use (#30/#43): the per-server README DocDB entries plus `tool_support.md`, each stating that `%Service_DocDB` is disabled by default on IRIS and must be enabled before these four tools function.
- **AC 35.7.6** - Live proof: with the service disabled, all four tools return the new actionable error. If the service can be temporarily enabled under an override, prove one tool then works and RESTORE the service to disabled afterward.

### Story 35.8: Docs + Artifact Rollup, `epics.md` Backfill, Epic Gate

- **AC 35.8.1** - Docs rollup ENRICHES what stories 35.1-35.7 already shipped; it must not be the first place any capability is documented (#43). Per-server READMEs and `tool_support.md` updated for every changed contract, each with its governance default state stated mechanically from `mutates` (#30).
- **AC 35.8.2** - **`epics.md` backfill.** Add the missing **Story 34.5** section (`34-5-tool-layer-truncated-and-test-runner-guard`, `done` in `sprint-status.yaml` but absent from `epics.md`) and reorder 34.6-34.8 into ascending sequence (they currently appear 34.8 first, then 34.7, then 34.6). Content is reconstructed from the story file in `implementation-artifacts/`, not invented. **Scope correction (mechanical recount 2026-08-17, Rule #51):** the change proposal's §3.4 initially named "34.0 and 34.5"; the both-directions cross-check found **16** status keys with no `epics.md` section, of which **15 are runtime-created gate/cleanup stories** — 14 named `*-epic-N-deferred-cleanup` (epics 2-9, 12, 14-17, 34) plus `33-5-late-findings-cleanup`. Those are generated by the epic-cycle retro-review gate at runtime and have NEVER been pre-planned in `epics.md`; their absence is BY DESIGN. Backfilling 34.0 alone would leave 13 identical X.0 stories absent and make the artifact less consistent, not more. **Story 34.5 is the only genuine drift** — it is an escalated (Rule SC-5) story whose siblings 34.4/34.6/34.7/34.8 all have sections.
- **AC 35.8.3** - Mechanical cross-check (#51/#56): every story key in `sprint-status.yaml` for epics 1-35 has a corresponding `epics.md` section, and vice versa. Derive the comparison with a script and report BOTH directions; do not hand-audit. The check must CLASSIFY rather than flat-flag: gate/cleanup story keys matching `*-epic-N-deferred-cleanup` or `*-cleanup` are EXPECTED-ABSENT (runtime-created), and the convention is documented so the check is repeatable and does not re-raise 15 false positives next epic. Baseline captured 2026-08-17: 185 status keys, 169 `epics.md` sections, 16 absent (15 expected + 1 real), **0 orphan sections**. Any absence outside the expected class is fixed or explicitly logged.
- **AC 35.8.4** - **Epic gate** - a LIVE full-surface exercise, in the DEFAULT test suite (#21), covering all nine findings: F1 `production_item:set` mutates and reads back; F2 `analytics_cubes:build` returns parseable JSON verified from the RAW wire body; F3 an error renders `ERROR #`; F4 `listPrivileges` respects `maxRows`; F5-F9 each assert the corrected contract. Rule #59: the gate is proven RED by breaking each fix on the path it actually guards, and the story STATES which path that was for each leg.
- **AC 35.8.5** - Gates green: `pnpm turbo run build test lint type-check`; `gen:governance-baseline:check` (`:check` ONLY) exit 0 at frozen `1e62c5ad5bf7`/141/201/60; tool counts unmoved (#31); no new action keys (Constraint E-1); `BOOTSTRAP_VERSION` from->to recorded with Constraint C-2 re-verified (#24 - `Interop`, `Analytics`, `Security` are bootstrapped); bootstrap rosters unchanged (#39 - no new `.cls`); changeset added.
- **AC 35.8.6** - `iris_execute_tests` count check (#35): `ExecuteMCPv2.Tests` total compared against the mechanically-counted `Test*` method count; rerun per-class if short.

### Story 35.9: MEDIUM - `iris_doc_load` Silent Package-Prefix Loss on Glob Path Mapping

**Added 2026-08-17 (correct-course, independent of the Epic 34 sweep).** Reported via an external user's Cline (VS Code) transcript on an unrelated project/machine, surfaced through analysis rather than the sweep. Full repro, root cause, and evidence: `docs/bugs-2026-08-17.md`.

- **AC 35.9.1** - Root cause confirmed at `packages/iris-dev-mcp/src/tools/load.ts:82-101` (`extractBaseDir`) and `:48-65` (`filePathToDocName`): the base directory used to strip each matched file's path is inferred purely from WHERE THE FIRST GLOB METACHARACTER APPEARS in the pattern, folding any literal directory segment before it (including a package-name directory) into the stripped prefix. A pattern like `.../src/ClineTest/*.cls` (wildcard only in the trailing segment) silently uploads `ClineTest.Wumpus.cls` as unqualified `Wumpus.cls` - upload reports success (`uploaded: N, failed: 0`); the defect only surfaces later as a confusing IRIS-side compile error (`Class 'User.Wumpus' does not exist`) with no hint the real cause is upstream path mapping. Confirmed repro attached in the bug report.
- **AC 35.9.2** - Probe-first (#16): before coding, confirm LIVE what IRIS actually does when `PUT /doc/<name>` receives content whose own `Class Pkg.Name Extends ...` (or `ROUTINE Name`) declaration disagrees with the URL-supplied document name - does the server store it under the literal PUT name, the content-declared name, or reject the mismatch outright? And confirm live that an unqualified class/document name genuinely falls back to the `User` package on compile (the mechanism inferred, not yet live-verified, in `docs/bugs-2026-08-17.md`'s root-cause section). Record the probe output in Dev Notes; the fix design in AC 35.9.3 depends on which behavior is real.
- **AC 35.9.3** - Fix: for `.cls`/`.mac`/`.int`/`.inc` uploads, parse the file's own declared identity (the `Class <Pkg.Name> Extends ...` line, or `ROUTINE <Name>`) and cross-validate it against the path-derived doc name. On divergence, refuse the upload for that file with a clear, actionable error naming BOTH the path-derived name and the content-declared name (not a generic failure) - never upload a mismatched or unqualified doc silently. CSP/slash-style docs (no embedded class/routine identity) keep today's pure path-derived naming unchanged.
- **AC 35.9.4** - Additive, optional `baseDir` parameter on `iris_doc_load` (Constraint E-1: additive parameter on an existing action, not a new action): when supplied, used verbatim as the base directory instead of glob-shape inference, so a programmatic caller can state the package root deterministically. Omitted => today's `extractBaseDir` inference is unchanged (Rule #19).
- **AC 35.9.5** - Audit (#56): check `iris_doc_export`'s inverse helpers (`docNameToFilePath`, and its own use of `filePathToDocName`/`extractBaseDir` conventions per `epics.md` Story 10.2) for the same class of unvalidated path-shape assumption. Report the audit result even if nothing further is found.
- **AC 35.9.6** - Rule #48 mutation evidence: revert the validation and show the ORIGINAL reported transcript's exact repro (`.../ClineTest/*.cls`, two classes) silently uploading unqualified `Wumpus.cls`/`WumpusCave.cls` and failing at compile with the misleading `User.Wumpus` error; restore the fix and show the SAME repro now refused at upload time with a clear, correct mismatch message instead.
- **AC 35.9.7** - Rule #19 back-compat: every correctly-shaped existing call (e.g., `src/**/*.cls`, matching the tool's documented convention and Rule #17) produces byte-identical doc names and behavior. Proven mechanically against the existing `load.test.ts` suite plus new fixtures for the mismatch and `baseDir` paths.
- **AC 35.9.8** - Live proof (#26) on a real namespace: the exact reported scenario end-to-end - two classes under a package directory uploaded with the trap-shaped glob, showing the new refusal and message - then the SAME two files uploaded with the corrected glob (or the new `baseDir` parameter) succeeding and compiling clean.
- **AC 35.9.9** - Docs (#43, self-documenting - not deferred to Story 35.8's rollup): `iris_doc_load`'s Zod `description` gains the concrete failure-mode example (wrong glob shape vs. right) and documents the new `baseDir` parameter; `packages/iris-dev-mcp/README.md` and `tool_support.md` updated to match.
- **AC 35.9.10** - Gates: `pnpm turbo run build test lint type-check` green; `gen:governance-baseline:check` (`:check` ONLY) exit 0 at frozen `1e62c5ad5bf7`/141/201/60 (Constraint E-2); tool counts unmoved (Constraint E-1, #31 - additive parameter only, no new tool or action key); changeset added.

**Out of scope**: Epic 34's carried ledger (12 MEDIUM / 72 LOW) beyond the Story 35.0 triage; the npm publish (a Project Lead action); and the `architecture.md` pattern addition floated in §3.2 of the change proposal, which is an Epic 35 RETRO decision, not a story.

## Epic 36: Beta Feedback Remediation — Long-Running Test Execution Fidelity (added 2026-09-10)

**Goal**: A long-running unit-test run is never reported as a terminal failure while it is still executing; every run returns its correlation handles (Atelier work-queue job id + `%UnitTest.Result` run index); the wait budget is caller-controllable; and a caller who did outlive the budget can re-attach to, read, or cancel the run by handle instead of re-submitting it.

**Context**: First beta-feedback defect (2026-09-10, OcuPilot project, profile `ocupilot-iris`, IRIS 2026.2 Build 221U). `iris_execute_tests` polls the Atelier `/work/{id}` endpoint under a hard-coded 120 s budget (`packages/iris-dev-mcp/src/tools/execute.ts:137`) and on expiry returns `Error: Test execution timed out` (`isError: true`, no `structuredContent`, `execute.ts:393-398`) while the `%UnitTest.Manager` run keeps executing and completes minutes later; the job id captured at `execute.ts:328` is discarded. The natural caller response — re-submit — produces concurrent runs of the same class against shared instance fixtures and corrupts `MAX(runIdx)`-style "latest run" attribution. Ledger item `34-6-CR-20` (b) predicted this verbatim ("a timed-out run is precisely what an agent may misread as zero results") and was sized LOW. Full evidence, root cause, live probes and corrections to the original report: `docs/bugs-2026-09-10.md` and `sprint-change-proposal-2026-09-10-execute-tests-long-run.md`. Live-verified facts every story below builds on: `%UnitTest.Result.TestInstance.DateTime` is the FINISH time and the run index is allocated at START (`%UnitTest.Manager.%OnNew` → `ReserveResultId` → `$i(^UnitTest.Result)`); `%Api.Atelier.v8:PollAsync` kills the queue node ONLY on a poll that observes completion, so an abandoned job's `^IRIS.TempAtelierAsyncQueue(id)` persists (10 orphans found on `ocupilot-iris`) and its run index sits at `^IRIS.TempAtelierAsyncQueue(id,"unittest","id")`, readable today via `iris_global_get` (verified: job `31797604` → `256`). MCP clients impose their own `tools/call` ceilings (TS SDK default 60 s; several clients 60 s–2 min, not all configurable), so raising the budget alone is NOT a fix — the running-result + re-attach shape is.

**Constraint E-1 (Story 36.1: no governance surface change)**: 36.1 adds NO new tool and NO new action key. `iris_execute_tests` has no `action` enum, so its governance key is the bare frozen-baseline member `iris_execute_tests` (`governance-baseline.ts:88`, classified `write`); every 36.1 change is an additive PARAMETER or additive RESPONSE FIELD on that key. Introducing an `action` enum on this tool is FORBIDDEN — it would rename the key (`iris_execute_tests:run`), remove a frozen key from the live surface, and trip the one-directional Rule #23 drift test. Tool counts do not move in 36.1 (#31).

**Constraint E-2 (frozen baseline untouched)**: `GOVERNANCE_BASELINE` stays frozen at `1e62c5ad5bf7`/141 for the whole epic; the live/post-foundation key counts were 201/60 at epic start and are 203/62 after Story 36.2's two new keys. Verify with `gen:governance-baseline:check` ONLY; never run the bare generator (#23/#25). Story 36.2's new tool keys are governed by their `mutates` classification, never by baseline membership. *(Amended at the Story 36.3 code review, 2026-09-11, Rule #42: this line read "frozen at `1e62c5ad5bf7`/141/201/60", but only the hash and the 141 frozen keys are frozen — the live/post-foundation pair moves whenever a story adds a key.)*

**Constraint E-3 (Story 36.2: one new tool, fully registered)**: `iris_test_status` is the epic's ONLY new tool. It carries `mutates` per action (#28: `poll` = read, default-enabled; `cancel` = write, default-disabled — no `defaultEnabled` marker), explicit `include`/`exclude` in BOTH `core` and `developer` presets of `packages/iris-dev-mcp/src/tools/presets.ts` in the same story (#53), a recorded `TOOL_PAIRS` decision, and docs stating its default state at the point of use (#30). Visibility disposition is Project Lead decision **L-2 (decided 2026-09-10)**: `developer` include / `core` exclude / NOT paired in `TOOL_PAIRS` — `core` is already at its 13-runtime-tool ceiling, and Story 36.1's running-result `hint` names the manual re-attach route available in `core` today.

**Branching (Rules SC-1 / SC-2)**: wave-4 merged to `main` (`60be515`, 2026-08-19). Epic 36 targets a NEW feature branch **`feature/feature-wave-5-beta-feedback`** cut off `main` (Project Lead decision **L-1**, 2026-09-10); branch **`epic36`** off it. Ticketless convention per `_bmad/custom/branch-naming.yaml` (`epic_pattern: epic{N}`, `ticket_required: false`); the ACTIVE marker comment in that file is updated to wave-5 in the same change.

**Retro-review gate addition (2026-09-10)**: the Story 36.0 gate's mechanical ledger inventory (121 open, reconciled exactly to the ledger's own `0 HIGH / 26 MEDIUM / 95 LOW`) found the **Rule #37 ≥3 trigger FIRES** — 48 carried items (5 MEDIUM · 43 LOW; 17 `@iris-mcp/client-config` items from Epic 33 + 31 from Epic 34) entered this gate at Rule #37 count 2 — deferred twice, so a further re-deferral would be the third consecutive — the obligation the Epic 35 gate recorded. The correct-course plan above omitted it. Project Lead decisions (2026-09-10): the three items living in the `iris_execute_tests` handler Story 36.1 rewrites (`34-5-R2/R3/R4`) terminate in 36.1 (AC 36.1.12); the other **45** terminate in a new **Story 36.3**, which runs **LAST** (36.0 → 36.1 → 36.2 → 36.3); scope is the mandatory 45 only. Constraint E-1 is unaffected (36.3 adds no tool and no action key); E-2 holds for 36.3 as for every story.

**Security addition (2026-09-11)**: the Story 36.2 code review found and live-verified a pre-existing HIGH — `/global` subscript injection lets the READ tool `iris_global_get` execute ObjectScript, bypassing the `read-only` governance preset (ledger `36-2-CR-1`). Project Lead decision (2026-09-11): a dedicated **Story 36.4**, run AFTER Story 36.3 (final order 36.0 → 36.1 → 36.2 → 36.3 → 36.4). E-1 holds; 36.4 changes a bootstrapped class, so `BOOTSTRAP_VERSION` moves there (Rule #24).

### Story 36.0: Epic 35 Deferred Cleanup

> **Note for the epic-cycle lead:** this is the conventional retro-review gate story, keyed `36-0-epic-35-deferred-cleanup` to match the `{N}-0-epic-{N-1}-deferred-cleanup` pattern. It is pre-declared here (as Epic 35 did for 35.0) and is already present in `sprint-status.yaml` as `backlog`; **adopt that key rather than creating a second 36.0 entry.** Do not reword this heading.

- **AC 36.0.1** - Standard retro-review gate: read `epic-35-retro-2026-08-19.md` and confirm every action item is done, carried with an owner, or explicitly closed. Known state at planning time: the `epic35` → wave-4 → `main` merge is DONE (`60be515`); beta distribution (#3) is IN PROGRESS and is the channel that produced this epic's trigger; npm publish (#4) and the `34-8-CR-1` re-evaluation (#5) remain post-beta.
- **AC 36.0.2** - Confirm `main` at `9cfa7af` (or later) is the base and that Epic 35's commits are reachable from the new wave-5 feature branch before any Epic 36 code lands. If the L-1 branch decision was not executed, HALT and escalate.
- **AC 36.0.3** - Triage Epic 35's carried ledger (state after the Epic 35 retro: **0 HIGH / 26 MEDIUM / 95 LOW = 121 open**; the ledger's final line says 202 distinct / 80 terminal, but the gate inventory derives **201** distinct — the slip originates at L2712's "192 + 3" where only two IDs were added; correct it in the write-back with a Rule #51 recount). Record the Rule #37 consecutive-re-deferral count per batch. **The ≥3 trigger FIRES**: 48 items (5 MEDIUM · 43 LOW) entered this gate at count 2 (the Epic 35 gate's recorded forward obligation, strict reading per `35-0-CR-C`) and re-deferral is NOT allowed — `34-5-R2/R3/R4` INCLUDE → Story 36.1 (AC 36.1.12), the other **45** INCLUDE → Story 36.3. The 36 count-1 items (Stories 34.6 · 34.7 · 34.8 review residuals, 7 MEDIUM · 29 LOW) and the 37 Epic-35-era items (count 0, 14 MEDIUM · 23 LOW) are re-deferred to counts 2 and 1 respectively, with the Epic 37 forward obligation (36 items reaching count 2) recorded. `34-6-CR-20` sub-item (b) is escalated on this epic's evidence and assigned to Story 36.1 (AC 36.1.6); the row's remaining open sub-items (a)/(c) stay LOW in the Story 34.6 batch ((d)/(e)/(f) were corrected in the Story 34.6 review pass, per the row's own rationale cell). Ledger-hygiene anomalies the inventory found (the distinct-count slip; `35-1-CR-28`'s non-rendering row; `35-4-DEV-1`'s in-place severity raise vs its section tally) are corrected in the write-back; fold anomalies (`34-1-R15`, `34-1-R8`, `34-6-CR2-8`, `34-2-R10`) are recorded for Story 36.3 / later triage, not silently merged. *(Code review 2026-09-10, `36-0-CR-E`/`-L`: "(a)/(c)/(e)" corrected to "(a)/(c)"; `34-2-R10` added to the fold list.)* *(Amended in place 2026-09-10 at the 36.0 gate: the planning-time text named a "`34-6-CR-10`…`-20` batch at count 1" — wrong, `-10`/`-11` are resolved and the real Story 34.6 batch is 19 items — raised the whole `34-6-CR-20` row to MEDIUM, and omitted the 48 count-2 items entirely.)*
- **AC 36.0.4** - Rule #57 machinery armed for every review in this epic: bounded-close, frozen-diff snapshot, delivery receipts. Epic 35 closed 9/9 non-degraded; hold that bar.
- **AC 36.0.5** - Suite baselines recorded for the epic (from the Epic 35 retro: OS 412 · shared 1326 · dev 712 · data 161 · interop 337 · admin 480 · all 129) and re-measured at pickup with per-package standalone runs (the `35-1-DEV-1` turbo-parallel flake is still environmental). *(Code review 2026-09-10, iteration 2, `36-0-CR-Z`: the figures above are quoted from the retro; the re-measured Epic 36 baselines live in `deferred-work.md` → "Epic 36 retro-review gate" → "Suite baselines". Admin's is **486** — the retro's 480 is the stale Story 35.4 close figure and Story 35.5 added 6 (`36-0-CR-O`) — and ops **348** is a new baseline the retro did not report.)*

### Story 36.1: MEDIUM - `iris_execute_tests` Running-Result Contract, Correlation Handles, Caller-Controlled Wait Budget

**Added 2026-09-10 (correct-course, beta feedback).** Reported from the OcuPilot project's use of the deployed `iris-dev` server; analyzed live against `ocupilot-iris` (HSCUSTOM) and the default HSCUSTOM instance. Full evidence: `docs/bugs-2026-09-10.md`. **Pure TypeScript** — no ObjectScript handler change, so NO bootstrap regen; `BOOTSTRAP_VERSION` must NOT move (`e1168c1ebe56`). Prove that.

- **AC 36.1.1** - Root cause confirmed at `packages/iris-dev-mcp/src/tools/execute.ts:137` (`TEST_POLL_TIMEOUT = 120_000`, unchanged since the `/work` rewrite `82a5716`), `:328` (the `Location` job id is captured and never returned), `:359-391` (the poll loop — correct since `2ca6c3f`, keep its accumulate-every-drain shape byte-for-byte; the `34-5-R3` fix (AC 36.1.12) is sanctioned at `resultKey`'s definition `:356-357`, just before the loop and called inside it at `:378`, and at the row filter `:417`, after it — that fix itself changes no line inside `:359-391`; the only additions inside the loop are the per-iteration run-index read AC 36.1.5 requires and, if chosen, AC 36.1.7's injectable clock (`:359`/`:390`), and neither alters how each drain is collected, keyed and finalized) and `:393-398` (expiry → `isError: true`, no `structuredContent`, no handle). Evidence alignment recorded: run 242 started 15:56:36 (finish − duration), the client error fired ≈15:58:36 (+120 s), and run 243 was re-submitted at 15:58:49. *(Amended at the Story 36.0 gate, 2026-09-10 — the `34-5-R3` sanction — and at its code review: `36-0-CR-G` located the edits precisely; iteration 2, `36-0-CR-R`, scoped "changes no line inside `:359-391`" to the `34-5-R3` fix, which as first written contradicted AC 36.1.5's per-iteration read and AC 36.1.7's clock seam.)*
- **AC 36.1.2** - Probe-first (#16), BEFORE coding, results recorded verbatim in Dev Notes (they also seed Story 36.2's design — Rule #52 seam): (a) **when** `^IRIS.TempAtelierAsyncQueue(id,"unittest","id")` becomes readable relative to the `POST /work` response — it is set inside the worker AFTER class load/compile (`%Api.Atelier.v8:730`), so the first poll may precede it; (b) whether the run index node is still readable on the poll that observes completion or already killed (`v8.cls:423` kills the whole `(id)` subtree on that poll) — this decides the capture strategy in AC 36.1.5; (c) `GET /work/{id}` on an ABANDONED, FINISHED job (use one of the 10 orphans on `ocupilot-iris` — note the GET consumes the node, one shot per job): does `$SYSTEM.WorkMgr.Attach` on the hours-stale token succeed and does the poll drain the full result? (d) `GET /work/{id}` on a job abandoned mid-run and re-polled after completion — does the remainder drain? (e) `DELETE /work/{id}` (`CancelAsync`) on a RUNNING unittest job — does the worker observably stop (`%UnitTest_Result` row absent/partial; `$D(^UnitTest.Result(idx))`)? (f) live-confirm `$D(^UnitTest.Result(idx))` = `10` while a run is executing and `11` after `SaveResult` (in-flight detection without touching the queue). (c)–(f) are 36.2's design inputs; 36.1 records them and builds nothing on them.
- **AC 36.1.3** - **Running-result contract.** On wait-budget expiry with a job that is still running (`Retry-After` still present on the last poll), the tool returns `isError: false` and a `structuredContent` whose top level is `{ status: "running", jobId, runIndex, runIndexSource, elapsedMs, timeoutMs, target, level, namespace, partial: { total, passed, failed, skipped, details }, hint }`. Counts appear ONLY under `partial` (clearly the drained-so-far subset — never a top-level `total` a consumer could mistake for a final count, the `2ca6c3f` under-report class). The `text` content leads with an unmistakable first line (e.g. `TEST RUN STILL EXECUTING — not finished, not failed. jobId=… runIndex=…. Do NOT re-submit.`) and `hint` names the re-attach routes: the Story 36.2 companion tool once it ships, and the route available TODAY in every preset — `iris_global_get` on `IRIS.TempAtelierAsyncQueue(<jobId>,"unittest","id")` for the run index, then `iris_sql_execute` against `%UnitTest_Result.TestInstance/TestCase/TestMethod/TestAssert` filtered by that `InstanceIndex` (never `MAX()`). `isError: false` follows the suite convention ratified at the Epic 35 retro (`35-6-CR-1`: partial/ongoing state lives in `structuredContent` without `isError`); the story's Dev Notes state this choice explicitly for review.
- **AC 36.1.4** - **`timeout` parameter (additive, E-1).** Optional positive number of SECONDS; explicit arg > operator env `IRIS_TEST_TIMEOUT` (seconds, parsed exactly like `IRIS_SQL_TIMEOUT` in `packages/shared/src/config.ts:155-169`, stored pre-converted) > default `120`. A documented hard upper cap (recommend `3600`) is clamped with an annotation in the response (the `IRIS_SQL_MAX_ROWS` `rowsCapped` precedent). The Zod description states plainly that MCP clients impose their own `tools/call` ceilings (TS SDK default 60 s; several clients 60 s–2 min, not all configurable) so a long synchronous wait may be abandoned upstream, and that the running result + re-attach is the robust route. Rule #59: prove the knob is NOT inert — `timeout: 1` against a slow class yields `status:"running"`; the default yields `status:"completed"` for a fast class; `IRIS_TEST_TIMEOUT` alone changes the observed budget.
- **AC 36.1.5** - **Handles on EVERY path.** The completed envelope gains additive `status: "completed"`, `jobId`, `runIndex`, `runIndexSource`; existing fields (`total`, `passed`, `failed`, `skipped`, `details`) stay byte-identical (Rule #19). `runIndex` capture strategy follows probe (a)/(b): read the queue node via the existing ExecuteMCPv2 `/global` GET route on each poll iteration until captured; if the run completed before capture (fast runs — the final poll kills the node), fall back to the `^UnitTest.Result` counter read BEFORE queueing vs AFTER completion — delta exactly 1 ⇒ `runIndex = after`, `runIndexSource: "counter"`; any other delta ⇒ `runIndex: null`, `runIndexSource: null` with a `runIndexNote` naming the ambiguity. NEVER derive it from `MAX(InstanceIndex)`. The zero-result guard envelope (`zeroResultGuardResponse`) also carries `jobId`/`runIndex` when known.
- **AC 36.1.6** - **Every early return carries `structuredContent`** — `no job ID` (`execute.ts:329-334`), the former `timed out` (now AC 36.1.3), and the `IrisApiError` catch — routed through ONE shared envelope helper so shapes cannot diverge (the `zeroResultGuardResponse` precedent). This closes ledger item **`34-6-CR-20` (b)** in full: sub-item (b) RESOLVED, recorded as a sub-item line — the ROW stays OPEN (LOW) for sub-items (a)/(c) (the Story 36.0 gate did not split it), so NO row-level `**RESOLVED**` row is appended (the ledger reads an ID's status from its last row; that would silently terminate (a)/(c)) and the Rule #51 recount shows the open count unchanged. Mechanically: no ledger table row whose first cell is the bare ID `34-6-CR-20` may carry a bold `**RESOLVED` / `**CLOSED` marker anywhere on it (the row-anchored parser matches such a row to the ID and reads the whole item as terminal); write the sub-item line as prose, or as a table row whose first cell is `34-6-CR-20 (b)`, which the parser does not match. *(Amended at the Story 36.0 code review, 2026-09-10, `36-0-CR-E`: first written as "disposition RESOLVED, ledger row updated with a Rule #51 mechanical recount"; iteration 2, `36-0-CR-V`: the sub-item-line format made mechanical.)*
- **AC 36.1.7** - **Tests.** Introduce a testability seam for the budget/clock (an injectable `now`/`sleep` or the first `vi.useFakeTimers` use in the repo — record which, and why) so the running branch is pinned WITHOUT burning wall-clock time. Pin the exact `running` envelope shape, the `timeout`/env/default precedence, the cap clamp, the counter-fallback for `runIndex` (delta 1 vs. delta >1 — both fakes must be shapes the real API returns, #54), and the shared-helper shape on all early returns. Rule #48/#59 mutation evidence: revert the running-result branch to the old terminal error → the pin goes RED; restore → GREEN. The three existing poll-loop tests (`execute.test.ts:1000/1044/1078`) pass with their test bodies and ASSERTIONS byte-identical — their mock plumbing MAY be made path-aware (route GETs by URL so AC 36.1.5's counter/queue-node reads never shift the poll-response queue) — and are mutation-proven to still pin the `2ca6c3f` accumulate-every-drain regression (reverting to first-drain-only and to last-drain-only each turns them RED); and a `toEqual` pin of the pre-feature completed envelope minus the additive fields fails on any drift (Rule #19 mechanical proof). *(Amended at the Story 36.1 code review, 2026-09-11, per the Project Lead's ruling on ledger `36-1-QA-2` (AC 36.1.5 ↔ AC 36.1.7 tension — AC 36.1.5 wins): first written "pass UNCHANGED", which the implementation could satisfy only by gating the counter "before" read and the queue-node read on a second still-running poll — contradicting AC 36.1.5's read-BEFORE-`POST /work` and read-on-each-poll strategy and leaving most fast completed runs without a handle.)*
- **AC 36.1.8** - **Live proof (#22/#26/#34) from the BUILT dist in a fresh Node process, on TWO genuinely different instances** — the default HSCUSTOM profile AND `ocupilot-iris` (the reporter's). Using a disposable `ExecuteMCPv2.Temp.*` test class with a deliberately slow method (`Hang`; delete before commit): `timeout: 5` ⇒ `status:"running"` with `jobId` and `runIndex`; `iris_global_get` on that `jobId`'s `"unittest","id"` node equals the reported `runIndex`; after the run finishes, `%UnitTest_Result.TestInstance` holds exactly that `InstanceIndex` with the expected duration (oracle from reality, #36) and NO second run was created; the SAME class with a sufficient budget ⇒ `status:"completed"` carrying the same handles. Mutation leg: with the fix reverted the same smoke reproduces the reporter's exact `Error: Test execution timed out`. Rule #59 statement names the guarded path for each leg (the tool layer over real HTTP — a curl below the TS layer does not count). Leave the instance at baseline; note in Dev Notes whether the smoke's own orphaned queue node was consumed or left (probe (c)).
- **AC 36.1.9** - **Docs (#43, self-documenting).** `iris_execute_tests`'s Zod `description` drops the "reliable execution" promise and states: the default budget, `timeout` + `IRIS_TEST_TIMEOUT`, the running contract and "do NOT re-submit", the re-attach routes, the client-ceiling caveat, and the concurrency caveat (same-class concurrent runs share instance fixtures AND Atelier predicts the run index before allocation — cross-attribution is possible). `packages/iris-dev-mcp/README.md` (table row `:215` + detail block `:1164-1200`), `tool_support.md:43`, and `CHANGELOG.md` updated; `packages/iris-mcp-all/README.md` checked with a recorded verdict (#56). `deployAndTestClass.ts` / `objectscriptReview.ts` prompts checked for test-execution guidance — if edited, `pnpm gen:skills` regenerates the skills (Rule #18) and `prompt-safety-invariants.test.ts` pins the wording. **Also** correct `iris_doc_compile`'s `async` description (`compile.ts:56-58`): it promises "a job ID for polling" that the tool does not return (`compile.ts:106-125`) — state what it actually returns. Run every documented example (35.5 lesson).
- **AC 36.1.10** - **Seam documented (Rule #52).** Dev Notes name exactly what Story 36.2 owns and 36.1 must NOT build: re-attach by `jobId` (`GET /work/{id}`), read-by-`runIndex` from `%UnitTest_Result`, `cancel` (`DELETE /work/{id}`), in-flight detection, and the `TOOL_PAIRS`/preset registration. 36.1's `hint` may reference the companion tool by name as forthcoming.
- **AC 36.1.11** - Gates: `pnpm turbo run build test lint type-check` green (per-package standalone runs acceptable per `35-1-DEV-1`, substitution recorded); `gen:governance-baseline:check` (`:check` ONLY) exit 0 at frozen `1e62c5ad5bf7`/141/201/60 (E-2); tool counts unmoved and no new action key (E-1, #31); `bootstrap-classes.ts` absent from the diff, `BOOTSTRAP_VERSION` stays `e1168c1ebe56`; changeset added (`@iris-mcp/dev` minor, `@iris-mcp/shared` patch — Lead decision L-3, decided 2026-09-10); Rule #35 count check on the OS suite unaffected (412 `Test*`).
- **AC 36.1.12** - **Gate-assigned ledger items (Story 36.0 triage, added 2026-09-10 — Rule #37: terminal disposition required, re-deferral NOT allowed).** Three Story 34.5 review items at Rule #37 count 2 (a further re-deferral would be their third consecutive) live in exactly the handler this story rewrites, so they terminate HERE rather than in Story 36.3: (a) **`34-5-R2`** — method-level `target` parse (`execute.ts:296`, `target.split(":")`): trim segments and reject more than one colon or an empty class segment with an explicit malformed-target error distinct from the zero-result guard; the Story 34.5-pinned missing-colon and trailing-colon edges (`execute.test.ts` ~L1123/L1363/L1392) keep their pinned behavior unless a contract change is justified in Dev Notes and the pins are updated with it (Rule #19); (b) **`34-5-R3`** — a method named exactly `Test`, BOTH legs the ledger row (L2100) describes: the return leg — row filter from truthiness to `r.method !== undefined`, accumulator key on property PRESENCE (`resultKey` at `execute.ts:356-357`, the filter at `:417`; the sanctioned edits of AC 36.1.1, neither inside the poll loop's lines) — AND the request leg — `toAtelierMethodFilter("Test")` returns `""`, so `methods: [""]` ships and matches nothing (`execute.ts:170-172`, `:298`). Probe-first (#16) whether the Atelier filter can target a method named exactly `Test` at all; if it cannot, that leg lands closed-with-evidence with an explicit, non-silent tool response — fixing the return leg alone is NOT a resolved disposition for the row. The ROW takes ONE row-level terminal marker, appended only once BOTH legs are terminal: `**RESOLVED**` only if both legs are resolved, otherwise the non-resolved leg's `**CLOSED-WITH-EVIDENCE**` / `**CLOSED-BY-DECISION**`, with each leg's outcome named on that row (a split outcome never reads as resolved and never leaves the row open); any per-leg line written before then follows AC 36.1.6's sub-item-line format; (c) **`34-5-R4`** — at `level: "method"`, verify the drained rows' restored names match the requested method and report a mismatch explicitly (the `Validate`/`TestValidate` prefix-aliasing case). Each lands as **resolved** with Rule #48 mutation evidence (revert → RED → restore) and a ledger row update with a Rule #51 recount; if a fix proves wrong-headed on probe (#16), **closed-with-evidence** or **closed-by-decision** with the reason — never re-deferred. *(Amended at the Story 36.0 code review, 2026-09-10, `36-0-CR-F`/`-G`/`-M`: (b) now names the request leg the ledger row describes, and the sanctioned-edit location is stated precisely; iteration 2, `36-0-CR-U`: the row-level marker for a split two-leg outcome defined.)*

### Story 36.2: `iris_test_status` Companion — Re-attach, Read-by-Run-Index, Cancel (seam owner)

**Backlog. Owns the seam named in AC 36.1.10; depends on 36.1's probes (c)–(f) — re-run any that is stale (#16).** This is the epic's ONLY new tool (Constraint E-3).

- **AC 36.2.1** - New tool `iris_test_status` on `@iris-mcp/dev` with `action: "poll" | "cancel"`, inputs `jobId?` (Atelier work id), `runIndex?` (`%UnitTest.Result` index), `namespace?`. Registration is complete in the SAME story: `mutates: "read"` for `poll`, `mutates: "write"` for `cancel` (default-DISABLED — no `defaultEnabled` marker; `annotations.destructiveHint` truthful); explicit disposition in BOTH `core` and `developer` in `presets.ts` per Lead decision L-2 (`developer` include / `core` exclude); `TOOL_PAIRS`: NOT paired (decision recorded in the story); `index.test.ts:23` and `presets.test.ts:56` pins 28→29; `iris-mcp-all` cross-server counts and annotation sweeps (#45) updated; `tool_support.md` row + per-server README entry stating BOTH default states mechanically from `mutates` (#30); the governance key derivation test confirms `iris_test_status:poll` / `iris_test_status:cancel` and that `iris_execute_tests` is untouched (E-1/E-2).
- **AC 36.2.2** - **`poll` semantics, grounded in Story 36.1's recorded probes (b)–(f):** (i) `jobId` for a still-running job (`Retry-After` present) ⇒ 36.1's `status:"running"` shape built by the SAME shared `testRunEnvelope` (never a parallel builder), with handles — the queue node's `("unittest","id")` is read BEFORE any poll that could be terminal (the terminal poll kills the subtree, probe (b)) — and `partial` labelled for what it is: the drain is DELTA, carrying only rows no earlier poll delivered (probe (d)); (ii) `jobId` for a finished-but-undrained job ⇒ the terminal poll consumes the queue node (one-shot, documented) and the COMPLETED envelope is built from `%UnitTest_Result.*` by exact `InstanceIndex` (`runIndexSource:"result-table"`), NOT from the drained rows alone — an earlier call (normally 36.1's own `running` response) may already have drained some rows, which never reappear (probe (d)); if no run index is obtainable, the drained rows are returned with an explicit incompleteness note; (iii) `jobId` unknown / already consumed (Atelier 404) ⇒ fall back to `runIndex` when supplied, else a clear not-found result saying the job was already consumed or never existed and to pass `runIndex`; (iv) `runIndex` alone ⇒ `completed` via the SQL path when the run FINISHED (`TestInstance.DateTime` non-empty ⇔ `$D(^UnitTest.Result(idx))=11`, probe (f)); an UNFINISHED run ⇒ `status:"unfinished"` — the result table cannot distinguish still-running from cancelled/crashed (probe (e): a cancelled run stays at `$D=10` forever) — with a note to poll by `jobId` for an authoritative answer; interim rows appear only under `partial` and are NEVER reported as passes (mid-run `TestMethod` rows read `Status 1` before the method finishes — the trap the Story 36.1 review found in the manual SQL); (v) `jobId` whose queue node is gone AND whose run is unfinished ⇒ `status:"abandoned"` (no live Atelier job references it — cancelled, crashed, or its worker died); (vi) neither handle ⇒ validation error. `MAX()` is never used anywhere. The SQL-path completed envelope is shape- AND value-identical to 36.1's drain-path completed envelope for the same run (the `Test` prefix `fromAtelierMethodName` restores on the drain path equals the real method name on the SQL path) — pinned by a LIVE equality test. *(Amended in place 2026-09-11 at Story 36.2 creation, Rule #42: the planning text said a finished-but-undrained `jobId` yields "the full completed envelope" from the drain, and that `$D(...)=10` means "running" — contradicted by Story 36.1's recorded probes (d) (delta drain: earlier-drained rows never reappear) and (e) (a cancelled run stays at `$D=10` forever).)*
- **AC 36.2.3** - **`cancel` semantics** follow probe (e) exactly — the story states what "cancelled" observably means on this instance (worker stopped / `%UnitTest_Result` row absent or partial) and returns that observation, never an assumed success. Governance-disabled by default; the live leg runs under an explicit `IRIS_GOVERNANCE` override and restores it. **Probe-first the HTTP route itself (#16):** Story 36.1's probe (e) cancelled through a direct `%Api.Atelier.v8:CancelAsync` wrapper, never over HTTP — confirm `DELETE /api/atelier/v{n}/{ns}/work/{id}` is routed and behaves identically before building on it. Cancelling a job that already FINISHED but was never drained discards the queue node without returning rows — read the node's run index BEFORE the `DELETE` and report that the results are preserved at that `InstanceIndex`. *(Amended in place 2026-09-11 at Story 36.2 creation, Rule #42/#16.)*
- **AC 36.2.4** - **Live round-trip capstone (Rule #49 shape) in the DEFAULT suite (#21), armed like `epic35-defect-gate.test.ts`:** submit a disposable slow class via `iris_execute_tests` with `timeout: 5` ⇒ `running` + `jobId` + `runIndex` → `iris_test_status poll` by `jobId` while running ⇒ `running` → wait → `poll` ⇒ `completed`, whose `details` EQUAL the `%UnitTest_Result` SQL for that `InstanceIndex` (oracle from reality, #36) → the queue node is gone → `poll` by `runIndex` alone still returns the identical completed envelope (SQL path) → cancel leg on a second submission. Every leg is proven RED by breaking the thing it guards on the path it guards (Rule #59), with the path named. Second-instance smoke on `ocupilot-iris` (#34).
- **AC 36.2.5** - **Docs rollup for the epic (#43 enriches, never first-documents):** `iris_execute_tests`'s `hint` and description now name the shipped companion; README/`tool_support.md`/CHANGELOG; the `docs/bugs-2026-09-10.md` record gains a "Resolved in Epic 36" footer; `check-epics-sync.mjs` reports 0 unexpected absences / 0 orphans for epics 1–36.
- **AC 36.2.6** - Gates as AC 36.1.11, plus: `assertGovernanceClassification` and `assertPresetCoverage` pass at construction (they THROW on omission — a green construction is the proof); `gen:governance-baseline:check` exit 0 at the frozen hash (new keys are governed by `mutates`, never absorbed into the baseline — Rule #23); changeset (`@iris-mcp/dev` minor).

### Story 36.3: Rule #37 Ledger Burn-Down — 45 Epic-33/34-Era Items at Rule #37 Count 2 (added 2026-09-10, retro-review gate)

**Runs LAST in Epic 36** (Project Lead decision 2026-09-10: 36.0 → 36.1 → 36.2 → 36.3). Mandate: Rule #37 — the Story 36.0 gate found **48** carried items at Rule #37 count 2, where a further re-deferral would be the third consecutive (the Epic 35 gate's recorded forward obligation, strict reading per `35-0-CR-C`; 17 of the 45 here are the Epic-33 `@iris-mcp/client-config` batch); three of them (`34-5-R2/R3/R4`) terminate in Story 36.1 (AC 36.1.12) because they live in the handler it rewrites; the remaining **45** terminate here. Scope decision (Project Lead, 2026-09-10): the mandatory 45 ONLY — the 36 count-1 Story 34.6/34.7/34.8 residuals are re-deferred to count 2 at the 36.0 gate and are NOT in scope. Precedent shape: Stories 22.1 / 26.4 / 29.3 / 32.3. Not a service-introducing story (cleanup/defect-disposition); no Integration AC required.

- **AC 36.3.1** - TERMINAL disposition for EVERY one of the 45 items, each landing in exactly one of **resolved / closed-with-evidence / closed-by-decision** — re-deferral is NOT an allowed outcome: `@iris-mcp/client-config` batch (17 LOW: `33-1-R1..R4`, `33-5-L1..L11`, `33-5-R1..R2`); Epic 34 carried MEDIUM (5: `34-1-R5`, `34-1-R8`, `34-2-R4`, `34-2-R5`, `34-3-R3`); Story 34.4 review (6 LOW: `34-4-R2`, `34-4-R5`, `34-4-R6`, `34-4-R7`, `34-4-R8`, `34-4-R9`); Story 34.5 review remainder (1 LOW: `34-5-R5`); Epic-34 Stories 34.0–34.3 residuals (16 LOW: `34-0-R1/R2`, `34-1-R10/R11/R13/R14/R15/R16`, `34-2-R6/R7/R10`, `34-3-R5..R9`). `17 + 5 + 6 + 1 + 16 = 45`. The roster is the 36.0 gate's mechanically-derived list — re-derive it from `deferred-work.md` at pickup and reconcile any difference before dispositioning (#51/#56).
- **AC 36.3.2** - Rule #48 bar on every "resolved" code fix: LIVE proof on the real surface or MUTATION evidence (revert → RED → restore). A green suite is not evidence — these items were deferred precisely because the suite was blind there.
- **AC 36.3.3** - Rule #16 probe-first on every item whose suggested resolution embeds an unverified claim — explicitly including the gate-flagged suspected partial overlap (`34-2-R4` vs Story 34.6's 1000-node byRef cap, `BYREFNODECEILING` at `src/ExecuteMCPv2/Utils.cls:34`) and the recorded fold anomalies (`34-1-R15` recorded as folded into `34-2-R5` yet still counted; `34-1-R8`'s fold reference names a non-matching item — stated at L1975, in `34-2-R5`'s own row L1997, and in `34-2-handler-capture-byref-20args.md:200`; `34-2-R10` recorded as folding into `34-1-R14` yet both still counted). Each anomaly resolves with evidence: a genuine duplicate closes-with-evidence citing its survivor; a mis-recorded fold is corrected in the ledger. **Cross-batch overlap:** `34-2-R5` and the out-of-scope `35-2-CR-5` (ii) (Story 35.2 DEFER batch) describe the same `Command.cls` redirect defect, and `35-2-CR-5` asks for one cross-cutting redirect discipline (`Command.cls`/`Analytics.cls`/`UnitTest.cls`, see `35-2-DEV-1`) — scope stays the mandatory 45, but whatever this story does to `Command.cls` for `34-2-R5` is recorded against `35-2-CR-5` (ii) too, so no open row describes code that no longer exists. Disposable probe artifacts are deleted before commit. *(Amended at the Story 36.0 code review, 2026-09-10, `36-0-CR-H`/`-L`: the fourth fold anomaly, the two further `34-1-R8` citations, and the cross-batch overlap added.)*
- **AC 36.3.4** - Batch decisions made ONCE, not per item: the 17-item `@iris-mcp/client-config` batch gets a single recorded policy (e.g. resolve the substantive subset, close the remainder by decision with rationale); the five classmethod-fidelity MEDIUMs are decided together against the one ObjectScript handler they share (`Command.cls`/`Utils.cls`).
- **AC 36.3.5** - The full disposition table is mirrored into `deferred-work.md` with per-item evidence references; every summary tally is derived MECHANICALLY (grep/awk over the disposition column) and cross-checked against any prose count before close (#51).
- **AC 36.3.6** - Gates: per-package standalone suites green (`35-1-DEV-1` substitution recorded); `gen:governance-baseline:check` (`:check` ONLY) exit 0 at frozen `1e62c5ad5bf7`/141, live/post-foundation 203/62 (E-2); no new tool and no new action key — tool counts unmoved from Story 36.2's close (#31); any bootstrapped `.cls` edit (the classmethod MEDIUMs are ObjectScript-side) regenerates the embed IN THIS STORY with `BOOTSTRAP_VERSION` from→to recorded (#24); OS suite `total` vs mechanically-counted `Test*` (#35); changeset for any shipped package that changes. *(Amended at the Story 36.3 code review, 2026-09-11, Rule #42: the governance figures read "141/201/60" — stale since Story 36.2 added its two `iris_test_status` keys (live 203, post-foundation 62); the frozen hash and 141 are unchanged. Not a regression.)*

### Story 36.4: HIGH - `/global` Subscript Injection — Read Tool Executes Code, Read-Only Preset Bypass (added 2026-09-11)

**Runs AFTER Story 36.3** (Project Lead decision 2026-09-11). Source: ledger `36-2-CR-1` (HIGH, found and live-verified at the Story 36.2 code review; pre-existing since the `/global` route shipped). `ExecuteMCPv2.REST.Global:BuildGlobalRef` (`src/ExecuteMCPv2/REST/Global.cls:219`) wraps each non-numeric subscript piece in `"…"` without doubling an embedded `"`, and the handlers evaluate the result by indirection — `$Get(@tRef)`/`$Data(@tRef)` (`:39-41`, `iris_global_get`), `Set @tRef` (`:98-102`, `iris_global_set`), `Kill @tRef` (`:148-149`, `iris_global_kill`). A quote that breaks out of the literal runs as ObjectScript: `iris_global_get` — READ-classified, default-enabled and therefore allowed even under `IRIS_GOVERNANCE_PRESET=read-only` — executed `$Increment(^CRProbe362Side)` live. Under default governance `iris_execute_command` already permits code, so the concrete damage is a **bypass of the read-only preset and of any policy that disables writes but leaves reads enabled**. Not a service-introducing story; Constraint E-1 holds (no new tool, no new action key); this story DOES change a bootstrapped class, so `BOOTSTRAP_VERSION` moves (Rule #24).

- **AC 36.4.1** - Reproduce FIRST, on the real tool path: from the BUILT dist in a fresh Node process (or a real stdio MCP server), drive `iris_global_get` / `iris_global_set` / `iris_global_kill` with the `36-2-CR-1` payload against a disposable global and record the observed side effect (RED evidence), including one run under `IRIS_GOVERNANCE_PRESET=read-only` through the real governance gate. Audit (#56) every other place `src/ExecuteMCPv2/**` evaluates caller-influenced text by indirection or `Xecute` (grep `@`, `Xecute`, `$Xecute`, `$Name(@`) and report the result even if clean.
- **AC 36.4.2** - Fix: caller text is NEVER evaluated. Build the node reference from a parsed subscript list — `$Name` over a local subscript array, or an equivalent that binds each subscript as a VALUE — so a string subscript containing quotes, `_`, `$`, `@`, `(`, `)` or control characters is stored and addressed as literal data. The global name is validated against the ObjectScript global-name grammar (the forms the tool documents today; anything else — extended references, `^|…|`, embedded code — is rejected with a clear error). `get`, `set` and `kill` share the one builder.
- **AC 36.4.3** - Rule #19 back-compat: every documented subscript form (numeric, quoted string, multi-level, the per-tool README examples) resolves to the byte-identical node as before — the existing `ExecuteMCPv2.Tests.GlobalTest` cases pass UNCHANGED (they pin `BuildGlobalRefPublic`), plus new cases for the payload shapes. The TypeScript `subscripts` parameter contract is unchanged.
- **AC 36.4.4** - Security pins proven RED→GREEN on the path they guard (Rules #48/#59): live injection payloads (quote breakout, `_` concatenation, `$Increment`, nested `@`, `^|"%SYS"|` namespace escape, control characters) through all three tools over real HTTP — each observed to have a side effect on the unfixed build and NONE after (the payload is addressed as a literal subscript or rejected); the read-only-preset leg included. A permanent default-suite live test, armed like the epic gates, pins at least the `iris_global_get` read-only-bypass case.
- **AC 36.4.5** - Bootstrap and gates: `pnpm run gen:bootstrap` in this story with `BOOTSTRAP_VERSION` from→to recorded (Rule #24); bootstrap rosters unchanged (#39); OS suite `total` vs mechanically-counted `Test*` (#35); per-package standalone suites; `gen:governance-baseline:check` (`:check` ONLY) exit 0 at frozen `1e62c5ad5bf7`/141, live/post-foundation 203/62 (E-2); tool counts unmoved (#31); no new action key (E-1). *(Figures corrected at the Story 36.3 code review, 2026-09-11, Rule #42: this AC was drafted with the pre-Story-36.2 "141/201/60".)*
- **AC 36.4.6** - Docs + ledger: CHANGELOG `### Security` entry (what was exposed, since when, and that the read-only preset was bypassable); per-server README note wherever the subscript contract is described; ledger `36-2-CR-1` → **RESOLVED** with live evidence and a Rule #51 recount; changeset (patch on the package that ships the bootstrap, plus `@iris-mcp/dev` if its docs change).

**Out of scope for Epic 36**: wiring the SDK `extra` argument (`signal`, `sendNotification`, `_meta.progressToken`) into `ToolContext` so long tool calls can emit `notifications/progress` — a `McpServerBase` change affecting all five servers, recorded as architecture note L1 and a ledger candidate, not a story; the InterSystems-side run-index prediction race (`%Api.Atelier.v8:730` vs `%UnitTest.Manager:2833`) — documented as a caveat only; the export tool's dead `ctx.signal`/`ctx.sendProgress` probes (`export.ts:200-214/484-491`) — ledger candidate; the npm publish (post-beta, Project Lead action).

## Epic 37: Beta Feedback Remediation — Startup Resilience With an Unreachable Default Profile (added 2026-09-16)

**Goal**: An unreachable IRIS instance is a per-profile, per-call condition, never a process-level fatal. Every server in the suite starts and serves calls against every reachable profile even when the reserved `default` profile's instance is down; a call against the unreachable profile returns the standard structured connection error; and the profile recovers on its next call once reachable — no restart required. Invalid configuration remains fail-fast at startup.

**Context**: Second beta-feedback defect (verbal, 2026-09-16, relayed by the Project Lead): "the MCP server fails to start if the default server is down but the other registered servers are up." Confirmed by source reading and by an empirical run of the built `iris-dev-mcp` dist with `default` pointed at a closed local port (`127.0.0.1:9`) plus an `IRIS_PROFILES` entry: exit code 1, `[ERROR] IRIS health check failed: …`, no transport connect, the second profile never probed. Root cause: `McpServerBase.start()` (`packages/shared/src/server-base.ts:2026-2034`) calls `process.exit(1)` when the eagerly-created `default` client fails `checkHealth`, before the transport connects (`:2090`); non-default profiles are established lazily (`getOrCreateClient` `:2166` → `establishProfile` `:2220`) and already have the desired semantics — retryable first touch (AC 14.2.8, `ProfileClientRegistry.drop` `profiles.ts:708`) surfaced by `handleToolCall` (`:1506-1531`) as `Could not connect to server profile "<name>": …` with `isError: true`. The asymmetry is written down: "only the default profile's startup failure is fatal" (`:2141`); it is a carried-over single-server behavior from Epic 14 decision D1 (`architecture.md:396`) / Story 14.1 (commit `213756b`), never re-examined once profiles existed. Full evidence, the four fix options and the Lead decisions: `docs/bugs-2026-09-16.md` and `sprint-change-proposal-2026-09-16-default-profile-outage.md`. Architecture record M1 (added with this epic) fixes the principle: invalid config fails fast; an unreachable peer never does.

**Constraint F-1 (no governance or tool-surface change)**: Story 37.1 adds NO tool, NO action key, NO schema field and NO env var. It is pure TypeScript in `@iris-mcp/shared` (`server-base.ts`, `profiles.ts`, tests, docs). Tool counts do not move (#31); `GOVERNANCE_BASELINE` stays frozen at `1e62c5ad5bf7`/141 and the live/post-foundation counts stay 203/62 — verify with `gen:governance-baseline:check` ONLY (#23/#25). No ObjectScript change, so `BOOTSTRAP_VERSION` must NOT move from its Epic-36-close value (`2159ec9e6f69`, Epic 36 retro §6) — prove it (`bootstrap-classes.ts` absent from the diff).

**Constraint F-2 (Rule #19 on the SUCCESS path)**: with `default` reachable, `start()`'s fetch sequence (health `HEAD`, version `GET`, the custom-REST bootstrap probe when `needsCustomRest`) and its `profileMeta` seeding are byte-identical to today; the existing eager-establishment pins (`server-base.test.ts:728`; `server-param.test.ts:340`; `server-param-integration.test.ts:357`; `governance-enforcement.test.ts:285`) and every one of the 38 test files carrying a local `stageDefaultStartup` helper pass UNMODIFIED. Only the failure path changes.

**Constraint F-3 (fail-fast stays fail-fast for CONFIG)**: the other `process.exit(1)` paths in `start()` — audit-log configuration (`:1995`), unwritable audit directory (`:2011`), malformed `IRIS_GOVERNANCE`/`IRIS_GOVERNANCE_FILE`/`IRIS_GOVERNANCE_PRESET`/`IRIS_PROFILES`/`IRIS_TOOLS_PRESET`, missing `IRIS_USERNAME`/`IRIS_PASSWORD` — are untouched. Existence of the `default` profile is still required; this epic is about reachability only.

**Branching (Rules SC-1 / SC-2; Project Lead decision L-1, 2026-09-16)**: `epic37` is cut DIRECTLY off `main` (`2ed83ff`; identical tree to the wave-5 tip `63bf908`); the planning-artifact commit (this proposal) is the first commit on `epic37`. At the SC-1 prompt name the EXISTING `feature/feature-wave-5-beta-feedback`; SC-2 finds `epic37` present and checks it out; at close merge `epic37` → wave-5 → `main`. Ticketless convention per `_bmad/custom/branch-naming.yaml` (`epic_pattern: epic{N}`, `ticket_required: false`); the ACTIVE marker comment in that file is updated in the same change.

**Gate and Rule #37 (Project Lead decision L-5, 2026-09-16 — a recorded exception, never a silent one)**: this epic carries ONE story. The conventional `37.0` retro-review gate is SKIPPED by Lead direction at epic-cycle kickoff — the command otherwise creates it whenever the prior retro exists or the ledger has open items (`.claude/commands/epic-cycle.md:270-274`, `:399`; both are true: `epic-36-retro-2026-09-11.md` exists and the ledger carries 1 HIGH / 24 MEDIUM / 62 LOW = 87 open). Consequence: NO triage event occurs in Epic 37, so no item's Rule #37 count moves here. The Epic 36 gate's forward obligation (`deferred-work.md:2939` — 36 items at count 2: Story 34.6 batch 19 `34-6-CR-9`, `-12…-20`, `34-6-CR2-7…-15`; Story 34.7 batch 10 `34-7-QA-1`, `34-7-CR-1…-9`; Story 34.8 batch 7 `34-8-CR-1…-7`; including `34-8-CR-1`'s named beta trigger and the `34-6-CR2-8`↔`34-6-CR-15` fold / `34-6-CR-17` stale-open anomalies) transfers UNCHANGED to the **Epic 38** gate, where a further re-deferral would be their third consecutive and the 37 Epic-35-era items at count 1 also reach count 2 (73 items at count 2 there). Under the strict reading applied at the 36.0 gate (`35-0-CR-C`) this is a Lead-owned exception to Rule #37, taken so the beta user's fix ships with nothing in front of it. Epic 36 retro action items (#4 npm publish, #5 `34-8-CR-1` trigger, the external carries, the `36-4-CR-1` HIGH deferred by decision with its interim mitigation) transfer unreviewed to the Epic 38 gate. Recorded identically in the proposal, in `sprint-status.yaml`, and in a dated line at the end of `deferred-work.md`.

### Story 37.1: MEDIUM - Default-Profile Outage Must Not Take Down the Server — Degrade and Retry Instead of `process.exit(1)`

**Added 2026-09-16 (correct-course, beta feedback).** Framework story in `@iris-mcp/shared`; affects all five servers identically. Full evidence: `docs/bugs-2026-09-16.md`. **Pure TypeScript** — no ObjectScript change, so NO bootstrap regen; `BOOTSTRAP_VERSION` must NOT move (`2159ec9e6f69`). Prove that. The shared IRIS instance is in use by other projects: an outage is ALWAYS simulated with a closed local port (`IRIS_HOST=127.0.0.1 IRIS_PORT=9`), never by stopping the instance; traffic to the real instance is read-only (`HEAD`/`GET`, `iris_server_info`). Semantics per Lead decision L-2: non-fatal everywhere, single-server installs included.

- **AC 37.1.1** - Root cause confirmed at `packages/shared/src/server-base.ts:2023` (eager `getOrCreate(DEFAULT_PROFILE_NAME)`), `:2026-2034` (`checkHealth` → `process.exit(1)`), `:2037-2043` (negotiation), `:2049-2072` (bootstrap), `:2082-2085` (`profileMeta.set(DEFAULT_PROFILE_NAME, …)`), `:2090` (transport connect — reached only after the above). Evidence recorded: the closed-port run (exit 1; no connect line; second profile never probed).
- **AC 37.1.2** - Probe-first (#16/#47), BEFORE coding, recorded in Dev Notes: (a) confirm `ProfileClientRegistry.drop` (`profiles.ts:708`) is safe for `default` (no special-casing) and that `getOrCreate` re-creates it from the registry's synthesized default (`profiles.ts:424`); (b) confirm `establishProfile` (`:2220`) handles `profile.name === "default"` without change — its `attemptProfileBootstrap(profile, …)` passes the `IrisProfile` (which spreads the full `IrisConnectionConfig`) where `start()` passed `this.config`, so the bootstrap inputs are equivalent; (c) enumerate every reader of the private `atelierVersion` field (`:381`) — only the startup log line and the eager bootstrap — and decide, recording why: sync it in `establishProfile` when `profile.name === DEFAULT_PROFILE_NAME`, or leave it log-only with `profileMeta` as the sole source of truth for calls; (d) read the MCP `instructions` string in `server-base.ts` and the `Fatal:` catch in each server's `index.ts` for wording that assumes the default is reachable.
- **AC 37.1.3** - **Fix (option A; L-2).** In `start()`, on `checkHealth(defaultClient)` rejection: log at ERROR the existing message PLUS one line stating that startup continues, that tools targeting the `default` profile will return a connection error until it is reachable, and that it recovers automatically; `this.clients.drop(DEFAULT_PROFILE_NAME)`; do NOT set `profileMeta` for `default`; skip negotiation and bootstrap; proceed to connect the transport. Remove the `process.exit(1)` for this case ONLY (F-3). On the success path nothing changes (F-2). The same semantics apply with only `default` registered.
- **AC 37.1.4** - **Startup survives (Rule #21 capstone, unit half).** With the health `HEAD` rejected and ≥1 other profile registered: `start("stdio")` resolves, `process.exit` is NOT called, the transport is connected; the ERROR log names host:port, the reason and the continuation semantics. Same assertion with only `default` registered (L-2).
- **AC 37.1.5** - **Others serve; default degrades then recovers without restart.** After the failed eager attempt: a call with `server:"other"` (fetch mocks: `HEAD` 200 + version) succeeds; a call on `default` while its `HEAD` still rejects returns the EXISTING envelope `Could not connect to server profile "default": …` with `isError: true` (no throw out of the SDK handler, no exit); the client was dropped (`registry.has("default")` false after the failure; a fresh instance on the next attempt); once the `HEAD` resolves, the next call establishes through `establishProfile` (health → negotiation → one-time bootstrap when `needsCustomRest`) and succeeds; bootstrap is attempted exactly once across the recovery; two concurrent first-touch calls on `default` share ONE establishment (`establishing` coalescing, AC 14.2.7 symmetry). Every fake returns a shape the real `fetch`/Atelier API can return (#54).
- **AC 37.1.6** - **Success path unchanged (F-2, Rule #19 mechanical proof).** `server-base.test.ts:558` is the ONLY existing test that changes (it becomes "continues startup, logs, does not exit"); `git diff --stat -- 'packages/*/src/__tests__'` lists that file plus the new test file(s) and nothing else; the eager pins named in F-2 pass unmodified; a `toEqual` pin of the startup fetch-call sequence under a reachable default fails on any drift.
- **AC 37.1.7** - **Gate proven RED on the path it guards (Rules #48/#59).** The AC 37.1.4/37.1.5 tests live in the DEFAULT suite (never an excluded suffix); with the fix reverted (reinstate `process.exit(1)`) they go RED; restore → GREEN. The Rule #59 statement names the path: `McpServerBase.start()` under a mocked-rejecting `fetch`, the same call the real entry points make.
- **AC 37.1.8** - **Live proof from the BUILT dist in a fresh Node process (#22/#26/#34), no shared-instance changes.** `default` → `127.0.0.1:9`; `other` → the real instance (read-only). Over stdio JSON-RPC: `initialize` succeeds; `tools/call iris_server_info {server:"other"}` → result; `tools/call iris_server_info {}` → the `isError` envelope naming `default`; stderr carries the ERROR + continuation lines and `Connected via stdio transport`. Repeat on a SECOND server package (e.g. `iris-ops-mcp`, `needsCustomRest` differs from dev) to prove the framework path, and once with `IRIS_SERVER_MANAGER=auto` if a Server-Manager profile is available locally (source `server-manager` profiles take the same lazy path — record the verdict). Mutation leg: the pre-fix dist reproduces exit code 1. A permanent armed live gate in the default suite (read `epic35-defect-gate.test.ts` for the arming convention first — #47) pins the closed-port-default + reachable-other round trip.
- **AC 37.1.9** - **Docs (#43 self-documenting; #56 enumerate exhaustively, verdict per surface).** `README.md`: Backward Compatibility (`:528-540`) gains a bullet stating the failure-mode change ("startup no longer exits when the `default` instance is unreachable; calls to it return a connection error and recover on their own; invalid configuration still fails fast"), and the Profiles section (`:344-356`) gains one paragraph on per-profile independence at startup; `docs/client-config/README.md` startup-failure guidance near `:30` and the `claude mcp list` note near `:289` ("a running server no longer implies the default IRIS is reachable — call a cheap read, e.g. `iris_server_info`, to check") — the L-4 doc line; `docs/client-config/claude-code.md`, `claude-desktop.md`, `cursor.md`, the five per-server READMEs, `packages/iris-mcp-all/README.md`, the `iris-mcp-launcher` README: checked for startup/health-check claims with a recorded verdict each; `tool_support.md`: no key moves — verdict recorded; `CHANGELOG.md` "Pre-release — <date>" entry under Fixed (since-when anchored: Story 14.1, `213756b`); JSDoc/comments at `server-base.ts:1506-1510`, `:1924-1935`, `:2025-2026`, `:2137-2141`, `:2220-2230` and `profiles.ts:655-665`; the Story 14.1 file is NOT edited (M1 supersedes its clause). Run every documented example.
- **AC 37.1.10** - **Ledger candidates recorded (not stories):** option D strictness knob with its named trigger (L-3); `iris_server_profiles` per-profile reachability (L-4); periodic re-ping (`health.ts` `ping()` is unused by `server-base` today). Each as a LOW row with rationale, Rule #37 count 0.
- **AC 37.1.11** - Gates: `pnpm turbo run build test lint type-check` green (per-package standalone runs acceptable per `35-1-DEV-1`, substitution recorded); `gen:governance-baseline:check` (`:check` ONLY) exit 0 at frozen `1e62c5ad5bf7`/141, live/post-foundation 203/62 (F-1); tool counts unmoved, no new key (#31); `bootstrap-classes.ts` absent from the diff, `BOOTSTRAP_VERSION` stays `2159ec9e6f69`; changeset added (`@iris-mcp/shared` patch — L-6); the OS suite untouched (`total` vs `Test*` count, #35, unchanged).
- **AC 37.1.12** - **Gate duties folded in (no 37.0 in this epic — L-5).** Confirm `epic37` exists off `main` (`2ed83ff` or later) and is the current branch before any code lands (L-1; HALT and escalate otherwise); Rule #57 machinery armed for this story's review (bounded-close, frozen-diff snapshot, delivery receipts — Epic 36 closed non-degraded, hold that bar); suite baselines re-measured at pickup with per-package standalone runs (prior figures in `deferred-work.md` → "Epic 36 retro-review gate" → "Suite baselines", per `36-0-CR-Z`; the `35-1-DEV-1` and `36-4-CR-4` parallel flakes are environmental); the ledger is NOT triaged here — the Rule #37 exception in the epic preamble stands and the Epic 38 gate owns the transferred obligation.

**Out of scope for Epic 37**: existence of the `default` profile (`IRIS_USERNAME`/`IRIS_PASSWORD` remain required at startup — README `:109`, `config.ts:135-141`); a strictness env var restoring fail-fast (ledger candidate with a named trigger, L-3); per-profile reachability in `iris_server_profiles` (ledger candidate, L-4); periodic re-ping / background monitoring; the Rule #37 burn-down of the 36 count-2 items (transferred to the Epic 38 gate — Lead exception L-5, recorded above); `36-4-CR-1` (HIGH bootstrap downgrade — its own pre-publish story in a later epic, per the Epic 36 retro §7 and L-5); the SDK `extra`-argument wiring (Epic 36 carry); the npm publish (post-beta, Project Lead action).

# Competitive Response, Skills Pack & Published Install (Epics 38–42 — added 2026-10-14)

Source: the Project Lead decision record [decision-record-2026-10-14-distribution-and-skills.md](./decision-record-2026-10-14-distribution-and-skills.md) and the competitive teardown [research/competitive-iris-agentic-dev-mcp-tools-gap-analysis-2026-10-14/research.md](./research/competitive-iris-agentic-dev-mcp-tools-gap-analysis-2026-10-14/research.md) (gap IDs `G<n>` resolve in its gap register). See [sprint-change-proposal-2026-10-14-competitive-skills-distribution.md](./sprint-change-proposal-2026-10-14-competitive-skills-distribution.md) for the Lead decisions S-1 to S-4 and L-1 to L-4 cited below. All were approved 2026-10-14 as recommended:

- L-1: one wave branch per group;
- L-2: PHI policy default `redact`;
- L-3: add the read-classified `iris_sql_query`;
- L-4: the new interop tools and the new dev tools join `core`.

The epics run in order **38 → 39 → 40 → 41 → 43 → 42**. Epic 43 (MCP SDK v2 migration) was added on 2026-10-15 by Project Lead decision, after the architecture-spine review found that the MCP TypeScript SDK v2 and specification revision `2026-07-28` had shipped. It runs before Epic 42 so that `1.0.0` publishes on the current SDK line. Epic numbers are labels; the run order above governs.

**Shared by every epic in this wave:**

- **The architecture spine binds every story.** It is `architecture/architecture-iris-execute-mcp-v2-2026-10-14/ARCHITECTURE-SPINE.md` (AD-1 to AD-34, plus its Consistency Conventions). Where a story's text and the spine disagree, the spine wins and the story is amended in place.
- Story numbers start at N.1. N.0 is left free for `/epic-cycle`'s retro-review gate, which inserts it.
- **Branching (L-1).** One wave branch per group, each cut off `main` when its first epic starts:
  - `feature/feature-wave-6-competitive-gaps` for Epics 38–40;
  - `feature/feature-wave-7-skills-pack` for Epic 41;
  - `feature/feature-wave-8-published-install` for Epic 43 and then Epic 42.

  Epic branches are `epic{N}`, per `_bmad/custom/branch-naming.yaml`. At the SC-1 prompt, name the wave branch.
- **Probe before building.** Each story verifies its API claims live before coding (Rules #14/#16/#47) and amends this text in place if a claim is wrong.
- **Classification and visibility.** A new tool or action carries `mutates` (Rule #28) and a visibility disposition in every preset (Rule #53).
- **Bootstrap discipline.** A story that changes a bootstrapped class regenerates the embed in the same story and records `BOOTSTRAP_VERSION` from → to (Rule #24). A new class enters both rosters (Rule #39).
- **Frozen baseline.** `GOVERNANCE_BASELINE` stays frozen at `1e62c5ad5bf7`/141, checked with `:check` only (Rules #23/#25).
- **Live proof.** Endpoint-backed stories smoke the live HTTP route, including one destructive-path refusal (Rule #26). Every gate is proven red on the path it guards (Rule #59).
- **Shared IRIS instance.** Other projects use it, and it is never stopped. Writes go only to disposable `ExecuteMCPv2.Temp.*` classes, tables and namespaces, which the story removes afterwards. Message-body fixtures are synthetic only; a story never reads another project's messages.

## Epic 38: Agent Code Editing & Write Safety (added 2026-10-14)

**Goal:** An agent can read a document by line range, change only the lines it means to change under an expected-text check, and cannot silently drop a class's Storage block. SQL writes can be confined to read-only or capped by rows affected. The suite no longer accepts a transport it cannot run.

**Context:** P1 gaps G1, G2, G5, G21 and G22 (SQL write safety, a story set), and G48 (our own defect), from research recommendations 1, 3 and 5. The competitor's `iris_doc` modes `fragment`, `insert`, `delete_lines` (with a `STALE_CONTENT` guard) and its storage guard are their implementation (research [3]). Their put ignores conflicts. Ours does not (`doc.ts:184,215`), and our line edits keep that check. `iris_sql_execute` runs any DML with no limit; it is a frozen-baseline write, so the `read-only` preset blocks even SELECTs (research [26]; `baseline-classifications.ts:204`).

**Constraints:**

- `iris_doc_edit` is a new write tool enabled by default (Lead decision S-3, extending Rule #32's `defaultEnabled` beyond recovery tooling). It must never be classified `read`, never enter the frozen baseline, and stays blocked under `IRIS_GOVERNANCE_PRESET=read-only`.
- `core`'s 13 runtime tools per server is a guideline, not a hard limit (Project Lead, 2026-10-14). `iris_doc_edit` and `iris_sql_query` join dev `core` (L-3, L-4). Each story records the resulting `core` size and why the tool is everyday-loop. No existing `core` tool is removed.

**Out of scope:**

- Implementing Streamable HTTP. That is a P2 candidate that needs an auth design (S-2).
- Server-side source control (G4, P2).
- Compile-by-wildcard (G6).
- Inline multi-document fetch (G3).
- A storage guard on `iris_doc_load`. 38.3 records it as a candidate with a reopen trigger.

### Story 38.0: Epic 37 Deferred Cleanup

The `/epic-cycle` retro-review gate story, inserted 2026-10-15 (unattended run, orchestrator-triaged). It is the Rule #37 drain inherited from Epic 37 (Lead exception L-5) and Epic 36. At this gate the 126 `burndown`-owned ledger entries were closed: 26 are fixed here, 5 move to named stories that rewrite their area, and the rest are terminal with evidence or a `reopen_if` probe. The full triage table goes in the spec's Design Notes. There is no Epic 37 retrospective and there are no open action items. Every bullet below is a ledger entry that this story fixes, verified live where it touches IRIS (Rule #48). Changed ObjectScript handlers (`Analytics.cls`, `Security.cls`, `Interop.cls`) regenerate the bootstrap embed in this story (Rule #24, `BOOTSTRAP_VERSION` from `2159ec9e6f69` → recorded).

- **AC 38.0.1** — Document write fidelity:
  - DW-485: `iris_doc_put` strips a leading BOM (as `iris_doc_load` does) and reports `isError` when the Atelier `result.status` is a non-empty string, never success unconditionally.
  - DW-527: probe whether `iris_doc_export` drops the `generated` parameter on its `modifiedSince` branch (`export.ts:398-403`). Fix it if so; otherwise close the entry with the evidence.
- **AC 38.0.2** — DW-469: the `IRIS_NAMESPACE` default in `config.ts` becomes `USER`, matching all seven documented env-var tables. `HSCUSTOM` exists only on HealthShare. Every test helper and script that relied on the old default sets it explicitly, and `CHANGELOG.md` records it under Changed. The maintainer's client configs already set `IRIS_NAMESPACE=HSCUSTOM`.
- **AC 38.0.3** — Suite green on this host:
  - DW-490: the non-ASCII JSON-key test honors `fixtureSkipReason` like its siblings;
  - DW-492: the `MessageResendTest` real-resend methods skip with a logged reason when `SessionAgent.Sample.Production` is absent;
  - DW-495: the certification-process drift test creates its temp directory under the realpath of `tmpdir()` (macOS `/var` → `/private/var`);
  - DW-511: the armed Epic 36 gates run sequentially in `prepublish-gate.mjs`, and a failure includes the work response;
  - DW-496: probe-first root cause of the intermittent engine-e2e "restore by NAME across a chain" failure (10 looped runs), then fix or contain it.
- **AC 38.0.4** — `checkDistFresh` hardening:
  - DW-413: accept `dist`, `dist/`, `./dist` and `dist/**`;
  - DW-414: never throws (it returns `{ok:false, reason}` as its JSDoc promises);
  - DW-415: follows symlinked files under `src/`, or fails closed;
  - DW-416: fails closed on a future-mtime dist file;
  - DW-417: verifies that the declared `main`/`module`/`exports`/`bin` targets exist inside `dist`;
  - DW-524: the Epic 35 and Epic 37 live gates check dist FRESHNESS, not just existence.
- **AC 38.0.5** — ObjectScript handler fixes (with the bootstrap regen):
  - DW-455: the `Analytics.cls` redirect-restore sequences reuse `Command.cls` `TeardownRedirect`;
  - DW-470: `iris_resource_manage:listPrivileges` forwards its optional `system` boolean;
  - DW-473: a malformed `listPrivileges` target gets a clear validation error, not a raw `<SUBSCRIPT>` 500;
  - DW-450: `iris_production_item` `get` echoes the resolved `production` (additive);
  - DW-54: production delete refuses any non-Stopped state (Troubled 4, NetworkStopped 5), not only Running;
  - DW-55: deleting a production whose class is gone removes the orphan `Ens.Config.Production` row.
- **AC 38.0.6** — Docs and messages:
  - DW-384: CHANGELOG and changeset state that byRef leaves carry `ceiling=<N>`; detect them by the stable `[IRIS-MCP-TRUNCATED` prefix;
  - DW-458: the `item.ts` description and the interop README say that enable/disable skips items whose host class no longer resolves, and how to repair one;
  - DW-514: the `health.ts` comments drop the nonexistent Story 1.4 monitoring-loop references;
  - DW-520: README `:541` scopes the connection-error envelope claim to unreachable-at-startup;
  - DW-523: the double `IRIS health check failed:` prefix is removed, and both test pins are updated;
  - DW-57: the `docdb.ts:83` JSDoc says "silently skipped".
- **AC 38.0.7** — DW-388: `scripts/verify-iris-reachable.mjs` warns loudly, naming the variables, whenever it falls back to local-dev defaults, and fails closed when `CI` is set. The local dev loop keeps working.
- **AC 38.0.8** — Gates:
  - `pnpm turbo run build test lint type-check` passes, per package if the parallel run flakes;
  - governance `:check` exits 0 at `1e62c5ad5bf7`/141;
  - tool counts are unchanged; `listPrivileges` `system` is a parameter, not a key;
  - `BOOTSTRAP_VERSION` from → to is recorded and `gen:bootstrap` regenerates idempotently;
  - the changesets are added;
  - the OS suite `total` matches the `Test*` count (#35).

### Story 38.1: Reject the Unimplemented HTTP Transport

G48, "fix now" (S-2). Pure TypeScript in `@iris-mcp/shared` plus the five entry points. No tool, key or bootstrap change.

- **AC 38.1.1** — Root cause confirmed and recorded:
  - `resolveTransport()` (`packages/shared/src/transport.ts:9-26`) accepts `http` from the environment variable and the CLI flag;
  - `McpServerBase.start()` reaches `server-base.ts:2165-2173` and throws "HTTP transport not yet implemented" after startup work has begun.

  Record the variable and flag names exactly.
- **AC 38.1.2** — `http`, and any value other than `stdio`, is rejected at **configuration time**: inside `resolveTransport`, before any IRIS traffic. The error names the value, says stdio is the only supported transport, and exits non-zero, the same fail-fast class as the other configuration errors (architecture M1). The dead HTTP branch in `start()` is removed and its signature narrows to `stdio`.
- **AC 38.1.3** — Back-compat (Rule #19): with no transport configured, or `stdio`, startup behavior and the startup fetch sequence are byte-identical to today, pinned with `toEqual`. The 38 `stageDefaultStartup` test files pass unmodified.
- **AC 38.1.4** — Unit tests cover the environment and flag forms of `http` and an unknown value: message, exit, and no fetch. Reverting the fix turns them red on the real entry path, `resolveTransport` as called by each `index.ts` (Rule #59).
- **AC 38.1.5** — Live check: launch the built `iris-dev-mcp` dist in a fresh Node process with the transport set to `http`, `IRIS_HOST=127.0.0.1` and `IRIS_PORT=9`. It exits with the message and opens no connection.
- **AC 38.1.6** — Docs: every mention of Streamable HTTP or `--transport http` is listed with a verdict (Rule #56). That covers the root README, the five server READMEs and `docs/client-config/*`. `CHANGELOG.md` and a changeset are updated. A real HTTP transport is filed through `ledger.sh new` as `decision-pending`, with `note=human=` naming the auth design it needs.
- **AC 38.1.7** — Gates:
  - `pnpm turbo run build test lint type-check` passes;
  - governance `:check` exits 0;
  - tool counts are unchanged;
  - `bootstrap-classes.ts` is absent from the diff.

### Story 38.2: Line-Range Document Read

G1. `iris_doc_get` gains an optional line range. The read key is unchanged and no tool is added.

- **AC 38.2.1** — Probe and record:
  - the line structure the Atelier `GET /doc` returns for `.cls` (UDL), `.mac`, `.int` and `.inc`;
  - how `metadataOnly` interacts with a range.

  Line numbers are defined once, as 1-based indexes into that `content` array. 38.4 uses the same numbering.
- **AC 38.2.2** — New optional parameters `startLine` and `endLine` (1-based, inclusive):
  - `endLine` past the end clamps to the last line;
  - `startLine` past the end, `startLine > endLine`, or a range combined with `metadataOnly` returns a clear `isError` and never an empty success.
- **AC 38.2.3** — Response:
  - the text form carries line numbers in one documented format;
  - `structuredContent` carries `name`, `startLine`, `endLine`, `totalLines` and the lines.
- **AC 38.2.4** — Back-compat (Rule #19): with neither parameter, the request and the response are byte-identical to today, pinned with `toEqual` against pre-feature output.
- **AC 38.2.5** — Oracle (Rule #36): for a live class over 500 lines, every ranged read equals the matching slice of a full read. Boundary cases (first line, last line, a single line, a clamped end) are pinned from the live capture.
- **AC 38.2.6** — The tool description and docs explain when to use a range: large classes, and a read before `iris_doc_edit`. Minimal docs ship in this story (Rule #43).

### Story 38.3: Storage Block Drop Guard

G5. A cheap safety check on the document write path that 38.4 reuses.

- **AC 38.3.1** — Probe and record, with live captures:
  - how Storage definitions appear in the UDL that Atelier returns (`Storage Default { … }`, several storage definitions, `%Storage.SQL`, classes without one);
  - whether `iris_doc_put` today regenerates storage when it is omitted;
  - the data-layout consequence, on a disposable persistent class with rows.
- **AC 38.3.2** — The guard is one shared function. It takes the current server source and the proposed new source of a `.cls` document, and returns the names of any Storage definitions that the new source drops.
- **AC 38.3.3** — On `iris_doc_put` for an existing `.cls` whose current source has a Storage definition that the new content drops, the tool refuses:
  - with a distinct error code that names the dropped definitions;
  - writing nothing;
  - unless `allowStorageRegeneration: true` is passed.

  Changed storage content is allowed; only a drop is guarded. Non-class documents and new classes never pay the extra read. The parameter is documented with its default (Rule #10).
- **AC 38.3.4** — Back-compat (Rule #19): a put that keeps its storage, targets a non-class document, or creates a new class has a byte-identical fetch sequence and response, pinned. The refusal is the only behavior change. It is recorded in `CHANGELOG.md` as a safety change, anchored to this story.
- **AC 38.3.5** — Live check (Rule #26): on a disposable persistent class with rows:
  - a storage-dropping put is refused, and the row count and the storage definition are unchanged;
  - the override succeeds;
  - the fixture is removed afterwards.

  Fixtures are varied (Rule #58): several storage definitions, CRLF content, a Storage keyword inside a comment or string (which must not count), and a class whose storage was already absent.
- **AC 38.3.6** — `iris_doc_load` and `iris_env_promote` `execute` are out of scope. `iris_env_promote` writes target documents with `ignoreConflict=1` as part of a sync. Each is filed as a `wontfix-accepted` ledger row with `reopen_if=` naming an observable trigger (spine AD-24). *(Amended 2026-10-14 by the spine reconcile: `iris_env_promote` added.)*
- DW-540: `iris_doc_put` without `ignoreConflict` gets HTTP 409 for every existing document. Atelier saves an existing document only when `If-None-Match` equals its `ts`, and the tool never sends that header. Send the version token this story's guard already reads, and correct the `ignoreConflict` description. (ledger; routed by harvest 2026-10-15)
- DW-541: `iris_doc_get` `metadataOnly` reads a `Last-Modified` header that Atelier never sends, and its unit test fakes that header (Rule #54). Drop the dead read and the impossible fake. (ledger; routed by harvest 2026-10-15)

### Story 38.4: Surgical Line Edit Tool

G2. New dev tool `iris_doc_edit` (S-3). This story owns applying edits; it reuses 38.2's numbering and 38.3's guard and does not redesign them (Rule #52).

- **AC 38.4.1** — Probe first (Rules #47/#45): verify the research claim that `client-config/src/diff.ts` holds a reusable line-span and diff engine (research [57]). It is a JSONC/YAML/TOML pending-edit renderer, so the probe records whether any part of it is generic. A server never imports `client-config`. Reused code moves into `@iris-mcp/shared`; otherwise a small line-diff utility is written there.
- **AC 38.4.2** — Input: `action` (an enum of `apply | regenerateStorage`, per AC 38.4.4), `name`, an `edits` array and optional `namespace`. The governance keys are therefore `iris_doc_edit:apply` and `iris_doc_edit:regenerateStorage`. *(Aligned with AC 38.4.4 at the Story 38.4 spec gate, 2026-10-15.)* The enum is required: the `defaultEnabled` marker addresses only `tool:action` keys, and `buildDefaultEnabledWrites` throws on a scalar `mutates` (`governance.ts:570-605`). *(Amended 2026-10-14 by the spine reconcile; spine AD-4.)* Each edit is one of:
  - `insert` (`afterLine`, `text`);
  - `delete` (`startLine`, `endLine`);
  - `replace` (`startLine`, `endLine`, `text`).

  Every edit carries `expected`: the exact current text of the lines it addresses, or of the anchor line for an insert. All edits are addressed against the document as read, applied bottom-up, and are all-or-nothing. Overlapping ranges are rejected before any write.
- **AC 38.4.3** — If any `expected` differs from the server's current text, the tool refuses with a `STALE_CONTENT` error, writes nothing, and returns the current text of each mismatched range. The write never uses `ignoreConflict`. A change between our read and our write surfaces as a conflict error and is never retried silently.
- **AC 38.4.4** — 38.3's storage guard applies, and an edit that removes a Storage definition is refused.
  - The override is a separate write action, `regenerateStorage`, on the same tool. It is classified `mutates: "write"` and is **not** a `defaultEnabled` holder, so it ships disabled.
  - It is never a parameter of `apply`. S-3 enabled `apply` by default because it is guarded, and a caller must not be able to switch the guard off (spine AD-4).
  - *(Amended 2026-10-15 by the spine review.)*
- **AC 38.4.5** — Response:
  - a unified diff of the change;
  - a renumbered excerpt around each edit (with a documented number of context lines);
  - the new `totalLines`;

  never the whole document. `structuredContent` mirrors it.
- **AC 38.4.6** — Governance and visibility:
  - `mutates: { apply: "write", regenerateStorage: "write" }` and `defaultEnabled: ["apply"]` per S-3, accepted by registration-time cross-validation (a test proves it);
  - `parent: iris_doc_put`. When an operator has explicitly disabled `iris_doc_put` at any layer, `iris_doc_edit:apply` seeds disabled; an explicit setting on `iris_doc_edit:apply` still wins.
    - This story adds the parent mechanism to the governance engine (Lead decision, 2026-10-15; spine AD-6), and Story 38.5 reuses it.
    - Tests cover both directions, and `iris_server_profiles` reports the inherited verdict.
  - annotations follow the MCP definitions: `destructiveHint: true` (edits can delete and overwrite lines), `readOnlyHint: false`, `idempotentHint: false`. `iris_doc_put`'s grandfathered `destructiveHint: false` is not copied (spine AD-4);
  - disabled under the `read-only` preset (test);
  - absent from the frozen baseline;
  - `developer` and `core` include it (L-4; dev `core` 13 → 14 runtime, a guideline figure);
  - a new `TOOL_PAIRS` pair with `iris_doc_get`, because its edits are addressed by `iris_doc_get`'s line numbers.

  Counts: dev 29 → 30, with advertised and suite counts moving per Rule #31. Docs state "enabled by default", why (S-3), and how to disable it (Rule #30).
- **AC 38.4.7** — Fixtures are varied (Rule #58): CRLF and LF, tabs, a missing final newline, a BOM, an edit at line 1 and at the last line, an empty-text replace, and multi-line `expected`. The live smoke uses a disposable class:
  - a valid edit applies and compiles;
  - a stale `expected` is refused and the document is byte-identical afterwards;
  - a concurrent change is reported as a conflict;
  - the fixture is removed.
- **AC 38.4.8** — Compiling is not part of this tool. The description directs agents to `iris_doc_compile`.

### Story 38.5: SQL Write Safety

G21 with G22 folded in. It changes `iris_sql_execute` (a write key) and adds the read-classified `iris_sql_query` (L-3).

- **AC 38.5.1** — Probe first and record:
  - how `iris_sql_execute` executes today (endpoint, statement path);
  - how to classify a statement reliably. Prefer the statement type from preparing it through `%SQL.Statement` over a keyword blocklist; compare both on adversarial fixtures (comments, string literals containing keywords, CTEs, `CALL`, multi-statement input);
  - whether DML can run inside a transaction and be rolled back by our endpoint, with the effects of triggers and non-transactional side effects;
  - whether a custom endpoint is needed (if so, the bootstrap moves).
- **AC 38.5.2** — Read-only mode:
  - a `readOnly: true` parameter;
  - an operator variable `IRIS_SQL_READ_ONLY` that forces the mode for every call; a parameter cannot weaken it.

  In read-only mode, any non-query statement is refused before execution, naming its statement type.
- **AC 38.5.3** — Rows-affected cap:
  - a `maxRowsAffected` parameter;
  - an operator ceiling `IRIS_SQL_MAX_ROWS_AFFECTED`.

  Enforcement uses the mechanism the probe chose (a transaction, then a check of `%ROWCOUNT`, then rollback over the cap). The refusal reports the row count and the cap. Residual side effects found by the probe are documented.
- **AC 38.5.4** — Every DML result returns `rowsAffected` (`%ROWCOUNT`), an additive field. `countOnly: true` returns `totalCount`, a query's row count, without transferring rows (G22).
  - The existing `rowCount` keeps its one meaning, the number of rows returned, unchanged (spine Conventions, "Tool results").
  - The story proves that both new names are absent from today's output.
  - *(Amended 2026-10-15 by the spine review: `rowCount` already exists with another meaning in `sql.ts:112-118`.)*
- **AC 38.5.5** — Defaults: all new controls are off by default, so behavior is byte-identical to today (Rule #19, `toEqual` pin), and the defaults are stated explicitly (Rule #10). The new variables are documented with their defaults (Rule #43).
- **AC 38.5.6** — A new read-classified tool `iris_sql_query` (L-3):
  - server-enforced read-only, using the same statement classification as AC 38.5.2;
  - `mutates: "read"`, so it is enabled by default and available under the `read-only` preset, which a test proves;
  - in the `developer` and `core` presets (L-4; dev `core` 14 → 15 runtime), so `core` setups under the `read-only` preset can still query;
  - the operator SQL controls (`IRIS_SQL_MAX_ROWS`, `IRIS_SQL_TIMEOUT`, `IRIS_SQL_READ_ONLY`) apply to it exactly as to `iris_sql_execute`, and a parameter can tighten them but never loosen them (spine AD-9 and AD-25; *amended 2026-10-14 by the spine reconcile*);
  - `parent: iris_sql_execute`, through the mechanism added by 38.4. An operator's explicit disable of `iris_sql_execute` also seeds `iris_sql_query` disabled.
  - Its statement is classified and executed on the same prepared statement, in one IRIS call, inside a transaction that is always rolled back. The remaining non-transactional effects (for example, globals set by a SQL function, `JOB`, `$INCREMENT`) are listed in the tool description. The docs call the mode "statement-level read-only, not side-effect-free" (spine AD-25).
  - *(Amended 2026-10-15 by the spine review; parent inheritance is a Lead decision of 2026-10-15.)*
  - dev 30 → 31.
- **AC 38.5.7** — Live check on a disposable table:
  - a `DELETE` over the cap is refused and the rows are intact;
  - read-only mode refuses `UPDATE`;
  - `countOnly` equals the `COUNT(*)` oracle;
  - the table is dropped afterwards.

### Story 38.6: Editing and SQL Safety Docs, Prompt and Capstone

The epic's closing story. It enriches the docs; each earlier story already shipped minimal docs (Rule #43).

- **AC 38.6.1** — Docs:
  - root README, the `iris-dev-mcp` README and `tool_support.md` cover every new parameter, tool and variable with its default state (Rule #30);
  - `CHANGELOG.md` and changesets are updated.
- **AC 38.6.2** — A new MCP prompt that edits a class in place: ranged read → `iris_doc_edit` with `expected` → `iris_doc_compile` → `iris_execute_tests`, with a total-count check. Update `deploy-and-test-class` where it now overlaps. Then:
  - `pnpm gen:skills`;
  - `gen:skills:check` passes clean;
  - `validate:prompts` passes.
- **AC 38.6.3** — Capstone (Rule #21), one integration test in the **default** suite, armed by the existing live-gate convention and listed in `prepublish-gate.mjs`'s `gateTestFiles` (the lesson from Epic 37's HIGH). It runs:
  1. a ranged read;
  2. an edit with `expected`;
  3. a stale edit, which is refused;
  4. a storage-dropping put, which is refused;
  5. a read-only SQL refusal;
  6. a rows-affected refusal.

  It runs against live IRIS on disposable fixtures and is proven red by reverting one guard (Rule #59: name the path).
- **AC 38.6.4** — Epic-close checks are recorded:
  - governance `:check`;
  - tool counts;
  - `BOOTSTRAP_VERSION` from → to;
  - `check-epics-sync.mjs` OK.
- DW-552: a `STALE_CONTENT` retry that passes `mismatches[].current` back as `expected` fails again when the range ends in an empty line. `current` is the lines joined with `\n`, and parsing drops one trailing line break. Fix: `current` gets a trailing line break, and the `iris_doc_edit` description gains one line on it. This story's edit prompt depends on the round trip. (ledger; routed by orchestrator decision #11, 2026-10-15)
- DW-555: the `iris_execute_tests` hints, the `deploy-and-test-class` prompt and its generated skill still send models to `iris_sql_execute` for read-only queries, which the `read-only` preset blocks. Point them at `iris_sql_query`. (ledger; routed by harvest 2026-10-15)
- DW-559: no prepublish live gate checks that the deployed `BOOTSTRAP_VERSION` equals the shipped embed, so a gate can pass against a stale deployment. This story's capstone asserts deployed == shipped before its live legs (Rule #59), and other gates reuse that check where it is cheap. (ledger; routed by the lead 2026-10-16)

### Story 38.7: Epic 38 Burn-Down

Story 38.7 is the Epic 38 burn-down story, chartered at the epic's burn-down gate on 2026-10-16 by the orchestrator during the unattended run. It holds the 11 ledger entries the epic found and the decision sheet chose to fix now. The rest of the epic's ledger went to named stories or to the Project Lead. Each bullet is fixed and proven live on the real surface or by mutation (Rule #48), with disposable `ExecuteMCPv2.Temp.*` fixtures only. Changed bootstrapped handlers regenerate the embed (Rule #24). A change to existing behavior is a sanctioned AD-15 change, recorded in the CHANGELOG (orchestrator decisions #17 and #18).

- DW-554 (HIGH): `IRIS_GOVERNANCE` (and `IRIS_GOVERNANCE_FILE`) in the flat shape `{"iris_doc_put": false}` is accepted silently and changes nothing. Fail fast at startup, naming the documented shape, when a top-level key other than `global` or `profiles` looks like governance: it starts with `iris_` (any case), or its value is a boolean or an object. Plain string or number metadata such as `comment` and `version` stay valid (Story 32.4). An unknown profile name under `profiles` warns. Existing valid configurations must behave identically. *(Amended at the 38.7 spec gate, 2026-10-16, orchestrator decision #19.)*
- DW-533: the `iris_production_manage` `delete` action removes ANY class given as `name`, because it never checks that the class extends `Ens.Production`, so it also gets around an operator who disabled `iris_doc_delete`. Refuse a non-production class with a clear error, writing nothing.
- DW-531: pin the production-delete state guard (DW-54) at the handler's wiring through an injectable seam (a classmethod that runs status, predicate and message, called by the handler). Never start a production on the shared instance to test it.
- DW-539: the VS Code launcher passes an ambient `MCP_TRANSPORT` through to the stdio servers it starts. Since Story 38.1, a non-stdio value makes each of them exit 1. Add it to `LAUNCHER_OWNED_VARS`.
- DW-542: `iris_doc_get` without a range reports an Atelier soft error (HTTP 200, empty content, non-empty `status`) as success. Report it as `isError` through the shared `atelierDocStatusError`, as the ranged read already does.
- DW-549: `iris_doc_load` with `ignoreConflict: false` sends an unversioned PUT, so every existing document gets HTTP 409. Use Story 38.3's flow: the 409 carries the `ts`, and the save is retried once with `If-None-Match`.
- DW-528: `modifiedSince` on `iris_doc_list`, `iris_doc_export` and `iris_package_list` builds `GET /modified/<ts>`, which IRIS answers with 405 (the route is POST-only, with a database-hash body). Probe first, then refuse `modifiedSince` with a clear error. The probe showed the real route works from a database hash with no time semantics, and calling it writes bookkeeping to IRIS (amended at the spec gate, 2026-10-16). Fold in DW-529: apply `category` and `type` on that branch, or stop reporting them as applied.
- DW-530: `iris_env_promote` `execute` writes target documents without inspecting each document's Atelier `result.status`. Reuse `atelierDocStatusError`.
- DW-556: two live gates (the 38.5 gates were fixed in their own review) end with a cleanup `it()` that removes the shared fixtures, so they pass only in file order. Move the cleanup and its assertions into `afterAll`.
- DW-558: a capped DML statement on a table stored in IRISTEMP is not undone by the cap's rollback, yet the `overCap` text says "Its row changes were undone". Hedge the text so the claim covers only journaled storage, and add one line to the docs.
- DW-562: the default `@iris-mcp/all` suite runs the three bootstrapping live gates (38.4, 38.5, the Epic 38 capstone) in parallel, so on a stale instance they can race a redeploy. Serialize them in the default suite as well (`fileParallelism`, or a sequence group for those files).

## Epic 39: Interop Message Forensics (added 2026-10-14)

**Goal:** An integration engineer can find messages by header fields, body content and Search Table values, and can read any message body. Everything that returns body content or body-derived values is governed by a per-profile PHI data policy.

**Context:** P1 gaps G32, G33, G34, G35 and G50, from research recommendation 2.

- G32 is nearly free: `iris_message_resend`'s `resendFiltered` dry run already searches headers by item, status and time window. It is write-classified and disabled by default, so nobody can use it to search (research [34]).
- The competitor reads 3 body classes and pastes unescaped input into generated ObjectScript (research [15][16]). We cover every body class and never interpolate caller input.

**Constraints:**

- Message fixtures are synthetic, created in a disposable interop-enabled namespace (or a documented scratch namespace the story creates), and removed afterwards. A story never reads another project's namespace.
- Search requires a scope filter (Rule #38): a time window, or an item plus a window. Output caps are documented as output caps, never as timeout protection.
- The new tools (`iris_message_search`, `iris_message_body`) are a `TOOL_PAIRS` unit, and both join interop `core` (L-4; 10 → 12 runtime).
- The PHI policy default is `redact` (L-2).

**Out of scope:**

- G31 (production needs-update check);
- G37 (lookup table listing);
- G38 (HL7 schema browsing; probe first, P2);
- G36 (same-server drift).

### Story 39.0: Epic 38 Deferred Cleanup

This is the `/epic-cycle` retro-review gate story, inserted on 2026-10-16 during the unattended run. Epic 38 has no retrospective; the Lead directed a skip. Epic 38's burn-down story (38.7) left three ledger entries for this gate, and this story fixes all three. Every other non-terminal entry is already owned by a named later story. The one open action item, the DW-538 HTTP-transport decision, belongs to the Project Lead and is not in scope.

- DW-565: an unknown governance key inside a layer, such as `{"global":{"iris_doc_putt":false}}`, is accepted silently and does nothing, so a typo leaves a write tool enabled. One governance document is shared by all five servers, so a server cannot reject a key it doesn't know. Probe first, then give operators a way to catch it: for example, a key that matches no tool or action key of the whole suite is reported (a `check` in the governance CLI, a startup warning, or both). The design and evidence are recorded. Valid documents must behave identically.
- DW-543: the test env harness `makeEnvHarness` is copied verbatim into 43 test files, so an env-isolation gap fixed in one copy stays open in the others (38.2 and 38.7 each fixed one copy). Promote one harness that scrubs every startup-affecting variable (`IRIS_TOOLS_*`, `IRIS_GOVERNANCE*`, `IRIS_SERVER_MANAGER*`, `IRIS_SM_*`, `IRIS_CREDENTIAL_HELPER`, `IRIS_SQL_*`, `LOG_LEVEL` as needed). Move the copies onto it, never publishing test helpers (DW-506). Every suite stays green with those variables set to hostile values in the environment.
- DW-567: the `iris_doc_list` `type` description offers `'cls'` as an example for category CLS, but Atelier answers `GET docnames/CLS/cls` with HTTP 400 (CLS accepts only `*`). Correct the example and pin it.

### Story 39.1: Message Header Search

G32. New read tool `iris_message_search`, action `headers`.

*(Amended 2026-10-15 by the spine review.)* The search kinds are `action` values, not `mode` values: `headers` (this story), `body` (39.3) and `searchTable` (39.4).
- Each action has its own read governance key (`iris_message_search:headers`, `:body`, `:searchTable`) and its own audit `action`. That lets an operator disable body-derived searches separately, and lets the audit trail tell them apart (spine AD-4).
- This story fixes the `action` enum with all three values declared. Until 39.3 and 39.4 land, `body` and `searchTable` return a structured `NOT_IMPLEMENTED` refusal.

- **AC 39.1.1** — Probe first (Rule #47): read `MessageResend.cls` and `message-resend.ts`, and record the exact filter set `resendFiltered`'s dry run supports, how it queries `Ens.MessageHeader`, and its caps and window rules.
- **AC 39.1.2** — The search logic is extracted into one shared ObjectScript helper used by both `resendFiltered` and the new endpoint. `resendFiltered`'s requests and responses stay byte-identical (Rule #19 pin). The bootstrap moves (Rule #24); a new class enters both rosters (Rule #39).
- **AC 39.1.3** — Action `headers` filters by:
  - source or target config item;
  - status;
  - a time window (required, bounded);
  - session id;
  - body class name;
  - error-only.

  Results are paged, with a cap. Timestamps are ISO 8601 with a `…Raw` sibling (Rule #11).
- **AC 39.1.4** — Governance and visibility:
  - `mutates: { headers: "read", body: "read", searchTable: "read" }`, all enabled by default;
  - `developer` and `core` include it (L-4; interop `core` 10 → 11 runtime), and 39.5 declares the `TOOL_PAIRS` membership when its partner lands;
  - interop 22 → 23.

  Docs state the default state (Rule #30).
- **AC 39.1.5** — Oracle (Rule #36): results equal a hand-written `Ens.MessageHeader` SQL query over the same synthetic fixture.
  - Not-configured branch (Rule #41): a namespace without interoperability returns `notApplicable`, not an error.
  - Second-namespace smoke (Rule #34).

### Story 39.2: PHI Data Policy

G50. A framework policy that the body-touching stories consume. This story owns the model and the redaction engine; 39.3–39.5 own applying it to their outputs (Rule #52).

- **AC 39.2.1** — Policy model:
  - a per-profile `dataPolicy` of `block`, `redact` or `allow`, plus an operator default variable;
  - configuration is accepted from the `IRIS_PROFILES` entry and the governance file;
  - the precedence is documented and validated fail-fast, like other configuration (architecture M1);
  - the default is `redact` (L-2).

  The model is recorded in the architecture's dated decision record (Rule 20).
- **AC 39.2.2** — Redaction engine for HL7 v2: field-level redaction of a PHI field list that is **exhaustive as of a named date with its source** (Rule #56). For example, the HIPAA Safe Harbor identifiers mapped to the segments and fields that carry them: PID, NK1, GT1, IN1, PV1, and others as the source dictates. The tests use varied fixtures (Rule #58):
  - escape sequences;
  - repetitions and components;
  - Z-segments;
  - a missing PID;
  - CR and CRLF segment terminators.
- **AC 39.2.3** — Under `redact`, a body type the engine cannot redact reliably is **blocked** with a reason, never passed through. Under `block`, every body value is withheld. Under `allow`, nothing changes.
- **AC 39.2.4** — The existing `iris_message_resend` preview `bodySummary` falls under the policy. Under `allow` it is byte-identical to today (pin). Under the default `redact` (L-2), HL7 v2 bodies are redacted and other body types are blocked with a reason. The change is recorded in `CHANGELOG.md`.
- **AC 39.2.5** — Policy outcomes (redacted or blocked) are visible in the response and in the JSONL audit log.
  - The audit `outcome` keeps its closed domain (`ok`, `error`, `denied`), and policy effects go in a new additive field, for example `dataPolicy: { policy, redacted, blocked }`. A policy refusal is `error` with a distinct refusal code (spine AD-19; *amended 2026-10-15 by the spine review*).
  - When `IRIS_AUDIT_LOG_PARAMS` captures parameters, search values and body-filter values are redacted under `redact` and `block`.
  - Body content never reaches console logs.
  - The docs say the policy reduces exposure and is not a compliance certification.
  - Record the policy's scope (spine AD-26): which surfaces it governs, and that generic SQL, global and document tools are a documented residual exposure unless this story brings them in.

  *(Amended 2026-10-14 by the spine reconcile.)*
- DW-570: `iris_message_resend` `resendFiltered`'s executing path (the ID fetch after guard f) is run by no test. Only `MessageResendLiveTest` reaches it, and that test starts a production in HSCUSTOM. This story owns `MessageResend.cls`: drive the path in the disposable mapping-only namespace with a synthetic production, never in HSCUSTOM. (ledger; routed by the lead 2026-10-16)
- DW-575: `MessageSearch.TypeLabel` copies a line of `MessageResend.PreviewOne`, which Story 39.1's spec forbade changing. Unify them here (Rule 2), since this story owns `PreviewOne` under the PHI policy. (ledger; routed by cr 2026-10-16)

### Story 39.3: Message Body Content Search

G33. Action `body` on `iris_message_search` (key `iris_message_search:body`).

- **AC 39.3.1** — Input:
  - `bodyClass` (required);
  - a structured filter `[{property, op, value}]`, validated against that class's SQL-projected properties from the class dictionary;
  - the 39.1 scope filters.

  The search **never accepts raw SQL `WHERE` text**, and caller values are always passed as parameters.
- **AC 39.3.2** — The search returns header rows only, never body values. Under `block` the action is refused (it reveals presence); under `redact` and `allow` it runs.
- **AC 39.3.3** — An injection fuzz over property names, operators and values, in the style of the 36.4 subscript fuzz, finds 0 violations. It runs in the default suite with an independent oracle.
  - The fuzz drives the custom REST route directly, not only the TypeScript tool.
  - Property and operator validation runs IRIS-side, in the handler that builds the statement: properties resolve to their dictionary `SqlFieldName` and are emitted as delimited identifiers, and operators come from a closed enum (spine AD-26; *amended 2026-10-15*).
- **AC 39.3.4** — Oracle (Rule #36): results equal a hand-written JOIN of `Ens.MessageHeader` and the body table over synthetic fixtures.

### Story 39.4: Search Table Lookup

G34. Action `searchTable` on `iris_message_search` (key `iris_message_search:searchTable`).

- **AC 39.4.1** — Probe first (Rule #16) and record live:
  - the `Ens.Config.SearchTableProp` shape;
  - how the search table classes in use store values (for example `EnsLib.HL7.SearchTable`);
  - how the competitor's lookup maps to it (research [15]).
- **AC 39.4.2** — Input:
  - a search table class;
  - a property name, validated against the namespace's configured `SearchTableProp` rows;
  - a value and an operator;
  - the scope filters.

  The lookup returns header rows only.
- **AC 39.4.3** — A namespace with no search tables configured returns `notApplicable` (Rule #41). The policy applies as in 39.3.
- **AC 39.4.4** — Live check: a synthetic HL7 message indexed by a medical record number in the disposable namespace is found by that number. The oracle is SQL over the search table (Rule #36).

### Story 39.5: Message Body Reader

G35. New read tool `iris_message_body`.

- **AC 39.5.1** — Input: 1–N header ids (bounded). The tool resolves each body class and id.
- **AC 39.5.2** — Renders by body kind. The renderer list is **exhaustive as of a named date with its source** (Rule #56):
  - HL7 v2 → ER7 text;
  - XML virtual documents → XML;
  - persistent objects → JSON (`%JSONExport` where available; otherwise a property dump from the dictionary);
  - streams → text;
  - anything else → class and id only, with a reason.

  A size cap applies, with a `truncated` flag.
- **AC 39.5.3** — The policy is enforced per body (39.2). The response states the outcome for each body.
- **AC 39.5.4** — Governance and visibility:
  - `mutates: "read"`;
  - a `TOOL_PAIRS` unit with `iris_message_search`;
  - `developer` and `core` include it (L-4; interop `core` 11 → 12 runtime);
  - interop 23 → 24.
- **AC 39.5.5** — Live check on synthetic fixtures. Under `redact`, an assertion proves that no synthetic PHI value appears anywhere in the output (text or structured). Under `allow`, the value appears.
- DW-577: `MessageSearch.Hl7Text` serializes the whole HL7 message before it compares the size with the cap. This story is its first consumer: check the size bound before full serialization, or stream with a cap, and pin it with a large synthetic body. (ledger; routed by harvest 2026-10-17)

### Story 39.6: Message Forensics Docs, Prompt and Capstone

- **AC 39.6.1** — Docs:
  - root and interop READMEs and `tool_support.md` cover the new tools, modes and policy configuration, with default states (Rule #30);
  - `CHANGELOG.md` and changesets are updated.
- **AC 39.6.2** — Prompts: update `trace-message-flow` to search, read the body, then draw the diagram. Add one new prompt for finding a patient's messages by Search Table value, under the policy. Then run `gen:skills`, `gen:skills:check` and `validate:prompts`.
- **AC 39.6.3** — Capstone (Rule #21), in the default suite and listed in the live-gate roster:
  1. synthetic HL7 traffic is generated in the disposable namespace;
  2. header search finds it;
  3. Search Table lookup finds it;
  4. the body read under `redact` leaks no PHI value;
  5. the body read under `allow` shows the value.

  It is proven red by disabling redaction (Rule #59).
- DW-561: the Epic 38 live gates (the 38.4, 38.5 and 38.7 wire gates and the Epic 38 capstone) each carry their own fixture helpers (`putDoc`, `compileDoc`, `fixtureDocuments`, `removeFixtures`, `governanceReport`, `startStub`, and others). Its reopen condition has fired. This capstone would be the fifth copy, so promote one set into `packages/iris-mcp-all/src/__tests__/process-gate-helpers.ts` and move the existing gates onto it. (ledger; routed by the lead 2026-10-16)
- DW-573: no test pins that the `tools/list` entries of pre-existing tools (description, schema, annotations) stay unchanged when an epic adds tools (AD-15). The README payload sync compares tool counts only. Add one snapshot-style pin, captured from the built servers, as part of this epic's close-out. (ledger; routed by cr 2026-10-16)

### Story 39.7: Epic 39 Burn-Down

The Epic 39 burn-down story was chartered at the epic's burn-down gate on 2026-10-17 by the orchestrator during the unattended run, with the decision sheet taken first (orchestrator decisions #30–#33). It holds the five ledger entries the epic found and the sheet decided to fix now. DW-579 went to Story 43.1. Each fix is proven live on the real surface or by mutation (Rule #48). Fixtures are synthetic, in disposable mapping-only namespaces, and no production is ever started in HSCUSTOM. Changed bootstrapped handlers regenerate the embed (Rule #24). Behavior changes are sanctioned AD-15 changes and are recorded in the CHANGELOG.

- DW-569: the shared `IrisHttpClient` turns an HTTP 400 whose Atelier error list is empty into an empty success. For example, `iris_doc_list` with type `'cls'` on category CLS returned `{items:[]}`. Report every non-2xx response as an error even when `status.errors` is empty, and pin it with the live 400 pair from `doc-type-description-live-gate`. Every tool shares the client, so prove that no current 2xx path changes.
- DW-571 (flake, many occurrences): `doc-type-description-live-gate.test.ts` (dev) compares two live listings of the shared HSCUSTOM, so a concurrent write elsewhere breaks it. Make the comparison immune to concurrent changes (a fixed filter, or comparing the request rather than counts), and prove it stable under a parallel run.
- DW-572: `iris_message_search` `headers` on an untuned `Ens.MessageHeader`. The 7-day window does not bound the scan when a name or status filter is set. A read-only EXPLAIN gave cost 19,075, against 103.84 for the window alone. Bound the search statement's plan to the time index, for example with an index hint on the search statement only, measured by EXPLAIN before and after. Do not change `resendFiltered`'s statement or sample order, whose byte identity is pinned. *(Decision #30.)*
- DW-576: `iris_production_logs` (`Text` can carry segment text) and `iris_message_diagram` (`ErrorStatus` filled by parser errors) are outside the PHI policy. Under `block`, withhold their message-derived text, with a reason. Under `redact` and `allow` they stay unchanged, as documented residuals. Log text is free text that cannot be redacted reliably, and AD-26 forbids content sniffing. Update `tool_support.md` and the docs. *(Decision #31.)*
- DW-583: under `allow`, `iris_message_body` shows only the class and size of a body whose content is in a character-stream property, such as `HS.Message.XMLMessage` `ContentStream`, HealthShare's main body class. Render that stream's text under `allow` only, bounded by `maxChars` with the existing truncation reporting. Under `redact` it stays withheld, because it is not HL7 v2. Under `block` it is kind metadata only. *(Decision #32.)*

## Epic 40: Developer Test Depth (added 2026-10-14)

**Goal:** A developer can measure line-by-line code coverage of the classes their tests exercise, as a per-class and per-method summary and as Cobertura XML with a target check, and can run TestProduction-based tests without disturbing the instance.

**Context:** P1 gap G23 (then G24 at P2), from research recommendation 4. The competitor measures `.1` routines only and never writes Cobertura (research [13]). Prior art to evaluate, not assume: the community TestCoverage tool on Open Exchange (it uses `%Monitor.System.LineByLine` and maps INT lines back to class source). If any code is adapted, it gets the same notice treatment as Epic 41.

**Constraints:**

- `%Monitor.System.LineByLine` is an **instance-wide** monitor on a shared instance. A coverage run must refuse when a monitor session is already active, stop only its own session (always, in a `finally`), and never stop someone else's.
- TestProduction runs must not disturb any running production. They are refused when a different production is running in the target namespace, and smoked only in a disposable namespace.

**Out of scope:**

- Coverage of code outside the selected classes' routines;
- performance profiling;
- G25 (INT-offset mapping as a standalone tool).

### Story 40.0: Epic 39 Deferred Cleanup

This is the `/epic-cycle` retro-review gate story, inserted on 2026-10-17 during the unattended run. Epic 39 has no retrospective; the Lead directed a skip. Epic 39's burn-down story (39.7) left four ledger entries for this gate, and this story handles all four. Every other non-terminal entry is already owned by a named later story.

- DW-584: the `iris_metrics_interop` 24-hour error count (`Monitor.cls`) counts Event Log rows with `Type = 3`, which is Warning (Error is 2 in `Ens.DataType.LogType`), and compares a local `$Horolog` cutoff with the UTC `TimeLogged`. Probe first with synthetic Event Log rows in a disposable namespace, then count errors against a UTC cutoff. Pin both against a live oracle (Rule #36).
- DW-585: the `iris_production_logs` `type` filter probably matches nothing. The EventLog handler binds the display name (`Error`) to `Type = ?` in logical select mode, but `Type` is stored as an integer. Probe with synthetic rows in a disposable namespace. If confirmed, map each display name to its logical value and pin every type; if the filter works, close with evidence.
- DW-586: under `block`, `iris_message_diagram` passes the per-session `Generation failed for session N: <text>` text through unchanged, in `warnings[]` and in the Mermaid `%%` line. Only the Correlator error texts are rewritten today. Probe what `<text>` can carry; if it can carry message-derived content, withhold it under `block` the same way.
- DW-587 (decided by the orchestrator, decision #36): under `block`, the `trace-message-flow` prompt gives agents no rule for withheld Event Log and diagram error text. Give the steps that ask what the error log and the diagram say the same report-the-reason, never-read-it-another-way rule that step 3 has for bodies. This is a sanctioned AD-15 prompt-body change: regenerate anything generated from the prompt and record it in the CHANGELOG.

### Story 40.1: Line Coverage Probe and Engine

This story ships per-routine INT-line coverage, with a complete response shape. 40.2 owns class-source mapping, aggregation, Cobertura and targets (Rule #52).

- **AC 40.1.1** — Probe first (Rule #16) and record:
  - the `%Monitor.System.LineByLine` API (start, stop, routine list, metrics, process scope);
  - its privileges;
  - whether a second session can start while one is active;
  - its overhead;
  - how to enumerate every INT routine generated for a class (`.1` … `.N`).
- **AC 40.1.2** — Execution-path decision, recorded with evidence: the Atelier work queue that `iris_execute_tests` uses today, or our custom `POST /tests` route, which has no tool caller today (research [55]). Whichever path is not chosen is either given its caller or documented.
- **AC 40.1.3** — The surface and its governance go to the Project Lead at planning, with the probe evidence (spine AD-4 and AD-27; *amended 2026-10-15 by the spine review*). Coverage adds two kinds of side effect that running tests does not have today: an instance-wide monitor and a local file write. So, under AD-4, it is a new operation.
  - The default is a new governed tool, `mutates: "write"`, default-disabled (Rule #28), paired with `iris_test_status`.
  - Keeping it as an option on the enabled `iris_execute_tests` key needs a recorded Lead decision.

  The new endpoint enters the bootstrap and both rosters (Rules #24/#39).
- **AC 40.1.4** — Shared-instance guard (spine AD-27).
  - One IRIS-side job owns the monitor: it starts the monitor, runs the tests and stops the monitor in its own cleanup. A client wait budget, a poll or a cancel never starts or stops the monitor directly; a cancel only signals the job.
    - So coverage cannot use an execution path whose job the suite does not control, and that decides AC 40.1.2's execution path.
  - The suite records its session's owner (job id and start time) durably.
    - A later run may reclaim a suite-owned session whose owning job is dead.
    - A session with no suite ownership record is refused and left untouched.
  - Tests:
    - a run killed mid-flight leaves no monitor running;
    - a pre-started foreign session causes a refusal;
    - coverage oracles are captured in a disposable namespace whose routines nobody else runs.
- **AC 40.1.5** — Output: for each routine of each selected class, the covered and executable INT lines and a percentage. The live oracle is a fixture class with hand-countable branches, with the expected values captured from the live run (Rule #36).
- DW-453: `ExecuteMCPv2.REST.UnitTest.RunTests()` binds its I/O-redirect mnemonic on `$IO` instead of a throw-away null device (`UnitTest.cls:80-96`). If AC 40.1.2 chooses the custom `POST /tests` route, fix it there; otherwise close it with the evidence. (ledger; routed by x0 2026-10-15)

### Story 40.2: Coverage Reports and Targets

- **AC 40.2.1** — INT lines are mapped to class source lines and methods, using the mapping the probe found. Accuracy is verified on fixtures that include generated methods, macros, embedded SQL and multi-line statements (Rule #58).
- **AC 40.2.2** — Summary: per class and per method, the coverage percentage and the uncovered line ranges, in `structuredContent` and in a compact text form.
- **AC 40.2.3** — Cobertura XML is written to a caller-supplied local path, following the path conventions of `iris_doc_export`. The XML validates against the Cobertura DTD, and one known file is checked round-trip.
- **AC 40.2.4** — A `minCoverage` target gives a pass/fail verdict per class and overall. The verdict never turns a completed test run into a tool error.
- DW-595: the coverage runner reads the Line-by-Line counts right after `RunTest` with no readiness check, so a very fast suite could silently read zero counts. Probe first (start a session and read the same process's counts at once); add a readiness check if the probe shows the delay, otherwise close with evidence. (ledger; routed by harvest 2026-10-17)
- DW-596: the coverage `Status` route returns one nested pair per counted line and per command line on every terminal read, and the 200,000-line cap was never measured on that path. Measure time, bytes and memory at the cap before building the summary on that payload, then fix or close with evidence. (ledger; routed by harvest 2026-10-17)
- DW-598: if a measured routine is deleted or recompiled between the start request and the runner's `Start`, IRIS starts the session with fewer routines and no error. Both release proofs then fail, and the next start deletes the ownership node, leaving the suite's own session running with no owner record. That blocks every later coverage run and other projects' Line-by-Line use until someone stops it by hand. Compare the routine count right after `Start` and stop at once on a mismatch; pin it live. (ledger; routed by the 40.1 rework re-review 2026-10-18)

### Story 40.3: TestProduction Runs

G24.

- **AC 40.3.1** — Probe first: does `iris_execute_tests` already run `%UnitTest.TestProduction` subclasses, and how do they start and stop their production? If they already run, this story adds only the safety guard and the docs.
- **AC 40.3.2** — Guard: a TestProduction run is refused when a production other than the test's own is running in the namespace. The refusal names that production, and it is left untouched.
- **AC 40.3.3** — Live check in a disposable namespace:
  - a passing and a failing TestProduction fixture each report correctly;
  - the guard refuses while a different production runs;
  - the namespace is removed afterwards.

### Story 40.4: Test Depth Docs, Prompt and Capstone

- **AC 40.4.1** — Docs:
  - the `coverage` option, its shared-instance guard, the Cobertura path and the targets, each documented with its default (Rule #30);
  - `CHANGELOG.md` and changesets are updated.
- **AC 40.4.2** — Update the `deploy-and-test-class` prompt with an optional coverage step, then run `gen:skills`, `gen:skills:check` and `validate:prompts`.
- **AC 40.4.3** — Fixes found by the research (recommendation 8):
  - `iris_test_status` returns `structuredContent` (research [56]);
  - `iris_execute_tests`' `readOnlyHint`/`idempotentHint` contradict its write classification and its "do not re-submit" contract. This is DW-498; the Epic 40 gate is recommended to route it here.
- **AC 40.4.4** — Capstone (Rule #21), in the default suite and listed in the live-gate roster: a coverage run over a fixture yields the expected summary and a valid Cobertura file, and a pre-started monitor session causes a refusal. It is proven red by removing the guard (Rule #59).
- DW-601: a freshly compiled class whose methods with INT code hold only `#;` or `#dim` lines reads `not-up-to-date` and fails the verdict, and a forced compile cannot clear it. The class data IRIS returns matches a genuinely stale class; only `$Data(^rMAP(<class>))` differs (10 when fresh, 0 when stale). Use that as the stale discriminator, recorded as raw data by `SourceMap` (the bootstrap moves), and pin both cases live. This also closes the 31-character method-name case, which can otherwise report a class at `line-rate="1"`. (ledger; routed by the 40.2 rework re-review 2026-10-18)
- DW-602: `#dim tSC As %Status = $$$OK` compiles to an executable `Set` but is dropped from class coverage and counted as generated. That breaks AC 40.2.1's executable rule for a common idiom and can move a percent across `minCoverage`. Count an initializing `#dim` as an executable line at its own class line, and correct the README and CHANGELOG sentence that calls a `#dim` "never a class line". Pin it live. (ledger; routed by the 40.2 rework re-review 2026-10-18)

### Story 40.5: Epic 40 Burn-down

This is the `/epic-cycle` burn-down story, chartered on 2026-10-19 at Epic 40's burn-down gate during the unattended run. Epic 40 is the last epic of the 38–40 range. So every ledger entry its stories left with the burn-down owner is closed here, together with three prompt-text items from the closing decision sheet (orchestrator decisions #65–#67). That leaves the wave-6 branch with no Epic 40 residue. Every fix that changes behavior is proven live or by mutation (Rule #48).

- DW-591: `pnpm gen:bootstrap` rewrites `bootstrap-classes.ts` even when its content is unchanged (`scripts/gen-bootstrap.mjs:180`, unconditional `writeFileSync`). An idempotence re-run after a build then leaves the shared dist older than its source, and every armed live gate refuses as stale until shared is rebuilt; this cost time in every Epic 40 story. Write only when the content differs, and pin both cases (an unchanged run leaves the mtime alone; a changed one writes).
- DW-589: `iris_alerts_manage` reset builds `clearedAt` from the local `$Horolog` and appends a literal `Z` (`Monitor.cls` ~960), so on a non-zero time zone it labels local time as UTC (the DW-584 defect class). Use `$ZTimeStamp`, as `UtcCutoff` does, and pin it under a per-process `$ZTimeZone` (the bootstrap moves).
- DW-597: `ExecuteMCPv2.REST.UnitTest:BuildTestSpec` joins a package's classes as `:A;:B`, which `RunTest` reads as class A with a method named B, so `POST /tests` with level package runs no test. Fix it at the source, so `REST.Coverage.TestSpec`'s rewrite can go or stay as a no-op. Pin a package run. `POST /tests` still has no tool caller (decision #40).
- DW-603 (MED, Rule 2): the Story 40.1 and 40.2 coverage gates and their QA gates each declare their own copy of the instance-wide monitor helpers (`monitorState`, `coverageGlobal`, `expectMonitorIdle`, `releaseLeftoverSession`), which `testproduction-gate-helpers.ts` now shares. Move them onto the shared module with no behavior change; the copy guard learns the old names.
- DW-607: `ProductionGuardTest`'s guard-and-dictionary agreement loop takes its expected value from `%Dictionary.Classname:IsValid`, the same function `IsClassName` calls, so it cannot fail. Take the expected value for non-existent names from `$System.OBJ.IsValidClassname`, or drop the loop and keep the CJK assertions.
- DW-590 (decided by the orchestrator, decision #65): under `block`, `recover-stuck-production` step 3 calls `iris_production_logs` with no rule to report the withheld-text reason and never read it another way. Add the rule decision #36 gave `trace-message-flow`, as a sanctioned AD-15 prompt-text change, and regenerate the skill.
- DW-609 (decision #66): `edit-and-test-class` calls `iris_execute_tests` but says nothing about a `PRODUCTION_BUSY` refusal. Add the same note `deploy-and-test-class` got in Story 40.4 (sanctioned AD-15 prompt change), and regenerate the skill.
- DW-610 (decision #67): `deploy-and-test-class` step 4 says a `PRODUCTION_BUSY` refusal names a running production, but the guard also refuses when the production state cannot be read. Reword step 4, and the new `edit-and-test-class` note, to cover both cases (sanctioned AD-15 prompt change). Regenerate the skills and run `gen:skills:check` and `validate:prompts`.

## Epic 41: Companion Skills & Rules Pack (added 2026-10-14)

**Goal:** Every agent working on ObjectScript gets our hard-won rules as one always-on pre-write checklist, 6–10 model-invoked knowledge skills, and the workflow skills generated from our MCP prompts. The pack is installed into each client's native location, with the competitor's MIT notice shipped wherever any adapted content ships.

**Context:** decision record Part 2.

- The pack is our own equivalent of the competitor's kit, not a copy. The core is written from `.claude/rules/` and our epic retros. Competitor content is adapted only where it is clearly the better start, for example the list and SQL pattern skills.
- Claude Code constraints, confirmed 2026-10-14:
  - skills load from `.claude/skills/`, `~/.claude/skills/` and plugin `skills/`, never from `.agents/skills/`;
  - `AGENTS.md` is read natively only when there is no `CLAUDE.md`;
  - `.claude/rules/*.md` loads automatically, scoped by a `paths:` glob;
  - plugins cannot carry rules;
  - MCP prompts are user-invoked slash commands, while skills are model-invoked from their description.

**Constraints (licensing):** the competitor's kit is MIT, © 2025 InterSystems Corporation.

- `IRIS-MCP-THIRD-PARTY-NOTICES.md` carries their full MIT text and a provenance table mapping each derived file to its source at commit `b6205bb`. [AMENDED 2026-10-19 — see the story change log]
- The notice ships wherever the skills ship.
- Each derived `SKILL.md` carries one header line: "Adapted from intersystems-community/iris-agentic-dev (MIT, © 2025 InterSystems Corporation); see IRIS-MCP-THIRD-PARTY-NOTICES.md", as its first non-blank line after any frontmatter. [AMENDED 2026-10-19 — see the story change log]
- The named authors, Tim Leavitt and Tom Dyar, are credited.
- Nothing is derived from `kb/ipm-module-authoring.md` or `iris-objectscript-eval`.
- The pack is never presented as InterSystems' and never implies endorsement. "IRIS" and "ObjectScript" may be used descriptively.

**No benchmarking in this repo.** The Project Lead benchmarks elsewhere. The in-repo checks are the tool-name validator, extended to the whole pack, plus live probes of factual claims (Rule #16).

**Out of scope:**

- The Claude Code plugin (Story 42.8, which consumes this pack);
- a compile-on-save hook (a 42.8 candidate);
- skills about MCP server internals.

### Story 41.1: Pack Layout, Licensing and Provenance

- **AC 41.1.1** — Layout decision, recorded in the architecture (Rule 20):
  - a source tree for hand-authored knowledge skills and rules;
  - generated workflow skills stay generated and DO-NOT-EDIT (Rule #18);
  - one build step assembles a distributable pack directory that 41.6's installer and 42.8's plugin both consume;
  - the pack ships inside `@iris-mcp/client-config`, the installer's npm package, unless the decision records why not.

  `gen:skills:check` keeps passing and never treats hand-authored files as stale.
- **AC 41.1.2** — The competitor source is fetched at `b6205bb` into a scratch directory as untrusted data: read only, never executed.
- **AC 41.1.3** — `IRIS-MCP-THIRD-PARTY-NOTICES.md` holds: [AMENDED 2026-10-19 — see the story change log]
  - their full MIT text;
  - the provenance table;
  - author credits;
  - a statement that the pack is not endorsed by InterSystems.

  It is exact to their LICENSE file, which is verified byte for byte.
- **AC 41.1.4** — A mechanical check runs in the default suite and is proven red (Rule #59). It confirms that:
  - every file carrying the adaptation header has a provenance row;
  - every row's file exists and carries the header;
  - no row cites an excluded source;
  - the notice is listed in every distribution manifest that exists so far.

  41.6 and 42.8 extend this check to the installer payload and the plugin folder.
- **AC 41.1.5** — `validate:prompts` is extended to every `SKILL.md` and rule file in the pack, so tool-name tokens are checked against the live catalog.

### Story 41.2: Always-On ObjectScript Pre-Write Rule

- **AC 41.2.1** — Content: a short pre-write checklist distilled from `.claude/rules/iris-objectscript-basics.md`, `object-script-testing.md` and the code-level project rules (#7, #8, #15 and others). It is user-facing wording: no internal rule numbers and no project paths.
- **AC 41.2.2** — Single source. It and the existing `objectscript-review` prompt (and its generated skill) never diverge: either one generates the other, or the prompt is retired with a recorded reason.
- **AC 41.2.3** — It is emitted in two forms:
  - a Claude Code rule file with **no** `paths:` frontmatter, so it loads in every session of a project that installed it;
  - an `AGENTS.md` section between stable markers, so the installer can insert and update it idempotently.

  *Amended 2026-10-15 by Project Lead decision:* a `paths:`-scoped rule loads only when Claude reads or writes a matching **local** file, so it would never load when agents write classes through `iris_doc_put` or `iris_doc_edit`. The checklist stays short, because it is loaded every session in projects that opt in.
- **AC 41.2.4** — Every factual claim, such as which `$$$Assert*` macros exist or the Quit-in-Try/Catch rule, is probed live on the instance (Rule #16), and the probe log is kept in the story record. A claim that fails its probe is corrected, and the source rule file is flagged for the retro.
- **AC 41.2.5** — Re-check against the current Claude Code docs, recording the date (Rule #14), that a rule without `paths:` loads unconditionally. A live check confirms the rule is in context when an agent writes a class through `iris_doc_put` with no local file involved.

### Story 41.3: Core Knowledge Skills

ObjectScript gotchas, `%Status` and error handling, `%UnitTest`.

- **AC 41.3.1** — Three `SKILL.md` files, each with `name` and a model-invocation `description` that says when to load it. They are written from our rules and retros. Any competitor-derived passage carries the header and a provenance row (41.1).
- **AC 41.3.2** — Every factual claim is probed live, with a probe log. Code snippets are compiled in a disposable `ExecuteMCPv2.Temp.*` class, and test snippets run through `iris_execute_tests` with a total-count check (Rule #35). Then the fixtures are deleted.
- **AC 41.3.3** — Tool-name tokens validate. No internal rule numbers or repository paths appear in user-facing text.
- DW-613: no pack check requires a `SKILL.md` to start with frontmatter, so an adaptation header placed above the frontmatter passes provenance while the skill loses its `name` and `description`. Add a default-suite check that every pack `SKILL.md` opens with frontmatter holding `name` and `description` (and that an adapted skill's header comes after it), and prove it red. (ledger; routed by the Story 41.1 code review 2026-10-19)

### Story 41.4: Platform Knowledge Skills

Embedded SQL, IRIS system-class discipline, and interoperability patterns. Adapted list and SQL pattern skills are included only where the competitor's is clearly the better start.

- **AC 41.4.1** — System-class discipline covers:
  - `Config.*` (configuration), `SYS.*` (runtime) and `Security.*` (authorization), and when to join them;
  - checking for deprecated properties;
  - safe `%SYS` switching (no `New $NAMESPACE` in REST handlers);
  - per-process versus instance-wide counters.

  Each claim is probed live.
- **AC 41.4.2** — Interoperability patterns cover:
  - business service, process and operation signatures;
  - `Ens.Request` and `Ens.Response`;
  - adapters;
  - production XData as the source of truth.

  Each claim is probed live.
- **AC 41.4.3** — The total knowledge-skill count is 6–10, counted mechanically (Rule #51), and every adapted skill passes 41.1's provenance check.

### Story 41.5: Workflow Skills Refresh

- **AC 41.5.1** — Every generated workflow skill is regenerated: the 12 prompts that remain after Story 41.2 retired `objectscript-review`. [AMENDED 2026-10-19 — see the Story 41.2 change log] Each description is rewritten for model invocation, because skills are chosen from their description. The MCP prompt text keeps its user-facing role.
- **AC 41.5.2** — A generated pack catalog (README) lists the knowledge skills, the workflow skills and the rule, with what each is for.
- **AC 41.5.3** — `gen:skills:check` and the extended `validate:prompts` pass.
- **AC 41.5.4** *(added 2026-10-19 at the Story 41.1 spec gate, wave-7 decision #3)* — The pack-wide checks AD-28 names, both in the default suite and proven red (Rule #59):
  - **Preset visibility:** every skill in the pack declares the preset it needs, and `validate:prompts` checks that every `iris_*` tool it names is visible under that preset.
  - **No internal references:** no internal rule number, DW or AD id, or repository path appears in any agent content: skills, the rule, and the prompts. The generated skills' header comments are included, so a comment naming `packages/<pkg>/src/prompts/*.ts` has to move out of the agent-visible text.
- DW-623: the pack-wide no-internal-references check must accept the exact adaptation header line of an adapted skill, which names the upstream project and `IRIS-MCP-THIRD-PARTY-NOTICES.md` (today `iris-mcp-objectscript-sql`). Accept exactly that line as the first body line of a skill the provenance table marks adapted, and nowhere else; add negative controls for a second copy and for the line in a non-adapted skill. (ledger; routed by the Story 41.4 code review 2026-10-19)

### Story 41.6: Skills and Rules Installer

`packages/client-config` installs the pack into each client's native location.

- **AC 41.6.1** — A per-client disposition table covers **all 16 adapters** in `adapters.ts`. It is exhaustive as of a named date, with the documentation source for each row (Rule #56). For each client it gives the native skill location, the rule location and format, or "`AGENTS.md` fallback" with the reason. The minimum:
  - Claude Code → `.claude/skills/` and `.claude/rules/`;
  - VS Code / Copilot → `.agents/skills/` and the `AGENTS.md` block. [AMENDED 2026-10-19, wave-7 decision #24: an `applyTo:` instructions file attaches only to files the agent creates or modifies, so it would never load for a class written through the MCP tools.]
  - Cursor → `.cursor/rules/`;
  - other agents → `.agents/skills/` and `AGENTS.md`.

  Review asks what is missing (Rule #56).
- **AC 41.6.2** — The installer is driven by the existing engine:
  - a dry-run diff before any write;
  - idempotent re-install;
  - update and uninstall of only the files it owns;
  - `IRIS-MCP-THIRD-PARTY-NOTICES.md` written alongside every installed copy of adapted content. [AMENDED 2026-10-19 — see the Story 41.1 change log]

  An existing `AGENTS.md`, `CLAUDE.md` or instructions file is preserved byte for byte outside the marked block. The fixtures are varied (Rule #58): CRLF, a BOM, comments, no trailing newline, and an existing foreign block.
- **AC 41.6.3** — When a project has a `CLAUDE.md`, the Claude Code route uses `.claude/rules/`, and the installer reports how to import `AGENTS.md` (`@AGENTS.md`) instead of assuming it is read.
- **AC 41.6.4** — It is a CLI command on `iris-mcp-clients`. The extension UI is out of scope.
- DW-616: the `AGENTS.md` marker-reading contract that Story 41.2 defined has no implementation owner until this installer exists. It must:
  - report, and never guess, when its own marker is missing, repeated or out of order;
  - decide whether a BOM before line 1 belongs to that line;
  - end a last line that has no newline before appending a block;
  - replace the test-local reader in `story-41-2-qa-agents-md-consumer.test.ts` with the installer's real one.

  (ledger; routed by the Story 41.2 code review 2026-10-19)

### Story 41.7: Skills Pack Docs and Capstone

- **AC 41.7.1** — Docs: the root README gets a pack section; the client-config README covers the installer commands; `skills/README.md` is superseded by the generated catalog.
- **AC 41.7.2** — Capstone (Rule #21), in the default suite: the installer CLI runs against a temporary project for every client route, and the test asserts:
  - the exact paths;
  - valid frontmatter;
  - the notice is present;
  - a re-install is idempotent;
  - an uninstall leaves foreign content intact.

  It is proven red (Rule #59).
- **AC 41.7.3** — A one-time live check, recorded: a real Claude Code session in the temporary project lists the installed skills, and the rule activates for a `.cls` path.
- DW-611: the real-tree provenance tests need client-config's built dist, but nothing orders `@iris-mcp/all`'s test after `@iris-mcp/client-config`'s build, and the turbo cache key of `@iris-mcp/all`'s test omits the pack inputs (`skills-pack-src/`, `skills/`, `scripts/`). The capstone runs in the default suite, so add the ordering (a workspace devDependency or turbo `inputs`) and pin that a pack-source change invalidates the cached green. The cache inputs must also cover client-config's `package.json`, its `skills-pack/**` and the built `dist/` the gate fixtures copy (widened by the Story 41.1 code review). (ledger; routed by harvest 2026-10-19)
- DW-624: the pack docs read a declared tool preset as if the presets were nested, but they are not. `provision-project-environment` declares `core` and names `iris_user_manage`, which the admin server's `developer` preset hides, so a `developer`-preset user installs a `core` skill they can't run. The root README pack section and the catalog that supersedes `skills/README.md` say the presets are not nested, so a skill's preset names the smallest preset that shows its tools, not one that every larger preset includes. (ledger; routed by the Story 41.5 code review 2026-10-19)

### Story 41.8: Epic 41 Burn-down

This is the `/epic-cycle` burn-down story, chartered on 2026-10-20 at Epic 41's burn-down gate during the unattended run (orchestrator decision #43). Epic 41 left one story-closable ledger entry with the burn-down owner, and it is closed here. DW-615 is a human decision and goes to the decision sheet instead.

- DW-622: `ExecuteMCPv2.Utils:SanitizeError` strips a leading `ERROR #N: ` prefix only in English and Arabic (`src/ExecuteMCPv2/Utils.cls`, the prefix loop). This instance also has French and German message tables (`ERREUR #5001: …`, `FEHLER #5001: …`, probed 2026-10-19), so a status read in those languages keeps its prefix and doubles when it is re-wrapped (project rules #8 and #13).
  - **The fix.** Strip ONE leading localized prefix generically: a short word, then ` #`, digits and `: `. Never strip a `<TOKEN>`-style item.
  - **Pins.** One pinned case per locale the instance has, taken from live `GetErrorText` output rather than hand-typed (Rule #36), plus negative controls for text that only looks like a prefix.
  - **Bootstrap.** `ExecuteMCPv2.Utils` is bootstrapped, so `pnpm gen:bootstrap` runs in the same story and records `BOOTSTRAP_VERSION` from → to (Rule #24).
  - (ledger; chartered at the burn-down gate 2026-10-20)
- DW-634: `BaseTest:TestAllSixteenHandlersExtendBase` pins 16 `ExecuteMCPv2.REST.*` handlers, but 19 exist, so the OS test is red at HEAD. Derive the expected set from `src/ExecuteMCPv2/REST/`, or pin 19 by name, then redeploy `BaseTest` and run it 7/7. (ledger; routed by harvest 2026-10-20)
- DW-635: no re-runnable check drives the one-argument `SanitizeError`/`SafeText` path under a non-English request language. Add an armed (`IRIS_REQUIRE_LIVE`) live gate that sends `GET /global` with `Accept-Language` `fr`, `de` and `ja` and expects exactly one prefix each, and prove it red with the collapsed-branch mutation. (ledger; routed by harvest 2026-10-20)

## Epic 42: Published Install & Distribution (added 2026-10-14)

**Goal:** Installing the suite becomes "install Node 22, run one command":

- npm `1.0.0` of every `@iris-mcp/*` package, published with provenance by a gated release workflow;
- the VS Code extension on the Marketplace and Open VSX;
- the IPM package on the IPM registry and Open Exchange;
- a Claude Code plugin that brings all five servers and the skills pack;
- an MCP Registry listing.

**Context:** decision record Part 3, decisions D1–D7.

- The original plan made npm primary, kept IPM secondary, and listed on the MCP Registry and Open Exchange (`prd.md:202-211`).
- Publishing was deferred twice. The git-clone beta ran by 2026-09-11 (`epic-36-retro-2026-09-11.md:62-63`).
- The code already targets `npx`, but nothing is published.
- CI follows the OcuPilot reference design (`../OcuPilot/.github/workflows/ci.yml`), adapted rather than copied. It is the Lead's own code, so there is no licensing question.

**Ledger:** 12 entries are routed to this epic's stories by the 2026-10-14 correct-course, and DW-439 is closed: DW-300, DW-394, DW-389, DW-260, DW-34, DW-443, DW-387, DW-47, DW-31, DW-506, DW-508, DW-441.

**Runs after Epic 43** (Project Lead decision, 2026-10-15). `1.0.0` publishes on MCP TypeScript SDK v2. Epic 42's stories assume Epic 43 is done; 42.1's SDK-floor bump applies only if 42.1 lands first.

**Release mechanics to probe in Story 42.5** (spine review, 2026-10-15; npm docs fetched 2026-10-14):
- **Release-job toolchain.** Trusted publishing needs npm 11.5.1 or later and Node 22.14 or later on a GitHub-hosted runner, with `id-token: write`. pnpm 9 delegates publishing to the system `npm`. The Changesets fix for already-published errors under OIDC is in `@changesets/cli` 3.x, which needs pnpm 10 or later.
- **First publish.** A trusted publisher cannot be configured before the package exists, so the first `1.0.0` publish needs a granular token, an interactive two-factor publish, or `npm stage publish`. Staging creates a public `0.0.0-stage` placeholder, which conflicts with D2 ("no beta tag"). The choice goes to the Lead with this tradeoff.
- **Configuration defaults.** Trusted-publisher configurations created after 2026-09-03 allow only staged publishing unless direct publish is enabled.
- **VS Code Marketplace.** Azure DevOps global PATs stop working on 2026-12-01. Story 42.7 verifies the current Marketplace authentication method (Entra ID workload identity) against Microsoft's publishing page.

**Accounts only the Project Lead can create:**

| Account | Needed by |
|---|---|
| npm account with 2FA and the `iris-mcp` organization (D1) | 42.5. Confirm or create it before 42.1, because the scope is baked into every pin. **Done:** the Lead reserved the `iris-mcp` organization on 2026-10-15; the `@iris-mcp` scope stays |
| VS Code Marketplace publisher | 42.7 |
| Open VSX namespace | 42.7 |
| InterSystems Developer Community account | 42.8 |
| GitHub Actions environment with required approval, and npm trusted publishing or a token | 42.5 |

**Constraints:**

- CI never touches the shared IRIS instance: the throwaway refuses the live ports.
- The CI workflow is secret-free and publishes nothing. Secrets live only in the release workflow.
- There is no beta tag (D2).
- The pin is major-only: `@1` (D3).
- The floor is Node 22+ (D4).
- **The IRIS support claim stays 2023.1+, labelled best effort** below the oldest image CI can test (Project Lead decision, 2026-10-15). InterSystems' own minimum supported version is 2024.1 (since 2026-07-01), and the oldest Docker Hub community image is 2024.3 *(2026-10-22, decision #65: Community license keys expire, so the oldest tag that still starts is 2025.3, whose key expires 2026-11-13)*. Story 42.3 tests the oldest image it can pull, and Story 42.9's README states the claim and the tested range.

**Out of scope:**

- A public beta;
- `2.0` planning;
- OcuPilot's parallel test shards.

### Story 42.1: Pre-Publish Package Fixes

The decision record's fix table, except DW-508 (42.2) and IPM (42.4). Ledger: DW-394, DW-31, DW-506, DW-260.

- **AC 42.1.1** — Node floor:
  - `engines.node` is `>=22.17.0` in the root and in every publishable `package.json` *(amended 2026-10-21, wave-8 decision #35: `fs.globSync` is stable from 22.17.0; the VS Code extension declares no `engines.node`)*;
  - every mention of Node 18 or 20 in docs is listed with a verdict and fixed (Rule #56);
  - a test asserts that every manifest declares the floor.
- **AC 42.1.2** — `@iris-mcp/all` (`"files": []`, no `bin`): probe what a global install of its tarball actually links. Then either add a real launcher or correct the README's `npm i -g @iris-mcp/all` claim. The choice and the evidence are recorded.
- **AC 42.1.3** — DW-506: the `./test-helpers` subpaths are removed from the published exports (through `publishConfig.exports` or a dev-only mechanism). An exports-versus-tarball check (`npm pack --dry-run` list against `exports`) runs in the default suite and is proven red.
- **AC 42.1.4** — DW-394: all `@iris-mcp/*` packages are aligned at `1.0.0` under the existing Changesets `fixed` group. Probe how the 22 pending changesets interact (`changeset status`) and record the mechanism that makes the release produce exactly `1.0.0`, with one consolidated `1.0.0` CHANGELOG section.
- **AC 42.1.5** — DW-31: every package carries `license` (MIT, matching the root `LICENSE`), `repository` (with `directory`), `author`, `keywords`, `homepage` and `bugs`, asserted by a mechanical test.
  - Also probe the current MCP Registry requirements for published packages, such as a namespace-verification field in `package.json`. Whatever the registry needs must be present before 42.6 publishes `1.0.0`; otherwise a `1.0.1` would be forced.
  - No name, description or keyword presents the suite as InterSystems' (spine AD-28).

  *(Amended 2026-10-14 by the spine reconcile.)*
- **AC 42.1.6** — DW-260 (D3): every `npx` spec the suite writes, spawns or documents carries the pinned major, taken from one exported constant (spine AD-29; *amended 2026-10-15 by the spine review*). That covers:
  - synthesized client entries (`synthesize.ts:126`);
  - the extension's server definitions (`serverDefinitionProvider.ts`);
  - the extension's `client-config` CLI fallback (`clientsEngine.ts:25`);
  - the governance CLI spawns (`governanceEngine.ts:62`);
  - the plugin's server entries (42.8).

  A test searches the extension, `client-config` and the docs for an unpinned `@iris-mcp/` spec. The other half of DW-260, the launcher's missing neutral `cwd` (a local `node_modules` can shadow the package), is probed with a recorded verdict and fixed if it is real. Certification fixtures and docs are updated.
  - ~~Before `1.0.0`, also raise the SDK floor out of the high advisory range (`>=1.31.0` on the v1 line until Epic 43 replaces it) and refresh the lockfile.~~ **Not applicable** (wave-8 decision #33, 2026-10-21): Epic 43 removed SDK v1, and `@modelcontextprotocol/server` / `client` are pinned exactly at `2.3.1` (spine AD-32); the remaining SDK advisory follow-up is DW-637. Still in scope: `@types/node` is pinned to the floor major, so code cannot type-check against APIs that don't exist on Node 22.
- **AC 42.1.7** — The documented `npx … @iris-mcp/client-config iris-mcp-clients` command (`packages/client-config/README.md:17`) is corrected. The correct invocation of a scoped package with a differently named `bin` is probed, and every documented instance is fixed (Rule #56).
- **AC 42.1.8** — The `npm pack --dry-run` file list for each package is recorded in the story record.
- **Moved to Story 42.10** (wave-8 decision #34, 42.1 spec gate 2026-10-21): DW-560, DW-662, DW-652 and DW-654. All four change wire or audit bytes through the frozen-goldens machinery, and DW-652 alone is feature-sized.
- DW-628 (evidence for AC 42.1.7): `clients-cli.ts:14` passes `process.argv.slice(2)` to `runCli`, which takes the first argument as the command. So `npx -y @iris-mcp/client-config iris-mcp-clients <command>` fails as an unknown command once the package is published, and it has no `@1` pin. The form appears at `packages/client-config/README.md:17`, `docs/client-config/README.md:5` and `docs/client-config/{claude-code,claude-desktop,cursor}.md:4`, and `certification-docs.test.ts:88` pins it. (ledger; routed by harvest 2026-10-20)
- DW-630: `packages/client-config/package.json`'s `description` still reads "read-only foundation; writes arrive in Epic 33 Story 33.1". Rewrite it with the other `package.json` metadata fixes (DW-31). (ledger; routed by harvest 2026-10-20)
- DW-637: `@modelcontextprotocol/server` 2.3.1 bundles fast-uri 3.1.0, which has 9 published advisories (8 high), all fixed in 3.1.8. Story 43.3 recorded them as unreachable (our schema is a constant, and the bundled validator never runs) and added a tripwire. Before 1.0 publishes, check whether an SDK release pins fast-uri ≥ 3.1.8 (upstream typescript-sdk#2966 / PR #2973). If one does, bump the exact pin and re-run the epic-43 wire goldens. (ledger; routed at the Story 43.3 spec gate 2026-10-20, wave-8 decision #19)

### Story 42.2: Bootstrap Downgrade Guard

DW-508, HIGH. A dedicated story; it must land before 42.6 publishes.

- **AC 42.2.1** — Root cause confirmed: `probeCustomRest` compares the deployed hash with the embedded `BOOTSTRAP_VERSION` for equality only, so any mismatch redeploys, including a **downgrade**. An older build can silently reinstall the vulnerable pre-36.4 `Global.cls`.
- **AC 42.2.2** — Fix: the embedded and deployed version carries a monotonic sequence plus the hash. The probe distinguishes older (upgrade, as today), equal (current) and **newer**. When the deployed version is newer, the bootstrap does not redeploy and logs a warning naming both versions and the remedy.
- **AC 42.2.3** — The generator, the drift test and the version scheme are updated together (Rules #18/#24). The rosters change only if a class is added (Rule #39).
- **AC 42.2.4** — Residual, documented: a server built before this fix will still downgrade. The README tells operators to upgrade every client on a shared instance together.
- **AC 42.2.5** — Live check (Rule #48) in a disposable namespace:
  - classes deployed by a newer build are **not** redeployed by an older-sequenced build, and the class bodies are byte-identical before and after;
  - an older deployment is upgraded.

  Proven red by reverting to equality comparison.

  *(Amended 2026-10-21 at the 42.2 spec gate, wave-8 decision #49.)* No namespace of the shared instance can isolate this: the `%ALL` mapping sends the `ExecuteMCPv2` package to HSCUSTOM. The check runs in a throwaway container instead. Story 42.2 writes the gate and `scripts/throwaway-iris.mjs` and proves the guard hermetically against a fake Atelier, without running docker on the development machine (its agent rules forbid docker commands). Story 42.3's CI runs the gate live (DW-672).
- DW-518: the default-suite live gate `epic37-default-outage-gate` deploys the bootstrap to its target on first touch. Under this story's version-ordered guard, an older-sequenced branch must not redeploy over a newer deployment. Verify it, and record the gate's write footprint. (ledger; routed by x0 2026-10-15)
- DW-627: the default `@iris-mcp/all` sweep reaches a local IRIS. The live gates default to `localhost:52773` and `HSCUSTOM`, and run their legs whenever that instance answers, so a contributor's plain `pnpm test` touches their instance. This is the same class as DW-518. Gate every live leg on an explicit opt-in (`IRIS_REQUIRE_LIVE`, or an `IRIS_HOST` the caller set), keeping the armed lead and CI runs, and pin that an unset environment runs no leg. (ledger; routed by harvest 2026-10-19)

### Story 42.3: CI Workflow

DW-443. A secret-free `.github/workflows/ci.yml`.

- **AC 42.3.1** — Gates job:
  - build, test, lint and type-check;
  - governance `:check`, `gen:skills:check`, `validate:prompts` and `check-epics-sync.mjs`;
  - the version, metadata and exports checks from 42.1.

  It runs on a Node matrix of one exact version at the floor of each supported major (22.x, 24.x, 26.x). A self-test keeps the matrix equal to `engines.node`.
- **AC 42.3.2** — One throwaway-IRIS job. `scripts/ci-throwaway.sh` is adapted from OcuPilot's:
  - a pinned `iris-community` 2026.2 image;
  - its own scratch compose file;
  - a readiness wait;
  - logs captured on failure;
  - teardown always.

  It refuses the live instance's ports. The live suites (`IRIS_REQUIRE_LIVE`), `prepublish-gate.mjs` and `verify-iris-reachable.mjs` run against it.
- **AC 42.3.3** — Package job: `npm pack` every package, install the tarballs in a clean directory, launch each `bin` through `npx` with a stdio `initialize`, and smoke-test it. The IPM offline proof joins this job in 42.4 (seam).
- **AC 42.3.4** — Pipeline hygiene:
  - every action is pinned to a commit SHA and every tool to an exact version;
  - `permissions: contents: read`;
  - superseded runs are cancelled;
  - no `continue-on-error` and no `|| true`;
  - a `sysctl` port reservation prevents the runner port race;
  - a self-test asserts the pins and that the checks declared in code equal the workflow's `run:` steps.
- **AC 42.3.5** — DW-443: the publish-time gates also run at a point the tarball path actually reaches (`prepack` and/or CI as the gate), and they are proven red on the tarball path specifically (Rule #59).
- **AC 42.3.6** — Each self-test and gate is broken once in a throwaway branch and the run goes red. The run URLs are recorded.

  *(Amended 2026-10-22 at the 42.3 spec gate, wave-8 decisions #56 and #59.)* The armed live suites run on a seeded `irishealth-community:2026.2` throwaway in `HSCUSTOM`, because the gates were written against IRIS for Health and need `HSCUSTOM` and `HSLIB`; plain `iris-community` runs the bootstrap guard on 2026.2 and on the oldest pullable tag. AC 42.3.6 breaks each self-test and each check this story adds or first wires, on 7 throwaway branches; checks that already existed keep their owning stories' mutation evidence, and the step-equality self-test proves none of them can be dropped silently.
- DW-672 (from the 42.2 spec gate, wave-8 decision #49): run Story 42.2's throwaway bootstrap-guard live check in CI. The throwaway job extends `scripts/throwaway-iris.mjs` (Rule 2) and runs `pnpm live:bootstrap-guard` armed with `IRIS_THROWAWAY`; the newer, foreign and DW-518 legs leave every class byte-identical and the older and legacy legs upgrade. Prove it red once by reverting the probe to equality (AC 42.3.6) and record the run URL. This is the live proof of DW-508 (Rule #48). (ledger; routed by spec_gate 2026-10-21)
- DW-676: an armed CI run must not go green by skipping. Today armed integration-setup files and the launcher's two live files skip when IRIS does not answer, the armed side of the migrated family C/D/E files has no default-suite test, and the launcher's arming guard runs only under `npm --prefix`. Make CI fail an armed run that skipped a leg, run the launcher guard, and prove it red once (Rule #59). Also decide whether CI runs the five process gates that arm on `IRIS_REQUIRE_LIVE` but sit on no roster (credentials-cli, governance-file, host-guard, server-manager-precedence, server-manager-process). (ledger; routed by harvest 2026-10-21)
- DW-666: `pnpm --filter @iris-mcp/shared lint` warns about an unused `eslint-disable` directive for `@typescript-eslint/no-dynamic-delete` (`packages/shared/src/cli/governance.ts:935`). Remove it when lint becomes a CI gate, so the gate carries no standing warning. (ledger; routed by harvest 2026-10-21)

### Story 42.4: IPM Package Revival

DW-34, D6.

- **AC 42.4.1** — `ipm/module.xml` is generated from the bootstrap's class manifest (`gen-bootstrap.mjs` `classes[]`), with its version taken from the npm version (single source). It is generated and output-only (Rule #18). A drift test in the default suite is proven red. The class count is pinned mechanically (Rule #51).
- **AC 42.4.2** — Offline install proof in CI, adapted from OcuPilot's `ci-ipm-archive.sh`: build the archive on one throwaway container and install it on a second one with `--network none`. The test asserts:
  - nothing was fetched from a registry;
  - the classes compiled;
  - the REST application was configured.

  It runs on both `iris-community` and `irishealth-community` (edition matrix).
- **AC 42.4.3** — The bootstrap's `zpm "install iris-execute-mcp-v2"` fallback message (`bootstrap.ts:95-96`) is made accurate for the published package.
- **AC 42.4.4** — Publishing to the IPM registry happens in 42.5's release workflow; the Open Exchange listing is in 42.8.
- DW-674 (wave-8 decision #53): implement AD-14's Ownership and IPM-upgrade bullets. Bootstrap detects IPM-installed classes and never redeploys them (it reports the mismatch and the `zpm` command), and the IPM install/upgrade path runs the same no-downgrade check IRIS-side, reusing Story 42.2's marker grammar and ordering table, with a parity test between the TypeScript comparator and the IRIS-side one. (ledger; routed by harvest 2026-10-21)
- DW-686 (wave-8 decisions #65 and #66): Community license keys expire. The CI oldest-image leg uses `iris-community:2025.3`, whose key expires on 2026-11-13; from then every CI run on every branch would go red. Move `OLDEST_IRIS_COMMUNITY_IMAGE` to `2026.1` (`sha256:c57b65b2b454494091e7b3e49f6a53b3335f40adf475bcfcee0866083f35a7c2`, key valid to 2027-03-27) in this story, which edits CI anyway, and keep 2025.3's green guard run of 2026-10-22 on record as support-claim evidence. (ledger; routed by harvest 2026-10-22, re-owned from 42.6 by decision #66)

### Story 42.5: Release Workflow

DW-387, D7. New, with no OcuPilot precedent.

- **AC 42.5.1** — `.github/workflows/release.yml` triggers on a version tag and runs only after CI has passed on that commit. It requires approval through a protected GitHub environment, and secrets live only in this workflow.
- **AC 42.5.2** — A root pre-flight release script runs the full gate set once, then publishes in dependency order (client-config, shared, admin, data, dev, interop, ops, all) with npm provenance. It is the only supported publish command (DW-387).
- **AC 42.5.3** — After npm: the extension to both stores (42.7), then the IPM package (42.4). A failed step stops the rest and reports which channels were published.
- **AC 42.5.4** — A dry-run mode exercises every step without publishing, and is proven before the first real run.
- DW-387 (occurrence from 42.1, 2026-10-21): publishing has to go through pnpm. `pnpm publish` runs each package's `prepublishOnly` (`verify-iris-reachable.mjs`, `prepublish-gate.mjs`), which fails in a release environment with no IRIS, and only pnpm applies `publishConfig.exports` and rewrites `workspace:*`; a direct `npm publish` would ship the dev-only exports and unresolvable `workspace:*` dependencies. The release script owns both. (ledger; occurrence added by harvest 2026-10-21)
- DW-675: armed live gates fail closed unless all five `IRIS_HOST`/`PORT`/`USERNAME`/`PASSWORD`/`NAMESPACE` are set (Story 42.2, decision #51). The release script exports all five for its gate run, and 42.6 publishes through it. (ledger; routed by harvest 2026-10-21)
- DW-689 (wave-8 decision #72): pick the IPM registry route. The public IPM registry is fed through Open Exchange, which reads `module.xml` from a GitHub repository root; that collides with AD-14 (archives from the generator's stamped output, never from `src/`) and the manifest's `ipm/` location. Probe the current Open Exchange rules and choose (a published-artifact repository or branch, a stamped root manifest, or another channel); 42.8 lists it. (ledger; routed by harvest 2026-10-22)
- DW-693 (wave-8 decision #74): a recurring CI flake. Raw audit readers can parse a half-written last line (`settledAuditEntries` in `scripts/lib/sdk-handler-golden-core.mjs` and its five consumers, `auditLines` in the shared test helpers, the readers in `story-43-4-qa-probe-copy.test.ts` and `story-39-5-qa-live-gate.test.ts`). And `story-43-4-qa-probe-copy.test.ts` failed three times on 2026-10-22 ("the first process, the probe, got SIGTERM: expected [] to include <pid>"), each time passing on rerun. Move the newline-terminated reader to `scripts/lib`, route every audit reader through it, fix the probe-copy test's process bookkeeping, and prove each fix red once. The release workflow consumes a green CI, so this lands here. (ledger; re-owned from burndown by the lead 2026-10-22)

### Story 42.6: Tarball Smoke and 1.0.0 Publish

DW-47, DW-300, D2.

- **AC 42.6.1** — Local tarball smoke, the Story 9.3 rerun:
  1. `npm pack` every package;
  2. install the tarballs in a clean directory;
  3. launch through `npx` in a real MCP client (Claude Code) against IRIS;
  4. make one read call per server.

  The result is recorded.
- **AC 42.6.2** — `1.0.0` is published through the release workflow by tagging `v1.0.0`. Prerequisites: 42.1–42.5 done, and the Lead's npm organization and environment in place.
- **AC 42.6.3** — Post-publish verification:
  - every package is at `1.0.0` with a provenance attestation;
  - `npx -y @iris-mcp/dev@1` starts in a clean environment;
  - the registry 404s are gone.
- DW-612: nothing on the publish path runs `gen:pack --check` or `check:provenance`. client-config's `prepublishOnly` runs only `verify-iris-reachable`, so a publish made without the default suite could ship a drifted skills pack or a tarball without `IRIS-MCP-THIRD-PARTY-NOTICES.md`. Add both checks to the publish path and prove them red on that path (Rule #59). (ledger; routed by harvest 2026-10-19 from Story 41.1)
- DW-665: each package keeps a tracked `CHANGELOG.md` that `changeset version` fills, but `pnpm pack` does not ship it (`files` names only `dist`, plus `skills-pack` for client-config). Decide whether the `1.0.0` tarballs carry their changelog, before publishing. (ledger; routed by harvest 2026-10-21)
- DW-696 (owner ruling 2026-11-20, wave-8 decision #82: "I agree we should require tagged commits to be on main."): the release's `ci-gate` refuses a `v*` tag whose commit is not reachable from `main` (for example the compare API `main...<sha>` reports `identical` or `behind`), before the environment approval is requested. No maintenance-branch allowance. Pin it, and prove it red once on the real path (Rule #59): a `v*` tag on an unmerged branch commit with a green push run is refused. Lands before the `v1.0.0` tag. (ledger; routed by merge_gate 2026-11-20)
- DW-637 (residual from 42.1, re-owned at adjudication 2026-10-21): `@modelcontextprotocol/server` 2.3.1 is still the newest release and the upstream fast-uri fix (typescript-sdk PR #2973) is unmerged. Re-check right before the `1.0.0` tag: if a release pins fast-uri 3.1.8 or later, bump the exact pin and re-run the epic-43 wire goldens; otherwise record the check and its date. (ledger; routed by adjudication 2026-10-21)

### Story 42.7: VS Code Extension Publish

DW-389, D5.

- **AC 42.7.1** — The publisher is a project-name publisher (for example `iris-mcp`), with "intersystems" kept out of the name. `extensions/iris-mcp-launcher` gets `private: true` for npm (DW-389), after confirming that `vsce package` and `vsce publish` still work.
- **AC 42.7.2** — The extension launches `npx -y @iris-mcp/<pkg>@1` (from 42.1). It is published to the VS Code Marketplace and to Open VSX through the release workflow, after npm `1.0.0`.
- **AC 42.7.3** — Install from each store into a clean VS Code and into an Open VSX client (VSCodium or Cursor). The extension starts the servers, and the result is recorded.
- DW-532: the launcher's full test suite is red on macOS at its baseline: Windows-only path assertions, an `@intersystems-community/intersystems-servermanager` import the extension's `node_modules` lack, and a 60 s timeout in `clientsActivationFlow`. Make it green on every platform before publishing the extension. (ledger; routed by merge_gate 2026-10-16)
- DW-663: the extension's two CLI spawns (`clientsEngine.ts:341`, `governanceEngine.ts:324`) pass no `cwd`, so the clients CLI treats the extension host's cwd as the project (`clients.ts:165`): the MCP Clients view's project scope depends on how VS Code was launched, and a project-local 1.x client-config copy can shadow the pinned spec. Pass the workspace folder explicitly or a neutral `cwd`, with a test. (ledger; routed by harvest 2026-10-21)

### Story 42.8: Claude Code Plugin and Registry Listings

- **AC 42.8.1** — `.claude-plugin/plugin.json` and a `marketplace.json` in this repo. The plugin brings:
  - all 5 MCP servers (`npx -y @iris-mcp/<pkg>@1`, with the IRIS connection supplied through the plugin's user configuration or environment);
  - Epic 41's skills pack;
  - `IRIS-MCP-THIRD-PARTY-NOTICES.md`. [AMENDED 2026-10-19 by the wave-7 orchestrator, decision #2 — see the Story 41.1 change log]

  41.1's provenance check is extended to the plugin folder. The format is verified against the current Claude Code plugin docs (Rule #14).
- **AC 42.8.2** — Rules cannot ride in a plugin. The plugin README points to the 41.6 installer for the always-on rule.
- **AC 42.8.3** — The optional compile-on-save hook is evaluated, the result recorded, and the hook shipped as opt-in only if the Lead approves. Otherwise it is filed as a candidate.
- **AC 42.8.4** — Live check: in a clean Claude Code, add the marketplace, install the plugin, and confirm the five servers connect and the skills list. The result is recorded.
- **AC 42.8.5** — An MCP Registry listing (the current registry requirements are probed; namespace verification as required), and an Open Exchange listing for the IPM package. Listing needs the Lead's InterSystems Developer Community account.
- DW-625: the 41.6 installer's `claude-code` route installs the skills even when the plugin is present (AD-28 Duplicates), because no plugin existed to detect. Once the plugin exists, make that route of `iris-mcp-clients skills install` install only the rule when it detects the plugin, with a test for each case. (ledger; routed by harvest 2026-10-19)
- DW-694: no gate installs the IPM artifact the registry actually serves. Open Exchange tars the packaging repository root as-is (decision #76), while CI's `ipm` job proves IPM's own `package` output. Add a gate that tars the packaging repository root the same way and installs it offline, before the listing goes live. (ledger; routed by harvest 2026-10-22)

### Story 42.9: Install Docs and Client Re-Certification

DW-441.

- **AC 42.9.1** — README rewrite: install becomes "install Node 22, run one command", with one path per client:
  - the plugin for Claude Code;
  - the extension for VS Code;
  - the `iris-mcp-clients` CLI for the rest.

  Every "not yet published" or clone-and-build caveat in the docs is listed with a verdict and removed (Rule #56).
- **AC 42.9.2** — Post-publish re-certification: each client adapter is re-certified against the published `1.0.0` packages with the existing certify scripts, and the certification table is regenerated. Rows that only a human can certify are marked as such, with the date.
- **AC 42.9.3** — The CHANGELOG `1.0.0` release notes and the PRD's distribution section match what shipped.
- DW-440: the Kimi Code VS Code extension half of its certification row. Re-certify it if an installed extension is available, otherwise mark the row human-only with the date (AC 42.9.2). (ledger; routed by x0 2026-10-15)
- DW-442: the GitHub Copilot Chat certification row needs a consenting Copilot user. Mark it human-only with the date unless one is available (AC 42.9.2). (ledger; routed by x0 2026-10-15)
- DW-626: the MCP adapter data in `adapters.ts` is stale against the clients' docs as read on 2026-10-19:
  - Pi, Kilo Code and JetBrains Junie now document MCP setup but are still dispositioned excluded or roadmap;
  - Kimi CLI is archived, and Roo Code shut down;
  - Windsurf is now Devin Desktop;
  - the Goose `docsUrl` returns 404.

  Before re-certifying, re-disposition those clients and bump `ADAPTER_DATA_VERSION` with the certification table. (ledger; routed by harvest 2026-10-19)
- DW-655: `prd.md:86` says "All 86 consolidated tools", but the suite has 115. Correct it with AC 42.9.3's PRD alignment. (ledger; routed by harvest 2026-10-20)
- DW-661: the README payload table (`README.md:778-790`) says byte counts are not test-pinned, but `story-40-4-doc-claims.test.ts` pins the dev row, and three 39.x doc-claims tests require the "Last re-measured" story to be 39.x or 40.x. Its figures also predate Story 43.4's description sentences (about +2.3 KB). Re-measure it in the README rewrite, and move its doc-claims pins with it. (ledger; routed by harvest 2026-10-21)
- DW-629: the `why` text of the `cursor` and `vscode` rows of `PACK_TARGETS` never says the client reads `.agents/skills/`, the folder the installer writes for both. Re-read both clients' skills docs together with DW-626, fix the two rows in `pack-targets.ts`, and re-render the client-config README table. (ledger; routed by harvest 2026-10-20)
- DW-631: `docs/client-config/claude-code.md:306`, `claude-desktop.md:273` and `cursor.md:304` link the broken anchor `#read-only-mode-point-it-at-production-with-one-environment-variable`; the heading's real slug is `#read-only-mode--point-…`. No `docs/client-config/` page points at `iris-mcp-clients skills install` either. Fix both with the AC 42.9.1 rewrite. (ledger; routed by the lead 2026-10-20)
- DW-632: `qa-41-7-doc-links.test.ts` checks only the 9 documents Story 41.7 changed, and a repo-wide run of its checker finds more broken relative links: `packages/shared/README.md:108`, three `docs/known-bugs-*` links, and the DW-631 anchors. Fix them, and widen the test's document set to every user-facing `*.md`, so it pins them before 1.0. (ledger; routed by the lead 2026-10-20)
- DW-633: the `IRIS_ACCEPT_LANGUAGE` docs (`README.md:77`, `packages/shared/src/http-client.ts:183-193`) describe a per-worker message-table mechanism the header does not affect, but `%CSP.REST` matches the message language from the header on every request. `tool_support.md:21` also says the `Utils` prefix-stripping handles only English and Arabic and is unmodified. Rewrite both against the per-request model and Story 41.8's 15-language `StripErrorPrefix`. (ledger; routed by harvest 2026-10-20)
- DW-664: seven READMEs say `IRIS_USERNAME` defaults to `_SYSTEM` (`README.md:73`, `packages/iris-*-mcp/README.md:31`, `packages/iris-mcp-all/README.md:69`), but `config.ts:162-169` treats it as required and the server exits without it. Fix with the AC 42.9.1 README rewrite. (ledger; routed by harvest 2026-10-21)
- DW-690: `zpm uninstall iris-execute-mcp-v2` leaves the `/api/executemcp/v2` web application and the `%ALL` mapping in place (no Unconfigure counterpart). State the manual cleanup in the IPM uninstall docs, or wire an Unconfigure invoke to `Setup.Uninstall` if it is cheap. (ledger; routed by harvest 2026-10-22)
- DW-702: a project-scope write whose project directory resolves to the home directory writes the user-scope file instead. Refuse it, naming both paths. (ledger; routed by 42.7 review, wave-8 decision #100, 2026-11-21)
- DW-706: a user who enables the Claude Code plugin while the installer's or hand-written `iris-*-mcp` entries are still configured gets every tool twice, with two credential sets; only the skills route detects the plugin. The install docs tell users to remove those entries when switching to the plugin, and `doctor` may warn when both are present. (ledger; routed by 42.8 review, 2026-11-21)

### Story 42.10: Pre-1.0 Tool-Surface Corrections

Split from Story 42.1 at its spec gate (wave-8 decision #34, 2026-10-21). It runs right after 42.1 and must be done before 42.6 publishes `1.0.0`. Every item changes wire or audit bytes. Each is a sanctioned AD-15 change recorded through the Frozen goldens convention and named in the CHANGELOG.

- **AC 42.10.1** — The Frozen goldens machinery accepts this story's sanctioned changes:
  - the sanctioned-change ledger and its tests accept entries from stories after 43.4. Today `story-43-4-sanctioned-golden-changes.test.ts` and `story-43-4-qa-sanctioned-wire.test.ts` reject any entry not from 43.4;
  - a sanctioned entry can *correct* text it replaces, not only append;
  - the loader reaches the handler golden's `audit` array (DW-654).

  The spine's Frozen goldens convention and AD-4's Known divergences are amended to match (the lead wrote them at the spec gate, decision #40; AD-24 moved to Story 42.11 with DW-652). Every widened check is proven red once.
- **AC 42.10.2** — The tools-list snapshot is regenerated through its generator, and each byte that moved has exactly one sanctioned entry.
- DW-560: correct the existing-tool annotation divergences before 1.0. `iris_sql_execute`, `iris_execute_command` and `iris_doc_put` get `destructiveHint: true`, because each can delete or overwrite state. This is a sanctioned AD-15 hint correction (orchestrator decision #18, Epic 38 decision sheet, 2026-10-16). Rule #44's cross-check and the annotation sweeps move with it, and the CHANGELOG records it. Re-check the occurrence's extra candidates with the same test: `iris_ldap_manage`, `iris_x509_manage`, `iris_service_manage`, `iris_doc_load`, `iris_execute_classmethod`, `iris_global_set`, `iris_production_item` and `iris_env_promote`. (ledger; routed by merge_gate 2026-10-16; moved from 42.1 by decision #34)
- DW-662: the `iris_message_resend` description, its `maxMessages` schema text and `packages/iris-interop-mcp/README.md:302` say that executing needs both `dryRun: false` and `confirm: true` or the call is refused, and that an over-cap count is refused. In fact `MessageResend.cls` refuses only when `dryRun` is false, and previews when `dryRun` is omitted. Correct it as a sanctioned AD-15 tool-text fix together with DW-560, including the `confirm` schema text (`message-resend.ts:447-448`). It needs one Frozen-goldens ledger entry per changed byte; that is a replace, so its sanction names the correction. Regenerate the tools-list snapshot. (ledger; routed by harvest 2026-10-21; moved from 42.1 by decision #34)
- **Moved to Story 42.11** (wave-8 decision #38, 42.10 spec gate 2026-10-21): DW-652, a feature-sized guard extension on three tools.
- DW-654 (wave-8 decision #31): audit entries for `%SYS`-scoped tools record the profile's default namespace (for example `HSCUSTOM`), not `%SYS`. Record the effective namespace for those handlers (AD-19), and pin it. `deriveAuditNamespace` (`server-base.ts:2394-2401`) ignores `tool.scope`; there are 25 SYS-scoped tools, all on admin. (ledger; routed by merge_gate 2026-10-21; moved from 42.1 by decision #34)

### Story 42.11: Storage Guard on Every Document Write

Split from Story 42.10 at its spec gate (wave-8 decision #38, 2026-10-21). It runs right after 42.10, consumes 42.10's frozen-goldens machinery, and must be done before 42.6 publishes `1.0.0`. Each path's refusal is a sanctioned AD-15 change named in the CHANGELOG, and spine AD-24 is amended to cover every document-write path.

- **AC 42.11.1** — Every document-write path that can replace an existing class refuses, by default, a write that would drop a Storage definition the deployed class has, and says which definitions and how to override (the Story 38.4 refusal, `storage-guard.ts`): `iris_doc_put` and `iris_doc_edit` (today), plus `iris_doc_load`, the `iris_doc_xml_export` import and `iris_env_promote`'s execute.
- **AC 42.11.2** — Each new path takes an explicit override (`allowStorageRegeneration`, as on `iris_doc_put`); with it, the write proceeds and the result names the dropped definitions. The governance classification of each tool is unchanged.
- **AC 42.11.3** — The document-write roster tests list every path as guarded, and a live refusal pin per path runs in a disposable `ExecuteMCPv2.Temp.*` class on the shared instance, removed afterwards. Each pin is proven red by removing that path's guard (Rule #59).
- DW-652 (wave-8 decision #30): the Storage guard of Story 38.4 covers only `iris_doc_put` and `iris_doc_edit`. Extend it to `iris_doc_load`, the `iris_doc_xml_export` import, and `iris_env_promote`'s document writes, which today can drop a Storage definition with no flag. Pin a refusal per path, and keep it a sanctioned AD-15 change named in the CHANGELOG. The 42.10 plan's handoff (corrects the 42.1 notes): the shared guard is `packages/shared/src/storage-guard.ts` (`storageDefinitionNames` :38, `droppedStorageDefinitions` :50-60, `storageDroppedRefusal` :76-95) with `iris_doc_put`'s 409 flow at `doc.ts:433-474`; `iris_doc_load` needs a per-file guard between the identity check (`load.ts:463`) and the PUT (`:477`), a drop being a `failures[]` entry with `code: STORAGE_DROPPED`; the import (`format.ts:197-271`, one POST for all classes) needs a per-class XML Storage map extending `xmlStorageNames` (`storage-guard.ts:130-158`) and a whole-import refusal before the POST; `iris_env_promote` needs a GET-only preflight before the dialog (the PUT is `env-promote.ts:853-854`, the dialog `:1187-1193`), reusing the checked source text with no TOCTOU, and with the override the dialog's scope names the drops. `iris_env_promote` is post-foundation, not frozen-baseline. Rosters: `document-write-paths.test.ts:72-160`, `story-38-3-qa-doc-claims.test.ts:303-336`, `packages/iris-dev-mcp/README.md:380`, the live gate roster in `packages/iris-dev-mcp/scripts/prepublish-gate.mjs:73-102`. Existing fakes that break: `env-promote-execute.test.ts:919-922`, `load.test.ts:448-456`, `story-38-7-qa-live-gate.test.ts:338-355`. Adjudicate DW-544, DW-545 and DW-546 with it. (ledger; routed by merge_gate 2026-10-21; moved from 42.1 by decision #34 and from 42.10 by decision #38)

## Epic 43: MCP SDK v2 Migration (added 2026-10-15)

**Runs after Epic 41 and before Epic 42**, on `feature/feature-wave-8-published-install`. The number is a label; the wave's run order governs.

**Goal:** The suite runs on the MCP TypeScript SDK v2 before `1.0.0` is published, so the first public release is built on the SDK's stable line rather than its maintenance line.
- On the 2025-11-25 protocol revision, behavior is byte-identical for today's clients.
- Every server also serves revision `2026-07-28` over stdio, from the same process.
  - The live probe of 2026-10-15 settled that SDK v2 supports this ([research/mcp-sdk-v2-stdio-probe-2026-10-15.md](./research/mcp-sdk-v2-stdio-probe-2026-10-15.md)).
  - Claude Code already negotiates `2026-07-28` with stdio servers that offer it, so the modern path becomes our primary client's path.

**Context:** found by the architecture-spine review on 2026-10-14 (`architecture/architecture-iris-execute-mcp-v2-2026-10-14/reviews/review-tech-currency.md`, T1), and confirmed by the lead the same day.
- **The specification.** Revision `2026-07-28` shipped on 2026-07-28 ([announcement](https://blog.modelcontextprotocol.io/posts/2026-07-28/)). It makes the protocol stateless: the `initialize` handshake and protocol sessions are removed, `server/discover` is required, and every request carries its version and capabilities in `_meta`.
- **The SDK.** TypeScript SDK v2 shipped on 2026-07-27 as new packages, `@modelcontextprotocol/server` and `@modelcontextprotocol/client` (with `@modelcontextprotocol/core`). It is ESM-first, needs Node 20 or later and zod `^4.2.0`, and ships a v1-to-v2 codemod ([upgrade guide](https://ts.sdk.modelcontextprotocol.io/v2/migration/upgrade-to-v2)).
- **v1.** `@modelcontextprotocol/sdk` v1.x implements specifications up to `2025-11-25` only, and receives fixes for at least six months after v2's release, to about 2027-01-27.
- **Compatibility.** A v2 server keeps speaking the 2025-era protocol unless the 2026 revision is explicitly enabled. Clients that speak `2026-07-28` fall back to `initialize` against older servers.
- **Our footprint.** One source file imports the SDK: `packages/shared/src/server-base.ts` (`McpServer`, `ResourceTemplate`, `StdioServerTransport`, `McpError`, `ErrorCode` and types). That is AD-2 and AD-3 at work. Tests in `@iris-mcp/shared`, `iris-mcp-all` and the extension also use it. The five server packages declare the dependency but do not import it.

**Constraints:**
- **Back-compat (Rule #19).** The SDK stays confined to `@iris-mcp/shared`, per spine AD-2 and AD-3. On the 2025-11-25 era, `tools/list`, `prompts/list`, the resources capability, error envelopes, governance denials and the `instructions` string are byte-identical to today, each proven by a pin that fails on drift.
- **Transport.** Streamable HTTP remains rejected (spine AD-23), so the stateless revision's HTTP benefits are out of scope.
- **Bootstrap.** `BOOTSTRAP_VERSION` does not move, because this epic makes no ObjectScript change.

**In scope since 2026-10-15 (Project Lead decision):** multi-round-trip requests, for one purpose only. Existing confirmation gates ask the human through elicitation (Story 43.3). The probe proved that one handler works on both eras over stdio, and that Claude Code shows the dialog.

**Out of scope:**
- the Tasks extension: our long-running test runs already work on every client through the `running` result and `iris_test_status` (spine AD-16), SDK v2 supports it only partially, and Claude Code doesn't document it;
- MCP Apps;
- `subscriptions/listen`;
- sampling, roots and URL-mode elicitation;
- an operator setting that requires a human, and so refuses clients that cannot elicit. That setting is a recorded candidate;
- any new tool.

### Story 43.1: Framework Migration to SDK v2

- **AC 43.1.1** — Probe first (Rules #14 and #47). Record:
  - **Import inventory.** Every import of `@modelcontextprotocol/sdk` across `packages/`, `extensions/` and `scripts/`, exhaustive as of a named date (Rule #56), source and tests separately.
  - **Codemod.** What `npx @modelcontextprotocol/codemod v1-to-v2` rewrites, run in a scratch copy, and what stays manual.
  - **Changed v2 APIs.** The v2 API for every symbol `server-base.ts` uses (`McpError` → `ProtocolError`; `ErrorCode` → `ProtocolErrorCode`; the stdio transport's subpath; `registerResource` metadata; prompt registration), with the installed v2 version pinned.
- **AC 43.1.2** — Migrate `@iris-mcp/shared` to the v2 packages, and remove `@modelcontextprotocol/sdk` from every `package.json` that does not need it. The servers keep speaking the 2025-11-25 era by default.
- **AC 43.1.3** — Back-compat pins (Rule #19).
  - Through the real client path:
    - the advertised `tools/list` (names, schemas, annotations);
    - `prompts/list` and `prompts/get`;
    - the resources capability;
    - the `instructions` string;
    - a governance denial;
    - an unknown-tool error;
    - a Zod validation error.
  - Each is captured before the migration and compared after with `toEqual`.
  - The 43 `stageDefaultStartup` test files pass with no assertion line changed, proven by a diff guard. [AMENDED 2026-10-20, wave-8 decision #3: the count was 38, and five files using the shared helper were added on 10-16 and 10-17. "Unmodified" cannot hold, because SDK v2 wraps every handler and calls `ctx.mcpReq.requestState()`.]
- **AC 43.1.4** — The test suites that use the SDK client (in `@iris-mcp/dev`, `iris-mcp-all` and the extension; `@iris-mcp/shared` has none) move to `@modelcontextprotocol/client`, and their assertions are unchanged. [AMENDED 2026-10-20, wave-8 decision #3.]
- **AC 43.1.5** — Gates:
  - build, test, lint and type-check pass;
  - governance `:check`;
  - tool counts are unchanged;
  - `bootstrap-classes.ts` is absent from the diff;
  - `pnpm audit` on production dependencies is recorded, and the HTTP-stack advisories that v1 carried are expected to drop.
- DW-579: a `tools/call` that the MCP SDK rejects as schema-invalid never reaches `handleToolCall`, so it is never audited (AD-3 step 1, Zod validation; AD-19, one audit entry per call). This story rewrites the call path for SDK v2: make a schema-invalid call produce its single audit entry, outcome `error`, with no argument values logged. (ledger; routed by merge_gate 2026-10-17, orchestrator decision #33)
- DW-617: a `prompts/get` that omits the optional `arguments` field is refused with -32602 for every prompt whose arguments are all optional (`audit-security-posture`, `recover-stuck-production`, `check-system-health`, `run-external-backup`). CR 25.1-6 closed this as an SDK v1 limitation because a fix meant rewriting prompt registration, which this story does. On SDK v2, make such a request render the prompt, and pin it with a real SDK client that omits `arguments` entirely (Rule #46). (ledger; routed by the Story 41.2 code review 2026-10-19)

### Story 43.2: Serve MCP Revision 2026-07-28

*Viability settled on 2026-10-15 by a live probe* ([research/mcp-sdk-v2-stdio-probe-2026-10-15.md](./research/mcp-sdk-v2-stdio-probe-2026-10-15.md)). One `serveStdio` process served:
- a client pinned to `2026-07-28`;
- `auto` negotiation, which is what Claude Code uses;
- a 2025-era v2 client;
- this repo's v1.29.0 client.

All four saw identical `tools/list` and `instructions`.

- **AC 43.2.1** — Design (verified):
  - `McpServerBase` serves stdio through `serveStdio(factory)` from `@modelcontextprotocol/server/stdio`, with the default `legacy: 'serve'`. The factory builds the `McpServer` and registers every tool, prompt and resource. Over stdio, there is one connection per process, so in every client mode the factory runs once per process. The first call returns the server built at construction. The one exception is a `server/discover` followed by an `initialize` on one connection, which builds a fresh server that still serves the 2025 era byte for byte. [AMENDED 2026-10-20, wave-8 decision #8.]
  - Record which certified clients in client-config's 16-adapter registry negotiate `2026-07-28` today, and how `MCP_PROTOCOL_NEGOTIATION=legacy` forces Claude Code back to the old path.
- **AC 43.2.2** — Every server answers both eras from one process:
  - a `2026-07-28` client (the v2 client, pinned to that revision) discovers capabilities with `server/discover` and calls tools;
  - a 2025-11-25 client is unaffected, which 43.1's pins prove.
- **AC 43.2.2a** — Cross-era equivalence pin. The logical content of each surface is identical on both eras:
  - `tools/list` (names, schemas, annotations, order), `prompts/list` and `prompts/get`, resources, and `instructions`;
  - a governance denial, a validation error and an `isError` result.

  The pin ignores only fields the revision itself mandates, such as `resultType`, `ttlMs`/`cacheScope` and `_meta` identity, and names each one. This matters because Claude Code takes the modern path once 43.2 ships.
- **AC 43.2.3** — Per-request metadata never weakens the AD-3 chokepoint. `server` and namespace resolution, the governance gate, visibility and audit behave identically on both eras, and a test drives each gate on each era.

### Story 43.3: Human Confirmation Through Elicitation

Added on 2026-10-15 by Project Lead decision. Today's `confirm: true` gates are a parameter the agent sets itself: they catch accidents, but not an agent that decides to proceed. On a client that supports elicitation, this story makes the same gates ask the person. The live probe ([research/mcp-sdk-v2-stdio-probe-2026-10-15.md](./research/mcp-sdk-v2-stdio-probe-2026-10-15.md)) proved that one `inputRequired.elicit()` handler works on both eras over stdio. It also found the two traps this story must avoid.

- **AC 43.3.1** — Inventory, exhaustive as of a named date (Rule #56). List every confirmation gate in the suite and give each a verdict. As of 2026-10-15 the gates are:
  - `iris_audit_manage` (`purge`);
  - `iris_env_promote` (`execute`);
  - `iris_production_control` (`clean` with `killAppData`);
  - `iris_message_resend` (`resend` and `resendFiltered` execute);
  - `iris_doc_edit:regenerateStorage` (Story 38.4);
  - any gate Epics 38–41 add.

  Review asks what is missing.
- **AC 43.3.2** — One shared confirmation helper in `@iris-mcp/shared`. Handlers call the helper, never the SDK (spine AD-2 and AD-3). For a given action, target and scope summary:
  - **When the calling client declares form elicitation**, the helper returns an `inputRequired` elicitation whose message names the action, the target and the scope (for example: the item, the window and the match count). On the retry:
    - an **accept** proceeds;
    - a **decline or cancel** ends the call with the refusal code `CONFIRMATION_DECLINED`, changes nothing, and never asks again. The probe showed that re-asking loops until the client's 10-round limit.
  - **When the client does not declare elicitation**, the helper falls back to today's `confirm: true` contract, unchanged. The probe showed that an unconditional elicitation request errors on such clients.
  - The story probes how to read the calling client's capability per request on each era. On modern connections the client capabilities travel in the request envelope.
- **AC 43.3.3** — The existing contract stays. Callers still pass `confirm: true` (and `dryRun: false`, where it applies), and every existing check (bounds, dry-run, governance, AD-17) runs first. On an elicitation-capable client, the human dialog is an **additional** gate, after those checks, never a replacement. This is a behavior change for those clients, sanctioned by the Lead (spine AD-15), and is recorded in `CHANGELOG.md`.
- **AC 43.3.4** — The confirmation is bound to exactly what the human saw. The helper checks that the retried call's arguments match the confirmed ones (for example, by a hash of the normalized arguments), and asks again if they differ. If the helper uses `requestState`, the state is integrity-protected (HMAC or AEAD) and verified, because it comes back from the client as untrusted input.
- **AC 43.3.5** — Tests on both eras, through the real SDK client over stdio (`serveStdio`), covering:
  - accept;
  - decline;
  - cancel;
  - the fallback on a client without elicitation capability;
  - arguments that change between rounds;
  - a v1.29-era client.

  A live check in Claude Code records that the dialog appears, an accept executes and a decline refuses. It also records how headless `claude -p` behaves.
- **AC 43.3.6** — Governance and docs:
  - no new governance key, tool or annotation change (the gate belongs to existing actions), and tool counts are unchanged;
  - the README and the per-package READMEs say that clients supporting elicitation ask the human. The gated tools' descriptions say it in Story 43.4, together with DW-639's golden retirement, because the frozen 2025-era golden pins those description bytes. [AMENDED 2026-10-20, wave-8 decision #17.]
  - the docs say that a Claude Code `Elicitation` hook can auto-answer, which is the user's choice;
  - the fallback is documented.
- DW-637: `pnpm audit` cannot see the ajv 8.18.0, ajv-formats and fast-uri 3.1.0 bundled into `@modelcontextprotocol/server` 2.3.1's dist. They load as the default JSON-schema validator, which only elicitation uses, and fast-uri was behind 9 of v1's advisories. Before the dialog ships, check the published advisories against those exact versions, record the verdict, and supply a validator if one applies. (ledger; routed by harvest 2026-10-20)
- DW-642: a cancelled request gets no answer, but the owned handlers get no abort signal, so a held IRIS call still runs and is audited `ok`. A cancelled write still happens, and the revision says the server SHOULD stop work. This story forwards the handler `ctx`, so it also forwards the abort signal to the HTTP call, and pins that a cancelled call does not reach IRIS or is not audited `ok`. (ledger; routed by the Story 43.2 code review 2026-10-20)
- Read client capabilities by era (Story 43.2 QA, recorded in its spec). On modern stdio they come from `ctx.mcpReq.envelope["io.modelcontextprotocol/clientCapabilities"]`. On a legacy-pinned connection the envelope can be filled from a request's reserved `_meta` keys, so choose the source by `getNegotiatedProtocolVersion()`: a 2025 client must never claim, through `_meta`, a capability it did not declare at `initialize`.
- DW-649 (flake): `packages/shared/src/__tests__/sdk-wire-compat.test.ts` failed 1 of 55 in Story 43.2's fresh check and passed on 8 unchanged reruns. The likely cause is the `removeTools`/`addTools` rows (`:538-568`), which assert a `list_changed` count after a fixed 50 ms sleep. Replace each sleep with a deterministic barrier: await the notification, or make a client round trip before counting. (ledger; routed by the Story 43.2 fresh check 2026-10-20)
- DW-657 (wave-8 decision #21): `resendFiltered` must fail closed. On an eliciting client, a read-only preview that fails with anything but an IRIS refusal (HTTP 4xx), such as a timeout, connection error or 5xx, ends the call with the preview's error and sends nothing. Today it shows no dialog and sends the execute. Flip the pinning row and the README/CHANGELOG known limit. (ledger; harvested 2026-10-20)

### Story 43.4: SDK v2 Docs, Smokes and Capstone

- **AC 43.4.1** — Live smokes from the built dist in a fresh Node process (Rule #22):
  - each server through a real client (Claude Code, plus one other certified client);
  - one call through each of the two eras, with Claude Code on its default `auto` negotiation and once with `MCP_PROTOCOL_NEGOTIATION=legacy`;
  - one confirmation round trip (43.3) on each era.
- **AC 43.4.2** — Capstone (Rule #21), in the default suite. One test drives a server through the real SDK client on both eras. It covers listing, a read call, a governance denial, a validation error, and a confirmation that is accepted once and declined once. It is proven red by breaking the era negotiation, or the decline handling (Rule #59: name the path).
- **AC 43.4.3** — Docs and records:
  - the README and the client docs state the supported protocol revisions and the confirmation behavior;
  - `CHANGELOG.md` and a changeset are updated;
  - the architecture spine's Stack rows, AD-32 and AD-34 are updated (Rule 20);
  - the PRD's MCP compliance line is updated.
- DW-639: Story 43.1's frozen v1 wire golden (`fixtures/sdk-wire-golden.json`) embeds the whole tool catalogue and governance policy map, so any later tool, action or description change turns the default suite red, and its header test forbids recapturing it from v2. Decide how it retires once the catalogue legitimately changes: compare only what a migration can change, or hand the `tools/list` rows to the tools-list snapshot. (ledger; routed by harvest 2026-10-20)
- DW-641: a TS SDK v2 client on `auto` or `pin` negotiation (Claude Code since 2.1.292) spawns a short-lived probe process from the same command on every connect, and that process runs the server's whole startup once more. Document it in the client docs (startup cost, log lines appearing twice), and check in the live smoke that the probe process exits cleanly. (ledger; routed by harvest 2026-10-20)
- From Story 43.3 (wave-8 decision #17): the gated tools' descriptions (`iris_audit_manage`, `iris_env_promote`, `iris_production_control`, `iris_message_resend`, `iris_doc_edit`) name the elicitation dialog. This lands with DW-639's golden retirement, since the frozen 2025-era golden pins those bytes. Regenerate the tools-list snapshot in the same change.
- DW-653: the `resend-failed-messages` prompt says an over-cap match is refused and that omitting `dryRun` or `confirm` is refused. In fact a dry run returns the full `matchCount`, and omitting `dryRun` previews. The frozen 43.1 golden pins the prompt text, so correct it with DW-639's golden retirement, as a sanctioned AD-15 prompt-text fix, and regenerate the skill. (ledger; routed by harvest 2026-10-20)
- DW-646: `resources/list` lists `iris-governance://default` twice on both eras: `registerGovernanceResource` (`server-base.ts:1166-1215`) registers it statically, and the `{profile}` template's list callback lists `default` again. The frozen v1 golden carries it for all five servers. Decide it together with DW-639's golden retirement: a sanctioned dedupe, or keep it as is. (ledger; routed by the Story 43.2 code review 2026-10-20)

## Epic 44: Correctness & Safety Fixes (added 2026-11-22)

**Runs on** `feature/feature-wave-9-bug-fixes`, cut from `main` at `8b177e1` plus the owner's rule-corrections commit `0e7bff1a`. The epic branch is `epic44`, per `_bmad/custom/branch-naming.yaml`. Stories run in order **44.1 → 44.2 → 44.6 → 44.3 → 44.4 → 44.5** *(Added 2026-11-22 by the owner's ruling relayed by the Planner, wave-9 decision #134.)* 44.6 runs right after 44.2 so the owner's single VS Code re-test sitting covers both.

**Goal:** five defects found by Epic 42's reviews are fixed, each proven on the path it guards (Rule #59):

- a DocDB database created through the suite can be used by the other DocDB tools (DW-688, high priority);
- VS Code users keep a working setup after VS Code removes the Local harness in February 2027 (DW-721);
- the launcher extension's own servers keep their connection settings and credentials in Copilot-harness sessions (Story 44.6, found by the Story 44.2 probe) *(Added 2026-11-22 by the owner's ruling relayed by the Planner, wave-9 decision #134.)*;
- a confirmation counts only for the scope its dialog showed, not just the arguments (DW-670);
- bootstrap's `compiled` reports whether every class actually compiled (DW-685);
- an armed integration run cannot report "passed" for a test that tested nothing (DW-684).

**Context:** the owner approved this scope on 2026-11-22 ([sprint-change-proposal-2026-11-22.md](./sprint-change-proposal-2026-11-22.md)). Epic 42's decision sheet (wave-8 decision #130) closed the five ledger entries `dropped note=action_item`, so the work is tracked by `sprint-status.yaml` action items rather than by the ledger:

| Story | Ledger entry | Action item |
|---|---|---|
| 44.1 | DW-688 | `epic-42-retro-item-8-charter-a-story-in-the-next-planned-epic` |
| 44.2 | DW-721 | `epic-42-retro-item-11-charter-a-story-due-before-february-2027` |
| 44.3 | DW-670 | `epic-42-retro-item-4-charter-a-story-in-the-next-planned-epic` |
| 44.4 | DW-685 | `epic-42-retro-item-7-charter-a-story-in-the-next-planned-epic` |
| 44.5 | DW-684 | `epic-42-retro-item-6-charter-a-story-in-the-next-planned-epic` |

These five are set to `in-progress` when the proposal is applied, so the Story 44.0 gate does not pull them in a second time. The Epic 44 retrospective closes them, with the owner's confirmation.

**Ordering:**

- **44.1 first.** It is the one user-facing, high-priority defect. 44.5 also depends on it, because `DOCDB_SKIPS`' reason in `scripts/lib/ci-checks.mjs` names the missing record.
- **44.2 second.** It has a deadline outside the project: VS Code removes the Local harness in February 2027. The owner chose **one release at the end of the epic**, with no early release after 44.2 (2026-11-22, Q-3). So the whole epic, not just 44.2, has to be done in time for that release to ship before 2027-02-01. Putting 44.2 early de-risks the story most likely to need rework.
- **44.3 and 44.4** are independent of each other.
- **44.5 last.** It hardens the armed suites that 44.1 and 44.4 touch, and its armed CI run is the epic-done evidence.

**Shared by every story** (the wave rules carried forward from Epics 38–43):

- **The architecture spine binds every story** (`architecture/architecture-iris-execute-mcp-v2-2026-10-14/ARCHITECTURE-SPINE.md`). Where a story's text and the spine disagree, the spine wins and the story is amended in place. The amendments to AD-14, AD-30 and AD-34 in the sprint change proposal (§4.3) are applied on approval, before 44.1 starts.
- Story numbers start at 44.1. 44.0 is left free for `/epic-cycle`'s retro-review gate.
- **Probe before building** (Rules #14/#16/#47). Each story verifies its API and documentation claims first, and amends this text in place if a claim is wrong. The proposal flags three claims that are known to be unverified or contradicted: the DocDB API (44.1), the VS Code file semantics (44.2) and the compile envelope (44.4).
- **No new tool and no new governance key.** Tool counts and `GOVERNANCE_BASELINE` (frozen at `1e62c5ad5bf7`/141, checked with `:check` only) stay unchanged. A story that finds it needs a new tool, action or key stops and amends this text first (Rules #28/#53).
- **Bootstrap discipline.** A story that changes a bootstrapped class regenerates the embed in the same story and records `BOOTSTRAP_VERSION` from → to (Rule #24). It is `1.1.0+2.244fe8623c76` at the wave start. A new class joins both rosters (Rule #39). The IPM tree is regenerated only by the release version step (AD-14).
- **Tool-text changes** (a description or schema text) are sanctioned AD-15 changes. They go through the Frozen goldens convention (Story 42.10's machinery), regenerate the tools-list snapshot, and are named in `CHANGELOG.md`.
- **Back-compat (Rule #19).** Each story names the behavior that must not move and pins it with an assertion that fails on drift.
- **Live proof.** Endpoint-backed stories drive the live route, including one destructive-path refusal (Rule #26). Burn-down fixes are proven live or mutation-verified (Rule #48).
- **Shared IRIS instance.** Other projects use it, and it is never stopped. A story never toggles a shared-instance service or breaks a bootstrapped class there, because the `%ALL` mapping sends the `ExecuteMCPv2` package to HSCUSTOM (wave-8 decision #49). Such checks run on a throwaway (`scripts/throwaway-iris.mjs`). Writes go only to disposable `ExecuteMCPv2.Temp.*` classes and disposable DocDB names, which the story removes afterwards.

**Epic-done gate (Rule #21).** The five fixes are independent: no property spans them, so no single cross-cutting capstone exists, and an artificial one would only re-run the per-story gates. Instead:

- each story's pinning gate runs in the default suite and is proven red on the path it guards (Rule #59), with the path named;
- the epic is done when the default suite is green and **one armed CI run of the wave-branch tip** is green, with 44.5's guard-return check in the gates job and no skip outside the allowlist. The run URL is recorded in 44.5.

**Out of scope:**

- DW-538, the remote/HTTP transport (the owner declined it);
- DW-719, DW-720 and DW-722 (store publishing, the GitHub-release job, the plugin directory);
- publishing a release inside any story. There is one release, at the end of the epic (owner, 2026-11-22, Q-3). The Lead approves it, and it must ship before 2027-02-01;
- any other ledger item, except what the 44.0 gate brings in under its own rules.

### Story 44.1: DocDB Create Registers the Database

**As a** data engineer, **I want** `iris_docdb_manage create` to leave a database that the other DocDB tools can use, **so that** my first property, document or find call does not fail with a raw ERROR #822.

- **AC 44.1.1** — Probe first (Rules #14/#16), recorded in the story. Use the local `irislib/`/`irissys/` snapshot, then a disposable `ExecuteMCPv2.Temp.*` probe.
  - **The API.** Record the signature of `$$Create^%SYS.DOCDB`, its return value, the privilege it needs, and whether it must run in `%SYS`. Record what `Ens.Setting.Report.base` passes it; the ledger cites `:629`. *(Amended 2026-11-22 from the Story 44.1 probe, wave-9 decision #132.)* It passes a lowercase `resource` key, which `Security.DocDBs` ignores, so its record carries no Resource; it is not a model to copy.
  - **The other routes.** Record whether `%DocDB.Database.CreateDatabase`, or the `%Api.DocDB.v1` create route (`httpPostDatabase`, cited at `:299-313`), has a variant that registers the record. Record whether `DELETE /api/docdb/v1/{ns}/db/{name}` removes the record; Story 42.3's rework says it does.
  - **Existing databases.** Record what a database created by 1.1.0 or earlier answers, and whether registering it afterwards makes it usable.
  - **Version range.** Record the oldest IRIS version, inside the 2023.1+ claim, that has the `Security.DocDBs` requirement, on the oldest throwaway image that starts. Otherwise record a residual risk.

  If registering is not feasible, the story takes the documentation fallback of AC 44.1.5 alone, and this text is amended in place. Examples: it needs a privilege the suite cannot rely on, or it can't be done without an IRIS-side write the spine forbids.
- **AC 44.1.2** — `create` creates the database and registers its `Security.DocDBs` record in one tool call.
  - The registration goes through a thin IRIS-side handler (AD-12) on an additive route (AD-33), using the namespace save/restore pattern (no `New $NAMESPACE`).
  - A registration that fails is reported with the real IRIS text through `SanitizeError` (Rule #9). The report says whether the database itself was created. A failure is never silent and never a generic "Failed to create".
  - **Repair.** `create` on a database that exists without a record registers it. If the probe shows that is unsafe, the documented manual step replaces it, with the reason recorded.
- **AC 44.1.3** — `drop` leaves no orphan `Security.DocDBs` record, checked live. *(Amended 2026-11-22 from the Story 44.1 probe, wave-9 decision #132.)* Both the REST DELETE and `DropDatabase` already remove the record, so `drop` needs no change. A database created by 1.1.0 or earlier answers #822 even to `drop` until `create` repairs it. `translateDocDbAccessDenied` (`packages/iris-data-mcp/src/tools/docdb.ts`) names the missing record when the service is enabled but the database has no record, instead of passing a raw #822 through. Its disabled-service branch is unchanged.
- **AC 44.1.4** — Bootstrap:
  - the embed is regenerated, and `BOOTSTRAP_VERSION` from → to is recorded (Rule #24);
  - no class is added: the handler joins the existing `ExecuteMCPv2.REST.Security`, so the rosters (Rule #39) are unchanged *(Amended 2026-11-22 from the Story 44.1 probe, wave-9 decision #132.)*;
  - the handler's ObjectScript unit tests pass, and the test count is checked against the expected `Test*` methods (Rule #35).
- **AC 44.1.5** — Docs:
  - the data README's DocDB prerequisites name the record as well as `%Service_DocDB`, and say what `create` now does;
  - the `iris_docdb_manage` description is updated as a sanctioned AD-15 change (the Frozen goldens convention, with the snapshot regenerated), as one sanctioned-changes entry, `S-44.1-docdb-manage-text` *(Amended 2026-11-22 from the Story 44.1 probe, wave-9 decision #132.)*;
  - `CHANGELOG.md` and a changeset are updated.
- **AC 44.1.6** — Live proof (Rules #26 and #48), on a throwaway with `%Service_DocDB` enabled. It runs on the shared instance only if the service is already enabled there; the story never toggles it.
  - Through the tools, a disposable database with no underscore in its name (Story 42.3) runs the whole lifecycle: create, property, index, insert, get, update, find, delete and drop. After the drop, no record remains. *(Amended 2026-11-22 from the Story 44.1 probe, wave-9 decision #132.)* DocDB indexes every property it creates and has no separate index operation, so indexing a property just created answers #5805: the `index` step targets a property not created before.
  - **Proven red:** with the registration call removed, the property call answers #822 again.
  - **Refusal:** one destructive-path refusal changes nothing. An example is `drop` of a name that does not exist.
- **AC 44.1.7** — Back-compat (Rule #19): `list`, `drop`, and the request bytes of `iris_docdb_document`, `iris_docdb_find` and `iris_docdb_property` are unchanged. Each is pinned with `toEqual` against its pre-story capture.
- **Seam with 44.5.** `DOCDB_REASON` in `scripts/lib/ci-checks.mjs` names the missing record. This story narrows the reason to what is still true. 44.5 decides whether CI runs the lifecycle, because the Epic 35 F5 gate needs the service disabled.
- DW-688 (action item `epic-42-retro-item-8-charter-a-story-in-the-next-planned-epic`, high priority): `iris_docdb_manage create` leaves a database that every other DocDB call rejects with ERROR #822 on IRIS 2026.2, because no `Security.DocDBs` record exists. Register the record on create (`$$Create^%SYS.DOCDB`, as `Ens.Setting.Report.base` does), or document it if that is not feasible. (action item; chartered by correct-course 2026-11-22)

### Story 44.2: VS Code Copilot MCP Configuration Targets

**Due:** it reaches users through the epic's single end-of-epic release, which must ship before 2027-02-01. There is no separate release after this story (owner, 2026-11-22, Q-3).

**As a** VS Code user, **I want** client-config, the CLI and the extension's MCP Clients view to write the MCP configuration that VS Code's Copilot harness reads, **so that** my IRIS servers keep working after the Local harness is removed in February 2027.

- **AC 44.2.1** — Verify the documentation claims first (Rule #14). Record each source with its fetch date. As read on 2026-11-22 (sources in the proposal, §1):
  - **What is removed.** The **Local harness** is deprecated in VS Code 1.146 and removed in February 2027.
  - **What the Copilot harness reads.** `$COPILOT_HOME/mcp-config.json`, or `~/.copilot/mcp-config.json` when `COPILOT_HOME` is unset, and a workspace-root `.mcp.json`. Both use a top-level `mcpServers` key.
  - **What it forwards.** It doesn't read `.vscode/mcp.json` or the profile `mcp.json` directly. It forwards eligible definitions from them, and eligible extension-provided definitions, except configurations that need `${input:…}` or `${command:…}`. *(Amended 2026-11-22 from the Story 44.2 probe, wave-9 decision #133.)* VS Code 1.147.0's own source is stricter: a profile `mcp.json` entry with any unresolved variable, `${env:…}` included, is not forwarded; a `.vscode/mcp.json` entry is resolved first and forwarded unless it needs `${input:…}`/`${command:…}`; an extension definition is forwarded as provided, without what `resolveMcpServerDefinition` adds. So the adapter's current entries already miss Copilot-harness sessions.
  - **The portable entry schema.** `type`, `command`, `args`, `env` and `cwd`, with `${NAME}` and `${NAME:-default}` expansion. There is no `inputs`, no `envFile` and no `${env:NAME}`.

  The ledger's wording ("the files are removed") is stronger than the docs. In a real VS Code 1.146 or later, verify what happens to each source today, and what is documented for after the removal. Also verify the points the docs leave open:
  - the Windows path of the user file;
  - whether a workspace `.mcp.json` is read with `chat.mcp.workspaceRootConfig.enabled` off (the docs gate only guided setup);
  - which file wins on a name conflict;
  - whether the extension's `mcpServerDefinitionProviders` definitions are forwarded to Copilot-harness sessions, credentials included.
- **AC 44.2.2** — The `vscode` adapter (`packages/client-config/src/adapters.ts`):
  - **Targets.** The user scope is `~/.copilot/mcp-config.json`, with `envOverride: { var: "COPILOT_HOME", pathSuffix: "mcp-config.json" }` (the `CLAUDE_CONFIG_DIR` pattern). The project scope is `.mcp.json`.
  - **Format.** The format is JSON and the root key is `mcpServers`.
  - **Env expansion.** Synthesized entries use `${VAR}`, not `${env:VAR}`, and carry no `inputs` block.
  - **Credentials.** The `env-reference` mode loses VS Code's native `inputs` password prompt. Record what replaces it, and pin that no secret is written as a literal by default.
  - **Data and docs.** `ADAPTER_DATA_VERSION` is bumped, and the README adapter tables are regenerated.
- **AC 44.2.3** — **The shared workspace file.** A workspace `.mcp.json` is also Claude Code's project file (`claude-code` adapter, project scope). Decide the rule and pin it on non-canonical fixtures (Rule #58), as the AD-30 amendment in the proposal (§4.3) states it:
  - entries are owned per server name, not per client;
  - a write for one client that finds a byte-identical entry adopts it, and any other entry under that name is a conflict; *(Amended 2026-11-23 by the owner's option-B fallback, wave-9 decisions #139 and #142.)* As built, nothing is adopted: each entry has one owner, and the other client's `apply` (an identical entry included), `disable`, `enable`, `remove` and `restore` of it are refused and write nothing; configuring both clients for one project means picking one. Only the Claude Code and VS Code project scopes share the file (DW-743).
  - a disable (stash) or remove for one client says that the other client reads the same file;
  - `detect`, `status` and `doctor` show the one file under both clients without counting it twice.
- **AC 44.2.4** — **Existing installs.**
  - `status` and `doctor` report owned entries that are still in `.vscode/mcp.json` or the profile `mcp.json`.
  - A migration path moves them to the new target through the FR141 write protocol (AD-30): validate, back up, edit, re-parse, restore on failure, and preview the diff. The story chooses its shape: a command, or part of the next write.
  - Only owned entries leave the old file, and foreign content is preserved byte for byte.
  - Reading the old files stays, so an old install is still visible.
- **AC 44.2.5** — **The extension.**
  - The MCP Clients view and every VS Code-specific text name the new targets.
  - The extension's own `mcpServerDefinitionProviders` path is verified per AC 44.2.1, and documented. *(Amended 2026-11-22 from the Story 44.2 probe, wave-9 decision #133.)* Verified from source: under the Copilot harness the provider's servers arrive without their connection settings or credentials (added only in `resolveMcpServerDefinition`). Fixing that needs extension code and a new vsix, so it is not in this story: Story 44.6 fixes it, and its vsix ships with the end-of-epic release (owner ruling, wave-9 decision #134).
  - The extension runs the CLI as `npx -y -p @iris-mcp/client-config@1` (`extensions/iris-mcp-launcher/src/clientsEngine.ts:25`), so an npm release carries the adapter change to it. Record whether a new vsix is needed at all; if it is, it ships through DW-720's manual step, which is out of scope.
- **AC 44.2.6** — **Enumeration** (Rule #56), exhaustive as of a named date. List every source file, doc, test, fixture and certification row that names, for VS Code:
  - `.vscode/mcp.json`;
  - the profile `mcp.json`;
  - the `servers` root key;
  - `${env:…}`;
  - `inputs`.

  Give each a verdict. The drafting pass found at least `adapters.ts`, `docs/client-config/README.md`, `packages/client-config/README.md` and `home-guard.test.ts`.
- **AC 44.2.7** — Re-certification: the `vscode` certification row is re-certified with the existing certify scripts (`packages/client-config/scripts/certify.mjs`) in a VS Code 1.146 or later Copilot-harness session, and the table is regenerated. Without a consenting Copilot user, the row is marked human-only with the date, as DW-442 was.
- **AC 44.2.8** — Back-compat (Rule #19):
  - the other 14 adapters' data is byte-identical, pinned with `toEqual` against the pre-story registry minus `vscode` *(Amended 2026-11-22 from the Story 44.2 probe, wave-9 decision #133.)* (there are 15 adapters in all, `adapters.test.ts`);
  - the CLI's exit codes and JSON envelope are unchanged;
  - a reader of an old file still parses it.
- **AC 44.2.9** — Release handoff: `CHANGELOG.md` and a changeset are updated. The story record names the packages the epic's end-of-epic release must carry for this fix (at least `@iris-mcp/client-config`). The story publishes nothing itself.
- DW-721 (action item `epic-42-retro-item-11-charter-a-story-due-before-february-2027`): VS Code calls the files the `vscode` adapter writes (`.vscode/mcp.json` and the profile `mcp.json`) deprecated Local-harness files, removed in February 2027. Move the adapter, the extension's and the CLI's write targets to `~/.copilot/mcp-config.json` (or `COPILOT_HOME`) and a workspace-root `.mcp.json` (`mcpServers`), then re-certify (decision #118). (action item; chartered by correct-course 2026-11-22)

### Story 44.3: Confirmation Bound to the Scope Shown

**As a** person approving a destructive call, **I want** my accept to count only for the scope the dialog showed me, **so that** a promote cannot write Storage drops that appeared after I looked.

- **AC 44.3.1** — Root cause, confirmed with a failing test first.
  - In `confirmOnWire` (`packages/shared/src/server-base.ts`, about `:2125-2170`; the ledger cites `:2133-2143`), a retry that echoes a valid, unused state decides the call before the scope is resolved again. *(Amended 2026-11-22 from the Story 44.3 probe, wave-9 decision #138.)* As probed: `confirmOnWire` is `:2125-2173` and its deciding branch `:2134-2151`. The "10-round limit" is the SDK client's default on the 2026-07-28 era; on 2025-11-25 the server's shim caps handler re-entries at 8 (`server-base.ts:915`). A deciding round whose handler refuses before `confirm` leaves the round-1 pending ask behind, giving the call a second, `unanswered` audit entry; this story fixes that too.
  - `iris_env_promote`'s `executeAction` re-runs `preflightClassSteps` every round (`packages/iris-dev-mcp/src/tools/env-promote.ts:1319`), and the accepting round's `planned` drops reach `promotionScope` without being compared with what the dialog showed.
  - The test drives two rounds whose planned drops differ, and shows that today's helper proceeds.
- **AC 44.3.2** — The fix is in the one shared helper (AD-34). Handlers never compare state.
  - The confirmation state carries a digest of the scope the dialog showed (`contentHash`), and the state version moves from `v: 1` to `v: 2`.
  - On the deciding round, the helper resolves the scope again before it honors the answer.
  - **A different digest does not proceed.** The helper asks again, showing the new scope, with a new state and nonce, and the old nonce is used up. The call stays one logical call, with one audit entry (AD-19).
  - **A scope that now resolves to `undefined`** follows the no-dialog rule (the call proceeds, and IRIS's own guards decide), pinned and recorded.
- **AC 44.3.3** — **The six gates.** List them with a verdict each (Rule #56). As of 2026-11-22:

  | Tool | Call site |
  |---|---|
  | `iris_audit_manage:purge` | `audit.ts:387` |
  | `iris_env_promote:execute` | `env-promote.ts:1343` |
  | `iris_production_control:clean` with `killAppData` | `production.ts:223` |
  | `iris_message_resend:resend` | `message-resend.ts:565` |
  | `iris_message_resend:resendFiltered` | `message-resend.ts:644` |
  | `iris_doc_edit:regenerateStorage` | `doc-edit.ts:582` |

  - **What the digest covers.** For each gate, decide whether the digest covers the whole scope text or a value the gate supplies for binding. `resendFiltered`'s scope carries a live match count ("N message(s) match now"), which can change between rounds on a busy queue. *(Amended 2026-11-22 from the Story 44.3 probe, wave-9 decision #138.)* It changes on every round when `to` is omitted, because IRIS sets `to` to the current second (`MessageResend.cls:543`), so the gate binds its status, `from`, a caller-supplied `to` and the cap, not the count. The promote and `regenerateStorage` texts are truncated (10 items, 600 characters), so both bind their full drop lists. The bound is one re-ask, then the new refusal `CONFIRMATION_SCOPE_CHANGED` (sanctioned `S-44.3-scope-changed-refusal`). The promote's planned drop set must be inside the digest.
  - **Bound the re-asks.** A scope that changes on every round must not loop until the client's round limit; the probe showed a 10-round limit. Define the bound, for example one re-ask and then `CONFIRMATION_DECLINED`. A new refusal code is a sanctioned AD-15 change.
- **AC 44.3.4** — Tests on both eras, through the real SDK client over stdio (`serveStdio`), as in AC 43.3.5:
  - an unchanged scope accepts once and proceeds;
  - a changed scope asks again and shows the new scope;
  - a decline after the re-ask changes nothing;
  - a scope that keeps changing hits the bound;
  - a forged state, or a state with a different digest, asks again;
  - a client without elicitation is unaffected.

  **Pinning gate:** remove the digest comparison, and the changed-drops promote test goes red. The path is the wire retry round of a real elicitation exchange, not a direct `ToolContext` call (Rule #59).
- **AC 44.3.5** — Back-compat (Rule #19):
  - on a client that does not declare elicitation, every gate's result is byte-identical;
  - on an unchanged scope, the dialog message, the result and the audit entry are byte-identical to today's (`toEqual` pins).

  The extra scope resolution on the deciding round costs one read-only preview for `resendFiltered` only. Record it, and keep `resendFiltered`'s fail-closed preview (DW-657).
- **AC 44.3.6** — Docs: the AD-34 amendment (proposal §4.3) and PRD FR162 (proposal §4.4) are applied, and `CHANGELOG.md` and a changeset are updated. The tool descriptions are unchanged unless a re-ask changes what they promise; any change goes through the Frozen goldens convention.
- DW-670 (action item `epic-42-retro-item-4-charter-a-story-in-the-next-planned-epic`): on a client that answers the dialog in a second request, `iris_env_promote` execute re-runs its Storage preflight in the accepting round and writes the drops that round finds, while the confirmation binds only the tool and the argument hash. Bind a scope digest into the confirmation state (an AD-34 amendment, one shared helper over all six gates). (action item; chartered by correct-course 2026-11-22)

### Story 44.4: Bootstrap Compile Result Accuracy

**As an** operator, **I want** bootstrap to report `compiled: false` when any bootstrapped class fails to compile, **so that** a broken deployment shows at connect time, not later as a 404 or 500 from a tool.

- **AC 44.4.1** — Probe first (Rules #14/#16, #13). On a throwaway, capture the `POST /api/atelier/v{n}/{ns}/action/compile` envelope in three cases, each on every Atelier version the throwaway images offer:
  - (a) every class compiles;
  - (b) one class of several fails;
  - (c) every class fails.

  Record which fields carry a partial failure: `status.errors`, `status.summary`, `result.content[].errors` and `console`.

  **Contradicted claim, to settle first.** Story 42.3's review found that `General.Compile` replaces the compile status with the status of the documents it updated (`irislib/%Atelier/v1/Utils/General.cls`). A partly failing compile then answers HTTP 200 with the failure **only in the console**, and real documents carry no `errors` (`spec-42-3-ci-workflow.md:464,478`). If that holds, the action item's "read the envelope status and error fields" cannot detect the defect, and AC 44.4.2 picks another oracle that reads no localized text.
- **AC 44.4.2** — **The oracle.** `compiled` is true only when a check that reads no localized message text confirms that every bootstrapped class compiled from the source just deployed (Rule #13). The probe picks one of these and records why:
  - the envelope fields, if AC 44.4.1 shows they carry the failure;
  - a post-compile query of the class dictionary through the existing `action/query` route. For example, check that each class has a `%Dictionary.CompiledClass` row whose timestamp or hash matches its `%Dictionary.ClassDefinition`;
  - an up-to-date check through a `Setup` class method. This changes a bootstrapped class, so the Rule #24 bump applies.

  The localized lines are never parsed, including `Compilation finished successfully` and `ERROR #n`.
- **AC 44.4.3** — **The report.** A partial failure:
  - sets `compiled: false`;
  - names the classes that failed, with the sanitized IRIS text as context (Rule #9);
  - stops the privileged steps, as a thrown compile does today.

  The `unconfigured` branch configures even after a failed compile today. Keep or change that, and pin it. Both call sites are covered: today `packages/shared/src/bootstrap.ts:877-878` and `:919-920` (the ledger's `:746,788` predate Epic 42).
- **AC 44.4.4** — **The other consumers.** `compileProblems` in `scripts/ci-seed-throwaway.mjs` and the check in `packages/iris-dev-mcp/src/__tests__/live-doc-helpers.ts` match English console lines. Each moves to the AC 44.4.2 oracle for bootstrapped classes, or the story records why it stays for fixture compiles, as a documented residual Rule #13 risk.
- **AC 44.4.5** — **Proof.**
  - **Fake Atelier.** A unit test against `packages/iris-mcp-all/src/__tests__/stateful-fake-atelier.ts` answers a partial failure with HTTP 200, and `compiled` is `false`. Mutation: ignore the oracle, and the test goes red.
  - **Localized consoles.** Fixtures with console lines in two non-English locales show that the result does not depend on console text.
  - **Live (Rule #48).** On a throwaway, never the shared instance, a deliberately broken disposable class in the compiled list is reported by name.
- **AC 44.4.6** — Back-compat (Rule #19): on a clean compile, the `BootstrapResult` fields are byte-identical (`toEqual`). Record any extra round trip the oracle adds. `BOOTSTRAP_VERSION` moves only if an IRIS-side class changes.
- DW-685 (action item `epic-42-retro-item-7-charter-a-story-in-the-next-planned-epic`): `bootstrap()` reports `compiled=true` whatever the compile says, because it ignores the Atelier envelope, and `General.Compile` answers HTTP 200 when only some classes fail. Read a signal that is not localized console text (Rule #13). (action item; chartered by correct-course 2026-11-22)

### Story 44.5: Integration Suites Cannot Pass Without Testing

**As a** maintainer reading a green armed CI run, **I want** every passed test to have exercised the live surface, **so that** green means the surface works.

- **AC 44.5.1** — **Inventory** (Rule #56), mechanical and exhaustive as of a named date. It covers every file an armed CI suite runs: `buildLiveSuites()` in `scripts/lib/ci-checks.mjs` (the `integration-*`, `prepublish-*`, `process-gates`, `launcher-live` and `bootstrap-guard*` suites). It lists:
  - each early-return guard;
  - each assertion that sits only inside an `if (!result.isError …)` or `if (created.…)` branch.

  The drafting pass on 2026-11-22 found, in the `*.integration.test.ts` files:
  - 15 `if (…) return;` guards: data 3, interop 8 and ops 4. The ledger names only interop's `:204`, `:219` and `:239`;
  - 33 `result.isError` conditionals: admin 22, interop 10 and ops 1.

  The live-gate files under `packages/iris-mcp-all` hold more `if (…) return;` lines. Many are probably the unarmed opt-in guard (DW-627), which is correct. The inventory classifies each.
- **AC 44.5.2** — **Each site** becomes one of two things:
  - (a) a hard assertion: in an armed run, a missing precondition fails the test;
  - (b) `ctx.skip()` with a reason the suite's `allowedSkips` in `ci-checks.mjs` names, so `ci-live-suite` counts it. An example is an environment that lacks the feature, as admin's `oauthAvailable` already does.

  A silent return is not allowed. A create test that tolerates `isError` asserts success when armed.
- **AC 44.5.3** — **A check against regression.** A check in the default suite, also wired as a step of the CI gates job, fails on a new guard return or a conditional-only assertion in an armed file. The unarmed opt-in pattern is on an allowlist. **Proven red** by re-adding `if (!created.production) return;` to `interop.integration.test.ts`, on the path the gates job runs (Rule #59). The step-equality self-test of Story 42.3 lists the new step.
- **AC 44.5.4** — **The armed run.** One armed CI run of the wave-branch tip is green, and its URL is recorded. This is the epic-done evidence.
  - A suite that newly fails because it now tests something is fixed in the story if the test is wrong. If the product is wrong, it is filed under the ledger rules, never hidden.
  - **DocDB.** With 44.1 merged, decide whether the DocDB lifecycle runs in CI (it needs `%Service_DocDB` enabled, and the Epic 35 F5 gate needs it disabled) or stays on the allowlist with 44.1's narrowed reason. *(Decided at the spec gate, wave-9 decision #147: CI runs the lifecycle. A throwaway-job step enables `%Service_DocDB` after the prepublish suites (the Epic 35 F5 gate has then run with it disabled) and before `integration-data`, whose allowlist becomes empty.)*
- **AC 44.5.5** — Back-compat (Rule #19): no product code changes. The default-suite test count moves only by the new check. The README and CHANGELOG claims about armed CI that Story 42.3 narrowed are made accurate.
- DW-684 (action item `epic-42-retro-item-6-charter-a-story-in-the-next-planned-epic`): armed integration suites can go green without testing. Guard returns report "passed" after a create test that tolerates `isError` (for example `interop.integration.test.ts` `if (!created.production) return;`, and admin's tests that assert only inside `if (!result.isError && created.resource)`). Per suite, use `ctx.skip()` with an allowlisted reason, or a hard assertion. (action item; chartered by correct-course 2026-11-22)
- DW-726 (ledger; routed 2026-11-22): no CI run drives the IRIS-side DocDB record route or its `%UnitTest` classes, so a contract drift between `docdb.ts` and `DocDbRecord` ships green. Run them in the seeded throwaway leg. *(Bullet added at the spec gate, decision #147, Rule 17 1b.)*
- DW-753 (ledger; routed by Story 44.6's fresh check): `credentials-cli-real-keyring.test.ts` is order-dependent (a module-level `fakeStore` no hook clears). Clear it in `beforeEach`. *(Bullet added at the spec gate, decision #147.)*

### Story 44.6: Launcher Provider Works in Copilot Sessions

*(Added 2026-11-22 by the owner's ruling relayed by the Planner, wave-9 decision #134.)* **Due:** with the epic's single end-of-epic release, before 2027-02-01. Its vsix is attached to that release's GitHub Release by hand, as for v1.1.0 (the Planner's step); it needs no new release path and does not depend on DW-720.

**As a** VS Code user of the IRIS MCP Launcher extension, **I want** the servers the extension provides to connect in a Copilot-harness chat session, **so that** they keep working after VS Code removes the Local harness in February 2027.

- **AC 44.6.1** — Probe first (Rules #14/#16). The Story 44.2 probe (VS Code 1.147.0 source) found that the extension's `provideMcpServerDefinitions` returns each server with an empty `env`, and that the connection settings and the password are added only in `resolveMcpServerDefinition`, which VS Code runs only when the Local harness starts a server; Copilot-harness forwarding sends the provided definition as is. From VS Code's shipped source and the official docs, record (with dates):
  - where connection settings and credentials can be supplied outside `resolveMcpServerDefinition`, for example in the definition `provideMcpServerDefinitions` returns, and what forwarding copies from it (`env`, `cwd`, args);
  - **the secret path**: how the server gets the password in a Copilot session without a literal in the definition. Name it (for example the server's own keychain read through `IRIS_SERVER_MANAGER`, or another channel the probe finds), and whether it works for each credential source the extension supports today;
  - whether the provider is told which harness asked, and whether the Local harness still calls `resolveMcpServerDefinition` after the change.
- **AC 44.6.2** — The provided definition carries the non-secret connection settings (host, port, namespace, username, scheme and the other non-secret `IRIS_*` the resolver sets today) and the secret path from AC 44.6.1. *(Amended 2026-11-22 by the owner's rulings on the Story 44.6 probe, relayed by the Planner, wave-9 decision #140.)* **The secret path (Q-A, option A):** `@iris-mcp/shared` lets the `default` profile and each `IRIS_PROFILES` entry take its password from the existing keychain / `IRIS_CREDENTIAL_HELPER` chain, opted into by a new variable that names the entry; with that variable unset, behaviour is unchanged, pinned by a Rule #19 mechanical proof. The user stores the password once with `iris-mcp-credentials set <name>`. The provided definition carries the non-secret `IRIS_*` settings plus that variable and **never a secret**; there is no literal-password opt-in (options B1 and B2 dropped). AD-9 and AD-15 are amended as sanctioned changes. The new path is proven red by breaking it on the path it guards: a fresh server process reading the keychain entry, under a scratch HOME with a fake keychain, never the real one (Rules #48/#59). **Q-B:** VS Code drops `null` env values, so the `env.ts` allowlist is enforced under the Copilot harness by empty-string overrides wherever the server treats `""` as unset; the rest is a documented residual risk in the extension README. **Q-C:** `combineProfiles` is Local-only in this story and documented that way.
- **AC 44.6.3** — Back-compat (Rule #19): under the Local harness the resolver still runs and the servers start exactly as today (same env, same prompts, same cancellation outcome), pinned with assertions that fail on drift. The settings, commands and status bar are unchanged. Every fake of a VS Code API returns a shape the real API can return (Rule #54).
- **AC 44.6.4** — Docs: the extension README's Copilot-harness section, the credential-mode table and `CHANGELOG.md` say what a Copilot session gets and how the password reaches the server. A changeset bumps the extension package. *(Amended 2026-11-22 by the owner's rulings on the Story 44.6 probe, relayed by the Planner, wave-9 decision #140.)* The extension is not in the pnpm workspace and its version follows the `@iris-mcp/*` fixed group through `pnpm run version`, so the shared changeset (`@iris-mcp/shared`, and the packages the release carries) carries it; no extension changeset exists. The story names the vsix as a must-carry artifact of the end-of-epic release and publishes nothing.
- **AC 44.6.5** — The owner's VS Code re-test sitting (Story 44.2 AC 44.2.7, its runbook D-6) gains a provider-check row run on the build that carries 44.6: enable the launcher's servers in a Copilot-harness session and record whether they connect and authenticate. The sitting waits for both 44.2 and 44.6. Without that sitting, the row is marked human-only with the date.

### Story 44.7: Epic 44 Burn-down

This is the `/epic-cycle` burn-down story, chartered on 2026-11-23 at Epic 44's burn-down gate during the unattended run (wave-9 decision #150). It takes every story-closable ledger entry that Epic 44 left with the burn-down owner: 9 entries, within the cap of 12. Each one gets a terminal disposition: resolved, closed with evidence, or closed by decision. Re-deferral is not an allowed outcome (Rule #37). Every item whose suggested fix embeds an unverified claim is probed first on a throwaway (Rules #16/#42). A "resolved" code fix is proven live or mutation-verified (Rule #48). Four entries are `decision-pending` and are not work here: DW-719, DW-720, DW-722 and DW-752. They go to the epic-close decision sheet. A description or schema change is a sanctioned change through the Frozen goldens ledger and the tools-list snapshot (AD-15). A bootstrapped-class change regenerates the embed in this story (Rule #24). No new tool and no new governance key.

- **AC 44.7.1** — Each entry below ends terminal, with its disposition mirrored into the ledger. The disposition tally is counted mechanically (Rule #51).
- **AC 44.7.2** — Back-compat (Rule #19): every behaviour not named by an entry is pinned unchanged.
- DW-723: `iris_docdb_property action=index` on a property that already exists always fails with ERROR #5805. DocDB indexes every property it creates, and the tool re-creates it (`docdb.ts:688-693`; `irislib/%DocDB/Database.cls:384-388`). (ledger; routed from Story 44.1)
- DW-724: a property created by `iris_docdb_property` never matches an `iris_docdb_find` filter. The tool sends no `path`, so the property is never populated, and documents inserted before the property are not backfilled (`docdb.ts:683-687`). (ledger; routed from Story 44.1)
- DW-725: the `iris_docdb_manage` description claims `create` takes optional property definitions, but the input schema has no such field (`docdb.ts:266` vs `:271-284`). (ledger; routed from Story 44.1)
- DW-747: a vscode entry left in the old `.vscode/mcp.json` cannot be cleaned by the CLI while claude-code owns the same server in the shared `.mcp.json`. vscode `remove`/`apply` are refused before the legacy sweep, and doctor's `vscode-local-harness-entries` fix names that refused `apply`. (ledger; routed from Story 44.2)
- DW-754: `iris_doc_compile` reports success for a compile in which a class failed while another class had its Storage written (`compile.ts:135-170` reads `result.content[].errors`, which IRIS never sends). Reuse Story 44.4's `verifyCompiled` check. (ledger; routed from Story 44.4)
- DW-755: `iris_doc_load` and `iris_env_promote` read a compile as successful from per-document errors only (`load.ts:604-640`, `env-promote.ts:975`), the DW-754 root cause. Probe first. (ledger; routed from Story 44.4)
- DW-756: `iris_doc_xml_export` import with `compile: true` judges the compile only by per-file status text (`format.ts:262-310`). Whether IRIS leaves a Storage-written partial failure out of that status is unprobed (Rule #16). (ledger; routed from Story 44.4 review)
- DW-757: `iris_database_manage delete` removes only the CPF entry. The database stays mounted and its `IRIS.DAT` stays on disk, so a second create with the same directory fails with ERROR #60. Probe first: should delete dismount it, and is removing `IRIS.DAT` in scope or by design? (ledger; routed from Story 44.5)
- DW-758: 12 pre-existing armed integration tests assert only `content[0]?.text` `toBeDefined`, so an `isError` result passes them: admin password-validate x2 and permission-check; interop production status, auto-start get/set, event logs x2, queue status, rules, transforms and trace. Each asserts `isError` falsy, or the documented error, verified on a CI-image throwaway. (ledger; routed from Story 44.5 review)
- DW-759: a failed routine (`.mac`/`.int`/`.inc`) in a compile that also writes a class's Storage still reads as success in `iris_doc_compile`, `iris_doc_load` and `iris_env_promote`, because the 44.4 check covers classes only. Probe for a routine oracle that reads no console text. If none exists, close by decision with the limit documented. (ledger; found by Story 44.7's plan, added at its spec gate, decision #151)

### Story 44.8: Local Resolver Hands a Password Only to User-Scoped Servers

*(Added 2026-11-23 by the owner's answer to the Epic 44 decision sheet, relayed by the Planner, wave-9 decision #153: option (c), fix before the release.)* The launcher vsix is a must-carry of the end-of-epic release, as before.

**As a** VS Code user of the IRIS MCP Launcher, **I want** the Local-harness resolver to hand a stored Server Manager password only to a server defined in my user settings, **so that** a workspace's `settings.json` cannot redirect that password to another host.

- **AC 44.8.1:** Probe first (Rule #16). From Server Manager's source (the installed extension or its published source), establish how its authentication session keys a password: by server name only, or by name plus scope. Then verify the claimed class is real on the Local path: a workspace or folder layer that overrides a user-defined server's host, port, scheme or username gets the user's password from `resolveEnvForLabel` (`getServerSpec` merged view + `getSession` by name). If the probe shows this cannot happen, close DW-752 with evidence instead, and the story reports that.
- **AC 44.8.2:** The Local resolver reuses DW-749's `isUserScopedServer` rule. A server whose host, port, scheme or username comes from any workspace, folder or language-specific layer, or whose inspection fails, gets no stored password. Choose the least surprising behaviour for that case: Server Manager's own prompt, or a clear fail-safe message naming the workspace override. Record the choice as a sanctioned AD-15 change in `CHANGELOG.md` and the extension CHANGELOG.
- **AC 44.8.3:** Back-compat (Rule #19). For user-only servers the Local resolver returns exactly the env it returns today: same prompts, same cancellation outcome. This is pinned with assertions that fail on drift.
- **AC 44.8.4:** The guard is mutation-proven on the Local path itself (Rule #59). Every fake returns a shape the real `vscode` / Server Manager API returns (Rule #54).
- DW-752 (ledger; decision-pending until the owner's decision-sheet answer, 2026-11-23): under the Local harness the launcher resolver takes the host from the merged `intersystems.servers` view and the password from Server Manager's session for that name, so a workspace override of a user server's host may receive that password.
- DW-761 (ledger; found by Story 44.8's plan, added at its spec gate, decision #154): the shared Server Manager import (`IRIS_SERVER_MANAGER=auto`) takes a server's definition from the first settings file that names it (workspace before user) and the password from the keychain by server name, so a workspace file may direct a stored password to its own host. Probe first; fix with the same user-scope rule, or close with evidence.

## Epic 45: Security Boundaries (added 2026-11-24)

**Runs on** `feature/feature-wave-10-security-boundaries`, cut from `main` at `11d879d` (released `v1.2.0`). The epic branch is `epic45`, per `_bmad/custom/branch-naming.yaml`. Stories run in order **45.1 → 45.2 → 45.3 → 45.4 → 45.5**.

**Goal:** the safety settings mean what the documentation says, and the documentation says where the real boundary is. After this epic:

- SQL statements sent through the suite are prepared with SQL privilege checking on, so SQL grants apply (45.1);
- a read-only connection never installs, upgrades or repairs anything on IRIS, and any operator can turn the automatic install off (45.2);
- the IRIS side can be removed completely, without touching shared pieces the install did not create (45.3);
- the `block` data policy also turns off the raw-read and code-execution tools, and every server says at startup which of them are on under `redact` or `block` (45.4);
- the README and `SECURITY.md` say what the safety settings protect and what they don't: they guard the agent, and the IRIS account's privileges are the boundary (45.5).

**Context:** GitHub issue #1 ([jbrandtmse/iris-execute-mcp-v2#1](https://github.com/jbrandtmse/iris-execute-mcp-v2/issues/1)), an external user's security feedback from testing commit `9a2f5150` against IRIS for Health Community 2026.2. The Planner verified all four points against `1.2.0` on 2026-11-24, and the owner took decisions (1) to (6) the same day ([sprint-change-proposal-2026-11-24.md](./sprint-change-proposal-2026-11-24.md)). The issue is tracked by the `sprint-status.yaml` action item `epic-45-trigger-item-1-github-issue-1-security-boundaries` (owner `build`, `in-progress`), which closes at the `1.3.0` release.

| Story | Issue #1 point | Owner decision |
|---|---|---|
| 45.1 | 4 (the SQL route prepares with privilege checking off) | (1) |
| 45.2 | 3 (the read-only preset still installs the IRIS side) | (2) |
| 45.3 | 3 (`Setup.Uninstall` removes the web application only) | (3) |
| 45.4 | 1 (the data policy covers the message tools only) | (4) |
| 45.5 | 1, 2 and 4 (the trust model, the SqlProc-in-SELECT residual, the data-policy scope) | (5) |

**Ordering:**

- **45.1 first.** It is the smallest change with the widest effect: one IRIS-side line, and every SQL tool call goes through it.
- **45.2 before 45.3.** After an uninstall, a server with the automatic install on puts the IRIS side back at its next connect. The uninstall docs rest on `IRIS_AUTO_INSTALL=false` to keep a removed instance removed.
- **45.3** owns the install record (what the install created), because it lives in the IRIS-side `Setup` class that the uninstall reads. 45.2 needs no record.
- **45.4** is independent of 45.1 to 45.3.
- **45.5 last.** It is the closing docs rollup and assembles the epic capstone. Under Rule #43 each earlier story still ships its own minimal docs (the variable's row, a one-line capability statement and its default state).

**Shared by every story** (the wave rules carried forward from Epics 38–44):

- **The architecture spine binds every story** (`architecture/architecture-iris-execute-mcp-v2-2026-10-14/ARCHITECTURE-SPINE.md`). Where a story's text and the spine disagree, the spine wins and the story is amended in place. The spine amendments in the sprint change proposal (§4.3: AD-6, AD-8, AD-9, AD-14, AD-15, AD-19, AD-25, AD-26, AD-31) are applied with the proposal, before 45.1 starts.
- Story numbers start at 45.1. 45.0 is left free for `/epic-cycle`'s retro-review gate.
- **Probe before building** (Rules #14/#16/#47). Each story verifies its IRIS and code claims first, in the local `irislib/`/`irissys/` snapshot and then on a throwaway, and amends this text in place if a claim is wrong. Every claim marked **probe** below is unverified at planning time.
- **No new tool and no new governance key.** Tool counts, the presets and `GOVERNANCE_BASELINE` (frozen at `1e62c5ad5bf7`/141, checked with `:check` only) stay unchanged (Rules #23, #25, #28, #53). 45.4 changes the default *state* of existing keys under `block` through a seed layer of the existing cascade (AD-6), never by adding keys or by visibility (AD-7). A story that finds it needs a new tool, action or key stops and amends this text first.
- **Bootstrap discipline.** A story that changes a bootstrapped class regenerates the embed in the same story and records `BOOTSTRAP_VERSION` from → to (Rule #24). It is `1.2.0+5.6cbac260e73f` at the wave start; 45.1 (`REST/Sql.cls`) and 45.3 (`Setup.cls`) move it. A new class joins both rosters (Rule #39). The IPM tree is regenerated only by the release version step (AD-14, Rule #18).
- **Sanctioned behavior changes.** The owner's decisions of 2026-11-24 sanction three AD-15 changes, each named in `CHANGELOG.md` with its story: `S-45.1-sql-privileges`, `S-45.2-read-only-no-install` and `S-45.4-block-raw-tools`. 45.3 changes the documented behavior of `ExecuteMCPv2.Setup.Uninstall()`, which is not a REST route (AD-33 does not bind it), and records it under the same convention as `S-45.3-careful-uninstall`. Tool-text changes, if a story needs any, go through the Frozen goldens convention and regenerate the tools-list snapshot.
- **Back-compat (Rule #19).** Each story names the behavior that must not move and pins it with an assertion that fails on drift. With none of the new settings used and the data policy not `block`, every request and response is byte-identical, except the one new startup warning line (45.4) and the SQL privilege refusal for an account without SQL grants (45.1).
- **Live proof.** Endpoint-backed stories drive the live route, including one destructive-path refusal (Rule #26). Each pinning gate is proven red on the path it guards, and the path is named (Rules #48/#59).
- **Shared IRIS instance.** Other projects use it, and it is never stopped. **No story runs an uninstall, creates or changes a user or role, grants or revokes an SQL privilege, or touches `%ALL` on the shared instance**: the `%ALL` package mapping there serves every namespace (wave-8 decision #49). Those proofs run on a throwaway (`scripts/throwaway-iris.mjs`), under the Lead's standing authorization for testing (wave-8 decisions #49, #55 and #64). Writes to the shared instance go only to disposable `ExecuteMCPv2.Temp.*` classes, removed afterwards.
- **The reporter's probe cases (optional evidence).** The reporter offered his probe class and exact calls (issue #1). If he shares them, 45.1, 45.4 and the 45.5 capstone replay them on a throwaway and record the outcome. They are evidence, never a dependency: no story waits for them.
- **One release.** There is one release, `1.3.0` (minor), at the end of the epic. No story publishes. Each story adds its changeset per the project convention; the Planner raises the bump to minor at release. The Planner merges the wave into `main` at epic-45 done (owner OK 2026-11-24).

**Epic-done gate (Rule #21).** One capstone, `packages/iris-mcp-all/src/__tests__/epic45-capstone-gate.test.ts`, assembled by 45.5 and running in the default suite. It replays issue #1's four points against the built dist servers through the real SDK client:

- **point 1:** under `IRIS_DATA_POLICY=block` every covered raw-read and code-execution key is denied with its data-policy attribution, an explicit governance re-enable wins, and the startup warning names exactly the covered tools that are enabled;
- **point 2:** the README states the SqlProc-in-SELECT residual and the account boundary (a doc-rot guard over the 45.5 section, derived from the same covered-tool source as point 1);
- **point 3:** under `IRIS_GOVERNANCE_PRESET=read-only`, a start against a fake IRIS with no IRIS side sends no write request (no document PUT, no compile, no `Setup_*` call that writes), and a custom-REST tool returns the not-installed refusal while an Atelier-only tool works;
- **point 4:** the SQL route's privilege mode, pinned on the request path: the `ExecuteMCPv2.REST.Sql` class the built server uploads prepares with privilege checking on, and the `iris_sql_query` request carries no privilege control *(amended 2026-11-26 at the Story 45.5 spec gate, wave-10 decision #173)*.

Each point is proven red by reverting its story's guard. The IRIS-side halves (45.1's privilege refusal for an account without a grant, and 45.3's install → uninstall → leftovers-clean round trip) run armed on a throwaway, in **one armed CI run of the wave-branch tip**, whose URL 45.5 records. The epic is done when the default suite and that armed run are green.

**Out of scope:**

- stopping a SELECT from running a `SqlProc` method under the read-only preset: it cannot be done at the suite's layer, so 45.5 documents it (issue #1 point 2);
- filtering SQL or global reads under `redact`: the policy cannot know every table or global that holds patient data, custom message classes included, so `redact` stays scoped to the message tools and 45.5 documents that (decision (4));
- enforcing governance, the data policy or the audit inside IRIS: they guard the agent in the MCP process by design, and the IRIS account's privileges are the boundary (decision (5), AD-31);
- the privilege mode of IRIS's own Atelier `action/query` (`%Api.Atelier.v1:691` and `v6:236` prepare with privilege checking off): it is IRIS's API, so 45.1 probes and 45.5 documents it;
- a launcher-extension setting for `IRIS_AUTO_INSTALL` (it passes through from the environment, as `IRIS_DATA_POLICY` does; a setting would need a new vsix);
- DW-538, DW-719, DW-720 and DW-722;
- publishing a release inside any story.

### Story 45.1: SQL Statements Honor SQL Privileges

**As an** IRIS administrator who gives the MCP account only the SQL grants it needs, **I want** the suite's SQL tools to be refused on tables the account has no grant for, **so that** SQL privileges bound what an agent can read, as they do for every other SQL client.

- **AC 45.1.1** — Probe first (Rules #14/#16), recorded in the story, on a throwaway with a disposable least-privilege user (a role holding the `%Development` resource (`U`) plus the namespace's database resource, no `%All`, no SQL grants; `%Development` is a resource, the role is `%Developer`) and a disposable table: *(Amended 2026-11-25 at the Story 45.1 spec gate, wave-10 decision #157, from the probe.)*
  - **The parameter.** `%SQL.Statement.%Prepare(text, checkPriv, noAudit)` (`irislib/%SQL/Statement.cls:513-519`) checks privileges at prepare time when `checkPriv` is 1, the default. Record what the user gets with `checkPriv` 1 and 0: the SQLCODE and message for a SELECT, an INSERT, an UPDATE and a DELETE on a table without a grant, and what changes after `GRANT SELECT`.
  - **Execution-time checks.** The class comment says `checkPriv` does not cover "privileges checked at the time of execution". Record which checks remain with `checkPriv` 0, so the README states the difference exactly.
  - **SqlProc functions.** Whether a SELECT that calls a `SqlProc` class method needs `EXECUTE` on it when checking is on. If it does, record it: it narrows issue #1 point 2 for a least-privilege account, and 45.5 says so.
  - **Atelier's own route.** `%Api.Atelier.v1:691` and `v6:236` prepare `action/query` with `checkPriv` 0. Record whether the same user reads the ungranted table through Atelier's `action/query` directly. This is IRIS's API and out of scope to change, but 45.5 must state it.
  - **The account.** The privileges a least-privilege account needs for the SQL tools (the web application requires `%Development`).
- **AC 45.1.2** — `ExecuteMCPv2.REST.Sql.Perform` (`src/ExecuteMCPv2/REST/Sql.cls:191`) prepares with privilege checking **on**, with **no off-switch**: no parameter, no request field and no environment variable turns it off. A privilege failure is reported with IRIS's SQLCODE and message through `SanitizeError` (Rule #9), as every SQL error is today.
- **AC 45.1.3** — **Every caller of the route still works with checks on.** The only caller is `packages/iris-dev-mcp/src/tools/sql.ts` (as of 2026-11-24; re-enumerate, Rule #56): `iris_sql_query`, and `iris_sql_execute` with and without `readOnly`, `countOnly`, `IRIS_SQL_READ_ONLY`, `IRIS_SQL_MAX_ROWS` and `IRIS_SQL_MAX_ROWS_AFFECTED`.
  - For an account with `%All` and for an account with the grants a statement needs, the statement-type classification, the read-only and cap declines (`SQL_READ_ONLY`, the cap refusals) and the results are unchanged.
  - For an account without the grant, the statement fails at prepare, before classification. Record the ordering change: prepare runs before every refusal check, so such an account now answers the privilege error instead of `SQL_READ_ONLY` (a non-SELECT on a read-only path), the `countOnly` refusal, or the two cap refusals (`capNotCountable`, `noJournal`). Nothing runs in any case. *(Amended 2026-11-25 at the Story 45.1 spec gate, wave-10 decision #157, from the probe.)*
  - Confirm the bootstrap's `Setup_*` SqlProc calls and the other server-built queries go through Atelier's `action/query`, not this route, so they are unaffected.
- **AC 45.1.4** — **Proof (Rules #26, #48, #59)**, on a throwaway, through the tool over the live route:
  - the least-privilege user is refused on the ungranted table; after `GRANT SELECT` it gets the rows; after `REVOKE` it is refused again;
  - an account with `%All` gets byte-identical results to the pre-story capture;
  - **proven red:** with `checkPriv` set back to 0, the refusal test goes red. The path is the MCP tool call to the live `/dev/sql/execute` route, not a direct class call;
  - one destructive-path refusal (an INSERT by the least-privilege user) changes nothing, checked by a count.
- **AC 45.1.5** — Bootstrap: the embed is regenerated, `BOOTSTRAP_VERSION` from → to is recorded (Rule #24), no class is added, and `ExecuteMCPv2.Tests.BaseTest` (the ObjectScript test that covers `Sql.cls`; `Sql.cls` has no tests of its own, since Story 38.5 chose a live gate) passes on the throwaway with the reported `total` checked against the expected `Test*` count (Rule #35). The privilege proof itself is a TypeScript live gate, because it needs a non-`%All` user, which only a throwaway may have. *(Amended 2026-11-25 at the Story 45.1 spec gate, wave-10 decision #157, from the probe.)*
- **AC 45.1.6** — Back-compat (Rule #19): for an account with `%All`, every SQL tool's request and response bytes are unchanged, pinned against the Story 38.5 goldens and the existing `sql-safety` gates. The sanctioned change `S-45.1-sql-privileges` covers only the refusal for an account without a grant.
- **AC 45.1.7** — Minimal docs (Rule #43): the dev README's SQL section says the SQL tools honor the account's SQL privileges, names the Atelier residual from AC 45.1.1, and `CHANGELOG.md` and a changeset name `S-45.1-sql-privileges`. Tool descriptions change only if the probe shows they promise otherwise (Frozen goldens convention).
- **Optional evidence:** the reporter's SQL cases (issue #1), replayed if he shares them.
- Issue #1 point 4 (the SQL route prepares with privilege checking off; `Sql.cls:191`, added in Story 38.5 `06b1b209`, whose spec recorded it as parity with `action/query`). Owner decision (1), 2026-11-24.

### Story 45.2: Auto-Install Setting, Off Under Read-Only

**As an** operator who points the suite at an instance to look, not touch, **I want** the servers to install nothing on IRIS unless I allow it, **so that** a read-only connection changes nothing, and any connection can be kept from deploying code.

- **AC 45.2.1** — **The setting.** A new variable, `IRIS_AUTO_INSTALL` (`true` or `false`, case-insensitive; unset or empty means unset; a malformed value fails startup naming the variable, AD-8):
  - unset, the automatic install is **on** in every mode, except under `IRIS_GOVERNANCE_PRESET=read-only`, which forces it **off**;
  - **per profile:** an `IRIS_PROFILES` entry may carry `autoInstall` (`true`/`false`). It belongs to that entry alone and is never inherited from the `default` entry (AD-9's rule for safety controls, as `dataPolicy`); an omitted value falls to `IRIS_AUTO_INSTALL`, then to the default above. Server Manager-imported profiles take `IRIS_AUTO_INSTALL`. The governance file is not a channel (the preset is environment-only too);
  - **conflict:** an explicit `IRIS_AUTO_INSTALL=true`, or an explicit `autoInstall: true` on any profile, together with `IRIS_GOVERNANCE_PRESET=read-only`, fails startup with an error that names both settings (and the profile) and the way out. It never silently picks one.
  - `iris_server_profiles` reports each profile's effective `autoInstall` and its source, as additive fields (AD-15), so an agent can see why a tool answers "not installed". The frozen wire golden holds that tool's output on all five servers, so the new fields ship with sanctioned-change ledger entries under `S-45.2-read-only-no-install`; AC 45.2.5's byte-identity covers the startup requests, `BootstrapResult` and every field that existed before. *(Amended 2026-11-25 at the Story 45.2 spec gate, wave-10 decision #158, from the plan's source probe.)*
- **AC 45.2.2** — **With the automatic install off, the server never writes to IRIS on connect.** No document upload, no compile, no `Configure`, `ConfigureMapping` or `EnsureUnitTestRoot` call, on every probe branch (`missing`, `stale`, `unconfigured`). It still probes, read-only. **Probe:** list every request the off path sends and confirm each is a read (the version and configuration reads are SqlProc calls through Atelier `action/query`).
  - `current`: the Story 44.4 compile/currency check still runs (two Atelier reads), and its report is unchanged.
  - `missing`, `stale` (an older marker) and `unconfigured`: the custom REST service is treated as **not available** for that profile. Every tool call that needs `/api/executemcp/v2` returns a clear refusal (a new stable code in the refusal catalog, for example `IRIS_SIDE_NOT_INSTALLED`) that says what was found, and the three ways out: start once without the read-only preset (or with `IRIS_AUTO_INSTALL=true`), or install through IPM (`zpm "install iris-execute-mcp-v2 <version>"`). The call never reaches older classes. (Precisely: no tool call does, once the gateway refuses. `iris_execute_tests` also calls `ExecuteMCPv2.Setup_EnsureUnitTestRoot()` through Atelier, but only after its custom-REST guard read, which is refused first, and the refused call sends nothing more. The bootstrap probe itself still reads through the deployed `Setup` class (`GetBootstrapVersion`, `IsConfigured`), and the off path's reads also include two Atelier `GET doc` calls, for `Setup` and `InstallGuard`.) *(Amended 2026-11-25 at the Story 45.2 spec gate, wave-10 decision #158, from the plan's source probe.)*
  - Tools that use only the Atelier API keep working. The refusal sits in the one gateway (AD-1), keyed on the custom REST path prefix per profile, so no tool needs a per-tool flag. **Probe:** confirm no tool reaches the custom REST service by another path.
  - `newer`, `foreign` and `unknown` behave as today (no write; one warning; the server goes on with what is deployed).
  - **IPM-owned installs** (`ExecuteMCPv2.InstallGuard` present) behave exactly as today in both modes (owner decision (2)): nothing is written, one warning names the `zpm` command.
- **AC 45.2.3** — **The startup log** says once per profile that the automatic install is off and why (the variable, the profile field or the preset), and what it found. Credentials are never logged.
- **AC 45.2.4** — **Proof (Rules #48, #59).** Through the real server start paths (the `default` profile bootstraps inline in `McpServerBase.start`; other profiles, and a `default` whose start-time health check failed, go `getOrCreateClient` → `establishProfile` → `attemptProfileBootstrap` → `bootstrap`; both paths are armed and both are proven) *(Amended 2026-11-25 at the Story 45.2 spec gate, wave-10 decision #158, from the plan's source probe.)* against a fake IRIS that records every request (`stateful-fake-atelier.ts` or `scripts/lib/fake-iris-listener.mjs`), never a direct `bootstrap()` call:
  - read-only and a `missing` IRIS side: zero write requests, the not-installed refusal from a custom-REST tool, and a working Atelier-only tool;
  - the same for `IRIS_AUTO_INSTALL=false` without the preset, and for a per-profile `autoInstall: false` beside a profile that installs;
  - the conflict fails startup with the named error;
  - **proven red:** remove the preset check, and the read-only start sends document PUTs.
  - **Live (Rule #48),** on a throwaway: a read-only server against an instance with no IRIS side changes nothing (the class list, the web applications, `%ALL` and `^UnitTestRoot` are unchanged), and a later normal start installs.
- **AC 45.2.5** — Back-compat (Rule #19): with `IRIS_AUTO_INSTALL` unset, no `autoInstall` field and no read-only preset, the startup requests and the `BootstrapResult` are byte-identical (the startup section of the golden ledger), and every tool behaves as today. The sanctioned change `S-45.2-read-only-no-install` covers the read-only preset no longer installing.
- **AC 45.2.6** — Minimal docs (Rule #43): the README's variable table gains `IRIS_AUTO_INSTALL` with its default and the read-only rule; the Quick Start line "The IRIS side installs itself", the read-only section and the IPM section (whose "`zpm uninstall` hands it back to the server" no longer holds with the automatic install off) say what changes; `CHANGELOG.md` and a changeset name `S-45.2-read-only-no-install`.
- **Upgrade note, recorded in the story and the CHANGELOG:** 45.1 and 45.3 move `BOOTSTRAP_VERSION`, so after upgrading to `1.3.0` every existing read-only-only deployment finds a `stale` IRIS side and its custom-REST tools refuse until the IRIS side is upgraded once (a normal start, or IPM). See the proposal's conflicts section.
- Issue #1 point 3 (the read-only preset still bootstraps the IRIS side: `packages/shared/src/bootstrap.ts` never reads the preset). Owner decision (2), 2026-11-24.

### Story 45.3: Careful Uninstall of the IRIS Side

**As an** IRIS administrator removing the suite, **I want** one documented step that removes everything the install created and nothing it didn't, **so that** an instance can be returned to how it was without breaking other users of shared pieces.

- **AC 45.3.1** — Probe first (Rules #14/#16), recorded in the story, on a throwaway:
  - **Self-removal.** How the `ExecuteMCPv2` package can be removed safely, since a class should not delete itself while it runs. Candidates: a documented two-command line in which `Setup.Uninstall()` removes the configuration and returns, then `$System.OBJ.DeletePackage("ExecuteMCPv2")` (a `%SYSTEM` call, not ours) removes the classes; `Uninstall` starting a `JOB` of a non-`ExecuteMCPv2` routine; or a Node-side command that calls `Uninstall` and then deletes the documents through Atelier. Record what each does and pick the safest. *(Amended 2026-11-25 at the Story 45.3 spec gate, wave-10 decision #162, from the probe.)* On IRIS 2026.2 a method of `ExecuteMCPv2.Setup` can delete the `ExecuteMCPv2` package, its own class included, with `$System.OBJ.DeletePackage` and keep running to the end, in a terminal and through Atelier `action/query`, so the uninstall is one command. A `JOB` of `DeletePackage` works but is asynchronous; an Atelier `DELETE` follows the `%ALL` mapping to the mapped database.
  - **`%ALL` semantics.** In `irissys/Config/MapPackages.cls`, `Config/MapGlobals.cls`, `Config/MapRoutines.cls` and `Config/Namespaces.cls`: how to list every mapping of `%ALL`, how to delete one package mapping, and how to delete the `%ALL` namespace definition. *(Amended 2026-11-25 at the Story 45.3 spec gate, wave-10 decision #162, from the probe.)* List `%ALL`'s mappings with the `Config.MapPackages`, `Config.MapGlobals` and `Config.MapRoutines` `:List` class queries; their SQL projections return the package mapping under all three. `Config.Namespaces.Delete("%ALL")` deletes `%ALL` together with every mapping in it and never refuses. `%ALL` appears in `Config.Namespaces:List`, but no process can switch to it.
  - **Shadowed copies.** With the `%ALL` mapping in place, documents uploaded in any namespace land in the mapped database. Record whether a namespace that had the classes before the mapping keeps a shadowed copy that reappears once the mapping is gone, and remove such copies too.
  - **The install record's home.** Where the record lives so that it survives deleting the classes and the uninstall can read it. *(Amended 2026-11-25 at the Story 45.3 spec gate, wave-10 decision #162, from the probe.)* A global, `^ExecuteMCPv2.InstallRecord`, in each namespace where an install step ran: the `%ALL` package mapping does not map the package's globals, and the global survives deleting the classes. `EnsureUnitTestRoot` also runs in every namespace `iris_execute_tests` targets, so records can exist in several namespaces, and the uninstall reads them all. Not a new system-level write (the Consistency Conventions allow only the one listed).
- **AC 45.3.2** — **The install records what it created**, IRIS-side, so the bootstrap path and the IPM path (`module.xml` invokes `Configure` and `ConfigureMapping`) record alike:
  - whether `ConfigureMapping` created the `%ALL` namespace, or found it;
  - whether it created the `ExecuteMCPv2` mapping in `%ALL`, and the database it pointed to;
  - whether `EnsureUnitTestRoot` set `^UnitTestRoot`, in which namespace, and the value it set;
  - the namespace(s) the classes were deployed to.

  The record is written only after the step it describes succeeds, and a repeated install never overwrites "we created it" with "it existed".
- **AC 45.3.3** — **The uninstall removes:**
  - the `/api/executemcp/v2` web application;
  - the `ExecuteMCPv2` package mapping in `%ALL`;
  - the `ExecuteMCPv2` classes, shadowed copies included (AC 45.3.1);
  - the `%ALL` namespace **only** when the record says the install created it **and** no other mapping (package, global or routine) is left in it;
  - `^UnitTestRoot` **only** when the record says the install set it **and** its value is still the value set;
  - the record itself, last.

  It reports what it removed and what it left, with the reason for each item left, and a failure is reported with the real IRIS text (Rule #9), never silent. It is idempotent: a second run removes nothing and reports that.
- **AC 45.3.4** — **Edge cases, each pinned:**
  - **No record** (an install by `1.2.0` or earlier): `%ALL` and `^UnitTestRoot` are left in place, and the report names them with the manual commands, because without a record the uninstall cannot know they were the install's. *(Judgment call, flagged in the proposal: fail safe.)*
  - **IPM-owned** (`ExecuteMCPv2.InstallGuard` present): the uninstall removes the configuration only and says to run `zpm "uninstall iris-execute-mcp-v2"` for the classes, so IPM's own record stays consistent. The probe confirms the order that works (configuration first, then `zpm uninstall`, because `zpm uninstall` deletes `Setup`).
  - **A running server with the automatic install on** reinstalls the next time it starts, or the first time it uses a profile for this instance that it had not used yet (a profile is set up once per server process); until then its custom-REST tools fail. *(Amended 2026-11-25 at the Story 45.3 spec gate, wave-10 decision #162, from the source probe.)* The report and the docs say to set `IRIS_AUTO_INSTALL=false` (45.2) or remove the client configuration first.
- **AC 45.3.5** — **How it is offered.** The choice between a documented one-liner, a CLI command and an MCP tool is a probe outcome, recorded with its reason (the Planner leans to the documented one-liner plus whatever the probe shows is safe). An MCP tool would be a new tool and needs Rules #28 and #53 and an amendment of this epic first; it would also remove the service its own server uses. *(Decided 2026-11-25 at the Story 45.3 spec gate, wave-10 decision #162.)* The documented one-liner `Do ##class(ExecuteMCPv2.Setup).Uninstall()`, run in an IRIS terminal by a user with `%Admin_Manage`. It is not an SQL procedure, so no SQL client or agent can call it; no tool or CLI is added.
- **AC 45.3.6** — **Live proof (Rules #48, #49, #59)** on a throwaway, never the shared instance. A convergence round trip: snapshot (classes, web applications, `%ALL` and its mappings, `^UnitTestRoot`) → install → uninstall → snapshot again, which must equal the first. Seeded variants:
  - a `%ALL` that existed before the install with a foreign mapping: it and that mapping survive;
  - a `^UnitTestRoot` set before the install: it survives; one changed after the install: it survives;
  - two namespaces with the suite: the report says what the other one loses (the instance has one web application and one mapping).

  **Proven red:** remove the "created by us and empty" check, and the seeded foreign `%ALL` is deleted. The `%ALL` part of the snapshot is read with the `:List` queries (AC 45.3.1), not SQL. *(Amended 2026-11-25 at the Story 45.3 spec gate, wave-10 decision #162, from the probe.)*
- **AC 45.3.7** — Bootstrap: `Setup.cls` changes, so the embed is regenerated and `BOOTSTRAP_VERSION` from → to is recorded (Rule #24); a new class, if any, joins both rosters (Rule #39). The `Setup` ObjectScript tests pass with the `total` checked (Rule #35). The IPM tree is not regenerated here (Rule #18).
- **AC 45.3.8** — Back-compat (Rule #19): `Configure`, `ConfigureMapping`, `IsConfigured`, `EnsureUnitTestRoot` and `GetBootstrapVersion` keep their signatures and return values, pinned; the install's visible effects are unchanged apart from the record. The behavior change of `Uninstall` is recorded as `S-45.3-careful-uninstall`.
- **AC 45.3.9** — Docs: a README section "Removing the IRIS side" with the step, what it removes and leaves, the edge cases above, and what `zpm "uninstall iris-execute-mcp-v2"` leaves behind (it replaces the two-command note in the IPM section, `README.md` about line 371). `CHANGELOG.md` and a changeset.
- Issue #1 point 3 (`Setup.Uninstall()`, `src/ExecuteMCPv2/Setup.cls:103`, deletes only the web application; the install also creates a `%ALL` namespace, a package mapping and `^UnitTestRoot`). Owner decision (3), 2026-11-24.

### Story 45.4: Block Turns Off Raw-Read and Code-Execution Tools

**As an** operator who sets `IRIS_DATA_POLICY=block` on a profile with patient data, **I want** the tools that read data raw or run code to be off unless I turn them on, **and** every server to tell me at startup which of them are on, **so that** `block` keeps body data away from the agent, and I can see what the policy does not cover.

- **AC 45.4.1** — **The covered set**, exhaustive as of a named date (Rule #56), starting from the residual rows of `tool_support.md` "PHI data policy scope" (as of 2026-10-17). Each residual tool gets a verdict: **covered** (off under `block`) or **stays residual** (with the reason, documented).
  - **Covered, by owner decision (the floor):** `iris_sql_query`, `iris_sql_execute`, `iris_global_get`, `iris_global_list`, `iris_execute_command`, `iris_execute_classmethod`.
  - **Recommended covered, to confirm at the spec gate:** `iris_execute_tests` and `iris_test_coverage` (they run test-class code and return result text), and `iris_transform_test` (it runs a DTL, which may embed `<code>`, on a caller-supplied message and returns the result).
  - **Judgment calls, to decide at the spec gate:** `iris_docdb_document:get` and `iris_docdb_find` (raw reads of stored documents; recommended covered), `iris_task_run` (runs an existing task's code, no caller code; recommended residual), `iris_analytics_mdx`, `iris_lookup_manage:get`, `iris_lookup_transfer`, `iris_sql_analyze`, `iris_test_status`, the document-source tools and `iris_audit_events` (recommended residual).

  The set is declared once (for example a marker on each covered `ToolDefinition`, or one exported list), and a cross-package test in `packages/iris-mcp-all` (Rule #45) checks it mechanically against an independent signal (Rule #44): every covered key exists on some server, every residual row of the scope table has a verdict, and the README and `tool_support.md` lists match the declaration. *(Amended 2026-11-25 at the Story 45.4 spec gate, wave-10 decision #169.)* **The covered set is 12 keys:** the owner floor; `iris_execute_tests`, `iris_test_coverage` and `iris_transform_test`; `iris_docdb_document:get` and `iris_docdb_find`; and `iris_docdb_document:delete`, which returns the deleted document and is enabled by default (added by wave-10 decision #172). They are declared once as `DATA_POLICY_BLOCK_KEYS` in `@iris-mcp/shared`. The other judgment calls stay residual, each with its reason documented. Two tools that the 2026-10-17 scope classifies as not applicable move to residual: `iris_global_list` (in the owner floor) and `iris_locks_list` (its lock references carry subscript values; it stays on under `block`). The scope's as-of date moves to 2026-11-25. Write tools that run code (compile or load, start a production, build a cube, run a task) stay on under `block` alone; the docs recommend `block` together with `IRIS_GOVERNANCE_PRESET=read-only`.
- **AC 45.4.2** — **The mechanism is governance, not visibility.** Under the profile's effective `block` (per profile, as `dataPolicy` resolves today, AD-26), each covered key seeds **disabled** through a new seed layer of the AD-6 cascade, placed above the preset seed and below every explicit layer: `env.profile ?? env.global ?? file.profile ?? file.global ?? inheritedDisable ?? dataPolicySeed ?? presetSeed ?? defaultSeed`.
  - **Why governance:** `dataPolicy` and governance are both per profile, while visibility (`IRIS_TOOLS_ENABLE`/`IRIS_TOOLS_DISABLE`, presets) is per server and is never a safety control (AD-7).
  - **Explicit re-enable wins.** An explicit `true` for the key in `IRIS_GOVERNANCE` or the governance file (per profile or global) enables it under `block`, and the startup warning names it (AC 45.4.4).
  - **Above the preset,** so `block` also turns off `iris_sql_query`, which the read-only preset leaves enabled.
  - **Parent keys.** A seeded disable is not an explicit disable, so it is not inherited (AD-6): `iris_sql_query` carries its own seed entry, and an explicit enable of `iris_sql_execute` does not enable `iris_sql_query`.
  - A denial is the existing `GOVERNANCE_DISABLED`, with the additive attribution field `dataPolicyApplied: "block"` (as `presetApplied` is; the audit entry copies it) *(amended 2026-11-25 at the Story 45.4 spec gate, wave-10 decision #169)*, and `configSource` gains the value `"dataPolicy"` for these keys. `iris_server_profiles`, the governance resource and the `iris-mcp-governance` CLI's `effective` and `universe` renders read the same engine (AD-6) *(amended 2026-11-25 at the Story 45.4 spec gate, wave-10 decision #169)*. The story records the field names and whether reusing `DATA_POLICY_BLOCKED` instead is better.
  - `GOVERNANCE_BASELINE` and the key set are untouched (Rules #20, #23); `pnpm gen:governance-baseline:check` stays green.
- **AC 45.4.3** — **`redact` and `allow` are unchanged in behavior.** Under `redact` (the default) the covered tools stay as they are; the policy covers the message tools only, and the docs say so (45.5, with this story's minimal docs).
- **AC 45.4.4** — **The startup warning.** At most one `[WARN]` line per server process, written when at least one profile's effective policy is `redact` or `block`. It names, per such profile (grouped when several profiles share the list), the covered tools that are enabled there and callable (visible and governance-enabled), says they are outside the data policy, and points to the README's "PHI data policy" section (45.5 may point it at "What the safety settings protect" instead) *(amended 2026-11-25 at the Story 45.4 spec gate, wave-10 decision #169)*. Under `block` it lists only the tools an operator re-enabled explicitly, which is how a re-enable is logged. With none enabled, there is no line. It never names a hidden tool's key beyond what discovery already shows (AD-7), and never logs values.
- **AC 45.4.5** — **Proof (Rules #48, #59)**, through the real SDK client against the built server over the call path (`handleToolCall`), not a direct `effective()` call:
  - under `block`, every covered key is denied with the attribution; with an explicit re-enable it runs and the warning names it;
  - under `redact`, the covered tools run and the warning names them; under `allow`, no warning;
  - a per-profile `block` beside a `redact` default disables only that profile's keys;
  - **proven red:** remove the seed layer, and the `block` denial test goes red.
- **AC 45.4.6** — Back-compat (Rule #19): under `redact` and `allow`, every tool result, every `iris_server_profiles` field and every governance verdict is byte-identical (pinned); the only new output is the warning line. The sanctioned change `S-45.4-block-raw-tools` covers the covered keys turning off under `block` and the warning line.
- **AC 45.4.7** — Minimal docs (Rules #30, #43): the README's `IRIS_DATA_POLICY` row and "PHI data policy" section, and `tool_support.md` (each covered tool's default state under `block`: off, re-enabled by an explicit governance key), are updated; `CHANGELOG.md` and a changeset name `S-45.4-block-raw-tools`.
- **Optional evidence:** the reporter's data-policy cases (issue #1), replayed if he shares them.
- Issue #1 point 1 (`IRIS_DATA_POLICY` is applied only by the interop message tools, `packages/shared/src/data-policy.ts`; `iris_sql_query`, `iris_sql_execute`, `iris_global_get` and `iris_global_list` read the same data in full, and `iris_production_logs` shows Event Log text under `redact`). Owner decision (4), 2026-11-24.

### Story 45.5: What the Safety Settings Protect

**As a** person choosing how to connect the suite to an instance with sensitive data, **I want** one plain account of what the safety settings protect and what they don't, **so that** I pick the IRIS account and settings that actually bound what an agent can do.

- **AC 45.5.1** — **README section "What the safety settings protect"**, stating:
  - governance, the presets, the confirmation dialogs, the audit log and the data policy, and the SQL safety settings (`IRIS_SQL_READ_ONLY`, `IRIS_SQL_MAX_ROWS_AFFECTED`, `IRIS_SQL_MAX_ROWS`, `IRIS_SQL_TIMEOUT`), run in the MCP process and guard the **agent**, not the IRIS **account**; anyone with the same account can call IRIS directly (the `/api/executemcp/v2` routes, the Atelier API) and none of them applies; tool visibility (`IRIS_TOOLS_*`) is named as not a safety control (AD-7) *(amended 2026-11-26 at the Story 45.5 spec gate, wave-10 decision #173, Rule #56)*;
  - the IRIS account's privileges are the real boundary: a least-privilege account, SQL grants only where needed, no `%All`, a separate read-only IRIS account for look-don't-touch connections, and what `%Development` allows (the web application requires it; it lets the account run ObjectScript through the command route and Atelier, which reads globals subject to the database resources, so the database resources are the data boundary for such an account);
  - the read-only preset limits statement types and the suite's write tools, not what a query can call: a SELECT can call a `SqlProc` method, which runs with the account's privileges (with 45.1's finding on `EXECUTE`);
  - SQL statements through the suite honor SQL privileges (45.1), and Atelier's own `action/query` does not check them at prepare (45.1's probe result);
  - the data-policy scope: `redact` (the default) covers the message tools only, and the section names `iris_sql_query`, `iris_sql_execute`, `iris_global_get`, `iris_global_list` and Event Log text (`iris_production_logs`) as **not** covered; `block` also turns off the raw-read and code-execution tools (45.4's list), which an operator can re-enable explicitly;
  - the audit log records MCP tool calls only; a direct REST call is not in it, and IRIS auditing covers those;
  - pointers to the automatic-install setting (45.2) and "Removing the IRIS side" (45.3).

  The covered-tool list in the section is derived from, or checked against, 45.4's declaration by the doc-rot guard (Rule #45), so it cannot drift.
- **AC 45.5.2** — **Links:** each of the five server READMEs, and the governance variable docs (the README rows for `IRIS_GOVERNANCE`, `IRIS_GOVERNANCE_PRESET`, `IRIS_GOVERNANCE_FILE`, `IRIS_DATA_POLICY` and `IRIS_AUDIT_LOG`, and the `iris-mcp-governance` CLI section), link to the section.
- **AC 45.5.3** — **`SECURITY.md`** (it exists since Story 42.5 and already routes reports through GitHub private vulnerability reporting, the Security tab's "Report a vulnerability", with no email address; the Planner enabled it on the repository on 2026-11-24). It gains the trust-model summary in short, and its scope paragraph is corrected: today it says "a way around the governance controls of the servers … is in scope", which reads as if calling IRIS directly with the same account were a vulnerability. The new text: getting past a governance control **through the servers' tools** is in scope; using the account directly is not, because the controls guard the agent and the account's privileges are the boundary. No email address is added.
- **AC 45.5.4** — **`tool_support.md` and the docs rollup** (Rules #30, #43): the PHI scope table's "Under `block`" column, added by 45.4, is enriched *(amended 2026-11-25 at the Story 45.4 spec gate, wave-10 decision #169)*, the default states that changed (45.2, 45.4) are stated where each tool is documented, and the earlier stories' minimal docs are enriched, never first-written here. `docs/client-config/*.md` and the per-server READMEs that show `IRIS_GOVERNANCE_PRESET=read-only` mention the automatic-install rule.
- DW-766: the SQL tools' minimum account (`%Development:U` plus the namespace's database resource) is proven only where the namespace's globals, routines and the `ExecuteMCPv2` classes share one database. Before the section states the minimum account, probe a split or mapped database layout on a throwaway (Rule #34) and state the extra resource it needs, or name the single-database limit. *(Added 2026-11-25 at the Story 45.1 ledger adjudication, from its code review.)*
- DW-771 (owner decision 2026-11-25, wave-10 decision #171: the five setup procedures stay and are documented). In plain words, the section says:
  1. The five `ExecuteMCPv2.Setup` procedures the install uses (`Configure`, `ConfigureMapping`, `IsConfigured`, `EnsureUnitTestRoot`, `GetBootstrapVersion`) can be called through SQL, including through the built-in Atelier interface, which does not apply the SQL `EXECUTE` check. The IRIS account's privileges are the boundary.
  2. IRIS refuses a limited account on the two install procedures (`Configure`, `ConfigureMapping`). The read procedures are harmless. `EnsureUnitTestRoot` only sets `^UnitTestRoot` when it is empty, and only to the IRIS manager directory.
  3. The residual, named: an agent using `iris_sql_query` on a read-only server connected with an admin account can call `Configure` and `ConfigureMapping` through a `SELECT`. `iris_sql_query` rolls the statement back, which undoes `Configure`'s change to the web application, but not `ConfigureMapping`'s: when the `%ALL` namespace or the `ExecuteMCPv2` mapping is missing, the call puts them back in `iris.cpf` and in the running configuration, while `Config.Namespaces` and `Config.MapPackages` report them absent. Called without a rollback (Atelier `action/query`), `Configure` can point the web application at another namespace. This is the issue #1 point 2 class. *(Amended 2026-11-26 at the Story 45.5 spec gate, wave-10 decision #173, from the plan's probe B; it corrects the premise of #171 and is back with the owner as DW-786.)*
  4. The mitigations: a least-privilege account, or `block` (which turns `iris_sql_query` off, 45.4).

  *(Added 2026-11-25 at the Story 45.3 spec gate, wave-10 decision #164; replaced 2026-11-25 by the owner's decision, #171.)*
- DW-773: the least-privilege guidance states what such an account sees today at each automatic-install setting: with the install off, one "could not confirm the web application" warning on every start, and its tools run; with the install on (the default), every connect recompiles the classes and fails `Configure` with the `%Admin_Manage` warning, and its tools run. The section describes only behavior that has shipped; if the epic's burn-down story fixes DW-773, that story updates this text in the same change. *(Added 2026-11-25, wave-10 decision #167, Planner.)*
- The 45.4 startup `[WARN]` line points to the README's "PHI data policy" section until this story writes "What the safety settings protect". This story then repoints the warning and its doc-claims pin to the new section in the same change. *(Added 2026-11-25, wave-10 decision #170.)*
- **AC 45.5.5** — **The capstone** (the epic-done gate above): `epic45-capstone-gate.test.ts` in the default suite, each point proven red by reverting its story's guard, and the armed throwaway run's URL recorded. It includes a least-privilege leg (decision #166): hermetic in the default suite, and armed on the seeded throwaway through `prepublish-all`. *(Amended 2026-11-26 at the Story 45.5 spec gate, wave-10 decision #173.)*
- **AC 45.5.6** — Back-compat (Rule #19): docs, the capstone, and one product string: the startup warning's last sentence becomes `See "What the safety settings protect" in the README.` (decision #170; the line is new in `1.3.0`, under `S-45.4-block-raw-tools`). No other product code changes in this story. *(Amended 2026-11-26 at the Story 45.5 spec gate, wave-10 decision #173.)* `CHANGELOG.md` and a changeset; the release handoff names `1.3.0` and what it must carry (every `@iris-mcp/*` package through the fixed group, with the new IRIS-side embed in `@iris-mcp/shared`), and that the IPM tree is stamped at the version step.
- **Optional evidence:** the capstone replays the reporter's probe cases if he has shared them by then.
- Issue #1 points 1, 2 and 4 (the README should say the data policy's scope, that read-only does not stop a SELECT from calling SqlProc methods, and that the safety settings live in the Node process). Owner decision (5), 2026-11-24.

### Story 45.6: Epic 45 Burn-down, IRIS Side

This is the first of two `/epic-cycle` burn-down stories, chartered on 2026-11-26 at Epic 45's burn-down gate during the unattended run. The split along the `Setup.cls` seam was accepted by the Planner (wave-10 decision #175). This story takes the 7 story-closable ledger entries that change the IRIS-side classes, their tests or the IPM generator, so `BOOTSTRAP_VERSION` moves once. It runs before 45.7.
- **Terminal outcomes only.** Each entry ends resolved, closed with evidence, or closed by decision. Re-deferral is not allowed (Rule #37).
- **Probe before fixing.** Every item whose fix rests on an unverified claim is probed first on a throwaway (Rules #16, #42). Never probe on the shared instance.
- **Proof of a fix.** A resolved fix is proven live or mutation-verified (Rule #48).
- **Not work here.** Three entries are owner items and only restated on the epic-close sheet: DW-719, DW-720 and DW-722.
- **Docs move with behavior.** Where behavior moves, the Story 45.5 README section is updated in the same change.
- **Scope limits.** No new tool and no new governance key. The pinned `SqlProc` set of `Setup` stays exactly the five.

- **AC 45.6.1** — Each entry below ends terminal, with its disposition mirrored into the ledger. The disposition tally is counted mechanically (Rule #51).
- **AC 45.6.2** — Back-compat (Rule #19): every behavior not named by an entry is pinned unchanged. `BOOTSTRAP_VERSION` from→to is recorded (Rule #24). The automatic install and the `uninstall-round-trip` suite stay green.
- **AC 45.6.3** — Least-privilege axis (decision #166): the lead smoke includes a least-privilege leg.
- **DW-786 (owner decision #174; guard shape R10 ruled by the Planner, wave-10 decision #177).** `Configure` and `ConfigureMapping` refuse when called inside a transaction during a web request (`$TLEVEL>0` and `$IsObject($Get(%request))`), which is how `iris_sql_query` runs a SELECT. IPM runs them inside its own transaction outside a web request (plan probe P3), so its install is not refused, and the bootstrap's Atelier call runs at `$TLEVEL=0`. *(Amended 2026-11-26 at the Story 45.6 spec gate.)*
  - **Probe first:** the bootstrap's Atelier `action/query` runs at `$TLEVEL=0`, for both a fresh install and an upgrade, and `iris_sql_query`'s read-only path runs at `$TLEVEL>0`. If either does not hold, stop and tell the Planner. (The IPM install's Configure phase runs at `$TLEVEL=1`, plan probe P3; that stop fired and the Planner ruled R10, #177.)
  - **The refusal** is a clear error status: the call ran inside a transaction (as a read-only SQL query does), nothing changed, and the fix is to run it from an IRIS terminal or let the automatic install do it.
  - **Live leg:** a read-only server, an admin account, `%ALL` and the mapping removed. `SELECT ExecuteMCPv2.Setup_ConfigureMapping(...)` through `iris_sql_query` is refused, and `Config.Namespaces`/`Config.MapPackages.Exists` still answer 0. The same holds for `Configure`. The mutation (remove the guard) turns the leg red.
  - **Docs:** update the README residual bullet and the CHANGELOG 45.5 bullet ("This release documents…"). The direct-Atelier admin case stays "the account's privileges are the boundary". (ledger; owner)
- **DW-773.** `Setup.IsConfigured()` cannot tell "not registered" from "cannot read `%SYS`", so a least-privilege account always reads `unconfigured`. With the install off it gets the could-not-confirm warning on every start. With the install on, every connect recompiles; on IRIS 2026.2 the compile check then names all 35 classes, because Atelier's filtered `docnames` list is empty for an account without SQL privileges, so `Configure` is never reached (plan probe P5; amended 2026-11-26 at the Story 45.6 spec gate, wave-10 decision #176). (Planner #167: terminal in this epic.)
  - **Probe first:** whether `IsConfigured`, or a new helper that is not a `SqlProc`, can tell `<PROTECT>` apart while the five contracts stay as they are. If only a contract change works, bring it to the Planner first.
  - **Docs:** the README least-privilege text is updated in the same change. (ledger; routed from Story 45.2 review)
- **DW-780.** The uninstall report after a 1.2.0 install that IPM upgraded: `%ALL` is left without its manual command, and nothing is said about a `^UnitTestRoot` that 1.2.0 set. Fix the text: a `found` `%ALL` carries the manual command, and the no-record `^UnitTestRoot` rule applies per namespace (Planner: fix, don't close, unless it costs more than a few lines). (ledger; routed from Story 45.3 review)
- **DW-787.** The bootstrap fails to compile `ExecuteMCPv2.REST.Interop` in a namespace that is not interoperability-enabled. Probe first on both editions. If it reproduces, the fix keeps such a namespace installing cleanly: either skip `REST.Interop` there with a clear report, or make it compile. It never leaves a half-compiled package. (ledger; routed from Story 45.5 plan)
- **DW-765.** The `/config/database` route reports `resource` empty, `readOnly` false and `globalJournalState` 0 for every database, because `Config.Databases` has none of these properties (they live on `SYS.Database`); create drops them and modify fails with `<PROPERTY DOES NOT EXIST>` *(amended 2026-11-26 at the Story 45.6 spec gate, wave-10 decision #176)*. Probe where the resource lives (for example `SYS.Database`), then fix the handler, or close with evidence. (ledger; routed from Story 45.1)
- **DW-774.** IPM `Unconfigure`-phase invoke in `module.xml`, so that a bare `zpm uninstall` also removes the configuration. This is a generator change only, because the stamped IPM tree still moves only at the version step (Rule #18). A generator change to `module.xml` also turns `pnpm gen:ipm:check` (CI) red until that step, because the check holds the committed manifest equal to the current render. *(Amended 2026-11-26 at the Story 45.6 spec gate, wave-10 decision #176.)* Probe IPM's phase order on a throwaway, or close by decision with the reason. (ledger; routed from Story 45.3)
- **DW-778.** `SetupTest` and `SetupUninstallTest` run only by hand. Either a CI job runs them on the throwaway with totals checked (Rule #35), or the entry is closed by decision with the reason (Planner #168: terminal). (ledger; routed from Story 45.3)

### Story 45.7: Epic 45 Burn-down, TypeScript and Docs

The second burn-down story, chartered with 45.6 (wave-10 decision #175). It takes the story-closable ledger entries that change the TypeScript servers and the docs (3 at the charter, 7 after decision #178). It runs after 45.6, because DW-773's outcome shapes what it documents. The rules are the same as 45.6: terminal dispositions only, probe first, live or mutation proof, and the 45.5 section updated where behavior moves.

- **AC 45.7.1** — Each entry below ends terminal, with its disposition mirrored into the ledger. The tally is counted mechanically (Rule #51).
- **AC 45.7.2** — Back-compat (Rule #19): every behavior not named by an entry is pinned unchanged. The least-privilege axis (decision #166) holds in the lead smoke.
- **DW-770 (Planner ruling #161).** An install-off profile, read-only included, treats the deployed side as current when its marker's hash equals this server's `BOOTSTRAP_VERSION` hash, whatever the semver and sequence say. Install-on behavior is unchanged.
  - **Rule #59 proof:** change one byte in one bootstrapped class, regenerate, and the hash moves and the profile refuses. Restore it, and the profile reads current.
  - **Live proof:** with the same hash and an older semver, the profile runs with no refusal and no write. With a different hash, it refuses.
  - **Docs:** the README, the refusal text, the CHANGELOG and the changeset return to "after a release that changes the IRIS-side classes". The CHANGELOG says how to tell: the `BOOTSTRAP_VERSION` line in each release's "IRIS side" section. (ledger; routed from Story 45.2 review)
- **DW-767.** The startup bootstrap uses the `IRIS_*` config, while the default client uses the registry profile, which an `IRIS_PROFILES` default entry can override. Probe first with an `IRIS_PROFILES` default entry that points at a second throwaway: which instance does the startup bootstrap install to, and which do the default tools call? Fix it or close it with evidence. (ledger; routed from Story 45.2 plan)
- **DW-784 (Planner pre-ruling).** `iris_sql_analyze` stats/running may show other sessions' statement literals under `block`. Probe first.
  - **If literals appear:** the affected actions join `DATA_POLICY_BLOCK_KEYS` (plan probe P-784: `stats`, `running` and `advise`; amended at the Story 45.7 spec gate, #179), with a zero-request wire leg, and the `redact`/`allow` sweep is unchanged.
  - **If the text is parameterized:** close with that evidence.
  - **Either way:** the 45.5 residual table gets the outcome. (ledger; routed from Story 45.4 review)
- **`SECURITY.md` wording (the Planner, 2026-11-26, at the Story 45.5 acceptance).**
  - **"Supported versions" overclaims.** Replace "within a major … an upgrade needs no change on your side" with: "Within a major, the packages, the REST routes and the tool surface only grow. A minor release can change a behavior for safety; its CHANGELOG lists each change and what to do. A security fix is published as a new release of the latest 1.x." This is because 1.2.0 and 1.3.0 both carry sanctioned behavior changes.
  - **Tone.** Replace "No email address is published for security reports, so please do not look for one" with "Please use private reporting rather than email or a public issue or pull request."
  - **Pins.** Update the doc-claims pins.
  - **Joins** *(amended at the Story 45.7 spec gate, #179)*. A literal replacement leaves broken sentence joins, so the colon before "within a major" becomes a period, and the whole sentence that begins "No email address is published" is replaced. The quoted texts stay verbatim.

*(Four entries were added 2026-11-26 from the Story 45.6 plan, build and review, decision #178. 45.7 now takes 7 entries plus the `SECURITY.md` wording.)*

- **DW-788.** The bootstrap's compile check reads Atelier `docnames` with a filter. IRIS returns that list empty to an account without SQL privileges, so a least-privilege account gets "Compile failed: 35 of 35" on every start, on both editions, whether the install is on or off. For the classes the filtered list leaves out, read Atelier's `action/index`, which carries `upd` for such an account (plan probe P-788: 409 KB for the 35 classes, against 1.7 MB for the unfiltered list in `HSCUSTOM`). *(Amended 2026-11-26 at the Story 45.7 spec gate, wave-10 decision #179.)* Prove it live with a least-privilege account (no compile failure reported when every class is compiled). Then update the README least-privilege text and the 45.5 "install on" description to what is true after the fix. (ledger; routed from Story 45.6 plan)
- **DW-790 (Planner: it matters).** The bootstrap discards the `%Status` row that `Setup_Configure` and `Setup_ConfigureMapping` return, so a refused or failed call reports `configured: true` and hides real failures. Read the row from both calls and report the failure text. Pin it with the live refusal path (an account without `%Admin_Manage`) and verify it with a mutation. (ledger; routed from Story 45.6 build)
- **DW-791.** TypeScript texts still describe the old least-privilege behavior (`warnWebAppUnconfirmed`, the `bootstrap.ts` comments, and the `bootstrap-auto-install.test.ts` header). Align them with shipped behavior, together with DW-788 and DW-790. (ledger; routed from Story 45.6 review)
- **DW-792.** A rolled-back `Config.Namespaces.Create("%ALL")` breaks the namespace table until `Config.Namespaces.ActivateAll()` runs (45.6 QA, on a throwaway). An IPM install that fails in a later phase, after `Configure` created `%ALL`, may leave the same state. Probe first with a module whose later phase fails. If it reproduces, decide between reporting it and repairing it with `ActivateAll`, or close it with evidence. (ledger; routed from Story 45.6 review)
  - **Binding (the Planner, 2026-11-26).**
    1. The R10 guard is the first statement of `Configure` and `ConfigureMapping`. The lead verified this in source at 56dad75e. So a refusal can never leave a half-created `%ALL`. Pin it by source and by a live leg: after a refusal, a namespace list and a namespace switch both succeed.
    2. If the probe shows that a failed install, through IPM or the bootstrap, can leave the namespace table broken, resolve it in this story. Either `Setup` prevents it (inside a transaction, `ConfigureMapping` keeps the `%ALL` and mapping creation and their record entries out of the rollback, a `Setup.cls` change that moves `BOOTSTRAP_VERSION`; plan probe P-792: `Setup` is never on IPM's failure path, so an `ActivateAll` there cannot run), or the docs name the exact recovery command. *(Amended 2026-11-26 at the Story 45.7 spec gate; the Planner ruled prevention, wave-10 decision #180.)* Choose whichever the probe supports, with a live proof. If it cannot happen, close the entry with the evidence.

## Epic 46: Value and Object-Code Inspection (added 2026-11-29)

**Runs on** `feature/feature-wave-11-object-code-inspection`, cut from `main` at `c7f8ccc0` (released `v1.3.0`). The epic branch is `epic46`. Stories run in order **46.1 → 46.2 → 46.3**.

**Goal:** an agent can look at raw bytes on IRIS without running code. After this epic:

- `iris_global_hexdump` returns a global node's value as a hex dump in ZZDUMP's layout (46.1);
- `iris_routine_objcode` returns a routine's or class's compiled object code: the decoded header, the decompressed payload as a hex dump, and what is known of its structure (46.2, 46.3).

Both tools are read-only. Neither is a disassembler or a decompiler.

**Context:** [sprint-change-proposal-2026-11-29.md](./sprint-change-proposal-2026-11-29.md). The format notes and sample bytes are in the sibling project `../IRISDecomp` (`deployed-mode-findings.md`, `samples/robj/`, `samples/isa/`). They are a starting point, not a spec: the proposal lists three places where live probes disagree with them (C1 to C3).

**Shared by every story:**

- The architecture spine binds every story. AD-35 (added with this epic) governs the inspector.
- Story numbers start at 46.1. 46.0 is left free for `/epic-cycle`'s retro-review gate.
- **Probe before building** (Rules #14/#16/#42/#47). Every claim marked **probe** is unverified at planning time. A story amends this text in place when a probe disagrees.
- **Governance and visibility.** Each tool carries `mutates: "read"` and `readOnlyHint: true` (Rule #28), is `developer` include and `core` exclude (Rule #53; dev `core` stays at 15 runtime tools), and stays out of `GOVERNANCE_BASELINE` (Rules #23/#25, checked with `:check` only). Neither is in `TOOL_PAIRS`.
- **Bootstrap discipline.** A story that changes or adds a bootstrapped class regenerates the embed in that story and records `BOOTSTRAP_VERSION` from → to (Rule #24). A new class joins both rosters (Rule #39). The IPM tree moves only at the release version step (Rule #18).
- **Back-compat (Rule #19).** With neither new tool called, every existing request and response is byte-identical. The tools-list snapshot changes only by the two new entries. The new routes are additive (AD-33).
- **Docs (Rules #30/#43).** Each story documents its tool and its default state (enabled) in the dev README and `tool_support.md`. 46.3 does the rollup.
- **Shared IRIS instance.** It is never stopped. Writes go only to disposable `ExecuteMCPv2.Temp.*` classes and a disposable scratch global, removed afterwards.
- **No release yet** (owner decision, 2026-11-29). No story publishes, and the wave is not merged into `main` or released until the owner says so. The owner tests the tools in a live scenario first and may add more tools to this epic. Each story still adds its changeset per the project convention.

**Epic-done gate (Rule #21).** One capstone, `packages/iris-mcp-all/src/__tests__/epic46-capstone-gate.test.ts`, assembled by 46.3, in the default suite. It drives both tools on the built dist through the real SDK client:

- the hex dump of each committed fixture value equals the output captured from the real `ZZDUMP` for that value (narrow, wide, control characters, empty);
- the inspector decodes each committed `^rOBJ` fixture (single-segment, multi-segment, a class descriptor and its code routine) to the recorded lengths, method names and argument counts.

The armed live leg compiles a disposable class with known methods and asserts that the inspector's method table equals the class's declared methods and argument counts. Each check is proven red on the path it guards (Rule #59).

**Out of scope:**

- a disassembler with InterSystems' own mnemonics (none exists to check against), and a decompiler back to source;
- dumping local variables or process-private globals (a REST call has no process state to read);
- any write to `^rOBJ`;
- listing or scanning routines (each call names one routine or class).

### Story 46.1: Hex Dump of a Global Node

**As a** developer debugging data with control or wide characters, **I want** a global node's value as a hex dump, **so that** I can see its exact bytes without permission to run code.

- **AC 46.1.1** — Probe first, recorded in the story: (a) the exact text the real `ZZDUMP` writes at a terminal for narrow, wide, control-character and empty values (through the command endpoint the `?62` column is not honored; proposal C1); (b) what `ZZDUMP` does for a `$vector` value (`ISCzzdump.inc` converts it with `$ZU(220,x,3)`) and for a `$list`; (c) the longest value a node can hold and what the route should do with it.
- **AC 46.1.2** — A new tool `iris_global_hexdump` in `@iris-mcp/dev`, scope `NS`. Inputs: `global`, `subscripts` (the same grammar and validation as `iris_global_get`, reused, not copied: Rule #47), `namespace`, `offset` (default 0) and `maxLength` (characters; a documented default and ceiling). Defaults are sent explicitly on the wire (Rule #10).
- **AC 46.1.3** — A new IRIS route (**probe:** `GET /global/dump` in `REST/Global.cls`) formats on the server, following `ISCzzdump.inc`: 16 characters per line with 2 hex digits each, or 8 per line with 4 digits when `$ZISWIDE` is true; a hex offset of at least 4 digits (ZZDUMP pads to 4 and never truncates, so an offset from 0x10000 prints 5 or 6 digits); control characters (IRIS's `?1C` class: codes 0–31 and 127–159) shown as `.` in the text column; the text column at a fixed position (column 62). [AMENDED 2026-11-29 — see the story change log]
- **AC 46.1.4** — The response carries `dump` (text) and the fields `defined` (true when `$Data` > 0, the meaning `iris_global_get` already gives that name), `dollarData` (the `$Data` value: 0, 1, 10 or 11), `length`, `wide`, `vector`, `offset`, `returned` and `truncated`. An undefined node is a normal response with `defined: false` and `dollarData: 0`, not an error. Truncation is never silent. [AMENDED 2026-11-29 — see the story change log]
- **AC 46.1.5** — The handler follows the REST rules: no `New $NAMESPACE`, one render per request, real `%Status` text through `SanitizeError`, no `$Get()` around a method call (Rules #7, #9, #15).
- **AC 46.1.6** — The tool joins `DATA_POLICY_BLOCK_KEYS`, with the as-of date moved, so `block` turns it off as it does `iris_global_get`. The startup warning names it wherever it is enabled under a covered policy: under the default `redact`, and under `block` only when an explicit governance key re-enables it (the 45.4 warning lists the covered tools that are on, never those that are off). The 45.5 README table names it. [AMENDED 2026-11-29 — see the story change log]
- **AC 46.1.7** — Oracle (Rule #36): every expected dump in the tests is captured from the real `ZZDUMP` on the same value, with the capture command in the test comment. Fixtures include narrow, wide, control characters, an exact 16-character line, empty and truncated values.
- **AC 46.1.8** — Live proof (Rules #26/#34): the live route in two namespaces, and one leg as a least-privilege account (a read on the database, no `%All`), including a `<PROTECT>` refusal that reports IRIS's text.
- **AC 46.1.9** — Back-compat (Rule #19): the four existing `/global` routes are pinned unchanged.

### Story 46.2: Object-Code Inspector — Header, Segments and Payload

**As a** developer studying compiled or deployed code, **I want** a routine's stored object code decoded to its header and decompressed bytes, **so that** I can see what is in `^rOBJ`.

This story ships the tool with a complete response shape. Structure decoding inside the payload is 46.3 (Rule #52 seam: 46.2 owns reading, header, segments, decompression and the payload dump; 46.3 owns the method table, the name pool and method blocks, and does not reopen 46.2's work).

- **AC 46.2.1** — Probe first, recorded in the story, on live `^rOBJ` entries of several sizes:
  - the header layout for one segment (28 bytes; IRISDecomp) and for several (proposal C2: segment count at bytes 15–18, an 8-byte directory entry per segment, a 16-bit compressed length before each frame);
  - whether any entry is stored uncompressed or with another compressor;
  - whether a large class has code routines beyond `.1` (`.2`, `.3`);
  - the `"INT"` and `"hash"` subnodes, and whether numeric subnodes ever occur (C3: none in `HSCUSTOM`);
  - whether Node's `zlib.zstdDecompressSync` is suitable on the supported Node range, or decompression belongs on IRIS.
- **AC 46.2.2** — A new IRIS route (**probe:** `GET /routine/objcode`) returns, for one routine name, the stored value as base64, the entry's subnodes (`"INT"` and `"hash"`; `"MAC"` also occurs), the `^rINDEX(name,"OBJ")` entry and the database the object code is mapped to (`%SYS.Namespace:GetRoutineDest`). It reads only `^rOBJ` and `^rINDEX`, plus the class dictionary's existence check (`%Dictionary.ClassDefinition:%ExistsId`), which AC 46.2.8 needs to tell a class without object code from an unknown name. It validates the name and never builds a global reference from unvalidated input. [AMENDED 2026-11-29 — see the story change log]
- **AC 46.2.3** — A new tool `iris_routine_objcode` in `@iris-mcp/dev`, scope `NS`. Inputs: `name` (a routine name, or a class name), `namespace`, and output controls (`offset` and `maxBytes` over the dumped bytes, each with a documented default, and `maxBytes` with a ceiling). For a class it resolves the `.0` descriptor and every code routine found. [AMENDED 2026-11-29 — see the story change log]
- **AC 46.2.4** — For each routine the response carries: the decoded header (content value, compile time as ISO 8601 with the raw value beside it per Rule #11, the uncompressed and compressed length of each segment), the stored and decompressed sizes, and the decompressed payload as a hex dump in the 46.1 layout. Fields whose meaning is unknown are returned as raw hex and named `unknown`.
- **AC 46.2.5** — The decoder never throws on bytes it does not understand. A header that does not match, a length that disagrees, or a failed decompression gives a response with `decoded: false`, the reason, and the raw bytes as a hex dump. Lengths read from the data are bounded before any allocation (AD-35).
- **AC 46.2.6** — The decoder is a pure TypeScript module with no I/O. It never executes, evaluates or loads anything it reads (AD-35).
- **AC 46.2.7** — Oracle (Rule #36): fixtures are bytes captured from a live throwaway and never edited, taken only from classes and routines this repository authors (owner decision 2026-11-30: no InterSystems object code is committed; spine convention "Fixtures captured from IRIS"). They cover single-segment, multi-segment, a `.0` and `.1` pair, a `.2` code routine where an authored class can produce one, and a deployed class. System routines, and any shape only system code produces (a raw-stored segment, if no authored class yields one), are proven live only, by the armed gate on a throwaway that asserts decoded fields, never stored bytes. Expected lengths come from the header and `^rINDEX`. Rule #54: no fixture has a shape the live system did not produce. [AMENDED 2026-11-30 — see the story change log]
- **AC 46.2.8** — A routine that does not exist, and a class with source but no object code, each return a clear not-found response, not an error from deep in the decoder (Rule #41).
- **AC 46.2.9** — Live proof: the route in two namespaces, a system routine mapped from another database, and a least-privilege leg (Rule #34).
- DW-798: add the new `/routine/objcode` route line, attributed to 46.2, to `LATER_STORY_ROUTES` in `packages/iris-data-mcp/src/__tests__/docdb-register.test.ts`, and list that file and the armed `story-40-4-qa-live-gate.test.ts` count (derived since 46.1) under Shared surfaces. Run the admin/data/interop/ops suites and the armed `prepublish-all` on a throwaway before commit. (ledger; routed by cr 2026-11-30)

### Story 46.3: Object-Code Inspector — Method Table, Name Pool and Method Blocks

**As a** developer studying compiled code, **I want** the known structure inside the payload labelled, **so that** I do not have to find method entry points and names by hand.

- **AC 46.3.1** — Probe first: check the IRISDecomp reading of the `.0` method table (a length-prefixed name, then a 16-bit offset into `.1`) and of the method block start (`E0 10 <argc>`) on at least ten classes of different sizes and kinds (registered, persistent, deployed, generated). The notes rest on four methods in one class. The probe corrected them: an entry is a length-prefixed name, a kind byte, a 16-bit value and a 16-bit number; a second table lists the property methods; and a block starts with `E0`, a flag byte and the argument count, or with `E1`, `E2` or `E3` for one to three arguments. [AMENDED 2026-12-30 — see the story change log]
- **AC 46.3.2** — For a class, the response adds the method table: name, offset, and the argument count read at that offset. An offset that does not land on an observed block start (AC 46.3.1) is reported as unverified, not dropped, and so is an entry that holds a short value instead of an offset (seen for methods whose whole body returns a constant or an argument). [AMENDED 2026-12-30 — see the story change log]
- **AC 46.3.3** — The response adds the length-prefixed strings of the code routine's string table, as one list. It does not claim to tell literals from names, and it says that a constant the compiler placed inside a method's own bytes is not in the table. [AMENDED 2026-12-30 — see the story change log]
- **AC 46.3.4** — The response adds a hex dump of each method block, from its offset to the next block or the end; a block that crosses a segment boundary continues in the next segment. An optional `method` input limits the output to one method. The lists and dumps are bounded, truncation is always flagged, and `offset` continues each of them. [AMENDED 2026-12-30 — see the story change log]
- **AC 46.3.5** — Honest labelling (AD-35): the tool description and every structural field say the structure is inferred from observation, on which IRIS version, and may be wrong on others. No field uses a mnemonic name as if it were InterSystems' own. The response states the IRIS version read.
- **AC 46.3.6** — Self-checking live oracle (Rule #49's idea applied here): compile a disposable class with known methods and argument counts, and assert that the decoded table equals the class's declared methods. An abstract method has no entry, and a method whose whole body is a constant has an entry without an offset. This is the capstone's armed leg. [AMENDED 2026-12-30 — see the story change log]
- **AC 46.3.7** — The capstone (the epic-done gate above) and the docs rollup: the dev README, `tool_support.md`, the root README tool counts (32 → 34 dev package tools) and the CHANGELOG entry (unreleased).

### Story 46.4: One Vocabulary for the Two Inspection Tools

Added 2027-01-01 after the owner's live test, from the Epic 46 retrospective (action item 2; findings F5 to F11, F13 and F14 of [epic-46-retro-2026-12-30.md](../implementation-artifacts/epic-46-retro-2026-12-30.md)). Neither tool is released, so names and fields can still change; after a release they cannot. The owner approved the consistency fix and declined retro action item 1 (refusing cached-query classes under `block`) on the same day.

**As an** agent that uses both tools, **I want** the same word to mean the same thing in both, **so that** what I learned on one works on the other.

- **AC 46.4.1** — One name for the window size. The input `maxBytes` of `iris_routine_objcode` and its echo in the response become `maxLength`, the name `iris_global_hexdump` and its route already use. Each description states its unit (characters there, bytes here). Defaults and ceilings do not change. There is no alias: the old name was never released.
- **AC 46.4.2** — One way to continue. When a dump is cut, `iris_global_hexdump` and the payload window of `iris_routine_objcode` return `nextOffset` (the `offset` to pass next), as the three lists of Story 46.3 do. It is absent when nothing was cut. The hex dump's `nextOffset` is added in TypeScript; the route does not change.
- **AC 46.4.3** — The texts say what the tools do. The `offset` input of `iris_routine_objcode` says that it also applies to the method table, the strings and the method blocks, and the `maxLength` input says that it also limits the method blocks. [AMENDED 2027-01-01 — see the story change log] The sentence that unknown bytes are returned as `unknown` is limited to the header and the segments, where it is true. Both tool descriptions name the parent key in the same words: explicitly disabling `iris_global_get` turns the tool off, unless its own key is set.
- **AC 46.4.4** — The text output is complete on its own. When `offset` skipped entries of a list, the text says how many, as `skipped` does in the structured output. With `method`, the text and the README say that `total` counts the whole part, not the one method.
- **AC 46.4.5** — No dead end with `method`. On a code routine of a class (`X.1`), the reason says to ask for the class `X`. When a class's method table cannot be read, the answer still carries its code routines with their bytes and the reason.
- **AC 46.4.6** — Documents. The unreleased changelog entry of Story 46.2 no longer announces 46.3, and the dev prepublish gate's comment names every class its live gate writes. The data-policy table's row for `iris_routine_objcode` says that the object code of a cached query can show a literal that the statement forces with double parentheses (`((literal))`), and that the tool stays on under `block` by the owner's decision of 2027-01-01.
- **AC 46.4.7** — Back-compat and goldens (AD-15, Rule #19). No `.cls` file, route, bootstrap embed, governance key, preset row or count changes. Only the two tools' entries of the tools-list snapshot differ. The sanctioned ledger entries that insert the two tools are updated in place, as Story 46.3 did, because neither tool is released. Every other request and response is byte-identical, and the epic capstone stays green, armed and unarmed.

Out of scope, and still open in the tracker: the test pass (retro item 3) and moving the object-code tool into its own file (item 4).
