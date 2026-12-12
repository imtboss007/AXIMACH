# Main Dashboard — Precision Control Room redesign

**Target:** AXIMACH Main Dashboard, PR #34  
**Approach:** Brownfield redesign of the existing dashboard, not a parallel demo or a new application.  
**Source selection:** Choose a small number of capabilities that improve the dashboard; the recovered technique/repository catalogues are a research pool, not an implementation quota.

## Design intent

Replace the previous pale, generic card stack and mobile branch waterfall with a manufacturing-first control surface. The visual direction is a precision instrument / engineering control room: dark graphite-blue surfaces, high-contrast text, blueprint-cyan navigation and route accents, a restrained amber state accent, tabular numerals and measured rule lines. The Industrial Engineering theme receives this art direction; other existing Theme Studio styles continue to use their own saved tokens.

## Composition changes

1. **Compact perspective navigation:** Overview, Shop floor, Business network and Reports remain first-class views. Their controls occupy one compact row on mobile. All Modules remains available alongside them.
2. **Operating pulse:** Overview opens with one concise, live-data summary of saved operations and four actionable status totals. Selecting a total opens Shop Floor with the corresponding filter.
3. **Common workspace access:** The six existing high-frequency destinations remain available as compact routes, not oversized marketing cards.
4. **Branch-selectable traveller:** Operations Atlas shows one branch of the selected purchase-order line at a time. The branch selector exposes all saved branches and their stage counts. Stages are ordered by saved sequence only; no dependency is inferred from proximity.
5. **Single synchronized inspector:** Selecting a stage keeps the selected-operation inspector in sync. Only explicit saved relationships are reported as dependencies.
6. **Report contrast:** ECharts now reads the dashboard's local palette and text tokens, not only the application-shell tokens. Axis and value labels are larger and heavier for phone legibility.

## Selected existing capabilities

| Existing capability | Decision | Reason |
|---|---|---|
| Motion (already installed) | Adapted for route-branch transitions, stage arrival and selected-stage focus feedback. | Adds orientation and continuity without a new animation framework. |
| Apache ECharts (already installed) | Retained and tuned for dashboard chart contrast and responsive labels. | The reporting visualisation is already data-linked and supports responsive resize. |
| Lucide icons (already installed) | Retained with a consistent technical line weight, stronger size and accent hierarchy. | Avoids mixing competing icon languages or adding an unnecessary package. |
| XYFlow / React Flow (already installed and used in Route Flow) | Not duplicated inside the Main Dashboard traveller. | The dedicated Route Flow workspace already supplies the full graph-editing canvas; the dashboard needs a compact overview navigator, not another dense editor. |

No new runtime dependency is introduced by this redesign.

## Motion, accessibility and manufacturing truth

- All new Motion interactions use the existing reduced-motion preference; the browser/OS reduced-motion setting remains authoritative.
- Core route changes and navigation remain immediate and keyboard operable.
- Touch navigation and branch controls retain at least 44px targets, with the compact phone navigation designed above that threshold.
- Statuses continue to use words and figures in addition to colour.
- Counts, quantities, stages, branch names, machine assignments, planned/actual dates and relationship links remain sourced from saved AXIMACH records.
- No OEE, machine telemetry, route dependency or factory position is fabricated.
- No record IDs, schemas, APIs, permissions, module routes or data calculations are intentionally changed.

## Acceptance evidence required

The latest PR head must pass the existing TypeScript/build, manufacturing regression, Playwright and package workflows. Browser acceptance must check:
- the four perspectives remain in one compact mobile row at 390px;
- All Modules and the six common routes remain reachable;
- the selected branch can be changed and the stage inspector follows selection;
- route horizontal overflow stays inside the traveller, not the page;
- schedule and resource lenses still work;
- desktop layout, contrast, touch targets and reduced motion remain usable.

A successful build is not visual acceptance. Inspect the generated desktop and phone screenshots from the exact latest head before marking this redesign complete.

## Final visual-system refinements

- The 25 Theme Studio presets remain the source of shared application tokens. Dashboard-local presentation aliases inherit the active preset by default; only the Industrial Engineering treatment sets its own dark control-room surfaces. It does not overwrite the shared `--axdash-*` tokens or saved Theme Studio values.
- The compact four-perspective navigation and workspace grid are layout invariants across all 25 presets. The Industrial Engineering palette changes the art direction, not the navigation geometry.
- The Industrial Engineering dark surface explicitly resets legacy paper-theme `-webkit-text-fill-color` rules and the inactive/active perspective text colors to preserve readable contrast.
- Shop Floor now leads with actual execution totals, uses a compact saved-asset register and starts with eight worklist rows. An explicit control exposes all matching rows and can return to the compact view.
- Browser tests cover route selection, the shorter worklist, full-list expansion, and shared mobile layout; Android WebView acceptance checks the rendered text fill as well as CSS text colour.


## 12 Dec 2026 — Route semantics, resources and mobile focus refinement

The supplied phone screenshots highlighted two remaining interaction defects after the first horizontal-explorer pass. The current implementation now makes the following distinctions explicit:

- The route traveller still orders stage cards by the saved operation sequence, but a directional animated arrow is rendered only when a saved relationship directly connects the adjacent operations. A neutral sequence marker is used otherwise. Reverse-direction records reverse the arrow; multiple direct records are identified by their saved relationship types and count. The full relationship register and connected-operation inspector remain the source for non-adjacent, alternate, parallel and other saved links.
- The Resources lens shows the status of a linked machine or vendor record when one exists. Free-text machine names, missing linked assets, missing vendor records and unrecorded assignments are labelled separately. No utilisation percentage, capacity or availability is inferred.
- On phones, Live Focus is a fixed bottom drawer with a bounded internal scroll area. Opening its detail no longer appends the entire inspector to the document and pushes the route traveller farther down the page. Desktop retains the side inspector.
- Playwright now checks that sequence-only route markers do not render arrows, explicit relationships include their recorded type, and the phone inspector is fixed, bounded and internally scrollable. Dashboard viewport-fit and touch-target checks cover 360, 390, 412, 768 and 1440 CSS pixels.

These changes use the existing Motion and Lucide dependencies. They do not alter manufacturing records, relationship data, schedule fields, APIs or module navigation. The checks on the new branch head remain pending until the corresponding GitHub Actions run completes; no result is inferred from an earlier commit.
