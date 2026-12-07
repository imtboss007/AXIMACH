# UI/UX Intelligence Catalog

**Scope:** Patterns captured from the supplied visual references and master prompt, mapped to the current AXIMACH app.  
**Status date:** 7 December 2026

## Implemented in the application

| Pattern family | Current implementation |
|---|---|
| Typography, spacing, radius, contrast tokens | Theme token model and shared style CSS |
| 25 design languages | Theme Studio selectable style registry and live preview; shared app surfaces have profile-specific treatments |
| Dark/light/system/custom themes | Ten coordinated theme palettes and editable colour tokens |
| Focus visibility | Shared `:focus-visible` treatment |
| Tactile button feedback | Shared press-state and device-aware hover feedback |
| Reduced motion | Root preference/runtime gate, OS override and CSS fallback |
| Named transitions | Overlay, dialog, popover, sheet, list-item and attention presets |
| Loading/skeleton pattern | Interactive Experience Lab preview |
| Optimistic state + undo pattern | Interactive Experience Lab local preview |
| Searchable command-menu pattern | Interactive Experience Lab; Ctrl/Cmd+K and Escape when the lab is focused |
| Responsive composition | Lab desktop/tablet/phone widths and stacked narrow-screen controls |
| Particle/3D/data/accessibility examples | Isolated interactive previews in the lab; sample content is labelled and not factory data |

## Existing manufacturing UI systems retained

- Searchable single-select and multi-select controls.
- Dashboard, module registers and linked manufacturing workspaces.
- ECharts charts and @xyflow/react relationship graphs.
- Route layout controls, export layouts and custom WebGL manufacturing views.
- Existing form, dialog, navigation and saved-data behavior.

## Patterns not yet production-migrated

These remain future engineering work; some have preview examples, but no claim is made that they have been adopted in every business module:
- application-wide skeleton and stale-while-revalidate loading states;
- shared command palette connected to real navigation/actions;
- universal undo/redo transaction layer;
- complete FLIP/shared-element transitions and scroll-linked choreography;
- universal swipe-to-dismiss and rubber-band gesture physics;
- image-sequence, scroll storytelling, image trails, dock magnification and complex portfolio effects;
- audio-reactive motion and WebXR;
- complete component-by-component migration to shared motion presets.

## Visual effects and portfolio effects

The preview examples include CSS glass, holographic and CRT surfaces, a canvas particle network, a CSS perspective card and an illustrative chart/flow. They are scoped to Theme Studio and should not be treated as production VFX renderers, shaders or 3D CAD viewers.

## UX acceptance rules

1. State remains understandable without animation or colour alone.
2. Touch, pointer and keyboard paths must be equivalent for important actions.
3. Loading must not imply data changed; undo must reverse the same preview/action transaction.
4. Dense tables and graphs retain readable labels and non-overlapping relationships.
5. Previews must be labelled as synthetic/illustrative and must not mutate manufacturing records.
6. Measure before adding a large library or global animation.
