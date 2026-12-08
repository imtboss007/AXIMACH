import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Factory, Search, ShieldCheck, Wrench } from "lucide-react";
import type { FactoryRecord, MachineRecord } from "./manufacturingData";

type MachineFilter = "all" | "running" | "available" | "maintenance" | "breakdown";
type FleetView = "spatial" | "register";
type Props = {
  machines: MachineRecord[];
  factories: FactoryRecord[];
  onSelectModule: (id: string, context?: { companyId?: string; subtab?: string }) => void;
};

const FILTERS: { id: MachineFilter; label: string; matches: (machine: MachineRecord) => boolean }[] = [
  { id: "all", label: "All assets", matches: () => true },
  { id: "running", label: "Running", matches: machine => machine.status === "Running" },
  { id: "available", label: "Available", matches: machine => machine.status === "Available" },
  { id: "maintenance", label: "Maintenance", matches: machine => machine.status === "Planned maintenance" || machine.status === "Under maintenance" },
  { id: "breakdown", label: "Breakdown", matches: machine => machine.status === "Breakdown" }
];

function statusClass(status: MachineRecord["status"]) {
  if (status === "Running") return "running";
  if (status === "Available") return "available";
  if (status === "Breakdown") return "breakdown";
  if (status === "Retired") return "retired";
  return "maintenance";
}

function Status({ status }: { status: MachineRecord["status"] }) {
  return <span className={"axdash-status axdash-machine-status-" + statusClass(status)}>{status}</span>;
}

export default function MachineFleetPanel({ machines, factories, onSelectModule }: Props) {
  const [filter, setFilter] = useState<MachineFilter>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [fleetView, setFleetView] = useState<FleetView>("spatial");
  const reducedMotion = useReducedMotion();

  const counts = useMemo(() => Object.fromEntries(FILTERS.map(item =>
    [item.id, machines.filter(item.matches).length])) as Record<MachineFilter, number>, [machines]);

  const filtered = useMemo(() => machines.filter(machine => {
    const matchesFilter = FILTERS.find(item => item.id === filter)?.matches(machine) ?? true;
    const needle = query.trim().toLowerCase();
    const matchesQuery = !needle || [
      machine.name, machine.assetCode, machine.machineType, machine.manufacturer, machine.model,
      machine.controller, machine.factoryId
    ].some(value => String(value || "").toLowerCase().includes(needle));
    return matchesFilter && matchesQuery;
  }), [machines, filter, query]);

  const selected = filtered.find(machine => machine.id === selectedId) || filtered[0];
  const factory = selected ? factories.find(item => item.id === selected.factoryId) : undefined;
  const visibleMachines = showAll ? filtered : filtered.slice(0, 12);

  return <section className="axdash-panel axdash-fleet-panel" data-testid="dashboard-machine-fleet">
    <div className="axdash-panel-heading">
      <div><span className="axdash-kicker">ASSET INTELLIGENCE / SAVED MACHINE REGISTER</span><h2>Machine fleet</h2>
        <p>Explore your machine assets, select a unit and inspect its recorded capability.</p></div>
      <button type="button" className="axdash-text-action" onClick={() =>
        onSelectModule("companies", selected ? { companyId: selected.companyId, subtab: "machines" } : { subtab: "machines" })}>
        Machine register <ArrowUpRight size={14}/>
      </button>
    </div>

    <div className="axdash-fleet-controls">
      <label className="axdash-search"><Search size={15}/>
        <input type="search" aria-label="Search machines" placeholder="Search asset, machine type, model…"
          value={query} onChange={event => setQuery(event.target.value)}/>
        {query && <button type="button" aria-label="Clear machine search" onClick={() => setQuery("")}>×</button>}
      </label>
      <div className="axdash-filterbar" role="group" aria-label="Filter machine fleet">
        {FILTERS.map(item => <button type="button" key={item.id} className={filter === item.id ? "is-active" : ""}
          aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>
          {item.label}<b>{counts[item.id]}</b>
        </button>)}
      </div>
    </div>

    <div className="axdash-fleet-view-switch" role="group" aria-label="Machine fleet presentation">
      <button type="button" aria-pressed={fleetView==="spatial"} className={fleetView==="spatial"?"is-active":""} onClick={()=>setFleetView("spatial")}>Spatial explorer</button>
      <button type="button" aria-pressed={fleetView==="register"} className={fleetView==="register"?"is-active":""} onClick={()=>setFleetView("register")}>Technical register</button>
    </div>
    <div className={"axdash-fleet-layout axdash-fleet-view-"+fleetView}>
      <div className="axdash-fleet-scene">
        {fleetView==="spatial" && <div className="axdash-fleet-scene-grid">
          {visibleMachines.length ? visibleMachines.map((machine, index) => <motion.button type="button"
            key={machine.id}
            className={"axdash-machine-unit axdash-machine-" + statusClass(machine.status) + (selected?.id === machine.id ? " is-selected" : "")}
            aria-pressed={selected?.id === machine.id}
            onClick={() => setSelectedId(machine.id)}
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={reducedMotion ? undefined : { y: -3, rotateX: -2 }}
            transition={reducedMotion ? { duration: 0 } : { duration: .18, delay: Math.min(index * .012, .14) }}>
            <span className="axdash-machine-visual"><Factory size={21}/><i/></span>
            <span className="axdash-machine-code">{machine.assetCode || "ASSET CODE N/A"}</span>
            <strong>{machine.name}</strong>
            <small>{machine.machineType}</small>
            <Status status={machine.status}/>
          </motion.button>) : <div className="axdash-empty axdash-fleet-empty">
            <Factory size={23}/><strong>No machine assets match</strong>
            <span>Change the status filter or clear your search.</span>
            <button type="button" onClick={() => { setFilter("all"); setQuery(""); }}>Show all assets</button>
          </div>}
        </div>}
        {fleetView==="register" && <div className="axdash-fleet-register" role="group" aria-label="Machine asset register">
          {visibleMachines.length ? visibleMachines.map((machine,index)=><motion.button type="button" key={machine.id}
            className={"axdash-fleet-register-row"+(selected?.id===machine.id?" is-selected":"")}
            aria-pressed={selected?.id===machine.id} onClick={()=>setSelectedId(machine.id)}
            initial={reducedMotion?false:{opacity:0,x:-7}} animate={{opacity:1,x:0}}
            transition={reducedMotion?{duration:0}:{duration:.16,delay:Math.min(index*.01,.12)}}>
            <span className="axdash-machine-code">{machine.assetCode||"ASSET CODE N/A"}</span>
            <span className="axdash-fleet-register-main"><strong>{machine.name}</strong><small>{machine.manufacturer||"Manufacturer not recorded"} · {machine.model||machine.machineType}</small></span>
            <span className="axdash-fleet-register-envelope">{machine.workEnvelopeXmm||machine.workEnvelopeYmm||machine.workEnvelopeZmm?[machine.workEnvelopeXmm,machine.workEnvelopeYmm,machine.workEnvelopeZmm].map(v=>v||"—").join(" × ")+" mm":"—"}</span>
            <Status status={machine.status}/>
            <ArrowUpRight size={14}/>
          </motion.button>):<div className="axdash-empty"><Factory size={22}/><strong>No matching machine assets</strong><span>Adjust the machine filters.</span></div>}
        </div>}
        <div className="axdash-fleet-scene-caption">
          <span>{fleetView==="spatial"?"ASSET CONSTELLATION":"TECHNICAL REGISTER"}</span><span>{filtered.length} matching / {machines.length} saved</span>
        </div>
        {filtered.length > 12 && <button type="button" className="axdash-show-all-machines" onClick={() => setShowAll(value => !value)}>
          {showAll ? "Show compact view" : "Show all " + filtered.length + " machines"}
        </button>}
      </div>

      <aside className="axdash-machine-inspector" aria-live="polite">
        {selected ? <>
          <div className="axdash-machine-inspector-top"><span className="axdash-kicker">SELECTED ASSET</span><Status status={selected.status}/></div>
          <div className="axdash-machine-inspector-art"><Factory size={32}/><span>{selected.assetCode}</span></div>
          <h3>{selected.name}</h3>
          <p>{[selected.manufacturer, selected.model].filter(Boolean).join(" · ") || "Manufacturer / model not recorded"}</p>
          <dl className="axdash-detail-grid">
            <div><dt>Machine type</dt><dd>{selected.machineType || "Not recorded"}</dd></div>
            <div><dt>Factory</dt><dd>{factory?.name || "Not assigned"}</dd></div>
            <div><dt>Axes</dt><dd>{selected.axisCount ? selected.axisCount + " axes" : "Not recorded"}</dd></div>
            <div><dt>Spindle max</dt><dd>{selected.spindleMaxRpm ? selected.spindleMaxRpm.toLocaleString("en-IN") + " rpm" : "Not recorded"}</dd></div>
            <div className="axdash-machine-envelope"><dt>Work envelope (X × Y × Z)</dt>
              <dd>{selected.workEnvelopeXmm || selected.workEnvelopeYmm || selected.workEnvelopeZmm
                ? [selected.workEnvelopeXmm, selected.workEnvelopeYmm, selected.workEnvelopeZmm].map(value => value ? value.toLocaleString("en-IN") : "—").join(" × ") + " mm"
                : "Not recorded"}</dd></div>
            <div><dt>Next maintenance</dt><dd>{selected.nextMaintenanceAt || "Not recorded"}</dd></div>
            <div className="axdash-machine-capabilities"><dt>Material capabilities</dt><dd>{selected.materialCapabilities.length?selected.materialCapabilities.join(" · "):"Not recorded"}</dd></div>
            <div className="axdash-machine-capabilities"><dt>Linked process definitions</dt><dd>{selected.processDefinitionIds.length?selected.processDefinitionIds.length+" linked processes":"Not recorded"}</dd></div>
          </dl>
          <button type="button" className="axdash-primary-action"
            onClick={() => onSelectModule("companies", { companyId: selected.companyId, subtab: "machines" })}>
            Inspect machine record <ArrowUpRight size={15}/>
          </button>
        </> : <div className="axdash-empty">
          <Wrench size={23}/><strong>No machine records yet</strong>
          <span>Add machine assets to the shared AXIMACH register; the fleet view will use those records.</span>
          <button type="button" onClick={() => onSelectModule("companies", { subtab: "machines" })}>Open machine register</button>
        </div>}
      </aside>
    </div>
    <div className="axdash-fleet-footnote"><ShieldCheck size={13}/>
      <span>Specifications and status are from saved AXIMACH records. The spatial card arrangement is a visual selector, not a surveyed factory floor plan or live telemetry.</span>
    </div>
  </section>;
}
