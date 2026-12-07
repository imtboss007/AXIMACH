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
