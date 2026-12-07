# Motion Engine Specification

## Existing state

AXIMACH uses the existing Motion package and CSS transitions; no second animation runtime is installed. The application root now mounts the shared AximachExperienceProvider and MotionConfig. Motion preferences are configurable in Theme Studio (system, reduced, balanced or expressive) with a bounded speed scale persisted locally.

The runtime resolves OS reduced-motion, page visibility, low-power hardware and data-saver signals. It applies one shared spring transition to Motion components and writes the shared CSS timing tokens. OS reduced-motion always overrides an expressive user selection. Pointer-coarse devices do not receive hover lift feedback.

## Principles

Motion must explain state change, spatial relationships or direct user action. Prefer transform/opacity, short ease-out feedback, interruption-safe state transitions and cleanup on unmount/offscreen. Avoid continuous decoration on dense operational screens and avoid blocking input.

## Not yet implemented

Named spring-preset catalogue, interruptible choreography helpers, FLIP/shared-element orchestration, scroll-linked effects, gesture physics, audio-reactive motion and a dedicated motion showcase remain future work. The shared MotionConfig is a baseline, not a claim that every interaction has been migrated to a reusable motion component. GSAP is not installed because Motion is already the runtime.
