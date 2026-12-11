import { flushSync } from "react-dom";
import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "motion/react";
import {
  Activity, ArrowRight, ArrowUpRight, BarChart3, Boxes, Building2,
  CheckCircle2, CircleAlert, ClipboardList, Command, Factory, Gauge, GitBranch,
  Layers3, Network, Package, Route, Search, ShieldCheck, Truck, Users,
  Workflow, Wrench, Zap, Palette, type LucideIcon
} from "lucide-react";
import { activeRows, useManufacturingData } from "./manufacturingData";
import DashboardDataOrb from "./DashboardDataOrb";
import DashboardCommandLayer from "./DashboardCommandLayer";
import DashboardSignalPanel from "./DashboardSignalPanel";
import ProductionStatusChart from "./ProductionStatusChart";
import MachineFleetPanel from "./MachineFleetPanel";
import OperationsAtlas from "./OperationsAtlas";
import ProcessScene3D from "./ProcessScene3D";
import NumberTicker from "./visuals/NumberTicker";
import { readModuleExperiencePreferences } from "./experience/moduleExperiencePreferences";
import { DESIGN_STYLE_PRESETS, resolveDesignStyleTokens } from "./visualExperience.mjs";

import "./interactive-dashboard.css";
import "./interactive-dashboard-advanced.css";
import "./interactive-dashboard-creative.css";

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
  onOpenCommandCentre: () => void;
  onOpenModules: () => void;
  moduleCount: number;
  designStyleId: string;
  onOpenThemeStudio: () => void;
};
type DashboardView = "command" | "production" | "network" | "insights";
type OperationFilter = "all" | "running" | "planned" | "complete" | "exceptions";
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
  onSelectModule, onOpenCommandCentre, onOpenModules, moduleCount, designStyleId, onOpenThemeStudio
}: Props) {
  const { data, syncStatus } = useManufacturingData();
  const companies = activeRows(data.companies);
  const components = activeRows(data.components);
  const purchaseOrders = activeRows(data.purchaseOrders);
  const vendors = activeRows(data.vendors);
  const operations = activeRows(data.operations);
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
    const defaults = { view: "command" as DashboardView, density: "balanced" as Density, showPriority: true, showRoute: true, background: "mat" as DashboardBackground, motionMode: "balanced" as "reduced" | "balanced" | "expressive" };
    try {
      const raw = typeof window !== "undefined" ? window.localStorage.getItem("aximach.dashboard.experience.v2") : null;
      const saved = raw ? JSON.parse(raw) : {};
      return {
        view: VIEW_TABS.some(tab => tab.id === saved.view) ? saved.view as DashboardView : defaults.view,
        density: saved.density === "comfortable" || saved.density === "compact" || saved.density === "balanced" ? saved.density as Density : defaults.density,
        showPriority: typeof saved.showPriority === "boolean" ? saved.showPriority : defaults.showPriority,
        showRoute: typeof saved.showRoute === "boolean" ? saved.showRoute : defaults.showRoute,
        background: DASHBOARD_BACKGROUNDS.some(item=>item.id===saved.background) ? saved.background as DashboardBackground : defaults.background,
        motionMode: saved.motionMode === "reduced" || saved.motionMode === "expressive" || saved.motionMode === "balanced" ? saved.motionMode : defaults.motionMode
      };
    } catch { return defaults; }
  });
  const [view, setView] = useState<DashboardView>(initialPreferences.view);
  const [operationsAtlasOpen, setOperationsAtlasOpen] = useState(false);
  const [filter, setFilter] = useState<OperationFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedOperationId, setSelectedOperationId] = useState("");
  const [density] = useState<Density>(readModuleExperiencePreferences().density);
  const [showPriority] = useState<boolean>(initialPreferences.showPriority);
  const [showRoute] = useState<boolean>(initialPreferences.showRoute);
  const [background] = useState<DashboardBackground>(initialPreferences.background);
  const [motionMode,setMotionMode] = useState<"reduced"|"balanced"|"expressive">(initialPreferences.motionMode);
  const [executionLayerOpen, setExecutionLayerOpen] = useState(false);
  const [dataSpheresOpen, setDataSpheresOpen] = useState(false);
  const [factorySceneOpen, setFactorySceneOpen] = useState(false);
  const [factoryAutoRotate, setFactoryAutoRotate] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const activeMotionMode = prefersReducedMotion ? "reduced" : motionMode;
  const styleTokens = resolveDesignStyleTokens(designStyleId);
  const styleLabel = DESIGN_STYLE_PRESETS.find(item=>item.id===designStyleId)?.label ?? "Industrial Engineering";
  const cycleMotionMode = () => setMotionMode(current => current === "balanced" ? "expressive" : current === "expressive" ? "reduced" : "balanced");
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
        view, density, showPriority, showRoute, background, motionMode
      }));
    } catch { /* Dashboard remains usable when browser storage is unavailable. */ }
  }, [view, density, showPriority, showRoute, background, motionMode]);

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

  const selectedOperation = operations.find(op => op.id === selectedOperationId) || recentOperations[0];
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
  const priorityOperations = [...exceptions, ...dueToday.filter(op =>
    !exceptions.some(item => item.id === op.id))].slice(0, 5);
  const openOperation = (op: typeof operations[number]) => {
    selectOperationWithTransition(op.id);
    setView("production");
  };

  const renderOperationRows = (limit?: number) => {
    const rows = limit ? filteredOperations.slice(0, limit) : filteredOperations;
    if (!rows.length) return <div className="axdash-empty"><ClipboardList size={22} />
      <strong>No matching operations</strong>
      <span>Change the filter or search term. The saved records have not been modified.</span>
      <button type="button" onClick={() => { setFilter("all"); setSearch(""); }}>Clear filters</button>
    </div>;
    return <div className="axdash-operation-list">
      {rows.map(op => {
        const po = purchaseOrders.find(row => row.id === op.poId);
        const component = components.find(row => row.id === op.componentId);
        const vendor = vendors.find(row => row.id === op.vendorId);
        const ratio = op.quantity > 0
          ? Math.round(Math.max(0, Math.min(op.quantity, op.completed)) / op.quantity * 100) : 0;
        const isSelected = selectedOperation?.id === op.id;
        return <button type="button" key={op.id}
          className={"axdash-operation-row" + (isSelected ? " is-selected" : "")}
          aria-pressed={isSelected} data-operation-id={op.id}
          onClick={() => selectOperationWithTransition(op.id)}>
          <span className="axdash-operation-symbol"><Wrench size={17} /></span>
          <span className="axdash-operation-main">
            <strong>{op.name}</strong>
            <small>{component?.partNumber || component?.name || "Component"} · {po?.number || "Purchase order"}</small>
            <span className="axdash-operation-meta">{vendor?.company || "Vendor not assigned"} · {op.category || "Process"}{op.machine ? " · " + op.machine : ""}</span>
            <i className="axdash-progress-track"><b style={{ width: ratio + "%" }} /></i>
          </span>
          <span className="axdash-operation-end">
            <StatusPill status={op.status} />
            <b>{ratio}%</b>
          </span>
        </button>;
      })}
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
      onSelectOperation={selectOperationWithTransition}
      onOpenOperation={operation => onSelectModule("production", operationContext(operation))}
    />
  </div>;

  return <section className={"workspace-page axdash axdash-density-" + density + " dashboard-cockpit-redesign"}
    data-testid="dashboard-cockpit" data-density={density} data-axdash-bg={background} data-dashboard-view={view} data-visual-style={designStyleId} data-motion-mode={activeMotionMode}
    data-icon-treatment={styleTokens.iconTreatment} data-component-variant={styleTokens.componentVariant}>
    <header className="dashboard-cockpit-header axdash-simple-header" data-testid="dashboard-command-masthead">
      <div className="axdash-simple-heading">
        <div className="axdash-heading-brand">
          <span className="axdash-command-mark" aria-hidden="true"><Factory size={20}/></span>
          <div className="axdash-heading-copy">
            <span className="axdash-kicker">AXIMACH / MANUFACTURING INTELLIGENCE</span>
            <h1>Manufacturing overview</h1>
            <p>Production, operations and supply-chain signals in one place.</p>
          </div>
        </div>
        <div className="axdash-header-actions">
          <button type="button" className="axdash-style-trigger" onClick={onOpenThemeStudio} aria-label={"Change visual style. Current style: " + styleLabel}>
            <Palette size={14}/> <span>{styleLabel}</span>
          </button>
          <button type="button" className="axdash-motion-trigger" onClick={cycleMotionMode} aria-label={"Motion mode: " + activeMotionMode + ". Change motion mode"}>
            <Gauge size={14}/> <span>{activeMotionMode === "reduced" ? "Motion off" : activeMotionMode === "expressive" ? "Motion +" : "Motion"}</span>
          </button>
          <button type="button" className="dashboard-cockpit-command" onClick={onOpenCommandCentre}>
            <Command size={15} /> 3D workspace
          </button>
        </div>
      </div>
      <div className="axdash-simple-status">
        <span className={"axdash-sync " + (syncStatus === "synced" ? "is-synced" : "")} role="status" aria-live="polite" aria-atomic="true"><i aria-hidden="true" />{syncLabel}</span>
        <span>{dateLabel}</span>
      </div>
    </header>


    <nav className="axdash-modebar" aria-label="Dashboard views">
      {VIEW_TABS.map(tab => {
        const Icon = tab.icon;
        return <button type="button" key={tab.id} className={"axdash-mode" + (view === tab.id ? " is-active" : "")}
          aria-pressed={view === tab.id} onPointerDown={event => { const rect=event.currentTarget.getBoundingClientRect(); event.currentTarget.style.setProperty("--axdash-origin", ((event.clientX-rect.left)/Math.max(1,rect.width)*100)+"% "+((event.clientY-rect.top)/Math.max(1,rect.height)*100)+"%"); }} onClick={() => setView(tab.id)}>
          <Icon size={16} /><span><strong>{tab.label}</strong></span>
          {view === tab.id && <i aria-hidden="true" />}
        </button>;
      })}
      <button type="button" className="axdash-all-modules" onClick={onOpenModules}>
        All {moduleCount} modules <ArrowRight size={15} />
      </button>
    </nav>

    {view === "command" && <div className="axdash-view" data-view="command">
      <div className="axdash-metric-grid">
        <MetricTile label="Open operations" order={0} value={openOperations.length} detail="Not marked complete" icon={Activity}
          onClick={() => { setView("production"); setFilter("all"); }} />
        <MetricTile label="Running now" order={1} value={runningOperations.length} detail="Saved running status" icon={Zap} tone="green"
          onClick={() => { setView("production"); setFilter("running"); }} />
        <MetricTile label="Quantity completion" order={2} value={completionPercent + "%"} detail={completedQuantity.toLocaleString("en-IN") + " / " + plannedQuantity.toLocaleString("en-IN") + " pcs"} icon={Gauge}
          onClick={() => setView("insights")} />
        <MetricTile label="Attention required" order={3} value={exceptions.length} detail={overdueOperations.length + " overdue · " + qualityHolds.length + " quality holds"} icon={CircleAlert}
          tone={exceptions.length ? "red" : "green"} onClick={() => { setView("production"); setFilter("exceptions"); }} />
      </div>
      <DashboardSignalPanel
        completedQuantity={completedQuantity}
        plannedQuantity={plannedQuantity}
        completionPercent={completionPercent}
        openCount={openOperations.length}
        plannedCount={plannedOperationsCount}
        runningCount={runningOperations.length}
        completedCount={completedOperations.length}
        exceptionCount={exceptions.length}
        companyCount={companies.length}
        orderCount={purchaseOrders.length}
        componentCount={components.length}
        operationCount={operations.length}
        activeTransportCount={activeTransport.length}
        onFilter={nextFilter => { setFilter(nextFilter); setView("command"); }}
        onOpenShopFloor={() => setView("production")}
        onSelectModule={onSelectModule}
      />
      <button type="button" className="axdash-process-flow-toggle" data-testid="dashboard-process-flow-toggle"
        aria-expanded={operationsAtlasOpen} onClick={() => setOperationsAtlasOpen(value => !value)}>
        {operationsAtlasOpen ? "Hide process flow" : "Show process flow"} <ArrowRight size={14} />
      </button>
      {operationsAtlasOpen && <OperationsAtlas operations={operations} relationships={routeRelationships} transportLegs={transportLegs} machines={machines} vendors={vendors} jobLabel={[selectedPo?.number, selectedComponent?.partNumber || selectedComponent?.name].filter(Boolean).join(" · ")} selectedOperationId={selectedOperation?.id || ""} onSelectOperation={setSelectedOperationId} onOpenOperation={operation => onSelectModule("production", operationContext(operation))} />}

      <div className="axdash-command-grid">
        <section className="axdash-panel axdash-workqueue" data-testid="dashboard-cockpit-operations">
          <div className="axdash-panel-heading">
            <div><span className="axdash-kicker">EXECUTION / SAVED OPERATIONS</span><h2>Work queue</h2>
              <p>Search, filter and select an operation to inspect its details.</p></div>
            <button type="button" className="axdash-text-action" onClick={() => setView("production")}>Full shop floor <ArrowRight size={14} /></button>
          </div>
          <label className="axdash-search"><Search size={16} /><input type="search" aria-label="Search operations" placeholder="Search operation, PO, part, vendor or machine…" value={search} onChange={event => setSearch(event.target.value)} />
            {search && <button type="button" aria-label="Clear operation search" onClick={() => setSearch("")}>×</button>}
          </label>
          <div className="axdash-filterbar" role="group" aria-label="Filter operations">
            {filterOptions.map(option => <button type="button" key={option.id}
              className={filter === option.id ? "is-active" : ""} aria-pressed={filter === option.id}
              onClick={() => setFilter(option.id)}>{option.label}<b>{option.count}</b></button>)}
          </div>
          {renderOperationRows(7)}
          <div className="axdash-panel-footer"><span>Showing {Math.min(filteredOperations.length, 7)} of {filteredOperations.length} matching saved operations</span>
            <button type="button" onClick={() => setView("production")}>Open complete work queue <ArrowRight size={13} /></button>
          </div>
        </section>

        <aside className="axdash-command-aside">
          <section className="axdash-panel axdash-selected-card" data-testid="dashboard-cockpit-selected">
            <div className="axdash-panel-heading"><div><span className="axdash-kicker">SELECTED OPERATION</span><h2>{selectedOperation?.name || "No operation selected"}</h2>
              <p>{selectedPo?.number || "No linked purchase order"} · {selectedComponent?.partNumber || selectedComponent?.name || "Component not linked"}</p></div></div>
            {selectedOperation ? <>
              <div className="axdash-selected-status"><StatusPill status={selectedOperation.status} /><b>{selectedOperation.quantity > 0 ? Math.round(Math.max(0, Math.min(selectedOperation.quantity, selectedOperation.completed)) / selectedOperation.quantity * 100) : 0}% complete</b></div>
              <div className="axdash-selected-progress"><i style={{ width: (selectedOperation.quantity > 0 ? Math.round(Math.max(0, Math.min(selectedOperation.quantity, selectedOperation.completed)) / selectedOperation.quantity * 100) : 0) + "%" }} /></div>
              <dl className="axdash-detail-grid">
                <div><dt>Vendor</dt><dd>{selectedVendor?.company || "Not assigned"}</dd></div>
                <div><dt>Process</dt><dd>{selectedOperation.category || "Not specified"}</dd></div>
                <div><dt>Workcentre / machine</dt><dd>{selectedOperation.machine || "Not assigned"}</dd></div>
                <div><dt>Planned end</dt><dd>{selectedOperation.plannedEnd || "Not recorded"}</dd></div>
              </dl>
              <button type="button" className="axdash-primary-action" onClick={() => onSelectModule("production", operationContext(selectedOperation))}>Open this operation <ArrowUpRight size={15} /></button>
            </> : <div className="axdash-empty"><ClipboardList size={22} /><strong>No saved operations yet</strong><span>Create a purchase order and route to populate the work queue.</span><button type="button" onClick={() => onSelectModule("purchasing")}>Create a purchase order</button></div>}
          </section>

          {showPriority && <section className="axdash-panel axdash-priority-card" data-testid="dashboard-cockpit-priority">
            <div className="axdash-panel-heading"><div><span className="axdash-kicker">EXCEPTIONS / DUE DATES</span><h2>Priority queue</h2>
              <p>Only recorded overdue, quality-hold and due-today items.</p></div><span className={"axdash-priority-count" + (exceptions.length ? " has-alert" : "")}>{exceptions.length + dueToday.length}</span></div>
            {priorityOperations.length ? <div className="axdash-priority-list">{priorityOperations.map(op => <button type="button" key={op.id} onClick={() => openOperation(op)}>
              <span className={"axdash-priority-mark " + (op.status === "Quality hold" ? "is-red" : isOverdue(op) ? "is-amber" : "is-green")} />
              <span><strong>{op.name}</strong><small>{isOverdue(op) ? "Overdue · " + op.plannedEnd : op.status === "Quality hold" ? "Quality hold recorded" : "Due today"}</small></span>
              <ArrowUpRight size={14} /></button>)}</div>
              : <div className="axdash-all-clear"><CheckCircle2 size={20} /><span>No overdue work or quality holds are recorded.</span></div>}
            <button type="button" className="axdash-panel-link" onClick={() => { setView("production"); setFilter("exceptions"); }}>Review all exceptions <ArrowRight size={13} /></button>
          </section>}
        </aside>
      </div>


      <section className="axdash-quick-actions">
        <div><span className="axdash-kicker">DIRECT ACTIONS</span><h2>Move to a workspace</h2></div>
        {QUICK_MODULES.slice(0, 6).map(item => {
          const Icon = item.icon;
          return <button type="button" key={item.id} onClick={() => onSelectModule(item.id)}>
            <Icon size={17} /><span>{item.label}</span><ArrowUpRight size={13} />
          </button>;
        })}
      </section>
    </div>}

    {view === "production" && <div className="axdash-view" data-view="production">
      <div className="axdash-production-banner axdash-panel">
        <div><span className="axdash-kicker">SHOP-FLOOR CONTROL / SAVED QUANTITIES</span><h2>Production execution</h2>
          <p>Recorded progress across operation quantities. No estimated machine telemetry or fabricated OEE.</p></div>
        <div className="axdash-completion-ring" style={{ background: "conic-gradient(var(--axdash-lime) " + completionPercent + "%, rgba(255,255,255,.09) 0)" }}>
          <span><strong>{completionPercent}%</strong><small>complete</small></span></div>
      </div>
      <section className="axdash-panel axdash-factory-panel" data-testid="dashboard-factory-floor">
        <div className="axdash-panel-heading">
          <div><span className="axdash-kicker">SPATIAL OPERATIONS / EXISTING WEBGL RENDERER</span>
            <h2>Interactive factory floor</h2>
            <p>Selectable workcells are positioned from saved operation routes and machine labels.</p></div>
          <div className="axdash-factory-controls">
            <button type="button" className="axdash-text-action" aria-expanded={factorySceneOpen}
              onClick={()=>setFactorySceneOpen(value=>!value)}>{factorySceneOpen?"Hide factory scene":"Open 3D factory floor"} <ArrowUpRight size={14}/></button>
            {factorySceneOpen && <button type="button" className="axdash-factory-motion" aria-pressed={factoryAutoRotate&&!prefersReducedMotion}
              onClick={()=>setFactoryAutoRotate(value=>!value)} disabled={prefersReducedMotion}>{prefersReducedMotion?"Reduced motion":"Auto rotate "+(factoryAutoRotate?"on":"off")}</button>}
          </div>
        </div>
        {factorySceneOpen && <div className="axdash-factory-canvas">
          <ProcessScene3D operations={operations} mode="factory"
            selectedOperationId={selectedOperation?.id||""}
            onSelectOperation={setSelectedOperationId}
            autoRotate={factoryAutoRotate}
            motionEnabled={factoryAutoRotate&&!prefersReducedMotion}/>
          <div className="axdash-factory-caption"><span>3D WORKCELL SCHEMATIC</span>
            <span>{operations.length} saved operation records · drag to rotate · select a workcell to focus its route row</span></div>
        </div>}
        <div className="axdash-factory-data-note"><ShieldCheck size={13}/><span>Not an as-built factory floor plan. Machine locations are not inferred; workcells are arranged schematically from saved operation data. No live machine telemetry is simulated.</span></div>
      </section>
      <MachineFleetPanel machines={machines} factories={factories} onSelectModule={onSelectModule}/>
      <div className="axdash-metric-grid axdash-production-metrics">
        <MetricTile label="Open work" value={openOperations.length} detail="All not-complete operations" icon={ClipboardList} />
        <MetricTile label="Running" value={runningOperations.length} detail="Marked as running" icon={Activity} tone="green" onClick={() => setFilter("running")} />
        <MetricTile label="Completed" value={completedOperations.length} detail="Marked complete" icon={CheckCircle2} tone="green" onClick={() => setFilter("complete")} />
        <MetricTile label="Holds / overdue" value={exceptions.length} detail="Recorded attention items" icon={CircleAlert} tone={exceptions.length ? "red" : "default"} onClick={() => setFilter("exceptions")} />
      </div>
      <section className="axdash-panel axdash-execution-layer-toggle">
        <div><span className="axdash-kicker">ADVANCED EXECUTION VISUALIZATION</span>
          <strong>Shop-floor signal layer</strong>
          <small>Quantity progress, operation states, process mix and recorded machine assignments</small></div>
        <button type="button" className="axdash-text-action" aria-expanded={executionLayerOpen}
          onClick={()=>setExecutionLayerOpen(value=>!value)}>{executionLayerOpen?"Hide execution layer":"Explore execution layer"} <ArrowUpRight size={14}/></button>
      </section>
      {executionLayerOpen && <DashboardCommandLayer operations={ops} completedQuantity={completion}
        plannedQuantity={planned} completionPercent={completionPercent} exceptionCount={exceptions.length}
        inProduction={runningOperations.length} openOperations={openOps.length}
        completedOperations={completeOps.length} qualityHolds={holds.length} overdue={overdue.length}
        activeTransport={activeLegs.length} onSelectModule={onSelectModule}/>}
      {showRoute && renderRoute()}
      <section className="axdash-panel axdash-full-worklist">
        <div className="axdash-panel-heading"><div><span className="axdash-kicker">ALL OPERATION RECORDS</span><h2>Production worklist</h2>
          <p>{operations.length} saved operations · select a row, then open its record.</p></div></div>
        <label className="axdash-search"><Search size={16} /><input type="search" aria-label="Search operations" placeholder="Find operation, PO, part, vendor or machine…" value={search} onChange={event => setSearch(event.target.value)} />
          {search && <button type="button" aria-label="Clear operation search" onClick={() => setSearch("")}>×</button>}</label>
        <div className="axdash-filterbar" role="group" aria-label="Filter operations">
          {filterOptions.map(option => <button type="button" key={option.id} className={filter === option.id ? "is-active" : ""}
            aria-pressed={filter === option.id} onClick={() => setFilter(option.id)}>{option.label}<b>{option.count}</b></button>)}
        </div>
        {renderOperationRows()}
      </section>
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
        <div className="axdash-network-grid axdash-network-grid-short">{QUICK_MODULES.slice(0,6).map(item => {
          const Icon = item.icon;
          return <button type="button" key={item.id} onClick={() => onSelectModule(item.id)}>
            <span className="axdash-network-icon"><Icon size={19} /></span><span><strong>{item.label}</strong><small>{item.detail}</small></span><ArrowUpRight size={14} />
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
