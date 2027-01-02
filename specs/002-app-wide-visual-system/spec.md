# Feature Specification: AXIMACH Application-Wide Visual System

**Feature Branch**: `feat/aximach-app-wide-visual-system`  
**Created**: 2026-12-11  
**Status**: Planned  
**Input**: Standing AXIMACH master creative-engineering prompt; requirement to apply the chosen visual system consistently beyond the main dashboard.

## User Scenarios & Testing

### User Story 1 — Apply the selected design language consistently across modules (Priority: P1)

A user chooses a style once in Theme Studio and sees a coherent, adapted expression across the 22 AXIMACH module workspaces, without each module inventing a separate palette or component language.

**Why this priority**: The dashboard alone is insufficient; the overall product must feel like one system.

**Independent Test**: Select each style, visit representative module routes and inspect shared tokens, typography, panel surfaces, controls, statuses and responsive layout.

**Acceptance Scenarios**:
1. **Given** a saved style, **When** the user opens Companies, Purchase Orders, Components, Production, Quality, Inventory, Dispatch and other modules, **Then** shared tokens and controls reflect the style.
2. **Given** a style with expressive surfaces, **When** it is applied to inspection, costing or data-entry, **Then** data remains legible and the effect is appropriately restrained.
3. **Given** a light/dark theme change, **When** the style remains selected, **Then** contrast and theme surfaces adapt without losing the design language.

### User Story 2 — Retain semantic manufacturing colours and data density (Priority: P1)

Users can distinguish process categories, exceptions, completion, quality holds, finance status and other operational states. Presentation style must not redefine domain meanings.

**Independent Test**: Compare the same saved record set in all styles and confirm that labels, icons, status names, process palette and numeric values retain meaning.

**Acceptance Scenarios**:
1. **Given** a quality hold or overdue operation, **When** styles change, **Then** its semantic state remains clear and is not confused with decorative accent.
2. **Given** data-dense tables, **When** the style is applied, **Then** tabular values, units, row selection and filters remain readable and operable.
3. **Given** an unknown style identifier, **When** a module loads, **Then** the documented fallback is used.

## Edge Cases

- Legacy screens with hard-coded colours must be discovered, not globally overridden blindly.
- Charts and graph relationship colours may have semantic palettes separate from style accents.
- High contrast and accessibility modes must override decorative surface choices where required.
- Dense/long tables, nested forms, popovers and graph workspaces must not overflow.
- A module lazy-load or startup error must retain usable fallback styling and navigation.

## Requirements

- **FR-001**: The existing 25 presets MUST propagate through a single shared token contract to all 22 module workspaces.
- **FR-002**: Each module MUST adapt its layout and density to its function; style consistency MUST NOT mean identical geometry.
- **FR-003**: Semantic status/process/relationship colours MUST remain distinct from decorative theme accents.
- **FR-004**: Every shared control MUST have consistent focus, disabled, loading, error and success states.
- **FR-005**: No module may create a duplicate theme store or hard-code one universal accent as the entire product palette.
- **FR-006**: Existing record data, IDs, APIs, tenant scope, authorization and navigation MUST remain unchanged.
- **FR-007**: Global tokens MUST work in light, dark, custom, high-contrast and reduced-motion settings.
- **FR-008**: Modules MUST remain usable when a visual enhancement or theme-specific CSS feature is unsupported.

## Success Criteria

- **SC-001**: All 22 module workspaces consume the same verified global style token contract.
- **SC-002**: A style review matrix covers all 25 styles across representative dense, form, graph, chart and mobile surfaces.
- **SC-003**: No regression in process category colours, status meanings, financial values or graph relationship types.
- **SC-004**: No horizontal overflow or unreadable content in supported module viewport tests.
- **SC-005**: Theme selection persists and is applied consistently after navigation and reload.

## Assumptions

- Existing Theme Studio is the single source of style preference.
- Existing module workspaces and shared CSS remain the source of application structure.
- Module-specific layout should remain differentiated according to task and data density.
