# Epic 46 Context: Value and Object-Code Inspection

<!-- Generated from planning artifacts. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Let an agent look at raw bytes on IRIS without permission to run code. `ZDUMP` does not exist on IRIS, `ZZDUMP` is only a hex dumper, and nothing in IRIS disassembles object code, so the function is built as two read-only `@iris-mcp/dev` tools. `iris_global_hexdump` returns a global node's value as a hex dump in ZZDUMP's layout. `iris_routine_objcode` decodes a routine's or class's compiled object code from `^rOBJ`: its header, segments, decompressed payload and, for classes, the inferred method table, name pool and method blocks. Neither tool is a disassembler or a decompiler. Stored code is an undocumented, reverse-engineered format, so the tools must be bounded, must never execute what they read, and must label every structural claim as inference.

## Stories

- Story 46.1: Hex Dump of a Global Node
- Story 46.2: Object-Code Inspector: Header, Segments and Payload
- Story 46.3: Object-Code Inspector: Method Table, Name Pool and Method Blocks

## Requirements & Constraints

- **Hex dump layout (ZZDUMP):** 16 characters per line with 2 hex digits each, or 8 per line with 4 digits when the value is wide (`$ZISWIDE`). The hex offset is at least 4 digits: padded to 4, never truncated (an offset from 0x10000 prints 5 or 6 digits). Control characters (IRIS's `?1C` class: codes 0–31 and 127–159) show as `.` in the text column, which sits at column 62.
- **Where the dump is formatted:** on IRIS, in the route (owner direction, restated during the 46.1 spec gate). Never by passing `ZZDUMP` through `iris_execute_command`. Why that path is unusable (probe, proposal C1; FR167 corrected to match): `ZZDUMP "x"` (with a space) runs but captured output misplaces the text column, and `ZZDUMP("x")` fails with `<SYNTAX>`. The decision holds either way; the oracle must be real terminal output.
- **Hex dump tool:** scope `NS`. Inputs: `global`, `subscripts` (reuse `iris_global_get`'s grammar and validation, do not copy it), `namespace`, `offset` (default 0) and `maxLength` (characters; documented default and ceiling). Response: `dump`, `defined` (boolean, true when `$Data` > 0, the meaning `iris_global_get` gives that name), `dollarData` (0, 1, 10 or 11), `length`, `wide`, `vector`, `offset`, `returned`, `truncated`. An undefined node is a normal response (`defined: false`, `dollarData: 0`). Truncation is never silent.
- **46.1 probes:** the exact terminal text of `ZZDUMP` for narrow, wide, control-character and empty values; what it does with a `$vector` value (converted via `$ZU(220,x,3)`) and a `$list`; the longest value a node can hold and how the route handles it.
- **Inspector:** input is one routine or class name, plus `namespace` and `maxBytes` (documented default and ceiling). For a class it resolves the `.0` descriptor and every code routine found. Per routine: the decoded header (content value, compile time as ISO 8601 with a `Raw` sibling, uncompressed and compressed length of each segment), stored and decompressed sizes, and the payload as a hex dump in the 46.1 layout. Unknown fields come back as raw hex named `unknown`. A missing routine, and a class with source but no object code, each return a clear not-found response.
- **Inspector structure (46.3):** method table (name, offset, argument count read at that offset; an offset not landing on the block start is marked unverified, not dropped), one list of length-prefixed strings (no claim to tell literals from names), per-method block dumps, an optional `method` filter, and the IRIS version read.
- **Out of scope:** a disassembler with InterSystems mnemonics, a decompiler, dumping locals or process-private globals, any write to `^rOBJ`, listing or scanning routines.
- **Data policy:** the hex dump joins `DATA_POLICY_BLOCK_KEYS` beside `iris_global_get`; move the as-of date and name it in the startup warning and the data-policy README table. The inspector stays off the list (it reads code, not data).
- **Governance and visibility:** both tools `mutates: "read"`, `readOnlyHint: true`, enabled by default. Neither joins the frozen `GOVERNANCE_BASELINE` (`:check` only). Both `developer` include, `core` exclude; dev `core` stays at 15. Neither in `TOOL_PAIRS`. Dev package tools 32 → 34 (35 → 37 runtime).
- **Back-compat:** with neither tool called, every request and response is byte-identical. The tools-list snapshot changes only by the two new entries. The four existing `/global` routes are pinned unchanged.
- **Oracles:** every expected hex dump is captured from the real `ZZDUMP` on the same value, capture command in the test comment. Fixtures: narrow, wide, control characters, an exact 16-character line, empty, truncated. `^rOBJ` fixtures are live-captured bytes, never edited: single-segment, multi-segment, a `.0`/`.1` pair, a system routine, a deployed class. No fixture shape the live system did not produce.
- **Live proof:** each route live in two namespaces and one least-privilege leg (database read, no `%All`). 46.1 includes a `<PROTECT>` refusal reporting IRIS's text; 46.2 includes a system routine mapped from another database.
- **Probe first:** every claim marked probe is unverified; a disagreeing probe amends the epic text in place.
- **Release:** none. No publish or merge into `main` until the owner has tested the tools live; more tools may be added. Each story still adds its changeset.

## Technical Decisions

- **Inspecting an undocumented format:** inert (parse bytes as data; never execute, evaluate, compile or load them, on IRIS or in Node); bounded (every length or offset from the data checked against the bytes present and a fixed ceiling before use or allocation); fails open to raw bytes (`decoded: false`, a reason and a raw hex dump, never a throw or a guess); labels inference (IRIS version named; no mnemonic presented as InterSystems terminology); no write path to `^rOBJ`.
- **Split of work:** hex-dump formatting of global values is a recorded exception to "thin IRIS handlers" (only IRIS reads `$ZISWIDE`; raw characters do not survive JSON). `ISCzzdump.inc` (in `irissys/`) is a functional spec only, never copied. Object-code decoding runs in TypeScript as a pure module with no I/O, unit-testable offline. Where the inspector dumps bytes in the same layout, a test pins its TypeScript output to the route's output for the same byte string.
- **Inspector route:** returns `^rOBJ` base64-encoded, with the `"INT"` and `"hash"` subnodes, the `^rINDEX(name,"OBJ")` entry and the mapped database. Reads only `^rOBJ` and `^rINDEX`; validates the name before building any global reference.
- **Routes:** `GET /global/dump` (in `REST/Global.cls`) and `GET /routine/objcode`, additive and wire-compatible (probes may rename them). No existing route changes.
- **Known format facts (IRIS 2026.2 Build 221U):**
  - Single-segment objects: a 28-byte header, then one Zstandard frame at byte 29. Observed: bytes 5–8 compile time as little-endian Unix seconds (UTC); 21–24 uncompressed length; 27–28 compressed length; the `^rINDEX` OBJ size equals uncompressed + 24.
  - Multi-segment objects: segment count at bytes 15–18, an 8-byte directory entry per segment, a 16-bit compressed length before each frame, 64 KiB uncompressed per segment (`%SYS.SHARDSRV`, 133,188 bytes: frames at 53, 29047, 61121, 92631).
  - `^rOBJ` has no numeric subnodes: the whole object is in the top node, beside `"INT"` and `"hash"`.
  - Classes: the `.0` method table is a length-prefixed name plus a 16-bit offset into `.1`; a method block starts `E0 10 <argc>`. Rests on 4 methods in one class; 46.3 verifies it on at least 10 diverse classes.
  - Node `zlib.zstdDecompressSync` exists on 26.8.1; 46.2 probes stability across `>=22.17.0`, and whether IRIS `$System.Util.Decompress` reads a bare frame.
- **Reference artifacts (46.2/46.3), a starting point, not a spec:** sibling project `../IRISDecomp`: `deployed-mode-findings.md` (sections "The instruction set, decoded", "Tooling decision", "References (ZDUMP / ZZDUMP existence)"; parts are superseded by the live probes above), `samples/robj/unpack.py` (28-byte header parse + zstd decompress), `samples/isa/ZZISAProbe.1.bin` (a decompressed method-code routine).
- **Frozen goldens:** each new tool is inserted into a session's tools-list row through one sanctioned-change `insert` entry carrying the adding story's sanction id; nothing else in the row moves. Never edit or recapture a golden.
- **REST handler rules:** no `New $NAMESPACE` (save and restore). Exactly one render per request. Real `%Status` text through `SanitizeError`, naming a global without its caret. Never wrap a method call in `$Get()`.
- **Bootstrap:** changing or adding a bootstrapped class means `pnpm run gen:bootstrap` in the same story, recording `BOOTSTRAP_VERSION` from → to. A new class joins both rosters. Never touch the IPM tree.
- **Tool conventions:** documented defaults sent explicitly on the wire. Return `structuredContent`. Refusals use a stable UPPER_SNAKE_CASE code from the shared catalog. A new field name must not reuse an existing name with another meaning.
- **Shared IRIS instance:** never stop it. Writes go only to disposable `ExecuteMCPv2.Temp.*` classes and a scratch global, removed afterwards.

## Cross-Story Dependencies

- Stories run in order: 46.1 → 46.2 → 46.3. 46.0 is reserved for the retro-review gate.
- 46.2 reuses 46.1's hex-dump layout for payload and raw-byte dumps, pinned to the `/global/dump` route's output.
- Seam: 46.2 ships the full response shape and owns reading, header, segments, decompression and the payload dump. 46.3 owns the method table, name pool and method blocks, and does not reopen 46.2's work.
- 46.3 assembles the epic-done capstone `packages/iris-mcp-all/src/__tests__/epic46-capstone-gate.test.ts` (default suite, built dist, real SDK client): hex dumps against the ZZDUMP fixtures, the inspector against the `^rOBJ` fixtures. Its armed live leg compiles a disposable class and asserts the decoded method table equals the declared methods and argument counts. Each check is proven red on the path it guards.
- 46.3 owns the docs rollup: dev README, `tool_support.md`, root README counts, unreleased CHANGELOG entry. Each earlier story documents its own tool and its default state (enabled).
- Run the full `@iris-mcp/all` suite before any push.
