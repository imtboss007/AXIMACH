import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { findProcessArtwork } from "../src/processArtworkSearch.mjs";
import { classifyProcessArtworkKind } from "../src/processArtworkClassifier.mjs";

function commonsPage(title, license, artist = "Jane Example", description = "") {
  const slug = title.replaceAll(" ", "_");
  return {
    title: "File:" + title,
    imageinfo: [{
      thumburl: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/" + slug + "/640px-" + slug,
      descriptionurl: "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(title.replaceAll(" ", "_")),
      width: 1600,
      height: 900,
      extmetadata: {
        LicenseShortName: { value: license },
        LicenseUrl: { value: "https://creativecommons.org/licenses/by-sa/4.0/" },
        Artist: { value: "<span>" + artist + "</span>" },
        Description: { value: description }
      }
    }]
  };
}

test("generic milling and planomilling resolve to a milling-machine illustration", () => {
  assert.equal(classifyProcessArtworkKind("milling", "Milling"), "vmc");
  assert.equal(classifyProcessArtworkKind("plano milling", "Milling"), "vmc");
  assert.equal(classifyProcessArtworkKind("face milling", "Milling"), "faceMill");
  assert.equal(classifyProcessArtworkKind("end milling", "Milling"), "endMill");
});

test("Commons search selects a relevant commercially usable image and retains attribution", async () => {
  let requestedUrl = "";
  const pages = {
    1: commonsPage("Industrial surface grinding machine.jpg", "CC BY 4.0", "Alex Artist"),
    2: commonsPage("CNC milling machine in workshop.jpg", "CC BY-SA 4.0", "R. Photographer")
  };
  const result = await findProcessArtwork("Milling", "Machining", {
    fetchImpl: async url => {
      requestedUrl = String(url);
      return { ok: true, json: async () => ({ query: { pages } }) };
    }
  });

  assert.ok(result);
  assert.match(result.title, /milling machine/i);
  assert.match(result.imageUrl, /^https:\/\/upload\.wikimedia\.org\//);
  assert.match(result.sourcePageUrl, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
  assert.equal(result.artist, "R. Photographer");
  assert.equal(result.license, "CC BY-SA 4.0");
  assert.match(result.attribution, /R\. Photographer.*CC BY-SA 4\.0.*Wikimedia Commons/);
  const params = new URL(requestedUrl).searchParams;
  assert.equal(params.get("origin"), "*");
  assert.equal(params.get("gsrnamespace"), "6");
  assert.match(params.get("gsrsearch") || "", /Milling.*filetype:bitmap/i);
});

test("Commons search rejects non-commercial, no-derivatives and unlicensed images", async () => {
  const pages = {
    1: commonsPage("Milling machine noncommercial.jpg", "CC BY-NC 4.0"),
    2: commonsPage("Milling machine no derivatives.jpg", "CC BY-ND 4.0"),
    3: commonsPage("Milling machine rights unknown.jpg", "Unknown")
  };
  const result = await findProcessArtwork("Milling", "Machining", {
    fetchImpl: async () => ({ ok: true, json: async () => ({ query: { pages } }) })
  });
  assert.equal(result, null);
});

test("Commons search fails safely and leaves the built-in artwork available", async () => {
  const unavailable = await findProcessArtwork("Turning", "Machining", {
    fetchImpl: async () => ({ ok: false, json: async () => ({}) })
  });
  const rejected = await findProcessArtwork("Turning", "Machining", {
    fetchImpl: async () => { throw new Error("offline"); }
  });
  assert.equal(unavailable, null);
  assert.equal(rejected, null);
});

test("Process Directory keeps visible library actions and uses a compact responsive record grid", async () => {
  const css = await readFile(new URL("../src/master-directory-design.css", import.meta.url), "utf8");
  const workspace = await readFile(new URL("../src/SpecializedDirectoryWorkspace.tsx", import.meta.url), "utf8");
  const start = css.lastIndexOf("Process Directory — compact records");
  const end = css.indexOf("Factory Process-Cell Map", start);
  assert.ok(start >= 0 && end > start);
  const styles = css.slice(start, end);
  assert.match(styles, /process-library-actions \.compact-button[\s\S]*?color:#29434c!important/);
  assert.match(styles, /grid-template-columns:repeat\(auto-fit,minmax\(min\(100%,470px\),1fr\)\)!important/);
  assert.match(styles, /width:82px!important/);
  assert.match(workspace, /findProcessArtwork\(row\.processType,row\.category\)/);
  assert.match(workspace, /Add \/ change process logo/);
});


test("Factory Process-Cell Map keeps high-contrast headings and readable process-card typography under theme overrides", async () => {
  const css = await readFile(new URL("../src/master-directory-design.css", import.meta.url), "utf8");
  const start = css.lastIndexOf("Factory Process-Cell Map — keep heading contrast stable");
  assert.ok(start >= 0, "dedicated map contrast override must be present");
  const styles = css.slice(start);

  assert.match(styles, /\.app-shell\[data-theme\][\s\S]*?\.ax-factory-map-heading h2[\s\S]*?color:#f5faff!important/);
  assert.match(styles, /\.ax-factory-overline[\s\S]*?color:#a0e7f0!important/);
  assert.match(styles, /\.ax-factory-map-heading strong[\s\S]*?color:#dceaf2!important/);
  assert.match(styles, /\.ax-factory-graph-toolbar>div>strong[\s\S]*?color:#eef6fb!important/);
  assert.match(styles, /\.ax-factory-graph-cell-title[\s\S]*?font-size:18px!important/);
  assert.match(styles, /\.ax-factory-graph-node-machine>span>strong[\s\S]*?font-size:13px!important/);
  assert.match(styles, /\.ax-factory-graph-node-machine>span>small[\s\S]*?font-size:11px!important/);
});


test("Process Directory Add/Edit persists a selectable library icon or a custom uploaded image", async () => {
  const workspace = await readFile(new URL("../src/SpecializedDirectoryWorkspace.tsx", import.meta.url), "utf8");
  const model = await readFile(new URL("../src/manufacturingData.ts", import.meta.url), "utf8");
  const renderer = await readFile(new URL("../src/ProcessDirectoryArtwork.tsx", import.meta.url), "utf8");
  const iconStudio = await readFile(new URL("../src/IconStudio.tsx", import.meta.url), "utf8");
  const library = await readFile(new URL("../src/processIconLibrary.data.ts", import.meta.url), "utf8");
  const picker = await readFile(new URL("../src/ProcessIconLibrary.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../src/master-directory-design.css", import.meta.url), "utf8");

  assert.match(workspace, /<ProcessIconLibraryPicker/);
  assert.match(workspace, /Browse manufacturing icons/);
  assert.match(workspace, /type="file"/);
  assert.match(workspace, /image\\/webp/);
  assert.match(workspace, /handleProcessIconUpload/);
  assert.match(workspace, /iconLibraryId:processIconDirty/);
  assert.match(workspace, /customIconDataUrl:processIconDirty/);
  assert.match(workspace, /parsed\\.documentElement/);
  assert.match(model, /iconLibraryId\\?: string/);
  assert.match(model, /customIconDataUrl\\?: string/);
  assert.match(renderer, /definition\\?\.customIconDataUrl/);
  assert.match(renderer, /definition\\?\.iconLibraryId/);
  assert.match(iconStudio, /findProcessIconLibraryItemById/);
  assert.match(library, /Electroplating/);
  assert.match(library, /Painting \\(Liquid Coating\\)/);
  assert.match(library, /Quenching/);
  assert.match(library, /Laser Engraving \/ Marking/);
  assert.match(picker, /PROCESS_ICON_LIBRARY/);
  assert.match(picker, /Filter icon family|All icon families/);
  assert.match(css, /width:84px!important;min-width:84px!important;max-width:84px!important;height:80px!important/);
  assert.match(css, /process-icon-choice/);
});
