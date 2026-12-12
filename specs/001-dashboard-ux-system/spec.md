# Feature Specification: AXIMACH Dashboard Visual System and 19 UX Principles

**Feature Branch**: `feat/aximach-creative-technique-intelligence`  
**Created**: 2026-12-11  
**Status**: In progress — implementation exists in PR #34; acceptance is not yet green  
**Input**: Existing AXIMACH master creative-engineering prompt and the owner's instruction to finish the actual implementation in the existing AXIMACH application.

## User Scenarios & Testing

### User Story 1 — Switch among 25 coherent dashboard design languages (Priority: P1)

A manufacturing user can select any of the 25 named AXIMACH design languages from the existing Theme Studio, preview it on the live dashboard, apply it and return to a neutral or previous style. Every style must be recognisably distinct without sacrificing readable metrics, status semantics, hierarchy or operational speed.

**Why this priority**: The owner's immediate feedback is that styles appear incomplete or visually too similar and some surfaces appear overwhelmingly red. The dashboard is the first surface to validate the visual system.

**Independent Test**: On the live dashboard, cycle all 25 presets. Check the rendered root attribute, token values, key component treatments, contrast and screenshot. Reload and confirm the applied style remains selected.

**Acceptance Scenarios**:
1. **Given** the dashboard is open, **When** a user applies any named style, **Then** the live dashboard reflects the matching palette, typography, surface, border, radius, density and interaction treatment.
2. **Given** all presets, **When** primary accents are inspected, **Then** all 25 are distinct and the default/industrial treatment is not unintentionally replaced by one global red accent.
3. **Given** a style preview is cancelled, **When** the user returns to the dashboard, **Then** the previously applied theme remains intact.
4. **Given** light, dark and custom application themes, **When** a design language is selected, **Then** readable text and status meanings remain valid.

### User Story 2 — Use the 19 documented UX and motion principles appropriately (Priority: P1)

The user receives clear, immediate feedback for route-stage selection, work-queue entry, route-lens changes, focus/hover, progress, completion and exceptions. Supporting dashboard metrics may animate where useful. Motion is restrained, interruptible and controlled; OS reduced-motion preference always wins.

**Why this priority**: The prompt explicitly names 19 principles and requires them to be implemented, not merely listed. Motion must aid operational understanding rather than decorate every screen.

**Independent Test**: Exercise each mapped principle on the dashboard with keyboard, mouse and touch. Repeat with application Reduced mode and OS `prefers-reduced-motion`.

**Acceptance Scenarios**:
1. **Given** a numeric metric changes in a supporting dashboard view, **When** the update is displayed, **Then** the existing shared NumberTicker is reused, the value is announced accessibly and no duplicate ticker implementation is introduced; the Overview is not filled with a KPI tile strip.
2. **Given** an operation is selected from the ledger or traveller, **When** selection changes, **Then** the same job line's saved route and single focus inspector update coherently and immediately, and transitions are skipped safely in reduced-motion mode.
3. **Given** the user changes a traveller lens, motion mode or the OS requests reduced motion, **When** the dashboard renders, **Then** no required action is delayed or made inaccessible.
4. **Given** an operation completes or is an exception, **When** status is displayed, **Then** the state is conveyed by text/icon and not colour alone.

### User Story 3 — Use the dashboard on phone and desktop (Priority: P1)

A phone user receives a proper mobile layout, readable content, accessible touch targets and no horizontal page overflow. Desktop layout remains stable and navigable.

**Independent Test**: Run the existing Playwright smoke route at 390×844 and 412×660 and on the desktop viewport, then inspect screenshots and geometry.

**Acceptance Scenarios**:
1. **Given** a 390px-wide phone viewport, **When** the dashboard and navigation are used, **Then** the page does not overflow horizontally and visible primary controls meet the project's 44px minimum target.
2. **Given** a reduced-height phone viewport, **When** the dashboard loads, **Then** the masthead, traveller lenses, route stages and intervention list remain reachable and do not collide; horizontal route overflow stays inside the route lane.
3. **Given** a keyboard-only user, **When** they navigate dashboard controls, **Then** focus remains visible and all actions can be completed without a pointer.

### User Story 4 — Preserve manufacturing behavior while improving the interface (Priority: P1)

The dashboard remains a concise overview of actual AXIMACH data and navigates to the same manufacturing records and modules. Visual enhancements do not alter record IDs, schemas, calculations, access boundaries or route relationships.

**Independent Test**: Run the existing manufacturing regression suite and verify module navigation and saved operation context before/after the dashboard change.

**Acceptance Scenarios**:
1. **Given** existing manufacturing records, **When** the dashboard is restyled, **Then** values and navigation contexts are unchanged.
2. **Given** a visual or motion feature fails to initialize, **When** the workspace loads, **Then** essential dashboard data and controls remain usable.

## Edge Cases

- Unknown or stale design-style identifiers fall back to the documented Industrial Engineering default.
- Theme Studio preview, cancel, apply and reset do not race or write duplicate preference stores.
- Empty, zero, large and rapidly changing numeric KPI values remain readable and accurate.
- Reduced motion, unavailable View Transitions API, low-power device and a browser without optional visual APIs use static fallbacks.
- Touch input has no hover dependency; small viewport and safe-area insets do not hide controls.
- Long company, component, vendor and operation names wrap without overlapping adjacent values.
- If a visual effect fails, no manufacturing workflow or navigation is blocked.

## Requirements

### Functional Requirements

- **FR-001**: The dashboard MUST expose all 25 named design languages from the existing Theme Studio.
- **FR-002**: Each design language MUST have a distinct, valid primary accent and coherent secondary/tertiary palette, typography, radius, border, density, shadow and component treatment.
- **FR-003**: The dashboard MUST use the existing saved theme preference as its source of truth; no parallel theme store may be introduced.
- **FR-004**: The dashboard MUST visibly distinguish the 19 principles listed in `docs/DASHBOARD_DESIGN_STYLES_AND_19_UX_PRINCIPLES.md` through actual appropriate behavior or an explicit suitability decision.
- **FR-005**: KPI animation MUST reuse the existing accessible `src/visuals/NumberTicker.tsx` and MUST NOT announce duplicate visual text to screen readers.
- **FR-006**: Motion MUST be bounded, interruptible and responsive to application and OS reduced-motion preferences.
- **FR-007**: Exception and completed states MUST use readable text/icon semantics in addition to colour.
- **FR-008**: Primary mobile controls MUST meet the existing 44px touch-target requirement.
- **FR-009**: The dashboard MUST retain existing manufacturing data calculations, navigation callbacks and selected-operation context.
- **FR-010**: All implementation and acceptance code MUST reuse the existing project toolchain unless research justifies a new dependency and the owner approves it.
- **FR-011**: The Main Dashboard Overview MUST lead with the existing branch-aware Operations Atlas for the selected saved purchase-order line. Only saved operation stages, branches and explicit route relationships may be shown; visual order MUST NOT imply an unsaved dependency.
- **FR-012**: Selecting an operation from the traveller or work ledger MUST synchronize one focus inspector for that same saved job line. Route logic, schedule and resource lenses MUST preserve source records, planned/actual date distinction and missing-data states; duplicate selected-operation cards, generic KPI strips and pseudo-process navigation paths MUST NOT be reintroduced.
- **FR-013**: The Overview MUST retain four perspectives, the All Modules directory route and six direct common-workspace routes. It MUST NOT add a generic hero masthead or a duplicate dashboard-only 3D Command Centre action; the 3D workspace remains available through application navigation.

### Key Entities

- **DesignStylePreset**: Existing style identifier, label, palette and presentation tokens.
- **DashboardExperiencePreference**: Existing persisted view, density, background and motion mode.
- **ManufacturingKPI**: A supporting-view metric derived from active manufacturing records; it is not a new persisted record and is not the primary Overview composition.
- **OperationSelection**: Existing operation ID and associated navigation context.

## Success Criteria

- **SC-001**: All 25 style identifiers resolve to complete tokens and unique primary accents.
- **SC-002**: All 19 named principles have a code/evidence mapping or an explicit documented suitability decision.
- **SC-003**: Dashboard smoke tests pass at 390×844, 412×660 and the desktop viewport without horizontal overflow or overlapping primary controls.
- **SC-004**: Keyboard, screen-reader announcement and reduced-motion checks pass for changed controls.
- **SC-005**: Existing manufacturing regression tests pass; no manufacturing data schema or stable identifier changes are introduced.
- **SC-006**: Latest-head web build, browser acceptance and relevant package workflows complete successfully before the slice is declared validated.
- **SC-007**: The Overview traveller shows only the selected PO line's saved operations, branch names and explicit relationship records, with no invented dependency links.
- **SC-008**: Selecting any visible traveller stage updates the same operation inspector; planned and actual schedule windows remain separate, missing dates remain missing and mobile route scrolling does not expand the page width.
- **SC-009**: The Overview presents four perspectives, six common workspace shortcuts and All Modules at desktop and 412×660 / 390×844 phone sizes; every primary shortcut remains at least 44px high, without a repeated dashboard hero or 3D CTA.

## Assumptions

- The current Theme Studio remains the single theme editor and preference store.
- Existing React/TypeScript/Vite, Motion and Playwright infrastructure remains the preferred stack.
- A physical Android device test is not implied by browser viewport or emulator results.
- This feature is the first bounded slice; applying styles to all 22 module workspaces is specified separately in feature 002.
