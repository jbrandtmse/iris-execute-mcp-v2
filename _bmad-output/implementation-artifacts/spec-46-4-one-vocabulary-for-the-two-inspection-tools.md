---
title: 'Story 46.4: One Vocabulary for the Two Inspection Tools'
type: 'refactor'
created: '2027-01-01'
status: 'ready-for-dev'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-46-context.md'
warnings: ['oversized']
deferred: []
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
- [ ] Baseline, before the first edit -- build, then record what the built handlers return (Design Notes, Differential check). -- Rules #19, #36.
- [ ] `packages/iris-dev-mcp/src/tools/global.ts` -- W1; W5 as one exported constant beside `globalNamespaceField`; `nextOffset` in `structuredContent` when `result.truncated`, and the summary built from it. -- AC 46.4.2, 46.4.3.
- [ ] `packages/iris-dev-mcp/src/tools/routine.ts` -- the rename; `nextOffset` after `truncated` in the window; W2 to W6; `countText` by W7; `methodMissing` by W8; keep every routine when the class's method table was not decoded. -- AC 46.4.1 to 46.4.5.
- [ ] `packages/iris-dev-mcp/src/__tests__/global-hexdump.test.ts`, `routine-objcode.test.ts`, `routine-objcode-dist-e2e.test.ts` -- move the pins; cover the matrix. Through the built server: paging the payload of `Sample.1` by `nextOffset` equals the payload; W8 (the route answers `classDefined: false` for `X.1`); the unread table (the file's `derived` map). Pin W2, W3, W4, and that both descriptions contain W5. -- Rules #19, #46.
- [ ] `global-hexdump-live-gate.test.ts:247`, `routine-objcode-live-gate.test.ts` -- rename; the second `narrow-300` page uses the first one's `nextOffset`; W8 for `ZZ46ObjGate.Sample.1`. -- Live evidence.
- [ ] `packages/iris-mcp-all/src/__tests__/epic46-capstone-gate.test.ts` -- rename; one case in H1 that pages `narrow-300` with `maxLength: 32` by `nextOffset` and gets the whole captured dump (the stub answers the capture's lines for the query's window); its line in the header. -- Integration AC.
- [ ] Goldens -- the two ledger inserts, `OBJCODE_SPEC.inputs`, `story-43-4-qa-sanctioned-wire.test.ts`; then, on fresh builds, `node scripts/gen-tools-list-snapshot.mjs --force`. -- AC 46.4.7.
- [ ] Documents by W9 and W10 -- dev README; `tool_support.md` (rows 33 and 34, the scope row, a `**Story 46.4 (2027-01-01)` note above the 46.3 note); `README.md` (payload row re-measured with `pnpm measure:tools-payload`, and its sentence); `CHANGELOG.md`; the 46.2 changeset; `.changeset/story-46-4-one-vocabulary.md` (`@iris-mcp/dev` minor); `packages/iris-dev-mcp/scripts/prepublish-gate.mjs:136` gains `ZZ46ObjGate.Wide`. -- AC 46.4.4, 46.4.6; Rules #30, #43, #51.
- [ ] `packages/iris-mcp-all/src/__tests__/story-46-4-doc-claims.test.ts` (new, on the pattern of `story-46-3-doc-claims.test.ts`) -- pins the README and scope-row clauses of W9, the 46.4 CHANGELOG entry, no `Story 46.3` in the 46.2 entry, and that the gate's comment names every `ZZ46ObjGate.*` constant read from the live gate file. Move the pins of the 46.2, 46.3 and 42.9 doc-claims tests. -- AC 46.4.6.

**Acceptance Criteria:**
- Given the finished tree, when `R` runs, then it prints nothing, and each tool's `maxLength` states its unit (46.4.1).
- Given a cut dump of either tool, when a client passes `nextOffset` back until it is absent, then it has read every byte or character once (46.4.2).
- Given the built server and an MCP client, when it lists and calls the tools, then it sees W1 to W8 (46.4.3 to 46.4.5; Integration AC: consumer `epic46-capstone-gate.test.ts` continues a dump from `nextOffset` alone and gets the captured text).
- Given the documents, when `story-46-4-doc-claims.test.ts` runs, then each claim of AC 46.4.6 is there.
- Given every committed fixture (14 object-code, 12 ZZDUMP), when old and new responses are compared, then only the allowed differences appear; the snapshot differs in the two tools only; and no `.cls`, route, bootstrap, IPM, governance or preset file changes (46.4.7).

## Spec Change Log

- 2027-01-01, plan stage (Rule 5, apply and report; `epics.md` amended, so the lead re-runs the epic-context pre-warm). AC 46.4.3 had both the `offset` and the `maxLength` input say that they apply to the method table, the strings and the method blocks. `maxLength` has no effect on the table or the strings (`routine.ts:428-470`, fixed limits of 64), so the text would be false. Now `offset` applies to all three and `maxLength` also limits the method blocks. The intent, "the texts say what the tools do", is unchanged.

## Review Triage Log

## Design Notes

**Exact wording** (`...` is unchanged text):

- **W1, hexdump description.** `... the response says truncated and gives nextOffset, the 'offset' to pass to continue. ` in place of `... says truncated and the offset to continue from. `. Last line: `Read-only; enabled by default and turned off under dataPolicy: block. ` + W5.
- **W2, `inference`.** `... it may differ on other versions, and in the header and the segment list, bytes whose meaning is not known are returned as unknown.`
- **W3, inspector `offset`.** `Number of payload bytes to skip (integer >= 0, default 0): the window, the method table, the strings and the method blocks all start at this payload offset`
- **W4, inspector `maxLength`.** `Number of payload bytes to dump per routine (integer from 1 to 4096, default 1024). It also limits the method blocks of each code routine, to min(maxLength, 1024) bytes, or to all of maxLength with 'method'; the method table and the strings have their own limits`
- **W5, last sentence of both descriptions.** `Explicitly disabling iris_global_get also turns this tool off, unless this tool's own governance key is set.`
- **W6, inspector description.** `maxLength` for `maxBytes` in both sentences; `when the payload is longer the response says truncated and gives nextOffset, the 'offset' to pass to continue. `; `... may differ on other versions; in the header and the segment list, bytes whose meaning is not known are returned as unknown. `; last line `Read-only. Enabled by default and stays on under dataPolicy: block. ` + W5.
- **W7, counts in the headings.** Without `method` and with nothing skipped, as today. Otherwise `<returned> of <total> <many> (<notes>)`, then today's `; truncated, pass offset=<n> to continue<hint>` when cut. Notes, joined by `; `: `the total counts all methods` (always with `method`), `<skipped> skipped by offset` (when above 0).
- **W8, `method` on `X.1` to `X.15`.** `'X.1' is a routine: only a class has a method table; if it is a code routine of the class 'X', ask for 'X'`. It says "if" because a hand-written routine can have such a name and the response cannot tell. The `.cls` hint (`classDefined`) and the plain-routine reason stay.
- **W9, documents** (facts to state; the quoted parts are pinned):
  - README, unknown bytes: limited to the header and the `segments` entries.
  - README, both dumps: `truncated` is true when more follows, and "`nextOffset` is the `offset` to pass to continue".
  - README, `method`: "`total` counts the whole part", not the one method, and the text says so; `offset` applies to the method's block, not to its row; "every code routine is returned with its payload window" when the class's method table cannot be read; for `X.1`, `methodReason` says to ask for the class. Keep "keeps its payload window".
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

## Auto Run Result

Status: ready-for-dev
Blocking condition: none
