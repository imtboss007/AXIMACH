# AXIMACH workspace-to-visual-system map

**Branch snapshot:** `feat/aximach-creative-technique-intelligence`  
**Verified source head:** `da6a952cff957b535fbdabaf60fb7bb04c7d3496`  
**Purpose:** identify each of the 22 catalogued module routes, the component that owns its screen, and the stylesheet entry points that shape it. This is a source map, not a claim that every individual child component has been visually audited.

## Shared visual entry points

All routes are inside `.app-shell[data-theme]` and `.page-content[data-active-module]`. The application imports these global visual styles from `src/main.tsx`:

| Global stylesheet | Responsibility |
|---|---|
| `src/styles.css` | Base application shell, layout primitives and legacy/global defaults |
| `src/aximach-ui.css` | Shared AXIMACH UI components, icons and component-level patterns |
| `src/aximach-visual-fixes.css` | Cross-workspace responsive, contrast, geometry and interaction corrections |
| `src/aximach-theme-studio.css` | Theme tokens, 25 design-language surface treatments and shared visual styles |
| `src/experience/experience.css` | Motion/VFX capability surfaces and reduced-motion behaviour |
| `src/experience/showcase.css` | Theme Studio showcase and component-lab styling |
| `src/experience/moduleExperience.css` | Per-module experience preferences and presentation |
| `src/interactive-dashboard-cockpit.css` | Dashboard cockpit surface styles |

Workspace-level CSS imports found in the top-level route owner components:

- `src/SettingsWorkspace.tsx` imports `src/settings-workspace.css`.
- `src/RouteFlowWorkspace.tsx` and `src/LinkedProcessWorkspace.tsx` import `@xyflow/react/style.css` for graph primitives.
- The other top-level route owners listed below do not import a separate CSS file directly; they use the shared styles above and styles/components imported by child modules.

## Registered module routes

| Module ID | Screen owner in the current route dispatcher | Workspace source / ownership note | Additional top-level CSS |
|---|---|---|---|
| companies | ManufacturingMasterWorkspace | `src/ManufacturingMasterWorkspace.tsx`, moduleId=companies | Shared global styles |
| customers | CustomerDirectoryWorkspace | `src/CustomerDirectoryWorkspace.tsx` | Shared global styles |
| components | ManufacturingMasterWorkspace | `src/ManufacturingMasterWorkspace.tsx`, moduleId=components | Shared global styles |
| purchasing | ManufacturingMasterWorkspace | `src/ManufacturingMasterWorkspace.tsx`, moduleId=purchasing | Shared global styles |
| vendors | VendorWorkspace | `src/App.tsx`, local workspace component | Shared global styles |
| transport-master | TransportDirectoryWorkspace | `src/TransportDirectoryWorkspace.tsx` | Shared global styles |
| contact360 | Contact360Workspace | `src/RelationshipWorkspaces.tsx` | Shared global styles |
| process-master | SpecializedDirectoryWorkspace | `src/SpecializedDirectoryWorkspace.tsx`, moduleId=process-master | Shared global styles |
| planned-cost | SpecializedDirectoryWorkspace | `src/SpecializedDirectoryWorkspace.tsx`, moduleId=planned-cost | Shared global styles |
| vendor-capability | VendorNetworkWorkspace | `src/RelationshipWorkspaces.tsx` | Shared global styles |
| inventory | InventoryWorkspace | `src/InventoryWorkspace.tsx` | Shared global styles |
| production | ProductionPlanWorkspace | `src/OperationsWorkspaces.tsx` | Shared global styles |
| route-flow | RouteFlowWorkspace | `src/RouteFlowWorkspace.tsx` | `@xyflow/react/style.css` |
| manufacturing-universe | ManufacturingUniverseWorkspace | `src/ManufacturingUniverseWorkspace.tsx` | Shared global styles |
| dispatch | TransportDispatchWorkspace | `src/OperationsWorkspaces.tsx` | Shared global styles |
| quality | QualityInspectionWorkspace | `src/OperationsWorkspaces.tsx` | Shared global styles |
| costing | LinkedCostingWorkspace | `src/LinkedCostingWorkspace.tsx` | Shared global styles |
| communications | FollowUpWorkspace | `src/App.tsx`, local workspace component | Shared global styles |
| reports | ReportsAnalyticsWorkspace | `src/IntelligenceWorkspaces.tsx` | Shared global styles |
| ai-insights | AIInsightsWorkspace | `src/IntelligenceWorkspaces.tsx` | Shared global styles |
| export | DataExchangeWorkspace | `src/App.tsx`; composes ExportCentreWorkspace and ImportCentreWorkspace from `src/IntelligenceWorkspaces.tsx` | Shared global styles |
| integrations | IntegrationHubWorkspace | `src/IntegrationHubWorkspace.tsx` | Shared global styles |

## Theme and design-language application path

1. `ThemeStudio.tsx` exposes the selected design style and the ten appearance themes.
2. `aximachThemeStudio.ts` resolves appearance and design-language tokens into CSS custom properties.
3. `App.tsx` writes `data-theme` and `data-visual-style` on `:root`, applies the resolved CSS variables, and dispatches `aximach-theme-updated`.
4. `aximach-theme-studio.css` applies shared theme tokens and 25 style treatments to the application shell and workspace surfaces.
5. `InteractiveDashboard.tsx`, ECharts, React Flow and the existing 3D scene components consume the dashboard, chart, graph and scene-specific tokens.

## Validation evidence

- `tests/aximach-theme-studio.test.mjs`: 25 style IDs, token contracts, chart/graph/3D theme binding, live style treatment and this 22-route source map.
- `tests/aximach-browser-smoke.mjs`: all module routes, mobile shared-shell geometry, responsive layouts, 25-preset dashboard screenshots, graph and 3D navigation acceptance.
- Latest pre-map core CI snapshot: workflow #6919 at `90a1868cec98802baeb3af1ad920a314967c8842` passed web build/browser smoke, manufacturing regression, Android APK, Windows installer and Android 12 emulator jobs. Later changes require their own exact-head Actions evidence.

## Audit boundary

This mapping proves routing ownership and stylesheet entry points visible from `src/App.tsx`, `src/main.tsx` and the top-level workspace component imports. It does **not** assert that every nested child, form, table, or workflow has passed an independent visual or accessibility review. Those remain separate acceptance items in `specs/002-app-wide-visual-system/tasks.md`.
