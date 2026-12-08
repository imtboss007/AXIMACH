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


## Interactive Experience Lab — implemented in the feature branch

Theme Studio now contains a live Experience Lab with six switchable preview groups: UI details, motion, VFX, 3D/depth, data views and accessibility. The lab includes working local-state save/undo, skeleton toggle, searchable command menu with Ctrl/Cmd+K to open and Escape to close while the lab is focused, contextual tabs, interruptible motion replay, a reduced-motion preview switch, scoped glass/holographic/CRT treatments, an animated canvas particle field with intensity control and cleanup, a pointer-responsive CSS 3D card, selectable sample metrics, a separated process-flow preview, contrast preview and large touch targets. Desktop/tablet/phone preview widths are selectable.

The lab's sample data is labelled illustrative and is never read from or written to manufacturing records. All effects are scoped to the lab; no new runtime package was added. The canvas is capped at 1.5× device pixel ratio, stops on teardown, observes resize, and renders a static frame under OS reduced motion. Production particle, shader, WebXR, audio-reactive and advanced cinematic effects remain gated until separate device/performance validation is complete.

This is the first implemented showcase slice. It does not mean every listed UI/VFX pattern has been migrated into every AXIMACH business workspace. The next engineering stages are shared component adoption and per-module interaction/accessibility audits.


## Expanded UI/UX reference implementation

The additional reference collection is now mounted in Theme Studio through `AdditionalDesignLab` and `ComponentGallery`:
- 15 selectable background treatments;
- 18 named text treatments, with a CSS treatment for each index;
- 10 navigation treatments with a live drawer preview;
- 19 selectable UX/animation principles with explanations;
- searchable manufacturing-operation combobox;
- 20 component demonstrations: bottom sheet, drawer, modal, toast, mega menu, popover, tooltip, hamburger navigation, accordion, stepper, segmented control, toggle, carousel, slider, chips, breadcrumbs, skeleton, pagination, badges and empty state.

The 20 component previews run on local React state, expose keyboard/touch-operable controls and do not write to manufacturing records. These previews establish tested reference components; they are not a claim that every legacy module has already been migrated to every component variant. Shared production migrations remain gated on each module's actual data and workflow semantics.


## Spatial Manufacturing Universe — production navigation surface

The Workspaces view now reuses the existing AXIMACH WebGL/Motion orb as its primary navigation canvas rather than presenting a static directory. The spatial constellation exposes the existing 22 module satellites; pointer/touch drag rotates the 3D shell, selecting a satellite opens the existing module route, and the Visual Experience Studio exposes all 12 existing core geometries (sphere, cube, vortex, molecular, orbit, mesh, holographic, radial, particle, industrial, kinetic and multi-core). Fresh Workspaces sessions default to the existing holographic geometry; a previously saved geometry preference remains authoritative.

The orb's satellite, ring, studio and process accents inherit the active Theme Studio colour tokens. The 15 Dashboard Studio scene treatments are applied to the spatial backdrop. The hero headline uses a mask-rise reveal; the journey rail uses line-draw and staggered stage reveals; changes between orb shape modes use bounded CSS geometry transitions. The existing Motion/OS reduced-motion settings remain authoritative. The hero light sweep runs only when the existing VFX runtime enables the registered effect.

The 12 quick-launch process links remain as an editorial six-stage sequence beneath the spatial universe. No manufacturing records, IDs, APIs or permissions are added or changed. Orb shape preferences remain in the existing local visual-preference key, separate from manufacturing data.


### Orbital scene polish and Android first-screen hierarchy

The Workspaces-only hero title is now carried by the orbital composition, so the global dashboard hero collapses to a compact utility strip in that view. The orbit's backdrop consumes all 15 existing Dashboard Studio scene treatments; scene patterns remain subtle and are layered behind the WebGL canvas. The process-stage diamond uses a clip-path rather than rotating its numeric label. Browser tests assert the reduced phone hero height and that the selected backdrop is actually painted into the orbital canvas.
