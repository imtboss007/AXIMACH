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
