import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ScreenOrientation as CapacitorScreenOrientation } from "@capacitor/screen-orientation";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, Bell, Bot,
  Box, Boxes, CalendarClock, Check, ChevronDown, ChevronLeft, CircleDollarSign, CircleHelp,
  ClipboardCheck, Clock3, Command, Cog, Cpu, Factory, FileDown, FileUp, Gauge, GitBranch, Network, Route,
  HardDrive, LayoutGrid, Handshake, Layers3, Menu, MessageCircle,
  Mail, Package, Pause, Phone, Play, Plug, Plus, RotateCcw, ScanLine, Search, Settings2,
  ShieldAlert, ShieldCheck, SlidersHorizontal, Sparkles, Target, Trash2, Truck, Users,
  Wallet, Workflow, X, Zap
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ProcessDirectoryArtwork } from "./ProcessDirectoryArtwork";
import { Contact360Workspace, VendorNetworkWorkspace } from "./RelationshipWorkspaces";
import { syncWhatsAppContactsIntoData, getWhatsAppContactPhone, normalizeWhatsAppPhone } from "./contact360Sync.mjs";
import ThemeStudio from "./ThemeStudio";
import { buildThemeTokens, readThemePreference, resolveThemePreference, writeThemePreference, THEME_PRESETS, type ThemePreference } from "./aximachThemeStudio";
import { clearServerSession, getServerAuthHeaders, getServerAuthMode, hasServerCredentials, readServerSession, saveServerSession, setServerAuthMode, type ServerSession } from "./serverAuth";
import FollowUpAssignmentsLauncher from "./FollowUpAssignments";
import SearchableMultiSelect from "./SearchableMultiSelect";
import SearchablePicker from "./SearchablePicker";
import { closeAllFloatingMenus } from "./useExclusiveFloatingMenu";
import { useAximachExperience } from "./experience/ExperienceRuntime";
import { resolveAxMotionPreset } from "./experience/motionPresets";
import { MODULE_EXPERIENCE_CHANGE_EVENT, MODULE_EXPERIENCE_STORAGE_KEY, readModuleExperiencePreferences } from "./experience/moduleExperiencePreferences";

// Lazy module workspaces keep the initial dashboard bundle small on mobile.
const AXIMACHOrb = lazy(() => import("./AXIMACHOrb"));
const IconStudio = lazy(() => import("./IconStudio"));
const ManufacturingMasterWorkspace = lazy(() => import("./ManufacturingMasterWorkspace"));
const CustomerDirectoryWorkspace = lazy(() => import("./CustomerDirectoryWorkspace"));
const DashboardWorkspace = lazy(() => import("./DashboardWorkspace"));
const SettingsWorkspace = lazy(() => import("./SettingsWorkspace"));
const SpecializedDirectoryWorkspace = lazy(() => import("./SpecializedDirectoryWorkspace"));
const TransportDirectoryWorkspace = lazy(() => import("./TransportDirectoryWorkspace"));
const ProductionPlanWorkspace = lazy(() => import("./OperationsWorkspaces").then(module => ({ default: module.ProductionPlanWorkspace })));
const TransportDispatchWorkspace = lazy(() => import("./OperationsWorkspaces").then(module => ({ default: module.TransportDispatchWorkspace })));
const QualityInspectionWorkspace = lazy(() => import("./OperationsWorkspaces").then(module => ({ default: module.QualityInspectionWorkspace })));
const ReportsAnalyticsWorkspace = lazy(() => import("./IntelligenceWorkspaces").then(module => ({ default: module.ReportsAnalyticsWorkspace })));
const AIInsightsWorkspace = lazy(() => import("./IntelligenceWorkspaces").then(module => ({ default: module.AIInsightsWorkspace })));
const ExportCentreWorkspace = lazy(() => import("./IntelligenceWorkspaces").then(module => ({ default: module.ExportCentreWorkspace })));
const ImportCentreWorkspace = lazy(() => import("./IntelligenceWorkspaces").then(module => ({ default: module.ImportCentreWorkspace })));
const LinkedProcessWorkspace = lazy(() => import("./LinkedProcessWorkspace"));
const RouteFlowWorkspace = lazy(() => import("./RouteFlowWorkspace"));
const ManufacturingUniverseWorkspace = lazy(() => import("./ManufacturingUniverseWorkspace"));
const LinkedCostingWorkspace = lazy(() => import("./LinkedCostingWorkspace"));
const InventoryWorkspace = lazy(() => import("./InventoryWorkspace"));
const IntegrationHubWorkspace = lazy(() => import("./IntegrationHubWorkspace"));
import { MANUFACTURING_DATA_KEY, activeRows, emptyManufacturingData, makeId, mergeManufacturingData, nowIso, readManufacturingData, removeLegacyDemoData, useManufacturingData, type VendorRecord } from "./manufacturingData";
import { ASTER_EXAMPLE_IDS, ASTER_EXAMPLE_PREFIX, ASTER_EXAMPLE_MODULE_COVERAGE, archiveAsterPrecisionExample, importAsterPrecisionExample } from "./asterPrecisionExample";
// Seed a removable synthetic example only on a genuinely clean first install.
// Existing local data is never overwritten, and the marker prevents the example
// from reappearing after a user archives it from Data Exchange Centre.
const ASTER_FIRST_INSTALL_MARKER = "aximach.aster-example.first-install.v1";
function seedAsterExampleForFirstInstall() {
  if (typeof window === "undefined") return;
  try {
    const storage = window.localStorage;
    if (storage.getItem(ASTER_FIRST_INSTALL_MARKER) === "done") return;
    const existing = readManufacturingData();
    // The canonical key may already exist as an empty store after startup or
    // migration. Only actual non-example records should suppress first-run seeding.
    const hasExistingRecords = Object.values(existing).some(value =>
      Array.isArray(value) && value.some((row: any) =>
        row && typeof row.id === "string" &&
        !row.id.startsWith("DEMO-") &&
        !row.id.startsWith(ASTER_EXAMPLE_PREFIX)
      )
    );
    if (!hasExistingRecords) {
      const seeded = importAsterPrecisionExample(existing);
      storage.setItem(MANUFACTURING_DATA_KEY, JSON.stringify(seeded));
    }
    storage.setItem(ASTER_FIRST_INSTALL_MARKER, "done");
  } catch (error) {
    console.error("AXIMACH first-install example seed failed:", error);
  }
}


function isAllowedAxMachServiceUrl(value: string) {
  try {
    const parsed = new URL(value);
    const host = parsed.hostname.replace(/^\[|\]$/g, "");
    const octets = host.split(".").map(Number);
    const privateIpv4 = octets.length === 4 && octets.every(n => Number.isInteger(n) && n >= 0 && n <= 255)
      && (octets[0] === 10
        || (octets[0] === 192 && octets[1] === 168)
        || (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31));
    const localHost = host === "localhost" || host === "127.0.0.1";
    return parsed.protocol === "https:" || (parsed.protocol === "http:" && (localHost || privateIpv4));
  } catch {
    return false;
  }
}

type ModuleItem = {
  id: string;
  title: string;
  group: string;
  description: string;
  icon: LucideIcon;
  action: string;
};

const modules: ModuleItem[] = [
  { id: "companies", title: "Company Directory", group: "Master Data", description: "AXIMACH operating companies, GST, contact person, email and address.", icon: Factory, action: "Open company directory" },
  { id: "customers", title: "Customer Directory", group: "Master Data", description: "Buyer accounts, GST/PAN identity, commercial terms, credit limit and addresses.", icon: Handshake, action: "Open customer directory" },
  { id: "components", title: "Component Directory", group: "Master Data", description: "Company-linked component names, numbers and piece or set prices.", icon: Box, action: "Open component directory" },
  { id: "purchasing", title: "Purchase Orders", group: "Commercial", description: "Company purchase orders, dates, due dates and multiple component quantities.", icon: Package, action: "Open purchase orders" },
  { id: "vendors", title: "Vendor Directory", group: "Supply Network", description: "Individual vendors with multiple process capabilities and contact details.", icon: Users, action: "Open vendor directory" },
  { id: "transport-master", title: "Transport Directory", group: "Supply Network", description: "Fixed route rates by vendor, vehicle type and one-way or two-way trip.", icon: Truck, action: "Open transport directory" },
  { id: "contact360", title: "Contact 360", group: "Connections", description: "Interlinked company, vendor and contact records with communication history.", icon: Users, action: "Open Contact 360" },
  { id: "process-master", title: "Process Directory", group: "Manufacturing", description: "Process types, categories, subcategories and linked vendors.", icon: Layers3, action: "Open process directory" },
  { id: "planned-cost", title: "Component Planned Cost", group: "Finance", description: "Independent planned component and process costs for comparison in costing.", icon: CircleDollarSign, action: "Open planned costs" },
  { id: "vendor-capability", title: "Vendor Network", group: "Supply Network", description: "Filter vendors by process category and supported processes.", icon: Workflow, action: "Open vendor network" },
  { id: "inventory", title: "Material Directory", group: "Operations", description: "Material grades, shapes, dimensions, density, supplier rates, BOM links and stock ledger.", icon: Boxes, action: "Open Material Directory" },
  { id: "production", title: "Production Plan & Process Plan", group: "Operations", description: "PO-wise component production, process assignments, transport and job completion.", icon: Activity, action: "Open production and process plans" },
  { id: "route-flow", title: "Route Flow & Relationships", group: "Manufacturing", description: "Full-screen editable material, transport and process route with 11 persisted relationship types.", icon: GitBranch, action: "Open full-screen route flow" },
  { id: "manufacturing-universe", title: "Manufacturing Universe", group: "Manufacturing", description: "Dedicated large-format live 3D manufacturing universe connected to all AXIMACH modules.", icon: Network, action: "Open live manufacturing universe" },
  { id: "dispatch", title: "Transport & Dispatch", group: "Operations", description: "Transport vendors, pickup, delivery, cost and dispatch status.", icon: Truck, action: "Open transport and dispatch" },
  { id: "quality", title: "Quality Inspection", group: "Quality", description: "Inspection measurements, accepted and rejected quantities and quality status.", icon: ClipboardCheck, action: "Open quality inspection" },
  { id: "costing", title: "Costing & Payment", group: "Finance", description: "Company, PO and component-wise planned versus actual process costs and payments.", icon: CircleDollarSign, action: "Open costing and payment" },
  { id: "communications", title: "Follow-up Centre", group: "Connections", description: "Contact follow-ups, reminders, WhatsApp-related communication and history.", icon: MessageCircle, action: "Open follow-up centre" },
  { id: "reports", title: "Reports & Analytics", group: "Insights", description: "PO, component, process, vendor, production, delivery and financial reporting.", icon: BarChart3, action: "Open reports and analytics" },
  { id: "ai-insights", title: "AI Insights", group: "Insights", description: "Evidence-based insights from saved AXIMACH operational and financial data.", icon: Sparkles, action: "Open AI insights" },
  { id: "export", title: "Data Exchange Centre", group: "Data", description: "Import and export records, validate files, review duplicates and create full backups.", icon: FileDown, action: "Open data exchange centre" },
  { id: "integrations", title: "Integrations & API", group: "Platform", description: "Governed integration directory, server connector readiness and external service catalogue.", icon: Plug, action: "Open integrations and API" }
];

const groupOptions = ["All domains", ...Array.from(new Set(modules.map((item) => item.group)))];

function DataExchangeWorkspace({onBack,onNotice,notice,onSelectModule}: {onBack:()=>void;onNotice:(value:string)=>void;notice:string;onSelectModule:(id:string,context?:LinkedNavigationContext)=>void}) {
  const [mode,setMode] = useState<"export"|"import">("export");
  const { data, update, syncStatus } = useManufacturingData();
  const demoRows = Object.values(data).filter(value => Array.isArray(value)).flatMap(value => value as Array<{id?:string;deletedAt?:string}>).filter(row => row.id?.startsWith(ASTER_EXAMPLE_PREFIX));
  const activeDemoCount = demoRows.filter(row => !row.deletedAt).length;
  const demoLoaded = activeDemoCount > 0;
  const demoCounts = {
    companies:data.companies.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    customers:data.customers.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    factories:data.factories.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    machines:data.machines.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    tooling:data.toolingAssets.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    fixtures:data.fixtureAssets.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    inventory:data.inventoryTransactions.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    quotations:data.quotations.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    contacts:data.contactProfiles.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    vendors:data.vendors.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    components:data.components.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    orders:data.purchaseOrders.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    operations:data.operations.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    processTypes:data.processDefinitions.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    processCategories:new Set(data.processDefinitions.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).map(row=>row.category)).size,
    materials:data.materials.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    bom:data.bomLines.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    links:data.materialProcessLinks.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    legs:data.transportLegs.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    transportStops:data.transportLegs.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).reduce((count,leg)=>count+(leg.stops?.length||0),0),
    transportStopItems:data.transportLegs.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).reduce((count,leg)=>count+(leg.stops||[]).reduce((n,stop)=>n+(stop.items?.length||0),0),0),
    routes:data.transportRoutes.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    relationships:data.routeRelationships.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    plannedCosts:data.plannedCosts.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    qualityChecks:data.inspectionMeasurements.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    prospects:data.prospects.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    parts:data.componentParts.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    consumptions:data.materialConsumptions.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    paymentTransactions:data.paymentTransactions.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    supplierInvoices:data.supplierInvoices.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    supplierPayments:data.supplierPayments.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    financeApprovals:data.supplierFinanceApprovals.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    paymentAllocations:data.supplierPaymentAllocations.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    followUps:data.followUpAssignments.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    resourceUsage:data.resourceUsageEvents.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    maintenancePlans:data.maintenancePlans.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    maintenanceOrders:data.maintenanceWorkOrders.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    downtime:data.machineDowntime.filter(row=>row.id.startsWith(ASTER_EXAMPLE_PREFIX)&&!row.deletedAt).length,
    coveredSurfaces:Object.keys(ASTER_EXAMPLE_MODULE_COVERAGE).length
  };
  const loadDemo = () => {
    // The importer is idempotent and merges only reserved ASTER-EXAMPLE IDs.
    // Re-running it refreshes older demo records with the current route links,
    // fixture data and module coverage without replacing real company records.
    update(current => importAsterPrecisionExample(current));
    onNotice(demoLoaded
      ? "ASTER synthetic example refreshed. Existing ASTER-EXAMPLE records only were updated; real company, PO, component and production records were left unchanged."
      : "ASTER synthetic example saved in AXIMACH data collections. It is not auto-selected in other workspaces; use an explicit ASTER shortcut to open it. Real records were not replaced.");
  };
  const deleteDemo = () => {
    if (!demoLoaded) { onNotice("No active ASTER example records to remove."); return; }
    if (!window.confirm("Remove the one-company ASTER example? Only ASTER-EXAMPLE records will be archived. All real company, PO, component and production records remain unchanged.")) return;
    update(current => archiveAsterPrecisionExample(current));
    onNotice("ASTER example records archived across the shared modules. Real records remain untouched; you can load the example again.");
  };
  return (
    <section className="workspace-page">
      <div className="workspace-topline">
        <button className="back-link" onClick={onBack}><ArrowRight size={15}/> Command centre</button>
        <span className="demo-pill"><i/> DATA EXCHANGE</span>
      </div>
      <div className="workspace-title-row">
        <div><div className="eyebrow"><span className="eyebrow-mark"/> DATA / IMPORT &amp; EXPORT</div><h1>Data Exchange Centre<span>.</span></h1><p>One workspace for validated imports, module exports and full AXIMACH backups.</p></div>
      </div>
      <section className="workspace-card" aria-label="One-company linked ASTER example" style={{marginBottom:20,border:"1px solid var(--line, #d9e0e8)"}}>
        <div className="workspace-title-row" style={{alignItems:"center"}}>
          <div><div className="eyebrow"><span className="eyebrow-mark"/> DATA CENTRE / REVERSIBLE EXAMPLE</div><h2 style={{margin:"4px 0"}}>ASTER · One-company, one-component end-to-end example</h2><p>This is a removable synthetic dataset stored in AXIMACH data collections: one company, one buyer, one purchase order and one finished component, with linked sub-parts, materials, vendors, operations, transport, quality and costing records. It is not auto-selected when you open ordinary modules. Use the explicit shortcuts below to inspect it, or remove it without touching real records.</p></div>
          <span className="demo-pill"><i/> {demoLoaded?"EXAMPLE STORED IN DATA":"READY TO LOAD"}</span>
        </div>
        <div className="metric-grid" style={{margin:"14px 0"}}>
          <div className="metric-card"><small>Companies</small><strong>{demoCounts.companies}</strong></div><div className="metric-card"><small>Customer accounts</small><strong>{demoCounts.customers}</strong></div><div className="metric-card"><small>Prospects · synthetic</small><strong>{demoCounts.prospects}</strong></div><div className="metric-card"><small>Factories</small><strong>{demoCounts.factories}</strong></div><div className="metric-card"><small>Machines</small><strong>{demoCounts.machines}</strong></div><div className="metric-card"><small>Tooling assets</small><strong>{demoCounts.tooling}</strong></div><div className="metric-card"><small>Fixtures</small><strong>{demoCounts.fixtures}</strong></div><div className="metric-card"><small>Vendors</small><strong>{demoCounts.vendors}</strong></div><div className="metric-card"><small>Finished components</small><strong>{demoCounts.components}</strong></div><div className="metric-card"><small>Sub-parts under component</small><strong>{demoCounts.parts}</strong></div><div className="metric-card"><small>Purchase orders</small><strong>{demoCounts.orders}</strong></div><div className="metric-card"><small>Process operations</small><strong>{demoCounts.operations}</strong></div><div className="metric-card"><small>Process Directory definitions</small><strong>{demoCounts.processTypes}</strong></div><div className="metric-card"><small>Distinct process categories</small><strong>{demoCounts.processCategories}</strong></div>
          <div className="metric-card"><small>Material masters</small><strong>{demoCounts.materials}</strong></div><div className="metric-card"><small>BOM lines</small><strong>{demoCounts.bom}</strong></div><div className="metric-card"><small>Material → process links</small><strong>{demoCounts.links}</strong></div><div className="metric-card"><small>Material consumption / scrap / return</small><strong>{demoCounts.consumptions}</strong></div><div className="metric-card"><small>Transport legs</small><strong>{demoCounts.legs}</strong></div><div className="metric-card"><small>Ordered transport stops</small><strong>{demoCounts.transportStops}</strong></div><div className="metric-card"><small>Stop payload items</small><strong>{demoCounts.transportStopItems}</strong></div><div className="metric-card"><small>Transport routes</small><strong>{demoCounts.routes}</strong></div><div className="metric-card"><small>Route relationships</small><strong>{demoCounts.relationships}</strong></div><div className="metric-card"><small>Planned cost rows</small><strong>{demoCounts.plannedCosts}</strong></div><div className="metric-card"><small>Quality checks</small><strong>{demoCounts.qualityChecks}</strong></div><div className="metric-card"><small>Opening stock rows · synthetic</small><strong>{demoCounts.inventory}</strong></div><div className="metric-card"><small>Quotations · synthetic</small><strong>{demoCounts.quotations}</strong></div><div className="metric-card"><small>Contact profiles · synthetic</small><strong>{demoCounts.contacts}</strong></div><div className="metric-card"><small>Follow-up assignments</small><strong>{demoCounts.followUps}</strong></div><div className="metric-card"><small>Process payment transactions</small><strong>{demoCounts.paymentTransactions}</strong></div><div className="metric-card"><small>Supplier invoices</small><strong>{demoCounts.supplierInvoices}</strong></div><div className="metric-card"><small>Supplier payments · draft</small><strong>{demoCounts.supplierPayments}</strong></div><div className="metric-card"><small>Finance approvals</small><strong>{demoCounts.financeApprovals}</strong></div><div className="metric-card"><small>Payment allocations · draft</small><strong>{demoCounts.paymentAllocations}</strong></div><div className="metric-card"><small>Tool / fixture usage events</small><strong>{demoCounts.resourceUsage}</strong></div><div className="metric-card"><small>Maintenance plans / work orders</small><strong>{demoCounts.maintenancePlans} / {demoCounts.maintenanceOrders}</strong></div><div className="metric-card"><small>Machine downtime events</small><strong>{demoCounts.downtime}</strong></div><div className="metric-card"><small>Linked AXIMACH surfaces</small><strong>{demoCounts.coveredSurfaces}</strong></div>
        </div>
        <div className="linked-route-actions">
          <button type="button" className="button-primary compact-button" onClick={loadDemo}><Plus size={14}/> {demoLoaded?"Refresh ASTER example":"Load ASTER example into data"}</button>
          <button type="button" className="button-danger compact-button" disabled={!demoLoaded} onClick={deleteDemo}><Trash2 size={14}/> Remove ASTER example</button>
          <span className="muted-copy">Sync: {syncStatus} · Real records remain untouched</span>
        </div>
        <div className="linked-route-actions" style={{marginTop:10}} aria-label="Open ASTER sample records on demand">
          {Object.keys(ASTER_EXAMPLE_MODULE_COVERAGE).map(moduleId=><button key={moduleId} type="button" className="button-quiet compact-button" disabled={!demoLoaded} onClick={()=>onSelectModule(moduleId,ASTER_EXAMPLE_CONTEXT)}>{moduleId.replace(/-/g," ").replace(/\b\w/g,letter=>letter.toUpperCase())}</button>)}
          <button type="button" className="button-quiet compact-button" disabled={!demoLoaded} onClick={()=>onSelectModule("process-map",ASTER_EXAMPLE_CONTEXT)} >Process Map / 3D sub-workspace</button>
          <button type="button" className="button-quiet compact-button" disabled={!demoLoaded} onClick={()=>onSelectModule("companies",{...ASTER_EXAMPLE_CONTEXT,subtab:"machines"})}>Machine register</button>
          <button type="button" className="button-quiet compact-button" disabled={!demoLoaded} onClick={()=>onSelectModule("companies",{...ASTER_EXAMPLE_CONTEXT,subtab:"tooling"})}>Tooling assets</button>
          <button type="button" className="button-quiet compact-button" disabled={!demoLoaded} onClick={()=>onSelectModule("companies",{...ASTER_EXAMPLE_CONTEXT,subtab:"fixtures"})}>Fixture register</button>
        </div>
        <p className="muted-copy" style={{marginTop:10}}>The shortcuts deliberately open the selected synthetic ASTER company / PO / PO-line / component in one chosen module. Ordinary module navigation does not auto-select the demo. Supplier invoice and payment examples are visibly marked synthetic; draft payment and allocation rows are not money movements. The Integrations page is a governed connector catalogue, not a live external integration. “Remove ASTER example” archives only ASTER-EXAMPLE- IDs across all canonical data collections.</p>
      </section>
      <div className="linked-route-actions" role="tablist" aria-label="Data exchange mode">
        <button type="button" role="tab" aria-selected={mode==="export"} className={(mode==="export"?"button-primary":"button-quiet")+" compact-button"} onClick={()=>setMode("export")}><FileDown size={14}/> Export records</button>
        <button type="button" role="tab" aria-selected={mode==="import"} className={(mode==="import"?"button-primary":"button-quiet")+" compact-button"} onClick={()=>setMode("import")}><FileUp size={14}/> Import and validate</button>
      </div>
      {mode==="export"
        ? <ExportCentreWorkspace onBack={onBack} onNotice={onNotice} notice={notice} onSelectModule={onSelectModule} />
        : <ImportCentreWorkspace onBack={onBack} onNotice={onNotice} notice={notice} onSelectModule={onSelectModule} />}
    </section>
  );
}

type LinkedNavigationContext = { companyId?: string; poId?: string; poLineId?: string; componentId?: string; operationId?: string; vendorId?: string; materialId?: string; routeId?: string; subtab?: string; searchText?: string; returnTo?: string };
const ASTER_EXAMPLE_CONTEXT: LinkedNavigationContext = { companyId: ASTER_EXAMPLE_IDS.company, poId: ASTER_EXAMPLE_IDS.purchaseOrder, poLineId: ASTER_EXAMPLE_IDS.poLine, componentId: ASTER_EXAMPLE_IDS.component };

function App() {
  const { effectiveMotion, preferences: experiencePreferences } = useAximachExperience();
  const moduleOverlayMotion = resolveAxMotionPreset("overlay", effectiveMotion, experiencePreferences.motionScale);
  const moduleDialogMotion = resolveAxMotionPreset("dialog", effectiveMotion, experiencePreferences.motionScale);
  const commandPaletteMotion = resolveAxMotionPreset("popover", effectiveMotion, experiencePreferences.motionScale);
  useEffect(() => {
    const applyControlPreference = () => {
      const preferences = readModuleExperiencePreferences();
      document.documentElement.dataset.axDensity = preferences.density;
      document.documentElement.dataset.axWorkspaceWidth = preferences.width;
      document.documentElement.dataset.axControlSize = preferences.controls;
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === MODULE_EXPERIENCE_STORAGE_KEY || event.key === null) applyControlPreference();
    };
    applyControlPreference();
    window.addEventListener(MODULE_EXPERIENCE_CHANGE_EVENT, applyControlPreference);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(MODULE_EXPERIENCE_CHANGE_EVENT, applyControlPreference);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  useState(() => { removeLegacyDemoData(); seedAsterExampleForFirstInstall(); return true; });
  const [activeModuleId, setActiveModuleId] = useState("dashboard");
  const [routeFlowReturnTarget,setRouteFlowReturnTarget] = useState<{moduleId:string;context:LinkedNavigationContext}|null>(null);
  // Run after each workspace commit: React reuses the fixed-height main scroll
  // container, and browser scroll anchoring can restore the previous module offset.
  useLayoutEffect(() => {
    let secondFrame = 0;
    const resetWorkspaceScroll = () => {
      const pageContent = document.querySelector<HTMLElement>("main.page-content");
      if (pageContent) {
        pageContent.scrollTop = 0;
        pageContent.scrollLeft = 0;
      }
      window.scrollTo(0, 0);
    };
    // Reset immediately, then again after the next two layout frames. Lazy
    // workspaces can mount after the active-module commit and otherwise trigger
    // browser scroll anchoring back to the previous page offset.
    resetWorkspaceScroll();
    const firstFrame = window.requestAnimationFrame(() => {
      resetWorkspaceScroll();
      secondFrame = window.requestAnimationFrame(resetWorkspaceScroll);
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      if (secondFrame) window.cancelAnimationFrame(secondFrame);
    };
  }, [activeModuleId]);
  const [moduleContext, setModuleContext] = useState<LinkedNavigationContext>({});

  // Keep workspace navigation in browser history. Android's system Back key
  // and browser Back now restore the previous AXIMACH module instead of
  // leaving the WebView on an empty/loading surface.
  useEffect(() => {
    const current = window.history.state as { aximachWorkspace?: boolean } | null;
    if (!current?.aximachWorkspace) {
      window.history.replaceState(
        { aximachWorkspace: true, moduleId: activeModuleId, context: moduleContext },
        "",
        window.location.href
      );
    }
    const restoreWorkspace = (event: PopStateEvent) => {
      const state = event.state as { aximachWorkspace?: boolean; moduleId?: string; context?: LinkedNavigationContext } | null;
      setActiveModuleId(typeof state?.moduleId === "string" ? state.moduleId : "dashboard");
      setModuleContext(state?.aximachWorkspace ? state.context ?? {} : {});
      setModuleExplorerOpen(false);
      setMobileNavOpen(false);
      setCommandOpen(false);
      setQuery("");
      setNotice("");
      setLandscapeCanvasOpen(false);
      setOrientationLockUnavailable(false);
      setRouteFlowReturnTarget(null);
    };
    window.addEventListener("popstate", restoreWorkspace);
    return () => window.removeEventListener("popstate", restoreWorkspace);
  }, []);
  const [moduleExplorerOpen, setModuleExplorerOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  useEffect(()=>{if(mobileNavOpen)closeAllFloatingMenus();},[mobileNavOpen]);
  const navTouchStartRef = useRef<{ moduleId: string; x: number; y: number } | null>(null);
  const navTouchHandledRef = useRef<{ moduleId: string; x: number; y: number; timestamp: number } | null>(null);
  const [iconStudioOpen, setIconStudioOpen] = useState(false);
  const [iconStudioTarget,setIconStudioTarget] = useState<{targetType:"process"|"component"|"subcategory";targetRecordId:string}|null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [domain, setDomain] = useState("All domains");
  const [vendorSearchJump, setVendorSearchJump] = useState("");
  const [contactVendorSeed,setContactVendorSeed] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [notice, setNotice] = useState("");
  const [themePreference,setThemePreference] = useState<ThemePreference>(()=>readThemePreference());
  const [themeDraft,setThemeDraft] = useState<ThemePreference|null>(null);
  const [themeStudioOpen,setThemeStudioOpen] = useState(false);
  const [systemDark,setSystemDark] = useState(()=>typeof window!=="undefined"&&window.matchMedia("(prefers-color-scheme: dark)").matches);
  const activeThemePreference=themeDraft??themePreference;
  const resolvedTheme=useMemo(()=>resolveThemePreference(activeThemePreference,systemDark),[activeThemePreference,systemDark]);
  const [followUpSeed,setFollowUpSeed] = useState<{name:string;phone:string;company:string;vendorId:string;process:string;operationId:string}>({name:"",phone:"",company:"",vendorId:"",process:"",operationId:""});
  const needsLandscapeOrientation = activeModuleId === "process-map" || activeModuleId === "route-flow" || activeModuleId === "manufacturing-universe";
  const [landscapeCanvasOpen,setLandscapeCanvasOpen] = useState(false);
  const [orientationLockUnavailable,setOrientationLockUnavailable] = useState(false);
  // Treat touch devices as mobile even when a landscape viewport is wider than
  // 900px. Android desktop-mode/large-device viewports can still be phones.
  const isTouchViewport = typeof window !== "undefined" && (window.matchMedia("(any-pointer: coarse)").matches || window.matchMedia("(pointer: coarse)").matches);
  const requestDeviceOrientation = async (orientation:"portrait-primary"|"landscape-primary"):Promise<boolean> => {
    try {
      await CapacitorScreenOrientation.lock({ orientation });
      return true;
    } catch {
      try {
        const browserOrientation = window.screen?.orientation as unknown as { lock?: (value:"portrait-primary"|"landscape-primary")=>Promise<void> };
        if (!browserOrientation?.lock) return false;
        await browserOrientation.lock(orientation);
        return true;
      } catch {
        return false;
      }
    }
  };
  useEffect(() => {
    let disposed = false;
    if (!isTouchViewport) {
      setOrientationLockUnavailable(false);
      void CapacitorScreenOrientation.unlock().catch(() => undefined);
      return;
    }
    const targetOrientation = needsLandscapeOrientation && landscapeCanvasOpen ? "landscape-primary" : "portrait-primary";
    setOrientationLockUnavailable(false);
    void requestDeviceOrientation(targetOrientation).then(locked => {
      if (!disposed) setOrientationLockUnavailable(!locked);
    });
    return () => { disposed = true; };
  },[isTouchViewport,needsLandscapeOrientation,landscapeCanvasOpen]);
  const toggleLandscapeCanvas = async () => {
    if (!needsLandscapeOrientation) return;
    const next = !landscapeCanvasOpen;
    setLandscapeCanvasOpen(next);
    const locked = await requestDeviceOrientation(next ? "landscape-primary" : "portrait-primary");
    setOrientationLockUnavailable(!locked);
  };
  const retryDeviceOrientation = async () => {
    if (!isTouchViewport) return;
    const targetOrientation = needsLandscapeOrientation && landscapeCanvasOpen ? "landscape-primary" : "portrait-primary";
    const locked = await requestDeviceOrientation(targetOrientation);
    setOrientationLockUnavailable(!locked);
  };
  const openVendorFollowUp = (vendor:{id:string;company:string;contact:string;phone:string;whatsappNumber:string;processes:string}, operationId="", processName="") => {
    setFollowUpSeed({name:vendor.contact,phone:vendor.whatsappNumber||vendor.phone,company:vendor.company,vendorId:vendor.id,process:processName||vendor.processes||"",operationId});
    selectModule("communications");
  };
  const openContactFollowUp = (contact:{name:string;phone:string;company:string;vendorId:string;process:string;operationId:string}) => {
    setFollowUpSeed(contact);
    selectModule("communications");
  };
  useEffect(()=>{
    const media=window.matchMedia("(prefers-color-scheme: dark)");
    const update=(event:MediaQueryListEvent)=>setSystemDark(event.matches);
    setSystemDark(media.matches);
    if(media.addEventListener)media.addEventListener("change",update);else media.addListener(update);
    return ()=>{if(media.removeEventListener)media.removeEventListener("change",update);else media.removeListener(update);};
  },[]);
  useEffect(()=>{
    document.documentElement.dataset.theme=resolvedTheme.appearance;
    document.documentElement.dataset.visualStyle=activeThemePreference.designStyle??"industrial-engineering";
    for(const [key,value] of Object.entries(resolvedTheme.cssVariables))document.documentElement.style.setProperty(key,value);
    try{localStorage.setItem("aximach.ui.appearance",resolvedTheme.appearance);}catch{/* current-session appearance remains active */}
    window.dispatchEvent(new Event("aximach-theme-updated"));
  },[resolvedTheme]);
  const openThemeStudio=()=>{
    setThemeDraft({...themePreference,custom:{...themePreference.custom,chartColors:[...themePreference.custom.chartColors],graphColors:[...themePreference.custom.graphColors]}});
    setThemeStudioOpen(true);
  };
  const cancelThemePreview=()=>{setThemeDraft(null);setThemeStudioOpen(false);};
  const applyTheme=()=>{
    if(themeDraft){setThemePreference(themeDraft);writeThemePreference(themeDraft);}
    setThemeDraft(null);setThemeStudioOpen(false);
  };
  const resetThemeColours=()=>{
    setThemeDraft(current=>{
      const selected=current??themePreference;
      const resolved=resolveThemePreference(selected,systemDark);
      const basePreset=selected.preset==="custom"?"titanium-graphite":selected.preset;
      return {...selected,preset:"custom",mode:"custom",custom:buildThemeTokens(basePreset,resolved.dark)};
    });
  };

  const activeModule = modules.find((item) => item.id === activeModuleId) ?? modules[0];
  const activeModuleTitle = activeModuleId === "settings" ? "Settings" : activeModule.title;
  const globalRecords = getAllModuleRecords();
  const globalManufacturingData = readManufacturingData();
  const globalVendorContacts = activeRows(globalManufacturingData.vendors);
  const globalContactProfiles = activeRows(globalManufacturingData.contactProfiles || []);
  const normalizedGlobalQuery = query.toLowerCase().trim();
  const globalRecordResults = normalizedGlobalQuery ? Object.entries(globalRecords).flatMap(([moduleId, records]) => records.filter((record) => !record.deletedAt && (record.title + " " + record.reference + " " + record.status + " " + record.owner + " " + record.notes).toLowerCase().includes(normalizedGlobalQuery)).map((record) => ({ ...record, moduleId }))).slice(0, 8) : [];
  const globalManufacturingResults: Array<{id:string;title:string;subtitle:string;moduleId:string;context:LinkedNavigationContext;icon:LucideIcon}> = normalizedGlobalQuery ? [
    ...globalManufacturingData.companies.filter(row=>!row.deletedAt&&[row.name,row.gstin,row.contactPerson,row.phone,row.email,row.address].join(" ").toLowerCase().includes(normalizedGlobalQuery)).map(row=>({id:row.id,title:row.name,subtitle:"Company Directory · "+(row.gstin||row.phone||"Company master"),moduleId:"companies",context:{companyId:row.id},icon:Factory})),
    ...globalManufacturingData.components.filter(row=>!row.deletedAt&&[row.partNumber,row.name,row.revision,row.drawingReference,globalManufacturingData.companies.find(company=>company.id===row.companyId)?.name].join(" ").toLowerCase().includes(normalizedGlobalQuery)).map(row=>({id:row.id,title:row.partNumber+" · "+row.name,subtitle:"Component Directory · "+(row.revision||"No revision"),moduleId:"components",context:{companyId:row.companyId,componentId:row.id},icon:Box})),
    ...globalManufacturingData.purchaseOrders.filter(row=>!row.deletedAt&&[row.number,row.status,row.issueDate,row.targetDelivery,row.notes,globalManufacturingData.companies.find(company=>company.id===row.companyId)?.name,...row.lines.flatMap(line=>{const component=globalManufacturingData.components.find(item=>item.id===line.componentId);return [component?.partNumber,component?.name,line.targetDelivery,line.quantity];})].join(" ").toLowerCase().includes(normalizedGlobalQuery)).map(row=>({id:row.id,title:row.number,subtitle:"Purchase Orders · "+(globalManufacturingData.companies.find(company=>company.id===row.companyId)?.name||"Company")+", "+row.lines.filter(line=>!line.deletedAt).length+" component line(s)",moduleId:"purchasing",context:{companyId:row.companyId,poId:row.id},icon:Package})),
    ...globalManufacturingData.operations.filter(row=>!row.deletedAt&&[row.name,row.category,row.machine,row.status,row.branch,row.notes,row.qualityNotes,globalManufacturingData.purchaseOrders.find(po=>po.id===row.poId)?.number,globalManufacturingData.components.find(component=>component.id===row.componentId)?.partNumber,globalManufacturingData.components.find(component=>component.id===row.componentId)?.name].join(" ").toLowerCase().includes(normalizedGlobalQuery)).map(row=>({id:row.id,title:row.name,subtitle:"Process Plan · "+(globalManufacturingData.purchaseOrders.find(po=>po.id===row.poId)?.number||"PO")+", OP-"+row.sequence,moduleId:"process-map",context:{companyId:globalManufacturingData.purchaseOrders.find(po=>po.id===row.poId)?.companyId,poId:row.poId,poLineId:row.poLineId,componentId:row.componentId,operationId:row.id,vendorId:row.vendorId},icon:Activity})),
    ...globalManufacturingData.materials.filter(row=>!row.deletedAt&&[row.code,row.name,row.grade,row.materialType,row.shapeType,row.specification,row.notes].join(" ").toLowerCase().includes(normalizedGlobalQuery)).map(row=>({id:row.id,title:row.code+" · "+row.name,subtitle:"Material Directory · "+(row.grade||"Grade not set"),moduleId:"inventory",context:{materialId:row.id,subtab:"materials"},icon:Boxes})),
    ...globalManufacturingData.bomLines.filter(row=>!row.deletedAt&&[row.revision,row.notes,globalManufacturingData.components.find(component=>component.id===row.componentId)?.partNumber,globalManufacturingData.materials.find(material=>material.id===row.materialId)?.code,globalManufacturingData.materials.find(material=>material.id===row.materialId)?.name].join(" ").toLowerCase().includes(normalizedGlobalQuery)).map(row=>({id:row.id,title:(globalManufacturingData.materials.find(material=>material.id===row.materialId)?.code||"BOM")+" · "+(globalManufacturingData.materials.find(material=>material.id===row.materialId)?.name||"Material"),subtitle:"Material Directory · BOM for "+(globalManufacturingData.components.find(component=>component.id===row.componentId)?.partNumber||"Component"),moduleId:"inventory",context:{componentId:row.componentId,subtab:"bom"},icon:Boxes})),
    ...globalManufacturingData.processDefinitions.filter(row=>!row.deletedAt&&[row.processType,row.category,...row.subcategories,row.notes].join(" ").toLowerCase().includes(normalizedGlobalQuery)).map(row=>({id:row.id,title:row.processType,subtitle:"Process Directory · "+row.category,moduleId:"process-master",context:{searchText:row.processType},icon:Layers3})),
    ...globalManufacturingData.quotations.filter(row=>!row.deletedAt&&[row.quoteReference,row.status,row.notes,globalManufacturingData.purchaseOrders.find(po=>po.id===row.poId)?.number,globalManufacturingData.components.find(component=>component.id===row.componentId)?.partNumber,globalManufacturingData.vendors.find(vendor=>vendor.id===row.vendorId)?.company].join(" ").toLowerCase().includes(normalizedGlobalQuery)).map(row=>({id:row.id,title:row.quoteReference||"Supplier quotation",subtitle:"Costing & Payment · "+row.status,moduleId:"costing",context:{poId:row.poId,poLineId:row.poLineId,componentId:row.componentId,operationId:row.operationId,vendorId:row.vendorId},icon:CircleDollarSign})),
    ...globalManufacturingData.plannedCosts.filter(row=>!row.deletedAt&&[row.componentNumber,row.componentName,row.processType,row.processCategory,row.processSubcategory,row.poNumber,row.companyName,row.notes].join(" ").toLowerCase().includes(normalizedGlobalQuery)).map(row=>({id:row.id,title:row.componentNumber+" · "+row.processType,subtitle:"Component Planned Cost · "+row.componentName,moduleId:"planned-cost",context:{companyId:row.companyId,poId:row.poId,componentId:row.componentId},icon:CircleDollarSign})),
    ...globalManufacturingData.transportRoutes.filter(row=>!row.deletedAt&&[row.fromLocation,row.toLocation,row.vehicleType,row.tripDirection,row.notes,globalManufacturingData.vendors.find(vendor=>vendor.id===row.vendorId)?.company].join(" ").toLowerCase().includes(normalizedGlobalQuery)).map(row=>({id:row.id,title:row.fromLocation+" → "+row.toLocation,subtitle:"Transport Directory · "+row.vehicleType,moduleId:"transport-master",context:{vendorId:row.vendorId,routeId:row.id},icon:Truck})),
    ...globalManufacturingData.transportLegs.filter(row=>!row.deletedAt&&[row.fromLocation,row.toLocation,row.vehicleType,row.notes,row.status,globalManufacturingData.purchaseOrders.find(po=>po.id===row.poId)?.number,globalManufacturingData.vendors.find(vendor=>vendor.id===row.vendorId)?.company].join(" ").toLowerCase().includes(normalizedGlobalQuery)).map(row=>({id:row.id,title:row.fromLocation+" → "+row.toLocation,subtitle:"Transport & Dispatch · "+(globalManufacturingData.purchaseOrders.find(po=>po.id===row.poId)?.number||"PO")+" · "+(row.status||"Queued"),moduleId:"dispatch",context:{companyId:globalManufacturingData.purchaseOrders.find(po=>po.id===row.poId)?.companyId,poId:row.poId,poLineId:row.poLineId,componentId:row.componentId,vendorId:row.vendorId},icon:Truck})),
    ...globalManufacturingData.paymentTransactions.filter(row=>!row.deletedAt&&[row.reference,row.notes,row.amount,row.paidAt,globalManufacturingData.purchaseOrders.find(po=>po.id===row.poId)?.number,globalManufacturingData.components.find(component=>component.id===row.componentId)?.partNumber,globalManufacturingData.vendors.find(vendor=>vendor.id===row.vendorId)?.company].join(" ").toLowerCase().includes(normalizedGlobalQuery)).map(row=>({id:row.id,title:row.reference||"Payment "+row.id,subtitle:"Costing & Payment · ₹"+Number(row.amount||0).toLocaleString("en-IN"),moduleId:"costing",context:{poId:row.poId,poLineId:row.poLineId,componentId:row.componentId,operationId:row.operationId,vendorId:row.vendorId},icon:CircleDollarSign})),
    ...globalManufacturingData.inspectionMeasurements.filter(row=>!row.deletedAt&&[row.characteristic,row.result,row.unit,row.notes,row.measuredValue,row.inspectedAt,globalManufacturingData.purchaseOrders.find(po=>po.id===row.poId)?.number,globalManufacturingData.components.find(component=>component.id===row.componentId)?.partNumber].join(" ").toLowerCase().includes(normalizedGlobalQuery)).map(row=>({id:row.id,title:row.characteristic,subtitle:"Quality Inspection · "+row.result+" · "+row.measuredValue+" "+row.unit,moduleId:"quality",context:{poId:row.poId,poLineId:row.poLineId,componentId:row.componentId,operationId:row.operationId},icon:ClipboardCheck})),
    ...globalManufacturingData.materialProcessLinks.filter(row=>!row.deletedAt&&[row.flowType,row.placement,row.notes,globalManufacturingData.materials.find(material=>material.id===row.materialId)?.code,globalManufacturingData.materials.find(material=>material.id===row.materialId)?.name,globalManufacturingData.operations.find(operation=>operation.id===row.operationId)?.name,globalManufacturingData.purchaseOrders.find(po=>po.id===row.poId)?.number].join(" ").toLowerCase().includes(normalizedGlobalQuery)).map(row=>({id:row.id,title:(globalManufacturingData.materials.find(material=>material.id===row.materialId)?.code||"Material")+" · "+row.flowType,subtitle:"Material → Process · "+(globalManufacturingData.operations.find(operation=>operation.id===row.operationId)?.name||"Operation"),moduleId:"inventory",context:{poId:row.poId,poLineId:row.poLineId,componentId:row.componentId,operationId:row.operationId,subtab:"process-links",searchText:row.id},icon:Boxes})),
    ...globalManufacturingData.inventoryTransactions.filter(row=>!row.deletedAt&&[row.reference,row.notes,row.transactionType,row.direction,row.quantity,row.occurredAt,globalManufacturingData.purchaseOrders.find(po=>po.id===row.poId)?.number,globalManufacturingData.components.find(component=>component.id===row.itemId)?.partNumber,globalManufacturingData.materials.find(material=>material.id===row.itemId)?.code].join(" ").toLowerCase().includes(normalizedGlobalQuery)).map(row=>({id:row.id,title:row.reference||row.transactionType,subtitle:"Stock Ledger · "+row.quantity+" "+(row.itemType==="material"?"material":"component")+" units · "+row.occurredAt,moduleId:"inventory",context:{companyId:row.companyId,poId:row.poId,poLineId:row.poLineId,componentId:row.itemType==="component"?row.itemId:undefined,materialId:row.itemType==="material"?row.itemId:undefined,subtab:"stock",searchText:row.id},icon:Boxes})),
    ...globalManufacturingData.contactProfiles.filter(row=>!row.deletedAt&&[row.name,row.role,row.group,row.phone,row.whatsapp,row.email,row.address,row.history,globalManufacturingData.companies.find(company=>company.id===row.linkedId)?.name,globalManufacturingData.customers.find(customer=>customer.id===row.linkedId)?.displayName,globalManufacturingData.customers.find(customer=>customer.id===row.linkedId)?.legalName,globalManufacturingData.vendors.find(vendor=>vendor.id===row.linkedId)?.company].join(" ").toLowerCase().includes(normalizedGlobalQuery)).map(row=>({id:row.id,title:row.name,subtitle:"Contact 360 · "+(row.linkedType==="company"?(globalManufacturingData.companies.find(company=>company.id===row.linkedId)?.name||"Company"):row.linkedType==="customer"?(globalManufacturingData.customers.find(customer=>customer.id===row.linkedId)?.displayName||globalManufacturingData.customers.find(customer=>customer.id===row.linkedId)?.legalName||"Customer"):row.linkedType==="vendor"?(globalManufacturingData.vendors.find(vendor=>vendor.id===row.linkedId)?.company||"Vendor"):"Unassigned"),moduleId:"contact360",context:{searchText:row.name},icon:Users})),
    ...globalManufacturingData.componentParts.filter(row=>!row.deletedAt&&[row.partNumber,row.name,row.revision,row.drawingReference,row.notes,globalManufacturingData.components.find(component=>component.id===row.componentId)?.partNumber,globalManufacturingData.components.find(component=>component.id===row.componentId)?.name].join(" ").toLowerCase().includes(normalizedGlobalQuery)).map(row=>({id:row.id,title:row.partNumber+" · "+row.name,subtitle:"Component Directory · sub-part of "+(globalManufacturingData.components.find(component=>component.id===row.componentId)?.partNumber||"Component"),moduleId:"components",context:{companyId:row.companyId||globalManufacturingData.components.find(component=>component.id===row.componentId)?.companyId,componentId:row.componentId},icon:Box})),
    ...globalManufacturingData.materialCostEntries.filter(row=>!row.deletedAt&&[row.partNumber,row.partName,row.materialName,row.materialGrade,row.materialRate,row.materialCost,row.cuttingType,row.cuttingBasis,row.poReference,row.notes,globalManufacturingData.materials.find(material=>material.id===row.materialId)?.code,globalManufacturingData.purchaseOrders.find(po=>po.id===row.poId)?.number].join(" ").toLowerCase().includes(normalizedGlobalQuery)).map(row=>({id:row.id,title:row.materialName+" · "+row.materialGrade,subtitle:"Material cost allocation · "+row.partNumber,moduleId:"inventory",context:{companyId:row.companyId,poId:row.poId,poLineId:row.poLineId,componentId:row.componentId,materialId:row.materialId,subtab:"materials",searchText:globalManufacturingData.materials.find(material=>material.id===row.materialId)?.code||row.materialName},icon:Boxes})),
    ...globalManufacturingData.routeRelationships.filter(row=>!row.deletedAt&&[row.relationshipType,row.label,row.condition,row.notes,globalManufacturingData.operations.find(operation=>operation.id===row.fromOperationId)?.name,globalManufacturingData.operations.find(operation=>operation.id===row.toOperationId)?.name,globalManufacturingData.purchaseOrders.find(po=>po.id===row.poId)?.number,globalManufacturingData.components.find(component=>component.id===row.componentId)?.partNumber].join(" ").toLowerCase().includes(normalizedGlobalQuery)).map(row=>({id:row.id,title:row.label||row.relationshipType,subtitle:"Route Flow relationship · "+(globalManufacturingData.operations.find(operation=>operation.id===row.fromOperationId)?.name||"Operation")+" → "+(globalManufacturingData.operations.find(operation=>operation.id===row.toOperationId)?.name||"Operation"),moduleId:"route-flow",context:{companyId:globalManufacturingData.purchaseOrders.find(po=>po.id===row.poId)?.companyId,poId:row.poId,poLineId:row.poLineId,componentId:row.componentId},icon:GitBranch}))
  ].slice(0, 24) : [];
  const globalVendorResults = normalizedGlobalQuery ? globalVendorContacts.filter((contact) => {
    const masterText = (contact.company + " " + contact.contact + " " + contact.role + " " + contact.phone + " " + contact.email + " " + contact.processes + " " + contact.notes).toLowerCase();
    const linkedText = globalContactProfiles.filter(profile => profile.linkedType === "vendor" && profile.linkedId === contact.id)
      .map(profile => [profile.name, profile.role, profile.group, profile.phone, profile.whatsapp, profile.email, profile.address, profile.history].join(" ")).join(" ").toLowerCase();
    return masterText.includes(normalizedGlobalQuery) || linkedText.includes(normalizedGlobalQuery);
  }).slice(0, 8) : [];

  const filteredModules = useMemo(() => modules.filter((item) => {
    const matchesDomain = domain === "All domains" || item.group === domain;
    const text = (item.title + " " + item.description + " " + item.group).toLowerCase();
    return matchesDomain && text.includes(query.toLowerCase().trim());
  }), [domain, query]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((value) => !value);
        setModuleExplorerOpen(false);
      }
      if (event.key === "Escape") {
        setCommandOpen(false);
        setModuleExplorerOpen(false);
        setMobileNavOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const selectModule = (id: string, context?: LinkedNavigationContext) => {
    try {
      const nextContext = context ?? {};
      const current = window.history.state as { aximachWorkspace?: boolean; moduleId?: string; context?: LinkedNavigationContext } | null;
      if (!current?.aximachWorkspace || current.moduleId !== id || JSON.stringify(current.context ?? {}) !== JSON.stringify(nextContext)) {
        window.history.pushState(
          { aximachWorkspace: true, moduleId: id, context: nextContext },
          "",
          window.location.href
        );
      }
    } catch {
      // Module selection must continue even when a host WebView disallows history writes.
    }
    // Route Flow is a drill-down workspace. Return to the module and saved
    // context that opened it, rather than sending every exit to the separate
    // 3D Command Centre. This keeps the Dashboard Atlas return path intact.
    if (id === "route-flow" && activeModuleId !== "route-flow") {
      setRouteFlowReturnTarget({ moduleId: activeModuleId, context: moduleContext });
    }
    // The workspace shell uses a fixed, independently scrolling main region on phones.
    // Reset it on every module switch so the next page always opens at its title/top.
    const pageContent = document.querySelector<HTMLElement>("main.page-content");
    if (pageContent) pageContent.scrollTop = 0;
    window.scrollTo(0, 0);
    setLandscapeCanvasOpen(false);
    setOrientationLockUnavailable(false);
    setModuleContext(context ?? {});
    setActiveModuleId(id);
    setModuleExplorerOpen(false);
    setMobileNavOpen(false);
    setCommandOpen(false);
    setQuery("");
    setNotice("");
  };

  const returnFromRouteFlow = () => {
    const target = routeFlowReturnTarget || { moduleId: "command-centre", context: {} as LinkedNavigationContext };
    // Route Flow is a drill-down from the Dashboard. Return to its Overview
    // instead of remounting the previously selected Shop Floor/other local view.
    // Preserve every other dashboard preference and all manufacturing records.
    if (target.moduleId === "dashboard") {
      const preferenceKey = "aximach.dashboard.experience.v2";
      try {
        const stored = window.localStorage.getItem(preferenceKey);
        const parsed = stored ? JSON.parse(stored) : {};
        const preferences = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
        window.localStorage.setItem(preferenceKey, JSON.stringify({ ...preferences, view: "command" }));
      } catch {
        try { window.localStorage.setItem(preferenceKey, JSON.stringify({ view: "command" })); } catch { /* storage may be unavailable */ }
      }
    }
    selectModule(target.moduleId,target.context);
  };

  // Native document capture runs before React's delegated handlers. Android WebView
  // accessibility taps can bypass child React click handlers after a scrolled drawer.
  useEffect(() => {
    const findModuleButton = (event: Event): HTMLButtonElement | null => {
      const rawTarget = event.target;
      const target = rawTarget instanceof Element
        ? rawTarget
        : rawTarget instanceof Node ? rawTarget.parentElement : null;
      return target?.closest<HTMLButtonElement>("#aximach-navigation button[data-module-id]") ?? null;
    };
    const onTouchStart = (event: TouchEvent) => {
      const button = findModuleButton(event);
      const touch = event.touches[0];
      const moduleId = button?.dataset.moduleId;
      // Clear a previous compatibility-click guard on every new physical touch,
      // including touches outside the drawer.
      navTouchHandledRef.current = null;
      if (!moduleId || !touch || event.touches.length !== 1) {
        navTouchStartRef.current = null;
        return;
      }
      navTouchStartRef.current = { moduleId, x: touch.clientX, y: touch.clientY };
      console.info("[AXIMACH_NAV] touchstart", moduleId);
    };
    const onTouchEnd = (event: TouchEvent) => {
      const start = navTouchStartRef.current;
      navTouchStartRef.current = null;
      const button = findModuleButton(event);
      const touch = event.changedTouches[0];
      const moduleId = button?.dataset.moduleId;
      if (!start || !moduleId || start.moduleId !== moduleId || !touch) {
        console.info("[AXIMACH_NAV] touchend-unmatched", moduleId || "none");
        return;
      }
      const movement = Math.hypot(touch.clientX - start.x, touch.clientY - start.y);
      console.info("[AXIMACH_NAV] touchend", moduleId, "movement", movement);
      if (movement <= 14) {
        // Changing the React tree closes the drawer before Android WebView emits
        // its compatibility click. Cancel the touch default and keep a same-point
        // guard so that click cannot land on a control in the newly opened page.
        event.preventDefault();
        event.stopPropagation();
        navTouchHandledRef.current = {
          moduleId,
          x: touch.clientX,
          y: touch.clientY,
          timestamp: Date.now()
        };
        console.info("[AXIMACH_NAV] touchend-selected", moduleId, "movement", movement, "defaultPrevented", event.defaultPrevented);
        selectModule(moduleId);
      }
    };
    const onClick = (event: MouseEvent) => {
      const handledTouch = navTouchHandledRef.current;
      if (handledTouch) {
        const age = Date.now() - handledTouch.timestamp;
        const distance = Math.hypot(event.clientX - handledTouch.x, event.clientY - handledTouch.y);
        if (age >= 0 && age <= 650 && distance <= 32) {
          navTouchHandledRef.current = null;
          event.preventDefault();
          event.stopPropagation();
          event.stopImmediatePropagation();
          console.info("[AXIMACH_NAV] touch-click-suppressed", handledTouch.moduleId, "age", age, "distance", distance);
          return;
        }
        if (age > 650 || distance > 32) navTouchHandledRef.current = null;
      }
      const button = findModuleButton(event);
      const moduleId = button?.dataset.moduleId;
      if (!moduleId) return;
      console.info("[AXIMACH_NAV] native-click", moduleId);
      selectModule(moduleId);
    };
    const onTouchCancel = () => { navTouchStartRef.current = null; };
    document.addEventListener("touchstart", onTouchStart, true);
    document.addEventListener("touchend", onTouchEnd, { capture: true, passive: false });
    document.addEventListener("touchcancel", onTouchCancel, true);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("touchstart", onTouchStart, true);
      document.removeEventListener("touchend", onTouchEnd, true);
      document.removeEventListener("touchcancel", onTouchCancel, true);
      document.removeEventListener("click", onClick, true);
    };
  }, [activeModuleId, mobileNavOpen, moduleContext]);

  const openModuleExplorer = () => {
    setQuery("");
    setDomain("All domains");
    setModuleExplorerOpen(true);
    setMobileNavOpen(false);
    setCommandOpen(false);
  };

  const runCommand = () => {
    const prompt = aiPrompt.trim();
    if (!prompt) return;
    const lower = prompt.toLowerCase();
    if (lower.includes("delay") || lower.includes("late")) {
      setAiResponse("No connected production schedule is available to analyse yet. Add a real PO, component and route first; no delivery promise has been inferred.");
    } else if (lower.includes("vendor") || lower.includes("supplier")) {
      setAiResponse("No vendor recommendation is generated until vendor capability, quotations, lead times and recorded quality history are available.");
    } else if (lower.includes("cost") || lower.includes("profit")) {
      setAiResponse("Use the linked Costing workspace to record material, process quotations, transport, actual rates, rejects, overhead and tax for a selected component.");
    } else if (lower.includes("quality") || lower.includes("inspection")) {
      setAiResponse("Quality recommendations are not connected to a live inspection record yet. No release or production action has been executed.");
    } else {
      setAiResponse("AXIMACH AI analysis is not connected to an inference service yet. This screen will not invent live facts or execute a business action.");
    }
    setNotice("AI service not connected. No live business data was queried and no action was executed.");
  };

  return (
    <div className="app-shell" data-theme={resolvedTheme.appearance} style={resolvedTheme.cssVariables as CSSProperties} data-landscape-canvas-open={landscapeCanvasOpen ? "true" : "false"} data-phone-viewport={isTouchViewport ? "true" : "false"}>
      <header className="command-deck">
        <button className="brand-lockup" onClick={() => selectModule("dashboard")} title="AXIMACH — Manufacturing OS">
          <span className="brand-symbol" aria-hidden="true"><img src="./aximach-mark.svg" alt="" width="39" height="39" /></span>
          <span className="brand-copy"><strong>AXIMACH</strong>{" "}<small>Manufacturing OS</small></span>
        </button>

        <button type="button" className="mobile-nav-trigger" aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"} aria-controls="aximach-navigation" aria-expanded={mobileNavOpen} onClick={() => setMobileNavOpen(value => !value)}><Menu size={19} /></button>
        <div className="deck-divider" />
        <button className="factory-switcher" onClick={() => selectModule("dashboard")} aria-label="Open main dashboard">
          <Gauge size={16} /><span>Dashboard</span>
        </button>
        <button className="factory-switcher" onClick={() => selectModule("command-centre")} aria-label="Open 3D command centre">
          <Command size={16} /><span>3D Command Centre</span>
        </button>

        <div className="deck-spacer" />
        <button className="command-search" onClick={() => { setCommandOpen(true); setModuleExplorerOpen(false); }}>
          <Search size={17} /><span>Search modules, jobs, vendors…</span><kbd>⌘ K</kbd>
        </button>
        <button className="deck-action" onClick={openModuleExplorer}><LayoutGrid size={17} /><span>Modules</span><b>{modules.length}</b></button>
        <button className="deck-action" onClick={() => setIconStudioOpen(true)}><Sparkles size={16}/><span>Logo Studio</span></button>
        {needsLandscapeOrientation && isTouchViewport && <button type="button" className="ax-orientation-toggle" aria-pressed={landscapeCanvasOpen} aria-label={landscapeCanvasOpen ? "Return to portrait layout" : "Open landscape canvas"} title={landscapeCanvasOpen ? "Return to portrait layout" : "Open landscape canvas"} onClick={() => void toggleLandscapeCanvas()}><RotateCcw size={15}/><span>{landscapeCanvasOpen ? "Portrait" : "Landscape"}</span></button>}
        <button className="deck-icon alert-trigger" aria-label="Notifications" onClick={() => setNotice("AXIMACH shows alerts only when actual operation, quality or delivery records produce them.")}><Bell size={18} /><i /></button>
        <button className="profile-trigger" onClick={() => setNotice("Profile and role management are not connected in this prototype.")}><span className="profile-mark">AX</span><span className="profile-name">Workspace</span><ChevronDown size={13} /></button>
      </header>

      <main className="page-content" data-active-module={activeModuleId} aria-label={`AXIMACH workspace: ${activeModuleTitle}`}>
        {activeModuleId !== "dashboard" && activeModuleId !== "command-centre" && <div className="ax-workspace-backbar"><button type="button" onClick={() => { if (window.history.state?.aximachWorkspace && window.history.length > 1) window.history.back(); else selectModule("command-centre"); }} aria-label="Go back to previous module"><ChevronLeft size={17}/><span>Back</span></button><span>{activeModuleTitle}</span></div>}
        {needsLandscapeOrientation && landscapeCanvasOpen && orientationLockUnavailable && <div className="ax-orientation-fallback" role="status">
          <span>Automatic rotation is unavailable. Enable auto-rotate and turn your device sideways; portrait remains available.</span>
          <button type="button" className="button-quiet compact-button" onClick={() => void retryDeviceOrientation()}>Retry</button>
        </div>}
        <Suspense fallback={activeModuleId === "dashboard" ? <div className="axdash-loading-skeleton" role="status" aria-label="Loading manufacturing dashboard"><span className="axdash-skeleton-line axdash-skeleton-title"/><span className="axdash-skeleton-line axdash-skeleton-tabs"/><div className="axdash-skeleton-metrics"><i/><i/><i/><i/></div><div className="axdash-skeleton-panels"><i/><i/></div><span className="axdash-skeleton-live">Preparing your manufacturing overview…</span></div> : <div className="workspace-loading-state" role="status"><span className="workspace-loading-spinner" /> Loading AXIMACH workspace…</div>}>
        {activeModuleId === "settings" ? (
          <SettingsWorkspace
            themeLabel={THEME_PRESETS.find(item => item.id === activeThemePreference.preset)?.label ?? activeThemePreference.preset}
            designStyleId={activeThemePreference.designStyle ?? "industrial-engineering"}
            onOpenThemeStudio={openThemeStudio}
          />
        ) : activeModuleId === "dashboard" ? (
          <DashboardWorkspace onSelectModule={selectModule} onOpenModules={openModuleExplorer} moduleCount={modules.length} designStyleId={activeThemePreference.designStyle ?? "industrial-engineering"} />
        ) : activeModuleId === "command-centre" ? (
          <CommandCentre
            activeModule={activeModule}
            aiPrompt={aiPrompt}
            aiResponse={aiResponse}
            notice={notice}
            onAiPromptChange={setAiPrompt}
            onRunCommand={runCommand}
            onNotice={setNotice}
            onSelectModule={selectModule}
            onOpenModules={openModuleExplorer}
          />
        ) : activeModuleId === "manufacturing-universe" ? (
          <ManufacturingUniverseWorkspace initialContext={moduleContext} onBack={() => selectModule("command-centre")} onNotice={setNotice} notice={notice} onSelectModule={selectModule} />
        ) : activeModuleId === "route-flow" ? (
          <RouteFlowWorkspace initialContext={moduleContext} onBack={returnFromRouteFlow} onNotice={setNotice} notice={notice} onSelectModule={selectModule} />
        ) : activeModuleId === "process-map" ? (
          <LinkedProcessWorkspace initialContext={moduleContext} onBack={() => selectModule("command-centre")} onNotice={setNotice} notice={notice} onSelectModule={selectModule} onOpenIconStudio={(processDefinitionId)=>{setIconStudioTarget(processDefinitionId?{targetType:"process",targetRecordId:processDefinitionId}:null);setIconStudioOpen(true);}} onScheduleVendor={(vendorId,operationId,processName)=>{const vendor=globalVendorContacts.find(item=>item.id===vendorId);if(vendor)openVendorFollowUp(vendor,operationId,processName);else selectModule("vendors");}} />
        ) : activeModuleId === "customers" ? (
          <CustomerDirectoryWorkspace onBack={() => selectModule("command-centre")} onNotice={setNotice} notice={notice} />
        ) : activeModuleId === "companies" || activeModuleId === "purchasing" || activeModuleId === "components" ? (
          <ManufacturingMasterWorkspace navigationContext={moduleContext} moduleId={activeModuleId} onBack={() => selectModule("command-centre")} onNotice={setNotice} notice={notice} onSelectModule={selectModule} onOpenIconStudio={(componentId)=>{setIconStudioTarget(componentId?{targetType:"component",targetRecordId:componentId}:null);setIconStudioOpen(true);}} />
        ) : activeModuleId === "inventory" ? (
          <InventoryWorkspace initialContext={moduleContext} onBack={() => selectModule("command-centre")} onNotice={setNotice} notice={notice} onSelectModule={selectModule} />
        ) : activeModuleId === "costing" ? (
          <LinkedCostingWorkspace initialContext={moduleContext} onBack={() => selectModule("command-centre")} onNotice={setNotice} notice={notice} onSelectModule={selectModule} />
        ) : activeModuleId === "process-master" || activeModuleId === "planned-cost" ? (
          <SpecializedDirectoryWorkspace moduleId={activeModuleId} initialContext={moduleContext} onBack={() => selectModule("command-centre")} onNotice={setNotice} notice={notice} onOpenIconStudio={(processDefinitionId)=>{setIconStudioTarget(processDefinitionId?{targetType:"process",targetRecordId:processDefinitionId}:null);setIconStudioOpen(true);}} />
        ) : activeModuleId === "transport-master" ? (
          <TransportDirectoryWorkspace initialContext={moduleContext} onBack={() => selectModule("command-centre")} onNotice={setNotice} notice={notice} onSelectModule={selectModule} onOpenContact360={vendorId=>{setContactVendorSeed(vendorId);selectModule("contact360");}} />
        ) : activeModuleId === "reports" ? (
          <ReportsAnalyticsWorkspace onBack={() => selectModule("command-centre")} onNotice={setNotice} notice={notice} onSelectModule={selectModule} />
        ) : activeModuleId === "ai-insights" ? (
          <AIInsightsWorkspace onBack={() => selectModule("command-centre")} onNotice={setNotice} notice={notice} onSelectModule={selectModule} />
        ) : activeModuleId === "export" ? (
          <DataExchangeWorkspace onBack={() => selectModule("command-centre")} onNotice={setNotice} notice={notice} onSelectModule={selectModule} />
        ) : activeModuleId === "production" ? (
          <ProductionPlanWorkspace initialContext={moduleContext} onBack={() => selectModule("command-centre")} onNotice={setNotice} notice={notice} onSelectModule={selectModule} />
        ) : activeModuleId === "dispatch" ? (
          <TransportDispatchWorkspace initialContext={moduleContext} onBack={() => selectModule("command-centre")} onNotice={setNotice} notice={notice} onSelectModule={selectModule} />
        ) : activeModuleId === "quality" ? (
          <QualityInspectionWorkspace initialContext={moduleContext} onBack={() => selectModule("command-centre")} onNotice={setNotice} notice={notice} onSelectModule={selectModule} />
        ) : activeModuleId === "contact360" ? (
          <Contact360Workspace onBack={() => selectModule(moduleContext.returnTo === "companies" ? "companies" : "command-centre", moduleContext.returnTo === "companies" ? { companyId: moduleContext.companyId } : undefined)} onNotice={setNotice} notice={notice} onSelectModule={selectModule} initialVendorId={moduleContext.vendorId||contactVendorSeed} initialCompanyId={moduleContext.companyId} initialSearch={moduleContext.searchText} onInitialVendorConsumed={()=>setContactVendorSeed("")} onScheduleContact={openContactFollowUp} />
        ) : activeModuleId === "vendor-capability" ? (
          <VendorNetworkWorkspace onBack={() => selectModule("command-centre")} onNotice={setNotice} notice={notice} onSelectModule={selectModule} />
        ) : activeModuleId === "vendors" ? (
          <VendorWorkspace initialSearch={vendorSearchJump} initialVendorId={moduleContext.vendorId} onBack={() => selectModule("command-centre")} onNotice={setNotice} notice={notice} onSelectModule={selectModule} onScheduleVendor={openVendorFollowUp} onAddContactForVendor={vendorId=>{setContactVendorSeed(vendorId);selectModule("contact360");}} />
        ) : activeModuleId === "communications" ? (
          <FollowUpWorkspace onBack={() => selectModule("command-centre")} onNotice={setNotice} notice={notice} initialRecipient={followUpSeed} />
        ) : activeModuleId === "integrations" ? (
          <IntegrationHubWorkspace onBack={() => selectModule("command-centre")} onNotice={setNotice} notice={notice} initialContext={moduleContext} />
        ) : (
          <ModuleWorkspace module={activeModule} onBack={() => selectModule("command-centre")} onNotice={setNotice} onOpenModules={openModuleExplorer} onSelectModule={selectModule} />
        )}
        </Suspense>
      </main>

      {activeModuleId !== "dashboard" && activeModuleId !== "command-centre" && activeModuleId !== "settings" && !needsLandscapeOrientation && (
        <FollowUpAssignmentsLauncher
          moduleId={activeModuleId}
          moduleTitle={activeModuleId === "process-map" ? "Process Plan" : activeModule.title}
          onNotice={setNotice}
          onSelectModule={selectModule}
        />
      )}

      {mobileNavOpen && <button type="button" className="mobile-nav-backdrop" aria-label="Close navigation menu" onClick={()=>setMobileNavOpen(false)}/>}
      <nav id="aximach-navigation" className={`command-rail${mobileNavOpen ? " mobile-nav-open" : ""}`} aria-label="AXIMACH navigation">
        <div className="rail-section-label">COMMAND CENTRES</div>
        <button title="Main Dashboard" className={activeModuleId === "dashboard" ? "rail-active" : ""} onClick={() => selectModule("dashboard")}><Gauge size={16} /><span>Main Dashboard</span></button>
        <button title="3D Command Centre" className={activeModuleId === "command-centre" ? "rail-active" : ""} onClick={() => selectModule("command-centre")}><Command size={16} /><span>3D Command Centre</span></button>
        <div className="rail-section-label">ALL MODULES</div>
        {modules.map((item) => { const ItemIcon = item.icon; return <button key={item.id} type="button" title={item.title} data-module-id={item.id} aria-current={activeModuleId === item.id ? "page" : undefined} className={activeModuleId === item.id ? "rail-active" : ""}><ItemIcon size={16} /><span>{item.title}</span></button>; })}
        <div className="rail-section-label">WORKSPACE TOOLS</div>
        <button title="Logo Studio" onClick={() => { setIconStudioOpen(true); setMobileNavOpen(false); }}><Sparkles size={16}/><span>Logo Studio</span></button>
        <button className="rail-all" onClick={openModuleExplorer}><LayoutGrid size={16} /><span>Module explorer</span></button>
        <div className="rail-section-label">SYSTEM</div>
        <button type="button" title="Settings" data-module-id="settings" aria-current={activeModuleId === "settings" ? "page" : undefined} className={activeModuleId === "settings" ? "rail-active" : ""}><Settings2 size={16}/><span>Settings</span></button>
      </nav>

      <AnimatePresence initial={false}>
      {moduleExplorerOpen && (
        <motion.div className="overlay-shell"
          initial={moduleOverlayMotion.initial} animate={moduleOverlayMotion.animate}
          exit={moduleOverlayMotion.exit} transition={moduleOverlayMotion.transition}
          onMouseDown={(event) => { if (event.target === event.currentTarget) setModuleExplorerOpen(false); }}>
          <motion.section className="module-universe" role="dialog" aria-modal="true" aria-labelledby="universe-title"
            initial={moduleDialogMotion.initial} animate={moduleDialogMotion.animate}
            exit={moduleDialogMotion.exit} transition={moduleDialogMotion.transition}>
            <div className="universe-header">
              <div>
                <div className="eyebrow"><span className="eyebrow-mark" /> AXIMACH NAVIGATION SYSTEM</div>
                <h2 id="universe-title">Module universe<span>.</span></h2>
                <p>Every domain, one connected manufacturing workspace.</p>
              </div>
              <button className="close-round" onClick={() => setModuleExplorerOpen(false)} aria-label="Close module universe"><X size={19} /></button>
            </div>
            <div className="universe-tools">
              <label className="universe-search"><Search size={18} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find any module or capability…" /><kbd>{modules.length} MODULES</kbd></label>
              <div className="domain-filters" aria-label="Filter modules by domain">
                {groupOptions.map((option) => <button key={option} className={domain === option ? "domain-active" : ""} onClick={() => setDomain(option)}>{option}</button>)}
              </div>
            </div>
            <div className="universe-grid">
              {filteredModules.map((item, index) => {
                const Icon = item.icon;
                return (
                  <button key={item.id} className="universe-card" onClick={() => selectModule(item.id)}>
                    <span className="universe-card-index">{String(modules.indexOf(item) + 3).padStart(2, "0")}</span>
                    <span className="universe-icon"><Icon size={20} strokeWidth={1.7} /></span>
                    <span className="universe-card-copy"><strong>{item.title}</strong><small>{item.description}</small></span>
                    <ArrowUpRight size={16} className="universe-arrow" />
                  </button>
                );
              })}
              {filteredModules.length === 0 && <div className="no-modules"><Search size={24} /><strong>No modules found</strong><span>Try another search or choose a different domain.</span><button onClick={() => { setQuery(""); setDomain("All domains"); }}>Clear filters</button></div>}
            </div>
            <div className="universe-footer"><span><LayoutGrid size={14} /> {filteredModules.length} of {modules.length} modules</span><span>Tip: press <kbd>Ctrl/⌘ K</kbd> to search from anywhere</span></div>
          </motion.section>
        </motion.div>
      )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
      {commandOpen && (
        <motion.div className="overlay-shell command-overlay"
          initial={moduleOverlayMotion.initial} animate={moduleOverlayMotion.animate}
          exit={moduleOverlayMotion.exit} transition={moduleOverlayMotion.transition}
          onMouseDown={(event) => { if (event.target === event.currentTarget) setCommandOpen(false); }}>
          <motion.section className="command-palette" role="dialog" aria-modal="true" aria-label="Command search" aria-describedby="command-palette-help"
            initial={commandPaletteMotion.initial} animate={commandPaletteMotion.animate}
            exit={commandPaletteMotion.exit} transition={commandPaletteMotion.transition}
            onKeyDown={(event) => {
              const options = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>(".palette-results button:not(:disabled)"));
              if (!options.length) return;
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                const activeIndex = options.indexOf(document.activeElement as HTMLButtonElement);
                const delta = event.key === "ArrowDown" ? 1 : -1;
                const nextIndex = activeIndex < 0 ? (delta > 0 ? 0 : options.length - 1) : (activeIndex + delta + options.length) % options.length;
                event.preventDefault();
                options[nextIndex].focus();
              } else if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
                event.preventDefault();
                options[0].click();
              }
            }}>
            <div className="palette-search"><Command size={19} /><input autoFocus aria-label="Search AXIMACH modules and records" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search modules, vendors, contacts, jobs, references…" /><button className="close-round compact" onClick={() => setCommandOpen(false)} aria-label="Close search"><X size={17} /></button></div>
            {normalizedGlobalQuery && <>
              <div className="palette-label">MANUFACTURING RECORDS · LIVE MASTER DATA</div>
              <div className="palette-results">{globalManufacturingResults.map((record) => { const Icon = record.icon; return <button key={record.moduleId+":"+record.id} onClick={() => selectModule(record.moduleId,record.context)}><span className="palette-icon"><Icon size={17}/></span><span><strong>{record.title}</strong><small>{record.subtitle}</small></span><ArrowUpRight size={15}/></button>; })}{globalManufacturingResults.length===0&&<div className="palette-empty">No manufacturing master or operational record matches.</div>}</div>
              <div className="palette-label">VENDOR NAMES & CONTACTS</div><div className="palette-results">{globalVendorResults.map((contact) => { const linked = globalContactProfiles.find(profile => profile.linkedType === "vendor" && profile.linkedId === contact.id && [profile.name, profile.role, profile.group, profile.phone, profile.whatsapp, profile.email, profile.address, profile.history].join(" ").toLowerCase().includes(normalizedGlobalQuery)); return <button key={contact.id} onClick={() => { setVendorSearchJump(contact.company + " " + contact.contact + (linked ? " " + linked.name + " " + (linked.group || "") : "")); selectModule("vendors"); }}><span className="palette-icon"><Users size={17}/></span><span><strong>{contact.company}</strong><small>{linked ? linked.name + " · " + (linked.group || linked.role || "Additional contact") : contact.contact + " · " + (contact.phone || contact.email || "Contact details not added")}</small></span><ArrowUpRight size={15}/></button>; })}{globalVendorResults.length === 0 && <div className="palette-empty">No vendor/contact matches.</div>}</div>
              <div className="palette-label">SAVED RECORDS ACROSS MODULES</div><div className="palette-results">{globalRecordResults.map((record) => { const target = modules.find((item) => item.id === record.moduleId); const Icon = target?.icon ?? Box; return <button key={record.moduleId + ":" + record.id} onClick={() => selectModule(record.moduleId)}><span className="palette-icon"><Icon size={17}/></span><span><strong>{record.title}</strong><small>{target?.title || record.moduleId} · {record.reference || record.status}</small></span><ArrowUpRight size={15}/></button>; })}{globalRecordResults.length === 0 && <div className="palette-empty">No saved record matches yet.</div>}</div>
            </>}
            <div className="palette-label">MODULES & WORKSPACES</div>
            <div className="palette-results">
              <button onClick={() => selectModule("settings")}><span className="palette-icon"><Settings2 size={17}/></span><span><strong>Settings</strong><small>Appearance, workspace, dashboard, 3D and motion preferences</small></span><ArrowUpRight size={15}/></button>
            </div>
            <div className="palette-results">
              {modules.filter((item) => (item.title + " " + item.group + " " + item.description).toLowerCase().includes(query.toLowerCase().trim())).slice(0, 10).map((item) => {
                const Icon = item.icon;
                return <button key={item.id} onClick={() => selectModule(item.id)}><span className="palette-icon"><Icon size={17} /></span><span><strong>{item.title}</strong><small>{item.group}</small></span><ArrowUpRight size={15} /></button>;
              })}
              {modules.filter((item) => (item.title + " " + item.group + " " + item.description).toLowerCase().includes(query.toLowerCase().trim())).length === 0 && <div className="palette-empty">No matching module. Try “quality”, “cost” or “process”.</div>}
            </div>
            <div className="palette-footer" id="command-palette-help"><span><kbd>↑</kbd> <kbd>↓</kbd> Navigate</span><span><kbd>↵</kbd> Open</span><span><kbd>Esc</kbd> Close</span></div>
          </motion.section>
        </motion.div>
      )}
      </AnimatePresence>

      <ThemeStudio open={themeStudioOpen} preference={themeDraft??themePreference} systemDark={systemDark} onChange={setThemeDraft} onApply={applyTheme} onCancel={cancelThemePreview} onReset={resetThemeColours} />

      <Suspense fallback={<div className="workspace-loading-state" role="status">Loading Icon Studio…</div>}><IconStudio open={iconStudioOpen} initialTarget={iconStudioTarget} onClose={() => {setIconStudioOpen(false);setIconStudioTarget(null);}} /></Suspense>

      <footer className="global-footer"><span>AXIMACH <b>PRECISION · FLOW · INTELLIGENCE</b></span><span>Master records · server sync status shown in each workspace</span></footer>
    </div>
  );
}

function CommandCentre(props: {
  activeModule: ModuleItem; aiPrompt: string; aiResponse: string; notice: string;
  onAiPromptChange: (value: string) => void; onRunCommand: () => void; onNotice: (value: string) => void;
  onSelectModule: (id: string) => void; onOpenModules: () => void;
}) {
  const { aiPrompt, aiResponse, notice, onAiPromptChange, onRunCommand, onNotice, onSelectModule, onOpenModules } = props;
  const { data: actualData } = useManufacturingData();
  return (
    <div className="command-centre-workspace" data-testid="command-centre-workspace">
      {notice && <div className="notice-banner"><ShieldCheck size={16} /><span>{notice}</span><button onClick={() => onNotice("")} aria-label="Dismiss notice"><X size={15} /></button></div>}
      <section className="hero-command">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-mark" /> 3D COMMAND CENTRE / 02</div>
          <h1>Your whole shop.<br /><em>One operating view.</em></h1>
          <p>Move between production planning, process routes, quality, costing and supplier workflows. Each module opens its saved AXIMACH records.</p>
          <div className="hero-actions"><button className="button-primary" onClick={() => onSelectModule("process-map")}><Workflow size={17} /> Open process universe <ArrowRight size={15} /></button><button className="button-quiet" onClick={onOpenModules}><LayoutGrid size={16} /> Explore all {modules.length} modules</button></div>
        </div>
        <div className="hero-graphic axim-hero-graphic" aria-label="Interactive AXIMACH 3D operations sphere">
          <div className="graphic-grid" />
          <Suspense fallback={<div className="axim-orb-load-fallback" role="status" style={{minHeight:260,display:"grid",placeItems:"center",color:"var(--muted,#718096)"}}>Preparing interactive operations view…</div>}>
            <AXIMACHOrb surface="command-centre" onSelectModule={onSelectModule} />
          </Suspense>
        </div>
      </section>

      <section className="pulse-heading">
        <div><div className="eyebrow"><span className="eyebrow-mark"/> FACTORY PULSE</div><h2>Operational overview<span>.</span></h2><p>Only saved AXIMACH records appear here; no sample jobs, fabricated rates or simulated machine readings are loaded.</p></div>
        <div className="pulse-actions"><span className="demo-pill"><i/> RECORD-DRIVEN</span><button className="button-primary compact-button" onClick={() => onSelectModule("companies")}><Plus size={14}/> Start with company</button></div>
      </section>
      <section className="metric-grid">
        <MetricCard title="Companies" value={String(activeRows(actualData.companies).length)} trend="Saved records" detail="Company master" icon={Factory} accent="blue"/>
        <MetricCard title="PO component lines" value={String(activeRows(actualData.purchaseOrders).reduce((sum,po) => sum + po.lines.filter(line => !("deletedAt" in line && (line as any).deletedAt)).length,0))} trend="Linked records" detail="Quantity and delivery target" icon={Package} accent="violet"/>
        <MetricCard title="Components" value={String(activeRows(actualData.components).length)} trend="Saved records" detail="Part numbers and revisions" icon={Boxes} accent="green"/>
        <MetricCard title="Operations" value={String(activeRows(actualData.operations).length)} trend="Saved records" detail="Routes linked to PO lines" icon={Activity} accent="amber"/>
      </section>
      <section className="dashboard-grid actual-data-dashboard">
        <div className="surface-panel flow-preview">
          <div className="panel-heading"><div><div className="eyebrow"><span className="eyebrow-mark"/> MASTER DATA SETUP</div><h3>Build your manufacturing records</h3><p>Save each master once; choose its ID from linked workflows.</p></div><button className="round-action" onClick={() => onSelectModule("companies")} aria-label="Open company master"><ArrowUpRight size={18}/></button></div>
          <div className="setup-steps setup-steps-compact">
            <button onClick={() => onSelectModule("companies")} aria-label="Open company directory">
              <span className="setup-step-icon"><Factory size={21}/></span>
              <span className="setup-step-copy"><strong>Companies</strong><b className="setup-step-quantity">{activeRows(actualData.companies).length}</b><small>Company master</small></span>
            </button>
            <button onClick={() => onSelectModule("components")} aria-label="Open component master">
              <span className="setup-step-icon"><Box size={21}/></span>
              <span className="setup-step-copy"><strong>Components</strong><b className="setup-step-quantity">{activeRows(actualData.components).length}</b><small>part numbers</small></span>
            </button>
            <button onClick={() => onSelectModule("purchasing")} aria-label="Open purchase orders">
              <span className="setup-step-icon"><Package size={21}/></span>
              <span className="setup-step-copy"><strong>PO lines</strong><b className="setup-step-quantity">{actualData.purchaseOrders.reduce((sum,po) => sum + po.lines.filter(line => !("deletedAt" in line && (line as any).deletedAt)).length,0)}</b><small>component lines</small></span>
            </button>
            <button onClick={() => onSelectModule("vendors")} aria-label="Open Contact 360">
              <span className="setup-step-icon"><Users size={21}/></span>
              <span className="setup-step-copy"><strong>Contacts</strong><b className="setup-step-quantity">{activeRows(actualData.vendors).length}</b><small>Contact 360</small></span>
            </button>
          </div>
        </div>
        <div className="surface-panel jobs-panel">
          <div className="panel-heading"><div><div className="eyebrow"><span className="eyebrow-mark"/> PRODUCTION ROUTES</div><h3>Recent operations</h3><p>Only operations saved for real PO component lines.</p></div><button className="button-quiet compact-button" onClick={() => onSelectModule("process-map")}><Workflow size={14}/> Process Map</button></div>
          {activeRows(actualData.operations).length ? <div className="job-list">{activeRows(actualData.operations).slice().sort((a,b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0,5).map(op => <div className="job-row" key={op.id}><span className="job-number">{String(op.sequence).padStart(2,"0")}</span><span className="job-main"><strong>{op.name}</strong><small>{actualData.components.find(c=>c.id===op.componentId)?.partNumber || "Component"} · {actualData.purchaseOrders.find(po=>po.id===op.poId)?.number || "PO"}</small></span><span className="job-chip">{op.status}</span></div>)}</div> : <div className="module-empty-state"><Workflow size={24}/><h3>No operations yet</h3><p>Select a PO component line and add the processes that this job actually needs.</p><button className="button-primary" onClick={() => onSelectModule("process-map")}><Plus size={14}/> Open Process Map</button></div>}
        </div>
        <div className="surface-panel attention-panel">
          <div className="panel-heading"><div><div className="eyebrow"><span className="eyebrow-mark"/> QUOTATIONS</div><h3>Supplier rate history</h3><p>Received quotes are linked to a component, PO line, process and vendor.</p></div><span className="attention-count">{activeRows(actualData.quotations).length}</span></div>
          {activeRows(actualData.quotations).length ? <div className="job-list">{activeRows(actualData.quotations).slice().sort((a,b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0,4).map(q => <div className="job-row" key={q.id}><span className="job-number"><CircleDollarSign size={15}/></span><span className="job-main"><strong>{actualData.components.find(x=>x.id===q.componentId)?.partNumber || "Component"} · {actualData.operations.find(x=>x.id===q.operationId)?.name || "Process"}</strong><small>{actualData.vendors.find(x=>x.id===q.vendorId)?.company || "Vendor"} · {q.quoteReference || "No reference"}</small></span><span className="job-chip">{q.status}</span></div>)}</div> : <div className="module-empty-state"><CircleDollarSign size={24}/><h3>No quotations yet</h3><p>Add real vendor quotations to compare rates per component and process.</p><button className="button-primary" onClick={() => onSelectModule("costing")}><Plus size={14}/> Add quotation</button></div>}
        </div>
        <div className="surface-panel attention-panel">
          <div className="panel-heading"><div><div className="eyebrow"><span className="eyebrow-mark"/> REVIEW QUEUE</div><h3>Recorded risks</h3><p>No illustrative alerts are shown.</p></div><ShieldCheck size={18}/></div>
          {activeRows(actualData.operations).filter(op => op.status === "Quality hold" || (op.plannedEnd && op.status !== "Complete" && op.plannedEnd < new Date().toISOString().slice(0,10))).length ? activeRows(actualData.operations).filter(op => op.status === "Quality hold" || (op.plannedEnd && op.status !== "Complete" && op.plannedEnd < new Date().toISOString().slice(0,10))).slice(0,5).map(op => <button className="attention-row" key={op.id} onClick={() => onSelectModule("process-map")}><span className="attention-symbol red-symbol"><ShieldAlert size={17}/></span><span className="attention-copy"><strong>{op.name}</strong><small>{op.status === "Quality hold" ? "Quality hold entered" : "Target date overdue"} · {op.plannedEnd || "No target date"}</small><em>Open linked Process Map</em></span><ArrowUpRight size={16}/></button>) : <div className="vendor-empty">No overdue operations or quality holds are recorded.</div>}
          <div className="attention-safety"><ShieldCheck size={14}/> Alerts are calculated from saved operation status and target dates.</div>
        </div>
      </section>
      <section className="module-shortcuts">
        <div className="section-row-title"><div><div className="eyebrow"><span className="eyebrow-mark" /> QUICK ACCESS</div><h2>Jump into a domain<span>.</span></h2></div><button className="button-quiet" onClick={onOpenModules}>View all {modules.length} modules <ArrowRight size={15} /></button></div>
        <div className="shortcut-grid">
          {modules.filter((item) => ["process-map", "production", "vendors", "quality", "costing", "inventory"].includes(item.id)).map((item) => <ModuleShortcut key={item.id} module={item} onClick={() => onSelectModule(item.id)} />)}
        </div>
      </section>
    </div>
  );
}

function MetricCard({ title, value, trend, detail, icon: Icon, accent }: { title: string; value: string; trend: string; detail: string; icon: LucideIcon; accent: string }) {
  return <article className="metric-card"><div className="metric-card-top"><span>{title}</span><span className={"metric-icon " + accent}><Icon size={18} /></span></div><strong className="metric-number">{value}</strong><div className="metric-card-bottom"><span className={"metric-trend " + (accent === "amber" ? "trend-warning" : "")}>{accent !== "amber" && <ArrowUpRight size={13} />}{trend}</span><span>{detail}</span></div><span className={"metric-flare " + accent} /></article>;
}

function ModuleShortcut({ module, onClick }: { module: ModuleItem; onClick: () => void }) {
  const Icon = module.icon;
  return <button className="shortcut-card" onClick={onClick}><span className="shortcut-icon"><Icon size={18} /></span><span><strong>{module.title}</strong><small>{module.group}</small></span><ArrowUpRight size={16} /></button>;
}

type CostingLine={id:string;process:string;vendor:string;qty:number;rate:number;marketRate:number;transport:number;actual:boolean};
type CostingComponent={id:string;code:string;name:string;revision:string;material:string;batchQty:number;salePrice:number;stockQty:number;materialQty:number;materialRate:number;marketMaterialRate:number;overhead:number;toolingCost:number;reworkCost:number;rejectedQty:number;scrapCost:number;gstRate:number;lines:CostingLine[]};
type VendorDraft = Omit<VendorRecord, "id" | "createdAt" | "updatedAt" | "deletedAt">;
const emptyVendorDraft = (): VendorDraft => ({
  company:"",contact:"",role:"",phone:"",whatsappNumber:"",email:"",address:"",
  processes:"",machines:"",materials:"",notes:"",status:"Unverified contact — review",vendorType:"",transportRoutes:[],additionalPhones:[],
  sourceContactId:"",whatsappSyncedAt:""
});
function VendorWorkspace({ onBack, onNotice, notice, initialSearch = "", initialVendorId = "", onSelectModule, onScheduleVendor, onAddContactForVendor }: { onBack:()=>void; onNotice:(value:string)=>void; notice:string; initialSearch?:string; initialVendorId?:string; onSelectModule:(id:string,context?:LinkedNavigationContext)=>void; onScheduleVendor:(vendor:{id:string;company:string;contact:string;phone:string;whatsappNumber:string;processes:string})=>void; onAddContactForVendor:(vendorId:string)=>void }) {
  const { data, update, syncStatus } = useManufacturingData();
  const contacts = useMemo(() => activeRows(data.vendors), [data.vendors]);
  const linkedPeople = useMemo(() => activeRows(data.contactProfiles || []).filter(person => person.linkedType === "vendor"), [data.contactProfiles]);
  const processDefinitions = useMemo(() => activeRows(data.processDefinitions), [data.processDefinitions]);
  const [search,setSearch]=useState(initialSearch);
  const [selectedId,setSelectedId]=useState(initialVendorId);
  const [editing,setEditing]=useState(false);
  const [draft,setDraft]=useState<VendorDraft>(emptyVendorDraft());
  const [vendorTypeFilters,setVendorTypeFilters]=useState<string[]>([]);
  const [capabilityCategoryFilters,setCapabilityCategoryFilters]=useState<string[]>([]);
  const [capabilityProcessFilters,setCapabilityProcessFilters]=useState<string[]>([]);
  const [vendorStatusFilters,setVendorStatusFilters]=useState<string[]>([]);
  const [vendorPage,setVendorPage]=useState(0);
  const vendorPeopleById=useMemo(()=>{
    const map=new Map<string,typeof linkedPeople>();
    for(const person of linkedPeople){const group=map.get(person.linkedId)||[];group.push(person);map.set(person.linkedId,group);}
    return map;
  },[linkedPeople]);
  const vendorProcessesById=useMemo(()=>{
    const map=new Map<string,typeof processDefinitions>();
    for(const definition of processDefinitions)for(const id of definition.vendorIds||[]){const group=map.get(id)||[];group.push(definition);map.set(id,group);}
    return map;
  },[processDefinitions]);
  const vendorTypeOptions=useMemo(()=>[...new Set(contacts.map(v=>v.vendorType||"").filter(Boolean))].sort(),[contacts]);
  const processCategoryOptions=useMemo(()=>[...new Set(processDefinitions.map(definition=>definition.category).filter(Boolean))].sort(),[processDefinitions]);
  const processTypeOptions=useMemo(()=>[...new Set(processDefinitions.map(definition=>definition.processType).filter(Boolean))].sort(),[processDefinitions]);
  const vendorStatusOptions=useMemo(()=>[...new Set(contacts.map(v=>v.status||"Unverified").filter(Boolean))].sort(),[contacts]);
  const filtered=useMemo(()=>{
    const needle=search.trim().toLocaleLowerCase();
    return contacts.filter(v=>{
      const linkedText=(vendorPeopleById.get(v.id)||[]).map(person=>[person.name,person.role,person.group,person.phone,person.whatsapp,person.email,person.address,person.history].join(" ")).join(" ");
      const definitions=vendorProcessesById.get(v.id)||[];
      const searchable=(v.company+" "+v.contact+" "+v.role+" "+v.phone+" "+v.whatsappNumber+" "+(v.additionalPhones||[]).join(" ")+" "+v.email+" "+v.address+" "+v.processes+" "+v.machines+" "+v.materials+" "+v.notes+" "+v.status+" "+v.vendorType+" "+definitions.map(definition=>definition.category+" "+definition.processType).join(" ")+" "+linkedText).toLocaleLowerCase();
      const categoryText=definitions.map(definition=>definition.category).join(" ").toLocaleLowerCase();
      const processText=definitions.map(definition=>definition.processType).join(" ").toLocaleLowerCase()+" "+(v.processes||"").toLocaleLowerCase();
      return searchable.includes(needle)
        &&(!vendorTypeFilters.length||vendorTypeFilters.includes(v.vendorType||""))
        &&(!capabilityCategoryFilters.length||capabilityCategoryFilters.some(value=>categoryText.includes(value.toLocaleLowerCase())))
        &&(!capabilityProcessFilters.length||capabilityProcessFilters.some(value=>processText.includes(value.toLocaleLowerCase())))
        &&(!vendorStatusFilters.length||vendorStatusFilters.includes(v.status||"Unverified"));
    });
  },[contacts,vendorPeopleById,vendorProcessesById,processDefinitions,search,vendorTypeFilters,capabilityCategoryFilters,capabilityProcessFilters,vendorStatusFilters]);
  useEffect(()=>setVendorPage(0),[search,vendorTypeFilters,capabilityCategoryFilters,capabilityProcessFilters]);
  const VENDOR_PAGE_SIZE=8;
  const approvedVendorCount=contacts.filter(v=>String(v.status||"").trim().toLowerCase()==="approved").length;
  const capabilityVendorCount=contacts.filter(v=>(vendorProcessesById.get(v.id)||[]).length>0||Boolean(String(v.processes||"").trim())).length;
  const vendorPageCount=Math.max(1,Math.ceil(filtered.length/VENDOR_PAGE_SIZE));
  const visibleVendors=filtered.slice(vendorPage*VENDOR_PAGE_SIZE,(vendorPage+1)*VENDOR_PAGE_SIZE);
  const selected=filtered.find(v=>v.id===selectedId)||filtered[0];
  const beginNew=()=>{setSelectedId("");setDraft(emptyVendorDraft());setEditing(true);};
  const beginEdit=(v:VendorRecord)=>{setSelectedId(v.id);setDraft({company:v.company,contact:v.contact,role:v.role,phone:v.phone,whatsappNumber:v.whatsappNumber,email:v.email,address:v.address,processes:[...new Set([...(v.processes||"").split(/[,;|]/).map(value=>value.trim()).filter(Boolean),...data.processDefinitions.filter(definition=>(definition.vendorIds||[]).includes(v.id)).map(definition=>definition.processType)])].join(", "),processDefinitionIds:data.processDefinitions.filter(definition=>(definition.vendorIds||[]).includes(v.id)).map(definition=>definition.id),machines:v.machines,materials:v.materials,notes:v.notes,status:v.status,vendorType:v.vendorType||"",transportRoutes:v.transportRoutes||[],additionalPhones:v.additionalPhones||[],sourceContactId:v.sourceContactId,whatsappSyncedAt:v.whatsappSyncedAt});setEditing(true);};
  const saveContact=()=>{
    if(!draft.company.trim()||!draft.contact.trim()){onNotice("Vendor company and contact person are required.");return;}
    const phone=String(draft.phone||"").replace(/\D/g,"");
    const whatsappNumber=String(draft.whatsappNumber||"").replace(/\D/g,"");
    const additionalPhones=[...new Set((draft.additionalPhones||[]).map(value=>String(value||"").replace(/\D/g,"")).filter(value=>value.length>=8&&value.length<=15&&value!==phone&&value!==whatsappNumber))];
    const duplicate=contacts.find(v=>v.id!==selectedId&&phone&&String(v.phone||"").replace(/\D/g,"")===phone);
    if(duplicate){onNotice("This phone number is already linked to "+duplicate.company+". Edit that record to avoid duplicate vendor IDs.");return;}
    const stamp=nowIso();const id=selectedId||makeId("vendor");
    update(current=>{const old=current.vendors.find(v=>v.id===id);const record:VendorRecord={...draft,company:draft.company.trim(),contact:draft.contact.trim(),phone,whatsappNumber,additionalPhones,vendorType:draft.vendorType||"",processDefinitionIds:draft.processDefinitionIds||[],id,createdAt:old?.createdAt||stamp,updatedAt:stamp,deletedAt:undefined};const selectedProcessTypes=new Set((draft.processes||"").split(/[,;|]/).map(value=>value.trim().toLowerCase()).filter(Boolean));const selectedDefinitionIds=new Set(draft.processDefinitionIds||[]);const processDefinitions=current.processDefinitions.map(definition=>{const linked=(definition.vendorIds||[]).includes(id);const shouldLink=selectedDefinitionIds.size?selectedDefinitionIds.has(definition.id):selectedProcessTypes.has(definition.processType.toLowerCase());if(linked===shouldLink)return definition;return {...definition,vendorIds:shouldLink?[...new Set([...(definition.vendorIds||[]),id])]:definition.vendorIds.filter(vendorId=>vendorId!==id),updatedAt:stamp};});return {...current,vendors:[...current.vendors.filter(v=>v.id!==id),record],processDefinitions};});
    setSelectedId(id);setEditing(false);onNotice(syncStatus==="synced"?"Vendor saved to shared AXIMACH data.":"Vendor saved; cross-device sync activates when the existing AXIMACH server is connected and reachable.");
  };
  const archive=(v:VendorRecord)=>{if(!window.confirm("Archive this vendor? Historical operations and quotations will retain the vendor ID."))return;const stamp=nowIso();update(current=>({...current,vendors:current.vendors.map(x=>x.id===v.id?{...x,deletedAt:stamp,updatedAt:stamp}:x)}));setSelectedId("");setEditing(false);onNotice("Vendor archived; historical operation and quotation links were retained.");};
  const contactSuggestions = [
    ...linkedPeople.map(person=>({name:person.name,phone:person.phone||person.whatsapp,whatsapp:person.whatsapp||person.phone,additionalPhones:person.additionalPhones||[],email:person.email,role:person.role,linkedId:person.linkedId,company:contacts.find(v=>v.id===person.linkedId)?.company||""})),
    ...contacts.filter(v=>v.id!==selectedId).map(v=>({name:v.contact,phone:v.phone,whatsapp:v.whatsappNumber||v.phone,additionalPhones:v.additionalPhones||[],email:v.email,role:v.role,linkedId:v.id,company:v.company}))
  ].filter(person=>person.name.trim()).map(person=>({...person,label:person.name+" · "+(person.phone||person.whatsapp||"No number")+" · "+person.company}));
  const fillContactFromSuggestion = (value:string) => {
    const normalized=value.trim().toLowerCase();
    const match=contactSuggestions.find(person=>person.label.toLowerCase()===normalized)
      || contactSuggestions.find(person=>person.name.trim().toLowerCase()===normalized);
    setDraft(current=>match?{...current,contact:match.name,phone:match.phone||current.phone,whatsappNumber:match.whatsapp||match.phone||current.whatsappNumber,additionalPhones:match.additionalPhones||current.additionalPhones,email:match.email||current.email,role:match.role||current.role}:{...current,contact:value});
  };
  const toggleProcessCapability = (processType:string) => {
    const selected=new Set(draft.processes.split(/[,;|]/).map(value=>value.trim()).filter(Boolean));
    if(selected.has(processType))selected.delete(processType);else selected.add(processType);
    setDraft(current=>({...current,processes:[...selected].join(", ")}));
  };

  return <section className="workspace-page vendor-master-page vendor-directory-clean">
    {notice&&<div className="notice-banner"><ShieldCheck size={16}/><span>{notice}</span><button onClick={()=>onNotice("")} aria-label="Dismiss notice"><X size={15}/></button></div>}
    <div className="workspace-topline"><button className="back-link" onClick={onBack}><ArrowRight size={15}/> Command centre</button><span className={"demo-pill "+(syncStatus==="synced"?"scheduler-connected":"")}><i/>{syncStatus==="synced"?"SHARED SERVER DATA":syncStatus==="syncing"?"SYNCING":syncStatus==="error"?"SYNC ERROR · LOCAL COPY KEPT":"NO DEMO VENDORS · MASTER RECORDS"}</span></div>
    <div className="workspace-title-row"><div><div className="eyebrow"><span className="eyebrow-mark"/> SUPPLY NETWORK / CONTACT MASTER</div><h1>Vendor Directory<span>.</span></h1><p>Manage supplier contacts, process capability and qualification in one place.</p></div><div className="workspace-title-actions"><button className="button-primary" onClick={beginNew}><Plus size={15}/> Add vendor</button></div></div>
    <section className="vendor-directory-kpis" aria-label="Vendor directory summary">
      <div><span>VENDOR RECORDS</span><strong>{contacts.length}</strong><small>Active supplier masters</small></div>
      <div><span>APPROVED</span><strong>{approvedVendorCount}</strong><small>Approved vendor records</small></div>
      <div><span>CAPABILITY MAPPED</span><strong>{capabilityVendorCount}</strong><small>Linked or legacy process types</small></div>
    </section>
    <div className="module-action-bar vendor-directory-toolbar"><label className="module-record-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search supplier, contact, phone, email, process or material…"/></label><span className="module-number">{filtered.length} OF {contacts.length} VENDORS</span>{(search||vendorTypeFilters.length||capabilityCategoryFilters.length||capabilityProcessFilters.length||vendorStatusFilters.length)&&<button className="button-quiet compact-button" onClick={()=>{setSearch("");setVendorTypeFilters([]);setCapabilityCategoryFilters([]);setCapabilityProcessFilters([]);setVendorStatusFilters([]);}}>Clear</button>}</div>
    <details className="directory-filter-disclosure vendor-filter-disclosure" data-testid="vendor-filter-disclosure"><summary><span>Filters</span><small>{vendorTypeFilters.length+capabilityCategoryFilters.length+capabilityProcessFilters.length+vendorStatusFilters.length} active · {filtered.length} vendors</small></summary><section className="surface-panel vendor-directory-filter-panel">
      <div className="panel-heading"><div><h3>Filter vendors</h3><p>Combine vendor type, approval status and linked process capabilities.</p></div><button type="button" className="button-quiet compact-button" onClick={()=>{setVendorTypeFilters([]);setCapabilityCategoryFilters([]);setCapabilityProcessFilters([]);setVendorStatusFilters([]);setSearch("");}}>Reset filters</button></div>
      <div className="ax-search-filter-columns">
        <SearchableMultiSelect id="vendor-filter-type" label="Vendor type" options={vendorTypeOptions.map(x=>({id:x,label:x}))} selected={vendorTypeFilters} onChange={setVendorTypeFilters} emptyMeansAll/>
        <SearchableMultiSelect id="vendor-filter-status" label="Vendor status" options={vendorStatusOptions.map(x=>({id:x,label:x}))} selected={vendorStatusFilters} onChange={setVendorStatusFilters} emptyMeansAll/>
        <SearchableMultiSelect id="vendor-filter-category" label="Process category" options={processCategoryOptions.map(x=>({id:x,label:x}))} selected={capabilityCategoryFilters} onChange={setCapabilityCategoryFilters} emptyMeansAll/>
        <SearchableMultiSelect id="vendor-filter-process" label="Process type" options={processTypeOptions.map(x=>({id:x,label:x}))} selected={capabilityProcessFilters} onChange={setCapabilityProcessFilters} emptyMeansAll/>
      </div>
    </section></details>
    <div className="vendor-workspace-grid">
      <section className="surface-panel vendor-list-panel"><div className="panel-heading"><div><h3>Suppliers ({filtered.length})</h3><p>Select a supplier to inspect its profile and linked capability.</p></div></div>
        <div className="vendor-record-list">{visibleVendors.map(v=>{const vendorProcesses=vendorProcessesById.get(v.id)||[];const vendorPeople=vendorPeopleById.get(v.id)||[];const capabilityCount=vendorProcesses.length||String(v.processes||"").split(/[,;|]/).map(value=>value.trim()).filter(Boolean).length;return <button key={v.id} className={"vendor-record "+(selected?.id===v.id?"vendor-record-active":"")} onClick={()=>{setSelectedId(v.id);setEditing(false);if(window.matchMedia("(max-width: 760px)").matches)window.requestAnimationFrame(()=>document.getElementById("vendor-detail-panel")?.scrollIntoView({behavior:"smooth",block:"start"}));}}><span className="vendor-avatar"><ProcessDirectoryArtwork label={v.vendorType||"Supplier"} category="Vendor" className="pd-vendor-artwork"/></span><span className="vendor-record-copy"><strong>{v.company}</strong><small>{v.contact} · {v.whatsappNumber||v.phone||"No phone number"}</small><span className="vendor-record-tags"><i className={"vendor-state-tag "+(String(v.status||"").trim().toLowerCase()==="approved"?"is-approved":String(v.status||"").toLowerCase().includes("hold")?"is-held":"is-review")}>{v.status||"Unverified"}</i>{v.vendorType&&<i className="vendor-type-tag">{v.vendorType}</i>}</span><small>{capabilityCount} process capabilities · {vendorPeople.length} linked contacts</small></span><ArrowRight size={14}/></button>;})}{!filtered.length&&<div className="module-empty-state"><Users size={25}/><h3>{search?"No matching vendor":"No vendors added"}</h3><p>{search?"Try another search or clear the filters.":"No placeholder vendors are preloaded. Add real suppliers here or import contacts through Contact 360."}</p>{!search&&<button className="button-primary" onClick={beginNew}><Plus size={14}/> Add first vendor</button>}</div>}</div>
        {vendorPageCount>1&&<nav className="vendor-directory-pagination" aria-label="Vendor pages"><span>Showing {vendorPage*VENDOR_PAGE_SIZE+1}–{Math.min((vendorPage+1)*VENDOR_PAGE_SIZE,filtered.length)} of {filtered.length}</span><div><button type="button" disabled={vendorPage===0} onClick={()=>setVendorPage(page=>Math.max(0,page-1))}>Previous</button><span>Page {vendorPage+1} / {vendorPageCount}</span><button type="button" disabled={vendorPage>=vendorPageCount-1} onClick={()=>setVendorPage(page=>Math.min(vendorPageCount-1,page+1))}>Next</button></div></nav>}
      </section>
      <section id="vendor-detail-panel" className="surface-panel vendor-detail-panel">
        {editing?<><div className="panel-heading"><div><h3>{selectedId?"Edit vendor master":"New vendor master"}</h3><p>Company and contact person are required; phone numbers are checked for duplicates.</p></div><button className="icon-control" onClick={()=>setEditing(false)} aria-label="Close editor"><X size={14}/></button></div>
          <div className="vendor-form">
            <label>Vendor company *<input list="aximach-vendor-company-suggestions" value={draft.company} onChange={e=>setDraft({...draft,company:e.target.value})} placeholder="Type company name; reuse an existing company where applicable"/><datalist id="aximach-vendor-company-suggestions">{[...new Set([...contacts.map(v=>v.company),...activeRows(data.companies).map(company=>company.name)].filter(Boolean))].map(name=><option key={name} value={name}/>)}</datalist></label>
            <div className="editor-wide"><SearchablePicker id="vendor-contact-person" label="Contact person *" value={draft.contact} placeholder="Type name or WhatsApp contact…" options={contactSuggestions.map(person=>({id:person.label,label:person.label}))} onChange={value=>fillContactFromSuggestion(value)} allowCustom/><small className="field-hint">Selecting an existing Contact 360 / WhatsApp-synced person fills available phone, WhatsApp, email and role details.</small></div>
            <label>Role / department<input value={draft.role} onChange={e=>setDraft({...draft,role:e.target.value})} placeholder="Sales, production, accounts…"/></label>
            <label>Phone with country code<input value={draft.phone} onChange={e=>setDraft({...draft,phone:e.target.value})} placeholder="Country code + number"/></label>
            <label>WhatsApp number<input value={draft.whatsappNumber} onChange={e=>setDraft({...draft,whatsappNumber:e.target.value})} placeholder="Leave blank to use phone"/></label>
            <label>Additional phone numbers<input value={(draft.additionalPhones||[]).join(", ")} onChange={e=>setDraft({...draft,additionalPhones:e.target.value.split(/[,;|]/).map(value=>value.trim()).filter(Boolean)})} placeholder="Alternate office / mobile numbers, comma-separated"/></label>
            <label>Email<input type="email" value={draft.email} onChange={e=>setDraft({...draft,email:e.target.value})} placeholder="name@company.com"/></label>
            <label className="editor-wide">Address<input value={draft.address} onChange={e=>setDraft({...draft,address:e.target.value})} placeholder="Vendor site / dispatch address"/></label>
            <div className="editor-wide vendor-process-capabilities"><strong>Process capabilities · Process Directory</strong>
              <SearchableMultiSelect id="vendor-capability-pick" label="Linked process types" options={processDefinitions.map(process=>({id:process.id,label:process.category+" / "+process.processType+" · "+(process.subcategories||[]).join(", ")}))} selected={draft.processDefinitionIds||[]} onChange={values=>setDraft(current=>({...current,processDefinitionIds:values,processes:[...new Set(values.map(id=>processDefinitions.find(process=>process.id===id)?.processType).filter(Boolean) as string[])].join(", ")}))} placeholder="Search category, process or subcategory…"/>
              <div className="vendor-process-logo-row">{processDefinitions.filter(definition=>(draft.processDefinitionIds||[]).includes(definition.id)).map(definition=><span className="vendor-process-logo-chip" key={definition.id}><ProcessDirectoryArtwork label={definition.processType} category={definition.category} imageUrl={definition.artwork?.imageUrl||""} artwork={definition.artwork} className="pd-vendor-process-artwork"/><small>{definition.processType}</small></span>)}</div><small>Selected process types are linked back to Process Directory and reflected in Vendor Network. Current selections: {draft.processes||"None"}.</small>
            </div>
            <SearchablePicker id="vendor-type-edit" label="Type of vendor" value={draft.vendorType||""} options={["Raw material","Milling","Plano milling","Horizontal milling","Turning","Grinding","Heat treatment","Surface treatment","Wire EDM","Welding","Laser cutting","Fabrication","Transport","Tooling","Inspection","Other"].map(type=>({id:type,label:type}))} onChange={value=>setDraft(current=>({...current,vendorType:value}))} placeholder="Search vendor category…"/>
            {draft.vendorType==="Transport" && <div className="editor-wide vendor-transport-routes"><p>Transport route rates are maintained once in Transport Directory, not inside Vendor Directory.</p><button type="button" className="button-quiet compact-button" onClick={()=>onSelectModule("transport-master")}><Truck size={13}/> Manage routes in Transport Directory</button></div>
            }
            <details className="editor-wide vendor-extra-details"><summary><strong>Additional details</strong><small>Machines, materials, address, alternate numbers and qualification notes</small></summary><div className="vendor-extra-grid">
              <label>Additional phone numbers<input value={(draft.additionalPhones||[]).join(", ")} onChange={e=>setDraft({...draft,additionalPhones:e.target.value.split(/[,;|]/).map(value=>value.trim()).filter(Boolean)})} placeholder="Alternate office / mobile numbers, comma-separated"/></label>
              <label>Address<input value={draft.address} onChange={e=>setDraft({...draft,address:e.target.value})} placeholder="Vendor site / dispatch address"/></label>
              <label>Machines / capacity<input value={draft.machines} onChange={e=>setDraft({...draft,machines:e.target.value})} placeholder="Machine models, travel, capacity…"/></label>
              <label>Material capabilities<input value={draft.materials} onChange={e=>setDraft({...draft,materials:e.target.value})} placeholder="Steel grades, aluminium, plastics…"/></label>
              <label>Vendor status<select value={draft.status} onChange={e=>setDraft({...draft,status:e.target.value})}><option>Unverified contact — review</option><option>Review pending</option><option>Approved</option><option>Not approved</option><option>On hold</option></select></label>
              <label className="editor-wide">Notes / lead time / certificates<input value={draft.notes} onChange={e=>setDraft({...draft,notes:e.target.value})} placeholder="Quotation notes, lead time, certifications, capacity"/></label>
            </div></details>
            <div className="vendor-form-actions"><button className="button-primary" onClick={saveContact}><Check size={14}/> Save vendor master</button><button className="button-quiet" onClick={()=>setEditing(false)}>Cancel</button></div>
          </div>
        </>:selected?<><div className="vendor-detail-title"><span className="vendor-avatar vendor-avatar-large"><ProcessDirectoryArtwork label={selected.vendorType||"Supplier"} category="Vendor" className="pd-vendor-artwork"/></span><div><h3>{selected.company}</h3><p>{selected.contact} · {selected.role||"Role not set"}</p><span className="vendor-type-tag">{selected.vendorType||"Vendor type not set"}</span><span className="record-state">{selected.status}</span></div><button className="button-quiet compact-button" onClick={()=>beginEdit(selected)}><Edit3 size={13}/> Edit</button></div>
          <div className="vendor-contact-grid"><div><small>PHONE</small><strong>{selected.phone||"Not added"}</strong></div><div><small>WHATSAPP</small><strong>{selected.whatsappNumber||selected.phone||"Not linked"}</strong></div><div><small>EMAIL</small><strong>{selected.email||"Not added"}</strong></div><div><small>ADDRESS</small><strong>{selected.address||"Not added"}</strong></div><div><small>VENDOR TYPE</small><strong>{selected.vendorType||"Not specified"}</strong></div>{selected.vendorType==="Transport"&&<div className="editor-wide"><small>TRANSPORT ROUTES</small><button className="button-quiet compact-button" onClick={()=>onSelectModule("transport-master")}><Truck size={13}/> Open Transport Directory route master</button></div>}<div className="editor-wide"><small>PROCESS CAPABILITIES</small><div className="vendor-process-logo-row">{(vendorProcessesById.get(selected.id)||[]).map(definition=><span className="vendor-process-logo-chip" key={definition.id}><ProcessDirectoryArtwork label={definition.processType} category={definition.category} imageUrl={definition.artwork?.imageUrl||""} artwork={definition.artwork} className="pd-vendor-process-artwork"/><small>{definition.processType}</small></span>)}</div><strong>{selected.processes||"Not recorded"}</strong></div><div><small>MACHINES / CAPACITY</small><strong>{selected.machines||"Not recorded"}</strong></div><div><small>MATERIAL CAPABILITIES</small><strong>{selected.materials||"Not recorded"}</strong></div><div><small>WHATSAPP SYNC</small><strong>{selected.whatsappSyncedAt?new Date(selected.whatsappSyncedAt).toLocaleString():"Not synced"}</strong></div><div className="editor-wide"><small>NOTES</small><strong>{selected.notes||"No notes entered"}</strong></div></div>
          <section className="vendor-linked-people"><div className="panel-heading"><div><h4>Other contact persons</h4><p>{(vendorPeopleById.get(selected.id)||[]).length} linked people</p></div><div className="relationship-actions"><button className="button-primary compact-button" onClick={()=>onAddContactForVendor(selected.id)}><Plus size={12}/> Add person</button><button className="button-quiet compact-button" onClick={()=>onSelectModule("contact360")}>Manage in Contact 360</button></div></div>{(vendorPeopleById.get(selected.id)||[]).map(person=><div className="vendor-linked-person" key={person.id}><strong>{person.name}</strong><span>{person.role||"Role not entered"} · {person.group||"No group"}</span><small>{person.phone||person.whatsapp||"No number"} · {person.email||"No email"}</small></div>)}{!(vendorPeopleById.get(selected.id)||[]).length&&<p className="field-hint">Add more people in Contact 360 and link them to this vendor company. Numbers remain attached to the individual contact.</p>}</section>
          <div className="vendor-actions">{(selected.phone||selected.whatsappNumber)&&<a className="button-quiet" href={"tel:"+((selected.phone||selected.whatsappNumber).replace(/\D/g,""))}><Phone size={14}/> Call</a>}{selected.email&&<a className="button-quiet" href={"mailto:"+selected.email}><Mail size={14}/> Email</a>}<button className="button-primary" onClick={()=>{const phone=(selected.whatsappNumber||selected.phone).replace(/\D/g,"");if(!phone){onNotice("Add a phone / WhatsApp number first.");return;}window.open("https://wa.me/"+phone,"_blank","noopener,noreferrer");}}><MessageCircle size={15}/> Open WhatsApp</button><button className="button-quiet" onClick={()=>onSelectModule("costing")}><CircleDollarSign size={15}/> Quotes & costing</button><button className="button-quiet" onClick={()=>onSelectModule("process-map")}><Workflow size={15}/> Assign to operation</button><button className="button-quiet" onClick={()=>onScheduleVendor(selected)}><CalendarClock size={15}/> Schedule follow-up</button><button className="button-quiet" onClick={()=>archive(selected)}><X size={14}/> Archive vendor</button></div>
          <div className="module-safety-note"><ShieldCheck size={14}/><span>Operation assignments and quotations reference the vendor ID. QR-imported contacts stay unverified until you review them.</span></div>
        </>:<div className="module-empty-state"><Users size={25}/><h3>Select or add a vendor</h3><p>QR-synced contacts appear here after the WhatsApp bridge connects and returns contacts.</p><button className="button-primary" onClick={beginNew}><Plus size={14}/> Add vendor</button></div>}
      </section>
    </div>
  </section>;
}

function FollowUpWorkspace({ onBack, onNotice, notice, initialRecipient }: { onBack: () => void; onNotice: (value: string) => void; notice: string; initialRecipient?: {name:string;phone:string;company:string;vendorId:string;process:string;operationId:string} }) {
  type ApiContact = { id: string; name: string; phone: string; company: string; optedIn: boolean; createdAt: string };
  type ApiSchedule = { id: string; to: string; message: string; nextRunAt: string | null; repeat: "once" | "daily" | "weekly"; enabled: boolean; lastRunAt: string | null; lastError: string; vendorId?: string; operationId?: string; process?: string; company?: string };
  type ApiLog = { id: string; scheduleId: string; at: string; status: string; detail: string; providerMessageId?: string };
  const [storageMode,setStorageMode]=useState<"local-only"|"shared-server">(()=>window.localStorage.getItem("aximach.storage.mode")==="local-only"?"local-only":(window.localStorage.getItem("aximach.scheduler.url")&&hasServerCredentials(window.localStorage.getItem("aximach.scheduler.key")||"",window.localStorage.getItem("aximach.scheduler.url")||"")?"shared-server":"local-only"));
  const [apiUrl,setApiUrl]=useState(()=>window.localStorage.getItem("aximach.storage.mode")==="local-only"?"":window.localStorage.getItem("aximach.scheduler.url")||((window.location.protocol==="file:"||window.location.protocol==="aximach:")?"http://127.0.0.1:8787":""));
  const [apiKey,setApiKey]=useState(()=>window.localStorage.getItem("aximach.scheduler.key")||"");
  const [authMode,setAuthMode]=useState<"api-key"|"users"|null>(()=>getServerAuthMode());
  const [serverSession,setServerSessionState]=useState<ServerSession|null>(()=>readServerSession(window.localStorage.getItem("aximach.scheduler.url")||undefined));
  const [username,setUsername]=useState(()=>readServerSession(window.localStorage.getItem("aximach.scheduler.url")||undefined)?.user.username||"");
  const [password,setPassword]=useState("");
  const [connected,setConnected]=useState(false);
  const [lanInfo,setLanInfo]=useState<{addresses:string[];apiKey?:string;port:number;authMode?:"users"|"api-key"}|null>(null);
  useEffect(()=>{
    if(window.location.protocol!=="file:"&&window.location.protocol!=="aximach:")return;
    if(window.localStorage.getItem("aximach.storage.mode")==="local-only")return;
    let cancelled=false;
    let attempts=0;
    let timer:number|undefined;
    const loadLanInfo=async()=>{
      try{
        const response=await fetch("http://127.0.0.1:8787/api/connection-info",{cache:"no-store"});
        if(!response.ok)throw new Error("Local server unavailable");
        const info=await response.json();
        if(!cancelled&&window.localStorage.getItem("aximach.storage.mode")!=="local-only"){setLanInfo(info);if(info.apiKey)setApiKey(info.apiKey);const mode=info.authMode==="users"?"users":"api-key";setAuthMode(mode);setServerAuthMode(mode);setApiUrl("http://127.0.0.1:8787");setStorageMode("shared-server");}
      }catch{
        attempts++;
        if(!cancelled&&attempts<12)timer=window.setTimeout(loadLanInfo,1000);
      }
    };
    void loadLanInfo();
    return()=>{cancelled=true;if(timer)window.clearTimeout(timer);};
  },[]);

  const [busy,setBusy]=useState(false);
  const [apiError,setApiError]=useState("");
  const [contacts,setContacts]=useState<ApiContact[]>([]);
  const [contactSearch,setContactSearch]=useState("");
  const [schedules,setSchedules]=useState<ApiSchedule[]>([]);
  const [logs,setLogs]=useState<ApiLog[]>([]);
  const [name,setName]=useState(""); const [phone,setPhone]=useState(""); const [company,setCompany]=useState(""); const [optedIn,setOptedIn]=useState(false);
  const [to,setTo]=useState(""); const [message,setMessage]=useState(""); const [due,setDue]=useState(()=>{const d=new Date(Date.now()+3600000);d.setMinutes(Math.ceil(d.getMinutes()/5)*5,0,0);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);});
  const [repeat,setRepeat]=useState<"once"|"daily"|"weekly">("once");
  const [waUrl,setWaUrl]=useState(()=>{
    const savedBridge=window.localStorage.getItem("aximach.whatsapp.url");
    if(savedBridge)return savedBridge;
    if((window.location.protocol==="file:"||window.location.protocol==="aximach:"))return "http://127.0.0.1:8789";
    // The QR bridge runs beside the local shared-data server on port 8789.
    // A phone/tablet configured with the PC's LAN address can derive it too.
    try {
      const sharedServer=window.localStorage.getItem("aximach.scheduler.url")||"";
      const parsed=new URL(sharedServer);
      if(parsed.protocol==="http:"){parsed.port="8789";parsed.pathname="";parsed.search="";parsed.hash="";return parsed.toString().replace(/\/$/,"");}
    } catch {}
    return "";
  });
  const [waConnected,setWaConnected]=useState(false);
  const [waQr,setWaQr]=useState("");
  const [waUser,setWaUser]=useState("");
  type WhatsAppContact = { id:string; phone:string; name:string; notify?:string; lid?:string; phoneNumber?:string; phone_number?:string; number?:string; pn?:string; senderPn?:string; participantPn?:string; remoteJidAlt?:string; participantAlt?:string; remoteJid?:string; jid?:string };
  const [waContacts,setWaContacts]=useState<WhatsAppContact[]>([]);
  const { update: updateManufacturingData } = useManufacturingData();
  const [waGroups,setWaGroups]=useState<Array<{id:string;name:string;participants:number}>>([]);
  const [waSearch,setWaSearch]=useState("");
  const [waTarget,setWaTarget]=useState("");
  const [waMessage,setWaMessage]=useState("");
  const [waOptIn,setWaOptIn]=useState(false);
  useEffect(()=>{setWaOptIn(false);},[waTarget]);
  const [waSchedules,setWaSchedules]=useState<Array<{id:string;to:string;message:string;nextRunAt:string|null;repeat:"once"|"daily"|"weekly";enabled:boolean;lastError?:string;vendorId?:string;operationId?:string;process?:string;company?:string}>>([]);
  const [waDue,setWaDue]=useState(()=>{const d=new Date(Date.now()+3600000);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);});
  const [waRepeat,setWaRepeat]=useState<"once"|"daily"|"weekly">("once");
  const [waError,setWaError]=useState("");
  useEffect(()=>{
    if(!initialRecipient)return;
    if(initialRecipient.phone){
      const digits=verifiedWhatsAppPhone(initialRecipient.phone);
      const matching=digits?waContacts.find(contact=>whatsappContactPhone(contact)===digits):undefined;
      setWaTarget(matching?.id||digits||initialRecipient.phone);
    }else{
      setWaTarget("");
    }
    setWaOptIn(false);
    const subject=initialRecipient.process||"manufacturing follow-up";
    const operationRef=initialRecipient.operationId?" (AXIMACH operation "+initialRecipient.operationId.slice(0,8)+")":"";
    setWaMessage("Hello "+(initialRecipient.name||"")+", regarding "+subject+operationRef+" for "+initialRecipient.company+". Please share the current status and expected completion / delivery time. Thank you.");
  },[initialRecipient?.vendorId,initialRecipient?.operationId,initialRecipient?.phone,initialRecipient?.name,initialRecipient?.company,initialRecipient?.process,waContacts.length]);
  useEffect(()=>{
    if(!initialRecipient)return;
    if(!initialRecipient.phone){setTo("");setMessage("");return;}
    const digits=String(initialRecipient.phone).replace(/\D/g,"");
    const match=contacts.find(contact=>contact.phone.replace(/\D/g,"")===digits&&contact.optedIn);
    setTo(match?.phone||"");
    const subject=initialRecipient.process||"manufacturing follow-up";
    const operationRef=initialRecipient.operationId?" (AXIMACH operation "+initialRecipient.operationId.slice(0,8)+")":"";
    setMessage("Hello "+(initialRecipient.name||"")+", regarding "+subject+operationRef+" for "+initialRecipient.company+". Please share the current status and expected completion / delivery time. Thank you.");
  },[initialRecipient?.vendorId,initialRecipient?.operationId,initialRecipient?.phone,initialRecipient?.name,initialRecipient?.company,initialRecipient?.process,contacts.length]);

  const waBase=waUrl.trim().replace(/\/+$/,"");
  const isScopedUser = authMode==="users" && serverSession?.user.role!=="admin";
  const clearUserLocalCache = () => {
    updateManufacturingData(()=>emptyManufacturingData());
    setAllModuleRecords({});
    window.dispatchEvent(new Event("aximach-module-records-updated"));
    window.localStorage.removeItem("aximach.manufacturing.user-scope");
    window.localStorage.removeItem("aximach.module-records.user-scope");
    setContacts([]);setSchedules([]);setLogs([]);
    setWaContacts([]);setWaGroups([]);setWaSchedules([]);
    setWaConnected(false);setWaQr("");setWaUser("");
  };
  const waApiKey=apiKey;
  const waRequest=async(path:string,init:RequestInit={})=>{const response=await fetch(waBase+path,{...init,headers:{"content-type":"application/json","x-aximach-key":waApiKey,...(init.headers||{})}});const data=await response.json().catch(()=>({error:"WhatsApp bridge returned an unreadable response."}));if(!response.ok)throw new Error(data.error||("HTTP "+response.status));return data;};
  const verifiedWhatsAppPhone=normalizeWhatsAppPhone;
  const whatsappContactPhone=getWhatsAppContactPhone;
  const syncWhatsAppContactsToContact360=(incoming:WhatsAppContact[])=>{
    if(isScopedUser)return {added:0,updated:0,linkedToMaster:0,unassigned:0,withoutNumber:0};
    if(!incoming.length)return {added:0,updated:0,linkedToMaster:0,unassigned:0,withoutNumber:0};
    const current=readManufacturingData();
    const syncedAt=nowIso();
    const result=syncWhatsAppContactsIntoData(current,incoming,syncedAt,makeId);
    if(result.added||result.updated)updateManufacturingData(currentData=>syncWhatsAppContactsIntoData(currentData,incoming,syncedAt,makeId).data);
    return result;
  };
  const refreshWhatsApp=async()=>{if(isScopedUser){clearUserLocalCache();setWaError("WhatsApp bridge access is restricted to AXIMACH administrators.");return;}setBusy(true);setWaError("");try{if(!waApiKey.trim())throw new Error("AXIMACH shared API key is missing.");if(!isAllowedAxMachServiceUrl(waBase))throw new Error("Use HTTPS, localhost, or a private Wi-Fi address (10.x, 172.16–31.x, or 192.168.x). Public HTTP is blocked.");const h=await fetch(waBase+"/health");if(!h.ok)throw new Error("WhatsApp bridge health check failed.");const [st,co,gr,sc]=await Promise.all([waRequest("/api/whatsapp/status"),waRequest("/api/whatsapp/contacts"),waRequest("/api/whatsapp/groups"),waRequest("/api/whatsapp/schedules")]);setWaConnected(Boolean(st.connected));setWaQr(st.qrDataUrl||"");setWaUser(st.user||"");const contactRows:WhatsAppContact[]=co.contacts||[];setWaContacts(contactRows);setWaGroups(gr.groups||[]);setWaSchedules(sc.schedules||[]);const synced=syncWhatsAppContactsToContact360(contactRows);window.localStorage.setItem("aximach.whatsapp.url",waBase);window.localStorage.setItem("aximach.scheduler.key",apiKey);setApiError("");onNotice(st.connected?"WhatsApp connected. Contact 360: "+synced.added+" added, "+synced.updated+" updated, "+synced.linkedToMaster+" matched to existing accounts, "+synced.unassigned+" unassigned. No vendor records were created. Cross-device persistence depends on the scheduler data server being connected.":"Bridge reachable. Scan the QR code below from WhatsApp > Linked devices.");}catch(e){setWaConnected(false);setWaError(e instanceof Error?e.message:"Could not connect to WhatsApp bridge.");}finally{setBusy(false);}};
  const addWhatsAppSchedule=async()=>{setBusy(true);setWaError("");try{if(!waOptIn)throw new Error("Confirm you have permission to message this recipient.");const d=await waRequest("/api/whatsapp/schedules",{method:"POST",body:JSON.stringify({to:waTarget,message:waMessage,nextRunAt:new Date(waDue).toISOString(),repeat:waRepeat,optedIn:true,vendorId:initialRecipient?.vendorId||"",operationId:initialRecipient?.operationId||"",process:initialRecipient?.process||"",company:initialRecipient?.company||""})});setWaSchedules(prev=>[d.schedule,...prev]);setWaMessage("");onNotice("WhatsApp automation saved to the bridge server.");}catch(e){setWaError(e instanceof Error?e.message:"Could not save WhatsApp automation.");}finally{setBusy(false);}};
  const toggleWhatsAppSchedule=async(task:{id:string;enabled:boolean})=>{setBusy(true);setWaError("");try{const d=await waRequest("/api/whatsapp/schedules/"+task.id,{method:"PATCH",body:JSON.stringify({enabled:!task.enabled})});setWaSchedules(prev=>prev.map(x=>x.id===task.id?d.schedule:x));}catch(e){setWaError(e instanceof Error?e.message:"Could not update WhatsApp schedule.");}finally{setBusy(false);}};
  const visibleWaContacts=waContacts.filter(c=>(c.name+" "+c.notify+" "+whatsappContactPhone(c)).toLowerCase().includes(waSearch.toLowerCase().trim()));
  const visibleWaGroups=waGroups.filter(group=>(group.name+" "+group.id+" "+group.participants).toLowerCase().includes(waSearch.toLowerCase().trim()));
  const importWhatsAppContactsToContact360=()=>{if(isScopedUser){setWaError("WhatsApp contact import is administrator-only.");return;}if(!waContacts.length){setWaError("No WhatsApp contacts are synced yet. Link WhatsApp and refresh contacts first.");return;}const result=syncWhatsAppContactsToContact360(waContacts);onNotice("Contact 360 sync: "+result.added+" added, "+result.updated+" updated, "+result.linkedToMaster+" matched to existing company/customer/vendor records, "+result.unassigned+" kept unassigned, "+result.withoutNumber+" without a shared phone number. No vendor records were created.");};
  useEffect(()=>{if(isScopedUser){clearUserLocalCache();return;}if((window.location.protocol==="file:"||window.location.protocol==="aximach:")){if(apiUrl)window.localStorage.setItem("aximach.scheduler.url",apiUrl);if(apiKey)window.localStorage.setItem("aximach.scheduler.key",apiKey);if(waUrl)window.localStorage.setItem("aximach.whatsapp.url",waUrl);const timer=window.setTimeout(()=>{void refreshWhatsApp();},1800);return()=>window.clearTimeout(timer);}if(window.localStorage.getItem("aximach.scheduler.key"))void refreshWhatsApp();},[]);
  useEffect(()=>{if(isScopedUser){clearUserLocalCache();return;}const local=(window.location.protocol==="file:"||window.location.protocol==="aximach:");const pollBase=local?"http://127.0.0.1:8789":waBase;const pollKey=apiKey;if(!pollKey.trim())return;let cancelled=false;const poll=async()=>{try{const headers={"x-aximach-key":pollKey};const statusResponse=await fetch(pollBase+"/api/whatsapp/status",{headers});if(!statusResponse.ok)return;const status=await statusResponse.json();if(cancelled)return;setWaConnected(Boolean(status.connected));setWaQr(status.qrDataUrl||"");setWaUser(status.user||"");if(!status.connected)return;const [co,gr,sc]=await Promise.all([fetch(pollBase+"/api/whatsapp/contacts",{headers}),fetch(pollBase+"/api/whatsapp/groups",{headers}),fetch(pollBase+"/api/whatsapp/schedules",{headers})]);if(cancelled)return;if(co.ok){const rows:WhatsAppContact[]=(await co.json()).contacts||[];setWaContacts(previous=>JSON.stringify(previous)===JSON.stringify(rows)?previous:rows);syncWhatsAppContactsToContact360(rows);}if(gr.ok){const rows=(await gr.json()).groups||[];setWaGroups(previous=>JSON.stringify(previous)===JSON.stringify(rows)?previous:rows);}if(sc.ok){const rows=(await sc.json()).schedules||[];setWaSchedules(previous=>JSON.stringify(previous)===JSON.stringify(rows)?previous:rows);}}catch{/* bridge may be unavailable while starting */}};void poll();const timer=window.setInterval(()=>void poll(),3000);return()=>{cancelled=true;window.clearInterval(timer);};},[waBase,apiKey,isScopedUser]);

  const base=apiUrl.trim().replace(/\/+$/,"");
  const visibleContacts=contacts.filter(c=>(c.name+" "+c.company+" "+c.phone).toLowerCase().includes(contactSearch.toLowerCase().trim()));
  const request=async(path:string,init:RequestInit={},tokenOverride?:string,forceUserMode=authMode==="users")=>{const response=await fetch(base+path,{...init,headers:{"content-type":"application/json",...getServerAuthHeaders(forceUserMode?"":apiKey,base,tokenOverride,forceUserMode),...(init.headers||{})}});const data=await response.json().catch(()=>({error:"The service returned an unreadable response."}));if(!response.ok)throw new Error(data.error||("HTTP "+response.status));return data;};
  const connect=async()=>{
    const hadSavedSharedConnection=Boolean(window.localStorage.getItem("aximach.scheduler.url")&&window.localStorage.getItem("aximach.storage.mode")!=="local-only");
    setBusy(true);setApiError("");
    try{
      if(!isAllowedAxMachServiceUrl(base))throw new Error("Use HTTPS, localhost, or a private Wi-Fi address (10.x, 172.16–31.x, or 192.168.x). Public HTTP is blocked.");
      const healthResponse=await fetch(base+"/health",{cache:"no-store"});
      if(!healthResponse.ok)throw new Error("AXIMACH shared-data server health check failed.");
      const health=await healthResponse.json().catch(()=>({}));
      const userMode=health.authMode==="users";
      let session=userMode?readServerSession(base):null;
      let bearer="";
      if(userMode){
        setAuthMode("users");setServerAuthMode("users");
        if(session){
          const verified=await fetch(base+"/api/auth/session",{headers:{authorization:"Bearer "+session.token},cache:"no-store"});
          if(verified.ok){
            const identity=await verified.json();
            session={...session,user:identity.user,expiresAt:identity.expiresAt};
            saveServerSession(session,base);setServerSessionState(session);
          }else{clearServerSession();setServerSessionState(null);session=null;}
        }
        if(!session){
          clearUserLocalCache();
          if(!username.trim()||!password)throw new Error("This server uses individual accounts. Enter your username and password, then connect again.");
          const loginResponse=await fetch(base+"/api/auth/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({username:username.trim(),password})});
          const loginData=await loginResponse.json().catch(()=>({}));
          if(!loginResponse.ok)throw new Error(loginData.error||"User sign-in failed.");
          session={token:loginData.token,expiresAt:loginData.expiresAt,user:loginData.user,serverUrl:base} as ServerSession;
          saveServerSession(session,base);setServerSessionState(session);setPassword("");
        }
        bearer=session.token;
      }else{
        clearServerSession();setServerSessionState(null);setAuthMode("api-key");setServerAuthMode("api-key");
        if(!apiKey.trim())throw new Error("This server uses legacy API-key authentication. Enter the server API key and connect again.");
      }
      const adminAccess=!userMode||session?.user.role==="admin";
      const manufacturing=await request("/api/manufacturing-data",{},bearer,userMode);
      let c:any={contacts:[]},s:any={schedules:[],logs:[]},records:any={records:{},restoreGeneration:0};
      if(adminAccess)[c,s,records]=await Promise.all([request("/api/contacts",{},bearer,userMode),request("/api/schedules",{},bearer,userMode),request("/api/records",{},bearer,userMode)]);
      setContacts(c.contacts||[]);setSchedules(s.schedules||[]);setLogs(s.logs||[]);
      window.localStorage.setItem("aximach.scheduler.url",base);
      if(!userMode&&apiKey)window.localStorage.setItem("aximach.scheduler.key",apiKey);
      window.localStorage.setItem("aximach.storage.mode","shared-server");setStorageMode("shared-server");
      if(base.startsWith("http://")){const bridge=new URL(base);bridge.port="8789";const bridgeUrl=bridge.toString().replace(/\/$/,"");setWaUrl(bridgeUrl);window.localStorage.setItem("aximach.whatsapp.url",bridgeUrl);}
      const manufacturingGeneration=Number.isSafeInteger(manufacturing.restoreGeneration)?manufacturing.restoreGeneration:0;
      const savedManufacturingGeneration=window.localStorage.getItem("aximach.manufacturing.restore-generation");
      const replaceManufacturing=(userMode&&session?.user.role!=="admin")||(savedManufacturingGeneration!==null?Number(savedManufacturingGeneration)!==manufacturingGeneration:(hadSavedSharedConnection&&manufacturingGeneration>0));
      window.localStorage.setItem("aximach.manufacturing.restore-generation",String(manufacturingGeneration));
      if(manufacturing.data&&typeof manufacturing.data==="object"){
        updateManufacturingData((userMode&&session?.user.role!=="admin")||replaceManufacturing?()=>manufacturing.data:currentData=>mergeManufacturingData(currentData,manufacturing.data));
      }else if(replaceManufacturing){updateManufacturingData(()=>emptyManufacturingData());}
      else{updateManufacturingData(currentData=>({...currentData}));}
      if(adminAccess){
        const recordsGeneration=Number.isSafeInteger(records.restoreGeneration)?records.restoreGeneration:0;
        const savedRecordsGeneration=window.localStorage.getItem("aximach.module-records.restore-generation");
        const replaceModuleRecords=savedRecordsGeneration!==null?Number(savedRecordsGeneration)!==recordsGeneration:(hadSavedSharedConnection&&recordsGeneration>0);
        if(replaceModuleRecords)setAllModuleRecords((records.records||{}) as Record<string,ModuleRecord[]>);
        window.localStorage.setItem("aximach.module-records.restore-generation",String(recordsGeneration));
      }
      window.dispatchEvent(new Event("aximach-server-session-updated"));
      const synced=readManufacturingData();setConnected(true);setApiError("");
      onNotice(userMode
        ? session?.user.username+" signed in as "+session?.user.role+". Manufacturing records are limited to the assigned company/factory scope. Generic records, contacts, schedules and WhatsApp controls remain administrator-only."
        : "AXIMACH PC shared data connected and manufacturing records fetched: "+activeRows(synced.companies).length+" companies, "+activeRows(synced.purchaseOrders).length+" POs, "+activeRows(synced.components).length+" components and "+activeRows(synced.operations).length+" process operations. Shared sync is now active on this device.");
    }catch(e){setConnected(false);setApiError(e instanceof Error?e.message:"Connection failed.");}
    finally{setBusy(false);}
  };
  useEffect(()=>{
    if(!isAllowedAxMachServiceUrl(apiUrl))return;
    let cancelled=false;
    const verify=async()=>{
      try{
        const target=apiUrl.trim().replace(/\/+$/,"");
        const healthResponse=await fetch(target+"/health",{cache:"no-store"});
        if(!healthResponse.ok)throw new Error("Server unavailable");
        const health=await healthResponse.json().catch(()=>({}));
        if(health.authMode==="users"){
          setAuthMode("users");setServerAuthMode("users");
          const session=readServerSession(target);
          if(!session){if(!cancelled){setServerSessionState(null);setConnected(false);clearUserLocalCache();}return;}
          const response=await fetch(target+"/api/auth/session",{headers:{authorization:"Bearer "+session.token},cache:"no-store"});
          if(!response.ok){clearServerSession();if(!cancelled){setServerSessionState(null);setConnected(false);clearUserLocalCache();}return;}
          const identity=await response.json();
          const refreshed={...session,user:identity.user,expiresAt:identity.expiresAt};
          saveServerSession(refreshed,target);
          if(!cancelled){setServerSessionState(refreshed);setConnected(true);}
        }else{
          setAuthMode("api-key");setServerAuthMode("api-key");
          if(!apiKey.trim()){if(!cancelled)setConnected(false);return;}
          const response=await fetch(target+"/api/contacts",{headers:{"x-aximach-key":apiKey},cache:"no-store"});
          if(!response.ok)throw new Error("Server authentication failed");
          if(!cancelled)setConnected(true);
        }
      }catch{if(!cancelled)setConnected(false);}
    };
    void verify();
    const timer=window.setInterval(()=>void verify(),10000);
    return()=>{cancelled=true;window.clearInterval(timer);};
  },[apiUrl,apiKey]);
  const prepareSharedPcServer=async()=>{
    if(window.location.protocol!=="file:"&&window.location.protocol!=="aximach:"){
      onNotice("Enter the PC's private Wi-Fi server URL and API key, then press Connect / refresh shared data.");
      return;
    }
    setBusy(true);setApiError("");
    try{
      const response=await fetch("http://127.0.0.1:8787/api/connection-info",{cache:"no-store"});
      const info=await response.json();
      if(!response.ok||!Array.isArray(info.addresses))throw new Error("The PC shared-data server is not ready. Keep AXIMACH running on the PC and try again.");
      setLanInfo(info);setApiUrl("http://127.0.0.1:8787");
      const mode=info.authMode==="users"?"users":"api-key";setAuthMode(mode);setServerAuthMode(mode);if(info.apiKey)setApiKey(info.apiKey);
      onNotice(mode==="users"?"PC shared server uses individual accounts. Enter your AXIMACH username and password, then connect from this device.":"PC shared-server details loaded. Use a displayed LAN address and the server API key on Android, then connect.");
    }catch(error){setApiError(error instanceof Error?error.message:"Could not load the PC shared-server details.");}
    finally{setBusy(false);}
  };
  const signOut=async()=>{
    const session=readServerSession(base);
    if(session){try{await fetch(base+"/api/auth/logout",{method:"POST",headers:{authorization:"Bearer "+session.token}});}catch{/* local token is still cleared when server is unreachable */}}
    clearServerSession();setServerSessionState(null);setConnected(false);setAuthMode("users");setServerAuthMode("users");clearUserLocalCache();
    onNotice("Signed out of the AXIMACH account on this device. The local bearer token has been cleared.");
  };
  const useLocalOnly=()=>{
    window.localStorage.setItem("aximach.storage.mode","local-only");
    window.localStorage.removeItem("aximach.scheduler.url");
    setApiUrl("");
    setConnected(false);
    setStorageMode("local-only");
    window.dispatchEvent(new Event("aximach-storage-mode-change"));
    setLanInfo(null);
    setApiError("");
    onNotice("Local-only storage is active on this device. Manufacturing records remain in this device's local storage. The PC server and its data are not deleted; reconnect to the same shared server to resume cross-device sync.");
  };
  const refresh=async()=>{setBusy(true);setApiError("");try{const [c,s]=await Promise.all([request("/api/contacts"),request("/api/schedules")]);setContacts(c.contacts||[]);setSchedules(s.schedules||[]);setLogs(s.logs||[]);setConnected(true);}catch(e){setConnected(false);setApiError(e instanceof Error?e.message:"Refresh failed.");}finally{setBusy(false);}};
  const addContact=async()=>{setBusy(true);setApiError("");try{const d=await request("/api/contacts",{method:"POST",body:JSON.stringify({name,phone,company,optedIn})});setContacts(prev=>[...prev,d.contact]);setName("");setPhone("");setCompany("");setOptedIn(false);onNotice("Contact saved to the scheduler server.");}catch(e){setApiError(e instanceof Error?e.message:"Could not save contact.");}finally{setBusy(false);}};
  const addSchedule=async()=>{setBusy(true);setApiError("");try{const d=await request("/api/schedules",{method:"POST",body:JSON.stringify({to,message,nextRunAt:new Date(due).toISOString(),repeat,vendorId:initialRecipient?.vendorId||"",operationId:initialRecipient?.operationId||"",process:initialRecipient?.process||"",company:initialRecipient?.company||""})});setSchedules(prev=>[d.schedule,...prev]);setMessage("");onNotice("Schedule saved on the server. Actual sending still depends on valid Meta credentials and messaging policy.");}catch(e){setApiError(e instanceof Error?e.message:"Could not create schedule.");}finally{setBusy(false);}};
  const toggleSchedule=async(task:ApiSchedule)=>{setBusy(true);setApiError("");try{const d=await request("/api/schedules/"+task.id,{method:"PATCH",body:JSON.stringify({enabled:!task.enabled})});setSchedules(prev=>prev.map(x=>x.id===task.id?d.schedule:x));}catch(e){setApiError(e instanceof Error?e.message:"Could not update schedule.");}finally{setBusy(false);}};
  const downloadContacts=()=>{const csv=["name,phone,company,optedIn",...contacts.map(c=>[c.name,c.phone,c.company,String(c.optedIn)].map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(","))].join("\n");const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="aximach-contacts.csv";a.click();URL.revokeObjectURL(url);};
  return <section className="workspace-page">
    {notice&&<div className="notice-banner"><ShieldCheck size={16}/><span>{notice}</span><button onClick={()=>onNotice("")} aria-label="Dismiss notice"><X size={15}/></button></div>}
    <div className="workspace-topline"><button className="back-link" onClick={onBack}><ArrowRight size={15}/> Command centre</button><span className="demo-pill"><i/> SERVER-BACKED SCHEDULER CONNECTOR</span></div>
    <div className="workspace-title-row"><div><div className="eyebrow"><span className="eyebrow-mark"/> COMMUNICATION / CRM</div><h1>Follow-up centre<span>.</span></h1><p>Contacts, one-time and recurring individual messages, server schedules and send logs.</p></div><button className="button-quiet" onClick={downloadContacts} disabled={!contacts.length}><FileDown size={15}/> Export contacts CSV</button></div>
    <section className="surface-panel followup-list-panel scheduler-connect-panel"><div className="panel-heading"><div><h3><Plug size={17}/> Scheduler connection</h3><p>Connect to your PC-hosted private Wi-Fi server or a deployed AXIMACH server.</p></div><span className={"module-number "+(connected?"scheduler-connected":"")}>{connected?"CONNECTED":"NOT CONNECTED"}</span></div>
      <div className="scheduler-connect-form">
        <label>Shared AXIMACH data server URL<input value={apiUrl} onChange={e=>setApiUrl(e.target.value)} placeholder="http://192.168.x.x:8787 (same Wi-Fi) or HTTPS server"/></label>
        {authMode==="users"?<>
          <label>AXIMACH username<input autoComplete="username" value={username} onChange={e=>setUsername(e.target.value)} placeholder="Your assigned username"/></label>
          <label>AXIMACH password<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your account password"/></label>
          {serverSession?.user.role==="admin"&&<label>WhatsApp bridge key (optional; not used for AXIMACH data login)<input type="password" autoComplete="off" value={apiKey} onChange={e=>setApiKey(e.target.value)} placeholder="Separate WhatsApp bridge shared key"/></label>}
        </>:<label>Server API key<input type="password" autoComplete="off" value={apiKey} onChange={e=>setApiKey(e.target.value)} placeholder="Server AXIMACH_API_KEY"/></label>}
        <button className="button-primary" disabled={busy||!apiUrl.trim()||(authMode==="users"?(!username.trim()||(!password&&!serverSession)):!apiKey.trim())} onClick={connect}>{busy?"Connecting…":authMode==="users"?"Sign in / refresh manufacturing data":"Connect / refresh shared data"}</button>
        {serverSession&&<button type="button" className="button-quiet" disabled={busy} onClick={()=>void signOut()}>Sign out {serverSession.user.username}</button>}
        <button type="button" className="button-quiet" disabled={busy||storageMode==="local-only"} onClick={useLocalOnly}>Use local-only on this device</button>
      </div>
      <div className="module-safety-note"><ShieldCheck size={15}/><span><strong>Manufacturing storage mode: {storageMode==="local-only"?"LOCAL ONLY · THIS DEVICE":connected?"SHARED SERVER · CONNECTED":"SHARED SERVER · NOT CONNECTED"}.</strong> {authMode==="users"?"Named accounts use a temporary bearer session scoped to assigned companies/factories.":"Legacy mode uses a shared API key; restrict it to trusted devices."} Local-only data stays on this device.</span>{storageMode==="local-only"&&<button type="button" className="button-quiet compact-button" onClick={()=>void prepareSharedPcServer()}>Set up shared sync</button>}</div>
      {apiError&&<div className="scheduler-error"><ShieldAlert size={15}/>{apiError}</div>}
      <div className="module-safety-note"><ShieldCheck size={15}/><span>A Windows-installed AXIMACH can host the private server. Keep the PC and Android device on the same Wi-Fi and enter the PC LAN address on Android, not localhost. Public HTTP is blocked; use HTTPS or private LAN HTTP.</span></div>
      {lanInfo&&<div className="aximach-lan-share">
        <div className="aximach-lan-share-heading"><strong>PC → Android private Wi-Fi connection</strong><span>LOCAL SERVER READY</span></div>
        <p>On Android, enter one of these URLs as the Shared AXIMACH data server. Sign in with your assigned AXIMACH user account when user authentication is enabled.</p>
        <div className="aximach-lan-share-values">
          {lanInfo.addresses.map(address=><div className="aximach-lan-share-row" key={address}><code>{address}</code><button className="button-quiet compact-button" onClick={()=>{void navigator.clipboard?.writeText(address);}}>Copy data URL</button><button className="button-quiet compact-button" onClick={()=>{void navigator.clipboard?.writeText(address.replace(/:8787$/,":8789"));}}>Copy WhatsApp URL</button></div>)}
          {!lanInfo.addresses.length&&<small>No private Wi-Fi IPv4 address detected. Connect the PC to Wi-Fi/Ethernet and reopen this section.</small>}
          {lanInfo.apiKey&&<div className="aximach-lan-share-row"><code>{lanInfo.apiKey}</code><button className="button-quiet compact-button" onClick={()=>{void navigator.clipboard?.writeText(lanInfo.apiKey||"");}}>Copy API key</button></div>}
          {lanInfo.authMode==="users"&&!lanInfo.apiKey&&<small>Individual AXIMACH account sign-in is required; no shared data key is exposed.</small>}
        </div>
        <small>WhatsApp bridge (optional): use the same LAN address with port 8789, for example http://192.168.x.x:8789. The data server uses port 8787.</small>
      </div>}
    </section>
    {authMode==="users"&&serverSession?.user.role!=="admin"?(
      <section className="surface-panel followup-list-panel"><div className="panel-heading"><div><h3><ShieldCheck size={17}/> Scoped manufacturing access</h3><p>Signed in as {serverSession?.user.username||"user"} · {serverSession?.user.role||"not signed in"}</p></div></div><div className="module-safety-note"><ShieldCheck size={15}/><span>This account can access linked manufacturing records only within its assigned company/factory scope. Contacts, schedules, WhatsApp controls, generic legacy module records, and server backup/restore are administrator-only.</span></div></section>
    ):(
      <>
    <section className="surface-panel followup-list-panel scheduler-connect-panel">
      <div className="panel-heading"><div><h3><ScanLine size={17}/> QR-paired WhatsApp account</h3><p>Link your WhatsApp account once. Keep this service running on an always-on host with persistent disk.</p></div><span className={"module-number "+(waConnected?"scheduler-connected":"")}>{waConnected?"LINKED":"NOT LINKED"}</span></div>
      <div className="scheduler-connect-form"><label>WhatsApp bridge URL<input value={waUrl} onChange={e=>setWaUrl(e.target.value)} placeholder="http://192.168.x.x:8788 (PC Wi-Fi bridge) or HTTPS bridge"/></label><button className="button-primary" disabled={busy||!waUrl.trim()||!apiKey.trim()} onClick={refreshWhatsApp}>{busy?"Connecting…":"Connect / refresh QR"}</button><button className="button-quiet" disabled={busy||!waConnected} onClick={()=>{setWaQr("");refreshWhatsApp();}}>Refresh status</button></div>
      {waError&&<div className="scheduler-error"><ShieldAlert size={15}/>{waError}</div>}
      {waQr&&!waConnected&&<div className="wa-pairing-box"><img src={waQr} alt="WhatsApp linked-device QR code"/><div><strong>Scan with your phone</strong><p>WhatsApp → Settings → Linked devices → Link a device. Keep this page private; QR codes grant account access.</p></div></div>}
      {waConnected&&<div className="module-safety-note"><ShieldCheck size={15}/><span>WhatsApp linked. {waUser?"Session: "+waUser+". ":""}The phone and AXIMACH UI can be closed while the bridge server remains online. WhatsApp only shares phone numbers when the linked-device sync provides a phone-number JID or sender phone field; contacts with an internal LID and no number stay visibly unnumbered. This uses an unofficial WhatsApp Web library.</span></div>}
      <div className="wa-sync-grid">
        <div><div className="scheduler-subheading"><strong>Contact 360 · WhatsApp contacts</strong><span>{visibleWaContacts.length} / {waContacts.length} · {waContacts.filter(c=>whatsappContactPhone(c)).length} with numbers</span><button className="button-quiet compact-button" disabled={!waConnected||!waContacts.length} onClick={importWhatsAppContactsToContact360}><Users size={13}/> Import to Contact 360</button></div><label className="vendor-search scheduler-contact-search"><Search size={16}/><input value={waSearch} onChange={e=>setWaSearch(e.target.value)} placeholder="Search synced contacts and groups…"/></label><div className="wa-scroll-list">{visibleWaContacts.map(c=><button key={c.id} className={"scheduler-contact "+(waTarget===c.id?"scheduler-contact-active":"")} onClick={()=>setWaTarget(c.id)}><span className="scheduler-avatar"><Users size={15}/></span><span><strong>{c.name}</strong><small>{whatsappContactPhone(c) ? "+"+whatsappContactPhone(c) : "Phone number not shared by WhatsApp"}</small></span></button>)}{!visibleWaContacts.length&&<div className="vendor-empty">{waContacts.length?"No WhatsApp contacts match this search.":"No synced contacts yet. Pair the device and refresh after WhatsApp syncs contact history."}</div>}</div></div>
        <div><div className="scheduler-subheading"><strong>WhatsApp groups</strong><span>{visibleWaGroups.length} of {waGroups.length} groups</span></div><div className="wa-scroll-list">{visibleWaGroups.map(g=><button key={g.id} className={"scheduler-contact "+(waTarget===g.id?"scheduler-contact-active":"")} onClick={()=>setWaTarget(g.id)}><span className="scheduler-avatar"><Users size={15}/></span><span><strong>{g.name}</strong><small>{g.participants} participants</small></span></button>)}{!visibleWaGroups.length&&<div className="vendor-empty">{waGroups.length?"No WhatsApp groups match this search.":"No groups loaded. Refresh after pairing."}</div>}</div></div>
      </div>
      <div className="scheduler-grid">
        <section className="surface-panel scheduler-form-panel"><div className="panel-heading"><div><h3><CalendarClock size={17}/> QR-account automation</h3><p>One-time or recurring messages for a selected contact or group.</p></div></div>
          <div className="scheduler-form"><label>Recipient<input readOnly value={waTarget?(waContacts.find(c=>c.id===waTarget)?.name||waGroups.find(g=>g.id===waTarget)?.name||waTarget):""} placeholder="Choose a contact or group above"/></label><label>Message<textarea value={waMessage} onChange={e=>setWaMessage(e.target.value)} rows={4} placeholder="Write your WhatsApp message…"/></label><label>First send time<input type="datetime-local" value={waDue} onChange={e=>setWaDue(e.target.value)} min={new Date(Date.now()+60000).toISOString().slice(0,16)}/></label><label>Repeat<select value={waRepeat} onChange={e=>setWaRepeat(e.target.value as "once"|"daily"|"weekly")}><option value="once">One time only</option><option value="daily">Repeat daily</option><option value="weekly">Repeat weekly</option></select></label><label className="scheduler-optin"><input type="checkbox" checked={waOptIn} onChange={e=>setWaOptIn(e.target.checked)}/> I have permission to message this person/group and will honour opt-outs.</label><button className="button-primary" disabled={!waConnected||busy||!waTarget||!waMessage.trim()||!waDue||!waOptIn} onClick={addWhatsAppSchedule}><CalendarClock size={15}/> Save QR-account automation</button></div>
        </section>
        <section className="surface-panel scheduler-form-panel"><div className="panel-heading"><div><h3>QR-account schedules</h3><p>Stored by the bridge server; paused tasks can be resumed.</p></div></div>{waSchedules.length?<div className="scheduler-contact-list">{waSchedules.map(task=><div key={task.id} className="scheduler-contact"><span className="scheduler-avatar"><CalendarClock size={15}/></span><span><strong>{task.message.slice(0,68)}{task.message.length>68?"…":""}</strong><small>{task.to} · {task.repeat} · {task.nextRunAt?new Date(task.nextRunAt).toLocaleString():"completed"}</small>{task.lastError&&<small className="scheduler-error">{task.lastError}</small>}</span><button className="button-quiet compact-button" onClick={()=>toggleWhatsAppSchedule(task)}>{task.enabled?"Pause":"Resume"}</button></div>)}</div>:<div className="vendor-empty">No QR-account schedules yet.</div>}</section>
      </div>
      <div className="module-safety-note"><ShieldAlert size={15}/><span>Keep the bridge and persistent auth directory private. This is an unofficial WhatsApp Web integration and may break or trigger account restrictions. Do not send unsolicited messages. Schedules run only while the bridge host is online; group sends should be used only with appropriate permission.</span></div>
    </section>
    <div className="scheduler-grid">
      <section className="surface-panel scheduler-form-panel"><div className="panel-heading"><div><h3><Users size={17}/> Add contact</h3><p>Contacts are stored in the connected server, not synced from WhatsApp automatically.</p></div></div>
        <div className="scheduler-form"><label>Contact name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Vendor / customer name"/></label><label>Phone with country code<input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="9198XXXXXXXX"/></label><label>Company<input value={company} onChange={e=>setCompany(e.target.value)} placeholder="Company name (optional)"/></label><label className="scheduler-optin"><input type="checkbox" checked={optedIn} onChange={e=>setOptedIn(e.target.checked)}/> I have verified this person opted in to WhatsApp messages.</label><button className="button-primary" disabled={!connected||busy||!name.trim()||!phone.trim()||!optedIn} onClick={addContact}><Plus size={15}/> Save server contact</button></div>
        <div className="scheduler-subheading"><strong>Saved contacts</strong><span>{visibleContacts.length} of {contacts.length} contacts</span></div><label className="vendor-search scheduler-contact-search"><Search size={16}/><input value={contactSearch} onChange={e=>setContactSearch(e.target.value)} placeholder="Search contact name, company or phone…"/><button type="button" className="button-quiet compact-button" onClick={()=>setContactSearch("")} disabled={!contactSearch}>Clear</button></label>{contacts.length?<div className="scheduler-contact-list">{visibleContacts.map(c=><button key={c.id} className={"scheduler-contact "+(to===c.phone?"scheduler-contact-active":"")} onClick={()=>setTo(c.phone)}><span className="scheduler-avatar"><Users size={15}/></span><span><strong>{c.name}</strong><small>{c.company||"No company"} · +{c.phone}</small></span><span className={c.optedIn?"scheduler-optin-chip":"scheduler-noopt-chip"}>{c.optedIn?"Opt-in recorded":"No opt-in"}</span></button>)}{visibleContacts.length===0&&<div className="vendor-empty">No contact matches. Try another name or phone number.</div>}</div>:<div className="vendor-empty">Connect the scheduler and add an opted-in contact.</div>}
      </section>
      <section className="surface-panel scheduler-form-panel"><div className="panel-heading"><div><h3><CalendarClock size={17}/> Message automation</h3><p>Choose an opted-in individual contact, a future time and recurrence.</p></div></div>
        <div className="scheduler-form">{initialRecipient?.vendorId&&<div className="module-safety-note"><ShieldCheck size={14}/><span>Linked vendor: {initialRecipient.company} · Process: {initialRecipient.process||"Not specified"} · Operation ID: {initialRecipient.operationId||"Vendor-level reminder"}. The schedule will retain these references on the AXIMACH scheduler server.</span></div>}<label>Recipient<select value={to} onChange={e=>setTo(e.target.value)}><option value="">Select contact…</option>{contacts.filter(c=>c.optedIn&&(c.name+" "+c.company+" "+c.phone).toLowerCase().includes(contactSearch.toLowerCase().trim())).map(c=><option key={c.id} value={c.phone}>{c.name} · {c.phone}</option>)}</select></label><label>Message<textarea value={message} onChange={e=>setMessage(e.target.value)} rows={4} placeholder="Write the message to send…"/></label><label>First send time<input type="datetime-local" value={due} onChange={e=>setDue(e.target.value)} min={new Date(Date.now()+60000).toISOString().slice(0,16)}/></label><label>Repeat<select value={repeat} onChange={e=>setRepeat(e.target.value as "once"|"daily"|"weekly")}><option value="once">One time only</option><option value="daily">Repeat daily</option><option value="weekly">Repeat weekly</option></select></label><button className="button-primary" disabled={!connected||busy||!to||!message.trim()||!due} onClick={addSchedule}><CalendarClock size={15}/> Save schedule on server</button></div>
        <div className="module-safety-note"><ShieldAlert size={15}/><span>Repeat until reply is not enabled: reply webhooks and a safe stop-on-reply rule are still required. Only individual messages are supported; WhatsApp group sends and QR account sync are not implemented.</span></div>
      </section>
    </div>
    <section className="surface-panel followup-list-panel"><div className="panel-heading"><div><h3>Server schedules</h3><p>Runs while the scheduler service is online, even when this UI is closed.</p></div><button className="button-quiet compact-button" disabled={!connected||busy} onClick={refresh}><RotateCcw size={14}/> Refresh</button></div>
      {schedules.length===0?<div className="vendor-empty">No server schedules loaded yet.</div>:<div className="followup-table-wrap"><table className="followup-table"><thead><tr><th>Recipient</th><th>Vendor / process link</th><th>Next run</th><th>Repeat</th><th>Message</th><th>State</th><th>Action</th></tr></thead><tbody>{schedules.map(t=><tr key={t.id}><td>+{t.to}</td><td>{t.company||"—"}<small>{t.process||"No process link"}{t.operationId?" · OP "+t.operationId.slice(0,8):""}</small></td><td>{t.nextRunAt?new Date(t.nextRunAt).toLocaleString():"—"}</td><td>{t.repeat}</td><td>{t.message}</td><td>{t.lastError?"Paused · error":t.enabled?"Enabled":"Paused"}</td><td><button className="button-quiet compact-button" disabled={busy} onClick={()=>toggleSchedule(t)}>{t.enabled?<Pause size={13}/>:<Play size={13}/>} {t.enabled?"Pause":"Enable"}</button></td></tr>)}</tbody></table></div>}
    </section>
    <section className="surface-panel followup-list-panel"><div className="panel-heading"><div><h3><Activity size={17}/> Send log</h3><p>Provider acceptance/failure log. Delivery and replies require webhooks.</p></div><span className="module-number">{logs.length} EVENTS</span></div>{logs.length===0?<div className="vendor-empty">No send attempts logged by the scheduler yet.</div>:<div className="followup-table-wrap"><table className="followup-table"><thead><tr><th>Time</th><th>Schedule</th><th>Status</th><th>Details</th></tr></thead><tbody>{logs.slice(0,100).map(l=><tr key={l.id}><td>{new Date(l.at).toLocaleString()}</td><td>{l.scheduleId.slice(0,8)}</td><td>{l.status}</td><td>{l.detail}</td></tr>)}</tbody></table></div>}</section>
      </>
    )}
  </section>;
}


type ModuleProfile = { itemLabel: string; referenceLabel: string; ownerLabel: string; notesLabel: string; statuses: string[]; workflow: string[] };
const defaultProfile: ModuleProfile = { itemLabel: "Record name", referenceLabel: "Reference / identifier", ownerLabel: "Responsible person / company", notesLabel: "Notes / instructions", statuses: ["Open", "Planned", "In progress", "On hold", "Completed", "Cancelled"], workflow: ["Intake", "Review", "Work", "Verify", "Close"] };
const moduleProfiles: Record<string, ModuleProfile> = {
  "companies": { itemLabel:"Company / factory name",referenceLabel:"Company code / site code",ownerLabel:"Site manager",notesLabel:"Address, shifts, scope and operating notes",statuses:["Draft","Active","Paused","Under review","Archived"],workflow:["Company","Factory","Shifts","Permissions","Review"] },
  "customers": { itemLabel:"Customer / RFQ / sales order",referenceLabel:"RFQ / PO / order number",ownerLabel:"Customer owner / buyer",notesLabel:"Part, quantity, drawing revision, due date and commercial terms",statuses:["New RFQ","Costing","Quoted","Negotiation","Order confirmed","Lost","On hold"],workflow:["RFQ intake","Drawing review","Costing","Quotation","Order release"] },
  "purchasing": { itemLabel:"Purchase / subcontract order",referenceLabel:"PO / subcontract order number",ownerLabel:"Buyer / supplier",notesLabel:"Scope, quantity, rate, promised date and receipt evidence",statuses:["Draft","Approval pending","Sent","Acknowledged","Part received","Received","Closed","On hold"],workflow:["Requisition","Compare vendors","Approve","Send PO","Receive & reconcile"] },
  "components": { itemLabel:"Component / assembly name",referenceLabel:"Part number / drawing revision",ownerLabel:"Design owner",notesLabel:"Material, BOM, critical characteristics and drawing links",statuses:["Draft","Under engineering review","Released","Superseded","Obsolete","On hold"],workflow:["Part master","BOM","Drawing revision","Release","Impact review"] },
  "process-map": { itemLabel:"Process route / job",referenceLabel:"Part number / route revision",ownerLabel:"Process engineer",notesLabel:"Routing assumptions, setup requirements and quality gates",statuses:["Draft","Engineering review","Released","Running","On hold","Superseded"],workflow:["Define route","Assign resources","Quality gates","Approve revision","Track execution"] },
  "process-master": { itemLabel:"Process definition",referenceLabel:"Process code / revision",ownerLabel:"Process owner",notesLabel:"Inputs, parameters, equipment, controls and acceptance criteria",statuses:["Draft","Validated","Released","Under review","Retired"],workflow:["Define","Set parameters","Validate","Approve","Publish"] },
  "vendors": { itemLabel:"Vendor / sub-vendor",referenceLabel:"Vendor code / GSTIN",ownerLabel:"Vendor contact / relationship owner",notesLabel:"Processes, capacity, rates, certifications and escalation path",statuses:["Prospect","Qualification pending","Approved","Conditional","Blocked","Inactive"],workflow:["Discover","Qualify","Capability check","Approve","Monitor"] },
  "vendor-capability": { itemLabel:"Vendor capability",referenceLabel:"Capability ID / vendor code",ownerLabel:"Technical evaluator",notesLabel:"Machine envelope, tolerances, material range, certificates and evidence",statuses:["Unverified","Evidence requested","Under evaluation","Approved","Expired","Rejected"],workflow:["Claim","Evidence","Audit","Approve","Renew"] },
  "rates": { itemLabel:"Material / process rate",referenceLabel:"Rate code / supplier quote",ownerLabel:"Rate owner / source",notesLabel:"Grade, unit, currency, effective date, yield and source evidence",statuses:["Draft","Needs validation","Approved","Expired","Superseded"],workflow:["Capture","Validate source","Compare","Approve","Version"] },
  "inventory": { itemLabel:"Material lot / stock item",referenceLabel:"Item code / heat / lot number",ownerLabel:"Stores custodian",notesLabel:"Grade, location, quantity, reserved quantity and certificate",statuses:["Available","Reserved","Shortage","Quarantined","Scrap","Consumed"],workflow:["Receive","Inspect","Put away","Reserve","Issue / reconcile"] },
  "production": { itemLabel:"Production job / operation",referenceLabel:"Work order / operation number",ownerLabel:"Planner / cell lead",notesLabel:"Machine, shift, planned quantity, cycle time and constraints",statuses:["Planned","Ready","Running","Waiting","Blocked","Complete","Job Finished","On hold"],workflow:["Plan","Check capacity","Release","Execute","Report actuals"] },
  "shop-floor": { itemLabel:"Shop-floor scan / job traveller",referenceLabel:"QR / traveller / lot ID",ownerLabel:"Operator / shift lead",notesLabel:"Operation, good quantity, scrap, timestamps and custody event",statuses:["Not started","In progress","Waiting","Blocked","Reported","Verified"],workflow:["Scan","Verify job","Record work","Record quantity","Confirm handoff"] },
  "dispatch": { itemLabel:"Dispatch / consignment",referenceLabel:"Challan / shipment number",ownerLabel:"Dispatch coordinator / carrier",notesLabel:"Packages, documents, carrier, handoff and confirmed receipt",statuses:["Packing","Ready to dispatch","Dispatched","In transit","Delivered pending confirmation","Received","Exception"],workflow:["Pack","Documents","Handoff","Track","Confirm receipt"] },
  "quality": { itemLabel:"Inspection / nonconformance",referenceLabel:"Inspection plan / NCR number",ownerLabel:"Quality engineer / inspector",notesLabel:"Characteristic, tolerance, actual reading, gauge ID and evidence",statuses:["Planned","Inspecting","Pass","Hold","Nonconforming","Corrective action","Released"],workflow:["Plan inspection","Measure","Record evidence","Disposition","Authorise release"] },
  "tooling": { itemLabel:"Tool / fixture",referenceLabel:"Tool ID / asset number",ownerLabel:"Tool crib custodian",notesLabel:"Holder, offset, compatible machine, life limit and location",statuses:["Available","Issued","Near life limit","Under maintenance","Unavailable","Retired"],workflow:["Register","Verify compatibility","Issue","Track life","Return / inspect"] },
  "maintenance": { itemLabel:"Maintenance work order",referenceLabel:"Machine / asset ID",ownerLabel:"Maintenance technician",notesLabel:"Fault, safety isolation, parts, downtime and verification",statuses:["Reported","Triaged","Scheduled","In progress","Waiting for parts","Verified","Closed"],workflow:["Report fault","Assess risk","Plan work","Repair","Verify safe return"] },
  "workforce": { itemLabel:"Worker / skill qualification",referenceLabel:"Employee / qualification ID",ownerLabel:"Supervisor / trainer",notesLabel:"Skills, authorisations, expiry date, shift and training evidence",statuses:["Draft","Training required","Assessment pending","Qualified","Expired","Suspended"],workflow:["Define skill","Train","Assess","Authorise","Renew"] },
  "costing": { itemLabel:"Job cost estimate / cost sheet",referenceLabel:"Part / RFQ / cost revision",ownerLabel:"Estimator / finance reviewer",notesLabel:"Material, setup, cycle, tooling, outside services, yield, overhead and tax",statuses:["Draft","Estimating","Review pending","Approved estimate","Committed","Actuals reconciled","Closed"],workflow:["Estimate","Review assumptions","Approve","Capture actuals","Variance analysis"] },
  "invoices": { itemLabel:"Invoice / payment / cash item",referenceLabel:"Invoice / transaction reference",ownerLabel:"Accounts owner / approver",notesLabel:"Counterparty, amount, tax, due date, reconciliation and proof",statuses:["Draft","Approval pending","Due","Part paid","Paid","Disputed","Reconciled","Cancelled"],workflow:["Capture","Match PO / receipt","Approve","Pay / receive","Reconcile"] },
  "communications": { itemLabel:"Follow-up / communication task",referenceLabel:"Contact / RFQ / job reference",ownerLabel:"Assigned coordinator",notesLabel:"Channel, approved message, due date, reply and outcome",statuses:["Draft","Scheduled locally","Ready to send","Sent manually","Reply received","Done","Cancelled"],workflow:["Select contact","Prepare message","Approve","Send","Record reply"] },
  "risk": { itemLabel:"Risk / failure mode",referenceLabel:"Risk ID / affected job",ownerLabel:"Risk owner",notesLabel:"Cause, likelihood, impact, evidence, mitigation and trigger",statuses:["Identified","Assessing","Mitigation planned","Monitoring","Escalated","Closed"],workflow:["Identify","Score","Mitigate","Monitor trigger","Review outcome"] },
  "engineering-change": { itemLabel:"Engineering change request",referenceLabel:"ECR / ECO / revision",ownerLabel:"Change owner / approver",notesLabel:"Reason, affected BOMs, open jobs, inventory, suppliers and inspections",statuses:["Draft","Impact assessment","Approval pending","Approved","Implementing","Verified","Rejected"],workflow:["Raise change","Impact analysis","Approve","Implement","Verify & close"] },
  "reports": { itemLabel:"Report / KPI definition",referenceLabel:"Report ID / period",ownerLabel:"Report owner",notesLabel:"Metric definition, source, filters, refresh time and caveats",statuses:["Draft","Validating","Ready","Published","Needs review","Retired"],workflow:["Define KPI","Select source","Validate","Publish","Review accuracy"] },
  "export": { itemLabel:"Export job",referenceLabel:"Export ID / dataset",ownerLabel:"Requester / approver",notesLabel:"Format, filters, access scope, redactions and retention",statuses:["Requested","Validating","Approval pending","Ready","Downloaded","Expired","Rejected"],workflow:["Choose data","Apply scope","Preview","Approve","Generate export"] },
  "import": { itemLabel:"Import batch",referenceLabel:"Batch ID / source file",ownerLabel:"Data steward",notesLabel:"Mapping, duplicate policy, validation errors and reconciliation",statuses:["Uploaded","Mapping","Validation failed","Ready for review","Approved","Imported","Rolled back"],workflow:["Upload","Map columns","Validate","Preview changes","Commit / reconcile"] },
  "customer-portal": { itemLabel:"Customer portal access / case",referenceLabel:"Customer / order ID",ownerLabel:"Account owner",notesLabel:"Visibility scope, documents, order status and access approval",statuses:["Requested","Approval pending","Active","Suspended","Expired","Closed"],workflow:["Verify customer","Set scope","Approve access","Share status","Review access"] },
  "supplier-portal": { itemLabel:"Supplier portal access / submission",referenceLabel:"Supplier / PO ID",ownerLabel:"Supplier relationship owner",notesLabel:"RFQ response, acknowledgement, dispatch notice and certificates",statuses:["Invited","Awaiting response","Submitted","Under review","Accepted","Rejected","Suspended"],workflow:["Invite supplier","Receive submission","Validate","Accept / reject","Audit history"] },
  "integrations": { itemLabel:"Integration / connector",referenceLabel:"Connector ID / endpoint",ownerLabel:"Technical owner",notesLabel:"Data scope, credentials reference, sync direction, retries and health",statuses:["Not configured","Testing","Healthy","Degraded","Disabled","Failed"],workflow:["Configure","Limit permissions","Test","Enable","Monitor / revoke"] },
  "ai-policy": { itemLabel:"Automation / AI policy",referenceLabel:"Policy ID / version",ownerLabel:"Policy owner / approver",notesLabel:"Allowed actions, limits, stop conditions, evidence and escalation",statuses:["Draft","Review required","Approved","Active","Suspended","Retired"],workflow:["Define scope","Set limits","Test safely","Approve","Monitor / stop"] },
  "admin-security": { itemLabel:"Access / governance review",referenceLabel:"Review ID / user / role",ownerLabel:"Security reviewer",notesLabel:"Tenant scope, role grants, session evidence and audit trail",statuses:["Requested","Under review","Approved","Denied","Expired","Revoked"],workflow:["Request","Verify identity","Review least privilege","Approve","Audit / revoke"] },
  "continuity": { itemLabel:"Backup / recovery exercise",referenceLabel:"Run ID / incident ID",ownerLabel:"Recovery owner",notesLabel:"Backup point, RPO/RTO target, restore evidence and unresolved gaps",statuses:["Planned","Running","Passed","Failed","Remediation","Closed"],workflow:["Plan recovery","Verify backup","Restore","Validate integrity","Sign off"] }
};

type ModuleRecord = { id: string; title: string; reference: string; status: string; owner: string; linkedModule: string; notes: string; updatedAt: string; deletedAt?: string };
const MODULE_RECORDS_KEY = "aximach.moduleRecords.v1";
function getAllModuleRecords(): Record<string, ModuleRecord[]> {
  try { const raw = window.localStorage.getItem(MODULE_RECORDS_KEY); return raw ? JSON.parse(raw) as Record<string, ModuleRecord[]> : {}; } catch { return {}; }
}
function setAllModuleRecords(data: Record<string, ModuleRecord[]>) {
  try { window.localStorage.setItem(MODULE_RECORDS_KEY, JSON.stringify(data)); } catch { /* browser storage may be unavailable */ }
}
function mergeModuleRecordSets(local: Record<string, ModuleRecord[]>, remote: Record<string, ModuleRecord[]>) {
  const merged: Record<string, ModuleRecord[]> = {};
  const moduleIds = new Set([...Object.keys(local || {}), ...Object.keys(remote || {})]);
  for (const moduleId of moduleIds) {
    const rows = new Map<string, ModuleRecord>();
    for (const row of Array.isArray(remote?.[moduleId]) ? remote[moduleId] : []) if (row?.id) rows.set(row.id, row);
    for (const row of Array.isArray(local?.[moduleId]) ? local[moduleId] : []) {
      if (!row?.id) continue;
      const old = rows.get(row.id);
      const localTime = Date.parse(row.updatedAt || "") || 0;
      const remoteTime = Date.parse(old?.updatedAt || "") || 0;
      if (!old || localTime >= remoteTime) rows.set(row.id, row);
    }
    merged[moduleId] = [...rows.values()];
  }
  return merged;
}
function ModuleWorkspace({ module, onBack, onNotice, onOpenModules, onSelectModule }: { module: ModuleItem; onBack: () => void; onNotice: (value: string) => void; onOpenModules: () => void; onSelectModule: (id: string) => void }) {
  const Icon = module.icon;
  const profile = moduleProfiles[module.id] ?? defaultProfile;
  const { data: linkedManufacturing, update: updateLinkedManufacturing } = useManufacturingData();
  const [activeWorkflowStep, setActiveWorkflowStep] = useState(0);
  const [allRecords, setAllRecords] = useState<Record<string, ModuleRecord[]>>(() => getAllModuleRecords());
  const [recordSync, setRecordSync] = useState<"local" | "syncing" | "synced" | "error">("local");
  useEffect(() => {
    let cancelled = false;
    let busy = false;
    let syncPending = false;

    const sync = async () => {
      if (busy) { syncPending = true; return; }
      const base = (window.localStorage.getItem("aximach.scheduler.url") || "").trim().replace(/\/+$/, "");
      const key = window.localStorage.getItem("aximach.scheduler.key") || "";
      const session = readServerSession(base);
      const userMode = getServerAuthMode() === "users";
      if (!base || (userMode ? !session : !key && !session) || (session && session.user.role !== "admin")) { if (!cancelled) setRecordSync("local"); return; }

      busy = true;
      const headers = { "content-type": "application/json", ...getServerAuthHeaders(key,base,undefined,userMode) };
      try {
        do {
          syncPending = false;
          const beforeFetch = getAllModuleRecords();
          const response = await fetch(base + "/api/records", { headers });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || "Record sync failed");
          if (cancelled) return;

          const remote = (data.records || {}) as Record<string, ModuleRecord[]>;
          const generationKey = "aximach.module-records.restore-generation";
          const savedGeneration = window.localStorage.getItem(generationKey);
          const receivedGeneration = Number.isSafeInteger(data.restoreGeneration) ? data.restoreGeneration : 0;
          const hasPreviouslySavedConnection = Boolean(window.localStorage.getItem("aximach.scheduler.url") && (window.localStorage.getItem("aximach.scheduler.key") || readServerSession(base)) && window.localStorage.getItem("aximach.storage.mode") !== "local-only");
          const generationChanged = savedGeneration !== null && Number(savedGeneration) !== receivedGeneration;
          const restoredBeforeThisDeviceWasUpgraded = savedGeneration === null && hasPreviouslySavedConnection && receivedGeneration > 0;
          if (generationChanged || restoredBeforeThisDeviceWasUpgraded) {
            window.localStorage.setItem(generationKey, String(receivedGeneration));
            setAllModuleRecords(remote);
            if (!cancelled) setAllRecords(remote);
            syncPending = false;
            break;
          }
          if (savedGeneration === null) window.localStorage.setItem(generationKey, String(receivedGeneration));
          const local = getAllModuleRecords();
          if (JSON.stringify(local) !== JSON.stringify(beforeFetch)) syncPending = true;
          const merged = mergeModuleRecordSets(local, remote);
          if (JSON.stringify(merged) !== JSON.stringify(remote)) {
            setRecordSync("syncing");
            const write = await fetch(base + "/api/records", { method: "PUT", headers, body: JSON.stringify({ records: merged, restoreGeneration: receivedGeneration }) });
            const saved = await write.json().catch(() => ({}));
            if (!write.ok) throw new Error(saved.error || "Could not persist merged module records");
            const latestLocal = getAllModuleRecords();
            if (JSON.stringify(latestLocal) !== JSON.stringify(local)) syncPending = true;
            const finalRecords = mergeModuleRecordSets(latestLocal, (saved.records || merged) as Record<string, ModuleRecord[]>);
            setAllModuleRecords(finalRecords);
            if (!cancelled) setAllRecords(finalRecords);
          } else if (JSON.stringify(merged) !== JSON.stringify(local)) {
            setAllModuleRecords(merged);
            if (!cancelled) setAllRecords(merged);
          }
        } while (syncPending && !cancelled);

        if (!cancelled) setRecordSync("synced");
      } catch {
        if (!cancelled) setRecordSync("error");
      } finally {
        busy = false;
        if (syncPending && !cancelled) void sync();
      }
    };

    const refreshLocal = () => {
      const latest = getAllModuleRecords();
      setAllRecords(latest);
      void sync();
    };
    const syncWhenActive = () => {
      if (document.visibilityState !== "hidden") void sync();
    };

    window.addEventListener("aximach-module-records-updated", refreshLocal);
    window.addEventListener("storage", refreshLocal);
    window.addEventListener("focus", syncWhenActive);
    window.addEventListener("online", syncWhenActive);
    window.addEventListener("aximach-server-session-updated", syncWhenActive);
    document.addEventListener("visibilitychange", syncWhenActive);
    void sync();
    const timer = window.setInterval(() => { void sync(); }, 2500)
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener("aximach-module-records-updated", refreshLocal);
      window.removeEventListener("storage", refreshLocal);
      window.removeEventListener("focus", syncWhenActive);
      window.removeEventListener("online", syncWhenActive);
      window.removeEventListener("aximach-server-session-updated", syncWhenActive);
      document.removeEventListener("visibilitychange", syncWhenActive);
    };
  }, []);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [draft, setDraft] = useState({ title: "", reference: "", status: "Open", owner: "", linkedModule: "", notes: "" });
  const currentServerUrl=(window.localStorage.getItem("aximach.scheduler.url")||"").trim();
  const currentUserSession=readServerSession(currentServerUrl);
  const restrictedModuleRecords=getServerAuthMode()==="users"&&currentUserSession?.user.role!=="admin";
  const records = restrictedModuleRecords?[]:(allRecords[module.id] ?? []).filter(record => !record.deletedAt);
  const related = modules.filter((item) => item.id !== module.id && [module.group, "Engineering", "Operations", "Governance", "Supply Network", "Commercial", "Finance", "Connections"].includes(item.group)).slice(0, 8);
  const filtered = records.filter((record) => (record.title + " " + record.reference + " " + record.status + " " + record.owner + " " + record.notes).toLowerCase().includes(search.toLowerCase()));
  const persist = (next: Record<string, ModuleRecord[]>) => {
    if(restrictedModuleRecords){onNotice("Generic module records are administrator-only until their company/factory ownership is defined. Use the linked manufacturing records for your assigned scope.");return;}
    const latestLocal = getAllModuleRecords();
    const updated = mergeModuleRecordSets(latestLocal, next);
    setAllRecords(updated);
    setAllModuleRecords(updated);
    window.dispatchEvent(new Event("aximach-module-records-updated"));
    const base = (window.localStorage.getItem("aximach.scheduler.url") || "").trim().replace(/\/+$/, "");
    const key = window.localStorage.getItem("aximach.scheduler.key") || "";
    setRecordSync(base && key && !restrictedModuleRecords ? "syncing" : "local");
  };
  const resetForm = () => { setDraft({ title: "", reference: "", status: "Open", owner: "", linkedModule: "", notes: "" }); setEditingId(""); setShowForm(false); };
  const saveRecord = () => {
    if (!draft.title.trim()) { onNotice("Enter a record name before saving."); return; }
    const record: ModuleRecord = { ...draft, title: draft.title.trim(), id: editingId || "rec-" + Date.now().toString(36), updatedAt: new Date().toISOString() };
    const current = records.filter((item) => item.id !== editingId);
    persist({ ...allRecords, [module.id]: [record, ...current] });
    resetForm();
    onNotice(recordSync === "synced" ? "Record saved and synced to the AXIMACH server." : "Record saved on this device. Connect the scheduler server to enable shared backup and cross-device sync.");
  };
  const editRecord = (record: ModuleRecord) => { setDraft({ title: record.title, reference: record.reference, status: record.status, owner: record.owner, linkedModule: record.linkedModule, notes: record.notes }); setEditingId(record.id); setShowForm(true); };
  const removeRecord = (id: string) => {
    if (!window.confirm("Remove this record from the current module? The deletion will sync to other AXIMACH devices when the shared server is connected.")) return;
    const stamp = new Date().toISOString();
    const rows = allRecords[module.id] || [];
    persist({ ...allRecords, [module.id]: rows.map(item => item.id === id ? { ...item, deletedAt: stamp, updatedAt: stamp } : item) });
    onNotice("Record archived from this module. Its deletion marker will sync to other AXIMACH devices.");
  };
  const exportRecords = () => { const blob = new Blob([JSON.stringify({ module: module.id, exportedAt: new Date().toISOString(), records }, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "aximach-" + module.id + "-records.json"; a.click(); URL.revokeObjectURL(url); onNotice("Module records exported as JSON."); };
  const totalLinked = Object.values(allRecords).flat().filter((record) => !record.deletedAt && record.linkedModule).length;
  const productionJobRows = module.id === "production"
    ? activeRows(linkedManufacturing.purchaseOrders).flatMap(po => po.lines.filter(line => !line.deletedAt).map(line => ({
        po, line,
        component: linkedManufacturing.components.find(component => component.id === line.componentId),
        company: linkedManufacturing.companies.find(company => company.id === po.companyId),
        operationCount: linkedManufacturing.operations.filter(operation => operation.poId === po.id && operation.poLineId === line.id).length
      })))
    : [];
  const updateProductionJob = (poId: string, lineId: string, finished: boolean) => {
    const stamp = nowIso();
    const po = linkedManufacturing.purchaseOrders.find(item => item.id === poId);
    const line = po?.lines.find(item => item.id === lineId);
    if (!po || !line) return;
    const incomplete = linkedManufacturing.operations.filter(operation => operation.poId === poId && operation.poLineId === lineId && operation.status !== "Complete");
    if (finished && incomplete.length && !window.confirm(incomplete.length + " route operation(s) are not marked Complete. Mark the job Finished anyway? Operation statuses and history will remain unchanged.")) return;
    updateLinkedManufacturing(current => ({
      ...current,
      purchaseOrders: current.purchaseOrders.map(order => order.id !== poId ? order : {
        ...order, updatedAt: stamp,
        lines: order.lines.map(item => item.id !== lineId ? item : {
          ...item, jobStatus: finished ? "Finished" : "In progress",
          jobFinishedAt: finished ? stamp : undefined
        })
      })
    }));
    onNotice(finished
      ? "PO line job marked Finished. Operation status and quantity history were not changed."
      : "PO line job reopened as In progress. Existing operation history was retained.");
  };
  return (
    <section className="workspace-page module-functional-page">
      <div className="workspace-topline"><button className="back-link" onClick={onBack}><ArrowRight size={15} /> Command centre</button><span className="demo-pill"><i /> LOCAL WORKSPACE</span></div>
      <div className="module-hero">
        <div className="module-hero-icon animated-module-icon"><Icon size={27} /></div>
        <div className="module-hero-copy"><div className="eyebrow"><span className="eyebrow-mark" /> {module.group.toUpperCase()} / AXIMACH MODULE</div><h1>{module.title}<span>.</span></h1><p>{module.description}</p></div>
        <button className="button-quiet" onClick={onOpenModules}><LayoutGrid size={16} /> All modules</button>
      </div>
      {module.id === "production" && <section className="surface-panel production-job-register">
        <div className="panel-heading"><div><div className="eyebrow"><span className="eyebrow-mark"/> PO-LINE JOB LIFECYCLE</div><h3>Production jobs ({productionJobRows.length})</h3><p>Job Finished / In Progress is tracked separately from every operation's Complete status.</p></div><button className="button-quiet compact-button" onClick={() => onSelectModule("process-map")}><Workflow size={14}/> Open 3D process plan</button></div>
        {productionJobRows.length ? <div className="costing-table-wrap"><table className="costing-table"><thead><tr><th>Purchase order</th><th>Part / component</th><th>Quantity</th><th>Delivery target</th><th>Route steps</th><th>Job status</th><th>Action</th></tr></thead><tbody>
          {productionJobRows.map(({po,line,component,company,operationCount}) => {
            const finished = line.jobStatus === "Finished";
            return <tr key={po.id + ":" + line.id}>
              <td><strong>{po.number}</strong><small>{company?.name || "Company"}</small></td>
              <td><strong>{component?.partNumber || "Component master missing"}</strong><small>{component?.name || "PO line retained"}</small></td>
              <td>{line.quantity.toLocaleString("en-IN")} pcs</td>
              <td>{line.targetDelivery || po.targetDelivery || "—"}</td>
              <td>{operationCount} operations</td>
              <td><span className={"record-state " + (finished ? "state-selected" : "state-open")}>{finished ? "Job Finished" : "In Progress"}</span>{finished && line.jobFinishedAt && <small>{new Date(line.jobFinishedAt).toLocaleDateString("en-IN")}</small>}</td>
              <td><div className="production-job-actions"><button className={finished ? "button-quiet compact-button" : "button-primary compact-button"} onClick={() => updateProductionJob(po.id,line.id,!finished)}>{finished ? <RotateCcw size={12}/> : <Check size={12}/>} {finished ? "Reopen job" : "Mark finished"}</button><button className="button-quiet compact-button" onClick={() => onSelectModule("process-map")}><Workflow size={12}/> Route</button></div></td>
            </tr>;
          })}
        </tbody></table></div> : <div className="module-empty-state"><Package size={24}/><h3>No production PO lines yet</h3><p>Real production jobs appear here after a component line is saved in Purchase Orders.</p><button className="button-primary" onClick={() => onSelectModule("purchasing")}><Plus size={14}/> Open purchase orders</button></div>}
      </section>}
      {module.id === "production" && <section className="production-route-launcher surface-panel">
        <span className="production-route-launcher-icon"><Workflow size={21}/></span>
        <div><div className="eyebrow"><span className="eyebrow-mark"/> LIVE PO-LINKED PRODUCTION ROUTE</div><h3>3D process graph & job completion</h3><p>Open the actual PO component route to view interactive 3D operations, branches, quantities, simulation preview and the separate Job Finished / Reopen job control. This does not replace your Production & Capacity records.</p></div>
        <button className="button-primary" onClick={() => onSelectModule("process-map")}><Workflow size={15}/> Open 3D process planning</button>
      </section>}
      <section className="module-workflow-strip surface-panel" aria-label={module.title + " workflow"}>
        <div className="module-workflow-heading"><div><div className="eyebrow"><span className="eyebrow-mark" /> MODULE-SPECIFIC WORKFLOW</div><strong>{profile.workflow[activeWorkflowStep]}</strong><small>Select a stage to start a record at that point in the workflow.</small></div><span className="module-number">STEP {activeWorkflowStep + 1} / {profile.workflow.length}</span></div>
        <div className="module-workflow-steps">{profile.workflow.map((stage, index) => <button key={stage} className={"module-workflow-step " + (index === activeWorkflowStep ? "workflow-step-active" : index < activeWorkflowStep ? "workflow-step-done" : "")} onClick={() => { setActiveWorkflowStep(index); setDraft({ title:"", reference:"", status:profile.statuses[Math.min(index, profile.statuses.length - 1)], owner:"", linkedModule:"", notes:stage + " stage: add the required evidence, owner and acceptance criteria." }); setEditingId(""); setShowForm(true); }}><span>{index < activeWorkflowStep ? <Check size={13}/> : String(index + 1).padStart(2,"0")}</span><strong>{stage}</strong><ArrowRight size={13}/></button>)}</div>
      </section>
      <div className="module-action-bar">
        <label className="module-record-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={"Search " + module.title.toLowerCase() + " records…"} /></label>
        <button className="button-primary" onClick={() => { setDraft({ title: "", reference: "", status: profile.statuses[0], owner: "", linkedModule: "", notes: "" }); setEditingId(""); setShowForm(true); }}><Plus size={15} /> Add {profile.itemLabel.toLowerCase()}</button>
        <button className="button-quiet" onClick={exportRecords}><FileDown size={15} /> Export</button>
      </div>
      {showForm && <section className="surface-panel module-record-form-panel">
        <div className="panel-heading"><div><h3>{editingId ? "Edit record" : "Create " + module.title + " record"}</h3><p>Required: record name. Storage: {recordSync === "synced" ? "server synced" : recordSync === "syncing" ? "syncing to server…" : recordSync === "error" ? "sync failed — local copy retained" : "local device only until server connection is configured"}.</p></div><button className="icon-control" onClick={resetForm} aria-label="Close editor"><X size={15} /></button></div>
        <div className="module-record-form">
          <label>{profile.itemLabel} *<input autoFocus value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} placeholder={"Enter " + profile.itemLabel.toLowerCase()} /></label>
          <label>{profile.referenceLabel}<input value={draft.reference} onChange={(event) => setDraft({ ...draft, reference: event.target.value })} placeholder={profile.referenceLabel} /></label>
          <label>Lifecycle status<select value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value })}>{profile.statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
          <label>{profile.ownerLabel}<input value={draft.owner} onChange={(event) => setDraft({ ...draft, owner: event.target.value })} placeholder={profile.ownerLabel} /></label>
          <label>Link to another module<select value={draft.linkedModule} onChange={(event) => setDraft({ ...draft, linkedModule: event.target.value })}><option value="">No linked module</option>{modules.filter((item) => item.id !== module.id).map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
          <label className="module-form-wide">{profile.notesLabel}<input value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} placeholder={profile.notesLabel} /></label>
          <div className="module-form-actions"><button className="button-primary" onClick={saveRecord}><Check size={14} /> Save record</button><button className="button-quiet" onClick={resetForm}>Cancel</button></div>
        </div>
      </section>}
      <div className="module-workbench-grid">
        <section className="surface-panel module-records-panel">
          <div className="panel-heading"><div><div className="eyebrow"><span className="eyebrow-mark" /> RECORDS / WORK ITEMS</div><h3>{module.title}</h3><p>{records.length} saved locally · {filtered.length} shown</p></div><span className="module-number">{String(modules.findIndex((item) => item.id === module.id) + 3).padStart(2, "0")} / 20</span></div>
          {filtered.length ? <div className="module-record-list">{filtered.map((record) => <article className="module-record-card" key={record.id}>
            <div className="module-record-mark"><Icon size={18} /></div><div className="module-record-copy"><strong>{record.title}</strong><span>{record.reference || "No reference"} · {record.owner || "Unassigned"}</span><p>{record.notes || "No notes added."}</p>{record.linkedModule && <button className="inline-module-link" onClick={() => onSelectModule(record.linkedModule)}><GitBranch size={13} /> Open linked {modules.find((item) => item.id === record.linkedModule)?.title ?? "module"} <ArrowUpRight size={13} /></button>}</div>
            <div className="module-record-card-actions"><span className={"record-state state-" + record.status.toLowerCase().replace(/[^a-z]+/g, "-")}>{record.status}</span><button onClick={() => editRecord(record)}>Edit</button><button onClick={() => removeRecord(record.id)}>Delete</button></div>
          </article>)}</div> : <div className="module-empty-state"><div className="module-empty-icon"><Icon size={25} /></div><h3>{search ? "No matching records" : "Start using this module"}</h3><p>{search ? "Try another search term or clear the search." : "Create your first record. Then link it to another AXIMACH module to build a connected workflow."}</p>{!search && <button className="button-primary" onClick={() => setShowForm(true)}><Plus size={15} /> Create first record</button>}</div>}
          <div className="module-storage-note"><ShieldCheck size={14} /> Saved in this browser only · no shared database is connected yet.</div>
        </section>
        <aside className="surface-panel module-connection-panel"><div className="panel-heading"><div><div className="eyebrow"><span className="eyebrow-mark" /> CROSS-MODULE LINKS</div><h3>Connected workspaces</h3><p>{totalLinked} linked records across local modules</p></div></div>
          {related.map((item) => { const RelatedIcon = item.icon; return <button className="related-row" key={item.id} onClick={() => onSelectModule(item.id)}><span className="related-icon"><RelatedIcon size={16} /></span><span><strong>{item.title}</strong><small>{(allRecords[item.id] ?? []).length} local records · {item.group}</small></span><ArrowUpRight size={14} /></button>; })}
          <button className="related-all" onClick={onOpenModules}>Browse all {modules.length} modules <ArrowRight size={14} /></button>
        </aside>
      </div>
      <div className="module-safety-note"><ShieldCheck size={16} /><span>This workspace now supports local create, edit, delete, search, export and navigation links. It is not a production database; multi-user sync, server permissions, automated external actions and audit-grade persistence remain to be implemented.</span></div>
    </section>
  );
}

export default App;
