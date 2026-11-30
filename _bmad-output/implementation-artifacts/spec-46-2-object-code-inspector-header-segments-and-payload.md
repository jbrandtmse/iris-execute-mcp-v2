---
title: 'Story 46.2: Object-Code Inspector: Header, Segments and Payload'
type: 'feature'
created: '2026-11-29'
status: 'ready-for-dev'
baseline_revision: '8460dcbd1885a6a4389e6917649b3c22b8a07505'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-46-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-46-1-hex-dump-of-a-global-node.md'
  - '{project-root}/_bmad-output/planning-artifacts/architecture/architecture-iris-execute-mcp-v2-2026-10-14/ARCHITECTURE-SPINE.md'
warnings: ['oversized']
deferred: []
---

<intent-contract>

## Intent

**Problem:** Compiled object code lives in `^rOBJ` as an undocumented binary format (a header, then Zstandard frames or raw segments). An agent cannot see what is stored there without running code, and nothing in IRIS decodes it.

**Approach:** A new read-only `@iris-mcp/dev` tool, `iris_routine_objcode`, over a new additive IRIS route, `GET /routine/objcode`, that returns the stored bytes of one routine (or of every object-code routine of a class) as base64 with the entry's subnodes, its `^rINDEX` entry and its mapped database. A pure TypeScript decoder parses the header and segment directory, decompresses each segment with Node's built-in `node:zlib` Zstandard decoder, and the tool returns the decoded header and segments plus a window of the decompressed payload as a hex dump in ZZDUMP's narrow layout, rendered in TypeScript and pinned to 46.1's `GET /global/dump` output. What it cannot decode comes back as `decoded: false`, a reason and a dump of the stored bytes (AD-35). The method table, the name pool and method blocks are Story 46.3.

## Boundaries & Constraints

**Always:**
- The decoder follows the layout the probes found (Design Notes, P1-P3; offsets below are 0-based): bytes 0-3 content value, 4-7 compile time (little-endian Unix seconds), 8-9 unknown, 10-13 signature (`0A 09 00 01`), 14-17 segment count `n`; directory entry `k` at `18 + 8k` = 2 unknown bytes then the segment's uncompressed length (u32 LE), with 2 bytes (`00 00`) between entries; segment records from `16 + 8n`, each a u16 storage method (1 = one Zstandard frame, 0 = stored raw), a u16 stored length, then the data. The last record ends at the value's last byte.
- Bounded (AD-35): before any length or offset from the data is used, it is checked against the bytes present and these ceilings: `n` from 1 to 64; each segment's uncompressed length at most 65,536; a raw segment's stored length equals its uncompressed length; each frame is decompressed with `maxOutputLength` equal to its directory length and must produce exactly that many bytes.
- Fails open: the decoder never throws. Any check that fails returns `decoded: false`, a one-line `reason` naming the check and the bytes involved, and the routine's dump is of the stored bytes (`dumpOf: "stored"`).
- Inert: the decoder and the route only read bytes. Nothing they read is executed, evaluated, compiled, loaded or used to build code or a global reference.
- Labels inference: the response carries `irisVersion` (the instance's `$ZV`) and `inference`, one sentence naming IRIS 2026.2 Build 221U as the version the layout was observed on. Bytes whose meaning is not known are returned as `unknown` entries (`{offset, length, hex}`), never named. No field uses a name for the code that InterSystems does not publish.
- The payload dump is ZZDUMP's narrow layout, byte for byte the output of `ExecuteMCPv2.REST.Global:FormatDump` for the same bytes: 16 bytes per line, 2 uppercase hex digits each followed by one space, the label the absolute offset in uppercase hex padded to at least 4 digits then `": "`, the line padded to 62 characters, then the text with bytes 0-31 and 127-159 as `.` and every other byte as the Latin-1 character. Lines joined with `\n`; an empty window gives `""`.
- `offset` (integer >= 0, default 0) and `maxBytes` (integer 1-4096, default 1024) select the window of each routine's dumped bytes. Both are sent explicitly (Rule #10) and validated by zod; they are TypeScript-side controls (the route returns whole values).
- `iris_routine_objcode`: `mutates: "read"`, hints readOnly true, destructive false, idempotent true, openWorld false; scope `NS`; title `Object Code`; `parent: "iris_global_get"` (AD-4: it re-exposes the `^rOBJ` node values `iris_global_get` can read); `developer` include, `core` exclude; not in `TOOL_PAIRS`, `GOVERNANCE_BASELINE` or `DATA_POLICY_BLOCK_KEYS` (owner decision 3).
- The route reuses `ExecuteMCPv2.Utils` (`ValidateRequired`, `SwitchNamespace`, `SanitizeError`), saves and restores the namespace (catch first), renders once, never uses `New $NAMESPACE` and never wraps a method call in `$Get()` (AD-11, AD-13; Rules #7, #9, #15).

**Never:**
- Write to `^rOBJ`, `^rINDEX` or any global from the route or the decoder.
- Run a disassembler or decompiler, name opcodes or mnemonics, or decode the method table, name pool or method blocks (46.3).
- Change an existing route, handler method, tool schema or description (AD-33), the four `/global` routes or `FormatDump`.
- Decompress on IRIS (`$System.Util.Decompress` refuses a bare frame, P9), or add a decompression dependency.
- Scan or list routines: one call names one routine or class; a class resolves at most `.0` to `.15` by direct lookup.
- Recapture a frozen golden, regenerate the governance baseline, touch the IPM tree, stop the shared IRIS instance or deploy changed classes to it.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Single-segment routine | `%Library.String.1` | `resolvedAs:"routine"`, one routine, `decoded:true`, `header.segmentCount:1`, `decompressedLength` = header length = `indexEntry.size - 24` | none |
| Class pair | `%Library.String` | `resolvedAs:"class"`, routines `.0` and `.1`, both decoded | none |
| Class with `.2` | `%csr.csp.IFBASIC` | routines `.0`, `.1`, `.2` | none |
| `.cls` suffix | `%Library.String.cls` | resolved as the class (never as a routine) | none |
| Multi-segment | `%SYS.SHARDSRV` (no `INT`) | 4 segments, `compression:"zstd"`, lengths 65,536 x3 + 54,376; `indexEntry.size` = stored length | none |
| Raw segment | `%ZEN.Report.Display.Chart.pieChart.1` | 2 segments, the second `compression:"none"`, `storedLength` = `uncompressedLength` = 5,012 | none |
| Deployed class | `%SYS.TokenAuth` | `.0`/`.1` decoded; subnodes `hash` only | none |
| Object-code-only routine | `EnsUtil` | decoded; `database.directory` is ENSLIB's | none |
| Window | `maxBytes:32`, then `offset:32` | `returned:32`, `truncated:true`; labels `0000`/`0010`, then `0020`/`0030` | none |
| Offset past end | `offset` > decompressed length | `returned:0`, `dump:""`, `truncated:false` | none |
| Not found | `ZZ46NoSuch` | `found:false`, `resolvedAs:"none"`, reason "no routine or class named ... has object code in <ns>"; not `isError` | none |
| Source, no object code | a saved, never compiled class | `found:false`, `classDefined:true`, reason "class ... exists but has no compiled object code in <ns>" | none |
| Undecodable bytes | a fixture with a changed signature, count 0 or 65, a length past the end, method 2, a truncated or corrupted frame, trailing bytes | `decoded:false`, the reason, `dumpOf:"stored"` | never throws |
| Bad bounds | `maxBytes:5000`, `offset:-1`, `offset:1.5` | MCP invalid-params error | no HTTP call |
| Bad name | `name:"1x"`, `"a..b"`, `"^x"`, 256 characters | the route refuses with `Invalid routine or class name`, before any read | `isError:true` |
| `<PROTECT>` | least-privilege account, NS2 | `isError:true` carrying IRIS's `<PROTECT>` text | nothing written |

</intent-contract>

## Code Map

- `src/ExecuteMCPv2/REST/Global.cls:229-260` -- `FormatDump(pValue, pOffset, pCount, pWide)`, the oracle the TypeScript renderer is pinned to (read-only for this story); `DumpGlobal` (l.261) is the handler shape to model on (params, validation before switch, `SwitchNamespace`, restore, one render, catch restores first).
- `src/ExecuteMCPv2/REST/Base.cls:56` -- every handler extends it (AD-11).
- `src/ExecuteMCPv2/Utils.cls:50-131` -- `SwitchNamespace`, `ValidateRequired`, `SanitizeError`.
- `src/ExecuteMCPv2/REST/Dispatch.cls:33-38` -- the `/global` block; add a `<!-- Epic 46: Object Code -->` block with `/routine/objcode` GET after it.
- `irislib/%occName.inc:27` -- `$$$nameClassRoutineNameGet(%class,%count)` = `$zutil(135,23,%class)_"."_(+%count)`.
- `irislib/%SYS/Namespace.cls:116` -- `GetRoutineDest(Namespace, Routine, Type)`; `Type "OBJ"` returns `^<directory>` (or `<system>^<directory>`).
- `irislib/%SYSTEM/Util.cls:300-314` -- `Compress`/`Decompress` ("a customized wrapper"); not used (P9).
- `scripts/gen-bootstrap.mjs:44-79` and `packages/shared/src/__tests__/bootstrap.test.ts:2520-2539` -- the two bootstrap rosters; a new `ExecuteMCPv2.REST.Routine.cls` joins both before `REST/Dispatch.cls`, plus the expected-names list and the count (Rule #39).
- `packages/shared/src/bootstrap-classes.ts:34` -- generated; `BOOTSTRAP_VERSION = "1.3.0+14.d8510ee0a835"`; `scripts/bootstrap-sequence.json` `{"sequence": 14, ...}`.
- `packages/iris-dev-mcp/src/tools/routine.ts` -- `routineIntermediateTool` (the sibling routine tool; the new tool goes in this file).
- `packages/iris-dev-mcp/src/tools/global.ts:25-40, 89+` -- exported `globalNamespaceField` (reuse for `namespace`), `globalHexdumpTool` (the `offset`/`maxLength` zod pattern, the summary-line style, `IrisApiError` handling).
- `packages/iris-dev-mcp/src/tools/index.ts`, `presets.ts:18,86,123` -- the roster (33) and the 46.1 preset lines and rationale to mirror.
- `packages/shared/src/data-policy.ts` -- `DATA_POLICY_BLOCK_KEYS` is NOT changed; `packages/iris-mcp-all/src/__tests__/data-policy-scope.ts:23,117-134` -- add a `residual(..., "on")` row and move `DATA_POLICY_SCOPE_DATE`.
- `scripts/lib/golden-sanctioned-changes.mjs` -- already accepts one tools-list `insert` per new tool (46.1); changes to one row apply in file order, so the 46.2 `replace` entries take 46.1's `new` values as their `old`. No loader change.
- `packages/iris-mcp-all/src/__tests__/fixtures/sdk-golden-sanctioned-changes.json` (46.1 entries: insert at `/result/tools/32`, five replaces on `call:server-profiles` and `resources-read:default`) and `story-43-4-sanctioned-golden-changes.test.ts:571-720,832,1156` -- the shapes registry and the `hexdumpToolProblems` / `hexdumpGovernanceProblems` checkers.
- `packages/iris-dev-mcp/src/__tests__/fixtures/zzdump-captures.json` -- the 46.1 ZZDUMP captures: the offline oracle for the renderer.
- `packages/iris-dev-mcp/src/__tests__/global-hexdump-live-gate.test.ts:1-60,159` -- the armed-gate skeleton (`liveGateTarget`, `throwawayEnvProblems` from the harness URL, NS1 = `IRIS_NAMESPACE`, NS2 = `USER`, least-privilege recipe, leftovers check); `live-principal-helpers.ts` (`namespaceDatabaseResource`, `isMissingUserError`).
- `packages/iris-dev-mcp/scripts/capture-zzdump-fixtures.mjs` -- the capture-script pattern (`throwaway-iris.mjs session`, markers, refuse `\r`, parse back before writing).
- `packages/iris-dev-mcp/scripts/prepublish-gate.mjs:79-131` -- `gateTestFiles`.
- `scripts/throwaway-iris.mjs` -- `up`/`exec`/`session`/`down`; `IRISHEALTH_COMMUNITY_IMAGE` at l.105.
- Count and doc pins that move (46.1's list, re-derived with `rg` at implementation time): dev 33->34, server 34->35, suite totals 111->112 and 116->117, `developer` 83->84 and 88->89, the `tool_support.md` rollup row to `| 20 | 14 | 0 | **34** | **35** |` and its other counts, `validate-prompts` known names, `ci-package-smoke`, `pre-feature-tool-snapshot.ts` with `tool-visibility-backcompat.test.ts`'s sanity count, `docs-visibility-roster-sync`, `story-40-*-doc-claims`, `story-39-1/3/4-doc-claims`, `story-45-4-back-compat-baseline.json` (recapture with the field-by-field proof 46.1 recorded), README rosters and payload table, `packages/iris-mcp-all/README.md`, `docs/migration-v1-v2.md`, `prd.md` counts, `tools-list-snapshot.json` (`node scripts/gen-tools-list-snapshot.mjs --force`).

## Tasks & Acceptance

**Execution:**
- [ ] `src/ExecuteMCPv2/REST/Routine.cls` -- new class `ExecuteMCPv2.REST.Routine Extends ExecuteMCPv2.REST.Base` (include `%occName`) with `ClassMethod ObjCode() As %Status`: read `name`, `namespace` from `%request.Data`; `ValidateRequired`; strip a trailing `.cls` (any case) and remember it; validate the remaining name (`?.1"%"1A.AN.(1"."1.AN)`, length 1-255) else render `$$$ERROR($$$GeneralError,"Invalid routine or class name '<name>'. Use a routine or class name such as MyApp.Utils.1 or MyApp.Utils.")` through `SanitizeError` before any switch; `SwitchNamespace`; resolve: without the suffix and `$Data(^rOBJ(name))#2` -> `resolvedAs:"routine"` with that one routine; else `base = $Piece($$$nameClassRoutineNameGet(name,0),".",1,*-1)` and for `k = 0..15` each `base.k` with `$Data(^rOBJ(base.k))#2` -> `resolvedAs:"class"`; none -> `resolvedAs:"none"`. Always set `classDefined = ##class(%Dictionary.ClassDefinition).%ExistsId(name)`. Per routine: `routine`, `storedBase64` (`$System.Encryption.Base64Encode(value,1)`), `storedLength`, `subnodes` (each first-level subscript of `^rOBJ(routine)` with a value, at most 16, `{name, length, base64}` of at most its first 256 characters), `indexEntry` (`{timestamp, size}` from `$ListGet(^rINDEX(routine,"OBJ"),1/2)`, or null), `database` (`{system, directory}` from `##class(%SYS.Namespace).GetRoutineDest(ns, routine, "OBJ")` split on `^`). Restore the namespace, render once `{name, namespace, irisVersion: $ZV, resolvedAs, classDefined, routines}`. Catch restores first and renders `SanitizeError(ex.AsStatus())`. No indirection, no `Xecute`, no write. -- AC 46.2.2 (AD-11/12/13/33/35).
- [ ] `src/ExecuteMCPv2/REST/Dispatch.cls` -- add `<Route Url="/routine/objcode" Method="GET" Call="ExecuteMCPv2.REST.Routine:ObjCode" />` in its own commented block after the `/global` block. -- AD-33.
- [ ] `scripts/gen-bootstrap.mjs`, `packages/shared/src/__tests__/bootstrap.test.ts`, `packages/shared/src/bootstrap-classes.ts` -- add the class to both rosters (before `Dispatch`), the expected names and the count; run `pnpm run gen:bootstrap` and record `BOOTSTRAP_VERSION` from `1.3.0+14.d8510ee0a835` to the new value under Design Notes. -- Rules #18, #24, #39.
- [ ] `packages/iris-dev-mcp/src/tools/hex-dump.ts` -- new pure module: `formatHexDump(bytes: Uint8Array, offset: number): string`, the Boundaries layout (label = hex of `offset + i`). ASCII-only source; the text column built with `String.fromCharCode(byte)` (Rule 14). -- AD-12 recorded exception's pin.
- [ ] `packages/iris-dev-mcp/src/tools/objcode-decoder.ts` -- new pure module, imports only `node:zlib` (`zstdDecompressSync`) and `Buffer`: `decodeObjectCode(stored: Uint8Array): ObjectCodeDecode` returning `{decoded: true, header, segments, payload: Uint8Array}` or `{decoded: false, reason}` per the Boundaries layout and bounds; exported constants `OBSERVED_IRIS_VERSION = "2026.2 Build 221U"`, `SEGMENT_COUNT_MAX = 64`, `SEGMENT_BYTES_MAX = 65536`, `OBJECT_CODE_SIGNATURE = "0A090001"`. `header` = `{contentValue (hex), compiledAt (ISO 8601 UTC), compiledAtRaw (the u32), segmentCount, uncompressedLength (sum), unknown: [{offset: 8, length: 2, hex}]}`; `segments[k]` = `{index, compression: "zstd"|"none", uncompressedLength, storedLength, dataOffset, unknown: [{offset, length: 2, hex}]}` (the directory tag; a non-zero gap between entries is added as another `unknown`). Every `zstdDecompressSync` call is inside `try` with `maxOutputLength` and its error becomes the reason. -- AC 46.2.4-46.2.6 (AD-35).
- [ ] `packages/iris-dev-mcp/src/tools/routine.ts` -- add `routineObjcodeTool` (Boundaries declarations): zod `{name: z.string().min(1).max(260), namespace: globalNamespaceField, offset: z.number().int().min(0).optional(), maxBytes: z.number().int().min(1).max(4096).optional()}`; GET `/routine/objcode` with `name` and the resolved namespace; per routine decode, window `[offset, offset + maxBytes)` over the payload (or the stored bytes when not decoded), `formatHexDump`, and assemble `structuredContent` = `{name, namespace, irisVersion, inference, resolvedAs, found, classDefined, reason?, offset, maxBytes, routines: [{routine, database, indexEntry, subnodes: [{name, length, hex, text?}], storedLength, decoded, reason?, header?, segments?, decompressedLength?, dumpOf, offset, returned, truncated, dump}]}` (`text` only when every byte is 0x20-0x7E). `content`: a summary line per routine (`<routine>: stored <n> bytes, <k> segment(s), decompressed <m> bytes, compiled <iso>; showing <r> bytes from offset <o>` plus `; truncated, pass offset=<o+r> to continue`, or `<routine>: not decoded (<reason>); stored bytes shown`), each followed by a blank line and its dump when non-empty; a not-found response is one line with the reason. `IrisApiError` -> `Error reading object code for '<name>': <message>`, `isError:true`. The description: what it returns and when to use it, that structure is inferred from IRIS 2026.2 Build 221U and may differ elsewhere, that it is not a disassembler, the defaults and ceiling, that it is enabled by default, stays on under `dataPolicy: block`, and is turned off with `iris_global_get` unless its own key is set; no REST path. Update the file header. -- AC 46.2.3/46.2.4/46.2.8.
- [ ] `packages/iris-dev-mcp/src/tools/index.ts`, `presets.ts` -- append after `iris_global_hexdump`; `developer.include`, `core.exclude`, a rationale line ("reading stored object code, not the everyday loop"); counts 34. `core` stays 15. -- Rule #53.
- [ ] `packages/iris-mcp-all/src/__tests__/data-policy-scope.ts` -- row `["iris_routine_objcode", residual("Returns stored object code, whose string literals can hold message text; it reads code, not data, so block leaves it on (owner decision 3, 2026-11-29). Restrict it with its governance key.")]` and the scope date; the matching `tool_support.md` PHI row and date. -- AD-26, Rule #56.
- [ ] `packages/iris-mcp-all/src/__tests__/fixtures/sdk-golden-sanctioned-changes.json`, `story-43-4-sanctioned-golden-changes.test.ts` -- entry `46.2/insert/iris_routine_objcode@dev-main` (sanction `S-46.2-objcode-tool`, insert at `/result/tools/33`, `new` = the built tool's `tools/list` object) and five `replace` entries (`S-46.2-objcode-governance`) on the same five pointers as 46.1, `old` = 46.1's `new`, `new` = that value plus the `iris_routine_objcode` key (`true`/`default`) before `iris_server_profiles` and `visibleTools` 35. Generalize `hexdumpToolProblems`/`hexdumpGovernanceProblems` into one checker taking the tool's expected name, title, inputs and story (Rule 2) and register both sanctions. -- AD-15, Frozen-goldens convention.
- [ ] `packages/iris-dev-mcp/scripts/capture-robj-fixtures.mjs` -- new capture tool, `--state <file>` required. Through `node scripts/throwaway-iris.mjs session --namespace HSCUSTOM`: create and compile `ZZ46ObjFixture.Sample` (`%Dictionary.ClassDefinition`/`MethodDefinition`, `Super %RegisteredObject`: `ClassMethod Add(a,b)` `Quit a+b`, `ClassMethod Greet()` `Quit "ZZ46-OBJ-FIXTURE-MARKER"`, `ClassMethod Three(a,b,c)` `Quit a_b_c`), write `@@ZZ46` marker lines carrying `$ZV` and, per fixture routine, the route-shaped fields (base64 with `Base64Encode(...,1)`, subnodes, `^rINDEX` list pieces, `GetRoutineDest`), then delete the class. Fixtures: `string-pair` (`%Library.String`), `ifbasic` (`%csr.csp.IFBASIC`), `tokenauth` (`%SYS.TokenAuth`, deployed), `shardsrv` (`%SYS.SHARDSRV`), `piechart` (`%ZEN.Report.Display.Chart.pieChart.1`), `ensutil` (`EnsUtil`), `user-pair` (`ZZ46ObjFixture.Sample`). Refuse `\r`, parse its own output back, write `src/__tests__/fixtures/robj-captures.json` `{capturedWith, zv, capturedAt, namespace, fixtures: [{id, name, resolvedAs, classDefined, routines: [...]}]}` (2-space JSON, trailing newline). Never hand-edited (Rules #36, #54, #55).
- [ ] `packages/iris-dev-mcp/src/__tests__/fixtures/robj-captures.json` -- produced by the script on the throwaway (Verification). -- AC 46.2.7.
- [ ] `packages/iris-dev-mcp/src/__tests__/hex-dump.test.ts` -- offline pin: for every narrow capture in `zzdump-captures.json`, rebuild the bytes from each line's hex column and assert `formatHexDump(bytes, firstLabel)` equals the capture's `dump` (or its `lineRange` lines) byte for byte; header cites both capture commands. -- AD-12 pin (offline half).
- [ ] `packages/iris-dev-mcp/src/__tests__/objcode-decoder.test.ts` -- over `robj-captures.json`: every routine decodes; `uncompressedLength` = sum of segments = payload length; for routines with an `INT` subnode `indexEntry.size` = `uncompressedLength + 16 + 8n`, otherwise `= storedLength` (P6); `shardsrv` 4 segments, `piechart` segment 1 `none`; `user-pair` `.1` payload contains `ZZ46-OBJ-FIXTURE-MARKER`; `compiledAt` round-trips `compiledAtRaw`. Derived cases (each built in the test from a real fixture by one named byte change, never committed as fixtures): signature changed, count 0 and 65, a segment length 65,537, a record length past the end, method 2, raw length differs, a frame truncated by 1 byte, a frame byte flipped, one trailing byte, an 8-byte value: each `decoded:false` with its reason and no throw. A static check that the module's imports are `node:zlib` (and type-only) and its source has no `eval`, `Function(`, `require(`, `import(` or `child_process`. -- AC 46.2.4-46.2.7.
- [ ] `packages/iris-dev-mcp/src/__tests__/routine-objcode.test.ts` -- offline, mock HTTP with a route `result` assembled from the captures: URL carries `name` and the resolved namespace; window fields and summary text (`maxBytes:32`, `offset:32`, past end); class, `.cls`, not-found and `classDefined:true` responses (not `isError`); an undecodable routine gives `decoded:false`, `dumpOf:"stored"`; invalid params over a real `Client` + `InMemoryTransport` (Rule #46) with no HTTP call; `IrisApiError` text; declarations (hints, scope, title, `mutates`, `parent`). -- AC 46.2.3/46.2.4/46.2.8.
- [ ] `packages/iris-dev-mcp/src/__tests__/routine-objcode-governance.test.ts` -- presets by name, not in `TOOL_PAIRS`, baseline or `DATA_POLICY_BLOCK_KEYS`, enabled under `block` and absent from the startup warning's off list, parent inheritance (`inheritedFrom: "iris_global_get"`; own key wins). -- AD-4/6/7/26.
- [ ] `packages/iris-dev-mcp/src/__tests__/routine-routes-backcompat.test.ts` -- `Dispatch.cls` and the embed carry exactly one `/routine/objcode` line and every pre-story route line unchanged (diff against `git show 8460dcbd1885a6a4389e6917649b3c22b8a07505:src/ExecuteMCPv2/REST/Dispatch.cls`); `Global.cls` hash unchanged from that revision; `Routine.cls`'s source has no `New $NAMESPACE`, no `$Get(` around a method call, no `Xecute`/`@`, no `Set ^`/`Kill ^`, the name check before `SwitchNamespace`, and `Set $NAMESPACE = tOrigNS` first in its `Catch`. -- AC 46.2.2, AD-33.
- [ ] `packages/iris-dev-mcp/src/__tests__/routine-objcode-live-gate.test.ts` and `scripts/prepublish-gate.mjs` -- armed by `IRIS_REQUIRE_LIVE` and skipping on any `throwawayEnvProblems()` reason before any request (the 46.1 skeleton). NS1 = `IRIS_NAMESPACE`, NS2 = `USER`, both named. Setup through the real `iris_doc_put`/`iris_doc_compile` handlers: `ZZ46ObjGate.Sample` in NS1 (marker `ZZ46-GATE-NS1`), `ZZ46ObjGate.Sample` in NS2 (marker `ZZ46-GATE-NS2`), `ZZ46ObjGate.NoCode` in NS1 saved, never compiled. Legs, through `routineObjcodeTool.handler` with a real `IrisHttpClient`:
  - NS1 class: `.0` and `.1` decoded, the `.1` payload contains `ZZ46-GATE-NS1` and NS2's contains `ZZ46-GATE-NS2` (Rule #34);
  - the route's routines for each system fixture of `robj-captures.json` equal the captured ones field for field (same image), and decode as offline;
  - `%Library.String.1` from NS1: `database.directory` ends with `irislib/` and differs from the NS1 class's (AC 46.2.9, a system routine mapped from another database);
  - AD-12 live pin: for `%SYS.SHARDSRV`, `formatHexDump` of stored-byte windows (offset 0 and 65,520, 32 bytes each) equals `globalHexdumpTool.handler` on `rOBJ` / `"%SYS.SHARDSRV"` for the same window;
  - not found and `NoCode`: the matrix responses; the bad names: the route's refusal text;
  - least privilege: role `Qa462Role` = `%Development:U,<namespaceDatabaseResource(NS1)>:R`, user `Qa462Lp`; as `_SYSTEM` first assert `%DB_IRISLIB` has public `R` and NS2's database resource has none; as `Qa462Lp`: the NS1 class and `%Library.String.1` decode, NS2's class gives `isError:true` with `<PROTECT>`;
  - `afterAll` deletes the three classes and the principals (tolerating `isMissingUserError`) and asserts nothing named `ZZ46ObjGate` or `Qa462` is left. Add the file to `gateTestFiles` with a comment naming what it writes. -- AC 46.2.8/46.2.9, the Integration AC; Rules #26, #34, #59.
- [ ] Counts, snapshot and docs -- move every pin in the Code Map (count mechanically, Rule #51); regenerate `tools-list-snapshot.json`; re-measure `pnpm measure:tools-payload` into the README payload table; dev README row and details block (inputs, defaults, ceiling, response fields, the inference label, "enabled by default; stays on under `dataPolicy: block`; off when `iris_global_get` is off"); `tool_support.md` row 34, heading and PHI row. -- Rules #30, #43.
- [ ] `CHANGELOG.md`, `.changeset/story-46-2-object-code-inspector.md` -- `## [Unreleased] - Story 46.2: Object-Code Inspector: Header, Segments and Payload` naming `` `S-46.2-objcode-tool` `` and `` `S-46.2-objcode-governance` ``, the tool, its default state and its parent; changeset `@iris-mcp/dev` and `@iris-mcp/shared` minor with the same summary. No release.
- [ ] DW-798 (ledger, routed by 46.1's rework re-review): `packages/iris-data-mcp/src/__tests__/docdb-register.test.ts` -- add a `46.2` entry to `LATER_STORY_ROUTES` with the exact new `/routine/objcode` route line copied from `Dispatch.cls` (the 44.1 test fails on any other unexpected route line, as CI run 46373060915 showed for 46.1). The armed `story-40-4-qa-live-gate.test.ts` B1 derives its full/developer count from the dev roster since 46.1, so it needs no edit, but it must pass armed. -- AD-33, Rule #19.

**Acceptance Criteria:**
- Given probes P1-P9, when the spec is read, then each AC 46.2.1 question has a recorded answer with its command.
- Given a seeded throwaway running the regenerated embed, when `iris_routine_objcode` reads `ZZ46ObjGate.Sample` in NS1 and in NS2, then each returns `.0` and `.1` decoded and its own namespace's marker in the decompressed payload (Integration AC: consumer `iris_routine_objcode` reads `GET /routine/objcode` through the decoder and produces the observable fields and dump).
- Given the same throwaway, when the tool reads `%Library.String.1` from NS1, then it decodes and its `database.directory` is IRISLIB's, not NS1's.
- Given the same stored bytes, when `formatHexDump` renders a window and `iris_global_hexdump` dumps the same window of the `^rOBJ` node, then the two texts are identical, including a window past offset 0x10000.
- Given the committed captures, when the decoder runs offline, then every fixture decodes to lengths that agree with its header and `^rINDEX` entry, and every derived corruption gives `decoded:false` with a reason and no exception.
- Given a least-privilege account (`%Development:U`, read on NS1's database, no `%All`), when it reads NS1's class, `%Library.String.1` and NS2's class, then the first two decode and NS2's returns `isError:true` with IRIS's `<PROTECT>` text.
- Given no call to the new tool, when the wire-golden, handler-golden, tools-list-snapshot and route-pin suites run, then every pre-existing byte is identical apart from the sanctioned `S-46.2-*` entries and the snapshot's `added` entry.
- Given `pnpm gen:governance-baseline:check` and `pnpm gen:ipm:check`, when they run, then both pass with no file written.

## Spec Change Log

- 2026-11-29, lead (answer to the plan halt): **yes**, decompress with Node's built-in Experimental `node:zlib` `zstdDecompressSync`, as the spec is planned. This is recorded as a spine Stack row ("Zstandard decompression") with its safeguards: length checks against the header, `maxOutputLength`, CI on 22/24/26, fail open to raw bytes. The pinned pure-JavaScript decoder alternative is declined: it would add a third-party dependency, and the owner's request names the stdlib zstd path. The spine's AD-4 parent list now names `iris_routine_objcode` → `iris_global_get`. The spec gate runs after Story 46.1's CI rework closes.
- 2026-11-29, plan stage (probe-driven amendments to `epics.md`, Rule 5 apply-and-report; the lead re-runs the epic-context pre-warm):
  - AC 46.2.2: "the `"INT"` and `"hash"` subnodes ... It reads only `^rOBJ` and `^rINDEX`." became "the entry's subnodes (`"INT"` and `"hash"`; `"MAC"` also occurs) ... mapped to (`%SYS.Namespace:GetRoutineDest`). It reads only `^rOBJ` and `^rINDEX`, plus the class dictionary's existence check (`%Dictionary.ClassDefinition:%ExistsId`), which AC 46.2.8 needs to tell a class without object code from an unknown name." Reasons: P5 (374 entries carry a `MAC` subnode) and AC 46.2.8, which cannot be met from `^rOBJ`/`^rINDEX` alone.
  - AC 46.2.3: "output controls (`maxBytes`, with a documented default and ceiling)" became "output controls (`offset` and `maxBytes` over the dumped bytes, each with a documented default, and `maxBytes` with a ceiling)". Reason: a 250 KB payload cannot be read past the first window without an offset (46.1's `offset` precedent).
  - Not amended, recorded here: the epic context's "the `^rINDEX` OBJ size equals uncompressed + 24" is the one-segment case of P6 (`+ 16 + 8n`), and holds only for entries with an `INT` subnode; the "8-byte directory entry" and "16-bit compressed length before each frame" of C2 are reconciled in P2.

## Review Triage Log

## Design Notes

**Probe results (AC 46.2.1).** Shared instance, profile `default` (`localhost:52773`, IRIS for Health 2026.2 Build 221U), read-only through `iris_execute_command` and two disposable probe classes `ExecuteMCPv2.Temp.ObjProbe462`/`463` (deleted; `%ExistsId` 0, no `^rOBJ` left, no Temp class left). Offsets in P1-P2 are 1-based as printed by the probes.
- P1 one segment: bytes 1-4 content value; 5-8 compile time, u32 LE Unix seconds; 9-10 vary (unknown); 11-14 `0A 09 00 01` on all 32,445 HSCUSTOM and 13,642 `%SYS` entries; 15-18 segment count. With n = 1 the header is the 28 bytes IRISDecomp describes.
- P2 several segments: directory entry k at byte 19+8k = 2 bytes (`01 00` or `02 00` when n = 1; `02 0k` when n > 1) + u32 uncompressed length; the 2 bytes between entries are `00 00` in every entry. Records start at byte 17+8n: u16 method, u16 stored length, data. Method 1 starts with the Zstandard magic `28 B5 2F FD`, and in all 33,504 frames the frame header's content size equals the directory length, with no checksum flag. Method 0 is raw data whose stored length equals the directory length: 4 segments in HSCUSTOM, each the last of a 2-segment routine (`%ZEN.Report.Display.Chart.pieChart.1`, `%ZEN.SVGComponent.comboChart.1`, `%ZEN.SVGComponent.diffChart.1`, `HS.FHIR.DTL.vDSTU2.Model.Resource.FamilyMemberHistory.1`). Every walk ends exactly at the last byte. HSCUSTOM segment counts 1: 31,527, 2: 813, 3: 85, 4: 12, 5: 2, 6: 3, 7: 2, 8: 1; per-segment length at most 65,536; no wide value; largest 133,188 bytes (`%SYS.SHARDSRV`, frames at 53, 29047, 61121, 92631, as C2 said). C2's "8-byte entry" is the 6-byte entry plus the 2-byte gap; its "16-bit length before each frame" follows the 16-bit method.
- P3 other compressors: none; raw storage occurs (P2).
- P4 code routines beyond `.1`: `.2` for 11 classes (`%MV.Verbs`, `%csr.csp.*BASIC`, e.g. `%csr.csp.IFBASIC.0/.1/.2`); no `.3` or higher.
- P5 subnodes: `INT` on 32,034 entries (a `$HOROLOG`-like text), `hash` on 10,937 (20 bytes), `MAC` on 374 (`*.G1` generator routines, `$HOROLOG`-like); no numeric subnode in either namespace (C3 holds); every entry has a top-node value.
- P6 `^rINDEX(name,"OBJ")` is `$LB("<local date time>", size)`; size = total uncompressed + 16 + 8n for the 32,034 entries with `INT`, and the stored length for the 411 without (`%SYS.*` routines such as `%SYS.SHARDSRV`).
- P7 `GetRoutineDest(ns, rtn, "OBJ")`: `^/usr/irissys/mgr/irislib/` for `%Library.String.1`, `^/usr/irissys/mgr/enslib/` for `EnsUtil`, `^/durable/iris/mgr/HSCUSTOM/` for user code, and the namespace's default for a name with no object code. `$zutil(135,23,cls)` returned a 120-character class name unchanged.
- P8 Node `zlib.zstdDecompressSync` (`zstd-probe.mjs` in the session scratchpad, on copies of IRISDecomp's `.raw`/`.bin` samples, in `node:22.17.0-slim` (pulled and removed), `node:22.22.3-slim`, `node:24.15.0-slim`, `node:26.0.0-slim` and the host's 26.8.1): present without a flag or a runtime warning on all five; output byte-identical to IRISDecomp's `.bin` files (themselves identical from Python's `compression.zstd` and the `zstd` 1.5.7 CLI); a `maxOutputLength` below the size throws `ERR_BUFFER_TOO_LARGE`; a frame cut to 20 bytes returns partial output without error on 22.17.0-26.0.0 and throws `Z_BUF_ERROR` on 26.8.1, so the exact-length check is load-bearing. The Node documentation marks every Zstandard API "Stability: 1 - Experimental" on v22 and v26 (no "marked stable" history entry). `@types/node` 22.20.5 types it.
- P9 IRIS: `$System.Util.Decompress` of a bare frame and of the whole `^rOBJ` value both raise `<ILLEGAL VALUE>`; `Compress(x,"zstd")` prepends a little-endian length of 1-3 bytes, and prefixing that to a `^rOBJ` frame still fails. Decompression on IRIS has no documented path.

**The open decision (see Auto Run Result).** The plan uses `node:zlib` (P8) with every output length checked. It is drafted that way so that only the Stack decision needs an answer.

**Response shape (46.2 ships it complete; 46.3 adds fields).** Route `result`: `{name, namespace, irisVersion, resolvedAs: "routine"|"class"|"none", classDefined, routines: [{routine, storedBase64, storedLength, subnodes: [{name, length, base64}], indexEntry: {timestamp, size}|null, database: {system, directory}}]}`. Tool `structuredContent`: Tasks (`routineObjcodeTool`). Field names checked against the suite: `found` keeps its meaning (the item exists); `resolvedAs`, `decoded`, `segments`, `dumpOf`, `storedLength`, `decompressedLength`, `compiledAt`, `subnodes`, `irisVersion`, `inference` are new; `offset`, `returned`, `truncated`, `dump` keep 46.1's meanings over bytes. `INT`/`MAC` values are shown as `text`, not converted: the tool does not claim they are `$HOROLOG` (Rule #11 applies to `compiledAt`, which is converted with `compiledAtRaw` beside it).

**Defaults:** `maxBytes` 1024, ceiling 4096, per routine (a full 4096-byte window is about 20 KB of dump; a class with three routines stays near the 50 KB inline threshold only at the ceiling). The route returns whole values (largest observed 178 KB as base64).

**Governing ADs:** AD-4 (`mutates:"read"`, hints, `parent: "iris_global_get"`; lead: AD-4's parent list gains this key, Rule 20), AD-5, AD-6 (parent inheritance; the `block` seed is not inherited), AD-7, AD-11, AD-12 (thin route; decoding and rendering in TypeScript; the renderer pinned to `GET /global/dump`), AD-13, AD-14 (new bootstrapped class, both rosters, no IPM), AD-15 (golden ledger), AD-26 (residual row, stays on under `block`), AD-31 (IRIS's `<PROTECT>`), AD-33 (additive route), AD-35 (all five points). Conventions: Tool results, Error text, Live gates, Frozen goldens, Live testing on a shared instance, Probes and references (verified on IRIS 2026.2 Build 221U).

**Extend, don't copy (Rule 2):**
- `ObjCode` follows `DumpGlobal`'s handler shape in a new class: a routine name grammar differs from a global name's, and `Global.cls` stays byte-identical (46.1's pin).
- `formatHexDump` duplicates `FormatDump`'s layout in TypeScript by design: AD-12 records the two renderings and requires the pin (offline against the captures, live against the route).
- `routineObjcodeTool` reuses `globalNamespaceField`; its `offset` copies `globalHexdumpTool`'s zod chain with a bytes description (the text differs, and the 46.1 tool's wire bytes are frozen in the golden ledger).
- The 43.4 checkers are generalized, not copied (Tasks).
- The live gate reuses the 46.1 gate's skeleton, `namespaceDatabaseResource` and `isMissingUserError`.

**Integration ACs, Consumes and Consumed-by:**
- Consumes: `ExecuteMCPv2.Utils` validators and `SanitizeError`; `%SYS.Namespace:GetRoutineDest`; `%Dictionary.ClassDefinition:%ExistsId`; 46.1's `GET /global/dump` (through `globalHexdumpTool`) and `zzdump-captures.json` as the renderer's oracle; `globalNamespaceField`.
- Consumed-by: Story 46.3 reads `decodeObjectCode`'s `payload` per routine for the method table, name pool and method blocks, and renders block dumps with `formatHexDump`; the capstone `epic46-capstone-gate.test.ts` decodes `robj-captures.json` and pins `formatHexDump` against `zzdump-captures.json`. Rule #52 seam: 46.2 owns the route, the decoder (reading, header, segments, decompression), the renderer, the payload window and the inference label; 46.3 adds fields to the routine entries and the `method` filter, and does not change these.
- The in-story Integration AC is the two-namespace live AC above.

**Ledger inbox:** none.

**`BOOTSTRAP_VERSION`:** from `1.3.0+14.d8510ee0a835`; the implement stage appends the new value.

## Verification

Closed-port env for every TypeScript command (`$CP`): `IRIS_HOST=127.0.0.1 IRIS_PORT=1 IRIS_NAMESPACE=HSCUSTOM IRIS_HTTPS=false IRIS_TEST_HOST=127.0.0.1 IRIS_TEST_PORT=1`, `IRIS_REQUIRE_LIVE` unset. Every call uses `timeout: 600000`.

**Commands:**
- (loop) `pnpm turbo run build` -- expected: exit 0.
- (loop) `pnpm run gen:bootstrap && pnpm run gen:bootstrap && git diff --stat packages/shared/src/bootstrap-classes.ts` -- expected: the second run reports no change.
- (loop) `$CP pnpm --filter @iris-mcp/dev exec vitest run src/__tests__/hex-dump.test.ts src/__tests__/objcode-decoder.test.ts src/__tests__/routine-objcode.test.ts src/__tests__/routine-objcode-governance.test.ts src/__tests__/routine-routes-backcompat.test.ts src/__tests__/routine.test.ts src/__tests__/index.test.ts src/__tests__/presets.test.ts src/__tests__/routine-objcode-live-gate.test.ts src/__tests__/global-routes-backcompat.test.ts` -- expected: green; the live gate skips (unarmed).
- (loop) `$CP pnpm --filter @iris-mcp/shared exec vitest run src/__tests__/bootstrap.test.ts` -- expected: green.
- (loop) `$CP pnpm --filter @iris-mcp/all exec vitest run src/__tests__/story-43-1-sdk-wire-golden.test.ts src/__tests__/story-43-4-sanctioned-golden-changes.test.ts src/__tests__/tools-list-snapshot.test.ts src/__tests__/docs-visibility-roster-sync.test.ts src/__tests__/data-policy-scope.test.ts src/__tests__/readonly-hint-crosscheck.test.ts` -- expected: green.
- (loop) `pnpm gen:governance-baseline:check && pnpm gen:ipm:check && node scripts/gen-tools-list-snapshot.mjs --check` -- expected: pass, nothing written.
- (loop) Live, on a throwaway only (never `localhost:52773`, never a tool's default target), each step its own call:
  1. `lsof -nP -iTCP:52792 -sTCP:LISTEN` -- expected: empty (another project's profile names 52792; else 52793 after the same check, else stop).
  2. `node scripts/throwaway-iris.mjs up --image <IRISHEALTH_COMMUNITY_IMAGE> --namespace HSCUSTOM --host-port 52792 --state <scratchpad>/tw462.json` -- expected: exit 0.
  3. `node scripts/throwaway-iris.mjs exec --state <scratchpad>/tw462.json -- node scripts/ci-seed-throwaway.mjs` (after the build; again after every `gen:bootstrap`) -- expected: exit 0, the embed deployed and HSCUSTOM interoperability-enabled.
  4. (first pass, and when the fixture list changes) `node packages/iris-dev-mcp/scripts/capture-robj-fixtures.mjs --state <scratchpad>/tw462.json`, then `git diff --stat packages/iris-dev-mcp/src/__tests__/fixtures/` and a `JSON.parse` of the file -- expected: text JSON with the 7 fixtures; a fixture routine missing from the namespace fails the script by name (never a silent drop).
  5. `node scripts/throwaway-iris.mjs exec --state <scratchpad>/tw462.json -- pnpm --filter @iris-mcp/dev exec vitest run src/__tests__/routine-objcode-live-gate.test.ts` -- expected: every leg passes, none skips, the leftovers check is clean.
  6. `node scripts/throwaway-iris.mjs exec --state <scratchpad>/tw462.json -- pnpm --filter @iris-mcp/dev exec vitest run src/__tests__/global-hexdump-live-gate.test.ts` -- expected: green (46.1 unchanged).
  7. `node scripts/throwaway-iris.mjs down --state <scratchpad>/tw462.json`, then `docker ps -a --filter label=iris-mcp.owner=throwaway` -- expected: the header only.
- (once) `$CP pnpm --filter @iris-mcp/dev test` -- expected: green (about 6 min).
- (once) `$CP pnpm --filter @iris-mcp/shared test` -- expected: green.
- (once) `$CP pnpm --filter @iris-mcp/all exec vitest run --shard=1/3`, then `--shard=2/3`, then `--shard=3/3`, each its own call -- expected: green (the suite takes about 12.5 min).
- (once) `$CP pnpm --filter @iris-mcp/data test`, then `@iris-mcp/admin`, `@iris-mcp/interop`, `@iris-mcp/ops`, each its own call -- expected: green (46.1's CI red came from the data package, which its own Verification never ran; DW-798).
- (once) Live, armed, exactly as CI runs it, on the step-2 throwaway before step 7: `node scripts/throwaway-iris.mjs exec --state <scratchpad>/tw462.json -- node scripts/ci-live-suite.mjs prepublish-all` -- expected: 0 failed, 0 unlisted skips (about 10.5 min). Also run `prepublish-dev` the same way. (46.1's second CI red was an armed count pin no unarmed run could see.)

**Shared surfaces:** the dev tool roster and presets (33->34, `developer` 83/88->84/89, `core` 15 unchanged); suite totals 111/116->112/117; `tools-list-snapshot.json`; `sdk-golden-sanctioned-changes.json` and the 43.4 shapes registry; `DATA_POLICY_SCOPE_ROWS` and its date; the bootstrap rosters, the embed and `BOOTSTRAP_VERSION`; the `Dispatch` routes; `gateTestFiles`; the README rosters and payload table; `tool_support.md` (heading, rows, rollup, PHI table); `pre-feature-tool-snapshot.ts`; `story-45-4-back-compat-baseline.json`; `packages/iris-data-mcp/src/__tests__/docdb-register.test.ts` (`LATER_STORY_ROUTES`, DW-798); the armed `story-40-4-qa-live-gate.test.ts` B1 count (derived); the CHANGELOG top entry.

Every test added or changed passes on a fresh environment, in either order.

**Planned mutations (Rule 19; the implement stage records the observed red).**
- AC 46.2.4: read the compile time big-endian -> `objcode-decoder.test.ts` round-trip red.
- AC 46.2.4: start records at `18 + 8n` -> every multi-segment fixture red.
- AC 46.2.5: drop the exact-length check after decompression -> the truncated-frame derived case red on Node < 26.8 (CI's 22.x leg) and the byte-flip case red.
- AC 46.2.5: accept method 0 without the length check -> the raw-length derived case red.
- AC 46.2.5: let a throw escape -> any derived case red.
- AC 46.2.6: add `import("node:fs")` to the decoder -> the static check red.
- AD-12 pin: pad `formatHexDump` lines to 61 -> `hex-dump.test.ts` and the live pin red.
- AC 46.2.2: read `.0` to `.1` only -> `ifbasic` (`.2`) red; drop the `.cls` rule -> the suffix test red.
- AC 46.2.8: render an error for `resolvedAs:"none"` -> the not-found tests red.
- AC 46.2.9: grant the role NS2's resource -> the `<PROTECT>` leg red; skip `SwitchNamespace` -> the two-namespace leg red.
- AD-4: remove `parent` -> the governance test red.

## Auto Run Result

Status: ready-for-dev
Blocking condition: none (the plan's intent gap on Node's Experimental `node:zlib` Zstandard API was answered "yes" by the Project Lead on 2026-11-29; see the Spec Change Log and the spine Stack row)

**Plan summary.** Route `GET /routine/objcode` in a new bootstrapped class `ExecuteMCPv2.REST.Routine`; pure TypeScript `objcode-decoder.ts` and `hex-dump.ts`; tool `iris_routine_objcode` (read, enabled, `parent: iris_global_get`, `developer`/not `core`, stays on under `block`); live-captured `robj-captures.json` (7 fixtures incl. multi-segment, raw-segment, `.2`, deployed and object-code-only); an armed two-namespace, least-privilege live gate with the AD-12 renderer pin. `epics.md` AC 46.2.2 and 46.2.3 amended in place (Spec Change Log). Shared-instance probes left nothing behind; the probe-pulled `node:22.17.0-slim` image was removed; no throwaway was started.
