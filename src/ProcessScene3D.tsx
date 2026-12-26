import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Truck } from "lucide-react";
import { VehicleIcon as VehicleTypeIcon, getVehicleVisual } from "./TransportVehicle";
import { resolveProcessColor } from "./processPalette";
import { getRelationshipConnectorStyle } from "./routeRelationshipStyles.mjs";
import type { OperationRecord, TransportTripDirection } from "./manufacturingData";
import { clipProcessSceneEdge, processSceneLabelBounds, relaxProcessSceneLabels } from "./processSceneLabelLayout.js";

type Mode = "factory"|"sphere"|"cube"|"vortex"|"helix"|"orbit"|"network"|"grid"|"pipeline"|"layered"|"stacked"|"matrix"|"tree"|"linear"|"horizontal"|"vertical"|"timeline"|"gantt"|"nodes"|"branch"|"combined"|"molecular"|"digital-mesh"|"route"|"orthogonal"|"s-curve"|"swimlane"|"radial"|"circular"|"organic";
type CatalogueDefinition = { id:string; processType:string; category:string; displayColor?:string };
type RouteAnchor = { operation:OperationRecord; relation:string; color:string };
type MaterialRouteNode = { id:string; poLineId?:string; partLabel:string; partNumber?:string; partName?:string; materialLabel:string; dimensionsLabel?:string; companyLabel?:string; poLabel?:string; componentLabel?:string; densityKgM3?:number; anchorOperationId?:string; anchorOperationName?:string; quantity:number; weightKg:number; supplier:string; transporter:string; from:string; to:string; vehicle:string; materialGivenAt:string; materialDueAt:string; materialReceivedAt:string; pickupAt:string; deliveryAt:string; status:string; materialRate:number; priceUnit:"kg"|"lb"|"piece"; materialCost:number; cuttingType:string; cuttingBasis:string; cuttingRate:number; cuttingCost:number; transportCost:number };
type TransportLegNode = { id:string; poLineId:string; anchorOperationId:string; targetOperationId?:string; sourceOperationIds?:string[]; targetOperationIds?:string[]; sourceMaterialEntryIds?:string[]; waypoints?:string[]; materialEntryId?:string; placement:"start"|"before"|"after"; fromLocation:string; toLocation:string; vehicleType:string; vendorName:string; vendorContact?:string; vendorRole?:string; vendorPhone?:string; vendorWhatsapp?:string; vendorEmail?:string; vendorAddress?:string; vendorStatus?:string; vendorNotes?:string; directoryRouteNotes?:string; directoryRouteActive?:boolean; tripDirection:TransportTripDirection; tripCount:number; amount:number; pickupAt:string; deliveryAt:string; status:string; relation:"main"|"alternate"|"rework" };
const vehicleClassFor=(value:string)=>getVehicleVisual(value).className;
const hasMaterialTransport=(route:MaterialRouteNode)=>Boolean(
 route.transporter&&route.transporter!=="Transporter not assigned" ||
 route.from || route.to || route.vehicle || route.transportCost>0 || route.pickupAt || route.deliveryAt
);

type Props = { operations: OperationRecord[]; materialRoutes?: MaterialRouteNode[]; transportLegs?:TransportLegNode[]; visibleFields?:string[]; autoRotate?: boolean; motionEnabled?:boolean; mode: Mode; selectedOperationId: string; expandedOperationId?: string; onSelectOperation: (id:string)=>void; onExpandOperation?:(id:string)=>void; onArrowSelect?:(id:string)=>void; onSelectTransportLeg?:(id:string,anchor?:{x:number;y:number})=>void; onSelectMaterialTransport?:(id:string,anchor?:{x:number;y:number})=>void; edges?:Array<{id?:string;from:OperationRecord;to:OperationRecord;relation:string;color:string}>; coordinateOperations?:OperationRecord[]; anchors?:RouteAnchor[]; catalogue?:CatalogueDefinition[]; onAddCatalogue?:(id:string)=>void; showArrows?: boolean; vendors?:Array<{id:string;company:string}>; quantityUnit?:string; ganttScale?:"day"|"week"|"month"; simulationIndex?:number };
const EMPTY_CATALOGUE: CatalogueDefinition[] = [];

type P = {x:number;y:number;z:number};
const vs = `attribute vec3 aPosition; attribute vec3 aNormal; uniform mat4 uMvp; varying vec3 vNormal; varying vec3 vPosition; void main(){ vNormal=aNormal; vPosition=aPosition; gl_Position=uMvp*vec4(aPosition,1.0); }`;
const fs = `precision mediump float; uniform vec3 uColor; varying vec3 vNormal; varying vec3 vPosition; void main(){ vec3 n=normalize(vNormal); vec3 l=normalize(vec3(-0.45,0.8,1.0)); float d=max(dot(n,l),0.0); float rim=pow(1.0-abs(n.z),2.0); gl_FragColor=vec4(uColor*(0.28+0.72*d)+vec3(0.12,0.28,0.48)*rim,1.0); }`;
function shader(gl:WebGLRenderingContext,type:number,src:string){const s=gl.createShader(type);if(!s)throw new Error("Unable to create WebGL shader");gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const message=gl.getShaderInfoLog(s)||"shader";gl.deleteShader(s);throw new Error(message);}return s;}
function matMul(a:number[],b:number[]){const o=new Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o;}
function perspective(f:number,aspect:number,n:number,far:number){const t=1/Math.tan(f/2),nf=1/(n-far);return [t/aspect,0,0,0,0,t,0,0,0,0,(far+n)*nf,-1,0,0,2*far*n*nf,0];}
function rotation(x:number,y:number){const cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y);return [cy,sx*sy,cx*sy,0,0,cx,-sx,0,-sy,sx*cy,cx*cy,0,0,0,0,1];}
function project(p:P,m:number[],w:number,h:number){const x=m[0]*p.x+m[4]*p.y+m[8]*p.z+m[12],y=m[1]*p.x+m[5]*p.y+m[9]*p.z+m[13],z=m[2]*p.x+m[6]*p.y+m[10]*p.z+m[14],q=m[3]*p.x+m[7]*p.y+m[11]*p.z+m[15];if(q<=0)return null;return {x:(x/q*.5+.5)*w,y:(1-(y/q*.5+.5))*h,z:z/q};}
function sphereMesh(cx:number,cy:number,cz:number,r:number,lat=10,lon=14){const v:number[]=[],n:number[]=[];for(let a=0;a<lat;a++){const t0=Math.PI*a/lat,t1=Math.PI*(a+1)/lat;for(let b=0;b<lon;b++){const p0=2*Math.PI*b/lon,p1=2*Math.PI*(b+1)/lon;const pts=[[Math.sin(t0)*Math.cos(p0),Math.cos(t0),Math.sin(t0)*Math.sin(p0)],[Math.sin(t1)*Math.cos(p0),Math.cos(t1),Math.sin(t1)*Math.sin(p0)],[Math.sin(t1)*Math.cos(p1),Math.cos(t1),Math.sin(t1)*Math.sin(p1)],[Math.sin(t0)*Math.cos(p1),Math.cos(t0),Math.sin(t0)*Math.sin(p1)]];for(const ix of [0,1,2,0,2,3]){const q=pts[ix];v.push(cx+q[0]*r,cy+q[1]*r,cz+q[2]*r);n.push(q[0],q[1],q[2]);}}}return {v,n};}
function boxMesh(cx:number,cy:number,cz:number,r:number){const v:number[]=[],n:number[]=[];const faces=[[[0,0,1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[0,0,-1],[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],[[1,0,0],[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,0,0],[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[[0,1,0],[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[0,-1,0],[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]];for(const f of faces){const ids=[1,2,3,1,3,4];for(const id of ids){const p=f[id] as number[];v.push(cx+p[0]*r,cy+p[1]*r,cz+p[2]*r);n.push(...f[0] as number[]);}}return {v,n};}
function lineMesh(a:P,b:P,r:number){
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,len=Math.hypot(dx,dy,dz)||1;
 const ux=dx/len,uy=dy/len,uz=dz/len,ref=Math.abs(uy)<.9?{x:0,y:1,z:0}:{x:1,y:0,z:0};
 let vx=uy*ref.z-uz*ref.y,vy=uz*ref.x-ux*ref.z,vz=ux*ref.y-uy*ref.x,vl=Math.hypot(vx,vy,vz)||1;
 vx/=vl;vy/=vl;vz/=vl;
 const wx=uy*vz-uz*vy,wy=uz*vx-ux*vz,wz=ux*vy-uy*vx;
 const v:number[]=[],n:number[]=[],segments=10;
 for(let i=0;i<segments;i++){
  const a0=i*Math.PI*2/segments,a1=(i+1)*Math.PI*2/segments;
  const radial=(angle:number)=>({x:vx*Math.cos(angle)+wx*Math.sin(angle),y:vy*Math.cos(angle)+wy*Math.sin(angle),z:vz*Math.cos(angle)+wz*Math.sin(angle)});
  const r0=radial(a0),r1=radial(a1);
  const a0p={x:a.x+r0.x*r,y:a.y+r0.y*r,z:a.z+r0.z*r},a1p={x:a.x+r1.x*r,y:a.y+r1.y*r,z:a.z+r1.z*r};
  const b0p={x:b.x+r0.x*r,y:b.y+r0.y*r,z:b.z+r0.z*r},b1p={x:b.x+r1.x*r,y:b.y+r1.y*r,z:b.z+r1.z*r};
  const tri=[a0p,a1p,b1p,a0p,b1p,b0p];
  for(const p of tri){v.push(p.x,p.y,p.z);const radialNormal=p===a0p||p===b0p?r0:p===a1p||p===b1p?r1:r0;n.push(radialNormal.x,radialNormal.y,radialNormal.z);}
 }
 return {v,n};
}
function sphereWireMesh(radius:number):{v:number[];n:number[]}{
 const mesh={v:[] as number[],n:[] as number[]};
 const append=(a:P,b:P)=>{const part=lineMesh(a,b,.006);mesh.v.push(...part.v);mesh.n.push(...part.n);};
 const segments=32;
 for(let ring=1;ring<9;ring++){
  const latitude=-Math.PI/2+ring*Math.PI/9,rr=radius*Math.cos(latitude),y=radius*Math.sin(latitude);
  for(let step=0;step<segments;step++){
   const a=step*Math.PI*2/segments,b=(step+1)*Math.PI*2/segments;
   append({x:Math.cos(a)*rr,y,z:Math.sin(a)*rr},{x:Math.cos(b)*rr,y,z:Math.sin(b)*rr});
  }
 }
 for(let meridian=0;meridian<12;meridian++){
  const longitude=meridian*Math.PI/12;
  for(let step=0;step<segments;step++){
   const a=-Math.PI/2+step*Math.PI/segments,b=-Math.PI/2+(step+1)*Math.PI/segments;
   append({x:Math.cos(a)*radius*Math.cos(longitude),y:Math.sin(a)*radius,z:Math.cos(a)*radius*Math.sin(longitude)},
          {x:Math.cos(b)*radius*Math.cos(longitude),y:Math.sin(b)*radius,z:Math.cos(b)*radius*Math.sin(longitude)});
  }
 }
 return mesh;
}
function timestamp(value?:string):number|null{if(!value)return null;const parsed=Date.parse(value);return Number.isFinite(parsed)?parsed:null;}
function ganttDomain(rows:OperationRecord[],scale:"day"|"week"|"month"="week"){
 const events=rows.flatMap(row=>[timestamp(row.plannedStart)??timestamp(row.actualStart),timestamp(row.plannedEnd)??timestamp(row.actualEnd)]).filter((value):value is number=>value!==null);
 const hasEvents=events.length>0;
 const unitMs=scale==="day"?86400000:scale==="week"?7*86400000:30*86400000;
 const rawMin=hasEvents?Math.min(...events):0;
 const rawMax=hasEvents?Math.max(...events):rawMin+Math.max(1,rows.length)*unitMs;
 const startDate=new Date(rawMin);
 if(scale==="day")startDate.setHours(0,0,0,0);
 else if(scale==="week"){startDate.setHours(0,0,0,0);startDate.setDate(startDate.getDate()-((startDate.getDay()+6)%7));}
 else {startDate.setDate(1);startDate.setHours(0,0,0,0);}
 const next=(date:Date)=>{const value=new Date(date);if(scale==="day")value.setDate(value.getDate()+1);else if(scale==="week")value.setDate(value.getDate()+7);else value.setMonth(value.getMonth()+1);return value;};
 let endDate=next(startDate);
 while(endDate.getTime()<=rawMax)endDate=next(endDate);
 let cursor=new Date(startDate),all:number[]=[];
 while(cursor.getTime()<=endDate.getTime()&&all.length<500){all.push(cursor.getTime());cursor=next(cursor);}
 const stride=Math.max(1,Math.ceil((all.length-1)/12));
 const ticks=hasEvents?all.filter((_,index)=>index%stride===0):[];
 if(hasEvents&&ticks[ticks.length-1]!==endDate.getTime())ticks.push(endDate.getTime());
 return {minimum:startDate.getTime(),maximum:endDate.getTime(),ticks,hasEvents};
}
function ganttSegment(index:number,rows:OperationRecord[],scale:"day"|"week"|"month"="week"):{start:P;end:P;center:P;hasStart:boolean;hasEnd:boolean;scheduled:boolean}{
 const domain=ganttDomain(rows,scale),span=Math.max(1,domain.maximum-domain.minimum);
 const operation=rows[index];
 const startMs=timestamp(operation?.plannedStart)??timestamp(operation?.actualStart);
 const endMs=timestamp(operation?.plannedEnd)??timestamp(operation?.actualEnd);
 const scheduled=startMs!==null||endMs!==null;
 const fallbackX=domain.hasEvents?1.34:((index+0.5)/Math.max(1,rows.length))*2.35-1.175;
 const x=(value:number)=>((Math.max(domain.minimum,Math.min(domain.maximum,value))-domain.minimum)/span)*2.35-1.175;
 const startValue=startMs??endMs,endValue=endMs??startMs;
 const y=((rows.length-1)/2-index)*Math.min(.32,1.55/Math.max(1,rows.length-1));
 const start={x:startValue===null?fallbackX:x(startValue),y,z:0};
 const end={x:endValue===null?fallbackX:x(endValue),y,z:0};
 return {start,end,center:{x:(start.x+end.x)/2,y,z:0},hasStart:startMs!==null,hasEnd:endMs!==null,scheduled};
}
function nodeDateTime(value?:string):string{
 if(!value)return "Not set";
 const parsed=new Date(value);
 if(!Number.isFinite(parsed.getTime()))return value;
 return parsed.toLocaleString("en-IN",{day:"2-digit",month:"short",year:"2-digit",hour:"2-digit",minute:"2-digit"});
}
function hexRgb(hex?:string):number[]{const value=(hex||"#477fbd").replace("#","");if(!/^[0-9a-fA-F]{6}$/.test(value))return [.28,.5,.74];return [parseInt(value.slice(0,2),16)/255,parseInt(value.slice(2,4),16)/255,parseInt(value.slice(4,6),16)/255];}
function operationRgb(operation:OperationRecord):number[]{if(operation.relationType==="rework")return [.9,.43,.12];if(operation.status==="Complete")return [.12,.64,.4];if(operation.relationType==="alternate")return [.12,.48,.88];return hexRgb(resolveProcessColor({category:operation.category,processType:operation.name,processColor:operation.processColor}));}
function operationCode(operation:OperationRecord):string{
 const relation=operation.relationType==="alternate"?"ALT":operation.relationType==="rework"?"REWORK":operation.relationType==="subprocess"?"SUB":"";
 return "OP-"+String(operation.sequence).padStart(3,"0")+(relation?" · "+relation:"");
}

type FactoryMeshBatch = Map<string,{v:number[];n:number[];color:number[]}>;
function addFactoryMesh(batch:FactoryMeshBatch,mesh:{v:number[];n:number[]},color:number[]){const key=color.join(",");let target=batch.get(key);if(!target){target={v:[],n:[],color};batch.set(key,target);}target.v.push(...mesh.v);target.n.push(...mesh.n);}
function prismMesh(cx:number,cy:number,cz:number,rx:number,ry:number,rz:number):{v:number[];n:number[]} {
 const unit=boxMesh(0,0,0,1),v:number[]=[];
 for(let i=0;i<unit.v.length;i+=3)v.push(cx+unit.v[i]*rx,cy+unit.v[i+1]*ry,cz+unit.v[i+2]*rz);
 return {v,n:unit.n};
}
type FactoryMachineKind="machining"|"lathe"|"edm"|"welding"|"laser"|"metrology"|"saw"|"grinding"|"gear-cutting"|"heat-treatment"|"workcell";
function factoryMachineKind(operation:OperationRecord):FactoryMachineKind {
 const processLabel=((operation.category||"")+" "+operation.name).toLowerCase();
 const equipmentLabel=(operation.machine||"").toLowerCase();
 if(/heat.?treat|carburis|hardening|tempering|furnace/.test(processLabel))return "heat-treatment";
 if(/wire.?edm|edm|spark erosion/.test(processLabel))return "edm";
 if(/turn|lathe/.test(processLabel))return "lathe";
 if(/weld|robotic cell/.test(processLabel))return "welding";
 if(/laser|plasma|cutting table/.test(processLabel))return "laser";
 if(/cmm|inspect|metrology|measure|runout|roundness/.test(processLabel))return "metrology";
 if(/saw|shear|blank preparation/.test(processLabel))return "saw";
 if(/gear hob|gear profile|gear cutting|tooth generation/.test(processLabel))return "gear-cutting";
 if(/grind|lapping|honing/.test(processLabel))return "grinding";
 if(/mill|machin|vmc|hmc|cnc|drill|boring/.test(processLabel))return "machining";
 if(/wire.?edm|edm|spark erosion/.test(equipmentLabel))return "edm";
 if(/turn|lathe/.test(equipmentLabel))return "lathe";
 if(/laser|plasma/.test(equipmentLabel))return "laser";
 if(/cmm|inspect|metrology/.test(equipmentLabel))return "metrology";
 if(/grind/.test(equipmentLabel))return "grinding";
 if(/vmc|hmc|cnc|machining|milling/.test(equipmentLabel))return "machining";
 return "workcell";
}
export type FactoryProcessZone = {
 id:string;kind:FactoryMachineKind;label:string;operations:OperationRecord[];
 representative:OperationRecord;point:P;
};
export function getFactoryProcessZones(operations:OperationRecord[]):FactoryProcessZone[]{
 const rows=operations.slice().sort((a,b)=>a.sequence-b.sequence);
 const groups=new Map<FactoryMachineKind,OperationRecord[]>();
 rows.forEach(operation=>{
  const kind=factoryMachineKind(operation);
  const group=groups.get(kind)||[];
  group.push(operation);groups.set(kind,group);
 });
 const ordered=[...groups.entries()].map(([kind,items])=>({
  id:"factory-zone-"+kind,kind,label:factoryZoneLabel(kind),
  operations:items.slice().sort((a,b)=>a.sequence-b.sequence),
  representative:items.slice().sort((a,b)=>a.sequence-b.sequence)[0]
 })).sort((a,b)=>a.representative.sequence-b.representative.sequence||a.label.localeCompare(b.label));
 const columns=Math.min(3,Math.max(1,Math.ceil(Math.sqrt(ordered.length))));
 const rowCount=Math.ceil(ordered.length/columns);
 return ordered.map((zone,index)=>{
  const row=Math.floor(index/columns),offset=index%columns;
  const column=row%2===0?offset:columns-1-offset;
  return {...zone,point:{x:(column-(columns-1)/2)*1.12,y:-.24,z:(row-(rowCount-1)/2)*.98}};
 });
}
export function getFactoryProcessZoneCount(operations:OperationRecord[]):number{
 return getFactoryProcessZones(operations).length;
}
function factoryZoneLabel(kind:FactoryMachineKind):string{
 const labels:Record<FactoryMachineKind,string>={
  machining:"Machining",lathe:"Turning",edm:"Wire EDM",welding:"Fabrication",
  laser:"Laser cutting",metrology:"Inspection",saw:"Sawing & blanks",
  grinding:"Grinding","gear-cutting":"Gear cutting",
  "heat-treatment":"Heat treatment",workcell:"General workcell"
 };
 return labels[kind];
}
function drawFactoryMachine(batch:FactoryMeshBatch,p:P,operation:OperationRecord,selected:boolean,now:number,motionEnabled:boolean) {
 const kind=factoryMachineKind(operation),steel=[.34,.43,.53],dark=[.12,.19,.27],glass=[.12,.34,.46],trim=[.52,.66,.76];
 const status=operation.status.toLowerCase();
 const lamp=status.includes("running")?[.08,.86,.95]:status.includes("complete")?[.13,.72,.43]:status.includes("hold")||status.includes("reject")?[.92,.25,.28]:[.82,.62,.22];
 const accent=selected?[.08,.82,.97]:lamp;
 const box=(x:number,y:number,z:number,rx:number,ry:number,rz:number,color:number[])=>addFactoryMesh(batch,prismMesh(p.x+x,p.y+y,p.z+z,rx,ry,rz),color);
 const rod=(a:P,b:P,r:number,color:number[])=>addFactoryMesh(batch,lineMesh({x:p.x+a.x,y:p.y+a.y,z:p.z+a.z},{x:p.x+b.x,y:p.y+b.y,z:p.z+b.z},r),color);
 const joint=(x:number,y:number,z:number,r:number,color:number[])=>addFactoryMesh(batch,sphereMesh(p.x+x,p.y+y,p.z+z,r,7,9),color);
 box(0,-.055,0,.30,.035,.25,dark);
 box(0,-.012,0,.24,.018,.19,steel);
 if(kind==="machining"){
  // Vertical machining centre: plinth, enclosed cabinet, glazed access door,
  // spindle head, work table and a distinct operator control pendant.
  box(0,.045,0,.31,.055,.25,dark);
  box(0,.245,-.012,.285,.215,.22,steel);
  box(-.055,.245,.207,.172,.148,.018,dark);
  box(-.055,.245,.221,.142,.112,.008,glass);
  box(-.055,.323,.228,.132,.008,.008,trim);
  box(.145,.245,.207,.022,.148,.018,trim);
  box(-.02,.475,-.015,.215,.032,.19,dark);
  box(-.02,.43,.085,.12,.075,.10,steel);
  box(-.02,.355,.145,.055,.018,.065,dark);
  rod({x:-.02,y:.345,z:.165},{x:-.02,y:.205,z:.165},.018,trim);
  joint(-.02,.185,.165,.024,accent);
  box(-.025,.135,.18,.22,.025,.10,dark);
  box(-.025,.155,.20,.16,.018,.07,steel);
  box(.292,.205,.035,.052,.12,.09,dark);
  box(.292,.245,.085,.042,.045,.012,glass);
  for(let led=0;led<3;led++)joint(.292,.17-led*.027,.097,.009,led===0?accent:trim);
 }else if(kind==="lathe"){
  box(0,.06,0,.27,.07,.20,steel);box(-.17,.25,0,.095,.18,.18,trim);
  box(-.17,.25,.19,.065,.095,.018,dark);joint(-.17,.25,.218,.08,steel);
  rod({x:-.11,y:.25,z:.21},{x:.17,y:.25,z:.21},.025,trim);
  box(.18,.20,0,.065,.14,.16,steel);joint(.18,.26,.20,.035,accent);
 }else if(kind==="edm"){
  box(0,.02,0,.28,.075,.21,steel);box(0,.12,.10,.18,.055,.12,glass);
  box(-.20,.32,0,.035,.23,.035,trim);box(.20,.32,0,.035,.23,.035,trim);
  box(0,.51,0,.24,.035,.045,dark);rod({x:0,y:.47,z:.02},{x:0,y:.18,z:.02},.009,accent);joint(0,.16,.02,.025,accent);
 }else if(kind==="welding"){
  box(-.06,.055,0,.17,.055,.17,steel);box(.17,.04,0,.095,.045,.13,dark);
  rod({x:-.06,y:.12,z:0},{x:-.03,y:.29,z:0},.055,trim);joint(-.03,.29,0,.065,steel);
  rod({x:-.03,y:.29,z:0},{x:.12,y:.38,z:0},.045,trim);joint(.12,.38,0,.05,steel);
  rod({x:.12,y:.38,z:0},{x:.21,y:.27,z:.04},.026,trim);joint(.22,.26,.04,.024,accent);box(0,.01,.23,.29,.012,.018,accent);
 }else if(kind==="laser"){
  box(0,.045,0,.29,.045,.22,steel);box(-.23,.27,0,.035,.22,.035,trim);box(.23,.27,0,.035,.22,.035,trim);
  box(0,.49,0,.27,.035,.045,dark);box(.02,.42,.035,.055,.05,.065,accent);
  rod({x:.02,y:.38,z:.04},{x:.02,y:.20,z:.04},.009,accent);
 }else if(kind==="saw"){
  box(0,.045,0,.31,.045,.23,steel);box(-.245,.29,0,.025,.26,.025,trim);
  box(.245,.29,0,.025,.26,.025,trim);box(0,.55,0,.29,.035,.035,dark);
  rod({x:0,y:.51,z:.02},{x:0,y:.16,z:.02},.015,trim);joint(0,.14,.02,.035,accent);
  box(0,.08,.24,.34,.02,.035,dark);
 }else if(kind==="heat-treatment"){
  box(0,.21,0,.29,.205,.22,steel);box(0,.22,.225,.205,.145,.016,dark);
  box(0,.22,.244,.145,.095,.009,[.34,.16,.075]);
  box(-.205,.22,.225,.035,.145,.02,trim);box(.205,.22,.225,.035,.145,.02,trim);
  box(0,.435,.02,.24,.026,.19,dark);box(0,.02,.02,.31,.035,.24,dark);
  for(let rack=0;rack<3;rack++)rod({x:-.10+rack*.10,y:.12,z:.255},{x:-.10+rack*.10,y:.32,z:.255},.008,trim);
 }else if(kind==="gear-cutting"){
  box(0,.22,0,.26,.22,.22,steel);box(0,.24,.225,.19,.13,.012,glass);
  box(-.19,.44,0,.035,.04,.20,trim);box(.19,.44,0,.035,.04,.20,dark);
  rod({x:-.10,y:.42,z:.20},{x:.09,y:.26,z:.20},.026,trim);
  joint(.09,.25,.20,.055,accent);box(0,.08,.22,.28,.025,.045,dark);
 }else if(kind==="grinding"){
  box(0,.06,0,.29,.06,.22,steel);box(-.17,.28,0,.075,.19,.17,steel);
  joint(-.17,.28,.19,.105,trim);joint(-.17,.28,.20,.06,dark);
  rod({x:-.04,y:.18,z:.19},{x:.20,y:.18,z:.19},.018,trim);
  box(.17,.22,0,.055,.14,.15,dark);box(0,.02,.23,.32,.018,.035,steel);
 }else if(kind==="metrology"){
  box(0,.04,0,.29,.05,.23,dark);box(-.22,.28,0,.028,.23,.028,trim);box(.22,.28,0,.028,.23,.028,trim);
  box(0,.52,0,.25,.025,.04,steel);rod({x:0,y:.49,z:0},{x:0,y:.22,z:.04},.012,accent);joint(0,.20,.04,.026,accent);
 }else{
  box(0,.20,0,.235,.20,.19,steel);box(0,.23,.195,.16,.09,.012,glass);
  box(.19,.13,.205,.035,.12,.012,dark);box(-.18,.43,0,.055,.025,.17,trim);
 }
 box(0,.015,-.225,.09,.018,.018,dark);joint(.20,.40,-.13,.025,accent);
 if(selected){
  const radius=.37+(motionEnabled?Math.sin(now*.004)*.018:0);
  const ringColor=[.08,.66,.78];
  for(let segment=0;segment<48;segment++){
   const a=segment*Math.PI*2/48,b=(segment+1)*Math.PI*2/48;
   rod({x:Math.cos(a)*radius,y:-.018,z:Math.sin(a)*radius},{x:Math.cos(b)*radius,y:-.018,z:Math.sin(b)*radius},.009,ringColor);
  }
 }
 if(motionEnabled&&status.includes("running"))joint(.20,.40,-.13,.032+Math.sin(now*.006)*.009,[.12,.92,1]);
}

type ProjectedPoint={x:number;y:number;z:number;scale?:number;collision?:boolean};
type LabelCandidate={id:string;screen:ProjectedPoint;anchor?:ProjectedPoint;kind:"operation"|"material"|"transport"|"transportLeg"|"catalogue"|"core"};
function frontFacing(p:P,angle:number):boolean{
 const x=-.24,y=angle,cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y);
 const cameraZ=cx*sy*p.x-sx*p.y+cx*cy*p.z;
 return cameraZ>-.035;
}
const PROCUREMENT_POINT:P={x:-1.18,y:-.05,z:0};
function arrowHeadMesh(from:P,to:P,r:number){const dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z,len=Math.hypot(dx,dy,dz)||1,ux=dx/len,uy=dy/len,uz=dz/len,ref=Math.abs(uy)<.9?{x:0,y:1,z:0}:{x:1,y:0,z:0};let vx=uy*ref.z-uz*ref.y,vy=uz*ref.x-ux*ref.z,vz=ux*ref.y-uy*ref.x,vl=Math.hypot(vx,vy,vz)||1;vx/=vl;vy/=vl;vz/=vl;const wx=uy*vz-uz*vy,wy=uz*vx-ux*vz,wz=ux*vy-uy*vx,base={x:to.x-ux*.16,y:to.y-uy*.16,z:to.z-uz*.16},v:number[]=[],n:number[]=[];for(let i=0;i<8;i++){const a=i*Math.PI/4,b=(i+1)*Math.PI/4,p1={x:base.x+r*(vx*Math.cos(a)+wx*Math.sin(a)),y:base.y+r*(vy*Math.cos(a)+wy*Math.sin(a)),z:base.z+r*(vz*Math.cos(a)+wz*Math.sin(a))},p2={x:base.x+r*(vx*Math.cos(b)+wx*Math.sin(b)),y:base.y+r*(vy*Math.cos(b)+wy*Math.sin(b)),z:base.z+r*(vz*Math.cos(b)+wz*Math.sin(b))};v.push(to.x,to.y,to.z,p1.x,p1.y,p1.z,p2.x,p2.y,p2.z);for(let j=0;j<3;j++)n.push(ux*.55+vx*.45,uy*.55+vy*.45,uz*.55+vz*.45);}return {v,n};}
function sphereOrbitMesh():{v:number[];n:number[]}{
 const mesh={v:[] as number[],n:[] as number[]};
 const append=(a:P,b:P)=>{const part=lineMesh(a,b,.007);mesh.v.push(...part.v);mesh.n.push(...part.n);};
 const rings:[ "xy"|"xz"|"yz",number,number ][]=[["xy",1.105,.18],["xz",1.085,.34],["yz",1.06,.22]];
 for(const [axis,radius,tilt] of rings)for(let i=0;i<64;i++){
  const point=(angle:number):P=>axis==="xy"?{x:Math.cos(angle)*radius,y:Math.sin(angle)*radius*Math.cos(tilt),z:Math.sin(angle)*radius*Math.sin(tilt)}:axis==="xz"?{x:Math.cos(angle)*radius,y:Math.sin(angle)*radius*Math.sin(tilt),z:Math.sin(angle)*radius*Math.cos(tilt)}:{x:Math.sin(angle)*radius*Math.sin(tilt),y:Math.cos(angle)*radius,z:Math.sin(angle)*radius*Math.cos(tilt)};
  append(point(i*Math.PI*2/64),point((i+1)*Math.PI*2/64));
 }
 return mesh;
}
const SPHERE_GUIDE_MESH = sphereWireMesh(1.025);
const SPHERE_ORBIT_MESH = sphereOrbitMesh();
function pointFor(i:number,n:number,mode:Mode):P{if(mode==="factory"){const columns=Math.min(5,Math.max(1,Math.ceil(Math.sqrt(n*1.25)))),rows=Math.ceil(n/columns);return{x:(i%columns-(columns-1)/2)*.62,y:-.24,z:(Math.floor(i/columns)-(rows-1)/2)*.58};}const t=(i+0.5)/Math.max(1,n),a=i*2.399963;const c=i-(n-1)/2;switch(mode){case"route":case"linear":case"horizontal":case"pipeline":return{x:c*.72,y:Math.sin(i*.7)*.16,z:Math.cos(i*.5)*.18};case"vertical":return{x:Math.cos(a)*.34,y:-c*.64,z:Math.sin(a)*.34};case"timeline":case"gantt":return{x:(t-.5)*2.5,y:Math.sin(i*.8)*.12,z:Math.cos(i*.6)*.28};case"cube":{const s=Math.ceil(Math.cbrt(n));return{x:((i%s)-(s-1)/2)*.72,y:((Math.floor(i/s)%s)-(s-1)/2)*.72,z:(Math.floor(i/(s*s))-(s-1)/2)*.72};}case"vortex":{const r=.35+t*.72;return{x:Math.cos(a)*r,y:(t-.5)*1.7,z:Math.sin(a)*r};}case"molecular":case"network":return{x:Math.cos(Math.floor(i/3)*2.1)*.55+Math.cos(a)*.25,y:Math.sin(i*.8)*.35,z:Math.sin(Math.floor(i/3)*2.1)*.55+Math.sin(a)*.25};case"orbit":{const r=.42+(i%3)*.28;return{x:Math.cos(a)*r,y:Math.sin(i*.65)*.42,z:Math.sin(a)*r};}case"nodes":return{x:(i%3-1)*.8,y:(Math.floor(i/3)-(Math.ceil(n/3)-1)/2)*.65,z:(i%2?1:-1)*.24};case"branch":return{x:c*.55,y:(i%3-1)*.25,z:(i%2?1:-1)*.52};case"digital-mesh":case"grid":{const cols=Math.max(2,Math.ceil(Math.sqrt(n))),row=Math.floor(i/cols),col=row%2?cols-1-i%cols:i%cols;return{x:(col-(cols-1)/2)*.58,y:((Math.ceil(n/cols)-1)/2-row)*.55,z:Math.sin(i*.45)*.12};}case"helix":{const radius=.48+(i%3)*.08;return{x:Math.cos(i*1.08)*radius,y:(t-.5)*2.05,z:Math.sin(i*1.08)*radius};}case"stacked":{const cols=Math.max(2,Math.ceil(Math.sqrt(n))),row=Math.floor(i/cols),col=i%cols,rows=Math.ceil(n/cols);return{x:(col-(cols-1)/2)*.7,y:((rows-1)/2-row)*.68,z:(i%3-1)*.48};}case"layered":{const cols=Math.max(2,Math.ceil(Math.sqrt(n))),row=Math.floor(i/cols),col=i%cols,rows=Math.ceil(n/cols),layers=Math.max(1,Math.ceil(rows/2));return{x:(col-(cols-1)/2)*.68,y:((rows-1)/2-row)*.62,z:(Math.floor(row/2)-(layers-1)/2)*.46};}case"matrix":{const cols=Math.max(2,Math.ceil(Math.sqrt(n))),rows=Math.ceil(n/cols),row=Math.floor(i/cols),col=i%cols;return{x:(col-(cols-1)/2)*.64,y:((rows-1)/2-row)*.62,z:(i%3-1)*.12};}case"tree":{const level=Math.floor(Math.log2(i+1)),first=Math.pow(2,level)-1,slot=i-first,count=Math.pow(2,level);return{x:((slot+.5)/count*2-1)*Math.min(1.2,.48+count*.16),y:.82-level*.62,z:(slot%2?1:-1)*.16};}case"combined":return{x:Math.cos(a)*(.4+t*.6),y:Math.sin(i*.9)*.5,z:Math.sin(a)*(.4+t*.6)};default:{const depth=.95-((i+.5)/Math.max(1,n))*.86,r=Math.sqrt(Math.max(0,1-depth*depth));return{x:Math.cos(a)*r*.9,y:Math.sin(a)*r*.9,z:depth*.9};}}}

export default function ProcessScene3D({operations,materialRoutes=[],transportLegs=[],visibleFields=[],autoRotate=true,mode,selectedOperationId,expandedOperationId="",onSelectOperation,onExpandOperation,onArrowSelect,onSelectTransportLeg,onSelectMaterialTransport,edges=[],coordinateOperations=[],anchors=[],catalogue=EMPTY_CATALOGUE,onAddCatalogue,showArrows=true,vendors=[],quantityUnit="pieces",ganttScale="week",simulationIndex=-1,motionEnabled=true}:Props){
 const canvas=useRef<HTMLCanvasElement>(null),scene=useRef<HTMLDivElement>(null),[angle,setAngle]=useState(0),rotationRef=useRef(0),[dragging,setDragging]=useState(false),drag=useRef<{x:number;y:number;angle:number}|null>(null),requestSceneRender=useRef<(()=>void)|null>(null),[size,setSize]=useState({w:600,h:500,vw:typeof window==="undefined"?600:Math.max(1,window.innerWidth)});const [,setRendererRevision]=useState(0);
 const rows=useMemo(()=>operations.slice().sort((a,b)=>a.sequence-b.sequence),[operations]);
 const factoryZones=useMemo(()=>getFactoryProcessZones(rows),[rows]);
 const geometryRows=useMemo(()=>{const byId=new Map<string,OperationRecord>();for(const op of (coordinateOperations.length?coordinateOperations:rows))byId.set(op.id,op);for(const anchor of anchors)byId.set(anchor.operation.id,anchor.operation);return [...byId.values()].sort((a,b)=>a.sequence-b.sequence);},[coordinateOperations,rows,anchors]);
 const geometryPoints=useMemo(()=>mode==="factory"
  ?factoryZones.map(zone=>({op:zone.representative,p:zone.point}))
  :geometryRows.map((op,i)=>({op,p:mode==="gantt"?ganttSegment(i,geometryRows,ganttScale).center:pointFor(i,geometryRows.length,mode)})),
 [geometryRows,mode,ganttScale,factoryZones]);
 const materialPlacements=useMemo(()=>materialRoutes.map((route,index)=>{
  const lineRows=geometryRows.filter(operation=>(!route.poLineId||operation.poLineId===route.poLineId)&&operation.relationType!=="subprocess");
  const anchor=route.anchorOperationId?lineRows.find(operation=>operation.id===route.anchorOperationId):undefined;
  const branch=anchor?.branch||"Main route";
  const firstMain=lineRows.filter(operation=>(operation.branch||"Main route")==="Main route").sort((a,b)=>a.sequence-b.sequence)[0]||lineRows.slice().sort((a,b)=>a.sequence-b.sequence)[0];
  const fromOperation=anchor||undefined;
  const toOperation=anchor
    ? lineRows.filter(operation=>(operation.branch||"Main route")===branch&&operation.sequence>anchor.sequence).sort((a,b)=>a.sequence-b.sequence)[0]
    : firstMain;
  const fromPoint=fromOperation?geometryPoints.find(item=>item.op.id===fromOperation.id)?.p:undefined;
  const toPoint=toOperation?geometryPoints.find(item=>item.op.id===toOperation.id)?.p:undefined;
  const lane=(index-(materialRoutes.length-1)/2)*.13;
  const lerp=(a:P,b:P,t:number):P=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t+lane,z:a.z+(b.z-a.z)*t+Math.sign(lane||1)*.045});
  let materialPoint:P,transportPoint:P;
  if(fromPoint&&toPoint){materialPoint=lerp(fromPoint,toPoint,.28);transportPoint=lerp(fromPoint,toPoint,.70);}
  else if(fromPoint){materialPoint={x:fromPoint.x+.30,y:fromPoint.y+.20+lane,z:fromPoint.z+.16};transportPoint={x:fromPoint.x+.62,y:fromPoint.y+.30+lane,z:fromPoint.z+.22};}
  else if(toPoint){materialPoint={x:toPoint.x-.48,y:toPoint.y+.17+lane,z:toPoint.z+.16};transportPoint={x:toPoint.x-.22,y:toPoint.y+.10+lane,z:toPoint.z+.22};}
  else{materialPoint={x:-.98,y:-.55+lane,z:.30};transportPoint={x:-.62,y:-.60+lane,z:.34};}
  return {route,index,fromOperation,toOperation,materialPoint,transportPoint};
 }),[materialRoutes,geometryRows,geometryPoints]);
 const transportLegPlacements=useMemo(()=>transportLegs.map((leg,index)=>{
  const lineRows=geometryRows.filter(operation=>(!leg.poLineId||operation.poLineId===leg.poLineId)&&operation.relationType!=="subprocess").sort((a,b)=>a.sequence-b.sequence);
  const sourceIds=[...new Set(leg.sourceOperationIds?.length?leg.sourceOperationIds:(leg.anchorOperationId?[leg.anchorOperationId]:[]))];
  const sourceOperations=sourceIds.map(id=>lineRows.find(operation=>operation.id===id)).filter((operation):operation is OperationRecord=>Boolean(operation));
  const sourceMaterialIds=[...new Set(leg.sourceMaterialEntryIds?.length?leg.sourceMaterialEntryIds:(leg.materialEntryId?[leg.materialEntryId]:[]))];
  const sourceMaterialPlacements=sourceMaterialIds.map(materialEntryId=>materialPlacements.find(item=>item.route.id===materialEntryId)).filter((item):item is NonNullable<typeof item>=>Boolean(item));
  const sourceMaterialPoints=sourceMaterialPlacements.map(item=>hasMaterialTransport(item.route)?item.transportPoint:item.materialPoint);
  const legacyAnchor=leg.anchorOperationId?lineRows.find(operation=>operation.id===leg.anchorOperationId):undefined;
  const branch=(sourceOperations[0]||legacyAnchor)?.branch||"Main route";
  const branchRows=lineRows.filter(operation=>(operation.branch||"Main route")===branch);
  const anchorIndex=legacyAnchor?branchRows.findIndex(operation=>operation.id===legacyAnchor.id):-1;
  // Explicit multi-pickup IDs are actual pickup points. Older legs retain their
  // before/after anchor semantics and are not guessed from current card order.
  const fromOperations=sourceOperations.length?sourceOperations:leg.placement==="start"?[]:legacyAnchor?(leg.placement==="before"?(anchorIndex>0?[branchRows[anchorIndex-1]]:[]):[legacyAnchor]):[];
  const savedTargetIds=[...new Set(leg.targetOperationIds?.length?leg.targetOperationIds:(leg.targetOperationId?[leg.targetOperationId]:[]))];
  const targetOperations=savedTargetIds.length
    ?savedTargetIds.map(id=>lineRows.find(operation=>operation.id===id)).filter((operation):operation is OperationRecord=>Boolean(operation))
    :[];
  const pointsFor=(list:OperationRecord[])=>list.map(operation=>geometryPoints.find(item=>item.op.id===operation.id)?.p).filter((point):point is P=>Boolean(point));
  const fromPoints=[...pointsFor(fromOperations),...sourceMaterialPoints];
  const toPoints=pointsFor(targetOperations);
  const centroid=(points:P[])=>points.length?{
    x:points.reduce((sum,point)=>sum+point.x,0)/points.length,
    y:points.reduce((sum,point)=>sum+point.y,0)/points.length,
    z:points.reduce((sum,point)=>sum+point.z,0)/points.length
  }:undefined;
  const fromPoint=centroid(fromPoints);
  const toPoint=centroid(toPoints);
  const endpointKey=(row:TransportLegNode,kind:"source"|"target")=>kind==="source"
    ?(row.sourceOperationIds?.length?row.sourceOperationIds:[row.anchorOperationId||""]).join("::")
    :(row.targetOperationIds?.length?row.targetOperationIds:[row.targetOperationId||""]).join("::");
  const siblings=transportLegs.filter(other=>other.poLineId===leg.poLineId&&other.placement===leg.placement&&endpointKey(other,"source")===endpointKey(leg,"source")&&endpointKey(other,"target")===endpointKey(leg,"target"));
  const lane=(siblings.findIndex(other=>other.id===leg.id)-(siblings.length-1)/2)*.17;
  let point:P;
  if(fromPoint&&toPoint)point={x:(fromPoint.x+toPoint.x)/2,y:(fromPoint.y+toPoint.y)/2+lane,z:(fromPoint.z+toPoint.z)/2+.16};
  else if(toPoint)point={x:toPoint.x-.34,y:toPoint.y+.22+lane,z:toPoint.z+.18};
  else if(fromPoint)point={x:fromPoint.x+.34,y:fromPoint.y+.22+lane,z:fromPoint.z+.18};
  else point={x:-.8+lane,y:-.65,z:.32};
  return {leg,index,fromOperation:fromOperations[0],toOperation:targetOperations[0],fromOperations,toOperations:targetOperations,sourceMaterialPlacements,point};
}),[transportLegs,geometryRows,geometryPoints]);
const points=useMemo(()=>rows.map(op=>geometryPoints.find(item=>item.op.id===op.id)).filter((item):item is {op:OperationRecord;p:P}=>!!item),[rows,geometryPoints]);
 const anchorPoints=useMemo(()=>anchors.filter(anchor=>!rows.some(op=>op.id===anchor.operation.id)).map(anchor=>({anchor,point:geometryPoints.find(item=>item.op.id===anchor.operation.id)?.p})).filter((item):item is {anchor:RouteAnchor;point:P}=>!!item),[anchors,rows,geometryPoints]);
 const cataloguePoints=useMemo(()=>catalogue.map((definition,index)=>({definition,p:pointFor(index,catalogue.length,mode)})),[catalogue,mode]);
 useEffect(()=>{const el=canvas.current;if(!el)return;
 const readThemeRgb=(token:string,fallback:number[])=>{
  const value=getComputedStyle(el).getPropertyValue(token).trim();
  const match=value.match(/^#([0-9a-f]{6})$/i);
  return match?[0,2,4].map(index=>parseInt(match[1].slice(index,index+2),16)/255):fallback;
 };
 let themePrimary=readThemeRgb("--ax-theme-accent",[.12,.43,.82]);
 let themeSecondary=readThemeRgb("--ax-theme-secondary",[.05,.48,.62]);
 let themeGraph3=readThemeRgb("--ax-theme-graph-3",[.7,.48,.16]);
 const refreshTheme=()=>{
  themePrimary=readThemeRgb("--ax-theme-accent",[.12,.43,.82]);
  themeSecondary=readThemeRgb("--ax-theme-secondary",[.05,.48,.62]);
  themeGraph3=readThemeRgb("--ax-theme-graph-3",[.7,.48,.16]);
 };
 const markFallback=()=>{el.dataset.axRendererFallback="true";};
 const clearFallback=()=>{delete el.dataset.axRendererFallback;};
 const gl=el.getContext("webgl",{alpha:true,antialias:true});
 if(!gl){
  markFallback();
  return()=>clearFallback();
 }
 const onContextLost=(event:Event)=>{event.preventDefault();cancelAnimationFrame(raf);raf=0;markFallback();};
 const onContextRestored=()=>{clearFallback();setRendererRevision(value=>value+1);};
 el.addEventListener("webglcontextlost",onContextLost,false);
 el.addEventListener("webglcontextrestored",onContextRestored,false);
 window.addEventListener("aximach-theme-updated",refreshTheme);
 let program:WebGLProgram|null=null,vertexShader:WebGLShader|null=null,fragmentShader:WebGLShader|null=null;
 try{
  vertexShader=shader(gl,gl.VERTEX_SHADER,vs);
  fragmentShader=shader(gl,gl.FRAGMENT_SHADER,fs);
  program=gl.createProgram();
  if(!program)throw new Error("Unable to create WebGL program");
  gl.attachShader(program,vertexShader);
  gl.attachShader(program,fragmentShader);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||"WebGL program link failed");
 }catch{
  if(program)gl.deleteProgram(program);
  if(vertexShader)gl.deleteShader(vertexShader);
  if(fragmentShader)gl.deleteShader(fragmentShader);
  markFallback();
  window.removeEventListener("aximach-theme-updated",refreshTheme);
  el.removeEventListener("webglcontextlost",onContextLost,false);
  el.removeEventListener("webglcontextrestored",onContextRestored,false);
  return()=>clearFallback();
 }
 gl.useProgram(program);const pos=gl.createBuffer()!,normal=gl.createBuffer()!;const loc=gl.getAttribLocation(program,"aPosition"),nl=gl.getAttribLocation(program,"aNormal"),mvp=gl.getUniformLocation(program,"uMvp"),color=gl.getUniformLocation(program,"uColor");gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);let last=0,lastRender=0,lastOverlayUpdate=0,raf=0,inViewport=true,pageVisible=!document.hidden;
  let observer:IntersectionObserver|null=null;
  let render:(now:number)=>void;
  const scheduleRender=(force=false)=>{if(!raf&&inViewport&&pageVisible&&(force||autoRotate||motionEnabled))raf=requestAnimationFrame(render);};
  render=(now:number)=>{raf=0;if(!inViewport||!pageVisible)return;if(now-lastRender<32){scheduleRender(true);return;}lastRender=now;const dt=Math.min(40,now-last);last=now;if(autoRotate&&!drag.current){rotationRef.current+=dt*.00022;if(now-lastOverlayUpdate>=66){lastOverlayUpdate=now;setAngle(rotationRef.current);}}const w=el.clientWidth,h=el.clientHeight,dpr=Math.min(1.35,window.devicePixelRatio||1);if(el.width!==Math.floor(w*dpr)||el.height!==Math.floor(h*dpr)){el.width=Math.floor(w*dpr);el.height=Math.floor(h*dpr);}gl.viewport(0,0,el.width,el.height);if(mode==="factory")gl.clearColor(.035,.075,.095,1);else gl.clearColor(.94,.97,1,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const proj=perspective(.74,w/Math.max(1,h),.1,30),rot=rotation(-.24,rotationRef.current),view=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,-4.15,1],m=matMul(proj,matMul(view,rot));gl.uniformMatrix4fv(mvp,false,new Float32Array(m));const frameBatches:FactoryMeshBatch=new Map();const draw=(mesh:{v:number[];n:number[]},rgb:number[])=>addFactoryMesh(frameBatches,mesh,rgb);const center={x:0,y:0,z:0};
 if(mode==="factory"){
  const columns=Math.min(3,Math.max(1,Math.ceil(Math.sqrt(factoryZones.length))));
  const rowCount=Math.ceil(Math.max(1,factoryZones.length)/columns);
  const halfX=(columns-1)*.56+.66,halfZ=(rowCount-1)*.49+.56;
  draw(prismMesh(0,-.385,0,halfX,.055,halfZ),[.075,.115,.15]);
  draw(prismMesh(0,-.326,0,halfX-.035,.008,halfZ-.035),[.11,.16,.20]);
  factoryZones.forEach((zone,index)=>{
   const p=zone.point,selected=zone.operations.some(operation=>operation.id===selectedOperationId);
   draw(prismMesh(p.x,-.305,p.z,.49,.012,.39),selected?[.13,.29,.34]:[.13,.20,.25]);
   const edge=selected?[.16,.68,.75]:[.29,.39,.45];
   const x0=p.x-.49,x1=p.x+.49,z0=p.z-.39,z1=p.z+.39,y=-.287;
   draw(lineMesh({x:x0,y,z:z0},{x:x1,y,z:z0},.006),edge);
   draw(lineMesh({x:x1,y,z:z0},{x:x1,y,z:z1},.006),edge);
   draw(lineMesh({x:x1,y,z:z1},{x:x0,y,z:z1},.006),edge);
   draw(lineMesh({x:x0,y,z:z1},{x:x0,y,z:z0},.006),edge);
   if(index===0)draw(prismMesh(p.x,-.285,p.z-.34,.22,.008,.025),[.43,.35,.20]);
  });
  // A real central aisle separates the two workcell rows; it is not a decorative page grid.
  draw(prismMesh(0,-.286,0,halfX-.08,.004,.075),[.16,.25,.29]);
 }
 if(mode==="sphere"){
  draw(SPHERE_GUIDE_MESH,themeSecondary.map(value=>Math.min(1,value*.88+.08)));
  draw(SPHERE_ORBIT_MESH,themePrimary.map(value=>Math.min(1,value*.68)));
  draw(sphereMesh(center.x,center.y,center.z,.12),themePrimary);
 }
 if(mode==="gantt"){
   const domain=ganttDomain(geometryRows,ganttScale);
   for(const tickTime of domain.ticks){const x=((tickTime-domain.minimum)/Math.max(1,domain.maximum-domain.minimum))*2.35-1.175;draw(lineMesh({x,y:-1.04,z:-.09},{x,y:1.04,z:-.09},.004),[.54,.66,.79]);}
   geometryRows.forEach((op,index)=>{const segment=ganttSegment(index,geometryRows,ganttScale),status=op.status.toLowerCase();const rgb=status.includes("complete")?[.12,.62,.42]:status.includes("running")?[.12,.42,.88]:status.includes("hold")?[.83,.27,.35]:op.relationType==="rework"?[.89,.48,.18]:op.relationType==="alternate"?[.18,.49,.86]:[.35,.56,.78];const length=Math.hypot(segment.end.x-segment.start.x,segment.end.y-segment.start.y,segment.end.z-segment.start.z);if(segment.hasStart&&segment.hasEnd&&length>.035)draw(lineMesh(segment.start,segment.end,.071),rgb);if(segment.scheduled){draw(sphereMesh(segment.start.x,segment.start.y,segment.start.z,.052),rgb);if(length>.035)draw(sphereMesh(segment.end.x,segment.end.y,segment.end.z,.052),rgb);}else draw(sphereMesh(segment.center.x,segment.center.y,segment.center.z,.065),[.52,.59,.68]);});
 }
 const pointById=new Map(geometryPoints.map(({op,p})=>[op.id,p]));
 const simulatedOperation=simulationIndex>=0?(rows.find(operation=>operation.id===selectedOperationId)||undefined):undefined;
 const replacedOperationEdges=new Set([
  ...materialPlacements.filter(item=>item.fromOperation&&item.toOperation).map(item=>item.fromOperation!.id+"->"+item.toOperation!.id),
  ...transportLegPlacements.filter(item=>item.fromOperation&&item.toOperation).map(item=>item.fromOperation!.id+"->"+item.toOperation!.id)
 ]);
 const routeEdges=edges.length?edges:points.slice(0,-1).map((item,i)=>({id:undefined,from:item.op,to:points[i+1].op,relation:"main",color:getRelationshipConnectorStyle("main").color}));
 let flowIndex=0;
 const drawOperationFlow=(p:P,q:P,offset:number,rgb:number[],relation:string="main")=>{
  const delta={x:q.x-p.x,y:q.y-p.y,z:q.z-p.z},length=Math.hypot(delta.x,delta.y,delta.z)||1;
  const planar=Math.hypot(delta.x,delta.y)||1;
  const bends:Record<string,number>={"main":.14,"alternate":.38,"rework":.54,"dependency":.18,"parallel":.32,"merge":.26,"split":.26,"follow-on":.20,"feedback":.52,"conditional":.22,"successor":.12,"quality-inspection":.24,"hold-release":.42,"outsourced-operation":.30,"tooling-fixture-dependency":.18,"setup-changeover":.34,"calibration-dependency":.16,"material-substitution":.46,"scrap-disposition":.58,"queue-waiting":.10,"traceability-link":.40};
  const bend=bends[relation]??.14;
  const direction=["feedback","alternate","rework","material-substitution","scrap-disposition"].includes(relation)?-1:1;
  const control={x:(p.x+q.x)/2+(-delta.y/planar)*bend*direction,y:(p.y+q.y)/2+(delta.x/planar)*bend*direction,z:(p.z+q.z)/2+(relation==="parallel"?.14:relation==="feedback"?.20:0)};
  const pointAt=(t:number):P=>{const u=1-t;return{x:u*u*p.x+2*u*t*control.x+t*t*q.x,y:u*u*p.y+2*u*t*control.y+t*t*q.y,z:u*u*p.z+2*u*t*control.z+t*t*q.z};};
  const dashPattern=getRelationshipConnectorStyle(relation).dash?.split(/\s+/).map(Number).filter(value=>Number.isFinite(value)&&value>0)||[];
  const dashTotal=dashPattern.reduce((sum,value)=>sum+value,0);
  const segments=32;
  for(let i=0;i<segments;i++){
   if(dashPattern.length){
    let dashPosition=(((i+.5)/segments)*dashTotal)%dashTotal;
    let dashIndex=0;
    while(dashIndex<dashPattern.length-1&&dashPosition>=dashPattern[dashIndex]){dashPosition-=dashPattern[dashIndex];dashIndex++;}
    if(dashIndex%2===1)continue;
   }
   const a=pointAt(i/segments),b=pointAt((i+1)/segments);
   if(relation==="parallel"){
    const sx=b.x-a.x,sy=b.y-a.y,sl=Math.hypot(sx,sy)||1,nx=-sy/sl*.022,ny=sx/sl*.022;
    const a1={x:a.x+nx,y:a.y+ny,z:a.z+.008},b1={x:b.x+nx,y:b.y+ny,z:b.z+.008};
    const a2={x:a.x-nx,y:a.y-ny,z:a.z-.008},b2={x:b.x-nx,y:b.y-ny,z:b.z-.008};
    draw(lineMesh(a1,b1,.018),rgb);draw(lineMesh(a2,b2,.018),rgb);
   }else draw(lineMesh(a,b,.035),rgb);
  }
  if(showArrows){
   const tangent={x:q.x-control.x,y:q.y-control.y,z:q.z-control.z},tLen=Math.hypot(tangent.x,tangent.y,tangent.z)||1;
   const tip={x:q.x-tangent.x/tLen*.14,y:q.y-tangent.y/tLen*.14,z:q.z-tangent.z/tLen*.14};
   draw(arrowHeadMesh(tip,q,.095),rgb);
   if(motionEnabled){const phase=((now*.00012+offset*.23)%1+1)%1,particle=pointAt(phase);draw(sphereMesh(particle.x,particle.y,particle.z,.045,4,6),[.24,.86,1]);}
   if(["conditional","merge","split","quality-inspection","hold-release","scrap-disposition","calibration-dependency","traceability-link"].includes(relation)){
    const mid=pointAt(.52);
    const markerRadius=["conditional","hold-release","scrap-disposition"].includes(relation)?.065:.05;
    draw(sphereMesh(mid.x,mid.y,mid.z,markerRadius,5,7),rgb);
   }
  }
 };
 const drawFlow=(from:P,to:P,offset:number,rgb:number[],radius=.034)=>{
  const delta={x:to.x-from.x,y:to.y-from.y,z:to.z-from.z},length=Math.hypot(delta.x,delta.y,delta.z)||1;
  draw(lineMesh(from,to,radius),rgb);
  if(showArrows){const tip={x:to.x-delta.x/length*.14,y:to.y-delta.y/length*.14,z:to.z-delta.z/length*.14};draw(arrowHeadMesh(tip,to,.09),rgb);if(motionEnabled){const phase=((now*.00012+offset*.23)%1+1)%1;const particle={x:from.x+delta.x*phase,y:from.y+delta.y*phase,z:from.z+delta.z*phase};draw(sphereMesh(particle.x,particle.y,particle.z,.045,4,6),[.24,.86,1]);}}
 };
 const factoryAislePairs=new Set<string>();
 routeEdges.forEach(edge=>{
  // Intermediate material/transport stages replace only the implicit sequence
  // connector. A saved typed relationship remains a separate, explicit edge.
  if(!String(edge.id||"").startsWith("relationship-")&&replacedOperationEdges.has(edge.from.id+"->"+edge.to.id))return;
  const edgeIndex=flowIndex++;
  if(mode==="factory"){
   const fromZone=factoryZones.find(zone=>zone.operations.some(operation=>operation.id===edge.from.id));
   const toZone=factoryZones.find(zone=>zone.operations.some(operation=>operation.id===edge.to.id));
   if(!fromZone||!toZone||fromZone.id===toZone.id)return;
   const pair=fromZone.id+"->"+toZone.id;
   if(factoryAislePairs.has(pair))return;
   factoryAislePairs.add(pair);
   const aisleFrom={x:fromZone.point.x,y:-.314,z:0};
   const aisleTo={x:toZone.point.x,y:-.314,z:0};
   const fromExit={x:fromZone.point.x,y:-.314,z:fromZone.point.z+(fromZone.point.z<0?.40:-.40)};
   const toExit={x:toZone.point.x,y:-.314,z:toZone.point.z+(toZone.point.z<0?.40:-.40)};
   const routeColor=[.12,.48,.57];
   draw(lineMesh(fromExit,aisleFrom,.014),routeColor);
   drawFlow(aisleFrom,aisleTo,edgeIndex,routeColor,.018);
   draw(lineMesh(aisleTo,toExit,.014),routeColor);
   return;
  }
  let p=pointById.get(edge.from.id),q=pointById.get(edge.to.id);
  if(mode==="gantt"){const fromIndex=geometryRows.findIndex(op=>op.id===edge.from.id),toIndex=geometryRows.findIndex(op=>op.id===edge.to.id);if(fromIndex>=0&&toIndex>=0){p=ganttSegment(fromIndex,geometryRows,ganttScale).end;q=ganttSegment(toIndex,geometryRows,ganttScale).start;}}
  if(!p||!q)return;
  const fallbackColor=getRelationshipConnectorStyle(edge.relation).color;
  const hex=String(edge.color||fallbackColor).replace("#","");
  const baseRgb=/^[0-9a-f]{6}$/i.test(hex)?[0,2,4].map(index=>parseInt(hex.slice(index,index+2),16)/255):themePrimary;
  const isSimulationEdge=!!simulatedOperation&&edge.to.id===simulatedOperation.id;
  const rgb=isSimulationEdge?[.05,.86,1]:baseRgb;
  drawOperationFlow(p,q,edgeIndex,rgb,isSimulationEdge?"main":edge.relation);
 });
 materialPlacements.forEach((placement,index)=>{
  const from=placement.fromOperation?pointById.get(placement.fromOperation.id):undefined;
  const to=placement.toOperation?pointById.get(placement.toOperation.id):undefined;
  const isSimulationMaterial=!!simulatedOperation&&placement.toOperation?.id===simulatedOperation.id;
  const rgb=isSimulationMaterial?[.05,.9,1]:themeSecondary;
  const hasTransport=hasMaterialTransport(placement.route);
  const hasMaterialSpecificLeg=transportLegPlacements.some(item=>item.leg.materialEntryId===placement.route.id);
  const routeExit=hasTransport?placement.transportPoint:placement.materialPoint;
  if(from)drawFlow(from,placement.materialPoint,index*3,rgb,.037);
  if(hasTransport){
   drawFlow(placement.materialPoint,placement.transportPoint,index*3+1,rgb,.042);
   draw(boxMesh(placement.transportPoint.x,placement.transportPoint.y,placement.transportPoint.z,.105),themePrimary);
  }
  // A material with its own transport leg must not also receive a synthetic direct edge.
  if(to&&!hasMaterialSpecificLeg)drawFlow(routeExit,to,index*3+2,rgb,.037);
  draw(sphereMesh(placement.materialPoint.x,placement.materialPoint.y,placement.materialPoint.z,isSimulationMaterial ? .18 : .13),isSimulationMaterial?[.04,.9,1]:[.03,.78,.96]);
  if(isSimulationMaterial){const radius=.23+Math.sin(now*.008)*.035;for(let segment=0;segment<24;segment++){const a=segment*Math.PI*2/24,b=(segment+1)*Math.PI*2/24;draw(lineMesh({x:placement.materialPoint.x+Math.cos(a)*radius,y:placement.materialPoint.y+Math.sin(a)*radius,z:placement.materialPoint.z+.015},{x:placement.materialPoint.x+Math.cos(b)*radius,y:placement.materialPoint.y+Math.sin(b)*radius,z:placement.materialPoint.z+.015},.01),[.04,.86,1]);}}
 });
 transportLegPlacements.forEach((placement,index)=>{
  const sourcePoints=placement.fromOperations.map(operation=>pointById.get(operation.id)).filter((point):point is P=>Boolean(point));
  const targetPoints=placement.toOperations.map(operation=>pointById.get(operation.id)).filter((point):point is P=>Boolean(point));
  const isSimulationTransport=!!simulatedOperation&&placement.toOperations.some(operation=>operation.id===simulatedOperation.id);
  const rgb=isSimulationTransport?[.04,.88,1]:placement.leg.relation==="rework"?[.9,.43,.12]:placement.leg.relation==="alternate"?[.18,.49,.88]:themeSecondary;
  const materialSource=placement.leg.materialEntryId
   ?materialPlacements.find(item=>item.route.id===placement.leg.materialEntryId)
   :placement.leg.placement==="start"&&!placement.leg.anchorOperationId&&!sourcePoints.length
    ?materialPlacements.filter(item=>!placement.leg.poLineId||item.route.poLineId===placement.leg.poLineId).slice().sort((a,b)=>a.index-b.index)[0]
    :undefined;
  const fromMaterial=materialSource?(hasMaterialTransport(materialSource.route)?materialSource.transportPoint:materialSource.materialPoint):undefined;
  if(sourcePoints.length)sourcePoints.forEach((point,sourceIndex)=>drawFlow(point,placement.point,index*5+sourceIndex,rgb,.034));
  placement.sourceMaterialPlacements.forEach((material,indexSource)=>drawFlow(hasMaterialTransport(material.route)?material.transportPoint:material.materialPoint,placement.point,index*5+sourcePoints.length+indexSource,rgb,.034));
  if(!sourcePoints.length&&!placement.sourceMaterialPlacements.length&&fromMaterial)drawFlow(fromMaterial,placement.point,index*5,rgb,.034);
  if(targetPoints.length)targetPoints.forEach((point,targetIndex)=>drawFlow(placement.point,point,index*5+3+targetIndex,rgb,.034));
  draw(boxMesh(placement.point.x,placement.point.y,placement.point.z,isSimulationTransport ? .15 : .115),isSimulationTransport?[.04,.78,.98]:themePrimary);
  draw(sphereMesh(placement.point.x,placement.point.y,placement.point.z,isSimulationTransport ? .085 : .065),isSimulationTransport?[.04,.95,1]:themeSecondary);
  if(isSimulationTransport){const radius=.21+Math.sin(now*.008)*.035;for(let segment=0;segment<24;segment++){const a=segment*Math.PI*2/24,b=(segment+1)*Math.PI*2/24;draw(lineMesh({x:placement.point.x+Math.cos(a)*radius,y:placement.point.y+Math.sin(a)*radius,z:placement.point.z+.015},{x:placement.point.x+Math.cos(b)*radius,y:placement.point.y+Math.sin(b)*radius,z:placement.point.z+.015},.01),[.04,.86,1]);}}

 });
 const factoryBatches:FactoryMeshBatch=new Map();
 if(mode==="factory"){
  factoryZones.forEach(zone=>{
   const isSelected=zone.operations.some(operation=>operation.id===selectedOperationId);
   drawFactoryMachine(factoryBatches,zone.point,zone.representative,isSelected,now,motionEnabled);
  });
  for(const batch of factoryBatches.values())draw({v:batch.v,n:batch.n},batch.color);
 }else points.forEach(({p,op})=>{
  const rgb=operationRgb(op);
  draw(mode==="cube"||mode==="digital-mesh"||mode==="grid"||mode==="stacked"||mode==="layered"||mode==="matrix"?boxMesh(p.x,p.y,p.z,.13):sphereMesh(p.x,p.y,p.z,.14),rgb);
  if(op.id===simulatedOperation?.id){
   if(motionEnabled){const radius=.22+Math.sin(now*.008)*.035;for(let segment=0;segment<32;segment++){const a=segment*Math.PI*2/32,b=(segment+1)*Math.PI*2/32;draw(lineMesh({x:p.x+Math.cos(a)*radius,y:p.y+Math.sin(a)*radius,z:p.z+.015},{x:p.x+Math.cos(b)*radius,y:p.y+Math.sin(b)*radius,z:p.z+.015},.012),[.04,.86,1]);}}
   draw(sphereMesh(p.x,p.y,p.z,.065),[.05,.88,1]);
  }
 });anchorPoints.forEach(({point})=>draw(sphereMesh(point.x,point.y,point.z,.085),[.38,.58,.82]));cataloguePoints.forEach(({p,definition})=>{const rgb=definition.displayColor?[.22,.55,.86]:themeGraph3;draw(mode==="cube"||mode==="digital-mesh"?boxMesh(p.x,p.y,p.z,.13):sphereMesh(p.x,p.y,p.z,.14),rgb);});
  // One GPU upload/draw per colour per frame replaces thousands of tiny
  // bufferData/drawArrays calls from the former per-segment renderer.
  for(const batch of frameBatches.values()){
   gl.bindBuffer(gl.ARRAY_BUFFER,pos);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(batch.v),gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);
   gl.bindBuffer(gl.ARRAY_BUFFER,normal);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(batch.n),gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(nl);gl.vertexAttribPointer(nl,3,gl.FLOAT,false,0,0);
   gl.uniform3fv(color,new Float32Array(batch.color));gl.drawArrays(gl.TRIANGLES,0,batch.v.length/3);
  }
  if(autoRotate||motionEnabled)scheduleRender();};
  if(typeof IntersectionObserver!=="undefined"){
    observer=new IntersectionObserver(entries=>{
      inViewport=entries.some(entry=>entry.isIntersecting);
      if(inViewport)scheduleRender(true);
      else if(raf){cancelAnimationFrame(raf);raf=0;}
    });
    observer.observe(el);
  }
  const handleVisibility=()=>{pageVisible=!document.hidden;if(pageVisible)scheduleRender(true);else if(raf){cancelAnimationFrame(raf);raf=0;}};
  const resizeObserver=typeof ResizeObserver!=="undefined"?new ResizeObserver(()=>scheduleRender(true)):null;
  resizeObserver?.observe(el);
  requestSceneRender.current=()=>scheduleRender(true);
  document.addEventListener("visibilitychange",handleVisibility);
  scheduleRender(true);
  return()=>{requestSceneRender.current=null;cancelAnimationFrame(raf);observer?.disconnect();resizeObserver?.disconnect();document.removeEventListener("visibilitychange",handleVisibility);window.removeEventListener("aximach-theme-updated",refreshTheme);el.removeEventListener("webglcontextlost",onContextLost,false);el.removeEventListener("webglcontextrestored",onContextRestored,false);if(el.dataset.axRendererFallback)delete el.dataset.axRendererFallback;gl.deleteBuffer(pos);gl.deleteBuffer(normal);if(program)gl.deleteProgram(program);if(vertexShader)gl.deleteShader(vertexShader);if(fragmentShader)gl.deleteShader(fragmentShader);};},[geometryRows,geometryPoints,points,anchorPoints,cataloguePoints,edges,mode,autoRotate,showArrows,ganttScale,materialPlacements,transportLegPlacements,simulationIndex,selectedOperationId,motionEnabled]);
 useEffect(()=>{
  const element=scene.current;
  if(!element)return;
  const measure=()=>{
   const width=Math.max(1,element.clientWidth||element.getBoundingClientRect().width);
   const height=Math.max(1,element.clientHeight||element.getBoundingClientRect().height);
   const viewportWidth=Math.max(1,window.innerWidth||width);
   setSize(current=>current.w===width&&current.h===height&&current.vw===viewportWidth?current:{w:width,h:height,vw:viewportWidth});
  };
  measure();
  const observer=new ResizeObserver(measure);
  observer.observe(element);
  window.addEventListener("resize",measure);
  return()=>{
   observer.disconnect();
   window.removeEventListener("resize",measure);
  };
 },[]);
 const projectedLayout=useMemo(()=>{
  const w=size.w,h=size.h,proj=perspective(.74,w/Math.max(1,h),.1,30),rot=rotation(-.24,angle),view=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,-4.15,1],m=matMul(proj,matMul(view,rot));
  const ops=points.filter(({p})=>mode!=="sphere"||frontFacing(p,angle)).map(({op,p})=>({id:op.id,op,kind:"operation" as const,screen:project(mode==="factory"?{x:p.x,y:p.y+.58,z:p.z}:p,m,w,h)})).filter((item):item is {id:string;op:OperationRecord;kind:"operation";screen:ProjectedPoint}=>!!item.screen);
  const materials=materialPlacements.filter(item=>mode!=="sphere"||frontFacing(item.materialPoint,angle)).map(item=>({id:item.route.id,screen:project(item.materialPoint,m,w,h)})).filter((item):item is {id:string;screen:ProjectedPoint}=>!!item.screen);
  const transports=materialPlacements.filter(item=>hasMaterialTransport(item.route)&&(mode!=="sphere"||frontFacing(item.transportPoint,angle))).map(item=>({id:item.route.id,screen:project(item.transportPoint,m,w,h)})).filter((item):item is {id:string;screen:ProjectedPoint}=>!!item.screen);
  const transportLegsProjected=transportLegPlacements.filter(item=>mode!=="sphere"||frontFacing(item.point,angle)).map(item=>({id:item.leg.id,screen:project(item.point,m,w,h)})).filter((item):item is {id:string;screen:ProjectedPoint}=>!!item.screen);
  const catalogues=cataloguePoints.filter(({p})=>mode!=="sphere"||frontFacing(p,angle)).map(({definition,p})=>({id:definition.id,definition,kind:"catalogue" as const,screen:project(p,m,w,h)})).filter((item):item is {id:string;definition:CatalogueDefinition;kind:"catalogue";screen:ProjectedPoint}=>!!item.screen);
  const centerScreen=mode==="sphere"?project({x:0,y:0,z:0},m,w,h):null;
  const orderedOps=[...ops].sort((a,b)=>Number(b.id===selectedOperationId)-Number(a.id===selectedOperationId));
  const priorityOps=orderedOps.slice(0,1),remainingOps=orderedOps.slice(1);
  const all:LabelCandidate[]=[...(centerScreen?[{id:"__aximach-core__",kind:"core" as const,screen:centerScreen,anchor:centerScreen}]:[]),...priorityOps.map(item=>({id:item.id,kind:item.kind,screen:item.screen,anchor:item.screen})),...materials.map(item=>({id:item.id,kind:"material" as const,screen:item.screen,anchor:item.screen})),...remainingOps.map(item=>({id:item.id,kind:item.kind,screen:item.screen,anchor:item.screen})),...transports.map(item=>({id:item.id,kind:"transport" as const,screen:item.screen,anchor:item.screen})),...transportLegsProjected.map(item=>({id:item.id,kind:"transportLeg" as const,screen:item.screen,anchor:item.screen})),...catalogues.map(item=>({id:item.id,kind:item.kind,screen:item.screen,anchor:item.screen}))];
  const relaxed=relaxProcessSceneLabels(all,w,h,size.vw,mode==="factory");
  return {operations:relaxed.filter(item=>item.kind==="operation").map(item=>({op:ops.find(candidate=>candidate.id===item.id)!.op,screen:item.screen,anchor:item.anchor})),materials:relaxed.filter(item=>item.kind==="material").map(item=>({id:item.id,screen:item.screen,anchor:item.anchor})),transports:relaxed.filter(item=>item.kind==="transport").map(item=>({id:item.id,screen:item.screen,anchor:item.anchor})),transportLegs:relaxed.filter(item=>item.kind==="transportLeg").map(item=>({id:item.id,screen:item.screen,anchor:item.anchor})),catalogues:relaxed.filter(item=>item.kind==="catalogue").map(item=>({definition:catalogues.find(candidate=>candidate.id===item.id)!.definition,screen:item.screen,anchor:item.anchor})),center:relaxed.find(item=>item.kind==="core")?.screen??null,layoutHeight:Number((relaxed as typeof relaxed & {layoutHeight?:number}).layoutHeight)||0};
 },[points,size,angle,materialPlacements,transportLegPlacements,mode,cataloguePoints,selectedOperationId]);
 const projected=projectedLayout.operations;
 const projectedMaterials=projectedLayout.materials;
 const projectedTransports=projectedLayout.transports;
 const projectedTransportLegs=projectedLayout.transportLegs;
 const projectedCore=projectedLayout.center;
 const projectedEdges=useMemo(()=>{
  const w=size.w,h=size.h,proj=perspective(.74,w/Math.max(1,h),.1,30),rot=rotation(-.24,angle),view=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,-4.15,1],m=matMul(proj,matMul(view,rot));
  const positions=new Map(projected.map(item=>[item.op.id,item.screen]));
  // Keep hidden branch-origin anchors only when they have no visible label card.
  for(const anchor of anchorPoints){
   const screen=project(anchor.point,m,w,h);
   if(screen&&!positions.has(anchor.anchor.operation.id))positions.set(anchor.anchor.operation.id,screen);
  }
  const materialPosition=new Map(projectedMaterials.map(item=>[item.id,item.screen]));
  const transportPosition=new Map(projectedTransports.map(item=>[item.id,item.screen]));
  const transportLegPosition=new Map(projectedTransportLegs.map(item=>[item.id,item.screen]));
  const nodeBounds=new Map<string,{width:number;height:number}>();
  const addBounds=(id:string,kind:"operation"|"material"|"transport"|"transportLeg")=>{
   const bounds=processSceneLabelBounds(kind,size.vw,mode==="factory");
   nodeBounds.set(id,{width:bounds.width,height:bounds.height});
  };
  projected.forEach(item=>addBounds(item.op.id,"operation"));
  projectedMaterials.forEach(item=>{addBounds(item.id,"material");addBounds("__material__"+item.id,"material");});
  projectedTransports.forEach(item=>{addBounds(item.id,"transport");addBounds("__transport__"+item.id,"transport");});
  projectedTransportLegs.forEach(item=>{addBounds(item.id,"transportLeg");addBounds("__transport_leg__"+item.id,"transportLeg");});
  const result:any[]=[];
  const add=(key:string,fromId:string,toId:string,fromName:string,toName:string,from:ProjectedPoint|undefined|null,to:ProjectedPoint|undefined|null,relation:string)=>{
   const clipped=clipProcessSceneEdge(from,to,nodeBounds.get(fromId),nodeBounds.get(toId));
   if(!clipped)return;
   result.push({key,fromId,toId,from:fromName,to:toName,...clipped,relation});
  };
  const routeEdges=edges.length?edges:points.slice(0,-1).map((item,i)=>({from:item.op,to:points[i+1].op,relation:"main",color:getRelationshipConnectorStyle("main").color}));
  const replaced=new Set([
   ...materialPlacements.filter(item=>item.fromOperation&&item.toOperation).map(item=>item.fromOperation!.id+"->"+item.toOperation!.id),
   ...transportLegPlacements.filter(item=>item.fromOperation&&item.toOperation).map(item=>item.fromOperation!.id+"->"+item.toOperation!.id)
  ]);
  routeEdges.forEach(edge=>{if(replaced.has(edge.from.id+"->"+edge.to.id))return;add("op-"+edge.from.id+"-"+edge.to.id,edge.from.id,edge.to.id,edge.from.name,edge.to.name,positions.get(edge.from.id),positions.get(edge.to.id),edge.relation);});
  materialPlacements.forEach(item=>{
   const mat=materialPosition.get(item.route.id),trans=transportPosition.get(item.route.id);
   const from=item.fromOperation?positions.get(item.fromOperation.id):undefined;
   const to=item.toOperation?positions.get(item.toOperation.id):undefined;
   const explicitMaterialLegs=transportLegPlacements.filter(leg=>leg.leg.materialEntryId===item.route.id);
   const lineMaterials=materialPlacements.filter(candidate=>candidate.route.poLineId===item.route.poLineId).slice().sort((a,b)=>a.index-b.index);
   const isFirstMaterialForLine=lineMaterials[0]?.route.id===item.route.id;
   const routeStartLegs=explicitMaterialLegs.length||!isFirstMaterialForLine?[]:transportLegPlacements.filter(leg=>leg.leg.poLineId===item.route.poLineId&&leg.leg.placement==="start"&&!leg.leg.anchorOperationId&&!leg.leg.materialEntryId);
   const legsForMaterial=explicitMaterialLegs.length?explicitMaterialLegs:routeStartLegs;
   const exit=trans||mat;
   if(from&&mat)add("material-in-"+item.route.id,item.fromOperation!.id,"__material__"+item.route.id,item.fromOperation!.name,"Material · "+item.route.materialLabel,from,mat,"material");
   if(mat&&trans)add("material-transport-"+item.route.id,"__material__"+item.route.id,"__transport__"+item.route.id,"Material · "+item.route.materialLabel,"Transport · "+item.route.transporter,mat,trans,"material");
   if(exit&&legsForMaterial.length)legsForMaterial.forEach(leg=>{
    const node=transportLegPosition.get(leg.leg.id);
    if(node)add("material-start-transport-"+item.route.id+"-"+leg.leg.id,trans?"__transport__"+item.route.id:"__material__"+item.route.id,"__transport_leg__"+leg.leg.id,"Material · "+item.route.materialLabel,"Transport · "+leg.leg.fromLocation+" → "+leg.leg.toLocation,exit,node,"material");
   });
   else if(exit&&to&&!trans&&!explicitMaterialLegs.length)add("material-process-"+item.route.id,trans?"__transport__"+item.route.id:"__material__"+item.route.id,item.toOperation!.id,"Material · "+item.route.materialLabel,item.toOperation!.name,exit,to,"material");
   else if(trans&&to&&!legsForMaterial.length&&!explicitMaterialLegs.length)add("transport-process-"+item.route.id,"__transport__"+item.route.id,item.toOperation!.id,"Transport · "+item.route.transporter,item.toOperation!.name,trans,to,"material");
  });
  transportLegPlacements.forEach(item=>{
   const node=transportLegPosition.get(item.leg.id);
   const relation=item.leg.relation;
   if(!node)return;
   // One vehicle marker is shared by every saved pickup and delivery endpoint.
   item.fromOperations.forEach(source=>{
    const from=positions.get(source.id);
    if(from)add("operation-transport-"+item.leg.id+"-"+source.id,source.id,"__transport_leg__"+item.leg.id,source.name,"Transport pickup · "+item.leg.fromLocation+" → "+item.leg.toLocation,from,node,relation);
   });
   item.sourceMaterialPlacements.forEach(sourceMaterial=>{
    const materialId=sourceMaterial.route.id;
    const from=transportPosition.get(materialId)||materialPosition.get(materialId);
    if(from)add("material-transport-leg-"+item.leg.id+"-"+materialId,"__material__"+materialId,"__transport_leg__"+item.leg.id,"Material · "+sourceMaterial.route.materialLabel,"Transport pickup · "+item.leg.fromLocation+" → "+item.leg.toLocation,from,node,relation);
   });
   // Preserve the legacy start-of-route fallback when older records have no explicit source IDs.
   if(!item.fromOperations.length&&!item.sourceMaterialPlacements.length){
    const materialSource=item.leg.materialEntryId?materialPlacements.find(row=>row.route.id===item.leg.materialEntryId):
      item.leg.placement==="start"&&!item.leg.anchorOperationId?materialPlacements.filter(row=>!item.leg.poLineId||row.route.poLineId===item.leg.poLineId).slice().sort((a,b)=>a.index-b.index)[0]:undefined;
    if(materialSource){
     const materialId=materialSource.route.id;
     const from=transportPosition.get(materialId)||materialPosition.get(materialId);
     if(from)add("material-transport-leg-"+item.leg.id+"-"+materialId,"__material__"+materialId,"__transport_leg__"+item.leg.id,"Material · "+materialSource.route.materialLabel,"Transport pickup · "+item.leg.fromLocation+" → "+item.leg.toLocation,from,node,relation);
    }
   }
   item.toOperations.forEach(target=>{
    const to=positions.get(target.id);
    if(node&&to)add("transport-operation-"+item.leg.id+"-"+target.id,"__transport_leg__"+item.leg.id,target.id,"Transport · "+item.leg.fromLocation+" → "+item.leg.toLocation,"Delivery · "+target.name,node,to,relation);
   });
  });
  return result;
 },[projected,projectedMaterials,projectedTransports,projectedTransportLegs,materialPlacements,transportLegPlacements,edges,points,anchorPoints,size,angle]);
 const projectedGanttTicks=useMemo(()=>{if(mode!=="gantt")return[];const domain=ganttDomain(geometryRows,ganttScale);if(!domain.hasEvents)return[];const w=size.w,h=size.h,proj=perspective(.74,w/Math.max(1,h),.1,30),rot=rotation(-.24,angle),view=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,-4.15,1],m=matMul(proj,matMul(view,rot));return domain.ticks.map(value=>{const x=((value-domain.minimum)/Math.max(1,domain.maximum-domain.minimum))*2.35-1.175;const screen=project({x,y:-1.08,z:-.09},m,w,h);const date=new Date(value);const label=date.toLocaleDateString("en-IN",ganttScale==="month"?{month:"short",year:"2-digit"}:{day:"2-digit",month:"short"});return screen?{key:String(value),x:screen.x,label}:null;}).filter(Boolean);},[mode,geometryRows,ganttScale,size,angle]);
 const projectedCatalogue=projectedLayout.catalogues;
  const ganttStatus=useMemo(()=>{if(mode!=="gantt")return "";const domain=ganttDomain(geometryRows,ganttScale);const unscheduled=geometryRows.filter(op=>!(timestamp(op.plannedStart)??timestamp(op.actualStart))&&!(timestamp(op.plannedEnd)??timestamp(op.actualEnd))).length;const incomplete=geometryRows.filter(op=>!(timestamp(op.plannedStart)??timestamp(op.actualStart))||!(timestamp(op.plannedEnd)??timestamp(op.actualEnd))).length;return !domain.hasEvents?"NO SCHEDULE DATES · "+unscheduled+" UNSCHEDULED":incomplete?"INCOMPLETE SCHEDULE · "+incomplete+" OPERATION(S)":"";},[mode,geometryRows,ganttScale]);
 const projectedLabelExtents=[
  ...projectedLayout.operations.map(item=>({kind:"operation" as const,screen:item.screen})),
  ...projectedLayout.materials.map(item=>({kind:"material" as const,screen:item.screen})),
  ...projectedLayout.transports.map(item=>({kind:"transport" as const,screen:item.screen})),
  ...projectedLayout.transportLegs.map(item=>({kind:"transportLeg" as const,screen:item.screen})),
  ...projectedLayout.catalogues.map(item=>({kind:"catalogue" as const,screen:item.screen})),
  ...(projectedLayout.center?[{kind:"core" as const,screen:projectedLayout.center}]:[])
 ];
 const projectedLabelBottom=projectedLabelExtents.reduce((bottom,item)=>{
  const bounds=processSceneLabelBounds(item.kind,size.vw,mode==="factory");
  return Math.max(bottom,item.screen.y+bounds.height*(item.screen.scale??1)/2+42);
 },size.h);
 const sceneLayoutHeight=Math.max(size.h,projectedLayout.layoutHeight||0,Math.ceil(projectedLabelBottom));
 return <div ref={scene} className={"ax-full3d-scene"+(mode==="factory"?" is-factory-floor":"")} style={{height:size.h,minHeight:size.h,"--ax-scene-label-content-height":sceneLayoutHeight+"px"} as CSSProperties} data-scene-layout-width={size.w} data-scene-layout-height={size.h} data-scene-label-layout-height={sceneLayoutHeight} onPointerDown={e=>{if(e.pointerType!=="mouse"&&e.target instanceof Element&&e.target.closest(".ax-full3d-label-layer"))return;drag.current={x:e.clientX,y:e.clientY,angle:rotationRef.current};e.currentTarget.setPointerCapture(e.pointerId);setDragging(true);}} onPointerMove={e=>{if(drag.current){rotationRef.current=drag.current.angle+(e.clientX-drag.current.x)*.008;setAngle(rotationRef.current);requestSceneRender.current?.();}}} onPointerUp={()=>{drag.current=null;setDragging(false);}} onPointerCancel={()=>{drag.current=null;setDragging(false);}}>
  <canvas ref={canvas} aria-label={mode==="factory"?"Interactive 3D factory floor with selectable manufacturing machines and workcells":"Interactive WebGL 3D manufacturing process graph"}/>
  <div className="ax-full3d-label-layer" style={{height:size.h,minHeight:0,maxHeight:size.h,overflowY:sceneLayoutHeight>size.h?"auto":"hidden",overflowX:"hidden",pointerEvents:"auto",touchAction:"pan-y",bottom:"auto"}}>
   <div className="ax-full3d-label-content" style={{position:"relative",height:sceneLayoutHeight,minHeight:sceneLayoutHeight,width:"100%"}}> {projectedCore&&mode==="sphere"&&<div className="ax-full3d-core-label" style={{"--ax-scene-left":projectedCore.x+"px","--ax-scene-top":projectedCore.y+"px"} as CSSProperties}><strong>AXIMACH</strong><small>MANUFACTURING FLOW</small></div>}
   {ganttStatus&&<div className="ax-full3d-gantt-status">{ganttStatus}</div>}
   {projectedGanttTicks.map(tick=>tick&&<div key={tick.key} className="ax-full3d-gantt-tick" style={{left:tick.x}}>{tick.label}</div>)}
   {projectedEdges.map(edge=><div key={edge.key} role="button" tabIndex={0} className={"ax-full3d-route-arrow "+edge.relation+" "+(edge.relation==="rework"?"rework":edge.relation==="alternate"?"alternate":edge.relation==="material"?"material":"")+" "+(showArrows?"":" no-arrowhead")} style={{left:edge.x,top:edge.y,width:edge.length,transform:"rotate("+edge.angle+"deg)"}} aria-label={"Follow route from "+edge.from+" to "+edge.to} title={"Route: "+edge.from+" → "+edge.to} onPointerDown={event=>event.stopPropagation()} onClick={event=>{event.stopPropagation();if(edge.toId)onArrowSelect?.(edge.toId);}} onKeyDown={event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();if(edge.toId)onArrowSelect?.(edge.toId);}}}><span>{edge.from} → {edge.to}</span></div>)}
   {projectedMaterials.map((item,index)=>{const route=materialRoutes.find(row=>row.id===item.id);if(!route)return null;return <div key={"material-card-"+item.id} className="ax-full3d-label ax-full3d-material-label" style={{"--ax-scene-left":item.screen.x+"px","--ax-scene-top":item.screen.y+"px","--ax-scene-scale":String(item.screen.scale??1)} as CSSProperties} onPointerDown={event=>event.stopPropagation()}>
     <small>MATERIAL · {index+1}/{materialRoutes.length}</small><strong>{route.materialLabel}</strong><em>{route.partLabel}</em>
     {visibleFields.includes("materialQuantity")&&<small>Qty {route.quantity.toLocaleString("en-IN")} · {route.weightKg.toFixed(2)} kg</small>}
     {visibleFields.includes("materialVendor")&&<small>Supplier · {route.supplier}</small>}
   </div>;})}
   {projectedTransports.map(item=>{const route=materialRoutes.find(row=>row.id===item.id);if(!route)return null;const vehicleTone=vehicleClassFor(route.vehicle);return <button type="button" key={"transport-card-"+item.id} className={"ax-full3d-transport-icon vehicle-"+vehicleTone} style={{"--ax-scene-left":item.screen.x+"px","--ax-scene-top":item.screen.y+"px"} as CSSProperties} onPointerDown={event=>event.stopPropagation()} onClick={event=>{event.stopPropagation();const rect=event.currentTarget.getBoundingClientRect();onSelectMaterialTransport?.(route.id,{x:rect.left,y:rect.top});}} aria-label={"Open inbound material transport popup · "+route.from+" to "+route.to} title={(route.vehicle||"Transport")+" · "+(route.transporter||"Transporter not assigned")}><VehicleTypeIcon vehicleType={route.vehicle} size={17}/></button>;})}
    {projectedTransportLegs.map(item=>{const leg=transportLegs.find(row=>row.id===item.id);if(!leg)return null;const pickupCount=(leg.sourceOperationIds?.length||Number(Boolean(leg.anchorOperationId)))+(leg.sourceMaterialEntryIds?.length||Number(Boolean(leg.materialEntryId)));const dropCount=leg.targetOperationIds?.length||Number(Boolean(leg.targetOperationId));return <button type="button" key={"transport-leg-card-"+item.id} className={"ax-full3d-transport-icon vehicle-"+vehicleClassFor(leg.vehicleType)} style={{"--ax-scene-left":item.screen.x+"px","--ax-scene-top":item.screen.y+"px"} as CSSProperties} onPointerDown={event=>event.stopPropagation()} onClick={event=>{event.stopPropagation();const rect=event.currentTarget.getBoundingClientRect();onSelectTransportLeg?.(leg.id,{x:rect.left,y:rect.top});}} aria-label={"Open transport popup · "+leg.fromLocation+" to "+leg.toLocation+" · "+pickupCount+" pickup(s) · "+dropCount+" drop(s)"} title={[leg.vehicleType||"Transport",leg.vendorName||"Transporter not assigned",(leg.sourceOperationIds||[]).length+" process pickup(s)",(leg.sourceMaterialEntryIds||[]).length+" material pickup(s)",(leg.targetOperationIds||[]).length+" process drop(s)",...(leg.waypoints||[])].filter(Boolean).join(" · ")}><VehicleTypeIcon vehicleType={leg.vehicleType} size={17}/>{(pickupCount>1||dropCount>1)&&<small className="ax-transport-endpoint-count" aria-hidden="true">{pickupCount+"→"+dropCount}</small>}</button>;})}
   {projected.map(({op,screen})=>{
    const zone=mode==="factory"?factoryZones.find(item=>item.representative.id===op.id):undefined;
    const zoneIndex=zone?factoryZones.findIndex(item=>item.id===zone.id)+1:0;
    return screen&&<button key={op.id} type="button"
      className={"ax-full3d-label"+(zone?" ax-full3d-factory-marker ax-full3d-factory-zone-marker":"")+(zone?.operations.some(operation=>operation.id===selectedOperationId)?" selected":"")}
      style={{"--ax-scene-left":screen.x+"px","--ax-scene-top":screen.y+"px","--ax-scene-scale":String(screen.scale??1),"--process-accent":resolveProcessColor({category:op.category,processType:op.name,processColor:op.processColor})} as CSSProperties}
      onPointerDown={event=>event.stopPropagation()}
      onClick={()=>{onSelectOperation(op.id);onExpandOperation?.(op.id);}}
      aria-controls="process-orbit-selected-details"
      aria-expanded={zone ? zone.operations.some(operation=>operation.id===selectedOperationId) : expandedOperationId===op.id}
      aria-label={zone?"Open "+zone.label+" workcell · "+zone.operations.length+" saved operations":"Open details for "+op.name+" · "+operationCode(op)}
      title={zone?zone.label+" · "+zone.operations.length+" operations · "+operationCode(op):operationCode(op)+" · "+op.name}>
      {zone ? <span className="ax-full3d-factory-marker-number">{String(zoneIndex).padStart(2,"0")}</span> : <>
        <small>{operationCode(op)}</small><strong>{op.name}</strong>
        <em>{visibleFields.includes("status")?op.status:"Process step"} · Qty {op.quantity.toLocaleString("en-IN")} {quantityUnit}</em>
        {visibleFields.includes("category")&&<small>{op.category||"Category not set"}</small>}
      </>}
    </button>;
   })}
   {projectedCatalogue.map(({definition,screen},index)=>screen&&<button key={definition.id} type="button" className="ax-full3d-label ax-full3d-catalogue-label" style={{"--ax-scene-left":screen.x+"px","--ax-scene-top":screen.y+"px","--ax-scene-scale":String(screen.scale??1)} as CSSProperties} onPointerDown={e=>e.stopPropagation()} onClick={()=>onAddCatalogue?.(definition.id)} disabled={!onAddCatalogue} aria-label={"Add "+definition.processType+" to this PO line"}><small>LIB-{String(index+1).padStart(2,"0")}</small><strong>{definition.processType}</strong><em>{definition.category} · ADD STAGE</em></button>)}
   </div>
  </div>
  <div className="ax-full3d-controls"><span>{dragging?"DRAGGING · TRUE 3D VIEW":mode.toUpperCase()+" · WEBGL 3D · "+(autoRotate?"AUTO ROTATING":"ROTATION PAUSED")}</span></div>
 </div>;
}