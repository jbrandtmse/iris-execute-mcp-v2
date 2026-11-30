---
title: 'Story 46.1: Hex Dump of a Global Node'
type: 'feature'
created: '2026-11-29'
status: 'draft'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-46-context.md'
  - '{project-root}/_bmad-output/planning-artifacts/architecture/architecture-iris-execute-mcp-v2-2026-10-14/ARCHITECTURE-SPINE.md'
warnings: ['oversized']
deferred: []
---

<intent-contract>

## Intent

**Problem:** An agent cannot see the exact characters of a global node (control bytes, wide characters, `$list` and `$vector` internals) without permission to run code. `iris_global_get` returns the value as JSON text, which hides control characters and cannot show code units.

**Approach:** A new read-only `@iris-mcp/dev` tool, `iris_global_hexdump`. A new additive IRIS route, `GET /global/dump`, reads a bounded window of the node's value and **formats the hex dump on IRIS** in ZZDUMP's layout, returning the `dump` text with `$Data`, the full length, the wideness and whether the node held a `$vector`. The TypeScript side passes the text and fields through; it does not re-render.

**Decision (owner, 2026-11-29; resolves this spec's first plan halt):** the formatting runs on IRIS — option B. The owner's original request reads "do NOT rely on iris_execute_command ZZDUMP(...); implement the formatting server-side", and the approved proposal records "Hex dump formatting runs on IRIS (as the owner asked)". AD-12 now lists `GET /global/dump` as a recorded IRIS-side exception (spine, AD-12 Rule). The 46.2/46.3 object-code inspector still decodes in TypeScript (AD-35). Where it dumps decompressed bytes in this layout, a test pins its TypeScript rendering to this route's output for the same byte string. That seam belongs to 46.2: 46.1 ships no TypeScript formatter.

## Boundaries & Constraints

**Always:**
- The layout is ZZDUMP's, verified by probe (P1–P4 below). Narrow values get 16 characters per line with 2 uppercase hex digits each. Wide values (`$ZISWIDE` over the whole value) get 8 per line with 4 digits. Each hex group is followed by one space.
- The line label is the absolute character offset in uppercase hex, zero-padded to at least 4 digits and never truncated, then `": "`.
- The text column starts at column 62: the line is space-padded to 62 characters first. In the text column, codes 0–31 and 127–159 show as `.` and every other character shows as itself.
- Lines are joined with `\n`, with no leading or trailing newline. An empty window gives `dump: ""`.
- The route reuses `ValidateGlobalName` and `BuildGlobalRef` (Rule #47). It reads the node once, with `$Data(@ref)` and `$Get(@ref)`. It restores the namespace before any render and on every catch path, renders once per request, and sends errors through `SanitizeError`. It never uses `New $NAMESPACE`, and never wraps a method call in `$Get()` (AD-11, AD-13; Rules #7, #9, #15).
- A non-empty `$vector` is dumped as `$ZU(220,value,3)`, exactly as ZZDUMP does, with `vector: true`. `$IsVector("")` is 1, so the guard is `$IsVector(v) && (v '= "")` (P5).
- `offset` (integer ≥ 0, default 0) and `maxLength` (integer 1–4096, default 1024) are validated by zod and again by the route. A direct caller that gets either one wrong is refused. TypeScript always sends both explicitly (Rule #10).
- `iris_global_hexdump` declares `mutates: "read"` and all four hints: readOnly true, destructive false, idempotent true, openWorld false. Its scope is `NS`, its title is `Hex Dump Global`, it is in `developer` include and `core` exclude, and it is not in `TOOL_PAIRS` or `GOVERNANCE_BASELINE` (AD-4, AD-5, AD-7).
- The tool joins `DATA_POLICY_BLOCK_KEYS` directly after `iris_global_list`, and the as-of date moves to the implementation date (AD-26).
- The description says what the tool does and when to use it, names the ZZDUMP layout, the defaults and the ceiling, and states that the tool is enabled by default and turned off under `dataPolicy: block`. It never names a REST path.

**Never:**
- Change the four existing `/global` routes, their handler methods, or the `iris_global_get`/`set`/`kill`/`list` schemas and descriptions (AC 46.1.9, AD-33).
- Copy `ISCzzdump.inc`. It is a functional spec only (AD-12).
- Echo the node's value outside `dump`, or add a refusal code. IRIS errors pass through as `isError` text, as with `iris_global_get` (AD-31).
- Recapture the frozen SDK goldens, regenerate the governance baseline, or touch the IPM tree (`module.xml`, `ipm/src/**`, `preload/**`).
- Stop the shared IRIS instance, or deploy the changed classes to it. Live legs run on a throwaway.
- Dump locals, process-private globals, or anything other than one named node.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Narrow value | `^G="Hello, World!"` | `dump` equals the ZZDUMP capture `narrow-13`; `defined:true, dollarData:1, length:13, wide:false, vector:false, offset:0, returned:13, truncated:false` | none |
| Exact line | 16 ASCII chars | one line, text at col 62 = capture `narrow-16` | none |
| Multi-line | 43 chars | 3 lines = capture `narrow-43` | none |
| Control chars | `$C(0,1,9,10,13,27,31,32,126,127,128,159,160,255)_"z"` | `.` for 0–31/127–159; U+00A0 and U+00FF are shown as themselves (capture `control`) | none |
| Wide | `"A"_$C(233,8364,20013)_"BCDEFGHIJ"` | 8 per line, 4 digits, `wide:true` (capture `wide`) | none |
| Wide + control | `$C(8364,0,10,133,8232,65279)_"x"` | capture `wide-control` (U+2028 and U+FEFF are not `?1C`) | none |
| `$list` | `$LB(1,"ab",2.5)` | dumped byte for byte as a string (capture `list`) | none |
| `$vector` | 2-integer vector | 320 chars of `$ZU(220,v,3)`, `vector:true` (capture `vector`) | none |
| Empty / `$Data` 10 | `^G=""`, or a node with children only | `dump:""`, `length:0`, `returned:0`, `truncated:false`; `dollarData` 1 or 10 | none |
| Undefined | no node | `defined:false, dollarData:0, dump:"", length:0` (a normal response) | none |
| Truncated | 300 chars, `maxLength:32` | the first 2 lines of capture `narrow-300`; `returned:32, truncated:true`; the text summary names `offset=32` to continue | none |
| Offset ≥ 0x10000 | 65539 chars, `offset:65536` | the line label is `10000` and equals the matching line of capture `long-65539` | none |
| Offset past end | `offset` > `length` | `returned:0, dump:"", truncated:false` | none |
| Bad bounds | `maxLength:5000`, `offset:-1`, a non-integer | zod refuses with an MCP invalid-params error. Sent directly to the route, the same values are refused with an error envelope. | no read |
| `<PROTECT>` | least-privilege account, a database without read | `isError:true`; the text carries IRIS's `<PROTECT>` text through `SanitizeError` | nothing written |
| Bad name | `global:"1x"` | `isError:true` with the existing `Invalid global name` text | no read |

</intent-contract>

## Code Map

- `src/ExecuteMCPv2/REST/Global.cls` -- holds `GetGlobal` (l.14, the sibling to model on), `BuildGlobalRef` (l.257, Private, hardened in Story 36.4) and `ValidateGlobalName` (l.332, Private). The new `DumpGlobal` lives in this class so it can call both privately.
- `src/ExecuteMCPv2/REST/Dispatch.cls:34-37` -- the four `/global` routes. Add `/global/dump` GET after `/global/list`.
- `irissys/ISCzzdump.inc` -- the functional spec for the layout (read-only, never copied).
- `packages/iris-dev-mcp/src/tools/global.ts:23-89` -- `globalGetTool`, with its inline zod `global`/`subscripts`/`namespace` fields (l.29-41), its URL building (l.56-63) and its `IrisApiError` handling (l.74-87). No shared field helper exists yet.
- `packages/iris-dev-mcp/src/tools/sql.ts:383-384` -- the governed read-tool pattern (`scope:"NS"`, `mutates:"read"`).
- `packages/iris-dev-mcp/src/tools/index.ts:49-82` -- the tool array (32 entries).
- `packages/iris-dev-mcp/src/tools/presets.ts` -- `core.exclude` (l.64-83), `developer.include` (l.86-119), the rationale header (l.18-38) and the "32-tool" text (l.12, 14).
- `packages/shared/src/data-policy.ts:186-221` -- `DATA_POLICY_BLOCK_KEYS` (15 keys) and `DATA_POLICY_BLOCK_KEYS_AS_OF = "2026-11-26"`. `buildDataPolicyWarning` (l.283) derives the startup warning from it.
- `packages/iris-mcp-all/src/__tests__/data-policy-scope.ts` -- `DATA_POLICY_SCOPE_DATE` (l.23) and one row per tool (`iris_global_get` at l.108). The `"off"` rows must equal the constant.
- `scripts/lib/golden-sanctioned-changes.mjs` and `packages/iris-mcp-all/src/__tests__/fixtures/sdk-golden-sanctioned-changes.json` -- the ledger over the frozen goldens. Today `insert` is legal only on the handler `startup` section (l.171-178). The dev `main` session's `tools-list` row of `sdk-wire-golden.json` gains the new tool, and nothing else changes it (the `core-preset` session excludes the tool).
- `packages/iris-mcp-all/src/__tests__/story-43-4-sanctioned-golden-changes.test.ts:416-575, 959-1006` -- the per-sanction `shapes` registry and the check that every sanction id appears in the CHANGELOG entry headed `Story <n>:`.
- `packages/iris-dev-mcp/src/__tests__/global.test.ts` with `test-helpers.ts` (`createMockHttp`, `createMockCtx`, `envelope`) -- the unit-test pattern.
- `packages/iris-dev-mcp/src/__tests__/sql-privileges-live-gate.test.ts` -- the least-privilege live-gate precedent: a `liveGateTarget` arm, `throwawayEnvProblems`, the role recipe `%Development:U,<db resource>:R(W)` (l.203-205, 288), and cleanup with an "assert nothing left" check.
- `packages/iris-dev-mcp/scripts/prepublish-gate.mjs:79-130` -- `gateTestFiles`.
- `packages/iris-data-mcp/src/__tests__/fixtures/dispatch-routes-pre-44-1.txt` -- an existing route pin. Adding a route keeps it green.
- Count and doc pins that move. Re-derive the list with `rg` at implementation time:
  - dev package: `index.test.ts:23,77,84,86`, `presets.test.ts:56`;
  - suite totals 110 and 115: `readonly-hint-crosscheck.test.ts:234`, `story-43-3-confirmation-both-eras.test.ts:447`, `story-41-5-qa-preset-oracle.test.ts:109`, `story-39-6-qa-snapshot-cli.test.ts:158,322`, `story-42-10-snapshot-ledger-parity.test.ts:147`, `docs-prompt-sync.test.ts:127,138`;
  - `story-40-{1..5}-doc-claims.test.ts` ("All 32 tools", `(32)`, and the rollup row `| 20 | 12 | 0 | **32** | **33** |`);
  - the data-policy 15s: `story-45-5-doc-claims.test.ts:268`, `epic45-capstone-gate.test.ts:343`, `data-policy-scope.test.ts:38,166`, `story-45-4-block-seed-wire.test.ts:99,609` (one wire case per key), `story-45-7-doc-claims.test.ts:121,125`, `shared/.../governance-cli-universe.test.ts:541`, `data-policy-warning.test.ts:220`, `governance-data-policy-seed.test.ts`.
  - Leave `shared/.../tool-visibility-backcompat.test.ts:124` alone: it is a frozen Epic-30 snapshot.
- Docs:
  - `README.md:15,21,144,874-880` (the rosters table), `:890` (the payload table, guarded live by `docs-visibility-roster-sync.test.ts`), and `:902-977` (the 45.5 section: block list l.940, "(15 keys)" l.977);
  - `packages/iris-dev-mcp/README.md:35,50,217,1262,2097`;
  - `tool_support.md:25` ("(32)"), the row list ending at row 32, and `:409-423` (the PHI scope table and its date);
  - `packages/iris-mcp-all/README.md:34`, `docs/migration-v1-v2.md:11,29`.
- `packages/iris-mcp-all/src/__tests__/fixtures/tools-list-snapshot.json` -- append-only. Regenerate with `node scripts/gen-tools-list-snapshot.mjs --force`.
- `packages/shared/src/bootstrap-classes.ts` -- generated. `BOOTSTRAP_VERSION` is currently `1.3.0+13.864f12b75f7b`.

## Tasks & Acceptance

**Execution:**
- [ ] `src/ExecuteMCPv2/REST/Global.cls` -- add `ClassMethod DumpGlobal() As %Status`, modelled on `GetGlobal`. It reads `global`, `subscripts`, `namespace`, `offset` and `maxLength` and validates them: the name with `..ValidateGlobalName`, `offset ?1.N`, and `maxLength ?1.N` within 1–4096. A missing value gets the default (0 or 1024); a bad one gets a `$$$GeneralError` naming the parameter and its bounds. It then switches the namespace, builds the reference with `..BuildGlobalRef`, and reads `$Data(@ref)` and then `$Get(@ref)`. A non-empty `$vector` is converted. It then restores the namespace and takes the window `$Extract(v, offset+1, offset+maxLength)`. It renders `{dollarData, length, wide ($ZISWIDE over the whole value), vector, offset, returned, codes}`, where `codes` is each window character's `$Ascii` as 4 uppercase hex digits, concatenated. The four existing methods stay byte-identical. -- This is the thin, lossless route (AD-12; AC 46.1.3/46.1.5).
- [ ] `src/ExecuteMCPv2/REST/Dispatch.cls` -- add `<Route Url="/global/dump" Method="GET" Call="ExecuteMCPv2.REST.Global:DumpGlobal" />` directly after `/global/list`. -- The route is additive (AD-33, AD-35).
- [ ] `packages/shared/src/bootstrap-classes.ts` -- regenerate with `pnpm run gen:bootstrap` and record `BOOTSTRAP_VERSION` from `1.3.0+13.864f12b75f7b` to the new value in Design Notes. No roster change: no new class is added. -- Rules #18 and #24.
- [ ] `packages/iris-dev-mcp/src/tools/hex-dump.ts` -- new, pure, with no I/O. Export `HEX_DUMP_TEXT_COLUMN = 62` and `formatHexDump(codes: readonly number[], options: { wide: boolean; startOffset: number }): string`, implementing the Always rules. Non-ASCII characters in the source are written as `\u` escapes (Rule 14). -- One formatter; 46.2 reuses it for bytes.
- [ ] `packages/iris-dev-mcp/src/tools/global.ts` -- extract `globalNameField`, `globalSubscriptsField` and `globalNamespaceField`, export them, and use them in `globalGetTool`, whose output must stay byte-identical; the wire golden pins it. Add `globalHexdumpTool` (zod: `global`, `subscripts`, `namespace`, `offset`, `maxLength`). The handler always sends `offset` and `maxLength`, and sends `subscripts` only when it is non-empty, as get does. It parses `codes` into numbers and builds `structuredContent` `{dump, defined: dollarData>0, dollarData, length, wide, vector, offset, returned, truncated: offset+returned<length}`. The `content` text is a one-line summary (length, narrow or wide, the window, and on truncation `truncated — pass offset=<n> to continue`), a blank line, and then the dump. An `IrisApiError` becomes `Error dumping global '^<name>': <message>` with `isError:true`. Update the file header. -- AC 46.1.2/46.1.4 (Rule #47 reuse).
- [ ] `packages/iris-dev-mcp/src/tools/index.ts` and `presets.ts` -- append the tool at the end of the array. In presets, add it to `developer.include` and `core.exclude`, add a rationale line ("byte-level debugging, not the everyday loop"), and change the counts to 33. `core` stays at 15 runtime tools. -- AC 46.1.2, Rule #53.
- [ ] `packages/shared/src/data-policy.ts` -- insert `iris_global_hexdump` after `iris_global_list`, move `DATA_POLICY_BLOCK_KEYS_AS_OF`, and update the doc comment. Then update `data-policy-scope.ts` (an `"off"` row and the date) and every 15→16 pin listed in the Code Map, including a `story-45-4-block-seed-wire` case for the new key. -- AC 46.1.6.
- [ ] `scripts/lib/golden-sanctioned-changes.mjs` -- allow `op:"insert"` on a `wire` change whose row label is `tools-list` and whose pointer is `/result/tools/<index>` (0 ≤ index ≤ the length at that point). `new` must be one tool object, and the entry has no `old`. Every other insert stays refused. Update the CONTRACT header. In `sdk-golden-sanctioned-changes.json`, add one entry (id `46.1/insert/iris_global_hexdump@dev-main`, sanction `S-46.1-hexdump-tool`, story `46.1`, session `main`) whose `new` is exactly the tool's `tools/list` object from the built server. In `story-43-4-sanctioned-golden-changes.test.ts`, register the shape (count 1, wire, insert), and update any loader-contract test that asserted "insert only on startup" so it pins the new rule and both refusals: an insert outside `tools-list`, and an out-of-range index. -- Back-compat (AD-15): the frozen goldens are never edited.
- [ ] `packages/iris-dev-mcp/src/__tests__/hex-dump.test.ts` with `fixtures/zzdump-captures.json` and `fixtures/zzdump-capture-session.txt` -- capture each fixture from the real ZZDUMP with the command under Verification. Every fixture stores its ObjectScript expression, the code units IRIS reports (`$Ascii` of the dumped string, so the converted form for a vector), and the capture text between markers, UTF-8-decoded, with the one leading `\n` that ZZDUMP's first `!` writes removed. Nothing is hand-edited. A slice of a capture is stored with its line range. Test that `formatHexDump(codes)` equals each capture. -- AC 46.1.7, Rule #36.
- [ ] `packages/iris-dev-mcp/src/__tests__/global-hexdump.test.ts` -- with a mock HTTP client, test: the URL carries explicit `offset=0&maxLength=1024` and the resolved namespace; every matrix row's mapping (undefined, `$Data` 10, vector, truncated, offset past end); zod refusal of the bounds; the `IrisApiError` text; the annotations; and `mutates`. -- The handler contract.
- [ ] `packages/iris-dev-mcp/src/__tests__/global-routes-backcompat.test.ts` -- test that `Dispatch.cls` and the generated embed contain the four `/global` route lines verbatim, plus exactly one `/global/dump` route. The source text of `GetGlobal`, `SetGlobal`, `KillGlobal` and `ListGlobals` must equal their text at `05314f7c` (pin a sha256 captured from `git show 05314f7c:src/ExecuteMCPv2/REST/Global.cls`). -- AC 46.1.9, Rule #19.
- [ ] `packages/iris-dev-mcp/src/__tests__/global-hexdump-live-gate.test.ts` and `scripts/prepublish-gate.mjs` -- a live gate armed only by `IRIS_REQUIRE_LIVE`, which also requires `throwawayEnvProblems()` to be empty. It writes `^ZZ46HexGate` with the fixture values in USER and different values in HSCUSTOM, and asserts the dump equals the capture and that the two namespaces differ. It also runs the undefined, `$Data` 10, truncation and offset-past-end legs and a direct-route bad-bounds refusal. A least-privilege leg uses user `Qa461Lp` with role `Qa461Role` (`%Development:U` plus the USER database resource `:R`, no `%All`): USER reads succeed, and HSCUSTOM gives `isError` with `<PROTECT>`, with nothing changed. A get/set/kill/list leg shows the existing shapes unchanged. `afterAll` kills the globals, deletes the user and role, and asserts that nothing named `ZZ46HexGate`/`Qa461` is left. Add the file to `gateTestFiles`, with a comment naming what it writes. -- AC 46.1.8; Rules #26 and #34.
- [ ] Count, snapshot and docs -- move every pin listed in the Code Map: dev 32→33, server 33→34, suite 110→111 and 115→116, `developer` 82→83 and 87→88, the tool_support rollup row to `| 20 | 13 | 0 | **33** | **34** |`. Regenerate `tools-list-snapshot.json`. Re-measure with `pnpm measure:tools-payload` and transcribe the README payload table. In the dev README, add a table row and a details block (inputs, defaults, ceiling, response fields, "enabled by default; off under `dataPolicy: block`"). In `tool_support.md`, add row 33, the heading (33) and the PHI scope row and date. In the root README 45.5 section, add the block list entry and change "(15 keys)" to "(16 keys)". -- Rules #30, #43 and #51 (count mechanically).
- [ ] `CHANGELOG.md` and `.changeset/story-46-1-hex-dump-of-a-global-node.md` -- add a top entry `## [Unreleased] - Story 46.1: Hex Dump of a Global Node` that names `` `S-46.1-hexdump-tool` ``, the new tool, its default state and the `block` coverage. Add a changeset that bumps `@iris-mcp/dev` and `@iris-mcp/shared` `minor` and carries the same summary. -- Each story ships its own changeset; no release.

**Acceptance Criteria:**
- Given the probes P1–P7, when the spec is read, then each AC 46.1.1 question (a), (b) and (c) has a recorded answer with its capture command.
- Given the built dev server on the throwaway, when a real `IrisHttpClient` calls `iris_global_hexdump` for each fixture value stored in `^ZZ46HexGate`, then `structuredContent.dump` equals the committed ZZDUMP capture byte for byte in USER, and HSCUSTOM returns its own value's dump. This is the Integration AC: the consumer is the `iris_global_hexdump` handler, which reads `formatHexDump` and produces an observable `dump`.
- Given `dataPolicy: block` for a profile, when the server starts, then `iris_global_hexdump` is disabled there and the startup `[WARN]` line names it. Under `redact` it is listed among the covered tools that are enabled.
- Given no call to the new tool, when the wire-golden, handler-golden and tools-list-snapshot suites run, then every pre-existing byte is identical, and the only difference is the one sanctioned tools-list insert and the snapshot's `added` entry.
- Given a least-privilege account without read on HSCUSTOM's database, when it dumps a node there, then the result is `isError: true` carrying IRIS's `<PROTECT>` text, and nothing changed.
- Given `pnpm gen:governance-baseline:check` and `pnpm gen:ipm:check`, when they are run, then both pass with no file written.

## Spec Change Log

- 2026-11-29, plan stage (probe-driven amendments to `epics.md`, Rule 5 apply-and-report; the lead re-runs the epic-context pre-warm):
  - AC 46.1.3: "a 4-digit hex offset; control characters shown as `.`" became "a hex offset of at least 4 digits (...an offset from 0x10000 prints 5 or 6 digits); control characters (IRIS's `?1C` class: codes 0–31 and 127–159) shown as `.`; ... (column 62)". The reason is probes P3 and P6.
  - AC 46.1.4: "`defined` (`$Data`) ... `defined: 0`" became "`defined` (true when `$Data` > 0) and `dollarData` (0/1/10/11) ... plus `vector` ... `defined: false` and `dollarData: 0`". The reason is that `defined` is already the boolean `$Data > 0` in `iris_global_get` (`Global.cls:49`), and the Tool-results convention gives each field name one meaning. `vector` is P5.
- Proposed, pending the lead (see Auto Run Result): AC 46.1.3's "formats on the server" becomes "returns the window's code units losslessly; one TypeScript formatter renders the layout".
- 2026-11-29, lead (re-dispatch after the plan halt): **declined** the proposal above. The owner chose option B: formatting stays on IRIS, and AC 46.1.3 is unchanged in this respect. AD-12 gains the recorded exception, and the Frozen-goldens convention gains the tools-list `insert` row (spine, Rule 20). The intent's Approach is rewritten to match. Status is reset to `draft` for re-planning: the Code Map, Tasks, Matrix, Design Notes and Verification must move the formatter into `REST/Global.cls` (or a helper class it delegates to, named under Design Notes, with both bootstrap rosters updated if it is new, Rule #39). They must keep the oracle (Rule #36: IRIS's output equals real `ZZDUMP` for each fixture) and drop the TypeScript formatter and its offline tests. The probe results P1–P6 and the `epics.md` amendments to AC 46.1.3/46.1.4 stand.

## Review Triage Log

## Design Notes

**Probe results** (AC 46.1.1). All probes ran on the shared instance (IRIS for Health 2026.2 Build 221U), read-only, through a real terminal session: `docker exec -i iris-community-edition iris session IRIS -U HSCUSTOM < <session file>`, with `Do ##class(%SYS.NLS.Device).SetIO("UTF8")` first so that characters above U+00FF reach the capture. Without it the terminal's RAW table prints `?`. The scratch global `^ZZ46probe` was killed (`$D` = 0 afterwards). No Temp class was created.
- P1: each line is written as `!` and then the line, so the output starts with one newline. Through a pipe `!` is LF; a real tty writes CR LF. The text column is at character column 62: `"0000: "` plus 16×3 characters is 54, padded to 62.
- P2: an empty value writes nothing at all.
- P3: control characters are exactly codes 0–31 and 127–159 (`?1C`, all 301 codes probed). U+00A0, U+00FF, U+2028 and U+FEFF are printed as themselves.
- P4: wide lines put 8 codes of 4 digits on a line, and their text is also at column 62.
- P5: `$list` and numbers are dumped as plain strings. A non-empty `$vector` goes through `$ZU(220,v,3)`, which produces 320 characters for a 2-integer vector, identical when stored twice. `$IsVector(^G)` holds after the vector is stored. `$IsVector("")` is 1, which is why ZZDUMP guards with `x'=""`.
- P6: `$TR($J($ZHEX(65536),4)," ","0")` is `10000`, so labels grow past 4 digits.
- P7: the longest node is 3,641,144 characters, narrow or wide. One more character raises `<MAXSTRING>` on `Set`, so a longer node cannot exist. The route reads the whole node with one `$Get` (at most about 7 MB in the process) and returns only the window, so the response is bounded by `maxLength`.

**Defaults:** `maxLength` defaults to 1024 characters, with a ceiling of 4096. A full narrow window is about 20 KB of dump and a full wide one about 36 KB, both under the roughly 50 KB inline threshold of MCP clients.

**Governing ADs:**
- AD-4: `mutates:"read"` and truthful hints.
- AD-5: not in the frozen baseline.
- AD-7: presets.
- AD-11: one envelope, `SanitizeError`.
- AD-12: a thin handler; the layout is rendered in TypeScript, and the reference is a functional spec only.
- AD-13: namespace save and restore.
- AD-14: the embed is regenerated; the IPM tree is untouched.
- AD-15: back-compat is proven mechanically through the golden ledger.
- AD-26: `block` coverage.
- AD-31: IRIS's own `<PROTECT>` text, no pre-check.
- AD-33: an additive route.
- AD-35: the route is named. The rest of AD-35 binds 46.2's decoder.
- Conventions: Tool results (one name, one meaning), Error text, Live gates, Frozen goldens, and Live testing on a shared instance.

**Extend, don't copy (Rule 2):**
- `DumpGlobal` extends `GetGlobal`'s shape in the same class and reuses its validators.
- `globalHexdumpTool` reuses `globalGetTool`'s extracted fields. It does not change `set` or `kill`, because that is out of scope.
- `formatHexDump` has no sibling. It is the one ZZDUMP-layout implementation, and 46.2 extends it rather than copying it.

**Integration ACs, Consumes and Consumed-by:**
- Consumes: `ExecuteMCPv2.REST.Global` `ValidateGlobalName` and `BuildGlobalRef`, and `globalGetTool`'s field schemas.
- Consumed-by:
  - Story 46.2 imports `formatHexDump` (with `wide:false`) for the decompressed-payload and raw-byte dumps, pinned to this story's narrow captures. This is the Rule #52 seam: 46.1 owns the formatter and the captures, and 46.2 never reopens either.
  - Story 46.3's capstone `epic46-capstone-gate.test.ts` checks the hexdump against `zzdump-captures.json`. 46.3's method-block dumps also call `formatHexDump`.
- The in-story Integration AC is the live-gate row above.

**Ledger inbox:** none.

**Count note for the lead:** `docs-visibility-roster-sync.test.ts` re-derives the README roster and payload counts live, so this story must move the root README counts from 32 to 33. AC 46.3.7's "32 → 34" therefore lands as 33 → 34 in 46.3, with the same end state.

**Spine follow-up the lead owns (Rule 20):** the Frozen-goldens convention row gains "a wire entry can insert a new tool into a `tools-list` row (Story 46.1)", the same way it lists Story 44.4's startup insert.

## Verification

Closed-port env for every TypeScript command (written as `$CP` below): `IRIS_HOST=127.0.0.1 IRIS_PORT=1 IRIS_NAMESPACE=HSCUSTOM IRIS_HTTPS=false IRIS_TEST_HOST=127.0.0.1 IRIS_TEST_PORT=1`, with `IRIS_REQUIRE_LIVE` unset. Every call uses `timeout: 600000`.

**Commands:**
- (loop) `pnpm turbo run build` -- expected: exit 0.
- (loop) `pnpm run gen:bootstrap && git diff --stat packages/shared/src/bootstrap-classes.ts` -- expected: a second run produces no diff.
- (loop) `$CP pnpm --filter @iris-mcp/dev exec vitest run src/__tests__/hex-dump.test.ts src/__tests__/global-hexdump.test.ts src/__tests__/global-routes-backcompat.test.ts src/__tests__/global.test.ts src/__tests__/index.test.ts src/__tests__/presets.test.ts` -- expected: all green.
- (loop) `$CP pnpm --filter @iris-mcp/shared exec vitest run src/__tests__/data-policy-warning.test.ts src/__tests__/governance-cli-universe.test.ts src/__tests__/governance-data-policy-seed.test.ts src/__tests__/bootstrap.test.ts` -- expected: green.
- (loop) `$CP pnpm --filter @iris-mcp/all exec vitest run src/__tests__/story-43-1-sdk-wire-golden.test.ts src/__tests__/story-43-4-sanctioned-golden-changes.test.ts src/__tests__/story-43-1-sanctioned-wire-changes.test.ts src/__tests__/story-43-4-qa-sanctioned-wire.test.ts src/__tests__/tools-list-snapshot.test.ts src/__tests__/docs-visibility-roster-sync.test.ts src/__tests__/data-policy-scope.test.ts src/__tests__/story-45-5-doc-claims.test.ts src/__tests__/story-45-4-block-seed-wire.test.ts src/__tests__/readonly-hint-crosscheck.test.ts` -- expected: green.
- (loop) `pnpm gen:governance-baseline:check && pnpm gen:ipm:check && node scripts/gen-tools-list-snapshot.mjs --check` -- expected: pass, nothing written.
- (loop) Live, on a throwaway only. Never the shared instance (`localhost:52773`).
  1. `node scripts/throwaway-iris.mjs up --image <IRISHEALTH_COMMUNITY_IMAGE from that script> --namespace USER --host-port 52792 --state <scratchpad>/tw461.json`. First check that nothing listens on 52792.
  2. `node scripts/throwaway-iris.mjs exec --state <scratchpad>/tw461.json -- pnpm --filter @iris-mcp/dev exec vitest run src/__tests__/global-hexdump-live-gate.test.ts` -- expected: every leg passes, and the not-left check is clean.
  3. `node scripts/throwaway-iris.mjs down --state <scratchpad>/tw461.json`, then `docker ps -a --filter label=iris-mcp.owner=throwaway` -- expected: the header only.
- (once) `$CP pnpm --filter @iris-mcp/dev test` -- expected: green (about 6 min).
- (once) `$CP pnpm --filter @iris-mcp/shared test` -- expected: green.
- (once) `$CP pnpm --filter @iris-mcp/all exec vitest run --shard=1/3`, then `--shard=2/3`, then `--shard=3/3`, each its own call -- expected: green. The whole suite takes about 12.5 min, so it runs as 3 shards.

**Fixture capture (`zzdump-captures.json`):** `docker exec -i <container named explicitly> iris session IRIS -U USER < packages/iris-dev-mcp/src/__tests__/fixtures/zzdump-capture-session.txt`. The session file:
- starts with `Do ##class(%SYS.NLS.Device).SetIO("UTF8")`;
- per fixture, writes a marker, then `ZZDUMP <expr>`, then an end marker, plus a line of the `$Ascii` codes;
- ends with `Halt`.

It is read-only: ZZDUMP of literal expressions, and no global writes. The test comment and the JSON header record the command and `$ZV`.

**Shared surfaces:**
- the dev tool roster and presets (32→33, `developer` 82/87→83/88, `core` unchanged);
- the suite totals 110/115→111/116;
- `tools-list-snapshot.json`;
- `sdk-golden-sanctioned-changes.json` and the 43.4 shapes registry;
- `DATA_POLICY_BLOCK_KEYS` (15→16), its as-of date and the scope date;
- the README rosters, payload table and 45.5 block list;
- `tool_support.md`: the heading, rows, rollup row and PHI table;
- the `Dispatch` routes and the embed / `BOOTSTRAP_VERSION`;
- `gateTestFiles`;
- the CHANGELOG top entry.

Every test added or changed passes on a fresh environment, in either order.

**Planned mutations (Rule 19; the implement stage records the observed red):**
- 46.1.3: the text column at 61 → `hex-dump.test.ts` red.
- 46.1.4: `truncated` computed as `<=` → `global-hexdump.test.ts` red.
- 46.1.6: remove the key from `DATA_POLICY_BLOCK_KEYS` → `story-45-4-block-seed-wire` and `data-policy-scope` red.
- 46.1.7: drop the `?1C` 127–159 range → the `control` fixture red.
- 46.1.8: skip the vector conversion in `DumpGlobal` → the live gate's vector leg red (throwaway).
- 46.1.9: edit one character of `GetGlobal` → `global-routes-backcompat` red.
- 46.1.2: drop the explicit `maxLength` → the URL test red.

## Auto Run Result

Status: blocked
Blocking condition: intent gap: AC 46.1.3 contradicts AD-12. AC 46.1.3 (and the epic context's "hex-dump formatting runs on IRIS") requires the route to format the dump on the server. AD-12's Rule says a handler "returns raw data", and rendering on IRIS needs a recorded exception; the Diagram library is the precedent. None is recorded. Recommended amendment (option A, which this spec is planned on): reword AC 46.1.3 to "A new IRIS route (`GET /global/dump` in `REST/Global.cls`) returns the requested window of the node's value losslessly as raw data (each character's code as 4 hex digits), with `$Data`, the full length, `$ZISWIDE` over the whole value and whether it held a non-empty `$vector` (converted as ZZDUMP does). The tool renders ZZDUMP's layout in TypeScript, following `ISCzzdump.inc` as a functional spec: …(rest unchanged)…". Update the epic-46 context's split-of-work line to match. Option A answers both of the epic's reasons: IRIS still decides wideness, and hex code units survive JSON, whereas a lone surrogate does not survive as text. It also gives one formatter that 46.2 reuses (Rule 2) and offline oracle tests. Option B keeps formatting on IRIS: add the formatter behind `GET /global/dump` to AD-12's recorded IRIS-side exceptions, and reset this spec to `draft` for re-planning. Either way, before implementation the lead also adds the Frozen-goldens convention row for the wire tools-list `insert` (Design Notes, Rule 20). After the amendment, re-run the epic-46 context pre-warm, set this spec to `ready-for-dev` (option A), commit, and re-dispatch on the spec path.
