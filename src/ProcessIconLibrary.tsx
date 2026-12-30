import {useEffect,useMemo,useState} from "react";
import {Check,ChevronLeft,ChevronRight,Search,X} from "lucide-react";
import {ProcessAtlasIcon} from "./ProcessAtlasIcon";
import {PROCESS_ICON_LIBRARY,PROCESS_ICON_LIBRARY_FAMILIES,type ProcessIconLibraryItem,mapImportedProcessIcon} from "./processIconLibrary.data";
import {ensureBundledProcessIconLibrary,listImportedProcessIcons,getImportedProcessIconAsset} from "./processIconZipStore";

export function ProcessZipLibraryIcon({assetId,title,className=""}:{assetId:string;title?:string;className?:string}){
 const [source,setSource]=useState("");
 useEffect(()=>{
  let active=true;let objectUrl="";
  void getImportedProcessIconAsset(assetId).then(blob=>{
   if(!blob)return;
   objectUrl=URL.createObjectURL(blob);
   if(active)setSource(objectUrl);else URL.revokeObjectURL(objectUrl);
  }).catch(()=>{if(active)setSource("");});
  return()=>{active=false;if(objectUrl)URL.revokeObjectURL(objectUrl);};
 },[assetId]);
 if(!source)return <span className={"ax-process-library-icon ax-process-library-icon-loading "+className} role="img" aria-label={title||"Loading manufacturing icon"} title={title}/>;
 return <img className={"ax-process-library-icon ax-process-library-icon-img "+className} src={source} alt={title||"Manufacturing process icon"} loading="lazy"/>;
}
export function ProcessLibraryIcon({item,title,className=""}:{item:ProcessIconLibraryItem;title?:string;className?:string}){
 if(item.zipAssetId)return <ProcessZipLibraryIcon assetId={item.zipAssetId} title={title||item.name} className={className}/>;
 if(item.entry)return <ProcessAtlasIcon entry={item.entry} title={title||item.name} className={"ax-process-library-icon "+className}/>;
 return <span className={"ax-process-library-icon "+className} role="img" aria-label={title||item.name} title={title||item.name}/>;
}
export function ProcessIconLibraryPicker({selectedIconId,onSelect,onClose}:{selectedIconId:string;onSelect:(id:string)=>void;onClose:()=>void}){
 const [query,setQuery]=useState("");const [family,setFamily]=useState("all");const [page,setPage]=useState(0);
 const [items,setItems]=useState<ProcessIconLibraryItem[]>(PROCESS_ICON_LIBRARY);
 const [importStatus,setImportStatus]=useState("Preparing the built-in manufacturing icon library…");
 const [importError,setImportError]=useState("");const [progress,setProgress]=useState<{processed:number;total:number}|null>({processed:0,total:774});
 const [busy,setBusy]=useState(true);
 const refresh=async()=>{
  const imported=await listImportedProcessIcons();
  setItems([...imported.map(mapImportedProcessIcon),...PROCESS_ICON_LIBRARY]);
  return imported.length;
 };
 useEffect(()=>{
  let active=true;
  void ensureBundledProcessIconLibrary((processed,total)=>{
   if(active){setProgress({processed,total});setImportStatus("Preparing offline icon artwork…");}
  }).then(async count=>{
   const imported=await refresh();
   if(active){
    setProgress(null);setImportStatus(imported===774?"All 774 bundled WebP illustrations are ready offline.":count+" bundled illustrations prepared.");
    setImportError("");
   }
  }).catch(error=>{
   if(active){
    setProgress(null);
    setImportError(error instanceof Error?error.message:"The bundled WebP library could not be prepared. The built-in AXIMACH atlas remains available.");
    void listImportedProcessIcons().then(imported=>{if(active)setItems([...imported.map(mapImportedProcessIcon),...PROCESS_ICON_LIBRARY]);}).catch(()=>{});
   }
  }).finally(()=>{if(active)setBusy(false);});
  return()=>{active=false;};
 },[]);
 const families=useMemo(()=>Array.from(new Set([...PROCESS_ICON_LIBRARY_FAMILIES,...items.map(item=>item.family)])).sort((a,b)=>a.localeCompare(b)),[items]);
 const filtered=useMemo(()=>{const q=query.trim().toLowerCase();return items.filter(item=>(family==="all"||item.family===family)&&(!q||[item.name,item.family,...item.aliases].join(" ").toLowerCase().includes(q)));},[query,family,items]);
 const pageSize=36;const pageCount=Math.max(1,Math.ceil(filtered.length/pageSize));const visible=filtered.slice(page*pageSize,(page+1)*pageSize);const selected=items.find(item=>item.id===selectedIconId);
 return <section className="process-icon-picker" aria-label="Built-in manufacturing icon library">
  <div className="process-icon-picker-toolbar">
   <label className="process-icon-picker-search"><Search size={16}/><input value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}} placeholder="Search process, machine, operation or alias…"/><span>{filtered.length.toLocaleString("en-IN")}</span></label>
   <select aria-label="Filter icon family" value={family} onChange={e=>{setFamily(e.target.value);setPage(0);}}><option value="all">All icon families</option>{families.map(value=><option key={value} value={value}>{value}</option>)}</select>
  </div>
  {progress&&<div className="process-icon-import-progress"><div><span>{importStatus}</span><b>{progress.processed}/{progress.total}</b></div><progress max={progress.total} value={progress.processed}/></div>}
  {importStatus&&!progress&&!importError&&<div className="process-icon-import-status" role="status">{importStatus}</div>}
  {importError&&<div className="process-icon-import-error" role="alert">{importError}</div>}
  {busy&&<div className="process-icon-picker-loading" role="status">Loading bundled manufacturing illustrations…</div>}
  {selected&&<div className="process-icon-picker-selected"><ProcessLibraryIcon item={selected}/><span><strong>{selected.name}</strong><small>{selected.family} · {selected.zipAssetId?"Bundled 512×512 WebP":"Built-in AXIMACH atlas"}</small></span><span className="process-icon-selected-check"><Check size={14}/> Selected</span></div>}
  <div className="process-icon-picker-grid">{visible.map(item=><button type="button" key={item.id} className={"process-icon-choice "+(selectedIconId===item.id?"is-selected":"")} onClick={()=>onSelect(item.id)} aria-pressed={selectedIconId===item.id} title={item.name}><ProcessLibraryIcon item={item}/><span>{item.name}</span>{selectedIconId===item.id&&<Check size={14} className="process-icon-choice-check"/>}</button>)}{!visible.length&&<div className="process-icon-picker-empty">No icons match this search. Try another keyword or family.</div>}</div>
  <footer className="process-icon-picker-footer"><span>{filtered.length?"Showing "+(page*pageSize+1)+"–"+Math.min((page+1)*pageSize,filtered.length)+" of "+filtered.length.toLocaleString("en-IN"):"No results"} · {items.length.toLocaleString("en-IN")} indexed icons</span><div><button type="button" disabled={page===0} onClick={()=>setPage(p=>Math.max(0,p-1))} aria-label="Previous icons"><ChevronLeft size={15}/></button><b>{page+1}/{pageCount}</b><button type="button" disabled={page+1>=pageCount} onClick={()=>setPage(p=>Math.min(pageCount-1,p+1))} aria-label="Next icons"><ChevronRight size={15}/></button><button type="button" className="process-icon-picker-close" onClick={onClose}><X size={14}/> Close</button></div></footer>
 </section>;
}
