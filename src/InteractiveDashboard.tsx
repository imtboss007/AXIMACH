import { flushSync } from "react-dom";
import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowRight, ArrowUpRight, BarChart3, Boxes, Building2,
  CheckCircle2, CircleAlert, ClipboardList, Command, Factory, Gauge, GitBranch,
  Layers3, Network, Package, Route, Search, ShieldCheck, Truck, Users,
  Workflow, Wrench, Zap, type LucideIcon
} from "lucide-react";
import { activeRows, useManufacturingData } from "./manufacturingData";
import { useAximachExperience } from "./experience/ExperienceRuntime";
import { saveExperiencePreferences } from "./experience/experiencePreferences";
import DashboardDataOrb from "./DashboardDataOrb";
import DashboardCommandLayer from "./DashboardCommandLayer";
import ProductionStatusChart from "./ProductionStatusChart";
import MachineFleetPanel from "./MachineFleetPanel";
import OperationsAtlas from "./OperationsAtlas";
import ProcessScene3D, { getFactoryProcessZones } from "./ProcessScene3D";
import NumberTicker from "./visuals/NumberTicker";
import { readModuleExperiencePreferences } from "./experience/moduleExperiencePreferences";
import { resolveDesignStyleTokens } from "./visualExperience.mjs";

import "./interactive-dashboard.css";
import "./interactive-dashboard-advanced.css";
import "./interactive-dashboard-creative.css";
import "./aximach-main-dashboard-design.css";

type DashboardNavigationContext = {
  companyId?: string;
  poId?: string;
  poLineId?: string;
  componentId?: string;
  operationId?: string;
  vendorId?: string;
  subtab?: string;
};
type Props = {
  onSelectModule: (id: string, context?: DashboardNavigationContext) => void;
  onOpenModules: () => void;
  moduleCount: number;
  designStyleId: string;
};
type DashboardView = "command" | "production" | "network" | "insights";
type OperationFilter = "all" | "running" | "planned" | "complete" | "exceptions";
type ShopFloorTab = "work" | "factory" | "assets" | "route" | "signals";
type Density = "comfortable" | "balanced" | "compact";
type DashboardBackground = "op-art" | "silk" | "paper" | "smoke" | "sunlight" | "halftone" | "grain" | "mat" | "gradient" | "neon" | "ink" | "night" | "plaster" | "window" | "renaissance";
const DASHBOARD_BACKGROUNDS: {id:DashboardBackground;label:string}[] = [
  {id:"op-art",label:"Op-art rings"},{id:"silk",label:"Silk ribbon"},{id:"paper",label:"Crumpled paper"},
  {id:"smoke",label:"Black smoke"},{id:"sunlight",label:"Dappled sunlight"},{id:"halftone",label:"Halftone dots"},
  {id:"grain",label:"Blurred grain"},{id:"mat",label:"Cutting mat"},{id:"gradient",label:"Grainy gradient"},
  {id:"neon",label:"Rainy neon"},{id:"ink",label:"Ink sketch"},{id:"night",label:"Night vision"},
  {id:"plaster",label:"Plaster relief"},{id:"window",label:"Airplane window"},{id:"renaissance",label:"Renaissance"}
];

const VIEW_TABS: { id: DashboardView; label: string; icon: LucideIcon }[] = [
  { id: "command", label: "Overview", icon: Command },
  { id: "production", label: "Shop floor", icon: Factory },
  { id: "network", label: "Business network", icon: Network },
  { id: "insights", label: "Reports", icon: BarChart3 }
];

const QUICK_MODULES: { id: string; label: string; detail: string; icon: LucideIcon }[] = [
  { id: "companies", label: "Companies", detail: "Customer and company records", icon: Building2 },
  { id: "purchasing", label: "Purchase orders", detail: "Orders and component lines", icon: Package },
  { id: "components", label: "Components", detail: "Parts, drawings and revisions", icon: Boxes },
  { id: "vendors", label: "Vendor network", detail: "Suppliers and capabilities", icon: Users },
  { id: "production", label: "Production", detail: "Plans, operations and execution", icon: Activity },
  { id: "route-flow", label: "Process routes", detail: "Operation sequence and links", icon: GitBranch },
  { id: "costing", label: "Costing", detail: "Estimates, costs and payments", icon: Gauge },
  { id: "quality", label: "Quality", detail: "Inspection and recorded holds", icon: ShieldCheck },
  { id: "inventory", label: "BOM & inventory", detail: "Materials and stock movement", icon: Layers3 },
  { id: "dispatch", label: "Dispatch", detail: "Transport and delivery legs", icon: Truck },
  { id: "reports", label: "Reports", detail: "Operational reporting", icon: BarChart3 },
  { id: "process-master", label: "Process library", detail: "Manufacturing processes", icon: Workflow }
];



function MetricTile({
  label, value, detail, icon: Icon, tone = "default", onClick
}: {
  label: string; value: string | number; detail: string; icon: LucideIcon;
  tone?: "default" | "green" | "amber" | "red"; onClick?: () => void; order?: number;
}) {
  return <button type="button" className={"axdash-metric axdash-tone-" + tone} onClick={onClick}>
    <span className="axdash-metric-icon"><Icon size={18} /></span>
    <span className="axdash-metric-copy"><small>{label}</small><strong aria-live="polite" aria-atomic="true">{typeof value === "number" ? <><span className="axdash-sr-only">{value.toLocaleString("en-IN")}</span><NumberTicker value={value} startValue={value} aria-hidden="true" /></> : value}</strong><em>{detail}</em></span>
    <ArrowUpRight className="axdash-metric-arrow" size={15} />
  </button>;
}

function StatusPill({ status }: { status: string }) {
  const normalized = status.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return <span className={"axdash-status axdash-status-" + normalized}>{status}</span>;
}

export default function DashboardWorkspace({
  onSelectModule, onOpenModules, moduleCount, designStyleId
}: Props) {
  const { data, syncStatus } = useManufacturingData();
  const companies = activeRows(data.companies);
  const components = activeRows(data.components);
  const purchaseOrders = activeRows(data.purchaseOrders);
  const vendors = activeRows(data.vendors);
  const operations = activeRows(data.operations);
  const factoryProcessZones = useMemo(() => getFactoryProcessZones(operations), [operations]);
  const factoryZoneCount = factoryProcessZones.length;
  const machines = activeRows(data.machines);
  const factories = activeRows(data.factories);
  const parts = activeRows(data.componentParts);
  const transportLegs = activeRows(data.transportLegs);
  const transportRoutes = activeRows(data.transportRoutes).filter(row => row.active);
  const routeRelationships = activeRows(data.routeRelationships);

  const now = new Date();
  const today = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
  const isOverdue = (op: typeof operations[number]) =>
    op.status !== "Complete" && Boolean(op.plannedEnd) && String(op.plannedEnd) < today;
  const openOperations = operations.filter(op => op.status !== "Complete");
  const runningOperations = operations.filter(op => op.status === "Running");
  const completedOperations = operations.filter(op => op.status === "Complete");
  const qualityHolds = operations.filter(op => op.status === "Quality hold");
  const overdueOperations = operations.filter(isOverdue);
  const exceptions = [...overdueOperations, ...qualityHolds.filter(op => !overdueOperations.some(item => item.id === op.id))];
  const dueToday = operations.filter(op => op.status !== "Complete" && op.plannedEnd === today);
  const activeTransport = transportLegs.filter(leg => leg.status === "Running" || leg.status === "Delayed");
  const lines = purchaseOrders.flatMap(po => po.lines.filter(line => !line.deletedAt).map(line => ({ po, line })));
  const pendingJobs = lines.filter(({line}) => line.jobStatus !== "Finished");
  const plannedQuantity = operations.reduce((sum, op) => sum + Math.max(0, op.quantity), 0);
  const completedQuantity = operations.reduce((sum, op) =>
    sum + (op.quantity > 0 ? Math.max(0, Math.min(op.quantity, op.completed)) : 0), 0);
  const completionPercent = plannedQuantity ? Math.round(completedQuantity / plannedQuantity * 100) : 0;
  // Compatibility aliases keep the saved-record execution layer and 3D data-shell semantics explicit.
  const ops = operations;
  const pos = purchaseOrders;
  const openOps = openOperations;
  const completeOps = completedOperations;
  const holds = qualityHolds;
  const overdue = overdueOperations;
  const activeLegs = activeTransport;
  const completion = completedQuantity;
  const planned = plannedQuantity;
  const recent = [...operations].sort((a,b)=>(b.updatedAt||"").localeCompare(a.updatedAt||"")).slice(0,5);
  const orbExceptions = [...overdue.slice(0,4),...holds.slice(0,4).filter(op=>!overdue.some(item=>item.id===op.id))];
  const sortedOperations = [...operations].sort((a, b) =>
    (b.updatedAt || "").localeCompare(a.updatedAt || ""));
  const recentOperations = sortedOperations.slice(0, 20);

  const [initialPreferences] = useState(() => {
    const defaults = { view: "command" as DashboardView, density: "balanced" as Density, showPriority: true, showRoute: true, background: "mat" as DashboardBackground };
    try {
      const raw = typeof window !== "undefined" ? window.localStorage.getItem("aximach.dashboard.experience.v2") : null;
      const saved = raw ? JSON.parse(raw) : {};
      return {
        view: VIEW_TABS.some(tab => tab.id === saved.view) ? saved.view as DashboardView : defaults.view,
        density: saved.density === "comfortable" || saved.density === "compact" || saved.density === "balanced" ? saved.density as Density : defaults.density,
        showPriority: typeof saved.showPriority === "boolean" ? saved.showPriority : defaults.showPriority,
        showRoute: typeof saved.showRoute === "boolean" ? saved.showRoute : defaults.showRoute,
        background: DASHBOARD_BACKGROUNDS.some(item=>item.id===saved.background) ? saved.background as DashboardBackground : defaults.background
      };
    } catch { return defaults; }
  });
  const [view, setView] = useState<DashboardView>(initialPreferences.view);
  const [filter, setFilter] = useState<OperationFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedOperationId, setSelectedOperationId] = useState("");
  const [density] = useState<Density>(readModuleExperiencePreferences().density);
  const [showPriority] = useState<boolean>(initialPreferences.showPriority);
  const [showRoute] = useState<boolean>(initialPreferences.showRoute);
  const background = initialPreferences.background;
  const [shopFloorTab, setShopFloorTab] = useState<ShopFloorTab>("work");
  const [selectedWorkBranch, setSelectedWorkBranch] = useState("");
  const [dataSpheresOpen, setDataSpheresOpen] = useState(false);
  const [factoryAutoRotate, setFactoryAutoRotate] = useState(false);
  const { effectiveMotion, enabledVfx, capabilities } = useAximachExperience();
  const activeMotionMode = effectiveMotion;
  const prefersReducedMotion = activeMotionMode === "reduced";
  const factoryProcessVfxEnabled = enabledVfx.includes("factory-process-flow");
  const factoryProcessVfxUnavailable = prefersReducedMotion || capabilities.lowPower;
  const styleTokens = resolveDesignStyleTokens(designStyleId);
  const selectOperationWithTransition = (id: string) => {
    const transitionDocument = document as Document & { startViewTransition?: (callback: () => void) => unknown };
    if (activeMotionMode === "reduced" || !transitionDocument.startViewTransition) {
      setSelectedOperationId(id);
      return;
    }
    transitionDocument.startViewTransition(() => {
      // React schedules state updates; commit inside the transition callback so
      // the browser captures the new selected row in the same transition.
      flushSync(() => setSelectedOperationId(id));
    });
  };

  useEffect(() => {
    try {
      localStorage.setItem("aximach.dashboard.experience.v2", JSON.stringify({
        view, density, showPriority, showRoute, background
      }));
    } catch { /* Dashboard remains usable when browser storage is unavailable. */ }
  }, [view, density, showPriority, showRoute, background]);


  const operationMatchesFilter = (op: typeof operations[number]) => {
    if (filter === "running") return op.status === "Running";
    if (filter === "planned") return op.status !== "Complete" && op.status !== "Running" && op.status !== "Quality hold";
    if (filter === "complete") return op.status === "Complete";
    if (filter === "exceptions") return isOverdue(op) || op.status === "Quality hold";
    return true;
  };

  const filteredOperations = useMemo(() => sortedOperations.filter(op => {
    const matchesStatus = operationMatchesFilter(op);
    const needle = search.trim().toLowerCase();
    const po = purchaseOrders.find(row => row.id === op.poId);
    const component = components.find(row => row.id === op.componentId);
    const vendor = vendors.find(row => row.id === op.vendorId);
    const matchesSearch = !needle || [
      op.name, op.status, op.category, op.machine, po?.number, component?.name,
      component?.partNumber, vendor?.company
    ].some(value => String(value || "").toLowerCase().includes(needle));
    return matchesStatus && matchesSearch;
  }), [sortedOperations, filter, search, purchaseOrders, components, vendors]);

  const recentAnchor = recentOperations[0];
  const selectedLineOperations = recentAnchor
    ? operations.filter(op => op.poLineId === recentAnchor.poLineId) : [];
  const branchStageCounts = new Map<string, number>();
  selectedLineOperations.forEach(op => {
    const branch = op.branch?.trim() || "Main route";
    branchStageCounts.set(branch, (branchStageCounts.get(branch) || 0) + 1);
  });
  const preferredBranch = [...branchStageCounts.entries()]
    .sort((a,b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0];
  const defaultRouteOperation = selectedLineOperations
    .filter(op => (op.branch?.trim() || "Main route") === preferredBranch)
    .sort((a,b) => a.sequence - b.sequence)[0] || recentAnchor;
  const selectedOperation = operations.find(op => op.id === selectedOperationId) || defaultRouteOperation;
  const selectedPo = selectedOperation ? purchaseOrders.find(po => po.id === selectedOperation.poId) : undefined;
  const selectedComponent = selectedOperation ? components.find(row => row.id === selectedOperation.componentId) : undefined;
  const selectedVendor = selectedOperation ? vendors.find(row => row.id === selectedOperation.vendorId) : undefined;
  const operationContext = (op: typeof operations[number]): DashboardNavigationContext => ({
    companyId: purchaseOrders.find(po => po.id === op.poId)?.companyId,
    poId: op.poId, poLineId: op.poLineId, componentId: op.componentId,
    operationId: op.id, vendorId: op.vendorId
  });
  const dateLabel = new Intl.DateTimeFormat("en-IN", {
    weekday: "short", day: "2-digit", month: "short", year: "numeric"
  }).format(now);
  const syncLabel = syncStatus === "synced" ? "SHARED DATA SYNCED"
    : syncStatus === "syncing" ? "SYNCING"
      : syncStatus === "error" ? "SYNC ERROR · LOCAL COPY RETAINED" : "LOCAL DATA";
  const plannedOperationsCount = operations.filter(op =>
    op.status !== "Complete" && op.status !== "Running" && op.status !== "Quality hold").length;
  const filterOptions: { id: OperationFilter; label: string; count: number }[] = [
    { id: "all", label: "All work", count: operations.length },
    { id: "running", label: "Running", count: runningOperations.length },
    { id: "planned", label: "Planned", count: plannedOperationsCount },
    { id: "exceptions", label: "Exceptions", count: exceptions.length },
    { id: "complete", label: "Complete", count: completedOperations.length }
  ];
  const branchGroups = useMemo(() => {
    const grouped = new Map<string, typeof operations>();
    filteredOperations.slice().sort((a,b)=>a.sequence-b.sequence).forEach(operation=>{
      const branch=operation.branch?.trim()||"Main route";
      const items=grouped.get(branch)||[];
      items.push(operation);
      grouped.set(branch,items);
    });
    return [...grouped.entries()].map(([name,items])=>({
      name,operations:items,
      firstSequence:Math.min(...items.map(item=>item.sequence)),
      running:items.filter(item=>item.status==="Running").length,
      complete:items.filter(item=>item.status==="Complete").length,
      attention:items.filter(item=>item.status==="Quality hold"||isOverdue(item)).length
    })).sort((a,b)=>
      (a.name==="Main route"?-1:b.name==="Main route"?1:a.firstSequence-b.firstSequence)||
      a.name.localeCompare(b.name));
  },[filteredOperations]);
  const activeWorkBranch = branchGroups.find(group=>group.name===selectedWorkBranch) || branchGroups[0];
  const activeBranchOperations = activeWorkBranch?.operations || [];
  const selectedWorkOperation = activeBranchOperations.find(operation=>operation.id===selectedOperationId) || activeBranchOperations[0];
  const nextSequenceOperation = operations
    .filter(operation=>operation.status!=="Complete")
    .slice().sort((a,b)=>a.sequence-b.sequence)[0];
  const priorityOperations = [...exceptions, ...dueToday.filter(op =>
    !exceptions.some(item => item.id === op.id))].slice(0, 5);
  const openOperation = (op: typeof operations[number]) => {
    selectOperationWithTransition(op.id);
    setView("production");
  };

  const renderBranchWorklist = () => {
    if(!branchGroups.length)return <div className="axdash-empty">
      <ClipboardList size={20}/><strong>No matching operations</strong>
      <span>Change the status filter or search term. Saved records remain unchanged.</span>
      <button type="button" onClick={()=>{setFilter("all");setSearch("");}}>Clear filters</button>
    </div>;
    const selected=selectedWorkOperation;
    const selectedPo=selected?purchaseOrders.find(po=>po.id===selected.poId):undefined;
    const selectedComponent=selected?components.find(item=>item.id===selected.componentId):undefined;
    const selectedVendor=selected?vendors.find(item=>item.id===selected.vendorId):undefined;
    const completed=selected&&selected.quantity>0
      ?Math.max(0,Math.min(selected.quantity,selected.completed)):0;
    const percent=selected&&selected.quantity>0?Math.round(completed/selected.quantity*100):0;
    const dateText=(value?:string)=>{
      if(!value)return "Not recorded";
      const date=new Date(/^\\d{4}-\\d{2}-\\d{2}$/.test(value)?value+"T00:00:00":value);
      return Number.isNaN(date.getTime())?"Not recorded":new Intl.DateTimeFormat("en-IN",{day:"2-digit",month:"short",year:"numeric"}).format(date);
    };
    return <div className="axdash-work-sequence">
      {branchGroups.length>1&&<nav className="axdash-branch-tabs" aria-label="Production route branches">
        {branchGroups.map((group,index)=><button type="button" key={group.name}
          className={activeWorkBranch?.name===group.name?"is-active":""}
          aria-pressed={activeWorkBranch?.name===group.name}
          onClick={()=>setSelectedWorkBranch(group.name)}>
          <span>{String(index+1).padStart(2,"0")}</span><strong>{group.name}</strong><b>{group.operations.length}</b>
        </button>)}
      </nav>}
      {activeWorkBranch&&<div className="axdash-sequence-heading">
        <div><span>ROUTE SEQUENCE</span><strong>{activeWorkBranch.name}</strong></div>
        <small>{activeBranchOperations.length} matching stages · {activeWorkBranch.running} running · {activeWorkBranch.complete} complete</small>
      </div>}
      <div className="axdash-sequence-track" role="group" aria-label="Select an operation stage">
        {activeBranchOperations.map((operation,index)=>{
          const active=selected?.id===operation.id;
          const code="OP-"+String(operation.sequence).padStart(3,"0");
          const quantity=operation.quantity>0?Math.max(0,Math.min(operation.quantity,operation.completed)):0;
          const ratio=operation.quantity>0?Math.round(quantity/operation.quantity*100):0;
          const state=operation.status.toLowerCase().replace(/[^a-z0-9]+/g,"-");
          return <button type="button" key={operation.id}
            className={"axdash-sequence-step axdash-sequence-status-"+state+(active?" is-selected":"")}
            aria-pressed={active} aria-label={code+" · "+operation.name+" · "+operation.status}
            title={code+" · "+operation.name+" · "+operation.status}
            data-operation-id={operation.id}
            onClick={()=>selectOperationWithTransition(operation.id)}>
            <span className="axdash-sequence-step-code">{String(operation.sequence).padStart(3,"0")}</span>
            <span className="axdash-sequence-step-state" aria-hidden="true"><i/></span>
            <span className="axdash-sequence-step-percent">{ratio}%</span>
            <span className="axdash-sequence-progress" aria-hidden="true"><i style={{width:ratio+"%"}}/></span>
          </button>;
        })}
      </div>
      {selected&&<section className="axdash-stage-inspector" data-testid="selected-work-stage" aria-live="polite">
        <div className="axdash-stage-inspector-head">
          <div><span>SELECTED STAGE / {activeWorkBranch?.name||"ROUTE"}</span>
            <h3>{selected.name}</h3>
            <small>{["OP-"+String(selected.sequence).padStart(3,"0"),selectedPo?.number,selectedComponent?.partNumber||selectedComponent?.name].filter(Boolean).join(" · ")}</small>
          </div>
          <StatusPill status={selected.status}/>
        </div>
        <div className="axdash-stage-progress">
          <div><span>QUANTITY COMPLETE</span><strong>{completed.toLocaleString("en-IN")} / {selected.quantity.toLocaleString("en-IN")}</strong></div>
          <div className="axdash-stage-progress-track"><i style={{width:percent+"%"}}/></div>
        </div>
        <dl className="axdash-stage-facts">
          <div><dt>Machine</dt><dd>{selected.machine||"Not assigned"}</dd></div>
          <div><dt>Vendor</dt><dd>{selectedVendor?.company||"Not assigned"}</dd></div>
          <div><dt>Planned start</dt><dd>{dateText(selected.plannedStart)}</dd></div>
          <div><dt>Planned finish</dt><dd>{dateText(selected.plannedEnd)}</dd></div>
        </dl>
        <button type="button" className="axdash-stage-open"
          onClick={()=>onSelectModule("production",operationContext(selected))}>
          Open full operation record <ArrowUpRight size={14}/>
        </button>
      </section>}
    </div>;
  };

  const renderRoute = () => <div className="axdash-route-atlas" data-testid="dashboard-cockpit-route">
    <OperationsAtlas
      operations={operations}
      relationships={routeRelationships}
      transportLegs={transportLegs}
      machines={machines}
      vendors={vendors}
      jobLabel={[selectedPo?.number, selectedComponent?.partNumber || selectedComponent?.name].filter(Boolean).join(" · ")}
      selectedOperationId={selectedOperation?.id || ""}
      onSelectOperation={setSelectedOperationId}
      onOpenOperation={operation => onSelectModule("production", operationContext(operation))}
      onOpenRouteFlow={operation => onSelectModule("route-flow", operationContext(operation))}
    />
  </div>;

  return <section className={"workspace-page axdash axdash-density-" + density + " dashboard-cockpit-redesign"}
    data-testid="dashboard-cockpit" data-density={density} data-axdash-bg={background} data-dashboard-view={view} data-visual-style={designStyleId} data-motion-mode={activeMotionMode}
    data-icon-treatment={styleTokens.iconTreatment} data-component-variant={styleTokens.componentVariant}>
    <nav className="axdash-modebar" aria-label="Dashboard views">
      <div className="axdash-mode-group">
        {VIEW_TABS.map(tab => {
          const Icon = tab.icon;
          return <button type="button" key={tab.id} className={"axdash-mode" + (view === tab.id ? " is-active" : "")}
            aria-pressed={view === tab.id} onPointerDown={event => { const rect=event.currentTarget.getBoundingClientRect(); event.currentTarget.style.setProperty("--axdash-origin", ((event.clientX-rect.left)/Math.max(1,rect.width)*100)+"% "+((event.clientY-rect.top)/Math.max(1,rect.height)*100)+"%"); }} onClick={() => setView(tab.id)}>
            <Icon size={17} strokeWidth={1.8} /><span><strong>{tab.label}</strong></span>
            {view === tab.id && <i aria-hidden="true" />}
          </button>;
        })}
      </div>
      <button type="button" className="axdash-all-modules" onClick={onOpenModules}>
        <span>ALL {moduleCount} MODULES</span><ArrowRight size={15} />
      </button>
    </nav>
    <div className="axdash-data-meta" role="status" aria-live="polite" aria-atomic="true">
      <span>{dateLabel}</span>
      <span className={"axdash-sync " + (syncStatus === "synced" ? "is-synced" : "")}><i aria-hidden="true" />{syncLabel}</span>
    </div>

    {view === "command" && <div className="axdash-view" data-view="command">
      <section className="axdash-overview-pulse" data-testid="dashboard-cockpit-operations">
        <div className="axdash-overview-heading">
          <span>OPERATIONS CONTROL / SAVED RECORDS</span>
          <h1>Shop-floor pulse</h1>
          <p>Production status and route intelligence from your AXIMACH records.</p>
        </div>
        <div className="axdash-overview-total">
          <strong>{operations.length.toLocaleString("en-IN")}</strong>
          <span>SAVED OPERATIONS</span>
        </div>
        <div className="axdash-overview-stats" aria-label="Operational status totals">
          <button type="button" onClick={() => { setFilter("running"); setView("production"); }}>
            <Activity size={17}/><span>RUNNING</span><b>{runningOperations.length}</b>
          </button>
          <button type="button" onClick={() => { setFilter("all"); setView("production"); }}>
            <Gauge size={17}/><span>OPEN</span><b>{openOperations.length}</b>
          </button>
          <button type="button" onClick={() => { setFilter("complete"); setView("production"); }}>
            <CheckCircle2 size={17}/><span>COMPLETE</span><b>{completedOperations.length}</b>
          </button>
          <button type="button" onClick={() => { setFilter("exceptions"); setView("production"); }}>
            <CircleAlert size={17}/><span>ATTENTION</span><b>{exceptions.length}</b>
          </button>
        </div>
        {nextSequenceOperation&&<button type="button" className="axdash-overview-next"
          onClick={()=>{selectOperationWithTransition(nextSequenceOperation.id);setShopFloorTab("work");setView("production");}}>
          <span>NEXT SAVED OPERATION · OP-{String(nextSequenceOperation.sequence).padStart(3,"0")}</span>
          <strong>{nextSequenceOperation.name}</strong>
          <small>{nextSequenceOperation.status} · Qty {nextSequenceOperation.quantity.toLocaleString("en-IN")} · {nextSequenceOperation.branch||"Main route"}</small>
          <ArrowRight size={15} aria-hidden="true"/>
        </button>}
      </section>
      <section className="axdash-workspace-index" data-testid="dashboard-common-workspaces" aria-label="Common workspaces">
        <div className="axdash-workspace-index-heading">
          <span>QUICK ACCESS / COMMON WORKFLOWS</span>
          <h2>Manufacturing workspaces</h2>
        </div>
        <div className="axdash-workspace-index-grid">
          {QUICK_MODULES.slice(0,6).map((item,index) => {
            const Icon=item.icon;
            return <button type="button" key={item.id} onClick={() => onSelectModule(item.id)}
              aria-label={"Open " + item.label + ". " + item.detail}>
              <span className="axdash-workspace-index-top">
                <span className="axdash-workspace-code">{String(index+1).padStart(2,"0")}</span>
                <span className="axdash-workspace-icon"><Icon size={22} strokeWidth={1.8} aria-hidden="true" /></span>
                <ArrowUpRight className="axdash-workspace-arrow" size={16} aria-hidden="true" />
              </span>
              <strong>{item.label}</strong>
              <small>{item.detail}</small>
            </button>;
          })}
        </div>
      </section>
      {showPriority&&priorityOperations.length>0&&<section className="axdash-panel axdash-priority-card" data-testid="dashboard-cockpit-priority">
      <div className="axdash-panel-heading">
        <div><span className="axdash-kicker">EXCEPTIONS / DUE DATES</span><h2>Priority queue</h2>
          <p>Only recorded overdue, quality-hold and due-today items.</p></div>
        <span className={"axdash-priority-count"+(exceptions.length?" has-alert":"")}>{exceptions.length+dueToday.length}</span>
      </div>
      <div className="axdash-priority-list">{priorityOperations.map(op=><button type="button" key={op.id} onClick={()=>openOperation(op)}>
        <span className={"axdash-priority-mark "+(op.status==="Quality hold"?"is-red":isOverdue(op)?"is-amber":"is-green")}/>
        <span><strong>{op.name}</strong><small>{isOverdue(op)?"Overdue · "+op.plannedEnd:op.status==="Quality hold"?"Quality hold recorded":"Due today"}</small></span>
        <ArrowUpRight size={14}/>
      </button>)}</div>
      <button type="button" className="axdash-panel-link" onClick={()=>{setView("production");setFilter("exceptions");}}>Review all exceptions <ArrowRight size={13}/></button>
    </section>}


    </div>}

    {view === "production" && <div className="axdash-view axdash-shop-floor-view" data-view="production">
      <div className="axdash-production-banner axdash-panel">
        <div><span className="axdash-kicker">SHOP-FLOOR CONTROL / SAVED QUANTITIES</span><h2>Production execution</h2>
          <p>{operations.length} saved operations · progress and states are read from AXIMACH records.</p></div>
        <div className="axdash-completion-ring" style={{background:"conic-gradient(var(--axdash-lime) "+completionPercent+"%, rgba(255,255,255,.09) 0)"}}>
          <span><strong>{completionPercent}%</strong><small>complete</small></span>
        </div>
      </div>
      <div className="axdash-metric-grid axdash-production-metrics" data-testid="dashboard-production-metrics">
        <MetricTile label="Open work" value={openOperations.length} detail="Not complete" icon={ClipboardList}/>
        <MetricTile label="Running" value={runningOperations.length} detail="Marked running" icon={Activity} tone="green" onClick={()=>{setFilter("running");setShopFloorTab("work");}}/>
        <MetricTile label="Completed" value={completedOperations.length} detail="Marked complete" icon={CheckCircle2} tone="green" onClick={()=>{setFilter("complete");setShopFloorTab("work");}}/>
        <MetricTile label="Holds / overdue" value={exceptions.length} detail="Recorded attention" icon={CircleAlert} tone={exceptions.length?"red":"default"} onClick={()=>{setFilter("exceptions");setShopFloorTab("work");}}/>
      </div>
      <nav className="axdash-shop-floor-tabs" aria-label="Shop floor sections">
        {([
          {id:"work",label:"Work",count:operations.length},
          {id:"factory",label:"3D floor",count:factoryZoneCount},
          {id:"assets",label:"Assets",count:machines.length},
          {id:"route",label:"Route",count:undefined},
          {id:"signals",label:"Signals",count:undefined}
        ] as {id:ShopFloorTab;label:string;count?:number}[]).map(tab=><button type="button" key={tab.id}
          className={shopFloorTab===tab.id?"is-active":""} aria-pressed={shopFloorTab===tab.id}
          onClick={()=>setShopFloorTab(tab.id)}>
          <span>{tab.label}</span>{tab.count!==undefined&&<b>{tab.count}</b>}
        </button>)}
      </nav>

      {shopFloorTab==="work"&&<section className="axdash-panel axdash-worklist-panel" data-testid="dashboard-shop-floor-worklist">
        <div className="axdash-panel-heading">
          <div><span className="axdash-kicker">WORK BY ROUTE / SAVED OPERATIONS</span><h2>Production worklist</h2>
            <p>{filteredOperations.length} matching operations across {branchGroups.length} route groups. Open one group at a time.</p></div>
        </div>
        <label className="axdash-search">
          <Search size={16} aria-hidden="true"/>
          <input type="search" aria-label="Search operations" placeholder="Find operation, route, PO, part or machine…" value={search} onChange={event=>setSearch(event.target.value)}/>
          {search&&<button type="button" aria-label="Clear operation search" onClick={()=>setSearch("")}>×</button>}
        </label>
        <div className="axdash-filterbar axdash-work-filterbar" role="group" aria-label="Filter operations">
          {filterOptions.map(option=><button type="button" key={option.id}
            className={filter===option.id?"is-active":""} aria-pressed={filter===option.id}
            onClick={()=>setFilter(option.id)}>{option.label}<b>{option.count}</b></button>)}
        </div>
        {renderBranchWorklist()}
        <div className="axdash-worklist-summary">
          <span>{filteredOperations.length} operations · {branchGroups.length} route groups</span>
          <span>Only saved assignments and progress are shown</span>
        </div>
      </section>}

      {shopFloorTab==="factory"&&<section className="axdash-panel axdash-factory-panel" data-testid="dashboard-factory-floor">
        <div className="axdash-panel-heading">
          <div>
            <span className="axdash-kicker">PROCESS CELLS / 3D SCHEMATIC</span>
            <h2>Factory process layout</h2>
            <p>{factoryZoneCount} process cells grouped from {operations.length} saved operations.</p>
          </div>
          <div className="axdash-factory-controls">
            <button type="button" className="axdash-factory-vfx" aria-pressed={factoryProcessVfxEnabled}
              title="Toggle saved-route particles and selected-cell focus effects"
              onClick={()=>saveExperiencePreferences({vfx:factoryProcessVfxEnabled?"off":"ambient"})}
              disabled={factoryProcessVfxUnavailable}>
              {prefersReducedMotion?"Motion reduced":capabilities.lowPower?"Low-power mode":factoryProcessVfxEnabled?"Process VFX on":"Enable process VFX"}
            </button>
            <button type="button" className="axdash-factory-motion" aria-pressed={factoryAutoRotate&&!prefersReducedMotion}
              onClick={()=>setFactoryAutoRotate(value=>!value)} disabled={prefersReducedMotion}>
              {prefersReducedMotion?"Motion reduced":factoryAutoRotate?"Pause rotation":"Rotate view"}
            </button>
          </div>
        </div>
        <div className="axdash-factory-canvas" data-testid="factory-process-schematic">
          <ProcessScene3D operations={operations} mode="factory"
            selectedOperationId={selectedOperation?.id||""}
            onSelectOperation={setSelectedOperationId}
            autoRotate={factoryAutoRotate}
            motionEnabled={factoryProcessVfxEnabled&&!prefersReducedMotion}/>
          <div className="axdash-factory-caption">
            <span>PROCESS FLOW / {factoryZoneCount} CELLS</span>
            <span>{operations.length} operations · select a cell to focus its first stage</span>
          </div>
          {selectedOperation&&<div className="axdash-factory-selected" data-testid="factory-selected-operation" aria-live="polite">
            <span>OP-{String(selectedOperation.sequence).padStart(3,"0")}</span>
            <strong>{selectedOperation.name}</strong>
            <small>{[selectedOperation.category,selectedOperation.status,"Qty "+selectedOperation.quantity.toLocaleString("en-IN")].filter(Boolean).join(" · ")}</small>
          </div>}
        </div>
        <details className="axdash-factory-register" data-testid="factory-process-cell-register">
          <summary>
            <span>PROCESS CELL REGISTER</span>
            <strong>{factoryProcessZones.length} cells</strong>
            <small>Open to locate and focus a saved process cell</small>
          </summary>
          <div className="axdash-factory-register-grid">
            {factoryProcessZones.map((zone,index)=>{
              const selected=zone.operations.some(operation=>operation.id===selectedOperationId);
              const running=zone.operations.filter(operation=>operation.status==="Running").length;
              const complete=zone.operations.filter(operation=>operation.status==="Complete").length;
              return <button type="button" key={zone.id} className="axdash-factory-cell-row"
                aria-pressed={selected} onClick={()=>selectOperationWithTransition(zone.representative.id)}>
                <span className="axdash-factory-cell-index">{String(index+1).padStart(2,"0")}</span>
                <span className="axdash-factory-cell-copy">
                  <strong>{zone.label}</strong>
                  <small>{zone.operations.length} saved stages · {running} running · {complete} complete</small>
                </span>
                <span className="axdash-factory-cell-count">{zone.operations.length}</span>
              </button>;
            })}
          </div>
        </details>
        <div className="axdash-factory-data-note"><ShieldCheck size={13}/>
          <span>Conceptual process-cell layout grouped from saved operation names and categories. Cell positions are illustrative, not measured machine coordinates or an as-built floor plan. No live telemetry is simulated.</span>
        </div>
      </section>}

      {shopFloorTab==="assets"&&<MachineFleetPanel machines={machines} factories={factories} onSelectModule={onSelectModule}/>}
      {shopFloorTab==="route"&&renderRoute()}
      {shopFloorTab==="signals"&&<DashboardCommandLayer operations={ops} completedQuantity={completion}
        plannedQuantity={planned} completionPercent={completionPercent} exceptionCount={exceptions.length}
        inProduction={runningOperations.length} openOperations={openOps.length}
        completedOperations={completeOps.length} qualityHolds={holds.length} overdue={overdue.length}
        activeTransport={activeLegs.length} onSelectModule={onSelectModule}/>}
    </div>}

    {view === "network" && <div className="axdash-view" data-view="network">
      <div className="axdash-network-summary">
        <MetricTile label="Companies" value={companies.length} detail="Saved records" icon={Building2} onClick={() => onSelectModule("companies")} />
        <MetricTile label="Vendors" value={vendors.length} detail="Saved records" icon={Users} onClick={() => onSelectModule("vendors")} />
        <MetricTile label="Components" value={components.length} detail={parts.length + " part / variety records"} icon={Boxes} onClick={() => onSelectModule("components")} />
        <MetricTile label="Transport routes" value={transportRoutes.length} detail={activeTransport.length + " running or delayed"} icon={Truck} onClick={() => onSelectModule("dispatch")} />
      </div>
      <section className="axdash-panel axdash-network-panel" data-testid="dashboard-cockpit-universe">
        <div className="axdash-panel-heading"><div><h2>Common tasks</h2>
          <p>Open the area you need. Everything else is in All modules.</p></div></div>
        <div className="axdash-network-grid axdash-network-grid-short" data-testid="dashboard-network-workspaces">{QUICK_MODULES.slice(0,6).map(item => {
          const Icon = item.icon;
          return <button type="button" key={item.id} onClick={() => onSelectModule(item.id)}
            aria-label={"Open "+item.label+". "+item.detail}>
            <span className="axdash-network-icon"><Icon size={21} aria-hidden="true" /></span>
            <span className="axdash-network-task-copy"><strong>{item.label}</strong><small>{item.detail}</small></span>
            <ArrowUpRight className="axdash-network-task-arrow" size={15} aria-hidden="true" />
          </button>;
        })}</div>
      </section>
    </div>}

    {view === "insights" && <div className="axdash-view" data-view="insights">
      <div className="axdash-insights-kpis" data-testid="dashboard-cockpit-kpis">
        <MetricTile label="Companies" value={companies.length} detail="Saved directory records" icon={Building2} onClick={() => onSelectModule("companies")} />
        <MetricTile label="Purchase orders" value={purchaseOrders.length} detail="Saved PO records" icon={Package} onClick={() => onSelectModule("purchasing")} />
        <MetricTile label="Components" value={components.length} detail="Component directory" icon={Factory} onClick={() => onSelectModule("components")} />
        <MetricTile label="Vendors" value={vendors.length} detail="Vendor directory" icon={Users} onClick={() => onSelectModule("vendors")} />
        <MetricTile label="Operations" value={operations.length} detail="Saved operation records" icon={Activity} onClick={() => setView("production")} />
        <MetricTile label="Transport legs" value={transportLegs.length} detail="Saved transport records" icon={Truck} onClick={() => onSelectModule("dispatch")} />
      </div>
      <div className="axdash-insights-grid">
        <section className="axdash-panel"><div className="axdash-panel-heading"><div><span className="axdash-kicker">SHOP-FLOOR SNAPSHOT</span><h2>Operation status distribution</h2>
          <p>{operations.length} saved operations · status values from AXIMACH records</p></div><button type="button" className="axdash-text-action" onClick={() => setView("production")}>Open worklist <ArrowRight size={14} /></button></div>
          <ProductionStatusChart operations={operations} /></section>
        <section className="axdash-panel"><div className="axdash-panel-heading"><div><span className="axdash-kicker">ATTENTION REQUIRED</span><h2>Recorded exceptions</h2>
          <p>Overdue operations and quality holds only.</p></div><span className="axdash-priority-count has-alert">{exceptions.length}</span></div>
          {exceptions.length ? <div className="axdash-priority-list">{exceptions.slice(0, 8).map(op => <button type="button" key={op.id} onClick={() => openOperation(op)}>
            <span className="axdash-priority-mark is-red" /><span><strong>{op.name}</strong><small>{op.status === "Quality hold" ? "Quality hold recorded" : "Past planned end · " + op.plannedEnd}</small></span><ArrowUpRight size={14} /></button>)}</div>
            : <div className="axdash-all-clear"><CheckCircle2 size={20} /><span>No overdue operations or quality holds are recorded.</span></div>}
        </section>
      </div>
      <section className="axdash-panel axdash-insight-footer">
        <div><span className="axdash-kicker">DATA PROVENANCE</span><h2>Operational truth, not synthetic telemetry</h2>
          <p>Every displayed count and status is calculated from saved AXIMACH records. No estimated machine readings, OEE, or fabricated live-production values are shown.</p></div>
        <button type="button" className="axdash-primary-action" onClick={() => onSelectModule("reports")}>Open reports <ArrowUpRight size={15} /></button>
      </section>
      <section className="axdash-panel axdash-advanced-data-panel" data-testid="dashboard-data-spheres">
        <div className="axdash-panel-heading"><div><span className="axdash-kicker">ADVANCED 3D RECORD EXPLORATION</span>
          <h2>Master records & production status</h2>
          <p>Five independent live data shells retain their original navigation and sphere preferences.</p></div>
          <button type="button" className="axdash-text-action" aria-expanded={dataSpheresOpen}
            onClick={()=>setDataSpheresOpen(value=>!value)}>{dataSpheresOpen?"Close data spheres":"Open 3D data spheres"} <ArrowUpRight size={14}/></button>
        </div>
        {dataSpheresOpen && <div className="dashboard-data-orb-grid axdash-data-sphere-grid">
          <DashboardDataOrb title="Recent Operations" subtitle="Latest saved shop-floor operations" onSelectModule={onSelectModule}
            items={recent.length?recent.map(op=>({id:op.id,label:op.name,value:op.status,moduleId:"production",Icon:Activity})):[{id:"no-recent-operations",label:"No operations recorded",value:0,moduleId:"production",Icon:Workflow}]}/>
          <DashboardDataOrb title="Records" subtitle="Live totals across master data" onSelectModule={onSelectModule} items={[
            {id:"record-companies",label:"Companies",value:companies.length,moduleId:"companies",Icon:Building2},
            {id:"record-pos",label:"Purchase Orders",value:pos.length,moduleId:"purchasing",Icon:Package},
            {id:"record-lines",label:"PO Component Lines",value:lines.length,moduleId:"purchasing",Icon:Boxes},
            {id:"record-components",label:"Components",value:components.length,moduleId:"components",Icon:Factory},
            {id:"record-vendors",label:"Vendors",value:vendors.length,moduleId:"vendors",Icon:Users},
            {id:"record-operations",label:"Operations",value:operations.length,moduleId:"production",Icon:Activity}
          ]}/>
          <DashboardDataOrb title="Exceptions" subtitle="Overdue work and quality holds" onSelectModule={onSelectModule}
            items={orbExceptions.length?orbExceptions.slice(0,8).map(op=>({id:"exception-"+op.id,label:op.name,value:op.status,moduleId:op.status==="Quality hold"?"quality":"production",Icon:CircleAlert})):[{id:"no-recorded-exceptions",label:"No recorded exceptions",value:0,moduleId:"quality",Icon:CheckCircle2}]}/>
          <DashboardDataOrb title="Master Records" subtitle="Core manufacturing reference data" onSelectModule={onSelectModule} items={[
            {id:"master-companies",label:"Companies",value:companies.length,moduleId:"companies",Icon:Building2},
            {id:"master-components",label:"Components",value:components.length,moduleId:"components",Icon:Boxes},
            {id:"master-vendors",label:"Vendors",value:vendors.length,moduleId:"vendors",Icon:Users},
            {id:"master-processes",label:"Process Definitions",value:activeRows(data.processDefinitions).length,moduleId:"process-master",Icon:Workflow},
            {id:"master-materials",label:"Materials",value:activeRows(data.materials).length,moduleId:"inventory",Icon:Factory},
            {id:"master-transport",label:"Transport Routes",value:activeRows(data.transportRoutes).length,moduleId:"transport-master",Icon:Truck}
          ]}/>
          <DashboardDataOrb title="Production Status" subtitle="Current saved job and operation states" onSelectModule={onSelectModule} items={[
            {id:"status-open",label:"Open Operations",value:openOps.length,moduleId:"production",Icon:Activity},
            {id:"status-complete",label:"Completed Operations",value:completeOps.length,moduleId:"production",Icon:CheckCircle2},
            {id:"status-pending",label:"Jobs In Progress",value:pendingJobs.length,moduleId:"production",Icon:Workflow},
            {id:"status-finished",label:"Jobs Finished",value:lines.length-pendingJobs.length,moduleId:"production",Icon:CheckCircle2},
            {id:"status-holds",label:"Quality Holds",value:holds.length,moduleId:"quality",Icon:CircleAlert}
          ]}/>
        </div>}
        <div className="axdash-legacy-data-catalogue">
          <span>Recent operations · Recorded exceptions · Master records · Production status</span>
          <span>All five 3D spheres are optional and data-linked</span>
        </div>
      </section>
    </div>}


    <footer className="axdash-footer"><ShieldCheck size={16} /><span>{syncLabel}. Figures shown are based on saved AXIMACH records. Appearance and workspace preferences are in Settings.</span></footer>
  </section>;
}
