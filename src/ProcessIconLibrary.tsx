import {useEffect,useMemo,useState} from "react";
import * as LucideIconSet from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {Check,ChevronLeft,ChevronRight,Search,X} from "lucide-react";
import {ProcessAtlasIcon} from "./ProcessAtlasIcon";
import {ALL_PROCESS_ICON_LIBRARY,PROCESS_ICON_LIBRARY_FAMILIES,type ProcessIconLibraryItem,findProcessIconLibraryItemById,mapImportedProcessIcon} from "./processIconLibrary.data";
import {listImportedProcessIcons,getImportedProcessIconAsset} from "./processIconZipStore";

function bundledWebpUrl(item:ProcessIconLibraryItem):string{
 if(!item.webpPath||typeof document==="undefined")return "";
 return new URL(item.webpPath,document.baseURI).toString();
}

export function ProcessZipLibraryIcon({assetId,title,className=""}:{assetId:string;title?:string;className?:string}){
 const bundled=findProcessIconLibraryItemById(assetId);
 const [source,setSource]=useState("");
 useEffect(()=>{
  let active=true;let objectUrl="";
  if(bundled?.webpPath){setSource(bundledWebpUrl(bundled));return()=>{active=false;};}
  void getImportedProcessIconAsset(assetId).then(blob=>{
   if(!blob)return;
   objectUrl=URL.createObjectURL(blob);
   if(active)setSource(objectUrl);else URL.revokeObjectURL(objectUrl);
  }).catch(()=>{if(active)setSource("");});
  return()=>{active=false;if(objectUrl)URL.revokeObjectURL(objectUrl);};
 },[assetId,bundled?.webpPath]);
 if(!source)return <span className={"ax-process-library-icon ax-process-library-icon-loading "+className} role="img" aria-label={title||"Loading manufacturing icon"} title={title}/>;
 return <img className={"ax-process-library-icon ax-process-library-icon-img "+className} src={source} alt={title||"Manufacturing process icon"} loading="lazy"/>;
}

export function ProcessLibraryIcon({item,title,className=""}:{item:ProcessIconLibraryItem;title?:string;className?:string}){
 if(item.svgPath){
  const source=typeof document==="undefined"?"/"+item.svgPath.replace(/^\\//,""):new URL(item.svgPath,document.baseURI).toString();
  return <img className={"ax-process-library-icon ax-process-library-icon-img ax-process-library-icon-vector "+className} src={source} alt={title||item.name} loading="lazy" decoding="async" title={item.attribution?item.name+" — "+item.attribution:item.name}/>;
 }
 if(item.webpPath){
  const source=bundledWebpUrl(item);
  if(source)return <img className={"ax-process-library-icon ax-process-library-icon-img "+className} src={source} alt={title||item.name} loading="lazy"/>;
 }
 if(item.tablerName){
  const variant=item.tablerVariant==="filled"?" ti-filled":"";
  return <span className={"ax-process-library-icon "+className} style={{display:"flex",alignItems:"center",justifyContent:"center"}} role="img" aria-label={title||item.name} title={title||item.name}><i className={"ti ti-"+item.tablerName+variant} style={{fontSize:42,lineHeight:1}} aria-hidden="true"/></span>;
 }
 if(item.lucideName){
  const candidate=(LucideIconSet as unknown as Record<string,unknown>)[item.lucideName];
  const Icon=(typeof candidate==="function"||(typeof candidate==="object"&&candidate!==null))?candidate as LucideIcon:undefined;
  if(Icon)return <span className={"ax-process-library-icon "+className} style={{display:"flex",alignItems:"center",justifyContent:"center"}} role="img" aria-label={title||item.name} title={title||item.name}><Icon size={38} strokeWidth={1.8} aria-hidden="true"/></span>;
 }
 if(item.zipAssetId)return <ProcessZipLibraryIcon assetId={item.zipAssetId} title={title||item.name} className={className}/>;
 if(item.entry)return <ProcessAtlasIcon entry={item.entry} title={title||item.name} className={"ax-process-library-icon "+className}/>;
 return <span className={"ax-process-library-icon "+className} role="img" aria-label={title||item.name} title={title||item.name}/>;
}

export function ProcessIconLibraryPicker({selectedIconId,onSelect,onClose}:{selectedIconId:string;onSelect:(id:string)=>void;onClose:()=>void}){
 const [query,setQuery]=useState("");
 const [family,setFamily]=useState("all");
 const [page,setPage]=useState(0);
 const [items,setItems]=useState<ProcessIconLibraryItem[]>(ALL_PROCESS_ICON_LIBRARY);
 const refresh=async()=>{
  const imported=await listImportedProcessIcons().catch(()=>[]);
  const known=new Set(ALL_PROCESS_ICON_LIBRARY.map(item=>item.id));
  const legacy=imported.filter(item=>!known.has(item.id)).map(mapImportedProcessIcon);
  setItems([...ALL_PROCESS_ICON_LIBRARY,...legacy]);
 };
 useEffect(()=>{void refresh();},[]);
 const families=useMemo(()=>Array.from(new Set([...PROCESS_ICON_LIBRARY_FAMILIES,...items.map(item=>item.family)])).sort((a,b)=>a.localeCompare(b)),[items]);
 const filtered=useMemo(()=>{
  const q=query.trim().toLowerCase();
  return items.filter(item=>(family==="all"||item.family===family)&&(!q||[item.name,item.family,...item.aliases].join(" ").toLowerCase().includes(q)));
 },[query,family,items]);
 const pageSize=36;
 const pageCount=Math.max(1,Math.ceil(filtered.length/pageSize));
 const visible=filtered.slice(page*pageSize,(page+1)*pageSize);
 const selected=items.find(item=>item.id===selectedIconId);
 return <section className="process-icon-picker" aria-label="Built-in manufacturing icon library">
  <div className="process-icon-picker-toolbar">
   <label className="process-icon-picker-search"><Search size={16}/><input value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}} placeholder="Search process, machine, operation or alias…"/><span>{filtered.length.toLocaleString("en-IN")}</span></label>
   <select aria-label="Filter icon family" value={family} onChange={e=>{setFamily(e.target.value);setPage(0);}}><option value="all">All icon families</option>{families.map(value=><option key={value} value={value}>{value}</option>)}</select>
  </div>
  <div className="process-icon-import-status" role="status">{items.filter(item=>item.webpPath).length>0?items.filter(item=>item.webpPath).length.toLocaleString("en-IN")+" original 512 × 512 WebP manufacturing illustrations are preloaded offline, plus "+items.filter(item=>item.svgPath).length.toLocaleString("en-IN")+" supplemental vector icons.":items.filter(item=>item.svgPath).length.toLocaleString("en-IN")+" supplemental open-source vector icons are built in. The original AXIMACH HD image pack has not yet been installed."}</div>
  {selected&&<div className="process-icon-picker-selected"><ProcessLibraryIcon item={selected}/><span><strong>{selected.name}</strong><small>{selected.family} · {selected.webpPath?"Original 512 × 512 WebP · Built in":selected.svgPath?"SVG vector · "+(selected.license||"Open source")+" · "+(selected.attribution||""):selected.tablerName?"Tabler · MIT":selected.lucideName?"Lucide · ISC":selected.entry?"Built-in AXIMACH atlas":"Legacy imported icon"}</small></span><span className="process-icon-selected-check"><Check size={14}/> Selected</span></div>}
  <div className="process-icon-picker-grid">{visible.map(item=><button type="button" key={item.id} className={"process-icon-choice "+(selectedIconId===item.id?"is-selected":"")} onClick={()=>onSelect(item.id)} aria-pressed={selectedIconId===item.id} title={item.name}><ProcessLibraryIcon item={item}/><span>{item.name}</span>{selectedIconId===item.id&&<Check size={14} className="process-icon-choice-check"/>}</button>)}{!visible.length&&<div className="process-icon-picker-empty">No icons match this search. Try another keyword or family.</div>}</div>
  <footer className="process-icon-picker-footer"><span>{filtered.length?"Showing "+(page*pageSize+1)+"–"+Math.min((page+1)*pageSize,filtered.length)+" of "+filtered.length.toLocaleString("en-IN"):"No results"} · {items.length.toLocaleString("en-IN")} indexed icons</span><div><button type="button" disabled={page===0} onClick={()=>setPage(p=>Math.max(0,p-1))} aria-label="Previous icons"><ChevronLeft size={15}/></button><b>{page+1}/{pageCount}</b><button type="button" disabled={page+1>=pageCount} onClick={()=>setPage(p=>Math.min(pageCount-1,p+1))} aria-label="Next icons"><ChevronRight size={15}/></button><button type="button" className="process-icon-picker-close" onClick={onClose}><X size={14}/> Close</button></div></footer>
 </section>;
}
