# Epic 46 Context: Value and Object-Code Inspection

<!-- Generated from planning artifacts. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Let an agent look at raw bytes on IRIS without permission to run code. IRIS has no `ZDUMP` command and nothing that disassembles object code, so the function is built as two read-only `@iris-mcp/dev` tools. `iris_global_hexdump` returns a global node's value as a hex dump in ZZDUMP's layout. `iris_routine_objcode` decodes a routine's or class's compiled object code from `^rOBJ`: header, segments and decompressed payload, and for a class the inferred method table, strings and method blocks. Neither is a disassembler or a decompiler. The format is undocumented, so the inspector is bounded, never executes what it reads, and labels every structural claim as inference.

## Stories

- Story 46.1: Hex Dump of a Global Node (built)
- Story 46.2: Object-Code Inspector: Header, Segments and Payload (built)
- Story 46.3: Object-Code Inspector: Method Table, Name Pool and Method Blocks (built)
- Story 46.4: One Vocabulary for the Two Inspection Tools (from the retrospective, after the owner's live test)

## Requirements & Constraints

- **Structure output (46.3):**
  - method table for a class: name, code routine, payload offset, and the argument count read at that offset. An offset that does not land on an observed block start, or an entry that holds a short value instead of an offset, is reported as unverified, not dropped;
  - the strings of the code routine's string table as one list, with no claim to tell literals from names; a constant the compiler placed inside a method's own bytes is not in the table;
  - a hex dump of each method block, from its offset to the next block or the end (continuing across a segment boundary), with an optional `method` input that limits the output to one method. Lists and dumps are bounded, truncation is flagged, and `offset` continues each.
- **Honest labelling:** the tool description and every structural field say the structure is inferred, on which IRIS version, and may be wrong on others. No inferred name is presented as InterSystems terminology. The response states the IRIS version read.
- **Probe done (2026-12-30):** the layout was checked on 15,573 classes and 16,104 code routines. The result is F1 to F7 in the 46.3 spec's Design Notes, which replaces the IRISDecomp reading.
- **Fixtures (owner decision; the repository is public):** no committed file holds InterSystems object code or system source. Object-code fixtures are captured on a throwaway from classes and routines this repository authors, never edited, and never given a shape the live system did not produce. System routines, and any shape only they produce, are proven live only: an armed gate on a throwaway asserts decoded fields, never stored bytes. A header-level snippet of tens of bytes in planning docs is fine.
- **Governance:** both tools are `mutates: "read"`, enabled by default, `developer` include and `core` exclude, outside the frozen baseline (`:check` only) and `TOOL_PAIRS`. Both have the parent key `iris_global_get`. `dataPolicy: block` turns off the hex dump; the inspector stays on, because it reads code, not data.
- **Back-compat:** with neither tool called, every request and response is byte-identical. No existing route changes.
- **Out of scope:** InterSystems mnemonics, decompiling, local variables and process-private globals, any write to `^rOBJ`, listing or scanning routines.
- **Release:** none. No publish and no merge into `main` until the owner has tested the tools live; more tools may be added. Each story still adds its changeset.

## Technical Decisions

- **Inspecting an undocumented format:** inert (bytes are parsed as data, never executed, evaluated, compiled or loaded, on IRIS or in Node); bounded (every length or offset from the data is checked against the bytes present and a fixed ceiling before use); fails open to raw bytes with the reason, never a throw or a guess; labels inference; read-only.
- **Split of work:** the hex dump of a global value is formatted on IRIS (owner direction, a recorded exception to thin handlers). Object code is decoded in TypeScript in a pure module with no I/O. Byte dumps from TypeScript use the one shared renderer, which a test pins to the `/global/dump` route's output.
- **What 46.2 provides:** `decodeObjectCode` (`objcode-decoder.ts`) returns the header, segments and whole decompressed `payload`; `formatHexDump` (`hex-dump.ts`) renders bytes; the response already carries `irisVersion` and an `inference` sentence naming IRIS 2026.2 Build 221U. The decoder's header comment is the layout reference.
- **Decoder limits to know:**
  - a raw segment of exactly 65,536 bytes has a stored length of 0 and is read as 65,536; no other record is read that way;
  - bytes left over after a Zstandard frame, or after the last segment, give `decoded: false`;
  - only lengths are checked. A changed payload byte can still decode. The payload's first 8 bytes repeat the header's content value and compile time (true on all 3,929 routines read), so 46.3 may check that if its spec asks for it.
- **Zstandard:** Node's built-in `node:zlib` `zstdDecompressSync`, with output bounded and length-checked. No third-party decoder.
- **Class routines:** a class resolves `.0` to `.15` by direct lookup. `.0` is the descriptor, `.1` the main code routine; `.2` occurs for a class with an `mvbasic` method, and nothing higher was seen. `.G1` generator routines are not listed with the class.
- **Structure layout (46.3):** the `.0` descriptor holds a method table (length-prefixed name, kind byte, 16-bit value, 16-bit number) and a second table of property methods. A kind of 1 to 126 names the code routine, or, in a class with a segment map, a map entry, which is how an offset reaches past 64 KiB. A block starts with `E0`, a flag byte and the argument count, or with `E1` to `E3`. The spec's F1 to F7 are the reference.
- **Authored fixtures** (`robj-captures.json`, six): a simple class pair, a MAC routine, a class with `.2`, a multi-segment class, a class with a raw segment, and a deployed class. New shapes go through `capture-robj-fixtures.mjs`, which refuses names outside `ZZ46Obj*`.
- **Response size:** the 4,096-byte window ceiling keeps a response near the 50 KB inline limit of MCP clients. Method blocks and strings share that response, and truncation is never silent.
- **Frozen goldens:** never edited or recaptured; each sanctioned change is a ledger entry with its story's sanction id. A new input and a new description change the inspector's tools-list bytes, which the tools-list snapshot and 46.2's sanctioned `insert` entry both hold, so the 46.3 spec must say how they move. The current description also says the tool does not decode methods.
- **If a bootstrapped class changes:** regenerate the embed in the same story, record `BOOTSTRAP_VERSION` from → to, and never touch the IPM tree.
- **IRIS instances:** the shared instance is never stopped and never receives changed classes. Armed gates run on a throwaway and remove what they create.

## Cross-Story Dependencies

- **Story 46.4** changes only TypeScript, tests, goldens and docs: `maxBytes` of `iris_routine_objcode` becomes `maxLength`; `nextOffset` joins both dumps; descriptions, text output and two `method` answers are corrected. `offset` applies to the window and all three parts; `maxLength` limits the window and the method blocks. No route, `.cls`, bootstrap, governance key, preset or count changes. The two tools are unreleased, so their sanctioned ledger inserts are updated in place. Owner decision 2027-01-01: cached-query classes are NOT refused under `block`; the residual is documented. Retro items 3 (test pass) and 4 (own file for the tool) stay out of scope.
- Order is 46.1 → 46.2 → 46.3; 46.0 is reserved for the retro-review gate.
- Seam: 46.2 owns the route, reading, header, segments, decompression, the renderer, the payload window and the inference label. 46.3 adds fields and the `method` filter, and does not reopen that work.
- 46.3 assembles the epic-done capstone, `packages/iris-mcp-all/src/__tests__/epic46-capstone-gate.test.ts`, in the default suite, driving both tools on the built dist through the real SDK client: hex dumps against the committed ZZDUMP captures, and the inspector against the object-code fixtures (lengths, method names, argument counts). Its armed live leg compiles a disposable class and asserts that the decoded method table equals the declared methods and argument counts. Each check is proven red on the path it guards.
- 46.3 owns the docs rollup: dev README, `tool_support.md`, root README and an unreleased CHANGELOG entry. The counts already stand at 34 dev tools and 112 in the suite (117 advertised); 46.3 adds no tool, so it checks them rather than moving them.
- Before a commit, run the admin, data, interop and ops package suites and the armed `prepublish-all` and `prepublish-dev` suites on a throwaway: 46.1 had two CI failures in pins its own checks never ran. Run the full `@iris-mcp/all` suite before any push.
