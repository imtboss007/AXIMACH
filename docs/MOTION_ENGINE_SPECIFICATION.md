# Motion Engine Specification

## Existing state

AXIMACH already uses the Motion package and CSS transitions. The 25-style registry exposes a per-profile motion-duration token. The new style-selector controls disable transitions under `prefers-reduced-motion: reduce`.

## Principles

Motion must explain state change, spatial relationships or direct user action. Prefer transform/opacity, short ease-out feedback, interruption-safe state transitions and cleanup on unmount/offscreen. Avoid continuous decoration on dense operational screens and avoid blocking input.

## Not yet implemented

A central runtime capability registry, user-configurable motion intensity/speed, spring presets, FLIP/shared-element orchestration, scroll-linked effects, audio-reactive motion and a dedicated motion showcase remain future work. GSAP is not installed because Motion is already the runtime.
