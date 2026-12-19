# Tasks: AXIMACH Repository and Technique Intelligence

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)

## Phase 1: Catalogue Integrity

- [X] T001 [US1] Import the recovered 441 distinct names from 460 source occurrences into `data/design-intelligence/recovered-github-techniques-441.csv`.
- [X] T002 [US1] Preserve the separate 521 master-spec entries, 984 UI/UX Pro Max records and 157 original A–K entries; keep two later PowerSync successor rows separately identified in the 159-row current register.
- [X] T003 [US1] Add the initial per-technique adoption matrix at `data/design-intelligence/recovered-technique-adoption-matrix.csv`.
- [X] T004 [US1] Add deterministic summary, manufacturing-surface search and regression tests in `scripts/aximach-design-intelligence.mjs` and `tests/aximach-design-intelligence.test.mjs`.

## Phase 2: Evidence Verification

- [x] T005 [P] [US1] Reconcile source counts and source statuses across all four source sets without double-counting.
- [ ] T006 [P] [US3] Verify each supplied repository's canonical URL, default branch and pinned revision.
- [ ] T007 [P] [US3] Inspect exact licence files and attribution/asset terms for every candidate considered for reuse.
- [ ] T008 [P] [US3] Record maintenance, language, framework, dependencies, security and compatibility evidence.
- [ ] T009 [US1] Resolve all 105 currently NOT_INVESTIGATED original A–K status rows before any overall source-completion claim.
- [ ] T010 [US1] Reconcile the 111-entry legacy inventory and supplemental source URLs with the 157-row A–K register and report unresolved duplicates/aliases.

## Phase 3: Adoption Decisions

- [ ] T011 [US2] Add implementation-grade decision fields: target workflow, existing equivalent, selected alternative, reason, exact destination file and acceptance test.
- [ ] T012 [US2] Compare each high-value pattern against existing Motion, SVG, Canvas/WebGL, React Flow, ECharts and AXIMACH shared components.
- [ ] T013 [US2] Reject or defer decorative, costly, duplicate, incompatible or license-blocked candidates with explicit rationale.
- [ ] T014 [US2] Select a bounded P1 batch for actual code implementation and move it into the appropriate feature task list.

## Phase 4: Audit and Convergence

- [ ] T015 [P] [US1] Run `npm run test:design-intelligence` after data changes.
- [ ] T016 [US3] Update `docs/MASTER_SOURCE_REGISTER.md`, `docs/REPOSITORY_VERIFICATION_REPORT.md` and `THIRD_PARTY_NOTICES.md` with evidence only.
- [ ] T017 [US1/US2/US3] Run convergence and ensure no source is labelled implemented without code and test evidence.
