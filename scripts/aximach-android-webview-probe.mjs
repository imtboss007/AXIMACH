import fs from "node:fs";
import { chromium } from "playwright";

const outputPath = process.argv[2] || "artifacts/package-verification/android-webview-probe.json";
const endpoint = "http://127.0.0.1:9222/json/list";
const graphScreenshotPath = process.argv[3] || "artifacts/package-verification/aximach-android-process-map-graph.png";
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function getTarget() {
  const deadline = Date.now() + 45000;
  let lastError = "No WebView DevTools page target was advertised.";
  while (Date.now() < deadline) {
    try {
      const response = await fetch(endpoint);
      if (!response.ok) throw new Error("DevTools endpoint returned HTTP " + response.status);
      const targets = await response.json();
      const target = targets.find(item =>
        item && item.type === "page" && item.webSocketDebuggerUrl &&
        (String(item.url || "").startsWith("https://localhost") || String(item.url || "").startsWith("http://localhost"))
      );
      if (target) return target;
      lastError = "DevTools is reachable, but no AXIMACH localhost page target exists. Targets: " +
        JSON.stringify(targets.map(item => ({type:item.type,title:item.title,url:item.url})));
    } catch (error) {
      lastError = String(error && error.message || error);
    }
    await pause(1000);
  }
  throw new Error(lastError);
}

const events = [];
const target = await getTarget();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  const timeout = setTimeout(() => reject(new Error("Timed out connecting to Android WebView DevTools.")), 12000);
  socket.addEventListener("open", () => { clearTimeout(timeout); resolve(); }, {once:true});
  socket.addEventListener("error", () => { clearTimeout(timeout); reject(new Error("Could not connect to Android WebView DevTools websocket.")); }, {once:true});
});

let nextId = 0;
const pending = new Map();
socket.addEventListener("message", event => {
  let packet;
  try { packet = JSON.parse(event.data); } catch { return; }
  if (packet.id && pending.has(packet.id)) {
    const item = pending.get(packet.id);
    pending.delete(packet.id);
    if (packet.error) item.reject(new Error(packet.error.message || JSON.stringify(packet.error)));
    else item.resolve(packet.result || {});
    return;
  }
  if (packet.method === "Runtime.exceptionThrown") {
    const details = packet.params && packet.params.exceptionDetails || {};
    events.push({kind:"exception",text:details.text || "",url:details.url || "",line:details.lineNumber});
  } else if (packet.method === "Log.entryAdded") {
    const entry = packet.params && packet.params.entry || {};
    if (entry.level === "error" || entry.level === "warning") {
      events.push({kind:entry.level,text:entry.text || "",url:entry.url || ""});
    }
  } else if (packet.method === "Runtime.consoleAPICalled") {
    const params = packet.params || {};
    if (params.type === "error") {
      events.push({kind:"console-error",text:(params.args || []).map(arg=>arg.value || arg.description || "").join(" ")});
    }
  }
});

function send(method, params = {}) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => { pending.delete(id); reject(new Error("DevTools command timed out: " + method)); }, 12000);
    pending.set(id, {
      resolve:value=>{clearTimeout(timeout);resolve(value);},
      reject:error=>{clearTimeout(timeout);reject(error);}
    });
    socket.send(JSON.stringify({id,method,params}));
  });
}

let snapshot = null;
let probeError = null;
try {
  await send("Runtime.enable");
  await send("Log.enable");
  await send("Page.enable");
  const expression = '(() => {' +
    'const rect = e => { if (!e) return null; const r=e.getBoundingClientRect(); const s=getComputedStyle(e); return {x:Math.round(r.x),y:Math.round(r.y),width:Math.round(r.width),height:Math.round(r.height),display:s.display,visibility:s.visibility,opacity:s.opacity}; };' +
    'const root=document.getElementById("root"); const shell=root&&root.querySelector(".app-shell");' +
    'const header=root&&root.querySelector(".command-deck"); const main=root&&root.querySelector("main.page-content");' +
    'const loading=root&&root.querySelector(".workspace-loading-state"); const boot=document.getElementById("aximach-boot-screen");' +
    'return {href:location.href,title:document.title,readyState:document.readyState,bodyText:(document.body&&document.body.innerText||"").replace(/\\s+/g," ").slice(0,1800),' +
    'rootPresent:!!root,rootChildren:root?root.childElementCount:0,rootHtmlLength:root?root.innerHTML.length:0,' +
    'appShellPresent:!!shell,appShell:rect(shell),headerPresent:!!header,header:rect(header),headerText:header?(header.innerText||"").slice(0,500):"",'+
    'mainPresent:!!main,main:rect(main),mainText:main?(main.innerText||"").replace(/\\s+/g," ").slice(0,1200):"",'+
    'loadingVisible:!!(loading&&rect(loading).width>0&&rect(loading).height>0),loadingText:loading?loading.innerText:"",'+
    'boot:rect(boot),bootText:boot?boot.innerText:"",'+
    'resources:performance.getEntriesByType("resource").filter(x=>/\\.(js|css)(\\?|$)/i.test(x.name)).map(x=>({name:x.name.split("/").pop(),duration:Math.round(x.duration),size:x.transferSize||0})).slice(-25),' +
    'userAgent:navigator.userAgent,viewport:{width:innerWidth,height:innerHeight}};' +
    '})()';
  const evaluated = await send("Runtime.evaluate", {expression,returnByValue:true,awaitPromise:true});
  if (evaluated.exceptionDetails) throw new Error(evaluated.exceptionDetails.text || "WebView DOM evaluation threw an exception.");
  snapshot = evaluated.result && evaluated.result.value !== undefined ? evaluated.result.value : null;
  if (!snapshot) throw new Error("WebView DOM evaluation returned no serializable result.");
  await pause(700);
} catch (error) {
  probeError = String(error && error.message || error);
} finally {
  try { socket.close(); } catch {}
}

let graphAcceptance = null;
let graphAcceptanceError = null;
try {
  const browser = await chromium.connectOverCDP("http://127.0.0.1:9222");
  const context = browser.contexts()[0];
  const page = context && context.pages().find(candidate => /https?:\\/\\/localhost/.test(candidate.url()));
  if (!page) throw new Error("Playwright could not attach to the AXIMACH Android WebView page.");
  page.setDefaultTimeout(15000);

  const nav = page.locator('nav[aria-label="AXIMACH navigation"]');
  await page.getByRole("button", {name:"Open navigation menu"}).click();
  await page.locator("nav.command-rail.mobile-nav-open").waitFor({state:"visible"});
  await nav.locator('button[title="Data Exchange Centre"]').click();
  await page.getByRole("button", {name:"Load ASTER example into data", exact:true}).click();
  await page.waitForFunction(() => {
    const data = JSON.parse(localStorage.getItem("aximach.manufacturingData.v1") || "{}");
    const rows = Object.values(data).filter(Array.isArray).flat().filter(row => row &&
      typeof row.id === "string" && row.id.startsWith("ASTER-EXAMPLE-") && !row.deletedAt);
    return rows.length >= 298;
  }, null, {timeout:45000});

  await page.getByRole("button", {name:"Open navigation menu"}).click();
  await page.locator("nav.command-rail.mobile-nav-open").waitFor({state:"visible"});
  await nav.locator('button[title="Route Flow & Relationships"]').click();
  await page.locator(".route-flow-workspace").waitFor({state:"visible",timeout:20000});
  const routeSelects = page.locator(".route-flow-scope-bar select");
  await routeSelects.nth(0).selectOption({label:"ASTER Precision Works"});
  await page.waitForFunction(() => (document.querySelectorAll(".route-flow-scope-bar select")[1]?.options.length || 0) > 1, null, {timeout:15000});
  await routeSelects.nth(1).selectOption({label:"ASTER-DEMO-PO-001"});
  await page.waitForFunction(() => (document.querySelectorAll(".route-flow-scope-bar select")[2]?.options.length || 0) > 1, null, {timeout:15000});
  await routeSelects.nth(2).selectOption({index:1});
  await page.locator('[data-testid="route-flow-react-canvas"]').waitFor({state:"visible",timeout:15000});
  await page.waitForFunction(() => document.querySelectorAll(".route-flow-graph-canvas .react-flow__edge").length >= 11, null, {timeout:15000});
  const routeMetrics = await page.locator(".route-flow-graph-canvas").evaluate(canvas => {
    const rect=element=>{const r=element.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
    const bounds=rect(canvas);
    const edges=[...canvas.querySelectorAll(".react-flow__edge")];
    const arrows=[...canvas.querySelectorAll('[data-testid="manufacturing-explicit-arrowhead"]')];
    const markers=[...canvas.querySelectorAll('[data-testid="manufacturing-edge-marker-symbol"]')];
    const visible=items=>items.filter(item=>{const r=rect(item);return r.width>0&&r.height>0&&r.right>bounds.left&&r.left<bounds.right&&r.bottom>bounds.top&&r.top<bounds.bottom;});
    return {edgeCount:edges.length,arrowheadCount:arrows.length,visibleArrowheads:visible(arrows).length,
      markerCount:markers.length,visibleMarkers:visible(markers).length,
      distinctSymbols:new Set(markers.map(item=>(item.textContent||"").trim()).filter(Boolean)).size};
  });
  if (routeMetrics.edgeCount < 11 || routeMetrics.arrowheadCount < routeMetrics.edgeCount ||
      routeMetrics.markerCount < routeMetrics.edgeCount || routeMetrics.visibleArrowheads < 1 ||
      routeMetrics.visibleMarkers < 1 || routeMetrics.distinctSymbols < 6) {
    throw new Error("Android Route Flow graph did not render the full set of directional and semantic markers: " + JSON.stringify(routeMetrics));
  }

  await page.getByRole("button", {name:"Open navigation menu"}).click();
  await page.locator("nav.command-rail.mobile-nav-open").waitFor({state:"visible"});
  await nav.locator('button[title="Data Exchange Centre"]').click();
  await page.getByRole("button", {name:"Process Map / 3D sub-workspace", exact:true}).click();
  await page.locator(".linked-process-page > .workspace-title-row h1").waitFor({timeout:20000});
  const company = page.getByRole("combobox", {name:"Company"});
  await company.fill("ASTER Precision Works");
  await page.getByRole("option", {name:/ASTER Precision Works Selected/}).click();
  const po = page.getByRole("combobox", {name:"Purchase order"});
  await po.fill("ASTER-DEMO-PO-001");
  await page.getByRole("option", {name:/ASTER-DEMO-PO-001/}).click();
  const line = page.getByRole("combobox", {name:"PO component line"});
  await line.fill("AST-1001");
  await page.getByRole("option", {name:/AST-1001/}).click();
  const routePanel = page.locator("details.linked-route-canvas").first();
  await routePanel.waitFor({state:"attached",timeout:15000});
  await routePanel.scrollIntoViewIfNeeded();
  if (!(await routePanel.evaluate(element=>element.open))) await routePanel.locator(":scope > summary").click();
  const graphMode = page.getByRole("button", {name:"Interactive Graph"});
  await graphMode.scrollIntoViewIfNeeded();
  if (await graphMode.getAttribute("aria-pressed") !== "true") await graphMode.click();
  const processCanvas = page.locator(".process-map-graph-canvas");
  await processCanvas.waitFor({state:"visible",timeout:15000});
  await processCanvas.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelectorAll(".process-map-graph-canvas .react-flow__edge").length >= 2, null, {timeout:15000});
  const processMetrics = await processCanvas.evaluate(canvas => {
    const rect=element=>{const r=element.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
    const bounds=rect(canvas);
    const edges=[...canvas.querySelectorAll(".react-flow__edge")];
    const arrows=[...canvas.querySelectorAll('[data-testid="manufacturing-explicit-arrowhead"]')];
    const markers=[...canvas.querySelectorAll('[data-testid="manufacturing-edge-marker-symbol"]')];
    const visible=items=>items.filter(item=>{const r=rect(item);return r.width>0&&r.height>0&&r.right>bounds.left&&r.left<bounds.right&&r.bottom>bounds.top&&r.top<bounds.bottom;});
    return {edgeCount:edges.length,arrowheadCount:arrows.length,visibleArrowheads:visible(arrows).length,
      markerCount:markers.length,visibleMarkers:visible(markers).length,
      distinctSymbols:new Set(markers.map(item=>(item.textContent||"").trim()).filter(Boolean)).size};
  });
  if (processMetrics.edgeCount < 2 || processMetrics.arrowheadCount < processMetrics.edgeCount ||
      processMetrics.markerCount < processMetrics.edgeCount || processMetrics.visibleArrowheads < 2 ||
      processMetrics.visibleMarkers < 2 || processMetrics.distinctSymbols < 2) {
    throw new Error("Android Process Map graph did not render visible directional and semantic markers: " + JSON.stringify(processMetrics));
  }
  await page.screenshot({path:graphScreenshotPath,fullPage:false});
  graphAcceptance = {routeFlow:routeMetrics,processMap:processMetrics,screenshot:graphScreenshotPath,
    deviceViewport:await page.evaluate(()=>({width:innerWidth,height:innerHeight,userAgent:navigator.userAgent}))};
  console.log("PASS Android WebView Route Flow and Process Map directional-arrow + semantic-marker acceptance:",JSON.stringify(graphAcceptance));
  await browser.close();
} catch (error) {
  graphAcceptanceError = String(error && error.stack || error);
  console.error("ANDROID GRAPH VISUAL ACCEPTANCE FAILED:", graphAcceptanceError);
}

const report = {
  target:{title:target.title,url:target.url},
  snapshot,
  graphAcceptance,
  graphAcceptanceError,
  runtimeEvents:events,
  probeError,
  checkedAt:new Date().toISOString()
};
fs.mkdirSync(outputPath.substring(0,Math.max(0,outputPath.lastIndexOf("/"))) || ".",{recursive:true});
fs.writeFileSync(outputPath,JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify(report,null,2));

const failures = [];
if (probeError) failures.push(probeError);
if (graphAcceptanceError) failures.push(graphAcceptanceError);
if (!graphAcceptance) failures.push("Android Route Flow and Process Map visual graph acceptance was not completed.");
if (!snapshot) failures.push("No DOM snapshot was collected.");
else {
  if (!snapshot.appShellPresent) failures.push("React .app-shell did not mount.");
  if (!snapshot.headerPresent || !snapshot.header || snapshot.header.width < 100 || snapshot.header.height < 20) {
    failures.push("AXIMACH command header is missing or not visibly laid out.");
  }
  if (!snapshot.mainPresent || !snapshot.main || snapshot.main.width < 100 || snapshot.main.height < 100) {
    failures.push("AXIMACH workspace viewport is missing or has zero size.");
  }
  if (snapshot.loadingVisible) failures.push("AXIMACH remained on its workspace loading fallback.");
  if ((snapshot.mainText || "").trim().length < 20) failures.push("AXIMACH workspace rendered no readable module content.");
}
if (failures.length) {
  console.error("ANDROID WEBVIEW ACCEPTANCE FAILED: " + failures.join(" | "));
  process.exitCode = 1;
} else {
  console.log("PASS: Android WebView DOM contains the visible AXIMACH shell, command header and rendered workspace content.");
}