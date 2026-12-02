import test from "node:test";
import assert from "node:assert/strict";
import { evaluateFactoryJobReadiness, getFactoryAutonomySnapshot } from "../src/factoryAutonomy.mjs";

const at="2026-12-02T08:00:00.000Z";
const machine={id:"m1",assetCode:"VMC-01",name:"VMC 01",machineType:"VMC",status:"Available",processDefinitionIds:["milling"],materialCapabilities:["Aluminium"]};
const operation={id:"op1",poId:"po1",poLineId:"line1",componentId:"part1",sequence:1,name:"Face milling",category:"Milling",machineId:"m1",processDefinitionId:"milling",executionType:"Internal",status:"Planned",plannedStart:"2026-12-03T09:00:00.000Z",plannedEnd:"2026-12-03T11:00:00.000Z",toolingAssetIds:[],fixtureAssetIds:[]};
const base={machines:[machine],operations:[operation],maintenanceWorkOrders:[],machineDowntime:[],toolingAssets:[],fixtureAssets:[],inspectionMeasurements:[]};

test("planned internal job passes human queue preflight when machine and schedule are ready",()=>{
 const result=evaluateFactoryJobReadiness(operation,base,at);
 assert.equal(result.ready,true);
 assert.deepEqual(result.reasons,[]);
 assert.equal(result.machine.id,"m1");
});

test("machine breakdown blocks job queue approval",()=>{
 const data={...base,machineDowntime:[{id:"dt1",machineId:"m1",downtimeType:"Unplanned breakdown",startedAt:"2026-12-02T07:00:00.000Z",endedAt:"",reason:"Spindle alarm"}]};
 const result=evaluateFactoryJobReadiness(operation,data,at);
 assert.equal(result.ready,false);
 assert.match(result.reasons.join(" "), /Machine is unavailable: Breakdown/);
});

test("tool life exhaustion blocks job queue approval",()=>{
 const data={...base,toolingAssets:[{id:"t1",assetCode:"T-01",status:"Available",toolLifeLimitMinutes:120,toolLifeUsedMinutes:120,compatibleMachineIds:["m1"]}]};
 const result=evaluateFactoryJobReadiness({...operation,toolingAssetIds:["t1"]},data,at);
 assert.equal(result.ready,false);
 assert.match(result.reasons.join(" "),/reached its recorded minute-life limit/);
});

test("incompatible fixture blocks job queue approval",()=>{
 const data={...base,fixtureAssets:[{id:"f1",assetCode:"FX-01",status:"Available",maxUsageCycles:100,usageCycles:5,compatibleMachineIds:["m2"]}]};
 const result=evaluateFactoryJobReadiness({...operation,fixtureAssetIds:["f1"]},data,at);
 assert.equal(result.ready,false);
 assert.match(result.reasons.join(" "),/not approved for the selected machine/);
});

test("machine capability mismatch blocks job queue approval",()=>{
 const data={...base,machines:[{...machine,processDefinitionIds:["turning"]}]};
 const result=evaluateFactoryJobReadiness(operation,data,at);
 assert.equal(result.ready,false);
 assert.match(result.reasons.join(" "),/not configured for this process capability/);
});

test("outsourced operation is kept out of the internal machine queue",()=>{
 const result=evaluateFactoryJobReadiness({...operation,executionType:"Outsourced"},base,at);
 assert.equal(result.ready,false);
 assert.match(result.reasons.join(" "),/Outsourced operations/);
});

test("snapshot reports live readiness and quality exceptions without inventing OEE",()=>{
 const data={...base,inspectionMeasurements:[{id:"i1",result:"Fail"}],operations:[operation,{...operation,id:"op2",machineId:"m2",status:"Queued"}]};
 const result=getFactoryAutonomySnapshot(data,at);
 assert.equal(result.readyMachines,1);
 assert.equal(result.plannedOperations,1);
 assert.equal(result.queuedOperations,1);
 assert.equal(result.blockedJobs,0);
 assert.equal(result.qualityExceptions,1);
 assert.equal(result.openDowntime,0);
});
