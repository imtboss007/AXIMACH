import {useEffect,useMemo,useState} from "react";
import {Check,ChevronLeft,ChevronRight,FileArchive,Search,UploadCloud,X} from "lucide-react";
import {ProcessAtlasIcon} from "./ProcessAtlasIcon";
import {PROCESS_ICON_LIBRARY,PROCESS_ICON_LIBRARY_FAMILIES,type ProcessIconLibraryItem} from "./processIconLibrary.data";
import {importProcessIconLibraryZip,listImportedProcessIcons,type ImportedProcessIcon,getImportedProcessIconAsset} from "./processIconZipStore";

function mapImportedIcon(item:ImportedProcessIcon):ProcessIconLibraryItem{
 return {id:item.id,name:item.name,family:item.familyTitle,aliases:item.aliases,zipAssetId:item.id,sourceFile:item.sourceFile};
}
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
 const [importStatus,setImportStatus]=useState("");const [importError,setImportError]=useState("");const [progress,setProgress]=useState<{processed:number;total:number}|null>(null);const [busy,setBusy]=useState(false);
 const refresh=()=>listImportedProcessIcons().then(imported=>setItems([...imported.map(mapImportedIcon),...PROCESS_ICON_LIBRARY])).catch(()=>setItems(PROCESS_ICON_LIBRARY));
 useEffect(()=>{void refresh();},[]);
 const families=useMemo(()=>Array.from(new Set([...PROCESS_ICON_LIBRARY_FAMILIES,...items.map(item=>item.family)])).sort((a,b)=>a.localeCompare(b)),[items]);
 const filtered=useMemo(()=>{const q=query.trim().toLowerCase();return items.filter(item=>(family==="all"||item.family===family)&&(!q||[item.name,item.family,...item.aliases].join(" ").toLowerCase().includes(q)));},[query,family,items]);
 const pageSize=36;const pageCount=Math.max(1,Math.ceil(filtered.length/pageSize));const visible=filtered.slice(page*pageSize,(page+1)*pageSize);const selected=items.find(item=>item.id===selectedIconId);
 const handleZipImport=async(file?:File)=>{
  if(!file)return;
  setBusy(true);setImportError("");setImportStatus("Reading the AXIMACH archive…");setProgress({processed:0,total:774});
  try{
   const count=await importProcessIconLibraryZip(file,(processed,total)=>{setProgress({processed,total});setImportStatus("Importing WebP artwork into offline storage…");});
   await refresh();setFamily("all");setQuery("");setPage(0);setImportStatus("Imported "+count+" icons. The library is available offline on this device.");
  }catch(error){setImportError(error instanceof Error?error.message:"The ZIP could not be imported.");setImportStatus("");}
  finally{setBusy(false);setProgress(null);}
 };
 return <section className="process-icon-picker" aria-label="Manufacturing icon library">
  <div className="process-icon-picker-toolbar">
   <label className="process-icon-picker-search"><Search size={16}/><input value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}} placeholder="Search process, machine, operation or alias…"/><span>{filtered.length.toLocaleString("en-IN")}</span></label>
   <select aria-label="Filter icon family" value={family} onChange={e=>{setFamily(e.target.value);setPage(0);}}><option value="all">All icon families</option>{families.map(value=><option key={value} value={value}>{value}</option>)}</select>
  </div>
  <div className="process-icon-zip-import">
   <label className="process-icon-zip-upload"><UploadCloud size={16}/><span>{busy?"Importing icon library…":"Import supplied AXIMACH icon ZIP"}</span><input type="file" accept=".zip,application/zip,application/x-zip-compressed" disabled={busy} onChange={event=>{void handleZipImport(event.target.files?.[0]);event.currentTarget.value="";}}/></label>
   <span>774 individual WebP illustrations · one-time import per device</span>
  </div>
  {progress&&<div className="process-icon-import-progress"><div><span>{importStatus}</span><b>{progress.processed}/{progress.total}</b></div><progress max={progress.total} value={progress.processed}/></div>}
  {importStatus&&!progress&&<div className="process-icon-import-status" role="status">{importStatus}</div>}
  {importError&&<div className="process-icon-import-error" role="alert">{importError}</div>}
  {selected&&<div className="process-icon-picker-selected"><ProcessLibraryIcon item={selected}/><span><strong>{selected.name}</strong><small>{selected.family} · {selected.zipAssetId?"Supplied ZIP":"Built-in AXIMACH atlas"}</small></span><span className="process-icon-selected-check"><Check size={14}/> Selected</span></div>}
  <div className="process-icon-picker-grid">{visible.map(item=><button type="button" key={item.id} className={"process-icon-choice "+(selectedIconId===item.id?"is-selected":"")} onClick={()=>onSelect(item.id)} aria-pressed={selectedIconId===item.id} title={item.name}><ProcessLibraryIcon item={item}/><span>{item.name}</span>{selectedIconId===item.id&&<Check size={14} className="process-icon-choice-check"/>}</button>)}{!visible.length&&<div className="process-icon-picker-empty">No icons match this search. Import your AXIMACH icon ZIP or try another keyword.</div>}</div>
  <footer className="process-icon-picker-footer"><span>{filtered.length?"Showing "+(page*pageSize+1)+"–"+Math.min((page+1)*pageSize,filtered.length)+" of "+filtered.length.toLocaleString("en-IN"):"No results"} · {items.length.toLocaleString("en-IN")} indexed icons</span><div><button type="button" disabled={page===0} onClick={()=>setPage(p=>Math.max(0,p-1))} aria-label="Previous icons"><ChevronLeft size={15}/></button><b>{page+1}/{pageCount}</b><button type="button" disabled={page+1>=pageCount} onClick={()=>setPage(p=>Math.min(pageCount-1,p+1))} aria-label="Next icons"><ChevronRight size={15}/></button><button type="button" className="process-icon-picker-close" onClick={onClose}><X size={14}/> Close</button></div></footer>
 </section>;
}
