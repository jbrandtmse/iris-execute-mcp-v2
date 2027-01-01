#!/usr/bin/env node
/**
 * Story 34.6 AC 34.6.3 — the packaging/prepublish enforcement surface.
 *
 * `IRIS_REQUIRE_LIVE` (the opt-in switch that turns the epic-done gate's graceful skip
 * into a hard failure — see `src/__tests__/execute-classmethod-epic-gate.test.ts`) is set
 * by this script and by nothing else on this package's packaging path. Without it a release
 * could be packaged with IRIS completely unreachable, all six gate legs silently skipped, and the
 * suite reporting green throughout. `npm`/`pnpm` invoke a package's `prepublishOnly`
 * script automatically before `npm publish`/`pnpm publish` (and `--dry-run` still runs
 * it, without uploading anything) — that hook IS the packaging boundary for this
 * package, so it is where the gate gets armed.
 *
 * ARGUMENTS AND CI. Every command-line argument after the script name is forwarded to `vitest run`,
 * after the gate files, so a caller can ask for a reporter (`--reporter=json --outputFile.json=<file>`);
 * with no extra argument the run is what it always was. CI (`.github/workflows/ci.yml`) runs this
 * script through `pnpm run prepublishOnly` and `scripts/ci-live-suite.mjs prepublish-dev`, armed, against a
 * seeded throwaway IRIS (`scripts/throwaway-iris.mjs`), and fails the suite when a test of the roster
 * skipped without an allowlist entry.
 *
 * Implemented as a plain Node script rather than an inline
 * `IRIS_REQUIRE_LIVE=1 vitest run ...` `package.json` command: that POSIX
 * env-var-prefix shell syntax silently fails on Windows (this repo's own dev/publish
 * environment) without a `cross-env` dependency the project does not otherwise need —
 * `npm`/`pnpm` run `package.json` scripts through a bare `cmd.exe` on Windows, which has
 * no such syntax and would instead try (and fail) to execute a program literally named
 * `IRIS_REQUIRE_LIVE=1`. Setting the env var in Node (`process.env`, inherited by the
 * spawned child) is OS-agnostic by construction.
 *
 * `pnpm exec vitest ...` is spawned through `cmd.exe /d /s /c` on Windows rather than
 * called bare — mirrors the fix already established in this repo for the identical
 * `spawn("npx")`-cannot-execute-`.cmd`-shim class of failure (Story 32.2, CVE-2024-27980
 * hardening): `spawn("pnpm", [...])` without a shell cannot execute the `pnpm.cmd` shim
 * on Windows either.
 *
 * Story 34.7 AC 34.7.5 (ledger `34-6-CR-11`): this gate runs vitest over TypeScript
 * SOURCE, not the built `dist/` — so, like `scripts/verify-iris-reachable.mjs`, it
 * never verified `@iris-mcp/dev`'s own package actually got BUILT before packaging.
 * Runs `scripts/lib/dist-freshness.mjs`'s `checkDistFresh` FIRST, against this
 * package's own `packageDir` (computed below from this script's own location, which —
 * unlike the shared repo-root script — genuinely IS this package, so self-referential
 * by construction here too).
 */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { checkDistFresh } from "../../../scripts/lib/dist-freshness.mjs";

const packageDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

const distCheck = checkDistFresh(packageDir, "@iris-mcp/dev");
if (!distCheck.ok) {
  console.error(`[prepublish-gate] FAILED CLOSED: ${distCheck.reason}`);
  process.exit(1);
}
console.log(
  distCheck.skipped
    ? "[prepublish-gate] @iris-mcp/dev declares no dist/ build output of its own — build-freshness check skipped."
    : "[prepublish-gate] @iris-mcp/dev's dist/ is present and fresh.",
);

// Story 34.8 code review: every live-IRIS gate file must be listed here, NOT just the
// epic gate. Each of these uses the same `beforeAll` probe + `ctx.skip()` shape, which
// silently SKIPS when IRIS is unreachable or the fixtures are not deployed — green, with
// nothing actually verified. `IRIS_REQUIRE_LIVE=1` (below) is what converts that skip into
// a hard failure, and it only applies to the files named here. `request-body-utf8-decode`
// is the ONLY end-to-end proof that non-ASCII request bodies decode correctly; omitting it
// meant a publish could ship that fix entirely unexecuted — the same defect class already
// recorded as ledger `34-4-R3` / AC 34.6.3 and fixed for the epic gate.
// Story 36.2 code review: Epic 36's two live gates were absent from this list, so
// `IRIS_REQUIRE_LIVE` was never set on them on any path (Rule #59 — "an arming env var
// nothing sets"): Story 36.1's running-result contract gate, and Story 36.2's
// `iris_test_status` capstone (AC 36.2.4, "armed like epic35-defect-gate.test.ts").
// Both need the `src/ExecuteMCPv2/QAFixtures/*.cls` fixtures deployed on the target.
// Story 36.4: the `iris_global_get`/`set`/`kill` subscript-injection security gate
// (ledger `36-2-CR-1`) — pins that the fixed `ExecuteMCPv2.REST.Global:BuildGlobalRef`
// addresses every payload as literal data, including the read-only-preset governance
// bypass leg, on the real HTTP route this package ships.
const gateTestFiles = [
  "src/__tests__/execute-classmethod-epic-gate.test.ts",
  "src/__tests__/request-body-utf8-decode.test.ts",
  "src/__tests__/execute-tests-running-contract-epic-gate.test.ts",
  "src/__tests__/test-status-epic-gate.test.ts",
  "src/__tests__/global-injection-epic-gate.test.ts",
  // `iris_doc_put` / `iris_doc_load` against the real Atelier `PUT /doc`: BOM strip and a
  // refused write reported as an error (writes only disposable ExecuteMCPv2.Temp.QaStory380* docs).
  "src/__tests__/doc-put-bom-live-gate.test.ts",
  // `iris_doc_get` line ranges against the real Atelier `GET /doc` (AD-24 version-token record included):
  // writes only the disposable ExecuteMCPv2.Temp.QaStory382Range.cls/.mac and ...QaStory382Token.cls docs.
  "src/__tests__/doc-get-range-live-gate.test.ts",
  // `iris_doc_put` Storage-drop guard and version-checked save against the real Atelier `PUT /doc`:
  // writes only the disposable ExecuteMCPv2.Temp.QaStory383Guard (compiled, 2 rows), ...Multi, ...NoStorage,
  // ...Shape and ...Rtn documents, and removes them, their data and their globals.
  "src/__tests__/doc-put-storage-guard-live-gate.test.ts",
  // `iris_doc_edit` line edits against the real Atelier `GET /doc` and `PUT /doc` (version-checked save, re-read):
  // writes only the disposable ExecuteMCPv2.Temp.QaStory384Edit.cls, ...Store.cls (persistent, compiled) and ...Rtn.mac documents.
  "src/__tests__/doc-edit-live-gate.test.ts",
  // `iris_sql_execute` / `iris_sql_query` safety against the real /dev/sql/execute route: writes only the disposable
  // ExecuteMCPv2.Temp.QaStory385Gate.cls and ...QaStory385GateAudit.cls (persistent, compiled) documents, their data and globals.
  "src/__tests__/sql-safety-live-gate.test.ts",
  // Story 38.7 QA: `modifiedSince` refused with no request on the wire, `iris_doc_load` ignoreConflict:false against IRIS's own 409,
  // and `iris_env_promote` execute on a target PUT IRIS answers with HTTP 200 and a status: writes only the disposable
  // ExecuteMCPv2.Temp.QaStory387Mod, ...LoadA/B/C and ...PromA/B (the last two compiled) documents.
  "src/__tests__/story-38-7-qa-live-gate.test.ts",
  // Story 39.0 QA: the examples of the shared `type` description against the real Atelier docnames route, through
  // `iris_doc_list` and `iris_package_list` (read-only GETs; writes nothing).
  "src/__tests__/doc-type-description-live-gate.test.ts",
  // Story 42.11: the Storage-drop guard on `iris_doc_load` (the GET read, the 409 read, the override), the `iris_doc_xml_export`
  // import and `iris_env_promote` execute against the real Atelier: writes only the disposable ExecuteMCPv2.Temp.QaStory4211Load,
  // ...Xml and ...Prom documents (persistent, compiled, no data rows), and removes them and any global that carries the name.
  "src/__tests__/storage-guard-write-paths-live-gate.test.ts",
  // Story 42.11 QA: what the same guard does NOT refuse on the real Atelier (a file that keeps the Storage under both `ignoreConflict`
  // values, a class that is new, the import of the tool's own export, a promotion whose source keeps the Storage): writes only the
  // disposable ExecuteMCPv2.Temp.QaStory4211NdLoad, ...NdNew, ...NdXml and ...NdProm documents (persistent, no data rows), and removes them.
  "src/__tests__/story-42-11-qa-live-gate.test.ts",
  // Story 44.7 (DW-754, DW-755, DW-756): the compile check of `iris_doc_compile` (a partial failure, a wildcard, a clean compile),
  // `iris_doc_load` with `compile: true` and `iris_env_promote` execute, and the evidence that the `iris_doc_xml_export` import names
  // a failed class: writes only the disposable ExecuteMCPv2.Temp.QaStory447 documents (a failing class and persistent classes with no
  // data rows), and removes them and any global that carries the name.
  "src/__tests__/compile-check-live-gate.test.ts",
  // Story 45.1 (S-45.1-sql-privileges): `iris_sql_query` / `iris_sql_execute` as a least-privilege account against the real /dev/sql/execute
  // route (SQLCODE -99 refusals, the ordering ahead of every decline, GRANT and REVOKE). Writes the disposable ExecuteMCPv2.Temp.QaStory451Priv
  // class (persistent, compiled, one SqlProc), its data and counter global, and, ONLY on a throwaway (IRIS_THROWAWAY from scripts/throwaway-iris.mjs;
  // otherwise its legs skip), the role QaStory451Role and the user QaStory451Lp; removes all of them and asserts nothing named QaStory451 is left.
  "src/__tests__/sql-privileges-live-gate.test.ts",
  // Story 46.1 (S-46.1-hexdump-tool): `iris_global_hexdump` against the real `GET /global/dump` route, byte for byte against the
  // ZZDUMP captures of fixtures/zzdump-captures.json, in two namespaces and as a least-privilege account (a `<PROTECT>` refusal).
  // ONLY on a throwaway (IRIS_THROWAWAY from scripts/throwaway-iris.mjs; on any other target every leg skips before a request is
  // sent) it writes the global ^ZZ46HexGate in the target namespace and in USER, the role Qa461Role and the user Qa461Lp; it
  // removes all of them and asserts that nothing named ZZ46HexGate or Qa461 is left.
  "src/__tests__/global-hexdump-live-gate.test.ts",
  // Story 46.2 (S-46.2-objcode-tool): `iris_routine_objcode` against the real `GET /routine/objcode` route: a class compiled in two
  // namespaces (each payload holds its own marker), system routines read on decoded fields only (never their bytes), a routine mapped
  // from IRISLIB, an authored multi-segment class whose stored bytes pin the TypeScript hex renderer against `GET /global/dump`, and a
  // least-privilege account (a `<PROTECT>` refusal). ONLY on a throwaway (IRIS_THROWAWAY from scripts/throwaway-iris.mjs; on any other
  // target every leg skips before a request is sent) it writes the classes ZZ46ObjGate.Sample (target namespace and USER, compiled),
  // ZZ46ObjGate.Large (compiled), ZZ46ObjGate.Wide (compiled) and ZZ46ObjGate.NoCode (saved, never compiled), the role Qa462Role and the
  // user Qa462Lp; it removes all of them and asserts that nothing named ZZ46ObjGate or Qa462 is left.
  "src/__tests__/routine-objcode-live-gate.test.ts",
];

// `--no-file-parallelism`: these files all drive ONE live IRIS instance and share its
// Atelier async work queue and the QAFixtures classes. Run in parallel (vitest's default),
// two files' test runs overlap on that shared state and a gate fails on an interleaving
// rather than on a defect (DW-511). Sequential file execution makes each file see only its own runs.
const vitestArgs = ["exec", "vitest", "run", "--no-file-parallelism", ...gateTestFiles, ...process.argv.slice(2)];

const env = { ...process.env, IRIS_REQUIRE_LIVE: "1" };

console.log(
  `[prepublish-gate] Running ${gateTestFiles.length} live-IRIS gate file(s) with ` +
    "IRIS_REQUIRE_LIVE=1 — this MUST fail closed (non-zero exit) if IRIS is " +
    `unreachable or the reproduction fixtures are not deployed:\n  - ${gateTestFiles.join("\n  - ")}`,
);

const result =
  process.platform === "win32"
    ? spawnSync("cmd.exe", ["/d", "/s", "/c", "pnpm", ...vitestArgs], {
        cwd: packageDir,
        stdio: "inherit",
        env,
      })
    : spawnSync("pnpm", vitestArgs, {
        cwd: packageDir,
        stdio: "inherit",
        env,
      });

if (result.error) {
  console.error("[prepublish-gate] Failed to spawn the gate:", result.error);
  process.exit(1);
}

if (result.status !== 0) {
  console.error(
    "[prepublish-gate] FAILED CLOSED: a live-IRIS gate did not pass with IRIS_REQUIRE_LIVE=1. " +
      "Publishing must not proceed. Point IRIS_HOST/IRIS_PORT/IRIS_USERNAME/IRIS_PASSWORD/IRIS_NAMESPACE at a " +
      "reachable IRIS instance with src/ExecuteMCPv2/Tests/ loaded, then retry.",
  );
}

process.exit(result.status ?? 1);
