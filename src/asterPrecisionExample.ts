import fixture from "./single-component-route-demo.json";
import { materialReferenceForGrade, materialDensityReference } from "./materialCatalogue";
import type {
  ManufacturingData, CompanyRecord, FactoryRecord, ComponentRecord, PurchaseOrderRecord,
  VendorRecord, CustomerRecord, ProspectRecord, ProcessDefinitionRecord, PlannedCostEntry, InspectionMeasurementRecord, MaterialRecord, BomLineRecord, ComponentPartRecord, MaterialCostEntryRecord, MaterialProcessLinkRecord, MaterialConsumptionRecord,
  OperationRecord, TransportRouteRecord, ComponentTransportLegRecord, RouteRelationshipRecord,
  RouteRelationshipType, MachineRecord, ToolingAssetRecord, FixtureAssetRecord, InventoryTransactionRecord, QuotationRecord, ContactProfileRecord, ResourceUsageEventRecord, MachineMaintenancePlanRecord, MachineMaintenanceWorkOrderRecord, MachineDowntimeRecord, PaymentTransactionRecord, SupplierInvoiceRecord, SupplierPaymentRecord, SupplierFinanceApprovalRecord, SupplierPaymentAllocationRecord, FollowUpAssignmentRecord
} from "./manufacturingData";

export const ASTER_EXAMPLE_PREFIX = "ASTER-EXAMPLE-";

export const ASTER_EXAMPLE_IDS = {
  company: "ASTER-EXAMPLE-COMPANY",
  factory: "ASTER-EXAMPLE-FACTORY",
  purchaseOrder: "ASTER-EXAMPLE-PO",
  poLine: "ASTER-EXAMPLE-PO-LINE",
  component: "ASTER-EXAMPLE-COMPONENT"
} as const;

const PREFIX = ASTER_EXAMPLE_PREFIX;
const id = (kind: string, source = "") => PREFIX + kind + (source ? "-" + source.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toUpperCase() : "");
const source = fixture as any;
const createdAt = String(source.purchaseOrder.createdAt || "2026-11-25T09:00:00.000Z");
const date = createdAt.slice(0, 10);
const stamp = () => new Date().toISOString();
const addDays = (value: string, days: number) => {
  const result = new Date(value + "T00:00:00.000Z");
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
};
const companyId = ASTER_EXAMPLE_IDS.company;
const factoryId = ASTER_EXAMPLE_IDS.factory;
const poId = ASTER_EXAMPLE_IDS.purchaseOrder;
const poLineId = ASTER_EXAMPLE_IDS.poLine;
const componentId = ASTER_EXAMPLE_IDS.component;
const vendorId = id("VENDOR", "INTERNAL");
const materialId = (value: string) => id("MATERIAL", value);
const bomId = (value: string) => id("BOM", value);
const operationId = (value: string) => id("OPERATION", value);
const routeId = (value: string) => id("ROUTE", value);
const legId = (value: string) => id("TRANSPORT-LEG", value);
const linkId = (value: string) => id("MATERIAL-LINK", value);

const company: CompanyRecord = {
  id: companyId, name: source.company.name, gstin: "", contactPerson: "ASTER Example Contact",
  phone: "", email: "example@aster.invalid", address: "Bengaluru, Karnataka, India",
  notes: "SYNTHETIC TRAINING EXAMPLE ONLY — not a real customer or production company.",
  createdAt, updatedAt: createdAt
};
const factory: FactoryRecord = {
  id: factoryId, companyId, name: "ASTER Precision Works · Demonstration Works",
  address: "Bengaluru, Karnataka, India — synthetic example",
  contactPhone: "", createdAt, updatedAt: createdAt
};
const component: ComponentRecord = {
  id: componentId, companyId, partNumber: source.component.partNumber, name: source.component.name,
  revision: "A", material: source.component.material, drawingReference: "ASTER-EXAMPLE-DRAWING",
  notes: "SYNTHETIC EXAMPLE — planned rates and quantities are illustrative only.",
  salePrice: 0, salePriceUnit: "piece", orderUnit: "Piece", quantityPerUnit: 1,
  overhead: 0, toolingCost: 0, reworkCost: 0, scrapCost: 0, rejectedQty: 0, gstRate: 0,
  createdAt, updatedAt: createdAt
};
const customer: CustomerRecord = {
  id: id("CUSTOMER", "BUYER-01"), ownerCompanyId: companyId, customerCode: "ASTER-CUST-001",
  legalName: "ASTER Example Buyer Industries", displayName: "ASTER Example Buyer",
  industry: "Industrial equipment", primaryContact: "Example purchasing desk",
  phone: "", email: "buyer@example.invalid", billingAddress: "Bengaluru, Karnataka, India",
  shippingAddress: "Bengaluru, Karnataka, India", paymentTerms: "Net 30", creditLimit: 500000,
  currency: "INR", status: "Active",
  notes: "SYNTHETIC DEMONSTRATION BUYER ONLY — not a real customer or credit account.",
  createdAt, updatedAt: createdAt
};
const po: PurchaseOrderRecord = {
  id: poId, number: source.purchaseOrder.number, companyId, factoryId, customerId: customer.id,
  issueDate: date, targetDelivery: addDays(date, 30), status: "Open",
  notes: "SYNTHETIC ASTER ROUTE EXAMPLE — not a customer purchase order.",
  lines: [{
    id: poLineId, componentId, quantity: Number(source.component.quantity) || 250,
    targetDelivery: addDays(date, 30), unitPrice: 0,
    notes: "One component / one PO line synthetic example.", allocationLevel: "component"
  }],
  createdAt, updatedAt: createdAt
};
const vendor: VendorRecord = {
  id: vendorId, company: "ASTER Precision Works · Internal Logistics (Example)",
  contact: "Synthetic logistics desk", role: "Internal demonstration carrier",
  phone: "", whatsappNumber: "", email: "logistics@example.invalid",
  address: "Bengaluru, Karnataka, India", processes: "Internal logistics; material handling; dispatch",
  machines: "", materials: "", notes: "SYNTHETIC EXAMPLE ONLY — no real vendor or transport booking.",
  status: "Active", sourceContactId: "", whatsappSyncedAt: "",
  vendorType: "Transport / Internal", createdAt, updatedAt: createdAt
};

const vendorIdForSource = (sourceVendorId?:string) => !sourceVendorId || sourceVendorId === "demo-vendor-internal" ? vendorId : id("VENDOR",sourceVendorId);
const vendorSourceIdForOperation = (row:any):string => {
  const branch=String(row.branch||"");
  const category=String(row.category||"");
  if(branch.includes("Weldment ribs")) return category==="Laser Cutting"?"demo-vendor-laser-a":"demo-vendor-cnc-a";
  if(branch.includes("Weldment webs")) return category==="Laser Cutting"?"demo-vendor-laser-b":"demo-vendor-cnc-b";
  if(category==="Heat Treatment") return "demo-vendor-heat";
  if(category==="Quality"||category==="Metrology") return "demo-vendor-ndt";
  if(category==="Laser Cutting") return "demo-vendor-laser-a";
  if(category==="VMC Machining") return "demo-vendor-cnc-a";
  if(category==="Finishing") return "demo-vendor-coating";
  if(category==="Forming"||category==="Fabrication"||category==="Welding") return "demo-vendor-laser-a";
  if(category==="Turning"||category==="Gear Cutting"||category==="Wire EDM"||category==="Grinding"||category==="Sawing"||category==="Punching"||category==="Deburring") return "demo-vendor-cnc-a";
  return "demo-vendor-internal";
};
const vendorRows: VendorRecord[] = (source.vendors as any[]).map(row => {
  const mappedId=vendorIdForSource(row.id);
  if(row.id==="demo-vendor-internal") return {...vendor,id:mappedId};
  const related=(source.operations as any[]).filter(operation=>vendorIdForSource(vendorSourceIdForOperation(operation))===mappedId);
  const processes=[...new Set(related.map(operation=>String(operation.processType||operation.name)))];
  const machineNames=[...new Set(related.map(operation=>String(operation.processType||operation.category)))];
  const suppliedMaterials=(source.materials as any[]).filter(material=>vendorIdForSource(material.preferredVendorId)===mappedId).map(material=>String(material.grade||material.name));
  return {
    id:mappedId,company:String(row.company||"ASTER synthetic supplier"),contact:String(row.contact||"Synthetic supplier contact"),
    role:"Synthetic job-work supplier",phone:"",whatsappNumber:"",email:String(row.id).replace(/[^a-z0-9]+/gi,"-")+"@example.invalid",
    address:"SYNTHETIC DEMO LOCATION — not a verified supplier address",
    processes:processes.join("; ")||"Material supply and job-work coordination",processDefinitionIds:[],
    machines:machineNames.join("; "),materials:suppliedMaterials.join("; "),
    notes:"SYNTHETIC ASTER SUPPLIER RECORD — capability and identity are illustrative; do not contact or place a live order.",
    status:"Demo only — not verified",sourceContactId:"",whatsappSyncedAt:"",vendorType:"Synthetic demo supplier",
    createdAt,updatedAt:createdAt
  };
});

const materialRows: MaterialRecord[] = (source.materials as any[]).map(row => {
  const reference = materialReferenceForGrade(String(row.grade || row.name || ""));
  const materialType = reference?.[3] || (/aluminium/i.test(String(row.name)+" "+String(row.grade)) ? "Aluminium" : "Other");
  return {
    id: materialId(row.id), code: row.code, name: row.name, grade: row.grade, unit: row.unit === "piece" ? "piece" : "kg",
    specification: row.specification || "", preferredVendorId: vendorIdForSource(row.preferredVendorId), materialType,
    densityKgM3: reference?.[2] ?? materialDensityReference(String(row.grade || ""), materialType),
    densityUnit: "kg/m3" as const,
    ratePerUnit: Number(row.ratePerUnit) || 0,
    notes: "SYNTHETIC ASTER EXAMPLE MATERIAL — density is a kg/m³ reference; verify the exact grade and supplier certificate before production use.",
    createdAt, updatedAt: createdAt
  };
});
const materialBySource = new Map((source.materials as any[]).map(row => [row.id, row]));
const componentPartIdForBom = (row:any) => id("COMPONENT-PART",row.id);
const componentPartRows:ComponentPartRecord[]=(source.bomLines as any[]).map((row:any,index:number)=>{
  const material=materialBySource.get(row.materialId)||{};
  const related=(source.operations as any[]).filter(operation=>operation.subComponent===row.subComponent);
  const vendorIds=[...new Set([vendorIdForSource(material.preferredVendorId),...related.map(operation=>vendorIdForSource(vendorSourceIdForOperation(operation)))])];
  return {
    id:componentPartIdForBom(row),companyId,componentId,
    partNumber:component.partNumber+"-SUB-"+String(index+1).padStart(2,"0"),
    name:String(row.subComponent||"Component sub-part"),revision:String(row.revision||"A"),
    drawingReference:"ASTER-EXAMPLE-DRAWING-"+String(index+1).padStart(2,"0"),
    shapeType:/plate|rib|web|gusset/i.test(String(row.subComponent))?"Plate / profile":"Machined blank",
    dimensions:{},dimensionUnits:{},materialId:materialId(row.materialId),materialIds:[materialId(row.materialId)],
    vendorIds,notes:"SYNTHETIC SUB-PART OF THE SINGLE AST-1001 FINISHED COMPONENT — not an additional customer component.",
    createdAt,updatedAt:createdAt
  };
});
const componentPartByBom=new Map((source.bomLines as any[]).map(row=>[row.id,componentPartRows.find(part=>part.id===componentPartIdForBom(row))!]));
const bomRows: BomLineRecord[] = (source.bomLines as any[]).map(row => ({
  id: bomId(row.id), componentId, partId:componentPartIdForBom(row), materialId: materialId(row.materialId), revision: row.revision || "A",
  quantityPerPart: Number(row.quantityPerPart) || 0, unit: materialBySource.get(row.materialId)?.unit || "kg",
  scrapPercent: Number(row.scrapPercent) || 0,
  notes: "SYNTHETIC BOM ALLOCATION — " + (row.subComponent || "component material"),
  createdAt, updatedAt: createdAt
}));
const materialLinks: MaterialProcessLinkRecord[] = (source.materialProcessLinks as any[]).map(row => ({
  id: linkId(row.id), companyId, poId, poLineId, componentId, bomLineId: bomId(row.bomLineId),
  materialId: materialId(row.materialId), operationId: operationId(row.operationId),
  quantityPerPart: Number(row.quantityPerPart) || 0, unit: row.unit || "kg",
  flowType: row.flowType === "Consumable" ? "Consumable" : row.flowType === "WIP transfer" ? "WIP transfer" : row.flowType === "Output" ? "Output" : "Material input",
  placement: row.placement === "after" ? "after" : "before",
  notes: "SYNTHETIC ASTER EXAMPLE — " + (row.notes || "material-to-process link"),
  createdAt, updatedAt: createdAt
}));
const linkForMaterial = new Map((source.materialProcessLinks as any[]).map(row => [row.materialId, row]));
const materialCostRows: MaterialCostEntryRecord[] = (source.bomLines as any[]).map(row => {
  const material = materialBySource.get(row.materialId) || {};
  const perPart = Number(row.quantityPerPart) || 0;
  const rate = Number(material.ratePerUnit) || 0;
  const totalQuantity = perPart * (Number(source.component.quantity) || 250) * (1 + (Number(row.scrapPercent) || 0) / 100);
  const linked = linkForMaterial.get(row.materialId);
  return {
    id: id("MATERIAL-ENTRY", row.id), scope: "process-map", companyId, poId, poLineId, componentId,
    partNumber: componentPartByBom.get(row.id)?.partNumber || source.component.partNumber,
    partName: componentPartByBom.get(row.id)?.name || source.component.name,
    partId:componentPartIdForBom(row),
    materialId: materialId(row.materialId), materialName: material.name || "Example material",
    materialGrade: material.grade || "", densityKgM3: material.densityKgM3 || 0, anchorOperationId: linked ? operationId(linked.operationId) : "",
    shapeType: "", dimensions: {}, dimensionUnits: {}, quantity: totalQuantity,
    weightPerPieceKg: material.unit === "kg" ? perPart : 0,
    totalWeightKg: material.unit === "kg" ? totalQuantity : 0,
    priceUnit: material.unit === "lb" ? "lb" : "kg", materialRate: rate, materialCost: rate * totalQuantity,
    cuttingType: "", cuttingBasis: "", cuttingRate: 0, cutsPerPiece: 0, cuttingHours: 0,
    cuttingCost: 0, wastagePercent: Number(row.scrapPercent) || 0,
    vendorId: vendorIdForSource(material.preferredVendorId), givenDate: date, deliveryDate: addDays(date, 2), actualDeliveryDate: "",
    poReference: source.purchaseOrder.number, notes: "SYNTHETIC ASTER EXAMPLE — illustrative material requirement.",
    currency: "INR", createdAt, updatedAt: createdAt
  };
});
const processDefinitionSources = Array.from(new Map((source.operations as any[]).map(row => [
  String(row.category || "General") + "|" + String(row.processType || row.name), row
])).values());
const processDefinitionRows: ProcessDefinitionRecord[] = processDefinitionSources.map(row => {
  const processType = String(row.processType || row.name);
  const category = String(row.category || "General");
  const related = (source.operations as any[]).filter(item => String(item.category || "General") === category && String(item.processType || item.name) === processType);
  const subcategories = [...new Set(related.map(item => String(item.subProcess || "").trim()).filter(Boolean))];
  const linkedVendorIds=[...new Set(related.map(item=>vendorIdForSource(vendorSourceIdForOperation(item))))];
  return {
    id: id("PROCESS", category + "-" + processType), processType, category, subcategories,
    subcategoryIds: subcategories.map(sub => id("PROCESS-SUBCATEGORY", category + "-" + processType + "-" + sub)),
    vendorIds: linkedVendorIds, notes: "SYNTHETIC ASTER EXAMPLE PROCESS DEFINITION — test only.",
    createdAt, updatedAt: createdAt
  };
});
vendorRows.forEach(row=>{row.processDefinitionIds=processDefinitionRows.filter(definition=>definition.vendorIds.includes(row.id)).map(definition=>definition.id);});
const processDefinitionByKey = new Map(processDefinitionRows.map(item => [item.category + "|" + item.processType, item]));
const demoMachineId=id("MACHINE","VMC-1200");
const demoToolId=id("TOOLING","END-MILL-12");
const demoFixtureId=id("FIXTURE","PRECISION-VICE");
const machinableDefinitions=processDefinitionRows.filter(row=>/machin|mill|drill|boring|tap|thread/i.test(row.category+" "+row.processType));
const demoMachineRows:MachineRecord[]=[{
  id:demoMachineId,companyId,factoryId,assetCode:"ASTER-EXAMPLE-VMC-001",name:"ASTER Demonstration VMC 1200",
  machineType:"Vertical machining centre (VMC)",manufacturer:"Synthetic training record",model:"VMC 1200 · demo",
  serialNumber:"ASTER-EXAMPLE-SERIAL",controller:"Generic CNC · simulation only",axisCount:3,
  workEnvelopeXmm:1200,workEnvelopeYmm:600,workEnvelopeZmm:600,spindleMaxRpm:10000,
  positioningAccuracyMicron:10,maxWorkpieceWeightKg:500,
  processDefinitionIds:machinableDefinitions.map(row=>row.id),
  materialCapabilities:["Carbon steel","Alloy steel","Aluminium","Stainless steel"],
  status:"Available",commissionedAt:date,nextMaintenanceAt:addDays(date,30),
  notes:"SYNTHETIC ASSET FOR MODULE-LINK TESTING ONLY — not a physical machine or availability statement.",
  createdAt,updatedAt:createdAt
}];
const demoToolRows:ToolingAssetRecord[]=[{
  id:demoToolId,companyId,factoryId,assetCode:"ASTER-EXAMPLE-TOOL-001",name:"12 mm carbide end mill · demo",
  toolType:"Solid carbide end mill",manufacturer:"Synthetic training record",model:"4-flute · 12 mm",
  specification:"Illustrative Ø12 mm, 4-flute, carbide end mill",holderInterface:"BT40",
  coating:"AlTiN · illustrative",diameterMm:12,fluteCount:4,maxRpm:12000,
  compatibleMachineIds:[demoMachineId],machineTypeCapabilities:["VMC","CNC machining centre"],
  processDefinitionIds:machinableDefinitions.map(row=>row.id),materialCapabilities:["Carbon steel","Alloy steel","Aluminium"],
  toolLifeLimitMinutes:600,toolLifeUsedMinutes:0,toolLifeLimitCycles:1000,toolLifeUsedCycles:0,
  regrindCount:0,maxRegrinds:3,status:"Available",storageLocation:"ASTER demo tooling cabinet",
  notes:"SYNTHETIC TOOLING ASSET — illustrative compatibility and life limits; verify real tooling before production.",
  createdAt,updatedAt:createdAt
}];
const demoFixtureRows:FixtureAssetRecord[]=[{
  id:demoFixtureId,companyId,factoryId,assetCode:"ASTER-EXAMPLE-FIXTURE-001",
  name:"Precision machine vice · demo",fixtureType:"Machine vice / workholding",
  manufacturer:"Synthetic training record",model:"160 mm modular vice",
  workholdingType:"Mechanical vice with soft-jaw option",compatibleMachineIds:[demoMachineId],
  machineTypeCapabilities:["VMC","CNC machining centre"],
  processDefinitionIds:machinableDefinitions.map(row=>row.id),componentIds:[componentId],
  maxWorkpieceWeightKg:80,maxClampForceKn:35,repeatabilityMicron:20,
  usageCycles:0,maxUsageCycles:50000,status:"Available",storageLocation:"ASTER demo fixture rack",
  setupNotes:"Illustrative datum setup only; establish actual clamping force and datum plan from drawing.",
  notes:"SYNTHETIC FIXTURE ASSET — not a physical asset or verified capacity.",
  createdAt,updatedAt:createdAt
}];
const operations: OperationRecord[] = (source.operations as any[]).map(row => ({
  id: operationId(row.id), poId, poLineId, componentId,
  processDefinitionId: processDefinitionByKey.get(String(row.category || "General") + "|" + String(row.processType || row.name))?.id,
  processSubcategoryId: processDefinitionByKey.get(String(row.category || "General") + "|" + String(row.processType || row.name))?.subcategoryIds?.[processDefinitionByKey.get(String(row.category || "General") + "|" + String(row.processType || row.name))?.subcategories.indexOf(String(row.subProcess || "")) ?? -1],
  sequence: Number(row.sequence) || 0, name: row.name, category: row.category,
  machine: row.processType || row.category, vendorId:vendorIdForSource(vendorSourceIdForOperation(row)),
   machineId:/machin|mill|drill|boring|tap/i.test(row.category+" "+row.processType) ? demoMachineId : undefined,
   toolingAssetIds:/machin|mill|drill|boring|tap/i.test(row.category+" "+row.processType) ? [demoToolId] : [],
   fixtureAssetIds:/machin|mill|drill|boring|tap/i.test(row.category+" "+row.processType) ? [demoFixtureId] : [], status: "Planned",
  plannedStart: "", plannedEnd: "", actualStart: "", actualEnd: "",
  quantity: Number(row.quantity) || Number(source.component.quantity) || 250,
  completed: 0, accepted: 0, rejected: 0,
  ratePerPart: Number(row.ratePerPartINR ?? row.rate) || 0, actualRatePerPart: 0,
  transportVendorId: "", transportPickup: "", transportDelivery: "", transportCost: 0,
  qualityNotes: "", inspectionResult: "Not assessed",
  notes: "SYNTHETIC ASTER EXAMPLE — " + [row.subProcess, row.subComponent].filter(Boolean).join(" · "),
  paymentStatus: row.id==="op-007"?"Paid":"Unpaid",
  paidAmount: row.id==="op-007"?(Number(row.rate)||78)*(Number(row.quantity)||250):0,
  paymentReference: row.id==="op-007"?"ASTER-EXAMPLE-PROCESS-PAYMENT-001":"",
  subcategory: row.subProcess || "", executionType: "Internal",
  toleranceCategory: "Precision",
  inspectionRequired: /quality|metrology/i.test(row.category || ""),
  transportFrom: "", transportTo: "", transportVehicleType: "", transportRouteId: "",
  branch: row.branch || "Main route", parentId: row.parentId ? operationId(row.parentId) : "",
  relationType: row.relationType === "alternate" || row.relationType === "rework" ? row.relationType : undefined,
  costIncluded: Boolean(row.costIncluded), createdAt, updatedAt: createdAt
}));
const plannedCostRows: PlannedCostEntry[] = operations.map(operation => ({
  id: id("PLANNED-COST", operation.id), companyId, poId, componentId,
  processDefinitionId: operation.processDefinitionId, processSubcategoryId: operation.processSubcategoryId,
  companyName: company.name, poNumber: po.number,
  componentName: component.name, componentNumber: component.partNumber,
  processType: operation.name, processCategory: operation.category, processSubcategory: operation.subcategory,
  plannedQty: operation.quantity || Number(source.component.quantity) || 250, unit: "piece",
  plannedRate: operation.ratePerPart, notes: "SYNTHETIC ASTER EXAMPLE — planned comparison only, not an actual quote.",
  createdAt, updatedAt: createdAt
}));
const inspectionMeasurementRows: InspectionMeasurementRecord[] = operations.filter(operation => operation.inspectionRequired).map(operation => ({
  id: id("INSPECTION", operation.id), operationId: operation.id, poId, poLineId, componentId,
  characteristic: "Demo inspection characteristic — replace with drawing requirement",
  nominalValue: null, lowerLimit: null, upperLimit: null, measuredValue: 0, unit: "mm",
  result: "Not assessed", notes: "SYNTHETIC EXAMPLE PLACEHOLDER — no physical measurement has been performed.",
  inspectedAt: createdAt, createdAt, updatedAt: createdAt
}));

const quotationOperation=operations.find(row=>row.ratePerPart>0)||operations[0];
const quotationRows:QuotationRecord[]=[
  {id:id("QUOTATION","PROCESS-001"),poId,poLineId,componentId,operationId:quotationOperation.id,vendorId:quotationOperation.vendorId,
   quoteReference:"ASTER-EXAMPLE-QUOTE-001",quotedAt:createdAt,validUntil:addDays(date,15),
   quantity:quotationOperation.quantity,ratePerPart:quotationOperation.ratePerPart,transportCost:0,leadDays:7,status:"Received",
   notes:"SYNTHETIC QUOTATION FOR WORKFLOW TESTING — not a supplier offer or payable commitment.",createdAt,updatedAt:createdAt},
  {id:id("QUOTATION","LASER-A-001"),poId,poLineId,componentId,operationId:operationId("op-007"),vendorId:vendorIdForSource("demo-vendor-laser-a"),
   quoteReference:"ASTER-EXAMPLE-QUOTE-LASER-A",quotedAt:createdAt,validUntil:addDays(date,15),
   quantity:Number(source.component.quantity)||250,ratePerPart:78,transportCost:420,leadDays:5,status:"Selected",
   notes:"SYNTHETIC LASER VENDOR QUOTE — same component/PO; not a supplier offer.",createdAt,updatedAt:createdAt},
  {id:id("QUOTATION","LASER-B-001"),poId,poLineId,componentId,operationId:operationId("op-031"),vendorId:vendorIdForSource("demo-vendor-laser-b"),
   quoteReference:"ASTER-EXAMPLE-QUOTE-LASER-B",quotedAt:createdAt,validUntil:addDays(date,15),
   quantity:Number(source.component.quantity)||250,ratePerPart:86,transportCost:500,leadDays:6,status:"Received",
   notes:"SYNTHETIC ALTERNATE VENDOR QUOTE — same component/PO; not a supplier offer.",createdAt,updatedAt:createdAt}
];
const contactProfileRows:ContactProfileRecord[]=[
  {id:id("CONTACT","COMPANY"),linkedType:"company",linkedId:companyId,name:"ASTER Demo Purchasing Contact",
   role:"Example purchasing coordinator",group:"Buyer / purchasing",phone:"",whatsapp:"",email:"purchasing@example.invalid",
   address:"Bengaluru, Karnataka, India",followUpDate:"",history:"Synthetic example contact only; do not contact.",createdAt,updatedAt:createdAt},
  ...(source.vendors as any[]).map(row=>({
    id:id("CONTACT",row.id),linkedType:"vendor" as const,linkedId:vendorIdForSource(row.id),
    name:String(row.contact||"ASTER synthetic vendor contact"),role:"Synthetic vendor coordinator",
    group:"ASTER demo supplier network",phone:"",whatsapp:"",
    email:String(row.id).replace(/[^a-z0-9]+/gi,"-")+"@example.invalid",
    address:"SYNTHETIC DEMO CONTACT — not a verified address",
    followUpDate:"",history:"SYNTHETIC CONTACT RECORD — do not call, message or contact.",
    createdAt,updatedAt:createdAt
  }))
];
const materialConsumptionRows:MaterialConsumptionRecord[]=materialLinks.map((link,index)=>{
  const bom=(source.bomLines as any[]).find(row=>bomId(row.id)===link.bomLineId);
  const planned=link.quantityPerPart*(Number(source.component.quantity)||250);
  return {
    id:id("MATERIAL-CONSUMPTION",link.id),companyId,factoryId,poId,poLineId,componentId,
    partId:bom?componentPartIdForBom(bom):undefined,bomLineId:link.bomLineId,materialId:link.materialId,
    operationId:link.operationId,unit:link.unit,plannedQuantity:planned,issuedQuantityAtRecord:planned,
    consumedQuantity:Number((planned*0.96).toFixed(3)),scrapQuantity:Number((planned*0.02).toFixed(3)),
    returnedQuantity:Number((planned*0.02).toFixed(3)),sourceMaterialProcessLinkIds:[link.id],
    occurredAt:createdAt,reference:"ASTER-EXAMPLE-CONSUMPTION-"+String(index+1).padStart(2,"0"),
    recordedBy:"ASTER synthetic test dataset",
    notes:"SYNTHETIC MATERIAL ISSUE / CONSUMPTION / SCRAP / RETURN — not a physical stock transaction.",
    createdAt,updatedAt:createdAt
  };
});
const inventoryConsumptionTransactionRows:InventoryTransactionRecord[]=materialConsumptionRows.flatMap((consumption,index)=>[
  {
    id:id("MATERIAL-ISSUE",consumption.id),itemType:"material" as const,itemId:consumption.materialId,
    transactionType:"Issue to production" as const,direction:"out" as const,quantity:consumption.issuedQuantityAtRecord,
    occurredAt:createdAt,reference:"ASTER-EXAMPLE-ISSUE-"+String(index+1).padStart(2,"0"),
    notes:"SYNTHETIC ISSUE LINKED TO MATERIAL CONSUMPTION — not a physical stock movement.",
    companyId,factoryId,poId,poLineId,operationId:consumption.operationId,vendorId,
    reversalOfId:"",sourceConsumptionId:consumption.id,createdAt,createdBy:"ASTER synthetic test dataset",updatedAt:createdAt
  },
  ...(consumption.returnedQuantity>0?[{
    id:id("MATERIAL-RETURN",consumption.id),itemType:"material" as const,itemId:consumption.materialId,
    transactionType:"Return" as const,direction:"in" as const,quantity:consumption.returnedQuantity,
    occurredAt:createdAt,reference:"ASTER-EXAMPLE-RETURN-"+String(index+1).padStart(2,"0"),
    notes:"SYNTHETIC RETURN LINKED TO MATERIAL CONSUMPTION — not a physical stock movement.",
    companyId,factoryId,poId,poLineId,operationId:consumption.operationId,vendorId,
    reversalOfId:"",sourceConsumptionId:consumption.id,createdAt,createdBy:"ASTER synthetic test dataset",updatedAt:createdAt
  }]:[])
]);
const prospectRows:ProspectRecord[]=[{
  id:id("PROSPECT","BUYER-OPPORTUNITY-001"),ownerCompanyId:companyId,
  businessName:"ASTER Example Industrial OEM Prospect",industry:"Industrial equipment",
  region:"Bengaluru / Karnataka",stage:"Qualified",evidence:[],
  notes:"SYNTHETIC LEAD-DISCOVERY RECORD ONLY — no real company research or outreach has occurred.",
  createdAt,updatedAt:createdAt
}];
const resourceUsageRows:ResourceUsageEventRecord[]=[
  {id:id("RESOURCE-USAGE","TOOL-OP-030"),companyId,factoryId,resourceType:"tooling",resourceId:demoToolId,
   operationId:operationId("op-030"),eventType:"Production use",runtimeMinutes:45,cycles:250,
   inspectionResult:"Not assessed",inspectionDueAt:addDays(date,30),occurredAt:createdAt,
   notes:"SYNTHETIC TOOL-LIFE EVENT — no physical machine/tool use is asserted.",createdAt,updatedAt:createdAt},
  {id:id("RESOURCE-USAGE","FIXTURE-OP-030"),companyId,factoryId,resourceType:"fixture",resourceId:demoFixtureId,
   operationId:operationId("op-030"),eventType:"Production use",runtimeMinutes:45,cycles:250,
   inspectionResult:"Not assessed",inspectionDueAt:addDays(date,30),occurredAt:createdAt,
   notes:"SYNTHETIC FIXTURE-CYCLE EVENT — not a physical usage record.",createdAt,updatedAt:createdAt}
];
const maintenancePlanRows:MachineMaintenancePlanRecord[]=[{
  id:id("MAINTENANCE-PLAN","VMC-1200-PREVENTIVE"),companyId,factoryId,machineId:demoMachineId,
  planName:"ASTER demo VMC preventive maintenance",maintenanceType:"Preventive",frequencyValue:1,
  frequencyUnit:"Months",lastCompletedAt:date,nextDueAt:addDays(date,30),estimatedDurationHours:2,
  checklist:["Clean enclosure and chip conveyor","Verify lubrication and coolant","Check spindle runout","Verify axis backlash"],
  assignedTo:"Synthetic maintenance technician",active:true,
  notes:"SYNTHETIC PREVENTIVE MAINTENANCE PLAN — no physical maintenance is scheduled.",createdAt,updatedAt:createdAt
}];
const maintenanceWorkOrderRows:MachineMaintenanceWorkOrderRecord[]=[{
  id:id("MAINTENANCE-WO","VMC-1200-001"),companyId,factoryId,machineId:demoMachineId,
  planId:maintenancePlanRows[0].id,workOrderNumber:"ASTER-EXAMPLE-MWO-001",workType:"Preventive",
  priority:"Normal",status:"Completed",title:"Demo VMC preventive service history",
  reportedAt:createdAt,scheduledStart:createdAt,scheduledEnd:createdAt,actualStart:createdAt,actualEnd:createdAt,
  symptom:"Synthetic example only",rootCause:"Not applicable — no physical machine fault reported",
  actionTaken:"Illustrative inspection checklist completed in the demo dataset",
  technician:"Synthetic maintenance technician",estimatedCost:0,actualCost:0,
  notes:"SYNTHETIC WORK ORDER — not a real maintenance activity or expense.",createdAt,updatedAt:createdAt
}];
const machineDowntimeRows:MachineDowntimeRecord[]=[{
  id:id("MACHINE-DOWNTIME","VMC-1200-001"),companyId,factoryId,machineId:demoMachineId,
  workOrderId:maintenanceWorkOrderRows[0].id,downtimeType:"Planned maintenance",
  startedAt:createdAt,endedAt:createdAt,reason:"Synthetic preventive maintenance example",
  productionImpactQty:0,recordedBy:"ASTER synthetic test dataset",
  notes:"SYNTHETIC DOWNTIME EVENT — not a real production interruption.",createdAt,updatedAt:createdAt
}];
const paymentTransactionRows:PaymentTransactionRecord[]=[{
  id:id("PROCESS-PAYMENT","OP-007"),operationId:operationId("op-007"),poId,poLineId,componentId,
  vendorId:vendorIdForSource("demo-vendor-laser-a"),
  amount:(Number((source.operations as any[]).find(row=>row.id==="op-007")?.rate)||78)*(Number(source.component.quantity)||250),
  paidAt:createdAt,reference:"ASTER-EXAMPLE-PROCESS-PAYMENT-001",
  notes:"SYNTHETIC PROCESS PAYMENT LEDGER EXAMPLE — not a bank transfer, supplier remittance or real payment.",
  createdAt,updatedAt:createdAt
}];
const supplierInvoiceRows:SupplierInvoiceRecord[]=[{
  id:id("SUPPLIER-INVOICE","LASER-A-001"),companyId,factoryId,vendorId:vendorIdForSource("demo-vendor-laser-a"),
  poId,poLineId,invoiceNumber:"ASTER-EXAMPLE-INV-001",invoiceDate:date,dueDate:addDays(date,30),
  currency:"INR",subtotal:19500,taxAmount:3510,totalAmount:23010,status:"Submitted",
  notes:"SYNTHETIC SUPPLIER INVOICE FOR AP WORKFLOW TESTING — no legal invoice or liability exists.",
  createdBy:"ASTER synthetic test dataset",createdAt,updatedAt:createdAt
}];
const supplierPaymentRows:SupplierPaymentRecord[]=[{
  id:id("SUPPLIER-PAYMENT","LASER-A-001"),companyId,factoryId,vendorId:vendorIdForSource("demo-vendor-laser-a"),
  paymentDate:date,method:"Other",bankReference:"ASTER-EXAMPLE-NO-TRANSFER",
  amount:2500,currency:"INR",status:"Draft",
  notes:"SYNTHETIC DRAFT PAYMENT ONLY — not released and no money has moved.",
  createdBy:"ASTER synthetic test dataset",createdAt,updatedAt:createdAt
}];
const supplierFinanceApprovalRows:SupplierFinanceApprovalRecord[]=[{
  id:id("SUPPLIER-FINANCE-REVIEW","INV-001"),targetType:"invoice",targetId:supplierInvoiceRows[0].id,
  decision:"Returned",decidedBy:"ASTER Demo Finance Reviewer",decidedByRole:"manager",
  comments:"SYNTHETIC APPROVAL-WORKFLOW EXAMPLE — returned for sample supporting-document review; not a real finance decision.",
  decidedAt:createdAt,targetUpdatedAt:createdAt,createdAt,updatedAt:createdAt
}];
const supplierPaymentAllocationRows:SupplierPaymentAllocationRecord[]=[{
  id:id("SUPPLIER-PAYMENT-ALLOCATION","INV-001"),paymentId:supplierPaymentRows[0].id,
  invoiceId:supplierInvoiceRows[0].id,amount:2500,
  notes:"SYNTHETIC DRAFT ALLOCATION — not a cleared payment.",createdBy:"ASTER synthetic test dataset",
  createdAt,updatedAt:createdAt
}];
const vendorContact=(sourceVendorId:string):ContactProfileRecord=>{
  const mappedVendorId=vendorIdForSource(sourceVendorId);
  const contact=contactProfileRows.find(row=>row.linkedType==="vendor"&&row.linkedId===mappedVendorId);
  if(!contact)throw new Error("ASTER example is missing the synthetic Contact 360 record for vendor "+sourceVendorId);
  return contact;
};
const followUpAssignmentRows:FollowUpAssignmentRecord[]=[
  {id:id("FOLLOW-UP","PO-DELIVERY"),moduleId:"purchasing",recordId:poId,recordLabel:po.number,
   contactId:contactProfileRows[0].id,contactName:contactProfileRows[0].name,contactPhone:"",contactEmail:contactProfileRows[0].email,createdAt,updatedAt:createdAt},
  {id:id("FOLLOW-UP","RAW-MATERIAL-PICKUP"),moduleId:"transport-master",recordId:legId("demo-leg-weldment-raw"),recordLabel:"E350 raw material pickup",
   contactId:vendorContact("demo-vendor-rawmill").id,contactName:vendorContact("demo-vendor-rawmill").name,contactPhone:"",contactEmail:vendorContact("demo-vendor-rawmill").email,createdAt,updatedAt:createdAt},
  {id:id("FOLLOW-UP","QUALITY-RELEASE"),moduleId:"quality",recordId:id("INSPECTION",operationId("op-037")),recordLabel:"Weldment NDT and dimensional release",
   contactId:vendorContact("demo-vendor-ndt").id,contactName:vendorContact("demo-vendor-ndt").name,contactPhone:"",contactEmail:vendorContact("demo-vendor-ndt").email,createdAt,updatedAt:createdAt},
  {id:id("FOLLOW-UP","SUPPLIER-INVOICE"),moduleId:"costing",recordId:supplierInvoiceRows[0].id,recordLabel:supplierInvoiceRows[0].invoiceNumber,
   contactId:vendorContact("demo-vendor-laser-a").id,contactName:vendorContact("demo-vendor-laser-a").name,contactPhone:"",contactEmail:vendorContact("demo-vendor-laser-a").email,createdAt,updatedAt:createdAt}
];

const inventoryTransactionRows:InventoryTransactionRecord[]=materialRows.map((material,index)=>({
  id:id("OPENING-STOCK",material.id),itemType:"material",itemId:material.id,
  transactionType:"Opening balance",direction:"in",quantity:material.unit==="piece"?50:100,
  occurredAt:createdAt,reference:"ASTER-EXAMPLE-OPENING-"+String(index+1).padStart(2,"0"),
  notes:"SYNTHETIC TEST STOCK ONLY — illustrative opening quantity, not a physical stock count or verified balance.",
  companyId,factoryId,poId:"",poLineId:"",operationId:"",vendorId,reversalOfId:"",
  createdAt,createdBy:"ASTER synthetic test dataset",updatedAt:createdAt
}));
const routeRows: TransportRouteRecord[] = (source.transportRoutes as any[]).map(row => ({
  id: routeId(row.id), vendorId:vendorIdForSource(row.vendorId), fromLocation: row.fromLocation, toLocation: row.toLocation,
  tripDirection: row.tripDirection === "Two-way" ? "Two-way" : "One-way",
  vehicleType: row.vehicleType, fixedAmount: Number(row.fixedAmount) || 0,
  currency: "INR", active: true,
  notes: "SYNTHETIC ASTER EXAMPLE ROUTE — not a booking. " + (row.notes || ""),
  createdAt, updatedAt: createdAt
}));
const sourceTransportRouteById=new Map((source.transportRoutes as any[]).map(row=>[row.id,row]));
const transportLegRows: ComponentTransportLegRecord[] = (source.transportLegs as any[]).map(row => ({
  id: legId(row.id), poId, poLineId, componentId, sequence: Number(row.sequence) || 0,
  routeId: routeId(row.routeId), vendorId:vendorIdForSource(sourceTransportRouteById.get(row.routeId)?.vendorId), fromLocation: row.fromLocation, toLocation: row.toLocation,
  tripDirection: row.tripDirection === "Two-way" ? "Two-way" : "One-way",
  vehicleType: row.vehicleType, fixedAmount: Number(row.fixedAmount) || 0,
  tripCount: Number(row.tripCount) || 1,
  anchorOperationId: row.anchorOperationId ? operationId(row.anchorOperationId) : "",
  targetOperationId: row.targetOperationId ? operationId(row.targetOperationId) : undefined,
  sourceOperationIds: (Array.isArray(row.sourceOperationIds) && row.sourceOperationIds.length ? row.sourceOperationIds : row.anchorOperationId ? [row.anchorOperationId] : []).map(operationId),
  targetOperationIds: (Array.isArray(row.targetOperationIds) && row.targetOperationIds.length ? row.targetOperationIds : row.targetOperationId ? [row.targetOperationId] : []).map(operationId),
  sourceMaterialEntryIds: (Array.isArray(row.sourceMaterialEntryIds) ? row.sourceMaterialEntryIds : [])
    .map((materialEntryId:string) => id("MATERIAL-ENTRY", materialEntryId)),
  materialEntryId: row.materialEntryId ? id("MATERIAL-ENTRY", row.materialEntryId) : undefined,
  placement: row.placement === "start" || row.placement === "before" ? row.placement : "after",
  stops: Array.isArray(row.stops) ? row.stops.map((stop:any)=>({
    ...stop,id:id("TRANSPORT-STOP",stop.id),vendorId:stop.vendorId?vendorIdForSource(stop.vendorId):undefined,
    operationId:stop.operationId?operationId(stop.operationId):undefined,
    items:(Array.isArray(stop.items)?stop.items:[]).map((item:any)=>({
      ...item,id:id("TRANSPORT-STOP-ITEM",item.id),
      materialEntryId:item.materialEntryId?id("MATERIAL-ENTRY",item.materialEntryId):undefined,
      componentPartId:item.componentPartId?componentPartIdForBom({id:item.componentPartId}):undefined
    }))
  })) : undefined,
  pickupAt: date, deliveryAt: addDays(date, 1), status: "Planned", completedTrips: 0,
  notes: "SYNTHETIC ASTER EXAMPLE TRANSPORT — not a real dispatch.",
  createdAt, updatedAt: createdAt
}));

const relationshipTypes = new Set<RouteRelationshipType>([
  "main", "alternate", "rework", "dependency", "parallel", "merge", "split",
  "follow-on", "feedback", "conditional", "successor", "quality-inspection",
  "hold-release", "outsourced-operation", "tooling-fixture-dependency", "setup-changeover",
  "calibration-dependency", "material-substitution", "scrap-disposition", "queue-waiting",
  "traceability-link"
]);
const operationSourceIds = new Set((source.operations as any[]).map(row => row.id));
const edgeRows = (source.edges as any[])
  .filter(row => relationshipTypes.has(row.type) && operationSourceIds.has(row.source) && operationSourceIds.has(row.target))
  .map(row => ({ id: row.id, from: row.source, to: row.target, type: row.type as RouteRelationshipType, label: row.label || row.type }));
// The original drawing uses visual gate nodes for the four-way split and assembly merge.
// Route Flow persists operation-to-operation links, so preserve those same route semantics
// with explicit operation endpoints rather than importing non-operation drawing nodes.
edgeRows.push(
  { id: "aster-split-shaft", from: "op-001", to: "op-002", type: "split", label: "SHAFT WORKSTREAM" },
  { id: "aster-split-bracket", from: "op-001", to: "op-007", type: "split", label: "BRACKET WORKSTREAM" },
  { id: "aster-split-base", from: "op-001", to: "op-011", type: "split", label: "BASE PLATE WORKSTREAM" },
  { id: "aster-split-manifold", from: "op-001", to: "op-014", type: "split", label: "MANIFOLD WORKSTREAM" },
  { id: "aster-parallel-shaft-bracket", from: "op-002", to: "op-007", type: "parallel", label: "PARALLEL BOM WORKSTREAMS" },
  { id: "aster-parallel-base-manifold", from: "op-011", to: "op-014", type: "parallel", label: "PARALLEL MACHINING" },
  { id: "aster-merge-shaft", from: "op-006", to: "op-020", type: "merge", label: "SHAFT TO FINAL ASSEMBLY" },
  { id: "aster-merge-bracket", from: "op-010", to: "op-020", type: "merge", label: "BRACKET TO FINAL ASSEMBLY" },
  { id: "aster-merge-base", from: "op-013", to: "op-020", type: "merge", label: "BASE PLATE TO FINAL ASSEMBLY" },
  { id: "aster-merge-manifold", from: "op-019", to: "op-020", type: "merge", label: "MANIFOLD TO FINAL ASSEMBLY" }
);
const RELATIONSHIP_REQUIRED_CONDITIONS: Partial<Record<RouteRelationshipType,string>> = {
  conditional: "Pass/fail decision: record the inspection result and follow the approved branch.",
  rework: "Re-inspect the corrected feature and confirm the drawing tolerance before returning to the route.",
  "quality-inspection": "Acceptance: record CMM and roundness results against the drawing specification.",
  "hold-release": "Release only after the quality disposition is approved and the QC hold is cleared.",
  "scrap-disposition": "Disposition: identify the rejected lot and record the authorised scrap or approved rework decision."
};
const routeRelationships: RouteRelationshipRecord[] = edgeRows.map(row => ({
  id: id("RELATIONSHIP", row.id), poId, poLineId, componentId,
  fromOperationId: operationId(row.from), toOperationId: operationId(row.to),
  relationshipType: row.type, status: row.type === "conditional" ? "Conditional" : "Planned",
  condition: RELATIONSHIP_REQUIRED_CONDITIONS[row.type] || "",
  label: row.label, notes: "SYNTHETIC ASTER EXAMPLE RELATIONSHIP — " + row.label,
  createdAt, updatedAt: createdAt
}));

const mergeById = <T extends { id: string }>(existing: T[], incoming: T[]): T[] => {
  const rows = new Map(existing.map(row => [row.id, row]));
  incoming.forEach(row => rows.set(row.id, row));
  return [...rows.values()];
};

/** Idempotently imports the one-company / one-PO / one-component example into normal AXIMACH data. */
export function importAsterPrecisionExample(current: ManufacturingData): ManufacturingData {
  const updatedAt = stamp();
  const mergeOrders = mergeById(current.purchaseOrders, [{ ...po, updatedAt }]);
  return {
    ...current, updatedAt,
    companies: mergeById(current.companies, [{ ...company, updatedAt }]),
    customers: mergeById(current.customers, [{ ...customer, updatedAt }]),
    prospects: mergeById(current.prospects, prospectRows.map(row=>({...row,updatedAt}))),
    factories: mergeById(current.factories, [{ ...factory, updatedAt }]),
    components: mergeById(current.components, [{ ...component, updatedAt }]),
    purchaseOrders: mergeOrders,
    vendors: mergeById(current.vendors, vendorRows.map(row => ({ ...row, updatedAt }))),
    materials: mergeById(current.materials, materialRows.map(row => ({ ...row, updatedAt }))),
    bomLines: mergeById(current.bomLines, bomRows.map(row => ({ ...row, updatedAt }))),
    componentParts: mergeById(current.componentParts, componentPartRows.map(row=>({...row,updatedAt}))),
    materialCostEntries: mergeById(current.materialCostEntries, materialCostRows.map(row => ({ ...row, updatedAt }))),
    materialProcessLinks: mergeById(current.materialProcessLinks, materialLinks.map(row => ({ ...row, updatedAt }))),
    materialConsumptions: mergeById(current.materialConsumptions, materialConsumptionRows.map(row=>({...row,updatedAt}))),
    processDefinitions: mergeById(current.processDefinitions, processDefinitionRows.map(row => ({ ...row, updatedAt }))),
    operations: mergeById(current.operations, operations.map(row => ({ ...row, updatedAt }))),
    machines: mergeById(current.machines, demoMachineRows.map(row=>({...row,updatedAt}))),
    toolingAssets: mergeById(current.toolingAssets, demoToolRows.map(row=>({...row,updatedAt}))),
    fixtureAssets: mergeById(current.fixtureAssets, demoFixtureRows.map(row=>({...row,updatedAt}))),
    resourceUsageEvents: mergeById(current.resourceUsageEvents, resourceUsageRows.map(row=>({...row,updatedAt}))),
    maintenancePlans: mergeById(current.maintenancePlans, maintenancePlanRows.map(row=>({...row,updatedAt}))),
    maintenanceWorkOrders: mergeById(current.maintenanceWorkOrders, maintenanceWorkOrderRows.map(row=>({...row,updatedAt}))),
    machineDowntime: mergeById(current.machineDowntime, machineDowntimeRows.map(row=>({...row,updatedAt}))),
    inventoryTransactions: mergeById(current.inventoryTransactions, [...inventoryTransactionRows,...inventoryConsumptionTransactionRows].map(row=>({...row,updatedAt}))),
    quotations: mergeById(current.quotations, quotationRows.map(row=>({...row,updatedAt}))),
    paymentTransactions: mergeById(current.paymentTransactions, paymentTransactionRows.map(row=>({...row,updatedAt}))),
    supplierInvoices: mergeById(current.supplierInvoices, supplierInvoiceRows.map(row=>({...row,updatedAt}))),
    supplierPayments: mergeById(current.supplierPayments, supplierPaymentRows.map(row=>({...row,updatedAt}))),
    supplierFinanceApprovals: mergeById(current.supplierFinanceApprovals, supplierFinanceApprovalRows.map(row=>({...row,updatedAt}))),
    supplierPaymentAllocations: mergeById(current.supplierPaymentAllocations, supplierPaymentAllocationRows.map(row=>({...row,updatedAt}))),
    followUpAssignments: mergeById(current.followUpAssignments, followUpAssignmentRows.map(row=>({...row,updatedAt}))),
    contactProfiles: mergeById(current.contactProfiles, contactProfileRows.map(row=>({...row,updatedAt}))),
    transportRoutes: mergeById(current.transportRoutes, routeRows.map(row => ({ ...row, updatedAt }))),
    transportLegs: mergeById(current.transportLegs, transportLegRows.map(row => ({ ...row, updatedAt }))),
    routeRelationships: mergeById(current.routeRelationships, routeRelationships.map(row => ({ ...row, updatedAt }))),
    plannedCosts: mergeById(current.plannedCosts, plannedCostRows.map(row => ({ ...row, updatedAt }))),
    inspectionMeasurements: mergeById(current.inspectionMeasurements, inspectionMeasurementRows.map(row => ({ ...row, updatedAt })))
  };
}

/**
 * Soft-archives only the reversible ASTER example namespace, including nested PO lines.
 * All real customer records and non-example IDs remain untouched.
 */
export function archiveAsterPrecisionExample(current: ManufacturingData, archivedAt = new Date().toISOString()): ManufacturingData {
  const next = { ...current, updatedAt: archivedAt } as ManufacturingData;
  for (const [key, value] of Object.entries(current)) {
    if (!Array.isArray(value)) continue;
    if (key === "purchaseOrders") {
      next.purchaseOrders = (value as ManufacturingData["purchaseOrders"]).map(po => ({
        ...po,
        ...(po.id.startsWith(ASTER_EXAMPLE_PREFIX) ? { deletedAt: archivedAt, updatedAt: archivedAt } : {}),
        lines: po.lines.map(line => line.id.startsWith(ASTER_EXAMPLE_PREFIX) ? { ...line, deletedAt: archivedAt, updatedAt: archivedAt } : line)
      }));
      continue;
    }
    (next as unknown as Record<string, unknown>)[key] = (value as Array<{id?:string;updatedAt?:string;deletedAt?:string}>).map(row =>
      row.id?.startsWith(ASTER_EXAMPLE_PREFIX) ? { ...row, deletedAt: archivedAt, updatedAt: archivedAt } : row
    );
  }
  return next;
}

export const ASTER_EXAMPLE_LINK_TYPES = [...relationshipTypes,"material","transport"] as const;
export const ASTER_EXAMPLE_MODULE_COVERAGE = {
  companies:["companies","factories","machines","toolingAssets","fixtureAssets","maintenancePlans","maintenanceWorkOrders","machineDowntime"],
  customers:["customers","prospects"],
  components:["components","componentParts","bomLines"],
  purchasing:["purchaseOrders","quotations","supplierInvoices"],
  vendors:["vendors","processDefinitions","quotations","supplierInvoices"],
  "transport-master":["transportRoutes","vendors","contactProfiles"],
  contact360:["contactProfiles","vendors","followUpAssignments"],
  communications:["followUpAssignments","contactProfiles","operations"],
  "process-master":["processDefinitions","vendors","operations"],
  "planned-cost":["plannedCosts","materialCostEntries","quotations"],
  "vendor-capability":["vendors","processDefinitions","operations"],
  inventory:["materials","bomLines","materialCostEntries","materialConsumptions","inventoryTransactions"],
  production:["purchaseOrders","operations","machines","resourceUsageEvents","materialConsumptions"],
  "route-flow":["operations","routeRelationships","materialProcessLinks","materialCostEntries","transportLegs"],
  "process-map":["operations","routeRelationships","materialProcessLinks","materialCostEntries","transportLegs","componentParts"],
  "manufacturing-universe":["companies","factories","vendors","machines","operations","routeRelationships","transportLegs"],
  dispatch:["transportRoutes","transportLegs","vendors"],
  quality:["operations","inspectionMeasurements","materialConsumptions","machineDowntime"],
  costing:["plannedCosts","materialCostEntries","paymentTransactions","supplierInvoices","supplierPayments","supplierFinanceApprovals","supplierPaymentAllocations"],
  reports:["purchaseOrders","operations","transportLegs","inspectionMeasurements","plannedCosts","paymentTransactions","supplierInvoices"],
  "ai-insights":["vendors","processDefinitions","operations","transportLegs","inspectionMeasurements","plannedCosts","paymentTransactions"],
  export:["companies","customers","components","purchaseOrders","vendors","operations","materials","bomLines","transportLegs","routeRelationships"],
  integrations:["companies","purchaseOrders","components","transportRoutes"]
} as const;
export const ASTER_EXAMPLE_EXPECTED = {
  companyCount:1,purchaseOrderCount:1,componentCount:1,poLineCount:1,operationCount:37,
  processCategoryCount:18,materialCount:7,bomLineCount:8,componentPartCount:8,vendorCount:9,
  transportRouteCount:15,transportLegCount:15,transportStopCount:10,transportStopItemCount:12,routeRelationshipCount:routeRelationships.length,
  materialProcessLinkCount:materialLinks.length,materialConsumptionCount:materialConsumptionRows.length,
  machineCount:1,toolingAssetCount:1,fixtureAssetCount:1,quotationCount:3,
  inventoryOpeningRows:materialRows.length,contactProfileCount:contactProfileRows.length,
  followUpAssignmentCount:followUpAssignmentRows.length,prospectCount:prospectRows.length,
  resourceUsageEventCount:resourceUsageRows.length,maintenancePlanCount:maintenancePlanRows.length,
  maintenanceWorkOrderCount:maintenanceWorkOrderRows.length,machineDowntimeCount:machineDowntimeRows.length,
  inspectionMeasurementCount:inspectionMeasurementRows.length,paymentTransactionCount:paymentTransactionRows.length,
  supplierInvoiceCount:supplierInvoiceRows.length,supplierPaymentCount:supplierPaymentRows.length,
  supplierFinanceApprovalCount:supplierFinanceApprovalRows.length,supplierPaymentAllocationCount:supplierPaymentAllocationRows.length,
  relationshipTypes:[...ASTER_EXAMPLE_LINK_TYPES]
} as const;
