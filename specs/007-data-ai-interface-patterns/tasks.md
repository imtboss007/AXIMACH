# Tasks: AXIMACH Data Visualisation and AI-Native Interface Patterns

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)

## Phase 1: Evidence and Contracts
- [ ] T001 [P] [US1] Inventory existing charts/reports and record their data source, period, units and calculation basis.
- [ ] T002 [P] [US2] Inventory backend/connector workflows and exact available states.
- [ ] T003 [US3] Map authorization, tenant scope, user approval and audit requirements for candidate actions.
- [ ] T004 [US2] Define a typed agent/tool status model only for states backed by a real integration.

## Phase 2: Data and Agent Surfaces
- [ ] T005 [US1] Improve chart source labels, time range, units, accessible summary and empty/error states.
- [ ] T006 [US2] Build read-only agent activity, tool status and workflow history components.
- [ ] T007 [US3] Add approval checkpoints only for existing authorized operations.
- [ ] T008 [US2] Add error, cancellation, retry and partial-result states.

## Phase 3: Security and Validation
- [ ] T009 [P] [US1] Add chart-data and calculation regression tests.
- [ ] T010 [P] [US2] Add browser tests for all status branches.
- [ ] T011 [US3] Run server authorization, tenant-scope and audit tests for action surfaces.
- [ ] T012 [US1/US2/US3] Verify no fabricated telemetry, private reasoning exposure, arbitrary code injection or unapproved paid provider.
- [ ] T013 [US1/US2/US3] Run convergence against every feature requirement.