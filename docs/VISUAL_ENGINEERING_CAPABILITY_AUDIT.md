# AXIMACH Visual Engineering & Capability Audit

**Project:** AXIMACH Manufacturing OS  
**Target:** Existing repository and PR #34 only  
**Audit evidence:** Live source files on `feat/aximach-creative-technique-intelligence`, owner-supplied dashboard captures in this conversation, the checked-in source/adoption registers, and GitHub Actions evidence recorded below.  
**Purpose:** Apply the universal creative-engineering brief as an evidence-led implementation programme. This report does not convert reference names into implemented features.

## 1. Executive findings

The three newly supplied Android captures show the actual AXIMACH dashboard, not design examples to copy. They show a low-contrast **Manufacturing workspaces** heading, a long route section, stage cards with only a portion of the next card visible, a route detail area that lengthens the page, and selected-stage details competing with the route for mobile space.

The target application is already a substantial manufacturing product. It is not a blank dashboard and should not be replaced. The current stack already contains reusable motion, graph, chart, theme, icon and 3D capabilities. The correct approach is to improve the existing AXIMACH command surface and use the dedicated Route Flow/Manufacturing Universe workspaces for richer whole-graph work.

The current implementation batch addresses four directly evidenced problems:

- Industrial Engineering text in a dark shell was receiving dark paper-style ink.
- The mobile route strip was too wide for a useful two-stage view.
- The selected-operation inspector was inside an overflow-clipping Atlas and was not a true viewport-level mobile drawer.
- The saved relationship summary occupied permanent page height and did not expose a quick breakdown by recorded relationship type.

No manufacturing records, relationship IDs, dates, vendor assignments, machine assignments or telemetry are created by this visual work.

## 2. Actual source inventory counts

Counts below are calculated from the current checked-in CSVs. They describe source-register rows and evidence levels; they are not implementation counts.

### 2.1 A–K source register

| Measure | Actual count | Meaning |
|---|---:|---|
| Source-register rows | 159 | Mixed repositories, frameworks, services, tools, applications and references |
| Rows with an explicit GitHub URL | 49 | URL-bearing rows, including duplicates and one supplied path that returns 404 |
| Distinct explicit owner/repository URL targets | 34 | Normalised URL targets, not all verified repositories |
| Unique GitHub repository targets with VERIFIED rows | 11 | Distinct URL-backed repositories marked VERIFIED in the register |
| Rows without an explicit GitHub URL | 110 | Names/services/references requiring additional identity resolution |
| Rows marked VERIFIED | 38 | Includes duplicate source rows and non-repository entries; not a count of 38 unique repositories |
| Rows marked REPO_FOUND_ONLY | 13 | Repository/package identity found, but licence or full compatibility acceptance remains incomplete |
| Rows marked NOT_VERIFIED_OFFICIAL | 3 | Exact official source identity unresolved or supplied URL not found |
| Rows marked NOT_INVESTIGATED | 105 | Still outstanding |

License-status counts in the same 159 rows: **NOT_CHECKED 107**, **UNVERIFIED 14**, **MIT 24**, **Apache-2.0 11**, **MIT + Commons Clause 2**, and **CC BY 4.0 attribution required 1**. These are register labels, not a legal opinion. A repository/package licence does not automatically clear every vendored file, plugin, asset or commercial use case.

The 34 URL targets are not 34 verified repositories. The register includes repeated entries for the same upstream, missing official paths and entries that are tools or reference collections rather than repositories. The 11 URL-backed verified repositories are distinct from the 38 VERIFIED rows, which also include duplicates/non-repository references. Separate fully normalised counts of all unique frameworks, libraries, commercial services and reference collections remain in progress.

### 2.2 Additional source verification batch

The latest evidence review reconciled the most AXIMACH-relevant frontend sources:

| Source | Verified evidence | AXIMACH decision |
|---|---|---|
| xyflow / React Flow | Official `xyflow/xyflow` repo and MIT licence verified; its current `@xyflow/react` package is the node-based editor/flowchart package | Already installed as `@xyflow/react ^13.0.2` and used by Route Flow. Existing equivalent; no new dependency. |
| React Three Fiber | Official `pmndrs/react-three-fiber`, MIT; current v9.8.1 package peers on React >=19 <19.4 and Three >=0.156 | React 19 is compatible in principle, but AXIMACH does not directly depend on Three/R3F. Defer until verified CAD geometry or a real 3D workflow needs it. |
| React Three Drei | Official `pmndrs/drei`, MIT; current package peers on R3F ^9, React ^19 and Three >=0.159 | Helper layer without its renderer is not useful. Defer; no install. |
| GSAP | Official `greensock/GSAP` repo/package found. Package metadata declares a “Standard no-charge” licence rather than an SPDX identifier; README says GSAP and bonus plugins are free | Kept as REPO_FOUND_ONLY / UNVERIFIED for licence review. Existing Motion v14 covers AXIMACH's current animation needs; no duplicate animation engine. |
| TanStack Table | Official `TanStack/table`, MIT; headless React datagrid package | Potential future datagrid option. Existing table/register UI suffices for the current workflow; not installed. |
| TanStack Virtual | Official `TanStack/virtual`, MIT; React virtual scrolling package | Defer until measured list size/render pressure requires virtualization; not installed. |
| Dexie.js | Official `dexie/Dexie.js`, Apache-2.0; IndexedDB wrapper README verified | Suitable IndexedDB abstraction, including browser/Electron/Capacitor. AXIMACH retains its existing local/server data adapter; no storage migration. |
| Vitest | Official `vitest-dev/vitest`, MIT; Vite-native runner README verified | AXIMACH already uses Node test suites and Playwright in CI; no second test runner added. |
| PowerSync supplied path | Exact `powersync-ja/powersync` URL returns GitHub 404 | Marked NOT_VERIFIED_OFFICIAL; not silently substituted. |
| PowerSync official JS SDK successor | `powersync-ja/powersync-js`, Apache-2.0 package; README describes client-side SQLite synchronised with a backend and SDKs for web/React/React Native/Node | Recorded separately as entry 158. Not integrated; would alter the storage/offline-sync architecture and require backend/security review. |
| PowerSync official Service successor | `powersync-ja/powersync-service`, Apache-2.0 package; README describes the backend sync service and public Docker image | Recorded separately as entry 159. Not integrated; service deployment/database operations are outside this visual change. |

The two PowerSync successor repositories are separate evidence entries, not proof that the originally supplied `powersync-ja/powersync` path exists. PowerSync client/server code has Apache-2.0 package declarations; no PowerSync Cloud service or paid hosted dependency is selected.

### 2.3 Recovered technique/adoption register

| Measure | Actual count |
|---|---:|
| Rows in `recovered-technique-adoption-matrix.csv` | 441 |
| Distinct normalised names in those rows | 441 |
| Duplicate normalised names in that matrix | 0 |

These 441 entries are source-derived component/effect/pattern names; they are not 441 design laws and are not 441 AXIMACH implementations. Adoption status:

| Register status | Rows |
|---|---:|
| SHOWCASE_ONLY | 123 |
| WORKFLOW_REVIEW | 113 |
| DEFER_AGENT_APPROVAL | 46 |
| EXISTING_STACK_REVIEW | 45 |
| SELECTIVE_MOTION_REFERENCE | 40 |
| CONTROL_REVIEW | 34 |
| EXISTING_MOTION_REVIEW | 20 |
| EXISTING_EQUIVALENT | 6 |
| EXISTING_SHOWCASE_PREVIEW | 4 |
| SELECTIVE_CANDIDATE | 3 |
| IMPLEMENTED_REUSED_EXISTING | 2 |
| STUDY_ONLY | 1 |
| REJECT_TOUCH_CORE | 1 |
| DEFER_DUPLICATE_NAVIGATION | 1 |
| DEFER_REAL_CAD_ASSET | 1 |
| DEFER_GEO_PROVENANCE | 1 |

The two `IMPLEMENTED_REUSED_EXISTING` rows refer to the same numeric-feedback capability: `number-ticker` and `animated-number` both map to the pre-existing AXIMACH `NumberTicker` implementation. Count that as **one reused capability**, not two separate newly implemented techniques. Its implementation is already wired to saved dashboard values; no fabricated zero-to-value intro is introduced.

### 2.4 Supplied visual-reference material

The existing `AXIMACH_VISUAL_REFERENCE_EXTENSION.md` records the earlier owner-supplied reference collection: ten service-section sites, ten navigation patterns and six named website effects. The current three attachments are separate AXIMACH mobile dashboard evidence. Duplicate screenshots do not increase technique counts.

## 3. Target application capability inventory

### 3.1 Already present in the target

The following capabilities are visible in the branch source and existing tests:

| Capability | Existing implementation | Current role |
|---|---|---|
| Design/theme system | Theme Studio with 25 visual presets and theme tokens | Presentation variants; not 25 different application architectures |
| Motion | Existing `motion` dependency and `useReducedMotion` usage | Stage selection, transitions, hover/press response and disclosure behaviour |
| Iconography | Existing Lucide and Tabler packages | Manufacturing-process, resource and navigation symbols |
| Graph/workflow editing | Existing `@xyflow/react` workspaces | Route Flow, process maps and Manufacturing Universe |
| Charts | Existing Apache ECharts dependency and production chart components | Production and analytics views |
| 3D/spatial | Existing `ProcessScene3D` / WebGL-oriented workspace | Schematic production/workcell presentation; not proof of as-built CAD geometry |
| Numeric feedback | Existing `NumberTicker` | Saved KPI number presentation |
| Testing | Existing TypeScript build, Node tests, Playwright browser tests and GitHub Actions | Regression, navigation, appearance and device checks |
| Mobile packaging | Existing Capacitor Android and Electron Windows packaging | Packaged application delivery |
| Component demonstrations | Existing Theme Studio component gallery with 20 preview families | Working interaction examples inside the design tool |

The source manifest also contains React 19, TypeScript, Vite, Motion, Lucide/Tabler, ECharts, React Flow, Zod, Capacitor, Electron and Playwright. This work does not add a second motion engine, a second graph library or a paid dependency.

### 3.2 Existing but defective/incomplete in the supplied dashboard evidence

1. **Industrial contrast:** the Industrial Engineering preset uses a dark instrument surface, but a later stylesheet applied dark ink to headings and muted copy when the shell appearance was dark.
2. **Route framing:** stage cards were too wide for an efficient phone viewport; the route traveller looked like a partial two-card carousel.
3. **Inspector layout:** the mobile inspector was rendered within an Atlas surface that clips overflow; a fixed-position child inside that subtree was not a dependable viewport-level bottom sheet.
4. **Relationship overview:** the saved-link summary was always visible, increasing page length, and did not show a quick breakdown by the stored relationship types.
5. **Resource provenance:** some machine/vendor details had insufficient distinction between a free-text label, a linked asset record, a missing record and an unassigned value.

### 3.3 Present but not the same as a complete capability

- The Atlas route traveller is an ordered stage selector for the chosen saved branch. It is not a replacement for the full React Flow route graph.
- The full Route Flow workspace already holds richer saved relationship, material-process and transport graph behaviour. The Atlas must link/hand off to that full graph when deep topology work is needed; it must not invent edges to fill a simple sequence rail.
- The Schedule lens shows per-stage recorded planned and actual windows. A scaled Gantt/timeline with date geometry, overlap, zoom and resource lanes is not yet evidenced as complete in the Atlas.
- The Resources lens shows the selected stage's saved machine/vendor context and saved transport legs. It is not a live machine-capacity, utilisation or availability monitor.
- The 3D factory/workcell visualisation is schematic. It is not an exploded view of verified component CAD unless real geometry is linked.

## 4. Selected visual-engineering decisions

| Technique / idea | Decision | AXIMACH placement and reason |
|---|---|---|
| Blueprint grid / restrained technical background | SELECTED | Subtle grid within the route viewport only; helps frame the manufacturing journey without reducing text contrast. |
| Animated stage selection / shared position | EXISTING, RETAIN | Motion-based selection feedback already exists; keep it restrained and reduced-motion aware. |
| Directional dependency connector | SELECTED, EVIDENCE-BASED | Show a directional arrow only if a saved relationship connects the adjacent displayed operations. Sequence-only adjacency gets a neutral marker. |
| Saved relationship type register | SELECTED | A native disclosure keeps link count visible while relationship-type counts stay available on demand. |
| Fixed mobile bottom sheet | SELECTED | Mobile Live Focus is portaled to the dashboard root, outside the Atlas overflow mask, with bounded internal scrolling. |
| Two-stage mobile framing | SELECTED | Reduce card width and connector spacing to show two whole stage cards on narrow phone widths where viewport geometry permits. |
| Frosted/glass surfaces | DEFERRED | Not needed for the industrial command language; translucent effects risk contrast and hierarchy. |
| Liquid/organic morphing, jelly scroll, gravity page | REJECTED FOR CORE | Decorative motion makes operational navigation less predictable and adds no manufacturing value. |
| 90,000-dot particle statue / dust hologram | SHOWCASE-ONLY CANDIDATE | High GPU/memory cost and decorative-only for operations. Requires a separate, optional experience surface and device-quality fallback. |
| Blueprint-to-finished-architecture reveal | DEFERRED | The technical-grid background is not a blueprint morph. A real reveal requires a verified CAD/model pair and a meaningful engineering workflow. |
| Exploded view | DEFERRED UNTIL REAL GEOMETRY | Manufacturing-relevant only when a genuine assembly model/part relationship exists; do not synthesize a fake exploded assembly. |
| Page-road / driving scene | REJECTED FOR CORE | A road metaphor is not an efficient interface for PO-line execution. |
| Flavor spin / bottle spin | NOT APPLICABLE | Consumer product storytelling pattern, not a manufacturing command workflow. |
| Photo tunnel / spiral photo gallery / letter portal | SHOWCASE-ONLY OR REJECTED | Editorial/portfolio effects, not a replacement for searchable PO, operation or inspection data. |
| Infinite gallery | NOT FOR OPERATIONAL DATA | An endless list hides boundaries and makes manufacturing record location difficult. Use explicit paging/virtualisation where data size warrants it. |
| Audio-reactive and WebXR effects | DEFERRED | No current manufacturing workflow or user requirement justifies microphone, audio or XR dependencies. |

No new external runtime library is selected for this batch. The current code uses the project's existing React, Motion, Lucide and CSS primitives.

## 5. Implementation record for this batch

Changes are being applied directly to the existing PR #34 branch:

- Industrial Engineering headings and secondary text now use the local dark-instrument foreground and muted tokens in both light and dark shell appearances.
- The Atlas stage traveller is being tightened for phone framing, with a low-contrast drafting grid confined to its scroll viewport.
- The selected-record inspector has separate desktop and mobile render surfaces. Mobile Focus is portaled to the dashboard root so Atlas overflow does not clip the fixed bottom sheet.
- The mobile bottom sheet has safe-area spacing, a bounded internal scroll region, a real disclosure control and reduced-motion handling.
- The saved relationship register is collapsed by default and groups the selected PO-line relationships by their actual recorded `relationshipType`.
- Resource labels continue to distinguish linked assets, free-text names, missing linked records and unassigned resources. No utilisation, machine telemetry or dates are inferred.
- Browser acceptance is being extended to test the saved relationship type totals, the separate mobile drawer, no page-height growth on drawer expansion, mobile two-stage visibility, touch-target size and Industrial Engineering contrast in both shell appearances.

The complete source history remains in the commit log and PR #34. This report is an index of decisions, not a claim that CI has passed on every latest commit.

## 6. Visual and interaction acceptance still required

The exact current head must pass:

- Contrast checks for **Manufacturing workspaces**, Atlas heading, selected lens, stage metadata and inspector labels in both shell appearances.
- Phone viewport acceptance at 360, 390 and 412 CSS pixels: two complete route stages visible, no document-level horizontal overflow, touch-safe visible controls and a bottom sheet that does not extend page height.
- Tablet and desktop acceptance at 768 and 1440 CSS pixels: desktop inspector remains in the side layout and no horizontal document overflow occurs.
- Schedule and resource lens selection, selected-stage synchronisation, missing-data states and original operation navigation.
- Saved relationship arrow semantics and register totals against the actual selected PO line.
- Reduced-motion behaviour, all 25 Theme Studio presets and the 20 existing component previews.
- Manufacturing/module regression, production web build, Android APK, Android emulator and Windows installer/launch checks.

A queued, failed or still-running job is not a pass. Visual screenshots must be inspected after the relevant browser run completes.

## 7. Outstanding workstreams

| Workstream | Status | Next evidence required |
|---|---|---|
| Main dashboard / Atlas | IN PROGRESS | Latest browser run, screenshot review, refine branch overview and handoff into full route graph |
| Application-wide visual system | PARTIAL | Audit every module surface and theme override; avoid global CSS cascade regressions |
| Repository/source verification | PARTIAL | Resolve 118 uninvestigated rows, licence gaps and mixed source types |
| Motion / VFX / 3D | SELECTIVE | Inventory actual rendered effects; link real CAD geometry before assembly/exploded interactions |
| Responsive / accessibility / performance | IN PROGRESS | Latest viewport matrix, axe, emulator, safe areas, touch, reduced motion and performance evidence |
| Experience Lab | EXISTING, PARTIAL | Verify actual controls and previews; add only demos backed by an implementation |
| Data visualisation / AI interfaces | EXISTING, PARTIAL / DEFERRED | Inspect current ECharts/React Flow use; defer agent protocols until a product workflow and authorised backend exist |

## 8. Non-negotiable reporting rule

A row being named, catalogued or discovered is not an implementation. A source being marked VERIFIED in the register is not proof of legal clearance for every source file. A visual style being present in Theme Studio is not proof that every component is readable under it. A test written is not a test passed. An APK or installer from an earlier commit is not an artifact from the current head.

Maintain these distinct statuses: **named → identity verified → licence reviewed → selected → implemented → rendered → tested → passed**.


## 9. Additional implementation: full-graph handoff and traceability

The compact Atlas intentionally shows the chosen branch in saved sequence order. It must not pretend to be the complete dependency graph. A contextual **Open full route map** action now passes the selected saved operation's company, PO, PO-line, component and operation IDs into the existing `route-flow` module. The Route Flow React Flow canvas is the place to inspect the full saved graph, including alternate/rework paths, parallel lanes, materials, BOM links and transport nodes. The Atlas-to-Route-Flow handoff is now covered by a browser check that the full canvas opens on the exact same PO-line ID and renders saved graph nodes. That check remains pending until the latest GitHub run executes.

### Requirements traceability for the current batch

| Requirement ID | Requirement / evidence | Implementation location | Status before latest-head CI |
|---|---|---|---|
| AXD-VIS-001 | Industrial Engineering headings/metadata readable on dark instrument surfaces in both shell appearances | `src/interactive-dashboard-cockpit.css`; `src/aximach-main-dashboard-design.css` | Implemented; explicit browser check added |
| AXD-VIS-002 | Restrained technical-grid route surface and compact stage geometry | `src/aximach-main-dashboard-design.css` | Implemented; two-card phone assertion added |
| AXD-REL-001 | Distinguish saved relationship arrows from sequence-only adjacency | `src/OperationsAtlas.tsx`, `src/operations-atlas.css` | Implemented; browser assertion added |
| AXD-REL-002 | Collapsible relationship register with counts by actual saved relationship type | `src/OperationsAtlas.tsx`, `src/aximach-main-dashboard-design.css` | Implemented; count-reconciliation browser assertion added |
| AXD-ROUTE-001 | Open the existing full Route Flow graph with selected PO-line context intact | `src/OperationsAtlas.tsx`, `src/InteractiveDashboard.tsx` | Implemented; browser handoff assertion added |
| AXD-MOB-001 | Mobile Live Focus outside Atlas overflow clipping, bounded and internally scrollable | `src/OperationsAtlas.tsx`, `src/aximach-main-dashboard-design.css` | Implemented; browser geometry/page-height assertion added |
| AXD-MOB-002 | Touch-safe Atlas controls and two complete route stages on narrow phones | `src/aximach-main-dashboard-design.css` | Implemented; 360/390/412px assertion added |
| AXD-RES-001 | Separate linked resources, free-text labels, missing records and unassigned values | `src/OperationsAtlas.tsx` | Implemented; browser test rejects machine allocation claims without a saved machine ID |
| AXD-RES-002 | Show PO-line stage counts only from saved machine/vendor IDs; expose saved machine technical specs when present | `src/OperationsAtlas.tsx`, `src/operations-atlas.css` | Implemented; latest resource acceptance queued |
| AXD-SCHED-001 | Show only recorded planned/actual dates and keep missing values missing | `src/OperationsAtlas.tsx`, `src/operations-atlas.css` | Implemented as a horizontal mini-timeline across stage chips plus selected-stage inspector; browser assertions cover missing actual dates |
| AXD-ROUTE-002 | Full graph handoff from compact Atlas preserves the exact PO-line context | `src/OperationsAtlas.tsx`, `src/InteractiveDashboard.tsx` | Implemented; end-to-end browser assertion queued |
| AXD-MOT-001 | Honour reduced-motion preferences for transitions | Existing Motion/`useReducedMotion` code and CSS | Existing capability; new drawer/route changes include reduced-motion fallback |
| AXD-VFX-001 | Do not put heavy particle/3D showcase effects on operational views | Audit decision and existing lazy/optional scene surfaces | Deferred by product-fit/performance decision |

### Current acceptance state

The most recent Actions run associated with the branch head before the additional full-route handoff was still pending when this report was updated. The latest code/test commits then queued a new exact-head run. Therefore the implementation rows above mean **code committed and tests authored**, not that those checks have passed. The latest PR head, run IDs and conclusions must be refreshed from GitHub before a release statement.

## 10. Next implementation priorities

1. Execute the newest browser suite and correct actual contrast, stage-framing, portal, relationship-register or Route Flow handoff failures it reports.
2. Inspect the captured phone screenshots after the new layout; do not infer visual quality from CSS alone.
3. Refine Route Flow graph navigation at phone landscape/portrait and tablet dimensions, preserving saved edges, relationship types, branch origins and transport records.
4. Replace or augment the Atlas Schedule selected-window view with an actual scaled timeline only after reviewing saved date/quantity semantics and testing missing, partial and actual-only date cases.
5. Audit all 22 modules for theme cascade/visual state regressions before any application-wide style changes.
6. Continue source identity/licence work on the 118 rows marked NOT_INVESTIGATED. Do not install extra libraries merely to increase the source count.


### New selected improvements in this batch

- The Schedule lens now presents every stage in a horizontal selector with a compact two-lane planned/actual timeline. Each card uses the same date extent for that PO line. Single recorded dates render as point markers; missing values show “No dates recorded”; reversed ranges are flagged for review. The focused stage still exposes its full saved start/end fields and quantity completion. This is a mini-timeline, not a zoomable resource Gantt.
- The Resources lens shows machine technical specifications only when the linked MachineRecord contains them. Machine/vendor stage counts are derived solely from `machineId` / `vendorId` matches inside the selected PO line. The UI labels them as saved operation references, not capacity, utilisation or availability.
- The Atlas has a route to the existing full React Flow Route Flow workspace, preserving selected context; the mobile command surface remains a compact branch/sequence navigator.

These are source changes and newly authored tests. They remain unverified on the latest exact head until GitHub Actions finishes.


## 11. Final evidence-driven exit and contrast corrections

The visual-regression artifacts from the run on `e9766ade` were inspected, not just counted:

- The Android 12 API 31 artifact confirms a signed `com.aximach.manufacturingos` debug APK, launcher activity and visible application content. Its captured mobile Live Focus bar still showed dark title/action text against the dark instrument surface.
- The browser job confirmed the Route Flow handoff loaded the actual saved graph (53 nodes, 83 of 83 connections) and then failed its exit-control assertion at a 1440px viewport because the control was still in the normal header flow. That assertion had incorrectly required a fixed control on desktop.

Corrections now committed:

- Desktop Route Flow keeps a touch-sized return action in the workspace header.
- Mobile Route Flow uses a separate `document.body` portal control, with a fixed viewport position, safe-area-aware bottom spacing, and a z-index above the global command rail. The in-header action is hidden on phones to avoid duplicate controls.
- Industrial mobile Live Focus now explicitly paints the small label, selected operation name and action with high-contrast instrument colours, including `-webkit-text-fill-color`, rather than relying on inherited button text paint.
- Playwright now checks the desktop header action separately, then switches to a 390×844 phone viewport and verifies the portal action is fixed, touch-safe, above the command rail and actually returns to the dashboard.
- Playwright also computes WCAG contrast from the rendered mobile drawer text colours and panel background for all three visible text roles.

Requirement traceability additions:

| Requirement ID | Requirement | Implementation location | Status before new exact-head CI |
|---|---|---|---|
| AXD-NAV-001 | Desktop Route Flow return remains a visible 44px+ header action | `src/RouteFlowWorkspace.tsx`, `src/aximach-visual-fixes.css` | Implemented; new desktop browser assertion added |
| AXD-NAV-002 | Phone Route Flow return is a portal-level fixed action above command rail | `src/RouteFlowWorkspace.tsx`, `src/aximach-visual-fixes.css` | Implemented; new phone browser assertion added |
| AXD-MOB-003 | Mobile Live Focus text and action remain readable against instrument surface | `src/aximach-main-dashboard-design.css` | Implemented; rendered-colour/text-fill contrast assertion added |

These changes are not marked passed until the Actions run for the latest PR head completes and its browser screenshots are reviewed.


## 12. V7 Section 25 visual-reference implementation inventory

The following counts are verified against the current source files and stylesheet in this branch. They describe local Experience Lab choices; they are not production-wide capability counts.

| Local preview family | Actual choices | Source evidence | Status / boundary |
|---|---:|---|---|
| Background treatments | 15 | `src/experience/AdditionalDesignLab.tsx` option IDs and `src/experience/showcase.css` `.axbg-*` rules | Each choice has a corresponding CSS pseudo-element treatment. The preview is local to the Lab; no claim that all 22 workspaces use these backgrounds. |
| Text treatments | 18 | `textOptions` indices 0–17 and `src/experience/showcase.css` `.axtext-*` rules | All 18 indices have a CSS treatment. Motion remains subject to the OS reduced-motion stylesheet; the user-selectable reduced preview is local to ExperienceShowcase's motion/particle examples. |
| Navigation patterns | 10 | `navOptions` indices 0–9 and `src/experience/showcase.css` `.axnav-*` rules | Ten selectable drawer treatments; all remain isolated previews. They do not replace the production command rail or mobile navigation. |
| Component families | 20 | `src/experience/ComponentGallery.tsx` and `src/experience/showcase.css` `.axcg-*` styles | Local interactive examples, including sheets, drawers, dialogs, toast, menus, popovers, tooltips, navigation, accordion, stepper, segmented controls, toggles, carousel, range, chips, breadcrumbs, skeleton, pagination, badges and empty state. |
| Experience Lab categories | 6 | `src/experience/ExperienceShowcase.tsx` | UI details, motion, VFX, 3D/depth, data views and accessibility. |
| Registered VFX entries | 8 | `src/experience/vfxRegistry.ts` | Five active and three planned. Only active effects can enter the runtime resolver; reduced-motion and low-power gates are enforced. |
| Particle preview | 34 points | `ParticlePreview` in `src/experience/ExperienceShowcase.tsx` | A lightweight 34-point Canvas network preview. It is **not** the 90,000-dot particle sculpture reference. It now obeys the local reduced-motion preview, the OS reduced-motion preference and document visibility. |

### Section 25 concept decisions and actual target fit

| Owner-supplied concept | Current AXIMACH evidence / decision | Status |
|---|---|---|
| Particle scatter — 90,000-dot statue | Existing 34-point Canvas preview is a different, lightweight effect. A 90,000-dot statue would require a separately budgeted, opt-in renderer and target artwork; no current industrial workflow justifies it. | SHOWCASE CANDIDATE; NOT IMPLEMENTED |
| Blueprint reveal | A restrained technical grid exists on the manufacturing route surface. It is not a blueprint-to-finished-architecture morph; that requires a verified CAD/model pair. | GRID EXISTING; REVEAL DEFERRED |
| Gravity page | Whole-page collapse/fall would make operational navigation and data-entry unpredictable. | REJECT FOR CORE |
| Exploded view | Meaningful only when backed by genuine assembly geometry, part identities and saved relationships. Current schematic 3D is not as-built CAD. | DEFER UNTIL REAL GEOMETRY |
| Jelly scroll | Elastic deformation of operational cards adds distraction and compromises predictable reading/selection. | REJECT FOR CORE |
| Page road | A driving metaphor does not improve PO-line planning or execution. | REJECT FOR CORE |
| Flavor spin | Consumer product/bottle storytelling does not match the manufacturing command workflow. | NOT APPLICABLE |
| Photo tunnel | No product-storytelling/media collection workflow is established for this manufacturing interface. | DEFER / NOT SELECTED |
| Spiral gallery | No justified operational data use; an unbounded gallery would harm record navigation. | DEFER / NOT SELECTED |
| Letter portal | Editorial storytelling transition is not relevant to the current operational workflows. | DEFER / NOT SELECTED |

The ten concept names remain permanent review inputs in `docs/AXIMACH_VISUAL_REFERENCE_EXTENSION.md` and the governing master specification. A preview catalogue, a CSS treatment, or a decision record does not imply implementation of the named concept. Any later implementation must identify the exact screen, trigger, real data/assets, controls, reset, accessibility fallback, resource budget and test evidence.

### Additional visual engineering audit boundary

The current source confirms a shared theme-token layer for application chrome, page typography, common panels/inputs/buttons, graph/3D surfaces and selected data views. It does not yet prove that every nested form, table, icon, status marker or state across every workspace has been visually reviewed under all 25 presets. The open Feature 002 tasks T002 and T005–T012/T014–T017 remain the application-wide convergence backlog.


## 13. Motion / VFX / 3D lifecycle checkpoint — 13 Dec 2026

The following implementation changes are committed on the existing PR #34 branch. They reuse the existing Motion runtime, AximachExperienceProvider, Canvas and WebGL renderers; no new runtime dependency or manufacturing-data change was introduced.

| Requirement | Implementation | Evidence / verification status |
|---|---|---|
| Local reduced-motion preview must include the Canvas particle example | ExperienceShowcase.tsx passes a static-mode flag to ParticlePreview; OS reduced motion still overrides it. | Source contract test added; exact-head CI pending. |
| Backgrounded Lab must not keep a particle RAF active | ParticlePreview cancels its RAF on visibilitychange, resumes only when visible and cleans up its observer/listeners. | Source contract test added; exact-head CI pending. |
| Low-power devices should not run decorative Lab motion | Experience Lab reads useAximachExperience(); low-power and system reduced-motion make its motion previews static. | Capability-gate test added; exact-head CI pending. |
| Manufacturing 3D camera animation should pause when offscreen, hidden, reduced-motion or low-power | ProcessUniverse3D.tsx uses the existing runtime capabilities, an IntersectionObserver on the map viewport and visibility-aware RAF cleanup. Both continuous camera rotation and flow animation are gated; controls expose the low-power/reduced-motion state. | Source contract test added; exact-head CI pending. |
| A paused 3D view must remain visible and manually inspectable | ProcessScene3D.tsx now schedules one static initial frame and one-shot redraws on resize, viewport re-entry, visibility return and pointer drag. Continuous RAF rescheduling remains limited to enabled auto-rotation/flow motion. | Static-render lifecycle test added; exact-head CI pending. |

### Verification boundary

The source and corresponding regression-test changes have been read back from the branch. This is not a statement that they passed. The workflow for the latest commit must complete its web build, browser smoke, manufacturing/module regression, Windows packaging and Android packaging/acceptance jobs. The rendered 3D scene and visual regression screenshots still require review after the exact-head browser run.

### Related decisions preserved

- The industrial route remains a data-first workflow. The 3D scene is a schematic visualization derived from saved operation/material/transport relationships, not an as-built CAD assembly.
- The 90,000-dot statue, blueprint morph, gravity page, jelly scroll, page-road and consumer product spin remain showcase candidates, deferred or rejected as already recorded in Section 4 and the owner-supplied reference extension.
- Reduced motion and low-power modes disable continuous effects, not semantic status, saved graph relationships, manual selection, keyboard controls or data access.



## 14. Semantic manufacturing colour inventory — initial source map

This section records the existing colour owners without changing or recolouring manufacturing semantics. The values below are not interchangeable palettes: process category, route relationship, operation lifecycle, machine availability, tooling condition and fixture availability describe different facts.

| Semantic domain | Canonical source / actual entries | Existing visual owners observed | Audit boundary |
|---|---|---|---|
| Process category | src/processPalette.ts — 18 named category colours plus a 16-colour stable hash fallback palette. Explicit saved operation colours override category defaults; three legacy shared-blue defaults are intentionally ignored. | ProcessUniverse nodes, 3D process labels and other callers of resolveProcessColor. | Category identity is not operation status. Do not replace it with green/amber/red lifecycle colours. |
| Relationship type | src/routeRelationshipStyles.mjs — 23 connector definitions: 21 persisted operation-to-operation relationships plus dedicated Material and Transport definitions. Each has light/dark colours and optional dash/criteria metadata. | React Flow relationship edges, 3D route connectors and connector legends. | A relationship colour denotes edge semantics, not the lifecycle state of either endpoint. Material and transport links remain owned by their record domains. |
| Operation / transport lifecycle | src/manufacturingData.ts LifecycleStatus — 7 values: Planned, Queued, Running, Complete, Quality hold, Rejected, Delayed. | src/aximach-ui.css Gantt bars, rows, status tags, process-universe nodes and dashboard route nodes; src/styles.css linked-process nodes; src/operations-atlas.css status labels; selected dashboard styles in src/aximach-visual-fixes.css. | The same lifecycle value has several historical component-specific treatments. Verify every consumer before proposing a shared token migration. |
| Machine availability | src/manufacturingData.ts MachineStatus — 6 values: Available, Running, Planned maintenance, Under maintenance, Breakdown, Retired. | Machine availability chips, including .machine-availability-chip.status-breakdown in src/aximach-visual-fixes.css; other status labels require component-level review. | Machine state is distinct from operation LifecycleStatus. |
| Tooling asset condition | src/manufacturingData.ts ToolingAssetStatus — 5 values: Available, In use, Needs regrind, Under maintenance, Retired. | Tooling register controls and status display; the full rendered state mapping still requires route-level inspection. | “Needs regrind” is a maintenance condition, not a rejected production operation. |
| Fixture / workholding availability | src/manufacturingData.ts FixtureAssetStatus — 4 values: Available, In use, Under maintenance, Retired. | Fixture register controls and status display; the full rendered state mapping still requires route-level inspection. | Keep fixture availability separate from machine or operation status. |
| Other status domains | The same data model also defines maintenance work orders, component transport stops, route-relationship status, customer status, prospect stage and data-sync status. | Each owner has a distinct UI and must be checked in its own module. | Do not coerce non-operation states into LifecycleStatus without a domain rule. |

### Concrete legacy colour findings

- src/aximach-ui.css defines .process-universe-node.status-complete, .status-running and .status-quality-hold, and status-tag / Gantt-bar treatments for complete, running, planned, queued, quality-hold, rejected and delayed.
- The process-universe node-state block around lines 771–782 is duplicated again around lines 4456–4467 in the same stylesheet. This is a confirmed duplicate style block; it is not yet removed because the cascade and later overrides need a dedicated regression review.
- src/styles.css includes linked-process node accents for running, complete and quality-hold; a legacy .record-state treatment; and state-specific record-state variants.
- src/operations-atlas.css uses a status dot with alert variation and text treatment for quality-hold, delayed and blocked; its later visual variant changes the same semantic alert to a different colour.
- src/aximach-visual-fixes.css contains a direct breakdown-chip treatment and dashboard execution tones for warning, complete and running.
- src/processPalette.ts and src/routeRelationshipStyles.mjs are semantic registries, but several consuming styles remain hard-coded in legacy component stylesheets rather than a single resolved token map.

### Decision

No colour values, operation status strings, record fields, route IDs, connector IDs, or data schemas were changed by this inventory. Do not perform a blanket colour replacement. Next validation must capture the exact class-to-data mapping for every affected module and compare light, dark, high-contrast and industrial-engineering presets, including non-colour status labels and WCAG contrast. The duplicate node-state block is a cleanup candidate only after rendering regression coverage proves there is no intentional cascade difference.

**T002 status:** inventory started and source owners identified; not marked complete. A full route-by-route consumer audit and rendered-state comparison remain outstanding.

