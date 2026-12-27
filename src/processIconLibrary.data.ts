import { USER_PROCESS_ICON_CATALOG, findManufacturingProcessIcon, type UserProcessIcon } from "./userProcessIconCatalog";
export type ProcessIconLibraryItem={id:string;name:string;family:string;aliases:string[];entry:UserProcessIcon};
export const PROCESS_ICON_LIBRARY:ProcessIconLibraryItem[]=USER_PROCESS_ICON_CATALOG.filter(item=>!item.referenceOnly).map(entry=>({id:entry.id,name:entry.name,family:entry.category,aliases:entry.aliases||[],entry}));
export const PROCESS_ICON_LIBRARY_FAMILIES=Array.from(new Set(PROCESS_ICON_LIBRARY.map(item=>item.family))).sort((a,b)=>a.localeCompare(b));
const byId=new Map(PROCESS_ICON_LIBRARY.map(item=>[item.id,item]));
export function findProcessIconLibraryItemById(id?:string|null):ProcessIconLibraryItem|undefined{return id?byId.get(id):undefined;}
const preferredNames=[
 {terms:["electroplating","electroplating tank","plating tank"],name:"Electroplating"},
 {terms:["painting","painting liquid coating","paint booth","spray painting","spray painting booth"],name:"Painting (Liquid Coating)"},
 {terms:["quenching","quench tank","quenching tank","quench bath"],name:"Quenching"},
 {terms:["laser marking head","laser marking","laser engraving","laser engraving head"],name:"Laser Engraving / Marking"}
];
export function suggestProcessIconLibraryItem(label:string,category=""):ProcessIconLibraryItem|undefined{
 const key=String(label||"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim().replace(/\\s+/g," ");
 for(const choice of preferredNames){
  if(choice.terms.some(term=>term.toLowerCase().replace(/[^a-z0-9]+/g," ").trim().replace(/\\s+/g," ")===key)){
   const named=PROCESS_ICON_LIBRARY.find(item=>item.name.toLowerCase()===choice.name.toLowerCase());
   if(named)return named;
  }
 }
 const match=findManufacturingProcessIcon(label,category);
 return match?byId.get(match.id):undefined;
}
