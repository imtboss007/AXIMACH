# Performance Audit

**Assessment date:** 7 December 2026  
**Scope:** Existing visual-experience changes; not a full application profiling report.

## Implemented safeguards

- Existing Motion and CSS are reused; no GSAP/R3F/Three.js or other new runtime package was added.
- Motion preferences are bounded and local to visual preferences; OS reduced-motion overrides an expressive choice.
- Runtime suppresses VFX under reduced motion, low-power/data-saver conditions and hidden-tab state.
- VFX registry allows only entries marked active. Heavy particle/flow/volumetric descriptors remain planned and cannot be enabled by the registry.
- The new Experience Lab particle canvas caps pixel ratio at 1.5, observes resize, cancels its animation frame on unmount and renders a static frame under OS reduced-motion preference.
- Canvas particle count and connection threshold are deliberately small; it is isolated to a preview in Theme Studio.
- 25 visual-language treatments use CSS tokens and scoped selectors rather than adding parallel component frameworks.
- Existing app module workspaces remain lazy-loaded.

## Measurements not yet available

No controlled before/after performance trace, memory profile, GPU frame-time benchmark, WebGL context-loss drill, low-end physical Android test or Lighthouse/Core Web Vitals report is claimed for this slice. CI build success is not a performance benchmark.

## Required profiling

1. Capture bundle and route chunk sizes before/after.
2. Profile 60-second sessions on low- and mid-tier Android devices.
3. Track canvas/3D frame time, long tasks, heap growth and WebGL context loss.
4. Test background/foreground, resize/orientation change and unmount/reopen cycles.
5. Compare reduced-motion, VFX Off and Showcase modes.
6. Ensure animation does not delay form submission, saving, inspection or dispatch actions.
7. Set measurable performance budgets before promoting planned GPU effects into active registry state.

## 11 Dec 2026 — Source catalogue performance and anti-slop gate

The UI/UX Pro Max React stack/performance catalogue and Impeccable anti-slop detector are now available to the project. `npx impeccable@4.13.8 detect --github src/` is invoked by the frontend CI workflow. The step emits source annotations for design findings; detector execution errors fail the step. It is a source-pattern audit only; contrast, text size and rendered-page rules still require the browser URL scan described by Impeccable's own README.

The new catalogue search CLI parses vendored CSV/JSON without adding a runtime dependency. No additional animation or UI framework was installed. Controlled performance traces, low-memory device tests and GPU profiling are still outstanding.


## 13 Dec 2026 — CI evidence boundary

The last fully successful required platform workflow is [#6960](https://github.com/imtboss007/AXIMACH/actions/runs/49124606005) on code head `3dd17e65b6e3ed193857e03d346c3e9842d33dc2`. It passed the manufacturing/module suite, browser build/acceptance, Windows package and independent app launch inspection, Android APK and Android 12/API 31 emulator. This is a build/functional/accessibility baseline, not a benchmark.

The current follow-up series includes semantic theme tokens, source-count reconciliation and Process Scene WebGL fallback/resource cleanup. Workflow #6969 is pending for the corresponding latest code head. There is still no controlled bundle-size delta, Lighthouse/Core Web Vitals run, low-end physical Android trace, GPU frame-time measurement, heap-growth profile or constrained-network loading measurement. No performance budget or quantified speed improvement is claimed.


## 19 Dec 2026 — P5 current evidence boundary

The Factory graph arrow acceptance passed in workflow #7229 on code head 8d5a053d with 11 process cells and 18 grouped saved links in its browser fixture. That establishes a functional graph-rendering check, not a performance benchmark.

The Android APK, Windows installer and Android 12 API 31 emulator jobs also passed in #7229, but package success does not establish frame-time, memory or startup budgets. Run #7230 contains new off-canvas navigation changes and must be superseded by a successful exact-head run before drawing current platform conclusions.

Still outstanding: controlled startup timing; compressed/gzip initial and route-chunk budgets; Lighthouse/Core Web Vitals; low/mid-tier physical Android profiling; 60-second frame-time and long-task traces; heap/GPU memory growth; WebGL context-loss/reopen; and high-node/high-edge pan/zoom/select latency. The GitHub-only connector cannot profile the owner's physical device. No numeric performance improvement or performance-pass claim is made.
