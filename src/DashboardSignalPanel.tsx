import {
  Activity, ArrowRight, ArrowUpRight, Boxes, Building2, CheckCircle2,
  CircleAlert, ClipboardList, Truck, type LucideIcon
} from "lucide-react";

type DashboardFilter = "all" | "running" | "planned" | "complete" | "exceptions";

type RecordLink = {
  id: string;
  label: string;
  value: number;
  moduleId: string;
  icon: LucideIcon;
};

type Props = {
  completedQuantity: number;
  plannedQuantity: number;
  completionPercent: number;
  openCount: number;
  runningCount: number;
  completedCount: number;
  exceptionCount: number;
  companyCount: number;
  orderCount: number;
  componentCount: number;
  operationCount: number;
  activeTransportCount: number;
  onFilter: (filter: DashboardFilter) => void;
  onOpenShopFloor: () => void;
  onSelectModule: (moduleId: string) => void;
};

const formatCount = (value: number) => Math.max(0, Number(value || 0)).toLocaleString("en-IN");

export default function DashboardSignalPanel({
  completedQuantity, plannedQuantity, completionPercent, openCount, runningCount,
  completedCount, exceptionCount, companyCount, orderCount, componentCount,
  operationCount, activeTransportCount, onFilter, onOpenShopFloor, onSelectModule
}: Props) {
  const safePercent = Math.max(0, Math.min(100, Number.isFinite(completionPercent) ? completionPercent : 0));
  const circumference = 2 * Math.PI * 43;
  const dashOffset = circumference * (1 - safePercent / 100);
  const denominator = Math.max(openCount + completedCount, 1);
  const statuses: Array<{ id: DashboardFilter; label: string; value: number; detail: string; tone: string; icon: LucideIcon }> = [
    { id: "running", label: "Running", value: runningCount, detail: "In execution", tone: "running", icon: Activity },
    { id: "planned", label: "Queued", value: Math.max(0, openCount - runningCount - exceptionCount), detail: "Awaiting start", tone: "queued", icon: ClipboardList },
    { id: "complete", label: "Complete", value: completedCount, detail: "Closed operations", tone: "complete", icon: CheckCircle2 },
    { id: "exceptions", label: "Attention", value: exceptionCount, detail: "Holds or overdue", tone: "attention", icon: CircleAlert }
  ];
  const records: RecordLink[] = [
    { id: "companies", label: "Companies", value: companyCount, moduleId: "companies", icon: Building2 },
    { id: "orders", label: "Orders", value: orderCount, moduleId: "purchasing", icon: ClipboardList },
    { id: "components", label: "Parts", value: componentCount, moduleId: "components", icon: Boxes },
    { id: "operations", label: "Operations", value: operationCount, moduleId: "production", icon: Activity },
    { id: "dispatch", label: "In transit", value: activeTransportCount, moduleId: "dispatch", icon: Truck }
  ];

  return (
    <section className="axdash-panel axdash-signal-panel" aria-labelledby="axdash-signal-title" data-testid="dashboard-production-signal">
      <header className="axdash-signal-heading">
        <div>
          <span className="axdash-kicker">FACTORY SIGNAL / OPERATING PICTURE</span>
          <h2 id="axdash-signal-title">One connected production picture</h2>
          <p>Quantity progress, operating states and the records behind your factory.</p>
        </div>
        <span className="axdash-signal-source"><i aria-hidden="true" /> SAVED RECORDS</span>
      </header>

      <div className="axdash-signal-layout">
        <div className="axdash-signal-pulse">
          <div className="axdash-signal-ring" role="img" aria-label={safePercent + " percent of planned operation quantity completed"}>
            <svg viewBox="0 0 112 112" aria-hidden="true">
              <circle className="axdash-signal-ring-track" cx="56" cy="56" r="43" />
              <circle className="axdash-signal-ring-value" cx="56" cy="56" r="43"
                strokeDasharray={circumference.toFixed(2)}
                strokeDashoffset={dashOffset.toFixed(2)} />
            </svg>
            <span className="axdash-signal-ring-copy">
              <strong>{safePercent}<small>%</small></strong>
              <em>DONE</em>
            </span>
          </div>
          <div className="axdash-signal-pulse-copy">
            <span className="axdash-signal-overline">PRODUCTION PULSE</span>
            <strong>{formatCount(completedQuantity)} <i>/</i> {formatCount(plannedQuantity)} <small>pcs</small></strong>
            <p>Completed quantity against the plan recorded across operations.</p>
            <button type="button" className="axdash-signal-cta" onClick={onOpenShopFloor}>
              Open shop floor <ArrowUpRight size={14} />
            </button>
          </div>
        </div>

        <div className="axdash-signal-right">
          <div className="axdash-signal-state-grid" aria-label="Operation status filters">
            {statuses.map(status => {
              const Icon = status.icon;
              const count = status.id === "planned" ? Math.max(0, openCount - runningCount - exceptionCount) : status.value;
              const width = Math.min(100, count / denominator * 100);
              return (
                <button type="button" key={status.id} className={"axdash-signal-state is-" + status.tone}
                  onClick={() => onFilter(status.id)} aria-label={"Filter work queue by " + status.label + ": " + formatCount(count) + " operations"}>
                  <span className="axdash-signal-state-icon"><Icon size={15} /></span>
                  <span className="axdash-signal-state-copy">
                    <small>{status.label}</small>
                    <strong>{formatCount(count)}</strong>
                    <em>{status.detail}</em>
                    <i className="axdash-signal-state-track"><b style={{ width: width + "%" }} /></i>
                  </span>
                  <ArrowRight className="axdash-signal-state-arrow" size={13} />
                </button>
              );
            })}
          </div>

          <div className="axdash-record-map">
            <div className="axdash-record-map-heading">
              <span>CONNECTED RECORDS</span>
              <small>Explore a source workspace</small>
            </div>
            <div className="axdash-record-flow">
              {records.map((record, index) => {
                const Icon = record.icon;
                return (
                  <button type="button" key={record.id} className="axdash-record-node"
                    onClick={() => onSelectModule(record.moduleId)}
                    aria-label={"Open " + record.label + " workspace, " + formatCount(record.value) + " saved records"}>
                    <span className="axdash-record-node-icon"><Icon size={14} /></span>
                    <strong>{formatCount(record.value)}</strong>
                    <small>{record.label}</small>
                    {index < records.length - 1 && <span className="axdash-record-node-link" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <footer className="axdash-signal-footnote">
        <span>Calculated from saved AXIMACH records.</span>
        <span>No machine telemetry or estimated OEE is inferred.</span>
      </footer>
    </section>
  );
}
