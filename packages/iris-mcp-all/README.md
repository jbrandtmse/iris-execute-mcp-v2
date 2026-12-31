# @iris-mcp/all

**Meta-package that pulls in all five IRIS MCP server packages as dependencies.** It launches nothing and links no command.

Part of the [IRIS MCP Server Suite](../../README.md).

---

## What Is This?

`@iris-mcp/all` is a convenience meta-package. It contains no source code of its own and has no `bin`: it simply declares all five IRIS MCP servers as dependencies, so one project install fetches all five. It is not a server and cannot be started, and an MCP client never needs it: a client entry runs one server through `npx -y @iris-mcp/<server>@1`, which downloads the server on first use.

---

## Installation

```bash
# in a project: puts the seven commands of the dependencies in node_modules/.bin
npm install @iris-mcp/all
```

An npm project install links the seven commands of its dependencies into `node_modules/.bin`: `iris-dev-mcp`, `iris-admin-mcp`, `iris-interop-mcp`, `iris-ops-mcp`, `iris-data-mcp`, and the `iris-mcp-credentials` and `iris-mcp-governance` commands of `@iris-mcp/shared` (pnpm links only the commands of a project's direct dependencies, so there it links none). A **global** install (`npm install -g @iris-mcp/all`) links no command at all, because this package has no `bin`; the dependencies land in a nested `node_modules` that is not on your `PATH`. To use the servers from an MCP client, point each client entry at `npx -y @iris-mcp/<server>@1` as shown under [MCP Client Configuration](#mcp-client-configuration).

The five servers it depends on:

| Package | Domain | Tools | Description |
|---------|--------|------:|-------------|
| [@iris-mcp/dev](../iris-dev-mcp/README.md) | Development | 34 | ObjectScript document CRUD, guarded surgical line edits of existing documents, compilation, SQL, globals (with a hex dump of a node's value, `iris_global_hexdump`), code execution, unit tests, package browsing, bulk export, macro-expanded routine lookup, a read-only inspector of stored object code with a class's method table, strings and method blocks (`iris_routine_objcode`), SQL query analysis and performance advisories, lines-of-code metrics, cross-profile environment diff & promotion, long-running test-run re-attach/read/cancel, line coverage of a test run (disabled by default) |
| [@iris-mcp/admin](../iris-admin-mcp/README.md) | Administration | 26 | Namespace, database, user, role, resource (incl. SQL privileges), web-app, SSL/TLS, OAuth2, service, LDAP, X.509, and audit management |
| [@iris-mcp/interop](../iris-interop-mcp/README.md) | Interoperability | 24 | Ensemble/Health Connect production lifecycle, production item management, system default settings, credentials, lookups, rules, transforms, message-trace Mermaid diagrams, message header, body content and Search Table search (`iris_message_search`, read-only; the body and searchTable actions are refused under the `block` data policy), message body reading (`iris_message_body`, a read under the data policy), message resend/replay |
| [@iris-mcp/ops](../iris-ops-mcp/README.md) | Operations & Monitoring | 21 | Composite health check (`iris_health_check`), system metrics, jobs, locks, journals, mirrors, audit, database integrity, licensing, ECP, tasks, alert management, process control, database maintenance operations, backups |
| [@iris-mcp/data](../iris-data-mcp/README.md) | Data & Analytics | 7 | DocDB document database, DeepSee analytics (MDX/cubes), REST API management |

> **112 tools** across 5 servers. Each server additionally provides the framework tool `iris_server_profiles` (so each advertises one more than its package total).

### Discover profiles & policy first

Every server provides a framework tool, **`iris_server_profiles`** — call it **first** to discover the configured server-profile roster (non-secret connection metadata; the `password` is never included) and the effective governance policy (which actions are enabled/disabled), so a client can pick the right `server` profile and avoid disabled actions without reading config files. It is a **read tool, enabled by default**, reports in-memory config, and does not connect to IRIS. The same guidance is surfaced via the MCP server `instructions` field at connect time. Details: [Discovering profiles and policy](../../README.md#discovering-profiles-and-policy-call-this-first).

### Tool Visibility (`IRIS_TOOLS_PRESET`)

Every server in this suite supports `IRIS_TOOLS_PRESET`/`IRIS_TOOLS_DISABLE`/`IRIS_TOOLS_ENABLE` to trim what it advertises on `tools/list` — orthogonal to governance (visibility = does the agent know a tool exists; governance = is an already-visible call allowed). `core` is the small-model everyday subset (about 13 runtime tools per server, a guideline: `@iris-mcp/dev` has 14); `developer` hides security & enterprise administration. Default (`full`, unset) is today's behavior for every server, byte-for-byte.

| Server | full (runtime) | core (runtime) | developer (runtime) |
|---|:---:|:---:|:---:|
| `@iris-mcp/dev` | 35 | 15 | 35 |
| `@iris-mcp/admin` | 27 | 13 | 11 |
| `@iris-mcp/interop` | 25 | 12 | 25 |
| `@iris-mcp/ops` | 22 | 10 | 10 |
| `@iris-mcp/data` | 8 | 8 | 8 |

Full model, per-server per-tool rosters, and the measured `tools/list` payload-size win: [Tool Visibility Presets](../../README.md#tool-visibility-presets) in the suite README.

### Audit Logging (`IRIS_AUDIT_LOG`)

Every server in this suite supports the opt-in, secrets-free tool-call audit log: set `IRIS_AUDIT_LOG=/path/to/audit.jsonl` (plus optional `IRIS_AUDIT_LOG_MAX_MB` / `IRIS_AUDIT_LOG_PARAMS`) to record **every MCP tool call — success, error, or governance denial — as JSONL, across all five servers**. Off by default (unset ⇒ a mechanical no-op); it is server-side configuration an AI client cannot switch off, and is distinct from IRIS's own `iris_audit_*` security-audit tools. Full details: [Compliance & Auditability](../../README.md#compliance--auditability) in the suite README.

### Server Manager connections (`IRIS_SERVER_MANAGER`)

Every server in this suite supports `IRIS_SERVER_MANAGER=auto`, which imports IRIS connection definitions straight from the InterSystems Server Manager VS Code extension's `intersystems.servers` settings — one curated roster instead of re-typing host/port/username into every MCP client's config. `IRIS_SERVER_MANAGER` is **framework configuration, not a tool**. Omit (or set `"off"`, the default) for today's behavior: no settings file is ever read. A password-less imported definition is completed via an OS-keychain / `IRIS_CREDENTIAL_HELPER` credential chain (see the [`iris-mcp-credentials` CLI](../../README.md#iris-mcp-credentials-cli) — Server Manager passwords themselves are never readable outside VS Code, by design); `iris_server_profiles` reports where each profile's connection fields came from via `source` (`"env"`/`"server-manager"`) and `sourceFile`. The companion variables are all optional, each with its own default: `IRIS_SM_SERVERS` (unset — import all), `IRIS_SM_SETTINGS_PATHS` (unset — normal discovery), `IRIS_SM_WORKSPACE` (unset — the process CWD) and `IRIS_CREDENTIAL_HELPER` (unset). Full model, discovery precedence, and the SecretStorage boundary explained plainly: [Server Manager connections](../../README.md#server-manager-connections-optional) in the suite README.

---

## Configuration

All servers share the same environment variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `IRIS_HOST` | `localhost` | IRIS hostname or IP |
| `IRIS_PORT` | `52773` | IRIS web server port |
| `IRIS_USERNAME` | *(required)* | IRIS username. There is no default: a server that starts without it fails, naming the variable. |
| `IRIS_PASSWORD` | *(required)* | IRIS password |
| `IRIS_NAMESPACE` | `USER` | Default IRIS namespace |
| `IRIS_HTTPS` | `false` | Use HTTPS instead of HTTP |
| `IRIS_ACCEPT_LANGUAGE` | `en-US,en;q=0.9` | **Optional.** `Accept-Language` header sent on every request, pinning `%Status` error text to a predictable language instead of whatever locale an unspecified header resolves to. IRIS also chooses the message language per request, by matching this header against the languages the instance has, so a localized prefix can still appear when the header names one — existing prefix-stripping is unaffected. Details: [suite README](../../README.md#2-set-environment-variables). |

### Multiple servers & the `server` parameter

Optionally, set `IRIS_PROFILES` (a JSON map of named IRIS instances) and `IRIS_GOVERNANCE` (a JSON tool-action policy) to target several instances from one server and restrict which actions are allowed. Every tool across all five servers accepts an optional `server` parameter (a profile name from `IRIS_PROFILES`) that selects which instance the call targets; omit it to use the `default` profile. It composes with the existing per-call `namespace` override. Both variables are **optional and additive** — omit them and the servers behave exactly as single-instance, fully-enabled installs. Full model, escaping, and worked examples: [Multiple Servers & Governance](../../README.md#multiple-servers--governance).

Optionally, set `IRIS_GOVERNANCE_FILE` to the path of a JSON file of the same shape as `IRIS_GOVERNANCE` to load policy from a file shared across several MCP clients instead of inline JSON. **Optional and additive** — unset (the default) means inert: no file is ever read and behavior is byte-for-byte unchanged. An `IRIS_GOVERNANCE` env value always wins over the file. Details: [Governance file](../../README.md#governance-file-iris_governance_file).

---

## MCP Client Configuration

Each MCP server runs as a separate process, started by your MCP client with `npx -y @iris-mcp/<server>@1`. Installing `@iris-mcp/all` is not a prerequisite. Add one entry per server you need.

### Claude Code (`.mcp.json`)

Create a `.mcp.json` file in your project root with all five servers:

```json
{
  "mcpServers": {
    "iris-dev-mcp": {
      "command": "npx",
      "args": ["-y", "@iris-mcp/dev@1"],
      "env": {
        "IRIS_HOST": "localhost",
        "IRIS_PORT": "52773",
        "IRIS_USERNAME": "_SYSTEM",
        "IRIS_PASSWORD": "SYS",
        "IRIS_NAMESPACE": "USER"
      }
    },
    "iris-admin-mcp": {
      "command": "npx",
      "args": ["-y", "@iris-mcp/admin@1"],
      "env": {
        "IRIS_HOST": "localhost",
        "IRIS_PORT": "52773",
        "IRIS_USERNAME": "_SYSTEM",
        "IRIS_PASSWORD": "SYS",
        "IRIS_NAMESPACE": "USER"
      }
    },
    "iris-interop-mcp": {
      "command": "npx",
      "args": ["-y", "@iris-mcp/interop@1"],
      "env": {
        "IRIS_HOST": "localhost",
        "IRIS_PORT": "52773",
        "IRIS_USERNAME": "_SYSTEM",
        "IRIS_PASSWORD": "SYS",
        "IRIS_NAMESPACE": "USER"
      }
    },
    "iris-ops-mcp": {
      "command": "npx",
      "args": ["-y", "@iris-mcp/ops@1"],
      "env": {
        "IRIS_HOST": "localhost",
        "IRIS_PORT": "52773",
        "IRIS_USERNAME": "_SYSTEM",
        "IRIS_PASSWORD": "SYS",
        "IRIS_NAMESPACE": "USER"
      }
    },
    "iris-data-mcp": {
      "command": "npx",
      "args": ["-y", "@iris-mcp/data@1"],
      "env": {
        "IRIS_HOST": "localhost",
        "IRIS_PORT": "52773",
        "IRIS_USERNAME": "_SYSTEM",
        "IRIS_PASSWORD": "SYS",
        "IRIS_NAMESPACE": "USER"
      }
    }
  }
}
```

### Claude Desktop (`claude_desktop_config.json`)

Add all five servers to your Claude Desktop configuration using the same structure shown above.

> **Note:** Replace `"SYS"` with your actual IRIS password. Avoid committing real credentials to version control.

---

## Do I Need All Five?

If you only need a subset, add an entry for each server you need:

| Your Role | Recommended Server(s) |
|-----------|----------------------|
| **ObjectScript developer** | `@iris-mcp/dev` |
| **System administrator** | `@iris-mcp/admin` |
| **Integration engineer** | `@iris-mcp/interop` |
| **Operations / SRE** | `@iris-mcp/ops` |
| **Data / BI analyst** | `@iris-mcp/data` |
| **Full-stack / getting started** | `@iris-mcp/dev` + `@iris-mcp/admin`, or all five servers (one client entry each) |

---

## Links

- [IRIS MCP Server Suite (root README)](../../README.md)
- [@iris-mcp/dev](../iris-dev-mcp/README.md)
- [@iris-mcp/admin](../iris-admin-mcp/README.md)
- [@iris-mcp/interop](../iris-interop-mcp/README.md)
- [@iris-mcp/ops](../iris-ops-mcp/README.md)
- [@iris-mcp/data](../iris-data-mcp/README.md)
