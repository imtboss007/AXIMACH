import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("Route Flow React Flow graph draws all PO-line branches and persisted relationship links", () => {
  const flow = source("src/RouteFlowWorkspace.tsx");
  assert.match(flow, /const routeFlowGraph = useMemo\(/);
  assert.match(flow, /const graphSource:FlowNode\[\]=\[/);
  assert.match(flow, /const nodes:RouteFlowGraphNode\[\]=uniqueSource\.map\(/);
  for (const kind of ["operation", "material", "material-transport", "transport", "missing-material"]) {
    assert.ok(flow.includes('node.kind==="' + kind + '"'), "Route Flow graph must map " + kind + " stages.");
  }
  assert.ok(flow.includes("setEditingOperation(node.operation)"), "Operation node must retain its edit action.");
  assert.ok(flow.includes("setInspectedTransportId(node.leg.id)"), "Transport node must open its saved transport record.");
  assert.ok(flow.includes("setInspectedMaterialTransportId(node.entry.id)"), "Material inbound transport node must open its saved record.");
  assert.ok(flow.includes('relationships.filter(link=>link.status!=="Disabled")'), "Enabled and planned saved relationships must become graph edges.");
  assert.ok(flow.includes("addEdge(link.fromOperationId,link.toOperationId,link.relationshipType"), "Relationship edges must preserve their saved type.");
  assert.ok(flow.includes('testId="route-flow-shared-canvas"'));
  assert.ok(flow.includes('routeCanvasMode==="graph"'));
  assert.ok(flow.includes('useState<"cards"|"graph">("graph")'), "The branch-aware interactive graph is the default Route Flow view.");
});

test("Process Map cards use the measured React Flow node width and wrap long labels",()=>{
  const visual=source("src/aximach-visual-fixes.css");
  assert.ok(visual.includes(".process-map-graph-card{\n  box-sizing:border-box!important;\n  width:100%!important;"));
  assert.ok(visual.includes(".process-map-graph-card>strong,\n.process-map-graph-card>small"));
  assert.ok(visual.includes("-webkit-line-clamp:2"));
  assert.ok(visual.includes("-webkit-line-clamp:3"));
});

test("Process Map graph is scoped to the selected PO line and preserves branch, BOM and transport relationships", () => {
  const map = source("src/LinkedProcessWorkspace.tsx");
  assert.match(map, /const processMapGraph = useMemo\(/);
  assert.ok(map.includes('link.poId===poId&&link.poLineId===selectedLine?.id&&link.componentId===selectedLine?.componentId&&link.status!=="Disabled"'),
    "Saved route relationships must be restricted to the selected PO line and component.");
  assert.ok(map.includes("exportBranches.map"), "Each active route branch must receive its own graph lane.");
  assert.ok(map.includes('kind:"BRANCH ORIGIN REFERENCE · "'), "Out-of-scope branch parents must remain visible as reference nodes.");
  assert.ok(map.includes('kind:partRecord?"PART MATERIAL PROCUREMENT":"MATERIAL PROCUREMENT"'), "Whole-component and part-specific material allocations must appear as independent graph nodes.");
  assert.ok(map.includes('kind:"MATERIAL → PROCESS LINK"'), "BOM-to-process links must appear as independent graph nodes.");
  assert.ok(map.includes('kind:"TRANSPORT LEG"'), "Transport legs must appear as independent graph nodes.");
  assert.ok(map.includes('addEdge(sourceId,"operation:"+origin.branchRoot.id,relation,"branch-origin:"+origin.parent.id+":"+origin.branchRoot.id'), "Alternate/rework branch origin edges must be retained.");
  assert.ok(map.includes('targetOperationIds.forEach(operationId=>addEdge(id,"operation:"+operationId,"main","material-allocation:"+entry.id+":"+operationId'), "Unlinked whole-component allocations must feed each resolved process operation.");
  assert.ok(map.includes('addEdge(feedNode,id,inboundNode?"transport":"main","material-to-bom-link:"+link.id'), "Part-scoped materials must feed their BOM process-link nodes without bypassing saved inbound carriers.");
  assert.ok(map.includes('addEdge(source,target,"main","bom-link-edge:"+link.id'), "BOM-to-process edges must be retained.");
  assert.ok(map.includes('sourceMaterialNodeIds.forEach(sourceNodeId=>addEdge(sourceNodeId,id,"transport","transport-from-material:"+leg.id+":"+sourceNodeId'),
    "A carrier must accept multiple material allocation pickups.");
  assert.ok(map.includes('legSourceOperationIds.forEach(operationId=>addEdge("operation:"+operationId,id,"transport","transport-from-operation:"+leg.id+":"+operationId'),
    "A single vehicle may collect from multiple process outputs.");
  assert.ok(map.includes('linkedBomTargets.forEach(link=>addEdge(id,"bom-link:"+link.id,"transport","transport-to-bom-link:"+leg.id+":"+link.id'),
    "Material carried to a BOM consumer must pass through its saved BOM-to-process link.");
  assert.ok(map.includes('directLegTargetOperationIds.forEach(operationId=>addEdge(id,"operation:"+operationId,"transport","transport-to-operation:"+leg.id+":"+operationId'),
    "Only non-BOM receiver destinations should get direct carrier-to-process edges.");
  assert.ok(map.includes('if(carrierLegs.length)carrierLegs.forEach(leg=>addEdge("transport:"+leg.id,id,"transport","material-to-bom-link:"+link.id+":"+leg.id,"CARRIER TO BOM"))'),
    "Every saved carrier delivering a BOM material must feed the BOM link instead of drawing a parallel direct procurement path.");
  assert.ok(map.includes('data-testid="process-map-react-canvas"'));
  assert.ok(map.includes('testId="process-map-react-flow"'));
  assert.ok(map.includes('onAction:()=>{setSelectedOperationId(operation.id);setShowEditor(false);}'),
    "Process operation graph nodes must select the corresponding saved operation.");
  assert.ok(map.includes('setInspectedTransportId(leg.id)'), "Transport graph nodes must open their saved detail inspector.");
});

test("Manufacturing Universe graph retains cross-register record navigation and graph preference controls", () => {
  const graph = source("src/ManufacturingEcosystemGraph.tsx");
  assert.ok(graph.includes("getVisibleEcosystemNodes"));
  assert.ok(graph.includes("searchEcosystemNodes"));
  assert.ok(graph.includes("onNavigate(selected.moduleId,selected.context)"), "Selecting an ecosystem record must open its source module with record context.");
  assert.ok(graph.includes("ECOSYSTEM_FLOW_NODE_TYPES"));
  assert.ok(graph.includes("ECOSYSTEM_GRAPH_PREFERENCES_KEY") || graph.includes("GRAPH_PREFERENCES_KEY"));
  assert.ok(graph.includes('data-testid="ecosystem-flow-canvas"'));
});

test("Machine Register uses company and factory ownership and blocks orphaning active operations",()=>{
  const master=source("src/ManufacturingMasterWorkspace.tsx");
  const model=source("src/manufacturingData.ts");
  const scope=source("server/tenant-scope.mjs");
  assert.ok(model.includes("export type MachineRecord"));
  assert.ok(model.includes("machines: MachineRecord[]"));
  assert.ok(master.includes('tab === "machines" ? "Machine & Equipment Register"'));
  assert.ok(master.includes("const saveMachine = () =>"));
  assert.ok(master.includes("machineEditingId"));
  assert.ok(master.includes("Supported Process Directory definitions"));
  assert.ok(master.includes('collection==="factories"&&(machines.some(machine=>machine.factoryId===id)||toolingAssets.some(asset=>asset.factoryId===id)||fixtureAssets.some(asset=>asset.factoryId===id))'));
  assert.ok(master.includes('collection==="machines"&&data.operations.some(operation=>!operation.deletedAt&&operation.machineId===id)'));
  assert.ok(scope.includes('case "machines":'));
  assert.ok(scope.includes("factoryAllowed(row.factoryId)"));
  assert.ok(scope.includes("duplicateAssetCode"));
});

test("Process Map transport legs are compact, individually expandable records",()=>{
  const map=source("src/LinkedProcessWorkspace.tsx");
  const visual=source("src/aximach-visual-fixes.css");
  assert.ok(map.includes('className="component-transport-leg-item"'),"Each saved transport leg must have its own disclosure row.");
  assert.ok(map.includes('className="component-transport-leg-trigger"')&&map.includes('aria-expanded={expandedTransportLegId===leg.id}'),"Saved transport legs must use a controlled one-open accordion, not several native details panels.");
  assert.ok(visual.includes(".component-transport-map-strip>.component-transport-node-track"),"Phone transport entries must stack as individually spaced rows.");
  assert.ok(map.includes('<Truck size={16}/><span><strong>LEG '),"The compact trigger must show the vehicle, leg number and route.");
  assert.ok(map.includes('className="component-transport-leg-details"'),"Expanded rows must retain route, endpoint and cost details.");
  assert.ok(map.includes('onClick={()=>editTransportLeg(leg)}')&&map.includes('onClick={()=>archiveTransportLeg(leg)}'),"Edit and archive actions must remain available.");
  assert.ok(visual.includes(".component-transport-map-strip .component-transport-leg-trigger"),"Transport dropdown triggers must have consistent card styling.");
});

test("mobile shell removes the doubled page offset and dims the uncovered drawer area",()=>{
  const visual=source("src/aximach-visual-fixes.css");
  assert.ok(visual.includes(".app-shell:has(.linked-process-page) .page-content")&&visual.includes("left:0!important;right:0!important;top:calc(58px + env(safe-area-inset-top))!important;"),"Every phone module must use the full-width content region immediately below the command deck.");
  assert.ok(visual.includes("height:26px!important;min-height:26px!important;max-height:26px!important;"));
  assert.ok(visual.includes("width:142px!important;height:100px!important"),"The phone Process Map card must use the exact dimensions used by its collision layout.");
  assert.ok(visual.includes(".ax-full3d-label-content>.ax-full3d-label{"),"Phone card sizing must target labels inside the actual nested label-content wrapper.");
  assert.ok(!visual.includes(".ax-full3d-label-layer>.ax-full3d-label{"),"Do not target labels as direct children when the scene inserts a content wrapper.");
  assert.ok(source("src/App.tsx").includes('mobileNavOpen && <button type="button" className="mobile-nav-backdrop"'));
  assert.ok(source("src/aximach-ui.css").includes(".app-shell .mobile-nav-backdrop"));
  assert.ok(visual.includes("z-index:2147483500!important;touch-action:manipulation!important;"),"The backdrop must cover the page behind the drawer.");
  assert.ok(visual.includes("transform:translateX(-110%)!important;visibility:hidden!important;")&&visual.includes("transform:translateX(0)!important;visibility:visible!important;pointer-events:auto!important;"),"The drawer must be hidden when closed and open as an interactive off-canvas panel.");
});

test("Process Map assigns an internal operation to an eligible registered machine ID",()=>{
  const processMap=source("src/LinkedProcessWorkspace.tsx");
  const helper=source("src/machineCapabilities.mjs");
  assert.ok(processMap.includes('"machineId" | "toolingAssetIds" | "fixtureAssetIds" | "vendorId"'));
  assert.ok(processMap.includes('id="operation-machine-asset"'));
  assert.ok(processMap.includes("getEligibleMachineAssets(machines"));
  assert.ok(processMap.includes("validateMachineAssignment(assignedMachine"));
  assert.ok(processMap.includes("validateMachineSchedule({...draft"),"Process Map must prevent overlapping reservations on a selected machine.");
  assert.ok(source("server/tenant-scope.mjs").includes("machineScheduleAllowed(operation)"),"Server writes must enforce the same machine schedule guard.");
  assert.ok(processMap.includes("machineId: targetOperation.machineId || \"\""));
  assert.ok(processMap.includes("setDraft({...draft,machineId,machine:machine?.name||draft.machine,toolingAssetIds:changed?[]:draft.toolingAssetIds,fixtureAssetIds:changed?[]:draft.fixtureAssetIds})"));
  assert.ok(processMap.includes('machineId:""'));
  assert.ok(helper.includes('machine.status === "Available"'));
  assert.ok(helper.includes('reason: "process-capability-mismatch"'));
});

test("Manufacturing Universe graph exposes registered machines and saved operation-to-machine links",()=>{
  const graph=source("src/ManufacturingEcosystemGraph.tsx");
  const model=source("src/manufacturingEcosystemGraphModel.mjs");
  const master=source("src/ManufacturingMasterWorkspace.tsx");
  assert.ok(graph.includes('"machine"'));
  assert.ok(graph.includes('title:"Machines & equipment"'));
  assert.ok(graph.includes('machines.forEach(row=>{add("machine:"+row.id'));
  assert.ok(graph.includes('edge("machine:"+row.id,"factory:"+row.factoryId,"installed at")'));
  assert.ok(graph.includes('edge("operation:"+row.id,"machine:"+row.machineId,"runs on")'));
  assert.ok(graph.includes('subtab:"machines"'));
  assert.ok(model.includes("version: 5"));
  assert.ok(model.includes("parsed.version < 4")&&model.includes("parsed.version < 5"));
  assert.ok(master.includes('navigationContext?.subtab==="machines"?"machines"'));
});

test("synthetic multi-route fixture covers the graph relationship types without importing live demo data", () => {
  const fixture = JSON.parse(source("tests/fixtures/aximach-transport-routing-demo.json"));
  assert.equal(fixture.synthetic, true);
  assert.equal(fixture.liveSeed, false);
  assert.equal(fixture.operations.length, 8);
  assert.ok(fixture.operations.some(row => row.branch === "Main route"));
  assert.ok(fixture.operations.some(row => row.relationType === "alternate"));
  assert.equal(fixture.transportLegs.length, 6);
  assert.equal(fixture.materialProcessLinks.length, 3);
  assert.equal(new Set(fixture.materialProcessLinks.map(row => row.operationId)).size, 3);
  assert.ok(fixture.transportLegs.some(row => row.placement === "start"));
  assert.ok(fixture.transportLegs.some(row => row.placement === "before"));
  assert.ok(fixture.transportLegs.some(row => row.placement === "after"));
});


test("3D process label layout includes every node class in one shared collision pass", () => {
  const scene = source("src/ProcessScene3D.tsx");
  const layout = source("src/processSceneLabelLayout.js");
  assert.ok(scene.includes('import { clipProcessSceneEdge, processSceneLabelBounds, relaxProcessSceneLabels } from "./processSceneLabelLayout.js"'));
  assert.ok(scene.includes('kind:"catalogue" as const'));
  assert.ok(scene.includes('const projectedCatalogue=projectedLayout.catalogues'));
  assert.ok(scene.includes('relaxProcessSceneLabels(all,w,h,size.vw,mode==="factory")'));
  assert.ok(layout.includes('compactOperations && kind === "operation"'));
  assert.ok(layout.includes('return { width: 38, height: 38 }'));
  assert.ok(scene.includes('anchor:item.screen'));
  assert.ok(scene.includes("projected.map(item=>[item.op.id,item.screen])"), "Route connectors must terminate at the collision-adjusted operation cards.");
  assert.ok(scene.includes("projectedMaterials.map(item=>[item.id,item.screen])"), "Material connectors must terminate at the visible material cards.");
  assert.ok(scene.includes("projectedTransportLegs.map(item=>[item.id,item.screen])"), "Transport connectors must terminate at the visible transport markers.");
  assert.ok(layout.includes('catalogue: { width: 184, height: 112 }'));
  assert.ok(layout.includes('core: { width: 140, height: 56 }'));
  assert.ok(layout.includes('findNearestFreeSlot'));
  assert.ok(layout.includes("packDenseLabels"));
});

test("short-landscape Route Flow and Manufacturing Universe keep navigation chrome off the canvas", () => {
  const css = source("src/aximach-ui.css");
  const app = source("src/App.tsx");
  const responsiveRule = css.slice(css.lastIndexOf("/* Short-landscape Route Flow and Manufacturing Universe"));
  assert.ok(responsiveRule.includes('@media (orientation:landscape) and (max-height:600px) and (max-width:1100px)'));
  assert.ok(responsiveRule.includes('.app-shell:has(.route-flow-workspace) .command-rail'));
  assert.ok(responsiveRule.includes('.app-shell:has(.manufacturing-universe-workspace) .command-rail'));
  assert.ok(responsiveRule.includes('display:none!important'));
  assert.ok(app.includes('onClick={openModuleExplorer}'), "The command-deck module explorer remains available for navigation.");
});


test("short-landscape graph canvases adapt to the available viewport and hide secondary minimaps", () => {
  const css = source("src/aximach-ui.css");
  const responsiveRule = css.slice(css.lastIndexOf("/* Short-landscape graph workspaces"));
  assert.ok(responsiveRule.includes("@media (orientation:landscape) and (max-height:600px) and (max-width:1100px)"));
  for (const canvas of [".route-flow-graph-canvas", ".process-map-graph-canvas", ".ax-ecosystem-flow-canvas"]) {
    assert.ok(responsiveRule.includes(canvas), "Missing short-landscape sizing for " + canvas);
  }
  assert.ok(responsiveRule.includes("height:clamp(220px,calc(100vh - 160px),380px)"));
  assert.ok(responsiveRule.includes("min-height:220px"));
  assert.ok(responsiveRule.includes(".react-flow__minimap"));
  assert.ok(responsiveRule.includes("display:none!important"));
});


test("premium dashboard command layer is computed exclusively from saved operation and transport records", () => {
  const dashboard = source("src/InteractiveDashboard.tsx");
  const command = source("src/DashboardCommandLayer.tsx");
  assert.ok(dashboard.includes("<DashboardCommandLayer operations={ops}"));
  for (const field of ["completedQuantity={completion}", "plannedQuantity={planned}", "qualityHolds={holds.length}", "overdue={overdue.length}", "activeTransport={activeLegs.length}"]) assert.ok(dashboard.includes(field));
  for (const marker of ["data-testid=\"dashboard-command-graphics\"", "aria-valuenow={safePercent}", "operation.machine", "operation.category", "row.status === \"Running\""]) assert.ok(command.includes(marker));
  assert.ok(command.includes("Machine assignments are not recorded"));
});

test("factory floor groups saved operations into an interactive illustrated process graph", () => {
  const scene = source("src/ProcessScene3D.tsx"), universe = source("src/ProcessUniverse3D.tsx");
  const factory = source("src/FactoryFloorLayout.tsx");
  const factoryVisual = source("src/factory-floor-layout.css");
  const graphCanvas = source("src/ManufacturingGraphCanvas.tsx");
  const relationshipEdge = source("src/ManufacturingRelationshipEdge.tsx");
  const dashboard = source("src/InteractiveDashboard.tsx");
  const visual = source("src/interactive-dashboard-cockpit.css");
  assert.ok(scene.includes("factoryMachineKind"));
  for (const kind of ["machining", "lathe", "edm", "welding", "laser", "metrology", "saw", "grinding", "gear-cutting", "heat-treatment", "workcell"]) assert.ok(scene.includes("\"" + kind + "\""));
  assert.ok(scene.includes("const factoryZones=useMemo"));
  assert.ok(scene.includes("factoryZones.forEach(zone=>"));
  assert.ok(scene.includes("drawFactoryMachine(factoryBatches,zone.point,zone.representative"));
  assert.ok(scene.includes("ax-full3d-factory-zone-marker"));
  assert.ok(scene.includes("getFactoryProcessZoneCount"));
  assert.ok(scene.includes("drawFlow(aisleFrom,aisleTo"));
  assert.ok(factory.includes("FACTORY PROCESS-CELL MAP"));
  assert.ok(factory.includes("getFactoryProcessZones"));
  assert.ok(factory.includes("MachineGlyph")&&factory.includes("ManufacturingGraphCanvas"));
  assert.ok(factory.includes('data-testid="factory-react-graph"')&&factory.includes('data-testid="factory-graph-node"'));
  assert.ok(factory.includes("STAGES IN THIS CELL"));
  assert.ok(factory.includes("graphConnections.filter(connection=>connection.to===selectedZone.id)")&&
    factory.includes("graphConnections.filter(connection=>connection.from===selectedZone.id)"));
  assert.ok(factory.includes('routeRelationshipEdgeGeometry(connection.relationshipType,from,to,"s-curve"')&&
    factory.includes("flowMotion:!connection.sequenceOnly&&(connection.active||connection.selected||vfxEnabled)"),
    "Factory cell links must use the shared relationship-aware Bezier router and retain their active flow indicator.");
  assert.ok(factory.includes("zoomOnScroll={true}")&&factory.includes("zoomOnPinch={true}")&&
    factory.includes("panOnDrag={true}")&&factory.includes("nodesDraggable={true}")&&factory.includes("onNodeClick"));
  assert.ok(factory.includes("setShowAllCells")&&factory.includes("focusZones"));
  assert.ok(factory.includes("compactAllCells=compactGraphViewport&&showAllCells"));
  assert.ok(factory.includes("const mobileSlotIndex=compactAllCells&&machiningIndex>=0&&laserIndex>=0"));
  assert.ok(factory.includes('zone.kind==="machining"?laserIndex:'),"Machining stays in Laser's former two-column slot.");
  assert.ok(factory.includes('zone.kind==="laser"?{x:720,y:Math.floor(index/2)*208}'),"Laser uses a separate third column so it cannot cover Heat Treatment's bottom arrowhead.");
  assert.ok(factory.includes("x:(mobileSlotIndex%2)*360,y:Math.floor(mobileSlotIndex/2)*208"));
  assert.ok(factory.includes('compactAllCells?"mobile-all":"desktop-all"'));
  assert.ok(factory.includes("y:Math.floor(index/3)*184"),"Desktop Factory cells must keep a compact vertical pitch so the initial camera preserves readable node dimensions.");
  assert.ok(factory.includes("minZoom={.12}"));
  assert.ok(dashboard.includes("routeRelationships={routeRelationships}"));
  assert.ok(factoryVisual.includes(".ax-factory-graph-node")&&factoryVisual.includes(".ax-factory-react-flow-canvas"));
  assert.ok(factory.includes("onSelectOperation(operation.id)"));
  assert.ok(factoryVisual.includes(".ax-factory-operation-detail")&&factoryVisual.includes(".ax-factory-stage-rail"));
  assert.ok(dashboard.includes("<FactoryFloorLayout operations={operations}"));
  assert.ok(visual.includes(".axdash-sequence-step-title"));
  assert.ok(graphCanvas.includes("<Controls")&&graphCanvas.includes("<MiniMap"));
  assert.ok(relationshipEdge.includes("getBezierPath")&&relationshipEdge.includes("animateMotion"));
  assert.ok(relationshipEdge.includes("const arrowTipOffset=3*screenScale;"),"Directional arrows must stay inside narrow mobile gaps without covering receiving cards.");
  assert.ok(factory.includes("suppressDenseMarkers:true")&&factory.includes("selected:connection.selected"),
    "Dense Factory edges must reserve semantic badges for the selected saved relationship.");
  assert.ok(relationshipEdge.includes('data-testid="manufacturing-edge-arrowhead-shape"')&&
    relationshipEdge.includes('data-testid="manufacturing-edge-arrowhead"')&&
    relationshipEdge.includes("props.data?.suppressDenseMarkers"),
    "Factory directional arrowheads must remain attached to each SVG edge and dense markers must be selectable.");
  assert.ok(!factory.includes("factory-mobile-cell-grid")&&!factory.includes("ax-factory-mobile-route-link"));
  assert.ok(universe.includes("id:\"factory\",label:\"Factory Floor\""));
  assert.ok(universe.includes("setAutoRotateEnabled") && universe.includes("setFlowMotionEnabled"));
  assert.ok(universe.includes("motionEnabled={flowMotionEnabled && !disableContinuousMotion}"));
  assert.ok(scene.includes("if(motionEnabled)"));
});

test("Route Flow graph animates only edges attached to real Running operation records", () => {
  const route = source("src/RouteFlowWorkspace.tsx"), visual = source("src/aximach-visual-fixes.css");
  assert.ok(route.includes('const animated=routeOperations.some(operation=>(operation.id===source||operation.id===target)&&operation.status==="Running")'));
  assert.ok(route.includes("label:edgeLabel,animated"));
  assert.ok(visual.includes(".route-flow-graph-canvas .react-flow__edge.animated .react-flow__edge-path"));
  assert.ok(visual.includes(".process-map-graph-canvas .react-flow__edge.animated .react-flow__edge-path"));
  assert.ok(visual.includes("@media(prefers-reduced-motion:reduce)"));
});


test("Phone Process Map opens the compact PO-line graph and preserves the collapsible 3D scene",()=>{
  const map=source("src/LinkedProcessWorkspace.tsx");
  assert.match(map,/matchMedia\("\(pointer:coarse\)"\)\.matches && window\.matchMedia\("\(orientation:portrait\)"\)\.matches \? "graph"/);
  assert.ok(map.includes('["sphere","cube"')&&!map.includes('["graph","sphere","cube"'),"The 3D universe must remain available as a separate Sphere/Cube view, not intercept Interactive Graph.");
  assert.ok(map.includes('visualStyle==="graph" && exportOperations.length ? <section className="process-map-graph-shell"')&&map.includes('className="process-map-graph-canvas" data-testid="process-map-react-canvas"'),"Interactive Graph must render the 2D React Flow canvas directly.");
  assert.ok(map.includes('const processMapLayout=(compactViewport&&routeLayout==="orthogonal"?"vertical-spaced":routeLayout) as Parameters<typeof buildRouteFlowOperationPositions>[1]'),"Phone Process Map branches must use their own wider, collision-safe lanes.");
  assert.ok(map.includes("buildRouteFlowOperationPositions(graphOperations,processMapLayout,compactViewport)")&&map.includes('<RouteLayoutPicker value={routeLayout} onChange={setRouteLayout} compact/>')&&map.includes('aria-label="Filter Process Map by part"')&&map.includes('<option value="all">All line parts</option>'),"The internal phone lane layout must be used for the actual Process Map graph nodes.");
  assert.ok(map.includes("compactViewport?62+index*420:96+index*278"),"Fallback Process Map positions must preserve the mobile lane gap.");
  assert.ok(map.includes('const y=compactViewport?operation.y+(link.placement==="before"?-65:135):operation.y+145'),"Phone material, inbound vehicle and BOM/process link nodes must occupy separate vertical slots.");
  assert.ok(map.includes("400+row*820"),"Each component route branch gets a dedicated material/process/transport band.");
  assert.ok(map.includes("fitViewOptions={{padding:.12,minZoom:.12,maxZoom:1.2}}"));
  assert.ok(map.includes("return {operations,left:firstNode?.position.x??Number.POSITIVE_INFINITY,firstSequence:operations[0]?.sequence||0}")&&map.includes(".sort((a,b)=>a.left-b.left"),
    "Process Map phone focus must choose the leftmost main-route lane rather than the longest distant subassembly.");
  assert.ok(map.includes('data-focus-node-ids={processMapPhoneFocusNodeIds.join(",")}'),
    "The Android graph acceptance probe must be able to inspect the actual focused route nodes.");
  assert.ok(map.includes("style:{width:compactViewport?90:60,height:compactViewport?90:60}"),
    "Process Map phone vehicle nodes must use the real CSS dimensions used for graph geometry.");

});

test("Route Flow applies the selected layout to the live graph, preserves explicit transport endpoints and enables pinch zoom",()=>{
  const flow=source("src/RouteFlowWorkspace.tsx");
  assert.ok(flow.includes('import { buildRouteFlowOperationPositions, selectRouteFlowPhoneFocusNodeIds } from "./routeFlowLayout.js"'));
  assert.ok(flow.includes('buildRouteFlowOperationPositions(primaryLineOperations,portrait?"vertical":routeLayout,portrait)'));
  assert.ok(flow.includes('const lineOperations=routeOperations.filter(operation=>!operation.deletedAt)'),
    "The graph must retain every non-deleted PO-line operation, including saved subprocess stages.");
  assert.ok(flow.includes('const primaryLineOperations=lineOperations.filter(operation=>operation.relationType!=="subprocess")'),
    "Only primary stages participate in automatic sequential layout; subprocesses use their saved parent link.");
  assert.ok(flow.includes('window.addEventListener("orientationchange",syncViewport)'),"Phone rotation must recompute compact graph geometry.");
  assert.ok(flow.includes("workspaceTheme,compactGraphViewport,routeGraphSavedPositions])"),"Viewport changes and saved positions must invalidate the live layout memo.");
  assert.ok(flow.includes("},[routeNodes,routeMaterials,routeLegs,routeOperations,routeMaterialProcessLinks,data.bomLines,relationships,branch,vendors,routeLayout,workspaceTheme,compactGraphViewport,routeGraphSavedPositions])"));
  assert.ok(flow.includes('const ROUTE_FLOW_GRAPH_LAYOUT_PREFIX="aximach.route-flow.graph-layout.v2:"'),"Route Flow layout must use a dedicated storage namespace.");
  assert.ok(flow.includes("loadRouteFlowGraphLayout(window.localStorage.getItem(routeGraphLayoutStorageKey))"),"Saved node positions must be loaded for the selected company / PO / component.");
  assert.ok(flow.includes("saveRouteFlowGraphPosition(current,node.id,node.position)"),"Dragged node positions must be written to scoped local storage.");
  assert.ok(flow.includes("onNodeDragStop={persistRouteGraphNodePosition}"),"Route Flow must persist node positions when a drag completes.");
  assert.ok(flow.includes("Reset node layout")&&flow.includes("window.localStorage.removeItem(routeGraphLayoutStorageKey)"),"Users must be able to clear saved positions and restore the selected automatic layout.");
  assert.ok(flow.includes("setRouteGraphResetRevision(value=>value+1)")&&flow.includes("key={routeGraphResetRevision}"),"Reset must remount the canvas to clear in-memory drag overrides and refit the automatic layout.");
  assert.ok(flow.includes('revision={routeLayout+":"+routeGraphLayoutStorageKey+":"+(compactGraphViewport?"compact":"wide")+":"+routeFlowGraph.nodes.map(node=>node.id).join(";")}'),"Auto-fit must react to scope or node-set changes, not manual position changes.");
  assert.ok(!flow.includes('node.id+"@"+node.position.x'),"Dragging must not retrigger camera auto-fit.");
  assert.ok(flow.includes("routeRelationshipEdgeGeometry(type,nodeCenter(source),nodeCenter(target),routeLayout,parallelIndex,routingLaneIndex)"),"Each edge must adapt to its real node geometry and selected route layout.");
  assert.ok(flow.includes("const sourceLane=sourceFanoutCounts.get(source)||0")&&flow.includes("const targetLane=targetFaninCounts.get(target)||0"),"Route Flow must fan out connectors by both source and destination degree.");
  assert.ok(flow.includes("denseMarkers:denseGraph")&&flow.includes("const showDenseLabel=!denseGraph||!labelledRelationshipTypes.has(type)")&&flow.includes("const edgeLabel=label&&showDenseLabel?label:undefined")&&flow.includes("if(label&&showDenseLabel)labelledRelationshipTypes.add(type)"),"Dense Route Flow graphs must keep one representative semantic caption per relationship type while avoiding repeated labels on every edge.");
  assert.ok(flow.includes("primaryLineOperations.length>12"),"Dense route detection must cover large multi-stage manufacturing jobs.");
  assert.ok(flow.includes("type:geometry.edgeType,label:edgeLabel,animated"),"The edge path type must be selected per relationship.");
  assert.ok(flow.includes("pathOptions:geometry.pathOptions"),"Per-edge routing geometry must be carried in edge data.");
  assert.ok(flow.includes("zoomOnScroll") && flow.includes("zoomOnPinch"),"Route Flow must support wheel and pinch zoom through the shared graph.");
  assert.ok(flow.includes("maxZoom={2.8}"));
  assert.ok(flow.includes("<RouteConnectorLegend/>"));
  assert.ok(flow.includes('revision={routeLayout+":"+routeGraphLayoutStorageKey+":"'));
  assert.ok(flow.includes('validateRouteRelationshipCriteria({relationshipType,status:relationshipStatus,condition:relationshipCondition})'),"The editor must reject conditional/rework links without an acceptance rule.");
  const connections=source("src/manufacturingGraphConnections.ts");
  assert.ok(connections.includes('validateRouteRelationshipCriteria({relationshipType:type,status,condition:""})'),"Drag-to-connect must not create blank conditional/rework links.");
  assert.ok(connections.includes("no blank link was saved"),"The user must be told to enter a condition before a conditional graph link is created.");
  const visual=source("src/aximach-visual-fixes.css");
  assert.ok(visual.includes(".route-flow-graph-toolbar>button")&&visual.includes("pointer-events:auto!important"),"The reset-layout button must receive pointer input above the graph canvas.");
  assert.ok(flow.includes("targetOperationIds") && flow.includes("sourceOperationIds"),"Transport must preserve explicit many-to-many operation references.");
  assert.ok(flow.includes("sourceMaterialEntryIds") && flow.includes("transportFromMaterialIds"),"Route Flow must support multiple material allocations as carrier pickups.");
  assert.ok(flow.includes("carrierLegs=routeLegs.filter"),"Material allocation edges must route through a selected carrier when one is saved.");
  assert.ok(flow.includes('markerEnd:{type:MarkerType.ArrowClosed,color:style.color,width:18,height:18}'));
  assert.ok(flow.includes("strokeWidth:portrait?(type===\"transport\"?1.8:2.2):(type===\"transport\"?3.4:3.8)"));
});

test("Every selected route layout yields stable compact positions and retains saved branch parent anchors",async()=>{
  const {buildRouteFlowOperationPositions}=await import("../src/routeFlowLayout.js");
  const operations=[
    {id:"m1",sequence:1,branch:"Main route",relationType:"main",plannedStart:"2026-11-24T08:00:00Z"},
    {id:"m2",sequence:2,branch:"Main route",relationType:"main",plannedStart:"2026-11-25T08:00:00Z"},
    {id:"m3",sequence:3,branch:"Main route",relationType:"main",plannedStart:"2026-11-26T08:00:00Z"},
    {id:"a1",sequence:1,branch:"Alternate route",relationType:"alternate",parentId:"m1",plannedStart:"2026-11-24T12:00:00Z"},
    {id:"r1",sequence:1,branch:"Rework route",relationType:"rework",parentId:"m2",plannedStart:"2026-11-25T12:00:00Z"}
  ];
  const layouts=["orthogonal","s-curve","horizontal","vertical","swimlane","timeline","radial","circular","organic"];
  const results=new Map();
  for(const layout of layouts){
    const points=buildRouteFlowOperationPositions(operations,layout,true);
    assert.deepEqual(Object.keys(points).sort(),operations.map(row=>row.id).sort());
    assert.equal(new Set(Object.values(points).map(point=>point.x+":"+point.y)).size,operations.length,layout+" must not overlap every node at one point");
    assert.deepEqual(points,buildRouteFlowOperationPositions(operations,layout,true),layout+" must be deterministic");
    results.set(layout,points);
  }
  assert.notDeepEqual(results.get("horizontal"),results.get("vertical"));
  assert.notDeepEqual(results.get("orthogonal"),results.get("s-curve"));
  assert.notDeepEqual(results.get("radial"),results.get("circular"));
  assert.ok(results.get("horizontal").a1.x>results.get("horizontal").m1.x,"Alternate branch keeps its saved parent as its visual origin.");
  assert.ok(results.get("vertical").a1.y>results.get("vertical").m1.y,"Vertical alternate branch follows its saved parent.");
  const phone=buildRouteFlowOperationPositions(operations,"horizontal",true);
  const desktop=buildRouteFlowOperationPositions(operations,"horizontal",false);
  assert.ok(desktop.m2.x-phone.m2.x>0,"Compact and desktop spacing must be independently tuned.");
  const processMapPhone=buildRouteFlowOperationPositions(operations,"vertical-spaced",true);
  assert.ok(processMapPhone.a1.x-processMapPhone.m1.x>=420,"Process Map mobile branch lanes must reserve enough room for the adjacent material column.");
  assert.equal(processMapPhone.a1.y,processMapPhone.m1.y,"Each process branch starts on the same operation row while occupying its own horizontal lane.");
  assert.ok(processMapPhone.m2.y-processMapPhone.m1.y>=204,"Operations within a mobile branch remain vertically spaced.");
  assert.notEqual(processMapPhone.a1.x,processMapPhone.m1.x,"Alternate route lanes must not be pulled back over the main route material column.");
});

test("Route Flow contrast, touch and vehicle marker rules remain explicit",()=>{
  const visual=source("src/aximach-visual-fixes.css");
  const flow=source("src/RouteFlowWorkspace.tsx");
  const legend=source("src/routeRelationshipStyles.mjs");
  assert.ok(visual.includes(".route-flow-graph-canvas .react-flow__pane"));
  assert.ok(visual.includes("touch-action:none!important"));
  assert.ok(visual.includes('data-workspace-theme="dark"'));
  assert.ok(visual.includes('data-workspace-theme="light"'));
  assert.ok(visual.includes('width:25px!important;height:25px!important'));
  assert.ok(!visual.includes("width:248px!important"));
  assert.ok(!visual.includes("width:242px!important"));
  assert.ok(flow.includes('className:"route-flow-edge route-flow-edge-"+type'));
  for(const kind of ["main","alternate","rework","dependency","parallel","merge","split","follow-on","feedback","conditional","successor","quality-inspection","hold-release","outsourced-operation","tooling-fixture-dependency","setup-changeover","calibration-dependency","material-substitution","scrap-disposition","queue-waiting","traceability-link","material","transport"]){
    assert.ok(legend.includes('id:"'+kind+'"'),"Missing full legend connector "+kind);
  }
});

test("Process Map uses one connector legend and the 3D scene remains enlarged and touch-safe",()=>{
  const map=source("src/LinkedProcessWorkspace.tsx");
  const scene=source("src/ProcessScene3D.tsx");
  const visual=source("src/aximach-visual-fixes.css");
  assert.ok(map.includes("<RouteConnectorLegend compact/>"));
  assert.ok(!map.includes("<RouteConnectorLegend compact/><RouteConnectorLegend/>"));
  assert.ok(scene.includes('perspective(.74'));
  assert.ok(scene.includes("-4.15"));
  assert.ok(scene.includes('touchAction:"pan-y"'),"The projected Process Map label layer must scroll vertically on touch.");
  assert.ok(scene.includes("onPointerDown=")&&scene.includes("onPointerMove="),"The surrounding 3D scene must retain drag-to-rotate interaction.");
  assert.ok(visual.includes(".process-scene-zoom-viewport"));
  assert.ok(visual.includes(".ax-full3d-transport-icon{width:25px"));
});

test("Manufacturing Universe SVG export includes visible themed relationship paths",()=>{
  const graph=source("src/ManufacturingEcosystemGraph.tsx");
  assert.ok(graph.includes("getComputedStyle(document.documentElement)"));
  assert.ok(graph.includes('stroke-width="2.2"'));
  assert.ok(graph.includes('marker-end="url(#ax-arrow)"'));
  assert.ok(graph.includes('fill="#ffffff"'));
  assert.ok(graph.includes("setTimeout(()=>URL.revokeObjectURL(url),1200)"));
});

test("Manufacturing graphs use theme-aware readable text, compact material panels and mobile fullscreen controls",()=>{
  const visual=source("src/aximach-visual-fixes.css");
  for(const selector of [".ax-ecosystem-flow-node small",".route-flow-graph-node>small",".process-map-graph-card>small"]) {
    assert.ok(visual.includes(selector),"Missing high-contrast text rule: "+selector);
  }
  assert.ok(visual.includes(".ax-map-fullscreen-shell:fullscreen .route-flow-graph-canvas"));
  assert.ok(visual.includes(".linked-route-canvas:fullscreen .process-map-graph-canvas"));
  assert.ok(visual.includes(".process-material-route-row{"));
  assert.ok(visual.includes("grid-template-columns:minmax(0,1fr)!important"));
});


test("Route Flow workspace contains one integrated showcase for every saved relationship type plus material and transport",()=>{
  const route=source("src/RouteFlowWorkspace.tsx");
  const showcase=source("src/RouteFlowShowcase.tsx");
  assert.ok(route.includes('import { RouteFlowShowcase } from "./RouteFlowShowcase"'));
  assert.ok(route.includes("<RouteFlowShowcase/>"));
  for(const kind of ["main","alternate","rework","dependency","parallel","merge","split","follow-on","feedback","conditional","successor","quality-inspection","hold-release","outsourced-operation","tooling-fixture-dependency","setup-changeover","calibration-dependency","material-substitution","scrap-disposition","queue-waiting","traceability-link","material","transport"]){
    assert.ok(showcase.includes(kind),"Missing route pattern or flow key: "+kind);
  }
  for(const example of ["end-to-end","main","alternate","rework","parallel","split","merge","conditional","dependency","follow-on","feedback","successor","material","transport"]){
    assert.ok(showcase.includes('id:"'+example+'"'),"Missing sample flow: "+example);
  }
  assert.ok(showcase.includes('id:"advanced-controls"'));
  assert.ok(showcase.includes("{patterns.length}"));
  assert.ok(showcase.includes("RELATIONSHIP_CONNECTOR_DEFINITIONS"));
});

test("Route Flow Showcase demonstrates all nine supported layout modes",()=>{
  const showcase=source("src/RouteFlowShowcase.tsx");
  for(const layout of ["orthogonal","s-curve","horizontal","vertical","swimlane","timeline","radial","circular","organic"]){
    assert.ok(showcase.includes('id:"'+layout+'"'),"Missing layout mode: "+layout);
  }
  assert.ok(showcase.includes("Flow layout styles"));
  assert.ok(showcase.includes("setSelectedLayout"));
});

test("Route Flow Showcase is a read-only example library and does not write PO or operation data",()=>{
  const showcase=source("src/RouteFlowShowcase.tsx");
  assert.ok(showcase.includes("DEMONSTRATION ONLY"));
  assert.ok(showcase.includes("NO PO / OPERATION RECORDS MODIFIED"));
  assert.ok(!showcase.includes("useManufacturingData"));
  assert.ok(!showcase.includes("update("));
  assert.ok(showcase.includes("aria-pressed"));
  assert.ok(showcase.includes("aria-selected"));
});

test("Route Flow Showcase includes responsive cards and contrast-aware styling",()=>{
  const visual=source("src/aximach-visual-fixes.css");
  for(const selector of [".route-flow-showcase",".route-flow-showcase-preview",".route-flow-showcase-card",".route-flow-showcase-legend"]){
    assert.ok(visual.includes(selector),"Missing showcase style: "+selector);
  }
  assert.ok(visual.includes("@media(max-width:600px)"));
  assert.ok(visual.includes("var(--ax-theme-text"));
});

test("manufacturing relationship arrows are endpoint-local SVG shapes with viewport-safe semantic glyphs",()=>{
  const edge=source("src/ManufacturingRelationshipEdge.tsx");
  assert.ok(edge.includes("EdgeLabelRenderer"),"Semantic relationship glyphs must remain in React Flow's transformed HTML overlay.");
  assert.ok(edge.includes('data-testid="manufacturing-edge-arrowhead"'),"Each rendered edge must remain observable for endpoint and graph acceptance checks.");
  assert.ok(edge.includes('data-testid="manufacturing-edge-arrowhead-shape"'),"The arrowhead must be a real SVG shape in the same edge viewport as its path.");
  for(const position of ["Position.Left","Position.Right","Position.Top","Position.Bottom"])
    assert.ok(edge.includes(position),"Arrow orientation is missing for target handle "+position);
  assert.ok(edge.includes("props.targetPosition")&&edge.includes("const arrowheadPath="),"The arrowhead direction must be derived from its actual target handle.");
  assert.ok(edge.includes("fill={pulseColour}"),"Arrowheads must inherit the visible relationship colour.");
  assert.ok(!edge.includes("useId")&&!edge.includes("<marker"),"Arrowheads must not depend on cross-SVG fragment marker lookups.");
  assert.ok(edge.includes("const screenScale=1/Math.max(.4,Math.min(zoom,2.5))"),"Semantic glyphs must remain screen-readable without unbounded inverse zoom.");
  assert.ok(edge.includes('vectorEffect:"non-scaling-stroke"'),"Connector strokes must retain their screen width at low zoom.");
  assert.ok(edge.includes('data-testid="manufacturing-edge-relationship-glyph"'),"Relationship glyphs must render in the transformed HTML overlay.");
  assert.ok(edge.includes('const showSemanticMarker=!denseMarkers||relationshipType!=="main"'),"Dense graph mode must suppress repeated main-route glyphs but retain typed alternate/rework/material relationship glyphs.");
  assert.ok(edge.includes('const renderSemanticMarker=showSemanticMarker&&(!props.data?.suppressDenseMarkers||Boolean(props.data?.selected))'),"Factory-only dense-marker suppression must be opt-in and retain selected relationship details.");
  assert.ok(edge.includes('{renderSemanticMarker&&<div data-testid="manufacturing-edge-marker"'),"Dense graph markers must be rendered only when the shared and Factory-specific semantic marker policies allow them.");
});
test("connected manufacturing nodes render only their individually allocated graph ports",()=>{
  const ports=source("src/ManufacturingGraphPorts.tsx");
  assert.ok(ports.includes("const renderedPorts=ports.length?ports:fallback"),"A node with saved edge ports must not render generic overlapping fallback handles.");
  assert.ok(ports.includes("{renderedPorts.map(port=>"),"Selected per-edge and fallback ports must remain available for linking.");
});
test("shared React Flow connector paint order keeps cards above paths",()=>{
  const visual=source("src/aximach-visual-fixes.css");
  assert.match(visual,/\.react-flow__edges\{\s*z-index:0!important/,"Connector paths must stay behind node cards.");
  assert.match(visual,/\.react-flow__nodes\{\s*z-index:3!important/,"Operation cards must paint above connector paths.");
});
test("Factory graph legend renders relationship line styles and direction",()=>{
  const factory=source("src/FactoryFloorLayout.tsx");
  const visual=source("src/factory-floor-layout.css");
  assert.ok(factory.includes('strokeDasharray:connector.dash||"none"'),
    "Saved relationship type must determine the graph connector dash pattern.");
  assert.ok(factory.includes('color:item.color,borderTopColor:item.color,borderTopStyle:item.dash?"dashed":"solid"'),
    "Each legend sample must use the exact colour and line pattern of its saved relationship type.");
  assert.ok(visual.includes(".ax-factory-map-legend .ax-factory-route-type-legend>i"),
    "Relationship legend samples must be rendered as line segments, not status dots.");
  assert.ok(visual.includes("border-left:5px solid currentColor"),
    "Every relationship legend line must show its direction.");
});
test("compact Route Flow phone cards leave space for their connector arrows",()=>{
  const visual=source("src/aximach-visual-fixes.css");
  const layout=source("src/routeFlowLayout.js");
  assert.ok(visual.includes("height:168px!important;min-height:168px!important;max-height:168px!important"),"Phone graph cards must not grow into adjacent connector paths.");
  assert.ok(visual.includes("-webkit-line-clamp:2"),"Long card titles and details must not push the node beyond its measured phone height.");
  assert.ok(layout.includes('const stepY = compact ? (layout === "vertical-spaced" ? 248 : 204) : 190'),"Compact route spacing must exceed the fixed phone card height.");
});

test("Process Map transport touch targets remain at least 44px after phone graph zoom",()=>{
  const visual=source("src/aximach-visual-fixes.css");
  assert.ok(visual.includes(".process-map-transport-icon-node>button{\n    box-sizing:border-box!important;flex:0 0 82px!important;"),
    "The native vehicle button must retain an 82px graph-space hit target before camera scaling.");
  assert.ok(visual.includes("width:90px!important;min-width:90px!important;max-width:90px!important;"),
    "The React Flow vehicle node bounds must match the wider phone touch target.");
});

test("phone Process Map Route Flow cards and layout dropdown remain readable and touch-friendly",()=>{
  const visual=source("src/aximach-visual-fixes.css");
  const map=source("src/LinkedProcessWorkspace.tsx");
  assert.ok(map.includes('<RouteLayoutPicker value={routeLayout} onChange={setRouteLayout} compact/>'),
    "Process Map must expose the complete route layout catalogue through the existing dropdown.");
  assert.ok(visual.includes(".process-route-layout-toolbar .ax-route-layout-picker>select"),
    "The vertical route strip layout dropdown must open in a full-width phone control.");
  assert.ok(visual.includes("min-height:48px!important;font-size:13px!important"),
    "The phone layout dropdown must have a sufficiently large touch target.");
  assert.ok(visual.includes(".process-route-flow-step>button strong")&&visual.includes("overflow-wrap:anywhere!important"),
    "Long process names must wrap instead of colliding with category and vendor details.");
  assert.ok(visual.includes(".process-route-flow-step>button small")&&visual.includes("line-height:1.4!important"),
    "Vendor and quantity details must be readable in their own wrapped rows.");
  assert.ok(visual.includes(".ax-route-connector-legend-item")&&visual.includes("grid-template-columns:repeat(2,minmax(0,1fr))"),
    "The route relationship legend must remain readable on narrow screens.");
});

test("one shared graph canvas renders every route type, material movement and vehicle-specific transport node",()=>{
  const shared=source("src/ManufacturingGraphCanvas.tsx");
  const route=source("src/RouteFlowWorkspace.tsx");
  const map=source("src/LinkedProcessWorkspace.tsx");
  const universe=source("src/ManufacturingEcosystemGraph.tsx");
  const layout=source("src/manufacturingGraphLayout.mjs");
  const edge=source("src/ManufacturingRelationshipEdge.tsx");
  for(const surface of [route,map,universe]) assert.ok(surface.includes("ManufacturingGraphCanvas"),"All three spatial views use the shared graph canvas.");
  for(const type of ["main","alternate","rework","dependency","parallel","merge","split","follow-on","feedback","conditional","successor","transport"]) {
    assert.ok(layout.includes(type), "Shared connector layout is missing "+type);
  }
  assert.ok(route.includes("route-flow-transport-icon-node") && route.includes('<VehicleTypeIcon vehicleType={vehicleType} size={31}/>'),
    "Route Flow transport legs must render compact vehicle icons rather than information cards.");
  assert.ok(map.includes("process-map-transport-icon-node") && map.includes('<VehicleTypeIcon vehicleType={vehicleType} size={31}/>'),
    "Process Map transport legs must use the same icon-only vehicle language.");
  const ports=source("src/ManufacturingGraphPorts.tsx");
  assert.ok(route.includes("<ManufacturingGraphPorts ports={data.ports} transport/>")&&ports.includes('"target-left-transport"')&&ports.includes('"source-right-transport"'),
    "Route Flow vehicle markers must retain dedicated, separately positioned transport connection ports.");
  assert.ok(map.includes("<ManufacturingGraphPorts ports={data.ports} transport/>")&&ports.includes('"target-left-transport"')&&ports.includes('"source-right-transport"'),
    "Process Map vehicle markers must retain dedicated, separately positioned transport connection ports.");
  assert.ok(route.includes("route-flow-transport-trip-count")&&map.includes("process-map-transport-trip-count"),
    "Multiple trips must be indicated on the vehicle symbol, not converted into a card.");
  assert.ok(route.includes("operationPartId(node.operation.id)")&&route.includes('const key=(operation.partId||"__component__")+"::"+(operation.branch||"Main route")'),
    "Route Flow must maintain separate saved process sequences for component parts.");
  assert.ok(map.includes("const exportGraphBranches=")&&map.includes("graphOperations.filter(op=>(op.poLineId||op.componentId)+\"::\"+op.partId+\"::\"+(op.branch||\"Main route\")===key)"),
    "Process Map must keep each BOM-linked part's branch and process sequence independent.");
  assert.ok(edge.includes('data-testid="manufacturing-edge-arrowhead-shape"')&&!edge.includes("<marker"),"The shared edge renderer must draw a visible endpoint shape in each edge's own SVG viewport.");
  assert.ok(edge.includes("EdgeLabelRenderer"),"Relationship type symbols must render in the viewport-aware edge-label layer.");
  assert.ok(edge.includes('data-testid="manufacturing-edge-arrowhead"'),"The actual edge must remain observable in browser acceptance.");
  assert.ok(edge.includes('data-testid="manufacturing-edge-relationship-glyph"'),"Sparse relationship types must retain their semantic glyph.");
  assert.ok(route.includes('markerEnd:{type:MarkerType.ArrowClosed,color:style.color,width:18,height:18}'),
    "Every route relationship must carry a closed, colour-matched destination arrow marker.");
  assert.ok(map.includes('markerEnd:{type:MarkerType.ArrowClosed,color,width:18,height:18}'),
    "Every Process Map relationship must carry the same visible closed destination arrow marker.");
  assert.ok(map.includes('const transportId="material-transport:"+entry.id'),"Material inbound transport must be a distinct graph node.");
  assert.ok(map.includes("const materialTransportNodeIds=new Map<string,string>()")&&map.includes("const feedNode=inboundNode||procurementNode"),"Process Map must route inbound vehicle icons through BOM link nodes without duplicate direct arrows.");
  assert.ok(map.includes("relationshipRows.forEach(link=>"),"Saved typed relationships must be rendered in the Process Map.");
  assert.ok(universe.includes("RouteConnectorLegend compact"),"Manufacturing Universe must show the full route-type legend.");
  assert.ok(universe.includes("ax-ecosystem-transport-icon")&&universe.includes('<VehicleIcon vehicleType={vehicleType} size={31}/>'),"Manufacturing Universe must also render transport as the same compact vehicle icon.");
  assert.ok(universe.includes("vehicleType:row.vehicleType,tripCount:row.tripCount"),"Manufacturing Universe vehicle icon must retain the saved vehicle type and trip count.");
  assert.ok(source("src/RouteConnectorLegend.tsx").includes("route-legend-arrow-marker"),"Route type legend must show directional arrow symbols.");
  assert.ok(universe.includes("relationshipRows")||universe.includes("routeLinks.forEach"),"Manufacturing Universe must include saved route relationships.");
  assert.ok(shared.includes("ReactFlowProvider")&&shared.includes("<ReactFlow"),"The reusable canvas owns the React Flow provider and renderer.");
});


test("Route Flow supports n8n-style drag-to-connect and persists typed PO-line relationships",()=>{
  const route=source("src/RouteFlowWorkspace.tsx");
  const shared=source("src/ManufacturingGraphCanvas.tsx");
  assert.ok(shared.includes("changes.applyTo(current)") && shared.includes('changes.getByType("position")'),"The shared canvas must keep draggable node positions controlled.");
  assert.ok(shared.includes("onConnect?:(connection:Connection)=>void"),"The shared canvas must expose React Flow connections.");
  assert.ok(shared.includes("onConnect={onConnect}"),"The shared canvas must forward connection events.");
  assert.ok(route.includes("const connectRouteNodes=(connection:Connection)=>{"),"Route Flow must handle drag-to-connect.");
  const connectors=source("src/manufacturingGraphConnections.ts");
  assert.ok(route.includes("connectManufacturingGraphNodes"),"Route Flow must use the shared manufacturing connection contract.");
  assert.ok(connectors.includes('routeRelationships:[...(current.routeRelationships||[]),record]'),"Operation connections must persist in the shared route relationship model.");
  assert.ok(connectors.includes("anchorOperationId:operation.id"),"Material/process links must persist on material allocation records.");
  assert.ok(connectors.includes("targetOperationId:operation.id"),"Transport receiving links must persist on transport-leg records.");
  assert.ok(connectors.includes("operationId:operation.id"),"Quality links must persist on inspection records.");
  assert.ok(connectors.includes("vendorId:vendor.id"),"Vendor assignments must persist on their owning records.");
  assert.ok(route.includes("nodesDraggable\n          nodesConnectable\n          onConnect={connectRouteNodes}"),"The Route Flow canvas must enable node dragging and connector handles.");
  assert.ok(route.includes("connectManufacturingGraphNodes"),"Material, transport and quality links are handled by the shared typed connector.");
});


test("Manufacturing Universe supports typed n8n-style operation connections without linking unrelated records",()=>{
  const graph=source("src/ManufacturingEcosystemGraph.tsx");
  const universe=source("src/ManufacturingUniverseWorkspace.tsx");
  assert.ok(graph.includes('const connectable=data.kind==="operation"||data.kind==="material"||data.kind==="transport"||data.kind==="quality"||data.kind==="vendor"||data.kind==="process"||data.kind==="tooling"||data.kind==="fixture"'),"Operation, material, transport, quality, vendor, process, tooling and fixture nodes expose typed connector handles.");
  assert.ok(graph.includes("nodesConnectable")&&graph.includes("onConnect={connection=>onConnect?.(connection,relationshipType)}"),"The Universe graph forwards drag connections with the selected relationship type.");
  assert.ok(graph.includes('aria-label="New manufacturing connection type"'),"The relationship type is selectable.");
  assert.ok(graph.includes("scope?.poLineId")&&graph.includes("matchesLine"),"The Universe graph is scoped to the selected PO component line.");
  assert.ok(universe.includes("const connectUniverseOperations=(connection:Connection,relationshipType:string)=>{"),"The Universe workspace must use the shared graph connection handler.");
  assert.ok(universe.includes("scope:{companyId,poId,poLineId,componentId}"),"The Universe must pass the selected company, PO and component scope.");
  assert.ok(universe.includes("onConnect={connectUniverseOperations}"),"The Universe graph is wired to the shared data update.");
});


test("Manufacturing Universe is scoped to the selected component and uses the named Manufacturing Graph view",()=>{
  const graph=source("src/ManufacturingEcosystemGraph.tsx");
  const workspace=source("src/ManufacturingUniverseWorkspace.tsx");
  assert.ok(graph.includes("scope?:GraphScope"),"The graph accepts an explicit manufacturing scope.");
  assert.ok(graph.includes("const scoped=Boolean(scope?.companyId||scope?.poId||scope?.poLineId||scope?.componentId)"));
  assert.ok(graph.includes("const matchesLine="),"Every line-level collection is filtered by the active component route.");
  assert.ok(graph.includes("columns:mobile?2:4"),"The mobile graph layout must use fewer horizontal groups.");
  assert.ok(graph.includes("minZoom:.28"),"The mobile graph must not auto-shrink the whole unfiltered company database to unreadable size.");
  assert.ok(workspace.includes("scope={{companyId,poId,poLineId,componentId}}"));
  assert.ok(workspace.includes("Manufacturing Graph"),"The old Ecosystem tab is replaced by the Manufacturing Graph label.");
  assert.ok(workspace.includes('useState<"ecosystem"|"route">("ecosystem")'),"Manufacturing Universe exposes only shared-data graph and animated 3D route.");
  assert.ok(!workspace.includes("One Component Preview"),"The isolated static fixture preview is not exposed as a live module.");
  assert.ok(workspace.includes("const defaultPO=!context.poId&&!context.poLineId&&!context.operationId"),"An unscoped visit must select one available live PO instead of rendering the entire company database.");
  assert.ok(workspace.includes("targetPO?.lines.find(row=>!row.deletedAt)"),"An unscoped visit must open the first active component line in that PO.");
  assert.ok(!workspace.includes("<SingleComponentRouteGraphDemo/>"),"Manufacturing Universe uses shared normal-module records only.");
});

test("the retired two-company demo importer is removed and reserved DEMO records are archived without touching real IDs",()=>{
  const data=source("src/manufacturingData.ts");
  const importer=source("src/IntelligenceWorkspaces.tsx");
  const exchange=source("src/App.tsx");
  assert.ok(data.includes('marker = "aximach.demo-data-cleanup.v3"'));
  assert.ok(data.includes('row.id.startsWith("DEMO-")'));
  assert.ok(data.includes("supplierFinanceApprovals:archiveRows(canonical.supplierFinanceApprovals)"));
  assert.ok(!importer.includes("loadTwoCompanyDemo"));
  assert.ok(!importer.includes("createAxMachTwoCompanyDemo"));
  assert.ok(importer.includes("One-company / one-PO / one-component manufacturing preview"));
  assert.ok(!exchange.includes("Import Demo Factory"));
});

test("process definitions use stable distinct category colours instead of the legacy shared blue",()=>{
  const palette=source("src/processPalette.ts");
  const directory=source("src/SpecializedDirectoryWorkspace.tsx");
  const route=source("src/RouteFlowWorkspace.tsx");
  const universe=source("src/ManufacturingEcosystemGraph.tsx");
  assert.ok(palette.includes("CATEGORY_COLOURS"));
  assert.ok(palette.includes("LEGACY_DEFAULTS"));
  const requiredColours=[
    ["sawing","#0e9ca6"],["turning","#d28a22"],["wire edm","#7958c8"],
    ["gear cutting","#d35463"],["heat treatment","#2f7fca"],["grinding","#24936d"],
    ["metrology","#b86a35"],["laser cutting","#287aa0"],["forming","#9a5b91"],
    ["fabrication","#6e9439"],["welding","#bd684b"],["finishing","#4d70b5"],
    ["vmc machining","#a17b28"],["deburring","#278f89"],["quality","#8a64b5"],
    ["assembly","#cd7a28"],["packaging","#527d91"],["punching","#b14d72"]
  ];
  for(const [category,colour] of requiredColours){
    assert.ok(palette.includes('"'+category+'":"'+colour+'"'),"missing distinct process colour for "+category);
  }
  assert.equal(new Set(requiredColours.map(([,colour])=>colour)).size,18,"all 18 demo process categories must have distinct colours");
  assert.ok(directory.includes("resolveProcessColor(row)"));
  assert.ok(directory.includes("processPaletteColor(category,processType)"));
  assert.ok(route.includes("resolveProcessColor({"));
  assert.ok(universe.includes("resolveProcessColor({"));
});


test("large interactive manufacturing graphs preserve readable phone zoom and manual pan",()=>{
  const canvas=source("src/ManufacturingGraphCanvas.tsx");
  const demo=source("src/SingleComponentRouteGraphDemo.tsx");
  const universe=source("src/ManufacturingEcosystemGraph.tsx");
  assert.ok(canvas.includes("defaultViewport?:{x:number;y:number;zoom:number}"));
  assert.ok(canvas.includes("defaultViewport={defaultViewport}"));
  assert.ok(demo.includes('matchMedia("(max-width:760px)")'));
  assert.ok(demo.includes("fitView={!compactViewport}"));
  assert.ok(demo.includes("zoom:.68"));
  assert.ok(universe.includes('matchMedia("(max-width:760px)")'));
  assert.ok(universe.includes("fitView={!compactViewport}"));
  assert.ok(universe.includes("zoom:.62"));
});

test("manufacturing route connectors show animated directional pulses without overriding arrow colours",()=>{
  const edge=source("src/ManufacturingRelationshipEdge.tsx");
  const route=source("src/RouteFlowWorkspace.tsx");
  const universe=source("src/ManufacturingEcosystemGraph.tsx");
  const demo=source("src/SingleComponentRouteGraphDemo.tsx");
  const css=source("src/aximach-visual-fixes.css");
  assert.ok(edge.includes("flowMotion?:boolean"));
  assert.ok(edge.includes("<animateMotion dur="));
  assert.ok(route.includes('flowMotion:!denseGraph&&type!=="dependency"&&type!=="queue-waiting"'));
  assert.ok(universe.includes('flowMotion:routeType&&!["dependency","queue-waiting"].includes(link.kind)||["feeds operation","allocated to"].includes(link.kind)'));
  assert.ok(demo.includes('flowMotion:["main","alternate","rework","transport","material"].includes(row.type)'));
  assert.ok(css.includes(".ax-manufacturing-edge-pulse"));
  assert.ok(css.includes("@media(prefers-reduced-motion:reduce)"));
  assert.ok(!css.includes(".ax-ecosystem-flow-canvas .react-flow__arrowhead path{fill:currentColor!important"));
});


test("Manufacturing Universe renders every selected-line BOM material link and attaches unanchored allocations to the first main operation",()=>{
  const graph=source("src/ManufacturingEcosystemGraph.tsx");
  assert.ok(graph.includes("materialProcessLinks=activeRows(data.materialProcessLinks||[]).filter(matchesLine)"));
  assert.ok(graph.includes('const linkId="material-link:"+link.id'));
  assert.ok(graph.includes('if(link.flowType==="Output")edge("operation:"+link.operationId,linkId,"output from operation")'));
  assert.ok(graph.includes('else edge(linkId,"operation:"+link.operationId,"feeds operation")'));
  assert.ok(graph.includes("const firstMainOperation=operations.filter"));
  assert.ok(graph.includes("operations.find(operation=>operation.id===row.anchorOperationId)||firstMainOperation"));
  assert.ok(graph.includes("if(targetOperation)edge(transportId,\"operation:\"+targetOperation.id,\"transport\")"));
});

test("custom process colours override palette defaults while legacy shared blues fall back to category colours",()=>{
  const palette=source("src/processPalette.ts");
  assert.ok(palette.includes("const saved=[record.processColor,record.displayColor]"));
  assert.ok(palette.includes(".find(value=>Boolean(value)&&!LEGACY_DEFAULTS.has(value))"));
  assert.ok(palette.includes("if(saved)return saved"));
});


test("shared graph connector persists BOM process links and carrier links to the correct source records",()=>{
  const connector=source("src/manufacturingGraphConnections.ts");
  assert.ok(connector.includes('afterPrefix(source,["material-link:"])'));
  assert.ok(connector.includes("row.id===materialProcessLink.id?{...row,operationId:operation.id"));
  assert.ok(connector.includes("isInboundMaterialTransport"));
  assert.ok(connector.includes("transportVendorId:vendor.id"));
  assert.ok(connector.includes("vendorIds:[...row.vendorIds,vendor.id]"));
  assert.ok(connector.includes("preferredVendorId:vendor.id"));
});

test("Manufacturing Universe maps machine maintenance plans, work orders and downtime as first-class linked entities",()=>{
  const graph=source("src/ManufacturingEcosystemGraph.tsx");
  assert.ok(graph.includes('"maintenance"|"downtime"'),"Maintenance and downtime need dedicated entity kinds.");
  assert.ok(graph.includes('maintenancePlans=activeRows(data.maintenancePlans||[])'));
  assert.ok(graph.includes('maintenanceWorkOrders=activeRows(data.maintenanceWorkOrders||[])'));
  assert.ok(graph.includes('machineDowntime=activeRows(data.machineDowntime||[])'));
  assert.ok(graph.includes('"has maintenance plan"'));
  assert.ok(graph.includes('"maintenance work"'));
  assert.ok(graph.includes('"affects machine availability"'));
  assert.ok(graph.includes('"recorded under"'));
});

test("Tooling and fixture registers are factory-scoped, lifecycle-tracked and connected to operations",()=>{
 const model=source("src/manufacturingData.ts");
 const master=source("src/ManufacturingMasterWorkspace.tsx");
 const processMap=source("src/LinkedProcessWorkspace.tsx");
 const graph=source("src/ManufacturingEcosystemGraph.tsx");
 const connector=source("src/manufacturingGraphConnections.ts");
 const scope=source("server/tenant-scope.mjs");
 assert.ok(model.includes("toolingAssets:ToolingAssetRecord[]"));
 assert.ok(model.includes("fixtureAssets:FixtureAssetRecord[]"));
 assert.ok(model.includes("resourceUsageEvents:ResourceUsageEventRecord[]"));
 assert.ok(master.includes('tab === "tooling" ? "Tooling Register"'));
 assert.ok(master.includes('tab === "fixtures" ? "Fixtures & Workholding Register"'));
 assert.ok(master.includes("const saveToolingAsset=")&&master.includes("const saveFixtureAsset="));
 assert.ok(master.includes("const saveResourceUsage=")&&master.includes("applyResourceUsageEvent"));
 assert.ok(master.includes("Log event"));
 assert.ok(processMap.includes('id="operation-tooling-assets"'));
 assert.ok(processMap.includes('id="operation-fixture-assets"'));
 assert.ok(processMap.includes("validateOperationResourceAssignments"));
 assert.ok(graph.includes('title:"Tooling & cutting assets"')&&graph.includes('title:"Jigs, fixtures & workholding"'));
 assert.ok(graph.includes('edge("operation:"+row.id,"tooling:"+id,"uses tooling")'));
 assert.ok(graph.includes('edge("operation:"+row.id,"fixture:"+id,"uses fixture")'));
 assert.ok(connector.includes("toolingAssetIds:nextToolingIds"));
 assert.ok(connector.includes("fixtureAssetIds:nextFixtureIds"));
 assert.ok(scope.includes('case "toolingAssets":')&&scope.includes('case "fixtureAssets":'));
 assert.ok(scope.includes("resourceAssignmentsAllowed(row)"));
});

test("Manufacturing Universe graph supports typed connections for tooling, fixtures and components",()=>{
 const connector=source("src/manufacturingGraphConnections.ts");
 assert.ok(connector.includes("compatibleMachineIds:[...new Set"));
 assert.ok(connector.includes("processDefinitionIds:[...new Set"));
 assert.ok(connector.includes("componentIds:[...new Set"));
 assert.ok(connector.includes("Outsourced operations cannot reserve"));
});

test("Manufacturing Universe preferences reveal new tooling and fixture groups without re-enabling previously hidden groups",()=>{
 const model=source("src/manufacturingEcosystemGraphModel.mjs");
 assert.ok(model.includes('["tooling","fixture","resourceEvent"]'));
 assert.ok(model.includes("parsed.version < 5"));
 assert.ok(model.includes("return { version: 5, visibleKinds, visibleLimits: normalizedLimits }"));
});



test("phone Process Map labels remain measured, collision-free and vertically scrollable",()=>{
  const scene=source("src/ProcessScene3D.tsx");
  const layout=source("src/processSceneLabelLayout.js");
  const factory = source("src/FactoryFloorLayout.tsx");
  const factoryVisual = source("src/factory-floor-layout.css");
  const visual=source("src/aximach-visual-fixes.css");
  assert.ok(scene.includes('touchAction:"pan-y"'),"Dense Process Map labels must remain vertically scrollable by touch.");
  assert.ok(layout.includes("operation: { width: 142, height: 100 }"),"Phone collision bounds must match rendered operation cards.");
  assert.ok(visual.includes("width:142px!important;height:100px!important"),"The mobile projected card must use the measured collision footprint.");
});

test("Android 12 WebView installs Object.hasOwn compatibility before loading React Flow", () => {
  const html = source("index.html");
  const fallback = html.indexOf('if (typeof Object.hasOwn !== "function")');
  const moduleEntry = html.indexOf('<script type="module" src="./src/main.tsx"></script>');
  assert.ok(fallback >= 0, "The HTML bootstrap must install Object.hasOwn for older Android WebViews.");
  assert.ok(moduleEntry > fallback, "The compatibility fallback must execute before application dependencies.");
  assert.ok(html.includes("Object.prototype.hasOwnProperty.call(Object(object), propertyKey)"),
    "The fallback must use the native hasOwnProperty implementation and preserve own-property semantics.");
});

test("Android 12 WebView layout uses legacy-compatible viewport height units", () => {
  const base = source("src/styles.css");
  const ui = source("src/aximach-ui.css");
  const visual = source("src/aximach-visual-fixes.css");
  assert.doesNotMatch(base, /dvh/, "The base shell must not depend on unsupported dynamic viewport units.");
  assert.doesNotMatch(ui, /dvh/, "Workspace dimensions must remain compatible with Android WebView 91.");
  assert.doesNotMatch(visual, /dvh/, "Final mobile shell and graph sizing must remain visible on Android 12.");
  assert.ok(visual.includes("height:100vh!important;min-height:100vh!important"), "The mobile shell must occupy the Android WebView viewport.");
});

test("Phone Route Flow fits the first connected process stages instead of pinning a fixed off-canvas viewport",()=>{
  const flow=source("src/RouteFlowWorkspace.tsx");
  assert.ok(flow.includes("focusNodeIds:string[]"),"The phone camera needs an explicit focus set.");
  assert.ok(flow.includes("useNodesInitialized({includeHiddenNodes:true})"),"The phone camera must wait for measured React Flow nodes.");
  assert.ok(flow.includes("const allNodes=getNodes()"),"The phone camera must use the complete measured node objects, not ID-only placeholders.");
  assert.ok(flow.includes("fitView({nodes:focusedNodes,padding:.18"),"The phone camera must fit the actual measured process nodes.");
  assert.ok(!flow.includes("setCenter(phoneViewport.x,phoneViewport.y"),"The initial phone camera must not use a parallel estimated camera transform.");
  assert.ok(flow.includes("selectRouteFlowPhoneFocusNodeIds(lineOperations,operationNodePositions,routeLegs,nodeIds)"),"The phone camera must select a real saved vehicle path using its actual rendered nodes and transport endpoints.");
  assert.ok(flow.includes("? from.x+198"),"A vertical-route vehicle marker must sit in the side corridor, not cover the process card.");
  assert.ok(flow.includes("focusNodeIds={routeFlowGraph.focusNodeIds}"),"The initial phone view must use the graph-derived focus stages.");
  assert.ok(source("src/routeFlowLayout.js").includes("relation!==\"alternate\"&&relation!==\"rework\""),"Alternate/rework branches must not displace the preferred primary route.");
  assert.ok(flow.includes("fitView({nodes:focusedNodes"),"The focus fit must use React Flow measured-node bounds.");
  assert.ok(source("src/routeFlowLayout.js").includes("Math.max(.2, Math.min(.82"),"The camera zoom must be clamped to a usable phone range.");
  assert.ok(flow.includes("useNodesInitialized({includeHiddenNodes:true})"),"The camera must wait until real node dimensions are measured.");
  assert.ok(!flow.includes("setViewport({x:-340,y:-74,zoom:.82}"),"A fixed pan must not push nodes and arrows outside the phone canvas.");
  assert.ok(flow.includes("minZoom={.12}"),"Users must be able to zoom out beyond the old restrictive phone minimum.");
});
test("Shared React Flow phone canvases keep viewport transforms anchored at the top-left",()=>{
  const ui=source("src/aximach-ui.css");
  assert.ok(ui.includes(".route-flow-shared-graph-layer .react-flow__viewport"),"Route Flow must explicitly anchor React Flow viewport transforms.");
  assert.ok(ui.includes(".process-map-graph-shared-layer .react-flow__viewport"),"Process Map must use the same viewport transform origin.");
  assert.ok(ui.includes("transform-origin:0 0!important"),"A centered transform origin shifts tall mobile graphs and arrows off-canvas.");
});

test("Phone manufacturing routes keep transport markers square and mobile text/actions separated",()=>{
  const visual=source("src/aximach-visual-fixes.css");
  assert.ok(visual.includes(".route-flow-workspace .route-flow-stage-card.route-flow-stage-transport"));
  assert.ok(visual.includes("height:56px!important")&&visual.includes("max-height:56px!important"),"Route Flow transport stages must not stretch into tall pills.");
  assert.ok(visual.includes(".manufacturing-universe-workspace .process-orbit-material-flow"));
  assert.ok(visual.includes("grid-template-columns:minmax(0,1fr)!important"),"Phone material routes must stack supplier, carrier and delivery instead of compressing five columns.");
  assert.ok(visual.includes(".component-transport-map-strip .component-transport-leg-details .component-transport-node-actions"));
  assert.ok(visual.includes("flex-wrap:wrap!important")&&visual.includes("min-height:38px!important"),"Transport Edit / Archive controls must wrap into separate touch targets.");
});

test("Phone Process Map procurement rows stack supplier, material, carrier and destination content",()=>{
  const visual=source("src/aximach-visual-fixes.css");
  assert.ok(visual.includes(".linked-process-page .process-material-route-node>strong"));
  assert.ok(visual.includes("grid-column:1!important"),"Every procurement label must use the full phone card width.");
  assert.ok(visual.includes("white-space:normal!important")&&visual.includes("overflow-wrap:anywhere!important"),"Long supplier, material and destination values must wrap.");
  assert.ok(visual.includes(".linked-process-page .process-material-route-node>button.ax-transport-icon-trigger"));
  assert.ok(visual.includes("aspect-ratio:1 / 1!important"),"Inbound transport must remain a square vehicle touch target.");
  assert.ok(visual.includes(".linked-process-page .process-material-route-arrow"));
});


test("Process Map phone camera waits for measured nodes and transport buttons stay circular",()=>{
  const map=source("src/LinkedProcessWorkspace.tsx");
  const visual=source("src/aximach-visual-fixes.css");
  assert.ok(map.includes("useNodesInitialized({includeHiddenNodes:true})"),"Process Map phone camera must wait for actual node dimensions.");
  assert.ok(map.includes("const position=node.position;")&&map.includes("node.measured?.width")&&map.includes("node.measured?.height"),"Process Map phone camera must calculate focus bounds from measured node geometry.");
  assert.ok(map.includes("setViewport({x,y,zoom},{duration:0})"),"Process Map phone camera must apply the measured fit immediately, without an incomplete opening animation.");
  assert.ok(map.includes("const headerInset=")&&map.includes("canvas.height-headerInset-bottomInset"),"Process Map phone camera must reserve space for the overlaid graph header.");
  assert.ok(!map.includes("processMapPhoneDefaultViewport"),"The unmeasured static phone camera must not override the measured camera.");
  assert.ok(visual.includes(".process-map-transport-icon-node>button{"));
  assert.ok(visual.includes("width:50px!important;min-width:50px!important;max-width:50px!important"));
  assert.ok(visual.includes("height:50px!important;min-height:50px!important;max-height:50px!important"));
});

test("React Flow shared canvases keep viewport, node layer, edge layer and nodes out of normal document flow",()=>{
  const visual=source("src/aximach-visual-fixes.css");
  for(const selector of [
    ".route-flow-shared-graph-layer .react-flow__container",
    ".process-map-graph-canvas .react-flow__container",
    ".route-flow-shared-graph-layer .react-flow__nodes",
    ".process-map-graph-canvas .react-flow__edges",
    ".route-flow-shared-graph-layer .react-flow__node",
    ".process-map-graph-canvas .react-flow__node"
  ]) assert.ok(visual.includes(selector),"Missing absolute React Flow layout compatibility for "+selector);
  assert.ok(visual.includes("position:absolute!important;"),"React Flow nodes and coordinate layers must not use document flow.");
  assert.ok(visual.includes("inset:0!important;")&&visual.includes("height:100%!important;"),"Viewport sublayers must stay aligned to the visible canvas bounds.");
});

test("mobile React Flow vehicle buttons remain 44px touch targets after graph zoom",()=>{
  const visual=source("src/aximach-visual-fixes.css");
  assert.ok(visual.includes("width:76px!important;height:76px!important"),"Mobile transport graph nodes must compensate for the initial graph fit zoom.");
  assert.ok(visual.includes("width:68px!important;height:68px!important"),"Mobile vehicle icon buttons must remain large enough for touch.");
});

test("browser and Android graph acceptance inspect rendered endpoint-local SVG arrowheads",()=>{
  const browser=source("tests/aximach-browser-smoke.mjs");
  const android=source("scripts/aximach-android-webview-probe.mjs");
  const edge=source("src/ManufacturingRelationshipEdge.tsx");
  const factoryCss=source("src/factory-floor-layout.css");
  assert.ok(factoryCss.includes(".ax-factory-react-flow-canvas .react-flow__edgelabel-renderer{\n  z-index:1!important;")&&
    factoryCss.includes(".ax-factory-react-flow-canvas .react-flow__nodes{z-index:2!important}"),
    "Factory connector overlays must stay below process cards.");
  for(const script of [browser,android]) {
    assert.ok(script.includes("manufacturing-edge-arrowhead-shape"),"Graph acceptance must inspect the rendered SVG arrowhead shape.");
    assert.ok(!script.includes("manufacturing-edge-marker-symbol"),"Graph acceptance must not depend on cross-SVG marker IDs.");
  }
  assert.ok(edge.includes('data-testid="manufacturing-edge-arrowhead-shape"'));
  assert.ok(edge.includes('data-testid="manufacturing-edge-visible-connector"')&&edge.includes("viewBox={edgeViewBox}"),
    "Every relationship must paint its complete coloured connector in the transformed HTML edge layer.");
  assert.ok(edge.includes("edgeViewPadding=48")&&edge.includes("strokeDasharray={edgeDashArray}"),
    "Visible connectors must retain a padded viewBox and each relationship's dash pattern.");
  assert.ok(edge.includes("props.targetPosition")&&edge.includes("const arrowheadPath="));
  assert.ok(android.includes("routeMetrics.visibleArrowheads<2"),"Android Route Flow must require visible directional arrowheads.");
  assert.ok(android.includes("processMetrics.visibleArrowheads<1"),"Android Process Map must require a visible focused-route arrowhead.");
  assert.ok(android.includes("processMetrics.visibleStrokedEdgePathCount<1"),"Android Process Map must verify actual visible connector paths.");
  assert.ok(android.includes("processMetrics.offFocusEdgeCount!==0"),"Android Process Map must reject detached off-focus connectors.");
});

test("Process Map keeps real saved vehicle transfers connected beside the three-stage phone focus",()=>{
  const map=source("src/LinkedProcessWorkspace.tsx");
  assert.ok(map.includes('legSourceOperationIds.forEach(operationId=>addEdge("operation:"+operationId,id,"transport","transport-from-operation:"+leg.id+":"+operationId,"PICKUP"))'),
    "Every saved process pickup must connect into its actual vehicle node.");
  assert.ok(map.includes('directLegTargetOperationIds.forEach(operationId=>addEdge(id,"operation:"+operationId,"transport","transport-to-operation:"+leg.id+":"+operationId,"DELIVER TO"))'),
    "Every saved direct process delivery must connect out of its actual vehicle node.");
  assert.ok(map.includes("return primaryRoute.slice(0,3).map(operation=>\"operation:\"+operation.id)"),
    "The phone camera must frame the first three process stages and leave the vehicle corridor available by pan/zoom.");
});


test("Route Flow export targets print-ready A0 to A4 sheets and exposes paper controls",async()=>{
  const flow=source("src/RouteFlowWorkspace.tsx");
  assert.ok(flow.includes('aria-label="Export paper size"')&&flow.includes('aria-label="Export orientation"'),
    "The Route Flow export bar must expose paper size and orientation selectors.");
  assert.ok(flow.includes("createPaperSvg")&&flow.includes("createRoutePrintHtml"),
    "Vector and print exports must use the same A-series page layout helper.");
  assert.ok(flow.includes("await downloadBlob(")&&flow.includes("printHtmlDocument("),
    "Downloads must use the Android-capable file bridge and PDF must use native printing when available.");
  const paper=await import("../src/routeExportPaper.mjs");
  const a4=paper.getRoutePaperDimensions("A4","landscape");
  const a0=paper.getRoutePaperDimensions("A0","portrait");
  assert.deepEqual([a4.widthMm,a4.heightMm],[297,210]);
  assert.deepEqual([a0.widthMm,a0.heightMm],[841,1189]);
  assert.deepEqual(["A1","A2","A3","A4"].map(size=>paper.getRoutePaperDimensions(size,"portrait").widthMm),[594,420,297,210]);
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="2600" height="520" viewBox="0 0 2600 520"><rect width="2600" height="520" fill="#fff"/></svg>';
  const paperSvg=paper.createPaperSvg(svg,{paperSize:"A4",orientation:"landscape",title:"A4 route sheet"});
  assert.match(paperSvg,/width="297mm" height="210mm"/);
  assert.match(paperSvg,/A4/);
  const document=paper.createRoutePrintHtml(svg,{paperSize:"A4",orientation:"landscape",title:"AXIMACH route",company:"ASTER",po:"PO-001",component:"BRACKET"});
  assert.match(document,/@page\s*\{[^}]*size:\s*297mm\s+210mm/i);
  assert.ok((document.match(/class="ax-print-page"/g)||[]).length>=2,
    "Long manufacturing routes must be tiled into readable A-series pages rather than reduced to illegible thumbnails.");
  assert.match(document,/ASTER/);
  assert.match(document,/PO-001/);
});

test("Android file download and native print bridge are part of the generated Capacitor app",()=>{
  const helper=source("src/downloadExport.ts");
  const patch=source("scripts/patch-android-download-bridge.py");
  const workflow=source(".github/workflows/build.yml");
  assert.ok(helper.includes("AXIMACH_DOWNLOAD_BRIDGE")&&helper.includes("beginDownload")&&helper.includes("appendDownloadChunk")&&helper.includes("finishDownload"),
    "Android exports must be written through the native Downloads bridge instead of relying on WebView blob-anchor downloads.");
  assert.ok(helper.includes("printHtml")&&helper.includes("printHtmlDocument"),
    "Android PDF export must invoke Android PrintManager when the native bridge is available.");
  assert.ok(patch.includes("MediaStore.Downloads")&&patch.includes("JavascriptInterface")&&patch.includes("PrintManager"),
    "The generated Android activity must save files into the public Downloads/AXIMACH folder and support PDF printing.");
  assert.ok(workflow.includes("scripts/patch-android-download-bridge.py"),
    "The Android CI APK must include the download/print bridge before packaging.");
});

test("Transport Directory supports One-way, Two-way and saved Multi-stop routes",()=>{
  const data=source("src/manufacturingData.ts");
  const directory=source("src/TransportDirectoryWorkspace.tsx");
  const processMap=source("src/LinkedProcessWorkspace.tsx");
  assert.ok(data.includes('export type TransportTripDirection = "One-way" | "Two-way" | "Multi-stop"'));
  assert.ok(data.includes("waypoints?: string[];")&&data.includes("tripDirection: TransportTripDirection"),
    "Transport master records must store their own ordered intermediate stops without changing legacy records.");
  assert.ok(directory.includes('id:"Multi-stop"')&&directory.includes("waypointsText")&&directory.includes("waypoints:"),
    "Transport Directory must create, edit and retain a Multi-stop route's intermediate stop list.");
  assert.ok(directory.includes("options={tripDirectionOptions}")&&directory.includes('{id:"One-way"')&&directory.includes('{id:"Two-way"')&&directory.includes('{id:"Multi-stop"'),
    "The trip pattern picker and filter must offer all three route modes.");
  assert.ok(processMap.includes("newTransportDirection")&&processMap.includes("useState<TransportTripDirection>")&&processMap.includes("directoryRouteWaypoints"),
    "The inline Process Plan route creator must carry the saved multi-stop route into its component transport leg.");
});

test("Mobile navigation is an exclusive off-canvas drawer above page pickers",()=>{
  const app=source("src/App.tsx");
  const visual=source("src/aximach-ui.css");
  const picker=source("src/SearchablePicker.tsx");
  const multi=source("src/SearchableMultiSelect.tsx");
  const vehicle=source("src/VehicleTypePicker.tsx");
  const hook=source("src/useExclusiveFloatingMenu.ts");
  assert.ok(app.includes("closeAllFloatingMenus()")&&app.includes("mobileNavOpen"),
    "Opening the navigation drawer must close every picker left open in the page.");
  for(const component of [picker,multi,vehicle])assert.ok(component.includes("useExclusiveFloatingMenu"),
    "Only one page-level search/dropdown popup may be open at a time.");
  assert.ok(hook.includes("aximach-floating-menu-open")&&hook.includes("aximach-floating-menu-close-all"));
  const visualFixes=source("src/aximach-visual-fixes.css");
  const androidProbe=source("scripts/aximach-android-webview-probe.mjs");
  assert.ok(visual.includes("width:82vw!important;max-width:520px!important;min-width:0!important;right:auto!important;")&&visual.includes("width:100vw!important;height:auto!important;")&&visual.includes("background:rgba(1,8,16,.84)!important;"),
    "The base mobile navigation must retain its blocking backdrop and header-safe positioning.");
  assert.ok(visualFixes.includes("/* Mobile navigation: real off-canvas drawer with a dismissible outside area.")&&
    visualFixes.includes("width:min(336px,88vw)!important;min-width:0!important;max-width:88vw!important;")&&
    visualFixes.includes(".app-shell:has(.route-flow-workspace) .command-rail.mobile-nav-open,")&&
    visualFixes.includes(".app-shell:has(.linked-process-page) .mobile-nav-backdrop{")&&
    visualFixes.includes("left:min(336px,88vw)!important;")&&
    visualFixes.includes("width:calc(100vw - min(336px,88vw))!important;")&&
    visualFixes.includes("pointer-events:auto!important;")&&visualFixes.includes("z-index:2147483504!important;"),
    "The drawer must remain interactive while the dismiss backdrop covers only the area outside its bounds.");
  const browserSmoke=source("tests/aximach-browser-smoke.mjs");
  assert.ok(browserSmoke.includes("phoneDrawerState.nav.width>=phoneDrawerState.viewportWidth*.9")&&
    browserSmoke.includes("phoneDrawerState.navZ<=phoneDrawerState.backdropZ")&&
    browserSmoke.includes("targetIsBackdrop")&&browserSmoke.includes("page.mouse.click(outsidePoint.x,outsidePoint.y)"),
    "Browser acceptance must verify narrow drawer geometry, clickable menu stacking and a genuine outside-backdrop hit target.");
  assert.ok(androidProbe.includes('replace("process-map-graph.png", "mobile-drawer.png")')&&
    androidProbe.includes('await captureScreenshot(drawerScreenshotPath,"Android mobile navigation drawer")')&&
    androidProbe.includes("async function captureScreenshot(path,label)")&&
    androidProbe.includes('send("Page.captureScreenshot"')&&
    androidProbe.includes('execFileSync("adb",["-s",serial,"exec-out","screencap","-p"]')&&
    androidProbe.includes('source:"adb-fallback"')&&
    androidProbe.includes("mobileDrawer:drawerAcceptance")&&
    androidProbe.includes("metrics.drawer.width>=metrics.viewport.width*.9")&&
    androidProbe.includes("metrics.backdrop.left>1")&&
    androidProbe.includes('metrics.drawerPointerEvents!=="auto"')&&
    androidProbe.includes("lastModuleVisibleAtScrollEnd")&&
    androidProbe.includes("outsideDismissTarget")&&
    androidProbe.includes("closeByBackdropTap"),
    "Android acceptance must use the shared DevTools/ADB screenshot helper and still verify drawer capture, layering, scrolling and outside-tap dismissal.");
});

test("Process Map initial phone camera includes a reachable saved transport node",()=>{
  const map=source("src/LinkedProcessWorkspace.tsx");
  const android=source("scripts/aximach-android-webview-probe.mjs");
  assert.ok(map.includes("processMapPhoneFocusNodeIds")&&map.includes("focusedTransportNodeIds"),
    "The focus set must include a saved vehicle transfer when the selected route has one.");
  assert.ok(map.includes("processMapTransportFocusOffset")&&map.includes("compactViewport?"),
    "Phone vehicle nodes must sit in the adjacent visible corridor, not hundreds of graph pixels beyond the focused stages.");
  assert.ok(android.includes("processMetrics.visibleTransportButtons<1"),
    "Android acceptance must keep requiring a visible, tappable vehicle node.");
});

test("Mobile Route Flow stages use a clean full-width card stack without overlapping details",()=>{
  const visual=source("src/aximach-visual-fixes.css");
  const map=source("src/LinkedProcessWorkspace.tsx");
  assert.ok(map.includes('data-route-layout={routeLayout}'),
    "The selected route layout remains connected to the card renderer.");
  assert.ok(visual.includes(".linked-process-page .process-route-flow-track")&&visual.includes("flex-direction:column!important"),
    "Mobile process names, operation numbers, categories and vendor/quantity details must occupy separate card rows.");
  assert.ok(visual.includes("process-route-flow-card")&&visual.includes("route-flow-mobile-step")&&visual.includes("flex-direction:column!important"),
    "The route card styling must be consistent across operation and material stages.");
});


test("phone graph and route export contract uses measured cards and paper-aware packing",()=>{
  const flow=source("src/RouteFlowWorkspace.tsx");
  const processMap=source("src/LinkedProcessWorkspace.tsx");
  const visual=source("src/aximach-visual-fixes.css");
  const canvas=source("src/ManufacturingGraphCanvas.tsx");
  assert.ok(canvas.includes("proOptions={{hideAttribution:true}}"),"Production graph canvases hide React Flow attribution.");
  assert.ok(flow.includes("...(portrait?{height:168}:{})"),"Route Flow mobile node height is explicit and matches its card.");
  assert.ok(processMap.includes("const nodeHeight=compactViewport?210:168")&&processMap.includes("height:nodeHeight"),"Process Map geometry uses the measured mobile card height.");
  assert.ok(flow.includes("buildRouteExportGraphLayout")&&flow.includes("graphLayout.bottomRailStart")&&flow.includes("sourceEdgeGroups"),"A-series exports use topological stages, allocated connector ports and dedicated return lanes.");
  assert.ok(visual.includes(".vehicle-type-picker-overlay")&&visual.includes("align-items:flex-end"),"Vehicle selector is a viewport-safe phone bottom sheet.");
  assert.ok(visual.includes(".route-flow-editor-grid>label")&&visual.includes("grid-template-columns:minmax(0,1fr)!important"),"Phone transport forms stack fields vertically.");
});


test("main dashboard is the AXIMACH Fieldbook with complete navigation and common tasks",()=>{
  const dashboard=source("src/InteractiveDashboard.tsx");
  const ticker=source("src/visuals/NumberTicker.tsx");
  const main=source("src/main.tsx");
  assert.ok(dashboard.includes('<nav className="axdash-modebar"')&&!dashboard.includes("Production desk")&&!dashboard.includes("3D workspace"));
  assert.ok(dashboard.includes('className="axdash-workspace-index"')&&dashboard.includes("QUICK_MODULES.slice(0,6)"),"Overview restores six direct manufacturing workspaces.");
  assert.ok(dashboard.includes("<h2>Manufacturing workspaces</h2>"));
  assert.ok(dashboard.includes("QUICK_MODULES.slice(0,6)"),"Overview restores six common tasks without replacing the complete module catalogue.");
  assert.ok(dashboard.includes('className="axdash-all-modules"')&&dashboard.includes("onOpenModules"),
    "The complete module directory must remain accessible through one clear action.");
  assert.ok(dashboard.includes('label: "Overview"')&&dashboard.includes('label: "Business network"')&&dashboard.includes('label: "Reports"'),
    "Dashboard destinations must use plain-language names.");
  assert.ok(!dashboard.includes("AXIMACH · MANUFACTURING OS"),"The application shell already carries AXIMACH branding.");
  assert.ok(dashboard.includes('import NumberTicker from "./visuals/NumberTicker"')&&dashboard.includes('<NumberTicker value={value} startValue={value} aria-hidden="true" />'),"KPI updates must reuse the existing visual NumberTicker instead of adding a duplicate counter.");
  assert.ok(ticker.includes("useSpring(motionValue, { damping: 60, stiffness: 100 })")&&ticker.includes("springValue.jump(value)")&&ticker.includes("prefersReducedMotion"),"The shared KPI ticker must use a bounded spring and stop immediately for reduced motion.");
  const navStart=dashboard.indexOf('<nav className="axdash-modebar"');
  const navEnd=dashboard.indexOf("</nav>",navStart);
  assert.ok(navStart>=0&&navEnd>navStart,"Dashboard view navigation must remain present.");
  assert.doesNotMatch(dashboard.slice(navStart,navEnd),/<motion/,"Dashboard navigation must remain static and immediately responsive.");
  assert.ok(main.includes('import "./interactive-dashboard-cockpit.css";'));
  const fieldbookVisual=source("src/interactive-dashboard-cockpit.css");
  assert.ok(fieldbookVisual.includes(".axdash-workspace-index-grid"));
  assert.ok(fieldbookVisual.includes(".axdash.dashboard-cockpit-redesign .axdash-modebar"));
  assert.ok(fieldbookVisual.includes("prefers-reduced-motion:reduce"));
});

test("Operations Atlas uses compact fieldbook rows and contains long multi-stage lanes",()=>{
  const atlas=source("src/operations-atlas.css");
  assert.match(atlas,/\.oa-lanes\{[^}]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(atlas,/\.oa-lane-single \.oa-stage\{[^}]*grid-template-columns:58px minmax\(0,1fr\) auto/);
  assert.match(atlas,/\.oa-lane-single \.oa-stage\{[^}]*min-height:68px/);
  assert.match(atlas,/\.oa-lane-stages\{[^}]*width:max-content;min-width:0/);
});
test("3D Command Centre has a dedicated responsive production control-room surface",()=>{
  const app=source("src/App.tsx");
  const visual=source("src/aximach-visual-fixes.css");
  assert.ok(app.includes('className="command-centre-workspace" data-testid="command-centre-workspace"'),
    "The actual Command Centre route must have its own workspace scope.");
  assert.ok(visual.includes(".command-centre-workspace > .hero-command")&&
    visual.includes(".command-centre-workspace .ax-orb-stage")&&
    visual.includes("@media(max-width:760px)"),
    "The existing interactive 3D orb and operational panels must have dedicated desktop and mobile layout rules.");
});

test("Fieldbook navigation and common workspaces are responsive and touch-safe",()=>{
  const visual=source("src/interactive-dashboard.css");
  const fieldbook=source("src/interactive-dashboard-cockpit.css");
  const dashboard=source("src/InteractiveDashboard.tsx");
  assert.ok(dashboard.includes('className="axdash-workspace-index"'));
  assert.ok(dashboard.includes("QUICK_MODULES.slice(0,6)"));
  assert.ok(!dashboard.includes("Production desk")&&!dashboard.includes("3D workspace"));
  assert.ok(fieldbook.includes(".axdash-workspace-index-grid"));
  assert.ok(fieldbook.includes("grid-template-columns:repeat(2,minmax(0,1fr))"));
  assert.ok(fieldbook.includes("min-height:48px"));
  assert.ok(fieldbook.includes("prefers-reduced-motion:reduce"));
});

test("Industrial dashboard uses a dark technical surface and cyan status accents",()=>{
  const dashboard=source("src/InteractiveDashboard.tsx");
  const visual=source("src/interactive-dashboard-cockpit.css");
  const route=source("src/operations-atlas.css");
  assert.ok(dashboard.includes('data-testid="dashboard-common-workspaces"'));
  assert.ok(dashboard.includes("QUICK_MODULES.slice(0,6)"));
  assert.ok(visual.includes("--axdash-bg:#0c1720"));
  assert.ok(visual.includes("--axdash-text:#edf5f7"));
  assert.ok(visual.includes("--axdash-accent:var(--ax-style-accent"));
  assert.ok(visual.includes(".axdash-workspace-index-grid"));
  assert.ok(route.includes(".oa-lane-single .oa-stage"));
  assert.ok(route.includes(".oa-route-stamp"));
});

test("manufacturing SVG edges always paint a visible relationship stroke and zoom-stable arrow",()=>{
  const edge=source("src/ManufacturingRelationshipEdge.tsx");
  assert.ok(edge.includes("invisibleStroke?connector.color:requestedStroke"),
    "Transparent or missing per-edge styles must fall back to the canonical relationship colour.");
  assert.ok(edge.includes("stroke:pulseColour,strokeWidth:edgeStrokeWidth,strokeOpacity:1,opacity:1,fill:\"none\""),
    "The actual SVG path must receive explicit visible stroke paint, not just a marker.");
  assert.ok(edge.includes("arrowLength=11*screenScale")&&edge.includes('data-testid="manufacturing-edge-arrowhead-shape"'),
    "The endpoint-local SVG arrowhead must remain visible at all supported zoom levels.");
  const probe=source("scripts/aximach-android-webview-probe.mjs");
  assert.ok(probe.includes("const edgePathDiagnostics=")&&probe.includes("edgePathDiagnostics,"),
    "Android acceptance must inspect the actual SVG path paint and visibility.");
  assert.ok(probe.includes("paintAlpha(item.stroke)")&&probe.includes("item.edgeOpacity"),
    "Android acceptance must reject invisible strokes and ancestor opacity.");
});

test("React Flow per-edge SVG viewports cannot clip world-coordinate connectors",()=>{
  const visual=source("src/aximach-visual-fixes.css");
  const probe=source("scripts/aximach-android-webview-probe.mjs");
  assert.ok(visual.includes(".route-flow-graph-canvas .react-flow__edge svg")&&
    visual.includes(".process-map-graph-canvas .react-flow__edge svg"),
    "Both manufacturing graph canvases must release per-edge SVG overflow clipping.");
  assert.ok(visual.includes("overflow:visible!important"),
    "Connector SVGs must paint outside their individual viewport bounds.");
  assert.ok(probe.includes("svgOverflow===\"visible\"")&&probe.includes("svgParentOverflow"),
    "Android acceptance must inspect the SVG clip state, not only path bounds and marker metadata.");
});

test("Industrial dashboard uses the order identity and cyan technical palette",()=>{
  const visual=source("src/interactive-dashboard.css");
  const dashboard=source("src/InteractiveDashboard.tsx");
  assert.ok(dashboard.includes('className="axdash-workspace-index"'));
  assert.ok(!dashboard.includes("<h1>Production desk</h1>"));
  assert.ok(!dashboard.includes("3D workspace"));
  assert.ok(!dashboard.includes("AXIMACH · MANUFACTURING OS"),"The app shell already contains the brand; the dashboard must not repeat it.");
  assert.ok(!dashboard.includes("Choose what you need to do."),"The compact masthead must not repeat navigation instructions.");
  const fieldbook=source("src/interactive-dashboard-cockpit.css");
  assert.ok(fieldbook.includes("--axdash-bg:#0c1720"));
  assert.ok(fieldbook.includes("--axdash-accent:var(--ax-style-accent"));
  assert.ok(fieldbook.includes(".axdash-workspace-index-grid"));
});;


test("Operations Atlas selected lens overrides shared pressed-button colour at dashboard scope",()=>{
  const visual=source("src/operations-atlas.css");
  const dashboard=source("src/aximach-main-dashboard-design.css");
  assert.ok(visual.includes(".oa-lens-bar .oa-lens-button.is-active"));
  assert.ok(visual.includes("background:transparent!important"));
  assert.ok(dashboard.includes(".app-shell[data-theme] .page-content .axdash.workspace-page.dashboard-cockpit-redesign[data-testid=\"dashboard-cockpit\"] .oa-atlas .oa-lens-bar .oa-lens-button[aria-pressed=\"true\"]"));
  assert.ok(dashboard.includes("color:#edf5f7!important;")&&dashboard.includes("-webkit-text-fill-color:#edf5f7!important;"),
    "The dashboard-layer override must defeat the global pressed-state foreground and synchronise the active button, WebKit fill and visible label.");
});


test("Operations Atlas browser acceptance waits for the active-lens colour transition",()=>{
  const browser=source("tests/aximach-browser-smoke.mjs");
  const atlas=source("src/operations-atlas.css");
  assert.ok(browser.includes("activeLensTransitionSettled")&&
    browser.includes("style.color===style.webkitTextFillColor")&&
    browser.includes("transitionSettled:activeLensTransitionSettled"),
    "Mobile acceptance must wait for the final computed button/text-fill/label colour rather than sample a transition frame.");
  assert.ok(atlas.includes("transition:color .14s ease,border-color .14s ease"),
    "Keep the source transition contract visible to the regression test.");
});

test("Desktop command acceptance measures the current overview and common-workspace composition",()=>{
  const browser=source("tests/aximach-browser-smoke.mjs");
  const dashboard=source("src/InteractiveDashboard.tsx");
  assert.ok(dashboard.includes('className="axdash-overview-pulse"'));
  assert.ok(dashboard.includes('className="axdash-workspace-index"'));
  assert.ok(browser.includes('pulse:rect(".axdash-overview-pulse")'));
  assert.ok(browser.includes('workspaces:rect(".axdash-workspace-index")'));
  assert.ok(browser.includes("desktopCockpit.pulse.bottom > desktopCockpit.workspaces.top + 2"));
  assert.ok(!browser.includes('aside:rect(".axdash-command-aside")'),
    "Browser acceptance must not require the removed legacy command-aside container.");
});

test("Mobile Fieldbook acceptance measures the Overview layout, not the separate Shop Floor Route atlas",()=>{
  const browser=source("tests/aximach-browser-smoke.mjs");
  const dashboard=source("src/InteractiveDashboard.tsx");
  assert.ok(dashboard.includes('className="axdash-workspace-index"'));
  assert.ok(browser.includes("workspacePanel:rect(element.querySelector(\".axdash-workspace-index\"))"));
  assert.ok(browser.includes("mobileFieldbook.perspectives.some(box=>box.height<44"));
  assert.ok(browser.includes("mobileFieldbook.commonWorkspaces.some(box=>box.height<44"));
  assert.ok(!browser.includes("!mobileFieldbook.atlas"),
    "The Overview viewport assertion must not require an Operations Atlas that only mounts in Shop Floor / Route.");
});

test("AXIMACH dashboard uses concise overview, grouped work routes and technical assets",()=>{
  const dashboard=source("src/InteractiveDashboard.tsx");
  const visual=source("src/interactive-dashboard-cockpit.css");
  const fleet=source("src/MachineFleetPanel.tsx");
  const scene=source("src/ProcessScene3D.tsx");
  const layout=source("src/processSceneLabelLayout.js");
  assert.ok(!dashboard.includes('aria-label="Dashboard background"'));
  assert.ok(!dashboard.includes("factoryBlueprint"));
  assert.ok(dashboard.includes("Operations control"));
  assert.ok(dashboard.includes("A connected view of saved production, route sequence and recorded exceptions."));
  assert.ok(dashboard.includes('data-testid="dashboard-cockpit-operations"'));
  assert.ok(!dashboard.includes("axdash-operation-pulse"));
  assert.ok(dashboard.includes("renderBranchWorklist()"));
  assert.ok(dashboard.includes("selectedWorkBranch"));
  assert.ok(dashboard.includes("selectedWorkOperation"));
  assert.ok(dashboard.includes("type ShopFloorTab ="));
  assert.ok(dashboard.includes('shopFloorTab==="work"'));
  assert.ok(dashboard.includes('shopFloorTab==="factory"'));
  assert.ok(dashboard.includes('shopFloorTab==="assets"'));
  assert.ok(dashboard.includes('shopFloorTab==="route"'));
  assert.ok(dashboard.includes('shopFloorTab==="signals"'));
  assert.ok(dashboard.includes("getFactoryProcessZones(operations)"));
  assert.ok(dashboard.includes("<FactoryFloorLayout operations={operations}"));
  assert.ok(dashboard.includes('label:"Factory layout"'));
  assert.ok(visual.includes(".axdash-shop-floor-tabs"));
  assert.ok(visual.includes(".axdash-overview-next"));
  assert.ok(visual.includes(".axdash-sequence-track"));
  assert.ok(visual.includes(".axdash-stage-inspector"));
  assert.ok(visual.includes(".axdash-sequence-step"));
  assert.ok(visual.includes(".axdash-fleet-filterbar"));
  assert.ok(visual.includes(".ax-full3d-factory-zone-marker"));
  assert.ok(fleet.includes("aria-expanded={active && detailsOpen}"));
  assert.ok(!fleet.includes("Spatial explorer"));
  assert.ok(scene.includes("gl.clearColor(.035,.075,.095,1)"));
  assert.ok(scene.includes("const factoryZones=useMemo"));
  assert.ok(scene.includes("factoryZones.forEach(zone=>"));
  assert.ok(scene.includes("ax-full3d-factory-zone-marker"));
  assert.ok(scene.includes("ax-full3d-factory-marker-number"),"Factory workcells must use compact numeric pins rather than text cards over the 3D geometry.");
  assert.ok(scene.includes("ringColor"),"Selecting a workcell must create a spatial focus ring in the 3D renderer.");
  assert.ok(scene.includes("drawFlow(aisleFrom,aisleTo"));
  assert.ok(dashboard.includes("getFactoryProcessZones(operations)"));





  assert.ok(layout.includes('compactOperations && kind === "operation"'));
  assert.ok(layout.includes("width: 38, height: 38"));
});

test("dashboard background and visual theme selection stay in Settings",()=>{
  const dashboard=source("src/InteractiveDashboard.tsx");
  assert.ok(!dashboard.includes('aria-label="Dashboard background"'));
  assert.ok(dashboard.includes("const background = initialPreferences.background;"));
  assert.ok(dashboard.includes('data-axdash-bg={background}'));
});


test("Main dashboard typography, motion and native desktop chrome meet the precision-console standard",()=>{
  const dashboard=source("src/InteractiveDashboard.tsx");
  const visual=source("src/aximach-main-dashboard-design.css");
  const electron=source("electron/main.cjs");
  assert.ok(dashboard.includes("<h1>Operations control</h1>"),"Overview must use the revised operations-first title.");
  assert.ok(dashboard.includes("A connected view of saved production, route sequence and recorded exceptions."),"Overview copy must explain its actual saved-data scope.");
  assert.ok(visual.includes("axdash-console-sweep"),"The dashboard must include its restrained ambient motion signature.");
  assert.ok(visual.includes("font:700 11px/1.3"),"Operational status labels must not remain at micro-label size.");
  assert.ok(visual.includes("font:450 11px/1.35"),"Workspace descriptions must remain readable.");
  assert.ok(visual.includes("width:22px!important;height:22px!important"),"Quick-access icons must be compact rather than dominate the tile.");
  assert.ok(visual.includes("@media(prefers-reduced-motion:reduce)"),"Decorative motion must respect OS reduced-motion settings.");
  assert.match(electron,/autoHideMenuBar:\s*true/,"Packaged desktop window must not expose the generic menu bar.");
  assert.ok(electron.includes("window.setMenu(null)"),"Packaged AXIMACH window must remove File/Edit/View menu chrome.");
});


test("Dashboard application frame keeps shell navigation and labels readable without changing other modules",()=>{
  const visual=source("src/aximach-main-dashboard-design.css");
  assert.ok(visual.includes('.app-shell:has(> main.page-content[data-active-module="dashboard"]) .command-deck'));
  assert.ok(visual.includes('font:550 12px/1.25 Inter,ui-sans-serif,sans-serif!important'));
  assert.ok(visual.includes('font:600 10px/1.35 "DM Mono",ui-monospace,monospace!important'));
  assert.match(visual, /\.global-footer\{\s*font-size:9px!important/);
  assert.ok(visual.includes("@media(max-width:1050px)"));
});


test("Dashboard Shop Floor sequence cards and selected-stage inspector remain readable",()=>{
  const visual=source("src/aximach-main-dashboard-design.css");
  assert.ok(visual.includes("grid-auto-columns:166px!important"));

  assert.ok(visual.includes("grid-template-rows:12px 20px 24px!important"));
  assert.ok(visual.includes("grid-column:1!important;grid-row:1/4!important;align-self:center!important"));

  assert.ok(visual.includes("width:156px!important;min-width:156px!important;max-width:156px!important"));
  assert.ok(visual.includes("background:#102b40!important"));
  assert.ok(visual.includes("font:650 11.5px/1.3 Inter,ui-sans-serif,sans-serif!important"));
  assert.ok(visual.includes("font:550 12px/1.4 Inter,ui-sans-serif,sans-serif!important"));
});


test("industrial dashboard cards stay compact and selected route stages retain dark readable contrast",()=>{
  const visual=source("src/aximach-main-dashboard-design.css");
  assert.ok(visual.includes("min-height:80px!important"),"Quick-access cards must retain a compact, touch-safe height for the icon and readable title/detail pair.");
  assert.ok(visual.includes("width:170px!important")&&visual.includes("height:96px!important"),"Worklist sequence stages must be large enough to scan without tiny text.");
  assert.ok(visual.includes("background:#132a35!important"),"Route-stage cards must retain the dark industrial surface.");
  assert.ok(visual.includes("content:none!important;display:none!important"),"Decorative pulse rings must not dominate the dashboard.");
});
 
test("Shop Floor factory cell graph retains illustrated nodes, saved Bezier edges and mobile graph controls",()=>{
  const factory=source("src/FactoryFloorLayout.tsx");
  const factoryVisual=source("src/factory-floor-layout.css");
  const dashboard=source("src/InteractiveDashboard.tsx");
  const atlas=source("src/OperationsAtlas.tsx");
  const atlasVisual=source("src/operations-atlas.css");
  const graphCanvas=source("src/ManufacturingGraphCanvas.tsx");
  const relationshipEdge=source("src/ManufacturingRelationshipEdge.tsx");
  assert.ok(factory.includes('data-testid="factory-react-graph"')&&factory.includes('data-testid="factory-graph-node"'));
  assert.ok(factory.includes("MachineGlyph")&&factory.includes("ManufacturingGraphCanvas"),
    "The interactive process graph must retain illustrated machine glyphs and the shared native graph canvas.");
  assert.ok(factory.includes('zoomOnScroll={true}')&&factory.includes('zoomOnPinch={true}')&&
    factory.includes('panOnDrag={true}')&&factory.includes("onNodeClick"),
    "Factory graph must support zoom, pan and direct node selection without transparent click overlays.");
  assert.ok(factory.includes('routeRelationshipEdgeGeometry(connection.relationshipType,from,to,"s-curve"')&&
    factory.includes("flowMotion:!connection.sequenceOnly&&(connection.active||connection.selected||vfxEnabled)"),
    "Saved process relationships must use semantic, geometry-aware curved edges with moving flow markers.");
  assert.ok(factory.includes("groupFactoryCellRelationshipRecords(routeRelationships,zoneByOperationId)")&&
    factory.includes("assignManufacturingGraphPorts(edges)")&&
    factory.includes("<ManufacturingGraphPorts ports={data.ports}/>"),
    "Distinct saved relationship types must remain separate and receive dedicated, collision-free edge ports.");
  assert.ok(factory.indexOf("const graphRouting=useMemo")<factory.indexOf("const graphNodes=useMemo<FactoryCellGraphNode[]>"),
    "Node data must only read the routed edge-port allocation after its graph-routing memo is initialized.");
  assert.ok(factory.includes("focusZones")&&factory.includes("setShowAllCells"),
    "Phone graph must open a selected connected neighbourhood and expose the full graph on demand.");
  assert.ok(factoryVisual.includes(".ax-factory-react-flow-canvas")&&factoryVisual.includes(".ax-factory-graph-node")&&
    factoryVisual.includes(".ax-factory-graph-scope"));
  assert.ok(factoryVisual.includes("top:var(--rf-port-offset,50%)")&&factoryVisual.includes("left:var(--rf-port-offset,50%)")&&
    factoryVisual.includes("position:absolute!important"),
    "Dedicated Factory handles must be positioned around the node perimeter, not stacked in the card centre.");
  assert.ok(graphCanvas.includes("<Controls")&&graphCanvas.includes("<MiniMap")&&graphCanvas.includes("zoomOnPinch={zoomOnPinch}"));
  assert.ok(factory.includes("motionArrow:true")&&relationshipEdge.includes("getBezierPath")&&
    relationshipEdge.includes("manufacturing-edge-flow-arrow")&&relationshipEdge.includes('rotate="auto"')&&
    relationshipEdge.includes("animateMotion"),
    "Factory route arrows must travel along saved Bezier curves in their actual direction.");
  assert.ok(!factory.includes("factory-mobile-cell-grid")&&!factory.includes("ax-factory-mobile-route-link"),
    "Mobile must not fall back to separate cards and text arrows.");
  assert.ok(dashboard.includes('shopFloorTab==="work"&&<>'));
  assert.ok(!dashboard.includes("Ambient effects on"));
  assert.ok(atlas.includes('className="oa-schedule-facts"')&&atlas.includes("oa-stage-selector"));
  assert.ok(atlas.includes('data-testid="resource-transport-handoffs"')&&atlasVisual.includes(".oa-resource-grid"));
  assert.ok(atlas.includes('lens==="flow"&&renderFocus("mobile")'));
});

test("AXIMACH precision brand mark is shared by desktop, mobile, web and native download builds",()=>{
  const app=source("src/App.tsx");
  const styles=source("src/styles.css");
  const index=source("index.html");
  const packageJson=JSON.parse(source("package.json"));
  const workflow=source(".github/workflows/build.yml");
  const logo=source("public/aximach-mark.svg");
  const manifest=source("public/manifest.webmanifest");
  const generator=source("scripts/generate-brand-icons.py");
  assert.ok(app.includes('<img src="./aximach-mark.svg"'),"The same relative vector mark must work in the PC and phone application header.");
  assert.ok(styles.includes(".brand-symbol img")&&styles.includes("@media(max-width:820px)"));
  assert.ok(index.includes('href="./manifest.webmanifest"')&&index.includes('href="./apple-touch-icon.png"'));
  assert.ok(logo.includes('viewBox="0 0 512 512"')&&logo.includes("#102b3b")&&logo.includes("#a5f2f1"));
  assert.ok(manifest.includes("AXIMACH Manufacturing OS")&&manifest.includes("aximach-icon-512.png"));
  assert.ok(packageJson.build.win.icon==="assets/icons/aximach.ico");
  assert.ok(packageJson.build.nsis.installerIcon==="assets/icons/aximach.ico");
  assert.ok(packageJson.build.nsis.uninstallerIcon==="assets/icons/aximach.ico");
  assert.ok(generator.includes("ic_launcher_round.png")&&generator.includes("mipmap-anydpi-v26"));
  assert.ok(workflow.includes("Generate AXIMACH Windows application and installer icons")&&
    workflow.includes("Generate AXIMACH Android launcher and adaptive icons"));
});


test("Factory graph camera can zoom out far enough to fit the complete mobile all-cells graph",()=>{
  const factory=source("src/FactoryFloorLayout.tsx");
  assert.ok(factory.includes("setViewport({x,y,zoom},{duration:0}"));
  assert.ok(factory.includes("setViewport({x:(paneWidth-graphWidth*zoom)/2-bounds.left*zoom"));
  assert.match(factory,/minZoom=\{\.12\}/);
  assert.ok(factory.includes("fitWhenStable"));
  assert.ok(factory.includes("nodeCount={graphNodes.length}"));
  assert.ok(factory.includes("attempt<60"));
  assert.ok(factory.includes("paneWidth>320&&paneHeight>430"));
  assert.equal((factory.match(/const padding=54/g)||[]).length,2,"Fit-to-screen and Fit graph must reserve space for directional arrowheads beyond card bounds.");
  assert.ok(factory.includes("setViewport({x,y,zoom},{duration:0}"));
  assert.ok(factory.includes('?zone.kind==="laser"?{x:720,y:Math.floor(index/2)*208}'));
  assert.ok(factory.includes(':{x:(mobileSlotIndex%2)*360,y:Math.floor(mobileSlotIndex/2)*208}'));
  assert.ok(factory.includes("positions.set(zone.id,position)"));
});
