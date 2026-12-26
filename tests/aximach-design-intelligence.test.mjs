import assert from "node:assert/strict";
import test from "node:test";
import {
  CATALOGS,
  manufacturingRecommendations,
  parseCsv,
  searchCatalogs,
  summarizeCatalogs,
  reconcileInventoryCounts
} from "../scripts/aximach-design-intelligence.mjs";

test("CSV parser preserves commas, escaped quotes, line breaks and empty columns", () => {
  const source = 'Name,Description,Note\r\n"Chart, line","Line one\nLine two","A ""quoted"" phrase"\r\nPlain,,End\r\n';
  const parsed = parseCsv(source);
  assert.deepEqual(parsed.headers, ["Name", "Description", "Note"]);
  assert.equal(parsed.records.length, 2);
  assert.equal(parsed.records[0].Name, "Chart, line");
  assert.equal(parsed.records[0].Description, "Line one\nLine two");
  assert.equal(parsed.records[0].Note, 'A "quoted" phrase');
  assert.equal(parsed.records[1].Description, "");
});

test("vendored source catalogues match the upstream verified snapshot counts and expanded source register", async () => {
  const summary = await summarizeCatalogs();
  assert.deepEqual(
    summary.map(item => [item.name, item.records]),
    [
      ["reasoning", 194],
      ["ux", 141],
      ["styles", 89],
      ["motion", 20],
      ["charts", 25],
      ["colors", 194],
      ["typography", 74],
      ["reactPerformance", 44],
      ["appInterface", 32],
      ["react", 66],
      ["icons", 105],
      ["masterSpec", 521],
      ["sourceRegister", 224],
      ["recoveredTechniques", 441],
      ["recoveredAdoption", 441]
    ]
  );
  assert.ok(CATALOGS.reasoning.file.endsWith("ui-reasoning.csv"));
});

test("the original recovered 441-name component and effect catalogue is searchable with pinned source paths", async () => {
  const results = await searchCatalogs("AnimatedList", {
    catalogs: ["recoveredTechniques"],
    limit: 10
  });
  assert.ok(results.length > 0);
  assert.ok(results.some(item => item.record.name === "AnimatedList"));
  assert.ok(results.every(item => item.record.source_urls?.startsWith("https://github.com/")));
  assert.ok(results.some(item => /DavidHDev\/react-bits/.test(item.record.source_repositories)));
});

test("search returns evidence-bearing manufacturing-relevant recommendations", async () => {
  const results = await searchCatalogs("manufacturing quality inspection process map", {
    limit: 15
  });
  assert.ok(results.length > 0);
  assert.ok(results.every(item => item.record && item.catalog && item.score > 0));
  assert.ok(results.some(item => item.catalog === "reasoning" || item.catalog === "ux" || item.catalog === "charts"));
});

test("search can retrieve the original 521 user-supplied AXIMACH design and QA entries", async () => {
  const results = await searchCatalogs("visual hierarchy keyboard navigation reduced motion", {
    catalogs: ["masterSpec"],
    limit: 20
  });
  assert.ok(results.length > 0);
  assert.ok(results.every(item => item.catalog === "masterSpec"));
  assert.ok(results.some(item => /visual hierarchy|keyboard navigation|reduced.motion/i.test(item.record.source_entry)));
});

test("the 441-entry adoption matrix distinguishes implemented, existing, showcase and deferred patterns", async () => {
  const numberTicker = await searchCatalogs("number-ticker implemented reused existing", {
    catalogs: ["recoveredAdoption"], limit: 10
  });
  assert.ok(numberTicker.some(item => item.record.name === "number-ticker" &&
    item.record.review_status === "IMPLEMENTED_REUSED_EXISTING"));
  const modelViewer = await searchCatalogs("ModelViewer real CAD asset", {
    catalogs: ["recoveredAdoption"], limit: 10
  });
  assert.ok(modelViewer.some(item => item.record.name === "ModelViewer" &&
    item.record.review_status === "DEFER_REAL_CAD_ASSET"));
  const effects = await searchCatalogs("SplashCursor showcase only", {
    catalogs: ["recoveredAdoption"], limit: 10
  });
  assert.ok(effects.some(item => item.record.name === "SplashCursor" &&
    item.record.review_status === "SHOWCASE_ONLY"));
});

test("manufacturing shortlist spans the existing dashboard's relevant design domains", async () => {
  const results = await manufacturingRecommendations({ limit: 30 });
  const catalogs = new Set(results.map(item => item.catalog));
  assert.ok(results.length > 0);
  assert.ok(catalogs.size >= 3, "Manufacturing guidance should not collapse to a single catalogue.");
  assert.ok([...catalogs].every(name => Object.hasOwn(CATALOGS, name)));
});

test("unknown catalogues fail explicitly instead of silently falling back", async () => {
  await assert.rejects(
    () => searchCatalogs("dashboard", { catalogs: ["not-a-catalogue"] }),
    /Unknown catalogue/
  );
});

test("source inventories keep original A-K, PowerSync successors and new supplements distinct", async () => {
  const reconciliation = await reconcileInventoryCounts();
  assert.deepEqual(reconciliation.inventories, {
    masterSpecRecords: 521,
    uiUxProMaxRecords: 984,
    originalAtoKSourceRecords: 157,
    powerSyncSuccessorRows: 2,
    newSupplementalSourceRows: 65,
    supplementalSourceRows: 67,
    currentSourceRegisterRows: 224,
    recoveredTechniqueRecords: 441,
    recoveredAdoptionRecords: 441
  });
  assert.deepEqual(reconciliation.totals, {
    originalStructuredRecordCount: 2103,
    includingSupplementalSourceRows: 2170
  });
  assert.deepEqual(reconciliation.originalSourceStatuses, {
    REPO_FOUND_ONLY: 24, NOT_FOUND: 2, VERIFIED: 31, NOT_INVESTIGATED: 69,
    "DUPLICATE CAPABILITY": 29, NOT_VERIFIED_OFFICIAL: 2
  });
  assert.deepEqual(reconciliation.powerSyncSuccessorStatuses, {VERIFIED:2});
  assert.deepEqual(reconciliation.newSupplementalSourceStatuses, {REPO_FOUND_ONLY:64, VERIFIED:1});
  assert.deepEqual(reconciliation.currentSourceStatuses, {
    REPO_FOUND_ONLY: 88, NOT_FOUND: 2, VERIFIED: 34, NOT_INVESTIGATED: 69,
    "DUPLICATE CAPABILITY": 29, NOT_VERIFIED_OFFICIAL: 2
  });
  assert.deepEqual(reconciliation.powerSyncSuccessorSources.map(row => row.entryId), ["158","159"]);
  assert.ok(reconciliation.powerSyncSuccessorSources.every(row => row.status === "VERIFIED"));
  assert.deepEqual(reconciliation.newSupplementalSources.map(row => row.entryId),
    Array.from({length:65},(_,index)=>String(index+160)));
  assert.ok(reconciliation.newSupplementalSources.slice(0,64).every(row => row.status === "REPO_FOUND_ONLY"));
  assert.equal(reconciliation.newSupplementalSources.at(-1)?.entryId, "224");
  assert.equal(reconciliation.newSupplementalSources.at(-1)?.status, "VERIFIED");
  assert.deepEqual(reconciliation.supplementalSources.map(row => row.entryId),
    [...["158","159"],...Array.from({length:65},(_,index)=>String(index+160))]);
});
