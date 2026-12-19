import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Handle, MarkerType, Position, useNodesInitialized, useReactFlow } from "@xyflow/react";
import type { Connection, Edge, Node, NodeProps, NodeTypes } from "@xyflow/react";
import "@xyflow/react/style.css";
import { useReducedMotion } from "motion/react";
import ImmersiveWorkspaceControls from "./ImmersiveWorkspaceControls";
import { RouteLayoutPicker, useRouteLayout, type RouteLayoutMode } from "./RouteLayoutPicker";
import { RouteFlowShowcase } from "./RouteFlowShowcase";
import { buildRouteFlowOperationPositions, selectRouteFlowPhoneFocusNodeIds } from "./routeFlowLayout.js";
import { loadRouteFlowGraphLayout, saveRouteFlowGraphPosition } from "./routeFlowGraphLayout.mjs";
import { assignManufacturingGraphPorts, filterManufacturingGraphEdgesToFocus, routeRelationshipEdgeGeometry } from "./manufacturingGraphLayout.mjs";
import { createPaperSvg, createRoutePrintHtml, getRoutePaperDimensions } from "./routeExportPaper.mjs";
import { buildRouteExportConnectorGeometry, buildRouteExportGraphLayout } from "./routeExportLayout.mjs";
import type { RoutePaperOrientation, RoutePaperSize } from "./routeExportPaper.mjs";
import { downloadBlob, printHtmlDocument } from "./downloadExport";
import { RELATIONSHIP_CONNECTOR_DEFINITIONS, getRelationshipConnectorStyle } from "./routeRelationshipStyles.mjs";
import { ManufacturingGraphCanvas } from "./ManufacturingGraphCanvas";
import { ManufacturingGraphPorts } from "./ManufacturingGraphPorts";
import OperationInlineEditor from "./OperationInlineEditor";
import OperationQuickCreate from "./OperationQuickCreate";
import TransportRecordInspector from "./TransportRecordInspector";
import MaterialTransportRecordInspector from "./MaterialTransportRecordInspector";
import { transportPopupAnchor } from "./transportPopup";
import WorkspaceThemePicker from "./WorkspaceThemePicker";
import { useWorkspaceTheme } from "./workspaceTheme";
import { MaterialFlowMarker } from "./MaterialFlowMarker";
import SearchableMultiSelect from "./SearchableMultiSelect";
import { RouteConnectorLegend } from "./RouteConnectorLegend";
import { VehicleIcon as VehicleTypeIcon, getVehicleVisual, VEHICLE_TYPES } from "./TransportVehicle";
import VehicleTypePicker from "./VehicleTypePicker";
import { connectManufacturingGraphNodes } from "./manufacturingGraphConnections";
import { routeRelationshipRequiresCriteria, validateRouteRelationshipCriteria } from "./routeRelationshipValidation.mjs";
import { parseTransportStopManifestText } from "./transportStops.mjs";
import { resolveProcessColor } from "./processPalette";
import { Activity, ArrowLeft, ArrowRight, Box, Check, ChevronDown, CircleDashed, CircleDollarSign, ClipboardCheck, Factory, FileDown, GitBranch, GitMerge, GitPullRequest, Link2, MessageCircle, Network, Package, Plus, Route, Save, ShieldCheck, Sparkles, Split, Truck, Users, Waypoints, Workflow, X } from "lucide-react";
import {
  activeRows, makeId, nowIso, useManufacturingData,
  type ComponentTransportLegRecord, type MaterialCostEntryRecord, type MaterialProcessLinkRecord, type MaterialRecord, type OperationRecord, type RouteRelationshipRecord,
  type RouteRelationshipType, type RouteRelationshipStatus, type TransportTripDirection
} from "./manufacturingData";

type NavigationContext = { companyId?:string; poId?:string; poLineId?:string; componentId?:string; operationId?:string };
type Props = { onBack:()=>void; onNotice:(message:string)=>void; notice:string; onSelectModule:(id:string,context?:NavigationContext)=>void; initialContext?:NavigationContext };

const RELATIONSHIPS:Array<{id:RouteRelationshipType;label:string;description:string;symbol:string}> =
  RELATIONSHIP_CONNECTOR_DEFINITIONS.filter(item=>item.category==="route")
    .map(item=>({id:item.id as RouteRelationshipType,label:item.label,description:item.description,symbol:item.symbol}));
const STATUS_OPTIONS:RouteRelationshipStatus[]=["Active","Planned","Conditional","Disabled"];
const ROUTE_FLOW_GRAPH_LAYOUT_PREFIX="aximach.route-flow.graph-layout.v2:";
const relationLabel=(type:RouteRelationshipType)=>RELATIONSHIPS.find(item=>item.id===type)?.label||type;
const money=(amount:number)=>"₹"+Number(amount||0).toLocaleString("en-IN",{maximumFractionDigits:2});
const dateTime=(value?:string)=>value?new Date(value).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"}):"Not scheduled";

type FlowNode =
 | {kind:"material";id:string;entry:any}
 | {kind:"material-transport";id:string;entry:any}
 | {kind:"transport";id:string;leg:ComponentTransportLegRecord}
 | {kind:"operation";id:string;operation:OperationRecord}
 | {kind:"missing-material";id:string};
type RouteFlowNodeData = {title:string;detail:string;kind:string;accent:string;vehicleType?:string;tripCount?:number;pickupCount?:number;dropCount?:number;actionLabel?:string;onAction?:(element:HTMLElement)=>void;ports?:Array<{id:string;type:"source"|"target";position:"left"|"right"|"top"|"bottom";offset:number}>};
type RouteFlowGraphNode = Node<RouteFlowNodeData,"routeStage">;
function RouteFlowGraphStage({data}:NodeProps<RouteFlowGraphNode>) {
  const transport = data.kind.includes("TRANSPORT");
  const material = data.kind.includes("MATERIAL");
  if(transport){
    const vehicleType=data.vehicleType||"truck";
    const visual=getVehicleVisual(vehicleType);
    const description=[data.title,data.detail].filter(Boolean).join(" · ");
    return <div className={"route-flow-transport-icon-node vehicle-"+visual.className}
      data-vehicle={vehicleType} style={{"--vehicle-color":visual.color} as CSSProperties}>
      <ManufacturingGraphPorts ports={data.ports} transport/>
      <button type="button" className="nodrag" title={description||vehicleType}
        aria-label={"Open "+vehicleType+" transport details: "+description}
        onPointerDown={event=>event.stopPropagation()}
        onClick={event=>{event.stopPropagation();data.onAction?.(event.currentTarget);}}>
        <VehicleTypeIcon vehicleType={vehicleType} size={31}/>
        {(data.tripCount||0)>1&&<small className="route-flow-transport-trip-count">×{data.tripCount}</small>}
        {((data.pickupCount||0)>1||(data.dropCount||0)>1)&&<small className="ax-transport-endpoint-count" aria-hidden="true">{(data.pickupCount||0)+"→"+(data.dropCount||0)}</small>}
      </button>
    </div>;
  }
  return <article className={"route-flow-graph-node"+(material?" is-material":"")} style={{"--route-accent":data.accent} as CSSProperties}>
    <ManufacturingGraphPorts ports={data.ports}/>
    <div className="route-flow-node-heading"><span>{material?<Package size={14}/>:<Workflow size={14}/>}</span><span>{data.kind}</span></div><strong title={data.title}>{data.title}</strong><small title={data.detail}>{data.detail}</small>
    {data.actionLabel&&data.onAction&&<button type="button" className="nodrag" onPointerDown={event=>event.stopPropagation()} onClick={event=>{event.stopPropagation();data.onAction?.(event.currentTarget);}}>{data.actionLabel}</button>}
  </article>;
}
const ROUTE_FLOW_NODE_TYPES = {routeStage:RouteFlowGraphStage} satisfies NodeTypes;

function RouteFlowFitController({revision,compact,focusNodeIds}:{revision:string;compact:boolean;focusNodeIds:string[]}) {
  const {fitView,getNodes}=useReactFlow<RouteFlowGraphNode,Edge>();
  const nodesInitialized=useNodesInitialized({includeHiddenNodes:true});
  const focusKey=focusNodeIds.join("|");
  useEffect(()=>{
    if(compact&&!nodesInitialized)return;
    let secondFrame=0;
    let cancelled=false;
    const firstFrame=window.requestAnimationFrame(()=>{
      secondFrame=window.requestAnimationFrame(()=>{
        if(cancelled)return;
        const allNodes=getNodes();
        const nodeById=new Map(allNodes.map(node=>[node.id,node]));
        const focusedNodes=compact
          ?focusNodeIds.map(id=>nodeById.get(id)).filter((node):node is RouteFlowGraphNode=>Boolean(node))
          :[];
        // Fit the actual measured nodes through React Flow. The previous
        // hand-built camera transform left the SVG edges visible while every
        // selected operation card remained below the Android canvas.
        if(compact&&focusedNodes.length===focusNodeIds.length&&focusedNodes.length>0){
          void fitView({nodes:focusedNodes,padding:.18,minZoom:.22,maxZoom:.9,duration:260});
          return;
        }
        void fitView({padding:.16,minZoom:.12,maxZoom:1.35,duration:220});
      });
    });
    return ()=>{
      cancelled=true;
      window.cancelAnimationFrame(firstFrame);
      if(secondFrame)window.cancelAnimationFrame(secondFrame);
    };
  },[fitView,getNodes,revision,compact,focusKey,nodesInitialized]);
  return null;
}

function vehicleClassFor(value:string) { return getVehicleVisual(value).className; }

function RouteCurve({type,transport=false,label,vehicleType="",tripCount=0,transportLegId,materialTransportId,layout="orthogonal",onTransportClick}:{type:RouteRelationshipType;transport?:boolean;label?:string;vehicleType?:string;tripCount?:number;transportLegId?:string;materialTransportId?:string;layout?:RouteLayoutMode;onTransportClick?:(id:string,kind:"leg"|"material",element:HTMLElement)=>void}) {
  const reduceMotion = useReducedMotion();
  const style=transport?"transport":type;

  const curvePath=layout==="orthogonal"?"M4 36 L54 36 L54 12 L88 12 L88 36 L132 36":layout==="horizontal"?"M4 36 L132 36":style==="feedback"?"M4 35 C20 -2 48 -5 68 28 C84 55 112 60 132 25"
    :style==="rework"?"M4 37 C36 67 92 2 132 31"
    :style==="alternate"?"M4 36 C35 -15 93 -12 132 31"
    :style==="dependency"?"M4 36 C42 36 92 6 132 31"
    :style==="parallel"?"M4 28 C42 -12 91 47 132 23"
    :style==="merge"?"M4 12 C40 12 48 34 68 34 C90 34 96 54 132 54"
    :style==="split"?"M4 34 C40 34 48 10 68 10 C90 10 98 54 132 54"
    :style==="conditional"?"M4 36 C42 -10 91 76 132 31"
    :style==="successor"?"M4 36 C42 36 91 36 132 31":"M4 36 C42 -5 91 77 132 31";
  return <div className={"route-flow-curve route-flow-curve-"+style} aria-label={transport?"Transport connection":relationLabel(type)}>
    <svg viewBox="0 0 140 66" role="img" aria-hidden="true">
      <path className="route-flow-curve-shadow" d={curvePath}/>
      {style==="parallel"&&<path className="route-flow-curve-secondary" d="M4 43 C42 3 91 86 132 38"/>}
      <path className="route-flow-curve-path" d={curvePath}/>
      <path className="route-flow-curve-head" d="M119 18 L133 31 L115 39"/>
      {style==="feedback"&&<path className="route-flow-curve-feedback-head" d="M8 26 L3 35 L15 37"/>}
      {style==="conditional"&&<path className="route-flow-curve-diamond" d="M69 22 L76 29 L69 36 L62 29 Z"/>}
      {style==="merge"&&<path className="route-flow-curve-branch" d="M56 12 L68 34 L80 12"/>}
      {style==="split"&&<path className="route-flow-curve-branch" d="M56 54 L68 32 L80 54"/>}
      {!reduceMotion && <circle className="route-flow-curve-pulse" r="4"><animateMotion dur="2.3s" repeatCount="indefinite" path={curvePath}/></circle>}
    </svg>
    {transport&&(transportLegId||materialTransportId?<button type="button" className={"route-flow-vehicle-marker route-flow-vehicle-marker-button vehicle-"+vehicleClassFor(vehicleType)} title={(vehicleType||"Transport vehicle")+" · "+tripCount+" trip(s) · Open details"} aria-label="Open this transport popup" onPointerDown={event=>event.stopPropagation()} onClick={event=>{event.stopPropagation();onTransportClick?.(transportLegId||materialTransportId!,transportLegId?"leg":"material",event.currentTarget);}}><VehicleTypeIcon vehicleType={vehicleType} size={17}/></button>:<span className={"route-flow-vehicle-marker vehicle-"+vehicleClassFor(vehicleType)} title={(vehicleType||"Transport vehicle")+" · "+tripCount+" trip(s)"}><VehicleTypeIcon vehicleType={vehicleType} size={17}/></span>)}
    {!transport&&<small>{label||relationLabel(type)}</small>}
  </div>;
}

export default function RouteFlowWorkspace({onBack,onNotice,notice,onSelectModule,initialContext}:Props) {
  const {data,update,syncStatus}=useManufacturingData();
  const [mobileExitPortalHost,setMobileExitPortalHost]=useState<HTMLElement|null>(null);
  useEffect(()=>{setMobileExitPortalHost(document.body);},[]);
  // React Flow publishes nodes when its input arrays change. Keep the underlying
  // source-row collections referentially stable across unrelated component renders.
  const companies=useMemo(()=>activeRows(data.companies),[data.companies]);
  const orders=useMemo(()=>activeRows(data.purchaseOrders),[data.purchaseOrders]);
  const vendors=useMemo(()=>activeRows(data.vendors),[data.vendors]);
  const processDefinitions=useMemo(()=>activeRows(data.processDefinitions||[]),[data.processDefinitions]);
  const operations=useMemo(()=>activeRows(data.operations),[data.operations]);
  const materials=useMemo(()=>activeRows(data.materialCostEntries),[data.materialCostEntries]);
  const materialMasterRecords=useMemo(()=>activeRows(data.materials||[]),[data.materials]);
  const legs=useMemo(()=>activeRows(data.transportLegs||[]),[data.transportLegs]);
  const allMaterialProcessLinks=useMemo(()=>activeRows(data.materialProcessLinks||[]),[data.materialProcessLinks]);
  const routes=useMemo(()=>activeRows(data.transportRoutes||[]),[data.transportRoutes]);
  const [companyPick,setCompanyPick]=useState(initialContext?.companyId||"");
  const [poPick,setPoPick]=useState(initialContext?.poId||"");
  const [linePick,setLinePick]=useState(initialContext?.poLineId||"");
  const appliedContextKey=useRef("");
  useEffect(()=>{
    const context=initialContext||{};
    const contextKey=JSON.stringify({companyId:context.companyId,poId:context.poId,poLineId:context.poLineId,componentId:context.componentId,operationId:context.operationId});
    if(appliedContextKey.current===contextKey)return;
    const targetComponent=context.componentId?data.components.find(row=>row.id===context.componentId):undefined;
    const componentLines=context.componentId?orders.flatMap(po=>po.lines.filter(line=>!line.deletedAt&&line.componentId===context.componentId).map(line=>({po,line}))):[];
    const componentOnlyLine=componentLines.length===1?componentLines[0]:undefined;
    const targetPO=(context.poId?orders.find(row=>row.id===context.poId):undefined)
      || (context.poLineId?orders.find(row=>row.lines.some(line=>line.id===context.poLineId)):undefined)
      || (context.operationId?orders.find(row=>row.id===operations.find(op=>op.id===context.operationId)?.poId):undefined)
      || (!context.poId&&!context.poLineId&&!context.operationId?componentOnlyLine?.po:undefined);
    // Explicit PO / line / operation IDs must resolve exactly. A component
    // shared by several PO lines is not enough to choose one route automatically.
    if((context.poId||context.poLineId||context.operationId)&&!targetPO)return;
    if(context.componentId&&!targetComponent)return;
    const matchingComponentLines=targetPO&&context.componentId?targetPO.lines.filter(line=>!line.deletedAt&&line.componentId===context.componentId):[];
    const uniqueComponentLine=matchingComponentLines.length===1?matchingComponentLines[0]:undefined;
    const targetLine=targetPO?.lines.find(row=>row.id===context.poLineId)
      || (context.operationId?targetPO?.lines.find(row=>row.id===operations.find(op=>op.id===context.operationId)?.poLineId):undefined)
      || uniqueComponentLine;
    setCompanyPick(targetPO?.companyId||context.companyId||targetComponent?.companyId||"");
    setPoPick(targetPO?.id||"");
    setLinePick(targetLine?.id||"");
    setBranchPick("Main route");
    setInspectedTransportId("");setInspectedMaterialTransportId("");setSelectedMaterialLinkId("");
    setShowRelationshipEditor(false);setShowTransportEditor(false);setShowAddOperation(false);
    appliedContextKey.current=contextKey;
  },[initialContext?.companyId,initialContext?.poId,initialContext?.poLineId,initialContext?.componentId,initialContext?.operationId,data.updatedAt]);
  const [branchPick,setBranchPick]=useState("Main route");
  const [selectedMaterialLinkId,setSelectedMaterialLinkId]=useState("");
  const [fromOperationId,setFromOperationId]=useState("");
  const [toOperationId,setToOperationId]=useState("");
  const [relationshipType,setRelationshipType]=useState<RouteRelationshipType>("main");
  const [relationshipStatus,setRelationshipStatus]=useState<RouteRelationshipStatus>("Planned");
  const [relationshipCondition,setRelationshipCondition]=useState("");
  const [relationshipNotes,setRelationshipNotes]=useState("");
  const [transportFromMaterialIds,setTransportFromMaterialIds]=useState<string[]>([]);
  const [transportFromOperationIds,setTransportFromOperationIds]=useState<string[]>([]);
  const [transportToOperationIds,setTransportToOperationIds]=useState<string[]>([]);
  const [transportWaypointsText,setTransportWaypointsText]=useState("");
  const [transportStopsText,setTransportStopsText]=useState("");
  const [transportVendorId,setTransportVendorId]=useState("");
  const [transportRouteId,setTransportRouteId]=useState("");
  const [transportFrom,setTransportFrom]=useState("");
  const [transportTo,setTransportTo]=useState("");
  const [vehicleType,setVehicleType]=useState("4-wheeler / Car");
  const [tripDirection,setTripDirection]=useState<TransportTripDirection>("One-way");
  const [tripCount,setTripCount]=useState("1");
  const [transportAmount,setTransportAmount]=useState("");
  const [pickupAt,setPickupAt]=useState("");
  const [deliveryAt,setDeliveryAt]=useState("");
  const [transportNotes,setTransportNotes]=useState("");
  const mapViewportRef=useRef<HTMLDivElement|null>(null);
  const [workspaceTheme,setWorkspaceTheme]=useWorkspaceTheme();
  const darkGraph=workspaceTheme==="dark";
  const [compactGraphViewport,setCompactGraphViewport]=useState(()=>typeof window!=="undefined"&&window.matchMedia("(max-width:760px)").matches);
  useEffect(()=>{
    const syncViewport=()=>setCompactGraphViewport(window.matchMedia("(max-width:760px)").matches);
    window.addEventListener("resize",syncViewport);
    window.addEventListener("orientationchange",syncViewport);
    return ()=>{window.removeEventListener("resize",syncViewport);window.removeEventListener("orientationchange",syncViewport);};
  },[]);
  const [inspectedTransportId,setInspectedTransportId]=useState("");
  const [inspectedMaterialTransportId,setInspectedMaterialTransportId]=useState("");
  const [transportPopupPoint,setTransportPopupPoint]=useState<{x:number;y:number}>({x:8,y:8});
  const [editingOperation,setEditingOperation]=useState<OperationRecord|null>(null);
  const [showAddOperation,setShowAddOperation]=useState(false);
  const [exportFormat,setExportFormat]=useState<"svg"|"png"|"pdf"|"csv"|"json">("svg");
  const [exportPaperSize,setExportPaperSize]=useState<RoutePaperSize>("A3");
  const [exportOrientation,setExportOrientation]=useState<RoutePaperOrientation>("landscape");
  const [routeCanvasMode,setRouteCanvasMode]=useState<"cards"|"graph">("graph");
  const [showAllMobileConnections,setShowAllMobileConnections]=useState(false);
  const [showRelationshipEditor,setShowRelationshipEditor]=useState(false);
  const [showTransportEditor,setShowTransportEditor]=useState(false);
  const routeViewportRef=useRef<HTMLDivElement|null>(null);
  const [routeZoom,setRouteZoom]=useState(()=>typeof window!=="undefined"&&window.matchMedia("(max-width:760px)").matches?.82:1);
  const [routeLayout,setRouteLayout]=useRouteLayout();
  const [relationshipOverlay,setRelationshipOverlay]=useState<Array<{id:string;type:RouteRelationshipType;path:string;arrow:string;label:string;x:number;y:number}>>([]);
  const [relationshipOverlaySize,setRelationshipOverlaySize]=useState({width:0,height:0});

  const company=companies.find(row=>row.id===companyPick);
  const companyId=company?.id||"";
  const companyOrders=orders.filter(row=>row.companyId===companyId);
  const order=companyOrders.find(row=>row.id===poPick);
  const poId=order?.id||"";
  const lineOptions=(order?.lines||[]).filter(line=>!line.deletedAt);
  const line=lineOptions.find(row=>row.id===linePick);
  const poLineId=line?.id||"";
  useEffect(()=>setShowAllMobileConnections(false),[poLineId]);
  const component=data.components.find(row=>row.id===line?.componentId);
  const componentId=component?.id||"";
  const routeGraphLayoutStorageKey=companyId&&poId&&poLineId
     ?ROUTE_FLOW_GRAPH_LAYOUT_PREFIX+encodeURIComponent([companyId,poId,poLineId,compactGraphViewport?"mobile":"desktop"].join("|"))
     :"";
  const [routeGraphLayoutRevision,setRouteGraphLayoutRevision]=useState(0);
  const [routeGraphResetRevision,setRouteGraphResetRevision]=useState(0);
  const routeGraphSavedPositions=useMemo(()=>{
    if(!routeGraphLayoutStorageKey||typeof window==="undefined")return {};
    try{return loadRouteFlowGraphLayout(window.localStorage.getItem(routeGraphLayoutStorageKey));}
    catch{return {};}
  },[routeGraphLayoutStorageKey,routeGraphLayoutRevision]);
  const resetRouteGraphLayout=()=>{
    if(!routeGraphLayoutStorageKey||typeof window==="undefined")return;
    try{window.localStorage.removeItem(routeGraphLayoutStorageKey);}catch{/* Reset still applies to the current in-memory graph. */}
    setRouteGraphLayoutRevision(value=>value+1);
    setRouteGraphResetRevision(value=>value+1);
    onNotice("Route Flow node positions reset to the selected automatic layout.");
  };

  const componentLineCount=lineOptions.filter(row=>row.componentId===componentId).length;
  const componentGlobalLineCount=orders.reduce((count,poRow)=>count+poRow.lines.filter(row=>!row.deletedAt&&row.componentId===componentId).length,0);
  const routeOperations=useMemo(()=>operations.filter(row=>row.poId===poId&&row.poLineId===poLineId&&row.componentId===componentId).sort((a,b)=>a.sequence-b.sequence),[operations,poId,poLineId,componentId]);
  const branches=useMemo(()=>[...new Set(["Main route",...routeOperations.map(row=>row.branch||"Main route")])],[routeOperations]);
  const branch=branches.includes(branchPick)?branchPick:"Main route";
  const lane=useMemo(()=>routeOperations.filter(row=>(row.branch||"Main route")===branch),[routeOperations,branch]);
  const routeMaterials=useMemo(()=>materials.filter(entry=>entry.scope==="process-map"&&entry.componentId===componentId&&(
    (entry.poLineId===poLineId&&(!entry.poId||entry.poId===poId))
    ||(!entry.poLineId&&entry.poId===poId&&componentLineCount===1)
    ||(!entry.poLineId&&!entry.poId&&componentGlobalLineCount===1)
  )&&(!line?.partId||!entry.partId||entry.partId===line.partId)).sort((a,b)=>a.createdAt.localeCompare(b.createdAt)),[materials,componentId,poLineId,poId,componentLineCount,componentGlobalLineCount,line?.partId]);
  const routeLegs=useMemo(()=>legs.filter(leg=>leg.poId===poId&&(leg.poLineId===poLineId||(!leg.poLineId&&componentGlobalLineCount===1))&&leg.componentId===componentId&&(!leg.anchorOperationId&&!leg.targetOperationId||routeOperations.some(operation=>operation.id===leg.anchorOperationId||operation.id===leg.targetOperationId)||leg.placement==="start")).sort((a,b)=>(a.sequence||0)-(b.sequence||0)),[legs,poId,poLineId,componentGlobalLineCount,componentId,routeOperations]);
  const routeMaterialProcessLinks=useMemo(()=>allMaterialProcessLinks.filter(link=>{
    if(link.poId!==poId||link.poLineId!==poLineId||link.componentId!==componentId)return false;
    const linkedBom=(data.bomLines||[]).find(row=>row.id===link.bomLineId);
    return !line?.partId||!linkedBom?.partId||linkedBom.partId===line.partId;
  }),[allMaterialProcessLinks,poId,poLineId,componentId,data.bomLines,line?.partId]);
  const materialProcessPartLabels=useMemo(()=>Object.fromEntries(routeMaterialProcessLinks.map(link=>{
    const bom=(data.bomLines||[]).find(row=>row.id===link.bomLineId);
    const part=bom?.partId?data.componentParts.find(row=>row.id===bom.partId):undefined;
    return [link.id,part?((part.partNumber?part.partNumber+" · ":"")+part.name):"Whole component"];
  })),[routeMaterialProcessLinks,data.bomLines,data.componentParts]);
  const materialLinksAt=(operationId:string,placement:"before"|"after")=>routeMaterialProcessLinks.filter(link=>link.operationId===operationId&&link.placement===placement);
  const renderMaterialProcessLink=(link:MaterialProcessLinkRecord)=>{const material=materialMasterRecords.find(row=>row.id===link.materialId);return material?<MaterialFlowMarker key={link.id} link={link} material={material} componentQuantity={line?.quantity||0} partLabel={materialProcessPartLabels[link.id]} selected={selectedMaterialLinkId===link.id} onSelect={()=>setSelectedMaterialLinkId(current=>current===link.id?"":link.id)}/>:null;};
  const inspectedTransportLeg=routeLegs.find(leg=>leg.id===inspectedTransportId);
  const inspectedTransportVendor=inspectedTransportLeg?vendors.find(vendor=>vendor.id===inspectedTransportLeg.vendorId):undefined;
  const inspectedTransportRoute=inspectedTransportLeg?routes.find(route=>route.id===inspectedTransportLeg.routeId):undefined;
  const inspectedLegacyVendorRoute=inspectedTransportLeg?inspectedTransportVendor?.transportRoutes?.find(route=>route.id===inspectedTransportLeg.routeId):undefined;
  const inspectedMaterialTransportEntry=routeMaterials.find(entry=>entry.id===inspectedMaterialTransportId);
  const inspectedMaterialTransportVendor=inspectedMaterialTransportEntry?vendors.find(vendor=>vendor.id===inspectedMaterialTransportEntry.transportVendorId):undefined;
  const inspectedMaterialTransportRoute=inspectedMaterialTransportEntry?inspectedMaterialTransportVendor?.transportRoutes?.find(route=>route.fromLocation===inspectedMaterialTransportEntry.transportFrom&&route.toLocation===inspectedMaterialTransportEntry.transportTo&&route.vehicleType===inspectedMaterialTransportEntry.transportVehicleType):undefined;
  const relationships=useMemo(()=>activeRows(data.routeRelationships||[]).filter(link=>link.poId===poId&&link.poLineId===poLineId&&routeOperations.some(op=>op.id===link.fromOperationId||op.id===link.toOperationId)),[data.routeRelationships,poId,poLineId,routeOperations]);
  const routeNodes=useMemo<FlowNode[]>(()=>{
    const nodes:FlowNode[]=[];
    const addMaterial=(entry:any)=>{
      nodes.push({kind:"material",id:"material-"+entry.id,entry});
      if(entry.transportVendorId||entry.transportFrom||entry.transportTo||entry.transportVehicleType||Number(entry.transportCost)>0||entry.transportPickupAt||entry.transportDeliveryAt)
        nodes.push({kind:"material-transport",id:"material-transport-"+entry.id,entry});
      routeLegs.filter(leg=>leg.materialEntryId===entry.id).forEach(leg=>nodes.push({kind:"transport",id:"transport-"+leg.id,leg}));
    };
    const startLegs=routeLegs.filter(leg=>!leg.materialEntryId&&(leg.placement||(!leg.anchorOperationId?"start":"after"))==="start");
    startLegs.forEach(leg=>nodes.push({kind:"transport",id:"transport-"+leg.id,leg}));
    const initialMaterials=routeMaterials.filter(entry=>!entry.anchorOperationId);
    if(poLineId&&!initialMaterials.length&&!lane.length)nodes.push({kind:"missing-material",id:"missing-material"});
    initialMaterials.forEach(addMaterial);
    lane.forEach(operation=>{
      routeLegs.filter(leg=>!leg.materialEntryId&&leg.targetOperationId===operation.id&&!lane.some(row=>row.id===leg.anchorOperationId)).forEach(leg=>nodes.push({kind:"transport",id:"transport-"+leg.id,leg}));
      routeLegs.filter(leg=>!leg.materialEntryId&&leg.placement==="before"&&leg.anchorOperationId===operation.id).forEach(leg=>nodes.push({kind:"transport",id:"transport-"+leg.id,leg}));
      nodes.push({kind:"operation",id:operation.id,operation});
      routeLegs.filter(leg=>!leg.materialEntryId&&(leg.placement||"after")==="after"&&leg.anchorOperationId===operation.id).forEach(leg=>nodes.push({kind:"transport",id:"transport-"+leg.id,leg}));
      routeMaterials.filter(entry=>entry.anchorOperationId===operation.id).forEach(addMaterial);
    });
    return nodes;
  },[routeMaterials,routeLegs,lane,poLineId]);
  const transportChoices = [
    ...routes.filter(route=>route.active!==false).map(route=>({
      id:route.id,vendorId:route.vendorId,fromLocation:route.fromLocation,toLocation:route.toLocation,
      tripDirection:route.tripDirection,waypoints:route.waypoints||[],vehicleType:route.vehicleType,fixedAmount:route.fixedAmount,legacy:false as const
    })),
    ...vendors.flatMap(vendor=>(vendor.transportRoutes||[]).map(route=>({
      id:route.id,sourceRouteId:route.id,vendorId:vendor.id,fromLocation:route.fromLocation,toLocation:route.toLocation,
      tripDirection:route.tripDirection||"One-way" as const,waypoints:[],vehicleType:route.vehicleType,fixedAmount:route.fixedCost,legacy:true as const
    })))
  ];
  const selectedTransportRoute=transportChoices.find(route=>route.id===transportRouteId);
  const locationHints=[...new Set([...transportChoices.flatMap(route=>[route.fromLocation,route.toLocation]),...vendors.map(v=>v.address).filter(Boolean)])];

  const relationFor=(fromId:string,toId:string):RouteRelationshipRecord|undefined=>
    relationships.find(link=>link.poId===poId&&link.poLineId===poLineId&&link.componentId===componentId&&link.fromOperationId===fromId&&link.toOperationId===toId&&link.status!=="Disabled");
  const connectorFor=(index:number)=>{
    const current=routeNodes[index],next=routeNodes[index+1];
    const transport=current?.kind==="transport"||next?.kind==="transport"||current?.kind==="material-transport"||next?.kind==="material-transport";
    let fromId=current?.kind==="operation"?current.operation.id:"";
    let toId=next?.kind==="operation"?next.operation.id:"";
    if(!fromId){for(let i=index-1;i>=0;i--)if(routeNodes[i].kind==="operation"){fromId=(routeNodes[i] as Extract<FlowNode,{kind:"operation"}>).operation.id;break;}}
    if(!toId){for(let i=index+1;i<routeNodes.length;i++)if(routeNodes[i].kind==="operation"){toId=(routeNodes[i] as Extract<FlowNode,{kind:"operation"}>).operation.id;break;}}
    const relation=fromId&&toId?relationFor(fromId,toId):undefined;
    const defaultType:RouteRelationshipType=branch.toLowerCase().includes("rework")?"rework":branch==="Main route"?"main":"alternate";
    const transportNode=current?.kind==="transport"?current:null;
    const materialTransportNode=current?.kind==="material-transport"?current:null;
    const vehicleType=transportNode?.kind==="transport"?transportNode.leg.vehicleType:materialTransportNode?.kind==="material-transport"?materialTransportNode.entry.transportVehicleType||"":"";
    const tripCount=transportNode?.kind==="transport"?transportNode.leg.tripCount:materialTransportNode?.kind==="material-transport"?1:0;
    return {transport,relation,type:relation?.relationshipType||defaultType,label:relation?.label,vehicleType,tripCount,transportLegId:transportNode?.kind==="transport"?transportNode.leg.id:undefined,materialTransportId:materialTransportNode?.kind==="material-transport"?materialTransportNode.entry.id:undefined};
  };

  const routeFlowGraph = useMemo(()=>{
    // Infer a part lane only from an existing BOM → process link. If one
    // operation serves several part BOMs it remains a shared process node;
    // operations without part-specific links stay in the component-wide lane.
    const operationPartIds=new Map<string,Set<string>>();
    routeMaterialProcessLinks.forEach(link=>{
      const partId=data.bomLines.find(row=>row.id===link.bomLineId)?.partId;
      if(!partId)return;
      const ids=operationPartIds.get(link.operationId)||new Set<string>();
      ids.add(partId);operationPartIds.set(link.operationId,ids);
    });
    routeMaterials.forEach(entry=>{
      if(!entry.partId||!entry.anchorOperationId)return;
      const ids=operationPartIds.get(entry.anchorOperationId)||new Set<string>();
      ids.add(entry.partId);operationPartIds.set(entry.anchorOperationId,ids);
    });
    const operationPartId=(operationId:string)=>{
      const ids=[...(operationPartIds.get(operationId)||[])];
      return ids.length===1?ids[0]:ids.length>1?"__shared__":"__component__";
    };
    const lineOperations=routeOperations.filter(operation=>!operation.deletedAt)
      .map(operation=>({...operation,partId:operationPartId(operation.id)}));
    const primaryLineOperations=lineOperations.filter(operation=>operation.relationType!=="subprocess");
    const mainOperations=primaryLineOperations.filter(operation=>(operation.branch||"Main route")==="Main route").sort((a,b)=>a.sequence-b.sequence);
    const mainOperationsForPart=(partId?:string)=>primaryLineOperations.filter(operation=>(operation.branch||"Main route")==="Main route"&&(operation.partId===partId||operation.partId==="__component__"||operation.partId==="__shared__")).sort((a,b)=>a.sequence-b.sequence);
    const targetOperationsForMaterial=(entry:any)=>{
      const matchingBomIds=new Set((data.bomLines||[]).filter(bom=>
        bom.componentId===entry.componentId&&bom.materialId===entry.materialId&&
        (!entry.partId||!bom.partId||bom.partId===entry.partId)
      ).map(bom=>bom.id));
      const linkedOperations=routeMaterialProcessLinks
        .filter(link=>link.materialId===entry.materialId&&matchingBomIds.has(link.bomLineId))
        .map(link=>lineOperations.find(operation=>operation.id===link.operationId))
        .filter((operation):operation is NonNullable<typeof operation>=>Boolean(operation));
      const anchored=lineOperations.find(operation=>operation.id===entry.anchorOperationId);
      const explicit=[...(anchored?[anchored]:[]),...linkedOperations];
      const unique=[...new Map(explicit.map(operation=>[operation.id,operation])).values()];
      if(unique.length)return unique;
      const fallback=mainOperationsForPart(entry.partId)[0]||mainOperations[0];
      return fallback?[fallback]:[];
    };
    const portrait=compactGraphViewport;
    const denseGraph=portrait||primaryLineOperations.length>12||relationships.filter(link=>link.status!=="Disabled").length>18;
    // Phones use one vertical column per part + branch. Desktop keeps the
    // selected layout, with each part path placed in its own lane.
    const operationPositions=buildRouteFlowOperationPositions(primaryLineOperations,portrait?"vertical":routeLayout,portrait);
    const primaryOperationPoint=(operation:OperationRecord)=>{
      const point=operationPositions[operation.id]||{x:130,y:145};
      return portrait?{x:point.x+380,y:point.y}:point;
    };
    // Sub-process records are real PO-line stages too. Keep them out of the
    // primary sequence sorter, but place each child beside its recorded parent
    // and draw its persisted parentId as an explicit dependency edge below.
    const subprocessIndex=(operation:OperationRecord)=>{
      if(!operation.parentId)return 0;
      return lineOperations.filter(row=>row.relationType==="subprocess"&&row.parentId===operation.parentId)
        .slice().sort((a,b)=>a.sequence-b.sequence).findIndex(row=>row.id===operation.id);
    };
    const operationPoint=(operation:OperationRecord)=>{
      if(operation.relationType!=="subprocess")return primaryOperationPoint(operation);
      const parent=primaryLineOperations.find(row=>row.id===operation.parentId);
      if(parent){
        const parentPoint=primaryOperationPoint(parent);
        const childIndex=Math.max(0,subprocessIndex(operation));
        const primaryBottom=Math.max(145,...Object.values(operationPositions).map(point=>point.y));
        // Reserve a dedicated child-stage band below the entire primary route.
        // The parent remains the real graph endpoint; this avoids cards covering
        // the next operation in a vertical phone route or horizontal desktop lane.
        return {x:parentPoint.x,y:primaryBottom+220+childIndex*190};
      }
      const orphanIndex=lineOperations.filter(row=>row.relationType==="subprocess"&&!primaryLineOperations.some(parentRow=>parentRow.id===row.parentId))
        .slice().sort((a,b)=>a.sequence-b.sequence).findIndex(row=>row.id===operation.id);
      const primaryBottom=Math.max(145,...Object.values(operationPositions).map(point=>point.y));
      return {x:portrait?442:130,y:primaryBottom+220+Math.max(0,orphanIndex)*190};
    };
    const graphSource:FlowNode[]=[
      ...(routeMaterials.length?[]:[{kind:"missing-material" as const,id:"missing-material"}]),
      ...routeMaterials.map(entry=>({kind:"material" as const,id:"material-"+entry.id,entry})),
      ...routeMaterials.filter(entry=>entry.transportVendorId||entry.transportFrom||entry.transportTo||entry.transportVehicleType||Number(entry.transportCost)>0||entry.transportPickupAt||entry.transportDeliveryAt)
        .map(entry=>({kind:"material-transport" as const,id:"material-transport-"+entry.id,entry})),
      ...routeLegs.map(leg=>({kind:"transport" as const,id:"transport-"+leg.id,leg})),
      ...lineOperations.map(operation=>({kind:"operation" as const,id:operation.id,operation}))
    ];
    const uniqueSource=graphSource.filter((node,index)=>graphSource.findIndex(other=>other.id===node.id)===index);
    const operationFor=(id:string)=>lineOperations.find(operation=>operation.id===id);
    const positionFor=(node:FlowNode,index:number):{x:number;y:number}=>{
      const savedPosition=routeGraphSavedPositions[node.id];
      if(savedPosition)return savedPosition;
      if(node.kind==="operation")return operationPoint(node.operation);
      if(node.kind==="material"){
        const materialIndex=Math.max(0,routeMaterials.findIndex(entry=>entry.id===node.entry.id));
        const targetPoints=targetOperationsForMaterial(node.entry).map(operationPoint);
        const anchor=targetPoints.length?{
          x:targetPoints.reduce((sum,point)=>sum+point.x,0)/targetPoints.length,
          y:targetPoints.reduce((sum,point)=>sum+point.y,0)/targetPoints.length
        }:{x:portrait?260:360,y:160};
        const inbound=Boolean(node.entry.transportVendorId||node.entry.transportFrom||node.entry.transportTo||node.entry.transportVehicleType||Number(node.entry.transportCost)>0);
        // Position the shared material source around every linked consumer,
        // not only the first operation when one stock item serves several parts.
        return {
          x:portrait?anchor.x+220:Math.max(18,anchor.x-(inbound?450:226)),
          y:portrait?Math.max(18,anchor.y-(inbound?260:140)+materialIndex*260):anchor.y-190+materialIndex*260
        };
      }
      if(node.kind==="material-transport"){
        const materialIndex=Math.max(0,routeMaterials.findIndex(entry=>entry.id===node.entry.id));
        const targetPoints=targetOperationsForMaterial(node.entry).map(operationPoint);
        const anchor=targetPoints.length?{
          x:targetPoints.reduce((sum,point)=>sum+point.x,0)/targetPoints.length,
          y:targetPoints.reduce((sum,point)=>sum+point.y,0)/targetPoints.length
        }:{x:portrait?260:360,y:160};
        return {
          x:portrait?anchor.x+220:Math.max(18,anchor.x-224),
          y:portrait?Math.max(18,anchor.y-132+materialIndex*260):anchor.y-190+materialIndex*260
        };
      }
      if(node.kind==="transport"){
        const sourceIds=node.leg.sourceOperationIds?.length?node.leg.sourceOperationIds:(node.leg.anchorOperationId?[node.leg.anchorOperationId]:[]);
        const sourceMaterialIds=node.leg.sourceMaterialEntryIds?.length?node.leg.sourceMaterialEntryIds:(node.leg.materialEntryId?[node.leg.materialEntryId]:[]);
        const sourceOperationPoints=sourceIds.map(operationFor).filter((operation):operation is NonNullable<typeof operation>=>Boolean(operation)).map(operationPoint);
        const sourceMaterialNodeIds=sourceMaterialIds.map(materialEntryId=>
          routeMaterials.find(entry=>entry.id===materialEntryId&&Boolean(entry.transportVendorId||entry.transportFrom||entry.transportTo||entry.transportVehicleType||Number(entry.transportCost)>0))
            ?"material-transport-"+materialEntryId:"material-"+materialEntryId
        );
        const sourceMaterialPoints:Array<{x:number;y:number}>=sourceMaterialNodeIds.map(sourceId=>{
          const sourceNode=uniqueSource.find(row=>row.id===sourceId);
          return sourceNode?positionFor(sourceNode,Math.max(0,uniqueSource.findIndex(row=>row.id===sourceId))):undefined;
        }).filter((point):point is {x:number;y:number}=>Boolean(point));
        const sourcePoints:Array<{x:number;y:number}>=[...sourceOperationPoints,...sourceMaterialPoints];
        const from:{x:number;y:number}|undefined=sourcePoints.length?{
          x:sourcePoints.reduce((sum,point)=>sum+point.x,0)/sourcePoints.length,
          y:sourcePoints.reduce((sum,point)=>sum+point.y,0)/sourcePoints.length
        }:undefined;
        const targetIds=node.leg.targetOperationIds?.length?node.leg.targetOperationIds:(node.leg.targetOperationId?[node.leg.targetOperationId]:[]);
        const linkedMaterials=sourceMaterialIds.map(id=>routeMaterials.find(entry=>entry.id===id)).filter((entry):entry is MaterialCostEntryRecord=>Boolean(entry));
        const hasExplicitTarget=targetIds.length>0||Boolean(node.leg.targetOperationId);
        const deliveryTargets=hasExplicitTarget?targetIds.map(operationFor).filter((operation):operation is NonNullable<typeof operation>=>Boolean(operation)):[...new Map(linkedMaterials.flatMap(targetOperationsForMaterial).map(operation=>[operation.id,operation])).values()];
        const targetPoints=deliveryTargets.map(operationPoint);
        const to=targetPoints.length?{
          x:targetPoints.reduce((sum,point)=>sum+point.x,0)/targetPoints.length,
          y:targetPoints.reduce((sum,point)=>sum+point.y,0)/targetPoints.length
        }:undefined;
        if(from&&to){
          const peerLegs=routeLegs.filter(other=>other.poLineId===node.leg.poLineId&&
            JSON.stringify(other.sourceOperationIds||[])===JSON.stringify(node.leg.sourceOperationIds||[])&&
            JSON.stringify(other.sourceMaterialEntryIds||[])===JSON.stringify(node.leg.sourceMaterialEntryIds||[])&&
            JSON.stringify(other.targetOperationIds||[])===JSON.stringify(node.leg.targetOperationIds||[]));
          const peerIndex=Math.max(0,peerLegs.findIndex(other=>other.id===node.leg.id));
          return {
            x:portrait
              ? Math.abs(to.x-from.x)<8
                ? from.x+198
                : Math.min(from.x,to.x)+192+Math.max(0,(Math.abs(to.x-from.x)-192-60)/2)
              : Math.max(18,(from.x+to.x)/2-30),
            y:(portrait?(from.y+to.y)/2:(from.y+to.y)/2+150)+(peerIndex-(peerLegs.length-1)/2)*66
          };
        }
        if(from)return {x:Math.max(18,from.x+(portrait?220:38)),y:from.y+(portrait?142:150)};
        if(to)return {x:Math.max(18,to.x+(portrait?220:-90)),y:portrait?to.y:to.y+150};
        if(sourceMaterialIds.length){
          const materialIndex=Math.max(0,routeMaterials.findIndex(entry=>entry.id===sourceMaterialIds[0]));
          return {x:portrait?220:24,y:(portrait?165:175)+materialIndex*(portrait?260:135)};
        }
        return {x:portrait?18:24,y:(portrait?165:175)+index*(portrait?120:135)};
      }
      return portrait?{x:18,y:16}:{x:24,y:135};
    };
    const accentFor=(node:FlowNode)=>{
      if(node.kind==="operation")return resolveProcessColor({
        category:node.operation.category,processType:node.operation.name,processColor:node.operation.processColor
      });
      if(node.kind==="material"||node.kind==="missing-material")return "#a56b12";
      if(node.kind==="material-transport"||node.kind==="transport")return "#176c9b";
      return "#667c95";
    };
    const nodes:RouteFlowGraphNode[]=uniqueSource.map((node,index)=>{
      let title="",detail="",kind="",actionLabel="",onAction:RouteFlowNodeData["onAction"];
      if(node.kind==="operation"){
        title="OP-"+String(node.operation.sequence).padStart(3,"0")+" · "+node.operation.name;
        detail=node.operation.status+" · Qty "+node.operation.quantity+" · "+(vendors.find(v=>v.id===node.operation.vendorId)?.company||"Vendor not assigned");
        const partId=operationPartId(node.operation.id);
        const partLabel=partId==="__shared__"?"SHARED PARTS":partId==="__component__"?"COMPONENT-WIDE":data.componentParts.find(part=>part.id===partId)?.partNumber||"PART";
        detail=partLabel+" · "+detail;
        kind=partLabel+" · "+(node.operation.branch||"Main route").toUpperCase();
        actionLabel="Edit operation";onAction=()=>setEditingOperation(node.operation);
      }else if(node.kind==="material"){
        title=node.entry.materialName+" · "+node.entry.materialGrade;
        detail=(node.entry.partNumber||node.entry.partName||"Component allocation")+" · "+node.entry.quantity+" pcs · "+Number(node.entry.totalWeightKg||0).toFixed(3)+" kg";
        kind="MATERIAL ALLOCATION";actionLabel="Open Process Map";onAction=()=>openProcessMap();
      }else if(node.kind==="material-transport"){
        title=(node.entry.transportFrom||"Pickup")+" → "+(node.entry.transportTo||"Destination");
        detail=(node.entry.transportVehicleType||"Vehicle not set")+" · "+money(node.entry.transportCost||0);
        kind="INBOUND MATERIAL TRANSPORT";actionLabel="Open transport details";
        onAction=element=>{setInspectedMaterialTransportId(node.entry.id);setInspectedTransportId("");setTransportPopupPoint(transportPopupAnchor(element));};
      }else if(node.kind==="transport"){
        title=node.leg.fromLocation+" → "+node.leg.toLocation;
        detail=node.leg.vehicleType+" · "+node.leg.tripCount+" trip(s) · "+money(node.leg.fixedAmount*node.leg.tripCount)+((node.leg.waypoints||[]).length?" · "+node.leg.waypoints!.length+" intermediate stop(s)":"");
        kind="TRANSPORT LEG";actionLabel="Open transport details";
        onAction=element=>{setInspectedTransportId(node.leg.id);setInspectedMaterialTransportId("");setTransportPopupPoint(transportPopupAnchor(element));};
      }else{
        title="Material allocation missing";detail="Add the required material / grade allocation before production.";
        kind="ROUTE REQUIREMENT";actionLabel="Open Process Map";onAction=()=>openProcessMap();
      }
      const iconTransport=node.kind==="transport"||node.kind==="material-transport";
      return {id:node.id,type:"routeStage",position:positionFor(node,index),data:{title,detail,kind,accent:accentFor(node),vehicleType:node.kind==="transport"?node.leg.vehicleType:node.kind==="material-transport"?node.entry.transportVehicleType||"truck":undefined,tripCount:node.kind==="transport"?node.leg.tripCount:1,pickupCount:node.kind==="transport"?((node.leg.sourceOperationIds?.length||Number(Boolean(node.leg.anchorOperationId)))+(node.leg.sourceMaterialEntryIds?.length||Number(Boolean(node.leg.materialEntryId)))):0,dropCount:node.kind==="transport"?(node.leg.targetOperationIds?.length||Number(Boolean(node.leg.targetOperationId))):0,actionLabel,onAction},draggable:true,selectable:true,focusable:true,style:iconTransport?{width:60,height:60}:{width:node.kind==="material"?190:192,...(portrait?{height:168}:{})}};
    });
    const nodeIds=new Set(nodes.map(node=>node.id));
    const nodeById=new Map(nodes.map(node=>[node.id,node]));
    const nodeCenter=(id:string)=>{
      const node=nodeById.get(id);
      if(!node)return {x:0,y:0};
      const width=typeof node.style?.width==="number"?node.style.width:192;
      const height=typeof node.style?.height==="number"?node.style.height:(portrait?168:116);
      return {x:node.position.x+width/2,y:node.position.y+height/2};
    };
    const edges:Edge[]=[];
    const edgeKeys=new Set<string>();
    // Keep one readable caption for each relationship type in a dense graph.
    // The full legend remains available, while a representative edge label
    // preserves semantic meaning without repeating dozens of captions.
    const labelledRelationshipTypes=new Set<string>();
    const parallelEdgeCounts=new Map<string,number>();
    const sourceFanoutCounts=new Map<string,number>();
    const targetFaninCounts=new Map<string,number>();
    const edgePalette:Record<string,{color:string;dash?:string}> = Object.fromEntries(
      RELATIONSHIP_CONNECTOR_DEFINITIONS.map(item=>[item.id,{color:getRelationshipConnectorStyle(item.id,darkGraph).color,dash:item.dash}])
    );
    const addEdge=(source:string,target:string,type:string,id:string,label:string)=>{
      if(!source||!target||source===target||!nodeIds.has(source)||!nodeIds.has(target))return;
      const key=source+"::"+target+"::"+type;
      if(edgeKeys.has(key))return;
      edgeKeys.add(key);
      const style=edgePalette[type]||edgePalette.main;
      const pairKey=source+"::"+target;
      const parallelIndex=parallelEdgeCounts.get(pairKey)||0;
      parallelEdgeCounts.set(pairKey,parallelIndex+1);
      const sourceLane=sourceFanoutCounts.get(source)||0;
      const targetLane=targetFaninCounts.get(target)||0;
      sourceFanoutCounts.set(source,sourceLane+1);
      targetFaninCounts.set(target,targetLane+1);
      const routingLaneIndex=Math.max(parallelIndex,sourceLane,targetLane);
      const geometry=routeRelationshipEdgeGeometry(type,nodeCenter(source),nodeCenter(target),routeLayout,parallelIndex,routingLaneIndex);
      const handles={source:geometry.sourceHandle,target:geometry.targetHandle};
      const animated=routeOperations.some(operation=>(operation.id===source||operation.id===target)&&operation.status==="Running");
      // Dense graphs keep one representative inline caption per relationship
      // type. This preserves semantic visibility without labelling every edge.
      const showDenseLabel=!denseGraph||!labelledRelationshipTypes.has(type);
      const edgeLabel=label&&showDenseLabel?label:undefined;
      if(label&&showDenseLabel)labelledRelationshipTypes.add(type);
      edges.push({
        id,source,target,sourceHandle:handles.source,targetHandle:handles.target,type:geometry.edgeType,label:edgeLabel,animated,
        data:{relationshipType:type,routeLayout,parallelIndex,routingLaneIndex,denseMarkers:denseGraph,pathOptions:geometry.pathOptions,flowMotion:!denseGraph&&type!=="dependency"&&type!=="queue-waiting"},
        labelStyle:{fill:darkGraph?"#f4f8ff":"#142b43",fontSize:10,fontWeight:800},
        labelBgStyle:{fill:darkGraph?"#10243a":"#ffffff",fillOpacity:.98},
        labelBgPadding:[7,4],
        className:"route-flow-edge route-flow-edge-"+type,
        style:{stroke:style.color,strokeWidth:portrait?(type==="transport"?1.8:2.2):(type==="transport"?3.4:3.8),...(style.dash?{strokeDasharray:style.dash}:{})},
        markerEnd:{type:MarkerType.ArrowClosed,color:style.color,width:18,height:18},
        focusable:true,selectable:true
      });
    };
    // Draw each part + branch as an independent sequence. Two parts may both
    // have a Main route; their processes must never be joined together.
    const groups=new Map<string,typeof primaryLineOperations>();
    primaryLineOperations.forEach(operation=>{
      const key=(operation.partId||"__component__")+"::"+(operation.branch||"Main route");
      const bucket=groups.get(key)||[];bucket.push(operation);groups.set(key,bucket);
    });
    for(const [routeKey,rows] of groups){
      const branchName=routeKey.slice(routeKey.indexOf("::")+2);
      const ordered=rows.slice().sort((a,b)=>a.sequence-b.sequence);
      const type:RouteRelationshipType=branchName==="Main route"?"main":/rework/i.test(branchName)?"rework":"alternate";
      ordered.slice(0,-1).forEach((operation,index)=>{
        const next=ordered[index+1];
        addEdge(operation.id,next.id,type,"branch:"+operation.id+":"+next.id,relationLabel(type));
      });
    }
    // A sub-process is represented only through its recorded parentId. It
    // remains a distinct node and does not silently join the primary sequence.
    lineOperations.filter(operation=>operation.relationType==="subprocess"&&operation.parentId)
      .forEach(operation=>addEdge(operation.parentId,operation.id,"dependency","subprocess:"+operation.parentId+":"+operation.id,"SUB-PROCESS"));
    // Explicit saved alternate and rework parent links.
    lineOperations.filter(operation=>(operation.relationType==="alternate"||operation.relationType==="rework")&&operation.parentId)
      .forEach(operation=>addEdge(operation.parentId!,operation.id,operation.relationType==="rework"?"rework":"alternate","parent:"+operation.parentId+":"+operation.id,relationLabel(operation.relationType==="rework"?"rework":"alternate")));
    // The persisted relationship table is authoritative and all enabled/planned examples are drawn.
    relationships.filter(link=>link.status!=="Disabled").forEach(link=>{
      const label=(link.label||relationLabel(link.relationshipType))+(link.condition?" · CONDITIONAL":"");
      addEdge(link.fromOperationId,link.toOperationId,link.relationshipType,"saved:"+link.id,label);
    });
    // Material allocations and incoming material movements feed their linked operation.
    routeMaterials.forEach(entry=>{
      const materialId="material-"+entry.id;
      const materialTransportId="material-transport-"+entry.id;
      const targets=targetOperationsForMaterial(entry);
      const carrierLegs=routeLegs.filter(leg=>(leg.sourceMaterialEntryIds?.length?leg.sourceMaterialEntryIds:(leg.materialEntryId?[leg.materialEntryId]:[])).includes(entry.id));
      const hasInbound=nodes.some(node=>node.id===materialTransportId);
      if(hasInbound)addEdge(materialId,materialTransportId,"transport","material-in:"+entry.id,"INBOUND MATERIAL");
      if(carrierLegs.length){
        carrierLegs.forEach(leg=>{
          const carrierId="transport-"+leg.id;
          const source=hasInbound?materialTransportId:materialId;
          if(nodeIds.has(carrierId))addEdge(source,carrierId,"transport","material-to-carrier:"+entry.id+":"+leg.id,"PICKUP MATERIAL");
        });
        return;
      }
      targets.forEach(target=>{
        const source=hasInbound?materialTransportId:materialId;
        addEdge(source,target.id,"main","material-to-op:"+entry.id+":"+target.id,hasInbound?"MATERIAL READY":"MATERIAL INPUT");
      });
    });
    // Transport legs are placed between their real operation endpoints when available.
    routeLegs.forEach(leg=>{
      const transportId="transport-"+leg.id;
      if(!nodeIds.has(transportId))return;
      // A transport receiving operation is an explicit saved relationship.
      // Never infer it from the next node in the current visual layout.
      const savedSourceIds=leg.sourceOperationIds?.length?leg.sourceOperationIds:leg.anchorOperationId?[leg.anchorOperationId]:[];
      const sourceOperations=savedSourceIds.map(operationFor).filter((operation):operation is NonNullable<typeof operation>=>Boolean(operation));
      const savedMaterialIds=leg.sourceMaterialEntryIds?.length?leg.sourceMaterialEntryIds:leg.materialEntryId?[leg.materialEntryId]:[];
      const sourceMaterialNodeIds=savedMaterialIds.map(materialEntryId=>{
        const entry=routeMaterials.find(row=>row.id===materialEntryId);
        if(!entry)return "";
        const hasInbound=Boolean(entry.transportVendorId||entry.transportFrom||entry.transportTo||entry.transportVehicleType||Number(entry.transportCost)>0);
        return hasInbound?"material-transport-"+materialEntryId:"material-"+materialEntryId;
      }).filter(Boolean);
      const savedTargetIds=leg.targetOperationIds?.length?leg.targetOperationIds:leg.targetOperationId?[leg.targetOperationId]:[];
      const hasExplicitTarget=savedTargetIds.length>0||Boolean(leg.targetOperationId);
      const linkedMaterials=savedMaterialIds.map(id=>routeMaterials.find(entry=>entry.id===id)).filter((entry):entry is MaterialCostEntryRecord=>Boolean(entry));
      const deliveryTargets=hasExplicitTarget?savedTargetIds.map(operationFor).filter((operation):operation is NonNullable<typeof operation>=>Boolean(operation)):[...new Map(linkedMaterials.flatMap(targetOperationsForMaterial).map(operation=>[operation.id,operation])).values()];
      sourceOperations.forEach(operation=>addEdge(operation.id,transportId,"transport","transport-from:"+leg.id+":"+operation.id,"PICKUP"));
      sourceMaterialNodeIds.forEach(sourceId=>addEdge(sourceId,transportId,"transport","transport-from-material:"+leg.id+":"+sourceId,"MATERIAL PICKUP"));
      deliveryTargets.forEach(operation=>addEdge(transportId,operation.id,"transport","transport-to:"+leg.id+":"+operation.id,(leg.vehicleType||"TRANSPORT").toUpperCase()));
    });
    // On phones, focus a connected part route, not the selected branch tab.
    // A component may contain only one "Main route" stage while its real
    // manufacturing sequence lives in named subassembly lanes.
    const operationNodePositions:Record<string,{x:number;y:number}>={};
    lineOperations.forEach(operation=>{
      const position=nodeById.get(operation.id)?.position;
      if(position)operationNodePositions[operation.id]=position;
    });
    const focusNodeIds=selectRouteFlowPhoneFocusNodeIds(lineOperations,operationNodePositions,routeLegs,nodeIds)
      .filter(id=>nodeIds.has(id));
    const routed=assignManufacturingGraphPorts(edges);
    const nodesWithPorts=nodes.map(node=>({...node,data:{...node.data,ports:routed.portsByNode[node.id]||[]}}));
    return {nodes:nodesWithPorts,edges:routed.edges,focusNodeIds};
  },[routeNodes,routeMaterials,routeLegs,routeOperations,routeMaterialProcessLinks,data.bomLines,relationships,branch,vendors,routeLayout,workspaceTheme,compactGraphViewport,routeGraphSavedPositions]);

  // On compact screens, frame one connected route and hide links whose other
  // endpoint is far outside that frame. The full graph remains one tap away.
  const routeFlowFocusMode=compactGraphViewport&&!showAllMobileConnections&&routeFlowGraph.focusNodeIds.length>0;
  const routeFlowDisplayGraph=useMemo(()=>{
    const edges=routeFlowFocusMode
      ?filterManufacturingGraphEdgesToFocus(routeFlowGraph.edges,routeFlowGraph.focusNodeIds)
      :routeFlowGraph.edges;
    const routed=assignManufacturingGraphPorts(edges);
    return {
      edges:routed.edges,
      nodes:routeFlowGraph.nodes.map(node=>({...node,data:{...node.data,ports:routed.portsByNode[node.id]||[]}}))
    };
  },[routeFlowFocusMode,routeFlowGraph.edges,routeFlowGraph.focusNodeIds,routeFlowGraph.nodes]);
  const routeFlowDisplayedEdges=routeFlowDisplayGraph.edges;
  const routeFlowDisplayedNodes=routeFlowDisplayGraph.nodes;

  const saveRelationship=()=>{
    if(!poId||!poLineId){onNotice("Select a company, PO and component line before adding a route relationship.");return;}
    if(!fromOperationId||!toOperationId||fromOperationId===toOperationId){onNotice("Choose two different saved process operations.");return;}
    const from=routeOperations.find(row=>row.id===fromOperationId),to=routeOperations.find(row=>row.id===toOperationId);
    if(!from||!to){onNotice("Both route endpoints must belong to the selected PO line.");return;}
    const criteria=validateRouteRelationshipCriteria({relationshipType,status:relationshipStatus,condition:relationshipCondition});
    if(!criteria.ok){onNotice("Conditional, rework, quality-inspection, hold/release and scrap-disposition relationships need a written condition / acceptance rule before they can be saved.");return;}
    const existing=relationships.find(row=>row.fromOperationId===fromOperationId&&row.toOperationId===toOperationId&&row.relationshipType===relationshipType&&row.status!=="Disabled");
    if(existing){onNotice("This relationship is already saved. Edit or disable its existing record before adding another identical link.");return;}
    const stamp=nowIso();
    const record:RouteRelationshipRecord={id:makeId("route-relationship"),poId,poLineId,componentId,fromOperationId,toOperationId,relationshipType,status:relationshipStatus,condition:relationshipCondition.trim(),label:relationLabel(relationshipType),notes:relationshipNotes.trim(),createdAt:stamp,updatedAt:stamp};
    update(current=>({...current,routeRelationships:[...(current.routeRelationships||[]),record]}));
    setRelationshipCondition("");setRelationshipNotes("");setShowRelationshipEditor(false);
    onNotice(relationLabel(relationshipType)+" connection saved between "+from.name+" and "+to.name+".");
  };
  const persistRouteGraphNodePosition=(_:unknown,node:RouteFlowGraphNode)=>{
    if(!routeGraphLayoutStorageKey||typeof window==="undefined")return;
    try{
      const current=window.localStorage.getItem(routeGraphLayoutStorageKey);
      window.localStorage.setItem(routeGraphLayoutStorageKey,saveRouteFlowGraphPosition(current,node.id,node.position));
      setRouteGraphLayoutRevision(value=>value+1);
    }catch{/* Saved layout is a convenience; route records remain safely persisted independently. */}
  };
  // n8n-style drag-to-connect: only saved process-operation nodes may create
  // typed PO-line relationships. Materials and transport keep their own editors.
  const connectRouteNodes=(connection:Connection)=>{
    connectManufacturingGraphNodes({
      data,
      connection,
      relationshipType,
      scope:{companyId,poId,poLineId,componentId},
      update,
      onNotice
    });
  };
  const disableRelationship=(record:RouteRelationshipRecord)=>{
    const stamp=nowIso();
    update(current=>({...current,routeRelationships:(current.routeRelationships||[]).map(row=>row.id===record.id?{...row,status:"Disabled" as const,updatedAt:stamp}:row)}));
  };
  const saveTransportLeg=()=>{
    const selectedSourceIds=[...new Set(transportFromOperationIds)].filter(id=>routeOperations.some(row=>row.id===id));
    const selectedTargetIds=[...new Set(transportToOperationIds)].filter(id=>routeOperations.some(row=>row.id===id));
    const selectedSourceMaterialIds=[...new Set(transportFromMaterialIds)].filter(id=>routeMaterials.some(entry=>entry.id===id));
    const sourceOperations=selectedSourceIds.map(id=>routeOperations.find(row=>row.id===id)).filter((row):row is NonNullable<typeof row>=>Boolean(row));
    const targetOperations=selectedTargetIds.map(id=>routeOperations.find(row=>row.id===id)).filter((row):row is NonNullable<typeof row>=>Boolean(row));
    const sourceMaterials=selectedSourceMaterialIds.map(id=>routeMaterials.find(entry=>entry.id===id)).filter((entry):entry is MaterialCostEntryRecord=>Boolean(entry));
    if(!targetOperations.length||(!sourceOperations.length&&!sourceMaterials.length)||selectedSourceIds.some(id=>selectedTargetIds.includes(id))){onNotice("Select one or more process or material pickups, then choose one or more different receiving processes.");return;}
    if(!transportFrom.trim()||!transportTo.trim()){onNotice("Enter both From and To locations. You can select a known location or type a new one.");return;}
    const parsedStops=parseTransportStopManifestText(transportStopsText,makeId);
    if(parsedStops.error){onNotice(parsedStops.error);return;}
    const componentPartIds=new Set((data.componentParts||[]).filter(part=>part.componentId===componentId).map(part=>part.id));
    for(const stop of parsedStops.stops){
      if(stop.vendorId&&!vendors.some(vendor=>vendor.id===stop.vendorId)){onNotice("Stop "+stop.sequence+": vendor ID does not exist in Vendor Directory.");return;}
      if(stop.operationId&&!routeOperations.some(operation=>operation.id===stop.operationId)){onNotice("Stop "+stop.sequence+": process ID is not in the selected PO component route.");return;}
      for(const item of stop.items){
        if(item.materialEntryId&&!routeMaterials.some(entry=>entry.id===item.materialEntryId)){onNotice("Stop "+stop.sequence+": material-entry ID is not in the selected PO component.");return;}
        if(item.componentPartId&&!componentPartIds.has(item.componentPartId)){onNotice("Stop "+stop.sequence+": component-part ID is not in the selected component.");return;}
        if(item.materialEntryId){const entry=routeMaterials.find(row=>row.id===item.materialEntryId);item.referenceLabel=[entry?.partNumber||entry?.partName||"Part",entry?.materialName,entry?.materialGrade].filter(Boolean).join(" · ");}
        if(item.componentPartId){const part=(data.componentParts||[]).find(row=>row.id===item.componentPartId);item.referenceLabel=[part?.partNumber,part?.name].filter(Boolean).join(" · ");}
      }
    }
    const count=Math.max(1,Math.floor(Number(tripCount)||1)),amount=Math.max(0,Number(transportAmount)||0);
    const stamp=nowIso(),route=selectedTransportRoute;
    const vendorId=route?.vendorId||transportVendorId;
    const record:ComponentTransportLegRecord={
      id:makeId("transport-leg"),poId,poLineId,componentId,
      sequence:Math.max(0,...routeLegs.map(leg=>leg.sequence||0))+10,
      routeId:route?.id||"",vendorId,fromLocation:transportFrom.trim(),toLocation:transportTo.trim(),
      tripDirection:route?.tripDirection||tripDirection,vehicleType:vehicleType.trim()||route?.vehicleType||"Vehicle not set",
      fixedAmount:route?.fixedAmount??amount,tripCount:count,anchorOperationId:sourceOperations[0]?.id||"",targetOperationId:selectedTargetIds.length===1?selectedTargetIds[0]:undefined,
      sourceOperationIds:sourceOperations.map(operation=>operation.id),sourceMaterialEntryIds:selectedSourceMaterialIds,targetOperationIds:selectedTargetIds,materialEntryId:selectedSourceMaterialIds.length===1?selectedSourceMaterialIds[0]:undefined,
      waypoints:[...new Map([...(route?.waypoints||[]),...transportWaypointsText.split(/\r?\n/).map(value=>value.trim()).filter(Boolean)].map(value=>[value.toLocaleLowerCase(),value])).values()],
      stops:parsedStops.stops.length?parsedStops.stops:undefined,
      placement:sourceOperations.length?"after":"start",pickupAt,deliveryAt,status:"Planned",notes:transportNotes.trim(),createdAt:stamp,updatedAt:stamp
    };
    update(current=>({...current,transportLegs:[...(current.transportLegs||[]),record]}));
    setTransportRouteId("");setTransportAmount("");setTransportNotes("");setPickupAt("");setDeliveryAt("");setTransportFromMaterialIds([]);setTransportFromOperationIds([]);setTransportToOperationIds([]);setTransportWaypointsText("");setTransportStopsText("");setShowTransportEditor(false);
    onNotice("Transport leg added from "+([...sourceOperations.map(operation=>operation.name),...sourceMaterials.map(entry=>entry.materialName+" · "+entry.materialGrade)].join(" + "))+" to "+targetOperations.map(operation=>operation.name).join(" + ")+". Add another leg to assign another carrier or vehicle without replacing this record.");
  };
  const openProcessMap=()=>onSelectModule("process-map",{companyId,poId,poLineId,componentId});
  const saveNewOperation=(operation:OperationRecord)=>{
    update(current=>({...current,operations:[...current.operations,operation]}));
    setShowAddOperation(false);
    setBranchPick(operation.branch||"Main route");
    onNotice("New process stage added to the selected PO line and shared Route Flow.");
  };
  const saveInlineOperation=(patch:Partial<OperationRecord>)=>{
    if(!editingOperation)return;
    const id=editingOperation.id;
    update(current=>({...current,operations:current.operations.map(row=>row.id===id?{...row,...patch,updatedAt:nowIso()}:row)}));
    setEditingOperation(null);
    onNotice("Process operation updated in Route Flow. The shared record has been saved.");
  };
  const escSvg=(value:unknown)=>String(value??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const exportRouteFile=async()=>{
    const exportNodeById=new Map<string,FlowNode>();
    routeMaterials.forEach(entry=>{
      exportNodeById.set("material-"+entry.id,{kind:"material",id:"material-"+entry.id,entry});
      if(entry.transportVendorId||entry.transportFrom||entry.transportTo||entry.transportVehicleType||Number(entry.transportCost)>0||entry.transportPickupAt||entry.transportDeliveryAt)
        exportNodeById.set("material-transport-"+entry.id,{kind:"material-transport",id:"material-transport-"+entry.id,entry});
    });
    routeLegs.forEach(leg=>exportNodeById.set("transport-"+leg.id,{kind:"transport",id:"transport-"+leg.id,leg}));
    routeOperations.filter(operation=>operation.relationType!=="subprocess"&&!operation.deletedAt)
      .forEach(operation=>exportNodeById.set(operation.id,{kind:"operation",id:operation.id,operation}));
    if(routeFlowGraph.nodes.some(node=>node.id==="missing-material"))
      exportNodeById.set("missing-material",{kind:"missing-material",id:"missing-material"});
    const graphNodeById=new Map(routeFlowGraph.nodes.map(node=>[node.id,node]));
    const exportCandidates=routeFlowGraph.nodes.map(node=>exportNodeById.get(node.id))
      .filter((node):node is FlowNode=>Boolean(node))
      .sort((a,b)=>{
        const pa=graphNodeById.get(a.id)?.position||{x:0,y:0};
        const pb=graphNodeById.get(b.id)?.position||{x:0,y:0};
        return pa.y-pb.y||pa.x-pb.x||a.id.localeCompare(b.id);
      });
    const exportCandidateIds=new Set(exportCandidates.map(node=>node.id));
    const exportEdges=routeFlowGraph.edges.filter(edge=>exportCandidateIds.has(edge.source)&&exportCandidateIds.has(edge.target));
    if(!exportCandidates.length){onNotice("No saved route stages or linked transport records are available to export.");return;}
    const nodeW=240,nodeH=206,gapX=72,gapY=52,startX=54,startY=154;
    const graphLayout=buildRouteExportGraphLayout(exportCandidates,exportEdges,{nodeW,nodeH,gapX,gapY,startX,startY,bottomLaneGap:12,bottomPadding:48,sweeps:8});
    const exportRouteNodes=graphLayout.nodes;
    const positions=graphLayout.positions;
    const columns=graphLayout.columns;
    const rows=graphLayout.rows;
    const width=graphLayout.width;
    const height=graphLayout.height;
    const edgePositionById=new Map(exportRouteNodes.map((node,index)=>[node.id,positions[index]]));
    const exportEdgeGroups=(key:"source"|"target")=>{
      const groups=new Map<string,Edge[]>();
      exportEdges.forEach(edge=>{
        const id=edge[key],group=groups.get(id)||[];
        group.push(edge);groups.set(id,group);
      });
      groups.forEach(group=>group.sort((a,b)=>{
        const aOther=edgePositionById.get(key==="source"?a.target:a.source);
        const bOther=edgePositionById.get(key==="source"?b.target:b.source);
        return (aOther?.y??0)-(bOther?.y??0)||(aOther?.x??0)-(bOther?.x??0)||a.id.localeCompare(b.id);
      }));
      return groups;
    };
    const sourceEdgeGroups=exportEdgeGroups("source"),targetEdgeGroups=exportEdgeGroups("target");
    const edgePortOffset=(groups:Map<string,Edge[]>,nodeId:string,edgeId:string)=>{
      const group=groups.get(nodeId)||[],index=group.findIndex(edge=>edge.id===edgeId);
      return group.length<=1?50:12+Math.max(0,index)/(group.length-1)*76;
    };
    const returnEdges=exportEdges.filter(edge=>{
      const a=edgePositionById.get(edge.source),b=edgePositionById.get(edge.target);
      return !a||!b||Math.abs((b.rank??b.column??0)-(a.rank??a.column??0))!==1||(b.rank??b.column??0)<=(a.rank??a.column??0);
    });
    const returnLaneByEdge=new Map(returnEdges.map((edge,index)=>[edge.id,index]));
    const wrapSvgText=(value:unknown,maxChars:number,maxLines:number)=>{
      const words=String(value??"").split(/\s+/).filter(Boolean),lines:string[]=[];
      let current="";
      for(const word of words){
        const next=current?current+" "+word:word;
        if(next.length>maxChars&&current){lines.push(current);current=word;}else current=next;
        if(lines.length===maxLines)break;
      }
      if(current&&lines.length<maxLines)lines.push(current);
      const consumed=lines.join(" ").length;
      if(String(value??"").trim().length>consumed&&lines.length)lines[lines.length-1]=lines[lines.length-1].replace(/[.…]+$/,"")+"…";
      return lines;
    };
    const colors:Record<string,string>=Object.fromEntries(RELATIONSHIP_CONNECTOR_DEFINITIONS.map(item=>[item.id,getRelationshipConnectorStyle(item.id).color]));
    const nodeDetails=(node:FlowNode):string[]=>{
      if(node.kind==="operation")return [node.operation.name,node.operation.category+" · "+(node.operation.subcategory||"No sub-process"),"Qty "+node.operation.quantity+" · "+(vendors.find(v=>v.id===node.operation.vendorId)?.company||"Vendor not assigned"),money(node.operation.quantity*(node.operation.actualRatePerPart||node.operation.ratePerPart))+" process amount","Start "+dateTime(node.operation.plannedStart),"Due "+dateTime(node.operation.plannedEnd)];
      if(node.kind==="material")return [node.entry.materialName+" · "+node.entry.materialGrade,node.entry.partNumber||node.entry.partName||"Component material",node.entry.shapeType+" · Qty "+node.entry.quantity,"Weight "+Number(node.entry.totalWeightKg||0).toFixed(3)+" kg","Supplier "+(vendors.find(v=>v.id===node.entry.vendorId)?.company||"Not assigned"),money(node.entry.materialCost)+" material"];
      if(node.kind==="material-transport")return ["Inbound material transport",vendors.find(v=>v.id===node.entry.transportVendorId)?.company||"Transporter not assigned",(node.entry.transportFrom||"Pickup")+" → "+(node.entry.transportTo||"Destination"),node.entry.transportVehicleType||"Vehicle not set","Pickup "+dateTime(node.entry.transportPickupAt),"Delivery "+dateTime(node.entry.transportDeliveryAt)];
      if(node.kind==="transport")return ["Transport · "+node.leg.tripDirection,vendors.find(v=>v.id===node.leg.vendorId)?.company||"Transporter not assigned",[node.leg.fromLocation,...(node.leg.waypoints||[]),node.leg.toLocation].filter(Boolean).join(" → "),node.leg.vehicleType+" · "+node.leg.tripCount+" trip(s)",money(node.leg.fixedAmount*node.leg.tripCount),"Pickup "+dateTime(node.leg.pickupAt)+" · Due "+dateTime(node.leg.deliveryAt)];
      return ["Material allocation missing","Create a material / grade allocation before production."];
    };
    const nodeMarkup=exportRouteNodes.map((node,index)=>{
      const {x,y}=positions[index],lines=nodeDetails(node),kind=node.kind==="operation"?"PROCESS OPERATION":node.kind==="transport"?"TRANSPORT LEG":node.kind==="material-transport"?"INBOUND MATERIAL":node.kind==="material"?"MATERIAL ALLOCATION":"REQUIRED MATERIAL";
      const titleLines=wrapSvgText(lines[0]||kind,28,2),body=lines.slice(1).flatMap(line=>wrapSvgText(line,34,1)).slice(0,4);
      const stroke=node.kind==="transport"||node.kind==="material-transport"?"#2689c8":node.kind==="material"?"#1aa6b9":"#527fb8";
      const badge=node.kind==="transport"||node.kind==="material-transport"?"#e6f5fc":node.kind==="material"?"#e6f8f8":"#e9f0f9";
      const titleMarkup=titleLines.map((line,i)=>'<text x="'+(x+17)+'" y="'+(y+61+i*20)+'" font-family="Arial" font-size="15" font-weight="700" fill="#173954">'+escSvg(line)+'</text>').join("");
      const bodyMarkup=body.map((line,i)=>'<text x="'+(x+17)+'" y="'+(y+113+i*18)+'" font-family="Arial" font-size="11" fill="#36546f">'+escSvg(line)+'</text>').join("");
      return '<g><rect x="'+x+'" y="'+y+'" width="'+nodeW+'" height="'+nodeH+'" rx="14" fill="#ffffff" stroke="'+stroke+'" stroke-width="2"/><rect x="'+x+'" y="'+y+'" width="'+nodeW+'" height="8" rx="4" fill="'+stroke+'"/><rect x="'+(x+13)+'" y="'+(y+18)+'" width="'+(nodeW-26)+'" height="22" rx="6" fill="'+badge+'"/><text x="'+(x+21)+'" y="'+(y+33)+'" font-family="Arial" font-size="10" font-weight="700" letter-spacing=".6" fill="'+stroke+'">'+escSvg(kind)+'</text>'+titleMarkup+bodyMarkup+'</g>';
    }).join("");
    const exportNodeIndex=new Map(exportRouteNodes.map((node,index)=>[node.id,index]));
    const connectorMarkup=exportEdges.map((edge,index)=>{
      const sourceIndex=exportNodeIndex.get(edge.source),targetIndex=exportNodeIndex.get(edge.target);
      if(sourceIndex===undefined||targetIndex===undefined)return "";
      const a=positions[sourceIndex],b=positions[targetIndex];
      const type=String(edge.data?.relationshipType||"main");
      const color=colors[type]||"#2ab9d5";
      const lane=Math.min(5,Math.max(0,Number(edge.data?.routingLaneIndex)||0));
      const returnLane=returnLaneByEdge.get(edge.id);
      const geometry=buildRouteExportConnectorGeometry(a,b,{
        nodeW,nodeH,lane,index,
        sourcePortOffset:edgePortOffset(sourceEdgeGroups,edge.source,edge.id),
        targetPortOffset:edgePortOffset(targetEdgeGroups,edge.target,edge.id),
        railY:returnLane===undefined?null:graphLayout.bottomRailStart+returnLane*graphLayout.bottomLaneGap
      });
      const dash=type==="rework"?"8 7":type==="dependency"?"3 6":type==="feedback"?"7 5":type==="alternate"?"5 5":"";
      const label=exportEdges.length<=18?(String(edge.label||type).slice(0,24)):"";
      const labelMarkup=label
        ?'<text x="'+geometry.labelX+'" y="'+geometry.labelY+'" text-anchor="middle" dominant-baseline="middle" font-family="Arial" font-size="9" font-weight="700" fill="'+color+'" stroke="#ffffff" stroke-width="5" stroke-linejoin="round" paint-order="stroke">'+escSvg(label)+'</text>'
        :"";
      return '<path d="'+geometry.path+'" fill="none" stroke="'+color+'" stroke-width="'+(type==="transport"?2.6:2)+'" stroke-opacity=".86" stroke-linecap="round" '+(dash?'stroke-dasharray="'+dash+'"':"")+' marker-end="url(#routeArrow)"/>'+labelMarkup;
    }).join("");
    const title=(component?.partNumber||"Route")+" · "+(component?.name||"Manufacturing Route")+" · "+(order?.number||"No PO");
    const processCount=exportRouteNodes.filter(node=>node.kind==="operation").length;
    const transportCount=exportRouteNodes.filter(node=>node.kind==="transport"||node.kind==="material-transport").length;
    const subtitle="Company: "+(company?.name||"—")+" · PO line quantity: "+(line?.quantity||0)+" · All branches · "+processCount+" process stages · "+transportCount+" transport legs · "+exportEdges.length+" relationships · "+columns+" stage column(s) · "+rows+" parallel lane(s)";
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'"><defs><marker id="routeArrow" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto"><path d="M0 0 L12 6 L0 12 Z" fill="#2689c8"/></marker><linearGradient id="routeSheet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6faff"/><stop offset="1" stop-color="#eaf2f9"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#routeSheet)"/><text x="54" y="58" font-family="Arial" font-size="25" font-weight="700" fill="#173954">'+escSvg(title)+'</text><text x="54" y="88" font-family="Arial" font-size="13" fill="#55718c">'+escSvg(subtitle)+'</text><path d="M54 112 H'+(width-54)+'" stroke="#c9d9e7" stroke-width="1.5"/>'+connectorMarkup+nodeMarkup+'</svg>';
    const safeName=(title||"aximach-route").replace(/[^a-z0-9-_]+/gi,"-").replace(/-+/g,"-");
    const paperMetadata={paperSize:exportPaperSize,orientation:exportOrientation,title,company:company?.name||"",po:order?.number||"",component:component?.partNumber||component?.name||"",branch:"All branches"};
    const download=async(blob:Blob,name:string)=>{
      const target=await downloadBlob(blob,name);
      onNotice(target==="android-downloads"?"Saved to Downloads/AXIMACH/"+name:"Downloaded "+name+".");
    };
    const records=exportRouteNodes.map((node,index)=>({sequence:index+1,stage:node.kind,record:node.kind==="operation"?node.operation:node.kind==="transport"?node.leg:node.kind==="material"||node.kind==="material-transport"?node.entry:{},relationships:exportEdges.filter(edge=>edge.source===node.id).map(edge=>({target:edge.target,type:edge.data?.relationshipType||"main",label:edge.label||""}))}));
    try{
      if(exportFormat==="json"){
        await download(new Blob([JSON.stringify({company:company?.name,po:order?.number,component:component?.name,branch:"All branches",stages:records,relationships,graphEdges:exportEdges,transportLegs:routeLegs},null,2)],{type:"application/json"}),safeName+".json");
        return;
      }
      if(exportFormat==="csv"){
        const rows=[["Sequence","Stage","Name","Category","Subcategory","Quantity","Vendor","Amount","Status","Start","Due","Relationship to next"],...exportRouteNodes.map((node,index)=>node.kind==="operation"?[index+1,"Process",node.operation.name,node.operation.category,node.operation.subcategory||"",node.operation.quantity,vendors.find(v=>v.id===node.operation.vendorId)?.company||"",node.operation.quantity*(node.operation.actualRatePerPart||node.operation.ratePerPart),node.operation.status,node.operation.plannedStart,node.operation.plannedEnd,exportEdges.filter(edge=>edge.source===node.id).map(edge=>edge.data?.relationshipType||"main").join("; ")]:node.kind==="transport"?[index+1,"Transport",[node.leg.fromLocation,...(node.leg.waypoints||[]),node.leg.toLocation].filter(Boolean).join(" → "),"",node.leg.vehicleType,node.leg.tripCount,vendors.find(v=>v.id===node.leg.vendorId)?.company||"",node.leg.fixedAmount*node.leg.tripCount,node.leg.status,node.leg.pickupAt,node.leg.deliveryAt,exportEdges.filter(edge=>edge.source===node.id).map(edge=>edge.data?.relationshipType||"main").join("; ")]:[index+1,node.kind,node.kind==="material"?node.entry.materialName+" "+node.entry.materialGrade:node.kind==="material-transport"?"Inbound transport":"Material missing","","",node.kind==="material"?node.entry.quantity:"","",node.kind==="material"?node.entry.materialCost:node.kind==="material-transport"?node.entry.transportCost||0:"","","","",exportEdges.filter(edge=>edge.source===node.id).map(edge=>edge.data?.relationshipType||"main").join("; ")] )];
        const csv=rows.map(row=>row.map(value=>'"'+String(value??"").replace(/"/g,'""')+'"').join(",")).join("\r\n");
        await download(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}),safeName+"-excel.csv");
        return;
      }
      if(exportFormat==="pdf"){
        const document=createRoutePrintHtml(svg,{...paperMetadata});
        const printTarget=printHtmlDocument(document,safeName,exportPaperSize,exportOrientation);
        onNotice(printTarget==="android-print"?"Android print dialog opened. Choose Save as PDF to save this A-series route document.":"Print dialog opened. Choose Save as PDF to save this A-series route document.");
        return;
      }
      const paperSvg=createPaperSvg(svg,paperMetadata);
      if(exportFormat==="svg"){
        await download(new Blob([paperSvg],{type:"image/svg+xml;charset=utf-8"}),safeName+"-"+exportPaperSize+"-"+exportOrientation+".svg");
        return;
      }
      const spec=getRoutePaperDimensions(exportPaperSize,exportOrientation);
      const svgBlob=new Blob([paperSvg],{type:"image/svg+xml;charset=utf-8"});
      const svgUrl=URL.createObjectURL(svgBlob);
      try{
        const image=new Image();
        await new Promise<void>((resolve,reject)=>{image.onload=()=>resolve();image.onerror=()=>reject(new Error("The A-series vector page could not be rendered for PNG."));image.src=svgUrl;});
        const printScale=180/96;
        const maxExportPixels=typeof window!=="undefined"&&window.AXIMACH_DOWNLOAD_BRIDGE?8000000:20000000;
        const pixelScale=Math.min(printScale,Math.sqrt(maxExportPixels/(spec.widthPx*spec.heightPx)));
        const canvas=document.createElement("canvas");
        canvas.width=Math.max(1,Math.round(spec.widthPx*pixelScale));
        canvas.height=Math.max(1,Math.round(spec.heightPx*pixelScale));
        const context=canvas.getContext("2d");
        if(!context)throw new Error("PNG export is unavailable in this browser.");
        context.fillStyle="#ffffff";context.fillRect(0,0,canvas.width,canvas.height);
        context.drawImage(image,0,0,canvas.width,canvas.height);
        const png=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(new Error("PNG export failed.")),"image/png"));
        await download(png,safeName+"-"+exportPaperSize+"-"+exportOrientation+".png");
      }finally{URL.revokeObjectURL(svgUrl);}
    }catch(error){
      onNotice(error instanceof Error?"Export failed: "+error.message:"Export failed. Try again.");
    }
  };
  const syncLabel=syncStatus==="synced"?"PC / server synced":syncStatus==="syncing"?"Syncing shared records":syncStatus==="error"?"Sync error":"Local data";
  const processName=(id:string)=>routeOperations.find(row=>row.id===id)?.name||"Process not found";
  const relationshipMatrixRows=useMemo(()=>{
    const rows:Array<{fromId:string;toId:string;type:RouteRelationshipType;status:string}>=[];
    const add=(fromId:string,toId:string,type:RouteRelationshipType,status:string)=>{
      if(!fromId||!toId||fromId===toId)return;
      const existing=rows.findIndex(row=>row.fromId===fromId&&row.toId===toId&&row.type===type);
      const next={fromId,toId,type,status};
      if(existing>=0)rows[existing]=next;else rows.push(next);
    };
    const groups=new Map<string,OperationRecord[]>();
    routeOperations.filter(operation=>operation.relationType!=="subprocess").forEach(operation=>{
      const key=operation.branch||"Main route";
      const current=groups.get(key)||[];
      current.push(operation);
      groups.set(key,current);
    });
    for(const [branchName,branchRows] of groups){
      const ordered=branchRows.slice().sort((a,b)=>a.sequence-b.sequence);
      const type:RouteRelationshipType=branchName==="Main route"?"main":/rework/i.test(branchName)?"rework":"alternate";
      const status=type==="rework"?"Conditional":"Active";
      for(let index=0;index<ordered.length-1;index++)add(ordered[index].id,ordered[index+1].id,type,status);
    }
    routeOperations.filter(operation=>operation.relationType==="alternate"||operation.relationType==="rework").forEach(operation=>{
      if(operation.parentId)add(operation.parentId,operation.id,operation.relationType==="rework"?"rework":"alternate",operation.relationType==="rework"?"Conditional":"Planned");
    });
    relationships.forEach(link=>add(link.fromOperationId,link.toOperationId,link.relationshipType,link.status));
    return rows;
  },[routeOperations,relationships]);

  // Draw saved non-adjacent relationships as curved cross-links over the stage track.
  useEffect(()=>{
    const viewport=routeViewportRef.current;
    if(!viewport){setRelationshipOverlay([]);setRelationshipOverlaySize({width:0,height:0});return;}
    const measure=()=>{
      const bounds=viewport.getBoundingClientRect();
      const track=viewport.querySelector(".route-flow-stage-track");
      const width=Math.max(viewport.clientWidth,track?.scrollWidth||0);
      const height=Math.max(viewport.clientHeight,track?.scrollHeight||0);
      const cards=new Map();
      viewport.querySelectorAll<HTMLElement>("[data-route-operation-id]").forEach(card=>{
        const id=card.dataset.routeOperationId;
        if(!id)return;
        const rect=card.getBoundingClientRect();
        cards.set(id,{x:rect.left-bounds.left+viewport.scrollLeft+rect.width/2,y:rect.top-bounds.top+viewport.scrollTop+rect.height/2,width:rect.width,height:rect.height});
      });
      const ordered=lane.filter(operation=>operation.relationType!=="subprocess").slice().sort((a,b)=>a.sequence-b.sequence);
      const items:Array<{id:string;type:RouteRelationshipType;path:string;arrow:string;label:string;x:number;y:number}>=[];
      for(const link of relationships){
        if(link.status==="Disabled")continue;
        const fromIndex=ordered.findIndex(operation=>operation.id===link.fromOperationId);
        const toIndex=ordered.findIndex(operation=>operation.id===link.toOperationId);
        if(fromIndex>=0&&toIndex===fromIndex+1)continue;
        const from=cards.get(link.fromOperationId),to=cards.get(link.toOperationId);
        if(!from||!to)continue;
        const dx=to.x-from.x,dy=to.y-from.y,forward=dx>=0;
        const startX=from.x+(forward?1:-1)*from.width/2,startY=from.y;
        const endX=to.x+(forward?-1:1)*to.width/2,endY=to.y;
        const span=endX-startX,lift=Math.max(58,Math.min(180,Math.abs(span)*.18));
        const direction=forward?-1:1;
        const control1={x:startX+span*.25,y:startY+direction*lift};
        const control2={x:endX-span*.25,y:endY+direction*lift};
        const pathData="M "+startX+" "+startY+" C "+control1.x+" "+control1.y+" "+control2.x+" "+control2.y+" "+endX+" "+endY;
        const tx=endX-control2.x,ty=endY-control2.y,length=Math.hypot(tx,ty)||1;
        const ux=tx/length,uy=ty/length,px=-uy,py=ux,tipX=endX,tipY=endY;
        const arrowData="M "+(tipX-ux*15+px*6)+" "+(tipY-uy*15+py*6)+" L "+tipX+" "+tipY+" L "+(tipX-ux*15-px*6)+" "+(tipY-uy*15-py*6);
        items.push({id:link.id,type:link.relationshipType,path:pathData,arrow:arrowData,label:link.label||relationLabel(link.relationshipType),x:(from.x+to.x)/2,y:Math.min(from.y,to.y)-lift+12});
      }
      setRelationshipOverlay(current=>JSON.stringify(current)===JSON.stringify(items)?current:items);
      setRelationshipOverlaySize(current=>current.width===width&&current.height===height?current:{width,height});
    };
    measure();
    const observer=new ResizeObserver(measure);
    observer.observe(viewport);
    const track=viewport.querySelector(".route-flow-stage-track");
    if(track)observer.observe(track);
    window.addEventListener("resize",measure);
    return ()=>{observer.disconnect();window.removeEventListener("resize",measure);};
  },[relationships,routeOperations,lane,routeNodes,branch,routeZoom]);

  return <section className="route-flow-workspace" data-workspace-theme={workspaceTheme}>
    <header className="route-flow-workspace-head">
      <div><div className="eyebrow"><span className="eyebrow-mark"/> AXIMACH · LIVE ROUTE EDITOR</div><h1>Route Flow <span>&amp; Relationships</span></h1><p>Open this as a dedicated route canvas. Material, transport, process steps and saved relationship types stay linked to their original PO component line.</p></div>
      <div className="route-flow-head-actions"><button type="button" className="button-quiet compact-button route-flow-back-to-dashboard" data-testid="route-flow-back-to-dashboard" aria-label="Back to dashboard" onClick={onBack}><ArrowLeft size={14}/> Dashboard</button><RouteLayoutPicker value={routeLayout} onChange={setRouteLayout} compact/><WorkspaceThemePicker value={workspaceTheme} onChange={setWorkspaceTheme}/><span className={"route-flow-sync "+(syncStatus==="synced"?"is-synced":"")}><i/>{syncLabel}</span><div className="route-flow-export-controls" data-testid="route-flow-export-controls"><label>Format<select aria-label="Route export format" value={exportFormat} onChange={e=>setExportFormat(e.target.value as typeof exportFormat)}><option value="svg">SVG vector</option><option value="png">PNG image</option><option value="pdf">PDF / print</option><option value="csv">Excel CSV</option><option value="json">JSON data</option></select></label><label>Paper size<select aria-label="Export paper size" value={exportPaperSize} onChange={event=>setExportPaperSize(event.target.value as RoutePaperSize)}>{(["A0","A1","A2","A3","A4"] as const).map(size=><option key={size} value={size}>{size}</option>)}</select></label><label>Orientation<select aria-label="Export orientation" value={exportOrientation} onChange={event=>setExportOrientation(event.target.value as RoutePaperOrientation)}><option value="landscape">Landscape</option><option value="portrait">Portrait</option></select></label><button className="button-quiet compact-button" onClick={()=>void exportRouteFile()}><FileDown size={14}/> Download</button></div><button className="button-quiet" onClick={openProcessMap}><Workflow size={15}/> Open Process Plan</button></div>
    </header>
    {notice&&<div className="notice-banner"><ShieldCheck size={15}/><span>{notice}</span></div>}
    {inspectedMaterialTransportEntry&&<MaterialTransportRecordInspector entry={inspectedMaterialTransportEntry} anchor={transportPopupPoint} vendor={inspectedMaterialTransportVendor} directoryRoute={inspectedMaterialTransportRoute} onClose={()=>setInspectedMaterialTransportId("")} onOpenDirectory={()=>{setInspectedMaterialTransportId("");onSelectModule("transport-master",{companyId,poId,poLineId,componentId});}}/>}
    {inspectedTransportLeg&&<TransportRecordInspector leg={inspectedTransportLeg} anchor={transportPopupPoint} materialEntry={routeMaterials.find(entry=>entry.id===inspectedTransportLeg.materialEntryId)} sourceMaterialEntries={(inspectedTransportLeg.sourceMaterialEntryIds||[]).map(id=>routeMaterials.find(entry=>entry.id===id)).filter((entry):entry is MaterialCostEntryRecord=>Boolean(entry))} fromOperationName={processName(inspectedTransportLeg.anchorOperationId)} toOperationName={processName(inspectedTransportLeg.targetOperationId||"")} sourceOperationNames={(inspectedTransportLeg.sourceOperationIds||[]).map(id=>routeOperations.find(row=>row.id===id)?.name||id)} targetOperationNames={(inspectedTransportLeg.targetOperationIds||[]).map(id=>routeOperations.find(row=>row.id===id)?.name||id)} stopVendorNames={Object.fromEntries(vendors.map(vendor=>[vendor.id,vendor.company]))} stopOperationNames={Object.fromEntries(routeOperations.map(operation=>[operation.id,"OP-"+String(operation.sequence).padStart(3,"0")+" · "+operation.name]))} vendor={inspectedTransportVendor} directoryRoute={inspectedTransportRoute} legacyVendorRoute={inspectedLegacyVendorRoute} onClose={()=>setInspectedTransportId("")} onOpenDirectory={()=>{setInspectedTransportId("");onSelectModule("transport-master",{companyId,poId,poLineId,componentId});}}/>}
    <div className="route-flow-scope-bar">
      <label>Company<select value={companyId} onChange={e=>{setCompanyPick(e.target.value);setPoPick("");setLinePick("");}}><option value="">Select company…</option>{companies.map(row=><option key={row.id} value={row.id}>{row.name}</option>)}</select></label>
      <label>Purchase order<select value={poId} onChange={e=>{setPoPick(e.target.value);setLinePick("");}}><option value="">Select PO…</option>{companyOrders.map(row=><option key={row.id} value={row.id}>{row.number}</option>)}</select></label>
      <label>Component / PO line<select value={poLineId} onChange={e=>setLinePick(e.target.value)}><option value="">Select PO component line…</option>{lineOptions.map(row=>{const part=data.componentParts.find(p=>p.id===row.partId);const lineComponent=data.components.find(item=>item.id===row.componentId);return <option key={row.id} value={row.id}>{lineComponent?.partNumber||"Missing component"} · {lineComponent?.name||"Component"}{part?" · "+part.partNumber+" "+part.name:""} · Qty {row.quantity}</option>;})}</select></label>
      <label>Route branch<select value={branch} onChange={e=>setBranchPick(e.target.value)}>{branches.map(value=><option key={value}>{value}</option>)}</select></label>
      <div className="route-flow-scope-stats"><strong>{routeNodes.length}</strong><span>ROUTE STAGES</span><strong>{routeLegs.length}</strong><span>TRANSPORT LEGS</span></div>
    </div>

    <section className="route-flow-canvas-panel">
      <div className="route-flow-canvas-heading"><div><span className="eyebrow">LIVE PO-LINE WORKFLOW</span><h2>{component?.partNumber||"—"} · {component?.name||"Select a component"}</h2><p>{order?.number||"No PO selected"} · {line?.quantity||0} ordered · {branch} · {routeMaterials.length} material allocation(s)</p></div><div className="route-flow-canvas-tools"><button className="button-quiet compact-button" disabled={!poLineId} onClick={()=>setShowAddOperation(v=>!v)}><Plus size={14}/> Add process stage</button><button className="button-quiet compact-button" disabled={!poLineId} onClick={()=>setShowTransportEditor(v=>!v)}><Truck size={14}/> Add transport leg</button><button className="button-primary compact-button" disabled={!poLineId} onClick={()=>setShowRelationshipEditor(v=>!v)}><GitBranch size={14}/> Add relationship</button><button type="button" className="button-quiet compact-button" aria-pressed={routeCanvasMode==="graph"} onClick={()=>setRouteCanvasMode(value=>value==="graph"?"cards":"graph")}>{routeCanvasMode==="graph"?"Stage cards":"Interactive graph"}</button></div></div>
      <div className="route-flow-canvas-layout"><div className="route-flow-map-main ax-map-fullscreen-shell" ref={mapViewportRef} data-route-layout={routeLayout}><ImmersiveWorkspaceControls targetRef={mapViewportRef} onNotice={onNotice}/>
        {routeCanvasMode==="cards"&&<div className="ax-map-zoom-toolbar" role="group" aria-label="Route flow zoom controls">
          <button type="button" aria-label="Zoom out" title="Zoom out" onClick={()=>setRouteZoom(value=>Math.max(.55,Number((value-.1).toFixed(2))))}>−</button>
          <output aria-live="polite">{Math.round(routeZoom*100)}%</output>
          <button type="button" aria-label="Zoom in" title="Zoom in" onClick={()=>setRouteZoom(value=>Math.min(2,Number((value+.1).toFixed(2))))}>+</button>
          <button type="button" className="ax-map-zoom-fit" onClick={()=>setRouteZoom(.82)} title="Fit route">Fit</button>
        </div>}
      {routeNodes.length===0?<div className="route-flow-empty"><Package size={28}/><strong>Select a PO line with saved route data</strong><span>Material allocations and production operations will appear here.</span></div>:routeCanvasMode==="graph"?
      <div className="route-flow-graph-canvas" data-testid="route-flow-react-canvas" data-edge-count={routeFlowDisplayedEdges.length} data-total-edge-count={routeFlowGraph.edges.length} data-focus-only={routeFlowFocusMode?"true":"false"} data-focus-node-ids={routeFlowGraph.focusNodeIds.join(",")} aria-label={"Route Flow graph: "+routeFlowGraph.nodes.length+" nodes, "+routeFlowDisplayedEdges.length+" of "+routeFlowGraph.edges.length+" connections shown"}>
        <div className="route-flow-graph-toolbar"><span>MAIN · ALTERNATE · REWORK · TRANSPORT</span><span className="route-flow-edge-count" data-testid="route-flow-edge-count">{routeFlowFocusMode?routeFlowDisplayedEdges.length+" focused / "+routeFlowGraph.edges.length+" total connections":routeFlowGraph.edges.length+" connections"}</span><small>Drag nodes to arrange · drag from a node handle to another to save a connection · pinch / wheel to zoom</small>{compactGraphViewport&&routeFlowGraph.focusNodeIds.length>0&&<button type="button" className="button-quiet compact-button" aria-label={showAllMobileConnections?"Focus selected route":"Show all connections"} onClick={()=>setShowAllMobileConnections(value=>!value)}>{showAllMobileConnections?"Focus selected route":"Show all connections"}</button>}<button type="button" className="button-quiet compact-button" onClick={resetRouteGraphLayout} disabled={!routeGraphLayoutStorageKey}>Reset node layout</button></div>
        <RouteConnectorLegend/>
        <ManufacturingGraphCanvas
          key={routeGraphResetRevision}
          nodes={routeFlowDisplayedNodes}
          edges={routeFlowDisplayedEdges}
          nodeTypes={ROUTE_FLOW_NODE_TYPES}
           fitView={!compactGraphViewport}
           fitViewOptions={{padding:.14,minZoom:.12,maxZoom:1.35}}
           minZoom={.12}
          maxZoom={2.8}
          nodesDraggable
          nodesConnectable
          onConnect={connectRouteNodes}
          onNodeDragStop={persistRouteGraphNodePosition}
          nodesFocusable
          panOnDrag
          zoomOnScroll
          zoomOnPinch
          minimapNodeColor={node=>node.data.accent}
          className="route-flow-shared-graph-layer"
          testId="route-flow-shared-canvas"
        >
          <RouteFlowFitController compact={compactGraphViewport} focusNodeIds={routeFlowGraph.focusNodeIds} revision={routeLayout+":"+routeGraphLayoutStorageKey+":"+(compactGraphViewport?"compact":"wide")+":"+routeFlowGraph.nodes.map(node=>node.id).join(";")}/>
        </ManufacturingGraphCanvas>
      </div>:
      <div className="route-flow-stage-scroll" ref={routeViewportRef}><div className="route-flow-stage-zoom-content" style={{zoom:routeZoom}}>{relationshipOverlaySize.width>0&&<svg className="route-flow-relationship-overlay" width={relationshipOverlaySize.width} height={relationshipOverlaySize.height} aria-hidden="true">{relationshipOverlay.map(item=><g key={item.id} className={"route-flow-curve-"+item.type}><path className="route-flow-curve-shadow" d={item.path}/><path className="route-flow-curve-path" d={item.path}/><path className="route-flow-curve-head" d={item.arrow}/><text className="route-flow-overlay-label" x={item.x} y={item.y}>{item.label}</text></g>)}</svg>}<RouteConnectorLegend/><div className="route-flow-stage-track" data-route-layout={routeLayout}>
        {routeNodes.map((node,index)=>{
          const connector=index<routeNodes.length-1?connectorFor(index):null;
          return <div className="route-flow-stage-wrap" key={node.id}>
            <article className={"route-flow-stage-card route-flow-stage-"+node.kind} data-route-operation-id={node.kind==="operation"?node.operation.id:undefined}>
              {node.kind==="material"&&<><div className="route-flow-node-top"><Package size={18}/><small>MANDATORY MATERIAL STAGE</small></div><strong>{node.entry.materialName} · {node.entry.materialGrade}</strong><span>{node.entry.partNumber||node.entry.partName||"Component-level allocation"} · {node.entry.shapeType}</span><span>{node.entry.quantity} pieces · {Number(node.entry.totalWeightKg||0).toFixed(3)} kg</span><span>Supplier: {vendors.find(v=>v.id===node.entry.vendorId)?.company||"Not assigned"}</span><em>{money(node.entry.materialCost)} material · {money(node.entry.cuttingCost)} cutting</em><small>Given {dateTime(node.entry.givenDate)} · Due {dateTime(node.entry.deliveryDate)}</small><button onClick={openProcessMap}>Edit material <ArrowRight size={12}/></button></>}
              {node.kind==="material-transport"&&<button type="button" className={"ax-transport-icon-trigger vehicle-"+vehicleClassFor(node.entry.transportVehicleType||"")} aria-label="Open inbound material transport popup" title={(node.entry.transportVehicleType||"Vehicle")+" · "+(node.entry.transportFrom||"Pickup")+" → "+(node.entry.transportTo||"Destination")} onClick={event=>{setInspectedMaterialTransportId(node.entry.id);setInspectedTransportId("");setTransportPopupPoint(transportPopupAnchor(event.currentTarget));}}><VehicleTypeIcon vehicleType={node.entry.transportVehicleType||""} size={20}/></button>}
              {node.kind==="transport"&&<><button type="button" className={"ax-transport-icon-trigger vehicle-"+vehicleClassFor(node.leg.vehicleType)} aria-label="Open transport leg popup" title={(node.leg.vehicleType||"Vehicle")+" · "+node.leg.fromLocation+" → "+(node.leg.waypoints||[]).concat(node.leg.toLocation||"").filter(Boolean).join(" → ")} onClick={event=>{setInspectedTransportId(node.leg.id);setInspectedMaterialTransportId("");setTransportPopupPoint(transportPopupAnchor(event.currentTarget));}}><VehicleTypeIcon vehicleType={node.leg.vehicleType} size={20}/></button>{(node.leg.targetOperationIds?.length||node.leg.targetOperationId)&&<small className="route-flow-transport-target">{(node.leg.targetOperationIds?.length?node.leg.targetOperationIds:[node.leg.targetOperationId||""]).map(id=>routeOperations.find(operation=>operation.id===id)?.name||id).join(" + ")}</small>}</>}
              {node.kind==="operation"&&<>{materialLinksAt(node.operation.id,"before").map(renderMaterialProcessLink)}<div className="route-flow-node-top"><Factory size={18}/><small>OP-{String(node.operation.sequence).padStart(3,"0")} · {node.operation.status}</small></div><strong>{node.operation.name}</strong><span>{node.operation.category} · {node.operation.subcategory||"Sub-process not selected"}</span><span>Qty {node.operation.quantity} · {vendors.find(v=>v.id===node.operation.vendorId)?.company||"Vendor not assigned"}</span><em>{money(node.operation.quantity*(node.operation.actualRatePerPart||node.operation.ratePerPart))} process amount</em><small>Start {dateTime(node.operation.plannedStart)} · Due {dateTime(node.operation.plannedEnd)}</small><button onClick={()=>setEditingOperation(node.operation)}>Edit here <ArrowRight size={12}/></button>{materialLinksAt(node.operation.id,"after").map(renderMaterialProcessLink)}</>}
              {node.kind==="missing-material"&&<><div className="route-flow-node-top"><Package size={18}/><small>REQUIRED FIRST STAGE</small></div><strong>Material allocation missing</strong><span>A manufacturing route must have its material / grade allocation before its first process.</span><button onClick={openProcessMap}>Add material <ArrowRight size={12}/></button></>}
            </article>
            {connector&&<RouteCurve type={connector.type} layout={routeLayout} transport={connector.transport} label={connector.label} vehicleType={connector.vehicleType} tripCount={connector.tripCount} transportLegId={connector.transportLegId} materialTransportId={connector.materialTransportId} onTransportClick={(id,kind,element)=>{setTransportPopupPoint(transportPopupAnchor(element));if(kind==="leg"){setInspectedTransportId(id);setInspectedMaterialTransportId("");}else{setInspectedMaterialTransportId(id);setInspectedTransportId("");}}}/>}
          </div>;
        })}
      </div></div></div>}
      </div><aside className="route-flow-relationship-panel">
        <div><span className="eyebrow">ROUTE DESIGN TOOLKIT</span><h3>Saved Relationship Types (21)</h3><small className="route-flow-connector-count-note">21 process links + Material + Transport = 23 connector styles</small></div>
        <div className="route-flow-relationship-types">
          {RELATIONSHIPS.map(item=><button type="button" key={item.id} className={"route-flow-relationship-type route-flow-curve-"+item.id+(relationshipType===item.id?" is-selected":"")} onClick={()=>{setRelationshipType(item.id);setShowRelationshipEditor(true);}}>
            <span className="route-flow-type-swatch" aria-hidden="true"/>
            <span><strong>{item.label}</strong><small>{item.description}</small></span>
          </button>)}
        </div>
        <div className="route-flow-relationship-matrix"><h4>RELATIONSHIP MATRIX · {relationshipMatrixRows.length}</h4>
          {relationshipMatrixRows.length?relationshipMatrixRows.map((link,index)=><div className="route-flow-matrix-row" key={link.fromId+"-"+link.toId+"-"+index}>
            <strong title={processName(link.fromId)}>{processName(link.fromId)}</strong>
            <span className={"route-flow-matrix-arrow route-flow-curve-"+link.type} aria-label={relationLabel(link.type)}><i/></span>
            <strong title={processName(link.toId)}>{processName(link.toId)}</strong>
            <em title={relationLabel(link.type)}>{relationLabel(link.type)} · {link.status}</em>
          </div>):<div className="route-flow-matrix-empty">No saved route connections yet. Add process stages or select a relationship type above.</div>}
        </div>
        <button type="button" className="button-primary compact-button" onClick={()=>setShowRelationshipEditor(true)}><GitBranch size={14}/> Add selected relationship</button>
      </aside></div>
      <div className="route-flow-legend">
<RouteConnectorLegend compact/></div>
    </section>

    <RouteFlowShowcase/>

    {showTransportEditor&&<section className="route-flow-editor-panel">
      <div className="route-flow-editor-title"><div><span className="eyebrow">TRANSPORT DIRECTORY · MULTIPLE CARRIERS SUPPORTED</span><h3>Add one carrier movement with multiple pickups, stops and deliveries</h3></div><button className="close-round compact" onClick={()=>setShowTransportEditor(false)}><X size={16}/></button></div>
      <div className="route-flow-editor-grid">
        <SearchableMultiSelect id="route-flow-from-processes" label="Pickup from process(es) · one or more" selected={transportFromOperationIds} placeholder="Search and select source processes…" options={routeOperations.filter(row=>!transportToOperationIds.includes(row.id)).map(row=>({id:row.id,label:row.name+" · OP-"+row.sequence+" · ID "+row.id+" · "+(row.branch||"Main route")}))} onChange={values=>{setTransportFromOperationIds(values);}}/>
        <SearchableMultiSelect id="route-flow-from-materials" label="And / or collect material allocations" selected={transportFromMaterialIds} placeholder="Search material and part pickups…" options={routeMaterials.map(row=>({id:row.id,label:[row.partNumber||row.partName||"Part",row.materialName,row.materialGrade,"Qty "+row.quantity,"ID "+row.id].filter(Boolean).join(" · ")}))} onChange={setTransportFromMaterialIds}/>
        <SearchableMultiSelect id="route-flow-to-processes" label="Deliver to process(es) · multi-drop" selected={transportToOperationIds} placeholder="Search and select receiving processes…" options={routeOperations.filter(row=>!transportFromOperationIds.includes(row.id)).map(row=>({id:row.id,label:row.name+" · OP-"+row.sequence+" · "+(row.branch||"Main route")}))} onChange={values=>{setTransportToOperationIds(values);}}/>
        <label className="route-flow-wide">Intermediate stops / supplier & vendor visits · one per line<textarea rows={3} value={transportWaypointsText} onChange={e=>setTransportWaypointsText(e.target.value)} placeholder={"Raw-material mill pickup\nLaser cutting vendor · drop ribs and webs\nCNC machining vendor · collect machined parts\nReturn to factory"} /></label>
        <label className="route-flow-wide">Structured stop payload manifest · one payload per line<textarea rows={4} value={transportStopsText} onChange={e=>setTransportStopsText(e.target.value)} placeholder={"1 | Pickup | Raw material mill | VENDOR-ID |  | material-entry | MATERIAL-ENTRY-ID | 378 | kg | Planned |  |  |  |  |  | STOP-ID | ITEM-ID\n2 | Drop | Laser vendor A | VENDOR-ID | OPERATION-ID | component-part | COMPONENT-PART-ID | 250 | pcs | Planned |  |  |  |  |  | STOP-ID | ITEM-ID"} /><small className="field-hint">15 base columns plus optional stop ID and item ID (17 total): sequence, action, location, vendor ID, process ID, payload type, payload ID, planned quantity, unit, status, handed-over quantity, received quantity, rejected quantity, actual time, handover reference, stop ID, item ID. Reuse the same stop ID for grouped payload lines; retain an item ID when editing. Repeat a sequence/location to add another payload item to the same stop.</small></label>
        <label>Transport vendor<select value={transportVendorId} onChange={e=>{setTransportVendorId(e.target.value);setTransportRouteId("");}}><option value="">Select a carrier…</option>{vendors.map(v=><option key={v.id} value={v.id}>{v.company} · {v.phone||"No phone"}</option>)}</select></label>
        <label>Saved route<select value={transportRouteId} onChange={e=>{setTransportRouteId(e.target.value);const r=transportChoices.find(item=>item.id===e.target.value);if(r){setTransportVendorId(r.vendorId);setTransportFrom(r.fromLocation);setTransportTo(r.toLocation);setVehicleType(r.vehicleType);setTripDirection(r.tripDirection);setTransportWaypointsText((r.waypoints||[]).join("\n"));setTransportAmount(String(r.fixedAmount || ""));}}}><option value="">Choose a saved route or enter new locations…</option>{transportChoices.filter(r=>!transportVendorId||r.vendorId===transportVendorId).map(r=><option key={r.id} value={r.id}>{r.fromLocation} → {r.toLocation} · {r.vehicleType} · {money(r.fixedAmount)}</option>)}</select></label>
        <label>From location<input list="route-flow-locations" value={transportFrom} onChange={e=>setTransportFrom(e.target.value)} placeholder="Search or enter new pickup location"/></label>
        <label>To location<input list="route-flow-locations" value={transportTo} onChange={e=>setTransportTo(e.target.value)} placeholder="Search or enter new destination"/></label>
        <datalist id="route-flow-locations">{locationHints.map(value=><option key={value} value={value}/>)}</datalist>
        <VehicleTypePicker id="route-flow-vehicle-type" label="Vehicle type" value={vehicleType} onChange={setVehicleType} options={[...VEHICLE_TYPES,...routes.map(row=>row.vehicleType),...legs.map(row=>row.vehicleType)]}/>
        <label>Trip pattern<select value={tripDirection} onChange={e=>setTripDirection(e.target.value as TransportTripDirection)}><option value="One-way">One-way · direct journey</option><option value="Two-way">Two-way · return trip</option><option value="Multi-stop">Multi-stop · multiple pickups / drops</option></select></label>
        <label>Trips / carries<input type="number" min="1" step="1" value={tripCount} onChange={e=>setTripCount(e.target.value)}/></label>
        <label>Amount per trip (₹)<input type="number" min="0" step="0.01" value={transportAmount} onChange={e=>setTransportAmount(e.target.value)}/></label>
        <label>Pickup date &amp; time<input type="datetime-local" value={pickupAt} onChange={e=>setPickupAt(e.target.value)}/></label>
        <label>Delivery date &amp; time<input type="datetime-local" value={deliveryAt} onChange={e=>setDeliveryAt(e.target.value)}/></label>
        <label className="route-flow-wide">Notes<input value={transportNotes} onChange={e=>setTransportNotes(e.target.value)} placeholder="Special handling, route instructions, vehicle details…"/></label>
      </div>
      <div className="route-flow-editor-actions"><small>Each save creates a separate transport leg. Add several carriers / vehicle types on the same process connection as separate records.</small><button className="button-primary" onClick={saveTransportLeg}><Save size={14}/> Save transport leg</button></div>
    </section>}

    {showAddOperation&&<OperationQuickCreate poId={poId} poLineId={poLineId} componentId={componentId} sequence={Math.max(0,...routeOperations.map(row=>row.sequence))+1} branch={branch} vendors={vendors.map(v=>({id:v.id,company:v.company}))} processDefinitions={processDefinitions} onSave={saveNewOperation} onCancel={()=>setShowAddOperation(false)}/>}
    {editingOperation&&<OperationInlineEditor operation={editingOperation} vendors={vendors.map(v=>({id:v.id,company:v.company}))} onSave={saveInlineOperation} onCancel={()=>setEditingOperation(null)}/>}

    {showRelationshipEditor&&<section className="route-flow-editor-panel">
      <div className="route-flow-editor-title"><div><span className="eyebrow">RELATIONSHIP DIRECTORY · PERSISTED CONNECTIONS</span><h3>Add a typed process relationship</h3></div><button className="close-round compact" onClick={()=>setShowRelationshipEditor(false)}><X size={16}/></button></div>
      <div className="route-flow-editor-grid">
        <label>From process<select value={fromOperationId} onChange={e=>setFromOperationId(e.target.value)}><option value="">Select source process…</option>{routeOperations.map(row=><option key={row.id} value={row.id}>{row.name} · OP-{row.sequence}</option>)}</select></label>
        <label>To process<select value={toOperationId} onChange={e=>setToOperationId(e.target.value)}><option value="">Select destination process…</option>{routeOperations.map(row=><option key={row.id} value={row.id}>{row.name} · OP-{row.sequence}</option>)}</select></label>
        <label>Relationship type<select value={relationshipType} onChange={e=>setRelationshipType(e.target.value as RouteRelationshipType)}>{RELATIONSHIPS.map(item=><option key={item.id} value={item.id}>{item.label} · {item.description}</option>)}</select></label>
        <label>Link status<select value={relationshipStatus} onChange={e=>setRelationshipStatus(e.target.value as RouteRelationshipStatus)}>{STATUS_OPTIONS.filter(value=>value!=="Disabled").map(value=><option key={value}>{value}</option>)}</select></label>
        {routeRelationshipRequiresCriteria(relationshipType,relationshipStatus)&&<label className="route-flow-wide">Condition / acceptance rule *<input aria-label="Condition / acceptance rule" required value={relationshipCondition} onChange={e=>setRelationshipCondition(e.target.value)} placeholder="Example: CMM result = Accepted; otherwise hold, scrap or send to rework"/><small className="field-hint">Required for conditional/rework links and any relationship marked Conditional. A blank rule cannot be saved.</small></label>}
        <label className="route-flow-wide">Notes<input value={relationshipNotes} onChange={e=>setRelationshipNotes(e.target.value)} placeholder="Why these process steps are linked…"/></label>
      </div>
      <div className="route-flow-editor-actions"><small>The relationship is saved against this PO line and shown with its own arrow colour, curve and pattern.</small><button className="button-primary" onClick={saveRelationship}><Save size={14}/> Save relationship</button></div>
    </section>}

    <section className="route-flow-bottom-grid">
      <div className="surface-panel route-flow-record-panel"><div className="panel-heading"><div><h3>Saved relationship links</h3><p>These links are persisted with the selected PO line.</p></div><span className="module-number">{relationships.length} LINKS</span></div>
        {relationships.length?relationships.map(link=><div className="route-flow-saved-link" key={link.id}><span className={"route-flow-link-symbol route-flow-curve-"+link.relationshipType}>{RELATIONSHIPS.find(item=>item.id===link.relationshipType)?.symbol}</span><div><strong>{processName(link.fromOperationId)} → {processName(link.toOperationId)}</strong><small>{relationLabel(link.relationshipType)} · {link.status}{link.condition?" · "+link.condition:""}</small></div><button className="button-quiet compact-button" disabled={link.status==="Disabled"} onClick={()=>disableRelationship(link)}>Disable</button></div>):<div className="route-flow-empty-inline">No explicit relationship links saved for this PO line yet. Existing main, alternate and rework operation branches remain visible in the route.</div>}
      </div>
      <div className="surface-panel route-flow-module-links"><div className="panel-heading"><div><h3>Connected manufacturing modules</h3><p>Open the source module to edit the underlying live record.</p></div><Waypoints size={18}/></div>
        <div className="route-flow-module-link-grid">
          {[{id:"companies",title:"Company Directory",icon:Factory,meta:companies.length+" companies"},{id:"components",title:"Component Directory",icon:Box,meta:data.components.length+" components"},{id:"purchasing",title:"Purchase Orders",icon:Package,meta:orders.length+" purchase orders"},{id:"vendors",title:"Vendor Directory",icon:Factory,meta:vendors.length+" vendors"},{id:"transport-master",title:"Transport Directory",icon:Truck,meta:routes.length+" saved transport routes"},{id:"contact360",title:"Contact 360",icon:Users,meta:"Company and vendor contacts"},{id:"process-master",title:"Process Directory",icon:Workflow,meta:data.processDefinitions.length+" process definitions"},{id:"planned-cost",title:"Component Planned Cost",icon:CircleDollarSign,meta:"Component and process plans"},{id:"vendor-capability",title:"Vendor Network",icon:Network,meta:"Process capability network"},{id:"inventory",title:"Material Directory",icon:Package,meta:materials.length+" material allocations"},{id:"production",title:"Production Plan",icon:Activity,meta:operations.length+" process operations"},{id:"route-flow",title:"Route Flow & Relationships",icon:GitBranch,meta:relationships.length+" saved relationships"},{id:"manufacturing-universe",title:"Manufacturing Universe",icon:Network,meta:"Live 3D overview"},{id:"dispatch",title:"Transport & Dispatch",icon:Truck,meta:legs.length+" transport legs"},{id:"quality",title:"Quality Inspection",icon:ClipboardCheck,meta:"Inspection and acceptance"},{id:"costing",title:"Costing & Payment",icon:GitMerge,meta:"Process, material and payment costs"},{id:"communications",title:"Follow-up Centre",icon:MessageCircle,meta:"Assigned contacts and follow-ups"},{id:"reports",title:"Reports & Analytics",icon:Activity,meta:"Manufacturing and delivery reports"},{id:"ai-insights",title:"AI Insights",icon:Sparkles,meta:"Analysis of saved operating data"},{id:"export",title:"Data Exchange Centre",icon:FileDown,meta:"Import, export and backups"}].map(item=>{const Icon=item.icon;return <button key={item.id} onClick={()=>onSelectModule(item.id,{companyId,poId,poLineId,componentId})}><Icon size={15}/><span><strong>{item.title}</strong><small>{item.meta}</small></span><ArrowRight size={13}/></button>;})}
        </div>
      </div>
    </section>
    {mobileExitPortalHost ? createPortal(
      <button type="button" className="route-flow-mobile-back"
        data-testid="route-flow-mobile-back" aria-label="Back to dashboard"
        onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true"/> Dashboard
      </button>,
      mobileExitPortalHost
    ) : null}
  </section>;
}
