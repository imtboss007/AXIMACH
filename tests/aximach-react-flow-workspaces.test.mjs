  assert.ok(directory.includes('id:"Multi-stop"')&&directory.includes("waypointsText")&&directory.includes("waypoints:"),
    "Transport Directory must create, edit and retain a Multi-stop route's intermediate stop list.");
  assert.ok(directory.includes("options={tripDirectionOptions}")&&directory.includes('{id:"One-way"')&&directory.includes('{id:"Two-way"')&&directory.includes('{id:"Multi-stop"'),
    "The trip pattern picker and filter must offer all three route modes.");
  assert.ok(processMap.includes("newTransportDirection")&&processMap.includes("useState<TransportTripDirection>")&&processMap.includes("directoryRouteWaypoints"),
    "The inline Process Plan route creator must carry the saved multi-stop route into its component transport leg.");
});

test("Mobile navigation is an exclusive off-canvas drawer above page pickers",()=>{
  const app=source("src/App.tsx");
  const visual=source("src/aximach-ui.css");
  const picker=source("src/SearchablePicker.tsx");
  const multi=source("src/SearchableMultiSelect.tsx");
  const vehicle=source("src/VehicleTypePicker.tsx");
  const hook=source("src/useExclusiveFloatingMenu.ts");
  assert.ok(app.includes("closeAllFloatingMenus()")&&app.includes("mobileNavOpen"),
    "Opening the navigation drawer must close every picker left open in the page.");
  for(const component of [picker,multi,vehicle])assert.ok(component.includes("useExclusiveFloatingMenu"),
    "Only one page-level search/dropdown popup may be open at a time.");
  assert.ok(hook.includes("aximach-floating-menu-open")&&hook.includes("aximach-floating-menu-close-all"));
  const visualFixes=source("src/aximach-visual-fixes.css");
  const androidProbe=source("scripts/aximach-android-webview-probe.mjs");
  assert.ok(visual.includes("width:82vw!important;max-width:520px!important;min-width:0!important;right:auto!important;")&&visual.includes("width:100vw!important;height:auto!important;")&&visual.includes("background:rgba(1,8,16,.84)!important;"),
    "The base mobile navigation must retain its blocking backdrop and header-safe positioning.");
  assert.ok(visualFixes.includes("/* Mobile navigation: real off-canvas drawer with a dismissible outside area.")&&
    visualFixes.includes("width:min(336px,88vw)!important;min-width:0!important;max-width:88vw!important;")&&
    visualFixes.includes(".app-shell:has(.route-flow-workspace) .command-rail.mobile-nav-open,")&&
    visualFixes.includes(".app-shell:has(.linked-process-page) .mobile-nav-backdrop{")&&
    visualFixes.includes("left:min(336px,88vw)!important;")&&
    visualFixes.includes("width:calc(100vw - min(336px,88vw))!important;")&&
    visualFixes.includes("pointer-events:auto!important;")&&visualFixes.includes("z-index:2147483504!important;"),
    "The drawer must remain interactive while the dismiss backdrop covers only the area outside its bounds.");
  const browserSmoke=source("tests/aximach-browser-smoke.mjs");
  assert.ok(browserSmoke.includes("phoneDrawerState.nav.width>=phoneDrawerState.viewportWidth*.9")&&
    browserSmoke.includes("phoneDrawerState.navZ<=phoneDrawerState.backdropZ")&&
    browserSmoke.includes("targetIsBackdrop")&&browserSmoke.includes("page.mouse.click(outsidePoint.x,outsidePoint.y)"),
    "Browser acceptance must verify narrow drawer geometry, clickable menu stacking and a genuine outside-backdrop hit target.");
  assert.ok(androidProbe.includes('replace("process-map-graph.png", "mobile-drawer.png")')&&
    androidProbe.includes('await captureScreenshot(drawerScreenshotPath,"Android mobile navigation drawer")')&&
    androidProbe.includes("async function captureScreenshot(path,label)")&&
    androidProbe.includes('send("Page.captureScreenshot"')&&
    androidProbe.includes('execFileSync("adb",["-s",serial,"exec-out","screencap","-p"]')&&
    androidProbe.includes('source:"adb-fallback"')&&
    androidProbe.includes("mobileDrawer:drawerAcceptance")&&
    androidProbe.includes("metrics.drawer.width>=metrics.viewport.width*.9")&&
    androidProbe.includes("metrics.backdrop.left>1")&&
    androidProbe.includes('metrics.drawerPointerEvents!=="auto"')&&
    androidProbe.includes("lastModuleVisibleAtScrollEnd")&&
    androidProbe.includes("outsideDismissTarget")&&
    androidProbe.includes("closeByBackdropTap"),
    "Android acceptance must use the shared DevTools/ADB screenshot helper and still verify drawer capture, layering, scrolling and outside-tap dismissal.");
});

test("Process Map initial phone camera includes a reachable saved transport node",()=>{
  const map=source("src/LinkedProcessWorkspace.tsx");
  const android=source("scripts/aximach-android-webview-probe.mjs");