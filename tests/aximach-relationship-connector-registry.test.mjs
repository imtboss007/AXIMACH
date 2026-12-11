import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { RELATIONSHIP_CONNECTOR_DEFINITIONS, getRelationshipConnectorStyle } from "../src/routeRelationshipStyles.mjs";
import { routeRelationshipEdgeGeometry } from "../src/manufacturingGraphLayout.mjs";
import { routeRelationshipRequiresCriteria, validateRouteRelationshipCriteria } from "../src/routeRelationshipValidation.mjs";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const routeTypes = RELATIONSHIP_CONNECTOR_DEFINITIONS.filter(item=>item.category==="route").map(item=>item.id);
const expectedRouteTypes = [
  "main","alternate","rework","dependency","parallel","merge","split","follow-on","feedback","conditional","successor",
  "quality-inspection","hold-release","outsourced-operation","tooling-fixture-dependency","setup-changeover",
  "calibration-dependency","material-substitution","scrap-disposition","queue-waiting","traceability-link"
];

test("canonical registry contains 23 unique connector IDs, colours and 21 persisted route types",()=>{
  assert.equal(RELATIONSHIP_CONNECTOR_DEFINITIONS.length,23);
  assert.equal(new Set(RELATIONSHIP_CONNECTOR_DEFINITIONS.map(item=>item.id)).size,23);
  assert.equal(new Set(RELATIONSHIP_CONNECTOR_DEFINITIONS.map(item=>item.lightColor)).size,23);
  assert.equal(new Set(RELATIONSHIP_CONNECTOR_DEFINITIONS.map(item=>item.darkColor)).size,23);
  assert.deepEqual(routeTypes,expectedRouteTypes);
  assert.deepEqual(RELATIONSHIP_CONNECTOR_DEFINITIONS.filter(item=>item.category==="material").map(item=>item.id),["material"]);
  assert.deepEqual(RELATIONSHIP_CONNECTOR_DEFINITIONS.filter(item=>item.category==="transport").map(item=>item.id),["transport"]);
  for(const item of RELATIONSHIP_CONNECTOR_DEFINITIONS){
    const light=getRelationshipConnectorStyle(item.id,false);
    const dark=getRelationshipConnectorStyle(item.id,true);
    assert.equal(light.color,item.lightColor,item.id+" light theme colour");
    assert.equal(dark.color,item.darkColor,item.id+" dark theme colour");
    assert.ok(light.label&&light.symbol&&light.category,item.id+" label/symbol/category");
  }
});

test("every saved route type has geometry and is accepted by all saved-operation entry points",()=>{
  const model=read("src/manufacturingData.ts");
  const geometrySource=read("src/manufacturingGraphLayout.mjs");
  const connections=read("src/manufacturingGraphConnections.ts");
  const flow=read("src/RouteFlowWorkspace.tsx");
  const processMap=read("src/LinkedProcessWorkspace.tsx");
  const routeGraph=read("src/ManufacturingEcosystemGraph.tsx");
  for(const type of routeTypes){
    assert.ok(model.includes('"'+type+'"'),"ManufacturingData union missing "+type);
    assert.ok(connections.includes('"'+type+'"'),"Graph drag-to-connect allowlist missing "+type);
    assert.ok(geometrySource.includes('"'+type+'"')||geometrySource.includes(type+":"),"Graph geometry missing "+type);
    const geometry=routeRelationshipEdgeGeometry(type,{x:40,y:60},{x:420,y:180},"orthogonal",2);
    assert.equal(geometry.edgeType,"manufacturing",type+" uses the shared arrow edge renderer");
    assert.ok(geometry.sourceHandle&&geometry.targetHandle,type+" has directional handles");
    assert.equal(geometry.pathOptions.mode,"smoothstep",type+" has orthogonal route geometry");
  }
  for(const file of [flow,processMap,routeGraph]){
    assert.ok(file.includes("routeRelationshipStyles.mjs"),"A graph surface is missing the shared connector registry");
  }
});

test("the rendered edge component uses registered relationship glyphs and endpoint-local SVG arrowheads",()=>{
  const edge=read("src/ManufacturingRelationshipEdge.tsx");
  assert.ok(edge.includes('getRelationshipConnectorStyle(relationshipType)'),"The edge renderer must resolve the canonical connector definition.");
  assert.ok(edge.includes('data-testid="manufacturing-edge-relationship-glyph"'),"Every edge must expose its visible semantic relationship glyph.");
  assert.ok(edge.includes("connector.symbol"),"The semantic glyph must use the registered relationship symbol.");
  assert.ok(edge.includes('data-testid="manufacturing-edge-arrowhead-shape"'),"Every edge must draw its arrowhead in its own SVG viewport.");
  assert.ok(edge.includes("props.targetPosition")&&edge.includes("const arrowheadPath="),"The arrowhead must point into the destination handle.");
  assert.ok(edge.includes("fill={pulseColour}")&&!edge.includes("<marker"),"The SVG arrowhead must inherit the path colour without relying on a marker URL.");
  for(const position of ["Position.Left","Position.Right","Position.Top","Position.Bottom"])
    assert.ok(edge.includes(position),"Arrow orientation is missing for "+position);
  for(const item of RELATIONSHIP_CONNECTOR_DEFINITIONS){
    assert.ok(edge.includes("connector.symbol"),"Registered glyphs must be rendered for "+item.id);
    assert.ok(item.symbol,"Connector symbol is missing for "+item.id);
  }
});

test("Route Flow, Process Map, Route Graph, legend and showcase use the shared visual registry",()=>{
  const flow=read("src/RouteFlowWorkspace.tsx");
  const processMap=read("src/LinkedProcessWorkspace.tsx");
  const routeGraph=read("src/ManufacturingEcosystemGraph.tsx");
  const legend=read("src/RouteConnectorLegend.tsx");
  const showcase=read("src/RouteFlowShowcase.tsx");
  const css=read("src/aximach-visual-fixes.css");
  assert.ok(flow.includes("RELATIONSHIP_CONNECTOR_DEFINITIONS.map"));
  assert.ok(flow.includes("<RouteConnectorLegend compact/>"));
  assert.ok(flow.includes("Saved Relationship Types (21)"));
  assert.ok(flow.includes("23 connector styles"));
  assert.ok(flow.includes("getRelationshipConnectorStyle(item.id,darkGraph)"));
  assert.ok(processMap.includes("getRelationshipConnectorStyle(type)"));
  assert.ok(routeGraph.includes("getRelationshipConnectorStyle(link.kind)"));
  assert.ok(routeGraph.includes("getRelationshipConnectorStyle(item.id).color") || routeGraph.includes("getRelationshipConnectorStyle(link.kind)"));
  assert.ok(legend.includes("const CONNECTORS = RELATIONSHIP_CONNECTOR_DEFINITIONS"));
  assert.ok(showcase.includes("RELATIONSHIP_CONNECTOR_DEFINITIONS.map"));
  assert.ok(showcase.includes("markerId(edge.kind)"));
  assert.ok(showcase.includes("fill={style.color}"));
  for(const {id,lightColor} of RELATIONSHIP_CONNECTOR_DEFINITIONS){
    assert.ok(css.includes(".route-flow-curve-"+id), "Missing shared class styling for "+id);
    assert.ok(css.includes(lightColor), "Missing shared colour token for "+id);
  }
});

test("both removable manufacturing demo seeds contain every saved relationship type",()=>{
  const generic=read("src/aximachDemoData.ts");
  const importer=read("src/asterPrecisionExample.ts");
  const fixture=JSON.parse(read("src/single-component-route-demo.json"));
  for(const type of routeTypes){
    assert.ok(generic.includes('type:"'+type+'"'),"Generic manufacturing demo missing "+type);
    assert.ok(importer.includes('"'+type+'"'),"ASTER importer missing "+type);
    assert.ok(fixture.edges.some(edge=>edge.type===type),"ASTER graph fixture missing edge "+type);
  }
  assert.equal(fixture.expected.graphEdgeCount,fixture.edges.length);
  assert.equal(fixture.expected.graphNodeCount,64);
  assert.deepEqual(new Set(fixture.expected.routeRelationshipTypes),new Set(RELATIONSHIP_CONNECTOR_DEFINITIONS.map(item=>item.id)));
  assert.equal(fixture.expected.routeRelationshipTypes.length,23);
  assert.ok(fixture.edges.length>=89);
});

test("inspection, hold/release and scrap disposition cannot be saved without criteria",()=>{
  for(const type of ["conditional","rework","quality-inspection","hold-release","scrap-disposition"]){
    assert.equal(routeRelationshipRequiresCriteria(type,"Planned"),true,type+" requires criteria even when planned");
    assert.equal(validateRouteRelationshipCriteria({relationshipType:type,status:"Conditional",condition:""}).ok,false,type+" rejects a blank rule");
    assert.equal(validateRouteRelationshipCriteria({relationshipType:type,status:"Conditional",condition:"Approved inspection / disposition rule"}).ok,true,type+" accepts a written rule");
  }
  assert.equal(routeRelationshipRequiresCriteria("main","Active"),false);
  assert.equal(validateRouteRelationshipCriteria({relationshipType:"main",status:"Active",condition:""}).ok,true);
});

test("ASTER demo persists all 21 route types with required quality and disposition criteria",()=>{
  const importer=read("src/asterPrecisionExample.ts");
  for(const type of ["conditional","rework","quality-inspection","hold-release","scrap-disposition"]){
    const key=type.includes("-")?'"'+type+'"':type;
    assert.ok(importer.includes(key+":"),"ASTER demo must define an explicit criterion for "+type);
  }
  assert.ok(importer.includes("condition: RELATIONSHIP_REQUIRED_CONDITIONS[row.type] || \"\""),
    "ASTER demo must attach the relationship-specific criterion to the saved relationship record.");
  assert.ok(importer.includes("relationshipType: row.type"),"ASTER demo must retain the fixture relationship type.");
});
