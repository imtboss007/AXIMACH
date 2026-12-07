# Adaptive Manufacturing Graph Routing

## Purpose

This change repairs connector geometry consistency across Route Flow, Process Map and Manufacturing Universe without replacing AXIMACH's persisted manufacturing relationship model or adding another graph dependency.


## Manufacturing route-pattern catalogue

The Route Flow showcase exposes exactly 27 unique, selectable manufacturing route-pattern examples. The scenarios include standard/alternate/rework paths, subcontracting and return inspection, approved material substitution, fixture/setup readiness, calibration gates, scrap disposition, queue/capacity release, traceability genealogy, quality hold/release, multi-part assembly, dual-supplier sourcing, first-off approval with feedback, and machine-outage fallback.

These 27 examples are route scenarios, not 27 relationship-type definitions. The application keeps the catalogues separate: 27 route-pattern examples, 9 graph layout modes, 21 persisted operation-to-operation relationship types, and 23 connector definitions (the 21 route relationships plus dedicated material and transport connector categories). Regression tests assert the exact pattern and layout counts, unique route-pattern IDs, and the complete connector registry.

## Shared geometry

`src/manufacturingGraphLayout.mjs` now provides `routeRelationshipEdgeGeometry` and geometry-aware `routeRelationshipHandles`.

- Source and target ports are selected from the actual source-to-target node direction.
- Reversed links use the opposite ports; vertical links use top/bottom ports.
- Orthogonal, vertical and swimlane layouts use rounded smooth-step connectors.
- The other route layouts use Bezier connectors instead of forcing straight horizontal edges.
- Relationship types and additional parallel links receive different path offsets or curvatures.

## View integration

- Route Flow applies the shared helper per edge rather than selecting one global edge shape for the entire graph.
- Process Map uses the selected route layout to position its saved PO-line operation nodes and uses the same edge-geometry helper.
- Manufacturing Universe uses the same geometry-aware ports and curved edge routing on its grouped entity layout.
- Node IDs, stored route relationships, material allocations, explicit transport endpoints, vehicle records and source-module navigation remain the source of truth.

## Verification

The adaptive geometry tests cover directional ports, reverse and vertical edges, curved layouts, rounded orthogonal routing, the 11 core route relationships plus transport, and separate paths for parallel relationships. The connector-registry regressions separately verify all 21 persisted operation-to-operation relationship types and all 23 uniquely styled connectors, including the dedicated material and transport links. The functional suite runs these tests through `npm run test:functional`.

A passing build is not visual acceptance. Real populated multi-branch fixtures and desktop/Android screenshots must still be reviewed for clipping, overlapping edges, label legibility and route consistency before this work is accepted.


## Transport vehicle identity expansion

Transport Directory and all Route Flow, Process Map and Manufacturing Universe surfaces use the shared `getVehicleVisual` resolver in `src/TransportVehicle.tsx`.

Canonical classes now include two-wheeler/bike, car, auto-rickshaw/three-wheeler, tempo goods carrier, heavy-duty tempo, mini truck, pickup, lorry, heavy lorry, heavy truck, container, trailer, bus, van, air, ship and rail. Auto-rickshaw, tempo, heavy-tempo, mini-truck, lorry and heavy-lorry receive purpose-drawn vector silhouettes; remaining classes use their dedicated Lucide vehicle icons.

Vehicle class resolution is shared across the directory, 2D route connectors, Process Map cards, Process Map route insertions, 3D scene markers and transport inspectors. Courier/delivery now resolves to a van identity rather than being misclassified as a bike. New class colour tokens are defined in `src/aximach-ui.css`.

Acceptance is covered in `tests/aximach-transport-route-demo.test.mjs`; source-level regressions in the route and Process Map suites now target the shared resolver rather than the removed duplicate vehicle mapping.


## Unified single-company / single-component acceptance model

The earlier demonstration embedded two unrelated examples: AST-1001 Motor mounting bracket in the relationship graph and AX-DEMO-HMB-01 Hydraulic manifold block in the route/transport lanes. That was not an acceptable end-to-end demonstration of one company and one component.

The canonical source is now `src/single-component-route-demo.json`. Both `SingleComponentRouteGraphDemo` and `TransportRoutingDemo` consume this same file. It identifies exactly one synthetic company, one PO, one PO line and one top-level component (AST-1001 Precision multi-process drive module assembly). BOM subassembly operations remain scoped to that one component and company.

The example consolidates the existing process catalogue categories into the same component route: Sawing, Turning, Wire EDM, Gear Cutting, Heat Treatment, Grinding, Metrology, Laser Cutting, Forming, Fabrication, Welding, Finishing, Quality, VMC Machining, Deburring, Assembly, Packaging and a qualified Punching alternative. It shows 37 priced operations across 18 categories, eight BOM-backed sub-parts, seven material masters, eight BOM/material-process links, nine supplier records and 15 transport routes / legs. The graph has 64 nodes and 89 directed links, including all 21 saved process relationship types plus material and transport edges. It includes direct mill-to-multi-vendor laser supply, direct laser-to-machining, part-specific routes, multi-pickup / multi-drop carriers, a shared weldment consolidation, downstream split, parallel NDT, re-merge, qualified alternate routing, conditional rework and quality feedback.

Every process operation carries a synthetic quantity, rate per piece and extended planned amount. The rate graph and cost table show each process line. Materials, process cost and transport cost remain separate; alternate and rework costs are excluded from the base scenario until selected. Transport legs and material feeds carry the same company, PO, PO-line and component identifiers.

This remains an isolated preview and does not create, seed or mutate live manufacturing records. Tests now verify the one-company / one-PO / one-component invariant, shared fixture usage, complete process-category coverage, operation-rate calculations, graph edge coverage and transport/material scope.


## Explicit source and supplier integrity corrections — 29 November 2026

- Powder coating and surface finishing now have a real synthetic supplier record. Material and operation supplier references must resolve to an actual vendor; the importer no longer redirects an unknown coating-vendor ID to a laser-cutting supplier.
- The raw E350 mill-to-cutting-vendor carrier stores both BOM-backed material entry IDs in the canonical fixture. The live importer maps those explicit source IDs into the same namespaced Material Cost Entry records; it no longer invents those pickups through a leg-specific fallback.
- A shared compact vehicle marker displays a pickup-to-drop count in the route demo and transport marker surfaces. Its details distinguish process pickups from material pickups and list delivery-process count.

## Automated verification — 29 November 2026

The pre-audit branch head 09771fbd965386375d6a9d671c341aa144cd0d87 passed all four CI jobs: manufacturing/module regressions, TypeScript and web build plus browser smoke, Android debug APK build, and Windows installer install/launch smoke. The supplier/material integrity corrections in this update require their own fresh CI run. CI is not a substitute for physical Android-device and desktop visual acceptance of the populated graph.


## Test-suite wiring correction — 29 November 2026

The CI functional command now explicitly runs `tests/aximach-aster-example-module-coverage.test.mjs`. This closes a previous test-discovery gap: the supplier/module-coverage and fixture foreign-key assertions existed but were not included by `npm run test:functional`. The strict nine-vendor and explicit raw mill material-source checks are therefore part of the actual GitHub Actions regression job, not just source files sitting outside the runner.


## Structured transport stop payload and custody records

Transport legs support optional structured `stops` records while retaining legacy `waypoints` text for older data. Each stop stores sequence, action, location, optional vendor and process reference, execution status, actual timestamp and handover reference. Each stop can carry multiple separately identified material allocations or component sub-parts, each with planned quantity/unit and optional handed-over, received and rejected quantities. Route Flow and Process Map can create/edit the manifest using the backward-compatible 15/17-column line format documented beside the editor; repeated sequence/location rows group multiple payload items into one stop. Older transport records without structured stops remain valid.

The ASTER fixture demonstrates three complex movements: mill pickup of two E350 allocations followed by separate laser-vendor drops; one vehicle collecting rib and web/gusset sets from two cutting vendors and delivering them to two machining vendors; and a return vehicle collecting both machined sub-parts and returning them to the weldment fixture bay. The fixture contains 10 ordered stops and 12 separately identified payload items. These are synthetic planned quantities, not actual dispatch or receipt records. Per-stop actual quantities and status remain Planned / unrecorded until real execution evidence is entered.

Stop and payload item IDs are included as optional columns 16 and 17 so editing an existing manifest preserves stable identity. Legacy 15-column paste remains supported; newly created stops/items receive IDs on first save.


### Partial-batch return example

The ASTER weldment return carrier now records a planned 250-set rib payload with 80 sets handed over and received; the remaining 170 sets are explicitly left at the machining vendor for a later dispatch. The web/gusset payload on that same vehicle is independently handed over and received as 250 sets. This is synthetic workflow data used to test per-part quantity reconciliation, not a real shipment.
