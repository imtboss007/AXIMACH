# Tasks: AXIMACH Dashboard Visual System and 19 UX Principles

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md)  
**Status convention**: A checked implementation task means the corresponding code/artifact is present. Validation tasks remain open until actually executed on the current head.

## Phase 1: Existing Implementation Baseline

- [X] T001 [US1] Preserve the existing 25 design-style IDs and token definitions in `src/visualExperience.mjs`.
- [X] T002 [US1] Preserve the 25 dashboard style selectors and scoped treatment rules in `src/interactive-dashboard.css`.
- [X] T003 [US1] Reuse the existing Theme Studio preference and design-style picker through `src/ThemeStudio.tsx`, `src/aximachThemeStudio.ts` and `src/App.tsx`.
- [X] T004 [US2] Reuse `src/visuals/NumberTicker.tsx` for dashboard KPI values and retain its reduced-motion behavior.
- [X] T005 [US2] Keep the dashboard's 19 UX-principle mapping in `docs/DASHBOARD_DESIGN_STYLES_AND_19_UX_PRINCIPLES.md`.
- [X] T006 [US3] Apply document-root density, workspace-width and control-size presentation preferences in `src/App.tsx`.
- [X] T007 [US3] Raise touch-first mobile command-deck actions to a 44px target in `src/aximach-visual-fixes.css`.
- [X] T008 [US1/US2] Update KPI motion regression assertions to validate the shared NumberTicker in `tests/aximach-react-flow-workspaces.test.mjs`, `tests/aximach-theme-studio.test.mjs` and `tests/aximach-universal-module-experience.test.mjs`.

## Phase 1B: Main Dashboard Creative Composition

- [X] T020 [US1/US2] Put the existing branch-aware `OperationsAtlas` on the Main Dashboard Overview and keep it scoped to the selected saved purchase-order line.
- [X] T021 [US1/US3] Replace the KPI cockpit with the AXIMACH Fieldbook: four perspective destinations, six common workspace links, All Modules, compact selected-order route, one focus inspector, searchable operation ledger and recorded interventions. No generic title hero or dashboard-only 3D action.
- [X] T022 [US2/US4] Add Playwright coverage for first-viewport route visibility, job-line identity, explicit route links, stage focus, route lenses, responsive contained scrolling and touch sizing in `tests/aximach-browser-smoke.mjs`.
- [X] T023 [US1/US4] Record the Fieldbook art direction, source-derived UX laws, saved-record boundaries, retained navigation options and rejected generic dashboard patterns in `docs/DASHBOARD_DESIGN_STYLES_AND_19_UX_PRINCIPLES.md`.

## Phase 2: Current-Head Validation

- [ ] T009 [P] [US1] Run `npm run test:visual-experience` and verify all 25 styles and unique primary accents.
- [ ] T010 [P] [US2] Run targeted regression tests for dashboard/theme/motion behavior and ensure no obsolete `MetricNumber` assertion remains.
- [ ] T011 [US3] Run `npm run test:browser`; verify the mobile Fieldbook navigation, six common workspaces, compact order route, Command Centre and viewport geometry at the required viewport sizes.
- [ ] T012 [US4] Run `npm run test:functional` and diagnose every remaining manufacturing/module regression without weakening assertions.
- [ ] T013 [US1] Capture and inspect screenshots for all 25 dashboard style states; correct indistinguishable, missing or over-red treatments.
- [ ] T014 [US2] Verify the 19 principles against their actual behavior, keyboard/touch interaction and reduced-motion behavior.
- [ ] T015 [US4] Inspect latest-head GitHub Actions jobs for build, browser, Windows, Android and Android-emulator conclusions; update this task list only from actual results.

## Phase 3: Completion and Convergence

- [ ] T016 [P] [US3] Re-run browser acceptance at 390×844 and 412×660 after any mobile CSS correction.
- [ ] T017 [US2] Verify screen-reader output for job-line identity, selected stage, sync state, exceptions and completed states; remove duplicate announcement paths.
- [ ] T018 [US4] Confirm manufacturing schema, stable IDs, data calculations, navigation context and permissions remain unchanged.
- [ ] T019 [US1/US2/US3] Run a Spec Kit convergence review against every FR and SC in `spec.md`; append any missing work before declaring the feature complete.

## Dependencies

- Phase 1 tasks document work already present in the branch.
- Phase 2 is required before the feature can be marked validated.
- Phase 3 depends on passing Phase 2 checks and any corrective implementation tasks.
- App-wide style propagation is out of scope here and is specified in `specs/002-app-wide-visual-system/`.
