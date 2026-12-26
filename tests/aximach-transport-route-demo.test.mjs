import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { parseTransportStopManifestText, serializeTransportStopManifest } from "../src/transportStops.mjs";

const fixture = JSON.parse(readFileSync(new URL("../src/single-component-route-demo.json", import.meta.url), "utf8"));

test("one component can carry multiple transport legs to different process steps and route branches", () => {
  assert.equal(fixture.synthetic, true);
  assert.equal(fixture.liveSeed, false);
  const operations = new Map(fixture.operations.map(row => [row.id, row]));
  const routes = new Map(fixture.transportRoutes.map(row => [row.id, row]));
  assert.equal(fixture.expected.companyCount,1);
  assert.equal(fixture.expected.purchaseOrderCount,1);
  assert.equal(fixture.expected.componentCount,1);
  assert.ok(fixture.transportLegs.length >= 8);
  assert.equal(fixture.operations.length,fixture.expected.operationCount);
  assert.equal(fixture.operations.every(row=>row.companyId===fixture.company.id&&row.componentId===fixture.component.id&&row.poLineId===fixture.component.poLineId),true);
  assert.equal(new Set(fixture.operations.map(row=>row.category)).size,fixture.expected.processCategoryCount);
  assert.ok(fixture.operations.every(row=>row.ratePerPartINR>0&&row.plannedCostINR===row.ratePerPartINR*row.quantity));
  assert.equal(new Set(fixture.transportLegs.map(row => row.companyId)).size, 1);
  assert.equal(new Set(fixture.transportLegs.map(row => row.poId)).size, 1);
  assert.equal(new Set(fixture.transportLegs.map(row => row.componentId)).size, 1);
  assert.equal(new Set(fixture.transportLegs.map(row => row.poLineId)).size, 1);
  assert.ok(new Set(fixture.transportLegs.map(row => row.anchorOperationId).filter(Boolean)).size >= 8);
  for (const leg of fixture.transportLegs) {
    assert.equal(leg.companyId, fixture.company.id);
    assert.equal(leg.componentId, fixture.component.id);
    assert.equal(leg.poId, fixture.purchaseOrder.id);
    assert.equal(leg.poLineId, fixture.component.poLineId);
    assert.ok(routes.has(leg.routeId), "each transport leg resolves a saved route ID");
    assert.equal(routes.get(leg.routeId).vendorId, leg.vendorId);
    if (leg.anchorOperationId) assert.ok(operations.has(leg.anchorOperationId), "each anchored leg resolves its exact operation ID");
  }
});

test("vehicle classes have individual visual identities and separate transport popups", () => {
  const visuals = readFileSync(new URL("../src/TransportVehicle.tsx", import.meta.url), "utf8");
  const directory = readFileSync(new URL("../src/TransportDirectoryWorkspace.tsx", import.meta.url), "utf8");
  const flow = readFileSync(new URL("../src/LinkedProcessWorkspace.tsx", import.meta.url), "utf8");
  const universe = readFileSync(new URL("../src/ProcessUniverse3D.tsx", import.meta.url), "utf8");
  for (const type of ["2-wheeler / Bike","3-wheeler / Auto rickshaw","Tempo / 3-wheeler goods carrier","Heavy-duty tempo","4-wheeler / Car","Mini truck","Lorry / goods truck","Heavy lorry","Heavy truck","Container truck","Trailer / tractor","Bus / staff vehicle"]) assert.ok(visuals.includes(type), "Missing vehicle option: "+type);
  assert.ok(visuals.includes("function VehicleSilhouette"), "Tempo, auto-rickshaw and lorry require dedicated vector silhouettes.");
  assert.ok(visuals.includes("heavy-tempo") && visuals.includes("three-wheeler") && visuals.includes("heavy-lorry"));
  assert.ok(visuals.includes("TransportLegMarker"));
  assert.ok(directory.includes("<VehicleBadge vehicleType={route.vehicleType}/>"));
  assert.ok(flow.includes("transportLegsAt(operation.id,\"before\")"));
  assert.ok(flow.includes("transportLegsAt(operation.id,\"after\")"));
  assert.ok(universe.includes('transportFor(operation.id,"before")'));
  assert.ok(universe.includes('transportFor(operation.id,"after")'));
});

test("route views fit smaller cards, expose portrait step navigation and support landscape fullscreen", () => {
  const css = readFileSync(new URL("../src/aximach-ui.css", import.meta.url), "utf8");
  const workspace = readFileSync(new URL("../src/LinkedProcessWorkspace.tsx", import.meta.url), "utf8");
  const universe = readFileSync(new URL("../src/ProcessUniverse3D.tsx", import.meta.url), "utf8");
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
  assert.match(css, /process-route-flow-track\{display:flex;align-items:stretch;flex-wrap:wrap/);
  assert.match(css, /\.process-route-index\{position:sticky/);
  assert.match(css, /\.linked-route-canvas:fullscreen/);
  assert.match(css, /\.process-universe-stage\{width:100% !important;min-width:0 !important/);
  // Device orientation is owned by the app module lifecycle, not the
  // map-only fullscreen control inside LinkedProcessWorkspace.
  assert.ok(app.includes('activeModuleId === "process-map"'));
  assert.ok(app.includes('activeModuleId === "route-flow"'));
  assert.ok(app.includes('activeModuleId === "manufacturing-universe"'));
  assert.ok(app.includes('requestDeviceOrientation(next ? "landscape-primary" : "portrait-primary")'), "Landscape is requested only from the explicit user-controlled workspace toggle.");
  assert.ok(workspace.includes("The app-level landscape lock remains active until Process Map is closed."));
  assert.ok(workspace.includes('className="process-route-index"'));
  assert.ok(universe.includes("process-universe-node-track"));
});

test("multi-route example is visible and interactive in both Process Map and Transport Directory without live writes", () => {
  const demo = readFileSync(new URL("../src/TransportRoutingDemo.tsx", import.meta.url), "utf8");
  const processMap = readFileSync(new URL("../src/LinkedProcessWorkspace.tsx", import.meta.url), "utf8");
  const directory = readFileSync(new URL("../src/TransportDirectoryWorkspace.tsx", import.meta.url), "utf8");
  const routeFlow = readFileSync(new URL("../src/RouteFlowWorkspace.tsx", import.meta.url), "utf8");
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
  assert.ok(processMap.includes("<TransportRoutingDemo onClose="));
  assert.ok(directory.includes("<TransportRoutingDemo onClose="));
  assert.ok(app.includes("importAsterPrecisionExample(current)"));
  assert.ok(app.includes("archiveAsterPrecisionExample(current)"));
  assert.ok(app.includes("Load ASTER example into data"));
  assert.ok(app.includes("Remove ASTER example"));
  assert.ok(!routeFlow.includes("importAsterPrecisionExample"));
  assert.ok(!routeFlow.includes("Load ASTER example into AXIMACH"));
  assert.ok(!routeFlow.includes("<TransportRoutingDemo onClose="), "Route Flow must use normal shared records instead of an isolated preview.");
  assert.ok(demo.includes("Next process step"));
  assert.ok(demo.includes("Activate alternate supplier route"));
  assert.ok(demo.includes("ProcessRateGraph"));
  assert.ok(demo.toLowerCase().includes("one-company one-component"));
  assert.ok(demo.includes("conditional rework cost"));
  assert.ok(demo.includes("./single-component-route-demo.json"));
  assert.ok(demo.toLowerCase().includes("no company, po, component, vendor, material, bom, operation, route, transport leg or inventory record is written to aximach."));
  assert.ok(demo.includes("TransportLegMarker"));
});

test("Module Universe cards remain compact and scroll within the viewport", () => {
  const styles = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.ok(styles.includes(".module-universe .universe-grid{grid-template-columns:repeat(auto-fill"));
  assert.ok(styles.includes(".module-universe .universe-card{min-height:76px"));
  assert.ok(styles.includes("orientation:landscape) and (max-height:600px"));
});

test("portrait operation navigation is available in Route Flow, node Process Map and Manufacturing Universe", () => {
  const workspace = readFileSync(new URL("../src/LinkedProcessWorkspace.tsx", import.meta.url), "utf8");
  const universe = readFileSync(new URL("../src/ProcessUniverse3D.tsx", import.meta.url), "utf8");
  const css = readFileSync(new URL("../src/aximach-ui.css", import.meta.url), "utf8");
  assert.ok(workspace.includes('className="process-route-index"'));
  assert.ok(workspace.includes('className="linked-process-index"'));
  assert.ok(universe.includes('className="process-universe-index"'));
  assert.match(css, /linked-node-scroll\{display:grid;grid-template-columns:42px minmax\(0,1fr\)/);
  assert.match(css, /process-universe-viewport\{display:grid;grid-template-columns:42px minmax\(0,1fr\)/);
});

test("Transport & Dispatch also displays the shared multi-route demo and vehicle-specific icon", () => {
  const dispatch = readFileSync(new URL("../src/OperationsWorkspaces.tsx", import.meta.url), "utf8");
  assert.ok(dispatch.includes("<TransportRoutingDemo onClose="));
  assert.ok(dispatch.includes("<VehicleBadge vehicleType={row.vehicle}/>"));
});

test("every supported vehicle category is displayed with a permanent visual identity", () => {
  const visuals = readFileSync(new URL("../src/TransportVehicle.tsx", import.meta.url), "utf8");
  const demo = readFileSync(new URL("../src/TransportRoutingDemo.tsx", import.meta.url), "utf8");
  assert.ok(visuals.includes('if(/heavy\\s*(?:duty\\s*)?tempo|tempo\\s*heavy/.test(value))'));
  assert.ok(demo.includes("{VEHICLE_TYPES.map(type=><VehicleBadge"));
  for (const type of ["2-wheeler","3-wheeler","4-wheeler","Light commercial vehicle","Mini truck","Heavy-duty tempo","Lorry / goods truck","Heavy lorry","Heavy truck","Container truck","Trailer / tractor","Bus / staff vehicle","Courier / delivery van"]) assert.ok(visuals.includes(type));
});

test("courier/delivery uses a van identity while bike and auto use their own types", () => {
  const visuals = readFileSync(new URL("../src/TransportVehicle.tsx", import.meta.url), "utf8");
  assert.ok(visuals.includes('courier|delivery\\s*van'));
  assert.ok(visuals.includes('color:"#299A70"'));
  assert.ok(visuals.includes('color:"#D49A2D"'));
  assert.ok(visuals.includes('color:"#16A6A0"'));
});


test("every transport category keeps a unique stable colour in Process Map, Route Flow and Manufacturing Universe", () => {
  const visuals = readFileSync(new URL("../src/TransportVehicle.tsx", import.meta.url), "utf8");
  const universe = readFileSync(new URL("../src/ProcessUniverse3D.tsx", import.meta.url), "utf8");
  const scene = readFileSync(new URL("../src/ProcessScene3D.tsx", import.meta.url), "utf8");
  const routeFlow = readFileSync(new URL("../src/RouteFlowWorkspace.tsx", import.meta.url), "utf8");
  const transportInspector = readFileSync(new URL("../src/TransportRecordInspector.tsx", import.meta.url), "utf8");
  const materialInspector = readFileSync(new URL("../src/MaterialTransportRecordInspector.tsx", import.meta.url), "utf8");
  const visualBlock = visuals.slice(visuals.indexOf("const VEHICLE_VISUALS"), visuals.indexOf("const FALLBACK_VEHICLE_VISUAL"));
  const colors = [...visualBlock.matchAll(/color:"(#[A-Fa-f0-9]+)"/g)].map(match => match[1]);
  const visualClasses = [...visualBlock.matchAll(/className:"([^"]+)"/g)].map(match => match[1]);
  assert.equal(colors.length, 21, "every canonical vehicle class must have an explicit colour");
  assert.equal(new Set(colors).size, 21, "every canonical vehicle class must have a distinct identity colour");
  assert.equal(visualClasses.length, 21, "every canonical vehicle class must have a distinct visual class");
  assert.equal(new Set(visualClasses).size, 21, "no canonical vehicle types may collapse to a generic visual class");
  assert.ok(universe.includes("<VehicleTypeIcon vehicleType={route.vehicle}"));
  assert.ok(universe.includes("<VehicleTypeIcon vehicleType={leg.vehicleType}"));
  assert.ok(scene.includes("<VehicleTypeIcon vehicleType={route.vehicle}"));
  assert.ok(scene.includes("<VehicleTypeIcon vehicleType={leg.vehicleType}"));
  assert.ok(routeFlow.includes("<VehicleTypeIcon vehicleType={vehicleType}"));
  assert.ok(transportInspector.includes("<VehicleTypeIcon vehicleType={leg.vehicleType}"));
  assert.ok(materialInspector.includes('<VehicleTypeIcon vehicleType={entry.transportVehicleType||""}'));
});

test("Manufacturing Universe does not render a material-entry transport leg twice", () => {
  const universe = readFileSync(new URL("../src/ProcessUniverse3D.tsx", import.meta.url), "utf8");
  assert.ok(universe.includes("transportDisplayAnchor(leg)===operationId"), "A multi-source transport marker must be anchored once to the first visible source, not duplicated at every pickup.");
  assert.ok(universe.includes("onSelectMaterialTransport"));
  assert.ok(universe.includes("onSelectTransportLeg"));
});


test("legacy transport legs without a PO-line ID remain visible only when the component has one unambiguous PO line", () => {
  const routeFlow = readFileSync(new URL("../src/RouteFlowWorkspace.tsx", import.meta.url), "utf8");
  const processMap = readFileSync(new URL("../src/LinkedProcessWorkspace.tsx", import.meta.url), "utf8");
  assert.ok(routeFlow.includes("(!leg.poLineId&&componentGlobalLineCount===1)"));
  assert.ok(processMap.includes("(!leg.poLineId&&selectedComponentLineCount===1)"));
  assert.ok(processMap.includes("(!leg.poLineId&&selectedComponentLineCount===1)||exportOperations.some"));
});

test("explicit transport destinations are shown in 2D route views and honoured across 3D branch geometry", () => {
  const routeFlow = readFileSync(new URL("../src/RouteFlowWorkspace.tsx", import.meta.url), "utf8");
  const processMap = readFileSync(new URL("../src/LinkedProcessWorkspace.tsx", import.meta.url), "utf8");
  const scene = readFileSync(new URL("../src/ProcessScene3D.tsx", import.meta.url), "utf8");
  assert.ok(routeFlow.includes("node.leg.targetOperationId"));
  assert.ok(routeFlow.includes("route-flow-transport-target"));
  assert.ok(processMap.includes('stripTargetNames.length>0&&<small className="process-route-flow-transport-target"'), "The route strip must display all explicit destinations, not only the legacy single target.");
  assert.ok(processMap.includes("stripTargetOperationIds.includes(toOperation.id)"), "The route strip must not draw an arrow to an unrelated next displayed process.");
  assert.ok(scene.includes("const branchRows=lineRows.filter"));
  assert.ok(scene.includes("const savedTargetIds=[...new Set(leg.targetOperationIds?.length?leg.targetOperationIds:(leg.targetOperationId?[leg.targetOperationId]:[]))]"));
  assert.ok(scene.includes("const targetOperations=savedTargetIds.length"));
});

test("Route Flow transport markers are compact vehicle-only icons; details stay in the popup", () => {
  const routeFlow = readFileSync(new URL("../src/RouteFlowWorkspace.tsx", import.meta.url), "utf8");
  const css = readFileSync(new URL("../src/aximach-ui.css", import.meta.url), "utf8");
  assert.ok(routeFlow.includes('!transport&&<small>{label||relationLabel(type)}</small>'));
  assert.ok(!routeFlow.includes('<small>{transport?(vehicleType||"TRANSPORT")'));
  assert.ok(routeFlow.includes('<VehicleTypeIcon vehicleType={vehicleType} size={17}/>'));
  assert.ok(routeFlow.includes('tripCount+" trip(s) · Open details"'));
  assert.ok(css.includes("width:27px;height:27px;padding:3px;border:1px solid #c9e0f5;border-radius:8px"));
});


test("Process Map relationship semantics survive inserted material and transport stages", () => {
  const processMap = readFileSync(new URL("../src/LinkedProcessWorkspace.tsx", import.meta.url), "utf8");
  assert.ok(processMap.includes("previousOperationByRouteNode[index]"));
  assert.ok(processMap.includes("nextOperationByRouteNode[index]"));
  assert.ok(processMap.includes("const savedRelationship=fromOperation&&toOperation?"));
});

test("explicit typed route relationships replace duplicate implicit 3D edges and survive material/transport routing", () => {
  const universe = readFileSync(new URL("../src/ProcessUniverse3D.tsx", import.meta.url), "utf8");
  const scene = readFileSync(new URL("../src/ProcessScene3D.tsx", import.meta.url), "utf8");
  assert.ok(universe.includes("explicitRelationshipPairs"));
  assert.ok(universe.includes("if (!explicitRelationshipPairs.has(pairId))"));
  assert.ok(universe.includes("validRouteRelationships"));
  assert.ok(scene.includes('!String(edge.id||"").startsWith("relationship-")&&replacedOperationEdges.has'));
});


test("multi-source and multi-drop transport endpoints persist as explicit scoped operation IDs", () => {
  const processMap = readFileSync(new URL("../src/LinkedProcessWorkspace.tsx", import.meta.url), "utf8");
  const operations = new Map(fixture.operations.map(row=>[row.id,row]));
  const crossBranch = fixture.transportLegs.find(leg=>leg.anchorOperationId && leg.targetOperationId &&
    operations.get(leg.anchorOperationId)?.branch !== operations.get(leg.targetOperationId)?.branch);
  assert.ok(crossBranch, "fixture must exercise a transport hand-off between main and alternate branches");
  assert.ok(operations.has(crossBranch.anchorOperationId), "legacy sending operation ID must resolve");
  assert.ok(operations.has(crossBranch.targetOperationId), "legacy receiving operation ID must resolve");
  const multiPickup=fixture.transportLegs.find(leg=>(leg.sourceOperationIds||[]).length>1);
  const multiDrop=fixture.transportLegs.find(leg=>(leg.targetOperationIds||[]).length>1);
  assert.ok(multiPickup&&multiDrop,"fixture must exercise multi-pickup and multi-drop movements");
  for(const id of [...multiPickup.sourceOperationIds,...multiDrop.targetOperationIds])assert.ok(operations.has(id),"every array endpoint must resolve");
  assert.ok(processMap.includes("setTransportSourceOperationIds(sourceIds)"));
  assert.ok(processMap.includes("setTransportTargetOperationIds(targetIds)"));
  assert.ok(processMap.includes('sourceOperationIds:effectivePlacement==="start"?[]:selectedSourceIds'));
  assert.ok(processMap.includes("targetOperationIds:selectedTargetIds"));
  assert.ok(processMap.includes('label="Sending process(es) · one or more"'));
  assert.ok(processMap.includes('label="Receiving process(es) · optional multi-drop"'));
  assert.ok(processMap.includes('Destinations are never inferred from display order.'));
});

test("Route Flow honours saved multi-source and multi-drop endpoints and never infers from visual order", () => {
  const routeFlow = readFileSync(new URL("../src/RouteFlowWorkspace.tsx", import.meta.url), "utf8");
  assert.ok(routeFlow.includes("leg.targetOperationIds?.length?leg.targetOperationIds:leg.targetOperationId?[leg.targetOperationId]:[]"));
  assert.ok(routeFlow.includes("leg.sourceOperationIds?.length?leg.sourceOperationIds:leg.anchorOperationId?[leg.anchorOperationId]:[]"));
  assert.ok(routeFlow.includes("leg.sourceMaterialEntryIds?.length?leg.sourceMaterialEntryIds:(leg.materialEntryId?[leg.materialEntryId]:[])"));
  assert.ok(!routeFlow.includes("inferredTarget"), "The next displayed operation is not a valid transport destination.");
  assert.ok(routeFlow.includes('deliveryTargets.forEach(operation=>addEdge(transportId,operation.id,"transport","transport-to:"+leg.id+":"+operation.id'), "Each saved receiver must get a carrier edge.");
  assert.ok(routeFlow.includes('sourceOperations.forEach(operation=>addEdge(operation.id,transportId,"transport","transport-from:"+leg.id+":"+operation.id'), "Each pickup process must connect to the carrier.");
  assert.ok(routeFlow.includes("transportWaypointsText.split("), "Ordered multi-vendor stops must persist on the leg.");
});

test("expanded demo covers direct laser-to-machining, vendor chains, part convergence, split, parallel inspection and re-merge",()=>{
  const operations=new Map(fixture.operations.map(row=>[row.id,row]));
  const links=fixture.materialProcessLinks;
  const sharedMaterialLines=fixture.bomLines.filter(row=>row.materialId==="demo-material-is2062-e350");
  assert.equal(sharedMaterialLines.length,2,"one raw steel material grade should feed two distinct BOM sub-parts");
  assert.ok(links.some(row=>row.bomLineId==="demo-bom-weldment-ribs"&&row.operationId==="op-029"));
  assert.ok(links.some(row=>row.bomLineId==="demo-bom-weldment-webs"&&row.operationId==="op-031"));
  assert.equal(operations.get("op-029").branch,"Weldment ribs · direct-to-machining");
  assert.equal(operations.get("op-030").branch,"Weldment ribs · direct-to-machining");
  assert.ok(fixture.edges.some(edge=>edge.source==="op-029"&&edge.target==="transport-weldment-multi"));
  assert.ok(fixture.edges.some(edge=>edge.source==="transport-weldment-multi"&&edge.target==="op-030"));
  assert.ok(fixture.edges.some(edge=>edge.source==="transport-weldment-multi"&&edge.target==="op-032"));
  assert.ok(fixture.edges.some(edge=>edge.source==="op-028"&&edge.target==="op-033"&&edge.type==="merge"));
  assert.ok(fixture.edges.some(edge=>edge.source==="transport-weldment-return"&&edge.target==="op-033"&&edge.type==="merge"));
  assert.ok(fixture.edges.some(edge=>edge.source==="op-033"&&edge.target==="op-034"&&edge.type==="split"));
  assert.ok(fixture.edges.some(edge=>edge.source==="op-033"&&edge.target==="op-036"&&edge.type==="parallel"));
  assert.ok(fixture.edges.some(edge=>edge.source==="op-035"&&edge.target==="op-037"&&edge.type==="merge"));
  assert.ok(fixture.edges.some(edge=>edge.source==="transport-ndt-release"&&edge.target==="op-037"));
  assert.ok(fixture.edges.some(edge=>edge.source==="op-037"&&edge.target==="op-020"));
  assert.ok(fixture.transportLegs.every(leg=>Array.isArray(leg.waypoints)));
  assert.ok(fixture.transportLegs.find(leg=>leg.id==="demo-leg-weldment-multi").waypoints.length>=3);
  assert.equal(fixture.expected.graphNodeCount,fixture.nodes.length);
  assert.equal(fixture.expected.graphEdgeCount,fixture.edges.length);
  assert.equal(fixture.expected.operationCount,fixture.operations.length);
  assert.equal(fixture.expected.transportLegNodeCount,fixture.transportLegs.length);
});

test("single-component route graph uses a compact multi-lane layout sized for readable zoom and mobile pan",()=>{
  const graph=readFileSync(new URL("../src/SingleComponentRouteGraphDemo.tsx",import.meta.url),"utf8");
  const css=readFileSync(new URL("../src/aximach-ui.css",import.meta.url),"utf8");
  assert.ok(graph.includes("style:{width:200}"));
  assert.ok(graph.includes("row.x+100,y:row.y+70"));
  assert.ok(css.includes(".single-component-route-demo-canvas{height:1020px!important;min-height:900px!important}"));
  assert.ok(css.includes("width:1120px!important;max-width:none!important;height:900px!important"));
});


test("all 21 transport types are visible in the searchable icon picker in every route-creation surface", () => {
  const visuals = readFileSync(new URL("../src/TransportVehicle.tsx", import.meta.url), "utf8");
  const picker = readFileSync(new URL("../src/VehicleTypePicker.tsx", import.meta.url), "utf8");
  const directory = readFileSync(new URL("../src/TransportDirectoryWorkspace.tsx", import.meta.url), "utf8");
  const routeFlow = readFileSync(new URL("../src/RouteFlowWorkspace.tsx", import.meta.url), "utf8");
  const processMap = readFileSync(new URL("../src/LinkedProcessWorkspace.tsx", import.meta.url), "utf8");
  const optionBlock = visuals.match(/export const VEHICLE_TYPES = \[([\s\S]*?)\] as const;/)?.[1] || "";
  const categories = [...optionBlock.matchAll(/"([^"]+)"/g)].map(match => match[1]);
  assert.equal(categories.length, 21, "the canonical catalogue must expose all 21 requested transport types");
  assert.ok(picker.includes("...VEHICLE_TYPES"), "the selector must always include all canonical vehicle types");
  assert.ok(picker.includes("<VehicleIcon vehicleType={item} size={22}/>"), "each option must render its own vehicle icon");
  assert.ok(picker.includes("matches.map(item =>"), "the full catalogue must be searchable and rendered as options");
  assert.ok(directory.includes('<VehicleTypePicker id="transport-route-vehicle"'), "Transport Directory must use the icon picker");
  assert.ok(routeFlow.includes('<VehicleTypePicker id="route-flow-vehicle-type"'), "Route Flow transport-leg creation must use the icon picker");
  assert.ok(processMap.includes('<VehicleTypePicker id="process-transport-vehicle-type"'), "Process Map route creation must use the icon picker");
  for (const category of categories) assert.ok(visuals.includes('"' + category + '"'), "Missing catalogue item: " + category);
});


test("one shared vehicle marker exposes every pickup/drop endpoint across Route Flow, Process Map, Universe and 3D overlay",()=>{
  const leg=fixture.transportLegs.find(row=>row.id==="demo-leg-weldment-multi");
  assert.deepEqual(leg.sourceOperationIds,["op-029","op-031"]);
  assert.deepEqual(leg.targetOperationIds,["op-030","op-032"]);
  const routeFlow=readFileSync(new URL("../src/RouteFlowWorkspace.tsx",import.meta.url),"utf8");
  const processMap=readFileSync(new URL("../src/LinkedProcessWorkspace.tsx",import.meta.url),"utf8");
  const universe=readFileSync(new URL("../src/ProcessUniverse3D.tsx",import.meta.url),"utf8");
  const scene=readFileSync(new URL("../src/ProcessScene3D.tsx",import.meta.url),"utf8");
  assert.ok(routeFlow.includes("pickupCount:node.kind===\"transport\"")&&routeFlow.includes("dropCount:node.kind===\"transport\""));
  assert.ok(processMap.includes("pickupCount:legSourceOperationIds.length+sourceMaterialIds.length,dropCount:legTargetOperationIds.length"));
  assert.ok(routeFlow.includes("ax-transport-endpoint-count")&&processMap.includes("ax-transport-endpoint-count"));
  assert.ok(universe.includes("transportDisplayAnchor(leg)===operationId")&&universe.includes("ax-transport-endpoint-count"));
  assert.ok(scene.includes("item.fromOperations.forEach(source=>")&&scene.includes("item.toOperations.forEach(target=>"));
  assert.ok(scene.includes("item.sourceMaterialPlacements.forEach(sourceMaterial=>"));
  assert.ok(scene.includes("ax-transport-endpoint-count"), "The 3D vehicle icon must expose multi-endpoint count without becoming a card.");
  for(const endpoint of [...leg.sourceOperationIds,...leg.targetOperationIds])assert.ok(fixture.operations.some(operation=>operation.id===endpoint),"Every transport endpoint must resolve: "+endpoint);
});


test("raw E350 mill carrier persists both weldment material pickups into the two cutting-vendor drops",()=>{
  const leg=fixture.transportLegs.find(row=>row.id==="demo-leg-weldment-raw");
  assert.deepEqual(leg.sourceMaterialEntryIds,["demo-bom-weldment-ribs","demo-bom-weldment-webs"]);
  assert.deepEqual(leg.targetOperationIds,["op-029","op-031"]);
  for(const materialEntryId of leg.sourceMaterialEntryIds)assert.ok(fixture.bomLines.some(row=>row.id===materialEntryId));
  for(const operationId of leg.targetOperationIds)assert.ok(fixture.operations.some(row=>row.id===operationId));
  const importer=readFileSync(new URL("../src/asterPrecisionExample.ts",import.meta.url),"utf8");
  const transportMapper=importer.slice(importer.indexOf("const transportLegRows"),importer.indexOf("const relationshipTypes"));
  assert.ok(transportMapper.includes("Array.isArray(row.sourceMaterialEntryIds) ? row.sourceMaterialEntryIds : []"));
  assert.ok(!transportMapper.includes("demo-leg-weldment-raw"),"The importer must not invent raw mill material pickups with a hidden per-leg special case.");
  const visuals=readFileSync(new URL("../src/TransportVehicle.tsx",import.meta.url),"utf8");
  assert.ok(visuals.includes("leg.sourceMaterialEntryIds?.length"));
  assert.ok(visuals.includes("ax-transport-endpoint-count"));
});


test("standalone route demo places one shared vehicle icon at the first pickup or receiving operation and lists every endpoint",()=>{
  const demo=readFileSync(new URL("../src/TransportRoutingDemo.tsx",import.meta.url),"utf8");
  const vehicle=readFileSync(new URL("../src/TransportVehicle.tsx",import.meta.url),"utf8");
  const multi=fixture.transportLegs.find(row=>row.id==="demo-leg-weldment-multi");
  assert.deepEqual(multi.sourceOperationIds,["op-029","op-031"]);
  assert.deepEqual(multi.targetOperationIds,["op-030","op-032"]);
  assert.ok(demo.includes("const transportDisplayAnchor="));
  assert.ok(demo.includes("sourceOperationIds(leg).find(id=>operations.some(operation=>operation.id===id))"));
  assert.ok(demo.includes("targetOperationIds(leg).find(id=>operations.some(operation=>operation.id===id))"));
  assert.ok(demo.includes("transportDisplayAnchor(leg)===operationId"), "A multi-source leg must render once rather than once in every pickup lane.");
  assert.ok(demo.includes("sourceMaterialIds.map(id=>demoFixture.bomLines.find"), "Material-only pickup legs must label their actual BOM sub-parts.");
  assert.ok(demo.includes("pickupLabels={pickups.length?pickups:")&&demo.includes("dropLabels={drops.length?drops:"), "Every pickup and delivery label must be passed into the marker popup.");
  assert.ok(vehicle.includes("data-transport-leg-id={leg.id}")&&vehicle.includes("ax-transport-endpoint-count"));
  assert.ok(vehicle.includes("Pickups: {pickupLabels.join")&&vehicle.includes("Drops: {dropLabels.join"));
  const raw=fixture.transportLegs.find(row=>row.id==="demo-leg-weldment-raw");
  assert.deepEqual(raw.sourceMaterialEntryIds,["demo-bom-weldment-ribs","demo-bom-weldment-webs"]);
  assert.deepEqual(raw.targetOperationIds,["op-029","op-031"]);
});


test("structured weldment carrier stops preserve per-part identity, quantities, sequence and handover state",()=>{
  const raw=fixture.transportLegs.find(row=>row.id==="demo-leg-weldment-raw");
  const multi=fixture.transportLegs.find(row=>row.id==="demo-leg-weldment-multi");
  const back=fixture.transportLegs.find(row=>row.id==="demo-leg-weldment-return");
  assert.equal(raw.stops.length,3);
  assert.deepEqual(raw.stops[0].items.map(item=>[item.materialEntryId,item.quantity,item.unit]),[
    ["demo-bom-weldment-ribs",378,"kg"],["demo-bom-weldment-webs",238.5,"kg"]
  ]);
  assert.equal(multi.stops.length,4);
  assert.deepEqual(multi.stops.map(stop=>[stop.action,stop.operationId,stop.items[0].componentPartId,stop.items[0].quantity,stop.items[0].unit]),[
    ["Pickup","op-029","demo-bom-weldment-ribs",250,"sets"],
    ["Pickup","op-031","demo-bom-weldment-webs",250,"sets"],
    ["Drop","op-030","demo-bom-weldment-ribs",250,"sets"],
    ["Drop","op-032","demo-bom-weldment-webs",250,"sets"]
  ]);
  assert.equal(back.stops.length,3);
  assert.equal(back.stops[2].items.length,2,"The factory return stop must receive two separately identified sub-parts.");
  const all=[...raw.stops,...multi.stops,...back.stops];
  assert.equal(all.length,10);
  assert.equal(all.reduce((n,stop)=>n+stop.items.length,0),12);
  for(const stop of all){
    assert.ok(stop.id&&Number.isInteger(stop.sequence)&&stop.location&&stop.status);
    assert.ok(!stop.vendorId||fixture.vendors.some(vendor=>vendor.id===stop.vendorId));
    assert.ok(!stop.operationId||fixture.operations.some(operation=>operation.id===stop.operationId));
    for(const item of stop.items){
      assert.ok(item.id&&item.quantity>=0&&item.unit);
      assert.ok(!item.materialEntryId||fixture.bomLines.some(line=>line.id===item.materialEntryId));
      assert.ok(!item.componentPartId||fixture.bomLines.some(line=>line.id===item.componentPartId));
    }
  }
  const importer=readFileSync(new URL("../src/asterPrecisionExample.ts",import.meta.url),"utf8");
  const mapping=importer.slice(importer.indexOf("const transportLegRows"),importer.indexOf("const relationshipTypes"));
  for(const token of ["stops: Array.isArray(row.stops)","TRANSPORT-STOP","TRANSPORT-STOP-ITEM","componentPartIdForBom","MATERIAL-ENTRY"])assert.ok(mapping.includes(token),"Stop importer mapping missing "+token);
  const parser=readFileSync(new URL("../src/transportStops.mjs",import.meta.url),"utf8");
  for(const token of ["sequence | action | location","handedOverQuantity","receivedQuantity","rejectedQuantity","payload type must be material-entry or component-part"])assert.ok(parser.includes(token),"Structured manifest parser missing "+token);
  assert.ok(importer.includes("transportStopCount:10,transportStopItemCount:12"));
});


test("transport stop manifest parser groups multiple payloads at one stop and validates custody quantity reconciliation",()=>{
  let idCounter=0;
  const makeId=prefix=>prefix+"-"+(++idCounter);
  const text=[
    "1 | Pickup | Raw mill | vendor-1 |  | material-entry | entry-rib | 10 | kg | Planned |  |  |  |  | ",
    "1 | Pickup | Raw mill | vendor-1 |  | material-entry | entry-web | 6 | kg | Planned |  |  |  |  | ",
    "2 | Drop | Laser vendor | vendor-2 | op-29 | material-entry | entry-rib | 10 | kg | Handed over | 8 | 7 | 1 | 2026-11-29T10:00:00.000Z | POD-001"
  ].join("\n");
  const parsed=parseTransportStopManifestText(text,makeId);
  assert.equal(parsed.error,undefined);
  assert.equal(parsed.stops.length,2,"two payload lines with the same sequence/action/location must form one stop");
  assert.equal(parsed.stops[0].items.length,2);
  assert.equal(parsed.stops[1].items[0].handedOverQuantity,8);
  assert.equal(parsed.stops[1].items[0].receivedQuantity,7);
  assert.equal(parsed.stops[1].items[0].rejectedQuantity,1);
  assert.equal(parsed.stops[1].handoverReference,"POD-001");
  const roundTrip=parseTransportStopManifestText(serializeTransportStopManifest(parsed.stops),makeId);
  assert.equal(roundTrip.error,undefined);
  assert.deepEqual(roundTrip.stops.map(stop=>[stop.sequence,stop.action,stop.location,stop.items.length]),[[1,"Pickup","Raw mill",2],[2,"Drop","Laser vendor",1]]);
  assert.deepEqual(roundTrip.stops.map(stop=>stop.id),parsed.stops.map(stop=>stop.id),"editing must preserve stop IDs");
  assert.deepEqual(roundTrip.stops.flatMap(stop=>stop.items.map(item=>item.id)),parsed.stops.flatMap(stop=>stop.items.map(item=>item.id)),"editing must preserve payload item IDs");

  const overHanded=parseTransportStopManifestText("1 | Drop | Vendor | v1 | op1 | component-part | part1 | 10 | pcs | Received | 8 | 7 | 2 |  | ",makeId);
  assert.match(overHanded.error,/received \+ rejected cannot exceed handed-over quantity/);
  const noHandover=parseTransportStopManifestText("1 | Drop | Vendor | v1 | op1 | component-part | part1 | 10 | pcs | Received |  | 7 | 0 |  | ",makeId);
  assert.match(noHandover.error,/record handed-over quantity before received \/ rejected quantities/);
  const malformed=parseTransportStopManifestText("1 | Pickup | Mill | v1",makeId);
  assert.match(malformed.error,/use 15 base columns plus optional stop\/item IDs/);
});


test("transport manifest rejects conflicting stop-level metadata for the same sequence",()=>{
  const manifest=[
    "1 | Pickup | Raw mill | vendor-1 |  | material-entry | entry-rib | 10 | kg | Planned |  |  |  |  |  | STOP-1 | ITEM-1",
    "1 | Pickup | Different mill | vendor-1 |  | material-entry | entry-web | 6 | kg | Planned |  |  |  |  |  | STOP-1 | ITEM-2"
  ].join("\n");
  const parsed=parseTransportStopManifestText(manifest,prefix=>prefix+"-conflict");
  assert.match(parsed.error,/stop sequence 1 conflicts with an earlier row/);
});


test("weldment return preserves a partial rib batch while the web/gusset sub-part completes independently",()=>{
  const leg=fixture.transportLegs.find(row=>row.id==="demo-leg-weldment-return");
  const pickupRibs=leg.stops[0].items.find(item=>item.componentPartId==="demo-bom-weldment-ribs");
  const pickupWebs=leg.stops[1].items.find(item=>item.componentPartId==="demo-bom-weldment-webs");
  const dropRibs=leg.stops[2].items.find(item=>item.componentPartId==="demo-bom-weldment-ribs");
  const dropWebs=leg.stops[2].items.find(item=>item.componentPartId==="demo-bom-weldment-webs");
  assert.equal(pickupRibs.quantity,250);assert.equal(pickupRibs.handedOverQuantity,80);
  assert.equal(dropRibs.quantity,250);assert.equal(dropRibs.handedOverQuantity,80);assert.equal(dropRibs.receivedQuantity,80);
  assert.equal(250-dropRibs.receivedQuantity,170,"170 rib sets remain with the vendor and must not be shown as factory-received.");
  assert.equal(pickupWebs.handedOverQuantity,250);assert.equal(dropWebs.receivedQuantity,250);
  assert.equal(leg.stops[2].status,"Partially received");
  assert.ok(dropRibs.notes.includes("170 sets remain at vendor"));
});


test("partial batch details expose not-handed-over and unreconciled quantities without treating them as received",()=>{
  const vehicle=readFileSync(new URL("../src/TransportVehicle.tsx",import.meta.url),"utf8");
  const inspector=readFileSync(new URL("../src/TransportRecordInspector.tsx",import.meta.url),"utf8");
  const rib=fixture.transportLegs.find(row=>row.id==="demo-leg-weldment-return").stops[2].items.find(item=>item.componentPartId==="demo-bom-weldment-ribs");
  assert.equal(rib.quantity-rib.handedOverQuantity,170);
  assert.equal(rib.handedOverQuantity-rib.receivedQuantity-rib.rejectedQuantity,0);
  assert.ok(vehicle.includes("not handed over "));
  assert.ok(vehicle.includes("unreconciled "));
  assert.ok(inspector.includes("Not handed over "));
  assert.ok(inspector.includes("Unreconciled "));
});


test("Transport route facts stay in the content column beside the select control",()=>{
  const visual=readFileSync(new URL("../src/master-directory-design.css",import.meta.url),"utf8");
  assert.ok(visual.includes(".transport-route-compact-main>.transport-route-compact-facts{"));
  assert.ok(visual.includes("grid-column:2!important;grid-row:2!important"));
  assert.ok(visual.includes("writing-mode:horizontal-tb!important"));
});
