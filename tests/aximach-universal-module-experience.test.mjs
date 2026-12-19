import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = relative => readFile(new URL(relative, import.meta.url), "utf8");

test("workspace presentation preferences are bounded, persistent and separate from manufacturing data", async () => {
  const source = await read("../src/experience/moduleExperiencePreferences.ts");
  assert.match(source, /type AxWorkspaceDensity/);
  assert.match(source, /type AxWorkspaceWidth/);
  assert.match(source, /type AxWorkspaceControls/);
  for (const value of ["comfortable","balanced","compact","standard","wide","touch"]) {
    assert.ok(source.includes('"'+value+'"'), "Missing workspace preference value: " + value);
  }
  assert.match(source, /aximach\.module\.experience\.v1/);
  assert.match(source, /normalizeModuleExperiencePreferences/);
  assert.match(source, /localStorage\.setItem\(MODULE_EXPERIENCE_STORAGE_KEY/);
  assert.match(source, /manufacturing records/i);
});

test("system presentation preferences live in Settings, not in dashboard or module chrome", async () => {
  const [app, settings, theme, main] = await Promise.all([
    read("../src/App.tsx"),
    read("../src/SettingsWorkspace.tsx"),
    read("../src/ThemeStudio.tsx"),
    read("../src/main.tsx")
  ]);
  assert.match(app, /const SettingsWorkspace = lazy\(\(\) => import\("\.\/SettingsWorkspace"\)\)/);
  assert.match(app, /activeModuleId === "settings"/);
  assert.match(app, /<SettingsWorkspace[\s\S]*?onOpenThemeStudio=\{openThemeStudio\}/);
  assert.match(app, /title="Settings"/);
  assert.doesNotMatch(app, /<ModuleExperienceToolbar/);
  assert.doesNotMatch(app, /className="theme-studio-trigger"/);
  assert.doesNotMatch(app, /className="rail-theme-studio-trigger"/);
  for (const section of ["Appearance","Workspace","Dashboard","3D workspace","Motion & effects"]) {
    assert.ok(settings.includes('title: "' + section + '"'), "Missing Settings section: " + section);
  }
  assert.match(settings, /readModuleExperiencePreferences/);
  assert.match(settings, /saveModuleExperiencePreferences/);
  assert.match(settings, /aximach\.dashboard\.experience\.v2/);
  assert.match(settings, /aximach\.command-centre\.orb\.preferences\.v1/);
  assert.match(settings, /aximach\.orb\.preferences\.v1/);
  assert.match(settings, /<ExperienceControls\/>/);
  assert.doesNotMatch(theme, /ExperienceControls/);
  assert.match(main, /experience\/moduleExperience\.css/);
});

test("workspace preferences have responsive density, width and touch-target behaviour", async () => {
  const css = await read("../src/experience/moduleExperience.css");
  assert.match(css, /data-ax-density="compact"/);
  assert.match(css, /data-ax-density="comfortable"/);
  assert.match(css, /data-ax-workspace-width="wide"/);
  assert.match(css, /\.app-shell > main\.page-content/);
  assert.match(css, /data-ax-control-size="touch"/);
  assert.match(css, /min-height: 44px/);
  assert.match(css, /axdash-hero-actions[\s\S]*?dashboard-cockpit-command[\s\S]*?min-height: 44px !important/);
  assert.match(css, /@media \(max-width: 760px\)/);
  assert.match(css, /focus-visible/);
});

test("new workspace VFX are active, low-cost, opt-in and rendered by scoped CSS", async () => {
  const [registry, css, controls] = await Promise.all([
    read("../src/experience/vfxRegistry.ts"),
    read("../src/experience/experience.css"),
    read("../src/experience/ExperienceControls.tsx")
  ]);
  assert.match(registry, /workspace-surface-hover[\s\S]*minimumMode: "ambient"[\s\S]*cost: "low"[\s\S]*status: "active"/);
  assert.match(registry, /operational-status-glow[\s\S]*minimumMode: "ambient"[\s\S]*cost: "low"[\s\S]*status: "active"/);
  assert.match(css, /data-ax-vfx-effects~="workspace-surface-hover"/);
  assert.match(css, /data-ax-vfx-effects~="operational-status-glow"/);
  assert.match(css, /\.record-state/);
  assert.doesNotMatch(css, /data-ax-vfx-effects~="operational-status-glow"[^}]*\[role="status"\]/);
  assert.match(controls, /activeEffects = AXIMACH_VFX_REGISTRY\.filter\(effect => effect\.status === "active"\)/);
});

test("factory process-flow VFX is active only through the user-gated runtime", async () => {
  const [registry,dashboard,factory,visual,controls] = await Promise.all([
    read("../src/experience/vfxRegistry.ts"),
    read("../src/InteractiveDashboard.tsx"),
    read("../src/FactoryFloorLayout.tsx"),
    read("../src/factory-floor-layout.css"),
    read("../src/interactive-dashboard-cockpit.css")
  ]);
  assert.ok(registry.includes('id: "factory-process-flow"'));
  assert.ok(registry.includes('minimumMode: "ambient"'));
  assert.ok(registry.includes('cost: "low"'));
  assert.ok(registry.includes('surfaces: ["workspaces"]'));
  assert.ok(registry.includes('status: "active"'));
  assert.ok(dashboard.includes('enabledVfx.includes("factory-process-flow")'));
  assert.ok(dashboard.includes('className="axdash-factory-vfx"'));
  assert.ok(dashboard.includes('factoryProcessVfxUnavailable'));
  assert.ok(dashboard.includes('saveExperiencePreferences({vfx:factoryProcessVfxEnabled?"off":"ambient"})'));
  assert.ok(controls.includes(".axdash-factory-vfx"));
  assert.ok(dashboard.includes("vfxEnabled={factoryProcessVfxEnabled}"));
  assert.ok(factory.includes("vfxEnabled = false"));
  assert.ok(factory.includes('vfxEnabled?" has-vfx":""'));
  assert.ok(visual.includes(".ax-factory-layout.has-vfx .ax-factory-cell.is-selected"));
  assert.ok(visual.includes("@media(prefers-reduced-motion:reduce)"));
});
 
test("motion engine provides reusable drawer, toast, tab, expand and page transitions", async () => {
  const source = await read("../src/experience/motionPresets.ts");
  for (const preset of ["drawer", "toast", "tab", "expand", "page"]) {
    assert.ok(source.includes('case "' + preset + '"'), "Missing motion preset: " + preset);
  }
  assert.match(source, /mode === "reduced"/);
  assert.match(source, /duration: 0\.01/);
});

test("visual presets reach production surfaces across directory, relationships, operations and intelligence modules", async () => {
  const css = await read("../src/aximach-theme-studio.css");
  for (const selector of [
    ".process-directory-filter-panel", ".planned-cost-process-row", ".contact360-row",
    ".vendor-network-table", ".production-plan-filter-panel", ".linked-cost-row",
    ".integration-chart-panel", ".integration-governance-panel", ".integration-directory-card",
    ".dashboard-cockpit-route-item", ".manufacturing-universe-live-panel"
  ]) {
    assert.ok(css.includes(selector), "Missing style mapping for module surface: " + selector);
  }
  assert.match(css, /data-visual-style="glassmorphism"/);
  assert.match(css, /data-visual-style="high-contrast"/);
  assert.match(css, /data-visual-style="data-dense"/);
  assert.match(css, /data-visual-style="mobile-first"/);
});

test("global module explorer and command palette use shared reduced-motion-aware presets", async () => {
  const app = await read("../src/App.tsx");
  assert.match(app, /import \{ AnimatePresence, motion \} from "motion\/react"/);
  assert.match(app, /useAximachExperience\(\)/);
  assert.match(app, /resolveAxMotionPreset\("overlay"/);
  assert.match(app, /resolveAxMotionPreset\("dialog"/);
  assert.match(app, /resolveAxMotionPreset\("popover"/);
  assert.match(app, /<AnimatePresence initial=\{false\}>[\s\S]*?moduleExplorerOpen/);
  assert.match(app, /<AnimatePresence initial=\{false\}>[\s\S]*?commandOpen/);
  assert.equal((app.match(/<motion\.section/g) || []).length, 2);
});

test("empty states remain theme-aware, legible and reduced-motion-safe across modules", async () => {
  const css = await read("../src/aximach-theme-studio.css");
  assert.match(css, /\.page-content \.module-empty-state\{[\s\S]*?background:var\(--ax-theme-panel\)!important/);
  assert.match(css, /\.module-empty-state>svg\{[\s\S]*?background:var\(--ax-theme-surface\)/);
  assert.match(css, /\.module-empty-state>:is\(strong,h3\)[\s\S]*?color:var\(--ax-theme-text\)!important/);
  assert.match(css, /\.module-empty-state>p\{[\s\S]*?color:var\(--ax-theme-muted\)!important/);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)[\s\S]*?module-empty-state\{transition:none!important/);
});

test("global command palette supports keyboard movement, Enter activation and announced shortcuts", async () => {
  const app = await read("../src/App.tsx");
  const css = await read("../src/aximach-theme-studio.css");
  assert.match(app, /aria-describedby="command-palette-help"/);
  assert.match(app, /aria-label="Search AXIMACH modules and records"/);
  assert.match(app, /querySelectorAll<HTMLButtonElement>\("\.palette-results button:not\(:disabled\)"\)/);
  assert.match(app, /event\.key === "ArrowDown" \|\| event\.key === "ArrowUp"/);
  assert.match(app, /event\.key === "Enter" && event\.target instanceof HTMLInputElement/);
  assert.match(app, /id="command-palette-help"/);
  assert.match(css, /\.command-palette \.palette-results button:focus-visible/);
  assert.match(css, /outline:2px solid var\(--ax-theme-text\)!important/);
});

test("visual language reaches customer, maintenance, production and transport workspaces", async () => {
  const css = await read("../src/aximach-theme-studio.css");
  for (const selector of [
    ".customer-form", ".customer-list", ".customer-toolbar", ".customer-tabs", ".customer-row",
    ".machine-maintenance-metrics article", ".machine-maintenance-tabs", ".machine-maintenance-selector",
    ".machine-maintenance-overdue", ".transport-filter-panel", ".transport-filter-groups",
    ".transport-filter-result", ".production-plan-bulkbar", ".po-bulk-actions",
    ".transport-trip-progress", ".component-record-identity", ".vendor-network-actions",
    ".relationship-actions"
  ]) {
    assert.ok(css.includes(selector), "Missing theme treatment for real workspace surface: " + selector);
  }
  assert.match(css, /data-visual-style="glassmorphism"[\s\S]*?customer-form/);
  assert.match(css, /data-visual-style="high-contrast"[\s\S]*?machine-maintenance-metrics/);
  assert.match(css, /data-visual-style="data-dense"[\s\S]*?customer-row/);
  assert.match(css, /data-visual-style="mobile-first"[\s\S]*?customer-actions button/);
  assert.match(css, /machine-maintenance-overdue[\s\S]*?color:var\(--ax-theme-text\)!important/);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)[\s\S]*?customer-row[\s\S]*?transition:none!important/);
});

test("customer list typography follows active theme tokens rather than legacy fixed text colours", async () => {
  const css = await read("../src/aximach-theme-studio.css");
  assert.match(css, /\.customer-main>strong,[\s\S]*?\.customer-commercial>strong\{[\s\S]*?color:var\(--ax-theme-text\)!important/);
  assert.match(css, /\.customer-main>small,[\s\S]*?\.customer-commercial>span\{[\s\S]*?color:var\(--ax-theme-muted\)!important/);
});

test("mobile brand accessible name comes from its complete visible text", async () => {
  const app = await read("../src/App.tsx");
  const brandButton = app.split("\n").find(line => line.includes('className="brand-lockup"'));
  assert.ok(brandButton, "brand button must exist");
  assert.doesNotMatch(brandButton, /aria-label=/, "do not override the accessible name with text that can drift from the visible label");
  assert.match(app, /<span className="brand-copy"><strong>AXIMACH<\/strong>\{" "\}<small>Manufacturing OS<\/small><\/span>/);
});


test("saved touch-target preference is reflected on the document root and reacts to Settings updates", async () => {
  const [app, settings, css] = await Promise.all([
    read("../src/App.tsx"),
    read("../src/SettingsWorkspace.tsx"),
    read("../src/experience/moduleExperience.css")
  ]);
  assert.match(settings, /value="touch">Larger 44px touch targets/);
  assert.match(app, /const preferences = readModuleExperiencePreferences\(\)/);
  assert.match(app, /dataset\.axDensity = preferences\.density/);
  assert.match(app, /dataset\.axWorkspaceWidth = preferences\.width/);
  assert.match(app, /dataset\.axControlSize = preferences\.controls/);
  assert.match(app, /MODULE_EXPERIENCE_CHANGE_EVENT/);
  assert.match(app, /MODULE_EXPERIENCE_STORAGE_KEY/);
  assert.match(css, /data-ax-control-size="touch"/);
  assert.match(css, /min-height:\s*44px\s*!important/);
});

test("motion principle helpers are bounded, origin-aware and reduced-motion safe", async () => {
  const [principles, dashboard, ticker, css] = await Promise.all([
    read("../src/experience/motionPrinciples.ts"),
    read("../src/InteractiveDashboard.tsx"),
    read("../src/visuals/NumberTicker.tsx"),
    read("../src/interactive-dashboard.css")
  ]);
  assert.match(principles, /resolveAxStaggerDelay/);
  assert.match(principles, /resolveAxRollingNumberTransition/);
  assert.match(principles, /resolveAxPointerOrigin/);
  assert.match(dashboard, /axdash-workspace-index/);
  assert.match(dashboard, /QUICK_MODULES\.slice\(0,6\)/);
  assert.doesNotMatch(dashboard, /Production desk|3D workspace|dashboard-command-masthead/);
  assert.doesNotMatch(dashboard, /useMotionValue|RollingMetricValue/);
  assert.match(dashboard, /import NumberTicker from "\.\/visuals\/NumberTicker"/);
  assert.match(dashboard, /<NumberTicker value=\{value\} startValue=\{value\} aria-hidden="true" \/>/);
  assert.match(ticker, /useSpring\(motionValue, \{ damping: 60, stiffness: 100 \}\)/);
  assert.match(ticker, /springValue\.jump\(value\)/);
  assert.match(ticker, /prefersReducedMotion/);
  const navStart = dashboard.indexOf('<nav className="axdash-modebar"');
  const navEnd = dashboard.indexOf("</nav>", navStart);
  assert.ok(navStart >= 0 && navEnd > navStart);
  assert.doesNotMatch(dashboard.slice(navStart, navEnd), /<motion/,
    "Dashboard navigation remains static and immediately responsive.");
  assert.match(css, /animation:none!important;transition:none!important/);
  assert.match(css, /scroll-snap-type:x proximity/);
  assert.match(css, /scroll-snap-align:start/);
});


test("Shop Floor dashboard uses the branch-aware Operations Atlas instead of flattening a job into one sequence", async () => {
  const [dashboard, atlas, atlasCss] = await Promise.all([
    read("../src/InteractiveDashboard.tsx"),
    read("../src/OperationsAtlas.tsx"),
    read("../src/operations-atlas.css")
  ]);
  const start = dashboard.indexOf("const renderRoute = () =>");
  const end = dashboard.indexOf("  return <section className={", start);
  assert.ok(start >= 0 && end > start, "Dashboard route summary must exist.");
  const routeSurface = dashboard.slice(start, end);
  for (const prop of [
    "operations={operations}",
    "relationships={routeRelationships}",
    "transportLegs={transportLegs}",
    "machines={machines}",
    "vendors={vendors}",
    "selectedOperationId={selectedOperation?.id || \"\"}"
  ]) {
    assert.ok(routeSurface.includes(prop), "Operations Atlas missing source-of-truth prop: " + prop);
  }
  assert.doesNotMatch(routeSurface, /axdash-route-track|routeOperations/, "Do not render every saved operation as one fabricated linear route.");
  assert.match(atlas, /aria-label="Route branch"/);
  assert.match(atlas, /activeBranchOperations/);
  assert.match(atlas, /data-testid="schedule-stage-rail"/);
  assert.match(atlas, /data-testid="resource-stage-rail"/);
  assert.match(atlas, /oa-selected-window/);
  assert.match(atlas, /oa-selected-resources/);
  assert.match(atlas, /oa-focus-toggle/);
  assert.doesNotMatch(atlas, /oa-time-row|oa-resource-rows/);
  assert.match(atlas, /whileHover=\{reducedMotion \? undefined : \{ y:-5/);
  assert.match(atlasCss, /@keyframes oa-route-flow/);

  assert.match(dashboard, /renderBranchWorklist\(\)/);
  assert.match(dashboard, /branchGroups/);
  assert.ok(dashboard.includes('shopFloorTab==="work"'));
  assert.ok(dashboard.includes('shopFloorTab==="route"'));
  assert.doesNotMatch(dashboard, /showAllWorklist|setShowAllWorklist|renderOperationRows/);
  const shopFloorStart = dashboard.indexOf('{view === "production"');
  const shopFloorEnd = dashboard.indexOf('{view === "network"', shopFloorStart);
  const shopFloor = dashboard.slice(shopFloorStart, shopFloorEnd);
  assert.ok(shopFloor.indexOf('axdash-production-metrics') < shopFloor.indexOf('dashboard-factory-floor'),
    "Production status totals must appear before the optional factory visualisation.");

  assert.match(atlas, /operation\.branch\?\.trim\(\) \|\| \"Main route\"/);
  assert.match(atlas, /relationship\.relationshipType/);
  assert.match(atlas, /relationship\.poLineId === selected\.poLineId/);
  assert.match(atlas, /label: \"Schedule\"/);
  assert.match(atlas, /label: \"Resources\"/);
  assert.match(dashboard, /aria-live=\"polite\" aria-atomic=\"true\"/, "Data-sync changes should be announced to assistive technology.");
});


test("Main dashboard leads with the real job traveller instead of a generic KPI cockpit", async () => {
  const [dashboard, atlas] = await Promise.all([
    read("../src/InteractiveDashboard.tsx"),
    read("../src/OperationsAtlas.tsx")
  ]);
  const overviewStart = dashboard.indexOf('{view === "command" &&');
  const overviewEnd = dashboard.indexOf('{view === "production" &&', overviewStart);
  assert.ok(overviewStart >= 0 && overviewEnd > overviewStart, "Overview surface must exist.");
  const overview = dashboard.slice(overviewStart, overviewEnd);
  assert.ok(overview.includes("Operations control"),
    "Overview should lead with a concise live operations summary.");
  assert.ok(overview.includes("axdash-overview-pulse") && overview.includes("axdash-overview-next"),
    "The single overview pulse must contain the saved status totals and one next-stage pointer.");
  assert.doesNotMatch(overview, /axdash-operation-pulse|Operations at a glance/, "Overview must not repeat the operational status panel.");
  assert.ok(!overview.includes("{renderRoute()}"),
    "The detailed Operations Atlas belongs in the focused Shop Floor Route view, not repeated in Overview.");
  assert.doesNotMatch(overview, /DashboardSignalPanel|axdash-signal-panel|dashboard-process-flow-toggle/,
    "The generic quantity ring, status tile strip and hidden process-flow toggle must not return.");
  assert.doesNotMatch(overview, /axdash-selected-card|axdash-quick-actions/,
    "Selected-operation detail must not be duplicated and quick module shortcuts must not repeat All Modules.");
  assert.match(atlas, /ORDER ROUTE \/ SELECTED LINE/);
  assert.match(atlas, /relationship\.poLineId === selected\.poLineId/);
  assert.match(atlas, /activeBranchOperations/);
  assert.match(atlas, /aria-label="Route branch"/);
  assert.doesNotMatch(dashboard, /import DashboardSignalPanel/);
});


test("shared module controls expose consistent disabled, selected, error and success states", async () => {
  const css = await read("../src/aximach-theme-studio.css");
  assert.match(css, /Shared operational control states/);
  assert.match(css, /:disabled[\s\S]*?cursor: not-allowed/);
  assert.match(css, /\[aria-disabled="true"\]/);
  assert.match(css, /\[aria-pressed="true"\][\s\S]*?--ax-theme-selected/);
  assert.match(css, /\[aria-invalid="true"\][\s\S]*?#[bB]42318/);
  assert.match(css, /\[data-field-state="error"\]/);
  assert.match(css, /\[data-field-state="success"\][\s\S]*?#[0-9a-fA-F]{6}/);
});


test("Shared control states and keyboard focus cover bespoke module roots", async () => {
  const css = await read("../src/aximach-theme-studio.css");
  assert.ok(css.includes(".app-shell[data-theme] .page-content :is(button,input,select,textarea,[role=\"button\"]):disabled"));
  assert.ok(!css.includes(".page-content .workspace-page :is(button,input"));
  assert.ok(css.includes("Keyboard focus stays visible across every module root"));
  assert.ok(css.includes("a[href]"));
  assert.ok(css.includes(":focus-visible"));
});
