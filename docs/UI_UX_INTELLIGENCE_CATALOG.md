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


## Additional supplied reference set — 7 December 2026

The second image set expands the pattern inventory and is now represented in the Experience Lab's **UX patterns** tab.

### UX principles to apply during production migration
Scroll snap; Jakob's law; object constancy; labor illusion; poka-yoke/error prevention; hover delay; goal-gradient feedback; spatial models; Tesler's law; sticky headers; feedforward; fling/gesture behavior; spinner delay; common region; recognition over recall; signifiers; proximity; Postel's law; aesthetic-usability. Apply only where the user workflow benefits; do not add decorative motion that obscures status or delays work.

### Additional working previews
- 15 background treatments: op-art rings, silk ribbon, crumpled paper, black smoke, dappled sunlight, halftone dots, blurred grain, cutting mat, grainy gradient, rainy neon, ink sketch, night vision, plaster relief, airplane window and Renaissance-inspired palette.
- 18 text-animation names are selectable in the lab. Current renderer provides CSS previews for selected treatments; not every technique is yet a production text component.
- 10 navigation patterns are selectable, with a working local drawer preview.
- UI component inventory: bottom sheet, drawer, modal, toast, mega menu, popover, tooltip, hamburger menu, accordion, stepper, segmented control, toggle, carousel, range slider, chips, breadcrumbs, skeleton, pagination, badges and empty state.
- Working component previews include searchable combobox, segmented control, carousel, accordion, navigation drawer, local toast, empty state and adaptive-density slider.
- UX examples cover recognition, progressive disclosure, feedforward, common region, proximity, sticky context and prevention guidance.

### Not yet production-migrated
The preview inventory is not a claim that all 20 component types, all 18 text animations or all 10 navigation styles are installed in every manufacturing module. Production migration must preserve each module's actual workflows, keyboard semantics, touch behavior, data validation and permission boundaries.


## Additional interaction-pattern coverage

The Theme Studio now also exposes an Advanced Design Lab and a 20-item component gallery. Named examples include all 15 supplied background treatments, 18 text animation names, 10 navigation patterns, a filterable manufacturing-operation combobox, contextual segmented views, carousel, progressive disclosure, empty-state feedback, adjustable density and 19 UX principles. The gallery implements local, reversible previews for every listed component family and explicitly avoids mutating production records.


## Cross-module migration — feature branch implementation

A shared Workspace View toolbar is now mounted in the single application shell before lazy workspace content. It provides global comfortable/balanced/compact density, standard/expanded width and standard/44px touch-control modes. The toolbar explains that settings affect presentation only and provides a reset. Preferences use a separate local-storage key and custom event; they are not mixed with AXIMACH manufacturing records.

This is an actual cross-module integration, unlike the Theme Studio local previews. It does not claim that every advanced effect, text animation or navigation preview has been migrated into every production module. CI and phone/desktop visual acceptance remain pending for the feature branch.
