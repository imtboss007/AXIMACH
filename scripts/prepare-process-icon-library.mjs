#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const manifest=JSON.parse(readFileSync(path.join(root,"assets/icon-library-source/opensource-manufacturing-icons.json"),"utf8"));
const output=path.join(root,"public/aximach-icons");
const catalog=path.join(root,"src/processIconBundledCatalog.generated.ts");
const expected=manifest.sources.reduce((n,s)=>n+s.assets.length,0);
if(manifest.schemaVersion!==1||expected!==269||manifest.totalAssets!==269)throw new Error("Invalid open-source icon manifest.");
const bundled=[];
const notices=[];
function safe(p){p=String(p||"").replaceAll("\\","/");if(!p||p.startsWith("/")||p.split("/").some(x=>!x||x==="."||x===".."))throw new Error("Unsafe icon path: "+p);return p;}
async function get(url){const r=await fetch(url,{headers:{"User-Agent":"AXIMACH-open-source-icon-bundler"}});if(!r.ok)throw new Error("GitHub source fetch failed "+r.status+": "+url);return r.text();}
rmSync(output,{recursive:true,force:true});mkdirSync(output,{recursive:true});
for(const source of manifest.sources){
 const base="https://raw.githubusercontent.com/"+source.repository+"/"+source.commit+"/";
 const prefix="opensource/"+source.repository.replace("/","-")+"/";
 const license=await get(base+safe(source.licensePath));
 const licenseTarget=path.join(output,safe(prefix+source.licenseOutput));mkdirSync(path.dirname(licenseTarget),{recursive:true});writeFileSync(licenseTarget,license);
 notices.push({name:source.name,repository:"https://github.com/"+source.repository,commit:source.commit,license:source.license,licenseFile:"aximach-icons/"+prefix+source.licenseOutput,assetCount:source.assets.length});
 for(let i=0;i<source.assets.length;i+=8){
  const batch=source.assets.slice(i,i+8);
  const got=await Promise.all(batch.map(async a=>{const sourcePath=safe(a.sourcePath),outputPath=safe(prefix+a.outputPath);const svg=await get(base+sourcePath);if(!svg.includes("<svg")||/<script\b|javascript:/i.test(svg))throw new Error("Invalid SVG "+source.repository+"/"+sourcePath);return {a,outputPath,svg};}));
  for(const {a,outputPath,svg} of got){const target=path.join(output,safe(outputPath));mkdirSync(path.dirname(target),{recursive:true});writeFileSync(target,svg);bundled.push({id:source.repository.replace("/",":")+":"+a.sourcePath.replace(/\.svg$/i,""),name:a.name,family:a.family||source.family,familyTitle:a.family||source.family,aliases:a.aliases||[],svgPath:"aximach-icons/"+outputPath,attribution:a.attribution||source.name,sourceName:source.name,sourceRepository:"https://github.com/"+source.repository,sourceCommit:source.commit,license:source.license});}
 }
}
if(bundled.length!==269)throw new Error("Bundled "+bundled.length+" icons; expected 269.");
const notice={schemaVersion:1,purpose:"Preloaded offline manufacturing/CAM vector icon library. No runtime downloads.",noRuntimeDownloads: true,totalAssets:bundled.length,format:"SVG vector (resolution-independent)",sources:notices,attribution:"Game Icons assets require creator attribution; each creator is recorded in the catalogue."};
writeFileSync(path.join(output,"OPEN_SOURCE_NOTICES.json"),JSON.stringify(notice,null,2)+"\n");
writeFileSync(catalog,["// Generated from pinned open-source GitHub sources.","export type BundledProcessIconAsset={id:string;name:string;family:string;familyTitle:string;aliases:string[];svgPath?:string;webpPath?:string;sourceFile?:string;attribution?:string;sourceName?:string;sourceRepository?:string;sourceCommit?:string;license?:string};","export const BUNDLED_PROCESS_ICON_CATALOG:BundledProcessIconAsset[]="+JSON.stringify(bundled)+";","export const BUNDLED_PROCESS_ICON_BY_ID=new Map(BUNDLED_PROCESS_ICON_CATALOG.map(item=>[item.id,item]));",""].join("\n"));
console.log("Prepared "+bundled.length+" pinned open-source manufacturing/CAM SVG icons for offline app packaging.");
