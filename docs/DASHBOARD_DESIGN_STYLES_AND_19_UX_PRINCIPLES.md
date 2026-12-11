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
| 3 | Exaggeration | Attention/exception KPI receives stronger red emphasis than neutral metrics. |
| 4 | Shared Element Transitions | Selected operation card has a shared view-transition name; selection uses the native View Transitions API where available. |
| 5 | Origin Awareness | Dashboard view tabs capture pointer origin for local feedback. |
| 6 | Morph | Process-flow disclosure arrow rotates between collapsed and expanded states. |
| 7 | Scroll Snap | Dashboard view strip uses snap points on mobile. |
| 8 | Squash and Stretch | Restrained press-scale feedback on actionable metrics and operation rows. |
| 9 | Rubber Banding | Native touch momentum and contained horizontal overscroll are used; no custom physics loop is added. |
| 10 | Labor Illusion | Existing operation completion/progress is shown from saved manufacturing quantities; no artificial wait is introduced. |
| 11 | Doherty Threshold | Pressed/focus feedback is immediate; actions are not delayed for animation. |
| 12 | Anticipation | Hover/focus states reveal the target and next action before activation. |
| 13 | Skeleton Screens | Dashboard-specific skeleton preserves header, tabs, KPI and panel geometry while the lazy dashboard workspace loads. |
| 14 | Fitts's Law | Dashboard navigation and primary actions keep 44px minimum touch height; global experience settings remain in Settings. |
| 15 | Von Restorff Effect | Exceptions are deliberately more visually distinct than normal operating metrics. |
| 16 | Change Blindness | KPI values and manufacturing sync status use polite live announcements. |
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


## Main dashboard creative composition

The main overview uses a manufacturing command composition rather than a generic SaaS card wall:

- **AXIMACH command masthead** — brand lockup, operating context, saved-data sync state and the existing saved-data sync state and the existing 3D workspace action.
- **Production pulse** — SVG progress ring computed from completed operation quantity divided by planned operation quantity. The displayed numerator and denominator are the saved quantities used by the calculation.
- **Operational state actions** — Running, Queued, Complete and Attention controls are live filters into the existing work queue. Queued follows the same rule as the work-queue Planned filter; Attention uses recorded overdue and quality-hold operations.
- **Connected record pathway** — Companies, Orders, Parts, Operations and In transit are navigation nodes showing counts of existing records. These are record-coverage touchpoints, not simulated process stages or inferred hand-offs.
- **Truthful data boundary** — the signal panel states that it is calculated from saved AXIMACH records and does not infer machine telemetry or estimated OEE.

The ring and counts are derived presentation only. No new manufacturing record, schema, business calculation, or data persistence key is created by this composition.

## Creative engineering choices

The dashboard combines a radial progress anchor, compact status decision tiles, a connected record path, layered technical surfaces, tabular numeric typography, restrained accent colour, and mobile horizontal overflow containment. This uses progressive disclosure: the full Operations Atlas and 3D factory surface remain explicitly opened rather than competing with the first-screen operating signal. Controls navigate or filter existing records; the decorative layers never block an action. The 44px touch target and OS reduced-motion constraints continue to apply.
