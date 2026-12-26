import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = relative => readFile(new URL(relative, import.meta.url), "utf8");

test("experience preferences are validated, bounded and isolated from manufacturing data", async () => {
  const source = await read("../src/experience/experiencePreferences.ts");
  assert.match(source, /DEFAULT_EXPERIENCE_PREFERENCES/);
  assert.match(source, /Math\.min\(1\.25, Math\.max\(0\.8, rawScale\)\)/);
  assert.match(source, /aximach\.experience\.preferences\.v1/);
  assert.match(source, /vfx: "ambient"/);
  assert.match(source, /manufacturing records are never touched/);
  assert.match(source, /EXPERIENCE_CHANGE_EVENT/);
});

test("runtime respects OS motion, low-power, data-saver and hidden-tab gates", async () => {
  const source = await read("../src/experience/ExperienceRuntime.tsx");
  assert.match(source, /prefers-reduced-motion: reduce/);
  assert.match(source, /connection\?\.saveData === true/);
  assert.match(source, /deviceMemory <= 4/);
  assert.match(source, /hardwareConcurrency <= 4/);
  assert.match(source, /document\.visibilityState !== "hidden"/);
  assert.match(source, /resolveEnabledVfx/);
  assert.match(source, /capabilities\.visible && effectiveMotion !== "reduced"/);
  assert.match(source, /MotionConfig/);
  assert.match(source, /root\.style\.setProperty\("--ax-motion-standard"/);
  assert.match(source, /root\.dataset\.axMotion = effectiveMotion/);
});

test("only active VFX registry entries can be enabled", async () => {
  const source = await read("../src/experience/vfxRegistry.ts");
  assert.match(source, /status === "active"/);
  assert.match(source, /capabilities\.reducedMotion/);
  assert.match(source, /!capabilities\.lowPower \|\| effect\.cost === "low"/);
  assert.match(source, /requiresWebGL \|\| capabilities\.webgl2/);
  assert.match(source, /particle-field[\s\S]*status: "planned"/);
  assert.match(source, /volumetric-lighting[\s\S]*status: "planned"/);
  assert.match(source, /sequence-flow-activity[\s\S]*status: "active"/);
  assert.match(source, /factory-route-dynamics[\s\S]*status: "active"/);
});

test("Theme Studio remains the appearance lab while global motion controls live in Settings", async () => {
  const [theme, settings, main] = await Promise.all([
    read("../src/ThemeStudio.tsx"),
    read("../src/SettingsWorkspace.tsx"),
    read("../src/main.tsx")
  ]);
  assert.match(settings, /<ExperienceControls\/>/);
  assert.doesNotMatch(theme, /ExperienceControls/);
  assert.match(main, /AximachExperienceProvider/);
  assert.match(main, /experience\/experience\.css/);
});

test("motion presets include named spring patterns and spatially stationary reduced mode", async () => {
  const presets = await read("../src/experience/motionPresets.ts");
  assert.match(presets, /AXIMACH_SPRINGS/);
  assert.match(presets, /case "dialog"/);
  assert.match(presets, /case "popover"/);
  assert.match(presets, /case "sheet"/);
  assert.match(presets, /case "list-item"/);
  assert.match(presets, /mode === "reduced"/);
  assert.match(presets, /scale: 1/);
});

test("Theme Studio dialog uses shared motion presets and restores keyboard focus", async () => {
  const theme = await read("../src/ThemeStudio.tsx");
  assert.match(theme, /AnimatePresence/);
  assert.match(theme, /resolveAxMotionPreset\("dialog"/);
  assert.match(theme, /role="dialog" aria-modal="true"/);
  assert.match(theme, /event.key === "Escape"/);
  assert.match(theme, /event.shiftKey/);
  assert.match(theme, /restoreFocusRef.current\?\.focus\(\)/);
});

test("CSS keeps effects capability-gated and reduced-motion safe", async () => {
  const css = await read("../src/experience/experience.css");
  assert.match(css, /data-ax-vfx-effects~="route-flow-emphasis"/);
  assert.match(css, /data-ax-vfx-effects~="sequence-flow-activity"/);
  assert.match(css, /data-ax-vfx-effects~="factory-route-dynamics"/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /data-ax-motion="expressive"/);
  assert.match(css, /@media \(pointer: coarse\)/);
  assert.match(css, /\.app-shell :where\(\.button-primary, \.button-quiet/);
  assert.doesNotMatch(css, /\.app-shell :where\(button, \.button-primary[^{}]*\{[^}]*transition-duration/);
});


test("Interactive Experience Lab is mounted in Theme Studio and exposes working local previews", async () => {
  const [showcase, css, theme, main] = await Promise.all([
    read("../src/experience/ExperienceShowcase.tsx"),
    read("../src/experience/showcase.css"),
    read("../src/ThemeStudio.tsx"),
    read("../src/main.tsx")
  ]);
  for (const feature of ["Optimistic save + undo", "Skeleton / loading state", "Command menu", "Interruptible transition", "Interactive particle field", "Pointer-responsive 3D card", "Interactive data preview", "Contrast preview"]) {
    assert.ok(showcase.includes(feature), "Missing live showcase feature: " + feature);
  }
  for (const tab of ['"interactions"', '"motion"', '"effects"', '"spatial"', '"data"', '"accessibility"']) {
    assert.ok(showcase.includes(tab), "Missing Experience Lab tab: " + tab);
  }
  assert.ok(showcase.includes("requestAnimationFrame(draw)"));
  assert.ok(showcase.includes("cancelAnimationFrame(frame)"));
  assert.ok(showcase.includes("ResizeObserver"));
  assert.ok(showcase.includes('window.matchMedia?.("(prefers-reduced-motion: reduce)")'));
  assert.ok(showcase.includes("setSaved(false)"), "Undo/reset must reverse local preview state");
  assert.ok(showcase.includes("aria-live"));
  assert.ok(theme.includes('import ExperienceShowcase from "./experience/ExperienceShowcase"'));
  assert.ok(theme.includes("<ExperienceShowcase"));
  assert.ok(main.includes('import "./experience/showcase.css"'));
  assert.ok(css.includes("@media(prefers-reduced-motion:reduce)"));
  assert.ok(css.includes("@media(max-width:720px)"));
  assert.ok(css.includes(".axlab-command-menu"));
  assert.ok(css.includes(".axlab-tilt-card"));
});


test("Experience Lab particle preview respects local and OS reduced motion and pauses while hidden", async () => {
  const showcase = await read("../src/experience/ExperienceShowcase.tsx");
  assert.match(showcase, /function ParticlePreview\(\{ intensity, staticMode \}/);
  assert.match(showcase, /staticMotion = staticMode \|\| \(motionQuery\?\.matches/);
  assert.match(showcase, /document\.visibilityState !== "hidden"/);
  assert.match(showcase, /document\.addEventListener\("visibilitychange", onVisibilityChange\)/);
  assert.match(showcase, /motionQuery\?\.addEventListener\?\.\("change", onMotionPreferenceChange\)/);
  assert.match(showcase, /document\.removeEventListener\("visibilitychange", onVisibilityChange\)/);
  assert.match(showcase, /<ParticlePreview intensity=\{intensity\} staticMode=\{staticPreview\} \/>/);
});

test("Experience Lab command menu supports Ctrl/Cmd+K and Escape from focused descendants", async () => {
  const showcase = await read("../src/experience/ExperienceShowcase.tsx");
  assert.match(showcase, /event\.ctrlKey \|\| event\.metaKey/);
  assert.match(showcase, /event\.key\.toLowerCase\(\) === "k"/);
  assert.match(showcase, /event\.key === "Escape" && commandOpen/);
  assert.match(showcase, /onKeyDown=\{handleLabKeyDown\}/);
  assert.doesNotMatch(showcase, /const \[loading, setLoading\]/);
  assert.doesNotMatch(showcase, /const \[expanded, setExpanded\]/);
});


test("additional supplied references have dedicated interactive labs in Theme Studio", async () => {
  const [theme, lab, gallery, css] = await Promise.all([
    read("../src/ThemeStudio.tsx"),
    read("../src/experience/AdditionalDesignLab.tsx"),
    read("../src/experience/ComponentGallery.tsx"),
    read("../src/experience/showcase.css")
  ]);
  assert.ok(theme.includes("<AdditionalDesignLab accent={visualStyle.accent} />"));
  assert.ok(theme.includes("<ComponentGallery accent={visualStyle.accent} />"));
  for (const family of ["15 background treatments","18 text animation styles","10 navigation patterns","Searchable combobox","Segmented control & carousel","Progressive disclosure","Useful feedback & empty states","Adaptive density & sticky context","19 UX & animation principles"]) {
    assert.ok(lab.includes(family), "Missing reference family: " + family);
  }
  for (const name of ["Bottom sheet","Drawer","Modal dialog","Toast notification","Mega menu","Popover","Tooltip","Hamburger menu","Accordion","Stepper","Segmented control","Toggle switch","Carousel","Range slider","Chips","Breadcrumbs","Skeleton screen","Pagination","Badges","Empty state"]) {
    assert.ok(gallery.includes(name), "Missing interactive component: " + name);
  }
  assert.ok(lab.includes('role="combobox" value={query}'));
  assert.ok(lab.includes('aria-selected={selected===x}'));
  assert.match(css, /axbg-op-art/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});

test("Advanced design lab and all 20 component previews are mounted in Theme Studio", async () => {
  const [theme, lab, gallery, css] = await Promise.all([
    read("../src/ThemeStudio.tsx"),
    read("../src/experience/AdditionalDesignLab.tsx"),
    read("../src/experience/ComponentGallery.tsx"),
    read("../src/experience/showcase.css")
  ]);
  assert.ok(theme.includes('import AdditionalDesignLab from "./experience/AdditionalDesignLab"'));
  assert.ok(theme.includes('import ComponentGallery from "./experience/ComponentGallery"'));
  assert.ok(theme.includes("<AdditionalDesignLab accent={visualStyle.accent} />"));
  assert.ok(theme.includes("<ComponentGallery accent={visualStyle.accent} />"));
  for (const label of ["Bottom sheet","Drawer","Modal dialog","Toast notification","Mega menu","Popover","Tooltip","Hamburger menu","Accordion","Stepper","Segmented control","Toggle switch","Carousel","Range slider","Chips","Breadcrumbs","Skeleton screen","Pagination","Badges","Empty state"]) {
    assert.ok(gallery.includes(label), "Missing component preview: " + label);
  }
  for (const principle of ["Scroll snap","Jakob's law","Object constancy","Labor illusion","Poka-yoke","Hover delay","Goal gradient","Spatial model","Tesler's law","Sticky headers","Feedforward","Fling","Spinner delay","Common region","Recognition","Signifiers","Proximity","Postel's law","Aesthetic-usability"]) {
    assert.ok(lab.includes(principle), "Missing UX principle: " + principle);
  }
  assert.ok(gallery.includes('role="status" aria-live="polite"'));
  assert.ok(gallery.includes('role="switch"'));
  assert.ok(gallery.includes('aria-expanded'));
  assert.ok(css.includes(".axcg-grid"));
  assert.ok(css.includes("@media(max-width:720px){.axcg-grid"));
  assert.ok(css.includes("@media(prefers-reduced-motion:reduce){.axcg"));
});


test("ExperienceShowcase does not mount a second copy of the additional UX lab", async () => {
  const source = await read("../src/experience/ExperienceShowcase.tsx");
  assert.doesNotMatch(source, /AdditionalDesignLab/);
  assert.doesNotMatch(source, /id: "patterns"/);
});


test("all 25 design languages visibly style the live AXIMACH dashboard surfaces", async () => {
  const [presets, dashboardCss] = await Promise.all([
    read("../src/visualExperience.mjs"),
    read("../src/aximach-main-dashboard-design.css")
  ]);
  const ids = [
    "minimalist-premium","swiss-editorial","enterprise-saas","glassmorphism",
    "neumorphism","bento-grid","brutalist","neo-brutalism","cyberpunk",
    "futuristic-sci-fi","cinematic-dark","luxury-metallic","holographic",
    "organic-liquid","retro-futurism","y2k","terminal-developer","data-dense",
    "scientific-technical","spatial-3d","generative-art","editorial-storytelling",
    "high-contrast","industrial-engineering","mobile-first"
  ];
  for (const id of ids) {
    assert.ok(presets.includes('id:"' + id + '"'), "Missing design-style registry entry: " + id);
    if (id !== "industrial-engineering") {
      assert.ok(
        dashboardCss.includes(':root[data-visual-style="' + id + '"]'),
        "Missing live dashboard treatment for design style: " + id
      );
    }
  }
  for (const surface of [
    ".axdash-overview-pulse",".axdash-panel",".axdash-workspace-index-grid button",
    ".axdash-production-metrics .axdash-metric",".oa-stage",".oa-selected-window"
  ]) {
    assert.ok(dashboardCss.includes(surface), "Dashboard style target is missing: " + surface);
  }
  assert.match(dashboardCss, /data-visual-style="glassmorphism"[\s\S]*backdrop-filter:blur/);
  assert.match(dashboardCss, /data-visual-style="brutalist"[\s\S]*border:2px solid/);
  assert.match(dashboardCss, /data-visual-style="terminal-developer"[\s\S]*ui-monospace/);
  assert.match(dashboardCss, /data-visual-style="high-contrast"[\s\S]*outline:3px solid/);
  assert.match(dashboardCss, /data-visual-style="mobile-first"[\s\S]*min-height:44px/);
});


test("ProcessScene3D retains a static first frame and redraws on resize and manual drag", async () => {
  const scene = await read("../src/ProcessScene3D.tsx");
  assert.match(scene, /scheduleRender=\(force=false\)/);
  assert.match(scene, /scheduleRender\(true\);/);
  assert.match(scene, /requestSceneRender\.current=\(\)=>scheduleRender\(true\)/);
  assert.match(scene, /requestSceneRender\.current\?\.\(\)/);
  assert.match(scene, /new ResizeObserver\(\(\)=>scheduleRender\(true\)\)/);
  assert.match(scene, /resizeObserver\?\.disconnect\(\)/);
});

test("Manufacturing 3D camera motion pauses offscreen, while hidden and on low-power devices", async () => {
  const scene = await read("../src/ProcessUniverse3D.tsx");
  assert.match(scene, /useAximachExperience/);
  assert.match(scene, /capabilities\.lowPower \|\| !capabilities\.visible/);
  assert.match(scene, /new IntersectionObserver/);
  assert.match(scene, /rootMargin: "80px"/);
  assert.match(scene, /document\.addEventListener\("visibilitychange", handleVisibility\)/);
  assert.match(scene, /document\.removeEventListener\("visibilitychange", handleVisibility\)/);
  assert.match(scene, /autoRotate=\{autoRotateEnabled && !disableContinuousMotion\}/);
  assert.match(scene, /motionEnabled=\{flowMotionEnabled && !disableContinuousMotion\}/);
  assert.match(scene, /disabled=\{disableContinuousMotion\}/);
});

test("Experience Lab animation previews use low-power and system reduced-motion capability gates", async () => {
  const showcase = await read("../src/experience/ExperienceShowcase.tsx");
  assert.match(showcase, /useAximachExperience/);
  assert.match(showcase, /capabilities\.reducedMotion \|\| capabilities\.lowPower/);
  assert.match(showcase, /<ParticlePreview intensity=\{intensity\} staticMode=\{staticPreview\} \/>/);
  assert.match(showcase, /staticMotion = staticMode \|\| \(motionQuery\?\.matches/);
  assert.match(showcase, /staticPreview \? \{ duration: 0 \}/);
});

test("Section 25 background, text and navigation preview choices have matching CSS treatments", async () => {
  const [lab, css] = await Promise.all([
    read("../src/experience/AdditionalDesignLab.tsx"),
    read("../src/experience/showcase.css")
  ]);
  const backgrounds = [
    "op-art","silk","paper","smoke","sunlight","halftone","grain","mat",
    "gradient","neon","ink","night","plaster","window","renaissance"
  ];
  for (const id of backgrounds) {
    assert.ok(lab.includes('["' + id + '",'), "Missing background choice: " + id);
    assert.ok(css.includes(".axbg-" + id + "::before"), "Missing rendered background treatment: " + id);
  }
  for (let index = 0; index < 18; index += 1) {
    assert.ok(css.includes(".axtext-" + index), "Missing rendered text treatment index: " + index);
  }
  for (let index = 0; index < 10; index += 1) {
    assert.ok(css.includes(".axnav-" + index), "Missing rendered navigation treatment index: " + index);
  }
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)/);
});

test("Operations Atlas uses operation-specific icons and keeps the mobile inspector in page flow", async () => {
  const atlas = await read("../src/OperationsAtlas.tsx");
  const css = await read("../src/operations-atlas.css");
  for (const family of ["inspection","transport","finishing","thermal","fabrication","assembly","machining","material"]) {
    assert.ok(atlas.includes('return "' + family + '"'), "Missing operation family " + family);
  }
  assert.ok(atlas.includes("case \"finishing\": return Paintbrush"));
  assert.ok(atlas.includes("data-process-family={operationFamily(operation)}"));
  assert.ok(css.includes(".oa-stage.is-selected .oa-stage-resource"));
  assert.ok(css.includes("color:var(--oa-text)!important"));
  assert.ok(css.includes(".oa-focus-mobile{display:none}"));
  assert.ok(css.includes(".oa-focus-mobile{\n    display:flex;position:relative;inset:auto;z-index:auto;"));
  assert.ok(css.includes("max-height:min(44vh,420px);overflow-x:hidden;overflow-y:auto;"));
});


test("Motion and VFX settings provide a real reset to saved application defaults", async () => {
  const [controls, preferences, runtime, css] = await Promise.all([
    read("../src/experience/ExperienceControls.tsx"),
    read("../src/experience/experiencePreferences.ts"),
    read("../src/experience/ExperienceRuntime.tsx"),
    read("../src/experience/experience.css")
  ]);
  assert.match(controls, /DEFAULT_EXPERIENCE_PREFERENCES/);
  assert.match(controls, /const isDefault = preferences\.motion === DEFAULT_EXPERIENCE_PREFERENCES\.motion/);
  assert.match(controls, /type="button" className="button-quiet" disabled=\{isDefault\} onClick=\{\(\) => update\(DEFAULT_EXPERIENCE_PREFERENCES\)\}/);
  assert.match(controls, /Reset motion &amp; effects/);
  assert.match(preferences, /saveExperiencePreferences/);
  assert.match(runtime, /EXPERIENCE_CHANGE_EVENT/);
  assert.match(css, /\.ax-experience-reset/);
});


test("Process Scene 3D marks WebGL initialization and context-loss fallbacks and cleans partial resources", async () => {
  const [scene, css] = await Promise.all([
    read("../src/ProcessScene3D.tsx"),
    read("../src/aximach-theme-studio.css")
  ]);
  assert.match(scene, /if\(!gl\)\{\s*markFallback\(\);\s*return\(\)=>clearFallback\(\);/);
  assert.match(scene, /webglcontextlost/);
  assert.match(scene, /webglcontextrestored/);
  assert.match(scene, /setRendererRevision\(value=>value\+1\)/);
  assert.match(scene, /gl\.deleteProgram\(program\)/);
  assert.match(scene, /gl\.deleteShader\(vertexShader\)/);
  assert.match(scene, /gl\.deleteShader\(fragmentShader\)/);
  assert.match(scene, /el\.removeEventListener\("webglcontextlost"/);
  assert.match(css, /canvas\[data-ax-renderer-fallback="true"\]/);
});


test("Advanced UX and 20-component galleries expose full local-state reset controls", async () => {
  const [advanced, gallery, css, preferences] = await Promise.all([
    read("../src/experience/AdditionalDesignLab.tsx"),
    read("../src/experience/ComponentGallery.tsx"),
    read("../src/experience/showcase.css"),
    read("../src/experience/experiencePreferences.ts")
  ]);
  assert.ok(advanced.includes("const resetPreviews = () =>"));
  for (const reset of [
    'setBackground("op-art")','setTextEffect("Gradient flow")','setNavigation(3)',
    "setDrawerOpen(false)",'setQuery("")','setSelected("VMC machining")',
    'setActivePrinciple("Poka-yoke")','setNotice("")','setSegment("Overview")',
    "setSlide(0)",'setExpanded("principles")',"setDensity(50)","setToast(false)"
  ]) assert.ok(advanced.includes(reset), "Missing advanced preview reset: " + reset);
  assert.ok(advanced.includes('className="axlab-reset-preview" onClick={resetPreviews}'));
  assert.ok(gallery.includes("const resetPreviews = () =>"));
  for (const reset of [
    "setSheetOpen(false)","setDrawerOpen(false)","setModalOpen(false)",'setToast("")',
    "setMegaOpen(false)","setPopoverOpen(false)","setTooltipOpen(false)",
    "setHamburgerOpen(false)","setStep(1)",'setSegment("Overview")',"setEnabled(true)",
    "setSlide(0)","setRange(65)",'setChips(["CNC", "Inspection"])',
    'setCrumb("Process Map")',"setSkeleton(false)","setPage(1)",
    'setStatus("Ready")',"setCreated(false)"
  ]) assert.ok(gallery.includes(reset), "Missing component preview reset: " + reset);
  assert.ok(gallery.includes('className="axlab-reset-preview" onClick={resetPreviews}'));
  assert.ok(css.includes(".axlab-reset-preview:focus-visible"));
  assert.ok(advanced.includes("sample content only"));
  assert.ok(gallery.includes("No production record is changed"));
  assert.ok(preferences.includes("manufacturing records are never touched"));
});


test("ten navigation previews use owner terminology, Escape dismissal and focus restoration", async () => {
  const [lab, css] = await Promise.all([
    read("../src/experience/AdditionalDesignLab.tsx"),
    read("../src/experience/showcase.css")
  ]);
  for (const pattern of [
    "Morphing navigation","Top morphing navigation","Layered drawer","Right side drawer",
    "Bottom morphing navigation","Serif side drawer","Diagonal full screen",
    "Minimal top morph","Page drop navigation","Push-down drawer"
  ]) assert.ok(lab.includes(pattern), "Missing owner navigation pattern: " + pattern);
  assert.ok(lab.includes("useRef<HTMLButtonElement>(null)"));
  assert.ok(lab.includes("navigationWasOpen.current && !drawerOpen"));
  assert.ok(lab.includes("navigationTriggerRef.current?.focus()"));
  assert.ok(lab.includes('event.key==="Escape"'));
  assert.ok(lab.includes('aria-controls="axlab-navigation-preview-drawer"'));
  assert.ok(lab.includes('role="group" aria-label={navOptions[navigation]+" preview navigation"}'));
  assert.ok(css.includes(".axlab-nav-drawer button{display:flex;justify-content:space-between;align-items:center;min-height:44px;"));
  assert.ok(css.includes("@media(prefers-reduced-motion:reduce)"));
});


test("Experience Lab metadata, production navigation decisions and source boundaries are documented", async () => {
  const [registry, decisions, references, app, lab] = await Promise.all([
    read("../docs/EXPERIENCE_LAB_DEMO_REGISTRY.md"),
    read("../docs/EXPERIENCE_LAB_NAVIGATION_DECISIONS.md"),
    read("../docs/EXPERIENCE_LAB_REFERENCE_AUDIT.md"),
    read("../src/App.tsx"),
    read("../src/experience/AdditionalDesignLab.tsx")
  ]);
  for (const term of ["implementation","Source and licence status","Capability status","Controls","Reset / lifecycle","Fallback"]) {
    assert.ok(registry.includes(term), "Demo metadata missing " + term);
  }
  for (const term of ["Morphing navigation","Top morphing navigation","Layered drawer","Right side drawer","Bottom morphing navigation","Serif side drawer","Diagonal full screen","Minimal top morph","Page drop navigation","Push-down drawer"]) {
    assert.ok(decisions.includes(term), "Navigation decision missing " + term);
  }
  assert.match(decisions, /REFERENCE-ONLY/);
  assert.match(decisions, /DEFER/);
  assert.match(decisions, /REJECT/);
  assert.match(decisions, /IMPLEMENT/);
  assert.match(decisions, /No production route, module ID, permission, context or navigation hierarchy was changed/);
  assert.match(references, /Grail[\s\S]*UNRESOLVED/);
  assert.match(references, /OWNER IDENTITY UNCONFIRMED/);
  assert.match(app, /setCommandOpen\(false\)/);
  assert.match(lab, /Drawer is a functional preview; production navigation remains unchanged/);
});
