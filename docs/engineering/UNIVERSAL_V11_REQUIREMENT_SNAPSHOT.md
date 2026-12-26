# Universal Master Prompt V11 — Initial Requirement Snapshot

**Audit date:** 2026-12-23  
**Target:** `imtboss007/AXIMACH`  
**Working branch:** `feat/aximach-creative-technique-intelligence`  
**PR:** [#34](https://github.com/imtboss007/AXIMACH/pull/34) — open, draft, not merged  
**Snapshot head before this document:** `d2c2da6df5031835aa946e38f1e728efddb14a79`

> This is an initial V11 delta and execution snapshot, not a completion certificate. The older `MASTER_REQUIREMENT_REGISTER.md` is a V8 baseline and remains historically intact. V11 adds and restructures a substantial catalogue. Source-level and technique-level leaf indexing, licence review and app-wide validation remain open.

## 1. Status rules

Use the exact V11 vocabulary: EXISTING AND WORKING; EXISTING BUT DEFECTIVE; PARTIALLY IMPLEMENTED; MISSING; AVAILABLE IN EXISTING DEPENDENCY; AVAILABLE FROM EXTERNAL SOURCE; SELECTED FOR IMPLEMENTATION; IMPLEMENTED; TESTED AND PASSED; FAILED; BLOCKED; NOT APPLICABLE; NOT SUITABLE; NOT INVESTIGATED.

A source being named in V11 is not proof that it was investigated. A source or visual technique being catalogued is not implementation. An implementation commit is not proof of passing CI.

## 2. V11 section-level requirement index

| ID | V11 section | Assessment | Evidence / remaining work |
|---|---|---|---|
| V11-01 | Ultimate mission and execution lifecycle | PARTIALLY IMPLEMENTED | Actual repository inspection and scoped code/test changes performed. Full discover-to-deliver lifecycle is not complete. |
| V11-02 | Universal repository adaptation | PARTIALLY IMPLEMENTED | Applied to existing AXIMACH; no universal audit of all project surfaces. |
| V11-03 | Zero-omission requirement | PARTIALLY IMPLEMENTED | This 72-section snapshot is created. Complete subsection, named-source and named-technique leaf index remains open. |
| V11-04 | Evidence-based selection rule | PARTIALLY IMPLEMENTED | Existing stack reused; no blanket installation. All V11 candidates not yet compared. |
| V11-05 | Actual repository inspection | PARTIALLY IMPLEMENTED | Repository, branch, PR, commit, key docs, relevant graph renderer, tests and Actions inspected. Full application inventory remains open. |
| V11-06 | Large-repository inspection and hang prevention | EXISTING AND WORKING | Targeted file/range retrieval and symbol-focused inspection used; no whole-repository dump. Local clone was unavailable in this runtime. |
| V11-07 | Repository change protection | EXISTING AND WORKING | Changes made only on the existing feature branch. No force-push, merge, deployment or release. |
| V11-08 | Virtualisation, OS and device testing catalogue | NOT INVESTIGATED | Candidate names retained in V11; no source-by-source identity, licence or compatibility review in this batch. |
| V11-09 | AI coding agents and development workflows | NOT INVESTIGATED | No real coding-agent worker was launched or claimed. Source verification remains open. |
| V11-10 | UI libraries and component references | PARTIALLY IMPLEMENTED | Existing React/Motion/XYFlow stack retained; complete supplied-library comparison and licence review not done. |
| V11-11 | AI-native interfaces and agent protocols | NOT INVESTIGATED | No full protocol/source comparison in this batch. |
| V11-12 | Frontend architecture, data, state and testing | PARTIALLY IMPLEMENTED | Existing React, XYFlow, ECharts and test stack inspected at relevant points; no full dependency/architecture audit. |
| V11-13 | Research, search, crawling and browser automation | NOT INVESTIGATED | Catalogue entries have not been individually checked. |
| V11-14 | API, MCP and backend sources | NOT INVESTIGATED | No source-by-source implementation or compatibility verification. |
| V11-15 | AI agent frameworks | NOT INVESTIGATED | No framework was installed or executed. |
| V11-16 | AI memory and knowledge | NOT INVESTIGATED | No candidate integration was selected. |
| V11-17 | Model and inference technologies | NOT INVESTIGATED | Hardware, model licensing and hosting-cost matrix not completed. |
| V11-18 | Document and data intelligence | NOT INVESTIGATED | No parser/OCR bake-off or integration. |
| V11-19 | Automation and workflow | NOT INVESTIGATED | Existing product automation workflows not comprehensively mapped to these candidates. |
| V11-20 | Analytics and business intelligence | PARTIALLY IMPLEMENTED | Existing dashboard/analytics surfaces are present; listed platforms and sources not assessed individually. |
| V11-21 | Developer tools and additional systems | NOT INVESTIGATED | Long candidate list not source-verified in this batch. |
| V11-22 | Additional product and creative sources | NOT INVESTIGATED | Exact identities, current maintenance and licences not reviewed item-by-item. |
| V11-23 | Source verification and licensing | PARTIALLY IMPLEMENTED | Existing dependency audit run inspected. Full catalogue licence and maintenance matrix remains open. |
| V11-24 | UX concepts, navigation and interaction references | PARTIALLY IMPLEMENTED | Existing dashboard and workspace interactions retained; no 18-concept plus navigation-pattern screen-by-screen audit. |
| V11-25 | Nine usability laws | PARTIALLY IMPLEMENTED | Existing dashboard has UX-principle work; each law is not yet evidenced across relevant user journeys. |
| V11-26 | Anti-AI-slop warning signs | PARTIALLY IMPLEMENTED | Deterministic anti-slop audit step passed in Run #7248. This does not establish a full app-wide creative review. |
| V11-27 | Additional visual techniques | NOT INVESTIGATED | No per-technique application and validation record in this batch. |
| V11-28 | Advanced preloader concepts | PARTIALLY IMPLEMENTED | Existing loading/skeleton states are present; the seven concepts were not individually audited. |
| V11-29 | Advanced visual experience references | NOT INVESTIGATED | No per-reference implementation or suitability review. |
| V11-30 | Motion and interaction principles | PARTIALLY IMPLEMENTED | Existing Motion/CSS interactions and reduced-motion handling are present; all 19 principles not independently verified. |
| V11-31 | Ten interactive visual experiences | NOT INVESTIGATED | No concept-by-concept selection, prototype or performance validation. |
| V11-32 | Twenty-five design-language presets | PARTIALLY IMPLEMENTED | AXIMACH already contains dashboard visual presets; exact cross-module and per-device acceptance remains open. |
| V11-33 | Motion graphics and VFX library | NOT INVESTIGATED | Catalogue not reviewed technique-by-technique; no blanket effects added. |
| V11-34 | Background design and transformation engine | PARTIALLY IMPLEMENTED | Existing theme/background treatments retained; full surface inventory not performed. |
| V11-35 | Card geometry and surface engine | PARTIALLY IMPLEMENTED | Existing bespoke cards and graph nodes retained; no app-wide geometry audit. |
| V11-36 | Interactive shapes, icons and controls | PARTIALLY IMPLEMENTED | Existing controls and source tests inspected; full state/device/keyboard audit remains open. |
| V11-37 | Advanced colour engineering | PARTIALLY IMPLEMENTED | Theme tokens and semantic colours exist; complete contrast and colour-space validation remains open. |
| V11-38 | Graphic design and composition | PARTIALLY IMPLEMENTED | Industrial/technical visual identity exists; no full visual inventory in this batch. |
| V11-39 | Motion for backgrounds, cards, shapes and icons | PARTIALLY IMPLEMENTED | Existing motion system reused; all listed motion patterns not separately tested. |
| V11-40 | VFX and shader engineering | NOT INVESTIGATED | No shader catalogue review or device performance test. |
| V11-41 | Creative Experience Lab | PARTIALLY IMPLEMENTED | Existing experience-related code/docs are present; complete feature and control audit not performed. |
| V11-42 | Data visualisation and technical interfaces | PARTIALLY IMPLEMENTED | React Flow manufacturing graphs and route relationships inspected. Full chart, export, A-series and accessibility audit remains open. |
| V11-43 | AI-native and generative interfaces | NOT INVESTIGATED | No production AI-native UI integration or security review in this batch. |
| V11-44 | Modular architecture | PARTIALLY IMPLEMENTED | Existing reusable graph and visual systems reused; no full architecture simplification review. |
| V11-45 | Open-source AI applications and automation | NOT INVESTIGATED | No per-product comparison or self-hosting assessment. |
| V11-46 | Open-source replacement and cost engine | NOT INVESTIGATED | No complete feature/licence/hosting/model cost comparison. |
| V11-47 | Multi-agent orchestration engine | BLOCKED | No separate coding-agent runtime/worker was available for actual launch in this execution. Simulated roles are not reported as agents. |
| V11-48 | Specialist agent responsibilities | BLOCKED | Roles are useful planning boundaries, but no worker assignments were launched. |
| V11-49 | Parallel execution and safe integration | NOT APPLICABLE | No parallel agent sessions or worker branches were used in this bounded repair. |
| V11-50 | Execution speed and concurrency | EXISTING AND WORKING | Work was batched and targeted; no uncontrolled agent or dependency operations. |
| V11-51 | Responsive desktop and mobile engineering | PARTIALLY IMPLEMENTED | Browser and Android acceptance workflows exist. Latest-head browser/emulator acceptance is not yet passed. |
| V11-52 | Performance | PARTIALLY IMPLEMENTED | Existing lazy loading, virtualisation and motion safeguards exist; no controlled current performance profile was run. |
| V11-53 | Accessibility | PARTIALLY IMPLEMENTED | axe-core setup and UI state checks exist; no complete WCAG conformance audit or certification. |
| V11-54 | Security | FAILED | Latest exact-head dependency audit failed: 18 vulnerabilities (6 moderate, 12 high). Breaking-major fixes were not forced. |
| V11-55 | Automated testing | FAILED | New connector parser regression test passed. Full manufacturing/module suite failed 2 of 676 tests (674 passed); both failures are in server-side tooling/fixture reservation tests. |
| V11-56 | GitHub Actions | PARTIALLY IMPLEMENTED | Run #7248 inspected. Security and manufacturing tests failed; web build and Windows/Android jobs were still running at this snapshot. |
| V11-57 | Seven workstreams | PARTIALLY IMPLEMENTED | Workstreams mapped, but this batch chiefly handled graph geometry and test alignment. |
| V11-58 | Required documentation | PARTIALLY IMPLEMENTED | Existing V8 register and engineering reports exist; this V11 snapshot is added. The complete proposed document set is not all present or current. |
| V11-59 | Requirement traceability | PARTIALLY IMPLEMENTED | Section-level index added. Leaf-level status, implementation location, owner, test and evidence links remain incomplete. |
| V11-60 | Conditional SaaS launch/discovery register | NOT APPLICABLE | No current launch/listing campaign was requested for this engineering repair. Revisit only for an approved go-to-market task. |
| V11-61 | GitHub Spec Kit | PARTIALLY IMPLEMENTED | Existing spec templates and project specifications are present; no full Spec Kit CLI lifecycle executed in this batch. |
| V11-62 | AXIVESTRA and AXIMACH continuity | EXISTING AND WORKING | AXIMACH repository and existing PR #34 reused. AXIVESTRA was not modified. |
| V11-63 | Four priority levels | EXISTING AND WORKING | P0 connector overlay and P1 mobile drawer test contract addressed before visual enhancements. |
| V11-64 | Complete 20-phase execution sequence | PARTIALLY IMPLEMENTED | Relevant repository inspection, diagnosis, implementation and validation phases completed; full sequence remains open. |
| V11-65 | Final acceptance conditions | FAILED | Complete acceptance not met: dependency audit and module suite failed; browser/package jobs were pending at last inspection. |
| V11-66 | Final project report | PARTIALLY IMPLEMENTED | This register records repository, branch, PR and latest known head; full project report remains open. |
| V11-67 | Requirement coverage report | PARTIALLY IMPLEMENTED | Section-level status table added; comprehensive leaf totals are not yet known. |
| V11-68 | Source intelligence report | NOT INVESTIGATED | Supplied source catalogue has not been verified item-by-item in this batch. |
| V11-69 | Actual capability counts | NOT INVESTIGATED | No complete deduplicated capability count can be responsibly reported yet. |
| V11-70 | Implementation report | IMPLEMENTED | Three scoped file changes were committed: edge path bounds parser, regression test, and browser smoke drawer geometry. |
| V11-71 | Testing report | PARTIALLY IMPLEMENTED | Exact-head CI evidence recorded below; current run is not green. |
| V11-72 | Delivery report | PARTIALLY IMPLEMENTED | Commits are on the existing feature branch; PR remains open/draft. No merge/deployment. |

## 3. Actual changes in this V11 batch

| Commit | File | Change |
|---|---|---|
| `ceddee74a2af3ce208a40b935d2612eba9a7f784` | `src/ManufacturingRelationshipEdge.tsx` | Corrected the SVG coordinate regex. The previous double-escaped digit pattern matched no coordinates, causing bounds to fall back to endpoints and omit Bezier control points. |
| `ddbc2fb54b645a8ed8fe727c1a10d961e42bd697` | `tests/aximach-adaptive-graph-geometry.test.mjs` | Added a regression test for the actual source regex and a Bezier path whose control points extend beyond its endpoints. |
| `d2c2da6df5031835aa946e38f1e728efddb14a79` | `tests/aximach-browser-smoke.mjs` | Replaced the obsolete full-width drawer expectation with checks for the implemented bounded off-canvas drawer and outside backdrop layering. |

No production dependency was added. No new repository or branch was created. No merge, deployment or release was performed.

## 4. Exact-head test evidence

**Observed PR head:** `d2c2da6df5031835aa946e38f1e728efddb14a79`  
**Workflow:** AXIMACH build and packages, Run #7248, ID `51242337286`

- New regression test `manufacturing connector overlay parser includes all routed Bezier control points`: **PASSED**.
- Browser smoke source-level drawer contract test: **PASSED** in the manufacturing/module regression suite.
- Manufacturing/module regression suite: **FAILED**, 674 passed / 2 failed out of 676. Failures were:
  - `server/tenant-scope.test.mjs:196` — production operations tooling/fixture compatibility reservation.
  - `server/tenant-scope.test.mjs:204` — overlapping tooling/fixture reservation.
  These are not graph-renderer tests; their root cause was not diagnosed in this batch.
- Dependency security audit: **FAILED**, 18 vulnerabilities (6 moderate, 12 high). Some available fixes require breaking major upgrades to Electron, Capacitor CLI or ExcelJS. No force upgrade was applied.
- Web type-check/build, browser smoke, Windows installer and Android APK jobs were still in progress at the last inspection. No pass is claimed for those jobs.
- Physical-device acceptance is not claimed.

## 5. Outstanding P0/P1 work

1. Complete exact-head web build, browser visual inspection, Android emulator and Windows installer acceptance.
2. Inspect the actual main dashboard screenshot and confirm that every expected factory cell connector/arrow is visible at relevant desktop and mobile zoom levels. Existing Factory graph tests on previous heads are not current-head proof.
3. Diagnose the two failing server-side tooling/fixture reservation tests without weakening test coverage.
4. Review the 18 dependency advisories and create a compatibility-tested upgrade plan for breaking majors.
5. Expand the V11 leaf register to cover every subsection, named source, named technique and conditional requirement; record evidence and explicit reasons for rejected/not-applicable items.
6. Refresh the V8 historical register or cross-link it after the V11 leaf-level audit is complete.

## 6. Completion rule

This file is an honest starting register. Sections marked NOT INVESTIGATED, BLOCKED, PARTIALLY IMPLEMENTED or FAILED must remain open until evidence closes them. Do not convert a research item, source catalogue, test name, pending workflow or documentation row into a claim of implemented and working software.
