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
        "appium:fullReset": true,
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

  async function waitForText(text, timeoutMs = 45000) {
    const expires = Date.now() + timeoutMs;
    let lastError;
    while (Date.now() < expires) {
      try { return await findTextContains(text); }
      catch (error) { lastError = error; await sleep(900); }
    }
    throw new Error(`Timed out waiting for visible Android text "${text}". ${lastError?.message ?? ""}`);
  }

  const welcome = await waitForText("AXIMACH WORKSPACE", 60000);
  if (!welcome) throw new Error("AXIMACH workspace did not appear after APK installation.");
  const loadDemo = await waitForText("Load full demo", 30000);
  await request("POST", `${base}/element/${loadDemo}/click`, {});
  await waitForText("ASTER EXAMPLE ACTIVE", 45000);
  await waitForText("298 shared records", 45000);
  await waitForText("core counts verified", 45000);

  const source = await request("GET", `${base}/source`);
  fs.mkdirSync("artifacts/package-verification", { recursive: true });
  fs.writeFileSync(
    "artifacts/package-verification/aximach-appium-android-source.xml",
    source.value ?? "",
    "utf8",
  );
  const screenshot = await request("GET", `${base}/screenshot`);
  if (screenshot.value) {
    fs.writeFileSync(
      "artifacts/package-verification/aximach-appium-android-verified.png",
      Buffer.from(screenshot.value, "base64"),
    );
  }
  console.log("PASS: Appium installed the APK from the build artifact, launched AXIMACH, and verified the isolated ASTER demo, 298 shared records and verified core counts.");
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
  if (!passed) console.error("Independent Appium APK validation did not pass.");
}
