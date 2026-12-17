# AXIMACH source repository intelligence register

**Governing source:** `docs/MASTER_UI_UX_VFX_MOTION_CREATIVE_ENGINEERING_SPEC.md`, section 2.  
**Source revision:** `1e0c67d6a6601e3586fc81d68cbc8a6d33936606` on `feat/aximach-creative-technique-intelligence`.  
**Purpose:** Preserve the user's actual A–K source register and make verification state explicit.

## Count and interpretation

The governing source contains **157 named entries across 11 groups**. After de-duplicating repeated names and explicit repository URLs, the register contains approximately 143 distinct source names. These entries are a mixture of GitHub repositories, named tools, APIs, commercial platforms and reference collections; they are **not 143 verified GitHub repositories**. A name is not proof of existence, licence or compatibility.

## Verified source audit

| Source | Status and finding |
|---|---|
| [heydamir/unslop](https://github.com/heydamir/unslop) | VERIFIED — CC BY 4.0 reference skill; audit signs and pass order inspected |
| [garrytan/gstack](https://github.com/garrytan/gstack) | VERIFIED — MIT agent workflow; design-review/design-motion/design-taste inspected |
| [ruvnet/ruflo](https://github.com/ruvnet/ruflo) | VERIFIED — MIT agent meta-harness; not a UI component library |
| [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | VERIFIED — MIT design/lint skill; 50 themes and gate model inspected |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | VERIFIED — Apache 2.0; 62 deterministic slop rules and 24 commands described |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | VERIFIED — MIT structured design catalogue; data copied into AXIMACH |
| [alchaincyf/huashu-design](https://github.com/alchaincyf/huashu-design) | VERIFIED — MIT; 92 design styles and design/animation references inspected |
| [alchaincyf/huashu-motion](https://github.com/alchaincyf/huashu-motion) | VERIFIED — MIT motion-design references inspected |
| [emilkowalski/skills](https://github.com/emilkowalski/skills) | VERIFIED — UI and performance cheat sheets inspected; licence pending |
| [vercel-labs/web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines) | VERIFIED — interface/accessibility/performance rules inspected; licence pending |
| [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | VERIFIED — Apache 2.0 video/composition engine; optional storytelling/VFX candidate |
| [VoiceStudio-Labs/VoiceStudio](https://github.com/VoiceStudio-Labs/VoiceStudio) | VERIFIED — AGPL-3.0 audio application; no code transplant without copyleft review |
| [OpenHands/OpenHands](https://github.com/OpenHands/OpenHands) | URL/repository verified; detailed compatibility audit pending |
| [langchain-ai/langgraph](https://github.com/langchain-ai/langgraph) | URL/repository verified; detailed compatibility audit pending |
| [nrwl/nx](https://github.com/nrwl/nx) | URL/repository verified; detailed compatibility audit pending |
| [ag-ui-protocol/ag-ui](https://github.com/ag-ui-protocol/ag-ui) | URL/repository verified; detailed compatibility audit pending |
| [xyflow/xyflow](https://github.com/xyflow/xyflow) | existing AXIMACH stack and source repo verified |
| [supabase/supabase](https://github.com/supabase/supabase) | URL/repository verified; detailed compatibility audit pending |
| [dexie/Dexie.js](https://github.com/dexie/Dexie.js) | URL/repository verified; detailed compatibility audit pending |
| [powersync-ja/powersync](https://github.com/powersync-ja/powersync) | URL/repository verified; detailed compatibility audit pending |
| [temporalio/temporal](https://github.com/temporalio/temporal) | URL/repository verified; detailed compatibility audit pending |
| [microsoft/playwright](https://github.com/microsoft/playwright) | existing AXIMACH CI usage and source repo verified |
| [vitest-dev/vitest](https://github.com/vitest-dev/vitest) | URL/repository verified; detailed compatibility audit pending |
| [renovatebot/renovate](https://github.com/renovatebot/renovate) | URL/repository verified; detailed compatibility audit pending |
| [stoplightio/spectral](https://github.com/stoplightio/spectral) | URL/repository verified; detailed compatibility audit pending |
| [backstage/backstage](https://github.com/backstage/backstage) | URL/repository verified; detailed compatibility audit pending |
| [vercel/turborepo](https://github.com/vercel/turborepo) | URL/repository verified; detailed compatibility audit pending |
| [microsoft/rushstack](https://github.com/microsoft/rushstack) | URL/repository verified; detailed compatibility audit pending |

### Compatibility decisions

- Existing AXIMACH runtime already includes React 19, Motion, ECharts and XYFlow. Prefer these existing capabilities before introducing another runtime.
- Use design and technique catalogues as decision support. Do not install all frameworks or copy whole agent applications into AXIMACH.
- Treat VoiceStudio's AGPL-3.0 separately from MIT/Apache/CC-BY sources.
- Treat VFX/video engines as optional content-production tools, not default dashboard dependencies.
- Prioritise sources that materially improve manufacturing workflows, mobile usability, accessibility, responsive behaviour, visual quality and automated verification.

## UI/UX Pro Max catalogue imported into the feature branch

**Source:** [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)  
**Licence:** MIT; exact upstream `LICENSE` is retained at `data/design-intelligence/ui-ux-pro-max/LICENSE`.  
**Snapshot date in upstream catalogue summary:** 26 November 2026.

The following source data files are now vendored and searchable from AXIMACH:

| Dataset | Records | Meaning |
|---|---:|---|
| `ui-reasoning.csv` | 194 | Interface decision profiles |
| `ux-guidelines.csv` | 141 | UX and accessibility guidelines |
| `styles.csv` | 89 | 80 searchable style records plus 9 deprecated records |
| `motion.csv` | 20 | Motion presets |
| `charts.csv` | 25 | Chart-type recommendations |
| `colors.csv` | 194 | Product colour palettes |
| `typography.csv` | 74 | Typography pairings |
| `react-performance.csv` | 44 | React performance guidelines |
| `app-interface.csv` | 32 | App-interface patterns and UX guidance |
| `react.csv` | 66 | React stack-specific guidelines |
| `icons.csv` | 105 | Curated icon records |
| **Total** | **984** | **Mixed catalogue records—not 984 unique techniques** |

The source summary separately reports 1,934 Google Font records, 1,512 upstream Phosphor icon records and 1,346 stack guidelines across 23 stacks; those large indexes are not all imported. The React stack slice was selected because AXIMACH is a React application.

### AXIMACH search and validation

The feature branch now contains:

- `scripts/aximach-design-intelligence.mjs` — zero-dependency CSV search CLI with catalogue and manufacturing-context queries.
- `tests/aximach-design-intelligence.test.mjs` — CSV parser, source-count, search and manufacturing-shortlist regression tests.
- `package.json` commands: `design:intelligence:summary`, `design:intelligence:manufacturing`, `test:design-intelligence`.
- The regression test is included in `test:functional`, so CI checks the vendored catalogue.

Examples:

```bash
npm run design:intelligence:summary
npm run design:intelligence:manufacturing
node scripts/aximach-design-intelligence.mjs search "process map mobile accessibility" --limit 20
node scripts/aximach-design-intelligence.mjs search "quality inspection manufacturing" --catalog reasoning,ux,charts
```

The CLI surfaces recommendations with their originating dataset and source fields. It does not automatically apply a visual treatment to production screens.

### Original 400+ source material: indexed, not approximated

The AXIMACH master specification itself has now been indexed as a searchable CSV at `data/design-intelligence/aximach-master-spec-index.csv`. It contains **521 explicit list entries** from Sections 3–10, with original text, section, subsection and source-line provenance:

| Source section | Indexed entries |
|---|---:|
| UI/UX design intelligence | 95 |
| Motion graphics and VFX | 96 |
| Design style library | 25 |
| Visualisation and data interfaces | 35 |
| AI-native and generative interfaces | 19 |
| Responsive PC/tablet/mobile engineering | 28 |
| Virtualisation and device test lab | 21 |
| Performance, accessibility and security | 202 |
| **Total** | **521** |

There are 519 distinct text strings in those 521 list entries. The index includes techniques, principles, acceptance rules and engineering constraints; it must not be described as 521 unique visual effects.

The five original AXIMACH creative sections and the wider requirements sections are preserved exactly from the governing source. The CLI now searches both the 521-entry master-spec index and the imported UI/UX Pro Max datasets.

### Recovered 441-name GitHub component and technique catalogue

The earlier AXIMACH source recovery document and CSV were located and carried into the active PR branch:

- `data/design-intelligence/recovered-github-techniques-441.csv` — 441 distinct normalized names, with source repository and pinned source URL columns.
- 460 source records were scanned from four repositories; 19 repeated name occurrences were retained as secondary references, not double-counted.
- Categories: 39 motion/animation; 68 backgrounds/shaders/procedural visuals; 48 composed visual components; 35 micro-interactions/controls; 33 typography effects; 78 documented visual/component patterns; 48 AI-native interface patterns; 6 motion-oriented components; 51 UI/interaction primitives; 21 visual/interaction building blocks; 33 reusable motion primitives.

| Source repository | Scanned entries | Source revision | Licence boundary |
|---|---:|---|---|
| [DavidHDev/react-bits](https://github.com/DavidHDev/react-bits) | 223 | `c58b18c20c0ef0e22a22b01fec3ae2ff59f5d5e3` | MIT + Commons Clause; preserve restrictions |
| [magicuidesign/magicui](https://github.com/magicuidesign/magicui) | 78 | `2ef6969696aa8ddea19dbaf9a77536285e318694` | GitHub metadata reports MIT |
| [nolly-studio/cult-ui](https://github.com/nolly-studio/cult-ui) | 126 | `d71b1428b811c2779d46ea41b7ef8c9f9c9991c2` | GitHub metadata reports MIT |
| [ibelick/motion-primitives](https://github.com/ibelick/motion-primitives) | 33 | `120f64f6ca60348e251f929e9c81f11ccbe45eda` | GitHub metadata reports MIT; root licence file not retrieved in the current check |

The full source-level detail and duplicate resolution remain in `docs/RECOVERED_GITHUB_DESIGN_TECHNIQUE_CATALOG.md`. The CLI indexes this 441-name catalogue independently as `recoveredTechniques`. It does not imply every component is adopted.

**Adoption decisions:** `data/design-intelligence/recovered-technique-adoption-matrix.csv` contains one row per each of the 441 recovered entries. Selected mapping includes: AnimatedNumber/CountUp = IMPLEMENTED_ADAPTED; AnimatedList/animated-group = EXISTING_EQUIVALENT via operation-row stagger; progress/animated-circular-progress-bar = EXISTING_EQUIVALENT using saved quantities; ModelViewer = DEFER_REAL_CAD_ASSET; dotted-map = DEFER_GEO_PROVENANCE; Dock = DEFER_DUPLICATE_NAVIGATION; decorative shaders/backgrounds = SHOWCASE_ONLY; AI-native elements = DEFER_AGENT_APPROVAL. Remaining patterns receive category-based review decisions instead of being marked as implemented.

**Combined searchable inventory:** 521 original AXIMACH master-spec entries + 984 UI/UX Pro Max records + 157 A–K source-status rows + 441 recovered GitHub technique names = **2,103 structured records**. Categories and sources overlap conceptually, so this is not 2,103 unique techniques.

### Other inspected design and anti-slop sources

| Source | Reusable capability | AXIMACH decision |
|---|---|---|
| [Unslop](https://github.com/heydamir/unslop) | Screen redline sequence, anti-slop signs, spacing/type/colour/motion tokens | Adapt audit sequence and rules; retain CC BY 4.0 attribution |
| [gstack](https://github.com/garrytan/gstack) | Design review, motion doctrine, measured design-taste workflow | Reuse principles and review gates; do not install the whole agent harness |
| [Hallmark](https://github.com/Nutlope/hallmark) | Fifty material themes, non-negotiable quality floor, rendered lint gates | Adopt relevant quality gates; do not replace the existing industrial product design |
| [Impeccable](https://github.com/pbakaus/impeccable) | Twenty-four design commands and 62 deterministic anti-slop rules | Evaluate its free CLI detector for CI; avoid runtime dependencies |
| [Huashu Design](https://github.com/alchaincyf/huashu-design) | Ninety-two style directions, design critique, animation and web references | Use selective style/motion recipes; its 430+ claim is a reference/assets/scripts collection, not 430 distinct techniques |
| [Huashu Motion](https://github.com/alchaincyf/huashu-motion) | Motion craft, rhythm, camera and composition guidance | Adapt optional demo/experience motion, not perpetual dashboard motion |
| [HyperFrames](https://github.com/heygen-com/hyperframes) | HTML-based video/composition engine | Optional product-demo output; Apache 2.0 |
| [VoiceStudio](https://github.com/VoiceStudio-Labs/VoiceStudio) | Local voice production | Separate AGPL-3.0 product; no code transplant without copyleft review |

### Additional GitHub alternatives discovered from the source names

| Source | What its own repository says | Licence / stack | AXIMACH decision |
|---|---|---|---|
| [SmoothUI](https://github.com/educlopez/smoothui) | Reusable animated React UI components | MIT; React + Tailwind CSS + Motion | Reference and selectively adapt; do not add Tailwind or a second motion layer |
| [ThreeUI Community](https://github.com/MengTo/threeui) | 50 Community parent components, 141 free variant records and 23 singleton components; 3D component catalogue | MIT; optional 3D/Three.js integration | Strong optional source for product/model viewers; adapt only relevant 3D components and verify asset/runtime cost |
| [Cult UI](https://github.com/nolly-studio/cult-ui) | 150+ animated components; copy-and-paste source | MIT; Tailwind CSS v4 + shadcn tokens + Motion | Good component reference; adapt selected source to AXIMACH tokens instead of installing its Tailwind/shadcn stack |
| [Origin UI](https://github.com/shadcn/originui) | Hundreds of React components; shadcn-style copy/paste registry | MIT; Tailwind CSS + React | Useful layout/form/component reference; no wholesale import because AXIMACH has no Tailwind |
| [React Bits](https://github.com/DavidHDev/react-bits) | 215+ animated components/backgrounds across text, animation, components, micro-interactions and backgrounds | MIT + Commons Clause; CSS/Tailwind variants | Restricted-use source. Its own licence permits inclusion in an application but restricts selling/redistributing components or a substantially similar hosted tool. Not treated as plain MIT |
| [Animate UI](https://github.com/imskyleen/animate-ui) | Animated drop-in primitives for Radix UI, Base UI and React Aria | MIT + Commons Clause; Motion | Similar restriction; useful for pattern references, but not a new dependency unless a concrete gap remains |
| [AutoAnimate](https://github.com/formkit/auto-animate) | Zero-configuration DOM transition utility for React and other frameworks | MIT | Do not add; AXIMACH already uses Motion, so this would duplicate the animation runtime |
| [Unlumen UI docs](https://github.com/leovvx/unlumen-ui-docs) | Documentation repository surfaced by GitHub search | Exact component source/owner needs confirmation | Not yet verified as the named component library |
| [Skiper UI search result](https://github.com/nischayhq/skiper-ui) | A clone/project inspired by Skiper UI, not verified as the official source | Licence not found in the inspected root | Do not treat the clone as the official source |
| [Animmaster library search result](https://github.com/manaogabs/animmaster-library) | Repository name found; root README/licence could not be retrieved from the inspected ref | NOT FOUND/NEEDS VERIFICATION | No code reuse until source and licence are confirmed |

### AI-native protocol and component choices

| Source | Verified capability | AXIMACH decision |
|---|---|---|
| [CopilotKit](https://github.com/CopilotKit/CopilotKit) | MIT; React agent UI, generative UI, shared state and human-in-the-loop | Candidate for a future agent panel; no provider or paid service added |
| [A2UI](https://github.com/a2ui-project/a2ui) | Apache 2.0; schema-validated UI-as-data, renderer/component catalogue and agent SDKs | Strong future option for safe dynamic manufacturing forms; do not permit arbitrary executable UI |
| [AG-UI](https://github.com/ag-ui-protocol/ag-ui) | MIT; event-stream protocol for agent ↔ user-app interaction | Strong protocol candidate if/when AXIMACH adds a real agent workflow |
| [Vercel AI SDK](https://github.com/vercel/ai) | Apache 2.0 | Provider abstraction only; no provider key or paid API authorised, so no runtime integration yet |

**Compatibility baseline:** AXIMACH uses React 19, Motion, ECharts and XYFlow; the audited package does not include Tailwind. The source decision is therefore selective source adaptation, not wholesale framework migration.

### Machine-readable investigation status for every A–K entry

`data/design-intelligence/source-repository-status.csv` preserves all **157 original list entries**, including repeats and entries that are products/APIs rather than GitHub repositories.

| Status | Entries | Meaning |
|---|---:|---|
| VERIFIED | 36 | Original 157-entry A–K subset; reconciled 13 Dec 2026 |
| REPO_FOUND_ONLY | 13 | Original 157-entry A–K subset; full source/licence audit remains |
| NOT_VERIFIED_OFFICIAL | 3 | Original 157-entry A–K subset; official identity remains unresolved |
| NOT_INVESTIGATED | 105 | Retained in the backlog; existence/licence/compatibility not yet claimed |

The status list is also searchable through:

```bash
node scripts/aximach-design-intelligence.mjs search "license MIT" --catalog sourceRegister
node scripts/aximach-design-intelligence.mjs search "needs compatibility" --catalog sourceRegister
```

## Original A–K register (preserved)

## 2. Complete source repository register

Investigate every named source below. A name is not proof that a GitHub repository exists. Verify the exact repository, official documentation, owner, source code, licence, maintenance status and actual capabilities. Do not silently omit ambiguous entries. Mark them for verification.

### A. Virtualisation, operating systems and device testing

- Veyra — https://github.com/Artleboss2/Veyra
- EmberbirdOS — https://github.com/BangerSoul/EmberbirdOS
- Vectras VM — https://github.com/xoureldeen/Vectras-VM-Android
- QubeVM — https://github.com/rhn-1k/QubeVM
- VirtualBox — https://github.com/VirtualBox/virtualbox
- QEMU — https://github.com/qemu/qemu
- Android Emulator Container Scripts — https://github.com/google/android-emulator-container-scripts
- Waydroid — https://github.com/waydroid/waydroid
- Bliss OS — https://github.com/BlissRoms-x86/BlissOS
- Android-x86 — https://github.com/android-x86/android-x86

### B. AI coding agents and engineering workflows

- Unslop
- gstack
- Ruflo
- OpenHands — https://github.com/OpenHands/OpenHands
- LangGraph — https://github.com/langchain-ai/langgraph
- Nx — https://github.com/nrwl/nx
- Vercel Agent Skills
- VoltAgent / awesome-design-md
- Impeccable
- Taste Skill
- UI UX Pro Max
- UI Skills
- Emil Kowalski Skills
- Hallmark
- Anthropic Skills

### C. UI libraries, design systems and component collections

- Unlumen UI
- Magic UI
- SmoothUI
- Generative UI
- Skiper UI
- Animmaster Lib
- ThreeUI
- React Bits
- Cult UI
- Origin UI
- Aceternity UI
- Motion Primitives
- shadcn/ui
- Radix UI
- Mantine
- DaisyUI
- Animate UI
- CopilotKit
- VoltAgent / awesome-design-md

### D. AI-native interfaces, streaming UI and agent protocols

- CopilotKit
- A2UI
- Vercel AI SDK
- AG-UI — https://github.com/ag-ui-protocol/ag-ui
- LangGraph
- OpenHands
- Ruflo
- Generative UI
- SwarmVault
- AnythingLLM
- Khoj
- AFFiNE
- AppFlowy

### E. Frontend architecture, state, data and testing

- React Flow / xyflow — https://github.com/xyflow/xyflow
- React Three Fiber
- React Three Drei
- GSAP
- React Hook Form
- Zod
- React Grid Layout
- TanStack Table
- TanStack Virtual
- Apache ECharts
- Supabase — https://github.com/supabase/supabase
- Dexie.js — https://github.com/dexie/Dexie.js
- PowerSync — https://github.com/powersync-ja/powersync
- Temporal — https://github.com/temporalio/temporal
- Playwright — https://github.com/microsoft/playwright
- Vitest — https://github.com/vitest-dev/vitest
- Renovate — https://github.com/renovatebot/renovate
- Spectral — https://github.com/stoplightio/spectral
- Backstage — https://github.com/backstage/backstage
- Turborepo — https://github.com/vercel/turborepo
- Rushstack — https://github.com/microsoft/rushstack

### F. Web crawling, browser automation and search

- Crawl4AI
- Scrapling
- ScrapeGraphAI
- Browser Use
- Crawlee
- Scrapy
- Playwright
- Apify
- SearXNG
- OpenSERP
- AnyCrawl
- Agent Reach

### G. Lead generation, enrichment and GTM intelligence

- CompanyScope MCP
- OpenGTM
- OpenProspector
- OpenEnrich
- OpenOutreach
- Open Hunter
- Company Contact Scraper
- Radial Lead Scraper
- BlitzProspector
- Scout — varun-io-eng/Scout
- GeoLeadScraper
- DataForge
- KeeLead
- Leadgen
- OpenBower
- Bricks
- Apollo
- Reacher / check-if-email-exists
- OpenComps
- Awesome GTM
- Awesome AI Lead Generation
- Treg

### H. Geospatial and mapping

- Pelias
- Photon
- Overpass API
- OSMnx
- Locus
- OpenStreetMap-related tools
- GeoLeadScraper

### I. Finance, property, sanctions and business intelligence

- OpenBB
- OpenSanctions
- Indian Banking Dashboard
- BankPulse – BFSI Analytics
- Awesome Real Estate APIs
- Global Property Price Data
- House Prices Global
- OpenAVMKit
- World Company Database
- OpenComps

### J. Knowledge, research, prompts and observability

- AFFiNE
- AppFlowy
- AnythingLLM
- Khoj
- SwarmVault
- Open Prompt Gallery
- Langfuse
- Promptfoo
- prompts.chat
- YouMind
- PromptHero
- Medi Gen AI

### K. Additional explicit repositories

- https://github.com/nrwl/nx
- https://github.com/OpenHands/OpenHands
- https://github.com/langchain-ai/langgraph
- https://github.com/ag-ui-protocol/ag-ui
- https://github.com/supabase/supabase
- https://github.com/dexie/Dexie.js
- https://github.com/powersync-ja/powersync
- https://github.com/xyflow/xyflow
- https://github.com/temporalio/temporal
- https://github.com/microsoft/playwright
- https://github.com/vitest-dev/vitest
- https://github.com/renovatebot/renovate
- https://github.com/stoplightio/spectral
- https://github.com/backstage/backstage
- https://github.com/turborepo/turborepo
- https://github.com/microsoft/rushstack

Deduplicate repeated entries but retain their relationships and original source references.

## Audit workflow

Every item is to be assigned one of the governing statuses:

- VERIFIED
- VERIFIED BUT NOT MAINTAINED
- VERIFIED COMMERCIAL SERVICE
- VERIFIED REFERENCE COLLECTION
- NEEDS COMPATIBILITY TEST
- NEEDS LICENSE REVIEW
- DUPLICATE CAPABILITY
- INCOMPATIBLE
- NOT FOUND
- NOT INVESTIGATED

For each investigated item, record: canonical URL, repository owner, source revision, licence file, maintenance evidence, reusable capability, current AXIMACH equivalent, integration decision, security/performance effect and evidence.

**Do not mark a source as integrated merely because it was read. Do not mark a technique as implemented merely because it exists in a catalogue.**


## 13 Dec 2026 — Four-inventory count and status reconciliation

The original A–K source inventory remains 157 entries (IDs 1–157). The current source-repository-status.csv has 159 rows because two independently investigated PowerSync successor repositories were appended as rows 158–159. They are supplementary repository records, not changes to the governing original source list.

| Inventory | Rows |
|---|---:|
| Original AXIMACH master-spec index | 521 |
| UI/UX Pro Max catalogues (11 source families) | 984 |
| Original A–K source entries | 157 |
| Recovered GitHub design-technique names | 441 |
| **Core mixed structured records** | **2,103** |
| Separately appended PowerSync successor rows | 2 |
| **Current register-inclusive count** | **2,105** |

The A–K statuses for IDs 1–157 are: 36 VERIFIED, 28 REPO_FOUND_ONLY, 3 NOT_VERIFIED_OFFICIAL, 2 NOT_FOUND, 7 DUPLICATE CAPABILITY and 81 NOT_INVESTIGATED. Across all 159 current rows, there are 38 VERIFIED, 13 REPO_FOUND_ONLY, 3 NOT_VERIFIED_OFFICIAL and 105 NOT_INVESTIGATED. The 105 unresolved entries remain an open verification obligation.

The 441-row adoption matrix maps decisions for the 441 recovered names; it is not an additional set of source techniques. All totals are inventory row counts and must not be described as unique techniques. Reproduce the reconciliation with `node scripts/aximach-design-intelligence.mjs reconcile`.

## V8 source status reconciliation — 17 Dec 2026

The detailed appendix decisions and exact unresolved row list are in [V8_ADDED_SOURCE_DECISIONS.md](V8_ADDED_SOURCE_DECISIONS.md). The source-status CSV has been updated using live GitHub repository metadata for 24 previously unresolved/duplicate URL entries. Current counts: 38 VERIFIED, 28 REPO_FOUND_ONLY, 3 NOT_VERIFIED_OFFICIAL, 2 NOT_FOUND, 7 duplicate entries, and 81 NOT_INVESTIGATED. REPO_FOUND_ONLY is metadata-level identity evidence only, not full implementation or compatibility approval.


## 5.1 Original versus current source-row status counts — corrected 17 Dec 2026

The A–K subset (IDs 1–157) now reconciles to **36 VERIFIED, 28 REPO_FOUND_ONLY, 3 NOT_VERIFIED_OFFICIAL, 2 NOT_FOUND, 7 DUPLICATE CAPABILITY and 81 NOT_INVESTIGATED**. The complete CSV (159 rows) reconciles to **38 VERIFIED, 28 REPO_FOUND_ONLY, 3 NOT_VERIFIED_OFFICIAL, 2 NOT_FOUND, 7 DUPLICATE CAPABILITY and 81 NOT_INVESTIGATED**. The two additional VERIFIED entries are the two separately appended PowerSync successor rows (158–159). These are source-register record counts, not unique technologies or implemented capabilities.
