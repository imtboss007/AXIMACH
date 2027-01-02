import { useEffect, useMemo, useState, type CSSProperties } from "react";
import ExcelJS from "exceljs";
import { ArrowRight, Check, CircleDollarSign, Layers3, Plus, Search, ShieldCheck, Trash2, Users, Edit3, FileDown, FileText, X } from "lucide-react";
import { activeRows, makeId, nowIso, useManufacturingData, type PlannedCostEntry, type ProcessDefinitionRecord } from "./manufacturingData";
import { getServerAuthMode, readServerSession } from "./serverAuth";
import SearchablePicker from "./SearchablePicker";
import SearchableMultiSelect from "./SearchableMultiSelect";
import PartMaterialCostingPanel from "./PartMaterialCostingPanel";
import { MECHANICAL_ICON_INVENTORY } from "./MechanicalOperationIcon";
import { ComponentIcon } from "./IconStudio";
import { ProcessDirectoryArtwork, processDirectoryArtworkSvgForName } from "./ProcessDirectoryArtwork";
import { ProcessIconLibraryPicker, ProcessLibraryIcon } from "./ProcessIconLibrary";
import { BUNDLED_PROCESS_ICON_LIBRARY, PROCESS_ICON_LIBRARY, TABLER_PROCESS_ICON_LIBRARY, LUCIDE_PROCESS_ICON_LIBRARY, mapImportedProcessIcon, suggestProcessIconLibraryItem, type ProcessIconLibraryItem } from "./processIconLibrary.data";
import { getImportedProcessIconAsset, listImportedProcessIcons } from "./processIconZipStore";
import { processPaletteColor, resolveProcessColor } from "./processPalette";
import { findProcessArtwork } from "./processArtworkSearch.mjs";
import { calculatePlannedCostAmount, validatePlannedCostRows } from "./plannedCostLogic.mjs";

type SpecializedNavigationContext={companyId?:string;poId?:string;componentId?:string;searchText?:string};
type Props={moduleId:"process-master"|"planned-cost";onBack:()=>void;onNotice:(value:string)=>void;notice:string;onOpenIconStudio?:(processDefinitionId?:string)=>void;initialContext?:SpecializedNavigationContext};
type ProcessEntry=ProcessDefinitionRecord;
const PROCESS_KEY="aximach.processDirectory.v1";
function readRows<T>(key:string):T[]{try{const value=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(value)?value as T[]:[];}catch{return[];}}
const money=(value:number)=>"₹"+(Number(value)||0).toLocaleString("en-IN",{maximumFractionDigits:2});
function readProcessIconBlobAsDataUrl(blob:Blob):Promise<string>{
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>typeof reader.result==="string"?resolve(reader.result):reject(new Error("The selected manufacturing icon could not be encoded."));
  reader.onerror=()=>reject(reader.error||new Error("The selected manufacturing icon could not be read."));
  reader.readAsDataURL(blob);
 });
}

function processLogoCustomAsset(processId: string): string {
 try {
  const assignments=JSON.parse(window.localStorage.getItem("aximach.icon-assignments.v1")||"{}") as Record<string,{customAsset?:string}>;
  const saved=assignments["process:"+processId]?.customAsset;
  return saved&&saved.startsWith("data:image/")?saved:"";
 } catch { return ""; }
}
function processLogoSource(process: Pick<ProcessEntry, "id" | "processType" | "artwork">, includeWebArtwork = true): string {
 const custom=processLogoCustomAsset(process.id);
 if(custom)return custom;
 if(includeWebArtwork&&process.artwork?.imageUrl)return process.artwork.imageUrl;
 return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(processDirectoryArtworkSvgForName(process.processType, "manufacturing process"));
}
async function processLogoPngBase64(process: Pick<ProcessEntry, "id" | "processType" | "artwork">): Promise<string> {
 // ExcelJS embeds a locally-rendered logo. Keep this path data-URL-only so a
 // cross-origin Commons thumbnail can never taint the export canvas.
 const image=new Image(),source=processLogoSource(process,false);
 await new Promise<void>((resolve,reject)=>{image.onload=()=>resolve();image.onerror=()=>reject(new Error("Could not render process logo: "+process.processType));image.src=source;});
 const canvas=document.createElement("canvas");canvas.width=96;canvas.height=96;
 const context=canvas.getContext("2d");if(!context)throw new Error("Canvas export is unavailable for process logos.");
 context.drawImage(image,4,4,88,88);return canvas.toDataURL("image/png").split(",")[1];
}

function ProcessDirectory({onNotice,onBack,onOpenIconStudio,initialContext}:Pick<Props,"onNotice"|"onBack"|"onOpenIconStudio"|"initialContext">){
 const {data,update}=useManufacturingData();
 const vendors=activeRows(data.vendors);
 const rows=activeRows(data.processDefinitions);
 useEffect(()=>{
  const migrate=()=>{
   const session=readServerSession(window.localStorage.getItem("aximach.scheduler.url")||"");
   if(getServerAuthMode()==="users"&&session?.user.role!=="admin")return;
   const legacy=readRows<ProcessEntry>(PROCESS_KEY);
   if(!legacy.length)return;
   update(current=>{
    const byId=new Map(current.processDefinitions.map(row=>[row.id,row]));
    let changed=false;
    for(const row of legacy){
     const old=byId.get(row.id);
     if(!old||(Date.parse(row.updatedAt||"")||0)>(Date.parse(old.updatedAt||"")||0)){
      byId.set(row.id,row);changed=true;
     }
    }
    return changed?{...current,processDefinitions:[...byId.values()]}:current;
   });
  };
  migrate();
  window.addEventListener("aximach-server-session-updated",migrate);
  return()=>window.removeEventListener("aximach-server-session-updated",migrate);
 },[update]);
 useEffect(()=>{
  const needsIds=data.processDefinitions.some(row=>row.subcategories.length>0&&(!Array.isArray(row.subcategoryIds)||row.subcategoryIds.length!==row.subcategories.length||row.subcategoryIds.some(id=>!id)));
  if(!needsIds)return;
  update(current=>({...current,processDefinitions:current.processDefinitions.map(row=>{
   if(!row.subcategories.length)return row;
   const ids=row.subcategories.map((_,index)=>row.subcategoryIds?.[index]||row.id+"-subprocess-"+String(index+1).padStart(3,"0"));
   return ids.length===row.subcategoryIds?.length&&ids.every((id,index)=>id===row.subcategoryIds?.[index])?row:{...row,subcategoryIds:ids};
  })}));
 },[data.processDefinitions,update]);
 const [search,setSearch]=useState("");
 const [editingId,setEditingId]=useState("");
 const [processType,setProcessType]=useState("");
 const [category,setCategory]=useState("");
 const [subcategories,setSubcategories]=useState("");
 const [subcategoryDraft,setSubcategoryDraft]=useState("");
 const [vendorIds,setVendorIds]=useState<string[]>([]);
 const [selectedProcessIds,setSelectedProcessIds]=useState<string[]>([]);
 const [selectedCategoryFilters,setSelectedCategoryFilters]=useState<string[]>([]);
 const [selectedTypeFilters,setSelectedTypeFilters]=useState<string[]>([]);
 const [selectedVendorFilters,setSelectedVendorFilters]=useState<string[]>([]);
 const [notes,setNotes]=useState("");
 const [processColor,setProcessColor]=useState("");
 const [processIconId,setProcessIconId]=useState("");
 const [customProcessIcon,setCustomProcessIcon]=useState("");
 const [processIconDirty,setProcessIconDirty]=useState(false);
 const [showProcessIconPicker,setShowProcessIconPicker]=useState(false);
 const [processIconLoading,setProcessIconLoading]=useState(false);
 const [importedProcessIcons,setImportedProcessIcons]=useState<ProcessIconLibraryItem[]>([]);
 const [showEditor,setShowEditor]=useState(false);
 const [showFilters,setShowFilters]=useState(false);
 const [showIconInventory,setShowIconInventory]=useState(false);
 const [artworkSearchIds,setArtworkSearchIds]=useState<string[]>([]);
 useEffect(()=>setSearch(initialContext?.searchText||""),[initialContext?.searchText]);
 useEffect(()=>{
  let active=true;
  void listImportedProcessIcons().then(items=>{
   if(active)setImportedProcessIcons(items.map(mapImportedProcessIcon));
  }).catch(()=>{if(active)setImportedProcessIcons([]);});
  return()=>{active=false;};
 },[]);
 const allProcessIconOptions=useMemo(()=>[...importedProcessIcons,...BUNDLED_PROCESS_ICON_LIBRARY,...PROCESS_ICON_LIBRARY,...TABLER_PROCESS_ICON_LIBRARY,...LUCIDE_PROCESS_ICON_LIBRARY],[importedProcessIcons]);
 const filtered=useMemo(()=>rows.filter(row=>(row.processType+" "+row.category+" "+row.subcategories.join(" ")+" "+row.notes+" "+row.vendorIds.map(id=>vendors.find(v=>v.id===id)?.company||"").join(" ")).toLowerCase().includes(search.toLowerCase().trim())
  &&(!selectedCategoryFilters.length||selectedCategoryFilters.includes(row.category))
  &&(!selectedTypeFilters.length||selectedTypeFilters.includes(row.processType))
  &&(!selectedVendorFilters.length||row.vendorIds.some(id=>selectedVendorFilters.includes(id)))),[rows,search,vendors,selectedCategoryFilters,selectedTypeFilters,selectedVendorFilters]);
 const reset=()=>{setEditingId("");setProcessType("");setCategory("");setSubcategories("");setVendorIds([]);setNotes("");setSubcategoryDraft("");setProcessColor("");setProcessIconId("");setCustomProcessIcon("");setProcessIconDirty(false);setProcessIconLoading(false);setShowProcessIconPicker(false);};
 const save=()=>{
  if(processIconLoading){onNotice("The selected icon is still being prepared. Save the process after the icon preview is ready.");return;}
  if(!processType.trim()||!category.trim()){onNotice("Enter the process type and category.");return;}
  const duplicate=rows.find(row=>row.id!==editingId&&row.category.trim().toLowerCase()===category.trim().toLowerCase()&&row.processType.trim().toLowerCase()===processType.trim().toLowerCase());
  if(duplicate){onNotice("This process type already exists in the selected category. Edit the existing definition or choose a different process type.");return;}
  const stamp=nowIso();
  const old=rows.find(row=>row.id===editingId);
  const nextSubcategories=[...new Set(subcategories.split(",").map(x=>x.trim()).filter(Boolean))].slice(0,100);
  const nextSubcategoryIds=nextSubcategories.map((name,index)=>{
   const matchingOldIndex=old?.subcategories.findIndex(item=>item.trim().toLowerCase()===name.toLowerCase())??-1;
   // Exact-name matches survive reordering. For a same-position edit, retain the
   // previous permanent ID so a renamed sub-process keeps its logo assignment.
   return (matchingOldIndex>=0?old?.subcategoryIds?.[matchingOldIndex]:"")
    || old?.subcategoryIds?.[index]
    || makeId("subprocess");
  });
  const row:ProcessEntry={
   id:editingId||makeId("process"),
   processType:processType.trim(),
   category:category.trim(),
   subcategories:nextSubcategories,
   subcategoryIds:nextSubcategoryIds,
   vendorIds,
   displayColor:processColor||processPaletteColor(category,processType),
   artwork:old&&old.processType.trim().toLowerCase()===processType.trim().toLowerCase()&&old.category.trim().toLowerCase()===category.trim().toLowerCase()?old.artwork:undefined,
   iconLibraryId:processIconDirty?(processIconId||undefined):old?.iconLibraryId,
   customIconDataUrl:processIconDirty?(customProcessIcon||undefined):old?.customIconDataUrl,
   notes:notes.trim(),
   createdAt:old?.createdAt||stamp,
   updatedAt:stamp
  };
  const shouldSearchArtwork=!row.artwork&&!row.iconLibraryId&&!row.customIconDataUrl;
  update(current=>({...current,processDefinitions:[row,...current.processDefinitions.filter(item=>item.id!==row.id)]}));
  reset();
  setShowEditor(false);
  onNotice(editingId?"Process definition updated.":"Process definition saved to shared AXIMACH Process Directory.");
  if(shouldSearchArtwork){
   setArtworkSearchIds(current=>current.includes(row.id)?current:[...current,row.id]);
   void findProcessArtwork(row.processType,row.category).then(artwork=>{
    if(artwork){
     update(current=>({...current,processDefinitions:current.processDefinitions.map(item=>
      item.id===row.id?{...item,artwork,updatedAt:nowIso()}:item
     )}));
     onNotice("Process saved. A licensed "+artwork.license+" image was added from Wikimedia Commons.");
    }else{
     onNotice("Process saved. No suitable licensed image was found; the built-in AXIMACH process illustration remains in use.");
    }
   }).catch(()=>{
    onNotice("Process saved. Online image search was unavailable; the built-in AXIMACH process illustration remains in use.");
   }).finally(()=>{
    setArtworkSearchIds(current=>current.filter(id=>id!==row.id));
   });
  }
 };
 const edit=(row:ProcessEntry)=>{
  setEditingId(row.id);setShowEditor(true);setProcessType(row.processType);setCategory(row.category);
  setSubcategories(row.subcategories.join(", "));setVendorIds(row.vendorIds);setNotes(row.notes);setProcessColor(resolveProcessColor(row));
  setProcessIconId(row.iconLibraryId||"");setCustomProcessIcon(row.customIconDataUrl||"");setProcessIconDirty(false);setShowProcessIconPicker(false);
 };
 const handleProcessIconUpload=(file?:File)=>{
  if(!file)return;
  const name=file.name.toLowerCase();
  const isSvg=file.type==="image/svg+xml"||name.endsWith(".svg");
  const isRaster=["image/png","image/jpeg","image/webp"].includes(file.type)||/\.(png|jpe?g|webp)$/.test(name);
  if(!isSvg&&!isRaster){onNotice("Choose a PNG, JPG, WebP or SVG process icon.");return;}
  const maxBytes=isSvg?128*1024:256*1024;
  if(file.size>maxBytes){onNotice(isSvg?"SVG icon must be 128 KB or smaller.":"Image icon must be 256 KB or smaller so it can sync reliably across AXIMACH devices.");return;}
  const reader=new FileReader();
  reader.onerror=()=>onNotice("Could not read the selected process icon.");
  reader.onload=()=>{
   try{
    let result=String(reader.result||"");
    if(isSvg){
     const parsed=new DOMParser().parseFromString(result,"image/svg+xml");
     if(parsed.querySelector("parsererror")||parsed.documentElement.tagName.toLowerCase()!=="svg")throw new Error("The selected file is not a valid SVG.");
     parsed.querySelectorAll("script,style,link,foreignObject,iframe,object,embed").forEach(node=>node.remove());
     [parsed.documentElement,...parsed.documentElement.querySelectorAll("*")].forEach(node=>[...node.attributes].forEach(attribute=>{
      const key=attribute.name.toLowerCase(),value=attribute.value.trim().toLowerCase();
      const externalHref=(key==="href"||key.endsWith(":href"))&&value&&!value.startsWith("#")&&!value.startsWith("data:image/");
      if(key.startsWith("on")||key==="src"||externalHref||(key==="style"&&value.includes("url(")))node.removeAttribute(attribute.name);
     }));
     result="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(parsed.documentElement));
    }
    setCustomProcessIcon(result);setProcessIconId("");setProcessIconDirty(true);
    onNotice("Custom process icon loaded. Save the process to attach it to the shared Process Directory record.");
   }catch(error){onNotice(error instanceof Error?error.message:"Could not process the selected icon.");}
  };
  if(isSvg)reader.readAsText(file);else reader.readAsDataURL(file);
 };
 const selectedProcessIcon=allProcessIconOptions.find(item=>item.id===processIconId);
 const suggestedProcessIcon=suggestProcessIconLibraryItem(processType,category,allProcessIconOptions);
 const chooseProcessIcon=(id:string)=>{
  setProcessIconId(id);setProcessIconDirty(true);setCustomProcessIcon("");
  if(!id.startsWith("zip:"))return;
  setProcessIconLoading(true);
  const selectedIcon=allProcessIconOptions.find(item=>item.id===id);
  const loadAsset=selectedIcon?.webpPath
   ?fetch(new URL(selectedIcon.webpPath,document.baseURI).toString()).then(response=>{if(!response.ok)throw new Error("The bundled manufacturing icon could not be loaded from this AXIMACH installation.");return response.blob();})
   :getImportedProcessIconAsset(id);
  void loadAsset.then(async blob=>{
   if(!blob)throw new Error("The selected legacy icon is not available in offline storage.");
   // The supplied 512px WebP tiles are compact (under 36 KB), so embedding only
   // the chosen icon keeps shared process records small and device-independent.
   const dataUrl=await readProcessIconBlobAsDataUrl(blob);
   if(dataUrl.length>220000)throw new Error("This icon is too large to attach to a shared process record.");
   setCustomProcessIcon(dataUrl);
   void listImportedProcessIcons().then(items=>setImportedProcessIcons(items.map(mapImportedProcessIcon))).catch(()=>{});
   onNotice("Icon prepared for the shared process record.");
  }).catch(error=>{
   setProcessIconId("");setProcessIconDirty(false);setCustomProcessIcon("");
   onNotice(error instanceof Error?error.message:"Could not prepare the selected ZIP icon for sharing.");
  }).finally(()=>setProcessIconLoading(false));
 };
 const remove=(id:string)=>{
  if(!window.confirm("Delete this process directory record? Existing production operation history will not be changed."))return;
  const stamp=nowIso();
  update(current=>({...current,processDefinitions:current.processDefinitions.map(row=>row.id===id?{...row,deletedAt:stamp,updatedAt:stamp}:row)}));
  onNotice("Process directory record archived. Historical operations remain unchanged.");
 };
 const exportCsv=(exportRows:ProcessEntry[]=filtered)=>{
  const quote=(value:unknown)=>'"'+String(value??"").replace(/"/g,'""')+'"';
  const csv=[
   ["Process Type","Category","Subcategories","Vendors","Notes"].map(quote).join(","),
   ...exportRows.map(row=>[
    row.processType,row.category,row.subcategories.join("; "),
    row.vendorIds.map(id=>vendors.find(v=>v.id===id)?.company||"").join("; "),row.notes
   ].map(quote).join(","))
  ].join("\r\n");
  const url=URL.createObjectURL(new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"}));
  const a=document.createElement("a");a.href=url;a.download="AXIMACH-Process-Directory.csv";a.click();URL.revokeObjectURL(url);
 };
 const exportExcel=async(exportRows:ProcessEntry[]=filtered)=>{
  try{
   const workbook=new ExcelJS.Workbook();
   workbook.creator="AXIMACH";
   workbook.created=new Date();
   const sheet=workbook.addWorksheet("Process Directory");
   sheet.columns=[
    {header:"Logo",key:"logo",width:10},
    {header:"Process Type",key:"processType",width:28},
    {header:"Category",key:"category",width:22},
    {header:"Subcategories",key:"subcategories",width:48},
    {header:"Vendors",key:"vendors",width:42},
    {header:"Notes",key:"notes",width:48}
   ];
   sheet.addRows(exportRows.map(row=>({
    processType:row.processType,category:row.category,subcategories:row.subcategories.join("; "),
    vendors:row.vendorIds.map(id=>vendors.find(v=>v.id===id)?.company||"").join("; "),notes:row.notes
   })));
   for(let index=0;index<exportRows.length;index++){
    const row=exportRows[index];
    const imageId=workbook.addImage({base64:await processLogoPngBase64(row),extension:"png"});
    sheet.addImage(imageId,{tl:{col:0,row:index+1},ext:{width:30,height:30}});
    sheet.getRow(index+2).height=28;
   }
   sheet.getRow(1).font={bold:true,color:{argb:"FFFFFFFF"}};
   sheet.getRow(1).fill={type:"pattern",pattern:"solid",fgColor:{argb:"FF17324D"}};
   sheet.views=[{state:"frozen",ySplit:1}];
   const bytes=await workbook.xlsx.writeBuffer();
   const blob=new Blob([new Uint8Array(bytes).buffer as ArrayBuffer],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
   const url=URL.createObjectURL(blob);const a=document.createElement("a");
   a.href=url;a.download="AXIMACH-Process-Directory.xlsx";a.click();URL.revokeObjectURL(url);
   onNotice("Excel workbook exported with "+exportRows.length+" process record(s).");
  }catch(error){onNotice(error instanceof Error?"Excel export failed: "+error.message:"Excel export failed.");}
 };
 const exportPdf=(exportRows:ProcessEntry[]=filtered)=>{
  const win=window.open("","_blank");
  if(!win){onNotice("Allow pop-ups to print / save the process directory as PDF.");return;}
  const esc=(value:unknown)=>String(value??"").replace(/[&<>"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch]!));
  const html=exportRows.map(row=>"<tr><td><img src='"+esc(processLogoSource(row))+"' width='32' height='32' alt='process logo'/></td><td>"+esc(row.processType)+"</td><td>"+esc(row.category)+"</td><td>"+esc(row.subcategories.join(" · "))+"</td><td>"+esc(row.vendorIds.map(id=>vendors.find(v=>v.id===id)?.company||"").join(", "))+"</td></tr>").join("");
  win.document.write("<!doctype html><html><head><title>AXIMACH Process Directory</title><style>body{font:12px Arial;padding:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #aaa;padding:8px;text-align:left;vertical-align:middle}th{background:#eef2f6}img{display:block;object-fit:contain}</style></head><body><h1>AXIMACH · Process Directory</h1><table><thead><tr><th>Logo</th><th>Process type</th><th>Category</th><th>Subcategories</th><th>Vendors</th></tr></thead><tbody>"+html+"</tbody></table></body></html>");
  win.document.close();win.focus();win.print();
 };
 return <section className="workspace-page specialized-directory process-directory-vfx">
  <div className="workspace-topline"><button className="back-link" onClick={onBack}><ArrowRight size={15}/> AXIMACH</button><span className="demo-pill"><i/> INDEPENDENT PROCESS MASTER</span></div>
  <div className="workspace-title-row"><div><div className="eyebrow"><span className="eyebrow-mark"/> MANUFACTURING / MASTER DATA</div><h1>Process Directory<span>.</span></h1><p>Define process categories, process types and up to 100 subcategories; link multiple vendors to each process.</p></div><span className="module-number">{rows.length} PROCESS RECORDS</span></div>
  <div className="module-action-bar pd-directory-toolbar"><label className="module-record-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search process, category, subcategory or vendor…"/></label><div className="pd-toolbar-actions"><button type="button" className="button-quiet compact-button" aria-expanded={showFilters} onClick={()=>setShowFilters(value=>!value)}>Filters{selectedCategoryFilters.length+selectedTypeFilters.length+selectedVendorFilters.length?` · ${selectedCategoryFilters.length+selectedTypeFilters.length+selectedVendorFilters.length}`:""}</button><button type="button" className="button-quiet compact-button" onClick={()=>{setSearch("");setSelectedCategoryFilters([]);setSelectedTypeFilters([]);setSelectedVendorFilters([]);}}>Reset</button><button type="button" className="button-primary compact-button" aria-expanded={showEditor} onClick={()=>{if(showEditor){reset();setShowEditor(false);}else setShowEditor(true);}}><Plus size={14}/>{showEditor?"Close form":"Add process"}</button></div></div>
  {showFilters&&<section className="surface-panel process-directory-filter-panel"><div className="panel-heading"><div><h3>Filter process records</h3><p>Narrow the library by category, process type or linked vendor.</p></div></div><div className="contact360-filter-grid ax-search-filter-columns"><SearchableMultiSelect id="process-directory-category-filter" label="Category" options={[...new Set(rows.map(row=>row.category))].sort().map(value=>({id:value,label:value}))} selected={selectedCategoryFilters} onChange={setSelectedCategoryFilters} emptyMeansAll/><SearchableMultiSelect id="process-directory-type-filter" label="Process type" options={[...new Set(rows.map(row=>row.processType))].sort().map(value=>({id:value,label:value}))} selected={selectedTypeFilters} onChange={setSelectedTypeFilters} emptyMeansAll/><SearchableMultiSelect id="process-directory-vendor-filter" label="Linked vendor" options={vendors.map(v=>({id:v.id,label:v.company+" · "+v.contact}))} selected={selectedVendorFilters} onChange={setSelectedVendorFilters} emptyMeansAll/></div></section>}
  {showEditor&&<section className="surface-panel">
   <div className="panel-heading"><div><h3>{editingId?"Edit process definition":"Add process definition"}</h3><p>One process type may contain up to 100 subcategories and multiple vendor assignments.</p></div></div>
   <div className="module-record-form specialized-form">
    <SearchablePicker id="process-category" label="Process category *" value={category} placeholder="Search or add a category…" options={[...new Set(rows.map(row=>row.category))].sort().map(value=>({id:value,label:value}))} onChange={value=>{setCategory(value);const related=rows.filter(row=>row.category===value);if(!related.some(row=>row.processType===processType))setProcessType("");setSubcategories("");}} allowCustom/>
    <SearchablePicker id="process-type" label="Process type *" value={rows.some(row=>row.category===category&&row.processType===processType)?category+"::"+processType:processType} placeholder="Search or add a process type…" options={rows.filter(row=>!category||row.category===category).map(row=>({id:row.category+"::"+row.processType,label:row.processType+" · "+row.category}))} onChange={value=>{const linked=rows.find(row=>row.category+"::"+row.processType===value)||rows.find(row=>row.processType===value&&(row.category===category||!category));if(linked){setProcessType(linked.processType);setCategory(linked.category);setSubcategories(linked.subcategories.join(", "));setProcessColor(resolveProcessColor(linked));}else{setProcessType(value);}}} allowCustom/>
    <div className="module-form-wide process-subcategory-editor"><SearchableMultiSelect id="process-subcategories" label="Existing subcategories" options={[...new Set(rows.filter(row=>(!category||row.category===category)&&(!processType||row.processType===processType)).flatMap(row=>row.subcategories))].sort().map(value=>({id:value,label:value}))} selected={subcategories.split(",").map(value=>value.trim()).filter(Boolean)} onChange={values=>setSubcategories(values.join(", "))} placeholder="Search subcategory…"/><label>Add subcategory <input value={subcategoryDraft} onChange={event=>setSubcategoryDraft(event.target.value)} placeholder="Type new subcategory…"/></label><button type="button" className="button-quiet compact-button" onClick={()=>{const value=subcategoryDraft.trim();const current=subcategories.split(",").map(x=>x.trim()).filter(Boolean);if(value&&!current.includes(value)&&current.length<100)setSubcategories([...current,value].join(", "));setSubcategoryDraft("");}}>＋ Add subcategory</button><small>Up to 100 separate subcategory entries per process type.</small></div>
    <div className="module-form-wide process-vendor-selection"><SearchableMultiSelect id="process-vendor-links" label="Linked vendors" options={vendors.map(v=>({id:v.id,label:v.company+" · "+v.contact}))} selected={vendorIds} onChange={setVendorIds} placeholder="Search vendor company or contact…"/><small>One process can link to multiple vendors; one vendor can link to multiple processes.</small></div>
    <label className="process-color-field module-form-wide">Process type colour<input type="color" value={processColor||processPaletteColor(category,processType)} onChange={event=>setProcessColor(event.target.value)}/><small>This colour is saved on the Process Directory definition and reused by every operation and route arrow for this process type.</small></label>
    <section className="process-icon-editor module-form-wide" aria-label="Process icon">
     <div className="process-icon-editor-heading"><div><strong>Process icon</strong><small>Choose a manufacturing illustration or upload your own. The saved icon follows this process across AXIMACH modules and connected devices.</small></div>
      <div className="process-icon-preview">
       {customProcessIcon?<img src={customProcessIcon} alt="Custom process icon preview"/>:selectedProcessIcon?<ProcessLibraryIcon item={selectedProcessIcon}/>:suggestedProcessIcon?<ProcessLibraryIcon item={suggestedProcessIcon}/>:<ProcessDirectoryArtwork label={processType||"Process"} category={category||"Manufacturing"} className="pd-process-artwork"/>}
      </div>
     </div>
     {processIconLoading&&<div className="process-icon-import-status" role="status">Preparing this icon for the shared AXIMACH process record…</div>}
     {suggestedProcessIcon&&!processIconId&&!customProcessIcon&&<div className="process-icon-suggestion"><span>Suggested icon: <b>{suggestedProcessIcon.name}</b></span><button type="button" className="button-quiet compact-button" onClick={()=>chooseProcessIcon(suggestedProcessIcon.id)}>Use suggestion</button></div>}
     <div className="process-icon-editor-actions">
      <button type="button" className="button-quiet compact-button" aria-expanded={showProcessIconPicker} onClick={()=>setShowProcessIconPicker(value=>!value)}><Layers3 size={15}/>{showProcessIconPicker?"Hide icon library":"Browse manufacturing icons"}</button>
      <label className="button-quiet compact-button process-icon-upload">Upload PNG / JPG / WebP / SVG<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,.png,.jpg,.jpeg,.webp,.svg" onChange={event=>{handleProcessIconUpload(event.target.files?.[0]);event.currentTarget.value="";}}/></label>
      {(processIconId||customProcessIcon)&&<button type="button" className="button-quiet compact-button" onClick={()=>{setProcessIconId("");setCustomProcessIcon("");setProcessIconDirty(true);}}>Use automatic icon</button>}
     </div>
     {showProcessIconPicker&&<ProcessIconLibraryPicker selectedIconId={processIconId} onSelect={id=>chooseProcessIcon(id)} onClose={()=>setShowProcessIconPicker(false)}/>}
     <small className="process-icon-editor-footnote">PNG/JPG/WebP limit: 256 KB. SVG limit: 128 KB; active content and external references are stripped before saving.</small>
    </section>
    <label className="module-form-wide">Notes<input value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Process scope or requirements"/></label>
    <div className="module-form-actions"><button className="button-primary" disabled={processIconLoading} onClick={save}><Check size={14}/>{processIconLoading?"Preparing icon…":editingId?"Save changes":"Add process"}</button><button className="button-quiet" onClick={()=>{reset();setShowEditor(false);}}>Cancel</button></div>
   </div>
  </section>}
  <section className="surface-panel">
   <div className="panel-heading"><div><h3>Process library</h3><p>{filtered.length} of {rows.length} saved records</p></div><div className="module-form-actions process-library-actions"><button className="button-quiet compact-button" onClick={()=>void exportExcel(filtered)}>Filtered Excel</button><button className="button-quiet compact-button" onClick={()=>exportPdf(filtered)}>Filtered PDF</button><button className="button-quiet compact-button" onClick={()=>exportCsv(filtered)}>Filtered CSV</button><button className="button-danger compact-button" disabled={!selectedProcessIds.length} onClick={()=>{if(!window.confirm("Permanently delete selected process definitions? Operation history will remain unchanged."))return;update(current=>({...current,processDefinitions:current.processDefinitions.filter(row=>!selectedProcessIds.includes(row.id))}));setSelectedProcessIds([]);onNotice("Selected process definitions deleted.");}}>Delete selected</button></div></div>
   {filtered.length?<><div className="module-action-bar po-bulk-actions"><label><input type="checkbox" checked={filtered.length>0&&filtered.every(row=>selectedProcessIds.includes(row.id))} onChange={event=>setSelectedProcessIds(event.target.checked?[...new Set([...selectedProcessIds,...filtered.map(row=>row.id)])]:selectedProcessIds.filter(id=>!filtered.some(row=>row.id===id)))}/> Select all visible</label><span className="module-number">{selectedProcessIds.length} selected</span><button className="button-quiet compact-button" disabled={!selectedProcessIds.length} onClick={()=>void exportExcel(rows.filter(row=>selectedProcessIds.includes(row.id)))}>Selected Excel</button><button className="button-quiet compact-button" disabled={!selectedProcessIds.length} onClick={()=>exportPdf(rows.filter(row=>selectedProcessIds.includes(row.id)))}>Selected PDF</button><button className="button-quiet compact-button" onClick={()=>void exportExcel(rows)}>All Excel</button><button className="button-quiet compact-button" onClick={()=>exportPdf(rows)}>All PDF</button><button className="button-quiet compact-button" onClick={()=>exportCsv(rows)}>All CSV</button><button className="button-quiet compact-button" onClick={()=>setSelectedProcessIds([])}>Clear</button></div><div className="specialized-record-list">{filtered.map(row=><article className="specialized-record" key={row.id} style={{"--process-accent":resolveProcessColor(row)} as CSSProperties}><label className="po-row-select"><input type="checkbox" aria-label={`Select ${row.processType} process definition`} checked={selectedProcessIds.includes(row.id)} onChange={()=>setSelectedProcessIds(current=>current.includes(row.id)?current.filter(id=>id!==row.id):[...current,row.id])}/></label><span className="specialized-record-icon"><ProcessDirectoryArtwork label={row.processType} category={row.category} imageUrl={processLogoCustomAsset(row.id)||row.artwork?.imageUrl} artwork={processLogoCustomAsset(row.id)?undefined:row.artwork} className="pd-process-artwork"/></span><div className="specialized-record-copy"><strong>{row.processType}</strong><span className="process-record-category">{row.category?.trim()||(/ndt|inspection/i.test(row.processType)?"QUALITY / NDT":"GENERAL")}</span>{artworkSearchIds.includes(row.id)&&<span className="process-artwork-search-status">Searching for a licensed process image…</span>}<p className="process-subcategory-logo-list">{row.subcategories.filter(subcategory=>subcategory.trim()).length?row.subcategories.map((subcategory,index)=>({subcategory,index})).filter(item=>item.subcategory.trim()).map(({subcategory,index})=><span className="process-subcategory-logo-chip" key={row.subcategoryIds?.[index]||subcategory}>{subcategory}</span>):<span className="process-subcategory-empty">No subcategories added</span>}</p><div className="process-record-meta"><b>VENDOR</b><span>{row.vendorIds.map(id=>vendors.find(v=>v.id===id)?.company).filter(Boolean).join(", ")||"No vendor linked"}</span></div>{row.notes&&!/^SYNTHETIC ASTER EXAMPLE PROCESS DEFINITION/i.test(row.notes.trim())&&<div className="process-record-meta"><b>NOTES</b><span>{row.notes}</span></div>}</div><div className="process-card-actions"><button className="button-quiet compact-button process-action-text process-action-icon-label" onClick={()=>onOpenIconStudio?.(row.id)} title="Assign process logo" aria-label="Add / change process logo"><Layers3 size={16}/><span>Icon</span></button><button className="button-quiet compact-button process-action-icon" onClick={()=>{edit(row);window.scrollTo({top:0,behavior:"smooth"});}} title="Edit process" aria-label="Edit process"><Edit3 size={16}/></button><button className="button-quiet compact-button process-action-text" onClick={()=>exportPdf([row])} title="Export PDF">PDF</button><button className="button-quiet compact-button process-action-text" onClick={()=>void exportExcel([row])} title="Export Excel">XLS</button><button className="button-quiet compact-button process-action-icon" onClick={()=>remove(row.id)} title="Delete process" aria-label="Delete process"><Trash2 size={16}/></button></div></article>)}</div></>:<div className="module-empty-state"><Layers3 size={24}/><h3>{search?"No matching process":"No process definitions yet"}</h3><p>Add the actual process types used in your manufacturing flow.</p></div>}
  </section>
  <section className="surface-panel mechanical-icon-inventory">
   <div className="panel-heading"><div><h3>Mechanical Icon Inventory</h3><p>{MECHANICAL_ICON_INVENTORY.length} machine, tooling, inspection and component illustrations in the shared AXIMACH visual system.</p></div><button type="button" className="button-quiet compact-button pd-inventory-toggle" aria-expanded={showIconInventory} onClick={()=>setShowIconInventory(value=>!value)}>{showIconInventory?"Hide illustrations":"Browse illustrations"}</button></div>
   {showIconInventory&&<div className="mechanical-icon-grid">{MECHANICAL_ICON_INVENTORY.map(item=><article className="mechanical-icon-card pd-art-inventory-card" key={item.glyph}><ProcessDirectoryArtwork label={item.label} category={item.application} className="pd-inventory-art"/><div><strong>{item.label}</strong><small>{item.application}</small></div></article>)}</div>}
  </section>

  <div className="module-safety-note"><ShieldCheck size={15}/><span>Process Directory is an independent master. It supplies process selectors and vendor capabilities without duplicating operational process executions.</span></div>
 </section>;
}




function PlannedCostDirectory({onNotice,onBack,initialContext}:Pick<Props,"onNotice"|"onBack"|"initialContext">){
 const {data,update}=useManufacturingData();
 const rows=activeRows(data.plannedCosts);
 const definitions=activeRows(data.processDefinitions);
 const companies=activeRows(data.companies);
 const purchaseOrders=activeRows(data.purchaseOrders);
 const components=activeRows(data.components);
 const componentParts=activeRows(data.componentParts||[]);
 const [search,setSearch]=useState("");
 const [showFilters,setShowFilters]=useState(false);
 const [editingId,setEditingId]=useState("");
 const [formError,setFormError]=useState("");
 const [companyFilters,setCompanyFilters]=useState<string[]>([]);
 const [poFilters,setPoFilters]=useState<string[]>([]);
 const [componentFilters,setComponentFilters]=useState<string[]>([]);
 const [categoryFilters,setCategoryFilters]=useState<string[]>([]);
 const [processFilters,setProcessFilters]=useState<string[]>([]);
 const [subcategoryFilters,setSubcategoryFilters]=useState<string[]>([]);
 const [companyId,setCompanyId]=useState("");
 const [companyName,setCompanyName]=useState("");
 const [poId,setPoId]=useState("");
 const [poNumber,setPoNumber]=useState("");
 const [poLineId,setPoLineId]=useState("");
 const [componentId,setComponentId]=useState("");
 const [componentName,setComponentName]=useState("");
 const [componentNumber,setComponentNumber]=useState("");
 const [processType,setProcessType]=useState("");
 const [processCategory,setProcessCategory]=useState("");
 const [processSubcategory,setProcessSubcategory]=useState("");
 const [processSubcategoryId,setProcessSubcategoryId]=useState("");
 const [plannedQty,setPlannedQty]=useState("1");
 const [unit,setUnit]=useState<"piece"|"set">("piece");
 const [plannedRate,setPlannedRate]=useState("");
 const [notes,setNotes]=useState("");
 const [extraProcesses,setExtraProcesses]=useState<Array<{id:string;processDefinitionId:string;processType:string;processCategory:string;processSubcategory:string;processSubcategoryId:string;plannedQty:string;unit:"piece"|"set";plannedRate:string}>>([]);
 const [showExtraProcesses,setShowExtraProcesses]=useState(false);

 useEffect(()=>{
  const migrate=()=>{
   const session=readServerSession(window.localStorage.getItem("aximach.scheduler.url")||"");
   if(getServerAuthMode()==="users"&&session?.user.role!=="admin")return;
   const legacy=readRows<PlannedCostEntry>("aximach.componentPlannedCost.v1");
   if(!legacy.length)return;
   update(current=>{
    const byId=new Map(current.plannedCosts.map(row=>[row.id,row]));
    let changed=false;
    for(const row of legacy){
     const old=byId.get(row.id);
     if(!old||(Date.parse(row.updatedAt||"")||0)>(Date.parse(old.updatedAt||"")||0)){byId.set(row.id,row);changed=true;}
    }
    return changed?{...current,plannedCosts:[...byId.values()]}:current;
   });
  };
  migrate();
  window.addEventListener("aximach-server-session-updated",migrate);
  return()=>window.removeEventListener("aximach-server-session-updated",migrate);
 },[update]);

 useEffect(()=>{
  setSearch("");
  setCompanyFilters(initialContext?.companyId?[initialContext.companyId]:[]);
  setPoFilters(initialContext?.poId?[initialContext.poId]:[]);
  setComponentFilters(initialContext?.componentId?[initialContext.componentId]:[]);
 },[initialContext?.companyId,initialContext?.poId,initialContext?.componentId]);

 const selectedPO=purchaseOrders.find(item=>item.id===poId);
 const selectedComponent=components.find(item=>item.id===componentId);
 const eligiblePOs=purchaseOrders.filter(po=>!companyId||po.companyId===companyId);
 const eligiblePOLines=selectedPO&&componentId
  ? selectedPO.lines.filter(line=>!line.deletedAt&&line.componentId===componentId)
  : [];
 const selectedPOLine=eligiblePOLines.find(line=>line.id===poLineId);
 const eligibleComponents=selectedPO
  ? components.filter(component=>selectedPO.lines.some(line=>!line.deletedAt&&line.componentId===component.id))
  : components;
 const processCategories=[...new Set(definitions.map(item=>item.category))].sort();
 const eligibleProcessTypes=definitions.filter(item=>!processCategory||item.category===processCategory);
 const selectedPrimaryDefinition=definitions.find(item=>item.processType===processType&&item.category===processCategory);
 const poLineDescription=(line:{allocationLevel?:"component"|"part";partId?:string;quantity:number},componentIdValue:string)=>{
  if(line.allocationLevel==="part"&&line.partId){
   const part=componentParts.find(item=>item.id===line.partId);
   if(part)return (part.partNumber?part.partNumber+" · ":"")+part.name;
   return "Part-specific allocation";
  }
  return "Component-level allocation";
 };
 const amount=(qty:string|number,rate:string|number)=>calculatePlannedCostAmount(qty,rate);
 const filtered=useMemo(()=>rows.filter(row=>{
  const companyMatch=!companyFilters.length||companyFilters.includes(row.companyId||companies.find(item=>item.name.trim().toLowerCase()===(row.companyName||"").trim().toLowerCase())?.id||"");
  const poMatch=!poFilters.length||poFilters.includes(row.poId||purchaseOrders.find(item=>item.number.trim().toLowerCase()===(row.poNumber||"").trim().toLowerCase())?.id||"");
  const componentMatch=!componentFilters.length||componentFilters.includes(row.componentId||components.find(item=>item.partNumber.trim().toLowerCase()===row.componentNumber.trim().toLowerCase()||item.name.trim().toLowerCase()===row.componentName.trim().toLowerCase())?.id||"");
  return ((row.companyName||"")+" "+(row.poNumber||"")+" "+row.componentName+" "+row.componentNumber+" "+row.processType+" "+row.processCategory+" "+(row.processSubcategory||"")+" "+(row.notes||"")).toLowerCase().includes(search.toLowerCase().trim())
   &&companyMatch&&poMatch&&componentMatch
   &&(!categoryFilters.length||categoryFilters.includes(row.processCategory))
   &&(!processFilters.length||processFilters.includes(row.processType))
   &&(!subcategoryFilters.length||subcategoryFilters.includes(row.processSubcategory||""));
 }),[rows,search,companyFilters,poFilters,componentFilters,categoryFilters,processFilters,subcategoryFilters,companies,purchaseOrders,components]);

 const primaryDraft={processDefinitionId:selectedPrimaryDefinition?.id||"",processType,processCategory,processSubcategory,processSubcategoryId,plannedQty,unit,plannedRate};
 const draftRows=[primaryDraft,...extraProcesses];
 const draftValidation=validatePlannedCostRows(draftRows);
 const registerTotal=filtered.reduce((sum,row)=>sum+(amount(row.plannedQty,row.plannedRate)??0),0);
 const registerComponents=new Set(filtered.map(row=>row.componentId||row.componentNumber||row.componentName).filter(Boolean)).size;
 const poBoundCount=filtered.filter(row=>row.poId).length;
 const ambiguousLegacyCount=filtered.filter(row=>row.poId&&!row.poLineId).length;
 const filterCount=companyFilters.length+poFilters.length+componentFilters.length+categoryFilters.length+processFilters.length+subcategoryFilters.length;

 const reset=()=>{
  setEditingId("");setFormError("");
  setCompanyId("");setCompanyName("");setPoId("");setPoNumber("");setPoLineId("");
  setComponentId("");setComponentName("");setComponentNumber("");
  setProcessType("");setProcessCategory("");setProcessSubcategory("");setProcessSubcategoryId("");
  setPlannedQty("1");setUnit("piece");setPlannedRate("");setNotes("");setExtraProcesses([]);setShowExtraProcesses(false);
 };
 const setPrimaryProcess=(value:string)=>{
  const def=definitions.find(item=>item.processType===value&&item.category===processCategory)
   ||definitions.find(item=>item.processType===value);
  setProcessType(value);setProcessCategory(def?.category||processCategory);
  setProcessSubcategory("");setProcessSubcategoryId("");
 };
 const handleCompanyChange=(value:string)=>{
  const item=companies.find(row=>row.id===value);
  setCompanyId(value);setCompanyName(item?.name||"");
  setPoId("");setPoNumber("");setPoLineId("");
  setComponentId("");setComponentName("");setComponentNumber("");
  setFormError("");
 };
 const handlePOChange=(value:string)=>{
  const item=purchaseOrders.find(row=>row.id===value);
  const company=companies.find(row=>row.id===item?.companyId);
  setPoId(value);setPoNumber(item?.number||"");
  if(item&&company){setCompanyId(company.id);setCompanyName(company.name);}
  setPoLineId("");setComponentId("");setComponentName("");setComponentNumber("");
  setPlannedQty("1");setUnit("piece");setFormError("");
 };
 const handleComponentChange=(value:string)=>{
  const item=components.find(row=>row.id===value);
  setComponentId(value);setComponentName(item?.name||"");setComponentNumber(item?.partNumber||"");
  if(item?.companyId){
   const company=companies.find(row=>row.id===item.companyId);
   if(company){setCompanyId(company.id);setCompanyName(company.name);}
  }else if(selectedPO){
   const company=companies.find(row=>row.id===selectedPO.companyId);
   if(company){setCompanyId(company.id);setCompanyName(company.name);}
  }
  const lines=selectedPO?.lines.filter(line=>!line.deletedAt&&line.componentId===value)||[];
  const uniqueLine=lines.length===1?lines[0]:undefined;
  setPoLineId(uniqueLine?.id||"");
  setPlannedQty(uniqueLine?String(uniqueLine.quantity):"1");
  setUnit(item?.salePriceUnit==="set"?"set":"piece");
  setExtraProcesses(current=>current.map(row=>({...row,plannedQty:uniqueLine?String(uniqueLine.quantity):"1",unit:item?.salePriceUnit==="set"?"set":"piece"})));
  setFormError("");
 };
 const handlePOLineChange=(value:string)=>{
  const line=eligiblePOLines.find(item=>item.id===value);
  setPoLineId(value);
  if(line){
   setPlannedQty(String(line.quantity));
   setUnit(selectedComponent?.salePriceUnit==="set"?"set":"piece");
   setExtraProcesses(current=>current.map(row=>({...row,plannedQty:String(line.quantity),unit:selectedComponent?.salePriceUnit==="set"?"set":"piece"})));
  }
  setFormError("");
 };
 const addProcessRow=()=>{
  setShowExtraProcesses(true);
  setExtraProcesses(current=>[...current,{
   id:makeId("planned-row"),processDefinitionId:"",processType:"",processCategory:"",
   processSubcategory:"",processSubcategoryId:"",
   plannedQty:selectedPOLine?String(selectedPOLine.quantity):"1",
   unit:selectedComponent?.salePriceUnit==="set"?"set":"piece",plannedRate:""
  }]);
 };
 const updateExtra=(id:string,patch:Partial<(typeof extraProcesses)[number]>)=>
  setExtraProcesses(current=>current.map(row=>row.id===id?{...row,...patch}:row));

 const save=()=>{
  setFormError("");
  const component=components.find(item=>item.id===componentId);
  const company=companies.find(item=>item.id===companyId);
  const po=selectedPO;
  const poLine=selectedPOLine;
  const contextErrors:string[]=[];
  if(!component)contextErrors.push("Select an active component from Component Master.");
  if(companyId&&!company)contextErrors.push("The selected company is no longer active. Select a current company.");
  if(poId&&!po)contextErrors.push("The selected purchase order is no longer active. Select a current PO.");
  if(po&&companyId&&po.companyId!==companyId)contextErrors.push("The selected PO does not belong to the selected company.");
  if(component?.companyId&&companyId&&component.companyId!==companyId)contextErrors.push("The selected component belongs to a different company.");
  if(po&&component&&!po.lines.some(line=>!line.deletedAt&&line.componentId===component.id))contextErrors.push("The selected component is not on this purchase order.");
  if(po&&!poLine)contextErrors.push("Select the exact PO component / part line before saving a PO-linked planned cost.");
  if(poLine&&poLine.componentId!==componentId)contextErrors.push("The selected PO line does not belong to the selected component.");
  if(!poId&&poLineId)contextErrors.push("Clear the PO line or select its purchase order.");
  const rowValidation=validatePlannedCostRows(draftRows);
  const definitionErrors:string[]=[];
  draftRows.forEach((row,index)=>{
   const label=index===0?"Primary process":"Process row "+(index+1);
   const definition=definitions.find(item=>item.id===row.processDefinitionId);
   if(!definition||definition.processType!==row.processType||definition.category!==row.processCategory){
    definitionErrors.push(label+": the selected process definition is unavailable or no longer matches. Re-select it from Process Directory.");
    return;
   }
   if(row.processSubcategoryId){
    const subIndex=definition.subcategories.findIndex((_,sub)=>(
     (definition.subcategoryIds?.[sub]||definition.id+"-subprocess-"+String(sub+1).padStart(3,"0"))===row.processSubcategoryId
    ));
    if(subIndex<0||definition.subcategories[subIndex]!==row.processSubcategory){
     definitionErrors.push(label+": the selected subcategory no longer belongs to this process definition. Re-select it.");
    }
   }else if(row.processSubcategory){
    definitionErrors.push(label+": re-select the subcategory from the linked Process Directory.");
   }
  });
  const allErrors=[...contextErrors,...rowValidation.errors,...definitionErrors];
  if(allErrors.length){
   setFormError(allErrors.join(" "));
   onNotice(allErrors[0]);
   return;
  }
  if(!component)return;

  const stamp=nowIso();
  const existing=editingId?rows.find(row=>row.id===editingId):undefined;
  const created:PlannedCostEntry[]=draftRows.map((row,index)=>{
   const definition=definitions.find(item=>item.id===row.processDefinitionId)!;
   const subcategoryIndex=definition.subcategories.findIndex((_,sub)=>(
    (definition.subcategoryIds?.[sub]||definition.id+"-subprocess-"+String(sub+1).padStart(3,"0"))===row.processSubcategoryId
   ));
   const stableSubcategoryId=row.processSubcategoryId||(subcategoryIndex>=0
    ?definition.subcategoryIds?.[subcategoryIndex]||definition.id+"-subprocess-"+String(subcategoryIndex+1).padStart(3,"0")
    :undefined);
   const old=index===0?existing:undefined;
   return {
    id:old?.id||makeId("planned-cost"),
    companyId:companyId||undefined,poId:poId||undefined,poLineId:poId?poLineId:undefined,
    componentId:component.id,processDefinitionId:definition.id,processSubcategoryId:stableSubcategoryId,
    companyName:company?.name||companyName.trim(),poNumber:po?.number||poNumber.trim(),
    componentName:component.name,componentNumber:component.partNumber,
    processType:row.processType.trim(),processCategory:row.processCategory.trim(),processSubcategory:row.processSubcategory.trim(),
    plannedQty:Number(row.plannedQty),unit:row.unit,plannedRate:Number(row.plannedRate),
    notes:notes.trim(),createdAt:old?.createdAt||stamp,updatedAt:stamp
   };
  });
  const replacedIds=new Set(created.map(row=>row.id));
  update(current=>({...current,plannedCosts:[...created,...current.plannedCosts.filter(row=>!replacedIds.has(row.id))]}));
  const savedTotal=rowValidation.total;
  const savedComponent=component.partNumber+" · "+component.name;
  reset();
  onNotice((existing?"Planned process cost updated. ":"")+created.length+" planned process cost row(s) saved for "+savedComponent+" · "+money(savedTotal)+".");
 };

 const edit=(row:PlannedCostEntry)=>{
  const component=components.find(item=>item.id===row.componentId)
   ||components.find(item=>item.partNumber.trim().toLowerCase()===row.componentNumber.trim().toLowerCase()
    ||item.name.trim().toLowerCase()===row.componentName.trim().toLowerCase());
  const po=purchaseOrders.find(item=>item.id===row.poId)
   ||purchaseOrders.find(item=>item.number.trim().toLowerCase()===(row.poNumber||"").trim().toLowerCase());
  const company=companies.find(item=>item.id===row.companyId)
   ||companies.find(item=>item.name.trim().toLowerCase()===(row.companyName||"").trim().toLowerCase());
  const definition=definitions.find(item=>item.id===row.processDefinitionId)
   ||definitions.find(item=>item.processType.trim().toLowerCase()===row.processType.trim().toLowerCase()&&item.category.trim().toLowerCase()===row.processCategory.trim().toLowerCase());
  const lineMatches=po&&component?po.lines.filter(line=>!line.deletedAt&&line.componentId===component.id):[];
  const legacyUniqueLine=!row.poLineId&&lineMatches.length===1?lineMatches[0]:undefined;
  setEditingId(row.id);setFormError("");
  setCompanyId(row.companyId||company?.id||component?.companyId||po?.companyId||"");
  setCompanyName(company?.name||row.companyName||"");
  setPoId(po?.id||"");setPoNumber(po?.number||row.poNumber||"");
  setPoLineId(row.poLineId||legacyUniqueLine?.id||"");
  setComponentId(component?.id||"");setComponentName(component?.name||row.componentName);setComponentNumber(component?.partNumber||row.componentNumber);
  setProcessType(definition?.processType||row.processType);
  setProcessCategory(definition?.category||row.processCategory);
  const subIndex=definition?.subcategories.findIndex(value=>value===row.processSubcategory)??-1;
  setProcessSubcategory(row.processSubcategory||"");
  setProcessSubcategoryId(row.processSubcategoryId||(definition&&subIndex>=0?(definition.subcategoryIds?.[subIndex]||definition.id+"-subprocess-"+String(subIndex+1).padStart(3,"0")):""));
  setPlannedQty(String(row.plannedQty));setUnit(row.unit);setPlannedRate(String(row.plannedRate));setNotes(row.notes||"");
  setExtraProcesses([]);setShowExtraProcesses(false);
  setShowFilters(false);
  window.scrollTo({top:0,behavior:"smooth"});
 };
 const remove=(id:string)=>{
  if(!window.confirm("Archive this planned-cost record? Its saved history will be retained."))return;
  const stamp=nowIso();
  update(current=>({...current,plannedCosts:current.plannedCosts.map(row=>row.id===id?{...row,deletedAt:stamp,updatedAt:stamp}:row)}));
  if(editingId===id)reset();
  onNotice("Planned-cost record archived. Historical costing references remain available.");
 };

 const exportCsv=()=>{
  const quote=(value:unknown)=>'"'+String(value??"").replace(/"/g,'""')+'"';
  const lines=[
   ["Company","PO","PO line","Component","Component number","Process","Category","Subcategory","Quantity","Unit","Planned rate (INR)","Planned amount (INR)","Notes"].map(quote).join(","),
   ...filtered.map(row=>[
    row.companyName,row.poNumber,row.poLineId||"",row.componentName,row.componentNumber,row.processType,row.processCategory,
    row.processSubcategory||"",row.plannedQty,row.unit,row.plannedRate,amount(row.plannedQty,row.plannedRate)??"",row.notes
   ].map(quote).join(","))
  ];
  const url=URL.createObjectURL(new Blob(["\uFEFF"+lines.join("\r\n")],{type:"text/csv;charset=utf-8"}));
  const anchor=document.createElement("a");anchor.href=url;anchor.download="AXIMACH-Planned-Cost.csv";anchor.click();URL.revokeObjectURL(url);
  onNotice("CSV exported: "+filtered.length+" planned-cost records.");
 };
 const exportExcel=async()=>{
  try{
   const workbook=new ExcelJS.Workbook();workbook.creator="AXIMACH";workbook.created=new Date();
   const sheet=workbook.addWorksheet("Planned Cost");
   sheet.columns=[
    {header:"Company",key:"company",width:26},{header:"PO",key:"po",width:18},{header:"PO Line ID",key:"poLine",width:22},
    {header:"Component",key:"component",width:28},{header:"Component Number",key:"componentNumber",width:20},
    {header:"Process",key:"process",width:24},{header:"Category",key:"category",width:20},{header:"Subcategory",key:"subcategory",width:22},
    {header:"Quantity",key:"quantity",width:14},{header:"Unit",key:"unit",width:12},{header:"Planned Rate (INR)",key:"rate",width:18},
    {header:"Planned Amount (INR)",key:"amount",width:20},{header:"Notes",key:"notes",width:40}
   ];
   sheet.addRows(filtered.map(row=>({
    company:row.companyName||"",po:row.poNumber||"",poLine:row.poLineId||"",component:row.componentName,componentNumber:row.componentNumber,
    process:row.processType,category:row.processCategory,subcategory:row.processSubcategory||"",quantity:row.plannedQty,unit:row.unit,
    rate:row.plannedRate,amount:amount(row.plannedQty,row.plannedRate)??0,notes:row.notes||""
   })));
   sheet.getRow(1).font={bold:true,color:{argb:"FFFFFFFF"}};
   sheet.getRow(1).fill={type:"pattern",pattern:"solid",fgColor:{argb:"FF17324D"}};
   sheet.getColumn(11).numFmt='"₹"#,##0.00';sheet.getColumn(12).numFmt='"₹"#,##0.00';
   sheet.views=[{state:"frozen",ySplit:1}];sheet.autoFilter={from:"A1",to:"M1"};
   const bytes=await workbook.xlsx.writeBuffer();
   const blob=new Blob([new Uint8Array(bytes).buffer as ArrayBuffer],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
   const url=URL.createObjectURL(blob);const anchor=document.createElement("a");
   anchor.href=url;anchor.download="AXIMACH-Planned-Cost.xlsx";anchor.click();URL.revokeObjectURL(url);
   onNotice("Excel exported: "+filtered.length+" planned-cost records.");
  }catch(error){onNotice(error instanceof Error?"Excel export failed: "+error.message:"Excel export failed.");}
 };
 const exportPdf=()=>{
  const win=window.open("","_blank");
  if(!win){onNotice("Allow pop-ups to print / save the planned-cost register as PDF.");return;}
  const esc=(value:unknown)=>String(value??"").replace(/[&<>"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch]!));
  const tableRows=filtered.map(row=>"<tr><td>"+esc(row.companyName||"—")+"</td><td>"+esc(row.poNumber||"—")+"</td><td>"+esc(row.componentNumber)+" · "+esc(row.componentName)+"</td><td>"+esc(row.processType)+"</td><td>"+esc(row.processCategory)+"</td><td>"+esc(row.processSubcategory||"—")+"</td><td>"+esc(row.plannedQty)+" "+esc(row.unit)+"</td><td>"+esc(money(row.plannedRate))+"</td><td>"+esc(money(amount(row.plannedQty,row.plannedRate)??0))+"</td></tr>").join("");
  win.document.write("<!doctype html><html><head><title>AXIMACH Planned Cost</title><style>body{font:12px 'Segoe UI',Arial,sans-serif;color:#182c3a;padding:24px}h1{font-size:22px;margin:0 0 6px}p{color:#536975;margin:0 0 18px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #cbd6da;padding:8px;text-align:left;vertical-align:top}th{background:#eaf0f1}td:nth-last-child(-n+2){text-align:right;white-space:nowrap}@media print{body{padding:0}}</style></head><body><h1>AXIMACH · Planned Cost Register</h1><p>"+filtered.length+" records · Total "+esc(money(registerTotal))+"</p><table><thead><tr><th>Company</th><th>PO</th><th>Component</th><th>Process</th><th>Category</th><th>Subcategory</th><th>Quantity</th><th>Rate</th><th>Amount</th></tr></thead><tbody>"+tableRows+"</tbody></table></body></html>");
  win.document.close();win.focus();win.print();
 };
 const resetFilters=()=>{
  setSearch("");setCompanyFilters([]);setPoFilters([]);setComponentFilters([]);
  setCategoryFilters([]);setProcessFilters([]);setSubcategoryFilters([]);
 };

 return <section className="workspace-page specialized-directory planned-cost-directory">
  <div className="workspace-topline">
   <button className="back-link" onClick={onBack}><ArrowRight size={15}/> Command centre</button>
   <span className="demo-pill"><i/> LINKED COST DIRECTORY</span>
   <span className="module-number">{rows.length} PLANNED COST RECORDS</span>
  </div>
  <div className="workspace-title-row">
   <div>
    <div className="eyebrow"><span className="eyebrow-mark"/> FINANCE / PLANNING REFERENCE</div>
    <h1>Planned Cost<span>.</span></h1>
    <p>Set process rates for a component or exact purchase-order line. Planned values stay separate from actual costs.</p>
   </div>
  </div>

  <div className="module-action-bar planned-cost-toolbar">
   <label className="module-record-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search company, PO, component, process or subcategory…"/></label>
   <div className="planned-cost-toolbar-actions">
    <button type="button" className="button-quiet compact-button" aria-expanded={showFilters} onClick={()=>setShowFilters(value=>!value)}>Filters{filterCount?" · "+filterCount:""}</button>
    <button type="button" className="button-quiet compact-button" onClick={exportCsv}><FileText size={13}/> CSV</button>
    <button type="button" className="button-quiet compact-button" onClick={()=>void exportExcel()}><FileDown size={13}/> Excel</button>
    <button type="button" className="button-quiet compact-button" onClick={exportPdf}><FileText size={13}/> PDF</button>
    <button type="button" className="button-quiet compact-button" onClick={resetFilters}><X size={13}/> Clear</button>
   </div>
  </div>

  {showFilters&&<section className="surface-panel planned-cost-filter-panel">
   <div className="panel-heading">
    <div><h3>Planned cost filters</h3><p>Combine company, PO, component, process category, process type and subcategory.</p></div>
    <button type="button" className="button-quiet compact-button" onClick={resetFilters}>Clear selections</button>
   </div>
   <div className="contact360-filter-grid ax-search-filter-columns">
    <SearchableMultiSelect id="planned-cost-company-filter" label="Company" options={companies.map(item=>({id:item.id,label:item.name}))} selected={companyFilters} onChange={setCompanyFilters} emptyMeansAll/>
    <SearchableMultiSelect id="planned-cost-po-filter" label="Purchase order" options={purchaseOrders.map(item=>({id:item.id,label:item.number+" · "+(companies.find(company=>company.id===item.companyId)?.name||"Company")}))} selected={poFilters} onChange={setPoFilters} emptyMeansAll/>
    <SearchableMultiSelect id="planned-cost-component-filter" label="Component" options={components.map(item=>({id:item.id,label:item.partNumber+" · "+item.name}))} selected={componentFilters} onChange={setComponentFilters} emptyMeansAll/>
    <SearchableMultiSelect id="planned-cost-category-filter" label="Process category" options={processCategories.map(value=>({id:value,label:value}))} selected={categoryFilters} onChange={setCategoryFilters} emptyMeansAll/>
    <SearchableMultiSelect id="planned-cost-process-filter" label="Process type" options={[...new Set(definitions.map(item=>item.processType))].sort().map(value=>({id:value,label:value}))} selected={processFilters} onChange={setProcessFilters} emptyMeansAll/>
    <SearchableMultiSelect id="planned-cost-subcategory-filter" label="Process subcategory" options={[...new Set(rows.map(row=>row.processSubcategory||"").filter(Boolean))].sort().map(value=>({id:value,label:value}))} selected={subcategoryFilters} onChange={setSubcategoryFilters} emptyMeansAll/>
   </div>
  </section>}

  <section className="planned-cost-kpis" aria-label="Planned cost register summary">
   <div><span>VISIBLE RECORDS</span><strong>{filtered.length}</strong><small>of {rows.length} saved</small></div>
   <div><span>PLANNED TOTAL</span><strong>{money(registerTotal)}</strong><small>Quantity × rate</small></div>
   <div><span>REGISTER COVERAGE</span><strong>{registerComponents} components</strong><small>{poBoundCount} PO-linked · {ambiguousLegacyCount} legacy PO rows without a line ID</small></div>
  </section>

  <section className="surface-panel planned-cost-editor-panel">
   <div className="panel-heading">
    <div>
     <div className="eyebrow"><span className="eyebrow-mark"/> PLANNING WORKBENCH</div>
     <h3>{editingId?"Edit planned process cost":"Create component planned cost"}</h3>
     <p>Choose master records first. When a PO is selected, assign the exact PO component / part line before saving.</p>
    </div>
    {editingId&&<button type="button" className="button-quiet compact-button" onClick={reset}>Cancel edit</button>}
   </div>
   {formError&&<div className="planned-cost-form-error" role="alert"><strong>Check the planned cost details</strong><span>{formError}</span></div>}
   <div className="planned-cost-context-grid">
    <SearchablePicker id="planned-company" label="Company" value={companyId} placeholder="Search company name…" options={companies.map(item=>({id:item.id,label:item.name+" · "+(item.gstin||"GSTIN not set")}))} onChange={handleCompanyChange}/>
    <SearchablePicker id="planned-po" label="Purchase order (optional)" value={poId} placeholder="Search PO number…" options={eligiblePOs.map(item=>({id:item.id,label:item.number+" · "+(companies.find(row=>row.id===item.companyId)?.name||"Company")}))} onChange={handlePOChange}/>
    <div className="planned-cost-component-field">
     <div className="planned-cost-field-heading"><span>Component *</span>{selectedComponent&&<ComponentIcon componentId={selectedComponent.id} componentName={selectedComponent.name+" "+selectedComponent.partNumber}/>}</div>
     <SearchablePicker id="planned-component" label="Component" value={componentId} placeholder="Search part number or component name…" options={eligibleComponents.map(item=>({id:item.id,label:item.partNumber+" · "+item.name}))} onChange={handleComponentChange}/>
    </div>
    {poId&&<div className="planned-cost-po-line-field">
     <SearchablePicker id="planned-po-line" label="Exact PO component / part line *" value={poLineId} placeholder="Select the exact PO line…" options={eligiblePOLines.map(line=>({id:line.id,label:poNumber+" · "+poLineDescription(line,componentId)+" · Qty "+line.quantity+" "+(selectedComponent?.salePriceUnit==="set"?"sets":"pieces")}))} onChange={handlePOLineChange}/>
     {selectedPOLine&&<small>Ordered quantity {selectedPOLine.quantity.toLocaleString("en-IN")} {selectedComponent?.salePriceUnit==="set"?"sets":"pieces"} · {poLineDescription(selectedPOLine,componentId)}</small>}
     {!selectedPOLine&&componentId&&eligiblePOLines.length>1&&<small>Multiple PO lines exist for this component. Select the correct line to prevent costing allocation errors.</small>}
    </div>}
   </div>
   <div className="planned-cost-process-section">
    <div className="planned-cost-section-heading">
     <div><h4>Primary process cost</h4><p>Process identity comes directly from the Process Directory.</p></div>
    </div>
    <div className="planned-cost-row-grid">
     <SearchablePicker id="planned-process-category" label="Process category *" value={processCategory} placeholder="Search Process Directory category…" options={processCategories.map(value=>({id:value,label:value}))} onChange={value=>{setProcessCategory(value);setProcessType("");setProcessSubcategory("");setProcessSubcategoryId("");setFormError("");}}/>
     <SearchablePicker id="planned-process-type" label="Process type *" value={processType} placeholder="Search process type…" options={eligibleProcessTypes.map(item=>({id:item.processType,label:item.processType}))} onChange={setPrimaryProcess}/>
     <SearchablePicker id="planned-process-subcategory" label="Process subcategory" value={processSubcategoryId} placeholder="Select a linked subcategory…" options={selectedPrimaryDefinition?selectedPrimaryDefinition.subcategories.map((value,index)=>({id:selectedPrimaryDefinition.subcategoryIds?.[index]||selectedPrimaryDefinition.id+"-subprocess-"+String(index+1).padStart(3,"0"),label:value})):[]} onChange={value=>{
      const definition=selectedPrimaryDefinition;
      const index=definition?definition.subcategories.findIndex((_,i)=>(definition.subcategoryIds?.[i]||definition.id+"-subprocess-"+String(i+1).padStart(3,"0"))===value):-1;
      setProcessSubcategoryId(value);setProcessSubcategory(definition?.subcategories[index]||"");
     }}/>
     <label>Planned quantity *<input type="number" min="0.001" step="any" value={plannedQty} onChange={e=>setPlannedQty(e.target.value)} placeholder="e.g. PO quantity"/></label>
     <label>Unit<select value={unit} onChange={e=>setUnit(e.target.value as "piece"|"set")}><option value="piece">Piece</option><option value="set">Set</option></select></label>
     <label>Planned rate (₹ / unit) *<input type="number" min="0" step="0.01" value={plannedRate} onChange={e=>setPlannedRate(e.target.value)} placeholder="Enter 0 if no charge"/></label>
    </div>
    {selectedPrimaryDefinition&&<div className="planned-cost-process-identity">
     <ProcessDirectoryArtwork label={selectedPrimaryDefinition.processType+(processSubcategory?" · "+processSubcategory:"")} category={selectedPrimaryDefinition.category} imageUrl={processLogoCustomAsset(selectedPrimaryDefinition.id)||selectedPrimaryDefinition.artwork?.imageUrl} artwork={processLogoCustomAsset(selectedPrimaryDefinition.id)?undefined:selectedPrimaryDefinition.artwork} className="pd-process-artwork planned-cost-process-artwork"/>
     <div><strong>{selectedPrimaryDefinition.processType}</strong><small>{selectedPrimaryDefinition.category}{processSubcategory?" · "+processSubcategory:""} · Process Directory identity</small></div>
     <div className="planned-cost-line-amount"><span>PLANNED AMOUNT</span><strong>{amount(plannedQty,plannedRate)===null?"—":money(amount(plannedQty,plannedRate)!)}</strong></div>
    </div>}
   </div>

   <div className="planned-cost-multiple-lines">
    <div className="planned-cost-section-heading">
     <div><h4>Additional process rows</h4><p>{extraProcesses.length?extraProcesses.length+" extra row(s) added":"Only add another process when the component route needs it."}</p></div>
     <button type="button" className="button-quiet compact-button" aria-expanded={showExtraProcesses} onClick={()=>extraProcesses.length?setShowExtraProcesses(value=>!value):addProcessRow()}><Plus size={14}/> {extraProcesses.length?(showExtraProcesses?"Hide rows":"Show "+extraProcesses.length+" rows"):"Add process row"}</button>
    </div>
    {showExtraProcesses&&extraProcesses.map((row,index)=>{
     const def=definitions.find(item=>item.id===row.processDefinitionId)||definitions.find(item=>item.processType.trim().toLowerCase()===row.processType.trim().toLowerCase()&&item.category.trim().toLowerCase()===row.processCategory.trim().toLowerCase());
     const rowAmount=amount(row.plannedQty,row.plannedRate);
     return <div className="planned-cost-process-row-card" key={row.id}>
      <div className="planned-cost-process-row-head"><span>PROCESS {String(index+2).padStart(2,"0")}</span><button type="button" className="planned-cost-remove-row" onClick={()=>setExtraProcesses(current=>current.filter(item=>item.id!==row.id))}><Trash2 size={14}/> Remove</button></div>
      <div className="planned-cost-row-grid">
       <SearchablePicker id={"planned-extra-category-"+row.id} label="Process category *" value={row.processCategory} placeholder="Search category…" options={processCategories.map(value=>({id:value,label:value}))} onChange={value=>updateExtra(row.id,{processCategory:value,processDefinitionId:"",processType:"",processSubcategory:"",processSubcategoryId:""})}/>
       <SearchablePicker id={"planned-extra-process-"+row.id} label="Process type *" value={row.processDefinitionId} placeholder="Select process…" options={definitions.filter(item=>!row.processCategory||item.category===row.processCategory).map(item=>({id:item.id,label:item.processType+" · "+item.category}))} onChange={value=>{
        const next=definitions.find(item=>item.id===value);
        updateExtra(row.id,{processDefinitionId:next?.id||"",processType:next?.processType||"",processCategory:next?.category||row.processCategory,processSubcategory:"",processSubcategoryId:""});
       }}/>
       <SearchablePicker id={"planned-extra-subcategory-"+row.id} label="Process subcategory" value={row.processSubcategoryId} placeholder="Select linked subcategory…" options={(def?.subcategories||[]).map((value,subIndex)=>({id:def?.subcategoryIds?.[subIndex]||def?.id+"-subprocess-"+String(subIndex+1).padStart(3,"0"),label:value}))} onChange={value=>{
        const subIndex=def?.subcategories.findIndex((_,i)=>(def.subcategoryIds?.[i]||def.id+"-subprocess-"+String(i+1).padStart(3,"0"))===value)??-1;
        updateExtra(row.id,{processSubcategoryId:value,processSubcategory:def?.subcategories[subIndex]||""});
       }}/>
       <label>Quantity *<input type="number" min="0.001" step="any" value={row.plannedQty} onChange={e=>updateExtra(row.id,{plannedQty:e.target.value})}/></label>
       <label>Unit<select value={row.unit} onChange={e=>updateExtra(row.id,{unit:e.target.value as "piece"|"set"})}><option value="piece">Piece</option><option value="set">Set</option></select></label>
       <label>Planned rate (₹ / unit) *<input type="number" min="0" step="0.01" value={row.plannedRate} onChange={e=>updateExtra(row.id,{plannedRate:e.target.value})} placeholder="Enter 0 if no charge"/></label>
      </div>
      <div className="planned-cost-process-identity">
       <ProcessDirectoryArtwork label={(def?.processType||row.processType||"Manufacturing process")+(row.processSubcategory?" · "+row.processSubcategory:"")} category={def?.category||row.processCategory} imageUrl={def?(processLogoCustomAsset(def.id)||def.artwork?.imageUrl||""):""} artwork={def&&!processLogoCustomAsset(def.id)?def.artwork:undefined} className="pd-process-artwork planned-cost-process-artwork"/>
       <div><strong>{def?.processType||row.processType||"Process not selected"}</strong><small>{def?def.category+(row.processSubcategory?" · "+row.processSubcategory:""):row.processCategory||"Choose a process from the Process Directory"}</small></div>
       <div className="planned-cost-line-amount"><span>PLANNED AMOUNT</span><strong>{rowAmount===null?"—":money(rowAmount)}</strong></div>
      </div>
     </div>;
    })}
   </div>

   <div className="planned-cost-notes-row"><label>Notes / rate basis<input value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Vendor quote, estimate basis, assumptions or validity…"/></label></div>
   <div className="planned-cost-savebar">
    <div><span>PLANNED GROUP TOTAL</span><strong>{draftValidation.valid?money(draftValidation.total):"Complete required fields"}</strong><small>{draftRows.length} process row(s) · rate × planned quantity · material / transport costs remain separate</small></div>
    <div>
     <button type="button" className="button-primary" onClick={save}>{editingId?<Check size={14}/> : <Plus size={14}/>} {editingId?"Update planned cost":"Save "+draftRows.length+" process row(s)"}</button>
     {editingId&&<button type="button" className="button-quiet compact-button" onClick={reset}>Cancel</button>}
    </div>
   </div>
  </section>

  {componentId&&<details className="planned-cost-material-details">
   <summary><span>Material and cutting costs</span><small>Optional · kept separate from process rates</small></summary>
   <PartMaterialCostingPanel key={componentId+"-"+poId} scope="planned-cost" companyId={companyId} poId={poId} componentId={componentId} componentName={componentName} componentNumber={componentNumber} onNotice={onNotice}/>
  </details>}

  <section className="surface-panel planned-cost-register-panel">
   <div className="panel-heading">
    <div><div className="eyebrow"><span className="eyebrow-mark"/> SAVED COST REFERENCES</div><h3>Planned cost register</h3><p>{filtered.length} of {rows.length} saved process cost rows · {money(registerTotal)} visible planned amount</p></div>
    <span className="module-number">{filtered.length} ROWS</span>
   </div>
   {filtered.length?<div className="planned-cost-register-grid">
    {filtered.map(row=>{
     const rowPO=purchaseOrders.find(item=>item.id===row.poId);
     const processDefinition=definitions.find(item=>item.id===row.processDefinitionId)||definitions.find(item=>item.processType.trim().toLowerCase()===row.processType.trim().toLowerCase()&&item.category.trim().toLowerCase()===row.processCategory.trim().toLowerCase());
     const processLogo=processDefinition?processLogoCustomAsset(processDefinition.id):"";
     const rowLine=rowPO?.lines.find(line=>line.id===row.poLineId);
     const rowPart=rowLine?.partId?componentParts.find(part=>part.id===rowLine.partId):undefined;
     const rowAmount=amount(row.plannedQty,row.plannedRate)??0;
     const allocationLabel=row.poLineId?(rowPart?"PART LINE · "+rowPart.partNumber:"PO COMPONENT LINE"):row.poId?"PO LINE NOT LINKED":"COMPONENT BENCHMARK";
     return <article className="planned-cost-record-card" key={row.id}>
      <div className="planned-cost-record-top">
       <div className="planned-cost-record-component">
        <ComponentIcon componentId={row.componentId} componentName={row.componentName+" "+row.componentNumber}/>
        <div><span>COMPONENT</span><strong>{row.componentNumber} · {row.componentName}</strong><small>{row.companyName||"Company not linked"}</small></div>
       </div>
       <div className="planned-cost-record-total"><span>PLANNED AMOUNT</span><strong>{money(rowAmount)}</strong></div>
      </div>
      <div className="planned-cost-record-process">
       <ProcessDirectoryArtwork label={(processDefinition?.processType||row.processType)+(row.processSubcategory?" · "+row.processSubcategory:"")} category={processDefinition?.category||row.processCategory} imageUrl={processLogo||(processDefinition?.artwork?.imageUrl||"")} artwork={processDefinition&&!processLogo?processDefinition.artwork:undefined} className="pd-process-artwork planned-cost-process-artwork"/>
       <div><strong>{row.processType}</strong><small>{row.processCategory||"Category not set"}{row.processSubcategory?" · "+row.processSubcategory:""}</small></div>
      </div>
      <div className="planned-cost-record-metrics">
       <div><span>QUANTITY</span><strong>{Number(row.plannedQty||0).toLocaleString("en-IN")} {row.unit==="set"?"sets":"pieces"}</strong></div>
       <div><span>RATE / UNIT</span><strong>{money(row.plannedRate)}</strong></div>
       <div><span>PO REFERENCE</span><strong>{row.poNumber||"No PO"}</strong></div>
      </div>
      <div className="planned-cost-record-footer">
       <span className={"planned-cost-allocation-tag"+(!row.poLineId&&row.poId?" is-warning":"")}>{allocationLabel}</span>
       <span className="planned-cost-record-note">{row.notes||"No rate-basis notes"}</span>
       <div className="planned-cost-record-actions">
        <button type="button" className="button-quiet compact-button" onClick={()=>edit(row)}><Edit3 size={13}/> Edit</button>
        <button type="button" className="button-quiet compact-button planned-cost-archive" onClick={()=>remove(row.id)}><Trash2 size={13}/> Archive</button>
       </div>
      </div>
     </article>;
    })}
   </div>:<div className="module-empty-state"><CircleDollarSign size={24}/><h3>{search||filterCount?"No matching planned costs":"No planned costs saved"}</h3><p>Select a real Component Master record and a Process Directory operation to create a planned-cost reference.</p></div>}
  </section>

  <div className="module-safety-note"><ShieldCheck size={15}/><span>Planned process benchmarks are separate from actual operation rates, material procurement, cutting and transport. PO-linked records are assigned to an exact component / part line. Legacy PO-level rows without a line ID are allocated only when one matching component line exists; ambiguous records remain unallocated rather than being double-counted.</span></div>
 </section>;
}

export default function SpecializedDirectoryWorkspace(props:Props){
 return props.moduleId==="process-master"?<ProcessDirectory {...props}/>:<PlannedCostDirectory {...props}/>;
}
