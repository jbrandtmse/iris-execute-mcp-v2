# Epic 46 Context: Value and Object-Code Inspection

<!-- Generated from planning artifacts. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Let an agent look at raw bytes on IRIS without permission to run code. `ZDUMP` does not exist on IRIS, `ZZDUMP` is only a hex dumper, and nothing in IRIS disassembles object code, so the function is built as two read-only `@iris-mcp/dev` tools. `iris_global_hexdump` returns a global node's value as a hex dump in ZZDUMP's layout. `iris_routine_objcode` decodes a routine's or class's compiled object code from `^rOBJ`: its header, segments, decompressed payload and, for classes, the inferred method table, name pool and method blocks. Neither tool is a disassembler or a decompiler. Stored code is an undocumented, reverse-engineered format, so the tools must be bounded, must never execute what they read, and must label every structural claim as inference.

## Stories

- Story 46.1: Hex Dump of a Global Node
- Story 46.2: Object-Code Inspector: Header, Segments and Payload
- Story 46.3: Object-Code Inspector: Method Table, Name Pool and Method Blocks

## Requirements & Constraints

- **Hex dump:** ZZDUMP layout. 16 characters per line with 2 hex digits each, or 8 per line with 4 digits when the value is wide (`$ZISWIDE`). A 4-digit hex offset, control characters shown as `.`, and the text column at a fixed position. Inputs: `global`, `subscripts` (reuse `iris_global_get`'s grammar and validation, do not copy it), `namespace`, `offset` (default 0) and `maxLength` (documented default and ceiling). Response: `dump`, `defined` (`$Data`), `length`, `wide`, `offset`, `returned`, `truncated`. An undefined node is a normal response with `defined: 0`. Truncation is never silent.
- **Inspector:** input is one routine name or class name, plus `namespace` and `maxBytes` (documented default and ceiling). For a class it resolves the `.0` descriptor and every code routine found. For each routine it returns the decoded header (content value, compile time as ISO 8601 with a `Raw` sibling, uncompressed and compressed length of each segment), the stored and decompressed sizes, and the payload as a hex dump in the 46.1 layout. Fields of unknown meaning are returned as raw hex and named `unknown`. A routine that does not exist, and a class that has source but no object code, each return a clear not-found response.
- **Inspector structure (46.3):** the method table (name, offset, argument count read at that offset; an offset that does not land on the block start is marked unverified, not dropped), one list of length-prefixed strings (it does not claim to tell literals from names), and per-method block dumps. An optional `method` input limits the output to one method. The response states the IRIS version it read.
- **Out of scope:** a disassembler with InterSystems mnemonics, a decompiler, dumping locals or process-private globals, any write to `^rOBJ`, and listing or scanning routines.
- **Data policy:** the hex dump joins `DATA_POLICY_BLOCK_KEYS` beside `iris_global_get`. Move the as-of date and name the tool in the startup warning and the data-policy README table. The inspector stays off that list, because it reads code, not data.
- **Governance and visibility:** both tools are `mutates: "read"` with `readOnlyHint: true`, so both are enabled by default. Neither joins the frozen `GOVERNANCE_BASELINE` (check it with `:check` only). Both are `developer` include and `core` exclude, so dev `core` stays at 15 runtime tools. Neither is in `TOOL_PAIRS`. Dev package tools go 32 → 34.
- **Back-compat:** with neither tool called, every existing request and response is byte-identical. The tools-list snapshot changes only by the two new entries. The four existing `/global` routes are pinned unchanged.
- **Oracles:** every expected hex dump is captured from the real `ZZDUMP` on the same value, with the capture command in the test comment. Fixtures: narrow, wide, control characters, an exact 16-character line, empty, truncated. `^rOBJ` fixtures are bytes captured live and never edited: single-segment, multi-segment, a `.0`/`.1` pair, a system routine and a deployed class. No fixture may have a shape the live system did not produce.
- **Live proof:** each route runs live in two namespaces and in one least-privilege leg (no `%All`). For 46.1 that includes a `<PROTECT>` refusal that reports IRIS's text. For 46.2 it includes a system routine mapped from another database.
- **Probe first:** every claim marked probe is unverified. When a probe disagrees, the story amends the epic text in place.
- **Release:** none. Do not publish, and do not merge into `main`, until the owner has tested the tools live. Each story still adds its changeset.

## Technical Decisions

- **Inspecting an undocumented format (inspector):** the tool is inert: it parses bytes as data and never executes, evaluates, compiles or loads them, on IRIS or in Node. It is bounded: every length or offset read from the data is checked against the bytes actually present, and against a fixed ceiling, before it is used or allocated. It fails open to raw bytes: input it cannot decode returns `decoded: false`, a reason and a raw hex dump, never a throw or a guess. It labels inference: the description and every structural field say the structure is inferred, on which IRIS version, and no mnemonic is presented as InterSystems terminology. It has no write path to `^rOBJ`.
- **Split of work:** hex-dump formatting runs on IRIS, because only IRIS knows wideness and raw bytes would not survive JSON. `ISCzzdump.inc` is a functional spec only, never copied. Object-code decoding runs in TypeScript, as a pure module with no I/O that is unit-testable offline. The IRIS route returns `^rOBJ` base64-encoded, together with the `"INT"` and `"hash"` subnodes, the `^rINDEX(name,"OBJ")` entry and the mapped database. It reads only `^rOBJ` and `^rINDEX`, and validates the name before building any global reference.
- **Routes:** `GET /global/dump` in `REST/Global.cls` and `GET /routine/objcode` are additive and wire-compatible (the probes may rename them). No existing route changes.
- **Known format facts (IRIS 2026.2 Build 221U probes):**
  - A header, then Zstandard frames. Single-segment objects have a 28-byte header with the frame at byte 29 (`%apiOBJ`, `%Library.String.1`).
  - Multi-segment objects have a segment count at bytes 15–18 and an 8-byte directory entry per segment. `%SYS.SHARDSRV` (133,188 bytes) has 4 frames at 53, 29047, 61121 and 92631, and each segment holds 64 KiB uncompressed.
  - `^rOBJ` on 2026.2 has no numeric subnodes: the whole object is in the top node, beside `"INT"` and `"hash"`.
  - Classes have a `.0` method table (length-prefixed name plus a 16-bit offset into `.1`), and a method block starts `E0 10 <argc>`. This rests on 4 methods in one class; 46.3 must verify it on at least 10 diverse classes.
  - The IRISDecomp notes are a starting point, not a spec.
  - Node `zlib.zstdDecompressSync` exists on Node 26.8.1. 46.2 must probe its stability across the supported range (`>=22.17.0`), and whether IRIS-side `$System.Util.Decompress` reads a bare frame.
- **REST handler rules:** no `New $NAMESPACE` (save and restore instead). Exactly one render per request. Real `%Status` text goes through `SanitizeError`, naming a global without its caret. Never wrap a method call in `$Get()`.
- **Bootstrap:** changing or adding a bootstrapped class means `pnpm run gen:bootstrap` in the same story, with `BOOTSTRAP_VERSION` from → to recorded. A new class joins both rosters (`scripts/gen-bootstrap.mjs` and `bootstrap.test.ts`). Never touch the IPM tree; it is written only at the release version step.
- **Tool conventions:** documented defaults are sent explicitly on the wire. Return `structuredContent`. Refusals use a stable UPPER_SNAKE_CASE code from the shared catalog. A new field name must not reuse an existing name with another meaning.
- **Shared IRIS instance:** never stop it. Writes go only to disposable `ExecuteMCPv2.Temp.*` classes and a scratch global, removed afterwards.

## Cross-Story Dependencies

- The stories run in order: 46.1 → 46.2 → 46.3. 46.0 is reserved for the retro-review gate.
- 46.2 reuses 46.1's hex-dump layout for payload and raw-byte dumps.
- The seam between 46.2 and 46.3: 46.2 ships the full response shape and owns reading, the header, segments, decompression and the payload dump. 46.3 owns the method table, the name pool and the method blocks, and does not reopen 46.2's work.
- 46.3 assembles the epic-done capstone `packages/iris-mcp-all/src/__tests__/epic46-capstone-gate.test.ts` (default suite, built dist, real SDK client). It checks hex dumps against the ZZDUMP fixtures and the inspector against the `^rOBJ` fixtures. Its armed live leg compiles a disposable class and asserts that the decoded method table equals the declared methods and argument counts. Each check is proven red on the path it guards.
- 46.3 also owns the docs rollup: the dev README, `tool_support.md`, the root README counts and the unreleased CHANGELOG entry. Each earlier story still documents its own tool and its default state (enabled).
- Run the full `@iris-mcp/all` suite before any push.
