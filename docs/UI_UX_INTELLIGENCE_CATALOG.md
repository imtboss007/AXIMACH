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


## Production dashboard migration — 8 December 2026

This section records the current dashboard-specific migration of the supplied design and interaction catalogue. It is deliberately narrower than the full master prompt. A catalogue preview is not counted as a production feature unless the interaction is bound to real AXIMACH records and has a regression assertion.

### Production-connected techniques in the dashboard

| Supplied technique family | Dashboard implementation | Boundary / evidence |
|---|---|---|
| Multi-view / spatial information architecture | Five selectable workspaces: Command, Shop Floor, Network, Intelligence and Workspaces | Switching modes changes the rendered workspace, not just a tab highlight. |
| Recognition over recall / signifiers / common region / proximity | Operation queue search and status chips; selectable operation rows; selected-operation inspector; connected route stage cards | Uses saved operations, PO, part and vendor links. |
| Feedforward / goal-gradient / object constancy | Quantity progress and completion, exception queue, selected machine and selected operation remain linked to their details | Derived from saved operation and asset records only. |
| Direct manipulation / contextual inspection | Select machine asset; inspect manufacturer, model, axes, work envelope, spindle limit, material/process capability and maintenance date | Uses ManufacturingData machines/factories; it is not a surveyed floor layout or live telemetry. |
| Spatial / perspective card treatment | Machine Fleet spatial selector with pointer/touch selection and reduced-motion-aware entrance feedback | Schematic asset selector only. A second Technical Register mode presents the same records as a dense list. |
| Poka-yoke / safe interaction | Machine status filters, search and selection are read-only; record editing opens the existing machine register | No synthetic write or status mutation from the dashboard. |
| Progressive disclosure | Dashboard Studio reveals density, widget visibility and scene treatment controls | Preferences stored separately under `aximach.dashboard.experience.v2`. |
| Scroll snap / adaptive density | Horizontal workspace selector and process route scrollers; compact/comfortable presentation | Phone layout stacks the inspector and provides horizontal control scrollers. |
| Theme/design language integration | Dashboard surfaces inherit AXIMACH palette and design tokens; selected profile selectors affect selected dashboard surfaces | This is a production migration on the dashboard, not a claim that every one of the 25 design profiles is bespoke across all 22 modules. |
| Background-treatment catalogue | 15 supplied background treatments can be selected for the machine-fleet scene | CSS-only surface treatments; no factory data or machine status is changed. |
| Motion principles | Existing Motion runtime drives workspace and machine-item transitions | OS and application reduced-motion gates remain authoritative. |
| Responsive composition | Desktop multi-column command workspace; tablet reflow; phone one-column worklist/inspector and two-column fleet cards | Playwright geometry assertions cover desktop and 390px phone view. Physical-device acceptance remains separate. |

### Explicitly not claimed as production migrated

- The full set of 18 text animation treatments is still represented by Experience Lab/Advanced Design Lab previews; it is not asserted to be a production text-animation system across dashboard metrics and headings.
- The 10 navigation-pattern previews remain examples. Existing application navigation and 22 module IDs are retained; no global navigation rewrite is claimed.
- The 20 component gallery families are still not universal replacements for existing forms, dialogs, filters, tables and module controls.
- Arbitrary drag-to-resize or drag-to-rearrange dashboard panels, universal FLIP/shared-element transitions, full gesture physics, audio-reactive effects and WebXR are not implemented by this dashboard migration.
- No particle field, flow field, volumetric lighting, machine telemetry, OEE or real-time industrial connection is fabricated.

### Verification added for this migration

The browser acceptance script now covers five view modes, operation search/filter/select, optional 22-module 3D network, 12 workspace shortcuts, machine asset search/status filtering/selection, spatial-versus-register display, selected machine capability inspection, dashboard scene preference persistence, and separation from the canonical manufacturing data key.

The latest full workflow must pass before this migration is treated as verified or the hosted Pages preview is called current. Physical Android-device review and complete style-by-style/profile-by-profile visual acceptance remain open.


## Operations Atlas — synchronized job-line command surface — 8 December 2026

The dashboard Command workspace now leads with an Operations Atlas, replacing the conventional single selected-route strip as the primary job exploration surface. It combines three synchronized lenses around one selected operation:

- **Route logic:** operation stages are grouped into saved route branches and selectable stage nodes; explicit route relationships are shown separately from sequence order.
- **Schedule:** planned and actual date windows are rendered separately; absent dates are never estimated or filled.
- **Resources:** operation-to-machine and operation-to-vendor assignments plus saved transport legs are inspectable from the same job line.

Selection in any lens updates the shared selected-operation context and its detail rail. The existing machine fleet explorer is moved into Shop Floor, alongside the 3D workcell schematic, where asset inspection is contextually relevant. Existing register, filters, machine capability inspection, module navigation and manufacturing records are retained. No new runtime package, schema, mutation or telemetry source was added.

Verification added: Playwright coverage for atlas lens switching, saved stage selection, and the machine fleet in its revised Shop Floor location. The factory-scene motion test now accepts both normal-motion and OS reduced-motion modes, requiring auto-rotation to be unavailable when reduced motion is active.


## Workspace directory creative composition — 8 December 2026

The mobile/desktop workspace directory was redesigned after review of an Android screenshot showing an oversized repeated brand hero, clipped workspace tabs, duplicate full-catalogue actions and a generic one-column stack of module rows.

Changes:
- Removed the repeated AXIMACH logo lockup inside the dashboard hero (the app shell already owns the primary brand). The hero now tells the manufacturing story in plain language: "From first quote to finished part."
- Rebalanced the utility row and compressed the phone hero hierarchy.
- On phones, the five workspace controls fit into one equal-width icon/label rail without the previous horizontally clipped scrolling strip.
- Removed duplicate "All modules" navigation and footer actions while the user is already in Workspaces; the directory retains one full-catalogue action.
- Replaced generic rows with a three-column desktop / two-column phone module-card grid. Production is a wide feature card with a simple route motif; all other cards get sequence, functional grouping, differentiated accent and clear open affordance.
- All cards remain real module launch actions and preserve existing module IDs, routes and data. The decorative production route motif is a visual signifier, not a representation of a specific live work order.

Browser acceptance now verifies the mobile two-column grid, wide production feature card, compact hero, no tab overflow and no duplicate catalogue action.


## Manufacturing Flowline navigation — 8 December 2026

The workspace directory now uses a process-oriented flowline rather than the temporary bento/card concept. Twelve module links are grouped into six explicit manufacturing stages: Commercial, Engineering, Supply chain, Production, Quality, and Delivery & insight.

- Desktop: six stage nodes arranged on one connected horizontal process rail.
- Tablet: three-column stage layout with restrained separators.
- Android/mobile: a single vertical process spine with connected stage markers and compact text-first module actions.
- Production receives stronger typographic emphasis as the central execution stage; it is not represented as a fabricated live production route.
- Every module still calls the same existing onSelectModule handler with its original module ID. No module, route, manufacturing record, permission or data schema is changed.
- Browser acceptance checks all twelve links, all six stages, responsive single-column phone layout, no card remnants, no horizontal overflow and the existing catalogue action behavior.


## Settings-only preferences and operational dashboard — 8 December 2026

System appearance, motion, VFX, layout density, touch targets, dashboard composition and 3D geometry now have one destination: the dedicated Settings workspace in the application rail. No global presentation toolbar appears above modules, and Theme Studio is launched only from Settings.

The five Settings categories are Appearance, Workspace, Dashboard, 3D workspace and Motion & effects. The 3D category configures the existing twelve orb geometries and rotation behaviour. Existing local preference keys are preserved; these settings do not modify manufacturing data.

The main Dashboard has four operational lenses: Command, Shop Floor, Network and Intelligence. The redundant Workspaces directory is removed because the application rail and Module Explorer already expose all 22 modules. The default Command view is led by the real saved-operation Operations Atlas and work queue. The default style is Industrial Engineering / Scientific Technical: flat titanium/graphite surfaces, measured typography, tabular numbers, thin rules and status-only accent colour. The dashboard does not default to a decorative 3D hero, animation showcase or marketing-style headline.


## AXIMACH original collection recovery boundary — 9 December 2026

The supplied Library workbook `instagram_design_reels_research(1).xlsx` preserves **149 visible entries across nine source lists**. It is one recovered reference set, not the complete 400+ catalogue requested in the continuation prompt. Do not inflate it with prompt categories or newly researched patterns and label the result as the user's original catalogue. The full original 400+ source remains unlocated in the accessible Library and repository materials at this checkpoint.

The repository also retains the separate 111-entry technology/tool inventory (104 repository/tool candidates + 7 service/product entries) in `docs/audits/111-entry-inventory-part-*.csv`. Its licence, maintenance and integration columns are a historical intake snapshot; verify a specific upstream source again before new reuse.

### Dashboard composition decision — current direction

Three distinct compositions were compared against the real manufacturing workflows and the current data model:

1. **Topology-led operations atlas (selected):** make the saved job/operation route and process relationships the visual anchor; pair it with an editable work queue, exception detail and compact record-derived status. This communicates sequence, dependencies and direct next actions without adding invented machine telemetry. It can link directly to PO lines, components, vendors, process routes and quality records.
2. **Editorial production ledger:** a typographic, timeline-first workbench with a strong day/shift axis, dense rows and an exception margin. It is highly scannable for dispatch and execution, but is a weaker default cross-domain overview because it foregrounds time and hides company/vendor/component relationships.
3. **Spatial 3D command surface:** a persistent orb / floating topology environment with satellite controls and animated status geometry. This is visually distinctive but would duplicate the existing 3D Command Centre, increase mobile GPU and accessibility costs, and risk making a dashboard feel like a demo rather than an operational tool.

The topology-led approach is the strongest default because it is tied to saved manufacturing relationships and can support direct operational actions. Use the editorial ledger as a complementary Shop Floor composition where time/order matters. Keep spatial 3D in the dedicated 3D Command Centre and as an optional, explicitly user-opened record exploration—not as the default Dashboard hero.

Current implementation boundary: the dashboard exposes four perspectives—Command, Shop Floor, Network and Intelligence. Its existing Operations Atlas and saved-record views remain the foundation for this selected direction. This decision does not claim a complete visual redesign or a completed cross-module visual acceptance pass.


## 19-principle implementation mapping — 9 December 2026

The mandatory principles are mapped to actual AXIMACH surfaces in [UX_19_PRINCIPLES_IMPLEMENTATION.md](UX_19_PRINCIPLES_IMPLEMENTATION.md). The first implemented slice targets record-derived dashboard KPIs and the four operational perspectives: rolling numeric values, capped stagger, pointer origin, restrained press feedback, shared-layout marker morph and native scroll snap. Existing coverage remains in the Motion runtime, 44 px touch preference and Experience Lab. Custom rubber-band physics, custom fling/velocity physics and a global skeleton migration remain deferred.

The implementation uses the already-installed `motion` package and CSS; it adds no UI, animation, chart or 3D dependency.

## 11 Dec 2026 — Original source index and manufacturing-specific application

The original master spec has a source-line index of 521 explicit list entries (519 distinct strings). UI/UX Pro Max adds 984 structured records across 11 MIT-licensed catalogues. The recovered GitHub catalogue adds 441 distinct named components/effects/patterns from 460 source occurrences across React Bits, Magic UI, Cult UI and Motion Primitives. The 157-row A–K source status register tracks the wider research inventory. The CLI searches 2,103 mixed structured records; this is not a claim of 2,103 unique techniques.

The recovered catalogue's AXIMACH fit status is separately recorded for all 441 entries. Two key production adaptations are now evidenced: spring-based number feedback on real dashboard KPI changes, and the existing staggered work queue for list-arrival feedback. Background shaders, cursor effects and typography distortions remain showcase-only; AI-native patterns require an approved agent and data model; model viewers require actual CAD assets and a licensed compatible runtime.

**Manufacturing-context source decisions extracted from the imported reasoning catalogue:**

- Inventory/stock screens: functional neutral surfaces, restrained status colours, fast feedback, no gratuitous shadows or 3D effects.
- Operations/automation views: explicit state matrix, queue depth, process flow and exception visibility; virtualise long lists.
- Analytics views: filtering, drill-down, export, and chart types selected for the actual data shape.
- GIS/map surfaces: quiet basemap, visible legend/attribution, colour-safe encodings, keyboard navigation and mobile bottom sheet.
- 3D product/fixture viewers: use only when real source geometry/assets exist and a clear user task requires it.

**Implemented from the source review:** distinct per-style accent/secondary/tertiary palettes and icon/component tokens for all 25 styles; Theme Studio swatches and live showcases use the selected style palette; mobile dashboard header actions have 48px targets and 8px gaps, guarded by a Playwright geometry check.

The catalogues and original source text can be searched with `node scripts/aximach-design-intelligence.mjs search "..."`. Recommendations are not automatically applied to production screens; a change must pass relevance, manufacturing integrity, accessibility and performance review.
