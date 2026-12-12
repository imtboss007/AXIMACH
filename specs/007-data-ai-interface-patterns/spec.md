# Feature Specification: AXIMACH Data Visualisation and AI-Native Interface Patterns

**Feature Branch**: `feat/aximach-data-ai-patterns`  
**Created**: 2026-12-11  
**Status**: Planned.

## User Scenarios & Testing

### User Story 1 — Understand real manufacturing data visually (P1)
Users inspect accurate charts, timelines, network and route views with clear source, period, units and calculation basis. **Independent Test**: Trace every tested KPI/chart to a real record set and formula.

### User Story 2 — Observe AI and tool workflow states (P2)
Where a real integration exists, users can see queued/running/approval/success/failure/cancelled states, tool activity and result. **Independent Test**: Exercise every state using actual connector responses or labelled test fixtures.

### User Story 3 — Approve consequential actions explicitly (P1)
Users explicitly approve any sensitive external action or data mutation; unapproved actions remain unavailable and auditable. **Independent Test**: Verify server authorization, client confirmation and audit record.

## Requirements
- **FR-001**: Visualizations MUST use real saved data or clearly labelled synthetic fixtures.
- **FR-002**: Charts/reports MUST identify source, period, units and calculation basis where applicable.
- **FR-003**: Agent/tool interfaces MUST distinguish queued, running, awaiting approval, succeeded, failed and cancelled states.
- **FR-004**: Tool execution and external actions MUST preserve authorization, validation, tenant scope and explicit user consent.
- **FR-005**: Generated UI MUST use controlled components; no arbitrary executable code or uncontrolled HTML injection.
- **FR-006**: Consequential operations MUST have explicit, auditable approval gates.
- **FR-007**: Errors, retries, cancellations and partial results MUST be shown honestly.
- **FR-008**: No paid AI API/service without owner approval.
- **FR-009**: Reuse existing ECharts, React Flow and structured UI components before adding new visualization libraries.
- **FR-010**: Show user-appropriate tool/status information; do not expose private reasoning or hidden internal execution traces.

## Success Criteria
- **SC-001**: Every KPI/chart is traceable to source data and a calculation.
- **SC-002**: Every consequential tool action has explicit approval and a failure state.
- **SC-003**: No synthetic demo state is presented as live manufacturing telemetry.
- **SC-004**: No unapproved paid API/service/runtime is introduced.
- **SC-005**: Existing auth, tenant scope, validation and audit semantics remain intact.

## Assumptions
This is a UI pattern capability, not a new AI backend. Actual backend/connector capabilities determine which states are live; all other states must be labelled test/demo content.