import {useMemo,useState} from "react";
import {Check,ChevronLeft,ChevronRight,Search,X} from "lucide-react";
import {ProcessAtlasIcon} from "./ProcessAtlasIcon";
import {PROCESS_ICON_LIBRARY,PROCESS_ICON_LIBRARY_FAMILIES,type ProcessIconLibraryItem} from "./processIconLibrary.data";
export function ProcessLibraryIcon({item,title,className=""}:{item:ProcessIconLibraryItem;title?:string;className?:string}){
 return <ProcessAtlasIcon entry={item.entry} title={title||item.name} className={"ax-process-library-icon "+className}/>;
}
export function ProcessIconLibraryPicker({selectedIconId,onSelect,onClose}:{selectedIconId:string;onSelect:(id:string)=>void;onClose:()=>void}){
 const [query,setQuery]=useState("");const [family,setFamily]=useState("all");const [page,setPage]=useState(0);const pageSize=36;
 const filtered=useMemo(()=>{const q=query.trim().toLowerCase();return PROCESS_ICON_LIBRARY.filter(item=>(family==="all"||item.family===family)&&(!q||[item.name,item.family,...item.aliases].join(" ").toLowerCase().includes(q)));},[query,family]);
 const pageCount=Math.max(1,Math.ceil(filtered.length/pageSize));const visible=filtered.slice(page*pageSize,(page+1)*pageSize);const selected=PROCESS_ICON_LIBRARY.find(item=>item.id===selectedIconId);
 return <section className="process-icon-picker" aria-label="Manufacturing icon library">
  <div className="process-icon-picker-toolbar">
   <label className="process-icon-picker-search"><Search size={16}/><input value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}} placeholder="Search process, machine, operation or alias…"/><span>{filtered.length.toLocaleString("en-IN")}</span></label>
   <select aria-label="Filter icon family" value={family} onChange={e=>{setFamily(e.target.value);setPage(0);}}><option value="all">All icon families</option>{PROCESS_ICON_LIBRARY_FAMILIES.map(value=><option key={value} value={value}>{value}</option>)}</select>
  </div>
  {selected&&<div className="process-icon-picker-selected"><ProcessLibraryIcon item={selected}/><span><strong>{selected.name}</strong><small>{selected.family}</small></span><span className="process-icon-selected-check"><Check size={14}/> Selected</span></div>}
  <div className="process-icon-picker-grid">{visible.map(item=><button type="button" key={item.id} className={"process-icon-choice "+(selectedIconId===item.id?"is-selected":"")} onClick={()=>onSelect(item.id)} aria-pressed={selectedIconId===item.id} title={item.name}><ProcessLibraryIcon item={item}/><span>{item.name}</span>{selectedIconId===item.id&&<Check size={14} className="process-icon-choice-check"/>}</button>)}{!visible.length&&<div className="process-icon-picker-empty">No icons match this search. Try another keyword or family.</div>}</div>
  <footer className="process-icon-picker-footer"><span>{filtered.length?"Showing "+(page*pageSize+1)+"–"+Math.min((page+1)*pageSize,filtered.length)+" of "+filtered.length.toLocaleString("en-IN"):"No results"} · "+PROCESS_ICON_LIBRARY.length.toLocaleString("en-IN")+" indexed icons</span><div><button type="button" disabled={page===0} onClick={()=>setPage(p=>Math.max(0,p-1))} aria-label="Previous icons"><ChevronLeft size={15}/></button><b>{page+1}/{pageCount}</b><button type="button" disabled={page+1>=pageCount} onClick={()=>setPage(p=>Math.min(pageCount-1,p+1))} aria-label="Next icons"><ChevronRight size={15}/></button><button type="button" className="process-icon-picker-close" onClick={onClose}><X size={14}/> Close</button></div></footer>
 </section>;
}
