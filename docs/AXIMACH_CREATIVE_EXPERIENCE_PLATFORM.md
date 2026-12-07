# AXIMACH Creative Experience Platform

## Implemented foundation

This layer extends the existing AXIMACH application. It does not replace Theme Studio, the manufacturing workspaces, route data, graph models or the existing Motion/WebGL implementations.

- A root-level runtime resolves the user's motion and VFX preferences with OS reduced-motion, low-power hardware, data-saver, WebGL2 and page-visibility signals.
- Motion preferences are persisted locally and are limited to visual settings: system, reduced, balanced or expressive, plus a bounded speed scale.
- VFX effects have one registry. Only entries marked active can run; current active entries are CSS-only focus, selected relationship and hero-surface treatments.
- Particle, flow-field and volumetric descriptors are registered as planned but remain disabled. They need real renderers, GPU lifecycle handling and measured budgets before activation.
- Theme Studio exposes the new controls and now uses shared overlay/dialog spring presets through Motion. Its modal supports Escape-to-close, keyboard focus containment and focus restoration; preview/apply/cancel semantics remain unchanged.
- Named motion presets are also available for popovers, sheets, list items and attention feedback. They are a reusable foundation; they have not yet been migrated into every workspace.
- Shared CSS adds clear focus states, tactile press feedback, expressive hover feedback and reduced-motion fallbacks. Existing manufacturing calculations and records are not read or modified.

## Runtime gates

VFX is suppressed when the user selects Off or Reduced motion, the operating system requests reduced motion, the device is classified low-power/data-saver, or the page is hidden. WebGL-dependent effects additionally require WebGL2. The existing 3D scene remains governed by its own lifecycle and renderer.

## Current limits

This foundation does not claim to deliver a complete gesture/drag engine, FLIP/shared-element orchestration, scroll-linked motion, full-page transition choreography, an audio-reactive system, particle simulation, reaction-diffusion, volumetric shaders or a complete AI-agent activity visualization. Those require dedicated components and scenario-level acceptance. The registry deliberately keeps unimplemented effects non-executable.

## Verification

The Node test suite in tests/aximach-visual-experience-engine.test.mjs protects the preference schema, runtime gates, registry status, Theme Studio integration and reduced-motion CSS. The project functional test script includes this suite.
