# Tasks: AXIMACH Interactive Experience Lab

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)

## Phase 1: Inventory and Safety
- [ ] T001 [P] [US1] Inventory live Theme Studio and existing showcase examples; identify duplicates.
- [ ] T002 [P] [US2] Inventory implemented motion/VFX/3D components and actual parameter contracts.
- [ ] T003 [P] [US3] Inventory responsive and reduced-motion examples.
- [ ] T004 [US2] Define demo metadata: implementation path, source/licence, capability status, controls, reset and fallback.

## Phase 2: Lab Shell and Core Examples
- [ ] T005 [US1] Add optional Lab navigation through existing AXIMACH routing.
- [ ] T006 [US1] Build live 25-style preview using shared tokens.
- [ ] T007 [US2] Add real component and micro-interaction examples with working controls.
- [ ] T008 [US2] Add VFX/3D examples only after feature 004 contracts exist.

## Phase 3: Device and Accessibility
- [ ] T009 [P] [US3] Add representative responsive preview modes.
- [ ] T010 [P] [US3] Add reduced-motion and low-capability preview modes.
- [ ] T011 [US2] Add reset and close/unmount lifecycle behavior for each preview.

## Phase 4: Validation
- [ ] T012 [US1/US2/US3] Verify every visible control has real behavior and remove inert controls.
- [ ] T013 [US2] Verify no Lab interaction mutates manufacturing records or live preferences accidentally.
- [ ] T014 [US2/US3] Verify lazy-load and hidden-scene pause behavior.
- [ ] T015 [US1/US2/US3] Run convergence against every requirement.