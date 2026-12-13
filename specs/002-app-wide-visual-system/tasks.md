# Tasks: AXIMACH Application-Wide Visual System

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)

## Phase 1: Audit and Token Contract

- [x] T001 [P] [US1] Inventory every route/workspace component and its CSS entry point for the 22 module workspaces.
- [ ] T002 [P] [US2] Inventory hard-coded semantic status/process/relationship colours without changing them.
- [x] T003 [US1] Define the shared style token contract using `src/aximachThemeStudio.ts` and `src/visualExperience.mjs`.
- [x] T004 [US1] Add regression assertions that every style resolves and the root preference survives route navigation.

## Phase 2: Shared Components

- [x] T005 [P] [US1] Apply tokens to shared module headers, page titles, action groups and breadcrumbs.
- [ ] T006 [P] [US1] Apply tokens to cards, panels, metric tiles, tables and data-dense rows.
- [ ] T007 [P] [US1] Apply consistent focus, hover, pressed, disabled, error and success states to shared controls.
- [ ] T008 [US2] Preserve process category, quality, finance and workflow status semantics through explicit semantic tokens.

## Phase 3: Workspace Rollout

- [ ] T009 [US1] Migrate Companies, Factories, Vendors and capability workspaces.
- [ ] T010 [US1] Migrate RFQ, Sales, Purchase Orders, Components and BOM workspaces.
- [ ] T011 [US1] Migrate Production, Shop Floor, Route Flow, Process Map and Manufacturing Universe.
- [ ] T012 [US1] Migrate Quality, Inventory, Dispatch, Costing, Finance, Reports and Admin workspaces.
- [x] T013 [US1/US2] Validate chart, graph and 3D surfaces retain semantic palettes and readable labels.

## Phase 4: Validation and Convergence

- [ ] T014 [P] [US1] Capture a style matrix for all 25 presets across representative form, table, graph, chart and mobile surfaces.
- [ ] T015 [US2] Run full functional and browser regression suite after each workspace group.
- [ ] T016 [US1] Fix all contrast, overflow, clipping, focus and visual hierarchy defects found in screenshots.
- [ ] T017 [US1/US2] Run Spec Kit convergence against every FR and SC; append residual tasks.


## Phase 5: Bounded Record Browsing

- [ ] T018 [US1] Apply contained scrolling to large directory lists and table registers while preserving access to every saved record and keeping table headings visible.
- [ ] T019 [US1] Add regression assertions for contained list/table scrolling and short-viewport behavior; validate theme and module regressions.
