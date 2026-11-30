# Epic 46 Context: Value and Object-Code Inspection

<!-- Generated from planning artifacts. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Let an agent look at raw bytes on IRIS without permission to run code. `ZDUMP` does not exist on IRIS, `ZZDUMP` is only a hex dumper, and nothing in IRIS disassembles object code, so the function is built as two read-only `@iris-mcp/dev` tools. `iris_global_hexdump` returns a global node's value as a hex dump in ZZDUMP's layout. `iris_routine_objcode` decodes a routine's or class's compiled object code from `^rOBJ`: its header, segments, decompressed payload and, for classes, the inferred method table, name pool and method blocks. Neither tool is a disassembler or a decompiler. Stored code is an undocumented, reverse-engineered format, so the tools must be bounded, must never execute what they read, and must label every structural claim as inference.

## Stories

- Story 46.1: Hex Dump of a Global Node
- Story 46.2: Object-Code Inspector: Header, Segments and Payload
- Story 46.3: Object-Code Inspector: Method Table, Name Pool and Method Blocks

## Requirements & Constraints

- **Hex dump layout (ZZDUMP):** 16 characters per line with 2 hex digits each, or 8 per line with 4 digits when the value is wide (`$ZISWIDE`). Hex offset at least 4 digits: padded to 4, never truncated. Control characters (codes 0–31 and 127–159) show as `.` in the text column, at column 62.
- **Where the dump is formatted:** on IRIS, in the route (owner direction). Never by passing `ZZDUMP` through `iris_execute_command`: captured output misplaces the text column, and `ZZDUMP("x")` fails with `<SYNTAX>`. The oracle must be real terminal output.
- **Hex dump tool:** scope `NS`. Inputs: `global`, `subscripts` (reuse `iris_global_get`'s grammar and validation, do not copy it), `namespace`, `offset` (default 0), `maxLength` (characters; documented default and ceiling). Response: `dump`, `defined` (true when `$Data` > 0), `dollarData` (0, 1, 10, 11), `length`, `wide`, `vector`, `offset`, `returned`, `truncated`. An undefined node is a normal response (`defined: false`, `dollarData: 0`). Truncation is never silent.
- **Inspector tool:** scope `NS`. Inputs: `name` (routine or class), `namespace`, `offset` and `maxBytes` over the dumped bytes (each with a documented default; `maxBytes` with a ceiling). For a class it resolves the `.0` descriptor and every code routine found. Per routine: decoded header (content value, compile time as ISO 8601 with a `Raw` sibling, uncompressed and compressed length per segment), stored and decompressed sizes, payload as a hex dump in the 46.1 layout. Unknown fields come back as raw hex named `unknown`. A missing routine, and a class with source but no object code, each return a clear not-found response.
- **Inspector route:** for one validated name, returns the stored value base64, the subnodes (`"INT"`, `"hash"`, and `"MAC"`, which also occurs), the `^rINDEX(name,"OBJ")` entry and the database the object code maps to (`%SYS.Namespace:GetRoutineDest`). Reads only `^rOBJ` and `^rINDEX`, plus `%Dictionary.ClassDefinition:%ExistsId` to tell a class without object code from an unknown name. Never builds a global reference from unvalidated input.
- **Inspector structure (46.3):** method table (name, offset, argument count read at that offset; an offset not landing on the block start is reported unverified, not dropped), one list of length-prefixed strings (no claim to tell literals from names), per-method block dumps, an optional `method` filter, and the IRIS version read.
- **Out of scope:** a disassembler with InterSystems mnemonics, a decompiler, dumping locals or process-private globals, any write to `^rOBJ`, listing or scanning routines.
- **Data policy:** the hex dump joins `DATA_POLICY_BLOCK_KEYS` beside `iris_global_get` (as-of date moved), so `block` turns it off. The startup warning names it wherever it is enabled under a covered policy: under the default `redact`, and under `block` only when an explicit key re-enables it (the warning lists covered tools that are on, never those that are off). The data-policy README table names it. The inspector stays off the list (it reads code, not data; compiled string literals do appear in its output).
- **Governance and visibility:** both tools `mutates: "read"`, `readOnlyHint: true`, enabled by default, and both declare the parent key `iris_global_get` (turning that off turns them off unless their own key is set). Neither joins the frozen `GOVERNANCE_BASELINE` (`:check` only). Both `developer` include, `core` exclude; dev `core` stays at 15. Neither in `TOOL_PAIRS`. Dev package tools 32 → 34.
- **Back-compat:** with neither tool called, every request and response is byte-identical. Tools-list snapshot changes only by the two new entries. The four existing `/global` routes are pinned unchanged.
- **Oracles:** every expected hex dump captured from the real `ZZDUMP` on the same value, capture command in the test comment (narrow, wide, control characters, exact 16-character line, empty, truncated). `^rOBJ` fixtures are live-captured bytes, never edited: single-segment, multi-segment, a `.0`/`.1` pair, a system routine, a deployed class. No fixture shape the live system did not produce.
- **Live proof:** each route live in two namespaces plus one least-privilege leg (database read, no `%All`). 46.1 includes a `<PROTECT>` refusal reporting IRIS's text; 46.2 includes a system routine mapped from another database.
- **Probe first:** every claim marked probe is unverified; a disagreeing probe amends the epic text in place.
- **Release:** none. No publish or merge into `main` until the owner has tested the tools live; more tools may be added. Each story still adds its changeset.

## Technical Decisions

- **Inspecting an undocumented format:** inert (parse bytes as data; never execute, evaluate, compile or load them, on IRIS or in Node); bounded (every length or offset from the data checked against the bytes present and a fixed ceiling before use or allocation); fails open to raw bytes (`decoded: false`, a reason and a raw hex dump, never a throw or a guess); labels inference (IRIS version named; no mnemonic presented as InterSystems terminology); no write path to `^rOBJ`.
- **Split of work:** hex-dump formatting of global values is a recorded exception to "thin IRIS handlers" (only IRIS reads `$ZISWIDE`; raw characters do not survive JSON). `ISCzzdump.inc` (in `irissys/`) is a functional spec only, never copied. Object-code decoding runs in TypeScript as a pure module with no I/O. Where the inspector dumps bytes in the same layout, a test pins its TypeScript output to the route's output for the same byte string.
- **Zstandard decompression:** Node's built-in `node:zlib` `zstdDecompressSync` (Experimental on every supported Node line, 22.17.0 to 26.x; byte-exact on `^rOBJ` frames in the 46.2 probes). Lead decision: no third-party decoder. IRIS `$System.Util.Decompress` refuses a bare frame. Safeguards: every output length checked against the header and bounded by `maxOutputLength`; CI runs 22.x, 24.x and 26.x; a failed or changed decompression fails open to raw bytes with the reason.
- **Routes:** `GET /global/dump` (in `REST/Global.cls`) and `GET /routine/objcode`, additive and wire-compatible. No existing route changes.
- **Known format facts (IRIS 2026.2 Build 221U):**
  - Single-segment: 28-byte header, one Zstandard frame at byte 29. Bytes 5–8 compile time (little-endian Unix seconds, UTC); 21–24 uncompressed length; 27–28 compressed length; `^rINDEX` OBJ size = uncompressed + 24.
  - Multi-segment: segment count at bytes 15–18, an 8-byte directory entry per segment, a 16-bit compressed length before each frame, 64 KiB uncompressed per segment (`%SYS.SHARDSRV`, 133,188 bytes: frames at 53, 29047, 61121, 92631).
  - No numeric subnodes in `^rOBJ`: the whole object is in the top node.
  - Classes (to be verified by 46.3 on at least 10 diverse classes; rests on 4 methods in one class): the `.0` method table is a length-prefixed name plus a 16-bit offset into `.1`; a method block starts `E0 10 <argc>`.
- **Reference artifacts (a starting point, not a spec):** sibling project `../IRISDecomp`: `deployed-mode-findings.md` (partly superseded by the live probes), `samples/robj/unpack.py`, `samples/isa/ZZISAProbe.1.bin`.
- **Frozen goldens:** each new tool is inserted into a session's tools-list row through one sanctioned-change `insert` entry with the adding story's sanction id; nothing else in the row moves. The same story may also `replace` the rows enumerating every governed key (the `iris_server_profiles` governance and resource rows) under its own sanction id, when old and new differ only by the new key and its derived counts (46.1: `S-46.1-hexdump-tool` + `S-46.1-hexdump-governance`; the inspector follows the same pattern). Never edit or recapture a golden.
- **REST handler rules:** no `New $NAMESPACE` (save and restore). Exactly one render per request. Real `%Status` text through `SanitizeError`, naming a global without its caret. Never wrap a method call in `$Get()`.
- **Bootstrap:** changing or adding a bootstrapped class means `pnpm run gen:bootstrap` in the same story, recording `BOOTSTRAP_VERSION` from → to. A new class joins both rosters. Never touch the IPM tree.
- **Tool conventions:** documented defaults sent explicitly on the wire. Return `structuredContent`. Refusals use a stable UPPER_SNAKE_CASE code from the shared catalog. A new field name must not reuse an existing name with another meaning.
- **Shared IRIS instance:** never stop it. Writes go only to disposable `ExecuteMCPv2.Temp.*` classes and a scratch global, removed afterwards.

## Cross-Story Dependencies

- Stories run in order: 46.1 → 46.2 → 46.3. 46.0 is reserved for the retro-review gate.
- 46.2 reuses 46.1's hex-dump layout for payload and raw-byte dumps, pinned to the `/global/dump` route's output.
- Seam: 46.2 ships the full response shape and owns reading, header, segments, decompression and the payload dump. 46.3 owns the method table, name pool and method blocks, and does not reopen 46.2's work.
- 46.2 carries DW-798: add the `/routine/objcode` route line, attributed to 46.2, to `LATER_STORY_ROUTES` in `packages/iris-data-mcp/src/__tests__/docdb-register.test.ts`, and list that file and the armed `story-40-4-qa-live-gate.test.ts` count (derived since 46.1) under Shared surfaces.
- Lessons from 46.1's two CI reds (apply in 46.2 and 46.3): run the admin, data, interop and ops package suites and the armed `prepublish-all` suite on a throwaway before commit; never import a `prepublish-gate.mjs` to read it (loading it runs it). Run the full `@iris-mcp/all` suite before any push.
- 46.3 assembles the epic-done capstone `packages/iris-mcp-all/src/__tests__/epic46-capstone-gate.test.ts` (default suite, built dist, real SDK client): hex dumps against the ZZDUMP fixtures, the inspector against the `^rOBJ` fixtures. Its armed live leg compiles a disposable class and asserts the decoded method table equals the declared methods and argument counts. Each check is proven red on the path it guards.
- 46.3 owns the docs rollup: dev README, `tool_support.md`, root README counts (32 → 34 dev tools), unreleased CHANGELOG entry. Each earlier story documents its own tool and its default state (enabled).
