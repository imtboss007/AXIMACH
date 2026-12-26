# AXIMACH Constitution

**Status:** Proposed for owner review; not yet ratified.

## Core Principles

### I. Manufacturing Truth and Data Preservation

AXIMACH is an operational manufacturing system, not a visual demo. Preserve existing manufacturing records, stable IDs, business rules, permissions, tenant/company scope, APIs, route relationships, calculations and audit semantics. Never fabricate production quantities, machine telemetry, quality readings, inventory balances, delivery status, costs, approvals or AI results. Any presentation-only change must remain separate from persisted manufacturing data unless a dedicated data specification approves a schema change.

### II. Brownfield-First, Incremental Engineering

Work in the existing `imtboss007/AXIMACH` application. Inspect actual code and tests before changing them. Extend or reuse current components, design tokens, Motion, SVG, Canvas/WebGL, React Flow, ECharts and existing platform bridges when suitable. Do not create a replacement app, parallel demo, duplicate animation runtime or needless dependency. Keep changes reviewable, reversible and independently testable.

### III. Evidence-First Repository and Technique Intelligence

Treat user-supplied repositories, the recovered 441-name catalogue, the 521 original master-spec entries, the 984 UI/UX Pro Max records and the 157-row A–K register as distinct source sets. Do not combine overlapping records into claims of unique techniques. Record source URL, pinned revision, capability, maintenance, licence evidence, compatibility, security implications, AXIMACH target surface, decision and test evidence. Repository discovery is not implementation; metadata is not a complete licence review. Use free/open-source options first and require explicit approval for paid dependencies or services.

### IV. Manufacturing-Appropriate Visual Quality

Visual choices must improve hierarchy, comprehension, precision, confidence or task completion. Keep the 25 named design languages genuinely distinguishable through coherent palettes, type, spacing, shape, density, surfaces, states and responsive behavior. Avoid an accidental single-colour treatment across every style. Apply expressive portfolio effects only where they serve an actual workflow, onboarding or optional showcase; protect dense operational screens from decorative clutter.

### V. Accessibility and Multi-Input Parity

Design for keyboard, mouse, touch and assistive technology. Preserve semantic controls, visible focus, meaningful labels, non-colour status cues, announcements for changing values and appropriate contrast. Respect OS reduced-motion preferences over application settings. Treat touch target size, safe areas, viewport resizing, virtual keyboards, orientation and scrolling as functional requirements, not polish.

### VI. Performance and Progressive Enhancement

Prefer transform/opacity animation and bounded work. Lazy-load expensive scenes, shaders and media. Detect device capability and fall back safely when GPU, WebGL/WebGPU, memory, browser APIs or network support is insufficient. Every animation must be interruptible and cleaned up. Do not add permanent render loops, artificial waits or high-cost effects to ordinary data-entry screens.

### VII. Explicit Experience Controls and Honest States

Expose meaningful enable/disable, intensity, duration, easing, speed, direction and quality settings where an effect needs them. Provide reset and reduced-motion behavior. Do not render inert controls. Label synthetic showcase data and mock integrations clearly. Distinguish implemented, tested, reviewed, merged and deployed states; never call an item complete solely because it is catalogued or documented.

### VIII. Test-First Quality and Regression Protection

Use existing test frameworks and CI conventions. Add or update regression tests for each changed behavior. Validate important module routes, responsive geometry, keyboard/touch interaction, screen-reader behavior, reduced motion, runtime errors, build/package paths and performance-sensitive surfaces. Fix failures rather than weakening acceptance assertions. A check is passed only when the relevant run actually completes successfully.

### IX. Security, Licensing and User Control

Do not bypass authentication, authorisation, tenant boundaries, input validation, data validation, user approval or audit requirements. Avoid unsafe dynamic code execution and uncontrolled HTML injection. Verify licence and attribution obligations before copying code. Do not introduce credentials, external telemetry, paid services or autonomous external actions without approval.

### X. Traceable Delivery and Release Authority

Every substantial change must link to its specification, plan, task, source decision and test evidence. Implement in bounded slices with clear checkpoints and convergence. Keep pull requests reviewable. Do not merge, publish a release, alter production services or deploy without the owner's explicit instruction.

## Engineering Constraints

- Preserve the existing React/TypeScript/Vite application and its current build, Electron, Capacitor and Android packaging paths.
- Evaluate current dependencies and project architecture before choosing any new library.
- Do not install every catalogue item; select the strongest compatible implementation per task.
- Keep manufacturing schemas, APIs, IDs, permissions and route semantics unchanged unless a separately approved specification explicitly requires a change.
- Use synthetic data only in clearly labelled demos and automated fixtures.
- Do not assume emulator evidence proves physical-device compatibility.

## Development Workflow

1. Establish a code and CI baseline in the existing repository.
2. Create a bounded feature specification using the Spec Kit templates.
3. Clarify scope, invariants, measurable acceptance scenarios and exclusions.
4. Plan against actual repository architecture, dependencies, licences and tests.
5. Generate dependency-ordered tasks with exact file paths.
6. Analyze specification/plan/task consistency before implementation.
7. Implement a small task batch; run focused tests.
8. Run browser, accessibility, responsive and packaging checks appropriate to the change.
9. Converge by adding traceable tasks for remaining gaps; repeat until no required work remains.
10. Report evidence and residual risks; do not merge or deploy without approval.

## Governance

This proposed constitution governs Spec Kit planning and analysis once ratified. It complements, and does not replace, the standing AXIMACH master creative-engineering specification and source registers. Where a task's scope is unclear, preserve existing behavior and record the uncertainty rather than inventing product behavior. Amendments must be versioned and explained; a principle must not be silently removed.

**Version:** 0.1.0 (proposed draft)  
**Ratified:** Pending owner review  
**Last amended:** 2026-12-11
