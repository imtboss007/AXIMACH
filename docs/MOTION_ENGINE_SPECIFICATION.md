# Motion Engine Specification

## Existing state

AXIMACH uses the existing Motion package and CSS transitions; no second animation runtime is installed. The application root now mounts the shared AximachExperienceProvider and MotionConfig. Motion preferences are configurable in Theme Studio (system, reduced, balanced or expressive) with a bounded speed scale persisted locally.

The runtime resolves OS reduced-motion, page visibility, low-power hardware and data-saver signals. MotionConfig propagates the resolved reduced-motion policy without imposing a new default transition on existing Motion components. Shared CSS timing tokens control native interaction feedback; named presets now cover overlay, dialog, popover, sheet, list-item, attention, drawer, toast, tab, expand and page patterns with balanced/expressive spring profiles. Theme Studio uses the overlay and dialog presets. The app-wide module explorer uses the overlay and dialog presets, while the global command palette uses the overlay and popover presets. These overlays respect the resolved application motion mode. Reduced mode removes spatial movement and scale. OS reduced-motion always overrides an expressive user selection. Pointer-coarse devices do not receive hover lift feedback. Projected 3D labels and transport markers are excluded from generic control transitions.

## Principles

Motion must explain state change, spatial relationships or direct user action. Prefer transform/opacity, short ease-out feedback, interruption-safe state transitions and cleanup on unmount/offscreen. Avoid continuous decoration on dense operational screens and avoid blocking input.

## Not yet implemented

Application-wide migration of all dialogs/popovers/sheets to the shared presets, interruptible choreography helpers, FLIP/shared-element orchestration, scroll-linked effects, drag/drop and gesture physics, rubber-band interactions, route/workspace transitions, audio-reactive motion, and a dedicated motion showcase remain future work. The preset catalogue is a reusable foundation, not a claim that every existing component has been migrated. GSAP is not installed because Motion is already the runtime.


## Universal module interaction layer — feature branch

A shared Workspace View control is mounted in the application shell, so density, width and touch-target preferences are discoverable from every module. The reusable motion catalogue has also been extended with drawer, toast, tab, expand and page transitions. These are available presets; existing legacy components are not automatically assumed to use each new preset. Reduced motion continues to suppress spatial movement and scale.


## 19 required interaction principles — applied slice, 9 December 2026

The following user-specified principles are being treated as design constraints rather than a blanket animation instruction.

| # | Principle | Current application implementation / limit |
|---:|---|---|
| 1 | Rolling Numbers | Numeric dashboard metric values animate from the prior value; non-numeric labels remain static. Motion stops on interruption and reduced motion sets the value immediately. |
| 2 | Staggering | Four Command-perspective KPI tiles use a capped stagger (maximum 180 ms); reduced motion removes the delay. |
| 3 | Exaggeration | Restrained press emphasis is applied to KPI controls; no exaggerated movement is used on data or manufacturing values. |
| 4 | Shared Element Transitions | The active dashboard perspective marker uses one Motion `layoutId` across the four tabs. |
| 5 | Origin Awareness | KPI press feedback sets transform origin from the pointer position; keyboard activation retains the normal centred origin. |
| 6 | Morph | The shared-layout marker morphs its position/width as users change dashboard perspective. |
| 7 | Scroll Snap | The horizontal dashboard perspective strip uses native CSS scroll-snap on overflow. |
| 8 | Squash and Stretch | KPI press feedback uses a small scale/scaleY response, disabled under reduced motion. |
| 9 | Rubber Banding | Custom rubber-band physics are deferred; native browser scroll elasticity is preferred for operational screens. |
| 10 | Labor Illusion | Existing work/progress states use real quantities and visible labels; no artificial delay or fake processing work is introduced. |
| 11 | Doherty Threshold | Existing shared 120/180/260 ms feedback tokens and immediate state changes are retained; this is a design target, not a measured latency claim. |
| 12 | Anticipation | Existing attention preset is available for meaningful focus/reveal states; not applied globally. |
| 13 | Skeleton Screens | A working skeleton toggle exists in the Experience Lab; the global app suspense fallback remains a real loading state, so skeleton migration is still selective. |
| 14 | Fitts's Law | The existing touch-control preference targets 44 px minimum control heights on supported surfaces. |
| 15 | Von Restorff Effect | Recorded exceptions and priority states already use distinctive semantic treatment; status is never communicated by colour alone. |
| 16 | Change Blindness | Rolling numeric updates make changed dashboard counts visible while labels and detail context remain present. |
| 17 | Interruptible Motion | Metric animations are stopped in effect cleanup; the Experience Lab already demonstrates interruptible transitions. |
| 18 | Peak-End Rule | Existing confirmation/undo feedback is available in the showcase; end-of-workflow polish still needs module-by-module review. |
| 19 | Fling | The dashboard strip uses native horizontal scrolling and snapping. Custom velocity physics are deferred until a concrete draggable workflow needs them. |

The implementation in `src/experience/motionPrinciples.ts` provides bounded stagger delays, reduced-motion-safe numeric transitions and pointer-origin calculation. `src/InteractiveDashboard.tsx` applies them to the record-derived dashboard KPIs. `src/interactive-dashboard.css` supplies the native scroll-snap behaviour. No animation is used to imply a manufacturing state that the saved records do not contain.

### Remaining coverage

The table does not claim every AXIMACH module has been migrated. Rubber-band physics and custom fling remain deferred. Skeletons and success choreography remain selective. Additional shared-element transitions should be introduced only where a clear source/destination relationship exists.

## 11 Dec 2026 — Motion source catalogue and motion acceptance

The UI/UX Pro Max motion catalogue (20 records) and original AXIMACH motion/VFX source entries are now searchable through `scripts/aximach-design-intelligence.mjs`. Huashu Design's motion references were inspected for FLIP/shared-element movement, anticipation/action/follow-through, stagger, non-linear easing, rhythm and seek-safe behaviour. Huashu Motion was inspected for composition, craft, motion rhythm, camera motion and truthful visual storytelling.

**Adoption rule:** continue using the existing Motion package and CSS. Do not add GSAP or AutoAnimate for equivalent interactions. Use animation only when it explains state, preserves object constancy, reveals a relationship or improves feedback. Keep the motion interruptible and reduced-motion-aware. No ambient loops or decorative motion in dense inspection/costing forms.

The mobile dashboard target was raised to 48px with 8px separation; the browser test measures the rendered visual rows, not the DOM order of controls.**
