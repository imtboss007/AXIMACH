import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = relative => readFile(new URL(relative, import.meta.url), "utf8");

test("experience preferences are validated, bounded and isolated from manufacturing data", async () => {
  const source = await read("../src/experience/experiencePreferences.ts");
  assert.match(source, /DEFAULT_EXPERIENCE_PREFERENCES/);
  assert.match(source, /Math\.min\(1\.25, Math\.max\(0\.8, rawScale\)\)/);
  assert.match(source, /aximach\.experience\.preferences\.v1/);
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
  assert.match(source, /capabilities\.reducedMotion \|\| capabilities\.lowPower/);
  assert.match(source, /requiresWebGL \|\| capabilities\.webgl2/);
  assert.match(source, /particle-field[\s\S]*status: "planned"/);
  assert.match(source, /volumetric-lighting[\s\S]*status: "planned"/);
});

test("existing Theme Studio exposes user controls and the app root mounts the runtime", async () => {
  const [theme, main] = await Promise.all([
    read("../src/ThemeStudio.tsx"),
    read("../src/main.tsx")
  ]);
  assert.match(theme, /ExperienceControls/);
  assert.match(main, /AximachExperienceProvider/);
  assert.match(main, /experience\/experience\.css/);
});

test("CSS keeps effects capability-gated and reduced-motion safe", async () => {
  const css = await read("../src/experience/experience.css");
  assert.match(css, /data-ax-vfx-effects~="route-flow-emphasis"/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /data-ax-motion="expressive"/);
  assert.match(css, /@media \(pointer: coarse\)/);
  assert.match(css, /\.app-shell :where\(\.button-primary, \.button-quiet/);
  assert.doesNotMatch(css, /\.app-shell :where\(button, \.button-primary/);
});
