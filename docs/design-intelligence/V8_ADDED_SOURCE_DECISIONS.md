# V8 added-source decisions and implementation-gap register

**Reviewed:** 18 December 2026  
**Target:** `imtboss007/AXIMACH`  
**Branch snapshot reviewed:** `59c794a1aa22cec313475830b029244cc3ca9d09` (`feat/aximach-creative-technique-intelligence`)  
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

## 6. Current GitHub Actions and Factory Process Graph acceptance — refreshed 18 Dec 2026

**Current target:** PR #34 remains open, draft and unmerged. Current diagnostic head: `59c794a1aa22cec313475830b029244cc3ca9d09` on `feat/aximach-creative-technique-intelligence`. No merge, release or deployment was performed.

| Run | Head / scope | Actual result |
|---|---|---|
| #7196 | `0450d782` — semantic Factory edge integration | Manufacturing/module regression passed; TypeScript/web build passed; browser confirmed Factory graph desktop and mobile strokes, arrowheads, four target directions, layering and controls. Browser later failed the Operations Atlas selected-lens colour assertion. Android APK, Windows installer and Android 12 emulator acceptance passed. |
| #7199 | `7268d880` — Atlas component CSS correction | Manufacturing regression passed; APK built; Windows installer package, launch and independent FlaUI inspection passed. Browser still found an active-lens foreground mismatch. |
| #7201 | `886705a1` — mobile compact-state initialisation | Manufacturing regression passed; APK built; Windows installer checks passed. Browser did not validate the new compact-focus state because the earlier Atlas colour assertion failed first. |
| #7202 | `e0028a8c` — dashboard-level Atlas colour override | Manufacturing regression, APK build and Windows installer passed. Browser still failed the Atlas lens style equality check: button foreground `rgb(216,227,232)`, text fill and label `rgb(237,245,247)`. Android 12 API 31 emulator acceptance was still running at the last status check. |
| #7204 | `59c794a1` — browser cascade diagnostics | Pending/queued behind #7202's Android 12 emulator job. The browser test now reports matching CSS rules, stylesheet order and theme tokens while retaining the strict colour equality assertion. No result is claimed until this run executes. |

The current source-level Factory graph design preserves different saved relationship types as separate edges, assigns distinct endpoint ports, positions ports along node boundaries and uses the shared adaptive curved router. This does not by itself prove the latest responsive compact-focus change has passed browser acceptance; that verification remains open because earlier browser runs stopped at the Atlas check.

The Atlas issue is not being treated as fixed. Earlier component and dashboard-level overrides did not change the browser's computed button foreground. The diagnostic run is intended to identify the actual matching selector and cascade source; a further CSS correction must follow that evidence, not another speculative override. No acceptance assertion has been weakened.

## 7. What remains open after this report

- Full source, functionality, security and compatibility audits for the 80 source-status rows still marked NOT_INVESTIGATED; repository metadata alone does not close them.
- Source/runtime compatibility review for creative techniques beyond the 20 Canvas UI source checks and the named transitions in Section 3.
- Full app-wide interaction audit across keyboard, pointer, touch, focus, disabled, loading, error, empty and reduced-motion states.
- Global Toast Stack remains selected but not implemented; it needs a single accessible notification queue, lifecycle, prioritisation, dismissal, focus/screen-reader and regression tests.
- The compact Factory mobile-focus change still needs to pass the current-head browser test after the Atlas assertion is resolved.
- The current Atlas foreground defect needs the #7204 cascade diagnostics and a root-cause correction.
- Performance/scalability profiles for large graph data, Android physical-device coverage and full tablet/foldable matrix remain open.
- Genuine independent coding-agent execution remains BLOCKED: no coding-agent runtime, model provider or isolated Git worktree is exposed in this environment.
- Final PR-wide regression and acceptance are not complete.

No Canvas UI or component-library package was copied or installed. No new runtime dependency, paid service, hosted model API or agent runtime was added in this batch.


## 5.1 Original versus current source-row status counts — refreshed 18 Dec 2026

The original A–K subset (IDs 1–157) now reconciles to **36 VERIFIED, 29 REPO_FOUND_ONLY, 3 NOT_VERIFIED_OFFICIAL, 2 NOT_FOUND, 7 DUPLICATE CAPABILITY and 80 NOT_INVESTIGATED** after the OpenBB row was updated to its current OpenBQ canonical repository. The two PowerSync successor rows (158–159) remain VERIFIED. This turn adds 48 supplemental source rows (160–207), so the current CSV has **207 rows: 38 VERIFIED, 77 REPO_FOUND_ONLY, 3 NOT_VERIFIED_OFFICIAL, 2 NOT_FOUND, 7 DUPLICATE CAPABILITY and 80 NOT_INVESTIGATED**. REPO_FOUND_ONLY is repository identity/metadata evidence, not full source-code, security, compatibility or integration approval. These are register row counts, not unique technologies or implemented capabilities.



## 8. 18 Dec 2026 — screenshot sources, new repository list and Section 28 execution reality

### 8.1 Five uploaded screenshot references

The five uploaded screenshots were read in upload order. They identify the following GitHub references:

| Screenshot reference | Capability represented | Repository evidence | AXIMACH decision |
|---|---|---|---|
| Magnitude — magnitudedev/magnitude | Local inference places model layers across GPU, RAM and SSD | Repository, README and Apache-2.0 licence inspected; active main branch | **REPO_FOUND_ONLY.** Keep as a developer-side hardware/model-placement candidate. It overlaps Strata; no local inference backend or native binary was added to AXIMACH. |
| OpenUI — thesysdev/openui | Generative UI protocol and streaming components | Repository, README and MIT licence inspected; active main branch | **REPO_FOUND_ONLY.** Useful AI-interface research. Any future implementation must use an approved component allowlist, strict schema validation and normal app authorization; no generated component can execute arbitrary tools. |
| Awesome Design.md — VoltAgent/awesome-design-md | Design-system and DESIGN.md reference collection | Already present in the original source register (canonical row 36); MIT metadata recorded there | **DUPLICATE CAPABILITY / SOURCE.** No second source row or dependency added. |
| Strata — Niko1221/Strata | Local models on consumer hardware | Repository, README and MIT licence inspected; active main branch | **REPO_FOUND_ONLY.** Alternative local-inference reference to Magnitude; compare hardware/model fit before any selection rather than installing both. |
| Orca — stablyai/orca | Multi-agent coding sessions and isolated workspaces | Repository, README and MIT licence inspected; active main branch | **REPO_FOUND_ONLY.** Candidate orchestration tool only. It requires usable agent runtimes and model/provider configuration; no session or Git worktree was launched. |

The screenshot claims describe source capabilities, not AXIMACH functionality. None of these four additional repositories is installed as a production dependency.

### 8.2 Additional repository list — normalized once

The additional list contains 48 mentions. The duplicate Prefect occurrence is normalized to one identity. LangGraph, AutoGPT, n8n, Playwright and OpenBB were already named in earlier prompt sections; LangGraph and Playwright already have source-status rows, OpenBB is updated at row 120 to its current canonical location, and AutoGPT/n8n are added once because the prior prompt referenced them but the row-level CSV did not contain them. No duplicate row is created for a repeated mention.

The 48 supplemental rows 160–207 cover:

| Source group | Canonical source identities | Count |
|---|---|---:|
| Research and search | GPT Researcher; Vane (Perplexica successor); SearXNG; Crawl4AI; Firecrawl; STORM | 6 |
| API and MCP | MCP Python SDK; MCP TypeScript SDK; FastAPI; Prefect; Marvin | 5 |
| AI agent frameworks | Agno; Pydantic AI; Flowise; Langflow; AutoGPT | 5 |
| AI memory and knowledge | Graphiti; Mem0; Cognee; LightRAG; RAGFlow | 5 |
| Models and inference | llama.cpp; vLLM; Ollama; Transformers; Unsloth; SGLang | 6 |
| Document and data intelligence | Docling; MinerU; PaddleOCR; MarkItDown; Tesseract | 5 |
| Automation and workflow | n8n; Activepieces; Trigger.dev | 3 |
| Data and analytics | DuckDB; ClickHouse; Superset; Metabase | 4 |
| Developer tools | Ruff; uv; Bun; Zed; Infisical | 5 |
| Screenshot sources not already registered | Magnitude; OpenUI; Strata; Orca | 4 |
| **Supplemental rows appended** | | **48** |

GitHub repository metadata (identity, default branch, archive state, API licence metadata and last-push date) was checked for these candidates. The four screenshot-specific README/licence pairs were also inspected. The CSV status for these supplemental rows is **REPO_FOUND_ONLY**; this is not a claim that every source file, dependency, security issue, commercial term or compatibility path was exhaustively audited. No candidate was installed.

### 8.3 Licence, maintenance and canonical-source cautions

- **Perplexica → Vane:** the supplied Perplexica identity now resolves to the Vane project; row 161 points to the current Vane repository. Do not create two independent products from the rename.
- **OpenBB → OpenBQ:** the supplied OpenBB-finance location is no longer treated as canonical. Existing row 120 now points to openbq-org/OpenBB. GitHub licence metadata is NOASSERTION; inspect per-package and extension terms before any use.
- **Flowise:** GitHub marks the supplied repository archived (last push 13 Aug 2026) and reports NOASSERTION licence metadata. It is a historical/reference candidate, not a current orchestration selection.
- **STORM:** the repository metadata is MIT, but the last observed push is 30 Sep 2025. Maintenance freshness is an explicit review item.
- **n8n:** it is fair-code under the Sustainable Use License, not an OSI open-source replacement. Self-hosted internal use differs from hosted, embedded, white-label or customer-editable workflow services, which may need a commercial licence. No n8n instance, key or hosted service was used.
- **Activepieces:** GitHub's repository-level SPDX field is NOASSERTION. The Community Edition core is MIT; enterprise feature directories and commercial/embedded use need separate terms review. Do not mark the entire monorepo MIT.
- **MCP TypeScript SDK:** its repository licence notice documents a transition: new code/spec contributions Apache-2.0, documentation (excluding specifications) CC-BY-4.0, and contributions without relicensing consent retain original MIT terms. This is a mixed per-contribution licence, not one blanket licence.
- **NOASSERTION remains unresolved:** AutoGPT, Flowise, MinerU, Metabase, OpenBB, Bun, Zed and Infisical have repository metadata without a conclusive SPDX value in this snapshot. Their per-file/per-directory terms must be reviewed before copying or commercial embedding.

### 8.4 Selection and installation decision

No new production dependency is selected from this source batch. The candidates belong to separate developer tools, local inference, search/research, document parsing, memory/RAG, automation, analytics and design-reference categories. AXIMACH currently uses a React/TypeScript/Vite/Capacitor/Electron stack with a custom token/CSS system, Motion, React Flow and ECharts. Adding a Python agent platform, RAG server, workflow engine, second BI platform, local inference engine or alternate design system without a measured product requirement would create duplicate infrastructure and operational cost.

No paid account, inference provider, model API, external automation service or new runtime package was connected or installed. Open source software is not the same as free model inference, compute or hosting.

### 8.5 Section 28 actual multi-agent execution status

**Independent coding agents launched: 0. Separate model-backed worker sessions: 0. Isolated coding worktrees created: 0.**

The current connected environment exposes GitHub repository and Actions operations, not a local checkout/terminal or an independent OpenHands/OpenCode/Goose/Aider/Cline/Roo/Orca worker session. Parallel GitHub reads and source inspections were performed, but those are not independent coding agents. GitHub Actions runners are build/test workers, not autonomous code agents. No paid model provider, local inference runtime or agent framework was installed. The Section 28 autonomous swarm requirement therefore remains **BLOCKED**, not simulated or claimed complete.

### 8.6 Section 28 unique coding-agent and orchestration sources — 18 Dec 2026

Sixteen additional unique candidate identities are recorded in source-status CSV rows 208–223. These rows do **not** mean that AXIMACH has installed, integrated or executed the tools.

| Source | Licence recorded | Evidence-based decision |
|---|---|---|
| [OpenCode](https://github.com/anomalyco/opencode) | MIT | Terminal coding agent candidate; requires a local checkout/terminal and configured model/provider. |
| [Goose](https://github.com/aaif-goose/goose) | Apache-2.0 | Extensible local coding agent; no local runtime or model configuration was available. |
| [Aider](https://github.com/Aider-AI/aider) | Apache-2.0 | Git-aware terminal pair-programming candidate; not launched. |
| [Cline](https://github.com/cline/cline) | Apache-2.0 | IDE/terminal agent candidate; no supported agent host session was available. |
| [Roo Code](https://github.com/RooCodeInc/Roo-Code) | Apache-2.0 | Historical only. Its owner announced the extension, cloud and router sunset for 15 May 2026 and archive of the extension repository; not selected for new use. See the [official sunset notice](https://github.com/RooCodeInc/Roo-Code-Docs/blob/main/docs/sunset.md). |
| [Continue](https://github.com/continuedev/continue) | Apache-2.0 | Public coding-agent repository; keep as a candidate, but verify current release/runtime lifecycle and compatibility before selecting. |
| [mini-SWE-agent](https://github.com/SWE-agent/mini-swe-agent) | MIT | Lightweight issue-solving agent candidate; still needs a local execution sandbox and model backend. |
| [SWE-agent](https://github.com/SWE-agent/SWE-agent) | MIT | Retain as reference; investigate mini-SWE-agent first for new work. |
| [MCO](https://github.com/mco-org/mco) | MIT | CLI-first parallel agent orchestrator. Its README says users explicitly choose provider CLIs/models and run them in parallel; it does not provide the underlying coding agents or create/manage Git worktrees. |
| [AI Orchestrator](https://github.com/RobBrautigam/ai-orchestrator) | MIT | Worktree/queue/briefing-file coordination scripts for external coding-agent CLIs; not a standalone model or coding agent. |
| [Claude Squad](https://github.com/smtg-ai/claude-squad) | AGPL-3.0 | Terminal agent-session manager; AGPL obligations and provider/session setup need review. |
| [Vibe Kanban](https://github.com/BloopAI/vibe-kanban) | Apache-2.0 | Community-maintained local workflow candidate. Bloop announced company shutdown on 10 Apr 2026, while stating the project would continue open source; remote team services were to be removed after 30 days and local workspaces would continue. Validate current community releases and local-only operation before selection. |
| [CrewAI](https://github.com/crewAIInc/crewAI) | MIT | Python role-based orchestration framework; requires a Python service and model configuration. |
| [Microsoft Agent Framework](https://github.com/microsoft/agent-framework) | MIT | Python/.NET agent framework; requires a dedicated service/runtime and model integration. |
| [CAMEL-AI](https://github.com/camel-ai/camel) | Apache-2.0 | Multi-agent framework candidate; no local Python/model runtime. |
| [MetaGPT](https://github.com/FoundationAgents/MetaGPT) | MIT | Role-based software-agent framework; no local Python/model runtime. |

**Selection result:** no coding agent, orchestrator, local model service or framework was installed. MCO is a plausible lightweight coordinator for a future environment where at least two approved coding-agent CLIs and model backends are already available; AI Orchestrator is another candidate if worktree-based parallel writing is required. Neither can be operated from this GitHub-only connector. MCO's own instructions require explicit provider selection and do not create/manage worktrees, so parallel execution still needs isolation and review. Roo Code is excluded from new adoption because its official sunset notice is explicit. Vibe Kanban is not described as shut down: the project says it continues as a community-maintained open-source project, but the company-backed remote services were being removed.

The CSV now contains **223 source rows**, including **16 additional Section 28 rows** and **29 rows explicitly marked as duplicate references**. Status totals are: 88 REPO_FOUND_ONLY, 69 NOT_INVESTIGATED, 33 VERIFIED, 29 DUPLICATE CAPABILITY, 2 NOT_VERIFIED_OFFICIAL and 2 NOT_FOUND. These are source-register metadata counts, not counts of installed, integrated or tested tools.

