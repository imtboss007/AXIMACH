import fs from "node:fs";
import path from "node:path";

const apkPath = path.resolve(process.argv[2] ?? "");
if (!process.argv[2] || !fs.existsSync(apkPath)) {
  throw new Error("Pass the built AXIMACH APK path as the first argument.");
}

const server = "http://127.0.0.1:4723";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function request(method, route, body) {
  const response = await fetch(new URL(route, server), {
    method,
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const raw = await response.text();
  let data = {};
  try { data = raw ? JSON.parse(raw) : {}; } catch { data = { raw }; }
  if (!response.ok || data.value?.error) {
    const detail = data.value?.message ?? data.message ?? raw ?? response.statusText;
    throw new Error(`${method} ${route} failed (${response.status}): ${detail}`);
  }
  return data;
}

let sessionId;
let passed = false;
try {
  const created = await request("POST", "/session", {
    capabilities: {
      alwaysMatch: {
        platformName: "Android",
        "appium:automationName": "UiAutomator2",
        "appium:deviceName": process.env.ANDROID_SERIAL ?? "emulator-5554",
        "appium:udid": process.env.ANDROID_SERIAL ?? "emulator-5554",
        "appium:app": apkPath,
        "appium:appPackage": "com.aximach.manufacturingos",
        "appium:appActivity": "com.aximach.manufacturingos.MainActivity",
        // Keep the APK installed after Appium closes so Maestro can launch the same build.
        // A fullReset uninstalls the AUT during DELETE /session.
        "appium:fullReset": false,
        "appium:autoGrantPermissions": true,
        "appium:appWaitDuration": 60000,
        "appium:newCommandTimeout": 120,
      },
      firstMatch: [{}],
    },
  });
  sessionId = created.value?.sessionId ?? created.sessionId;
  if (!sessionId) throw new Error(`Appium did not create a session: ${JSON.stringify(created)}`);
  const base = `/session/${sessionId}`;

  async function findTextContains(text) {
    const escaped = text.replaceAll("\\", "\\\\").replaceAll('"', '\\\"');
    const found = await request("POST", `${base}/element`, {
      using: "-android uiautomator",
      value: `new UiSelector().textContains("${escaped}")`,
    });
    const element = found.value?.["element-6066-11e4-a52e-4f735466cecf"] ?? found.value?.ELEMENT;
    if (!element) throw new Error(`Appium returned no element id for text: ${text}`);
    return element;
  }

  async function waitForText(text, timeoutMs = 60000) {
    const expires = Date.now() + timeoutMs;
    let lastError;
    while (Date.now() < expires) {
      try { return await findTextContains(text); }
      catch (error) { lastError = error; await sleep(900); }
    }
    throw new Error(`Timed out waiting for visible Android text "${text}". ${lastError?.message ?? ""}`);
  }

  // The native accessibility tree may report this heading with title-case
  // ("AXIMACH workspace: Company Directory") after the first render. Poll the
  // actual WebView hierarchy rather than relying on one case-sensitive label.
  const workspaceExpires = Date.now() + 60000;
  let xml = "";
  while (Date.now() < workspaceExpires) {
    const source = await request("GET", `${base}/source`);
    xml = String(source.value ?? "");
    if (/AXIMACH\\s+workspace\\b/i.test(xml) && xml.includes("android.webkit.WebView")) break;
    await sleep(900);
  }
  fs.mkdirSync("artifacts/package-verification", { recursive: true });
  fs.writeFileSync("artifacts/package-verification/aximach-appium-android-source.xml", xml, "utf8");
  if (!/AXIMACH\\s+workspace\\b/i.test(xml) || !xml.includes("android.webkit.WebView")) {
    throw new Error("The installed APK did not expose the AXIMACH workspace inside its Capacitor WebView.");
  }

  const screenshot = await request("GET", `${base}/screenshot`);
  if (screenshot.value) {
    fs.writeFileSync(
      "artifacts/package-verification/aximach-appium-android-verified.png",
      Buffer.from(screenshot.value, "base64"),
    );
  }
  console.log("PASS: Appium installed the built APK, launched AXIMACH, and verified the workspace inside the Android WebView. Maestro performs the user-touch and workflow acceptance.");
  passed = true;
} catch (error) {
  fs.mkdirSync("artifacts/package-verification", { recursive: true });
  if (sessionId) {
    try {
      const source = await request("GET", `/session/${sessionId}/source`);
      fs.writeFileSync("artifacts/package-verification/aximach-appium-android-failure.xml", source.value ?? "", "utf8");
    } catch {}
    try {
      const screenshot = await request("GET", `/session/${sessionId}/screenshot`);
      if (screenshot.value) {
        fs.writeFileSync(
          "artifacts/package-verification/aximach-appium-android-failure.png",
          Buffer.from(screenshot.value, "base64"),
        );
      }
    } catch {}
  }
  throw error;
} finally {
  if (sessionId) {
    try { await request("DELETE", `/session/${sessionId}`); } catch {}
  }
  if (!passed) console.error("Independent Appium APK install/launch validation did not pass.");
}
