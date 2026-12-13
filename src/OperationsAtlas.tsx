import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, Boxes, CalendarDays, ChevronDown, Drill, Factory, Flame, Gauge, GitBranch, Layers3, Link2, Network, Package, Paintbrush, ScanLine, Truck, Wrench, type LucideIcon } from "lucide-react";
import type {
  ComponentTransportLegRecord, MachineRecord, OperationRecord,
  RouteRelationshipRecord, VendorRecord
} from "./manufacturingData";
import "./operations-atlas.css";

type Lens = "flow" | "schedule" | "resources";
type Props = {
  operations: OperationRecord[];
  relationships: RouteRelationshipRecord[];
  transportLegs: ComponentTransportLegRecord[];
  machines: MachineRecord[];
  vendors: VendorRecord[];
  jobLabel: string;
  selectedOperationId: string;
  onSelectOperation: (id: string) => void;
  onOpenOperation: (operation: OperationRecord) => void;
  onOpenRouteFlow: (operation: OperationRecord) => void;
};

const percentComplete = (operation: OperationRecord) => operation.quantity > 0
  ? Math.round(Math.max(0, Math.min(operation.quantity, operation.completed)) / operation.quantity * 100)
  : 0;

const dateNumber = (value?: string) => {
  if (!value) return null;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const dateLabel = (value?: string) => value ? value.slice(0, 10) : "Not recorded";
const statusClass = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const isAttention = (value: string) => /hold|delay|fail|blocked|overdue/i.test(value);

const operationFamily = (operation: OperationRecord): string => {
  const label = [operation.name, operation.category, operation.subcategory].filter(Boolean).join(" ").toLowerCase();
  if (/quality|inspection|metrology|test|acceptance|measurement|calibration/.test(label)) return "inspection";
  if (/transport|dispatch|delivery|logistics|loading|unloading/.test(label)) return "transport";
  if (/anodis|electroplat|plating|coating|paint|surface finish|corrosion|polish|buff/.test(label)) return "finishing";
  if (/heat treat|heat treatment|tempering|hardening|anneal|furnace/.test(label)) return "thermal";
  if (/weld|fabricat|laser|cutting|forming|bending|press/.test(label)) return "fabrication";
  if (/assembly|installation|fit-up|subassembly|fasten|packing/.test(label)) return "assembly";
  if (/cnc|machin|turning|milling|drilling|grinding|edm|boring|tapping/.test(label)) return "machining";
  if (/material|raw stock|receipt|inventory|store/.test(label)) return "material";
  return "general";
};

const operationIcon = (operation: OperationRecord): LucideIcon => {
  switch (operationFamily(operation)) {
    case "inspection": return ScanLine;
    case "transport": return Truck;
    case "finishing": return Paintbrush;
    case "thermal": return Flame;
    case "fabrication": return Factory;
    case "assembly": return Boxes;
    case "machining": return Drill;
    case "material": return Layers3;
    default: return Wrench;
  }
};

export default function OperationsAtlas({
  operations, relationships, transportLegs, machines, vendors, jobLabel,
  selectedOperationId, onSelectOperation, onOpenOperation, onOpenRouteFlow
}: Props) {
  const [lens, setLens] = useState<Lens>("flow");
  const [focusExpanded, setFocusExpanded] = useState(false);
  const selected = operations.find(operation => operation.id === selectedOperationId) || operations[0];


  const lineOperations = useMemo(() => selected
    ? operations.filter(operation => operation.poLineId === selected.poLineId)
      .slice().sort((a, b) => a.sequence - b.sequence)
    : [], [operations, selected?.poLineId]);

  const lineIds = useMemo(() => new Set(lineOperations.map(operation => operation.id)), [lineOperations]);
  const lineRelationships = useMemo(() => selected
    ? relationships.filter(relationship =>
      relationship.poLineId === selected.poLineId &&
      relationship.status !== "Disabled" &&
      lineIds.has(relationship.fromOperationId) &&
      lineIds.has(relationship.toOperationId))
    : [], [relationships, selected?.poLineId, lineIds]);

  const relationshipTypeCounts = useMemo(() => {
    const counts = new Map<string, number>();
    lineRelationships.forEach(relationship => {
      counts.set(relationship.relationshipType, (counts.get(relationship.relationshipType) || 0) + 1);
    });
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [lineRelationships]);

  const lineTransport = useMemo(() => selected
    ? transportLegs.filter(leg => leg.poLineId === selected.poLineId).slice().sort((a, b) => a.sequence - b.sequence)
    : [], [transportLegs, selected?.poLineId]);

  const branchNames = useMemo(() => {
    const names = [...new Set(lineOperations.map(operation => operation.branch?.trim() || "Main route"))];
    return names.sort((a, b) => a === "Main route" ? -1 : b === "Main route" ? 1 : a.localeCompare(b));
  }, [lineOperations]);

  const [activeBranch, setActiveBranch] = useState("");
  const reducedMotion = useReducedMotion();
  const selectStage = (id: string) => { onSelectOperation(id); setFocusExpanded(true); };
  const selectedBranchName = selected?.branch?.trim() || "Main route";
  const activeBranchName = branchNames.includes(activeBranch)
    ? activeBranch
    : branchNames.includes(selectedBranchName) ? selectedBranchName : branchNames[0] || "Main route";
  const activeBranchOperations = useMemo(() => lineOperations.filter(operation =>
    (operation.branch?.trim() || "Main route") === activeBranchName
  ), [lineOperations, activeBranchName]);

  useEffect(() => {
    if (selected) setActiveBranch(selectedBranchName);
  }, [selected?.id, selectedBranchName]);

  const related = selected ? lineRelationships.filter(relationship =>
    relationship.fromOperationId === selected.id || relationship.toOperationId === selected.id) : [];

  const scheduleEvents = lineOperations.flatMap(operation => [
    dateNumber(operation.plannedStart), dateNumber(operation.plannedEnd),
    dateNumber(operation.actualStart), dateNumber(operation.actualEnd)
  ]).filter((value): value is number => value !== null);
  const scheduleMin = scheduleEvents.length ? Math.min(...scheduleEvents) : 0;
  const scheduleMax = scheduleEvents.length ? Math.max(...scheduleEvents) : scheduleMin + 86400000;
  const scheduleSpan = Math.max(86400000, scheduleMax - scheduleMin);
  const scheduleAxis = scheduleEvents.length
    ? [scheduleMin, scheduleMin + scheduleSpan / 2, scheduleMax].map(value => new Date(value).toISOString().slice(0, 10))
    : ["No dates recorded", "No dates recorded", "No dates recorded"];
  const schedulePosition = (value: number) =>
    Math.max(0, Math.min(100, (value - scheduleMin) / scheduleSpan * 100));
  const scheduleWindow = (start?: string, end?: string) => {
    const startValue = dateNumber(start);
    const endValue = dateNumber(end);
    if (startValue === null && endValue === null) {
      return { state: "missing" as const, left: 0, width: 0, label: "No dates recorded" };
    }
    if (startValue !== null && endValue !== null && endValue < startValue) {
      return { state: "invalid" as const, left: 0, width: 0, label: "Date order needs review" };
    }
    const first = startValue ?? endValue!;
    const last = endValue ?? startValue!;
    const left = schedulePosition(first);
    const width = startValue !== null && endValue !== null
      ? Math.max(1.2, schedulePosition(last) - left)
      : 2.4;
    const label = startValue !== null && endValue !== null
      ? dateLabel(start) + " → " + dateLabel(end)
      : dateLabel(start || end);
    return { state: startValue !== null && endValue !== null ? "range" as const : "point" as const, left: startValue === null ? Math.max(0, left - 1.2) : left, width, label };
  };

  const focusMachine = selected?.machineId ? machines.find(machine => machine.id === selected.machineId) : undefined;
  const focusVendor = selected?.vendorId ? vendors.find(vendor => vendor.id === selected.vendorId) : undefined;
  const machineStageAssignments = focusMachine
    ? lineOperations.filter(operation => operation.machineId === focusMachine.id).length
    : 0;
  const vendorStageAssignments = selected?.vendorId
    ? lineOperations.filter(operation => operation.vendorId === selected.vendorId).length
    : 0;
  const machineTechnicalSummary = focusMachine ? [
    focusMachine.axisCount ? focusMachine.axisCount + "-axis" : "",
    focusMachine.workEnvelopeXmm && focusMachine.workEnvelopeYmm && focusMachine.workEnvelopeZmm
      ? focusMachine.workEnvelopeXmm + " × " + focusMachine.workEnvelopeYmm + " × " + focusMachine.workEnvelopeZmm + " mm"
      : "",
    focusMachine.spindleMaxRpm ? focusMachine.spindleMaxRpm.toLocaleString("en-IN") + " rpm" : ""
  ].filter(Boolean).join(" · ") : "";
  const poLineLabel = selected ? selected.poLineId : "No purchase-order line selected";
  const lensOptions: Array<{ id: Lens; label: string; detail: string }> = [
    { id: "flow", label: "Route logic", detail: "Branches, stages and saved dependencies" },
    { id: "schedule", label: "Schedule", detail: "Planned and actual recorded windows" },
    { id: "resources", label: "Resources", detail: "Assigned machines, vendors and transport" }
  ];

  if (!selected) {
    return <section className="oa-atlas" data-testid="operations-atlas" data-testid-empty="true">
      <div className="oa-empty"><GitBranch size={22} /><strong>Operations Atlas is ready</strong>
        <span>Save a purchase order and its process route to explore connected production records here.</span></div>
    </section>;
  }

  const sourceName = (id: string) => lineOperations.find(operation => operation.id === id)?.name || "Operation not found";
  const relationTarget = (relationship: RouteRelationshipRecord) =>
    relationship.fromOperationId === selected.id ? relationship.toOperationId : relationship.fromOperationId;

  const renderFocus = (surface: "desktop" | "mobile") => {
    const detailsId = "operations-live-focus-details-" + surface;
    return <aside className={"oa-focus oa-focus-" + surface}
      aria-label={surface === "mobile" ? "Selected operation details" : "Selected operation focus"}
      data-testid={"operations-live-focus-" + surface}
      data-expanded={focusExpanded}>
      <button type="button" className="oa-focus-toggle" aria-expanded={focusExpanded}
        aria-controls={detailsId}
        onClick={() => setFocusExpanded(value => !value)}>
        <span><small>LIVE FOCUS / SAVED RECORD</small><strong>#{selected.sequence} · {selected.name}</strong></span>
        <b>{focusExpanded ? "Hide details" : "Inspect stage"} <ArrowUpRight size={13}/></b>
      </button>
      <div id={detailsId} className={"oa-focus-details" + (focusExpanded ? " is-expanded" : "")}>
        <div className="oa-focus-head"><span>LIVE FOCUS / SAVED RECORD</span><small>#{selected.sequence}</small></div>
        <h3>{selected.name}</h3>
        <p>{selected.category || "Process"}{selected.subcategory ? " · " + selected.subcategory : ""}</p>
        <div className="oa-focus-status"><i className={"oa-status-dot" + (isAttention(selected.status) ? " is-alert" : "")} /><strong>{selected.status}</strong><b>{percentComplete(selected)}%</b></div>
        <div className="oa-focus-progress"><i style={{ width: percentComplete(selected) + "%" }} /></div>
        <div className="oa-focus-quantities"><div><small>COMPLETED</small><strong>{selected.completed.toLocaleString("en-IN")}</strong></div><div><small>PLANNED</small><strong>{selected.quantity.toLocaleString("en-IN")}</strong></div></div>
        <div className="oa-focus-fields">
          <div><small>PURCHASE ORDER LINE</small><strong title={selected.poLineId}>{selected.poLineId}</strong></div>
          <div><small>MACHINE</small><strong>{focusMachine?.name || selected.machine || "Not assigned"}</strong></div>
          <div><small>VENDOR</small><strong>{focusVendor?.company || "Not assigned"}</strong></div>
          <div><small>PLANNED END</small><strong>{dateLabel(selected.plannedEnd)}</strong></div>
        </div>
        <button type="button" className="oa-open-record" onClick={() => onOpenOperation(selected)}>Open operation record <ArrowUpRight size={14} /></button>
        <div className="oa-related">
          <span className="oa-view-kicker"><Link2 size={12} /> CONNECTED LOGIC</span>
          {related.length ? related.map(relationship => {
            const target = relationTarget(relationship);
            return <button type="button" key={relationship.id} onClick={() => selectStage(target)}>
              <small>{relationship.relationshipType}</small><b>{sourceName(target)}</b><ArrowUpRight size={12} />
            </button>;
          }) : <p>No explicit dependency link is saved for this stage.</p>}
        </div>
        <div className="oa-provenance"><CalendarDays size={13} /><span>Values are read from saved AXIMACH records. Missing dates, assignments and telemetry are not inferred.</span></div>
      </div>
    </aside>;
  };

  return <section className="oa-atlas" data-testid="operations-atlas" data-lens={lens}>
    <header className="oa-header">
      <div className="oa-heading-copy">
        <span className="oa-eyebrow"><GitBranch size={13} /> ORDER ROUTE / SELECTED LINE</span>
        <h2 data-testid="operations-atlas-job-label" title={jobLabel || poLineLabel}>{jobLabel || poLineLabel}</h2>
        <p>{lineOperations.length} saved operations · {branchNames.length} route branches · {lineRelationships.length} explicit links</p>
      </div>
      <div className="oa-route-stamp" aria-label="Current route selection">
        <span>SELECTED STAGE</span>
        <strong>{String(selected.sequence).padStart(2,"0")}</strong>
        <small>{selected.status}</small>
      </div>
    </header>

    <div className="oa-lens-bar" role="group" aria-label="Operations Atlas views">
      {lensOptions.map(option => <button key={option.id} type="button"
        className={"oa-lens-button" + (lens === option.id ? " is-active" : "")}
        aria-pressed={lens === option.id} onClick={() => setLens(option.id)}>
        <strong>{option.label}</strong><small>{option.detail}</small>
      </button>)}
    </div>

    <div className="oa-workspace">
      <div className="oa-main">
        {lens === "flow" && <div className="oa-flow-view" data-testid="operations-atlas-flow">
          <div className="oa-route-toolbar">
            <label className="oa-branch-field">
              <span>ROUTE BRANCH</span>
              <select aria-label="Route branch" value={activeBranchName} onChange={event => {
                const nextBranch = event.target.value;
                setActiveBranch(nextBranch);
                const firstStage = lineOperations.find(operation => (operation.branch?.trim() || "Main route") === nextBranch);
                if (firstStage) selectStage(firstStage.id);
              }}>
                {branchNames.map(branch => {
                  const count = lineOperations.filter(operation => (operation.branch?.trim() || "Main route") === branch).length;
                  return <option key={branch} value={branch}>{branch} · {count} {count === 1 ? "stage" : "stages"}</option>;
                })}
              </select>
            </label>
            <div className="oa-route-actions">
              <div className="oa-route-readout" aria-live="polite" aria-atomic="true">
                <span><b>{activeBranchOperations.length}</b> stages in view</span>
                <span><b>{lineRelationships.length}</b> saved links on this line</span>
              </div>
              <button type="button" className="oa-full-route-link" data-testid="operations-atlas-open-full-route"
                onClick={() => onOpenRouteFlow(selected)}>
                <Network size={14} aria-hidden="true"/> Open full route map <ArrowUpRight size={13} aria-hidden="true"/>
              </button>
            </div>
          </div>
          {activeBranchOperations.length ? <div className="oa-route-scroll" role="region" aria-label={activeBranchName + " route stages"} tabIndex={0}>
            <motion.div key={activeBranchName} className="oa-route-track"
              initial={reducedMotion ? false : { opacity: 0, y: 7 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reducedMotion ? { duration: 0 } : { duration: .22 }}>
              {activeBranchOperations.map((operation, index) => {
                const isSelected = selected.id === operation.id;
                const StageIcon = operationIcon(operation);
                const previousOperation = index > 0 ? activeBranchOperations[index - 1] : undefined;
                const adjacentRelationships = previousOperation ? lineRelationships.filter(relationship =>
                  (relationship.fromOperationId === previousOperation.id && relationship.toOperationId === operation.id) ||
                  (relationship.fromOperationId === operation.id && relationship.toOperationId === previousOperation.id)
                ) : [];
                const savedRelationship = adjacentRelationships[0];
                const isReverseRelationship = Boolean(savedRelationship && savedRelationship.fromOperationId === operation.id);
                const relationshipLabel = adjacentRelationships.map(relationship => relationship.relationshipType).join(", ");
                return <div className="oa-route-stop" key={operation.id}>
                  {previousOperation && <motion.span
                    className={"oa-route-connector" + (savedRelationship ? " is-linked" : " is-sequence-only")}
                    data-testid="operations-atlas-link"
                    data-link-state={savedRelationship ? "saved-relationship" : "sequence-only"}
                    data-link-type={relationshipLabel}
                    title={savedRelationship
                      ? "Saved relationship: " + relationshipLabel
                      : "Saved sequence only; no direct relationship is recorded"}
                    aria-label={savedRelationship
                      ? "Saved relationship: " + relationshipLabel
                      : "Sequence order only; no direct relationship recorded"}
                    role="img"
                    initial={reducedMotion ? false : {opacity:0,scaleX:.35}}
                    animate={{opacity:1,scaleX:1}}
                    transition={reducedMotion ? {duration:0} : {duration:.32,delay:Math.min(index*.04,.2)}}>
                    {savedRelationship
                      ? <><i/><ArrowRight className={isReverseRelationship ? "is-reverse" : ""} size={14}/>{adjacentRelationships.length > 1 && <small>{adjacentRelationships.length}</small>}</>
                      : <span className="oa-route-sequence-mark" aria-hidden="true"/>}
                  </motion.span>}
                  <motion.button type="button" className={"oa-stage" + (isSelected ? " is-selected" : "")}
                    data-process-family={operationFamily(operation)}
                    data-testid="operations-atlas-node" aria-pressed={isSelected}
                    aria-label={"Stage " + operation.sequence + ": " + operation.name + ", " + operation.status + ", " + percentComplete(operation) + " percent complete"}
                    layout="position"
                    initial={reducedMotion ? false : { opacity: 0, y: 9 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={reducedMotion ? undefined : { y:-5, scale:1.018, rotateX:-1.2 }}
                    whileTap={reducedMotion ? undefined : { scale: .975 }}
                    transition={reducedMotion ? { duration: 0 } : { duration: .2, delay: Math.min(index * .035, .175) }}
                    onClick={() => selectStage(operation.id)}>
                    <span className="oa-stage-top"><small>STAGE {String(operation.sequence).padStart(2, "0")}</small>
                      <span className="oa-stage-icon" aria-hidden="true"><StageIcon size={18} strokeWidth={1.85}/></span>
                      <i className={"oa-status-dot" + (isAttention(operation.status) ? " is-alert" : "")} /></span>
                    <strong>{operation.name}</strong>
                    <span className="oa-stage-resource">{operation.machine || operation.category || "Process not recorded"}</span>
                    <span className="oa-stage-bottom"><em className={"oa-status oa-status-" + statusClass(operation.status)}>{operation.status}</em><b>{percentComplete(operation)}%</b></span>
                    <i className="oa-progress"><b style={{ width: percentComplete(operation) + "%" }} /></i>
                    {isSelected && <motion.span className="oa-stage-current" layoutId="oa-stage-current"
                      transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 38 }}/>}
                  </motion.button>
                </div>;
              })}
            </motion.div>
          </div> : <div className="oa-empty"><Package size={20} /><strong>No route stages saved</strong><span>This branch has no operation records for the selected purchase-order line.</span></div>}
          <p className="oa-route-note">Stages retain their saved sequence. Directional arrows appear only where an explicit saved relationship connects adjacent stages; sequence alone is not a dependency.</p>

          <details className="oa-link-logic" data-testid="saved-relationship-register">
            <summary>
              <span className="oa-link-summary-title">
                <span className="oa-view-kicker">SAVED RELATIONSHIP REGISTER</span>
                <strong>{lineRelationships.length} explicit links</strong>
              </span>
              <ChevronDown size={15} aria-hidden="true"/>
            </summary>
            <div className="oa-link-summary-content">
              {relationshipTypeCounts.length > 0 && <div className="oa-relationship-types" aria-label="Saved relationship types">
                {relationshipTypeCounts.map(([type, count]) => <span key={type}><b>{count}</b>{type}</span>)}
              </div>}
              <p>Only saved relationship records are treated as dependencies. Select a stage to inspect its connected operations. Non-adjacent, parallel and alternate links remain in this register; the stage rail itself preserves saved sequence.</p>
            </div>
          </details>
        </div>}

        {lens === "schedule" && <div className="oa-schedule-view" data-testid="operations-atlas-schedule">
          <div className="oa-view-caption"><span>PLANNED / ACTUAL TIMELINE</span><small>Select a stage; bars use recorded dates only</small></div>
          <div className="oa-schedule-timeline" data-testid="schedule-timeline">
            <div className="oa-schedule-axis">
              <span>STAGE / OPERATION</span>
              <div>{scheduleAxis.map((date,index) => <small key={index}>{date}</small>)}</div>
            </div>
            <div className="oa-stage-rail oa-schedule-stage-rail" role="group" aria-label="Schedule stage timeline" data-testid="schedule-stage-rail">
              {lineOperations.map((operation,index) => {
                const plannedWindow = scheduleWindow(operation.plannedStart,operation.plannedEnd);
                const actualWindow = scheduleWindow(operation.actualStart,operation.actualEnd);
                return <motion.button key={operation.id} type="button"
                  className={"oa-stage-chip oa-schedule-chip" + (selected.id===operation.id ? " is-active" : "")}
                  aria-pressed={selected.id===operation.id}
                  aria-label={"Stage "+operation.sequence+": "+operation.name+", planned "+plannedWindow.label+", actual "+actualWindow.label+", "+percentComplete(operation)+" percent complete"}
                  onClick={() => selectStage(operation.id)}
                  whileHover={reducedMotion ? undefined : {y:-3,scale:1.012}}
                  whileTap={reducedMotion ? undefined : {scale:.985}} layout="position">
                  <small>{String(index+1).padStart(2,"0")}</small>
                  <span className="oa-schedule-chip-name">{operation.name}</span>
                  <i className={isAttention(operation.status) ? "is-alert" : ""}/>
                  <span className="oa-schedule-windows">
                    <span className={"oa-schedule-window oa-window-planned is-"+plannedWindow.state} title={"Planned: "+plannedWindow.label}>
                      <b>P</b><span className="oa-schedule-window-track">{(plannedWindow.state==="range"||plannedWindow.state==="point")&&<i style={{left:plannedWindow.left+"%",width:plannedWindow.width+"%"}}/>}</span><em>{plannedWindow.label}</em>
                    </span>
                    <span className={"oa-schedule-window oa-window-actual is-"+actualWindow.state} title={"Actual: "+actualWindow.label}>
                      <b>A</b><span className="oa-schedule-window-track">{(actualWindow.state==="range"||actualWindow.state==="point")&&<i style={{left:actualWindow.left+"%",width:actualWindow.width+"%"}}/>}</span><em>{actualWindow.label}</em>
                    </span>
                  </span>
                  <span className="oa-schedule-chip-progress">{percentComplete(operation)}%</span>
                </motion.button>;
              })}
            </div>
          </div>
          <motion.article key={selected.id} className="oa-selected-window"
            initial={reducedMotion ? false : {opacity:0,y:10}} animate={{opacity:1,y:0}}
            transition={reducedMotion ? {duration:0} : {type:"spring",stiffness:360,damping:30}}>
            <div className="oa-selected-window-head">
              <div><span>STAGE {String(selected.sequence).padStart(2,"0")}</span><h3>{selected.name}</h3></div><b>{selected.status}</b>
            </div>
            <div className="oa-window-pair">
              <div className="oa-window-card"><span>PLANNED WINDOW</span>
                <strong>{selected.plannedStart || selected.plannedEnd ? dateLabel(selected.plannedStart) + " — " + dateLabel(selected.plannedEnd) : "No planned window recorded"}</strong>
                <small>{selected.plannedStart || "Start not recorded"}{selected.plannedEnd ? " → " + selected.plannedEnd : ""}</small>
              </div>
              <div className="oa-window-card is-actual"><span>ACTUAL WINDOW</span>
                <strong>{selected.actualStart || selected.actualEnd ? dateLabel(selected.actualStart) + " — " + dateLabel(selected.actualEnd) : "No actual window recorded"}</strong>
                <small>{selected.actualStart || "Start not recorded"}{selected.actualEnd ? " → " + selected.actualEnd : ""}</small>
              </div>
            </div>
            <div className="oa-window-progress"><span>QUANTITY COMPLETION</span><strong>{percentComplete(selected)}%</strong>
              <i><b style={{width:percentComplete(selected)+"%"}}/></i>
            </div>
            <p className="oa-window-note">Dates are displayed only when recorded in this operation. No missing schedule values are estimated.</p>
          </motion.article>
        </div>}

        {lens === "resources" && <div className="oa-resource-view" data-testid="operations-atlas-resources">
          <div className="oa-view-caption"><span>RESOURCE EXPLORER / STAGE SELECTOR</span><small>Inspect the machine and vendor assigned to one stage</small></div>
          <div className="oa-stage-rail" role="group" aria-label="Resource stage selector" data-testid="resource-stage-rail">
            {lineOperations.map((operation,index) => <motion.button key={operation.id} type="button"
              className={"oa-stage-chip" + (selected.id===operation.id ? " is-active" : "")}
              aria-pressed={selected.id===operation.id} onClick={() => selectStage(operation.id)}
              whileHover={reducedMotion ? undefined : {y:-3,scale:1.015}}
              whileTap={reducedMotion ? undefined : {scale:.96}} layout="position">
              <small>{String(index+1).padStart(2,"0")}</small><span>{operation.name}</span>
              <i className={isAttention(operation.status) ? "is-alert" : ""}/>
            </motion.button>)}
          </div>
          <motion.div key={selected.id} className="oa-selected-resources"
            initial={reducedMotion ? false : {opacity:0,y:10}} animate={{opacity:1,y:0}}
            transition={reducedMotion ? {duration:0} : {type:"spring",stiffness:360,damping:30}}>
            <div className="oa-selected-window-head">
              <div><span>STAGE {String(selected.sequence).padStart(2,"0")}</span><h3>{selected.name}</h3></div><b>{selected.status}</b>
            </div>
            <div className="oa-resource-pair">
              <div className="oa-resource-card"><Gauge size={19}/><span>MACHINE / LINKED ASSET</span>
                <strong>{focusMachine?.name || selected.machine || "Not assigned"}</strong>
                <small>{focusMachine
                  ? [focusMachine.manufacturer,focusMachine.model].filter(Boolean).join(" · ") || focusMachine.machineType
                  : selected.machine ? "Machine name saved; no linked asset record" : "No machine assignment recorded"}</small>
                {machineTechnicalSummary && <small className="oa-resource-specs">{machineTechnicalSummary}</small>}
                <em className="oa-resource-state">{focusMachine?.status || (selected.machine ? "Asset status unavailable" : "Not assigned")}</em>
                {selected.machineId && <small className="oa-resource-assignments" data-testid="machine-allocation-count">
                  {machineStageAssignments} saved operation{machineStageAssignments===1?"":"s"} on this PO line reference this asset
                </small>}
              </div>
              <div className="oa-resource-card"><Package size={19}/><span>OPERATION VENDOR</span>
                <strong>{focusVendor?.company || "Not assigned"}</strong>
                <small>{focusVendor?.role || selected.executionType || "No vendor role recorded"}</small>
                <em className="oa-resource-state">{focusVendor
                  ? focusVendor.status || "Vendor status not recorded"
                  : selected.vendorId ? "Vendor record unavailable" : "No vendor assignment recorded"}</em>
                {selected.vendorId && <small className="oa-resource-assignments" data-testid="vendor-allocation-count">
                  {vendorStageAssignments} saved operation{vendorStageAssignments===1?"":"s"} on this PO line reference this vendor ID
                </small>}
              </div>
            </div>
            <div className="oa-resource-transport">
              <div><span className="oa-view-kicker"><Truck size={13}/> TRANSPORT HANDOFFS</span><strong>{lineTransport.length} saved legs</strong></div>
              <div className="oa-transport-rail">
                {lineTransport.length ? lineTransport.map(leg => <button type="button" key={leg.id}
                  onClick={() => selectStage(leg.anchorOperationId || leg.targetOperationId || selected.id)}>
                  <span>{leg.fromLocation || "Origin not recorded"} <ArrowRight size={12}/> {leg.toLocation || "Destination not recorded"}</span>
                  <small>{leg.vehicleType || "Vehicle not recorded"} · {leg.status || "Status not recorded"}</small>
                </button>) : <p>No transport handoff is recorded for this order line.</p>}
              </div>
            </div>
          </motion.div>
        </div>}
      </div>

      {renderFocus("desktop")}
      {renderFocus("mobile")}
    </div>
  </section>;
}
