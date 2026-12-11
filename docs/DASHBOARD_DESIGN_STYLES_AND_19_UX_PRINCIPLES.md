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


## Main dashboard creative composition — Job Traveller

The main Overview is a **manufacturing job-traveller board**, not a generic KPI cockpit.

- **Production desk masthead:** compact title, current sync state, date context and the existing 3D workspace action. The 3D action remains a secondary tool, not the page's hero.
- **Primary visual anchor — Operations Atlas:** shown immediately on the Overview. It visualises the selected job line's actual saved operation sequence, named branches, explicit route relationships, planned/actual schedule windows and assigned resources. It is not collapsed behind a secondary button.
- **Traveller focus:** selecting a stage updates the same focus panel and job context. The job line remains explicit; the Atlas does not flatten all operations from unrelated PO lines into one route.
- **Intervention list:** only recorded overdue, quality-hold and due-today operations receive the strongest attention treatment. The list leads to the same saved operation record.
- **Operations ledger:** searchable saved operations remain available below the route. Status filters live with the ledger, not as a second row of large dashboard KPI tiles.
- **Single inspector:** the Atlas focus panel owns selected-operation detail. A second selected-operation card is not repeated elsewhere on the Overview.
- **No duplicate shortcuts:** All Modules remains the complete directory route; the separate six-button quick-action grid is removed from the Overview.

There is no circular completion gauge, no four-tile status strip and no Companies → Orders → Parts → Operations → Dispatch pseudo-process path on the Overview. Those patterns were removed because they duplicated or obscured the actual shop-floor route.

No operation dependency is inferred from visual proximity. Saved stage order, branch names and explicit RouteRelationshipRecord links remain distinct. Planned and actual windows stay separate; missing dates remain missing. All counts, quantities, statuses, machine and vendor assignments come from saved AXIMACH records. No telemetry or OEE is invented.

## Creative engineering choices

The composition applies design principles to actual manufacturing tasks rather than decorating a generic dashboard:

| Principle / technique | Actual implementation | Design consequence |
|---|---|---|
| Hick's Law | One job line is in focus; the traveller offers three concise lenses: Route logic, Schedule and Resources | Reduces simultaneous competing choices while retaining depth |
| Gestalt continuity / connectedness | The traveller connects actual sequential stages and labels explicit relationships separately | The user can follow a real job route without mistaking a generic entity path for production |
| Visual hierarchy / figure-ground | The job traveller leads; intervention list is the one salient warning; ledger follows | The first viewport answers “what job, what stage, what needs attention?” |
| Von Restorff Effect | Recorded hold/overdue states use the strongest warning treatment; routine stages stay quiet | The exceptional item stands out without colouring every metric |
| Fitts's Law | Stage buttons and mobile lens controls keep touch-safe hit areas; keyboard focus remains visible | The route is usable on touch and desktop, not just visually compact |
| Jakob's Law | Familiar tabs, search, filters, ordered work rows and detail inspection remain | The interaction model stays learnable while the visual language is manufacturing-specific |
| Progressive disclosure | Schedule and resource detail are lenses inside the traveller; no second inspector or quick-action grid | Depth is available without filling the first screen with panels |
| Doherty Threshold | Stage selection and work filters respond immediately; no artificial loading delay is introduced | Interaction feels direct and preserves operational rhythm |
| Shared Element Transitions / Interruptible Motion | Existing selected-operation transition is used only where supported; reduced-motion mode bypasses it | Focus continuity without blocking the next action |
| Tabular numerals / optical alignment | Quantities, percentages and stage numbers align consistently | Numeric comparison is faster and less error-prone |

The 19 tracked UX/animation principles remain a source register, not a requirement to force all 19 effects into one view. The route uses only patterns that improve route reading, focus, attention and touch interaction.

## Source-register technique selection for the main dashboard

These selections retain provenance and adoption status:

| Selected technique / source | Dashboard use | Source decision |
|---|---|---|
| Responsive layout, typography hierarchy, tabular numerals | Job header, stage labels, quantities, date fields and ledger rows | AXD-0001, AXD-0008, AXD-0011, AXD-0012 |
| Branch-aware route topology | Actual OperationsAtlas process lanes and explicit saved relationship links | Existing AXIMACH capability; preserve the data model and IDs |
| Schedule visualisation | Planned and actual windows rendered separately from saved dates | Existing AXIMACH capability; do not estimate missing dates |
| Resource inspection | Assigned machine, vendor and transport records in the same traveller context | Existing AXIMACH capability; no inferred capability or telemetry |
| Accessible stage selection | Semantic buttons, selected state, visible focus, keyboard support and mobile touch sizing | AXD-0014, AXD-0280, AXD-0345 |
| Progressive disclosure / contextual navigation | Three traveller lenses and direct record opening | AXD-0019, AXD-0020 |
| AnimatedList / CountUp references | Retain only existing equivalent behaviour where it improves list reading or a numeric state change | Recovered register: EXISTING_EQUIVALENT; do not add a duplicate framework |
| Portfolio/VFX catalogue | Not used as ambient decoration on the operational Overview | Defer to optional Experience Lab, explainers or 3D workspaces |

The 441-name recovered GitHub catalogue is a source of candidates—not a quota. A candidate is adopted only when its job, data, interaction, accessibility and performance case are clear. The first screen's creative character comes from AXIMACH's real production topology and a designed reading order, not from accumulating effects.

## Validation boundary

The route-first composition is committed to the feature branch. Browser acceptance, exact-head CI, 25-theme screenshot review and mobile/desktop validation must pass before it is accepted. CI success on a previous commit does not certify this design, and a successful build alone is not a visual acceptance.
