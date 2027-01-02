import * as LucideIconSet from "lucide-react";
import { USER_PROCESS_ICON_CATALOG, findManufacturingProcessIcon, type UserProcessIcon } from "./userProcessIconCatalog";
import type { ImportedProcessIcon } from "./processIconZipStore";
import { BUNDLED_PROCESS_ICON_CATALOG, BUNDLED_PROCESS_ICON_BY_ID } from "./processIconBundledCatalog.generated";
import { tablerIconCatalogue } from "./tablerIconCatalogue";

export type ProcessIconLibraryItem={
 id:string;
 name:string;
 family:string;
 aliases:string[];
 entry?:UserProcessIcon;
 zipAssetId?:string;
 webpPath?:string;
 svgPath?:string;
 attribution?:string;
 sourceName?:string;
 sourceRepository?:string;
 license?:string;
 sourceFile?:string;
 tablerName?:string;
 tablerVariant?:"outline"|"filled";
 lucideName?:string;
};

export const BUNDLED_PROCESS_ICON_LIBRARY:ProcessIconLibraryItem[]=BUNDLED_PROCESS_ICON_CATALOG.map(item=>({
 id:item.id,name:item.name,family:item.familyTitle,aliases:item.aliases||[],webpPath:item.webpPath,svgPath:item.svgPath,attribution:item.attribution,sourceName:item.sourceName,sourceRepository:item.sourceRepository,license:item.license,sourceFile:item.sourceFile
}));

export const PROCESS_ICON_LIBRARY:ProcessIconLibraryItem[]=USER_PROCESS_ICON_CATALOG
 .filter(item=>!item.referenceOnly)
 .map(entry=>({id:entry.id,name:entry.name,family:entry.category,aliases:entry.aliases||[],entry}));

export const TABLER_PROCESS_ICON_LIBRARY:ProcessIconLibraryItem[]=tablerIconCatalogue.map(item=>({
 id:"tabler:"+item.variant+":"+item.name,
 name:item.name.replaceAll("-"," "),
 family:"Tabler / "+item.variant,
 aliases:[],
 tablerName:item.name,
 tablerVariant:item.variant
}));

export const LUCIDE_PROCESS_ICON_LIBRARY:ProcessIconLibraryItem[]=Object.entries(LucideIconSet)
 .filter(([name,component])=>name!=="Icon"&&/^[A-Z]/.test(name)&&(typeof component==="object"||typeof component==="function"))
 .map(([name])=>({
  id:"lucide:"+name,
  name:name.replace(/([a-z0-9])([A-Z])/g,"$1 $2"),
  family:"Lucide / outline",
  aliases:[],
  lucideName:name
 }));

export const ALL_PROCESS_ICON_LIBRARY:ProcessIconLibraryItem[]=[
 ...BUNDLED_PROCESS_ICON_LIBRARY,...PROCESS_ICON_LIBRARY,...TABLER_PROCESS_ICON_LIBRARY,...LUCIDE_PROCESS_ICON_LIBRARY
];
export const PROCESS_ICON_LIBRARY_FAMILIES=Array.from(new Set(ALL_PROCESS_ICON_LIBRARY.map(item=>item.family))).sort((a,b)=>a.localeCompare(b));

export function mapImportedProcessIcon(item:ImportedProcessIcon):ProcessIconLibraryItem{
 const bundled=BUNDLED_PROCESS_ICON_BY_ID.get(item.id);
 if(bundled)return {id:bundled.id,name:bundled.name,family:bundled.familyTitle,aliases:bundled.aliases||[],webpPath:bundled.webpPath,svgPath:bundled.svgPath,attribution:bundled.attribution,sourceName:bundled.sourceName,sourceRepository:bundled.sourceRepository,license:bundled.license,sourceFile:bundled.sourceFile};
 return {id:item.id,name:item.name,family:item.familyTitle,aliases:item.aliases,zipAssetId:item.id,sourceFile:item.sourceFile};
}

const byId=new Map(ALL_PROCESS_ICON_LIBRARY.map(item=>[item.id,item]));
export function findProcessIconLibraryItemById(id?:string|null):ProcessIconLibraryItem|undefined{
 return id?byId.get(id):undefined;
}
const normalise=(value:string)=>String(value||"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/centre/g,"center").replace(/[^a-z0-9]+/g," ").trim().replace(/\s+/g," ");
const preferredNames=[
 {terms:["electroplating","electroplating tank","plating tank"],name:"Electroplating"},
 {terms:["painting","painting liquid coating","paint booth","spray painting","spray painting booth"],name:"Painting (Liquid Coating)"},
 {terms:["quenching","quench tank","quenching tank","quench bath"],name:"Quenching"},
 {terms:["laser marking head","laser marking","laser engraving","laser engraving head"],name:"Laser Engraving / Marking"}
];

export function suggestProcessIconLibraryItem(label:string,category="",items:ProcessIconLibraryItem[]=ALL_PROCESS_ICON_LIBRARY):ProcessIconLibraryItem|undefined{
 const key=normalise(label);
 for(const choice of preferredNames){
  if(choice.terms.some(term=>normalise(term)===key)){
   const named=items.find(item=>normalise(item.name)===normalise(choice.name));
   if(named)return named;
  }
 }
 const exact=items.find(item=>normalise(item.name)===key||item.aliases.some(alias=>normalise(alias)===key));
 if(exact)return exact;
 const old=findManufacturingProcessIcon(label,category);
 if(old){const match=items.find(item=>item.id===old.id);if(match)return match;}
 const terms=key.split(" ").filter(part=>part.length>2);
 if(terms.length){
  const ranked=items.map(item=>({item,score:terms.filter(term=>(normalise(item.name)+" "+normalise(item.family)+" "+item.aliases.map(normalise).join(" ")).includes(term)).length}))
   .filter(row=>row.score>=Math.min(2,terms.length))
   .sort((a,b)=>b.score-a.score||a.item.name.localeCompare(b.item.name));
  if(ranked.length)return ranked[0].item;
 }
 return undefined;
}
