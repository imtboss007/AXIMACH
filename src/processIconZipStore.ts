export type ImportedProcessIcon = {
  id: string;
  name: string;
  family: string;
  familyTitle: string;
  webpPath: string;
  sourceFile: string;
  aliases: string[];
};
type ZipEntry = { name:string; method:number; flags:number; compressedSize:number; uncompressedSize:number; localOffset:number };
type PreparedAsset = { id:string; blob:Blob };
const DB_NAME="aximach-process-icon-library";
const DB_VERSION=1;
const ASSET_STORE="assets";
const CATALOG_STORE="catalog";
const textDecoder=new TextDecoder("utf-8");
function fail(message:string):never{throw new Error(message);}
function openDatabase():Promise<IDBDatabase>{
 if(typeof indexedDB==="undefined")return Promise.reject(new Error("Offline icon storage is not available in this browser."));
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(DB_NAME,DB_VERSION);
  request.onupgradeneeded=()=>{
   const db=request.result;
   if(!db.objectStoreNames.contains(ASSET_STORE))db.createObjectStore(ASSET_STORE,{keyPath:"id"});
   if(!db.objectStoreNames.contains(CATALOG_STORE))db.createObjectStore(CATALOG_STORE,{keyPath:"id"});
  };
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error||new Error("Could not open the AXIMACH icon database."));
 });
}
function viewOf(bytes:ArrayBuffer):DataView{return new DataView(bytes);}
async function readZipDirectory(file:File):Promise<{root:string;entries:Map<string,ZipEntry>}>{
 const tailStart=Math.max(0,file.size-65557);
 const tail=await file.slice(tailStart).arrayBuffer();
 const view=viewOf(tail);
 let eocd=-1;
 for(let p=tail.byteLength-22;p>=Math.max(0,tail.byteLength-65557);p--){
  if(view.getUint32(p,true)===0x06054b50){eocd=p;break;}
 }
 if(eocd<0)fail("This ZIP has no valid end-of-directory record.");
 const disk=view.getUint16(eocd+4,true);
 const directoryDisk=view.getUint16(eocd+6,true);
 const diskCount=view.getUint16(eocd+8,true);
 const totalCount=view.getUint16(eocd+10,true);
 const directorySize=view.getUint32(eocd+12,true);
 const directoryOffset=view.getUint32(eocd+16,true);
 if(disk!==0||directoryDisk!==0||diskCount!==totalCount||totalCount===0xffff||directoryOffset===0xffffffff||directorySize===0xffffffff){
  fail("Multi-disk and ZIP64 archives are not supported. Please use the supplied standard ZIP package.");
 }
 if(totalCount>10000||directoryOffset+directorySize>file.size)fail("The ZIP directory is invalid or unexpectedly large.");
 const central=await file.slice(directoryOffset,directoryOffset+directorySize).arrayBuffer();
 const centralView=viewOf(central);
 const entries=new Map<string,ZipEntry>();
 let offset=0,root="";
 for(let n=0;n<totalCount;n++){
  if(offset+46>central.byteLength||centralView.getUint32(offset,true)!==0x02014b50)fail("The ZIP central directory is damaged.");
  const flags=centralView.getUint16(offset+8,true);
  const method=centralView.getUint16(offset+10,true);
  const compressedSize=centralView.getUint32(offset+20,true);
  const uncompressedSize=centralView.getUint32(offset+24,true);
  const nameLength=centralView.getUint16(offset+28,true);
  const extraLength=centralView.getUint16(offset+30,true);
  const commentLength=centralView.getUint16(offset+32,true);
  const localOffset=centralView.getUint32(offset+42,true);
  const name=textDecoder.decode(new Uint8Array(central,offset+46,nameLength)).replace(/\\/g,"/");
  if(name&&!name.endsWith("/")){
   entries.set(name,{name,method,flags,compressedSize,uncompressedSize,localOffset});
   const marker="/metadata/asset-index.csv";
   if(name.endsWith(marker))root=name.slice(0,-marker.length);
  }
  offset+=46+nameLength+extraLength+commentLength;
 }
 if(!root||!entries.has(root+"/metadata/asset-index.csv"))fail("This ZIP is missing metadata/asset-index.csv from the AXIMACH Manufacturing Icon Library.");
 return {root,entries};
}
async function readZipEntry(file:File,entry:ZipEntry):Promise<Uint8Array>{
 if(entry.flags&1)fail("Encrypted ZIP entries are not supported.");
 if(entry.method!==0&&entry.method!==8)fail("The supplied ZIP uses an unsupported compression method.");
 const header=await file.slice(entry.localOffset,entry.localOffset+30).arrayBuffer();
 const hv=viewOf(header);
 if(header.byteLength<30||hv.getUint32(0,true)!==0x04034b50)fail("A ZIP file entry has an invalid local header.");
 const nameLength=hv.getUint16(26,true);
 const extraLength=hv.getUint16(28,true);
 const start=entry.localOffset+30+nameLength+extraLength;
 const compressed=await file.slice(start,start+entry.compressedSize).arrayBuffer();
 let bytes:Uint8Array;
 if(entry.method===0)bytes=new Uint8Array(compressed);
 else{
  if(typeof DecompressionStream==="undefined")fail("This browser cannot unpack the supplied ZIP. Update Android System WebView or use a current Chrome browser.");
  try{
   const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream("deflate-raw" as CompressionFormat));
   bytes=new Uint8Array(await new Response(stream).arrayBuffer());
  }catch{fail("A WebP file in the supplied ZIP could not be decompressed by this browser.");}
 }
 if(bytes.byteLength!==entry.uncompressedSize)fail("A ZIP entry failed its extracted-size check.");
 return bytes;
}
function parseCsv(source:string):string[][]{
 const rows:string[][]=[];let row:string[]=[];let cell="";let quoted=false;
 for(let i=0;i<source.length;i++){
  const ch=source[i];
  if(quoted){if(ch==='"'&&source[i+1]==='"'){cell+='"';i++;}else if(ch==='"')quoted=false;else cell+=ch;}
  else if(ch==='"')quoted=true;
  else if(ch===","){row.push(cell);cell="";}
  else if(ch==="\n"){row.push(cell);if(row.some(value=>value.trim()))rows.push(row);row=[];cell="";}
  else if(ch!=="\r")cell+=ch;
 }
 if(cell||row.length){row.push(cell);rows.push(row);}
 return rows;
}
function parseManifestFamilies(source:string):Map<string,string>{
 const manifest=JSON.parse(source) as {families?:Array<{id?:string;title?:string}>};
 return new Map((manifest.families||[]).filter(item=>item.id&&item.title).map(item=>[item.id!,item.title!]));
}
function parseCatalog(csv:string,families:Map<string,string>,root:string,entries:Map<string,ZipEntry>):ImportedProcessIcon[]{
 const rows=parseCsv(csv);
 if(rows.length<2)fail("The ZIP icon index is empty.");
 const headers=rows[0].map(x=>x.replace(/^\uFEFF/,"").trim());
 const at=(name:string)=>headers.indexOf(name);
 for(const name of ["id","family","name","sourceFile"])if(at(name)<0)fail("The ZIP icon index is missing the "+name+" column.");
 const pathColumn=at("webpPath")>=0?at("webpPath"):at("path");
 if(pathColumn<0)fail("The ZIP icon index is missing its path column.");
 const result:ImportedProcessIcon[]=[];
 for(const row of rows.slice(1)){
  const id=row[at("id")]?.trim(),family=row[at("family")]?.trim(),name=row[at("name")]?.trim(),webpPath=row[pathColumn]?.trim(),sourceFile=row[at("sourceFile")]?.trim()||"";
  if(!id||!family||!name||!webpPath)continue;
  if(!/^[a-z0-9][a-z0-9-]{1,80}$/i.test(id))continue;
  if(!webpPath.startsWith("/aximach-icons/")||webpPath.includes(".."))continue;
  const archivePath=root+"/public"+webpPath;
  if(!entries.has(archivePath))continue;
  result.push({id:"zip:"+id,name,family,familyTitle:families.get(family)||family,webpPath,sourceFile,aliases:[]});
 }
 if(result.length!==774)fail("The ZIP index lists "+result.length+" valid WebP icons; the supplied AXIMACH pack should contain 774. Nothing was imported.");
 if(new Set(result.map(item=>item.id)).size!==result.length)fail("The ZIP icon index contains duplicate stable IDs.");
 return result;
}
function saveBatch(catalog:ImportedProcessIcon[],assets:PreparedAsset[]):Promise<void>{
 return openDatabase().then(db=>new Promise((resolve,reject)=>{
  const tx=db.transaction([ASSET_STORE,CATALOG_STORE],"readwrite");
  const assetStore=tx.objectStore(ASSET_STORE),catalogStore=tx.objectStore(CATALOG_STORE);
  for(const item of assets)assetStore.put(item);
  for(const item of catalog)catalogStore.put(item);
  tx.oncomplete=()=>{db.close();resolve();};
  tx.onerror=()=>{const error=tx.error;db.close();reject(error||new Error("Could not save imported icon files."));};
  tx.onabort=()=>{const error=tx.error;db.close();reject(error||new Error("Icon import was cancelled by browser storage."));};
 }));
}
export async function importProcessIconLibraryZip(file:File,onProgress?:(processed:number,total:number)=>void):Promise<number>{
 if(!file.name.toLowerCase().endsWith(".zip"))fail("Select the AXIMACH icon library .zip file.");
 if(file.size>300*1024*1024)fail("The icon ZIP is larger than the 300 MB import limit.");
 const {root,entries}=await readZipDirectory(file);
 const csvEntry=entries.get(root+"/metadata/asset-index.csv")!;
 const manifestEntry=entries.get(root+"/metadata/manifest.json");
 if(!manifestEntry)fail("The ZIP is missing metadata/manifest.json.");
 const csv=textDecoder.decode(await readZipEntry(file,csvEntry));
 const manifest=textDecoder.decode(await readZipEntry(file,manifestEntry));
 const families=parseManifestFamilies(manifest);
 const catalog=parseCatalog(csv,families,root,entries);
 const batches=24;
 for(let start=0;start<catalog.length;start+=batches){
  const selected=catalog.slice(start,start+batches);
  const assets:PreparedAsset[]=[];
  for(const item of selected){
   const archivePath=root+"/public"+item.webpPath;
   const bytes=await readZipEntry(file,entries.get(archivePath)!);
   if(bytes.byteLength<16||textDecoder.decode(bytes.slice(0,4))!=="RIFF"||textDecoder.decode(bytes.slice(8,12))!=="WEBP")fail("An icon file is not a valid WebP image: "+item.name);
   const imageBytes=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength) as ArrayBuffer;
   assets.push({id:item.id,blob:new Blob([imageBytes],{type:"image/webp"})});
  }
  await saveBatch(selected,assets);
  onProgress?.(Math.min(start+selected.length,catalog.length),catalog.length);
 }
 return catalog.length;
}
export async function listImportedProcessIcons():Promise<ImportedProcessIcon[]>{
 const db=await openDatabase();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(CATALOG_STORE,"readonly");
  const request=tx.objectStore(CATALOG_STORE).getAll();
  request.onsuccess=()=>resolve((request.result||[]) as ImportedProcessIcon[]);
  request.onerror=()=>reject(request.error||new Error("Could not read the imported AXIMACH icon index."));
  tx.oncomplete=()=>db.close();
 });
}
export async function getImportedProcessIconAsset(id:string):Promise<Blob|null>{
 const db=await openDatabase();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(ASSET_STORE,"readonly");
  const request=tx.objectStore(ASSET_STORE).get(id);
  request.onsuccess=()=>resolve((request.result?.blob||null) as Blob|null);
  request.onerror=()=>reject(request.error||new Error("Could not load the selected AXIMACH icon."));
  tx.oncomplete=()=>db.close();
 });
}

let bundledProcessIconImport:Promise<number>|null=null;
/**
 * Seeds the 774-image WebP library from the copy shipped inside the application.
 * The archive is packaged at public/aximach-icons/AXIMACH_Manufacturing_Icon_Library_WebP_Repo_v1.zip.
 * IndexedDB is only the offline cache; users never select or export a ZIP.
 */
export function ensureBundledProcessIconLibrary(onProgress?:(processed:number,total:number)=>void):Promise<number>{
 if(bundledProcessIconImport)return bundledProcessIconImport;
 bundledProcessIconImport=(async()=>{
  const current=await listImportedProcessIcons().catch(()=>[]);
  if(current.length===774)return 774;
  if(typeof document==="undefined"||typeof fetch==="undefined")fail("The built-in AXIMACH icon library can only be prepared inside the application.");
  const assetUrl=new URL("aximach-icons/AXIMACH_Manufacturing_Icon_Library_WebP_Repo_v1.zip",document.baseURI);
  const response=await fetch(assetUrl.toString(),{cache:"force-cache"});
  if(!response.ok)fail("The built-in 774-icon library is not present in this application package. Rebuild AXIMACH with the WebP library archive in public/aximach-icons/.");
  const archive=await response.blob();
  if(archive.size<1_000_000||archive.size>30*1024*1024)fail("The bundled AXIMACH icon archive has an unexpected size and was not imported.");
  const file=new File([archive],"AXIMACH_Manufacturing_Icon_Library_WebP_Repo_v1.zip",{type:"application/zip"});
  const count=await importProcessIconLibraryZip(file,onProgress);
  if(count!==774)fail("The built-in AXIMACH icon library did not contain all 774 expected illustrations.");
  return count;
 })().finally(()=>{bundledProcessIconImport=null;});
 return bundledProcessIconImport;
}
