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


## Additional source verification — VoiceStudio, HyperFrames and Hallmark

**Verification date:** 9 December 2026. Exact upstream branches and commits are pinned in the Master Source Register.

- **VoiceStudio:** the user-supplied `VoiceStudio-Labs/VoiceStudio` README explicitly states development moved to `debpalash/VoiceStudio`. The canonical repository is a local AI voice studio with voice cloning, voice design, dubbing, dictation, transcription and narration. Its root and Electron workspace identify `AGPL-3.0-only`; its package manager is Bun. Decision: research reference only; no AXIMACH code reuse or embedded dependency.
- **HyperFrames:** the repository describes an HTML/CSS/JavaScript/media-to-MP4 rendering framework with CLI/Studio/SDK workflows. GitHub metadata reports Apache-2.0. The README advertises Node.js `>=22.19`, while AXIMACH declares `>=20.18.0`; decision: separate optional media tool, not a production app dependency.
- **Hallmark:** a MIT-licensed design skill for coding-agent environments. Its inspected skill describes project pre-flight, 50 visual themes, Floor/Reflex/Finish review gates, content/wiring preservation and a responsive `sloplint` browser audit. The render audit needs Puppeteer Core and Chrome; AXIMACH already has Playwright. Decision: reference and selective QA checklist only, not runtime installation.

The 441-name repository-derived catalogue remains pinned to its four source commits. Its exact component/effect names and file URLs are imported as data; the adoption matrix records which patterns were adapted, already present, candidate, showcase-only or deferred. The KPI numeric spring is the one new named catalogue adaptation in the live dashboard.

## 11 Dec 2026 — Original prompt recovery and source audit extension

The exact governing source was recovered from `docs/MASTER_UI_UX_VFX_MOTION_CREATIVE_ENGINEERING_SPEC.md`, not reconstructed from a shortened prompt. Its Section 2 contains the user's original A–K register (157 entries) and Sections 3–10 contain 521 explicit list entries.

- `docs/design-intelligence/SOURCE_REPOSITORY_AUDIT.md` preserves the original A–K register, source evidence, licence decisions and compatibility decisions.
- `data/design-intelligence/source-repository-status.csv` tracks 159 rows: 38 VERIFIED (36 in the original 157-entry A–K set plus two supplemental PowerSync records), 13 REPO_FOUND_ONLY, 3 NOT_VERIFIED_OFFICIAL and 105 NOT_INVESTIGATED. The original 157-entry subset therefore reconciles to 36 / 13 / 3 / 105.
- `data/design-intelligence/aximach-master-spec-index.csv` indexes all 521 explicit design/motion/VFX/visualisation/AI/responsive/device/performance/accessibility/security entries with source-line provenance.
- The earlier recovered GitHub design/component catalogue is now found and imported: 460 source occurrences from four supplied repositories, deduplicated to 441 unique names. See `data/design-intelligence/recovered-github-techniques-441.csv` and `docs/RECOVERED_GITHUB_DESIGN_TECHNIQUE_CATALOG.md`. It is a source-derived catalogue of named components/effects/patterns, not 441 separate academic principles.
- UI/UX Pro Max MIT catalogues have been imported and are searchable; its 984 records are separate from the original AXIMACH prompt.
- The 441-name GitHub design-technique catalogue from four named source repos is imported and searchable, with a separate 441-row AXIMACH adoption matrix. The combined search engine contains 2,103 mixed records (521 master spec +984 UI/UX Pro Max +157 source status +441 recovered components), not 2,103 unique techniques.
- The actual AXIMACH stack is React 19, TypeScript, Vite, Motion, ECharts, XYFlow, Capacitor and Electron. Tailwind and Three/R3F/Drei are not dependencies in the current package manifest.

Not all 157 A–K entries have been individually investigated. The machine-readable status file is the current audit boundary.
