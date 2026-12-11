# AXIMACH — 19 UX and motion principles implementation register

**Assessment date:** 9 December 2026  
**Scope:** first applied slice of PR #33, using the existing Motion package and current React/CSS architecture.

| # | Principle | Implementation | Status | Limitation / acceptance rule |
|---:|---|---|---|---|
| 1 | Rolling Numbers | Record-derived numeric dashboard KPIs animate from the prior value using MotionValue; reduced motion writes the value immediately. | Implemented on dashboard metrics | Text/percent strings remain static; no synthetic live readings. |
| 2 | Staggering | Four Command-perspective KPI controls reveal with a bounded stagger. | Implemented | Total delay is capped at 180 ms and removed under reduced motion. |
| 3 | Exaggeration | A restrained press emphasis makes KPI activation perceptible. | Implemented selectively | No exaggerated motion for financial, quality or production values. |
| 4 | Shared Element Transitions | A shared Motion `layoutId` carries the active dashboard perspective marker between tabs. | Implemented | Not a global route-transition system. |
| 5 | Origin Awareness | Pointer position sets the KPI control's transform origin before press feedback. | Implemented | Keyboard activation uses the normal centred origin. |
| 6 | Morph | Shared-layout geometry transitions the active marker between tab positions/sizes. | Implemented | Applied to one high-value navigation surface, not all app shapes. |
| 7 | Scroll Snap | The horizontal perspective bar uses native CSS scroll snap. | Implemented | Native scroll physics remain in control. |
| 8 | Squash and Stretch | A subtle scale/scaleY press response is used on KPI controls. | Implemented selectively | Disabled in reduced-motion mode. |
| 9 | Rubber Banding | Custom elastic physics are not added to operational workspaces. | Deferred | Use native browser/platform scroll elasticity unless a real drag workflow justifies custom physics. |
| 10 | Labor Illusion | Work queues and progress displays retain visible, meaningful status; no artificial delay is introduced. | Existing capability retained | Real backend job-progress integration remains dependent on actual asynchronous workflows. |
| 11 | Doherty Threshold | Shared feedback timing tokens and immediate control state changes remain in use. | Existing capability retained | Timing tokens are a design target, not proof of measured end-to-end latency. |
| 12 | Anticipation | Existing attention preset is available for restrained focus/reveal moments. | Existing capability retained | Apply only when it clarifies the next action. |
| 13 | Skeleton Screens | The Experience Lab has a working skeleton/content toggle; the app shell uses a true Suspense loading state. | Showcase example exists | A full skeleton migration across real modules is not claimed. |
| 14 | Fitts's Law | The saved touch-control preference applies 44 px minimum heights on supported controls. | Existing capability retained | Validate each specialised control separately on real devices. |
| 15 | Von Restorff Effect | Exception and priority states have distinctive semantic treatment. | Existing capability retained | Do not rely on colour alone; keep text/status labels. |
| 16 | Change Blindness | Numeric dashboard changes are animated while their labels and context remain visible. | Implemented on dashboard metrics | Non-numeric and high-stakes value changes still require explicit text/context. |
| 17 | Interruptible Motion | Rolling-number animations stop in effect cleanup; the Experience Lab has an interruptible transition example. | Implemented / demonstrated | Continue migrating other transitions only when a workflow benefits. |
| 18 | Peak-End Rule | Existing confirmation, toast and undo examples are retained in the Experience Lab. | Showcase capability exists | Completion feedback still needs per-module workflow review. |
| 19 | Fling | Native horizontal scrolling provides platform momentum for the dashboard perspective bar. | Native behaviour retained | Custom velocity/decay physics are deferred until a concrete reorder/drag workflow needs them. |

## Source and implementation files

- `src/experience/motionPrinciples.ts` — bounded stagger timing, rolling-number transition and pointer-origin helper.
- `src/InteractiveDashboard.tsx` — animated numeric KPI values, staggered first-row KPIs, pointer-origin-aware press feedback and shared active-tab layout marker.
- `src/interactive-dashboard.css` — native scroll-snap and overscroll containment on the perspective strip.
- `src/experience/motionPresets.ts` — existing reusable dialog, overlay, list, attention, drawer, toast, tab, expand and page presets.
- `src/experience/ExperienceRuntime.tsx` — OS reduced-motion, low-power, data-saver and hidden-tab gating.
- `src/experience/ExperienceShowcase.tsx` — existing working previews for skeleton state and interruptible motion.
- `src/experience/moduleExperience.css` / Settings — existing 44 px touch-target preference.

## Engineering rules

1. Reduced-motion is authoritative; user-selected expressive motion never overrides the OS setting.
2. Motion explains saved data or a direct user action; it never fabricates machine status or process progress.
3. Interruptible animations must clean up on value change and unmount.
4. Operational dashboards remain low-noise; no perpetual decorative animation is added.
5. Defer custom rubber-band/fling physics until a real gesture workflow requires them.
6. Every future application of a principle must name its screen, user problem, reduced-motion behaviour and test evidence.

## Verification boundary

This register describes committed implementation and existing source behaviour. The new browser/source assertions have been committed, but they are **not reported as passed** until a workflow for the latest branch HEAD completes. Manual Android device review remains separate from emulator acceptance.
