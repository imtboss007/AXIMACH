import { useMemo } from "react";
import { Activity, AlertTriangle, ArrowRight, Bot, CheckCircle2, ClipboardCheck, Cog, Factory, Gauge, ShieldCheck, Wrench } from "lucide-react";
import { activeRows, nowIso, useManufacturingData } from "./manufacturingData";
import { evaluateFactoryJobReadiness, getFactoryAutonomySnapshot } from "./factoryAutonomy.mjs";

type Props = {
  onBack:()=>void;
  onNotice:(message:string)=>void;
  onSelectModule:(id:string,context?:{companyId?:string;poId?:string;poLineId?:string;componentId?:string;operationId?:string;vendorId?:string;searchText?:string})=>void;
};

const stateClass=(value:string)=>value.toLowerCase().replace(/[^a-z]+/g,"-");
const dateLabel=(value?:string)=>value?new Date(value).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"}):"Not scheduled";

export default function FactoryAutonomyWorkspace({onBack,onNotice,onSelectModule}:Props){
  const {data,update,syncStatus}=useManufacturingData();
  const snapshot=useMemo(()=>getFactoryAutonomySnapshot(data),[data]);
  const companies=activeRows(data.companies);
  const purchaseOrders=activeRows(data.purchaseOrders);
  const components=activeRows(data.components);
  const inspections=activeRows(data.inspectionMeasurements);
  const approveQueue=(operationId:string)=>{
    const operation=activeRows(data.operations).find(row=>row.id===operationId);
    if(!operation){onNotice("The selected operation no longer exists.");return;}
    const preflight=evaluateFactoryJobReadiness(operation,data);
    if(!preflight.ready){onNotice("Queue approval blocked: "+preflight.reasons.join(" "));return;}
    update(current=>({...current,operations:current.operations.map(row=>row.id===operationId?{...row,status:"Queued",updatedAt:nowIso()}:row)}));
    onNotice("Human approval recorded. The operation is now Queued in AXIMACH; no CNC or robot command was sent.");
  };
  const openOperation=(operation:any)=>onSelectModule("process-map",{poId:operation.poId,poLineId:operation.poLineId,componentId:operation.componentId,operationId:operation.id});
  const openQuality=()=>onSelectModule("quality");
  const openProduction=()=>onSelectModule("production");
  const latestFailures=inspections.filter(row=>row.result==="Fail").slice(-5).reverse();
  const readinessMessage=snapshot.machines.length
    ?"Readiness is derived from registered machine status, maintenance reservations, downtime, machine capability and linked tooling / fixture records."
    :"Register machines in Company Directory to activate machine readiness checks.";
  return <section className="surface-panel factory-autonomy-workspace">
    <div className="panel-heading">
      <div><div className="eyebrow"><span className="eyebrow-mark"/> FACTORY OS · PHYSICAL AUTOMATION READINESS</div><h3>Factory Autonomy Control Tower</h3><p>One live view connecting production jobs, machine readiness, tooling, maintenance and inspection exceptions.</p></div>
      <span className={"record-state sync-"+syncStatus}>{syncStatus==="synced"?"Shared data synced":syncStatus==="syncing"?"Syncing":syncStatus==="error"?"Sync error":"Local data"}</span>
    </div>
    <div className="factory-autonomy-hero">
      <div className="factory-autonomy-hero-copy"><span><Bot size={17}/> HUMAN-IN-THE-LOOP AUTONOMY</span><h2>Prepare the next job. Prove the cell is ready.</h2><p>AXIMACH checks machine availability, schedule conflicts, process capability, tooling life and fixture readiness before an operator approves a job into the queue.</p></div>
      <div className="factory-autonomy-hero-actions"><button className="button-primary" onClick={openProduction}>Open production queue <ArrowRight size={15}/></button><button className="button-quiet" onClick={()=>onSelectModule("route-flow")}>View route graph</button></div>
    </div>
    <div className="factory-autonomy-metrics">
      <article><small>READY MACHINES</small><strong>{snapshot.readyMachines}</strong><span>of {snapshot.machines.length} registered</span></article>
      <article><small>PLANNED JOBS</small><strong>{snapshot.plannedOperations}</strong><span>awaiting queue review</span></article>
      <article className={snapshot.blockedJobs?"is-warning":""}><small>BLOCKED JOBS</small><strong>{snapshot.blockedJobs}</strong><span>preflight exceptions</span></article>
      <article className={snapshot.qualityExceptions?"is-danger":""}><small>QUALITY EXCEPTIONS</small><strong>{snapshot.qualityExceptions}</strong><span>failed measurements + holds</span></article>
      <article className={snapshot.openDowntime?"is-danger":""}><small>OPEN DOWNTIME</small><strong>{snapshot.openDowntime}</strong><span>unclosed machine events</span></article>
    </div>
    <div className="module-safety-note"><ShieldCheck size={16}/><span><strong>Safe execution boundary.</strong> Queue approval only changes an AXIMACH operation from Planned to Queued after preflight checks. This workspace does not generate, approve or transmit G-code and does not move physical machines or robots.</span></div>
    <div className="factory-autonomy-grid">
      <section className="factory-autonomy-section">
        <div className="factory-autonomy-section-heading"><div><h4><Cog size={16}/> Machine readiness</h4><p>Derived availability and blocking conditions</p></div><button className="button-quiet compact-button" onClick={()=>onSelectModule("companies")}>Manage assets</button></div>
        {snapshot.machines.length?<div className="factory-autonomy-machine-list">{snapshot.machines.map(({machine,availability})=><article key={machine.id} className="factory-autonomy-machine"><span className="factory-autonomy-machine-icon"><Factory size={18}/></span><div><strong>{machine.assetCode} · {machine.name}</strong><small>{machine.machineType} · {machine.controller||"Controller not recorded"}</small>{(availability.activeDowntime||availability.activeWorkOrder)&&<em>{availability.activeDowntime?.reason||availability.activeWorkOrder?.title||"Maintenance reservation active"}</em>}</div><span className={"factory-autonomy-status status-"+stateClass(availability.status)}>{availability.status}</span></article>)}</div>:<div className="module-empty-state"><Factory size={25}/><h4>No registered machines yet</h4><p>Register your CNC, VMC, turning, grinding and other machines to start readiness tracking.</p><button className="button-primary compact-button" onClick={()=>onSelectModule("companies")}>Open machine register</button></div>}
      </section>
      <section className="factory-autonomy-section">
        <div className="factory-autonomy-section-heading"><div><h4><Activity size={16}/> Job preflight queue</h4><p>Planned and queued internal operations</p></div><button className="button-quiet compact-button" onClick={openProduction}>Production plan</button></div>
        {snapshot.queue.length?<div className="factory-autonomy-job-list">{snapshot.queue.slice(0,12).map(({operation,readiness})=>{
          const po=purchaseOrders.find(row=>row.id===operation.poId);
          const component=components.find(row=>row.id===operation.componentId);
          const company=companies.find(row=>row.id===po?.companyId);
          const canApprove=operation.status==="Planned"&&readiness.ready;
          return <article key={operation.id} className="factory-autonomy-job">
            <div className="factory-autonomy-job-top"><div><strong>{operation.name}</strong><small>{po?.number||"No PO"} · {component?.partNumber||"No component"} · {company?.name||"Company not linked"}</small></div><span className={"factory-autonomy-status status-"+stateClass(operation.status)}>{operation.status}</span></div>
            <div className="factory-autonomy-job-details"><span>Machine: {readiness.machine?.assetCode||"Not assigned"}</span><span>Planned: {dateLabel(operation.plannedStart)}</span><span>Qty: {Number(operation.quantity||0).toLocaleString("en-IN")}</span></div>
            {operation.status==="Planned"&&<div className={readiness.ready?"factory-autonomy-preflight is-ready":"factory-autonomy-preflight is-blocked"}>{readiness.ready?<><CheckCircle2 size={15}/> Preflight passed · ready for human approval</>:<><AlertTriangle size={15}/><span>{readiness.reasons.join(" ")}</span></>}</div>}
            <div className="factory-autonomy-job-actions"><button className="button-quiet compact-button" onClick={()=>openOperation(operation)}>Open process record</button>{canApprove&&<button className="button-primary compact-button" onClick={()=>approveQueue(operation.id)}>Approve to queue</button>}</div>
          </article>;
        })}</div>:<div className="module-empty-state"><Activity size={25}/><h4>No internal jobs in the queue</h4><p>Planned and queued operations linked to registered machines will appear here.</p><button className="button-primary compact-button" onClick={openProduction}>Open production planning</button></div>}
      </section>
    </div>
    <section className="factory-autonomy-section factory-autonomy-quality">
      <div className="factory-autonomy-section-heading"><div><h4><ClipboardCheck size={16}/> Quality feedback loop</h4><p>Inspection failures and quality holds requiring human disposition</p></div><button className="button-quiet compact-button" onClick={openQuality}>Open inspection</button></div>
      {latestFailures.length?<div className="factory-autonomy-exception-list">{latestFailures.map(row=>{
        const operation=activeRows(data.operations).find(item=>item.id===row.operationId);
        const component=components.find(item=>item.id===row.componentId);
        return <article key={row.id}><AlertTriangle size={17}/><div><strong>{row.characteristic} · {component?.partNumber||"Component"}</strong><small>Measured {row.measuredValue} · {row.unit} · Result: Fail · {dateLabel(row.inspectedAt)}</small><span>{operation?.name||"Operation"} · {row.notes||"No inspector note recorded"}</span></div><button className="button-quiet compact-button" onClick={openQuality}>Review</button></article>;
      })}</div>:<div className="factory-autonomy-no-exceptions"><CheckCircle2 size={16}/> No failed inspection measurements are recorded in the current data.</div>}
    </section>
    <div className="factory-autonomy-footer"><div><Gauge size={17}/><span>{readinessMessage}</span></div><div><Wrench size={17}/><span>{snapshot.openMaintenance} active / planned maintenance work orders · {snapshot.blockedMachines} blocked machines</span></div><div><ShieldCheck size={17}/><span>OEE, live spindle telemetry, robot state and closed-loop tool-offset correction are not yet connected; AXIMACH will not fabricate these metrics.</span></div></div>
    <button className="button-quiet factory-autonomy-back" onClick={onBack}>Back to Command Centre</button>
  </section>;
}
