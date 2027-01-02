import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const model = read("src/aximachThemeStudio.ts");
const studio = read("src/ThemeStudio.tsx");
const app = read("src/App.tsx");
const css = read("src/aximach-theme-studio.css");
const cockpit = read("src/interactive-dashboard-cockpit.css");
const visualFixes = read("src/aximach-visual-fixes.css");
const indexHtml = read("index.html");
const chart = read("src/ProductionStatusChart.tsx");
const graph = read("src/ManufacturingEcosystemGraph.tsx");

test("Theme Studio provides all ten coordinated AXIMACH presets and four appearance modes", () => {
  for (const preset of ["titanium-graphite","obsidian","midnight-navy","carbon-emerald","industrial-slate","arctic-light","platinum-light","precision-orange","steel-blue","custom"]) {
    assert.ok(model.includes('id: "' + preset + '"'), "Missing theme preset: " + preset);
  }
  for (const mode of ['id:"dark"','id:"light"','id:"system"','id:"custom"']) assert.ok(studio.includes(mode));
  assert.ok(model.includes('window.localStorage.getItem("aximach.theme-studio.v1")'));
  assert.ok(model.includes('window.localStorage.setItem("aximach.theme-studio.v1"'));
});

test("Theme Studio previews without saving, supports HEX and colour picker controls, and applies or cancels", () => {
  assert.ok(studio.includes('type="color"'));
  assert.ok(studio.includes('type="text"'));
  assert.ok(studio.includes('pattern="^#[0-9A-Fa-f]{6}$"'));
  assert.ok(studio.includes("Cancel preview"));
  assert.ok(studio.includes("Apply theme"));
  assert.ok(app.includes("const cancelThemePreview"));
  assert.ok(app.includes("const applyTheme"));
  assert.ok(app.includes("setThemeDraft"));
});

test("Global appearance maps application, chart and graph tokens onto the existing app", () => {
  for (const token of ["--ax-theme-background","--ax-theme-surface","--ax-theme-navigation","--ax-theme-sidebar","--ax-theme-chart-1","--ax-theme-graph-1"]) {
    const indexed = token.startsWith("--ax-theme-chart-") || token.startsWith("--ax-theme-graph-");
    if(indexed) {
      assert.ok(model.includes(token.slice(0,-1)), "Indexed theme palette token missing: " + token);
      assert.ok(app.includes("Object.entries(resolvedTheme.cssVariables)"));
    } else {
      assert.ok(model.includes(token), "Theme token missing: " + token);
      assert.ok(css.includes(token), "Global token not applied: " + token);
    }
  }
  assert.ok(css.includes(".app-shell[data-theme] .command-rail"));
  assert.ok(css.includes(".app-shell[data-theme] .ax-full3d-label"));
  assert.ok(css.includes(".app-shell[data-theme] .react-flow__controls"));
  assert.ok(app.includes('window.dispatchEvent(new Event("aximach-theme-updated"))'));
});

test("ECharts and Manufacturing Universe use theme-aware saved visual palettes", () => {
  assert.ok(chart.includes("readChartTheme"));
  assert.ok(chart.includes('"--ax-theme-chart-"'));
  assert.ok(chart.includes('"aximach-theme-updated"'));
  assert.ok(graph.includes("var(--ax-theme-graph-1"));
  assert.ok(graph.includes("var(--ax-theme-graph-7"));
  assert.ok(read("src/ProcessScene3D.tsx").includes('window.addEventListener("aximach-theme-updated",refreshTheme)'));
  assert.ok(read("src/ProcessScene3D.tsx").includes("themePrimary"));
});

import { DESIGN_STYLE_PRESETS, resolveDesignStyleTokens } from "../src/visualExperience.mjs";

test("Manufacturing KPI tiles reuse the existing accessible Magic UI NumberTicker", () => {
  const dashboard = read("src/InteractiveDashboard.tsx");
  const ticker = read("src/visuals/NumberTicker.tsx");
  const dashboardCss = read("src/interactive-dashboard.css");
  assert.ok(dashboard.includes('import NumberTicker from "./visuals/NumberTicker"'));
  assert.ok(dashboard.includes('<NumberTicker value={value} startValue={value} aria-hidden="true" />'));
  assert.ok(dashboard.includes('className="axdash-sr-only"'));
  assert.ok(dashboard.includes('aria-live="polite" aria-atomic="true"'));
  assert.ok(dashboardCss.includes(".axdash .axdash-sr-only"));
  assert.ok(ticker.includes("useInView(ref, { once: true"));
  assert.ok(ticker.includes("springValue.jump(value)"));
  assert.ok(ticker.includes("prefersReducedMotion"));
  assert.ok(ticker.includes("github.com/magicuidesign/magicui"));
});

test("Visual Experience Engine exposes 25 distinct design languages with complete adaptive tokens", () => {
  const expected = [
    "minimalist-premium","swiss-editorial","enterprise-saas","glassmorphism","neumorphism",
    "bento-grid","brutalist","neo-brutalism","cyberpunk","futuristic-sci-fi",
    "cinematic-dark","luxury-metallic","holographic","organic-liquid","retro-futurism",
    "y2k","terminal-developer","data-dense","scientific-technical","spatial-3d",
    "generative-art","editorial-storytelling","high-contrast","industrial-engineering","mobile-first"
  ];
  assert.deepEqual(DESIGN_STYLE_PRESETS.map(item => item.id), expected);
  assert.equal(new Set(DESIGN_STYLE_PRESETS.map(item => item.id)).size, 25);
  const primaryAccents = new Set();
  for (const preset of DESIGN_STYLE_PRESETS) {
    const tokens = resolveDesignStyleTokens(preset.id);
    for (const key of ["radiusSm","radiusMd","radiusLg","shadow","fontFamily","density","motionDuration","borderWidth",
      "accent","secondaryAccent","tertiaryAccent","iconTreatment","componentVariant"]) {
      assert.ok(tokens[key] !== undefined && tokens[key] !== "", preset.id + " missing " + key);
    }
    for (const key of ["accent","secondaryAccent","tertiaryAccent"]) {
      assert.match(tokens[key], /^#[0-9a-f]{6}$/i, preset.id + " has invalid " + key);
    }
    primaryAccents.add(tokens.accent);
  }
  assert.equal(primaryAccents.size, 25, "Every design language must own a distinct primary accent.");
});

test("Each design language palette is exposed to Theme Studio and live dashboard styling", () => {
  const visual = read("src/visualExperience.mjs");
  const model = read("src/aximachThemeStudio.ts");
  const studio = read("src/ThemeStudio.tsx");
  const studioCss = read("src/aximach-theme-studio.css");
  const dashboard = read("src/InteractiveDashboard.tsx");
  const dashboardCss = read("src/interactive-dashboard.css");
  for (const token of ["--ax-style-accent","--ax-style-secondary-accent","--ax-style-tertiary-accent",
    "--ax-style-icon-treatment","--ax-style-component-variant"]) {
    assert.ok(model.includes('"'+token+'"'), "Missing global design token: " + token);
  }
  for (const swatchToken of ["--ax-style-swatch-primary","--ax-style-swatch-secondary","--ax-style-swatch-tertiary"]) {
    assert.ok(studio.includes('"'+swatchToken+'"'), "Theme Studio does not expose " + swatchToken);
    assert.ok(studioCss.includes("var("+swatchToken+")"), "Theme Studio does not render " + swatchToken);
  }
  assert.ok(visual.includes("const STYLE_PALETTES"));
  assert.ok(dashboard.includes("data-icon-treatment={styleTokens.iconTreatment}"));
  assert.ok(dashboard.includes("data-component-variant={styleTokens.componentVariant}"));
  assert.ok(dashboardCss.includes("--axdash-accent:var(--ax-style-accent"));
  assert.ok(dashboardCss.includes('data-icon-treatment="neon-outline"'));
  assert.ok(dashboardCss.includes('data-component-variant="industrial"'));
});

test("Theme Studio live creative previews use the selected design-language palette", () => {
  assert.ok(studio.includes('<ExperienceShowcase styleLabel={visualStyle.label} surfaceTreatment={visualStyle.surfaceTreatment} accent={visualStyle.accent} />'));
  assert.ok(studio.includes('<AdditionalDesignLab accent={visualStyle.accent} />'));
  assert.ok(studio.includes('<ComponentGallery accent={visualStyle.accent} />'));
});

test("Visual Experience Engine safely falls back for unknown style IDs and respects reduced motion", () => {
  const fallback = resolveDesignStyleTokens("unknown-style");
  const industrial = resolveDesignStyleTokens("industrial-engineering");
  assert.deepEqual(fallback, industrial);
  const reduced = resolveDesignStyleTokens("cyberpunk", { reducedMotion: true });
  assert.equal(reduced.motionDuration, "0ms");
  assert.equal(reduced.motionEnabled, false);
});


test("AXIMACH Fieldbook uses a readable technical surface and common workspace index", () => {
  const dashboard = read("src/InteractiveDashboard.tsx");
  const dashboardCss = read("src/interactive-dashboard.css");
  assert.ok(dashboard.includes("axdash-workspace-index"), "Overview must expose the common workspace index.");
  assert.ok(dashboard.includes("QUICK_MODULES.slice(0,6)"), "Overview must retain the six direct workspace routes.");
  assert.ok(!dashboard.includes("Production desk") && !dashboard.includes("3D workspace"), "Generic dashboard masthead and 3D CTA must stay removed.");
  const fieldbookCss=read("src/interactive-dashboard-cockpit.css");
  const dashboardDesignCss=read("src/aximach-main-dashboard-design.css");
  assert.ok(dashboardDesignCss.includes("--axdash-control-bg:#0c1720"));
  assert.ok(dashboardDesignCss.includes(".axdash-overview-pulse"));
  assert.ok(dashboardDesignCss.includes(".oa-route-scroll"));
  assert.ok(dashboardDesignCss.includes("grid-template-columns:repeat(4,minmax(0,1fr))"));

  assert.ok(fieldbookCss.includes("--axdash-bg:#0c1720"));
  assert.ok(fieldbookCss.includes("--axdash-accent:var(--ax-style-accent"));
  assert.ok(fieldbookCss.includes(".axdash-workspace-index-grid"));
  assert.ok(cockpit.includes("background-color:var(--dash-panel)"));
  assert.ok(!visualFixes.includes(".dashboard-cockpit-redesign .axdash-hero.dashboard-cockpit-header"),
    "An obsolete outer two-column grid must not constrain the compact dashboard layout.");
  const ticker = read("src/visuals/NumberTicker.tsx");
  assert.ok(dashboard.includes('import NumberTicker from "./visuals/NumberTicker"') &&
    dashboard.includes('<NumberTicker value={value} startValue={value} aria-hidden="true" />'),
    "KPI value changes must reuse the existing visual ticker without duplicating the animation component.");
  assert.ok(ticker.includes("useSpring(motionValue, { damping: 60, stiffness: 100 })") &&
    ticker.includes("springValue.jump(value)") && ticker.includes("prefersReducedMotion"),
    "The shared ticker must keep bounded spring motion and a stationary reduced-motion fallback.");
  const navStart = dashboard.indexOf('<nav className="axdash-modebar"');
  const navEnd = dashboard.indexOf("</nav>", navStart);
  assert.ok(navStart >= 0 && navEnd > navStart);
  assert.doesNotMatch(dashboard.slice(navStart, navEnd), /<motion/,
    "Dashboard view navigation remains static.");
});


test("Startup monitor ignores offline fonts and optional icons but detects an unusable local stylesheet", () => {
  assert.ok(indexHtml.includes("isNonCriticalResourceError"));
  assert.ok(indexHtml.includes('rel.includes("icon")'));
  assert.ok(indexHtml.includes("target.sheet.cssRules"));
  assert.ok(indexHtml.includes('rel === "stylesheet"'));
});


test("Every design language has an application-wide visual treatment beyond its preview swatch", () => {
  const ids = [
    "minimalist-premium","swiss-editorial","enterprise-saas","glassmorphism","neumorphism",
    "bento-grid","brutalist","neo-brutalism","cyberpunk","futuristic-sci-fi",
    "cinematic-dark","luxury-metallic","holographic","organic-liquid","retro-futurism",
    "y2k","terminal-developer","data-dense","scientific-technical","spatial-3d",
    "generative-art","editorial-storytelling","high-contrast","industrial-engineering","mobile-first"
  ];
  for (const id of ids) assert.ok(css.includes('data-visual-style="' + id + '"'), "No live application treatment for " + id);
  assert.ok(css.includes("@media (hover:hover) and (pointer:fine)"));
  assert.ok(css.includes("@media(prefers-reduced-motion:reduce)"));
  assert.ok(css.includes("font-variant-numeric:tabular-nums"));
});


test("Visual style tokens reach module-specific dashboard, record, graph and directory surfaces", () => {
  for (const selector of [
    ".dashboard-cockpit-panel",".module-record-card",".route-flow-stage-card",
    ".process-map-graph-card",".process-route-flow-card",".integration-directory-card",
    ".mechanical-icon-card",".linked-cost-card",".linked-timeline-card"
  ]) assert.ok(css.includes(selector), "Missing module surface style: " + selector);
});


test("Dashboard exposes all 25 real design languages and applies the selected style to its live surface", () => {
  const dashboard = read("src/InteractiveDashboard.tsx");
  const dashboardCss = read("src/interactive-dashboard.css");
  const app = read("src/App.tsx");
  assert.match(dashboard, /data-visual-style=\{designStyleId\}/);
  assert.doesNotMatch(dashboard, /onOpenThemeStudio|Change visual style|Motion mode:/);
  assert.match(app, /designStyleId=\{activeThemePreference\.designStyle/);
  assert.match(app, /onOpenThemeStudio=\{openThemeStudio\}/);
  assert.match(read("src/SettingsWorkspace.tsx"), /onOpenThemeStudio/);
  for (const id of [
    "minimalist-premium","swiss-editorial","enterprise-saas","glassmorphism","neumorphism",
    "bento-grid","brutalist","neo-brutalism","cyberpunk","futuristic-sci-fi",
    "cinematic-dark","luxury-metallic","holographic","organic-liquid","retro-futurism",
    "y2k","terminal-developer","data-dense","scientific-technical","spatial-3d",
    "generative-art","editorial-storytelling","high-contrast","industrial-engineering","mobile-first"
  ]) {
    assert.ok(dashboardCss.includes('data-visual-style="' + id + '"'), "Dashboard has no applied treatment for " + id);
  }
});

test("Dashboard motion is user configurable and no longer globally disabled", () => {
  const dashboard = read("src/InteractiveDashboard.tsx");
  const css = read("src/interactive-dashboard.css");
  assert.match(dashboard, /useAximachExperience/);
  assert.match(dashboard, /effectiveMotion/);
  assert.match(dashboard, /data-motion-mode=\{activeMotionMode\}/);
  assert.doesNotMatch(dashboard, /cycleMotionMode|setMotionMode/);
  assert.match(read("src/experience/ExperienceControls.tsx"), /Motion behaviour/);
  assert.match(read("src/experience/ExperienceRuntime.tsx"), /prefers-reduced-motion/);
  assert.match(dashboard, /aria-live="polite"/);
  assert.match(dashboard, /aria-atomic="true"/);
  assert.doesNotMatch(css, /\.axdash,\.axdash \*,\.axdash \*::before,\.axdash \*::after\{\s*animation:none!important;transition:none!important/);
  for (const principle of [
    "axdash-number-arrive","axdash-row-arrive","axdash-tone-red","view-transition-name:axdash-selected-operation",
    "--axdash-origin","scroll-snap-type:x mandatory","overscroll-behavior-x:contain",
    "axdash-process-flow-toggle[aria-expanded=\"true\"]","min-height:44px",
    "prefers-reduced-motion:reduce","axdash-loading-skeleton","axdash-status-complete"
  ]) assert.ok(css.includes(principle), "Missing dashboard principle behaviour: " + principle);
});


test("Selected design-language tokens reach the shared app command deck and navigation rail", () => {
  const appChrome = [
    ".command-deck",
    ".factory-switcher",
    ".command-search",
    ".deck-action",
    ".command-rail",
    ".command-rail button"
  ];
  for (const selector of appChrome) assert.ok(css.includes(selector), "Missing shared chrome selector: " + selector);
  for (const token of [
    "--ax-style-font-family",
    "--ax-style-radius-sm",
    "--ax-style-radius-md",
    "--ax-style-radius-lg",
    "--ax-style-border-width",
    "--ax-style-motion-duration"
  ]) assert.ok(css.includes("var(" + token), "Shared chrome does not consume " + token);
  for (const id of ["glassmorphism","neumorphism","brutalist","neo-brutalism","cyberpunk","terminal-developer","high-contrast","data-dense"]) {
    assert.ok(css.includes(':root[data-visual-style="' + id + '"]'), "Missing shared chrome treatment for " + id);
  }
  assert.ok(css.includes("@media(prefers-reduced-motion:reduce)"));
});


test("All 22 registered modules have an owning workspace and an audited visual CSS entry point", () => {
  const app = read("src/App.tsx");
  const main = read("src/main.tsx");
  const map = read("docs/WORKSPACE_VISUAL_MAP.md");
  const modules = [
    "companies","customers","components","purchasing","vendors","transport-master",
    "contact360","process-master","planned-cost","vendor-capability","inventory",
    "production","route-flow","manufacturing-universe","dispatch","quality","costing",
    "communications","reports","ai-insights","export","integrations"
  ];
  for (const id of modules) {
    assert.ok(app.includes('id: "' + id + '"'), "Module catalog is missing " + id);
    assert.ok(map.includes("| " + id + " |"), "Visual workspace map is missing " + id);
  }
  for (const sharedCss of [
    "./styles.css","./aximach-ui.css","./aximach-visual-fixes.css",
    "./aximach-theme-studio.css","./experience/experience.css",
    "./experience/showcase.css","./experience/moduleExperience.css",
    "./interactive-dashboard-cockpit.css"
  ]) assert.ok(main.includes('import "' + sharedCss + '"'), "Missing global visual entrypoint " + sharedCss);
  assert.ok(map.includes("@xyflow/react/style.css"));
  assert.ok(map.includes("settings-workspace.css"));
});

test("Workspace visual rollout evidence is recorded against the actual token and test owners", () => {
  const tasks = read("specs/002-app-wide-visual-system/tasks.md");
  for (const item of ["T001","T003","T004","T013"]) {
    assert.match(tasks, new RegExp("- \\[x\\] " + item + " "));
  }
});


test("Large module record registers are contained and long table headings remain sticky", () => {
  const shared = read("src/aximach-theme-studio.css");
  for (const selector of [".module-record-list", ".specialized-record-list", ".customer-list"]) {
    assert.ok(shared.includes(selector), "Missing bounded record-list selector: " + selector);
  }
  assert.match(shared, /Bounded operational registers/);
  assert.match(shared, /max-block-size:min\(60vh,620px\)/);
  assert.match(shared, /overflow-y:auto/);
  assert.match(shared, /overscroll-behavior-y:contain/);
  assert.match(shared, /\.costing-table-wrap\{[\s\S]*?max-block-size:min\(60vh,620px\)/);
  assert.match(shared, /\.costing-table-wrap \.costing-table thead th\{[\s\S]*?position:sticky[\s\S]*?top:0/);
  assert.match(shared, /@media\(max-width:760px\)/);
  assert.match(shared, /@media\(max-height:560px\)/);
});


test("Shared workspace navigation, page-title accents and action chrome consume Theme Studio tokens", () => {
  for (const selector of [
    ".workspace-topline .back-link",
    ".workspace-title-row h1 span,.module-hero h1 span",
    ".workspace-title-actions",
    ".panel-heading .round-action",
    ".module-action-bar .module-record-search",
    ".module-action-bar .module-number"
  ]) assert.ok(css.includes(selector), "Missing tokenized shared workspace chrome: " + selector);
  for (const token of ["--ax-theme-muted","--ax-theme-accent","--ax-theme-surface","--ax-theme-border"]) {
    assert.ok(css.includes("var(" + token), "Shared workspace chrome does not consume " + token);
  }
  assert.match(css, /Keep semantic status colours and each module's own layout\/interaction contract intact/);
});


test("Theme Studio tokens reach verified module record cards, workspace panels and data tables", () => {
  const css = read("src/aximach-theme-studio.css");
  const moduleSurfaceSection = css.slice(css.indexOf("/* Application-wide module surface tokens"));
  for (const selector of [
    ".module-record-card",".specialized-record",".customer-row",".contact360-row",
    ".planned-cost-process-row",".linked-cost-row",".intelligence-export-row",
    ".public-api-directory-card",".mechanical-icon-card",
    ".resource-usage-event-panel",".route-flow-canvas-panel",".route-flow-relationship-panel",
    ".route-flow-editor-panel",".route-flow-record-panel",".integration-chart-panel",
    ".integration-governance-panel",".bom-production-issue-panel",".material-consumption-panel",
    ".process-directory-filter-panel",".planned-cost-filter-panel",".contact360-filter-panel",
    ".vendor-network-filter-panel",".production-plan-filter-panel",".transport-filter-panel",
    ".costing-table",".vendor-network-table",".linked-process-table",".process-operation-table"
  ]) assert.ok(moduleSurfaceSection.includes(selector), "Missing verified tokenized module surface: " + selector);
  for (const token of ["--ax-theme-surface","--ax-theme-panel","--ax-theme-navigation","--ax-theme-selected","--ax-theme-border","--ax-theme-text"]) {
    assert.ok(moduleSurfaceSection.includes("var(" + token + ")"), "Module surface styling does not consume " + token);
  }
  assert.match(moduleSurfaceSection, /tbody tr:hover/);
});


test("Shared controls expose Theme Studio keyboard, hover, pressed, disabled, error and success states", () => {
  const css = read("src/aximach-theme-studio.css");
  assert.match(css, /:focus-visible/);
  assert.match(css, /@media\(hover:hover\) and \(pointer:fine\)/);
  assert.match(css, /:active:not\(:disabled\):not\(\[aria-disabled="true"\]\)/);
  assert.match(css, /\[aria-pressed="true"\]/);
  assert.match(css, /\):disabled[\s\S]*?opacity: \.56/);
  assert.match(css, /\[aria-invalid="true"\]/);
  assert.match(css, /\[data-field-state="error"\]/);
  assert.match(css, /\[data-field-state="success"\]/);
});


test("Manufacturing lifecycle, quality and finance colours remain independent of decorative theme palettes", () => {
  for (const token of [
    "--ax-semantic-status-running","--ax-semantic-status-queued","--ax-semantic-status-planned",
    "--ax-semantic-status-delayed","--ax-semantic-status-quality-hold","--ax-semantic-status-rejected",
    "--ax-semantic-status-complete","--ax-semantic-quality-pass","--ax-semantic-quality-fail",
    "--ax-semantic-quality-unassessed","--ax-semantic-finance-paid","--ax-semantic-finance-unpaid",
    "--ax-semantic-finance-overpayment","--ax-semantic-finance-positive","--ax-semantic-finance-negative"
  ]) assert.ok(model.includes(token), "Missing stable semantic token: " + token);
  assert.match(model, /Object\.assign\(cssVariables,SEMANTIC_STATUS_CSS_VARIABLES\)/);
  assert.match(chart, /statusColours:Record<OperationRecord\["status"\],string>/);
  assert.match(chart, /theme\.statusColours\[item\.name\]/);
  assert.doesNotMatch(chart, /theme\.colours\[statusOrder\.indexOf/);
  assert.match(read("src/processPalette.ts"), /CATEGORY_COLOURS/);
  assert.match(read("src/processPalette.ts"), /user-selected operation colour takes precedence/i);
  assert.match(read("src/OperationsWorkspaces.tsx"), /inspection-result-/);
  assert.match(read("src/LinkedCostingWorkspace.tsx"), /finance-paid-value/);
  assert.match(read("src/LinkedCostingWorkspace.tsx"), /finance-unpaid-value/);
  assert.match(read("src/LinkedCostingWorkspace.tsx"), /finance-overpayment-value/);
  assert.match(read("src/operations-atlas.css"), /--ax-semantic-status-quality-hold/);
});


test("Theme-adaptive module record cards keep title and metadata readable in light and dark appearances", () => {
  const css = read("src/aximach-theme-studio.css");
  assert.match(css, /\.module-record-card \.module-record-copy>strong[\s\S]*?color:var\(--ax-theme-text\)!important/);
  assert.match(css, /\.module-record-card \.module-record-copy>:is\(span,p,small\)[\s\S]*?color:var\(--ax-theme-muted\)!important/);
});
