# AXIMACH Dashboard — Design Language and 19 UX Principles

Date: 9 December 2026  
Scope: Existing AXIMACH dashboard only. No manufacturing data model changes.

## Design styles — 25 live dashboard treatments

The dashboard root receives the saved Theme Studio `designStyleId` as `data-visual-style`. Theme Studio remains in Settings; the dashboard consumes the selected design language without embedding appearance controls in its operational header. The dashboard stylesheet contains dedicated treatment selectors for every preset:

1. Minimalist Premium — restrained borders and soft surface.
2. Swiss / Editorial — hard grid, editorial type and no ornamental shadow.
3. Modern Enterprise SaaS — balanced panel borders and depth.
4. Glassmorphism — translucent surfaces and controlled blur.
5. Neumorphism — raised/inset surface depth.
6. Bento Grid — modular KPI surface treatment.
7. Brutalist — square geometry, heavy borders and offset shadow.
8. Neo-brutalism — bold borders and accent offset.
9. Cyberpunk — accent glow and luminous typography.
10. Futuristic Sci-fi — instrument-panel geometry and accent rails.
11. Cinematic Dark — layered dark surfaces and deeper shadows.
12. Luxury Metallic — polished borders and restrained highlights.
13. Holographic — iridescent multi-accent surfaces.
14. Organic / Liquid — asymmetric soft corner language.
15. Retro-futurism — instrument-inspired lower rules.
16. Y2K — glossy layered surfaces.
17. Terminal / Developer — monospaced technical typography.
18. Data-dense — compact panel and metric density.
19. Scientific / Technical — precise, tabular numeric presentation.
20. Spatial / 3D — layered depth.
21. Generative Art — restrained procedural radial accents.
22. Editorial Storytelling — serif editorial hierarchy.
23. High-contrast Accessibility — stronger borders and reduced shadow.
24. Industrial Engineering — manufacturing-first technical surfaces.
25. Mobile-first Consumer — touch-first control sizing and rounded surfaces.

All styles remain selectable through the existing Theme Studio in Settings. The dashboard does not create a second theme store or expose duplicate style controls.

## 19 UX and animation principles — dashboard mapping

| # | Principle | Dashboard implementation / decision |
|---|---|---|
| 1 | Rolling Numbers | Numeric KPI values receive short, cancelable change/entry feedback; live region announces value changes. This is a lightweight roll-in treatment, not a full odometer digit-wheel. |
| 2 | Staggering | Work-queue rows enter in a short, capped sequence. |
| 3 | Exaggeration | Recorded holds and overdue items receive stronger emphasis than routine route stages; no exception KPI tile is used on the Overview. |
| 4 | Shared Element Transitions | Selecting a route stage preserves focus continuity through the existing native View Transitions API where available. |
| 5 | Origin Awareness | Dashboard view tabs capture pointer origin for local feedback. |
| 6 | Morph | No forced morph is used on the primary traveller; the route remains directly visible and stage focus changes without a decorative shape morph. |
| 7 | Scroll Snap | Dashboard view strip uses snap points on mobile. |
| 8 | Squash and Stretch | Restrained press-scale feedback on actionable metrics and operation rows. |
| 9 | Rubber Banding | Native touch momentum and contained horizontal overscroll are used; no custom physics loop is added. |
| 10 | Labor Illusion | Existing operation completion/progress is shown from saved manufacturing quantities; no artificial wait is introduced. |
| 11 | Doherty Threshold | Pressed/focus feedback is immediate; actions are not delayed for animation. |
| 12 | Anticipation | Hover/focus states reveal the target and next action before activation. |
| 13 | Skeleton Screens | Dashboard skeleton preserves the production desk masthead, route traveller and work-ledger geometry while the lazy workspace loads. |
| 14 | Fitts's Law | Dashboard navigation and primary actions keep 44px minimum touch height; global experience settings remain in Settings. |
| 15 | Von Restorff Effect | Recorded holds and overdue operations are more visually distinct than routine route stages. |
| 16 | Change Blindness | Manufacturing sync status and actual data updates use polite live announcements; the Overview no longer leads with KPI tiles. |
| 17 | Interruptible Motion | Native view transitions are skipped in reduced mode; CSS transitions can be superseded by new input. OS reduced-motion always wins. |
| 18 | Peak-End Rule | Completed operation states receive clear positive completion treatment; success is communicated by text and icon, not colour alone. |
| 19 | Fling | Mobile view strip uses native touch momentum scrolling; no custom gesture physics dependency is introduced. |

## Motion controls

- Balanced, Expressive, Reduced and System modes are configured in Settings through the shared Experience Controls.
- The dashboard reads the shared `AximachExperienceProvider` runtime; no second motion preference store or dashboard title-bar toggle exists.
- OS `prefers-reduced-motion` overrides any selected mode.
- Reduced mode removes motion and smooth scrolling.
- No artificial processing delay, blocking animation or permanent GPU loop is introduced.

## VFX / advanced visual effects

Heavy effects such as particle fields, liquid distortion, shader effects, volumetric lighting and WebGL scenes are not forced onto operational metrics or work queues. The existing 3D factory and process-scene capabilities remain separately invoked. Advanced effects must remain optional and capability-aware.

## Validation boundary

Source-level regression assertions and Playwright browser acceptance are committed. The latest GitHub Actions result is the authority for build/browser/package status. Until it completes, the build, browser, Windows package, Android package and real-device checks are **pending**, not passed.


## Main dashboard creative composition — AXIMACH Fieldbook

The Overview uses an **industrial fieldbook / order-routing register** art direction. It is not a generic SaaS dashboard and it is not an immersive 3D landing screen.

- **No generic hero:** the Overview does not say “Production desk” and does not place a dashboard-only “3D workspace” action in its header. The Command Centre remains available through the application's normal navigation.
- **Navigation first:** four clear perspectives—Overview, Shop floor, Business network and Reports—remain visible, with All Modules retained as the complete directory route. Current sync state and date sit in a compact data-meta line.
- **Common workspaces restored:** six direct destinations (Companies, Purchase orders, Components, Vendor network, Production and Process routes) appear as a numbered index above the route. These are shortcuts, not a replacement for the other 22 module routes.
- **Real order identity:** the selected purchase-order line itself is the route heading. The small route stamp identifies the selected stage and its saved status. The page does not introduce generic “trace one job” marketing copy.
- **Compact route drawing:** saved operation branches form an engineering register. A single-stage branch uses a compact horizontal operation row; multi-stage branches remain in a contained horizontal route lane. Explicit relationships remain listed separately from visual lane order.
- **One inspector:** selecting a stage updates one focus panel. Schedule and resource lenses remain available against the same PO line; planned/actual date windows are distinct and missing values remain missing.
- **Work ledger and interventions:** the searchable operation ledger and recorded overdue/quality-hold/due-today interventions remain after the route. No operation, navigation route or workflow has been removed to create visual space.

The industrial-engineering preset uses warm drafting stock (#E9E5DC), dark slate ink (#172C39), blueprint blue (#365C78) and safety orange (#C3633D). The composition uses hard rules, restrained surfaces, compact table-like alignment and tabular values—not glass cards, ambient gradients, glowing KPI tiles or decorative shader effects. The other 24 saved styles remain available through Theme Studio and retain their own style selectors.

No operation dependency is inferred from visual proximity. Saved stage sequence, branch names and explicit RouteRelationshipRecord links remain distinct. All operations, quantities, status, assignments and date windows come from saved AXIMACH records. No machine telemetry or OEE is invented.

## Creative engineering choices and source provenance

The design decisions below come from the actual imported source catalogues in this repository. The selected patterns solve a manufacturing navigation or information problem; decorative components are not forced into the operational screen.

| Source / entry | Principle or pattern | Fieldbook implementation | Adoption boundary |
|---|---|---|---|
| UI/UX Pro Max styles.csv row 1 | Minimalism & Swiss Style | Grid alignment, high-contrast text, essential content, warm neutral stock and no decorative shadow | Adapted for information clarity; not copied as a full theme pack |
| UI/UX Pro Max colors.csv row 51 | Construction / Architecture palette | Industrial grey + safety orange for the core industrial identity | Safety/exception colours retain semantic use; route data colours are separate |
| UI/UX Pro Max typography.csv row 42 | Dashboard Data | Fira-style mono/data hierarchy as a reference for compact values and technical labels | Existing Space Grotesk / DM Mono stack retained; no font or dependency added |
| UI/UX Pro Max ux-guidelines.csv row 3 | Navigation active state | Active perspective shown with a clear underline and state | Implemented in current perspective navigation |
| UI/UX Pro Max ux-guidelines.csv row 23 | Touch spacing | 8px separation and 44px+ interactive targets on mobile | Implemented and covered by mobile geometry checks |
| UI/UX Pro Max ux-guidelines.csv rows 36, 37, 41 | Contrast, non-colour status, keyboard access | Warm-stock text contrast, status labels, visible focus and semantic buttons | Must be rechecked for every theme and input mode |
| UI/UX Pro Max ux-guidelines.csv rows 64–66 | Mobile-first / breakpoint / touch review | Four perspective choices and six workspaces remain reachable at 412×660 and 390×844 | Playwright viewport tests; physical device review remains separate |
| React Bits / Magic UI AnimatedList | Staggered list arrival | Existing work-queue row-entry behaviour is retained | EXISTING_EQUIVALENT; no duplicate component installed |
| React Bits Counter / CountUp; Magic UI number-ticker | Numeric state feedback | Existing shared NumberTicker remains available on supporting data views | Existing equivalent; no circular Overview KPI strip or new animation runtime |
| React Flow / XYFlow | Relationship and route topology | Existing Operations Atlas keeps saved branches and explicit dependency links | Existing stack; no new graph framework |
| Hallmark reference collection | Anti-generic design review / content-and-wiring preservation | Review gate rejects generic hero copy, template card stacks, fake data and lost module actions | Reference/QA prompts only; no runtime package or browser stack installed |

The recovered 441-name React Bits, Magic UI, Cult UI and Motion Primitives catalogue is a candidate library, not 441 academic design laws and not 441 implemented effects. Its adoption matrix records existing equivalents, showcase-only items, candidates and rejected touch patterns. For example, Magnet, SplashCursor, GlareHover and DotGrid are not added to manufacturing data-entry screens. AnimatedList and CountUp are recorded as existing equivalents where AXIMACH already has the suitable behaviour.

The master A–K source register contains 157 source entries, but only 26 are marked VERIFIED, 12 REPO_FOUND_ONLY, 1 NOT_VERIFIED_OFFICIAL and 118 NOT_INVESTIGATED in the current audit. It would be inaccurate to claim that every supplied source repository has been verified or used. The source register and per-technique adoption matrix remain the evidence of what has actually been investigated and adopted.

## Validation boundary

The Fieldbook composition and its no-generic-hero requirements are committed to the feature branch. Browser acceptance, desktop/mobile screenshots, all 25 theme treatments, exact-head CI and relevant package checks must pass before this slice is accepted. A successful build alone is not visual acceptance; screenshots must be inspected at the actual latest head.
