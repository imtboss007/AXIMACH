import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const demo = read("../src/aximachDemoData.ts");
const route = read("../src/RouteFlowWorkspace.tsx");
const main = read("../src/main.tsx");
const visual = read("../src/aximach-visual-fixes.css");
const showcase = read("../src/RouteFlowShowcase.tsx");

const relationshipTypes = [
  "main", "alternate", "rework", "dependency", "parallel", "merge",
  "split", "follow-on", "feedback", "conditional", "successor",
  "quality-inspection", "hold-release", "outsourced-operation", "tooling-fixture-dependency",
  "setup-changeover", "calibration-dependency", "material-substitution", "scrap-disposition",
  "queue-waiting", "traceability-link"
];

test("removable manufacturing demo seeds all 21 persisted Route Flow relationship types", () => {
  for (const type of relationshipTypes) {
    assert.ok(demo.includes('type:"' + type + '"'), "demo relationship example missing: " + type);
  }
  assert.ok(demo.includes('routeRelationships.push(...examples.map'));
  assert.ok(demo.includes('routeRelationships,followUpAssignments'));
  assert.ok(demo.includes("SYNTHETIC DEMO RELATIONSHIP"));
  const model=read("../src/manufacturingData.ts");
  const registry=read("../src/routeRelationshipStyles.mjs");
  const connections=read("../src/manufacturingGraphConnections.ts");
  for(const type of relationshipTypes){
    assert.ok(model.includes('"'+type+'"'),"ManufacturingData missing persisted type "+type);
    assert.ok(registry.includes('id:"'+type+'"'),"Shared connector registry missing "+type);
    assert.ok(connections.includes('"'+type+'"'),"Graph connection allowlist missing "+type);
  }
});

test("Route Flow graph contains all PO-line operations and renders saved relationship edges", () => {
  assert.ok(route.includes('const lineOperations=routeOperations.filter(operation=>!operation.deletedAt)'));
  assert.ok(route.includes('const primaryLineOperations=lineOperations.filter(operation=>operation.relationType!=="subprocess")'));
  assert.ok(route.includes('lineOperations.filter(operation=>operation.relationType==="subprocess"&&operation.parentId)'));
  assert.ok(route.includes("primaryBottom+220+childIndex*190"),"Subprocess cards need a separate band below the primary route to avoid overlapping sequential stages.");
  assert.ok(route.includes('"SUB-PROCESS"'));
  assert.ok(!route.includes("zIndex:4,"),"Route connector strokes must not be elevated above operation cards.");
  assert.ok(visual.includes(".route-flow-graph-canvas .react-flow__edges"));
  assert.ok(visual.includes(".route-flow-graph-canvas .react-flow__nodes"));
  assert.ok(route.includes('relationships.filter(link=>link.status!=="Disabled")'));
  assert.ok(route.includes('addEdge(link.fromOperationId,link.toOperationId,link.relationshipType'));
  assert.ok(route.includes('const existing=rows.findIndex(row=>row.fromId===fromId&&row.toId===toId&&row.type===type)'));
  assert.ok(route.includes('useState<"cards"|"graph">("graph")'));
  assert.ok(route.includes('sourceHandle:handles.source,targetHandle:handles.target'));
  const portComponent=read("../src/ManufacturingGraphPorts.tsx");
  for (const handle of ["source-right","source-left","source-top","source-bottom","target-right","target-left","target-top","target-bottom"]) {
    assert.ok(portComponent.includes('"'+handle.split("-")[0]+'-"+position'), "missing reusable graph handle side " + handle);
  }
  const sharedPorts=read("../src/manufacturingGraphLayout.mjs");
  assert.ok(route.includes("assignManufacturingGraphPorts(edges)"),"Route Flow must assign an individual handle to each edge endpoint.");
  assert.ok(route.includes('import { assignManufacturingGraphPorts, filterManufacturingGraphEdgesToFocus, routeRelationshipEdgeGeometry } from "./manufacturingGraphLayout.mjs"'));
  assert.ok(sharedPorts.includes("export function assignManufacturingGraphPorts"));
  assert.ok(sharedPorts.includes("export function routeRelationshipEdgeGeometry"));
  assert.ok(sharedPorts.includes("return dx >= 0"));
  assert.ok(sharedPorts.includes("return dy >= 0"));
  assert.ok(sharedPorts.includes('parallel: ["source-bottom","target-bottom"]'));
  assert.ok(sharedPorts.includes('split: ["source-top","target-right"]'));
  assert.ok(sharedPorts.includes('transport: ["source-right-transport","target-left-transport"]'));
});

test("global appearance fix is imported after the older AXIMACH stylesheet and enforces readable light text", () => {
  assert.ok(main.indexOf('import "./aximach-ui.css";') < main.indexOf('import "./aximach-visual-fixes.css";'));
  assert.ok(visual.includes('.app-shell[data-theme="light"]{'), "Theme tokens must be attached to the actual themed app shell.");
  assert.ok(!visual.includes(':root[data-theme="light"]'), "Theme tokens must not be scoped to an attribute the root element does not receive.");
  assert.ok(visual.includes('color:#12263f'), "Default body contrast must remain readable.");
  assert.ok(visual.includes('.app-shell[data-theme="light"] .workspace-title-row h1'));
  assert.ok(visual.includes('.route-flow-graph-node>strong'));
  assert.ok(visual.includes('.ax-full3d-label strong'));
  assert.ok(visual.includes("height:var(--ax-scene-label-content-height)!important"));
  assert.ok(read("../src/ProcessScene3D.tsx").includes("height:sceneLayoutHeight,minHeight:sceneLayoutHeight"), "The scrollable Process Map content retains its measured layout height.");
});


test("Route Flow showcase contains exactly 27 unique route patterns and 9 layout modes", () => {
  const patternStart = showcase.indexOf("const patterns:FlowExample[]");
  const layoutStart = showcase.indexOf("type LayoutExample", patternStart);
  assert.ok(patternStart >= 0 && layoutStart > patternStart, "Route Flow pattern catalogue must remain discoverable.");
  const patternBlock = showcase.slice(patternStart, layoutStart);
  const patternIds = [...patternBlock.matchAll(/\{id:"([^"]+)",title:"/g)].map(match => match[1]);
  assert.equal(patternIds.length, 27, "Route Flow must expose all 27 route-pattern examples.");
  assert.equal(new Set(patternIds).size, 27, "Every route-pattern example must have a unique ID.");
  for (const id of [
    "subcontract-return", "material-substitution", "fixture-gated-start",
    "calibration-gated-qc", "scrap-salvage-disposition", "queue-capacity-release",
    "traceability-genealogy", "quality-hold-release", "multi-part-assembly",
    "dual-supplier-alternate", "first-off-approval", "machine-outage-fallback"
  ]) assert.ok(patternIds.includes(id), "Missing route-pattern example: " + id);

  const layoutsBlock = showcase.slice(layoutStart);
  const layoutIds = [...layoutsBlock.matchAll(/\{id:"([^"]+)",title:"/g)].map(match => match[1]);
  assert.equal(layoutIds.length, 9, "Keep the 9 independent layout modes.");
});


test("mobile Route Flow uses a fresh responsive layout key and exposes live connection count",()=>{
  assert.ok(route.includes('ROUTE_FLOW_GRAPH_LAYOUT_PREFIX="aximach.route-flow.graph-layout.v2:"'),
    "the mobile layout revision must invalidate stale saved coordinates from the earlier graph layout");
  assert.ok(route.includes('data-edge-count={routeFlowDisplayedEdges.length}'));
  assert.ok(route.includes('data-total-edge-count={routeFlowGraph.edges.length}'));
  assert.ok(route.includes('filterManufacturingGraphEdgesToFocus(routeFlowGraph.edges,routeFlowGraph.focusNodeIds)'));
  assert.ok(route.includes('data-testid="route-flow-edge-count"'));
  assert.ok(route.includes('Show all connections'));
  assert.ok(route.includes('Focus selected route'));
  assert.ok(route.includes('fitView={!compactGraphViewport}'));
});

test("mobile Route Flow reset control remains tappable and does not overlap fullscreen",()=>{
  assert.ok(visual.includes(".route-flow-graph-toolbar>button"));
  assert.ok(visual.includes("pointer-events:auto!important"));
  assert.ok(visual.includes("right:64px!important"));
  assert.ok(visual.includes(".route-flow-canvas-tools>button"));
  assert.ok(visual.includes("grid-template-columns:repeat(2,minmax(0,1fr))!important"));
  assert.ok(visual.includes(".route-flow-relationship-panel .route-flow-connector-count-note"));
  assert.ok(visual.includes("opacity:1!important"));
});


test("mobile Process Map isolates focused route links and keeps the full graph available",()=>{
  const process=read("../src/LinkedProcessWorkspace.tsx");
  assert.ok(process.includes("filterManufacturingGraphEdgesToFocus(processMapGraph.edges,processMapPhoneFocusNodeIds)"));
  assert.ok(process.includes("data-total-edge-count={processMapGraph.edges.length}"));
  assert.ok(process.includes("Show all connections"));
  assert.ok(process.includes("Focus selected route"));
});
