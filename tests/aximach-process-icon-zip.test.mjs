import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

test("AXIMACH packages all 774 supplied WebP illustrations as static offline app assets", async () => {
  const script = await readFile(new URL("../scripts/prepare-process-icon-library.mjs", import.meta.url), "utf8");
  const catalog = await readFile(new URL("../src/processIconBundledCatalog.generated.ts", import.meta.url), "utf8");
  const library = await readFile(new URL("../src/processIconLibrary.data.ts", import.meta.url), "utf8");
  const picker = await readFile(new URL("../src/ProcessIconLibrary.tsx", import.meta.url), "utf8");
  const packageJson = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));

  assert.match(script, /assets.*icon-library-source.*AXIMACH_Manufacturing_Icon_Library_v1\\.zip/);
  assert.match(script, /186_486_334/);
  assert.match(script, /167c435ef271668a8c9e4a1d0a20f791ddffb9e502f8316b04774dfc80e4f452/);
  assert.match(script, /copyFileSync\\(archivePath,\\s*bundledArchivePath\\)/);
  assert.match(script, /public.*aximach-icon-library/);
  assert.match(script, /assets\\.length !== 774/);
  assert.match(script, /manifestIconCount.*reduce/);
  assert.match(script, /family\\.iconCount \\|\\| 0/);
  assert.match(script, /public.*aximach-icons/);
  assert.match(script, /512×512 WebP illustrations/);
  assert.match(catalog, /BUNDLED_PROCESS_ICON_CATALOG/);
  assert.match(library, /BUNDLED_PROCESS_ICON_CATALOG/);
  assert.match(library, /BUNDLED_PROCESS_ICON_LIBRARY/);
  assert.match(library, /webpPath/);
  assert.match(picker, /new URL\\(item\\.webpPath,document\\.baseURI\\)/);
  assert.match(picker, /ALL_PROCESS_ICON_LIBRARY/);
  assert.doesNotMatch(picker, /Import supplied AXIMACH icon ZIP/);
  assert.doesNotMatch(picker, /type="file" accept="\\.zip/);
  assert.match(packageJson.scripts.prebuild, /prepare:full-icon-library.*prepare:process-icon-library/);
  assert.match(packageJson.scripts["prepare:full-icon-library"], /reassemble-full-icon-library\\.mjs/);
  assert.match(packageJson.scripts["prepare:process-icon-library"], /prepare-process-icon-library\\.mjs/);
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

  assert.match(workspace, /const allProcessIconOptions=useMemo\\(\\(\\)=>\\[\\.\\.\\.importedProcessIcons,\\.\\.\\.BUNDLED_PROCESS_ICON_LIBRARY,\\.\\.\\.PROCESS_ICON_LIBRARY\\]/);
  assert.match(workspace, /const selectedProcessIcon=allProcessIconOptions\.find\(item=>item\.id===processIconId\)/);
  assert.match(workspace, /selectedProcessIcon\?<ProcessLibraryIcon item=\{selectedProcessIcon\}\/>/);
  assert.doesNotMatch(workspace, /processIconId&&findProcessIconLibraryItemById\(processIconId\)/);

  assert.match(css, /grid-template-columns:18px 112px minmax\(0,1fr\)!important/);
  assert.match(css, /width:104px!important;min-width:104px!important;max-width:104px!important/);
  assert.match(css, /width:96px!important;min-width:96px!important;max-width:96px!important/);
});
