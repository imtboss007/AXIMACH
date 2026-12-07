# Repository Verification Report

**Scope:** AXIMACH feature branch `fix/adaptive-manufacturing-graph-routing`  
**Repository:** `imtboss007/AXIMACH`  
**Assessment date:** 7 December 2026

## Verified target project

The current project is a React 19 + TypeScript + Vite frontend with Capacitor Android and Electron Windows packaging. The current package manifest includes Motion, ECharts, Zod, React Flow (`@xyflow/react`), Lucide, Tabler, ExcelJS, PptxGenJS and Playwright. AXIMACH uses custom CSS and its own theme/token model; Tailwind is not configured.

The application already has 22 module IDs enforced by the navigation catalogue test. Existing manufacturing master data, route records, relationship definitions, inventory and costing models remain the canonical business layer. This initiative adds visual-experience capability around those systems; it does not replace them.

## Repository inventory provenance

The existing 111-entry audit is retained under:
- `docs/audits/111-entry-inventory-part-01.csv`
- `docs/audits/111-entry-inventory-part-02.csv`
- `docs/audits/111-entry-inventory-part-03.csv`
- `docs/audits/README-111-entry-inventory.md`

The workbook-derived counts (98 full reviews, 2 partial reviews, 4 not reviewed; 13 selected, 14 conditional, 77 not selected; 5 integrated, 1 partially integrated, 98 not integrated) are historical source-workbook snapshot values. They are not represented as a fresh, current verification of all 111 entries. The inventory also carries forward old status values that may be superseded by the current source tree.

The new virtualization supplement is recorded in `docs/audits/supplemental-virtualization-sources.csv`; it reports GitHub metadata checks for ten supplied URLs. Those checks do not establish runtime compatibility or full licence clearance.

## Directly verified current implementation

| Area | Evidence in current tree | Status |
|---|---|---|
| Theme Studio | `src/ThemeStudio.tsx`, `src/aximachThemeStudio.ts` | Implemented |
| 25 design-language IDs | `src/visualExperience.mjs`, type declarations and Theme Studio | Implemented; shared-surface CSS treatments expanded |
| Motion preferences | `src/experience/ExperienceRuntime.tsx`, preferences and presets | Implemented |
| VFX registry | `src/experience/vfxRegistry.ts` | Active CSS effects + explicitly gated planned descriptors |
| Interactive Experience Lab | `src/experience/ExperienceShowcase.tsx` | Implemented preview surface inside Theme Studio |
| Existing custom WebGL | `src/AXIMACHWebGLSphere.tsx`, process-universe scene files | Existing implementation retained |
| Graphs | `@xyflow/react` and current graph workspaces | Implemented |
| Charts | ECharts dependency and analytics workspaces | Implemented |
| Browser test | Playwright | Existing CI test |
| Runtime AI framework | CopilotKit/A2UI/Vercel AI SDK not installed | Not implemented |
| React Three Fiber / Drei | Not in package manifest | Not adopted |
| GSAP | Not in package manifest | Not adopted |

## Source-verification policy

The source inventory includes repositories, component registries, design skills, protocols, data services, commercial products and virtualization projects. Those are not interchangeable runtime libraries. The 111-row register remains the working index; ambiguous names, paid components, non-commercial data terms, unclear path-level licensing and incompatible host requirements remain blocked until individually resolved.

Do not infer current maintenance, licence, commercial use rights or actual capability from a project name or a README summary. Before source reuse, check the exact URL, path-level licence, notices, commit/tag, dependencies, security history and commercial/data terms.

## Current verification boundary

This report directly confirms AXIMACH's current source and feature files. It does not claim a complete fresh 2026 inspection of every external candidate. The CI workflow is the authority for tests on each commit; a pending run is not a pass. Physical-device, iOS/Safari and deployed-production checks remain separate evidence requirements.
