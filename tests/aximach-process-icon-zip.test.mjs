import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

test("AXIMACH bundles the open-source Tabler and Lucide icon libraries offline for both app packages", async () => {
  const script = await readFile(new URL("../scripts/prepare-process-icon-library.mjs", import.meta.url), "utf8");
  const catalog = await readFile(new URL("../src/processIconBundledCatalog.generated.ts", import.meta.url), "utf8");
  const library = await readFile(new URL("../src/processIconLibrary.data.ts", import.meta.url), "utf8");
  const picker = await readFile(new URL("../src/ProcessIconLibrary.tsx", import.meta.url), "utf8");
  const main = await readFile(new URL("../src/main.tsx", import.meta.url), "utf8");
  const packageJson = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));

  assert.ok(script.includes("@tabler/icons-webfont"));
  assert.ok(script.includes("lucide-react"));
  assert.ok(script.includes("OPEN_SOURCE_NOTICES.json"));
  assert.ok(script.includes("TABLER-MIT.txt"));
  assert.ok(script.includes("LUCIDE-ISC.txt"));
  assert.ok(script.includes('"MIT"'));
  assert.ok(script.includes('"ISC"'));
  assert.ok(script.includes("tablerGlyphs.length"));
  assert.ok(!script.includes("186486334"));
  assert.ok(!script.includes("167c435ef271668a8c9e4a1d0a20f791ddffb9e502f8316b04774dfc80e4f452"));
  assert.ok(!script.includes("reassemble-full-icon-library"));
  assert.match(library, /tablerIconCatalogue/);
  assert.match(library, /TABLER_PROCESS_ICON_LIBRARY/);
  assert.match(library, /LUCIDE_PROCESS_ICON_LIBRARY/);
  assert.ok(library.includes('id:"tabler:"'));
  assert.ok(library.includes('id:"lucide:"'));
  assert.match(picker, /item\.tablerName/);
  assert.match(picker, /item\.lucideName/);
  assert.match(picker, /Tabler · MIT/);
  assert.match(picker, /Lucide · ISC/);
  assert.match(catalog, /BUNDLED_PROCESS_ICON_CATALOG/);
  assert.match(main, /@tabler\/icons-webfont\/dist\/tabler-icons\.min\.css/);
  assert.match(main, /@tabler\/icons-webfont\/dist\/tabler-icons-filled\.min\.css/);
  assert.doesNotMatch(packageJson.scripts.prebuild, /prepare:full-icon-library/);
  assert.doesNotMatch(packageJson.scripts.predev, /prepare:full-icon-library/);
  assert.doesNotMatch(packageJson.scripts["pretest:functional"], /prepare:full-icon-library/);
  assert.equal(packageJson.scripts["prepare:full-icon-library"], undefined);
  assert.match(packageJson.scripts.prebuild, /prepare:process-icon-library.*prepare:process-icon-atlas/);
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
