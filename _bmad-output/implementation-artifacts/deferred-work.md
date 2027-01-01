# Deferred Work Ledger

See _bmad/custom/skill-rules.md Rule 15 (entry grammar) and Rule 17 (the drain).

### DW-1: [L5.0-pastend-flag] pastEnd flag added to PaginateResult
- source: legacy:5.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Removed as dead code; no consumer existed after 7 epics; field removed from PaginateResult, paginate() and tests.
- 2026-10-14T10:47:48Z status=resolved-by:8-0-epic-7-deferred-cleanup owner=5-0-epic-4-deferred-cleanup by=migration note=Removed as dead code; no consumer existed after 7 epics; field removed from PaginateResult, paginate() and tests.

### DW-2: [L5.2-productioncontrol-timeout-zero-override] tTimeout=0 silently overrides caller-supplied zero timeout (Interop.cls:148)
- source: legacy:5.2 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: If tTimeout=0 Set 120 treats an intentional immediate stop as omitted; pre-existing; fix is a %IsDefined presence check.
- 2026-10-14T10:47:48Z status=routed owner=burndown by=migration note=If tTimeout=0 Set 120 treats an intentional immediate stop as omitted; pre-existing
- 2026-10-15T11:47:31Z status=wontfix-accepted by=x0 note=reopen_if=a caller reports iris_production_control stop/restart with timeout:0 waiting 120s, or requests a 0-second graceful stop; Still present Interop.cls:180-181 (If tTimeout=0 Set tTimeout=120) - the Rule #15 sanctioned coercion+default idiom; timeout:0 immediate stop is not a documented use

### DW-3: [L5.2-productionsummary-inner-catch-swallow] ProductionSummary inner catch block swallows errors silently
- source: legacy:5.2 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Added console log for skipped namespaces with error reason in Interop.cls.
- 2026-10-14T10:47:48Z status=resolved-by:8-0-epic-7-deferred-cleanup owner=5-2-production-lifecycle-tools by=migration note=Added console log for skipped namespaces with error reason in Interop.cls.

### DW-4: [L5.2-productionmanage-classdef-existsid] ProductionManage uses %Dictionary.ClassDefinition.%ExistsId
- source: legacy:5.2 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: IRIS API limitation; non-production class with the same name is an unlikely edge case with no practical impact.
- 2026-10-14T10:47:48Z status=wontfix-accepted owner=5-2-production-lifecycle-tools by=migration note=IRIS API limitation; same-name non-production class is unlikely; reopen_if=unknown

### DW-5: [L5.2-productioncontrol-zod-name-optional] productionControlTool Zod schema marks name optional for all actions
- source: legacy:5.2 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Added .refine() validation requiring name for start and restart actions.
- 2026-10-14T10:47:48Z status=resolved-by:8-0-epic-7-deferred-cleanup owner=5-2-production-lifecycle-tools by=migration note=Added .refine() validation requiring name for start and restart actions.

### DW-6: [L5.3-itemmanage-set-ignores-unknown-keys] ItemManage set silently ignores unknown settings keys
- source: legacy:5.3 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Acceptable behavior; unknown keys are ignored per standard IRIS configuration patterns.
- 2026-10-14T10:47:48Z status=by-design owner=5-3-production-item-and-auto-start-tools by=migration note=Acceptable behavior; unknown keys are ignored per standard IRIS configuration patterns.

### DW-7: [L5.3-itemmanage-set-save-consistency] ItemManage set save/update consistency
- source: legacy:5.3 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Pre-existing IRIS pattern limitation with no simple rollback mechanism; no incidents reported.
- 2026-10-14T10:47:49Z status=wontfix-accepted owner=5-3-production-item-and-auto-start-tools by=migration note=no rollback mechanism exists in IRIS; no incidents; reopen_if=a partial-save inconsistency is reported on item set

### DW-8: [L5.5-lookuptransfer-import-additive-merge] LookupTransfer import is additive/merge
- source: legacy:5.5 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Merge semantics are safer than replace; tool description is adequate.
- 2026-10-14T10:47:49Z status=by-design owner=5-5-credential-and-lookup-table-tools by=migration note=Merge semantics are safer than replace; tool description is adequate.

### DW-9: [L5.5-credentialmanage-empty-username-password] CredentialManage empty string username/password handling
- source: legacy:5.5 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Edge case; users can delete and recreate credentials instead of clearing fields.
- 2026-10-14T10:47:49Z status=wontfix-accepted owner=5-5-credential-and-lookup-table-tools by=migration note=Edge case; users can delete and recreate credentials instead of clearing fields; reopen_if=unknown

### DW-10: [L5.7-probecustomrest-duck-typing] probeCustomRest duck-typing instead of instanceof
- source: legacy:5.7 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Cosmetic improvement; works reliably in practice.
- 2026-10-14T10:47:49Z status=wontfix-accepted owner=5-7-iris-interop-mcp-unit-and-integration-tests by=migration note=Cosmetic improvement; works reliably in practice; reopen_if=unknown

### DW-11: [L5.7-no-integration-tests-interoprest-ruleget-transformtest] Retro Follow-Through: test production + integration tests
- source: legacy:5.7 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Requires IRIS test production setup; unit tests provide adequate coverage.
- 2026-10-14T10:47:49Z status=wontfix-accepted owner=5-7-iris-interop-mcp-unit-and-integration-tests by=migration note=Requires IRIS test production setup; reopen_if=an integration test production fixture exists in the repo

### DW-12: [L6.0-no-npm-script-gen-bootstrap] No npm script for gen-bootstrap.mjs
- source: legacy:6.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Added gen:bootstrap script to root package.json.
- 2026-10-14T10:47:49Z status=resolved-by:8-0-epic-7-deferred-cleanup owner=6-0-epic-5-deferred-cleanup by=migration note=Added gen:bootstrap script to root package.json.

### DW-13: [L6.0-gen-bootstrap-missing-cls-handling] No error handling in gen-bootstrap.mjs for missing .cls files
- source: legacy:6.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Node already provides clear error messages for missing files; low value add.
- 2026-10-14T10:47:49Z status=wontfix-accepted owner=6-0-epic-5-deferred-cleanup by=migration note=Node already provides clear error messages for missing files; low value add; reopen_if=unknown

### DW-14: [L6.3-ac1-start-time-field] AC1 start time field (jobs list)
- source: legacy:6.3 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: IRIS %SYS.ProcessQuery does not expose start time; cannot be implemented without IRIS-side changes.
- 2026-10-14T10:47:49Z status=wontfix-accepted owner=6-3-jobs-and-locks-tools by=migration note=IRIS %SYS.ProcessQuery does not expose start time; reopen_if=%SYS.ProcessQuery exposes a process start time property

### DW-15: [L6.3-no-os-unit-test-dual-format-owner-parsing] No ObjectScript unit test for dual-format Owner parsing
- source: legacy:6.3 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Verified by lead during review; TypeScript-side tests cover the parsing.
- 2026-10-14T10:47:49Z status=wontfix-accepted owner=6-3-jobs-and-locks-tools by=migration note=Verified by lead during review; TypeScript-side tests cover the parsing; reopen_if=unknown

### DW-16: [L6.6-ac6-duration-not-computed] AC6 duration not computed (task history)
- source: legacy:6.6 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: lastStart and completed timestamps are available for client-side derivation.
- 2026-10-14T10:47:49Z status=wontfix-accepted owner=6-6-task-scheduling-tools by=migration note=lastStart and completed timestamps are available for client-side derivation; reopen_if=unknown

### DW-17: [L6.6-no-schedule-properties-task-manage-create] No schedule properties in iris.task.manage create action
- source: legacy:6.6 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Complex scheduling subsystem; no planned future enhancement epics.
- 2026-10-14T10:47:49Z status=wontfix-accepted owner=6-6-task-scheduling-tools by=migration note=Complex scheduling subsystem; no planned future enhancement epics; reopen_if=unknown

### DW-18: [L6.7-dynamic-annotations-meta-readonly] Dynamic annotations via _meta.readOnly
- source: legacy:6.7 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Known MCP protocol limitation; static annotations are the correct approach.
- 2026-10-14T10:47:49Z status=by-design owner=6-7-system-configuration-tools by=migration note=Known MCP protocol limitation; static annotations are the correct approach.

### DW-19: [L6.7-getconfig-only-11-hardcoded-properties] GetConfig reads only 11 hardcoded properties
- source: legacy:6.7 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Covers most common configuration needs; full property iteration is a future enhancement.
- 2026-10-14T10:47:49Z status=wontfix-accepted owner=6-7-system-configuration-tools by=migration note=Covers most common configuration needs; reopen_if=a user requests a config property outside the 11 exposed

### DW-20: [L6.7-setconfig-no-property-name-whitelist] No whitelist/validation on SetConfig property names
- source: legacy:6.7 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Config.config.Modify() validates server-side; defense-in-depth only.
- 2026-10-14T10:47:49Z status=wontfix-accepted owner=6-7-system-configuration-tools by=migration note=Config.config.Modify() validates server-side; defense-in-depth only; reopen_if=unknown

### DW-21: [L6.7-exportconfig-config-section-only] ExportConfig only includes config section
- source: legacy:6.7 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Intentional per original design; no incidents or requests for expansion.
- 2026-10-14T10:47:49Z status=by-design owner=6-7-system-configuration-tools by=migration note=Intentional per original design; no incidents or requests for expansion.

### DW-22: [L6.8-duplicate-getconfig-declare-global-blocks] Duplicate getConfig()/declare global blocks in ops integration tests
- source: legacy:6.8 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Extracted shared getIntegrationConfig() helper to @iris-mcp/shared/test-helpers/integration-config.
- 2026-10-14T10:47:49Z status=resolved-by:8-0-epic-7-deferred-cleanup owner=6-8-iris-ops-mcp-unit-and-integration-tests by=migration note=Extracted shared getIntegrationConfig() helper to @iris-mcp/shared/test-helpers/integration-config.

### DW-23: [L6.8-task-creation-unchecked-as-cast] Task creation unchecked as cast (ops integration test)
- source: legacy:6.8 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Low risk; cleanup runs via afterAll regardless.
- 2026-10-14T10:47:49Z status=wontfix-accepted owner=6-8-iris-ops-mcp-unit-and-integration-tests by=migration note=Low risk; cleanup runs via afterAll regardless; reopen_if=unknown

### DW-24: [L7.3-buildcube-synchronous-no-timeout] %BuildCube synchronous with no timeout
- source: legacy:7.3 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Story spec explicitly calls for synchronous operation; timeout/async is a future enhancement.
- 2026-10-14T10:47:49Z status=by-design owner=7-3-analytics-tools by=migration note=Story spec explicitly calls for synchronous operation; timeout/async is a future enhancement.

### DW-25: [L7.4-encodeuricomponent-percent-encoding-slashes] encodeURIComponent() percent-encoding slashes (REST app paths)
- source: legacy:7.4 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Follows spec-prescribed pattern; no reported issues.
- 2026-10-14T10:47:49Z status=by-design owner=7-4-rest-api-management-and-debug-placeholders by=migration note=Follows spec-prescribed pattern; no reported issues.

### DW-26: [L7.5-inserteddocid-regex-numeric-only] insertedDocId regex only matches numeric IDs (test helper)
- source: legacy:7.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Fallback only; structuredContent extraction is primary. Low risk.
- 2026-10-14T10:47:49Z status=wontfix-accepted owner=7-5-iris-data-mcp-unit-and-integration-tests by=migration note=fallback only; structuredContent extraction is primary; reopen_if=unknown

### DW-27: [L7.5-find-with-filter-test-no-count-assert] Find-with-filter test does not assert document count
- source: legacy:7.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Other lifecycle tests verify content correctness; low priority.
- 2026-10-14T10:47:49Z status=wontfix-accepted owner=7-5-iris-data-mcp-unit-and-integration-tests by=migration note=Other lifecycle tests verify content correctness; low priority; reopen_if=unknown

### DW-28: [L8.0-duplicate-getintegrationconfig-helper] Duplicate getIntegrationConfig helper
- source: legacy:8.0 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Both helpers produce the same config from env vars; functionally harmless; could consolidate if integration-helpers.ts is refactored.
- 2026-10-14T10:47:49Z status=routed owner=burndown by=migration note=Both helpers produce the same config from env vars; functionally harmless
- 2026-10-15T11:47:31Z status=wontfix-accepted by=x0 note=reopen_if=AC 42.1.3 changes how integration tests import ./test-helpers, or a shared-package integration test needs an env var only one helper forwards; Both still exist (shared/src/__tests__/integration-helpers.ts:17, test-helpers/integration-config.ts:29); already diverged: only the latter forwards IRIS_ACCEPT_LANGUAGE; test-only

### DW-29: [L8.1-readme-dead-links-per-package] Per-package README links in root README point to files that do not yet exist
- source: legacy:8.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Story 8.2 created the per-package READMEs that the root README links to; dead-link condition no longer exists.
- 2026-10-14T10:47:49Z status=resolved-by:8-2-per-package-readmes-and-tool-references owner=8-1-suite-level-readme-and-architecture-overview by=migration note=Story 8.2 created the per-package READMEs that the root README links to; dead-link condition no longer exists.

### DW-30: [L8.4-dry-env-var-docs-client-config-guides] DRY: env var table and shell export examples duplicated across three client-config docs
- source: legacy:8.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Deliberate self-contained-doc design; duplication across the three client-config guides is intentional (ledger).
- 2026-10-14T10:47:49Z status=by-design owner=8-4-mcp-client-configuration-examples by=migration note=Deliberate self-contained-doc design; duplication across the three client-config guides is intentional (ledger).

### DW-31: [L8.6-package-json-missing-license-metadata] Missing license/repository/author/keywords fields in package.json files (publish readiness)
- source: legacy:8.6 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Pre-existing publish-readiness concern across all packages; later routed to the publishing checklist item A2.
- 2026-10-14T10:47:49Z status=wontfix-accepted owner=8-6-meta-package-iris-mcp-all by=migration note=reopen_if=the npm publish decision is taken and a package.json still lacks license/repository/author
- 2026-10-15T02:51:51Z status=routed owner=42-1-pre-publish-package-fixes by=correct-course note=reopened - reopen_if fired: npm publish decided (decision-record-2026-10-14)
- 2026-10-21T14:28:59Z status=resolved-by:42-1-pre-publish-package-fixes by=adjudication note=all_8_packages_carry_license_MIT+repository.directory+author+keywords+homepage+bugs(+LICENSE_copy);package-manifests.test.ts_pins_them_with_AD-28_deny-list

### DW-32: [L8.retro-post-project-1-npm-publishing-session] Retro Post-Project Action #1: npm publishing session
- source: legacy:8.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Publishing activity itself; belongs to the publishing checklist and post-project planning, not retained in the ledger.
- 2026-10-14T10:47:49Z status=dropped owner=8-0-epic-7-deferred-cleanup by=migration note=not pipeline work: publishing session

### DW-33: [L8.retro-post-project-2-bootstrap-drift-check-before-publish] Retro Post-Project Action #2: bootstrap drift check before every publish
- source: legacy:8.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Already embedded as an AC in Story 9.2; not retained in the ledger.
- 2026-10-14T10:47:49Z status=dropped owner=8-0-epic-7-deferred-cleanup by=migration note=already covered by Story 9.2 AC

### DW-34: [L8.retro-post-project-3-ipm-publishing-open-exchange] Retro Post-Project Action #3: IPM publishing via Open Exchange
- source: legacy:8.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Publishing activity; belongs to the publishing checklist and post-project planning.
- 2026-10-14T10:47:49Z status=dropped owner=8-0-epic-7-deferred-cleanup by=migration note=not pipeline work: IPM publishing
- 2026-10-15T02:51:51Z status=routed owner=42-4-ipm-package-revival by=correct-course note=reopened by D6 (decision-record-2026-10-14): revive IPM, generated manifest, offline install proof, publish
- 2026-10-22T20:03:33Z status=resolved-by:42-4-ipm-package-revival by=adjudication note=IPM_package_revived:ipm/module.xml_generated_from_classes[]+InstallGuard;offline_install_proof_on_both_editions_in_CI_ipm_job(https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/39819176668);publishing_half=42.5_release(DW-689_route)+42.8_Open_Exchange_listing

### DW-35: [L8.retro-followthrough-mcp-test-harness] Retro Follow-Through: MCP test harness
- source: legacy:8.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Post-project work; not retained in the ledger.
- 2026-10-14T10:47:49Z status=dropped owner=8-0-epic-7-deferred-cleanup by=migration note=not pipeline work: post-project MCP test harness

### DW-36: [L10.1-generated-param-ignored-modified-branch] generated query parameter ignored on the /modified/{ts} Atelier branch
- source: legacy:10.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Atelier /modified/ accepts generated but tools do not pass it; pre-existing inconsistency inherited from doc.ts; fix applies to both tools together.
- 2026-10-14T10:47:49Z status=routed owner=burndown by=migration note=Atelier /modified/ accepts generated but tools do not pass it; pre-existing inconsistency inherited from doc.ts
- 2026-10-15T11:47:31Z status=resolved-by:10-6-typescript-docs-cleanup-post-retro-polish by=x0 note=Commit 1b7b874: doc.ts:411 and packages.ts:203-205 now send generated on the /modified branch. Separate, unverified: export.ts:398-403 modified branch still omits it

### DW-37: [L10.1-digit-prefixed-package-rows] Digit-prefixed package rows (e.g. a '2' row with 13 docs on USER)
- source: legacy:10.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Rollup is technically correct (dotted names); documented in rollupPackage; ledger decision: leave as observed behavior, not worth synthetic bucketing.
- 2026-10-14T10:47:49Z status=by-design owner=10-1-iris-package-list by=migration note=Rollup is technically correct (dotted names); documented in rollupPackage

### DW-38: [L10.2-manifest-json-tmp-cleanup-rename-failure] .manifest.json.tmp cleanup on rename failure (export.ts)
- source: legacy:10.2 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Temp file left behind if fsp.rename fails (e.g. AV on Windows); next successful run overwrites; finally/unlink would fix.
- 2026-10-14T10:47:49Z status=routed owner=burndown by=migration note=Temp file left behind if fsp.rename fails (e.g. AV on Windows); next successful run overwrites
- 2026-10-15T11:47:31Z status=wontfix-accepted by=x0 note=reopen_if=a stray .manifest.json.tmp is found in an iris_doc_export destinationDir after a failed export; Still present export.ts:828-829 (writeFile tmp then rename, no unlink on failure); the next successful export overwrites the tmp

### DW-39: [L10.2-docnametofilepath-edge-cases] Weird doc-name edge cases in docNameToFilePath (.cls only, Foo..cls, .LeadingDot.cls)
- source: legacy:10.2 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Produce unusual paths that path.resolve normalizes; Atelier not observed to emit such names.
- 2026-10-14T10:47:49Z status=routed owner=burndown by=migration note=Produce unusual paths that path.resolve normalizes; Atelier not observed to emit such names.
- 2026-10-15T11:47:31Z status=wontfix-theoretical by=x0 note=load.ts:236-272 unchanged but Atelier never emits such names and export.ts:189/526 containment still blocks escape; real only if Atelier returned names like Foo..cls or .cls

### DW-40: [L11.3-resultset-close-exception-path-databaselist] %ResultSet.Close() not called on exception path in DatabaseList() loop (Config.cls)
- source: legacy:11.3 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Leak is theoretical (refcount-driven cleanup); same pattern throughout file; outer-level close in catch would fix.
- 2026-10-14T10:47:49Z status=routed owner=burndown by=migration note=Leak is theoretical (refcount-driven cleanup); same pattern throughout file; outer-level close in catch would fix.
- 2026-10-15T11:47:31Z status=wontfix-theoretical by=x0 note=%Library.ResultSet %OnClose = 'If i%IsOpened Quit ..Close()' (live %SYS doc_search); method-local tRS (ProcedureBlock) closes on exit/catch; real only if tRS escaped to a %/public var

### DW-41: [L11.3-resultset-close-exception-path-getconfig-locale] %ResultSet.Close() not called on exception path in SystemConfig.GetConfig locale
- source: legacy:11.3 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Same pattern as DatabaseList; tRS left open if exception fires inside the loop.
- 2026-10-14T10:47:49Z status=routed owner=burndown by=migration note=Same pattern as DatabaseList; tRS left open if exception fires inside the loop.
- 2026-10-15T11:47:31Z status=wontfix-theoretical by=x0 note=Same as DW-40 (SystemConfig.cls GetConfig): %ResultSet %OnClose closes the cursor when the method-local tRS is released; real only if tRS outlived the method

### DW-42: [L11.1-sanitizeerror-prefix-strip-unit-test] Missing ObjectScript unit test for SanitizeError prefix-strip (Bug #11)
- source: legacy:11.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Two new test methods added (StripsLeadingErrorPrefix, StripsArabicPrefix) verifying SanitizeError idempotence; 19/19 tests pass.
- 2026-10-14T10:47:49Z status=resolved-by:12-0-epic-11-deferred-cleanup owner=11-1-objectscript-error-envelope-and-sanitization by=migration note=Two new test methods added (StripsLeadingErrorPrefix, StripsArabicPrefix) verifying SanitizeError idempotence

### DW-43: [L11.1-prefix-strip-en-ar-only] Epic 11 retro action #6: generalize locale prefix-strip for non-English/Arabic (FR, DE, etc.)
- source: legacy:11.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Utils.SanitizeError list covers only two prefixes; FR/DE locales would double-wrap; generalize via DecomposeStatus or prefix list.
- 2026-10-14T10:47:49Z status=wontfix-accepted owner=11-1-objectscript-error-envelope-and-sanitization by=migration note=reopen_if=an IRIS locale other than English/Arabic yields a doubled ERROR # prefix in a tool error

### DW-44: [L11.1-use-tinitio-mnemonic-not-cleared] Use tInitIO without mnemonic clause leaves mnemonic routine bound after restore (Command.cls)
- source: legacy:11.1 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: No observable bug today (redirect flag disabled); live verification AC 11.1.4 confirms current restore sufficient.
- 2026-10-14T10:47:49Z status=routed owner=burndown by=migration note=No observable bug today (redirect flag disabled); live verification AC 11.1.4 confirms current restore sufficient.
- 2026-10-15T11:47:31Z status=resolved-by:34-2-handler-capture-byref-markers-20-arg-ladder by=x0 note=Mnemonic now bound on a separate null device (Command.cls:101-118), never on tInitIO; TeardownRedirect closes it (:45-54). Fixed by c2b5bec (2026-04-23 >8KB fix), hardened 959ca72 (34.2)

### DW-45: [L11.retro-build-publishing-checklist] Retro action item: build publishing checklist (npm account, package.json fields)
- source: legacy:11.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Already captured in publishing-checklist-npm-ipm.md and a memory note; no Story 12.0 action needed.
- 2026-10-14T10:47:49Z status=dropped owner=burndown by=migration note=already captured in publishing checklist

### DW-46: [L11.retro-grep-stale-protocols-refs] Retro action item: grep for stale protocols: references in mocks/tests
- source: legacy:11.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Completed during Epic 11 Story 11.4 code review; one instance found and fixed then.
- 2026-10-14T10:47:49Z status=resolved-by:11-4-typescript-tool-fixes owner=burndown by=migration note=Completed during Epic 11 Story 11.4 code review; one instance found and fixed then.

### DW-47: [L11.retro-1-prepublish-smoke-test] Epic 11 retro action #1: run pre-publish smoke test (Story 9.3 rerun)
- source: legacy:11.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Deferred to the pre-publish session; routed to publishing checklist.
- 2026-10-14T10:47:49Z status=decision-pending owner=burndown by=migration note=human=run the pre-publish smoke test (Story 9.3 rerun) in the pre-publish session
- 2026-10-15T02:51:51Z status=routed owner=42-6-tarball-smoke-and-1-0-0-publish by=correct-course note=decided D2 (decision-record-2026-10-14): local tarball smoke required before 1.0.0
- 2026-11-21T12:41:19Z status=resolved-by:42-6-tarball-smoke-and-1-0-0-publish by=adjudication note=A4_real_Claude_Code_client_smoke_on_a_throwaway_(Phase_A);published_1.0.0:npx_-y_@iris-mcp/dev@1_answers_initialize_1.0.0_(B7_verify_exit_0,2026-11-21)

### DW-48: [L11.retro-3-retrospective-skill-rules-enforcement] Epic 11 retro action #3: update /bmad-retrospective skill to enforce Rules codification
- source: legacy:11.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Rule #1 is self-enforcing without a formal skill update; low urgency.
- 2026-10-14T10:47:49Z status=wontfix-accepted owner=burndown by=migration note=Rule #1 is self-enforcing; low urgency; reopen_if=a retrospective closes without the Rules-codification step

### DW-49: [L12.1-no-test-changepasswordonnextlogin-false] No test for changePasswordOnNextLogin: false -> 0 path (user.test.ts)
- source: legacy:12.1 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Symmetric counterpart of the tested true->1 path; handler logic trivial and correct; one test case would close the branch.
- 2026-10-14T10:47:49Z status=routed owner=burndown by=migration note=Symmetric counterpart of the tested true->1 path; handler logic trivial and correct
- 2026-10-15T11:47:31Z status=wontfix-theoretical by=x0 note=user.ts:118-119 ternary (x ? 1 : 0) is mechanically symmetric to the pinned true->1 test (user.test.ts:794-816); real only if the ternary were rewritten

### DW-50: [L12.2-changelog-ordering-bug3-above-bug1] CHANGELOG ordering: BUG-3 entry above Story 12.1's BUG-1 in Fixed block
- source: legacy:12.2 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: AC 12.2.6 said append below 12.1 entries; BUG-3 was prepended; cosmetic, same block, no functional impact.
- 2026-10-14T10:47:49Z status=routed owner=burndown by=migration note=AC 12.2.6 said append below 12.1 entries; BUG-3 was prepended; cosmetic, same block, no functional impact.
- 2026-10-15T11:47:31Z status=wontfix-theoretical by=x0 note=Still CHANGELOG.md:1167-1168 (BUG-3 above BUG-1 in the same Fixed block); cosmetic; AC 42.1.4 consolidates into one 1.0.0 section; real only if order carried meaning

### DW-51: [L12.2-test-count-delta-plus2-vs-plus3-4] Test count delta +2 vs AC-stated +3-4 (production.test.ts)
- source: legacy:12.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Coverage complete (the other two specified cases were already covered by pre-existing tests); discrepancy is in stated count only.
- 2026-10-14T10:47:49Z status=dropped owner=12-2-production-control-dynamicobject-audit by=migration note=invalid: coverage complete; the discrepancy is in the stated test count only

### DW-52: [L12.3-productionsummary-stopped-fallback-never-started] ProductionSummary fallback hardcodes stateCode 2 / Stopped for never-started
- source: legacy:12.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Stopped is the closest valid sentinel and matches live-verified behavior; ledger: acceptable as-is.
- 2026-10-14T10:47:49Z status=by-design owner=12-3-production-create by=migration note=Stopped is the closest valid sentinel and matches live-verified behavior; ledger: acceptable as-is.

### DW-53: [L12.3-duplicate-create-unit-test] New create unit test partially duplicates pre-existing test (production.test.ts:123)
- source: legacy:12.3 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Two tests cover the same create path; only the namespace value differs.
- 2026-10-14T10:47:49Z status=routed owner=burndown by=migration note=Two tests cover the same create path; only the namespace value differs.
- 2026-10-15T11:47:31Z status=wontfix-theoretical by=x0 note=production.test.ts:23 and :123 overlap but both assert the same create path; redundancy cannot mask a regression; real only if one were edited to diverge silently

### DW-54: [L12.3-delete-running-check-states-4-5] Production delete running-check guards only state=1, not Troubled (4) or NetworkStopped (5)
- source: legacy:12.3 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Both are active states that may hold locks or jobs; pre-existing; extend guard to states 1, 4, 5.
- 2026-10-14T10:47:49Z status=routed owner=burndown by=migration note=Both are active states that may hold locks or jobs; pre-existing; extend guard to states 1, 4, 5.
- 2026-10-15T11:47:31Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [PRODDEL]: Interop.cls:106 delete guard tState=1 -> any non-Stopped state (1,3,4,5); pin via a small state-predicate test
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-11: predicate + message pinned; the handler wiring residual is DW-531 (escalated); commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-55: [L12.3-orphaned-ens-config-production-record] Orphaned Ens.Config.Production record without class definition not handled on delete
- source: legacy:12.3 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Requires external class deletion; delete reports does-not-exist without cleaning the orphan; add a secondary %ExistsId check.
- 2026-10-14T10:47:49Z status=routed owner=burndown by=migration note=Requires external class deletion; delete reports does-not-exist without cleaning the orphan
- 2026-10-15T11:47:31Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [PRODDEL]: On delete with the class absent but Ens.Config.Production %ExistsId(name), remove the orphan extent row instead of returning does-not-exist
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-11: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-56: [L12.4-docdb-find-typed-property-population] iris_docdb_find typed-property queries return empty because values are not auto-extracted
- source: legacy:12.4 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Filter translation fixed but typed columns stay 0/NULL after insert (SQL probe on ISC_DM.TESTMCPDocs4); index action also errors; needs investigation.
- 2026-10-14T10:47:49Z status=routed owner=burndown by=migration note=Filter translation fixed but typed columns stay 0/NULL after insert (SQL probe on ISC_DM.TESTMCPDocs4)
- 2026-10-15T11:47:31Z status=wontfix-accepted by=x0 note=reopen_if=a throwaway IRIS with %Service_DocDB enabled exists (Story 42.3 scripts/ci-throwaway.sh) or a user reports an empty typed-property iris_docdb_find; cut from 38.0 by orchestrator; docdb.ts:688 sends only ?type=; %Api.DocDB.v1 httpPostProperty reads type/path/unique from %request.Data (path default ''); index POSTs an ignored {index:true} body

### DW-57: [L12.4-builddocdbrestriction-jsdoc-warn] buildDocDbRestriction JSDoc says skipped with a console warning but no console.warn exists
- source: legacy:12.4 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Behavior correct; only JSDoc inaccurate; add console.warn or reword JSDoc.
- 2026-10-14T10:47:49Z status=routed owner=burndown by=migration note=Behavior correct; only JSDoc inaccurate; add console.warn or reword JSDoc.
- 2026-10-15T11:47:31Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [DOCFIX]: Reword docdb.ts:83 JSDoc to 'silently skipped' (matches docdb.ts:105)
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-14: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-58: [L12.4-config-create-no-rollback] Config.cls database create: no rollback if Config.Databases.Create() fails after
- source: legacy:12.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Physical IRIS.DAT left without CPF registration; unlikely with a fresh directory; fix would DeleteDatabase in the cleanup path.
- 2026-10-14T10:47:49Z status=wontfix-accepted owner=12-4-database-modify-docdb-and-bootstrap-bump by=migration note=reopen_if=database create fails after CreateDatabase and leaves an orphan IRIS.DAT

### DW-59: [L12.5-oauth-supportedscopes-schema-description] iris_oauth_manage supportedScopes schema accepts only string and does not mention
- source: legacy:12.5 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Schema design intentional per AC 12.5.1; description could say split by whitespace or comma.
- 2026-10-14T10:47:49Z status=routed owner=burndown by=migration note=Schema design intentional per AC 12.5.1; description could say split by whitespace or comma.
- 2026-10-15T11:47:31Z status=wontfix-theoretical by=x0 note=oauth.ts:197-199 splits on /[s,]+/ so the described space form and an undescribed comma form both work; real only if a documented form failed

### DW-60: [L12.5-rest-manage-scope-all-dedup-empty-name] iris_rest_manage scope:all dedup collapses apps with identical/empty name (rest.ts:172)
- source: legacy:12.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: IRIS REST applications always have unique non-empty path names by construction.
- 2026-10-14T10:47:49Z status=dropped owner=12-5-typescript-tool-surface-cleanup by=migration note=invalid: IRIS REST applications always have unique non-empty path names by construction.

### DW-61: [L12.6-alerts-per-alert-clear-by-index] Per-alert clear by index for iris_alerts_manage (deferred to Epic 13 if demand)
- source: legacy:12.6 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: IRIS exposes no API to remove individual alerts.log lines (append-only file); only Clear() and ClearAlerts() exist; direct file I/O is risky.
- 2026-10-14T10:47:49Z status=decision-pending owner=burndown by=migration note=call: IRIS exposes no API to remove individual alerts.log lines (append-only file)
- 2026-10-15T11:47:31Z status=wontfix-accepted by=x0 note=decided=orchestrator(Lead-away) reopen_if=a user requests per-alert clear, or an IRIS release adds a per-alert delete API (check the alert classes on upgrade); IRIS has no per-alert removal API (alerts.log append-only; only Clear/ClearAlerts); rewriting the file is risky. Alt: app-level tracking table + REST handler

### DW-62: [L12.6-alerts-acknowledge] Alert acknowledge action for iris_alerts_manage (deferred to Epic 13 if demand)
- source: legacy:12.6 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Not supported natively for system alerts; would need a custom ExecuteMCPv2 tracking table and REST handler.
- 2026-10-14T10:47:49Z status=decision-pending owner=burndown by=migration note=call: build an app-level alert-ack tracking table plus REST handler, or leave unsupported
- 2026-10-15T11:47:31Z status=wontfix-accepted by=x0 note=decided=orchestrator(Lead-away) reopen_if=a user requests alert acknowledge, or IRIS adds a native alert-ack API; system alerts have no native acknowledge; building one means a custom ExecuteMCPv2 table + handler for no requested use. Alt: build the ack table now

### DW-63: [L13.2-ops-tool-count-drift-16-vs-17] Pre-existing @iris-mcp/ops tool-count drift: heading and Mix line say 17
- source: legacy:13.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Story 14.6 reconciled ops to 17 and suite total to 89 across tool_support.md, README.md, iris-mcp-all README and migration guide; independently recounted.
- 2026-10-14T10:47:49Z status=resolved-by:14-6-documentation-rollup owner=13-2-documentation-rollup by=migration note=Story 14.6 reconciled ops to 17 and suite total to 89 across tool_support.md, README.md

### DW-64: [L14.1-getorcreateclient-concurrency-race] Concurrency race in getOrCreateClient first-touch establishment (no in-flight promise cache)
- source: legacy:14.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Story 14.2 added the per-profile in-flight establishment promise cache (CR 14.2 describes this.establishing); mixed-caller residue is tracked as L14.2-inflight-establishment-needsbootstrap-variance.
- 2026-10-14T10:47:49Z status=resolved-by:14-2-server-parameter-across-all-tools owner=14-1-multi-server-profiles-config-and-resolution by=migration note=Story 14.2 added the per-profile in-flight establishment promise cache (CR 14.2 describes this.establishing)

### DW-65: [L14.1-healthcheck-failure-caches-client-no-meta] Non-default first-touch health-check failure caches the client but records no meta
- source: legacy:14.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: establishProfile drops the client on failure and retries on every touch (AC 14.2.8; cf. 37-1-CR-3); inferred from later ledger text.
- 2026-10-14T10:47:49Z status=resolved-by:14-2-server-parameter-across-all-tools owner=14-1-multi-server-profiles-config-and-resolution by=migration note=establishProfile drops the client on failure and retries on every touch (AC 14.2.8; cf. 37-1-CR-3)

### DW-66: [L14.1-port-timeout-number-coercion] port and timeout accept coerced strings/booleans/arrays via Number() (asymmetric with strict https)
- source: legacy:14.1 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: timeout:true yields a 1ms timeout with no validation error; hardening only, IRIS_PROFILES is operator-authored JSON.
- 2026-10-14T10:47:49Z status=routed owner=burndown by=migration note=timeout:true yields a 1ms timeout with no validation error; hardening only, IRIS_PROFILES is operator-authored JSON.
- 2026-10-15T11:47:31Z status=wontfix-accepted by=x0 note=reopen_if=an operator reports a non-numeric IRIS_PROFILES port/timeout accepted silently (e.g. timeout:true yielding 1ms timeouts); Still present profiles.ts:271-273,333-336 (Number() of non-numbers); IRIS_PROFILES is operator-authored and a bogus value fails loudly on first call

### DW-67: [L14.1-whitespace-profile-name-typo-keys-ignored] Whitespace-only profile name registered without error
- source: legacy:14.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Typo'd field (hostname for host) silently inherits the default; operational footgun, opt-in operator config; fix: trim-and-reject, reject unknown keys.
- 2026-10-14T10:47:49Z status=wontfix-accepted owner=14-1-multi-server-profiles-config-and-resolution by=migration note=a typo'd profile key silently falls back; reopen_if=an operator reports a typo'd IRIS_PROFILES key silently ignored

### DW-68: [L14.1-no-destroyall-shutdown-drain] No destroyAll()/shutdown drain on McpServerBase; default-vs-override profile construction divergence
- source: legacy:14.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Pre-existing lifecycle gap: live IrisHttpClient instances never drained on teardown; mergeProfile enumerates fields so a future optional field would drop.
- 2026-10-14T10:47:49Z status=wontfix-accepted owner=14-1-multi-server-profiles-config-and-resolution by=migration note=no stop()/drain of live profile clients; reopen_if=profile clients leak across restarts in a long-lived host process

### DW-69: [L14.2-inflight-establishment-needsbootstrap-variance] Coalesced in-flight establishment Promise ignores needsBootstrap variance
- source: legacy:14.2 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: establishing cache keyed by profile name only; a caller needing bootstrap may coalesce onto one that skips it; sole production caller passes a constant.
- 2026-10-14T10:47:49Z status=routed owner=burndown by=migration note=establishing cache keyed by profile name only; a caller needing bootstrap may coalesce onto one that skips
- 2026-10-15T11:47:31Z status=wontfix-theoretical by=x0 note=Every getOrCreateClient caller passes the per-server constant options.needsCustomRest (server-base.ts:1528-1531,1564-1567); real only if a caller passed a differing per-call value

### DW-70: [L14.2-untrimmed-miscased-server-value] Untrimmed / mis-cased server value yields a confusing (but safe) unknown profile error
- source: legacy:14.2 | severity: med | fix-risk: low | footprint: out-of-footprint
- evidence: resolveProfile does an exact registry.get with no trim/normalize; surfaces as a structured isError, not a crash; tested semantics.
- 2026-10-14T10:47:49Z status=routed owner=burndown by=migration note=resolveProfile does an exact registry.get with no trim/normalize; surfaces as a structured isError, not a crash
- 2026-10-15T11:47:31Z status=wontfix-theoretical by=x0 note=resolveProfile throws ProfileResolutionError listing every valid name (profiles.ts:637-641) -> structured isError the agent self-corrects from; real if names differed only by case

### DW-71: [L14.2-addtools-readd-throws-partial-state] addTools() re-adding an already-registered name throws uncaught after extendedSchemas + tools
- source: legacy:14.2 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Pre-existing duplicate-registration behavior; 14.2 adds one more map so partial-state-on-throw is marginally larger.
- 2026-10-14T10:47:49Z status=routed owner=burndown by=migration note=Pre-existing duplicate-registration behavior; 14.2 adds one more map so partial-state-on-throw is marginally larger.
- 2026-10-15T11:47:31Z status=wontfix-theoretical by=x0 note=addTools has zero production callers (server-base.ts:1811-1814 banner; grep finds tests only); real only if a package starts adding tools dynamically

### DW-72: [L14.2-secondary-coalescing-branch-no-test] Secondary coalescing branch (established client + first concurrent bootstrap) lacks a dedicated
- source: legacy:14.2 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Code correct by trace; AC 14.2.7 test covers first-touch only; optional coverage nicety, not a defect.
- 2026-10-14T10:47:50Z status=routed owner=burndown by=migration note=Code correct by trace; AC 14.2.7 test covers first-touch only; optional coverage nicety, not a defect.
- 2026-10-15T11:47:31Z status=wontfix-accepted by=x0 note=reopen_if=getOrCreateClient's coalescing block (server-base.ts:2263-2287) is modified (e.g. an establishment deadline for DW-516 or Story 43.1); Coverage nicety; branch correct by trace (server-base.ts:2263-2287)

### DW-73: [L14.3-defaultseed-fails-open-unclassified-key] defaultSeed fails OPEN for an unclassified non-baseline key
- source: legacy:14.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Registration-time assertGovernanceClassification throws naming the key when a non-baseline tool/action lacks a mutates classification.
- 2026-10-14T10:47:50Z status=resolved-by:15-0-epic-14-deferred-cleanup owner=14-3-governance-policy-model-and-cascade by=migration note=Registration-time assertGovernanceClassification throws naming the key when a non-baseline tool/action lacks

### DW-74: [L14.3-mutates-typo-unvalidated] mutates metadata values are compile-time-only; a typo (wite) is treated as a read (enabled)
- source: legacy:14.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: buildMutatesLookup now throws via assertMutationClass on any value not exactly read/write.
- 2026-10-14T10:47:50Z status=resolved-by:15-0-epic-14-deferred-cleanup owner=14-3-governance-policy-model-and-cascade by=migration note=buildMutatesLookup now throws via assertMutationClass on any value not exactly read/write.

### DW-75: [L14.3-buildmutateslookup-proto-key-lost] buildMutatesLookup silently loses a __proto__ action key in a mutates record literal
- source: legacy:14.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: buildMutatesLookup screens record-form action keys against the reserved set and throws on a reserved key.
- 2026-10-14T10:47:50Z status=resolved-by:15-0-epic-14-deferred-cleanup owner=14-3-governance-policy-model-and-cascade by=migration note=buildMutatesLookup screens record-form action keys against the reserved set and throws on a reserved key.

### DW-76: [L14.3-generator-drift-test-malformed-shapes] Generator + drift test enumeration is not independent
- source: legacy:14.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Wrapped-enum case fixed by lock-step unwrap; other malformed shapes now throw in the generator.
- 2026-10-14T10:47:50Z status=resolved-by:15-0-epic-14-deferred-cleanup owner=14-3-governance-policy-model-and-cascade by=migration note=Wrapped-enum case fixed by lock-step unwrap; other malformed shapes now throw in the generator.

### DW-77: [L14.3-cross-package-tool-name-collisions-merged] Cross-package tool-name collisions silently merged with no detection (baseline generator)
- source: legacy:14.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Generator tracks a seen map across all five packages and throws on a duplicate tool or tool:action key.
- 2026-10-14T10:47:50Z status=resolved-by:15-0-epic-14-deferred-cleanup owner=14-3-governance-policy-model-and-cascade by=migration note=Generator tracks a seen map across all five packages and throws on a duplicate tool or tool:action key.

### DW-78: [L14.3-server-packages-list-duplicated] SERVER_PACKAGES list duplicated across generator + drift test (sync-by-comment)
- source: legacy:14.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Story 22.1 extracted SERVER_PACKAGES into governance-baseline-derivation.ts shared by the generator and the drift guard (CR 16.0-1).
- 2026-10-14T10:47:50Z status=resolved-by:22-1-deferred-work-burn-down owner=14-3-governance-policy-model-and-cascade by=migration note=Story 22.1 extracted SERVER_PACKAGES into governance-baseline-derivation.ts shared by the generator and the drift

### DW-79: [L14.3-governance-generator-no-check-mode] Governance baseline generator always overwrites; no --check mode for CI drift enforcement
- source: legacy:14.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Story 16.0 added the --check (no-write drift) and gated --force modes to gen-governance-baseline.mjs.
- 2026-10-14T10:47:50Z status=resolved-by:16-0-epic-15-deferred-cleanup owner=14-3-governance-policy-model-and-cascade by=migration note=Story 16.0 added the --check (no-write drift) and gated --force modes to gen-governance-baseline.mjs.

### DW-80: [L14.4-computegovernancekey-optional-enum-downgrade] computeGovernanceKey degrades per-action governance to whole-tool
- source: legacy:14.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Shared unwrapActionOptions helper peels ZodOptional/Default/Nullable, applied identically in computeGovernanceKey, rebuildGovernedKeys and the generator.
- 2026-10-14T10:47:50Z status=resolved-by:15-0-epic-14-deferred-cleanup owner=14-4-call-time-governance-enforcement by=migration note=Shared unwrapActionOptions helper peels ZodOptional/Default/Nullable, applied identically in computeGovernanceKey

### DW-81: [L14.5-urlencoded-profile-name-not-decoded-resource-template] URL-encoded profile name not decoded in the iris-governance://{profile}
- source: legacy:14.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: SDK match does not percent-decode (a%20b stays a%20b); a profile name with special chars cannot be addressed; realistic names are identity-encoded.
- 2026-10-14T10:47:50Z status=wontfix-accepted owner=14-5-governance-resource-and-capability by=migration note=reopen_if=a profile name needing percent-encoding is read via iris-governance://{profile}

### DW-82: [L14.6-migration-guide-dotted-tool-names] docs/migration-v1-v2.md documents v2 tool naming as dot-namespaced (iris.execute.command)
- source: legacy:14.6 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Corrected Tool naming row and converted every remaining dotted v2 name in the file; zero dotted references remain.
- 2026-10-14T10:47:50Z status=resolved-by:15-0-epic-14-deferred-cleanup owner=14-6-documentation-rollup by=migration note=Corrected Tool naming row and converted every remaining dotted v2 name in the file; zero dotted references remain.

### DW-83: [L14.6-architecture-md-stale-tool-counts] architecture.md retains stale ops/suite tool counts ((16 tools) and 86 tools)
- source: legacy:14.6 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Routed to Story 15.6, which reconciled architecture.md counts under AC 15.6.5 (CR 15.6-2 fixed :319 inline); inferred from the CR 15.6 text.
- 2026-10-14T10:47:50Z status=resolved-by:15-6-bootstrap-bump-verification-and-docs owner=14-6-documentation-rollup by=migration note=Routed to Story 15.6, which reconciled architecture.md counts under AC 15.6.5 (CR 15.6-2 fixed :319 inline)

### DW-84: [L14.retro-ai3-verify-write-seed-disables-first-write-tool] Epic 14 retro AI#3: verify the mutates:write seed actually disables the first
- source: legacy:14.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Add a governance AC to Story 15.1 (iris_service_manage) exercising a real write action denied-by-default and re-enabled via IRIS_GOVERNANCE.
- 2026-10-14T10:47:50Z status=routed owner=burndown by=migration note=Add a governance AC to Story 15.1 (iris_service_manage) exercising a real write action denied-by-default
- 2026-10-15T11:47:32Z status=resolved-by:15-1-iris_service_manage-iris-service-configuration by=x0 note=iris-admin-mcp/src/__tests__/service-governance.test.ts:1-19,161 proves via the real handleToolCall gate that iris_service_manage:enable is denied by default (commit 5d59d83)

### DW-85: [L14.retro-ai4-regenerate-baseline-per-new-tool] Epic 14 retro AI#4: regenerate governance-baseline.ts whenever Epic 15 adds a tool
- source: legacy:14.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Regenerate after each tool lands; drift test in governance.test.ts enforces.
- 2026-10-14T10:47:50Z status=dropped owner=14-0-epic-13-deferred-cleanup by=migration note=superseded: the baseline is frozen (Rule #23); regenerating it is prohibited

### DW-86: [CR-15.0-2] Gate unwrapActionOptions does not type-validate option elements (gate String() vs generator throws)
- source: legacy:15.0 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Reachable only via a non-Zod field with numeric .options; generator hard-stops such a tool at build time before any baseline ships.
- 2026-10-14T10:47:50Z status=routed owner=burndown by=migration note=Reachable only via a non-Zod field with numeric .options; generator hard-stops such a tool at build time before any
- 2026-10-15T11:47:32Z status=wontfix-theoretical by=x0 note=Only a non-Zod field with numeric .options reaches it and gen-governance-baseline hard-stops such a tool at build; real only if a non-Zod action schema shipped

### DW-87: [CR-15.0-3] unwrapActionOptions peels only unwrap()/innerType; ZodEffects/ZodPipeline fall back to the bare key
- source: legacy:15.0 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Outside the declared wrapper set; .refine() forbidden on MCP schemas by project rule; gate and generator fail identically.
- 2026-10-14T10:47:50Z status=routed owner=burndown by=migration note=Outside the declared wrapper set; .refine() forbidden on MCP schemas by project rule
- 2026-10-15T11:47:32Z status=wontfix-theoretical by=x0 note=Zod 4 .refine() keeps the schema class (no ZodEffects); only .transform/.pipe would fall back and gate+generator fail identically; real if an action enum used .transform()

### DW-88: [CR-15.0-4] unwrapActionOptions calls field.unwrap() unguarded; a throwing accessor would propagate out of the constructor
- source: legacy:15.0 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Not reachable for real Zod types.
- 2026-10-14T10:47:50Z status=routed owner=burndown by=migration note=Not reachable for real Zod types.
- 2026-10-15T11:47:32Z status=wontfix-theoretical by=x0 note=governance.ts:146-167: real Zod wrappers' .unwrap() never throws; reachable only by a hand-built schema object with a throwing accessor

### DW-89: [CR-15.0-5] Drift test governance.test.ts:540 derives keys without the shared unwrapActionOptions (lock-step gap)
- source: legacy:15.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: CR 16.0-1 resolution: generator and drift guard now import the same derivation, which reuses unwrapActionOptions.
- 2026-10-14T10:47:50Z status=resolved-by:22-1-deferred-work-burn-down owner=15-0-epic-14-deferred-cleanup by=migration note=CR 16.0-1 resolution: generator and drift guard now import the same derivation, which reuses unwrapActionOptions.

### DW-90: [CR-15.0-6] buildMutatesLookup silently accepts a mutates map key that is not an enum member (stale/typo'd action key)
- source: legacy:15.0 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Missing REAL action is still caught by the registration assertion; only a dead entry goes unflagged; cosmetic.
- 2026-10-14T10:47:50Z status=routed owner=burndown by=migration note=Missing REAL action is still caught by the registration assertion; only a dead entry goes unflagged; cosmetic.
- 2026-10-15T11:47:32Z status=wontfix-theoretical by=x0 note=Key universe derives from the action enum (server-base.ts:728-747) so a stale mutates key is inert; a missing real key still throws; real only if lookup keys fed the universe

### DW-91: [CR-15.1-1] ServiceList list-path does not tRS.Close() on in-loop exception path (codebase-wide result-set-Close-in-catch pattern)
- source: legacy:15.1 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Pre-existing pattern shared by every Security.cls list method and the REST handler tree; leaks the handle for that request only.
- 2026-10-14T10:47:50Z status=routed owner=burndown by=migration note=Pre-existing pattern shared by every Security.cls list method and the REST handler tree
- 2026-10-15T11:47:32Z status=wontfix-theoretical by=x0 note=Same as DW-40 (Security.cls ServiceList): %ResultSet %OnClose closes the cursor when the method-local tRS is released; real only if tRS outlived the method

### DW-92: [CR-15.1-2] ClientSystems get->set round-trip format unverified against live IRIS (semicolon vs ListBuild)
- source: legacy:15.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Security.Services.ClientSystems is a list Of %String; if Modify expects a different delimiter than Get emits a round-trip could corrupt the allowed-IP list; tests mock REST.
- 2026-10-14T10:47:50Z status=wontfix-accepted owner=15-1-iris-service-manage by=migration note=reopen_if=a ClientSystems get->set round-trip alters the allowed-IP list on live IRIS

### DW-93: [CR-15.2-1] BuildLdapValidity flags blank LDAPHostNames as invalid but it is not a Required property (Windows default-domain case)
- source: legacy:15.2 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: A host-blank Windows AD config reports valid:false from the heuristic test action; test is explicitly non-authoritative and never blocks a real bind.
- 2026-10-14T10:47:50Z status=routed owner=burndown by=migration note=A host-blank Windows AD config reports valid:false from the heuristic test action
- 2026-10-15T11:47:32Z status=wontfix-accepted by=x0 note=reopen_if=a Windows-hosted IRIS user reports valid:false from iris_ldap_manage test for a working blank-LDAPHostNames AD configuration; Still present Security.cls:2325-2326; the test action is explicitly non-authoritative (note field :2346) and never blocks a bind

### DW-94: [CR-15.2-2] LdapList does not tRS.Close() on in-loop exception path
- source: legacy:15.2 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Same pre-existing pattern as CR 15.1-1 and every Security.cls list method; Security.cls:LdapList.
- 2026-10-14T10:47:50Z status=routed owner=burndown by=migration note=Same pre-existing pattern as CR 15.1-1 and every Security.cls list method; Security.cls:LdapList.
- 2026-10-15T11:47:32Z status=wontfix-theoretical by=x0 note=Same as DW-40 (Security.cls LdapList): %ResultSet %OnClose closes the cursor when the method-local tRS is released; real only if tRS outlived the method

### DW-95: [CR-15.2-3] LDAP test config-validity needs a separate GET round-trip; no combined redacted-config + validity call
- source: legacy:15.2 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Cosmetic/ergonomic only; each call correct and cheap; defer to a future LDAP-tool refinement if a combined shape is requested.
- 2026-10-14T10:47:50Z status=routed owner=burndown by=migration note=Cosmetic/ergonomic only; each call correct and cheap; defer to a future LDAP-tool refinement if a combined shape
- 2026-10-15T11:47:32Z status=wontfix-accepted by=x0 note=reopen_if=a user or prompt needs redacted config plus validity in one iris_ldap_manage call; Ergonomic only; each call correct and cheap

### DW-96: [CR-15.3-4] x509 import does not validate that the decoded certificate is a real DER X.509 cert before Save()
- source: legacy:15.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Junk base64/PEM-armored body could persist a credential with empty SubjectDN/Thumbprint; operator is the trust boundary; overwrite guard prevents clobbering.
- 2026-10-14T10:47:50Z status=wontfix-accepted owner=15-3-iris-x509-manage by=migration note=reopen_if=iris_x509_manage import persists a credential with empty SubjectDN/Thumbprint

### DW-97: [CR-15.3-5] Raw IRIS timestamps in x509 notBefore/notAfter are not ISO-8601-converted (Rule #11)
- source: legacy:15.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: ValidityNotBefore/After emitted as readable %TimeStamp verbatim with no Raw companion; lower urgency than horolog; future timestamp-normalization pass.
- 2026-10-14T10:47:50Z status=wontfix-accepted owner=15-3-iris-x509-manage by=migration note=%TimeStamp is already human-readable; reopen_if=a client needs ISO-8601 notBefore/notAfter from iris_x509_manage

### DW-98: [CR-15.3-6] namespace schema field declared but never forwarded on the wire in x509 and sibling %SYS admin tools
- source: legacy:15.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: ldap.ts, service.ts, mapping.ts, user.ts, webapp.ts all declare a vestigial namespace field; cross-tool cleanup: wire it through or drop it.
- 2026-10-14T10:47:50Z status=wontfix-accepted owner=15-3-iris-x509-manage by=migration note=reopen_if=a caller passes namespace to a %SYS-scoped admin tool expecting an effect

### DW-99: [CR-15.4-3] audit export has no bounded-scope requirement (unlike purge)
- source: legacy:15.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: AC 15.4.5 scopes export safety to PATH control (satisfied); a full compliance export is legitimate and non-destructive; file lands only in fixed auditexport dir.
- 2026-10-14T10:47:50Z status=by-design owner=15-4-iris-audit-manage by=migration note=AC 15.4.5 scopes export safety to PATH control (satisfied); a full compliance export is legitimate

### DW-100: [CR-15.4-4] audit export overwrites an existing same-named file in the auditexport dir with no overwrite guard
- source: legacy:15.4 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: %XML.Writer.OutputToFile truncates; confined to controlled dir; caller clobbers own prior export; fix: timestamp suffix or explicit overwrite flag.
- 2026-10-14T10:47:50Z status=routed owner=burndown by=migration note=%XML.Writer.OutputToFile truncates; confined to controlled dir; caller clobbers own prior export
- 2026-10-15T11:47:32Z status=wontfix-accepted by=x0 note=reopen_if=a user reports a prior audit export overwritten by a same-named export; Still present: audit export writes via %XML.Writer with no existence check (Security.cls ~3030-3053); confined to mgr/auditexport; caller overwrites only its own export

### DW-101: [CR-15.4-5] audit export fileName accepts Windows reserved device names (CON, NUL, LPT1) and trailing dot/space
- source: legacy:15.4 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Pass the separator/../: blacklist and containment check; can resolve to an OS device producing a confusing failure; traversal IS blocked.
- 2026-10-14T10:47:50Z status=routed owner=burndown by=migration note=Pass the separator/../: blacklist and containment check; can resolve to an OS device producing a confusing failure
- 2026-10-15T11:47:32Z status=wontfix-theoretical by=x0 note=audit.ts:356 blocks separators and ..; Security.cls containment check holds; real only if a caller names the file CON/NUL/LPTn on a Windows-hosted IRIS

### DW-102: [CR-15.4-6] audit view paginates client-side over a server result capped at maxRows; count is page length, cursor never reaches IRIS
- source: legacy:15.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Caller cannot distinguish server-cap truncation from end of results; same pattern as sibling admin list tools; fold into pagination-semantics pass.
- 2026-10-14T10:47:50Z status=wontfix-accepted owner=15-4-iris-audit-manage by=migration note=reopen_if=an agent cannot tell cap truncation from end of results on iris_audit_manage view

### DW-103: [CR-15.4-7] audit enable/disable echo the requested value rather than re-reading Security.System.Get after Modify
- source: legacy:15.4 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Very low likelihood (BooleanYN 1/0 not coerced); fix: re-read AuditEnabled into the response.
- 2026-10-14T10:47:50Z status=routed owner=burndown by=migration note=Very low likelihood (BooleanYN 1/0 not coerced); fix: re-read AuditEnabled into the response.
- 2026-10-15T11:47:32Z status=wontfix-theoretical by=x0 note=Security.cls:2901 sets AuditEnabled 1/0 (BooleanYN, no coercion) and the Modify status is checked; real only if Modify returned OK without applying the value

### DW-104: [CR-15.4-8] AuditStatus reuses tRS for two sequential result sets; catch closes only the most recent
- source: legacy:15.4 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Same pre-existing list-Close-in-catch pattern tracked under CR 15.1-1 / 15.2-2 / 15.3-3; Security.cls:AuditStatus.
- 2026-10-14T10:47:50Z status=routed owner=burndown by=migration note=Same pre-existing list-Close-in-catch pattern tracked under CR 15.1-1 / 15.2-2 / 15.3-3; Security.cls:AuditStatus.
- 2026-10-15T11:47:32Z status=wontfix-theoretical by=x0 note=Reassigning tRS releases the first %ResultSet, whose %OnClose closes it; second closed on method exit; real only if tRS outlived the method

### DW-105: [CR-15.6-3] docs/tool-annotation-audit.md is a dated point-in-time snapshot with stale counts and dotted v1 names
- source: legacy:15.6 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Historical dated audit artifact; rolling counts forward would falsify the record; left as-is by decision.
- 2026-10-14T10:47:50Z status=wontfix-accepted owner=15-6-bootstrap-bump-verification-and-docs by=migration note=reopen_if=the dated tool-annotation-audit snapshot is cited as current documentation

### DW-106: [CR-15.6-4] architecture.md:35 FR-distribution prose (iris-admin-mcp FR40-FR62, 23 FRs) not updated
- source: legacy:15.6 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: An FR count, not a tool count; 109-FR baseline fixed pre-Epic-15; FR to tool is not 1:1; out of scope for the tool-count rollup.
- 2026-10-14T10:47:50Z status=dropped owner=15-6-bootstrap-bump-verification-and-docs by=migration note=invalid: FR count, not a tool count

### DW-107: [L15.6-planning-artifacts-stale-suite-counts] Planning artifacts (prd.md, epics.md, product-brief) still carry pre-Epic-15 suite/admin
- source: legacy:15.6 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Planning artifacts, not release-facing published docs; correctly out of the docs-rollup scope.
- 2026-10-14T10:47:50Z status=wontfix-accepted owner=15-6-bootstrap-bump-verification-and-docs by=migration note=planning artifacts, not release-facing; reopen_if=planning artifacts are republished as release-facing documentation

### DW-108: [CR-16.0-1] Generator --check vs governance.test.ts lock-step divergence (bare action.options read vs unwrapActionOptions)
- source: legacy:16.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Extracted deriveKeysForTool/computeBaselineDrift/SERVER_PACKAGES/VANISHED_HINT into governance-baseline-derivation.ts shared by generator and drift guard.
- 2026-10-14T10:47:50Z status=resolved-by:22-1-deferred-work-burn-down owner=16-0-epic-15-deferred-cleanup by=migration note=Extracted deriveKeysForTool/computeBaselineDrift/SERVER_PACKAGES/VANISHED_HINT into governance-baseline-derivation.ts

### DW-109: [CR-16.0-2] --check failure branch (vanished frozen key, exit 1 + VANISHED_HINT) has no direct CLI-level test
- source: legacy:16.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: New governance-baseline-derivation.test.ts unit-tests computeBaselineDrift vanished-key detection with synthetic sets.
- 2026-10-14T10:47:50Z status=resolved-by:22-1-deferred-work-burn-down owner=16-0-epic-15-deferred-cleanup by=migration note=New governance-baseline-derivation.test.ts unit-tests computeBaselineDrift vanished-key detection with synthetic sets.

### DW-110: [CR-16.0-3] --check --force together silently runs --check only; unknown/typo flags fall to refusal path
- source: legacy:16.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Safe path always wins and refusal is non-destructive; flag-conflict validation is gold-plating for a build-time generator.
- 2026-10-14T10:47:50Z status=by-design owner=16-0-epic-15-deferred-cleanup by=migration note=Safe path always wins and refusal is non-destructive; flag-conflict validation is gold-plating for a build-time

### DW-111: [CR-16.1-1] iris_process_manage declares optional namespace and forwards it, but ProcessGet/ProcessManage never read it (hard-switch %SYS)
- source: legacy:16.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Descriptions now state NO EFFECT; param retained for back-compat; TS unit test per tool asserts description and acceptance.
- 2026-10-14T10:47:50Z status=resolved-by:18-0-epic-17-deferred-cleanup owner=16-1-iris-process-manage by=migration note=Descriptions now state NO EFFECT; param retained for back-compat

### DW-112: [CR-16.1-2] ProcessManage TOCTOU window across three live process-state queries
- source: legacy:16.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: TOCTOU is inherent to SYS.Process; now fails CLOSED with a benign refusal; ledger (Epic 18 gate): accepted standard pattern.
- 2026-10-14T10:47:50Z status=by-design owner=16-1-iris-process-manage by=migration note=TOCTOU is inherent to SYS.Process; now fails CLOSED with a benign refusal

### DW-113: [CR-16.1-3] ProcessGet reads MemoryUsed via %SYS.ProcessQuery.%OpenId (mailbox message, may take seconds)
- source: legacy:16.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Live probe: MemoryUsed read via %SYS.ProcessQuery = 4.8 ms/call (10 iters); immaterial, no fix.
- 2026-10-14T10:47:50Z status=wontfix-theoretical owner=16-1-iris-process-manage by=migration note=MemoryUsed read measured 4.8 ms/call; real_if=ProcessGet MemoryUsed read latency exceeds ~1s per call

### DW-114: [CR-16.1-4] Self-PID guard protects $JOB (worker) rather than the external MCP-client process
- source: legacy:16.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: $JOB is the only meaningfully self-protectable PID and matches AC 16.1.4 intent; out of the tool's scope.
- 2026-10-14T10:47:50Z status=by-design owner=16-1-iris-process-manage by=migration note=$JOB is the only meaningfully self-protectable PID and matches AC 16.1.4 intent; out of the tool's scope.

### DW-115: [CR-16.2-1] iris_database_action declares optional namespace and forwards it, but DatabaseAction never reads it (hard-switch %SYS)
- source: legacy:16.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Descriptions now state NO EFFECT; param retained for back-compat.
- 2026-10-14T10:47:50Z status=resolved-by:18-0-epic-17-deferred-cleanup owner=16-2-iris-database-action by=migration note=Descriptions now state NO EFFECT; param retained for back-compat.

### DW-116: [CR-16.2-2] No range validation on numeric params percentFull/targetSize/initialSize (bare z.number())
- source: legacy:16.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Zod .min(1).max(100) percentFull, .min(0) targetSize, .min(1) initialSize in database.ts; bounds-rejection unit test.
- 2026-10-14T10:47:50Z status=resolved-by:22-1-deferred-work-burn-down owner=16-2-iris-database-action by=migration note=Zod .min(1).max(100) percentFull, .min(0) targetSize, .min(1) initialSize in database.ts; bounds-rejection unit test.

### DW-117: [CR-16.2-3] compact/truncate ByRef outputs pre-initialized to 0 so a failure is indistinguishable from a genuine zero
- source: legacy:16.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: On failure the SanitizeError envelope is rendered and the zeroed success object is never rendered; invisible to caller.
- 2026-10-14T10:47:50Z status=by-design owner=16-2-iris-database-action by=migration note=On failure the SanitizeError envelope is rendered and the zeroed success object is never rendered

### DW-118: [L17.retro-ai4-backup-restore-scriptable-path] iris_backup_manage restore action (scriptable path) intentionally not implemented
- source: legacy:16.3 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Backup.General has no RestoreDatabase/Restore/RestoreTask/RestoreJournal/StartRestore classmethod; handler rejects action=restore clearly.
- 2026-10-14T10:47:50Z status=wontfix-accepted owner=16-3-iris-backup-manage by=migration note=Backup.General has no scriptable restore classmethod; reopen_if=Backup.General exposes a scriptable restore classmethod

### DW-119: [CR-16.3-namespace] iris_backup_manage declares optional namespace and forwards it but BackupManage hard-switches %SYS and never reads it
- source: legacy:16.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Descriptions now state NO EFFECT; param retained for back-compat.
- 2026-10-14T10:47:50Z status=resolved-by:18-0-epic-17-deferred-cleanup owner=16-3-iris-backup-manage by=migration note=Descriptions now state NO EFFECT; param retained for back-compat.

### DW-120: [CR-16.3-device] backup run reads device but calls StartTask without it - caller-supplied device silently dropped
- source: legacy:16.3 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: StartTask 4th Device arg is Internal/undocumented so not wired; param retained, description states NO EFFECT; desc unit test.
- 2026-10-14T10:47:50Z status=resolved-by:22-1-deferred-work-burn-down owner=16-3-iris-backup-manage by=migration note=StartTask 4th Device arg is Internal/undocumented so not wired; param retained, description states NO EFFECT

### DW-121: [CR-16.3-thaw-password] thaw forwards password to ExternalThaw; non-OK status via SanitizeError might echo the submitted password
- source: legacy:16.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Backup.General.ExternalThaw body is empty (kernel-generated); ObjectScript layer constructs no error text so the password cannot be echoed.
- 2026-10-14T10:47:50Z status=wontfix-theoretical owner=16-3-iris-backup-manage by=migration note=ExternalThaw body is empty; real_if=ExternalThaw error text is observed to embed the submitted password

### DW-122: [CR-17.1-1] || IdKey-delimiter injection guard in DefaultSettingsManage has no automated test
- source: legacy:17.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Guard already coded; live REST with a || slot returned ERROR #5001 'Key slot values may not contain the || delimiter', result {} (no write).
- 2026-10-14T10:47:50Z status=resolved-by:22-1-deferred-work-burn-down owner=17-1-iris-default-settings-manage by=migration note=Guard already coded; live REST with a || slot returned ERROR #5001 'Key slot values may not contain the ||

### DW-123: [CR-17.1-2] Explicit empty-string key slot is coerced to the wildcard * row (same as omitting the slot)
- source: legacy:17.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Class InitialExpression is *; documented contract is omit for the * default; TS schema is z.string(); deliberate-caller path.
- 2026-10-14T10:47:50Z status=by-design owner=17-1-iris-default-settings-manage by=migration note=Class InitialExpression is *; documented contract is omit for the * default; TS schema is z.string()

### DW-124: [CR-17.1-3] deployable coerced via +tBody.%Get at the REST layer: a direct REST caller sending string true stores Deployable=0
- source: legacy:17.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: MCP callers safe via z.boolean(); mirrors the established + coercion in ItemManage/AutoStart; cross-handler concern.
- 2026-10-14T10:47:50Z status=by-design owner=17-1-iris-default-settings-manage by=migration note=MCP callers safe via z.boolean(); mirrors the established + coercion in ItemManage/AutoStart; cross-handler concern.

### DW-125: [CR-17.2-1] ApplyArbitrarySetting returns a %Status that both call sites discard
- source: legacy:17.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Both call sites capture and propagate the %Status via SanitizeError before pushing to updatedSettings.
- 2026-10-14T10:47:50Z status=resolved-by:18-0-epic-17-deferred-cleanup owner=17-2-production-item-add-remove-and-settings by=migration note=Both call sites capture and propagate the %Status via SanitizeError before pushing to updatedSettings.

### DW-126: [CR-17.2-2] @Host/@Adapter suffix parser edge cases (first @ matched, leading @, unknown suffix silently folded)
- source: legacy:17.2 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Scans LAST @, rejects empty setting Name and unknown suffix with a clear error; lead live-HTTP smoke to assert.
- 2026-10-14T10:47:50Z status=resolved-by:18-0-epic-17-deferred-cleanup owner=17-2-production-item-add-remove-and-settings by=migration note=Scans LAST @, rejects empty setting Name and unknown suffix with a clear error; lead live-HTTP smoke to assert.

### DW-127: [CR-17.2-3] production_item add does not validate host className exists/compiles or item Name uniqueness
- source: legacy:17.2 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Add branch pre-checks CompiledClass.%ExistsId and FindItemByConfigName duplicate before Items.Insert/SaveToClass.
- 2026-10-14T10:47:51Z status=resolved-by:18-0-epic-17-deferred-cleanup owner=17-2-production-item-add-remove-and-settings by=migration note=Add branch pre-checks CompiledClass.%ExistsId and FindItemByConfigName duplicate before Items.Insert/SaveToClass.

### DW-128: [CR-17.2-4] set-vs-add/remove persistence-model split (extent vs class XData) + LoadFromClass side effects
- source: legacy:17.2 | severity: med | fix-risk: high | footprint: out-of-footprint
- evidence: Tool-description NOTE added to iris_production_item with a pinning TS test; underlying split NOT re-architected (pre-existing IRIS limitation).
- 2026-10-14T10:47:51Z status=decision-pending owner=burndown by=migration note=call: accept the extent/XData persistence split (documented) or re-architect add/remove/set onto one path
- 2026-10-15T11:47:32Z status=resolved-by:35-1-high-iris_production_item-set-composite-key-resolution by=x0 note=decided=orchestrator(Lead-away) re-architected: set now uses LoadFromClass->SaveToClass like add/remove (Interop.cls:520-523,649-664, 3c7adec); only get's extent read remains, documented item.ts:42-48

### DW-129: [CR-17.2-5] LoadFromClass return %Status ignored in ItemManage add/remove
- source: legacy:17.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Add and remove branches capture the status and fail cleanly instead of proceeding on a stale extent.
- 2026-10-14T10:47:51Z status=resolved-by:18-0-epic-17-deferred-cleanup owner=17-2-production-item-add-remove-and-settings by=migration note=Add and remove branches capture the status and fail cleanly instead of proceeding on a stale extent.

### DW-130: [CR-18.0-1] add className guard hardening: whitespace half resolved; abstract/%-package host guard half deferred
- source: legacy:18.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Added %Extends Ens.Host + CompiledClass.Abstract guard in ItemManage add; live REST confirmed non-host and abstract rejected, concrete host passes.
- 2026-10-14T10:47:51Z status=resolved-by:22-1-deferred-work-burn-down owner=18-0-epic-17-deferred-cleanup by=migration note=Added %Extends Ens.Host + CompiledClass.Abstract guard in ItemManage add

### DW-131: [CR-18.0-2] add duplicate-name check relies on FindItemByConfigName index collation (case-variant may not be detected)
- source: legacy:18.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Ens.Config.Item Name index is case-SENSITIVE (Exact); a case-variant is a distinct item, so the guard already matches IRIS semantics.
- 2026-10-14T10:47:51Z status=by-design owner=18-0-epic-17-deferred-cleanup by=migration note=Ens.Config.Item Name index is case-SENSITIVE (Exact); a case-variant is a distinct item

### DW-132: [CR-19.0-1] Discovery does not validate profile when allProfiles:true (typo silently ignored)
- source: legacy:19.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: computeServerDiscovery now calls resolveProfile for an explicit non-empty profile with allProfiles:true and throws ProfileResolutionError.
- 2026-10-14T10:47:51Z status=resolved-by:unknown owner=19-0-server-and-governance-discovery-tool by=migration note=computeServerDiscovery now calls resolveProfile for an explicit non-empty profile with allProfiles:true and throws

### DW-133: [CR-19.0-2] Invalid framework server arg hard-fails the discovery tool
- source: legacy:19.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: handleToolCall catches the server->profile ProfileResolutionError for the discovery tool only and falls back to the default profile.
- 2026-10-14T10:47:51Z status=resolved-by:unknown owner=19-0-server-and-governance-discovery-tool by=migration note=handleToolCall catches the server->profile ProfileResolutionError for the discovery tool only and falls back

### DW-134: [L20.retro-action2-rebuild-reload-mcp-servers] Epic 20 retro Action #2: rebuild + reload running MCP servers so the 7aca352 F2/clean build
- source: legacy:20.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Running iris-interop-mcp governance registers iris_production_control:clean:true, confirming the post-7aca352 build is live; no rebuild needed.
- 2026-10-14T10:47:51Z status=dropped owner=20-0-production-clean-action by=migration note=operational: verified live, not pipeline work

### DW-135: [CR-21.1-1] Episode-tier rule-A unwind gated on Kind=arrow: pairloop after an abandoned sync frame does not unwind it
- source: legacy:21.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Stakeholder Option A: EpisodeCore unwinds an abandoned sync frame on a pairloop too; symmetric-grouping fixture added.
- 2026-10-14T10:47:51Z status=resolved-by:22-1-deferred-work-burn-down owner=21-1-episode-compression-dedup-and-docs by=migration note=Stakeholder Option A: EpisodeCore unwinds an abandoned sync frame on a pairloop too; symmetric-grouping fixture added.

### DW-136: [CR-21.1-2] Repeated unanswered sync self-calls (Src=Dst) grow the depth stack and land in one episode
- source: legacy:21.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: EpisodeCore no longer pushes a frame for an unpaired sync self-call; Src=Dst boundary fixture added.
- 2026-10-14T10:47:51Z status=resolved-by:22-1-deferred-work-burn-down owner=21-1-episode-compression-dedup-and-docs by=migration note=EpisodeCore no longer pushes a frame for an unpaired sync self-call; Src=Dst boundary fixture added.

### DW-137: [CR-21.0-1] Queue fallback pairing fires on EMPTY ReturnQueueName
- source: legacy:21.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: ReturnQueueName fallback fires only when both values are non-empty and equal; fixture tests in DiagramCorrelatorTest.
- 2026-10-14T10:47:51Z status=resolved-by:21-1-episode-compression-dedup-and-docs owner=21-0-message-diagram-core by=migration note=ReturnQueueName fallback fires only when both values are non-empty and equal; fixture tests in DiagramCorrelatorTest.

### DW-138: [CR-21.0-2] Correlator pairing is O(n^2) with no iteration bound
- source: legacy:21.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Live probe: default maxRows=2000 -> 0.136 s; 10000 -> 4.6 s functional; cap and index-map upgrade path documented in Correlator.cls.
- 2026-10-14T10:47:51Z status=wontfix-accepted owner=21-0-message-diagram-core by=migration note=default maxRows 2000 measured 0.136 s; cap documented; reopen_if=Correlate at default maxRows 2000 takes more than ~1 s

### DW-139: [CR-20.0-1] recover still accepts and forwards force, which the server now ignores
- source: legacy:20.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Per-action documentation states timeout/force honored only by stop/restart; doc-only preserves the AC 20.0.7 back-compat gate; doc unit test.
- 2026-10-14T10:47:51Z status=resolved-by:22-1-deferred-work-burn-down owner=20-0-production-clean-action by=migration note=Per-action documentation states timeout/force honored only by stop/restart

### DW-140: [CR-22.0-D1] Generate.Count aborts the ENTIRE scan when one document's ScanDoc errors (enumerate-to-retrieve TOCTOU)
- source: legacy:22.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Documented the all-or-nothing facade contract in iris_loc_count description + Generate.cls doc banner; no behavior change.
- 2026-10-14T10:47:51Z status=by-design owner=22-0-loc-counter-tool by=migration note=Documented the all-or-nothing facade contract in iris_loc_count description + Generate.cls doc banner

### DW-141: [CR-22.0-D2] StudioOpenDialog multi-part spec order sensitivity: exact name before overlapping wildcard silently drops docs
- source: legacy:22.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Source read of RoutineMgr.StudioOpenDialogExecute confirms each comma part is parsed independently - genuine native behavior; documented in Scanner.cls EnumerateDocs.
- 2026-10-14T10:47:51Z status=by-design owner=22-0-loc-counter-tool by=migration note=Source read of RoutineMgr.StudioOpenDialogExecute confirms each comma part is parsed independently

### DW-142: [CR-22.1-1] EpisodeCore rule-A pairloop unwind leaves tReqSrc empty when a pairloop event has a non-object .Req
- source: legacy:22.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Added (tReqSrc '= '') to the rule-A While in EpisodeCore; Diagram OS tests green.
- 2026-10-14T10:47:51Z status=resolved-by:26-4-deferred-work-ledger-burndown owner=22-1-deferred-work-burn-down by=migration note=Added (tReqSrc '= '') to the rule-A While in EpisodeCore; Diagram OS tests green.

### DW-143: [CR-22.1-2] Shared derivation dist/source split: generator imports compiled dist while drift guard imports TS source (stale-dist divergence)
- source: legacy:22.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Added pregen:governance-baseline[:check] npm pre-hooks (turbo build @iris-mcp/shared); live-verified; frozen baseline exit 0.
- 2026-10-14T10:47:51Z status=resolved-by:26-4-deferred-work-ledger-burndown owner=22-1-deferred-work-burn-down by=migration note=Added pregen:governance-baseline[:check] npm pre-hooks (turbo build @iris-mcp/shared); live-verified

### DW-144: [CR-22.1-3] iris_backup_manage restore rejection message names ^DBREST / CLUMENU^JRNRESTO, which SanitizeError strips to ( / )
- source: legacy:22.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: POST /monitor/backup/manage {action:restore} now renders the full message with both entry-point names intact.
- 2026-10-14T10:47:51Z status=resolved-by:23-1-health-endpoint-objectscript owner=22-1-deferred-work-burn-down by=migration note=POST /monitor/backup/manage {action:restore} now renders the full message with both entry-point names intact.

### DW-145: [CR-24.0-1] No mechanical guarantee that a read classification in BASELINE_ACTION_CLASSIFICATIONS is truthfully a pure query
- source: legacy:24.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Folded into Story 25.1 at the Epic 25 gate: the readOnlyHint cross-check test (Rule #44) was added there.
- 2026-10-14T10:47:51Z status=resolved-by:25-1-prompt-skill-content-and-generators owner=24-0-baseline-classifications by=migration note=Folded into Story 25.1 at the Epic 25 gate: the readOnlyHint cross-check test (Rule #44) was added there.

### DW-146: [L24.0-iris-transform-test-reclassified-write] SPEC-DIVERGENCE FLAG: iris_transform_test reclassified read to write
- source: legacy:24.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: write stands: DTL can embed sql/code and readOnlyHint is false; binding spec 02-governance-presets 2.1 never blessed test as read; the story AC was the outlier.
- 2026-10-14T10:47:51Z status=by-design owner=24-0-baseline-classifications by=migration note=write stands: DTL can embed sql/code and readOnlyHint is false; binding spec 02-governance-presets 2.1 never blessed

### DW-147: [CR-23.0-1] databases space-health is INERT when maxSize=0 (vendor-recommended unlimited) - no disk-exhaustion signal
- source: legacy:23.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Free-% health for maxSize-configured mounted DBs only; unlimited/unmounted report notApplicable; documented in tool description with pointer to iris_database_check.
- 2026-10-14T10:47:51Z status=resolved-by:23-2-health-tool-and-docs owner=23-0-health-probe-and-thresholds by=migration note=Free-% health for maxSize-configured mounted DBs only; unlimited/unmounted report notApplicable

### DW-148: [CR-23.0-2] license numerator CSPUsers() may under-count license consumption
- source: legacy:23.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: evaluateLicense prefers IRIS-authoritative licenseCurrentPct, falls back to CSPUsers/userLimit; unit-tested.
- 2026-10-14T10:47:51Z status=resolved-by:23-2-health-tool-and-docs owner=23-0-health-probe-and-thresholds by=migration note=evaluateLicense prefers IRIS-authoritative licenseCurrentPct, falls back to CSPUsers/userLimit; unit-tested.

### DW-149: [CR-23.0-3] No health-level criteria for applicable-but-unhealthy mirror, ecp, interop, system areas
- source: legacy:23.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Informational-only in v1 (always ok or notApplicable), documented; queue-depth/mirror-status threshold is a documented future enhancement.
- 2026-10-14T10:47:51Z status=resolved-by:23-2-health-tool-and-docs owner=23-0-health-probe-and-thresholds by=migration note=Informational-only in v1 (always ok or notApplicable), documented

### DW-150: [CR-23.0-4] databases per-DB to single-area finding aggregation rule unspecified
- source: legacy:23.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Worst-DB drives the area level; full per-DB breakdown stays in raw.databases; deterministic tie-break.
- 2026-10-14T10:47:51Z status=resolved-by:23-2-health-tool-and-docs owner=23-0-health-probe-and-thresholds by=migration note=Worst-DB drives the area level; full per-DB breakdown stays in raw.databases; deterministic tie-break.

### DW-151: [CR-23.0-5] databases %OpenId open-FAILURE indistinguishable from notApplicable
- source: legacy:23.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: HealthCheckDatabases emits per-DB openFailed boolean distinguishing a %OpenId throw from legitimate notApplicable; live-verified 15 DBs openFailed:false.
- 2026-10-14T10:47:51Z status=resolved-by:23-1-health-endpoint-objectscript owner=23-0-health-probe-and-thresholds by=migration note=HealthCheckDatabases emits per-DB openFailed boolean distinguishing a %OpenId throw from legitimate notApplicable

### DW-152: [CR-23.0-6] Tool-input validation gaps: dropped memory enum value, areas:[] semantics, threshold override range/ordering
- source: legacy:23.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Zod areas enum excludes memory, areas:[] means all-9, NaN rejected by z.number(); extreme thresholds allowed.
- 2026-10-14T10:47:51Z status=resolved-by:23-2-health-tool-and-docs owner=23-0-health-probe-and-thresholds by=migration note=Zod areas enum excludes memory, areas:[] means all-9, NaN rejected by z.number(); extreme thresholds allowed.

### DW-153: [CR-23.1-1] HealthCheck dispatcher request-parsing permissiveness
- source: legacy:23.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Zod enum is the authoritative validator; memory/unknown/mis-cased rejected before the HTTP call; the tool always sends well-formed comma-separated input.
- 2026-10-14T10:47:51Z status=resolved-by:23-2-health-tool-and-docs owner=23-1-health-endpoint-objectscript by=migration note=Zod enum is the authoritative validator; memory/unknown/mis-cased rejected before the HTTP call

### DW-154: [CR-23.1-2] Health endpoint unit tests assert field presence (%IsDefined), not values; dispatcher parsing untested
- source: legacy:23.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Every fixture test asserts deterministic values (exact level/value/threshold/verdict); 76 health.test.ts + 3 governance tests.
- 2026-10-14T10:47:51Z status=resolved-by:23-2-health-tool-and-docs owner=23-1-health-endpoint-objectscript by=migration note=Every fixture test asserts deterministic values (exact level/value/threshold/verdict)

### DW-155: [CR-23.1-3] Result-set close hygiene in Health.cls (Ens.Queue:Enumerate never closed; DB/System close only on success path)
- source: legacy:23.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Added Do:$IsObject(...) .Close() on success AND Catch paths in HealthCheckSystem/Databases/Interop; HealthCheckTest 15/15.
- 2026-10-14T10:47:51Z status=resolved-by:26-4-deferred-work-ledger-burndown owner=23-1-health-endpoint-objectscript by=migration note=Added Do:$IsObject(...) .Close() on success AND Catch paths in HealthCheckSystem/Databases/Interop

### DW-156: [CR-23.1-4] HealthCheck discards the %Status of HealthCheckParseAreas; later If tWant(area) assumes all 9 subscripts exist
- source: legacy:23.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: HealthCheck now captures and checks the %Status, returning a sanitized error envelope on failure; HealthCheckTest 15/15.
- 2026-10-14T10:47:51Z status=resolved-by:26-4-deferred-work-ledger-burndown owner=23-1-health-endpoint-objectscript by=migration note=HealthCheck now captures and checks the %Status, returning a sanitized error envelope on failure

### DW-157: [CR-23.1-5] GET repeated areas query params read only the first value (documented contract is comma-separated)
- source: legacy:23.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: GET branch loops %request.Count('areas') occurrences and joins with commas; live-verified over HTTP after review corrected the defective first fix.
- 2026-10-14T10:47:51Z status=resolved-by:26-4-deferred-work-ledger-burndown owner=23-1-health-endpoint-objectscript by=migration note=GET branch loops %request.Count('areas') occurrences and joins with commas

### DW-158: [CR-23.2-1] server output field omitted from iris_health_check structuredContent (spec 2 shows server profile name)
- source: legacy:23.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: ToolContext/IrisConnectionConfig expose no profile-name field (Rule #16); amended 01-health-check.md 2 to drop server from the v1 output example.
- 2026-10-14T10:47:51Z status=by-design owner=23-2-health-tool-and-docs by=migration note=ToolContext/IrisConnectionConfig expose no profile-name field (Rule #16)

### DW-159: [CR-23.2-2] Unknown errors key (outside the 9-area enum) silently dropped by evaluate(), could yield a false healthy
- source: legacy:23.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Source read of Health.cls confirms every pErrors.%Set uses one of the 9 canonical literal area names - not live-reachable.
- 2026-10-14T10:47:51Z status=wontfix-theoretical owner=23-2-health-tool-and-docs by=migration note=Health.cls only sets the 9 canonical error; real_if=Health.cls emits an errors key outside the 9 canonical area names

### DW-160: [CR-23.2-3] A 200 response missing the result object throws a raw TypeError instead of the tool's error envelope
- source: legacy:23.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Added explicit response.result undefined/null guard in health.ts returning a clean isError envelope; +2 regression tests.
- 2026-10-14T10:47:51Z status=resolved-by:26-4-deferred-work-ledger-burndown owner=23-2-health-tool-and-docs by=migration note=Added explicit response.result undefined/null guard in health.ts returning a clean isError envelope

### DW-161: [CR-24.1-1] presetApplied attribution is not strictly but-for under read-only (new non-defaultEnabled write key denied without any preset)
- source: legacy:24.1 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Denial carries presetApplied:read-only although defaultSeed would deny the same key with no preset; attribution accuracy only.
- 2026-10-14T10:47:51Z status=routed owner=burndown by=migration note=Denial carries presetApplied:read-only although defaultSeed would deny the same key with no preset
- 2026-10-15T11:47:32Z status=by-design by=x0 note=Under read-only the presetSeed layer precedes defaultSeed in the cascade (governance.ts:845-846) so the preset genuinely resolved the key; attribution per AC 24.1.4c

### DW-162: [CR-24.2-1] IRIS_SQL_MAX_ROWS is a post-fetch display slice, not a wire/memory resource cap
- source: legacy:24.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Handler materializes the entire Atelier query result before slice(); docs market it as a hard resource cap but it gives no transfer/memory protection.
- 2026-10-14T10:47:51Z status=wontfix-accepted owner=24-2-sql-caps-docs-and-smokes by=migration note=reopen_if=an unbounded Atelier SQL result exhausts memory/transfer despite IRIS_SQL_MAX_ROWS

### DW-163: [CR-25.0-4] registerPrompt callback has no try/catch: a throwing PromptDefinition.build() surfaces as an opaque -32603 InternalError
- source: legacy:25.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Wrapped def.build(...) in try/catch in server-base render; rethrown as McpError(InternalError); +1 regression test.
- 2026-10-14T10:47:51Z status=resolved-by:26-4-deferred-work-ledger-burndown owner=25-0-prompts-framework-plumbing by=migration note=Wrapped def.build(...) in try/catch in server-base render; rethrown as McpError(InternalError); +1 regression test.

### DW-164: [CR-25.0-5] Two PromptDefinition.arguments entries with the same name silently collapse (last-wins)
- source: legacy:25.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Fail-fast duplicate-argument-name check added in registerPrompt argsShape loop; +1 regression test.
- 2026-10-14T10:47:51Z status=resolved-by:26-4-deferred-work-ledger-burndown owner=25-0-prompts-framework-plumbing by=migration note=Fail-fast duplicate-argument-name check added in registerPrompt argsShape loop; +1 regression test.

### DW-165: [CR-25.1-5] (LOW, dismissed in Story 25.1 review; ledger gives no further detail)
- source: legacy:25.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Mentioned only as 'One LOW dismissed (CR 25.1-5)' in the review summary.
- 2026-10-14T10:47:51Z status=dropped owner=25-1-prompt-skill-content-and-generators by=migration note=dismissed in review; ledger gives no detail

### DW-166: [CR-25.1-3] gen-skills.mjs --check cannot detect extra files in a valid skill directory or an orphan directory lacking SKILL.md
- source: legacy:25.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: listAllOnDiskFiles() recursively enumerates skills/; --check flags any stray path, write-mode removes it; +2 live regression tests.
- 2026-10-14T10:47:51Z status=resolved-by:26-4-deferred-work-ledger-burndown owner=25-1-prompt-skill-content-and-generators by=migration note=listAllOnDiskFiles() recursively enumerates skills/; --check flags any stray path, write-mode removes

### DW-167: [CR-25.1-4] arg() collapses empty-string to a placeholder but note-branch logic keys on !== undefined (renders literal <query>)
- source: legacy:25.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Shared prompt-helpers.ts isArgProvided/argOrPlaceholder used by all 9 prompt files; +8 unit and +5 regression tests.
- 2026-10-14T10:47:51Z status=resolved-by:26-4-deferred-work-ledger-burndown owner=25-1-prompt-skill-content-and-generators by=migration note=Shared prompt-helpers.ts isArgProvided/argOrPlaceholder used by all 9 prompt files; +8 unit and +5 regression tests.

### DW-168: [CR-25.1-6] All-optional-argument prompts reject a prompts/get that OMITS arguments entirely (must send {})
- source: legacy:25.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Accepted the documented SDK limitation (@modelcontextprotocol/sdk@1.29.0); doc comment in server-base.ts; 2 regression tests pin the accepted behavior.
- 2026-10-14T10:47:51Z status=wontfix-accepted owner=25-1-prompt-skill-content-and-generators by=migration note=reopen_if=the MCP SDK accepts getPrompt without arguments for all-optional prompts

### DW-169: [CR-25.2-1] Prose count numbers in the prompts docs are not mechanically asserted against the registered catalog
- source: legacy:25.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: 2 mechanical tests added to docs-prompt-sync.test.ts: README prompt-count heading vs prompts.length and tool_support.md tallies vs live catalog.
- 2026-10-14T10:47:51Z status=resolved-by:26-4-deferred-work-ledger-burndown owner=25-2-prompts-docs-and-client-smoke by=migration note=2 mechanical tests added to docs-prompt-sync.test.ts: README prompt-count heading vs prompts.length

### DW-170: [CR-26.1-1] dryRun coerces a non-boolean/truthy-string encoding to execute-eligible (safety flag defaults unsafe)
- source: legacy:26.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Confirmed at MessageResend.cls:507; fails safe since confirm still needs a real true; a bootstrap bump for a non-active-defect LOW is disproportionate.
- 2026-10-14T10:47:51Z status=wontfix-accepted owner=26-1-resend-objectscript-handler by=migration note=reopen_if=a caller is shown to execute a resend by sending dryRun as a string with confirm true

### DW-171: [CR-26.1-2] Bare-date to silently excludes the entire final day in resendFiltered
- source: legacy:26.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: NormalizeTimestamp appends 00:00:00 to a bare date; fails safe (under-resends) and visible in the dry-run sample; accepted limitation.
- 2026-10-14T10:47:51Z status=wontfix-accepted owner=26-1-resend-objectscript-handler by=migration note=fails safe: under-resends and is visible; reopen_if=an operator reports final-day messages excluded by a bare-date to

### DW-172: [CR-26.1-3] headerIds as a non-empty JSON object (not array) is silently accepted
- source: legacy:26.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: ValidateHeaderIds guards only '$IsObject; values still numeric+bounds-validated; TS Zod z.array already rejects a non-array.
- 2026-10-14T10:47:51Z status=wontfix-accepted owner=26-1-resend-objectscript-handler by=migration note=values still numeric-bounded; reopen_if=a direct REST caller resends unintended header IDs via a JSON object

### DW-173: [CR-26.1-4] resendFiltered filtered-execute composition (TOP-N fetch to ResendBatch) not driven by a single unit test
- source: legacy:26.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Needs a running scratch interop production with seeded messages; the 26.3 live smoke covered only refusals plus plain resend - accepted coverage gap, genuine live execute smoke recommended.
- 2026-10-14T10:47:51Z status=wontfix-accepted owner=26-1-resend-objectscript-handler by=migration note=reopen_if=a live resendFiltered dryRun:false+confirm:true execute smoke is run and fails

### DW-174: [CR-26.1-5] Non-integer maxMessages passes bounds and flows into SELECT TOP (e.g. TOP 2.5)
- source: legacy:26.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Confirmed +tBody.%Get('maxMessages') not floored at :490; fails safe (IRIS errors or caps lower, never over-resends).
- 2026-10-14T10:47:52Z status=wontfix-accepted owner=26-1-resend-objectscript-handler by=migration note=reopen_if=maxMessages with a fractional value causes an over-resend or confusing error

### DW-175: [CR-26.1-6] A fetch-query failure on the resendFiltered execute path is silently swallowed (reports success, resends nothing)
- source: legacy:26.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Confirmed no error branch at :560 for a non-object/negative-SQLCODE fetch RS; fails safe (no wrong resend) but under-reported.
- 2026-10-14T10:47:52Z status=wontfix-accepted owner=26-1-resend-objectscript-handler by=migration note=reopen_if=an execute-path fetch failure is observed reporting success with zero resends

### DW-176: [CR-26.2-1] message-resend.ts dereferences result.summary and branches on result.dryRun without the defensive guard siblings get
- source: legacy:26.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: renderResendSummary guarded with EMPTY_SUMMARY fallback; dryRun discriminant normalized to === true; +3 regression tests, mutation-verified.
- 2026-10-14T10:47:52Z status=resolved-by:29-3-deferred-work-burndown owner=26-2-resend-ts-tool by=migration note=renderResendSummary guarded with EMPTY_SUMMARY fallback; dryRun discriminant normalized to === true

### DW-177: [CR-26.4-1] Compressor (tReqSrc '= '') guard also gates the arrow branch (shared arrow||pairloop loop)
- source: legacy:26.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: For arrows tReqSrc=tEv.Src which the arrow producer always sets; the empty-Src arrow is unreachable in practice.
- 2026-10-14T10:47:52Z status=wontfix-theoretical owner=26-4-deferred-work-ledger-burndown by=migration note=the arrow producer always sets Src; real_if=an arrow event with empty Src is produced by the Diagram pipeline

### DW-178: [CR-26.4-2] closed-with-evidence lacks the in-code doc note the original finding requested (health.ts evaluate)
- source: legacy:26.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Added one-line doc note at the checked filter in health.ts evaluate(); health.test.ts 81/81 green.
- 2026-10-14T10:47:52Z status=resolved-by:29-3-deferred-work-burndown owner=26-4-deferred-work-ledger-burndown by=migration note=Added one-line doc note at the checked filter in health.ts evaluate(); health.test.ts 81/81 green.

### DW-179: [CR-26.4-3] gen-skills.mjs --check now flags/removes ANY non-generated file under skills/ (.gitkeep, editor scratch)
- source: legacy:26.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: By-design for a 100%-generated tree with DO-NOT-EDIT headers; scope contained to skills/.
- 2026-10-14T10:47:52Z status=by-design owner=26-4-deferred-work-ledger-burndown by=migration note=By-design for a 100%-generated tree with DO-NOT-EDIT headers; scope contained to skills/.

### DW-180: [L26.retro-action1-rebuild-reload-mcp-servers] Epic 26 retro Action #1: rebuild + reload running MCP servers so iris_message_resend +
- source: legacy:26.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Not a dev story; also gates Epic 27 live MCP-client smoke and the promote:execute enable+reload dance.
- 2026-10-14T10:47:52Z status=dropped owner=26-0-resend-api-probe by=migration note=operational: servers verified reloaded at the Epic 31 gate (L30 retro action 1)

### DW-181: [L27.0-gen-skills-stray-file-test-crlf-windows] gen-skills --check line-ending sensitivity: gen-skills-stray-file.test.ts fails
- source: legacy:27.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Added .gitattributes (* text=auto eol=lf) at repo root; zero renormalization churn.
- 2026-10-14T10:47:52Z status=resolved-by:unknown owner=27-0-profile-client-and-documents-diff by=migration note=Added .gitattributes (* text=auto eol=lf) at repo root; zero renormalization churn.

### DW-182: [CR-27.0-1] CheckWideSpec (EnvSync.cls) refuses only a bare * part; whole-TYPE scans (*.cls) bypass the Rule #38 wide-spec gate
- source: legacy:27.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Ambiguous design call (strengthen the gate vs document the escape hatch), OS-touching, documented example *.mac is intentional; contested call closed rather than silently picked.
- 2026-10-14T10:47:52Z status=wontfix-accepted owner=27-0-profile-client-and-documents-diff by=migration note=contested design call; the *.mac example; reopen_if=a whole-type env_diff scan times out or is misused in the field

### DW-183: [CR-27.0-2] resolveProfileClient establishment errors escape the tool's own error envelope in env-diff.ts
- source: legacy:27.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: env-diff.ts:1088-1097 already catches IrisApiError in the resolve-phase and returns the tool envelope; passing test cites CR 27.0-2; ledger bookkeeping gap.
- 2026-10-14T10:47:52Z status=resolved-by:unknown owner=27-0-profile-client-and-documents-diff by=migration note=env-diff.ts:1088-1097 already catches IrisApiError in the resolve-phase and returns the tool envelope

### DW-184: [CR-27.0-3] Omitting namespace silently compares each profile's (possibly different) default namespace and the report hides it
- source: legacy:27.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: env-diff now echoes each profile's resolved namespace; per-profile routing proven live (HSCUSTOM/SADEMO).
- 2026-10-14T10:47:52Z status=resolved-by:27-0-profile-client-and-documents-diff owner=27-0-profile-client-and-documents-diff by=migration note=env-diff now echoes each profile's resolved namespace; per-profile routing proven live (HSCUSTOM/SADEMO).

### DW-185: [CR-27.0-4] A single unreadable/deleted document aborts the entire env diff (ComputeHashes quits on any HashDoc error)
- source: legacy:27.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: ComputeHashes (:174-175) quits the whole loop on a HashDoc error; fail-loud is acceptable with no correctness impact.
- 2026-10-14T10:47:52Z status=wontfix-accepted owner=27-0-profile-client-and-documents-diff by=migration note=fail-loud is acceptable with no correctness; reopen_if=a routine env_diff fails because one document vanishes mid-scan

### DW-186: [CR-27.0-5] Explicit namespace:'' bypasses the never-blank guarantee of the CR 27.0-3 fix (nullish coalescing)
- source: legacy:27.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: env-diff.ts:1108 input.namespace?.trim() || undefined already coerces blank; passing test 'CR 27.0-5' green; ledger bookkeeping gap.
- 2026-10-14T10:47:52Z status=resolved-by:unknown owner=27-0-profile-client-and-documents-diff by=migration note=env-diff.ts:1108 input.namespace?.trim() || undefined already coerces blank; passing test 'CR 27.0-5' green

### DW-187: [L27.4-hscustom-sademo-share-code-databases] ENV: on this dev instance HSCUSTOM and SADEMO SHARE code databases so documents-domain drift
- source: legacy:27.0 | severity: high | fix-risk: med | footprint: out-of-footprint
- evidence: Story 27.4 capstone seeded drift through namespace-scoped domains (mappings), option (a) of the finding; see 34-4-R9 evidence of the clean capstone re-run.
- 2026-10-14T10:47:52Z status=resolved-by:27-4-env-docs-and-capstone-smokes owner=27-0-profile-client-and-documents-diff by=migration note=Story 27.4 capstone seeded drift through namespace-scoped domains (mappings), option (a) of the finding

### DW-188: [CR-27.0-6] EnvSync.cls SwitchNamespace-failure error text is truncated (empty tail, bad namespace not named)
- source: legacy:27.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Failure path (:82-87) renders a sanitized envelope without the target namespace or root cause; guard works and mutates nothing; only the diagnostic is thin.
- 2026-10-14T10:47:52Z status=wontfix-accepted owner=27-0-profile-client-and-documents-diff by=migration note=the guard works and mutates nothing; reopen_if=a user cannot diagnose a failed namespace switch from the error text

### DW-189: [CR-27.1-2] Credential name list narrower than the real interop credential surface (isCredentialSetting matches only password|secret|key)
- source: legacy:27.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: SDS rows carrying Token/AccessToken/Passphrase/Pwd/Credential names slipped past the redaction regex; widened in rework cycle 2.
- 2026-10-14T10:47:52Z status=resolved-by:27-1-diff-domains-and-redaction owner=27-1-diff-domains-and-redaction by=migration note=SDS rows carrying Token/AccessToken/Passphrase/Pwd/Credential names slipped past the redaction regex

### DW-190: [CR-27.1-3] No per-domain error isolation: one subsystem-absent namespace fails the WHOLE env diff
- source: legacy:27.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Five domain blocks shared one try/catch; per-domain isolation added and re-smoke-confirmed live.
- 2026-10-14T10:47:52Z status=resolved-by:27-1-diff-domains-and-redaction owner=27-1-diff-domains-and-redaction by=migration note=Five domain blocks shared one try/catch; per-domain isolation added and re-smoke-confirmed live.

### DW-191: [CR-27.1-4] Unguarded response.result in fetchConfig and fetchDefaultSettings (siblings use ?? [])
- source: legacy:27.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Guarded with response.result?... ?? empty; +2 regression tests; mutation-verified.
- 2026-10-14T10:47:52Z status=resolved-by:29-3-deferred-work-burndown owner=27-1-diff-domains-and-redaction by=migration note=Guarded with response.result?... ?? empty; +2 regression tests; mutation-verified.

### DW-192: [CR-27.1-5] defaultSettings diff compares only value; a deployable/description flip reads as identical
- source: legacy:27.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Spec Task 2 defines the compared value as value - spec-faithful by design; widening is a scope decision, not a bug fix.
- 2026-10-14T10:47:52Z status=by-design owner=27-1-diff-domains-and-redaction by=migration note=Spec Task 2 defines the compared value as value - spec-faithful by design

### DW-193: [CR-27.1-7] A mapping row missing database yields MappingValue.database undefined against a non-optional string (type-lie, spurious differs)
- source: legacy:27.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: MappingEntry/MappingValue.database made optional; mappingValuesEqual normalizes missing to ''; +2 regression tests, mutation-verified.
- 2026-10-14T10:47:52Z status=resolved-by:29-3-deferred-work-burndown owner=27-1-diff-domains-and-redaction by=migration note=MappingEntry/MappingValue.database made optional; mappingValuesEqual normalizes missing to ''

### DW-194: [CR-27.1-8] Promise.all mixed-rejection non-determinism: a genuine TypeError can be masked by an IrisApiError from the other side
- source: legacy:27.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: No unhandledRejection risk; residual is a rare simultaneous dual-failure edge; Promise.allSettled refactor is a larger structural change deferred as by-design.
- 2026-10-14T10:47:52Z status=wontfix-accepted owner=27-1-diff-domains-and-redaction by=migration note=reopen_if=a genuine TypeError is observed masked by an IrisApiError in an env_diff run

### DW-195: [CR-27.1-9] Raw-args domains:[] yields a vacuous '0 drifted, 0 identical' all-clear
- source: legacy:27.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: input.domains?.length ? input.domains : DEFAULT; +1 regression test, mutation-verified.
- 2026-10-14T10:47:52Z status=resolved-by:29-3-deferred-work-burndown owner=27-1-diff-domains-and-redaction by=migration note=input.domains?.length ? input.domains : DEFAULT; +1 regression test, mutation-verified.

### DW-196: [CR-27.1-10] config onlyInTarget text render omits the 'informational - NOT a deletion signal' annotation the other four domains carry
- source: legacy:27.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Annotation added to renderConfigSection; +1 regression test, mutation-verified.
- 2026-10-14T10:47:52Z status=resolved-by:29-3-deferred-work-burndown owner=27-1-diff-domains-and-redaction by=migration note=Annotation added to renderConfigSection; +1 regression test, mutation-verified.

### DW-197: [CR-27.1-11] env-diff domains run sequentially, not concurrently (latency)
- source: legacy:27.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: By-design: sequential order makes abort ordering deterministic in tests; concurrency is a latency optimization, not a correctness fix.
- 2026-10-14T10:47:52Z status=by-design owner=27-1-diff-domains-and-redaction by=migration note=By-design: sequential order makes abort ordering deterministic in tests

### DW-198: [CR-27.1-12] Within-mappings partial failure discards the succeeded types (3-way Promise.all)
- source: legacy:27.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Rare path; Promise.allSettled + merge is a structural change with its own test surface, disproportionate for an additive burn-down.
- 2026-10-14T10:47:52Z status=wontfix-accepted owner=27-1-diff-domains-and-redaction by=migration note=reopen_if=a mappings domain is reported errored although two of three mapping types fetched fine

### DW-199: [CR-27.2-1] computePlanHash can throw on BigInt/circular input; the plan handler has no try/catch
- source: legacy:27.2 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Unreachable for plan over the JSON MCP transport; relevant if execute re-derives the hash from an in-process object.
- 2026-10-14T10:47:52Z status=routed owner=burndown by=migration note=Unreachable for plan over the JSON MCP transport; relevant if execute re-derives the hash from an in-process object.
- 2026-10-15T11:47:32Z status=wontfix-theoretical by=x0 note=computePlanHash input arrives as JSON-RPC args (env-promote.ts:1031,1479), which cannot carry BigInt or cycles; real only if execute re-derived the hash from an in-process object

### DW-200: [CR-27.2-2] source/target params advisory for plan: a mismatch vs the diff's own profile refs is silently resolved in favor of the diff
- source: legacy:27.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: executeAction refuses before any write when the diff's own source/target profile ref mismatches the caller's args; regression test added.
- 2026-10-14T10:47:52Z status=resolved-by:27-3-promote-execute owner=27-2-promote-plan by=migration note=executeAction refuses before any write when the diff's own source/target profile ref mismatches the caller's args

### DW-201: [CR-27.3-1] documents batch under-reports an applied doc as skipped after an earlier compile/put failure
- source: legacy:27.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Deliberate, documented, tested dev choice that errs conservative; a re-run is idempotent; spec-conformant by design.
- 2026-10-14T10:47:52Z status=by-design owner=27-3-promote-execute by=migration note=Deliberate, documented, tested dev choice that errs conservative; a re-run is idempotent; spec-conformant by design.

### DW-202: [CR-27.3-2] updateMapping delete+create is non-atomic (no rollback if create fails after delete)
- source: legacy:27.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Inherent IRIS-API constraint (Config.cls has no update op; mirrors iris_mapping_manage); gated by a source re-fetch so only a mapping the source also has is replaced.
- 2026-10-14T10:47:52Z status=by-design owner=27-3-promote-execute by=migration note=Inherent IRIS-API constraint (Config.cls has no update op; mirrors iris_mapping_manage)

### DW-203: [CR-27.3-3] webapps plan detail says create but the dispatched op is modify
- source: legacy:27.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Spec-faithful (feature spec line 109 states webapp modify) and deliberately tested; whether promoting a NEW webapp belongs in v1 is a lead scope call.
- 2026-10-14T10:47:52Z status=by-design owner=27-3-promote-execute by=migration note=Spec-faithful (feature spec line 109 states webapp modify) and deliberately tested

### DW-204: [CR-27.3-4] Empty configured namespace yields a misattributing per-step error in promote execute
- source: legacy:27.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Refuse-before-any-write guard on srcNs/targetNs === '' in executeAction; +3 regression tests, mutation-verified.
- 2026-10-14T10:47:52Z status=resolved-by:29-3-deferred-work-burndown owner=27-3-promote-execute by=migration note=Refuse-before-any-write guard on srcNs/targetNs === '' in executeAction; +3 regression tests, mutation-verified.

### DW-205: [CR-27.4-1] docs/migration-v1-v2.md states '100 tools' (suite is 104)
- source: legacy:27.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Both occurrences changed to 104 tools; +1 mechanical regression test in docs-prompt-sync.test.ts, mutation-verified.
- 2026-10-14T10:47:52Z status=resolved-by:29-3-deferred-work-burndown owner=27-4-env-docs-and-capstone-smokes by=migration note=Both occurrences changed to 104 tools; +1 mechanical regression test in docs-prompt-sync.test.ts, mutation-verified.

### DW-206: [CR-28.0-1] parsePlanIndexes() conflates temp-file tokens with real index names (unused-index heuristic hazard)
- source: legacy:28.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: unused-index compares fully-qualified schema.table.indexName tokens while a temp-file token is a bare label; they cannot collide; changing the shared regex would break the Rule #19 snapshot.
- 2026-10-14T10:47:52Z status=wontfix-theoretical owner=28-0-advisor-probe-matrix by=migration note=qualified vs bare index tokens never collide; real_if=unused-index starts comparing bare index-name tokens

### DW-207: [CR-28.0-2] AC 28.0.1 subquery strategy not separately captured (inferred, not reference-captured)
- source: legacy:28.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Live-captured a correlated IN-subquery plan as Fixture 9 plus a test; index map line recognized so unused-index correctly does not fire.
- 2026-10-14T10:47:52Z status=resolved-by:29-3-deferred-work-burndown owner=28-0-advisor-probe-matrix by=migration note=Live-captured a correlated IN-subquery plan as Fixture 9 plus a test

### DW-208: [CR-28.1-1] ResolveClassForTable bare Catch masks a genuine dictionary-query failure as 'table not found' (SqlAdvisor.cls)
- source: legacy:28.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Not an active defect on pinned IRIS 2026.1 (dictionary resolve live-verified); failure is a hypothetical future dictionary-column rename; a bootstrap bump is disproportionate.
- 2026-10-14T10:47:52Z status=wontfix-theoretical owner=28-1-advise-data-endpoint by=migration note=real_if=a future IRIS version changes the %Dictionary.CompiledClass columns used by ResolveClassForTable

### DW-209: [CR-28.1-2] ExtractTables returns zero tables for a bitmap/bitslice-only plan (only master/index-map markers recognized)
- source: legacy:28.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Only 'Read master map'/'Read index map' recognized; graceful (verbatim plan still returned); needs a live bitmap-plan capture to fix responsibly.
- 2026-10-14T10:47:52Z status=wontfix-accepted owner=28-1-advise-data-endpoint by=migration note=reopen_if=a bitmap-only plan advise call is reported returning empty tables for a real table

### DW-210: [CR-28.1-3] ExtractTables mis-splits/never-resolves delimited/quoted/schema-less plan tokens
- source: legacy:28.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: No live evidence IRIS 2026.1 emits these forms for normal persistent-class tables; graceful, no crash.
- 2026-10-14T10:47:52Z status=wontfix-theoretical owner=28-1-advise-data-endpoint by=migration note=real_if=IRIS emits delimited, quoted or schema-less map tokens for persistent-class tables

### DW-211: [CR-28.1-4] Whitespace-only namespace drives a switch failure instead of defaulting to current (AdviseData)
- source: legacy:28.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: AdviseData tNamespace is not ZStrip-ped; clean error (no crash) and matches sibling EnvSync.cls behavior.
- 2026-10-14T10:47:52Z status=wontfix-accepted owner=28-1-advise-data-endpoint by=migration note=reopen_if=a client sends a whitespace-only namespace and expects the current namespace

### DW-212: [CR-28.2-1] Multi-table JOIN: plan-global predicate attribution + duplicate self-join findings in the advisor
- source: legacy:28.2 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Not a defect for the single-table queries targeted today (all 9 fixtures single-table); real fix needs a live 2-table plan capture and a predicate-to-scan rework.
- 2026-10-14T10:47:52Z status=wontfix-accepted owner=28-2-heuristic-engine by=migration note=reopen_if=advise on a multi-table join plan misattributes full-scan or missing-index findings

### DW-213: [CR-28.2-2] missing-index confidence is plan-order-dependent for a column carrying both = and a range op
- source: legacy:28.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: missingPredicates.every(p => p.op === '=') makes confidence deterministic; +2 order-swapped regression tests.
- 2026-10-14T10:47:52Z status=resolved-by:29-3-deferred-work-burndown owner=28-2-heuristic-engine by=migration note=missingPredicates.every(p => p.op === '=') makes confidence deterministic; +2 order-swapped regression tests.

### DW-214: [CR-28.2-3] isSystemSchema INFORMATION_SCHEMA branch untested at the missing-index suppression point
- source: legacy:28.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Closed via the live-captured INFORMATION_SCHEMA fixture asserting missing-index/unused-index do not fire.
- 2026-10-14T10:47:52Z status=resolved-by:29-3-deferred-work-burndown owner=28-2-heuristic-engine by=migration note=Closed via the live-captured INFORMATION_SCHEMA fixture asserting missing-index/unused-index do not fire.

### DW-215: [CR-28.2-4] FULL_SCAN_RE under-detects master-map scans that loop on a composite/non-ID idkey (false negative)
- source: legacy:28.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Live-captured the false-negative plan; widened FULL_SCAN_RE looping clause to tolerate composite key columns; new fixture.
- 2026-10-14T10:47:52Z status=resolved-by:29-3-deferred-work-burndown owner=28-2-heuristic-engine by=migration note=Live-captured the false-negative plan; widened FULL_SCAN_RE looping clause to tolerate composite key columns

### DW-216: [CR-28.3-1] query-mode 'malformed SQL isError' test scenario and Dev-Notes claim contradict the live-captured endpoint behavior
- source: legacy:28.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Test renamed to describe the transport-level IrisApiError path; query fixture changed; the story's Dev Agent Record claim corrected.
- 2026-10-14T10:47:52Z status=resolved-by:29-3-deferred-work-burndown owner=28-3-advise-tool-docs-smokes by=migration note=Test renamed to describe the transport-level IrisApiError path; query fixture changed

### DW-217: [CR-28.3-2] Workload total-outage (every per-statement call an IrisApiError) renders a benign 'no findings'
- source: legacy:28.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: errorCount tracked; rows>0 && analyzed==0 && errorCount>0 returns isError naming the outage; partial failures and all-blank sets unaffected (tested).
- 2026-10-14T10:47:52Z status=resolved-by:29-3-deferred-work-burndown owner=28-3-advise-tool-docs-smokes by=migration note=errorCount tracked; rows>0 && analyzed==0 && errorCount>0 returns isError naming the outage

### DW-218: [CR-29.1-1] deriveAuditAction reads pre-Zod rawArgs.action so a future defaulted-action enum would log action:null while governance keys
- source: legacy:29.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Blanket .default() ban rejected (deliberately supported shape); added actionFieldHasDefault helper and a cross-package pin in iris-mcp-all; mutation-verified.
- 2026-10-14T10:47:52Z status=resolved-by:29-3-deferred-work-burndown owner=29-1-audit-outcome-fidelity by=migration note=Blanket .default() ban rejected (deliberately supported shape); added actionFieldHasDefault helper

### DW-219: [30-0-1] addTools() dynamic-add bypasses named-preset roster curation (runtime-added tool defaults to visible under core/developer)
- source: legacy:30.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: addTools has ZERO production callers (grep 2026-07-26); default-visible fallback is the spec 2.2 documented cascade; assertPresetCoverage forbids the real risk; decision recorded in addTools doc comment.
- 2026-10-14T10:47:52Z status=by-design owner=30-0-visibility-engine by=migration note=addTools has ZERO production callers (grep 2026-07-26); default-visible fallback is the spec 2.2 documented cascade

### DW-220: [30-0-2] A named preset against a package with UNWIRED rosters is a silent no-op (log reports hidden=0, no warning)
- source: legacy:30.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Finding was scoped to the 30.0-30.1 window; all 5 server packages now ship src/tools/presets.ts and wire toolPresets (verified mechanically); condition unreachable for shipped packages.
- 2026-10-14T10:47:53Z status=wontfix-theoretical owner=30-0-visibility-engine by=migration note=all 5 packages now wire preset rosters; real_if=a server package ships without wired preset rosters

### DW-221: [30-0-3] AC 30.0.4 back-compat capstone snapshot is transcribed from spec 2.5, not source-derived from the leaf tools arrays
- source: legacy:30.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Snapshot single-sourced into pre-feature-tool-snapshot.ts; new cross-package drift gate tool-visibility-snapshot-drift.test.ts deep-equals each package's live built-dist tools; mutation-verified.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=30-0-visibility-engine by=migration note=Snapshot single-sourced into pre-feature-tool-snapshot.ts; new cross-package drift gate

### DW-222: [30-0-4] Spec 2.2 'config hiding EVERY package tool => startup warning' not implemented in resolveVisibleTools
- source: legacy:30.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Warning added at server-base construction; 4 tests in tool-visibility.test.ts; red-green cycle.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=30-0-visibility-engine by=migration note=Warning added at server-base construction; 4 tests in tool-visibility.test.ts; red-green cycle.

### DW-223: [30-2-1] 'No hidden name leaks' tests use substring not.toContain(hiddenName) and could false-FAIL if a hidden name is a substring
- source: legacy:30.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: New exact-match expectToolNameAbsent walker replaces 4 substring assertions; mutation-verified.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=30-2-surfacing-and-measurement by=migration note=New exact-match expectToolNameAbsent walker replaces 4 substring assertions; mutation-verified.

### DW-224: [CR-30.3-MED-2] Blind Hunter claim that the admin core prompt-pack note omits iris_role_list
- source: legacy:30.3 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Verified against source: iris_role_list is in admin core include (presets.ts:32); the note is accurate.
- 2026-10-14T10:47:53Z status=dropped owner=30-3-visibility-docs-and-smokes by=migration note=invalid: false positive, verified against source

### DW-225: [CR-30.3-LOW-5] #2.5 appears in a link's display text while the href targets the spec file
- source: legacy:30.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Not a broken link; standard section-reference style.
- 2026-10-14T10:47:53Z status=by-design owner=30-3-visibility-docs-and-smokes by=migration note=Not a broken link; standard section-reference style.

### DW-226: [L30.retro-ai1-rebuild-reload-mcp-servers] Epic 30 retro action #1: rebuild + reload running MCP servers so tool visibility
- source: legacy:30.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Running iris-dev-mcp iris_server_profiles returns toolVisibility {preset:full, visibleTools:29, hiddenTools:0} and lists iris_sql_analyze:advise - the reload has happened.
- 2026-10-14T10:47:53Z status=dropped owner=30-0-visibility-engine by=migration note=operational: verified live, not pipeline work

### DW-227: [L30.retro-ai2-review-spawn-read-layer-output-files] Epic 30 retro action #2: pre-instruct the code-review spawn to read its layers'
- source: legacy:30.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Folded into every Epic 31 /bmad-code-review spawn prompt as an explicit directive; process change only, no code or story.
- 2026-10-14T10:47:53Z status=resolved-by:unknown owner=30-0-visibility-engine by=migration note=Folded into every Epic 31 /bmad-code-review spawn prompt as an explicit directive

### DW-228: [L30.retro-ai3-consider-deferred-v1-items-at-next-seeding] Epic 30 retro action #3: consider deferred v1 out-of-scope items
- source: legacy:30.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Epics 31-33 were seeded on a different axis; none of the candidates was selected; they stay recorded in the Epic 30 retro section 6.
- 2026-10-14T10:47:53Z status=wontfix-accepted owner=30-0-visibility-engine by=migration note=reopen_if=a future epic seeding selects per-action visibility, runtime toggling

### DW-229: [31-0-1] Unresolved (password-less) higher-precedence entry shadows a resolvable same-named entry in a lower-precedence file
- source: legacy:31.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: 31.1 chose the rescue option (a later lower-precedence entry may claim a claimed-but-unresolved slot only if it resolves); two two-file fixture tests added; review corrected a whole-definition replacement.
- 2026-10-14T10:47:53Z status=resolved-by:31-1-credential-chain owner=31-0-settings-discovery by=migration note=31.1 chose the rescue option

### DW-230: [31-0-2] smBase clears only password; username inherited from local default config (mismatched pair can lock out the remote account)
- source: legacy:31.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: 31.1 chose treat-as-unresolved; review found the chain re-paired the local username with a remote password, so the entry is now not imported at all.
- 2026-10-14T10:47:53Z status=resolved-by:31-1-credential-chain owner=31-0-settings-discovery by=migration note=31.1 chose treat-as-unresolved; review found the chain re-paired the local username with a remote password

### DW-231: [31-0-3] In auto mode the workspace candidate defaults to process CWD (chosen by the MCP client)
- source: legacy:31.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: New sourceFile on IrisProfile set where the winning definition is chosen, surfaced via the roster allow-list; pinned by a discriminating assertion. The CWD-opt-in half moved to 31-3-9.
- 2026-10-14T10:47:53Z status=resolved-by:31-3-registry-integration owner=31-0-settings-discovery by=migration note=New sourceFile on IrisProfile set where the winning definition is chosen, surfaced via the roster allow-list

### DW-232: [31-0-4] pathPrefix applied as post-merge baseUrl suffix only, so baseUrl === deriveBaseUrl(host,port,https) no longer holds
- source: legacy:31.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: pathPrefix is a structured optional field and baseUrl is derived in one place; deriveBaseUrl byte-unchanged so env profiles unaffected (Rule #19).
- 2026-10-14T10:47:53Z status=resolved-by:31-3-registry-integration owner=31-0-settings-discovery by=migration note=pathPrefix is a structured optional field and baseUrl is derived in one place

### DW-233: [31-0-5] normalizePathPrefix does not reject a prefix containing ?, # or embedded // (e.g. ?debug=1 swallows the path)
- source: legacy:31.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: isInvalidPathPrefix in server-manager-source.ts warns naming file+server+value and IGNORES the prefix; 5 new normalization rows; red-green.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=31-0-settings-discovery by=migration note=isInvalidPathPrefix in server-manager-source.ts warns naming file+server+value and IGNORES the prefix

### DW-234: [31-1-1] IRIS_SERVER_MANAGER=required silently succeeds with ZERO imported servers when every definition is structurally invalid
- source: legacy:31.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Third required check (results.length === 0) positioned after the two existing checks; verified it fires on the reproduced defect (sole port:not-a-port definition).
- 2026-10-14T10:47:53Z status=resolved-by:31-3-registry-integration owner=31-1-credential-chain by=migration note=Third required check (results.length === 0) positioned after the two existing checks

### DW-235: [31-1-2] The 31-0-1 rescue may change the connection TARGET: a lower-precedence entry with a deprecated inline password replaces
- source: legacy:31.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: First-file-wins: rescue REMOVED; a password-bearing skipped lower-precedence definition warns naming both hosts; 2 rescue tests rewritten.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=31-1-credential-chain by=migration note=First-file-wins: rescue REMOVED; a password-bearing skipped lower-precedence definition warns naming both hosts

### DW-236: [31-1-3] No aggregate startup budget for the credential helper: spawnSync blocks the event loop up to 10s per password-less profile
- source: legacy:31.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Per-link 10s timeout is AC-mandated, helper link only runs for opted-in operators, IRIS_SM_SERVERS narrows, credentials test validates a helper; cost documented in shared README.
- 2026-10-14T10:47:53Z status=wontfix-accepted owner=31-1-credential-chain by=migration note=reopen_if=an operator reports a startup stall caused by an unreachable credential helper

### DW-237: [31-1-4] AC 31.1.1 says helper receives server name as argv[1]; implementation appends it as the FINAL argv entry
- source: legacy:31.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: AC 31.1.1 amended in place in epics.md with a dated parenthetical: name appended as FINAL argv entry (argv[1] for a single-token command). Docs-only.
- 2026-10-14T10:47:53Z status=resolved-by:31-3-registry-integration owner=31-1-credential-chain by=migration note=AC 31.1.1 amended in place in epics.md with a dated parenthetical: name appended as FINAL argv entry

### DW-238: [31-1-5] Debug line 'N profile(s) have no password yet' over-counts entries later discarded by the registry shadow filter
- source: legacy:31.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Summary moved to loadProfileRegistry post collision-filter; source-module line deleted; profiles.test.ts pins shadowed names are not counted.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=31-1-credential-chain by=migration note=Summary moved to loadProfileRegistry post collision-filter; source-module line deleted

### DW-239: [31-2-1] credentials test --connect validates the registry's password, not the credential the chain just resolved
- source: legacy:31.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: connect.credentialSource names the probed registry profile's provenance; fixture where chain and registry disagree; mutation cycle.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=31-2-credentials-cli by=migration note=connect.credentialSource names the probed registry profile's provenance; fixture where chain and registry disagree

### DW-240: [31-2-2] redactSecret matches only the plaintext substring, not the base64 Authorization: Basic form
- source: legacy:31.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: IrisConnectionError/IrisApiError carry no request headers today so no error shape can embed base64(user:pass); add encoded variants when http-client error shape changes.
- 2026-10-14T10:47:53Z status=wontfix-theoretical owner=31-2-credentials-cli by=migration note=errors carry no request headers today; real_if=http-client.ts errors start carrying request headers

### DW-241: [31-2-3] test --connect reports attempted:false/ok:false indistinguishably for 'probe failed' vs 'probe never ran'
- source: legacy:31.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: ok is boolean|null (null when the probe never ran); attempted reflects the real stage; 3 payload assertions updated; 9 CLI tests red against pre-fix.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=31-2-credentials-cli by=migration note=ok is boolean|null (null when the probe never ran); attempted reflects the real stage; 3 payload assertions updated

### DW-242: [31-2-4] credentials set prints the same message whether it created or silently replaced an existing password
- source: legacy:31.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: KeyringPort.exists(account) boolean-only plus 'Replaced the existing password for' message; fresh-vs-replace fixture.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=31-2-credentials-cli by=migration note=KeyringPort.exists(account) boolean-only plus 'Replaced the existing password for' message; fresh-vs-replace fixture.

### DW-243: [31-2-5] readStdinPassword accumulates the whole stream with no size cap (misdirected pipe is an unbounded allocation)
- source: legacy:31.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: 64 KiB cap; over-cap fails exit 2 naming the cap; keyring never written; 70 KiB rejected, 64 KiB accepted fixtures.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=31-2-credentials-cli by=migration note=64 KiB cap; over-cap fails exit 2 naming the cap; keyring never written; 70 KiB rejected, 64 KiB accepted fixtures.

### DW-244: [31-2-6] --stdin decodes bytes as UTF-8 unconditionally; a UTF-16LE file is stored NUL-interleaved
- source: legacy:31.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Decoded input containing U+0000 is REJECTED (exit 2 naming UTF-16); UTF-16LE fixtures with and without BOM; mutation cycle.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=31-2-credentials-cli by=migration note=Decoded input containing U+0000 is REJECTED (exit 2 naming UTF-16); UTF-16LE fixtures with and without BOM

### DW-245: [31-3-1] IRIS_SERVER_MANAGER=required starts with ZERO Server-Manager profiles when every definition is discarded by a name collision
- source: legacy:31.3 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: loadProfileRegistry throws under required when every SM definition was collision-discarded; AC 31.0.3 amended in epics.md; fixtures for reserved-default collision and partial survival.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=31-3-registry-integration by=migration note=loadProfileRegistry throws under required when every SM definition was collision-discarded

### DW-246: [31-3-2] Structurally-unusable intersystems.servers entries are dropped silently in parseIntersystemsServers before definitionsFound++
- source: legacy:31.3 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: parseIntersystemsServers gains {fileLabel, dropped}: one warn per dropped entry, drops counted so required check 3 fires; fixtures per drop reason.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=31-3-registry-integration by=migration note=parseIntersystemsServers gains {fileLabel, dropped}: one warn per dropped entry

### DW-247: [31-3-3] A name marked terminally 'invalid' on first sighting is never reconsidered; a valid lower-precedence definition is never examined
- source: legacy:31.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Terminal-invalid kept as deliberate design; required check-3 message now says a rejected name is NOT reconsidered in lower-precedence files; fixture pins it.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=31-3-registry-integration by=migration note=Terminal-invalid kept as deliberate design; required check-3 message now says a rejected name is NOT reconsidered

### DW-248: [31-3-4] sourceFile is a real local path returned to the MCP client, disclosing the OS account name / workspace directory
- source: legacy:31.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Keep the full path (a basename is useless - every candidate is settings.json); non-credential, documented, never reaches the audit log; add a degrading opt-out only if a user asks.
- 2026-10-14T10:47:53Z status=wontfix-accepted owner=31-3-registry-integration by=migration note=full path kept (a basename would be useless); reopen_if=a user asks for an opt-out that degrades the sourceFile path

### DW-249: [31-3-5] sourceFile is relative when the operator supplies a relative IRIS_SM_SETTINGS_PATHS entry or IRIS_SM_WORKSPACE (no path.resolve)
- source: legacy:31.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: discoverSettingsFiles resolves every candidate to absolute; 3 new tests; exact-list pins unaffected.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=31-3-registry-integration by=migration note=discoverSettingsFiles resolves every candidate to absolute; 3 new tests; exact-list pins unaffected.

### DW-250: [31-3-6] IRIS_SM_SERVERS set to a value that trims to empty means import ALL (indistinguishable from unset)
- source: legacy:31.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Set-but-empty == unset, matching the suite-wide empty-string convention (IRIS_PROFILES='' also absent); documented in shared README env table.
- 2026-10-14T10:47:53Z status=by-design owner=31-3-registry-integration by=migration note=Set-but-empty == unset, matching the suite-wide empty-string convention (IRIS_PROFILES='' also absent)

### DW-251: [31-3-7] webServer.host containing URL userinfo (admin:hunter2@host) is accepted and lands verbatim in baseUrl
- source: legacy:31.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: mergeProfile rejects @, / and whitespace in host without echoing the value; 5 hostile IRIS_PROFILES hosts + userinfo SM fixture; Rule #19 gate re-proven.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=31-3-registry-integration by=migration note=mergeProfile rejects @, / and whitespace in host without echoing the value

### DW-252: [31-3-8] Epic 31 capstone is a one-time human-run artifact: smoke script deleted, no raw log retained
- source: legacy:31.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: New keychain-free process-level gate server-manager-process-gate.test.ts spawns the BUILT iris-dev-mcp with a real settings fixture; ran live against IRIS; mutation-verified.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=31-3-registry-integration by=migration note=New keychain-free process-level gate server-manager-process-gate.test.ts spawns the BUILT iris-dev-mcp with a real

### DW-253: [31-3-9] packages/shared/README.md has zero mentions of IRIS_SERVER_MANAGER, IRIS_CREDENTIAL_HELPER or the credentials CLI
- source: legacy:31.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: New shared README section with all 5 env vars and defaults; CWD-opt-in recorded as architecture decision J1 in architecture.md.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=31-3-registry-integration by=migration note=New shared README section with all 5 env vars and defaults; CWD-opt-in recorded as architecture decision J1

### DW-254: [31-4-1] Concurrent resolveEnvForLabel calls are not coalesced: cold start can stack multiple modal credential prompts for the same server
- source: legacy:31.4 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: In-flight promise cache keyed by server name evicted on settle; 5 parallel resolves call getSession once; stacking case not exercised in the GUI smoke so the fix stands on the unit test.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=31-4-broker-extension by=migration note=In-flight promise cache keyed by server name evicted on settle; 5 parallel resolves call getSession once

### DW-255: [31-4-2] Launcher extension has no refresh mechanism
- source: legacy:31.4 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Keep reload semantics: AC 31.5.6 deliberately specifies them; limitation documented in extension README/CHANGELOG; a future refresh story would amend the AC first.
- 2026-10-14T10:47:53Z status=by-design owner=31-4-broker-extension by=migration note=Keep reload semantics: AC 31.5.6 deliberately specifies them; limitation documented in extension README/CHANGELOG

### DW-256: [31-4-3] Launcher synthesizes and passes through an EMPTY username when the spec has none
- source: legacy:31.4 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Decision (a) refuse-with-message: status no-username on both branches with a warning naming the server and the Server Manager username field; per-branch tests; mutation-verified.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=31-4-broker-extension by=migration note=Decision (a) refuse-with-message: status no-username on both branches with a warning naming the server and the Server

### DW-257: [31-4-4] Under combineProfiles a Server Manager server named 'default' is emitted as an IRIS_PROFILES key that overrides the reserved
- source: legacy:31.4 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: resolveEnvForLabel warns ONCE naming the reserved shadowing and the rename remedy; deliberately not auto-renamed; tests incl. no warning in single-profile mode.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=31-4-broker-extension by=migration note=resolveEnvForLabel warns ONCE naming the reserved shadowing and the rename remedy; deliberately not auto-renamed

### DW-258: [31-4-5] Authentication scope array [serverName, spec.username ?? ''] may miss a session cached under the real username (re-prompting)
- source: legacy:31.4 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Scope semantics are provider-specific and not determinable from @types/vscode; GUI smoke exercised only specs WITH usernames; matches the mandated reference implementation verbatim.
- 2026-10-14T10:47:53Z status=wontfix-accepted owner=31-4-broker-extension by=migration note=reopen_if=a no-username Server Manager server re-prompts for credentials after an MCP server restart

### DW-259: [31-4-6] CancellationToken is ignored in both provider methods; extension keeps prompting servers 3..N after cancel
- source: legacy:31.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Token threaded into resolveEnvForLabel and checked at each multi-server loop top returning undefined silently; cancelled token => 0 getSession calls; mutation-verified.
- 2026-10-14T10:47:53Z status=resolved-by:32-3-deferred-work-burn-down owner=31-4-broker-extension by=migration note=Token threaded into resolveEnvForLabel and checked at each multi-server loop top returning undefined silently

### DW-260: [31-4-7] Launcher definition sets no cwd and spawns npx -y @iris-mcp/<pkg> unpinned (local node_modules can shadow; latest always resolved)
- source: legacy:31.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Both halves are publish-coupled product decisions assigned to the end-of-Epic-32 merge gate with the @iris-mcp/* publish decision; minimum remediation named (neutral cwd + packageVersion setting).
- 2026-10-14T10:47:53Z status=wontfix-accepted owner=31-4-broker-extension by=migration note=reopen_if=the @iris-mcp/* publish decision is taken and the launcher spawns published packages
- 2026-10-15T02:51:51Z status=routed owner=42-1-pre-publish-package-fixes by=correct-course note=reopened - reopen_if fired: publish decided; D3 (decision-record-2026-10-14) major pin @1; neutral-cwd half probed in 42.1
- 2026-10-21T14:28:59Z status=resolved-by:42-1-pre-publish-package-fixes by=adjudication note=every_npx_spec_pinned_@1_from_IRIS_MCP_MAJOR(synthesize.ts:37;extension_mirror_definitions.ts:15_pinned_equal);npx-pin.test.ts_scans_tracked_text;cwd_verdict:extension_definitions_home_cwd,synthesized_entries_mitigated_by_@1(spec_Design_Notes)

### DW-261: [31-4-8] extension.exports cached without shape validation: a truthy-but-wrong Server Manager API is cached permanently
- source: legacy:31.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: getServerManagerApi duck-types the three methods before caching; mismatch => no cache plus a version-mismatch message; structural pin in packaging.test.ts; mutation-verified.
- 2026-10-14T10:47:54Z status=resolved-by:32-3-deferred-work-burn-down owner=31-4-broker-extension by=migration note=getServerManagerApi duck-types the three methods before caching; mismatch => no cache plus a version-mismatch

### DW-262: [31-4-9] AC 31.4.4 Copilot consumer hop (final hop inside Copilot's own UI) unverified; rest of the GUI smoke confirmed
- source: legacy:31.4 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Project Lead ran the six-step GUI smoke in real VS Code 1.128.0 (all six confirmed, commit b7a27a1); the Copilot-consumer hop remains a documented residual deferred to an external Copilot user.
- 2026-10-14T10:47:54Z status=wontfix-accepted owner=31-4-broker-extension by=migration note=six-step GUI smoke passed; reopen_if=a Copilot Chat user reports the iris-dev-mcp tool set is not listed

### DW-263: [31-5-1] no real-runtime (Extension-Host) test evidence for the launcher's user-facing UI surface (src/extension.ts imported by zero tests)
- source: legacy:31.5 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Compensating controls in place: the Project Lead's 6/6 GUI smoke in real VS Code and Story 31.6's localSpawnIntegration.test.ts (real child, real handshake, live IRIS); a dedicated Extension-Host story needs a new dev dependency.
- 2026-10-14T10:47:54Z status=wontfix-accepted owner=31-5-launcher-selection-ui by=migration note=reopen_if=an extension UI regression ships that the manual smoke and localSpawnIntegration miss

### DW-264: [31-5-2] Status bar count is the raw settings.servers.length, which can diverge from the number of MCP definitions actually registered
- source: legacy:31.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Decision: report the EFFECTIVE count via registeredServerCount(), fall back to raw when planning fails; divergence note 'N of M selected servers currently registered'; tests per branch.
- 2026-10-14T10:47:54Z status=resolved-by:32-3-deferred-work-burn-down owner=31-5-launcher-selection-ui by=migration note=Decision: report the EFFECTIVE count via registeredServerCount(), fall back to raw when planning fails

### DW-265: [31-5-3] Unchecking every item in the server picker writes [], which means 'expose ALL servers' (inverse of the gesture)
- source: legacy:31.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Decision: confirm-before-empty modal (confirmExposeAll) when unchecking everything from a non-empty selection; [] keeps meaning expose-all; tests per branch.
- 2026-10-14T10:47:54Z status=resolved-by:32-3-deferred-work-burn-down owner=31-5-launcher-selection-ui by=migration note=Decision: confirm-before-empty modal (confirmExposeAll) when unchecking everything from a non-empty selection

### DW-266: [31-5-4] onDidChangeMcpServerDefinitions is never supplied or fired, so a saved selection has no effect until reload
- source: legacy:31.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Same decision as 31-4-2: AC 31.5.6 deliberately specifies reload semantics; keeping them; documented.
- 2026-10-14T10:47:54Z status=by-design owner=31-5-launcher-selection-ui by=migration note=Same decision as 31-4-2: AC 31.5.6 deliberately specifies reload semantics; keeping them; documented.

### DW-267: [31-5-5] $(...) in Server Manager metadata renders as a theme icon in QuickPick rows
- source: legacy:31.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: VS Code source probe: iconLabels.ts honors a preceding backslash escape; escapeThemeIcons applied to label/description/detail while the raw name is written back; round-trip test.
- 2026-10-14T10:47:54Z status=resolved-by:32-3-deferred-work-burn-down owner=31-5-launcher-selection-ui by=migration note=VS Code source probe: iconLabels.ts honors a preceding backslash escape

### DW-268: [31-5-6] Both launcher source-file rosters (containment.test.ts, packaging.test.ts) are non-recursive readdirSync
- source: legacy:31.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: containment.test.ts and packaging.test.ts enumerate readdirSync recursive excluding __tests__; nested-file test; mutation-verified.
- 2026-10-14T10:47:54Z status=resolved-by:32-3-deferred-work-burn-down owner=31-5-launcher-selection-ui by=migration note=containment.test.ts and packaging.test.ts enumerate readdirSync recursive excluding __tests__; nested-file test

### DW-269: [31-6-1] The two new launcher warnings (stale 'all', developmentRepoPath) re-fire on every providePlannedDefinitions() call
- source: legacy:31.6 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: One warnedOnce dedupe set keyed by message text covers all three warnings plus the 31-4-4 warning; repeated-provide tests; mutation-verified.
- 2026-10-14T10:47:54Z status=resolved-by:32-3-deferred-work-burn-down owner=31-6-local-package-path by=migration note=One warnedOnce dedupe set keyed by message text covers all three warnings plus the 31-4-4 warning

### DW-270: [31-6-2] Synchronous fs validation (existsSync/statSync) blocks the VS Code extension host on a network/UNC path
- source: legacy:31.6 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: isExistingDirectory/isExistingFile converted to fs/promises.stat with Promise.all fan-out; concurrency test proves both probes in flight at once.
- 2026-10-14T10:47:54Z status=resolved-by:32-3-deferred-work-burn-down owner=31-6-local-package-path by=migration note=isExistingDirectory/isExistingFile converted to fs/promises.stat with Promise.all fan-out

### DW-271: [31-6-3] command 'node' is resolved from the extension host's PATH and never validated (opaque ENOENT at spawn)
- source: legacy:31.6 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: AC 31.6.1 amended; local plans spawn process.execPath + ELECTRON_RUN_AS_NODE=1; live proof in localSpawnIntegration.test.ts with a real MCP handshake.
- 2026-10-14T10:47:54Z status=resolved-by:32-3-deferred-work-burn-down owner=31-6-local-package-path by=migration note=AC 31.6.1 amended; local plans spawn process.execPath + ELECTRON_RUN_AS_NODE=1

### DW-272: [31-6-4] Status bar tooltip claims development mode is spawning local builds even when it registered nothing (typo'd path)
- source: legacy:31.6 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Dev-mode line worded from the registered count: 0 => 'NO servers were registered from it'; >0 => 'spawning from local build'; tests per branch.
- 2026-10-14T10:47:54Z status=resolved-by:32-3-deferred-work-burn-down owner=31-6-local-package-path by=migration note=Dev-mode line worded from the registered count: 0 => 'NO servers were registered from it'

### DW-273: [31-6-5] Live IRIS credentials (_SYSTEM/SYS) hardcoded in committed localSpawnIntegration.test.ts
- source: legacy:31.6 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Credentials read from IRIS_TEST_* env with documented dev defaults as fallback; repo-wide decision: __tests__ stays OUT of the containment grep roster.
- 2026-10-14T10:47:54Z status=resolved-by:32-3-deferred-work-burn-down owner=31-6-local-package-path by=migration note=Credentials read from IRIS_TEST_* env with documented dev defaults as fallback

### DW-274: [31-6-6] The launcher extension's unit tests now hard-require the monorepo packages/ tree on disk
- source: legacy:31.6 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Decision: keep the disk oracle (Rule #51); guarded readdir yields a named diagnostic; README claim narrowed to build-time/runtime with the test-tier exception named.
- 2026-10-14T10:47:54Z status=resolved-by:32-3-deferred-work-burn-down owner=31-6-local-package-path by=migration note=Decision: keep the disk oracle (Rule #51); guarded readdir yields a named diagnostic

### DW-275: [31-7-1] Every MCP server start logs a double 'CSRF preflight completed but no X-CSRF-Token header was returned' warning
- source: legacy:31.7 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Live probe: HEAD /api/atelier/ on IRIS 2026.1 returns no X-CSRF-Token (Atelier has no CSRF-token contract); WARN was noise, downgraded to logger.debug naming the condition; test updated.
- 2026-10-14T10:47:54Z status=resolved-by:32-3-deferred-work-burn-down owner=burndown by=migration note=Live probe: HEAD /api/atelier/ on IRIS 2026.1 returns no X-CSRF-Token (Atelier has no CSRF-token contract)

### DW-276: [32-0-1] iris_env_promote Gate 4 calls loadGovernanceFile() on EVERY execute while D5/resource/server_profiles use the startup snapshot
- source: legacy:32.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Design option (a): startup governance snapshot threaded through ToolContext (not the memoized accessor) - hermetic, no module-level mutable cache.
- 2026-10-14T10:47:54Z status=resolved-by:32-1-governance-cli owner=32-0-governance-file-loader by=migration note=Design option (a): startup governance snapshot threaded through ToolContext (not the memoized accessor) - hermetic

### DW-277: [32-3-R1] Parser-dropped names claim seenNames but never nameStates, so a lower-precedence valid definition is reconsidered
- source: legacy:32.3 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Decision (a): parser drops are TERMINAL like mergeProfile-invalid; nameStates.set(drop.name,'invalid') on first sighting; check-3 message states both halves.
- 2026-10-14T10:47:54Z status=resolved-by:32-4-late-findings-cleanup owner=32-3-deferred-work-burn-down by=migration note=Decision (a): parser drops are TERMINAL like mergeProfile-invalid

### DW-278: [32-3-R2] toAbsolute mangles posix-absolute candidates under win32 simulation (posix.isAbsolute never consulted)
- source: legacy:32.3 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Probe: path.win32.isAbsolute('/tmp/x') is true so the mangling mechanism does not reproduce; explicit path.posix.isAbsolute disjunct shipped as defense-in-depth.
- 2026-10-14T10:47:54Z status=resolved-by:32-4-late-findings-cleanup owner=32-3-deferred-work-burn-down by=migration note=Probe: path.win32.isAbsolute('/tmp/x') is true so the mangling mechanism does not reproduce

### DW-279: [32-3-R3] shape-mismatch warning (apiShapeWarningSink) has no dedupe and misattributes a version mismatch
- source: legacy:32.3 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Once-per-session dedupe (apiShapeWarned) plus lastApiFailure attribution; on shape-mismatch the generic 'should be installed' warning is suppressed.
- 2026-10-14T10:47:54Z status=resolved-by:32-4-late-findings-cleanup owner=32-3-deferred-work-burn-down by=migration note=Once-per-session dedupe (apiShapeWarned) plus lastApiFailure attribution

### DW-280: [32-3-R4] Activation eagerly activates the third-party Server Manager extension at every window load (refreshStatusBar replan)
- source: legacy:32.3 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Eager activation PREDATES 32.3 (extensionDependencies + onStartupFinished make VS Code activate it anyway); 32.3 only added the activation-time plan that 31-5-2's effective-count status bar needs.
- 2026-10-14T10:47:54Z status=wontfix-accepted owner=32-3-deferred-work-burn-down by=migration note=reopen_if=window-load activation cost of the launcher plan is reported as a problem

### DW-281: [32-3-R5] Zero-state status bar (servers: [] = expose-ALL) shows 'none / no servers selected yet' while N definitions are live
- source: legacy:32.3 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: [] state reports the EFFECTIVE registered count when known and non-zero; none only for count-zero/unknown; fresh-install signal kept in the tooltip; 3 unit tests.
- 2026-10-14T10:47:54Z status=resolved-by:32-4-late-findings-cleanup owner=32-3-deferred-work-burn-down by=migration note=[] state reports the EFFECTIVE registered count when known and non-zero; none only for count-zero/unknown

### DW-282: [32-3-R6] host hardening covers only override.host; guard omits backslash and colon (IRIS_HOST userinfo/host:port reaches baseUrl)
- source: legacy:32.3 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Bare-hostname guard runs on the FINAL host in mergeProfile (override or inherited), extended to backslash and colon; loadConfig fails fast on a hostile IRIS_HOST naming the var.
- 2026-10-14T10:47:54Z status=resolved-by:32-4-late-findings-cleanup owner=32-3-deferred-work-burn-down by=migration note=Bare-hostname guard runs on the FINAL host in mergeProfile (override or inherited), extended to backslash and colon

### DW-283: [32-3-R7] warnOnce full-text keying: static-text warnings never re-fire after fix-then-rebreak
- source: legacy:32.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: warnOnRisingEdge(conditionKey, condition, messageThunk) applied to the four static-text sites; message-variable sites stay on warnOnce.
- 2026-10-14T10:47:54Z status=resolved-by:32-4-late-findings-cleanup owner=32-3-deferred-work-burn-down by=migration note=warnOnRisingEdge(conditionKey, condition, messageThunk) applied to the four static-text sites

### DW-284: [32-3-R8] refreshStatusBar has no debounce/monotonic id: overlapping async refreshes can render stale text
- source: legacy:32.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Monotonic refreshSeq guard abandons the render of an older refresh; activationFlow race test with two gated activations; mutation-verified.
- 2026-10-14T10:47:54Z status=resolved-by:32-4-late-findings-cleanup owner=32-3-deferred-work-burn-down by=migration note=Monotonic refreshSeq guard abandons the render of an older refresh

### DW-285: [32-3-R9] Process-gate child env hygiene: no PATH/SystemRoot; IRIS_ scrub is uppercase-only on case-insensitive Windows env
- source: legacy:32.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: All three gate files scrub IRIS_* case-insensitively; the two fresh-built envs inherit the ambient env minus IRIS_*; iris-mcp-all 16 files/105 tests green.
- 2026-10-14T10:47:54Z status=resolved-by:32-4-late-findings-cleanup owner=32-3-deferred-work-burn-down by=migration note=All three gate files scrub IRIS_* case-insensitively; the two fresh-built envs inherit the ambient env minus IRIS_*

### DW-286: [32-3-R10] expectToolNameAbsent misses tool:action composite leaks in string VALUES
- source: legacy:32.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: String branch applies the same name: composite-prefix check as the object-key branch; self-test pins an array-value leak; mutation-verified.
- 2026-10-14T10:47:54Z status=resolved-by:32-4-late-findings-cleanup owner=32-3-deferred-work-burn-down by=migration note=String branch applies the same name: composite-prefix check as the object-key branch

### DW-287: [32-3-R11] Dead empty afterEach hook referencing a nonexistent afterAll in server-manager-process-gate.test.ts
- source: legacy:32.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Deleted; import cleaned; gate re-run green.
- 2026-10-14T10:47:54Z status=resolved-by:32-4-late-findings-cleanup owner=32-3-deferred-work-burn-down by=migration note=Deleted; import cleaned; gate re-run green.

### DW-288: [32-3-R12] .changeset/server-manager-first-file-wins.md omits the same-bump user-facing CLI changes
- source: legacy:32.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Changeset now covers the 64 KiB cap, UTF-16/NUL rejection, connect.ok nullable, connect.credentialSource, create-vs-replace messaging and probe provenance.
- 2026-10-14T10:47:54Z status=resolved-by:32-4-late-findings-cleanup owner=32-3-deferred-work-burn-down by=migration note=Changeset now covers the 64 KiB cap, UTF-16/NUL rejection, connect.ok nullable, connect.credentialSource

### DW-289: [32-3-R13] credentials CLI cmdSet exists()-then-setPassword() TOCTOU; 64 KiB password + newline rejected with the misleading file-pipe
- source: legacy:32.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Stream cap carries newline slack and the password is measured after the single-trailing-newline strip; 2 fixtures; the exists()-then-set TOCTOU is message-only and accepted.
- 2026-10-14T10:47:54Z status=resolved-by:32-4-late-findings-cleanup owner=32-3-deferred-work-burn-down by=migration note=Stream cap carries newline slack and the password is measured after the single-trailing-newline strip; 2 fixtures

### DW-290: [32-3-R14] Coalesced-credential residuals: unexpected resolveServerCredentials throw fans out uncontained
- source: legacy:32.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: resolveCredentialsCoalesced contains an unexpected rejection into a status unavailable outcome and freezes the shared result and its profile; tests.
- 2026-10-14T10:47:54Z status=resolved-by:32-4-late-findings-cleanup owner=32-3-deferred-work-burn-down by=migration note=resolveCredentialsCoalesced contains an unexpected rejection into a status unavailable outcome and freezes the shared

### DW-291: [32-3-R15] vscodeMock.authentication.getSession resolves undefined unconditionally for createIfNone (real API rejects on cancel)
- source: legacy:32.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Current tree: vscodeMock getSession REJECTS for createIfNone/forceNewSession unless scripted via mockState.nextSession - the committed 32.3 review's patch #5; blind layer read a pre-patch tree.
- 2026-10-14T10:47:54Z status=resolved-by:32-3-deferred-work-burn-down owner=32-3-deferred-work-burn-down by=migration note=Current tree: vscodeMock getSession REJECTS for createIfNone/forceNewSession unless scripted

### DW-292: [32-1-R1] Case G of governance-file-process-gate.test.ts spawns the CLI without the scrubbed env (ambient IRIS_GOVERNANCE can flip results)
- source: legacy:32.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: All three Case G spawnSync calls use the case-insensitively-scrubbed childEnv({}); live gate 8/8.
- 2026-10-14T10:47:54Z status=resolved-by:32-4-late-findings-cleanup owner=32-1-governance-cli by=migration note=All three Case G spawnSync calls use the case-insensitively-scrubbed childEnv({}); live gate 8/8.

### DW-293: [32-1-R2] validate --file '' phantom-valid
- source: legacy:32.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: resolveFilePath treats an empty --file as unset with a unit pin - the committed 32.1 review's patch; no change.
- 2026-10-14T10:47:54Z status=resolved-by:32-1-governance-cli owner=32-1-governance-cli by=migration note=resolveFilePath treats an empty --file as unset with a unit pin - the committed 32.1 review's patch; no change.

### DW-294: [32-1-R3] governance set/unset silently DROP unknown top-level keys on rewrite (a typo'd globals layer never takes effect nor is flagged)
- source: legacy:32.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: serializeConfigPreservingUnknown round-trips unknown top-level keys verbatim; a layer-shaped unknown key (globals, profile) earns a stderr warning; 4 fixtures.
- 2026-10-14T10:47:54Z status=resolved-by:32-4-late-findings-cleanup owner=32-1-governance-cli by=migration note=serializeConfigPreservingUnknown round-trips unknown top-level keys verbatim

### DW-295: [32-1-R4] runCli pre-dispatch argv.includes(-h/--help) breaks the parser's dash-value contract (get -- -h, --file --help)
- source: legacy:32.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: helpRequested() mirrors the parser state machine (-- terminator, valued-option values); 3 tests; mutation-verified.
- 2026-10-14T10:47:54Z status=resolved-by:32-4-late-findings-cleanup owner=32-1-governance-cli by=migration note=helpRequested() mirrors the parser state machine (-- terminator, valued-option values); 3 tests; mutation-verified.

### DW-296: [32-1-R5] Case H header overstates 'no surface re-reads'; no process-level Gate-4 mid-session proof
- source: legacy:32.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Case H header reworded; Case F extended with a mid-session file rewrite showing Gate 4 still refuses.
- 2026-10-14T10:47:54Z status=resolved-by:32-4-late-findings-cleanup owner=32-1-governance-cli by=migration note=Case H header reworded; Case F extended with a mid-session file rewrite showing Gate 4 still refuses.

### DW-297: [32-1-R6] Atomic write severs symlinks: temp+rename over a symlinked governance file replaces the link
- source: legacy:32.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: resolveWriteTarget: when the path is a symlink the temp+rename lands beside the real target; symlink fixture; mutation-verified.
- 2026-10-14T10:47:54Z status=resolved-by:32-4-late-findings-cleanup owner=32-1-governance-cli by=migration note=resolveWriteTarget: when the path is a symlink the temp+rename lands beside the real target; symlink fixture

### DW-298: [32-1-R7] Rollback bytes read in a second, later operation than the parse (approximate byte-for-byte restore contract)
- source: legacy:32.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: set/unset read the pre-image ONCE and reuse the same text for validation (parseGovernanceFileText) and rollback; fs-spy pin.
- 2026-10-14T10:47:54Z status=resolved-by:32-4-late-findings-cleanup owner=32-1-governance-cli by=migration note=set/unset read the pre-image ONCE and reuse the same text for validation (parseGovernanceFileText) and rollback

### DW-299: [32-2-R1] Sync statSync on the extension host in the governance engine/panel path (defaultFileExists, fileExists adapter)
- source: legacy:32.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: resolveGovernanceCli, FileExistsProbe, the panel fileExists dep and describe are async end-to-end via fs/promises.stat; tsc clean, 327/327 tests.
- 2026-10-14T10:47:54Z status=resolved-by:32-4-late-findings-cleanup owner=32-2-governance-ui by=migration note=resolveGovernanceCli, FileExistsProbe, the panel fileExists dep and describe are async end-to-end

### DW-300: [L34.retro7-4-npm-publish-after-beta] Epic 34 retro #4: npm publish after beta feedback
- source: legacy:32.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Nothing on npm; npx -y @iris-mcp/<pkg> fails for external users; published-mode paths remain dev-mode-only; Epic 33 docs must target the local-path reality.
- 2026-10-14T10:47:54Z status=decision-pending owner=burndown by=migration note=human=Project Lead decision to npm-publish the @iris-mcp packages
- 2026-10-15T02:51:51Z status=routed owner=42-6-tarball-smoke-and-1-0-0-publish by=correct-course note=decided D1/D2/D7 (decision-record-2026-10-14): publish 1.0.0 through the CI release workflow
- 2026-11-21T12:41:19Z status=resolved-by:42-6-tarball-smoke-and-1-0-0-publish by=adjudication note=1.0.0_published_through_the_CI_release_workflow_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44902952309(approval_gated,auth_token);release.mjs_verify_exit_0_8_packages_with_SLSA_provenance

### DW-301: [32-4-R1] helpRequested valuedOptions set is a second hand-maintained mirror of parseArgs's per-command valued options
- source: legacy:32.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Landed in commit 86bc6eb: single-sourced exported VALUED_OPTIONS in cli/governance.ts plus a mechanical source-scan pin in governance-cli.test.ts.
- 2026-10-14T10:47:54Z status=resolved-by:unknown owner=32-4-late-findings-cleanup by=migration note=Landed in commit 86bc6eb: single-sourced exported VALUED_OPTIONS in cli/governance.ts plus a mechanical source-scan

### DW-302: [32-2-U1] Governance editor columns zigzag row-to-row within a package group (a separate <table> per tool)
- source: legacy:32.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: renderGroups now emits ONE table per package group; multi-action tools get a spanning tool-header row; structural pin in governanceView.test.ts.
- 2026-10-14T10:47:54Z status=resolved-by:unknown owner=32-2-governance-ui by=migration note=renderGroups now emits ONE table per package group; multi-action tools get a spanning tool-header row

### DW-303: [33-1-R1] Stale stash record survives an already-in-state enable no-op (runEdit skips updateState)
- source: legacy:33.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: runEdit RunEditArgs gained updateStateOnNoop so a no-op enable still drops a stale stash record; engine test plus no-write spy; mutation-verified.
- 2026-10-14T10:47:55Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=33-1-write-engine by=migration note=runEdit RunEditArgs gained updateStateOnNoop so a no-op enable still drops a stale stash record

### DW-304: [33-1-R2] CRLF TOML set-flag splices LF-only lines (mixed line endings around the toggled line)
- source: legacy:33.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Dev fix missed the commonest CRLF writes (a first apply into a CRLF config.toml came out 1 CRLF + 8 bare LF); write.ts now falls back to the file's own convention and terminates the previously-final line.
- 2026-10-14T10:47:55Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=33-1-write-engine by=migration note=Dev fix missed the commonest CRLF writes (a first apply into a CRLF config.toml came out 1 CRLF + 8 bare LF)

### DW-305: [33-1-R3] Comments INSIDE a manager-owned JSONC entry are not stash-round-tripped across disable then enable
- source: legacy:33.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Manager-owned entries are manager-rendered; a raw-text stash variant is disproportionate for a LOW; doc note added to the client-config README.
- 2026-10-14T10:47:55Z status=wontfix-accepted owner=33-1-write-engine by=migration note=reopen_if=a user reports hand-added comments inside a manager-owned entry lost across disable/enable

### DW-306: [33-1-R4] Backup names collide within the same millisecond (stamp() is ms-precision ISO)
- source: legacy:33.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: doctor's stale-backup check could not age a -N backup because its timestamp regex lacked the suffix; fixed and pinned; mutation -> RED.
- 2026-10-14T10:47:55Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=33-1-write-engine by=migration note=doctor's stale-backup check could not age a -N backup because its timestamp regex lacked the suffix

### DW-307: [33-1-R5] state.json loss orphans non-canonical manager-created entries (unmanageable until repaired)
- source: legacy:33.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: iris-mcp-clients doctor reports present iris-namespaced non-canonical entries failing ownership and offers typed-confirmation repair.
- 2026-10-14T10:47:55Z status=resolved-by:33-2-clients-cli owner=33-1-write-engine by=migration note=iris-mcp-clients doctor reports present iris-namespaced non-canonical entries failing ownership and offers

### DW-308: [33-5-L1] Native-flag strict-equality (disabled: 1 reads enabled) in entryPresence
- source: legacy:33.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Probed: Cline/Roo JS truthiness treats disabled:1 as disabled while Codex/Goose serde fail to deserialize; format-aware isFlagDisabled(adapter, entry) single-sourced into status.ts and diff.ts.
- 2026-10-14T10:47:55Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=33-5-late-findings-cleanup by=migration note=Probed: Cline/Roo JS truthiness treats disabled:1 as disabled while Codex/Goose serde fail to deserialize

### DW-309: [33-5-L2] Tests shipped in dist (package tsc emits __tests__)
- source: legacy:33.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: tsconfig.base.json __tests__ exclude reverted (gate proven RED->GREEN on type-check and build); tarball exclusion now files: [dist, !dist/**/__tests__] in all 7 publishable packages; npm and pnpm verified.
- 2026-10-14T10:47:55Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=33-5-late-findings-cleanup by=migration note=tsconfig.base.json __tests__ exclude reverted (gate proven RED->GREEN on type-check and build)

### DW-310: [33-5-L3] Proof-surface gaps: not every engine seam carries a no-write spy; foreign-secret marker sweep not exhaustive
- source: legacy:33.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Leg 1 engine no-write spy stands; leg 2 (iterate FOREIGN_SECRET_MARKERS x fixtures) done via a new plantForeignSecrets helper that plants a genuine foreign entry in any adapter's config.
- 2026-10-14T10:47:55Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=33-5-late-findings-cleanup by=migration note=Leg 1 engine no-write spy stands; leg 2 (iterate FOREIGN_SECRET_MARKERS x fixtures) done via a new

### DW-311: [33-5-L4] Shareable pin forces codex shareable:true; whether codex project configs are share-worthy is a spec decision
- source: legacy:33.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Binding spec 3.2 defines shareable generically and is silent on Codex; every other adapter's project scope is shareable:true; spec doc amended in place with a decision marker.
- 2026-10-14T10:47:55Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=33-5-late-findings-cleanup by=migration note=Binding spec 3.2 defines shareable generically and is silent on Codex

### DW-312: [33-5-L5] Duplicate JSON keys: jsonc-parser keeps the LAST silently while another tool may honor the first
- source: legacy:33.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Duplicate-key check narrowed from refusing the whole file to a duplicated root key, a duplicate under the root key, and a duplicate inside a manager-owned canonical entry.
- 2026-10-14T10:47:55Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=33-5-late-findings-cleanup by=migration note=Duplicate-key check narrowed from refusing the whole file to a duplicated root key, a duplicate under the root key

### DW-313: [33-5-L6] Non-object canonical-named value is invisible (status matrix reports absent, not mis-shaped)
- source: legacy:33.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Refusal for a newly surfaced non-object entry is now form-aware (JSON/YAML vs TOML guidance), pinned for claude-code string/null and goose number; mutation -> RED.
- 2026-10-14T10:47:55Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=33-5-late-findings-cleanup by=migration note=Refusal for a newly surfaced non-object entry is now form-aware (JSON/YAML vs TOML guidance)

### DW-314: [33-5-L7] No mechanical pin that every adapter's appDir detection rule covers all three platforms
- source: legacy:33.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Registry-sweep test in adapters.test.ts asserts every adapter declares non-empty win32/darwin/linux appDir paths; mutation-verified.
- 2026-10-14T10:47:55Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=33-5-late-findings-cleanup by=migration note=Registry-sweep test in adapters.test.ts asserts every adapter declares non-empty win32/darwin/linux appDir paths

### DW-315: [33-5-L8] parseTomlSurface top-not-object branch is unreachable (smol-toml always returns a table)
- source: legacy:33.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Probed smol-toml: TOML has no non-object document root so the branch was provably unreachable; removed; oracle test probes smol-toml.parse() directly.
- 2026-10-14T10:47:55Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=33-5-late-findings-cleanup by=migration note=Probed smol-toml: TOML has no non-object document root so the branch was provably unreachable; removed

### DW-316: [33-5-L9] certify: restore-ladder rung 2 unexercised; flags Set-as-map; excerpt truncates mid-token; --skip-agent ignored for claude
- source: legacy:33.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Rung-2 decision, word-boundary excerpt and Set-vs-Map (argv parser moved into certify-record.mjs as parseCertifyArgs with 4 tests) are resolved; at least one leg is closed by decision with lighter evidence.
- 2026-10-14T10:47:55Z status=wontfix-accepted owner=33-5-late-findings-cleanup by=migration note=most legs fixed; remaining leg closed; reopen_if=certify's claude-code verifier misbehaves under --skip-agent

### DW-317: [33-5-L10] certify: no mutual exclusion for concurrent passes; timedOut unconsumed; dangling-symlink config path breaks snapshot read
- source: legacy:33.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Dangling-symlink refusal and timedOut surfacing are code-fixed and mutation-verified; the concurrent-pass lock is closed by decision (single-operator, never-CI-invoked script).
- 2026-10-14T10:47:55Z status=wontfix-accepted owner=33-5-late-findings-cleanup by=migration note=Dangling-symlink refusal and timedOut surfacing are code-fixed; reopen_if=certify.mjs is run concurrently or from CI

### DW-318: [33-5-L11] doctor shell-expansion regex treats a literal $$ (PID) as an env reference; walkEntry recurses without a depth guard
- source: legacy:33.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: The (?<!\$) lookbehind missed shell $$$VAR and hid Claude-mode $${VAR}; shell mode now uses an even-run prefix, Claude mode none; pinned; mutation -> RED.
- 2026-10-14T10:47:55Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=33-5-late-findings-cleanup by=migration note=The (?<!\$) lookbehind missed shell $$$VAR and hid Claude-mode $${VAR}

### DW-319: [33-5-L12] Tally disagreements in the 33.4 notes (dev 17 files/350 vs review 18/372)
- source: legacy:33.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Mechanically reconstructed 2026-07-28: the dev note undercounted by 1 file and 21 tests; history-only bookkeeping, no suggested action.
- 2026-10-14T10:47:55Z status=dropped owner=33-5-late-findings-cleanup by=migration note=bookkeeping: 33.4 test-tally disagreement; history only, no action

### DW-320: [33-5-R1] TOML merge-update splices LF-only lines into a CRLF file
- source: legacy:33.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: See 33-1-R2 (code review).
- 2026-10-14T10:47:55Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=33-5-late-findings-cleanup by=migration note=See 33-1-R2 (code review).

### DW-321: [33-5-R2] merge-update drops comments on CHANGED managed lines / inside a CHANGED env table
- source: legacy:33.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: tomlMergeUpdate carries the old trailing comment forward and renders the env sub-table as per-key spans so untouched keys and comments are never touched.
- 2026-10-14T10:47:55Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=33-5-late-findings-cleanup by=migration note=tomlMergeUpdate carries the old trailing comment forward and renders the env sub-table as per-key spans so untouched

### DW-322: [34-0-R1] {review_degraded} and {failed_layers} have no durable persistence during the code-review wait window
- source: legacy:34.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Skill steps re-read; cycle-log-epic-36 records layers_mode=sequential_sync (each layer launched and awaited synchronously with its own armed timer) as an established pattern since Epic 35.
- 2026-10-14T10:47:55Z status=wontfix-accepted owner=34-0-epic-33-deferred-cleanup by=migration note=reopen_if=a code-review session is interrupted mid-wait and loses degraded/failed-layer state

### DW-323: [34-0-R2] {story_key} is never discovered on the invocation-text branch of step-01 instruction 1 (sprint sync self-skips)
- source: legacy:34.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: step-01-gather-context.md instruction 1 now consults sprint-status silently on the invocation-text branch and sets story_key when it matches a review-status story or exactly one story is in review.
- 2026-10-14T10:47:55Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=34-0-epic-33-deferred-cleanup by=migration note=step-01-gather-context.md instruction 1 now consults sprint-status silently on the invocation-text branch and sets

### DW-324: [34-1-R1] By-ref out-value shapes unpinned: UNDEFINED, SUBSCRIPTED-ARRAY ($Data=10, the idiomatic Output shape) and OREF out-values
- source: legacy:34.1 | severity: high | fix-risk: med | footprint: out-of-footprint
- evidence: $Data-driven byRefValues encoding in Utils.BuildByRefNode: 0 omits, 1 raw scalar, 10/11 {value?,subscripts?} recursively; OREF renders as <Object:Class>; pinned by six OS tests plus live HTTP.
- 2026-10-14T10:47:55Z status=resolved-by:34-2-handler-capture-byref-20args owner=34-1-classmethod-invocation-probe by=migration note=$Data-driven byRefValues encoding in Utils.BuildByRefNode: 0 omits, 1 raw scalar

### DW-325: [34-1-R2] Capture never validated at >8KB nor at <MAXSTRING> on %ExecuteMCPOutput concatenation
- source: legacy:34.1 | severity: high | fix-risk: med | footprint: out-of-footprint
- evidence: Capture-buffer overflow returns partial success with truncated:true; a target's own <MAXSTRING> is a real error; tests TestMaxStringTruncation, TestTargetOwnMaxStringIsRealError.
- 2026-10-14T10:47:55Z status=resolved-by:34-2-handler-capture-byref-20args owner=34-1-classmethod-invocation-probe by=migration note=Capture-buffer overflow returns partial success with truncated:true; a target's own <MAXSTRING> is a real error

### DW-326: [34-1-R3] A target that itself redirects I/O (%SYS.Capture, ReDirectIO, Open/Use) is unprobed against the capture endpoint
- source: legacy:34.1 | severity: high | fix-risk: med | footprint: out-of-footprint
- evidence: A target that redirects I/O steals its own writes but the endpoint's capture/redirect state is provably not corrupted; pinned by two OS tests and re-verified over real HTTP.
- 2026-10-14T10:47:55Z status=by-design owner=34-1-classmethod-invocation-probe by=migration note=A target that redirects I/O steals its own writes but the endpoint's capture/redirect state is provably

### DW-327: [34-1-R4] The endpoint's OWN namespace switch was never active during any capture probe
- source: legacy:34.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Closed at code review by live HTTP against namespace USER with a ZN-ing, writing, ByRef-mutating target (Rule #34).
- 2026-10-14T10:47:55Z status=resolved-by:34-2-handler-capture-byref-20args owner=34-1-classmethod-invocation-probe by=migration note=Closed at code review by live HTTP against namespace USER with a ZN-ing, writing, ByRef-mutating target (Rule #34).

### DW-328: [34-1-R5] Combined paths unprobed: ZN-then-throw, and ZN to a nonexistent/inaccessible namespace
- source: legacy:34.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Probed live with two new fixtures and pinning tests in new ClassMethodEdgeTest: both combined paths already worked correctly under the existing catch-block discipline.
- 2026-10-14T10:47:55Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=34-1-classmethod-invocation-probe by=migration note=Probed live with two new fixtures and pinning tests in new ClassMethodEdgeTest: both combined paths already worked

### DW-329: [34-1-R6] Argument-value space beyond string scalars unprobed (numbers, booleans, JSON null vs empty string, long strings, control chars)
- source: legacy:34.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: value omitted => undefined-in; value:null => rejected; value:'' => empty string; extended to a bare null array element; TestBareNullArgRejected.
- 2026-10-14T10:47:55Z status=resolved-by:34-2-handler-capture-byref-20args owner=34-1-classmethod-invocation-probe by=migration note=value omitted => undefined-in; value:null => rejected; value:'' => empty string

### DW-330: [34-1-R7] Marker-recognition edge shapes unenumerated (Rule #56): byRef:false, string 'true', case, missing byRef, {}, bare array entry
- source: legacy:34.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Marker-shape enumeration exhaustive as of 2026-08-15; 13 shapes with explicit branches and tests (review found the bare-null element missing, Rule #56).
- 2026-10-14T10:47:55Z status=resolved-by:34-2-handler-capture-byref-20args owner=34-1-classmethod-invocation-probe by=migration note=Marker-shape enumeration exhaustive as of 2026-08-15; 13 shapes with explicit branches and tests

### DW-331: [34-1-R8] Arity mismatch against the target's declared formals is unprobed (over/under-supply)
- source: legacy:34.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: New fixture TargetTwoFormals plus 2 tests; live probe: over-supplying 3 args against a 2-formal target raises <PARAMETER> (error name depends on the target); error surface pinned.
- 2026-10-14T10:47:55Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=34-1-classmethod-invocation-probe by=migration note=New fixture TargetTwoFormals plus 2 tests; live probe: over-supplying 3 args against a 2-formal target raises

### DW-332: [34-1-R9] Composition never exercised (20 by-ref args inside an active redirect; ZN mid-execution plus ByRef mutation)
- source: legacy:34.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: TestZNMidExecutionWithByRefThroughDispatch and TestTwentyArgsAllMutated compose the cases through the real dispatch chain; re-driven live over HTTP.
- 2026-10-14T10:47:55Z status=resolved-by:34-2-handler-capture-byref-20args owner=34-1-classmethod-invocation-probe by=migration note=TestZNMidExecutionWithByRefThroughDispatch and TestTwentyArgsAllMutated compose the cases through the real dispatch

### DW-333: [34-1-R12] args that is not a JSON array is silently mis-counted into phantom empty arguments (%Size on %DynamicObject)
- source: legacy:34.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Non-array args rejected with "'args' must be a JSON array"; residual args:''/null accepted as zero args tracked as 34-2-R7.
- 2026-10-14T10:47:55Z status=resolved-by:34-2-handler-capture-byref-20args owner=34-1-classmethod-invocation-probe by=migration note=Non-array args rejected with "'args' must be a JSON array"; residual args:''/null accepted as zero args tracked

### DW-334: [34-1-R10] Output contract unpinned: trailing newline, and thrown-target errText shape
- source: legacy:34.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: New fixture TargetWriteNewlineThenThrow plus TestOutputContractPreservesTrailingNewlineOnThrownTarget pinning byte-exact captured output up to a mid-execution throw.
- 2026-10-14T10:47:55Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=34-1-classmethod-invocation-probe by=migration note=New fixture TargetWriteNewlineThenThrow plus TestOutputContractPreservesTrailingNewlineOnThrownTarget pinning

### DW-335: [34-1-R11] Redirect teardown proven only by inference; $IO never compared to tInitIO
- source: legacy:34.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: The hard-error path is now the throwing-Use test (mutation-verified); the dev-stage CloseAlreadyHappened test does not exercise step independence and its doc comment says so.
- 2026-10-14T10:47:55Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=34-1-classmethod-invocation-probe by=migration note=The hard-error path is now the throwing-Use test (mutation-verified)

### DW-336: [34-1-R13] A target doing argumentless KILL silently truncates the capture (%ExecuteMCPOutput is a public local)
- source: legacy:34.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Same documented limitation and doc lines as 34-3-R3; truncated reflects only this process's own <MAXSTRING> detection, not third-party interference.
- 2026-10-14T10:47:55Z status=wontfix-accepted owner=34-1-classmethod-invocation-probe by=migration note=documented limitation; truncated cannot see; reopen_if=a legitimate workflow loses captured output to a target's KILL

### DW-337: [34-1-R14] %All mapping preconditions unprobed (namespace created after bootstrap; bootstrap never ran)
- source: legacy:34.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Live probe in %SYS: Config.MapPackages.Exists('%ALL','ExecuteMCPv2')=1 and CompiledClass.%ExistsId=1 for ExecuteMCPv2.Utils and Command; the %ALL mapping reaches every namespace incl. %SYS on this instance.
- 2026-10-14T10:47:55Z status=wontfix-theoretical owner=34-1-classmethod-invocation-probe by=migration note=real_if=an instance is found where the %ALL ExecuteMCPv2 package mapping is absent

### DW-338: [34-1-R15] Open tNull timeout $Test unchecked (re-deferred, folded into 34-2-R5)
- source: legacy:34.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Closed by the untimed-Open probe in 34-2-R5 leg (i), not by '34-2-R5 is RESOLVED for both call sites'.
- 2026-10-14T10:47:55Z status=wontfix-theoretical owner=34-1-classmethod-invocation-probe by=migration note=untimed Open never sets $Test; real_if=the null-device Open is changed to a timed open

### DW-339: [34-1-R16] The ZN probe is a simplified version of bug repro 3's shape (multiple ZNs with interleaved output)
- source: legacy:34.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: New fixture TargetMultiZNInterleaved (USER, %SYS, USER) with narration and ByRef mutation; new OS test plus gate leg 'repro 3b' through the real HTTP endpoint.
- 2026-10-14T10:47:55Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=34-1-classmethod-invocation-probe by=migration note=New fixture TargetMultiZNInterleaved (USER, %SYS, USER) with narration and ByRef mutation

### DW-340: [34-2-R1] A capture <MAXSTRING> swallowed by the TARGET's own Try/Catch produces a silent partial (truncated stays 0)
- source: legacy:34.2 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Redirects() labels wrap each concatenating Set in Try/Catch recording the overflow in %ExecuteMCPTruncated so a target's own Try/Catch cannot swallow it first.
- 2026-10-14T10:47:55Z status=resolved-by:34-3-ts-tool-docs-smokes owner=34-2-handler-capture-byref-20args by=migration note=Redirects() labels wrap each concatenating Set in Try/Catch recording the overflow in %ExecuteMCPTruncated so

### DW-341: [34-2-R2] No size cap on output or byRefValues - the partial-success path deliberately returns a 2-4 MB response body
- source: legacy:34.2 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: ExecuteMCPv2.Utils.ApplyOutputCeiling bounds output to OUTPUTCEILING (32768 chars) on /command and /classmethod with a machine-detectable elision marker.
- 2026-10-14T10:47:55Z status=resolved-by:34-6-pre-publish-release-hardening owner=34-2-handler-capture-byref-20args by=migration note=ExecuteMCPv2.Utils.ApplyOutputCeiling bounds output to OUTPUTCEILING (32768 chars) on /command and /classmethod

### DW-342: [34-2-R3] RenderResponseBody's returned %Status is discarded; a mid-stream serialization failure ships truncated invalid JSON with HTTP 200
- source: legacy:34.2 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: ExecuteMCPv2.REST.Base intercepts the single inherited RenderResponseBody entry point for 738 call sites across 15 re-parented handlers; pre-flight serialization substitutes a clean minimal envelope; mutation-verified live.
- 2026-10-14T10:47:55Z status=resolved-by:34-4-response-integrity-gate-durability owner=34-2-handler-capture-byref-20args by=migration note=ExecuteMCPv2.REST.Base intercepts the single inherited RenderResponseBody entry point for 738 call sites across 15

### DW-343: [34-2-R4] BuildByRefNode deep-copies with Merge at every level (O(nodes x depth)) and has no recursion-depth bound
- source: legacy:34.2 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Live-measured: IRIS hard-caps references at 255 subscripts so a pathologically deep Output array cannot exceed 254 levels regardless of BYREFNODECEILING (1000); Merge cost measured acceptable.
- 2026-10-14T10:47:56Z status=wontfix-theoretical owner=34-2-handler-capture-byref-20args by=migration note=real_if=BuildByRefNode cost is measured as a problem on a realistic large Output array

### DW-344: [34-2-R5] Open tNull:::1 $Test unchecked AND tRedirected set only AFTER the Use, so a failed Open/Use leaks the null device (two call sites)
- source: legacy:34.2 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Leg (i): Open tNull:::1 is an UNTIMED open (1 fills the mnemonic slot) so $Test passes through unchanged and a timeout branch is never reached; leg (ii) tRedirected-before-Use is applied.
- 2026-10-14T10:47:56Z status=wontfix-theoretical owner=34-2-handler-capture-byref-20args by=migration note=untimed Open; the $Test timeout branch; real_if=the null-device Open is changed to a timed open whose $Test can be 0

### DW-345: [34-2-R6] Success-path I/O teardown (ReDirectIO(0)/Use tInitIO/Close tNull) is unguarded
- source: legacy:34.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: New ClassMethodEdgeTest.TestTeardownRedirectClosesCaptureDeviceEvenWhenUseThrows with a temp file standing in for the null device; mutation-verified live.
- 2026-10-14T10:47:56Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=34-2-handler-capture-byref-20args by=migration note=New ClassMethodEdgeTest.TestTeardownRedirectClosesCaptureDeviceEvenWhenUseThrows with a temp file standing

### DW-346: [34-2-R7] args '' and args null bypass the R12 non-array rejection and are accepted as zero arguments
- source: legacy:34.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: The MCP schema accepts only an array or omitted args so no regression; the null/'' alias is a documented server-side direct-REST behavior (Rule #19); tool description now reads 'Omitting args and passing [] are the same zero-argument call'.
- 2026-10-14T10:47:56Z status=by-design owner=34-2-handler-capture-byref-20args by=migration note=The MCP schema accepts only an array or omitted args so no regression

### DW-347: [34-2-R8] byRef:false provides no by-value protection - every position is dot-passed so the flag only gates read-back
- source: legacy:34.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: iris_execute_classmethod description states byRef controls only whether the post-call value is reported back; every position is bound by reference regardless.
- 2026-10-14T10:47:56Z status=resolved-by:34-3-ts-tool-docs-smokes owner=34-2-handler-capture-byref-20args by=migration note=iris_execute_classmethod description states byRef controls only whether the post-call value is reported back

### DW-348: [34-2-R9] No endpoint-level regression for ClassMethod()'s own response shape (all 48 tests drive Utils.InvokeWithArgs directly)
- source: legacy:34.2 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Endpoint-level regression drives the real /classmethod handler over HTTP in custom-rest.integration.test.ts (later found to be gate-excluded, see 34-3-R4).
- 2026-10-14T10:47:56Z status=resolved-by:34-3-ts-tool-docs-smokes owner=34-2-handler-capture-byref-20args by=migration note=Endpoint-level regression drives the real /classmethod handler over HTTP in custom-rest.integration.test.ts

### DW-349: [34-2-R10] InvokeWithArgs runs the by-ref read-back in whatever namespace the target ZN'd into
- source: legacy:34.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Confirmed duplicate concern of 34-1-R14 (the %All mapping precondition); closed citing that disposition.
- 2026-10-14T10:47:56Z status=dropped owner=34-2-handler-capture-byref-20args by=migration note=dup of 34-1-R14

### DW-350: [34-3-R1] The truncated flag is computed and then discarded on every ERROR response path
- source: legacy:34.3 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: truncated surfaced on the ERROR envelope of /command and /classmethod on every failure path after capture began; verified live by curl; pre-capture validation exception documented.
- 2026-10-14T10:47:56Z status=resolved-by:34-4-response-integrity-gate-durability owner=34-3-ts-tool-docs-smokes by=migration note=truncated surfaced on the ERROR envelope of /command and /classmethod on every failure path after capture began

### DW-351: [34-3-R2] The unbounded ~3.6 MB success response is newly reachable on /command
- source: legacy:34.3 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Same fix as 34-2-R2: Execute() success path applies ApplyOutputCeiling before rendering; under-ceiling responses byte-identical.
- 2026-10-14T10:47:56Z status=resolved-by:34-6-pre-publish-release-hardening owner=34-3-ts-tool-docs-smokes by=migration note=Same fix as 34-2-R2: Execute() success path applies ApplyOutputCeiling before rendering

### DW-352: [34-3-R3] Re-entrancy: a target driving %UnitTest/ExecuteMCPv2.Tests through the endpoint wipes the outer request's capture buffer
- source: legacy:34.3 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Documented limitation: iris_execute_classmethod description and the dev README now state a target that KILLs the capture slots silently loses output and truncated does not report it; run unit-test suites with iris_execute_tests.
- 2026-10-14T10:47:56Z status=wontfix-accepted owner=34-3-ts-tool-docs-smokes by=migration note=reopen_if=a legitimate workflow needs nested %UnitTest runs through /classmethod

### DW-353: [34-3-R4] AC 34.3.4 (b) Output-param, (c) 20-arg and (d) second-namespace coverage lives only in custom-rest.integration.test.ts
- source: legacy:34.3 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Legs added to execute-classmethod-epic-gate.test.ts which the DEFAULT suite collects; confirmed to execute (no SKIP, real HTTP) and mutation-verified RED.
- 2026-10-14T10:47:56Z status=resolved-by:34-4-response-integrity-gate-durability owner=34-3-ts-tool-docs-smokes by=migration note=Legs added to execute-classmethod-epic-gate.test.ts which the DEFAULT suite collects

### DW-354: [34-3-R5] toStructured() array and scalar branches cannot be produced by the real /classmethod endpoint and are pinned by no test (Rule #54)
- source: legacy:34.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Confirmed live and by source that /classmethod's result is always a JSON object; toStructured simplified to a pass-through cast; new test pins the real shape; mutation-verified.
- 2026-10-14T10:47:56Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=34-3-ts-tool-docs-smokes by=migration note=Confirmed live and by source that /classmethod's result is always a JSON object

### DW-355: [34-3-R6] Execute() and ClassMethod() outer Catch blocks each Kill only one of the two process-private slots
- source: legacy:34.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Same evidence as 34-4-R5: latent only, no stale value observable; InvokeWithArgs' entry Kill initializes the flag on every ClassMethod() call under the same mutation-verified pin.
- 2026-10-14T10:47:56Z status=wontfix-theoretical owner=34-3-ts-tool-docs-smokes by=migration note=latent only; no stale slot value is observable; real_if=a stale capture slot value is observed across requests

### DW-356: [34-3-R7] TestTwentyArgsAllMutated read-back asserts positions 0 and 19 only
- source: legacy:34.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Mutation-verified live: Target20 made to mutate position 10 wrongly and the test went RED; the pre-story assertions would have stayed green.
- 2026-10-14T10:47:56Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=34-3-ts-tool-docs-smokes by=migration note=Mutation-verified live: Target20 made to mutate position 10 wrongly and the test went RED

### DW-357: [34-3-R8] args: z.array(z.any()).max(20) is looser than the contract its own description states
- source: legacy:34.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: args tightened to a structural union (scalar or {byRef:boolean,value?:scalar} marker) matching Utils.ParseArgEntry's exhaustive enumeration; confirmed the SDK dispatch validates against it.
- 2026-10-14T10:47:56Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=34-3-ts-tool-docs-smokes by=migration note=args tightened to a structural union (scalar or {byRef:boolean,value?:scalar} marker) matching Utils.ParseArgEntry's

### DW-358: [34-3-R9] TestRedirectsSetsTruncatedFlagOnCaptureOverflow's > 1000000 length assertion is coupled to instance long-string configuration
- source: legacy:34.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: The hard-coded > 1000000 floor in CommandTest and ClassMethodArgsTest now derives from $SYSTEM.SYS.MaxLocalLength() \ 2 (3,641,144 on this instance).
- 2026-10-14T10:47:56Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=34-3-ts-tool-docs-smokes by=migration note=The hard-coded > 1000000 floor in CommandTest and ClassMethodArgsTest now derives from $SYSTEM.SYS.MaxLocalLength() \

### DW-359: [34-4-R1] Gate leg (d) cannot fail for the property it claims (GetVersion() is namespace-invariant; loose regex)
- source: legacy:34.4 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Leg (d) now uses fixture target TargetReturnNamespace (Quit $NAMESPACE) asserting the value equals the requested USER and differs from IRIS_NAMESPACE.
- 2026-10-14T10:47:56Z status=resolved-by:34-6-pre-publish-release-hardening owner=34-4-response-integrity-gate-durability by=migration note=Leg (d) now uses fixture target TargetReturnNamespace (Quit $NAMESPACE) asserting the value equals the requested USER

### DW-360: [34-4-R2] Gate leg (c) is named reads back every position but asserts only positions 0 and 19 of 20
- source: legacy:34.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Gate leg (c) now loops all 20 positions' values and asserts exactly 20 keys; mutation-verified live against HSCUSTOM.
- 2026-10-14T10:47:56Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=34-4-response-integrity-gate-durability by=migration note=Gate leg (c) now loops all 20 positions' values and asserts exactly 20 keys; mutation-verified live against HSCUSTOM.

### DW-361: [34-4-R3] Epic gate silent-skip vector: IRIS_REQUIRE_LIVE set nowhere; fixture probe catch collapses connection/credential/licence faults
- source: legacy:34.4 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: fixtureIsDeployed's catch re-throws anything that is not an IrisApiError with statusCode 404, so beforeAll reports the real cause instead of a misleading skip.
- 2026-10-14T10:47:56Z status=resolved-by:34-6-pre-publish-release-hardening owner=34-4-response-integrity-gate-durability by=migration note=fixtureIsDeployed's catch re-throws anything that is not an IrisApiError with statusCode 404

### DW-362: [34-4-R4] truncated is on the REST error envelope but never reaches the MCP tool caller (IrisApiError drops the envelope result)
- source: legacy:34.4 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: IrisApiError gained an optional result constructor parameter; http-client passes envelope.result; iris_execute_command/classmethod surface structuredContent.truncated on the error path.
- 2026-10-14T10:47:56Z status=resolved-by:34-5-tool-layer-truncated-and-test-runner-guard owner=34-4-response-integrity-gate-durability by=migration note=IrisApiError gained an optional result constructor parameter; http-client passes envelope.result

### DW-363: [34-4-R5] %ExecuteMCPTruncated can survive a request in a reused CSP worker (outer Catch blocks do not Kill it)
- source: legacy:34.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Not observable: every reader resets the slot before capture (InvokeWithArgs entry Kill; Execute()'s two unconditional Sets); pinned by TestStaleTruncatedFlagFromAnEarlierRequestIsNeverObserved; closes 36-3-QA-2 for this row.
- 2026-10-14T10:47:56Z status=wontfix-theoretical owner=34-4-response-integrity-gate-durability by=migration note=every reader resets the slot before capture; real_if=a stale truncated flag is observed on an unrelated later call

### DW-364: [34-4-R6] Every response across 15 handlers now serializes its message and result a second time into a %Stream.TmpCharacter (738 renders)
- source: legacy:34.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Live-measured 200 iterations: a ~32KB envelope 781.3us vs 620.7us per call (~160us overhead), a 2-byte envelope 46.9us vs 37.9us; three orders of magnitude below any threshold.
- 2026-10-14T10:47:56Z status=wontfix-accepted owner=34-4-response-integrity-gate-durability by=migration note=measured ~160 us overhead per 32 KB envelope; reopen_if=pre-flight serialization overhead exceeds about 1 ms per call

### DW-365: [34-4-R7] Execute() outer Catch restores I/O inside a swallowing Try; if Use tInitIO throws the error render goes to the null device
- source: legacy:34.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Closed by the independent Close (closing the current device reverts $IO to $PRINCIPAL, which is tInitIO in a CSP request), not by TeardownRedirect's boolean or retry; banner and handler comments corrected.
- 2026-10-14T10:47:56Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=34-4-response-integrity-gate-durability by=migration note=Closed by the independent Close

### DW-366: [34-4-R8] ExecuteMCPv2.Tests.BaseTest.StartCapture issues Open tNull:::1 without checking $TEST
- source: legacy:34.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: StartCapture's open is the same untimed open; it never sets $Test and has no timeout so the item's premise cannot occur; the doc comment was corrected.
- 2026-10-14T10:47:56Z status=wontfix-theoretical owner=34-4-response-integrity-gate-durability by=migration note=untimed Open; the item's premise cannot occur; real_if=BaseTest.StartCapture is changed to a timed open

### DW-367: [34-4-R9] tests/test-summary.md was overwritten wholesale, deleting the Story 27.4 record including the note that AC 27.4.2/27.4.3 lead
- source: legacy:34.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: test-summary.md is a per-story rolling file; the underlying concern is answered YES with dated evidence (cycle-log-epic-27.md line 49 smoke_complete: AC27.4.2 proven live; capstone caught and fixed a HIGH mappings-key bug).
- 2026-10-14T10:47:56Z status=dropped owner=34-4-response-integrity-gate-durability by=migration note=invalid: 27.4 smokes were run (cycle-log-epic-27 line 49)

### DW-368: [34-4-R10] iris_execute_tests reports total 0, passed 0, failed 0 with no error when a class- or method-level run matches nothing
- source: legacy:34.4 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Zero-result guard added mirroring the package-level guard; verified live against the real Atelier /work unittest endpoint.
- 2026-10-14T10:47:56Z status=resolved-by:34-5-tool-layer-truncated-and-test-runner-guard owner=34-4-response-integrity-gate-durability by=migration note=Zero-result guard added mirroring the package-level guard; verified live against the real Atelier /work unittest

### DW-369: [34-5-R1] The zero-result guard is invisible to isError and structuredContent consumers
- source: legacy:34.5 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Guard now carries isError:true and structuredContent via one shared zeroResultGuardResponse() helper applied identically to both guard sites.
- 2026-10-14T10:47:56Z status=resolved-by:34-6-pre-publish-release-hardening owner=34-5-tool-layer-truncated-and-test-runner-guard by=migration note=Guard now carries isError:true and structuredContent via one shared zeroResultGuardResponse() helper applied

### DW-370: [34-5-R2] target.split(':') at level method silently discards segments after the second and does not trim whitespace
- source: legacy:34.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: execute.ts trims both segments and rejects more than one colon or an empty class segment with an explicit malformed-target error via the shared zeroResultGuardResponse helper.
- 2026-10-14T10:47:56Z status=resolved-by:36-1-execute-tests-running-contract-and-handles owner=34-5-tool-layer-truncated-and-test-runner-guard by=migration note=execute.ts trims both segments and rejects more than one colon or an empty class segment with an explicit

### DW-371: [34-5-R3] A test method named exactly Test is unrunnable and misreported (empty filter on the wire; row dropped on the return leg)
- source: legacy:34.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Row filter and poll-loop accumulator key changed from truthiness to presence (r.method !== undefined); the request leg toAtelierMethodFilter('Test') was already correct and got no code change.
- 2026-10-14T10:47:56Z status=resolved-by:36-1-execute-tests-running-contract-and-handles owner=34-5-tool-layer-truncated-and-test-runner-guard by=migration note=Row filter and poll-loop accumulator key changed from truthiness to presence (r.method !== undefined)

### DW-372: [34-5-R4] Prefix aliasing is many-to-one: Class:Validate and Class:TestValidate both send filter Validate
- source: legacy:34.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: At level method the drained rows' restored names are compared against the raw requested name; a mismatch adds an additive methodMismatch signal.
- 2026-10-14T10:47:56Z status=resolved-by:36-1-execute-tests-running-contract-and-handles owner=34-5-tool-layer-truncated-and-test-runner-guard by=migration note=At level method the drained rows' restored names are compared against the raw requested name

### DW-373: [34-5-R5] cycle-log-epic-34.md dev_complete entry records tests_added=18 (final-diff count) where the dev-stage figure is 14
- source: legacy:34.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Mechanical derivation: execute.test.ts 40->56 (+16), errors +3, http-client +3; CR +6, QA +2; dev stage = 16-6-2 = 8 plus 6 shared = 14; the cycle-log corrigendum is the lead's call.
- 2026-10-14T10:47:56Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=34-5-tool-layer-truncated-and-test-runner-guard by=migration note=Mechanical derivation: execute.test.ts 40->56 (+16), errors +3, http-client +3; CR +6, QA +2

### DW-374: [34-6-QA-1] AC 34.6.3 prepublishOnly gate was wired only into @iris-mcp/dev; the fixed changeset group publishes every @iris-mcp/* package
- source: legacy:34.6 | severity: high | fix-risk: med | footprint: out-of-footprint
- evidence: New scripts/verify-iris-reachable.mjs wired as prepublishOnly on shared, admin, data, interop, ops and all.
- 2026-10-14T10:47:56Z status=resolved-by:34-6-pre-publish-release-hardening owner=34-6-pre-publish-release-hardening by=migration note=New scripts/verify-iris-reachable.mjs wired as prepublishOnly on shared, admin, data, interop, ops and all.

### DW-375: [34-6-QA-2] tools.integration.test.ts iris_doc_list category=CLS assertion checked only page 1 of an unfiltered call
- source: legacy:34.6 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Added filter Test.MCPIntegration to the handler call; 19/19 tests pass (was 18/19).
- 2026-10-14T10:47:56Z status=resolved-by:34-6-pre-publish-release-hardening owner=34-6-pre-publish-release-hardening by=migration note=Added filter Test.MCPIntegration to the handler call; 19/19 tests pass (was 18/19).

### DW-376: [34-6-CR-1] @iris-mcp/client-config was publishable, ungated, and FIRST in publish order
- source: legacy:34.6 | severity: high | fix-risk: med | footprint: out-of-footprint
- evidence: Reproduced live: a dry-run produced a complete 278.3 kB client-config tarball with zero gate output before shared's gate failed closed; fixed by wiring the gate script.
- 2026-10-14T10:47:56Z status=resolved-by:34-6-pre-publish-release-hardening owner=34-6-pre-publish-release-hardening by=migration note=Reproduced live: a dry-run produced a complete 278.3 kB client-config tarball with zero gate output before shared's

### DW-377: [34-6-CR-2] The Story 34.6 headline output-ceiling feature had ZERO regression coverage at its integration point
- source: legacy:34.6 | severity: high | fix-risk: med | footprint: out-of-footprint
- evidence: Mutation (both ApplyOutputCeiling calls deleted) returned 50,000 untruncated chars while CommandTest 18/18, dev vitest 643/643 and integration 12/12 stayed GREEN; gate legs added.
- 2026-10-14T10:47:56Z status=resolved-by:34-6-pre-publish-release-hardening owner=34-6-pre-publish-release-hardening by=migration note=Mutation (both ApplyOutputCeiling calls deleted) returned 50,000 untruncated chars while CommandTest 18/18

### DW-378: [34-6-CR-3] Epic-gate leg (d) had two false-RED modes that would BLOCK the release (hard-coded USER second namespace)
- source: legacy:34.6 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Reproduced with IRIS_NAMESPACE=USER ('expected USER not to be USER'); second namespace now derived (USER or %SYS) in both gate and integration files.
- 2026-10-14T10:47:56Z status=resolved-by:34-6-pre-publish-release-hardening owner=34-6-pre-publish-release-hardening by=migration note=Reproduced with IRIS_NAMESPACE=USER ('expected USER not to be USER')

### DW-379: [34-6-CR-4] Two TS test fixtures encoded shapes the real server cannot produce (Rule #54): overCeilingOutput 32769 chars
- source: legacy:34.6 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Marker length pinned live as 36+digits(ceiling); fixtures corrected with an in-test arithmetic self-check.
- 2026-10-14T10:47:56Z status=resolved-by:34-6-pre-publish-release-hardening owner=34-6-pre-publish-release-hardening by=migration note=Marker length pinned live as 36+digits(ceiling); fixtures corrected with an in-test arithmetic self-check.

### DW-380: [34-6-CR-5] returnValue is completely unbounded on /classmethod (ceiling covers output and byRefValues only)
- source: legacy:34.6 | severity: high | fix-risk: med | footprint: out-of-footprint
- evidence: ClassMethod() applies ApplyOutputCeiling to returnValue with the same ceiling/marker, surfaced via additive returnValueTruncated (also on error envelopes); closure confirmed by gate leg (e-2) mutation.
- 2026-10-14T10:47:56Z status=resolved-by:34-6-pre-publish-release-hardening owner=34-6-pre-publish-release-hardening by=migration note=ClassMethod() applies ApplyOutputCeiling to returnValue with the same ceiling/marker

### DW-381: [34-6-CR-6] byRef byte-budget exhaustion DESTROYS every subsequent position's small value and replaces it with a LARGER marker
- source: legacy:34.6 | severity: high | fix-risk: med | footprint: out-of-footprint
- evidence: ApplyOutputCeiling falls back to a marker-less hard cut when the marker would not fit; AddByRefPosition budget pre-check omits over-budget positions; both halves mutation-confirmed.
- 2026-10-14T10:47:57Z status=resolved-by:34-6-pre-publish-release-hardening owner=34-6-pre-publish-release-hardening by=migration note=ApplyOutputCeiling falls back to a marker-less hard cut when the marker would not fit

### DW-382: [34-6-CR-7] Non-ASCII JSON request bodies are silently mis-decoded (UTF-8 read as Latin-1) across all 14 REST handler classes sharing
- source: legacy:34.6 | severity: high | fix-risk: med | footprint: out-of-footprint
- evidence: Fixed centrally in Utils.ReadRequestBody via DecodeUtf8Stream / IncompleteUtf8TailLength / SanitizeUnpairedSurrogates; reviewer-independent live evidence on HSCUSTOM incl. Rule #19 byte-identity.
- 2026-10-14T10:47:57Z status=resolved-by:34-8-request-body-utf8-decoding owner=34-6-pre-publish-release-hardening by=migration note=Fixed centrally in Utils.ReadRequestBody via DecodeUtf8Stream / IncompleteUtf8TailLength /

### DW-383: [34-6-CR-8] ApplyOutputCeiling returns a string LONGER than the ceiling for every ceiling in 0..37
- source: legacy:34.6 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: CR-6's rework implemented CR-8's suggested resolution verbatim (return the first tCeiling characters) and its test passes.
- 2026-10-14T10:47:57Z status=resolved-by:34-6-pre-publish-release-hardening owner=34-6-pre-publish-release-hardening by=migration note=CR-6's rework implemented CR-8's suggested resolution verbatim (return the first tCeiling characters) and its test

### DW-384: [34-6-CR-9] The advertised elision-marker literal never appears for a truncated byRef leaf (marker embeds the effective ceiling)
- source: legacy:34.6 | severity: med | fix-risk: low | footprint: out-of-footprint
- evidence: Tool description and README now state the ceiling suffix varies; what remains: CHANGELOG and the changeset advertise only the fixed literal and no site names the stable [IRIS-MCP-TRUNCATED prefix.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=Tool description and README now state the ceiling suffix varies; what remains: CHANGELOG and the changeset advertise
- 2026-10-15T11:47:32Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [DOCFIX]: CHANGELOG.md:236 + .changeset/execute-response-ceiling-and-gate-hardening.md:14: state byRef leaves carry ceiling=<N>; detect via the stable [IRIS-MCP-TRUNCATED prefix
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-13: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-385: [34-6-CR-10] A truncation cut through a surrogate pair emits invalid UTF-8 on the wire
- source: legacy:34.6 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: ApplyOutputCeiling routes every retained-length computation through SurrogateSafeCutLength which backs off one UTF-16 code unit when it would end on an unpaired high surrogate; pinned at ObjectScript level and by gate leg.
- 2026-10-14T10:47:57Z status=resolved-by:34-7-publish-blockers-utf8-budget-build-gate owner=34-6-pre-publish-release-hardening by=migration note=ApplyOutputCeiling routes every retained-length computation through SurrogateSafeCutLength which backs off one UTF-16

### DW-386: [34-6-CR-11] No prepublish gate verifies that the package being published was actually built
- source: legacy:34.6 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: New scripts/lib/dist-freshness.mjs checkDistFresh verifies per-package and self-referentially that dist/ exists, is non-empty and is at least as new as its own src/.
- 2026-10-14T10:47:57Z status=resolved-by:34-7-publish-blockers-utf8-budget-build-gate owner=34-6-pre-publish-release-hardening by=migration note=New scripts/lib/dist-freshness.mjs checkDistFresh verifies per-package and self-referentially that dist/ exists

### DW-387: [34-6-CR-12] Per-package prepublishOnly hooks structurally cannot gate a multi-package release
- source: legacy:34.6 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Publish order client-config, shared, admin, data, dev, interop, ops, all; add a root-level pre-flight release script that runs the full gate set once before pnpm -r publish.
- 2026-10-14T10:47:57Z status=decision-pending owner=burndown by=migration note=call: add a root-level pre-flight release script as the sole supported publish command
- 2026-10-15T02:51:51Z status=routed owner=42-5-release-workflow by=correct-course note=decided D7 (decision-record-2026-10-14): release workflow with root pre-flight script as sole publish command
- 2026-10-21T13:14:16Z occurrence=42-1-pre-publish-package-fixes note=publishing_must_go_through_pnpm:_pnpm_publish_runs_each_prepublishOnly(verify-iris-reachable,prepublish-gate)_which_fails_with_no_IRIS;_only_pnpm_applies_publishConfig.exports_and_rewrites_workspace:*;_direct_npm_publish_ships_dev_exports+workspace:*_deps(42.1_plan_probe;_release_script_owns_both)
- 2026-11-21T00:07:58Z status=resolved-by:42-5-release-workflow by=adjudication note=release.mjs_prepare_runs_every_prepublishOnly_once_armed_before_anything_is_packed;pnpm_packs,npm_uploads_with_provenance_in_dependency_order,stop_at_first_failure;dry_run_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44836664255_prepare_green+rehearse_8_npm_dry-run_publishes_in_order

### DW-388: [34-6-CR-13] verify-iris-reachable.mjs silently falls back to hard-coded local dev credentials when env vars are unset
- source: legacy:34.6 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: On a maintainer machine the gate passes regardless of the intended release target; fail-closed direction preserved; require IRIS_HOST/USERNAME/PASSWORD explicitly at the publish boundary.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=On a maintainer machine the gate passes regardless of the intended release target; fail-closed direction preserved
- 2026-10-15T11:47:32Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [VERIFYSCRIPT]: verify-iris-reachable.mjs:115-121: drop the ?? local-dev defaults; fail closed naming IRIS_HOST/IRIS_USERNAME/IRIS_PASSWORD when unset
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-7: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-389: [34-6-CR-14] Rule #56 enumeration gap: extensions/iris-mcp-launcher is npm-publishable and ungated (unscoped global name, publisher TBD)
- source: legacy:34.6 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 9 non-private publishable manifests not 8; add private:true after confirming vsce package/publish still work; replace the publisher placeholder before any marketplace release.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=9 non-private publishable manifests not 8; add private:true after confirming vsce package/publish still work
- 2026-10-15T02:51:51Z status=routed owner=42-7-vs-code-extension-publish by=correct-course note=decided D5 (decision-record-2026-10-14): project-name publisher on Marketplace + Open VSX; private:true for npm
- 2026-11-21T07:54:04Z status=resolved-by:42-7-vs-code-extension-publish by=adjudication note=publisher_iris-mcp+private:true;non-private-packages_test(red_on_drop_of_private_and_on_a_new_tracked_package.json,QA);dry_run_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44878912402_vsix_publisher_iris-mcp

### DW-390: [34-6-CR-15] The TS tool layer discards byRefTruncated on the error path (execute.ts extracts only truncated)
- source: legacy:34.6 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Command.cls sets it on both error envelopes (confirmed live); extend the error-path extraction and update the README failure-path paragraph.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=Command.cls sets it on both error envelopes (confirmed live); extend the error-path extraction and update the README
- 2026-10-15T11:47:32Z status=wontfix-theoretical by=x0 note=TS error path returns only the error text (execute.ts:1487-1497), never byRefValues, so byRefTruncated would describe absent data; README:1150-1153 truthful; real if failures returned byRefValues

### DW-391: [34-6-CR-16] verify-iris-reachable.mjs aborts with a Windows crash code instead of exiting 1 on the credential-fault path
- source: legacy:34.6 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: process.exit(1) with a live socket triggers UV_HANDLE_CLOSING assertion exit -1073740791; abort() could hang the publish on a WER/AeDebug modal; destroy the agent first.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=process.exit(1) with a live socket triggers UV_HANDLE_CLOSING assertion exit -1073740791
- 2026-10-15T11:47:32Z status=wontfix-accepted by=x0 note=reopen_if=the publish/prepublish gate runs on a Windows host (CI matrix or maintainer) and exits -1073740791; UV_HANDLE_CLOSING abort is Windows-only; maintainer env is macOS and Epic 42 CI targets GitHub-hosted runners

### DW-392: [34-6-CR-17] The byRef budget's central design property has no test; the node-budget test assertion is too loose
- source: legacy:34.6 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: TestByRefValueNodeBudgetTruncatesManySubscripts asserts only <=1000 and >0 though the exact value (999) was known; add a multi-position case.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=TestByRefValueNodeBudgetTruncatesManySubscripts asserts only <=1000 and >0 though the exact value (999) was known
- 2026-10-15T11:47:32Z status=wontfix-theoretical by=x0 note=Shared multi-position byRef budget pinned live by gate leg e-4 (execute-classmethod-epic-gate.test.ts:677-730); loose <=1000 bound (ClassMethodArgsTest.cls:832) still fails over-budget

### DW-393: [34-6-CR-18] ApplyOutputCeiling's pCeiling sentinel accepts the whole negative range, not the documented single -1
- source: legacy:34.6 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Not currently reachable; use If pCeiling = -1 so an arithmetic slip fails loudly instead of silently disabling the ceiling.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=Not currently reachable; use If pCeiling = -1 so an arithmetic slip fails loudly instead of silently disabling
- 2026-10-15T11:47:32Z status=wontfix-theoretical by=x0 note=Every computed budget is clamped >=0 before reaching pCeiling (Utils.cls:502,513,828); only the -1 default is negative; real if a new caller passed unclamped arithmetic

### DW-394: [34-6-CR-19] The changeset marks feat-shaped changes as patch across seven packages
- source: legacy:34.6 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: New response fields and a newly truthy isError are feat-shaped; decide the initial minor/patch boundary before the first publish (free now, uncorrectable afterwards); consider stripping prepublishOnly via publishConfig.
- 2026-10-14T10:47:57Z status=decision-pending owner=burndown by=migration note=human=Project Lead decides the initial minor/patch version boundary before the first npm publish
- 2026-10-15T02:51:51Z status=routed owner=42-1-pre-publish-package-fixes by=correct-course note=decided D2 (decision-record-2026-10-14): align every @iris-mcp/* package at 1.0.0
- 2026-10-18T17:35:49Z occurrence=40-3-testproduction-runs
- 2026-10-21T14:28:59Z status=resolved-by:42-1-pre-publish-package-fixes by=adjudication note=1.0.0_mechanism:major_changeset_template_scripts/release/changeset-1.0.0.md_makes_the_fixed_group_land_on_1.0.0_whatever_the_patch/minor_labels(release-1-0-0-mechanism.test.ts_runs_real_changeset_version_in_a_throwaway);42.6_applies_it

### DW-395: [34-6-CR-20] Documentation and bookkeeping accuracy cluster: (a) error envelope can carry truncated:true for an absent output
- source: legacy:34.6 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Individually trivial but grouped so none is lost; (a) apply the ceiling on the success path only, (b) route three sibling early-returns through a shared helper, (c) drop the live gate from pure-unit tests.
- 2026-10-14T10:47:57Z status=wontfix-accepted owner=34-6-pre-publish-release-hardening by=migration note=reopen_if=an error envelope carries truncated:true with no output, or the pure-unit tests need live IRIS

### DW-396: [34-6-CR2-1] The byRefValues 32768-character budget did not bound byRefValues (subscript KEYS and OREF placeholders emitted free)
- source: legacy:34.6 | severity: high | fix-risk: med | footprint: out-of-footprint
- evidence: BuildByRefNode now charges every emitted piece (OREF placeholder and each subscript key before descending); found independently by all three layers and live probes.
- 2026-10-14T10:47:57Z status=resolved-by:34-6-pre-publish-release-hardening owner=34-6-pre-publish-release-hardening by=migration note=BuildByRefNode now charges every emitted piece (OREF placeholder and each subscript key before descending)

### DW-397: [34-6-CR2-2] Published byRef elision contract was a false dichotomy (tool description and README)
- source: legacy:34.6 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Both surfaces now describe omitted / marker / unmarked prefix; byRefTruncated is the only signal in the unmarked case.
- 2026-10-14T10:47:57Z status=resolved-by:34-6-pre-publish-release-hardening owner=34-6-pre-publish-release-hardening by=migration note=Both surfaces now describe omitted / marker / unmarked prefix; byRefTruncated is the only signal in the unmarked case.

### DW-398: [34-6-CR2-3] Two shipping artifacts still asserted the client-config exclusion that 34-6-CR-1 reversed
- source: legacy:34.6 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: verify-iris-reachable.mjs banner and the changeset paragraph rewritten to state the wiring and why it was reversed.
- 2026-10-14T10:47:57Z status=resolved-by:34-6-pre-publish-release-hardening owner=34-6-pre-publish-release-hardening by=migration note=verify-iris-reachable.mjs banner and the changeset paragraph rewritten to state the wiring and why it was reversed.

### DW-399: [34-6-CR2-4] Ledger row 34-6-CR-8 was STALE-OPEN
- source: legacy:34.6 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Row superseded; tally corrected.
- 2026-10-14T10:47:57Z status=resolved-by:34-6-pre-publish-release-hardening owner=34-6-pre-publish-release-hardening by=migration note=Row superseded; tally corrected.

### DW-400: [34-6-CR2-5] TestByRefValueBudgetExhaustionOmitsRatherThanDestroys' total-across-positions assertion measured one position and could
- source: legacy:34.6 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Assertion now sums the whole serialized byRefValues structure against the documented budget plus a scaffolding allowance.
- 2026-10-14T10:47:57Z status=resolved-by:34-6-pre-publish-release-hardening owner=34-6-pre-publish-release-hardening by=migration note=Assertion now sums the whole serialized byRefValues structure against the documented budget plus a scaffolding

### DW-401: [34-6-CR2-6] The per-field 32768 ceilings do not bound the response
- source: legacy:34.6 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: returnValue, byRefValues and output now share ONE 32768-character response budget spent in the lead-decided order returnValue, byRefValues, output (additive pOutputBudget).
- 2026-10-14T10:47:57Z status=resolved-by:34-7-publish-blockers-utf8-budget-build-gate owner=34-6-pre-publish-release-hardening by=migration note=returnValue, byRefValues and output now share ONE 32768-character response budget spent in the lead-decided order

### DW-402: [34-6-CR2-7] The gate's fixture probe checks only that the fixture CLASS exists, not that it carries this story's methods
- source: legacy:34.6 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: A pre-34.6 fixture copy on an instance would fail closed (the safe direction); add a FixtureVersion() classmethod and treat a mismatch as not deployed.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=A pre-34.6 fixture copy on an instance would fail closed (the safe direction)
- 2026-10-15T11:47:32Z status=wontfix-accepted by=x0 note=reopen_if=a gate run goes red because a stale pre-34.6 ExecuteMCPv2.Tests fixture is deployed and is misdiagnosed as a regression; A pre-34.6 fixture copy fails closed (tests go RED, not skip), the safe direction; Tests.* fixtures are hand-loaded (Rule #39)

### DW-403: [34-6-CR2-8] returnValueTruncated is discarded by the TS error path though the CHANGELOG/changeset advertise it on error envelopes
- source: legacy:34.6 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Same error-path structuredContent shape change as 34-6-CR-15; README already truthful; fold into CR-15.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=Same error-path structuredContent shape change as 34-6-CR-15; README already truthful; fold into CR-15.
- 2026-10-15T11:47:32Z status=wontfix-theoretical by=x0 note=Same shape as DW-390: returnValue is never returned on the TS error path (execute.ts:1487-1497); CHANGELOG:252 describes the REST envelope, which does carry it

### DW-404: [34-6-CR2-9] ApplyOutputCeiling leaves pTruncated UNDEFINED when nothing is truncated
- source: legacy:34.6 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Every current caller pre-initializes; the banner invites the unsafe pattern; Set:'$Data(pTruncated) pTruncated=0 at entry; costs a BOOTSTRAP_VERSION regen.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=Every current caller pre-initializes; the banner invites the unsafe pattern
- 2026-10-15T11:47:32Z status=wontfix-theoretical by=x0 note=All callers pre-initialize the flag (Command.cls:154,358; Utils.cls:679-680,825) before ApplyOutputCeiling (Utils.cls:297-318); real only if a new caller skipped the init

### DW-405: [34-6-CR2-10] BuildByRefNode gained three REQUIRED positional parameters; a pre-34.6 one-argument call dies with <UNDEFINED>
- source: legacy:34.6 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: No known external caller; internal serialization helper not documented as an API; give the three parameters defaults.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=No known external caller; internal serialization helper not documented as an API; give the three parameters defaults.
- 2026-10-15T11:47:32Z status=wontfix-theoretical by=x0 note=BuildByRefNode's only callers are Utils.cls:553,586 (same class, deployed together by bootstrap); real only for an external caller of this undocumented helper

### DW-406: [34-6-CR2-11] Gate leg (e-4) is arithmetically hard-pinned to OUTPUTCEILING = 32768
- source: legacy:34.6 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Any ceiling change turns the leg red for the wrong reason; derive the 20-char remainder from the ceiling in-test.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=Any ceiling change turns the leg red for the wrong reason; derive the 20-char remainder from the ceiling in-test.
- 2026-10-15T11:47:32Z status=wontfix-accepted by=x0 note=reopen_if=ExecuteMCPv2.Utils OUTPUTCEILING (Utils.cls) changes from 32768; Leg e-4 hard-codes CEILING=32768 (execute-classmethod-epic-gate.test.ts:686); a ceiling change turns it RED (fail-closed), never vacuously green

### DW-407: [34-6-CR2-12] expect(structuredContent).toEqual(parsed) is tautological at every new zero-result-guard call site
- source: legacy:34.6 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Both sides originate from the same literal in zeroResultGuardResponse; sibling assertions carry the weight; assert total === 0 and error directly.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=Both sides originate from the same literal in zeroResultGuardResponse; sibling assertions carry the weight
- 2026-10-15T11:47:32Z status=wontfix-theoretical by=x0 note=9 toEqual(parsed) sites in execute.test.ts are tautological but sibling total/error assertions carry the weight; real only if those siblings were removed

### DW-408: [34-6-CR2-13] Two shipped %UnitTest doc comments still encode the pre-fix mental model
- source: legacy:34.6 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Comment-only; assertions are correct and green; rewrite or delete the stale sentence.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=Comment-only; assertions are correct and green; rewrite or delete the stale sentence.
- 2026-10-15T11:47:32Z status=wontfix-theoretical by=x0 note=Comment-only in ExecuteMCPv2.Tests (assertions correct, green); the two sites were never recorded in ledger or story file; real only if a dev acted on the stale sentence

### DW-409: [34-6-CR2-14] The 'identical existing convention' reuse claim behind fixtureIsDeployed's 404 discriminator does not hold
- source: legacy:34.6 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Behavior is correct and arguably better; only the justifying comment is wrong (Rules #47/#16); name the one real precedent and the deliberate 403 divergence.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=Behavior is correct and arguably better; only the justifying comment is wrong (Rules #47/#16)
- 2026-10-15T11:47:33Z status=wontfix-theoretical by=x0 note=Comment-only (execute-classmethod-epic-gate.test.ts:105-108); behavior correct and red-proven; real only if someone aligned the code to the false precedent

### DW-410: [34-6-CR2-15] QA Results' Rule #38 doc-surface tally overcounts (root README documents the ceiling nowhere)
- source: legacy:34.6 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: AC 34.6.1's 'and in the README' is satisfied by the package README; claim defect only; correct the 'x2' in the story's QA Results.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=AC 34.6.1's 'and in the README' is satisfied by the package README; claim defect
- 2026-10-15T11:47:33Z status=wontfix-theoretical by=x0 note=Closed Story 34.6 QA record tally only; AC 34.6.1 satisfied by the package README; no code or doc consumer; real only if a later gate re-read the tally

### DW-411: [34-7-QA-1] The shared budget reduces but does not restore the 50,031-character safety margin for metacharacter-heavy content
- source: legacy:34.7 | severity: med | fix-risk: high | footprint: out-of-footprint
- evidence: 98,410 raw chars confirmed accurate but not the true ceiling; closing it needs measuring/truncating against SERIALIZED size (re-serialize pass or a 6x escape-cost multiplier).
- 2026-10-14T10:47:57Z status=decision-pending owner=burndown by=migration note=call: bound by serialized size (6x escape cost) or document the raw-char budget; pre-publish contract change
- 2026-10-15T11:47:33Z status=wontfix-accepted by=x0 note=decided=orchestrator(Lead-away) reopen_if=a client reports a diverted or failed iris_execute_* response for metacharacter-heavy output (serialized body >50,031 chars); raw-char budget documented everywhere (README:1028-1051, execute.ts:54-61,1364-1368, CHANGELOG:340-347). Alt: serialized-size bound (6x escape multiplier), high fix-risk

### DW-412: [34-7-CR-1] SurrogateSafeCutLength backs off exactly ONE code unit with no re-check (adjacent malformed high surrogates)
- source: legacy:34.7 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: The lone surrogate pre-exists in the source data; well-formed input is fully correct; convert the If to a While and add an adjacent-high-surrogate fixture.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=The lone surrogate pre-exists in the source data; well-formed input is fully correct
- 2026-10-15T11:47:33Z status=wontfix-theoretical by=x0 note=Adjacent unpaired high surrogates mean the SOURCE is already invalid UTF-16 (WTF-8 regardless of the cut); well-formed input fully handled (Utils.cls:337-347)

### DW-413: [34-7-CR-2] checkDistFresh skips unless files contains the EXACT string 'dist' (dist/, dist/**, ./dist, absent files silently skip)
- source: legacy:34.7 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Fail-open where the gate matters; mechanically verified not present today (all 7 dist-declaring packages use the exact string).
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=Fail-open where the gate matters; mechanically verified not present today
- 2026-10-15T11:47:33Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [DISTFRESH]: dist-freshness.mjs: accept dist, dist/, ./dist, dist/** (normalized) instead of files.includes('dist')
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-5: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-414: [34-7-CR-3] checkDistFresh JSDoc promises it never throws but JSON.parse/readdirSync throw on malformed package.json or a dist file
- source: legacy:34.7 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Exit code is still non-zero so publish aborts; only the promised message shape is false; wrap in try/catch or correct the JSDoc.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=Exit code is still non-zero so publish aborts; only the promised message shape is false
- 2026-10-15T11:47:33Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [DISTFRESH]: Wrap JSON.parse/readdirSync/statSync in try/catch returning {ok:false,reason} as the JSDoc promises
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-5: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-415: [34-7-CR-4] newestMtimeMs handles only isDirectory()/isFile() so a symlinked file under src/ is skipped (stale dist can pass)
- source: legacy:34.7 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: No symlinks in the repo today; add an else branch that stats symlinks or fail closed on an unexpected entry type.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=No symlinks in the repo today; add an else branch that stats symlinks or fail closed on an unexpected entry type.
- 2026-10-15T11:47:33Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [DISTFRESH]: newestMtimeMs: add an else branch that statSync()s (follows) symlinks, or fail closed on an unexpected entry type
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-5: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-416: [34-7-CR-5] No clock-skew guard in checkDistFresh: a future-mtime dist file makes every src edit compare older
- source: legacy:34.7 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Requires an unusual filesystem/clock state; add a distNewest > Date.now()+tolerance check failing closed.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=Requires an unusual filesystem/clock state; add a distNewest > Date.now()+tolerance check failing closed.
- 2026-10-15T11:47:33Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [DISTFRESH]: Fail closed when distNewest > Date.now() + tolerance (clock skew)
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-5: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-417: [34-7-CR-6] The dist-freshness gate never verifies the declared entry points (main/module/exports/bin) exist inside dist
- source: legacy:34.7 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: The fully-empty-dist case IS caught (verified live); one stray recent file satisfies the other checks; existsSync each declared entry point.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=The fully-empty-dist case IS caught (verified live); one stray recent file satisfies the other checks
- 2026-10-15T11:47:33Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [DISTFRESH]: existsSync each declared main/module/exports/bin target inside dist
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-5: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-418: [34-7-CR-7] Freshness is per-package src vs own dist only, so cross-package staleness (rebuilt shared, stale dev) is invisible
- source: legacy:34.7 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: A full pnpm turbo run build before publish (the documented flow) avoids it; include workspace-dependency dist mtimes or delegate to turbo's cache state.
- 2026-10-14T10:47:57Z status=wontfix-accepted owner=34-7-publish-blockers-utf8-budget-build-gate by=migration note=reopen_if=a release ships a stale embedded BOOTSTRAP_VERSION after rebuilding only shared

### DW-419: [34-7-CR-8] Epic-gate leg (e-5) works only because of cut-position parity (32768-41 = 32727 is odd)
- source: legacy:34.7 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Currently effective (reviewer mutation run reproduced the defect through this leg); assert the cut lands on a high surrogate or drive both parities; correct the false comment.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=Currently effective (reviewer mutation run reproduced the defect through this leg)
- 2026-10-15T11:47:33Z status=wontfix-accepted by=x0 note=reopen_if=OUTPUTCEILING or the [IRIS-MCP-TRUNCATED ceiling=Nchars] marker length changes (re-derive legs e-4/e-5 then); Leg e-5's cut parity (32768-41 odd) exercises the backoff today (reviewer mutation reproduced the defect); its 'regardless of arithmetic' comment overclaims

### DW-420: [34-7-CR-9] The ONE 32768-char shared budget is not a hard bound on total RAW response: BuildByRefNode does not charge ~30 KB of per-node
- source: legacy:34.7 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Pre-existing 34.6 behavior documented at the method banner; the 1000-node ceiling bounds it deterministically; charge scaffolding or state the +30 KB residue in docs.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=Pre-existing 34.6 behavior documented at the method banner; the 1000-node ceiling bounds it deterministically
- 2026-10-15T11:47:33Z status=by-design by=x0 note=Story 34.7 decision: per-node scaffolding bounded by the 1000-node ceiling, documented at every site (README:1112, CHANGELOG:277-279, Utils.cls:452)

### DW-421: [34-8-CR-1] The UTF-8 request-body decode is unconditional and never consults %request.CharSet
- source: legacy:34.8 | severity: med | fix-risk: high | footprint: out-of-footprint
- evidence: No client in this suite sends a charset parameter (CharSet empty for every real call); adding negotiation hours before first publish adds an untested path; translate when CharSet names a non-UTF-8 charset.
- 2026-10-14T10:47:57Z status=decision-pending owner=burndown by=migration note=call: honor non-UTF-8 %request.CharSet now, or wait for beta evidence (retro trigger)
- 2026-10-15T11:47:33Z status=wontfix-accepted by=x0 note=decided=orchestrator(Lead-away) reopen_if=a caller other than IrisHttpClient is supported for /api/executemcp/v2, or a request with a non-UTF-8 %request.CharSet is observed; sole client of /api/executemcp/v2 is IrisHttpClient: JSON.stringify body, application/json, fetch encodes UTF-8 (http-client.ts:330); beta users still use it. Alt: honor CharSet

### DW-422: [34-8-CR-2] No end-to-end test crosses the production 1,000,000-char decode chunk boundary
- source: legacy:34.8 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Largest HTTP test body is ~5,400 raw bytes (0.5% of UTF8CHUNKSIZE); reviewer exercised 4.5 MB and 11.25 MB and found exact; add a >1 MB non-ASCII round-trip test.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=Largest HTTP test body is ~5,400 raw bytes (0.5% of UTF8CHUNKSIZE)
- 2026-10-15T11:47:33Z status=wontfix-theoretical by=x0 note=DecodeUtf8Stream is chunk-size-parameterized and swept at small sizes + large body (Utf8DecodeTest.cls:167-226,397); 4.5/11.25MB live exact; real if HTTP framing depended on chunk size

### DW-423: [34-8-CR-3] GetMimeData('BODY') branch is decoded unconditionally though the story's own probe proves it is never reached
- source: legacy:34.8 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Unreachable for this project's application/json POSTs (mimeIsObject=0 on every call); a multipart part carries its own CharSet; Rule #54 shape; drop the decode or consult the part CharSet.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=Unreachable for this project's application/json POSTs (mimeIsObject=0 on every call)
- 2026-10-15T11:47:33Z status=wontfix-theoretical by=x0 note=GetMimeData('BODY') unreachable for application/json POSTs (probe 2026-08-16, Utils.cls:1118-1120); IrisHttpClient never sends multipart; real if multipart bodies were supported

### DW-424: [34-8-CR-4] A CESU-8/WTF-8 surrogate PAIR decodes differently depending on chunk alignment
- source: legacy:34.8 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Malformed input only; both outcomes are valid UTF-8 on the wire; decide and document one disposition and pin at two chunk alignments.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=Malformed input only; both outcomes are valid UTF-8 on the wire; decide and document one disposition and pin at two
- 2026-10-15T11:47:33Z status=wontfix-theoretical by=x0 note=Malformed CESU-8/WTF-8 input only; IrisHttpClient emits well-formed UTF-8; both outcomes are valid UTF-8; real if a non-IrisHttpClient caller were supported

### DW-425: [34-8-CR-5] The request body is materialized a SECOND time in IRISTEMP with no size guard (peak temp usage roughly doubles)
- source: legacy:34.8 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Inherent to the decode design; measured modest (11.25 MB in 0.785s); a ceiling is a product decision; check tStream.Size against a documented maximum if wanted.
- 2026-10-14T10:47:57Z status=decision-pending owner=burndown by=migration note=call: set a documented max body size for the IRISTEMP decode copy, or accept the doubling
- 2026-10-15T11:47:33Z status=wontfix-accepted by=x0 note=decided=orchestrator(Lead-away) reopen_if=an IRISTEMP growth or <STORE> incident, or a request body >50MB, is reported against /api/executemcp/v2; doubling measured modest (11.25MB in 0.785s); a ceiling is a new limit on doc_put/load bodies. Alt: documented max body size checked via tStream.Size

### DW-426: [34-8-CR-6] The malformed-byte candidate set is closed by example, not stated exhaustive (Rule #56)
- source: legacy:34.8 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Reviewer probed F5/F8/FF/above-U+10FFFF/ED BF BF live and found CLEAN; state the set exhaustive as of the probe date and pin F5-FF and above-U+10FFFF fixtures.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=Reviewer probed F5/F8/FF/above-U+10FFFF/ED BF BF live and found CLEAN
- 2026-10-15T11:47:33Z status=wontfix-accepted by=x0 note=reopen_if=DecodeUtf8Stream or SanitizeUnpairedSurrogates (Utils.cls) is modified - add the F5-FF and above-U+10FFFF pins in that change; Reviewer probed F5/F8/FF/above-U+10FFFF/ED BF BF live and found clean

### DW-427: [34-8-CR-7] cycle-log-epic-34.md line 90 carries an impossible timestamp 2026-08-16T25:00:00Z in a machine-parsed TSV
- source: legacy:34.8 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Pure metadata owned by the Project Lead; suggested correction 2026-08-17T01:00:00Z plus a timestamp format check.
- 2026-10-14T10:47:57Z status=routed owner=burndown by=migration note=Pure metadata owned by the Project Lead; suggested correction 2026-08-17T01:00:00Z plus a timestamp format check.
- 2026-10-15T11:47:33Z status=wontfix-theoretical by=x0 note=Still cycle-log-epic-34.md:90 (and :91 spawn_at T25:05); Epic 34 closed so never resume-parsed; telemetry gate reads only model_tier_checkpoint rows; true times unknowable

### DW-428: [35-SWEEP-1] iris_production_item:set can never succeed
- source: legacy:unknown | severity: high | fix-risk: med | footprint: out-of-footprint
- evidence: set resolves the item by the full composite key via LoadFromClass, OpenId, FindItemByConfigName like add/remove; lead-verified LIVE on the real endpoint.
- 2026-10-14T10:47:57Z status=resolved-by:35-1-production-item-set-composite-key owner=burndown by=migration note=set resolves the item by the full composite key via LoadFromClass, OpenId, FindItemByConfigName like add/remove

### DW-429: [35-SWEEP-2] iris_analytics_cubes:build returns unparseable non-JSON
- source: legacy:unknown | severity: high | fix-risk: med | footprint: out-of-footprint
- evidence: CubeAction build wraps %BuildCube in the Command.cls null-device redirect (mnemonic on a throw-away device, unconditional restore, one render); mutation-verified on the RAW HTTP wire; error and success paths proven live.
- 2026-10-14T10:47:57Z status=resolved-by:35-2-analytics-cubes-build-device-output owner=burndown by=migration note=CubeAction build wraps %BuildCube in the Command.cls null-device redirect

### DW-430: [35-SWEEP-3] Localized error prefixes come from an unpinned request locale (Accept-Language never set; * resolves to the araw locale)
- source: legacy:unknown | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: IrisHttpClient.executeFetch sends an explicit operator-overridable Accept-Language (IRIS_ACCEPT_LANGUAGE, default en-US,en;q=0.9) on every request; exactly one fetch( exists in runtime source.
- 2026-10-14T10:47:57Z status=resolved-by:35-3-pin-request-locale-error-text owner=burndown by=migration note=IrisHttpClient.executeFetch sends an explicit operator-overridable Accept-Language

### DW-431: [35-SWEEP-4] iris_resource_manage:listPrivileges is unbounded (grantee _SYSTEM returns 15,341 rows / 2.9 MB)
- source: legacy:unknown | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: SqlPrivilegeList bounds both materialization loops with a maxRows cap (default 100, max 1000) and omits the %All-derived cross-product via the Rule #6 exact-piece check.
- 2026-10-14T10:47:57Z status=resolved-by:35-4-bound-list-privileges owner=burndown by=migration note=SqlPrivilegeList bounds both materialization loops with a maxRows cap

### DW-432: [35-SWEEP-5] DocDB tool family (4 tools) is dead on a default IRIS install (%Service_DocDB disabled; bare ERROR #822 Access Denied)
- source: legacy:unknown | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: All four DocDB tools translate the disabled-%Service_DocDB failure into an actionable error naming the cause and both remedy routes (Management Portal; iris_service_manage enable with its governance override example).
- 2026-10-14T10:47:57Z status=resolved-by:35-7-docdb-prerequisite-error-and-docs owner=burndown by=migration note=All four DocDB tools translate the disabled-%Service_DocDB failure into an actionable error naming the cause and both

### DW-433: [35-SWEEP-6] iris_oauth_manage client-create leaks a raw <PARAMETER> (serverName not validated against a real server definition)
- source: legacy:unknown | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Premise corrected: RegisterClient is 1-arg on this instance so the old 2-arg call died on ARITY before any server lookup (client-create never worked); client-create branch fixed.
- 2026-10-14T10:47:57Z status=resolved-by:35-5-validate-before-delegating-oauth-restname owner=burndown by=migration note=Premise corrected: RegisterClient is 1-arg on this instance so the old 2-arg call died on ARITY before any server

### DW-434: [35-SWEEP-7] iris_interop_rest rejects its own documented example name '/myapi' (package-name validator)
- source: legacy:unknown | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: name description now states the package-name contract (e.g. MyApi) validated via $ZNAME(name,4) with /myapi documented as the rejected form; interop README example corrected.
- 2026-10-14T10:47:57Z status=resolved-by:35-5-validate-before-delegating-oauth-restname owner=burndown by=migration note=name description now states the package-name contract (e.g. MyApi) validated via $ZNAME(name,4) with /myapi

### DW-435: [35-SWEEP-8] iris_doc_xml_export:import reports success but does not compile (action/xml/load loads without compiling)
- source: legacy:unknown | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Additive compile parameter (default false) plus optional flags mirroring iris_doc_load; live-probed that Atelier action/xml/load accepts a native flags param.
- 2026-10-14T10:47:57Z status=resolved-by:35-6-xml-import-compile-and-legacy-rest-get owner=burndown by=migration note=Additive compile parameter (default false) plus optional flags mirroring iris_doc_load

### DW-436: [35-SWEEP-9] iris_rest_manage:get fails misleadingly (404 'Check the IRIS web server configuration') on legacy apps that list scope:all
- source: legacy:unknown | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: On a Mgmnt API 404 (matched by HTTP status) get falls back to the legacy webapp list via fetchLegacyApps and returns {name, dispatchClass, namespace, swaggerSpec:null, explanation}.
- 2026-10-14T10:47:57Z status=resolved-by:35-6-xml-import-compile-and-legacy-rest-get owner=burndown by=migration note=On a Mgmnt API 404 (matched by HTTP status) get falls back to the legacy webapp list via fetchLegacyApps and returns

### DW-437: [L34.retro7-1-sc4-merge-epic34] Epic 34 retro #1: SC-4 merge epic34 into the feature branch (prerequisite for beta)
- source: legacy:34.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Merge landed 2026-08-17 as 6fe1763; this IS AC 35.0.2, re-verified; no carry.
- 2026-10-14T10:47:58Z status=resolved-by:unknown owner=34-0-epic-33-deferred-cleanup by=migration note=Merge landed 2026-08-17 as 6fe1763; this IS AC 35.0.2, re-verified; no carry.

### DW-438: [L34.retro7-2-decide-beta-visible-branch] Epic 34 retro #2: decide the beta-visible branch
- source: legacy:34.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: The beta-visible branch question was resolved when wave-4 reached main (60be515).
- 2026-10-14T10:47:58Z status=resolved-by:unknown owner=34-0-epic-33-deferred-cleanup by=migration note=The beta-visible branch question was resolved when wave-4 reached main (60be515).

### DW-439: [L34.retro7-3-beta-distribution] Epic 34 retro #3: beta distribution to the test group (git clone + build; plain hand-off)
- source: legacy:34.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Gated on Epic 35 completing (Stories 35.1-35.8 make the hand-off safe); jointly blocked with #2.
- 2026-10-14T10:47:58Z status=decision-pending owner=burndown by=migration note=human=Project Lead runs the beta distribution to the test group
- 2026-10-15T02:51:51Z status=dropped by=correct-course note=not pipeline work - human action complete: git-clone beta ran by 2026-09-11 (epic-36-retro-2026-09-11.md:62-63); public beta declined by D2 (decision-record-2026-10-14)

### DW-440: [L33.retro4-3-kimi-code-vscode-extension-half] Epic 33 retro section 4 #3: Kimi Code VS Code extension half
- source: legacy:33.4 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Requires the Kimi Code extension installed; unchanged since the Epic 33 retro.
- 2026-10-14T10:47:58Z status=decision-pending owner=burndown by=migration note=human=verify the Kimi Code VS Code extension half with the extension installed
- 2026-10-15T11:47:33Z status=routed owner=42-9-install-docs-and-client-re-certification by=x0 note=decided=orchestrator(Lead-away) owned by named story (orchestrator decision 2): AC 42.9.2 re-certifies every adapter on published 1.0.0 and marks human-only rows with the date - this row. Alt: wontfix-accepted until someone installs the extension
- 2026-11-22T02:25:58Z status=resolved-by:42-9-install-docs-and-client-re-certification owner=42-9-install-docs-and-client-re-certification by=lead note=per the routing (orchestrator decision 2): AC 42.9.2 marks the Kimi Code VS Code extension half human-only with a date - recorded in certification-results.json (kimi-code humanOnly markedOn 2026-11-21) and rendered in the table; the person-run check stays a dated human-only row

### DW-441: [L33.retro4-4-post-publish-recertification] Epic 33 retro section 4 #4: post-publish re-certification
- source: legacy:33.4 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Deliberately re-sequenced behind beta; blocked on the Epic 33 publish decision (section 4 #1).
- 2026-10-14T10:47:58Z status=decision-pending owner=burndown by=migration note=human=re-run client certification after the npm publish happens
- 2026-10-15T02:51:51Z status=routed owner=42-9-install-docs-and-client-re-certification by=correct-course note=decided (decision-record-2026-10-14 story 8); human-only client rows recorded as such
- 2026-11-22T02:25:58Z status=resolved-by:42-9-install-docs-and-client-re-certification owner=42-9-install-docs-and-client-re-certification by=lead note=lead re-certification 2026-11-22 against published @iris-mcp/dev@1 -> 1.1.0 on a harness throwaway IRIS for Health under a scratch HOME: claude-code (claude mcp list Connected), vscode and cline (file-level) certified-live with against recorded; engine-path byte-exact restore; table regenerated; human-only rows recorded (2026-11-21)

### DW-442: [L33.retro4-6-find-a-copilot-user] Epic 33 retro section 4 #6: find a Copilot user
- source: legacy:33.4 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Needs a consenting GitHub Copilot user; same class of blocker as section 4 #3; recorded for Rule #56 enumeration completeness.
- 2026-10-14T10:47:58Z status=decision-pending owner=burndown by=migration note=human=find a consenting GitHub Copilot user to verify the launcher in Copilot Chat
- 2026-10-15T11:47:33Z status=routed owner=42-9-install-docs-and-client-re-certification by=x0 note=decided=orchestrator(Lead-away) owned by named story (orchestrator decision 2): AC 42.9.2 marks the Copilot Chat row human-only with a date during post-publish re-certification. Alt: wontfix-accepted until a consenting Copilot user exists
- 2026-11-22T02:25:58Z status=resolved-by:42-9-install-docs-and-client-re-certification owner=42-9-install-docs-and-client-re-certification by=lead note=per the routing (orchestrator decision 2): the Copilot Chat row is marked human-only with a date (vscode humanOnly markedOn 2026-11-21) after the 2026-11-22 file-level re-certification on 1.1.0; the person-run check (install the v1.1.0 GitHub Release vsix, Copilot agent mode lists iris_* tools, one read call) is raised with the Planner for the owner

### DW-443: [35-0-CR-1] Publish-time gates are wired to prepublishOnly only - nothing on prepack/prepare
- source: legacy:35.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Correctly inert for a git clone + build beta hand-off; add the gates to prepack/prepare and prove the gate RED on the tarball path specifically (Rule #59).
- 2026-10-14T10:47:58Z status=routed owner=burndown by=migration note=Correctly inert for a git clone + build beta hand-off; add the gates to prepack/prepare and prove the gate RED
- 2026-10-15T02:51:51Z status=routed owner=42-3-ci-workflow by=correct-course note=D7 (decision-record-2026-10-14): CI gates; prove RED on the tarball path (Rule #59)
- 2026-10-22T10:02:10Z status=resolved-by:42-3-ci-workflow by=adjudication note=CI_is_the_publish-time_gate(decision_57):package_job_needs_gates+throwaway;CI_runs_every_prepublishOnly_armed;red_on_the_tarball_path:roster_branch_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/39753197961_prepublish-admin_red,package_skipped;package_branch_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/39753202734_only_package_red_at_smoke

### DW-444: [35-1-DEV-1] The full parallel turbo run build test lint is not reliably green in this dev environment
- source: legacy:35.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: A/B git stash isolation proves the failures exist at the pre-story baseline; consistent with env-var/port contention among concurrently spawned real-server test processes.
- 2026-10-14T10:47:58Z status=routed owner=burndown by=migration note=A/B git stash isolation proves the failures exist at the pre-story baseline
- 2026-10-15T11:47:33Z status=wontfix-accepted by=x0 note=reopen_if=a clean-tree pnpm turbo run build test lint fails twice in a row locally, or the Story 42.3 CI gates job fails on a rerun of an unchanged commit; Env/port contention among concurrently spawned real-server tests; A/B stash shows it pre-existing; not reproducible read-only here
- 2026-10-16T17:57:29Z occurrence=38-7-epic-38-burn-down
- 2026-10-16T17:57:29Z note=38.7: the repo-root turbo run test still runs the dev and all vitest suites concurrently, so their live gates can overlap on the shared instance even though @iris-mcp/all is now serial; same reopen_if

### DW-445: [35-1-CR-1] A config item whose host ClassName no longer resolves to a business type is UNREACHABLE through set and remove
- source: legacy:35.1 | severity: high | fix-risk: med | footprint: out-of-footprint
- evidence: Composite-key fallback (two-arg NameExists + tProd.Items lookup) in both set and remove; live-probed incl. the swizzle trap; mutation-verified RED/GREEN over real HTTP; ExecuteMCPv2.Tests 399/399.
- 2026-10-14T10:47:58Z status=resolved-by:35-1-production-item-set-composite-key owner=35-1-production-item-set-composite-key by=migration note=Composite-key fallback (two-arg NameExists + tProd.Items lookup) in both set and remove

### DW-446: [35-1-CR-2] FindItemByConfigName's Output %Status is captured into tFindStatus and never read
- source: legacy:35.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Rule #9 violation, but the library also returns an error status for ordinary absence so naive propagation would replace the pinned AC 35.1.3 text; inspect error codes and AppendStatus for others.
- 2026-10-14T10:47:58Z status=routed owner=burndown by=migration note=Rule #9 violation, but the library also returns an error status for ordinary absence so naive propagation would
- 2026-10-15T11:47:33Z status=wontfix-accepted by=x0 note=reopen_if=a user reports a misleading 'not found' from set/remove for a '|'/'||'-qualified itemName or during an SQL fault; Still unread by design (Interop.cls:546-585 in-code note); only the SQL-fault and '|'/'||'-qualified-name cases get a generic not-found; still an error, no wrong write

### DW-447: [35-1-CR-3] set is governance-grandfathered/always-enabled but Story 35.1 escalated it to a durable rewrite of the production CLASS source
- source: legacy:35.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: add/remove do the same class of write and are mutates:write default-disabled; re-classifying a grandfathered action is a product decision above a review's authority.
- 2026-10-14T10:47:58Z status=decision-pending owner=burndown by=migration note=call: ratify set as an always-enabled XData write, or add a separate opt-in gate for that half
- 2026-10-15T11:47:33Z status=by-design by=x0 note=decided=orchestrator(Lead-away) set stays grandfathered (Rule #23) but is classified write (baseline-classifications.ts:172) so read-only blocks it; 35.1 made it durable as advertised. Alt: separate opt-in gate

### DW-448: [35-1-CR-4] Whole-production read-modify-write with no lock: concurrent set/add/remove silently lose updates
- source: legacy:35.1 | severity: med | fix-risk: high | footprint: out-of-footprint
- evidence: LoadFromClass -> OpenId -> mutate -> SaveToClass with no LOCK; pre-existing shape inherited from add/remove, window wider now that ungated set shares it; add a bounded LOCK around the span.
- 2026-10-14T10:47:58Z status=routed owner=burndown by=migration note=LoadFromClass -> OpenId -> mutate -> SaveToClass with no LOCK; pre-existing shape inherited from add/remove
- 2026-10-15T11:47:33Z status=wontfix-accepted by=x0 note=reopen_if=a lost update under concurrent iris_production_item set/add/remove on one production is observed or reported; cut from 38.0 by orchestrator; No LOCK (Interop.cls:523-649,749-822,855-895); parallel agent tool calls on one production silently lose an update; lock leak in a reused CSP job is the risk

### DW-449: [35-1-CR-5] Intra-production duplicate item names resolve silently to a preference-ranked first match
- source: legacy:35.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: AC 35.1.3 closed only the cross-production dimension; needs a product decision (reject as ambiguous vs expose a comment qualifier) plus schema/doc change.
- 2026-10-14T10:47:58Z status=decision-pending owner=burndown by=migration note=call: reject duplicate item names as ambiguous, or expose a comment qualifier parameter
- 2026-10-15T11:47:33Z status=by-design by=x0 note=decided=orchestrator(Lead-away) preference-ranked first match is FindItemByConfigName's own platform resolution (Interop.cls:547); add blocks new dups. Alt: reject as ambiguous or accept an Item|Class qualifier

### DW-450: [35-1-CR-6] get with production omitted still returns an arbitrary row and never echoes the resolved production
- source: legacy:35.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Omitted-production path left byte-identical under Rule #19 and disclosed in docs; preferred fix: add production to the get response envelope (additive).
- 2026-10-14T10:47:58Z status=routed owner=burndown by=migration note=Omitted-production path left byte-identical under Rule #19 and disclosed in docs
- 2026-10-15T11:47:33Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [PRODITEM]: Add Production to the get SELECT and echo production in the get response (Interop.cls:438,463-474); additive; TS + live test
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-10: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-451: [35-1-CR-7] No gate asserts the fixture production classes are byte-identical to their checked-in .cls after a suite run (Rule #58)
- source: legacy:35.1 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: RestoreFixtureBaseline restores values then SaveToClass re-serializes the XData; verified byte-identical now; add a post-suite comparison against iris_doc_get.
- 2026-10-14T10:47:58Z status=routed owner=burndown by=migration note=RestoreFixtureBaseline restores values then SaveToClass re-serializes the XData; verified byte-identical now
- 2026-10-15T11:47:34Z status=wontfix-accepted by=x0 note=reopen_if=git diff shows a change after exporting the InteropCompositeKeyFixtureProd*/InteropUnresolvableHostFixtureProd classes from the server post-suite; Fixture XData verified byte-identical after a suite run at Story 35.1

### DW-452: [35-1-CR-8] get and set may disagree on production-name matching semantics for a non-exact-case name (SQL collation vs dictionary ID lookup)
- source: legacy:35.1 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Same get/set disagreement family as 35-1-CR-6; set matches the add/remove idiom; pin with a differently-cased test then normalize across set/get/add/remove together.
- 2026-10-14T10:47:58Z status=routed owner=burndown by=migration note=Same get/set disagreement family as 35-1-CR-6; set matches the add/remove idiom
- 2026-10-15T11:47:34Z status=wontfix-theoretical by=x0 note=Production names are case-sensitive class names: a mis-cased set gets a clear not-found while get's SQL collation is lenient; no wrong-target write; real if two productions differed only by case

### DW-453: [35-2-DEV-1] ExecuteMCPv2.REST.UnitTest.RunTests() binds its I/O-redirect mnemonic on $IO itself instead of a throw-away null device
- source: legacy:35.2 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: The exact pattern Command.cls's historical >8KB bug documents; out of Story 35.2's Analytics-only scope; apply the null-device discipline and live-reproduce the RED oracle first (Rule #59).
- 2026-10-14T10:47:58Z status=routed owner=burndown by=migration note=The exact pattern Command.cls's historical >8KB bug documents; out of Story 35.2's Analytics-only scope
- 2026-10-15T11:47:34Z status=routed owner=40-1-line-coverage-probe-and-engine by=x0 note=owned by named story (orchestrator decision 2): UnitTest.cls:80-96 still binds the mnemonic on tInitIO, but POST /tests has no tool caller today; AC 40.1.2 + 40.1.4 choose and own that route for coverage
- 2026-10-18T07:31:54Z status=wontfix-accepted by=adjudication note=decision 40: coverage uses its own job-owned /dev/test/coverage routes and never calls RunTests; POST /tests keeps no tool caller and its class comment says so; RunTests code byte-identical; reopen_if=a tool caller is added for POST /tests, or a direct caller reports a truncated or mis-routed response from it

### DW-454: [35-2-CR-4] %BuildCube's narration is captured in full into %ExecuteMCPOutput (O(n^2) wstr) and then discarded; the obvious fix is forbidden
- source: legacy:35.2 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Cost real but bounded and negligible on observed builds; pVerbose=0 would destroy the gate's oracle; bound the capture at the sink while keeping pVerbose=1.
- 2026-10-14T10:47:58Z status=decision-pending owner=burndown by=migration note=call: bound the %BuildCube capture at the sink without losing the gate oracle, or accept O(n^2) narration
- 2026-10-15T11:47:34Z status=wontfix-accepted by=x0 note=decided=orchestrator(Lead-away) reopen_if=an iris_analytics_cubes:build is reported slow vs a terminal %BuildCube, or hits <MAXSTRING>/<STORE> in %ExecuteMCPOutput; cost bounded and negligible on observed builds; pVerbose=0 would destroy the gate oracle. Alt: bound the capture at the sink while keeping pVerbose=1

### DW-455: [35-2-CR-5] Redirect-restore sequence has two failure shapes in BOTH Command.cls and Analytics.cls
- source: legacy:35.2 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Inherited verbatim from Command.cls per AC 35.2.2 ('do not invent a mechanism'); fix in ONE cross-cutting story touching Command, Analytics and UnitTest (see 35-2-DEV-1).
- 2026-10-14T10:47:58Z status=routed owner=burndown by=migration note=Inherited verbatim from Command.cls per AC 35.2.2 ('do not invent a mechanism')
- 2026-10-15T11:47:34Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [REDIRECT]: Replace Analytics.cls:272-274 and :323-325 restore sequences with Command.cls TeardownRedirect(tInitIO,tNull)
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-8: Analytics.cls restores through Command.cls TeardownRedirect; BOOTSTRAP_VERSION 2159ec9e6f69 -> 3af8ca401e7c; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-456: [35-2-CR-6] AC 35.2.4's device-write audit is incomplete (Rule #56): grepping ReDirectIO cannot find APIs that write to the current device
- source: legacy:35.2 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Assessing ExternalThaw needs a real backup thaw on the shared dev instance; re-run by enumerating every external API call in the 17 REST classes and checking FormalSpec for verbosity/quiet parameters.
- 2026-10-14T10:47:58Z status=routed owner=burndown by=migration note=Assessing ExternalThaw needs a real backup thaw on the shared dev instance
- 2026-10-15T11:47:34Z status=wontfix-accepted by=x0 note=reopen_if=any REST handler returns a non-JSON or corrupted envelope traceable to an external API writing to the current device; Completing the audit needs a real backup thaw on the shared instance (forbidden); no stray device write observed

### DW-457: [35-2-CR-7] The SUCCESS path of iris_analytics_cubes:build has no permanent automated coverage (proven live twice, never re-proven)
- source: legacy:35.2 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Documented trade-off: a real DeepSee cube per default-suite run is a heavy dependency; add a success leg behind the availability probe if a DeepSee fixture is ever created.
- 2026-10-14T10:47:58Z status=routed owner=burndown by=migration note=Documented trade-off: a real DeepSee cube per default-suite run is a heavy dependency
- 2026-10-15T11:47:34Z status=wontfix-accepted by=x0 note=reopen_if=a DeepSee fixture cube is added to the repo, or a cube-build regression is reported; Success path proven live twice; a real DeepSee cube per default-suite run is a heavy dependency

### DW-458: [35-1-CR-21] enable/disable cannot reach an item whose host ClassName no longer resolves (Ens.Director.EnableConfigItem skips it)
- source: legacy:35.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Arguably correct (enabling a nonexistent class is meaningless) and the repair path now exists (set a valid className first); decide to document 'repair className first' or add a production parameter and a targeted error.
- 2026-10-14T10:47:58Z status=decision-pending owner=burndown by=migration note=call: document 'repair className first, then enable', or add a production param plus a targeted error
- 2026-10-15T11:47:34Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=decided=orchestrator(Lead-away) fix in 38.0 [DOCFIX]: Document in item.ts description + interop README: enable/disable skip items whose host class no longer resolves; repair with set settings.className first
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-13: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-459: [35-1-CR-22] remove has no extent/XData re-sync when SaveToClass() fails
- source: legacy:35.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Pre-existing in remove; needs SaveToClass itself to fail (locked class, concurrent compile, read-only DB); on error call LoadFromClass to restore agreement; fault-injection test.
- 2026-10-14T10:47:58Z status=routed owner=burndown by=migration note=Pre-existing in remove; needs SaveToClass itself to fail (locked class, concurrent compile, read-only DB)
- 2026-10-15T11:47:34Z status=wontfix-accepted by=x0 note=reopen_if=a remove returns a SaveToClass error (locked class, concurrent compile, read-only DB) - then mirror set's LoadFromClass-on-error; remove (Interop.cls:894-897) returns SaveToClass's error without the LoadFromClass re-sync set does (:664); needs a locked class or read-only DB to fail

### DW-460: [35-1-CR-23] Composite-key fallback resolves only ONE of N same-named items (arbitrary $order-first)
- source: legacy:35.1 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Less reachable now that 35-1-CR-14 closed the add path that manufactured duplicates; remaining routes are direct Ens.Config.Item writes or a Management Portal edit.
- 2026-10-14T10:47:58Z status=routed owner=burndown by=migration note=Less reachable now that 35-1-CR-14 closed the add path that manufactured duplicates
- 2026-10-15T11:47:34Z status=wontfix-theoretical by=x0 note=Fallback runs only when FindItemByConfigName skips an unresolvable-class item; needs 2+ same-named items whose host classes BOTH no longer resolve

### DW-461: [35-1-CR-24] On the fallback path tFindStatus still holds ErrConfigItemNotFound though tItem was resolved
- source: legacy:35.1 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Coupled to 35-1-CR-2; close together by clearing tFindStatus to OK on fallback success.
- 2026-10-14T10:47:58Z status=routed owner=burndown by=migration note=Coupled to 35-1-CR-2; close together by clearing tFindStatus to OK on fallback success.
- 2026-10-15T11:47:34Z status=wontfix-theoretical by=x0 note=tFindStatus is never read after the fallback (Interop.cls:546-585), so its stale value is inert; becomes real only if DW-446 starts reading it (fix together then)

### DW-462: [35-1-CR-25] The 8-line composite-key fallback block is duplicated verbatim into set and remove
- source: legacy:35.1 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Both copies byte-identical and correct; extract ResolveItemWithFallback(pProd,pProdName,pItemName) helper; extraction touches finished Tasks 1-6 code for no behavioral gain.
- 2026-10-14T10:47:58Z status=routed owner=burndown by=migration note=Both copies byte-identical and correct; extract ResolveItemWithFallback(pProd,pProdName,pItemName) helper
- 2026-10-15T11:47:34Z status=wontfix-accepted by=x0 note=reopen_if=a third copy of the composite-key fallback is needed, or the two copies diverge; Two byte-identical, correct copies (Interop.cls:565-573, 877-885)

### DW-463: [35-1-CR-26] is listed in the File List but not updated and carries three false statements
- source: legacy:35.1 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: QA agent's artifact, out of the reviewer's remit; add a superseded-section entry recording 401/401, the two review HIGHs and 35-1-CR-1 terminal.
- 2026-10-14T10:47:58Z status=routed owner=burndown by=migration note=QA agent's artifact, out of the reviewer's remit; add a superseded-section entry recording 401/401
- 2026-10-15T11:47:34Z status=wontfix-theoretical by=x0 note=Closed Story 35.1 QA artifact; record-only with no code or doc consumer; Epic 35 retro already done; real only if a later gate re-read it

### DW-464: [35-1-CR-27] Every 'ledger state after this pass' figure is chained delta arithmetic mislabeled mechanical
- source: legacy:35.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Base terms are inherited claims; registry rows and per-revision rows mix; add a machine-readable row-type marker then re-baseline once from a real count.
- 2026-10-14T10:47:58Z status=dropped owner=35-1-production-item-set-composite-key by=migration note=obsolete: the new ledger tool derives counts mechanically

### DW-465: [35-1-CR-28] Orphaned Ens.Config.Production extent row ExecuteMCPv2.Temp.Story172Prod on the live HSCUSTOM instance (class gone, zero items)
- source: legacy:35.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Leftover disposable-probe residue from Story 17.2; deleting another story's live-server residue is a lead call; add an extent-level check to the probe cleanup convention.
- 2026-10-14T10:47:58Z status=decision-pending owner=burndown by=migration note=human=lead deletes the orphan Ens.Config.Production row on the live HSCUSTOM instance
- 2026-10-15T11:47:34Z status=dropped by=x0 note=decided=orchestrator(Lead-away) obsolete: orphan already gone: live read-only SELECT on HSCUSTOM Ens_Config.Production (2026-10-15) returns only the 3 Tests fixture rows, no ExecuteMCPv2.Temp.* row

### DW-466: [35-3-CR-1] No per-profile acceptLanguage override; an unrecognized IRIS_PROFILES key is dropped in silence
- source: legacy:35.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Explicitly scoped out by the story; silent-drop is pre-existing generic behavior; either add acceptLanguage to ProfileOverride or warn per entry on unrecognized keys.
- 2026-10-14T10:47:58Z status=wontfix-accepted owner=35-3-pin-request-locale-error-text by=migration note=reopen_if=an operator needs a per-profile Accept-Language or loses a typo'd IRIS_PROFILES key

### DW-467: [35-3-CR-2] The effective Accept-Language pin is not observable at runtime (not in the roster allow-list; nothing logs it)
- source: legacy:35.3 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: A roster field would move a documented response shape (Constraint E-1 forbids); a logger.debug at IrisHttpClient construction is safe but a product call.
- 2026-10-14T10:47:58Z status=routed owner=burndown by=migration note=A roster field would move a documented response shape (Constraint E-1 forbids)
- 2026-10-15T11:47:34Z status=wontfix-accepted by=x0 note=reopen_if=a user reports locale-mismatched %Status text and cannot tell which Accept-Language was sent; Constraint E-1 forbids a roster field; a logger.debug is safe but nobody has needed it

### DW-468: [35-3-CR-3] The default literal en-US,en;q=0.9 is hand-duplicated across 7 doc surfaces with no doc-rot guard
- source: legacy:35.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Same shape as every env-var default row; add one cross-package doc-rot test in packages/iris-mcp-all parsing each README env table against values from @iris-mcp/shared (Rule #45).
- 2026-10-14T10:47:58Z status=wontfix-accepted owner=35-3-pin-request-locale-error-text by=migration note=reopen_if=the documented Accept-Language default drifts from DEFAULT_ACCEPT_LANGUAGE

### DW-469: [35-3-CR-4] Documented IRIS_NAMESPACE default (USER) is wrong in all 7 env-var tables; config.ts defaults to HSCUSTOM
- source: legacy:35.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Pre-existing and outside Story 35.3's ACs; lead decides the direction: correct 7 docs to HSCUSTOM or change the code default to USER (HSCUSTOM is a local dev artifact).
- 2026-10-14T10:47:58Z status=decision-pending owner=burndown by=migration note=call: documented IRIS_NAMESPACE default (USER) vs code default (HSCUSTOM) - fix the docs or the code
- 2026-10-15T11:47:34Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=decided=orchestrator(Lead-away) fix in 38.0 [NSDEFAULT]: config.ts:131 default -> USER (matches all 7 env tables; HSCUSTOM is HealthShare-only); update config.test.ts:34 + JSDoc :82; maintainer sets IRIS_NAMESPACE=HSCUSTOM
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-3: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-470: [35-4-DEV-1] iris_resource_manage:listPrivileges' system parameter is read server-side but never sent by the tool
- source: legacy:35.4 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: SqlPrivilegeList reads system but resource.ts declares no zod field and never sets qs system (Rule #10 gap); fix: optional system boolean forwarded when true plus a wire-forwarding test.
- 2026-10-14T10:47:58Z status=routed owner=burndown by=migration note=SqlPrivilegeList reads system but resource.ts declares no zod field and never sets qs system (Rule #10 gap)
- 2026-10-15T11:47:34Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [LISTPRIV]: Add optional system boolean to resource.ts listPrivileges and forward system=1 when true (Security.cls:3356 reads it) + wire test
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-9: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-471: [35-4-CR-2] tRS is not closed when an exception escapes either fetch loop of SqlPrivilegeList (or the Execute()-error exits)
- source: legacy:35.4 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Pre-existing pattern across Security.cls %ResultSet handlers; sweep the file's handlers together closing the cursor on every exit path.
- 2026-10-14T10:47:58Z status=routed owner=burndown by=migration note=Pre-existing pattern across Security.cls %ResultSet handlers; sweep the file's handlers together closing the cursor
- 2026-10-15T11:47:34Z status=wontfix-theoretical by=x0 note=Same as DW-40 (Security.cls SqlPrivilegeList): %ResultSet %OnClose closes the cursor when the method-local tRS is released; real only if tRS outlived the method

### DW-472: [35-4-CR-3] On the raw REST path degenerate maxRows values are silently coerced
- source: legacy:35.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Deliberately mirrors the in-file AuditStatus clamp idiom the Dev Notes instructed; reject-with-400 vs clamp-and-echo is a cross-handler policy decision.
- 2026-10-14T10:47:58Z status=decision-pending owner=burndown by=migration note=call: reject degenerate maxRows with a 400, or clamp and echo (cross-handler policy)
- 2026-10-15T11:47:34Z status=by-design by=x0 note=decided=orchestrator(Lead-away) TS rejects non-int/<=0 (resource.ts:179-183) and documents the >1000 clamp; coercion affects only raw-REST callers, matching AuditStatus's clamp. Alt: 400 on degenerate values

### DW-473: [35-4-CR-4] A malformed target reaches UserColumnPrivs unvalidated and surfaces a raw <SUBSCRIPT> 500
- source: legacy:35.4 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: $Piece(tTarget,'.',1)/(2,*) with no shape check: target=NoDotHere gives ERROR #5001 <SUBSCRIPT>SQLUserColumnPrivsExecute (live-captured); validate exactly one dot with non-empty pieces; a QA test currently pins the 500.
- 2026-10-14T10:47:58Z status=routed owner=burndown by=migration note=$Piece(tTarget,'.',1)/(2,*) with no shape check: target=NoDotHere gives ERROR #5001
- 2026-10-15T11:47:34Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [LISTPRIV]: Validate listPrivileges target has exactly one '.' with non-empty pieces before $Piece (Security.cls ~3388) -> clear error; update the QA test pinning the 500
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-9: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-474: [35-4-CR-5] Whether the underlying stored procedure resolves GRANTEE names case-insensitively is unverified
- source: legacy:35.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Handler forwards grantee verbatim to %SQL.Manager.CatalogPriv:UserPrivs; unverified either direction; needs its own live probe with case-varied names.
- 2026-10-14T10:47:58Z status=wontfix-accepted owner=35-4-bound-list-privileges by=migration note=reopen_if=UserPrivs grantee case variants give inconsistent results across tools

### DW-475: [35-4-CR-6] The %All/cap signal fields (superUserPrivilegesOmitted, reason) repeat on every page including an empty past-the-end page
- source: legacy:35.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Direct consequence of the signal-preserving spread chosen over audit.ts's field-dropping rebuild; page-scoped vs response-scoped fields is a pagination-contract question across sibling list tools.
- 2026-10-14T10:47:58Z status=decision-pending owner=burndown by=migration note=call: emit %All/cap signal fields on the first page only (or under summary) across list tools
- 2026-10-15T11:47:34Z status=by-design by=x0 note=decided=orchestrator(Lead-away) the signal fields describe the query, not the page; repeating them lets a caller reading any page see the %All omission (35.4 spread choice). Alt: first page only across list tools

### DW-476: [35-4-CR-7] Rule #34 second-namespace smoke neither performed nor recorded as a residual risk for listPrivileges
- source: legacy:35.4 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: All live proof ran in one namespace; risk genuinely low (maxRows cap and %All short-circuit are namespace-independent); on the next touch run the three probes against a second namespace.
- 2026-10-14T10:47:58Z status=decision-pending owner=burndown by=migration note=human=run the three listPrivileges probes against a second namespace with a different SQL object population
- 2026-10-15T11:47:34Z status=resolved-by:38-0-epic-37-deferred-cleanup by=x0 note=decided=orchestrator(Lead-away) done live read-only 2026-10-15: _SYSTEM USER count 4/omitted 3112 vs HSCUSTOM count 5 rowsCapped/omitted 15222; USER column-level ok: namespace differs, guards hold

### DW-477: [35-5-DEV-1] iris_oauth_manage delete with entity client can never succeed (OAuth2.Client.Delete(name) does not exist; only DeleteId)
- source: legacy:35.5 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Branch pre-checks OAuth2.Client.%ExistsId and uses DeleteId; same defect family and handler as 35-SWEEP-6; never spent a cycle open.
- 2026-10-14T10:47:58Z status=resolved-by:35-5-validate-before-delegating-oauth-restname owner=35-5-validate-before-delegating-oauth-restname by=migration note=Branch pre-checks OAuth2.Client.%ExistsId and uses DeleteId; same defect family and handler as 35-SWEEP-6

### DW-478: [35-5-DEV-2] iris_oauth_list cannot list the OAuth2.ServerDefinition rows that serverName references
- source: legacy:35.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Lists OAuth2_Server.Configuration and OAuth2.Client but not discovered-issuer definitions; add an additive serverDefinitions array (IssuerEndpoint, SSLConfiguration, IsDiscovery, endpoints).
- 2026-10-14T10:47:58Z status=wontfix-accepted owner=35-5-validate-before-delegating-oauth-restname by=migration note=reopen_if=a user asks to enumerate OAuth2 server definitions through iris_oauth_list

### DW-479: [35-5-SMOKE-1] iris_interop_rest:delete leaves the generated .impl class behind
- source: legacy:35.5 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: iris_interop_rest description and the interop README example now state the .impl contract (registration removed; impl class preserved by design).
- 2026-10-14T10:47:58Z status=resolved-by:35-8-docs-artifact-rollup-epic-gate owner=35-5-validate-before-delegating-oauth-restname by=migration note=iris_interop_rest description and the interop README example now state the .impl contract

### DW-480: [35-6-CR-1] iris_doc_xml_export:import partial compile/load failure is visible in structuredContent without isError
- source: legacy:35.6 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Partial failure stays in structuredContent without isError; that is the suite convention.
- 2026-10-14T10:47:58Z status=by-design owner=35-6-xml-import-compile-and-legacy-rest-get by=migration note=Partial failure stays in structuredContent without isError; that is the suite convention.

### DW-481: [35-7-QA-1] iris_docdb_manage:list live structuredContent is {content:[...]} not the unit-pinned {items,count}
- source: legacy:35.7 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Live list payload is plain JSON with a content key so toStructured never wraps it; no protocol violation; decide the canonical DocDB list shape and align tests to live captures.
- 2026-10-14T10:47:58Z status=decision-pending owner=burndown by=migration note=call: canonical DocDB list shape - {content} passthrough or {items,count} wrap
- 2026-10-15T11:47:34Z status=wontfix-accepted by=x0 note=decided=orchestrator(Lead-away) reopen_if=a throwaway IRIS with %Service_DocDB enabled exists (Story 42.3 scripts/ci-throwaway.sh) or a user reports an empty typed-property iris_docdb_find; cut from 38.0 by orchestrator; keep passthrough (no client-visible change). Alt: unwrap content arrays to {items,count}. Capture needs %Service_DocDB enabled (lead write) or the 35.7 QA capture

### DW-482: [35-7-QA-2] Older IRIS versions reportedly fail disabled-DocDB with ERROR #800 / HTTP 403 rather than 200+822
- source: legacy:35.7 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Residual-risk note: native #800 text already names the service and its state; no action on 2026.1.
- 2026-10-14T10:47:58Z status=wontfix-theoretical owner=35-7-docdb-prerequisite-error-and-docs by=migration note=real_if=an IRIS version that returns ERROR #800 / HTTP 403 for disabled DocDB becomes a supported target

### DW-483: [35-9-DEV-1] A PUT /doc/{name} name/content mismatch arrives as a string-typed status field the shared HTTP client never throws on
- source: legacy:35.9 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Fixed per-caller in iris_doc_load's upload loop (BOM strip at read plus string-status inspection) with live proof; NOT in the shared HTTP client so iris_doc_put still does not inspect it.
- 2026-10-14T10:47:58Z status=resolved-by:35-9-doc-load-package-prefix-validation owner=35-9-doc-load-package-prefix-validation by=migration note=Fixed per-caller in iris_doc_load's upload loop (BOM strip at read plus string-status inspection) with live proof

### DW-484: [35-9-DEV-2] Prompt text for deployAndTestClass/objectscriptReview still says a bare path 'mis-maps the class name'
- source: legacy:35.9 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Wording replaced with the post-35.9 REFUSAL contract on four prompt surfaces (two prompt sources and two regenerated skills).
- 2026-10-14T10:47:58Z status=resolved-by:35-8-docs-artifact-rollup-epic-gate owner=35-9-doc-load-package-prefix-validation by=migration note=Wording replaced with the post-35.9 REFUSAL contract on four prompt surfaces

### DW-485: [35-9-CR-1] iris_doc_put has no string-typed result.status inspection, no BOM strip, and reports success unconditionally
- source: legacy:35.9 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: A BOM-bearing doc_put is the same live silent-drop class as 35-9-DEV-1 (server stores nothing; status carries ERROR #16021); decide whether doc_put should set isError on a non-empty string status.
- 2026-10-14T10:47:58Z status=routed owner=burndown by=migration note=A BOM-bearing doc_put is the same live silent-drop class as 35-9-DEV-1
- 2026-10-15T11:47:34Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [DOCPUT]: doc.ts:211-229: strip leading U+FEFF (as load.ts:404-410) and set isError when response.result.status is a non-empty string; BOM + status tests
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-1: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-486: [L34.retro7-5-reevaluate-34-8-cr-1-charset-and-ceiling-against-beta] Epic 34/35 retro: re-evaluate 34-8-CR-1 (%request.CharSet)
- source: legacy:34.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Both were deferred on the reasoning that every client is ours, which beta invalidates; the trigger evidence does not exist until beta runs; 34-8-CR-1/-2 join the Epic 37 forward obligation.
- 2026-10-14T10:47:58Z status=decision-pending owner=burndown by=migration note=human=review beta feedback for non-UTF-8 charset clients and oversized responses, then decide on 34-8-CR-1
- 2026-10-15T11:47:34Z status=dropped by=x0 note=decided=orchestrator(Lead-away) duplicate of DW-421 (charset) and DW-411 (ceiling); both halves are dispositioned terminally; the beta premise fails for charset because every request still comes from IrisHttpClient. Alt: keep open as a beta-review item

### DW-487: [L34.retro7-6-define-epic-35] Epic 34 retro: define Epic 35 (epics.md topped out at 34)
- source: legacy:34.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Epic 35 was defined in epics.md 2026-08-17 with 9 stories, Constraints E-1/E-2 and the branching decision; sprint planning reconciled all keys.
- 2026-10-14T10:47:58Z status=resolved-by:unknown owner=34-0-epic-33-deferred-cleanup by=migration note=Epic 35 was defined in epics.md 2026-08-17 with 9 stories, Constraints E-1/E-2 and the branching decision

### DW-488: [L35.retro-rule-candidate-60-region-scoped-edits] Epic 35 retro rule candidate #60
- source: legacy:35.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Not codified as a rule; carried as a convention into the Epic 36 story files.
- 2026-10-14T10:47:59Z status=wontfix-accepted owner=35-0-epic-34-deferred-cleanup by=migration note=not codified as a rule; kept as a convention; reopen_if=another region-scoped edit tooling incident occurs

### DW-489: [L35.retro-rule-candidate-61-tsbuildinfo-masks-dist-state] Epic 35 retro rule candidate #61 (tsbuildinfo masks dist state) - NOT codified
- source: legacy:35.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Not codified as a rule; carried as a convention into the Epic 36 story files.
- 2026-10-14T10:47:59Z status=wontfix-accepted owner=35-0-epic-34-deferred-cleanup by=migration note=not codified as a rule; kept as a convention; reopen_if=a stale tsbuildinfo again masks missing dist output

### DW-490: [36-0-QA-1] @iris-mcp/dev request-body-utf8-decode.test.ts non-ASCII JSON KEY test omits the fixtureSkipReason guard its three siblings
- source: legacy:36.0 | severity: med | fix-risk: low | footprint: out-of-footprint
- evidence: With the Rule #39 hand-load-only fixture undeployed it surfaces isError:true instead of skipping (695 passed/16 skipped/1 failed); one-line test-file fix at L305: if (skipReason || fixtureSkipReason).
- 2026-10-14T10:47:59Z status=routed owner=burndown by=migration note=With the Rule #39 hand-load-only fixture undeployed it surfaces isError:true instead of skipping
- 2026-10-15T11:47:34Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [SUITE-GREEN]: request-body-utf8-decode.test.ts:305: if (skipReason || fixtureSkipReason)
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-4: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-491: [36-0-QA-2] OS AdvisorDataTest.TestRunExplainProducesPlanText pins an IDKEY plan on Ens_Config.Item
- source: legacy:36.0 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Does not reproduce in isolation; root cause open; re-run the full package to check order-dependence or relax the assertion to tolerate either plan shape.
- 2026-10-14T10:47:59Z status=wontfix-accepted owner=36-0-epic-35-deferred-cleanup by=migration note=reopen_if=AdvisorDataTest.TestRunExplainProducesPlanText fails again in a full-package run

### DW-492: [36-0-QA-3] OS MessageResendTest real-resend methods have no existence/skip guard for the external SessionAgent.Sample.Production dependency
- source: legacy:36.0 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Deterministic always-reproducing false-FAIL on a standard instance (2 of the OS suite's 3 failures); add a class-existence probe and skip with a stated reason when absent.
- 2026-10-14T10:47:59Z status=routed owner=burndown by=migration note=Deterministic always-reproducing false-FAIL on a standard instance (2 of the OS suite's 3 failures)
- 2026-10-15T11:47:35Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [SUITE-GREEN]: MessageResendTest.cls:420,483: %Dictionary.CompiledClass %ExistsId('SessionAgent.Sample.Production') guard -> $$$LogMessage skip reason, Quit
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-4: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-493: [36-1-QA-1] The runIndexSource counter fallback can misattribute a completely unrelated concurrent run's index to the caller's
- source: legacy:36.1 | severity: high | fix-risk: med | footprint: out-of-footprint
- evidence: The counter fallback now applies ONLY to a COMPLETED run whose queue-node capture never succeeded (attributeRunIndexByCounter); a still-running unobserved result reports runIndex null with a runIndexNote.
- 2026-10-14T10:47:59Z status=resolved-by:36-1-execute-tests-running-contract-and-handles owner=36-1-execute-tests-running-contract-and-handles by=migration note=The counter fallback now applies ONLY to a COMPLETED run whose queue-node capture never succeeded

### DW-494: [36-1-QA-2] The handles-on-every-path trade-off ('a run resolving within its first ~400ms') is empirically the COMMON case for everyday
- source: legacy:36.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Lead ruling (AC 36.1.5 wins; AC 36.1.7 amended in place): counter snapshot read BEFORE POST /work, queue node read from the FIRST still-running poll, HANDLE_CAPTURE_THRESHOLD_POLLS removed; every null runIndex carries a note.
- 2026-10-14T10:47:59Z status=resolved-by:36-1-execute-tests-running-contract-and-handles owner=36-1-execute-tests-running-contract-and-handles by=migration note=Lead ruling (AC 36.1.5 wins; AC 36.1.7 amended in place): counter snapshot read BEFORE POST /work

### DW-495: [36-1-QA-3] client-config certification-process.test.ts project-scope drift test fails deterministically on macOS
- source: legacy:36.1 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: macOS-only path-assertion mismatch, not a product defect; resolve the expected path through fs.realpathSync(tmpdir()) or assert on a suffix/basename.
- 2026-10-14T10:47:59Z status=routed owner=burndown by=migration note=macOS-only path-assertion mismatch, not a product defect; resolve the expected path through fs.realpathSync(tmpdir())
- 2026-10-15T11:47:35Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [SUITE-GREEN]: certification-process.test.ts:76: mkdtemp under fs.realpathSync(tmpdir()) (macOS /var -> /private/var)
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-4: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-496: [36-1-QA-4] client-config engine-e2e.test.ts 'restore by NAME across a chain' fails intermittently (2 of 5 standalone runs)
- source: legacy:36.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Test-suite reliability defect masking real regressions with a flake; suspect module-level mutable state in write.ts/the engine; containment: pin vitest pool to forks.
- 2026-10-14T10:47:59Z status=routed owner=burndown by=migration note=Test-suite reliability defect masking real regressions with a flake
- 2026-10-15T11:47:35Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [FLAKE]: Probe-first: loop engine-e2e 'restore by NAME across a chain' x10, root-cause module state in write.ts; containment: vitest pool forks
- 2026-10-15T14:29:56Z status=wontfix-accepted by=adjudication note=reopen_if=engine-e2e 'restore by NAME across a chain' fails again in a standalone run on a clean tree; never reproduced (10-run probe + ~1230 plan-time runs); containment shipped in 05b26d9 (strictly increasing injected clock, checkDistFresh beforeAll) without a proven effect, so not claimed resolved

### DW-497: [36-1-QA-5] gen-skills-stray-file.test.ts may leave a disposable skills/audit-security-posture/NOTES.md behind if interrupted or timed out
- source: legacy:36.1 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Low-likelihood race gated on process interruption/timeout, self-limiting; move rmSync cleanup into afterEach and give execFileSync an explicit timeout.
- 2026-10-14T10:47:59Z status=routed owner=burndown by=migration note=Low-likelihood race gated on process interruption/timeout, self-limiting
- 2026-10-15T11:47:35Z status=wontfix-accepted by=x0 note=reopen_if=skills/audit-security-posture/NOTES.md appears in git status after a test run; Needs interruption or timeout mid-test; self-limiting

### DW-498: [36-1-CR-1] iris_execute_tests still declares idempotentHint:true (and readOnlyHint:true) though its documented contract is do NOT re-submit
- source: legacy:36.1 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: A client trusting annotations may retry freely, the damage vector the running contract removes; set idempotentHint:false, re-evaluate readOnlyHint with the BASELINE_ACTION_CLASSIFICATIONS cross-check (#44) and update the annotation pins.
- 2026-10-14T10:47:59Z status=routed owner=burndown by=migration note=A client trusting annotations may retry freely, the damage vector the running contract removes
- 2026-10-15T11:47:35Z status=routed owner=40-4-test-depth-docs-prompt-and-capstone by=x0 note=owned by named story (orchestrator decision 2): AC 40.4.3 names DW-498 explicitly (readOnlyHint/idempotentHint vs the write classification and the do-not-resubmit contract)
- 2026-10-19T01:32:46Z status=resolved-by:40-4-test-depth-docs-prompt-and-capstone by=adjudication note=iris_execute_tests declares readOnlyHint:false and idempotentHint:false (decision 63); no key, classification or baseline moved; a reverse-direction pin with no allowlist, derived from the built servers, keeps any write-classified tool from declaring readOnlyHint:true; build 27d04e5 + review patches 36d2f90; mutation-verified (spec-40-4 Verification); lead smoke: 9 Epic 40 gates armed 262/262

### DW-499: [36-1-CR-2] The iris_execute_tests wait budget bounds only the poll loop's START condition
- source: legacy:36.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Fix: per-request timeout of max(1, deadline-now) on in-loop GETs, skip the post-loop counter read past the deadline, guarantee at least one poll; pin with the TestClock seam.
- 2026-10-14T10:47:59Z status=wontfix-accepted owner=36-1-execute-tests-running-contract-and-handles by=migration note=reopen_if=iris_execute_tests overruns the client timeout because a poll GET stalls near the deadline

### DW-500: [36-1-CR-3] Every running result leaves its Atelier queue node and detached WQM token in IRISTEMP
- source: legacy:36.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: iris_test_status:poll's jobId path issues GET /work/{jobId} on re-attach, draining the queue node as the item suggested.
- 2026-10-14T10:47:59Z status=resolved-by:36-2-test-status-companion-tool owner=36-1-execute-tests-running-contract-and-handles by=migration note=iris_test_status:poll's jobId path issues GET /work/{jobId} on re-attach

### DW-501: [36-2-QA-1] README preset-rationale bullet still said the full 28-tool server after the Story 36.2 count rollup
- source: legacy:36.2 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: One-word correction in a file the story owns; git grep 28-tool returns zero hits after; iris-mcp-all suite 129/129 unchanged.
- 2026-10-14T10:47:59Z status=resolved-by:36-2-test-status-companion-tool owner=36-2-test-status-companion-tool by=migration note=One-word correction in a file the story owns; git grep 28-tool returns zero hits after

### DW-502: [36-2-CR-1] ExecuteMCPv2.REST.Global:BuildGlobalRef wraps subscripts in quotes without doubling an embedded quote then evaluates
- source: legacy:36.2 | severity: high | fix-risk: med | footprint: out-of-footprint
- evidence: BuildGlobalRef no longer evaluates caller text (escape-in-place chosen over $Name which canonicalizes numeric-looking strings); audit found no other caller-influenced indirection in src/ExecuteMCPv2.
- 2026-10-14T10:47:59Z status=resolved-by:36-4-global-subscript-injection owner=36-2-test-status-companion-tool by=migration note=BuildGlobalRef no longer evaluates caller text

### DW-503: [36-3-DEV-1] client-config certify.mjs final step unconditionally merges results into the REAL scripts/certification-results.json
- source: legacy:36.3 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Reproduced live during 33-5-L10 mutation-testing; make the merge target injectable or gate the real-file merge behind an explicit --commit-results flag.
- 2026-10-14T10:47:59Z status=routed owner=burndown by=migration note=Reproduced live during 33-5-L10 mutation-testing; make the merge target injectable or gate the real-file merge behind
- 2026-10-15T11:47:35Z status=wontfix-accepted by=x0 note=reopen_if=an unintended certification-results.json change is committed, or certify.mjs is run from a test or mutation harness again; scripts/certification-results.json is checked in, so an unintended merge shows in git diff and is revertible

### DW-504: [36-3-QA-1] tsconfig.base.json __tests__ exclude removed test files from every tsc type-check and build gate across 7 packages
- source: legacy:36.3 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: The exclude is reverted; type-check and build proven RED->GREEN with a probe type error; tests kept out of tarballs via the files negation.
- 2026-10-14T10:47:59Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=36-3-rule-37-ledger-burn-down by=migration note=The exclude is reverted; type-check and build proven RED->GREEN with a probe type error

### DW-505: [36-3-QA-2] 34-4-R5/34-3-R6 RESOLVED evidence rests on a harness whose Setup/Teardown resets the same globals
- source: legacy:36.3 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: 34-4-R5 and 34-3-R6 re-dispositioned CLOSED-WITH-EVIDENCE on a mutation-verified pin taken outside the harness scrub.
- 2026-10-14T10:47:59Z status=resolved-by:36-3-rule-37-ledger-burn-down owner=36-3-rule-37-ledger-burn-down by=migration note=34-4-R5 and 34-3-R6 re-dispositioned CLOSED-WITH-EVIDENCE on a mutation-verified pin taken outside the harness scrub.

### DW-506: [36-3-CR-1] @iris-mcp/shared published package.json exports advertise ./test-helpers subpaths that the files list does not ship
- source: legacy:36.3 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Pre-existing since the subpaths were added; found by an exports-vs-tarball check; before the first publish drop the subpaths via publishConfig.exports or move them to a dev-only mechanism
- 2026-10-14T10:47:59Z status=routed owner=burndown by=migration note=Pre-existing since the subpaths were added; found by an exports-vs-tarball check
- 2026-10-15T02:51:51Z status=routed owner=42-1-pre-publish-package-fixes by=correct-course note=pre-publish fix table (decision-record-2026-10-14)
- 2026-10-16T19:38:36Z occurrence=39-0-epic-38-deferred-cleanup
- 2026-10-16T19:38:37Z note=39.0 plan 2026-10-16: dist/test-helpers/integration-config.* also ships in the shared tarball today (the inverse direction); Story 42.1 AC 42.1.3 should cover it
- 2026-10-16T23:53:09Z occurrence=39-0-epic-38-deferred-cleanup
- 2026-10-16T23:53:09Z note=39.0 implement: AC-7 pack-content gate deferred here; npm pack must list no __tests__/env-harness/startup-env path and no dist/test-helpers (Story 42.1 AC 42.1.3)
- 2026-10-17T00:45:43Z occurrence=39-0-epic-38-deferred-cleanup
- 2026-10-21T14:28:59Z status=resolved-by:42-1-pre-publish-package-fixes by=adjudication note=shared_publishConfig.exports_keeps_only_root_export;published-tarballs.test.ts_compares_pnpm_pack_list_vs_exports+story-42-1-qa-packed-servers_starts_5_packed_servers_on_packed_shared

### DW-507: [36-4-QA-1] BuildGlobalRef strips leading/trailing whitespace (incl. TAB) BEFORE the new control-character rejection runs
- source: legacy:36.4 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Control-character rejection REMOVED (36-4-CR-A): AC 36.4.2 lists control characters as stored and addressed as literal data; the rejection also covered $C(128)-$C(159) and broke pre-fix-addressable nodes; code and docs now agree.
- 2026-10-14T10:47:59Z status=resolved-by:36-4-global-subscript-injection owner=36-4-global-subscript-injection by=migration note=Control-character rejection REMOVED (36-4-CR-A): AC 36.4.2 lists control characters as stored and addressed

### DW-508: [36-4-CR-1] Silent downgrade on version skew - the bootstrap redeploys embedded classes on ANY version mismatch including a DOWNGRADE
- source: legacy:36.4 | severity: high | fix-risk: high | footprint: out-of-footprint
- evidence: probeCustomRest compares deployed hash vs embedded BOOTSTRAP_VERSION for equality only; fix: embed a monotonic seq:hash, add a newer status so bootstrap() does not redeploy; servers already built without it will always downgrade.
- 2026-10-14T10:47:59Z status=routed owner=burndown by=migration note=probeCustomRest compares deployed hash vs embedded BOOTSTRAP_VERSION for equality
- 2026-10-15T02:51:51Z status=routed owner=42-2-bootstrap-downgrade-guard by=correct-course note=pre-publish fix table (decision-record-2026-10-14); must land before 42.6 publishes
- 2026-10-22T01:54:30Z status=resolved-by:42-2-bootstrap-downgrade-guard by=adjudication note=marker_<semver>+<sequence>.<hash>+ordering(newer/foreign/unknown=no_redeploy+one_warning);lead_smoke_2026-10-22:throwaway_iris-community:2026.2_container_9/9_legs_green(newer,foreign-hash,foreign-dev,older,legacy,current,current-after-upgrade,DW-518_lazy_other);equality-revert_mutation_turned_the_4_newer/foreign_legs_red_on_the_live_container;HSCUSTOM_current_case_observed_live(no_redeploy,Setup_etag_unchanged)

### DW-509: [36-4-CR-2] BuildGlobalRef's numeric test tSub = (+tSub) throws <MAXNUMBER> for a string key whose numeric prefix overflows (e.g. 1E999)
- source: legacy:36.4 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Such a string subscript cannot be addressed through iris_global_get/set/kill; not a safety issue; guard the numeric test in Try/Catch and pin 1E999 as a literal string subscript.
- 2026-10-14T10:47:59Z status=routed owner=burndown by=migration note=Such a string subscript cannot be addressed through iris_global_get/set/kill; not a safety issue
- 2026-10-15T11:47:35Z status=wontfix-theoretical by=x0 note=Needs a string subscript whose numeric prefix overflows (e.g. '1E999'); fails with an error and never touches the wrong node; real if such keys appeared in user data

### DW-510: [36-4-CR-3] Empty or whitespace-only subscript pieces leave positional gaps (1,,2 / ,1 / ' ' / ',') and surface an opaque <SYNTAX>
- source: legacy:36.4 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: No data is touched (kill-widening concern disproven); the Story 36.4 Traps forbid changing empty-piece semantics (Rule #19); reject with a clear 'empty subscript piece' error; every such input fails today.
- 2026-10-14T10:47:59Z status=routed owner=burndown by=migration note=No data is touched (kill-widening concern disproven); the Story 36.4 Traps forbid changing empty-piece semantics
- 2026-10-15T11:47:35Z status=wontfix-accepted by=x0 note=reopen_if=an agent loops on or reports an opaque <SYNTAX> from iris_global_get/set/kill caused by an empty subscript piece; Every such input already fails (opaque <SYNTAX>) and touches no data; Story 36.4 Traps freeze empty-piece semantics

### DW-511: [36-4-CR-4] The armed Epic 36 gates flake when run in parallel
- source: legacy:36.4 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Both gates predate 36.4 and run in parallel in prepublish-gate.mjs since 36.2; 4 of 5 prepublish-gate runs pass; run the two %UnitTest-driving gates sequentially and surface the Atelier work response in the error text.
- 2026-10-14T10:47:59Z status=routed owner=burndown by=migration note=Both gates predate 36.4 and run in parallel in prepublish-gate.mjs since 36.2; 4 of 5 prepublish-gate runs pass
- 2026-10-15T11:47:35Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [SUITE-GREEN]: prepublish-gate.mjs:81: add --no-file-parallelism so the two %UnitTest-driving gates run sequentially; include the Atelier work response in the failure text
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-4: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-512: [37-1-DEV-1] No opt-in strictness knob to restore fail-fast on an unreachable default profile (IRIS_STARTUP_STRICTNESS lenient/strict)
- source: legacy:37.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Speculative - no beta user has asked for fail-fast-on-unreachable; precedent exists (IRIS_SERVER_MANAGER off/auto/required); trigger: a beta user explicitly asks.
- 2026-10-14T10:47:59Z status=decision-pending owner=burndown by=migration note=call: add an IRIS_STARTUP_STRICTNESS lenient/strict knob when a beta user asks (trigger L-3)
- 2026-10-15T11:47:35Z status=wontfix-accepted by=x0 note=decided=orchestrator(Lead-away) reopen_if=a user requests fail-fast startup on an unreachable default profile; speculative, no user asked (trigger L-3); precedent IRIS_SERVER_MANAGER off/auto/required. Alt: add IRIS_STARTUP_STRICTNESS now

### DW-513: [37-1-DEV-2] iris_server_profiles reports no per-profile reachability (cannot answer 'is default currently reachable?')
- source: legacy:37.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: The discovery tool is deliberately connection-agnostic; a reachability field needs its own design (lastKnownReachable boolean|null from establishment attempts already made); trigger: a beta user asks.
- 2026-10-14T10:47:59Z status=decision-pending owner=burndown by=migration note=call: add a lastKnownReachable roster field when a beta user asks (trigger L-4)
- 2026-10-15T11:47:35Z status=wontfix-accepted by=x0 note=decided=orchestrator(Lead-away) reopen_if=a user asks iris_server_profiles to report per-profile reachability; the discovery tool is deliberately connection-agnostic (trigger L-4). Alt: add a lastKnownReachable roster field now

### DW-514: [37-1-DEV-3] health.ts ping() has no caller (comment refers to a nonexistent Story 1.4 monitoring loop)
- source: legacy:37.1 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Exported and used only by epic35-defect-gate.test.ts's availability probe; either wire a real periodic health-refresh (needs a design) or remove the stale comment and reclassify as a general-purpose utility.
- 2026-10-14T10:47:59Z status=routed owner=burndown by=migration note=Exported and used only by epic35-defect-gate.test.ts's availability probe
- 2026-10-15T11:47:35Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [DOCFIX]: health.ts:5,53: remove the nonexistent Story 1.4 monitoring-loop references; describe ping() as a general availability probe
- 2026-10-15T14:29:56Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-13: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-515: [37-1-CR-1] The startup health-check catch does not distinguish a CONFIGURATION refusal
- source: legacy:37.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Follows Lead decision L-2 (non-fatal everywhere); spec-wording-vs-code seam; decide whether M1 clause (1) says 'unreachable-or-refusing never exits' or HEALTH_CHECK_FAILED should fail fast via error.code.
- 2026-10-14T10:47:59Z status=decision-pending owner=burndown by=migration note=call: amend M1 clause (1) to 'unreachable-or-refusing never exits', or fail fast on HEALTH_CHECK_FAILED
- 2026-10-15T11:47:35Z status=by-design by=x0 note=decided=orchestrator(Lead-away) Lead decision L-2 (non-fatal everywhere); README:541 documents 401/403/404 refusals as non-fatal; amend spine M1 clause (1) wording. Alt: fail fast on HEALTH_CHECK_FAILED

### DW-516: [37-1-CR-2] After a degraded start the first default call runs the full custom-REST bootstrap INSIDE the request
- source: legacy:37.1 | severity: med | fix-risk: high | footprint: out-of-footprint
- evidence: Only checkHealth is bounded (5 s); negotiateVersion uses the 60 s timeout and bootstrap() has no deadline; reintroduces the Epic 36 client-ceiling problem; give establishProfile an overall deadline and clear a timed-out establishing entry.
- 2026-10-14T10:47:59Z status=routed owner=burndown by=migration note=Only checkHealth is bounded (5 s); negotiateVersion uses the 60 s timeout and bootstrap() has no deadline
- 2026-10-15T11:47:35Z status=wontfix-accepted by=x0 note=reopen_if=a first default-profile tool call after a degraded start exceeds the client's request timeout; Same lazy first-touch cost every non-default profile has had since D8; bootstrap short-circuits when deployed hash equals embedded (common case)

### DW-517: [37-1-CR-3] No negative cache or backoff while default is down: every call re-runs the health check
- source: legacy:37.1 | severity: med | fix-risk: high | footprint: out-of-footprint
- evidence: Extends the retry-on-every-touch semantics of AC 14.2.8 to default; a cooldown changes retry semantics for every profile and needs a design; cache {lastFailureAt,error} per profile with a documented window.
- 2026-10-14T10:47:59Z status=decision-pending owner=burndown by=migration note=call: add a per-profile failure cooldown/negative cache (window, scope) to stop ~5 s stalls per call
- 2026-10-15T11:47:35Z status=by-design by=x0 note=decided=orchestrator(Lead-away) AC 14.2.8 retry-on-every-touch (a failed first touch is retryable next call); a cooldown delays recovery for every profile. Alt: per-profile negative cache with a window

### DW-518: [37-1-CR-4] The new default-suite live gate epic37-default-outage-gate MUTATES the target instance on first touch
- source: legacy:37.1 | severity: med | fix-risk: high | footprint: out-of-footprint
- evidence: Unavoidable inside AC 37.1.8; harmless at the embedded BOOTSTRAP_VERSION; interacts with open HIGH 36-4-CR-1 (running from an older branch could reinstall a pre-36.4 Global.cls)
- 2026-10-14T10:47:59Z status=decision-pending owner=burndown by=migration note=call: may a default-suite test deploy? else gate the 'other' leg on IRIS_REQUIRE_LIVE
- 2026-10-15T11:47:35Z status=routed owner=42-2-bootstrap-downgrade-guard by=x0 note=decided=orchestrator(Lead-away) owned by named story (orchestrator decision 2): first-touch deploy = every server's normal bootstrap, idempotent at equal version; the harmful half (older branch reinstalling pre-36.4 Global.cls) is DW-508, closed by AC 42.2.2
- 2026-10-22T01:54:30Z status=resolved-by:42-2-bootstrap-downgrade-guard by=adjudication note=epic37_gate_header_records_its_write_footprint;the_lazy_other-profile_bootstrap_against_a_newer_deployment_redeploys_nothing(throwaway_live_leg_newer-lazy-other_green;red_under_the_equality_revert)

### DW-519: [37-1-CR-5] The headline 'recovers automatically, no restart' promise has no LIVE proof
- source: legacy:37.1 | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Proving it live needs default pointed at something initially closed that later serves real IRIS and would run a real bootstrap() write on the shared instance, which the epic forbids; needs a disposable IRIS instance.
- 2026-10-14T10:47:59Z status=decision-pending owner=burndown by=migration note=human=provide a disposable/throwaway IRIS instance (container or CI service) to prove the default-profile recovery
- 2026-10-15T11:47:35Z status=wontfix-accepted by=x0 note=decided=orchestrator(Lead-away) reopen_if=scripts/ci-throwaway.sh (Story 42.3) exists - then add a live default-recovery leg against the throwaway; needs a disposable IRIS and the shared instance forbids the bootstrap write; Story 42.3 adds scripts/ci-throwaway.sh. Alt: provide a container now

### DW-520: [37-1-CR-6] A MID-SESSION outage returns different error text than the docs tell agents to expect
- source: legacy:37.1 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Correct as designed (re-checking health per call would undo the D1/D8 caching contract); only the doc wording overreaches; narrow the docs to 'unreachable at startup' or normalize the two paths.
- 2026-10-14T10:47:59Z status=routed owner=burndown by=migration note=Correct as designed (re-checking health per call would undo the D1/D8 caching contract)
- 2026-10-15T11:47:35Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [DOCFIX]: README.md:541: scope the 'existing connection-error envelope' claim to unreachable-at-startup; mid-session outages surface the raw request error
- 2026-10-15T14:29:57Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-13: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-521: [37-1-CR-7] A negotiation failure pins default to Atelier v1 for the life of the process with no recovery path
- source: legacy:37.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: If the instance answers the health HEAD but dies before the negotiation GET, defaultEstablished stays true and profileMeta is seeded with atelierVersion 1; treat a negotiation failure like a health failure.
- 2026-10-14T10:47:59Z status=wontfix-accepted owner=37-1-default-profile-outage-degrade-and-retry by=migration note=reopen_if=a transient failure between health check and negotiation leaves default pinned to Atelier v1

### DW-522: [37-1-CR-8] bootstrapAttempted:true is recorded when bootstrap() THREW, so a wobbling instance never re-attempts bootstrap for the life
- source: legacy:37.1 | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: attemptProfileBootstrap swallows failures identically on eager and lazy paths; record the flag only on a bootstrap that did not throw, or add a bootstrapFailed marker.
- 2026-10-14T10:47:59Z status=wontfix-accepted owner=37-1-default-profile-outage-degrade-and-retry by=migration note=reopen_if=bootstrap throws once and the instance never gets the embedded classes until restart

### DW-523: [37-1-CR-9] Double 'IRIS health check failed:' prefix on the refusal path (checkHealth wraps and start() prefixes again)
- source: legacy:37.1 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: health.ts is outside this story's scope; more visible now that the startup log is the only diagnostic on a path that no longer exits; drop the redundant prefix (Rule #8 discipline).
- 2026-10-14T10:47:59Z status=routed owner=burndown by=migration note=health.ts is outside this story's scope; more visible now that the startup log is the only diagnostic on a path
- 2026-10-15T11:47:35Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [DOCFIX]: server-base.ts:2071: log the message as-is (checkHealth already prefixes, health.ts:42); update the 2 test pins
- 2026-10-15T14:29:57Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-12: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-524: [37-1-CR-10] The Epic 37 live gate checks dist EXISTENCE not dist FRESHNESS (a dist built from pre-fix source passes)
- source: legacy:37.1 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Covered on turbo run test (builds dists first) and the packaging path (checkDistFresh); residual is the bare-runner path; have all process-gates call checkDistFresh in beforeAll.
- 2026-10-14T10:47:59Z status=routed owner=burndown by=migration note=Covered on turbo run test (builds dists first) and the packaging path (checkDistFresh)
- 2026-10-15T11:47:35Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=fix in 38.0 [DISTFRESH]: epic37-default-outage-gate.test.ts:236,288 (and epic35-defect-gate.test.ts:168,179): call checkDistFresh(pkgDir) instead of existsSync(entryPoint)
- 2026-10-15T14:29:57Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-6: fixed; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-525: [37-1-CR-11] A gate child process can outlive a timed-out test (spawned dist terminated only by client.close() in finally)
- source: legacy:37.1 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: Narrow (needs a wedged instance mid-call); identical to sibling process-gates' teardown; kill the child from an afterEach/onTestFinished hook.
- 2026-10-14T10:47:59Z status=routed owner=burndown by=migration note=Narrow (needs a wedged instance mid-call); identical to sibling process-gates' teardown
- 2026-10-15T11:47:35Z status=wontfix-accepted by=x0 note=reopen_if=an orphaned node .../dist/index.js child is observed after a timed-out gate run; Needs a wedged instance mid-call; same teardown as sibling process-gates (client.close in finally, :219)

### DW-526: [37-1-CR-12] M1 clause (2)'s 'ONE path' is not literally met: the default's success path still runs the inline start() warm-up sequence
- source: legacy:37.1 | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: AC 37.1.3 and constraint F-2 require the eager success path byte-for-byte; amend M1 clause (2) to name the mirrored seam or refactor start() to delegate once F-2 no longer binds.
- 2026-10-14T10:47:59Z status=routed owner=burndown by=migration note=AC 37.1.3 and constraint F-2 require the eager success path byte-for-byte
- 2026-10-15T11:47:35Z status=by-design by=x0 note=AC 37.1.3 + constraint F-2 require the eager success path byte-for-byte; amend spine M1 clause (2) to name the mirrored seam (doc-only)

### DW-527: [38-0-x0] iris_doc_export may drop the generated parameter on its modifiedSince branch (export.ts:398-403)
- source: x0-triage-2026-10-15 (side finding while verifying DW-36) | severity: med | fix-risk: low | footprint: in-story
- evidence: DW-36's fix (1b7b874) sent generated on the doc.ts/packages.ts /modified branches; export.ts:398-403 modified branch appears to omit it; unverified
- 2026-10-15T11:47:35Z status=routed owner=38-0-epic-37-deferred-cleanup by=x0 note=probe then fix or close with evidence
- 2026-10-15T14:29:57Z status=resolved-by:38-0-epic-37-deferred-cleanup by=adjudication note=AC-2: generated now forwarded on the modifiedSince branch (pinned against the Atelier request shape); the route itself answers 405 on IRIS 2026.2, tracked as DW-528; commits 05b26d9 (build) + lead story commit; pinning test mutation-verified, recorded in spec-38-0 ## Verification

### DW-528: iris_doc_list, iris_doc_export and iris_package_list build GET /modified/<ts>, which IRIS answers HTTP 405 (Atelier /modified is POST-only with a database-hash body): modifiedSince cannot work
- source: _bmad-output/implementation-artifacts/spec-38-0-epic-37-deferred-cleanup.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: DW-527 live probe 2026-10-15 IRIS 2026.2 Atelier v8 HSCUSTOM: GET /modified/<ts> -> 405, OPTIONS ALLOW POST,OPTIONS; %Api.Atelier.v1 route /:namespace/modified/:type is POST (type CLS, body [{dbname,dbhash}]); doc.ts:451
- 2026-10-15T13:36:58Z status=routed owner=burndown by=harvest note=user-reachable broken filter; fix the route shape or remove modifiedSince with a clear error
- 2026-10-15T14:26:42Z occurrence=38-0-epic-37-deferred-cleanup
- 2026-10-16T15:58:09Z status=routed owner=38-7-epic-38-burn-down by=burndown note=chartered into the Epic 38 burn-down story
- 2026-10-16T18:57:28Z status=resolved-by:38-7-epic-38-burn-down by=adjudication note=AC-7: modifiedSince refused with a clear error before any request on iris_doc_list/export/package_list (DW-529 folded in); live wire gate; build 4520fd7; mutation-verified (spec-38-7 Verification)

### DW-529: iris_doc_export modifiedSince branch also drops category and type, yet filtersApplied reports them as applied
- source: _bmad-output/implementation-artifacts/spec-38-0-epic-37-deferred-cleanup.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: export.ts:387-403 plan-time read 2026-10-15: /modified path adds no category/type filter; filtersApplied echoes all three
- 2026-10-15T13:36:58Z status=wontfix-accepted owner=38-0-epic-37-deferred-cleanup by=harvest note=reopen_if=the modifiedSince route fix (DW-528) lands -- apply category/type on that branch in the same change
- 2026-10-16T18:57:28Z status=dropped by=adjudication note=obsolete: modifiedSince is now refused before any request (DW-528, Story 38.7), so the category/type misreport cannot occur

### DW-530: iris_env_promote execute writes target documents without inspecting the per-document Atelier result.status (same blind spot as DW-485)
- source: _bmad-output/implementation-artifacts/spec-38-0-epic-37-deferred-cleanup.md | severity: med | fix-risk: low | footprint: out-of-footprint
- evidence: env-promote.ts:869 awaits targetClient.put(putPath,{enc:false,content}) and never reads result.status; 38.0 added shared atelierDocStatusError which can be reused
- 2026-10-15T13:36:58Z status=routed owner=burndown by=harvest note=reuse atelierDocStatusError from @iris-mcp/shared
- 2026-10-16T15:58:09Z status=routed owner=38-7-epic-38-burn-down by=burndown note=chartered into the Epic 38 burn-down story
- 2026-10-16T18:57:28Z status=resolved-by:38-7-epic-38-burn-down by=adjudication note=AC-8: iris_env_promote execute halts on a target PUT soft status; live handler gate; build 4520fd7; mutation-verified (spec-38-7 Verification)

### DW-531: Production-delete state guard (DW-54) pinned only at its predicate/message, not at the ProductionManage handler wiring (no test drives a refusal of a current non-Stopped production through the route)
- source: _bmad-output/implementation-artifacts/spec-38-0-epic-37-deferred-cleanup.md | severity: med | fix-risk: high | footprint: in-epic
- evidence: 38.0 review (blind-hunter, verification-gap, intent-alignment); HSCUSTOM has no current non-Stopped production and starting one on the shared instance leaves Ens.Runtime pointing at a deleted production; Interop.cls:122
- 2026-10-15T13:36:58Z status=escalated owner=burndown by=harvest note=for the decision sheet: an injectable seam (classmethod: status, predicate, message) vs an operator-approved scratch-namespace production
- 2026-10-15T14:26:42Z occurrence=38-0-epic-37-deferred-cleanup
- 2026-10-16T15:58:09Z status=routed owner=38-7-epic-38-burn-down by=merge_gate note=decided=orchestrator(Lead-away) decision 17: fix now in the Epic 38 burn-down story (sanctioned AD-15 change where behavior moves)
- 2026-10-16T18:57:27Z status=resolved-by:38-7-epic-38-burn-down by=adjudication note=AC-3: delete state guard wired through an injectable seam, pinned by TestProductionManageWiring (handler ignoring the seam and swapped arguments both red); residual: no live Running-production refusal (decision 17); build 4520fd7; mutation-verified (spec-38-7 Verification)

### DW-532: VS Code launcher full test suite red on this macOS host at baseline: 5 tests in 3 files + 2 files that cannot load
- source: _bmad-output/implementation-artifacts/spec-38-0-epic-37-deferred-cleanup.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: clientsEngine/governanceEngine assert Windows C:\git paths; constants/credentials tests cannot load @intersystems-community/intersystems-servermanager (absent from extension node_modules); clientsActivationFlow 33-3-3 times out at 60s; reproduced with launcher code at HEAD
- 2026-10-15T13:36:58Z status=routed owner=burndown by=harvest note=pre-existing; blocks a green launcher suite before 42.7 publishes the extension
- 2026-10-16T15:58:09Z status=routed owner=42-7-vs-code-extension-publish by=burndown note=overflow: the extension-publish story needs a green launcher suite on every platform; DW bullet in 42.7
- 2026-10-19T22:31:15Z status=routed owner=42-7-vs-code-extension-publish by=harvest note=occurrence: 41.6 implement 2026-10-19 reproduced clientsActivationFlow 33-3-3 timing out at 60s on the working tree and on a baseline 3890fec copy (re-toggled roster never persists)
- 2026-10-20T09:40:41Z occurrence=43-1-framework-migration-to-sdk-v2 by=cr note=43.1 cr: launcher tsc --noEmit red on this host, 11 errors, all missing vscode/servermanager modules; none in a 43.1 file
- 2026-10-21T13:14:16Z occurrence=42-1-pre-publish-package-fixes note=same_5_macOS_failures_seen_at_42.1_implement_on_pristine_baseline(4_C:_path_pins_not_absolute_on_POSIX;_33-3-3_clientsActivationFlow_timeout)
- 2026-10-21T14:27:37Z occurrence=42-1-pre-publish-package-fixes
- 2026-10-22T04:35:01Z occurrence=42-3-ci-workflow note=CI_runs_only_the_launcher_arming_guard,liveArming.test.ts,type-check,build_and_its_two_live_files;the_full_suite_stays_out_of_CI_until_42.7_(4_baseline_failures_pin_C:_paths_and_fail_on_Linux_too)
- 2026-11-21T07:54:04Z status=resolved-by:42-7-vs-code-extension-publish by=adjudication note=4_C:_path_pins_rebuilt_with_path,33-3-3_stale_wait_fixed;launcher_suite_mac_5fail->0fail;CI_launcher_job_3_OS_457_passed_3_skipped_each(https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44878867919);red_proof_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44878910834_red_on_all_3

### DW-533: iris_production_manage delete removes ANY class given as name: the class-delete path never checks that the class extends Ens.Production
- source: spec-38-0-epic-37-deferred-cleanup.md | severity: med | fix-risk: high | footprint: in-story
- evidence: Interop.cls ProductionManage delete: %Dictionary.ClassDefinition %ExistsId(tName) then %DeleteId(tName), no Ens.Production check; iris_production_manage:delete is a frozen-baseline default-enabled write, so it also bypasses an operator who disabled iris_doc_delete
- 2026-10-15T14:26:53Z status=escalated owner=burndown by=cr note=new refusal on an existing destructive route needs an AD-15/AD-33 Lead decision plus bootstrap regen; pre-existing, re-touched here
- 2026-10-16T15:58:09Z status=routed owner=38-7-epic-38-burn-down by=merge_gate note=decided=orchestrator(Lead-away) decision 17: fix now in the Epic 38 burn-down story (sanctioned AD-15 change where behavior moves)
- 2026-10-16T18:57:27Z status=resolved-by:38-7-epic-38-burn-down by=adjudication note=AC-2: production delete refuses a non-production class; live wire gate deletes a production draft and keeps a non-production class; build 4520fd7; mutation-verified (spec-38-7 Verification)

### DW-534: dev, data and all prepublish-gate.mjs never apply the DW-388 target resolution: an unset IRIS variable still defaults silently in their armed gate runs
- source: spec-38-0-epic-37-deferred-cleanup.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: the three gate scripts spawn vitest with process.env and never call resolveIrisTarget; their gate files default IRIS_PASSWORD to SYS and the namespace to HSCUSTOM; only verify-iris-reachable.mjs warns and refuses under CI
- 2026-10-15T14:26:53Z status=wontfix-accepted owner=38-0-epic-37-deferred-cleanup by=cr note=reopen_if=a CI job (Story 42.3) or the release script (42.5) runs a package prepublish-gate.mjs with an IRIS variable unset

### DW-535: iris_doc_put refusal text says nothing was stored for every non-empty result.status, but a post-save source-control hook error is reported there too
- source: spec-38-0-epic-37-deferred-cleanup.md | severity: low | fix-risk: low | footprint: in-story
- evidence: %Api.Atelier.v2 PutDoc saves through SetTextFromArray (line 185), then runs Extension UserActionExecute for actions 1 and 7 (lines 224-225); an error there reaches ServeDoc as the per-document status after the document was stored
- 2026-10-15T14:26:53Z status=by-design owner=38-0-epic-37-deferred-cleanup by=cr note=the spec I/O matrix fixes the refusal wording (was not saved) for any non-empty status; reopens only via spec amendment

### DW-536: The StateName call site in Interop.cls ProductionSummary has no IRIS-side test; only mocked TypeScript tests cover iris_production_summary
- source: spec-38-0-epic-37-deferred-cleanup.md | severity: low | fix-risk: med | footprint: in-story
- evidence: the refactor replaced the inline state map with ..StateName(tState) in the per-namespace loop; ExecuteMCPv2.REST.Interop.1.int shows a same-routine call with the same argument; a route test would read every namespace, which the shared-instance rule forbids
- 2026-10-15T14:26:53Z status=wontfix-accepted owner=38-0-epic-37-deferred-cleanup by=cr note=reopen_if=iris_production_summary reports a state that differs from iris_production_status for the same namespace

### DW-537: The live-gate work/ response recorder (recordWorkResponses, lastWork) is copied verbatim into two iris-dev-mcp gate files
- source: spec-38-0-epic-37-deferred-cleanup.md | severity: low | fix-risk: low | footprint: in-story
- evidence: execute-tests-running-contract-epic-gate.test.ts and test-status-epic-gate.test.ts each define the same 22-line recorder; the only reason is that live gate files are self-contained by pattern (Rule 2: weak reason)
- 2026-10-15T14:26:53Z status=wontfix-accepted owner=38-0-epic-37-deferred-cleanup by=cr note=reopen_if=a third gate file needs the work/ recorder, or the two copies diverge

### DW-538: Streamable HTTP transport is not offered: a real MCP HTTP transport needs an authentication, bind-address and session design first
- source: spec-38-1-reject-the-unimplemented-http-transport.md | severity: med | fix-risk: high | footprint: out-of-footprint
- evidence: G48/S-2: Story 38.1 makes every non-stdio transport a startup configuration error; AD-23 and the spine Deferred list allow an HTTP transport only with an auth, bind-address and session design and a confirmed remote-access use case
- 2026-10-15T15:01:25Z status=decision-pending owner=burndown by=implement note=human=decide the auth, bind-address and session design (and the use case) for Streamable HTTP; AD-23
- 2026-10-16T15:58:09Z status=dropped by=merge_gate note=action_item:epic-38-retro-item-1-decide-whether-to-build-a-streamable-htt (human=Project Lead decides the remote-access use case and auth design)

### DW-539: VS Code launcher passes an ambient MCP_TRANSPORT through to the stdio servers it spawns: after Story 38.1 any non-stdio value makes every launched server exit 1
- source: spec-38-1-reject-the-unimplemented-http-transport.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: extensions/iris-mcp-launcher/src/env.ts LAUNCHER_OWNED_VARS (ambient vars nulled because McpStdioServerDefinition.env is additive over the extension host env) omits MCP_TRANSPORT; resolveTransport now rejects every non-stdio value
- 2026-10-15T15:52:02Z status=escalated owner=burndown by=cr note=launcher only spawns stdio, so nulling MCP_TRANSPORT loses nothing; rec: add it to LAUNCHER_OWNED_VARS (suite red here, DW-532)
- 2026-10-16T15:58:09Z status=routed owner=38-7-epic-38-burn-down by=merge_gate note=decided=orchestrator(Lead-away) decision 17: fix now in the Epic 38 burn-down story (sanctioned AD-15 change where behavior moves)
- 2026-10-16T18:57:27Z status=resolved-by:38-7-epic-38-burn-down by=adjudication note=AC-4: launcher LAUNCHER_OWNED_VARS clears MCP_TRANSPORT; build 4520fd7; mutation-verified (spec-38-7 Verification)

### DW-540: iris_doc_put without ignoreConflict gets HTTP 409 for every EXISTING document (it can only create); its ignoreConflict description is wrong
- source: _bmad-output/implementation-artifacts/spec-38-2-line-range-document-read.md | severity: med | fix-risk: med | footprint: in-epic
- evidence: Live probe 2026-10-15 IRIS 2026.2 Atelier v8: second iris_doc_put to an existing doc -> 409; %Api.Atelier.v2 PutDoc saves only when new or HTTP_IF_NONE_MATCH equals TS(); the tool never sends If-None-Match (doc.ts:193; bootstrap.ts:233-241 documents the same 409)
- 2026-10-15T16:44:50Z status=routed owner=38-3-storage-block-drop-guard by=harvest note=38.3 owns the iris_doc_put write path (its guard reads current source first, so it has the ts to send); 38.4 must send the version header too
- 2026-10-15T19:47:01Z status=resolved-by:38-3-storage-block-drop-guard by=adjudication note=AC-7: existing documents saved with If-None-Match from the 409 ts (doc.ts); unit + armed live gate pinned, mutation-verified; lead smoke 2026-10-15 updated an existing class without ignoreConflict

### DW-541: iris_doc_get metadataOnly reads a Last-Modified header Atelier never sends, so timestamp is always absent; the unit test fakes the header (Rule #54)
- source: _bmad-output/implementation-artifacts/spec-38-2-line-range-document-read.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: Atelier v1-v8 and %Atelier.REST set only ETag (=ts); live metadataOnly returns {exists,name,etag}; doc.test.ts:103-127 fakes Last-Modified; 38.2 corrected only the description
- 2026-10-15T16:44:50Z status=routed owner=38-3-storage-block-drop-guard by=harvest note=two-way door (drop the dead read + the impossible fake); 38.3 edits doc.ts anyway
- 2026-10-15T17:11:58Z occurrence=38-2-line-range-document-read by=cr note=the fix also turns the 38.2 AC-4 pin doc-get-range.test.ts:163-178 red (toStrictEqual pins timestamp:undefined); update it
- 2026-10-15T19:47:01Z status=resolved-by:38-3-storage-block-drop-guard by=adjudication note=AC-8: dead Last-Modified read and its fake removed; metadataOnly returns {exists,name,etag}; 38.2 pin updated deliberately

### DW-542: iris_doc_get without a range reports an Atelier GET soft error (HTTP 200, content "", non-empty status) as success with no isError; the ranged read reports the same result as an error
- source: spec-38-2-line-range-document-read.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Live 2026-10-15 default/HSCUSTOM: iris_doc_get name=ExecuteMCPv2.Utils (no extension) -> {content:"",status:"ERROR #16006 ... name is invalid"}, no isError; doc.ts:266-271 never reads result.status
- 2026-10-15T17:11:58Z status=escalated owner=burndown by=cr note=AD-15: isError on a result that is a success today needs a Lead decision; reuse atelierDocStatusError as M6 does
- 2026-10-16T15:58:09Z status=routed owner=38-7-epic-38-burn-down by=merge_gate note=decided=orchestrator(Lead-away) decision 17: fix now in the Epic 38 burn-down story (sanctioned AD-15 change where behavior moves)
- 2026-10-16T18:57:27Z status=resolved-by:38-7-epic-38-burn-down by=adjudication note=AC-5: no-range iris_doc_get soft error is isError via atelierDocStatusError; live wire gate; build 4520fd7; mutation-verified (spec-38-7 Verification)

### DW-543: Test env harness makeEnvHarness is copied verbatim into 43 test files (doc-get-range-framework.test.ts copies loc-e2e.test.ts:140-173), so an env-isolation gap fixed in one copy stays in the others
- source: spec-38-2-line-range-document-read.md | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: grep 'function makeEnvHarness' = 43 files in shared/dev/admin/ops/interop; loc-e2e's copy leaves IRIS_TOOLS_* and IRIS_GOVERNANCE_FILE/PRESET set; 38.2 cr fixed only its own copy
- 2026-10-15T17:11:58Z status=wontfix-accepted owner=38-2-line-range-document-read by=cr note=reopen_if=a second test result is found to depend on an env var that its makeEnvHarness copy leaves set
- 2026-10-16T18:53:44Z occurrence=38-7-epic-38-burn-down
- 2026-10-16T18:57:09Z status=routed owner=burndown by=lead note=reopen_if fired at the 38.7 review (governance-enforcement env harness read ambient IRIS_GOVERNANCE_FILE/PRESET/SERVER_MANAGER); for the Epic 39 X.0 gate: one shared startup-env scrub for test harnesses
- 2026-10-16T19:05:21Z owner=39-0-epic-38-deferred-cleanup by=x0 note=Epic 39 X.0 gate: fix in Story 39.0 (DW bullet in its epics.md block)
- 2026-10-17T00:46:58Z status=resolved-by:39-0-epic-38-deferred-cleanup by=adjudication note=AC-4..7: one shared env harness + startup-env setupFiles scrub; 43 copies migrated with identical test counts; every default suite green under hostile variables; build 628a817, mutation-verified (spec-39-0 Verification)

### DW-544: iris_doc_load uploads each file with ignoreConflict on by default and has no Storage check, so a file whose class text has no Storage block replaces the stored class and drops its Storage definitions
- source: spec-38-3-storage-block-drop-guard.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: load.ts:447-456 sends PUT ?ignoreConflict=1 per file (the default) with no Storage guard; Story 38.3 AD-24 write-path verdict: excluded, because loading files from source control is the sanctioned flow and the file is the source of truth for the class text
- 2026-10-15T18:19:47Z status=wontfix-accepted owner=38-3-storage-block-drop-guard by=implement note=reopen_if=a class loses its Storage after iris_doc_load uploads a file without it (user report or ledger occurrence)
- 2026-10-21T20:02:57Z status=resolved-by:42-11-storage-guard-on-every-document-write by=adjudication note=wave-8_decision_46:the_excluded_path_is_now_guarded_by_default;reopen_if_trigger_prevented_by_the_live-pinned_refusal(storage-guard-write-paths-live-gate)

### DW-545: iris_env_promote execute copies each source document to the target with ignoreConflict=1 and has no Storage check, so a sync replaces the target class's Storage definitions with the source copy's
- source: spec-38-3-storage-block-drop-guard.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: env-promote.ts:868-869 PUTs the source content to ...?ignoreConflict=1; a sync replaces the target's whole class, Storage included, by design. Story 38.3 AD-24 write-path verdict: excluded, because execute is plan-gated (the plan embeds the content hash of its source diff, AD-17) and default-disabled
- 2026-10-15T18:19:52Z status=wontfix-accepted owner=38-3-storage-block-drop-guard by=implement note=reopen_if=promote execute replaces a target class that has Storage with a source copy that has none (report)
- 2026-10-21T20:02:57Z status=resolved-by:42-11-storage-guard-on-every-document-write by=adjudication note=wave-8_decision_46:the_excluded_path_is_now_guarded_by_default;reopen_if_trigger_prevented_by_the_live-pinned_refusal(storage-guard-write-paths-live-gate)

### DW-546: iris_doc_xml_export import loads an XML export through action/xml/load with no Storage check, so an import replaces the stored class, including its Storage definitions, with the export's
- source: spec-38-3-storage-block-drop-guard.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: format.ts:218 POSTs the XML to action/xml/load; an XML export carries its own <Storage> elements, so an import replaces the stored definitions with the exported ones. Story 38.3 AD-24 write-path verdict: excluded (orchestrator decision 8 at the spec gate, 2026-10-15), because the export is the source of truth for the class it describes
- 2026-10-15T18:19:52Z status=wontfix-accepted owner=38-3-storage-block-drop-guard by=implement note=reopen_if=an XML import replaces a class that has Storage with a definition that has none (report)
- 2026-10-21T20:02:57Z status=resolved-by:42-11-storage-guard-on-every-document-write by=adjudication note=wave-8_decision_46:the_excluded_path_is_now_guarded_by_default;reopen_if_trigger_prevented_by_the_live-pinned_refusal(storage-guard-write-paths-live-gate)

### DW-547: Storage-drop scanner loses brace sync without reporting it in embedded &html</&js< blocks, string-bearing [ ] keyword values and ( ) defaults, XData bodies, and some contrived headers, so a drop after such a member is not refused (fails open = pre-38.3 behavior)
- source: _bmad-output/implementation-artifacts/spec-38-3-storage-block-drop-guard.md | severity: low | fix-risk: med | footprint: in-epic
- evidence: 38.3 implement + review probes vs live IRIS 2026.2: XData string braces and InitialExpression = {"}"} -> IRIS sees Default, scanner returns []; read-only sweep matches 2515/2516 %Dictionary.StorageDefinition parents (miss: %SQL.Manager.UI &html<); storage-guard.ts objectScriptBodyEnd/rawBodyEnd/headerBraceEnd
- 2026-10-15T18:54:44Z status=wontfix-accepted owner=38-3-storage-block-drop-guard by=harvest note=reopen_if=a Storage definition is lost through iris_doc_put or iris_doc_edit on a class the scanner reported as storage-free, or the guard's live oracle sweep drops below 2515/2516
- 2026-10-15T19:43:48Z occurrence=38-3-storage-block-drop-guard by=cr note=live 2026-10-15: an ObjectScript JSON literal holding a backslash-escaped quote, and &sql with '{', each hide Storage
- 2026-10-15T19:43:48Z status=wontfix-accepted owner=38-3-storage-block-drop-guard by=cr note=reopen_if=a Storage loss via iris_doc_put/edit on a class the scanner read as storage-free, or a red oracle fixture

### DW-548: Storage-drop scanner ends a non-ObjectScript method body (Language=python/tsql) only at a column-0 brace, so indented members or a column-0 brace inside a Python string desync it; on the proposed side that is a spurious STORAGE_DROPPED refusal
- source: _bmad-output/implementation-artifacts/spec-38-3-storage-block-drop-guard.md | severity: low | fix-risk: med | footprint: in-epic
- evidence: spec rule 5 (foreignBodyEnd); over-refusal only, the documented allowStorageRegeneration override applies; storage-guard.ts:foreignBodyEnd
- 2026-10-15T18:54:44Z status=wontfix-accepted owner=38-3-storage-block-drop-guard by=harvest note=reopen_if=a STORAGE_DROPPED refusal is reported for a put or edit that keeps every Storage definition
- 2026-10-15T19:43:48Z occurrence=38-3-storage-block-drop-guard by=cr note=live 2026-10-15: a one-line python body desyncs too; the 409 current text desyncs alike, so a drop can pass
- 2026-10-15T19:43:48Z status=wontfix-accepted owner=38-3-storage-block-drop-guard by=cr note=reopen_if=a STORAGE_DROPPED refusal for a put that keeps every definition, or a Storage loss after a put

### DW-549: iris_doc_load with ignoreConflict: false sends an unversioned PUT, so every file whose document already exists gets HTTP 409 and lands in failures (the DW-540 defect, unfixed for load); its description reads as if false only protects newer server copies
- source: spec-38-3-storage-block-drop-guard.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: load.ts:449-456 sends PUT with no If-None-Match when ignoreConflict is false; %Api.Atelier.v2 PutDoc answers an unversioned PUT to an existing doc with 409 (38.3 probe record, DW-540); load.ts:348 says 'If true (default), overwrite server copies even when newer'; load.test.ts:314-326 fakes a resolving put
- 2026-10-15T19:43:42Z status=escalated owner=burndown by=cr note=38.3 Never list excludes load; fix mirrors DW-540 (save with the 409 ts), a behavior change like decision #7
- 2026-10-16T15:58:09Z status=routed owner=38-7-epic-38-burn-down by=merge_gate note=decided=orchestrator(Lead-away) decision 17: fix now in the Epic 38 burn-down story (sanctioned AD-15 change where behavior moves)
- 2026-10-16T18:57:28Z status=resolved-by:38-7-epic-38-burn-down by=adjudication note=AC-6: iris_doc_load ignoreConflict:false uses the 409-ts If-None-Match save; live conflict case gives a per-file DOCUMENT_CONFLICT; build 4520fd7; mutation-verified (spec-38-7 Verification)

### DW-550: Three iris-mcp-all repo-scan tests carry their own directory walker (story-38-0-qa-doc-claims, and new in 38.3 document-write-paths and story-38-3-qa-doc-claims) with different skip sets and path forms
- source: spec-38-3-storage-block-drop-guard.md | severity: low | fix-risk: low | footprint: in-story
- evidence: document-write-paths.test.ts walk() skips node_modules/dist/__tests__ and sorts; story-38-3-qa-doc-claims sources() skips the same set unsorted; story-38-0-qa-doc-claims walk() skips node_modules/dist only; Rule 2 copy with no stated reason (code review 38.3)
- 2026-10-15T19:43:43Z status=wontfix-accepted owner=38-3-storage-block-drop-guard by=cr note=reopen_if=a repo-scan test misses a source file another scan reads, or a fourth copy of the walker is added

### DW-551: Project Rule #53 still states the core ceiling as <=13 runtime tools/server although the Lead made 13 a guideline (2026-10-14, L-4); dev core is now 14
- source: _bmad-output/implementation-artifacts/spec-38-4-surgical-line-edit-tool.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: .claude/rules/project-rules.md #53 text vs presets.test.ts pin (dev core 14 under L-4); agent-context file, rules are edited at retrospectives
- 2026-10-15T21:18:38Z status=decision-pending owner=burndown by=harvest note=human=Project Lead rewords Rule #53 to 'guideline' (or keeps it, citing the clarification)
- 2026-10-15T21:53:24Z occurrence=38-4-surgical-line-edit-tool
- 2026-10-16T11:37:48Z status=resolved-by:38-4-surgical-line-edit-tool by=lead note=Project Lead directed 2026-10-16: Rule #53 reworded in .claude/rules/project-rules.md -- ~13 runtime tools/server is a guideline, not a cap; everyday-loop exception recorded with the dev core 15 example

### DW-552: iris_doc_edit STALE_CONTENT mismatches[].current does not round-trip as expected when the addressed range ends in an empty line
- source: spec-38-4-surgical-line-edit-tool.md | severity: med | fix-risk: low | footprint: in-story
- evidence: doc-edit.ts:336 sets current=joinLines(lines) and textToLines drops one trailing line break, so the lines ["}",""] give "}\n", which parses as ["}"]: a retry with current is STALE_CONTENT again; an expected built by joining a ranged iris_doc_get slice with \n fails the same way (blind-hunter, verified).
- 2026-10-15T21:53:24Z status=decision-pending owner=burndown by=cr note=contract call: recommend current=joinLines(lines)+newline (round-trips every range) + a description line; 38.6 prompt depends on it
- 2026-10-15T22:04:03Z status=routed owner=38-6-editing-and-sql-safety-docs-prompt-and-capstone by=lead note=decided=orchestrator(Lead-away) decision 11: append a trailing line break to mismatches[].current plus one description line; the 38.6 edit prompt depends on the round trip
- 2026-10-16T15:53:37Z status=resolved-by:38-6-editing-and-sql-safety-docs-prompt-and-capstone by=adjudication note=AC-4: mismatches[].current carries a trailing line break; capstone leg 3 passes current back as expected on a range ending in an empty line (live, armed); description sentence added

### DW-553: doc-edit.test.ts several-edits fake re-read S2_LINES is a .cls layout IRIS cannot return (no blank line after the class brace or between members)
- source: spec-38-4-surgical-line-edit-tool.md | severity: low | fix-risk: med | footprint: in-story
- evidence: Plan probe 1 and the CR live probe 2026-10-15 show IRIS restoring member separators on save; S2_LINES is the re-read of Test.Edit.cls in the six shuffled-order rows. Their PUT-body pins (AC-2) are realistic; only the answer fields rest on the fake.
- 2026-10-15T21:53:24Z status=wontfix-accepted owner=38-4-surgical-line-edit-tool by=cr note=reopen_if=a doc-edit change keeps the S2 rows green while doc-edit-live-gate multi-edit row (replace+insert+delete) goes red

### DW-554: IRIS_GOVERNANCE in the intuitive flat shape {"iris_doc_put": false} is accepted silently and does nothing: the key stays enabled (configSource default), no warning, no fail-fast -- governance config fails OPEN
- source: lead smoke Story 38.4 (2026-10-15) | severity: high | fix-risk: low | footprint: in-epic
- evidence: built dev dist 2026-10-15: IRIS_GOVERNANCE={"iris_doc_put":false} -> iris_server_profiles iris_doc_put:true configSource default, stderr no WARN; documented shape is {"global":{...}} or {"<profile>":{...}}; a top-level key that is not a known profile, or a non-object value, should fail fast like other malformed IRIS_GOVERNANCE (M1/F-3)
- 2026-10-15T22:05:32Z status=routed owner=burndown by=lead note=smoke-found (pre-existing, Epic 32 parser); Epic 38 burn-down story must fix: reject a non-object layer value and an unknown top-level profile name at startup, with the documented shape in the message
- 2026-10-16T15:58:09Z status=routed owner=38-7-epic-38-burn-down by=burndown note=chartered into the Epic 38 burn-down story
- 2026-10-16T18:57:27Z status=resolved-by:38-7-epic-38-burn-down by=adjudication note=AC-1: governance-shaped top-level keys fail fast at startup naming the shape; valid documents and metadata start identically; built-process gate story-38-7-qa-governance-process (30 tests, zero IRIS requests on rejection); build 4520fd7; mutation-verified (spec-38-7 Verification)

### DW-555: iris_execute_tests hints, the deploy-and-test-class prompt and its generated skill still point models at iris_sql_execute for read-only queries, which the read-only preset blocks; they should name iris_sql_query
- source: _bmad-output/implementation-artifacts/spec-38-5-sql-write-safety.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: 38.5 implement review (2026-10-15): iris_sql_query (read-classified) now exists; prompt/skill text predates it
- 2026-10-16T00:13:57Z status=routed owner=38-6-editing-and-sql-safety-docs-prompt-and-capstone by=harvest note=38.6 already updates deploy-and-test-class (AC 38.6.2) and regenerates skills
- 2026-10-16T15:53:37Z status=resolved-by:38-6-editing-and-sql-safety-docs-prompt-and-capstone by=adjudication note=AC-5: running hint, iris_execute_tests description, deploy-and-test-class prompt + regenerated skill name iris_sql_query; pinned by the SDK prompt wire test and doc-claims

### DW-556: Three live gates (doc-edit-live-gate, doc-put-storage-guard-live-gate, and before this review the 38.5 gates) end with a cleanup it() that removes the shared fixtures, so they pass only while that test runs last
- source: spec-38-5-sql-write-safety.md | severity: med | fix-risk: low | footprint: in-epic
- evidence: doc-edit-live-gate.test.ts and doc-put-storage-guard-live-gate.test.ts each keep a final describe(cleanup) whose it() calls removeFixtures(); under --sequence.shuffle or a test added after it every later test loses its fixture class. Story 38.5 review moved its own gates' assertions into afterAll.
- 2026-10-16T12:35:29Z status=routed owner=burndown by=cr note=fix: move the nothing-left assertions into afterAll and delete the it(), as Story 38.5 did; re-run each armed gate
- 2026-10-16T15:58:09Z status=routed owner=38-7-epic-38-burn-down by=burndown note=chartered into the Epic 38 burn-down story
- 2026-10-16T18:57:28Z status=resolved-by:38-7-epic-38-burn-down by=adjudication note=AC-10: dev live-gate cleanup moved into afterAll; order-independent; build 4520fd7; mutation-verified (spec-38-7 Verification)

### DW-557: The 38.5 live gates copy the kill-every-ExecuteMCPv-global-containing-the-stem cleanup loop from the 38.3 and 38.4 gates instead of a shared helper in live-doc-helpers.ts
- source: spec-38-5-sql-write-safety.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: sql-safety-live-gate.test.ts:243-257 repeats doc-put-storage-guard-live-gate.test.ts:156-163 and doc-edit-live-gate.test.ts:135; the spec named the sibling to follow (a weak reason, Rule 2); the iris-mcp-all wire gate cannot import dev test helpers.
- 2026-10-16T12:35:29Z status=wontfix-accepted owner=38-5-sql-write-safety by=cr note=reopen_if=a fourth live gate copies the loop, or the loop's behavior must change in more than one file

### DW-558: A capped INSERT, UPDATE or DELETE on a table stored in IRISTEMP is not undone by the cap's rollback, yet the overCap text says 'Its row changes were undone'
- source: spec-38-5-sql-write-safety.md | severity: med | fix-risk: med | footprint: in-story
- evidence: Live 2026-10-16 default/HSCUSTOM: a persistent class with DEFAULTGLOBAL ^CacheTemp.Cr385R2 (dest mgr/iristemp), 3 rows; DELETE with maxRowsAffected 0 gave overCap 'Its row changes were undone', then COUNT(*) was 0. A GTT is unobservable: its data is ^|| and the webapp clears process-private globals between requests (same job, ^|| gone).
- 2026-10-16T13:51:09Z status=routed owner=burndown by=cr note=lead item (c): amend the CAP rolled-back text to hedge IRISTEMP storage (Rule 5) plus a docs line; storage detection is high-risk
- 2026-10-16T15:58:09Z status=routed owner=38-7-epic-38-burn-down by=burndown note=chartered into the Epic 38 burn-down story
- 2026-10-16T18:57:28Z status=resolved-by:38-7-epic-38-burn-down by=adjudication note=AC-9: overCap text hedged to journaled storage plus a docs line; build 4520fd7; mutation-verified (spec-38-7 Verification)

### DW-559: Prepublish live gates never assert that the deployed ExecuteMCPv2 BOOTSTRAP_VERSION equals the shipped embed, so a gate can pass against a stale (older or newer) deployment of the handlers it exercises
- source: _bmad-output/implementation-artifacts/spec-38-5-sql-write-safety.md | severity: med | fix-risk: low | footprint: in-epic
- evidence: 38.5 re-review 2026-10-16: sql-safety-live-gate and the other armed gates read live results without checking the deployed version; today they match (d352a6a32158); Rule #59 path dimension
- 2026-10-16T13:54:17Z status=routed owner=38-6-editing-and-sql-safety-docs-prompt-and-capstone by=cr note=the 38.6 capstone (the epic gate) asserts deployed == shipped BOOTSTRAP_VERSION before its live legs; reuse for the other gates if cheap
- 2026-10-16T15:53:37Z status=resolved-by:38-6-editing-and-sql-safety-docs-prompt-and-capstone by=adjudication note=AC-6: assertDeployedBootstrapVersion in the capstone + 38.4/38.5 wire gates, red-proven (decision 16, deployed restored to d352a6a32158); residual: non-bootstrapping dev gates still test whatever is deployed (accepted at the spec gate)

### DW-560: Existing-tool annotation divergences (spine AD-4 Known divergences): iris_sql_execute, iris_execute_command and iris_doc_put declare destructiveHint:false although each can delete or overwrite existing state
- source: _bmad-output/implementation-artifacts/spec-38-6-editing-and-sql-safety-docs-prompt-and-capstone.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: spine AD-4 Known divergences + Deferred (the Epic 38 gate routes them to one ledger entry with an owner); correcting a hint is an AD-15 sanctioned change (iris_execute_tests is already DW-498)
- 2026-10-16T15:13:57Z status=decision-pending owner=burndown by=harvest note=product call for the decision sheet: sanction the hint correction (and in which story) or keep the grandfathered hints
- 2026-10-16T15:58:09Z status=routed owner=42-1-pre-publish-package-fixes by=merge_gate note=decided=orchestrator(Lead-away) decision 18: sanction the destructiveHint correction before 1.0; DW bullet in 42.1
- 2026-10-20T23:38:03Z occurrence=43-3-human-confirmation-through-elicitation note=43.3 plan inventory: iris_ldap_manage delete, iris_x509_manage delete and iris_service_manage enable/disable/set are annotated destructiveHint false although they delete or disable; fix with the same AD-15 annotation correction
- 2026-10-21T06:26:44Z owner=42-10-pre-1-0-tool-surface-corrections by=spec_gate note=moved_from_42-1_by_wave8_decision_34_split(frozen-goldens_machinery+feature-sized_DW-652)
- 2026-10-21T16:59:07Z status=resolved-by:42-10-pre-1-0-tool-surface-corrections by=adjudication note=13_tools_now_destructiveHint_true(verdict_table,decision_39);19_S-42.10-annotations_ledger_entries;destructiveHint_cross-check_in_readonly-hint-crosscheck.test.ts;lead_smoke_built_servers_49/115_destructive_all_13_flipped

### DW-561: Epic 38 capstone, the 38.4 and the 38.5 wire gates each carry their own fixture helpers (putDoc, compileDoc, lineNumber, fixtureDocuments, fixtureGlobals, removeFixtures) instead of one promoted set in process-gate-helpers.ts
- source: _bmad-output/implementation-artifacts/spec-38-6-editing-and-sql-safety-docs-prompt-and-capstone.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: the 38.6 spec named only the env/session/Atelier helpers for promotion; three copies now
- 2026-10-16T15:13:57Z status=wontfix-accepted owner=38-6-editing-and-sql-safety-docs-prompt-and-capstone by=harvest note=reopen_if=a fourth live gate (e.g. the Epic 39 or 40 capstone) copies the fixture helpers -- then promote them into process-gate-helpers.ts in that story
- 2026-10-16T18:53:44Z occurrence=38-7-epic-38-burn-down
- 2026-10-16T18:57:09Z status=routed owner=39-6-message-forensics-docs-prompt-and-capstone by=lead note=reopen_if fired at the 38.7 review (fourth gate with its own fixture helpers); the Epic 39 capstone would be the fifth copy -- promote one set there; DW bullet in 39.6
- 2026-10-17T01:15:30Z occurrence=39-1-message-header-search
- 2026-10-17T01:15:30Z note=39.1 adds a session-parameterized docFixtures(session) to process-gate-helpers.ts instead of a fifth copy; 39.6 moves the Epic 38 gates onto it
- 2026-10-17T12:06:54Z occurrence=39-4-search-table-lookup
- 2026-10-17T12:06:54Z note=39.4 copies route/succeeded/skip/searchEntries (39.4 gate, 39.4 QA live gate) and startStub/session (39.4 QA process)
- 2026-10-17T18:23:43Z status=resolved-by:39-6-message-forensics-docs-prompt-and-capstone by=adjudication note=one promoted set of gate helpers in process-gate-helpers.ts; 18 gates migrated; gate-helper-copies.test.ts guards re-declaration (incl. denial); every gate armed green; build c158b73

### DW-562: The default @iris-mcp/all suite (vitest run, file-parallel) runs the three bootstrapping live gates (38.4, 38.5, Epic 38 capstone) at once; on a stale instance one gate's version check or legs can overlap a sibling server's redeploy and compile
- source: spec-38-6-editing-and-sql-safety-docs-prompt-and-capstone.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: vitest.config.ts sets no fileParallelism (untouched since Epic 25); only prepublish-gate.mjs runs --no-file-parallelism; bootstrap.ts has no lock; QA's serial full run was green (428)
- 2026-10-16T15:51:29Z status=escalated owner=burndown by=cr note=decide: fileParallelism false (or a serial group for the gate files) in iris-mcp-all vitest.config.ts; 1st stale run flakes
- 2026-10-16T15:58:09Z status=routed owner=38-7-epic-38-burn-down by=merge_gate note=decided=orchestrator(Lead-away) decision 17: fix now in the Epic 38 burn-down story (sanctioned AD-15 change where behavior moves)
- 2026-10-16T18:57:28Z status=resolved-by:38-7-epic-38-burn-down by=adjudication note=AC-11: @iris-mcp/all default suite serial (fileParallelism false) with a guard test; build 4520fd7; mutation-verified (spec-38-7 Verification)

### DW-563: iris_doc_edit description says STALE_CONTENT mismatches[].current can be passed back as expected unchanged without the README/prompt condition that the change must still apply to that text
- source: spec-38-6-editing-and-sql-safety-docs-prompt-and-capstone.md | severity: low | fix-risk: low | footprint: in-story
- evidence: doc-edit.ts description sentence is dictated verbatim by the 38.6 intent; the frozen refusal text already said Retry with the current text below as expected
- 2026-10-16T15:51:30Z status=by-design owner=38-6-editing-and-sql-safety-docs-prompt-and-capstone by=cr note=spec-bound: intent fixes the sentence; condition carried by the edit-and-test-class prompt step 3 and the root README

### DW-564: Generated skills/*/SKILL.md frontmatter carries the gen-skills DO-NOT-EDIT banner naming repository paths (scripts/gen-skills.mjs, packages/iris-dev-mcp/src/prompts/*.ts), which AD-28 keeps out of agent content
- source: spec-38-6-editing-and-sql-safety-docs-prompt-and-capstone.md | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: all 12 generated skills, from scripts/gen-skills.mjs (pre-existing); YAML comment in frontmatter; AD-28's mechanical check lands in Epic 41
- 2026-10-16T15:51:30Z status=wontfix-accepted owner=38-6-editing-and-sql-safety-docs-prompt-and-capstone by=cr note=reopen_if=Epic 41's AD-28 internal-reference check scans skills/ frontmatter, or a client shows SKILL.md frontmatter comments to the model
- 2026-10-16T15:51:48Z status=wontfix-accepted owner=38-6-editing-and-sql-safety-docs-prompt-and-capstone by=cr note=reopen_if=Epic 41 AD-28 internal-reference check flags the skills/ frontmatter banner

### DW-565: An unknown governance key inside a layer (a typo such as {"global":{"iris_doc_putt":false}}) is accepted silently and does nothing: the DW-554 fail-open class one level down
- source: _bmad-output/implementation-artifacts/spec-38-7-epic-38-burn-down.md | severity: med | fix-risk: med | footprint: in-epic
- evidence: 38.7 plan probe 2026-10-16; one governance document is shared by all five servers, so each server alone cannot tell another server's key from a typo -- a fix needs the cross-server key universe (iris-mcp-governance universe / deriveKeysForTool)
- 2026-10-16T17:57:29Z status=routed owner=burndown by=harvest note=overflow from the Epic 38 burn-down story: for the Epic 39 X.0 gate (warn on a key matching no tool in the suite universe)
- 2026-10-16T19:05:21Z owner=39-0-epic-38-deferred-cleanup by=x0 note=Epic 39 X.0 gate: fix in Story 39.0 (DW bullet in its epics.md block)
- 2026-10-17T00:46:58Z status=resolved-by:39-0-epic-38-deferred-cleanup by=adjudication note=AC-1..3: startup WARN per provably-dead key (never fails) + iris-mcp-governance check exits 1 on suite-unknown keys; built-process + built-CLI gates; build 628a817, mutation-verified (spec-39-0 Verification)

### DW-566: IRIS_GOVERNANCE / IRIS_GOVERNANCE_FILE JSON-parse errors embed V8's message, which can quote a snippet of the input, although governance.ts:106 and :406 say contents are never echoed
- source: _bmad-output/implementation-artifacts/spec-38-7-epic-38-burn-down.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: 38.7 plan read 2026-10-16
- 2026-10-16T17:57:29Z status=wontfix-accepted owner=38-7-epic-38-burn-down by=harvest note=reopen_if=a governance document carries a secret, or a parse-error message is reported to echo sensitive content -- then drop V8's message and report only the position

### DW-567: iris_doc_list type description offers 'cls' as an example for category CLS, but Atelier answers GET docnames/CLS/cls with HTTP 400 (CLS accepts only *)
- source: _bmad-output/implementation-artifacts/spec-38-7-epic-38-burn-down.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 38.7 plan probe 2026-10-16, IRIS 2026.2 Atelier v8
- 2026-10-16T17:57:29Z status=routed owner=burndown by=harvest note=two-way-door doc fix (<=5 lines + a pin); overflow for the Epic 39 X.0 gate
- 2026-10-16T19:05:21Z owner=39-0-epic-38-deferred-cleanup by=x0 note=Epic 39 X.0 gate: fix in Story 39.0 (DW bullet in its epics.md block)
- 2026-10-17T00:46:58Z status=resolved-by:39-0-epic-38-deferred-cleanup by=adjudication note=AC-8: shared type description, every example live-validated 200 against Atelier; old CLS/cls pair pinned as 400; build 628a817, mutation-verified (spec-39-0 Verification)

### DW-568: iris_production_manage delete passes its production-class check for a library production class (IsProductionClass of Ens.Production answers 1), so only a read-only ENSLIB stops a delete of a built-in base class
- source: spec-38-7-epic-38-burn-down.md | severity: low | fix-risk: med | footprint: in-story
- evidence: 38.7 QA observation; cr probe 2026-10-16: HSCUSTOM %Dictionary.CompiledClass holds Ens.Production and Ens.Enterprise.Production; iris_database_check ENSLIB readOnly true; the same delete was possible before 38.7 (DW-533 narrowed it to production classes)
- 2026-10-16T18:53:39Z status=wontfix-theoretical owner=38-7-epic-38-burn-down by=cr note=real if ENSLIB is mounted read-write and a delete names a library production class; then refuse a class whose source db is not the namespace routine db

### DW-569: The shared IrisHttpClient turns an HTTP 400 whose Atelier error list is empty into an empty SUCCESS (e.g. iris_doc_list type 'cls' on category CLS returned {items:[]} instead of an error) -- an error response reported as success
- source: spec-39-0-epic-38-deferred-cleanup.md (QA 2026-10-16) | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: QA 39.0: http-client.ts ~395 maps a 400 with status.errors=[] to a resolved empty result; live GET docnames/CLS/cls -> 400, tool -> {items:[]}
- 2026-10-17T00:14:32Z status=routed owner=burndown by=qa note=for the Epic 39 burn-down: a non-2xx response is an error even when status.errors is empty; pin with the live 400 pair from doc-type-description-live-gate
- 2026-10-17T18:31:11Z status=routed owner=39-7-epic-39-burn-down by=burndown note=chartered into the Epic 39 burn-down story
- 2026-10-17T21:38:00Z status=resolved-by:39-7-epic-39-burn-down by=adjudication note=every non-2xx Atelier response is an IrisApiError (iris_macro_info no-document fallback kept); built-server process test across five packages; newly erroring inputs named in the CHANGELOG; build 2e307d4 + review patches; mutation-verified (spec-39-7 Verification)

### DW-570: iris_message_resend resendFiltered executing path (the ID fetch after guard f) is exercised by no test: only MessageResendLiveTest reaches it and it starts a production in HSCUSTOM (forbidden on the shared instance)
- source: _bmad-output/implementation-artifacts/spec-39-1-message-header-search.md | severity: med | fix-risk: med | footprint: in-epic
- evidence: 39.1 review 2026-10-16; the statement is built like the dry-run sample statement the replay runs; a break fails safe (resends nothing)
- 2026-10-17T02:34:38Z status=routed owner=burndown by=harvest note=Epic 39 burn-down: drive it inside the disposable mapping-only namespace (its own Ens.Runtime) with a synthetic production, never HSCUSTOM
- 2026-10-17T03:13:38Z status=routed owner=39-2-phi-data-policy by=lead note=39.2 owns MessageResend.cls (resend preview under the PHI policy); drive the executing path in the disposable mapping-only namespace with a synthetic production, never HSCUSTOM; DW bullet in 39.2
- 2026-10-17T06:24:31Z status=resolved-by:39-2-phi-data-policy by=adjudication note=resendFiltered executing path driven live in the disposable mapping-only namespace with a synthetic production (probe showed clean start/stop; never HSCUSTOM), verified against SQL; build 549bbad

### DW-571: flake: doc-type-description-live-gate.test.ts (dev) failed once in a parallel turbo run; it compares two live listings of the shared HSCUSTOM
- source: _bmad-output/implementation-artifacts/spec-39-1-message-header-search.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: 39.1 implement 2026-10-16: passed alone and in the serial run; listings of a shared namespace can change between the two reads
- 2026-10-17T02:34:38Z status=routed owner=burndown by=harvest note=flake class (cf. DW-444): make the comparison tolerant of concurrent changes or compare a fixed filter
- 2026-10-17T05:29:28Z occurrence=39-2-phi-data-policy
- 2026-10-17T08:21:39Z occurrence=39-3-message-body-content-search
- 2026-10-17T11:24:38Z occurrence=39-4-search-table-lookup
- 2026-10-17T14:26:14Z occurrence=39-5-message-body-reader
- 2026-10-17T17:42:27Z occurrence=39-6-message-forensics-docs-prompt-and-capstone
- 2026-10-17T18:31:11Z status=routed owner=39-7-epic-39-burn-down by=burndown note=chartered into the Epic 39 burn-down story
- 2026-10-17T21:38:00Z status=resolved-by:39-7-epic-39-burn-down by=adjudication note=the iris_package_list row compares its own request and envelope; 3/3 green under churn vs old row red in 2/5; build 2e307d4 + review patches; mutation-verified (spec-39-7 Verification)

### DW-572: iris_message_search headers: on an untuned Ens.MessageHeader the 7-day window does not bound the scan when a name or status filter is set (bitmap plan over the whole history)
- source: spec-39-1-message-header-search.md | severity: med | fix-risk: high | footprint: in-story
- evidence: EXPLAIN in HSCUSTOM: item+status -> Status INTERSECT (Source UNION Target) bitmaps, master map read per id, TimeCreated tested per row, cost 19075; window only -> TimeCreated index range, cost 103.84; resendFiltered COUNT shares the WHERE
- 2026-10-17T03:11:26Z status=escalated owner=burndown by=cr note=decide the plan strategy (index hint vs TuneTable guidance) with a large-data probe; revisit the add-filters doc advice
- 2026-10-17T09:11:02Z occurrence=39-3-message-body-content-search
- 2026-10-17T18:31:10Z status=routed owner=39-7-epic-39-burn-down by=merge_gate note=decided=orchestrator(Lead-away) decision 30: bound the search statement plan only (index hint), EXPLAIN before/after; resendFiltered unchanged
- 2026-10-17T21:38:01Z status=resolved-by:39-7-epic-39-burn-down by=adjudication note=index hint on the headers/body/searchTable statements; plan rows from INFORMATION_SCHEMA.STATEMENTS read the TimeCreated range; hint red-proven with ignored index names; resendFiltered untouched (residual DW-588); build 2e307d4 + review patches; mutation-verified (spec-39-7 Verification)

### DW-573: AD-15/AC-7: no test pins that pre-existing tools/list entries (description, schema, annotations) stay unchanged; the README payload sync compares tool counts only
- source: spec-39-1-message-header-search.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: no tool-definition snapshot in any package; docs-visibility-roster-sync compares counts; the 39.1 triage log cited gen:governance-baseline:check, which checks keys only
- 2026-10-17T03:11:29Z status=routed owner=39-6-message-forensics-docs-prompt-and-capstone by=cr note=the Epic 39 capstone pins every pre-existing interop tools/list entry (snapshot or per-tool hash) so a change goes red
- 2026-10-17T18:23:43Z status=resolved-by:39-6-message-forensics-docs-prompt-and-capstone by=adjudication note=114-entry tools/list snapshot fixture + shared core + CLI (--check / --force) + default-suite test; drift and vanished tools fail, new tools reported; build c158b73

### DW-574: message-search.ts adds a fifth local toStructured copy (message-resend.ts:162, execute.ts, sqlAnalyze.ts, docdb.ts) instead of one shared helper
- source: spec-39-1-message-header-search.md | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: Rule 2 (cr 39.1): identical 5-line helper; spec Task 11 froze message-resend.ts beyond the STATUS_LABELS export; the project keeps a local copy per tool module
- 2026-10-17T03:11:31Z status=wontfix-accepted owner=39-1-message-header-search by=cr note=reopen_if=the toStructured contract changes (more than one copy must be edited) or a sixth copy is added

### DW-575: MessageSearch.TypeLabel duplicates the MessageType $Select inside MessageResend PreviewOne (MessageResend.cls:229)
- source: spec-39-1-message-header-search.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: Rule 2 (cr 39.1): spec-forced copy; PreviewOne is frozen in 39.1 (Never list) and the spec change log names 39.2 as the story that moves it onto TypeLabel
- 2026-10-17T03:11:34Z status=routed owner=39-2-phi-data-policy by=cr note=when 39.2 edits PreviewOne, call ##class(ExecuteMCPv2.REST.MessageSearch).TypeLabel(tType) instead of its own $Select
- 2026-10-17T06:24:31Z status=resolved-by:39-2-phi-data-policy by=adjudication note=PreviewOne calls MessageSearch.TypeLabel; the duplicate removed; build 549bbad

### DW-576: PHI data policy does not yet govern iris_production_logs (Text can carry segment text) or iris_message_diagram (sanitized ErrorStatus filled by parser errors with segment text); under the default redact they still show it
- source: _bmad-output/implementation-artifacts/spec-39-2-phi-data-policy.md (decision 26) | severity: med | fix-risk: med | footprint: in-epic
- evidence: 39.2 plan: TCPOutboundAdapter.cls:68,72, Parser.cls:262,287 (logs); Parser.cls:223,280, Correlator.cls:194-198 (diagram); AD-15 sanctioned only the preview change in 39.2
- 2026-10-17T03:55:04Z status=routed owner=burndown by=lead note=Epic 39 burn-down: bring both under dataPolicy (a sanctioned AD-15 change, orchestrator decision 26) or document as residual with an operator switch
- 2026-10-17T18:21:28Z occurrence=39-6-message-forensics-docs-prompt-and-capstone
- 2026-10-17T18:31:10Z status=routed owner=39-7-epic-39-burn-down by=burndown note=decision 31: under block withhold message-derived text of iris_production_logs/iris_message_diagram; redact/allow unchanged and documented residual
- 2026-10-17T21:38:01Z status=resolved-by:39-7-epic-39-burn-down by=adjudication note=under block iris_production_logs and iris_message_diagram withhold message-derived text with fixed reasons; redact/allow byte-identical; built interop process test; build 2e307d4 + review patches; mutation-verified (spec-39-7 Verification)

### DW-577: MessageSearch Hl7Text serializes the whole HL7 message before comparing its size with the cap (a large body is fully materialized first)
- source: _bmad-output/implementation-artifacts/spec-39-2-phi-data-policy.md | severity: med | fix-risk: med | footprint: in-epic
- evidence: 39.2 implement review 2026-10-16 (unverified; no tool reaches Hl7Text yet; Story 39.5 is its first consumer)
- 2026-10-17T05:29:28Z status=routed owner=39-5-message-body-reader by=harvest note=39.5: check the size bound before full serialization, or stream with a cap; pin with a large synthetic body
- 2026-10-17T06:22:00Z occurrence=39-2-phi-data-policy
- 2026-10-17T15:52:37Z status=resolved-by:39-5-message-body-reader by=adjudication note=AC-6: Hl7Size precheck sums stored segment sizes (and batch children) and refuses tooLarge before Hl7Text serializes; timing row on a 2,000,000+ char body + exact-size row, mutation-verified; build 5e02f47

### DW-578: redactHl7 keeps a line split off a free-text field by a raw LF when it starts with a known HL7 or Z-segment name and the field separator (the name, and a reviewed segment's kept positions)
- source: spec-39-2-phi-data-policy.md | severity: low | fix-risk: high | footprint: in-story
- evidence: CR probe on the patched built dist: NTE-3 split before 'ZOE|x' gives ZOE|***; before 'PID|v|...|w' keeps PID-1/PID-8; unknown names (LEE, DOE|) now refuse
- 2026-10-17T06:22:00Z status=wontfix-accepted owner=39-2-phi-data-policy by=cr note=reopen_if=a 39.5 live sample shows a split-off line kept by name; a fix needs DocType structure validation

### DW-579: A tools/call the MCP SDK rejects as schema-invalid never reaches handleToolCall, so it is never audited (AD-3 step 1 Zod validation; AD-19 one entry per call)
- source: spec-39-3-message-body-content-search.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: server-base.ts:1178 registerTool passes inputSchema, so the SDK validates before the audited chokepoint; the 39.3 gate audit row (story-39-3-body-search-live-gate.test.ts:1120) sees an entry for the valid call only
- 2026-10-17T09:11:02Z status=escalated owner=burndown by=cr note=decide: validate inside the chokepoint (permissive SDK schema) or amend AD-3/AD-19; recheck after the Epic 43 SDK move
- 2026-10-17T18:31:10Z status=routed owner=43-1-framework-migration-to-sdk-v2 by=merge_gate note=decided=orchestrator(Lead-away) decision 33: the SDK v2 call-path rewrite audits schema-invalid calls (one entry, outcome error, no argument values); DW bullet in 43.1
- 2026-10-20T09:47:18Z status=resolved-by:43-1-framework-migration-to-sdk-v2 owner=43-1-framework-migration-to-sdk-v2 by=lead note=delivered: validation runs inside the audit wrapper of the owned tools/call; a schema-invalid call writes one entry (outcome error, paramKeys only, never params even with IRIS_AUDIT_LOG_PARAMS=true; unknown/hidden unaudited); pinned by story-43-1-schema-invalid-audit, story-43-1-qa-dw579-process, the handler golden and compat rows; lead smoke: armed story-39-3 live gates pass

### DW-580: iris_message_search searchTable matches only headers whose body class is exactly the Search Table's DOCCLASS; indexed bodies of a DOCCLASS subclass are left out unless bodyClass names that subclass
- source: spec-39-4-search-table-lookup.md | severity: med | fix-risk: med | footprint: in-story
- evidence: MessageSearch.cls:996-1004 binds DOCCLASS via HeaderWhere; IRIS IndexDoc accepts %Extends(DOCCLASS), and Ens.SearchTableBase.SearchHeader and EnsPortal/MsgFilter/Assistant.cls:1502-1511 match subclasses
- 2026-10-17T12:07:01Z status=by-design owner=39-4-search-table-lookup by=cr note=spec I7/Boundaries; documented in the description; reopen by spec amendment to match subclasses (Ens.IsASub) as SearchHeader does

### DW-581: No test drives MessageSearch.SearchTablesConfigured to a SQL failure, so a regression that answers notApplicable for a failed configuration read would stay green
- source: spec-39-4-search-table-lookup.md | severity: low | fix-risk: med | footprint: in-story
- evidence: no test references the error path; forcing a failure in an Interoperability namespace needs a privilege-limited user (no security changes on the shared instance) or a test seam
- 2026-10-17T12:07:03Z status=wontfix-accepted owner=39-4-search-table-lookup by=cr note=reopen_if=SearchTablesConfigured changes, or a namespace with SearchTableProp rows answers notApplicable

### DW-582: AD-12's recorded IRIS-side exceptions do not name Search Table value normalization (MessageSearch.SearchTableValue mirrors Ens.VDoc.SearchTableGenerator's stored form)
- source: spec-39-4-search-table-lookup.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: spec I4 places it under AD-12 (PropType read in the same handler, one round trip); the spine's AD-12 exception list names identifier and operator validation only
- 2026-10-17T12:07:06Z status=wontfix-accepted owner=39-4-search-table-lookup by=cr note=reopen_if=another handler adds IRIS-side value normalization, or a review files AD-12 against SearchTableValue

### DW-583: iris_message_body under allow cannot show the content of a persistent body held in a character-stream property (HS.Message.XMLMessage ContentStream): the dump rules give its class and size only
- source: spec-39-5-message-body-reader.md | severity: med | fix-risk: med | footprint: in-story
- evidence: irislib/HS/Message/XMLMessage.cls:1,13 (%Persistent + %XML.Adaptor, payload in ContentStream); MessageBody.cls PropertyDump stream branch; Design Notes dump rules (spec-bound)
- 2026-10-17T15:49:37Z status=decision-pending owner=burndown by=cr note=decide: under allow, render a character-stream property's text (to maxChars) for persistent bodies, or a HealthShare renderer
- 2026-10-17T18:31:10Z status=routed owner=39-7-epic-39-burn-down by=merge_gate note=decided=orchestrator(Lead-away) decision 32: render character-stream body content under allow only, bounded by maxChars; redact withholds; block kind-only
- 2026-10-17T21:38:01Z status=resolved-by:39-7-epic-39-burn-down by=adjudication note=PropertyDump renders character-stream text under allow within one shared maxChars budget; redact withholds; block kind-only; live gate with an HS.Message.XMLMessage body; build 2e307d4 + review patches; mutation-verified (spec-39-7 Verification)

### DW-584: iris_metrics_interop 24-hour error count (Monitor.cls:579) counts Event Log Type=3 (Warning; Error is 2) and compares a local $Horolog cutoff with UTC TimeLogged
- source: _bmad-output/implementation-artifacts/spec-39-7-epic-39-burn-down.md | severity: med | fix-risk: low | footprint: out-of-footprint
- evidence: 39.7 plan source read 2026-10-17 (Ens.DataType.LogType values 1-6); unverified live
- 2026-10-17T20:40:17Z status=routed owner=burndown by=harvest note=overflow for the Epic 40 X.0 gate: probe, then fix Type and the UTC cutoff
- 2026-10-17T21:45:49Z status=routed owner=40-0-epic-39-deferred-cleanup by=x0 note=Epic 40 X.0 gate: probe then fix or close with evidence in Story 40.0 (DW bullet in its epics.md block)
- 2026-10-18T00:08:43Z status=resolved-by:40-0-epic-39-deferred-cleanup by=adjudication note=errorCount24h counts Type 2 over a UTC cutoff from Monitor.UtcCutoff ($ZTimeStamp, never $Horolog); messageCount24h shares it (decision 38); live gate 3/2 at process zones 0, 420 and -600 through the route's own collector; build b3d11b1 + review patches 898ae48; mutation-verified (spec-40-0 Verification); lead smoke 82/82 armed

### DW-585: iris_production_logs type filter probably matches nothing: the EventLog handler binds the display name (Error) to Type = ? in logical select mode, but Type is an integer (Ens.DataType.LogType)
- source: _bmad-output/implementation-artifacts/spec-39-7-epic-39-burn-down.md | severity: med | fix-risk: low | footprint: out-of-footprint
- evidence: 39.7 plan source read 2026-10-17; needs a probe before any fix
- 2026-10-17T20:40:17Z status=routed owner=burndown by=harvest note=overflow for the Epic 40 X.0 gate: probe with synthetic Event Log rows in a disposable namespace, then map display name to logical value
- 2026-10-17T21:45:49Z status=routed owner=40-0-epic-39-deferred-cleanup by=x0 note=Epic 40 X.0 gate: probe then fix or close with evidence in Story 40.0 (DW bullet in its epics.md block)
- 2026-10-18T00:08:43Z status=resolved-by:40-0-epic-39-deferred-cleanup by=adjudication note=Interop.LogTypeValue maps the six display names to their stored numbers (equal to the live Ens.DataType.LogType lists); numbers and unknown values pass through (AD-33); every type pinned on the wire against a SQL oracle; build b3d11b1 + review patches 898ae48; mutation-verified (spec-40-0 Verification); lead smoke 82/82 armed

### DW-586: Under block, iris_message_diagram leaves a per-session generation failure text (Generation failed for session N: <text> in warnings[] and the Mermaid %% line) unchanged; only the Correlator Error on message texts are rewritten
- source: _bmad-output/implementation-artifacts/spec-39-7-epic-39-burn-down.md | severity: med | fix-risk: low | footprint: in-epic
- evidence: 39.7 implement review 2026-10-17 (unverified whether <text> can carry message content)
- 2026-10-17T20:40:17Z status=routed owner=burndown by=harvest note=overflow for the Epic 40 X.0 gate: probe what <text> can carry; withhold under block if message-derived
- 2026-10-17T21:35:25Z occurrence=39-7-epic-39-burn-down
- 2026-10-17T21:45:49Z status=routed owner=40-0-epic-39-deferred-cleanup by=x0 note=Epic 40 X.0 gate: probe then fix or close with evidence in Story 40.0 (DW bullet in its epics.md block)
- 2026-10-18T00:08:43Z status=wontfix-theoretical by=adjudication note=closed with evidence (spec-40-0 Design Notes): the generator failure text carries only a SQL schema error or a system error name and location, and no reachable code path puts message content in it; Diagram/*.cls and diagram.ts byte-identical; reopen_if=a Diagram stage's exception data or SQL %Message echoes a header field value

### DW-587: Under block, the trace-message-flow prompt and its generated skill give no rule for withheld Event Log and diagram error text: steps 5-6 ask what the error log says, with no report-the-reason, never-read-it-another-way line like step 3 has for bodies
- source: spec-39-7-epic-39-burn-down.md | severity: med | fix-risk: low | footprint: out-of-footprint
- evidence: traceMessageFlow.ts steps 4-6 unchanged by 39.7 vs step 3 body rule; the 39.7 Docs table omits the prompt (Rule 56); 39.6 CHANGELOG treats a prompt-body change as AD-15 sanctioned
- 2026-10-17T21:35:25Z status=escalated owner=burndown by=cr note=decide at the Epic 40 X.0 gate: add the block rule to steps 4-5 (AD-15 prompt-body change, regenerate skills) or accept
- 2026-10-17T21:41:21Z note=decided=orchestrator(Lead-away) decision 36: fix the trace-message-flow prompt text (sanctioned AD-15 prompt change) in the Epic 40 X.0 story
- 2026-10-17T21:45:49Z status=routed owner=40-0-epic-39-deferred-cleanup by=x0 note=Epic 40 X.0 gate: decision 36 applied; fix the prompt text in Story 40.0 (DW bullet in its epics.md block)
- 2026-10-18T00:08:43Z status=resolved-by:40-0-epic-39-deferred-cleanup by=adjudication note=trace-message-flow steps 4-6 carry the block report-the-reason, never-read-it-another-way rule; SKILL.md regenerated; built interop process over stdio with arguments omitted; build b3d11b1 + review patches 898ae48; mutation-verified (spec-40-0 Verification); lead smoke 82/82 armed

### DW-588: DW-572 residual: iris_message_resend filtered mode (resendFiltered) keeps the history-wide Status/Source/Target bitmap plan on an untuned Ens.MessageHeader, because decision 30 left its statements unchanged
- source: spec-39-7-epic-39-burn-down.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: DW-572 evidence: resendFiltered COUNT shares the WHERE; decision 30: resendFiltered stays unchanged; MessageResend.cls not in the 39.7 diff; nothing carries the residual once DW-572 resolves
- 2026-10-17T21:35:25Z status=escalated owner=burndown by=cr note=decide at the Epic 40 X.0 gate: HEADERHINT in resendFiltered (its pins move) or a tuning note; filtered resend is a default-disabled write
- 2026-10-17T21:41:21Z status=wontfix-accepted by=merge_gate note=decided=orchestrator(Lead-away) decision 37: reopen_if=an operator enables iris_message_resend resendFiltered and a dry run on a large Ens.MessageHeader exceeds the Web Gateway timeout, or a measured EXPLAIN on a tuned table shows the hint changes no results -- then add the same index hint to resendFiltered with its byte-identity pin re-captured

### DW-589: iris_alerts_manage reset builds clearedAt from local $Horolog and appends a literal Z, so on a non-zero time zone it labels local time as UTC (the DW-584 defect class)
- source: _bmad-output/implementation-artifacts/spec-40-0-epic-39-deferred-cleanup.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 40.0 implement review 2026-10-17: Monitor.cls ~960 $Translate($ZDateTime($Horolog,3,1)," ","T")_"Z"; instance runs at $ZTimeZone 0 so invisible live; pre-existing
- 2026-10-17T23:04:40Z status=routed owner=burndown by=harvest note=overflow for the Epic 40 burn-down: use $ZTimeStamp (as UtcCutoff does) and pin under a per-process $ZTimeZone
- 2026-10-19T01:44:17Z status=routed owner=40-5-epic-40-burn-down by=burndown note=Epic 40 burn-down gate: chartered into Story 40.5 (DW bullet in its epics.md block)
- 2026-10-19T04:15:02Z status=resolved-by:40-5-epic-40-burn-down by=adjudication note=AlertsManage clearedAt comes from Monitor.UtcStamp ($ZTimeStamp); OS tests at fixed instants and process zones 420/-600, and a falsifiable source pin on the route (the reset route is never called on the shared instance); build 1fdda9e + review patches 506fd0c; mutation-verified (spec-40-5 Verification, Rule 48); lead smoke 116/116 armed + OS classes

### DW-590: Under block, the recover-stuck-production prompt step 3 calls iris_production_logs with no report-the-reason, never-read-it-another-way rule for withheld Event Log text (the rule DW-587 added to trace-message-flow)
- source: _bmad-output/implementation-artifacts/spec-40-0-epic-39-deferred-cleanup.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 40.0 implement review 2026-10-17: recoverStuckProduction.ts:54 says nothing about textPolicy; decision 36 scoped DW-587 to trace-message-flow; a prompt-text change is a sanctioned AD-15 change
- 2026-10-17T23:04:40Z status=escalated owner=burndown by=harvest note=decide at the Epic 40 burn-down decision sheet (same shape as decision 36)
- 2026-10-19T01:44:17Z status=routed owner=40-5-epic-40-burn-down by=merge_gate note=decided=orchestrator(Lead-away) decision 65: add the block report-the-reason rule to recover-stuck-production step 3 (sanctioned AD-15 prompt change) in Story 40.5
- 2026-10-19T04:15:02Z status=resolved-by:40-5-epic-40-burn-down by=adjudication note=recover-stuck-production step 3 carries the block report-the-reason, never-read-it-another-way rule (decision 65); skill regenerated; built interop server over stdio; build 1fdda9e + review patches 506fd0c; mutation-verified (spec-40-5 Verification, Rule 48); lead smoke 116/116 armed + OS classes

### DW-591: gen:bootstrap rewrites bootstrap-classes.ts even when its content is unchanged, so an idempotence re-run after a build leaves the shared dist older than its source and every armed live gate skips or fails as stale until shared is rebuilt
- source: _bmad-output/implementation-artifacts/spec-40-0-epic-39-deferred-cleanup.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 40.0 implement 2026-10-17; scripts/gen-bootstrap.mjs:180 writeFileSync unconditional; staleDistReason/checkDistFresh compare mtimes
- 2026-10-17T23:04:41Z status=routed owner=burndown by=harvest note=overflow for the Epic 40 burn-down: write only when content differs, and pin it
- 2026-10-19T01:44:17Z status=routed owner=40-5-epic-40-burn-down by=burndown note=Epic 40 burn-down gate: chartered into Story 40.5 (DW bullet in its epics.md block)
- 2026-10-19T04:15:02Z status=resolved-by:40-5-epic-40-burn-down by=adjudication note=gen:bootstrap writes bootstrap-classes.ts only when the whole content differs (prints Unchanged otherwise, mtime untouched); drift and idempotence tests unchanged, hand-edit and round-trip cases pinned in scratch trees; build 1fdda9e + review patches 506fd0c; mutation-verified (spec-40-5 Verification, Rule 48); lead smoke 116/116 armed + OS classes

### DW-592: Monitor.cls CollectInteropMetrics and Interop.cls EventLog bind the UTC cutoff and the type number through %ExecDirect at the process default select mode, not the explicit %SelectMode=0 MessageSearch.cls uses for the same Ens.DataType.UTC comparison
- source: _bmad-output/implementation-artifacts/spec-40-0-epic-39-deferred-cleanup.md | severity: low | fix-risk: med | footprint: in-story
- evidence: 40.0 cr 2026-10-17: %SQL.Statement %SelectMode defaults to $zu(115,5); only a non-logical process default (nothing in src sets it) shifts the cutoff; fix moves BOOTSTRAP_VERSION
- 2026-10-18T00:04:04Z status=wontfix-accepted owner=40-0-epic-39-deferred-cleanup by=cr note=reopen_if=a REST worker runs with $zu(115,5)'=0, or Monitor/Interop.cls next change (fix as MessageSearch.cls:1119)

### DW-593: Mocked iris_production_logs entries in interop monitor.test.ts and logs-diagram-policy.test.ts carry type "Error" where the route returns the stored number (Rule #54 fake shape)
- source: _bmad-output/implementation-artifacts/spec-40-0-epic-39-deferred-cleanup.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 40.0 cr 2026-10-17: monitor.test.ts:26, logs-diagram-policy.test.ts:46,146; Interop.cls EventLog sets type from tRS.Type (2); no assertion reads the field
- 2026-10-18T00:04:04Z status=wontfix-accepted owner=40-0-epic-39-deferred-cleanup by=cr note=reopen_if=a test or tool reads an Event Log entry's type, or these mocks are next edited

### DW-594: The 40.0 QA gate re-implements small helpers instead of extending shared ones: its seed put/compile/check (putCompileSeed is private) and rawLogs/idsOf/LogsContent copied from the burn-down gate
- source: _bmad-output/implementation-artifacts/spec-40-0-epic-39-deferred-cleanup.md | severity: low | fix-risk: low | footprint: in-story
- evidence: 40.0 cr 2026-10-17: story-40-0-qa-live-gate beforeAll vs interop-namespace-fixture.ts putCompileSeed; rawLogs in both 40.0 gates; inline QA seeds follow the 39.3/39.5 QA gates
- 2026-10-18T00:04:04Z status=wontfix-accepted owner=40-0-epic-39-deferred-cleanup by=cr note=reopen_if=a third gate declares rawLogs or idsOf, or another file needs Story40Q.Seed

### DW-595: Coverage Runner.ReadCounts reads the Line-by-Line counts right after RunTest with no readiness check, so a suite that finishes inside the monitor's start-up delay could read zero counts and report 0% as a complete result
- source: _bmad-output/implementation-artifacts/spec-40-1-line-coverage-probe-and-engine.md | severity: med | fix-risk: low | footprint: in-epic
- evidence: 40.1 review 2026-10-17 (Blind), claim from reading only: ResultExecute returns zero rows without an error for an unknown routine, so a premature read would be silent; every gate run read correct counts; settle with a probe that starts a session and reads the same process's counts at once
- 2026-10-18T04:15:06Z status=routed owner=40-2-coverage-reports-and-targets by=harvest note=probe first; 40.2 consumes the counts for its per-class/per-method summary
- 2026-10-18T05:28:57Z occurrence=40-1-line-coverage-probe-and-engine
- 2026-10-18T13:33:41Z status=wontfix-theoretical by=adjudication note=40.2 plan probe 2026-10-17: in the process that calls Start, code run right after Start is counted and its counts read at once with no wait, in 3 rounds; the runner is that process; reopen_if=a completed run reports zero counts for a routine whose tests ran

### DW-596: The coverage Status route builds one nested pair per counted line and per command line of the whole run on every read of a terminal run; the 200,000-line cap and 20-run retention were sized from SyntaxColor/Result timings, not measured on the Status path
- source: _bmad-output/implementation-artifacts/spec-40-1-line-coverage-probe-and-engine.md | severity: med | fix-risk: low | footprint: in-epic
- evidence: 40.1 review 2026-10-17 (Blind), claim from reading only (REST/Coverage.cls BuildRoutines); the gate fixture has 48 lines; settle by measuring Status time, response bytes and process memory for a ~200,000-line routine
- 2026-10-18T04:15:06Z status=routed owner=40-2-coverage-reports-and-targets by=harvest note=measure before 40.2 builds its summary on the Status payload; Rule #38 output caps are not scan caps
- 2026-10-18T13:33:42Z status=wontfix-accepted by=adjudication note=measured at the 200,000-line cap (40.2 implement): one terminal Status read 0.62 s over HTTP, 4.8 MB, 62.8 MB IRIS process memory, inside the 2 s budget; encoding kept; reopen_if=a Status read at the cap exceeds 2 s or runs out of memory

### DW-597: ExecuteMCPv2.REST.UnitTest:BuildTestSpec joins a package's classes as :A;:B, which RunTest reads as class A with a method named B, so POST /tests with level package runs no test
- source: _bmad-output/implementation-artifacts/spec-40-1-line-coverage-probe-and-engine.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 40.1 verification-gap review, captured live 2026-10-17: a package coverage run of Story401 ran 0 tests until REST.Coverage.TestSpec rewrote the spec as :A;B (then 5 ran); no MCP tool calls POST /tests; UnitTestTest pins only the string shape
- 2026-10-18T04:15:06Z status=routed owner=burndown by=harvest note=overflow for the Epic 40 burn-down: fix BuildTestSpec at its source (then TestSpec's rewrite can go) and pin a package run
- 2026-10-19T01:44:17Z status=routed owner=40-5-epic-40-burn-down by=burndown note=Epic 40 burn-down gate: chartered into Story 40.5 (DW bullet in its epics.md block)
- 2026-10-19T04:15:02Z status=resolved-by:40-5-epic-40-burn-down by=adjudication note=BuildTestSpec joins a package's classes as :A;B; the coverage TestSpec rewrite is removed; POST /tests and iris_test_coverage package runs pinned live (3 classes, 6 methods) in disposable namespaces; iris_execute_tests' own path pinned unchanged; build 1fdda9e + review patches 506fd0c; mutation-verified (spec-40-5 Verification, Rule 48); lead smoke 116/116 armed + OS classes

### DW-598: A coverage run whose Line-by-Line session loaded fewer routines than its routine list fails both release proofs, and the next start kills its node as disproved, so the suite's own session is orphaned and every later start is refused foreign
- source: spec-40-1-line-coverage-probe-and-engine.md | severity: med | fix-risk: low | footprint: in-story
- evidence: 40.1 rework re-review 2026-10-18 (Edge, verified by reading): LineByLine.Start loads routines through $$LIST^%R and silently skips a missing .obj (irislib LineByLine.cls:56-70); ProofFailure's ListsEqual then fails for runner and supervisor, Finish keeps the node, and NodeDisproved (count mismatch) kills it
- 2026-10-18T07:26:21Z status=routed owner=40-2-coverage-reports-and-targets by=cr note=probe first: Runner.Run checks GetRoutineCount against the run's list right after Start and stops at once with a startError
- 2026-10-18T13:33:42Z status=resolved-by:40-2-coverage-reports-and-targets by=adjudication note=the runner checks right after Start that the session loaded every listed routine (Job.SessionScopeFailure, LoadedAsListed) and on a mismatch fails the run naming the routine, runs no test and stops its own proven session (Runner.RecordUnstoppedSession on a non-clean stop); zero-routine session case (row 13b) included; gate rows 13/13b live, mutation-verified; 4 armed coverage gates 79/79 at lead smoke

### DW-599: Spine AD-27 and the round-1 HIGH-2 note say an all-processes or paused session still reports the previous scoped session's list; the rework probe on the same build saw the starting process and others instead
- source: spec-40-1-line-coverage-probe-and-engine.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 40.1 rework re-review 2026-10-18 (Blind, Gap, Auditor): ARCHITECTURE-SPINE.md AD-27 'What proves a session is the suite's' vs spec Spec Change Log rework-1 probe and Verification mutation line for MonitorActive; the mode-2-only rule holds under both readings
- 2026-10-18T07:26:21Z status=wontfix-accepted owner=40-1-line-coverage-probe-and-engine by=cr note=lead may reword the AD-27 rationale (Rule 20); reopen_if=a later AD-27 story bases a decision on what $ZU(84,10,2) reads in mode 1 or 0

### DW-600: The coverage live gates declare their own copies of the same helpers (fixtureCall, monitorState, coverageGlobal, runCounter, expectIdle, rawStatus, releaseLeftover, coverage, poll, wireOptions, sourceOf) and the fixture HoldRunnerLock repeats HoldMonitorLock
- source: spec-40-2-coverage-reports-and-targets.md | severity: low | fix-risk: med | footprint: in-story
- evidence: Up to four gate files (story-40-1-coverage, story-40-1-qa, story-40-2-coverage-reports, story-40-2-qa live gates) declare the helpers, mostly verbatim; the spec's stated reason is only that the 40.2 gate follows the 40.1 gate shape (Rule 2, weak reason)
- 2026-10-18T11:35:23Z status=wontfix-accepted owner=40-2-coverage-reports-and-targets by=cr note=reopen_if=a coverage gate's copy of expectIdle or another shared-instance check diverges from another gate's copy
- 2026-10-19T04:12:15Z occurrence=40-5-epic-40-burn-down

### DW-601: A freshly compiled class whose only methods with INT code have bodies of preprocessor lines alone (#; or #dim) reads source.reason not-up-to-date: IsDirective records those lines as 0, so lineMapIsGone cannot tell the class from one whose line map is gone
- source: spec-40-2-coverage-reports-and-targets.md | severity: med | fix-risk: med | footprint: in-story
- evidence: CR re-review 2026-10-18, live: fresh ExecuteMCPv2.Temp.CR402Stub (IsUpToDate 1, $Data(^rMAP)=10) gives OnHook [0]/label 7, Declared [0]/label 5; built dist -> {reason:not-up-to-date}, verdict FAIL; a doc-only edit gives the same shape with ^rMAP 0
- 2026-10-18T13:27:45Z status=routed owner=40-4-test-depth-docs-prompt-and-capstone by=cr note=fix: raw class flag from $Data(^rMAP(class)) in SourceMap; exact label via cMETHrtnlabel also closes the 31-char residual
- 2026-10-19T01:32:46Z status=resolved-by:40-4-test-depth-docs-prompt-and-capstone by=adjudication note=SourceMap records $Data(^rMAP(class)) (10 fresh, 0 stale) and each method's compiled label (cMETHrtnlabel; a %-named method with an empty RtnLabel uses its name cut to 31 characters); the TypeScript stale rule uses lineMap; a directive-only fresh class is no longer not-up-to-date and a stale %-only class no longer exports at line-rate 1; build 27d04e5 + review patches 36d2f90; mutation-verified (spec-40-4 Verification); lead smoke: 9 Epic 40 gates armed 262/262

### DW-602: IsDirective drops a #dim line that carries an initial value (#dim tSC As %Status = $$$OK), which compiles to an executable Set: the statement is never a class line and its INT line counts as generated, against the AC-1 executable rule; the dev README and CHANGELOG state it as never a class line
- source: spec-40-2-coverage-reports-and-targets.md | severity: med | fix-risk: med | footprint: in-story
- evidence: CR re-review 2026-10-18, live: ExecuteMCPv2.Temp.CR402Probe DimInit -> INT 16 'Set tSC=1' (C:set), raw intLines [0,17]/label 15; built dist reports only line 7 and generated 1; the idiom skews percent per method
- 2026-10-18T13:27:45Z status=routed owner=40-4-test-depth-docs-prompt-and-capstone by=cr note=fix: keep INTLine's line for a #dim with '=' outside parens (or a raw per-line kind flag, TS decides); correct the README/CHANGELOG sentence
- 2026-10-19T01:32:46Z status=resolved-by:40-4-test-depth-docs-prompt-and-capstone by=adjudication note=an initializing #dim is an executable class line at its own line; a non-initializing #dim whose trailing comment holds = (// ; or /* */, strings respected) is not; README and CHANGELOG corrected; build 27d04e5 + review patches 36d2f90; mutation-verified (spec-40-4 Verification); lead smoke: 9 Epic 40 gates armed 262/262

### DW-603: The Story 40.1 and 40.2 coverage gates and their QA gates each still declare their own copy of the instance-wide monitor helpers (monitorState, coverageGlobal, expectMonitorIdle, releaseLeftoverSession) that testproduction-gate-helpers.ts now shares for the two Story 40.3 gates
- source: spec-40-3-testproduction-runs.md | severity: med | fix-risk: low | footprint: in-epic
- evidence: story-40-1-coverage-live-gate, story-40-1-qa-live-gate, story-40-2-coverage-reports-live-gate and story-40-2-qa-live-gate each define the four helpers at top level (Rule 2 near-copies); a fix to the StopIfList safety net or the idle check in one copy does not reach the others
- 2026-10-18T17:35:54Z status=routed owner=burndown by=cr note=Rule 2; move the four gates onto the shared helpers (a monitor-only module if the TestProduction helpers do not fit) and re-run them armed
- 2026-10-19T01:00:23Z occurrence=40-4-test-depth-docs-prompt-and-capstone
- 2026-10-19T01:44:17Z status=routed owner=40-5-epic-40-burn-down by=burndown note=Epic 40 burn-down gate: chartered into Story 40.5 (DW bullet in its epics.md block)
- 2026-10-19T04:15:02Z status=resolved-by:40-5-epic-40-burn-down by=adjudication note=the 40.1/40.2 gates, the capstone and 40.4 QA use the shared monitor-gate-helpers.ts; the copy guard learns the moved names; all 11 Epic 40 gates armed green; build 1fdda9e + review patches 506fd0c; mutation-verified (spec-40-5 Verification, Rule 48); lead smoke 116/116 armed + OS classes

### DW-604: Spine AD-15's Story 40.3 bullet (decision #60) names a namespace that cannot see the ExecuteMCPv2 classes as unguarded, but not the rework-1 case of a namespace holding its own copy of an earlier build without ProductionGuard
- source: spec-40-3-testproduction-runs.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: UnitTest.cls ProductionCheck now answers proceed unguarded where a namespace's own pre-40.3 copy lacks ProductionGuard (lead rework item 2); CHANGELOG, tool_support.md and the dev README state it, the spine AD-15 bullet does not
- 2026-10-18T19:52:53Z status=wontfix-accepted owner=40-3-testproduction-runs by=cr note=spine is lead-owned (Rule 20); the CHANGELOG, where AD-15's list is pruned at the Epic 42 retro, names it. reopen_if=the AD-15 bullet is cited to decide an older-copy namespace

### DW-605: POST /tests (ExecuteMCPv2.REST.UnitTest:RunTests) passes its raw target into BuildTestSpec and %UnitTest.Manager:RunTest, which reads ';' as more classes, ',' as more specs and '^' as setup code it runs with do @..., so a REST caller can run arbitrary classmethods and unguarded TestProduction classes
- source: spec-40-3-testproduction-runs.md | severity: med | fix-risk: low | footprint: out-of-footprint
- evidence: irislib/%UnitTest/Manager.cls BeforeRunTest (d:before'="" @before), RunOneTestSuite ';' split and RunTest ',' split; RunTests validates only that target is non-empty. The MCP path (iris_execute_tests method segment) was closed in Story 40.3's re-review
- 2026-10-18T19:52:59Z status=wontfix-theoretical owner=40-3-testproduction-runs by=cr note=no MCP tool calls POST /tests, and a REST caller with webapp access already holds POST /command. Real if a tool starts calling RunTests
- 2026-10-19T04:12:15Z occurrence=40-5-epic-40-burn-down

### DW-606: orchestrator-decisions-wave-6.md pause banner still says the run is paused after run_resumed, and its ~20:40Z time disagrees with the cycle log's 20:31:56Z
- source: spec-40-3-testproduction-runs.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: banner: Run paused 2026-10-18 (~20:40Z); cycle-log-epic-40.md: run_paused 20:31:56Z, run_resumed 20:56:25Z (0f996c1 did not touch the banner)
- 2026-10-18T21:41:52Z status=wontfix-accepted owner=40-3-testproduction-runs by=cr note=lead-owned run-state banner, rewritten at each pause/resume; reopen_if=a resume or merge gate reads the banner and treats the run as paused

### DW-607: ProductionGuardTest's guard-and-dictionary agreement loop takes its expected value from %Dictionary.Classname:IsValid, the same function IsClassName now calls, so it cannot fail; the claim that every compilable class name passes the guard's name check is pinned only by one CJK sample, not against the compiler's own validator
- source: _bmad-output/implementation-artifacts/spec-40-3-testproduction-runs.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: lead scoped re-review of 47412c4 (2026-10-18): ProductionGuardTest.cls:125-127; IsClassnameValid^%occName (behind $System.OBJ.IsValidClassname) source is not in the irislib snapshot
- 2026-10-18T21:53:57Z status=routed owner=burndown by=harvest note=overflow for the Epic 40 burn-down: take the expected value from $System.OBJ.IsValidClassname for non-existent names, or drop the loop and keep the CJK assertions
- 2026-10-19T01:44:17Z status=routed owner=40-5-epic-40-burn-down by=burndown note=Epic 40 burn-down gate: chartered into Story 40.5 (DW bullet in its epics.md block)
- 2026-10-19T04:15:02Z status=resolved-by:40-5-epic-40-burn-down by=adjudication note=ProductionGuardTest's agreement loop takes its expected value from $System.OBJ.IsValidClassname (independent of IsClassName); "" asserted separately; mutation to an ASCII-only check goes red; build 1fdda9e + review patches 506fd0c; mutation-verified (spec-40-5 Verification, Rule 48); lead smoke 116/116 armed + OS classes

### DW-608: Once, a freshly compiled class (UDL save plus Compile cuk-d) showed $Data(^rMAP(class)) 0 while IsUpToDate was 1, so SourceMap would record lineMap 0 and coverage would read the class not-up-to-date (a false FAIL)
- source: _bmad-output/implementation-artifacts/spec-40-4-test-depth-docs-prompt-and-capstone.md | severity: low | fix-risk: med | footprint: in-story
- evidence: 40.4 implement probe 2026-10-18 22:43 in HSCUSTOM, two brand-new classes; 12 later probe rounds, about 10 capstone runs and every OS run gave 10; cause not found; errs only toward a false FAIL (CHANGELOG known limits)
- 2026-10-19T00:11:38Z status=wontfix-theoretical owner=40-4-test-depth-docs-prompt-and-capstone by=harvest note=reopen_if=a capstone or OS run shows lineMap 0 straight after a compile
- 2026-10-19T01:24:40Z status=wontfix-accepted by=adjudication note=lead correction (40.4 code review): the event was observed once, so it is an accepted residual, not theoretical; errs only toward a false FAIL; reopen_if=a capstone or OS run shows lineMap 0 straight after a compile

### DW-609: The edit-and-test-class prompt calls iris_execute_tests but has no PRODUCTION_BUSY note, so under the Story 40.3 guard an agent has no instruction to report the refusal rather than stop the other production to get its tests to run
- source: _bmad-output/implementation-artifacts/spec-40-4-test-depth-docs-prompt-and-capstone.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 40.4 implement review 2026-10-18: editAndTestClass.ts; deploy-and-test-class gained the note in 40.4 (decision 62); the AD-15 sanction names only deploy-and-test-class; same shape as DW-590
- 2026-10-19T00:11:38Z status=escalated owner=burndown by=harvest note=decide at the Epic 40 burn-down decision sheet together with DW-590 (prompt-text changes need an AD-15 sanction)
- 2026-10-19T01:24:40Z status=decision-pending owner=burndown by=adjudication note=lead correction (40.4 code review): a low prompt-text item awaiting a decision, not an escalated medium; decide at the Epic 40 decision sheet with DW-590 and DW-610
- 2026-10-19T01:44:17Z status=routed owner=40-5-epic-40-burn-down by=merge_gate note=decided=orchestrator(Lead-away) decision 66: add the PRODUCTION_BUSY note to edit-and-test-class (sanctioned AD-15 prompt change) in Story 40.5
- 2026-10-19T04:15:02Z status=resolved-by:40-5-epic-40-burn-down by=adjudication note=edit-and-test-class carries the shared PRODUCTION_BUSY note (decision 66); skill regenerated; built dev server over stdio; build 1fdda9e + review patches 506fd0c; mutation-verified (spec-40-5 Verification, Rule 48); lead smoke 116/116 armed + OS classes

### DW-610: Step 4 of the deploy-and-test-class prompt says a PRODUCTION_BUSY refusal means a production other than the tests' own is running and the refusal names it, but the Story 40.3 guard also refuses with state Unknown when the production state cannot be read
- source: spec-40-4-test-depth-docs-prompt-and-capstone.md | severity: low | fix-risk: low | footprint: in-story
- evidence: 40.4 code review 2026-10-18: deployAndTestClass.ts step 4 (decision 62 golden text); 40.3 CHANGELOG: busy including when the state cannot be read, refusal carries state Unknown and error; the refusal text names the case
- 2026-10-19T01:00:23Z status=decision-pending owner=burndown by=cr note=prompt-text amendment needs a lead call (AD-15, decision 62); decide at the Epic 40 decision sheet with DW-590 and DW-609
- 2026-10-19T01:44:17Z status=routed owner=40-5-epic-40-burn-down by=merge_gate note=decided=orchestrator(Lead-away) decision 67: step 4 wording covers the unreadable-state refusal too (sanctioned AD-15 prompt change) in Story 40.5
- 2026-10-19T04:15:02Z status=resolved-by:40-5-epic-40-burn-down by=adjudication note=the shared PRODUCTION_BUSY note covers both the running-production and the unreadable-state refusal in deploy-and-test-class and edit-and-test-class (decision 67); pinned against a live Unknown refusal; build 1fdda9e + review patches 506fd0c; mutation-verified (spec-40-5 Verification, Rule 48); lead smoke 116/116 armed + OS classes

### DW-611: The real-tree provenance tests need client-config's built dist, but nothing orders @iris-mcp/all's test after @iris-mcp/client-config's build, and the turbo cache key of @iris-mcp/all's test omits the pack inputs (skills-pack-src/, skills/, scripts/)
- source: _bmad-output/implementation-artifacts/spec-41-1-pack-layout-licensing-and-provenance.md | severity: med | fix-risk: low | footprint: in-epic
- evidence: 41.1 implement review 2026-10-19: packages/iris-mcp-all depends on the five servers, not client-config; turbo.json gives test no inputs; on a fresh clone the gatherer fails loudly (not a false green), and a cached green can replay after pack sources change
- 2026-10-19T06:17:55Z status=routed owner=41-7-skills-pack-docs-and-capstone by=harvest note=the 41.7 capstone runs in the default suite and needs that ordering; add a workspace devDependency or turbo inputs, and pin it
- 2026-10-19T07:08:11Z occurrence=41-1-pack-layout-licensing-and-provenance note=cr: inputs also miss packages/client-config/package.json, client-config/skills-pack/** and client-config dist
- 2026-10-19T23:32:06Z occurrence=41-6-skills-and-rules-installer note=cr: check:provenance itself imports client-config dist/pack-plan.js with no freshness check (provenance-inputs.mjs gatherInstallerDistributions)
- 2026-10-20T02:20:25Z status=resolved-by:41-7-skills-pack-docs-and-capstone owner=41-7-skills-pack-docs-and-capstone by=lead note=delivered: turbo.json every test task cache:false and @iris-mcp/all#test dependsOn @iris-mcp/client-config#build; story-41-7-turbo-test-graph.test.ts red under each turbo.json mutation; check:provenance fails closed on a client-config dist older than src (QA: touch src/index.ts -> exit 1, touch dist -> OK); QA real turbo 2.9.4 scratch run: old config replays 'cache hit' after a skills-pack-src byte change, new config 'cache bypass'

### DW-612: Nothing on the publish path runs gen:pack --check or check:provenance; client-config's prepublishOnly runs only verify-iris-reachable, so a publish made without the default suite could ship a drifted pack or a tarball without the notice
- source: _bmad-output/implementation-artifacts/spec-41-1-pack-layout-licensing-and-provenance.md | severity: med | fix-risk: low | footprint: out-of-footprint
- evidence: 41.1 implement review 2026-10-19: packages/client-config/package.json scripts.prepublishOnly; Epic 42 owns the publish gates (AD-29)
- 2026-10-19T06:17:55Z status=routed owner=42-6-tarball-smoke-and-1-0-0-publish by=harvest note=42.6's tarball smoke proves the pack and notice gate red on the real publish path (Rule 59)
- 2026-11-21T12:41:19Z status=resolved-by:42-6-tarball-smoke-and-1-0-0-publish by=adjudication note=prepare_runs_every_check/validate_root_script(check:provenance,gen:pack:check);red_proof_on_the_publish_path_Phase_A;green_in_v1.0.0_prepare(https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44902952309)

### DW-613: No pack check requires a SKILL.md to start with frontmatter, so an adaptation header placed above the frontmatter passes provenance while the skill loses its name and description
- source: spec-41-1-pack-layout-licensing-and-provenance.md | severity: med | fix-risk: low | footprint: in-epic
- evidence: 41.1 CR 2026-10-19: hasValidAdaptationHeader (provenance-core.mjs:165) reads a file whose line 1 is not --- as frontmatter-less, so header-then-frontmatter passes; reproduced by 4 layers and QA; the frontmatter test reads root skills/ only
- 2026-10-19T07:08:11Z status=routed owner=41-3-core-knowledge-skills by=cr note=add a default-suite check that every pack SKILL.md opens with frontmatter holding name and description; prove it red
- 2026-10-19T13:25:46Z status=resolved-by:41-3-core-knowledge-skills by=adjudication note=check:provenance gained the skill-frontmatter rule (skillFrontmatterProblems): every pack SKILL.md opens with frontmatter on line 1 (no BOM) holding only name and description, name = directory; a header above the frontmatter is refused; proven red on the real tree (mutations) and as a real process on scratch copies (story-41-3-qa-frontmatter-process.test.ts); build baaf229 + review 41b2a79

### DW-614: Provenance cannot yet cover an adapted rule: listAgentContentFiles labels a rule source packRel rules/<f>, a path the pack no longer has (the forms are rules/claude-code/ and rules/agents-md/), and the adaptation header's position inside the agents-md form is undecided
- source: _bmad-output/implementation-artifacts/spec-41-2-always-on-objectscript-pre-write-rule.md | severity: low | fix-risk: med | footprint: in-epic
- evidence: 41.2 implement review 2026-10-19 (recorded as a residual risk); no story plans an adapted rule
- 2026-10-19T09:16:29Z status=wontfix-accepted owner=41-2-always-on-objectscript-pre-write-rule by=harvest note=reopen_if=a story adds a rule adapted from third-party content, or check:provenance reports a rule:<f> path that does not exist in the pack
- 2026-10-19T09:50:16Z occurrence=41-2-always-on-objectscript-pre-write-rule

### DW-615: Live probes in Story 41.2 found the project's own agent rule files wrong in places: object-script-testing.md (typed MultiDimensional properties compile; %OnNew-Private holds only when the parent's %OnNew is public; the macro list omits AssertNotTrue and others), iris-objectscript-basics.md (an empty abstract body compiles; // is a valid comment; % names are a convention; the New $NAMESPACE example is environment-dependent) and project rule #7 (Use dev::("") clears the mnemonic but leaves redirection on)
- source: _bmad-output/implementation-artifacts/spec-41-2-always-on-objectscript-pre-write-rule.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 41.2 plan probes 2026-10-19 (26 Probe412 classes, IRIS 2026.2 build 221U); the full list is under Flagged for the retro in the spec; retros are skipped this run, so the flag would otherwise be lost
- 2026-10-19T09:16:29Z status=decision-pending owner=burndown by=harvest note=human=the user decides whether to correct .claude/rules/object-script-testing.md, iris-objectscript-basics.md and project rule #7 (agent instruction files are the user's to edit)
- 2026-10-19T14:21:30Z note=Story 41.4 plan probes add two facts the project rules do not yet carry: embedded SQL compiles only when it first runs, so a clean class compile proves nothing about it; and a %SQL.Statement result from a %SYS class query must be closed before switching back (the legacy %ResultSet the REST handlers use is unaffected). For the user to consider alongside the rule-file corrections.
- 2026-10-20T04:44:12Z status=decision-pending owner=burndown by=merge_gate note=decision sheet (Lead away, unattended run): a user-owned decision about editing .claude/rules/*, which agents never edit; moved to sprint-status action_items as epic-41-decision-sheet-item-1-correct-the-agent-rule-files-dw-615 (owner user, open)
- 2026-10-20T05:03:55Z status=dropped owner=burndown by=merge_gate note=action_item:epic-41-decision-sheet-item-1-correct-the-agent-rule-files-dw-615 (the human-owned decision lives in sprint-status action_items; grammar correction of the Epic 41 sheet trailer)

### DW-616: The AGENTS.md marker-reading contract Story 41.2 defined has no owner in Story 41.6: report, never guess, on a missing or repeated own marker; a BOM before line 1; end the last line before appending; and the reader rows of story-41-2-qa-agents-md-consumer.test.ts run only a test-local reader
- source: spec-41-2-always-on-objectscript-pre-write-rule.md | severity: med | fix-risk: low | footprint: in-epic
- evidence: 41.2 code review 2026-10-19: AC 41.6.2 lists CRLF, BOM, no-final-newline and foreign-block fixtures but not two BEGIN or END lines of our own; 16 of the consumer test's 60 rows exercise only its own locateBlock
- 2026-10-19T09:50:06Z status=routed owner=41-6-skills-and-rules-installer by=cr note=41.6 refuses (never guesses) an ambiguous own block and points the 41.2 consumer rows at its real locate/replace
- 2026-10-19T23:36:30Z status=resolved-by:41-6-skills-and-rules-installer owner=41-6-skills-and-rules-installer by=lead note=delivered: packages/client-config/src/rule-block.ts reports missing/repeated/out-of-order own markers with line numbers and writes nothing, treats a BOM at byte 0 as not part of line 1 and keeps it there, ends an unterminated last line in the file's style and removes it on uninstall; story-41-2-qa-agents-md-consumer.test.ts runs its 88 rows against the built rule-block.js with no test-local reader (stale-dist guard); lead smoke: BOM+CRLF AGENTS.md with no final newline round-trips byte-identical through the built bin

### DW-617: A prompts/get that omits the optional arguments field is refused with -32602 for every prompt whose arguments are all optional (audit-security-posture, recover-stuck-production, check-system-health, run-external-backup); CR 25.1-6 closed it as an SDK v1 limitation
- source: spec-41-2-always-on-objectscript-pre-write-rule.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: 41.2 QA over stdio saw -32602 on all four; server-base.ts registerPrompt passes an argsSchema whenever a prompt declares arguments; after the retirement no shipped prompt renders from an omitted arguments
- 2026-10-19T09:50:06Z status=routed owner=43-1-framework-migration-to-sdk-v2 by=cr note=43.1 rewrites prompt registration on SDK v2: render all-optional prompts from an omitted arguments; pin it in AC 43.1.3
- 2026-10-19T19:44:33Z occurrence=41-5-workflow-skills-refresh
- 2026-10-20T09:47:19Z status=resolved-by:43-1-framework-migration-to-sdk-v2 owner=43-1-framework-migration-to-sdk-v2 by=lead note=delivered: prompts/get treats an omitted arguments as {}; the 7 DW-617 golden rows equal their {} rows on the raw wire and through a v2 Client getPrompt({name}); QA: a real @modelcontextprotocol/sdk 1.29.0 client against the 5 built v2 servers 214/214 (v1 baseline fails exactly the 11 omitted rows)

### DW-618: .changeset/epic35-defect-gate.md still says the objectscript-review prompt got a wording fix, so the first changeset version lists a fix to a prompt the same release removes
- source: spec-41-2-always-on-objectscript-pre-write-rule.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 41.2 code review 2026-10-19: .changeset/epic35-defect-gate.md:11; AC 41.2.2 names this file as one that may keep the name
- 2026-10-19T09:50:16Z status=by-design owner=41-2-always-on-objectscript-pre-write-rule by=cr note=AC 41.2.2 exempts this file; it records a true Epic 35 change, and the 41.2 changeset records the removal

### DW-619: gen:pack refuses a Finder .DS_Store (gitignored) in skills-pack-src/rules/ or at its top level, so gen:pack:check and the real-tree tests go red on a macOS checkout over a file git never shows
- source: spec-41-2-always-on-objectscript-pre-write-rule.md | severity: low | fix-risk: low | footprint: in-story
- evidence: 41.2 code review 2026-10-19: assemblePack refuses every rules/ entry that is not a flat <name>.md; skills-pack-rule.test.ts UNKNOWN_ENTRIES pins .DS_Store as refused; .gitignore:25
- 2026-10-19T09:50:16Z status=by-design owner=41-2-always-on-objectscript-pre-write-rule by=cr note=spec matrix 'Unknown rule entry' refuses any non-.md file; the message names the file, so the remedy is to delete it

### DW-620: The typed-out agents-md section oracle is written three times: sectionOf in skills-pack-rule.test.ts, expectedSection in story-41-1-qa-pack-scratch-cli.test.ts and sectionOf in story-41-2-qa-agents-md-consumer.test.ts
- source: spec-41-2-always-on-objectscript-pre-write-rule.md | severity: low | fix-risk: low | footprint: in-story
- evidence: 41.2 code review 2026-10-19 (Rule 2, weak reason): independence from skills-pack.mjs argues for one typed-out copy in pack-fixture.ts, not three
- 2026-10-19T09:50:16Z status=wontfix-accepted owner=41-2-always-on-objectscript-pre-write-rule by=cr note=reopen_if=the IRIS-MCP-RULE marker grammar changes, or a fourth typed-out copy of the section oracle is added

### DW-621: The changeset check of story-41-2-doc-claims.test.ts, like 9 other doc-claims files, skips when the changeset is missing, so a deleted or misnamed changeset leaves the suite green
- source: spec-41-2-always-on-objectscript-pre-write-rule.md | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: 41.2 code review 2026-10-19: it.skipIf(!changesetPresent) at story-41-2-doc-claims.test.ts:92; the skip exists because changeset version consumes the file
- 2026-10-19T09:50:16Z status=wontfix-accepted owner=41-2-always-on-objectscript-pre-write-rule by=cr note=reopen_if=the Epic 42 release gate runs changeset version without checking each story changeset still exists

### DW-622: SanitizeError strips only the English and Arabic ERROR #N: prefixes, but this instance also has French and German message tables (ERREUR, FEHLER), so a status read in those languages keeps its prefix and doubles when re-wrapped (project rule #13)
- source: _bmad-output/implementation-artifacts/spec-41-3-core-knowledge-skills.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 41.3 plan probes 2026-10-19: GetErrorText(sc,fr)='ERREUR #5001: disk full', GetErrorText(sc,de)='FEHLER #5001: disk full'; src/ExecuteMCPv2/Utils.cls:179-185 loops over 'ERROR #' and the Arabic word only; the epic-11 retro predicted this
- 2026-10-19T12:10:06Z status=routed owner=burndown by=harvest note=fix-pack-sized LOW (strip the localized prefix generically, a pinned test per locale, bootstrap moves): into the Epic 41 burn-down story if one is chartered, else wontfix-accepted with a probe at the gate
- 2026-10-19T13:21:44Z occurrence=41-3-core-knowledge-skills
- 2026-10-20T02:24:50Z status=routed owner=41-8-epic-41-burn-down by=burndown note=chartered at the Epic 41 burn-down gate (decision 43): strip one leading localized ERROR-#N prefix generically, a live-pinned row per instance locale, bootstrap moves
- 2026-10-20T04:42:59Z status=resolved-by:41-8-epic-41-burn-down owner=41-8-epic-41-burn-down by=lead note=delivered: Utils:StripErrorPrefix strips one leading <1-16 char word without punctuation/control/whitespace/digit> #<digits>: (decision 45); SanitizeErrorLocaleTest 9/9 pins all 15 live %ObjectErrors languages and look-alike/<TOKEN> controls; Coverage.Job:SafeText fixed; live GET /global refusal fr/de/ja doubled before deploy, single after; armed gate 13/13; BOOTSTRAP_VERSION 5296a1c836f4 -> d51856f74d6a

### DW-623: Story 41.5's pack-wide no-internal-references check must accept the exact adaptation header line of an adapted skill (it names the upstream project and IRIS-MCP-THIRD-PARTY-NOTICES.md), but that obligation is recorded only in the 41.4 spec's Consumed-by note
- source: spec-41-4-platform-knowledge-skills.md | severity: med | fix-risk: low | footprint: in-epic
- evidence: AD-28 requires the header as the first non-blank line after frontmatter; 41.4's knowledge test exempts exactly that line (a repository-file and tool-or-server-name match otherwise); the 41.5 'No internal references' AC in epics.md and the ledger carry no exemption, so a check built from the AC alone refuses the shipped iris-mcp-objectscript-sql
- 2026-10-19T16:03:54Z status=routed owner=41-5-workflow-skills-refresh by=cr note=41.5's check accepts exactly ADAPTATION_HEADER as the first body line of an oracle-adapted skill, with negative controls
- 2026-10-19T19:55:02Z status=resolved-by:41-5-workflow-skills-refresh owner=41-5-workflow-skills-refresh by=lead note=delivered: scripts/lib/provenance-core.mjs withoutAdaptationHeader exempts only the exact ADAPTATION_HEADER as the first body line of a provenance-row file; live validate:prompts on the real tree prints '2 adaptation header line(s) exempted' exit 0; validate-prompts-pack-checks CLI rows (second copy, header in iris-mcp-objectscript-gotchas, row removed) red then green; core controls (CRLF, (c), not first body line, prompt source) in validate-prompts.test.ts

### DW-624: The pack docs read a declared tool preset as if the presets were nested, but they are not: provision-project-environment declares core and names iris_user_manage, which the admin server's developer preset hides, so a developer-preset user installs a core skill it cannot run
- source: spec-41-5-workflow-skills-refresh.md | severity: med | fix-risk: low | footprint: in-epic
- evidence: 41.5 code review 2026-10-19: rosters from dist/tools/presets.js (admin core includes iris_user_manage, developer excludes it); the catalog intro, skills/README.md and README.md:830 state the first-of rule but never say a later preset can hide a tool; only the CHANGELOG Known limits says so
- 2026-10-19T19:44:33Z status=routed owner=41-7-skills-pack-docs-and-capstone by=cr note=41.7's pack docs (root README section, the catalog that supersedes skills/README.md) say the presets are not nested
- 2026-10-20T02:20:25Z status=resolved-by:41-7-skills-pack-docs-and-capstone owner=41-7-skills-pack-docs-and-capstone by=lead note=delivered: the pack catalog, the root README skills pack section and README:830 say the presets are not nested (first of core/developer/full that shows every named tool); a test pins the provision-project-environment / iris_user_manage example against the built admin presets (freshness-guarded)

### DW-625: The installer's claude-code route installs the skills even when the Claude Code plugin is present (AD-28 Duplicates): no plugin exists yet to detect
- source: _bmad-output/implementation-artifacts/spec-41-6-skills-and-rules-installer.md | severity: med | fix-risk: low | footprint: out-of-footprint
- evidence: 41.6 plan 2026-10-19: no .claude-plugin/plugin.json in the repo or pack; a detection branch now is unreachable (rule #54); packages/client-config/src/pack-plan.ts claude-code route
- 2026-10-19T22:31:15Z status=routed owner=42-8-claude-code-plugin-and-registry-listings by=harvest note=42.8 creates the plugin and makes the claude-code route of iris-mcp-clients skills install install only the rule when it detects the plugin
- 2026-11-21T17:38:52Z status=resolved-by:42-8-claude-code-plugin-and-registry-listings by=adjudication note=claude-plugin-detect.ts detects iris-mcp@iris-mcp enabled; skills install --client claude-code installs only the rule then (clients.ts:1923); unit+built-bin child-process tests (claude-plugin-detect, skills-cli-plugin, qa-42-8-plugin-process); CI 44926140484 green on 9d795c2

### DW-626: The MCP adapter data in adapters.ts is stale against the clients' docs read on 2026-10-19 (Pi, Kilo Code, Junie now document MCP; Kimi CLI archived; Roo Code shut down; Windsurf renamed Devin Desktop; the Goose docsUrl 404s)
- source: _bmad-output/implementation-artifacts/spec-41-6-skills-and-rules-installer.md | severity: med | fix-risk: low | footprint: out-of-footprint
- evidence: 41.6 plan research 2026-10-19: Pi MCP since 0.99.0 (.pi/mcp.json), Kilo kilo.json[c] mcp key, Junie .junie/mcp/mcp.json, all still excluded/roadmap; adapters.ts:579-601, :480
- 2026-10-19T22:31:15Z status=routed owner=42-9-install-docs-and-client-re-certification by=harvest note=re-disposition the three MCP-capable clients, rename or retire the stale rows, fix docsUrl, bump ADAPTER_DATA_VERSION with the certification table, before 1.0
- 2026-10-20T02:12:59Z occurrence=41-7-skills-pack-docs-and-capstone by=cr note=PACK_TARGETS too: the gemini row's own note says Antigravity CLI replaced Gemini CLI for unpaid users; no row or id names it
- 2026-10-20T12:12:41Z occurrence=43-2-serve-mcp-revision-2026-07-28 note=43.2 plan research 2026-10-20: pi MCP since 0.99.0 (stdio+streamable HTTP, ~/.pi/agent/mcp.json, .pi/mcp.json; npm now @earendil-works/pi-coding-agent); windsurf adapter may write a config Devin Desktop ignores (Cascade removed v3.9.19 2026-09-08; mcp_config.json legacy-Cascade-only); goose repo now aaif-goose/goose, docs goose-docs.ai
- 2026-11-21T14:26:13Z status=resolved-by:42-9-install-docs-and-client-re-certification by=adjudication note=adapters.ts_re-dispositioned(decision_112:Pi,Junie_promoted;Kilo,Antigravity_roadmap;Devin_Desktop_rename_keeping_windsurf_path;Goose_win32_path_fixed;Kimi_CLI_archived,Roo_discontinued);ADAPTER_DATA_VERSION_bumped;Goose_mutation_red;15_docsUrl_200(QA,2026-11-21);CI_green_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44911467997

### DW-627: The default iris-mcp-all test sweep reaches a local IRIS: the live gates default to localhost:52773 / HSCUSTOM and run their legs whenever that instance answers, with no opt-in
- source: _bmad-output/implementation-artifacts/spec-41-6-skills-and-rules-installer.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: 41.6 implement 2026-10-19: the (once) sweep with no IRIS_* set ran 182 (third 0) and 195 (third 1) live-gate tests against the shared instance (no leftovers found); with IRIS_HOST=127.0.0.1 IRIS_PORT=1 they skip; epic35-defect-gate.test.ts:50 reads IRIS_HOST ?? localhost, as do the story-39/40 and epic38/40 capstone gates
- 2026-10-19T22:31:15Z status=routed owner=42-2-bootstrap-downgrade-guard by=harvest note=same class as DW-518: a contributor's plain pnpm test must not touch an instance; gate every live leg on an explicit opt-in (IRIS_REQUIRE_LIVE or an IRIS_HOST the caller set) before 1.0, keeping the armed lead/CI runs
- 2026-10-20T04:42:43Z status=routed owner=42-2-bootstrap-downgrade-guard by=lead note=reference: Story 41.8's story-41-8-qa-accept-language-live-gate.test.ts is the opt-in shape (legs run only with IRIS_REQUIRE_LIVE=1 and all five IRIS_*; a guard test proves zero requests unarmed); the prepublish gate must then export all five IRIS_* (42.6)
- 2026-10-20T07:58:39Z occurrence=43-1-framework-migration-to-sdk-v2 note=the two launcher SDK-client tests (governanceUiRoundTrip, localSpawnIntegration) read IRIS_TEST_HOST/IRIS_TEST_PORT defaulting to localhost:52773 HSCUSTOM and ignore IRIS_HOST/IRIS_PORT; a 43.1 plan probe reached the shared instance through them (read-only)
- 2026-10-20T12:12:41Z occurrence=43-2-serve-mcp-revision-2026-07-28 note=43.2 implement handoff ran pnpm --filter @iris-mcp/dev test with no IRIS_* set; dev's live gates wrote and removed their disposable ExecuteMCPv2.Temp.QaStory* fixtures on the shared instance (lead verified no leftovers)
- 2026-10-21T19:52:21Z occurrence=42-11-storage-guard-on-every-document-write by=cr note=both new dev gates (storage-guard-write-paths-live-gate, story-42-11-qa-live-gate) run their legs unarmed whenever localhost:52773 answers
- 2026-10-22T01:54:30Z status=resolved-by:42-2-bootstrap-downgrade-guard by=adjudication note=only_IRIS_REQUIRE_LIVE_arms(decision_51);armed_needs_all_five_IRIS_*;63_live_files_resolve_through_resolveLiveTarget;live-arming-guard+no-live-iris-preload_pin_that_an_unarmed_run_connects_to_nothing(child-process_preload);42.11_and_43.1_occurrences_included

### DW-628: The documented npx form npx -y @iris-mcp/client-config iris-mcp-clients <command> passes iris-mcp-clients to the CLI as its command (unknown-command once published) and carries no @1 pin
- source: _bmad-output/implementation-artifacts/spec-41-7-skills-pack-docs-and-capstone.md | severity: med | fix-risk: low | footprint: out-of-footprint
- evidence: 41.7 plan 2026-10-20: clients-cli.ts:14 runCli(process.argv.slice(2)), clients.ts:1966 takes argv[0] as the command; the form is at packages/client-config/README.md:17, docs/client-config/README.md:5, docs/client-config/{claude-code,claude-desktop,cursor}.md:4; certification-docs.test.ts:88 pins it
- 2026-10-20T01:15:16Z status=routed owner=42-1-pre-publish-package-fixes by=harvest note=42.1 (AC 42.1.6 owns the npx pin): likely npx -y -p @iris-mcp/client-config@1 iris-mcp-clients <command>, verified against the published package; move the certification-docs pin
- 2026-10-21T14:28:59Z status=resolved-by:42-1-pre-publish-package-fixes by=adjudication note=documented_form_now_npx_-y_-p_@iris-mcp/client-config@1_iris-mcp-clients;story-42-1-qa-packed-clis.test.ts_runs_bins_from_packed_tarballs(new_form_exit0,old_exit2)

### DW-629: The why text of the cursor and vscode PACK_TARGETS rows never says the client reads .agents/skills/, the claim that justifies their route
- source: _bmad-output/implementation-artifacts/spec-41-7-skills-pack-docs-and-capstone.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 41.7 review 2026-10-20: the generated Skills pack targets table in packages/client-config/README.md; Cursor names .cursor/.claude/.codex skills, VS Code names .github/.claude skills; every other agents-route row states .agents/skills/
- 2026-10-20T01:15:16Z status=routed owner=42-9-install-docs-and-client-re-certification by=harvest note=re-read both clients' skills docs with DW-626's re-dispositions, fix the two why texts in pack-targets.ts, re-render the table
- 2026-11-21T14:26:14Z status=resolved-by:42-9-install-docs-and-client-re-certification by=adjudication note=PACK_TARGETS_cursor/vscode_why_text_names_.agents/skills;client-config_README_table_re-rendered;pack-targets.test.ts;CI_green_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44911467997

### DW-630: packages/client-config/package.json description still reads 'read-only foundation; writes arrive in Epic 33 Story 33.1' though the package writes client configs and installs the skills pack
- source: _bmad-output/implementation-artifacts/spec-41-7-skills-pack-docs-and-capstone.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 41.7 review 2026-10-20: packages/client-config/package.json:4; npm-facing summary before the first publish
- 2026-10-20T01:15:16Z status=routed owner=42-1-pre-publish-package-fixes by=harvest note=rewrite the npm description with the other package.json metadata fixes (DW-31)
- 2026-10-20T02:12:59Z occurrence=41-7-skills-pack-docs-and-capstone by=cr note=also packages/client-config/README.md:5 status line (Stories 33.0-33.4 only) and README.md:924 package summary omit the skills pack
- 2026-10-21T14:28:59Z status=resolved-by:42-1-pre-publish-package-fixes by=adjudication note=client-config_description_rewritten(config_manager+skills-pack_installer)

### DW-631: docs/client-config/* was left out of Story 41.7: no page points at iris-mcp-clients skills install, and claude-code.md:306, claude-desktop.md:273, cursor.md:304 link the broken anchor #read-only-mode-point-it-at-production-with-one-environment-variable
- source: spec-41-7-skills-pack-docs-and-capstone.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 41.7 review 2026-10-20: the spec's Never list excludes docs/client-config/*; the em-dash heading's anchor is #read-only-mode--point-...; grep -c 'skills install' docs/client-config/*.md is 0
- 2026-10-20T02:12:59Z status=wontfix-accepted owner=41-7-skills-pack-docs-and-capstone by=cr note=reopen_if=a story edits docs/client-config/*.md (42.9 install docs) and the three anchors or the missing installer pointer are still there
- 2026-10-20T02:20:25Z status=routed owner=42-9-install-docs-and-client-re-certification by=lead note=reopened before 1.0: 42.9 rewrites the install docs (AC 42.9.1); fix the three docs/client-config anchors (#read-only-mode--point-...) and add the skills install pointer to docs/client-config pages
- 2026-11-21T14:26:14Z status=resolved-by:42-9-install-docs-and-client-re-certification by=adjudication note=docs/client-config_anchors_fixed_and_skills_install_page_linked;widened_link_checker_red_on_broken_anchor(mutation);CI_green_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44911467997

### DW-632: qa-41-7-doc-links checks only the 9 documents Story 41.7 changed; a repo-wide run of its checker finds broken relative links elsewhere (packages/shared/README.md:108 #server-manager-connections-iris_server_manager, three docs/known-bugs-* links, and the docs/client-config anchors of DW-631)
- source: spec-41-7-skills-pack-docs-and-capstone.md | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: 41.7 review 2026-10-20: the same checker over git ls-files '*.md' (130 files, _bmad and .claude excluded) reported 13 broken links before the review's 4 fixes
- 2026-10-20T02:13:05Z status=wontfix-accepted owner=41-7-skills-pack-docs-and-capstone by=cr note=reopen_if=a user-facing README or docs/ page outside CHANGED_DOCS ships a broken relative link or anchor that a user reports or a doc story finds
- 2026-10-20T02:20:25Z status=routed owner=42-9-install-docs-and-client-re-certification by=lead note=reopened before 1.0: run the qa-41-7-doc-links checker repo-wide (git ls-files *.md minus _bmad/.claude), fix the broken links it reports (packages/shared/README.md:108, the docs/known-bugs-* links), and widen the test's document set so it pins them
- 2026-11-21T14:26:14Z status=resolved-by:42-9-install-docs-and-client-re-certification by=adjudication note=qa-41-7-doc-links_widened_to_every_reader_*.md;untracked/gitignored_targets_count_as_broken(review_M8);mutations_red;CI_green_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44911467997

### DW-633: The IRIS_ACCEPT_LANGUAGE docs (README.md:77, http-client.ts:183-193) describe a per-worker message-table mechanism the header does not affect, but %CSP.REST re-matches the message language from the header on every request; tool_support.md:21 also calls the Utils prefix-stripping English/Arabic-only and unmodified
- source: _bmad-output/implementation-artifacts/spec-41-8-epic-41-burn-down.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 41.8 plan + implement 2026-10-20: irislib/%CSP/REST.cls:149-151 MatchLanguage per request (UseSession=0); live MatchLanguage(fr)=fr; tool_support.md:21 stale after StripErrorPrefix
- 2026-10-20T03:43:34Z status=routed owner=42-9-install-docs-and-client-re-certification by=harvest note=rewrite the IRIS_ACCEPT_LANGUAGE paragraph and tool_support.md:21 against the per-request model and the 15-language StripErrorPrefix
- 2026-11-21T14:26:14Z status=resolved-by:42-9-install-docs-and-client-re-certification by=adjudication note=IRIS_ACCEPT_LANGUAGE_docs_rewritten_to_per-request_model_and_15-language_StripErrorPrefix;CI_green_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44911467997

### DW-634: BaseTest:TestAllSixteenHandlersExtendBase pins 16 ExecuteMCPv2.REST handlers but 19 exist (MessageSearch, MessageBody, Coverage added later), so the OS test is red at HEAD
- source: _bmad-output/implementation-artifacts/spec-41-8-epic-41-burn-down.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: 41.8 implement 2026-10-20: src/ExecuteMCPv2/Tests/BaseTest.cls:299 asserts tCount=16; ls src/ExecuteMCPv2/REST/ and iris_doc_list show 21 classes (19 handlers); live BaseTest 6/7
- 2026-10-20T03:43:34Z status=routed owner=41-8-epic-41-burn-down by=harvest note=fix in this story's review: derive the expected set from the REST/ source files or pin 19 with the names, redeploy BaseTest (this project's own test class) and run it 7/7
- 2026-10-20T04:42:43Z status=resolved-by:41-8-epic-41-burn-down owner=41-8-epic-41-burn-down by=lead note=delivered: BaseTest:TestEveryRestHandlerExtendsBase reads ExecuteMCPv2.REST.* from %Dictionary.CompiledClass minus Base/Dispatch, checks each extends Base and equals HandlerNames() (19); basetest-rest-handlers.test.ts pins the list against src/ExecuteMCPv2/REST/; lead smoke: deployed BaseTest identical to src, iris_execute_tests 7/7 (total=7 Test* methods)

### DW-635: No re-runnable automated check drives the one-argument SanitizeError/SafeText production path under a non-English request language; AC 41.8.8 rests on a recorded manual curl
- source: _bmad-output/implementation-artifacts/spec-41-8-epic-41-burn-down.md | severity: med | fix-risk: low | footprint: in-epic
- evidence: 41.8 implement 2026-10-20: all 614 SanitizeError and 8 SafeText calls pass one argument; SanitizeErrorLocaleTest reaches only the pLanguage branch; collapsing the empty branch keeps every OS row green; no packages/** test sends a non-English Accept-Language to GET /global
- 2026-10-20T03:43:35Z status=routed owner=41-8-epic-41-burn-down by=harvest note=QA adds an env-armed (IRIS_REQUIRE_LIVE) live gate: GET /global refusal with Accept-Language fr, de, ja expects exactly one prefix each, proven red by the collapsed-branch mutation
- 2026-10-20T04:42:43Z status=resolved-by:41-8-epic-41-burn-down owner=41-8-epic-41-burn-down by=lead note=delivered: story-41-8-qa-accept-language-live-gate.test.ts, opt-in only (IRIS_REQUIRE_LIVE=1 plus all five IRIS_*), drives GET /global, POST classmethod <UNDEFINED> and Coverage.Job:SafeText with Accept-Language fr/de/ja + en-US control; red under the hard-coded en-us mutation and the restored two-word loop; guard test proves zero requests unarmed; lead smoke armed 13/13, unarmed 12 skipped

### DW-636: Utils:StripErrorPrefix doc says the shape rule is safe because every IRIS rendering begins with its own prefix, which is false for Unknown status code renderings (the CHANGELOG was corrected, the comment was not)
- source: spec-41-8-epic-41-burn-down.md | severity: low | fix-risk: med | footprint: in-story
- evidence: src/ExecuteMCPv2/Utils.cls StripErrorPrefix doc ends 'every IRIS rendering begins with its own prefix'; the 41.8 CHANGELOG Known limits says 'its own prefix or with Unknown status code'; behavior is safe (such text has no ' #digits: ' head)
- 2026-10-20T04:34:25Z status=wontfix-accepted owner=41-8-epic-41-burn-down by=cr note=comment-only; fixing it moves BOOTSTRAP_VERSION again; reopen_if=the next story editing Utils.cls leaves that sentence in place

### DW-637: pnpm audit cannot see the ajv 8.18.0, ajv-formats and fast-uri 3.1.0 bundled into @modelcontextprotocol/server 2.3.1's dist; they load as the default JSON-schema validator used for elicitation, and fast-uri was behind 9 of v1's advisories
- source: _bmad-output/implementation-artifacts/spec-43-1-framework-migration-to-sdk-v2.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: 43.1 plan probe 2026-10-20: @modelcontextprotocol/server@2.3.1 dist ajvProvider-*.mjs bundles them; pnpm audit --prod reads only the lockfile
- 2026-10-20T07:58:39Z status=routed owner=43-3-human-confirmation-through-elicitation by=harvest note=43.3 enables elicitation, the only user of the bundled validator: check the published advisories against ajv 8.18.0 and fast-uri 3.1.0 and record the verdict (or supply a validator) before the dialog ships
- 2026-10-21T01:44:35Z status=routed owner=42-1-pre-publish-package-fixes by=lead note=43.3 delivered the verdict (fast-uri 3.1.0 advisories unreachable: constant schema, bundled validator never invoked) and the story-43-3-validator-unreachable tripwire; residual: before 1.0, bump the exact SDK pin if a release pins fast-uri >=3.1.8 (typescript-sdk#2966/PR #2973); DW-637 bullet under 42.1
- 2026-10-21T14:28:59Z status=routed owner=42-6-tarball-smoke-and-1-0-0-publish by=adjudication note=residual:@modelcontextprotocol/server_2.3.1_still_latest_on_2026-10-21_and_upstream_fast-uri_fix(PR_2973)_unmerged;re-check_right_before_the_1.0.0_publish;if_a_release_pins_fast-uri>=3.1.8_bump_the_exact_pin_and_re-run_the_epic-43_wire_goldens
- 2026-11-21T12:41:19Z status=resolved-by:42-6-tarball-smoke-and-1-0-0-publish by=adjudication note=SDK_bumped_to_2.4.0(fast-uri_3.1.8);published_@iris-mcp/shared@1.0.0_depends_on_@modelcontextprotocol/server_2.4.0(npm_view,2026-11-21);frozen_goldens_byte-identical

### DW-638: The v2-client code in five iris-mcp-all local-copy gates and two launcher integration tests has never run against a server: each skips unless IRIS is reachable
- source: _bmad-output/implementation-artifacts/spec-43-1-framework-migration-to-sdk-v2.md | severity: med | fix-risk: low | footprint: in-story
- evidence: 43.1 review (verification-gap, unverified): epic37-default-outage-gate, host-guard-process-gate, server-manager-process-gate, server-manager-precedence-gate, governance-file-process-gate, launcher localSpawnIntegration and governanceUiRoundTrip ran unarmed only
- 2026-10-20T07:58:39Z status=open owner=43-1-framework-migration-to-sdk-v2 by=harvest note=the lead's 43.1 smoke runs them armed against the explicit shared target (read traffic; BOOTSTRAP_VERSION current so no deploy)
- 2026-10-20T09:47:19Z status=resolved-by:43-1-framework-migration-to-sdk-v2 owner=43-1-framework-migration-to-sdk-v2 by=lead note=lead smoke 2026-10-20 armed against the explicit shared target: epic37-default-outage-gate, host-guard-process-gate, server-manager-process-gate, server-manager-precedence-gate, governance-file-process-gate and both story-39-3 live gates 146 passed 1 skipped; launcher localSpawnIntegration + governanceUiRoundTrip 3/3 with IRIS_TEST_* explicit

### DW-639: The 43.1 sdk-wire golden embeds the whole tool catalogue and governance policy map, so any later tool/action/description change turns the default suite red, and its header test forbids recapturing from v2
- source: _bmad-output/implementation-artifacts/spec-43-1-framework-migration-to-sdk-v2.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: 43.1 review: fixtures/sdk-wire-golden.json tools-list and call:server-profiles lines; story-43-1-sdk-wire-golden.test.ts header test
- 2026-10-20T07:58:39Z status=routed owner=43-4-sdk-v2-docs-smokes-and-capstone by=harvest note=43.4 decides how the frozen v1 oracle retires once the catalogue legitimately changes (compare only what a migration can change, or hand the tools-list rows to the tools-list snapshot); 43.2 reuses it unchanged
- 2026-10-20T09:40:41Z occurrence=43-1-framework-migration-to-sdk-v2 by=cr note=QA's fixtures/sdk-handler-golden.json is a second frozen v1 oracle (handler texts, startup requests, BOOTSTRAP_VERSION); retire both together
- 2026-10-21T05:23:05Z status=resolved-by:43-4-sdk-v2-docs-smokes-and-capstone owner=43-4-sdk-v2-docs-smokes-and-capstone by=lead note=delivered: fixtures/sdk-golden-sanctioned-changes.json (11 entries) read by golden-sanctioned-changes.mjs; both frozen goldens SHA-256 pinned and byte-unchanged; the five golden tests read through the loader; loader refuses no-op, non-append description, wrong old, unknown key, duplicate id, out-of-row pointer, unnamed diff and missing CHANGELOG sanction id (QA 26 mutations); spine conventions row Frozen goldens

### DW-640: A tools/call result with both isError and structuredContent serializes its members in a different order on SDK v2 (content, structuredContent, isError)
- source: _bmad-output/implementation-artifacts/spec-43-1-framework-migration-to-sdk-v2.md | severity: low | fix-risk: low | footprint: in-story
- evidence: 43.1 review: the SDK Server re-encodes the owned handler's result in its schema order; JSON value identical; no public option keeps v1 order
- 2026-10-20T07:58:39Z status=by-design owner=43-1-framework-migration-to-sdk-v2 by=harvest note=sanctioned AD-15 exception, wave-8 decision 4; pinned by the sdk-wire-compat row
- 2026-10-20T08:51:38Z status=dropped owner=43-1-framework-migration-to-sdk-v2 by=lead note=invalid premise (wave-8 decision 5): QA showed v1's SDK server already re-encoded every tools/call result in schema order (content, structuredContent, isError); v1 baseline vs v2 byte-identical on 22 handler-golden rows and 90 sweep results

### DW-641: A TS SDK v2 client on auto or pin negotiation (Claude Code since 2.1.292) spawns a short-lived probe process from the same command on every connect, which runs the server's whole startup (bootstrap probe, config load) once more
- source: _bmad-output/implementation-artifacts/spec-43-2-serve-mcp-revision-2026-07-28.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: 43.2 plan probe 2026-10-20: one factory call per process per client mode; the extra process is the client's version probe, predates 43.2
- 2026-10-20T12:12:41Z status=routed owner=43-4-sdk-v2-docs-smokes-and-capstone by=harvest note=43.4 documents it in the client docs (startup cost, log lines appearing twice) and checks the probe process exits cleanly in its live smoke
- 2026-10-21T05:23:05Z status=resolved-by:43-4-sdk-v2-docs-smokes-and-capstone owner=43-4-sdk-v2-docs-smokes-and-capstone by=lead note=delivered: client docs describe the probe as observed; lead smoke 2026-10-21: Claude Code 2.1.296 starts each of the five servers once per session on both eras (one sessionStart), Inspector 2.9.0 pinned era starts once per invocation; QA story-43-4-qa-probe-copy pins the TS SDK v2 auto/pin sibling probe process (two starts, SIGTERM-reaped, no survivors)

### DW-642: A cancelled tools/call still runs its IRIS call to the end and is audited ok on both eras: the owned handlers get request.params only, never the SDK abort signal, so a cancelled write still happens
- source: spec-43-2-serve-mcp-revision-2026-07-28.md | severity: med | fix-risk: med | footprint: in-epic
- evidence: QA 2026-10-20 story-43-2-qa-concurrency-cancel: the cancelled id gets no answer but its held read is forwarded and audited ok; server-base.ts:874 passes request.params only (pre-existing, both eras)
- 2026-10-20T13:22:16Z status=routed owner=43-3-human-confirmation-through-elicitation by=cr note=43.3 forwards ctx: forward the abort signal to the HTTP call; pin a cancelled call never reaches IRIS or is not audited ok
- 2026-10-21T01:44:35Z status=resolved-by:43-3-human-confirmation-through-elicitation owner=43-3-human-confirmation-through-elicitation by=lead note=delivered: ctx.mcpReq.signal forwarded through bindSignal to ctx.http and resolveProfileClient clients; a cancel before the request never reaches IRIS (in-memory/unit pins), a cancel mid-flight closes the held connection and is audited error with CANCELLED_CALL_TEXT (real stdio both eras, QA cancel-audit + concurrency-cancel); a call cancelled before its dialog is audited as cancelled (CR HIGH fix)

### DW-643: On a modern-pinned stdio connection the SDK does not re-check each request's _meta protocolVersion: a request claiming 2025-11-25, 2099-01-01 or garbage is served where the revision (basic/versioning) says -32022 MUST be returned
- source: spec-43-2-serve-mcp-revision-2026-07-28.md | severity: low | fix-risk: high | footprint: out-of-footprint
- evidence: QA 2026-10-20 story-43-2-qa-mixed-eras per-request protocolVersion row: every claim served as the modern era; no claim reached a different profile, namespace, gate or audit outcome (SDK 2.3.1-owned)
- 2026-10-20T13:22:21Z status=wontfix-accepted owner=43-2-serve-mcp-revision-2026-07-28 by=cr note=reopen_if=an SDK release answers -32022 to a mismatched per-request protocolVersion, or a client depends on -32022

### DW-644: An unknown tool on the 2026-07-28 era is an in-band isError result (MCP error -32602: Tool X not found), where the revision's server/tools lists it as a JSON-RPC protocol error
- source: spec-43-2-serve-mcp-revision-2026-07-28.md | severity: low | fix-risk: med | footprint: in-story
- evidence: QA 2026-10-20 story-43-2-qa-revision-oracle unknown-tool row; the cross-era pin and the 43.1 golden pin the in-band result byte for byte on both eras
- 2026-10-20T13:22:27Z status=by-design owner=43-2-serve-mcp-revision-2026-07-28 by=cr note=wave-8 decision #1 and the cross-era equivalence pin keep it identical to the frozen 2025 golden on both eras

### DW-645: An initialize that carries a valid 2026-07-28 _meta envelope is refused -32601 without data.supported, where the revision says a modern-only server SHOULD name its versions in any initialize error (the envelope-less initialize does, -32022)
- source: spec-43-2-serve-mcp-revision-2026-07-28.md | severity: low | fix-risk: high | footprint: out-of-footprint
- evidence: QA 2026-10-20 story-43-2-qa-mixed-eras row: an initialize with a valid modern envelope is a JSON-RPC error with no data.supported (SDK 2.3.1-owned)
- 2026-10-20T13:22:30Z status=wontfix-accepted owner=43-2-serve-mcp-revision-2026-07-28 by=cr note=reopen_if=a client fails on the -32601 answer to an enveloped initialize because it lacks data.supported

### DW-646: resources/list lists iris-governance://default twice on both eras: the static default resource and the iris-governance://{profile} template's list entry for the default profile
- source: spec-43-2-serve-mcp-revision-2026-07-28.md | severity: med | fix-risk: med | footprint: in-epic
- evidence: registerGovernanceResource (server-base.ts:1166-1215): the static iris-governance-default plus the template list callback naming every profile incl. default; in the frozen v1 golden for all 5 servers
- 2026-10-20T13:22:33Z status=routed owner=43-4-sdk-v2-docs-smokes-and-capstone by=cr note=decide with DW-639's golden retirement: a fix changes the frozen 2025 wire and needs an AD-15 sanction
- 2026-10-21T05:23:05Z status=resolved-by:43-4-sdk-v2-docs-smokes-and-capstone owner=43-4-sdk-v2-docs-smokes-and-capstone by=lead note=delivered: S-43.4-governance-resource; resources/list lists iris-governance://default once on all five servers (5 ledger entries, unit rows in server-discovery.test.ts, QA raw-wire both eras incl. a two-profile row)

### DW-647: Stdio lines that are not JSON-RPC requests (not JSON, [], {}, a batch array) are dropped with no output, where JSON-RPC expects -32700 or -32600
- source: spec-43-2-serve-mcp-revision-2026-07-28.md | severity: low | fix-risk: high | footprint: out-of-footprint
- evidence: QA 2026-10-20 story-43-2-qa-mixed-eras junk-line row; the review pinned it: stdout holds only the answers to ids 1 and 2 (SDK 2.3.1-owned)
- 2026-10-20T13:22:36Z status=wontfix-accepted owner=43-2-serve-mcp-revision-2026-07-28 by=cr note=reopen_if=the qa-mixed-eras junk-line row goes red (the SDK writes -32700/-32600) or a client needs those errors

### DW-648: After a legacy initialize, a request carrying a 2026-07-28 _meta envelope is served as the 2025 era (no resultType), and server/discover answers -32601
- source: spec-43-2-serve-mcp-revision-2026-07-28.md | severity: low | fix-risk: med | footprint: in-story
- evidence: QA 2026-10-20 story-43-2-qa-mixed-eras legacy-then-modern row; the review pinned the 2025 shape (no resultType) in its served branches
- 2026-10-20T13:22:39Z status=by-design owner=43-2-serve-mcp-revision-2026-07-28 by=cr note=the legacy pin: a connection's era is fixed by its opening message (serveStdio legacy: serve)

### DW-649: flake: packages/shared sdk-wire-compat.test.ts failed 1 of 55 in the Story 43.2 fresh check (forward order, clean worktree) and passed on 8 unchanged reruns; the likely cause is the removeTools/addTools rows asserting a list_changed count after a fixed 50 ms sleep
- source: _bmad-output/implementation-artifacts/spec-43-2-serve-mcp-revision-2026-07-28.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: 43.2 fresh check 2026-10-20: shared forward 1 failed|54 passed, reverse 55/55; reruns: main checkout 3/3, fresh worktree 5/5; the failing row name was lost to the summary grep; rows at sdk-wire-compat.test.ts:538-568 wait setTimeout(50) before reading the notification count
- 2026-10-20T13:30:48Z status=routed owner=43-3-human-confirmation-through-elicitation by=harvest note=43.3 reworks this file: replace the fixed sleeps with a deterministic barrier (await the notification, or a client round trip before counting)
- 2026-10-21T01:44:35Z status=resolved-by:43-3-human-confirmation-through-elicitation owner=43-3-human-confirmation-through-elicitation by=lead note=delivered: sdk-wire-compat removeTools/addTools rows await the notification then a round trip; 25/25 back-to-back runs green (implement + review); the double-notify mutation turns the exactly-one rows red 8/8

### DW-650: iris_doc_put with allowStorageRegeneration: true drops Storage definitions on a flag the agent sets itself, the same capability iris_doc_edit:regenerateStorage gates, but under the default-enabled iris_doc_put and outside AD-34's gate set
- source: _bmad-output/implementation-artifacts/spec-43-3-human-confirmation-through-elicitation.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: 43.3 plan inventory 2026-10-20 (decision 12 candidate): gating it needs an extra GET to name the dropped Storage
- 2026-10-20T23:38:03Z status=escalated owner=burndown by=harvest note=for the decision sheet: add to the AD-34 gate set in a later epic, or accept
- 2026-10-21T05:27:11Z status=wontfix-accepted owner=burndown by=merge_gate note=wave-8 decision 29: explicit default-off flag, governance-gated; reopen_if=a reported unwanted Storage drop through iris_doc_put, or the AD-34 gate set is extended

### DW-651: iris_mapping_manage force: true overrides an IRIS-side guard on system-global base mappings on a flag the agent sets; TS cannot tell when the guard applies, so 43.3 asks no human for it
- source: _bmad-output/implementation-artifacts/spec-43-3-human-confirmation-through-elicitation.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 43.3 plan inventory: Config.cls:643 IsGuardedBaseMapping decides IRIS-side
- 2026-10-20T23:38:03Z status=wontfix-accepted owner=43-3-human-confirmation-through-elicitation by=harvest note=reopen_if=IRIS exposes the guard condition to TS, or a user reports an unwanted base-mapping override

### DW-652: The Storage guard covers only iris_doc_put and iris_doc_edit; iris_doc_load, the iris_doc_xml_export import and iris_env_promote's document writes (env-promote.ts:869, ?ignoreConflict=1) can drop a Storage definition unguarded
- source: _bmad-output/implementation-artifacts/spec-43-3-human-confirmation-through-elicitation.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: 43.3 plan inventory 2026-10-20
- 2026-10-20T23:38:03Z status=escalated owner=burndown by=harvest note=for the decision sheet: extend the Story 38.4 Storage guard to every document-write path, or accept
- 2026-10-21T05:27:11Z status=routed owner=42-1-pre-publish-package-fixes by=merge_gate note=wave-8 decision 30: fix before 1.0, extend the Story 38.4 Storage guard to doc_load, XML import and env_promote document writes; DW-652 bullet under 42.1
- 2026-10-21T06:26:44Z owner=42-10-pre-1-0-tool-surface-corrections by=spec_gate note=moved_from_42-1_by_wave8_decision_34_split(frozen-goldens_machinery+feature-sized_DW-652)
- 2026-10-21T14:59:04Z owner=42-11-storage-guard-on-every-document-write by=spec_gate note=moved_from_42-10_by_wave8_decision_38(feature-sized:three_guard_designs,new_override_param_on_three_tools,new_live_gate)
- 2026-10-21T20:02:57Z status=resolved-by:42-11-storage-guard-on-every-document-write by=adjudication note=Storage_guard_on_iris_doc_load(GET_before_PUT+409_read),iris_doc_xml_export_import(whole-import_refusal),iris_env_promote_execute(GET-only_preflight_before_dialog);allowStorageRegeneration+storageDrops;8_sanctioned_entries;lead_smoke_live_gates_7/7+5/5_real_Atelier_HSCUSTOM_no_leftovers

### DW-653: The resend-failed-messages prompt says an over-cap match is refused and omitting dryRun or confirm is refused; a dry run returns the full matchCount and omitting dryRun previews; the prompt text is pinned by the frozen 43.1 golden
- source: _bmad-output/implementation-artifacts/spec-43-3-human-confirmation-through-elicitation.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: 43.3 plan research 2026-10-20
- 2026-10-20T23:38:03Z status=routed owner=43-4-sdk-v2-docs-smokes-and-capstone by=harvest note=correct the prompt text with DW-639's golden retirement (sanctioned AD-15 prompt-text fix) and regenerate the skill
- 2026-10-21T05:23:05Z status=resolved-by:43-4-sdk-v2-docs-smokes-and-capstone owner=43-4-sdk-v2-docs-smokes-and-capstone by=lead note=delivered: S-43.4-prompt-text; resend-failed-messages steps 3-4 corrected, skills regenerated (gen:skills:check, gen:pack:check, validate:prompts OK), three prompt hash pins moved; QA proves only steps 3-4 changed (old steps restore the pre-story body hash); remaining tool-description wording is DW-662 (42.1)

### DW-654: Audit entries for %SYS-scoped tools record the profile's default namespace (for example HSCUSTOM), not %SYS
- source: _bmad-output/implementation-artifacts/spec-43-3-human-confirmation-through-elicitation.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 43.3 plan probe 2026-10-20
- 2026-10-20T23:38:03Z status=escalated owner=burndown by=harvest note=for the decision sheet: AD-19 accuracy; record the effective namespace for %SYS-scoped handlers, or accept
- 2026-10-21T05:27:11Z status=routed owner=42-1-pre-publish-package-fixes by=merge_gate note=wave-8 decision 31: record the effective namespace for %SYS-scoped handlers in audit entries; DW-654 bullet under 42.1
- 2026-10-21T06:26:44Z owner=42-10-pre-1-0-tool-surface-corrections by=spec_gate note=moved_from_42-1_by_wave8_decision_34_split(frozen-goldens_machinery+feature-sized_DW-652)
- 2026-10-21T16:59:07Z status=resolved-by:42-10-pre-1-0-tool-surface-corrections by=adjudication note=SYS-scoped_audit_namespace=%SYS_plus_additive_targetNamespace(decision_41,DW-667);pinned_shared_unit+wire+story-42-10-qa-audit-namespace-built;lead_smoke_iris_mapping_list_namespace=USER_audited_%SYS+targetNamespace=USER

### DW-655: prd.md:86 says All 86 consolidated tools; the suite has 115
- source: _bmad-output/implementation-artifacts/spec-43-3-human-confirmation-through-elicitation.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 43.3 plan
- 2026-10-20T23:38:03Z status=routed owner=42-9-install-docs-and-client-re-certification by=harvest note=AC 42.9.3 aligns the PRD with what shipped
- 2026-11-21T14:26:14Z status=resolved-by:42-9-install-docs-and-client-re-certification by=adjudication note=prd.md_tool_counts_corrected(110_tools+iris_server_profiles)_and_distribution_section_rewritten;counts_pinned_to_tools-list_snapshot(review_M5);CI_green_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44911467997

### DW-656: The HTTP client clears its timeout once response headers arrive, so a stalled body read is unbounded, and an abort by destroy() is reported as TIMEOUT
- source: _bmad-output/implementation-artifacts/spec-43-3-human-confirmation-through-elicitation.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 43.3 plan reading of http-client.ts
- 2026-10-20T23:38:03Z status=wontfix-accepted owner=43-3-human-confirmation-through-elicitation by=harvest note=reopen_if=a stalled body read is observed (the Web Gateway's own timeout bounds it in practice) or a cancelled call is reported as TIMEOUT to a user

### DW-657: resendFiltered fails open: a read-only preview that fails with anything but an IRIS refusal (timeout, connection error, 5xx) shows no dialog and the execute request is sent
- source: _bmad-output/implementation-artifacts/spec-43-3-human-confirmation-through-elicitation.md | severity: med | fix-risk: low | footprint: in-story
- evidence: 43.3 review 2026-10-20: message-resend.ts:609-636 swallows every preview error and returns undefined; confirmOnWire treats undefined scope as proceed
- 2026-10-20T23:38:03Z status=open owner=43-3-human-confirmation-through-elicitation by=harvest note=wave-8 decision 21: fail closed on an eliciting client for any preview failure that is not an IRIS 4xx refusal; code review applies it in-story
- 2026-10-21T01:44:35Z status=resolved-by:43-3-human-confirmation-through-elicitation owner=43-3-human-confirmation-through-elicitation by=lead note=delivered (decision 21 as corrected): a resendFiltered preview that fails other than an IRIS error response below 500 rejects ctx.confirm and ends the call with that error, no execute POST; fake-listener Demo.PreviewDown (500) and Demo.Refused (HTTP 200 refusal) rows on both eras; fail-open mutation red

### DW-658: A declined promotion can still have run the first-use set-up (connection check, ExecuteMCPv2 bootstrap) on a target profile, because env-promote resolves both profile clients before the dialog
- source: _bmad-output/implementation-artifacts/spec-43-3-human-confirmation-through-elicitation.md | severity: low | fix-risk: low | footprint: in-story
- evidence: 43.3 review: env-promote.ts:1151-1191 executeAction resolves before ctx.confirm
- 2026-10-20T23:38:03Z status=wontfix-accepted owner=43-3-human-confirmation-through-elicitation by=harvest note=wave-8 decision 22: documented known limit; reopen_if=a deploy to a declined target is reported as harmful or the bootstrap gains a user-data write

### DW-659: A confirmation dialog still open when a server is killed by SIGTERM or SIGINT with its stdin open gets no unanswered audit entry: no signal handler runs stop(); only stdin EOF, the 600 s sweep or stop() flush pending asks
- source: spec-43-3-human-confirmation-through-elicitation.md | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: 43.3 CR 2026-10-20: no process.on(SIGTERM|SIGINT) in packages/*/src; flushPendingAsks runs only from server.onclose, the sweep timer and stop(); QA saw a SIGTERM'd server write none; a handler would add a shutdown audit line to every signal-ended session
- 2026-10-21T01:41:48Z status=wontfix-accepted owner=43-3-human-confirmation-through-elicitation by=cr note=reopen_if=a client is seen SIGTERMing a server with stdin open, or an audit shows an asked dialog with no entry

### DW-660: The fake IRIS listener answers the purge, clean and resendFiltered refusals with HTTP 400, where the ExecuteMCPv2 handlers refuse with HTTP 200 and the error in the envelope, so pinned refusal texts read 'IRIS returned HTTP 400' instead of 'IRIS reported errors'
- source: spec-43-3-human-confirmation-through-elicitation.md | severity: low | fix-risk: med | footprint: in-story
- evidence: 43.3 CR 2026-10-20: fake-iris-listener.mjs replies 400 for those refusals; RenderResponseBody (irislib/%Atelier/REST.cls:129-169) sets no HTTP status; the task-0 baseline literals were captured against this fake, so a fix recaptures them
- 2026-10-21T01:41:48Z status=wontfix-accepted owner=43-3-human-confirmation-through-elicitation by=cr note=reopen_if=a TS path branches on IrisApiError.statusCode for a gate route pinned only by a 400-answering fake route

### DW-661: The README payload table (README.md:778-790) says byte counts are not test-pinned, but story-40-4-doc-claims pins the dev row and three 39.x doc-claims tests require the Last re-measured story to be 39.x or 40.x; its figures predate the Story 43.4 description sentences (about +2.3 KB)
- source: _bmad-output/implementation-artifacts/spec-43-4-sdk-v2-docs-smokes-and-capstone.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 43.4 plan inventory 2026-10-20: story-40-4-doc-claims.test.ts:216-217, story-39-4/39-1/39-5 doc-claims
- 2026-10-21T03:57:59Z status=routed owner=42-9-install-docs-and-client-re-certification by=harvest note=re-measure the payload table in the 42.9 README rewrite and move its doc-claims pins with it
- 2026-11-21T14:26:14Z status=resolved-by:42-9-install-docs-and-client-re-certification by=adjudication note=README_payload_table_re-measured_2026-11-21;doc-claims_pins_moved(mutation_98907->98908_red);CI_green_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44911467997

### DW-662: The iris_message_resend description, its maxMessages schema text and the interop README still say executing needs both dryRun false and confirm true or the call is refused, and that an over-cap count is refused, though MessageResend.cls refuses only when dryRun is false and previews when dryRun is omitted
- source: _bmad-output/implementation-artifacts/spec-43-4-sdk-v2-docs-smokes-and-capstone.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: 43.4 review 2026-10-20 (blind hunter): message-resend.ts:364-369, :434; packages/iris-interop-mcp/README.md:302; Story 43.4 fixed only the resend-failed-messages prompt (DW-653)
- 2026-10-21T03:57:59Z status=routed owner=42-1-pre-publish-package-fixes by=harvest note=a sanctioned AD-15 tool-text correction before 1.0, with DW-560's annotation corrections: one sanctioned-change ledger entry per changed byte (a replace, so the Frozen goldens convention needs its sanction to name a correction), the tools-list snapshot regenerated
- 2026-10-21T05:15:12Z occurrence=43-4-sdk-v2-docs-smokes-and-capstone by=cr note=appendOnly is optional, so a description replace under a later sanction passes the loader and the S-43.4-only append row; 42.1 decides
- 2026-10-21T06:26:44Z owner=42-10-pre-1-0-tool-surface-corrections by=spec_gate note=moved_from_42-1_by_wave8_decision_34_split(frozen-goldens_machinery+feature-sized_DW-652)
- 2026-10-21T16:59:07Z status=resolved-by:42-10-pre-1-0-tool-surface-corrections by=adjudication note=resend_description+maxMessages+confirm_corrected_as_S-42.10-resend-text(3_correction_entries)+interop_README:302;lead_smoke_reads_corrected_texts_from_built_interop

### DW-663: Extension CLI spawns (clientsEngine.ts:341, governanceEngine.ts:324) pass no cwd, so the clients CLI treats the extension host's cwd as the project and the MCP Clients view's project scope depends on how VS Code was launched; a project-local 1.x client-config copy can shadow the pinned spec
- source: spec-42-1-pre-publish-package-fixes.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: 42.1 plan probe 2026-10-20: npm exec resolves a local copy from the nearest ancestor (libnpmexec index.js:41-69); clients.ts:165 uses process.cwd()
- 2026-10-21T13:14:16Z status=routed owner=42-7-vs-code-extension-publish by=harvest note=the extension publish story touches both engines; pass an explicit project dir or neutral cwd
- 2026-11-21T07:54:04Z status=resolved-by:42-7-vs-code-extension-publish by=adjudication note=decision_98:clients_cwd=first_workspace_folder_else_home,governance_cwd=home;real_activate()_tests+mutations(QA);relative_governanceFile_resolved_against_home(review_M2);DW-702_alias_follow-up_routed_42-9(decision_100)

### DW-664: Seven READMEs say IRIS_USERNAME defaults to _SYSTEM, but config.ts treats it as required and the server exits with 'IRIS_USERNAME environment variable is required'
- source: spec-42-1-pre-publish-package-fixes.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: 42.1 plan probe: local install of the packed meta-package; README.md:73, packages/iris-*-mcp/README.md:31, packages/iris-mcp-all/README.md:69 vs packages/shared/src/config.ts:162-169
- 2026-10-21T13:14:16Z status=routed owner=42-9-install-docs-and-client-re-certification by=harvest note=fix with the AC 42.9.1 README rewrite
- 2026-11-21T14:26:14Z status=resolved-by:42-9-install-docs-and-client-re-certification by=adjudication note=IRIS_USERNAME_documented_as_required_in_every_README;doc-claims_mutation_red;CI_green_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44911467997

### DW-665: Each package keeps a tracked CHANGELOG.md that changeset version fills, but pnpm pack does not ship it (files lists only dist, plus skills-pack for client-config); published 1.0.0 tarballs would carry no changelog
- source: spec-42-1-pre-publish-package-fixes.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: 42.1 implement: pnpm pack lists in 42-1-pack-file-lists.md show only LICENSE, README.md, package.json added
- 2026-10-21T13:14:16Z status=routed owner=42-6-tarball-smoke-and-1-0-0-publish by=harvest note=decide add CHANGELOG.md to files before the 1.0.0 publish
- 2026-11-21T12:41:19Z status=resolved-by:42-6-tarball-smoke-and-1-0-0-publish by=adjudication note=files_lists_CHANGELOG.md;published_@iris-mcp/dev@1.0.0_tarball_holds_CHANGELOG.md_and_LICENSE(npm_pack_--dry-run,2026-11-21)

### DW-666: pnpm --filter @iris-mcp/shared lint warns about an unused eslint-disable directive for @typescript-eslint/no-dynamic-delete
- source: spec-42-1-pre-publish-package-fixes.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: packages/shared/src/cli/governance.ts:935; seen at the 42.1 full lint run
- 2026-10-21T13:14:16Z status=routed owner=42-3-ci-workflow by=harvest note=the CI lint gate must not carry a standing warning; remove the directive when wiring lint into CI
- 2026-10-22T10:02:10Z status=resolved-by:42-3-ci-workflow by=adjudication note=directive_removed;all_7_lint_scripts_--max-warnings_0;lint_branch_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/39753177232_red_at_lint_on_all_3_Node_legs

### DW-667: SYS-scoped tools whose namespace argument is the call's subject (iris_mapping_manage, iris_mapping_list, iris_webapp_manage, iris_resource_manage, iris_user_manage) now audit namespace %SYS, so with the default IRIS_AUDIT_LOG_PARAMS=false the namespace they act on no longer appears in the entry
- source: spec-42-10-pre-1-0-tool-surface-corrections.md | severity: med | fix-risk: low | footprint: in-story
- evidence: 42.10 implement review (3 of 4 layers): deriveAuditNamespace server-base.ts:2402 returns %SYS for SYS scope; paramKeys holds names only; before 42.10 the entry carried the argument
- 2026-10-21T16:12:40Z status=open owner=42-10-pre-1-0-tool-surface-corrections by=harvest note=wave-8 decision 41: add the additive targetNamespace field (the call's namespace argument, when set) for SYS-scoped tools; spine AD-19 amended; code review patches it in-story with a pin, or it takes the story's one rework iteration
- 2026-10-21T16:56:09Z status=resolved-by:42-10-pre-1-0-tool-surface-corrections by=cr note=targetNamespace added (audit.ts, server-base.ts); pinned in shared + built QA tests; 2 mutations red; golden unmoved

### DW-668: Audit namespace for NONE- and BOTH-scoped tools still records the call's namespace argument or the profile default: the 21 ops tools run in %SYS server-side but record the profile namespace, and iris_backup_manage, iris_database_action and iris_process_manage record a namespace argument documented as having no effect
- source: spec-42-10-pre-1-0-tool-surface-corrections.md | severity: low | fix-risk: med | footprint: in-epic
- evidence: 42.10 plan probe: deriveAuditNamespace server-base.ts:2394-2401; ToolScope NONE means no namespace concept (tool-types.ts:38-46); handler golden records HSCUSTOM for ops iris_metrics_system
- 2026-10-21T16:12:40Z status=wontfix-accepted owner=42-10-pre-1-0-tool-surface-corrections by=harvest note=reopen_if=an operator reports a misleading namespace in an ops or webapp_list audit entry, or AD-19 adopts per-scope recording; spine AD-19 now states the non-SYS rule exactly (decision 41)

### DW-669: The agent prompts and skills deploy-and-test-class and promote-environment-change (and their skills-pack copies) do not mention the STORAGE_DROPPED refusal or the allowStorageRegeneration override, so the deploy loop may test against the stale server copy of a refused file
- source: spec-42-11-storage-guard-on-every-document-write.md | severity: low | fix-risk: med | footprint: in-epic
- evidence: 42.11 implement: the deploy-and-test-class loop handles compile errors only; a refusal is a failures entry; prompt text is a frozen prompts/get golden (sanctioned entry needed)
- 2026-10-21T19:00:28Z status=wontfix-accepted owner=42-11-storage-guard-on-every-document-write by=harvest note=reopen_if=an agent following deploy-and-test-class or promote-environment-change misses a STORAGE_DROPPED refusal (report or ledger occurrence); the refusal text itself names the override and the result counts the failure
- 2026-10-21T19:52:21Z occurrence=42-11-storage-guard-on-every-document-write by=cr note=cr blind layer: deploy-and-test-class step 2 exits on zero compile errors, which a STORAGE_DROPPED file meets (not compiled), so step 3 tests the stale copy

### DW-670: On a client that answers the confirmation dialog in a second request, iris_env_promote execute re-runs its Storage preflight in the accepting round and writes the drops that round finds, while the confirmation binds only the tool and the argument hash (AD-34), so drops that appeared during the dialog are written unseen
- source: spec-42-11-storage-guard-on-every-document-write.md | severity: med | fix-risk: high | footprint: out-of-footprint
- evidence: 42.11 cr: server-base.ts confirmOnWire (2133-2143) proceeds on an echoed state matching tool+args hash without recomputing the scope; env-promote.ts executeAction re-runs preflightClassSteps every round, so round two's planned drops are never compared with round one's dialog
- 2026-10-21T19:52:11Z status=escalated owner=burndown by=cr note=decision sheet: bind a scope digest into the confirmation state (shared helper, all six gates; an AD-34 amendment) or accept the dialog-window race
- 2026-11-22T07:02:04Z status=dropped by=merge_gate note=action_item:epic-42-retro-item-4-charter-a-story-in-the-next-planned-epic (epic-42 close, decision #130; no next epic is planned, so the item waits in sprint-status action_items)

### DW-671: The QA live gate story-42-11-qa-live-gate.test.ts copies the write-paths gate's ~90-line cleanup and fixture skeleton verbatim (listFixtureGlobals, killFixtureGlobals, listFixtureDocuments, removeFixtures, createFixture, beforeAll/afterAll), a pattern now repeated across six dev live gates
- source: spec-42-11-storage-guard-on-every-document-write.md | severity: low | fix-risk: med | footprint: in-story
- evidence: 42.11 cr: Rule 2 weak reason - per-gate fixture ownership needs only a per-gate class list, not copied code; a prefix-parameterised helper in live-doc-helpers.ts would serve every gate
- 2026-10-21T19:52:21Z status=wontfix-accepted owner=42-11-storage-guard-on-every-document-write by=cr note=reopen_if=a fix to one gate's cleanup or leftover check is missed in a sibling gate (red run or review finding naming the drift)

### DW-672: AC 42.2.5's live legs (newer, foreign, DW-518, older, legacy) against a throwaway iris-community container run nowhere yet: Story 42.2 writes the gate and scripts/throwaway-iris.mjs but runs no docker locally (agent rules forbid docker commands); CI must run pnpm live:bootstrap-guard
- source: spec-42-2-bootstrap-downgrade-guard.md | severity: med | fix-risk: low | footprint: in-epic
- evidence: 42.2 spec gate (wave-8 decision 49): %ALL maps the ExecuteMCPv2 package to HSCUSTOM, so no namespace of the shared instance isolates a deploy; .claude/rules/iris-objectscript-basics.md:167 forbids docker
- 2026-10-21T20:47:03Z status=routed owner=42-3-ci-workflow by=spec_gate note=42.3's throwaway job extends scripts/throwaway-iris.mjs (Rule 2), runs pnpm live:bootstrap-guard armed with IRIS_THROWAWAY, proves it red once by reverting the probe to equality (AC 42.3.6), and records the run URL; the live proof of DW-508 (Rule 48)
- 2026-10-21T22:44:16Z occurrence=42-2-bootstrap-downgrade-guard note=42.2_implement:extend_scripts/throwaway-iris.mjs(Rule2);first_real_docker_run_is_CI:verify_the_35_classes_compile_in_plain-IRIS_USER(else_--image_irishealth),readiness_loop,docker_port_read-back,teardown_on_INT/TERM;pinned_digest_is_arm64:x86_runners_need_a_multi-arch_or_amd64_digest_via_--image
- 2026-10-22T01:01:05Z note=wave-8_decision_55:the_Lead_authorized_a_local_throwaway_container_2026-10-22;the_lead_runs_pnpm_live:bootstrap-guard_at_the_42.2_smoke;CI_must_still_run_it_in_42.3(the_platform_the_project_ships_from)
- 2026-10-22T01:54:30Z note=partial:the_lead_ran_pnpm_live:bootstrap-guard_locally_2026-10-22(9/9;equality-revert_4_red;container_removed);42.3_still_runs_it_in_CI_on_the_platform_the_project_ships_from(amd64_digest;fail-on-skip_DW-676)
- 2026-10-22T10:02:10Z status=resolved-by:42-3-ci-workflow by=adjudication note=CI_runs_pnpm_live:bootstrap-guard_on_iris-community_2026.2_and_the_oldest_leg(2025.3),9/9_each_in_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/39749804619;guard_branch(equality_revert)_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/39753259452_red_at_bootstrap-guard_and_bootstrap-guard-oldest;amd64_on_hosted_runners

### DW-673: A failed version read is treated as an absent deployment, so the full install runs and the pre-compile re-read lets the compile proceed on an empty value: a transient 5xx, timeout or privilege error on the version query while a newer build is deployed lets an older server upload its classes over it (the downgrade DW-508 prevents)
- source: spec-42-2-bootstrap-downgrade-guard.md | severity: med | fix-risk: med | footprint: in-story
- evidence: 42.2 implement review: packages/shared/src/bootstrap.ts readDeployedVersion, probeCustomRest, markerAllowsCompile; the matrix specified failed-or-empty = absent; unverified against a real instance
- 2026-10-21T22:44:16Z status=open owner=42-2-bootstrap-downgrade-guard by=harvest note=wave-8 decision 54: only a positive absence (the REST route or the Setup class provably missing) counts as absent; any other failed or empty read is unknown: no PUT, no compile, one warning naming the failure and the remedy; spec matrix amended; code review patches it in-story with a hermetic pin or it takes the story's one rework iteration
- 2026-10-22T01:48:21Z status=resolved-by:42-2-bootstrap-downgrade-guard by=cr note=unknown status; only GET doc/Setup 404 installs; 14 unit+9 hermetic cases; failed=absent mutation red 19 unit, 8 dist

### DW-674: AD-14 Ownership and IPM-upgrade bullets are not implemented: bootstrap does not detect IPM-installed classes, and the IPM install/upgrade path has no IRIS-side no-downgrade check
- source: spec-42-2-bootstrap-downgrade-guard.md | severity: med | fix-risk: med | footprint: in-epic
- evidence: 42.2 implement: decision 53 routes them to 42.4; reuse 42.2's marker grammar and ordering table, with a parity test between the TS comparator and the IRIS-side one
- 2026-10-21T22:44:16Z status=routed owner=42-4-ipm-package-revival by=harvest note=IPM packaging lands in 42.4 (decision 53)
- 2026-10-22T01:48:21Z occurrence=42-2-bootstrap-downgrade-guard
- 2026-10-22T20:03:33Z status=resolved-by:42-4-ipm-package-revival by=adjudication note=ownership=InstallGuard_present(bootstrap_writes_nothing+zpm_warning);IRIS-side_guard_at_Initialize/After_refuses_newer/foreign/unknown;parity_94/94_both_editions;red_branches:guard=https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/39838191935(ipm@guard-newer),parity=https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/39838197468(ipm@parity),ipm-owned=https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/39838209264(throwaway@ipm-owned-older)

### DW-675: Armed live gates now fail closed unless all five IRIS_HOST/PORT/USERNAME/PASSWORD/NAMESPACE are set; the release path (prepublishOnly -> prepublish-gate.mjs, the 42.5 release script, the 42.6 publish) must export all five or the gates go red
- source: spec-42-2-bootstrap-downgrade-guard.md | severity: med | fix-risk: low | footprint: in-epic
- evidence: 42.2 implement: resolveLiveTarget throws naming the missing variables when IRIS_REQUIRE_LIVE is set (decision 51)
- 2026-10-21T22:44:16Z status=routed owner=42-5-release-workflow by=harvest note=the release script exports all five IRIS_* for its gate run, and 42.6 publishes through it
- 2026-11-21T00:07:58Z status=resolved-by:42-5-release-workflow by=adjudication note=prepare_exports_all_five_IRIS_*+IRIS_REQUIRE_LIVE_via_the_throwaway_harness;dry_run_prepare_green_with_8_prepublish_suites_armed(https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44836664255)

### DW-676: Story 42.3's armed CI run could go green by skipping: armed integration-setup files and the launcher's two live files skip when IRIS does not answer, the armed side of the migrated family C/D/E files has no default-suite test, and the launcher's arming guard runs only under npm --prefix
- source: spec-42-2-bootstrap-downgrade-guard.md | severity: med | fix-risk: low | footprint: in-epic
- evidence: 42.2 implement review; packages/*/src/__tests__/integration-setup.ts; extensions/iris-mcp-launcher/src/__tests__
- 2026-10-21T22:44:16Z status=routed owner=42-3-ci-workflow by=harvest note=CI fails an armed run that skipped a leg (a skip counter or a fail-on-skip flag), and runs the launcher guard; proven red once (Rule 59)
- 2026-10-21T22:44:16Z occurrence=42-2-bootstrap-downgrade-guard note=also:5_process_gates(credentials-cli,governance-file,host-guard,server-manager-precedence,server-manager-process)_arm_on_IRIS_REQUIRE_LIVE_but_are_off_every_prepublish_roster;42.3_decides_whether_CI_runs_them
- 2026-10-22T01:48:21Z occurrence=42-2-bootstrap-downgrade-guard
- 2026-10-22T10:02:10Z status=resolved-by:42-3-ci-workflow by=adjudication note=ci-live-suite_fails_any_armed_suite_with_an_unlisted_skip;14_live_suites_0_unlisted_skips_in_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/39749804619;skip_branch_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/39753187494_red_at_integration-admin(vitest_exit_0,skips_listed);process_gates_run_as_a_CI-only_armed_suite(25_passed);launcher_guard_in_gates

### DW-677: Concurrency residual: the re-probe before compile stops this server compiling over a newer build that compiled first, but cannot undo source PUTs two builds interleaved, so the namespace can hold mixed source under a newer compiled marker
- source: spec-42-2-bootstrap-downgrade-guard.md | severity: low | fix-risk: high | footprint: in-story
- evidence: 42.2 implement: packages/shared/src/bootstrap.ts; the next unconfigured self-heal recompile would compile that source
- 2026-10-21T22:44:16Z status=wontfix-accepted owner=42-2-bootstrap-downgrade-guard by=harvest note=reopen_if=a deployment is observed with mixed-build source under one marker (report, or a source-vs-embed drift check failing on a live instance)
- 2026-10-22T01:48:21Z occurrence=42-2-bootstrap-downgrade-guard

### DW-678: A Setup.cls hand-loaded from src/ (an iris_doc_load of src/**/*.cls, Rule #17) stamps the dev marker, which Story 42.2 classifies foreign, so the bootstrap leaves the namespace (the shared HSCUSTOM included) at dev until ExecuteMCPv2.Setup is deleted
- source: spec-42-2-bootstrap-downgrade-guard.md | severity: med | fix-risk: low | footprint: out-of-footprint
- evidence: 42.2 cr: AD-14 dev=foreign; .claude/rules project-rules #17 loads src/**/*.cls; the in-story hints (2 prepublish-gate.mjs, 3 gate skip texts) were reworded by cr; the rule files are the Lead's
- 2026-10-22T01:48:34Z status=decision-pending owner=burndown by=cr note=human=Lead: add to Rule #17 that a hand-loaded Setup.cls pins dev; delete ExecuteMCPv2.Setup and restart after
- 2026-11-22T07:02:04Z status=dropped by=merge_gate note=action_item:epic-42-retro-item-5-lead-add-to-project-rule-17-that-a-setup (epic-42 close, decision #130; no next epic is planned, so the item waits in sprint-status action_items)

### DW-679: The family-C live gates each carry the same ~20-line probe block (loadConfig, ping, negotiateVersion, buildToolContext, catch) instead of one shared helper
- source: spec-42-2-bootstrap-downgrade-guard.md | severity: low | fix-risk: med | footprint: in-epic
- evidence: 42.2 cr: pre-existing per-gate copies, each re-touched by the arming migration (doc-edit-live-gate, doc-get-range-live-gate, resource-listprivileges-live-gate, analytics-cubes-wire-gate, others)
- 2026-10-22T01:48:34Z status=wontfix-accepted owner=42-2-bootstrap-downgrade-guard by=cr note=reopen_if=a story (e.g. 42.3's DW-676 fail-on-skip) must edit that probe block in more than 3 gate files

### DW-680: The launcher guard's runUnarmed is a near-copy of runVitestUnderPreload (env scrub, the preload NODE_OPTIONS, the connect-log parse); the spec's AD-2 reason covers only liveArming.ts
- source: spec-42-2-bootstrap-downgrade-guard.md | severity: low | fix-risk: low | footprint: in-story
- evidence: 42.2 cr: extensions/iris-mcp-launcher/src/__tests__/live-arming-guard.test.ts vs packages/iris-mcp-all/src/__tests__/live-gate-child-run.ts; a runner in scripts/lib/ could serve both
- 2026-10-22T01:48:34Z status=wontfix-accepted owner=42-2-bootstrap-downgrade-guard by=cr note=reopen_if=the two env-scrub lists diverge, or a third copy of the preload child runner appears
- 2026-10-22T05:51:03Z occurrence=42-3-ci-workflow
- 2026-10-22T05:51:03Z status=wontfix-accepted owner=42-2-bootstrap-downgrade-guard by=cr note=42.3 copies folded into live-gate-child-run.ts; reopen_if=a preload runner copy appears outside the launcher

### DW-681: The two OAuth tests in admin.integration.test.ts never run anywhere: it.skipIf(!oauthAvailable) is evaluated at collection, before beforeAll sets the flag, so CI allowlists both skips
- source: spec-42-3-ci-workflow.md | severity: med | fix-risk: low | footprint: in-story
- evidence: 42.3 implement review: packages/iris-admin-mcp/src/__tests__/admin.integration.test.ts; the ci-live-suite allowlist names both skips with this reason
- 2026-10-22T04:35:01Z status=open owner=42-3-ci-workflow by=harvest note=code review patches it in-story: evaluate the condition at run time (ctx.skip inside the test, or a describe gated after setup) and drop the two allowlist entries, or it takes the story's one rework iteration
- 2026-10-22T05:51:03Z status=resolved-by:42-3-ci-workflow by=cr note=OAuth tests read oauthAvailable at run time (ctx.skip); allowlist entries dropped; scan pin red on revert

### DW-682: A burst of pushes to main can lose CI runs of the middle commits: with cancel-in-progress false, GitHub still cancels an earlier PENDING run of the same concurrency group when a newer run queues, so a tag target on main could have no completed run
- source: spec-42-3-ci-workflow.md | severity: low | fix-risk: low | footprint: in-story
- evidence: 42.3 implement review, against the GitHub concurrency docs; .github/workflows/ci.yml concurrency block
- 2026-10-22T04:35:01Z status=open owner=42-3-ci-workflow by=harvest note=two-way door: give main a per-sha concurrency group so no main run is ever superseded, and pin it in the workflow self-test; code review patches it
- 2026-10-22T05:51:03Z status=resolved-by:42-3-ci-workflow by=cr note=main runs get group ci-<sha>; self-test pins the exact group; reverting ci.yml turns the real-file case red

### DW-683: Locally, pnpm live:bootstrap-guard publishes a dynamic host port chosen by Docker's own allocator, which ignores net.ipv4.ip_local_reserved_ports, so about 1 run in 28,000 lands on a refused port and fails closed (exit 4)
- source: spec-42-3-ci-workflow.md | severity: low | fix-risk: med | footprint: in-epic
- evidence: 42.3 implement: scripts/throwaway-iris.mjs run mode; CI uses fixed reserved ports instead
- 2026-10-22T04:35:01Z status=wontfix-accepted owner=42-3-ci-workflow by=harvest note=reopen_if=a local live:bootstrap-guard run exits 4 on a refused port (the failure is closed and the rerun succeeds)

### DW-684: Armed integration suites can go green without testing: guard returns (interop.integration.test.ts:204,219,239 if (!created.production) return;) report passed after a create test that tolerates isError, and ci-live-suite sees only skip statuses
- source: spec-42-3-ci-workflow.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: 42.3 cr (blind layer): vitest reports an early return as passed (spec Code Map); admin.integration create/verify tests use the same tolerate-then-return pattern
- 2026-10-22T05:51:10Z status=escalated owner=burndown by=cr note=decide per suite: ctx.skip() with an allowlist reason, or a hard assertion; README and CHANGELOG claims narrowed in 42.3
- 2026-10-22T08:17:18Z occurrence=42-3-ci-workflow note=admin.integration_resource_and_role_list_tests_assert_nothing_when_the_create_did_not_succeed(expect_inside_if(!result.isError&&created.resource))
- 2026-11-22T07:02:05Z status=dropped by=merge_gate note=action_item:epic-42-retro-item-6-charter-a-story-in-the-next-planned-epic (epic-42 close, decision #130; no next epic is planned, so the item waits in sprint-status action_items)

### DW-685: bootstrap() reports compiled=true whatever the compile console says: bootstrap.ts:746,788 ignore the Atelier envelope, and General.Compile answers HTTP 200 when only some classes failed
- source: spec-42-3-ci-workflow.md | severity: med | fix-risk: high | footprint: out-of-footprint
- evidence: 42.3 cr (edge layer): compileClasses now returns the envelope but bootstrap drops it; the CI seed checks the console of its fixture compile only, so a broken bootstrapped class surfaces later as 404/500 from the suites
- 2026-10-22T05:51:10Z status=escalated owner=burndown by=cr note=fix-risk high: the success and ERROR lines are localized (Rule #13), so a console check must hold on every NLS locale of the 2023.1+ range
- 2026-11-22T07:02:05Z status=dropped by=merge_gate note=action_item:epic-42-retro-item-7-charter-a-story-in-the-next-planned-epic (epic-42 close, decision #130; no next epic is planned, so the item waits in sprint-status action_items)

### DW-686: The CI oldest-image leg goes red again on 2026-11-13: iris-community:2025.3, the oldest tag that still starts, carries a Community license key that expires that day, and an expired Community image refuses to start
- source: spec-42-3-ci-workflow.md | severity: med | fix-risk: low | footprint: in-epic
- evidence: 42.3 rework: 2024.3, 2025.1 and 2025.2 keys already expired (harness probes 2026-10-22); 2026.1 (sha256:c57b65b2b454494091e7b3e49f6a53b3335f40adf475bcfcee0866083f35a7c2) passes the guard, key to 2027-03-27
- 2026-10-22T08:17:18Z status=routed owner=42-6-tarball-smoke-and-1-0-0-publish by=harvest note=before tagging v1.0.0 (CI must be green on that commit): if the date is on or after 2026-11-13, move OLDEST_IRIS_COMMUNITY_IMAGE to 2026.1 and update the Stack row and 42.9's tested floor
- 2026-10-22T08:37:52Z occurrence=42-3-ci-workflow note=cr: red on every CI run from 2026-11-13, not just at the v1.0.0 tag; 2026.2 keys expire ~2027-06-26; 42.9 dates its floor
- 2026-10-22T08:42:32Z owner=42-4-ipm-package-revival by=cr_followup note=decision_66:the_expiry_turns_every_CI_run_red_from_2026-11-13,not_only_the_tag;42.4_(next_story,edits_CI)_moves_the_oldest_leg_to_2026.1_now;all_CI_image_keys_expire(2026.2_~2027-06-26)_so_moving_images_forward_is_a_standing_maintenance_step(decision_sheet_action_item)
- 2026-10-22T20:03:33Z status=resolved-by:42-4-ipm-package-revival by=adjudication note=oldest_leg_moved_to_iris-community:2026.1(key_to_2027-03-27);bootstrap-guard-oldest_10/10_in_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/39819176668;2025.3_green_run_39749804619_kept_as_evidence

### DW-687: The nine DocDB lifecycle tests of data.integration.test.ts never run in CI: a fresh instance has no enabled %Service_DocDB and no Security.DocDBs record for the test database, and enabling the service in the seed would make the Epic 35 F5 gate skip
- source: spec-42-3-ci-workflow.md | severity: low | fix-risk: med | footprint: in-epic
- evidence: 42.3 rework: the setup probe reads ERROR #822 as unavailable; ci-checks.mjs allowlists the 9 by name
- 2026-10-22T08:17:18Z status=wontfix-accepted owner=42-3-ci-workflow by=harvest note=reopen_if=a DocDB regression ships that the shared-instance runs missed, or a story adds a seeded DocDB fixture that keeps the F5 gate armed
- 2026-10-22T08:37:52Z occurrence=42-3-ci-workflow note=cr: reopen_if clause 1 cannot fire (the shared IRIS skips the lifecycle too); DW-688 is the DocDB defect no run caught

### DW-688: A DocDB database created through iris_docdb_manage create is unusable on IRIS 2026.2: the REST create registers no Security.DocDBs record, so every property, document, find and drop call then answers a raw ERROR #822 even with %Service_DocDB enabled
- source: spec-42-3-ci-workflow.md | severity: med | fix-risk: high | footprint: out-of-footprint
- evidence: irislib/%Api/DocDB/v1.cls:299-313 (httpPostDatabase) only calls CreateDatabase, while every other route runs CheckAccess^%SYS.DOCDB, which fails with no SECURITY(DocDBsD,name,ns) (irislib/%SYS/DOCDB.int:15). Ens.Setting.Report.base:629 calls $$Create^%SYS.DOCDB itself. The 42.3 rework reproduced it on a 2026.2 throwaway (spec deferred item 6). translateDocDbAccessDenied passes #822 through when the service is enabled, and the data README names only the service
- 2026-10-22T08:37:47Z status=escalated owner=burndown by=cr note=decide before the 1.0.0 publish (42.6): register the record on create (a %SYS write, bootstrap) or document it (42.9)
- 2026-11-22T07:02:05Z status=dropped by=merge_gate note=action_item:epic-42-retro-item-8-charter-a-story-in-the-next-planned-epic (epic-42 close, decision #130; no next epic is planned, so the item waits in sprint-status action_items)

### DW-689: The public IPM registry is fed only through Open Exchange, which reads module.xml from the ROOT of a GitHub repository; that collides with AD-14 (archives built from the generator's stamped output, never from src/) and with the manifest's ipm/ location
- source: spec-42-4-ipm-package-revival.md | severity: med | fix-risk: med | footprint: in-epic
- evidence: 42.4 plan probe; ipm/module.xml is generated and stamped, the archive is CI-built
- 2026-10-22T13:06:14Z status=routed owner=42-5-release-workflow by=harvest note=decision 72: 42.5's plan picks the registry route (a published-artifact repo or branch, a stamped root manifest, or another channel) and probes the current Open Exchange rules; 42.8 lists it
- 2026-11-21T00:07:58Z status=resolved-by:42-5-release-workflow by=adjudication note=route_decided(decision_76):packaging_repository_jbrandtmse/iris-execute-mcp-v2-ipm_pushed_by_the_release(IPM_channel_implemented,disabled_until_42.8;rehearse_reports_its_readiness);the_listing+served-artifact_gate_are_42.8(DW-694)
- 2026-11-21T17:38:52Z status=resolved-by:42-8-claude-code-plugin-and-registry-listings by=adjudication note=route superseded by decision #122 (supersedes #76): root module.xml of the main repository + stamped ipm/src tree + preload guard written by the version step (b8eaebf,20dcc72); CI ipm 44926140484 installs GitHub's served archive re-tarred the registry's way on both editions; dry run 44929493723 ipm=ready (manual step)

### DW-690: zpm uninstall iris-execute-mcp-v2 removes the classes but leaves the /api/executemcp/v2 web application and the %ALL package mapping, because the manifest configures them through Invoke methods with no Unconfigure counterpart
- source: spec-42-4-ipm-package-revival.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: 42.4 plan probe; nothing calls Setup.Uninstall() on the IPM path
- 2026-10-22T13:06:14Z status=routed owner=42-9-install-docs-and-client-re-certification by=harvest note=two-way door for the docs story: state the manual cleanup in the IPM uninstall docs (or wire an Unconfigure Invoke to Setup.Uninstall if cheap)
- 2026-11-21T14:26:14Z status=resolved-by:42-9-install-docs-and-client-re-certification by=adjudication note=IPM_uninstall_docs_state_the_manual_cleanup(web_app_and_%ALL_mapping);Unconfigure_invoke_declined(decision_119);CI_green_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44911467997

### DW-691: A failed IPM-ownership read (guard document 5xx or timeout) logs the unreadable-marker warning: it says the deployed marker could not be read, names SQL as the privilege to check, suggests deleting Setup, and drops the deployedVersion it had read
- source: spec-42-4-ipm-package-revival.md | severity: low | fix-risk: low | footprint: in-story
- evidence: 42.4 cr (blind+vg+auditor): bootstrap.ts leftToIpm unknown branch reuses warnDeploymentLeftAlone kind unknown; pinned at bootstrap.test.ts ownership-read-fails cases
- 2026-10-22T14:43:11Z status=by-design owner=42-4-ipm-package-revival by=cr note=spec Task (b) binds: log the existing unknown warning with that reason; reopen via a spec amendment only

### DW-692: The ci-ipm-archive scripted-run block (and every process gate on checkDistFresh) fails in beforeAll after an mtime-only touch of a shared src file, which pnpm build cannot clear because composite tsc re-emits nothing unchanged
- source: spec-42-4-ipm-package-revival.md | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: 42.4 cr (vg): ci-ipm-archive.test.ts:657-660 staleDistReason throws; reproduced in this review after a mutation revert; touching packages/shared/dist cleared it
- 2026-10-22T14:43:11Z status=wontfix-accepted owner=42-4-ipm-package-revival by=cr note=reopen_if=a fresh CI checkout+build reports a stale shared dist, or a red with no source change is seen twice in one epic

### DW-693: flake: other audit readers still parse raw audit lines and can hit a half-written last line: settledAuditEntries in scripts/lib/sdk-handler-golden-core.mjs (four consumers), and the readers in story-43-4-qa-probe-copy.test.ts and story-39-5-qa-live-gate.test.ts
- source: spec-42-4-ipm-package-revival.md | severity: med | fix-risk: low | footprint: in-epic
- evidence: 42.4 rework 1: completeAuditLines now guards pollAuditEntries/settledAuditCount; the .mjs script cannot import the TS helper, so the reader must move to scripts/lib
- 2026-10-22T16:31:24Z status=routed owner=burndown by=harvest note=flake class (CI run 39798458188 hit it once in story-43-1-qa-dw579-process); move the newline-terminated reader to scripts/lib and route every audit reader through it
- 2026-10-22T16:59:16Z occurrence=42-4-ipm-package-revival
- 2026-10-22T16:59:16Z status=routed owner=burndown by=cr note=also 42-10 audit-namespace test:66, shared test-helpers auditLines (11 calls); pin dw579 readEntries; out-of-footprint
- 2026-10-22T19:13:03Z occurrence=42-4-ipm-package-revival note=flake_hit_again:run_39819176668_attempt2(unchanged_green_head_ff56c62)_gates_node22.17.0:story-43-4-qa-probe-copy.test.ts_'the_first_process,the_probe,got_SIGTERM:expected_[]_to_include_<pid>';attempt1_green;priority_for_the_burn-down
- 2026-10-22T19:43:58Z owner=42-5-release-workflow by=lead note=decision_74:third_hit_today(run_39838191935_gates_node26:story-43-4-qa-probe-copy_'the_probe_got_SIGTERM:expected_[]_to_include_<pid>');recurring_CI_flake_blocks_dependent_jobs;fix_before_the_release_workflow_relies_on_green_CI(also_check_the_probe-copy_test's_signal/exit_bookkeeping,not_only_partial_lines)
- 2026-11-21T00:07:58Z status=resolved-by:42-5-release-workflow by=adjudication note=shared_newline-terminated_reader_scripts/lib/audit-lines.mjs_routed_through_all_audit_readers;audit-reader-guard_red_branch_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44826591904;probe-copy_test_records_the_SIGTERM_the_client_sends;CI_green_on_da3bca7_and_62fbceb_(no_flake)

### DW-694: No gate installs the IPM artifact the registry actually serves: Open Exchange tars the packaging repository's root as-is, while CI's ipm job proves IPM's own package output
- source: spec-42-5-release-workflow.md | severity: med | fix-risk: low | footprint: in-epic
- evidence: 42.5 plan: the release pushes the stamped module to jbrandtmse/iris-execute-mcp-v2-ipm (decision 76); the registry serves a tar of that repository root
- 2026-10-22T23:44:29Z status=routed owner=42-8-claude-code-plugin-and-registry-listings by=harvest note=42.8 adds a gate that tars the packaging repository root the way Open Exchange does and installs it offline, before the listing goes live
- 2026-11-21T17:38:52Z status=resolved-by:42-8-claude-code-plugin-and-registry-listings by=adjudication note=gate redefined: CI ipm fetches GitHub's archive of the commit, requires it to equal git archive HEAD, asserts module members, re-tars it the registry's way and installs it on community+health (44926140484 green); red proof on that path: 44926263060 red at served (stray preload/ file in GitHub's archive), 44926275290 red at registry-community install (class missing, ERROR #5001); branches deleted

### DW-695: publish uploads whatever path the manifest names (channels[].packages[].tarball, vsix.file, ipm.tree) without checking it is one of the hash-verified files, so the AC 'uploads the exact rehearsed bytes' is not enforced
- source: spec-42-5-release-workflow.md | severity: med | fix-risk: low | footprint: in-story
- evidence: 42.5 QA probe: a manifest whose npm entry is ../outside.tgz published that unhashed file (exit 0); today the manifest comes from prepare in the same run
- 2026-10-23T00:43:09Z status=open owner=42-5-release-workflow by=harvest note=code review patches it in-story: artifactProblems requires every uploaded path to be one of the manifest's hash-verified files, resolved inside the artifact directory; pin it with the ../outside.tgz case
- 2026-11-20T21:58:23Z status=resolved-by:42-5-release-workflow by=cr note=uploadPathProblems binds npm/vsix/ipm paths to hash-verified files inside the dir; ../outside.tgz+per-channel rows; mutations M1-M6,M19 red

### DW-696: ci-gate does not check that the tagged commit is on main: a v* tag on an unmerged branch commit with a green push run reaches approval, the reviewer the only guard
- source: spec-42-5-release-workflow.md | severity: med | fix-risk: med | footprint: in-story
- evidence: ci.yml runs on every push, so ciGateDecision accepts a feature-branch run on the sha; the env tag rule binds the tag name, not the commit
- 2026-11-20T21:58:32Z status=decision-pending owner=burndown by=cr note=product call: require the sha reachable from main (compare API) vs allow maintenance branches such as release/1.x
- 2026-11-20T22:39:01Z status=routed owner=42-6-tarball-smoke-and-1-0-0-publish by=merge_gate note=OWNER_RULING_2026-11-20(via_Planner):'I_agree_we_should_require_tagged_commits_to_be_on_main';release_ci-gate_refuses_a_v*_tag_whose_commit_is_not_reachable_from_main(compare_main...sha_identical/behind_or_equivalent)_before_the_environment_approval_is_requested;no_maintenance-branch_allowance;pin+one_red_proof_on_the_real_path(Rule59:_a_v*_tag_on_an_unmerged_branch_commit_with_a_green_push_run_is_refused);land_before_the_v1.0.0_tag(decision_82)
- 2026-11-21T12:41:19Z status=resolved-by:42-6-tarball-smoke-and-1-0-0-publish by=adjudication note=ci-gate_refuses_a_v*_tag_not_on_main(compare_main...sha);red_proof_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44858796584;v1.0.0_on_main_passed_ci-gate(https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44902952309)

### DW-697: an enabled store channel reports published when vsce/ovsx --skip-duplicate skipped an existing version (exit 0)
- source: spec-42-5-release-workflow.md | severity: low | fix-risk: med | footprint: in-story
- evidence: runChannel maps exit 0 to published; --skip-duplicate exits 0 for a version already on the store; the skip text is unverified
- 2026-11-20T21:58:32Z status=wontfix-accepted owner=42-5-release-workflow by=cr note=reopen_if=Story 42.7 enables a store channel without telling a skipped duplicate from an upload

### DW-698: the IPM channel refuses a version the registry lists before its tag-tree check, so a re-run after a landed push exits 1 instead of already published
- source: spec-42-5-release-workflow.md | severity: low | fix-risk: low | footprint: in-story
- evidence: publishIpm returns failed on listing.listed before the tagTreeArgv comparison; the matrix row says refuse when the registry lists the version
- 2026-11-20T21:58:32Z status=by-design owner=42-5-release-workflow by=cr note=spec-bound (I/O matrix Publish channels, IPM); Story 42.8 enables the channel and may amend the row

### DW-699: RAW_VERB in release-workflow-check.ts repeats and widens the verb pattern of ci-workflow-check.ts:261 (Rule 2 copy)
- source: spec-42-5-release-workflow.md | severity: low | fix-risk: low | footprint: in-story
- evidence: the spec freezes every ci.yml assertion, so the release check carries its own wider copy (flags between tool and verb)
- 2026-11-20T21:58:32Z status=wontfix-accepted owner=42-5-release-workflow by=cr note=reopen_if=a verb with flags before it (pnpm -r publish) lands in ci.yml and ci-workflow.test.ts stays green

### DW-700: compareUrl puts GITHUB_SHA into the compare path without percent-encoding, unlike the runs URL beside it (encodeURIComponent)
- source: spec-42-6-tarball-smoke-and-1-0-0-publish.md | severity: low | fix-risk: low | footprint: in-story
- evidence: scripts/lib/release-core.mjs compareUrl; QA 42.6 listed it as deferred. GITHUB_SHA is set by the runner (40 hex) and cannot be set by a step or a tag push; an odd value would still fail at the head_sha runs read.
- 2026-11-21T02:57:09Z status=wontfix-theoretical owner=42-6-tarball-smoke-and-1-0-0-publish by=cr note=real if the sha ever comes from a workflow_dispatch input or another caller-supplied value

### DW-701: release.mjs verify checks the npm channel only; once 42.7/42.8 enable vsix, Open VSX or IPM, its all-pass summary says nothing about them
- source: spec-42-6-tarball-smoke-and-1-0-0-publish.md | severity: low | fix-risk: med | footprint: in-epic
- evidence: scripts/release.mjs runVerify walks NPM_PUBLISH_ORDER only; RELEASE_CHANNELS gains marketplace channels in 42.7 and ipm in 42.8. v1.0.0 is npm-only (decision #77), so nothing is misreported today.
- 2026-11-21T02:57:09Z status=wontfix-accepted owner=42-6-tarball-smoke-and-1-0-0-publish by=cr note=reopen_if=42.7 or 42.8 enables a non-npm channel and release.mjs verify still reads npm alone

### DW-702: MCP Clients view with no folder open: Cursor's project scope (.cursor/mcp.json in cwd=home) is the same file as its user scope (~/.cursor/mcp.json), so a project-scope write lands in the user's global Cursor config
- source: spec-42-7-vs-code-extension-publish.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: extension.ts clients cwd falls back to os.homedir() (DW-663, decision #98); client-config adapters.ts:124-135 Cursor user=~/.cursor/mcp.json, project=.cursor/mcp.json; clients.ts:165 has no project-dir==home guard
- 2026-11-21T06:43:42Z status=decision-pending owner=burndown by=cr note=product call: refuse/flag project scope when the project dir is home, or document the alias
- 2026-11-21T06:50:16Z status=routed owner=42-9-install-docs-and-client-re-certification by=lead note=decision_100:refuse_project-scope_write_when_project_dir_resolves_to_home(clear_message:open_a_folder_or_use_user_scope);regression_test_on_Cursor_and_every_adapter_whose_project_and_user_paths_can_alias
- 2026-11-21T14:26:14Z status=resolved-by:42-9-install-docs-and-client-re-certification by=adjudication note=home_guard_refuses_every_project-scope_write,diff,skills_install|uninstall_when_project_dir_resolves_to_home(realpath,case-fold);QA_50_process_rows_on_real_files;mutations_red;CI_green_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44911467997

### DW-703: The first Open VSX publish with OVSX_PAT unset falls back to --trusted-publishing, which cannot work for a not-yet-existing extension, and fails after npm and the Marketplace already published
- source: spec-42-7-vs-code-extension-publish.md | severity: low | fix-risk: med | footprint: in-story
- evidence: runChannel (release.mjs) learns OVSX_PAT is empty only at the open-vsx channel; the rehearse job holds no secrets so it cannot pre-check; recovery is set OVSX_PAT then Re-run failed jobs (npm and Marketplace read already published)
- 2026-11-21T06:43:42Z status=wontfix-accepted owner=42-7-vs-code-extension-publish by=cr note=reopen_if=the first store release's open-vsx row fails for a missing token, or O2 is skipped

### DW-704: A store channel that is not ready in rehearse (Open VSX namespace missing before owner step O1, or a store outage) makes rehearse exit 1, so publish never runs and npm is blocked too
- source: spec-42-7-vs-code-extension-publish.md | severity: med | fix-risk: med | footprint: in-story
- evidence: spec I/O row 'Open VSX namespace absent': rehearse not ready, dry run exit 1; release.yml publish needs [ci-gate, prepare, rehearse]; no per-run store opt-out
- 2026-11-21T06:43:42Z status=by-design owner=42-7-vs-code-extension-publish by=cr note=spec-bound (matrix row); O1 must precede any post-merge tag incl. a 1.0.x fix; reopen via spec amendment
- 2026-11-21T13:37:01Z by=cr note=revised by decision #121 (commit 27e3be5, re-review patch): an absent Open VSX namespace (its real 404 JSON answer only) is now skipped, not a rehearsal failure; IPM not ready still blocks rehearse until the #122 amendment

### DW-705: The Marketplace channel reads ready before the publisher exists: the rehearse check only asks whether the version is already published, so a missing publisher (owner step O1 skipped) fails only at upload, after npm has published
- source: spec-42-7-vs-code-extension-publish.md (lead Phase A, dry run https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44878912402) | severity: low | fix-risk: med | footprint: in-story
- evidence: rehearse: vscode-marketplace: ready (would publish iris-mcp-launcher@1.0.0) while open-vsx reads not ready (namespace absent); the public Marketplace has no unauthenticated publisher lookup; recovery: create the publisher, then Re-run failed jobs (npm reads already published)
- 2026-11-21T07:54:04Z status=wontfix-accepted owner=42-7-vs-code-extension-publish by=lead note=reopen_if=the_first_store_release's_vscode-marketplace_row_fails_for_a_missing_publisher;O1_precedes_any_post-merge_tag(DW-704)

### DW-706: Claude Code plugin plus the installer's server route configures the five servers twice; no doc or check tells the user to remove the old entries
- source: spec-42-8-claude-code-plugin-and-registry-listings.md | severity: med | fix-risk: low | footprint: in-epic
- evidence: cmdSkills is the only caller of detectClaudeCodePlugin; install --client claude-code and doctor never consult it, and README:225 says only 'instead', so a user with existing iris-*-mcp entries who adds the plugin gets every tool twice with two credential sets
- 2026-11-21T11:24:10Z status=routed owner=42-9-install-docs-and-client-re-certification by=cr note=42.9 install docs: tell users to remove installer or hand-written entries when switching to the plugin; doctor may warn
- 2026-11-21T14:26:14Z status=resolved-by:42-9-install-docs-and-client-re-certification by=adjudication note=doctor_claude-code-plugin-duplicates(exit_1);CLAUDE_CONFIG_DIR-aware_user_scope(review_M1,live_cc_2.1.330);install_docs_remove-old-entries_lead;mutations_red;CI_green_https://github.com/jbrandtmse/iris-execute-mcp-v2/actions/runs/44911467997

### DW-707: Marketplace on main pins ref v1.0.0, whose pack has no plugin.json: an install before v1.1.0 fails (no tag) or silently yields a skills-only plugin
- source: spec-42-8-claude-code-plugin-and-registry-listings.md | severity: low | fix-risk: low | footprint: in-story
- evidence: Probe 2026-11-21, Claude Code 2.1.330, scratch CLAUDE_CONFIG_DIR: the 55ae0eb pack via a directory marketplace installs OK, Version unknown, no servers, no userConfig prompt; enabledPlugins written
- 2026-11-21T11:24:24Z status=by-design owner=42-8-claude-code-plugin-and-registry-listings by=cr note=decision #102 consequence; README says from 1.1.0; lead keeps the merge-to-version-commit window short

### DW-708: Release-core copies listing constants (SERVER_JSON_DIRS, MARKETPLACE_RELATIVE, PLUGIN_ENTRY_NAME, PLUGIN_MANIFEST_RELATIVE) from listings.mjs and skills-pack.mjs
- source: spec-42-8-claude-code-plugin-and-registry-listings.md | severity: low | fix-risk: low | footprint: in-story
- evidence: release-core stays pure and release.mjs imports only it (42.5 constraint); story-42-8 tests pin each pair equal, so no silent drift
- 2026-11-21T11:24:24Z status=wontfix-accepted owner=42-8-claude-code-plugin-and-registry-listings by=cr note=reopen_if=an equality pin between release-core and listings/skills-pack constants is removed or goes red

### DW-709: Plugin sources restate the six connection variables by hand (.mcp.json env x5, plugin.json userConfig) beside CONNECTION_VARIABLES
- source: spec-42-8-claude-code-plugin-and-registry-listings.md | severity: low | fix-risk: low | footprint: in-story
- evidence: Spec copies .mcp.json byte for byte from skills-pack-src; story-42-8-plugin.test.ts pins names and defaults of all three equal; only descriptions differ (cosmetic)
- 2026-11-21T11:24:24Z status=wontfix-accepted owner=42-8-claude-code-plugin-and-registry-listings by=cr note=reopen_if=a connection variable is added, renamed or its default changes

### DW-710: DW-694 offline scripted run does not exercise the in-container tar, the registry mount or the -C path; only CI ipm job does
- source: spec-42-8-claude-code-plugin-and-registry-listings.md | severity: low | fix-risk: low | footprint: in-story
- evidence: Fake docker cp serves a host-built archive; mount name and REGISTRY_ROOT_MOUNT are tied only by convention (same shape as the stage/install legs); a mismatch fails loudly in CI
- 2026-11-21T11:24:24Z status=wontfix-accepted owner=42-8-claude-code-plugin-and-registry-listings by=cr note=reopen_if=lead A1 is not recorded green with the registry-shaped leg, or A1b is not red at that leg

### DW-711: The registry-shaped archive check does not observe pax headers, the stated reason the tar runs in the container
- source: spec-42-8-claude-code-plugin-and-registry-listings.md | severity: low | fix-risk: low | footprint: in-story
- evidence: readTgz folds x/g headers silently; but the served artifact is tarred by zpm-registry, not by us, and load of the archive on both editions is the behavioral oracle
- 2026-11-21T11:24:24Z status=wontfix-theoretical owner=42-8-claude-code-plugin-and-registry-listings by=cr note=real if the CI image's IPM predates 0.10.11 and load stops being the oracle

### DW-712: A thrown error in the registry dry step would fail a rehearsal, contrary to decision #108's never-blocks
- source: spec-42-8-claude-code-plugin-and-registry-listings.md | severity: low | fix-risk: low | footprint: in-story
- evidence: runChannel catch maps any throw to failed; but runCaptured never rejects and lookup/fetch paths catch, so only mkdtemp/write failures (disk) reach it
- 2026-11-21T11:24:24Z status=wontfix-theoretical owner=42-8-claude-code-plugin-and-registry-listings by=cr note=real if a registry dry-step dependency can reject or throw on a normal path

### DW-713: npm visibility poll has a 5-minute deadline per pending server, so the total wait could reach 25 minutes
- source: spec-42-8-claude-code-plugin-and-registry-listings.md | severity: low | fix-risk: low | footprint: in-story
- evidence: The first package that times out returns failed at once; the five packages were published together earlier in the same run, so sequential near-deadline visibility is not a realistic path
- 2026-11-21T11:24:24Z status=wontfix-theoretical owner=42-8-claude-code-plugin-and-registry-listings by=cr note=real if a registry run is seen polling npm for more than 5 minutes in total

### DW-714: README Releasing and the #121 commit say a missing Open VSX namespace lets an npm-only release go out, but IPM (excluded from #121, enabled without condition) still fails the rehearsal before O-IPM1, so the release is still blocked until IPM is set up or #122 lands
- source: spec-42-8-claude-code-plugin-and-registry-listings.md | severity: low | fix-risk: low | footprint: in-story
- evidence: README.md Releasing #121 paragraph ('an npm-only release can go out'); scripts/release.mjs IPM dry step unchanged; release.yml publish needs rehearse
- 2026-11-21T13:37:01Z status=wontfix-accepted owner=42-8-claude-code-plugin-and-registry-listings by=cr note=reopen_if=after the #122 amendment lands, IPM can still fail a rehearsal for a missing owner setup while README still says an npm-only release can go out; README is 42.9's file now and #124(6) has the #122 pass edit Releasing
- 2026-11-21T17:38:52Z status=resolved-by:42-8-claude-code-plugin-and-registry-listings by=adjudication note=#122 makes IPM a manual step that never fails a release; dry run 44929493723 rehearse exit 0 with open-vsx skipped (not set up) and ipm ready (manual step), so the README npm-only claim is now true

### DW-715: README says to run the release again for the same tag after an owner step, but not how: a green run that skipped a channel offers only GitHub's Re-run all jobs, which repeats ci-gate, prepare (a fresh vsix build) and the release approval
- source: spec-42-8-claude-code-plugin-and-registry-listings.md | severity: low | fix-risk: low | footprint: in-story
- evidence: README.md Releasing #121 paragraph; release.yml jobs ci-gate/prepare/rehearse/publish; release-not-set-up.test.ts rerun row reuses one artifacts directory
- 2026-11-21T13:37:01Z status=wontfix-accepted owner=42-8-claude-code-plugin-and-registry-listings by=cr note=reopen_if=the owner's rerun after O1 cannot be found or started, or Open VSX then serves a vsix whose contents differ from the Marketplace's at the same version; the #122 README pass may add the Re-run all jobs wording

### DW-716: Every @iris-mcp/* package carries a public, non-deprecated 0.0.0-stage version (npm staged-publishing placeholder, 2026-11-21T12:33Z) that the 42.6 spec says must not exist
- source: spec-42-9-install-docs-and-client-re-certification.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: npm view @iris-mcp/dev time: 0.0.0-stage 2026-11-21T12:33:19Z, description 'Temporary package placeholder for staged publishing', not deprecated; dist-tag latest is 1.0.0; spec-42-6:70 says no 0.0.0-stage placeholder
- 2026-11-21T13:55:48Z status=decision-pending owner=burndown by=cr note=human=owner decides npm deprecate of 0.0.0-stage (registry write) or a CHANGELOG note
- 2026-11-22T07:02:05Z status=dropped by=merge_gate note=action_item:epic-42-retro-item-9-owner-deprecate-the-public-0-0-0-stage-p (epic-42 close, decision #130; no next epic is planned, so the item waits in sprint-status action_items)

### DW-717: CLAUDE.md and project rule #18 do not name the root module.xml, ipm/src/** and preload/** as generated do-not-edit output written by the release version step
- source: spec-42-8-amendment-122-ipm-from-main.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: rule #18 lists bootstrap-classes.ts and *.generated.* only; gen-bootstrap.mjs --ipm writes module.xml, ipm/src/cls/**, preload/ipm/src/cls/ExecuteMCPv2/InstallGuard.cls at the version step (b8eaebf)
- 2026-11-21T16:43:12Z status=decision-pending owner=burndown by=cr note=retro: add the stamped IPM tree to rule #18 and CLAUDE.md (lead may not edit rules mid-epic)
- 2026-11-22T07:02:05Z status=dropped by=merge_gate note=action_item:epic-42-retro-item-10-lead-name-the-stamped-ipm-tree-the-root (epic-42 close, decision #130; no next epic is planned, so the item waits in sprint-status action_items)

### DW-718: ci-ipm-archive.test.ts pins class counts derived from the generated embed as literals, which move whenever a bootstrapped class is added
- source: spec-42-8-amendment-122-ipm-from-main.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: packages/iris-mcp-all/src/__tests__/ci-ipm-archive.test.ts lines 181,244,306,898,1090,1133,1186,1199,1359-1361 (20dcc72)
- 2026-11-21T16:43:12Z status=wontfix-accepted owner=42-8-claude-code-plugin-and-registry-listings by=cr note=reopen_if=a version-step commit goes red on a class-count literal

### DW-719: The VS Code extension is on neither store: the Marketplace channel is off (enabledBy names DW-719) and Open VSX skips as not set up, until the owner registers the publisher iris-mcp, which needs a verified domain
- source: spec-42-7-vs-code-extension-publish.md | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: scripts/lib/release-core.mjs RELEASE_CHANNELS vscode-marketplace enabled:false enabledBy 'owner: publisher needs a verified domain (DW-719)'; owner steps O1 (Marketplace publisher iris-mcp, Open VSX namespace), O2 (Marketplace trusted-publishing policy, OVSX_PAT), O4 (Open VSX trusted publisher) not done; v1.1.0 ships the vsix on the GitHub Release by hand
- 2026-11-21T20:50:02Z status=decision-pending owner=burndown by=planner note=human=owner: verified domain, then O1/O2 for both stores, then flip enabled:true, docs back to store install, the first store publish; seam documented in 42.7
- 2026-11-22T07:02:05Z status=decision-pending owner=burndown by=merge_gate note=kept decision-pending at the epic-42 close on the Planner's instruction: an owner decision relayed by the Planner (decision #130)
- 2026-11-22T16:58:29Z status=decision-pending owner=burndown by=x0 note=Epic 44 X.0 gate: an owner decision; epics.md Epic 44 lists it Out of scope and the Planner relays that it stays decision-pending (wave-8 decision #131); asked again at the next decision sheet
- 2026-11-23T21:25:52Z status=decision-pending owner=burndown by=merge_gate note=owner answer 2026-11-23 (decision #153): stays an owner item; the vsix is attached to the GitHub Release by hand with a sha256 check (Planner)
- 2026-11-26T20:48:22Z status=decision-pending owner=burndown by=merge_gate note=Epic 45 decision sheet (2026-11-26): restated only; the owner's earlier ruling stands (Planner 2026-11-26: nothing new to ask)

### DW-720: The release does not attach the vsix to the tag's GitHub Release: the maintainer does it by hand (gh release create, notes from the CHANGELOG section, sha256 checked against manifest.json)
- source: spec-42-7-vs-code-extension-publish.md | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: release.yml has no github-release channel or job and no contents: write; Planner fallback for v1.1.0 (2026-11-21); sizing: new channel or job, workflow declaration, 5->6 channel pins, README table
- 2026-11-21T20:50:02Z status=decision-pending owner=burndown by=planner note=build as its own story: a separate github-release job after publish with contents: write and no id-token; already-published = success on re-run; red proof and dry run
- 2026-11-22T07:02:05Z status=decision-pending owner=burndown by=merge_gate note=kept decision-pending at the epic-42 close on the Planner's instruction: an owner decision relayed by the Planner (decision #130)
- 2026-11-22T16:58:29Z status=decision-pending owner=burndown by=x0 note=Epic 44 X.0 gate: an owner decision; epics.md Epic 44 lists it Out of scope and the Planner relays that it stays decision-pending (wave-8 decision #131); asked again at the next decision sheet
- 2026-11-23T21:25:52Z status=decision-pending owner=burndown by=merge_gate note=owner answer 2026-11-23 (decision #153): stays an owner item; the vsix is attached to the GitHub Release by hand with a sha256 check (Planner)
- 2026-11-26T20:48:22Z status=decision-pending owner=burndown by=merge_gate note=Epic 45 decision sheet (2026-11-26): restated only; the owner's earlier ruling stands (Planner 2026-11-26: nothing new to ask)

### DW-721: VS Code calls the files the vscode adapter writes (.vscode/mcp.json and the profile mcp.json) deprecated Local-harness files, removed in February 2027; new Copilot configurations belong in ~/.copilot/mcp-config.json (or COPILOT_HOME) and a workspace-root .mcp.json, both keyed mcpServers
- source: spec-42-9-install-docs-and-client-re-certification.md (deferred frontmatter; decision #118) | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: code.visualstudio.com/docs/agents/reference/mcp-configuration, fetched 2026-11-21: use the native destinations, not .vscode/mcp.json or profile mcp.json (deprecated Local harness); the old files are still forwarded today except configurations using input or command variables. Decision #118: no change in 1.1.0, schedule a story before February 2027; never filed in the ledger until now (found at epic-end prep)
- 2026-11-22T03:04:46Z status=decision-pending owner=burndown by=lead note=decision sheet: charter a migration story (the vscode adapter, the extension's and the CLI's write targets, certification) due before February 2027
- 2026-11-22T07:02:05Z status=dropped by=merge_gate note=action_item:epic-42-retro-item-11-charter-a-story-due-before-february-2027 (epic-42 close, decision #130; no next epic is planned, so the item waits in sprint-status action_items)

### DW-722: List the iris-mcp Claude Code plugin in Anthropic's Claude plugin directory: an owner submission at claude.ai/directory/manage (portal validation, then human review; needs a README and a license)
- source: planner (owner item, 2026-11-22, after v1.1.0) | severity: low | fix-risk: low | footprint: out-of-footprint
- evidence: claude plugin validate (Claude Code 2.1.330), 2026-11-22: packages/client-config/skills-pack and the marketplace root both pass. Plugin-directory findings: ICON_MISSING (the icon is fixed at the first portal save or submit, so it must exist before then; an authored asset, the owner's); network.hosts undeclared for the 5 MCP servers and 18 skills (advisory); no LICENSE file in the plugin root (plugin.json says MIT; the git-subdir install copies only skills-pack) and the README does not state the license. The marketplace pins ref v1.1.0, so pack changes reach the directory only with a new tag
- 2026-11-22T06:41:00Z status=decision-pending owner=burndown by=planner note=human=owner submits at claude.ai/directory/manage; before that, a pack story adds the icon (owner-supplied square PNG, 512-2048 px), a LICENSE in skills-pack and its README, and network.hosts, released in a patch tag; nothing is submitted by an agent
- 2026-11-22T07:02:05Z status=decision-pending owner=burndown by=merge_gate note=kept decision-pending at the epic-42 close on the Planner's instruction: an owner decision relayed by the Planner (decision #130)
- 2026-11-22T16:58:29Z status=decision-pending owner=burndown by=x0 note=Epic 44 X.0 gate: an owner decision; epics.md Epic 44 lists it Out of scope and the Planner relays that it stays decision-pending (wave-8 decision #131); asked again at the next decision sheet
- 2026-11-23T21:25:52Z status=decision-pending owner=burndown by=merge_gate note=owner answer 2026-11-23 (decision #153): stays an owner item; the vsix is attached to the GitHub Release by hand with a sha256 check (Planner)
- 2026-11-26T20:48:22Z status=decision-pending owner=burndown by=merge_gate note=Epic 45 decision sheet (2026-11-26): restated only; the owner's earlier ruling stands (Planner 2026-11-26: nothing new to ask)

### DW-723: iris_docdb_property action=index on a property that already exists always fails with ERROR #5805 (DocDB indexes every property it creates; the tool re-creates it)
- source: spec-44-1-docdb-create-registers-the-database.md | severity: med | fix-risk: med | footprint: in-epic
- evidence: irislib/%DocDB/Database.cls:384-388 and irislib/%Api/DocDB/v1.cls:355-374; live 2026.2 throwaway: create prop then index the same prop -> HTTP 400 #5805; docdb.ts:688-693
- 2026-11-22T19:00:13Z status=routed owner=burndown by=harvest note=out of 44.1: the fix changes iris_docdb_property request bytes that AC 44.1.7 pins
- 2026-11-23T16:54:11Z status=routed owner=44-7-epic-44-burn-down by=lead note=chartered at the Epic 44 burn-down gate (decision #150); terminal disposition required (Rule #37)
- 2026-11-23T20:41:53Z status=resolved-by:44-7-epic-44-burn-down owner=44-7-epic-44-burn-down by=lead note=Story 44.7 disposition table: resolved (live probe + fix; mutation lines in spec-44-7 Verification; CR 0369423f)

### DW-724: A property created by iris_docdb_property never matches an iris_docdb_find filter (the tool sends no path, so the property is never populated)
- source: spec-44-1-docdb-create-registers-the-database.md | severity: med | fix-risk: med | footprint: in-epic
- evidence: live 2026.2 throwaway: property category created without path, doc inserted, find [category,test,=] -> []; with ?path=category it matches; docs inserted before the property are not backfilled; docdb.ts:683-687
- 2026-11-22T19:00:13Z status=routed owner=burndown by=harvest note=out of 44.1 (pinned request bytes); probe whether path should default to the property name
- 2026-11-23T16:54:11Z status=routed owner=44-7-epic-44-burn-down by=lead note=chartered at the Epic 44 burn-down gate (decision #150); terminal disposition required (Rule #37)
- 2026-11-23T20:41:53Z status=resolved-by:44-7-epic-44-burn-down owner=44-7-epic-44-burn-down by=lead note=Story 44.7 disposition table: resolved (live probe + fix; mutation lines in spec-44-7 Verification; CR 0369423f)

### DW-725: The iris_docdb_manage description claims create takes optional property definitions; the input schema has no such field
- source: spec-44-1-docdb-create-registers-the-database.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: docdb.ts:266 vs inputSchema docdb.ts:271-284 (action, database, namespace only)
- 2026-11-22T19:00:13Z status=routed owner=burndown by=harvest note=AC 44.1.5 appends text only (Frozen goldens), so the false clause needs a recorded AD-15 correction
- 2026-11-23T16:54:11Z status=routed owner=44-7-epic-44-burn-down by=lead note=chartered at the Epic 44 burn-down gate (decision #150); terminal disposition required (Rule #37)
- 2026-11-23T20:41:53Z status=resolved-by:44-7-epic-44-burn-down owner=44-7-epic-44-burn-down by=lead note=Story 44.7 disposition table: resolved (live probe + fix; mutation lines in spec-44-7 Verification; CR 0369423f)

### DW-726: No CI run drives the IRIS-side DocDB record route or its %UnitTest classes, so a contract drift between docdb.ts and DocDbRecord ships green
- source: spec-44-1-docdb-create-registers-the-database.md | severity: med | fix-risk: med | footprint: in-epic
- evidence: DocDbRegisterTest/DocDbRegisterNamespaceTest are seeded but never executed by any buildLiveSuites suite, and the data lifecycle skips in CI (DOCDB_SKIPS); renaming 'registered' in DocDbRecord leaves the default suite and CI green
- 2026-11-22T19:38:23Z status=routed owner=44-5-integration-suites-cannot-pass-without-testing by=cr note=44.5 owns the DocDB CI seam (AC 44.5.4); run the IRIS-side DocDB classes in the seeded throwaway leg
- 2026-11-23T16:50:10Z status=resolved-by:44-5-integration-suites-cannot-pass-without-testing owner=44-5-integration-suites-cannot-pass-without-testing by=lead note=CI throwaway job enables %Service_DocDB after prepublish-all and runs the DocDB lifecycle (integration-data 12/12, 0 skipped, CI run 45208039769) and the dev suite runs DocDbRegisterTest (5) and DocDbRegisterNamespaceTest (3) with totals pinned (custom-rest.integration.test.ts)

### DW-727: DocDbRegisterNamespaceTest copies the ServiceEnabled and RecordExists helpers of DocDbRegisterTest
- source: spec-44-1-docdb-create-registers-the-database.md | severity: low | fix-risk: low | footprint: in-story
- evidence: src/ExecuteMCPv2/Tests/DocDbRegisterNamespaceTest.cls ServiceEnabled/RecordExists vs DocDbRegisterTest.cls:48-78 (ServiceEnabled verbatim, RecordExists with a namespace argument); weak reason: self-contained test classes, as with ResolvePort
- 2026-11-22T19:38:23Z status=wontfix-accepted owner=44-1-docdb-create-registers-the-database by=cr note=reopen_if=a third ExecuteMCPv2.Tests class copies ServiceEnabled or RecordExists

### DW-728: An 822 caused by a disabled Security.DocDBs record or a record Resource passes through unexplained, and create over a stale disabled record reports registered:true
- source: spec-44-1-docdb-create-registers-the-database.md | severity: low | fix-risk: med | footprint: in-story
- evidence: CheckAccess^%SYS.DOCDB answers 792 (disabled) or 791 (Resource) then 822; DocDbRecord reports registered:true, and the spec's matrix row Record present requires pass-through
- 2026-11-22T19:38:23Z status=by-design owner=44-1-docdb-create-registers-the-database by=cr note=spec: Record present passes the error through; the Safety note leaves a disabled or Resource record untouched

### DW-729: POST /security/docdb answers success (exists:false, registered:true) for an orphan record whose DocDB database does not exist
- source: spec-44-1-docdb-create-registers-the-database.md | severity: low | fix-risk: med | footprint: in-story
- evidence: DocDbRecord checks tDbExists only when no record exists (Security.cls DocDbRecord); IRIS writes orphan records (probe P11); the tool only registers after a DocDB create or 25051, so the database always exists
- 2026-11-22T19:38:23Z status=wontfix-theoretical owner=44-1-docdb-create-registers-the-database by=cr note=real if a consumer calls POST /security/docdb without a successful DocDB create first

### DW-730: create on an existing registered database returns the registration-failure text, not the already-defined error, when the register call itself fails
- source: spec-44-1-docdb-create-registers-the-database.md | severity: low | fix-risk: low | footprint: in-story
- evidence: docdb.ts create path: 25051 then a register 404 or network error returns registrationFailure(created:false); README/changeset say already-defined is unchanged when the record is present
- 2026-11-22T19:38:23Z status=by-design owner=44-1-docdb-create-registers-the-database by=cr note=spec matrix row Repair fails: 25051 plus a failed register returns the failure text with created:false

### DW-731: The launcher extension's mcpServerDefinitionProvider servers reach a Copilot-harness session without connection settings or credentials
- source: spec-44-2-vs-code-copilot-mcp-configuration-targets.md | severity: med | fix-risk: med | footprint: in-epic
- evidence: extension.ts:660-700 provides McpStdioServerDefinition(label,command,args,{}) and adds IRIS_* only in resolveMcpServerDefinition; VS Code 1.147.0 forwards the provided launch as is (workbench qls/PVn), the resolver runs only on a Local start; docs: do not rely on an interactive resolver during background forwarding (fetched 2026-11-22)
- 2026-11-22T21:49:01Z status=routed owner=44-6-launcher-provider-works-in-copilot-sessions by=harvest note=owner ruling, decision #134: Story 44.6 fixes it; its vsix ships with the end-of-epic release (manual attach)
- 2026-11-23T08:45:54Z status=resolved-by:44-6-launcher-provider-works-in-copilot-sessions by=adjudication note=provided_definition_carries_non-secret_IRIS_*+IRIS_CREDENTIAL_NAME_for_user-scope_servers;fresh-process_gate_authenticates_via_fake_keychain;owner_Copilot_sitting_AC_44.6.5_pending

### DW-732: Story 44.2's patch changeset removes four public exports of @iris-mcp/client-config (ensureInputs, presentInputIds, VscodeInput, VSCODE_PASSWORD_INPUT_ID)
- source: spec-44-2-vs-code-copilot-mcp-configuration-targets.md | severity: med | fix-risk: low | footprint: in-story
- evidence: packages/client-config/src/index.ts no longer exports them (Spec Change Log 3); an external importer breaks on a patch upgrade
- 2026-11-22T21:49:01Z status=open owner=44-2-vs-code-copilot-mcp-configuration-targets by=harvest note=lead: keep the patch bump (decision #133) and make it semver-true by keeping the four exports as @deprecated re-exports that still work; for the code review to patch
- 2026-11-22T22:21:18Z status=resolved-by:44-2-vs-code-copilot-mcp-configuration-targets by=cr note=src/deprecated.ts keeps the 4 names (+EnsureInputsResult) as working @deprecated exports; deprecated-exports.test.ts pins them (mutation M1 red)

### DW-733: The client-config ownership ledger is keyed (client, scope, name) with no file path, so a claude-code project record from one project counts as a sharing owner in another project's .mcp.json
- source: spec-44-2-vs-code-copilot-mcp-configuration-targets.md | severity: med | fix-risk: med | footprint: in-story
- evidence: state.ts:123-135 sameSlot/isManagerCreated ignore the path; shared-files.ts ownerClients reads them for the Story 44.2 shared-file rule; effect: vscode adopts-or-conflicts where a fresh write was right
- 2026-11-22T21:49:01Z status=open owner=44-2-vs-code-copilot-mcp-configuration-targets by=harvest note=keying is pre-existing; the new shared-file rule is what reads it across projects; code review to patch within the state format if fix-risk allows, else re-own with the residual
- 2026-11-22T22:21:18Z status=escalated owner=burndown by=cr note=fix-risk high: needs a file path on ledger records (spec 3.4 state shape) + per-file record/drop/stash; probe: claude-code mode change refused in a project VS Code never touched
- 2026-11-22T22:21:18Z occurrence=44-2-vs-code-copilot-mcp-configuration-targets
- 2026-11-22T22:25:45Z status=open owner=44-2-vs-code-copilot-mcp-configuration-targets by=lead note=decision_135:reproduced_on_built_CLI(claude-code_mode_change_in_project_B_refused_by_vscode_record_from_A);AD-15_regression=HIGH;rework_1_adds_optional_path_on_records
- 2026-11-22T23:20:45Z status=resolved-by:44-2-vs-code-copilot-mcp-configuration-targets by=cr note=built CLI env-i scratch HOME: vscode A then claude-code B apply+mode change exit 0, bytes == control; swapped; one-project adopt/refuse; pathless state ok

### DW-734: The strict Copilot user file accepts a leading BOM (readers.ts strips U+FEFF before the strict parse)
- source: spec-44-2-vs-code-copilot-mcp-configuration-targets.md | severity: low | fix-risk: low | footprint: in-story
- evidence: QA probe: a BOM-prefixed ~/.copilot/mcp-config.json applies with exit 0 and keeps the BOM; whether the Agent Host's JSON.parse read strips a BOM is unverified
- 2026-11-22T22:21:30Z status=wontfix-accepted owner=44-2-vs-code-copilot-mcp-configuration-targets by=cr note=manager never adds a BOM; reopen_if=D-6 or a bundle check shows a BOM-prefixed mcp-config.json is not loaded

### DW-735: A remove by one client of a shared .mcp.json entry leaves the other client's ledger record behind
- source: spec-44-2-vs-code-copilot-mcp-configuration-targets.md | severity: low | fix-risk: high | footprint: in-story
- evidence: QA probe: after claude-code remove, the vscode record stays; a later different claude-code entry makes a vscode re-apply conflict; dropping peer records is unsafe while records carry no path (DW-733)
- 2026-11-22T22:21:30Z status=wontfix-accepted owner=44-2-vs-code-copilot-mcp-configuration-targets by=cr note=reopen_if=DW-733 lands path-keyed records (then drop the peers' records for that file on remove)
- 2026-11-22T23:20:45Z status=resolved-by:44-2-vs-code-copilot-mcp-configuration-targets by=cr note=dropRemovedShared: built-CLI remove dropped vscode A record, kept vscode B record and vscode stash; pinned + mutation-verified

### DW-736: doctor labels a shared .mcp.json finding with the first client in registry order (claude-code) even for a VS Code-only user
- source: spec-44-2-vs-code-copilot-mcp-configuration-targets.md | severity: low | fix-risk: med | footprint: in-story
- evidence: QA probe: a vscode-only apply, then doctor lists [claude-code/project] reference findings; the spec requires the file checked once
- 2026-11-22T22:21:30Z status=wontfix-accepted owner=44-2-vs-code-copilot-mcp-configuration-targets by=cr note=reopen_if=a user reports a doctor finding labelled with a client they never configured

### DW-737: The capture scripts the pre-44-2 oracle fixtures cite (capture-oracle.mjs, capture-oracle-unrecorded.mjs) are not in the repository
- source: spec-44-2-vs-code-copilot-mcp-configuration-targets.md | severity: low | fix-risk: med | footprint: in-story
- evidence: adapters-44-2-backcompat.test.ts and both oracle fixtures name node capture-oracle.mjs; git ls-files has no such script, so the oracle cannot be re-captured from 9f7797c5
- 2026-11-22T22:21:30Z status=wontfix-accepted owner=44-2-vs-code-copilot-mcp-configuration-targets by=cr note=reopen_if=the pre-44-2 oracle fixtures need refreshing or a review disputes a captured value

### DW-738: doctor's orphaned-stashes check resolves each stash's file from the current directory, not from the stash's recorded path
- source: spec-44-2-vs-code-copilot-mcp-configuration-targets.md | severity: low | fix-risk: low | footprint: in-story
- evidence: cli/clients.ts:1731-1745 check 4 calls resolveScopePath(adapter, stash.scope, ctx) per stash; pre-existing cross-project reading, now fixable since records carry path
- 2026-11-22T23:07:19Z status=wontfix-accepted owner=44-2-vs-code-copilot-mcp-configuration-targets by=harvest note=reopen_if=a doctor run reports a stash as orphaned (or healthy) for a file in a different project than the recorded path; needs a call on stashes of deleted files

### DW-739: Per-file ledger matching changes each client's own cross-project behavior (stash enabled only where disabled; repaired non-canonical name not owned in another project) without a recorded Lead decision or AD-30 spine text
- source: spec-44-2-vs-code-copilot-mcp-configuration-targets.md | severity: med | fix-risk: high | footprint: in-story
- evidence: built CLI: claude-code disable in A, enable in A moved to A2 exits 1 'no disabled entry is stashed' (pre-story enabled); repair-recorded iris-dev-mcp2 in A, remove in B exits 1 (auditor probe). Slot-wide own matching would reopen DW-733 in reverse (claude-code remove in B drops its A record, vscode then overwrites A)
- 2026-11-22T23:20:45Z status=decision-pending owner=burndown by=cr note=human=Lead: ratify per-file own-record semantics as AD-15 sanctioned change and write the AD-30 per-file refinement into the spine (Rule 20); CHANGELOG now states it
- 2026-11-22T23:23:28Z status=by-design owner=44-2-vs-code-copilot-mcp-configuration-targets by=lead note=decision_136:ratified_as_sanctioned_AD-15_change;old_slot-wide_matching_leaked_across_projects;AD-30_spine_text_written;CHANGELOG_states_the_move_cost

### DW-740: Ledger record paths are compared as resolved strings, not real paths, so one .mcp.json reached through a Windows junction or subst drive is two files and the shared-file conflict guard can fail open
- source: spec-44-2-vs-code-copilot-mcp-configuration-targets.md | severity: low | fix-risk: med | footprint: in-story
- evidence: resolveTarget records target.path from process.cwd(); the home guard uses realOrResolved but the ledger compare uses pathKey; posix getcwd is physical, Windows cwd is not
- 2026-11-22T23:20:45Z status=wontfix-accepted owner=44-2-vs-code-copilot-mcp-configuration-targets by=cr note=reopen_if=a ledger shows two records of one client and name whose paths realpath to the same file (Windows junction/subst cwd)

### DW-741: AD-30 spine per-file sentence states the adopt rule as 'the other client recorded without a path'; the patched rule records the pre-sharing writer (Claude Code) whenever it owns the adopted entry with no record for that file, and an enable-adopt records the enabler
- source: spec-44-2-vs-code-copilot-mcp-configuration-targets.md | severity: med | fix-risk: low | footprint: in-story
- evidence: re-review 2 HIGH patch: recordAdoptedOwners keys on recordingClients/ownerClients, not on a pathless record (a converted record, or none, also triggers); vscode-as-other-client pathless records describe the old .vscode/mcp.json and are never recorded; the spine sentence is both narrower and wider than the code
- 2026-11-22T23:35:58Z status=open owner=44-2-vs-code-copilot-mcp-configuration-targets by=cr note=lead Rule 20 spine edit at the rework commit; proposed text in the spec's Review Findings (rework re-review 2)
- 2026-11-22T23:38:22Z status=resolved-by:44-2-vs-code-copilot-mcp-configuration-targets by=lead note=decision_137:AD-30_adoption_sentence_rewritten_to_the_reviewer_text;lint_spine_0

### DW-742: An enable in a shared .mcp.json establishes no per-file ownership: an adopting enable never records the implied owner (Claude Code), and a stash-add enable from a pathless stash records nobody, so the other client later overwrites the entry unrefused
- source: spec-44-2-vs-code-copilot-mcp-configuration-targets.md | severity: high | fix-risk: low | footprint: in-story
- evidence: built CLI: pre-44.2 pathless cc record + pathless vscode server-manager stash; vscode enable adopts (ledger: vscode:B only), vscode apply env-reference exits 0 changed:1 over cc's entry. Reverse: vscode stash-add enable from a pathless stash leaves no vscode record; cc apply rewrites it. Only apply's adopt calls recordAdoptedOwners
- 2026-11-22T23:54:03Z status=open owner=44-2-vs-code-copilot-mcp-configuration-targets by=cr note=rework_cap_reached: re-review 3 HIGH, not patched; Planner decides; proposed fix in spec Review Findings (rework re-review 3)
- 2026-11-23T04:51:36Z status=open owner=44-2-vs-code-copilot-mcp-configuration-targets by=cr note=rr4 HIGH: vscode disable+enable of cc entry (pathless/no cc record) makes vscode sole owner; overwrite; option B
- 2026-11-23T06:01:31Z status=resolved-by:44-2-vs-code-copilot-mcp-configuration-targets owner=44-2-vs-code-copilot-mcp-configuration-targets by=cr note=option B rr5: lead MATRIX-B 120/120 on rebuilt CLI; non-owner refused every verb+restore; pins B2-B9 + rr5 foreign/restore pins

### DW-743: sharedPeers counts the same client's other scope as a sharing peer, so from the home directory a cursor, codex, gemini, kimi-code or jetbrains-junie user-scope re-apply with a pre-44.2 (pathless) or missing state record is refused as a shared-file conflict
- source: spec-44-2-vs-code-copilot-mcp-configuration-targets.md | severity: high | fix-risk: low | footprint: in-story
- evidence: built CLI, cwd=HOME: user path == the client's own project path (~/.cursor/mcp.json); pathless own record never counts once peers exist (recordingClients), no implied owner (not pre-sharing), so a mode change exits 1 'shared with another client'; same run from another dir exits 0; pre-story had no shared rule; status shows sharedWith:[cursor]
- 2026-11-22T23:54:18Z status=open owner=44-2-vs-code-copilot-mcp-configuration-targets by=cr note=rework_cap_reached: re-review 3 HIGH, not patched; Planner decides; AC 44.2.8 back-compat, AD-15; fix: skip same-client peers in sharedPeers
- 2026-11-23T04:51:36Z status=resolved-by:44-2-vs-code-copilot-mcp-configuration-targets by=cr note=rr4: sharedPeers project-pair-only by construction; matrix-ext E3 81/81; roster pin red on linux+darwin collision

### DW-744: A VS Code-only user whose project folder moved (or whose state file was lost) is refused a mode change as 'shared with claude-code', and a same-mode re-apply records Claude Code as an owner of the file for good
- source: spec-44-2-vs-code-copilot-mcp-configuration-targets.md | severity: low | fix-risk: med | footprint: in-story
- evidence: built CLI: vscode apply in A, rename A; vscode mode change exits 1 naming claude-code; same-mode re-apply adopts and records claude-code:A-moved; later mode change still exits 1. An unrecorded entry cannot be told apart from a lost-state Claude Code entry
- 2026-11-22T23:54:18Z status=by-design owner=44-2-vs-code-copilot-mcp-configuration-targets by=cr note=AD-30 decision #137 (an adoption records the implied owner, 'or none'); refusal, never an overwrite; remove then apply clears it
- 2026-11-23T06:01:31Z status=by-design owner=44-2-vs-code-copilot-mcp-configuration-targets by=cr note=option B: moved-folder vscode re-apply is refused, records nothing; docs now say remove with claude-code then apply

### DW-745: A put-back vscode enable of a path-less pre-44.2 stash into a shared .mcp.json also records claude-code as implied owner, so a later differing vscode write is refused naming claude-code
- source: spec-44-2-vs-code-copilot-mcp-configuration-targets.md | severity: med | fix-risk: low | footprint: in-story
- evidence: rework-4 review, Verification Gap repro on the built CLI (lead matrix E6 setup, then enable + apply --mode env-reference exits 1); gating the implied record on adopting-only turns lead matrix E2 red
- 2026-11-23T04:39:01Z status=by-design owner=44-2-vs-code-copilot-mcp-configuration-targets by=lead note=decision_141: fails safe (refusal, never an overwrite); pre-44.2 path-less vscode stash only; workaround remove then apply; the implied-owner rule is what AD-30 #137 and matrix E2 require
- 2026-11-23T06:01:31Z status=by-design owner=44-2-vs-code-copilot-mcp-configuration-targets by=cr note=moot_under_option_B: adopt path and implied-owner record removed (no recordAdoptedOwners); B9 put-back owns, no cc record

### DW-746: client-config restore rolls back the whole shared .mcp.json from the calling client's backups, so it can revert the other client's entry; restore is not subject to the option-B one-owner rule
- source: spec-44-2-vs-code-copilot-mcp-configuration-targets.md | severity: med | fix-risk: med | footprint: in-story
- evidence: engine.ts restore only names the other reader; a restore of a backup taken before Claude Code wrote an entry removes that entry and leaves its ledger record (rework-5 review)
- 2026-11-23T05:40:42Z status=open owner=44-2-vs-code-copilot-mcp-configuration-targets by=harvest note=for the option-B re-review: patch (refuse a shared-file restore that would change the other client's owned entries, or restore owned entries only) if fix-risk allows, else route to burndown
- 2026-11-23T06:01:31Z status=resolved-by:44-2-vs-code-copilot-mcp-configuration-targets owner=44-2-vs-code-copilot-mcp-configuration-targets by=cr note=restore refused when backup changes an entry the other client owns; built-CLI pin + mutation line (rr5)

### DW-747: A vscode entry left in the old .vscode/mcp.json cannot be cleaned by the CLI while claude-code owns the same server in the shared .mcp.json: vscode remove/apply are refused, and doctor's vscode-local-harness-entries fix names that apply
- source: spec-44-2-vs-code-copilot-mcp-configuration-targets.md | severity: med | fix-risk: med | footprint: in-story
- evidence: rr5 review (blind-hunter + edge-case-hunter): remove/apply refusal returns before withLegacyRemoval; doctor check 7 fix = apply --client vscode; only way out is remove with claude-code first, which switches the server to vscode
- 2026-11-23T06:01:37Z status=routed owner=burndown by=cr note=needs a decision: may a refused vscode verb still sweep its own old-file entry, or doctor name the owner's remove; option B says refused verbs write nothing
- 2026-11-23T16:54:11Z status=routed owner=44-7-epic-44-burn-down by=lead note=chartered at the Epic 44 burn-down gate (decision #150); terminal disposition required (Rule #37)
- 2026-11-23T20:41:53Z status=resolved-by:44-7-epic-44-burn-down owner=44-7-epic-44-burn-down by=lead note=Story 44.7 disposition table: resolved (live probe + fix; mutation lines in spec-44-7 Verification; CR 0369423f)

### DW-748: An entry re-added from outside the tool (git pull, claude mcp add, hand edit) after claude-code removed it belongs to vscode when vscode still holds a stash of it for the file, so claude-code is refused it
- source: spec-44-2-vs-code-copilot-mcp-configuration-targets.md | severity: med | fix-risk: low | footprint: in-story
- evidence: rr5 verification-gap trace: vscode apply, vscode disable (stash), cc apply (drops vscode record), cc remove (stash kept), outside write; fileOwner's stash tier returns vscode
- 2026-11-23T06:01:37Z status=by-design owner=44-2-vs-code-copilot-mcp-configuration-targets by=cr note=AD-30 owner order is record, then stash, then claude-code; fails safe (refusal naming vscode); way out: remove with vscode

### DW-749: The 44.6 keychain entry is chosen by Server Manager server name only, so a workspace-scope intersystems.servers entry reusing a user-scope server's name would send that stored password to the workspace entry's host
- source: spec-44-6-launcher-provider-works-in-copilot-sessions.md | severity: med | fix-risk: med | footprint: in-story
- evidence: IRIS_CREDENTIAL_NAME carries the server name; the host comes from that server's spec; nothing ties the stored entry to a host (serverDefinitionProvider.ts providedEnvFor); the Server Manager import keys the keychain the same way; unverified
- 2026-11-23T08:12:06Z status=open owner=44-6-launcher-provider-works-in-copilot-sessions by=harvest note=for the code review: verify, then patch (e.g. do not provide IRIS_CREDENTIAL_NAME for a name defined at more than one scope, or bind the entry to its host) or route with the residual
- 2026-11-23T08:27:23Z severity=high by=lead note=QA_confirmed(dw749Characterization.test.ts):workspace-scope_override_of_webServer.host_sends_the_user's_stored_password_to_the_workspace_host_on_the_Copilot_path_without_a_prompt;reachable_from_an_untrusted_repo's_.vscode/settings.json;must_fix_in_44.6_review
- 2026-11-23T08:43:48Z status=resolved-by:44-6-launcher-provider-works-in-copilot-sessions by=cr note=provide names IRIS_CREDENTIAL_NAME only for a user-scope-only server (inspect, same scope); else env {}; pinned fresh-process+control, mutation red

### DW-750: The launcher fires no MCP definitions-changed event when intersystems.servers changes, so a Copilot-harness session keeps the old provided host/port/username until a window reload
- source: spec-44-6-launcher-provider-works-in-copilot-sessions.md | severity: low | fix-risk: med | footprint: in-story
- evidence: extension.ts:652 refreshes only the status bar; no onDidChangeMcpServerDefinitions emitter; command/args already behave this way; README says reload the window
- 2026-11-23T08:12:06Z status=wontfix-accepted owner=44-6-launcher-provider-works-in-copilot-sessions by=harvest note=reopen_if=a user report of a stale Copilot-session connection after editing intersystems.servers, or VS Code documents re-provide on change
- 2026-11-23T08:43:48Z occurrence=44-6-launcher-provider-works-in-copilot-sessions

### DW-751: McpServerBase.start() copies the registry-completed default password back into this.config with no test; nothing reads this.config.password after start
- source: spec-44-6-launcher-provider-works-in-copilot-sessions.md | severity: low | fix-risk: low | footprint: in-story
- evidence: server-base.ts:2793; deleting the block turns no test red
- 2026-11-23T08:12:06Z status=open owner=44-6-launcher-provider-works-in-copilot-sessions by=harvest note=for the code review: two-way door - delete the block if truly unread, or pin it with a start harness
- 2026-11-23T08:43:48Z status=resolved-by:44-6-launcher-provider-works-in-copilot-sessions by=cr note=block deleted (server-base.ts byte-identical to baseline); private config.password unread: bootstrap reads host/port/namespace

### DW-752: Under the Local harness the launcher resolver takes the host from the merged intersystems.servers view and the password from Server Manager's session for that name, so a workspace override of a user server's host may receive that password
- source: spec-44-6-launcher-provider-works-in-copilot-sessions.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: resolveEnvForLabel uses getServerSpec (merged user+workspace layers) then getSession for the server name; pre-existing since Story 31.x and shared by every Server Manager consumer; AC-11 pins the Local env unchanged; unverified: Server Manager 3.x auth provider keying not checked
- 2026-11-23T08:43:48Z status=decision-pending owner=burndown by=cr note=product call: extend the 44.6 user-scope guard (isUserScopedServer) to Local resolve? diverges from Server Manager/ObjectScript norms
- 2026-11-23T21:25:52Z status=routed owner=44-8-local-resolver-hands-a-password-only-to-user-scoped-servers by=merge_gate note=owner answer 2026-11-23 (decision #153): option (c), fix before the release in Story 44.8; probe first, may close with evidence
- 2026-11-23T23:37:38Z status=resolved-by:44-8-local-resolver-hands-a-password-only-to-user-scoped-servers owner=44-8-local-resolver-hands-a-password-only-to-user-scoped-servers by=lead note=probe confirmed the leak (SM 3.16.0 keys by name+username; VS Code merges layers; built-dist probe reproduced); the Local resolve guard (inspectServerScope, before any getServerSpec/getAccount/getSession) refuses workspace-defined/overridden servers with a named warning; mutation-proven on the Local path (launcher 8 red); user-only byte-identical

### DW-753: credentials-cli-real-keyring.test.ts is order-dependent: its two tests share a module-level fakeStore Map that no hook clears, so a shuffled run fails the list assertion
- source: cycle-log-epic-44.md (lead fresh check, Story 44.6) | severity: low | fix-risk: low | footprint: in-epic
- evidence: pnpm vitest --sequence.shuffle --sequence.seed=44 on packages/shared: 1 failed (expected names [prod-wiring-server], got 2); in order 2/2 pass; file unchanged since Story 31.2 (c6d39e4e)
- 2026-11-23T08:45:54Z status=open owner=44-5-integration-suites-cannot-pass-without-testing by=lead note=Rule 19 hermeticity; fix: fakeStore.clear() in a beforeEach; 44.5 hardens the suites
- 2026-11-23T16:50:10Z status=resolved-by:44-5-integration-suites-cannot-pass-without-testing owner=44-5-integration-suites-cannot-pass-without-testing by=lead note=beforeEach clears fakeStore; a third test asserts the store starts empty so dropping the hook fails the default-order run; passes default and shuffled seed 44 (shared 2651)

### DW-754: iris_doc_compile reports success for a compile in which a class failed while another class had its Storage written
- source: spec-44-4-bootstrap-compile-result-accuracy.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: compile.ts:135-170 reads result.content[].errors, which IRIS never sends (2026.1, 2026.2, IRIS for Health 2026.2, Atelier v1-v8); General.Compile replaces the status when it writes Storage (irislib/%Atelier/v1/Utils/General.cls:1318-1385), so HTTP 200 with no status error
- 2026-11-23T10:38:57Z status=routed owner=burndown by=harvest note=fix by reusing Story 44.4's verifyCompiled check (two Atelier reads) in the tool; the epic burn-down story
- 2026-11-23T16:54:11Z status=routed owner=44-7-epic-44-burn-down by=lead note=chartered at the Epic 44 burn-down gate (decision #150); terminal disposition required (Rule #37)
- 2026-11-23T20:41:53Z status=resolved-by:44-7-epic-44-burn-down owner=44-7-epic-44-burn-down by=lead note=Story 44.7 disposition table: resolved (live probe + fix; mutation lines in spec-44-7 Verification; CR 0369423f)

### DW-755: iris_doc_load and env-promote read a compile as successful from per-document errors only, so a Storage-written partial failure reads as success there (the DW-754 root cause)
- source: spec-44-4-bootstrap-compile-result-accuracy.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: load.ts:604-640 computes compilationResult.success from per-document errors, env-promote.ts:975 posts action/compile; the planning probe shows real documents never carry errors; unverified to the end of result handling
- 2026-11-23T12:18:39Z status=routed owner=burndown by=harvest note=fix with DW-754 by reusing verifyCompiled; probe first (Rule #16)
- 2026-11-23T16:54:11Z status=routed owner=44-7-epic-44-burn-down by=lead note=chartered at the Epic 44 burn-down gate (decision #150); terminal disposition required (Rule #37)
- 2026-11-23T20:41:53Z status=resolved-by:44-7-epic-44-burn-down owner=44-7-epic-44-burn-down by=lead note=Story 44.7 disposition table: resolved (live probe + fix; mutation lines in spec-44-7 Verification; CR 0369423f)

### DW-756: iris_doc_xml_export import with compile:true judges the compile only by per-file status text, so a Storage-written partial failure may read as success (unverified; the DW-754 root cause)
- source: spec-44-4-bootstrap-compile-result-accuracy.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: format.ts:262-310 posts action/xml/load?flags=..c and surfaces only result.content[].status; no class-level check. Whether IRIS leaves the failure out of that status when the load writes Storage is unprobed (Rule #16).
- 2026-11-23T12:49:18Z status=routed owner=burndown by=cr note=probe xml/load with a Storage-written partial failure first; if real, reuse verifyCompiled as DW-754/755 do
- 2026-11-23T16:54:11Z status=routed owner=44-7-epic-44-burn-down by=lead note=chartered at the Epic 44 burn-down gate (decision #150); terminal disposition required (Rule #37)
- 2026-11-23T20:41:53Z status=resolved-by:44-7-epic-44-burn-down owner=44-7-epic-44-burn-down by=lead note=CLOSED-WITH-EVIDENCE: probes G/H show xml/load per-file status carries ERROR #5475 naming the failing class whether or not Storage was written; a live-gate leg pins it (Story 44.7)

### DW-757: iris_database_manage delete removes only the CPF entry: the database stays mounted and its IRIS.DAT stays on disk, so a second admin integration run on one instance fails at create (ERROR #60)
- source: spec-44-5-integration-suites-cannot-pass-without-testing.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: seen while hardening admin.integration.test.ts database create (Story 44.5): a second run on the same instance fails at create with ERROR #60 the database must be dismounted; CI unaffected (fresh container per run)
- 2026-11-23T15:37:44Z status=routed owner=burndown by=harvest note=probe first (Rule #16): decide whether delete should dismount (and whether removing IRIS.DAT is in scope or by-design), then fix or close-by-decision
- 2026-11-23T16:54:11Z status=routed owner=44-7-epic-44-burn-down by=lead note=chartered at the Epic 44 burn-down gate (decision #150); terminal disposition required (Rule #37)
- 2026-11-23T20:41:53Z status=resolved-by:44-7-epic-44-burn-down owner=44-7-epic-44-burn-down by=lead note=Story 44.7 disposition table: resolved (live probe + fix; mutation lines in spec-44-7 Verification; CR 0369423f)

### DW-758: 13 pre-existing armed integration tests assert only content[0]?.text toBeDefined, so an isError result passes them (a shape check:live-guards cannot see: no if)
- source: spec-44-5-integration-suites-cannot-pass-without-testing.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Story 44.5 review (blind hunter AST walk): admin password-validate x2 and permission-check; interop production status, auto-start get/set, event logs x2, queue status, rules, transforms, trace. Untouched by 44.5 (outside its 48-site grammar); a tool reply always carries text, so toBeDefined cannot fail.
- 2026-11-23T16:28:21Z status=routed owner=burndown by=cr note=per test: assert isError falsy (or the documented error) and verify on a CI-image throwaway; weak-password may be an expected error
- 2026-11-23T16:50:10Z status=routed owner=burndown by=lead note=count correction: 12 tests, not 13 (the CR patched the ops task run in-story; spec-44-5 records 12)
- 2026-11-23T16:54:11Z status=routed owner=44-7-epic-44-burn-down by=lead note=chartered at the Epic 44 burn-down gate (decision #150); terminal disposition required (Rule #37)
- 2026-11-23T20:41:53Z status=resolved-by:44-7-epic-44-burn-down owner=44-7-epic-44-burn-down by=lead note=Story 44.7 disposition table: resolved (live probe + fix; mutation lines in spec-44-7 Verification; CR 0369423f)

### DW-759: A failed routine (.mac/.int/.inc) in a compile that also writes a class's Storage still reads as success in iris_doc_compile, iris_doc_load and iris_env_promote: the Story 44.4 check covers classes only
- source: spec-44-7-epic-44-burn-down.md | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: General.Compile overwrites tSC in its tUpdated loop (irislib/%Atelier/v1/Utils/General.cls:1318-1385); verifyCompiled refuses non-.cls names; the 44.4 oracle table records Atelier upd stays true for a failed routine; not probed with a routine
- 2026-11-23T17:13:26Z status=routed owner=44-7-epic-44-burn-down by=harvest note=taken into Story 44.7 at its spec gate (decision #151): probe for a routine oracle, resolve or close by decision with the limit documented
- 2026-11-23T20:41:53Z status=resolved-by:44-7-epic-44-burn-down owner=44-7-epic-44-burn-down by=lead note=Story 44.7 disposition table: resolved (live probe + fix; mutation lines in spec-44-7 Verification; CR 0369423f)

### DW-760: A compile failure of an .inc or .int document alone, in a compile that also writes a persistent class's Storage, still reads as success in iris_doc_compile, iris_doc_load and iris_env_promote: IRIS's docnames upd flag carries no compile verdict for them
- source: spec-44-7-epic-44-burn-down.md | severity: low | fix-risk: med | footprint: in-epic
- evidence: Story 44.7 probe: docnames/RTN upd is true for an .inc whether or not anything compiled it; the .int case likewise has no non-console oracle; .mac is resolved via upd (DW-759)
- 2026-11-23T19:03:36Z status=routed owner=44-7-epic-44-burn-down by=harvest note=remainder of DW-759
- 2026-11-23T19:03:49Z status=wontfix-accepted owner=44-7-epic-44-burn-down by=lead note=closed by decision #152: no oracle that reads no console text exists for .inc/.int (Rule #13); the limit is documented in packages/iris-dev-mcp/README.md and the CHANGELOG; reopen if IRIS exposes one

### DW-761: The shared Server Manager import (IRIS_SERVER_MANAGER=auto) takes a server's definition from the first settings file that names it (workspace before user) and the password from the keychain by server name, so a workspace file may direct a stored password to its own host (the DW-752 class)
- source: spec-44-8-local-resolver-hands-a-password-only-to-user-scoped-servers.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: packages/shared/src/server-manager-source.ts:288-310 (candidate files in precedence order, workspace first; first sighting decides); credential chain keyed by server name (credential-chain.ts); unprobed whether a host-only workspace entry claims the slot
- 2026-11-23T21:35:53Z status=routed owner=44-8-local-resolver-hands-a-password-only-to-user-scoped-servers by=harvest note=taken into Story 44.8 at its spec gate (decision #154): probe, then fix with the user-scope rule or close with evidence
- 2026-11-23T23:37:38Z status=resolved-by:44-8-local-resolver-hands-a-password-only-to-user-scoped-servers owner=44-8-local-resolver-hands-a-password-only-to-user-scoped-servers by=lead note=probe confirmed (a workspace entry claimed the slot and got the keychain password); workspace-scope entries (incl. relative IRIS_SM_SETTINGS_PATHS) never run the credential chain: auto skips with a warning, required fails naming it; inline password in the same file allowed; mutation-proven (shared 13 red)

### DW-762: A repository-controlled MCP server env that sets IRIS_SM_SETTINGS_PATHS to the repository's own settings file makes that file count as user scope, bypassing DW-761's workspace-scope guard
- source: spec-44-8-local-resolver-hands-a-password-only-to-user-scoped-servers.md | severity: med | fix-risk: low | footprint: out-of-footprint
- evidence: server-manager-source.ts discoverScopedSettingsFiles treats IRIS_SM_SETTINGS_PATHS files as the operator's own; unprobed whether a repo can set it
- 2026-11-23T22:31:21Z status=routed owner=44-8-local-resolver-hands-a-password-only-to-user-scoped-servers by=harvest note=lead triage at dev_complete (decision #155)
- 2026-11-23T22:31:21Z status=by-design owner=44-8-local-resolver-hands-a-password-only-to-user-scoped-servers by=lead note=decision #155: whoever sets a server's launch env (a committed .mcp.json env block, approved by the client) also chooses its command, which is arbitrary code execution, and can equally set IRIS_HOST with IRIS_CREDENTIAL_NAME; the launch config is inside the trust boundary the client's project-server approval guards, so this adds no new capability. The guard defends against settings files, which are data, not against launch config.

### DW-763: The Story 45.1 live gate's userExists treats any IrisApiError as user absent, so a teardown assertion could pass vacuously on a 401 or 500
- source: spec-45-1-sql-statements-honor-sql-privileges.md | severity: low | fix-risk: low | footprint: in-footprint
- evidence: sql-privileges-live-gate.test.ts:165 userExists catches every IrisApiError and returns false; the status the Security route gives for a missing user was not probed (throwaway-only gate)
- 2026-11-25T15:40:17Z status=routed owner=45-1-sql-statements-honor-sql-privileges by=harvest note=lead triage at dev_complete: owned by this story; QA/CR to narrow the catch to the not-found status, probed on the throwaway
- 2026-11-25T16:53:16Z status=resolved-by:45-1-sql-statements-honor-sql-privileges owner=45-1-sql-statements-honor-sql-privileges by=lead note=QA d6cac7c4: probe on throwaway showed a missing user returns HTTP 200 with envelope error 5001 (User <name> does not exist); isMissingUserError (live-principal-helpers.ts) accepts only that and rethrows everything else; mutation: old catch + 404 route = gate green (the vacuous pass), new catch + 404 route = beforeAll red, helper minus status check = unit test red.

### DW-764: The 45.1 default-suite privilege pin reads source text only; a bypass that keeps the literal 1 is caught only by the armed live gate in CI
- source: spec-45-1-sql-statements-honor-sql-privileges.md | severity: low | fix-risk: low | footprint: in-footprint
- evidence: sql-privilege-mode.test.ts never executes the handler; Sql.cls has no ObjectScript test host by Story 38.5 design
- 2026-11-25T15:40:17Z status=routed owner=45-1-sql-statements-honor-sql-privileges by=harvest note=lead triage at dev_complete
- 2026-11-25T15:40:17Z status=by-design owner=45-1-sql-statements-honor-sql-privileges by=lead note=the static pin plus the armed live gate (prepublish roster, CI throwaway job with allowedSkips []) is the Story 38.5 design for Sql.cls: no ObjectScript host can run Perform under a non-%All user in the default suite. The live gate is the executing proof and is mutation-verified red (12/15) with checkPriv 0.
- 2026-11-25T16:53:16Z status=by-design owner=45-1-sql-statements-honor-sql-privileges by=lead note=QA d6cac7c4 narrowed the residual: the default suite now also pins the no-role-widening class (Set $Roles before the statement turns a new test red); other in-handler bypasses remain covered only by the armed live gate, which is the Story 38.5 design.

### DW-765: The /config/database route reports resource as empty for every database, so iris_database_list never shows a database's resource
- source: cr spec-45-1-sql-statements-honor-sql-privileges.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Config.cls:209 reads tProps(Resource) from Config.Databases.Get, but Config.Databases has no Resource property (irissys/Config/Databases.cls); IRIS keeps it in SYS.Database.ResourceName. Live read 2026-11-25 (shared instance, iris_database_list): resource is empty for all 15 databases, IRISSYS included. The create/modify resource input (Config.cls:244) is unverified too.
- 2026-11-25T16:31:50Z status=routed owner=burndown by=cr note=IRIS-side fix (read SYS.Database ResourceName in %SYS, probe the create/modify path) plus embed regen; found while reviewing the 45.1 live gate
- 2026-11-26T11:02:30Z status=routed owner=45-6-epic-45-burn-down-iris-side by=lead note=chartered into Story 45.6 at the Epic 45 burn-down gate (decision #175)
- 2026-11-26T15:02:37Z status=resolved-by:45-6-epic-45-burn-down-iris-side owner=45-6-epic-45-burn-down-iris-side by=lead note=Story 45.6 (build 45f52674, QA 4e93d6ad, CR patches): proven live on throwaways with a mutation per entry (spec Verification); BOOTSTRAP_VERSION 1.2.0+10.109d0129528f -> 1.2.0+12.bd38d590c26e

### DW-766: The SQL tools' minimum account (%Development:U plus the namespace's database resource) is proven only where the namespace's globals, routines and the ExecuteMCPv2 classes share one database
- source: cr spec-45-1-sql-statements-honor-sql-privileges.md | severity: med | fix-risk: low | footprint: in-epic
- evidence: Unverified (maybe-false): the 45.1 probe and live gate granted only the globals database resource on HSCUSTOM. Where code runs from another database (a separate routines database, or the ExecuteMCPv2 package mapped from elsewhere), running it likely needs R on that database's resource too; Rule #34 second layout not probed.
- 2026-11-25T16:31:50Z status=routed owner=45-5-what-the-safety-settings-protect by=cr note=45.5 states the minimum account in README/SECURITY.md: probe a mapped/split-database layout on a throwaway before stating it
- 2026-11-25T16:53:16Z status=routed owner=45-5-what-the-safety-settings-protect by=lead note=accepted at 45.1 ledger adjudication; DW-766 bullet added under Story 45.5 in epics.md (Rule 17 1b)
- 2026-11-26T10:31:37Z status=resolved-by:45-5-what-the-safety-settings-protect owner=45-5-what-the-safety-settings-protect by=lead note=45.5 Probe A on a throwaway (split and mapped layouts): minimum account = %Development:U + SQL grants + R on the classes' routines database, R on the install namespace's globals database (the web app), R/RW on the data's database; one database collapses to 45.1's account; README section states it, pinned against the recorded probe table (QA oracle)

### DW-767: The startup bootstrap uses the IRIS_* config while the default client uses the registry profile, which an IRIS_PROFILES default entry can override, so the two may target different instances
- source: spec-45-2-auto-install-setting-off-under-read-only.md | severity: med | fix-risk: low | footprint: out-of-footprint
- evidence: Unverified (maybe-false): Story 45.2 plan read server-base.ts start() passing this.config to bootstrap while the default ToolContext client is built from the registry profile; not reproduced
- 2026-11-25T17:32:19Z status=routed owner=burndown by=harvest note=observed at the 45.2 plan, out of scope (AD-15 unused-feature pin); probe whether an IRIS_PROFILES default entry with a different host makes startup bootstrap one instance and tools call another
- 2026-11-25T17:57:23Z status=routed owner=burndown by=lead note=Planner 2026-11-25: probe first (Rule #16): an IRIS_PROFILES default entry pointing at a second throwaway different from IRIS_*; observe which instance startup bootstrap installs to and which the default tools call
- 2026-11-26T11:02:31Z status=routed owner=45-7-epic-45-burn-down-typescript-and-docs by=lead note=chartered into Story 45.7 at the Epic 45 burn-down gate (decision #175)
- 2026-11-26T20:09:45Z status=resolved-by:45-7-epic-45-burn-down-typescript-and-docs owner=45-7-epic-45-burn-down-typescript-and-docs by=lead note=Story 45.7 (build 300f7d6c, QA 1f125c0d, CR 25447736): proven live on throwaways with a mutation per entry (spec Design Notes disposition table and Verification); BOOTSTRAP_VERSION 1.2.0+12.bd38d590c26e -> 1.2.0+13.864f12b75f7b

### DW-768: Sibling docs do not name IRIS_AUTO_INSTALL, per-profile autoInstall or IRIS_SIDE_NOT_INSTALLED
- source: spec-45-2-auto-install-setting-off-under-read-only.md | severity: low | fix-risk: low | footprint: in-footprint
- evidence: Blind Hunter at the 45.2 build review: tool_support.md, docs/client-config/{claude-code,claude-desktop,cursor}.md, extensions/iris-mcp-launcher/README.md (left-alone variable list) and packages/shared/README.md (refusal-code table; exports recordSideRefusal, IrisSideNotInstalledError, applyAutoInstall) lack the new setting; the story scoped docs to README.md and CHANGELOG.md
- 2026-11-25T19:43:26Z status=routed owner=45-5-what-the-safety-settings-protect by=harvest note=Rule #43: the closing docs rollup (45.5) enriches; 45.5 already points at the automatic-install setting
- 2026-11-26T10:31:37Z status=resolved-by:45-5-what-the-safety-settings-protect owner=45-5-what-the-safety-settings-protect by=lead note=45.5 names IRIS_AUTO_INSTALL, per-profile autoInstall and IRIS_SIDE_NOT_INSTALLED in tool_support.md, docs/client-config (3), the launcher README and packages/shared/README.md (refusal table and exports, pinned against the built barrel)

### DW-769: deriveAuditOutcome records IRIS_SIDE_NOT_INSTALLED as error, not denied
- source: spec-45-2-auto-install-setting-off-under-read-only.md | severity: med | fix-risk: low | footprint: in-footprint
- evidence: Edge Case Hunter at the 45.2 build review: server-base.ts deriveAuditOutcome maps GOVERNANCE_DISABLED, CONFIRMATION_DECLINED, CONFIRMATION_SCOPE_CHANGED to denied, every other isError to error
- 2026-11-25T19:43:33Z status=by-design owner=45-2-auto-install-setting-off-under-read-only by=harvest note=Lead decision: keep error. AD-19 denied means governance or a person refused before anything changed and carries denyReason/presetApplied; this refusal is a target-side capability gap raised at the gateway, possibly after a handler's earlier Atelier calls, and error keeps the refusal text in the entry's error field, which denied would drop. New refusal, so no back-compat change either way

### DW-770: Install-off profiles refuse after every server upgrade, not only a class-changing one (C-2 scope)
- source: spec-45-2-auto-install-setting-off-under-read-only.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Code review (Blind Hunter, verified by lead against commit 4fcb0706): the marker is <semver>+<sequence>.<hash>; the release version step restamps the semver (1.1.0+5.6cbac260e73f -> 1.2.0+5.6cbac260e73f, same hash); markers order by semver first, so after any release the deployed side reads stale and an install-off profile refuses until an operator upgrades once. Docs and refusal now say after every upgrade
- 2026-11-25T20:59:17Z status=decision-pending owner=burndown by=cr note=Owner question via the Planner: accept (docs already true) or amend AD-14 so an install-off profile treats a semver-only difference (same sequence and hash, byte-identical classes) as current. Lead recommends the amendment: it matches the C-2 wording (class-changing release) and avoids an admin step per patch release
- 2026-11-25T21:01:24Z status=routed owner=burndown by=lead note=Planner ruling 2026-11-25 (decision #161): option (b), not an owner question. Build before epic close (45.3 or the burn-down): (1) an install-off profile (incl. read-only) treats the deployed side as current when its marker HASH equals this server's BOOTSTRAP_VERSION hash, whatever semver and sequence say (raise it before building if the sequence must also match); (2) install-on behavior unchanged unless that costs more, then say so; (3) Rule #59: one byte changed in one bootstrapped class moves the hash and the profile refuses, restored reads current; (4) live throwaway: same hash older semver runs with no refusal and no write, different hash refuses; (5) docs back to after a release that changes the IRIS-side classes in README, refusal, CHANGELOG, changeset, and the CHANGELOG says how to tell (the BOOTSTRAP_VERSION line in each release's IRIS side section)
- 2026-11-26T11:02:31Z status=routed owner=45-7-epic-45-burn-down-typescript-and-docs by=lead note=chartered into Story 45.7 at the Epic 45 burn-down gate (decision #175)
- 2026-11-26T20:09:45Z status=resolved-by:45-7-epic-45-burn-down-typescript-and-docs owner=45-7-epic-45-burn-down-typescript-and-docs by=lead note=Story 45.7 (build 300f7d6c, QA 1f125c0d, CR 25447736): proven live on throwaways with a mutation per entry (spec Design Notes disposition table and Verification); BOOTSTRAP_VERSION 1.2.0+12.bd38d590c26e -> 1.2.0+13.864f12b75f7b

### DW-771: Setup's five bootstrap SqlProcs are callable by any SQL client that holds EXECUTE; moving the bootstrap off SQL would close it
- source: orchestrator-decisions-wave-10.md #164 (Planner, Story 45.3 gate) | severity: med | fix-risk: high | footprint: out-of-footprint
- evidence: ExecuteMCPv2.Setup Configure, ConfigureMapping, IsConfigured, EnsureUnitTestRoot, GetBootstrapVersion are [ SqlProc ] (src/ExecuteMCPv2/Setup.cls:44,130,173,207,226); bootstrap.ts calls them through SQL; the boundary is the IRIS account's privileges (EXECUTE on the procedure, checked since 45.1); 45.3's lead smoke proves a least-privilege account without EXECUTE is refused
- 2026-11-25T21:41:50Z status=decision-pending owner=burndown by=lead note=Planner 2026-11-25: not moved in Epic 45; on the epic-close decision sheet; 45.5's trust-model section mentions it in plain words, naming the IRIS account's privileges as the boundary
- 2026-11-25T21:45:09Z status=decision-pending owner=burndown by=lead note=Live probe 2026-11-25 (decision #165): through iris_sql_query a least-privilege account without EXECUTE is refused on all five (SQLCODE -99, nothing changed); through Atelier action/query called directly the same account calls all five with no EXECUTE check, and Configure/ConfigureMapping fail with PROTECT (the account's own privileges), nothing changed; EnsureUnitTestRoot runs (it can set ^UnitTestRoot where the account may write that database). So EXECUTE is not the boundary outside the suite; the account's privileges are.
- 2026-11-26T06:00:17Z status=wontfix-accepted owner=burndown by=merge_gate note=OWNER decision 2026-11-25 via the Planner (decision #171): option 1, keep the five Setup SqlProcs and document them; no story, no code change. Option 3 (bootstrap off SQL) declined: Atelier's only way to run code is SQL, so it would cost the automatic install. Option 2 (up-front privilege checks) declined. 45.5's trust-model section states the four binding points (#171). Removed from the epic-close decision sheet.

### DW-772: Install-off profile refuses every custom-REST tool for a least-privilege account: IsConfigured() reads false without %SYS access (false unconfigured)
- source: lead live probe, decision #165 (Story 45.3 gate leg #164) | severity: high | fix-risk: low | footprint: in-footprint
- evidence: Throwaway 2026.2: account with %Development:U + %DB_USER:RW, no %All; the web app exists; Atelier SELECT ExecuteMCPv2.Setup_IsConfigured() as that account returns false (Setup.cls:173 catches the %SYS <PROTECT> and returns 0); 45.2 probe -> unconfigured -> with IRIS_GOVERNANCE_PRESET=read-only iris_global_get and iris_sql_query refused IRIS_SIDE_NOT_INSTALLED. The least-privilege account plus read-only is the setup this epic recommends
- 2026-11-25T21:44:55Z status=routed owner=45-2-auto-install-setting-off-under-read-only by=lead note=Rework 45.2 before 45.3 implement: an install-off profile does not refuse on unconfigured (the classes are current, so no older class can run); one warning says the web application could not be confirmed (the account may not read %SYS) and how to configure it; install-on unchanged
- 2026-11-25T22:56:10Z status=resolved-by:45-2-auto-install-setting-off-under-read-only owner=45-2-auto-install-setting-off-under-read-only by=lead note=Rework 1 c3586e96 plus re-review patches: install-off unconfigured warns and tools go on; a non-envelope 404 under /api/executemcp/ on such a profile maps to IRIS_SIDE_NOT_INSTALLED found=unconfigured; re-review CLEAN; lead live smoke 24/24 (least-privilege + read-only, web app deleted for _SYSTEM and LP, Configure recovers without restart); mutations red on unit and built-server paths

### DW-773: Setup.IsConfigured() cannot tell web app not registered from account cannot read %SYS; a least-privilege account always reads unconfigured
- source: spec-45-2-auto-install-setting-off-under-read-only.md (rework-1 review) | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: Live on a throwaway 2026.2: Atelier SELECT ExecuteMCPv2.Setup_IsConfigured() returns {Configured:false} for %Development:U + the DB resource, true for _SYSTEM; Setup.cls:173-184 catches PROTECT and returns 0. Install off: the could-not-confirm WARN on every start. Install on (pre-existing): every connect of that account recompiles the classes and fails Configure with the %Admin_Manage warning
- 2026-11-25T22:56:02Z status=routed owner=burndown by=cr note=Burn-down candidate. A distinct cannot-read result would remove the WARN, the per-connect recompile for least-privilege accounts and the 404 heuristic, but IsConfigured's return values are pinned by AC 45.3.8 and it is one of DW-771's five procedures: probe first whether the TS probe can read the web app another way (e.g. a read-only route an account with %Development can call), else a new non-SqlProc path; .cls change moves BOOTSTRAP_VERSION
- 2026-11-25T23:18:33Z status=routed owner=burndown by=lead note=Planner 2026-11-25 (decision #167), BINDING: terminal disposition inside Epic 45 (resolved, or closed by an owner decision), never re-deferred. Probe first (Rule #16) whether IsConfigured or a new non-SQL helper can tell PROTECT from not-registered (e.g. a third state the probe maps to an unconfirmed/unknown state that never triggers a recompile), keeping the pinned five SqlProcs' contracts; if the only fix changes a pinned procedure contract, bring it to the Planner first. Order: 45.5 documents today's least-privilege behavior at each auto-install setting; the burn-down story (runs after 45.5) updates that text in the same change if its fix lands
- 2026-11-26T11:02:30Z status=routed owner=45-6-epic-45-burn-down-iris-side by=lead note=chartered into Story 45.6 at the Epic 45 burn-down gate (decision #175)
- 2026-11-26T15:02:37Z status=resolved-by:45-6-epic-45-burn-down-iris-side owner=45-6-epic-45-burn-down-iris-side by=lead note=Story 45.6 (build 45f52674, QA 4e93d6ad, CR patches): proven live on throwaways with a mutation per entry (spec Verification); BOOTSTRAP_VERSION 1.2.0+10.109d0129528f -> 1.2.0+12.bd38d590c26e

### DW-774: IPM Unconfigure-phase invoke in module.xml so a bare zpm uninstall also removes the web app, mapping and %ALL
- source: spec-45-3-careful-uninstall-of-the-iris-side.md | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: 45.3 build review; today the order is the one-liner first, then zpm uninstall (probe P7); module.xml is in the stamped IPM tree, regenerated only at release
- 2026-11-26T02:13:32Z status=routed owner=burndown by=harvest note=IPM tree change; burn-down candidate
- 2026-11-26T11:02:30Z status=routed owner=45-6-epic-45-burn-down-iris-side by=lead note=chartered into Story 45.6 at the Epic 45 burn-down gate (decision #175)
- 2026-11-26T15:02:37Z status=wontfix-accepted owner=45-6-epic-45-burn-down-iris-side by=lead note=Closed by decision (#176 D5): the uninstall is instance-wide while zpm uninstall is per namespace; a module.xml generator change turns gen:ipm:check red until the version step; the documented order (one-liner first, then zpm uninstall) is complete. The owner may reopen.

### DW-775: A run that fails after deleting the classes cannot be re-run without reinstalling (Setup itself is gone)
- source: spec-45-3-careful-uninstall-of-the-iris-side.md | severity: low | fix-risk: low | footprint: in-footprint
- evidence: 45.3 build review; order is web app, mapping, classes, %ALL, ^UnitTestRoot, records; a failure in the %ALL or ^UnitTestRoot step leaves the classes deleted and the records kept
- 2026-11-26T02:13:32Z status=routed owner=45-3-careful-uninstall-of-the-iris-side by=harvest note=Lead directive to this story's CR: delete the classes after %ALL and ^UnitTestRoot (they do not depend on the classes), just before the records, so a failed later step leaves Setup in place and a re-run resumes (Planner condition 2, decision #163)
- 2026-11-26T02:16:28Z status=routed owner=45-3-careful-uninstall-of-the-iris-side by=lead note=Planner approved (decision #168): order web app, mapping, %ALL, ^UnitTestRoot, classes, records; pins: forced later-step failure leaves Setup and a re-run resumes naming only what it removed; DecideAll mutation re-run after the reorder (same four legs red)
- 2026-11-26T04:06:50Z status=resolved-by:45-3-careful-uninstall-of-the-iris-side owner=45-3-careful-uninstall-of-the-iris-side by=lead note=CR (45.3): order web app, mapping, %ALL, ^UnitTestRoot, classes, records; classes held on ANY earlier failure; live gate leg: read-only ^UnitTestRoot database fails the step, Setup stays, re-run resumes; DecideAll mutation re-run after the reorder: the same four legs red

### DW-776: The two-namespace line says each namespace loses its classes also when one namespace's copy is left (dev or IPM-owned)
- source: spec-45-3-careful-uninstall-of-the-iris-side.md | severity: low | fix-risk: low | footprint: in-footprint
- evidence: 45.3 build review
- 2026-11-26T02:13:32Z status=routed owner=45-3-careful-uninstall-of-the-iris-side by=harvest note=Lead directive to this story's CR: word the line from the per-namespace outcome
- 2026-11-26T04:06:50Z status=resolved-by:45-3-careful-uninstall-of-the-iris-side owner=45-3-careful-uninstall-of-the-iris-side by=lead note=CR (45.3): NamespacesLine worded from each namespace's outcome; mutation (old wording) turns both ownership legs red

### DW-777: pnpm live:uninstall-round-trip is a POSIX sh one-liner with no signal trap and no Windows form
- source: spec-45-3-careful-uninstall-of-the-iris-side.md | severity: low | fix-risk: low | footprint: in-footprint
- evidence: 45.3 build review; package.json live:uninstall-round-trip
- 2026-11-26T02:13:32Z status=by-design owner=45-3-careful-uninstall-of-the-iris-side by=harvest note=Developer convenience script; CI runs the suite through ci-live-suite.mjs on Linux with its own always-down step; the sibling live:* scripts have the same shape
- 2026-11-26T04:06:50Z status=by-design owner=45-3-careful-uninstall-of-the-iris-side by=lead note=Correction from CR: live:bootstrap-guard uses throwaway-iris.mjs run (which traps signals and always removes), not the sh one-liner shape; the convenience script stays as is, CI runs the suite through ci-live-suite.mjs with an always-down step

### DW-778: SetupTest and SetupUninstallTest decision pins run only by hand on a throwaway; no automatic suite runs them
- source: spec-45-3-careful-uninstall-of-the-iris-side.md | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: 45.3 build review; the classes are seeded into the CI throwaway but nothing executes them; the 15-leg live gate covers the same decisions end to end
- 2026-11-26T02:13:32Z status=routed owner=burndown by=harvest note=Burn-down candidate: run the seeded ObjectScript unit classes in the CI throwaway suite with total checked (Rule #35)
- 2026-11-26T02:16:28Z status=routed owner=burndown by=lead note=Planner 2026-11-25 (decision #168): terminal answer required in the burn-down, never re-deferred: a CI job runs SetupTest and SetupUninstallTest on the throwaway with totals checked (Rule #35), or closed by decision with the reason
- 2026-11-26T11:02:30Z status=routed owner=45-6-epic-45-burn-down-iris-side by=lead note=chartered into Story 45.6 at the Epic 45 burn-down gate (decision #175)
- 2026-11-26T15:02:37Z status=resolved-by:45-6-epic-45-burn-down-iris-side owner=45-6-epic-45-burn-down-iris-side by=lead note=Story 45.6 (build 45f52674, QA 4e93d6ad, CR patches): proven live on throwaways with a mutation per entry (spec Verification); BOOTSTRAP_VERSION 1.2.0+10.109d0129528f -> 1.2.0+12.bd38d590c26e

### DW-779: Delete-after-Exists error branches of the uninstall's web-app and mapping steps are not reached by any test
- source: spec-45-3-careful-uninstall-of-the-iris-side.md | severity: low | fix-risk: low | footprint: in-footprint
- evidence: 45.3 QA and CR: both least-privilege accounts fail earlier at Exists (#822); no account found that can read but not delete them; each branch mirrors a covered sibling
- 2026-11-26T04:06:50Z status=wontfix-theoretical owner=45-3-careful-uninstall-of-the-iris-side by=cr note=Reopen if a probe finds an account that can read but not delete the web app or mapping, or a field report shows the failure

### DW-780: Uninstall report after a 1.2.0 install upgraded by IPM: %ALL left without its manual command, and nothing said about a ^UnitTestRoot that 1.2.0 set
- source: spec-45-3-careful-uninstall-of-the-iris-side.md | severity: low | fix-risk: med | footprint: out-of-footprint
- evidence: 45.3 CR: such an install has a found record (IPM ConfigureMapping), so the no-record rule does not fire; nothing is removed wrongly, only report text is missing
- 2026-11-26T04:06:50Z status=routed owner=burndown by=cr note=Burn-down candidate: amend the I/O Matrix so a found %ALL still carries the manual delete command, and apply the no-record ^UnitTestRoot rule per namespace; Setup.cls change
- 2026-11-26T04:09:37Z status=routed owner=burndown by=lead note=Planner 2026-11-25: the burn-down fixes the text (the 1.2.0-upgrade path most current users take), not close by decision, unless that costs more than a few lines
- 2026-11-26T11:02:30Z status=routed owner=45-6-epic-45-burn-down-iris-side by=lead note=chartered into Story 45.6 at the Epic 45 burn-down gate (decision #175)
- 2026-11-26T15:02:37Z status=resolved-by:45-6-epic-45-burn-down-iris-side owner=45-6-epic-45-burn-down-iris-side by=lead note=Story 45.6 (build 45f52674, QA 4e93d6ad, CR patches): proven live on throwaways with a mutation per entry (spec Verification); BOOTSTRAP_VERSION 1.2.0+10.109d0129528f -> 1.2.0+12.bd38d590c26e

### DW-781: Code-running write tools (compile/load, start a production, build a cube, run a task) stay on under block alone
- source: spec-45-4-block-turns-off-raw-read-and-code-execution-tools.md | severity: med | fix-risk: low | footprint: out-of-footprint
- evidence: 45.4 plan Rule #56 sweep; they are writes, off by default except where an operator enables them
- 2026-11-26T06:08:56Z status=wontfix-accepted owner=45-4-block-turns-off-raw-read-and-code-execution-tools by=harvest note=Closed by Planner ruling (decision #170): writes are off by default and enabling one is a deliberate operator act; the owner's ruling named raw-read and code-execution tools; the read-only preset covers them; docs recommend block plus IRIS_GOVERNANCE_PRESET=read-only for a PHI instance; the owner may reopen

### DW-782: iris_docdb_document:delete stays on under block and returns the deleted document (a read by known ID)
- source: spec-45-4-block-turns-off-raw-read-and-code-execution-tools.md | severity: med | fix-risk: low | footprint: in-footprint
- evidence: 45.4 build review; verified in irislib/%Api/DocDB/v1.cls; the key is in the frozen baseline (governance-baseline.ts:74), so it is enabled by default
- 2026-11-26T06:08:56Z status=routed owner=45-4-block-turns-off-raw-read-and-code-execution-tools by=harvest note=Lead decision #172: add iris_docdb_document:delete to DATA_POLICY_BLOCK_KEYS (12 keys); patched at this story's code review with the cross-check, docs, back-compat sweep (redact/allow unchanged) and a wire leg
- 2026-11-26T07:21:11Z status=resolved-by:45-4-block-turns-off-raw-read-and-code-execution-tools owner=45-4-block-turns-off-raw-read-and-code-execution-tools by=lead note=CR (45.4): iris_docdb_document:delete added to DATA_POLICY_BLOCK_KEYS (12 keys); scope row off (get, delete), docs, CHANGELOG, changeset, AD-26, epics 12-key text; wire leg: denied under block with zero IRIS requests and dataPolicyApplied in the audit entry; mutation (drop delete) 9 tests red; redact/allow back-compat replay green with the fixture unedited

### DW-783: iris_analytics_mdx stays on under block
- source: spec-45-4-block-turns-off-raw-read-and-code-execution-tools.md | severity: low | fix-risk: low | footprint: in-footprint
- evidence: 45.4 plan and build: the handler returns labels and cells only, never DRILLTHROUGH rows
- 2026-11-26T06:08:56Z status=by-design owner=45-4-block-turns-off-raw-read-and-code-execution-tools by=harvest note=Documented residual (decision #169): aggregates, not stored records

### DW-784: iris_sql_analyze stats/running may show other sessions' statement literals under block (unverified)
- source: spec-45-4-block-turns-off-raw-read-and-code-execution-tools.md | severity: med | fix-risk: low | footprint: in-footprint
- evidence: 45.4 CR (maybe-false): iris_sql_analyze is residual (plans only, never runs the caller's SQL), but its stats and running modes may list other sessions' statement text, which can carry literals (identifiers)
- 2026-11-26T07:21:11Z status=routed owner=burndown by=cr note=Probe first on a throwaway (Rule #16): run a statement with a literal in one session, read iris_sql_analyze stats and running from another; if literals appear, cover the affected actions under block (a key or action in DATA_POLICY_BLOCK_KEYS) or close with evidence
- 2026-11-26T07:46:10Z status=routed owner=burndown by=lead note=Planner ruling 2026-11-26 (pre-decided): if the probe shows iris_sql_analyze returns other sessions' statement text with literals, the affected actions join DATA_POLICY_BLOCK_KEYS under block (zero-request wire leg, redact/allow sweep unchanged); if parameterized (no literals), close with that evidence. Docs order: 45.5 (runs first) states it as under probe; the burn-down updates the residual table with the outcome in the same change
- 2026-11-26T11:02:31Z status=routed owner=45-7-epic-45-burn-down-typescript-and-docs by=lead note=chartered into Story 45.7 at the Epic 45 burn-down gate (decision #175)
- 2026-11-26T20:09:45Z status=resolved-by:45-7-epic-45-burn-down-typescript-and-docs owner=45-7-epic-45-burn-down-typescript-and-docs by=lead note=Story 45.7 (build 300f7d6c, QA 1f125c0d, CR 25447736): proven live on throwaways with a mutation per entry (spec Design Notes disposition table and Verification); BOOTSTRAP_VERSION 1.2.0+12.bd38d590c26e -> 1.2.0+13.864f12b75f7b

### DW-785: Decision #172 record said insert/update return IDs or status only
- source: spec-45-4-block-turns-off-raw-read-and-code-execution-tools.md | severity: low | fix-risk: low | footprint: in-footprint
- evidence: 45.4 QA/CR: httpPostDocument returns the caller's content plus the ID
- 2026-11-26T07:21:11Z status=wontfix-accepted owner=45-4-block-turns-off-raw-read-and-code-execution-tools by=cr note=Corrected in orchestrator-decisions-wave-10.md row #172 by the lead (2026-11-26); no code change
- 2026-11-26T07:21:16Z status=resolved-by:45-4-block-turns-off-raw-read-and-code-execution-tools owner=45-4-block-turns-off-raw-read-and-code-execution-tools by=lead note=status corrected: the record was fixed in row #172 (resolved, not wontfix)

### DW-786: ConfigureMapping through iris_sql_query on a read-only server (admin account) recreates %ALL and the ExecuteMCPv2 mapping in iris.cpf despite the rollback; the premise of owner decision #171 point 3 was wrong
- source: spec-45-5-what-the-safety-settings-protect.md | severity: med | fix-risk: low | footprint: in-footprint
- evidence: 45.5 plan probe B on a throwaway 2026.2: SELECT ExecuteMCPv2.Setup_ConfigureMapping(...) through iris_sql_query (readOnly:true, rolled back) leaves %ALL and the mapping in iris.cpf and the running configuration while Config.Namespaces/MapPackages.Exists report 0; Configure's web-app change is rolled back; through Atelier action/query (no rollback) Configure moved the web app to another namespace
- 2026-11-26T08:04:18Z status=decision-pending owner=burndown by=lead note=Back to the owner via the Planner (reopens #171's premise). Lead recommendation: a guard in Configure and ConfigureMapping that refuses when called inside a transaction ($TLEVEL>0), which is exactly iris_sql_query's readOnly path; the bootstrap calls them through Atelier outside a transaction, so it is unaffected (probe first). 45.5 documents today's behavior (A2); the burn-down updates the text if a fix ships
- 2026-11-26T09:26:17Z status=routed owner=burndown by=merge_gate note=OWNER decision 2026-11-26 via the Planner (decision #174): option (b), amends #171 point 3 (points 1, 2, 4 stand). Build in the burn-down: Configure and ConfigureMapping refuse when called inside a transaction (TLEVEL>0). Conditions: (1) probe first on a throwaway that the bootstrap's Atelier action/query runs at TLEVEL=0 (fresh install and upgrade) and iris_sql_query's read-only path at TLEVEL>0, else stop and tell the Planner; (2) clear error status: ran inside a transaction (as a read-only SQL query does), changed nothing, run it from an IRIS terminal or let the automatic install do it; no change to %ALL, mapping, iris.cpf, web app; (3) live leg: read-only server, admin account, %ALL and mapping removed, SELECT Setup_ConfigureMapping through iris_sql_query refused and Exists still 0, same for Configure; mutation removing the guard turns it red; the automatic install and uninstall-round-trip stay green; (4) docs in the same change: 45.5 residual text (A2) updated to the guarded behavior, direct-Atelier admin case stays documented as account = boundary; (5) BOOTSTRAP_VERSION from->to recorded, pinned SqlProc set stays exactly the five
- 2026-11-26T10:31:37Z status=routed owner=burndown by=cr note=45.5 CR: when the guard ships, update both 'This release documents...' sentences (README residual bullet and CHANGELOG 45.5 bullet) in the same change
- 2026-11-26T11:02:30Z status=routed owner=45-6-epic-45-burn-down-iris-side by=lead note=chartered into Story 45.6 at the Epic 45 burn-down gate (decision #175)
- 2026-11-26T15:02:37Z status=resolved-by:45-6-epic-45-burn-down-iris-side owner=45-6-epic-45-burn-down-iris-side by=lead note=Story 45.6 (build 45f52674, QA 4e93d6ad, CR patches): proven live on throwaways with a mutation per entry (spec Verification); BOOTSTRAP_VERSION 1.2.0+10.109d0129528f -> 1.2.0+12.bd38d590c26e

### DW-787: The bootstrap fails to compile ExecuteMCPv2.REST.Interop in a namespace that is not interoperability-enabled
- source: spec-45-5-what-the-safety-settings-protect.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: 45.5 plan probe side finding on IRIS for Health 2026.2; not checked on the iris-community edition
- 2026-11-26T08:04:18Z status=routed owner=burndown by=cr note=Probe first: confirm on both editions; decide whether the bootstrap should skip or tolerate the Interop handler in a non-interop namespace, and what the docs say
- 2026-11-26T08:05:09Z status=routed owner=burndown by=lead note=Planner 2026-11-26: probe first on both editions; if it reproduces, the fix keeps a non-interop namespace installing cleanly (skip REST.Interop there with a clear report, or make it compile), never a half-compiled package
- 2026-11-26T11:02:30Z status=routed owner=45-6-epic-45-burn-down-iris-side by=lead note=chartered into Story 45.6 at the Epic 45 burn-down gate (decision #175)
- 2026-11-26T15:02:37Z status=resolved-by:45-6-epic-45-burn-down-iris-side owner=45-6-epic-45-burn-down-iris-side by=lead note=Story 45.6 (build 45f52674, QA 4e93d6ad, CR patches): proven live on throwaways with a mutation per entry (spec Verification); BOOTSTRAP_VERSION 1.2.0+10.109d0129528f -> 1.2.0+12.bd38d590c26e

### DW-788: The bootstrap compile check reads Atelier docnames with a filter, which IRIS returns empty to an account without SQL privileges, so a least-privilege account always gets Compile failed: 35 of 35
- source: spec-45-6-epic-45-burn-down-iris-side.md | severity: med | fix-risk: low | footprint: in-footprint
- evidence: 45.6 plan probe P5, IRIS for Health and Community 2026.2: as %Development:U + DB RW, GET docnames/CLS?filter=ExecuteMCPv2 answers 200 with 0 entries; unfiltered docnames lists all 35; doc read upd:true; dictionary Compiled=1; adding %DB_IRISLIB:R/%DB_IRISSYS:R does not help
- 2026-11-26T11:31:04Z status=routed owner=45-7-epic-45-burn-down-typescript-and-docs by=harvest note=Routed to 45.7 (TypeScript: packages/shared/src/bootstrap.ts upToDateDocuments/verifyCompiled): read the unfiltered list or the per-document read; it is the install-on half of DW-773's least-privilege noise, and 45.7 documents the final behavior
- 2026-11-26T20:09:45Z status=resolved-by:45-7-epic-45-burn-down-typescript-and-docs owner=45-7-epic-45-burn-down-typescript-and-docs by=lead note=Story 45.7 (build 300f7d6c, QA 1f125c0d, CR 25447736): proven live on throwaways with a mutation per entry (spec Design Notes disposition table and Verification); BOOTSTRAP_VERSION 1.2.0+12.bd38d590c26e -> 1.2.0+13.864f12b75f7b

### DW-789: IsConfigured's Catch may run with $NAMESPACE still %SYS (the switch succeeded, Security.Applications.Exists threw), so ..WebAppRegistered() may not resolve
- source: spec-45-6-epic-45-burn-down-iris-side.md | severity: med | fix-risk: low | footprint: in-footprint
- evidence: 45.6 build review (unverified): needs an account that can enter %SYS but cannot read Security.Applications; project rule: restore the namespace first in a catch block
- 2026-11-26T13:13:59Z status=routed owner=45-6-epic-45-burn-down-iris-side by=harvest note=Lead directive to this story's CR: restore the original namespace at the top of the Catch before the fallback (no probe needed for the defensive fix); pin with a unit/live leg if a reachable account exists, else record why it is unreachable
- 2026-11-26T15:02:37Z status=resolved-by:45-6-epic-45-burn-down-iris-side owner=45-6-epic-45-burn-down-iris-side by=lead note=Story 45.6 (build 45f52674, QA 4e93d6ad, CR patches): proven live on throwaways with a mutation per entry (spec Verification); BOOTSTRAP_VERSION 1.2.0+10.109d0129528f -> 1.2.0+12.bd38d590c26e

### DW-790: The bootstrap discards the status row Setup_Configure and Setup_ConfigureMapping return, so a refused call (e.g. the 45.6 guard) reports configured:true
- source: spec-45-6-epic-45-burn-down-iris-side.md | severity: med | fix-risk: low | footprint: in-footprint
- evidence: 45.6 mutation B exposed it: packages/shared/src/bootstrap.ts configureWebApp/configurePackageMapping read the SQL call's success, not the %Status value in the result row
- 2026-11-26T13:13:59Z status=routed owner=45-7-epic-45-burn-down-typescript-and-docs by=harvest note=45.7 (TypeScript): read the returned %Status and report the step failed with its text; mutation-prove
- 2026-11-26T13:16:44Z status=routed owner=45-7-epic-45-burn-down-typescript-and-docs by=lead note=Planner 2026-11-26: accepted for 45.7 and it matters (hides real failures from every user): read the %Status row of both calls, report the failure text, pin with the live refusal path (an account without %Admin_Manage), mutation-verify
- 2026-11-26T20:09:45Z status=resolved-by:45-7-epic-45-burn-down-typescript-and-docs owner=45-7-epic-45-burn-down-typescript-and-docs by=lead note=Story 45.7 (build 300f7d6c, QA 1f125c0d, CR 25447736): proven live on throwaways with a mutation per entry (spec Design Notes disposition table and Verification); BOOTSTRAP_VERSION 1.2.0+12.bd38d590c26e -> 1.2.0+13.864f12b75f7b

### DW-791: TypeScript texts still describe the old least-privilege behaviour (warnWebAppUnconfirmed, bootstrap.ts comments, the bootstrap-auto-install.test.ts header)
- source: spec-45-6-epic-45-burn-down-iris-side.md | severity: low | fix-risk: low | footprint: in-footprint
- evidence: 45.6 CR: DW-773 makes IsConfigured answer truly for a least-privilege account; the TS warning and comments still describe the false unconfigured reading
- 2026-11-26T15:02:37Z status=routed owner=45-7-epic-45-burn-down-typescript-and-docs by=cr note=45.7: align the TS texts with shipped behavior together with DW-788/DW-790
- 2026-11-26T20:09:46Z status=resolved-by:45-7-epic-45-burn-down-typescript-and-docs owner=45-7-epic-45-burn-down-typescript-and-docs by=lead note=Story 45.7 (build 300f7d6c, QA 1f125c0d, CR 25447736): proven live on throwaways with a mutation per entry (spec Design Notes disposition table and Verification); BOOTSTRAP_VERSION 1.2.0+12.bd38d590c26e -> 1.2.0+13.864f12b75f7b

### DW-792: A rolled-back Config.Namespaces.Create(%ALL) breaks the namespace table until ActivateAll(); an IPM install that fails after Configure created %ALL may leave the same state (unverified)
- source: spec-45-6-epic-45-burn-down-iris-side.md | severity: med | fix-risk: med | footprint: out-of-footprint
- evidence: 45.6 QA on a throwaway: after a rolled-back %ALL create, iris session into any namespace created afterwards exits 233; Config.Namespaces.ActivateAll() repairs it; the 45.6 guard closes the route path; the IPM-failure path is unprobed
- 2026-11-26T15:02:37Z status=routed owner=45-7-epic-45-burn-down-typescript-and-docs by=cr note=45.7: probe with an IPM module whose later phase fails after Configure created %ALL; if it reproduces, decide (report or repair via ActivateAll) or close with evidence
- 2026-11-26T15:27:43Z status=routed owner=45-7-epic-45-burn-down-typescript-and-docs by=lead note=Planner 2026-11-26, binding: (1) the R10 guard is the first statement of Configure and ConfigureMapping (lead verified in source at 56dad75e: it is), so a refusal never leaves a half-created %ALL; pin by source and by a live leg showing a namespace list and a namespace switch both succeed after a refusal; (2) if the probe shows a failed install (IPM or bootstrap) can leave the namespace table broken, resolve it in 45.7: Setup repairs it (ActivateAll on the failure path) or the failure report names the exact recovery command, whichever the probe supports, with a live proof; else close with the evidence
- 2026-11-26T20:09:46Z status=resolved-by:45-7-epic-45-burn-down-typescript-and-docs owner=45-7-epic-45-burn-down-typescript-and-docs by=lead note=Story 45.7 (build 300f7d6c, QA 1f125c0d, CR 25447736): proven live on throwaways with a mutation per entry (spec Design Notes disposition table and Verification); BOOTSTRAP_VERSION 1.2.0+12.bd38d590c26e -> 1.2.0+13.864f12b75f7b

### DW-793: iris_sql_analyze advise in workload mode fails every statement for a least-privilege account (The advisor could not analyze any of the 20 recent statements)
- source: spec-45-7-epic-45-burn-down-typescript-and-docs.md | severity: low | fix-risk: low | footprint: in-footprint
- evidence: 45.7 plan probe P-784 on a throwaway Community 2026.2: %Development:U + %DB_USER:RW, no SQL grants, through the built dev server; _SYSTEM analyzed 1 of 20; cause not investigated (likely the 45.1 privilege check on the advise-data route)
- 2026-11-26T15:57:54Z status=routed owner=45-7-epic-45-burn-down-typescript-and-docs by=harvest note=Routed into 45.7 (it touches iris_sql_analyze for DW-784): probe the cause; if it is the account's own privileges refusing (45.1's checkPriv), close as by-design with the error text naming the reason; if it is a defect, fix it with a live proof
- 2026-11-26T20:09:46Z status=resolved-by:45-7-epic-45-burn-down-typescript-and-docs owner=45-7-epic-45-burn-down-typescript-and-docs by=lead note=Story 45.7 (build 300f7d6c, QA 1f125c0d, CR 25447736): proven live on throwaways with a mutation per entry (spec Design Notes disposition table and Verification); BOOTSTRAP_VERSION 1.2.0+12.bd38d590c26e -> 1.2.0+13.864f12b75f7b

### DW-794: iris_sql_analyze advise in workload mode mostly analyzes its own earlier EXPLAIN statements on a quiet instance (each run adds SELECT %SYSTEM.QUERY_PLAN rows to the statement index)
- source: spec-45-7-epic-45-burn-down-typescript-and-docs.md | severity: low | fix-risk: low | footprint: in-footprint
- evidence: 45.7 build (after the DW-793 fix), on a Community throwaway
- 2026-11-26T18:12:08Z status=routed owner=45-7-epic-45-burn-down-typescript-and-docs by=harvest note=Fix in this story (cheap, the epic's last story): exclude the tool's own QUERY_PLAN/EXPLAIN statements from the workload candidates; pin with a unit test and a mutation
- 2026-11-26T20:09:46Z status=resolved-by:45-7-epic-45-burn-down-typescript-and-docs owner=45-7-epic-45-burn-down-typescript-and-docs by=lead note=Story 45.7 (build 300f7d6c, QA 1f125c0d, CR 25447736): proven live on throwaways with a mutation per entry (spec Design Notes disposition table and Verification); BOOTSTRAP_VERSION 1.2.0+12.bd38d590c26e -> 1.2.0+13.864f12b75f7b

### DW-795: iris_execute_tests reports total 0 when the Atelier /work poll fails with ERROR #7808 (work-manager group command lock, 5 s timeout) although the job is healthy
- source: main CI 45899784897 attempt 1 (integration-dev, SetupTest) | severity: med | fix-risk: low | footprint: in-footprint
- evidence: CI: GET /api/atelier/v8/HSCUSTOM/work/42538326 -> ERROR #7808 Unable to obtain group command lock; partial 5/5 passed; %occWorkQueue.inc CheckAccessLock = Lock +WORK(WorkerCmd,group):5; the lock precedes any drain
- 2026-11-26T22:18:59Z status=resolved-by:45-7-epic-45-burn-down-typescript-and-docs owner=45-7-epic-45-burn-down-typescript-and-docs by=lead note=Fixed on fix/epic-45-ci-flakes: the poll retries #7808 up to MAX_WORK_LOCK_CONTENTIONS=12 consecutive times within the deadline, resets on success, other errors unchanged; 3 unit tests on the CI error shape; mutation (retry off) 2 red; patch changeset for @iris-mcp/dev

### DW-796: story-45-4-back-compat flaked once in main CI: dev/enable-query/redact/read-only differed from its unset twin in the same run (field truncated in the log)
- source: main CI 45899784897 attempt 1 (prepublish-all) | severity: low | fix-risk: low | footprint: in-footprint
- evidence: The replay runs against a 503 stub (no IRIS state); timing probe: the last denial [WARN] reaches stderr at +0 ms relative to the tool result (separate pipes, no order); not reproduced locally in 31 runs (sequential, parallel, early-read under load)
- 2026-11-26T22:18:59Z status=resolved-by:45-7-epic-45-burn-down-typescript-and-docs owner=45-7-epic-45-burn-down-typescript-and-docs by=lead note=Resolved-hardened (Planner): runCase waits for one [WARN] Tool <name>: line per denied call before reading stderr; the test now prints the first differing path and values. Reopen if the new diagnostic names a field other than warnLines

### DW-797: S-46.1-hexdump-governance (5 golden replace entries: a new governed key enters the server-profiles and governance-resource rows) has no recorded Lead decision; the spine Frozen-goldens row sanctions only the tools-list insert
- source: spec-46-1-hex-dump-of-a-global-node.md | severity: med | fix-risk: low | footprint: in-story
- evidence: sdk-golden-sanctioned-changes.json adds 5 replace entries beyond the insert (old/new differ only by the iris_global_hexdump key and visibleTools 33->34, verified by CR); AD-15 requires a recorded Project Lead decision; 46.3 (iris_routine_objcode) will need the same
- 2026-11-30T06:32:37Z status=decision-pending owner=burndown by=cr note=human=Lead records the sanction (AD-15 list and/or Frozen-goldens row: a new tool's governance key in discovery+resource rows), Rule 20
- 2026-11-30T06:57:32Z status=resolved-by:46-1-hex-dump-of-a-global-node owner=46-1-hex-dump-of-a-global-node by=adjudication note=Lead_decision_2026-11-29:spine_Frozen-goldens_row_now_sanctions_governance-row_replace_for_a_new_tool_key(S-46.1-hexdump-governance);AD-4_parent+AD-26_block_list_updated

### DW-798: 46.2 adds /routine/objcode to Dispatch.cls but its spec never names the data-package 44.1 UrlMap pin (docdb-register.test.ts LATER_STORY_ROUTES), so CI test @iris-mcp/data goes red again as in run 46373060915
- source: spec-46-1-hex-dump-of-a-global-node.md | severity: med | fix-risk: low | footprint: in-epic
- evidence: spec-46-2 Code Map line 91 / Tasks line 97 / Shared surfaces line 203 name the Dispatch routes but not packages/iris-data-mcp/src/__tests__/docdb-register.test.ts; 46.1 rework 1 added LATER_STORY_ROUTES whose doc comment says a later story appends its entry; epic-46-context.md silent too
- 2026-11-30T08:48:26Z status=routed owner=46-2-object-code-inspector-header-segments-and-payload by=cr note=46.2: add a 46.2 entry with its exact /routine/objcode line to LATER_STORY_ROUTES; list the file in Shared surfaces
- 2026-12-31T00:29:28Z status=resolved-by:46-2-object-code-inspector-header-segments-and-payload by=adjudication note=docdb-register.test.ts:170_LATER_STORY_ROUTES_46.2_entry;data_suite_232_pass;mutation_recorded

### DW-799: Committed fixtures robj-captures.json hold the compiled object code of 6 InterSystems system routines (%SYS.SHARDSRV, %SYS.TokenAuth, %ZEN pieChart, %csr.csp.IFBASIC, %Library.String, EnsUtil; ~265 KB) in a public repo
- source: spec-46-2-object-code-inspector-header-segments-and-payload.md | severity: med | fix-risk: low | footprint: in-story
- evidence: fixture file 271,306 bytes; only ZZ46ObjFixture.Sample is project-authored; irislib/irissys are gitignored for the same reason
- 2026-11-30T13:32:36Z status=open owner=46-2-object-code-inspector-header-segments-and-payload by=harvest note=owner decided 2026-11-30: own classes only; system routines live-only in the armed gate; scrub unpushed history
- 2026-11-30T13:32:37Z status=open owner=46-2-object-code-inspector-header-segments-and-payload by=merge_gate note=owner_decision_2026-11-30:own_classes_only(AskUserQuestion);rework_46.2_iteration_1
- 2026-12-31T00:29:28Z status=resolved-by:46-2-object-code-inspector-header-segments-and-payload by=adjudication note=fixtures_are_12_authored_ZZ46ObjFixture_routines;unpushed_history_collapsed_2026-12-30(0_non-project_routines_in_1a153767..HEAD)

### DW-800: objcode decoder: a raw (method 0) segment of exactly 65,536 bytes gives decoded:false because its 16-bit stored length wraps to 0; reachable by authored code; the fix relaxes the spec contract's raw-length rule
- source: spec-46-2-object-code-inspector-header-segments-and-payload.md | severity: med | fix-risk: low | footprint: in-story
- evidence: rework-1 probe P13 (deferred: list); fix needs a lead contract amendment
- 2026-11-30T14:53:16Z status=open owner=46-2-object-code-inspector-header-segments-and-payload by=harvest note=decide at 46.2 re-review: amend contract (stored length 0 with method 0 means 65,536 when the directory entry says so) + pin
- 2026-12-30T23:21:41Z status=open owner=46-2-object-code-inspector-header-segments-and-payload by=spec_gate note=lead_decision_2026-12-30:contract_amended(raw_65536_stored_0);patched_by_first_CR
- 2026-12-31T00:08:30Z status=resolved-by:46-2-object-code-inspector-header-segments-and-payload by=cr note=decoder reads method 0 + stored 0 + directory 65,536 as 65,536 bytes; 3 offline tests + live leg ZZ46ObjGate.Wide.1; mutations red

### DW-801: iris_routine_objcode: a recompile or delete between two adjacent reads of one ^rOBJ/^rINDEX entry gives <UNDEFINED> or a zero-byte routine
- source: spec-46-2-object-code-inspector-header-segments-and-payload.md | severity: low | fix-risk: low | footprint: in-story
- evidence: Routine.cls tests $Data, then reads the value; the window is microseconds and a retry succeeds (46.2 CR, 2 rows)
- 2026-12-31T00:08:30Z status=wontfix-theoretical owner=46-2-object-code-inspector-header-segments-and-payload by=cr note=reopen_if=one request ever returns <UNDEFINED> for rINDEX or a routine with storedLength 0

### DW-802: objcode-decoder.ts imports zstdDecompressSync statically: a Node that drops the export stops the whole dev server at load instead of failing open
- source: spec-46-2-object-code-inspector-header-segments-and-payload.md | severity: low | fix-risk: low | footprint: in-story
- evidence: Link-time SyntaxError; every supported Node line (22.17 to 26.x) has the export (46.2 CR)
- 2026-12-31T00:08:30Z status=wontfix-theoretical owner=46-2-object-code-inspector-header-segments-and-payload by=cr note=reopen_if=a supported Node line lacks node:zlib zstdDecompressSync

### DW-803: iris_routine_objcode: decoding checks lengths only; a changed payload byte still decodes
- source: spec-46-2-object-code-inspector-header-segments-and-payload.md | severity: low | fix-risk: low | footprint: in-story
- evidence: Frames carry no checksum and the contract lists length checks; the payload's first 8 bytes repeat the header's content value and compile time on 3,929 of 3,929 routines read, so a content check is possible (46.2 CR)
- 2026-12-31T00:08:30Z status=by-design owner=46-2-object-code-inspector-header-segments-and-payload by=cr note=README says so; 46.3 may use the 8-byte repeat if its spec asks for it

### DW-804: iris_routine_objcode on a class does not list the class's .G1 generator routine
- source: spec-46-2-object-code-inspector-header-segments-and-payload.md | severity: low | fix-risk: low | footprint: in-story
- evidence: The contract resolves .0 to .15 by direct lookup; .G1 is readable by its own name (46.2 CR)
- 2026-12-31T00:08:30Z status=by-design owner=46-2-object-code-inspector-header-segments-and-payload by=cr note=reopens only by a spec amendment

### DW-805: iris_routine_objcode: a class with a property whose name has a character outside Latin-1 gets no method table and no method blocks (decoded false: property-method name pointer outside the descriptor)
- source: spec-46-3-object-code-inspector-method-table-name-pool-and-method-bloc.md | severity: med | fix-risk: low | footprint: in-story
- evidence: probed on a throwaway, Build 221U: a property named P + U+0394 gives the reason; method names outside Latin-1 decode since the build's review pass; dev README documents the limit
- 2026-12-31T02:23:43Z status=open owner=46-3-object-code-inspector-method-table-name-pool-and-method-bloc by=harvest note=lead 2026-12-30: first CR probes the property-name form and patches it if one rule covers it, else routes it to burndown
- 2026-12-31T03:17:38Z status=resolved-by:46-3-object-code-inspector-method-table-name-pool-and-method-bloc by=cr note=F5 pointer rule (m0+v, wide string) decodes it; fixtures wide-type+wide-name match CompiledMethod; mutations red

### DW-806: iris_routine_objcode: one name of the method table that cannot be read refuses the whole table (decoded false), not only its row
- source: spec-46-3-object-code-inspector-method-table-name-pool-and-method-bloc.md | severity: low | fix-risk: low | footprint: in-story
- evidence: readDescriptor: a failed equality of F2 is a refusal by the spec's Design Notes. No known name form fails after DW-805 (long and wide names, wide property names and suffixes are decoded).
- 2026-12-31T03:17:38Z status=by-design owner=46-3-object-code-inspector-method-table-name-pool-and-method-bloc by=cr note=reopens only by a spec amendment

### DW-807: iris_routine_objcode: total, skipped, returned, items and truncated are also field names of other tools (Tool results convention: one meaning per name)
- source: spec-46-3-object-code-inspector-method-table-name-pool-and-method-bloc.md | severity: low | fix-risk: med | footprint: in-story
- evidence: The spec's Response note fixes these names; each counts its own list. The claim that they were unused in the suite is corrected in the spec.
- 2026-12-31T03:17:38Z status=by-design owner=46-3-object-code-inspector-method-table-name-pool-and-method-bloc by=cr note=reopens only by a spec amendment

### DW-808: iris_routine_objcode: the methods list of one block has no limit; a crafted descriptor (16,384 entries at one offset) gives an answer of about 8 MB
- source: spec-46-3-object-code-inspector-method-table-name-pool-and-method-bloc.md | severity: low | fix-risk: low | footprint: in-story
- evidence: Bounded by the entry ceiling, so no abort. The most names on one block in 15,573 classes is 67; writing such a value needs write access to the routine database.
- 2026-12-31T03:17:38Z status=wontfix-theoretical owner=46-3-object-code-inspector-method-table-name-pool-and-method-bloc by=cr note=real if a compiled class puts more than 500 names on one block

### DW-809: iris_routine_objcode: with method, more than 64 rows of one name are cut with a nextOffset that returns the same 64 rows
- source: spec-46-3-object-code-inspector-method-table-name-pool-and-method-bloc.md | severity: low | fix-risk: low | footprint: in-story
- evidence: offset is not applied to the rows with method (spec). A class has at most one entry per name in each of the two tables, so two rows at most.
- 2026-12-31T03:17:38Z status=wontfix-theoretical owner=46-3-object-code-inspector-method-table-name-pool-and-method-bloc by=cr note=real if a method table holds over 64 entries of one name

### DW-810: iris_routine_objcode: a plain routine whose name ends in .0 is read as a class descriptor: methodTable decoded false, and no strings part
- source: spec-46-3-object-code-inspector-method-table-name-pool-and-method-bloc.md | severity: low | fix-risk: low | footprint: in-story
- evidence: The payload dump is still there. None of the 31,677 object-code entries of the image is such a routine.
- 2026-12-31T03:17:38Z status=wontfix-accepted owner=46-3-object-code-inspector-method-table-name-pool-and-method-bloc by=cr note=reopen_if=a routine that is not a class descriptor has a name ending in .0 in rOBJ

### DW-811: README payload table: the @iris-mcp/admin and @iris-mcp/data rows state other bytes than pnpm measure:tools-payload gives
- source: spec-46-4-one-vocabulary-for-the-two-inspection-tools.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: measured by the 46.4 implement stage; only the tool counts are test-pinned
- 2027-01-01T22:07:15Z status=open owner=46-4-one-vocabulary-for-the-two-inspection-tools by=harvest note=two-way door: re-measure both rows in the 46.4 review
- 2027-01-01T22:56:41Z status=resolved-by:46-4-one-vocabulary-for-the-two-inspection-tools by=cr note=measured 2027-01-01: admin 49,064/17,118/16,478 bytes, data 13,561 x3; both rows and the sentence that used 48,808 moved

### DW-812: README payload table: no test compares its bytes with pnpm measure:tools-payload, so a row goes stale unseen (DW-811 was one case)
- source: spec-46-4-one-vocabulary-for-the-two-inspection-tools.md | severity: low | fix-risk: low | footprint: in-epic
- evidence: story-42-9-doc-claims pins the dev row as text; docs-visibility-roster-sync measures each server and asserts the counts only. The README states this limit.
- 2027-01-01T22:56:41Z status=wontfix-accepted owner=46-4-one-vocabulary-for-the-two-inspection-tools by=cr note=reopen_if=a README payload row differs from pnpm measure:tools-payload at a release

### DW-813: iris_routine_objcode: the method input text says the output is limited to one row and block, and not that an unread method table returns every code routine
- source: spec-46-4-one-vocabulary-for-the-two-inspection-tools.md | severity: low | fix-risk: low | footprint: in-story
- evidence: The description says an unread part comes beside the payload dump, and the answer carries methodReason and each window.
- 2027-01-01T22:56:41Z status=wontfix-accepted owner=46-4-one-vocabulary-for-the-two-inspection-tools by=cr note=reopen_if=a client reports the routines returned with an unread method table as unexpected
