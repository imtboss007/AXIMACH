type NativeDownloadBridge={
  beginDownload:(fileName:string,mimeType:string)=>boolean;
  appendDownloadChunk:(base64Chunk:string)=>boolean;
  finishDownload:()=>boolean;
  cancelDownload:()=>void;
  printHtml:(htmlBase64:string,jobName:string,paperSize:string,orientation:string)=>boolean;
};
declare global{interface Window{AXIMACH_DOWNLOAD_BRIDGE?:NativeDownloadBridge}}

function blobToDataUrl(blob:Blob):Promise<string>{
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onerror=()=>reject(new Error("Could not prepare the export file for Android Downloads."));
    reader.onload=()=>typeof reader.result==="string"?resolve(reader.result):reject(new Error("The export file could not be encoded."));
    reader.readAsDataURL(blob);
  });
}
function textToBase64(value:string){
  const bytes=new TextEncoder().encode(value);
  let binary="";
  for(let offset=0;offset<bytes.length;offset+=0x8000)binary+=String.fromCharCode(...bytes.subarray(offset,offset+0x8000));
  return btoa(binary);
}

/** Uses the generated Capacitor Android bridge when installed; browser downloads remain native anchors. */
export async function downloadBlob(blob:Blob,fileName:string):Promise<"android-downloads"|"browser-download">{
  const bridge=typeof window!=="undefined"?window.AXIMACH_DOWNLOAD_BRIDGE:undefined;
  if(bridge){
    if(!bridge.beginDownload(fileName,blob.type||"application/octet-stream"))throw new Error("Android could not create the file in Downloads/AXIMACH.");
    try{
      const dataUrl=await blobToDataUrl(blob);
      const base64=dataUrl.slice(dataUrl.indexOf(",")+1);
      const chunkSize=256*1024;
      for(let offset=0;offset<base64.length;offset+=chunkSize){
        if(!bridge.appendDownloadChunk(base64.slice(offset,offset+chunkSize)))throw new Error("Android could not write the complete export file.");
      }
      if(!bridge.finishDownload())throw new Error("Android could not finish saving the export file.");
      return "android-downloads";
    }catch(error){
      try{bridge.cancelDownload();}catch{}
      throw error;
    }
  }
  const url=URL.createObjectURL(blob);
  const anchor=document.createElement("a");
  anchor.href=url;anchor.download=fileName;anchor.rel="noopener";anchor.style.display="none";
  document.body.appendChild(anchor);anchor.click();anchor.remove();
  window.setTimeout(()=>URL.revokeObjectURL(url),60000);
  return "browser-download";
}

/** Uses Android PrintManager in the app and a user-gesture popup in a normal browser. */
export function printHtmlDocument(html:string,jobName:string,paperSize:string,orientation:"portrait"|"landscape"){
  const bridge=typeof window!=="undefined"?window.AXIMACH_DOWNLOAD_BRIDGE:undefined;
  if(bridge){
    const accepted=bridge.printHtml(textToBase64(html),jobName,paperSize,orientation);
    if(!accepted)throw new Error("Android could not open the system print dialog.");
    return "android-print";
  }
  const printWindow=window.open("","_blank");
  if(!printWindow)throw new Error("Allow pop-ups to print or save the route as PDF.");
  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  return "browser-print";
}
