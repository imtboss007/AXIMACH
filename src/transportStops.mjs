const ACTIONS=new Set(["Pickup","Drop","Transfer","Waypoint"]);
const STATUSES=new Set(["Planned","Arrived","Handed over","Received","Partially received","Exception","Cancelled"]);
const numberOrEmpty=value=>String(value??"").trim()===""?undefined:Number(String(value).trim());
function safeNumber(value,label,line){
  const parsed=numberOrEmpty(value);
  if(parsed===undefined)return undefined;
  if(!Number.isFinite(parsed)||parsed<0)throw new Error("Line "+line+": "+label+" must be a non-negative number.");
  return parsed;
}
/**
 * Parse one payload per line:
 * sequence | action | location | vendorId | operationId | payloadType | payloadId | quantity | unit | status | handedOverQty | receivedQty | rejectedQty | actualAt | handoverReference
 * payloadType is material-entry, component-part, or blank. Repeat sequence/action/location to group multiple payload items at one stop.
 */
export function parseTransportStopManifestText(text,makeId){
  const groups=new Map();
  const lines=String(text||"").split(/\r?\n/);
  try{
    for(let index=0;index<lines.length;index++){
      const raw=lines[index].trim();
      if(!raw||raw.startsWith("#"))continue;
      const cells=raw.split("|").map(value=>value.trim());
      if(cells.length!==15&&cells.length!==17)throw new Error("Line "+(index+1)+": use 15 base columns plus optional stop/item IDs (17 total), separated by |. Leave unused columns blank.");
      const [sequenceText,actionText,location,vendorId,operationId,payloadType,payloadId,quantityText,unit,statusText,handedText,receivedText,rejectedText,actualAt,handoverReference,stopIdText,itemIdText]=cells;
      const sequence=Number(sequenceText);
      if(!Number.isInteger(sequence)||sequence<1)throw new Error("Line "+(index+1)+": sequence must be a whole number starting at 1.");
      const action=actionText;
      if(!ACTIONS.has(action))throw new Error("Line "+(index+1)+": action must be Pickup, Drop, Transfer or Waypoint.");
      if(!location)throw new Error("Line "+(index+1)+": stop location is required.");
      const status=statusText||"Planned";
      if(!STATUSES.has(status))throw new Error("Line "+(index+1)+": unrecognised stop status.");
      const key=String(sequence);
      let stop=groups.get(key);
      if(!stop){
        stop={id:stopIdText||makeId("transport-stop"),sequence,action,location,vendorId:vendorId||undefined,operationId:operationId||undefined,status,actualAt:actualAt||undefined,handoverReference:handoverReference||undefined,items:[]};
        groups.set(key,stop);
      }else if((stopIdText&&stop.id!==stopIdText)||stop.action!==action||stop.location!==location||stop.vendorId!==(vendorId||undefined)||stop.operationId!==(operationId||undefined)||stop.status!==status||stop.actualAt!==(actualAt||undefined)||stop.handoverReference!==(handoverReference||undefined)){
        throw new Error("Line "+(index+1)+": stop sequence "+sequence+" conflicts with an earlier row. Keep all stop-level fields the same for every payload at that stop.");
      }
      if(payloadType||payloadId||quantityText||unit||handedText||receivedText||rejectedText){
        if(!payloadId)throw new Error("Line "+(index+1)+": payload ID is required when a payload type is supplied.");
        if(payloadType!=="material-entry"&&payloadType!=="component-part")throw new Error("Line "+(index+1)+": payload type must be material-entry or component-part.");
        if(!quantityText||!unit)throw new Error("Line "+(index+1)+": payload quantity and unit are required.");
        const quantity=safeNumber(quantityText,"quantity",index+1);
        const handedOverQuantity=safeNumber(handedText,"handed-over quantity",index+1);
        const receivedQuantity=safeNumber(receivedText,"received quantity",index+1);
        const rejectedQuantity=safeNumber(rejectedText,"rejected quantity",index+1);
        if(quantity===undefined)throw new Error("Line "+(index+1)+": payload quantity is required.");
        if(handedOverQuantity!==undefined&&handedOverQuantity>quantity)throw new Error("Line "+(index+1)+": handed-over quantity cannot exceed planned payload quantity.");
        if((receivedQuantity!==undefined||rejectedQuantity!==undefined)&&handedOverQuantity===undefined)throw new Error("Line "+(index+1)+": record handed-over quantity before received / rejected quantities.");
        if(receivedQuantity!==undefined&&receivedQuantity>quantity)throw new Error("Line "+(index+1)+": received quantity cannot exceed planned payload quantity.");
        if(rejectedQuantity!==undefined&&rejectedQuantity>quantity)throw new Error("Line "+(index+1)+": rejected quantity cannot exceed planned payload quantity.");
        if(handedOverQuantity!==undefined&&(receivedQuantity||0)+(rejectedQuantity||0)>handedOverQuantity)throw new Error("Line "+(index+1)+": received + rejected cannot exceed handed-over quantity.");
        stop.items.push({id:itemIdText||makeId("transport-stop-item"),...(payloadType==="material-entry"?{materialEntryId:payloadId}:{componentPartId:payloadId}),quantity,unit,handedOverQuantity,receivedQuantity,rejectedQuantity});
      }
    }
    return {stops:[...groups.values()].sort((a,b)=>a.sequence-b.sequence)};
  }catch(error){return {stops:[],error:error instanceof Error?error.message:String(error)};}
}

export function serializeTransportStopManifest(stops=[]){
  if(!stops?.length)return "";
  const rows=[];
  for(const stop of [...stops].sort((a,b)=>a.sequence-b.sequence)){
    const entries=stop.items?.length?stop.items:[undefined];
    for(const item of entries){
      const payloadType=item?.materialEntryId?"material-entry":item?.componentPartId?"component-part":"";
      const payloadId=item?.materialEntryId||item?.componentPartId||"";
      rows.push([stop.sequence,stop.action,stop.location,stop.vendorId||"",stop.operationId||"",payloadType,payloadId,item?.quantity??"",item?.unit||"",stop.status||"Planned",item?.handedOverQuantity??"",item?.receivedQuantity??"",item?.rejectedQuantity??"",stop.actualAt||"",stop.handoverReference||"",stop.id||"",item?.id||""].join(" | "));
    }
  }
  return rows.join("\n");
}
