import test from "node:test";
import assert from "node:assert/strict";
import { loadRouteFlowGraphLayout, saveRouteFlowGraphPosition } from "../src/routeFlowGraphLayout.mjs";
import { buildRouteFlowOperationPositions, calculateRouteFlowPhoneViewport } from "../src/routeFlowLayout.js";

test("Route Flow graph layout loads valid saved node coordinates", () => {
  assert.deepEqual(
    loadRouteFlowGraphLayout(JSON.stringify({ "operation-a": { x: 120, y: 240 } })),
    { "operation-a": { x: 120, y: 240 } }
  );
});

test("Route Flow graph layout ignores malformed JSON, invalid IDs and invalid coordinates", () => {
  assert.deepEqual(loadRouteFlowGraphLayout("{broken"), {});
  assert.deepEqual(
    loadRouteFlowGraphLayout(JSON.stringify({
      "": { x: 1, y: 2 },
      "operation-b": { x: Number.NaN, y: 2 },
      "operation-c": { x: 10, y: 30 }
    })),
    { "operation-c": { x: 10, y: 30 } }
  );
});

test("Route Flow graph layout clamps extreme coordinates and preserves other nodes", () => {
  const updated = saveRouteFlowGraphPosition(
    JSON.stringify({ "operation-a": { x: 10, y: 20 } }),
    "operation-b",
    { x: 250000, y: -250000 }
  );
  assert.deepEqual(loadRouteFlowGraphLayout(updated), {
    "operation-a": { x: 10, y: 20 },
    "operation-b": { x: 100000, y: -100000 }
  });
});

test("Route Flow graph layout rejects invalid writes without losing existing positions", () => {
  const existing = JSON.stringify({ "operation-a": { x: 10, y: 20 } });
  assert.deepEqual(
    loadRouteFlowGraphLayout(saveRouteFlowGraphPosition(existing, "", { x: 1, y: 2 })),
    { "operation-a": { x: 10, y: 20 } }
  );
  assert.deepEqual(
    loadRouteFlowGraphLayout(saveRouteFlowGraphPosition(existing, "operation-b", { x: Infinity, y: 2 })),
    { "operation-a": { x: 10, y: 20 } }
  );
});

import { selectRouteFlowPhoneFocusNodeIds } from "../src/routeFlowLayout.js";

test("Route Flow phone focus selects the first connected stages of the longest primary part route", () => {
  const operations=[
    {id:"component-entry",sequence:1,branch:"Main route",partId:"__component__"},
    {id:"shaft-1",sequence:2,branch:"Shaft subassembly",partId:"shaft"},
    {id:"shaft-2",sequence:3,branch:"Shaft subassembly",partId:"shaft"},
    {id:"shaft-3",sequence:4,branch:"Shaft subassembly",partId:"shaft"},
    {id:"shaft-4",sequence:5,branch:"Shaft subassembly",partId:"shaft"},
    {id:"bracket-1",sequence:6,branch:"Bracket subassembly",partId:"bracket"},
    {id:"bracket-2",sequence:7,branch:"Bracket subassembly",partId:"bracket"},
    {id:"rework-1",sequence:8,branch:"Rework route",partId:"shaft",relationType:"rework"},
    {id:"rework-2",sequence:9,branch:"Rework route",partId:"shaft",relationType:"rework"},
    {id:"alternate-1",sequence:10,branch:"Alternate route",partId:"shaft",relationType:"alternate"},
    {id:"alternate-2",sequence:11,branch:"Alternate route",partId:"shaft",relationType:"alternate"},
    {id:"nested",sequence:12,branch:"Shaft subassembly",partId:"shaft",relationType:"subprocess"}
  ];
  assert.deepEqual(selectRouteFlowPhoneFocusNodeIds(operations),["shaft-1","shaft-2","shaft-3"]);
});

test("Route Flow phone focus falls back safely when only alternate/rework stages exist", () => {
  const operations=[
    {id:"alternate-2",sequence:2,branch:"Alternate route",relationType:"alternate"},
    {id:"alternate-1",sequence:1,branch:"Alternate route",relationType:"alternate"}
  ];
  assert.deepEqual(selectRouteFlowPhoneFocusNodeIds(operations),["alternate-1","alternate-2"]);
});


test("Route Flow phone camera centres an off-origin lane below the graph toolbar",()=>{
  const nodes=[
    {id:"stage-1",position:{x:3240,y:420},width:192,height:116},
    {id:"stage-2",position:{x:3240,y:624},width:192,height:116},
    {id:"stage-3",position:{x:3240,y:828},width:192,height:116}
  ];
  const viewport={width:378,height:418};
  const camera=calculateRouteFlowPhoneViewport(nodes,viewport,86,24);
  assert.ok(camera,"A measured route and non-zero phone viewport must produce a camera target.");
  assert.equal(camera.x,3336);
  assert.ok(camera.zoom>.2&&camera.zoom<.82,"The camera must fit the three connected phone stages.");
  const top=(Math.min(...nodes.map(node=>node.position.y))-camera.y)*camera.zoom+viewport.height/2;
  const bottom=(Math.max(...nodes.map(node=>node.position.y+node.height))-camera.y)*camera.zoom+viewport.height/2;
  assert.ok(top>=86-2,"The first stage must sit below the floating graph toolbar.");
  assert.ok(bottom<=viewport.height-24+2,"The final focused stage must remain inside the phone canvas.");
});

test("Route Flow phone camera refuses empty and zero-sized inputs",()=>{
  assert.equal(calculateRouteFlowPhoneViewport([], {width:378,height:418}),null);
  assert.equal(calculateRouteFlowPhoneViewport([{id:"stage",position:{x:0,y:0}}], {width:0,height:0}),null);
});

test("Route Flow phone focus chooses the leftmost connected lane in the rendered phone layout",()=>{
  const operations=[
    {id:"component-entry",sequence:1,branch:"Main route"},
    {id:"far-shaft-1",sequence:2,branch:"Shaft subassembly"},
    {id:"far-shaft-2",sequence:3,branch:"Shaft subassembly"},
    {id:"far-shaft-3",sequence:4,branch:"Shaft subassembly"},
    {id:"near-bracket-1",sequence:5,branch:"Bracket subassembly"},
    {id:"near-bracket-2",sequence:6,branch:"Bracket subassembly"},
    {id:"near-bracket-3",sequence:7,branch:"Bracket subassembly"}
  ];
  const positions={
    "component-entry":{x:442,y:420},
    "far-shaft-1":{x:3242,y:420},
    "far-shaft-2":{x:3242,y:624},
    "far-shaft-3":{x:3242,y:828},
    "near-bracket-1":{x:722,y:420},
    "near-bracket-2":{x:722,y:624},
    "near-bracket-3":{x:722,y:828}
  };
  assert.deepEqual(
    selectRouteFlowPhoneFocusNodeIds(operations,positions),
    ["near-bracket-1","near-bracket-2","near-bracket-3"]
  );
});

test("Route Flow phone focus selects a real compact process-transport-process path when available",()=>{
  const operations=[
    {id:"op-remote-a",sequence:1,branch:"Shaft subassembly",partId:"shaft"},
    {id:"op-remote-b",sequence:2,branch:"Final assembly",partId:"assembly"},
    {id:"op-near-a",sequence:3,branch:"Final assembly",partId:"assembly"},
    {id:"op-near-b",sequence:4,branch:"Final assembly",partId:"assembly"}
  ];
  const positions={
    "op-remote-a":{x:100,y:420},
    "op-remote-b":{x:900,y:1600},
    "op-near-a":{x:900,y:420},
    "op-near-b":{x:900,y:624}
  };
  const legs=[
    {id:"remote-leg",sourceOperationIds:["op-remote-a"],targetOperationIds:["op-remote-b"]},
    {id:"near-leg",sourceOperationIds:["op-near-a"],targetOperationIds:["op-near-b"]}
  ];
  const available=new Set(["op-remote-a","op-remote-b","op-near-a","op-near-b","transport-remote-leg","transport-near-leg"]);
  assert.deepEqual(
    selectRouteFlowPhoneFocusNodeIds(operations,positions,legs,available),
    ["op-near-a","transport-near-leg","op-near-b"]
  );
});

test("Route Flow phone focus ignores transport legs whose vehicle node or process endpoint is outside the graph",()=>{
  const operations=[
    {id:"stage-a",sequence:1,branch:"Main route"},
    {id:"stage-b",sequence:2,branch:"Main route"}
  ];
  const positions={"stage-a":{x:100,y:100},"stage-b":{x:100,y:304}};
  const legs=[{id:"missing-vehicle",sourceOperationIds:["stage-a"],targetOperationIds:["stage-b"]}];
  assert.deepEqual(
    selectRouteFlowPhoneFocusNodeIds(operations,positions,legs,new Set(["stage-a","stage-b"])),
    ["stage-a","stage-b"]
  );
});

test("compact vertical phone lanes leave a full separate corridor for process and vehicle nodes",()=>{
  const operations=[
    {id:"main-op",sequence:1,branch:"Main route"},
    {id:"subassembly-op",sequence:1,branch:"Shaft subassembly"}
  ];
  const positions=buildRouteFlowOperationPositions(operations,"vertical-spaced",true);
  assert.equal(positions["subassembly-op"].x-positions["main-op"].x,780,
    "Process Map vertical phone lanes must reserve separate material, BOM-link and transport corridors.");
  assert.equal(positions["subassembly-op"].y,positions["main-op"].y,
    "Sibling part lanes should stay level while keeping a wide independent horizontal corridor.");
});
