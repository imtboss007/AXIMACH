# Feature Specification: AXIMACH Interactive Experience Lab

**Feature Branch**: `feat/aximach-experience-lab`  
**Created**: 2026-12-11  
**Status**: Planned  
**Input**: The master prompt's request for a dedicated, real, interactive UI/UX, motion, VFX, 3D, generative and accessibility showcase inside the existing AXIMACH application.

## User Scenarios & Testing

### User Story 1 — Explore and compare design styles (Priority: P1)

A user can preview the 25 design languages in a dedicated, optional space without altering live manufacturing records or accidental production preferences.

### User Story 2 — Inspect actual component, motion and VFX behavior (Priority: P2)

A user can enable and configure real effects/components and see their name, purpose, controls, reset behavior and reduced-motion fallback.

### User Story 3 — Compare device and accessibility behavior (Priority: P2)

A user can switch responsive previews and accessibility settings to understand how each implemented capability behaves.

**Independent Test**: Every visible control changes a real preview/configuration or is removed; no inert controls or static mockups are labelled interactive.

### User Story 4 — Explore expressive navigation patterns (Priority: P2)

A user can inspect accessible, responsive examples of the ten owner-supplied navigation patterns: Morphing navigation, Top morphing navigation, Layered drawer, Right side drawer, Bottom morphing navigation, Serif side drawer, Diagonal full screen, Minimal top morph, Page drop navigation and Push-down drawer. Each is a real preview or explicitly labelled reference candidate, not an inert card.

### User Story 5 — Review service-section design references (Priority: P2)

A user can review the ten named website references in the permanent visual-reference extension and compare attributable service taxonomy, layout, storytelling, navigation, proof and responsive patterns without copying protected assets or assuming an ambiguous site identity.

**Independent Test**: Every reference has a URL/identity status and page-level evidence; ambiguous identities remain unresolved. Each implemented navigation example supports keyboard/touch, focus restoration, Escape/back, reduced motion and mobile safe areas.

## Requirements

- **FR-001**: The Lab MUST live inside the existing AXIMACH application and navigation architecture.
- **FR-002**: Each example MUST reference an actual implemented component/effect and a repository source or implementation path.
- **FR-003**: Every demo MUST have a useful explanation, real controls, reset and responsive treatment.
- **FR-004**: Motion/VFX previews MUST support reduced-motion and capability fallback.
- **FR-005**: Synthetic data MUST be visibly labelled and MUST NOT mutate manufacturing records.
- **FR-006**: Heavy scenes MUST be lazy-loaded and paused when not visible.
- **FR-007**: Unimplemented catalogue entries MUST be labelled as candidates/reference, not presented as working demos.
- **FR-008**: The Lab MUST NOT replace existing module pages or block operational workflows.
- **FR-009**: The ten owner-supplied navigation patterns MUST be inventoried and receive an IMPLEMENT / REFERENCE-ONLY / DEFER / REJECT decision.
- **FR-010**: Any navigation pattern shown as interactive MUST have a real, accessible interaction, close/back behaviour, focus management, responsive geometry and reduced-motion fallback.
- **FR-011**: The ten owner-supplied website references MUST be preserved with identity/URL verification status; ambiguous names MUST NOT be silently mapped to unrelated websites.
- **FR-012**: Website inspiration MUST be extracted as attributable design patterns and not copied wholesale; no protected images, copy, fonts, code or branding may be reused without rights review.
- **FR-013**: Navigation previews MUST NOT replace or interfere with existing AXIMACH routes, command rail, mobile navigation, module state or manufacturing record context.

## Success Criteria

- **SC-001**: Every displayed interactive control has a tested behavior.
- **SC-002**: Every demo links to its actual component or source provenance.
- **SC-003**: Disabled/reduced-motion and low-capability states work.
- **SC-004**: The Lab can be opened/closed without changing manufacturing data or losing module navigation.
- **SC-005**: All ten navigation patterns have a documented suitability decision and every active preview passes keyboard, touch, screen-reader, reduced-motion and responsive checks.
- **SC-006**: All ten website names are preserved with evidence-backed identity status; ambiguity is explicit and no unverified reference is described as inspected.
- **SC-007**: The Lab keeps reference-only/unimplemented entries visibly distinct from working demonstrations.

## Assumptions

- Build after shared token and capability registry contracts are stable.
- Use the existing Experience/Theme Studio surface where suitable instead of creating a second theme preference model.
