# Motion, VFX and spatial capability inventory

**Audit date:** 13 December 2026  
**Scope:** Existing AXIMACH implementation only. This inventory distinguishes active code from planned concepts and records known gaps; a catalogue entry is not proof of a renderer.

## 1. Shared motion runtime

| Capability | Existing implementation | Evidence / behaviour |
|---|---|---|
| User preference | `src/experience/experiencePreferences.ts` | Stores system/reduced/balanced/expressive mode, bounded motion scale (0.8–1.25) and off/ambient/showcase VFX mode under a separate preference key. It does not write manufacturing records. |
| Runtime | `src/experience/ExperienceRuntime.tsx` | `MotionConfig`, OS reduced-motion override, visibility, resize, storage and connection-change listeners; listeners are removed on cleanup. |
| Named transitions | `src/experience/motionPresets.ts` | 11 named UI transition presets; reduced mode avoids spatial movement and scale. |
| Settings | `src/experience/ExperienceControls.tsx` | One application-level control surface. It now includes an explicit Reset motion & effects action which restores saved application defaults. |
| Showcase | `src/experience/ExperienceShowcase.tsx` | Local interaction/motion/VFX/3D/data/accessibility previews; particle preview has requestAnimationFrame cancellation, resize observation, hidden-page and reduced-motion handling. It is not production particle telemetry. |
| Additional pattern lab | `src/experience/AdditionalDesignLab.tsx`, `ComponentGallery.tsx` | Dedicated previews for background, typography, navigation and 20 component patterns. |

Motion ownership is split deliberately: Theme Studio owns design/appearance previews, Settings owns application-wide motion preferences, and manufacturing workspaces own their record-specific interactions. A separate global animation framework has not been introduced.

## 2. Registered effects

The single registry is `src/experience/vfxRegistry.ts`. The five active entries are CSS effects:

| ID | Runtime surface | Cost | Runtime gate |
|---|---|---:|---|
| `focus-halo` | Controls, workspaces | Low | Ambient or showcase, user enabled, visible, motion allowed |
| `route-flow-emphasis` | Graphs | Low | Ambient or showcase, user enabled, visible, motion allowed |
| `workspace-surface-hover` | Workspaces | Low | Ambient or showcase, user enabled, visible, motion allowed |
| `operational-status-glow` | Controls, workspaces | Low | Ambient or showcase, user enabled, visible, motion allowed |
| `hero-light-sweep` | Hero/showcase | Medium | Showcase only, user enabled, visible, motion allowed |

Three high-cost WebGL concepts are marked `planned` and are excluded by `resolveEnabledVfx`: `particle-field`, `flow-field` and `volumetric-lighting`. Their registry descriptions explicitly say that the renderer/performance budget or shader is not yet implemented. The settings screen exposes the VFX mode selector and lists active versus planned entries; it does not claim the planned items are running.

## 3. Spatial and graph surfaces

| Surface | Source | Data / lifecycle |
|---|---|---|
| Process Scene 3D | `src/ProcessUniverse3D.tsx` + `src/ProcessScene3D.tsx` | Receives saved operation records, material routes, transport legs, relationships and process catalogue data. Geometry is built from those records and operation metadata. The owner component gates continuous motion by reduced-motion, low-power and document visibility; it pauses offscreen through IntersectionObserver and cancels animation frames/listeners on cleanup. Manual drag and record selection remain available. |
| Manufacturing Universe graph | `src/ManufacturingEcosystemGraph.tsx` + `src/ManufacturingGraphCanvas.tsx` | Uses saved company, factory, machine, maintenance, downtime, tooling, fixture, resource, order, component, vendor, process, operation, material, quality, transport, finance and contact records. Nodes retain source context; users can search, filter, expand, connect, navigate and export. Layout preferences are local display state. |
| Process scene renderer | `src/ProcessScene3D.tsx` | WebGL mesh renderer; redraws on resize, data/layout change and manual interaction. IntersectionObserver and document visibility stop its continuous frame loop; cleanup disconnects observers and listeners. |
| Process sphere shader | `src/ProcessUniverseWebGLCore.tsx` | WebGL shader surface with ResizeObserver and MotionValue listener cleanup. It is an imported helper in the process universe source; use in a particular production route must be confirmed before counting it as an active screen. |
| AXIMACH hero sphere | `src/AXIMACHWebGLSphere.tsx` | Decorative WebGL shader with resize observation and cleanup of listeners and GL objects. |
| Experience Lab 3D preview | `src/experience/ExperienceShowcase.tsx` | Pointer-responsive preview, separate from manufacturing record geometry. Reduced-motion/static and low-power controls apply. |

## 4. Verified constraints and known gaps

- OS reduced motion overrides the user's selected motion mode.
- The runtime detects save-data, device memory, hardware concurrency, coarse pointer, WebGL2 availability and hidden document state. Low-power/reduced/hidden gates suppress registered effects.
- The Process Scene owns actual saved operation, route and transport context; the Manufacturing Universe is based on stored manufacturing records. No synthetic live factory telemetry is added by this layer.
- The Process Scene now marks WebGL context/shader/program failure, keeps its DOM route labels/connectors over a tokenized static fallback plate, disposes partial shader/program resources and reinitializes on context restoration. This fallback retains route access but does not reproduce the 3D machine meshes. The separate hero-sphere helper still lacks a complete no-WebGL fallback and context-restoration path.
- The current runtime identifies low capability but does not yet provide a measured, user-selectable quality tier for every GPU scene. Representative low/high-end performance measurements are also outstanding.
- Some repeated motion implementations still exist outside the shared presets. Consolidation is not complete.
- The separate `WebGLProcessUniverse3D.tsx` implementation has no confirmed route mount from the source references reviewed in this audit; it should not be treated as a production screen until an import/route is established.

## 5. Owner-supplied effects: evidence still required

The feature specification names Action spiral, Dynamic hand, Infinite gallery, Zero gravity, 3D environment and Dust hologram. Their detailed visual triggers, movement, content and supplied source captures are not available in the checked-in evidence reviewed for this audit. No visual behaviour is inferred from the names alone. All six therefore remain **DEFER pending source/capture review**; no production implementation is claimed.

## 6. Remaining engineering work

1. Add reliable WebGL initialization-failure and context-loss fallback for Process Scene and hero surfaces, including cleanup of partially created shader/program resources.
2. Confirm route usage and ownership of duplicate/alternate WebGL components before removal or reuse.
3. Add a bounded, explicit quality tier for applicable GPU scenes and measure representative lower- and higher-capability devices using a recorded method.
4. Consolidate repeated motion helpers where it improves workflow consistency without imposing animation on data-entry.
5. Inspect the six owner-supplied captures/source references, then make evidence-backed decisions and validate any approved previews on mobile and desktop.

## 7. Validation references

- `tests/aximach-visual-experience-engine.test.mjs`
- `tests/aximach-ecosystem-graph-progressive.test.mjs`
- CI workflow runs for the existing browser, Android and desktop acceptance paths.

This is a source audit, not a claim that all remaining tasks or platform acceptance criteria have passed.


**Process Scene fallback update:** WebGL context creation or shader/program setup failure now retains the route's HTML operation/material/transport labels and relationship controls above a static theme-aware canvas plate. WebGL context loss pauses the frame loop; restoration reinitializes the renderer. Partial shader/program allocations are disposed. The fallback intentionally does not claim 3D mesh parity.
