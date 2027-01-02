# Implementation Plan: AXIMACH Data Visualisation and AI-Native Interface Patterns

**Branch**: `feat/aximach-data-ai-patterns` | **Date**: 2026-12-11 | **Spec**: [spec.md](./spec.md)

## Summary
Extend existing ECharts, React Flow and structured workspaces with traceable visualizations and controlled AI/tool status surfaces. Do not create a new provider integration or autonomous execution privilege as part of the UI work.

## Technical Context
- **Language/Version**: Existing TypeScript, React and Node.
- **Primary Dependencies**: Existing ECharts, React Flow, Zod, current backend/connector contracts.
- **Storage**: Existing domain records and audit/event contracts; no new persistence until separately specified.
- **Testing**: Node functional, Playwright, server integration and tenant-scope tests.
- **Target Platform**: Web, Electron and Android.
- **Project Type**: Existing multi-platform manufacturing app.
- **Performance Goals**: Lazy-load high-cardinality charts and avoid uncontrolled dynamic code.
- **Constraints**: Data truth, human approval, existing authorization; no new paid AI service without approval.

## Constitution Check
PASS with conditions: no fabricated telemetry, arbitrary generated code or bypass of authorization and user consent.

## Project Structure
- Existing visualization surfaces: `src/ProductionStatusChart.tsx`, graph and route workspaces.
- Existing validation/API contracts under `src/` and `server/`.
- New status UI only after confirming actual backend states and permissions.

## Phases
1. Map visualizations to data source, period, units and calculation.
2. Define truthful agent/tool status contract.
3. Implement read-only status surfaces first.
4. Add approval UI only where an authorized action endpoint already exists.
5. Validate tenant scope, audit trail, error handling and accessibility.