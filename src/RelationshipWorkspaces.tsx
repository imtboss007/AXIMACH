import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, Building2, CalendarClock, Mail, MessageCircle, Phone, Plus, Search, ShieldCheck, Trash2, Users, Wrench } from "lucide-react";
import { activeRows, makeId, nowIso, useManufacturingData, type ContactProfileRecord } from "./manufacturingData";
import SearchableMultiSelect from "./SearchableMultiSelect";
import SearchablePicker from "./SearchablePicker";
import { ProcessIcon } from "./IconStudio";
import { getServerAuthMode, readServerSession } from "./serverAuth";

type LinkedNavigationContext={companyId?:string;poId?:string;poLineId?:string;componentId?:string;operationId?:string;vendorId?:string;returnTo?:string};
type Props={onBack:()=>void;onNotice:(value:string)=>void;notice:string;onSelectModule:(id:string,context?:LinkedNavigationContext)=>void};
type ScheduledContact={name:string;phone:string;company:string;vendorId:string;process:string;operationId:string};
type Contact360Props=Props & {initialVendorId?:string;initialCompanyId?:string;initialSearch?:string;onInitialVendorConsumed?:()=>void;onScheduleContact?:(contact:ScheduledContact)=>void};
type ContactRecord=ContactProfileRecord;
type ContactDraft=Omit<ContactRecord,"id"|"createdAt"|"updatedAt">;
const CONTACT_KEY="aximach.contact360.v1";
const blank=():ContactDraft=>({linkedType:"company",linkedId:"",name:"",role:"",group:"",phone:"",whatsapp:"",additionalPhones:[],email:"",address:"",followUpDate:"",history:"",processCategories:[],processTypes:[],processSubcategories:[],processDefinitionIds:[],processSubcategoryIds:[],machineCapabilities:[],materialCapabilities:[]});
function readContacts():ContactRecord[]{try{const value=JSON.parse(localStorage.getItem(CONTACT_KEY)||"[]");return Array.isArray(value)?value as ContactRecord[]:[];}catch{return[];}}

export function Contact360Workspace({onBack,onNotice,notice,onSelectModule,onScheduleContact,initialVendorId,initialCompanyId,initialSearch,onInitialVendorConsumed}:Contact360Props){
 const {data,update,syncStatus}=useManufacturingData();const companies=activeRows(data.companies),customers=activeRows(data.customers||[]),vendors=activeRows(data.vendors);
 const rows=data.contactProfiles||[];const [search,setSearch]=useState("");const [editingId,setEditingId]=useState("");const [showForm,setShowForm]=useState(false);const [draft,setDraft]=useState<ContactDraft>(blank());
 const [typeFilter,setTypeFilter]=useState("All");
 const [roleFilters,setRoleFilters]=useState<string[]>([]);
 const [vendorTypeFilters,setVendorTypeFilters]=useState<string[]>([]);
 const [processFilters,setProcessFilters]=useState<string[]>([]);
 const [machineFilters,setMachineFilters]=useState<string[]>([]);
 const [materialFilters,setMaterialFilters]=useState<string[]>([]);
 const [categoryFilters,setCategoryFilters]=useState<string[]>([]);
 const [subcategoryFilters,setSubcategoryFilters]=useState<string[]>([]);
 const [onlyWhatsApp,setOnlyWhatsApp]=useState(false);
 const [activityEditorId,setActivityEditorId]=useState("");
 const [activityType,setActivityType]=useState("Note");
 const [activityText,setActivityText]=useState("");
 useEffect(()=>{
  const migrate=()=>{
   const session=readServerSession(window.localStorage.getItem("aximach.scheduler.url")||"");
   if(getServerAuthMode()==="users"&&session?.user.role!=="admin")return;
   const legacy=readContacts();if(!legacy.length)return;
   update(current=>{
    const byId=new Map(current.contactProfiles.map(row=>[row.id,row]));let changed=false;
    for(const row of legacy){
     const old=byId.get(row.id);
     if(!old||(Date.parse(row.updatedAt||"")||0)>(Date.parse(old.updatedAt||"")||0)){
      byId.set(row.id,{...row,group:row.group||""});changed=true;
     }
    }
    return changed?{...current,contactProfiles:[...byId.values()]}:current;
   });
  };
  migrate();
  window.addEventListener("aximach-server-session-updated",migrate);
  return()=>window.removeEventListener("aximach-server-session-updated",migrate);
 },[update]);
 useEffect(()=>{if(!initialVendorId)return;setEditingId("");setSearch("");setDraft({...blank(),linkedType:"vendor",linkedId:initialVendorId});setShowForm(true);onInitialVendorConsumed?.();},[initialVendorId]);
 useEffect(()=>{if(!initialCompanyId)return;setEditingId("");setSearch("");setDraft({...blank(),linkedType:"company",linkedId:initialCompanyId});setShowForm(true);},[initialCompanyId]);
 useEffect(()=>{if(initialSearch){setShowForm(false);setSearch(initialSearch);}},[initialSearch]);
 const relatedLabel=(row:ContactRecord)=>row.linkedType==="company"?companies.find(x=>x.id===row.linkedId)?.name||"Company record missing":row.linkedType==="customer"?customers.find(x=>x.id===row.linkedId)?.displayName||customers.find(x=>x.id===row.linkedId)?.legalName||"Customer record missing":row.linkedType==="vendor"?vendors.find(x=>x.id===row.linkedId)?.company||"Vendor record missing":"Unassigned contact";
 const generated=[
  ...companies.filter(c=>Boolean(c.contactPerson?.trim()||c.phone||c.email)).map(c=>({id:"company:"+c.id,linkedId:c.id,name:c.contactPerson?.trim()||c.name,role:"Company contact",group:"",phone:c.phone||"",whatsapp:c.phone||"",additionalPhones:[],email:c.email||"",address:c.address||"",followUpDate:"",history:"",relationship:c.name,source:"Company Directory",linkedType:"company",vendorType:"Company",processes:"",machines:"",materials:"",processCategories:[],processTypes:[],processSubcategories:[],processDefinitionIds:[],processSubcategoryIds:[],machineCapabilities:[],materialCapabilities:[]})),
  ...customers.filter(row=>Boolean(row.primaryContact?.trim()||row.phone||row.email)).map(row=>({id:"customer:"+row.id,linkedId:row.id,name:row.primaryContact?.trim()||row.displayName||row.legalName,role:"Customer contact",group:"",phone:row.phone||"",whatsapp:row.phone||"",additionalPhones:[],email:row.email||"",address:row.shippingAddress||row.billingAddress||"",followUpDate:"",history:"",relationship:row.displayName||row.legalName,source:"Customer Directory",linkedType:"customer",vendorType:"Customer",processes:"",machines:"",materials:"",processCategories:[],processTypes:[],processSubcategories:[],processDefinitionIds:[],processSubcategoryIds:[],machineCapabilities:[],materialCapabilities:[]})),
  ...vendors.map(v=>({id:"vendor:"+v.id,linkedId:v.id,name:v.contact,role:v.role,group:"",phone:v.phone,whatsapp:v.whatsappNumber||v.phone,additionalPhones:v.additionalPhones||[],email:v.email,address:v.address,followUpDate:"",history:"",relationship:v.company,source:"Vendor Directory",linkedType:"vendor",vendorType:v.vendorType||"",processes:v.processes||"",machines:v.machines||"",materials:v.materials||"",processCategories:[],processTypes:[],processSubcategories:[],processDefinitionIds:[],processSubcategoryIds:[],machineCapabilities:[],materialCapabilities:[]}))
 ];
 const processDefinitions=activeRows(data.processDefinitions);
 const stableContactSubcategoryId=(definition:typeof processDefinitions[number],index:number)=>definition.subcategoryIds?.[index]||definition.id+"-subprocess-"+String(index+1).padStart(3,"0");
 const contactProcessDefinitionIds=(row:{processDefinitionIds?:string[];processTypes?:string[];processCategories?:string[]})=>{
  if(Array.isArray(row.processDefinitionIds))return [...new Set(row.processDefinitionIds)];
  const resolved:string[]=[];
  for(const value of row.processTypes||[]){
   const direct=processDefinitions.filter(definition=>definition.id===value);
   if(direct.length===1){resolved.push(direct[0].id);continue;}
   const matches=processDefinitions.filter(definition=>definition.processType===value&&(!(row.processCategories||[]).length||(row.processCategories||[]).includes(definition.category)));
   if(matches.length===1)resolved.push(matches[0].id);
  }
  return [...new Set(resolved)];
 };
 const manual=activeRows(rows);
 const manualIds=new Set(manual.map(row=>row.id));
 type ContactListRow=Omit<ContactRecord,"createdAt"|"updatedAt"> & {createdAt?:string;updatedAt?:string;kind:"master"|"manual";relationship:string;source:string;vendorType:string;processes:string;machines:string;materials:string};
 const contactRows:ContactListRow[]=[
  ...generated.filter(row=>!manualIds.has(row.id)).map(row=>({...row,kind:"master" as const,source:row.source||"Master Directory",linkedType:row.linkedType as ContactRecord["linkedType"]})),
  ...manual.map(row=>{const vendor=row.linkedType==="vendor"?vendors.find(v=>v.id===row.linkedId):undefined;const relationship=row.linkedType==="company"?companies.find(c=>c.id===row.linkedId)?.name||"Company":row.linkedType==="customer"?customers.find(c=>c.id===row.linkedId)?.displayName||customers.find(c=>c.id===row.linkedId)?.legalName||"Customer":row.linkedType==="vendor"?vendor?.company||"Vendor":"Unassigned contact";return {...row,kind:"manual" as const,relationship,source:row.sourceContactId?"WhatsApp / Contact 360":"Contact 360",vendorType:vendor?.vendorType||(row.linkedType==="customer"?"Customer":""),processes:vendor?.processes||"",machines:vendor?.machines||"",materials:vendor?.materials||"",processCategories:row.processCategories||[],processTypes:row.processTypes||[],processSubcategories:row.processSubcategories||[],processDefinitionIds:row.processDefinitionIds,processSubcategoryIds:row.processSubcategoryIds||[],machineCapabilities:row.machineCapabilities||[],materialCapabilities:row.materialCapabilities||[]};})
 ];
 const roleOptions=[...new Set(contactRows.map(row=>row.role).filter(Boolean))].sort();
 const vendorTypeOptions=[...new Set(vendors.map(v=>v.vendorType||"").filter(Boolean))].sort();
 const legacyContactProcessNames=contactRows.flatMap(row=>{
  const linkedNames=processDefinitions.filter(definition=>contactProcessDefinitionIds(row).includes(definition.id)).map(definition=>definition.processType.trim().toLowerCase());
  return (row.processTypes||[]).filter(value=>!linkedNames.includes(value.trim().toLowerCase()));
 });
 const legacyProcessTextValues=[...legacyContactProcessNames,...vendors.flatMap(v=>String(v.processes||"").split(/[,;|]/).map(value=>value.trim()).filter(Boolean))];
 const legacyProcessTextOptions=[...new Set(legacyProcessTextValues.map(value=>value.trim().toLowerCase()).filter(Boolean))].map(normalized=>legacyProcessTextValues.find(value=>value.trim().toLowerCase()===normalized)?.trim()||normalized).sort((a,b)=>a.localeCompare(b));
 const processOptions=[...processDefinitions.map(definition=>({id:"directory:"+definition.id,label:definition.category+" · "+definition.processType})),...legacyProcessTextOptions.map(value=>({id:"text:"+value.trim().toLowerCase(),label:"Legacy / contact text · "+value}))];
 const categoryOptions=[...new Set([...processDefinitions.map(x=>x.category),...contactRows.flatMap(row=>row.processCategories||[])].filter(Boolean))].sort();
 const selectedCapabilityDefinitions=processDefinitions.filter(definition=>(!categoryFilters.length||categoryFilters.includes(definition.category))&&(!processFilters.length||processFilters.includes("directory:"+definition.id)));
 const processSubcategoryFilterOptions=selectedCapabilityDefinitions.flatMap(definition=>(definition.subcategories||[]).map((name,index)=>({
  id:stableContactSubcategoryId(definition,index),
  label:definition.category+" · "+definition.processType+" · "+name
 })));
 const customContactSubcategoryFilterOptions=[...new Set(contactRows.flatMap(row=>row.processSubcategories||[]))].map(name=>({
  id:"contact:"+name.trim().toLowerCase(),label:"Contact capability · "+name
 }));
 const subcategoryOptions=[...new Map([...processSubcategoryFilterOptions,...customContactSubcategoryFilterOptions].map(option=>[option.id,option])).values()].sort((a,b)=>a.label.localeCompare(b.label));
 const machineOptions=[...new Set([...vendors.flatMap(v=>v.machines.split(/[,;|]/).map(x=>x.trim()).filter(Boolean)),...contactRows.flatMap(row=>row.machineCapabilities||[])])].sort();
 const materialOptions=[...new Set([...vendors.flatMap(v=>v.materials.split(/[,;|]/).map(x=>x.trim()).filter(Boolean)),...contactRows.flatMap(row=>row.materialCapabilities||[])])].sort();

 const filtered=useMemo(()=>contactRows.filter(row=>{
  const text=[row.name,row.role,row.group,row.phone,(row.additionalPhones||[]).join(" "),row.whatsapp,row.email,row.address,row.relationship,row.source,row.vendorType,row.processes,row.machines,row.materials,(row.processCategories||[]).join(" "),(row.processTypes||[]).join(" "),(row.processSubcategories||[]).join(" "),(row.machineCapabilities||[]).join(" "),(row.materialCapabilities||[]).join(" ")].join(" ").toLowerCase();
  const vendorId=row.linkedType==="vendor"?(row.linkedId||String(row.id).replace(/^vendor:/,"")):"";
  const capabilityRows=processDefinitions.filter(definition=>(definition.vendorIds||[]).includes(vendorId));
  const contactDefinitionIds=contactProcessDefinitionIds(row);
  const linkedDefinitionIds=[...new Set([...capabilityRows.map(definition=>definition.id),...contactDefinitionIds])];
  const contactDefinitionCategories=contactDefinitionIds.map(id=>processDefinitions.find(definition=>definition.id===id)?.category||"");
  const rowCategories=[...capabilityRows.map(definition=>definition.category),...contactDefinitionCategories,...(row.processCategories||[])].join(" ").toLowerCase();
  const capabilitySubcategoryIds=capabilityRows.flatMap(definition=>(definition.subcategories||[]).map((_,index)=>stableContactSubcategoryId(definition,index)));
  const contactSubcategoryIds:string[]=row.processSubcategoryIds||[];
  const customContactSubcategoryIds=(row.processSubcategories||[]).map(name=>"contact:"+name.trim().toLowerCase());
  const subcategoryMatch=!subcategoryFilters.length||subcategoryFilters.some(id=>capabilitySubcategoryIds.includes(id)||contactSubcategoryIds.includes(id)||customContactSubcategoryIds.includes(id));
  const contactDefinitionNames=processDefinitions.filter(definition=>contactDefinitionIds.includes(definition.id)).map(definition=>definition.processType.trim().toLowerCase());
  const legacyProcessNames=[...(row.processTypes||[]).filter(value=>!contactDefinitionNames.includes(value.trim().toLowerCase())),...String(row.processes||"").split(/[,;|]/).map(value=>value.trim()).filter(Boolean)].map(value=>value.toLowerCase());
  const processMatch=!processFilters.length||processFilters.some(value=>value.startsWith("directory:")?linkedDefinitionIds.includes(value.slice(10)):value.startsWith("text:")&&legacyProcessNames.includes(value.slice(5)));
  const containsAny=(values:string[],source:string)=>!values.length||values.some(value=>source.toLowerCase().includes(value.toLowerCase()));
  return text.includes(search.toLowerCase().trim())
   &&(typeFilter==="All"||row.linkedType===typeFilter.toLowerCase())
   &&(!roleFilters.length||roleFilters.includes(row.role))
   &&(!vendorTypeFilters.length||vendorTypeFilters.includes(row.vendorType))
   &&containsAny(categoryFilters,rowCategories)
   &&processMatch
   &&subcategoryMatch
   &&containsAny(machineFilters,row.machines+" "+(row.machineCapabilities||[]).join(" "))
   &&containsAny(materialFilters,row.materials+" "+(row.materialCapabilities||[]).join(" "))
   &&(!onlyWhatsApp||(()=>{const digits=String(row.whatsapp||row.phone||"").replace(/\D/g,"");return digits.length>=8&&digits.length<=15;})());
 }),[contactRows,search,typeFilter,roleFilters,vendorTypeFilters,categoryFilters,processFilters,subcategoryFilters,machineFilters,materialFilters,onlyWhatsApp]);
 const beginNew=()=>{setEditingId("");setDraft(blank());setShowForm(true);};
 const edit=(row:ContactRecord)=>{setEditingId(row.id);setDraft({linkedType:row.linkedType,linkedId:row.linkedId,name:row.name,role:row.role,group:row.group||"",phone:row.phone,whatsapp:row.whatsapp,additionalPhones:row.additionalPhones||[],email:row.email,address:row.address,followUpDate:row.followUpDate,history:row.history,processCategories:row.processCategories||[],processTypes:row.processTypes||[],processSubcategories:row.processSubcategories||[],processDefinitionIds:contactProcessDefinitionIds(row),processSubcategoryIds:row.processSubcategoryIds||[],machineCapabilities:row.machineCapabilities||[],materialCapabilities:row.materialCapabilities||[],sourceContactId:row.sourceContactId,whatsappSyncedAt:row.whatsappSyncedAt});setShowForm(true);};
 const editMaster=(row:typeof contactRows[number])=>{setEditingId(row.id);setDraft({linkedType:row.linkedType as ContactProfileRecord["linkedType"],linkedId:row.linkedId,name:row.name,role:row.role||"",group:row.group||"",phone:row.phone||"",whatsapp:row.whatsapp||"",additionalPhones:row.additionalPhones||[],email:row.email||"",address:row.address||"",followUpDate:"",history:"",processCategories:row.processCategories||[],processTypes:row.processTypes||[],processSubcategories:row.processSubcategories||[],processDefinitionIds:row.processDefinitionIds||[],processSubcategoryIds:row.processSubcategoryIds||[],machineCapabilities:row.machineCapabilities||[],materialCapabilities:row.materialCapabilities||[],sourceContactId:row.sourceContactId,whatsappSyncedAt:row.whatsappSyncedAt});setShowForm(true);};
 const save=()=>{
  const name=draft.name.trim();
  if(!name){onNotice("Enter the contact person's name.");return;}
  const linkedType=draft.linkedType;
  const linkedRecords=linkedType==="company"?companies:linkedType==="customer"?customers:linkedType==="vendor"?vendors:[];
  if(linkedType!=="unassigned"&&(!draft.linkedId||!linkedRecords.some(row=>row.id===draft.linkedId))){onNotice("Select an existing company, customer or vendor, or keep this as an unassigned contact.");return;}
  const phones=[draft.phone,draft.whatsapp,...(draft.additionalPhones||[])].map(value=>String(value||"").replace(/\D/g,"")).filter(Boolean);
  if(phones.some(value=>value.length<8||value.length>15)){onNotice("Enter phone numbers with 8–15 digits, including country code.");return;}
  if(draft.email.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())){onNotice("Enter a valid email address.");return;}
  const samePerson=(row:{linkedType:string;linkedId:string;name:string;phone?:string;whatsapp?:string;additionalPhones?:string[]})=>{
   const sameOwner=row.linkedType===linkedType&&(linkedType==="unassigned"||row.linkedId===draft.linkedId);
   if(!sameOwner)return false;
   const otherPhones=[row.phone,row.whatsapp,...(row.additionalPhones||[])].map(value=>String(value||"").replace(/\D/g,"")).filter(Boolean);
   const sharedPhone=phones.some(value=>otherPhones.includes(value));
   const sameName=String(row.name||"").trim().toLowerCase()===name.toLowerCase();
   return sharedPhone&&sameName||(!phones.length&&!otherPhones.length&&sameName);
  };
  const duplicate=contactRows.find(row=>row.id!==editingId&&samePerson(row));
  if(duplicate){onNotice("This person already exists under the selected relationship. Open that profile to add details or history instead of creating a duplicate.");return;}
  const stamp=nowIso();const old=rows.find(x=>x.id===editingId);
  const row:ContactRecord={...draft,id:editingId||makeId("contact"),linkedId:linkedType==="unassigned"?"":draft.linkedId,name,createdAt:old?.createdAt||stamp,updatedAt:stamp,deletedAt:undefined,sourceContactId:draft.sourceContactId||old?.sourceContactId,whatsappSyncedAt:draft.whatsappSyncedAt||old?.whatsappSyncedAt};
  update(current=>({...current,contactProfiles:[row,...current.contactProfiles.filter(x=>x.id!==row.id)]}));
  setShowForm(false);setEditingId("");setDraft(blank());
  onNotice("Contact profile saved to AXIMACH contact data.");
 };
 const remove=(id:string)=>{if(!window.confirm("Archive this Contact 360 profile? The linked company, customer or vendor master will not be deleted."))return;const stamp=nowIso();update(current=>({...current,contactProfiles:current.contactProfiles.map(row=>row.id===id?{...row,deletedAt:stamp,updatedAt:stamp}:row)}));onNotice("Contact profile archived. Linked master records and transaction history were retained.");};
 const options=draft.linkedType==="company"?companies.map(c=>({id:c.id,label:c.name})):draft.linkedType==="customer"?customers.map(row=>({id:row.id,label:(row.displayName||row.legalName)+" · "+row.customerCode})):draft.linkedType==="vendor"?vendors.map(v=>({id:v.id,label:v.company+" · "+v.contact})):[]; 
 const clearFilters=()=>{setSearch("");setTypeFilter("All");setRoleFilters([]);setVendorTypeFilters([]);setCategoryFilters([]);setProcessFilters([]);setSubcategoryFilters([]);setMachineFilters([]);setMaterialFilters([]);setOnlyWhatsApp(false);};
 const activeFilterCount=roleFilters.length+vendorTypeFilters.length+categoryFilters.length+processFilters.length+subcategoryFilters.length+machineFilters.length+materialFilters.length+(onlyWhatsApp?1:0)+(typeFilter==="All"?0:1);
 const saveActivity=(row:typeof contactRows[number])=>{
  const note=activityText.trim();if(!note){onNotice("Enter an activity note before saving.");return;}
  const stamp=nowIso();const entry="["+new Date(stamp).toLocaleString("en-IN")+"] "+activityType+": "+note;
  update(current=>{
   const old=current.contactProfiles.find(item=>item.id===row.id);
   const base:ContactProfileRecord=old||{id:row.id,linkedType:row.linkedType as ContactProfileRecord["linkedType"],linkedId:row.linkedId,name:row.name,role:row.role||"",group:row.group||"",phone:row.phone||"",whatsapp:row.whatsapp||"",additionalPhones:row.additionalPhones||[],email:row.email||"",address:row.address||"",followUpDate:row.followUpDate||"",history:row.history||"",processCategories:row.processCategories||[],processTypes:row.processTypes||[],processSubcategories:row.processSubcategories||[],processDefinitionIds:row.processDefinitionIds||[],processSubcategoryIds:row.processSubcategoryIds||[],machineCapabilities:row.machineCapabilities||[],materialCapabilities:row.materialCapabilities||[],createdAt:stamp,updatedAt:stamp};
   const next:ContactProfileRecord={...base,history:[base.history,entry].filter(Boolean).join("\n"),updatedAt:stamp,deletedAt:undefined};
   return {...current,contactProfiles:[next,...current.contactProfiles.filter(item=>item.id!==row.id)]};
  });
  setActivityEditorId("");setActivityText("");onNotice("Activity saved to "+row.name+"'s Contact 360 history.");
 };
 const scheduleContact=(row:typeof contactRows[number])=>onScheduleContact?.({name:row.name,phone:row.whatsapp||row.phone||(row.additionalPhones||[])[0]||"",company:row.relationship,vendorId:row.linkedType==="vendor"?row.linkedId:"",process:row.processes||(row.processTypes||[]).join(", "),operationId:""});
 return <section className="workspace-page relationship-workspace">
  <div className="workspace-topline"><button className="back-link" onClick={onBack}><ArrowRight size={15}/> Command centre</button><span className={"demo-pill "+(syncStatus==="synced"?"scheduler-connected":"")}><i/>{syncStatus==="synced"?"CONTACT DATA SYNCED":syncStatus==="syncing"?"SYNCING CONTACTS":syncStatus==="error"?"SYNC ISSUE · LOCAL DATA RETAINED":"CONTACT DATA · LOCAL / SERVER READY"}</span></div>
  {notice&&<div className="notice-banner"><ShieldCheck size={15}/><span>{notice}</span></div>}
  <div className="workspace-title-row"><div><div className="eyebrow"><span className="eyebrow-mark"/> RELATIONSHIPS / CONTACT MASTER</div><h1>Contact 360<span>.</span></h1><p>One contact directory for operating companies, customers, suppliers and unassigned WhatsApp people, with capabilities, communication notes and follow-up actions.</p></div><button className="button-primary" onClick={beginNew}><Plus size={15}/> Add contact</button></div>
  <div className="module-action-bar contact360-toolbar"><label className="module-record-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name, account, phone, email, process, machine or material…"/></label><label className="contact360-relationship-filter">Relationship<select value={typeFilter} onChange={e=>setTypeFilter(e.target.value)}><option value="All">All relationships</option><option value="company">Company</option><option value="customer">Customer</option><option value="vendor">Vendor</option><option value="unassigned">Unassigned</option></select></label><span className="module-number">{filtered.length} CONTACTS</span><button className="button-quiet compact-button" onClick={clearFilters}>Clear filters</button></div>
  <details className="contact360-filter-disclosure"><summary><strong>Capability filters</strong><span>{activeFilterCount} active · {filtered.length} matching contacts</span></summary><section className="surface-panel contact360-filter-panel"><div className="panel-heading"><div><h3>Filter contact capabilities</h3><p>Search and combine role, vendor, process, machine and material capabilities.</p></div><button className="button-quiet compact-button" onClick={clearFilters}>Clear all</button></div>
    <div className="contact360-filter-grid ax-search-filter-columns">
      <label className="contact360-whatsapp-filter"><input type="checkbox" checked={onlyWhatsApp} onChange={e=>setOnlyWhatsApp(e.target.checked)}/> WhatsApp number available</label>
      <SearchableMultiSelect id="contact-role" label="Role / designation" options={roleOptions.map(x=>({id:x,label:x}))} selected={roleFilters} onChange={setRoleFilters} emptyMeansAll/>
      <SearchableMultiSelect id="contact-vendor-type" label="Vendor category" options={vendorTypeOptions.map(x=>({id:x,label:x}))} selected={vendorTypeFilters} onChange={setVendorTypeFilters} emptyMeansAll/>
      <SearchableMultiSelect id="contact-process-category" label="Process category" options={categoryOptions.map(x=>({id:x,label:x}))} selected={categoryFilters} onChange={setCategoryFilters} emptyMeansAll/>
      <SearchableMultiSelect id="contact-process-type" label="Process type" options={processOptions} selected={processFilters} onChange={setProcessFilters} emptyMeansAll/>
      <SearchableMultiSelect id="contact-process-subcategory" label="Process subcategory" options={subcategoryOptions} selected={subcategoryFilters} onChange={setSubcategoryFilters} emptyMeansAll/>
      <SearchableMultiSelect id="contact-machine" label="Machine capability" options={machineOptions.map(x=>({id:x,label:x}))} selected={machineFilters} onChange={setMachineFilters} emptyMeansAll/>
      <SearchableMultiSelect id="contact-material" label="Material capability" options={materialOptions.map(x=>({id:x,label:x}))} selected={materialFilters} onChange={setMaterialFilters} emptyMeansAll/>
    </div>
  </section></details>
  {showForm&&<section className="surface-panel"><div className="panel-heading"><div><h3>{editingId?"Edit contact profile":"Add contact profile"}</h3><p>Link a person to a company, customer or vendor. Imported WhatsApp contacts can stay unassigned until verified.</p></div></div>
   <div className="module-record-form specialized-form">
    <label>Relationship type<select value={draft.linkedType} onChange={e=>setDraft({...draft,linkedType:e.target.value as ContactProfileRecord["linkedType"],linkedId:""})}><option value="company">Company</option><option value="customer">Customer</option><option value="vendor">Vendor</option><option value="unassigned">Unassigned contact</option></select></label>
    {draft.linkedType!=="unassigned"?<SearchablePicker id="contact-linked-record" label="Linked company / customer / vendor *" value={draft.linkedId} placeholder="Search account or supplier…" options={options} onChange={value=>setDraft({...draft,linkedId:value})}/>:<p className="field-hint contact360-unassigned-hint">No verified business relationship yet. You can assign this contact later after checking their identity.</p>}
    <label>Contact person *<input value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})} placeholder="Full name"/></label>
    <label>Role / designation<input value={draft.role} onChange={e=>setDraft({...draft,role:e.target.value})} placeholder="Purchase, production, accounts…"/></label>
    <label>Contact group<input value={draft.group||""} onChange={e=>setDraft({...draft,group:e.target.value})} placeholder="Purchase, production, accounts, management…"/></label>
    <label>Phone<input value={draft.phone} onChange={e=>setDraft({...draft,phone:e.target.value})} placeholder="Phone with country code"/></label>
    <label>WhatsApp<input value={draft.whatsapp} onChange={e=>setDraft({...draft,whatsapp:e.target.value})} placeholder="WhatsApp number"/></label>
    <label>Additional phone numbers<input value={(draft.additionalPhones||[]).join(", ")} onChange={e=>setDraft({...draft,additionalPhones:e.target.value.split(/[,;|]/).map(value=>value.trim()).filter(Boolean)})} placeholder="Alternate mobile / office numbers, comma-separated"/></label>
    <label>Email<input type="email" value={draft.email} onChange={e=>setDraft({...draft,email:e.target.value})} placeholder="name@company.com"/></label>
    <div className="module-form-wide contact-capability-assignment"><div className="panel-heading"><div><strong>Contact capability assignments</strong><p>Use Process Directory links for structured capabilities. These do not change vendor master records.</p></div></div>
     <div className="ax-search-filter-columns">
      <SearchableMultiSelect id="contact-edit-process-category" label="Process category" options={categoryOptions.map(value=>({id:value,label:value}))} selected={draft.processCategories||[]} onChange={values=>setDraft(current=>{const retained=(current.processDefinitionIds||[]).filter(id=>{const definition=processDefinitions.find(item=>item.id===id);return Boolean(definition&&values.includes(definition.category));});const retainedDefinitions=processDefinitions.filter(definition=>retained.includes(definition.id));const retainedSubcategories=retainedDefinitions.flatMap(definition=>(definition.subcategories||[]).map((_,index)=>stableContactSubcategoryId(definition,index)));return {...current,processCategories:values,processDefinitionIds:retained,processTypes:retainedDefinitions.map(definition=>definition.processType),processSubcategoryIds:(current.processSubcategoryIds||[]).filter(id=>retainedSubcategories.includes(id))};})}/>
      <SearchableMultiSelect id="contact-edit-process-type" label="Process Directory process type" options={processDefinitions.filter(definition=>!(draft.processCategories||[]).length||(draft.processCategories||[]).includes(definition.category)).map(definition=>({id:definition.id,label:definition.processType+" · "+definition.category}))} selected={draft.processDefinitionIds||[]} onChange={ids=>setDraft(current=>{const selectedDefinitions=processDefinitions.filter(definition=>ids.includes(definition.id));const subcategoryIds=selectedDefinitions.flatMap(definition=>(definition.subcategories||[]).map((_,index)=>stableContactSubcategoryId(definition,index)));return {...current,processDefinitionIds:ids,processTypes:selectedDefinitions.map(definition=>definition.processType),processSubcategoryIds:(current.processSubcategoryIds||[]).filter(id=>subcategoryIds.includes(id))};})}/>
      <SearchableMultiSelect id="contact-edit-process-subcategory" label="Process Directory subcategory" options={processDefinitions.filter(definition=>(draft.processDefinitionIds||[]).includes(definition.id)).flatMap(definition=>(definition.subcategories||[]).map((name,index)=>({id:stableContactSubcategoryId(definition,index),label:definition.category+" · "+definition.processType+" · "+name})))} selected={draft.processSubcategoryIds||[]} onChange={values=>setDraft(current=>({...current,processSubcategoryIds:values}))}/>
      <label className="module-form-wide">Manual contact capability tags (separate from Process Directory)<input value={(draft.processSubcategories||[]).join(", ")} onChange={event=>setDraft(current=>({...current,processSubcategories:[...new Set(event.target.value.split(",").map(value=>value.trim()).filter(Boolean))]}))} placeholder="Enter contact-only tags separated by commas"/></label>
      <SearchableMultiSelect id="contact-edit-machine" label="Machine capability" options={[...new Set(vendors.flatMap(v=>v.machines.split(/[,;|]/).map(x=>x.trim()).filter(Boolean)))].sort().map(value=>({id:value,label:value}))} selected={draft.machineCapabilities||[]} onChange={values=>setDraft(current=>({...current,machineCapabilities:values}))}/>
      <SearchableMultiSelect id="contact-edit-material" label="Material capability" options={[...new Set(vendors.flatMap(v=>v.materials.split(/[,;|]/).map(x=>x.trim()).filter(Boolean)))].sort().map(value=>({id:value,label:value}))} selected={draft.materialCapabilities||[]} onChange={values=>setDraft(current=>({...current,materialCapabilities:values}))}/>
     </div>
    </div>
    <label>Next follow-up date<input type="date" value={draft.followUpDate} onChange={e=>setDraft({...draft,followUpDate:e.target.value})}/></label>
    <label className="module-form-wide">Address<input value={draft.address} onChange={e=>setDraft({...draft,address:e.target.value})} placeholder="Contact address"/></label>
    <label className="module-form-wide">Communication / follow-up history<textarea rows={3} value={draft.history} onChange={e=>setDraft({...draft,history:e.target.value})} placeholder="Record calls, meetings, messages and outcomes"/></label>
    <div className="module-form-actions"><button className="button-primary" onClick={save}><Plus size={14}/> Save contact</button><button className="button-quiet" onClick={()=>setShowForm(false)}>Cancel</button></div>
   </div>
  </section>}
  <section className="surface-panel contact360-results-panel">
   <div className="panel-heading"><div><h3>Contacts</h3><p>{filtered.length} matching people · master contacts, saved profiles and imported WhatsApp contacts.</p></div></div>
   {filtered.length?<div className="contact360-list">{filtered.map(row=>{
    const phone=String(row.whatsapp||row.phone||(row.additionalPhones||[])[0]||"");
    const phoneDigits=phone.replace(/\D/g,"");
    const hasPhone=phoneDigits.length>=8&&phoneDigits.length<=15;
    const isMasterOverlay=row.id===row.linkedType+":"+row.linkedId;
    const processText=[...(row.processTypes||[]),...(row.processSubcategories||[])].filter(Boolean);
    const activityOpen=activityEditorId===row.id;
    const openMaster=()=>{
      if(row.linkedType==="company")onSelectModule("companies",{companyId:row.linkedId});
      else if(row.linkedType==="customer")onSelectModule("customers");
      else if(row.linkedType==="vendor")onSelectModule("vendors",{vendorId:row.linkedId});
    };
    return <article className="contact360-card" key={row.id}>
      <div className="contact360-card-main">
       <span className="contact360-avatar"><Users size={18}/></span>
       <div className="contact360-card-copy">
        <div className="contact360-card-heading"><strong>{row.name}</strong><span className={"contact360-link-status "+(row.linkedType==="unassigned"?"is-unassigned":"")}>{row.linkedType==="unassigned"?"Needs assignment":row.linkedType}</span></div>
        <span className="contact360-account">{row.relationship}{row.role?" · "+row.role:""}{row.group?" · "+row.group:""}</span>
        <div className="contact360-contact-facts">
         {row.phone&&<span><Phone size={12}/> {row.phone}</span>}
         {row.email&&<span><Mail size={12}/> {row.email}</span>}
         {row.followUpDate&&<span><CalendarClock size={12}/> Follow-up {row.followUpDate}</span>}
         {!row.phone&&!row.email&&<span className="contact360-muted">No phone or email recorded</span>}
        </div>
        {(row.additionalPhones||[]).length>0&&<small>Additional: {(row.additionalPhones||[]).join(" · ")}</small>}
        {row.linkedType==="vendor"&&<div className="contact360-capabilities"><span>{row.vendorType||"Vendor"}</span>{processText.slice(0,5).map(value=><span key={value}>{value}</span>)}{row.machines&&<span>{row.machines}</span>}{row.materials&&<span>{row.materials}</span>}</div>}
        {row.linkedType==="unassigned"&&<small className="contact360-muted">Imported / saved without a verified company, customer or vendor link.</small>}
        {row.history&&<p className="contact360-history">{row.history}</p>}
        <div className="contact360-actions">
         {hasPhone&&<a className="button-quiet compact-button" href={"tel:"+phone}><Phone size={13}/> Call</a>}
         {hasPhone&&<a className="button-quiet compact-button" href={"https://wa.me/"+phoneDigits} target="_blank" rel="noreferrer"><MessageCircle size={13}/> WhatsApp</a>}
         {row.email&&<a className="button-quiet compact-button" href={"mailto:"+row.email}><Mail size={13}/> Email</a>}
         {hasPhone&&onScheduleContact&&<button className="button-primary compact-button" onClick={()=>scheduleContact(row)}><CalendarClock size={13}/> Follow up</button>}
         <button className="button-quiet compact-button" onClick={()=>setActivityEditorId(activityOpen?"":row.id)} aria-expanded={activityOpen}><Plus size={13}/> Log activity</button>
         <button className="button-quiet compact-button" onClick={()=>row.kind==="manual"?edit(rows.find(item=>item.id===row.id)!):editMaster(row)}>Edit</button>
         {row.kind==="manual"&&!isMasterOverlay&&<button className="button-quiet compact-button" onClick={()=>remove(row.id)}><Trash2 size={13}/> Archive</button>}
         {row.linkedType!=="unassigned"&&<button className="button-quiet compact-button" onClick={openMaster}>Open master <ArrowUpRight size={13}/></button>}
        </div>
        {activityOpen&&<div className="contact360-activity-editor">
         <label>Activity type<select value={activityType} onChange={event=>setActivityType(event.target.value)}><option>Note</option><option>Call</option><option>WhatsApp</option><option>Email</option><option>Meeting</option><option>Follow-up</option></select></label>
         <label>Outcome / notes<textarea rows={2} value={activityText} onChange={event=>setActivityText(event.target.value)} placeholder="Record what was discussed, agreed or needs follow-up…"/></label>
         <div><button className="button-primary compact-button" onClick={()=>saveActivity(row)}>Save activity</button><button className="button-quiet compact-button" onClick={()=>{setActivityEditorId("");setActivityText("");}}>Cancel</button></div>
        </div>}
       </div>
      </div>
    </article>;
   })}</div>:<div className="module-empty-state"><Users size={24}/><h3>No contacts match</h3><p>Try another search or clear the capability filters.</p></div>}
  </section>
  <div className="module-safety-note"><ShieldCheck size={15}/><span>Contact 360 stores people and their relationship history. It does not create or approve vendor/customer records from address-book entries. Unassigned contacts must be reviewed and linked before they are treated as business accounts.</span></div>
 </section>;
}

export function VendorNetworkWorkspace({onBack,onSelectModule}:Props){
 const {data}=useManufacturingData();
 const vendors=activeRows(data.vendors);
 const operations=activeRows(data.operations);
 const definitions=activeRows(data.processDefinitions);
 const contacts=activeRows(data.contactProfiles||[]);
 const [search,setSearch]=useState("");
 const [vendorTypes,setVendorTypes]=useState<string[]>([]);
 const [categories,setCategories]=useState<string[]>([]);
 const [processTypes,setProcessTypes]=useState<string[]>([]);
 const [subcategories,setSubcategories]=useState<string[]>([]);
 const [executionTypes,setExecutionTypes]=useState<string[]>([]);
 const [onlyAssigned,setOnlyAssigned]=useState(false);
 const vendorTypeOptions=[...new Set(vendors.map(v=>v.vendorType||"").filter(Boolean))].sort();
 const categoryOptions=[...new Set(definitions.map(p=>p.category).filter(Boolean))].sort();
 const legacyProcessNames=[...new Set([
  ...vendors.flatMap(v=>String(v.processes||"").split(/[,;|]/).map(value=>value.trim()).filter(Boolean)),
  ...operations.filter(operation=>{
   if(definitions.some(definition=>definition.id===operation.processDefinitionId))return false;
   const matches=definitions.filter(definition=>definition.processType.trim().toLowerCase()===operation.name.trim().toLowerCase()&&definition.category.trim().toLowerCase()===operation.category.trim().toLowerCase());
   return matches.length!==1;
  }).map(operation=>operation.name)
 ])].filter(Boolean).sort((a,b)=>a.localeCompare(b));
 const processOptions=[
  ...definitions.map(definition=>({id:"directory:"+definition.id,label:definition.category+" · "+definition.processType})),
  ...legacyProcessNames.map(name=>({id:"text:"+name.trim().toLowerCase(),label:"Vendor / legacy text · "+name}))
 ];
 const selectedDefinitions=definitions.filter(definition=>(!categories.length||categories.includes(definition.category))&&(!processTypes.length||processTypes.some(value=>value==="directory:"+definition.id)));
 const subcategoryOptions=selectedDefinitions.flatMap(definition=>(definition.subcategories||[]).map((name,index)=>({
  id:definition.subcategoryIds?.[index]||definition.id+"-subprocess-"+String(index+1).padStart(3,"0"),
  label:definition.category+" · "+definition.processType+" · "+name
 }))).sort((a,b)=>a.label.localeCompare(b.label));
 const stableSubcategoryIdsFor=(definition:typeof definitions[number],name:string,storedId?:string)=>{
  if(storedId)return storedId;
  const index=definition.subcategories.indexOf(name);
  if(index<0)return "";
  return definition.subcategoryIds?.[index]||definition.id+"-subprocess-"+String(index+1).padStart(3,"0");
 };
 const matchesAny=(selected:string[],source:string)=>!selected.length||selected.some(value=>source.toLowerCase().split(/[,;|]/).map(x=>x.trim()).includes(value.toLowerCase()));
 const resolveOperationDefinition=(operation:typeof operations[number])=>{
  const direct=definitions.find(definition=>definition.id===operation.processDefinitionId);
  if(direct)return direct;
  const matches=definitions.filter(definition=>definition.processType.trim().toLowerCase()===operation.name.trim().toLowerCase()&&definition.category.trim().toLowerCase()===operation.category.trim().toLowerCase());
  return matches.length===1?matches[0]:undefined;
 };

 const clearFilters=()=>{setSearch("");setVendorTypes([]);setCategories([]);setProcessTypes([]);setSubcategories([]);setExecutionTypes([]);setOnlyAssigned(false);};
 const rows=vendors.map(v=>{
  const assigned=operations.filter(op=>op.vendorId===v.id||op.transportVendorId===v.id);
  const contactRows=contacts.filter(c=>c.linkedType==="vendor"&&c.linkedId===v.id);
  const capabilityDefinitions=definitions.filter(definition=>(definition.vendorIds||[]).includes(v.id));
  const assignedProcesses=[...new Set(assigned.filter(op=>op.vendorId===v.id).map(op=>op.name))];
  const assignedPOs=[...new Set(assigned.map(op=>op.poId).filter(Boolean))];
  return {vendor:v,assigned,contactRows,capabilityDefinitions,assignedProcesses,assignedPOs};
 });
 const filtered=rows.filter(({vendor:v,assigned,capabilityDefinitions})=>{
  const linkedContacts=contacts.filter(c=>c.linkedType==="vendor"&&c.linkedId===v.id).map(c=>[c.name,c.role,c.phone,c.whatsapp,c.email,c.group].join(" ")).join(" ");
  const capabilityText=capabilityDefinitions.map(definition=>[definition.processType,definition.category,...(definition.subcategories||[])].join(" ")).join(" ");
  const fullText=(v.company+" "+v.contact+" "+v.role+" "+v.phone+" "+v.email+" "+v.vendorType+" "+v.processes+" "+capabilityText+" "+v.machines+" "+v.materials+" "+v.notes+" "+linkedContacts+" "+assigned.map(op=>op.name+" "+op.category+" "+op.subcategory+" "+op.status).join(" ")).toLowerCase();
  const processAssignedOperations=assigned.filter(operation=>operation.vendorId===v.id);
  const operationCategory=processAssignedOperations.map(op=>op.category).join(" ");
  const capabilityDefinitionIds=capabilityDefinitions.map(definition=>definition.id);
  const assignedDefinitionIds=processAssignedOperations.map(operation=>resolveOperationDefinition(operation)?.id||"").filter(Boolean);
  const legacyProcessNamesForVendor=[...String(v.processes||"").split(/[,;|]/).map(value=>value.trim()).filter(Boolean),...processAssignedOperations.filter(operation=>!resolveOperationDefinition(operation)).map(operation=>operation.name)].map(value=>value.toLowerCase());
  const capabilityCategories=capabilityDefinitions.map(definition=>definition.category).join(" ");
  const capabilitySubcategoryIds=capabilityDefinitions.flatMap(definition=>definition.subcategories.map(name=>stableSubcategoryIdsFor(definition,name)));
  const operationSubcategoryIds=processAssignedOperations.map(operation=>{
   const definition=definitions.find(item=>item.id===operation.processDefinitionId)
    || definitions.find(item=>item.processType===operation.name&&item.category===operation.category);
   return definition?stableSubcategoryIdsFor(definition,operation.subcategory||"",operation.processSubcategoryId):operation.processSubcategoryId||"";
  }).filter(Boolean);
  const execution=assigned.map(op=>op.executionType||"Outsourced").join(" ");
  const subcategoryMatch=!subcategories.length||subcategories.some(id=>capabilitySubcategoryIds.includes(id)||operationSubcategoryIds.includes(id));
  const processMatch=!processTypes.length||processTypes.some(value=>value.startsWith("directory:")
   ? capabilityDefinitionIds.includes(value.slice(10))||assignedDefinitionIds.includes(value.slice(10))
   : value.startsWith("text:")&&legacyProcessNamesForVendor.includes(value.slice(5)));
  return fullText.includes(search.toLowerCase().trim())
   &&(!vendorTypes.length||vendorTypes.includes(v.vendorType||""))
   &&matchesAny(categories,capabilityCategories+" "+operationCategory)
   &&processMatch
   &&subcategoryMatch
   &&matchesAny(executionTypes,execution)
   &&(!onlyAssigned||assigned.length>0);
 });
 return <section className="workspace-page relationship-workspace">
  <div className="workspace-topline"><button className="back-link" onClick={onBack}><ArrowRight size={15}/> Command centre</button><span className="demo-pill"><i/> VENDOR CAPABILITY NETWORK</span></div>
  <div className="workspace-title-row"><div><div className="eyebrow"><span className="eyebrow-mark"/> SUPPLY NETWORK / LIVE ASSIGNMENTS</div><h1>Vendor Network<span>.</span></h1><p>Filter process capabilities from Process Directory and see the actual operations assigned to each vendor in Process Plan / Production Plan.</p></div><button className="button-quiet" onClick={()=>onSelectModule("vendors")}><Users size={14}/> Manage vendors</button></div>
  <div className="module-action-bar relationship-filters"><label className="module-record-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search vendor company, contact, process, machine, material or assigned PO…"/></label><label><input type="checkbox" checked={onlyAssigned} onChange={e=>setOnlyAssigned(e.target.checked)}/> Assigned vendors only</label><span className="module-number">{filtered.length} VENDORS</span><button className="button-quiet compact-button" onClick={clearFilters}>Clear filters</button></div>
  <section className="surface-panel vendor-network-filter-panel"><div className="panel-heading"><div><h3>Capability filters</h3><p>Each column has searchable multi-select, Select all and Clear actions.</p></div><button className="button-quiet compact-button" onClick={clearFilters}>Clear all filters</button></div>
 <div className="contact360-filter-grid ax-search-filter-columns">
  <SearchableMultiSelect id="network-vendor-type" label="Vendor category" options={vendorTypeOptions.map(x=>({id:x,label:x}))} selected={vendorTypes} onChange={setVendorTypes} emptyMeansAll/>
  <SearchableMultiSelect id="network-process-category" label="Process category" options={categoryOptions.map(x=>({id:x,label:x}))} selected={categories} onChange={setCategories} emptyMeansAll/>
  <SearchableMultiSelect id="network-process-type" label="Process type" options={processOptions} selected={processTypes} onChange={setProcessTypes} emptyMeansAll/>
  <SearchableMultiSelect id="network-subcategory" label="Subcategory" options={subcategoryOptions} selected={subcategories} onChange={setSubcategories} emptyMeansAll/>
  <SearchableMultiSelect id="network-execution" label="Execution" options={["Internal","Outsourced"].map(x=>({id:x,label:x}))} selected={executionTypes} onChange={setExecutionTypes} emptyMeansAll/>
 </div>
</section>
<section className="surface-panel"><div className="panel-heading"><div><h3>Vendors and production assignments</h3><p>{filtered.length} of {vendors.length} vendor records · {operations.length} saved operations scanned.</p></div></div>
{filtered.length?<div className="costing-table-wrap"><table className="costing-table vendor-network-table"><thead><tr><th>Vendor / contact</th><th>Vendor category</th><th>Process category</th><th>Process type</th><th>Subcategory</th><th>Execution</th><th>Assigned operations / POs</th><th>Interlinks</th></tr></thead><tbody>{filtered.map(({vendor:v,assigned,contactRows,capabilityDefinitions,assignedProcesses,assignedPOs})=><tr key={v.id}>
<td><strong>{v.company}</strong><small>{v.contact} · {v.phone||"No phone"}</small><small>{contactRows.map(c=>c.name).join(", ")||"No additional contacts"}</small></td>
<td>{v.vendorType||"Not set"}</td>
<td>{[...new Set(capabilityDefinitions.map(definition=>definition.category))].join(", ")||"Not linked"}</td>
<td><div className="vendor-network-process-identities">{capabilityDefinitions.length?capabilityDefinitions.map(definition=><span className="vendor-network-process-identity" key={definition.id}><ProcessIcon processId={definition.id} processName={definition.processType} category={definition.category} fallback={<Wrench size={13}/>} /><span>{definition.processType}</span></span>):assignedProcesses.join(", ")||"Not linked"}</div></td>
<td>{[...new Set(capabilityDefinitions.flatMap(definition=>definition.subcategories||[]))].join(", ")||"Not set"}</td>
<td>{[...new Set(assigned.map(op=>op.executionType||"Outsourced"))].join(", ")||"No execution yet"}</td>
<td>{assigned.length} operation(s) · {assignedPOs.length} PO(s){assigned.length>0&&<small>{assigned.slice(0,6).map(op=>op.name+" · "+op.status).join(" | ")}</small>}</td>
<td><div className="vendor-network-actions"><button className="button-quiet compact-button" onClick={()=>onSelectModule("vendors",{vendorId:v.id})}>Vendor</button><button className="button-quiet compact-button" disabled={!assigned.length} title={assigned.length?"Open this vendor’s first assigned operation in Process Plan":"No process operation is assigned to this vendor yet"} onClick={()=>{const op=assigned[0];if(op)onSelectModule("process-map",{poId:op.poId,poLineId:op.poLineId,componentId:op.componentId,operationId:op.id,vendorId:v.id});}}>Process Plan</button><button className="button-quiet compact-button" onClick={()=>onSelectModule("contact360",{vendorId:v.id})}>Contact 360</button></div></td>
</tr>)}</tbody></table></div>:<div className="module-empty-state"><Wrench size={24}/><h3>No matching vendors</h3><p>Change the capability filters or add capabilities to Vendor Directory from Process Directory.</p><button className="button-primary" onClick={()=>onSelectModule("vendors")}><Plus size={14}/> Open Vendor Directory</button></div>}
</section>
<div className="module-safety-note"><ShieldCheck size={15}/><span>Capability data is sourced from Vendor Directory and Process Directory. Assignment counts and statuses are derived from existing PO-linked Process Plan operations; they are not manually duplicated here.</span></div>
 </section>;
}
