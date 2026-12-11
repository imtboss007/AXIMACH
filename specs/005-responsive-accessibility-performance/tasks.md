# Tasks: AXIMACH Responsive, Accessibility and Performance Quality

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)

## Phase 1: Matrix and Baseline

- [ ] T001 [P] [US1] Map every one of the 22 module routes to its owning workspace, shared shell and route-specific browser selector.
- [ ] T002 [P] [US1] Define desktop, tablet, phone portrait and phone landscape viewport cases in `tests/aximach-browser-smoke.mjs`.
- [ ] T003 [P] [US2] Inventory existing axe-core, keyboard, label and live-region checks by route family.
- [ ] T004 [P] [US3] Record baseline startup/runtime errors, bundle size and optional visual scene cost.

## Phase 2: Responsive and Accessibility

- [ ] T005 [US1] Add geometry assertions for shell, header, first content, drawer, floating dock and page width.
- [ ] T006 [US1] Verify tables, graph workspaces, dialogs, popovers and chart canvases at small viewports.
- [ ] T007 [US2] Add route-family checks for keyboard access, visible focus, accessible names and status announcements.
- [ ] T008 [US2] Verify reduced-motion preference across dashboard, 3D scenes, graph edges and VFX registry.
- [ ] T009 [US1/US2] Correct real mobile/assistive-technology defects in the component or owning CSS, not by lowering thresholds.

## Phase 3: Device and Performance Validation

- [ ] T010 [P] [US3] Run browser performance and asset-loading checks under constrained network conditions.
- [ ] T011 [P] [US3] Run Android 12/API 31 emulator acceptance and record emulator configuration.
- [ ] T012 [US3] Record physical-device checks only when a real device run is available.
- [ ] T013 [US1/US2/US3] Re-run all module route tests and full regression suite after corrections.

## Phase 4: Convergence

- [ ] T014 [US1/US2/US3] Update `docs/RESPONSIVE_DEVICE_MATRIX.md`, `docs/ACCESSIBILITY_AUDIT.md` and `docs/PERFORMANCE_AUDIT.md` with actual latest results.
- [ ] T015 [US1/US2/US3] Run convergence and leave only explicitly accepted, documented blockers.
