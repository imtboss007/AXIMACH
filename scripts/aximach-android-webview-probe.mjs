import fs from "node:fs";

const outputPath = process.argv[2] || "artifacts/package-verification/android-webview-probe.json";
const endpoint = "http://127.0.0.1:9222/json/list";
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

const report = {
  target:{title:target.title,url:target.url},
  snapshot,
  runtimeEvents:events,
  probeError,
  checkedAt:new Date().toISOString()
};
fs.mkdirSync(outputPath.substring(0,Math.max(0,outputPath.lastIndexOf("/"))) || ".",{recursive:true});
fs.writeFileSync(outputPath,JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify(report,null,2));

const failures = [];
if (probeError) failures.push(probeError);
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