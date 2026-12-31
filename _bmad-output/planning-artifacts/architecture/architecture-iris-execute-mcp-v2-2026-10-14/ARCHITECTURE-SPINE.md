---
name: 'IRIS MCP Server Suite'
type: architecture-spine
purpose: build-substrate
altitude: feature
paradigm: 'Layered ports-and-adapters with a single call-time interceptor chain'
scope: 'The five MCP servers, the @iris-mcp/shared framework, the IRIS-side ExecuteMCPv2 REST service, and the distribution tooling (client-config, VS Code launcher, skills pack, CI and release)'
status: final
created: '2026-10-14'
updated: '2026-11-26'
binds: ['FR1-FR166', 'Epics 38-45']
sources:
  - '../../architecture.md'
  - '../../prd.md'
  - '../../sprint-change-proposal-2026-10-14-competitive-skills-distribution.md'
  - '../../decision-record-2026-10-14-distribution-and-skills.md'
  - '../../../../.claude/rules/project-rules.md'
companions: []
---

# Architecture Spine — IRIS MCP Server Suite

**How to read this spine.**

- **[ADOPTED].** Every AD records a decision already settled in `architecture.md`, the project rules, the PRD, or a Project Lead decision. The bracketed code after its title names the source.
- **[ASSUMPTION].** A bullet tagged this way is an inference made to close a seam between sources. The named story confirms or corrects it.
- ***(lands in Story N.M)*.** A clause tagged this way binds that story and every story after it. Before then, the current behavior is the known state and is never a review finding.
- **Precedence.** Where this spine disagrees with `architecture.md`, `prd.md` or `project-rules.md`, the spine wins. Rationale stays in those documents and in the memlog.

## Design Paradigm

**Layered ports-and-adapters with a single call-time interceptor chain.** An MCP client talks to one server process per package over stdio. Every call goes through one framework chokepoint, which:

1. validates the call;
2. selects the target IRIS instance;
3. enforces governance;
4. records audit;
5. invokes a thin domain handler.

Handlers reach IRIS only through one gateway, which talks to one of two IRIS-side adapters.

| Layer | Lives in | Owns |
| --- | --- | --- |
| Protocol port and framework | `packages/shared/src/` (`server-base.ts`, `governance*.ts`, `tool-visibility.ts`, `profiles.ts`, `config.ts`, `audit.ts`, `transport.ts`) | registration, the chokepoint, profiles, governance, visibility, audit, prompts and resources, the shared `instructions` string, the only use of the MCP SDK |
| Domain tool modules | `packages/iris-<domain>-mcp/src/tools/`, `src/prompts/` | one tool or tool family per file; typed arguments in, a `ToolResult` out |
| IRIS gateway | `packages/shared/src/http-client.ts`, `atelier.ts`, `bootstrap.ts` | sessions, CSRF, Atelier version negotiation, envelope parsing, bootstrap |
| IRIS-side adapters | the built-in Atelier API; `src/ExecuteMCPv2/REST/` (`Dispatch` routes, handlers extend `REST.Base`); the libraries `ExecuteMCPv2.Diagram.*` and `ExecuteMCPv2.Loc.*` | thin delegation to IRIS system classes |
| Distribution and agent content (outside the server runtime) | `packages/client-config`, `extensions/iris-mcp-launcher`, `packages/iris-mcp-all`, `skills/`, `scripts/`, `ipm/` | client wiring, launching, packaging, skills, CI, release |

## Invariants & Rules

```mermaid
graph LR
  client["MCP client"] -->|stdio JSON-RPC| servers["iris-dev / admin / interop / ops / data servers"]
  all["@iris-mcp/all"] --> servers
  servers --> shared["@iris-mcp/shared"]
  shared --> sdk["MCP TypeScript SDK"]
  shared -->|HTTP web port| atelier["IRIS Atelier API"]
  shared -->|HTTP web port| custom["ExecuteMCPv2 REST service"]
  custom --> sys["IRIS system classes"]
  cc["@iris-mcp/client-config"] -.writes client config that launches.-> servers
  ext["iris-mcp-launcher extension"] -.spawns via npx.-> servers
```

Solid arrows are the only permitted runtime dependencies. Dotted arrows start processes; they never import code.

### AD-1 — IRIS is reached only over the web port, through one gateway [ADOPTED] (PRD differentiators; Boundary 2)

- **Binds:** every tool, bootstrap, FR1–FR15
- **Prevents:** a tool opening its own connection with its own auth, session or error handling
- **Rule:**
  - Every IRIS call goes through `IrisHttpClient` (`@iris-mcp/shared`), via `ctx.http`, over HTTP(S) to the instance's web port.
  - The call targets one of two IRIS paths:
    - the Atelier API, `/api/atelier/v<N>`, with N negotiated per profile;
    - the custom REST service, `/api/executemcp/v2`.

    A tool may use both.
  - There is no native driver, no SuperServer port, and no `fetch` in a handler.

### AD-2 — Package dependency direction [ADOPTED] (Rule #45)

- **Binds:** every package in `packages/` and `extensions/`
- **Prevents:** dependency cycles, and a server process loading configuration tooling
- **Rule:**
  - The five servers depend on `@iris-mcp/shared`.
  - `@iris-mcp/all` depends on the five servers.
  - `@iris-mcp/shared` never imports a server or any other leaf package.
  - `@iris-mcp/client-config` and `extensions/iris-mcp-launcher` are never runtime dependencies of a server. They only start servers.
  - A check that spans packages lives in `packages/iris-mcp-all` or in `scripts/`, and enumerates the built dist. This includes the skills-pack build and its provenance and tool-name checks. Such a check's CLI script and its test share one implementation.
  - `client-config` never depends on a server package.

### AD-3 — One call-time chokepoint [ADOPTED] (D2, D5, H3; core decisions)

- **Binds:** every tool call on all five servers; every `ToolDefinition`
- **Prevents:** per-tool copies of validation, profile selection, governance or audit, and any path that bypasses them
- **Rule:**
  - `McpServerBase.handleToolCall` runs these steps, in order:
    1. Zod validation;
    2. `server` → profile resolution;
    3. `action` extraction;
    4. the governance gate (a denial is a structured `isError` result, and the handler is not called);
    5. building the per-profile context;
    6. the handler.

    The audit interceptor wraps the whole sequence.
  - **Framework parameters.** `server` is injected into every input schema at registration and stripped before the handler runs.
  - **What handlers may use.** Only `ToolContext`: `http`, `resolveNamespace`, `resolveProfileClient`, `atelierVersion`, `paginate`, `config`, `governanceFileConfig` and the optional `confirm` (the AD-34 helper, present only on a wire call; Story 43.3, wave-8 decision #13). Handlers never read environment variables.
  - **Scope.** Every tool declares `scope` (`NS`, `SYS`, `BOTH` or `NONE`), which decides how its namespace resolves.
  - **Atelier versions.** A feature that needs a newer Atelier version calls `requireMinVersion` against the calling profile's negotiated version.

### AD-4 — Governance keys, classification and annotations [ADOPTED] (D4, F2, H6, L1; Rules #28, #32 and #44; S-3; Lead decisions 2026-10-15)

- **Binds:** every tool and action; `governance.ts`; every `ToolDefinition`
- **Prevents:** a new write or side effect shipping enabled by accident, a key rename that silently changes what is allowed, and a lockdown that reopens on upgrade
- **Rule:**
  - **Keys.** The governance key is `tool` for a single-operation tool and `tool:action` for a multi-action tool.
    - A new tool exposes as an `action` enum, with per-action `mutates`, any operation that mutates, or that an operator may want to govern separately, or that changes the class of data read (for example header data against body-derived data).
    - `mode` is only for presentation variants. The enum is fixed in the tool's first story.
  - **Classification.** Every post-foundation key declares `mutates: "read" | "write"`, and registration throws without it. The default seed enables reads and disables writes.
  - **New side effects.** A parameter that adds a new kind of side effect to an existing key (instance-wide state, a local file write) counts as a new operation. It goes on a governed companion key, unless a recorded Project Lead decision says otherwise.
  - **Enabled writes.** A write that ships enabled uses the `defaultEnabled` marker, never a `read` classification.
    - The marker addresses only `tool:action` keys, so the tool declares a per-action `mutates` record.
    - The holder list is closed: `iris_production_control:clean` (F2) and `iris_doc_edit:apply` (S-3; *lands in Story 38.4*). Adding a holder takes a recorded Project Lead decision.
    - Bulk and data-flow writes (resend, promote) are never holders.
    - On a `defaultEnabled` write, a guard override is a separate, default-disabled write action, never a parameter.
  - **Parent keys** *(lands in Story 38.4)*. A new key that re-exposes an existing key's capability declares that key as its `parent`:
    - `iris_doc_edit:apply` has the parent `iris_doc_put`;
    - `iris_sql_query` has the parent `iris_sql_execute`;
    - `iris_global_hexdump` has the parent `iris_global_get` (Story 46.1): an operator who turns off `iris_global_get` also turns off the hex dump of the same node values, unless the hex dump's own key is set;
    - `iris_routine_objcode` has the parent `iris_global_get` (Story 46.2): it re-exposes `^rOBJ` values that `iris_global_get` can already read. It stays on under `block` (owner decision 3, 2026-11-29: it reads code, not data).

    The precedence rule is in AD-6.
  - **Frozen-baseline tools.** An `action` enum is never added to a frozen-baseline tool, because that renames its key. A new operation goes on a companion tool instead.
  - **Annotations.** Annotations follow the MCP definitions. "Destructive" means the tool can delete, or irreversibly overwrite, existing state.
    - New tools and new actions declare all four hints truthfully, independently of `mutates` and `defaultEnabled`.
    - An existing tool's hint changes only through a sanctioned AD-15 change. Story 42.10 corrected 13 existing tools to `destructiveHint: true` (DW-560, wave-8 decision #39). A non-read-only tool that declares `destructiveHint: false` is on a justified list, and no tool with a delete, remove, purge, kill or clean action may declare it; both are checked mechanically. (`iris_execute_tests`' `readOnlyHint: true` and `idempotentHint: true` were corrected to false in Story 40.4, DW-498. No write-classified key's tool now declares `readOnlyHint: true`, and a reverse-direction pin keeps it so.)
    - Hand-curated classifications are cross-checked mechanically against `readOnlyHint`.

### AD-5 — The governance baseline is frozen [ADOPTED] (D3, H1; Rules #20, #23 and #25)

- **Binds:** `governance-baseline.ts`, `baseline-classifications.ts`, `scripts/gen-governance-baseline.mjs`
- **Prevents:** grandfathering new writes as enabled, and silently losing an existing key
- **Rule:**
  - `GOVERNANCE_BASELINE` is frozen at hash `1e62c5ad5bf7` (141 keys) and is never regenerated.
  - The drift test is one-directional: every frozen key must still exist live.
  - Verification uses `pnpm gen:governance-baseline:check` only.
  - The key set of `baseline-classifications.ts` equals the baseline exactly, and an ambiguous entry is `write`.
  - Any future gate over existing capability follows the same pattern: a generated membership artifact, never a hand-maintained flag.

### AD-6 — One effective-policy cascade [ADOPTED] (H1, FR140; Story 32.0; Lead decision 2026-10-15)

- **Binds:** the governance engine; `IRIS_GOVERNANCE`, `IRIS_GOVERNANCE_FILE`, `IRIS_GOVERNANCE_PRESET`
- **Prevents:** configuration sources disagreeing on precedence, and discovery reporting a policy different from the one enforced
- **Rule:**
  - **Precedence.** For each key, the effective value is the first one found, in this order:
    1. the env profile layer;
    2. the env global layer;
    3. the file profile layer;
    4. the file global layer;
    5. the preset seed;
    6. the default seed.

    The layers never interleave: every `IRIS_GOVERNANCE` layer outranks every `IRIS_GOVERNANCE_FILE` layer. The file is read once, at startup.
  - **Parent keys** *(lands in Story 38.4)*. When a key's `parent` (AD-4) is explicitly disabled at any layer, the child seeds disabled. An explicit setting on the child still wins.
    - "Explicitly disabled" means the first explicit layer that sets the parent, in the precedence order above, sets it false. A lower layer's `false` does not count once a higher layer enables the parent. Only a disable is inherited: under the `read-only` preset an explicit `iris_doc_put: true` runs while `iris_doc_edit:apply` stays blocked by the preset.
    - An inherited verdict reports `configSource: "parent"`. The denial carries `inheritedFrom: "<parent key>"` and the text suffix ` (inherited from '<parent>')`. It does not carry `presetApplied` when the parent caused it. This is additive: no key had a parent before 38.4.
    - `parent` is declared per tool, so every action key of the child inherits it.
    - Orchestrator decisions #9 and #10, taken at the Story 38.4 spec gate on 2026-10-15 under the Lead's delegation.
  - **The `read-only` preset.** It blocks every write, including baseline and `defaultEnabled` writes. Explicit keys beat the preset.
    - An unknown preset fails fast.
    - A denial caused by the preset carries `presetApplied`.
    - *(Story 45.2, owner decision (2), 2026-11-24.)* It also turns the automatic install off (AD-14). That is an operator setting derived from the preset, not a governance key.
  - **The `block` data-policy seed** *(lands in Story 45.4, owner decision (4), 2026-11-24)*. For a profile whose effective `dataPolicy` (AD-26) is `block`, each key of the declared raw-read and code-execution set seeds disabled. The seed sits above the preset seed and below every explicit layer and the inherited disable: `env.profile ?? env.global ?? file.profile ?? file.global ?? inheritedDisable ?? dataPolicySeed ?? presetSeed ?? defaultSeed`.
    - Above the preset, so `block` also turns off `iris_sql_query`, which `read-only` leaves enabled. Below the explicit layers, so an explicit `true` re-enables a key, and the startup warning (AD-26) names it.
    - A seeded disable is not an explicit disable, so a child key never inherits it (Parent keys, above): `iris_sql_query` carries its own seed entry.
    - Its verdict reports `configSource: "dataPolicy"`, and its denial carries `dataPolicyApplied: "block"` and the text suffix ` (data policy 'block')`, as `presetApplied` does, and never `presetApplied` when the seed decided. The declaration is `DATA_POLICY_BLOCK_KEYS` in `@iris-mcp/shared`. The `iris-mcp-governance` CLI's `effective` and `universe` renders apply the same seed (Story 45.4, decision #169).
    - No key is added, and `GOVERNANCE_BASELINE` is untouched (AD-5). The covered set is declared once and checked mechanically against the PHI scope table (Rules #44 and #56).
  - **Reporting.** `iris_server_profiles` and the governance resource read the same engine, including inherited verdicts.

### AD-7 — Visibility is advertise-time and orthogonal to governance [ADOPTED] (I1, I2, Rule #53, L-4)

- **Binds:** `tool-visibility.ts`; every package's `src/tools/presets.ts`; FR138
- **Prevents:** hiding a tool being used as a safety control, and a new tool missing from a preset
- **Rule:**
  - **Resolution.** `IRIS_TOOLS_ENABLE`, then `IRIS_TOOLS_DISABLE`, then the preset, then visible. Trailing `*` wildcards are allowed.
  - **Hidden tools.** A hidden tool is absent from `tools/list` and cannot be called. Discovery reports hidden counts, never hidden names, and governance surfaces omit hidden tools' keys.
  - **Malformed values.** A malformed value fails fast. An unknown tool name only warns, because all five servers share one env block.
  - **Presets.** Every tool carries an explicit include or exclude in every named preset (`assertPresetCoverage`).
  - **Tool pairs.** A tool designed with a partner is declared in `TOOL_PAIRS`, and pairs are always co-visible. `iris_server_profiles` is always visible.
  - **The `core` preset.** It targets about 13 runtime tools per server, as a guideline, not a hard limit (L-4 supersedes the "≤13" wording in Rule #53 and FR138).
    - A tool in the everyday loop joins `core`, and the story records the resulting size.
    - When in doubt, exclude.
    - No story removes an existing `core` tool or changes another tool's preset rows; that goes to the Project Lead.
  - Visibility never replaces write-gating.

### AD-8 — Per-profile connections and failure semantics [ADOPTED] (D1, D7, M1)

- **Binds:** `profiles.ts`, `McpServerBase.start()`, FR145
- **Prevents:** sessions bleeding between instances, and one unreachable instance taking down the process
- **Rule:**
  - **One client per profile.** Each profile has one `IrisHttpClient` (cookie jar, CSRF token, negotiated Atelier version), never shared.
  - **One establishment path.** Every profile, `default` included, is established through `getOrCreateClient` → `establishProfile`, and a failed first touch can be retried. The startup attempt on `default` is a warm-up, never a gate.
  - **Failure semantics.** Invalid configuration fails fast at startup, naming the variable. An unreachable instance never exits the process: it surfaces per call as the structured connection error.
    - **Governance documents** (`IRIS_GOVERNANCE`, `IRIS_GOVERNANCE_FILE`; Story 38.7, DW-554). Some top-level keys look like governance but would be silently ignored. A key other than `global` or `profiles` fails fast, naming the documented shape, when it starts with `iris_` (any case) or its value is a boolean or an object. Metadata keys whose values are neither objects nor booleans (string, number, null or array), such as `comment` and `version`, stay valid (Story 32.4). An unknown profile name under `profiles` only warns (the AD-7 precedent). Orchestrator decision #19, 2026-10-16.
    - **The automatic install** *(lands in Story 45.2, owner decision (2), 2026-11-24)*. A malformed `IRIS_AUTO_INSTALL` or `autoInstall` field fails startup naming its channel. An explicit `IRIS_AUTO_INSTALL=true`, or an explicit `autoInstall: true` on any profile, together with `IRIS_GOVERNANCE_PRESET=read-only` fails startup with an error naming both settings and the profile; the server never silently picks one.
    - **Keys inside a layer** (Story 39.0, DW-565). A key that names a tool registered on this server but is none of that tool's keys logs one `[WARN]` per key, and never fails startup. A key that matches no tool of the whole suite is reported by `iris-mcp-governance check`, which exits 1. Servers never reject a foreign key, because one document is shared by all five servers and a newer server may add keys. Orchestrator decision #20, 2026-10-16.
  - **Discovery.** Discovery is connection-agnostic. Reachability is learned per call.

### AD-9 — Configuration channels and operator controls [ADOPTED] (D7, E1, J1, FR139, FR141)

- **Binds:** `config.ts`, `profiles.ts`, `credential-chain.ts`, the governance file, the Server Manager import, every operator control variable
- **Prevents:** credentials reaching the MCP client or a file, an untrusted repository injecting configuration, a caller overriding the operator, and a permissive local default loosening other instances
- **Rule:**
  - **Channels.** Configuration comes from:
    - environment variables (`IRIS_*`, including the JSON values `IRIS_PROFILES` and `IRIS_GOVERNANCE`);
    - file paths the operator supplies explicitly;
    - for Server Manager credentials, the OS keychain and `IRIS_CREDENTIAL_HELPER`;
    - *(Story 44.6, wave-9 decision #140, owner ruling.)* for the `default` profile and each `IRIS_PROFILES` entry, the same keychain / `IRIS_CREDENTIAL_HELPER` chain, opted into by `IRIS_CREDENTIAL_NAME` (decision #143): the `default` profile looks up the entry it names, and each `IRIS_PROFILES` entry without a `password` looks up its own name (the chain's existing account naming); an explicit `IRIS_PASSWORD` still wins, and only the keychain and helper steps run. With that variable unset, empty or blank, behaviour is unchanged (an AD-15 mechanical proof pins it). A password stored once with `iris-mcp-credentials set <name>` then reaches a server that a client starts with only non-secret `IRIS_*` settings plus that variable (the launcher extension's provided definitions in a Copilot-harness session).

    A new channel is never discovered from the working directory. CWD discovery is grandfathered only for `IRIS_SERVER_MANAGER`.
  - **Profile inheritance.** A profile inherits omitted *connection* fields from `default`. On a name collision, `IRIS_PROFILES` and env always win. Every roster entry carries `source` / `sourceFile`.
  - **Safety controls** (`dataPolicy`, SQL read-only mode, SQL caps, and from Story 45.2 `autoInstall`):
    - they are never inherited from the `default` profile entry; a value on the `default` entry applies to `default` only;
    - an omitted per-profile value falls to the global operator variable, then to the safe default.
    - *(Story 45.2, owner decision (2), 2026-11-24.)* The automatic install's channels are `IRIS_AUTO_INSTALL` and an `IRIS_PROFILES` entry's `autoInstall` field, never the governance file. Its default is on (back-compat), except that `IRIS_GOVERNANCE_PRESET=read-only` forces it off; an explicit "on" under that preset fails fast (AD-8). Server Manager-imported profiles take the variable.
  - **Credentials.**
    - Tool arguments carry profile names, never credentials.
    - Discovery output is built from an allow-list of non-secret fields.
    - No distribution surface (client-config, the extension, the plugin) writes a literal credential to a file without FR141's explicit confirmation.
    - *(Story 44.6, decision #140.)* A definition the launcher extension provides to VS Code never carries a secret: VS Code persists provided definitions (workspace storage and up to 8 `agentPlugins` copies), so there is no literal-password opt-in there. It names a stored credential (`IRIS_CREDENTIAL_NAME`) only for a Server Manager server defined in user (or default) settings alone: if any workspace, folder or language-specific workspace layer defines that name, or the inspection fails, the provided env is empty, so an untrusted repository cannot redirect a stored password to its own host (DW-749, Story 44.6 code review).
    - *(Story 44.8, decisions #153 and #154.)* The same rule binds the Local harness: the launcher's resolve step hands a stored or inline Server Manager password only to a server whose connection fields come from user (or default) settings alone. It checks this before any Server Manager call, because Server Manager keys a password by server name and username and may test it against the merged host. A workspace-defined or workspace-overridden server gets a warning naming the override and does not start. The shared Server Manager import follows the same rule (DW-761, confirmed by Story 44.8's probe). A settings file it reads counts as the operator's own only when `IRIS_SM_SETTINGS_PATHS` names it by an absolute path. A relative entry resolves against the working directory, which the MCP client usually sets to the opened repository, so it counts as workspace scope.
  - **Operator ceilings.** A caller parameter can tighten an operator control (read-only mode; row, time and size caps; `dataPolicy`) but never loosen it. A clamped value is noted in the response. This generalizes the H1 SQL clamps, which already report `rowsCapped`.

### AD-10 — Framework-provided surfaces are registered once [ADOPTED] (D6, E1, H2, Rule #31)

- **Binds:** `server-base.ts`; `iris_server_profiles`, the governance resource, the prompts capability, the shared MCP `instructions` string
- **Prevents:** per-package copies drifting apart, and tool counts that disagree
- **Rule:**
  - **Registration.** A surface every server offers is registered once in `@iris-mcp/shared` and appears on all five servers. It belongs to no package tool array, so it counts +1 per server's advertised total.
  - **The `instructions` string.** It is shared, so any change reaches all five servers.
  - **Capabilities.** `resources` and `prompts` are advertised only when something is registered.
  - **Tool counts.** Prompts carry no governance keys and change no tool count. Neither does a new action on an existing tool.

### AD-11 — One response envelope across both IRIS paths [ADOPTED] (Boundary 2; Story 34.4; Rules #7, #8 and #9)

- **Binds:** every custom REST handler; envelope parsing in `IrisHttpClient`
- **Prevents:** a different response shape per handler, and raw IRIS errors reaching clients
- **Rule:**
  - **Inheritance.** Every custom REST handler extends `ExecuteMCPv2.REST.Base`. `Base` extends `%Atelier.REST` and pre-flights JSON serialization. `Dispatch` extends `%Atelier.REST` and only routes.
  - **One render.** A request renders exactly one three-part envelope (`status.errors`, `console`, `result`). Output redirection is fully restored before that render.
  - **Error mapping.**
    - TypeScript maps a non-empty `status.errors` to `isError: true`.
    - IRIS-side status text passes through `ExecuteMCPv2.Utils.SanitizeError` before it leaves IRIS.
  - **Error classes.** On the tool-call path, IRIS and protocol failures use `IrisConnectionError`, `IrisApiError` and `McpProtocolError`. `ProfileResolutionError` is the framework's profile-lookup error. A new error class needs a recorded reason.

### AD-12 — Thin IRIS-side handlers; interpretation lives in TypeScript [ADOPTED] (Boundary 3, H5, G1, G2)

- **Binds:** `src/ExecuteMCPv2/REST/`, every new endpoint and IRIS-side library
- **Prevents:** judgment logic split across two runtimes, a bootstrap change for every heuristic tweak, and copied reference code
- **Rule:**
  - **Handler shape.** A handler validates input, switches namespace, delegates to IRIS system classes and returns raw data. Data from several sources is gathered in one round trip, with a Try/Catch per area.
  - **Where judgment lives.** Thresholds, verdicts and advisory heuristics live in TypeScript.
  - **Recorded IRIS-side exceptions:**
    - the `ExecuteMCPv2.Diagram.*` generation library;
    - the `ExecuteMCPv2.Loc.*` counting library;
    - redacting submitted secrets from IRIS error text (`SanitizeError`);
    - checks that must run before commit or atomically (the AD-25 caps, the AD-27 busy checks), with TypeScript passing in the limit;
    - validating identifiers and operators that the same handler builds into a statement (AD-26). Validation in TypeScript is only advisory;
    - the IPM install guard's marker comparison (AD-14), which must run inside IPM's transaction;
    - rendering a global node's value in ZZDUMP's hex-dump layout behind `GET /global/dump` (Epic 46, Story 46.1; the owner's request of 2026-11-29: "implement the formatting server-side"). Only IRIS reads `$ZISWIDE`, and the raw characters do not survive JSON. `ISCzzdump.inc` is the functional spec. The object-code inspector still decodes in TypeScript (AD-35). Where it dumps decompressed bytes in the same layout (46.2, 46.3), a test pins its output to this route's output for the same byte string, so the two renderings cannot drift.
  - **Reference code.** A reference implementation is a functional spec only, never copied.

### AD-13 — Namespace switching on the IRIS side [ADOPTED] (core decision; IRIS basics rule)

- **Binds:** every REST handler and entry point into an IRIS-side library
- **Prevents:** `<CLASS DOES NOT EXIST>` in catch paths, and the namespace leaking between requests
- **Rule:**
  - Save `$NAMESPACE` to a local variable and switch with `Set $NAMESPACE`.
  - Restore it on every exit path, starting with the catch block.
  - Never use `New $NAMESPACE` in a REST handler.
  - Validate input before switching to `%SYS`. `Config.*` and `Security.*` calls run in `%SYS`.

### AD-14 — Bootstrap, IPM and generated artifacts [ADOPTED] (D6, D8; Rules #18, #24, #39 and #57; N7)

- **Binds:** `bootstrap.ts`, `bootstrap-classes.ts`, `scripts/gen-bootstrap.mjs`, the root `module.xml`, `ipm/`, `preload/`, `Setup.cls`, every generated or installer-managed file
- **Prevents:** hand-edits lost at the next regeneration, server and IRIS class versions drifting apart unnoticed, and two owners of one deployment
- **Rule:**
  - **The embed.** The IRIS-side classes ship embedded in `@iris-mcp/shared` (`bootstrap-classes.ts`, generated and output-only). They are deployed by Atelier PUT plus compile:
    - **when.** On each profile's first establishment, the `default` warm-up included. All five servers declare that they need the custom REST service. *(Story 45.2, owner decision (2), 2026-11-24.)* Only when the profile's automatic install is on (AD-9). With it off, bootstrap only reads: it never uploads, compiles, configures or repairs, on any probe branch. `current` still runs the compile check below. On `missing`, `stale` and `unconfigured` the custom REST service is not available to that profile: the one gateway (AD-1) refuses every call to the `/api/executemcp/v2` prefix with a stable refusal code that names the way out (start once with the install on, or IPM), so no call reaches older classes, and Atelier-only tools keep working. `newer`, `foreign`, `unknown` and an IPM-owned deployment behave as with the install on.
    - **how often.** At most once per profile.
    - **on failure.** The per-step report is logged with manual remediation, never as a silent no-op. A compile counts as succeeded only when a check that reads no localized text confirms that every embedded class compiled (Story 44.4, DW-685; Rule #13). An HTTP 200 from `action/compile` is not success on its own, because `General.Compile` can answer 200 when only some classes failed. *(As built, Story 44.4, wave-9 decision #145.)* The check is two existing Atelier reads after each compile: an `action/query` joining `%Dictionary.ClassDefinition` to `%Dictionary.CompiledClass` (a compiled row exists and `ClassCompileError` is unset, read as a flag) and `docnames` (IRIS's own up-to-date `upd` flag); a class counts as compiled only with all three. The same check runs on a `current` start, so a partial failure on an earlier start is still reported on the next connect (2 Atelier reads; 3 HTTP requests with the client's CSRF `HEAD`). A failed compile stops the privileged steps on every writing branch, `unconfigured` included. *(Story 44.7, wave-9 decision #151.)* The same check (`verifyCompiled`) also decides class compiles in `iris_doc_compile`, `iris_doc_load` and `iris_env_promote`; `xml/load`'s per-file status already names a failed class, so `iris_doc_xml_export` keeps it. A `.mac` routine is judged by its `docnames/RTN` `upd` flag; `.inc`/`.int` have no oracle that reads no console text, which is a documented limit (DW-760). The dictionary query is sent in batches of 100 names, because one query of about 400 names fails inside IRIS with `<STACK>`. `iris_doc_compile` expands a wildcard only when it has a literal prefix, up to 1000 documents, and reports anything it left unchecked in `checkNote`.
    - **governance.** Bootstrap is part of establishing a connection and is never a governed action. The `read-only` preset's effect on it (Story 45.2) goes through the automatic-install setting, not through a governance key.
  - **The install record and the uninstall** *(lands in Story 45.3, owner decision (3), 2026-11-24)*. The IRIS-side install records what it created, so the bootstrap path and the IPM path (which invokes `Configure` and `ConfigureMapping`) record alike: whether it created the `%ALL` namespace and the `ExecuteMCPv2` mapping, whether it set `^UnitTestRoot` and to what, and the namespaces it deployed to. The record survives deleting the classes: it is a global, `^ExecuteMCPv2.InstallRecord`, in each namespace where an install step ran (Story 45.3 probe, decision #162), and it is never a new system-level write. The uninstall removes the web application, the mapping and the classes (shadowed copies included); it removes `%ALL` only when the record says the install created it and nothing else is mapped in it, and `^UnitTestRoot` only when the record says the install set it and the value is unchanged. Without a record (an install by `1.2.0` or earlier) it leaves both and says so. An IPM-owned install's classes are removed by `zpm uninstall`, not by ours. The uninstall is offered as the documented one-liner `Do ##class(ExecuteMCPv2.Setup).Uninstall()` in an IRIS terminal (decision #162); a CLI or a tool would need AD-4 and AD-7 first. `Uninstall` is never an SQL procedure.
  - **The `Setup` procedures since Story 45.6.**
    - `Configure` and `ConfigureMapping` refuse inside a transaction during a web request (`S-45.6-setup-transaction-guard`).
    - `IsConfigured` falls back to the CSP application lookup when `%SYS` cannot be read (`S-45.6-isconfigured-lookup`).
    - No bootstrapped class names an `Ens`, `EnsLib` or `HS` type at compile time, so every class compiles in a namespace that is not interoperability-enabled (DW-787).
    - The `SqlProc` set of `Setup` stays exactly the five.
  - **Class order.** `classes[]` is in compile order: Utils, Setup, the libraries, `REST/Base`, the handlers, and `REST/Dispatch` last. `ExecuteMCPv2.Tests.*` and fixture classes are never in it.
  - **Changing a class.** A change to any bootstrapped class regenerates the embed in the same story, which moves `BOOTSTRAP_VERSION`. A new class joins both rosters: `gen-bootstrap.mjs` and `bootstrap.test.ts`.
  - **Generated and installer-managed files.** A generated file (with a DO-NOT-EDIT header) changes only through its generator. An installer-managed BMAD file changes only through `_bmad/custom/` overlays.
  - **Downgrades** *(lands in Story 42.2)*. The deployed version is monotonic, and a deployment from a newer build is never downgraded. Until then, the equality comparison is the known gap DW-508.
  - **The IPM manifest** *(Story 42.4; root route Story 42.8, decisions #122 and #124)*. The root `module.xml`, the stamped classes under `ipm/src/cls/` (SourcesRoot `ipm/src`) and the stamped guard `preload/ipm/src/cls/ExecuteMCPv2/InstallGuard.cls` are committed, output-only and generated by `scripts/gen-bootstrap.mjs --ipm` from `classes[]` plus one IPM-only preloaded class, `ExecuteMCPv2.InstallGuard`, whose source is `ipm/preload/ExecuteMCPv2/InstallGuard.cls` and whose content joins the marker's hash. The tree is regenerated only by the version step, so `main` always carries the last released content; `gen:ipm:check` recomputes the tree's hash against its own marker and holds its version to the shared version. The module is `iris-execute-mcp-v2` at the npm version. Archives are built from the generated embed, never from `src/`. CI's `ipm` job proves, offline on both editions, that the embed's archive installs and that GitHub's archive of the commit installs after the registry's re-tar (wave-8 decisions #67 to #69). The repository has no export rules, so GitHub's archives stay whole; nothing but the guard lives under `preload/`, and no root `requirements.txt` exists.
  - **The version marker** *(Stories 42.2 and 42.4)*:
    - **Format.** It is `<semver of @iris-mcp/shared>+<sequence>.<content hash>`, stamped at generation. The sequence lives in `scripts/bootstrap-sequence.json` and rises by one whenever the hash changes (wave-8 decision #50).
    - **Ordering.** Markers order by semver, then by sequence. Equal semver and sequence with a different hash counts as *foreign*, and so do the `"dev"` placeholder in source `Setup.cls` and an unparseable marker. A bare 12-hex marker (a pre-42.2 build) is *older*. Older means upgrade; newer and foreign mean no redeploy, plus one warning naming both markers and the remedy. Only a positive absence (the REST route or the `Setup` class provably missing) installs; a version read that fails or returns empty for any other reason is *unknown*, which also means no redeploy and one warning (decision #54).
    - **Ownership.** Each deployment has one owner. When `ExecuteMCPv2.InstallGuard` is present, IPM installed the classes: bootstrap writes nothing on any path that would write, and logs one warning naming the `zpm` command. A 404 for it is the positive absence; any other failure is unknown, and nothing is written (decision #67).
    - **IPM upgrades.** The preloaded guard runs at IPM's `Initialize/After`, before Reload. It orders the deployed `ExecuteMCPv2.Setup` marker against its own stamped one with the Story 42.2 table, and refuses newer, foreign and unknown inside IPM's transaction. IPM's own version check ignores build metadata and never sees a bootstrap deployment. Installs never use `-dev`.
    - **Concurrency.** Deployment re-checks the marker immediately before each compile.
  - **Version-embedding artifacts** *(Story 42.5)*. A root `version` script, run by the Changesets version step, regenerates every artifact that embeds the version. The tag commit passes every `:check`. The script is run as `pnpm run version` (`-- --first-release` once), and refuses to run as the `npm version` hook. It also runs `gen-pack` and `gen-listings` (Story 42.8), and `gen-bootstrap.mjs --ipm`, which stamps the root `module.xml` and the IPM tree; `prepare` in a release refuses a tree whose marker is not `BOOTSTRAP_VERSION` (decision #122).

### AD-15 — Backward compatibility is proven mechanically [ADOPTED] (D2, Rule #19, PRD Security release gate)

- **Binds:** every story that touches an existing tool, schema, prompt, environment variable or startup path
- **Prevents:** "off means today's behavior" being asserted in prose and broken in fact
- **Rule:**
  - **Unused features.** When a new feature is unused, every pre-existing field of every request and response is byte-identical to before. A test proves it and fails on drift, either by pinning the old shape with new keys removed, or by pinning the full new shape in the story that adds them.
  - **Additive changes.** Adding an optional input field, or a new output field, is non-breaking.
  - **Breaking changes.** Removing, renaming or retyping an existing field, or changing its default, is breaking.
  - **Sanctioned changes.** A change to an existing name, parameter, default or output shape needs a recorded Project Lead decision. The sanctioned changes in this wave were approved with the 2026-10-14 proposal and the 2026-10-15 spine review:
    - transport rejection (S-2);
    - storage-drop refusal on `iris_doc_put`;
    - the default `redact` policy over the resend preview (L-2);
    - the `iris_execute_tests` annotation correction;
    - the retirement of the `objectscript-review` prompt (Story 41.2, wave-7 decision #4; its checklist is now the always-on rule);
    - the `@1` pin (D3) and the Node 22 floor (D4);
    - the human confirmation dialog on existing confirmation gates for elicitation-capable clients (AD-34, Story 43.3);
    - the `IRIS_NAMESPACE` default moving from `HSCUSTOM` to `USER` (the documented value, which exists on every IRIS instance), in `config.ts` and the VS Code launcher, recorded under CHANGELOG "Changed" (DW-469, Story 38.0). The orchestrator decided this under the Lead's delegation for the unattended run of 2026-10-15; see `orchestrator-decisions-wave-6.md` #5.
    - **Story 39.7** (orchestrator decisions #30–#35, made under the same delegation):
      - every non-2xx Atelier response is now an error, even when its error list is empty (DW-569). `iris_doc_search` with an empty query becomes an error; `iris_macro_info` with no document keeps its documented empty result;
      - `iris_production_logs` and `iris_message_diagram` withhold message-derived text under `block`;
      - `iris_message_body` renders character-stream bodies under `allow`;
      - the message-search statements carry an index hint, which changes the plan only, never results.
    - **Story 40.5** (orchestrator decisions #65 to #67): prompt-text fixes. `recover-stuck-production` gains the `block` report-the-reason rule for withheld Event Log text. `edit-and-test-class` gains the `PRODUCTION_BUSY` note. The `PRODUCTION_BUSY` wording in both test prompts covers the unreadable-state refusal. Names, titles and arguments are unchanged.
    - **Story 40.4** (orchestrator decisions #62 and #63): `iris_execute_tests` now declares `readOnlyHint: false` and `idempotentHint: false` (the listed annotation correction, DW-498). The `deploy-and-test-class` prompt gains an optional coverage step and a `PRODUCTION_BUSY` note, and its description gains one clause; its name, title and arguments are unchanged.
    - **Story 40.3** (orchestrator decision #56): `iris_execute_tests` and `iris_test_coverage` refuse a run that contains `%UnitTest.TestProduction` tests while a different production runs in the namespace (`PRODUCTION_BUSY`). Before this, such a run silently stopped the other production. A run with no TestProduction test, a run on a server without the ExecuteMCPv2 service (the guard route answers 404), and a run in a namespace that cannot see the ExecuteMCPv2 classes (decision #60) behave exactly as before; the last two are unguarded, and the descriptions say so. A method-level target whose method part holds `;`, `,` or `^` is now refused as malformed (decision #61). The test runner reads those characters as "more classes", "another spec" and "run this setup code", so `A:TestX;B` no longer runs two classes.
    - **Story 40.0** (orchestrator decisions #36 and #38, made under the same delegation):
      - the `trace-message-flow` prompt tells agents, under `block`, to report the reason for withheld Event Log and diagram error text and never read it another way (DW-587);
      - `iris_metrics_interop` `errorCount24h` counts Error entries (it counted Warning), and both it and `messageCount24h` cover the 24 hours before the call in UTC (DW-584);
      - the `iris_production_logs` `type` filter maps a display name such as `Error` to its stored number; a numeric value still matches as before (DW-585).
    - **Story 43.1** (wave-8 decisions #1, #2, #4 and #6):
      - a `prompts/get` that omits `arguments` renders like `{}` for a prompt whose arguments are all optional, where v1 refused it with -32602 (DW-617);
      - a schema-invalid `tools/call` now writes its one audit entry: `outcome` `error`, the raw top-level key names only, never `params` (DW-579, AD-19). This is an additive audit behavior; the wire is unchanged.
      - `addTools` sends one `notifications/tools/list_changed` per call instead of one per tool plus one. Nothing in production calls `addTools` or `removeTools` (wave-8 decision #4).
      - a malformed `tools/call` request (no `params`, `name` missing or not a string, `arguments` not an object) is refused with `-32602 Invalid tools/call request: …`, where v1 answered `-32603` with the bare schema text (wave-8 decision #6);
      - a `tools/call` that carries a `task` parameter runs as a plain call, because the server advertises no `tasks` capability, where v1 refused it with `-32603 Server does not support task creation` (wave-8 decision #6). Only a client that ignores the capability list sends either request.
      - The result member order is NOT a change: v1 already re-encoded every `tools/call` result in its schema order (`content`, `structuredContent`, `isError`), so the exception decision #4 also recorded was withdrawn (wave-8 decision #5).
    - **Story 43.4** (wave-8 decisions #23 and #24):
      - `S-43.4-descriptions`: the descriptions of `iris_audit_manage`, `iris_env_promote`, `iris_production_control`, `iris_message_resend` and `iris_doc_edit` each gain one appended passage that names the confirmation dialog. No other byte of any description changes.
      - `S-43.4-governance-resource`: `resources/list` lists `iris-governance://default` once, as the static resource, where the per-profile resource template's list repeated it (DW-646).
      - `S-43.4-prompt-text`: the `resend-failed-messages` prompt's steps 3 and 4 say that an over-cap count is refused when the resend executes, and that leaving out `dryRun` previews again (DW-653). Its name, title, description and arguments are unchanged.

      The frozen Story 43.1 goldens stay byte-unchanged: each change to bytes they hold is one entry of `fixtures/sdk-golden-sanctioned-changes.json` (DW-639).
    - **Story 42.10** (wave-8 decisions #38 to #40):
      - `S-42.10-annotations`: 13 existing tools change `destructiveHint` from `false` to `true`: `iris_doc_put`, `iris_sql_execute`, `iris_global_set`, `iris_execute_command`, `iris_execute_classmethod`, `iris_doc_load`, `iris_doc_export`, `iris_env_promote`, `iris_service_manage`, `iris_ldap_manage`, `iris_x509_manage`, `iris_production_item` and `iris_task_run` (DW-560).
      - `S-42.10-resend-text`: the `iris_message_resend` description and its `maxMessages` and `confirm` texts are corrected, not appended: executing needs `dryRun: false` and `confirm: true`, `dryRun: false` without `confirm` is refused, a call that leaves out `dryRun` previews, and only an executing over-cap call is refused (DW-662).
      - `S-42.10-audit-namespace`: the audit entry of a `SYS`-scoped tool records `%SYS`, and the additive `targetNamespace` field carries the call's `namespace` argument when it has one (DW-654, AD-19, decision #41).
    - **Story 42.11** (wave-8 decisions #30, #38 and #43 to #48): the Storage-drop refusal on `iris_doc_load`, the `iris_doc_xml_export` import and `iris_env_promote` `execute`, with the optional `allowStorageRegeneration` parameter on each (AD-24).
      - `S-42.11-storage-guard-schema`: adds the parameter to each of the three `inputSchema`s, by replacing the frozen `properties` object (the old object plus exactly one member, just before `server`), and drops "unconditionally" from `iris_doc_load`'s `ignoreConflict` text.
      - `S-42.11-storage-guard-text`: appends one sentence to each of the three descriptions (DW-652; DW-544, DW-545 and DW-546 superseded).
    - **Story 42.2** (wave-8 decisions #49 to #53): the bootstrap no longer redeploys over a newer or foreign deployment, including `dev`, which it used to overwrite (AD-14 Downgrades, DW-508). A live test leg no longer runs because an instance happens to answer: only `IRIS_REQUIRE_LIVE` arms one, and `IRIS_TEST_*` is retired (DW-627).
    - **Story 44.1** (wave-9 decision #132; the owner approved the Epic 44 scope on 2026-11-22, which names tool-text changes as sanctioned AD-15 changes): `S-44.1-docdb-manage-text`, an append-only change to the `iris_docdb_manage` description through the Frozen goldens convention. `create` also registers the database's `Security.DocDBs` record, and repairs a database that exists without one. The output gains the additive fields `registered` and `created` (DW-688).
    - **Story 44.3** (wave-9 decision #138; DW-670): `S-44.3-scope-changed-refusal`, the new refusal code `CONFIRMATION_SCOPE_CHANGED` for a confirmation whose scope changed again after one re-ask. The confirmation state moves to `v: 2` (it adds the scope digest), and an accepted `resendFiltered` sends one more read-only preview (one per round). No tool description changes, so the Frozen goldens and the tools-list snapshot are untouched.
    - **Story 44.4** (wave-9 decision #145; DW-685): `S-44.4-unconfigured-stop`, a failure-path change only: after a failed compile the `unconfigured` branch no longer registers the web application or its mapping (it used to, so the next start reported `current`); and a `current` start runs the compile check (2 Atelier reads; 3 HTTP requests with the client's CSRF `HEAD`) and can report `compiled: false`, sanctioned as `S-44.4-current-check`: its startup requests are startup-section entries of the golden ledger (decision #146). The `BootstrapResult` shape is unchanged and a clean result is byte-identical.
    - **Story 44.7** (wave-9 decision #151; the Epic 44 burn-down): `S-44.7-docdb-property` (a recorded description correction, an additive optional `path` field, and `create` now sends the default path `$.<property>`; `index` no longer re-creates an existing property), `S-44.7-docdb-manage-text` (a recorded description correction) and `S-44.7-database-delete` (a recorded correction; `delete` also dismounts an unshared database and the reply gains `dismounted` / `dismountNote`; `IRIS.DAT` is never removed; the sanction also covers the `provision-project-environment` prompt's rollback text, which now says a retry needs a new directory). The compile-reporting tools adopt the AD-14 check, a failure-path change only. Bootstrapped `Config.cls` moves `BOOTSTRAP_VERSION` (`1.1.0+3.3e97060f5bc4` to `1.1.0+5.6cbac260e73f`; a remote ECP entry never dismounts or shares a local directory). Clean paths are pinned byte-identical.
    - **Story 44.8** (wave-9 decisions #153 and #154; DW-752, DW-761): under the Local harness the launcher's resolve step hands a stored or inline Server Manager password only to a server whose `intersystems.servers` definition comes from user (or default) settings alone (the DW-749 `isUserScopedServer` rule, checked before any Server Manager call). A workspace-defined or workspace-overridden server does not start, and a warning names the override. This is a behaviour change for workspace-only servers, short-lived because the Local harness is removed in February 2027. The shared Server Manager import follows the same rule, as the probe confirmed (DW-761). A workspace-scope entry, including one reached through a relative `IRIS_SM_SETTINGS_PATHS` entry, never gets a keychain or helper password: under `auto` it is skipped with a warning, and under `required` startup fails naming it. User-only servers are byte-identical.
    - **Story 44.6** (wave-9 decision #140, owner ruling; DW-731): `@iris-mcp/shared` gains an opt-in variable naming an iris-mcp keychain entry, through which the `default` profile and each `IRIS_PROFILES` entry take their password from the existing keychain / `IRIS_CREDENTIAL_HELPER` chain (AD-9). Unset, configuration and error texts are byte-identical (pinned mechanically). The launcher extension's provided MCP server definitions now carry the non-secret `IRIS_*` settings plus that variable, and never a secret, so its servers start in Copilot-harness sessions; Local-harness resolution is unchanged. `combineProfiles` stays Local-only in this story.

    - **Epic 45** (owner decisions (1) to (4), 2026-11-24, relayed by the Planner; GitHub issue #1):
      - `S-45.1-sql-privileges`: the custom SQL route prepares with SQL privilege checking on, with no off-switch, so an account without a grant on a table is refused where it used to get rows. An account with `%All`, or with the grants a statement needs, is byte-identical. An account without the grant now answers the privilege error, because prepare runs before every refusal check, instead of `SQL_READ_ONLY` (a non-SELECT on a read-only path), the `countOnly` refusal, or the cap refusals (`capNotCountable`, `noJournal`). Nothing runs in any case (AD-25; Story 45.1 probe, decision #157).
      - `S-45.2-read-only-no-install`: under `IRIS_GOVERNANCE_PRESET=read-only` the server no longer installs, upgrades or repairs the IRIS side, and on a `missing`, `stale` or `unconfigured` IRIS side its custom-REST tools refuse with a stable code instead of calling older classes (AD-14). This reaches every read-only-only deployment at its first `1.3.0` start, because Epic 45 moves `BOOTSTRAP_VERSION`. With `IRIS_AUTO_INSTALL` and `autoInstall` unset and no read-only preset, startup is byte-identical.
      - `S-45.3-careful-uninstall`: `ExecuteMCPv2.Setup.Uninstall()`, a documented manual method and not a REST route (AD-33 does not bind it), removes what the install created, not only the web application (AD-14).
      - `S-45.6-setup-transaction-guard` *(owner decision #174, guard shape R10 decision #177)*: `Setup.Configure` and `Setup.ConfigureMapping` return an error status and change nothing when called inside a transaction during a web request (`$TLEVEL>0` and `$IsObject($Get(%request))`), which is how `iris_sql_query` runs a SELECT. The automatic install (Atelier, `$TLEVEL=0`), IPM (no web request) and a terminal are unaffected. An IPM install started from a web request is refused too, and that is documented.
      - `S-45.6-isconfigured-lookup`: `Setup.IsConfigured()` falls back to the instance-wide CSP application lookup when `%SYS` cannot be read, so a least-privilege account reads the true answer instead of 0 (DW-773). The administrator's answers are unchanged.
      - `S-45.6-database-fields`: the database routes read and write `resource`, `readOnly` and `globalJournalState` through `SYS.Database`, where they live (DW-765).
      - `S-45.6-uninstall-report-text`: the uninstall report gives the manual `%ALL` command for a found `%ALL` too, and applies the no-record `^UnitTestRoot` rule per namespace (DW-780).
      - `S-45.4-block-raw-tools`: under `block`, the declared raw-read and code-execution keys seed disabled (AD-6), which turns off tools a `block` profile could call before; each `redact` or `block` server writes one startup `[WARN]` line naming the covered tools still enabled (AD-26). Under `redact` and `allow` every result is byte-identical.

    Each change may land in the earliest story that needs it, and is named in `CHANGELOG.md` with that story. Prune this list into the CHANGELOG at the Epic 42 retro.
  - **After `1.0.0`.** A breaking change requires a new major version. Clients pinned to `@1` receive every 1.x release automatically.
  - **Dropping an end-of-life Node major** [ASSUMPTION] is a minor-version change, announced in `CHANGELOG.md`.

### AD-16 — Tools that front asynchronous server jobs [ADOPTED] (L1)

- **Binds:** `iris_execute_tests`, `iris_test_status`, every future tool backed by an asynchronous job, including coverage
- **Prevents:** a client wait budget being reported as a terminal error, and results that become unreachable once the call has returned
- **Rule:**
  - **Budget expiry.** When the budget expires, the tool returns `isError: false` with `status: "running"`, every durable handle it holds, and any partial results labelled as partial. Handles are also returned on completion.
  - **The companion.** Re-attach, read and cancel live on a separate, read-classified companion tool, whose write actions are classified separately. Every result a completed run returns can be reproduced by the companion from the durable handles alone.
  - **Pairing.** When a primary's `running` result can be resolved only through its companion, the two are declared in `TOOL_PAIRS`. That needs a Lead decision if it moves a `core` row.
  - **Local files.** A companion that writes a local file takes an explicit `outputPath`. The write is its own governed action, classified write and disabled by default: coverage's Cobertura file is `iris_test_status:export`, which exports completed runs only (Story 40.2, decision #50).
  - **Handle lifetime.** A handle lives as long as the server-side state it names. The Atelier `jobId` and the coverage `coverageRunId` (Story 40.1, decision #42) are kept in IRIS temporary storage, so neither survives an instance restart, and an unknown handle's error says so.

### AD-17 — Bulk and data-loss writes are bounded server-side [ADOPTED] (F1, H6)

- **Binds:** `iris_message_resend` (`resend`, `resendFiltered`), `iris_env_promote` (`execute`), `iris_production_control:clean`, and future bulk writes
- **Prevents:** one call mutating an unbounded set of data
- **Rule:**
  - **(a) Bulk and multi-item writes.**
    - Required filters, windows and hard caps are enforced in the server before any mutation, and a request over a cap is refused, never truncated.
    - Dry run is the default, and executing requires `confirm: true`.
    - A promote plan embeds the content hash of its source diff, so a stale plan cannot execute.
    - Execute accepts only allowlisted plan steps and halts on the first error.
    - Drift never produces delete steps.
  - **(b) `iris_production_control:clean`.** It runs immediately, and only `killAppData` requires `confirm: true`.
  - **(c) Single-document writes and SQL DML.** These are governed by AD-24 and AD-25, not by this AD.
  - **Refusals.** Any refusal changes nothing.
  - **The shared search helper.** A search helper shared by a write and a read (Story 39.1) owns only the translation from filters to a query. Each caller keeps its own required filters, windows, caps and its choice between refusing and truncating. A refusal test over direct REST pins the write's guards before and after the extraction.

### AD-18 — Cross-profile operations [ADOPTED] (H4)

- **Binds:** `ToolContext.resolveProfileClient`, `iris_env_diff`, `iris_env_promote`
- **Prevents:** a permissive profile being used to write into a governance-locked one
- **Rule:**
  - A second profile's client comes from the same per-profile registry (AD-8).
  - The call-time gate governs the calling profile.
  - A write against another profile also checks that target profile's effective policy for the underlying write keys. A refusal names the blocking key.

### AD-19 — The audit trail is server configuration, never a tool [ADOPTED] (H3, FR137)

- **Binds:** `audit.ts`; `IRIS_AUDIT_LOG`, `IRIS_AUDIT_LOG_MAX_MB`, `IRIS_AUDIT_LOG_PARAMS`; every `dataPolicy`-governed tool
- **Prevents:** an AI client switching off an operator-mandated trail, auditing slowing or failing calls, and PHI reaching the log
- **Rule:**
  - **Writing entries.** One JSONL entry is written per call from the chokepoint (AD-3). Audit cannot be expressed in `IRIS_GOVERNANCE`.
    - **What it covers** *(stated by Story 45.5, owner decision (5), 2026-11-24)*. The trail records the tool calls that pass through the servers, and nothing else. A direct call to the custom REST service or the Atelier API with the same account is not in it; IRIS auditing covers those. The docs say so.
    - **Multi-round calls** *(Story 43.3, wave-8 decisions #14 and #18)*. A multi-round request, such as an AD-34 confirmation, is one logical call. Its one entry is written by the round that ends it, and an asking round writes none. *(Story 44.3, wave-9 decision #138.)* A scope-changed refusal is `denied` with `denyReason: "CONFIRMATION_SCOPE_CHANGED"` and `confirmation: "accepted"`, and a deciding round that ends before `confirm` (the handler refuses first) leaves no pending ask behind, so no second `unanswered` entry is written.
    - **A confirmation never answered** is written as `error`, with `confirmation: "unanswered"`, after its 600 s TTL, when the client closes the connection, or at a graceful `stop()`, so every asked dialog has its entry. A server killed by a signal writes none (DW-659, accepted: MCP stdio clients close stdin first).
    - **A call cancelled before its dialog is shown** is audited at once as the cancelled call, and leaves no pending ask.
    - **A decline** (`CONFIRMATION_DECLINED`) is `denied`. The additive `confirmation` field records `accepted`, `declined`, `cancelled`, `unconfirmed` or `unanswered`.
    - **A call the client cancels** is `error`, with a fixed text saying an in-flight IRIS request was aborted.
    - **A `block` data-policy denial** *(Story 45.4, decision #169)* is `denied` like any governance denial, and the entry copies the additive `dataPolicyApplied` field.
  - **Secrets.** They are redacted before an entry is queued.
  - **Failure handling.** The writer never fails or delays a tool call. Only an unwritable path at startup fails fast.
  - **Schema.** `outcome` keeps its closed domain (`ok`, `error`, `denied`). New fields are additive. For a `SYS`-scoped tool, `namespace` is `%SYS`, where the call runs; when such a call has a non-empty string `namespace` argument, the additive `targetNamespace` field records it, whatever `IRIS_AUDIT_LOG_PARAMS` says. That includes the tools that document the argument as having no effect. For every other tool, `namespace` is the call's override or the profile's default (Story 42.10, DW-654, wave-8 decision #41).
  - **PHI** *(lands in Story 39.2)*:
    - Policy effects go in a new additive field, and a policy refusal is `error` with its own refusal code.
    - PHI-bearing inputs are declared on the `ToolDefinition` with a schema-level marker. Audit redacts by that declaration, under the profile's policy, never by matching parameter names.
    - A governed tool's error text never echoes a caller value or body content.

### AD-20 — Enumerating tools need a caller-supplied scope [ADOPTED] (Rule #38)

- **Binds:** every tool whose work scales with the documents or rows it scans
- **Prevents:** whole-namespace scans that hit the roughly 60-second Web Gateway timeout
- **Rule:**
  - A scope filter is required.
  - A whole-namespace run is an explicit opt-in, documented with its timeout risk.
  - An output cap limits the output only, and is never presented as timeout protection.

### AD-21 — Identity and key construction [ADOPTED] (K1, Rules #29 and #50)

- **Binds:** path-mapping tools, composite IdKeys, every diff, sync and match key
- **Prevents:** silently writing to the wrong document or row, and diffs that cannot match anything
- **Rule:**
  - An identifier derived from a path is cross-validated against the identity its content declares, where one exists.
  - A user-supplied slot that contains the composite-key delimiter is rejected before the key is assembled.
  - A cross-side match key contains only dimensions of the item's own identity. Side dimensions belong in the compared value.

### AD-22 — Interoperability configuration source of truth [ADOPTED] (Rule #27)

- **Binds:** production item and setting handlers (`Ens.Config.*`)
- **Prevents:** operating on a stale item list
- **Rule:**
  - The production class XData is the source of truth, and the `Ens.Config.Item` extent is a cache.
  - Add and remove flows call `Ens.Config.Production.LoadFromClass(<production>)` before `%OpenId`.
  - Name lookups use the composite `(Production, Name)` index.

### AD-23 — Transport is stdio only [ADOPTED] (N1, S-2) *(lands in Story 38.1)*

- **Binds:** `transport.ts`, `McpServerBase.start()`, FR7
- **Prevents:** advertising a transport the server cannot run
- **Rule:**
  - Any transport other than `stdio` is rejected in `resolveTransport` as a configuration error (AD-8), before any IRIS traffic.
  - An HTTP transport is added only together with an authentication, bind-address and session design.
  - Story 38.1 (commit `5f8b1e0`) enforces this. Every configured value (each `--transport` value, and `MCP_TRANSPORT` when it is non-empty) must be exactly `stdio`, and anything else is rejected with exit 1 before any IRIS traffic. An empty `MCP_TRANSPORT` means not configured. Before 38.1, `transport.ts` accepted `http`, and an unknown value fell back to stdio with a warning.

### AD-24 — Agent document writes are guarded and minimal [ADOPTED] (N2, S-3) *(lands in Stories 38.2 to 38.4 and 42.11)*

- **Binds:** `iris_doc_get`, `iris_doc_put`, `iris_doc_edit`, and every document-writing path; FR146–FR148
- **Prevents:** reads and edits disagreeing about lines, edits that overwrite unseen changes, and silent loss of storage
- **Rule:**
  - **Lines.** One `@iris-mcp/shared` line utility owns all of the following:
    - numbering: 1-based indexes into the content array that Atelier's `GET /doc` returns;
    - splitting on `\r?\n` and joining with `\n`;
    - BOM handling;
    - the single numbered-text format.

    Reads, `expected` and `text` parsing, and edit excerpts all go through it. Ranges are defined only on UDL text documents.
  - **Versions.** A ranged read returns the document's version token (`ts` or ETag). An edit's PUT sends, as `If-None-Match`, the token of the GET its `expected` check ran against.
    - A 409 is reported as a conflict and is never retried.
    - An agent edit never sends `ignoreConflict`.
    - Story 38.2 records what Atelier does when the header is missing.
  - **Edits.**
    - Every edit is guarded by expected text and applied all-or-nothing.
    - The response is computed from a re-read after the PUT, never from the locally applied array.
  - **Storage guard.** One shared Storage-drop guard in `@iris-mcp/shared` covers every agent path that can replace an existing class: `iris_doc_put`, `iris_doc_edit`, `iris_doc_load`, the `iris_doc_xml_export` import and the `iris_env_promote` `execute` sync (Story 42.11, DW-652, wave-8 decisions #30, #38 and #43 to #48). By default each refuses, with `STORAGE_DROPPED` and nothing changed, a write that would drop a Storage definition the class has now.
    - **Overrides.** `iris_doc_put`, `iris_doc_load`, the import and `execute` take the `allowStorageRegeneration` parameter. With it the write proceeds, and on the last three the result's `storageDrops` names what was dropped. `iris_doc_edit` uses its `regenerateStorage` action (AD-4).
    - **Reads.** `iris_doc_load` reads each class with a GET before its `?ignoreConflict=1` PUT, or from the 409 when `ignoreConflict` is false. The import GETs each `<Class>` before its one `xml/load` POST and refuses the whole import. `execute` runs a GET-only preflight before its confirmation dialog and writes the source text it checked; a preflight read that fails fails that step at its turn, and only a detected drop refuses the whole execute.
    - Story 38.3 enumerates every document-writing path (Atelier PUT, `xml/load`, bootstrap PUT), exhaustive as of a named date (last 2026-10-21), and gives each a verdict. No agent path is excluded. The bootstrap PUT is not applicable, because its classes have no Storage.
    - **Existing documents (Story 38.3, DW-540).** Without `If-None-Match`, Atelier refuses a PUT to an existing document with a 409 that carries the current document and its `ts`, and writes nothing. `iris_doc_put` uses that 409 as the guard's read and as the version token: it retries the save once with `If-None-Match: <ts>`. A 409 on that version-checked save is a conflict, and it is never retried.
    - A grep test fails on any new path that has no verdict.
  - **`iris_doc_edit`.** It exposes `apply`, a `defaultEnabled` write, and `regenerateStorage`, a default-disabled override action (AD-4).

### AD-25 — SQL safety is enforced server-side [ADOPTED] (N3, H1, L-3) *(lands in Story 38.5)*

- **Binds:** `iris_sql_execute`, `iris_sql_query`; FR149
- **Prevents:** keyword matching letting writes through, read-only setups losing all queries, read paths that write through SQL functions, and two serializers
- **Rule:**
  - **Classification.** The statement type is used, wherever the Story 38.5 probe confirms it is available. Classification and execution run on the same prepared statement, in one IRIS call.
  - **SQL privileges** *(lands in Story 45.1, owner decision (1), 2026-11-24; supersedes Story 38.5's "privileges at prepare" parity with `action/query`)*. The custom SQL route prepares with SQL privilege checking on (`%Prepare` `checkPriv` 1), and nothing turns it off: no parameter, request field or variable. A statement the account has no grant for fails at prepare, before classification and before every refusal check, with IRIS's SQLCODE and message (`SQLCODE -99`, in the existing error envelope). With checking on, a SELECT that calls a `SqlProc` needs `EXECUTE` on it (Story 45.1 probe). IRIS's own Atelier `action/query` prepares with checking off (`%Api.Atelier.v1:691`, `v6:236`); that is outside the suite, and the docs state it (Story 45.5).
  - **Read paths.** `iris_sql_query` and the read-only mode of `iris_sql_execute` run inside a transaction that is always rolled back. A rollback does not undo configuration writes (`Config.*`, `iris.cpf`), so the two `Setup` procedures that make them refuse inside a transaction during a web request (`S-45.6-setup-transaction-guard`, Story 45.6).
    - The remaining non-transactional effects are listed in the tool description.
    - The docs call the mode "statement-level read-only".
  - **Caps.** Rows-affected caps are enforced transactionally, inside IRIS, before commit. The existing `IRIS_SQL_MAX_ROWS` and `IRIS_SQL_TIMEOUT` clamps stay.
    - Under a cap, only SELECT, INSERT, UPDATE and DELETE (statement types 1–4) run. Every other type, including DDL and `CALL`, is refused before execution, because its row count is not trustworthy (`CALL` reports 0), so it would get past the ceiling unseen. This is orchestrator decision #13 at the Story 38.5 spec gate, 2026-10-15.
    - `TRUNCATE TABLE` is type 4, the same type as DELETE. It runs inside the capped transaction, and its -1 ("unknown") count rolls it back. This fails safe: live, every row was intact. Amended 2026-10-16 as orchestrator decision #15; the earlier wording said TRUNCATE was refused before execution.
    - **`%NOJOURN`.** A type 2–4 statement with the `%NOJOURN` token turns journaling off, so a rollback cannot undo its writes. Under a cap it is refused before execution by a refuse-only token check, the one keyword check in the safety path; a false positive can only refuse. This is orchestrator decision #14, 2026-10-16, from Story 38.5 code review round 1.
    - All `iris_sql_execute` calls run on the custom SQL endpoint, so there is one serializer. SQL error text keeps the SQLCODE and the IRIS message. This is orchestrator decision #12.
    - The 38.5 probe found that a rollback does not undo `$INCREMENT`/`$SEQUENCE` counters, row-ID counters, process-private and IRISTEMP globals, `JOB` or device output, or a function, procedure or trigger that ends or opens a transaction (`TCOMMIT` inside a function persists its writes).
  - **One serializer.** All SQL tools share one result serializer and select mode, pinned against `action/query` output on a fixture with dates, nulls, `%List` values and streams.
  - **The `read-only` preset.** Queries under it go through the read-classified `iris_sql_query`, whose parent key is `iris_sql_execute`. A weakened write key is never the route.
  - **Which tools the operator SQL controls bind.** Every tool that executes caller-supplied SQL text (`iris_sql_execute`, `iris_sql_query`).
    - Story 38.5 records whether `iris_sql_analyze`'s `explain` and `indexUsage` paths are in scope.
    - Tools that build their own SQL are bound by AD-20 and AD-26 instead.

### AD-26 — Message forensics: no interpolated input; one PHI policy over body data [ADOPTED] (N4, L-2) *(lands in Stories 39.1 to 39.5)*

- **Binds:**
  - `iris_message_search` (`headers`, `body` and `searchTable` actions);
  - `iris_message_body`;
  - the `iris_message_resend` preview;
  - every surface that returns body or body-derived text;
  - FR150–FR152.
- **Prevents:** injection through filters, PHI passing because a body reached redaction truncated or flattened, and body-derived text leaking through an unowned surface
- **Rule:**
  - **Filters.** Body and Search Table filters are structured values.
    - Their identifiers and operators are validated IRIS-side, in the handler that builds the statement.
    - Properties resolve to their dictionary `SqlFieldName` and are emitted as delimited identifiers.
    - Operators map from a closed enum.
    - Values are always passed as parameters.
    - Fuzz tests drive the REST route directly.
  - **The policy.** A per-profile `dataPolicy` (`block`, `redact` or `allow`; default `redact`) applies to every body-derived output. It is never inherited from the `default` entry (AD-9).
  - **Configuration** (Story 39.2, orchestrator decisions #23–#26, 2026-10-16).
    - `dataPolicy` resolves per profile at startup, taking the first value found: the profile's `IRIS_PROFILES` `dataPolicy`, then `IRIS_DATA_POLICY`, then the governance file's `dataPolicy.profiles.<name>`, then its `dataPolicy.global`, then `redact`.
    - `IRIS_GOVERNANCE` does not carry it. A malformed value fails startup naming its channel. An unknown profile name only warns.
    - `iris_server_profiles` reports `dataPolicy` and `dataPolicySource`.
    - Body kind comes from `MessageSearch.BodyKind`. Only `hl7v2` is redactable, by a fail-closed keep-list (`hl7-redaction.ts`): a field nobody reviewed is redacted, never kept.
    - **Least exposure by default.** Under `redact`, no surface shows more body text than it did before this policy existed. The resend preview keeps its HL7 class-name note and withholds non-HL7 bodies with a reason. The engine's first body-text consumer is `iris_message_body` (Story 39.5).
    - In 39.2 the policy governed the resend preview only.
    - Since Story 39.7, `iris_production_logs` (Event Log `Text`) and `iris_message_diagram` (the Correlator's `Error on message …` texts) are governed under `block` only: their message-derived text is withheld with a fixed reason. Under `redact` and `allow` they are byte-identical to before and stay documented residuals, because free log text cannot be redacted reliably and content sniffing is forbidden (decision #31).
      - The diagram generator's own `Generation failed for session N: …` text is not withheld under `block`: it carries only a SQL schema error or a system error name and location, and no reachable code path puts message content in it (Story 40.0 probe, DW-586). Revisit if a Diagram stage's exception data or SQL `%Message` ever echoes a header field value.
    - Under `allow`, `iris_message_body` renders character-stream property bodies (for example `HS.Message.XMLMessage` `ContentStream`) within `maxChars`. They are withheld under `redact` and kind-only under `block` (decision #32).
    - The scope as of 2026-10-16 is recorded in `tool_support.md`.
    - **What `redact` and `block` cover** *(Story 45.4 and 45.5, owner decision (4), 2026-11-24; GitHub issue #1)*. `redact`, the default, stays scoped to the governed message tools: it cannot know every table or global that holds patient data, custom message classes included. The raw-read and code-execution tools (`iris_sql_query`, `iris_sql_execute`, `iris_global_get`, `iris_global_list`, `iris_global_hexdump` (Story 46.1), `iris_execute_command`, `iris_execute_classmethod`, `iris_execute_tests`, `iris_test_coverage`, `iris_transform_test`, `iris_docdb_document:get`, `iris_docdb_document:delete` and `iris_docdb_find` (Story 45.4, decisions #169 and #172; `delete` is a write that returns the document it deletes)) and Event Log text under `redact` are outside it, and the docs name them. `block` additionally turns those tools off through the AD-6 data-policy seed, per profile; an explicit governance key re-enables one. At startup each server writes at most one `[WARN]` line naming, per `redact` or `block` profile, the covered tools that are enabled and callable there, which is also how an explicit re-enable under `block` is logged.
  - **What redaction may read.** Redaction runs only on the complete, unsanitized body. Truncation and sanitization come after redaction, in TypeScript.
    - Body kind comes from the body class, through one shared classifier owned by Story 39.2, never from sniffing content.
    - Under `redact`, a body type the engine cannot redact reliably is blocked, and so is any surface that can supply only a pre-truncated or pre-sanitized body.
  - **Scope.** Story 39.2 classifies every tool that can return body or body-derived text, exhaustive as of a named date, as governed, residual (operators restrict it through governance) or not applicable. The candidates include:
    - generic SQL, global and document tools;
    - `iris_production_logs`;
    - header `ErrorStatus` and `Description`;
    - `iris_message_diagram`;
    - execution output.
  - **Configuration.** Story 39.2 records the configuration model. It follows AD-6 and M1, and `iris_server_profiles` reports it.
  - **Compliance claims.** No document or listing claims regulatory compliance.

### AD-27 — Instance-wide monitors are job-owned, refuse-if-busy and always released [ADOPTED] (N5) *(lands in Stories 40.1 and 40.3)*

- **Binds:** LineByLine coverage, TestProduction production control, any future instance-wide singleton; FR153–FR154
- **Prevents:** one caller's tool disrupting another user of a shared instance, and a leaked session locking every later run out
- **Rule:**
  - **Ownership.** One IRIS-side job owns a monitor's lifetime: it starts the monitor, runs the work and stops it in its own cleanup.
    - A client wait budget, a poll or a cancel never starts or stops a monitor directly; a cancel only signals the job.
    - So coverage runs only on an execution path whose job the suite controls.
    - **Coverage uses two suite jobs** (Story 40.1, orchestrator decisions #40 and #41). A runner starts its own session, runs the tests and stops the session in its cleanup. A supervisor turns a cancel or the time limit into terminating the runner, and releases a session the runner left behind. This split exists because `$SYSTEM.Process.Terminate` cannot be trapped, so the process running the tests cannot be the only one that releases the monitor. The session's process list is exactly these two processes (decision #45), because only a listed process can read a session's routine names and counts. It is never all processes and never another process.
    - **What proves a session is the suite's.** A session's process list counts as evidence only while the session is process-scoped. In all-processes or paused mode the list IRIS reports does not describe the session's scope (probes saw both a previous session's list and the starting process's own list), so it proves nothing. A releaser stops a session only after proving it is its own, and the two releasers never act at the same time (Story 40.1 review).
    - **Terminate only proven processes.** The suite terminates a process only after proving, immediately before, that it is still the suite's own: the PID matches the owner record and that role's owner lock is still held. A PID can be reused once its process dies.
  - **Owner records.** The suite records a session's owner (job id and start time) durably. A later run may reclaim a suite-owned session whose job is dead. A session without a suite ownership record is never touched.
  - **Busy checks.**
    - A coverage run is refused while a foreign session is active.
    - A TestProduction run is refused while a production other than the test's own is running in the target namespace.
      - **Where and how** (Story 40.3, orchestrator decisions #56 to #58). Both test-running tools ask one IRIS-side guard before anything runs. It decides under Ens's own lifecycle lock `^Ens.Runtime`. The test's own production is started later by `%UnitTest.TestProduction` in another process, so the window between the decision and that start is a recorded residual.
      - **The suite never stops a production**, not even one a killed or failed TestProduction run left behind. Ens records no owner, so a leftover cannot be told apart from a live production. Any production other than the run's own is refused and named, with the recovery in the text, and left untouched.
    - The busy check is atomic (AD-12).
  - **Fixtures.** Coverage oracles are captured in a disposable namespace whose routines nobody else runs.

### AD-28 — Agent content and third-party material [ADOPTED] (H2, N6, G2; decision record Part 2; D5; Lead decision 2026-10-15) *(lands in Stories 41.1 to 41.7)*

- **Binds:** `packages/*/src/prompts/`, `skills/`, the skills pack, the notice file, every published name and listing; FR133, FR155–FR156
- **Prevents:** prompts and skills drifting apart, adapted content shipping without its licence, two copies of one pack, and anything implying InterSystems' endorsement
- **Rule:**
  - **Prompts and workflow skills.** MCP prompts are authored once, in `packages/*/src/prompts/`. The workflow skills are generated from them (`gen:skills`, verified with `--check`).
    - A skill's model-invocation description is a separate field on its prompt definition. Only `gen:skills` reads it, and a pin proves it never reaches `prompts/list`.
  - **Knowledge skills and the always-on rule.** Each hand-authored knowledge skill, and the always-on rule, has exactly one source.
    - The rule is unscoped (no `paths:`), so it loads in every session of a project that installed it.
    - Plugins cannot carry rules, so rules reach Claude Code only through the installer.
  - **One pack** *(decided in Story 41.1, orchestrator decision wave-7 #1)*. The pack is the committed, generated, DO-NOT-EDIT directory `packages/client-config/skills-pack/`. Only `pnpm gen:pack` writes it. `pnpm gen:pack:check` runs in the default suite and fails on any missing, changed or stray file.
    - **Sources.** Each knowledge skill, the always-on rule and the notice has one hand-authored source in `skills-pack-src/`: skills under `knowledge/<name>/`, the rule under `rules/`, and the notice at the root. The workflow skills stay `gen:skills` output in `skills/`. `gen:skills` owns only `skills/`, so it never sees a hand-authored file. `gen:pack` copies both sources byte for byte, needs no build, and renders only the pack README (a catalog of the knowledge skills, the workflow skills and the rules, Story 41.5), each rule's `AGENTS.md` section form (Story 41.2, wave-7 decision #5) and each rule's Cursor form (Story 41.6, wave-7 decision #25). `skills-pack-src/plugin/` holds the Claude Code plugin's `plugin.json` (rendered into the pack's `.claude-plugin/plugin.json` with the shared version) and `mcp.json` (copied byte for byte to `.mcp.json`) (Story 42.8).
    - **The always-on rule's source** is `skills-pack-src/rules/iris-mcp-objectscript-pre-write.md` (Story 41.2): one flat `<name>.md` per rule, without frontmatter. It names no `iris_*` tool, so it declares no preset.
    - **The core knowledge skills** (Story 41.3, wave-7 decisions #7 and #8) are `iris-mcp-objectscript-gotchas`, `iris-mcp-objectscript-error-handling` and `iris-mcp-objectscript-unit-tests`. Like the rule, they name no `iris_*` tool, so they declare no preset.
    - **The platform knowledge skills** (Story 41.4, wave-7 decisions #12 to #14) are `iris-mcp-objectscript-sql`, `iris-mcp-system-classes` and `iris-mcp-interoperability`, which brings the knowledge-skill count to six. They are also tool-free. `iris-mcp-objectscript-sql` is adapted from upstream `objectscript-sql-patterns` at `b6205bb` and carries the pack's first provenance row; its one false explanation, that an object property set to `""` is not `NULL` in SQL, is corrected in the adapted text.
    - **Skill frontmatter.** Every `SKILL.md` in the pack opens with frontmatter on its first line (no byte-order mark, wave-7 decision #10), holding `name` and `description` and, optionally, a `metadata` map whose one allowed key is `iris-tools-preset` (Story 41.5, wave-7 decision #16). `name` equals its directory and is lower-case letters and digits in hyphen-joined groups, at most 64 characters, without `claude` or `anthropic`. `description` is at most 1,024 characters, with no XML tag. `check:provenance` enforces this with its `skill-frontmatter` rule (Story 41.3). A later field, such as a preset declaration, extends that rule.
    - **Shape.** The pack is a standard-layout Claude Code plugin root: `skills/<name>/SKILL.md` for every skill; `rules/claude-code/<name>.md` (the source bytes; no frontmatter, so no `paths:`), `rules/cursor/<name>.mdc` (`---`, `alwaysApply: true`, `---`, a blank line, then the source bytes) and `rules/agents-md/<name>.md` (`<!-- IRIS-MCP-RULE:<name>:BEGIN -->`, the source bytes, `<!-- IRIS-MCP-RULE:<name>:END -->`) for each rule's three forms; and the notice and a generated `README.md` at the root. A skill name defined in both sources fails the build. The pack root is the Claude Code plugin root: `.claude-plugin/plugin.json` (plugin `iris-mcp`, six `userConfig` connection options) and `.mcp.json` (five servers keyed `dev`, `admin`, `data`, `interop`, `ops`, each `npx -y @iris-mcp/<pkg>@1`) (Story 42.8, decisions #101, #104 and #105).
    - **Consumers.** `@iris-mcp/client-config` ships the directory through its npm `files`, with no lifecycle hook. The installer reads it from its own package, and the plugin uses the same directory. A plugin rooted at the repository root is ruled out, because Claude Code always scans a plugin's default `skills/` and would load the workflow skills twice.
  - **Installer routes** *(Story 41.6, wave-7 decisions #23 to #26 and #29)*. `iris-mcp-clients skills install|uninstall --client <id>` installs the pack into one project, at project scope only. Each client maps to one of four routes:
    - `claude-code`: `.claude/skills/` and `.claude/rules/`;
    - `cursor`: `.agents/skills/` and `.cursor/rules/<name>.mdc`;
    - `gemini`: `.agents/skills/` and the marked block in `GEMINI.md`;
    - `agents`: `.agents/skills/` and the marked block in `AGENTS.md`. Every other client takes this route, VS Code / Copilot included: an `applyTo:` instructions file attaches only to files the agent creates or modifies.

    Claude Desktop has no route. The installer never writes `CLAUDE.md` or any client settings file. The notice is written in the directory of each installed file that carries the adaptation header, and a rule form never carries adapted content.
  - **Duplicates.** The installer's Claude Code route installs rules only when it detects the plugin, so skills aren't installed twice. The route detects the plugin from `enabledPlugins["iris-mcp@iris-mcp"]` in the user (`CLAUDE_CONFIG_DIR`-aware), project and local settings files, highest precedence winning, and then installs only the rule (Story 42.8, DW-625, decision #107). `iris-mcp-clients doctor` reports each `iris-*-mcp` entry in Claude Code's user or project scope while the plugin is enabled (Story 42.9, DW-706, decision #114).
  - **Tool names and presets.** Every `iris_*` token in agent content names a real tool. Each skill declares the preset it needs, and `validate:prompts` checks visibility under that preset. A skill that names an `iris_*` tool declares, as `metadata` `iris-tools-preset`, the first of `core`, `developer` and `full` under which every tool it names is visible on the server that owns it (the presets are not nested, so "the smallest" is undefined). A skill or rule that names no tool declares none. The source of a workflow skill's preset and description is the prompt's `skill` field, which `registerPrompt` never sends (pinned over stdio) (Story 41.5, decisions #16 and #17).
  - **No internal references.** Internal rule numbers and repository paths never appear in any agent content, prompts included, and this is checked mechanically. `validate:prompts` checks every prompt, its skill description included, and every agent content file against nine classes. The one exemption is the exact adaptation header as the first body line of a file the provenance table names (Story 41.5, decision #20; DW-623).
  - **Adapted content.** Third-party content or code is either a clean-room reimplementation or adapted under its licence. Adapted material:
    - ships with its notice as `IRIS-MCP-THIRD-PARTY-NOTICES.md` (wave-7 decision #2), at a location no client auto-loads;
    - carries, as its first non-blank line after any frontmatter, the header `Adapted from intersystems-community/iris-agentic-dev (MIT, © 2025 InterSystems Corporation); see IRIS-MCP-THIRD-PARTY-NOTICES.md`;
    - has a provenance row pinned to the source commit (`b6205bb` for iris-agentic-dev).

    The MIT text is byte-exact and the authors are credited. Nothing is derived from `kb/ipm-module-authoring.md` or `iris-objectscript-eval`. All of this is checked mechanically in the default suite.
  - **Names and endorsement.** No package, publisher, plugin, marketplace or registry name or listing presents the suite as InterSystems', or implies endorsement.
  - **Benchmarking.** No benchmarking happens in this repository.

### AD-29 — Distribution and release [ADOPTED] (N7, D1–D7, PRD Installation & Distribution) *(lands in Stories 42.1 to 42.9)*

- **Binds:** every `package.json`, `.changeset/`, `.github/workflows/`, the root `module.xml`, `ipm/`, `preload/`, the VS Code extension, the Claude Code plugin; FR157–FR160
- **Prevents:** packages drifting out of version step, clients crossing a breaking major unasked, a broken `npx` install, and publishing from an unchecked state
- **Rule:**
  - **Versions.**
    - npm is the primary channel. Every `@iris-mcp/*` package shares one version through the Changesets `fixed` group, starting at `1.0.0`, with no prerelease tag.
    - `1.0.0` was versioned in Story 42.6 (`pnpm run version -- --first-release`, the mechanism Story 42.1 built); later releases run `pnpm run version` on their changesets (decision #85).
    - The VS Code extension's version equals the shared version (lockstep, Story 42.7, decision #94): `pnpm run version` stamps it and renames its CHANGELOG's `[Unreleased]` heading; `prepare` refuses a mismatch. Its first store release is `v1.1.0` (decision #95).
    - The Claude Code plugin's version, its marketplace entry's `ref` (`v<version>`, a `git-subdir` source in the repository-root `.claude-plugin/marketplace.json`) and each `server.json` version equal the shared version (lockstep, Story 42.8, decisions #102 and #103); `pnpm run version` regenerates them and `prepare` refuses a mismatch.
    - The install docs give one path per client (the plugin, the extension, the clients CLI); the plugin, the extension, IPM and the MCP Registry are documented from 1.1.0 (Story 42.9, decision #116).
  - **Pins and runtime.**
    - Every `npx` spec the suite writes, spawns or documents carries the pinned major (`@1`), taken from one exported constant, and a test finds any unpinned spec. This covers servers, the client-config CLI and the governance CLI. The constant lives in `@iris-mcp/client-config`. The VS Code extension, which has no runtime dependencies and no bundler, keeps one literal copy that a cross-package test pins equal to it (wave-8 decision #36).
    - Every published package declares `engines.node >=22.17.0` (decision #35), and `@types/node` is pinned to the floor major. The extension declares no `engines.node`; `engines.vscode` governs it.
    - Each server package's `mcpName` is `io.github.jbrandtmse/<bin>`, the name its MCP Registry `server.json` must carry. It is set before `1.0.0`, because the registry checks it against the published version (decision #37).
    - The extension's major is the literal `@1`. A story that moves it to a new major asks the user before the move, and treats a user with no recorded major as on `1` (Story 42.7, decision #97, correcting the earlier assumption that the extension persists the major at first activation).
    - The plugin marketplace entry pins the release tag of the same version as npm.
  - **Native code.** No published package has a required native or compiled dependency. A native module is allowed only as an `optionalDependency` with a graceful skip.
  - **CI.**
    - CI is secret-free and runs on throwaway IRIS containers that refuse a live instance's ports.
    - A new gate is registered in the code-declared check list and in `ci.yml`, enforced by a self-test (from Story 42.3).
    - CI's armed suites run only against a throwaway (`IRIS_THROWAWAY`), and a suite in which any test skipped fails unless its allowlist names the test with a reason (DW-676). *(Story 44.5, wave-9 decision #147.)* A test in an armed file never ends early or asserts only inside an `isError`/`created.` branch: `pnpm check:live-guards`, a gates-job step and a default-suite test, refuses both (the unarmed opt-in skip is its allowlist). The throwaway job enables `%Service_DocDB` after the prepublish suites and before `integration-data`, so the DocDB lifecycle runs armed. The package job runs only after the gate and throwaway jobs pass, so no tarball is built from a red commit; CI, not a `prepack` hook, is the publish-time gate (DW-443, wave-8 decisions #56 to #62). The `ipm` job builds the IPM archive from the embed and installs it offline on both editions, and fetches GitHub's archive of the commit (equal to `git archive`), re-tars it as the registry does and installs it offline on both editions, after `gates` and `throwaway` (Stories 42.4 and 42.8).
  - **Publishing.**
    - It happens only from a tagged, CI-green commit, through an approved protected environment, with npm provenance.
    - Secrets exist only in `release.yml`.
    - The root release script is the only way to publish.
    - Every listing that carries a version is a release step, or is declared version-less.
    - Nothing publishes before Story 42.2's downgrade guard and Epic 43's SDK migration land.
    - **The release workflow** *(Story 42.5, wave-8 decisions #75 to #81)*. `release.yml` runs `ci-gate`, `prepare`, `rehearse` and `publish`. Only `publish` holds the `release` environment, `id-token: write` and secrets, and only on a `v*` tag push; the dry run (a `release-dry-run/**` branch or a dispatch) cannot reach it. `prepare` runs every `prepublishOnly` once, armed on a seeded IRIS for Health throwaway, before anything is packed. Packing and uploading run no lifecycle script: pnpm packs and npm 11 uploads with provenance, in the order client-config, shared, admin, data, dev, interop, ops, all, stopping at the first failure.
    - **npm credentials.** The 1.0.0 publish uses a short-lived granular token, the `release` environment's `NPM_TOKEN` secret; then trusted publishing is bound to `release.yml` and `release` per package, and the token is deleted (decision #75, provisional until the Lead provisions it; the fallback is an interactive 2FA publish by the Lead, recorded as an exception).
    - **Channels.** npm, then the Marketplace, then Open VSX, then IPM, each enabled by its story (42.7, 42.8); `v1.0.0` is npm only (decision #77). IPM publishes through the existing Open Exchange listing `IRIS-MCP-Server-Suite-2`, which points at this repository: the registry reads the root `module.xml` of `main` and serves a re-tar of GitHub's archive of `main`. The release performs no IPM upload; the run reports the owner's Release press on that listing as a `manual step` (decision #122, the owner's ruling, superseding #76).
    - **Channels that are not set up** *(the owner's ruling, decision #121, revising DW-704)*. A channel whose owner setup the release can detect is missing (today: the Open VSX namespace answers 404) is `skipped (not set up: <reason>)` in `rehearse` and `publish` and does not fail the run, so an npm-only release proceeds. A channel that is set up and then fails still fails the run; npm is never skippable; an unreadable answer is not "not set up". Every skipped channel is listed in a "Skipped channels" block at the end of the report and the step summary, with a `::warning::` annotation, and a rerun of the same tag after the setup publishes it. The Marketplace has no such signal (DW-705).
    - **Marketplace and Open VSX** *(Story 42.7, decisions #91 to #93 and #99)*. Publisher and namespace `iris-mcp` on both stores. `vsce publish --oidc` (trusted publishing; Azure DevOps global PATs are retired on 2026-12-01; the fallback is the owner uploading the release run's exact vsix) and `ovsx publish`, with `OVSX_PAT` for the first publish only, then trusted publishing. A read-only store lookup before each upload makes a version already there `already published`, and an unreadable store fails closed. The CLIs are installed in `rehearse` and `publish` with `npm ci --ignore-scripts`. The OIDC variables reach only the three publish CLIs, and `OVSX_PAT` only `ovsx`.
    - **IPM and the MCP Registry** *(Story 42.8, decisions #108 to #111)*. IPM has no push, key or packaging repository (decision #122): a rehearsal reads `ready (manual step …)`, a version the registry lists is `already published`, IPM never blocks or fails a run, and a "Manual steps" block with a `::warning::` keeps the press visible. `verify` reports IPM `pending` until the registry lists the version, then requires the module's own files in the served archive (the root `module.xml` and every file under `ipm/src` and `preload/`: every file an install reads) to equal those of `git archive v<version>` byte for byte, none missing and none extra, with the served `<Version>` the release's; any difference there fails `verify`. The rest of the served archive is not compared: the registry packages `main` HEAD when the owner presses Release, not the tag, so commits that reach `main` after the version commit and leave the module alone must not fail `verify` (Story 42.8 review). No `master` branch may exist in the repository (the registry reads `master/module.xml` through GitHub's rename redirect). A fifth channel, `mcp-registry`, publishes the five server packages' generated `server.json` files (not `@iris-mcp/all`) with `mcp-publisher` (pinned by sha256) after `login github-oidc`, after a read-only lookup per server and once npm serves the version. It runs last; because the registry is in preview, its readiness in `rehearse` is reported but does not block the release, and a failed registry upload fails the run after every other channel, recoverable by a rerun (decision #108).
    - **Tags on `main` only** *(Story 42.6, the owner's ruling, decision #82)*. `ci-gate` refuses a tag run whose commit `main` does not contain (GitHub compare `main...<sha>` `identical` or `behind`; any other status or an unreadable answer refuses), before it waits for CI, so no approval is requested. There is no maintenance-branch allowance. `prepare` runs every root script whose name has a `check` or `validate` word, the same set as CI's root gates (DW-612). Every package ships its `CHANGELOG.md` (DW-665, decision #86). `release.mjs verify --version <v>` is the post-publish check.
    - **A bad release** is fixed forward; a harmful version is `npm deprecate`d, never unpublished. Vulnerabilities are reported through GitHub private vulnerability reporting (`SECURITY.md`, no email address published) (decisions #78 and #79).

### AD-30 — client-config writes only what it owns [ADOPTED] (FR141, AC 41.6.2, Rule #58)

- **Binds:** `packages/client-config` (MCP client entries and the skills and rules installer); the extension's MCP Clients view
- **Prevents:** a tool damaging a user's client configuration or repository files
- **Rule:**
  - **The write protocol.** Every write follows FR141's protocol:
    1. validate;
    2. take a timestamped backup;
    3. edit;
    4. re-parse;
    5. restore automatically on failure;
    6. show a diff preview before confirmation.
  - **Ownership.** Only entries and marked blocks that the tool owns are written, and foreign content is preserved byte for byte, proven on varied fixtures.
  - **Shared files** *(Story 44.2; refuse-only, the owner's option B, wave-9 decisions #139 and #142; supersedes the adopt rule of #133/#136/#137)*. Only the project scopes of Claude Code and VS Code Copilot share a file (the workspace-root `.mcp.json`); no other adapter or scope ever enters this rule, from any directory. In that file each entry has at most one owner, and nothing is adopted: the other client's `apply` (an identical entry included), `disable`, `enable` and `remove` of an existing entry are refused, name the owner and the file, and write nothing. The owner is the client with a manager record for that file, else the one holding a stash of it, else Claude Code for a canonical name (the client that wrote the file before it was shared); VS Code never owns through a record without a file or through none. A client that creates an entry absent from the file, or puts its stash back into an absent entry, then owns it. Every ownership and stash record carries the resolved config path (an additive optional field; state files without it still parse), and a record counts only for the file it names, so a client is never blocked by a record from a different project. Configuring both clients for one project means picking one (owner-accepted). `detect`, `status` and `doctor` show the file under both clients without counting it twice.
  - **Project scope is never the home directory.** A project-scope write (MCP entries, `diff` included, and the skills installer) whose project directory resolves (realpath; case-insensitive on darwin and win32) to the home directory is refused before the write protocol starts, naming the client's project and user paths, with exit 1 and the reason in the JSON envelope; reads are unaffected (Story 42.9, decisions #100 and #115).
  - **The installer's manifest** *(Story 41.6, wave-7 decision #27)*. The installer writes a per-target manifest of the paths and content hashes it installed: `.iris-mcp/skills-pack.json` in the project, deterministic, with each path's hash and the clients that need it.
    - An update removes owned paths that are absent from the new pack. Uninstall deletes a shared path only when no client still needs it.
    - A file whose hash no longer matches is never overwritten without confirmation (`--include-modified`, after a backup).
    - A file byte-identical to the pack is adopted. Any other file at an owned path is a conflict, and a conflict refuses the whole run.
    - Manifest paths are allow-listed to the installer's own locations, so a hand-edited manifest can never direct a delete elsewhere.
    - A symbolic link at or above an owned path, dangling or not, or a file with a second hard link, refuses the run, so nothing is written or deleted outside the project or through a link (wave-7 decision #34).
    - Pack files and block hosts are read and written as bytes, through the same protocol order as the MCP-entry writer.
  - **Re-install and uninstall.** Re-install is idempotent. Uninstall removes only owned content. Third-party entries are never logged.

### AD-31 — Authorization belongs to IRIS [ADOPTED] (core decision "Privilege Enforcement"; PRD Security)

- **Binds:** every tool and REST handler; the `/api/executemcp/v2` web application; IPM `Configure`
- **Prevents:** client-side privilege prediction drifting from IRIS, and privilege escalation through the service
- **Rule:**
  - **Privileges.** Handlers run with the authenticated user's privileges only. The web application has no application roles or `MatchRoles`, and there is no `$ROLES` escalation.
  - **Permission failures.** The servers never pre-check IRIS privileges. A permission failure propagates IRIS's own error text through `SanitizeError`, plus resource guidance where IRIS identifies the resource.
  - **Operator policy is separate.** Governance, visibility and `dataPolicy` are operator policy, never a substitute for IRIS authorization. Bootstrap's detection of privilege tiers, which chooses the fallback instructions, is the only exception.
  - **The trust model** *(owner decision (5), 2026-11-24; stated in the README and `SECURITY.md` by Story 45.5)*. Governance, the presets, the confirmation dialogs, the audit trail and the data policy run in the MCP process and guard the agent, not the IRIS account. Anyone holding the same account can call IRIS directly, and none of them applies. The account's privileges are the boundary: the web application requires `%Development`, which runs ObjectScript, so for such an account the database resources bound the data, and SQL grants bound the SQL tools (AD-25). The read-only preset limits statement types and the suite's write tools, not what a query can call: a SELECT can run a `SqlProc` method with the account's privileges. A way to get past a governance control through the servers' tools is a vulnerability; using the account directly is not. Since Story 45.6 a SELECT through the servers cannot run the two `Setup` procedures that write configuration (`S-45.6-setup-transaction-guard`); the remaining residual is a direct call (for example Atelier `action/query`, outside a transaction) by an account whose privileges allow it.

### AD-32 — The MCP SDK and protocol revisions [ADOPTED] (Lead decision 2026-10-15; MCP specification `2026-07-28`) *(landed in Epic 43, Stories 43.1 to 43.4)*

- **Binds:** `packages/shared/src/server-base.ts`, every `package.json` that lists an MCP SDK, the SDK-client test suites; FR161
- **Prevents:** the first public release shipping on the SDK's maintenance line, and SDK types leaking into handlers
- **Rule:**
  - **Where the SDK is used.** Only inside `@iris-mcp/shared` (AD-2, AD-3). Two source files import it: `server-base.ts` and its wire-compat helpers, `sdk-wire-compat.ts` (Story 43.1). A guard test pins that boundary.
  - **SDK v2.** From Epic 43, the framework runs on the TypeScript SDK v2 packages (`@modelcontextprotocol/server`, `client` and `core`), and `@modelcontextprotocol/sdk` v1 is removed. Epic 43 lands before Epic 42 publishes `1.0.0`.
    - The v2 packages are pinned exactly, starting at 2.3.1 (published 2026-10-05, with SLSA provenance and no install scripts); 2.4.0 since Story 42.6, which bundles fast-uri 3.1.8 (DW-637, decision #87).
    - The framework owns `tools/list`, `tools/call`, `prompts/get` and `resources/read`, installed through the public `setRequestHandler` from framework state, so the 2025-11-25 wire stays byte-identical. The SDK's own registration would change every tool's `$schema`, drop `execution` and reword the error texts (Story 43.1, wave-8 decision #1).
    - Tool-input validation runs inside the audited call path, so a schema-invalid call is audited (DW-579).
  - **Protocol revisions.**
    - On the 2025-11-25 revision, behavior is byte-identical (AD-15).
    - The same process also serves revision `2026-07-28`, through `serveStdio(factory)` with `legacy: 'serve'`, passed explicitly. This was verified by the live probe of 2026-10-15 (`research/mcp-sdk-v2-stdio-probe-2026-10-15.md`), and lands in Story 43.2.
    - On both eras, the logical content of every surface is identical, proven by a cross-era pin. Claude Code negotiates the modern era by default.
      - **What the pin ignores** (Story 43.2, wave-8 decision #7). Exactly six things, each mandated by the `2026-07-28` revision:
        - `resultType`;
        - `ttlMs`/`cacheScope` on the cacheable methods;
        - `_meta["io.modelcontextprotocol/serverInfo"]`;
        - `tools[].execution` (Tasks moved to an extension);
        - `server/discover` in place of `initialize`;
        - the JSON-RPC `id`.

        The SDK adds the first three itself, and they are also pinned by value. Every other field is compared.
      - **The factory** (decision #8). The first factory call returns the server built at construction, and any later call builds a fresh one. Every client mode probed calls it exactly once per process. The only exception is a `server/discover` followed by an `initialize` on one connection, and the rebuilt server still serves the 2025 era byte for byte.
      - **The era log line** (decision #10). Each factory call logs one stderr INFO line naming the negotiated era. No new environment variable is read.
    - Per-request `_meta` never bypasses the AD-3 chokepoint.
  - **v1.** `@modelcontextprotocol/sdk` was removed in Story 43.1. Its 1.29.0 build survives only as the provenance of the frozen goldens, which retire through the sanctioned-change ledger (Conventions, Frozen goldens).
  - **Clients** *(Story 43.4)*.
    - Claude Code 2.1.292 and later negotiates `2026-07-28` by default and probes on the same connection. `MCP_PROTOCOL_NEGOTIATION=legacy` in Claude Code's environment keeps `2025-11-25`.
    - A TypeScript SDK v2 client on `auto` or a pinned revision probes in a short-lived sibling process. So the server starts twice per connect, and the probe process is ended by SIGTERM (DW-641, documented in the client docs).
    - The epic gate is `epic43-capstone-gate.test.ts`.

### AD-33 — IRIS-side REST routes are wire-compatible within a major [ADOPTED] (consequence of D3 and DW-508)

- **Binds:** `src/ExecuteMCPv2/REST/`, `Dispatch` routes, the request and response shapes of the custom REST service
- **Prevents:** newer classes, which the downgrade guard keeps on a shared instance, breaking older `@1` clients that call them
- **Rule:**
  - **Additive only.** Within a major version, custom REST routes are additive-only. An existing route accepts every older request shape, and returns a superset of its older response. A pin proves this for every route a story changes.
  - **Non-additive changes.** A change that isn't additive needs a new major version.

### AD-34 — Confirmation gates ask the human through elicitation when the client can [ADOPTED] (Lead decision 2026-10-15; probe `research/mcp-sdk-v2-stdio-probe-2026-10-15.md`) *(landed in Story 43.3; descriptions in Story 43.4)*

- **Binds:** every confirmation gate:
  - `iris_audit_manage:purge`;
  - `iris_env_promote:execute`;
  - `iris_production_control:clean` with `killAppData`;
  - `iris_message_resend` execute;
  - `iris_doc_edit:regenerateStorage`;
  - any future gate.

  It also binds the shared confirmation helper in `@iris-mcp/shared`.
- **Prevents:** a destructive write proceeding because the agent set `confirm: true` on its own, a decline that loops, and a confirmation that doesn't match the call or the scope it approved
- **Rule:**
  - **One helper.** Gates use one shared helper. Handlers never call the SDK's elicitation API (AD-2, AD-3).
  - **Order.** Every existing check (bounds, dry-run, governance, `confirm: true`) runs first. The human dialog is an additional gate, never a replacement.
  - **Elicitation-capable clients.** When the calling client declares form elicitation, the helper asks the human, through a multi-round-trip request on the modern era or the SDK's shim on the legacy era. Its message names the action, the target and the scope.
    - An accept proceeds.
    - A decline or cancel ends the call with `CONFIRMATION_DECLINED` and changes nothing. It never asks again.
  - **Other clients.** When the client does not declare elicitation, today's `confirm: true` contract applies unchanged.
  - **Binding to the call.** A confirmation is bound to the exact arguments **and the scope** it showed. If either changes between rounds, the helper asks again, showing the new scope, and never proceeds on the old answer. Re-asks are bounded, so a scope that changes on every round ends the call with a refusal instead of looping (Story 44.3). Any `requestState` is integrity-protected and verified.
  - **Hooks.** A client-side hook that auto-answers dialogs is the user's choice, and is documented.
  - **As built** *(Story 43.3, wave-8 decisions #12, #13, #15 and #16)*.
    - **The gated set.** Exactly six: `iris_audit_manage:purge`, `iris_env_promote:execute`, `iris_production_control:clean` with `killAppData: true`, `iris_message_resend:resendFiltered` execute, `iris_message_resend:resend`, and `iris_doc_edit:regenerateStorage`. The last two have no `confirm` parameter, and their fallback is governance only. AD-15's "existing confirmation gates" means this set.
    - **The helper.** It is `ToolContext.confirm` (`confirmation.ts`). It sends one required boolean `confirm` in the form, and only an accept with `confirm: true` proceeds. It reads the client's capabilities by era: the request envelope on the modern era, and the `initialize` declaration on the legacy era, never a request's `_meta`.
    - **Binding.** Through signed, single-use `requestState`: an HMAC codec with a per-process key and a 600 s TTL. The state covers the tool, the resolved profile and a hash of the validated arguments, plus a nonce consumed on the deciding round. *(Story 44.3, DW-670.)* It also covers a digest of the scope binding the dialog showed (state `v: 2`). The deciding round resolves the scope again, and a different digest asks again. Each gate's binding value is recorded in Story 44.3's gate table (`spec-44-3-confirmation-bound-to-the-scope-shown.md`): the promote and `regenerateStorage` bind their full drop lists, `resendFiltered` binds its status, `from`, a caller-supplied `to` and the cap (not the live count), and purge, clean and resend bind their whole scope text. Forged, replayed, expired, changed-argument or changed-scope state asks again. The bound is one re-ask: a scope that changes again ends the call with `CONFIRMATION_SCOPE_CHANGED` (wave-9 decision #138).
    - **Order.** Each handler asks immediately before its first IRIS write, after all its own checks. `resendFiltered` asks only for 1 ≤ match count ≤ cap, from a read-only preflight. `clean` asks only under IRIS's own pass condition.
    - **Descriptions** *(Story 43.4, wave-8 decision #24)*. Each gated tool's description names the dialog in one appended passage.
    - **Hooks, as observed** (Claude Code 2.1.296, decision #20). The `Elicitation` hook fires on both eras. Headless `claude -p` with no hook, or with `--permission-prompts none`, cancels the dialog (`CONFIRMATION_DECLINED`, `response: "cancel"`).
    - **Clients, as observed.** Claude Code declares form elicitation on both eras. MCP Inspector CLI 2.9.0 declares none and gets the fallback.

### AD-35 — Inspecting undocumented formats: bounded, inert, and labelled as inference [ADOPTED] (owner decision 2026-11-29; Epic 46)

- **Binds:** any tool that decodes a format InterSystems does not document (today the `^rOBJ` object code: `iris_routine_objcode`, Stories 46.2 and 46.3), its IRIS route and its TypeScript decoder
- **Prevents:** running or loading what was read, unbounded allocation from lengths in the data, guesses presented as facts, and inferred names passed off as InterSystems terminology
- **Rule:** such a tool
  1. **is inert:** it parses bytes as data and never executes, evaluates, compiles or loads them, on IRIS or in the MCP process;
  2. **is bounded:** every length or offset read from the data is checked against the bytes actually present, and against a fixed ceiling, before it is used;
  3. **fails open to raw bytes:** what it cannot decode it returns as a hex dump with the reason, never as a guess and never as an error that hides the data;
  4. **labels inference:** structural fields say they are inferred, name the IRIS version they were observed on, and never present an inferred name as InterSystems terminology;
  5. **is read-only:** it has no write path to the format's storage.
- **Routes:** `GET /global/dump` (Story 46.1) and `GET /routine/objcode` (Story 46.2) are additive under AD-33; the story probes may rename them before they ship. No existing route changes.

## Consistency Conventions

| Concern | Convention |
| --- | --- |
| Tool names | `iris_<domain>_<verb>`, matching `^[a-z0-9_]{1,64}$` (enforced by `tool-naming.test.ts`). `*_manage` tools take CRUD operations, and `*_control` tools take lifecycle operations, through `action`. |
| Tool descriptions | Lead with what the tool does, when to use it, and what it returns. Then state the default state of any governed write, and the operator controls that affect the call. Never name REST paths. Existing descriptions are grandfathered. |
| Tool annotations | Follow the MCP definitions (AD-4). New tools declare all four hints truthfully, and existing hints change only through AD-15. |
| Tool results | Return `structuredContent` alongside `content` for every tool that returns data. Documented defaults are sent explicitly. A field name keeps one meaning across every tool, so a new meaning takes a new name; a story that calls a field additive proves the name is absent today. `$HOROLOG` becomes ISO 8601 with a `<field>Raw` sibling, and malformed input yields `""`. New interop surfaces share one header-row shape, with UTC ISO 8601 `Z` timestamps in and out, and TypeScript normalizes offsets. An unconfigured area returns `notApplicable`, never an error. |
| Refusals | A refusal is `isError: true` and changes nothing. `structuredContent.code` is a stable UPPER_SNAKE_CASE code from one catalog in `@iris-mcp/shared`, with a uniqueness test; the precedent is `GOVERNANCE_DISABLED`. The code comes with the fields a caller needs to act on it. Inside a successful multi-item read, a per-item outcome is a field. `notApplicable` and verdicts are successes. Existing refusal shapes are grandfathered. |
| Error text | `<what happened>. <what to do about it>.` Strip one leading `ERROR #N:` prefix (English or localized) before re-wrapping. A prefix is a 1–16 character word with no punctuation, control, whitespace or digit character, then ` #<digits>: `, which covers every message language the instance has (`ExecuteMCPv2.Utils:StripErrorPrefix`; Story 41.8, wave-7 decision #45), and propagate the real `%Status` through `SanitizeError`. Redact a submitted secret field-specifically, with a minimum-length gate. Name a global without its caret in sanitized text. A `dataPolicy`-governed tool never echoes a caller value or body content. |
| Logging (TypeScript) | `console.error` only, because stdout carries MCP, with `[ERROR]`, `[WARN]`, `[INFO]` and `[DEBUG]` prefixes. Never log credentials, cookies, full request bodies or message-body content. |
| TypeScript files | `kebab-case.ts`. These are grandfathered as camelCase: `src/prompts/`, `sqlAdvisor.ts`, `sqlAnalyze.ts` and `defaultSettings.ts`; the extension is exempt. Unit tests live in `__tests__/<module>.test.ts`. |
| Live gates | Live-IRIS gates are armed by `IRIS_REQUIRE_LIVE` (`1` or `true`) and by nothing else: a set `IRIS_HOST` does not arm one, because users export it to run the servers (Story 42.2, DW-627, wave-8 decision #51). Armed, a gate's target is the five `IRIS_*` variables, all required, never a default; unarmed, it makes no request. Targets resolve through `@iris-mcp/shared/test-helpers/live-target`, and a scan refuses inline defaults. The throwaway gate arms on `IRIS_THROWAWAY` and is off the rosters. Live gates are listed in the owning package's `scripts/prepublish-gate.mjs` `gateTestFiles`. A package without a roster creates one, wired to `prepublishOnly`. Cross-package gates go in `iris-mcp-all`. An epic's capstone runs in the default suite. CI runs every package's `prepublishOnly`, armed, plus every integration suite, the five process gates and the launcher's live files, against a seeded IRIS for Health throwaway (Story 42.3). |
| REST routes | `/<domain>/<resource>[/<verb>]`: GET for reads, POST for writes, and POST for a read that needs a request body. |
| Local file output | A tool that writes a caller-supplied local path reuses `iris_doc_export`'s path-traversal guard. |
| ObjectScript naming | The `ExecuteMCPv2.` package. A `p` prefix for parameters and a `t` prefix for locals; PascalCase properties. No `_` or `%` in user-defined names. `$$$` macros. A method with no value returns `%Status`. |
| ObjectScript pitfalls | Never wrap a method call in `$Get()`. No argumented `Quit` inside Try/Catch. `%DynamicObject` properties that contain `_` are quoted. Storage sections are never hand-edited. |
| IRIS system classes | Read a class's source before wrapping it, because a `:List` row is narrower than its properties. `Config.*` is configuration, `SYS.*` is live state, and `Security.*` is authorization, run in `%SYS`. Check `[Deprecated]` before using a property. Instance-wide counters come from `SYS.Stats.*`, not `$ZU`. The `%All` short-circuit matches with an exact `$Piece`. |
| IRIS-side unit tests | `%UnitTest.TestCase` with `$$$Assert*` macros, under the `^UnitTestRoot` guard, with `/noload/nodelete`. Compare the reported `total` with the expected number of `Test*` methods. |
| Configuration variables | `IRIS_` prefix. A malformed value fails fast at startup and names the variable; an unknown tool name only warns (AD-7). Each new variable is documented with its default. |
| Probes and references | Verify a claim about an IRIS API, or about reusing internal code, live or in source before building on it. Disposable probe classes live under `ExecuteMCPv2.Temp.*` and are deleted before commit. `sources/`, `irislib/` and `irissys/` are read-only. A story that depends on an IRIS API records the earliest IRIS version it verified that API on. |
| Pack names | Hand-authored pack content carries the suite prefix: `iris-mcp-<name>` for rules and knowledge skills, and `IRIS-MCP-THIRD-PARTY-NOTICES.md` for the notice, so an installed copy never collides with a user's own file or another kit's skill. Generated workflow skills keep their prompt names (AD-15). (Story 41.3) |
| Marked blocks | A block the suite owns inside a user file (an `AGENTS.md` section) sits between `<!-- IRIS-MCP-RULE:<name>:BEGIN -->` and `<!-- IRIS-MCP-RULE:<name>:END -->`, matched as exact whole lines. The block between them is owned and replaced whole; everything outside it is preserved byte for byte (AD-30; Story 41.2). A UTF-8 BOM at byte 0 is not part of line 1 and stays at byte 0. Own markers that are not exactly one BEGIN line followed by one END line are reported with their line numbers, never guessed at, and nothing is written. A last line without a line ending gets one, in the file's own style, before a block is appended, and uninstall removes it again (Story 41.6, wave-7 decision #30; DW-616). The hosts are `AGENTS.md` and `GEMINI.md`. |
| Live testing on a shared instance | Never stop or restart the shared development IRIS, and simulate outages with a closed local port. Writes go only to disposable `ExecuteMCPv2.Temp.*` artifacts, or to namespaces the story creates, and are removed afterwards. The one system-level write allowed is `^%SYS("Ensemble","InstalledNamespace",<disposable namespace>)` for a disposable `EXECMCPTMP*` namespace that must run a production. It is set and killed by a fixture method that refuses any other name, and it is part of the leftovers check; `EnableNamespace` is never called (Story 40.3, decision #59). Fixtures are synthetic: no real configuration names and no PHI. A story never reads another project's namespace or messages. A check that deploys the `ExecuteMCPv2` package cannot be isolated in a namespace of the shared instance, because the `%ALL` package mapping wins; it runs in a throwaway container. Throwaway containers run in CI (Story 42.3). On the development machine one runs only with the Lead's explicit authorization, as given on 2026-10-22 for testing (wave-8 decisions #49, #55 and #64): the lead, and a stage the lead names, start one only through `scripts/throwaway-iris.mjs`, which creates, labels and removes only its own container and never touches another container or the shared instance. The lead checks that none is left afterwards, and removes the images the session pulled to probe. |
| Turbo test tasks | Turbo `test` tasks are never cached (`cache: false`), because the suites read repository files that no input list fully names. A test that needs another package's build gets a `pkg#task` `dependsOn` edge, never a package dependency, so AD-2 holds (Story 41.7, wave-7 decision #40; DW-611). |
| Frozen goldens | A frozen golden is never edited or recaptured. A sanctioned change to bytes it holds is one entry in `fixtures/sdk-golden-sanctioned-changes.json`: the golden, the row, a JSON pointer, the exact frozen value, the exact new value, and the sanction id its CHANGELOG entry names. The tests apply the entries and compare every other byte unchanged. An entry may come from any story after the capture. A description change appends, unless its sanction is a recorded correction, which replaces the text. A handler entry can address the server's `audit` array (Story 43.4, wave-8 decision #23, DW-639; Story 42.10, decision #40), or insert into its `startup` requests (Story 44.4, wave-9 decision #146). A new tool may be inserted into a session's tools-list row, one entry per tool with the sanction id of the story that adds it; nothing else in the row moves. The same story may also `replace` the rows that enumerate every governed key (the `iris_server_profiles` governance and resource rows), under its own sanction id, when old and new differ only by the new key and the counts derived from it (Epic 46, Project Lead decision 2026-11-29, DW-797: `S-46.1-hexdump-tool` + `S-46.1-hexdump-governance` for `iris_global_hexdump`; `iris_routine_objcode` follows the same pattern). |
| Fixtures captured from IRIS | A committed test fixture never holds InterSystems code: no system-routine object code (`^rOBJ` of `%*`, `Ens*`, `HS.*` or other InterSystems routines and classes) and no IRIS system source (that is why `irislib/` and `irissys/` are gitignored). Object-code fixtures are captured on a throwaway from classes and routines this repository authors. Behaviour on system routines is proven live only: an armed gate reads them on a throwaway and asserts on decoded fields, never on stored bytes. A header-level snippet (tens of bytes) quoted in planning docs is fine. (Owner decision 2026-11-30, Story 46.2, DW-799; the repository is public.) |
| Performance budgets | The PRD targets are: reads under 2 s, compile and deploy under 10 s, bootstrap under 60 s, and `tools/list` under 500 ms. A story that adds bootstrapped classes or a heavy read checks the relevant budget. |

## Stack

Versions are the tested lockfile versions as of 2026-10-14. The code owns them after that.

| Name | Version |
| --- | --- |
| Node.js (runtime floor) | 22.17.0 (`engines.node >=22.17.0` in every published package, fixed by Story 42.1, wave-8 decision #35: 22.17.0 is where `fs.globSync`, used by `iris_doc_load`, is stable; CI legs 22.x, 24.x and 26.x, the 22 leg at 22.17.0). The VS Code extension declares no `engines.node`; `engines.vscode` governs it. The release's `rehearse` and `publish` jobs run 26.0.0, whose bundled npm 11.12.1 meets trusted publishing's 11.5.1 (Story 42.5) |
| IRIS CI images | `intersystems/iris-community:2026.2` and `:2026.1` (the bootstrap guard, `USER`; Community license keys expire, so the oldest leg uses the oldest tag whose key is still valid for months ahead: 2024.3 to 2025.2 had expired by 2026-10-22; 2025.3 passed the guard in CI run 39749804619 on 2026-10-22, but its key expires 2026-11-13, so Story 42.4 moved the leg to 2026.1, valid to 2027-03-27; every CI image is moved forward before its key expires, DW-686, wave-8 decisions #65 and #66), and `intersystems/irishealth-community:2026.2` (the armed rosters, integration suites, process gates and launcher live files, `HSCUSTOM`), each pinned by its manifest-list digest (Story 42.3, wave-8 decisions #56 and #60). The README states the tested range 2026.1 to 2026.2 (Story 42.9) |
| TypeScript | 5.9.3 |
| @modelcontextprotocol/sdk (v1) | Removed in Story 43.1; 1.29.0 is only the provenance of the frozen goldens |
| Zstandard decompression (`iris_routine_objcode`, Story 46.2) | Node's built-in `node:zlib` `zstdDecompressSync`, marked "Stability: 1 - Experimental" on every supported Node line (22.17.0 to 26.x; present without a flag or warning, byte-exact on `^rOBJ` frames in the 46.2 probes). Project Lead decision 2026-11-29 (46.2 plan halt): no third-party decoder dependency. IRIS's `$System.Util.Decompress` refuses a bare frame, and raising the floor makes nothing stable. Safeguards: every output length is checked against the header and bounded by `maxOutputLength` (AD-35), CI runs 22.x, 24.x and 26.x, and a failed or changed decompression fails open to raw bytes with the reason. Revisit if a Node release changes or removes the API |
| @modelcontextprotocol/server (runtime, `@iris-mcp/shared` only) and client (tests: shared, dev, `iris-mcp-all`) | 2.4.0, pinned exactly (Story 42.6: bundles fast-uri 3.1.8, closing DW-637; the wire is byte-identical to 2.3.1 on every frozen golden). 2.3.1 was pinned in Story 43.1. `core` is not a direct dependency |
| MCP specification | 2025-11-25 and 2026-07-28, both served over stdio by one process (Story 43.2), with form elicitation for the confirmation gates on both (Story 43.3) |
| zod | 4.3.6 |
| pnpm | 9.15.0; the release packs with it and npm uploads, so no pnpm upgrade is needed (Story 42.5) |
| Turborepo | 2.9.4 |
| Vitest | 2.1.9 (an end-of-life major, used in dev only) |
| @vscode/vsce / ovsx (launcher dev, release only) | 4.1.1 / 1.4.0, pinned exactly (Story 42.7, decision #99) |
| mcp-publisher (release only) | the newest release at least 14 days old when Story 42.8 pinned it, linux_amd64, sha256-pinned (decision #110) |
| Claude Code (plugin format verified) | 2.1.330 (Story 42.8) |
| @changesets/cli | 2.30.0, versioning only: `changeset publish` is not used, so its OIDC fix does not apply (Story 42.5) |
| jsonc-parser | 3.3.1 |
| yaml | 2.9.0 |
| smol-toml | 1.7.1 |
| @napi-rs/keyring (optional dependency) | 1.3.0 |
| InterSystems IRIS (support claim) | 2023.1, best effort below the oldest CI-tested image (Lead decision 2026-10-15). InterSystems' own minimum is 2024.1 |
| VS Code engine (launcher extension) | ^1.101.0 |

## Structural Seed

```mermaid
graph TB
  subgraph dev["Developer machine"]
    c["MCP client: Claude Code, Cursor, VS Code, ..."] -->|stdio, one process per server| p["iris-*-mcp processes, launched by npx @iris-mcp/pkg@1"]
  end
  p -->|HTTP or HTTPS, web port, one session per profile| i1["IRIS instance A: Atelier + /api/executemcp/v2"]
  p -->|HTTP or HTTPS| i2["IRIS instance B, an optional profile"]
  subgraph gh["GitHub Actions"]
    ci["ci.yml: gates, Node matrix, throwaway IRIS, package proofs; no secrets"] --> rel["release.yml: tag, CI green, approval, then publish"]
  end
  rel --> npm["npm registry @iris-mcp/*"]
  rel --> stores["VS Code Marketplace and Open VSX"]
  rel --> ipm["IPM registry and Open Exchange"]
  rel --> reg["MCP Registry"]
  rel --> mkt["Claude Code plugin marketplace, pinned to the release tag"]
  npm --> p
```

**Environments.** There is no hosted service. The servers run as local stdio processes that the user's MCP client starts, and they reach IRIS over the network. CI and release run only on GitHub Actions, against throwaway containers. The IRIS-side service is installed by bootstrap or through IPM.

```text
packages/
  shared/               # framework, gateway, governance, visibility, audit, bootstrap (+ generated embed), MCP SDK use
  iris-<domain>-mcp/    # dev | admin | interop | ops | data: src/tools, src/prompts, src/tools/presets.ts, scripts/prepublish-gate.mjs
  iris-mcp-all/         # meta-package, cross-package checks, prepublish gate
  client-config/        # client registry and installer (not a server runtime dependency)
  client-config/skills-pack/  # the assembled skills pack (generated, DO-NOT-EDIT; gen:pack)
extensions/iris-mcp-launcher/   # VS Code extension; spawns servers through npx
src/ExecuteMCPv2/       # REST service and libraries (bootstrapped); Tests/ and QAFixtures/ (not bootstrapped)
skills/                 # generated workflow skills (DO-NOT-EDIT)
skills-pack-src/        # hand-authored pack sources: knowledge skills, the always-on rule, the notice
scripts/                # generators and checks (gen-bootstrap, gen-skills, governance check, epics sync)
ipm/                    # IPM module manifest (generated from Story 42.4)
```

## Capability → Architecture Map

| Capability / Area | Lives in | Governed by |
| --- | --- | --- |
| Tool calls on every server | `packages/shared/src/server-base.ts` | AD-3, AD-4, AD-6, AD-7, AD-19, AD-32 |
| Multi-instance profiles | `packages/shared/src/profiles.ts` | AD-8, AD-9, AD-18 |
| Custom REST endpoints | `src/ExecuteMCPv2/REST/` | AD-11, AD-12, AD-13, AD-14, AD-31, AD-33 |
| Agent code editing (Epic 38) | `iris-dev-mcp` `doc.ts` and the new edit tool; the line utility in `@iris-mcp/shared` | AD-24, AD-4, AD-6, AD-15 |
| SQL write safety (Epic 38) | `iris-dev-mcp` `sql.ts`; any custom endpoint the probe requires | AD-25, AD-4, AD-9, AD-12 |
| Transport rejection (Epic 38) | `packages/shared/src/transport.ts` | AD-23, AD-8 |
| Message forensics and PHI (Epic 39) | `iris-interop-mcp` tools; the shared search helper; the redaction engine and classifier | AD-26, AD-17, AD-19, AD-20, AD-12 |
| Coverage and TestProduction (Epic 40) | `iris-dev-mcp` test tools; a coverage endpoint and its IRIS-side job | AD-27, AD-16, AD-4, AD-14 |
| Skills and rules pack (Epic 41) | `skills-pack-src/`, `skills/`, `packages/client-config/skills-pack/`, the `client-config` installer | AD-28, AD-30, AD-2 |
| SDK v2 migration (Epic 43) | `packages/shared/src/server-base.ts` and the SDK-client tests | AD-32, AD-15, AD-3 |
| Human confirmation (Epic 43) | the confirmation helper in `@iris-mcp/shared`; the gated tools | AD-34, AD-17, AD-4 |
| Published install (Epic 42) | manifests, `.github/workflows/`, `ipm/`, the root `module.xml`, `preload/`, the extension, the plugin | AD-29, AD-14, AD-28, AD-33 |
| Security boundaries (Epic 45) | `REST/Sql.cls`; `bootstrap.ts`, `config.ts`, `profiles.ts` and the gateway; `Setup.cls`; `governance.ts` and `data-policy.ts`; the README trust-model section and `SECURITY.md` | AD-25, AD-14, AD-9, AD-8, AD-6, AD-26, AD-31, AD-19, AD-15 |

## Deferred

- **Streamable HTTP transport.** It waits for a confirmed remote-access use case and an authentication, bind-address and session design (AD-23). Ledger: DW-538 (`decision-pending`, `note=human=`).
- **Features of the 2026-07-28 revision beyond the stateless core and confirmation:** these wait for a client that needs them (AD-32).
  - **The Tasks extension.** Our long-running runs already work on every client through AD-16, the SDK supports the extension only partially, and Claude Code doesn't document it.
  - **MCP Apps** and **`subscriptions/listen`**.
  - **Multi-round-trip requests beyond confirmation:** sampling, roots and URL-mode elicitation.
- **An operator setting that requires a human for confirmation gates** (AD-34). It would refuse clients that can't elicit. It waits for a request from an operator.
- **WebSocket terminal and debug tools** (FR106–FR107; gaps G18 and G19). P2: they need a stateful session design.
- **Progress notifications** through the SDK `extra` argument. No handler sends progress until a target client honors it (L1). The cancellation signal has been forwarded since Story 43.3 (DW-642).
- **Toggling visibility at runtime.** Configuration is static at startup (I1).
- **An explicit opt-in for the Server Manager workspace candidate.** It is breaking, so it is reserved for a future major release, with real-user evidence (J1).
- **An audit query tool** (`iris_audit_sessions`). It is a framework tool with tool-count implications (H3).
- **Write defaults inferred from the environment, and emission to `%SYS.Audit`** (G49, G51). P2.
- **An opt-in fail-fast switch for an unreachable `default` profile** (M1). It waits for a named trigger.
- **Output schemas on the wire** (G53). The PRD's `outputSchema` claim yields to this spine.
- **Server-side source-control integration** (G4). It waits for an Atelier PUT hook probe.
- **OAuth2 for the MCP servers themselves.** No hosted deployment needs it.
- **Release operations.** These are decided in the stories named:
  - the version policies are settled: the extension's and the plugin's are lockstep (Stories 42.7 and 42.8, decisions #94 and #103), and IPM's module version equals the npm version (AD-14);
  - a compile-on-save hook in the plugin is a candidate (AC 42.8.3, decision #106); it ships opt-in only with the Lead's approval;
  - the bad-release policy, `SECURITY.md` and the first-publish route were decided in Story 42.5 (AD-29). The first publish (`1.0.0`, Story 42.6) uses the token route; trusted publishing is configured before the next release, and the token is revoked after the publish (decision #89).
- **Development toolchain staleness** (Vitest 2, TypeScript 5.9, Turborepo, pnpm 9). Revisit at the Epic 42 gate. Story 42.5 recorded the release path's pins; no upgrade was needed.
- **Declined on 2026-10-14:** G8, G17, G41, G45 and G47. The reasons are in the research gap register, and reopening one needs a Project Lead decision.
