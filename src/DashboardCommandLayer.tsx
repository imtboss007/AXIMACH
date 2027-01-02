import type { CSSProperties } from "react";
import type { OperationRecord } from "./manufacturingData";

type Props = {
  operations: OperationRecord[];
  completedQuantity: number;
  plannedQuantity: number;
  completionPercent: number;
  exceptionCount: number;
  inProduction: number;
  openOperations: number;
  completedOperations: number;
  qualityHolds: number;
  overdue: number;
  activeTransport: number;
  onSelectModule: (id: string) => void;
};
const formatCount=(value:number)=>Math.max(0,Number(value||0)).toLocaleString("en-IN");

export default function DashboardCommandLayer({
  operations,completedQuantity,plannedQuantity,completionPercent,exceptionCount,inProduction,
  openOperations,completedOperations,qualityHolds,overdue,activeTransport,onSelectModule
}:Props){
  const safePercent=Math.max(0,Math.min(100,Number.isFinite(completionPercent)?completionPercent:0));
  const statusCounts=[
    {id:"complete",label:"Complete",count:operations.filter(row=>row.status==="Complete").length},
    {id:"running",label:"Running",count:operations.filter(row=>row.status === "Running").length},
    {id:"hold",label:"Quality hold",count:operations.filter(row=>row.status==="Quality hold").length},
    {id:"other",label:"Queued / other",count:operations.filter(row=>!["Complete","Running","Quality hold"].includes(row.status)).length}
  ];
  const totalStatus=Math.max(1,statusCounts.reduce((sum,row)=>sum+row.count,0));
  const categories=[...operations.reduce((groups,operation)=>{
    const label=(operation.category||"Unclassified process").trim()||"Unclassified process";
    groups.set(label,(groups.get(label)||0)+1);return groups;
  },new Map<string,number>()).entries()].map(([label,count])=>({label,count}))
    .sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label)).slice(0,5);
  const machineGroups=[...operations.reduce((groups,operation)=>{
    const machine=(operation.machine||"").trim();if(machine)groups.set(machine,(groups.get(machine)||0)+1);
    return groups;
  },new Map<string,number>()).entries()].map(([label,count])=>({label,count}))
    .sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label)).slice(0,4);
  const maxCategory=Math.max(1,...categories.map(row=>row.count));
  const metrics=[
    {label:"Running",value:inProduction,module:"production"},
    {label:"Complete",value:completedOperations,module:"production"},
    {label:"Open work",value:openOperations,module:"production"},
    {label:"Attention",value:exceptionCount,detail:qualityHolds+" holds · "+overdue+" overdue",module:qualityHolds?"quality":"production"},
    {label:"In transit",value:activeTransport,module:"dispatch"}
  ];
  const progressStyle={width:safePercent+"%"} as CSSProperties;
  return <section className="dashboard-execution-command dashboard-execution-compact" data-testid="dashboard-command-graphics" aria-label="Shop-floor execution signals">
    <header className="dashboard-execution-heading">
      <div><span className="dashboard-execution-eyebrow">EXECUTION SIGNALS / SAVED AXIMACH RECORDS</span><h2>Shop-floor signals</h2>
        <p>{formatCount(operations.length)} saved operations · no estimated machine telemetry.</p></div>
      <button type="button" className="dashboard-execution-open" onClick={()=>onSelectModule("production")}>Open production plan <span aria-hidden="true">↗</span></button>
    </header>
    <section className="dashboard-signal-summary" aria-label="Quantity completion">
      <div className="dashboard-signal-summary-copy"><span>QUANTITY COMPLETION</span><strong>{safePercent}<small>%</small></strong>
        <p>{formatCount(completedQuantity)} of {formatCount(plannedQuantity)} pieces recorded complete</p></div>
      <div className="dashboard-signal-progress" role="progressbar" aria-label="Completed quantity against planned quantity" aria-valuemin={0} aria-valuemax={100} aria-valuenow={safePercent}><i style={progressStyle}/></div>
      <button type="button" className="dashboard-signal-report" onClick={()=>onSelectModule("reports")}>Production analytics ↗</button>
    </section>
    <nav className="dashboard-signal-metrics" aria-label="Operational totals">
      {metrics.map(item=><button type="button" key={item.label} onClick={()=>onSelectModule(item.module)}>
        <span>{item.label}</span><strong>{formatCount(item.value)}</strong>{item.detail&&<small>{item.detail}</small>}
      </button>)}
    </nav>
    <div className="dashboard-signal-details">
      <section className="dashboard-signal-status">
        <div className="dashboard-signal-section-heading"><h3>Operation status</h3><span>{formatCount(operations.length)} total</span></div>
        <div className="dashboard-execution-state-bar" role="img" aria-label={statusCounts.map(row=>row.label+" "+row.count).join(", ")}>
          {statusCounts.map(row=><i key={row.id} className={"state-"+row.id} style={{width:(row.count/totalStatus*100)+"%"}}/>)}
        </div>
        <div className="dashboard-signal-status-list">{statusCounts.map(row=><div key={row.id}>
          <i className={"state-"+row.id}/><span>{row.label}</span><strong>{formatCount(row.count)}</strong>
        </div>)}</div>
      </section>
      <section className="dashboard-signal-process">
        <div className="dashboard-signal-section-heading"><h3>Process mix</h3><span>Top 5 categories</span></div>
        {categories.length?<div className="dashboard-execution-category-list">{categories.map(row=><div className="dashboard-execution-category-row" key={row.label}>
          <span title={row.label}>{row.label}</span><i><b style={{width:(row.count/maxCategory*100)+"%"}}/></i><strong>{formatCount(row.count)}</strong>
        </div>)}</div>:<p className="dashboard-execution-empty">No saved process operations yet.</p>}
      </section>
      <section className="dashboard-signal-machines">
        <div className="dashboard-signal-section-heading"><h3>Assigned workcentres</h3><span>{machineGroups.length} shown</span></div>
        {machineGroups.length?<div className="dashboard-execution-machine-list">{machineGroups.map(row=><button type="button" key={row.label} onClick={()=>onSelectModule("production")}>
          <span>{row.label}</span><strong>{formatCount(row.count)}</strong>
        </button>)}</div>:<p className="dashboard-execution-empty">Machine assignments are not recorded in saved operations.</p>}
      </section>
    </div>
  </section>;
}
