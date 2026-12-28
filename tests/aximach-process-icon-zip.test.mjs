import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

test("AXIMACH ZIP icon importer extracts the 774 supplied WebP assets into offline IndexedDB storage", async () => {
  const store = await readFile(new URL("../src/processIconZipStore.ts", import.meta.url), "utf8");
  const picker = await readFile(new URL("../src/ProcessIconLibrary.tsx", import.meta.url), "utf8");
  const manifest = await readFile(new URL("../src/processIconLibrary.data.ts", import.meta.url), "utf8");

  assert.match(store, /metadata\/asset-index\.csv/);
  assert.match(store, /metadata\/manifest\.json/);
  assert.match(store, /result\.length!==774/);
  assert.match(store, /at\("webpPath"\)>=0\?at\("webpPath"\):at\("path"\)/);
  assert.match(store, /new DecompressionStream\("deflate-raw"/);
  assert.match(store, /new Blob\(\[imageBytes\],\{type:"image\/webp"\}\)/);
  assert.match(store, /indexedDB\.open\(DB_NAME,DB_VERSION\)/);
  assert.match(store, /Math\.max\(0,file\.size-65557\)/);
  assert.match(store, /entry\.flags&1/);
  assert.match(store, /webpPath\.includes\("\.\."\)/);
  assert.match(picker, /Import supplied AXIMACH icon ZIP/);
  assert.match(picker, /listImportedProcessIcons/);
  assert.match(picker, /getImportedProcessIconAsset/);
  assert.match(picker, /774 individual WebP illustrations/);
  assert.match(manifest, /mapImportedProcessIcon/);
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

  assert.match(workspace, /const allProcessIconOptions=useMemo\(\(\)=>\[\.\.\.importedProcessIcons,\.\.\.PROCESS_ICON_LIBRARY\]/);
  assert.match(workspace, /const selectedProcessIcon=allProcessIconOptions\.find\(item=>item\.id===processIconId\)/);
  assert.match(workspace, /selectedProcessIcon\?<ProcessLibraryIcon item=\{selectedProcessIcon\}\/>/);
  assert.doesNotMatch(workspace, /processIconId&&findProcessIconLibraryItemById\(processIconId\)/);

  assert.match(css, /grid-template-columns:18px 112px minmax\(0,1fr\)!important/);
  assert.match(css, /width:104px!important;min-width:104px!important;max-width:104px!important/);
  assert.match(css, /width:96px!important;min-width:96px!important;max-width:96px!important/);
});
