import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

test("AXIMACH extracts all 774 original 512px manufacturing WebP illustrations into offline app packages", async () => {
  const script = await readFile(new URL("../scripts/prepare-process-icon-library.mjs", import.meta.url), "utf8");
  const catalog = await readFile(new URL("../src/processIconBundledCatalog.generated.ts", import.meta.url), "utf8");
  const library = await readFile(new URL("../src/processIconLibrary.data.ts", import.meta.url), "utf8");
  const picker = await readFile(new URL("../src/ProcessIconLibrary.tsx", import.meta.url), "utf8");
  const main = await readFile(new URL("../src/main.tsx", import.meta.url), "utf8");
  const packageJson = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));

  assert.ok(script.includes("AXIMACH_Manufacturing_Icon_Library_WebP_Repo_v1.zip"));
  assert.ok(script.includes("222af1b64b233f10cb1faa9ce542ab39906e51a6082db92dbb13f7e22f3ddac4"));
  assert.ok(script.includes("13178245"));
  assert.ok(script.includes("unzipper.Open.file"));
  assert.ok(script.includes("archiveManifest.assets.length !== 774"));
  assert.ok(script.includes('asset.dimensions !== "512x512"'));
  assert.ok(script.includes('asset.format !== "WebP"'));
  assert.ok(script.includes("AXIMACH_HD_ICON_ARCHIVE_URL"));
  assert.ok(script.includes("noRuntimeDownloads: true"));
  assert.ok(script.includes("assetCount: bundled.length"));
  assert.ok(script.includes("LUCIDE-ISC.txt"));
  assert.ok(script.includes("TABLER-MIT.txt"));
  assert.ok(library.includes("BUNDLED_PROCESS_ICON_LIBRARY"));
  assert.ok(library.includes("TABLER_PROCESS_ICON_LIBRARY"));
  assert.ok(library.includes("LUCIDE_PROCESS_ICON_LIBRARY"));
  assert.match(picker, /item\.webpPath/);
  assert.match(picker, /512 × 512 WebP · Bundled offline/);
  assert.match(picker, /774 high-resolution 512 × 512 manufacturing illustrations/);
  assert.match(catalog, /BUNDLED_PROCESS_ICON_CATALOG/);
  assert.match(main, /@tabler\/icons-webfont\/dist\/tabler-icons\.min\.css/);
  assert.match(main, /@tabler\/icons-webfont\/dist\/tabler-icons-filled\.min\.css/);
  assert.match(packageJson.build.files.join(" "), /dist\/\*\*/);
  assert.doesNotMatch(packageJson.scripts.prebuild, /prepare:full-icon-library/);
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
