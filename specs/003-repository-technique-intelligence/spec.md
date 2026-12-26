# Feature Specification: AXIMACH Repository and Technique Intelligence

**Feature Branch**: `feat/aximach-technique-intelligence`  
**Created**: 2026-12-11  
**Status**: Partially implemented — source catalogues imported; evidence verification and selective adoption incomplete  
**Input**: User-supplied repository inventory and AXIMACH master prompt requiring open-source-first investigation and useful capability implementation.

## User Scenarios & Testing

### User Story 1 — Search and understand the entire source inventory (Priority: P1)

An AXIMACH engineer can search supplied repositories, UI/UX patterns, visual effects, components, skills and technology candidates with exact provenance and can tell what is verified, only discovered, uninvestigated, incompatible or blocked.

**Independent Test**: Run the design-intelligence summary and manufacturing search commands; inspect record provenance and verify source statuses.

### User Story 2 — Select only suitable reusable capabilities (Priority: P1)

An engineer can find the best compatible open-source or free capability for a real AXIMACH workflow, compare it with what already exists and record the reason to implement, adapt, study, defer or reject it.

**Independent Test**: Choose a sample from each category (UI, motion, VFX, 3D, AI, visualization, device/testing) and trace it from source evidence through a decision and test.

### User Story 3 — Confirm licence and compatibility before reuse (Priority: P1)

The owner can see exact source revision, licence evidence, attribution obligations, dependency impact, compatibility and security/performance risks before any source code is copied or dependency introduced.

**Independent Test**: Audit each source selected for implementation and verify licence/source files at the pinned revision.

## Requirements

- **FR-001**: Keep separate inventories for the 521 master-spec list entries, 984 UI/UX Pro Max records, 157 A–K source-status rows and 441 recovered GitHub technique names.
- **FR-002**: Do not claim that the 2,103 combined structured records represent 2,103 unique techniques.
- **FR-003**: Preserve source repository, pinned URL/revision, canonical name, source category and licence note for every imported record.
- **FR-004**: Distinguish source named, repository found, source reviewed, licence reviewed, capability verified, selected, implemented and tested.
- **FR-005**: Maintain an actionable adoption matrix with AXIMACH target surface, decision, rationale, implementation reference and test evidence.
- **FR-006**: Verify all user-supplied repositories; never mark NOT_INVESTIGATED sources verified based only on a name or prior mention.
- **FR-007**: Prefer open-source/free-first and avoid paid APIs/services without explicit owner approval.
- **FR-008**: Do not install every library. Compare candidates to existing Motion, SVG, Canvas/WebGL, React Flow, ECharts and current component/runtime capabilities first.
- **FR-009**: Respect licence terms and preserve third-party notices/attribution when adapting source.
- **FR-010**: Keep the search CLI and catalogues deterministic and testable.

## Success Criteria

- **SC-001**: Every supplied source has an explicit current evidence status.
- **SC-002**: Every implementation candidate has licence, compatibility and security review before code reuse.
- **SC-003**: Every implemented technique links to a source or an explicit original AXIMACH implementation decision and a test.
- **SC-004**: No paid dependency or service is added without approval.
- **SC-005**: Searches return traceable source paths and do not merge overlapping catalogue counts into unique-technique claims.

## Assumptions

- Existing catalogues and source register are useful baselines but not complete verification.
- User-provided source lists in the governing master prompt remain authoritative inputs.
- Repository licence metadata alone does not prove the licence of every nested component or asset.
