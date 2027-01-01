---
title: 'Story 46.4: One Vocabulary for the Two Inspection Tools'
type: 'refactor'
created: '2027-01-01'
status: 'done'
baseline_revision: '57692681941b43b575d673a82f71f3ae16d18cb0'
baseline_commit: '57692681941b43b575d673a82f71f3ae16d18cb0'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-46-context.md'
warnings: ['oversized']
deferred:
  - summary: >-
      The README payload table states other bytes for the `@iris-mcp/admin` and `@iris-mcp/data` rows than `pnpm measure:tools-payload` gives.
    evidence: |-
      Measured by the implement stage; this story does not touch those servers, and only their tool counts are test-pinned.
    location: >-
      README.md payload table
    severity: low
---

<intent-contract>

## Intent

**Problem:** `iris_global_hexdump` and `iris_routine_objcode` name the same window size differently, continue a cut dump differently, and some of their texts and two `method` answers are wrong or incomplete. Neither is released, so this can still change; after a release it cannot.

**Approach:** Rename the inspector's `maxBytes` to `maxLength`, add `nextOffset` to both dumps, correct the texts with the wording of W1 to W10 (Design Notes), and give the two `method` answers a way forward. TypeScript, tests, goldens and documents only.

## Boundaries & Constraints

**Always:**
- Use W1 to W8 verbatim.
- `nextOffset` is `offset + returned` of a cut dump, and absent when nothing was cut. It applies to the hex dump and to the payload window, the stored-bytes window of an undecodable routine included.
- Defaults, ceilings, list limits and every other existing field stay as they are.
- What cannot be read keeps its bytes (AD-35 point 3). With `method` and an unread method table, the response holds every code routine of the class with its payload window, and the reason.

**Never:**
- Change a `.cls` file, a route or its parameter `maxLength`, `objcode-decoder.ts`, `objcode-structure.ts`, `hex-dump.ts`, the bootstrap, the IPM tree, a governance key, a preset row, `DATA_POLICY_BLOCK_KEYS` or a count.
- Accept `maxBytes` as an alias, or mention it in a shipped document.
- Edit a frozen golden or a capture file.
- Contact the shared IRIS instance, do retro items 3 or 4, publish, or merge to `main`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Cut hex dump | `narrow-300`, `maxLength: 32` | the route's nine fields unchanged, then `nextOffset: 32` | none |
| Cut payload window | `ZZ46ObjFixture.Sample.1`, `maxLength: 32` | echo `maxLength: 32`; `truncated: true`, `nextOffset: 32`; the same for the window of an undecodable routine (`dumpOf: "stored"`) | none |
| Nothing cut, or window left out | a value that fits; `method` with everything read | no `nextOffset` key | none |
| `offset` skips entries | `Sample.1`, `offset` past the end | text `0 of 7 strings (7 skipped by offset)` | none |
| `method` | `Sample`, `method: "Greet"` | text `1 of 3 entries (the total counts all methods)`, and the same for `blocks`; `total` stays 3 | none |
| `method`, `offset` past its block | `ZZ46ObjStruct.Code` | text `0 of 110 blocks (the total counts all methods; 1 skipped by offset)` | none |
| `method` on `X.1` | `Sample.1`, `method: "Add"` | `methodFound: false`, reason W8 | not `isError` |
| `method` on a plain routine | `ZZ46ObjFixtureRtn` | today's reason | not `isError` |
| `method`, unread table | `Sample` with `payload[16] = 0` in `.0`, or `.0` cut to 40 bytes | `.0` and `.1`, each with its window; `methodReason` as today; `.1` `methodBlocks.decoded: false` with its reason; no `strings` | not `isError` |
| Old name | `maxBytes: 16` | ignored like any unknown key: 1024 is used and echoed | none |

</intent-contract>

## Code Map

**Every place that names the old input.** `R` = `git grep -n -I "maxBytes\|MAX_BYTES" -- . ':(exclude)_bmad-output' ':(exclude)packages/shared/src/audit.ts' ':(exclude)packages/shared/src/__tests__/audit.test.ts'`: 90 lines in 15 files at `0638cca0`. The audit files use an unrelated `maxBytes`; `_bmad-output` is history. Counts per file:
- `packages/iris-dev-mcp/src/tools/routine.ts` 16: `OBJCODE_DEFAULT_MAX_BYTES` `:225` (becomes `OBJCODE_DEFAULT_MAX_LENGTH`), `Request` `:411` and its users, description `:671, :676`, schema `:699`, handler, echo `:765, :778`. `BLOCK_BYTES_MAX` and `STRING_HEX_BYTES_MAX` keep their names.
- `packages/iris-dev-mcp/src/__tests__/`: `routine-objcode.test.ts` 19, `routine-objcode-dist-e2e.test.ts` 27, `routine-objcode-live-gate.test.ts` 7.
- `packages/iris-mcp-all/src/__tests__/`: `epic46-capstone-gate.test.ts` 1 (`:248`), `story-43-4-sanctioned-golden-changes.test.ts` 1 (`OBJCODE_SPEC.inputs`, `:664`), `story-43-4-qa-sanctioned-wire.test.ts` 2 (`:265, :267`), `story-46-2-doc-claims.test.ts` 2 (`:43, :51`), `story-46-3-doc-claims.test.ts` 1 (`:36`), `fixtures/sdk-golden-sanctioned-changes.json` 2, `fixtures/tools-list-snapshot.json` 2. `HEXDUMP_SPEC.inputs` already says `maxLength`.
- Documents: `packages/iris-dev-mcp/README.md` 7 (`:176, :994, :998, :1011, :1046, :1048, :1049`), `tool_support.md` 1 (row 34), `CHANGELOG.md` 1 (46.2 entry), `.changeset/story-46-2-object-code-inspector.md` 1.

**Code.** `routine.ts`: `OBJCODE_INFERENCE` `:235`, `ObjcodeRoutineOut` `:285`, `countText` `:488`, `partsText` `:514`, `inspectRoutine` `:543` (window; `isUnread` already keeps the window of a routine whose blocks were not read), `methodMissing` `:587`, the filter that drops the code routines `:638-643`, the tool `:656`. `global.ts`: `globalNamespaceField` `:36` (`routine.ts` already imports it), the tool `:389`, its handler `:453-466`.

**Tests that pin today's text or answers and must move:**
- `global-hexdump.test.ts:93-117`: `toEqual(result)` and the key list of a cut dump.
- `routine-objcode.test.ts`: `:228` (`0 of 7 strings`); `:444`, `:543`, `:670` (with `method` and an unread table only `.0` comes back); `:720` (description clause).
- `routine-objcode-dist-e2e.test.ts`: `:565-608` (back-compat proof: `nextOffset` when cut, `maxLength` in the key list); `:702-746` (`sectionsOf`, the headings of W7).
- `story-42-9-doc-claims.test.ts:220-223`: the payload row.

The old `inference`, parent and input-description texts are pinned only by the ledger and the snapshot.

**Goldens.** In the ledger, `46.1/insert/iris_global_hexdump@dev-main` (`:1546`) and `46.2/insert/iris_routine_objcode@dev-main` (`:2311`) hold the tools' `tools/list` objects in `new`. The file mixes `\u` escapes with literal characters, so parse-and-stringify changes other lines: edit the affected lines as text.

## Tasks & Acceptance

**Execution:**
- [x] Baseline, before the first edit -- build, then record what the built handlers return (Design Notes, Differential check). -- Rules #19, #36.
- [x] `packages/iris-dev-mcp/src/tools/global.ts` -- W1; W5 as one exported constant beside `globalNamespaceField`; `nextOffset` in `structuredContent` when `result.truncated`, and the summary built from it. -- AC 46.4.2, 46.4.3.
- [x] `packages/iris-dev-mcp/src/tools/routine.ts` -- the rename; `nextOffset` after `truncated` in the window; W2 to W6; `countText` by W7; `methodMissing` by W8; keep every routine when the class's method table was not decoded. -- AC 46.4.1 to 46.4.5.
- [x] `packages/iris-dev-mcp/src/__tests__/global-hexdump.test.ts`, `routine-objcode.test.ts`, `routine-objcode-dist-e2e.test.ts` -- move the pins; cover the matrix. Through the built server: paging the payload of `Sample.1` by `nextOffset` equals the payload; W8 (the route answers `classDefined: false` for `X.1`); the unread table (the file's `derived` map). Pin W2, W3, W4, and that both descriptions contain W5. -- Rules #19, #46.
- [x] `global-hexdump-live-gate.test.ts:247`, `routine-objcode-live-gate.test.ts` -- rename; the second `narrow-300` page uses the first one's `nextOffset`; W8 for `ZZ46ObjGate.Sample.1`. -- Live evidence.
- [x] `packages/iris-mcp-all/src/__tests__/epic46-capstone-gate.test.ts` -- rename; one case in H1 that pages `narrow-300` with `maxLength: 32` by `nextOffset` and gets the whole captured dump (the stub answers the capture's lines for the query's window); its line in the header. -- Integration AC.
- [x] Goldens -- the two ledger inserts, `OBJCODE_SPEC.inputs`, `story-43-4-qa-sanctioned-wire.test.ts`; then, on fresh builds, `node scripts/gen-tools-list-snapshot.mjs --force`. -- AC 46.4.7.
- [x] Documents by W9 and W10 -- dev README; `tool_support.md` (rows 33 and 34, the scope row, a `**Story 46.4 (2027-01-01)` note above the 46.3 note); `README.md` (payload row re-measured with `pnpm measure:tools-payload`, and its sentence); `CHANGELOG.md`; the 46.2 changeset; `.changeset/story-46-4-one-vocabulary.md` (`@iris-mcp/dev` minor); `packages/iris-dev-mcp/scripts/prepublish-gate.mjs:136` gains `ZZ46ObjGate.Wide`. -- AC 46.4.4, 46.4.6; Rules #30, #43, #51.
- [x] `packages/iris-mcp-all/src/__tests__/story-46-4-doc-claims.test.ts` (new, on the pattern of `story-46-3-doc-claims.test.ts`) -- pins the README and scope-row clauses of W9, the 46.4 CHANGELOG entry, no `Story 46.3` in the 46.2 entry, and that the gate's comment names every `ZZ46ObjGate.*` constant read from the live gate file. Move the pins of the 46.2, 46.3 and 42.9 doc-claims tests. -- AC 46.4.6.

**Acceptance Criteria:**
- Given the finished tree, when `R` runs, then it prints nothing, and each tool's `maxLength` states its unit (46.4.1).
- Given a cut dump of either tool, when a client passes `nextOffset` back until it is absent, then it has read every byte or character once (46.4.2).
- Given the built server and an MCP client, when it lists and calls the tools, then it sees W1 to W8 (46.4.3 to 46.4.5; Integration AC: consumer `epic46-capstone-gate.test.ts` continues a dump from `nextOffset` alone and gets the captured text).
- Given the documents, when `story-46-4-doc-claims.test.ts` runs, then each claim of AC 46.4.6 is there.
- Given every committed fixture (14 object-code, 12 ZZDUMP), when old and new responses are compared, then only the allowed differences appear; the snapshot differs in the two tools only; and no `.cls`, route, bootstrap, IPM, governance or preset file changes (46.4.7).

- [x] [Review] W3 (lead decision 2027-01-01): append to the `offset` input's description `; with 'method', the method's table row is shown whatever the offset`. Move the ledger insert, the snapshot, the pin and the README payload row with it.
- [x] [Review] DW-811: re-measure the `@iris-mcp/admin` and `@iris-mcp/data` rows of the README payload table with `pnpm measure:tools-payload`, and any total that sums them.

### Review Findings

First code review, 2027-01-01: four layers, all delivered; 20 raw findings (five of them on the two `[Review]` items above). A mutation of this review found one more gap (the last patch). 17 entries (0 high, 1 medium, 16 low): the two items and 8 patches, all applied; 7 rejected.

- [x] [Review][Patch] MED: with `method`, a class answer that has no `.0` says "'X' is a routine" and comes back with no bytes, and the W8 hint leads there (a hand-written routine `X.1` and no class `X`; seen live on a throwaway) -- AC 46.4.5, AD-35 point 3; fix-risk low [routine.ts, methodMissing and inspectRoutines]
- [x] [Review][Patch] LOW: the README says that `truncated` is true when the payload is longer than the window, which is false for the last page (W9: "when more follows"); the pin holds the wrong clause; fix-risk low [iris-dev-mcp/README.md, story-46-4-doc-claims.test.ts]
- [x] [Review][Patch] LOW: the inspector's description says that each list starts at `offset`; with `method` the table row does not (the same claim as W3); fix-risk low [routine.ts, description]
- [x] [Review][Patch] LOW: "neither tool is released yet" is in two texts that ship with the release; fix-risk low [CHANGELOG.md, .changeset/story-46-4-one-vocabulary.md]
- [x] [Review][Patch] LOW: the CHANGELOG says "the input and the echo ... as in `iris_global_hexdump`", which has no echo of `maxLength`; fix-risk low [CHANGELOG.md]
- [x] [Review][Patch] LOW: no test sees `nextOffset` on a cut window that is kept with `method`; fix-risk low [routine-objcode.test.ts]
- [x] [Review][Patch] LOW: six pins have no `mutation:` line (W4, the unit of the hex dump's `maxLength`, the stored-bytes window, the bounds of W8, two README clauses); fix-risk low [this spec, Verification]
- [x] [Review][Patch] LOW: no test sees that the method's table row ignores `offset`, which W3 now states; fix-risk low [routine-objcode-dist-e2e.test.ts]

Rejected:
- `low`, by-design: with `method`, a `.2` block list says "the total counts all methods" and counts the blocks of `.2` only. W7 is the required text, and the heading names the routine.
- `low`, by-design: the W8 hint says `X`, not `X.cls`. W8 and AC 46.4.5 name the class; where a routine `X` exists too, the next answer says to pass `X.cls`.
- `low`, by-design: W1 and W6 say "when the value (payload) is longer". Required text; the `truncated` field and the README are exact.
- `low`, by-design: the 46.1 release notes do not name `nextOffset`. W10 does not list them, they stay true, and the 46.4 entry names the field.
- `low`, wontfix-accepted: the `method` input does not say that an unread table returns every code routine. The description says that an unread part comes beside the payload dump, and the answer says it.
- `low`, wontfix-accepted: no test compares the payload bytes of the README with a measurement. The README says so; a pin on every server would make each description change edit that table.
- `low`, the fix edits this spec: the loop command of AC 46.4.7 has no revision, so it passes on committed changes. Run against the baseline in this review instead (Verification, review pass).

## Spec Change Log

- 2027-01-01, code review: W3 has its clause. W6 states the same exception in the tool's description, where the same claim stood; this goes past the lead's W3 decision, so it is reported. W9: `truncated` in the same words for both dumps, and the case of a class answer without `.0`. Matrix row added by the review, outside the contract block: `method` on a name that only hand-written routines `X.1` to `X.15` answer for (the route says `resolvedAs: "class"`, no `.0`) gives `methodReason` `'X' has no '.0' with object code, so there is no method table to read` and each routine with its window.
- 2027-01-01, lead (after the build): W3 said that the method table starts at `offset`, which is false with `method`. W3 gains one clause; it is a `[Review]` item.
- 2027-01-01, plan stage (Rule 5, apply and report; `epics.md` amended, so the lead re-runs the epic-context pre-warm). AC 46.4.3 had both the `offset` and the `maxLength` input say that they apply to the method table, the strings and the method blocks. `maxLength` has no effect on the table or the strings (`routine.ts:428-470`, fixed limits of 64), so the text would be false. Now `offset` applies to all three and `maxLength` also limits the method blocks. The intent, "the texts say what the tools do", is unchanged.

## Review Triage Log

### 2027-01-01 — Review pass
- verdicts: 17 findings — high 0, medium 0, low 9, false 7, maybe-false 1
- findings:
  - `[low]` `[reject]` edge: with `method`, the `offset` input description (W3) says the method table starts at `offset`, but the method's row is not paged — true; W3 is required verbatim, so the fix is to this spec. Recommended amendment: append "with 'method', the method's row is not paged" to W3.
  - `[low]` `[patch]` blind: the same claim in the dev README input paragraph, against its own `method` bullet — patched: "(with `method`, not to the method's row)". The schema text is the row above; the tool description's "each list and block dump starts at it" is outside W6 and unchanged.
  - `[low]` `[reject]` blind: the `method` input and tool descriptions do not say that an unread table returns every code routine — the response itself says it (`methodReason`, each window), and a text change would move the goldens past W6.
  - `[low]` `[patch]` blind: the "one list at a time" warning does not name the window's `nextOffset` — patched: one sentence in the dev README "Limits and paging".
  - `[low]` `[patch]` blind: the cached-query residual is only in `tool_support.md`; the CHANGELOG entry omits the AC 46.4.6 change — patched: one clause in the inspector's "Default state" paragraph of the dev README and one CHANGELOG bullet.
  - `[false]` `[reject]` blind: paging a class by `nextOffset` is untested and unexplained — every cut window of one response has the same `nextOffset` (`offset` plus `maxLength`), and a finished routine returns an empty window, so following any of them reads each byte once.
  - `[low]` `[reject]` blind: the old-name test builds `maxBytes` from two parts, so `R` does not find it — deliberate and commented; `R` and the matrix row are both kept, and the alternative edits this spec.
  - `[low]` `[patch]` gap: the scope-row pin "`block` leaves it on" was satisfied by the older sentence of the same row — patched: the pin is now joined to the owner's decision; observed red.
  - `[low]` `[patch]` gap: some pins had no `mutation:` line — patched: mutations run and recorded.
  - `[false]` `[reject]` gap: the changeset case passes when the file is absent — `changeset version` consumes it at the release (Story 42.1's rule).
  - `[false]` `[reject]` gap: `(once)` lines not run and `Status: ready-for-dev` — both are the order of this run; they are done before the commit.
  - `[false]` `[reject]` intent: the hex dump does not echo `maxLength` — the contract keeps the route's nine fields.
  - `[maybe-false]` `[reject]` intent: a class response with no `.0` and `method` keeps no window — unchanged by this story, and `low` if true; settling it needs a compiled class with object code but no `.0`.
  - `[false]` `[reject]` intent: the capstone stub computes the page fields itself — the real route's `nextOffset` paging is in `global-hexdump-live-gate`.
  - `[false]` `[reject]` intent: the undecodable window is tested at `maxLength` 64, not 32 — the same code path; the size does not change it.
  - `[false]` `[reject]` intent: the old-name case depends on the server dropping undeclared keys — that is the matrix row's "ignored like any unknown key".
  - `[low]` `[reject]` intent: the documents are pinned by clauses, not every stated fact — the spec pins the quoted parts.

## Design Notes

**Exact wording** (`...` is unchanged text):

- **W1, hexdump description.** `... the response says truncated and gives nextOffset, the 'offset' to pass to continue. ` in place of `... says truncated and the offset to continue from. `. Last line: `Read-only; enabled by default and turned off under dataPolicy: block. ` + W5.
- **W2, `inference`.** `... it may differ on other versions, and in the header and the segment list, bytes whose meaning is not known are returned as unknown.`
- **W3, inspector `offset`.** `Number of payload bytes to skip (integer >= 0, default 0): the window, the method table, the strings and the method blocks all start at this payload offset; with 'method', the method's table row is shown whatever the offset`
- **W4, inspector `maxLength`.** `Number of payload bytes to dump per routine (integer from 1 to 4096, default 1024). It also limits the method blocks of each code routine, to min(maxLength, 1024) bytes, or to all of maxLength with 'method'; the method table and the strings have their own limits`
- **W5, last sentence of both descriptions.** `Explicitly disabling iris_global_get also turns this tool off, unless this tool's own governance key is set.`
- **W6, inspector description.** `maxLength` for `maxBytes` in both sentences; `each list and block dump starts at it (with 'method', not the method's table row), so follow one list at a time`; `when the payload is longer the response says truncated and gives nextOffset, the 'offset' to pass to continue. `; `... may differ on other versions; in the header and the segment list, bytes whose meaning is not known are returned as unknown. `; last line `Read-only. Enabled by default and stays on under dataPolicy: block. ` + W5.
- **W7, counts in the headings.** Without `method` and with nothing skipped, as today. Otherwise `<returned> of <total> <many> (<notes>)`, then today's `; truncated, pass offset=<n> to continue<hint>` when cut. Notes, joined by `; `: `the total counts all methods` (always with `method`), `<skipped> skipped by offset` (when above 0).
- **W8, `method` on `X.1` to `X.15`.** `'X.1' is a routine: only a class has a method table; if it is a code routine of the class 'X', ask for 'X'`. It says "if" because a hand-written routine can have such a name and the response cannot tell. The `.cls` hint (`classDefined`) and the plain-routine reason stay.
- **W9, documents** (facts to state; the quoted parts are pinned):
  - README, unknown bytes: limited to the header and the `segments` entries.
  - README, both dumps: `truncated` is true when more follows, and "`nextOffset` is the `offset` to pass to continue". The quoted words "`truncated` is true when more follows" are pinned for both.
  - README, `method`: "`total` counts the whole part", not the one method, and the text says so; `offset` applies to the method's block, not to its row; "every code routine is returned with its payload window" when the class's method table cannot be read, or there is no `.0` to read it from; for `X.1`, `methodReason` says to ask for the class. Keep "keeps its payload window".
  - `tool_support.md` scope row: starts as today (`| residual | on |`), keeps `2026-11-30`, and adds "The object code of a cached query (`%sqlcq.*`) can show a literal that the statement forces with double parentheses (`((literal))`)" and "`block` leaves it on" with "the owner's decision of 2027-01-01". The table's date and the key list do not move.
- **W10, CHANGELOG.** New top entry `## [Unreleased] - Story 46.4: One Vocabulary for the Two Inspection Tools`: the changes per AC; `S-46.1-hexdump-tool` and `S-46.2-objcode-tool` (in backticks) as the entries that carry the tools now; no new sanction; default states unchanged. 46.2 entry: `maxLength`; the intro ends at "It is not a disassembler or a decompiler."; its unknown-bytes clause names the header and the segments.

**Differential check.** One scratchpad script, never committed, run on the built dist before and after. It calls both handlers with a stub context whose route answers come from the captures, and passes the size under both names. Inputs: each object-code fixture with `{}`, `offset: 200`, size 16, and `method` = its first table row; each captured routine alone (`classDefined: false`), with and without `method`; each ZZDUMP capture whole, and `narrow-300` cut. Allowed differences: in `structuredContent`, the echo's name, `nextOffset` of a cut dump or window, `inference`, and `methodReason` of `X.n`; in the text, W7 and W8. Anything else is a defect.

**Governing ADs:** AD-15 (back-compat proof), AD-12 (`nextOffset` is added in TypeScript; the rendering stays on IRIS), AD-33 (no route change), AD-35 points 3 and 4, AD-4 (parent keys and classification unchanged), AD-26 (the residual row). Conventions: Tool results (`nextOffset` exists today only in the inspector's lists, with this meaning), Frozen goldens (updated in place as in 46.3: the tools are unreleased, so a chained `replace` could not state a frozen `old`).

**Extends** `countText`, `methodMissing`, the `nextOffset` of `page`, the suffix pattern of `objcode-structure.ts:645`, and `story-46-3-doc-claims.test.ts`. No copy.

**Integration ACs:** no service, module or shared component is introduced. **Consumes:** `GET /global/dump`, `GET /routine/objcode`, `inspectStructure`, `formatHexDump`, all unchanged. **Consumed-by:** the epic capstone; no later story is planned. **Ledger inbox:** none.

## Verification

`$CP` stands for `env -u IRIS_REQUIRE_LIVE IRIS_HOST=127.0.0.1 IRIS_PORT=1 IRIS_NAMESPACE=HSCUSTOM IRIS_HTTPS=false IRIS_TEST_HOST=127.0.0.1 IRIS_TEST_PORT=1`, `$S` for the scratchpad, `$X` for `node scripts/throwaway-iris.mjs exec --state $S/tw464.json --`. Every call runs in the foreground with `timeout: 600000`. "Together" is one call: `(A > $S/a.log 2>&1; echo "A $?") & (B > $S/b.log 2>&1; echo "B $?") & wait`.

**Commands:**
- (loop) `pnpm turbo run build && pnpm lint` -- expected: exit 0.
- (loop) `$CP pnpm --filter @iris-mcp/dev exec vitest run global-hexdump.test routine-objcode.test routine-objcode-dist-e2e objcode-structure routine-routes-backcompat` -- expected: green.
- (loop) `$CP pnpm --filter @iris-mcp/all exec vitest run epic46-capstone-gate story-43-1-sdk-wire-golden story-43-4-sanctioned-golden-changes story-43-4-qa-sanctioned-wire story-42-10-snapshot-ledger-parity tools-list-snapshot story-42-9-doc-claims story-46- live-gate-roster` -- expected: green; the armed legs skip.
- (loop) `R` -- expected: nothing. `pnpm gen:governance-baseline:check && pnpm gen:ipm:check && node scripts/gen-tools-list-snapshot.mjs --check && pnpm run gen:bootstrap && git diff --exit-code -- src ipm preload module.xml scripts packages/shared packages/iris-dev-mcp/src/tools/presets.ts packages/iris-dev-mcp/src/__tests__/fixtures` -- expected: pass, no diff (`1.3.0+15.ffa7ae64ec9d`).
- (once) The differential check -- expected: only the allowed differences. `git diff -- packages/iris-mcp-all/src/__tests__/fixtures` -- expected: two files, only lines of the two tools.
- (once) Together: `$CP pnpm --filter @iris-mcp/dev test`; `$CP pnpm --filter @iris-mcp/shared test`; `$CP pnpm --filter @iris-mcp/all exec vitest run --shard=1/3` -- expected: green.
- (once) Together: the same with `--shard=2/3`; `--shard=3/3` -- expected: green.
- (once) Together: `$CP pnpm --filter <pkg> test` for `@iris-mcp/data`, `@iris-mcp/admin`, `@iris-mcp/interop`, `@iris-mcp/ops` -- expected: green.
- (once) One throwaway, each step its own call, one after another:
  1. `lsof -nP -iTCP:52991 -sTCP:LISTEN` -- expected: empty (else 52992 after the same check).
  2. `node scripts/throwaway-iris.mjs up --image intersystems/irishealth-community:2026.2@sha256:462de1fb3597272fde0e03afad006af1b18b59c90f1c1fb5566c79b027a7af0a --namespace HSCUSTOM --host-port 52991 --state $S/tw464.json`, then `$X node scripts/ci-seed-throwaway.mjs` -- expected: exit 0.
  3. `$X pnpm --filter @iris-mcp/dev exec vitest run --no-file-parallelism global-hexdump-live-gate routine-objcode-live-gate` -- expected: all pass, none skips.
  4. `$X pnpm --filter @iris-mcp/all exec vitest run epic46-capstone-gate` -- expected: all pass, none skips.
  5. `$X node scripts/ci-live-suite.mjs prepublish-dev` -- expected: 0 failed, 0 unlisted skips.
  6. `$X node packages/iris-mcp-all/scripts/prepublish-gate.mjs --shard=1/2`, then `--shard=2/2` -- expected: 0 failed, 4 skipped in all (the allowlisted ones).
  7. `node scripts/throwaway-iris.mjs down --state $S/tw464.json`, then `docker ps -a --filter label=iris-mcp.owner=throwaway` -- expected: the header only.

**Shared surfaces:** the `tools/list` entries of both tools (snapshot, two ledger inserts, `OBJCODE_SPEC`, `story-43-4-qa-sanctioned-wire.test.ts`); their structured responses and text (unit, e2e and live-gate files, capstone); the README payload row; the document text that the 46.1 to 46.3 doc claims pin. No tool, suite, preset, key or roster count moves.

Every test added or changed passes on a fresh environment, in either order.

**Planned mutations (Rule 19; the implement stage records each observed red as a `mutation:` line; rebuild dev for each that runs on the dist).**
- AC 46.4.1: echo `maxBytes` -> e2e key list red; rename the input back -> `OBJCODE_SPEC` (ledger and wire golden) red.
- AC 46.4.2: no `nextOffset` in the hex dump -> `global-hexdump.test.ts` and capstone H1 paging red; `returned` in place of `offset + returned` in the window -> e2e payload paging red; `nextOffset` when nothing was cut -> back-compat proof red.
- AC 46.4.3: the old unknown-bytes clause in `inference` -> its pin red; one word of W5 changed in one tool -> the same-words pin red.
- AC 46.4.4: either note of W7 dropped -> e2e "the text says what the structured response says" red.
- AC 46.4.5: the W8 branch removed -> unit and e2e red; the filter restored for an unread table -> `routine-objcode.test.ts` red at the three moved pins.
- AC 46.4.6: the `((literal))` clause, or `ZZ46ObjGate.Wide` in the gate comment, removed -> `story-46-4-doc-claims.test.ts` red.
- AC 46.4.7: a word added to either description without the ledger -> wire golden red; `returned` dropped from a cut window -> back-compat proof red.

**Observed (implement stage, 2027-01-01).** Each was applied, seen red, and reverted; `git diff` outside `_bmad-output` hashed the same after the reverts (`4d9668db`).

- mutation: echo `maxBytes` in `structuredContent` -> red, `routine-objcode-dist-e2e` 3 tests (default window, back-compat key list, other-name case).
- mutation: input renamed back to `maxBytes` in the schema -> red, `story-43-1-sdk-wire-golden` 2 and `story-43-4-qa-sanctioned-wire` 4. `story-43-4-sanctioned-golden-changes` stays green, as it reads the ledger, not the build.
- mutation: the input key renamed in the ledger's 46.2 insert -> red, `story-43-4-sanctioned-golden-changes` (`OBJCODE_SPEC.inputs`).
- mutation: the other name declared in the schema and read by the handler -> red, the e2e other-name case. Reading it in the handler alone stays green: the server strips undeclared keys.
- mutation: no `nextOffset` in the hex dump -> red, `global-hexdump.test.ts` 2, capstone H1 paging case, and on a throwaway the `narrow-300` case of `global-hexdump-live-gate`.
- mutation: `nextOffset: result.returned` in the hex dump -> red, the later-window case of `global-hexdump.test.ts`.
- mutation: `nextOffset: returned` in the window -> red, the e2e payload paging case.
- mutation: `nextOffset` also when nothing was cut -> red, e2e back-compat proof and paging, `routine-objcode.test.ts` 2.
- mutation: the old unknown-bytes clause in `inference` -> red, the e2e tools-list pin.
- mutation: one word of W5 changed in the hex dump's description -> red, `global-hexdump.test.ts` and the e2e tools-list pin.
- mutation: the `method` note of W7 dropped, and separately the `skipped` note -> red, 3 e2e tests each, among them "every heading, row, string and block of the text matches".
- mutation: the W8 sentence removed -> red, one unit and one e2e case, and on a throwaway the `.1` case of `routine-objcode-live-gate`.
- mutation: the code routines filtered again with an unread table -> red, `routine-objcode.test.ts` 3 (the three moved pins) and the e2e unread-table case.
- mutation: the `((literal))` clause removed from the scope row -> red, `story-46-4-doc-claims`.
- mutation: `ZZ46ObjGate.Wide` removed from the gate comment -> red, `story-46-4-doc-claims`.
- mutation: the unread-table clause removed from the dev README, and a `Story 46.3` sentence added to the 46.2 entry -> red, one `story-46-4-doc-claims` case each.
- mutation: a word added to the inspector's description without the ledger -> red, `story-43-1-sdk-wire-golden` 2.
- mutation: `returned` dropped from a cut window -> red, e2e back-compat proof and 5 others.
- mutation: `nextOffset` added outside the window fields, so a left-out window carries it -> red, e2e "a window that is left out has no nextOffset".
- mutation (review pass): "`block` leaves it on, " removed from the cached-query sentence -> red, the `story-46-4-doc-claims` scope-row case.
- mutation (review pass): `whole` dropped from the README `total` clause, and the CHANGELOG 46.4 heading cut short -> red, one `story-46-4-doc-claims` case each.
- mutation (review pass): "to pass to continue" changed in the hex dump's description -> red, `global-hexdump.test.ts` declarations case. `nextOffset` added to an uncut hex dump -> red, 4 `global-hexdump.test.ts` cases.
- mutation (review pass): `all` dropped from the `offset` input description -> red, the e2e tools-list pin.
- mutation (QA): the hex dump also adds `nextOffset` when `returned` equals `maxLength` -> red, the new exact-end case of `global-hexdump.test.ts` (QA); all 89 tests passed before it.
- mutation (QA): with `method` and an unread table only the first two routines are kept -> red, the new `.2` case of `routine-objcode-dist-e2e.test.ts` (QA); all 89 tests passed before it.

**Code review, 2027-01-01.** Each mutation was applied alone, seen red, and reverted; `git diff` outside `_bmad-output` hashed the same before and after.

- mutation (CR): `tableUnread` always false, and separately the reason for a class answer without `.0` removed -> red, the new hand-written-routines case of `routine-objcode.test.ts`.
- mutation (CR): `nextOffset` left out when `method` is given -> red, the kept-window case and the hand-written-routines case of `routine-objcode.test.ts`.
- mutation (CR): `nextOffset` only for a decoded payload -> red, the undecodable-routine case of `routine-objcode.test.ts`.
- mutation (CR): the W8 pattern takes any number -> red, the `X.1` to `X.15` case of `routine-objcode.test.ts`.
- mutation (CR): the list exception dropped from the description -> red, the description case of `routine-objcode.test.ts`.
- mutation (CR): the bound dropped from W4, and separately the new clause from W3 -> red, the e2e tools-list pin.
- mutation (CR): the method's row paged by `offset` -> green at first (71 of 71); red with the new case "method shows the method's table row whatever the offset".
- mutation (CR): the hex dump's `maxLength` input says bytes -> red, `story-43-1-sdk-wire-golden` 2.
- mutation (CR): in the dev README, the inspector's `nextOffset` clause, its `truncated` clause, the limit of the unknown bytes and the no-`.0` clause, each removed or restored to the old text -> red, one `story-46-4-doc-claims` case each.

AC 46.4.7 against the baseline (the loop command above has no revision, so it passes on committed changes): `git diff --exit-code 57692681 -- src ipm preload module.xml scripts packages/shared packages/iris-dev-mcp/src/tools/presets.ts packages/iris-dev-mcp/src/__tests__/fixtures` with `objcode-decoder.ts`, `objcode-structure.ts` and `hex-dump.ts` -> no diff.

Live, on the throwaway: with `ZZ46CrProbe.Hand.1.mac` compiled and no class of that name, the route answers `resolvedAs: "class"`, `classDefined: false` and one routine. Before the patch `method` gave "'ZZ46CrProbe.Hand' is a routine" and no dump; after it, the new reason and the dump.

## Auto Run Result

Status: done
Blocking condition: none

**Summary.** The inspector's window input and echo are `maxLength`; a cut hex dump and a cut payload window carry `nextOffset`; W1 to W8 are applied; with an unread method table every code routine keeps its window. No `.cls`, route, bootstrap, governance, preset or count change.

**Files changed.**
- `packages/iris-dev-mcp/src/tools/global.ts`, `routine.ts` -- the change itself.
- Dev tests `global-hexdump`, `routine-objcode`, `routine-objcode-dist-e2e` and the two live gates -- moved pins and the matrix rows.
- `epic46-capstone-gate.test.ts` -- rename and the `nextOffset` paging case.
- `sdk-golden-sanctioned-changes.json`, `tools-list-snapshot.json`, `story-43-4-sanctioned-golden-changes`, `story-43-4-qa-sanctioned-wire` -- goldens of the two tools.
- `story-46-4-doc-claims.test.ts` (new); `story-46-2`, `story-46-3`, `story-42-9` doc claims -- moved pins.
- Dev README, `tool_support.md`, root `README.md`, `CHANGELOG.md`, the 46.2 changeset, `.changeset/story-46-4-one-vocabulary.md`, the `prepublish-gate.mjs` comment -- documents.

**Review.** 17 findings (see the triage log). Patched: 5 `low` entries, no `medium` or `high` (dev README three clauses, one CHANGELOG bullet, one scope-row pin, mutation records). Deferred by review: none. Rejected, each with its reason in the log: 12. Also added at the Matrix Test Audit: the e2e case "a window that is left out has no nextOffset". Follow-up review recommended: false.

**Verification** (after the last patch).
- Build and lint exit 0; `R` prints nothing; governance, IPM, snapshot and bootstrap checks show no diff (`1.3.0+15.ffa7ae64ec9d`).
- Targeted: dev 175 passed; all 432 passed, 3 armed legs skipped.
- Differential check: 14 object-code fixtures, 12 ZZDUMP captures, 123 calls, only the allowed differences. The golden diff is two files, lines of the two tools (and the snapshot's `capturedAt`).
- Full suites (passed/skipped): dev 1873/420, shared 2976/0, all 2246/363 + 2560/202 + 2012/211, data 232/2, admin 518/8, interop 754/0, ops 350/0; no failure.
- Throwaway on 52991 (removed): dev live gates 76 of 76, capstone 7 of 7, `prepublish-dev` 421/0/0, `prepublish-all` 452 + 458 passed, 4 skipped.

**Residual risk.** W3 and W6 are required verbatim, so the `offset` input description and "each list and block dump starts at it" do not say that `method` leaves the method's row unpaged; the dev README does. If wanted, amend W3 with "with 'method', the method's row is not paged".
