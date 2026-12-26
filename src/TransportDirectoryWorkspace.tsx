import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Edit3, MapPin, Plus, Search, ShieldCheck, Truck, Users, X } from "lucide-react";
import { activeRows, makeId, nowIso, useManufacturingData, type TransportRouteRecord, type TransportTripDirection } from "./manufacturingData";
import SearchablePicker from "./SearchablePicker";
import SearchableMultiSelect from "./SearchableMultiSelect";
import VehicleTypePicker from "./VehicleTypePicker";
import { VehicleBadge, VEHICLE_TYPES } from "./TransportVehicle";
import TransportRoutingDemo from "./TransportRoutingDemo";

type NavigationContext = { companyId?:string; poId?:string; poLineId?:string; componentId?:string; operationId?:string; vendorId?:string; routeId?:string };
type Props = { onBack: () => void; onNotice: (value: string) => void; notice: string; onSelectModule: (id: string, context?: NavigationContext) => void; onOpenContact360?: (vendorId: string) => void; initialContext?:NavigationContext };

const money = (value: number) => "₹" + (Number(value) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const tripDirectionOptions=[
  {id:"One-way",label:"One-way · direct journey"},
  {id:"Two-way",label:"Two-way · return trip"},
  {id:"Multi-stop",label:"Multi-stop · multiple pickups / drops"}
];
const normalizeWaypoints=(value:string)=>[...new Map(value.split(/\r?\n/).map(item=>item.trim()).filter(Boolean).map(item=>[item.toLocaleLowerCase(),item])).values()];

export default function TransportDirectoryWorkspace({ onBack, onNotice, notice, onSelectModule, onOpenContact360, initialContext }: Props) {
  const { data, update, syncStatus } = useManufacturingData();
  const routes = activeRows(data.transportRoutes || []);
  const vendors = activeRows(data.vendors);
  const transportLegs = activeRows(data.transportLegs || []);
  const materialEntries = activeRows(data.materialCostEntries || []);
  const vehicleOptions = [...new Set([...VEHICLE_TYPES, ...routes.map(route => route.vehicleType).filter(Boolean)])];
  const fromLocationOptions=[...new Set(routes.map(route=>route.fromLocation).filter(Boolean))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
  const toLocationOptions=[...new Set(routes.map(route=>route.toLocation).filter(Boolean))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
  const [search, setSearch] = useState("");
  const [selectedVehicles, setSelectedVehicles] = useState<string[]>([]);
  const [selectedDirections, setSelectedDirections] = useState<string[]>([]);
  const [selectedVendors, setSelectedVendors] = useState<string[]>([]);
  const [selectedFromLocations,setSelectedFromLocations]=useState<string[]>([]);
  const [selectedToLocations,setSelectedToLocations]=useState<string[]>([]);
  const [routeFilterIds, setRouteFilterIds] = useState<string[]>([]);
  const [selectedRouteIds, setSelectedRouteIds] = useState<string[]>([]);
  useEffect(()=>{
    const matches=(record:{companyId?:string;poId?:string;poLineId?:string;componentId?:string;vendorId?:string})=>
      (!initialContext?.companyId||record.companyId===initialContext.companyId)
      &&(!initialContext?.poId||record.poId===initialContext.poId)
      &&(!initialContext?.poLineId||record.poLineId===initialContext.poLineId)
      &&(!initialContext?.componentId||record.componentId===initialContext.componentId);
    const linkedLegs=transportLegs.filter(matches);
    const linkedMaterials=materialEntries.filter(entry=>matches(entry)&&Boolean(entry.transportVendorId));
    const vendorIds=[...new Set([
      ...(initialContext?.vendorId?[initialContext.vendorId]:[]),
      ...linkedLegs.map(row=>row.vendorId),
      ...linkedMaterials.map(row=>row.transportVendorId)
    ].filter((id):id is string=>Boolean(id)&&vendors.some(vendor=>vendor.id===id)))];
    setSelectedVendors(vendorIds);
    setRouteFilterIds(initialContext?.routeId?[initialContext.routeId]:[]);
    setSearch("");
    setSelectedRouteIds([]);
  },[initialContext?.companyId,initialContext?.poId,initialContext?.poLineId,initialContext?.componentId,initialContext?.vendorId,initialContext?.routeId,data.updatedAt]);
  const [editingId, setEditingId] = useState("");
  const [routeFormOpen,setRouteFormOpen]=useState(false);
  const [vendorId, setVendorId] = useState("");
  const [fromLocation, setFromLocation] = useState("");
  const [toLocation, setToLocation] = useState("");
  const [tripDirection, setTripDirection] = useState<TransportTripDirection>("One-way");
  const [waypointsText,setWaypointsText]=useState("");
  const [vehicleType, setVehicleType] = useState<string>("4-wheeler / Car");
  const [fixedAmount, setFixedAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [showTransportDemo, setShowTransportDemo] = useState(false);
  const filtered = useMemo(() => routes.filter(route => {
    const vendor = vendors.find(row => row.id === route.vendorId);
    const textMatch = [route.fromLocation, route.toLocation, ...(route.waypoints||[]), route.tripDirection, route.vehicleType, route.notes, vendor?.company || "", vendor?.contact || ""]
      .join(" ").toLowerCase().includes(search.trim().toLowerCase());
    return textMatch &&
      (!selectedVehicles.length || selectedVehicles.includes(route.vehicleType)) &&
      (!selectedDirections.length || selectedDirections.includes(route.tripDirection)) &&
      (!selectedVendors.length || selectedVendors.includes(route.vendorId)) &&
      (!selectedFromLocations.length || selectedFromLocations.includes(route.fromLocation)) &&
      (!selectedToLocations.length || selectedToLocations.includes(route.toLocation)) &&
      (!routeFilterIds.length || routeFilterIds.includes(route.id));
  }), [routes, vendors, search, selectedVehicles, selectedDirections, selectedVendors, selectedFromLocations, selectedToLocations, routeFilterIds]);
  const toggleFilter = (value: string, selected: string[], setter: (next: string[]) => void) =>
    setter(selected.includes(value) ? selected.filter(item => item !== value) : [...selected, value]);
  const clearFilters = () => { setSearch(""); setSelectedVehicles([]); setSelectedDirections([]); setSelectedVendors([]); setSelectedFromLocations([]); setSelectedToLocations([]); setRouteFilterIds([]); };
  const selectVisibleRoutes = (checked: boolean) => setSelectedRouteIds(current =>
    checked ? [...new Set([...current, ...filtered.map(route => route.id)])] : current.filter(id => !filtered.some(route => route.id === id))
  );
  const archiveSelectedRoutes = () => {
    const ids = new Set(selectedRouteIds.filter(id => routes.some(route => route.id === id)));
    if (!ids.size) { onNotice("Select one or more transport routes first."); return; }
    if (!window.confirm("Archive " + ids.size + " selected transport route(s)? Existing component transport entries and saved rate snapshots remain unchanged.")) return;
    const stamp = nowIso();
    update(current => ({ ...current, transportRoutes: current.transportRoutes.map(route => ids.has(route.id) ? { ...route, active: false, deletedAt: stamp, updatedAt: stamp } : route) }));
    setSelectedRouteIds([]);
    onNotice(ids.size + " transport route(s) archived. Existing dispatch and component transport history was retained.");
  };
  const reset = () => { setEditingId(""); setVendorId(""); setFromLocation(""); setToLocation(""); setTripDirection("One-way"); setWaypointsText(""); setVehicleType("4-wheeler / Car"); setFixedAmount(""); setNotes(""); setRouteFormOpen(false); };
  const save = () => {
    if (!vendorId || !fromLocation.trim() || !toLocation.trim() || !vehicleType.trim()) { onNotice("Select a vendor and enter both route locations and a vehicle type."); return; }
    const waypoints=normalizeWaypoints(waypointsText);
    if(tripDirection==="Multi-stop"&&!waypoints.length){onNotice("Add at least one intermediate stop for a Multi-stop route. Enter one location per line.");return;}
    if (!vendors.some(vendor => vendor.id === vendorId)) { onNotice("The selected transport vendor is missing or archived. Choose an active Vendor Directory record."); return; }
    const amount = Number(fixedAmount);
    if (!Number.isFinite(amount) || amount < 0) { onNotice("Enter a valid fixed transport amount in rupees."); return; }
    const stamp = nowIso();
    const old = routes.find(row => row.id === editingId);
    const route: TransportRouteRecord = {
      id: editingId || makeId("transport-route"), vendorId, fromLocation: fromLocation.trim(), toLocation: toLocation.trim(),
      tripDirection, vehicleType: vehicleType.trim(), fixedAmount: amount, waypoints:tripDirection==="Multi-stop"?waypoints:[], currency: "INR", active: true, notes: notes.trim(),
      createdAt: old?.createdAt || stamp, updatedAt: stamp
    };
    update(current => ({ ...current, transportRoutes: [route, ...current.transportRoutes.filter(row => row.id !== route.id)] }));
    reset();
    onNotice(editingId ? "Transport route rate updated. Existing component transport entries retain their saved rate snapshot." : "Transport route and fixed rate saved to the shared Transport Directory.");
  };
  const edit = (route: TransportRouteRecord) => {
    setEditingId(route.id); setVendorId(route.vendorId); setFromLocation(route.fromLocation); setToLocation(route.toLocation);
    setTripDirection(route.tripDirection||"One-way"); setWaypointsText((route.waypoints||[]).join("\n")); setVehicleType(route.vehicleType); setFixedAmount(String(route.fixedAmount || "")); setNotes(route.notes || ""); setRouteFormOpen(true); window.requestAnimationFrame(()=>document.getElementById("transport-route-form")?.scrollIntoView({behavior:"smooth",block:"start"}));
  };
  const archive = (route: TransportRouteRecord) => {
    if (!window.confirm("Archive this transport route? Existing component transport entries and their saved rates will remain unchanged.")) return;
    const stamp = nowIso();
    update(current => ({ ...current, transportRoutes: current.transportRoutes.map(row => row.id === route.id ? { ...row, active: false, deletedAt: stamp, updatedAt: stamp } : row) }));
    onNotice("Transport route archived. Existing component transport history and cost snapshots were retained.");
  };
  return <section className="workspace-page specialized-directory transport-directory-page">
    {notice && <div className="notice-banner"><ShieldCheck size={16}/><span>{notice}</span><button onClick={() => onNotice("")} aria-label="Dismiss notice"><X size={15}/></button></div>}
    <div className="workspace-topline"><button className="back-link" onClick={onBack}><ArrowRight size={15}/> Command centre</button><span className={"demo-pill " + (syncStatus === "synced" ? "scheduler-connected" : "")}><i/> {syncStatus === "synced" ? "SHARED DATA SYNCED" : "TRANSPORT MASTER"}</span><span className="module-number">{routes.length} SAVED ROUTES</span></div>
    <div className="workspace-title-row"><div><div className="eyebrow"><span className="eyebrow-mark"/> SUPPLY NETWORK / RATE MASTER</div><h1>Transport Directory<span>.</span></h1><p>Maintain fixed route rates linked to existing Vendor Directory records. One-way and two-way prices are stored separately by vehicle type.</p></div></div>
    <div className="module-action-bar transport-search-bar">
      <label className="module-record-search"><Search size={16}/><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search route, vendor, vehicle or location…"/></label>
      <span className="module-number">{filtered.length} MATCHING ROUTES</span>
      <button type="button" className="button-primary compact-button" onClick={()=>setRouteFormOpen(value=>!value)} aria-expanded={routeFormOpen} aria-controls="transport-route-form"><Plus size={14}/>{routeFormOpen?"Close route form":"Add route"}</button>
    </div>
    <details className="transport-filter-disclosure" data-testid="transport-filter-disclosure">
      <summary><strong>Filters</strong><span>{selectedVehicles.length+selectedDirections.length+selectedVendors.length+selectedFromLocations.length+selectedToLocations.length+routeFilterIds.length} active · {filtered.length} of {routes.length} routes</span></summary>
      <section className="surface-panel transport-filter-panel">
        <div className="panel-heading"><div><h3>Filter transport routes</h3><p>Combine vehicle, trip pattern, vendor, pickup and delivery locations.</p></div><button type="button" className="button-quiet compact-button" onClick={clearFilters}>Clear filters</button></div>
        <div className="transport-filter-groups ax-search-filter-columns">
          <button type="button" className="button-quiet compact-button" onClick={clearFilters}>All routes</button>
          <SearchableMultiSelect id="transport-filter-vehicle" label="Vehicle type" options={vehicleOptions.map(value=>({id:value,label:value}))} selected={selectedVehicles} onChange={setSelectedVehicles} emptyMeansAll/>
          <SearchableMultiSelect id="transport-filter-direction" label="Trip pattern" options={tripDirectionOptions} selected={selectedDirections} onChange={setSelectedDirections} emptyMeansAll/>
          <SearchableMultiSelect id="transport-filter-vendor" label="Transport vendor" options={vendors.map(vendor=>({id:vendor.id,label:vendor.company+" · "+(vendor.contact||"Contact not set")}))} selected={selectedVendors} onChange={setSelectedVendors} emptyMeansAll/>
          <SearchableMultiSelect id="transport-filter-from" label="From location" options={fromLocationOptions.map(value=>({id:value,label:value}))} selected={selectedFromLocations} onChange={setSelectedFromLocations} emptyMeansAll/>
          <SearchableMultiSelect id="transport-filter-to" label="To location" options={toLocationOptions.map(value=>({id:value,label:value}))} selected={selectedToLocations} onChange={setSelectedToLocations} emptyMeansAll/>
        </div>
        <p className="transport-filter-result">Showing {filtered.length} of {routes.length} saved routes</p>
      </section>
    </details>
    {routeFormOpen && (
    <section id="transport-route-form" className="surface-panel transport-route-form-panel">
      <div className="panel-heading"><div><h3>{editingId ? "Edit fixed route rate" : "Add transport route"}</h3><p>Save one rate for each route, vehicle and trip pattern. Multi-stop routes can include ordered pickup, drop and transfer locations.</p></div><Truck size={19}/></div>
      <div className="module-form-grid">
        <SearchablePicker id="transport-route-vendor" label="Transport vendor *" value={vendorId} placeholder="Type vendor name or contact…" options={vendors.map(vendor=>({id:vendor.id,label:vendor.company+" · "+(vendor.contact||"Contact not set")}))} onChange={setVendorId}/>
        <label>From location *<input value={fromLocation} onChange={event => setFromLocation(event.target.value)} placeholder="Pickup location"/></label>
        <label>To location *<input value={toLocation} onChange={event => setToLocation(event.target.value)} placeholder="Delivery location"/></label>
        <SearchablePicker id="transport-route-direction" label="Trip pattern *" value={tripDirection} options={tripDirectionOptions} onChange={value=>setTripDirection(value as TransportTripDirection)}/>
        {tripDirection==="Multi-stop"&&<label className="module-form-wide">Intermediate stops *<textarea rows={4} value={waypointsText} onChange={event=>setWaypointsText(event.target.value)} placeholder={"Enter one stop per line, in travel order\nExample: Supplier A\nSubcontractor B\nInspection Hub"}/><small>These stops are saved with this rate and copied into each new component transport leg that uses it.</small></label>}
         <VehicleTypePicker id="transport-route-vehicle" label="Vehicle type *" value={vehicleType} placeholder="Search vehicle class…" options={vehicleOptions} onChange={setVehicleType}/>
        <label>Fixed amount (₹) *<input inputMode="decimal" type="number" min="0" step="0.01" value={fixedAmount} onChange={event => setFixedAmount(event.target.value)} placeholder="Enter agreed route rate"/></label>
        <label className="editor-wide">Notes<input value={notes} onChange={event => setNotes(event.target.value)} placeholder="Validity, loading terms, waiting charges or agreement reference"/></label>
      </div>
      <div className="module-form-actions"><button className="button-primary" onClick={save}><Plus size={14}/>{editingId ? "Save route rate" : "Add route rate"}</button>{editingId && <button className="button-quiet" onClick={reset}>Cancel edit</button>}</div>
    </section>
    )}
    <div className="module-action-bar po-bulk-actions transport-selection-toolbar">
      <label><input type="checkbox" checked={filtered.length>0&&filtered.every(route=>selectedRouteIds.includes(route.id))} onChange={event=>selectVisibleRoutes(event.target.checked)}/> Select visible routes</label>
      <span className="module-number">{selectedRouteIds.filter(id=>routes.some(route=>route.id===id)).length} SELECTED</span>
      <button type="button" className="button-danger compact-button" disabled={!selectedRouteIds.length} onClick={archiveSelectedRoutes}>Archive selected</button>
      <button type="button" className="button-quiet compact-button" disabled={!selectedRouteIds.length} onClick={()=>setSelectedRouteIds([])}>Clear selection</button>
    </div>
    <section className="surface-panel transport-rate-register">
      <div className="panel-heading"><div><div className="eyebrow">SAVED RATE REGISTER</div><h3>Transport routes ({filtered.length})</h3><p>Choose routes from the filtered list. Expand a row only for contact, stops or actions.</p></div></div>
      {filtered.length ? <div className="transport-route-grid transport-route-list">{filtered.map(route=>{
        const vendor=vendors.find(row=>row.id===route.vendorId);
        return <article className="transport-route-card transport-route-compact-card" key={route.id}>
          <div className="transport-route-compact-main">
            <label className="transport-route-select" aria-label={"Select route "+route.fromLocation+" to "+route.toLocation}>
              <input type="checkbox" checked={selectedRouteIds.includes(route.id)} onChange={()=>setSelectedRouteIds(current=>current.includes(route.id)?current.filter(id=>id!==route.id):[...current,route.id])}/>
              <span>Select</span>
            </label>
            <div className="transport-route-path">
              <div><small>FROM</small><strong>{route.fromLocation}</strong></div>
              <span className="transport-route-arrow" aria-hidden="true">→</span>
              <div><small>TO</small><strong>{route.toLocation}</strong></div>
            </div>
            <div className="transport-route-compact-facts">
              <VehicleBadge vehicleType={route.vehicleType}/>
              <span className="transport-route-direction">{route.tripDirection}</span>
              <strong className="transport-route-compact-rate">{money(route.fixedAmount)}</strong>
              <small className="transport-route-compact-vendor">{vendor?.company||"Vendor archived"}</small>
            </div>
          </div>
          <details className="transport-route-details">
            <summary>Contact, stops & actions <span>{vendor?.contact||"Contact not recorded"}</span></summary>
            <div className="transport-route-details-body">
              <div><small>CONTACT PERSON</small><strong>{vendor?.contact||"Not recorded"}</strong><span>{vendor?.phone||vendor?.whatsappNumber||"No phone number"}</span></div>
              {Boolean(route.waypoints?.length)&&<div className="transport-route-stops"><small>{(route.waypoints||[]).length} INTERMEDIATE STOP{(route.waypoints||[]).length===1?"":"S"}</small><span>{(route.waypoints||[]).join(" · ")}</span></div>}
              {route.notes&&<p className="transport-route-notes">{route.notes}</p>}
              <div className="transport-route-actions">
                <button type="button" className="button-quiet compact-button" onClick={()=>edit(route)}><Edit3 size={13}/> Edit rate</button>
                <button type="button" className="button-quiet compact-button" onClick={()=>onSelectModule("vendors",{...initialContext,vendorId:route.vendorId})}><Users size={13}/> Vendor</button>
                {onOpenContact360&&<button type="button" className="button-quiet compact-button" onClick={()=>onOpenContact360(route.vendorId)}><Users size={13}/> Contact 360</button>}
                <button type="button" className="button-danger compact-button" onClick={()=>archive(route)}><X size={13}/> Archive</button>
              </div>
            </div>
          </details>
        </article>;
      })}</div> : <div className="module-empty-state"><MapPin size={24}/><h3>{search?"No matching routes":"No transport routes yet"}</h3><p>Add a route and agreed amount. No vendor, route or rate is fabricated.</p></div>}
    </section>
    <details className="transport-demo-disclosure" onToggle={event=>setShowTransportDemo(event.currentTarget.open)}>
      <summary>Preview multi-route demo</summary>
      {showTransportDemo && <div id="transport-demo-preview"><TransportRoutingDemo onClose={()=>setShowTransportDemo(false)}/></div>}
    </details>
    <div className="module-safety-note"><ShieldCheck size={15}/><span>Transport rates are shared through the existing AXIMACH manufacturing data store. Vendor identity is referenced by vendor ID; this directory does not create duplicate vendors or overwrite Vendor Directory details.</span></div>
  </section>;
}
