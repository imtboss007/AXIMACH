import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useNodesInitialized, useReactFlow } from "@xyflow/react";
import type { Edge, Node, NodeProps, NodeTypes } from "@xyflow/react";
import { ManufacturingGraphCanvas } from "./ManufacturingGraphCanvas";
import { ManufacturingGraphPorts } from "./ManufacturingGraphPorts";
import { getFactoryProcessZones } from "./ProcessScene3D";
import { assignManufacturingGraphPorts, groupFactoryCellRelationshipRecords, groupFactoryCellSequenceRecords, routeRelationshipEdgeGeometry } from "./manufacturingGraphLayout.mjs";
import { getRelationshipConnectorStyle } from "./routeRelationshipStyles.mjs";
import type { OperationRecord, RouteRelationshipRecord } from "./manufacturingData";

type Props = {
  operations: OperationRecord[];
  routeRelationships: RouteRelationshipRecord[];
  selectedOperationId: string;
  selectedOperation?: OperationRecord;
  selectedMachine?: string;
  selectedVendor?: string;
  selectedPurchaseOrder?: string;
  selectedPart?: string;
  vfxEnabled?: boolean;
  onSelectOperation: (id: string) => void;
  onOpenOperation: (operation: OperationRecord) => void;
};

const STATUS = {
  running: "#e8b35f",
  complete: "#73c7a0",
  exception: "#e27d78",
  planned: "#79b9d0"
};

function statusTone(operations: OperationRecord[]) {
  if (operations.some(operation => operation.status === "Quality hold" || operation.status === "Rejected")) return STATUS.exception;
  if (operations.some(operation => operation.status === "Running")) return STATUS.running;
  if (operations.length && operations.every(operation => operation.status === "Complete")) return STATUS.complete;
  return STATUS.planned;
}

function operationCode(operation: OperationRecord) {
  return "OP-" + String(operation.sequence).padStart(3, "0");
}

function MachineGlyph({ kind, tone }: { kind: string; tone: string }) {
  const steel = "#9fb5bf";
  const light = "#d2dfe3";
  const dark = "#263d49";
  const glass = "#4b7888";
  const base = <path d="M8 66 L103 66 L112 57 L18 57 Z" fill="#203744" stroke="#637f8b" strokeWidth="1.3"/>;
  let machine: ReactNode;
  switch (kind) {
    case "machining":
      machine = <>
        <path d="M23 56 V18 L31 11 H75 L83 18 V56 Z" fill={steel} stroke={light} strokeWidth="1.2"/>
        <path d="M31 22 H66 V48 H31 Z" fill={dark} stroke="#c1d0d5"/>
        <path d="M35 26 H61 V44 H35 Z" fill={glass} stroke="#91b7c2"/>
        <path d="M48 13 H66 V22 H48 Z M50 22 V33" fill="none" stroke={dark} strokeWidth="3"/>
        <path d="M41 50 H70 M49 47 V53 M64 47 V53" stroke={light} strokeWidth="2"/>
        <path d="M84 31 H99 V55 H84 Z" fill="#526b77" stroke={light}/>
        <rect x="87" y="35" width="9" height="6" rx="1" fill={tone}/>
        <path d="M18 58 H108" stroke={tone} strokeWidth="2"/>
      </>;
      break;
    case "lathe":
      machine = <>
        <path d="M15 47 H108 V59 H15 Z" fill="#617985" stroke={light}/>
        <path d="M19 25 H43 V47 H19 Z M82 31 H104 V47 H82 Z" fill={steel} stroke={light}/>
        <circle cx="45" cy="36" r="12" fill={dark} stroke={light} strokeWidth="2"/>
        <circle cx="45" cy="36" r="5" fill={glass} stroke={tone} strokeWidth="1.5"/>
        <path d="M48 36 H86" stroke={light} strokeWidth="4"/>
        <path d="M59 26 L67 18 L75 26 L67 34 Z" fill="#738d98" stroke={light}/>
        <path d="M25 60 H99" stroke={tone} strokeWidth="2"/>
      </>;
      break;
    case "edm":
      machine = <>
        <path d="M21 55 V17 H91 V55 Z" fill="#526b77" stroke={light} strokeWidth="1.3"/>
        <path d="M29 24 H83 V47 H29 Z" fill={dark} stroke="#c1d0d5"/>
        <path d="M35 31 H77 V47 H35 Z" fill={glass} stroke="#92b4c0"/>
        <path d="M55 12 V35 M51 35 H59 L55 42 Z" fill={tone} stroke={light} strokeWidth="1"/>
        <path d="M18 58 H97" stroke={tone} strokeWidth="2"/>
        <path d="M11 62 H103" stroke="#667f89" strokeWidth="3"/>
      </>;
      break;
    case "welding":
      machine = <>
        <path d="M15 58 H107" stroke="#718c97" strokeWidth="5"/>
        <path d="M25 56 V46 H43 V56" fill={steel} stroke={light}/>
        <path d="M34 46 L43 34 L58 37 L71 23" fill="none" stroke="#c08a4d" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="43" cy="34" r="5" fill="#d6e0e3" stroke={dark} strokeWidth="2"/>
        <circle cx="58" cy="37" r="5" fill="#d6e0e3" stroke={dark} strokeWidth="2"/>
        <path d="M71 23 L81 27 L76 36 L69 31 Z" fill={tone} stroke={light}/>
        <path d="M82 38 L91 49 L101 49" fill="none" stroke="#738d98" strokeWidth="2"/>
        <path d="M17 17 V61 M17 17 H105 M105 17 V61" fill="none" stroke="#657f8a" strokeDasharray="4 3"/>
      </>;
      break;
    case "laser":
      machine = <>
        <path d="M19 55 V19 H96 V55 Z" fill="#526d79" stroke={light} strokeWidth="1.2"/>
        <path d="M27 26 H88 V48 H27 Z" fill={dark} stroke="#c2d0d4"/>
        <path d="M34 46 L42 32 H75 L83 46 Z" fill={glass} stroke="#83aab7"/>
        <path d="M59 21 V34 L55 40 H63 L59 34" fill={tone} stroke={light}/>
        <path d="M59 40 L59 49" stroke={tone} strokeWidth="2"/>
        <path d="M17 58 H100" stroke={tone} strokeWidth="2"/>
      </>;
      break;
    case "saw":
      machine = <>
        <path d="M24 58 V27 Q24 12 43 12 H81 Q99 12 99 27 V58" fill="none" stroke={steel} strokeWidth="8"/>
        <path d="M31 50 H92 V58 H31 Z" fill="#647c87" stroke={light}/>
        <circle cx="62" cy="30" r="13" fill={dark} stroke={light} strokeWidth="2"/>
        <circle cx="62" cy="30" r="4" fill={tone}/>
        <path d="M62 43 V50 M16 61 H108" stroke={tone} strokeWidth="2"/>
      </>;
      break;
    case "grinding":
      machine = <>
        <path d="M20 57 H105 V63 H20 Z" fill="#596f7b" stroke={light}/>
        <path d="M29 55 V22 H53 V55 Z" fill={steel} stroke={light}/>
        <circle cx="69" cy="36" r="19" fill="#344d5a" stroke={light} strokeWidth="3"/>
        <circle cx="69" cy="36" r="11" fill="#9eafb5" stroke={tone} strokeWidth="2"/>
        <circle cx="69" cy="36" r="3" fill={dark}/>
        <path d="M83 50 H102 V55 H83 Z" fill={steel} stroke={light}/>
      </>;
      break;
    case "gear-cutting":
      machine = <>
        <path d="M28 57 V16 H83 V57 Z" fill="#617985" stroke={light}/>
        <path d="M35 22 H76 V48 H35 Z" fill={dark} stroke="#bdcbd0"/>
        <path d="M57 9 V30 L48 39 M57 30 L66 39" fill="none" stroke={light} strokeWidth="4" strokeLinecap="round"/>
        <path d="M42 49 H70" stroke={tone} strokeWidth="3"/>
        <circle cx="57" cy="42" r="8" fill={glass} stroke={tone} strokeWidth="2"/>
        <path d="M18 60 H97" stroke={tone} strokeWidth="2"/>
      </>;
      break;
    case "heat-treatment":
      machine = <>
        <path d="M28 56 V13 H86 V56 Z" fill="#7a7770" stroke={light} strokeWidth="1.3"/>
        <path d="M37 23 H77 V48 H37 Z" fill="#3c2d27" stroke="#c3a48b"/>
        <path d="M43 44 C36 37 48 34 47 27 C57 34 54 38 59 43 C65 37 62 32 68 29 C74 39 73 42 68 46 Z" fill="#d97843" stroke="#f0ba75"/>
        <path d="M26 58 H89" stroke={tone} strokeWidth="2"/>
      </>;
      break;
    case "metrology":
      machine = <>
        <path d="M20 57 H105" stroke="#718b96" strokeWidth="6"/>
        <path d="M33 54 V14 H42 V54 M83 54 V14 H92 V54 M37 14 H88 V22 H37 Z" fill={steel} stroke={light}/>
        <path d="M62 22 V41" stroke={tone} strokeWidth="2"/>
        <path d="M58 41 H66 L62 48 Z" fill={tone} stroke={light}/>
        <rect x="48" y="48" width="28" height="6" rx="1" fill={dark} stroke={light}/>
      </>;
      default:
        machine = <>
          <path d="M20 54 H102 V61 H20 Z" fill="#667f8a" stroke={light}/>
          <path d="M31 52 V30 H90 V52 Z" fill={steel} stroke={light}/>
          <path d="M37 35 H84 V48 H37 Z" fill={dark} stroke="#c5d2d6"/>
          <path d="M47 30 V22 H76 V30 M54 22 V16 H69 V22" fill="none" stroke={tone} strokeWidth="2"/>
          <path d="M14 62 H109" stroke={tone} strokeWidth="2"/>
        </>;
  }
  return <g transform="translate(0 0)">
    {base}
    {machine}
    <circle cx="104" cy="10" r="4" fill={tone} stroke="#dce7ea" strokeWidth="1"/>
  </g>;
}

function stageCode(operation: OperationRecord) {
  return operationCode(operation);
}


type FactoryCellPort = {id:string;type:"source"|"target";position:"left"|"right"|"top"|"bottom";offset:number};
type FactoryCellNodeData = {
  ports:FactoryCellPort[];
  zoneId:string;
  firstOperationId:string;
  firstOperationName:string;
  firstOperationCode:string;
  label:string;
  kind:string;
  tone:string;
  cellNumber:string;
  stageCount:number;
  running:number;
  completed:number;
  held:number;
  quantityDone:number;
  quantityTotal:number;
  percent:number;
  selected:boolean;
  focusAnchor:boolean;
};
type FactoryCellGraphNode = Node<FactoryCellNodeData,"factoryCell">;

function FactoryCellGraphNodeView({data}:NodeProps<FactoryCellGraphNode>) {
  const isometric=data.kind!=="workcell";
  const stateLabel=data.held>0?"Quality hold":data.running>0?"Running":
    data.completed===data.stageCount?"Complete":"Planned";
  return <article className={"ax-factory-graph-node"+(data.selected?" is-selected":"")+(data.focusAnchor?" is-focus-anchor":"")}
    data-testid="factory-graph-node" data-zone-id={data.zoneId}
    data-selected={String(data.selected)}
    aria-label={data.label+", "+data.stageCount+" saved stages. "+data.firstOperationName}>
    <ManufacturingGraphPorts ports={data.ports}/>
    <div className="ax-factory-graph-node-head">
      <span className="ax-factory-graph-cell-number">{data.cellNumber}</span>
      <span className="ax-factory-graph-cell-kicker">PROCESS CELL</span>
      <span className="ax-factory-graph-stage-count">{data.stageCount} {data.stageCount===1?"STAGE":"STAGES"}</span>
    </div>
    <strong className="ax-factory-graph-cell-title">{data.label}</strong>
    <div className="ax-factory-graph-node-machine">
      <svg viewBox="0 0 120 70" aria-hidden="true" focusable="false">
        <MachineGlyph kind={isometric?data.kind:"workcell"} tone={data.tone}/>
      </svg>
      <span>
        <strong title={data.firstOperationName}>{data.firstOperationName}</strong>
        <small>{data.firstOperationCode} · {data.quantityDone.toLocaleString("en-IN")}/{data.quantityTotal.toLocaleString("en-IN")} pcs</small>
      </span>
    </div>
    <div className="ax-factory-graph-node-footer">
      <span className={"ax-factory-graph-node-state is-"+stateLabel.toLowerCase().replace(/[^a-z0-9]+/g,"-")}>
        <i style={{background:data.tone}}/>{stateLabel}
      </span>
      <b>{data.percent}%</b>
    </div>
    <div className="ax-factory-graph-node-progress"><i style={{width:data.percent+"%"}}/></div>
  </article>;
}
const FACTORY_CELL_NODE_TYPES = {factoryCell:FactoryCellGraphNodeView} satisfies NodeTypes;

function FactoryGraphCamera({revision,nodeCount}:{revision:string;nodeCount:number}) {
  const {setViewport,getNodes}=useReactFlow<FactoryCellGraphNode,Edge>();
  const nodesInitialized=useNodesInitialized({includeHiddenNodes:true});
  useEffect(()=>{
    if(!nodesInitialized||!nodeCount)return;
    let frame=0,attempt=0,previousSignature="";
    const fitWhenStable=()=>{
      const nodes=getNodes();
      const pane=document.querySelector<HTMLElement>("[data-testid='factory-react-graph'] .react-flow");
      const paneWidth=pane?.clientWidth||0,paneHeight=pane?.clientHeight||0;
      const signature=nodes.map(node=>[
        node.id,node.position.x,node.position.y,
        node.measured?.width||0,node.measured?.height||0
      ].join(":")).join("|")+":"+paneWidth+"x"+paneHeight;
      const ready=nodes.length===nodeCount&&nodes.every(node=>Boolean(node.measured?.width&&node.measured?.height))&&paneWidth>320&&paneHeight>430;
      if(ready&&signature===previousSignature){
        const bounds=nodes.reduce((value,node)=>{
          const x=node.position.x,y=node.position.y;
          const width=node.measured?.width||260,height=node.measured?.height||154;
          return {left:Math.min(value.left,x),top:Math.min(value.top,y),
            right:Math.max(value.right,x+width),bottom:Math.max(value.bottom,y+height)};
        },{left:Infinity,top:Infinity,right:-Infinity,bottom:-Infinity});
        const graphWidth=Math.max(1,bounds.right-bounds.left),graphHeight=Math.max(1,bounds.bottom-bounds.top);
        const padding=30;
        const zoom=Math.max(.12,Math.min(1.2,(paneWidth-padding*2)/graphWidth,(paneHeight-padding*2)/graphHeight));
        const x=(paneWidth-graphWidth*zoom)/2-bounds.left*zoom;
        const y=(paneHeight-graphHeight*zoom)/2-bounds.top*zoom;
        void setViewport({x,y,zoom},{duration:0});
        return;
      }
      previousSignature=signature;
      attempt+=1;
      if(attempt<60)frame=window.requestAnimationFrame(fitWhenStable);
    };
    frame=window.requestAnimationFrame(fitWhenStable);
    return ()=>window.cancelAnimationFrame(frame);
  },[setViewport,getNodes,nodesInitialized,nodeCount,revision]);
  const fitAll=()=>{
    const nodes=getNodes();
    const pane=document.querySelector<HTMLElement>("[data-testid='factory-react-graph'] .react-flow");
    if(!nodes.length||!pane)return;
    const bounds=nodes.reduce((value,node)=>{
      const x=node.position.x,y=node.position.y;
      const width=node.measured?.width||260,height=node.measured?.height||154;
      return {left:Math.min(value.left,x),top:Math.min(value.top,y),
        right:Math.max(value.right,x+width),bottom:Math.max(value.bottom,y+height)};
    },{left:Infinity,top:Infinity,right:-Infinity,bottom:-Infinity});
    const graphWidth=Math.max(1,bounds.right-bounds.left),graphHeight=Math.max(1,bounds.bottom-bounds.top);
    const padding=30,paneWidth=pane.clientWidth,paneHeight=pane.clientHeight;
    const zoom=Math.max(.12,Math.min(1.2,(paneWidth-padding*2)/graphWidth,(paneHeight-padding*2)/graphHeight));
    void setViewport({x:(paneWidth-graphWidth*zoom)/2-bounds.left*zoom,
      y:(paneHeight-graphHeight*zoom)/2-bounds.top*zoom,zoom},{duration:0});
  };
  return <button type="button" className="ax-factory-graph-fit nodrag nopan" onClick={fitAll}>Fit graph</button>;
}

export default function FactoryFloorLayout({
  operations, routeRelationships, selectedOperationId, selectedOperation, selectedMachine, selectedVendor,
  selectedPurchaseOrder, selectedPart, vfxEnabled = false, onSelectOperation, onOpenOperation
}: Props) {
  const zones = useMemo(() => getFactoryProcessZones(operations), [operations]);
  const [compactGraphViewport,setCompactGraphViewport]=useState(()=>window.matchMedia("(max-width:700px)").matches);
  const [showAllCells,setShowAllCells]=useState(false);
  useEffect(()=>{
    const media=window.matchMedia("(max-width:700px)");
    const update=()=>setCompactGraphViewport(media.matches);
    update();
    media.addEventListener("change",update);
    return ()=>media.removeEventListener("change",update);
  },[]);
  const selectedZone = zones.find(zone => zone.operations.some(operation => operation.id === selectedOperationId))
    || zones.find(zone => zone.operations.some(operation => operation.id === selectedOperation?.id))
    || zones[0];
  const completed = selectedOperation && selectedOperation.quantity > 0
    ? Math.max(0, Math.min(selectedOperation.quantity, selectedOperation.completed)) : 0;
  const percent = selectedOperation?.quantity ? Math.round(completed / selectedOperation.quantity * 100) : 0;
  const zoneByOperationId = useMemo(() => {
    const index = new Map<string, string>();
    zones.forEach(zone => zone.operations.forEach(operation => index.set(operation.id, zone.id)));
    return index;
  }, [zones]);
  const routeConnections = useMemo(() => groupFactoryCellRelationshipRecords(routeRelationships,zoneByOperationId).map(link => ({
    ...link,
    selected: link.records.some(record => record.fromOperationId === selectedOperationId || record.toOperationId === selectedOperationId),
    active: link.records.some(record => record.status === "Active")
  })),[routeRelationships,zoneByOperationId,selectedOperationId]);
  const sequenceConnections = useMemo(()=>groupFactoryCellSequenceRecords(operations,zoneByOperationId,routeRelationships).map(link=>({
    ...link,
    selected:link.records.some(record=>record.fromOperationId===selectedOperationId||record.toOperationId===selectedOperationId),
    active:false
  })),[operations,zoneByOperationId,routeRelationships,selectedOperationId]);
  const graphConnections = useMemo(()=>[
    ...routeConnections.map(connection=>({...connection,sequenceOnly:false})),
    ...sequenceConnections.map(connection=>({...connection,sequenceOnly:true}))
  ],[routeConnections,sequenceConnections]);
  const connectionTypeLegend = useMemo(()=>{
    const counts=new Map<string,number>();
    routeConnections.forEach(connection=>{
      const type=connection.relationshipType;
      counts.set(type,(counts.get(type)||0)+1);
    });
    return [...counts.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([type,count])=>({
      type,count,...getRelationshipConnectorStyle(type,true)
    }));
  },[routeConnections]);
  const focusAnchor = useMemo(()=>{
    if(!selectedZone)return zones[0];
    const degree=(zoneId:string)=>graphConnections.reduce((count,connection)=>
      count+(connection.from===zoneId||connection.to===zoneId?1:0),0);
    if(degree(selectedZone.id)>0)return selectedZone;
    let anchor=zones[0]||selectedZone;
    for(const zone of zones)if(degree(zone.id)>degree(anchor.id))anchor=zone;
    return anchor;
  },[graphConnections,selectedZone,zones]);
  const focusZones = useMemo(()=>{
    if(!selectedZone)return zones.slice(0,1);
    if(!focusAnchor||focusAnchor.id===selectedZone.id){
      const incoming=new Set(graphConnections.filter(connection=>connection.to===selectedZone.id).map(connection=>connection.from));
      const outgoing=new Set(graphConnections.filter(connection=>connection.from===selectedZone.id).map(connection=>connection.to));
      const upstream=zones.filter(zone=>incoming.has(zone.id));
      const downstream=zones.filter(zone=>outgoing.has(zone.id)&&zone.id!==selectedZone.id);
      return [...upstream,selectedZone,...downstream];
    }
    const incoming=new Set(graphConnections.filter(connection=>connection.to===focusAnchor.id).map(connection=>connection.from));
    const outgoing=new Set(graphConnections.filter(connection=>connection.from===focusAnchor.id).map(connection=>connection.to));
    const connected=[...zones.filter(zone=>incoming.has(zone.id)),focusAnchor,
      ...zones.filter(zone=>outgoing.has(zone.id)&&zone.id!==focusAnchor.id)];
    return [selectedZone,...connected.filter(zone=>zone.id!==selectedZone.id)];
  },[focusAnchor,graphConnections,selectedZone,zones]);
  const focusOnly=compactGraphViewport&&!showAllCells;
  const compactAllCells=compactGraphViewport&&showAllCells;
  const displayedZones=focusOnly?focusZones:zones;
  const graphPositions=useMemo(()=>{
    const positions=new Map<string,{x:number;y:number}>();
    // In the mobile all-cell grid, keep the saved Machining → Grinding route
    // adjacent. Laser takes Machining's former final slot so it no longer sits
    // directly under Grinding's bottom arrowhead. Laser moves to the empty
    // lower-right slot so its two Workcell links approach from the right,
    // avoiding a bottom-edge endpoint that overlaps the Workcell card.
    // This changes presentation only.
    const machiningIndex=displayedZones.findIndex(zone=>zone.kind==="machining");
    const laserIndex=displayedZones.findIndex(zone=>zone.kind==="laser");
    displayedZones.forEach((zone,index)=>{
      const mobileSlotIndex=compactAllCells&&machiningIndex>=0&&laserIndex>=0
        ?zone.kind==="machining"?laserIndex:
          zone.kind==="laser"?Math.max(machiningIndex,laserIndex)+1:index
        :index;
      const position=focusOnly
        ?{x:0,y:index*202}
        :compactAllCells
          ?{x:(mobileSlotIndex%2)*360,y:Math.floor(mobileSlotIndex/2)*194}
          :{x:(index%3)*340,y:Math.floor(index/3)*184};
      positions.set(zone.id,position);
    });
    return positions;
  },[displayedZones,focusOnly,compactAllCells]);
  const graphNodeIds=useMemo(()=>new Set(displayedZones.map(zone=>zone.id)),[displayedZones]);
  const graphRouting=useMemo(()=>{
    const parallelEdgeCounts=new Map<string,number>();
    const sourceFanoutCounts=new Map<string,number>();
    const targetFaninCounts=new Map<string,number>();
    const edges:Edge[]=graphConnections.filter(connection=>graphNodeIds.has(connection.from)&&graphNodeIds.has(connection.to)).map(connection=>{
      const from=graphPositions.get(connection.from)||{x:0,y:0};
      const to=graphPositions.get(connection.to)||{x:0,y:0};
      const pairKey=connection.from+"::"+connection.to;
      const parallelIndex=parallelEdgeCounts.get(pairKey)||0;
      parallelEdgeCounts.set(pairKey,parallelIndex+1);
      const sourceLane=sourceFanoutCounts.get(connection.from)||0;
      const targetLane=targetFaninCounts.get(connection.to)||0;
      sourceFanoutCounts.set(connection.from,sourceLane+1);
      targetFaninCounts.set(connection.to,targetLane+1);
      const routingLaneIndex=Math.max(parallelIndex,sourceLane,targetLane);
      const geometry=routeRelationshipEdgeGeometry(connection.relationshipType,from,to,"s-curve",parallelIndex,routingLaneIndex);
      const semanticConnector=getRelationshipConnectorStyle(connection.relationshipType,true);
      const connector=connection.sequenceOnly?{color:"#9eacb8",dash:"8 7"}:semanticConnector;
      const colour=connection.selected&&!connection.sequenceOnly?"#c4fbfa":connector.color;
      return {
        id:(connection.sequenceOnly?"factory-sequence-":"factory-route-")+connection.from+"-"+connection.to+"-"+(connection.relationshipType||"main"),
        source:connection.from,target:connection.to,
        type:geometry.edgeType,sourceHandle:geometry.sourceHandle,targetHandle:geometry.targetHandle,
        data:{
          relationshipType:connection.relationshipType,
          sequenceOnly:Boolean(connection.sequenceOnly),
          pathOptions:geometry.pathOptions,
          denseMarkers:true,suppressDenseMarkers:true,selected:connection.selected,
          flowMotion:!connection.sequenceOnly&&(connection.active||connection.selected||vfxEnabled),
          motionArrow:true
        },
        style:{stroke:colour,strokeWidth:connection.sequenceOnly?2.3:connection.selected?3.6:3,
          strokeDasharray:connector.dash||"none",strokeOpacity:1,opacity:1},
        zIndex:connection.selected&&!connection.sequenceOnly?3:1
      };
    });
    return assignManufacturingGraphPorts(edges);
  },[graphConnections,graphPositions,graphNodeIds,vfxEnabled]);
  const graphNodes=useMemo<FactoryCellGraphNode[]>(()=>displayedZones.map(zone=>{
    const index=zones.findIndex(item=>item.id===zone.id);
    const tone=statusTone(zone.operations);
    const running=zone.operations.filter(operation=>operation.status==="Running").length;
    const completedCount=zone.operations.filter(operation=>operation.status==="Complete").length;
    const held=zone.operations.filter(operation=>operation.status==="Quality hold"||operation.status==="Rejected").length;
    const quantityTotal=zone.operations.reduce((sum,operation)=>sum+Math.max(0,operation.quantity),0);
    const quantityDone=zone.operations.reduce((sum,operation)=>sum+Math.max(0,Math.min(operation.quantity,operation.completed)),0);
    const first=zone.representative;
    return {
      id:zone.id,type:"factoryCell",position:graphPositions.get(zone.id)||{x:0,y:0},
      style:{width:260,height:154},
      data:{
        zoneId:zone.id,firstOperationId:first.id,firstOperationName:first.name,firstOperationCode:stageCode(first),
        label:zone.label,kind:String(zone.kind),tone,cellNumber:String(index+1).padStart(2,"0"),
        stageCount:zone.operations.length,running,completed:completedCount,held,quantityDone,quantityTotal,
        percent:quantityTotal?Math.round(quantityDone/quantityTotal*100):0,
        ports:graphRouting.portsByNode[zone.id]||[],
        selected:selectedZone?.id===zone.id,focusAnchor:focusOnly&&focusAnchor?.id===zone.id
      }
    } as FactoryCellGraphNode;
  }),[displayedZones,zones,graphPositions,graphRouting,selectedZone]);
  const graphEdges=graphRouting.edges;
  const graphRevision=displayedZones.map(zone=>zone.id).join("|")+":"+graphEdges.length+":"+(focusOnly?"focus":compactAllCells?"mobile-all":"desktop-all");
  const dateText=(value?:string)=>{
    if(!value)return "Not recorded";
    const date=new Date(value.length===10?value+"T00:00:00":value);
    return Number.isNaN(date.getTime())?"Not recorded":new Intl.DateTimeFormat("en-IN",{day:"2-digit",month:"short",year:"numeric"}).format(date);
  };

  const activate = (id: string) => onSelectOperation(id);

  return <div className={"ax-factory-layout"+(vfxEnabled?" has-vfx":"")} data-testid="factory-process-layout">
    <div className="ax-factory-map-heading">
      <div>
        <span className="ax-factory-overline">FACTORY PROCESS-CELL MAP</span>
        <h2>Factory process cells</h2>
        <strong>{zones.length} cells <i/> {operations.length} saved operations <i/> {routeConnections.length} linked paths</strong>
      </div>
      <small>Select a connected cell to inspect its saved stages</small>
    </div>
    <div className="ax-factory-graph-toolbar">
      <div>
        <span>LIVE PROCESS GRAPH</span>
        <strong>{focusOnly&&focusAnchor&&focusAnchor.id!==selectedZone?.id
          ?"Connected route cluster · "+focusAnchor.label+" · "+displayedZones.length+"/"+zones.length+" cells"
          :displayedZones.length+" of "+zones.length+" cells"} <i/> {routeConnections.length} saved links <i/> {sequenceConnections.length} sequence-only arrows</strong>
      </div>
      {compactGraphViewport&&<button type="button" className="ax-factory-graph-scope"
        onClick={()=>setShowAllCells(value=>!value)} aria-pressed={showAllCells}>
        {showAllCells?"Focus selected cell":"Show all "+zones.length+" cells"}
      </button>}
      <small>Drag to move · pinch / scroll to zoom</small>
    </div>
    <div className="ax-factory-graph-shell" data-testid="factory-react-graph"
      data-node-count={graphNodes.length} data-total-node-count={zones.length}
      data-edge-count={graphEdges.length} data-sequence-edge-count={sequenceConnections.length} data-focus-only={String(focusOnly)}
      aria-label="Interactive factory process graph">
      {zones.length>0?<ManufacturingGraphCanvas
        nodes={graphNodes} edges={graphEdges} nodeTypes={FACTORY_CELL_NODE_TYPES}
        fitView={false} minZoom={.12} maxZoom={2.4}
        nodesDraggable={true} nodesConnectable={false} elementsSelectable={false}
        nodesFocusable={true} edgesFocusable={false}
        panOnDrag={true} zoomOnScroll={true} zoomOnPinch={true} zoomOnDoubleClick={true}
        onNodeClick={(_event,node)=>activate(node.data.firstOperationId)}
        minimapNodeColor={node=>node.data.tone}
        className="ax-factory-react-flow-canvas"
        style={{width:"100%",height:"100%"}}
        testId="factory-react-flow"
        ariaLabel="AXIMACH process cells connected by saved route relationships and sequence-only arrows">
        <FactoryGraphCamera revision={graphRevision} nodeCount={graphNodes.length}/>
      </ManufacturingGraphCanvas>:<div className="ax-factory-graph-empty">
        No saved production operations yet. Saved process cells will appear here.
      </div>}
    </div>
    {selectedZone&&<section className="ax-factory-stage-register" aria-label="Saved stages in selected process cell">
      <div className="ax-factory-stage-register-head">
        <span>STAGES IN THIS CELL · {selectedZone.label.toUpperCase()}</span>
        <small>{selectedZone.operations.length} saved stages · select one to inspect</small>
      </div>
      <div className="ax-factory-stage-rail">
        {selectedZone.operations.map(operation=>{
          const selected=operation.id===selectedOperation?.id||operation.id===selectedOperationId;
          const done=operation.quantity>0?Math.max(0,Math.min(operation.quantity,operation.completed)):0;
          const quantity=operation.quantity>0?Math.round(done/operation.quantity*100):0;
          return <button type="button" key={operation.id} className={"ax-factory-stage"+(selected?" is-selected":"")}
            aria-pressed={selected} onClick={()=>onSelectOperation(operation.id)}>
            <span>{stageCode(operation)}</span>
            <strong>{operation.name}</strong>
            <small>{operation.status} · {quantity}% · {done.toLocaleString("en-IN")}/{operation.quantity.toLocaleString("en-IN")}</small>
          </button>;
        })}
      </div>
    </section>}
    <div className="ax-factory-map-legend" aria-label="Cell status legend">
      <span><i className="is-planned"/> Planned</span>
      <span><i className="is-running"/> Running</span>
      <span><i className="is-complete"/> Complete</span>
      <span><i className="is-exception"/> Hold / rejected</span>
      {connectionTypeLegend.map(item=><span key={item.type} className="ax-factory-route-type-legend" title={item.description}>
        <i style={{color:item.color,borderTopColor:item.color,borderTopStyle:item.dash?"dashed":"solid"}}/>
        <b aria-hidden="true">{item.symbol}</b> {item.label} · {item.count}
      </span>)}
      {sequenceConnections.length>0&&<span className="ax-factory-route-type-legend ax-factory-sequence-legend" title="Adjacent saved operation order only; not a saved route relationship or dependency."><i className="ax-factory-sequence-sample"/> Sequence only</span>}
      <small>{routeConnections.length?"Curved arrows are generated from saved route relationships.":"No explicit route relationships are saved between these cells."} {sequenceConnections.length?"Muted dashed arrows show adjacent saved operation sequence only; they do not imply a process dependency.":"Use the graph controls, pinch or scroll to zoom, and drag to pan."}</small>
    </div>
    {selectedOperation&&<section className="ax-factory-operation-detail" data-testid="factory-selected-operation" aria-live="polite">
      <div className="ax-factory-operation-head">
        <div><span>SELECTED OPERATION · {selectedZone?.label||"FACTORY CELL"}</span>
          <h3>{selectedOperation.name}</h3>
          <small>{stageCode(selectedOperation)} · {selectedPurchaseOrder||"PO not linked"} · {selectedPart||selectedOperation.category||"Part not linked"}</small>
        </div>
        <span className={"ax-factory-status "+(selectedOperation.status==="Running"?"is-running":selectedOperation.status==="Complete"?"is-complete":(selectedOperation.status==="Quality hold"||selectedOperation.status==="Rejected")?"is-exception":"is-planned")}>{selectedOperation.status}</span>
      </div>
      <div className="ax-factory-quantity">
        <div><span>QUANTITY COMPLETE</span><strong>{completed.toLocaleString("en-IN")} / {selectedOperation.quantity.toLocaleString("en-IN")}</strong></div>
        <div className="ax-factory-quantity-track"><i style={{width:percent+"%"}}/></div>
      </div>
      <div className="ax-factory-facts">
        <div><span>Machine</span><strong>{selectedMachine||selectedOperation.machine||"Not assigned"}</strong></div>
        <div><span>Vendor</span><strong>{selectedVendor||"Not assigned"}</strong></div>
        <div><span>Planned start</span><strong>{dateText(selectedOperation.plannedStart)}</strong></div>
        <div><span>Planned finish</span><strong>{dateText(selectedOperation.plannedEnd)}</strong></div>
      </div>
      <button type="button" className="ax-factory-open-record" onClick={()=>onOpenOperation(selectedOperation)}>Open operation record <span>↗</span></button>
    </section>}
  </div>;
}
