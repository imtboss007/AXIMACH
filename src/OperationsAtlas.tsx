import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, Boxes, CalendarDays, Factory, Gauge, GitBranch, Link2, Package, ShieldCheck, Truck, Wrench, type LucideIcon } from "lucide-react";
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

const operationIcon = (operation: OperationRecord): LucideIcon => {
  const label = [operation.name, operation.category, operation.subcategory].filter(Boolean).join(" ").toLowerCase();
  if (/quality|inspection|metrology|test|acceptance/.test(label)) return ShieldCheck;
  if (/assembly|installation|fit-up|subassembly/.test(label)) return Boxes;
  if (/weld|fabricat|laser|cutting|forming|coating/.test(label)) return Factory;
  if (/cnc|machin|turning|milling|drilling|grinding|edm|boring/.test(label)) return Gauge;
  return Wrench;
};

export default function OperationsAtlas({
  operations, relationships, transportLegs, machines, vendors, jobLabel,
  selectedOperationId, onSelectOperation, onOpenOperation
}: Props) {
  const [lens, setLens] = useState<Lens>("flow");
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

  const lineTransport = useMemo(() => selected
    ? transportLegs.filter(leg => leg.poLineId === selected.poLineId).slice().sort((a, b) => a.sequence - b.sequence)
    : [], [transportLegs, selected?.poLineId]);

  const branchNames = useMemo(() => {
    const names = [...new Set(lineOperations.map(operation => operation.branch?.trim() || "Main route"))];
    return names.sort((a, b) => a === "Main route" ? -1 : b === "Main route" ? 1 : a.localeCompare(b));
  }, [lineOperations]);

  const [activeBranch, setActiveBranch] = useState("");
  const reducedMotion = useReducedMotion();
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

  const focusMachine = selected?.machineId ? machines.find(machine => machine.id === selected.machineId) : undefined;
  const focusVendor = selected?.vendorId ? vendors.find(vendor => vendor.id === selected.vendorId) : undefined;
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
                if (firstStage) onSelectOperation(firstStage.id);
              }}>
                {branchNames.map(branch => {
                  const count = lineOperations.filter(operation => (operation.branch?.trim() || "Main route") === branch).length;
                  return <option key={branch} value={branch}>{branch} · {count} {count === 1 ? "stage" : "stages"}</option>;
                })}
              </select>
            </label>
            <div className="oa-route-readout" aria-live="polite" aria-atomic="true">
              <span><b>{activeBranchOperations.length}</b> stages in view</span>
              <span><b>{lineRelationships.length}</b> saved links on this line</span>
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
                return <div className="oa-route-stop" key={operation.id}>
                  {index > 0 && <span className="oa-route-connector" aria-hidden="true"><i/><ArrowRight size={14}/></span>}
                  <motion.button type="button" className={"oa-stage" + (isSelected ? " is-selected" : "")}
                    data-testid="operations-atlas-node" aria-pressed={isSelected}
                    aria-label={"Stage " + operation.sequence + ": " + operation.name + ", " + operation.status + ", " + percentComplete(operation) + " percent complete"}
                    layout="position"
                    initial={reducedMotion ? false : { opacity: 0, y: 9 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileTap={reducedMotion ? undefined : { scale: .975 }}
                    transition={reducedMotion ? { duration: 0 } : { duration: .2, delay: Math.min(index * .035, .175) }}
                    onClick={() => onSelectOperation(operation.id)}>
                    <span className="oa-stage-top"><small>STAGE {String(operation.sequence).padStart(2, "0")}</small>
                      <span className="oa-stage-icon" aria-hidden="true"><StageIcon size={15} strokeWidth={1.8}/></span>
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
          <p className="oa-route-note">Stages are ordered by their saved sequence within this branch. The sequence rail does not invent dependencies; only saved route relationships are counted and shown in the selected-stage inspector.</p>

          <div className="oa-link-logic">
            <div><span className="oa-view-kicker">SAVED RELATIONSHIP REGISTER</span><strong>{lineRelationships.length} explicit links</strong></div>
            <p>Only recorded dependencies are treated as links. Select a route stage to inspect its own connected operations.</p>
          </div>
        </div>}

        {lens === "schedule" && <div className="oa-schedule-view" data-testid="operations-atlas-schedule">
          <div className="oa-view-caption"><span>RECORDED EXECUTION WINDOWS</span><small>Planned bars and actual bars are shown separately; missing dates remain missing</small></div>
          <div className="oa-time-axis"><span>STAGE / OPERATION</span><span>PLANNED WINDOW · ACTUAL WINDOW</span></div>
          <div className="oa-time-scale"><span></span><div>{scheduleAxis.map((label, index) => <small key={index}>{label}</small>)}</div><span></span></div>
          {lineOperations.map(operation => {
            const start = dateNumber(operation.plannedStart);
            const end = dateNumber(operation.plannedEnd);
            const actualStart = dateNumber(operation.actualStart);
            const actualEnd = dateNumber(operation.actualEnd);
            const left = start === null ? 0 : Math.max(0, Math.min(100, (start - scheduleMin) / scheduleSpan * 100));
            const width = start === null || end === null ? 0 : Math.max(1.8, Math.min(100 - left, (end - start) / scheduleSpan * 100));
            const actualLeft = actualStart === null ? 0 : Math.max(0, Math.min(100, (actualStart - scheduleMin) / scheduleSpan * 100));
            const actualWidth = actualStart === null || actualEnd === null ? 0 : Math.max(1.8, Math.min(100 - actualLeft, (actualEnd - actualStart) / scheduleSpan * 100));
            return <div className={"oa-time-row" + (selected.id === operation.id ? " is-selected" : "")} key={operation.id}>
              <button type="button" className="oa-time-name" onClick={() => onSelectOperation(operation.id)}>
                <strong>{operation.name}</strong><small>#{operation.sequence} · {operation.status}</small></button>
              <div className="oa-time-track">
                {start !== null && end !== null
                  ? <span className="oa-time-bar oa-time-planned" style={{ left: left + "%", width: width + "%" }} title={"Planned: " + dateLabel(operation.plannedStart) + " to " + dateLabel(operation.plannedEnd)} />
                  : <span className="oa-time-missing">No planned window recorded</span>}
                {actualStart !== null && actualEnd !== null && <span className="oa-time-bar oa-time-actual" style={{ left: actualLeft + "%", width: actualWidth + "%" }} title={"Actual: " + dateLabel(operation.actualStart) + " to " + dateLabel(operation.actualEnd)} />}
              </div>
              <div className="oa-time-dates"><small>{dateLabel(operation.plannedStart)}</small><small>{dateLabel(operation.plannedEnd)}</small></div>
            </div>;
          })}
          <div className="oa-time-legend"><span><i className="is-planned" /> Planned window</span><span><i className="is-actual" /> Actual window</span></div>
        </div>}

        {lens === "resources" && <div className="oa-resource-view" data-testid="operations-atlas-resources">
          <div className="oa-view-caption"><span>ASSIGNMENT & HANDOFF MAP</span><small>Only saved assignments and transport legs are included</small></div>
          <div className="oa-resource-rows">
            {lineOperations.map(operation => {
              const machine = operation.machineId ? machines.find(item => item.id === operation.machineId) : undefined;
              const vendor = operation.vendorId ? vendors.find(item => item.id === operation.vendorId) : undefined;
              const isSelected = selected.id === operation.id;
              return <button type="button" key={operation.id} className={"oa-resource-row" + (isSelected ? " is-selected" : "")}
                onClick={() => onSelectOperation(operation.id)}>
                <span className="oa-resource-stage"><small>STAGE {String(operation.sequence).padStart(2, "0")}</small><strong>{operation.name}</strong><em>{operation.status}</em></span>
                <span className="oa-resource-cell"><Wrench size={14} /><span><small>MACHINE</small><strong>{machine?.name || operation.machine || "Not assigned"}</strong><em>{machine ? [machine.manufacturer, machine.model].filter(Boolean).join(" · ") : "Asset record not linked"}</em></span></span>
                <span className="oa-resource-cell"><Package size={14} /><span><small>VENDOR</small><strong>{vendor?.company || "Vendor not assigned"}</strong><em>{vendor?.role || operation.executionType || "No role recorded"}</em></span></span>
              </button>;
            })}
          </div>
          <div className="oa-transport-strip">
            <div><span className="oa-view-kicker"><Truck size={13} /> TRANSPORT HANDOFFS</span><strong>{lineTransport.length} saved legs</strong></div>
            {lineTransport.length ? lineTransport.map(leg => <button type="button" key={leg.id}
              onClick={() => onSelectOperation(leg.anchorOperationId || leg.targetOperationId || selected.id)}>
              <span><b>{leg.fromLocation || "Origin not recorded"}</b><ArrowRight size={13} /><b>{leg.toLocation || "Destination not recorded"}</b></span>
              <small>{leg.vehicleType || "Vehicle not recorded"} · {leg.status || "Status not recorded"}</small>
            </button>) : <p>No transport leg is recorded for this job line.</p>}
          </div>
        </div>}
      </div>

      <aside className="oa-focus" aria-label="Selected operation focus">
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
            return <button type="button" key={relationship.id} onClick={() => onSelectOperation(target)}>
              <small>{relationship.relationshipType}</small><b>{sourceName(target)}</b><ArrowUpRight size={12} />
            </button>;
          }) : <p>No explicit dependency link is saved for this stage.</p>}
        </div>
        <div className="oa-provenance"><CalendarDays size={13} /><span>Values are read from saved AXIMACH records. Missing dates, assignments and telemetry are not inferred.</span></div>
      </aside>
    </div>
  </section>;
}
