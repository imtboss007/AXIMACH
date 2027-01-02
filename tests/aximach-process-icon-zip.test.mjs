import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

test("AXIMACH preloads pinned open-source CAM and mechanical SVG libraries for offline app packages", async () => {
  const script = await readFile(new URL("../scripts/prepare-process-icon-library.mjs", import.meta.url), "utf8");
  const manifest = JSON.parse(await readFile(new URL("../assets/icon-library-source/opensource-manufacturing-icons.json", import.meta.url), "utf8"));
  const library = await readFile(new URL("../src/processIconLibrary.data.ts", import.meta.url), "utf8");
  const picker = await readFile(new URL("../src/ProcessIconLibrary.tsx", import.meta.url), "utf8");
  const packageJson = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(manifest.totalAssets, 269);
  assert.ok(script.includes("original-library"));
  assert.ok(script.includes("originalCount!==774"));
  assert.ok(script.includes("512x512"));
  assert.ok(script.includes("manufacturingIllustrations:{assetCount:originalCount"));
  assert.match(picker, /original 512 × 512 WebP manufacturing illustrations are preloaded offline/);
  assert.equal(manifest.sources.reduce((sum, source) => sum + source.assets.length, 0), 269);
  assert.ok(manifest.sources.every(source => source.family && source.assets.every(asset => asset.name && asset.sourcePath)));
  assert.ok(manifest.sources.some(source => source.repository === "FreeCAD/FreeCAD" && source.license === "LGPL-2.1"));
  assert.ok(manifest.sources.some(source => source.repository === "game-icons/icons" && source.license.includes("CC-BY-3.0")));
  assert.ok(script.includes("raw.githubusercontent.com"));
  assert.ok(script.includes("noRuntimeDownloads:true"));
  assert.ok(script.includes('svgPath:"aximach-icons/"+outputPath'));
  assert.ok(library.includes("svgPath?:string"));
  assert.match(picker, /item\.svgPath/);
  assert.match(picker, /items\.filter\(item=>item\.webpPath\)/);
  assert.match(picker, /original 512 × 512 WebP manufacturing illustrations are preloaded offline/);
  assert.match(picker, /supplemental open-source vector icons are built in/);
  assert.match(packageJson.build.files.join(" "), /dist\/\*\*/);
});

test("ZIP-imported process icons retain stable IDs and render in shared Process Directory and Icon Studio views", async () => {
  const workspace = await readFile(new URL("../src/SpecializedDirectoryWorkspace.tsx", import.meta.url), "utf8");
  const artwork = await readFile(new URL("../src/ProcessDirectoryArtwork.tsx", import.meta.url), "utf8");
  const iconStudio = await readFile(new URL("../src/IconStudio.tsx", import.meta.url), "utf8");
  const store = await readFile(new URL("../src/processIconZipStore.ts", import.meta.url), "utf8");

  assert.match(workspace, /listImportedProcessIcons/);
  assert.match(workspace, /suggestProcessIconLibraryItem\(processType,category,allProcessIconOptions\)/);
  assert.match(workspace, /iconLibraryId:processIconDirty/);
  assert.match(workspace, /title="Assign process logo"/);
  assert.match(workspace, /aria-label="Add \/ change process logo"/);
  assert.match(workspace, /process-action-icon-label/);
  assert.match(workspace, /setImportedProcessIcons\(items\.map\(mapImportedProcessIcon\)\)/);
  assert.match(artwork, /definition\?\.iconLibraryId\?\.startsWith\("zip:"\)/);
  assert.match(artwork, /ProcessZipLibraryIcon assetId=\{definition\.iconLibraryId\}/);
  assert.match(iconStudio, /definition\?\.iconLibraryId\?\.startsWith\("zip:"\)/);
  assert.match(iconStudio, /ProcessZipLibraryIcon assetId=\{definition\.iconLibraryId\}/);
  assert.match(store, /id:"zip:"\+id/);
});


test("Process Directory preview displays the exact selected icon from the imported ZIP catalogue", async () => {
  const workspace = await readFile(new URL("../src/SpecializedDirectoryWorkspace.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../src/master-directory-design.css", import.meta.url), "utf8");

  assert.ok(workspace.includes("const allProcessIconOptions=useMemo(()=>[...importedProcessIcons,...BUNDLED_PROCESS_ICON_LIBRARY,...PROCESS_ICON_LIBRARY,...TABLER_PROCESS_ICON_LIBRARY,...LUCIDE_PROCESS_ICON_LIBRARY"));
  assert.match(workspace, /const selectedProcessIcon=allProcessIconOptions\.find\(item=>item\.id===processIconId\)/);
  assert.match(workspace, /selectedProcessIcon\?<ProcessLibraryIcon item=\{selectedProcessIcon\}\/>/);
  assert.doesNotMatch(workspace, /processIconId&&findProcessIconLibraryItemById\(processIconId\)/);

  assert.match(css, /grid-template-columns:18px 112px minmax\(0,1fr\)!important/);
  assert.match(css, /width:104px!important;min-width:104px!important;max-width:104px!important/);
  assert.match(css, /width:96px!important;min-width:96px!important;max-width:96px!important/);
});
