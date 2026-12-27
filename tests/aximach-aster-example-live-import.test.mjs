import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const fixture = JSON.parse(read("../src/single-component-route-demo.json"));
const importer = read("../src/asterPrecisionExample.ts");
const route = read("../src/RouteFlowWorkspace.tsx");
const app = read("../src/App.tsx");
const androidProbe = read("../scripts/aximach-android-webview-probe.mjs");
const iconSource = read("../src/MechanicalOperationIcon.tsx");
const iconStudio = read("../src/IconStudio.tsx");
const componentMaster = read("../src/ManufacturingMasterWorkspace.tsx");
const processMap = read("../src/LinkedProcessWorkspace.tsx");
const costing = read("../src/LinkedCostingWorkspace.tsx");
const partCosting = read("../src/PartMaterialCostingPanel.tsx");
const payables = read("../src/SupplierAccountsPayablePanel.tsx");
const inventory = read("../src/InventoryWorkspace.tsx");
const materialCatalogue = read("../src/materialCatalogue.ts");

const routeTypes = ["main","alternate","rework","dependency","parallel","merge","split","follow-on","feedback","conditional","successor"];

test("ASTER fixture auto-seeds on a clean first install and remains manageable through Data Exchange", () => {
  assert.ok(importer.includes('import fixture from "./single-component-route-demo.json"'));
  assert.ok(importer.includes("export function importAsterPrecisionExample(current: ManufacturingData)"));
  assert.ok(importer.includes("companies: mergeById(current.companies"));
  assert.ok(importer.includes("purchaseOrders: mergeOrders"));
  assert.ok(importer.includes("components: mergeById(current.components"));
  assert.ok(importer.includes("operations: mergeById(current.operations"));
  assert.ok(importer.includes("transportLegs: mergeById(current.transportLegs"));
  assert.ok(importer.includes("routeRelationships: mergeById(current.routeRelationships"));
  assert.ok(app.includes("seedAsterExampleForFirstInstall()"));
  assert.ok(app.includes('const ASTER_FIRST_INSTALL_MARKER = "aximach.aster-example.first-install.v1"'));
  assert.ok(app.includes("const hasExistingRecords"));
  assert.ok(app.includes('!row.id.startsWith("DEMO-")'));
  assert.ok(app.includes("!row.id.startsWith(ASTER_EXAMPLE_PREFIX)"));
  assert.ok(app.includes("if (!hasExistingRecords)"));
  assert.ok(!app.includes("!hasCanonicalStore && !hasExistingRecords"), "An empty canonical store must not block first-install seeding.");
  assert.ok(app.includes("storage.setItem(MANUFACTURING_DATA_KEY, JSON.stringify(seeded))"));
  assert.ok(app.includes('storage.getItem(ASTER_FIRST_INSTALL_MARKER) === "done"'));
  assert.ok(app.includes("Load ASTER example into data"));
  assert.ok(app.includes("Remove ASTER example"));
  assert.ok(app.includes("EXAMPLE STORED IN DATA"));
  assert.ok(!app.includes('className="status-ribbon"'), "ASTER status must not be injected into every module shell.");
  assert.ok(app.includes("ASTER_EXAMPLE_CONTEXT"), "Data Exchange shortcuts retain an explicit sample scope.");
  assert.ok(app.includes("onClick={()=>onSelectModule(moduleId,ASTER_EXAMPLE_CONTEXT)}"), "Demo scope is opened only from an explicit Data Exchange shortcut.");
  assert.ok(app.includes("setModuleContext(context ?? {});"), "Ordinary navigation must not auto-select the synthetic example.");
  assert.ok(!app.includes("activeDemoRecordCount"), "The app shell must not track or display an app-wide demo banner.");
  assert.ok(androidProbe.includes('"automatic first-install ASTER example records"'));
  assert.ok(!androidProbe.includes('if(!hasAutomaticSample)await clickButtonContaining("Load ASTER example into data")'),
    "Android acceptance must not manually load the fixture and hide a broken automatic first-install seed.");
  assert.ok(app.includes("archiveAsterPrecisionExample(current)"), "The auto-loaded sample must remain removable.");
  assert.ok(!route.includes("importAsterPrecisionExample"), "Route Flow must not own a separate demo loader.");
});

test("ASTER example is visible in regular company, PO and component selectors without replacing real records", () => {
  assert.ok(route.includes('companies.map(row=><option key={row.id} value={row.id}>{row.name}</option>)'));
  assert.ok(route.includes('companyOrders.map(row=><option key={row.id} value={row.id}>{row.number}</option>)'));
  assert.ok(route.includes("lineOptions.map(row=>"));
  assert.ok(importer.includes("const mergeById ="));
  assert.ok(importer.includes("rows.set(row.id, row)"));
  assert.ok(importer.includes("...current, updatedAt"));
  assert.ok(app.includes("importAsterPrecisionExample(current)"));
  assert.ok(app.includes("Load ASTER example into data"));
  assert.ok(app.includes('onClick={()=>onSelectModule(moduleId,ASTER_EXAMPLE_CONTEXT)}'));
});

test("live-import dataset preserves the one-company / one-PO / one-component scope and all required detail", () => {
  assert.equal(fixture.company.name, "ASTER Precision Works");
  assert.equal(fixture.operations.length, 37);
  assert.equal(new Set(fixture.operations.map(row => row.category)).size, 18);
  assert.equal(fixture.transportLegs.length, 15);
  assert.equal(fixture.expected.companyCount, 1);
  assert.equal(fixture.expected.purchaseOrderCount, 1);
  assert.equal(fixture.expected.componentCount, 1);
  for (const type of routeTypes) assert.ok(importer.includes('"' + type + '"'), "importer must persist relationship type " + type);
  const validSourceOperations = new Set(fixture.operations.map(row => row.id));
  const importedEdges = fixture.edges.filter(edge => routeTypes.includes(edge.type) && validSourceOperations.has(edge.source) && validSourceOperations.has(edge.target));
  for (const edge of importedEdges) assert.ok(validSourceOperations.has(edge.source) && validSourceOperations.has(edge.target));
  assert.ok(importer.includes('type: "split"'));
  assert.ok(importer.includes('type: "parallel"'));
  assert.ok(importer.includes('type: "merge"'));
});

test("ASTER live import preserves every multi-source, multi-drop and material-entry transport endpoint", () => {
  const operationIds = new Set(fixture.operations.map(row => row.id));
  const multiPickup = fixture.transportLegs.filter(leg => (leg.sourceOperationIds || []).length > 1);
  const multiDrop = fixture.transportLegs.filter(leg => (leg.targetOperationIds || []).length > 1);
  assert.ok(multiPickup.length > 0, "fixture must include a transport leg with multiple pickup operations");
  assert.ok(multiDrop.length > 0, "fixture must include a transport leg with multiple receiving operations");
  for (const leg of fixture.transportLegs) {
    for (const id of [...(leg.sourceOperationIds || []), ...(leg.targetOperationIds || [])]) {
      assert.ok(operationIds.has(id), "every array endpoint must resolve to an operation in the same PO component: " + id);
    }
  }
  const mapper = importer.slice(importer.indexOf("const transportLegRows"), importer.indexOf("const relationshipTypes"));
  assert.ok(mapper.includes("sourceOperationIds:"), "import must persist multi-pickup operation IDs");
  assert.ok(mapper.includes("targetOperationIds:"), "import must persist multi-drop operation IDs");
  assert.ok(mapper.includes("sourceMaterialEntryIds:"), "import must persist material-entry pickup IDs");
  assert.ok(mapper.includes("materialEntryId:"), "import must preserve the legacy material-entry ID");
  assert.ok(mapper.includes(".map(operationId)"), "operation endpoint arrays must be remapped into the ASTER ID namespace");
  assert.ok(mapper.includes('id("MATERIAL-ENTRY", materialEntryId)'), "material-entry IDs must be remapped into the ASTER namespace");
});

test("all 37 process operations remain reachable through the full material, transport, branch and merge graph", () => {
  const operations = fixture.operations;
  const nodeIds = new Set(fixture.nodes.map(row => row.id));
  const adjacency = new Map(fixture.nodes.map(row => [row.id, []]));
  for (const edge of fixture.edges) {
    assert.ok(nodeIds.has(edge.source) && nodeIds.has(edge.target), "every graph edge must resolve through its actual source and target nodes");
    adjacency.get(edge.source).push(edge.target);
    adjacency.get(edge.target).push(edge.source);
  }
  const visited = new Set();
  const pending = [operations[0].id];
  while (pending.length) {
    const current = pending.pop();
    if (visited.has(current)) continue;
    visited.add(current);
    pending.push(...(adjacency.get(current) || []));
  }
  const reachableOperations = operations.filter(row => visited.has(row.id));
  assert.equal(reachableOperations.length, 37, "all process operations must be reachable through actual BOM, transport and merge nodes");
});

test("the shared ASTER example includes removable machine, tooling, fixture, stock, quotation and contact records", () => {
  for (const field of [
    "machines: mergeById(current.machines",
    "toolingAssets: mergeById(current.toolingAssets",
    "fixtureAssets: mergeById(current.fixtureAssets",
    "inventoryTransactions: mergeById(current.inventoryTransactions",
    "quotations: mergeById(current.quotations",
    "contactProfiles: mergeById(current.contactProfiles"
  ]) assert.ok(importer.includes(field), "missing linked module data: " + field);
  assert.ok(importer.includes('id:demoMachineId'));
  assert.ok(importer.includes('compatibleMachineIds:[demoMachineId]'));
  assert.ok(importer.includes('machineId:/machin|mill|drill|boring|tap/i'));
  assert.ok(importer.includes('SYNTHETIC TEST STOCK ONLY'));
  assert.ok(importer.includes('SYNTHETIC QUOTATION FOR WORKFLOW TESTING'));
  assert.ok(importer.includes('contactProfileRows'));
  assert.ok(importer.includes("machineCount:1"));
  assert.ok(importer.includes("inventoryOpeningRows:materialRows.length"));
  assert.ok(importer.includes("quotationCount:3"));
  assert.ok(importer.includes("contactProfileCount:contactProfileRows.length"));
  assert.ok(importer.includes("materialConsumptionCount:materialConsumptionRows.length"));
  assert.ok(importer.includes("supplierPaymentRows"));
  assert.ok(importer.includes("supplierPaymentAllocationRows"));
  assert.ok(importer.includes("followUpAssignmentRows"));
  assert.ok(importer.includes("row.id?.startsWith(ASTER_EXAMPLE_PREFIX)"));
});


test("demo lifecycle controls are confined to Data Exchange Centre", () => {
  assert.ok(app.includes('aria-label="One-company linked ASTER example"'));
  assert.ok(app.includes("Load ASTER example into data"));
  assert.ok(app.includes("Remove ASTER example"));
  assert.ok(app.includes("ASTER synthetic example saved in AXIMACH data collections."));
  assert.doesNotMatch(app, /className="status-ribbon"/);
});

test("the logo catalogue uses distinct SVG drawings rather than palette variants", () => {
  const inventory = [...iconSource.matchAll(/\{glyph:"([^"]+)"/g)].map(match => match[1]);
  const rendered = [...iconSource.matchAll(/case "([^"]+)": return/g)].map(match => match[1]);
  assert.ok(inventory.length >= 90, "The manufacturing icon catalogue must contain the expanded set of unique symbols.");
  assert.equal(new Set(inventory).size, inventory.length, "One symbol glyph must not be duplicated as another logo.");
  assert.deepEqual([...new Set(rendered)].sort(), [...new Set(inventory)].sort(), "Every catalogue symbol must have its own SVG drawing.");
  assert.ok(iconStudio.includes("User-supplied process & operation illustrations"));
  assert.ok(iconStudio.includes("userProcessIcons"));
  assert.ok(iconStudio.includes("USER_PROCESS_ICON_CATALOG.filter(item=>!item.referenceOnly)"));
});


test("zero is blank-editable for unentered component, process, costing and supplier amounts", () => {
  assert.ok(componentMaster.includes('setComponentPriceInput(Number(row.salePrice)>0?String(row.salePrice):"")'));
  assert.ok(processMap.includes('type="text" inputMode="decimal" value={moneyDraftValue("ratePerPart",draft.ratePerPart)}'));
  assert.ok(processMap.includes('type="text" inputMode="decimal" value={moneyDraftValue("actualRatePerPart",draft.actualRatePerPart)}'));
  assert.ok(processMap.includes('type="text" inputMode="decimal" value={moneyDraftValue("processCostTotal",draft.processCostTotal)}'));
  assert.ok(costing.includes('type="text" inputMode="decimal" value={extraInputValue("materialRate",materialRate)}'));
  assert.ok(costing.includes('type="text" inputMode="decimal" value={extraInputValue("salePrice",sellingRate)}'));
  assert.ok(partCosting.includes('type="text" inputMode="decimal" value={materialRate}'));
  assert.ok(partCosting.includes('type="text" inputMode="decimal" value={cuttingRate}'));
  assert.ok(payables.includes('type="text" inputMode="decimal" value={invoiceSubtotal}'));
  assert.ok(payables.includes('type="text" inputMode="decimal" value={paymentAmount}'));
  assert.ok(payables.includes('invoiceTotal>0?invoiceTotal.toFixed(2):""'));
});

test("material catalogue keeps kg and piece stock units and grade-driven density in kg per cubic metre", () => {
  assert.ok(inventory.includes('label>Stock unit *'));
  assert.ok(inventory.includes('value="kg">Kilogram (kg)'));
  assert.ok(inventory.includes('value="piece">Piece / each'));
  assert.ok(inventory.includes('Density (kg/m³)'));
  assert.ok(inventory.includes('densityUnit:"kg/m3"'));
  assert.ok(inventory.includes('materialDensityReference(grade,materialDraft.materialType||"")'));
  assert.ok(materialCatalogue.includes('export function materialDensityReference(grade:string,materialType:string)'));
  assert.ok(materialCatalogue.includes('TYPICAL_DENSITY_BY_MATERIAL_TYPE_KG_M3'));
});


test("ASTER import preserves direct operation-level split and merge relationships for Route Flow",()=>{
  const directLinks=[
    ["op-001","op-002","aster-split-shaft"],
    ["op-001","op-007","aster-split-bracket"],
    ["op-001","op-011","aster-split-base"],
    ["op-001","op-014","aster-split-manifold"],
    ["op-006","op-020","aster-merge-shaft"],
    ["op-010","op-020","aster-merge-bracket"],
    ["op-013","op-020","aster-merge-base"],
    ["op-019","op-020","aster-merge-manifold"]
  ];
  for(const [from,to,id] of directLinks){
    assert.ok(importer.includes('id: "'+id+'"'),"missing explicit operation relationship "+id);
    assert.ok(importer.includes('from: "'+from+'", to: "'+to+'"'),"missing saved operation endpoints "+from+" -> "+to);
  }
  assert.ok(importer.includes("const routeRelationships: RouteRelationshipRecord[] = edgeRows.map"),
    "operation-level edges must be persisted as route relationships, not left only in the read-only JSON drawing");
});

test("Data Exchange can refresh the reserved ASTER sample without disabling removal or changing real records",()=>{
  assert.ok(app.includes("const loadDemo = () =>"));
  assert.ok(app.includes("update(current => importAsterPrecisionExample(current))"));
  assert.ok(app.includes('demoLoaded?"Refresh ASTER example":"Load ASTER example into data"'));
  assert.ok(app.includes("Existing ASTER-EXAMPLE records only were updated"));
  assert.ok(app.includes("archiveAsterPrecisionExample(current)"));
  assert.ok(!app.includes('disabled={demoLoaded} onClick={loadDemo}'));
});
