import { useMemo } from "react";
import type { ReactNode } from "react";
import { getFactoryProcessZones } from "./ProcessScene3D";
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

export default function FactoryFloorLayout({
  operations, routeRelationships, selectedOperationId, selectedOperation, selectedMachine, selectedVendor,
  selectedPurchaseOrder, selectedPart, vfxEnabled = false, onSelectOperation, onOpenOperation
}: Props) {
  const zones = useMemo(() => getFactoryProcessZones(operations), [operations]);
  const cellWidth = 240;
  const cellHeight = 82;
  const mapTop = 56;
  const rowStep = 100;
  const columnX = [10, 280, 550] as const;
  const rowCount = Math.ceil(zones.length / 3);
  const mapHeight = mapTop + Math.max(1, rowCount - 1) * rowStep + cellHeight + 24;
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
  const routeConnections = useMemo(() => {
    const grouped = new Map<string, { from: string; to: string; records: RouteRelationshipRecord[] }>();
    routeRelationships.filter(link => link.status !== "Disabled").forEach(link => {
      const from = zoneByOperationId.get(link.fromOperationId);
      const to = zoneByOperationId.get(link.toOperationId);
      if (!from || !to || from === to) return;
      const key = from + "->" + to;
      const value = grouped.get(key) || { from, to, records: [] };
      value.records.push(link);
      grouped.set(key, value);
    });
    return [...grouped.values()].map(link => ({
      ...link,
      selected: link.records.some(record => record.fromOperationId === selectedOperationId || record.toOperationId === selectedOperationId),
      active: link.records.some(record => record.status === "Active"),
      types: [...new Set(link.records.map(record => record.relationshipType))]
    })).sort((a,b) => a.from.localeCompare(b.from) || a.to.localeCompare(b.to));
  }, [routeRelationships, zoneByOperationId, selectedOperationId]);
  const positions = useMemo(() => new Map(zones.map((zone,index) => {
    const column = index % 3;
    const row = Math.floor(index / 3);
    return [zone.id, {
      centerX: [10, 280, 550][column] + 120,
      centerY: mapTop + row * rowStep + cellHeight / 2
    }] as const;
  })), [zones]);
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
      <small>Select a cell to inspect its saved stages</small>
    </div>
    <div className="ax-factory-map-frame">
      <svg className="ax-factory-map-svg" viewBox={"0 0 800 "+mapHeight} role="img"
        pointerEvents="none"
        aria-label="Isometric schematic of saved AXIMACH manufacturing process cells">
        <defs>
          <pattern id="ax-factory-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0V24" fill="none" stroke="#29414c" strokeWidth=".65" opacity=".65"/>
          </pattern>
          <linearGradient id="ax-factory-bay" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1b3440"/>
            <stop offset="1" stopColor="#10232e"/>
          </linearGradient>
          <linearGradient id="ax-factory-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#142a35"/>
            <stop offset="1" stopColor="#0d1c25"/>
          </linearGradient>
          <filter id="ax-factory-selected-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <rect x="0" y="0" width="800" height={mapHeight} rx="9" fill="url(#ax-factory-floor)" pointerEvents="none"/>
        <rect x="0" y="0" width="800" height={mapHeight} rx="9" fill="url(#ax-factory-grid)" opacity=".58" pointerEvents="none"/>
        <path d={"M10 48 H790 V"+(mapHeight-12)+" H10 Z"} fill="none" stroke="#36515e" strokeWidth="1"/>
        <text x="130" y="30" textAnchor="middle" className="ax-factory-map-label">CELL BANK A</text>
        <text x="400" y="30" textAnchor="middle" className="ax-factory-map-label">CELL BANK B</text>
        <text x="670" y="30" textAnchor="middle" className="ax-factory-map-label">CELL BANK C</text>
        <path d={"M266 52 V"+(mapHeight-18)+" M534 52 V"+(mapHeight-18)} fill="none" stroke="#36515e" strokeWidth="1" strokeDasharray="3 6" opacity=".65"/>
        <defs>
          <marker id="ax-factory-route-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 Z" fill="#87bdc9"/>
          </marker>
          <marker id="ax-factory-route-arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 Z" fill="#8ae6e8"/>
          </marker>
        </defs>
        <g className="ax-factory-route-connections" data-testid="factory-saved-route-connections" aria-label="Saved route relationships between process cells">
          {routeConnections.map(connection=>{
            const from=positions.get(connection.from),to=positions.get(connection.to);
            if(!from||!to)return null;
            const curveX=(from.centerX+to.centerX)/2;
            const path="M "+from.centerX+" "+from.centerY+" C "+curveX+" "+from.centerY+", "+curveX+" "+to.centerY+", "+to.centerX+" "+to.centerY;
            const rework=connection.types.some(type=>type==="rework"||type==="alternate"||type==="feedback");
            const color=connection.selected?"#8ae6e8":rework?"#d6a35b":"#6f9eae";
            return <g key={connection.from+"-"+connection.to} className={connection.selected?"is-selected":""}>
              <path d={path} fill="none" stroke="#0a1720" strokeWidth={connection.selected?6:4} opacity=".9"/>
              <path d={path} fill="none" stroke={color} strokeWidth={connection.selected?2.8:1.55}
                strokeDasharray={connection.active?"none":"5 4"}
                markerEnd={connection.selected?"url(#ax-factory-route-arrow-active)":"url(#ax-factory-route-arrow)"}/>
              <title>{connection.records.length} saved route relationship(s): {connection.types.join(", ")}</title>
              {connection.records.length>1&&<text x={curveX} y={Math.min(from.centerY,to.centerY)+9} textAnchor="middle" className="ax-factory-route-count">{connection.records.length}</text>}
            </g>;
          })}
        </g>
        {zones.map((zone,index)=>{
          const column=index%3,row=Math.floor(index/3);
          const x=columnX[column],y=mapTop+row*rowStep;
          const selected=selectedZone?.id===zone.id;
          const tone=statusTone(zone.operations);
          const running=zone.operations.filter(operation=>operation.status==="Running").length;
          const done=zone.operations.filter(operation=>operation.status==="Complete").length;
          const held=zone.operations.filter(operation=>operation.status==="Quality hold"||operation.status==="Rejected").length;
          const first=zone.representative;
          const isometric=zone.kind==="machining"||zone.kind==="lathe"||zone.kind==="edm"||
            zone.kind==="welding"||zone.kind==="laser"||zone.kind==="saw"||
            zone.kind==="grinding"||zone.kind==="gear-cutting"||zone.kind==="heat-treatment"||
            zone.kind==="metrology";
          const titleWidth=Math.min(110,Math.max(48,zone.label.length*5.8));
          return <g key={zone.id} className={"ax-factory-cell"+(selected?" is-selected":"")}
            data-has-running={String(running>0)} data-has-exception={String(held>0)}
            transform={"translate("+x+" "+y+")"}>
            <title>{zone.label} · {zone.operations.length} operations · {first.name}</title>
            <path d="M6 82 L226 82 L238 74 L18 74 Z" fill="#09151c" opacity=".72"/>
            <rect x="0" y="0" width="240" height="82" rx="6" fill="url(#ax-factory-bay)"
              stroke={selected?"#72d8e0":"#3a5663"} strokeWidth={selected?2.1:1}/>
            <path d="M7 8 V73" stroke={tone} strokeWidth="2.2" opacity=".92"/>
            <circle cx="21" cy="17" r="8.5" fill="#0b1a22" stroke={tone} strokeWidth="1.2"/>
            <text x="21" y="20" textAnchor="middle" className="ax-factory-cell-number">{String(index+1).padStart(2,"0")}</text>
            <text x="36" y="20" className="ax-factory-cell-kicker">PROCESS CELL</text>
            <text x="14" y="42" className="ax-factory-cell-name" textLength={titleWidth} lengthAdjust="spacingAndGlyphs">{zone.label}</text>
            <text x="14" y="56" className="ax-factory-cell-stats">{zone.operations.length} stages · {running} run · {done} done{held?" · "+held+" hold":""}</text>
            <text x="14" y="70" className="ax-factory-cell-first">{stageCode(first)} · {first.name.length>19?first.name.slice(0,18)+"…":first.name}</text>
            <g transform="translate(138 9) scale(.76)">
              <path d="M0 67 L112 67 L119 60 L7 60 Z" fill="#0a1720" stroke="#5d7782" strokeWidth="1"/>
              {isometric?<MachineGlyph kind={String(zone.kind)} tone={tone}/>:<MachineGlyph kind="workcell" tone={tone}/>}
            </g>
            {selected&&<path d="M9 3 H231" stroke="#80dfe5" strokeWidth="1.8" opacity=".92"/>}
          </g>;
        })}
      </svg>
      <div className="ax-factory-cell-controls" data-testid="factory-cell-controls" role="group" aria-label="Select a manufacturing process cell">
        {zones.map((zone,index)=>{
          const column=index%3,row=Math.floor(index/3);
          const x=columnX[column],y=mapTop+row*rowStep;
          const selected=selectedZone?.id===zone.id,first=zone.representative;
          return <button type="button" key={zone.id} className="ax-factory-cell-control"
            style={{left:(x/800*100)+"%",top:(y/mapHeight*100)+"%",width:(cellWidth/800*100)+"%",height:(cellHeight/mapHeight*100)+"%"}}
            aria-label={zone.label+", "+zone.operations.length+" saved stages. First stage "+first.name}
            aria-pressed={selected} title={zone.label+" · "+zone.operations.length+" operations · "+first.name}
            onClick={()=>activate(first.id)}/>;
        })}
      </div>
    </div>
    <div className="ax-factory-mobile-grid" data-testid="factory-mobile-cell-grid" role="group" aria-label="Factory process cells">
      {zones.map((zone,index)=>{
        const selected=selectedZone?.id===zone.id;
        const tone=statusTone(zone.operations);
        const running=zone.operations.filter(operation=>operation.status==="Running").length;
        const done=zone.operations.filter(operation=>operation.status==="Complete").length;
        const held=zone.operations.filter(operation=>operation.status==="Quality hold"||operation.status==="Rejected").length;
        const first=zone.representative;
        const incomingConnections=routeConnections.filter(connection=>connection.to===zone.id);
        const outgoingConnections=routeConnections.filter(connection=>connection.from===zone.id);
        const isometric=zone.kind==="machining"||zone.kind==="lathe"||zone.kind==="edm"||
          zone.kind==="welding"||zone.kind==="laser"||zone.kind==="saw"||
          zone.kind==="grinding"||zone.kind==="gear-cutting"||zone.kind==="heat-treatment"||
          zone.kind==="metrology";
        return <button type="button" key={zone.id}
          className={"ax-factory-mobile-cell"+(selected?" is-selected":"")}
          data-has-running={String(running>0)} data-has-exception={String(held>0)}
          aria-pressed={selected} aria-label={zone.label+", "+zone.operations.length+" saved stages"}
          onClick={()=>activate(first.id)}>
          <span className="ax-factory-mobile-cell-top"><b>{String(index+1).padStart(2,"0")}</b><small>{zone.operations.length} {zone.operations.length===1?"STAGE":"STAGES"}</small></span>
          <strong>{zone.label}</strong>
          <span className="ax-factory-mobile-cell-machine">
            <svg viewBox="0 0 120 70" aria-hidden="true" focusable="false"><MachineGlyph kind={isometric?String(zone.kind):"workcell"} tone={tone}/></svg>
            <em>{first.name}</em>
          </span>
          <span className="ax-factory-mobile-cell-status">
            <i style={{background:tone}}/>
            <span className="ax-factory-mobile-cell-status-copy">{running?running+" running":held?held+" on hold":done===zone.operations.length?"Complete":done+" complete"}</span>
            <span className="ax-factory-mobile-cell-open" aria-hidden="true">→</span>
          </span>
          {(incomingConnections.length>0||outgoingConnections.length>0)&&<span
            className="ax-factory-mobile-route-links" data-testid="factory-mobile-route-links"
            aria-label={incomingConnections.length+" incoming and "+outgoingConnections.length+" outgoing saved process links"}>
            {incomingConnections.map(connection=>{
              const source=zones.find(candidate=>candidate.id===connection.from);
              return <span key={"incoming-"+connection.from+"-"+connection.to}
                className={"ax-factory-mobile-route-link is-incoming"+(connection.selected?" is-selected":"")}
                data-direction="incoming"
                title={connection.records.length+" saved relationship(s) · "+connection.types.join(", ")}>
                <b aria-hidden="true">←</b>
                <span>{source?.label||"Source cell"}</span>
                {connection.records.length>1&&<small>×{connection.records.length}</small>}
              </span>;
            })}
            {outgoingConnections.map(connection=>{
              const target=zones.find(candidate=>candidate.id===connection.to);
              return <span key={"outgoing-"+connection.from+"-"+connection.to}
                className={"ax-factory-mobile-route-link is-outgoing"+(connection.selected?" is-selected":"")}
                data-direction="outgoing"
                title={connection.records.length+" saved relationship(s) · "+connection.types.join(", ")}>
                <b aria-hidden="true">→</b>
                <span>{target?.label||"Destination cell"}</span>
                {connection.records.length>1&&<small>×{connection.records.length}</small>}
              </span>;
            })}
          </span>}
        </button>;
      })}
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
      <span className="ax-factory-route-legend"><i/> Saved route link</span>
      <small>{routeConnections.length? "Connections come from saved route relationships.":"No explicit route relationships are saved between these cells."} Cell positions are schematic, not measured coordinates.</small>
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
