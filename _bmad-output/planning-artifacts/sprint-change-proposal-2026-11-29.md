# Sprint Change Proposal — 2026-11-29 (Epic 46: Value and Object-Code Inspection)

**Trigger:** owner request, 2026-11-29: "add a tool to the MCP Server Suite that will execute ZDUMP", refined the same day (after the research below) to **two read-only tools**: a ZZDUMP-equivalent hex dump of a global node, and an inspector for compiled object code in `^rOBJ`.

**Facilitator:** correct-course (drafting agent, batch mode) · **Owner:** Project Lead

**Mode:** Batch · **Scope classification:** **Moderate.** One new epic of three stories, two new tools in `@iris-mcp/dev`, two new IRIS-side REST routes, two new FRs and one new spine AD. Nothing is rolled back, and no existing tool, default or output changes.

**Status:** **approved by the owner, 2026-11-29**, with the decisions in §6. §4.1 to §4.4 are applied in the worktree, uncommitted. §4.1 and §4.2 must land in one commit (`check-epics-sync` is a CI gate).

---

## 1. Issue Summary

The owner wants agents to be able to look at raw bytes on IRIS: the bytes of a stored value, and the compiled object code of a routine or class. The request named `ZDUMP`, based on a note in the sibling project `../IRISDecomp` (`deployed-mode-findings.md`).

Research (Perplexity, the `irislib/`/`irissys/` snapshot, the IRISDecomp notes and samples, and live probes on IRIS 2026.2 Build 221U) changed the shape of the request:

| # | Finding | Evidence |
|---|---|---|
| R1 | **`ZDUMP` is not an IRIS command.** | Live: `ZDUMP` fails in every form exactly as the made-up `ZQQQX` does (`<SYNTAX>`; with a global argument both give the same `<UNDEFINED>`). Perplexity found no public source for it. The system-source snapshot has no `ZDUMP`, only `ZZDUMP`. No `%ZLANGC00` extension exists on the instance. |
| R2 | **`ZZDUMP` is the documented hex-dump command.** It dumps the value of an expression, 16 characters per line with 2 hex digits each, or 8 per line with 4 digits when the value has wide characters. It is not a disassembler. | docs `RCOS_czzdump`; `irissys/ISCzzdump.inc` (the emulator source) |
| R3 | **No IRIS command disassembles object code.** | Perplexity (three Developer Community threads); IRISDecomp notes |
| R4 | **Compiled code lives in `^rOBJ`**: a header, then Zstandard-compressed bytecode with plain-text tables of method names, variable names and string literals. A class has a `.0` descriptor (method table) and a `.1` code routine. | IRISDecomp notes and `samples/robj/`, `samples/isa/` |

So the function has to be built. The owner chose both halves: a hex dump tool and an object-code inspector, both read-only.

### Corrections to the IRISDecomp notes (Rule #42)

The live probes disagree with the notes in three places. The stories are written from the probe results, and the notes should be corrected.

- **C1. `ZZDUMP` does run through `iris_execute_command`.** The notes say it returns `<SYNTAX>` because the endpoint "does not load the emulation". The `<SYNTAX>` came from the missing space: `ZZDUMP("x")` is a syntax error anywhere, and `ZZDUMP "x"` works through the endpoint (probe: `0000: 47 41 52 42 …  GARBAGE-DUMP-123`). The wide form works too (`0000: 65E5 0061`). One real defect remains: under captured output the `?62` column is not honored, so the text column is padded wrongly.
  - The tool is still worth building, for different reasons: it needs no code-execution permission, it is governed as a read, it returns structured fields, and its layout is correct.
- **C2. The header is not always 28 bytes.** `^rOBJ("%SYS.SHARDSRV")` (133,188 bytes) has a segment count of 4 at bytes 15–18, an 8-byte directory entry per segment, the first Zstandard frame at byte 53 and four frames in total (at 53, 29047, 61121 and 92631). Segments hold 64 KiB of uncompressed code each. `%apiOBJ` (30,148 bytes) and all the IRISDecomp samples are single-segment, which is the 28-byte case.
- **C3. `^rOBJ` has no numeric subnodes on 2026.2.** Of 32,441 entries in `HSCUSTOM`, none has a `0` or `1` subnode. The whole object is in the top node, with `"INT"` and `"hash"` subnodes beside it. The documented `rOBJ(Name,0...n)` layout does not apply here.

## 2. Impact Analysis

### Epic impact

- Epics 1–45 are done and unaffected. `main` is at `c7f8ccc0` (release `1.3.0`).
- **New Epic 46**, three stories. No other epic is planned, so there is no resequencing.

### Story impact

No existing story changes. Three new stories (§4.1).

### Artifact conflicts

| Artifact | Change |
|---|---|
| `epics.md` | Append Epic 46 |
| `sprint-status.yaml` | Add the epic 46 rows and a trigger action item |
| `prd.md` | Add FR167 and FR168; extend FR166's tool list by one |
| Architecture spine | Add AD-35; note two additive routes under AD-33 |
| UX | None (no UI) |

### Technical impact

- **`@iris-mcp/dev`:** 32 → 34 package tools (35 → 37 runtime with `iris_server_profiles`). Docs that state the count move.
- **IRIS side:** two new routes. A bootstrapped class changes or is added, so `BOOTSTRAP_VERSION` moves and the embed is regenerated in the same story (Rule #24). A new class joins both rosters (Rule #39).
- **Governance:** both tools are `mutates: "read"`, so they are enabled by default. Neither joins the frozen baseline (Rule #23).
- **Visibility:** both `developer` include, `core` exclude. They are not everyday-loop tools, so dev `core` stays at 15 runtime tools (Rule #53).
- **Data policy:** the hex dump is a raw read of global data, so it joins `DATA_POLICY_BLOCK_KEYS` beside `iris_global_get`. The inspector reads only `^rOBJ`, which is code, so it does not (as `iris_doc_get` does not).
- **Node:** `zlib.zstdDecompressSync` exists in the supported Node (`>=22.17.0`; checked on 26.8.1). Its stability status on 22.x is a story probe.
- **Release:** none yet (owner decision 5). The change is a minor bump when it is released.

## 3. Recommended Approach

**Direct adjustment:** add Epic 46. No rollback and no MVP change.

- **Effort:** three stories. 46.1 is small. 46.2 and 46.3 are medium; most of the risk is in the format work.
- **Risk: medium.** The object-code format is undocumented and reverse-engineered from a few small samples. The multi-segment header (C2) was found only during this pass, so more surprises are likely. The plan handles this by probing first, by capturing fixtures live, and by having the tool report what it could not decode instead of guessing.
- **Timeline:** one wave (wave 11). The release waits for the owner's live testing.

Two design choices behind the stories:

1. **Hex dump formatting runs on IRIS** (as the owner asked). Only IRIS knows whether a value is wide (`$ZISWIDE`), and the bytes would not survive JSON transport unformatted.
2. **Object-code decoding runs in TypeScript.** IRIS returns the stored `^rOBJ` bytes as base64; the server parses the header, decompresses and decodes. This makes the decoder unit-testable offline against bytes captured from the live instance (Rule #36), and it keeps undocumented-format parsing out of the IRIS-side classes. A story probe may move decompression to IRIS if Node's Zstandard support proves unsuitable.

## 4. Detailed Change Proposals

### 4.1 — `epics.md`: append Epic 46

```markdown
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
- **AC 46.1.3** — A new IRIS route (**probe:** `GET /global/dump` in `REST/Global.cls`) formats on the server, following `ISCzzdump.inc`: 16 characters per line with 2 hex digits each, or 8 per line with 4 digits when `$ZISWIDE` is true; a 4-digit hex offset; control characters shown as `.` in the text column; the text column at a fixed position.
- **AC 46.1.4** — The response carries `dump` (text) and the fields `defined` (`$Data`), `length`, `wide`, `offset`, `returned` and `truncated`. An undefined node is a normal response with `defined: 0`, not an error. Truncation is never silent.
- **AC 46.1.5** — The handler follows the REST rules: no `New $NAMESPACE`, one render per request, real `%Status` text through `SanitizeError`, no `$Get()` around a method call (Rules #7, #9, #15).
- **AC 46.1.6** — The tool joins `DATA_POLICY_BLOCK_KEYS`, with the as-of date moved, so `block` turns it off as it does `iris_global_get`. The startup warning and the 45.5 README table name it.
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
- **AC 46.2.2** — A new IRIS route (**probe:** `GET /routine/objcode`) returns, for one routine name, the stored value as base64, the `"INT"` and `"hash"` subnodes, the `^rINDEX(name,"OBJ")` entry and the database the object code is mapped to. It reads only `^rOBJ` and `^rINDEX`. It validates the name and never builds a global reference from unvalidated input.
- **AC 46.2.3** — A new tool `iris_routine_objcode` in `@iris-mcp/dev`, scope `NS`. Inputs: `name` (a routine name, or a class name), `namespace`, and output controls (`maxBytes`, with a documented default and ceiling). For a class it resolves the `.0` descriptor and every code routine found.
- **AC 46.2.4** — For each routine the response carries: the decoded header (content value, compile time as ISO 8601 with the raw value beside it per Rule #11, the uncompressed and compressed length of each segment), the stored and decompressed sizes, and the decompressed payload as a hex dump in the 46.1 layout. Fields whose meaning is unknown are returned as raw hex and named `unknown`.
- **AC 46.2.5** — The decoder never throws on bytes it does not understand. A header that does not match, a length that disagrees, or a failed decompression gives a response with `decoded: false`, the reason, and the raw bytes as a hex dump. Lengths read from the data are bounded before any allocation (AD-35).
- **AC 46.2.6** — The decoder is a pure TypeScript module with no I/O. It never executes, evaluates or loads anything it reads (AD-35).
- **AC 46.2.7** — Oracle (Rule #36): fixtures are bytes captured from the live instance and never edited: single-segment, multi-segment, a `.0` and `.1` pair, a system routine, and a deployed class. Expected lengths come from the header and `^rINDEX`. Rule #54: no fixture has a shape the live system did not produce.
- **AC 46.2.8** — A routine that does not exist, and a class with source but no object code, each return a clear not-found response, not an error from deep in the decoder (Rule #41).
- **AC 46.2.9** — Live proof: the route in two namespaces, a system routine mapped from another database, and a least-privilege leg (Rule #34).

### Story 46.3: Object-Code Inspector — Method Table, Name Pool and Method Blocks

**As a** developer studying compiled code, **I want** the known structure inside the payload labelled, **so that** I do not have to find method entry points and names by hand.

- **AC 46.3.1** — Probe first: check the IRISDecomp reading of the `.0` method table (a length-prefixed name, then a 16-bit offset into `.1`) and of the method block start (`E0 10 <argc>`) on at least ten classes of different sizes and kinds (registered, persistent, deployed, generated). The notes rest on four methods in one class.
- **AC 46.3.2** — For a class, the response adds the method table: name, offset, and the argument count read at that offset. An offset that does not land on `E0 10` is reported as unverified, not dropped.
- **AC 46.3.3** — The response adds the length-prefixed strings found in the code routine, as one list. It does not claim to tell literals from names.
- **AC 46.3.4** — The response adds a hex dump of each method block, from its offset to the next block or the end. An optional `method` input limits the output to one method.
- **AC 46.3.5** — Honest labelling (AD-35): the tool description and every structural field say the structure is inferred from observation, on which IRIS version, and may be wrong on others. No field uses a mnemonic name as if it were InterSystems' own. The response states the IRIS version read.
- **AC 46.3.6** — Self-checking live oracle (Rule #49's idea applied here): compile a disposable class with known methods and argument counts, and assert that the decoded table equals the class's declared methods. This is the capstone's armed leg.
- **AC 46.3.7** — The capstone (the epic-done gate above) and the docs rollup: the dev README, `tool_support.md`, the root README tool counts (32 → 34 dev package tools) and the CHANGELOG entry (unreleased).
```

### 4.2 — `sprint-status.yaml` (through the sanctioned writers)

Add, with `epics.md` in the same commit (`check-epics-sync` is a CI gate):

```yaml
  epic-46: backlog
  46-1-hex-dump-of-a-global-node: backlog
  46-2-object-code-inspector-header-segments-and-payload: backlog
  46-3-object-code-inspector-method-table-name-pool-and-method-bloc: backlog
  epic-46-retrospective: optional
```

And one action item: `epic-46-trigger-item-1-owner-request-hex-dump-and-object-code-inspector`, owner `build`, status `in-progress` (so `/epic-cycle`'s X.0 gate includes it, as with Epic 45), closing when the owner releases the feature.

### 4.3 — Architecture spine

**NEW — AD-35 — Inspecting undocumented formats: bounded, inert, and labelled as inference [ADOPTED]** (applied before `## Consistency Conventions`)

> A tool that decodes a format InterSystems does not document (the `^rOBJ` object code):
> 1. **is inert:** it parses bytes as data and never executes, evaluates, compiles or loads them, on IRIS or in the MCP process;
> 2. **is bounded:** every length or offset read from the data is checked against the bytes actually present, and against a fixed ceiling, before it is used;
> 3. **fails open to raw bytes:** what it cannot decode it returns as a hex dump with the reason, never as a guess and never as an error that hides the data;
> 4. **labels inference:** structural fields say they are inferred, name the IRIS version they were observed on, and never present an inferred name as InterSystems terminology;
> 5. **is read-only:** it has no write path to the format's storage.

**AD-33 (note):** `GET /global/dump` and `GET /routine/objcode` are additive routes. No existing route changes.

### 4.4 — `prd.md`

```markdown
- FR167: Developer can get the value of a global node as a hex dump in ZZDUMP's layout (2 hex digits per character, or 4 when the value has wide characters), with truncation reported, through a read-only tool that runs no code. (Epic 46, Story 46.1)
- FR168: Developer can inspect a routine's or class's compiled object code: the decoded header, the decompressed payload as a hex dump, and, for a class, the method table, the name pool and each method block. Structure is labelled as inferred; the tool is read-only and is not a disassembler. (Epic 46, Stories 46.2 and 46.3)
```

**FR166 (amend):** add `iris_global_hexdump` to the list of raw-read tools that `block` turns off.

### 4.5 — Not changed by this proposal

- `GOVERNANCE_BASELINE` (frozen), the `core` presets, every existing tool and route.
- The IRISDecomp project. Its notes need corrections C1 to C3, which is that project's edit.

## 5. Implementation Handoff

**Scope: Moderate.** Route to the Planner and the build orchestrator.

| Who | What |
|---|---|
| Planner | Apply §4.1 to §4.4 (4.1 and 4.2 in one commit), cut the wave branch, start `/epic-cycle` for Epic 46 |
| Build (dev/QA/review) | Stories 46.1 → 46.2 → 46.3, probe first |
| Owner | Test the tools live on the wave branch; decide on more tools, then on the merge and the release |

**Success criteria:**

- both tools are advertised on the dev server under `developer` and `full`, enabled by default, and absent from `core`;
- a hex dump equals the real `ZZDUMP` output for the same value;
- the inspector decodes single-segment and multi-segment routines to the lengths the header and `^rINDEX` record, and its method table for a freshly compiled class equals the class's methods;
- undecodable input comes back as raw bytes with a reason;
- the capstone is green in the default suite and was proven red; the full `@iris-mcp/all` suite is green before the push.

## 6. Owner decisions (2026-11-29)

1. **Tool names:** `iris_global_hexdump` and `iris_routine_objcode`. Approved.
2. **No "variable name" input on the hex dump.** Each tool call is a separate REST request, so there is no local variable to read. Global nodes only. Agreed.
3. **Data policy:** the hex dump joins the `block` list; the inspector does not, because it reads code, not data. Agreed. String literals compiled into code do appear in the inspector's output.
4. **Licensing:** no README note and no default restriction to non-`%` routines.
5. **Delivery:** develop the feature on wave 11; **do not release it yet**. The owner will test it in a live scenario and may add more tools. No merge into `main` and no release until the owner says so.
6. **Hex-dump formatting stays on IRIS** (2026-11-29, during the 46.1 spec gate; confirms §3 item 1). The 46.1 planner found that AD-12 recorded no exception for IRIS-side rendering, and proposed formatting in TypeScript instead. The owner restated the original request: "implement the formatting server-side". Applied as a one-off, with no change to scope or stories: AD-12 lists `GET /global/dump` as a recorded IRIS-side exception, and FR167 says where the formatting runs. Where 46.2/46.3 dump decompressed bytes in the same layout from TypeScript, a test pins that output to the route's output for the same bytes. The spine's Frozen-goldens convention also gained the tools-list `insert` row that both new tools need.
7. **No InterSystems object code in committed fixtures** (2026-11-30, from the 46.2 build). The 46.2 build captured the compiled object code of 6 system routines (about 265 KB) as offline fixtures. The repository is public. Owner: own classes only. Offline fixtures come from classes this repository authors, compiled on a throwaway. System routines are tested live only, in the armed gate on a throwaway. The unpushed commit that held the bytes is rewritten before any push. The spine records it as a Consistency Convention, "Fixtures captured from IRIS".

## Appendix — Change navigation checklist (record)

| Item | Status |
|---|---|
| 1.1 Triggering story | [N/A] owner request, not a story |
| 1.2 Core problem defined | [x] new requirement; the named command does not exist (R1) |
| 1.3 Evidence gathered | [x] Perplexity (two passes), snapshot grep, IRISDecomp notes and samples, six live probes |
| 2.1–2.5 Epic impact | [x] new Epic 46; no existing epic changes |
| 3.1 PRD | [!] FR167, FR168, FR166 amended (§4.4) |
| 3.2 Architecture | [!] AD-35 new, AD-33 note (§4.3) |
| 3.3 UX | [N/A] |
| 3.4 Other artifacts | [!] `sprint-status.yaml` (§4.2); docs move in the stories |
| 4.1 Direct adjustment | [x] viable, chosen |
| 4.2 Rollback | [N/A] |
| 4.3 MVP review | [N/A] |
| 4.4 Path selected | [x] direct adjustment |
| 5.1–5.5 Proposal components | [x] |
| 6.1–6.2 Review | [x] |
| 6.3 Owner approval | [x] 2026-11-29 |
| 6.4 `sprint-status.yaml` updated | [x] |
| 6.5 Handoff confirmed | [x] Planner and build orchestrator; no release until the owner says so |

### Probe record (2026-11-29, default profile, IRIS 2026.2 Build 221U)

All probes were read-only. Nothing was created on the instance.

| Probe | Result |
|---|---|
| `ZDUMP`, `ZDUMP "abc"`, `ZDUMP x`, `ZDUMP:1 x`, `ZDUMP (x)` | `<SYNTAX>` each |
| `ZDUMP ^rOBJ` against `ZQQQX ^rOBJ` | the same `<UNDEFINED> ^rOBJ` for both |
| `%ZLANGC00` | not present |
| `ZZDUMP "GARBAGE-DUMP-1234567890"` | works; text column mis-padded under captured output |
| `ZZDUMP $C(26085)_"a"` | `0000: 65E5 0061` |
| `ZZDUMP("x")` (no space) | `<SYNTAX>` |
| `^rOBJ` scan in `HSCUSTOM` | 32,441 entries; none with a `0` or `1` subnode; largest `%SYS.SHARDSRV`, 133,188 bytes |
| `%SYS.SHARDSRV` header | `… 14 00 0A 09 00 01 04 00 00 00 02 00 00 00 01 00 00 00 02 01 …`; four Zstandard frames, the first at byte 53 |
| `%apiOBJ` (30,148 bytes), `%Library.String.1` (104 bytes) | one frame at byte 29 |
| `$System.Util.Compress` | supports `zstd` (`irislib/%SYSTEM/Util.cls:303`); whether `Decompress` reads a bare frame is a 46.2 probe |
| Node `zlib.zstdDecompressSync` | present on Node 26.8.1 |
