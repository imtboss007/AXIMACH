import type { CSSProperties } from "react";
import { X, CalendarClock, Phone, Mail, MessageCircle, Building2, Route, ReceiptText, BadgeCheck } from "lucide-react";
import { VehicleIcon as VehicleTypeIcon, getVehicleVisual } from "./TransportVehicle";
import type { ComponentTransportLegRecord, MaterialCostEntryRecord, TransportRouteRecord, VendorRecord, VendorTransportRoute } from "./manufacturingData";

type Props={
  anchor?:{x:number;y:number};
  materialEntry?:MaterialCostEntryRecord;
  sourceMaterialEntries?:MaterialCostEntryRecord[];
  fromOperationName?:string;
  toOperationName?:string;
  sourceOperationNames?:string[];
  targetOperationNames?:string[];
  stopVendorNames?:Record<string,string>;
  stopOperationNames?:Record<string,string>;
  leg:ComponentTransportLegRecord;
  vendor?:VendorRecord;
  directoryRoute?:TransportRouteRecord;
  legacyVendorRoute?:VendorTransportRoute;
  onClose:()=>void;
  onOpenDirectory?:()=>void;
};
const vehicleClass=(value:string)=>getVehicleVisual(value).className;
const displayDate=(value?:string)=>value?new Date(value).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"}):"Not recorded";
const amount=(value:number)=>"₹"+Number(value||0).toLocaleString("en-IN",{maximumFractionDigits:2});
export default function TransportRecordInspector({leg,vendor,directoryRoute,legacyVendorRoute,onClose,onOpenDirectory,anchor,materialEntry,sourceMaterialEntries,fromOperationName,toOperationName,sourceOperationNames,targetOperationNames,stopVendorNames,stopOperationNames}:Props){
 const vehicle=vehicleClass(leg.vehicleType);
 const route=directoryRoute||legacyVendorRoute;
 const routeStatus=directoryRoute?(directoryRoute.active?"Active":"Inactive"):"Vendor route";
 const directoryAmount=directoryRoute?.fixedAmount??legacyVendorRoute?.fixedCost??leg.fixedAmount;
 return <div className="ax-transport-inspector-backdrop ax-transport-popover-backdrop" style={{"--ax-transport-popup-x":(anchor?.x??8)+"px","--ax-transport-popup-y":(anchor?.y??8)+"px"} as CSSProperties} role="presentation" onClick={onClose}>
  <section className={"ax-transport-inspector ax-transport-popover vehicle-"+vehicle} role="dialog" aria-modal="true" aria-label="Transport and directory record details" onClick={event=>event.stopPropagation()}>
   <header className="ax-transport-inspector-head">
    <div className="ax-transport-vehicle-identity">
     <span className={"ax-transport-vehicle-icon vehicle-"+vehicle}><VehicleTypeIcon vehicleType={leg.vehicleType} size={22}/></span>
     <div><small>AXIMACH · TRANSPORT RECORD</small><h2>{leg.vehicleType||"Vehicle not specified"}</h2><p>{vendor?.company||"Transporter not assigned"} · {leg.tripDirection}</p></div>
    </div>
    <button type="button" className="ax-transport-inspector-close" onClick={onClose} aria-label="Close transport details"><X size={20}/></button>
   </header>
   <div className="ax-transport-inspector-grid">
    <div className="ax-transport-info-card ax-transport-wide"><small><Route size={13}/> TRANSPORT ROUTE</small><strong>{[leg.fromLocation||"Origin not recorded",...(leg.waypoints||[]),leg.toLocation||"Destination not recorded"].join(" → ")}</strong><p>{leg.placement||"after"} process · {leg.tripCount} trip(s) · {leg.completedTrips||0} completed · {(leg.waypoints||[]).length} intermediate stop(s)</p></div>
    <div className="ax-transport-info-card"><small><ReceiptText size={13}/> COST PER TRIP</small><strong>{amount(leg.fixedAmount)}</strong></div>
    <div className="ax-transport-info-card"><small><ReceiptText size={13}/> TOTAL TRANSPORT COST</small><strong>{amount(leg.fixedAmount*leg.tripCount)}</strong></div>
    <div className="ax-transport-info-card"><small><BadgeCheck size={13}/> EXECUTION STATUS</small><strong>{leg.status||"Planned"}</strong></div>
    <div className="ax-transport-info-card"><small><CalendarClock size={13}/> SCHEDULE</small><strong>Pickup · {displayDate(leg.pickupAt)}</strong><strong>Delivery · {displayDate(leg.deliveryAt)}</strong></div>
    <div className="ax-transport-info-card ax-transport-wide"><small><Building2 size={13}/> TRANSPORT DIRECTORY ROUTE</small><strong>{route?route.fromLocation+" → "+route.toLocation:"No linked directory route found"}</strong><p>{route?.vehicleType||leg.vehicleType} · {route?.tripDirection||leg.tripDirection} · {route?amount(directoryAmount):amount(leg.fixedAmount)} · {routeStatus}</p><p>{route?.notes||"No directory route notes recorded."}</p></div>
    <div className="ax-transport-info-card ax-transport-wide"><small><Building2 size={13}/> TRANSPORTER / VENDOR DIRECTORY PROFILE</small><strong>{vendor?.company||"Transporter not assigned"}</strong><p>{[vendor?.contact,vendor?.role].filter(Boolean).join(" · ")||"No contact person recorded"}</p><p>{vendor?.address||"Address not recorded"}</p><div className="ax-transport-contact-links">
      {vendor?.phone&&<a href={"tel:"+vendor.phone}><Phone size={14}/>{vendor.phone}</a>}
      {vendor?.whatsappNumber&&<a href={"https://wa.me/"+vendor.whatsappNumber.replace(/[^0-9]/g,"")} target="_blank" rel="noreferrer"><MessageCircle size={14}/>WhatsApp {vendor.whatsappNumber}</a>}
      {vendor?.email&&<a href={"mailto:"+vendor.email}><Mail size={14}/>{vendor.email}</a>}
     </div><p>Vendor status: {vendor?.status||"Not recorded"}</p><p>Vendor notes: {vendor?.notes||"No vendor notes recorded."}</p></div>
    {leg.stops?.length ? <div className="ax-transport-info-card ax-transport-wide"><small>INDIVIDUAL STOPS · PAYLOAD &amp; HANDOVER</small>{leg.stops.slice().sort((a,b)=>a.sequence-b.sequence).map(stop=><div key={stop.id} className="ax-transport-stop-detail"><strong>{stop.sequence}. {stop.action} · {stop.location}</strong><p>{stop.vendorId ? "Vendor "+(stopVendorNames?.[String(stop.vendorId)]||stop.vendorId)+" · " : ""}{stop.operationId ? "Process "+(stopOperationNames?.[String(stop.operationId)]||stop.operationId)+" · " : ""}{stop.status}{stop.actualAt ? " · "+displayDate(stop.actualAt) : ""}{stop.handoverReference ? " · Ref "+stop.handoverReference : ""}</p>{stop.items.map(item=><p key={item.id}>{item.referenceLabel || item.materialEntryId || item.componentPartId || "Payload"} · Planned {item.quantity} {item.unit}{item.handedOverQuantity!==undefined ? " · Handed over "+item.handedOverQuantity : ""}{item.receivedQuantity!==undefined ? " · Received "+item.receivedQuantity : ""}{item.rejectedQuantity!==undefined ? " · Rejected "+item.rejectedQuantity : ""}{item.handedOverQuantity!==undefined&&item.quantity>item.handedOverQuantity ? " · Not handed over "+(item.quantity-item.handedOverQuantity)+" "+item.unit : ""}{item.handedOverQuantity!==undefined&&item.handedOverQuantity>(item.receivedQuantity||0)+(item.rejectedQuantity||0) ? " · Unreconciled "+(item.handedOverQuantity-(item.receivedQuantity||0)-(item.rejectedQuantity||0))+" "+item.unit : ""}{item.notes ? " · "+item.notes : ""}</p>)}{stop.notes&&<p>{stop.notes}</p>}</div>)}</div> : null}
    <div className="ax-transport-info-card ax-transport-wide"><small>LINKED MATERIAL / PROCESS HAND-OFF</small><strong>{sourceMaterialEntries?.length?sourceMaterialEntries.map(entry=>[entry.partNumber||entry.partName||"Material",entry.materialName,entry.materialGrade].filter(Boolean).join(" · ")).join(" + "):materialEntry?[materialEntry.partNumber||materialEntry.partName||"Material",materialEntry.materialName,materialEntry.materialGrade].filter(Boolean).join(" · "):(sourceOperationNames?.length?sourceOperationNames.join(" + "):fromOperationName||leg.anchorOperationId||"Material / process source")} → {targetOperationNames?.length?targetOperationNames.join(" + "):toOperationName||leg.targetOperationId||"Destination not linked"}</strong>{sourceMaterialEntries?.length?sourceMaterialEntries.map(entry=><p key={entry.id}>{entry.partNumber||entry.partName||"Part"} · {entry.materialName} {entry.materialGrade} · {entry.quantity} pcs · {Number(entry.totalWeightKg||0).toFixed(3)} kg · Allocation {entry.id}</p>):materialEntry&&<p>{materialEntry.quantity} pcs · {Number(materialEntry.totalWeightKg||0).toFixed(3)} kg · {materialEntry.shapeType} · Material allocation {materialEntry.id}</p>}<p>PO line: {leg.poLineId} · Transport leg: {leg.id}</p><p>Transport leg notes: {leg.notes||"No transport leg notes recorded."}</p></div>
   </div>
   <footer className="ax-transport-inspector-actions"><small>Source-linked details · opening the directory will preserve the selected PO-line context</small>{onOpenDirectory&&<button type="button" className="button-quiet" onClick={onOpenDirectory}>Open Transport Directory</button>}</footer>
  </section>
 </div>;
}
