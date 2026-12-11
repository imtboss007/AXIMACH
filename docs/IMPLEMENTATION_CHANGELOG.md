# Implementation Changelog

## 7 Dec 2026 — Universal Visual Experience foundation

- Added `src/visualExperience.mjs` with 25 fixed design-language profiles and a safe fallback resolver.
- Added `src/visualExperience.d.mts` for TypeScript consumers.
- Extended ThemePreference with optional `designStyle`; legacy preferences default to Industrial Engineering.
- Extended theme resolution with radius, shadow, typography, density, motion-duration and border-width variables.
- Added a responsive Design Language section to Theme Studio with accessible preset selection.
- Applied the selected style to the document root and shared application surfaces.
- Added reduced-motion CSS fallback for style-selector interactions.
- Added regression tests first; the pre-implementation CI run failed with ERR_MODULE_NOT_FOUND for the missing visualExperience module, then the implementation run passed the manufacturing/module regression suite.
- No dependency, manufacturing data schema, record ID, module ID or API was changed.
- Implementation commit: `d8239c6e3ba96604295a541542ccdf732f8798bc`.
- CI run: https://github.com/imtboss007/AXIMACH/actions/runs/47754742983


## 7 Dec 2026 — Universal module experience layer (feature branch)

Branch: feat/universal-module-experience-engine

- Added persistent presentation-only preferences for comfortable/balanced/compact density, standard/expanded workspace width and standard/large-touch controls.
- Mounted a shared Workspace View toolbar in the common App.tsx shell so it appears across existing module routes without duplicating or replacing module content.
- Added responsive CSS for the settings surface, density, expanded layout and touch targets.
- Added two low-cost, opt-in workspace CSS effects to the existing gated VFX registry.
- Extended reusable Motion presets for drawer, toast, tab, expand and page transitions.
- Added focused regression tests and included them in test:functional.
- No new runtime library; no manufacturing data schema, IDs, calculations, permissions or API changes.

Verification: CI run #6275 was pending when this entry was written. Do not treat the feature as CI-verified until the final workflow and visual artefacts are inspected.


### Follow-up interaction and accessibility validation

- Applied the shared Motion presets to the app-wide Module Explorer (overlay + dialog) and global command palette (overlay + popover); both use the runtime's resolved reduced/balanced/expressive mode.
- Added browser smoke coverage for presentation preference selection, persistence, reset, touch-target size and no manufacturing-record mutation; extended the existing 22-module phone shell tour to assert the toolbar remains visible and in-bounds.
- Corrected the Workspace View disclosure to use its visible native summary text as its accessible name after the WCAG audit identified a visible-text/name mismatch.
- The first intermediate CI run exposed one incorrect source-regex in the new regression test and the accessible-name mismatch. Both are corrected in later feature-branch commits; final verification is pending.


### Draft review and validation boundary — 7 Dec 2026

- Opened draft PR #33, stacked on PR #32 and targeting fix/adaptive-manufacturing-graph-routing.
- Expanded Workspace View with direct Theme Studio access and global expanded-width behaviour while preserving Electron shell positioning.
- Refined operational-status VFX so it does not outline generic live-region containers.
- Extended browser acceptance for settings persistence/reset, manufacturing-data isolation, 44px touch controls, Theme Studio quick access and phone presentation-toolbar geometry across the 22-module tour.
- Feature-branch intermediate results: 604/604 functional tests and 346/346 server tests passed; Windows packaging/FlaUI and Android APK/Androguard passed. An earlier browser run failed on a stale test selector and an axe visible-text-name mismatch; both have been corrected in newer branch commits.
- Latest full-head CI run #6306 remains pending. No claim of full acceptance, merge or deployment.
- No new runtime dependency, renderer, manufacturing data schema or API was introduced.


## 9 Dec 2026 — Creative engineering and 19-principle implementation

- Added `src/experience/motionPrinciples.ts` for bounded stagger delays, reduced-motion-safe numeric transitions and pointer-origin calculation.
- Applied rolling numeric transitions to numeric dashboard KPIs, with cleanup when a value changes or component unmounts.
- Added capped stagger and restrained press squash to the four Command KPI controls.
- Added a shared-layout Motion marker across Command, Shop Floor, Network and Intelligence perspectives.
- Added native scroll-snap to the mobile dashboard perspective strip.
- Updated browser acceptance to the actual four dashboard perspectives and to open Theme Studio from Settings; corrected the accent contrast probe to check the heading text when no separate accent span is present.
- Added tests for the helper functions and the new dashboard usage. These assertions are committed; current-head CI verification is pending.
- Verified and recorded VoiceStudio's canonical move to `debpalash/VoiceStudio` (AGPL-3.0-only), HyperFrames (Apache-2.0, Node >=22.19) and Hallmark (MIT skill). No code copied and no dependency added.
- Added `docs/UX_19_PRINCIPLES_IMPLEMENTATION.md` with statuses, scope and deferred boundaries.
- No database, API, authentication, manufacturing record schema, module ID, PR #32 branch, merge or production deploy was changed.


## 9 December 2026 — Mobile dashboard usability correction

**Implemented on** `feat/universal-module-experience-engine`.

- Replaced the oversized dashboard presentation masthead with a compact “Manufacturing overview” heading, clear description, data-sync state and one Command Centre action.
- Removed dashboard counter rolling, staggered metric entry, pointer-origin press animation and animated tab underline. Dashboard controls and metrics are static.
- Turned off optional 3D factory auto-rotation by default; users can explicitly enable it.
- Reduced the Network landing to six common workspaces and one explicit “View all modules” action. The complete module directory remains available; no module was deleted.
- Kept existing saved-record counts, navigation callbacks, four dashboard perspectives and manufacturing modules.
- Applied selected usability patterns from the existing 441-name recovered design catalogue: clear information hierarchy, recognition over recall, progressive disclosure, proximity, touch-safe targets, restrained visual density and reduced-motion behavior. Catalogue inclusion is not a claim that every entry is implemented.
- Updated browser, theme, graph and Android acceptance sources to match the actual static header and endpoint-local SVG arrowhead renderer.

**Validation:** Source and test changes committed. GitHub Actions for the latest branch head has not yet reported job results; build, browser and Android acceptance remain pending. No local build or emulator run is claimed.


## 9 December 2026 — Branch-aware Shop Floor dashboard route

- Replaced the Shop Floor dashboard's single sequence strip with the existing Operations Atlas.
- The dashboard now passes the saved operation, route-relationship, transport-leg, machine and vendor collections into the same branch-aware topology, schedule and resource lenses already used by the Overview process-flow view.
- Retains the selected-operation context and opens the selected operation through the existing Production module navigation callback.
- Removes the flat sequence-only route derivation so alternate, rework, parallel and other explicit route relationships are not presented as one implied linear path.
- Added an accessible live announcement for manufacturing data-sync state changes.
- Added source-level regression coverage for route-source wiring, branch and relationship handling, schedule/resource lenses and the sync announcement.
- No manufacturing schema, record ID, route ID, API, permission, module route or runtime dependency was changed.

**Validation state:** Source and regression assertions are committed. Local test execution and latest-head GitHub Actions results have not yet been confirmed; no build, browser, Android, Windows or visual-regression pass is claimed.


### Dashboard browser acceptance added — 9 December 2026

- Extended `tests/aximach-browser-smoke.mjs` to open the Shop Floor Operations Atlas and exercise Route logic, Schedule and Resources lenses.
- The browser test checks that saved route-stage nodes render and that each lens actually changes the visible Atlas surface.
- Latest branch head at this update: `d1ded8a25520463e620b384597a00ca9b4106644`.
- GitHub Actions run #6510 (`48321744108`) is pending. The run has not yet exposed job results; no browser, build, packaging or device acceptance is claimed.


## 9 December 2026 — Dashboard-wide visual styles and UX-principle motion restored

- Connected the dashboard header directly to the existing Theme Studio. The current design-language label is visible and opens the 25-style selector without navigating away from the dashboard.
- Passed the saved design-style ID into the dashboard root so the selected visual language is explicit and inspectable on the actual dashboard surface.
- Added dashboard-specific treatments for all 25 existing design languages: Minimalist Premium, Swiss / Editorial, Modern Enterprise SaaS, Glassmorphism, Neumorphism, Bento Grid, Brutalist, Neo-brutalism, Cyberpunk, Futuristic Sci-fi, Cinematic Dark, Luxury Metallic, Holographic, Organic / Liquid, Retro-futurism, Y2K, Terminal / Developer, Data-dense, Scientific / Technical, Spatial / 3D, Generative Art, Editorial Storytelling, High-contrast Accessibility, Industrial Engineering and Mobile-first.
- Removed the dashboard-wide animation/transition kill switch. Added persistent Balanced / Expressive / Reduced motion selection; OS reduced-motion preference always wins.
- Applied working dashboard behaviours for rolling/entering metric feedback, capped staggered work-queue entry, exception emphasis, pointer-origin tab feedback, selected-operation continuity hooks, process-flow morph feedback, mobile scroll snap and momentum, touch feedback, visible progress, immediate pressed/focus states, 44px controls and live status announcements.
- Added source regression tests for the full style set, dashboard wiring and motion-principle behaviours.
- Extended browser acceptance to open Theme Studio from the dashboard, apply Cyberpunk to the live dashboard, restore Industrial Engineering, and cycle all three motion modes.
- No manufacturing data schema, record IDs, API contracts, permissions or dependencies changed.

**Validation:** Latest-head GitHub Actions is pending. Source changes and acceptance tests are committed, but the browser test, build, packages and device checks must not be reported as passed until the run completes.


### Dashboard design-style and principle coverage register — 9 December 2026

- Added `docs/DASHBOARD_DESIGN_STYLES_AND_19_UX_PRINCIPLES.md` to map the 25 live dashboard styles and each of the 19 principles to implementation evidence or an explicit native/browser-based decision.
- The document distinguishes lightweight KPI roll-in from a full odometer, and native touch overscroll from a custom physics engine; it does not overstate those implementations.
- Dashboard style selection is reachable directly from the dashboard and reuses the existing Theme Studio.
- Current branch head at this documentation update: `486ae6c274641ca794f3fa5b0833ec59e3d96a31`.


### Dashboard icon compatibility correction — 9 December 2026

- Reused the already-imported Lucide `Gauge` icon for the dashboard motion-mode control instead of relying on an additional icon export.
- No visual behaviour, data or runtime dependency changed.
- Latest source commit: `248307c630994f953d5ec900ac34b19ed2d8be62`.

## 11 Dec 2026 — Original design-source recovery and searchable catalogue

- Recovered the complete A–K source register from the governing master prompt (157 rows) and indexed it in `data/design-intelligence/source-repository-status.csv`.
- Indexed all 521 explicit UI/UX, motion/VFX, style, visualisation, AI, responsive, virtualization, performance, accessibility and security list entries in `data/design-intelligence/aximach-master-spec-index.csv`; 519 strings are distinct. These are mixed techniques/principles/requirements, not 521 unique techniques.
- Vendored 984 MIT-licensed UI/UX Pro Max catalogue records in `data/design-intelligence/ui-ux-pro-max/` (11 datasets).
- Added `scripts/aximach-design-intelligence.mjs`, a zero-dependency searchable catalogue CLI, and regression tests included in `test:functional`.
- Added the pinned Impeccable 4.13.8 deterministic anti-slop detector to frontend CI.
- Audited Unslop, gstack, Ruflo, Hallmark, Impeccable, Huashu Design/Motion, HyperFrames, VoiceStudio and component/agent-protocol alternatives. Exact statuses/licences/compatibility are in `docs/design-intelligence/SOURCE_REPOSITORY_AUDIT.md`.
- Extended mobile dashboard touch targets to 48px with 8px spacing; added a Playwright check. The first test failure was a DOM-order assumption, corrected in commit `3e2bb4c`.
- No Tailwind, GSAP, Three.js/R3F/Drei, CopilotKit, Vercel AI SDK or paid service was added. Nothing was merged or deployed.

## 11 Dec 2026 — Recovered 441-name technique library and KPI interaction

- Imported the recovered 441-name GitHub component/technique catalogue (460 source occurrences across React Bits, Magic UI, Cult UI and Motion Primitives) into `data/design-intelligence/recovered-github-techniques-441.csv`.
- Added `data/design-intelligence/recovered-technique-adoption-matrix.csv` with a decision and rationale for every item; preserved source repositories and pinned URLs.
- Extended the local catalogue search CLI and regression tests to cover all 441 names and the adoption matrix.
- Integrated spring-based animated numeric feedback into dashboard KPI tiles for actual saved-record count changes, adapting the Cult UI AnimatedNumber technique to AXIMACH's existing Motion runtime. Respects reduced motion; no additional runtime dependency.
- Kept current work-queue stagger, record-based progress and existing dialog/gallery patterns as existing equivalents instead of duplicating them. Decorative VFX remain showcase-only; AI-native and model/map patterns remain deferred pending secure backend or real asset/data evidence.
- The new catalogue raises the mixed searchable inventory to 2,103 structured records (521 original master-spec entries +984 UI/UX Pro Max +157 A–K register rows +441 recovered GitHub technique names). This is not 2,103 unique techniques.
