import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const importer = read("../src/asterPrecisionExample.ts");
const app = read("../src/App.tsx");
const integration = read("../src/IntegrationHubWorkspace.tsx");
const model = read("../src/manufacturingData.ts");
const fixture = JSON.parse(read("../src/single-component-route-demo.json"));

const moduleIds = [
  "companies","customers","components","purchasing","vendors","transport-master","contact360",
  "process-master","planned-cost","vendor-capability","inventory","production","route-flow",
  "manufacturing-universe","dispatch","quality","costing","communications","reports","ai-insights",
  "export","integrations"
];
const canonicalCollections = [
  "companies","customers","prospects","factories","machines","toolingAssets","fixtureAssets",
  "resourceUsageEvents","maintenancePlans","maintenanceWorkOrders","machineDowntime","purchaseOrders",
  "components","vendors","operations","quotations","materials","componentParts","materialCostEntries",
  "bomLines","materialProcessLinks","materialConsumptions","inventoryTransactions","contactProfiles",
  "processDefinitions","plannedCosts","transportRoutes","transportLegs","paymentTransactions",
  "inspectionMeasurements","supplierInvoices","supplierPayments","supplierFinanceApprovals",
  "supplierPaymentAllocations","routeRelationships","followUpAssignments"
];

function coverageEntries() {
  const block = importer.match(/export const ASTER_EXAMPLE_MODULE_COVERAGE = \{([\s\S]*?)\n\} as const;/)?.[1] || "";
  const entries = [...block.matchAll(/^\s{2}(?:"([^"]+)"|([a-z][\w-]*)):\s*\[([^\]]*)\],?$/gm)];
  return entries.map(match => ({
    moduleId: match[1] || match[2],
    collections: [...match[3].matchAll(/"([^"]+)"/g)].map(item => item[1])
  }));
}
function importedReturnBlock() {
  const start = importer.indexOf("export function importAsterPrecisionExample");
  const returnStart = importer.indexOf("return {", start);
  const returnEnd = importer.indexOf("\n  };", returnStart);
  return importer.slice(returnStart, returnEnd + 5);
}

test("one-company ASTER fixture covers all 22 AXIMACH modules plus the Process Map sub-workspace", () => {
  const entries = coverageEntries();
  const keys = new Set(entries.map(row => row.moduleId));
  for (const moduleId of moduleIds) assert.ok(keys.has(moduleId), "Missing demo module coverage: " + moduleId);
  assert.ok(keys.has("process-map"), "The Process Map sub-workspace must also use the same example.");
  assert.equal(entries.length, 23, "22 modules plus the Process Map sub-workspace must be listed.");
  for (const entry of entries) {
    assert.ok(entry.collections.length > 0, "Every module needs at least one seeded data collection: " + entry.moduleId);
    for (const collection of entry.collections) {
      assert.ok(canonicalCollections.includes(collection), "Unknown canonical ManufacturingData collection " + collection + " in " + entry.moduleId);
    }
  }
  assert.ok(app.includes("Object.keys(ASTER_EXAMPLE_MODULE_COVERAGE).map(moduleId"));
  assert.ok(app.includes("onSelectModule(moduleId,ASTER_EXAMPLE_CONTEXT)"), "Every module shortcut must open the selected sample scope explicitly.");
});

test("all canonical ManufacturingData collections used by the example are imported into the shared store", () => {
  for (const collection of canonicalCollections) {
    assert.ok(model.includes(collection + ":"), "ManufacturingData type is missing " + collection);
    // Purchase orders are merged through the idempotent mergeOrders variable above;
    // all other canonical collections are returned through their inline mergeById call.
    const imported = collection === "purchaseOrders"
      ? importer.includes("const mergeOrders = mergeById(current.purchaseOrders") && importer.includes("purchaseOrders: mergeOrders")
      : importer.includes(collection + ": mergeById(current." + collection);
    assert.ok(imported, "The removable ASTER example does not seed canonical collection " + collection);
  }
  assert.ok(importer.includes("purchaseOrders: mergeOrders"), "The one synthetic PO must be imported idempotently.");
  assert.ok(importer.includes("export function archiveAsterPrecisionExample"), "The shared demo must have a reversible archive operation.");
  assert.ok(importer.includes("Object.entries(current)"), "The archive operation must visit all shared data collections.");
  assert.ok(importer.includes("row.id?.startsWith(ASTER_EXAMPLE_PREFIX)"), "Only ASTER namespaced rows may be archived.");
});

test("the example remains one company, one purchase order, one PO line and one finished component", () => {
  assert.equal(fixture.expected.companyCount, 1);
  assert.equal(fixture.expected.purchaseOrderCount, 1);
  assert.equal(fixture.expected.poLineCount, 1);
  assert.equal(fixture.expected.componentCount, 1);
  assert.equal(fixture.operations.length, 37);
  assert.equal(fixture.materials.length, 7);
  assert.equal(fixture.bomLines.length, 8);
  assert.equal(fixture.materialProcessLinks.length, 8);
  assert.equal(fixture.transportLegs.length, 15);
  assert.ok(importer.includes("id:componentPartIdForBom(row),companyId,componentId"),
    "Eight sub-parts must live under the single finished component.");
  assert.ok(importer.includes("poId, poLineId, componentId"),
    "Operations and transport legs must be scoped to the same PO line and finished component.");
});

test("all supplier, process, material and transport foreign keys resolve inside the nine-vendor example", () => {
  const vendorIds = new Set(fixture.vendors.map(row => row.id));
  assert.equal(vendorIds.size, 9);
  for (const material of fixture.materials) assert.ok(vendorIds.has(material.preferredVendorId), "Unknown source material vendor " + material.preferredVendorId);
  for (const route of fixture.transportRoutes) assert.ok(vendorIds.has(route.vendorId), "Unknown route vendor " + route.vendorId);
  for (const leg of fixture.transportLegs) {
    assert.ok(vendorIds.has(leg.vendorId), "Unknown transport-leg vendor " + leg.vendorId);
    assert.ok(fixture.transportRoutes.some(route => route.id === leg.routeId), "Transport leg has an orphan route: " + leg.id);
  }
  const bomIds = new Set(fixture.bomLines.map(row => row.id));
  for (const leg of fixture.transportLegs) for (const materialEntryId of leg.sourceMaterialEntryIds || []) {
    assert.ok(bomIds.has(materialEntryId), "Transport material pickup must resolve to a BOM-backed entry: " + materialEntryId);
  }
  assert.ok(importer.includes("const vendorRows: VendorRecord[] = (source.vendors as any[]).map"),
    "Every supplier must become a real Vendor Directory row.");
  assert.ok(importer.includes("vendorIdForSource(row.preferredVendorId)"),
    "Material masters must point to their actual demo supplier.");
  assert.ok(importer.includes("vendorIdForSource(row.vendorId)"),
    "Transport routes must point to their actual demo supplier.");
  assert.ok(importer.includes("vendorId:vendorIdForSource(vendorSourceIdForOperation(row))"),
    "Every process operation must point to its assigned demo vendor.");
  assert.ok(importer.includes("vendorIds: linkedVendorIds"),
    "Process definitions must retain many-to-many vendor capability links.");
});

test("all route relationship types and material / transport links survive as explicit shared records", () => {
  const types = ["main","alternate","rework","dependency","parallel","merge","split","follow-on","feedback","conditional","successor","material","transport"];
  for (const type of types) {
    assert.ok(fixture.edges.some(edge => edge.type === type), "Fixture is missing " + type);
  }
  for (const type of types) assert.ok(importer.includes('"' + type + '"') || importer.includes(type + '"'),
    "Importer does not preserve relationship type " + type);
  assert.ok(importer.includes("materialLinks: MaterialProcessLinkRecord[]"));
  assert.ok(importer.includes("routeRelationships: mergeById(current.routeRelationships"));
  assert.ok(importer.includes("sourceOperationIds:"));
  assert.ok(importer.includes("targetOperationIds:"));
  assert.ok(importer.includes("sourceMaterialEntryIds:"));
  const rawCarrier = fixture.transportLegs.find(row => row.id === "demo-leg-weldment-raw");
  assert.deepEqual(rawCarrier.sourceMaterialEntryIds, ["demo-bom-weldment-ribs","demo-bom-weldment-webs"]);
  const transportMapper = importer.slice(importer.indexOf("const transportLegRows"), importer.indexOf("const relationshipTypes"));
  assert.ok(transportMapper.includes("Array.isArray(row.sourceMaterialEntryIds) ? row.sourceMaterialEntryIds : []"));
  assert.ok(!transportMapper.includes("demo-leg-weldment-raw"), "Raw mill material pickups must be explicit fixture data, not importer special cases.");
  assert.ok(importer.includes('id("MATERIAL-ENTRY", materialEntryId)'));
});

test("ASTER sample seeds only on a clean first install while module shortcuts remain explicitly scoped", () => {
  assert.ok(app.includes('const ASTER_FIRST_INSTALL_MARKER = "aximach.aster-example.first-install.v1"'));
  assert.ok(app.includes("seedAsterExampleForFirstInstall()"));
  assert.ok(app.includes("const hasExistingRecords"), "Existing user records must be detected before seeding.");
  assert.ok(app.includes("!row.id.startsWith(ASTER_EXAMPLE_PREFIX)"));
  assert.ok(app.includes("if (!hasExistingRecords)"), "An empty canonical store must still receive the first-install example.");
  assert.ok(!app.includes("!hasCanonicalStore && !hasExistingRecords"), "The mere presence of an empty canonical store must not suppress first-install seeding.");
  assert.ok(app.includes("storage.setItem(MANUFACTURING_DATA_KEY, JSON.stringify(seeded))"), "The example must be persisted in the shared data store.");
  assert.ok(app.includes('storage.setItem(ASTER_FIRST_INSTALL_MARKER, "done")'), "The one-time marker must prevent reseeding after removal.");
  assert.ok(app.includes("archiveAsterPrecisionExample(current)"), "The example must remain removable.");
  assert.ok(app.includes("ASTER_EXAMPLE_CONTEXT"));
  assert.ok(app.includes("onSelectModule(moduleId,ASTER_EXAMPLE_CONTEXT)"));
  assert.ok(app.includes("setModuleContext(context ?? {});"));
  assert.ok(!app.includes("activeDemoRecordCount"));
  assert.doesNotMatch(app,/className="status-ribbon"/);
  assert.ok(integration.includes("initialContext?:IntegrationDemoContext"));
  assert.ok(integration.includes("aster-integration-demo-context"));
  assert.ok(integration.includes("This area is a connector catalogue"));
});

 
test("every ASTER supplier has one namespaced Contact 360 record and every follow-up references a real contact", () => {
  assert.ok(importer.includes('(source.vendors as any[]).map(row=>({'));
  assert.ok(importer.includes('linkedType:"vendor" as const,linkedId:vendorIdForSource(row.id)'));
  assert.ok(importer.includes('const vendorContact=(sourceVendorId:string):ContactProfileRecord=>'));
  assert.ok(importer.includes('if(!contact)throw new Error("ASTER example is missing the synthetic Contact 360 record'));
  assert.ok(importer.includes('vendorContact("demo-vendor-rawmill")'));
  assert.ok(importer.includes('vendorContact("demo-vendor-ndt")'));
  assert.ok(importer.includes('vendorContact("demo-vendor-laser-a")'));
  assert.ok(importer.includes("followUpAssignments: mergeById(current.followUpAssignments"));
  assert.ok(importer.includes("contactProfiles: mergeById(current.contactProfiles"));
});
