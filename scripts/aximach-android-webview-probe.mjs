import fs from "node:fs";
import { execFileSync } from "node:child_process";

const outputPath = process.argv[2] || "artifacts/package-verification/android-webview-probe.json";
const endpoint = "http://127.0.0.1:9222/json/list";
const graphScreenshotPath = process.argv[3] || "artifacts/package-verification/aximach-android-process-map-graph.png";
const routeScreenshotPath = graphScreenshotPath.replace("process-map", "route-flow");
const drawerScreenshotPath = graphScreenshotPath.replace("process-map-graph.png", "mobile-drawer.png");
const vehiclePickerScreenshotPath = graphScreenshotPath.replace("process-map-graph.png", "vehicle-picker.png");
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

function send(method, params = {}, timeoutMs = 12000) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => { pending.delete(id); reject(new Error("DevTools command timed out after " + timeoutMs + "ms: " + method)); }, timeoutMs);
    pending.set(id, {
      resolve:value=>{clearTimeout(timeout);resolve(value);},
      reject:error=>{clearTimeout(timeout);reject(error);}
    });
    socket.send(JSON.stringify({id,method,params}));
  });
}

const screenshotCaptures = [];
async function captureScreenshot(path,label) {
  let cdpError = "";
  let imageBytes = null;
  try {
    const captured = await send("Page.captureScreenshot",{
      format:"png",fromSurface:true,captureBeyondViewport:false,optimizeForSpeed:true
    },30000);
    if(!captured.data) throw new Error("DevTools returned no PNG bytes.");
    imageBytes=Buffer.from(captured.data,"base64");
    screenshotCaptures.push({path,label,source:"devtools",bytes:imageBytes.length});
  } catch(error) {
    cdpError=String(error&&error.message||error);
    // Android's native compositor can capture the current WebView viewport even
    // when the DevTools screenshot command stalls. Graph DOM assertions still
    // run through CDP; this fallback only obtains the visible PNG artifact.
    const serial=process.env.ANDROID_SERIAL||"emulator-5554";
    try {
      imageBytes=execFileSync("adb",["-s",serial,"exec-out","screencap","-p"],{
        timeout:20000,maxBuffer:32*1024*1024
      });
    } catch(adbError) {
      throw new Error(label+" screenshot failed in DevTools ("+cdpError+") and ADB screencap ("+
        String(adbError&&adbError.message||adbError)+").");
    }
    if(!Buffer.isBuffer(imageBytes)||imageBytes.length<10000||
       imageBytes.subarray(0,8).toString("hex")!=="89504e470d0a1a0a") {
      throw new Error(label+" ADB fallback did not return a valid PNG screenshot.");
    }
    screenshotCaptures.push({path,label,source:"adb-fallback",bytes:imageBytes.length,devtoolsError:cdpError});
    console.warn("ANDROID SCREENSHOT FALLBACK:",JSON.stringify(screenshotCaptures[screenshotCaptures.length-1]));
  }
  if(!imageBytes||imageBytes.length<10000||imageBytes.subarray(0,8).toString("hex")!=="89504e470d0a1a0a") {
    throw new Error(label+" screenshot did not produce a valid PNG image.");
  }
  fs.mkdirSync(path.substring(0,Math.max(0,path.lastIndexOf("/")))||".",{recursive:true});
  fs.writeFileSync(path,imageBytes);
  return {path,source:screenshotCaptures[screenshotCaptures.length-1].source,bytes:imageBytes.length};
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
    'const styleOf=e=>{if(!e)return null;const s=getComputedStyle(e);return {color:s.color,textFill:s.webkitTextFillColor,fontFamily:s.fontFamily};};' +
    'const dashboardRoot=root&&root.querySelector("[data-testid=\\"dashboard-cockpit\\"]"); const dashboardTitle=dashboardRoot&&dashboardRoot.querySelector(".axdash-workspace-index-heading h2"); const dashboardAccent=dashboardRoot&&dashboardRoot.querySelector(".axdash-workspace-index-grid button strong"); const dashboardSubtitle=dashboardRoot&&dashboardRoot.querySelector(".oa-heading-copy p");' +
    'const dashboardRootStyle=dashboardRoot&&getComputedStyle(dashboardRoot); const rootSurface=dashboardRootStyle&&dashboardRootStyle.backgroundColor; const rootOpaque=rootSurface&&!/^rgba\\(\\s*\\d+\\s*,\\s*\\d+\\s*,\\s*\\d+\\s*,\\s*0(?:\\.0+)?\\s*\\)$/.test(rootSurface); const dashboardSurface=rootOpaque?dashboardRoot:shell;' +
    'const stylesheets=[...document.styleSheets].map(sheet=>{let ruleCount=-1;try{ruleCount=sheet.cssRules?sheet.cssRules.length:0;}catch(_){}return {href:sheet.href||"",rel:sheet.ownerNode&&sheet.ownerNode.rel||"",ruleCount};});' +
    'return {href:location.href,title:document.title,readyState:document.readyState,bodyText:(document.body&&document.body.innerText||\'\').replace(/\\s+/g," ").slice(0,1800),' +
    'rootPresent:!!root,rootChildren:root?root.childElementCount:0,rootHtmlLength:root?root.innerHTML.length:0,' +
    'appShellPresent:!!shell,appShell:rect(shell),headerPresent:!!header,header:rect(header),headerText:header?(header.innerText||\'\').slice(0,500):"",'+
    'mainPresent:!!main,main:rect(main),mainText:main?(main.innerText||\'\').replace(/\\s+/g," ").slice(0,1200):"",'+
    'loadingVisible:!!(loading&&rect(loading).width>0&&rect(loading).height>0),loadingText:loading?loading.innerText:"",'+
    'boot:rect(boot),bootText:boot?boot.innerText:"",'+
    'stylesheets, dashboardTitleStyles:{title:styleOf(dashboardTitle),accent:styleOf(dashboardAccent),subtitle:styleOf(dashboardSubtitle)},dashboardHeaderBackgroundColor:dashboardSurface?getComputedStyle(dashboardSurface).backgroundColor:null,dashboardVisualStyle:dashboardRoot&&dashboardRoot.getAttribute("data-visual-style"),styleSupport:{has:!!(window.CSS&&CSS.supports("selector(:has(*))")),colorMix:!!(window.CSS&&CSS.supports("color","color-mix(in srgb, red, blue)"))},' +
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
}

let graphAcceptance = null;
let drawerAcceptance = null;
let graphAcceptanceError = null;
try {
  async function evaluate(expression) {
    const response = await send("Runtime.evaluate", {expression,returnByValue:true,awaitPromise:true});
    if (response.exceptionDetails) {
      const details=response.exceptionDetails;
      const exception=details.exception||{};
      const detail=exception.description||exception.value||details.text||"Android WebView expression failed.";
      throw new Error(typeof detail==="string"?detail:JSON.stringify(detail));
    }
    return response.result && response.result.value !== undefined ? response.result.value : null;
  }
  async function waitFor(expression, label, timeout=20000) {
    const deadline=Date.now()+timeout;
    let last=null;
    while(Date.now()<deadline){
      last=await evaluate(expression);
      if(last) return last;
      await pause(300);
    }
    throw new Error("Timed out waiting for Android WebView: "+label+"; last="+JSON.stringify(last));
  }
  async function clickSelector(selector,label) {
    const result=await evaluate("(()=>{const e=document.querySelector("+JSON.stringify(selector)+");if(!e)return false;e.scrollIntoView({block:'center'});e.click();return true;})()");
    if(!result)throw new Error("Android WebView could not find "+label+" ("+selector+").");
  }
  async function clickButtonContaining(label) {
    const result=await evaluate("(()=>{const target="+JSON.stringify(label)+";const e=[...document.querySelectorAll('button')].find(b=>(b.textContent||'').replace(/\\s+/g,' ').trim().includes(target));if(!e)return false;e.scrollIntoView({block:'center'});e.click();return true;})()");
    if(!result)throw new Error("Android WebView could not find button containing: "+label);
  }
  async function openMobileNavigation() {
    await clickSelector('button[aria-label="Open navigation menu"]',"mobile navigation menu");
    await waitFor("!!document.querySelector('nav.command-rail.mobile-nav-open')","expanded mobile navigation");
    if(!drawerAcceptance){
      const metrics=await evaluate("(()=>{const drawer=document.querySelector('nav.command-rail.mobile-nav-open');const backdrop=document.querySelector('.mobile-nav-backdrop');const header=document.querySelector('.command-deck');const main=document.querySelector('main.page-content');if(!drawer||!backdrop||!header||!main)return null;const d=drawer.getBoundingClientRect(),b=backdrop.getBoundingClientRect(),h=header.getBoundingClientRect(),m=main.getBoundingClientRect();const x=Math.min(innerWidth-2,d.right+12),y=Math.min(innerHeight-2,Math.max(h.bottom+2,(h.bottom+innerHeight)/2)),outsideY=Math.min(innerHeight-2,d.top+2);const stack=document.elementsFromPoint(x,y),outsideHit=document.elementFromPoint(x,outsideY);const bg=getComputedStyle(drawer).backgroundColor;return {viewport:{width:innerWidth,height:innerHeight},drawer:{left:d.left,right:d.right,top:d.top,bottom:d.bottom,width:d.width,height:d.height,background:bg,overflowY:getComputedStyle(drawer).overflowY,scrollHeight:drawer.scrollHeight,clientHeight:drawer.clientHeight},backdrop:{left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:b.width,height:b.height,zIndex:getComputedStyle(backdrop).zIndex},header:{bottom:h.bottom},main:{left:m.left,right:m.right,top:m.top,bottom:m.bottom,zIndex:getComputedStyle(main).zIndex},drawerZ:getComputedStyle(drawer).zIndex,drawerPointerEvents:getComputedStyle(drawer).pointerEvents,menuButtonPointerEvents:getComputedStyle(drawer.querySelector('button')).pointerEvents,drawerOrBackdropOnTop:stack.length>0&&(drawer.contains(stack[0])||backdrop.contains(stack[0])),outsideDismissTarget:outsideHit===backdrop||backdrop.contains(outsideHit),backdropInHitStack:stack.indexOf(backdrop),mainInHitStack:stack.findIndex(element=>main.contains(element)),opaqueDrawer:bg!=='transparent'&&bg!=='rgba(0, 0, 0, 0)',scrollContainer:getComputedStyle(drawer).overflowY==='auto'||getComputedStyle(drawer).overflowY==='scroll'};})()");
      if(!metrics||metrics.drawer.left>1||metrics.drawer.width<200||metrics.drawer.width>=metrics.viewport.width*.9||metrics.drawer.right>=metrics.viewport.width||metrics.drawer.top<metrics.header.bottom-1||metrics.drawer.bottom<metrics.viewport.height-1||metrics.backdrop.left>1||metrics.backdrop.width<1||metrics.backdrop.right<metrics.viewport.width-1||Number(metrics.drawerZ)<=Number(metrics.backdrop.zIndex)||Number(metrics.backdrop.zIndex)<=Number(metrics.main.zIndex)||metrics.drawerPointerEvents!=="auto"||metrics.menuButtonPointerEvents!=="auto"||!metrics.drawerOrBackdropOnTop||!metrics.outsideDismissTarget||metrics.backdropInHitStack!==0||metrics.mainInHitStack<0||!metrics.opaqueDrawer||!metrics.scrollContainer){
        throw new Error("Android mobile drawer does not have a full-page outside backdrop under the drawer: "+JSON.stringify(metrics));
      }
      await captureScreenshot(drawerScreenshotPath,"Android mobile navigation drawer");
      const scrollAcceptance=await evaluate("(()=>{const drawer=document.querySelector('nav.command-rail.mobile-nav-open');const modules=drawer?[...drawer.querySelectorAll('button[data-module-id]')]:[];const last=modules[modules.length-1];if(!drawer||!last)return null;drawer.scrollTop=drawer.scrollHeight;const d=drawer.getBoundingClientRect(),r=last.getBoundingClientRect();const state={moduleCount:modules.length,scrollTop:drawer.scrollTop,maxScroll:drawer.scrollHeight-drawer.clientHeight,lastModule:(last.innerText||'').trim(),lastModuleVisibleAtScrollEnd:r.top>=d.top-1&&r.bottom<=d.bottom+1};drawer.scrollTop=0;return state;})()");
      if(!scrollAcceptance||scrollAcceptance.maxScroll<1||!scrollAcceptance.lastModuleVisibleAtScrollEnd)throw new Error("The final navigation module is not reachable by scrolling the full-height Android drawer: "+JSON.stringify(scrollAcceptance));
      const backdropDismissal=await evaluate("(()=>{const drawer=document.querySelector('nav.command-rail.mobile-nav-open');const backdrop=document.querySelector('.mobile-nav-backdrop');if(!drawer||!backdrop)return {ok:false,reason:'drawer or backdrop missing'};const r=drawer.getBoundingClientRect();const x=Math.min(innerWidth-2,r.right+12),y=Math.min(innerHeight-2,r.top+2);const target=document.elementFromPoint(x,y);if(target!==backdrop&&!backdrop.contains(target))return {ok:false,x,y,target:target?.className||target?.tagName};target.click();return {ok:true,x,y};})()");
      if(!backdropDismissal||!backdropDismissal.ok)throw new Error("An empty-area tap did not reach the mobile navigation backdrop: "+JSON.stringify(backdropDismissal));
      await waitFor("!document.querySelector('nav.command-rail.mobile-nav-open')","dismissed mobile navigation via backdrop empty area",8000);
      await clickSelector('button[aria-label="Open navigation menu"]',"re-open mobile navigation after backdrop dismissal");
      await waitFor("!!document.querySelector('nav.command-rail.mobile-nav-open')","reopened mobile navigation after backdrop dismissal",8000);
      await clickSelector('button[aria-label="Close navigation menu"]',"close mobile navigation using the persistent header");
      await waitFor("!document.querySelector('nav.command-rail.mobile-nav-open')","closed mobile navigation using header toggle",8000);
      await clickSelector('button[aria-label="Open navigation menu"]',"re-open mobile navigation after close acceptance");
      await waitFor("!!document.querySelector('nav.command-rail.mobile-nav-open')","reopened mobile navigation",8000);
      const reopened=await evaluate("(()=>{const drawer=document.querySelector('nav.command-rail.mobile-nav-open');if(!drawer)return null;const r=drawer.getBoundingClientRect();return {left:r.left,right:r.right,width:r.width,viewportWidth:innerWidth};})()");
      if(!reopened||reopened.left>1||reopened.width<200||reopened.width>=reopened.viewportWidth*.9||reopened.right>=reopened.viewportWidth)throw new Error("Mobile drawer did not reopen as a bounded off-canvas panel: "+JSON.stringify(reopened));
      drawerAcceptance={...metrics,scrollAcceptance,backdropDismissal,closeByBackdropTap:true,closeByHeaderToggle:true,reopened:true,reopenedGeometry:reopened,screenshot:drawerScreenshotPath};
    }
  }
  async function selectNativeOption(index,label) {
    const result=await evaluate("(()=>{const selects=[...document.querySelectorAll('.route-flow-scope-bar select')];const select=selects["+index+"];if(!select)return null;const option=[...select.options].find(o=>(o.textContent||'').trim()==="+JSON.stringify(label)+");if(!option)return {missing:true,options:[...select.options].map(o=>o.textContent)};const setter=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value')?.set;if(!setter)return {error:'native select value setter unavailable'};setter.call(select,option.value);select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}));return {value:option.value,label:option.textContent.trim()};})()");
    if(!result||result.missing||result.error)throw new Error("Could not select Route Flow scope "+label+": "+JSON.stringify(result));
  }
  async function selectCombobox(label,value) {
    const result=await evaluate("(()=>{const label=[...document.querySelectorAll('label')].find(e=>(e.textContent||'').trim()==="+JSON.stringify(label)+");if(!label)return {error:'label missing'};const input=document.getElementById(label.htmlFor);if(!(input instanceof HTMLInputElement))return {error:'input missing'};input.scrollIntoView({block:'center'});input.focus();const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;setter.call(input,"+JSON.stringify(value)+");input.dispatchEvent(new Event('input',{bubbles:true}));return {ok:true};})()");
    if(!result||!result.ok)throw new Error("Could not search Process Map "+label+" picker: "+JSON.stringify(result));
    await waitFor("!![...document.querySelectorAll('[role=option]')].find(e=>(e.textContent||'').includes("+JSON.stringify(value)+"))","option "+value,12000);
    const clicked=await evaluate("(()=>{const target="+JSON.stringify(value)+";const option=[...document.querySelectorAll('[role=option]')].find(e=>(e.textContent||'').includes(target));if(!option)return false;option.click();return true;})()");
    if(!clicked)throw new Error("Could not choose option "+value+" in Process Map "+label+" picker.");
  }
  async function selectNativeDropdown(selector, label) {
    const result=await evaluate("(()=>{const select=document.querySelector("+JSON.stringify(selector)+");if(!(select instanceof HTMLSelectElement))return {error:'native select missing'};const options=[...select.options];const option=options.find(item=>(item.textContent||'').trim()==="+JSON.stringify(label)+");if(!option)return {error:'option missing',options:options.map(item=>({value:item.value,label:(item.textContent||'').trim()}))};const setter=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value')?.set;if(!setter)return {error:'native select value setter unavailable'};select.scrollIntoView({block:'center'});select.click();setter.call(select,option.value);select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}));return {value:option.value,label:(option.textContent||'').trim(),optionCount:options.length,options:options.map(item=>(item.textContent||'').trim())};})()");
    if(!result||result.error)throw new Error("Could not open/select "+label+" in "+selector+": "+JSON.stringify(result));
    return result;
  }

  async function graphMetrics(selector) {
    const expression = `(() => {
      const canvas = document.querySelector(${JSON.stringify(selector)});
      if (!canvas) return null;
      const rect = element => {
        const r = element.getBoundingClientRect();
        return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};
      };
      const bounds = rect(canvas);
      const main = document.querySelector("main.page-content");
      const mainBounds = main ? rect(main) : {left:0,right:innerWidth,top:0,bottom:innerHeight,width:innerWidth,height:innerHeight};
      const viewportBounds = {left:0,right:innerWidth,top:Math.max(0,mainBounds.top),bottom:Math.min(innerHeight,mainBounds.bottom),width:innerWidth,height:innerHeight};
      const edges = [...canvas.querySelectorAll('.react-flow__edge')];
      const arrows = [...canvas.querySelectorAll('[data-testid=manufacturing-edge-arrowhead-shape]')];
      const markers = [...canvas.querySelectorAll('[data-testid=manufacturing-edge-marker]')];
      const visible = (items,clip=bounds) => items.filter(item => {
        const r = rect(item);
        return r.width > 0 && r.height > 0 &&
          r.right > clip.left && r.left < clip.right &&
          r.bottom > clip.top && r.top < clip.bottom;
      });
      const transportNodes = [...canvas.querySelectorAll('.process-map-transport-icon-node,.route-flow-transport-icon-node')];
      const transportButtons = transportNodes.map(node => node.querySelector('button')).filter(Boolean);
      const transportButtonSizes = transportButtons.map(item => {
        const r = rect(item);
        return {width:r.width,height:r.height,ratio:r.height > 0 ? r.width/r.height : 0};
      });
      const visibleTransportButtons = visible(transportButtons).length;
      const squareTransportButtons = transportButtonSizes.filter(size =>
        size.width >= 44 && size.height >= 44 && Math.abs(size.width-size.height) <= 2
      ).length;
      const processCards = [...canvas.querySelectorAll('.process-map-graph-card')];
      const visibleProcessCards = visible(processCards).length;
      const processCardSizes = visible(processCards).slice(0,6).map(item => {
        const r = rect(item);
        return {width:r.width,height:r.height};
      });
      const focusNodeIds = (canvas.getAttribute('data-focus-node-ids') || '').split(',').filter(Boolean);
      const focusSet=new Set(focusNodeIds);
      const edgeEndpoints=[...canvas.querySelectorAll('[data-testid=manufacturing-edge-arrowhead]')].map(edge=>({source:edge.getAttribute('data-source')||'',target:edge.getAttribute('data-target')||''}));
      const offFocusEdgeCount=edgeEndpoints.filter(edge=>!focusSet.has(edge.source)||!focusSet.has(edge.target)).length;
      const totalEdgeCount=Number(canvas.getAttribute('data-total-edge-count')||edges.length);
      const focusOnly=canvas.getAttribute('data-focus-only')==='true';
      const edgePathElements=[...canvas.querySelectorAll('.react-flow__edge-path')];
      const paintAlpha=value=>{
        const text=String(value||"").trim().toLowerCase();
        if(!text||text==="none"||text==="transparent")return 0;
        const match=text.match(/rgba?\(([^)]+)\)/);
        if(!match)return 1;
        const channels=match[1].split(",");
        return channels.length>=4?Math.max(0,Math.min(1,Number.parseFloat(channels[3])||0)):1;
      };
      const edgePathDiagnostics=edgePathElements.slice(0,18).map(path=>{
        const r=rect(path),style=getComputedStyle(path),edge=path.closest(".react-flow__edge");
        const edgeStyle=edge?getComputedStyle(edge):null,svg=path.ownerSVGElement;
        const svgStyle=svg?getComputedStyle(svg):null;
        let bbox=null,totalLength=0,midpoint=null;
        try{const b=path.getBBox();bbox={x:b.x,y:b.y,width:b.width,height:b.height};}catch{}
        try{
          totalLength=path.getTotalLength();
          const point=path.getPointAtLength(totalLength*.5),matrix=path.getScreenCTM();
          if(matrix&&svg){const p=svg.createSVGPoint();p.x=point.x;p.y=point.y;const q=p.matrixTransform(matrix);midpoint={x:q.x,y:q.y};}
        }catch{}
        const svgParent=svg?.parentElement||null;
        const svgParentStyle=svgParent?getComputedStyle(svgParent):null;
        const stack=midpoint?document.elementsFromPoint(midpoint.x,midpoint.y).slice(0,7).map(item=>({
          tag:item.tagName,className:typeof item.className==="string"?item.className:"",
          testId:item.getAttribute?.("data-testid")||""
        })): [];
        return {
          rect:r,bbox,totalLength,midpoint,d:path.getAttribute("d")||"",
          stroke:style.stroke,strokeWidth:style.strokeWidth,strokeOpacity:style.strokeOpacity,
          opacity:style.opacity,visibility:style.visibility,display:style.display,
          edgeOpacity:edgeStyle?.opacity||"1",edgeVisibility:edgeStyle?.visibility||"visible",
          svgRect:svg?rect(svg):null,svgOverflow:svgStyle?.overflow||"",
          svgClass:svg?.getAttribute("class")||"",svgInlineStyle:svg?.getAttribute("style")||"",
          svgParentTag:svgParent?.tagName||"",svgParentClass:svgParent?.getAttribute("class")||"",
          svgParentOverflow:svgParentStyle?.overflow||"",
          midpointStack:stack
        };
      });
      const visibleStrokedEdgePathCount=edgePathDiagnostics.filter(item=>{
        const r=item.rect,b=item.bbox;
        const alpha=paintAlpha(item.stroke)*Number.parseFloat(item.strokeOpacity||"1")*
          Number.parseFloat(item.opacity||"1")*Number.parseFloat(item.edgeOpacity||"1");
        return Boolean(b&&(b.width>0||b.height>0)&&item.totalLength>10)&&
          paintAlpha(item.stroke)>0&&Number.parseFloat(item.strokeWidth)>0&&alpha>.05&&
          item.visibility==="visible"&&item.display!=="none"&&item.edgeVisibility==="visible"&&
          item.svgOverflow==="visible"&&r.right>bounds.left&&r.left<bounds.right&&r.bottom>bounds.top&&r.top<bounds.bottom;
      }).length;
      const allGraphNodes = [...canvas.querySelectorAll('.react-flow__node')];
      const visibleGraphNodes = visible(allGraphNodes);
      const visibleGraphNodeDiagnostics = visibleGraphNodes.slice(0,20).map(node => ({
        id:node.getAttribute('data-id'),type:node.getAttribute('data-type'),
        rect:rect(node),transform:getComputedStyle(node).transform
      }));
      const focusNodeElements = allGraphNodes.filter(node => focusNodeIds.includes(node.getAttribute('data-id') || ''));
      const visibleFocusNodes = visible(focusNodeElements).length;
      const viewportVisibleFocusNodes = visible(focusNodeElements,viewportBounds).length;
      const viewportVisibleProcessCards = visible(processCards,viewportBounds).length;
      const ancestry = node => {
        const rows = [];
        let current = node;
        for (let depth=0; current && depth<9; depth++, current=current.parentElement) {
          const style = getComputedStyle(current);
          rows.push({
            tag:current.tagName,
            className:typeof current.className === 'string' ? current.className : '',
            rect:rect(current),
            transform:style.transform,
            transformOrigin:style.transformOrigin,
            position:style.position,
            top:style.top,
            left:style.left,
            zoom:style.zoom,
            offsetTop:current.offsetTop,
            offsetLeft:current.offsetLeft,
            inlineStyle:current.getAttribute('style') || ''
          });
        }
        return rows;
      };
      const focusNodeDiagnostics = focusNodeElements.map(node => ({
        id:node.getAttribute('data-id'),
        rect:rect(node),
        transform:getComputedStyle(node).transform,
        ancestry:ancestry(node)
      }));
      const flowLayers = [
        '.react-flow__renderer','.react-flow__container','.react-flow__viewport',
        '.react-flow__edges','.react-flow__nodes','.react-flow__pane'
      ].map(layerSelector => {
        const element = canvas.querySelector(layerSelector);
        if (!element) return {selector:layerSelector,rect:null,style:null};
        const style = getComputedStyle(element);
        return {
          selector:layerSelector,
          rect:rect(element),
          style:{
            transform:style.transform,transformOrigin:style.transformOrigin,
            position:style.position,top:style.top,left:style.left,zoom:style.zoom,
            inlineStyle:element.getAttribute('style') || ''
          }
        };
      });
      const visibleTransportNodes = visible(transportNodes).length;
      const describe = item => {
        // Arrow endpoint diagnostics may be synthetic hit-box objects rather
        // than DOM nodes. Only call Element APIs on actual SVG/HTML elements.
        const element=item&&item.nodeType===1?item:null;
        const r=rect(element||item);
        const style=element?getComputedStyle(element):null;
        const svg=element?.ownerSVGElement||null;
        let bbox=null;
        if(element&&typeof element.getBBox==="function"){
          try { const b=element.getBBox(); bbox={x:b.x,y:b.y,width:b.width,height:b.height}; } catch {}
        }
        return {
          rect:r,bbox,svgRect:svg?rect(svg):null,
          display:style?style.display:"synthetic-endpoint",
          visibility:style?style.visibility:"visible",
          opacity:style?style.opacity:"1",
          fill:style?style.fill:"none",
          stroke:style?style.stroke:"none",
          parentClass:element?.parentElement?.getAttribute('class') || ""
        };
      };
      const flowViewport = canvas.querySelector('.react-flow__viewport');
      const firstNode = canvas.querySelector('.react-flow__node');
      const flowRenderer = canvas.querySelector('.react-flow__renderer');
      const flowViewportStyle = flowViewport ? getComputedStyle(flowViewport) : null;
      const allHandles=[...canvas.querySelectorAll('.react-flow__node .react-flow__handle')];
      const nonAbsoluteHandleCount=allHandles.filter(handle=>getComputedStyle(handle).position!=="absolute").length;
      const graphCards=[...canvas.querySelectorAll('.route-flow-graph-node,.process-map-graph-card')];
      const cardContentDiagnostics=graphCards.slice(0,10).map(card=>{
        const cardRect=rect(card);
        const heading=card.querySelector('.route-flow-node-heading,.process-map-graph-card-heading');
        const title=card.querySelector(':scope > strong');
        const detail=card.querySelector(':scope > small');
        return {
          className:typeof card.className==="string"?card.className:"",
          headingOffsetTop:heading?Math.round(rect(heading).top-cardRect.top):null,
          titleOffsetTop:title?Math.round(rect(title).top-cardRect.top):null,
          detailOffsetTop:detail?Math.round(rect(detail).top-cardRect.top):null,
          cardHeight:Math.round(cardRect.height)
        };
      });
      const displacedCardHeadingCount=cardContentDiagnostics.filter(item=>item.headingOffsetTop!==null&&item.headingOffsetTop>42).length;
      return {
        edgeCount:edges.length,
        totalEdgeCount,
        focusOnly,
        offFocusEdgeCount,
        visibleStrokedEdgePathCount,
        edgePathDiagnostics,
        handleCount:allHandles.length,
        nonAbsoluteHandleCount,
        graphCardCount:graphCards.length,
        displacedCardHeadingCount,
        cardContentDiagnostics,
        arrowheadCount:arrows.length,
        visibleArrowheads:visible(arrows).length,
        distinctRelationshipTypes:new Set(edges.flatMap(edge=>[...edge.classList].filter(name=>name.includes("-edge-")&&name!=="route-flow-edge"&&name!=="process-map-edge"))).size,
        arrowheadOverlapPairs:arrows.reduce((count,item,index)=>count+arrows.slice(index+1).filter(other=>{const a=rect(item),b=rect(other);return a.width>0&&a.height>0&&b.width>0&&b.height>0&&Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;}).length,0),
        transportNodeCount:transportNodes.length,
        transportButtonCount:transportButtons.length,
        visibleTransportButtons,
        squareTransportButtons,
        transportButtonSizes,
        visibleProcessCards,
        processCardSizes,
        focusNodeIds,
        graphNodeCount:allGraphNodes.length,
        visibleGraphNodeCount:visibleGraphNodes.length,
        visibleGraphNodeDiagnostics,
        focusNodeCount:focusNodeElements.length,
        visibleFocusNodes,
        viewportVisibleFocusNodes,
        viewportVisibleProcessCards,
        viewportBounds,
        focusNodeDiagnostics,
        flowLayers,
        baseLayout:{
          containerPosition:flowLayers.find(layer=>layer.selector===".react-flow__container")?.style?.position||"",
          nodesPosition:getComputedStyle(canvas.querySelector('.react-flow__node')||canvas).position,
          edgesPosition:getComputedStyle(canvas.querySelector('.react-flow__edges')||canvas).position
        },
        visibleTransportNodes,
        canvas:bounds,
        viewport:{
          width:innerWidth,height:innerHeight,scrollY,
          main:main?rect(main):null,
          renderer:flowRenderer?rect(flowRenderer):null,
          reactFlowViewport:flowViewport?{
            rect:rect(flowViewport),
            transform:flowViewportStyle?.transform || '',
            transformOrigin:flowViewportStyle?.transformOrigin || '',
            inlineTransform:flowViewport.getAttribute('style') || ''
          }:null,
          firstNode:firstNode?{
            rect:rect(firstNode),
            id:firstNode.getAttribute('data-id') || '',
            transform:getComputedStyle(firstNode).transform
          }:null
        },
        arrowDiagnostics:arrows.slice(0,4).map(describe),
        markerDiagnostics:markers.slice(0,4).map(describe),
        edgeDiagnostics:edges.slice(0,3).map(describe)
      };
    })()`;
    return evaluate(expression);
  }

  await openMobileNavigation();
  await clickSelector('nav[aria-label="AXIMACH navigation"] button[title="Data Exchange Centre"]',"Data Exchange Centre navigation");
  await waitFor("!![...document.querySelectorAll('h1')].some(h=>(h.textContent||'').includes('Data Exchange Centre'))","Data Exchange Centre workspace",15000);
  // Do not click the Data Exchange load action: this checks automatic first-install seeding.
  await waitFor("(()=>{const data=JSON.parse(localStorage.getItem('aximach.manufacturingData.v1')||'{}');const rows=Object.values(data).filter(Array.isArray).flat().filter(row=>row&&typeof row.id==='string'&&row.id.startsWith('ASTER-EXAMPLE-')&&!row.deletedAt);return rows.length>=298;})()","automatic first-install ASTER example records",45000);

  await openMobileNavigation();
  await clickSelector('nav[aria-label="AXIMACH navigation"] button[title="Route Flow & Relationships"]',"Route Flow navigation");
  await waitFor("!!document.querySelector('.route-flow-workspace')","Route Flow workspace");
  await waitFor("document.querySelectorAll('.route-flow-scope-bar select').length>=3","Route Flow scope selectors");
  await selectNativeOption(0,"ASTER Precision Works");
  await waitFor("(document.querySelectorAll('.route-flow-scope-bar select')[1]?.options.length||0)>1","ASTER purchase-order options");
  await selectNativeOption(1,"ASTER-DEMO-PO-001");
  await waitFor("(document.querySelectorAll('.route-flow-scope-bar select')[2]?.options.length||0)>1","ASTER component-line options");
  await selectNativeOption(2,(await evaluate("document.querySelectorAll('.route-flow-scope-bar select')[2].options[1].textContent.trim()")));
  await waitFor("(()=>{const c=document.querySelector('.route-flow-graph-canvas');return c?.dataset.focusOnly==='true'&&c.querySelectorAll('.react-flow__edge').length>=1;})()","focused Route Flow graph",25000);
  await evaluate("document.querySelector('.route-flow-graph-canvas')?.scrollIntoView({block:'center'})");
  await pause(350);
  await captureScreenshot(routeScreenshotPath,"Android Route Flow graph");
  const routeMetrics=await graphMetrics(".route-flow-graph-canvas");
  if(!routeMetrics||routeMetrics.edgeCount<1||routeMetrics.totalEdgeCount<11||routeMetrics.focusOnly!==true||
     routeMetrics.offFocusEdgeCount!==0||routeMetrics.arrowheadCount!==routeMetrics.edgeCount||
     routeMetrics.visibleArrowheads<2||routeMetrics.visibleStrokedEdgePathCount<1||
     routeMetrics.nonAbsoluteHandleCount>0||routeMetrics.displacedCardHeadingCount>0||
     routeMetrics.distinctRelationshipTypes<1||routeMetrics.arrowheadOverlapPairs>0||
     routeMetrics.baseLayout.containerPosition!=="absolute"||routeMetrics.baseLayout.nodesPosition!=="absolute"||routeMetrics.baseLayout.edgesPosition!=="absolute"||
     (routeMetrics.focusNodeIds.length>0&&(routeMetrics.focusNodeCount!==routeMetrics.focusNodeIds.length||routeMetrics.visibleFocusNodes<2))||
     (routeMetrics.transportNodeCount>0&&(routeMetrics.visibleTransportNodes<1||routeMetrics.squareTransportButtons!==routeMetrics.transportButtonCount))){
    throw new Error("Android Route Flow graph did not render a clean focused route and preserve the full graph toggle: "+JSON.stringify(routeMetrics));
  }

  await clickSelector('.route-flow-graph-toolbar button[aria-label="Show all connections"]',"Show all Route Flow connections");
  await waitFor("(()=>{const c=document.querySelector('.route-flow-graph-canvas');return c?.dataset.focusOnly==='false'&&c.querySelectorAll('.react-flow__edge').length===Number(c.dataset.totalEdgeCount);})()","full Route Flow connections",12000);
  await clickSelector('.route-flow-graph-toolbar button[aria-label="Focus selected route"]',"Focus selected Route Flow route");
  await waitFor("document.querySelector('.route-flow-graph-canvas')?.dataset.focusOnly==='true'","restored focused Route Flow route",12000);

  await openMobileNavigation();
  await clickSelector('nav[aria-label="AXIMACH navigation"] button[title="Data Exchange Centre"]',"Data Exchange Centre navigation");
  await waitFor("!![...document.querySelectorAll('h1')].some(h=>(h.textContent||'').includes('Data Exchange Centre'))","Data Exchange Centre workspace before Process Map shortcut",15000);
  await waitFor("!![...document.querySelectorAll('button')].find(b=>(b.textContent||'').includes('Process Map / 3D sub-workspace'))","Process Map / 3D shortcut",15000);
  await clickButtonContaining("Process Map / 3D sub-workspace");
  await waitFor("!!document.querySelector('.linked-process-page > .workspace-title-row h1')","Process Map workspace");
  await selectCombobox("Company","ASTER Precision Works");
  await selectCombobox("Purchase order","ASTER-DEMO-PO-001");
  await selectCombobox("PO component line","AST-1001");
  await waitFor("!!document.querySelector('details.linked-route-canvas')","Process Map graph disclosure");
  await evaluate("(()=>{const d=document.querySelector('details.linked-route-canvas');if(d&&!d.open)d.querySelector(':scope > summary')?.click();return !!d;})()");
  await waitFor("!![...document.querySelectorAll('button')].find(b=>(b.textContent||'').includes('Interactive Graph'))","Interactive Graph control");
  const graphActive=await evaluate("(()=>[...document.querySelectorAll('button')].find(b=>(b.textContent||'').includes('Interactive Graph'))?.getAttribute('aria-pressed'))()");
  if(graphActive!=="true")await clickButtonContaining("Interactive Graph");
  await waitFor("!!document.querySelector('.process-map-graph-canvas')","Process Map React Flow canvas",20000);
  await evaluate("document.querySelector('.process-map-graph-canvas')?.scrollIntoView({block:'start',inline:'nearest'})");
  await pause(500);
  await waitFor("(()=>{const c=document.querySelector('.process-map-graph-canvas');return c?.dataset.focusOnly==='true'&&c.querySelectorAll('.react-flow__edge').length>=1;})()","focused Process Map route graph",20000);

  // Exercise the real native dropdowns on Android WebView, not just their markup.
  const partSelector='select[aria-label="Filter Process Map by part"]';
  const layoutSelector='.process-map-graph-toolbar select[aria-label="Choose route flow layout"]';
  await waitFor("!!document.querySelector("+JSON.stringify('select[aria-label="Filter Process Map by part"]')+")","Process Map part dropdown",12000);
  const dataBeforePartFilter=await evaluate("localStorage.getItem('aximach.manufacturingData.v1')");
  const allPartState=await evaluate("(()=>{const select=document.querySelector('select[aria-label=\"Filter Process Map by part\"]');const canvas=document.querySelector('.process-map-graph-canvas');return {value:select?.value,options:[...(select?.options||[])].map(option=>({value:option.value,label:(option.textContent||'').trim()})),nodeCount:canvas?.querySelectorAll('.react-flow__node').length||0,header:document.querySelector('.process-map-graph-header')?.innerText||''};})()");
  if(!allPartState||allPartState.value!=="all"||allPartState.options.length<2||!allPartState.header.includes("All line parts")||allPartState.nodeCount<2){
    throw new Error("Process Map All line parts dropdown did not expose the saved subassembly options: "+JSON.stringify(allPartState));
  }
  const firstPartOption=allPartState.options.find(option=>option.value!=="all");
  const partFilterResult=await selectNativeDropdown(partSelector,firstPartOption.label);
  await waitFor("document.querySelector('.process-map-graph-header')?.innerText.includes("+JSON.stringify(firstPartOption.label)+")","selected Process Map part view",12000);
  const filteredPartState=await evaluate("(()=>({nodeCount:document.querySelector('.process-map-graph-canvas')?.querySelectorAll('.react-flow__node').length||0,header:document.querySelector('.process-map-graph-header')?.innerText||''}))()");
  if(filteredPartState.nodeCount<2||filteredPartState.nodeCount>=allPartState.nodeCount){
    throw new Error("Selecting a subassembly did not narrow the Process Map view: "+JSON.stringify({all:allPartState,filtered:filteredPartState}));
  }
  const restoredPartState=await selectNativeDropdown(partSelector,"All line parts");
  await waitFor("document.querySelector('.process-map-graph-header')?.innerText.includes('All line parts')","restored All line parts view",12000);
  const layoutState=await evaluate("(()=>{const select=document.querySelector('.process-map-graph-toolbar select[aria-label=\"Choose route flow layout\"]');return {value:select?.value,options:[...(select?.options||[])].map(option=>({value:option.value,label:(option.textContent||'').trim()}))};})()");
  if(!layoutState||layoutState.options.length!==9)throw new Error("Process Map layout dropdown must expose all nine layout modes: "+JSON.stringify(layoutState));
  const chosenLayout=await selectNativeDropdown(layoutSelector,layoutState.options.find(option=>option.label.startsWith("S-Curve")).label);
  await waitFor("document.querySelector("+JSON.stringify(layoutSelector)+")?.value==='s-curve'","S-Curve layout selection",12000);
  const originalLayoutOption=layoutState.options.find(option=>option.value===layoutState.value);
  const restoredLayout=await selectNativeDropdown(layoutSelector,originalLayoutOption.label);
  await waitFor("document.querySelector("+JSON.stringify(layoutSelector)+")?.value==="+JSON.stringify(layoutState.value),"restored original Process Map layout",12000);
  // Native Android select dialogs may restore the old page position on close.
  // Re-anchor the graph after all dropdown interactions before checking viewport visibility.
  await evaluate("document.querySelector('.process-map-graph-canvas')?.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})");
  await pause(500);
  const dataAfterPartFilter=await evaluate("localStorage.getItem('aximach.manufacturingData.v1')");
  if(dataBeforePartFilter!==dataAfterPartFilter){
    throw new Error("Changing the Process Map part dropdown must not mutate saved manufacturing records.");
  }

  // Save the screen before assertions so failed visibility checks still include
  // the actual Android-rendered Process Map graph for inspection.
  await captureScreenshot(graphScreenshotPath,"Android Process Map graph");
  const processMetrics=await graphMetrics(".process-map-graph-canvas");
  if(!processMetrics||processMetrics.edgeCount<1||processMetrics.totalEdgeCount<11||processMetrics.focusOnly!==true||
     processMetrics.offFocusEdgeCount!==0||processMetrics.arrowheadCount!==processMetrics.edgeCount||
     processMetrics.visibleArrowheads<1||processMetrics.visibleStrokedEdgePathCount<1||
     processMetrics.nonAbsoluteHandleCount>0||processMetrics.displacedCardHeadingCount>0||
     processMetrics.distinctRelationshipTypes<1||processMetrics.arrowheadOverlapPairs>0||
     processMetrics.visibleProcessCards<2||
     processMetrics.focusNodeIds.length<2||processMetrics.focusNodeCount!==processMetrics.focusNodeIds.length||processMetrics.visibleFocusNodes<2||
     processMetrics.viewportVisibleFocusNodes<2||processMetrics.viewportVisibleProcessCards<2||
     (processMetrics.transportNodeCount>0&&(processMetrics.transportButtonCount!==processMetrics.transportNodeCount||
      processMetrics.squareTransportButtons!==processMetrics.transportButtonCount||processMetrics.visibleTransportButtons<1))){
    throw new Error("Android Process Map graph did not render a clean focused route and preserve the full graph toggle: "+JSON.stringify(processMetrics));
  }

  await clickSelector('.process-map-graph-header button[aria-label="Show all connections"]',"Show all Process Map connections");
  await waitFor("(()=>{const c=document.querySelector('.process-map-graph-canvas');return c?.dataset.focusOnly==='false'&&c.querySelectorAll('.react-flow__edge').length===Number(c.dataset.totalEdgeCount);})()","full Process Map connections",12000);
  await clickSelector('.process-map-graph-header button[aria-label="Focus selected route"]',"Focus selected Process Map route");
  await waitFor("document.querySelector('.process-map-graph-canvas')?.dataset.focusOnly==='true'","restored focused Process Map route",12000);

  // Test actual Route Flow app Download controls and verify A0-A4 SVG + A4 PNG in Android Downloads.
  await openMobileNavigation();
  await clickSelector('nav[aria-label="AXIMACH navigation"] button[title="Route Flow & Relationships"]',"Route Flow for export acceptance");
  await waitFor("!!document.querySelector('.route-flow-workspace')","Route Flow before export acceptance");
  await waitFor("!!document.querySelector('.route-flow-export-controls select[aria-label=\"Route export format\"]')","Route Flow export controls");
  await selectNativeDropdown('.route-flow-scope-bar select',"ASTER Precision Works");
  await waitFor("(document.querySelectorAll('.route-flow-scope-bar select')[1]?.options.length||0)>1","Route Flow PO options");
  await selectNativeOption(1,"ASTER-DEMO-PO-001");
  await waitFor("(document.querySelectorAll('.route-flow-scope-bar select')[2]?.options.length||0)>1","Route Flow component options");
  await selectNativeOption(2,await evaluate("document.querySelectorAll('.route-flow-scope-bar select')[2].options[1].textContent.trim()"));
  const setExportValue=async(label,value)=>{
    const result=await evaluate("(()=>{const select=document.querySelector("+JSON.stringify('.route-flow-export-controls select[aria-label="'+label+'"]')+");if(!(select instanceof HTMLSelectElement))return {error:'select missing'};const option=[...select.options].find(item=>item.value==="+JSON.stringify(value)+");if(!option)return {error:'option missing',options:[...select.options].map(item=>({value:item.value,label:(item.textContent||'').trim()}))};const setter=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value')?.set;if(!setter)return {error:'native value setter missing'};setter.call(select,option.value);select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}));return {value:select.value,label:(option.textContent||'').trim()};})()");
    if(!result||result.error)throw new Error("Could not set "+label+" to "+value+": "+JSON.stringify(result));
    return result;
  };
  const verifyAppDownload=async(expectedSuffix)=>{
    await waitFor("!!document.querySelector('.notice-banner')?.innerText.includes('Saved to Downloads/AXIMACH/') && document.querySelector('.notice-banner').innerText.includes("+JSON.stringify(expectedSuffix)+")","Android export notice "+expectedSuffix,30000);
    const noticeText=await evaluate("document.querySelector('.notice-banner')?.innerText||''");
    const fileName=noticeText.split("Saved to Downloads/AXIMACH/").pop().trim().replace(/[.\s]+$/,"");
    if(!fileName.endsWith(expectedSuffix))throw new Error("Unexpected app export filename: "+noticeText);
    const listing=execFileSync("adb",["shell","ls","-l","/sdcard/Download/AXIMACH/"+fileName],{encoding:"utf8"}).trim();
    if(!listing.includes(fileName))throw new Error("App Download button reported success but file is missing: "+fileName);
    return {fileName,listing};
  };
  const appExportFiles=[];
  await setExportValue("Route export format","svg");
  for(const size of ["A0","A1","A2","A3","A4"]){
    await setExportValue("Export paper size",size);
    await setExportValue("Export orientation","landscape");
    await clickSelector('.route-flow-export-controls button',"Route Flow app Download button");
    appExportFiles.push({format:"SVG",paper:size,...await verifyAppDownload("-"+size+"-landscape.svg")});
  }
  await setExportValue("Route export format","png");
  await setExportValue("Export paper size","A4");
  await clickSelector('.route-flow-export-controls button',"Route Flow PNG Download button");
  appExportFiles.push({format:"PNG",paper:"A4",...await verifyAppDownload("-A4-landscape.png")});

  // Test the real Transport Directory phone form and vehicle selector bottom sheet.
  await openMobileNavigation();
  await clickSelector('nav[aria-label="AXIMACH navigation"] button[title="Transport Directory"]',"Transport Directory form navigation");
  await waitFor("!!document.querySelector('.transport-directory-page')","Transport Directory workspace");
  await clickSelector('.transport-search-bar button[aria-controls="transport-route-form"]',"open Add route form");
  await waitFor("!!document.querySelector('.module-form-grid')","Transport Directory add-route form");
  await evaluate("document.querySelector('.module-form-grid')?.scrollIntoView({block:'start',inline:'nearest'})");
  await pause(350);
  const transportFormMetrics=await evaluate("(()=>{const grid=document.querySelector('.module-form-grid');if(!grid)return null;const fields=[...grid.querySelectorAll(':scope > label')].map(label=>{const input=label.querySelector('input,select,textarea');const l=label.getBoundingClientRect(),r=input?.getBoundingClientRect();return {label:(label.innerText||'').replace(/\\s+/g,' ').trim(),labelRect:{left:l.left,right:l.right,top:l.top,bottom:l.bottom},inputRect:r?{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}:null};}).filter(item=>item.inputRect);return {viewport:{width:innerWidth,height:innerHeight},fields,overlaps:fields.filter(item=>item.inputRect.top<item.labelRect.top+14||item.inputRect.left<item.labelRect.left-1||item.inputRect.right>item.labelRect.right+1).map(item=>item.label)};})()");
  if(!transportFormMetrics||transportFormMetrics.fields.length<3||transportFormMetrics.overlaps.length)throw new Error("Transport Directory labels/fields overlap or escape the mobile form grid: "+JSON.stringify(transportFormMetrics));
  if(!await evaluate("(()=>{const input=document.querySelector('#transport-route-vehicle');if(!input)return false;input.scrollIntoView({block:'center'});input.focus();return true;})()"))throw new Error("Transport Directory vehicle selector input is missing.");
  await waitFor("!!document.querySelector('.vehicle-type-picker-overlay .vehicle-type-picker-menu')","vehicle type bottom sheet");
  const vehiclePickerMetrics=await evaluate("(()=>{const overlay=document.querySelector('.vehicle-type-picker-overlay'),menu=overlay?.querySelector('.vehicle-type-picker-menu'),options=menu?[...menu.querySelectorAll('[role=option]')]:[];if(!overlay||!menu)return null;const o=overlay.getBoundingClientRect(),m=menu.getBoundingClientRect(),style=getComputedStyle(overlay);return {viewport:{width:innerWidth,height:innerHeight},overlay:{left:o.left,right:o.right,top:o.top,bottom:o.bottom,width:o.width,height:o.height,position:style.position,zIndex:style.zIndex},menu:{left:m.left,right:m.right,top:m.top,bottom:m.bottom,width:m.width,height:m.height},optionCount:options.length,closeButton:!!menu.querySelector('.vehicle-type-picker-close')};})()");
  if(!vehiclePickerMetrics||vehiclePickerMetrics.overlay.position!=="fixed"||vehiclePickerMetrics.overlay.top>1||vehiclePickerMetrics.overlay.left>1||vehiclePickerMetrics.menu.bottom>vehiclePickerMetrics.viewport.height+1||vehiclePickerMetrics.menu.width>vehiclePickerMetrics.viewport.width||vehiclePickerMetrics.optionCount<10||!vehiclePickerMetrics.closeButton)throw new Error("Vehicle selector overlaps the mobile form/navigation or is clipped: "+JSON.stringify(vehiclePickerMetrics));
  await captureScreenshot(vehiclePickerScreenshotPath,"Android transport vehicle picker");
  await clickSelector('.vehicle-type-picker-close',"close vehicle type bottom sheet");
  if(!await evaluate("(()=>{const input=document.querySelector('#transport-route-direction');if(!input)return false;input.scrollIntoView({block:'center'});input.focus();return true;})()"))throw new Error("Transport Directory trip pattern selector is missing.");
  await waitFor("!!document.querySelector('.searchable-picker-menu[role=listbox]')","trip pattern choices");
  const tripPatternOptions=await evaluate("(()=>[...document.querySelectorAll('.searchable-picker-menu [role=option]')].map(option=>(option.innerText||option.textContent||'').replace(/\\s+/g,' ').trim()))()");
  for(const pattern of ["One-way","Two-way","Multi-stop"])if(!tripPatternOptions.some(label=>label.startsWith(pattern)))throw new Error("Trip pattern selector is missing "+pattern+": "+JSON.stringify(tripPatternOptions));
  await evaluate("(()=>{const input=document.querySelector('#transport-route-direction');input?.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));input?.blur();return true;})()");
  const bridgeFileName="AXIMACH-android-download-bridge-probe.txt";
  const bridgeProbe=await evaluate("(()=>{const bridge=window.AXIMACH_DOWNLOAD_BRIDGE;if(!bridge)return {error:'native bridge missing'};const begin=bridge.beginDownload("+JSON.stringify("AXIMACH-android-download-bridge-probe.txt")+",'text/plain');if(!begin)return {error:'beginDownload failed'};const append=bridge.appendDownloadChunk('QVhJTUFDSCBBbmRyb2lkIERvd25sb2FkcyBicmlkZ2UgdmVyaWZpZWQ=');if(!append){bridge.cancelDownload();return {error:'appendDownloadChunk failed'};}const finish=bridge.finishDownload();return {begin,append,finish};})()");
  if(!bridgeProbe||bridgeProbe.error||!bridgeProbe.begin||!bridgeProbe.append||!bridgeProbe.finish)throw new Error("Android native download bridge call failed: "+JSON.stringify(bridgeProbe));
  const androidDownloadListing=execFileSync("adb",["shell","ls","-1","/sdcard/Download/AXIMACH/"+bridgeFileName],{encoding:"utf8"}).trim();
  if(!androidDownloadListing.includes(bridgeFileName))throw new Error("The Android bridge reported success but the test file is missing from Downloads/AXIMACH.");
graphAcceptance={routeFlow:routeMetrics,processMap:processMetrics,mobileDrawer:drawerAcceptance,appExportFiles,transportFormMetrics,vehiclePickerMetrics,tripPatternOptions,vehiclePickerScreenshot:vehiclePickerScreenshotPath,androidDownload:{bridge:bridgeProbe,file:androidDownloadListing},partFilter:{initial:allPartState,selected:filteredPartState,selectedOption:partFilterResult.label,restored:restoredPartState.label},layoutPicker:{optionCount:layoutState.options.length,selected:chosenLayout.label,restored:restoredLayout.label,originalValue:layoutState.value},routeFlowScreenshot:routeScreenshotPath,screenshot:graphScreenshotPath,
    screenshotCaptures:screenshotCaptures.map(({path,label,source,bytes,devtoolsError})=>({path,label,source,bytes,devtoolsError})),
    deviceViewport:await evaluate("({width:innerWidth,height:innerHeight,userAgent:navigator.userAgent})")};
  console.log("PASS Android WebView Route Flow + Process Map directional-arrow and semantic-marker acceptance:",JSON.stringify(graphAcceptance));
} catch(error) {
  graphAcceptanceError=String(error&&error.stack||error);
  console.error("ANDROID GRAPH VISUAL ACCEPTANCE FAILED:",graphAcceptanceError);
} finally {
  try { socket.close(); } catch {}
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
  const localStyleSheets=(snapshot.stylesheets||[]).filter(sheet=>{
    if(!sheet.href||sheet.rel!=="stylesheet")return false;
    try{return new URL(sheet.href,snapshot.href).origin===new URL(snapshot.href).origin;}catch{return false;}
  });
  if(!localStyleSheets.length||!localStyleSheets.some(sheet=>sheet.ruleCount>0)){
    failures.push("The local AXIMACH stylesheet did not expose usable CSS rules in Android WebView: "+JSON.stringify(localStyleSheets));
  }
  const parseRgb=value=>{const match=String(value||"").match(/rgba?\(([^)]+)\)/);return match?match[1].split(",").slice(0,3).map(channel=>Number.parseFloat(channel.trim())):null;};
  const linearLuminance=rgb=>rgb.map(value=>{const channel=value/255;return channel<=.04045?channel/12.92:Math.pow((channel+.055)/1.055,2.4);}).reduce((total,value,index)=>total+value*[.2126,.7152,.0722][index],0);
  const contrastRatio=(first,second)=>{const a=linearLuminance(first),b=linearLuminance(second);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);};
  const headerSurface=parseRgb(snapshot.dashboardHeaderBackgroundColor);
  const mastheadContrast=Object.fromEntries(["title","accent"].map(key=>{
    const style=snapshot.dashboardTitleStyles&&snapshot.dashboardTitleStyles[key];
    const foreground=parseRgb(style&&(style.textFill||style.color));
    const minimum=foreground&&headerSurface?contrastRatio(foreground,headerSurface):0;
    return [key,{style,background:snapshot.dashboardHeaderBackgroundColor,minimumContrast:minimum}];
  }));
  if(Object.values(mastheadContrast).some(item=>item.minimumContrast<4.5)){
    failures.push("Android Fieldbook workspace labels fail WCAG AA against their active theme surface: "+JSON.stringify(mastheadContrast));
  }
  if (snapshot.loadingVisible) failures.push("AXIMACH remained on its workspace loading fallback.");
  if ((snapshot.mainText || "").trim().length < 20) failures.push("AXIMACH workspace rendered no readable module content.");
}
if (failures.length) {
  console.error("ANDROID WEBVIEW ACCEPTANCE FAILED: " + failures.join(" | "));
  process.exitCode = 1;
} else {
  console.log("PASS: Android WebView DOM contains the visible AXIMACH shell, Fieldbook workspace navigation and rendered workspace content.");
}