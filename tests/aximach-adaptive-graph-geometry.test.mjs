import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { assignManufacturingGraphPorts, filterManufacturingGraphEdgesToFocus, groupFactoryCellRelationshipRecords, groupFactoryCellSequenceRecords, routeRelationshipEdgeGeometry, routeRelationshipHandles } from "../src/manufacturingGraphLayout.mjs";
import { buildRouteFlowOperationPositions } from "../src/routeFlowLayout.js";
import { routeRelationshipRequiresCriteria, validateRouteRelationshipCriteria } from "../src/routeRelationshipValidation.mjs";

const types = ["main", "alternate", "rework", "dependency", "parallel", "merge", "split", "follow-on", "feedback", "conditional", "successor", "transport"];

test("relationship handles follow the actual geometry, including reversed and vertical links", () => {
  assert.deepEqual(routeRelationshipHandles("main", { x: 0, y: 0 }, { x: 300, y: 20 }), ["source-right", "target-left"]);
  assert.deepEqual(routeRelationshipHandles("feedback", { x: 300, y: 20 }, { x: 0, y: 0 }), ["source-left", "target-right"]);
  assert.deepEqual(routeRelationshipHandles("alternate", { x: 40, y: 0 }, { x: 70, y: 300 }), ["source-bottom", "target-top"]);
  assert.deepEqual(routeRelationshipHandles("rework", { x: 70, y: 300 }, { x: 40, y: 0 }), ["source-top", "target-bottom"]);
  assert.deepEqual(routeRelationshipHandles("transport", { x: 0, y: 0 }, { x: 300, y: 0 }), ["source-right", "target-left"]);
  const transportEdge = routeRelationshipEdgeGeometry("transport", { x: 0, y: 0 }, { x: 300, y: 0 }, "orthogonal");
  assert.equal(transportEdge.sourceHandle, "source-right-transport");
  assert.equal(transportEdge.targetHandle, "target-left-transport");
});

test("every manufacturing relationship has an explicit, renderable adaptive edge geometry", () => {
  for (const type of types) {
    const geometry = routeRelationshipEdgeGeometry(type, { x: 0, y: 0 }, { x: 300, y: 30 }, "s-curve");
    assert.equal(geometry.edgeType, "manufacturing", type + " must use the shared manufacturing edge renderer");
    const expectedHandles = type === "transport"
      ? ["source-right-transport", "target-left-transport"]
      : ["source-right", "target-left"];
    assert.deepEqual([geometry.sourceHandle, geometry.targetHandle], expectedHandles, type + " source/target direction");
    assert.ok(geometry.pathOptions && Object.keys(geometry.pathOptions).length > 0, type + " path options");
  }
});

test("curved layouts use Bezier paths rather than straight connectors", () => {
  for (const layout of ["s-curve", "horizontal", "timeline", "radial", "circular", "organic"]) {
    const geometry = routeRelationshipEdgeGeometry("main", { x: 0, y: 0 }, { x: 300, y: 0 }, layout);
    assert.equal(geometry.pathOptions.mode, "bezier", layout + " must use a Bezier curve");
    assert.ok(Number.isFinite(geometry.pathOptions.curvature));
    assert.ok(geometry.pathOptions.curvature > 0, layout + " curvature must be positive");
  }
});

test("orthogonal and swimlane layouts use rounded routed connectors", () => {
  for (const layout of ["orthogonal", "vertical", "swimlane"]) {
    const geometry = routeRelationshipEdgeGeometry("main", { x: 0, y: 0 }, { x: 0, y: 300 }, layout);
    assert.equal(geometry.pathOptions.mode, "smoothstep", layout + " must use an orthogonal route");
    assert.ok(geometry.pathOptions.borderRadius > 0, layout + " corners must be rounded");
    assert.ok(geometry.pathOptions.offset > 0, layout + " must have routing clearance");
  }
});

test("multiple semantic links between the same endpoints receive distinct path geometry", () => {
  const geometries = types.map(type => routeRelationshipEdgeGeometry(type, { x: 0, y: 0 }, { x: 300, y: 0 }, "orthogonal"));
  const signatures = geometries.map(geometry => JSON.stringify(geometry.pathOptions));
  assert.equal(new Set(signatures).size, types.length, "parallel relationship types must not share the same route offset");
  const first = routeRelationshipEdgeGeometry("main", { x: 0, y: 0 }, { x: 300, y: 0 }, "s-curve", 0);
  const second = routeRelationshipEdgeGeometry("main", { x: 0, y: 0 }, { x: 300, y: 0 }, "s-curve", 1);
  assert.notEqual(first.pathOptions.curvature, second.pathOptions.curvature, "same-type parallel edges need separate curves");
});

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");

test("Factory cell graph preserves distinct saved relationship types and routes every edge through a separate physical port",()=>{
  const zoneByOperationId=new Map([
    ["cut-a","cell-cut"],["cut-b","cell-cut"],
    ["mill-a","cell-mill"],["mill-b","cell-mill"]
  ]);
  const grouped=groupFactoryCellRelationshipRecords([
    {id:"main-a",fromOperationId:"cut-a",toOperationId:"mill-a",relationshipType:"main",status:"Active"},
    {id:"main-b",fromOperationId:"cut-b",toOperationId:"mill-b",relationshipType:"main",status:"Planned"},
    {id:"alternate-a",fromOperationId:"cut-a",toOperationId:"mill-b",relationshipType:"alternate",status:"Active"},
    {id:"disabled-a",fromOperationId:"cut-a",toOperationId:"mill-a",relationshipType:"rework",status:"Disabled"},
    {id:"same-cell",fromOperationId:"cut-a",toOperationId:"cut-b",relationshipType:"dependency",status:"Active"}
  ],zoneByOperationId);
  assert.deepEqual(grouped.map(link=>[link.from,link.to,link.relationshipType,link.records.length]),[
    ["cell-cut","cell-mill","alternate",1],
    ["cell-cut","cell-mill","main",2]
  ],"Different relationship types must remain distinct while duplicate same-type cell links can be represented together.");
  const graphEdges=grouped.map((link,index)=>{
    const geometry=routeRelationshipEdgeGeometry(link.relationshipType,{x:0,y:0},{x:340,y:0},"s-curve",index,index);
    return {id:link.relationshipType,source:link.from,target:link.to,sourceHandle:geometry.sourceHandle,targetHandle:geometry.targetHandle};
  });
  const routed=assignManufacturingGraphPorts(graphEdges);
  assert.notEqual(routed.edges[0].sourceHandle,routed.edges[1].sourceHandle,"Parallel semantic links need separate source handles.");
  assert.notEqual(routed.edges[0].targetHandle,routed.edges[1].targetHandle,"Parallel semantic links need separate target handles.");
  assert.notEqual(
    routeRelationshipEdgeGeometry("main",{x:0,y:0},{x:340,y:0},"s-curve",0,0).pathOptions.curvature,
    routeRelationshipEdgeGeometry("alternate",{x:0,y:0},{x:340,y:0},"s-curve",1,1).pathOptions.curvature,
    "Semantic relationship types must receive visibly different curved geometry."
  );
});

test("Route Flow, Process Map and Manufacturing Universe share the adaptive edge geometry", () => {
  const route = read("../src/RouteFlowWorkspace.tsx");
  const process = read("../src/LinkedProcessWorkspace.tsx");
  const universe = read("../src/ManufacturingEcosystemGraph.tsx");
  for (const [name, source] of [["Route Flow", route], ["Process Map", process], ["Manufacturing Universe", universe]]) {
    assert.ok(source.includes("routeRelationshipEdgeGeometry"), name + " must consume the shared edge geometry");
  }
  assert.ok(process.includes('buildRouteFlowOperationPositions(graphOperations,processMapLayout,compactViewport)'),
    "Process Map must apply the selected layout to the actual graph nodes");
  assert.ok(process.includes("branchAccent,routeLayout,componentParts,data.bomLines,compactViewport]"),
    "The Process Map graph memo must rebuild when the selected layout changes");
  assert.ok(!route.includes("const graphEdgeType=routeLayout==="),
    "Route Flow must not force one edge shape across the whole graph");
  const canvas = read("../src/ManufacturingGraphCanvas.tsx");
  const edgeRenderer = read("../src/ManufacturingRelationshipEdge.tsx");
  assert.ok(canvas.includes("DEFAULT_MANUFACTURING_EDGE_TYPES"), "Shared canvas must register the custom edge renderer.");
  assert.ok(edgeRenderer.includes("getBezierPath") && edgeRenderer.includes("getSmoothStepPath"),
    "Custom edge renderer must use supported React Flow path utilities.");
});

test("part-specific PO lines with the same branch name occupy separate graph lanes",()=>{
 const positions=buildRouteFlowOperationPositions([
  {id:"part-a-op-1",poLineId:"line-a",componentId:"component-1",branch:"Main route",sequence:1},
  {id:"part-b-op-1",poLineId:"line-b",componentId:"component-1",branch:"Main route",sequence:1}
 ],"vertical",true);
 assert.deepEqual(positions["part-a-op-1"],{x:62,y:420});
 assert.deepEqual(positions["part-b-op-1"],{x:482,y:420});
});
test("multiple sub-parts on one PO line keep separate process lanes and arrow sequences",()=>{
 const positions=buildRouteFlowOperationPositions([
  {id:"shaft-op-1",poLineId:"line-shared",componentId:"component-1",partId:"shaft",branch:"Main route",sequence:1},
  {id:"shaft-op-2",poLineId:"line-shared",componentId:"component-1",partId:"shaft",branch:"Main route",sequence:2},
  {id:"bracket-op-1",poLineId:"line-shared",componentId:"component-1",partId:"bracket",branch:"Main route",sequence:1},
  {id:"bracket-op-2",poLineId:"line-shared",componentId:"component-1",partId:"bracket",branch:"Main route",sequence:2}
 ],"vertical",true);
 assert.notEqual(positions["shaft-op-1"].x,positions["bracket-op-1"].x);
 assert.equal(positions["shaft-op-2"].y-positions["shaft-op-1"].y,204);
 assert.equal(positions["bracket-op-2"].y-positions["bracket-op-1"].y,204);
});
test("part routes keep their own branch sequence rather than stacking shared Main route names",()=>{
 const positions=buildRouteFlowOperationPositions([
  {id:"a-main-1",poLineId:"line-a",branch:"Main route",sequence:1},
  {id:"a-main-2",poLineId:"line-a",branch:"Main route",sequence:2},
  {id:"b-main-1",poLineId:"line-b",branch:"Main route",sequence:1},
  {id:"b-main-2",poLineId:"line-b",branch:"Main route",sequence:2}
 ],"vertical",true);
 assert.equal(positions["a-main-2"].y-positions["a-main-1"].y,204);
 assert.equal(positions["b-main-2"].y-positions["b-main-1"].y,204);
 assert.notEqual(positions["a-main-1"].x,positions["b-main-1"].x);
});
test("graph edge renderer draws an explicit visible arrowhead and mobile views avoid fit-all zoom",()=>{
 const route=read("../src/RouteFlowWorkspace.tsx");
 const process=read("../src/LinkedProcessWorkspace.tsx");
 const edge=read("../src/ManufacturingRelationshipEdge.tsx");
 const scene=read("../src/ProcessScene3D.tsx");
 assert.ok(edge.includes('data-testid="manufacturing-edge-arrowhead"'),"custom graph edges must render explicit directional arrowheads");
 assert.ok(route.includes("fitView={!compactGraphViewport}"),"Route Flow must not auto-shrink the complete graph on phones");
 assert.ok(process.includes("fitView={!compactViewport}"),"Process Map must not auto-shrink the complete graph on phones");
 assert.ok(process.includes('const [compactViewport,setCompactViewport]=useState'),"Process Map must react to orientation changes");
 assert.ok(process.includes("componentParts,data.bomLines,compactViewport]"),"Process Map graph positions must refresh after viewport changes");
 assert.ok(process.includes("const targetOperationIds=[...new Set(["),"part material allocations must route to all BOM-consuming operations");
 assert.ok(route.includes("const targetOperationsForMaterial=(entry:any)=>")&&route.includes("targets.forEach(target=>"),"Route Flow material and inbound vehicle stages must feed every linked process.");
 assert.ok(scene.includes("frameBatches")&&scene.includes("lastRender<32"),"3D renderer must batch GPU work and cap frame rendering");
 assert.ok(scene.includes("IntersectionObserver")&&scene.includes('document.addEventListener("visibilitychange"'),"3D renderer must pause when off-screen or backgrounded");
});
test("conditional route criteria are required before saving a conditional relationship",()=>{
 assert.equal(routeRelationshipRequiresCriteria("conditional","Active"),true);
 assert.deepEqual(validateRouteRelationshipCriteria({relationshipType:"conditional",status:"Active",condition:""}),{ok:false,reason:"condition-required"});
 assert.deepEqual(validateRouteRelationshipCriteria({relationshipType:"conditional",status:"Active",condition:"   "}),{ok:false,reason:"condition-required"});
 assert.deepEqual(validateRouteRelationshipCriteria({relationshipType:"conditional",status:"Planned",condition:"Inspection result = Accepted"}),{ok:true,reason:""});
});
test("rework and any relationship explicitly marked Conditional require an acceptance rule",()=>{
 assert.deepEqual(validateRouteRelationshipCriteria({relationshipType:"rework",status:"Conditional",condition:""}),{ok:false,reason:"condition-required"});
 assert.deepEqual(validateRouteRelationshipCriteria({relationshipType:"alternate",status:"Conditional",condition:""}),{ok:false,reason:"condition-required"});
 assert.deepEqual(validateRouteRelationshipCriteria({relationshipType:"rework",status:"Conditional",condition:"Inspection result = Rejected"}),{ok:true,reason:""});
});
test("ordinary active and planned relationships do not require conditional criteria",()=>{
 assert.deepEqual(validateRouteRelationshipCriteria({relationshipType:"main",status:"Active",condition:""}),{ok:true,reason:""});
 assert.deepEqual(validateRouteRelationshipCriteria({relationshipType:"alternate",status:"Planned",condition:""}),{ok:true,reason:""});
});




test("A-series route exports keep topological stage order and left-to-right rows", async () => {
  const { orderRouteExportNodes, buildRouteExportPositions } = await import("../src/routeExportLayout.mjs");
  const nodes = [{id:"transport-1"},{id:"transport-2"},{id:"transport-3"},{id:"operation-1"}];
  const ordered = orderRouteExportNodes(nodes,[ 
    {source:"transport-1",target:"transport-2"},
    {source:"transport-2",target:"transport-3"},
    {source:"transport-3",target:"operation-1"}
  ]);
  assert.deepEqual(ordered.map(node=>node.id),["transport-1","transport-2","transport-3","operation-1"]);
  const positions = buildRouteExportPositions(4,3,{nodeW:240,nodeH:206,gapX:72,gapY:76,startX:54,startY:154});
  assert.deepEqual(positions.map(({x,y,row,column})=>({x,y,row,column})),[
    {x:54,y:154,row:0,column:0},
    {x:366,y:154,row:0,column:1},
    {x:678,y:154,row:0,column:2},
    {x:54,y:436,row:1,column:0}
  ]);
});

test("A-series export connector labels stay clear of vertical and row-transition arrows", async () => {
  const { buildRouteExportConnectorGeometry } = await import("../src/routeExportLayout.mjs");
  const vertical = buildRouteExportConnectorGeometry(
    {x:54,y:154,row:0,column:0},{x:54,y:436,row:1,column:0},
    {nodeW:240,nodeH:206,lane:0,index:0}
  );
  assert.ok(vertical.labelX > vertical.source.x, "vertical labels must sit beside the arrow shaft");
  assert.ok(Math.abs(vertical.labelX-(vertical.source.x))>=18, "vertical label must sit outside the arrow shaft");
  const wrap = buildRouteExportConnectorGeometry(
    {x:678,y:154,row:0,column:2},{x:54,y:436,row:1,column:0},
    {nodeW:240,nodeH:206,lane:0,index:1}
  );
  assert.ok(wrap.labelY < (wrap.source.y+wrap.target.y)/2, "row-transition label must be lifted off the connector");
  assert.match(wrap.path,/C/);
});

test("source, target and transport handles share one physical-side port allocation", async () => {
  const { assignManufacturingGraphPorts } = await import("../src/manufacturingGraphLayout.mjs");
  const result = assignManufacturingGraphPorts([
    {id:"transport-out",source:"junction",target:"transport-node",sourceHandle:"source-right-transport",targetHandle:"target-left-transport"},
    {id:"ordinary-out",source:"junction",target:"ordinary-node",sourceHandle:"source-right",targetHandle:"target-left"},
    {id:"ordinary-in",source:"other-node",target:"junction",sourceHandle:"source-right",targetHandle:"target-right"}
  ]);
  const rightSide = result.portsByNode.junction.filter(port => port.position === "right");
  assert.equal(rightSide.length, 3, "all endpoint families on one physical side must be allocated");
  assert.deepEqual(rightSide.map(port => port.offset), [12, 50, 88]);
  assert.equal(new Set(rightSide.map(port => port.offset)).size, 3, "no two handles may occupy the same physical offset");
  assert.deepEqual(rightSide.map(port => port.id), [
    "source-right-transport-0",
    "source-right-1",
    "target-right-2"
  ]);
  assert.deepEqual(rightSide.map(port => port.type), ["source", "source", "target"]);
});

test("high-fan-in and high-fan-out relationships receive distinct edge ports", async () => {
  const { assignManufacturingGraphPorts } = await import("../src/manufacturingGraphLayout.mjs");
  const input = [
    {id:"e1",source:"a",target:"b",sourceHandle:"source-right",targetHandle:"target-left"},
    {id:"e2",source:"a",target:"c",sourceHandle:"source-right",targetHandle:"target-left"},
    {id:"e3",source:"a",target:"d",sourceHandle:"source-right",targetHandle:"target-left"},
    {id:"e4",source:"e",target:"b",sourceHandle:"source-right",targetHandle:"target-left"}
  ];
  const result = assignManufacturingGraphPorts(input);
  assert.deepEqual(result.edges.map(edge=>edge.sourceHandle),["source-right-0","source-right-1","source-right-2","source-right-0"]);
  assert.deepEqual(result.edges.slice(0,3).map(edge=>result.portsByNode.a.find(port=>port.id===edge.sourceHandle).offset),[12,50,88]);
  assert.deepEqual(result.edges.filter(edge=>edge.target==="b").map(edge=>edge.targetHandle),["target-left-0","target-left-1"]);
  assert.equal(result.portsByNode.b.length,2);
});

test("A-series route export uses topological columns and barycentric stage ordering", async () => {
  const { buildRouteExportGraphLayout, buildRouteExportConnectorGeometry } = await import("../src/routeExportLayout.mjs");
  const nodes=[{id:"start-a"},{id:"start-b"},{id:"stage-a"},{id:"stage-b"},{id:"finish"}];
  const edges=[
    {id:"a-stage",source:"start-a",target:"stage-b"},
    {id:"b-stage",source:"start-b",target:"stage-a"},
    {id:"a-finish",source:"stage-a",target:"finish"},
    {id:"b-finish",source:"stage-b",target:"finish"},
    {id:"skip",source:"start-a",target:"finish"}
  ];
  const layout=buildRouteExportGraphLayout(nodes,edges,{nodeW:240,nodeH:206,gapX:72,gapY:52,startX:54,startY:154});
  assert.equal(layout.ranks["start-a"],0);
  assert.equal(layout.ranks["start-b"],0);
  assert.equal(layout.ranks["stage-a"],1);
  assert.equal(layout.ranks["stage-b"],1);
  assert.equal(layout.ranks.finish,2);
  assert.equal(layout.positionsById["start-a"].x,layout.positionsById["start-b"].x);
  assert.equal(layout.positionsById["stage-a"].x,layout.positionsById["stage-b"].x);
  assert.ok(layout.positionsById["start-a"].y!==layout.positionsById["start-b"].y);
  assert.ok(layout.height>layout.bottomRailStart,"the export reserves space below all cards for long-range return links");
  const adjacent=buildRouteExportConnectorGeometry(layout.positionsById["start-a"],layout.positionsById["stage-b"],{nodeW:240,nodeH:206});
  assert.equal(adjacent.mode,"adjacent");
  const long=buildRouteExportConnectorGeometry(layout.positionsById["start-a"],layout.positionsById.finish,{
    nodeW:240,nodeH:206,railY:layout.bottomRailStart
  });
  assert.equal(long.mode,"return-lane");
  assert.match(long.path,/V .* H .* V/,"long-range relationships must use a dedicated orthogonal return lane");
});


test("compact graph focus keeps only links between visible route nodes",()=>{
 const edges=[
  {id:"remote-in",source:"remote",target:"stage-a"},
  {id:"stage-to-vehicle",source:"stage-a",target:"vehicle"},
  {id:"vehicle-to-stage",source:"vehicle",target:"stage-b"},
  {id:"remote-out",source:"stage-b",target:"remote-2"}
 ];
 assert.deepEqual(
  filterManufacturingGraphEdgesToFocus(edges,["stage-a","vehicle","stage-b"]),
  [edges[1],edges[2]]
 );
 assert.deepEqual(filterManufacturingGraphEdgesToFocus(edges,[]),edges);
 const first=assignManufacturingGraphPorts(edges.slice(1,3));
 const second=assignManufacturingGraphPorts(first.edges);
 assert.deepEqual(second.edges,first.edges,"re-allocating a focused graph must preserve semantic handle IDs");
 assert.deepEqual(second.portsByNode,first.portsByNode,"re-allocating a focused graph must preserve physical port sides and offsets");
});

test("manufacturing connector overlay parser includes all routed Bezier control points", () => {
  const edgeRenderer = read("../src/ManufacturingRelationshipEdge.tsx");
  const literal = edgeRenderer.match(/path\.match\((\/[^/]+\/[a-z]+)\)/)?.[1];
  assert.ok(literal, "The edge renderer must expose its SVG coordinate matcher.");
  const delimiter = literal.lastIndexOf("/");
  const coordinatePattern = new RegExp(literal.slice(1, delimiter), literal.slice(delimiter + 1));
  const routedPath = "M 160 140 C 40 140 30 360 240 360";
  const coordinates = (routedPath.match(coordinatePattern) || []).map(Number);
  assert.deepEqual(coordinates, [160, 140, 40, 140, 30, 360, 240, 360],
    "The parser must read source, both Bezier control points and target coordinates.");
  const xs = coordinates.filter((_, index) => index % 2 === 0);
  const ys = coordinates.filter((_, index) => index % 2 === 1);
  assert.equal(Math.min(...xs) - 48, -18, "The viewBox must include the leftmost curve control point.");
  assert.equal(Math.max(...xs) - Math.min(...xs) + 96, 306, "The viewBox width must include the full routed curve.");
  assert.equal(Math.min(...ys) - 48, 92, "The viewBox must include the topmost curve control point.");
  assert.equal(Math.max(...ys) - Math.min(...ys) + 96, 316, "The viewBox height must include the full routed curve.");
  assert.ok(edgeRenderer.includes("Math.min(...edgeXs)") && edgeRenderer.includes("Math.max(...edgeYs)"),
    "The overlay bounds must be derived from the parsed path extents, not endpoint coordinates only.");
});

test("Factory graph shows sequence-only arrows without presenting them as saved route relationships", () => {
  const zones = new Map([
    ["cut-a","cell-cut"],["mill-a","cell-mill"],["turn-a","cell-turn"],
    ["cut-b","cell-cut"],["mill-b","cell-mill"],["inspect-b","cell-inspection"],
    ["cut-alt","cell-cut"],["edm-alt","cell-edm"]
  ]);
  const operations = [
    {id:"cut-a",poId:"po-a",poLineId:"line-a",componentId:"component-a",branch:"Main route",sequence:1},
    {id:"mill-a",poId:"po-a",poLineId:"line-a",componentId:"component-a",branch:"Main route",sequence:2},
    {id:"turn-a",poId:"po-a",poLineId:"line-a",componentId:"component-a",branch:"Main route",sequence:3},
    {id:"cut-b",poId:"po-b",poLineId:"line-b",componentId:"component-b",branch:"Main route",sequence:1},
    {id:"mill-b",poId:"po-b",poLineId:"line-b",componentId:"component-b",branch:"Main route",sequence:2},
    {id:"inspect-b",poId:"po-b",poLineId:"line-b",componentId:"component-b",branch:"Main route",sequence:3},
    {id:"cut-alt",poId:"po-a",poLineId:"line-a",componentId:"component-a",branch:"Alternate route",sequence:1},
    {id:"edm-alt",poId:"po-a",poLineId:"line-a",componentId:"component-a",branch:"Alternate route",sequence:2}
  ];
  const explicit = [{id:"saved-mill-turn",fromOperationId:"mill-a",toOperationId:"turn-a",relationshipType:"main",status:"Active"}];
  const connectors = groupFactoryCellSequenceRecords(operations,zones,explicit);
  assert.deepEqual(connectors.map(link=>[link.from,link.to,link.sequenceOnly,link.records.length]),[
    ["cell-cut","cell-edm",true,1],["cell-cut","cell-mill",true,2],["cell-mill","cell-inspection",true,1]
  ]);
  assert.ok(!connectors.some(link=>link.from==="cell-mill"&&link.to==="cell-turn"),"An explicit relationship must not be duplicated.");
  assert.ok(connectors.every(link=>link.records.every(record=>record.poLineId&&record.componentId&&record.branch)),"Sequence links retain PO-line/component/branch provenance.");
  const ambiguous=groupFactoryCellSequenceRecords([
    {id:"parallel-a",poId:"po-c",poLineId:"line-c",componentId:"component-c",branch:"Main route",sequence:1},
    {id:"parallel-b",poId:"po-c",poLineId:"line-c",componentId:"component-c",branch:"Main route",sequence:1},
    {id:"next",poId:"po-c",poLineId:"line-c",componentId:"component-c",branch:"Main route",sequence:2}
  ],new Map([["parallel-a","cell-cut"],["parallel-b","cell-edm"],["next","cell-mill"]]));
  assert.equal(ambiguous.length,0,"Parallel operations must not receive an invented predecessor.");
  const factory=read("../src/FactoryFloorLayout.tsx"),edge=read("../src/ManufacturingRelationshipEdge.tsx");
  assert.ok(factory.includes("groupFactoryCellSequenceRecords")&&factory.includes("ax-factory-sequence-sample"));
  assert.ok(factory.includes("sequenceOnly:Boolean(connection.sequenceOnly)")&&edge.includes("data-sequence-only="));
});
