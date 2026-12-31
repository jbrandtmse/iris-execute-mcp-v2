---
title: 'Story 46.3: Object-Code Inspector: Method Table, Name Pool and Method Blocks'
type: 'feature'
created: '2026-12-30'
status: 'done'
baseline_revision: 'db28dd54954414c33f6018b0799c4c8662309633'
baseline_commit: 'db28dd54954414c33f6018b0799c4c8662309633'
review_loop_iteration: 0
followup_review_recommended: true
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-46-context.md'
  - '{project-root}/_bmad-output/planning-artifacts/architecture/architecture-iris-execute-mcp-v2-2026-10-14/ARCHITECTURE-SPINE.md'
warnings: ['oversized']
deferred:
  - summary: >-
      A class with a property whose name has a character outside Latin-1 gets no method table and no method blocks
      (decoded false with a reason).
    evidence: |-
      Probed on a throwaway, Build 221U: `Property P\u0394... As %String` gives "a property-method name pointer 118 is
      outside the descriptor". The property-name form was not probed further; method names outside Latin-1 are decoded.
      Documented in the dev README.
    location: >-
      packages/iris-dev-mcp/src/tools/objcode-structure.ts (readDescriptor, property-method entries)
    severity: medium
---

<intent-contract>

## Intent

**Problem:** `iris_routine_objcode` shows a class's decompressed object code as one hex dump, so a developer has to find method entry points, argument counts and names in it by hand.

**Approach:** A new pure TypeScript module decodes the structure the probe found (Design Notes, F1-F7). For a class the tool adds the method table; for each code routine it adds the strings of the string table and a hex dump of each method's block. A new optional input, `method`, limits the output to one method. What does not match the observed structure is reported as unverified or as `decoded: false` with a reason (AD-35). The capstone `epic46-capstone-gate.test.ts` and the docs rollup close the epic.

## Boundaries & Constraints

**Always:**
- The structure decoder is total, inert and bounded (AD-35). It never throws. Every offset and count read from the payload is checked against the payload before use, and against these ceilings: 16,384 method-table entries per class, 65,536 strings per routine. Past a ceiling the part is `decoded: false` with the reason.
- Each new part (`methodTable`, `strings`, `methodBlocks`) is one object: `decoded: true` with its content, or `decoded: false` with a one-line `reason`. Both forms carry `inferredFrom: "IRIS 2026.2 Build 221U"` (from `OBSERVED_IRIS_VERSION`). A part that fails never removes another part, the header, the segments or the payload dump.
- `verified: true` on a method-table row means only this: the row's offset lands on an observed block start (F3). Every other row is returned with `verified: false` and a `reason`; none is dropped.
- One paging rule for every list and dump: `offset` is a payload offset. The payload window starts there (unchanged), each list holds the items at or after it, and the block dumps start at it. With `method`, it applies to that method's block only. Every list and every block carries `truncated`; a truncated list carries `nextOffset`, the `offset` to pass to continue.
- Limits per response: 64 method-table rows, 64 strings per code routine, 80 characters of one string (40 bytes when shown as hex), and `min(maxBytes, 1024)` bytes of block dumps per code routine. With `method`, the block dump may use all of `maxBytes`. No limit is silent.
- A call without `method` keeps every current field with its current meaning and value. Added: the three parts in the routine entries, and their sections in the text after each routine's dump.
- Block dumps use `formatHexDump` with absolute payload offsets as labels.
- No field, reason or description names an instruction or gives a byte a meaning the probe did not establish.

**Never:**
- Change `objcode-decoder.ts`, `hex-dump.ts`, the route, `ExecuteMCPv2.REST.Routine`, any `.cls` file, the bootstrap embed or the IPM tree. The probe found no need for a route change.
- Disassemble, or tell a string literal from a name.
- Commit InterSystems object code (DW-799). Fixtures are authored `ZZ46Obj*` classes; system classes are read live and asserted on decoded fields only.
- Edit or recapture a frozen golden or `robj-captures.json`, regenerate the governance baseline, stop the shared instance or write to it.
- Add a tool, a governance key or a count. No publish, no merge to `main`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Class | `ZZ46ObjFixture.Sample` | `.0`: `methodTable` with `Add` (`.1`, 52, 2 arguments), `Greet` (62, 0), `Three` (68, 3), all class methods and verified. `.1`: 7 strings with `ZZ46-OBJ-FIXTURE-MARKER`; blocks of 10, 6 and 14 bytes | none |
| Entry without an offset | `ZZ46ObjFixture.Mv`, method `Plain` | row with `offset: null`, `argumentCount: null`, `verified: false`, reason `no code offset: entry kind 133, value 1` | none |
| `.2` code routine | same class, method `Mv` | row with `codeRoutine: 2`, offset 47; its block is under `.2`; `.1` has 0 blocks | none |
| Several segments | `ZZ46ObjFixture.Large` | 9 rows; 18 strings, the nine 21,000-character ones cut to 80 with `truncated: true` | none |
| Block across a segment | the `code` fixture | the block's `length` counts both parts; its dump continues at the label of the next segment | none |
| Wide strings | `text`, `text-small`, `ZZ46ObjFixture.Raw` | `wide: true`, `length` in characters, the exact text (cut at 80) | none |
| No code routine | the `empty` fixture | `methodTable` with `total: 0`; no `.1` entry | none |
| One method | class, `method: "Add"` | `method`, `methodFound: true`; only the descriptor (one row) and the code routine that holds the block; no `strings`, no payload window | none |
| Unknown method | class, `method: "add"` | `methodFound: false` with `methodReason` (names are case-sensitive; an abstract method, a method that produced no code and an inherited method the class does not recompile have no entry); `methodTable.returned: 0` | not `isError` |
| `method` on a routine | `ZZ46ObjFixtureRtn`, `method: "Add"` | `methodFound: false`, reason: only a class has a method table | not `isError` |
| Routine name | `X.1` alone / `X.0` alone | `.1`: `strings`, no `methodBlocks`. `.0`: `methodTable` whose rows with an offset are unverified, reason `code routine .1 is not in this response; ask for the class` | none |
| More than one page | `offset` = a returned `nextOffset` | the list continues with no gap and no repeat | none |
| Damaged structure | a payload copy with one byte changed (offset + 1, a count, a length, the marker) | an unverified row, or that part `decoded: false` with its reason; the rest unchanged | never throws |
| Header not decodable | `decoded: false` from 46.2 | that routine gets none of the three parts; rows that point to it are unverified | none |
| Bad input | `method: ""`, or 221 characters | MCP invalid-params error | no HTTP call |

</intent-contract>

## Code Map

- `packages/iris-dev-mcp/src/tools/objcode-decoder.ts` -- read-only. `decodeObjectCode` gives `payload` and `segments[].uncompressedLength`; reuse `hex` and `OBSERVED_IRIS_VERSION`.
- `packages/iris-dev-mcp/src/tools/routine.ts:215-280` -- constants, `printableText`, `ObjcodeRoutineOut`, `inspectRoutine` (one routine; the structure step needs all of a class's routines first); `:289-405` -- the tool, its description (`:305` says it does not decode methods) and handler.
- `packages/iris-dev-mcp/scripts/capture-robj-fixtures.mjs:116,164,227-345` -- `AUTHORED_CLASSES`, `classLines`, `buildSessionScript(fixtures)`, `parseCapture(output, fixtures)`; already driven by a fixture list.
- `packages/iris-dev-mcp/src/__tests__/routine-objcode.test.ts:178,214` -- exact text pins that move; `routine-objcode-dist-e2e.test.ts` -- real client, built server, HTTP stand-in; `dist-client-helpers.ts`; `routine-objcode-live-gate.test.ts:409-490` -- the system-routine legs to extend.
- `packages/iris-mcp-all/src/__tests__/epic45-capstone-gate.test.ts:620-770` -- armed-leg contract to follow; `process-gate-helpers.ts:986-1042` -- `RouteStub` (POST only today), `openWireSession`, `atelierQuery`, `docFixtures`, `teardownRecorder`; `qa-45-5-capstone-arming-contract.test.ts:37`; `packages/iris-mcp-all/scripts/prepublish-gate.mjs:105` -- `gateTestFiles` (arguments after the script name go to vitest).
- `packages/iris-mcp-all/src/__tests__/fixtures/sdk-golden-sanctioned-changes.json` -- entry `46.2/insert/iris_routine_objcode@dev-main`; `story-43-4-sanctioned-golden-changes.test.ts:660` -- `OBJCODE_SPEC.inputs`; `story-43-4-qa-sanctioned-wire.test.ts:265` -- the inputs again; `fixtures/tools-list-snapshot.json`.
- `packages/iris-dev-mcp/src/__tests__/fixtures/zzdump-captures.json` -- ZZDUMP oracle, each with its `setup`.
- Docs: `packages/iris-dev-mcp/README.md:176,984-1040`; `tool_support.md:62,240,444`; `README.md:15,886-898`; `packages/iris-mcp-all/README.md:28`; `CHANGELOG.md:5`; `.changeset/`.
- Probe reference code, if the session scratchpad still exists: `/private/tmp/claude-501/s/339820990328/scratchpad/p463/{desc,ref,blocks}.mjs`. F1-F7 are complete without it.

## Tasks & Acceptance

**Execution:**
- [x] `packages/iris-dev-mcp/src/tools/objcode-structure.ts` -- new pure module. Imports only from `objcode-decoder.ts`. One export, `inspectStructure(routines)`, takes every decoded routine of the response (`routine`, `payload`, segment lengths) and returns, per routine, the method table (descriptor) or the strings and the blocks (code routine), complete and unpaged, by F1-F7. The header comment states the layout as observed. -- AC 46.3.2 to 46.3.4, AD-35.
- [x] `packages/iris-dev-mcp/src/tools/routine.ts` -- add input `method` (`z.string().min(1).max(220).optional()`, after `maxBytes`; exact, case-sensitive); decode every routine first, then `inspectStructure`, then page and render (Design Notes, Response). Update the description (Design Notes, Description) and the file header. -- AC 46.3.2 to 46.3.5.
- [x] `packages/iris-dev-mcp/scripts/capture-robj-fixtures.mjs` -- add `--set structure` (without it, today's behavior): a second fixture list and output file, `fixtures/robj-structure-captures.json`, through the same `buildSessionScript`/`parseCapture`. `classLines` accepts the optional method attributes the new classes need (`ClassMethod`, `Private`, `Abstract`, `ProcedureBlock`, `CodeMode`, a property, a superclass). Each class fixture also records `compiledMethods`: one row per method of `%Dictionary.CompiledMethod` for the class (`name`, `$LISTLENGTH(FormalSpecParsed)`, `classMethod`, `private`, `abstract`, and `own`, true when `Origin` is the class), read in the same session. -- Rule #36: the oracle comes from IRIS, not from the decoder.
- [x] `packages/iris-dev-mcp/src/__tests__/fixtures/robj-structure-captures.json` -- captured on the throwaway, never edited. Fixtures `ZZ46ObjStruct.*` (shapes confirmed by P2):
  - `kinds` (registered, one property with its own `NameGet`): 0, 2 and 5 arguments, by-reference and output, defaults, variadic, private, instance, `ProcedureBlock = 0` with 0 to 4 arguments, an object generator, `Quit 1`, one abstract method;
  - `child`: extends `kinds`, overrides one method, adds one;
  - `code`: 110 methods of about 680 bytes of code plus one `mvbasic` method (two code segments, a segment map and a `.2`);
  - `empty`: no methods, `.0` only;
  - `text`: `Set v = "<literal>"` with 1, 200, 255, 256 and 300 characters, a Latin-1 and a wide literal (layout B);
  - `text-small`: the same up to 255 characters, and two wide literals (layout A).
- [x] `packages/iris-dev-mcp/src/__tests__/objcode-structure.test.ts` -- over both capture files: the matrix rows; every `own` method that is not abstract has one row with its argument count, class or instance, and private; abstract ones have none; every other row's name is in `compiledMethods` (for `robj-captures.json`, the table equals the methods of the exported `AUTHORED_CLASSES`); the new file's fixtures are the script's list and all `ZZ46ObjStruct.*`; every authored literal is in `strings` with its exact text; blocks neither overlap nor leave a gap from the first entry to the end of the code. Derived damage (one named byte changed on a payload copy in the test, never committed): each gives the matrix outcome. A sweep that flips every byte of two small payloads (three masks) and asserts no throw and no value past the payload. The static no-eval, no-import check of `objcode-decoder.test.ts`, extended to this module. -- AC 46.3.2 to 46.3.4, AD-35.
- [x] `packages/iris-dev-mcp/src/__tests__/routine-objcode.test.ts`, `routine-objcode-dist-e2e.test.ts` -- update the two text pins and the description pins; add, through the real client on the built server: the class row, `method`, unknown method, paging the rows and the strings of `code` (more than 64 each) and one long block to the end by `nextOffset` (concatenation equals the unpaged list), the limits, and the back-compat proof: for every fixture, the structured response without the new parts deep-equals the 46.2 fields computed from the captures. -- Rules #19, #46.
- [x] `packages/iris-dev-mcp/src/__tests__/routine-objcode-live-gate.test.ts` -- extend, same arming and throwaway rules. For `%Library.File`, `%ASQ.Iterator`, `%SYS.TokenAuth` (deployed, persistent), `%csr.csp.IFBASIC` (`.2`), `Ens.BusinessProcess` and `HS.FHIR.vDSTU2.Model.Base.ElementDefinition` (7 code segments), paging the rows and the strings to the end, and the blocks for one page plus the class's longest method through `method`: every part `decoded: true`; every row with an offset verified; each declared, non-abstract method's argument count, class flag and private flag equal `%Dictionary.CompiledMethod`; strings and blocks inside the payload. Decoded fields only. Also `ZZ46ObjGate.Sample` in NS1 and NS2, compiled with different method sets: each table is its own namespace's. -- AC 46.3.1 kept true on the build under test; Rules #34, #54.
- [x] `packages/iris-mcp-all/src/__tests__/process-gate-helpers.ts` -- let `startRouteStub` serve a GET route (the reply receives the query); the POST form is unchanged. -- Rule 2: extended, not copied.
- [x] `packages/iris-mcp-all/src/__tests__/epic46-capstone-gate.test.ts` -- the epic-done gate, in the default suite, on the built dev dist through the real SDK client; a stale or missing dist fails it. Hermetic: (H1) `iris_global_hexdump` returns each committed ZZDUMP capture (narrow, wide, control, empty) unchanged from the stub, and `formatHexDump` of the built dist renders the narrow captures' bytes to the same text; (H2) `iris_routine_objcode` on every class of both capture files gives the recorded stored length, `indexEntry.size - 16 - 8n` as the decompressed length, and the recorded method names and argument counts. Armed (AC 46.3.6): (L1) the captures' `setup` values stored in a scratch global and dumped through the tool equal the captures; (L2) `ZZ46ObjCap.Plain` (no superclass) and `ZZ46ObjCap.Child` (registered, one property) are created and compiled through the built server, `Plain` with another method set in `USER`. For `Plain` the table equals the declared methods exactly, in both namespaces, against the test's own source and `%Dictionary.CompiledMethod`; for `Child` every declared method is there with its argument count and every other row is a property method or a compiled method of the class. Teardown removes the classes and the global and asserts nothing is left. The header names each check's oracle, mutation and path. -- AC 46.3.6, 46.3.7; Rules #21, #59.
- [x] `packages/iris-mcp-all/scripts/prepublish-gate.mjs`, `qa-45-5-capstone-arming-contract.test.ts` -- list the capstone in `gateTestFiles` with a comment naming what it writes; run the arming contract over both capstones (`describe.each`). -- Live gates convention.
- [x] Goldens and snapshot -- `sdk-golden-sanctioned-changes.json`: replace the `new` value of `46.2/insert/iris_routine_objcode@dev-main` with the built tool's `tools/list` object (same id, sanction, pointer; no new entry). `OBJCODE_SPEC.inputs` and the inputs in `story-43-4-qa-sanctioned-wire.test.ts` gain `method` after `maxBytes`. `node scripts/gen-tools-list-snapshot.mjs --force`: only `iris_routine_objcode` may differ. -- AD-15; Design Notes, Goldens.
- [x] Docs rollup -- dev README row (`method?` after `maxBytes?`) and details block (input, new parts, limits, paging, what is not listed, `verified`, default state); `tool_support.md` row 34, a story note and the residual row; `README.md` payload table re-measured (`pnpm measure:tools-payload`) and package row; `packages/iris-mcp-all/README.md:28`. Check, do not move: 34 dev tools, 112 in the suite, 117 advertised, dev `core` 15. `CHANGELOG.md`: `## [Unreleased] - Story 46.3: Object-Code Inspector: Method Table, Name Pool and Method Blocks`, naming `` `S-46.2-objcode-tool` `` as the entry that now carries the tool. `.changeset/story-46-3-object-code-structure.md`: `@iris-mcp/dev` minor. `story-46-3-doc-claims.test.ts` in `@iris-mcp/all`, on the pattern of `story-46-2-doc-claims.test.ts`. -- Rules #30, #43, #51.

**Acceptance Criteria:**
- Given the probe (F1-F7, P1-P3), when the spec is read, then each question of AC 46.3.1 has an answer with its count and denominator.
- Given the built server and an MCP client, when a client asks for a captured class, then it receives the method table, strings and block dumps that `inspectStructure` decoded (Integration AC: consumer `iris_routine_objcode` reads the module and produces the observable fields and text).
- Given a seeded throwaway, when the capstone compiles `ZZ46ObjCap.Plain` in two namespaces, then each decoded table equals that namespace's declared methods and argument counts.
- Given a default call on any committed fixture, when the response is measured, then `content` text and `structuredContent` are each at most 50,000 characters.
- Given a call without `method`, when it is compared with 46.2's response, then every 46.2 field is identical; given no call to the tool, then every other request and response is byte-identical and only the `iris_routine_objcode` entry of the snapshot differs.
- Given `pnpm gen:governance-baseline:check`, `pnpm gen:ipm:check` and `pnpm run gen:bootstrap`, when they run, then nothing changes (`BOOTSTRAP_VERSION` stays `1.3.0+15.ffa7ae64ec9d`).

- [x] [Review] F6 (lead decision 2026-12-30): two accepted readings of a layout B string table that DIFFER give `strings: {decoded: false, reason}`, like every other failed check, and `strings.verified` is removed from the response, the README and the tests. Two identical readings are one reading. Correct F6's last bullet and the Response note to say so. -- AD-35 point 3 (never a guess), project rule #54.
- [x] [Review] DW-805: probe on a throwaway how a property-method entry of F2 points at a property name (and suffix) outside Latin-1, with authored classes. If one rule covers it (for example the zero byte and UTF-16LE form of method names), decode it, add the shape to the `wide-name` fixture through the capture script, and update F2 and the README limit. If it needs more than one bounded rule, leave it as it is and route it to `burndown` with what the probe found.

### Review Findings

First code review, 2026-12-30: four layers, all delivered; 45 raw findings (two of them on the two items above), 34 entries (1 high, 15 medium, 18 low): 29 patched, 5 rejected.

- [x] [Review][Patch] HIGH: overlapping wide strings of layout B build gigabytes and abort the server (a 4,012-byte stored value; AD-35 point 2) [objcode-structure.ts, stringsB]
- [x] [Review][Patch] MED: an unverified entry's bytes are given to the block before it (F4: the next distinct entry offset) [objcode-structure.ts, readBlocks]
- [x] [Review][Patch] MED: with `method`, a part that cannot be read comes back with no bytes (AD-35 point 3) [routine.ts, inspectRoutine]
- [x] [Review][Patch] MED: `methodReason` says inherited methods have no entry; recompiled ones do (F7) [routine.ts, methodMissing]
- [x] [Review][Patch] MED: the README limits the constants missing from `strings` to numbers and single characters; F6 found longer literals too [iris-dev-mcp/README.md]
- [x] [Review][Patch] MED: the armed capstone does not check the abstract method and the constant method of AC 46.3.6 [epic46-capstone-gate.test.ts]
- [x] [Review][Patch] MED: the live gate skips every row that lost its offset [routine-objcode-live-gate.test.ts]
- [x] [Review][Patch] MED: no negative test of the flag bits and of `E4` and up [objcode-structure.test.ts]
- [x] [Review][Patch] MED: the handler can drop an undecoded table or strings part unseen [routine-objcode.test.ts]
- [x] [Review][Patch] MED: a string cut only by the 40-byte hex limit is untested [routine-objcode.test.ts]
- [x] [Review][Patch] MED: the three row-level failures (map pair, segment, past the end) are untested [objcode-structure.test.ts]
- [x] [Review][Patch] MED: the "outside the code" check of the blocks is untested [objcode-structure.test.ts]
- [x] [Review][Patch] MED: 14 layout checks can be removed with no red [objcode-structure.test.ts]
- [x] [Review][Patch] MED: two damage tests cannot fail on the outcome they name [objcode-structure.test.ts]
- [x] [Review][Patch] MED: kinds 0 and 127, and the offsets of `X.0` alone, are unpinned [objcode-structure.test.ts]
- [x] [Review][Patch] MED: unprintable characters and the plain not-found answer's fields are unpinned [routine-objcode.test.ts]
- [x] [Review][Patch] LOW: a method name of 128 or more characters outside Latin-1 loses the table (length byte 0, then a u16 length) [objcode-structure.ts, readDescriptor]
- [x] [Review][Patch] LOW: a malformed wide name is shown as Latin-1 with `verified: true` [objcode-structure.ts, methodName]
- [x] [Review][Patch] LOW: a layout A code end inside the pool is accepted [objcode-structure.ts, layoutA]
- [x] [Review][Patch] LOW: reasons say "literal pointer" where the string may be a name [objcode-structure.ts]
- [x] [Review][Patch] LOW: `hex4` is defined twice and two constants are exported unused [objcode-structure.ts, routine.ts]
- [x] [Review][Patch] LOW: `method` on a routine whose name is also a class does not say how to read the class [routine.ts, methodMissing]
- [x] [Review][Patch] LOW: the description leaves out how rows are paged and what an undecoded part looks like [routine.ts]
- [x] [Review][Patch] LOW: the README does not say how to read the rest of a cut string [iris-dev-mcp/README.md]
- [x] [Review][Patch] LOW: the README example sends `method` and shows a payload window [iris-dev-mcp/README.md]
- [x] [Review][Patch] LOW: the capture script does not check the private save or an empty compiled-method list [capture-robj-fixtures.mjs]
- [x] [Review][Patch] LOW: the live gate's "seven code segments" counts all segments [routine-objcode-live-gate.test.ts]
- [x] [Review][Patch] LOW: a test title still names Story 46.2 as the last re-measure [story-42-9-doc-claims.test.ts]
- [x] [Review][Patch] LOW: two capstone checks and two criteria have no `mutation:` line [this spec, Verification]

Rejected (each a terminal ledger entry):
- low, by-design: one unreadable name refuses the whole table; Design Notes make every failed equality of F2 a refusal, and no known name form fails now.
- low, by-design: `total`, `skipped`, `returned`, `items` and `truncated` are used by other tools too; the Response note fixes these names, and each is a count of its own list.
- low, theoretical: a block's `methods` has no limit; the most seen is 67 names.
- low, theoretical: with `method`, more than 64 rows of one name repeat a page; a class has at most one row per name in each table.
- low, accepted: a plain routine whose name ends in `.0` gets an undecoded method table and no strings; none was seen.

## Spec Change Log

- 2026-12-30, lead (after the first code review): the matrix row "Unknown method" now says what F7 established and the code and README already say: an inherited method the class recompiles does have an entry. The intent is unchanged.
- 2026-12-30, plan stage (probe-driven amendments to `epics.md`, Rule 5 apply-and-report; the lead re-runs the epic-context pre-warm). The promise is unchanged; the wording now matches what the bytes hold.
  - AC 46.3.1: adds what the probe found (entry = name, kind byte, 16-bit value, 16-bit number; a second table of property methods; block starts `E0` + flag byte + count, or `E1` to `E3`). Reason: F1 to F3. Only 294,071 of 502,700 entries start with `E0 10`.
  - AC 46.3.2: "does not land on `E0 10`" became "does not land on an observed block start (AC 46.3.1)", and an entry that holds a value instead of an offset is unverified too. Reason: F2, F3.
  - AC 46.3.3: "found in the code routine" became "of the code routine's string table", plus the note on constants inside a method's bytes. Reason: F6.
  - AC 46.3.4: adds the continuation in the next segment, the bounds and the `offset` paging. Reason: F4 and the response size.
  - AC 46.3.6: adds that an abstract method has no entry and a constant method has no offset. Reason: F7.
- 2026-12-30, implement stage (not yet applied, for the lead): F6's 102 layout B routines with two readings are two identical solutions (same strings; an empty pool part accepted with and without the zero byte), so `verified: false` is reported only when two accepted readings differ, which no observed data does and no test reaches. Recommended amendment: drop that sentence of F6, or remove the branch. A one-character literal is compiled inside the method's bytes, so it is not in `strings`.
- 2026-12-30, lead (after the build): the F6 branch becomes `decoded: false` and `strings.verified` goes; showing one of two differing readings is the guess AD-35 rules out, and no observed data has two. The wide property name is DW-805. Both are `[Review]` items for the first code review.
- 2026-12-30, review pass: the branch is kept and pinned by a payload built in the test. F2 gains one fact, probed on the throwaway: an entry name with a character outside Latin-1 is a zero byte and then UTF-16LE (fixture `wide-name`, a seventh structure fixture).
- 2026-12-30, first code review: both `[Review]` items are done. F6 and the Response note say what the lead decided. DW-805 is decoded by F5's pointer rule (F2), with an eighth fixture, `wide-type`, for the suffix. F4 and the Response note gain the two sentences AD-35 needs: an unverified offset ends the block before it, and a failed part keeps its bytes with `method`. For the lead: the matrix row "Unknown method" still says "abstract and inherited methods have no entry"; the code and the README now follow F7 (an inherited method the class recompiles has one). The description gains two clauses (how rows are paged, what an undecoded part looks like).

## Review Triage Log

### 2026-12-30 — Review pass
- verdicts: 36 findings — high 0, medium 10, low 22, false 4, maybe-false 0
- findings:
  - `[low]` `[patch]` One `offset` cannot continue several cut lists — the intent fixes one offset and every list reports `skipped`; README now says to follow one list at a time.
  - `[low]` `[patch]` `method` drops the code routine that says why there is no block — routines of unverified rows are kept; test added.
  - `[low]` `[patch]` The 80-character cut can split a surrogate pair and show hex — trailing high surrogate trimmed; test added.
  - `[low]` `[reject]` Capstone never checks strings or blocks — the epic gate is as `epics.md` defines it (lengths, names, argument counts); strings, blocks and `method` are pinned in the default dev suite.
  - `[medium]` `[patch]` Method-table oracles pass with no offsets — only the named value methods may lack an offset (unit and H2); tiling requires blocks.
  - `[medium]` `[patch]` Live gate skips declared methods missing from the table — missing rows must be generator or JavaScript methods.
  - `[false]` `[reject]` No size bound for the whole response — the built tool over all 15,573 classes of the probe export: at most 34,051 characters structured, 25,653 text.
  - `[low]` `[patch]` Two-way string result undocumented and untested — README sentence; built-payload test.
  - `[medium]` `[patch]` Non-ASCII method names never exercised — probe showed names outside Latin-1 returned as garbled bytes with verified true; decoder reads UTF-16LE, fixture `wide-name` captured; the property-name case is deferred.
  - `[low]` `[patch]` README limits bullet contradicts the `method` bullet — exception added.
  - `[low]` `[reject]` (intent) Capstone does not cover every new output — same as the capstone row above.
  - `[low]` `[patch]` (intent) Rows are paged by entry position, not the `offset` shown — README says so.
  - `[low]` `[reject]` (intent) A verified row outside the code refuses the routine's blocks — the range check F4 asks for; no part failed on any class of the export, and the fix adds a rule.
  - `[false]` `[reject]` (intent) `strings.verified` is beyond the contract — Design Notes, Response, defines it.
  - `[low]` `[patch]` (intent) A reason says “jump” — reworded to the bytes that continue the code.
  - `[false]` `[reject]` (intent) Ledger entry rewritten in place — Design Notes, Goldens, requires it.
  - `[false]` `[reject]` (intent) Back-compat oracle uses current modules — `objcode-decoder.ts` and `hex-dump.ts` are unchanged since the baseline.
  - `[low]` `[patch]` (intent) Surrogate split — as above.
  - `[low]` `[reject]` (edge) More than 15 code routines loses the table — at most 2 in 15,573 classes; it reports `decoded: false` with the count, and the fix adds a condition.
  - `[low]` `[patch]` (edge) Surrogate split — as above.
  - `[low]` `[reject]` (edge) A damaged pool size can list code bytes as strings — only a damaged payload reaches it; the fix adds a guard.
  - `[low]` `[reject]` (edge) Class without a `.0` gets the routine reason — no such class was seen; the fix adds a branch.
  - `[low]` `[reject]` (edge) Unbounded names on one block — at most 67 in the export, and the largest response is within the bound.
  - `[medium]` `[patch]` (gap) Longest-block live test depends on earlier tests — it computes its own lengths.
  - `[medium]` `[patch]` (gap) Live leg skips missing methods — as the live-gate row above.
  - `[medium]` `[patch]` (gap) Argument counts derived from the output — as the oracle row above.
  - `[medium]` `[patch]` (gap) Cut-payload test cannot fail on a partial result — a cut is refused or equals the whole result, and most are refused.
  - `[low]` `[patch]` (gap) `strings.verified` unchecked — true asserted on the layout B fixtures, false on the built payload.
  - `[medium]` `[patch]` (gap) Shared block never exercised — test added on a payload copy.
  - `[medium]` `[patch]` (gap) Block paging without `method` unverified — e2e test added.
  - `[low]` `[patch]` (gap) Narrow hex strings untested — handler test added.
  - `[medium]` `[patch]` (gap) Two `method` failure answers untested — handler tests added.
  - `[low]` `[patch]` (gap) Capstone arming-contract assertion is a tautology — removed; `qa-45-5` covers the contract.
  - `[low]` `[patch]` (gap) Missing `mutation:` lines — 22 run and recorded.
  - `[low]` `[patch]` (gap) Undecoded routine dropped with `method` — as the `method` row above.
  - `[low]` `[patch]` (gap) Surrogate split — as above.

## Design Notes

**Probe (AC 46.3.1), 2026-12-30.** Throwaway from the pinned `irishealth-community:2026.2` image (Build 221U, ARM64), port 52991, removed. Every `^rOBJ` entry visible in HSCUSTOM was exported and decoded with the built 46.2 decoder: 15,573 classes (919 deployed, 2,124 persistent, 1,663 generated) and 16,104 code routines. Declared methods come from `%Dictionary.CompiledMethod`. The shared instance was read only: 14 system classes (deployed, persistent, datatype, stream, with a `.2`, without a method of their own, up to 8 segments) have the same SHA-1 there as on the throwaway, and one class compiled there decodes and matches its source.

Every equality and range in F1, F2, F4, F5 and F6 is a check: where one fails, the part it belongs to is `decoded: false` with a reason that names it. A single row that fails (F3, or a kind that names a map pair, segment or code routine that is not there) is only unverified.

- **F1 Descriptor.** All offsets are 0-based in the `.0` payload, little-endian; `base` is the u16 at 14; `w(i)` is the u16 at `base + 2i`. Bytes 16-18 are `C3 97 06` on every `.0` and on no code routine. Byte 19 is the number `k` of code routines (always the number present). The method table starts at `32 + 8k + 4*w(4) + 2*w(10)`. When bit 1 of byte 24 is set, a segment map comes first there: a zero byte, a count, then that many pairs (segment index, code routine number).
- **F2 Tables.** `w(5)` instance-method entries, then `w(6)` class-method entries: length byte, name, kind byte, u16 value, u16 number whose top bit is set for a private method. A name with a character outside Latin-1 is a zero byte and then UTF-16LE, and a name of 256 bytes or more has the length byte 0 and then a u16 length (authored probes). Then `w(8)` 10-byte property-method entries at `base + 2*(26 + the sum of bytes 26-31)`: two u16 pointers (property name, suffix; the method name is both joined), the joined length in characters, kind, u16 value, u16 number. The pointers follow F5's rule: 8000 hex and up is a length-prefixed string at `base + v - 65536`; a smaller one (a name outside Latin-1, authored probes; none in the export) is a wide string at `m0 + v`, inside the `w(1)` words that start at `base + 4`. `w(0)` is 0 on all 15,573, so `m0` is `base + 2`. Both tables parse on 15,573 of 15,573 classes (351,527 and 291,208 entries). The instance/class split and the private bit agree with the dictionary on 350,639 of 350,656 rows; the other 17 are one inherited name whose dictionary row has no language. The second table holds the accessors IRIS generates for a property; one written by hand (`NameGet`) is in the first. Neither class nor private is established there (a private property's entries lack the bit), so those rows do not report them.
  - Kind 1 and up, below 127: the value is a code offset. Without a map the kind is the code routine number (1 = `.1`, 2 = `.2`); with a map it is the 1-based index of a map pair, and the value is an offset in that segment. This is how a 16-bit offset reaches a payload over 64 KiB, and it also holds for a class with a map and a `.2` (authored probe).
  - Kind 0 (193 entries, kernel-implemented methods), 127 (11, all Python) and 128 and up: no code offset. Kinds seen include 133 with the returned integer as its value, 134 (returns its argument) and 135 (returns the empty string).
- **F3 Block start.** At all 502,700 code offsets the byte is `E0` with a flag byte using only bits `36` hex and then the argument count, or `E1`, `E2`, `E3` for 1, 2, 3 arguments. Ten flag values occur (`00 02 04 06 10 14 30 32 34 36`). The count equals the declared one on 344,638 of 344,644 comparable methods, by-reference, default, variadic (counted as one argument) and `ProcedureBlock = 0` included. The six exceptions are one inherited `CodeMode = call` method of the stream classes. On 15 authored classes it equals the argument list of the generated `.int` label for all 849 entries that have one, generated accessors included, and the declared count of the five `mvbasic` methods that have none.
- **F4 Code range.** A code routine has layout A when its u16 at 14 is not 0 (13,463) and layout B when it is 0 (2,641; a payload of several segments, or a string of 256 characters or more).
  - A: code runs from 16 to `16 + the last line-table entry`, inclusive (F5 gives its place).
  - B: byte 126 is the segment count, byte 127 the number `C` of code segments. The first code segment starts at 140, the others at offset 1. The last ends at the u16 at 16, inclusive. Every other one ends with `CF 16 <index of the next segment> 01 00` and then zero fill (548 of 548), and the code goes on in the next segment.
  - The end byte is `B8` on all 16,104. A block runs from its offset to the next distinct entry offset (an unverified entry's offset ends a block too, and starts none), in payload order over these ranges: 488,254 blocks, 514 in more than one segment. Bytes no entry points to (compiler helper code) belong to the block before them. Several entries may share one block.
- **F5 Strings, layout A.** `n = w(0)` literal pointers `w(1..n)`; at `m0 = base + 2(n + 1)` a word count `m`, then `m` words of wide strings (u16 length, UTF-16LE); then the pool size `z`; then the line count and the line table. The pool is `[base - z, base)`: strings of a length byte and Latin-1 bytes, ending exactly at `base`. A pointer of 8000 hex and up is `base + v - 65536` and hits a string start; a smaller one is `m0 + v` and hits a wide string. The code ends before the pool. All hold on 13,463 of 13,463. The targets are names as well as literals, so the code and its reasons say "string pointer".
- **F6 Strings, layout B.** `h(i)` is the u16 at `16 + 2i`; for `i` of 4 to 37 it is an offset in the segment named by byte `92 + i - 4` (both 0 = absent).
  - The pool starts `h(3)` bytes after the code end and stops at the lowest pointer (6 excepted) past it, crossing segments. In each segment one zero byte may come before the first string, and zero fill follows the last (at most one byte where the pool stops inside the segment). A length byte of 0 means a u16 length of 256 or more follows.
  - Literal pointers: pointer 4 = a count and negative offsets from itself, with wide strings at pointer 5 as in F5. Without pointer 4: pointer 14 = a count and offsets, pointer 15 = one segment byte per literal (narrow, then wide), pointer 16 = a count and offsets of the wide strings, which do not overlap (a check: overlapping ones would build gigabytes from a small value).
  - A reading is accepted when it ends exactly and every literal pointer hits a string start. Decide per segment part, so the work stays linear. All 2,641 have one reading: 102 of them accept an empty pool part with and without the zero byte, which is the same reading. Two accepted readings that differ give `decoded: false` with that reason; no observed value has them.
  - Not in any string table: a constant the compiler placed inside a method's bytes. The long literal of `Quit a_"<literal>"` was found only in the block. The description and the README say so.
- **F7 Methods without an entry.** Of 90,619 methods declared by their own class, 10,613 are in neither table: abstract, JavaScript, or a generator that produced no code. An inherited method that the class does not recompile is absent too.
- **P1 Sizes over the image.** Rows per class: median 27, 99% at most 215, max 1,321. Strings per code routine: median 284, max 3,961. Blocks: median 77 bytes, 95% at most 1,632, max 157,145. With the limits above, a default response is at most about 35,000 characters of `structuredContent` and 25,000 of text for every class (46.2 today: 25,600 and 22,600). At `maxBytes: 4096`, 81% of the classes stay under 50,000 in `structuredContent` and 98% in text.
- **P2 Authored shapes** (`ZZ46P.*`, deleted with the container): `kinds` 640/1,284 payload bytes; `code` 85,848 bytes, map `[[0,1],[1,1],[0,2]]`, one block across the boundary; `empty` `.0` only; `text` layout B with one wide string; `text-small` layout A with two.
- **P3 Not covered.** Other IRIS versions and the x86 image: the live gate and the capstone run on CI's image and assert decoded fields. A payload with a map and a missing code routine was not seen.

**Response.** The part names are unused in the suite today. The paging counts (`total`, `skipped`, `returned`, `items`, `truncated`) are words other tools use too; here each counts its own list.
- Descriptor entry: `methodTable: {decoded, inferredFrom, reason?, total, skipped, returned, truncated, nextOffset?, entries}`. Row: `name`; then `classMethod` and, only when true, `private` (first table), or `propertyMethod: true` (second); then `codeRoutine`, `offset` (payload offset, so it matches the dump labels), `argumentCount`, `verified`, `reason?`. Rows are in stored order.
- Code routine entry: `strings: {decoded, inferredFrom, reason?, total, skipped, returned, truncated, nextOffset?, items}`. Item: `offset` (of the length prefix), `length` (characters), `wide?`, `text` or, when the shown part holds a control character or an unpaired surrogate, `hex`, and `truncated?`. In payload order.
- Code routine entry of a class: `methodBlocks: {decoded, inferredFrom, reason?, total, skipped, returned, truncated, nextOffset?, items}`. Item: `methods` (every name that points there), `offset`, `length`, `returned`, `truncated`, `dump`. A block that `offset` falls into is dumped from there; `nextOffset` is the first block byte not dumped.
- With `method`: top-level `method`, `methodFound`, `methodReason?`; `strings` and the payload window (`dumpOf`, `offset`, `returned`, `truncated`, `dump`) are left out, not emptied. A routine whose method table, blocks or row for that method could not be read keeps its window (AD-35 point 3).
- Text, after a routine's dump: a heading per part (`Method table of MyApp.Utils (inferred from IRIS 2026.2 Build 221U): 3 entries`, `64 of 418 entries; truncated, pass offset=<n> to continue or method=<name> for one method`), then one line per row (`  Add: .1 at 0034, 2 arguments, class method`), string (`  0057: "c"`) and block (`Add: 10 bytes at 0034`, its dump under it).

**Description.** Keep every clause pinned today. Add: for a class it returns the method table (name, code routine, payload offset, argument count read there), and per code routine the strings of its string table and a hex dump of each method's block; `method` limits the output to one method; the limits and `offset` paging; a row whose offset does not land on a known block start, or that holds a value instead of an offset, is unverified; constants inside a method's bytes are not in the list. Replace "it does not name instructions or decode methods" with "it does not name or explain instructions". The `inference` sentence is unchanged.

**Goldens.** The frozen files hold nothing of this tool; the ledger's insert entry holds its current declaration. It is updated in place, as 46.2 did with the `S-44.4` inserts when the roster changed: the tool is unreleased, and a chained `replace` could not state a frozen `old`. The diff of `new` against `git show af0dbe3a` may touch only `description` and `inputSchema.properties.method`.

**Governing ADs:** AD-35 (all five points), AD-12 (interpretation in TypeScript, the one renderer), AD-4, AD-5, AD-6, AD-7, AD-26 (declarations, baseline, presets and data policy unchanged), AD-13, AD-14, AD-33 (no IRIS-side change), AD-15 (goldens), AD-31. Conventions: Tool results, Live gates, Frozen goldens, Fixtures captured from IRIS.

**Extend, don't copy (Rule 2).** `objcode-structure.ts` is new beside `objcode-decoder.ts`, not inside it: 46.2's module stays closed (Rule #52), and the structure needs several routines at once. Paging and rendering extend `inspectRoutine`. The capture, the stub, the arming contract and the live gate are extended in place.

**Consumes:** `decodeObjectCode`, `formatHexDump`, `zzdump-captures.json`, `robj-captures.json`, `GET /routine/objcode`. **Consumed-by:** `iris_routine_objcode` (this story) and the capstone; no later story is planned.

**Ledger inbox:** none.

## Verification

`$CP` = `IRIS_HOST=127.0.0.1 IRIS_PORT=1 IRIS_NAMESPACE=HSCUSTOM IRIS_HTTPS=false IRIS_TEST_HOST=127.0.0.1 IRIS_TEST_PORT=1`, `IRIS_REQUIRE_LIVE` unset. `$T` = `<scratchpad>/tw463.json`. Every call is in the foreground with `timeout: 600000`.

**Commands:**
- (loop) `pnpm turbo run build` -- expected: exit 0.
- (loop) `$CP pnpm --filter @iris-mcp/dev exec vitest run src/__tests__/objcode-structure.test.ts src/__tests__/objcode-decoder.test.ts src/__tests__/routine-objcode.test.ts src/__tests__/routine-objcode-dist-e2e.test.ts src/__tests__/routine-objcode-governance.test.ts src/__tests__/routine-routes-backcompat.test.ts src/__tests__/routine-objcode-live-gate.test.ts` -- expected: green; the live gate skips.
- (loop) `$CP pnpm --filter @iris-mcp/all exec vitest run src/__tests__/epic46-capstone-gate.test.ts src/__tests__/qa-45-5-capstone-arming-contract.test.ts src/__tests__/process-gate-helpers.test.ts src/__tests__/live-gate-roster.test.ts src/__tests__/story-43-1-sdk-wire-golden.test.ts src/__tests__/story-43-4-sanctioned-golden-changes.test.ts src/__tests__/story-43-4-qa-sanctioned-wire.test.ts src/__tests__/story-42-10-snapshot-ledger-parity.test.ts src/__tests__/tools-list-snapshot.test.ts src/__tests__/story-42-9-doc-claims.test.ts src/__tests__/story-46-2-doc-claims.test.ts src/__tests__/story-46-3-doc-claims.test.ts src/__tests__/document-write-paths.test.ts` -- expected: green; the armed leg skips.
- (loop) `pnpm gen:governance-baseline:check && pnpm gen:ipm:check && node scripts/gen-tools-list-snapshot.mjs --check && git diff --exit-code -- src ipm preload module.xml packages/shared/src/bootstrap-classes.ts packages/iris-dev-mcp/src/__tests__/fixtures/robj-captures.json` -- expected: pass, no diff.
- (loop) Live, on a throwaway only, each step its own call:
  1. `lsof -nP -iTCP:52991 -sTCP:LISTEN` -- expected: empty (else use 52992 after the same check).
  2. `node scripts/throwaway-iris.mjs up --image intersystems/irishealth-community:2026.2@sha256:462de1fb3597272fde0e03afad006af1b18b59c90f1c1fb5566c79b027a7af0a --namespace HSCUSTOM --host-port 52991 --state $T`, then `... exec --state $T -- node scripts/ci-seed-throwaway.mjs` -- expected: exit 0.
  3. (first pass, and when a fixture changes) `node packages/iris-dev-mcp/scripts/capture-robj-fixtures.mjs --state $T --set structure` -- expected: eight fixtures, every name `ZZ46ObjStruct.*`, nothing left behind.
  4. `node scripts/throwaway-iris.mjs exec --state $T -- pnpm --filter @iris-mcp/dev exec vitest run src/__tests__/routine-objcode-live-gate.test.ts` -- expected: all pass, none skips.
  5. `node scripts/throwaway-iris.mjs exec --state $T -- pnpm --filter @iris-mcp/all exec vitest run src/__tests__/epic46-capstone-gate.test.ts` -- expected: all pass, none skips.
  6. `node scripts/throwaway-iris.mjs down --state $T`, then `docker ps -a --filter label=iris-mcp.owner=throwaway` -- expected: the header only.
- (once) `$CP pnpm --filter @iris-mcp/dev test` -- expected: green (about 6 minutes).
- (once) `$CP pnpm --filter <pkg> test` for `@iris-mcp/shared`, `data`, `admin`, `interop` and `ops` -- expected: green. They share no state and may run at the same time in one call.
- (once) `$CP pnpm --filter @iris-mcp/all exec vitest run --shard=1/3`, `2/3`, `3/3` -- expected: green. Offline they share no state and may run at the same time in one call.
- (once) Before step 6: `node scripts/throwaway-iris.mjs exec --state $T -- node packages/iris-mcp-all/scripts/prepublish-gate.mjs --shard=1/2`, then `--shard=2/2`, one after the other -- expected: 0 failed, 4 skipped in all (the allowlisted ones). The single form, `ci-live-suite.mjs prepublish-all`, already took 562 seconds without the capstone, so it no longer fits one 10-minute call; CI runs it whole. Then `... -- node scripts/ci-live-suite.mjs prepublish-dev` -- expected: 0 failed, 0 unlisted skips.

**Shared surfaces:** the `iris_routine_objcode` declaration (`tools-list-snapshot.json`, the ledger's 46.2 insert, `OBJCODE_SPEC`, `story-43-4-qa-sanctioned-wire.test.ts`); its text and structured response (`routine-objcode.test.ts`, the e2e file, the live gate); `gateTestFiles` of `@iris-mcp/all` and `live-gate-roster.test.ts`; `RouteStub`; the capture script (`objcode-decoder.test.ts`, `FORBIDDEN_EXEMPTIONS` in `document-write-paths.test.ts`); the README payload table (`story-42-9-doc-claims.test.ts`); the CHANGELOG top entry; the README and `tool_support.md` text the 46.2 doc claims pin. Tool, suite, preset and key counts do not move.

Every test added or changed passes on a fresh environment, in either order.

**Planned mutations (Rule 19; the implement stage records each observed red as a `mutation:` line).**
- AC 46.3.1: accept only `E0 10` as a block start -> `objcode-structure.test.ts` red (`kinds`, the `ProcedureBlock = 0` rows) and, armed, the live gate.
- AC 46.3.2: ignore the segment map -> the `code` fixture's table red, and H2; drop rows without an offset -> the `Quit 1` row red; report `verified: true` without the check -> the offset + 1 case red.
- AC 46.3.3: skip the u16 length form -> the `text` fixture red; read the wide area as narrow -> `text-small` red; drop the literal-pointer check -> the damaged-pointer case red.
- AC 46.3.4: end a block at its segment's end -> the crossing block of `code` red; ignore `method` in the handler -> the e2e one-method test red; compute `nextOffset` one item late -> the paging test red.
- AC 46.3.5: drop `inferredFrom` from one part, or the version from the description -> `routine-objcode.test.ts` red.
- AC 46.3.6, on the armed path: read the argument count from the flag byte -> L2 red; send the configured namespace whatever `namespace` says -> L2 red on the `USER` table.
- AC 46.3.7, hermetic path on the rebuilt dist: trim the dump in the hexdump tool -> H1 red; read `w(5)` for both entry counts of F2 -> H2 red. Remove the capstone from `gateTestFiles` -> `live-gate-roster.test.ts` red. Drop the throwaway check of the armed `beforeAll` -> the arming contract red.
- AD-35: let one read past the payload throw -> the byte-flip sweep red. AD-15: add a word to the description without the ledger -> the wire golden red.

**Mutations observed (implement stage; each restored byte-identical, dist rebuilt).**
- mutation: only `E0 10` accepted as a block start -> objcode-structure.test.ts red (12, the compiled-method rows) and the armed routine-objcode-live-gate.test.ts red (6)
- mutation: segment map ignored -> objcode-structure "code: each declared method" and "two code segments, a segment map" red; capstone H2 red
- mutation: rows without an offset dropped -> objcode-structure "kinds: each declared method" and "Mv: Plain holds a value" red
- mutation: unverified start returned as `verified: true` -> objcode-structure "an offset one too high" red
- mutation: u16 length form skipped -> objcode-structure "text and text-small", "Large", "wide strings" red
- mutation: wide strings read as narrow -> objcode-structure "text and text-small" and "wide strings" red
- mutation: layout A string-pointer check dropped -> objcode-structure "a string pointer that misses every string start" red
- mutation: block ends at its segment's end -> objcode-structure "two code segments" and the tiling test of `code` red
- mutation: handler ignores `method` -> routine-objcode-dist-e2e "method: the descriptor's one row" red (6)
- mutation: `nextOffset` one item late -> routine-objcode-dist-e2e "the rows and the strings continue by nextOffset" red
- mutation: `inferredFrom` dropped from the strings part -> routine-objcode "every part and every heading says it is inferred" red
- mutation: version removed from the description -> routine-objcode declaration tests red (2)
- mutation: argument count read from the flag byte (armed) -> capstone L2 Plain and Child red, H2 red
- mutation: configured namespace sent whatever `namespace` says (armed) -> capstone L2 Plain red
- mutation: dump trimmed in the hexdump tool -> capstone H1 red
- mutation: `w(5)` read for both entry counts -> capstone H2 red
- mutation: capstone removed from `gateTestFiles` -> live-gate-roster.test.ts red
- mutation: throwaway check of the armed `beforeAll` dropped -> qa-45-5 arming contract red (3 cases of Epic 46)
- mutation: bounds check of `Reader.u16` removed -> objcode-structure byte-flip sweep red (user-pair, text) and the truncation test
- mutation: a word added to the description without the ledger -> sdk wire golden and tools-list snapshot red
- mutation: "Limits and paging" bullet removed from the dev README -> story-46-3-doc-claims red
- mutation: wide method name read as Latin-1 -> objcode-structure "wide-name" rows and "names outside Latin-1" red
- mutation: surrogate trim removed -> routine-objcode "cut inside a surrogate pair" red
- mutation: `method` keeps only code routines of verified rows -> routine-objcode "code routine did not decode" red
- mutation: hex always taken from UTF-16 -> routine-objcode "narrow string with a control character" red
- mutation: undecoded-table reason replaced -> routine-objcode "the table did not decode" red
- mutation: block `skipped` not counted -> e2e "the blocks continue by nextOffset" red
- mutation: second name at one offset dropped -> objcode-structure "share one block" red
- mutation: two differing readings accepted -> objcode-structure "a pool that reads two different ways" red
- mutation: rows limit 65 -> e2e "a default call" red
- mutation: strings limit 65 -> e2e "a default call" red
- mutation: string characters limit 81 -> e2e "a default call" red
- mutation: block bytes limit 1025 -> e2e "a default call" red
- mutation: hex bytes limit 41 -> routine-objcode "at most 40 bytes of hex" red
- mutation: payload window dump label one high (46.2 field) -> e2e back-compat and window cases red (6)
- mutation: row, string and character limits removed -> e2e 50,000-character bound red
- mutation: no row has a code offset -> objcode-structure compiled-method and authored-source oracles red (28)
- mutation: no row has a code offset -> capstone H2 red
- mutation: a failed check returns `decoded: true` with nothing -> objcode-structure damage and cut cases red (9)
- mutation: configured namespace sent whatever `namespace` says (armed) -> routine-objcode live gate red
- mutation: one class-method entry dropped (armed) -> live gate "declared methods without a row" red
- mutation: spaces collapsed in the hex dump tool (armed) -> capstone L1 and H1 red
- mutation: block length capped at 1024 (armed) -> live gate longest-block cases red (4)

**QA stage (tests only; product code restored byte for byte after each mutation).**
- `packages/iris-dev-mcp/src/__tests__/routine-objcode-dist-e2e.test.ts` (QA): block budget boundaries, `method` over 1024 bytes and past its block, text equals structured, exact literals.
- `packages/iris-dev-mcp/src/__tests__/objcode-structure.test.ts` (QA): list order, generated long literals, 65,536-string ceiling.
- `packages/iris-dev-mcp/src/__tests__/robj-derived.ts` (QA, new): `storedRaw`, moved out of `routine-objcode.test.ts` (QA) so the e2e file shares it.
- mutation: a block that exactly fills the budget marked cut -> e2e "exactly fills the budget" red
- mutation: a range with no budget left not marked cut -> e2e "continues at the next segment's part" red
- mutation: blocks before `offset` not counted as skipped -> e2e "offset past its block" red
- mutation: `method` capped at 1024 block bytes -> e2e "block over 1024 bytes" red
- mutation: `, N shown` dropped from a block line -> e2e "every heading, row, string and block" red
- mutation: `, private` dropped from a row line -> e2e "every heading, row, string and block" red
- mutation: a cut string shown from its second character -> e2e "each authored literal" red
- mutation: layout A wide strings listed before narrow ones -> objcode-structure "ascending payload order" red
- mutation: long pool string read one byte early -> objcode-structure "generated literals" red
- mutation: string ceiling checks of layout B removed -> objcode-structure "65,536 strings are read" red

**Code review (each on a scratch copy or restored byte for byte; 57 unit mutants, all red, and the gates' own).**
- mutation: overlap check of the wide strings removed -> objcode-structure "wide strings that overlap" red
- mutation: a wide property pointer read from `base`, or refused -> objcode-structure "wide-name" rows and "property methods whose property name" red; e2e "a name outside Latin-1" red
- mutation: long form of a name length removed -> objcode-structure "one of 128 characters included" red
- mutation: an unverified row does not end a block -> objcode-structure "an offset one too high" red
- mutation: window left out when the table, the blocks or the row is unread -> routine-objcode "keeps the payload window" red (3 mutants)
- mutation: each layout check of F1, F2, F4, F5 and F6 removed in turn -> objcode-structure "each check of the descriptor", "each check of a code routine's strings", "the fill after a pool's last string", "outside the code" or "the closing jump" red (27 mutants)
- mutation: flag bits not checked, or `E4` to `EF` accepted -> objcode-structure "a flag bit outside 36 hex" red
- mutation: an undecoded table or string list dropped by the handler -> routine-objcode "is in the response with its reason" red
- mutation: hex cut not marked -> routine-objcode "cut only by the 40-byte limit" red
- mutation: byte 31 shown as itself in `hex-dump.ts` -> capstone H1 "formatHexDump of the built dist" red
- mutation: stored length, or decompressed length, one too high -> capstone H2 red
- mutation: rows without an offset dropped, or a row for the abstract method added (armed) -> capstone L2 Plain red
- mutation: only the first three segment map pairs kept (armed) -> live gate `ElementDefinition` cases red (2)
- mutation: one byte added under `ipm/src` -> `pnpm gen:ipm:check` red (the no-change criterion)
- The probe criterion (AC 46.3.1) is a document check with no pinning test. The review recounted F1 to F6 over the export with the built module: every count equal, 0 of 16,104 code routines with two differing readings, and the output of all 16,430 classes and routines unchanged by the review's patches.

## Auto Run Result

Status: done
Blocking condition: none

**Change.** `iris_routine_objcode` returns a class's method table and each code routine's strings and method blocks, and takes a `method` input (new module `objcode-structure.ts`). The Epic 46 capstone and the docs rollup are added. No route, class, tool or governance key changes.

**Files** (under `packages/` unless a root file):
- `iris-dev-mcp/src/tools/objcode-structure.ts` (new), `routine.ts`: decoder; paging, rendering, `method`.
- `iris-dev-mcp/scripts/capture-robj-fixtures.mjs`, `src/__tests__/fixtures/robj-structure-captures.json` (new): seven authored `ZZ46ObjStruct.*` classes and IRIS's compiled methods.
- `iris-dev-mcp/src/__tests__/`: `objcode-structure.test.ts` (new), the handler, e2e and live-gate files.
- `iris-mcp-all/`: `epic46-capstone-gate.test.ts` and `story-46-3-doc-claims.test.ts` (new), route stub with GET, arming contract, `gateTestFiles`, ledger entry, snapshot, three pins.
- Docs: two package READMEs, `README.md`, `tool_support.md`, `CHANGELOG.md`, a changeset.

**Review.** Patched findings (rows of the triage log, repeats across layers included): 0 high, 10 medium, 15 low. Deferred: 1 (property names outside Latin-1). Rejected, with reasons in the triage log: capstone scope (2 rows), whole-response bound, verified-row-outside-code, `strings.verified`, ledger rewrite, back-compat oracle, more than 15 code routines, damaged pool size, class without `.0`, names per block.

**Follow-up review: recommended.** The patches were not reviewed by a second reader. The unverified risk is the wide method name form (zero byte, then UTF-16LE): it rests on the captured names and one probe, on one build.

**Verification** (on the patched tree):
- Build, lint, `gen:governance-baseline:check`, `gen:ipm:check`, snapshot check, `gen:bootstrap`: pass, no diff (`1.3.0+15.ffa7ae64ec9d`).
- Package suites, offline, passed/skipped: dev 1837/419, shared 2976/0, data 232/2, admin 518/8, interop 754/0, ops 350/0, `@iris-mcp/all` shards 2264/363, 2531/212, 2012/201. No failure.
- Throwaway (port 52991, removed): live gate 42 of 42; capstone armed 6 of 6; prepublish shards 451 and 458 passed, 4 skipped, 0 failed; `prepublish-dev` 420 of 420.
- Mutations: each line under `## Verification` went red and was restored byte for byte.

**Residual risks.** F6's `verified: false` is reached only by a built payload (Spec Change Log, for the lead). Other IRIS versions are not covered (P3). Against project rule #55, the implement subagent and this pass edited some repository files through scripts written by shell heredocs; the result parses, lints and passes, and `git diff --stat` shows text files only.
