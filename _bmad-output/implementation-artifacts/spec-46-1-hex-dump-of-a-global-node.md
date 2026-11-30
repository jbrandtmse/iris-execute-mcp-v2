---
title: 'Story 46.1: Hex Dump of a Global Node'
type: 'feature'
created: '2026-11-29'
status: 'done'
baseline_revision: '09aa0bcfe11b7ec56b157b14d20700075beb4013'
baseline_commit: '0ee6de25469438e1fd574ff04762777c90b1cbf0'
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

- `src/ExecuteMCPv2/REST/Global.cls` -- holds `GetGlobal` (l.14-57, the sibling to model on: read params, `ValidateRequired`, `ValidateGlobalName`, `SwitchNamespace`, `BuildGlobalRef`, restore, one render, catch restores first), `BuildGlobalRef` (l.257, Private, hardened in Story 36.4) and `ValidateGlobalName` (l.332, Private). The new `DumpGlobal` and `FormatDump` live in this class, so both validators stay private and no new bootstrapped class (no roster change, Rule #39). File sha256 at `01d00cd44a28e52953befdd021ce735a308cbda5` (last changed at `8de37a3db2e7bc6cc30df79527e4bed02ca032d3`) is `72771ea0660af8c96c00274d46be858a43986ae695f2985640e4e75905741599`.
- `src/ExecuteMCPv2/Utils.cls:50-60` -- `SwitchNamespace` returns `ex.AsStatus()` on a failed switch, so a `<PROTECT>` raised at the switch reaches `SanitizeError` like one raised at the read.
- `src/ExecuteMCPv2/REST/Dispatch.cls:34-37` -- the four `/global` routes. Add `/global/dump` GET after `/global/list`.
- `irissys/ISCzzdump.inc:18-34` -- the functional spec for the layout (read-only, never copied): vector guard l.19, wideness over the whole value l.22, label `$TR($J($ZHEX(i),4)," ","0")` l.25, hex groups l.27, `?1C` to `.` l.28, `?62` text column l.30.
- `packages/iris-dev-mcp/src/tools/global.ts:23-89` -- `globalGetTool`, with its inline zod `global`/`subscripts`/`namespace` fields (l.29-41), its URL building (l.56-63), its pass-through of `response.result` as `structuredContent` (l.66-73) and its `IrisApiError` handling (l.74-87). No shared field helper exists yet.
- `packages/iris-dev-mcp/src/tools/sql.ts:383-384` -- the governed read-tool pattern (`scope:"NS"`, `mutates:"read"`).
- `packages/iris-dev-mcp/src/tools/index.ts:49-82` -- the tool array (32 entries).
- `packages/iris-dev-mcp/src/tools/presets.ts` -- `core.exclude` (l.64-83), `developer.include` (l.86-119), the rationale header (l.18-38) and the "32-tool" text (l.12, 14).
- `packages/shared/src/data-policy.ts:186-221` -- `DATA_POLICY_BLOCK_KEYS` (15 keys) and `DATA_POLICY_BLOCK_KEYS_AS_OF = "2026-11-26"`. `buildDataPolicyWarning` (l.283) derives the startup warning from it.
- `packages/iris-mcp-all/src/__tests__/data-policy-scope.ts` -- `DATA_POLICY_SCOPE_DATE` (l.23) and one row per tool (`iris_global_get` at l.108). The `"off"` rows must equal the constant.
- `scripts/lib/golden-sanctioned-changes.mjs` and `packages/iris-mcp-all/src/__tests__/fixtures/sdk-golden-sanctioned-changes.json` -- the ledger over the frozen goldens. Today `insert` is legal only on the handler `startup` section (l.171-178). The dev `main` session's `tools-list` row of `sdk-wire-golden.json` gains the new tool, and nothing else changes it (the `core-preset` session excludes the tool).
- `packages/iris-mcp-all/src/__tests__/story-43-4-sanctioned-golden-changes.test.ts:416-575, 959-1006, 1085-1108` -- the per-sanction `shapes` registry, the check that every sanction id appears in the CHANGELOG entry headed `Story <n>:`, and the malformed-entry test that today refuses "an insert elsewhere". The spine's Frozen-goldens row now sanctions one tools-list `insert` per new tool (lead, 01d00cd4).
- `packages/iris-dev-mcp/src/__tests__/global.test.ts` with `test-helpers.ts` (`createMockHttp`, `createMockCtx`, `envelope`) -- the unit-test pattern.
- `packages/iris-dev-mcp/src/__tests__/sql-privileges-live-gate.test.ts` -- the least-privilege live-gate precedent: the header (l.1-37), the `liveGateTarget` arm and `REQUIRE_LIVE` (l.54-61), `throwawayEnvProblems` loaded from the harness URL (l.84), `namespaceDatabaseResource()` (l.195-205, the sibling to extract), the role and user recipe (l.277-295) and cleanup with an "assert nothing left" check.
- `packages/iris-dev-mcp/src/__tests__/live-principal-helpers.ts` -- shared live-principal helpers (`isMissingUserError`); `namespaceDatabaseResource` moves here.
- `scripts/throwaway-iris.mjs` -- `up` / `exec` / `session` / `down` (contract l.14-50); `exec` sets `IRIS_REQUIRE_LIVE=1`, `IRIS_THROWAWAY`, `IRIS_HOST=127.0.0.1`; `session --namespace <NS> --script <file>` pipes a script into `iris session` (`docker exec -i`, so `!` is LF, P1). `IRISHEALTH_COMMUNITY_IMAGE` l.105.
- `scripts/ci-seed-throwaway.mjs` -- deploys the bootstrap embed (never `src/`) into an interoperability namespace and the `Tests`/`QAFixtures` docs. CI runs it, then `prepublish-dev`, on an IRIS for Health throwaway with `--namespace HSCUSTOM` (`.github/workflows/ci.yml:196-218`), so a file in `gateTestFiles` runs armed in CI.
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
- `packages/shared/src/bootstrap-classes.ts` -- generated (l.34 `BOOTSTRAP_VERSION = "1.3.0+13.864f12b75f7b"`). `scripts/gen-bootstrap.mjs:44-79` roster already lists `REST/Global.cls` and `REST/Dispatch.cls`: no roster change.

## Tasks & Acceptance

**Execution:**
- [x] `src/ExecuteMCPv2/REST/Global.cls` -- add two class methods; the four existing methods and both private helpers stay byte-identical.
  - `ClassMethod FormatDump(pValue As %String, pOffset As %Integer, pCount As %Integer, pWide As %Boolean) As %String` (public, pure, no I/O, no globals): dumps `$Extract(pValue, pOffset+1, pOffset+pCount)` in the intent's layout (`pWide` 8 per line / 4 digits, else 16 / 2). Each line's label is the hex of `pOffset + i` (absolute, so a window starting at `pOffset` puts its first line at that label); each hex group is followed by one space; the line is padded with spaces to 62 characters, then the text, where a `?1C` character becomes `.`. Lines joined with `$C(10)`; no leading or trailing newline; an empty window gives `""`. Built as a string, never with `Write` (the `?62` tab is not honored under redirection, AC 46.1.1). An independent implementation of the functional spec in `ISCzzdump.inc`, not a copy (AD-12).
  - `ClassMethod DumpGlobal() As %Status`, modelled on `GetGlobal`: reads `global`, `subscripts`, `namespace`, `offset`, `maxLength` from `%request.Data`; validates `ValidateRequired`, `..ValidateGlobalName`, then `offset` (empty → 0, else `?1.N`) and `maxLength` (empty → 1024, else `?1.N` and 1–4096). A bad bound renders `$$$ERROR($$$GeneralError, "Invalid offset '<v>': must be an integer >= 0")` / `"Invalid maxLength '<v>': must be an integer from 1 to 4096"` through `SanitizeError`, before any namespace switch or read. Then `SwitchNamespace`, `..BuildGlobalRef`, `Set tData = $Data(@tRef)`, `Set tValue = $Get(@tRef)`, restore the namespace; if `$IsVector(tValue) && (tValue '= "")` convert with `$ZU(220,tValue,3)` and set vector true; `tWide = $ZISWIDE(tValue)` over the whole value; `returned = max(0, min(maxLength, length - offset))`; render once `{dump: ..FormatDump(...), defined (boolean, tData > 0), dollarData (number), length, wide (boolean), vector (boolean), offset, returned, truncated (boolean, offset + returned < length)}` in that key order. Catch restores the namespace first and renders `SanitizeError(ex.AsStatus())`. -- AC 46.1.3/46.1.4/46.1.5 (AD-11, AD-12 recorded exception, AD-13).
- [x] `src/ExecuteMCPv2/REST/Dispatch.cls` -- add `<Route Url="/global/dump" Method="GET" Call="ExecuteMCPv2.REST.Global:DumpGlobal" />` directly after `/global/list`. -- The route is additive (AD-33, AD-35).
- [x] `packages/shared/src/bootstrap-classes.ts` -- regenerate with `pnpm run gen:bootstrap` and record `BOOTSTRAP_VERSION` from `1.3.0+13.864f12b75f7b` to the new value under Design Notes. No roster change. -- Rules #18 and #24.
- [x] `packages/iris-dev-mcp/src/tools/global.ts` -- extract `globalNameField`, `globalSubscriptsField` and `globalNamespaceField` (the exact zod chains at l.30-40), export them, and use them in `globalGetTool`, whose `tools/list` output must stay byte-identical (the wire golden pins it). Add `globalHexdumpTool`: name `iris_global_hexdump`, title `Hex Dump Global`, scope `NS`, `mutates: "read"`, the four hints, zod `{global, subscripts, namespace, offset: z.number().int().min(0).optional(), maxLength: z.number().int().min(1).max(4096).optional()}` with descriptions stating the defaults and the ceiling. The handler sends `global`, `subscripts` (only when non-empty, as get does), `namespace` (`ctx.resolveNamespace`), and always `offset` (default 0) and `maxLength` (default 1024) to `GET /global/dump`. `structuredContent` is the route's `result` unchanged (no re-render, no TS formatter). `content` is one summary line, a blank line, then `dump` (the blank line and dump omitted when `dump` is `""`). Summary, ASCII only (Rule 14): `^<global>[(<subscripts>)] in <ns>: <length> characters, <narrow|wide>[, $vector], $Data <dollarData>; showing <returned> from offset <offset>` plus `; truncated, pass offset=<offset+returned> to continue` when `truncated`. An `IrisApiError` becomes `Error dumping global '^<name>': <message>` with `isError:true`. Update the file header (five tools). -- AC 46.1.2/46.1.4 (Rule #47 reuse, Rule #10).
- [x] `packages/iris-dev-mcp/src/tools/index.ts` and `presets.ts` -- append the tool at the end of the array. In presets, add it to `developer.include` and `core.exclude`, add a rationale line ("byte-level debugging, not the everyday loop"), and change the counts to 33. `core` stays at 15 runtime tools. -- AC 46.1.2, Rule #53.
- [x] `packages/shared/src/data-policy.ts` -- insert `iris_global_hexdump` after `iris_global_list`, move `DATA_POLICY_BLOCK_KEYS_AS_OF`, and update the doc comment. Then update `data-policy-scope.ts` (an `"off"` row and the date) and every 15→16 pin listed in the Code Map, including a `story-45-4-block-seed-wire` case for the new key. -- AC 46.1.6.
- [x] `scripts/lib/golden-sanctioned-changes.mjs` -- allow `op:"insert"` on a `wire` change whose row label is `tools-list` and whose pointer is `/result/tools/<index>` (0 ≤ index ≤ the length at that point). `new` must be one tool object, and the entry has no `old`. Every other insert stays refused. Update the CONTRACT header. In `sdk-golden-sanctioned-changes.json`, add one entry (id `46.1/insert/iris_global_hexdump@dev-main`, sanction `S-46.1-hexdump-tool`, story `46.1`, session `main`) whose `new` is exactly the tool's `tools/list` object from the built server. In `story-43-4-sanctioned-golden-changes.test.ts`, register the shape (count 1, wire, insert), and update any loader-contract test that asserted "insert only on startup" so it pins the new rule and both refusals: an insert outside `tools-list`, and an out-of-range index. -- Back-compat (AD-15): the frozen goldens are never edited.
- [x] `packages/iris-dev-mcp/scripts/capture-zzdump-fixtures.mjs` -- new capture tool (Rule #36, Rule #55). Holds the fixture definitions `{id, setup, lines?}` (Design Notes table); `--state <file>` is required (a throwaway state file; there is no default target). It writes a session script to a temp file: `Do ##class(%SYS.NLS.Device).SetIO("UTF8")`, `Write "@@ZZ46 ZV ",$ZV,!`, then per fixture ONE line `Kill v <setup> Write !,"@@ZZ46 BEGIN <id>" ZZDUMP v Write !,"@@ZZ46 END <id>",! Set x=v If $IsVector(x),x'="" { Set x=$ZU(220,x,3) } Write "@@ZZ46 META <id> ",$Length(x),",",$ZISWIDE(x),",",($IsVector(v)&&(v'="")),!`, then `Halt`. It runs `node scripts/throwaway-iris.mjs session --state <file> --namespace USER --script <tmp>`, decodes the output as UTF-8, refuses any `\r`, and per fixture takes the text S between the BEGIN and END marker texts: S must start and end with `\n`; `dump` is S without them (`""` when S is `"\n"`). When `lines` is given it keeps only that 1-based inclusive range and records `lineRange`. It writes `src/__tests__/fixtures/zzdump-captures.json` `{capturedWith, zv, capturedAt, fixtures: [{id, setup, dump, length, wide, vector, lineRange?}]}` (2-space JSON, trailing newline) after parsing its own output back. Nothing in the JSON is hand-edited.
- [x] `packages/iris-dev-mcp/src/__tests__/fixtures/zzdump-captures.json` -- produced by the script above on the throwaway (command under Verification). -- AC 46.1.7; the shared oracle 46.2 and 46.3 pin to.
- [x] `packages/iris-dev-mcp/src/__tests__/global-hexdump.test.ts` -- offline, mock HTTP (`createMockHttp`, `createMockCtx`, `envelope`): the URL carries `offset=0&maxLength=1024` explicitly and the resolved namespace, and `subscripts` only when non-empty; a route `result` (taken from a capture, e.g. `narrow-300` truncated) passes through as `structuredContent` unchanged and the summary line names the window and `offset=32`; undefined (`defined:false, dollarData:0, dump:""`) gives a summary with no dump block; zod refuses `maxLength: 5000`, `maxLength: 0`, `offset: -1`, `offset: 1.5` with no HTTP call; `IrisApiError` gives the error text; annotations, title, scope and `mutates`. Plus a fixture-integrity block over `zzdump-captures.json` (the header carries `capturedWith` and `zv`; every full capture has `ceil(length / (wide ? 8 : 16))` lines with consecutive labels; every `dump` line of a narrow fixture has its text at index 62). The test header cites the capture command. -- The handler contract (AC 46.1.2/46.1.4) and fixture sanity.
- [x] `packages/iris-dev-mcp/src/__tests__/global-routes-backcompat.test.ts` -- test that `Dispatch.cls` and the generated embed contain the four `/global` route lines verbatim plus exactly one `/global/dump` route, and that the source text of `GetGlobal`, `SetGlobal`, `KillGlobal`, `ListGlobals`, `BuildGlobalRef` and `ValidateGlobalName` (each method's text from its doc comment to its closing brace) hashes to the sha256 values captured from `git show 01d00cd44a28e52953befdd021ce735a308cbda5:src/ExecuteMCPv2/REST/Global.cls` (the capture command in the test comment). A second block statically checks `DumpGlobal`'s source text for the REST rules: no `New $NAMESPACE`, no `$Get(` around a method call (Rule #15's grep `\$Get\([a-zA-Z_]+\.`), and the first statement of its `Catch` is `Set $NAMESPACE = tOrigNS`. -- AC 46.1.5/46.1.9, Rule #19.
- [x] `packages/iris-dev-mcp/src/__tests__/live-principal-helpers.ts` and `sql-privileges-live-gate.test.ts` -- move `namespaceDatabaseResource` into the helpers as `namespaceDatabaseResource(client, namespace)` and call it from the 45.1 gate unchanged in behaviour. -- Rule 2 (extend, don't copy).
- [x] `packages/iris-dev-mcp/src/__tests__/global-hexdump-live-gate.test.ts` and `scripts/prepublish-gate.mjs` -- the route oracle. Armed only by `IRIS_REQUIRE_LIVE`; every leg also requires `throwawayEnvProblems()` to be empty, else it skips with that reason before any request (the route exists only where the changed embed is deployed). Namespaces: `IRIS_NAMESPACE` (HSCUSTOM in CI and the local recipe; "NS1") and `USER` ("NS2"), both named explicitly. Setup as `_SYSTEM`, through the real `/command` route: for each capture, `Kill v <setup> Set ^ZZ46HexGate("<id>")=v` in NS1; in NS2, `^ZZ46HexGate("narrow-13")` holds the `narrow-16` value. Legs, all through `globalHexdumpTool.handler` with a real `IrisHttpClient`:
  - every full capture in NS1: `structuredContent.dump` equals the capture byte for byte, and `length`/`wide`/`vector` equal its META values; `surrogate` compares only the first 62 characters of each line (the hex column; see Design Notes);
  - `narrow-300` with `maxLength:32` equals capture lines 1-2 (`returned:32, truncated:true`), and with `offset:32, maxLength:32` lines 3-4;
  - `long-65539` with `offset:65520, maxLength:32` equals its captured `lineRange` (labels `FFF0` and `10000`);
  - NS2 `narrow-13` equals the `narrow-16` capture while NS1's equals `narrow-13` (the namespaces differ, Rule #34);
  - undefined `("absent")`, `$Data` 10 (`^ZZ46HexGate("parent","child")=1`, dumped at `"parent"`), offset past end (`narrow-13`, `offset:20`): the matrix values;
  - direct route (`client.get`) with `maxLength=5000`, `offset=-1`, `maxLength=1.5`: each an `IrisApiError` naming the parameter; through the handler, `global:"1x"` gives `isError:true` with the existing `Invalid global name` text;
  - `iris_global_get` / `set` / `kill` / `list` on a `^ZZ46HexGate("compat")` node return exactly their pre-story keys;
  - least privilege: role `Qa461Role` = `%Development:U,<namespaceDatabaseResource(NS1)>:R` (no `%All`, no NS2 database resource), user `Qa461Lp` with a random password. First, as `_SYSTEM`, assert the NS2 database resource's public permission (`GET /security/resource`) has no `R`, else fail naming it. As `Qa461Lp`: NS1 `narrow-13` dumps equal the capture; NS2 `narrow-13` gives `isError:true` whose text contains `<PROTECT>`; then as `_SYSTEM` the NS2 node still equals the `narrow-16` value. If the NS1 read needs `W` as well, use `:RW` and record it under Design Notes (still no NS2 resource, no `%All`).
  - `afterAll` kills `^ZZ46HexGate` in both namespaces, deletes the user and role (tolerating `isMissingUserError`), and asserts nothing named `ZZ46HexGate` (both namespaces) or `Qa461` (users, roles) is left. The header states the arming, the target, what it writes and the capture command. Add the file to `gateTestFiles` with a comment naming what it writes. -- AC 46.1.7/46.1.8 and the Integration AC; Rules #26, #34, #36, #59.
- [x] Count, snapshot and docs -- move every pin listed in the Code Map: dev 32→33, server 33→34, suite 110→111 and 115→116, `developer` 82→83 and 87→88, the tool_support rollup row to `| 20 | 13 | 0 | **33** | **34** |`. Regenerate `tools-list-snapshot.json`. Re-measure with `pnpm measure:tools-payload` and transcribe the README payload table. In the dev README, add a table row and a details block (inputs, defaults, ceiling, response fields, "enabled by default; off under `dataPolicy: block`"). In `tool_support.md`, add row 33, the heading (33) and the PHI scope row and date. In the root README 45.5 section, add the block list entry and change "(15 keys)" to "(16 keys)". -- Rules #30, #43 and #51 (count mechanically).
- [x] `CHANGELOG.md` and `.changeset/story-46-1-hex-dump-of-a-global-node.md` -- add a top entry `## [Unreleased] - Story 46.1: Hex Dump of a Global Node` that names `` `S-46.1-hexdump-tool` ``, the new tool, its default state and the `block` coverage. Add a changeset that bumps `@iris-mcp/dev` and `@iris-mcp/shared` `minor` and carries the same summary. -- Each story ships its own changeset; no release.

**Acceptance Criteria:**
- Given the probes P1–P7, when the spec is read, then each AC 46.1.1 question (a), (b) and (c) has a recorded answer with its capture command.
- Given a seeded throwaway running the regenerated embed and the fixture values stored in `^ZZ46HexGate`, when the `iris_global_hexdump` handler calls `GET /global/dump` through a real `IrisHttpClient`, then `structuredContent.dump` equals the committed ZZDUMP capture byte for byte for every fixture (hex column only for `surrogate`), the truncation and `0x10000` windows equal their capture slices, and USER returns its own value's dump. This is the Integration AC: consumer `iris_global_hexdump` reads the route and produces the observable `dump` and fields.
- Given the same throwaway, when the undefined, `$Data` 10 and offset-past-end nodes are dumped, then each is a normal response with the matrix values; and when bad bounds are sent straight to the route, then each is an error envelope naming the parameter and no read happens.
- Given `dataPolicy: block` for a profile, when the server starts, then `iris_global_hexdump` is disabled there and the startup `[WARN]` line names it; under `redact` it is listed among the covered tools that are enabled.
- Given no call to the new tool, when the wire-golden, handler-golden and tools-list-snapshot suites run, then every pre-existing byte is identical, and the only differences are the one sanctioned tools-list insert and the snapshot's `added` entry.
- Given a least-privilege account (`%Development:U` plus read on HSCUSTOM's database, no `%All`, no USER database resource), when it dumps a node in HSCUSTOM and then in USER, then HSCUSTOM returns the captured dump and USER returns `isError: true` carrying IRIS's `<PROTECT>` text, and the USER node is unchanged.
- Given the four existing `/global` routes and their handler methods, when `global-routes-backcompat.test.ts` runs, then the route lines and each method's source hash equal the pre-story revision.
- Given `pnpm gen:governance-baseline:check` and `pnpm gen:ipm:check`, when they are run, then both pass with no file written.

### Review Findings

Code review, 2026-11-29 (bmad-code-review, full mode; four layers delivered: blind-hunter, edge-case-hunter, verification-gap, acceptance-auditor). 28 raw findings, grouped to 11 entries (high 1, med 3, low 7); 14 rejected.

- [x] [Review][Patch] **HIGH: `iris_global_hexdump` declared no parent key (AD-4 Rule, Parent keys: "a new key that re-exposes an existing key's capability declares that key as its `parent`").** It reads the node values `iris_global_get` reads, so an operator who explicitly disabled `iris_global_get` found the capability still open. Fixed: `parent: "iris_global_get"` in `packages/iris-dev-mcp/src/tools/global.ts`; pinned by the parent-key block of `global-hexdump-governance.test.ts` (inherited denial with `inheritedFrom`, `configSource: "parent"`, an explicit own key still wins); the parent rosters in `sql-query-governance.test.ts`, `doc-edit-governance.test.ts` and `default-enabled-holders.test.ts` (`@iris-mcp/all`) moved; README Parent keys, dev README, `tool_support.md`, CHANGELOG and changeset say so. No default-wire byte moves (inheritance acts only on an explicit disable). [blind-hunter; fix-risk low]
- [x] [Review][Patch] **MED: `DumpGlobal`'s Catch path was never run live** (only a static first-line check). Fixed: live leg "an error IRIS raises during the read ..." (`subscripts: '""'` in NS2 raises `<SUBSCRIPT>` inside `$Data`; one sanitized error envelope, no `structuredContent`, and the next request dumps normally). [verification-gap + blind-hunter; fix-risk low]
- [x] [Review][Patch] **MED: "bad bounds are refused before any switch or read" had no test that could fail** (every bad-bound leg ran as `_SYSTEM` in NS1). Fixed: a static ordering check in `global-routes-backcompat.test.ts` and a live leg as `Qa461Lp` sending `maxLength=5000` for NS2 (must say `Invalid maxLength`, never `<PROTECT>`). [verification-gap; fix-risk low]
- [x] [Review][Decision] **MED: `S-46.1-hexdump-governance` (five `replace` entries on the discovery and governance-resource rows) has no recorded Lead decision**, while AD-15 requires one and the Frozen-goldens row sanctions only the tools-list insert; the old/new values differ only by the new key and `visibleTools` 33 to 34 (verified field by field). Ledgered `DW-797` decision-pending, `note=human=` for the Lead to record (Rule 20). [acceptance-auditor + verification-gap] — Resolved 2026-11-29 by the Project Lead (DW-797 closed): the spine's Frozen-goldens row now sanctions a new tool's governance-row `replace` entries under its own sanction id.
- [x] [Review][Patch] LOW: ACs with no `mutation:` line (the NS2 dump, the route's `offset` refusal, the offset-past-end clamp, `dollarData` 10/11): applied on a throwaway and recorded under Verification. [verification-gap]
- [x] [Review][Patch] LOW: AC 46.1.6 said the startup `[WARN]` line names the tool under `block`, where it is off: `epics.md` amended in place (Spec Change Log). [blind-hunter + acceptance-auditor + verification-gap]
- [x] [Review][Patch] LOW: docs gaps: root README payload sentence and "What the data policy covers" list, `docs/migration-v1-v2.md`, and the dev README now says `length`/`offset`/`maxLength` count the serialized form of a `$vector`; the not-covered list pin in `story-45-5-doc-claims.test.ts` moved with the README. [blind-hunter]
- [x] [Review][Patch] LOW: `vi.restoreAllMocks` sat in the handler `describe`, not the one whose test spies: moved. [verification-gap]
- [x] [Review][Patch] LOW: the invalid-params test drove SDK internals (`_requestHandlers`, a hand-built `extra`, Rule #54) and accepted any "invalid" text: now a real `Client` over `InMemoryTransport` (Rule #46), pinned to the captured shape (`isError`, `MCP error -32602: Input validation error: ...`, the parameter's path). [blind-hunter + acceptance-auditor]
- [x] [Review][Patch] LOW: the live gate sent `ping` and the version negotiation before its throwaway check: the check now runs first; the `prepublish-gate.mjs` roster comment no longer says the globals are written off a throwaway. [acceptance-auditor]
- [x] [Review][Patch] LOW: the 45.4 replay header said never to re-capture on a build carrying the story's change; it now states the additive-key exception and the field-by-field proof it needs (done for this story, Design Notes). [verification-gap]
- Rejected: `$DOUBLE`/numeric fixture (false: P5 probed numbers, and route and `ZZDUMP` both dump the string form); capture-script `lineRange` guard (low, guard for a fixed in-script fixture); "reads the node once" comment (low, the spec's own wording, and a comment change would move `BOOTSTRAP_VERSION`); the CHANGELOG warning claim under `core` (false: a hidden tool is not callable, so not named); the two warning assertions "that cannot fail" (false: they fail if the filter names off tools; membership is pinned elsewhere); the capture script has no test (already adjudicated); the default suite never runs the route (false: CI arms the gate through `gateTestFiles`, by the spec's design); the hand-counted mutation tally in the Auto Run Result and cycle log (a spec/cycle-log edit, for the lead: the implement list has 10, not 9); the gate skipping off a throwaway under `IRIS_REQUIRE_LIVE` (by design: the spec mandates the skip, and CI's live suite fails on an un-allowlisted skip); the `tool-visibility-backcompat.test.ts` pin edit (Design Notes record why; precedent 36.2/38.4/38.5/40.1); `FormatDump` resembling `ISCzzdump.inc` (by design: the Boundaries prescribe these expressions); AD-26's tool list in the spine (a lead spine edit, Rule 20).
- [x] [CI] gates (node 22.17.0 / 24.0.0 / 26.0.0), step `test @iris-mcp/data`: `packages/iris-data-mcp/src/__tests__/docdb-register.test.ts` > "Story 44.1 AD-33 -- the Dispatch UrlMap keeps every route and gains two" > "the only added route lines are the two /security/docdb routes" fails (`expected [ …(103) ] to deeply equal [ …(102) ]`), because the new `/global/dump` route line counts as an unexpected addition. Run https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/46373060915 at 091d7ba1; reproduced locally with `pnpm --filter @iris-mcp/data test` (closed-port env). The fix is test-only. Keep the 44.1 invariant: every pre-44.1 route is kept, in order, and the two `/security/docdb` lines are present. Add a named, story-attributed list of the route lines that later stories add (46.1: `  <Route Url="/global/dump" Method="GET" Call="ExecuteMCPv2.REST.Global:DumpGlobal" />`, copied from `Dispatch.cls`), so 46.2 extends it by one entry. The comparison excludes only those exact lines; any other unexpected line still fails. Then: add this file to the spec's `Shared surfaces:` line; run `pnpm --filter @iris-mcp/data test` green, plus admin, interop and ops (all four packages were never run in this story's Verification: add them as `(once)` lines); write a `mutation:` line (e.g. add a bogus route line to `Dispatch.cls` → this test red; revert).
- [x] [CI] throwaway job, step `suite prepublish-all` (run 46373060915, same run as the item above; its logs were not available until the run finished): `packages/iris-mcp-all/src/__tests__/story-40-4-qa-live-gate.test.ts` > row B > B1 fails `full: no tool or preset row was added: expected 34 to be 33`. The armed gate pins the advertised dev tool count per preset (`["full", 33, true], ["core", 15, false], ["developer", 33, true]`, line ~785). With `iris_global_hexdump` in `developer` and out of `core`, full and developer advertise 34 and core stays 15. Fix it test-only, the smallest honest way: either update the numbers with a one-line note that 46.1 added `iris_global_hexdump`, or derive full/developer from the dev package's tool roster plus the framework tool, so 46.2 does not repeat this. Then search EVERY armed live gate (`gateTestFiles` in each package's `scripts/prepublish-gate.mjs`, and the `@iris-mcp/all` prepublish gate) for any other pin of a dev tool count, preset size or tool roster, and fix those the same way. Verify on a throwaway, per the spec's live recipe: `node scripts/throwaway-iris.mjs up ...` on port 52792 (check it is free first), seed, then `node scripts/throwaway-iris.mjs exec --state <state> -- node scripts/ci-live-suite.mjs prepublish-all` (exactly as CI runs it; expect 0 failed, 0 unlisted skips), then `down`. Add that command to `## Verification` as a `(once)` live line, add the 40.4 gate file to `Shared surfaces:`, and write a `mutation:` line.

#### Rework re-review (2026-11-30, iteration 2 of 3)

Code review of `0ee6de25..HEAD` (bmad-code-review, full mode, full-opus; four layers delivered: blind-hunter, edge-case-hunter, verification-gap, acceptance-auditor). 13 raw findings, grouped to 3 entries (high 0, med 1, low 2); 6 rejected. Checklist: (1) the 44.1 UrlMap pin keeps every pre-44.1 route in order and still fails on any other line (confirmed fixed); (2) the armed 40.4 B1 still fails when a preset's advertised count leaves the dev roster, shown by a product-path mutation, and `core` stays the literal 15 (confirmed fixed); (3) DW-797 is ticked, matches spine line 801 (Frozen-goldens row) and is `resolved-by` in the ledger (confirmed).

- [x] [Review][Patch] LOW: B1's only recorded mutation changed the test's own expected value (`+ 1` dropped), not the code the gate guards (Rule #59). Closed in this pass: a preset-row mutation was applied on a throwaway, observed red and reverted, and recorded under Verification, "Observed mutations, CI re-review". [verification-gap; fix-risk low]
- [x] [Review][Patch] LOW: the `describe` of the 44.1 pin still read "gains two" while it tolerates the named later-story routes. Renamed to "... gains two, plus the named later-story routes" (`packages/iris-data-mcp/src/__tests__/docdb-register.test.ts:157`; nothing else references the title; file green, 30 passed). [blind-hunter; fix-risk low]
- [x] [Review][Defer] MED: the 46.2 spec adds `/routine/objcode` to `Dispatch.cls` but never names `docdb-register.test.ts` or `LATER_STORY_ROUTES`, and neither does `epic-46-context.md`, so 46.2 would repeat this story's `test @iris-mcp/data` red [spec-46-2 lines 91, 97, 203]. Deferred: in-epic, `routed owner=46-2-object-code-inspector-header-segments-and-payload` as DW-798. B1 needs nothing from 46.2 while `iris_routine_objcode` stays in `developer`. [blind-hunter; fix-risk low]
- Rejected:
  - Spec `status: 'done'` while the tracker says `review` (verification-gap, edge-case-hunter): false. This is the `bmad-build-auto` frontmatter contract; the tracker carries review state, and this review must not touch `status:`.
  - `baseline_commit` moved, `baseline_revision` differs from it, `review_loop_iteration` 0 against the cycle log's 1, and the iteration-1 triage row now contradicted (verification-gap, edge-case-hunter, blind-hunter): low. The lead sets `baseline_commit` to the rework baseline to scope this re-review, and the fix would edit the spec's frontmatter and triage log. Left for the lead.
  - `followup_review_recommended` set false drops the follow-up for the round-1 HIGH (edge-case-hunter): false. That flag came from implement-1 and was answered by QA, the full cr-1 review, and the lead's smoke (`parent_iris_global_get_inherited` refusal).
  - The iteration-1 Auto Run Result still says DW-797 is "unchanged" (edge-case-hunter, blind-hunter): low. It is that pass's record, the item itself is ticked with the resolution, and the fix would edit the spec.
  - Later CI steps never ran on 46.1's code (package smoke, ipm, launcher) and this is not recorded (blind-hunter): low. `ci-package-smoke` takes its count from the committed tools-list snapshot, and `gen-tools-list-snapshot.mjs --check` passes (116 entries). The launcher pins no dev tool. The layer's own 7 local checks passed, and CI on push belongs to the lead.
  - The Auto Run Result's "nine from the implement stage" should be ten, and the cycle log's `mutations=16` should be 17 (blind-hunter, Rule #51): real, but the fix edits the Auto Run Result and the cycle log, which this review may not edit. It was already handed to the lead at cr-1, so it is left for the lead.

## Spec Change Log

- 2026-11-30, lead (corrections from the rework re-review; Rule #51 recount): the implement stage demonstrated 10 mutations, not 9 (the list has 10), so the story total through the first review is 17, not 16. Rework 1's Auto Run Result note "DW-797 unchanged" is superseded: the Project Lead closed DW-797 (spine Frozen-goldens row). `baseline_commit` was moved to 0ee6de25 for the scoped rework re-review; `baseline_revision` (09aa0bcf) is rework 2's capture. Both are correct for their purpose.

- 2026-11-29, lead (CI rework iteration 2): the first fix (d97d4748, data UrlMap pin) is in, but the same red run also failed `suite prepublish-all` (the armed 40.4 B1 preset-count pin), whose log arrived after rework 1 was dispatched. A second `[CI]` item was added. The run is re-verified with the armed `prepublish-all` suite on a throwaway before any push.
- 2026-11-29, lead (CI rework iteration 1): CI run 46373060915 was red on `test @iris-mcp/data` (all 3 Node legs), classified `story` (first red commit is this story's, a pin it missed; no infra, no flake). The spec is re-opened with one `[CI]` task. Scope: that task only.

- 2026-11-29, plan stage (probe-driven amendments to `epics.md`, Rule 5 apply-and-report; the lead re-runs the epic-context pre-warm):
  - AC 46.1.3: "a 4-digit hex offset; control characters shown as `.`" became "a hex offset of at least 4 digits (...an offset from 0x10000 prints 5 or 6 digits); control characters (IRIS's `?1C` class: codes 0–31 and 127–159) shown as `.`; ... (column 62)". The reason is probes P3 and P6.
  - AC 46.1.4: "`defined` (`$Data`) ... `defined: 0`" became "`defined` (true when `$Data` > 0) and `dollarData` (0/1/10/11) ... plus `vector` ... `defined: false` and `dollarData: 0`". The reason is that `defined` is already the boolean `$Data > 0` in `iris_global_get` (`Global.cls:49`), and the Tool-results convention gives each field name one meaning. `vector` is P5.
- Proposed, pending the lead (see Auto Run Result): AC 46.1.3's "formats on the server" becomes "returns the window's code units losslessly; one TypeScript formatter renders the layout".
- 2026-11-29, lead (re-dispatch after the plan halt): **declined** the proposal above. The owner chose option B: formatting stays on IRIS, and AC 46.1.3 is unchanged in this respect. AD-12 gains the recorded exception, and the Frozen-goldens convention gains the tools-list `insert` row (spine, Rule 20). The intent's Approach is rewritten to match. Status is reset to `draft` for re-planning: the Code Map, Tasks, Matrix, Design Notes and Verification must move the formatter into `REST/Global.cls` (or a helper class it delegates to, named under Design Notes, with both bootstrap rosters updated if it is new, Rule #39). They must keep the oracle (Rule #36: IRIS's output equals real `ZZDUMP` for each fixture) and drop the TypeScript formatter and its offline tests. The probe results P1–P6 and the `epics.md` amendments to AC 46.1.3/46.1.4 stand.
- 2026-11-29, plan stage (re-plan, iteration 2): Code Map, Tasks, ACs, Design Notes and Verification re-derived for option B. `FormatDump` + `DumpGlobal` in `REST/Global.cls` (no new class, no roster change); the TS tool passes the route's `result` through; `hex-dump.ts`, `formatHexDump` and the `codes` field are gone. The oracle moved to the armed throwaway gate `global-hexdump-live-gate.test.ts` (route output vs committed ZZDUMP captures); captures are produced by `capture-zzdump-fixtures.mjs` on the throwaway via `throwaway-iris.mjs session`, never on the shared instance. Least-privilege leg re-aimed: readable NS1 = `IRIS_NAMESPACE` (HSCUSTOM, where the seed deploys and 45.1's recipe worked), refused NS2 = USER (on IRIS for Health 2026.2 `%DB_USER` has no public permission, read live via `iris_resource_list` on the shared `default` profile). Added a `surrogate` fixture (hex column only). The back-compat pin moved to revision `01d00cd44a28e52953befdd021ce735a308cbda5` (Global.cls unchanged since `8de37a3d`).
- 2026-11-29, code review (Rule 5 apply-and-report; QA's wording gap): AC 46.1.6 in `epics.md` read "The startup warning and the 45.5 README table name it", and this spec's AC read "under `block` ... the startup `[WARN]` line names it". Amended to: the startup warning names the tool wherever it is enabled under a covered policy, under the default `redact`, and under `block` only when an explicit governance key re-enables it. Reason: the 45.4 warning (`buildDataPolicyWarning`) lists the covered tools that are on; under `block` the tool is `GOVERNANCE_DISABLED` and naming it would be false. The implementation is right and unchanged; `global-hexdump-governance.test.ts` pins all three cases. This spec's AC line above is read with this amendment.

## Review Triage Log

### 2026-11-29 — Review pass
- verdicts: 27 findings — high 0, medium 5, low 19, false 3, maybe-false 0
- findings:
  - `[medium]` `[patch]` Blind: `tool_support.md` kept stale counts ("The 12 ExecuteMCPv2-backed tools", "85 of the 110 tools (77%)", "85 of 110") and `story-40-1-doc-claims` pinned the stale sentence — verified in the file; fixed to 13 / 86 of 111, the 40.1 assertion moved with it, and the 39.1/39.3/39.4 Total-row assertions moved to 86/111/116 (found by the full sweep).
  - `[low]` `[patch]` Blind: the root README "What it governs today" prose still said "as of 2026-11-26" while its anchor moved — date moved to 2026-11-29.
  - `[low]` `[patch]` Blind: the README payload paragraph quoted the old dev full figure (98,907, ~54%) beside the re-measured row — now 101,055, ~55% (core 45,835 unchanged).
  - `[low]` `[reject]` Blind: some test titles still say 110/115 while asserting 111/116 — cosmetic, assertions are right.
  - `[low]` `[reject]` Blind: no `%UnitTest` for `FormatDump` — the spec's Design Notes choose the armed live gate over the captures as the one oracle (two copies would drift); by design.
  - `[medium]` `[patch]` Blind: live gate leaves route branches uncovered (wide window, `$Data` 11, empty/omitted bounds, long offset) — added legs; see the verification-gap rows.
  - `[low]` `[patch]` Blind: gate oracle cannot vary when `IRIS_NAMESPACE` is `USER` — `beforeAll` now throws when NS1 equals NS2.
  - `[low]` `[reject]` Blind: a 19+ digit offset echoes a clamped `offset` — direct-route callers only (zod caps at 2^53-1); a live leg now pins "empty window, no error"; a different echo is not worth a branch.
  - `[low]` `[reject]` Blind: the tool description does not say `defined` is true for a `$Data` 10 node — the dev README documents it; the description is pinned in the golden ledger and snapshot, so a wording change costs more than it saves.
  - `[low]` `[patch]` Blind: `packages/iris-mcp-all/README.md` dev row does not name the new tool — added.
  - `[low]` `[reject]` Edge: zero-padded integer bounds (`offset=000...1`) misread by the length gates — the tool never sends padded numbers; a direct caller only; the fix adds guards for a case nobody meets.
  - `[low]` `[reject]` Edge: the huge-offset clamp echoes `999999999999999999` — duplicate of the Blind clamp row.
  - `[false]` `[reject]` Edge: `$Data` then `$Get` is not atomic — the spec mandates these two reads; IRIS has no cheaper atomic form, and a concurrent kill changes nothing the caller could not see a moment later.
  - `[false]` `[reject]` Edge: a lone or split surrogate in the text column — the known limit recorded in Design Notes ("Unpaired surrogates"); the hex is the authority and the `surrogate` fixture pins it.
  - `[low]` `[patch]` Edge: `methodText` loops forever when the source has CRLF line ends — now bounded and throws a named error.
  - `[low]` `[reject]` Edge: the handler throws on a 200 envelope with no `result` — the route always renders one and `iris_global_get` has the same shape; not reachable.
  - `[low]` `[reject]` Edge: the golden loader accepts a duplicate tool name on insert — the ledger entry is a reviewed file; a guard for a hand edit is not worth the branch.
  - `[low]` `[patch]` Edge: the "wide and $vector" test faked a shape the route cannot return (wide and vector together; Rule #54) — split into a wide test and a vector test, each from its real capture.
  - `[low]` `[reject]` Edge: claim about zero-padded bounds and two reads — duplicate of the two rows above.
  - `[medium]` `[patch]` Verification gap: nothing pins `DumpGlobal`'s use of `ValidateGlobalName`/`BuildGlobalRef` (a concatenated reference passes every leg) — a static check in the back-compat test, plus a live write-shaped-payload leg; both shown red by mutation.
  - `[medium]` `[patch]` Verification gap: route-side branches no test drives (omitted bounds, 4096 ceiling, long offset, wide window) — five live legs added; mutations below.
  - `[low]` `[patch]` Verification gap: ACs with no recorded `mutation:` line (zod bounds, undefined/`$Data` nodes, the loader's insert rule) — applied and recorded under Observed mutations.
  - `[medium]` `[patch]` Verification gap: stale `tool_support.md` counts and the stale 40.1 pin — duplicate of the first Blind row, same fix.
  - `[low]` `[patch]` Verification gap: the wide/vector fake — duplicate of the Edge row, same fix.
  - `[low]` `[patch]` Verification gap: `vi.spyOn` and the console mock leak out of the "bad bound" test — `afterEach(vi.restoreAllMocks)`.
  - `[low]` `[reject]` Verification gap: `capture-zzdump-fixtures.mjs` helpers have no test — its output is pinned by the fixture-integrity tests and the live gate; a one-shot tool.
  - `[false]` `[reject]` Intent audit: the default suite never executes the ObjectScript — the live gate is the route oracle by the spec's own design (Design Notes), armed in CI through `gateTestFiles`, and it was run green with mutations on a throwaway.

### 2026-11-29 — Review pass (CI rework, iteration 1)
- verdicts: 10 findings — high 0, medium 1, low 5, false 4, maybe-false 0 (rows merge duplicate sightings across layers)
- findings:
  - `[low]` `[patch]` Blind + Edge: the `it` title still said "only the two /security/docdb routes" while the test also tolerates the later-story lines — renamed to "... plus the named later-story routes".
  - `[medium]` `[patch]` Blind + Verification gap: the recorded mutation (a bogus route) does not exercise "each route a later story adds is present exactly once" — two mutations applied (line deleted, line duplicated), each red on that test only, recorded under Observed mutations, CI rework.
  - `[low]` `[reject]` Blind + Edge: later-story routes are not pinned to a UrlMap position — the 44.1 invariant is about the pre-44.1 routes' order, which is still enforced; `/global/dump` shares no prefix with any earlier route, so position cannot change dispatch; a position pin is a new guard for no reachable failure.
  - `[low]` `[reject]` Blind: the route line is hard-coded in the data package, coupled to the dev route — the 44.1 pin is a text pin on `Dispatch.cls` by design, and the dev back-compat test already pins the same line; sharing a constant across packages would add a dependency for one string.
  - `[false]` `[reject]` Blind: `review_loop_iteration` stays 0 and `baseline_commit` did not move — the counter is the build-auto repair loop's, not the lead's rework count, and `baseline_commit` records the story's first baseline; neither is a defect.
  - `[false]` `[reject]` Blind: the `(once)` tallies are hand-authored — re-run in this pass: data 232 passed / 2 skipped (12 files), admin 518 / 8 (36), interop 754 (30), ops 350 (20), each equal to the line.
  - `[false]` `[reject]` Blind: the `[CI]` item is ticked with no green CI run — the item's own acceptance is the local run plus the mutation; the lead owns the push and the CI run, and a fix cannot cite a run that has not happened.
  - `[low]` `[reject]` Edge: a sanity guard for an empty or duplicating `LATER_STORY_ROUTES` entry — a duplicate of a pre-44.1 line would turn the "exactly once" test or the pre-story comparison red; guard-only fix.
  - `[low]` `[reject]` Edge: exact-string matching is whitespace-brittle — fails safe (red, not silent); matches the file's existing style.
  - `[false]` `[reject]` Edge: a later-story line deleted passes the "only added" test — the new "present exactly once" test turns red (mutation recorded).
  - Intent alignment: descriptive report, no findings; it notes the pin reads `Dispatch.cls` text, which is the 44.1 pin's design and the live route is covered by the story's gate.

### 2026-11-30 — Review pass (CI rework, iteration 2)
- verdicts: 11 findings — high 0, medium 0, low 5, false 6, maybe-false 0
- findings:
  - `[low]` `[patch]` Blind, Edge, Gap: the B1 assertion text still read "no tool or preset row was added" for `full` and `developer`, which now pin "the whole roster plus the framework tool" — reworded in place (text only; the `expect` is unchanged; the unarmed file run still passes, 16 skipped).
  - `[low]` `[reject]` Blind, Edge: the derived `full`/`developer` count falls with a dropped tool — by the option the item itself offers ("derive ... so 46.2 does not repeat this"); a dropped tool is pinned by `index.test.ts`, the tools-list snapshot and `core` (a fixed 15), and a preset-row change still moves the wire count against the roster.
  - `[low]` `[reject]` Blind: `developer` is not derived from `toolPresets.developer` — `developer` equals `full` today and a divergence fails loudly with the two counts; a second derivation path would add logic to a count guard.
  - `[false]` `[reject]` Blind: the dist import fails with a raw module error when unbuilt — the case returns through `skipReason` first, and `staleDistReason(REPO_ROOT, "iris-dev-mcp")` (line 538) already covers that dist.
  - `[low]` `[reject]` Blind, Edge, Gap, Intent: the mutation proves the `+ 1` term, not a roster-versus-wire divergence — Rule 19 asks for one demonstrated mutation on the pinning test (it is recorded, red, restored); the pinned relation is exactly "wire count = roster + framework tool".
  - `[low]` `[reject]` Gap: `+ 1` is a hand-held constant for the framework tool — a second framework tool turns B1 red (loud), and the comment names it.
  - `[false]` `[reject]` Blind, Intent: the sweep of the other armed gates is not recorded — it is recorded in the Auto Run Result below; the Gap layer's own search of 59 files found no other pin.
  - `[false]` `[reject]` Blind: the `906 / 902` figures are hand-entered — they are the suite's own summary line from this pass's run.
  - `[false]` `[reject]` Gap: hermeticity — the import runs after the skip, builds nothing and depends on no other test.
  - `[false]` `[reject]` Gap: an unfailable assertion — a missing `tools` export is a `TypeError` (red).
  - `[false]` `[reject]` Intent: the live run exercises the wire path as before — descriptive, no defect; `core` stays an independent literal.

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

**Where the formatter lives:** `ExecuteMCPv2.REST.Global:FormatDump`, a public pure class method beside `DumpGlobal`, not a new helper class: the validators it is used with are private to this class, the class is already bootstrapped (no Rule #39 roster change), and the only caller is the route. Public so a later story can call it directly on a throwaway (`iris_execute_classmethod`) for a byte string without storing a global.

**Why the oracle is a live gate, not a `%UnitTest`:** the expected values are terminal captures that exist once, in `zzdump-captures.json`. A `%UnitTest` class would need a second copy of them in ObjectScript (two copies drift) and would skip the real HTTP and JSON transport. The armed gate reads the one JSON and drives the deployed route through the real client (Rule #59: red on the path it guards). It runs armed in CI (`prepublish-dev` on the seeded throwaway) and locally via the throwaway recipe under Verification; on any other target it skips with the `throwawayEnvProblems` reason, because the shared instance must not receive the changed classes.

**Fixture definitions** (in `capture-zzdump-fixtures.mjs`; `setup` leaves the value in local `v`):

| id | setup | lines |
|---|---|---|
| `narrow-13` | `Set v="Hello, World!"` | |
| `narrow-16` | `Set v="ABCDEFGHIJKLMNOP"` | |
| `narrow-43` | `Set v="The quick brown fox jumps over the lazy dog"` | |
| `narrow-300` | `Set v="" For i=0:1:299 { Set v=v_$C(33+(i#94)) }` | |
| `control` | `Set v=$C(0,1,9,10,13,27,31,32,126,127,128,159,160,255)_"z"` | |
| `wide` | `Set v="A"_$C(233,8364,20013)_"BCDEFGHIJ"` | |
| `wide-control` | `Set v=$C(8364,0,10,133,8232,65279)_"x"` | |
| `surrogate` | `Set v=$C(55357,56832,55296)_"x"` | |
| `list` | `Set v=$LB(1,"ab",2.5)` | |
| `vector` | `Set $VECTOR(v,1,"integer")=1,$VECTOR(v,2,"integer")=2` | |
| `empty` | `Set v=""` | |
| `long-65539` | `Set v="" For i=0:1:65538 { Set v=v_$C(65+(i#26)) }` | 4096-4097 |

If IRIS rejects a `setup` as written (e.g. the `$VECTOR` type name), the implement stage fixes the setup, not the capture, and the `vector` META must still read length 320 (P5).

**Unpaired surrogates (`surrogate` fixture):** the hex column is exact for every code unit. The text column of a lone surrogate (`D800`) is whatever IRIS's UTF-8 output and the client's decoder make of it, on the terminal capture and on the HTTP response alike, so only the first 62 characters of each line (label plus hex) are compared, and the response must be a normal one. Recorded as the known limit of a text-column transport; the hex is the authority.

**Stale pins found by the full sweep (not in the Code Map):** `story-39-1/39-3/39-4-doc-claims` (Total row 86/111/116), `ci-package-smoke` (dev 34 advertised), `qa-41-7-doc-links` (the `tool_support.md` anchors to the PHI scope heading moved to 2026-11-29), `tool-visibility-snapshot-drift` and its source `packages/shared/src/__tests__/pre-feature-tool-snapshot.ts` (dev 33, with the sanity count in `tool-visibility-backcompat.test.ts`), `validate-prompts` (112 known tool names) and `story-45-4-back-compat-baseline.json`. The last was recaptured on the current build with `STORY_45_4_CAPTURE`; a field-by-field diff of the committed baseline against the new capture shows only the new key and its derived values (`visibleTools` 33 to 34 on dev; governance key and source counts +1; the digests that cover the key set), and no call, refusal, audit or warning line differs.

**`BOOTSTRAP_VERSION`:** from `1.3.0+13.864f12b75f7b`; the implement stage appends the regenerated value to this line (it is a content hash, known only after `gen:bootstrap`). Implemented: `1.3.0+13.864f12b75f7b` to `1.3.0+14.d8510ee0a835` (`scripts/bootstrap-sequence.json` `{"sequence": 14, "hash": "d8510ee0a835"}`; a second `gen:bootstrap` is `Unchanged`).

**Governing ADs:**
- AD-4: `mutates:"read"` and truthful hints.
- AD-5: not in the frozen baseline.
- AD-7: presets.
- AD-11: one envelope, `SanitizeError`.
- AD-12: the recorded IRIS-side exception: `GET /global/dump` renders ZZDUMP's layout on IRIS; `ISCzzdump.inc` is a functional spec only; 46.2/46.3 TypeScript byte dumps are pinned to this route's output.
- AD-13: namespace save and restore.
- AD-14: the embed is regenerated; the IPM tree is untouched.
- AD-15: back-compat is proven mechanically through the golden ledger.
- AD-26: `block` coverage.
- AD-31: IRIS's own `<PROTECT>` text, no pre-check.
- AD-33: an additive route.
- AD-35: the route is named. The rest of AD-35 binds 46.2's decoder.
- Conventions: Tool results (one name, one meaning), Error text, Live gates, Frozen goldens, and Live testing on a shared instance.

**Extend, don't copy (Rule 2):**
- `DumpGlobal` extends `GetGlobal`'s shape in the same class and reuses `ValidateGlobalName`, `BuildGlobalRef` and the `Utils` validators.
- `FormatDump` has no sibling in the codebase; `ISCzzdump.inc` is a functional spec, not a sibling.
- `globalHexdumpTool` reuses `globalGetTool`'s extracted fields. It does not change `set` or `kill` (out of scope).
- The live gate reuses `namespaceDatabaseResource` (moved into `live-principal-helpers.ts`) and `isMissingUserError`.

**Integration ACs, Consumes and Consumed-by:**
- Consumes: `ExecuteMCPv2.REST.Global` `ValidateGlobalName` and `BuildGlobalRef`; `ExecuteMCPv2.Utils` `ValidateRequired`, `SwitchNamespace`, `SanitizeError`; `globalGetTool`'s field schemas.
- Consumed-by:
  - Story 46.2: its TypeScript renderer for decompressed-payload and raw-byte dumps (46.2 owns it; 46.1 ships no TypeScript formatter) is pinned to this route's output: offline against the narrow captures in `zzdump-captures.json`, and live by dumping the same byte string through `GET /global/dump` (or `FormatDump`) on a throwaway. Rule #52 seam: 46.1 owns the route, `FormatDump` and the captures; 46.2 never reopens them.
  - Story 46.3: method-block dumps use 46.2's renderer; the capstone `epic46-capstone-gate.test.ts` checks that renderer against `zzdump-captures.json` in the default suite, and its armed leg calls `iris_global_hexdump` live.
- The in-story Integration AC is the live-gate AC above.

**Ledger inbox:** none.

**Count note for the lead:** `docs-visibility-roster-sync.test.ts` re-derives the README roster and payload counts live, so this story must move the root README counts from 32 to 33. AC 46.3.7's "32 → 34" therefore lands as 33 → 34 in 46.3, with the same end state.

## Verification

Closed-port env for every TypeScript command (written as `$CP` below): `IRIS_HOST=127.0.0.1 IRIS_PORT=1 IRIS_NAMESPACE=HSCUSTOM IRIS_HTTPS=false IRIS_TEST_HOST=127.0.0.1 IRIS_TEST_PORT=1`, with `IRIS_REQUIRE_LIVE` unset. Every call uses `timeout: 600000`.

**Commands:**
- (loop) `pnpm turbo run build` -- expected: exit 0.
- (loop) `pnpm run gen:bootstrap && git diff --stat packages/shared/src/bootstrap-classes.ts` -- expected: a second run produces no diff.
- (loop) `$CP pnpm --filter @iris-mcp/dev exec vitest run src/__tests__/global-hexdump.test.ts src/__tests__/global-routes-backcompat.test.ts src/__tests__/global.test.ts src/__tests__/index.test.ts src/__tests__/presets.test.ts src/__tests__/global-hexdump-live-gate.test.ts src/__tests__/sql-privileges-live-gate.test.ts` -- expected: all green; both live gates skip (unarmed).
- (loop) `$CP pnpm --filter @iris-mcp/shared exec vitest run src/__tests__/data-policy-warning.test.ts src/__tests__/governance-cli-universe.test.ts src/__tests__/governance-data-policy-seed.test.ts src/__tests__/bootstrap.test.ts` -- expected: green.
- (loop) `$CP pnpm --filter @iris-mcp/all exec vitest run src/__tests__/story-43-1-sdk-wire-golden.test.ts src/__tests__/story-43-4-sanctioned-golden-changes.test.ts src/__tests__/story-43-1-sanctioned-wire-changes.test.ts src/__tests__/story-43-4-qa-sanctioned-wire.test.ts src/__tests__/tools-list-snapshot.test.ts src/__tests__/docs-visibility-roster-sync.test.ts src/__tests__/data-policy-scope.test.ts src/__tests__/story-45-5-doc-claims.test.ts src/__tests__/story-45-4-block-seed-wire.test.ts src/__tests__/readonly-hint-crosscheck.test.ts` -- expected: green.
- (loop) `pnpm gen:governance-baseline:check && pnpm gen:ipm:check && node scripts/gen-tools-list-snapshot.mjs --check` -- expected: pass, nothing written.
- (loop) Live, on a throwaway only. Never the shared instance (`localhost:52773`), never a tool's default target. Each step is its own foreground call.
  1. `lsof -nP -iTCP:52792 -sTCP:LISTEN` -- expected: empty (port 52792 is also named by another project's `ocutalon-slot-c` profile; if it listens, use 52793 after the same check, else stop).
  2. `node scripts/throwaway-iris.mjs up --image <IRISHEALTH_COMMUNITY_IMAGE from that script> --namespace HSCUSTOM --host-port 52792 --state <scratchpad>/tw461.json` -- expected: exit 0.
  3. (first pass, and only when the fixture definitions change) `node packages/iris-dev-mcp/scripts/capture-zzdump-fixtures.mjs --state <scratchpad>/tw461.json`, then `git diff --stat packages/iris-dev-mcp/src/__tests__/fixtures/` and `node -e "JSON.parse(require('fs').readFileSync('packages/iris-dev-mcp/src/__tests__/fixtures/zzdump-captures.json','utf8'))"` -- expected: the JSON is text, parses, and holds all 12 fixtures. The capture is read-only (ZZDUMP of locals).
  4. `node scripts/throwaway-iris.mjs exec --state <scratchpad>/tw461.json -- node scripts/ci-seed-throwaway.mjs` (after `pnpm turbo run build`; re-run after every `gen:bootstrap`) -- expected: exit 0, the embed deployed.
  5. `node scripts/throwaway-iris.mjs exec --state <scratchpad>/tw461.json -- pnpm --filter @iris-mcp/dev exec vitest run src/__tests__/global-hexdump-live-gate.test.ts` -- expected: every leg passes, none skips, and the not-left check is clean.
  6. `node scripts/throwaway-iris.mjs exec --state <scratchpad>/tw461.json -- pnpm --filter @iris-mcp/dev exec vitest run src/__tests__/sql-privileges-live-gate.test.ts` -- expected: green (the helper move changed nothing).
  7. `node scripts/throwaway-iris.mjs down --state <scratchpad>/tw461.json`, then `docker ps -a --filter label=iris-mcp.owner=throwaway` -- expected: the header only.
- (once) `$CP pnpm --filter @iris-mcp/dev test` -- expected: green (about 6 min).
- (once) `$CP pnpm --filter @iris-mcp/shared test` -- expected: green.
- (once) `$CP pnpm --filter @iris-mcp/data test` -- expected: green (CI rework; 12 files, 232 passed, 2 skipped).
- (once) `$CP pnpm --filter @iris-mcp/admin test` -- expected: green (36 files, 518 passed, 8 skipped).
- (once) `$CP pnpm --filter @iris-mcp/interop test` -- expected: green (30 files, 754 passed).
- (once) `$CP pnpm --filter @iris-mcp/ops test` -- expected: green (20 files, 350 passed).
- (once) Armed live suite, CI rework 2, on a throwaway only (`127.0.0.1:52792`, port checked free, then `down`; `docker ps -a --filter label=iris-mcp.owner=throwaway` printed the header only): `node scripts/throwaway-iris.mjs exec --state <state> -- node scripts/ci-live-suite.mjs prepublish-all` after `ci-seed-throwaway.mjs` -- expected: `0 failed`, `0 unlisted skips` (measured: 906 tests, 902 passed, 0 failed, 4 skipped, 0 unlisted skips (4 allowlisted); about 10.5 min).
- (once) `$CP pnpm --filter @iris-mcp/all exec vitest run --shard=1/3`, then `--shard=2/3`, then `--shard=3/3`, each its own call -- expected: green. The whole suite takes about 12.5 min, so it runs as 3 shards.

**Fixture capture (`zzdump-captures.json`):** `node packages/iris-dev-mcp/scripts/capture-zzdump-fixtures.mjs --state <throwaway state file>`, which drives `node scripts/throwaway-iris.mjs session --namespace USER` on that named throwaway (session shape under Tasks). Read-only: ZZDUMP of locals, no global writes. The JSON header and the test headers record the command and `$ZV`.

**Shared surfaces:**
- the dev tool roster and presets (32→33, `developer` 82/87→83/88, `core` unchanged);
- the suite totals 110/115→111/116;
- `tools-list-snapshot.json`;
- `sdk-golden-sanctioned-changes.json` and the 43.4 shapes registry;
- `DATA_POLICY_BLOCK_KEYS` (15→16), its as-of date and the scope date;
- the README rosters, payload table and 45.5 block list;
- `tool_support.md`: the heading, rows, rollup row and PHI table;
- the `Dispatch` routes and the embed / `BOOTSTRAP_VERSION`;
- `packages/iris-data-mcp/src/__tests__/docdb-register.test.ts` (the 44.1 UrlMap route pin: a named, story-attributed list of later-story route lines, `46.1` first);
- `packages/iris-mcp-all/src/__tests__/story-40-4-qa-live-gate.test.ts` (the armed 40.4 gate, row B1: the advertised `full` and `developer` counts follow the built dev package roster plus the framework tool; `core` stays 15);
- `gateTestFiles`;
- `live-principal-helpers.ts` (`namespaceDatabaseResource` moved; the 45.1 gate consumes it);
- the CHANGELOG top entry.

Every test added or changed passes on a fresh environment, in either order.

**Planned mutations (Rule 19; the implement stage records the observed red).** Route mutations need `gen:bootstrap`, a build and a re-seed (steps 4-5) per mutation, then the revert, regen and re-seed; confirm `git status --short` and `git diff --stat` match the pre-mutation state.
- 46.1.3: pad `FormatDump` lines to 61 → live gate (`narrow-13`) red.
- 46.1.7: treat only codes 0–31 as control in `FormatDump` → live gate `control` red.
- 46.1.3 (labels): pad the label with `$Extract` to exactly 4 digits → live gate `long-65539` red.
- 46.1.4: compute `truncated` with `<=` in `DumpGlobal` → live gate truncation leg red.
- 46.1.8: skip the vector conversion in `DumpGlobal` → live gate `vector` red; grant the role the NS2 resource → `<PROTECT>` leg red.
- 46.1.2: drop the explicit `maxLength` from the handler → `global-hexdump.test.ts` URL test red.
- 46.1.6: remove the key from `DATA_POLICY_BLOCK_KEYS` → `story-45-4-block-seed-wire` and `data-policy-scope` red.
- 46.1.9: edit one character of `GetGlobal` → `global-routes-backcompat` red.
- 46.1.5: add `New $NAMESPACE` to `DumpGlobal` → `global-routes-backcompat` REST-rules block red.

**Observed mutations** (implement stage, 2026-11-29). Route mutations were pushed to the throwaway (`127.0.0.1:52792`) as the changed `Global.cls` through the Atelier `PUT /doc` plus `POST /action/compile`, not through `gen:bootstrap` and a re-seed (the sequence file would otherwise count each mutation); each was reverted with the saved copy (`cmp` identical) and the final proof ran on a fresh throwaway seeded from the final embed.
- mutation: pad `FormatDump` lines to 61 -> `global-hexdump-live-gate` red, 14 tests (every narrow capture, `narrow-13` included, and the NS2 and `<PROTECT>` legs)
- mutation: treat only codes 0-31 as control in `FormatDump` -> `global-hexdump-live-gate` red: `control`, `wide-control`, `vector`
- mutation: label cut to exactly 4 digits (`$Extract(..., 1, 4)`) -> `global-hexdump-live-gate` red: `long-65539` (the `10000` label)
- mutation: `truncated` with `<=` in `DumpGlobal` -> `global-hexdump-live-gate` red, 14 tests (every full capture asserts `truncated:false`, and the undefined and `$Data` 10 legs)
- mutation: skip the vector conversion in `DumpGlobal` -> `global-hexdump-live-gate` red: `vector`
- mutation: grant the role the NS2 database resource -> `global-hexdump-live-gate` red: the `<PROTECT>` leg
- mutation: send `maxLength` only when given -> `global-hexdump.test.ts` red: the explicit-defaults URL test
- mutation: remove `iris_global_hexdump` from `DATA_POLICY_BLOCK_KEYS` (shared rebuilt) -> `data-policy-scope.test.ts` red (2 tests) and `story-45-4-block-seed-wire.test.ts` red (the wire cases of every covered-key leg)
- mutation: one character of `GetGlobal` changed -> `global-routes-backcompat.test.ts` red: the `GetGlobal` hash (and the embed-equals-source test)
- mutation: `New $NAMESPACE` added to `DumpGlobal` -> `global-routes-backcompat.test.ts` red: the REST-rules `never uses New $NAMESPACE` test

**Observed mutations, review pass** (2026-11-29). Route mutations pushed to a second throwaway (`127.0.0.1:52792`, removed afterwards) as a mutated `Global.cls` through Atelier `PUT /doc` and `POST /action/compile`, then the pristine source pushed back and the gate re-run green (31 of 31); TypeScript and loader mutations applied to the source and restored with `cmp`.
- mutation: remove `.min(0)` from the `offset` field in `globalHexdumpTool` -> `global-hexdump.test.ts` red: the bounds test and the MCP invalid-params test (AC 46.1.2, zod bounds)
- mutation: `defined` computed as `tData >= 0` in `DumpGlobal` -> `global-hexdump-live-gate` red: the undefined node and the write-shaped payload leg (AC 46.1.3, undefined node)
- mutation: default `maxLength` 1024 changed to 10 in `DumpGlobal` -> `global-hexdump-live-gate` red: the omitted-bounds defaults leg
- mutation: ceiling `> 4096` changed to `> 4999` in `DumpGlobal` -> `global-hexdump-live-gate` red: the `maxLength=4097` refusal leg
- mutation: `DumpGlobal` builds the reference by concatenation instead of `BuildGlobalRef` -> `global-hexdump-live-gate` red: the write-shaped payload leg (the side global is written), and `global-routes-backcompat.test.ts` red: the shared-builder check (and the embed-equals-source test)
- mutation: the loader's insert pointer pattern relaxed to `^/result/.*$` -> `story-43-4-sanctioned-golden-changes.test.ts` red: the malformed-insert test and the tools-list insert test (AC 46.1.5, loader rule)
- mutation: the loader's range check `index > tools.length` disabled -> `story-43-4-sanctioned-golden-changes.test.ts` red: the tools-list insert test (index one past the end)
- The startup `[WARN]` line and the `redact` listing derive from `DATA_POLICY_BLOCK_KEYS` (`buildDataPolicyWarning`); the earlier mutation that removes the key turns the wire and scope tests red, so no separate mutation applies.

**QA stage** (2026-11-29). Audit of AC 46.1.1-46.1.9 and every matrix row against the existing tests found each pinned; the gaps were the named (not count-only) governance and visibility declarations, the doc claims (Rule #30), and a `<PROTECT>` leg that asserted only a substring. Files added or changed:
- `packages/iris-dev-mcp/src/__tests__/global-hexdump-governance.test.ts` (QA): preset sides by name, not in `TOOL_PAIRS` or the frozen baseline, `mutates`/hints/`defaultEnabled`, the `block` key position and date, `dataPolicySeed`, and the startup warning (named under `redact`, absent where off, `from IRIS_GOVERNANCE` when re-enabled under `block`).
- `packages/iris-mcp-all/src/__tests__/story-46-1-doc-claims.test.ts` (QA): dev README row and details block, `tool_support.md` rows, the two README `block` lists equal to `DATA_POLICY_BLOCK_KEYS` in order, the count, the CHANGELOG entry and the changeset.
- `packages/iris-dev-mcp/src/__tests__/global-hexdump-live-gate.test.ts` (QA, one assertion added): the `<PROTECT>` refusal text now matches IRIS's captured text (`ERROR #5001: ObjectScript error: <PROTECT>SwitchNamespace`, through the tool's error lead) and carries no `structuredContent`.

**Observed mutations, QA stage** (2026-11-29, my own runs; TypeScript and doc mutations restored with `git checkout --`; route mutations pushed through Atelier PUT to a fresh throwaway on `127.0.0.1:52792` seeded from the final embed, the pristine source pushed back and the gate re-run 31 of 31, throwaway removed).
- mutation: `iris_global_hexdump` removed from `core.exclude` -> `global-hexdump-governance.test.ts` red: the preset-sides test (AC 46.1.2, Rule #53)
- mutation: `mutates: "write"` on the tool -> `global-hexdump-governance.test.ts` red (the classification test) and `global-hexdump.test.ts` red (the declarations test) (AC 46.1.2, AD-4)
- mutation: zod `maxLength` ceiling `.max(5000)` -> `global-hexdump.test.ts` red: the bounds test and the MCP invalid-params test (AC 46.1.2, bounds refused by zod)
- mutation: `iris_global_hexdump` dropped from the README's second `block` list -> `story-46-1-doc-claims.test.ts` red: the list-order test (AC 46.1.6 docs)
- mutation: `iris_global_hexdump` removed from `DATA_POLICY_BLOCK_KEYS` (source) -> `story-46-1-doc-claims.test.ts` red: the 16-key test and the stated-count test (AC 46.1.6)
- mutation: `FormatDump` pads to 61 -> live gate red: 14 tests, every narrow capture, `narrow-13` included (AC 46.1.3)
- mutation: `truncated` with `<=` in `DumpGlobal` -> live gate red: the full captures, the undefined and the `$Data` 10 legs (AC 46.1.4, truncation fields)
- mutation: `tWide = $ZISWIDE(<the window>)` instead of the whole value -> live gate red in exactly one test, the wide-window leg (wideness over the whole value, Boundaries; a narrow window of a wide value keeps 8 per line)
- Earlier-stage mutations for AC 46.1.5 (`New $NAMESPACE`), AC 46.1.9 (a character of `GetGlobal`), AC 46.1.8 (resource granted to the role), the `.min(0)` offset bound, and the vector/control-class/label legs stand as recorded above; not repeated here.
- `mutations_demonstrated=8` (QA stage, own runs).

**Observed mutations, code review** (2026-11-29). Route mutations pushed as a mutated `Global.cls` (edits inside `DumpGlobal` only) through Atelier `PUT /doc` and `POST /action/compile` to a throwaway (`127.0.0.1:52792`, seeded from the current embed, removed afterwards); the pristine source pushed back and the gate re-run 33 of 33. TypeScript and static mutations applied to the source and restored (`cmp` identical).
- mutation: `SwitchNamespace` call in `DumpGlobal` replaced by `Set tSC = $$$OK` -> `global-hexdump-live-gate` red: the NS2-returns-its-own-value leg and the `<PROTECT>` leg (Integration AC, two namespaces)
- mutation: the `offset` pattern widened to `.1"-"1.N` -> `global-hexdump-live-gate` red: `offset=-1 is refused` (AC 46.1.4 matrix, bad bounds at the route)
- mutation: `If tReturned < 0 Set tReturned = 0` removed -> `global-hexdump-live-gate` red: the offset-past-end leg and the 19-digit offset leg (matrix, offset past end)
- mutation: `dollarData` rendered as `(tData > 0)` -> `global-hexdump-live-gate` red: the `$Data` 10 and `$Data` 11 legs (AC 46.1.4, `dollarData`)
- mutation: the Catch renders `$$$OK` with `{}` instead of `SanitizeError(ex.AsStatus())` -> `global-hexdump-live-gate` red: the Catch-path leg (AC 46.1.5)
- mutation: the bounds block moved below the read -> `global-hexdump-live-gate` red: the least-privilege bad-bound-for-NS2 leg; and (source) `global-routes-backcompat.test.ts` red: the bounds-before-switch ordering test (AC 46.1.4, no read happens)
- mutation: `parent: "iris_global_get"` removed from `globalHexdumpTool` -> `global-hexdump-governance.test.ts` red: the parent-key declaration test and the inherited-denial test (AD-4 parent keys)
- mutation: zod `maxLength` ceiling `.max(5000)` -> `global-hexdump.test.ts` red: the invalid-params test, rewritten on a real `Client` (AC 46.1.2, refused by the MCP layer)

**Observed mutations, CI rework** (2026-11-29).
- mutation: a bogus `/global/bogus` route line added to `Dispatch.cls` after `/global/dump` -> `docdb-register.test.ts` red: "the only added route lines are the two /security/docdb routes plus the named later-story routes" (the later-story exclusion is exact lines only); `Dispatch.cls` restored (`git status` shows no change to it).
- mutation: the `/global/dump` line deleted from `Dispatch.cls` -> `docdb-register.test.ts` red: "each route a later story adds is present exactly once" (the only red test); `Dispatch.cls` restored from a saved copy (`git diff --stat -- src` empty).
- mutation: the `/global/dump` line duplicated in `Dispatch.cls` -> `docdb-register.test.ts` red: "each route a later story adds is present exactly once" (the only red test); `Dispatch.cls` restored (`git diff --stat -- src` empty).

**Observed mutations, CI rework 2** (2026-11-29, throwaway `127.0.0.1:52792`, removed afterwards).
- mutation: the derived count in B1 loses the framework tool (`roster.tools.length` instead of `+ 1`) -> `story-40-4-qa-live-gate.test.ts` armed on the throwaway, red: B1 `full: ... expected 34 to be 33` (the assertion text was reworded afterwards, the `expect` is unchanged; run with `-t B1`: 1 failed, 15 skipped); the file restored from a saved copy (sha1 `1ee94f00` before and after).

**Observed mutations, CI re-review** (2026-11-30, code review, throwaway `127.0.0.1:52792` seeded with `ci-seed-throwaway.mjs`, removed afterwards; `docker ps -a` printed the header only).
- mutation: `iris_global_hexdump` moved from `developer.include` to `developer.exclude` in `packages/iris-dev-mcp/src/tools/presets.ts`, then `pnpm --filter @iris-mcp/dev build` -> `story-40-4-qa-live-gate.test.ts` armed (`-t B1`), red: `developer: the advertised count is the whole package roster plus the framework tool (core: the pinned 15): expected 33 to be 34` (1 failed, 15 skipped; green before the mutation). This is the product path the gate guards: the preset row changes while the roster stays the same. The file was restored from a saved copy (sha1 `0f691381` before and after, `git status` clean), the dev package rebuilt, and B1 armed was green again.

**Matrix notes, QA.** The undefined node is pinned live as `defined:false, dollarData:0, dump:"", length:0` (a normal response) and offline through the handler. The AC 46.1.6 sentence "the startup `[WARN]` line names it" holds under `redact` (the line lists the enabled covered keys, `story-45-4-block-seed-wire.test.ts` and the new governance test); under `block` the tool is `GOVERNANCE_DISABLED` and the line is not written for a key that is off, by the 45.4 design, unless an explicit governance key re-enables it (then it is named `from IRIS_GOVERNANCE`).

## Auto Run Result

Status: done
Blocking condition: none

**Summary.** `iris_global_hexdump` (read, default-enabled, `developer` include / `core` exclude, `block`-covered) and its additive route `GET /global/dump`. `FormatDump` and `DumpGlobal` in `REST/Global.cls` render ZZDUMP's layout on IRIS; the tool passes the route's result through as `structuredContent` and adds one summary line. `BOOTSTRAP_VERSION` moved from `1.3.0+13.864f12b75f7b` to `1.3.0+14.d8510ee0a835`. The golden loader accepts one tools-list `insert` per new tool; the ledger carries `S-46.1-hexdump-tool` and, for the governance maps the new key enters, `S-46.1-hexdump-governance` (five `replace` entries; the frozen goldens are untouched).

**Files changed.**
- `src/ExecuteMCPv2/REST/Global.cls`, `Dispatch.cls`, `packages/shared/src/bootstrap-classes.ts`, `scripts/bootstrap-sequence.json`: the route, the formatter and the regenerated embed.
- `packages/iris-dev-mcp/src/tools/{global,index,presets}.ts`: the tool, shared input fields, roster and presets.
- `packages/shared/src/data-policy.ts` and `pre-feature-tool-snapshot.ts`: `block` key and the drift-gate snapshot.
- `scripts/lib/golden-sanctioned-changes.mjs`, `sdk-golden-sanctioned-changes.json`, the 43.4 shape tests: the tools-list insert rule and its ledger entries.
- `capture-zzdump-fixtures.mjs`, `zzdump-captures.json`: the ZZDUMP oracle, captured on a throwaway.
- `global-hexdump.test.ts`, `global-routes-backcompat.test.ts`, `global-hexdump-live-gate.test.ts` (31 armed legs; in `gateTestFiles`), `live-principal-helpers.ts`: tests.
- Count and doc pins across `iris-mcp-all`, `shared` and `iris-dev-mcp` tests; READMEs, `tool_support.md`, `docs/migration-v1-v2.md`, the PRD counts, `tools-list-snapshot.json`, `story-45-4-back-compat-baseline.json` (recaptured, see Design Notes), CHANGELOG and a changeset.

**Review.** 27 findings (medium 5, low 19, false 3). Patches applied: stale counts and anchors in `tool_support.md` and the README, the bounds and shared-builder checks, five new live legs (omitted bounds, `maxLength` 4097, a 19-digit offset, a wide window, `$Data` 11, a write-shaped payload), a NS1-differs-from-NS2 precondition, a CRLF-safe `methodText`, a real-shape fake, mock restore, the `iris-mcp-all` README row. Deferred: none. Rejected with reasons: see the Review Triage Log (cosmetic test titles, no `%UnitTest` by design, zero-padded and clamped direct-route bounds, the two-read race, surrogate text column, handler `result` guard, duplicate-tool insert guard, the untested capture helpers, the default suite not running ObjectScript).

**Follow-up review recommended: true.** First pass with 3 medium entries patched (docs counts, live-gate coverage, injection check). Unverified risk: the new live legs and the full-sweep pin fixes were exercised only by the author on one throwaway and the local default suite, not by a second reviewer or in CI.

**Verification.** Build green; `gen:bootstrap` idempotent; dev loop files green (both live gates skip unarmed); `shared` 2975 and `dev` 1624 passed; `@iris-mcp/all` shards 1 to 3 green after fixing the stale pins the first sweep found; `gen:governance-baseline:check`, `gen:ipm:check` and `gen-tools-list-snapshot.mjs --check` pass. Live on throwaways (`127.0.0.1:52792`, removed): the hexdump gate 31 of 31, the 45.1 SQL gate 17 of 17, including the least-privilege `<PROTECT>` leg. Mutations: nine from the implement stage and seven from the review pass (see `## Verification`), each red then restored.

**Residual risks.** The route mutations were pushed through Atelier PUT, not `gen:bootstrap` plus a re-seed. The ledger's `new` tool object is a copy of the built tool's `tools/list` entry, so a later description change must update it. `docs/epic-summary.md` still says "110 tools" (history document, not pinned).

**CI rework, iteration 1** (this pass only). Fixed the data-package 44.1 UrlMap pin (`packages/iris-data-mcp/src/__tests__/docdb-register.test.ts`, test-only): a named `LATER_STORY_ROUTES` list (`46.1` first) is excluded by exact line from the pre-44.1 comparison, the test is renamed to say so, and a new test requires each listed line exactly once in `Dispatch.cls`. Review: 10 findings, 1 medium and 1 low patched (title; two mutations recorded for the new test), 8 rejected with reasons (Review Triage Log); deferred none. `followup_review_recommended: false` (no high patched). Verification: `@iris-mcp/data` 232 passed / 2 skipped, admin 518 / 8, interop 754, ops 350, `@iris-mcp/all` shard 1/3 green (see below); mutation lines under Observed mutations, CI rework. Residual risk: CI on the pushed commit is the lead's to run; the open `[Review][Decision]` DW-797 is unchanged.

**CI rework, iteration 2** (this pass only). Fixed the armed 40.4 gate row B1 (`packages/iris-mcp-all/src/__tests__/story-40-4-qa-live-gate.test.ts`, test-only): `full` and `developer` now expect the built dev package roster length plus the framework tool (34 today), `core` stays the fixed 15, and the assertion text says so. Sweep: the `gateTestFiles` of the dev, admin, data and `@iris-mcp/all` prepublish gates hold no other pin of a dev tool count, preset size or roster (the remaining hits count interop tools, the 16-key data-policy list 46.1 already moved, or other things). Review: 11 rows from four layers, 1 low patched (assertion text), 10 rejected with reasons (Review Triage Log); deferred none; patched high 0, medium 0, low 1. `followup_review_recommended: false` (no high patched). Verification: armed `prepublish-all` on a throwaway (`127.0.0.1:52792`, removed, `docker ps -a` header only): 906 tests, 902 passed, 0 failed, 4 skipped, 0 unlisted skips (4 allowlisted), about 10.5 min; `@iris-mcp/all` shards 1/3, 2/3, 3/3 green; `@iris-mcp/dev` 1638 passed / 377 skipped; the gate file run unarmed after the text patch (16 skipped). Mutation: one line under Observed mutations, CI rework 2. Residual risk: the text patch was exercised unarmed only; CI on the pushed commit is the lead's to run.
