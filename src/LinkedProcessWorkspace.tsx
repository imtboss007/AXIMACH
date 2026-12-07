import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Handle, MarkerType, Position, useNodesInitialized, useReactFlow } from "@xyflow/react";
import type { Edge, Node, NodeProps, NodeTypes } from "@xyflow/react";
import "@xyflow/react/style.css";
import { Activity, ArrowDown, ArrowRight, ArrowUp, Boxes, CalendarClock, Check, CircleDollarSign, ClipboardCheck, FileText, FileDown, Maximize2, Minimize2, Printer, GitBranch, Package, Plus, Search, ShieldAlert, ShieldCheck, Truck, Users, Workflow, Wrench, X, Trash2 } from "lucide-react";
import { activeRows, makeId, nowIso, useManufacturingData, type ComponentTransportLegRecord, type LifecycleStatus, type MaterialCostEntryRecord, type MaterialProcessLinkRecord, type MaterialRecord, type OperationRecord, type ProcessDefinitionRecord, type PurchaseOrderLine, type TransportRouteRecord, type TransportTripDirection } from "./manufacturingData";
import { getProductionRouteMetrics, getRequiredRouteOperations, inheritsRouteInclusion } from "./productionRouteMetrics.mjs";
import SearchablePicker from "./SearchablePicker";
import SearchableMultiSelect from "./SearchableMultiSelect";
import { ComponentIcon, ProcessIcon } from "./IconStudio";
import ProcessUniverse3D from "./ProcessUniverse3D";
import PartMaterialCostingPanel from "./PartMaterialCostingPanel";
import TransportRecordInspector from "./TransportRecordInspector";
import MaterialTransportRecordInspector from "./MaterialTransportRecordInspector";
import { transportPopupAnchor, transportPopupAnchorFromPoint } from "./transportPopup";
import { RouteLayoutPicker, RouteConnectorLegend as RouteLayoutConnectorLegend, useRouteLayout } from "./RouteLayoutPicker";
import { buildRouteFlowOperationPositions } from "./routeFlowLayout.js";
import { MaterialFlowMarker } from "./MaterialFlowMarker";
import { RouteConnectorLegend as MaterialRouteConnectorLegend } from "./RouteConnectorLegend";
import { ManufacturingGraphCanvas } from "./ManufacturingGraphCanvas";
import { ManufacturingGraphPorts } from "./ManufacturingGraphPorts";
import { assignManufacturingGraphPorts, filterManufacturingGraphEdgesToFocus, manufacturingGraphEdgeKey, routeRelationshipEdgeGeometry } from "./manufacturingGraphLayout.mjs";
import { getRelationshipConnectorStyle } from "./routeRelationshipStyles.mjs";
import TransportRoutingDemo from "./TransportRoutingDemo";
import { VehicleIcon as VehicleTypeIcon, getVehicleVisual, VEHICLE_TYPES } from "./TransportVehicle";
import { parseTransportStopManifestText, serializeTransportStopManifest } from "./transportStops.mjs";
import VehicleTypePicker from "./VehicleTypePicker";
import { resolveProcessColor } from "./processPalette";
import { getEligibleMachineAssets, validateMachineAssignment } from "./machineCapabilities.mjs";
import { getMachineAvailability, validateMachineSchedule } from "./machineMaintenance.mjs";
import { getEligibleToolingAssets, getEligibleFixtureAssets, validateOperationResourceAssignments } from "./manufacturingResourceCompatibility.mjs";

type LinkedNavigationContext = { companyId?: string; poId?: string; poLineId?: string; componentId?: string; operationId?: string; vendorId?: string; routeId?: string; subtab?: string };
type Props = { initialContext?: LinkedNavigationContext; onBack: () => void; onNotice: (value: string) => void; notice: string; onSelectModule: (id: string, context?: LinkedNavigationContext) => void; onOpenIconStudio?: (processDefinitionId?: string) => void; onScheduleVendor?: (vendorId:string, operationId:string, processName:string) => void };
type ProcessExportField = "company" | "po" | "component" | "componentNumber" | "operation" | "category" | "subcategory" | "execution" | "machine" | "description" | "vendor" | "transportVendor" | "transportRoute" | "vehicle" | "quantity" | "quantityUnit" | "completed" | "rejected" | "status" | "tolerance" | "inspection" | "paymentStatus" | "paidAmount" | "plannedStart" | "plannedEnd" | "price" | "transportCost" | "transportLegCost" | "amount" | "combinedAmount";
function RouteConnectorLegend({compact=false}:{compact?:boolean}) {
  return compact ? <RouteLayoutConnectorLegend compact/> : <MaterialRouteConnectorLegend/>;
}

type ProcessMapGraphNodeData = {title:string;detail:string;kind:string;accent:string;status?:string;vehicleType?:string;tripCount?:number;pickupCount?:number;dropCount?:number;actionLabel?:string;onAction?:()=>void;ports?:Array<{id:string;type:"source"|"target";position:"left"|"right"|"top"|"bottom";offset:number}>};
type ProcessMapGraphNode = Node<ProcessMapGraphNodeData,"processMapEntity">;
function ProcessMapGraphCard({data}:NodeProps<ProcessMapGraphNode>) {
  const isTransport=data.kind.includes("TRANSPORT");
  const vehicleType=data.vehicleType||"truck";
  if(isTransport){
    const visual=getVehicleVisual(vehicleType);
    const description=[data.title,data.detail,data.status].filter(Boolean).join(" · ");
    return <div className={"process-map-transport-icon-node vehicle-"+visual.className}
      data-vehicle={vehicleType} style={{"--vehicle-color":visual.color} as CSSProperties}>
      <ManufacturingGraphPorts ports={data.ports} transport/>
      <button type="button" className="nodrag" title={description||vehicleType}
        aria-label={"Open "+vehicleType+" transport details: "+description}
        onPointerDown={event=>event.stopPropagation()}
        onClick={event=>{event.stopPropagation();data.onAction?.();}}>
        <VehicleTypeIcon vehicleType={vehicleType} size={31}/>
        {(data.tripCount||0)>1&&<small className="process-map-transport-trip-count">×{data.tripCount}</small>}
        {((data.pickupCount||0)>1||(data.dropCount||0)>1)&&<small className="ax-transport-endpoint-count" aria-hidden="true">{(data.pickupCount||0)+"→"+(data.dropCount||0)}</small>}
      </button>
    </div>;
  }
  return <article className="process-map-graph-card" style={{"--process-map-accent":data.accent} as CSSProperties}>
    <ManufacturingGraphPorts ports={data.ports}/>
    <div className="process-map-graph-card-heading"><span>{data.kind.includes("MATERIAL")?<Package size={15}/>:<Workflow size={15}/>}</span><span>{data.kind}</span></div>
    <strong title={data.title}>{data.title}</strong><small title={data.detail}>{data.detail}</small>
    {data.status&&<em>{data.status}</em>}
    {data.actionLabel&&data.onAction&&<button type="button" className="nodrag" onPointerDown={event=>event.stopPropagation()} onClick={event=>{event.stopPropagation();data.onAction?.();}}>{data.actionLabel}</button>}

  </article>;
}
const PROCESS_MAP_NODE_TYPES = {processMapEntity:ProcessMapGraphCard} satisfies NodeTypes;

/** Fit the selected Process Map route into the actual phone canvas, below its header. */
function ProcessMapPhoneFitController({compact,focusNodeIds,revision}:{compact:boolean;focusNodeIds:string[];revision:string}) {
  const {getNodes,setViewport}=useReactFlow<ProcessMapGraphNode,Edge>();
  const nodesInitialized=useNodesInitialized({includeHiddenNodes:true});
  const focusKey=focusNodeIds.join("|");
  useEffect(()=>{
    if(!compact||!nodesInitialized||!focusNodeIds.length)return;
    let firstFrame=0,secondFrame=0,cancelled=false;
    firstFrame=window.requestAnimationFrame(()=>{
      secondFrame=window.requestAnimationFrame(()=>{
        if(cancelled)return;
        const flow=document.querySelector('[data-testid="process-map-react-flow"] .react-flow') as HTMLElement|null;
        const canvas=flow?.getBoundingClientRect();
        if(!canvas||canvas.width<120||canvas.height<160)return;
        const nodesById=new Map(getNodes().map(node=>[node.id,node]));
        const focusedNodes=focusNodeIds.map(id=>nodesById.get(id)).filter((node):node is ProcessMapGraphNode=>Boolean(node));
        if(focusedNodes.length!==focusNodeIds.length)return;
        const bounds=focusedNodes.map(node=>{
          const position=node.position;
          const width=Number(node.measured?.width??node.width??node.style?.width??196);
          const height=Number(node.measured?.height??node.height??node.style?.height??210);
          return {left:position.x,top:position.y,right:position.x+width,bottom:position.y+height};
        });
        const left=Math.min(...bounds.map(box=>box.left));
        const top=Math.min(...bounds.map(box=>box.top));
        const right=Math.max(...bounds.map(box=>box.right));
        const bottom=Math.max(...bounds.map(box=>box.bottom));
        // The graph header overlays the top of the shared React Flow layer.
        // Reserve that strip so the first card is never hidden behind controls.
        const sideInset=22;
        const headerInset=Math.min(108,Math.max(72,canvas.height*.16));
        const bottomInset=26;
        const availableWidth=Math.max(120,canvas.width-sideInset*2);
        const availableHeight=Math.max(120,canvas.height-headerInset-bottomInset);
        const contentWidth=Math.max(1,right-left)+40;
        const contentHeight=Math.max(1,bottom-top)+40;
        const zoom=Math.max(.12,Math.min(.82,availableWidth/contentWidth,availableHeight/contentHeight));
        const centerX=(left+right)/2;
        const centerY=(top+bottom)/2;
        const x=canvas.width/2-centerX*zoom;
        const targetY=headerInset+(canvas.height-headerInset-bottomInset)/2;
        const y=targetY-centerY*zoom;
        // No long animation: the phone route is already selected, so its
        // first useful frame must be correctly positioned before interaction.
        void setViewport({x,y,zoom},{duration:0});
      });
    });
    return ()=>{
      cancelled=true;
      if(firstFrame)window.cancelAnimationFrame(firstFrame);
      if(secondFrame)window.cancelAnimationFrame(secondFrame);
    };
  },[compact,getNodes,setViewport,focusKey,nodesInitialized,revision]);
  return null;
}

type ProcessCardField = "category"|"subcategory"|"execution"|"machine"|"vendor"|"plannedStart"|"plannedEnd"|"actualStart"|"actualEnd"|"quantity"|"completed"|"accepted"|"rejected"|"price"|"amount"|"status"|"transportVendor"|"transportRoute"|"vehicle"|"transportPickup"|"transportDelivery"|"transportLegCost"|"combinedAmount"|"company"|"po"|"component"|"materialShape"|"materialDensity"|"materialQuantity"|"materialWeight"|"materialVendor"|"materialGiven"|"materialDelivery"|"materialReceived"|"materialCost"|"materialCuttingCost"|"materialTransportCost";
const DEFAULT_PROCESS_COLOR = "#6fa9e5";
const ALTERNATE_ROUTE_COLOR = "#4b95eb";
const REWORK_ROUTE_COLOR = "#e38b45";
const PROCESS_EXPORT_FIELDS: Array<{key:ProcessExportField;label:string}> = [
  {key:"company",label:"Company"},{key:"po",label:"PO number"},{key:"component",label:"Component name"},{key:"componentNumber",label:"Component number"},
  {key:"operation",label:"Process"},{key:"category",label:"Category"},{key:"subcategory",label:"Subcategory"},{key:"execution",label:"Execution type"},{key:"machine",label:"Machine / station"},
  {key:"description",label:"Operation notes"},{key:"vendor",label:"Vendor"},{key:"transportVendor",label:"Transport vendor"},
  {key:"transportRoute",label:"Transport route"},{key:"vehicle",label:"Vehicle type"},{key:"quantity",label:"Planned quantity"},{key:"quantityUnit",label:"Quantity unit"},
  {key:"completed",label:"Completed quantity"},{key:"rejected",label:"Rejected quantity"},{key:"status",label:"Status"},
  {key:"tolerance",label:"Tolerance"},{key:"inspection",label:"Inspection result"},{key:"paymentStatus",label:"Payment status"},
  {key:"paidAmount",label:"Paid amount"},{key:"plannedStart",label:"Start date/time"},{key:"plannedEnd",label:"Due date/time"},
  {key:"price",label:"Price / piece or set"},{key:"transportCost",label:"Legacy operation transport (separate)"},{key:"transportLegCost",label:"Transport leg amount"},{key:"amount",label:"Process amount (transport excluded)"},{key:"combinedAmount",label:"Process + transport total"}
];
const PROCESS_CARD_FIELDS: Array<{key:ProcessCardField;label:string}> = [
  {key:"company",label:"Company"},{key:"po",label:"PO"},{key:"component",label:"Component"},
  {key:"category",label:"Process category"},{key:"subcategory",label:"Sub-process"},{key:"quantity",label:"Quantity"},
  {key:"vendor",label:"Process vendor"},{key:"plannedStart",label:"Process given / start date-time"},{key:"plannedEnd",label:"Process delivery / due date-time"},
  {key:"actualStart",label:"Actual start"},{key:"actualEnd",label:"Actual completion"},{key:"price",label:"Rate / piece"},{key:"amount",label:"Linked process amount"},
  {key:"status",label:"Process status"},{key:"execution",label:"Execution type"},{key:"machine",label:"Machine / station"},
  {key:"completed",label:"Completed quantity"},{key:"accepted",label:"Accepted quantity"},{key:"rejected",label:"Rejected quantity"},
  {key:"transportVendor",label:"Transport vendor"},{key:"transportRoute",label:"Transport route"},{key:"vehicle",label:"Vehicle type"},
  {key:"transportPickup",label:"Transport pickup date-time"},{key:"transportDelivery",label:"Transport delivery date-time"},{key:"transportLegCost",label:"Transport amount"},{key:"combinedAmount",label:"Combined amount"},
  {key:"materialShape",label:"Material shape / dimensions"},{key:"materialDensity",label:"Material density"},{key:"materialQuantity",label:"Material quantity"},{key:"materialWeight",label:"Material weight"},
  {key:"materialVendor",label:"Material supplier"},{key:"materialGiven",label:"Material given date-time"},{key:"materialDelivery",label:"Material delivery due date-time"},{key:"materialReceived",label:"Actual material receipt"},
  {key:"materialCost",label:"Material linked amount"},{key:"materialCuttingCost",label:"Cutting amount"},{key:"materialTransportCost",label:"Material transport amount"}
];
const REQUIRED_PROCESS_CARD_FIELDS: ProcessCardField[] = ["category","subcategory","quantity","plannedStart","plannedEnd","vendor","amount"];
type TransportRouteOption = TransportRouteRecord & { legacy?: boolean; sourceRouteId?: string };
type DraftOperation = Pick<OperationRecord, "name" | "category" | "machine" | "machineId" | "toolingAssetIds" | "fixtureAssetIds" | "vendorId" | "status" | "plannedStart" | "plannedEnd" | "actualStart" | "actualEnd" | "transportVendorId" | "transportFrom" | "transportTo" | "transportVehicleType" | "transportRouteId" | "transportTripDirection" | "quantity" | "completed" | "accepted" | "rejected" | "ratePerPart" | "actualRatePerPart" | "inspectionResult" | "transportCost" | "transportPickup" | "transportDelivery" | "qualityNotes" | "notes" | "branch"> & { paymentStatus:"Paid"|"Unpaid"; paidAmount:number; paymentReference:string; subcategory:string; executionType:"Internal"|"Outsourced"; toleranceCategory:"Standard"|"Precision"|"Close"|"Ultra Precision"; inspectionRequired:boolean; processCostTotal:number; parentId?:string; relationType?:"subprocess"|"alternate"|"rework"; costIncluded:boolean; processDefinitionId?: string; processSubcategoryId:string; processColor?: string };
const processSubcategoryIdFor = (definition: ProcessDefinitionRecord | undefined, subcategory: string) => {
  const index = definition?.subcategories.indexOf(subcategory) ?? -1;
  if (!definition || index < 0) return "";
  return definition.subcategoryIds?.[index] || `${definition.id}-subprocess-${String(index + 1).padStart(3, "0")}`;
};
const resolveProcessDefinition = (
  definitions: ProcessDefinitionRecord[],
  definitionId?: string,
  processType?: string,
  category?: string
) => {
  const stableDefinition = definitionId ? definitions.find(definition => definition.id === definitionId) : undefined;
  if (stableDefinition && (!processType || stableDefinition.processType === processType) && (!category || stableDefinition.category === category)) return stableDefinition;
  if (!processType) return undefined;
  const matches = definitions.filter(definition => definition.processType === processType && (!category || definition.category === category));
  return matches.length === 1 ? matches[0] : undefined;
};
const blankOperation = (line?: PurchaseOrderLine): DraftOperation => ({
  processDefinitionId: "", name: "", category: "", machine: "", machineId: "", toolingAssetIds: [], fixtureAssetIds: [], vendorId: "", status: "Planned", executionType:"Outsourced", toleranceCategory:"Standard", inspectionRequired:false, plannedStart: "", plannedEnd: line?.targetDelivery ? (line.targetDelivery.includes("T")?line.targetDelivery:line.targetDelivery+"T08:00") : "", actualStart: "", actualEnd: "",
  quantity: line?.quantity || 0, completed: 0, accepted: 0, rejected: 0, ratePerPart: 0, actualRatePerPart: 0, processCostTotal: 0, paymentStatus:"Unpaid", paidAmount:0, paymentReference:"", subcategory:"", processSubcategoryId:"",
  transportVendorId: "", transportFrom:"", transportTo:"", transportVehicleType:"", transportRouteId:"", transportTripDirection:"One-way", transportCost: 0, transportPickup: "", transportDelivery: "", qualityNotes: "", inspectionResult: "", notes: "", branch: "Main route", costIncluded: true, processColor: DEFAULT_PROCESS_COLOR
});
const money = (value: number) => "₹" + (Number(value) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const transportVehicleTone=(value:string)=>getVehicleVisual(value).className;
const dateValue = (value: string) => new Date(value.includes("T") ? value : value + "T12:00:00");
const dateTimeInput = (value?: string) => {
  if (!value) return "";
  const trimmed=value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed+"T08:00";
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(trimmed) && !/(Z|[+-]\d{2}:?\d{2})$/i.test(trimmed)) return trimmed.slice(0,16);
  const parsed=new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return "";
  const pad=(number:number)=>String(number).padStart(2,"0");
  return parsed.getFullYear()+"-"+pad(parsed.getMonth()+1)+"-"+pad(parsed.getDate())+"T"+pad(parsed.getHours())+":"+pad(parsed.getMinutes());
};
const shortDate = (value?: string) => value ? dateValue(value).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", ...(value.includes("T") ? {hour:"2-digit",minute:"2-digit"} : {}) }) : "Not set";
const daysBetween = (start?: string, end?: string) => start && end ? Math.max(1, Math.round((dateValue(end).getTime() - dateValue(start).getTime()) / 86400000) + 1) : 0;

export default function LinkedProcessWorkspace({ initialContext, onBack, onNotice, notice, onSelectModule, onOpenIconStudio, onScheduleVendor }: Props) {
  const { data, update, syncStatus } = useManufacturingData();
  const companies = activeRows(data.companies);
  const purchaseOrders = activeRows(data.purchaseOrders);
  const components = activeRows(data.components);
  const componentParts = activeRows(data.componentParts || []);
  const vendors = activeRows(data.vendors);
  const operations = activeRows(data.operations);
  const processDefinitions = activeRows(data.processDefinitions);
  const machines = activeRows(data.machines || []);
  const maintenanceWorkOrders = activeRows(data.maintenanceWorkOrders || []);
  const machineDowntime = activeRows(data.machineDowntime || []);
  const transportRoutes = activeRows(data.transportRoutes || []);
  const allTransportLegs = activeRows(data.transportLegs || []);
  const allMaterialCostEntries = activeRows(data.materialCostEntries || []);
  const materialMasterRecords = activeRows(data.materials || []);
  const allMaterialProcessLinks = activeRows(data.materialProcessLinks || []);

  const [companyId, setCompanyId] = useState("");
  const [poId, setPoId] = useState("");
  const [poLineId, setPoLineId] = useState("");
  const [selectedOperationId, setSelectedOperationId] = useState("");
  const [selectedMaterialLinkId, setSelectedMaterialLinkId] = useState("");
  const [inspectedTransportId,setInspectedTransportId]=useState("");
  const [inspectedMaterialTransportId,setInspectedMaterialTransportId]=useState("");
  const [transportPopupPoint,setTransportPopupPoint]=useState<{x:number;y:number}>({x:8,y:8});
  const [expandedTransportLegId,setExpandedTransportLegId]=useState("");
  const selectedOperationPanelRef = useRef<HTMLDetailsElement>(null);
  const operationEditorRef = useRef<HTMLElement | null>(null);
  const [search, setSearch] = useState("");
  const [vertical, setVertical] = useState(false);
  const [zoom, setZoom] = useState(()=>typeof window!=="undefined"&&window.matchMedia("(max-width:760px)").matches?.78:1);
  const [routeView, setRouteView] = useState<"3d" | "list">("3d");
  const [simulationActive, setSimulationActive] = useState(false);
  const [simulationIndex, setSimulationIndex] = useState(-1);
  const [routeFullscreen,setRouteFullscreen]=useState(false);
  const [showTransportDemo,setShowTransportDemo]=useState(false);
  const [compactViewport,setCompactViewport]=useState(()=>typeof window!=="undefined"&&window.matchMedia("(max-width:760px)").matches);
  useEffect(()=>{
    const syncViewport=()=>setCompactViewport(window.matchMedia("(max-width:760px)").matches);
    window.addEventListener("resize",syncViewport);
    window.addEventListener("orientationchange",syncViewport);
    return ()=>{window.removeEventListener("resize",syncViewport);window.removeEventListener("orientationchange",syncViewport);};
  },[]);
  const [showEditor, setShowEditor] = useState(false);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [addMenuDefinitionId, setAddMenuDefinitionId] = useState("");
  const [showTransportEditor, setShowTransportEditor] = useState(false);
  const [showTransportMenu, setShowTransportMenu] = useState(false);
  const [editingTransportLegId, setEditingTransportLegId] = useState("");
  const [transportRouteId, setTransportRouteId] = useState("");
  const [transportTripCount, setTransportTripCount] = useState("1");
  const [transportSourceOperationIds, setTransportSourceOperationIds] = useState<string[]>([]);
  const [transportSourceMaterialEntryIds, setTransportSourceMaterialEntryIds] = useState<string[]>([]);
  const [transportTargetOperationIds, setTransportTargetOperationIds] = useState<string[]>([]);
  const [transportWaypointsText, setTransportWaypointsText] = useState("");
  const [transportStopsText, setTransportStopsText] = useState("");
  const [transportPlacement, setTransportPlacement] = useState<"start"|"before"|"after">("after");
  const [transportLegNotes, setTransportLegNotes] = useState("");
  const [showNewTransportRoute, setShowNewTransportRoute] = useState(false);
  const [newTransportVendorId, setNewTransportVendorId] = useState("");
  const [newTransportFrom, setNewTransportFrom] = useState("");
  const [newTransportTo, setNewTransportTo] = useState("");
  const [newTransportVehicle, setNewTransportVehicle] = useState("4-wheeler / Car");
  const [newTransportDirection, setNewTransportDirection] = useState<TransportTripDirection>("One-way");
  const [newTransportWaypointsText,setNewTransportWaypointsText]=useState("");
  const [newTransportAmount, setNewTransportAmount] = useState("");
  const [newTransportNotes, setNewTransportNotes] = useState("");
  const [editingId, setEditingId] = useState("");
  const [draft, setDraft] = useState<DraftOperation>(() => blankOperation());
  const [draftMoneyInputs,setDraftMoneyInputs]=useState<Record<string,string>>({});
  const moneyDraftValue=(key:string,value:number)=>draftMoneyInputs[key]??(value||"");
  const updateMoneyDraft=(key:string,value:string,patch:Partial<DraftOperation>)=>{
    setDraftMoneyInputs(current=>({...current,[key]:value}));
    setDraft(current=>({...current,...patch}));
  };
  useEffect(()=>{if(!showEditor)setDraftMoneyInputs({});},[showEditor]);
  useEffect(() => {
    const updateFullscreen = () => setRouteFullscreen(document.fullscreenElement === document.querySelector(".linked-process-page .linked-route-canvas"));
    document.addEventListener("fullscreenchange", updateFullscreen);
    return () => document.removeEventListener("fullscreenchange", updateFullscreen);
  }, []);

  useEffect(() => {
    if (!showEditor) return;
    const frame = window.requestAnimationFrame(() => operationEditorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    return () => window.cancelAnimationFrame(frame);
  }, [showEditor, editingId]);
  const [exportFields,setExportFields] = useState<ProcessExportField[]>(["operation","quantity","status","plannedStart","plannedEnd"]);
  const [cardVisibleFields,setCardVisibleFields] = useState<ProcessCardField[]>(["company","po","component","category","subcategory","quantity","vendor","plannedStart","plannedEnd","price","amount","status","transportVendor","transportRoute","vehicle","transportPickup","transportDelivery","transportLegCost","combinedAmount","materialShape","materialDensity","materialQuantity","materialWeight","materialVendor","materialGiven","materialDelivery","materialReceived","materialCost","materialCuttingCost","materialTransportCost"]);
  const [exportScope,setExportScope] = useState<string>("all");
  const [exportArrows] = useState(true);
  const [routeLayout,setRouteLayout]=useRouteLayout();
  const [graphPartFilterId,setGraphPartFilterId]=useState("all");
  const [showAllMobileConnections,setShowAllMobileConnections]=useState(false);
  useEffect(()=>{setGraphPartFilterId("all");},[poLineId]);
  const scrollProcessMapGraphIntoView=()=>{
    window.requestAnimationFrame(()=>window.requestAnimationFrame(()=>{
      document.querySelector(".process-map-graph-canvas")?.scrollIntoView({behavior:"smooth",block:"center",inline:"nearest"});
    }));
  };
  const [visualStyle,setVisualStyle] = useState<"sphere"|"cube"|"vortex"|"helix"|"orbit"|"stacked"|"pipeline"|"network"|"grid"|"linear"|"horizontal"|"vertical"|"timeline"|"gantt"|"nodes"|"branch"|"digital-mesh"|"molecular"|"combined"|"graph">(() => typeof window !== "undefined" && window.matchMedia("(pointer:coarse)").matches && window.matchMedia("(orientation:portrait)").matches ? "graph" : "sphere");
  // Phones open on the compact PO-line flowchart. The WebGL manufacturing universe
  // remains available below as a separate collapsible 3D view.
  useEffect(() => {
    const syncResponsiveProcessView = () => {
      const portrait = window.matchMedia("(orientation:portrait)").matches;
      setVisualStyle(current => portrait && current === "sphere" ? "graph" : !portrait && current === "graph" ? "sphere" : current);
    };
    window.addEventListener("orientationchange",syncResponsiveProcessView);
    window.addEventListener("resize",syncResponsiveProcessView);
    return () => {
      window.removeEventListener("orientationchange",syncResponsiveProcessView);
      window.removeEventListener("resize",syncResponsiveProcessView);
    };
  },[]);
  const [ganttScale,setGanttScale] = useState<"day"|"week"|"month">("week");
  const [histogramStyle,setHistogramStyle] = useState<"bar"|"stacked"|"donut">("bar");
  const [statusFilters,setStatusFilters] = useState<string[]>([]);
  const [executionFilters,setExecutionFilters] = useState<string[]>([]);
  const [categoryFilters,setCategoryFilters] = useState<string[]>([]);
  const [toleranceFilters,setToleranceFilters] = useState<string[]>([]);
  const [paymentFilters,setPaymentFilters] = useState<string[]>([]);
  const [vendorFilters,setVendorFilters] = useState<string[]>([]);
  const [processTypeFilters,setProcessTypeFilters] = useState<string[]>([]);
  const [subcategoryFilters,setSubcategoryFilters] = useState<string[]>([]);
  const [categorySearch,setCategorySearch] = useState("");
  const [dateFrom,setDateFrom] = useState("");
  const [dateTo,setDateTo] = useState("");
  const [minQuantity,setMinQuantity] = useState("");
  const [maxQuantity,setMaxQuantity] = useState("");
  const [minPrice,setMinPrice] = useState("");
  const [maxPrice,setMaxPrice] = useState("");
  const [minAmount,setMinAmount] = useState("");
  const [maxAmount,setMaxAmount] = useState("");
  const [selectedOperationIds,setSelectedOperationIds] = useState<string[]>([]);
  const [bulkStatus,setBulkStatus] = useState("");
  const [bulkVendorId,setBulkVendorId] = useState("");
  const [bulkStart,setBulkStart] = useState("");
  const [bulkEnd,setBulkEnd] = useState("");
  const appliedLinkedContext = useRef("");
  useEffect(() => {
    if (!initialContext) { appliedLinkedContext.current = ""; return; }
    const contextKey = JSON.stringify({ companyId: initialContext.companyId, poId: initialContext.poId, poLineId: initialContext.poLineId, componentId: initialContext.componentId, operationId: initialContext.operationId, vendorId: initialContext.vendorId });
    if (appliedLinkedContext.current === contextKey) return;
    const componentLines = initialContext.componentId
      ? purchaseOrders.flatMap(po => po.lines.filter(line => line.componentId === initialContext.componentId && !line.deletedAt).map(line => ({ po, line })))
      : [];
    const componentOnlyLine = componentLines.length === 1 ? componentLines[0] : undefined;
    const targetPO = (initialContext.poId
      ? purchaseOrders.find(po => po.id === initialContext.poId)
      : undefined)
      || (initialContext.poLineId
        ? purchaseOrders.find(po => po.lines.some(line => line.id === initialContext.poLineId))
        : undefined)
      || (initialContext.operationId
        ? purchaseOrders.find(po => po.id === operations.find(op => op.id === initialContext.operationId)?.poId)
        : undefined)
      || (initialContext.vendorId
        ? purchaseOrders.find(po => po.lines.some(line => operations.some(op => op.vendorId === initialContext.vendorId && op.poId === po.id && op.poLineId === line.id)))
        : undefined)
      || (!initialContext.poId && !initialContext.poLineId && !initialContext.operationId && !initialContext.vendorId
        ? componentOnlyLine?.po
        : undefined);
    if ((initialContext.poId || initialContext.poLineId || initialContext.operationId || initialContext.vendorId) && !targetPO) {
      // Do not substitute another PO when an explicitly linked record is still missing.
      return;
    }
    if (targetPO) {
      setCompanyId(targetPO.companyId);
      setPoId(targetPO.id);
      const targetOperation = (initialContext.operationId ? operations.find(op => op.id === initialContext.operationId && op.poId === targetPO.id) : undefined)
        || (initialContext.vendorId ? operations.find(op => op.vendorId === initialContext.vendorId && op.poId === targetPO.id) : undefined);
      const targetComponentLines = initialContext.componentId ? targetPO.lines.filter(line => line.componentId === initialContext.componentId && !line.deletedAt) : [];
      const uniqueComponentLine = targetComponentLines.length === 1 ? targetComponentLines[0] : undefined;
      const targetLine = targetPO.lines.find(line => line.id === targetOperation?.poLineId)
        || targetPO.lines.find(line => line.id === initialContext.poLineId)
        || uniqueComponentLine;
      setPoLineId(targetLine?.id || "");
      const linkedOperation = operations.find(op => op.id === initialContext.operationId
        && op.poId === targetPO.id && op.poLineId === targetLine?.id);
      setSelectedOperationId(linkedOperation?.id || "");
      appliedLinkedContext.current = contextKey;
    } else if (initialContext.componentId) {
      const component = components.find(row => row.id === initialContext.componentId);
      setCompanyId(initialContext.companyId || component?.companyId || "");
      setPoId("");
      setPoLineId("");
      setSelectedOperationId("");
      appliedLinkedContext.current = contextKey;
    } else if (initialContext.companyId && companies.some(company => company.id === initialContext.companyId)) {
      setCompanyId(initialContext.companyId);
      setPoId("");
      setPoLineId("");
      setSelectedOperationId("");
      appliedLinkedContext.current = contextKey;
    } else if (!initialContext.poId && !initialContext.poLineId && !initialContext.componentId && !initialContext.operationId && !initialContext.vendorId) {
      setSelectedOperationId("");
      appliedLinkedContext.current = contextKey;
    }
  }, [initialContext?.companyId, initialContext?.poId, initialContext?.poLineId, initialContext?.componentId, initialContext?.operationId, initialContext?.vendorId, data, companies]);


  const companyOrders = purchaseOrders.filter(p => p.companyId === companyId);
  const selectedPO = purchaseOrders.find(p => p.id === poId);
  const selectedCompany = companies.find(company => company.id === companyId);
  const poLines = selectedPO ? selectedPO.lines.filter(line => !("deletedAt" in line && (line as PurchaseOrderLine & {deletedAt?: string}).deletedAt)) : [];
  const selectedLine = poLines.find(line => line.id === poLineId);
  const selectedComponent = components.find(component => component.id === selectedLine?.componentId);
  const selectedPart = componentParts.find(part => part.id === selectedLine?.partId);
  const selectedComponentLineCount = poLines.filter(line => line.componentId === selectedLine?.componentId).length;
  const processMapMaterialEntries = allMaterialCostEntries.filter(entry => entry.scope === "process-map" && entry.componentId === selectedLine?.componentId && entry.poId === selectedPO?.id && (entry.poLineId === selectedLine?.id || (!entry.poLineId && selectedComponentLineCount === 1)) && (!selectedPart || !entry.partId || entry.partId === selectedPart.id)).sort((a,b)=>a.createdAt.localeCompare(b.createdAt));
  const selectedProcessDefinition = resolveProcessDefinition(processDefinitions, draft.processDefinitionId, draft.name, draft.category);
  const draftRouteType = draft.relationType==="rework"||/rework/i.test(draft.branch)?"Rework route":draft.relationType==="alternate"||draft.branch!=="Main route"?"Alternate route":"Main route";
  // Route operations are scoped to the selected PO line. A component can have
  // several part lines; their routes must never be mixed in the active Process Map.
  const routeOperations = operations.filter(op => op.poId === poId && op.poLineId === selectedLine?.id && op.componentId === selectedLine?.componentId).sort((a,b) => a.sequence - b.sequence);
  const selectedLineOperations = operations.filter(op=>op.poId===poId && op.poLineId===poLineId && op.componentId===selectedLine?.componentId).sort((a,b)=>a.sequence-b.sequence);
  const componentTransportLegs = allTransportLegs.filter(leg => leg.poId === poId && leg.componentId === selectedLine?.componentId && (leg.poLineId === selectedLine?.id || (!leg.poLineId && selectedComponentLineCount === 1))).sort((a,b) => a.sequence - b.sequence);
  const componentMaterialProcessLinks = allMaterialProcessLinks.filter(link => {
    if(link.poId!==poId||link.poLineId!==selectedLine?.id||link.componentId!==selectedLine?.componentId)return false;
    const linkedBom=(data.bomLines||[]).find(row=>row.id===link.bomLineId);
    return !selectedPart||!linkedBom?.partId||linkedBom.partId===selectedPart.id;
  });
  // Part assignment comes from saved BOM → operation links and explicit
  // part-material anchors. Multiple linked parts become a shared-process lane.
  const operationPartIds=new Map<string,Set<string>>();
  const addOperationPart=(operationId:string|undefined,partId:string|undefined)=>{
    if(!operationId||!partId)return;
    const ids=operationPartIds.get(operationId)||new Set<string>();
    ids.add(partId);operationPartIds.set(operationId,ids);
  };
  componentMaterialProcessLinks.forEach(link=>{
    const partId=(data.bomLines||[]).find(row=>row.id===link.bomLineId)?.partId;
    addOperationPart(link.operationId,partId);
  });
  processMapMaterialEntries.forEach(entry=>addOperationPart(entry.anchorOperationId,entry.partId));
  const operationPartId=(operationId:string)=>{
    const ids=[...(operationPartIds.get(operationId)||[])];
    return ids.length===1?ids[0]:ids.length>1?"__shared__":"__component__";
  };
  const graphPartIds=new Set<string>();
  operationPartIds.forEach(ids=>ids.forEach(id=>graphPartIds.add(id)));
  (data.bomLines||[]).filter(row=>row.componentId===selectedLine?.componentId&&row.partId).forEach(row=>graphPartIds.add(row.partId!));
  processMapMaterialEntries.forEach(entry=>{if(entry.partId)graphPartIds.add(entry.partId);});
  const graphPartOptions=componentParts.filter(part=>graphPartIds.has(part.id)).sort((a,b)=>
    String(a.partNumber||a.name).localeCompare(String(b.partNumber||b.name))
  );
  const selectedGraphPart=graphPartOptions.find(part=>part.id===graphPartFilterId);
  const partLaneLabel=(partId:string)=>{
    if(partId==="__shared__")return "SHARED PARTS";
    if(partId==="__component__")return "COMPONENT-WIDE";
    const part=componentParts.find(row=>row.id===partId);
    return part?[part.partNumber,part.name].filter(Boolean).join(" · ").toUpperCase():"PART ROUTE";
  };
  const materialProcessPartLabels = Object.fromEntries(componentMaterialProcessLinks.map(link=>{
    const bom=(data.bomLines||[]).find(row=>row.id===link.bomLineId);
    const part=bom?.partId?componentParts.find(row=>row.id===bom.partId):undefined;
    return [link.id,part?((part.partNumber?part.partNumber+" · ":"")+part.name):"Whole component"];
  }));
  const materialLinksAt = (operationId:string,placement:"before"|"after") => componentMaterialProcessLinks.filter(link=>link.operationId===operationId&&link.placement===placement);
  const renderMaterialProcessLink = (link:MaterialProcessLinkRecord) => { const material=materialMasterRecords.find(row=>row.id===link.materialId); return material?<MaterialFlowMarker key={link.id} link={link} material={material} componentQuantity={selectedLine?.quantity||0} partLabel={materialProcessPartLabels[link.id]} selected={selectedMaterialLinkId===link.id} onSelect={()=>setSelectedMaterialLinkId(current=>current===link.id?"":link.id)}/>:null; };
  const toggleRouteFullscreen = async () => {
    const target = document.querySelector<HTMLElement>(".linked-process-page .linked-route-canvas");
    if (!target) { onNotice("The Process Map route graph is not ready for full-screen mode."); return; }
    if (document.fullscreenElement === target) {
      try { await document.exitFullscreen(); } catch { /* browser may already have exited */ }
      // The app-level landscape lock remains active until Process Map is closed.
      return;
    }
    try {
      await target.requestFullscreen({navigationUI:"hide"});
      onNotice("Process Map route graph opened full-screen. Landscape orientation stays active until you leave Process Map.");
    } catch {
      onNotice("This browser did not allow full-screen mode. The route graph remains available in the landscape workspace.");
    }
  };

  const routeLabels = Object.fromEntries(poLines.filter(line=>line.componentId===selectedLine?.componentId).map(line=>{
    const part=componentParts.find(item=>item.id===line.partId);
    const label=part ? [part.partNumber,part.name].filter(Boolean).join(" · ") : "Component-level route";
    return [line.id,label+" · Qty "+line.quantity];
  }));
  const materialRouteEntries = allMaterialCostEntries.filter(entry=>entry.scope==="process-map" && entry.poId===poId && entry.componentId===selectedLine?.componentId && (!entry.poLineId||entry.poLineId===selectedLine?.id) && (!selectedPart||!entry.partId||entry.partId===selectedPart.id)).sort((a,b)=>a.createdAt.localeCompare(b.createdAt));
  const selectedLineMaterialEntries=materialRouteEntries;
  const hasSelectedLineMaterial=selectedLineMaterialEntries.some(entry=>!selectedPart||!entry.partId||entry.partId===selectedPart.id);
  const transportRouteOptions:TransportRouteOption[]=[
    ...transportRoutes.map(route=>({...route,legacy:false})),
    ...vendors.flatMap(vendor=>(vendor.transportRoutes||[]).map(route=>({
      id:"legacy-"+vendor.id+"-"+route.id,
      sourceRouteId:route.id,
      legacy:true,
      vendorId:vendor.id,
      fromLocation:route.fromLocation,
      toLocation:route.toLocation,
      tripDirection:route.tripDirection||"One-way" as const,
      vehicleType:route.vehicleType,
      fixedAmount:route.fixedCost,
      currency:"INR" as const,
      active:true,
      notes:route.notes||"Imported from legacy Vendor Directory transport route.",
      createdAt:vendor.createdAt,
      updatedAt:vendor.updatedAt
    })))
  ];
  const inspectedTransportLeg=componentTransportLegs.find(leg=>leg.id===inspectedTransportId);
  const inspectedTransportVendor=inspectedTransportLeg?vendors.find(vendor=>vendor.id===inspectedTransportLeg.vendorId):undefined;
  const inspectedTransportRoute=inspectedTransportLeg?transportRoutes.find(route=>route.id===inspectedTransportLeg.routeId):undefined;
  const inspectedLegacyVendorRoute=inspectedTransportLeg?inspectedTransportVendor?.transportRoutes?.find(route=>route.id===inspectedTransportLeg.routeId):undefined;
  const inspectedMaterialTransportEntry=materialRouteEntries.find(entry=>entry.id===inspectedMaterialTransportId);
  const inspectedMaterialTransportVendor=inspectedMaterialTransportEntry?vendors.find(vendor=>vendor.id===inspectedMaterialTransportEntry.transportVendorId):undefined;
  const inspectedMaterialTransportRoute=inspectedMaterialTransportEntry?inspectedMaterialTransportVendor?.transportRoutes?.find(route=>route.fromLocation===inspectedMaterialTransportEntry.transportFrom&&route.toLocation===inspectedMaterialTransportEntry.transportTo&&route.vehicleType===inspectedMaterialTransportEntry.transportVehicleType):undefined;
  const selectedTransportDirectoryRoute = transportRouteOptions.find(route => route.id === transportRouteId || (route.legacy&&route.sourceRouteId===transportRouteId));
  const transportLocationOptions = [...new Set([
    ...transportRouteOptions.flatMap(route=>[route.fromLocation,route.toLocation]),
    ...vendors.map(vendor=>vendor.address)
  ].map(value=>value?.trim()).filter((value):value is string=>Boolean(value)))].sort((a,b)=>a.localeCompare(b));
  const processCategories = [...new Set(processDefinitions.map(item => item.category).filter(Boolean))].sort();
  const processTypeOptions = [...new Set(processDefinitions.filter(item => !draft.category || item.category === draft.category).map(item => item.processType).filter(Boolean))].sort();
  const processFilterTypes = processDefinitions.map(definition => ({ id: definition.id, label: definition.category + " · " + definition.processType }));
  const processSubcategoryOptions = processDefinitions.flatMap(definition =>
    (definition.subcategories || []).map((value, index) => ({
      id: definition.subcategoryIds?.[index] || `${definition.id}-subprocess-${String(index + 1).padStart(3, "0")}`,
      label: definition.category + " · " + definition.processType + " · " + value
    }))
  );
  const quantityUnit = selectedComponent?.salePriceUnit === "set" ? "sets" : "pieces";
  const eligibleMachines = getEligibleMachineAssets(machines,{companyId:selectedPO?.companyId,factoryId:selectedPO?.factoryId,processDefinitionId:selectedProcessDefinition?.id||draft.processDefinitionId,selectedMachineId:draft.machineId}).filter(machine=>!getMachineAvailability(machine,maintenanceWorkOrders,machineDowntime).blocksProduction||machine.id===draft.machineId);
  const selectedMachine = machines.find(machine=>machine.id===draft.machineId);
  const toolingAssets=activeRows(data.toolingAssets||[]);
  const fixtureAssets=activeRows(data.fixtureAssets||[]);
  const eligibleToolingAssets=getEligibleToolingAssets(toolingAssets,{
    companyId:selectedPO?.companyId||"",factoryId:selectedPO?.factoryId||"",machineId:selectedMachine?.id,machineType:selectedMachine?.machineType,
    processDefinitionId:selectedProcessDefinition?.id||draft.processDefinitionId,material:selectedComponent?.material,
    selectedIds:draft.toolingAssetIds||[]
  });
  const eligibleFixtureAssets=getEligibleFixtureAssets(fixtureAssets,{
    companyId:selectedPO?.companyId||"",factoryId:selectedPO?.factoryId||"",machineId:selectedMachine?.id,machineType:selectedMachine?.machineType,
    processDefinitionId:selectedProcessDefinition?.id||draft.processDefinitionId,componentId:selectedComponent?.id,
    selectedIds:draft.fixtureAssetIds||[]
  });
  const processVendorOptions = selectedProcessDefinition?.vendorIds?.length ? vendors.filter(vendor => selectedProcessDefinition.vendorIds.includes(vendor.id)) : vendors;
  const selectedTransportVendor = vendors.find(vendor => vendor.id === draft.transportVendorId);
  // Current Transport Directory routes and vendor-embedded legacy routes share
  // one compatibility picker, so historical operation records remain editable.
  const selectedTransportRoutes = transportRouteOptions.filter(route=>route.active!==false || route.id===draft.transportRouteId || route.sourceRouteId===draft.transportRouteId);
  const selectedLegacyDraftRoute = selectedTransportRoutes.find(route=>route.id===draft.transportRouteId||route.sourceRouteId===draft.transportRouteId);
  const visibleOperations = routeOperations.filter(op => {
    const text = [op.name,op.category,op.subcategory,op.machine,op.executionType,op.status,op.branch,op.plannedStart,op.plannedEnd,op.actualStart,op.actualEnd,op.quantity,op.completed,op.accepted,op.rejected,op.ratePerPart,op.actualRatePerPart,op.transportCost,op.paymentStatus,op.paidAmount,op.toleranceCategory,op.inspectionResult,op.qualityNotes,op.notes,op.transportFrom,op.transportTo,op.transportVehicleType,vendors.find(v => v.id === op.vendorId)?.company,vendors.find(v => v.id === op.transportVendorId)?.company].join(" ").toLowerCase();
    const statusMatch = !statusFilters.length || statusFilters.includes(op.status);
    const executionMatch = !executionFilters.length || executionFilters.includes(op.executionType || "Outsourced");
    const operationDefinition = resolveProcessDefinition(processDefinitions, op.processDefinitionId, op.name, op.category);
    const effectiveCategory = operationDefinition?.category || op.category;
    const categoryMatch = !categoryFilters.length || categoryFilters.includes(effectiveCategory);
    const toleranceMatch = !toleranceFilters.length || toleranceFilters.includes(op.toleranceCategory || "Standard");
    const paymentMatch = !paymentFilters.length || paymentFilters.includes(op.paymentStatus || "Unpaid");
    const vendorMatch = !vendorFilters.length || vendorFilters.includes(op.vendorId);
    const stableProcessDefinitionId = operationDefinition?.id || op.processDefinitionId || "";
    const processTypeMatch = !processTypeFilters.length || processTypeFilters.includes(stableProcessDefinitionId);
    const operationSubcategoryId = op.processSubcategoryId || processSubcategoryIdFor(operationDefinition, op.subcategory || "");
    const subcategoryMatch = !subcategoryFilters.length || subcategoryFilters.includes(operationSubcategoryId);
    const operationDate = (op.plannedEnd || "").slice(0,10);
    const dateMatch = (!dateFrom || Boolean(operationDate && operationDate >= dateFrom)) && (!dateTo || Boolean(operationDate && operationDate <= dateTo));
    const quantityMatch = (!minQuantity || op.quantity >= Number(minQuantity)) && (!maxQuantity || op.quantity <= Number(maxQuantity));
    const effectivePrice = op.actualRatePerPart || op.ratePerPart;
    const filterLegs = componentTransportLegs.filter(leg=>!leg.anchorOperationId || leg.anchorOperationId===op.id);
    const filterAnchoredTransport = filterLegs.filter(leg=>leg.anchorOperationId===op.id).reduce((sum,leg)=>sum+Math.max(0,Number(leg.fixedAmount)||0)*Math.max(0,Number(leg.tripCount)||0),0);
    const filterDuplicateLegacy = filterLegs.some(leg=>leg.anchorOperationId===op.id && Boolean(op.transportRouteId) && op.transportRouteId===leg.routeId && Math.abs(Math.max(0,Number(leg.fixedAmount)||0)*Math.max(0,Number(leg.tripCount)||0)-Math.max(0,Number(op.transportCost)||0))<0.01);
    const filterLegacyTransport = filterDuplicateLegacy ? 0 : Math.max(0,Number(op.transportCost)||0);
    const firstMainRoute = routeOperations.filter(item=>(item.branch||"Main route")==="Main route").slice().sort((a,b)=>a.sequence-b.sequence)[0];
    const filterUnanchoredTransport = firstMainRoute?.id===op.id ? componentTransportLegs.filter(leg=>!leg.anchorOperationId).reduce((sum,leg)=>sum+Math.max(0,Number(leg.fixedAmount)||0)*Math.max(0,Number(leg.tripCount)||0),0) : 0;
    const effectiveAmount = op.quantity * effectivePrice + filterAnchoredTransport + filterLegacyTransport + filterUnanchoredTransport;
    const priceMatch = (!minPrice || effectivePrice >= Number(minPrice)) && (!maxPrice || effectivePrice <= Number(maxPrice));
    const amountMatch = (!minAmount || effectiveAmount >= Number(minAmount)) && (!maxAmount || effectiveAmount <= Number(maxAmount));
    return text.includes(search.toLowerCase().trim()) && statusMatch && executionMatch && categoryMatch && toleranceMatch && paymentMatch && vendorMatch && processTypeMatch && subcategoryMatch && dateMatch && quantityMatch && priceMatch && amountMatch;
  });

  const explicitlySelectedOperation = routeOperations.find(op => op.id === selectedOperationId);
  const activeOperation = explicitlySelectedOperation || routeOperations[0];
  const selectedRouteOperations = visibleOperations.filter(op => selectedOperationIds.includes(op.id));
  const resolveBranchOrigin = (branch: string, candidates: OperationRecord[]) => {
    const poLineId=candidates[0]?.poLineId;
    for (const candidate of candidates) {
      if (candidate.relationType !== "alternate" && candidate.relationType !== "rework") continue;
      let branchRoot = candidate;
      let parent = routeOperations.find(item => item.id === branchRoot.parentId && item.poLineId===poLineId);
      let guard = 0;
      while (parent && parent.poLineId===poLineId && (parent.branch || "Main route") === branch && parent.parentId && guard++ < routeOperations.length) {
        branchRoot = parent;
        parent = routeOperations.find(item => item.id === branchRoot.parentId && item.poLineId===poLineId);
      }
      if (parent && parent.poLineId===poLineId && (parent.branch || "Main route") !== branch) return { branchRoot, parent };
    }
    return undefined;
  };
  const routeBranchNames = [...new Set(visibleOperations.map(op => op.branch || "Main route"))]
    .sort((a,b) => a === "Main route" ? -1 : b === "Main route" ? 1 : a.localeCompare(b));
  const getRouteScopeOperations = (scope: string): OperationRecord[] => {
    const source = visibleOperations;
    const branchName = (operation: OperationRecord) => operation.branch || "Main route";
    // "All routes" is the complete saved graph; active filters apply only to filtered scopes.\n    if (scope === "all") return routeOperations;
    if (scope === "main") return source.filter(op => branchName(op) === "Main route");
    if (scope === "alternate") return source.filter(op => op.relationType === "alternate" || (branchName(op) !== "Main route" && !/rework/i.test(branchName(op))));
    if (scope === "rework") return source.filter(op => op.relationType === "rework" || /rework/i.test(branchName(op)));
    if (scope === "filtered") return source;
    if (scope === "selected-operations") return selectedRouteOperations;
    if (scope === "selected-operation") return explicitlySelectedOperation ? source.filter(op => op.id === explicitlySelectedOperation.id) : [];
    if (scope === "selected-branch") return explicitlySelectedOperation ? source.filter(op => op.poLineId===explicitlySelectedOperation.poLineId && branchName(op) === branchName(explicitlySelectedOperation)) : [];
    if (scope.startsWith("branch:")) {
      const branch = scope.slice("branch:".length);
      return source.filter(op => branchName(op) === branch);
    }
    return source;
  };
  const exportOperations = getRouteScopeOperations(exportScope);
  const routeScopeButtons = [
    { key: "all", label: "All routes", count: routeOperations.length },
    { key: "main", label: "Main route", count: visibleOperations.filter(op => (op.branch || "Main route") === "Main route").length },
    { key: "alternate", label: "Alternate routes", count: visibleOperations.filter(op => op.relationType === "alternate" || ((op.branch || "Main route") !== "Main route" && !/rework/i.test(op.branch || ""))).length },
    { key: "rework", label: "Rework routes", count: visibleOperations.filter(op => op.relationType === "rework" || /rework/i.test(op.branch || "")).length },
    { key: "selected-branch", label: "Selected branch", count: explicitlySelectedOperation ? visibleOperations.filter(op => (op.branch || "Main route") === (explicitlySelectedOperation.branch || "Main route")).length : 0 },
    { key: "filtered", label: "Filtered results", count: visibleOperations.length },
    { key: "selected-operations", label: "Selected operations", count: selectedRouteOperations.length },
    { key: "selected-operation", label: "Selected operation", count: explicitlySelectedOperation && visibleOperations.some(op => op.id === explicitlySelectedOperation.id) ? 1 : 0 },
    ...routeBranchNames.filter(name => name !== "Main route").map(name => ({
      key: "branch:" + name, label: name, count: visibleOperations.filter(op => (op.branch || "Main route") === name).length
    }))
  ];  const exportScopeLabel = routeScopeButtons.find(scope => scope.key === exportScope)?.label || "All routes";
  const toggleFilter = (setter: (next: string[] | ((previous: string[]) => string[])) => void, value: string) => setter(current => current.includes(value) ? current.filter(item => item !== value) : [...current, value]);
  const clearAllFilters = () => { setExportScope("all"); setZoom(1); setSearch(""); setStatusFilters([]); setExecutionFilters([]); setCategoryFilters([]); setToleranceFilters([]); setPaymentFilters([]); setVendorFilters([]); setProcessTypeFilters([]); setSubcategoryFilters([]); setCategorySearch(""); setDateFrom(""); setDateTo(""); setMinQuantity(""); setMaxQuantity(""); setMinPrice(""); setMaxPrice(""); setMinAmount(""); setMaxAmount(""); setSelectedOperationIds([]); };
  const toggleOperationSelection = (id: string) => setSelectedOperationIds(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  const selectVisibleOperations = (checked: boolean) => setSelectedOperationIds(current => checked ? [...new Set([...current, ...exportOperations.map(op => op.id)])] : current.filter(id => !exportOperations.some(op => op.id === id)));
  // The execution register, bulk actions and route graph must share the selected route scope.
  const selectedVisibleOperations = exportOperations.filter(op => selectedOperationIds.includes(op.id));
  const applyBulkUpdate = () => {
    const selected = selectedVisibleOperations;
    const ids = new Set(selected.map(op => op.id));
    if (!ids.size) { onNotice("Select one or more visible process operations first."); return; }
    if (bulkVendorId && !vendors.some(vendor => vendor.id === bulkVendorId)) {
      onNotice("The selected bulk vendor is missing or archived. Choose an active Vendor Directory record."); return;
    }
    if (bulkVendorId) {
      const incompatible = selected.find(op => {
        if ((op.executionType || "Outsourced") !== "Outsourced") return false;
        const definition = resolveProcessDefinition(processDefinitions, op.processDefinitionId, op.name, op.category);
        return Boolean(definition?.vendorIds?.length && !definition.vendorIds.includes(bulkVendorId));
      });
      if (incompatible) { onNotice("The bulk vendor is not assigned to process definition " + incompatible.name + ". No records were changed."); return; }
    }
    const scheduleConflict = selected.find(op => {
      const nextStart = bulkStart || op.plannedStart;
      const nextEnd = bulkEnd || op.plannedEnd;
      return Boolean(nextStart && nextEnd && nextEnd < nextStart);
    });
    if (scheduleConflict) { onNotice("Bulk dates would put the due date before the planned start for " + scheduleConflict.name + ". No records were changed."); return; }
    if (bulkStatus === "Complete") {
      const quantityMismatch = selected.find(op => !Number.isSafeInteger(Number(op.completed)) || Number(op.completed) !== Number(op.quantity));
      if (quantityMismatch) {
        onNotice("Cannot complete " + quantityMismatch.name + ": recorded completed quantity must equal its required operation quantity. Record actual production quantities first. No records were changed.");
        return;
      }
    }
    const stamp = nowIso();
    update(current => {
      const nextOperations = current.operations.map(op => !ids.has(op.id) ? op : ({
        ...op,
        ...(bulkStatus ? { status: bulkStatus as LifecycleStatus } : {}),
        ...(bulkStatus === "Complete" ? { actualEnd: op.actualEnd || stamp } : {}),
        ...(bulkVendorId ? { vendorId: bulkVendorId } : {}),
        ...(bulkStart ? { plannedStart: bulkStart } : {}),
        ...(bulkEnd ? { plannedEnd: bulkEnd } : {}),
        updatedAt: stamp
      }));
      if (!bulkStatus) return { ...current, operations: nextOperations };
      const touchedLines = new Set(selected.map(op => op.poId + "::" + op.poLineId));
      const requiredBeforeUpdateIds = new Set(getRequiredRouteOperations(current.operations).map(op => op.id));
      const reopenedLines = new Set(selected
        .filter(op => bulkStatus !== "Complete" && requiredBeforeUpdateIds.has(op.id))
        .map(op => op.poId + "::" + op.poLineId));
      const nextPurchaseOrders = current.purchaseOrders.map(order => ({
        ...order,
        lines: order.lines.map(line => {
          const key = order.id + "::" + line.id;
          if (!touchedLines.has(key)) return line;
          const lineOperations = getRequiredRouteOperations(nextOperations.filter(op => op.poId === order.id && op.poLineId === line.id));
          if (lineOperations.length && lineOperations.every(op => op.status === "Complete")) {
            return { ...line, jobStatus: "Finished" as const, jobFinishedAt: stamp, updatedAt: stamp };
          }
          if (reopenedLines.has(key) && line.jobStatus === "Finished") {
            return { ...line, jobStatus: "In progress" as const, jobFinishedAt: undefined, updatedAt: stamp };
          }
          return line;
        })
      }));
      return { ...current, operations: nextOperations, purchaseOrders: nextPurchaseOrders };
    });
    onNotice("Bulk update applied to " + ids.size + " selected operation(s)." + (bulkStatus === "Complete" ? " Existing actual completed quantities were preserved; eligible PO jobs were finished only when their saved route operations were all Complete." : bulkStatus ? " Affected finished PO jobs were reopened where an active route operation is no longer Complete." : ""));
    setBulkStatus(""); setBulkVendorId(""); setBulkStart(""); setBulkEnd("");
  };

  const openAddMenu = () => {
    setAddMenuDefinitionId(processDefinitions[0]?.id || "");
    setShowAddMenu(true);
    document.querySelector(".process-add-menu-anchor")?.scrollIntoView({behavior:"smooth",block:"center"});
  };
  const toggleAddMenu = () => {
    if (showAddMenu) setShowAddMenu(false);
    else openAddMenu();
  };
  const paymentRowsFor = (operationId:string) => activeRows(data.paymentTransactions).filter(payment=>payment.operationId===operationId);
  const paymentTotalFor = (operation:OperationRecord) => {
    const transactions=paymentRowsFor(operation.id);
    return transactions.length?transactions.reduce((sum,payment)=>sum+Math.max(0,Number(payment.amount)||0),0):Math.max(0,Number(operation.paidAmount)||0);
  };
  const routeQuantityMetrics = getProductionRouteMetrics(routeOperations, selectedLine?.quantity || 0);
  const activeRouteOperations = routeQuantityMetrics.requiredOperations;
  const costedOperations = routeOperations.filter(op => op.costIncluded !== false);
  const totalProcessCost = costedOperations.reduce((sum, op) => sum + op.quantity * (op.actualRatePerPart || op.ratePerPart), 0);
  const includedTransportLegs = componentTransportLegs.filter(leg => !leg.anchorOperationId || routeOperations.find(operation => operation.id === leg.anchorOperationId)?.costIncluded !== false);
  // Avoid charging the same saved route twice when an older operation field and a newer anchored leg match.
  const duplicateLegacyTransportIds = new Set(includedTransportLegs.filter(leg=>leg.anchorOperationId).filter(leg=>{
    const op=routeOperations.find(operation=>operation.id===leg.anchorOperationId);
    return Boolean(op?.transportRouteId)&&op?.transportRouteId===leg.routeId&&Math.abs(Math.max(0,Number(leg.fixedAmount)||0)*Math.max(0,Number(leg.tripCount)||0)-Math.max(0,Number(op?.transportCost)||0))<0.01;
  }).map(leg=>leg.anchorOperationId));
  const legacyTransportCost = costedOperations.reduce((sum, op) => sum + (duplicateLegacyTransportIds.has(op.id)?0:Math.max(0, Number(op.transportCost) || 0)), 0);
  const componentTransportCost = includedTransportLegs.reduce((sum, leg) => sum + Math.max(0, Number(leg.fixedAmount) || 0) * Math.max(0, Number(leg.tripCount) || 0), 0);
  const materialInboundTransportCost = materialRouteEntries.reduce((sum,entry)=>sum+Math.max(0,Number(entry.transportCost)||0),0);
  const totalTransportCost = legacyTransportCost + componentTransportCost + materialInboundTransportCost;
  const componentTotalCost = totalProcessCost + totalTransportCost;
  const firstMainRouteOperation = routeOperations.filter(operation => (operation.branch || "Main route") === "Main route").slice().sort((a,b) => a.sequence-b.sequence)[0];
  const unanchoredTransportCost = includedTransportLegs.filter(leg => !leg.anchorOperationId).reduce((sum,leg) => sum + Math.max(0,Number(leg.fixedAmount)||0) * Math.max(0,Number(leg.tripCount)||0),0);
  const operationTransportAmount = (operation: OperationRecord) => {
    const anchored = includedTransportLegs.filter(leg => leg.anchorOperationId === operation.id).reduce((sum,leg) => sum + Math.max(0,Number(leg.fixedAmount)||0) * Math.max(0,Number(leg.tripCount)||0),0);
    const legacy = duplicateLegacyTransportIds.has(operation.id) ? 0 : Math.max(0,Number(operation.transportCost)||0);
    return anchored + legacy + (firstMainRouteOperation?.id === operation.id ? unanchoredTransportCost : 0);
  };
  const expectedQuantity = routeQuantityMetrics.expectedQuantity;
  const finalCompletedQty = routeQuantityMetrics.finalAcceptedQuantity;
  const pendingProductionQty = routeQuantityMetrics.pendingQuantity;
  const inProgressProductionQty = routeQuantityMetrics.inProgressEstimate;
  const plannedProductionQty = expectedQuantity;
  const completionPercent = plannedProductionQty>0?Math.round(finalCompletedQty/plannedProductionQty*100):0;
  const vendorAssignedPercent = activeRouteOperations.length?Math.round(activeRouteOperations.filter(op=>op.executionType==="Internal"||Boolean(op.vendorId)).length/activeRouteOperations.length*100):0;
  const lateOps = activeRouteOperations.filter(op => op.plannedEnd && op.status !== "Complete" && op.plannedEnd.slice(0,10) < new Date().toISOString().slice(0, 10));
  const delayedPercent = activeRouteOperations.length?Math.round(lateOps.length/activeRouteOperations.length*100):0;
  const duplicateLegacyTransportIdsForCount = new Set(includedTransportLegs.filter(leg=>leg.anchorOperationId).filter(leg=>{
    const op=routeOperations.find(operation=>operation.id===leg.anchorOperationId);
    return Boolean(op?.transportRouteId)&&op?.transportRouteId===leg.routeId&&Math.abs(Math.max(0,Number(leg.fixedAmount)||0)*Math.max(0,Number(leg.tripCount)||0)-Math.max(0,Number(op?.transportCost)||0))<0.01;
  }).map(leg=>leg.anchorOperationId));
  const transportCount = includedTransportLegs.reduce((sum, leg) => sum + Math.max(0, Number(leg.tripCount) || 0), 0) + costedOperations.filter(op => !duplicateLegacyTransportIdsForCount.has(op.id) && (op.transportCost > 0 || op.transportVendorId)).length + materialRouteEntries.filter(entry=>(Number(entry.transportCost)||0)>0 || entry.transportVendorId).length;
  const totalAccepted = finalCompletedQty;
  const allDone = routeQuantityMetrics.allRequiredOperationsComplete;
  const finalDelivery = selectedLine?.targetDelivery || selectedPO?.targetDelivery || "";
  const routeCost = totalProcessCost;
  const durationDays = activeRouteOperations.reduce((sum, op) => sum + daysBetween(op.plannedStart, op.plannedEnd), 0);
  const timelineStart = routeOperations.map(op => op.plannedStart).filter(Boolean).sort()[0] || "";
  const sortedPlannedEndDates = routeOperations.map(op => op.plannedEnd).filter(Boolean).sort();
  const timelineEnd = sortedPlannedEndDates[sortedPlannedEndDates.length - 1] || finalDelivery;
  const ganttBaseDate = timelineStart || finalDelivery || new Date().toISOString().slice(0,10);
  const ganttSpanDays = Math.max(1,daysBetween(ganttBaseDate,timelineEnd||ganttBaseDate));
  const ganttStepDays = ganttScale==="day"?1:ganttScale==="week"?7:30;
  const ganttTicks = Array.from({length:Math.min(16,Math.ceil(ganttSpanDays/ganttStepDays)+1)},(_,index)=>{
    const date=new Date(dateValue(ganttBaseDate).getTime()+index*ganttStepDays*86400000);
    return date.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:ganttScale==="month"?"numeric":undefined});
  });

  const exportColumns = PROCESS_EXPORT_FIELDS.filter(field=>exportFields.includes(field.key));
  const simulationOperations = exportOperations.filter(operation => operation.relationType !== "subprocess");
  const allGraphOperations=exportOperations.map(operation=>({...operation,partId:operationPartId(operation.id)}));
  const graphOperations=graphPartFilterId==="all"
    ? allGraphOperations
    : allGraphOperations.filter(operation=>operation.partId===graphPartFilterId||operation.partId==="__shared__"||operation.partId==="__component__");
  const graphMaterialEntries=processMapMaterialEntries.filter(entry=>graphPartFilterId==="all"||!entry.partId||entry.partId===graphPartFilterId);
  const graphMaterialProcessLinks=componentMaterialProcessLinks.filter(link=>{
    if(graphPartFilterId==="all")return true;
    const bom=(data.bomLines||[]).find(row=>row.id===link.bomLineId);
    return !bom?.partId||bom.partId===graphPartFilterId;
  });
  const graphOperationIds=new Set(graphOperations.map(operation=>operation.id));
  const graphMaterialEntryIds=new Set(graphMaterialEntries.map(entry=>entry.id));
  const graphTransportLegs=componentTransportLegs.filter(leg=>{
    if(graphPartFilterId==="all")return true;
    const sourceIds=leg.sourceOperationIds?.length?leg.sourceOperationIds:(leg.anchorOperationId?[leg.anchorOperationId]:[]);
    const targetIds=leg.targetOperationIds?.length?leg.targetOperationIds:(leg.targetOperationId?[leg.targetOperationId]:[]);
    const materialIds=leg.sourceMaterialEntryIds?.length?leg.sourceMaterialEntryIds:(leg.materialEntryId?[leg.materialEntryId]:[]);
    return sourceIds.some(id=>graphOperationIds.has(id))||targetIds.some(id=>graphOperationIds.has(id))||materialIds.some(id=>graphMaterialEntryIds.has(id));
  });
  const exportBranches=[...new Set(exportOperations.map(op=>(op.poLineId||op.componentId)+"::"+(op.branch||"Main route")))].sort((a,b)=>a.localeCompare(b));
  const exportGraphBranches=[...new Set(graphOperations.map(op=>(op.poLineId||op.componentId)+"::"+op.partId+"::"+(op.branch||"Main route")))].sort((a,b)=>a.localeCompare(b));
  const processAccent = (operation:OperationRecord) => {const definition=processDefinitions.find(item=>item.id===operation.processDefinitionId);return resolveProcessColor({category:definition?.category||operation.category,processType:definition?.processType||operation.name,displayColor:definition?.displayColor,processColor:operation.processColor});};
  const branchAccent = (operation:OperationRecord) => operation.relationType==="rework" ? REWORK_ROUTE_COLOR : operation.relationType==="alternate" ? ALTERNATE_ROUTE_COLOR : processAccent(operation);
  const processMapGraph = useMemo(()=>{
    const nodes:ProcessMapGraphNode[]=[];
    const edges:Edge[]=[];
    const operationPositions=new Map<string,{x:number;y:number;branch:string;index:number}>();
    const relationshipRows=activeRows(data.routeRelationships||[]).filter(link=>link.poId===poId&&link.poLineId===selectedLine?.id&&link.componentId===selectedLine?.componentId&&link.status!=="Disabled");
    const relationStyle=(type:string)=>getRelationshipConnectorStyle(type);
    const edgeKeys=new Set<string>();
    const isRunningOperation=(id:string)=>exportOperations.some(operation=>operation.id===id&&operation.status==="Running");
    const nodeWidth=compactViewport?196:210;
    const nodeHeight=compactViewport?210:168;
    const materialNodeHeight=compactViewport?178:152;
    const processMapTransportFocusOffset=compactViewport?nodeWidth+80:30;
    // Keep part-specific routes separate and readable on compact screens.
     const processMapLayout=(compactViewport&&routeLayout==="orthogonal"?"vertical-spaced":routeLayout) as Parameters<typeof buildRouteFlowOperationPositions>[1];
     const routedOperationPositions=buildRouteFlowOperationPositions(graphOperations,processMapLayout,compactViewport);
    const graphNodeCenter=(id:string)=>{
      const node=nodes.find(row=>row.id===id);
      if(!node)return {x:0,y:0};
      const width=typeof node.style?.width==="number"?node.style.width:nodeWidth;
      const height=typeof node.style?.height==="number"?node.style.height:nodeHeight;
      return {x:node.position.x+width/2,y:node.position.y+height/2};
    };
    const parallelEdgeCounts=new Map<string,number>();
    const sourceFanoutCounts=new Map<string,number>();
    const targetFaninCounts=new Map<string,number>();
    const branchRows=exportGraphBranches.map((key,row)=>{
      const operationsInBranch=graphOperations.filter(op=>(op.poLineId||op.componentId)+"::"+op.partId+"::"+(op.branch||"Main route")===key).slice().sort((a,b)=>a.sequence-b.sequence);
      return {key,row,partId:operationsInBranch[0]?.partId||"__component__",branch:operationsInBranch[0]?.branch||"Main route",operations:operationsInBranch};
    }).filter(row=>row.operations.length);
    const addEdge=(source:string,target:string,type:string,id:string,label:string,animated=false)=>{
      if(!source||!target||source===target)return;
      const key=manufacturingGraphEdgeKey(source,target,type);
      if(edgeKeys.has(key))return;
      edgeKeys.add(key);
      const visual=relationStyle(type);
      const color=visual.color;
      const pairKey=source+"::"+target;
      const parallelIndex=parallelEdgeCounts.get(pairKey)||0;
      parallelEdgeCounts.set(pairKey,parallelIndex+1);
      const sourceLane=sourceFanoutCounts.get(source)||0;
      const targetLane=targetFaninCounts.get(target)||0;
      sourceFanoutCounts.set(source,sourceLane+1);
      targetFaninCounts.set(target,targetLane+1);
      const routingLaneIndex=Math.max(parallelIndex,sourceLane,targetLane);
      const geometry=routeRelationshipEdgeGeometry(type,graphNodeCenter(source),graphNodeCenter(target),processMapLayout,parallelIndex,routingLaneIndex);
      // Compact graphs use colour, dash and small semantic badges for meaning;
      // inline labels are hidden on phones so text never stacks over connectors.
      const edgeLabel=compactViewport?undefined:label;
      edges.push({id,source,target,sourceHandle:geometry.sourceHandle,targetHandle:geometry.targetHandle,type:geometry.edgeType,data:{relationshipType:type,routeLayout:processMapLayout,parallelIndex,routingLaneIndex,denseMarkers:compactViewport,pathOptions:geometry.pathOptions},label:edgeLabel,labelStyle:{fontSize:9,fontWeight:750,fill:"#435d73"},labelBgStyle:{fill:"#f7fbff",fillOpacity:.96},labelBgPadding:[5,3],className:"process-map-edge process-map-edge-"+type,style:{stroke:color,strokeWidth:type==="transport"?2:1.8,...(visual.dash?{strokeDasharray:visual.dash}:{})},markerEnd:{type:MarkerType.ArrowClosed,color,width:18,height:18},animated,selectable:false,focusable:false});
    };
    branchRows.forEach(({row,branch,partId,operations:ops})=>{
      ops.forEach((operation,index)=>{
        // A horizontal, lane-based flow works consistently on phones and desktops.
        const routedPoint=routedOperationPositions[operation.id]||{x:compactViewport?62+index*420:96+index*278,y:400+row*820};
        const x=routedPoint.x+(compactViewport?360:0);
        const y=routedPoint.y;
        operationPositions.set(operation.id,{x,y,branch,index});
        nodes.push({id:"operation:"+operation.id,type:"processMapEntity",position:{x,y},data:{title:"OP-"+String(operation.sequence).padStart(3,"0")+" · "+operation.name,detail:[partLaneLabel(partId),operation.category,operation.subcategory,vendors.find(v=>v.id===operation.vendorId)?.company||"Vendor not assigned","Qty "+operation.quantity].filter(Boolean).join(" · "),kind:"PROCESS OPERATION · "+partLaneLabel(partId),accent:branchAccent(operation),status:operation.status,actionLabel:"Select operation",onAction:()=>{setSelectedOperationId(operation.id);setShowEditor(false);}},draggable:false,selectable:false,style:{width:nodeWidth,height:nodeHeight}});
      });
      const branchType=branch.toLowerCase().includes("rework")?"rework":branch==="Main route"?"main":"alternate";
      for(let index=0;index<ops.length-1;index++){
        const from=ops[index],to=ops[index+1];
        const saved=relationshipRows.filter(link=>link.fromOperationId===from.id&&link.toOperationId===to.id);
        const primaryType=saved[0]?.relationshipType||branchType;
        addEdge("operation:"+from.id,"operation:"+to.id,primaryType,"process-sequence:"+from.id+":"+to.id,relationStyle(primaryType).category==="route"?relationStyle(primaryType).label.toUpperCase():"NEXT PROCESS",isRunningOperation(from.id)||isRunningOperation(to.id));
        saved.slice(1).forEach((link,extraIndex)=>addEdge("operation:"+from.id,"operation:"+to.id,link.relationshipType,"process-sequence-extra:"+link.id,link.label||link.relationshipType.toUpperCase(),isRunningOperation(from.id)||isRunningOperation(to.id)));
      }
    });
    // Saved parent links are explicit branch relationships, not guessed from card order.
    branchRows.filter(row=>row.branch!=="Main route").forEach(({branch,partId,operations:ops})=>{
      const origin=resolveBranchOrigin(branch,ops);
      if(!origin?.branchRoot||!origin.parent)return;
      const branchRootPosition=operationPositions.get(origin.branchRoot.id);
      if(!branchRootPosition)return;
      let sourceId="operation:"+origin.parent.id;
      if(!operationPositions.has(origin.parent.id)){
        sourceId="branch-origin:"+origin.parent.id+":"+partId+":"+branch;
        nodes.push({id:sourceId,type:"processMapEntity",position:{x:branchRootPosition.x+nodeWidth+40,y:branchRootPosition.y-145},data:{title:"OP-"+String(origin.parent.sequence).padStart(3,"0")+" · "+origin.parent.name,detail:"Parent process · outside the current route scope · "+partLaneLabel(partId),kind:"BRANCH ORIGIN REFERENCE · "+partLaneLabel(partId),accent:"#647d93",status:origin.parent.status,actionLabel:"Select parent",onAction:()=>{setSelectedOperationId(origin.parent.id);setShowEditor(false);}},draggable:false,selectable:false,style:{width:nodeWidth,height:nodeHeight}});
      }
      const relation=origin.branchRoot.relationType==="rework"||/rework/i.test(branch)?"rework":"alternate";
      addEdge(sourceId,"operation:"+origin.branchRoot.id,relation,"branch-origin:"+origin.parent.id+":"+origin.branchRoot.id,relation==="rework"?"REWORK BRANCH":"ALTERNATE BRANCH",origin.parent.status==="Running"||origin.branchRoot.status==="Running");
    });
    // Every enabled saved relationship is drawn. Parallel relationship types between
    // the same endpoints retain separate semantic ports instead of being discarded.
    relationshipRows.forEach(link=>{
      if(!operationPositions.has(link.fromOperationId)||!operationPositions.has(link.toOperationId))return;
      addEdge("operation:"+link.fromOperationId,"operation:"+link.toOperationId,link.relationshipType,"saved-relationship:"+link.id,link.label||link.relationshipType.toUpperCase(),isRunningOperation(link.fromOperationId)||isRunningOperation(link.toOperationId));
    });
    const materialNodeIds=new Map<string,string>();
    const materialTransportNodeIds=new Map<string,string>();
    graphMaterialEntries.forEach((entry,index)=>{
      const id="material:"+entry.id;materialNodeIds.set(entry.id,id);
       const matchingBomIds=new Set((data.bomLines||[]).filter(bom=>
         bom.componentId===entry.componentId&&bom.materialId===entry.materialId&&
         (!entry.partId||!bom.partId||bom.partId===entry.partId)
       ).map(bom=>bom.id));
       const linkedPartOperations=graphMaterialProcessLinks.filter(link=>link.materialId===entry.materialId&&matchingBomIds.has(link.bomLineId));
       const materialLineId=entry.poLineId||selectedLine?.id||"";
       const preferredMain=branchRows.find(row=>row.branch==="Main route"&&row.partId===(entry.partId||"__component__")&&row.key.startsWith(materialLineId+"::"))
         ||(entry.partId?branchRows.find(row=>row.branch==="Main route"&&row.partId==="__shared__"&&row.key.startsWith(materialLineId+"::")):undefined)
         ||branchRows.find(row=>row.branch==="Main route"&&row.partId==="__component__"&&row.key.startsWith(materialLineId+"::"));
       const firstMain=preferredMain?.operations[0];
       // Preserve every saved BOM → process consumer instead of choosing only one.
       const targetOperationIds=[...new Set([
         ...(entry.anchorOperationId?[entry.anchorOperationId]:[]),
         ...linkedPartOperations.map(link=>link.operationId)
       ])].filter(id=>operationPositions.has(id));
       if(!targetOperationIds.length&&firstMain)targetOperationIds.push(firstMain.id);
       const targetOperations=targetOperationIds.map(id=>operationPositions.get(id)!).filter(Boolean);
       const base=targetOperations.length?{
         x:targetOperations.reduce((sum,point)=>sum+point.x,0)/targetOperations.length,
         y:targetOperations.reduce((sum,point)=>sum+point.y,0)/targetOperations.length
       }:undefined;
      const hasInbound=Boolean(entry.transportVendorId||entry.transportFrom||entry.transportTo||entry.transportVehicleType||Number(entry.transportCost)>0);
      const materialX=base?(compactViewport?base.x+nodeWidth+30:Math.max(18,base.x-(hasInbound?nodeWidth*2+70:nodeWidth+42))):24;
      const materialY=base?base.y+(compactViewport?-260+index*260:-285+index*112):110+index*112;
      const supplier=vendors.find(v=>v.id===entry.vendorId)?.company||"Supplier not assigned";
       const partRecord=entry.partId?componentParts.find(part=>part.id===entry.partId):undefined;
       nodes.push({id,type:"processMapEntity",position:{x:materialX,y:materialY},data:{title:[entry.materialName,entry.materialGrade].filter(Boolean).join(" · "),detail:[entry.partNumber||partRecord?.partNumber||entry.partName||partRecord?.name||"Whole component",entry.shapeType,entry.quantity+" pcs",Number(entry.totalWeightKg||0).toFixed(3)+" kg",supplier].join(" · "),kind:partRecord?"PART MATERIAL PROCUREMENT":"MATERIAL PROCUREMENT",accent:"#b18a2d",status:entry.actualDeliveryDate?"Received":"Planned"},draggable:false,selectable:false,style:{width:nodeWidth,height:materialNodeHeight}});
       if(hasInbound){
         const transportId="material-transport:"+entry.id;
         materialTransportNodeIds.set(entry.id,transportId);
         const vehicle=entry.transportVehicleType||"truck";
         nodes.push({id:transportId,type:"processMapEntity",position:{x:compactViewport?materialX+(nodeWidth-90)/2:materialX+nodeWidth+30,y:compactViewport?materialY+125:materialY},data:{title:[entry.transportFrom||"Supplier pickup",entry.transportTo||"Factory destination"].join(" → "),detail:[vehicle,entry.transportVendorId?vendors.find(v=>v.id===entry.transportVendorId)?.company||"Transporter not assigned":"Transporter not assigned",money(entry.transportCost||0)].join(" · "),kind:"INBOUND MATERIAL TRANSPORT",accent:"#397ea4",vehicleType:vehicle,tripCount:1,status:entry.transportStatus||"Planned",actionLabel:"Open transport details",onAction:()=>{setInspectedMaterialTransportId(entry.id);setInspectedTransportId("");}},draggable:false,selectable:false,style:{width:compactViewport?90:60,height:compactViewport?90:60}});
         addEdge(id,transportId,"transport","material-inbound:"+entry.id,"INBOUND / VEHICLE");
         if(!linkedPartOperations.length)targetOperationIds.forEach(operationId=>addEdge(transportId,"operation:"+operationId,"main","material-to-operation:"+entry.id+":"+operationId,"MATERIAL READY"));
       }else if(!linkedPartOperations.length)targetOperationIds.forEach(operationId=>addEdge(id,"operation:"+operationId,"main","material-allocation:"+entry.id+":"+operationId,entry.anchorOperationId?"ALLOCATED AFTER PROCESS":"REQUIRED ROUTE INPUT"));
    });
    graphMaterialProcessLinks.forEach(link=>{
      const material=materialMasterRecords.find(row=>row.id===link.materialId);
      const operation=operationPositions.get(link.operationId);
      if(!material||!operation)return;
      const id="bom-link:"+link.id;
      const label=materialProcessPartLabels[link.id]||"BOM part";
      const x=compactViewport?operation.x+nodeWidth+230:(link.placement==="before"?Math.max(18,operation.x-205):operation.x+nodeWidth+25);
      const y=compactViewport?operation.y+(link.placement==="before"?-65:135):operation.y+145;
      nodes.push({id,type:"processMapEntity",position:{x,y},data:{title:material.name,detail:label,kind:"MATERIAL → PROCESS LINK",accent:"#3e9278",status:link.placement==="before"?"Before operation":"After operation"},draggable:false,selectable:false,style:{width:compactViewport?154:175,height:compactViewport?142:118}});
      const source=link.placement==="before"?id:"operation:"+link.operationId;
      const target=link.placement==="before"?"operation:"+link.operationId:id;
      const bom=(data.bomLines||[]).find(row=>row.id===link.bomLineId);
      if(link.flowType!=="Output"){
        const materialEntry=graphMaterialEntries.find(entry=>
          (bom?.sourceMaterialCostEntryId&&entry.id===bom.sourceMaterialCostEntryId)
          ||(entry.materialId===link.materialId&&entry.componentId===link.componentId&&
            (!entry.partId||!bom?.partId||entry.partId===bom.partId))
        );
        const linkedEntryIds=new Set(graphMaterialEntries.filter(entry=>
          (bom?.sourceMaterialCostEntryId&&entry.id===bom.sourceMaterialCostEntryId)
          ||(entry.materialId===link.materialId&&entry.componentId===link.componentId&&
            (!entry.partId||!bom?.partId||entry.partId===bom.partId))
        ).map(entry=>entry.id));
        // If this material is explicitly collected by a saved carrier, feed the
        // BOM link from that carrier. Do not draw a second procurement → BOM path.
        const carrierLegs=graphTransportLegs.filter(leg=>
          [...(leg.sourceMaterialEntryIds||[]),...(leg.materialEntryId?[leg.materialEntryId]:[])].some(materialEntryId=>linkedEntryIds.has(materialEntryId))
          &&(leg.targetOperationIds?.length?leg.targetOperationIds:leg.targetOperationId?[leg.targetOperationId]:graphMaterialProcessLinks.filter(candidate=>{
            const candidateBom=(data.bomLines||[]).find(row=>row.id===candidate.bomLineId);
            return [...(leg.sourceMaterialEntryIds||[]),...(leg.materialEntryId?[leg.materialEntryId]:[])].some(materialEntryId=>{
              const sourceEntry=graphMaterialEntries.find(entry=>entry.id===materialEntryId);
              return Boolean(sourceEntry&&candidate.materialId===sourceEntry.materialId&&candidate.componentId===sourceEntry.componentId&&
                (!sourceEntry.partId||!candidateBom?.partId||sourceEntry.partId===candidateBom.partId));
            });
          }).map(candidate=>candidate.operationId)).includes(link.operationId)
        );
        const inboundNode=materialEntry?materialTransportNodeIds.get(materialEntry.id):undefined;
        const procurementNode=materialEntry?materialNodeIds.get(materialEntry.id):undefined;
        const feedNode=inboundNode||procurementNode;
        if(carrierLegs.length)carrierLegs.forEach(leg=>addEdge("transport:"+leg.id,id,"transport","material-to-bom-link:"+link.id+":"+leg.id,"CARRIER TO BOM"));
        else if(feedNode)addEdge(feedNode,id,inboundNode?"transport":"main","material-to-bom-link:"+link.id,inboundNode?"INBOUND TO BOM":"BOM MATERIAL");
      }
      addEdge(source,target,"main","bom-link-edge:"+link.id,link.placement==="before"?"INPUT TO PROCESS":"OUTPUT FROM PROCESS");
    });
    graphTransportLegs.forEach((leg,index)=>{
      const id="transport:"+leg.id;
      const legacySourceIds=leg.anchorOperationId?[leg.anchorOperationId]:[];
      const legSourceOperationIds=[...new Set(leg.sourceOperationIds?.length?leg.sourceOperationIds:legacySourceIds)].filter(operationId=>operationPositions.has(operationId));
      const sourcePoints=legSourceOperationIds.map(operationId=>operationPositions.get(operationId)).filter((point):point is {x:number;y:number;branch:string;index:number}=>Boolean(point));
      const sourceMaterialIds=[...new Set(leg.sourceMaterialEntryIds?.length?leg.sourceMaterialEntryIds:(leg.materialEntryId?[leg.materialEntryId]:[]))];
      const sourceMaterialNodeIds=sourceMaterialIds.map(materialEntryId=>materialTransportNodeIds.get(materialEntryId)||materialNodeIds.get(materialEntryId)).filter((nodeId):nodeId is string=>Boolean(nodeId));
      const sourceMaterialPoints=sourceMaterialNodeIds.map(nodeId=>{
        const sourceNode=nodes.find(node=>node.id===nodeId);
        if(!sourceNode)return undefined;
        const width=typeof sourceNode.style?.width==="number"?sourceNode.style.width:nodeWidth;
        const height=typeof sourceNode.style?.height==="number"?sourceNode.style.height:materialNodeHeight;
        return {x:sourceNode.position.x+width/2,y:sourceNode.position.y+height/2};
      }).filter((point):point is {x:number;y:number}=>Boolean(point));
      const legSourcePoints=[...sourcePoints,...sourceMaterialPoints];
      const from=legSourcePoints.length?{
        x:legSourcePoints.reduce((sum,point)=>sum+point.x,0)/legSourcePoints.length,
        y:legSourcePoints.reduce((sum,point)=>sum+point.y,0)/legSourcePoints.length
      }:undefined;
      const legLineId=leg.poLineId||selectedLine?.id||"";
      const firstMain=branchRows.find(row=>row.branch==="Main route"&&row.key.startsWith(legLineId+"::"))?.operations[0];
      const linkedEntries=sourceMaterialIds.map(materialEntryId=>graphMaterialEntries.find(entry=>entry.id===materialEntryId)).filter((entry):entry is MaterialCostEntryRecord=>Boolean(entry));
      const linkedLegTargets=linkedEntries.flatMap(linkedEntry=>{
        const legBomIds=new Set((data.bomLines||[]).filter(bom=>bom.componentId===linkedEntry.componentId&&bom.materialId===linkedEntry.materialId&&(!linkedEntry.partId?!bom.partId:!bom.partId||bom.partId===linkedEntry.partId)).map(bom=>bom.id));
        return graphMaterialProcessLinks.filter(link=>link.materialId===linkedEntry.materialId&&legBomIds.has(link.bomLineId)).map(link=>link.operationId);
      });
      const savedTargetIds=leg.targetOperationIds?.length?leg.targetOperationIds:leg.targetOperationId?[leg.targetOperationId]:[];
      const hasExplicitTarget=savedTargetIds.length>0||Boolean(leg.targetOperationId);
      const legTargetOperationIds=[...new Set(hasExplicitTarget?savedTargetIds:linkedLegTargets)].filter(operationId=>operationPositions.has(operationId));
      const linkedBomTargets=graphMaterialProcessLinks.filter(link=>{
        if(link.flowType==="Output"||!legTargetOperationIds.includes(link.operationId))return false;
        const bom=(data.bomLines||[]).find(row=>row.id===link.bomLineId);
        return linkedEntries.some(entry=>entry.materialId===link.materialId&&entry.componentId===link.componentId&&
          (!entry.partId||!bom?.partId||entry.partId===bom.partId));
      });
      const bomLinkedOperationIds=new Set(linkedBomTargets.map(link=>link.operationId));
      const directLegTargetOperationIds=legTargetOperationIds.filter(operationId=>!bomLinkedOperationIds.has(operationId));
      const legTargetPoints=legTargetOperationIds.map(operationId=>operationPositions.get(operationId)).filter((point):point is {x:number;y:number;branch:string;index:number}=>Boolean(point));
      const effectiveTarget=legTargetPoints.length?{
        x:legTargetPoints.reduce((sum,point)=>sum+point.x,0)/legTargetPoints.length,
        y:legTargetPoints.reduce((sum,point)=>sum+point.y,0)/legTargetPoints.length
      }:undefined;
      const peerLegs=graphTransportLegs.filter(other=>other.poLineId===leg.poLineId&&
        JSON.stringify(other.sourceOperationIds?.length?other.sourceOperationIds:(other.anchorOperationId?[other.anchorOperationId]:[]))===JSON.stringify(leg.sourceOperationIds?.length?leg.sourceOperationIds:(leg.anchorOperationId?[leg.anchorOperationId]:[]))&&
        JSON.stringify(other.sourceMaterialEntryIds?.length?other.sourceMaterialEntryIds:(other.materialEntryId?[other.materialEntryId]:[]))===JSON.stringify(leg.sourceMaterialEntryIds?.length?leg.sourceMaterialEntryIds:(leg.materialEntryId?[leg.materialEntryId]:[]))&&
        JSON.stringify(other.targetOperationIds?.length?other.targetOperationIds:(other.targetOperationId?[other.targetOperationId]:[]))===JSON.stringify(leg.targetOperationIds?.length?leg.targetOperationIds:(leg.targetOperationId?[leg.targetOperationId]:[])));
      const peerIndex=Math.max(0,peerLegs.findIndex(other=>other.id===leg.id));
      const peerOffset=(peerIndex-(peerLegs.length-1)/2)*66;
      const x=compactViewport?(from||effectiveTarget?(from||effectiveTarget)!.x+processMapTransportFocusOffset:firstMain?operationPositions.get(firstMain.id)!.x+processMapTransportFocusOffset:24):(from&&effectiveTarget?Math.max(18,(from.x+effectiveTarget.x)/2-30):from?from.x+52:effectiveTarget?Math.max(18,effectiveTarget.x-90):firstMain?Math.max(18,operationPositions.get(firstMain.id)!.x-nodeWidth-25):24);
      const y=(from&&effectiveTarget?(compactViewport?(from.y+effectiveTarget.y)/2:Math.max(from.y,effectiveTarget.y)+290):from?(compactViewport?from.y+145:from.y+290):effectiveTarget?(compactViewport?effectiveTarget.y:effectiveTarget.y+290):firstMain?operationPositions.get(firstMain.id)!.y+290:310+index*135)+peerOffset;
      const vehicle=leg.vehicleType||"truck";
      const routeStops=(leg.waypoints||[]).filter(Boolean);
      const destinationLabel=routeStops.length?[...routeStops,leg.toLocation||"Destination"].join(" → "):(leg.toLocation||"Destination");
      nodes.push({id,type:"processMapEntity",position:{x,y},data:{title:(leg.fromLocation||"Origin")+" → "+destinationLabel,detail:[vehicle,leg.tripCount+" trip(s)",sourcePoints.length+" process pickup(s)",sourceMaterialIds.length+" material pickup(s)",legTargetOperationIds.length+" process drop(s)",vendors.find(v=>v.id===leg.vendorId)?.company||"Transporter not assigned",routeStops.length+" intermediate stop(s)"].join(" · "),kind:"TRANSPORT LEG",accent:"#397ea4",vehicleType:vehicle,tripCount:leg.tripCount,pickupCount:legSourceOperationIds.length+sourceMaterialIds.length,dropCount:legTargetOperationIds.length,status:leg.status||"Planned",actionLabel:"Open transport details",onAction:()=>{setInspectedTransportId(leg.id);setInspectedMaterialTransportId("");}},draggable:false,selectable:false,style:{width:compactViewport?90:60,height:compactViewport?90:60}});
      sourceMaterialNodeIds.forEach(sourceNodeId=>addEdge(sourceNodeId,id,"transport","transport-from-material:"+leg.id+":"+sourceNodeId,"MATERIAL PICKUP"));
      legSourceOperationIds.forEach(operationId=>addEdge("operation:"+operationId,id,"transport","transport-from-operation:"+leg.id+":"+operationId,"PICKUP"));
      linkedBomTargets.forEach(link=>addEdge(id,"bom-link:"+link.id,"transport","transport-to-bom-link:"+leg.id+":"+link.id,"CARRIER TO BOM"));
      directLegTargetOperationIds.forEach(operationId=>addEdge(id,"operation:"+operationId,"transport","transport-to-operation:"+leg.id+":"+operationId,"DELIVER TO"));
    });
    const routed=assignManufacturingGraphPorts(edges);
    const nodesWithPorts=nodes.map(node=>({...node,data:{...node.data,ports:routed.portsByNode[node.id]||[]}}));
    return {nodes:nodesWithPorts,edges:routed.edges};
  },[exportGraphBranches,exportOperations,graphOperations,graphMaterialEntries,graphMaterialProcessLinks,graphTransportLegs,graphPartFilterId,poId,selectedLine?.id,materialMasterRecords,materialProcessPartLabels,data.routeRelationships,vendors,branchAccent,routeLayout,componentParts,data.bomLines,compactViewport]);

  // Select a small, connected segment of the longest saved main-route lane.
  // The controller below measures these actual nodes before placing the phone camera.
  // Open Process Map on the leftmost connected main-route lane. The longest
  // branch can be an independent subassembly many graph-columns away, which
  // previously left the phone camera parked over empty space.
  // Use the same leftmost route lane that the mobile card renderer presents.
  // When that lane has a persisted process → vehicle → process transfer, frame
  // those three nodes together so the Android first screen includes a tappable
  // carrier icon as well as both connected process cards.
  const processMapPhoneFocusNodeIds = useMemo(()=>{
    if(!compactViewport)return [];
    const graphNodesById=new Map(processMapGraph.nodes.map(node=>[node.id,node]));
    const routeGroups=new Map<string,typeof graphOperations>();
    graphOperations.forEach(operation=>{
      const branch=String(operation.branch||"Main route");
      if(/alternate|rework/i.test(branch))return;
      const key=[operation.poLineId||operation.componentId||"",operation.partId||"__component__",branch].join("::");
      const group=routeGroups.get(key)||[];
      group.push(operation);
      routeGroups.set(key,group);
    });
    const rankedRoutes=[...routeGroups.values()].map(group=>{
      const operations=group.slice().sort((a,b)=>a.sequence-b.sequence);
      const firstNode=graphNodesById.get("operation:"+operations[0]?.id);
      return {operations,left:firstNode?.position.x??Number.POSITIVE_INFINITY,firstSequence:operations[0]?.sequence||0};
    }).sort((a,b)=>a.left-b.left||b.operations.length-a.operations.length||a.firstSequence-b.firstSequence);
    const readableRoutes=rankedRoutes.filter(route=>route.operations.length>=3);
    const connectedRoutes=rankedRoutes.filter(route=>route.operations.length>=2);
    const primaryRoute=(readableRoutes.length?readableRoutes:connectedRoutes.length?connectedRoutes:rankedRoutes)[0]?.operations||[];
    if(!primaryRoute.length){
      const fallback=graphOperations.slice().sort((a,b)=>{
        const leftA=graphNodesById.get("operation:"+a.id)?.position.x??Number.POSITIVE_INFINITY;
        const leftB=graphNodesById.get("operation:"+b.id)?.position.x??Number.POSITIVE_INFINITY;
        return leftA-leftB||a.sequence-b.sequence;
      }).slice(0,3);
      return fallback.map(operation=>"operation:"+operation.id);
    }
    const firstOperations=primaryRoute.slice(0,2);
    const firstOperationIds=new Set(firstOperations.map(operation=>"operation:"+operation.id));
    const focusedTransportNodeIds=processMapGraph.nodes
      .filter(node=>node.id.startsWith("transport:")&&String(node.data?.kind||"").includes("TRANSPORT"))
      .flatMap(node=>{
        const incoming=processMapGraph.edges.find(edge=>edge.target===node.id&&firstOperationIds.has(edge.source));
        const outgoing=processMapGraph.edges.find(edge=>edge.source===node.id&&firstOperationIds.has(edge.target));
        return incoming&&outgoing?[{node,sourceId:incoming.source,targetId:outgoing.target}]:[];
      })
      .sort((a,b)=>a.node.position.x-b.node.position.x||a.node.position.y-b.node.position.y);
    const firstConnectedTransport=focusedTransportNodeIds[0];
    if(firstConnectedTransport){
      return [firstConnectedTransport.sourceId,firstConnectedTransport.node.id,firstConnectedTransport.targetId];
    }
    return primaryRoute.slice(0,3).map(operation=>"operation:"+operation.id);
  },[compactViewport,processMapGraph,graphOperations,selectedLine?.id,selectedPart?.id]);

  useEffect(()=>setShowAllMobileConnections(false),[selectedLine?.id,selectedPart?.id,graphPartFilterId]);
  const processMapFocusMode=compactViewport&&!showAllMobileConnections&&processMapPhoneFocusNodeIds.length>0;
  const processMapDisplayGraph=useMemo(()=>{
    const edges=processMapFocusMode
      ?filterManufacturingGraphEdgesToFocus(processMapGraph.edges,processMapPhoneFocusNodeIds)
      :processMapGraph.edges;
    const routed=assignManufacturingGraphPorts(edges);
    return {
      edges:routed.edges,
      nodes:processMapGraph.nodes.map(node=>({...node,data:{...node.data,ports:routed.portsByNode[node.id]||[]}}))
    };
  },[processMapFocusMode,processMapGraph.edges,processMapPhoneFocusNodeIds,processMapGraph.nodes]);
  const processMapDisplayedEdges=processMapDisplayGraph.edges;
  const processMapDisplayedNodes=processMapDisplayGraph.nodes;

  const exportValue = (op:OperationRecord,key:ProcessExportField):string|number => {
    switch(key) {
      case "company": return selectedCompany?.name || "";
      case "po": return selectedPO?.number || "";
      case "component": return selectedComponent?.name || "";
      case "componentNumber": return selectedComponent?.partNumber || "";
      case "operation": return op.name;
      case "category": return op.category || "";
      case "subcategory": return op.subcategory || "";
      case "execution": return op.executionType || "Outsourced";
      case "machine": return op.machine || "";
      case "description": return op.notes || op.qualityNotes || "";
      case "vendor": return vendors.find(v=>v.id===op.vendorId)?.company || "";
      case "transportVendor": return vendors.find(v=>v.id===op.transportVendorId)?.company || "";
      case "transportRoute": return (op.transportFrom||"")+(op.transportTo?" → "+op.transportTo:"");
      case "vehicle": return op.transportVehicleType || "";
      case "quantity": return op.quantity;
      case "quantityUnit": return selectedComponent?.salePriceUnit === "set" ? "sets" : "pieces";
      case "completed": return op.completed;
      case "rejected": return op.rejected;
      case "status": return op.status;
      case "tolerance": return op.toleranceCategory || "Standard";
      case "inspection": return op.inspectionResult || op.qualityNotes || "";
      case "paymentStatus": return op.paymentStatus || "Unpaid";
      case "paidAmount": return paymentTotalFor(op);
      case "plannedStart": return op.plannedStart || "";
      case "plannedEnd": return op.plannedEnd || "";
      case "price": return op.actualRatePerPart || op.ratePerPart;
      case "transportCost": return op.transportCost;
      case "transportLegCost": return operationTransportAmount(op);
      case "amount": return op.quantity*(op.actualRatePerPart||op.ratePerPart);
      case "combinedAmount": return op.quantity*(op.actualRatePerPart||op.ratePerPart)+operationTransportAmount(op);
    }
  };
  const saveExportBlob = (filename:string,blob:Blob) => {
    const url=URL.createObjectURL(blob),anchor=document.createElement("a");
    anchor.href=url;anchor.download=filename;anchor.rel="noopener";document.body.appendChild(anchor);anchor.click();anchor.remove();
    window.setTimeout(()=>URL.revokeObjectURL(url),60000);
  };
  const exportFileBase = ["AXIMACH",selectedComponent?.partNumber || "Component",selectedPO?.number || "Process-Map"].join("-").replace(/[^a-z0-9_-]+/gi,"-");
  const exportCsv = () => {
    if(!exportOperations.length || !exportColumns.length){onNotice("Choose at least one field and ensure operations are visible.");return;}
    const cell=(value:unknown)=>'"'+String(value??"").replace(/"/g,'""')+'"';
    const rows=[exportColumns.map(field=>cell(field.label)).join(","),...exportOperations.map(op=>exportColumns.map(field=>cell(exportValue(op,field.key))).join(","))];
    saveExportBlob(exportFileBase+".csv",new Blob(["\uFEFF"+rows.join("\r\n")],{type:"text/csv;charset=utf-8"}));
    onNotice("CSV export prepared from "+exportOperations.length+" saved operation record(s).");
  };
  const exportExcel = async () => {
    if (!exportOperations.length || !exportColumns.length) { onNotice("Choose at least one field and ensure operations are visible."); return; }
    try {
      const ExcelJS = (await import("exceljs")).default;
      const workbook = new ExcelJS.Workbook();
      workbook.creator = "AXIMACH";
      workbook.subject = "Selected PO component process map";
      workbook.title = exportFileBase + " Process Map";
      const sheet = workbook.addWorksheet("Process Map");
      sheet.columns = exportColumns.map(field => ({ header: field.label, key: field.key, width: Math.min(34, Math.max(14, field.label.length + 5)) }));
      sheet.addRows(exportOperations.map(op => Object.fromEntries(exportColumns.map(field => [field.key, exportValue(op, field.key)]))));
      sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
      sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF17324D" } };
      sheet.views = [{ state: "frozen", ySplit: 1 }];
      if (exportColumns.length) sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: exportColumns.length } };
      const route = workbook.addWorksheet("Route Structure");
      route.columns = [
        { header: "Sequence", key: "sequence", width: 12 }, { header: "Branch", key: "branch", width: 24 },
        { header: "Relation", key: "relation", width: 15 }, { header: "Parent operation ID", key: "parentId", width: 38 },
        { header: "Parent process", key: "parentProcess", width: 28 }, { header: "Operation ID", key: "id", width: 38 },
        { header: "Process", key: "process", width: 28 }, { header: "Next process", key: "nextProcess", width: 28 },
        { header: "Next operation ID", key: "nextId", width: 38 }, { header: "Next arrow", key: "next", width: 30 }
      ];
      route.addRows(exportOperations.map(op => {
        const branch = op.branch || "Main route";
        const nextInSameRoute = exportOperations
          .filter(candidate => candidate.poLineId===op.poLineId && (candidate.branch || "Main route") === branch && candidate.sequence > op.sequence)
          .sort((a,b)=>a.sequence-b.sequence)[0];
        const parent = op.parentId ? routeOperations.find(candidate=>candidate.id===op.parentId) : undefined;
        return {
          sequence: op.sequence, branch, relation: op.relationType || "main",
          parentId: op.parentId || "", parentProcess: parent?.name || "",
          id: op.id, process: op.name,
          nextProcess: nextInSameRoute?.name || "", nextId: nextInSameRoute?.id || "",
          next: exportArrows && nextInSameRoute ? "→ " + nextInSameRoute.name : ""
        };
      }));
      route.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
      route.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF17324D" } };
      route.views = [{ state: "frozen", ySplit: 1 }];
      const bytes = await workbook.xlsx.writeBuffer();
      const blob = new Blob([new Uint8Array(bytes).buffer as ArrayBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      saveExportBlob(exportFileBase + "-Process-Map.xlsx", blob);
      onNotice("Excel workbook exported with selected fields, operation records and route structure.");
    } catch (error) { onNotice(error instanceof Error ? "Excel export failed: " + error.message : "Excel export failed."); }
  };
  const escapeSvg = (value:unknown)=>String(value??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
  const buildExportSvg = () => {
    const branches=exportBranches;
    const maxNodes=Math.max(1,...branches.map(branch=>exportOperations.filter(op=>(op.branch||"Main route")===branch).length));
    const detailsCount=Math.max(1,exportColumns.filter(field=>field.key!=="operation").length);
    const cardHeight=78+detailsCount*17;
    const laneHeight=cardHeight+58;
    const width=Math.max(900,90+maxNodes*270),height=Math.max(240,115+branches.length*laneHeight);
    const safeColor=(value:string)=>/^#[0-9a-f]{6}$/i.test(value)?value:"#6fa9e5";
    const processColorFor=(operation:OperationRecord)=>safeColor(processDefinitions.find(item=>item.id===operation.processDefinitionId)?.displayColor||operation.processColor||"#6fa9e5");
    const branchColorFor=(branch:string,root?:OperationRecord)=>root?.relationType==="rework"||/rework/i.test(branch)?"#e38b45":root||branch!=="Main route"?"#4b95eb":"#5a8fc4";
    const markerId=(color:string)=>"arrow-"+color.slice(1).toLowerCase();
    const arrowColors=new Set<string>(["#4b95eb","#e38b45"]);
    for(const operation of exportOperations) arrowColors.add(operation.relationType==="rework"?"#e38b45":operation.relationType==="alternate"?"#4b95eb":processColorFor(operation));
    const markerDefinitions=[...arrowColors].map(color=>"<marker id=\""+markerId(color)+"\" markerWidth=\"9\" markerHeight=\"9\" refX=\"7\" refY=\"4.5\" orient=\"auto\"><path d=\"M0 0L9 4.5L0 9Z\" fill=\""+color+"\"/></marker>").join("");
    const svgText=(x:number,y:number,value:unknown,size=12,color="#dceefa",weight=500)=>"<text x=\""+x+"\" y=\""+y+"\" fill=\""+color+"\" font-family=\"Arial\" font-size=\""+size+"\" font-weight=\""+weight+"\">"+escapeSvg(value)+"</text>";
    const content=branches.map((branch,lane)=>{
      const rows=exportOperations.filter(op=>(op.branch||"Main route")===branch).slice().sort((a,b)=>a.sequence-b.sequence),y=85+lane*laneHeight;
      const branchRoot=rows.find(operation=>operation.parentId&&(operation.relationType==="alternate"||operation.relationType==="rework")&&routeOperations.find(parent=>parent.id===operation.parentId)?.branch!==branch);
      const parent=branchRoot?routeOperations.find(operation=>operation.id===branchRoot.parentId):undefined;
      const branchColor=branchColorFor(branch,branchRoot);
      const header=svgText(42,y-20,branch+" · "+rows.length+" STAGE(S)",11,branchColor,700);
      const branchArrow=branchRoot&&parent
        ? svgText(50,y+2,"CONNECTED FROM OP-"+String(parent.sequence).padStart(3,"0")+" · "+parent.name,10,branchColor,600)
          +"<path d=\"M320 "+(y-2)+" h42 m-8 -7 l8 7 -8 7\" stroke=\""+branchColor+"\" stroke-width=\"2.6\" fill=\"none\"/>"
          +svgText(375,y+2,(branchRoot.relationType==="rework"?"REWORK":"ALTERNATE")+" ROUTE",9,branchColor,700)
        : "";
      const cards=rows.map((op,index)=>{
        const x=42+index*270,details=exportColumns.filter(field=>field.key!=="operation");
        const processColor=processColorFor(op);
        const arrowColor=op.relationType==="rework"?"#e38b45":op.relationType==="alternate"?"#4b95eb":processColor;
        const info=details.map((field,i)=>svgText(x+12,y+75+i*17,field.label+": "+exportValue(op,field.key),10,"#a9c5d7",400)).join("");
        const arrow=exportArrows&&index<rows.length-1?"<path d=\"M"+(x+222)+" "+(y+45)+"h28 m-8 -7 l8 7 -8 7\" stroke=\""+arrowColor+"\" stroke-width=\"2.8\" fill=\"none\"/>":"";
        return arrow+"<rect x=\""+x+"\" y=\""+y+"\" width=\"220\" height=\""+cardHeight+"\" rx=\"12\" fill=\"#102c43\" stroke=\""+processColor+"\" stroke-width=\"2\"/>"+svgText(x+12,y+22,"OP-"+String(op.sequence).padStart(3,"0")+" · "+op.status,9,processColor,700)+svgText(x+12,y+48,op.name,14,"#effaff",700)+info;
      }).join("");
      return header+branchArrow+cards;
    }).join("");
    return "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\""+width+"\" height=\""+height+"\" viewBox=\"0 0 "+width+" "+height+"\"><defs>"+markerDefinitions+"</defs><rect width=\"100%\" height=\"100%\" fill=\"#071a2b\"/>"+svgText(42,35,(selectedComponent?.partNumber||"AXIMACH")+" · "+(selectedPO?.number||"PROCESS MAP"),19,"#fff",700)+content+"</svg>";
  };
  const exportVisual = async (format:"svg"|"png") => {
    if(!exportOperations.length || !exportColumns.length){onNotice("Choose at least one field and ensure operations are visible.");return;}
    const blob=new Blob([buildExportSvg()],{type:"image/svg+xml;charset=utf-8"});
    if(format==="svg"){saveExportBlob(exportFileBase+".svg",blob);onNotice("SVG process map exported from saved records.");return;}
    const url=URL.createObjectURL(blob);
    try {
      const img=new Image();
      await new Promise<void>((resolve,reject)=>{img.onload=()=>resolve();img.onerror=()=>reject(new Error("Could not render process map PNG."));img.src=url;});
      const canvas=document.createElement("canvas");canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
      const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Canvas rendering is unavailable.");
      ctx.drawImage(img,0,0);
      const png=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(new Error("PNG export failed.")),"image/png"));
      saveExportBlob(exportFileBase+".png",png);onNotice("PNG process map exported from saved records.");
    } catch(error){onNotice(error instanceof Error?error.message:"Could not export PNG.");}
    finally{URL.revokeObjectURL(url);}
  };
  const exportPowerPoint = async () => {
    if(!exportOperations.length||!exportColumns.length){onNotice("Choose at least one field and ensure operations are visible.");return;}
    try {
       const PptxGenJS = (await import("pptxgenjs")).default;
       const deck = new PptxGenJS();
      deck.layout = "LAYOUT_WIDE";
      deck.author = "AXIMACH";
      deck.subject = "Selected AXIMACH Process Map";
      deck.title = exportFileBase+" Process Map";
      deck.company = "AXIMACH";
      const navy = "102A45";
      const cyan = "4DBBD5";
      const pale = "EAF2F8";
      const first = deck.addSlide();
      first.background = { color: navy };
      first.addText("AXIMACH · PROCESS MAP", {x:0.55,y:0.55,w:12.2,h:0.55,fontFace:"Aptos Display",fontSize:25,bold:true,color:"FFFFFF",margin:0});
      first.addText((selectedComponent?.partNumber||"Component")+" · "+(selectedComponent?.name||"") , {x:0.58,y:1.35,w:8.6,h:0.35,fontSize:16,bold:true,color:"A9DDEA",margin:0});
      first.addText("Company: "+(selectedCompany?.name||"—")+"    PO: "+(selectedPO?.number||"—")+"    Operations: "+exportOperations.length, {x:0.58,y:1.92,w:11.8,h:0.35,fontSize:11,color:"DFEAF3",margin:0});
      first.addShape(deck.ShapeType.line,{x:0.58,y:2.48,w:11.9,h:0,line:{color:cyan,width:2}});
      first.addText("Export scope: "+exportScopeLabel,{x:0.58,y:2.78,w:11.6,h:0.35,fontSize:12,color:"FFFFFF",margin:0});
      first.addText("Fields selected: "+exportColumns.map(field=>field.label).join(" · "),{x:0.58,y:3.35,w:11.6,h:1.35,fontSize:11,color:"DFEAF3",breakLine:false,fit:"shrink",margin:0.04,valign:"top"});
      first.addText("Generated from saved AXIMACH operation records.",{x:0.58,y:6.85,w:11.5,h:0.25,fontSize:9,color:"A9C3D7",margin:0});
      const mapSlide = deck.addSlide();
      mapSlide.background = { color: "071A2B" };
      mapSlide.addText("SELECTED ROUTE DIAGRAM", {x:0.45,y:0.25,w:12.2,h:0.35,fontFace:"Aptos Display",fontSize:17,bold:true,color:"FFFFFF",margin:0});
      const svgBase64 = btoa(unescape(encodeURIComponent(buildExportSvg())));
      mapSlide.addImage({data:"data:image/svg+xml;base64,"+svgBase64,x:0.35,y:0.72,w:12.6,h:6.5});
      const headers=exportColumns.map(field=>field.label);
      const rowsPerSlide=9;
      for(let offset=0;offset<exportOperations.length;offset+=rowsPerSlide){
        const page=deck.addSlide();
        page.background={color:"F5F8FC"};
        page.addText("PROCESS MAP · "+(selectedPO?.number||"PO")+" · "+(selectedComponent?.partNumber||"Component"),{x:0.45,y:0.28,w:12.3,h:0.34,fontFace:"Aptos Display",fontSize:16,bold:true,color:navy,margin:0});
        const chunk=exportOperations.slice(offset,offset+rowsPerSlide);
        const tableRows=[headers,...chunk.map(op=>exportColumns.map(field=>String(exportValue(op,field.key)??"")))].map(row=>row.map(text=>({text})));
        const widths=exportColumns.map(()=>12.1/Math.max(1,exportColumns.length));
        page.addTable(tableRows,{x:0.45,y:0.9,w:12.1,h:5.85,border:{type:"solid",color:"D4DEE8",pt:0.6},fontFace:"Aptos",fontSize:Math.max(7,Math.min(10,12-exportColumns.length/2)),color:"1A2B40",rowH:0.48,colW:widths,margin:0.05,breakLine:false,fill:{color:"FFFFFF"},bold:false,paraSpaceAfterPt:0,header:{bold:true,color:"FFFFFF",fill:navy,fontSize:9}} as any);
        page.addText("Operations "+(offset+1)+"–"+(offset+chunk.length)+" of "+exportOperations.length,{x:0.48,y:7.05,w:12,h:0.18,fontSize:8,color:"66788C",margin:0});
      }
      await deck.writeFile({fileName:exportFileBase+"-Process-Map.pptx"});
      onNotice("PowerPoint exported with "+exportOperations.length+" operation(s) and "+exportColumns.length+" selected field(s).");
    } catch(error) {
      onNotice(error instanceof Error?"PowerPoint export failed: "+error.message:"PowerPoint export failed.");
    }
  };
  const printExport = () => {
    if (!exportOperations.length || !exportColumns.length) { onNotice("Choose at least one field and ensure operations are visible."); return; }
    const win = window.open("", "_blank");
    if (!win) { onNotice("Allow pop-ups to print / save the selected process map as PDF."); return; }
    const esc = (value:unknown) => String(value ?? "").replace(/[&<>"]/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", "\"":"&quot;" }[ch] || ch));
    const svgUri = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(buildExportSvg());
    const header = exportColumns.map(field => "<th>" + esc(field.label) + "</th>").join("");
    const rows = exportOperations.map(op => "<tr>" + exportColumns.map(field => "<td>" + esc(exportValue(op, field.key)) + "</td>").join("") + "</tr>").join("");
    win.document.open();
    win.document.write("<!doctype html><html><head><title>AXIMACH Process Map</title><style>@page{size:landscape;margin:12mm}body{font:10px Arial;color:#17283b;margin:0}h1{font-size:20px;margin:0 0 6px}.meta{margin:0 0 14px;color:#52657a}.diagram{border:1px solid #ccd7e2;padding:8px;margin:0 0 14px;page-break-inside:avoid}.diagram img{display:block;width:100%;height:auto;max-height:65vh;object-fit:contain}table{border-collapse:collapse;width:100%;font-size:9px;page-break-inside:auto}thead{display:table-header-group}tr{page-break-inside:avoid}th,td{border:1px solid #c8d2de;padding:5px;text-align:left;vertical-align:top}th{background:#17324d;color:#fff}small{color:#586b7c}</style></head><body><h1>AXIMACH · PROCESS MAP</h1><p class=\"meta\">" + esc(selectedCompany?.name || "") + " · " + esc(selectedPO?.number || "") + " · " + esc(selectedComponent?.partNumber || "") + " · " + exportOperations.length + " operations · " + exportColumns.length + " selected fields</p><div class=\"diagram\"><img src=\"" + svgUri + "\" alt=\"Selected process route diagram\"/></div><table><thead><tr>" + header + "</tr></thead><tbody>" + rows + "</tbody></table><p><small>Generated from saved AXIMACH operation records. Selected scope, fields and arrow setting applied.</small></p><script>window.onload=function(){setTimeout(function(){window.print()},500)};<\/script></body></html>");
    win.document.close();
    win.focus();
  };


  // Restore the first valid saved route automatically. A blank selector must
  // never hide a real PO-line job, route graph, or job-finished control.
  useEffect(() => {
    // Keep an explicitly linked PO, component, operation or vendor selection
    // authoritative. The generic restore must not replace it with the first PO.
    if (initialContext?.poId || initialContext?.poLineId || initialContext?.componentId || initialContext?.operationId || initialContext?.vendorId) return;
    if (!companies.length) {
      if (companyId) { setCompanyId(""); setPoId(""); setPoLineId(""); }
      return;
    }
    const company = companies.find(item => item.id === companyId) || companies[0];
    if (company.id !== companyId) { setCompanyId(company.id); setPoId(""); setPoLineId(""); return; }

    const validOrders = purchaseOrders.filter(item => item.companyId === company.id);
    const order = validOrders.find(item => item.id === poId) || validOrders[0];
    const nextPoId = order?.id || "";
    if (nextPoId !== poId) { setPoId(nextPoId); setPoLineId(""); return; }

    const validLines = (order?.lines || []).filter(line => !("deletedAt" in line && (line as PurchaseOrderLine & {deletedAt?: string}).deletedAt));
    const line = validLines.find(item => item.id === poLineId) || validLines[0];
    const nextLineId = line?.id || "";
    if (nextLineId !== poLineId) setPoLineId(nextLineId);
  }, [companies, purchaseOrders, companyId, poId, poLineId, initialContext?.poId, initialContext?.poLineId, initialContext?.componentId, initialContext?.operationId, initialContext?.vendorId]);

  useEffect(() => {
    const current = routeOperations.find(operation => operation.id === selectedOperationId);
    const next = current || routeOperations[0];
    if ((next?.id || "") !== selectedOperationId) setSelectedOperationId(next?.id || "");
  }, [routeOperations, selectedOperationId]);

  useEffect(() => {
    if (!simulationActive) return;
    if (!simulationOperations.length || simulationIndex >= simulationOperations.length - 1) {
      setSimulationActive(false);
      return;
    }
    const timer = window.setTimeout(() => setSimulationIndex(index => index + 1), 950);
    return () => window.clearTimeout(timer);
  }, [simulationActive, simulationIndex, simulationOperations.length]);

  useEffect(() => {
    if (!simulationActive || simulationIndex < 0) return;
    const stepOperation = simulationOperations[simulationIndex];
    if (stepOperation) setSelectedOperationId(stepOperation.id);
  }, [simulationActive, simulationIndex, simulationOperations]);

  const startRouteSimulation = () => {
    if (!simulationOperations.length) { onNotice("No saved operations in this route scope. Add a real operation from Process Directory before simulating."); return; }
    setVisualStyle("sphere");
    setRouteView("3d");
    setSimulationIndex(0);
    setSimulationActive(true);
  };

  const changeSelection = (nextCompanyId: string) => {
    setCompanyId(nextCompanyId);
    const nextPO = purchaseOrders.find(p => p.companyId === nextCompanyId);
    setPoId(nextPO?.id || "");
    const firstLine = nextPO?.lines.find(line => !("deletedAt" in line && (line as PurchaseOrderLine & {deletedAt?: string}).deletedAt));
    setPoLineId(firstLine?.id || "");
    setSelectedOperationId("");
  };
  const changePO = (nextPoId: string) => {
    const next = purchaseOrders.find(p => p.id === nextPoId);
    setPoId(nextPoId);
    setCompanyId(next?.companyId || companyId);
    const firstLine = next?.lines.find(line => !("deletedAt" in line && (line as PurchaseOrderLine & {deletedAt?: string}).deletedAt));
    setPoLineId(firstLine?.id || "");
    setSelectedOperationId("");
  };
  const changeLine = (nextLineId: string) => { setPoLineId(nextLineId); setSelectedOperationId(""); setSearch(""); setShowEditor(false); };

  const startAddSubprocess = (parentId: string) => {
    setShowAddMenu(false);
    const parent = routeOperations.find(operation => operation.id === parentId);
    if (!parent) return;
    const base = blankOperation(selectedLine);
    base.costIncluded = inheritsRouteInclusion(parent, routeOperations);
    base.processDefinitionId = parent.processDefinitionId || processDefinitions.find(item => item.processType === parent.name && item.category === parent.category)?.id || "";
    base.name = parent.name;
    base.category = parent.category;
    base.processColor = parent.processColor || processDefinitions.find(item => item.id === base.processDefinitionId)?.displayColor || DEFAULT_PROCESS_COLOR;
    base.subcategory = "";
    base.processSubcategoryId = "";
    base.vendorId = parent.vendorId;
    base.executionType = parent.executionType || "Outsourced";
    base.branch = parent.branch || "Main route";
    setDraft({ ...base, parentId, relationType:"subprocess" });
    setSelectedOperationId(parentId);
    setEditingId("");
    setShowEditor(true);
    onNotice("Add a sub-process under " + parent.name + ". The parent vendor is preselected; you can keep or change it.");
  };

  const startAddDefinition = (definitionId: string) => {
    const definition = processDefinitions.find(item => item.id === definitionId);
    if (!definition || !selectedPO || !selectedLine || !selectedComponent) {
      onNotice("Select a saved PO component line before adding a Process Directory stage.");
      return;
    }
    const base = blankOperation(selectedLine);
    // New route steps inherit the selected upstream step's working quantity,
    // rather than silently resetting to the original PO-line quantity.
    base.quantity = activeOperation?.quantity || selectedLine.quantity;
    base.processCostTotal = base.quantity * base.ratePerPart;
    base.completed = 0;
    base.accepted = 0;
    base.rejected = 0;
    base.processDefinitionId = definition.id;
    base.name = definition.processType;
    base.category = definition.category;
    base.vendorId = definition.vendorIds?.[0] || "";
    base.subcategory = "";
    base.processColor = definition.displayColor || DEFAULT_PROCESS_COLOR;
    setShowAddMenu(false);
    setDraft(base);
    setEditingId("");
    setSearch("");
    setSimulationActive(false);
    setSimulationIndex(0);
    setShowEditor(true);
    onNotice(definition.processType + " is selected from Process Directory. Save it to create the real operation for this PO component line.");
  };

  const startAdd = (branch = false, transport = false) => {
    setShowAddMenu(false);
    if (!selectedPO || !selectedLine || !selectedComponent) {
      onNotice("Select a saved company, purchase order and PO component line first. AXIMACH will then link every operation to that line.");
      return;
    }
    const base = blankOperation(selectedLine);
    if (transport) { base.name = "Transport / handover"; base.category = "Logistics"; base.branch = "Main route"; }
    if (branch && activeOperation) { base.branch = "Rework · OP-" + String(activeOperation.sequence).padStart(3,"0"); base.name = "Rework operation"; base.parentId = activeOperation.id; base.relationType = "rework"; base.costIncluded = false; }
    setDraft(base);
    setEditingId("");
    setSearch("");
    setSimulationActive(false);
    setSimulationIndex(0);
    setShowEditor(true);
  };
  const startAddBranch = (kind: "alternate" | "rework", anchorId?: string) => {
    setShowAddMenu(false);
    const anchor = routeOperations.find(operation => operation.id === (anchorId || activeOperation?.id));
    if (!selectedPO || !selectedLine || !selectedComponent || !anchor) { onNotice("Select the exact process node where the alternate or rework branch must connect."); return; }
    const base = blankOperation(selectedLine);
    base.processDefinitionId = anchor.processDefinitionId || "";
    base.processColor = processDefinitions.find(definition=>definition.id===anchor.processDefinitionId)?.displayColor || anchor.processColor || DEFAULT_PROCESS_COLOR;
    base.branch = (kind === "alternate" ? "Alternate route" : "Rework") + " · OP-" + String(anchor.sequence).padStart(3, "0") + " · " + anchor.name;
    base.name = anchor.name;
    base.category = anchor.category;
    base.vendorId = anchor.vendorId;
    base.executionType = anchor.executionType || "Outsourced";
    base.parentId = anchor.id;
    base.relationType = kind;
    base.subcategory = "";
    base.processSubcategoryId = "";
    base.costIncluded = false;
    setDraft(base);
    setSelectedOperationId(anchor.id);
    setEditingId("");
    setShowEditor(true);
    onNotice((kind === "alternate" ? "Alternate route" : "Rework branch") + " will connect from " + anchor.name + ". It is excluded from Process Cost until you include it in costing.");
  };

  const startAddBranchStep = () => {
    setShowAddMenu(false);
    const anchor = activeOperation;
    if (!anchor || !anchor.parentId || (anchor.relationType !== "alternate" && anchor.relationType !== "rework")) {
      onNotice("Select an operation already inside an alternate or rework branch first."); return;
    }
    const base = blankOperation(selectedLine);
    base.processDefinitionId = anchor.processDefinitionId || processDefinitions.find(item => item.processType === anchor.name && item.category === anchor.category)?.id || "";
    base.name = anchor.name;
    base.processColor = anchor.processColor || processDefinitions.find(item => item.id === base.processDefinitionId)?.displayColor || DEFAULT_PROCESS_COLOR;
    base.branch = anchor.branch;
    base.category = anchor.category;
    base.subcategory = "";
    base.processSubcategoryId = "";
    base.vendorId = anchor.vendorId;
    base.executionType = anchor.executionType || "Outsourced";
    // Keep each added branch step linked to the immediately preceding step,
    // while retaining the same branch label and relation type for lane grouping.
    base.parentId = anchor.id;
    base.relationType = anchor.relationType;
    base.costIncluded = inheritsRouteInclusion(anchor, routeOperations);
    setDraft(base);
    setSelectedOperationId(anchor.id);
    setEditingId("");
    setShowEditor(true);
    onNotice("New step will be added to the same branch connected to its original process node.");
  };

  const editActive = (operationId?: string) => {
    const targetOperation = operationId
      ? routeOperations.find(op => op.id === operationId) || operations.find(op => op.id === operationId)
      : activeOperation;
    if (!targetOperation) {
      onNotice("The selected operation is no longer available in the current records. Refresh the PO line and try again.");
      return;
    }
    setSelectedOperationId(targetOperation.id);
    const targetLegacyRoute=transportRouteOptions.find(route=>route.id===targetOperation.transportRouteId||(route.legacy&&route.sourceRouteId===targetOperation.transportRouteId));
    setDraft({
      name: targetOperation.name, category: targetOperation.category, processDefinitionId: targetOperation.processDefinitionId || processDefinitions.find(item=>item.processType===targetOperation.name&&item.category===targetOperation.category)?.id || "", machine: targetOperation.machine, machineId: targetOperation.machineId || "", toolingAssetIds:[...(targetOperation.toolingAssetIds||[])], fixtureAssetIds:[...(targetOperation.fixtureAssetIds||[])], vendorId: targetOperation.vendorId, executionType:targetOperation.executionType||"Outsourced", toleranceCategory:targetOperation.toleranceCategory||"Standard", inspectionRequired:Boolean(targetOperation.inspectionRequired),
      status: targetOperation.status, plannedStart: targetOperation.plannedStart, plannedEnd: targetOperation.plannedEnd, actualStart: targetOperation.actualStart || "", actualEnd: targetOperation.actualEnd || "",
      quantity: targetOperation.quantity, completed: targetOperation.completed, accepted: targetOperation.accepted, rejected: targetOperation.rejected,
      ratePerPart: targetOperation.ratePerPart, processCostTotal: targetOperation.quantity * targetOperation.ratePerPart, actualRatePerPart: targetOperation.actualRatePerPart || 0, transportVendorId: targetOperation.transportVendorId || "", transportFrom:targetOperation.transportFrom||"",transportTo:targetOperation.transportTo||"",transportVehicleType:targetOperation.transportVehicleType||"",transportRouteId:targetOperation.transportRouteId||"",transportTripDirection:targetOperation.transportTripDirection||targetLegacyRoute?.tripDirection||"One-way", transportCost: targetOperation.transportCost, transportPickup: targetOperation.transportPickup,
      transportDelivery: targetOperation.transportDelivery, qualityNotes: targetOperation.qualityNotes, inspectionResult: targetOperation.inspectionResult || "", notes: targetOperation.notes, branch: targetOperation.branch, parentId:targetOperation.parentId||"", relationType:targetOperation.relationType, costIncluded:targetOperation.costIncluded ?? (targetOperation.relationType !== "alternate" && targetOperation.relationType !== "rework"), paymentStatus:targetOperation.paymentStatus||"Unpaid", paidAmount:paymentTotalFor(targetOperation), paymentReference:targetOperation.paymentReference||"", subcategory:targetOperation.subcategory||"", processSubcategoryId:targetOperation.processSubcategoryId || processSubcategoryIdFor(processDefinitions.find(item=>item.id===targetOperation.processDefinitionId) || processDefinitions.find(item=>item.processType===targetOperation.name&&item.category===targetOperation.category),targetOperation.subcategory||""), processColor:targetOperation.processColor || processDefinitions.find(item=>item.id===targetOperation.processDefinitionId)?.displayColor || DEFAULT_PROCESS_COLOR
    });
    setEditingId(targetOperation.id); setShowEditor(true);
  };
  const saveOperation = () => {
    if (!selectedPO || !selectedLine || !selectedComponent) { onNotice("Select a PO component line first."); return; }
    if(!editingId&&!hasSelectedLineMaterial){onNotice("Material procurement is mandatory before adding the first manufacturing process. Add a material / grade allocation for this PO line in the Material Procurement panel above. You may add one or multiple materials and their inbound transport legs.");return;}
    if (!draft.category.trim()) { onNotice("Select or enter a process category."); return; }
    if (!draft.name.trim()) { onNotice("Select or enter a process type."); return; }
    if (draft.vendorId && !vendors.some(vendor => vendor.id === draft.vendorId)) { onNotice("The selected vendor is missing or archived. Choose an active Vendor Directory record."); return; }
    if(draft.machineId){
      const assignedMachine=machines.find(machine=>machine.id===draft.machineId);
      const assignment=validateMachineAssignment(assignedMachine,{machineId:draft.machineId,existingMachineId:operations.find(operation=>operation.id===editingId)?.machineId,companyId:selectedPO.companyId,factoryId:selectedPO.factoryId,processDefinitionId:selectedProcessDefinition?.id||draft.processDefinitionId,executionType:draft.executionType});
      if(!assignment.ok){onNotice("Registered machine assignment is invalid ("+assignment.reason+"). Choose an available machine in this PO factory with the selected process capability.");return;}
    }
    const hasReservedResources=(draft.toolingAssetIds||[]).length>0||(draft.fixtureAssetIds||[]).length>0;
    if(hasReservedResources){
      const start=Date.parse(draft.plannedStart||""),end=Date.parse(draft.plannedEnd||"");
      if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start){
        onNotice("Enter a valid planned start and end time before reserving a physical tool or fixture. Resource reservations require a conflict-checkable time window.");
        return;
      }
    }
    const resourceValidation=validateOperationResourceAssignments({
      toolingIds:draft.toolingAssetIds||[],fixtureIds:draft.fixtureAssetIds||[],toolingAssets,fixtureAssets,
      scope:{companyId:selectedPO.companyId,factoryId:selectedPO.factoryId,machineId:draft.machineId||undefined,machineType:selectedMachine?.machineType,
        processDefinitionId:selectedProcessDefinition?.id||draft.processDefinitionId,material:selectedComponent.material,componentId:selectedComponent.id,
        selectedIds:[...(draft.toolingAssetIds||[]),...(draft.fixtureAssetIds||[])],
        existingToolingIds:operations.find(operation=>operation.id===editingId)?.toolingAssetIds||[],
        existingFixtureIds:operations.find(operation=>operation.id===editingId)?.fixtureAssetIds||[]}
    });
    if((draft.executionType==="Outsourced"&&((draft.toolingAssetIds||[]).length||(draft.fixtureAssetIds||[]).length))||!resourceValidation.ok){
      onNotice(draft.executionType==="Outsourced"?"Outsourced operations cannot reserve company-owned tooling or fixtures.":"Tooling / fixture assignment is unavailable, overdue, out of life, incompatible or already reserved during an overlapping operation.");
      return;
    }
    if(draft.machineId){
      const schedule=validateMachineSchedule({...draft,id:editingId||"__new-operation__"},operations,editingId,maintenanceWorkOrders,machineDowntime);
      if(!schedule.ok){
        const conflict=operations.find(operation=>operation.id===schedule.conflictingOperationId);
        onNotice(schedule.reason==="machine-time-conflict"
          ?"Machine "+(selectedMachine?.assetCode||selectedMachine?.name||"asset")+" is already reserved by "+(conflict?.name||"another operation")+" ("+dateTimeInput(conflict?.plannedStart)+" → "+dateTimeInput(conflict?.plannedEnd)+"). Choose a non-overlapping time or another machine."
          :schedule.reason==="machine-maintenance-conflict"?"This machine is reserved for maintenance during the selected production interval. Choose another time or machine.":schedule.reason==="machine-downtime-conflict"?"This machine has recorded downtime during the selected production interval. Close or resolve the downtime event, or choose another machine.":"Enter a valid machine reservation end time after its start time.");
        return;
      }
    }
    if (draft.executionType === "Outsourced" && selectedProcessDefinition?.vendorIds?.length && draft.vendorId && !selectedProcessDefinition.vendorIds.includes(draft.vendorId)) { onNotice("The selected vendor is not assigned to this Process Directory definition. Choose an assigned vendor or update the Process Directory vendor links."); return; }
    if (draft.plannedStart && draft.plannedEnd && draft.plannedEnd < draft.plannedStart) { onNotice("Target/end date cannot be before planned start date."); return; }
    if (draft.actualStart && draft.actualEnd && draft.actualEnd < draft.actualStart) { onNotice("Actual end date cannot be before actual start date."); return; }
    const operationQuantities=[draft.quantity,draft.completed,draft.accepted,draft.rejected];
    if(operationQuantities.some(value=>!Number.isSafeInteger(Number(value))||Number(value)<0)||draft.quantity<1){onNotice("Operation, completed, accepted and rejected quantities must be whole numbers; operation quantity must be at least 1.");return;}
    if(draft.completed>draft.quantity){onNotice("Completed quantity cannot exceed the operation quantity.");return;}
    if (draft.status === "Complete" && draft.completed !== draft.quantity) { onNotice("A process cannot be marked Complete until its completed quantity equals the operation quantity. Record the completed quantity first."); return; }
    if (draft.accepted + draft.rejected > draft.completed) { onNotice("Accepted plus rejected quantity cannot exceed completed quantity."); return; }
    if (draft.paymentStatus === "Paid" && !(Number(draft.paidAmount) > 0)) { onNotice("Enter the actual amount paid before marking this operation Paid."); return; }
    const previousOperation = operations.find(op=>op.id===editingId);
    const previousPaidTotal = previousOperation ? paymentTotalFor(previousOperation) : 0;
    const nextPaidTotal = Math.max(0,Number(draft.paidAmount)||0);
    if (nextPaidTotal + 0.000001 < previousPaidTotal) { onNotice("Recorded payment totals cannot be reduced. Keep the previous total and add a separate correction record through the finance ledger."); return; }
    const stamp = nowIso();
    const operationId = editingId || makeId("operation");
    const proposedProcessDefinitionId = makeId("process-definition");
    update(current => {
      const old = current.operations.find(op => op.id === operationId);
      const parentOperation = draft.parentId ? current.operations.find(op=>op.id===draft.parentId && !op.deletedAt) : undefined;
      const effectivePoId = old?.poId || parentOperation?.poId || selectedPO.id;
      const effectivePoLineId = old?.poLineId || parentOperation?.poLineId || selectedLine.id;
      const effectiveComponentId = old?.componentId || parentOperation?.componentId || selectedComponent.id;
      const currentRoute = current.operations.filter(op => op.poLineId === effectivePoLineId && op.poId === effectivePoId && op.componentId === effectiveComponentId && (op.branch||"Main route")===(draft.branch||"Main route") && !op.deletedAt);
      const currentDefinitions = activeRows(current.processDefinitions);
      const resolvedDefinition = selectedProcessDefinition || resolveProcessDefinition(currentDefinitions, draft.processDefinitionId, draft.name.trim(), draft.category.trim());
      const processDefinition: ProcessDefinitionRecord | undefined = resolvedDefinition || (draft.name.trim() && draft.category.trim() ? {
        id: proposedProcessDefinitionId, processType: draft.name.trim(), category: draft.category.trim(),
        subcategories: [], subcategoryIds: [], vendorIds: [], displayColor: draft.processColor || DEFAULT_PROCESS_COLOR,
        notes: "Created from Process Map operation editor.", createdAt: stamp, updatedAt: stamp
      } : undefined);
      const nextProcessDefinitions = processDefinition
        ? resolvedDefinition
          ? current.processDefinitions.map(definition => definition.id === processDefinition.id
              ? { ...definition, displayColor: draft.processColor || definition.displayColor || DEFAULT_PROCESS_COLOR, updatedAt: stamp }
              : definition)
          : [...current.processDefinitions, processDefinition]
        : current.processDefinitions;
      const next: OperationRecord = {
        id: operationId, poId: effectivePoId, poLineId: effectivePoLineId, componentId: effectiveComponentId,
        sequence: old?.sequence ?? (Math.max(0, ...currentRoute.map(op => op.sequence)) + 10),
        ...draft, processDefinitionId: processDefinition?.id || undefined,
        processSubcategoryId: draft.processSubcategoryId || processSubcategoryIdFor(processDefinition, draft.subcategory) || undefined,
        actualEnd: draft.status === "Complete" ? (draft.actualEnd || stamp.slice(0,10)) : draft.actualEnd, paidAmount: nextPaidTotal, vendorId: draft.vendorId || "", actualRatePerPart: draft.actualRatePerPart || 0, transportVendorId: draft.transportVendorId || "",
        createdAt: old?.createdAt || stamp, updatedAt: stamp, deletedAt: undefined,
        parentId: draft.parentId || old?.parentId || (draft.branch !== "Main route" ? activeOperation?.id || "" : ""), relationType: draft.relationType || old?.relationType
      };
      const existingPayments = current.paymentTransactions.filter(payment=>payment.operationId===operationId&&!payment.deletedAt);
      const ledgerTotal = existingPayments.reduce((sum,payment)=>sum+Math.max(0,Number(payment.amount)||0),0);
      const legacyTotal = existingPayments.length?0:Math.max(0,Number(old?.paidAmount)||0);
      const paymentRecords = [...current.paymentTransactions];
      if (!existingPayments.length && legacyTotal>0) {
        paymentRecords.push({id:makeId("payment"),operationId,poId:effectivePoId,poLineId:effectivePoLineId,componentId:effectiveComponentId,vendorId:old?.vendorId||draft.vendorId||"",amount:legacyTotal,paidAt:old?.updatedAt||stamp,reference:old?.paymentReference||"",notes:"Opening balance carried forward from the earlier operation payment total.",createdAt:stamp,updatedAt:stamp});
      }
      const recordedTotal=ledgerTotal+legacyTotal;
      const paymentDelta=Math.max(0,nextPaidTotal-recordedTotal);
      if(paymentDelta>0) paymentRecords.push({id:makeId("payment"),operationId,poId:effectivePoId,poLineId:effectivePoLineId,componentId:effectiveComponentId,vendorId:draft.vendorId||old?.vendorId||"",amount:paymentDelta,paidAt:stamp,reference:draft.paymentReference.trim(),notes:"Additional payment recorded from Process Plan.",createdAt:stamp,updatedAt:stamp});
      return { ...current, operations: [...current.operations.filter(op => op.id !== next.id), next], processDefinitions: nextProcessDefinitions, paymentTransactions: paymentRecords };
    });
    setSelectedOperationId(operationId);
    setShowEditor(false); setEditingId("");
    onNotice(editingId ? "Operation updated and linked to its PO line/component ID." : "Operation saved against the selected PO line. Cost and dates remain separate for this component.");
  };
  const deleteOperation = (target: OperationRecord) => {
    const descendants = new Set<string>();
    let frontier = [target.id];
    while (frontier.length) {
      const nextFrontier: string[] = [];
      for (const parentId of frontier) {
        for (const child of routeOperations) {
          if (child.parentId === parentId && !descendants.has(child.id)) {
            descendants.add(child.id);
            nextFrontier.push(child.id);
          }
        }
      }
      frontier = nextFrontier;
    }
    const ids = new Set([target.id, ...descendants]);
    const count = ids.size;
    if (!window.confirm("Delete process " + target.name + "? This will archive " + count + " process record(s), including linked sub-process / branch descendants. Quotations are archived; payment, inspection and production history are retained for audit.")) return;
    const stamp = nowIso();
    update(current => ({
      ...current,
      operations: current.operations.map(item => ids.has(item.id) ? { ...item, deletedAt: stamp, updatedAt: stamp } : item),
      quotations: current.quotations.map(quote => ids.has(quote.operationId) && !quote.deletedAt ? { ...quote, deletedAt: stamp, updatedAt: stamp } : quote)
    }));
    setSelectedOperationId("");
    setSelectedOperationIds(current => current.filter(id => !ids.has(id)));
    setShowEditor(false);
    setEditingId("");
    onNotice("Deleted " + count + " process record(s). Related quotation history was archived; payment and inspection history was retained.");
  };

  const finishSelectedOperations = () => {
    const ids = new Set(selectedVisibleOperations.map(op => op.id));
    if (!ids.size) { onNotice("Select one or more visible operations to finish."); return; }
    const quantityMismatch = selectedVisibleOperations.find(op => !Number.isSafeInteger(Number(op.completed)) || Number(op.completed) !== Number(op.quantity));
    if (quantityMismatch) {
      onNotice("Cannot complete " + quantityMismatch.name + ": recorded completed quantity must equal its required operation quantity. Record actual production quantities first. No records were changed.");
      return;
    }
    const stamp = nowIso();
    update(current => {
      const nextOperations = current.operations.map(op => ids.has(op.id) ? { ...op, status: "Complete" as LifecycleStatus, actualEnd: op.actualEnd || stamp, updatedAt: stamp } : op);
      const touchedLines = new Set(selectedVisibleOperations.map(op => op.poId + "::" + op.poLineId));
      const nextPurchaseOrders = current.purchaseOrders.map(order => ({
        ...order,
        lines: order.lines.map(line => {
          if (!touchedLines.has(order.id + "::" + line.id)) return line;
          const lineOperations = getRequiredRouteOperations(nextOperations.filter(op => op.poId === order.id && op.poLineId === line.id));
          if (!lineOperations.length || !lineOperations.every(op => op.status === "Complete")) return line;
          return { ...line, jobStatus: "Finished" as const, jobFinishedAt: stamp, updatedAt: stamp };
        })
      }));
      return { ...current, operations: nextOperations, purchaseOrders: nextPurchaseOrders };
    });
    setSelectedOperationIds([]);
    onNotice("Marked " + ids.size + " selected process operation(s) Complete. A PO component job becomes Finished only when every saved operation on that route is Complete; inspection acceptance remains separate.");
  };

  const updateOperation = (id: string, patch: Partial<OperationRecord>) => {
    const stamp = nowIso();
    update(current => ({ ...current, operations: current.operations.map(op => op.id === id ? { ...op, ...patch, updatedAt: stamp } : op) }));
  };
  const setBranchCostIncluded = (branch: string, include: boolean, poLineId?:string) => {
    const branchIds = new Set(routeOperations.filter(op => (op.branch || "Main route") === branch && (!poLineId || op.poLineId===poLineId)).map(op => op.id));
    if (!branchIds.size) return;
    const stamp = nowIso();
    update(current => ({ ...current, operations: current.operations.map(op => branchIds.has(op.id) ? { ...op, costIncluded: include, updatedAt: stamp } : op) }));
    onNotice(include
      ? branch + " activated: its process costs and transport legs anchored to its steps are now included in costing."
      : branch + " excluded: its process costs and anchored transport legs are removed from active costing.");
  };
  const openTransportEditor = (leg?: ComponentTransportLegRecord) => {
    setShowNewTransportRoute(false);
    setNewTransportVendorId(leg?.vendorId||"");
    setNewTransportFrom(leg?.fromLocation||"");
    setNewTransportTo(leg?.toLocation||"");
    setNewTransportVehicle(leg?.vehicleType||"4-wheeler / Car");
    setNewTransportDirection(leg?.tripDirection||"One-way");
    setNewTransportWaypointsText((leg?.waypoints||[]).join("\n"));
    setNewTransportAmount("");
    setNewTransportNotes("");
    setEditingTransportLegId(leg?.id || "");
    const legacyMatch=transportRouteOptions.find(route=>route.id===leg?.routeId||(route.legacy&&route.sourceRouteId===leg?.routeId));
    setTransportRouteId(legacyMatch?.id || transportRouteOptions.find(route=>route.active!==false)?.id || "");
    setTransportTripCount(String(leg?.tripCount || 1));
    const sourceIds=leg?.sourceOperationIds?.length?leg.sourceOperationIds:(leg?.anchorOperationId?[leg.anchorOperationId]:activeOperation?.id?[activeOperation.id]:[]);
    const targetIds=leg?.targetOperationIds?.length?leg.targetOperationIds:(leg?.targetOperationId?[leg.targetOperationId]:[]);
    const sourceMaterialIds=leg?.sourceMaterialEntryIds?.length?leg.sourceMaterialEntryIds:(leg?.materialEntryId?[leg.materialEntryId]:[]);
    setTransportSourceOperationIds(sourceIds);
    setTransportSourceMaterialEntryIds(sourceMaterialIds);
    setTransportTargetOperationIds(targetIds);
    setTransportWaypointsText((leg?.waypoints||[]).join("\n"));
    setTransportStopsText(serializeTransportStopManifest(leg?.stops));
    setTransportPlacement(leg?.placement || (activeOperation && (activeOperation.branch || "Main route") !== "Main route" ? "after" : leg?.anchorOperationId ? "after" : "start"));
    setTransportLegNotes(leg?.notes || "");
    setShowTransportEditor(true);
    setShowEditor(false);
  };
  const closeTransportEditor = () => { setShowTransportEditor(false); setEditingTransportLegId(""); setShowNewTransportRoute(false); setTransportStopsText(""); };
  const saveNewTransportDirectoryRoute = () => {
    if(!newTransportVendorId||!vendors.some(vendor=>vendor.id===newTransportVendorId)){onNotice("Select an active transport vendor from Vendor Directory.");return;}
    if(!newTransportFrom.trim()||!newTransportTo.trim()||!newTransportVehicle.trim()){onNotice("Enter both transport locations and a vehicle type.");return;}
    const newRouteWaypoints=[...new Map(newTransportWaypointsText.split(/\r?\n/).map(value=>value.trim()).filter(Boolean).map(value=>[value.toLocaleLowerCase(),value])).values()];
     if(newTransportDirection==="Multi-stop"&&!newRouteWaypoints.length){onNotice("Add at least one intermediate stop for this Multi-stop route.");return;}
     const amount=Number(newTransportAmount);
    if(!Number.isFinite(amount)||amount<0){onNotice("Enter a valid transport route amount in rupees.");return;}
    const stamp=nowIso();
    const route:TransportRouteRecord={id:makeId("transport-route"),vendorId:newTransportVendorId,fromLocation:newTransportFrom.trim(),toLocation:newTransportTo.trim(),tripDirection:newTransportDirection,vehicleType:newTransportVehicle.trim(),fixedAmount:amount,waypoints:newTransportDirection==="Multi-stop"?newRouteWaypoints:[],currency:"INR",active:true,notes:newTransportNotes.trim(),createdAt:stamp,updatedAt:stamp};
    update(current=>({...current,transportRoutes:[route,...(current.transportRoutes||[]).filter(item=>item.id!==route.id)]}));
    setTransportRouteId(route.id);
    setShowNewTransportRoute(false);
    onNotice("New transport route saved to Transport Directory. It is now selected for this route leg; save the transport leg to link it between route nodes.");
  };
  const saveTransportLeg = () => {
    if (!selectedPO || !selectedLine || !selectedComponent) { onNotice("Select a PO component line before adding transport."); return; }
    const selectedSourceIds=[...new Set(transportSourceOperationIds)].filter(id=>routeOperations.some(operation=>operation.id===id));
    const selectedTargetIds=[...new Set(transportTargetOperationIds)].filter(id=>routeOperations.some(operation=>operation.id===id));
    const selectedSourceMaterialIds=[...new Set(transportSourceMaterialEntryIds)].filter(id=>processMapMaterialEntries.some(entry=>entry.id===id));
    const effectivePlacement=selectedSourceIds.length?transportPlacement:"start";
    if (effectivePlacement !== "start" && !selectedSourceIds.length && !selectedSourceMaterialIds.length) { onNotice("Select one or more sending processes or material allocations, or change placement to route start."); return; }
    const activeIsBranch = Boolean(activeOperation && (activeOperation.branch || "Main route") !== "Main route");
    if (effectivePlacement === "start" && selectedSourceIds.length && activeIsBranch) { onNotice("Transport for an alternate or rework branch must be anchored to a process step in that branch. This keeps its cost excluded until the branch is used."); return; }
    if (!selectedTransportDirectoryRoute) { onNotice("Select a saved route from Transport Directory, or add one there first."); return; }
    if (!vendors.some(vendor=>vendor.id===selectedTransportDirectoryRoute.vendorId)) { onNotice("The selected route vendor is missing or archived. Repair the vendor link in Transport Directory."); return; }
    if (!Number.isFinite(Number(selectedTransportDirectoryRoute.fixedAmount)) || Number(selectedTransportDirectoryRoute.fixedAmount)<0) { onNotice("The selected Transport Directory route has an invalid fixed rate. Correct it in Transport Directory before assigning it."); return; }
    const existingLegForEdit = editingTransportLegId ? componentTransportLegs.find(leg=>leg.id===editingTransportLegId) : undefined;
    if(selectedTransportDirectoryRoute.active===false&&existingLegForEdit?.routeId!==selectedTransportDirectoryRoute.id){onNotice("This Transport Directory route is inactive. Activate it before assigning it to a new transport entry.");return;}
    const anchoredOperation = effectivePlacement==="start" ? undefined : routeOperations.find(operation=>operation.id===selectedSourceIds[0]);
    if(effectivePlacement!=="start"&&!anchoredOperation&&!selectedSourceMaterialIds.length){onNotice("The selected sending process or material pickup is no longer available. Refresh Process Map and select it again.");return;}
    if(selectedSourceIds.some(id=>selectedTargetIds.includes(id))){onNotice("A transport cannot send from and deliver to the same process. Remove the overlapping process selection.");return;}
    const scopedTargets=selectedTargetIds.map(id=>routeOperations.find(operation=>operation.id===id)).filter(operation=>operation&&operation.poLineId===selectedLine.id&&operation.componentId===selectedComponent.id);
    if(scopedTargets.length!==selectedTargetIds.length){onNotice("Every receiving process must belong to this exact PO component line. Destinations are never inferred from display order.");return;}
    if(effectivePlacement==="start" && selectedSourceIds.length && activeOperation && (activeOperation.branch||"Main route")!=="Main route"){onNotice("Start-of-component transport must be placed on the component route, not a branch-only operation.");return;}
    const recordPoLineId = effectivePlacement==="start" ? (existingLegForEdit?.poLineId || selectedLine.id) : (anchoredOperation?.poLineId || selectedLine.id);
    const tripCount = Number(transportTripCount);
    if (!Number.isInteger(tripCount) || tripCount < 1) { onNotice("Enter a whole-number trip count of at least 1."); return; }
    const parsedStops=parseTransportStopManifestText(transportStopsText,makeId);
    if(parsedStops.error){onNotice(parsedStops.error);return;}
    for(const stop of parsedStops.stops){
      if(stop.vendorId&&!vendors.some(vendor=>vendor.id===stop.vendorId)){onNotice("Stop "+stop.sequence+": vendor ID does not exist in Vendor Directory.");return;}
      if(stop.operationId&&!routeOperations.some(operation=>operation.id===stop.operationId&&operation.poLineId===selectedLine.id)){onNotice("Stop "+stop.sequence+": process ID is not in the selected PO component route.");return;}
      for(const item of stop.items){
        if(item.materialEntryId&&!processMapMaterialEntries.some(entry=>entry.id===item.materialEntryId)){onNotice("Stop "+stop.sequence+": material-entry ID is not in the selected PO component.");return;}
        if(item.componentPartId&&!componentParts.some(part=>part.id===item.componentPartId&&part.componentId===selectedComponent.id)){onNotice("Stop "+stop.sequence+": component-part ID is not in the selected component.");return;}
        if(item.materialEntryId){const entry=processMapMaterialEntries.find(row=>row.id===item.materialEntryId);item.referenceLabel=[entry?.partNumber||entry?.partName||"Part",entry?.materialName,entry?.materialGrade].filter(Boolean).join(" · ");}
        if(item.componentPartId){const part=componentParts.find(row=>row.id===item.componentPartId);item.referenceLabel=[part?.partNumber,part?.name].filter(Boolean).join(" · ");}
      }
    }
    const stamp = nowIso();
    const legId = editingTransportLegId || makeId("component-transport");
    const old = componentTransportLegs.find(leg => leg.id === legId);
    const sequenceInLine = componentTransportLegs.filter(leg=>leg.poLineId===recordPoLineId);
     const directoryRouteWaypoints=selectedTransportDirectoryRoute.waypoints||[];
    const record: ComponentTransportLegRecord = {
      id: legId, poId: selectedPO.id, poLineId: recordPoLineId, componentId: selectedComponent.id,
      sequence: old?.sequence ?? (Math.max(0, ...sequenceInLine.map(leg => leg.sequence)) + 1),
      routeId: selectedTransportDirectoryRoute.id, vendorId: selectedTransportDirectoryRoute.vendorId,
      fromLocation: selectedTransportDirectoryRoute.fromLocation, toLocation: selectedTransportDirectoryRoute.toLocation,
      tripDirection: selectedTransportDirectoryRoute.tripDirection, vehicleType: selectedTransportDirectoryRoute.vehicleType,
      fixedAmount: selectedTransportDirectoryRoute.fixedAmount, tripCount,
      anchorOperationId: effectivePlacement === "start" ? "" : (selectedSourceIds[0]||""),
      targetOperationId: selectedTargetIds.length===1?selectedTargetIds[0]:undefined,
      sourceOperationIds:effectivePlacement==="start"?[]:selectedSourceIds,
      sourceMaterialEntryIds:selectedSourceMaterialIds,
      materialEntryId:selectedSourceMaterialIds.length===1?selectedSourceMaterialIds[0]:undefined,
      targetOperationIds:selectedTargetIds,
      waypoints:[...new Map([...directoryRouteWaypoints,...transportWaypointsText.split(/\r?\n/).map(value=>value.trim()).filter(Boolean)].map(value=>[value.toLocaleLowerCase(),value])).values()],
      stops:parsedStops.stops.length?parsedStops.stops:undefined,
      placement: effectivePlacement,
      notes: transportLegNotes.trim(),
      createdAt: old?.createdAt || stamp, updatedAt: stamp
    };
    update(current => ({ ...current, transportLegs: [record, ...current.transportLegs.filter(leg => leg.id !== record.id)] }));
    closeTransportEditor();
    onNotice("Transport entry saved for " + selectedComponent.partNumber + ". " + tripCount + " trip(s) × " + money(record.fixedAmount) + " = " + money(record.fixedAmount * tripCount) + ". This is separate from Process Cost.");
  };
  const editTransportLeg = (leg: ComponentTransportLegRecord) => openTransportEditor(leg);
  const archiveTransportLeg = (leg: ComponentTransportLegRecord) => {
    if (!window.confirm("Remove this transport entry from the component total? Its saved record will be archived, not erased.")) return;
    const stamp = nowIso();
    update(current => ({ ...current, transportLegs: current.transportLegs.map(item => item.id === leg.id ? { ...item, deletedAt: stamp, updatedAt: stamp } : item) }));
    onNotice("Transport entry archived. Process operation history was not changed.");
  };

  const routeNeighbor = (id: string, direction: -1 | 1) => {
    const current = routeOperations.find(op => op.id === id);
    if (!current) return undefined;
    const sameRoute=routeOperations.filter(op=>op.poLineId===current.poLineId&&(op.branch||"Main route")===(current.branch||"Main route")).sort((a,b)=>a.sequence-b.sequence);
    const index = sameRoute.findIndex(op => op.id === id);
    return index < 0 ? undefined : sameRoute[index + direction];
  };
  const canMoveOperation = (id: string, direction: -1 | 1) => Boolean(routeNeighbor(id, direction));
  const moveOperation = (id: string, direction: -1 | 1) => {
    const current = routeOperations.find(op => op.id === id);
    if (!current) return;
    const neighbor = routeNeighbor(id, direction);
    if (!neighbor) return;
    const stamp = nowIso();
    update(data => ({ ...data, operations: data.operations.map(op =>
      op.id === current.id ? { ...op, sequence: neighbor.sequence, updatedAt: stamp } :
      op.id === neighbor.id ? { ...op, sequence: current.sequence, updatedAt: stamp } : op
    ) }));
    onNotice("Operation sequence updated for this PO component route.");
  };

  const archiveOperation = (op: OperationRecord) => {
    if (!window.confirm("Archive this operation? Its history and quotations will be retained.")) return;
    const stamp = nowIso();
    update(current => ({ ...current, operations: current.operations.map(item => item.id === op.id ? { ...item, deletedAt: stamp, updatedAt: stamp } : item), quotations: current.quotations.map(q => q.operationId === op.id && !q.deletedAt ? { ...q, deletedAt: stamp, updatedAt: stamp } : q) }));
    setSelectedOperationId(""); onNotice("Operation archived. Linked quotation history was retained as archived history.");
  };

  const finishJob = () => {
    if (!selectedPO || !selectedLine) return;
    const unfinishedCount = selectedLineOperations.filter(operation => operation.status !== "Complete").length;
    const confirmation = unfinishedCount
      ? unfinishedCount + " route operation(s) are not marked Complete. Mark the PO job Finished anyway? This only changes the PO-line job status; every operation status and quantity will remain unchanged."
      : "Mark this PO component line as Job Finished? This is a separate final job status and will not change the operation records.";
    if (!window.confirm(confirmation)) return;
    const stamp = nowIso();
    update(current => ({
      ...current,
      purchaseOrders: current.purchaseOrders.map(po => po.id !== selectedPO.id ? po : ({
        ...po,
        updatedAt: stamp,
        lines: po.lines.map(line => line.id === selectedLine.id ? { ...line, jobStatus: "Finished", jobFinishedAt: stamp } : line)
      }))
    }));
    onNotice(unfinishedCount ? "Job marked Finished independently. " + unfinishedCount + " unfinished route operation(s) and their quantities were left unchanged." : "Job marked Finished. Individual process operation statuses and quantities were left unchanged.");
  };

  const reopenJob = () => {
    if (!selectedPO || !selectedLine) return;
    if (!window.confirm("Reopen this job? The saved operation completion history will remain unchanged.")) return;
    const stamp = nowIso();
    update(current => ({
      ...current,
      purchaseOrders: current.purchaseOrders.map(po => po.id !== selectedPO.id ? po : ({
        ...po,
        updatedAt: stamp,
        lines: po.lines.map(line => line.id === selectedLine.id ? { ...line, jobStatus: "In progress", jobFinishedAt: undefined } : line)
      }))
    }));
    onNotice("Job reopened. Existing process completion records were retained.");
  };

  const componentQuotes = data.quotations.filter(q => q.poLineId === poLineId && q.componentId === selectedComponent?.id && !q.deletedAt);
  const selectedVendor = vendors.find(v => v.id === activeOperation?.vendorId);
  const selectedOperationQuotations = componentQuotes.filter(q => q.operationId === activeOperation?.id);
  useEffect(() => {
    if (activeOperation?.id && selectedOperationPanelRef.current) selectedOperationPanelRef.current.open = true;
  }, [activeOperation?.id]);
  const deliveryState = !finalDelivery ? "No delivery date" : allDone ? "Route complete" : lateOps.length ? "At risk" : "Scheduled";
  const tab = (id: string, title: string, Icon: typeof Workflow) => <button key={id} className={"route-tab " + (id === "process-map" ? "route-tab-current" : "")} onClick={() => id === "process-map" ? undefined : onSelectModule(id === "components" ? "components" : id === "purchasing" ? "purchasing" : id === "inventory" ? "inventory" : id === "costing" ? "costing" : id === "documents" ? "engineering-change" : id === "history" ? "reports" : "quality",{companyId,poId,poLineId,componentId:selectedLine?.componentId,operationId:selectedOperationId||undefined})}><Icon size={14}/>{title}</button>;

  return <section className="workspace-page linked-process-page">
    {notice && <div className="notice-banner"><ShieldCheck size={16}/><span>{notice}</span><button onClick={() => onNotice("")} aria-label="Dismiss notice"><X size={15}/></button></div>}
    <div className="workspace-topline"><button className="back-link" onClick={onBack}><ArrowRight size={15}/> Command centre</button><span className={"demo-pill " + (syncStatus === "synced" ? "scheduler-connected" : "")}><i/> {syncStatus === "synced" ? "SHARED DATA CONNECTED" : syncStatus === "syncing" ? "SYNCING" : syncStatus === "error" ? "SYNC ERROR · LOCAL COPY KEPT" : "NO DEMO DATA · LOCAL UNTIL SERVER SYNC"}</span></div>
    <div className="workspace-title-row"><div><div className="eyebrow"><span className="eyebrow-mark"/> ENGINEERING / LINKED PROCESS ROUTE</div><h1>Process Map<span>.</span></h1><p>Choose existing master records once; operation schedules, rates, vendor assignments, quality and quotations attach to the selected PO component line.</p></div><div className="workspace-title-actions"><button className="button-quiet" onClick={() => onSelectModule("inventory",{companyId,poId,poLineId,componentId:selectedLine?.componentId,subtab:"materials"})}><Package size={15}/> Material Directory</button><button className="button-quiet" onClick={() => onSelectModule("inventory",{companyId,poId,poLineId,componentId:selectedLine?.componentId,operationId:selectedOperationId,subtab:"process-links"})}><Boxes size={15}/> Material → process links</button><button className="button-quiet" onClick={() => onSelectModule("vendors",{companyId,poId,poLineId,componentId:selectedLine?.componentId,operationId:selectedOperationId})}><Users size={15}/> Vendors</button><button type="button" className="button-primary" aria-label="Add operation ▾" aria-haspopup="menu" aria-expanded={showAddMenu} onClick={toggleAddMenu}><Plus size={15}/> Add Operation <span aria-hidden="true">▾</span></button></div></div>
    <div className="linked-master-selectors">
      <SearchablePicker id="route-company" label="Company" value={companyId} placeholder="Type company name…" options={companies.map(c=>({id:c.id,label:c.name+(c.gstin?" · "+c.gstin:"")}))} onChange={changeSelection}/>
      <div className="route-master-picker"><SearchablePicker id="route-po" label="Purchase order" value={poId} placeholder="Type PO number…" options={companyOrders.map(po=>({id:po.id,label:po.number+" · "+po.status}))} onChange={changePO}/>{companyId&&!companyOrders.length&&<button type="button" onClick={()=>onSelectModule("purchasing",{companyId})}>Add PO</button>}</div>
      <div className="route-master-picker"><SearchablePicker id="route-component-line" label="PO component line" value={poLineId} placeholder="Type part number or name…" options={poLines.map(line=>{const component=components.find(item=>item.id===line.componentId);const part=componentParts.find(item=>item.id===line.partId);return {id:line.id,label:(component?component.partNumber+" · "+component.name:"Missing component")+(part?" · "+(part.partNumber?part.partNumber+" · ":"")+part.name:" · Component-level")+" · "+line.quantity.toLocaleString("en-IN")+" "+(component?.salePriceUnit==="set"?"sets":"pieces")};})} onChange={changeLine}/>{poId&&!poLines.length&&<button type="button" onClick={()=>onSelectModule("purchasing",{companyId,poId,componentId:selectedLine?.componentId})}>Add PO lines</button>}</div>
    </div>
    {!selectedLine && <div className="process-add-prerequisite-note" role="status"><strong>Process creation is waiting for a PO component line.</strong><span>Select a saved company, purchase order and active PO component line above. Then Add Operation becomes available and the new process is linked to that component route.</span><div><button type="button" className="button-quiet compact-button" onClick={()=>onSelectModule("companies",{companyId})}>Add company</button><button type="button" className="button-quiet compact-button" onClick={()=>onSelectModule("purchasing",{companyId})}>Create / select PO</button><button type="button" className="button-quiet compact-button" onClick={()=>onSelectModule("components",{companyId})}>Add component</button></div></div>}
    {selectedLine && !selectedComponent && <div className="process-add-prerequisite-note" role="alert"><strong>This PO line has no active Component Master record.</strong><span>Restore or create the matching component record before adding production operations, so the route remains linked to a valid component ID.</span><button type="button" className="button-quiet compact-button" onClick={()=>onSelectModule("components",{companyId,poId,poLineId,componentId:selectedLine?.componentId})}>Open Component Master</button></div>}
    {selectedLine ? <>
      {selectedComponent&&!hasSelectedLineMaterial&&<div className="process-add-prerequisite-note" role="alert"><strong>Material procurement is the mandatory first manufacturing stage.</strong><span>Add at least one material / grade allocation above for this PO line before you add its first manufacturing process. Material and inbound transport can be separate route nodes; multiple materials and multiple transport carries are supported.</span></div>}
      {selectedComponent && <div className="linked-component-summary"><div className="linked-component-identity"><ComponentIcon componentId={selectedComponent.id} componentName={selectedComponent.name+" "+selectedComponent.partNumber}/><span><small>SELECTED COMPONENT</small><strong>{selectedComponent.partNumber} · {selectedComponent.name}</strong><span>{selectedPart?((selectedPart.partNumber?selectedPart.partNumber+" · ":"")+selectedPart.name+" · Part-level PO line"):"Component-level PO line"} · Revision {selectedComponent.revision || "—"} · Component Master price ₹{(selectedComponent.salePrice || 0).toLocaleString("en-IN")} / {selectedComponent.salePriceUnit === "set" ? "set" : "piece"} · PO {selectedPO?.number}</span></span></div><div><small>ORDER QUANTITY</small><strong>{expectedQuantity.toLocaleString("en-IN")} {quantityUnit}</strong></div><div><small>LINE DELIVERY TARGET</small><strong>{shortDate(finalDelivery)}</strong></div><div><small>DRAWING / REFERENCE</small><strong>{selectedComponent.drawingReference || "Not entered"}</strong></div><button className="button-quiet compact-button" onClick={() => onSelectModule("components",{companyId,poId,poLineId,componentId:selectedLine?.componentId})}>Edit component master</button></div>}
      {selectedComponent && selectedLine && <PartMaterialCostingPanel key={(selectedPO?.id||"") + "-" + selectedComponent.id + "-" + selectedLine.id} scope="process-map" companyId={selectedPO?.companyId} poId={selectedPO?.id} poLineId={selectedLine.id} componentId={selectedComponent.id} componentName={selectedComponent.name} componentNumber={selectedComponent.partNumber} initialPartId={selectedPart?.id || ""} defaultNewPart={!selectedPart} startExpanded processOptions={routeOperations} onNotice={onNotice} />}
      <div className={"job-completion-panel " + (selectedLine.jobStatus === "Finished" ? "job-completion-finished" : "")}>
        <div className="job-completion-copy">
          <span className="job-completion-icon"><Check size={19}/></span>
          <div>
            <small>JOB LIFECYCLE · SEPARATE FROM OPERATION STATUS</small>
            <strong>{selectedLine.jobStatus === "Finished" ? "Job Finished" : "In Progress"}</strong>
            <p>{selectedLine.jobStatus === "Finished"
              ? "Finished " + (selectedLine.jobFinishedAt ? new Date(selectedLine.jobFinishedAt).toLocaleString("en-IN") : "—") + ". Operation history remains available."
              : allDone ? "All required active-route operations are Complete. Confirm final job closure when the job is actually finished."
              : "Job closure is a separate control. You may mark the PO line Finished when the job is actually finished; unfinished process statuses are not changed."}</p>
          </div>
        </div>
        {selectedLine.jobStatus === "Finished"
          ? <button className="button-quiet" onClick={reopenJob}>Reopen job</button>
          : <button className="button-primary" onClick={finishJob}><Check size={14}/> Mark job finished</button>}
      </div>
      <div className="linked-kpis">
        <button className="route-kpi kpi-delivery" onClick={() => document.getElementById("linked-timeline")?.scrollIntoView({behavior:"smooth",block:"nearest"})}><span className="kpi-icon"><CalendarClock size={19}/></span><span><small>DELIVERY FORECAST</small><strong>{deliveryState}</strong><em>{finalDelivery ? "Target " + shortDate(finalDelivery) : "Enter PO line delivery date"}</em></span></button>
        <button className={"route-kpi kpi-risk " + (lateOps.length ? "linked-kpi-alert" : "")} onClick={() => setSearch("Quality hold")}><span className="kpi-icon"><ShieldAlert size={19}/></span><span><small>BOTTLENECK / LATE OPERATIONS</small><strong>{lateOps.length}</strong><em>{lateOps.length ? "Late or overdue target dates" : "No overdue targets recorded"}</em></span></button>
        <button className="route-kpi kpi-wip"><span className="kpi-icon"><Boxes size={19}/></span><span><small>WORK IN PROGRESS · EST.</small><strong>{inProgressProductionQty.toLocaleString("en-IN")} {quantityUnit}</strong><em>{activeRouteOperations.filter(op => op.status === "Running").length} active operations running</em></span></button>
        <button className="route-kpi kpi-cost" onClick={() => onSelectModule("costing",{companyId,poId,poLineId,componentId:selectedLine?.componentId,operationId:selectedOperationId||undefined})}><span className="kpi-icon"><CircleDollarSign size={19}/></span><span><small>PROCESS COST</small><strong>{money(routeCost)}</strong><em>Transport is totalled separately below</em></span></button>
        <button className="route-kpi kpi-transport"><span className="kpi-icon"><Truck size={19}/></span><span><small>TRANSPORT TRIPS</small><strong>{transportCount}</strong><em>{money(totalTransportCost)} total transport cost</em></span></button>
        <button className="route-kpi kpi-quality"><span className="kpi-icon"><ClipboardCheck size={19}/></span><span><small>ACCEPTED / ORDER QTY</small><strong>{totalAccepted.toLocaleString("en-IN")} {quantityUnit}</strong><em>Accepted quantity at the final main-route operation</em></span></button>
      </div>
      <section className="surface-panel process-production-summary">
        <div className="panel-heading"><div><div className="eyebrow">QUANTITY & EXECUTION OVERVIEW</div><h3>Production quantity status</h3><p>PO quantity is the control total; accepted output comes from the final top-level production step. In-process quantity is a non-additive estimate.</p></div><div className="module-form-actions"><label className="histogram-style-picker">Histogram<select value={histogramStyle} onChange={e=>setHistogramStyle(e.target.value as "bar"|"stacked"|"donut")}><option value="bar">Progress bars</option><option value="stacked">Completed / rejected</option><option value="donut">Donut progress</option></select></label><span className="module-number">{completionPercent}% COMPLETE</span></div></div>
        <div className="production-quantity-grid">
          <div><small>PLANNED</small><strong>{plannedProductionQty.toLocaleString("en-IN")} {quantityUnit}</strong></div>
          <div><small>IN PROCESS · EST.</small><strong>{inProgressProductionQty.toLocaleString("en-IN")} {quantityUnit}</strong></div>
          <div><small>COMPLETED</small><strong>{finalCompletedQty.toLocaleString("en-IN")} {quantityUnit}</strong></div>
          <div><small>PENDING</small><strong>{pendingProductionQty.toLocaleString("en-IN")} {quantityUnit}</strong></div>
          <div><small>VENDORS ASSIGNED</small><strong>{vendorAssignedPercent}%</strong></div>
          <div><small>DELAYED OPERATIONS</small><strong>{lateOps.length} · {delayedPercent}%</strong></div>
        </div>
        <p className="field-hint">Running-stage balances are not added together because the same pieces can pass through multiple sequential operations. Exact parallel split/merge WIP requires lot-level transfer quantities, which are not yet recorded per operation.</p>
        <div className="production-progress-track"><span style={{width:completionPercent+"%"}}/></div>
        <div className={"production-operation-histogram histogram-style-"+histogramStyle}>
          {routeOperations.map(op=>{const pct=op.quantity>0?Math.min(100,Math.round(op.completed/op.quantity*100)):0;const rejected=op.quantity>0?Math.min(100-pct,Math.round(op.rejected/op.quantity*100)):0;return <div className="production-histogram-row" key={op.id}><span>{op.name}</span>{histogramStyle==="donut"?<div className="production-donut" style={{background:"conic-gradient(#25a77b "+pct+"%, #df6e76 "+(pct+rejected)+"%, var(--line) "+(pct+rejected)+"%)"}}><b>{pct}%</b></div>:<div className={histogramStyle==="stacked"?"production-stacked-bar":""}><i className={"histogram-status histogram-"+op.status.toLowerCase().replaceAll(" ","-")} style={{width:pct+"%"}}/>{histogramStyle==="stacked"&&<b style={{width:rejected+"%"}}/>}</div>}<strong>{pct}%</strong><small>{op.completed}/{op.quantity} completed · {op.rejected} rejected · {op.status}</small></div>;})}
          {!routeOperations.length&&<p className="field-hint">Add process operations to populate the per-process production histogram.</p>}
        </div>
      </section>
    </> : <section className="surface-panel linked-empty-master"><Package size={30}/><div><h3>Start with your real master records</h3><p>No company, PO or component is preloaded. Add each master record once; then select a real purchase-order line and AXIMACH will load the component, quantity and delivery date for its route.</p><div className="linked-empty-actions"><button className="button-primary" onClick={() => onSelectModule("companies")}><Plus size={14}/> Add company</button><button className="button-quiet" onClick={() => onSelectModule("components")}><Package size={14}/> Add component</button><button className="button-quiet" onClick={() => onSelectModule("purchasing")}><FileText size={14}/> Create PO</button></div></div></section>}
    <nav className="linked-route-tabs" aria-label="Linked component workspaces">
      {tab("process-map","Process Map",Workflow)}
      {tab("components","Component Details",Package)}
      {tab("purchasing","PO Components",FileText)}
      {tab("inventory","BOM & Material",Boxes)}
      {tab("costing","Costing",CircleDollarSign)}
      {tab("documents","Documents",FileText)}
      {tab("history","History",Activity)}
    </nav>
    <div className="linked-route-toolbar">
      <div className="linked-route-actions">
        <div className="process-add-menu-anchor">
          <button type="button" className="button-primary compact-button" aria-label="Add operation ▾" aria-haspopup="menu" aria-expanded={showAddMenu} onClick={toggleAddMenu}><Plus size={14}/> Add Operation <span aria-hidden="true">▾</span></button>
          {showAddMenu && <div className="process-add-menu" role="menu" aria-label="Add process options">
            <strong>{selectedLine && selectedComponent ? "Add to selected PO component" : "Select a PO component line first"}</strong>{(!selectedLine || !selectedComponent) && <small>Choose Company → Purchase Order → Component above. The menu stays available, but saving an operation requires a valid PO component line.</small>}
            <button type="button" role="menuitem" onClick={()=>startAdd()}><Plus size={13}/> Blank process operation</button>
            <div className="process-add-menu-library">
              <SearchablePicker id="add-operation-process-definition" label="Process Directory stage" value={addMenuDefinitionId} placeholder="Search category / process type…" options={processDefinitions.map(item=>({id:item.id,label:item.category+" · "+item.processType}))} onChange={setAddMenuDefinitionId}/>
              <button type="button" disabled={!addMenuDefinitionId} onClick={()=>startAddDefinition(addMenuDefinitionId)}>Add selected stage</button>
            </div>
            <button type="button" role="menuitem" disabled={!activeOperation} onClick={()=>activeOperation&&startAddSubprocess(activeOperation.id)}><GitBranch size={13}/> Add sub-process under selected</button>
            <button type="button" role="menuitem" disabled={!activeOperation} onClick={()=>startAddBranch("alternate")}><GitBranch size={13}/> Create alternate route from selected</button>
            <button type="button" role="menuitem" disabled={!activeOperation} onClick={()=>startAddBranch("rework")}><GitBranch size={13}/> Create rework branch from selected</button>
            <button type="button" role="menuitem" disabled={!activeOperation || (activeOperation.relationType!=="alternate"&&activeOperation.relationType!=="rework")} onClick={startAddBranchStep}><Plus size={13}/> Add step inside selected branch</button>
            <small>Each option creates a saved operation only after you complete and save its form.</small>
          </div>}
        </div>
        <div className="transport-leg-menu-anchor"><button type="button" className="button-quiet compact-button" disabled={!selectedLine} aria-haspopup="menu" aria-expanded={showTransportMenu} onClick={()=>setShowTransportMenu(value=>!value)}><Truck size={14}/> Add transport leg ▾</button>{showTransportMenu && <div className="process-add-menu" role="menu" aria-label="Transport leg options"><strong>Transport leg actions</strong><button type="button" role="menuitem" onClick={()=>{setShowTransportMenu(false);openTransportEditor();}}>Add leg from saved Transport Directory route</button><button type="button" role="menuitem" onClick={()=>{setShowTransportMenu(false);onSelectModule("transport-master",{companyId,poId,poLineId,componentId:selectedLine?.componentId});}}>Open Transport Directory</button><button type="button" role="menuitem" onClick={()=>{setShowTransportMenu(false);onSelectModule("dispatch",{companyId,poId,poLineId,componentId:selectedLine?.componentId});}}>Open Transport &amp; Dispatch</button></div>}</div>
        {selectedOperationId && activeOperation && <button className="button-danger compact-button" onClick={()=>deleteOperation(activeOperation)}><Trash2 size={14}/> Delete selected process</button>}
        <button className="button-quiet compact-button" disabled={!selectedLine || !activeOperation} onClick={() => startAddBranch("alternate")}><GitBranch size={14}/> Alternate route from selected</button>
        <button className="button-quiet compact-button" disabled={!selectedLine || !activeOperation} onClick={() => startAddBranch("rework")}><GitBranch size={14}/> Rework branch from selected</button>
        {(activeOperation?.relationType === "alternate" || activeOperation?.relationType === "rework") && <button className="button-quiet compact-button" disabled={!selectedLine} onClick={startAddBranchStep}><Plus size={14}/> Add step to selected branch</button>}
        <button className="button-quiet compact-button" onClick={clearAllFilters}><Search size={14}/> Clear filters</button>
        {onOpenIconStudio && <button className="button-quiet compact-button" onClick={()=>onOpenIconStudio(activeOperation?.processDefinitionId || processDefinitions.find(item=>item.processType===activeOperation?.name&&item.category===activeOperation?.category)?.id || processDefinitions[0]?.id)}><Boxes size={14}/> Add process logo</button>}
      </div>
      <div className="linked-route-actions linked-route-visual-controls" style={{flexWrap:"wrap",alignItems:"center"}}>
        <strong className="process-visual-style-label">VIEW</strong>
        <div className="process-visual-style-buttons" aria-label="All Process Map viewing modes" style={{display:"flex",flexWrap:"wrap",gap:"7px",width:"100%"}}>
          {([
            {id:"sphere",label:"◎ Sphere 3D"},
            {id:"cube",label:"⬡ Cube 3D"},
            {id:"vortex",label:"◉ Vortex"},
            {id:"helix",label:"⌁ Helix"},
            {id:"orbit",label:"⊙ Orbit"},
            {id:"stacked",label:"▤ Stacked"},
            {id:"pipeline",label:"⇢ Pipeline"},
            {id:"network",label:"✣ Network"},
            {id:"grid",label:"▦ Grid"},
            {id:"timeline",label:"▥ Timeline"},
            {id:"molecular",label:"⚙ Molecular"},
            {id:"combined",label:"✧ Combined"},
            {id:"gantt",label:"▰ Gantt Schedule"},
            {id:"linear",label:"Linear Flow"},
            {id:"horizontal",label:"Horizontal Flow"},
            {id:"vertical",label:"Vertical Flow"},
            {id:"nodes",label:"Connected Nodes"},
            {id:"branch",label:"Branch / Rework"},
            {id:"graph",label:"Interactive Graph"}
          ] as const).map(option=><button key={option.id} type="button" aria-pressed={visualStyle===option.id}
            className={(visualStyle===option.id?"button-primary":"button-quiet")+" compact-button"}
            onClick={()=>{setVisualStyle(option.id);setRouteView("3d");setSimulationActive(false);setSimulationIndex(-1);}}>
            {option.label}
          </button>)}
        </div>
        {!simulationActive
          ? <button className="button-primary compact-button" onClick={startRouteSimulation}><Activity size={14}/> Simulate route</button>
          : <button className="button-quiet compact-button" onClick={() => setSimulationActive(false)}><Activity size={14}/> Pause simulation</button>}
        <button className="button-quiet compact-button" disabled={simulationIndex < 0} onClick={() => { setSimulationActive(false); setSimulationIndex(-1); }}><Check size={14}/> Reset</button>
        <label className="linked-search"><Search size={14}/><input value={search} onChange={e => { setSearch(e.target.value); setSimulationActive(false); setSimulationIndex(-1); }} placeholder="Search process, category, vendor, date, status…"/></label>
        <input aria-label="Route zoom" type="range" min="0.65" max="1.25" step="0.05" value={zoom} onChange={e => setZoom(Number(e.target.value))}/>
        <span className="zoom-readout">{Math.round(zoom * 100)}%</span>
        <SearchablePicker id="process-map-route-scope-mobile" label="Route scope" value={exportScope} options={routeScopeButtons.map(scope=>({id:scope.key,label:scope.label+" ("+scope.count+")"}))} onChange={setExportScope} placeholder="Choose route scope…"/>
      </div>
    </div>
    {showTransportEditor && <section ref={operationEditorRef} className="route-editor-panel linked-operation-editor" tabIndex={-1}>
      <div className="route-editor-heading"><div><strong><Truck size={15}/> {editingTransportLegId ? "Edit component transport entry" : "Add transport between route nodes"}</strong><small>A leg can be placed before the first process, before a selected process, or after a selected process. Multiple legs may share the same connection.</small></div><button className="icon-control" onClick={closeTransportEditor} aria-label="Close transport editor"><X size={14}/></button></div>
      <div className="route-editor-form">
        <SearchablePicker id="process-transport-directory-route" label="Saved Transport Directory route *" value={transportRouteId} placeholder="Search route, vendor, vehicle or direction…" options={transportRouteOptions.filter(route=>route.active!==false||(editingTransportLegId&&(route.id===componentTransportLegs.find(leg=>leg.id===editingTransportLegId)?.routeId||route.sourceRouteId===componentTransportLegs.find(leg=>leg.id===editingTransportLegId)?.routeId))).map(route=>({id:route.id,label:(route.legacy?"Legacy · ":"")+route.fromLocation+" → "+route.toLocation+" · "+route.vehicleType+" · "+route.tripDirection+" · "+vendors.find(item=>item.id===route.vendorId)?.company+" · "+money(route.fixedAmount)}))} onChange={setTransportRouteId}/>
        <button type="button" className="button-quiet compact-button" onClick={()=>setShowNewTransportRoute(value=>!value)}><Plus size={13}/> {showNewTransportRoute?"Cancel new route":"Create a new route here"}</button>
        {showNewTransportRoute&&<div className="editor-wide transport-route-inline-create">
          <strong>New Transport Directory route</strong>
          <SearchablePicker id="new-process-transport-vendor" label="Transport vendor *" value={newTransportVendorId} placeholder="Search vendor…" options={vendors.map(vendor=>({id:vendor.id,label:vendor.company+" · "+(vendor.phone||vendor.contact||"No contact")}))} onChange={setNewTransportVendorId}/>
          <label>From location *<input list="process-transport-location-options" value={newTransportFrom} onChange={event=>setNewTransportFrom(event.target.value)} placeholder="Search or type pickup location…"/></label>
          <label>To location *<input list="process-transport-location-options" value={newTransportTo} onChange={event=>setNewTransportTo(event.target.value)} placeholder="Search or type delivery location…"/></label>
          <datalist id="process-transport-location-options">{transportLocationOptions.map(location=><option key={location} value={location}/>)}</datalist>
          <VehicleTypePicker id="process-transport-vehicle-type" label="Vehicle type *" value={newTransportVehicle} onChange={setNewTransportVehicle} options={[...VEHICLE_TYPES,...transportRoutes.map(route=>route.vehicleType),...allTransportLegs.map(leg=>leg.vehicleType)]}/>
          <SearchablePicker id="new-process-transport-direction" label="Trip pattern *" value={newTransportDirection} options={[{id:"One-way",label:"One-way · direct"},{id:"Two-way",label:"Two-way · return"},{id:"Multi-stop",label:"Multi-stop · pickups / drops"}]} onChange={value=>setNewTransportDirection(value as TransportTripDirection)}/>
           {newTransportDirection==="Multi-stop"&&<label className="editor-wide">Intermediate stops *<textarea rows={3} value={newTransportWaypointsText} onChange={event=>setNewTransportWaypointsText(event.target.value)} placeholder={"One stop per line, in travel order\nSupplier A\nSubcontractor B\nInspection Hub"}/></label>}
          <label>Agreed route amount (₹) *<input type="text" inputMode="decimal" value={newTransportAmount} onChange={event=>setNewTransportAmount(event.target.value)} placeholder="Enter agreed route amount"/></label>
          <label className="editor-wide">Route notes<input value={newTransportNotes} onChange={event=>setNewTransportNotes(event.target.value)} placeholder="Loading, waiting, validity or route restrictions"/></label>
          <button type="button" className="button-primary" onClick={saveNewTransportDirectoryRoute}><Check size={13}/> Save route to Transport Directory</button>
        </div>}
        <label>Number of trips / carries *<input type="number" min="1" step="1" value={transportTripCount} onChange={event => setTransportTripCount(event.target.value)}/></label>
        <SearchablePicker id="process-transport-placement" label="Place transport" value={transportPlacement} options={[{id:"start",label:"Before the first process / route start"},{id:"before",label:"Before selected process"},{id:"after",label:"After selected process"}]} onChange={value=>setTransportPlacement(value as "start"|"before"|"after")}/>
        <SearchableMultiSelect id="process-transport-anchor" label="Sending process(es) · one or more" selected={transportSourceOperationIds} disabled={transportPlacement==="start"} placeholder="Search and select pickup processes…" options={routeOperations.map(operation=>({id:operation.id,label:"OP-"+String(operation.sequence).padStart(3,"0")+" · "+operation.name+" · ID "+operation.id+" · "+(operation.branch||"Main route")}))} onChange={values=>{setTransportSourceOperationIds(values);}}/>
        <SearchableMultiSelect id="process-transport-material-sources" label="Or collect material / part allocations" selected={transportSourceMaterialEntryIds} placeholder="Search and select material / part pickups…" options={processMapMaterialEntries.map(entry=>({id:entry.id,label:[entry.partNumber||entry.partName||"Component",entry.materialName,entry.materialGrade,entry.quantity+" pcs","ID "+entry.id].filter(Boolean).join(" · ")}))} onChange={setTransportSourceMaterialEntryIds}/>
        <SearchableMultiSelect id="process-transport-target" label="Receiving process(es) · optional multi-drop" selected={transportTargetOperationIds} placeholder="Search and select one or more delivery processes…" options={routeOperations.filter(operation=>!transportSourceOperationIds.includes(operation.id)).map(operation=>({id:operation.id,label:"OP-"+String(operation.sequence).padStart(3,"0")+" · "+operation.name+" · "+(operation.branch||"Main route")}))} onChange={values=>{setTransportTargetOperationIds(values);}}/>
        <label className="editor-wide">Intermediate stops / vendor visits · one per line<textarea rows={3} value={transportWaypointsText} onChange={event=>setTransportWaypointsText(event.target.value)} placeholder={"1. Laser cutting vendor · drop weldment ribs\n2. CNC machining vendor · collect / deliver parts\n3. Return to factory"} /></label>
        <label className="editor-wide">Structured stop payload manifest · one payload per line<textarea rows={4} value={transportStopsText} onChange={event=>setTransportStopsText(event.target.value)} placeholder={"1 | Pickup | Laser vendor A | VENDOR-ID | OPERATION-ID | component-part | COMPONENT-PART-ID | 250 | pcs | Planned |  |  |  |  |  | STOP-ID | ITEM-ID\n2 | Drop | Machining vendor | VENDOR-ID | OPERATION-ID | component-part | COMPONENT-PART-ID | 250 | pcs | Planned |  |  |  |  |  | STOP-ID | ITEM-ID"} /><small className="field-hint">15 base columns plus optional stop ID and item ID (17 total): sequence, action, location, vendor ID, process ID, payload type, payload ID, planned quantity, unit, status, handed-over quantity, received quantity, rejected quantity, actual time, handover reference, stop ID, item ID. Reuse the same stop ID for grouped payload lines; retain an item ID when editing. Repeat a sequence/location to add another payload item to the same stop.</small></label>
        <label className="editor-wide">Transport notes<input value={transportLegNotes} onChange={event => setTransportLegNotes(event.target.value)} placeholder="Purpose, pickup/delivery note or dispatch reference"/></label>
        {selectedTransportDirectoryRoute ? <div className="editor-wide linked-detail-grid"><div><small>TRANSPORTER</small><strong>{vendors.find(vendor => vendor.id === selectedTransportDirectoryRoute.vendorId)?.company || "Vendor record unavailable"}</strong></div><div><small>FROM → TO</small><strong>{selectedTransportDirectoryRoute.fromLocation} → {selectedTransportDirectoryRoute.toLocation}</strong><span>{selectedTransportDirectoryRoute.tripDirection} · {selectedTransportDirectoryRoute.vehicleType}</span></div><div><small>FIXED RATE × TRIPS</small><strong>{money(selectedTransportDirectoryRoute.fixedAmount)} × {Number(transportTripCount) || 0}</strong><span>Entry total: {money(selectedTransportDirectoryRoute.fixedAmount * (Number(transportTripCount) || 0))}</span></div></div> : <div className="editor-wide vendor-empty">No saved route selected yet. Create a route above or <button type="button" className="inline-module-link" onClick={() => onSelectModule("transport-master",{companyId,poId,poLineId,componentId:selectedLine?.componentId})}>open Transport Directory</button>.</div>}
        <div className="module-form-actions"><button className="button-primary" disabled={!selectedTransportDirectoryRoute} onClick={saveTransportLeg}><Check size={14}/> {editingTransportLegId ? "Update transport entry" : "Save transport entry"}</button><button className="button-quiet" onClick={closeTransportEditor}>Cancel</button></div>
      </div>
    </section>}
    <details className="surface-panel component-transport-map-strip">
      <summary className="panel-heading"><div><div className="eyebrow"><Truck size={12}/> ROUTE TRANSPORT NODES</div><h3>Transport legs · {componentTransportLegs.length}</h3><p>Transport is displayed as route nodes here; the master rates remain in Transport Directory and dispatch execution remains in Transport &amp; Dispatch.</p></div><div className="relationship-actions"><button className="button-quiet compact-button" onClick={event=>{event.preventDefault();event.stopPropagation();onSelectModule("transport-master",{companyId,poId,poLineId,componentId:selectedLine?.componentId});}}>Transport Directory</button><button className="button-primary compact-button" disabled={!selectedLine} onClick={event=>{event.preventDefault();event.stopPropagation();openTransportEditor();}}><Plus size={13}/> Add transport node</button></div></summary>
      {componentTransportLegs.length?<div className="component-transport-node-track"><div className="component-transport-node component-transport-start"><Truck size={15}/><strong>Component start</strong></div>{componentTransportLegs.map(leg=>{const sourceIds=leg.sourceOperationIds?.length?leg.sourceOperationIds:(leg.anchorOperationId?[leg.anchorOperationId]:[]);const targetIds=leg.targetOperationIds?.length?leg.targetOperationIds:(leg.targetOperationId?[leg.targetOperationId]:[]);const sourceNames=sourceIds.map(id=>routeOperations.find(op=>op.id===id)?.name||id);const targetNames=targetIds.map(id=>routeOperations.find(op=>op.id===id)?.name||id);const vendor=vendors.find(v=>v.id===leg.vendorId);const placement=leg.placement==="before"?"Before":leg.placement==="after"?"After":"At start";const pickup=sourceNames.length?sourceNames.join(" + "):"Component / material start";const delivery=targetNames.length?targetNames.join(" + "):"Location only";return <div className="component-transport-leg-item" data-transport-leg-id={leg.id} key={leg.id}>
<button type="button" className="component-transport-leg-trigger" aria-expanded={expandedTransportLegId===leg.id} aria-controls={"transport-leg-details-"+leg.id.replace(/[^a-zA-Z0-9_-]/g,"-")} onClick={()=>setExpandedTransportLegId(current=>current===leg.id?"":leg.id)}>
<Truck size={16}/><span><strong>LEG {String(leg.sequence).padStart(2,"0")} · {placement} · {pickup}</strong><small>{leg.fromLocation||"Origin"} → {leg.toLocation||"Destination"} · {leg.vehicleType||"Vehicle not set"} · {leg.tripCount} trip(s) · {sourceIds.length} pickup · {targetIds.length} drop</small></span>
</button>
{expandedTransportLegId===leg.id&&<div id={"transport-leg-details-"+leg.id.replace(/[^a-zA-Z0-9_-]/g,"-")} className="component-transport-leg-details">
<span><strong>Route</strong> · {[leg.fromLocation,...(leg.waypoints||[]),leg.toLocation].filter(Boolean).join(" → ")}</span>
<span><strong>Flow</strong> · {sourceNames.length?"FROM "+sourceNames.length+" PROCESS SOURCE(S)":"FROM COMPONENT / MATERIAL"} → {delivery}</span>
<span><strong>Carrier</strong> · {vendor?.company||"Vendor"} · {leg.tripDirection} · {money(leg.fixedAmount*leg.tripCount)}</span>
<span className="component-transport-node-actions"><button type="button" onClick={()=>editTransportLeg(leg)}>Edit</button><button type="button" onClick={()=>archiveTransportLeg(leg)}>Archive</button></span>
</div>}
</div>;})}<button className="component-transport-node component-transport-add" onClick={()=>onSelectModule("transport-dispatch",{companyId,poId,poLineId,componentId:selectedLine?.componentId})}><Truck size={15}/><strong>Dispatch status</strong><small>Open Transport &amp; Dispatch</small></button></div>:<div className="module-empty-state"><Truck size={22}/><p>No transport nodes added for this PO component. Add a route in Transport Directory, then add its usage here.</p></div>}
    </details>
    <details className="surface-panel process-map-filter-panel">
      <summary className="panel-heading"><div><div className="eyebrow">ROUTE FILTERS / SAVED OPERATIONS</div><h3>Filter this PO component route</h3><p>Process category, process type and subcategory are linked to Process Directory stable references.</p></div></summary>
      <div className="process-map-filter-grid ax-search-filter-columns">
        <SearchableMultiSelect id="process-filter-status" label="Process status" options={["Planned","Queued","Running","Complete","Quality hold","Rejected","Delayed"].map(value=>({id:value,label:value}))} selected={statusFilters} onChange={setStatusFilters} emptyMeansAll/>
        <SearchableMultiSelect id="process-filter-execution" label="Execution" options={["Internal","Outsourced"].map(value=>({id:value,label:value}))} selected={executionFilters} onChange={setExecutionFilters} emptyMeansAll/>
        <SearchableMultiSelect id="process-filter-category" label="Process category" options={processCategories.map(value=>({id:value,label:value}))} selected={categoryFilters} onChange={setCategoryFilters} emptyMeansAll/>
        <SearchableMultiSelect id="process-filter-type" label="Process type" options={processFilterTypes} selected={processTypeFilters} onChange={setProcessTypeFilters} emptyMeansAll/>
        <SearchableMultiSelect id="process-filter-subcategory" label="Subcategory" options={processSubcategoryOptions} selected={subcategoryFilters} onChange={setSubcategoryFilters} emptyMeansAll/>
        <SearchableMultiSelect id="process-filter-tolerance" label="Tolerance" options={["Standard","Precision","Close","Ultra Precision"].map(value=>({id:value,label:value}))} selected={toleranceFilters} onChange={setToleranceFilters} emptyMeansAll/>
        <SearchableMultiSelect id="process-filter-payment" label="Payment status" options={["Paid","Unpaid"].map(value=>({id:value,label:value}))} selected={paymentFilters} onChange={setPaymentFilters} emptyMeansAll/>
        <SearchableMultiSelect id="process-filter-vendor" label="Vendor" options={vendors.map(v=>({id:v.id,label:v.company+" · "+v.contact+" · "+(v.phone||"No phone")}))} selected={vendorFilters} onChange={setVendorFilters} emptyMeansAll/>
      </div>
      <div className="process-map-filter-grid process-map-filter-numeric">
        <label>Due from<input type="date" value={dateFrom} onChange={e=>setDateFrom(e.target.value)}/></label>
        <label>Due to<input type="date" value={dateTo} onChange={e=>setDateTo(e.target.value)}/></label>
        <label>Min quantity<input type="number" min="0" value={minQuantity} onChange={e=>setMinQuantity(e.target.value)}/></label>
        <label>Max quantity<input type="number" min="0" value={maxQuantity} onChange={e=>setMaxQuantity(e.target.value)}/></label>
        <label>Min price / part (₹)<input type="text" inputMode="decimal" value={minPrice} onChange={e=>setMinPrice(e.target.value)} placeholder="Amount"/></label>
        <label>Max price / part (₹)<input type="text" inputMode="decimal" value={maxPrice} onChange={e=>setMaxPrice(e.target.value)} placeholder="Amount"/></label>
        <label>Min total cost (₹)<input type="text" inputMode="decimal" value={minAmount} onChange={e=>setMinAmount(e.target.value)} placeholder="Amount"/></label>
        <label>Max total cost (₹)<input type="text" inputMode="decimal" value={maxAmount} onChange={e=>setMaxAmount(e.target.value)} placeholder="Amount"/></label>
      </div>
      <div className="process-map-filter-actions"><span>{visibleOperations.length} visible / {routeOperations.length} operations · {selectedOperationIds.length} selected</span><button className="button-quiet compact-button" onClick={clearAllFilters}>Reset all filters</button></div>
    </details>
    <details className="surface-panel process-route-scope-panel">
      <summary className="panel-heading"><div><div className="eyebrow">PROCESS MAP / ROUTE SCOPE</div><h3>Choose the route to display and export</h3><p>The same scope controls route arrows, process nodes and every download format for this PO component.</p></div><span className="module-number">{exportOperations.length} / {routeOperations.length} OPERATIONS</span></summary>
      <div className="process-route-scope-buttons">
        {routeScopeButtons.map(scope=><button key={scope.key} type="button" aria-pressed={exportScope===scope.key}
          className={(exportScope===scope.key?"button-primary":"button-quiet")+" compact-button"} onClick={()=>setExportScope(scope.key)}>
          {scope.label} <small>({scope.count})</small>
        </button>)}
      </div>
      {!exportOperations.length && <div className="module-empty-state"><Workflow size={22}/><strong>No processes in this route scope</strong><p>Choose another scope, clear filters, or select saved process operations.</p><button className="button-quiet compact-button" onClick={()=>setExportScope("all")}>Show all routes</button></div>}
    </details>
    <div className="linked-process-layout">
      <details className="surface-panel linked-route-canvas">
        <summary className="panel-heading"><div><div className="eyebrow"><span className="eyebrow-mark"/> OPERATIONS / LIVE RECORDS</div><h3>{selectedLine ? (selectedComponent?.partNumber || "Component") + " · Route graph" : "Route graph"}</h3><p>{routeOperations.length} saved operations · branches and rework remain attached to this PO line</p></div><div className="route-canvas-heading-actions"><span className="module-number">{routeOperations.length} OPS</span><button type="button" className="button-quiet compact-button" onClick={event=>{event.preventDefault();setShowTransportDemo(value=>!value);}} aria-expanded={showTransportDemo}>{showTransportDemo?"Close demo":"Preview multi-route demo"}</button><button type="button" className="button-quiet compact-button route-fullscreen-button" onClick={event=>{event.preventDefault();void toggleRouteFullscreen();}} aria-label={routeFullscreen?"Exit route full screen":"Open route in full-screen landscape"}>{routeFullscreen?<Minimize2 size={14}/>:<Maximize2 size={14}/>} {routeFullscreen?"Exit full screen":"Full screen · landscape"}</button></div></summary>
        {showTransportDemo && <TransportRoutingDemo onClose={()=>setShowTransportDemo(false)}/>}
        
        <div className="process-export-panel">
          <div className="process-card-display-fields"><div className="process-export-field-actions"><strong>ROUTE CARD VISIBILITY · SINGLE OR MULTI-SELECT</strong><button type="button" onClick={()=>setCardVisibleFields(PROCESS_CARD_FIELDS.map(field=>field.key))}>Show all</button><button type="button" onClick={()=>setCardVisibleFields([])}>Clear optional fields · keep essential route details</button></div><div className="process-card-display-grid">{PROCESS_CARD_FIELDS.map(field=><label key={field.key}><input type="checkbox" checked={REQUIRED_PROCESS_CARD_FIELDS.includes(field.key)||cardVisibleFields.includes(field.key)} disabled={REQUIRED_PROCESS_CARD_FIELDS.includes(field.key)} onChange={()=>setCardVisibleFields(current=>current.includes(field.key)?current.filter(key=>key!==field.key):[...current,field.key])}/>{field.label}{field.key==="category"?" · required":""}</label>)}</div></div>
          <div className="process-export-fields"><div className="process-export-field-actions"><button type="button" onClick={()=>setExportFields(PROCESS_EXPORT_FIELDS.map(field=>field.key))}>Select all fields</button><button type="button" onClick={()=>setExportFields([])}>Clear fields</button></div>{PROCESS_EXPORT_FIELDS.map(field=><label key={field.key}><input type="checkbox" checked={exportFields.includes(field.key)} onChange={()=>setExportFields(current=>current.includes(field.key)?current.filter(key=>key!==field.key):[...current,field.key])}/>{field.label}</label>)}</div>
          <div className="process-export-options" style={{display:"grid",gap:"10px"}}>
            <label><input type="checkbox" checked={exportArrows} disabled /> Connection arrows · always visible</label>

          </div>
          <div className="process-export-actions"><button type="button" className="button-primary compact-button" onClick={exportCsv}><FileDown size={14}/> CSV</button><button type="button" className="button-quiet compact-button" onClick={()=>void exportVisual("svg")}>SVG</button><button type="button" className="button-quiet compact-button" onClick={()=>void exportVisual("png")}>PNG</button><button type="button" className="button-quiet compact-button" onClick={()=>void exportPowerPoint()}><FileText size={14}/> PowerPoint</button><button type="button" className="button-quiet compact-button" onClick={()=>void exportExcel()}><FileDown size={14}/> Excel</button><button type="button" className="button-quiet compact-button" onClick={printExport}><Printer size={14}/> Diagram PDF</button><small>{exportOperations.length} operation(s) · {exportColumns.length} field(s)</small></div>
        </div>
        {showEditor && <div className="ax-linked-editor-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setShowEditor(false);}}><section className="route-editor-panel linked-operation-editor" role="dialog" aria-modal="true" aria-label={editingId ? "Edit process operation" : "Add process operation"}><div className="route-editor-heading"><div><strong><Plus size={15}/> {editingId ? "Edit operation" : "Add operation"}</strong><small>All saved changes are linked to this selected PO line and component.</small></div><button className="icon-control" onClick={() => setShowEditor(false)} aria-label="Close editor"><X size={14}/></button></div>
          <div className="route-editor-form">
            <SearchablePicker id="operation-category" label="Process category *" value={draft.category} placeholder="Search process category…" options={processCategories.map(value=>({id:value,label:value}))} onChange={value=>setDraft({...draft,category:value,name:"",processDefinitionId:"",machineId:"",toolingAssetIds:[],fixtureAssetIds:[],subcategory:"",processSubcategoryId:"",vendorId:""})} allowCustom/>
            <SearchablePicker id="operation-process-type" label="Process type *" value={draft.processDefinitionId || selectedProcessDefinition?.id || draft.name || ""} placeholder="Search or enter a new process type…" options={processDefinitions.filter(item=>!draft.category||item.category===draft.category).map(item=>({id:item.id,label:item.processType+" · "+item.category}))} onChange={value=>{const definition=processDefinitions.find(item=>item.id===value);const vendorStillAssigned=!definition?.vendorIds?.length||definition.vendorIds.includes(draft.vendorId);setDraft({...draft,processDefinitionId:definition?.id||"",machineId:"",toolingAssetIds:[],fixtureAssetIds:[],name:definition?.processType||value,category:definition?.category||draft.category,subcategory:"",processSubcategoryId:"",vendorId:vendorStillAssigned?draft.vendorId:"",processColor:definition?.displayColor||draft.processColor||DEFAULT_PROCESS_COLOR});}} allowCustom/>
            <SearchablePicker id="operation-subcategory" label="Process subcategory" value={draft.processSubcategoryId} placeholder="Select a subcategory linked to this Process Directory definition…" options={selectedProcessDefinition ? selectedProcessDefinition.subcategories.map((value,index)=>({id:selectedProcessDefinition.subcategoryIds?.[index] || `${selectedProcessDefinition.id}-subprocess-${String(index+1).padStart(3,"0")}`,label:value})) : []} onChange={value=>{const definition=selectedProcessDefinition;const index=definition ? definition.subcategories.findIndex((_,i)=>(definition.subcategoryIds?.[i] || `${definition.id}-subprocess-${String(i+1).padStart(3,"0")}`)===value) : -1;setDraft({...draft,processSubcategoryId:value,subcategory:definition?.subcategories[index]||""});}}/>
            <label className="process-color-field">Process type colour<input type="color" value={draft.processColor||selectedProcessDefinition?.displayColor||DEFAULT_PROCESS_COLOR} onChange={event=>setDraft({...draft,processColor:event.target.value})}/><small>Saved to this Process Directory process type and shared by its operations.</small></label>
            <SearchablePicker id="operation-execution-type" label="Execution type" value={draft.executionType} options={["Internal","Outsourced"].map(value=>({id:value,label:value}))} onChange={value=>setDraft({...draft,executionType:value as "Internal"|"Outsourced",machineId:value==="Outsourced"?"":draft.machineId,toolingAssetIds:value==="Outsourced"?[]:draft.toolingAssetIds,fixtureAssetIds:value==="Outsourced"?[]:draft.fixtureAssetIds,vendorId:value==="Internal"?"":draft.vendorId})}/>
            <SearchablePicker id="operation-machine-asset" label="Registered machine asset" value={draft.machineId||""} placeholder={draft.executionType==="Outsourced"?"Not used for outsourced operations":"Search eligible machines for this factory…"} options={eligibleMachines.map(machine=>({id:machine.id,label:machine.assetCode+" · "+machine.name+" · "+machine.machineType+" · "+machine.status}))} onChange={machineId=>{const machine=machines.find(row=>row.id===machineId);const changed=machineId!==draft.machineId;setDraft({...draft,machineId,machine:machine?.name||draft.machine,toolingAssetIds:changed?[]:draft.toolingAssetIds,fixtureAssetIds:changed?[]:draft.fixtureAssetIds});}} disabled={draft.executionType==="Outsourced"}/>
            {selectedMachine&&<small className="field-hint">Selected asset: {selectedMachine.assetCode} · {selectedMachine.machineType}{selectedMachine.model?" · "+selectedMachine.model:""} · {selectedMachine.axisCount||"—"} axes · Travel {selectedMachine.workEnvelopeXmm||"—"} × {selectedMachine.workEnvelopeYmm||"—"} × {selectedMachine.workEnvelopeZmm||"—"} mm · {selectedMachine.status}</small>}
            {draft.executionType==="Internal"&&!eligibleMachines.length&&<small className="field-hint">No available registered machine matches this company, factory and process capability. Add or update it in Company Directory → Machines, or keep an unregistered work-centre note below.</small>}
            <label>Machine / station note (optional legacy or external reference)<input value={draft.machine} onChange={e => setDraft({...draft,machine:e.target.value,machineId:"",toolingAssetIds:[],fixtureAssetIds:[]})} placeholder="Unregistered work centre, machine name or external supplier reference"/></label>
            <div className="module-form-wide"><SearchableMultiSelect id="operation-tooling-assets" label="Tooling / cutting tools reserved for this operation" options={eligibleToolingAssets.map(asset=>({id:asset.id,label:asset.assetCode+" · "+asset.name+" · "+asset.toolType+" · "+asset.status+" · "+(asset.toolLifeLimitMinutes>0?Math.max(0,asset.toolLifeLimitMinutes-asset.toolLifeUsedMinutes)+" min left":"life not limited")}))} selected={draft.toolingAssetIds||[]} onChange={toolingAssetIds=>setDraft({...draft,toolingAssetIds})} disabled={draft.executionType==="Outsourced"}/><small className="field-hint">Only tools owned by the selected company/factory and compatible with this machine, process and material are offered. Tool life and inspection due dates are checked.</small></div>
            <div className="module-form-wide"><SearchableMultiSelect id="operation-fixture-assets" label="Jigs / fixtures / workholding reserved for this operation" options={eligibleFixtureAssets.map(asset=>({id:asset.id,label:asset.assetCode+" · "+asset.name+" · "+asset.fixtureType+" · "+asset.status+" · "+(Number(asset.maxUsageCycles)>0?Math.max(0,Number(asset.maxUsageCycles)-asset.usageCycles)+" cycles left":"cycles not limited")}))} selected={draft.fixtureAssetIds||[]} onChange={fixtureAssetIds=>setDraft({...draft,fixtureAssetIds})} disabled={draft.executionType==="Outsourced"}/><small className="field-hint">Fixture selection is checked against the registered machine, process, component, inspection date and usage limit. Reservations cannot overlap another active operation.</small></div>
            <SearchablePicker id="operation-vendor-picker" label="Vendor" value={draft.vendorId} placeholder="Type vendor name or phone…" options={processVendorOptions.map(v=>({id:v.id,label:v.company+" · "+(v.phone||"No phone")+(v.status.toLowerCase().includes("unverified")?" · Unverified":"")}))} onChange={vendorId=>setDraft({...draft,vendorId})}/>{!vendors.length && <small className="field-hint">Scan/import contacts or add a vendor in Vendors first.</small>}
            <label>Start date &amp; time<input type="datetime-local" value={dateTimeInput(draft.plannedStart)} onChange={e => setDraft({...draft,plannedStart:e.target.value})}/></label>
            <label>Delivery date &amp; time<input type="datetime-local" min={dateTimeInput(draft.plannedStart)} value={dateTimeInput(draft.plannedEnd)} onChange={e => setDraft({...draft,plannedEnd:e.target.value})}/></label>
            <label>Actual start date &amp; time<input type="datetime-local" value={dateTimeInput(draft.actualStart)} onChange={e => setDraft({...draft,actualStart:e.target.value})}/></label>
            <label>Actual completion date &amp; time<input type="datetime-local" min={dateTimeInput(draft.actualStart)} value={dateTimeInput(draft.actualEnd)} onChange={e => setDraft({...draft,actualEnd:e.target.value})}/></label>
            <label>Duration (calendar days)<input readOnly value={daysBetween(draft.plannedStart,draft.plannedEnd) || "—"}/></label>
            <label>Quantity to process<input type="number" min="0" value={draft.quantity || ""} onChange={e => setDraft({...draft,quantity:Math.max(0,Number(e.target.value)||0)})}/></label>
            <label>Completed quantity<input type="number" min="0" value={draft.completed || ""} onChange={e => setDraft({...draft,completed:Math.max(0,Number(e.target.value)||0)})}/></label>
            <label>Accepted quantity<input type="number" min="0" value={draft.accepted || ""} onChange={e => setDraft({...draft,accepted:Math.max(0,Number(e.target.value)||0)})}/></label>
            <label>Rejected quantity<input type="number" min="0" value={draft.rejected || ""} onChange={e => setDraft({...draft,rejected:Math.max(0,Number(e.target.value)||0)})}/></label>
            <label>Total planned process cost (₹)<input type="text" inputMode="decimal" value={moneyDraftValue("processCostTotal",draft.processCostTotal)} onChange={e => { const total=e.target.value.trim()===""?0:Math.max(0,Number(e.target.value)||0); updateMoneyDraft("processCostTotal",e.target.value,{processCostTotal:total,ratePerPart:draft.quantity>0?total/draft.quantity:0}); }} placeholder="Enter total planned process cost"/><small className="field-hint">Enter the total PO-line process cost. AXIMACH calculates the per-piece rate using the operation quantity.</small></label><label>Quoted / planned rate per part (₹)<input type="text" inputMode="decimal" value={moneyDraftValue("ratePerPart",draft.ratePerPart)} onChange={e => { const rate=e.target.value.trim()===""?0:Math.max(0,Number(e.target.value)||0); updateMoneyDraft("ratePerPart",e.target.value,{ratePerPart:rate,processCostTotal:draft.quantity*rate}); }} placeholder="Enter rate; leave blank if not quoted"/></label>
            <label>Actual rate per part (₹)<input type="text" inputMode="decimal" value={moneyDraftValue("actualRatePerPart",draft.actualRatePerPart)} onChange={e=>updateMoneyDraft("actualRatePerPart",e.target.value,{actualRatePerPart:e.target.value.trim()===""?0:Math.max(0,Number(e.target.value)||0)})} placeholder="Enter actual rate"/></label>
            <SearchablePicker id="operation-payment-status" label="Payment status" value={draft.paymentStatus} options={["Unpaid","Paid"].map(value=>({id:value,label:value}))} onChange={value=>setDraft({...draft,paymentStatus:value as "Paid"|"Unpaid"})}/>
            <label>Total amount paid (₹)<input type="text" inputMode="decimal" value={moneyDraftValue("paidAmount",draft.paidAmount)} onChange={e=>updateMoneyDraft("paidAmount",e.target.value,{paidAmount:e.target.value.trim()===""?0:Math.max(0,Number(e.target.value)||0)})} placeholder="Enter amount paid"/><small className="field-hint">Increasing this total appends only the additional amount as a dated payment-ledger transaction.</small></label>
            <label>Payment reference<input value={draft.paymentReference} onChange={e=>setDraft({...draft,paymentReference:e.target.value})} placeholder="Voucher / UTR / receipt number"/></label>
            <label>Planned process cost (₹)<input readOnly value={draft.quantity * draft.ratePerPart > 0 ? money(draft.quantity * draft.ratePerPart) : ""} placeholder="Calculated when a rate is entered"/></label>
            <SearchablePicker id="operation-status" label="Status" value={draft.status} options={["Planned","Queued","Running","Complete","Quality hold","Rejected","Delayed"].map(value=>({id:value,label:value}))} onChange={value=>setDraft({...draft,status:value as LifecycleStatus})}/>
            <SearchablePicker id="operation-route-type" label="Route type *" value={draftRouteType} options={[{id:"Main route",label:"Main route · primary manufacturing flow"},{id:"Alternate route",label:"Alternate route · optional path"},{id:"Rework route",label:"Rework route · corrective path"}]} onChange={value=>{
              if(value==="Main route"){setDraft({...draft,branch:"Main route",parentId:"",relationType:undefined,costIncluded:true});return;}
              if(!activeOperation){onNotice("Select the process node that this alternate or rework route branches from, then choose the route type.");return;}
              const relationType=value==="Rework route"?"rework" as const:"alternate" as const;
              setDraft({...draft,branch:(value==="Rework route"?"Rework":"Alternate route")+" · OP-"+String(activeOperation.sequence).padStart(3,"0")+" · "+activeOperation.name,parentId:activeOperation.id,relationType,costIncluded:false});
            }}/>
            <SearchablePicker id="operation-transport-vendor-picker" label="Legacy operation transport vendor (older records)" value={draft.transportVendorId} placeholder="Type transporter name or phone…" options={vendors.filter(v=>transportRouteOptions.some(route=>route.vendorId===v.id)).map(v=>({id:v.id,label:v.company+" · "+(v.phone||"No phone")}))} onChange={transportVendorId=>setDraft({...draft,transportVendorId,transportRouteId:"",transportFrom:"",transportTo:"",transportVehicleType:"",transportCost:0})}/>
            <label>Legacy / Transport Directory saved route<select value={selectedLegacyDraftRoute?.id||""} onChange={e=>{const route=selectedTransportRoutes.find(item=>item.id===e.target.value);setDraft({...draft,transportVendorId:route?.vendorId||draft.transportVendorId,transportRouteId:route?(route.legacy?(route.sourceRouteId||route.id):route.id):"",transportFrom:route?.fromLocation||"",transportTo:route?.toLocation||"",transportVehicleType:route?.vehicleType||"",transportTripDirection:route?.tripDirection||"One-way",transportCost:route?.fixedAmount||0});}}><option value="">Select saved route…</option>{selectedTransportRoutes.map(route=><option key={route.id} value={route.id}>{route.fromLocation} → {route.toLocation} · {route.tripDirection||"One-way"} · ₹{route.fixedAmount.toLocaleString("en-IN")} · {route.vehicleType||"Vehicle not set"} · {vendors.find(v=>v.id===route.vendorId)?.company||"Vendor unavailable"} · {route.legacy?"Legacy":"Transport Directory"}</option>)}</select></label>
            <label>From location<input readOnly value={draft.transportFrom||""}/></label>
            <label>To location<input readOnly value={draft.transportTo||""}/></label>
            <label>Vehicle type<input readOnly value={draft.transportVehicleType||""}/></label>
            <label>Transport pickup date &amp; time<input type="datetime-local" value={dateTimeInput(draft.transportPickup)} onChange={e => setDraft({...draft,transportPickup:e.target.value})}/></label>
            <label>Transport delivery date &amp; time<input type="datetime-local" value={dateTimeInput(draft.transportDelivery)} onChange={e => setDraft({...draft,transportDelivery:e.target.value})}/></label>
            <label>Legacy operation-level transport (₹)<input type="text" inputMode="decimal" value={moneyDraftValue("transportCost",draft.transportCost)} onChange={e=>updateMoneyDraft("transportCost",e.target.value,{transportCost:e.target.value.trim()===""?0:Math.max(0,Number(e.target.value)||0)})} placeholder="Enter legacy transport amount"/><small className="field-hint">Compatibility field for older operation records. New transport must be added with the separate Add transport leg action and is counted in the component Transport Cost bucket.</small></label>
            <SearchablePicker id="operation-tolerance" label="Tolerance category" value={draft.toleranceCategory} options={["Standard","Precision","Close","Ultra Precision"].map(value=>({id:value,label:value}))} onChange={value=>setDraft({...draft,toleranceCategory:value as DraftOperation["toleranceCategory"]})}/>
            <label className="editor-wide"><input type="checkbox" checked={draft.inspectionRequired} onChange={e=>setDraft({...draft,inspectionRequired:e.target.checked})}/> Quality / inspection required</label>
            <label className="editor-wide">Quality / inspection requirement<input value={draft.qualityNotes} onChange={e => setDraft({...draft,qualityNotes:e.target.value})} placeholder="Required checks, acceptance criteria, gauges…"/></label>
            <label className="editor-wide">Inspection result<input value={draft.inspectionResult} onChange={e => setDraft({...draft,inspectionResult:e.target.value})} placeholder="Not inspected, accepted, rejected, actual results…"/></label>
            <label className="editor-wide">Operation notes<input value={draft.notes} onChange={e => setDraft({...draft,notes:e.target.value})} placeholder="Setup, process constraints, delivery instructions"/></label>
            <label className="editor-wide"><input type="checkbox" checked={draft.costIncluded} onChange={e => setDraft({...draft,costIncluded:e.target.checked})}/> Include this operation in Process Cost (untick to exclude it from the active route total)</label>
            <div className="module-form-actions"><button className="button-primary" onClick={saveOperation}><Check size={14}/> {editingId ? "Save changes" : "Save operation"}</button><button className="button-quiet" onClick={() => setShowEditor(false)}>Cancel</button></div>
          </div>
        </section></div>}
        {!["sphere","vortex","combined"].includes(visualStyle) && processDefinitions.length > 0 && <section className="process-view-directory-catalog-grid">
          <div className="process-directory-map-heading"><span>AVAILABLE PROCESS DEFINITIONS</span><small>These are engineering definitions, not saved production steps</small></div>
          <div className="process-directory-map-nodes">{processDefinitions.map(definition=><button type="button" className="process-directory-map-node" key={definition.id} onClick={()=>startAddDefinition(definition.id)}>
            <ProcessIcon processId={definition.id} processName={definition.processType} category={definition.category} fallback={<Workflow size={18}/>} />
            <strong>{definition.processType}</strong><span>{definition.category}</span><small>{definition.subcategories.length} sub-process option(s)</small><em>＋ Add to selected PO line</em>
          </button>)}</div>
        </section>}
        {exportOperations.length > 0 && <details className="process-route-flow process-route-flow-collapsible" aria-label="Selected route arrow diagram">
          <summary className="process-route-flow-heading"><strong>ROUTE FLOW · {exportScopeLabel}</strong><span>{exportOperations.length} selected process record(s) · open to inspect connected material, transport and process stages</span></summary>
          {exportBranches.map(routeGroup=>{
            const lane=exportOperations.filter(operation=>(operation.poLineId||operation.componentId)+"::"+(operation.branch||"Main route")===routeGroup).slice().sort((a,b)=>a.sequence-b.sequence);
            const branch=lane[0]?.branch||"Main route";
            const partLabel=routeLabels[lane[0]?.poLineId||""]||"";
            const branchOrigin=resolveBranchOrigin(branch,lane);
            const branchRoot=branchOrigin?.branchRoot;
            const parent=branchOrigin?.parent;
            const rework=branchRoot?.relationType==="rework"||/rework/i.test(branch);
            const routeColor=rework?REWORK_ROUTE_COLOR:branchRoot||branch!=="Main route"?ALTERNATE_ROUTE_COLOR:"#5a8fc4";
            return <div className={"process-route-flow-lane "+(rework?"is-rework":branchRoot||branch!=="Main route"?"is-alternate":"is-main")} key={routeGroup}>
              <div className="process-route-flow-lane-title"><i style={{background:routeColor}}/><strong>{partLabel ? partLabel+" · " : ""}{branch}</strong><small>{lane.length} step(s) · {rework?"REWORK":branchRoot||branch!=="Main route"?"ALTERNATE":"MAIN ROUTE"}</small></div>
              {branchRoot&&<div className={"process-route-parent-link "+(rework?"is-rework":"is-alternate")}>
                <button type="button" onClick={()=>{setSelectedOperationId(parent?.id||"");setShowEditor(false);}} disabled={!parent}>OP-{String(parent?.sequence||0).padStart(3,"0")} · {parent?.name||"Parent process"}</button>
                <ArrowRight size={17} style={{color:rework?REWORK_ROUTE_COLOR:ALTERNATE_ROUTE_COLOR}}/>
                <strong>{branchRoot.name}</strong><small>{rework?"Rework starts here":"Alternate route starts here"}</small>
              </div>}
              {(()=>{
                const lineId=lane[0]?.poLineId||"";
                const line=poLines.find(item=>item.id===lineId);
                const routeMaterials=materialRouteEntries.filter(entry=>(!entry.poLineId||entry.poLineId===lineId)&&(!line?.partId||!entry.partId||entry.partId===line.partId));
                const routeTransportLegs=componentTransportLegs.filter(leg=>leg.poLineId===lineId||(!leg.poLineId&&selectedComponentLineCount===1));
                const routeMaterialProcessLinks=componentMaterialProcessLinks.filter(link=>link.poLineId===lineId);
                const materialLinksAt=(operationId:string,placement:"before"|"after")=>routeMaterialProcessLinks.filter(link=>link.operationId===operationId&&link.placement===placement);
                const routeBeforeTransportLegs=routeTransportLegs.filter(leg=>!leg.materialEntryId&&leg.placement==="before");
                const routeAfterTransportLegs=routeTransportLegs.filter(leg=>!leg.materialEntryId&&(leg.placement||"after")==="after");
                const transportLegDisplayAnchor=(leg:ComponentTransportLegRecord)=>{
                  const sourceIds=leg.sourceOperationIds?.length?leg.sourceOperationIds:(leg.anchorOperationId?[leg.anchorOperationId]:[]);
                  return sourceIds.find(id=>routeOperations.some(operation=>operation.id===id))||leg.anchorOperationId||"";
                };
                const transportLegsAt=(operationId:string,placement:"before"|"after")=>(placement==="before"?routeBeforeTransportLegs:routeAfterTransportLegs).filter(leg=>transportLegDisplayAnchor(leg)===operationId).sort((a,b)=>a.sequence-b.sequence);
                const routeNodes:Array<any>=[];
                const appendMaterial=(entry:MaterialCostEntryRecord)=>{
                  routeNodes.push({kind:"material",id:"material-"+entry.id,entry});
                  if(entry.transportVendorId||entry.transportFrom||entry.transportTo||entry.transportVehicleType||entry.transportPickupAt||entry.transportDeliveryAt||Number(entry.transportCost)>0)routeNodes.push({kind:"material-transport",id:"material-transport-"+entry.id,entry});
                  // Each material-sourced leg stays beside its own material record.
                  // Do not flatten these independent legs into a shared route-start list.
                  routeTransportLegs.filter(leg=>leg.materialEntryId===entry.id).slice().sort((a,b)=>a.sequence-b.sequence).forEach(leg=>routeNodes.push({kind:"transport",id:"transport-"+leg.id,leg}));
                };
                // A start-of-route carry may precede procurement. Otherwise material
                // is the first stage, followed by its own inbound transport.
                routeTransportLegs.filter(leg=>!leg.materialEntryId&&(leg.placement||(!leg.anchorOperationId?"start":"after"))==="start").sort((a,b)=>a.sequence-b.sequence).forEach(leg=>routeNodes.push({kind:"transport",id:"transport-"+leg.id,leg}));
                routeMaterials.filter(entry=>!entry.anchorOperationId).forEach(appendMaterial);
                lane.forEach(operation=>{
                  materialLinksAt(operation.id,"before").forEach(link=>routeNodes.push({kind:"material-process-link",id:"material-process-link-"+link.id,link}));
                  transportLegsAt(operation.id,"before").forEach(leg=>routeNodes.push({kind:"transport",id:"transport-"+leg.id,leg}));
                  routeNodes.push({kind:"operation",id:operation.id,operation});
                  transportLegsAt(operation.id,"after").forEach(leg=>routeNodes.push({kind:"transport",id:"transport-"+leg.id,leg}));
                  // Preserve explicit material insertion points instead of moving
                  // every saved material allocation to the beginning of the route.
                  routeMaterials.filter(entry=>entry.anchorOperationId===operation.id).forEach(appendMaterial);
                  materialLinksAt(operation.id,"after").forEach(link=>routeNodes.push({kind:"material-process-link",id:"material-process-link-"+link.id,link}));
                });
                // Resolve the nearest operation on either side of every route node.
                // Saved relationship semantics must survive material and transport
                // stages inserted between their process endpoints.
                const previousOperationByRouteNode:Array<OperationRecord|undefined>=[];
                let previousRouteOperation:OperationRecord|undefined;
                routeNodes.forEach((node,index)=>{
                  previousOperationByRouteNode[index]=previousRouteOperation;
                  if(node.kind==="operation")previousRouteOperation=node.operation as OperationRecord;
                });
                const nextOperationByRouteNode:Array<OperationRecord|undefined>=new Array(routeNodes.length);
                let nextRouteOperation:OperationRecord|undefined;
                for(let index=routeNodes.length-1;index>=0;index--){
                  nextOperationByRouteNode[index]=nextRouteOperation;
                  if(routeNodes[index].kind==="operation")nextRouteOperation=routeNodes[index].operation as OperationRecord;
                }
                return <><nav className="process-route-index" aria-label="Jump to route operation"><strong>STEPS</strong>{lane.map((operation,index)=><button type="button" key={operation.id} onClick={()=>{setSelectedOperationId(operation.id);setShowEditor(false);}} aria-label={"Go to operation "+(index+1)+": "+operation.name}><b>{String(operation.sequence).padStart(2,"0")}</b><span>{operation.name}</span></button>)}</nav><div className="process-route-layout-toolbar"><RouteLayoutPicker value={routeLayout} onChange={value=>{setRouteLayout(value);scrollProcessMapGraphIntoView();}} compact/><RouteConnectorLegend compact/></div><div className="process-route-flow-track" data-route-layout={routeLayout}>{routeNodes.map((item,index)=>{
                  const next=routeNodes[index+1];
                  const isTransport=item.kind==="transport"||item.kind==="material-transport"||next?.kind==="transport"||next?.kind==="material-transport";
                  const fromOperation=item.kind==="operation"?item.operation:previousOperationByRouteNode[index];
                  const toOperation=nextOperationByRouteNode[index];
                  const savedRelationship=fromOperation&&toOperation?activeRows(data.routeRelationships||[]).find(link=>link.poId===poId&&link.poLineId===lineId&&link.componentId===selectedLine?.componentId&&link.fromOperationId===fromOperation.id&&link.toOperationId===toOperation.id&&link.status!=="Disabled"):undefined;
                  const routeRelationshipType=savedRelationship?.relationshipType||(rework?"rework":branchRoot||branch!=="Main route"?"alternate":"main");
                  const arrowColor=isTransport?getRelationshipConnectorStyle("transport").color:getRelationshipConnectorStyle(routeRelationshipType).color;
                  if(item.kind==="material-process-link"){
                    const link=item.link as MaterialProcessLinkRecord;
                    const material=materialMasterRecords.find(row=>row.id===link.materialId);
                    return <div className="process-route-flow-step process-route-flow-material-link" key={item.id}>{material&&<MaterialFlowMarker link={link} material={material} componentQuantity={line?.quantity||0} partLabel={materialProcessPartLabels[link.id]} selected={selectedMaterialLinkId===link.id} onSelect={()=>setSelectedMaterialLinkId(current=>current===link.id?"":link.id)}/>}{next&&<span className={"linked-node-arrow route-connector process-route-flow-arrow "+(isTransport?"is-transport ":"")+"is-"+routeRelationshipType} style={{color:arrowColor}}><ArrowRight size={20}/></span>}</div>;
                  }
                  if(item.kind==="material"){
                    const entry=item.entry;
                    return <div className="process-route-flow-step process-route-flow-material" key={item.id}>
                      <div className="process-route-flow-material-card process-route-flow-card" title="Material procurement · mandatory route stage">
                        <Package size={18}/><small>MATERIAL / GRADE</small>
                        <strong>{entry.materialName} · {entry.materialGrade}</strong>
                        <small>{entry.partNumber||entry.partName||"Component allocation"} · {entry.shapeType}</small>
                        <small>Qty {entry.quantity} · {entry.totalWeightKg.toFixed(3)} kg</small>
                        <small>Supplier · {vendors.find(vendor=>vendor.id===entry.vendorId)?.company||"Not assigned"}</small>
                        <em>{money(entry.materialCost)} material</em>
                      </div>
                      {next&&<span className={"linked-node-arrow route-connector process-route-flow-arrow "+(isTransport?"is-transport ":"")+"is-"+routeRelationshipType} style={{color:arrowColor}}>{isTransport&&<Truck size={13}/>}<ArrowRight size={20}/></span>}
                    </div>;
                  }
                  if(item.kind==="material-transport"){
                    const entry=item.entry;
                    const materialVehicleTone=transportVehicleTone(entry.transportVehicleType||"");
                    return <div className="process-route-flow-step process-route-flow-transport" key={item.id}>
                      <button type="button" className={"ax-transport-icon-trigger vehicle-"+materialVehicleTone} aria-label="Open inbound material transport popup" title={(entry.transportVehicleType||"Vehicle")+" · "+(entry.transportFrom||"Pickup")+" → "+(entry.transportTo||"Destination")} onClick={event=>{setInspectedMaterialTransportId(entry.id);setInspectedTransportId("");setTransportPopupPoint(transportPopupAnchor(event.currentTarget));}}><VehicleTypeIcon vehicleType={entry.transportVehicleType||""} size={20}/></button>
                      {next&&<span className="process-route-flow-arrow is-transport" style={{color:arrowColor}}><ArrowRight size={20}/></span>}
                    </div>;
                  }
                  if(item.kind==="transport"){
                    const leg=item.leg;
                    const anchor=lane.find(op=>op.id===leg.anchorOperationId);
                    const legRelation=anchor?.relationType==="rework"?"rework":anchor?.relationType==="alternate"?"alternate":"main";
                    const transportTone=transportVehicleTone(leg.vehicleType);
                    const stripSourceOperationIds:string[]=leg.sourceOperationIds?.length?leg.sourceOperationIds:(leg.anchorOperationId?[leg.anchorOperationId]:[]);
                    const stripSourceMaterialIds:string[]=leg.sourceMaterialEntryIds?.length?leg.sourceMaterialEntryIds:(leg.materialEntryId?[leg.materialEntryId]:[]);
                    const stripTargetOperationIds:string[]=leg.targetOperationIds?.length?leg.targetOperationIds:(leg.targetOperationId?[leg.targetOperationId]:[]);
                    const stripPickupCount=stripSourceOperationIds.length+stripSourceMaterialIds.length;
                    const stripTargetNames=stripTargetOperationIds.map((id:string)=>routeOperations.find(operation=>operation.id===id)).filter((operation):operation is OperationRecord=>Boolean(operation)).map((operation:OperationRecord)=>"OP-"+String(operation.sequence).padStart(3,"0")+" · "+operation.name);
                    return <div className="process-route-flow-step process-route-flow-transport" key={item.id}>
                      <button type="button" className={"ax-transport-icon-trigger vehicle-"+transportTone} aria-label={"Open transport popup · "+stripPickupCount+" pickup(s) · "+stripTargetOperationIds.length+" drop(s)"} title={(leg.vehicleType||"Transport")+(leg.vendorName?" · "+leg.vendorName:"")+(stripPickupCount?" · "+stripPickupCount+" pickup(s)":"")+(stripTargetOperationIds.length?" · "+stripTargetOperationIds.length+" drop(s)":"")} onClick={event=>{setInspectedTransportId(leg.id);setInspectedMaterialTransportId("");setTransportPopupPoint(transportPopupAnchor(event.currentTarget));}}><VehicleTypeIcon vehicleType={leg.vehicleType} size={20}/></button>
                      {(stripPickupCount>1||stripTargetOperationIds.length>1)&&<small className="process-route-flow-transport-target">{stripPickupCount} PICKUP · {stripTargetOperationIds.length} DROP</small>}
                      {stripTargetNames.length>0&&<small className="process-route-flow-transport-target">TO {stripTargetNames.join(" · ")}</small>}
                      {next&&toOperation&&stripTargetOperationIds.includes(toOperation.id)&&<span className={"process-route-flow-arrow is-transport "+(legRelation==="rework"?"is-rework":legRelation==="alternate"?"is-alternate":"")} style={{color:legRelation==="rework"?REWORK_ROUTE_COLOR:legRelation==="alternate"?ALTERNATE_ROUTE_COLOR:"#1cc8e5"}}><ArrowRight size={20}/></span>}
                    </div>;
                  }
                  const operation=item.operation as OperationRecord;
                  const processColor=processAccent(operation);
                  return <div className="process-route-flow-step route-flow-mobile-step" key={item.id}>
                    <button type="button" className={"process-route-flow-card route-flow-mobile-step"+(activeOperation?.id===operation.id?" is-selected":"")} style={{borderColor:processColor}} onClick={()=>{setSelectedOperationId(operation.id);setShowEditor(false);}} title={"Select "+operation.name+" · OP-"+operation.sequence}>
                      <ProcessIcon processId={operation.processDefinitionId} processName={operation.name} category={operation.category} subcategory={operation.subcategory} fallback={<Workflow size={16}/>}/>
                      <strong>{operation.name}</strong><small>OP-{String(operation.sequence).padStart(3,"0")}</small>
                      <em style={{background:processColor}}>{operation.category||"Process"}</em>{operation.subcategory&&<small className="process-route-flow-subcategory">SUB · {operation.subcategory}</small>}
                      <small>Qty {operation.quantity.toLocaleString("en-IN")} · {vendors.find(vendor=>vendor.id===operation.vendorId)?.company||"Vendor not assigned"}</small>
                    </button>
                    {next&&<span className={"linked-node-arrow route-connector process-route-flow-arrow "+(isTransport?"is-transport ":"")+"is-"+routeRelationshipType} style={{color:arrowColor}}>{isTransport&&<Truck size={13}/>}<ArrowRight size={20}/></span>}
                  </div>;
                })}</div></>;
              })()}
            </div>;
          })}
        </details>}
        {processMapMaterialEntries.length>0&&<details className="process-material-route-panel process-material-route-collapsible" aria-label="Material supplier and inbound transport route"><summary className="process-material-route-heading"><strong>MATERIAL PROCUREMENT · ROUTE INSERTIONS</strong><span>{processMapMaterialEntries.length} material allocation(s) · open to inspect procurement details</span></summary>{processMapMaterialEntries.map(entry=><div className="process-material-route-row" key={entry.id}><div className="process-material-route-node"><small>{entry.anchorOperationId ? "PROCUREMENT AFTER PROCESS" : "PROCUREMENT · ROUTE START"}</small><strong>{entry.anchorOperationId ? (()=>{const anchor=routeOperations.find(op=>op.id===entry.anchorOperationId);return anchor?"After OP-"+String(anchor.sequence).padStart(3,"0")+" · "+anchor.name:"After selected process"} )() : "Before first manufacturing process"}</strong><small>SUPPLIER · {vendors.find(v=>v.id===entry.vendorId)?.company||"Vendor not assigned"}</small><span>Given {entry.givenDate||"—"} · Due {entry.deliveryDate||"—"} · Received {entry.actualDeliveryDate||"—"}</span></div><span className="process-material-route-arrow"><ArrowRight size={18}/></span><div className="process-material-route-node"><small>MATERIAL</small><strong>{entry.materialName} · {entry.materialGrade}</strong><small>{entry.shapeType} · {Object.entries(entry.dimensions||{}).filter(([,value])=>Number(value)>0).map(([key,value])=>key.replace(/[A-Z]/g,letter=>" "+letter)+" "+value+" "+(entry.dimensionUnits?.[key]||"mm")).join(" · ")||"Dimensions not entered"}</small><span>{entry.quantity} pcs · {entry.totalWeightKg.toFixed(3)} kg · {money(entry.materialRate)} / {entry.priceUnit} · Material {money(entry.materialCost)}</span><small>{entry.cuttingType||"No cutting"} · {money(entry.cuttingCost)} cutting · {entry.cuttingBasis||"—"}</small></div><span className="process-material-route-arrow"><ArrowRight size={18}/></span><div className="process-material-route-node"><small>INBOUND TRANSPORT</small>{(entry.transportVendorId||entry.transportVehicleType||entry.transportFrom||entry.transportTo||Number(entry.transportCost)>0)&&<button type="button" className={"ax-transport-icon-trigger vehicle-"+transportVehicleTone(entry.transportVehicleType||"")} aria-label="Open inbound material transport popup" title="Transport details" onClick={event=>{setInspectedMaterialTransportId(entry.id);setInspectedTransportId("");setTransportPopupPoint(transportPopupAnchor(event.currentTarget));}}><VehicleTypeIcon vehicleType={entry.transportVehicleType||""} size={17}/></button>}<strong>{vendors.find(v=>v.id===entry.transportVendorId)?.company||"Transport not assigned"}</strong><span>{[entry.transportFrom||vendors.find(v=>v.id===entry.vendorId)?.address,entry.transportTo].filter(Boolean).join(" → ")||"Route not set"} · {entry.transportVehicleType||"Vehicle not set"} · {money(entry.transportCost||0)}</span><small>Pickup {entry.transportPickupAt||"—"} → Delivery {entry.transportDeliveryAt||"—"} · {entry.transportStatus||"Planned"}</small></div><span className="process-material-route-arrow"><ArrowRight size={18}/></span><div className="process-material-route-node process-material-route-destination"><small>ALLOCATED TO</small><strong>{entry.partId?entry.partName+" · "+entry.partNumber:"Component-level allocation"}</strong><span>{selectedComponent?.partNumber} · {selectedComponent?.name}</span></div></div>)}</details>}
        {["sphere","cube","vortex","helix","orbit","stacked","pipeline","network","grid","linear","horizontal","vertical","timeline","gantt","nodes","branch","digital-mesh","molecular","combined"].includes(visualStyle)
          ? <details className="process-universe-collapsible"><summary><strong>MANUFACTURING UNIVERSE · {visualStyle.toUpperCase()}</strong><span>Open 3D route view</span></summary><div className={"process-visual-stage process-visual-"+visualStyle}><ProcessUniverse3D onNotice={onNotice} key={visualStyle} initialLayout={visualStyle==="graph"?"sphere":visualStyle} operations={exportOperations} allOperations={routeOperations} processDefinitions={processDefinitions} vendors={vendors} routeLabels={routeLabels} routeRelationships={activeRows(data.routeRelationships||[]).filter(link=>link.poId===poId&&link.poLineId===selectedLine?.id&&link.status!=="Disabled")} materialLinks={componentMaterialProcessLinks} materialPartLabels={materialProcessPartLabels} materials={materialMasterRecords} componentQuantity={selectedLine?.quantity||0} selectedMaterialLinkId={selectedMaterialLinkId} onSelectMaterialLink={id=>setSelectedMaterialLinkId(current=>current===id?"":id)} transportLegs={componentTransportLegs.filter(leg=>(!leg.poLineId&&selectedComponentLineCount===1)||exportOperations.some(operation=>operation.poLineId===leg.poLineId)).map(leg=>{
            const anchor=routeOperations.find(operation=>operation.id===leg.anchorOperationId);
            const relation=anchor?.relationType==="rework"||/rework/i.test(anchor?.branch||"")?"rework" as const:anchor?.relationType==="alternate"||Boolean(anchor?.branch&&anchor.branch!=="Main route")?"alternate" as const:"main" as const;
            return {id:leg.id,poLineId:leg.poLineId||selectedLine?.id||"",anchorOperationId:leg.anchorOperationId||"",targetOperationId:leg.targetOperationId||"",sourceOperationIds:leg.sourceOperationIds||[],targetOperationIds:leg.targetOperationIds||[],sourceMaterialEntryIds:leg.sourceMaterialEntryIds||[],waypoints:leg.waypoints||[],materialEntryId:leg.materialEntryId||"",placement:leg.placement|| (leg.anchorOperationId?"after":"start"),fromLocation:leg.fromLocation,toLocation:leg.toLocation,vehicleType:leg.vehicleType,vendorName:vendors.find(vendor=>vendor.id===leg.vendorId)?.company||"Transporter not assigned",tripDirection:leg.tripDirection||"One-way",tripCount:leg.tripCount,amount:leg.fixedAmount*leg.tripCount,pickupAt:leg.pickupAt||"",deliveryAt:leg.deliveryAt||"",status:leg.status||"Planned",relation};
          })} onSelectTransportLeg={(id,anchor)=>{setInspectedTransportId(id);setInspectedMaterialTransportId("");if(anchor)setTransportPopupPoint(transportPopupAnchorFromPoint(anchor.x,anchor.y));}} onSelectMaterialTransport={(id,anchor)=>{setInspectedMaterialTransportId(id);setInspectedTransportId("");if(anchor)setTransportPopupPoint(transportPopupAnchorFromPoint(anchor.x,anchor.y));}} materialRoutes={materialRouteEntries.map(entry=>{
            const supplier=vendors.find(vendor=>vendor.id===entry.vendorId);
            const transporter=vendors.find(vendor=>vendor.id===entry.transportVendorId);
            return {
              id:entry.id,
              poLineId:entry.poLineId||"",
              partNumber:entry.partNumber||"",
              partName:entry.partName||"",
              partLabel:entry.partNumber||entry.partName ? [entry.partNumber,entry.partName].filter(Boolean).join(" · ") : (routeLabels[entry.poLineId||""] || "Component-level material"),
              materialLabel:[entry.materialName,entry.materialGrade].filter(Boolean).join(" · "),
              companyLabel:companies.find(company=>company.id===(entry.companyId||purchaseOrders.find(po=>po.id===entry.poId)?.companyId))?.name||"Company not linked",
              poLabel:purchaseOrders.find(po=>po.id===entry.poId)?.number||"—",
              componentLabel:components.find(component=>component.id===entry.componentId)?.name||selectedComponent?.name||"—",
              densityKgM3:entry.densityKgM3,
              anchorOperationId:entry.anchorOperationId||"",
              anchorOperationName:routeOperations.find(operation=>operation.id===entry.anchorOperationId)?.name||"",
              dimensionsLabel:entry.shapeType+" · "+Object.entries(entry.dimensions||{}).filter(([,value])=>Number(value)>0).map(([key,value])=>key.replace(/[A-Z]/g,letter=>" "+letter)+" "+value+" "+(entry.dimensionUnits?.[key]||"mm")).join(" · "),
              quantity:entry.quantity,
              weightKg:entry.totalWeightKg,
              materialRate:entry.materialRate || 0,
              priceUnit:entry.priceUnit,
              cuttingType:entry.cuttingType || "",
              cuttingBasis:entry.cuttingBasis || "",
              cuttingRate:entry.cuttingRate || 0,
              supplier:supplier?.company || "Supplier not assigned",
              transporter:transporter?.company || "Transporter not assigned",
              from:entry.transportFrom || supplier?.address || "Supplier pickup",
              to:entry.transportTo || "Destination not set",
              vehicle:entry.transportVehicleType || "Vehicle not set",
              materialGivenAt:entry.givenDate||"",
              materialDueAt:entry.deliveryDate||"",
              materialReceivedAt:entry.actualDeliveryDate||"",
              pickupAt:entry.transportPickupAt||"",
              deliveryAt:entry.transportDeliveryAt||"",
              status:entry.transportStatus || "Planned",
              materialCost:entry.materialCost || 0,
              cuttingCost:entry.cuttingCost || 0,
              transportCost:entry.transportCost || 0
            };
          })} visibleFields={cardVisibleFields} showArrows={exportArrows} quantityUnit={quantityUnit} ganttScale={ganttScale} onGanttScaleChange={setGanttScale} operationTransportAmounts={Object.fromEntries(exportOperations.map(operation=>[operation.id,operationTransportAmount(operation)]))} selectedOperationId={activeOperation?.id || ""} simulationIndex={simulationIndex} zoom={zoom} onSelectOperation={id => { setSelectedOperationId(id); setShowEditor(false); if(selectedOperationPanelRef.current)selectedOperationPanelRef.current.open=true; }} onEditOperation={id=>editActive(id)} onChangeProcessColor={(id,color)=>updateOperation(id,{processColor:color})} onAddSubprocess={startAddSubprocess} onAddAlternateRoute={parentId=>startAddBranch("alternate",parentId)} onAddReworkRoute={parentId=>startAddBranch("rework",parentId)} onAddProcessDefinition={startAddDefinition} /></div></details>
          : visualStyle==="gantt" && exportOperations.length ? <div className="process-gantt-view">
              <div className="process-gantt-toolbar"><label>Scale<select value={ganttScale} onChange={e=>setGanttScale(e.target.value as "day"|"week"|"month")}><option value="day">Daily</option><option value="week">Weekly</option><option value="month">Monthly</option></select></label><span>Timeline · {exportOperations.length} operations in {exportScopeLabel}</span></div><div className="process-gantt-axis"><strong>Process</strong><div style={{gridTemplateColumns:"repeat("+ganttTicks.length+",minmax(0,1fr))"}}>{ganttTicks.map((tick,index)=><small key={index}>{tick}</small>)}</div></div>
              {exportOperations.map(op=>{const start=op.plannedStart||op.actualStart||finalDelivery;const end=op.plannedEnd||op.actualEnd||start;const startDate=start?dateValue(start):new Date();const endDate=end?dateValue(end):startDate;const span=Math.max(1,Math.round((endDate.getTime()-startDate.getTime())/86400000)+1);const offset=start?Math.max(0,Math.round((startDate.getTime()-dateValue(timelineStart||start).getTime())/86400000)):0;const total=Math.max(1,daysBetween(timelineStart||start,timelineEnd||end));const left=Math.min(92,offset/total*100);const width=Math.max(3,Math.min(100-left,span/total*100));const branch=op.branch||"Main route";const color=processAccent(op);const routeColor=branchAccent(op);return <div className={"process-gantt-row "+(branch==="Main route"?"":"is-branch")} key={op.id}><button onClick={()=>{setSelectedOperationId(op.id);setShowEditor(false);}}><strong>OP-{op.sequence} · {op.name}</strong><small><i style={{display:"inline-block",width:7,height:7,borderRadius:"50%",background:routeColor,marginRight:5}}/>{branch} · {shortDate(op.plannedStart)} → {shortDate(op.plannedEnd)}</small></button><div className="process-gantt-track"><span className={"process-gantt-bar status-"+op.status.toLowerCase().replaceAll(" ","-")} style={{left:left+"%",width:width+"%",backgroundColor:color}} title={op.status+" · "+shortDate(op.plannedStart)+" to "+shortDate(op.plannedEnd)} /></div></div>;})}
            </div>
          : visualStyle==="graph" && exportOperations.length ? <section className="process-map-graph-shell" data-testid="process-map-graph-shell">
              <div className="process-map-graph-toolbar">
                <label className="process-map-part-picker">
                  <span>PART VIEW</span>
                  <select aria-label="Filter Process Map by part" data-testid="process-map-part-filter" value={graphPartFilterId} onChange={event=>{setGraphPartFilterId(event.target.value);scrollProcessMapGraphIntoView();}}>
                    <option value="all">All line parts</option>
                    {graphPartOptions.map(part=><option key={part.id} value={part.id}>{[part.partNumber,part.name].filter(Boolean).join(" · ")}</option>)}
                  </select>
                </label>
                <RouteLayoutPicker value={routeLayout} onChange={setRouteLayout} compact/>
              </div>
              <div className="process-map-graph-canvas" data-testid="process-map-react-canvas" data-edge-count={processMapDisplayedEdges.length} data-total-edge-count={processMapGraph.edges.length} data-focus-only={processMapFocusMode?"true":"false"} data-focus-node-ids={processMapPhoneFocusNodeIds.join(",")}>
                <div className="process-map-graph-header"><strong>{selectedPO?.number||"Selected PO"} · {selectedComponent?.partNumber||"Component"}</strong><span>{processMapGraph.nodes.length} nodes · {processMapFocusMode?processMapDisplayedEdges.length+" focused / "+processMapGraph.edges.length+" total route links":processMapGraph.edges.length+" route links"} · {graphPartFilterId==="all"?"All line parts":selectedGraphPart?[selectedGraphPart.partNumber,selectedGraphPart.name].filter(Boolean).join(" · "):"Selected part"}</span>{compactViewport&&processMapPhoneFocusNodeIds.length>0&&<button type="button" className="button-quiet compact-button" aria-label={showAllMobileConnections?"Focus selected route":"Show all connections"} onClick={()=>setShowAllMobileConnections(value=>!value)}>{showAllMobileConnections?"Focus selected route":"Show all connections"}</button>}</div>
              <ManufacturingGraphCanvas
                nodes={processMapDisplayedNodes}
                edges={processMapDisplayedEdges}
                nodeTypes={PROCESS_MAP_NODE_TYPES}
                 key={(selectedLine?.id||"process-map-no-line")+":"+(compactViewport?"mobile":"desktop")}
                 fitView={!compactViewport}
                 nodesDraggable={false}
                 nodesConnectable={false}
                 fitViewOptions={{padding:.12,minZoom:.12,maxZoom:1.2}}
                 minZoom={compactViewport?.12:.1}
                maxZoom={2}
                nodesFocusable
                minimapNodeColor={node=>node.data.accent}
                className="process-map-graph-shared-layer"
                testId="process-map-react-flow"
              >
                <ProcessMapPhoneFitController compact={compactViewport} focusNodeIds={processMapPhoneFocusNodeIds}
                  revision={(selectedLine?.id||"") + ":" + (selectedPart?.id||"") + ":" + graphPartFilterId + ":" + routeLayout + ":" + processMapPhoneFocusNodeIds.join(";")}/>
              </ManufacturingGraphCanvas>
              </div>
            </section>
          : exportOperations.length ? <div className={"linked-node-scroll process-visual-"+visualStyle+" " + (visualStyle==="vertical" ? "linked-node-vertical" : "")}><nav className="linked-process-index" aria-label="Jump to process operation"><strong>STEPS</strong>{exportOperations.map(operation=><button type="button" key={operation.id} onClick={()=>{setSelectedOperationId(operation.id);setShowEditor(false);}} aria-label={"Go to operation "+operation.sequence+": "+operation.name}><b>{String(operation.sequence).padStart(2,"0")}</b><span>{operation.name}</span></button>)}</nav><div className="linked-route-lanes" style={{transform:"scale(" + zoom + ")",transformOrigin:"top left"}}>{exportBranches.map(routeGroup => {
          const laneOperations = exportOperations.filter(op => (op.poLineId||op.componentId)+"::"+(op.branch||"Main route") === routeGroup).slice().sort((a,b)=>a.sequence-b.sequence);
          const branch = laneOperations[0]?.branch || "Main route";
          const partLabel = routeLabels[laneOperations[0]?.poLineId || ""] || "";
          const alternate = branch !== "Main route";
          const branchOrigin=resolveBranchOrigin(branch,laneOperations);
          const branchRoot=branchOrigin?.branchRoot;
          const parent=branchOrigin?.parent;
          const rework=branchRoot?.relationType==="rework"||/rework/i.test(branch);
          const routeColor=rework?REWORK_ROUTE_COLOR:alternate?ALTERNATE_ROUTE_COLOR:"#5a8fc4";
          return <section className={"linked-route-lane " + (alternate ? "linked-route-lane-alternate " : "")+(rework?"route-rework":"route-alternate")} style={{borderLeftColor:routeColor}} key={routeGroup}>
            <div className="linked-route-lane-heading"><strong>{partLabel ? partLabel+" · " : ""}{branch}</strong><small>{laneOperations.length} operation(s) · {rework?"rework route":alternate?"alternate route":"primary route"}{parent ? " · branches from "+parent.name : ""}</small>{alternate && <button type="button" className="button-quiet compact-button" onClick={() => setBranchCostIncluded(branch, !laneOperations.some(op => op.costIncluded !== false), laneOperations[0]?.poLineId)}>{laneOperations.some(op => op.costIncluded !== false) ? "Exclude this route from costing" : "Use this route · include costs"}</button>}</div>
            {branchRoot&&<div className={"linked-route-parent-arrow "+(rework?"is-rework":"is-alternate")}><span>OP-{String(parent?.sequence||0).padStart(3,"0")} · {parent?.name||"Parent process"}</span><ArrowRight size={17}/><strong>{branchRoot.name}</strong></div>}
            <div className="linked-node-track">{laneOperations.map((op,index) => {
              const vendor = vendors.find(v => v.id === op.vendorId);
              const selected = op.id === activeOperation?.id;
              const accent = processAccent(op);
              const arrowAccent = rework?REWORK_ROUTE_COLOR:alternate?ALTERNATE_ROUTE_COLOR:accent;
              return <div className="linked-node-wrap" key={op.id}>{materialLinksAt(op.id,"before").map(renderMaterialProcessLink)}<button style={{borderColor:accent}} className={"linked-operation-node status-" + op.status.toLowerCase().replaceAll(" ","-") + (alternate ? " linked-node-alternate" : "") + (selected ? " linked-node-selected" : "")} onClick={() => {setSelectedOperationId(op.id);setShowEditor(false);}}><ProcessIcon processId={op.processDefinitionId} processName={op.name} category={op.category} subcategory={op.subcategory} fallback={op.name.toLowerCase().includes("transport") || op.name.toLowerCase().includes("dispatch") ? <Truck size={19}/> : op.name.toLowerCase().includes("inspect") || op.name.toLowerCase().includes("quality") ? <ClipboardCheck size={19}/> : op.name.toLowerCase().includes("grind") ? <Wrench size={19}/> : <Workflow size={19}/>} /><strong>{op.name}</strong><small>OP-{String(op.sequence).padStart(3,"0")}</small><span>{op.status}</span><small>{vendor?.company || "Vendor unassigned"}</small><small>{daysBetween(op.plannedStart,op.plannedEnd) || "—"} day(s)</small></button>{materialLinksAt(op.id,"after").map(renderMaterialProcessLink)}{index < laneOperations.length - 1 && <span className="linked-node-arrow" style={{color:op.relationType==="rework"?REWORK_ROUTE_COLOR:op.relationType==="alternate"?ALTERNATE_ROUTE_COLOR:arrowAccent}}><ArrowRight size={18}/></span>}</div>;
            })}</div>
          </section>;
        })}</div></div> : routeOperations.length ? <div className="module-empty-state"><Workflow size={24}/><h3>No process records in the selected route scope</h3><p>Choose another route scope or reset the filters.</p></div> : <div className="module-empty-state linked-no-operations"><Workflow size={28}/><h3>No operations saved for this component</h3><p>Add only the operations this part actually requires. There is no fixed stage limit and no sample CNC or heat-treatment data.</p><button className="button-primary" disabled={!selectedLine || !selectedComponent} onClick={openAddMenu}><Plus size={14}/> Add first operation ▾</button></div>}
        <div className="route-legend"><span><i className="legend-done"/> Complete</span><span><i className="legend-live"/> Running</span><span><i className="legend-queued"/> Queued</span><span><i className="legend-hold"/> Quality hold</span><span className="route-scroll-note">Select any operation to inspect its schedule, vendor, quality and cost.</span></div>
      </details>
      <details className="surface-panel process-operation-table-panel">
        <summary className="panel-heading"><div><div className="eyebrow">PROCESS EXECUTION REGISTER</div><h3>Process operations</h3><p>Selected route scope · {exportOperations.length} of {routeOperations.length} operation(s).</p></div><button className="button-primary compact-button" disabled={!selectedLine} onClick={event=>{event.preventDefault();event.stopPropagation();openAddMenu();}}><Plus size={13}/> Add process ▾</button></summary>
        <div className="process-table-bulkbar">
          <label><input type="checkbox" checked={exportOperations.length>0&&exportOperations.every(op=>selectedOperationIds.includes(op.id))} onChange={e=>selectVisibleOperations(e.target.checked)}/> Select all visible</label>
          <select value={bulkStatus} onChange={e=>setBulkStatus(e.target.value)}><option value="">Bulk status…</option>{["Planned","Queued","Running","Complete","Quality hold","Rejected","Delayed"].map(value=><option key={value}>{value}</option>)}</select>
          <select value={bulkVendorId} onChange={e=>setBulkVendorId(e.target.value)}><option value="">Bulk vendor…</option>{vendors.map(v=><option key={v.id} value={v.id}>{v.company} · {v.contact}</option>)}</select>
          <label>Start <input type="datetime-local" value={bulkStart} onChange={e=>setBulkStart(e.target.value)}/></label>
          <label>Due <input type="datetime-local" value={bulkEnd} onChange={e=>setBulkEnd(e.target.value)}/></label>
          <button className="button-primary compact-button" disabled={!selectedVisibleOperations.length||(!bulkStatus&&!bulkVendorId&&!bulkStart&&!bulkEnd)} onClick={applyBulkUpdate}>Apply to {selectedVisibleOperations.length}</button>
          <button className="button-quiet compact-button" disabled={!selectedOperationIds.length} onClick={()=>setSelectedOperationIds([])}>Clear selection</button>
          <button className="button-quiet compact-button" disabled={!selectedVisibleOperations.length} onClick={finishSelectedOperations}><Check size={13}/> Finish selected</button>
          <button className="button-quiet compact-button" disabled={!exportOperations.length} onClick={exportCsv}><FileDown size={13}/> Export selected/visible CSV</button>
        </div>
        <div className="costing-table-wrap process-operation-table-wrap"><table className="costing-table process-operation-table"><thead><tr><th>SL / Select</th><th>Process</th><th>Category</th><th>Execution</th><th>Vendor</th><th>Start</th><th>Due</th><th>Qty</th><th>Price / {quantityUnit}</th><th>Process cost (transport excluded)</th><th>Transport amount</th><th>Combined amount</th><th>Status</th><th>Tolerance</th><th>Remarks</th><th>Actions</th></tr></thead><tbody>{exportOperations.map((op,index)=>{const vendor=vendors.find(v=>v.id===op.vendorId);const appliedRate=op.actualRatePerPart||op.ratePerPart;const amount=op.quantity*appliedRate;return <tr key={op.id} className={"process-operation-row status-row-"+op.status.toLowerCase().replaceAll(" ","-")}><td><label><input type="checkbox" checked={selectedOperationIds.includes(op.id)} onChange={()=>toggleOperationSelection(op.id)}/> {index+1}</label></td><td><span className="process-cell-identity"><ProcessIcon processId={op.processDefinitionId} processName={op.name} category={op.category} subcategory={op.subcategory} fallback={<Workflow size={14}/>} /><span><button className="process-row-open" onClick={()=>{setSelectedOperationId(op.id);setShowEditor(false);if(selectedOperationPanelRef.current)selectedOperationPanelRef.current.open=true;}}>{op.name}</button><small>OP-{String(op.sequence).padStart(3,"0")} · {op.subcategory||"No subcategory"}</small></span></span></td><td>{op.category||"—"}</td><td>{op.executionType||"Outsourced"}</td><td>{vendor?.company||"Unassigned"}</td><td>{shortDate(op.plannedStart)}</td><td>{shortDate(op.plannedEnd)}</td><td>{op.quantity.toLocaleString("en-IN")} {quantityUnit}</td><td>{money(appliedRate)}<small>{op.actualRatePerPart>0?"Actual rate":"Planned rate"}</small></td><td>{money(amount)}</td><td>{money(operationTransportAmount(op))}</td><td>{money(amount+operationTransportAmount(op))}</td><td><span className={"record-state status-tag status-"+op.status.toLowerCase().replaceAll(" ","-")}>{op.status}</span></td><td>{op.toleranceCategory||"Standard"}</td><td>{op.notes||"—"}</td><td><div className="process-row-actions"><button title="Move up" disabled={!canMoveOperation(op.id,-1)} onClick={()=>moveOperation(op.id,-1)}><ArrowUp size={12}/></button><button title="Move down" disabled={!canMoveOperation(op.id,1)} onClick={()=>moveOperation(op.id,1)}><ArrowDown size={12}/></button><button title="Edit process" onClick={()=>editActive(op.id)}><Wrench size={12}/></button><button title="Assign process logo" onClick={()=>onOpenIconStudio?.(op.processDefinitionId || processDefinitions.find(item=>item.processType===op.name&&item.category===op.category)?.id)}><Boxes size={12}/></button><button title="Create rework branch from this process" onClick={()=>startAddBranch("rework",op.id)}><GitBranch size={12}/></button><button title="Delete process" className="process-row-delete" onClick={()=>deleteOperation(op)}><Trash2 size={12}/></button></div></td></tr>;})}</tbody></table></div>
        {!exportOperations.length&&<div className="module-empty-state"><Workflow size={24}/><h3>{routeOperations.length?"No operations in this route scope":"No process operations yet"}</h3><p>Clear filters or add an operation to the selected PO component line.</p><button className="button-primary" onClick={clearAllFilters}>Reset filters</button></div>}
      </details>
      <div className="process-map-support-grids">
        <details className="surface-panel"><summary className="panel-heading"><div><div className="eyebrow">UPCOMING DELIVERY</div><h3>Upcoming delivery</h3><p>PO component lines ordered by due date.</p></div></summary>
          <div className="costing-table-wrap"><table className="costing-table"><thead><tr><th>PO</th><th>Component</th><th>Qty</th><th>Status</th></tr></thead><tbody>{purchaseOrders.flatMap(po=>po.lines.filter(line=>!line.deletedAt).map(line=>({po,line,component:components.find(c=>c.id===line.componentId)}))).sort((a,b)=>(a.line.targetDelivery||a.po.targetDelivery||"9999").localeCompare(b.line.targetDelivery||b.po.targetDelivery||"")).slice(0,20).map(item=>{
            const openLine=()=>{
              const firstOperation=operations.filter(operation=>operation.poId===item.po.id&&operation.poLineId===item.line.id&&operation.componentId===item.line.componentId).sort((a,b)=>a.sequence-b.sequence)[0];
              setCompanyId(item.po.companyId);setPoId(item.po.id);setPoLineId(item.line.id);setSelectedOperationId(firstOperation?.id||"");
              setExportScope("all");setSearch("");setCategorySearch("");
              setStatusFilters([]);setExecutionFilters([]);setCategoryFilters([]);setToleranceFilters([]);setPaymentFilters([]);setVendorFilters([]);setProcessTypeFilters([]);setSubcategoryFilters([]);
              setDateFrom("");setDateTo("");setMinQuantity("");setMaxQuantity("");setMinPrice("");setMaxPrice("");setMinAmount("");setMaxAmount("");
              setSimulationActive(false);setSimulationIndex(-1);setShowEditor(false);setShowAddMenu(false);setShowTransportEditor(false);
              if(firstOperation?.id&&selectedOperationPanelRef.current)selectedOperationPanelRef.current.open=true;
            };
            return <tr key={item.po.id+item.line.id} className="process-upcoming-delivery-row" role="button" tabIndex={0} aria-label={"Open PO "+item.po.number+" component "+(item.component?.partNumber||item.component?.name||"line")} onClick={openLine} onKeyDown={event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();openLine();}}}><td>{item.po.number}<small>{item.line.targetDelivery||item.po.targetDelivery||"No date"}</small></td><td>{item.component?.name||"Missing"}<small>{item.component?.partNumber||"—"}</small></td><td>{item.line.quantity.toLocaleString("en-IN")}</td><td>{item.line.jobStatus||"In progress"}</td></tr>;
          })}</tbody></table></div>
        </details>
        <details className="surface-panel"><summary className="panel-heading"><div><div className="eyebrow">DELAY & RISK</div><h3>Delayed operations</h3><p>Past due operations that are not marked complete.</p></div></summary>
          <div className="costing-table-wrap"><table className="costing-table"><thead><tr><th>Component</th><th>Process</th><th>Issue</th><th>Days</th><th>Action</th></tr></thead><tbody>{routeOperations.filter(op=>op.plannedEnd&&op.status!=="Complete"&&dateValue(op.plannedEnd).getTime()<Date.now()).map(op=><tr key={op.id}><td>{components.find(c=>c.id===op.componentId)?.partNumber||"—"}</td><td>{op.name}</td><td>{op.status}</td><td>{Math.floor((Date.now()-dateValue(op.plannedEnd).getTime())/86400000)}</td><td><button className="button-quiet compact-button" onClick={()=>{setSelectedOperationId(op.id);editActive();}}>Review</button></td></tr>)}</tbody></table></div>
        </details>
      </div>
      <details ref={selectedOperationPanelRef} className="surface-panel linked-operation-side">
        <summary className="panel-heading"><div><div className="eyebrow"><span className="eyebrow-mark"/> SELECTED OPERATION</div><h3>{activeOperation?.name || "Select an operation"}</h3><p>{activeOperation ? (activeOperation.category || "Process type not specified") + " · OP-" + String(activeOperation.sequence).padStart(3,"0") : "Select a route node or process row to inspect its linked details."}</p></div>{activeOperation && <button className="icon-control" aria-label="Edit selected operation" onClick={event=>{event.preventDefault();event.stopPropagation();editActive();}}><Wrench size={14}/></button>}</summary>
        {activeOperation ? <>
          <div className="linked-detail-grid"><div><small>VENDOR</small><strong>{selectedVendor?.company || "Not assigned"}</strong><span>{selectedVendor?.phone || "No vendor number linked"}</span></div><div><small>MACHINE / STATION</small><strong>{activeOperation.machine || "Not entered"}</strong></div><div><small>PLANNED SCHEDULE</small><strong>{shortDate(activeOperation.plannedStart)} – {shortDate(activeOperation.plannedEnd)}</strong><span>{daysBetween(activeOperation.plannedStart,activeOperation.plannedEnd) || "—"} calendar day(s)</span></div><div><small>ACTUAL SCHEDULE</small><strong>{shortDate(activeOperation.actualStart)} – {shortDate(activeOperation.actualEnd)}</strong></div><div><small>QUANTITY</small><strong>{activeOperation.quantity.toLocaleString("en-IN")} {quantityUnit}</strong><span>{activeOperation.completed.toLocaleString("en-IN")} completed</span></div><div><small>ACCEPTED / REJECTED</small><strong>{activeOperation.accepted.toLocaleString("en-IN")} / {activeOperation.rejected.toLocaleString("en-IN")}</strong></div><div><small>QUOTED / PLANNED RATE</small><strong>{money(activeOperation.ratePerPart)}</strong></div><div><small>ACTUAL RATE / PART</small><strong>{activeOperation.actualRatePerPart ? money(activeOperation.actualRatePerPart) : "Not entered"}</strong></div><div><small>PROCESS COST</small><strong>{money(activeOperation.quantity * (activeOperation.actualRatePerPart||activeOperation.ratePerPart))}</strong><span>{activeOperation.actualRatePerPart>0?"Actual process rate only":"Planned process rate only"}</span></div><div><small>TRANSPORT</small><strong>{vendors.find(v=>v.id===activeOperation.transportVendorId)?.company || "No transporter assigned"}</strong><span>{activeOperation.transportPickup || activeOperation.transportDelivery ? shortDate(activeOperation.transportPickup) + " → " + shortDate(activeOperation.transportDelivery) : "Not scheduled"} · {money(activeOperation.transportCost)}</span></div><div><small>PROCESS PAYMENT</small><strong>{activeOperation.paymentStatus || "Unpaid"}</strong><span>{money(activeOperation.paidAmount || 0)} paid · {activeOperation.paymentReference || "No payment reference"}</span></div><div><small>STATUS</small><strong>{activeOperation.status}</strong></div><div className="linked-detail-wide"><small>QUALITY / INSPECTION REQUIREMENT</small><strong>{activeOperation.qualityNotes || "No quality notes recorded"}</strong></div><div className="linked-detail-wide"><small>INSPECTION RESULT</small><strong>{activeOperation.inspectionResult || "Not entered"}</strong></div><div className="linked-detail-wide"><small>NOTES</small><strong>{activeOperation.notes || "No operation notes entered"}</strong></div></div>
          <div className="linked-side-actions"><button className="button-primary" onClick={() => editActive()}><Wrench size={14}/> Edit operation</button><button className="button-quiet" disabled={!canMoveOperation(activeOperation.id,-1)} onClick={()=>moveOperation(activeOperation.id,-1)}><ArrowUp size={14}/> Move earlier</button><button className="button-quiet" disabled={!canMoveOperation(activeOperation.id,1)} onClick={()=>moveOperation(activeOperation.id,1)}><ArrowDown size={14}/> Move later</button><button className="button-quiet" onClick={() => onSelectModule("costing",{companyId:selectedPO?.companyId,poId:selectedPO?.id,poLineId:selectedLine?.id,componentId:selectedComponent?.id,operationId:activeOperation.id,vendorId:activeOperation.vendorId})}><CircleDollarSign size={14}/> Quotes / costing</button><button className="button-quiet" onClick={() => onSelectModule("quality",{companyId:selectedPO?.companyId,poId:selectedPO?.id,poLineId:selectedLine?.id,componentId:selectedComponent?.id,operationId:activeOperation.id})}><ClipboardCheck size={14}/> Quality inspection</button>{activeOperation.vendorId&&onScheduleVendor&&<button className="button-quiet" onClick={()=>onScheduleVendor(activeOperation.vendorId,activeOperation.id,activeOperation.name)}><CalendarClock size={14}/> Vendor follow-up</button>}<button className="button-danger" onClick={() => deleteOperation(activeOperation)}><Trash2 size={14}/> Delete process</button></div>
          <div className="linked-quote-preview"><div className="panel-heading"><div><h3>Vendor quotations</h3><p>{selectedOperationQuotations.length} quote(s) linked to this operation</p></div></div>{selectedOperationQuotations.length ? selectedOperationQuotations.map(q => <div key={q.id} className="linked-quote-mini"><strong>{vendors.find(v=>v.id===q.vendorId)?.company || "Vendor archived"}</strong><span>{money(q.ratePerPart)}/part · {q.leadDays} lead day(s)</span><small>{q.quoteReference || "No quote reference"} · {q.status}</small></div>) : <div className="vendor-empty">No quotations recorded for this operation yet. Add a quote from Costing.</div>}</div>
        </> : <div className="module-empty-state"><Workflow size={28}/><h3>Select an operation</h3><p>Operation details, schedule, vendor link, quantities, quality and cost will appear here.</p></div>}
      </details>
    </div>
    <div className="linked-bottom-grid">
      <details className="surface-panel linked-cost-card"><summary className="panel-heading"><div><div className="eyebrow"><span className="eyebrow-mark"/> COST BREAKDOWN</div><h3>Entered route costs</h3><p>Only rates you entered or selected from quotations are counted.</p></div><CircleDollarSign size={18}/></summary><div className="linked-cost-row"><span>Process cost</span><strong>{money(totalProcessCost)}</strong></div><div className="linked-cost-row"><span>Transport cost</span><strong>{money(totalTransportCost)}</strong></div><div className="linked-cost-row linked-cost-total"><span>Process + transport total</span><strong>{money(componentTotalCost)}</strong></div><button className="button-quiet" onClick={() => onSelectModule("costing",{companyId:selectedPO?.companyId,poId:selectedPO?.id,poLineId:selectedLine?.id,componentId:selectedComponent?.id})}><CircleDollarSign size={14}/> Open detailed costing</button></details>
      <details className="surface-panel linked-timeline-card" id="linked-timeline"><summary className="panel-heading"><div><div className="eyebrow"><span className="eyebrow-mark"/> TIMELINE & DELIVERY</div><h3>Planned progress</h3><p>Schedule is based on saved operation dates, not estimated samples.</p></div><CalendarClock size={18}/></summary><div className="linked-timeline-facts"><div><small>FIRST PLANNED START</small><strong>{shortDate(timelineStart)}</strong></div><div><small>LAST OPERATION TARGET</small><strong>{shortDate(timelineEnd)}</strong></div><div><small>SUM OF OPERATION DAYS</small><strong>{durationDays || "—"} days</strong></div><div><small>PO DELIVERY TARGET</small><strong>{shortDate(finalDelivery)}</strong></div></div><div className={"linked-delivery-state " + (lateOps.length ? "linked-delivery-late" : "")}><span>{lateOps.length ? <ShieldAlert size={16}/> : <Activity size={16}/>}</span><div><strong>{lateOps.length ? "Delay risk detected" : allDone ? "All active-route operations complete" : "Delivery forecast awaits schedule data"}</strong><small>{lateOps.length ? lateOps.length + " operation(s) are past their planned target date." : "ETA can be assessed once operation schedules and dependencies are entered."}</small></div></div></details>
    </div>
    {inspectedMaterialTransportEntry&&<MaterialTransportRecordInspector entry={inspectedMaterialTransportEntry} anchor={transportPopupPoint} vendor={inspectedMaterialTransportVendor} directoryRoute={inspectedMaterialTransportRoute} onClose={()=>setInspectedMaterialTransportId("")} onOpenDirectory={()=>{setInspectedMaterialTransportId("");onSelectModule("transport-master",{companyId,poId,poLineId:selectedLine?.id,componentId:selectedLine?.componentId});}}/>}
    {inspectedTransportLeg&&<TransportRecordInspector leg={inspectedTransportLeg} anchor={transportPopupPoint} materialEntry={materialRouteEntries.find(entry=>entry.id===inspectedTransportLeg.materialEntryId)} sourceMaterialEntries={(inspectedTransportLeg.sourceMaterialEntryIds||[]).map(id=>materialRouteEntries.find(entry=>entry.id===id)).filter((entry):entry is MaterialCostEntryRecord=>Boolean(entry))} fromOperationName={routeOperations.find(row=>row.id===inspectedTransportLeg.anchorOperationId)?.name} toOperationName={routeOperations.find(row=>row.id===inspectedTransportLeg.targetOperationId)?.name} sourceOperationNames={(inspectedTransportLeg.sourceOperationIds||[]).map(id=>routeOperations.find(row=>row.id===id)?.name||id)} targetOperationNames={(inspectedTransportLeg.targetOperationIds||[]).map(id=>routeOperations.find(row=>row.id===id)?.name||id)} stopVendorNames={Object.fromEntries(vendors.map(vendor=>[vendor.id,vendor.company]))} stopOperationNames={Object.fromEntries(routeOperations.map(operation=>[operation.id,"OP-"+String(operation.sequence).padStart(3,"0")+" · "+operation.name]))} vendor={inspectedTransportVendor} directoryRoute={inspectedTransportRoute} legacyVendorRoute={inspectedLegacyVendorRoute} onClose={()=>setInspectedTransportId("")} onOpenDirectory={()=>{setInspectedTransportId("");onSelectModule("transport-master",{companyId,poId,poLineId:selectedLine?.id,componentId:selectedLine?.componentId});}}/>}
    <details className="surface-panel linked-process-table"><summary className="panel-heading"><div><div className="eyebrow"><span className="eyebrow-mark"/> DETAILED OPERATION LIST</div><h3>Process list ({routeOperations.length} operations)</h3><p>Values remain component- and PO-line-specific.</p></div><span className="module-number">{routeOperations.length} ROWS</span></summary>
      {routeOperations.length ? <div className="costing-table-wrap"><table className="costing-table"><thead><tr><th>Seq</th><th>Operation</th><th>Type</th><th>Vendor</th><th>Machine / station</th><th>Planned start</th><th>Planned target</th><th>Days</th><th>Qty</th><th>Accepted</th><th>Status</th><th>Payment</th><th>Planned rate</th><th>Actual rate</th><th>Process amount</th><th>Transport amount</th><th>Process + transport total</th></tr></thead><tbody>{routeOperations.map(op => <tr key={op.id} className={activeOperation?.id === op.id ? "linked-table-selected" : ""} onClick={() => setSelectedOperationId(op.id)}><td>{op.sequence}</td><td><button className="inline-module-link" onClick={e=>{e.stopPropagation();setSelectedOperationId(op.id);}}>{op.name}</button></td><td>{op.category || "—"}</td><td>{vendors.find(v=>v.id===op.vendorId)?.company || "Unassigned"}</td><td>{op.machine || "—"}</td><td>{shortDate(op.plannedStart)}</td><td>{shortDate(op.plannedEnd)}</td><td>{daysBetween(op.plannedStart,op.plannedEnd) || "—"}</td><td>{op.quantity.toLocaleString("en-IN")}</td><td>{op.accepted.toLocaleString("en-IN")}</td><td><span className={"record-state state-" + op.status.toLowerCase().replace(/\s+/g,"-")}>{op.status}</span></td><td>{op.paymentStatus || "Unpaid"}</td><td>{money(op.ratePerPart)}</td><td>{op.actualRatePerPart ? money(op.actualRatePerPart) : "Not entered"}</td><td>{money(op.quantity*(op.actualRatePerPart||op.ratePerPart))}</td><td>{money(operationTransportAmount(op))}</td><td>{money(op.quantity*(op.actualRatePerPart||op.ratePerPart)+operationTransportAmount(op))}</td></tr>)}</tbody></table></div> : <div className="vendor-empty">No operation rows for the selected PO component.</div>}
      {!firstMainRouteOperation && unanchoredTransportCost>0 && <div className="process-list-component-transport-summary"><div><strong>Component-start transport cost</strong><small>Saved transport leg is not assigned to a process operation.</small></div><strong>{money(unanchoredTransportCost)}</strong></div>}
    </details>
    <section className="process-export-print-only">
      <h1>AXIMACH · PROCESS MAP</h1>
      <p>{selectedComponent?.partNumber || "Component"} · {selectedComponent?.name || ""} · {selectedPO?.number || "No PO"} · {exportOperations.length} operation(s)</p>
      <table><thead><tr>{exportColumns.map(field=><th key={field.key}>{field.label}</th>)}</tr></thead>
        <tbody>{exportOperations.map(op=><tr key={op.id}>{exportColumns.map(field=><td key={field.key}>{String(exportValue(op,field.key) ?? "")}</td>)}</tr>)}</tbody>
      </table>
      <small>Generated from saved AXIMACH operation records. Current export scope and selected fields applied.</small>
    </section>
    <div className="module-safety-note"><ShieldCheck size={15}/><span>Each route is keyed by PO line and component ID; no example company, PO, part number, quote or vendor is preloaded. Server-wide cross-device sync requires the existing AXIMACH server to be deployed with persistent storage and configured in Communication & Follow-up.</span></div>
  </section>;
}
