# Technology Compatibility Matrix

**Target:** Existing AXIMACH React 19 / TypeScript / Vite application  
**Assessment date:** 7 December 2026

| Capability | Existing foundation | Compatibility decision | Current status |
|---|---|---|---|
| Component/UI system | React + custom AXIMACH CSS + Lucide/Tabler | Preserve; adapt primitives rather than ship a second system | Active |
| Design tokens | `aximachThemeStudio.ts`, `visualExperience.mjs` | Preserve; extend 25 style profiles | Active |
| Motion | Motion + CSS | Use shared presets; do not add GSAP for equivalent transitions | Active |
| 2D charts | ECharts | Use for real saved-data analytics; sample charts must be labelled | Active |
| Workflow graphs | @xyflow/react + persisted relationships | Preserve the route model; use graph layout/validation tests | Active |
| Validation | Zod + TypeScript | Use at import/API and untrusted structured-data boundaries | Active |
| Browser tests | Playwright | Continue existing CI; include phone/tablet/desktop acceptance | Active |
| 3D | Custom WebGL and CSS 3D | Retain current renderer; add only when a demonstrated model/viewer gap exists | Active |
| React Three Fiber / Drei | Not installed | Not justified for this slice; no dual renderer | Not adopted |
| GSAP | Not installed | Existing Motion runtime handles current transitions | Not adopted |
| TanStack Table / Virtual | Not installed | Evaluate only for measured large-table performance bottlenecks | Candidate |
| React Hook Form | Not installed | Evaluate against existing forms before migration | Candidate |
| A2UI / AG-UI / CopilotKit / Vercel AI SDK | Not installed | Require authenticated server/tool authorization and consent architecture | Candidate |
| WebGPU / WebXR | Not established by current source | Feature-detect and provide graceful fallback; not claimed | Not implemented |
| AI agents / LangGraph / OpenHands | Not production-connected | Keep development tooling out of runtime; no live agent execution claim | Not adopted |

## Runtime dependency policy

Do not install a library just because it appears in the reference list. Check framework version, peer dependencies, bundle size, mobile WebView compatibility, licensing, security, maintenance and measurable capability benefit. Reuse the current runtime where it is already adequate.

## Build and platform architecture

- Browser: Vite production bundle, Playwright smoke and visual checks.
- Android: Capacitor WebView, debug APK build, emulator acceptance.
- Windows: Electron packaging and independent launch/accessibility inspection.
- Safari/iOS and physical hardware checks require separate environments and are not inferred from Chromium or emulator success.


## Additional source compatibility — 9 December 2026

| Source | Runtime / environment requirement verified | AXIMACH fit | Decision |
|---|---|---|---|
| VoiceStudio (`debpalash/VoiceStudio`) | Bun workspace; Electron shell; local speech models / inference engines. Root and Electron manifests declare AGPL-3.0-only. | Voice workflows are not a current AXIMACH product requirement; model/runtime footprint and copyleft make in-process integration unjustified. | Study only; no integration. A separate user-launched voice tool would require model, hardware and licence evaluation. |
| HyperFrames | Node.js `>=22.19` in README; monorepo uses Bun workspaces and packages for rendering, CLI, Studio, SDK and deployment. | AXIMACH currently declares Node.js `>=20.18.0`; a shared runtime upgrade would affect Electron, CI and Android workflows. | Optional out-of-process media workspace only. Do not import its packages into the main dependency graph until a separately versioned renderer is tested. |
| Hallmark | Node.js 18+ for its zero-dependency static linter; browser render audit additionally requires Puppeteer Core + Chrome. | Hallmark is a coding-agent skill rather than a React component/runtime. AXIMACH already has Playwright for browser acceptance. | Reuse review criteria selectively; keep Playwright as the sole browser automation stack. |

No new dependencies were installed. Current AXIMACH dependencies—Motion, ECharts, React Flow, Zod, Playwright and custom WebGL—remain the preferred foundations for this implementation.

## 11 Dec 2026 — Source catalogue and anti-slop compatibility

| Source/capability | Compatibility | Decision |
|---|---|---|
| UI/UX Pro Max catalogue | Plain CSV/JSON data; zero runtime dependency | Vendored 11 datasets (984 records) and searchable with a Node CLI. |
| Original AXIMACH master spec | Existing Markdown source | Indexed 521 list entries with source-line provenance. |
| Impeccable detector | Node CLI; pinned v4.13.8 | Runs in frontend CI and emits GitHub annotations. |
| Unslop / gstack / Hallmark | Skills/review workflows | Reuse review criteria and gates; do not embed full agent harnesses. |
| SmoothUI / Cult UI / Origin UI / Magic UI | Tailwind-based React component collections | Source references; adapt only selected components to existing CSS/tokens. |
| React Bits / Animate UI | Motion components; MIT + Commons Clause | Licence restrictions recorded; no blanket dependency added. |
| ThreeUI Community | MIT React package; peer Three.js >=0.149 | Not installed because AXIMACH currently has custom WebGL and no Three dependency; add only for a demonstrated model-viewer gap. |
| CopilotKit / A2UI / AG-UI | Agent UI or agent-user protocol | Future integration candidates; existing authentication, validation and approval boundaries must remain authoritative. |
| AutoAnimate | Additional animation utility | Rejected as duplicate of existing Motion runtime. |

No Tailwind, GSAP, Three.js, R3F, Drei, CopilotKit or Vercel AI SDK dependency was added in this pass.
