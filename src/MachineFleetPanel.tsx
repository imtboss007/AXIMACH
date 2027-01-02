import { useMemo, useState } from "react";
import { ArrowUpRight, Factory, Search, ShieldCheck, X } from "lucide-react";
import type { FactoryRecord, MachineRecord } from "./manufacturingData";

type MachineFilter = "all" | "running" | "available" | "maintenance" | "breakdown";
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

function valueText(value: unknown) {
  return value === undefined || value === null || value === "" ? "" : String(value);
}

export default function MachineFleetPanel({ machines, factories, onSelectModule }: Props) {
  const [filter, setFilter] = useState<MachineFilter>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);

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
  const visibleMachines = showAll ? filtered : filtered.slice(0, 8);

  const envelope = selected
    ? [selected.workEnvelopeXmm, selected.workEnvelopeYmm, selected.workEnvelopeZmm]
      .map(value => value ? Number(value).toLocaleString("en-IN") : "—").join(" × ")
    : "";
  const specs: [string, string][] = selected ? [
    ["Machine type", valueText(selected.machineType)],
    ["Manufacturer", valueText(selected.manufacturer)],
    ["Model", valueText(selected.model)],
    ["Controller", valueText(selected.controller)],
    ["Axes", selected.axisCount ? String(selected.axisCount) : ""],
    ["Spindle", selected.spindleMaxRpm ? selected.spindleMaxRpm.toLocaleString("en-IN") + " rpm" : ""],
    ["Work envelope", envelope && envelope !== "— × — × —" ? envelope + " mm" : ""],
    ["Factory", valueText(factory?.name)],
    ["Next maintenance", valueText(selected.nextMaintenanceAt)],
    ["Materials", selected.materialCapabilities?.length ? selected.materialCapabilities.join(", ") : ""],
    ["Process definitions", selected.processDefinitionIds?.length ? String(selected.processDefinitionIds.length) : ""]
  ].filter((entry): entry is [string, string] => Boolean(entry[1])) : [];

  return <section className="axdash-panel axdash-fleet-panel axdash-fleet-register-only" data-testid="dashboard-machine-fleet">
    <div className="axdash-panel-heading">
      <div>
        <span className="axdash-kicker">ASSET REGISTER</span>
        <h2>Machine fleet</h2>
        <p>Search saved machines and inspect recorded specifications.</p>
      </div>
      <button type="button" className="axdash-text-action"
        onClick={() => onSelectModule("companies", selected ? { companyId: selected.companyId, subtab: "machines" } : { subtab: "machines" })}>
        Open register <ArrowUpRight size={14} aria-hidden="true"/>
      </button>
    </div>

    <label className="axdash-search axdash-fleet-search">
      <Search size={16} aria-hidden="true"/>
      <input type="search" aria-label="Search machines" placeholder="Search asset, type, model or controller"
        value={query} onChange={event => setQuery(event.target.value)}/>
      {query && <button type="button" aria-label="Clear machine search" onClick={() => setQuery("")}><X size={14}/></button>}
    </label>

    <div className="axdash-filterbar axdash-fleet-filterbar" role="group" aria-label="Filter machine fleet">
      {FILTERS.map(item => <button type="button" key={item.id}
        className={filter === item.id ? "is-active" : ""}
        aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>
        <span>{item.label}</span><b>{counts[item.id]}</b>
      </button>)}
    </div>

    <div className="axdash-fleet-register" role="group" aria-label="Machine asset register">
      {visibleMachines.length ? visibleMachines.map(machine => {
        const active = selected?.id === machine.id;
        return <button type="button" key={machine.id}
          className={"axdash-fleet-register-row" + (active && detailsOpen ? " is-selected" : "")}
          aria-pressed={active && detailsOpen}
          aria-expanded={active && detailsOpen}
          onClick={() => {
            setSelectedId(machine.id);
            setDetailsOpen(current => selectedId === machine.id ? !current : true);
          }}>
          <span className="axdash-machine-code">{machine.assetCode || "ASSET CODE N/A"}</span>
          <span className="axdash-fleet-register-main">
            <strong>{machine.name}</strong>
            <small>{[machine.manufacturer, machine.model || machine.machineType].filter(Boolean).join(" · ") || "Machine specifications not recorded"}</small>
          </span>
          <Status status={machine.status}/>
          <span className="axdash-fleet-row-action">{active && detailsOpen ? "Hide details" : "Details"}</span>
        </button>;
      }) : <div className="axdash-empty axdash-fleet-empty">
        <Factory size={22} aria-hidden="true"/>
        <strong>No matching machine assets</strong>
        <span>Change the status filter or clear your search.</span>
        <button type="button" onClick={() => { setFilter("all"); setQuery(""); }}>Show all assets</button>
      </div>}
    </div>

    {filtered.length > 8 && <button type="button" className="axdash-show-all-machines"
      onClick={() => setShowAll(value => !value)}>
      {showAll ? "Show first 8 assets" : "Show all " + filtered.length + " assets"}
    </button>}

    {detailsOpen && selected && <section className="axdash-machine-inspector axdash-machine-inspector-compact"
      data-testid="machine-asset-details" aria-live="polite">
      <div className="axdash-machine-inspector-top">
        <span className="axdash-kicker">SELECTED MACHINE</span>
        <Status status={selected.status}/>
        <button type="button" className="axdash-machine-close" aria-label="Close machine details"
          onClick={() => setDetailsOpen(false)}><X size={15}/></button>
      </div>
      <h3>{selected.name}</h3>
      <p>{[selected.assetCode, selected.manufacturer, selected.model].filter(Boolean).join(" · ")}</p>
      {specs.length > 0 ? <dl className="axdash-detail-grid">
        {specs.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl> : <p>No additional machine specifications have been recorded.</p>}
      <button type="button" className="axdash-primary-action"
        onClick={() => onSelectModule("companies", { companyId: selected.companyId, subtab: "machines" })}>
        Open full machine record <ArrowUpRight size={14}/>
      </button>
    </section>}

    <div className="axdash-fleet-footnote"><ShieldCheck size={13} aria-hidden="true"/>
      <span>Specifications and status are read from saved AXIMACH records. No live machine telemetry is displayed.</span>
    </div>
  </section>;
}
