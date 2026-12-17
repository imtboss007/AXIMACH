# V8 added-source decisions and implementation-gap register

**Reviewed:** 17 December 2026  
**Target:** `imtboss007/AXIMACH`  
**Branch snapshot reviewed:** `51433285d4fa4bbfa1bdc286231da764e4e422c0` (`feat/aximach-creative-technique-intelligence`)  
**PR:** [#34](https://github.com/imtboss007/AXIMACH/pull/34), open/draft/unmerged.  
**Purpose:** Record source-level evidence and explicit adopt/reject/blocked decisions for the V8 appendices that were previously not audited.

This document is deliberately not a completion claim. A source being verified does not mean it has been integrated. Every selection is tied to the product's existing architecture, desktop/mobile runtime, licence and workflow.

## 1. Canvas UI — Section 26 addendum (source lines 2991 onward)

**Official project:** [DavidHDev/canvas-ui](https://github.com/DavidHDev/canvas-ui) · [official documentation](https://canvasui.dev/docs) · [rendering guide](https://canvasui.dev/docs/rendering).

The official GitHub tree was inspected. All 20 effects explicitly named in the prompt have an exact `src/lib/<Component>/` directory, a `<Component>Vanilla.ts` implementation, and a `<Component>WebGPU.ts` counterpart. This verifies source existence, not AXIMACH integration or runtime acceptance.

| Prompt effect | Source paths | Rendering approach | AXIMACH decision |
|---|---|---|---|
| Glyph Rain | `src/lib/GlyphRain/GlyphRainVanilla.ts` + `GlyphRainWebGPU.ts` | HTML-in-canvas overlay | Source present; Vanilla + WebGPU file verified; no production integration. |
| Grid | `src/lib/Grid/GridVanilla.ts` + `GridWebGPU.ts` | HTML-in-canvas overlay | Source present; Vanilla + WebGPU file verified; no production integration. |
| Heatmap Reveal | `src/lib/HeatmapReveal/HeatmapRevealVanilla.ts` + `HeatmapRevealWebGPU.ts` | HTML-in-canvas / overlay fallback | Source present; Vanilla + WebGPU file verified; loading shimmer is not needed for normal saved-data rendering. |
| Hex Float | `src/lib/HexFloat/HexFloatVanilla.ts` + `HexFloatWebGPU.ts` | HTML-in-canvas overlay | Source present; Vanilla + WebGPU file verified; not selected for data-dense workspaces. |
| Ink Object | `src/lib/InkObject/InkObjectVanilla.ts` + `InkObjectWebGPU.ts` | Three.js object scene | Source present; Vanilla + WebGPU file verified; requires an asset and Three.js dependency absent from the root manifest. |
| Laser | `src/lib/Laser/LaserVanilla.ts` + `LaserWebGPU.ts` | HTML-in-canvas / GPU overlay fallback | Source present; Vanilla + WebGPU file verified; decorative beam does not improve manufacturing control. |
| Liquid | `src/lib/Liquid/LiquidVanilla.ts` + `LiquidWebGPU.ts` | HTML-in-canvas / GPU overlay fallback | Source present; Vanilla + WebGPU file verified; fluid distortion is not selected for operational content. |
| Liquid Object | `src/lib/LiquidObject/LiquidObjectVanilla.ts` + `LiquidObjectWebGPU.ts` | Three.js object scene | Source present; Vanilla + WebGPU file verified; requires asset/model inputs and Three.js. |
| Magnify | `src/lib/Magnify/MagnifyVanilla.ts` + `MagnifyWebGPU.ts` | HTML-in-canvas / overlay | Source present; Vanilla + WebGPU file verified; native zoom and browser accessibility are preferred for real records. |
| Particle Object | `src/lib/ParticleObject/ParticleObjectVanilla.ts` + `ParticleObjectWebGPU.ts` | Three.js particle object scene | Source present; Vanilla + WebGPU file verified; asset-driven decorative 3D not selected for the production dashboard. |
| Particle Reveal | `src/lib/ParticleReveal/ParticleRevealVanilla.ts` + `ParticleRevealWebGPU.ts` | HTML-in-canvas / overlay fallback | Source present; Vanilla + WebGPU file verified; cursor reveal is not appropriate for core manufacturing task content. |
| Particle Scroll | `src/lib/ParticleScroll/ParticleScrollVanilla.ts` + `ParticleScrollWebGPU.ts` | HTML-in-canvas / overlay fallback | Source present; Vanilla + WebGPU file verified; scroll dissolution is not selected for operational records. |
| Particle Select | `src/lib/ParticleSelect/ParticleSelectVanilla.ts` + `ParticleSelectWebGPU.ts` | HTML-in-canvas select component | Source present; Vanilla + WebGPU file verified; would replace semantic native select behaviour and is not selected. |
| Peel | `src/lib/Peel/PeelVanilla.ts` + `PeelWebGPU.ts` | HTML-in-canvas / overlay | Source present; Vanilla + WebGPU file verified; decorative page peel is not suitable for core workflows. |
| Retro Dither | `src/lib/RetroDither/RetroDitherVanilla.ts` + `RetroDitherWebGPU.ts` | HTML-in-canvas / GPU overlay | Source present; Vanilla + WebGPU file verified; retro dithering conflicts with the precision-industrial visual direction. |
| Ripple | `src/lib/Ripple/RippleVanilla.ts` + `RippleWebGPU.ts` | HTML-in-canvas / overlay fallback | Source present; Vanilla + WebGPU file verified; pointer ripple is optional surface feedback, not a required operational feature. |
| Shatter | `src/lib/Shatter/ShatterVanilla.ts` + `ShatterWebGPU.ts` | HTML-in-canvas / overlay | Source present; Vanilla + WebGPU file verified; destructive page shatter is not appropriate for saved manufacturing workflows. |
| Topographic Object | `src/lib/TopographicObject/TopographicObjectVanilla.ts` + `TopographicObjectWebGPU.ts` | Three.js terrain/object scene | Source present; Vanilla + WebGPU file verified; requires asset/model inputs and Three.js. |
| VHS | `src/lib/VHS/VHSVanilla.ts` + `VHSWebGPU.ts` | HTML-in-canvas / GPU overlay | Source present; Vanilla + WebGPU file verified; film/video distortion is not appropriate for the industrial OS. |
| Wireframe Object | `src/lib/WireframeObject/WireframeObjectVanilla.ts` + `WireframeObjectWebGPU.ts` | Three.js wireframe object scene | Source present; Vanilla + WebGPU file verified; requires asset/model inputs and Three.js. |

### 1.1 Renderer and runtime compatibility

- Canvas UI describes two renderer builds: WebGL2/GLSL and WebGPU/WGSL. The WebGL path has no extra dependency for ordinary effects; object effects use Three.js. The WebGPU path adds `vgpu`; object effects still need Three.js. <https://canvasui.dev/docs/rendering>
- In the 20 Vanilla source headers checked, 15 components import the shared HTML-in-canvas capture helpers; the five object components (Ink Object, Liquid Object, Particle Object, Topographic Object and Wireframe Object) instead import Three.js and loaders/controls.
- AXIMACH's `package-lock.json` resolves Electron to **37.10.3**. Electron's official release metadata maps that build to Chromium **138.0.7204.251**. The HTML-in-canvas API used for live-page capture is documented by Canvas UI as available in Chrome 157+; therefore the packaged AXIMACH desktop runtime cannot provide that live-DOM capture mode. Canvas UI documents fallback behaviour, but effects may degrade to plain HTML or overlay-only rendering. <https://releases.electronjs.org/release/v37.10.3> · <https://canvasui.dev/docs/rendering>
- Canvas UI's official documentation says Android native HTML capture is currently disabled as a precaution, so Android may show only the documented fallback for these effects. <https://canvasui.dev/docs/rendering>
- The library licence is **MIT + Commons Clause**. It permits use as part of an application/product but prohibits selling, sublicensing or redistributing the component itself as a component/bundle/ported version. That is not an unqualified OSI-style permissive licence. <https://github.com/DavidHDev/canvas-ui/blob/main/LICENSE.md>
- AXIMACH already has its own Motion, CSS, custom WebGL and Experience Lab foundations. The Canvas UI registry would add separate renderer/component code and either a Three.js or vgpu dependency for selected effects. **No Canvas UI files or dependencies were copied into AXIMACH.**

**Decision:** all 20 sources are now **VERIFIED AS SOURCE**, but **NOT SELECTED FOR PRODUCTION INTEGRATION** in this pass because of the restrictive Commons Clause, the Electron/Android live-capture limitations, additional renderer dependencies, and poor fit for core manufacturing workflows. They can remain an external reference source; no effect is counted as implemented.

## 2. Five additional component sources — Section 27 (source lines 3400 onward)

| Source | Identity/licence | Architecture and access | AXIMACH decision |
|---|---|---|---|
| [Spell UI](https://github.com/xxtomm/spell-ui) | GitHub repo found; MIT licence. | React components, but source project is a Next.js/React/Tailwind v4 site with Radix/Base UI and Motion dependencies. AXIMACH uses its own CSS/token system, not Tailwind. | **VERIFIED OPEN SOURCE; NOT SELECTED WHOLESALE.** Review individual components only when they improve a concrete AXIMACH workflow; adapt source rather than importing the whole package. |
| [Craftwork](https://craftwork.design/) | Commercial asset collection. Terms effective 3 Nov 2026; free packs have a Commercial License, but use of a template/UI kit in paid software shipped to customers requires an Extended License for that pack. Individual component/shader assets may have their own licences. | Distinguishes free packs, Pro Access, demos, Commercial and Extended Licenses. | **VERIFIED COMMERCIAL SOURCE; NO PAID ASSETS ADOPTED.** Only use a clearly free item with an explicit compatible asset licence; no Pro account or paid pack is authorised. |
| [8bitcn](https://github.com/TheOrcDev/8bitcn-ui) | GitHub repo found; MIT. | Retro/pixel components distributed as shadcn-compatible source, built around a different visual direction. | **VERIFIED OPEN SOURCE; NOT SUITABLE FOR PRIMARY AXIMACH UI.** Pixel styling conflicts with precision industrial control; keep as an optional reference, not a production-wide dependency. |
| [Planes](https://useplanes.com/) | Component registry, not a single MIT-licensed library. | Free items come from a public registry; the site says most components are Pro and require a one-time paid licence/authenticated registry. React 19, Next.js, Tailwind v4 and Motion are its target stack. | **VERIFIED COMMERCIAL/FREE MIX; NOT ADOPTED.** Do not use Pro components or paid keys. A free item would still require an individual quality, dependency and licence review. |
| [Park UI](https://github.com/chakra-ui/park-ui) | GitHub repo found; MIT. | Built on Ark UI and Panda CSS; installation requires the Panda setup/codegen and Ark UI packages. | **VERIFIED OPEN SOURCE; NOT SELECTED WHOLESALE.** Its headless/accessibility patterns may be studied, but adding Panda CSS/Ark UI would introduce a second design-system architecture next to AXIMACH's own CSS/token system. |

No package from these five libraries was installed. Free/paid status is not a proxy for compatibility or implementation quality. Sources: <https://github.com/xxtomm/spell-ui/blob/main/LICENSE>, <https://github.com/TheOrcDev/8bitcn-ui/blob/main/license.md>, <https://github.com/chakra-ui/park-ui/blob/main/LICENSE>, <https://park-ui.com/docs/installation>, <https://useplanes.com/about>, <https://useplanes.com/components/installation>, <https://craftwork.design/license>.

## 3. Ten high-craft transitions — Section 26.2 (source lines 3036 onward)

| Technique | Current AXIMACH evidence | Status / decision |
|---|---|---|
| Dark Mode Wipe | Theme Studio changes root theme tokens/state and preview directly; no circular or directional reveal found. | **NOT IMPLEMENTED.** Not selected for the operational shell; immediate, predictable theme switching is acceptable. |
| Number Odometer | `src/visuals/NumberTicker.tsx` is adapted from Magic UI's NumberTicker and uses Motion spring values, in-view triggering and reduced-motion handling. | **PARTIAL EQUIVALENT.** This is a count-up ticker, not a split-flap/odometer transition. It is already used on dashboard KPI values. |
| Text Decode | No dedicated decode/scramble component found in the dashboard/experience implementation inspected. | **NOT IMPLEMENTED.** Not selected for production data labels because manufacturing identifiers/status must remain immediately readable. |
| Drag Lift | No shared drag-lift feedback system identified in the audited dashboard/experience layer. | **NOT VERIFIED APP-WIDE.** Keep as an open interaction audit for an actual reorder/drag workflow; do not add decorative drag behavior. |
| Avatar Fan-out | No avatar-stack/fan-out workflow identified in the manufacturing dashboard or app shell inspected. | **NOT SUITABLE FOR CURRENT CORE WORKFLOWS.** Revisit only if collaborative user/avatar groups become a real feature. |
| Toast Stack | `src/experience/motionPresets.ts` defines a `toast` motion preset; App currently uses a single `notice` state and an inline `.notice-banner` in Command Centre. No globally managed queue, stack, prioritisation, pause/resume or lifecycle manager was found. | **PARTIAL MOTION PRESET; STACK MISSING. SELECTED FOR IMPLEMENTATION.** A single accessible global feedback queue is a useful application-wide improvement and should reuse Motion rather than add a package. |
| Swipe Actions | `App.tsx` has native touch capture for mobile module navigation; no swipe-to-reveal row actions were found in the inspected app shell. | **NOT IMPLEMENTED AS ROW ACTIONS.** Do not introduce destructive swipe actions; consider non-destructive mobile record actions only where hit targets and undo are clear. |
| Checkmark Draw | The UI uses standard Check icons for selected/applied states; no path-drawing confirmation treatment found. | **NOT IMPLEMENTED.** Not selected as a global pattern; semantic confirmation matters more than icon animation. |
| Carousel Depth | No production carousel-depth control found in the dashboard workspace source. | **NOT FOUND / NOT SUITABLE FOR DATA-DENSE WORKLISTS.** Use spatial depth only in a genuine media/model browsing experience. |
| Delete Collapse | Archive/confirm patterns and general Motion exit presets exist, but no dedicated delete-collapse treatment for saved manufacturing records was found. | **NOT IMPLEMENTED.** Do not animate deletion into invisibility; preserve explicit archive/undo and confirmation semantics. |

The source register now distinguishes a present motion primitive from a fully implemented interaction. In particular, a generic `toast` preset is not counted as a Toast Stack.

## 4. Agent and orchestrator source checks — Section 28

GitHub repository metadata was checked for the following named candidates on 17 Dec 2026:

| Candidate | Repository metadata | Current decision |
|---|---|---|
| OpenHands | MIT; active repository. | Candidate only; not launched. |
| OpenCode | MIT; active repository. | Candidate only; not launched. |
| Goose | Apache-2.0; active repository. | Candidate only; not launched. |
| Aider | Apache-2.0; active repository. | Candidate only; not launched. |
| Cline | Apache-2.0; active repository. | Candidate only; not launched. |
| Roo Code | Apache-2.0; **repository archived**. | Do not select without identifying its active successor. |
| Continue | Apache-2.0; active repository. | Candidate only; not launched. |
| mini-SWE-agent | MIT; active repository. | Candidate only; not launched. |
| SWE-agent | MIT; active repository. | Reference candidate; no runtime launched. |
| MCO | MIT; active repository; describes parallel coding-agent orchestration. | Potential orchestrator candidate, but not run. |
| AI Orchestrator | MIT; active repository; describes worktrees/task queue/briefing files. | Potential orchestrator candidate, but not run. |
| Claude Squad | AGPL-3.0; active repository. | Licence review required; not run. |
| Vibe Kanban | Apache-2.0; active repository. | Potential work-management wrapper, not run. |
| CrewAI | MIT; active repository. | Framework candidate, not installed. |
| LangGraph | MIT; active repository. | Framework candidate, not installed. |
| Microsoft Agent Framework | MIT; active repository. | Framework candidate, not installed. |

**Actual agent execution in this environment: 0 independent coding agents launched, 0 separate coding worktrees created, 0 independent review agents run.** The repository cannot be checked out into a local worktree through the current connected environment; GitHub file/commit APIs are available, but they do not expose a local terminal or independent model-backed agent process. Parallel tool calls and GitHub Actions jobs are not independent coding agents. No model API, paid provider, local inference service or agent framework was connected or installed.

CAMEL-AI and MetaGPT remain individually unverified in this pass. The complete agent implementation requirement remains **BLOCKED**, not implemented.

## 5. Original source register status reconciliation — 159 rows

The original source-status file had 105 entries marked `NOT_INVESTIGATED`. This pass used GitHub repository metadata and the supplied URLs to classify 24 of those rows more accurately:

| Status | Rows after this pass |
|---|---:|
| VERIFIED (unchanged prior evidence) | 38 |
| REPO_FOUND_ONLY | 28 |
| NOT_VERIFIED_OFFICIAL (prior) | 3 |
| NOT_FOUND (supplied URL 404) | 2 |
| DUPLICATE CAPABILITY (repeat source entry) | 7 |
| NOT_INVESTIGATED | 81 |

`REPO_FOUND_ONLY` means repository identity and GitHub's SPDX metadata were found; it does **not** mean full source, functionality, commercial licence, maintenance or compatibility verification is complete. The duplicates are not additional unique sources.

### Remaining 81 unresolved entries (exact source-register rows)

#### B. AI coding agents and engineering workflows

- Row 17: Vercel Agent Skills
- Row 18: VoltAgent / awesome-design-md
- Row 20: Taste Skill
- Row 22: UI Skills
- Row 23: Emil Kowalski Skills
- Row 25: Anthropic Skills

#### C. UI libraries, design systems and component collections

- Row 29: Generative UI
- Row 36: Aceternity UI
- Row 40: Mantine
- Row 41: DaisyUI
- Row 44: VoltAgent / awesome-design-md

#### D. AI-native interfaces, streaming UI and agent protocols

- Row 52: Generative UI
- Row 53: SwarmVault
- Row 54: AnythingLLM
- Row 55: Khoj
- Row 56: AFFiNE
- Row 57: AppFlowy

#### E. Frontend architecture, state, data and testing

- Row 62: React Hook Form
- Row 63: Zod
- Row 64: React Grid Layout

#### F. Web crawling, browser automation and search

- Row 79: Crawl4AI
- Row 80: Scrapling
- Row 81: ScrapeGraphAI
- Row 82: Browser Use
- Row 83: Crawlee
- Row 84: Scrapy
- Row 86: Apify
- Row 87: SearXNG
- Row 88: OpenSERP
- Row 89: AnyCrawl
- Row 90: Agent Reach

#### G. Lead generation, enrichment and GTM intelligence

- Row 91: CompanyScope MCP
- Row 92: OpenGTM
- Row 93: OpenProspector
- Row 94: OpenEnrich
- Row 95: OpenOutreach
- Row 96: Open Hunter
- Row 97: Company Contact Scraper
- Row 98: Radial Lead Scraper
- Row 99: BlitzProspector
- Row 100: Scout — varun-io-eng/Scout
- Row 101: GeoLeadScraper
- Row 102: DataForge
- Row 103: KeeLead
- Row 104: Leadgen
- Row 105: OpenBower
- Row 106: Bricks
- Row 107: Apollo
- Row 108: Reacher / check-if-email-exists
- Row 109: OpenComps
- Row 110: Awesome GTM
- Row 111: Awesome AI Lead Generation
- Row 112: Treg

#### H. Geospatial and mapping

- Row 113: Pelias
- Row 114: Photon
- Row 115: Overpass API
- Row 117: Locus
- Row 118: OpenStreetMap-related tools
- Row 119: GeoLeadScraper

#### I. Finance, property, sanctions and business intelligence

- Row 120: OpenBB
- Row 121: OpenSanctions
- Row 122: Indian Banking Dashboard
- Row 123: BankPulse – BFSI Analytics
- Row 124: Awesome Real Estate APIs
- Row 125: Global Property Price Data
- Row 126: House Prices Global
- Row 127: OpenAVMKit
- Row 128: World Company Database
- Row 129: OpenComps

#### J. Knowledge, research, prompts and observability

- Row 130: AFFiNE
- Row 131: AppFlowy
- Row 132: AnythingLLM
- Row 133: Khoj
- Row 134: SwarmVault
- Row 135: Open Prompt Gallery
- Row 136: Langfuse
- Row 137: Promptfoo
- Row 138: prompts.chat
- Row 139: YouMind
- Row 140: PromptHero
- Row 141: Medi Gen AI

Many of these were supplied as names without a canonical URL. They require separate identity and source discovery; none should be silently counted as verified.

## 6. Dashboard acceptance correction — currently queued for next batch

The latest run #7149 still fails the browser test because the root `svg.ax-factory-map-svg` intercepts pointer events intended for `g.ax-factory-cell`. The next patch sets the SVG root to `pointer-events:none` and explicitly sets the selectable process-cell groups to `pointer-events:all`. Browser smoke will hit-test the center point and assert that it resolves inside the intended cell before performing the existing click/selected-state checks.

This corrects the actual hit-testing contract rather than relaxing the test. No process-cell geometry, saved route, operation data or manufacturing record is changed.

## 7. What remains open after this report

- Source identity/capability/licence/compatibility audit for the 81 unresolved original source entries.
- Source and runtime compatibility review for all creative techniques from Sections 6–25 and 26 addenda, beyond the 20 Canvas UI effect source checks here.
- Full app-wide audit of the other visual and interaction principles, including all component states.
- Actual global Toast Stack implementation, followed by keyboard/screen-reader/touch/queue lifecycle tests.
- Any real drag/swipe workflow audit where applicable.
- Genuine agent runtime provisioning and execution, if a supported no-cost local backend and isolated repo checkout becomes available.
- Final PR-wide regression and browser acceptance after the SVG hit-test correction.

**No component from Canvas UI, Spell UI, Craftwork, 8bitcn, Planes or Park UI has been copied or installed in this batch. No paid service has been used.**


## 5.1 Original versus current source-row status counts — corrected 17 Dec 2026

The A–K subset (IDs 1–157) now reconciles to **36 VERIFIED, 28 REPO_FOUND_ONLY, 3 NOT_VERIFIED_OFFICIAL, 2 NOT_FOUND, 7 DUPLICATE CAPABILITY and 81 NOT_INVESTIGATED**. The complete CSV (159 rows) reconciles to **38 VERIFIED, 28 REPO_FOUND_ONLY, 3 NOT_VERIFIED_OFFICIAL, 2 NOT_FOUND, 7 DUPLICATE CAPABILITY and 81 NOT_INVESTIGATED**. The two additional VERIFIED entries are the two separately appended PowerSync successor rows (158–159). These are source-register record counts, not unique technologies or implemented capabilities.
