# Tasks: AXIMACH Motion, VFX and Spatial Capability Platform

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)

## Phase 1: Capability Audit

- [ ] T001 [P] [US1] Inventory current Motion helpers, motion preferences and duplicate interaction implementations in `src/experience/` and dashboard/module components.
- [ ] T002 [P] [US2] Audit active/experimental effects in `src/experience/vfxRegistry.ts` and `src/experience/experience.css`.
- [ ] T003 [P] [US3] Map existing 3D, Canvas/WebGL, shader and graph surfaces with lifecycle and data-source references.

## Phase 2: Shared Contracts

- [ ] T004 [US1] Define capability IDs, supported parameter schema, defaults, ownership and lifecycle in `src/experience/`.
- [ ] T005 [US1] Implement common reduced-motion, visibility and interruptible cleanup behavior using the existing Motion runtime.
- [ ] T006 [US2] Add device-quality detection and low-capability fallbacks without requiring WebGPU.
- [ ] T007 [US2] Ensure each effect is genuinely enabled/disabled and has working reset/quality controls where exposed.

## Phase 3: Selected Implementations

- [ ] T008 [US1] Consolidate shared button, tab, dialog, selection and progress feedback patterns.
- [ ] T009 [US2] Implement only source-verified effects with clear manufacturing or Experience Lab value.
- [ ] T010 [US3] Improve selected existing 3D/graph surfaces using actual records/geometry and preserve route relationships.
- [ ] T011 [US2/US3] Add lazy-loading, pause-on-hidden and WebGL failure fallback for expensive scenes.

## Phase 4: Validation

- [ ] T012 [P] [US1] Test interruption, reduced motion, focus and cleanup in Node/Playwright tests.
- [ ] T013 [P] [US2] Measure representative low-end and high-end viewport performance and record the method.
- [ ] T014 [US3] Re-run 3D Command Centre, process scene and manufacturing graph browser/Android acceptance.
- [ ] T015 [US1/US2/US3] Converge remaining tasks against all feature requirements and success criteria.


## Phase 5: Owner-supplied effect references

- [ ] T016 [P] [US2] Inspect and define the actual visual behaviour of Action spiral, Dynamic hand, Infinite gallery, Zero gravity, 3D environment and Dust hologram from the owner screenshots and identifiable source references; record uncertainty where a label is ambiguous.
- [ ] T017 [US2] Record one evidence-backed IMPLEMENT / DEFER / REJECT decision for each of the six effects in the capability/source register; do not claim catalogue presence as implementation.
- [ ] T018 [US2] Add working, opt-in Experience Lab previews only for effects approved by T017; connect real intensity/quality/reset controls and reduced-motion/static fallback.
- [ ] T019 [US2] Validate mobile GPU/CPU cost, pause-on-hidden, interruption, cleanup and WebGL-unavailable behaviour for each active preview.
