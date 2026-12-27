import { useCallback, useEffect, useState } from "react";
import { getServerAuthHeaders, getServerAuthMode, readServerSession } from "./serverAuth";

export const MANUFACTURING_DATA_KEY = "aximach.manufacturingData.v1";

export type DataStatus = "local" | "syncing" | "synced" | "error";
export type LifecycleStatus = "Planned" | "Queued" | "Running" | "Complete" | "Quality hold" | "Rejected" | "Delayed";

export type CompanyRecord = {
  id: string; name: string; gstin: string; contactPerson?: string; phone: string; email: string; address?: string;
  notes: string; createdAt: string; updatedAt: string; deletedAt?: string;
};
/** Buyer account identity, separate from AXIMACH operating companies and suppliers. */
export type CustomerRecord = {
  id:string; ownerCompanyId?:string; customerCode:string; legalName:string; displayName:string;
  gstin?:string; pan?:string; industry?:string; website?:string;
  primaryContact?:string; phone?:string; email?:string;
  billingAddress?:string; shippingAddress?:string;
  paymentTerms?:string; creditLimit?:number; currency:"INR"|"USD"|"EUR"|"GBP";
  status:"Active"|"On hold"|"Inactive"; notes?:string;
  createdAt:string; updatedAt:string; deletedAt?:string;
};
export type ProspectStage = "New" | "Reviewed" | "Qualified" | "Disqualified" | "Converted";
export type ProspectEvidenceRecord = {
  id:string; provider:"SearXNG"|"Official website"; query:string; sourceUrl:string; sourceTitle:string; snippet:string;
  engine?:string; retrievedAt:string; publishedAt?:string;
};
export type ProspectRecord = {
  id:string; ownerCompanyId:string; businessName:string; industry?:string; region?:string;
  stage:ProspectStage; notes?:string; evidence:ProspectEvidenceRecord[];
  convertedCustomerId?:string; createdAt:string; updatedAt:string; deletedAt?:string;
};
export type FactoryRecord = {
  id: string; companyId: string; name: string; address: string; contactPhone: string;
  createdAt: string; updatedAt: string; deletedAt?: string;
};
export type MachineStatus = "Available" | "Running" | "Planned maintenance" | "Under maintenance" | "Breakdown" | "Retired";
export type MachineRecord = {
  id: string; companyId: string; factoryId: string;
  assetCode: string; name: string; machineType: string;
  manufacturer?: string; model?: string; serialNumber?: string; controller?: string;
  axisCount?: number; workEnvelopeXmm?: number; workEnvelopeYmm?: number; workEnvelopeZmm?: number;
  spindleMaxRpm?: number; positioningAccuracyMicron?: number; maxWorkpieceWeightKg?: number;
  processDefinitionIds: string[]; materialCapabilities: string[];
  status: MachineStatus; commissionedAt?: string; nextMaintenanceAt?: string;
  notes: string; createdAt: string; updatedAt: string; deletedAt?: string;
};
export type ToolingAssetStatus = "Available" | "In use" | "Needs regrind" | "Under maintenance" | "Retired";
export type ToolingAssetRecord = {
  id:string; companyId:string; factoryId:string; assetCode:string; name:string; toolType:string;
  manufacturer?:string; model?:string; specification?:string; holderInterface?:string; coating?:string;
  diameterMm?:number; fluteCount?:number; maxRpm?:number;
  compatibleMachineIds:string[]; machineTypeCapabilities:string[]; processDefinitionIds:string[]; materialCapabilities:string[];
  toolLifeLimitMinutes:number; toolLifeUsedMinutes:number; toolLifeLimitCycles:number; toolLifeUsedCycles:number;
  regrindCount:number; maxRegrinds:number; lastInspectedAt?:string; inspectionDueAt?:string;
  status:ToolingAssetStatus; storageLocation:string; notes:string;
  createdAt:string; updatedAt:string; deletedAt?:string;
};
export type FixtureAssetStatus = "Available" | "In use" | "Under maintenance" | "Retired";
export type FixtureAssetRecord = {
  id:string; companyId:string; factoryId:string; assetCode:string; name:string; fixtureType:string;
  manufacturer?:string; model?:string; workholdingType:string;
  compatibleMachineIds:string[]; machineTypeCapabilities:string[]; processDefinitionIds:string[]; componentIds:string[];
  maxWorkpieceWeightKg?:number; maxClampForceKn?:number; repeatabilityMicron?:number;
  usageCycles:number; maxUsageCycles?:number; lastInspectedAt?:string; inspectionDueAt?:string;
  status:FixtureAssetStatus; storageLocation:string; setupNotes:string; notes:string;
  createdAt:string; updatedAt:string; deletedAt?:string;
};
export type ResourceUsageEventKind = "Production use" | "Regrind" | "Inspection" | "Repair" | "Replacement";
export type ResourceUsageEventRecord = {
  id:string; companyId:string; factoryId:string; resourceType:"tooling"|"fixture"; resourceId:string;
  operationId?:string; eventType:ResourceUsageEventKind; runtimeMinutes:number; cycles:number;
  inspectionResult?:"Pass"|"Fail"|"Not assessed"; inspectionDueAt?:string; occurredAt:string; notes:string;
  createdAt:string; updatedAt:string; deletedAt?:string;
};
export type MaintenancePlanFrequencyUnit = "Days" | "Weeks" | "Months";
export type MaintenancePlanType = "Preventive" | "Lubrication" | "Calibration" | "Inspection";
export type MachineMaintenancePlanRecord = {
  id:string; companyId:string; factoryId:string; machineId:string; planName:string;
  maintenanceType:MaintenancePlanType; frequencyValue:number; frequencyUnit:MaintenancePlanFrequencyUnit;
  lastCompletedAt?:string; nextDueAt:string; estimatedDurationHours:number;
  checklist:string[]; assignedTo:string; active:boolean; notes:string;
  createdAt:string; updatedAt:string; deletedAt?:string;
};
export type MachineMaintenanceWorkType = "Preventive" | "Breakdown" | "Corrective" | "Calibration" | "Inspection";
export type MachineMaintenanceWorkStatus = "Planned" | "Open" | "In progress" | "Waiting parts" | "Completed" | "Cancelled";
export type MachineMaintenancePriority = "Low" | "Normal" | "High" | "Critical";
export type MachineMaintenanceWorkOrderRecord = {
  id:string; companyId:string; factoryId:string; machineId:string; planId?:string;
  workOrderNumber:string; workType:MachineMaintenanceWorkType; priority:MachineMaintenancePriority;
  status:MachineMaintenanceWorkStatus; title:string; reportedAt:string;
  scheduledStart:string; scheduledEnd:string; actualStart?:string; actualEnd?:string;
  symptom:string; rootCause:string; actionTaken:string; technician:string;
  estimatedCost:number; actualCost:number; notes:string;
  createdAt:string; updatedAt:string; deletedAt?:string;
};
export type MachineDowntimeType = "Planned maintenance" | "Unplanned breakdown" | "Waiting for parts" | "Setup" | "Quality hold" | "Other";
export type MachineDowntimeRecord = {
  id:string; companyId:string; factoryId:string; machineId:string; workOrderId?:string;
  downtimeType:MachineDowntimeType; startedAt:string; endedAt?:string;
  reason:string; productionImpactQty:number; recordedBy:string; notes:string;
  createdAt:string; updatedAt:string; deletedAt?:string;
};
export type ComponentRecord = {
  id: string; companyId?: string; partNumber: string; name: string; revision: string; material?: string;
  drawingReference: string; notes: string; salePrice: number; salePriceUnit: "piece" | "set";
  orderUnit?: "Piece" | "Set"; quantityPerUnit?: number;
  // Legacy values remain optional for old records/backups; they are no longer fields in Component Master.
  materialQty?: number; materialRate?: number; benchmarkMaterialRate?: number; stockQty?: number;
  overhead: number; toolingCost: number; reworkCost: number; scrapCost: number;
  rejectedQty: number; gstRate: number; createdAt: string; updatedAt: string; deletedAt?: string;
};
export type PurchaseOrderLine = {
  id: string; componentId: string; quantity: number; targetDelivery: string; unitPrice?: number; notes: string;
  /** A PO line can be component-level or assigned to one saved part; mixed POs use separate lines. */
  allocationLevel?: "component" | "part"; partId?: string;
  jobStatus?: "In progress" | "Finished"; jobFinishedAt?: string; updatedAt?: string; deletedAt?: string;
  materialQty?: number; materialRate?: number; benchmarkMaterialRate?: number;
  overhead?: number; toolingCost?: number; reworkCost?: number; scrapCost?: number; rejectedQty?: number; gstRate?: number;
};
export type PurchaseOrderRecord = {
  id: string; number: string; companyId: string; factoryId: string; customerId?: string; issueDate: string;
  targetDelivery: string; status: string; notes: string; lines: PurchaseOrderLine[];
  createdAt: string; updatedAt: string; deletedAt?: string;
};
export type TransportTripDirection = "One-way" | "Two-way" | "Multi-stop";
export type TransportRouteRecord = {
  id: string; vendorId: string; fromLocation: string; toLocation: string;
  tripDirection: TransportTripDirection; vehicleType: string; fixedAmount: number; waypoints?: string[];
  currency: "INR"; active: boolean; notes: string;
  createdAt: string; updatedAt: string; deletedAt?: string;
};
export type ComponentTransportStopAction = "Pickup" | "Drop" | "Transfer" | "Waypoint";
export type ComponentTransportStopStatus = "Planned" | "Arrived" | "Handed over" | "Received" | "Partially received" | "Exception" | "Cancelled";
export type ComponentTransportStopItemRecord = {
  id:string; materialEntryId?:string; componentPartId?:string; referenceLabel?:string;
  quantity:number; unit:string; handedOverQuantity?:number; receivedQuantity?:number; rejectedQuantity?:number; notes?:string;
};
export type ComponentTransportStopRecord = {
  id:string; sequence:number; action:ComponentTransportStopAction; location:string; vendorId?:string; operationId?:string;
  status:ComponentTransportStopStatus; plannedAt?:string; actualAt?:string; handoverReference?:string; notes?:string;
  items:ComponentTransportStopItemRecord[];
};
export type ComponentTransportLegRecord = {
  id: string; poId: string; poLineId: string; componentId: string; sequence: number;
  routeId: string; vendorId: string; fromLocation: string; toLocation: string;
  tripDirection: TransportTripDirection; vehicleType: string; fixedAmount: number;
  tripCount: number; anchorOperationId: string; targetOperationId?: string; /** Optional many-to-many hand-off while preserving legacy single-operation fields. */ sourceOperationIds?: string[]; targetOperationIds?: string[]; sourceMaterialEntryIds?: string[]; /** Ordered intermediate pickup / drop / subcontractor stops for one vehicle movement. */ waypoints?: string[]; /** Structured, per-stop manifest with payload identity, quantity and custody status. Optional for legacy legs. */ stops?: ComponentTransportStopRecord[]; materialEntryId?: string; placement?: "start" | "before" | "after"; pickupAt?: string; deliveryAt?: string; status?: LifecycleStatus; completedTrips?: number; dispatchTransactionId?: string; deliveryConfirmedAt?: string; deliveryReference?: string; notes: string;
  createdAt: string; updatedAt: string; deletedAt?: string;
};
export type RouteRelationshipType = "main" | "alternate" | "rework" | "dependency" | "parallel" | "merge" | "split" | "follow-on" | "feedback" | "conditional" | "successor" | "quality-inspection" | "hold-release" | "outsourced-operation" | "tooling-fixture-dependency" | "setup-changeover" | "calibration-dependency" | "material-substitution" | "scrap-disposition" | "queue-waiting" | "traceability-link";
export type RouteRelationshipStatus = "Active" | "Planned" | "Conditional" | "Disabled";
export type RouteRelationshipRecord = {
  id: string; poId: string; poLineId: string; componentId: string;
  fromOperationId: string; toOperationId: string; relationshipType: RouteRelationshipType;
  status: RouteRelationshipStatus; condition?: string; label?: string; notes: string;
  createdAt: string; updatedAt: string; deletedAt?: string;
};
export type VendorTransportRoute = { id: string; fromLocation: string; toLocation: string; fixedCost: number; vehicleType: string; notes?: string; tripDirection?: TransportTripDirection };
export type VendorRecord = {
  id: string; company: string; contact: string; role: string; phone: string; whatsappNumber: string;
  email: string; address: string; processes: string; processDefinitionIds?: string[]; machines: string; materials: string; notes: string;
  status: string; sourceContactId: string; whatsappSyncedAt: string; vendorType?: string; transportRoutes?: VendorTransportRoute[]; additionalPhones?: string[];
  createdAt: string; updatedAt: string; deletedAt?: string;
};
export type ContactProfileRecord = {
  id: string; linkedType: "company" | "customer" | "vendor" | "unassigned"; linkedId: string; name: string; role: string; group?: string;
  phone: string; whatsapp: string; additionalPhones?: string[]; email: string; address: string; followUpDate: string; history: string;
  processCategories?: string[]; processTypes?: string[]; processSubcategories?: string[];
  /** Stable Process Directory references selected for this contact; separate from contact-entered text tags. */
  processDefinitionIds?: string[]; processSubcategoryIds?: string[];
  machineCapabilities?: string[]; materialCapabilities?: string[];
  /** Source metadata for idempotent imports from linked-device contact sync. */
  sourceContactId?: string; whatsappSyncedAt?: string;
  createdAt: string; updatedAt: string; deletedAt?: string;
};
export type FollowUpAssignmentRecord = {
  id: string; moduleId: string; recordId: string; recordLabel: string;
  contactId: string; contactName: string; contactPhone: string; contactEmail: string;
  createdAt: string; updatedAt: string; deletedAt?: string;
};
export type ProcessArtworkRecord = {
  provider: "Wikimedia Commons";
  title: string;
  imageUrl: string;
  sourcePageUrl: string;
  license: string;
  licenseUrl: string;
  artist: string;
  attribution: string;
  fetchedAt: string;
  width: number;
  height: number;
};
export type ProcessDefinitionRecord = {
  id: string; processType: string; category: string; subcategories: string[]; subcategoryIds?: string[]; vendorIds: string[];
  /** User-selected identity colour applied consistently to every operation from this process type. */
  displayColor?: string;
  /** Licence-attributed process image discovered from Wikimedia Commons; user logos remain higher priority. */
  artwork?: ProcessArtworkRecord;
  /** Stable identity from the bundled manufacturing icon library. */
  iconLibraryId?: string;
  /** Sanitised user-supplied image data URL for this process identity. */
  customIconDataUrl?: string;
  notes: string; createdAt: string; updatedAt: string; deletedAt?: string;
};
export type PlannedCostEntry = {
  id: string; companyId?: string; poId?: string; poLineId?: string; componentId?: string; processDefinitionId?: string; processSubcategoryId?: string; companyName?: string; poNumber?: string; componentName: string; componentNumber: string; processType: string; processCategory: string; processSubcategory?: string;
  plannedQty: number; unit: "piece" | "set"; plannedRate: number; notes: string;
  createdAt: string; updatedAt: string; deletedAt?: string;
};
export type OperationRecord = {
  id: string; poId: string; poLineId: string; componentId: string; processDefinitionId?: string; machineId?: string; toolingAssetIds?: string[]; fixtureAssetIds?: string[]; sequence: number; name: string;
  category: string; machine: string; vendorId: string; status: LifecycleStatus;
  plannedStart: string; plannedEnd: string; actualStart: string; actualEnd: string;
  quantity: number; completed: number; accepted: number; rejected: number;
  ratePerPart: number; actualRatePerPart: number; transportVendorId: string; transportPickup: string; transportDelivery: string;
  transportCost: number; qualityNotes: string; inspectionResult: string; notes: string;
  paymentStatus?: "Paid" | "Unpaid"; paidAmount?: number; paymentReference?: string; subcategory?: string; processSubcategoryId?: string;
  executionType?: "Internal" | "Outsourced"; toleranceCategory?: "Standard" | "Precision" | "Close" | "Ultra Precision"; inspectionRequired?: boolean;
  transportFrom?: string; transportTo?: string; transportVehicleType?: string; transportRouteId?: string; transportTripDirection?: TransportTripDirection;
  /** Snapshot of the Process Directory identity colour used by this saved operation. */
  processColor?: string;
  branch: string; parentId: string; relationType?: "subprocess" | "alternate" | "rework"; costIncluded?: boolean; createdAt: string; updatedAt: string; deletedAt?: string;
};
export type QuotationRecord = {
  id: string; poId: string; poLineId: string; componentId: string; operationId: string; vendorId: string;
  quoteReference: string; quotedAt: string; validUntil: string; quantity: number; ratePerPart: number;
  transportCost: number; leadDays: number; status: "Received" | "Selected" | "Rejected" | "Expired";
  notes: string; createdAt: string; updatedAt: string; deletedAt?: string;
};
export type PaymentTransactionRecord = {
  id: string; operationId: string; poId: string; poLineId: string; componentId: string; vendorId?: string;
  amount: number; paidAt: string; reference: string; notes: string; createdAt: string; updatedAt: string; deletedAt?: string;
};
export type InspectionMeasurementRecord = {
  id: string; operationId: string; poId: string; poLineId: string; componentId: string;
  characteristic: string; nominalValue: number | null; lowerLimit: number | null; upperLimit: number | null;
  measuredValue: number; unit: string; result: "Pass" | "Fail" | "Not assessed"; notes: string;
  inspectedAt: string; createdAt: string; updatedAt: string; deletedAt?: string;
};
export type SupplierInvoiceRecord = {
  id: string; companyId: string; factoryId: string; vendorId: string; poId: string; poLineId: string;
  invoiceNumber: string; invoiceDate: string; dueDate: string; currency: "INR";
  subtotal: number; taxAmount: number; totalAmount: number;
  status: "Draft" | "Submitted" | "Voided"; notes: string; createdBy: string;
  createdAt: string; updatedAt: string; deletedAt?: string;
};
export type SupplierPaymentRecord = {
  id: string; companyId: string; factoryId: string; vendorId: string;
  paymentDate: string; method: "Bank transfer" | "UPI" | "Cheque" | "Cash" | "Other";
  bankReference: string; amount: number; currency: "INR";
  status: "Draft" | "Submitted" | "Voided"; notes: string; createdBy: string;
  createdAt: string; updatedAt: string; deletedAt?: string;
};
export type SupplierFinanceApprovalRecord = {
  id: string; targetType: "invoice" | "payment"; targetId: string;
  decision: "Approved" | "Rejected" | "Returned"; decidedBy: string; decidedByRole: "admin" | "manager";
  comments: string; decidedAt: string; targetUpdatedAt?: string; createdAt: string; updatedAt: string; deletedAt?: string;
};
export type SupplierPaymentAllocationRecord = {
  id: string; paymentId: string; invoiceId: string; amount: number; notes: string;
  createdBy: string; createdAt: string; updatedAt: string; deletedAt?: string;
};
export const STANDARD_MANUFACTURING_MATERIAL_TYPES = [
  "Steel","Carbon steel","Mild steel","Structural steel","Alloy steel","Tool steel","Spring steel","Bearing steel","Stainless steel",
  "Cast iron","Ductile iron","Aluminium","Copper","Copper alloy","Brass","Bronze","Non-ferrous",
  "Nickel alloy","Titanium","Magnesium","Zinc","Lead","Tin","Plastic","Engineering plastic",
  "Nylon","Polycarbonate","Acetal / POM","PTFE","PEEK","Polyethylene","Polypropylene",
  "Ceramic","Composite","CFRP / GFRP","Rubber","Graphite","Wood",
  "Coating / finishing consumable","Paint / powder coating","Cutting fluid / coolant","Lubricant / oil",
  "Adhesive / sealant","Chemical / treatment","Packaging material","Electrical / electronic","Other"
] as const;

export type MaterialRecord = {
  id: string; code: string; name: string; grade: string; unit: string; specification: string;
  preferredVendorId: string; ratePerUnit: number; notes: string;
  materialType?: string; shapeType?: string; dimensions?: Record<string, number>; dimensionUnit?: "mm" | "inch"; densityKgM3?: number; densityUnit?: "kg/m3" | "g/cm3"; priceUnit?: "kg" | "lb" | "piece";
  createdAt: string; updatedAt: string; deletedAt?: string;
};
export type ComponentPartRecord = {
  id: string; companyId?: string; componentId: string; partNumber: string; name: string; revision: string; drawingReference: string;
  shapeType: string; dimensions: Record<string, number>; dimensionUnits: Record<string, string>;
  /** Legacy single-material pointer retained for older backups; materialIds is the complete allocation list. */
  materialId: string; materialIds?: string[];
  vendorIds: string[]; notes: string; createdAt: string; updatedAt: string; deletedAt?: string;
};
export type MaterialCostEntryRecord = {
  id: string; scope: "process-map" | "planned-cost"; companyId?: string; poId?: string; poLineId?: string; componentId: string;
  partId?: string; partNumber: string; partName: string; materialId: string; materialName: string; materialGrade: string; densityKgM3: number;
  /** Optional route insertion point: blank means procurement before the first manufacturing operation. */
  anchorOperationId?: string;
  shapeType: string; dimensions: Record<string, number>; dimensionUnits: Record<string, string>; quantity: number;
  weightPerPieceKg: number; totalWeightKg: number; priceUnit: "kg" | "lb" | "piece"; piecesPerFinishedPart?: number; materialRate: number; materialCost: number;
  cuttingType: string; cuttingBasis: string; cuttingRate: number; cutsPerPiece: number; cuttingHours: number; cuttingCost: number; wastagePercent: number;
  vendorId: string; givenDate: string; deliveryDate: string; actualDeliveryDate: string; poReference: string; notes: string; currency: "INR";
  /** Direct material inbound transport; kept separate from material and cutting cost. */
  transportVendorId?: string; transportFrom?: string; transportTo?: string; transportVehicleType?: string;
  transportCost?: number; transportPickupAt?: string; transportDeliveryAt?: string; transportStatus?: LifecycleStatus;
  createdAt: string; updatedAt: string; deletedAt?: string;
};
export type BomLineRecord = {
  id: string; componentId: string; materialId: string; revision: string; quantityPerPart: number;
  /** Optional part scope. Empty means this material is common to the complete component. */
  partId?: string;
  /** Unit of quantityPerPart; legacy rows default to the linked material master unit. */
  unit?: string;
  /** Source allocation ID when the line was first generated from Process Map material procurement. */
  sourceMaterialCostEntryId?: string;
  scrapPercent: number; notes: string; createdAt: string; updatedAt: string; deletedAt?: string;
};
export type MaterialProcessLinkRecord = {
  id: string; companyId: string; poId: string; poLineId: string; componentId: string;
  bomLineId: string; materialId: string; operationId: string; quantityPerPart: number; unit: string;
  flowType: "Material input" | "Consumable" | "WIP transfer" | "Output";
  placement: "before" | "after"; notes: string; createdAt: string; updatedAt: string; deletedAt?: string;
};
/**
 * Actual material reconciliation for one BOM material at one PO-line operation.
 * consumedQuantity is gross material consumed and includes scrapQuantity as a subset.
 * returnedQuantity is physically returned to stock by a linked inventory Return row;
 * it is not deducted from on-hand stock a second time.
 */
export type MaterialConsumptionRecord = {
  id:string; companyId:string; factoryId:string; poId:string; poLineId:string; componentId:string;
  partId?:string; bomLineId:string; materialId:string; operationId:string; unit:string;
  plannedQuantity:number; issuedQuantityAtRecord:number;
  consumedQuantity:number; scrapQuantity:number; returnedQuantity:number;
  sourceMaterialProcessLinkIds?:string[];
  occurredAt:string; reference:string; recordedBy:string; notes:string;
  createdAt:string; updatedAt:string; deletedAt?:string;
};
export type StockTransactionKind = "Opening balance" | "Receipt" | "Issue to production" | "WIP transfer" | "Return" | "Rejected" | "Scrap" | "Finished goods receipt" | "Dispatch" | "Adjustment";
export type InventoryTransactionRecord = {
  id: string; itemType: "material" | "component"; itemId: string; transactionType: StockTransactionKind;
  direction: "in" | "out"; quantity: number; occurredAt: string; reference: string; notes: string;
  companyId: string; factoryId: string; poId: string; poLineId: string; operationId: string; vendorId: string;
  reversalOfId: string; sourceConsumptionId?:string; createdAt: string; createdBy: string; updatedAt?: string; deletedAt?: string;
};
export type ManufacturingData = {
  updatedAt: string;
  companies: CompanyRecord[]; customers: CustomerRecord[]; prospects: ProspectRecord[]; factories: FactoryRecord[]; machines: MachineRecord[]; toolingAssets:ToolingAssetRecord[]; fixtureAssets:FixtureAssetRecord[]; resourceUsageEvents:ResourceUsageEventRecord[]; maintenancePlans: MachineMaintenancePlanRecord[]; maintenanceWorkOrders: MachineMaintenanceWorkOrderRecord[]; machineDowntime: MachineDowntimeRecord[]; purchaseOrders: PurchaseOrderRecord[];
  components: ComponentRecord[]; vendors: VendorRecord[]; operations: OperationRecord[];
  quotations: QuotationRecord[]; materials: MaterialRecord[]; componentParts: ComponentPartRecord[]; materialCostEntries: MaterialCostEntryRecord[]; bomLines: BomLineRecord[]; materialProcessLinks: MaterialProcessLinkRecord[]; materialConsumptions:MaterialConsumptionRecord[];
  inventoryTransactions: InventoryTransactionRecord[];
  contactProfiles: ContactProfileRecord[]; processDefinitions: ProcessDefinitionRecord[]; plannedCosts: PlannedCostEntry[];
  transportRoutes: TransportRouteRecord[]; transportLegs: ComponentTransportLegRecord[];
  paymentTransactions: PaymentTransactionRecord[]; inspectionMeasurements: InspectionMeasurementRecord[];
  supplierInvoices: SupplierInvoiceRecord[]; supplierPayments: SupplierPaymentRecord[];
  supplierFinanceApprovals: SupplierFinanceApprovalRecord[]; supplierPaymentAllocations: SupplierPaymentAllocationRecord[];
  routeRelationships: RouteRelationshipRecord[]; followUpAssignments: FollowUpAssignmentRecord[];
};

export const nowIso = () => new Date().toISOString();
export function makeId(prefix: string): string {
  try { return prefix + "-" + crypto.randomUUID(); }
  catch { return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9); }
}
export const activeRows = <T extends { deletedAt?: string }>(rows: T[]) => rows.filter(row => !row.deletedAt);

export const emptyManufacturingData = (): ManufacturingData => ({
  updatedAt: "", companies: [], customers: [], prospects: [], factories: [], machines: [], toolingAssets: [], fixtureAssets: [], resourceUsageEvents: [], maintenancePlans: [], maintenanceWorkOrders: [], machineDowntime: [], purchaseOrders: [], components: [], vendors: [],
  operations: [], quotations: [], materials: [], componentParts: [], materialCostEntries: [], bomLines: [], materialProcessLinks: [], materialConsumptions:[], inventoryTransactions: [],
  contactProfiles: [], processDefinitions: [], plannedCosts: [], transportRoutes: [], transportLegs: [], paymentTransactions: [], inspectionMeasurements: [],
  supplierInvoices: [], supplierPayments: [], supplierFinanceApprovals: [], supplierPaymentAllocations: [],
  routeRelationships: [], followUpAssignments: []
});

function normaliseData(value: Partial<ManufacturingData> | null | undefined): ManufacturingData {
  const empty = emptyManufacturingData();
  return {
    updatedAt: typeof value?.updatedAt === "string" ? value.updatedAt : "",
    companies: Array.isArray(value?.companies) ? value.companies : empty.companies,
    customers: Array.isArray(value?.customers) ? value.customers : empty.customers,
    prospects: Array.isArray(value?.prospects) ? value.prospects : empty.prospects,
    factories: Array.isArray(value?.factories) ? value.factories : empty.factories,
    machines: Array.isArray(value?.machines) ? value.machines.map(machine => ({
      ...machine,
      processDefinitionIds: Array.isArray(machine.processDefinitionIds) ? [...new Set(machine.processDefinitionIds.filter(id => typeof id === "string" && id))] : [],
      materialCapabilities: Array.isArray(machine.materialCapabilities) ? [...new Set(machine.materialCapabilities.filter(value => typeof value === "string" && value.trim()))] : []
    })) : empty.machines,
    toolingAssets: Array.isArray(value?.toolingAssets) ? value.toolingAssets.map(row=>({
      ...row,
      compatibleMachineIds:Array.isArray(row.compatibleMachineIds)?[...new Set(row.compatibleMachineIds.filter(id=>typeof id==="string"&&id))]:[],
      machineTypeCapabilities:Array.isArray(row.machineTypeCapabilities)?[...new Set(row.machineTypeCapabilities.filter(value=>typeof value==="string"&&value.trim()))]:[],
      processDefinitionIds:Array.isArray(row.processDefinitionIds)?[...new Set(row.processDefinitionIds.filter(id=>typeof id==="string"&&id))]:[],
      materialCapabilities:Array.isArray(row.materialCapabilities)?[...new Set(row.materialCapabilities.filter(value=>typeof value==="string"&&value.trim()))]:[]
    })) : empty.toolingAssets,
    fixtureAssets: Array.isArray(value?.fixtureAssets) ? value.fixtureAssets.map(row=>({
      ...row,
      compatibleMachineIds:Array.isArray(row.compatibleMachineIds)?[...new Set(row.compatibleMachineIds.filter(id=>typeof id==="string"&&id))]:[],
      machineTypeCapabilities:Array.isArray(row.machineTypeCapabilities)?[...new Set(row.machineTypeCapabilities.filter(value=>typeof value==="string"&&value.trim()))]:[],
      processDefinitionIds:Array.isArray(row.processDefinitionIds)?[...new Set(row.processDefinitionIds.filter(id=>typeof id==="string"&&id))]:[],
      componentIds:Array.isArray(row.componentIds)?[...new Set(row.componentIds.filter(id=>typeof id==="string"&&id))]:[]
    })) : empty.fixtureAssets,
    resourceUsageEvents: Array.isArray(value?.resourceUsageEvents) ? value.resourceUsageEvents : empty.resourceUsageEvents,
    maintenancePlans: Array.isArray(value?.maintenancePlans) ? value.maintenancePlans : empty.maintenancePlans,
    maintenanceWorkOrders: Array.isArray(value?.maintenanceWorkOrders) ? value.maintenanceWorkOrders : empty.maintenanceWorkOrders,
    machineDowntime: Array.isArray(value?.machineDowntime) ? value.machineDowntime : empty.machineDowntime,
    purchaseOrders: Array.isArray(value?.purchaseOrders) ? value.purchaseOrders : empty.purchaseOrders,
    components: Array.isArray(value?.components) ? value.components.map(component => ({
      ...component,
      salePriceUnit: component.salePriceUnit === "set" ? "set" as const : component.salePriceUnit === "piece" ? "piece" as const : component.orderUnit === "Set" ? "set" as const : "piece" as const
    })) : empty.components,
    vendors: Array.isArray(value?.vendors) ? value.vendors : empty.vendors,
    operations: Array.isArray(value?.operations) ? value.operations.map(row=>({...row,toolingAssetIds:Array.isArray(row.toolingAssetIds)?[...new Set(row.toolingAssetIds.filter(id=>typeof id==="string"&&id))]:[],fixtureAssetIds:Array.isArray(row.fixtureAssetIds)?[...new Set(row.fixtureAssetIds.filter(id=>typeof id==="string"&&id))]:[]})) : empty.operations,
    quotations: Array.isArray(value?.quotations) ? value.quotations : empty.quotations,
    materials: Array.isArray(value?.materials) ? value.materials.map(material => ({
      ...material,
      densityKgM3: material.densityKgM3 == null ? undefined : Number(material.densityUnit === "g/cm3" ? Number(material.densityKgM3) * 1000 : material.densityKgM3),
      densityUnit: "kg/m3" as const,
      priceUnit: material.priceUnit === "lb" ? "lb" as const : material.priceUnit === "piece" ? "piece" as const : "kg" as const,
      unit: material.unit || "kg"
    })) : empty.materials,
    componentParts: Array.isArray(value?.componentParts) ? value.componentParts.map(part => {
      const materialIds = [...new Set([...(Array.isArray(part.materialIds) ? part.materialIds : []), ...(part.materialId ? [part.materialId] : [])].filter(Boolean))];
      return { ...part, materialIds, materialId: part.materialId || materialIds[0] || "" };
    }) : empty.componentParts,
    materialCostEntries: Array.isArray(value?.materialCostEntries) ? value.materialCostEntries : empty.materialCostEntries,
    bomLines: Array.isArray(value?.bomLines) ? value.bomLines : empty.bomLines,
    materialProcessLinks: Array.isArray(value?.materialProcessLinks) ? value.materialProcessLinks : empty.materialProcessLinks,
    materialConsumptions: Array.isArray(value?.materialConsumptions) ? value.materialConsumptions : empty.materialConsumptions,
    inventoryTransactions: Array.isArray(value?.inventoryTransactions) ? value.inventoryTransactions : empty.inventoryTransactions,
    contactProfiles: Array.isArray(value?.contactProfiles) ? value.contactProfiles : empty.contactProfiles,
    processDefinitions: Array.isArray(value?.processDefinitions) ? value.processDefinitions : empty.processDefinitions,
    plannedCosts: Array.isArray(value?.plannedCosts) ? value.plannedCosts : empty.plannedCosts,
    transportRoutes: Array.isArray(value?.transportRoutes) ? value.transportRoutes : empty.transportRoutes,
    transportLegs: Array.isArray(value?.transportLegs) ? value.transportLegs : empty.transportLegs,
    paymentTransactions: Array.isArray(value?.paymentTransactions) ? value.paymentTransactions : empty.paymentTransactions,
    inspectionMeasurements: Array.isArray(value?.inspectionMeasurements) ? value.inspectionMeasurements : empty.inspectionMeasurements,
    supplierInvoices: Array.isArray(value?.supplierInvoices) ? value.supplierInvoices : empty.supplierInvoices,
    supplierPayments: Array.isArray(value?.supplierPayments) ? value.supplierPayments : empty.supplierPayments,
    supplierFinanceApprovals: Array.isArray(value?.supplierFinanceApprovals) ? value.supplierFinanceApprovals : empty.supplierFinanceApprovals,
    supplierPaymentAllocations: Array.isArray(value?.supplierPaymentAllocations) ? value.supplierPaymentAllocations : empty.supplierPaymentAllocations,
    routeRelationships: Array.isArray(value?.routeRelationships) ? value.routeRelationships : empty.routeRelationships,
    followUpAssignments: Array.isArray(value?.followUpAssignments) ? value.followUpAssignments : empty.followUpAssignments
  };
}

export function readManufacturingData(): ManufacturingData {
  if (typeof window === "undefined") return emptyManufacturingData();
  let data: ManufacturingData;
  try { data = normaliseData(JSON.parse(window.localStorage.getItem(MANUFACTURING_DATA_KEY) || "null")); }
  catch { data = emptyManufacturingData(); }

  // Read legacy directory stores into the canonical model without deleting or
  // rewriting the source keys. Existing record IDs and newer shared edits win.
  const mergeLegacy = <T extends { id: string; updatedAt?: string }>(current: T[], storageKey: string): T[] => {
    try {
      const value: unknown = JSON.parse(window.localStorage.getItem(storageKey) || "[]");
      if (!Array.isArray(value)) return current;
      const rows = new Map(current.filter(row => row?.id).map(row => [row.id, row]));
      for (const incoming of value as T[]) {
        if (!incoming?.id) continue;
        const old = rows.get(incoming.id);
        const incomingTime = Date.parse(incoming.updatedAt || "") || 0;
        const oldTime = Date.parse(old?.updatedAt || "") || 0;
        if (!old || incomingTime > oldTime) rows.set(incoming.id, incoming);
      }
      return [...rows.values()];
    } catch { return current; }
  };

  return {
    ...data,
    contactProfiles: mergeLegacy(data.contactProfiles, "aximach.contact360.v1"),
    processDefinitions: mergeLegacy(data.processDefinitions, "aximach.processDirectory.v1"),
    plannedCosts: mergeLegacy(data.plannedCosts, "aximach.componentPlannedCost.v1")
  };
}
function writeLocal(data: ManufacturingData, broadcast = true) {
  if (typeof window === "undefined") return;
  try { window.localStorage.setItem(MANUFACTURING_DATA_KEY, JSON.stringify(data)); } catch { /* storage may be unavailable */ }
  if (broadcast) window.dispatchEvent(new CustomEvent("aximach-manufacturing-data-updated", { detail: data }));
}

function mergeRows<T extends { id: string; updatedAt?: string }>(localRows: T[], remoteRows: T[]): T[] {
  const rows = new Map<string, T>();
  for (const row of remoteRows) if (row?.id) rows.set(row.id, row);
  for (const row of localRows) {
    if (!row?.id) continue;
    const old = rows.get(row.id);
    const localTime = Date.parse(row.updatedAt || "") || 0;
    const remoteTime = Date.parse(old?.updatedAt || "") || 0;
    if (!old || localTime >= remoteTime) rows.set(row.id, row);
  }
  return [...rows.values()];
}
function mergePurchaseOrderRows(localRows: PurchaseOrderRecord[], remoteRows: PurchaseOrderRecord[]): PurchaseOrderRecord[] {
  const localById = new Map(localRows.filter(row => row?.id).map(row => [row.id, row]));
  const remoteById = new Map(remoteRows.filter(row => row?.id).map(row => [row.id, row]));
  const merged: PurchaseOrderRecord[] = [];
  for (const id of new Set([...remoteById.keys(), ...localById.keys()])) {
    const local = localById.get(id);
    const remote = remoteById.get(id);
    if (!local) { merged.push(remote!); continue; }
    if (!remote) { merged.push(local); continue; }
    const localTime = Date.parse(local.updatedAt || "") || 0;
    const remoteTime = Date.parse(remote.updatedAt || "") || 0;
    const preferred = localTime >= remoteTime ? local : remote;
    const lineMap = new Map<string, { line: PurchaseOrderLine; time: number }>();
    for (const [row, parentTime] of [[remote, remoteTime], [local, localTime]] as const) {
      for (const line of row.lines || []) {
        if (!line?.id) continue;
        const time = Date.parse(line.updatedAt || "") || parentTime;
        const previous = lineMap.get(line.id);
        if (!previous || time >= previous.time) lineMap.set(line.id, { line, time });
      }
    }
    merged.push({ ...preferred, lines: [...lineMap.values()].map(entry => entry.line) });
  }
  return merged;
}

export function mergeManufacturingData(localValue: Partial<ManufacturingData>, remoteValue: Partial<ManufacturingData>): ManufacturingData {
  const local = normaliseData(localValue);
  const remote = normaliseData(remoteValue);
  return {
    updatedAt: local.updatedAt >= remote.updatedAt ? local.updatedAt : remote.updatedAt,
    companies: mergeRows(local.companies, remote.companies),
    customers: mergeRows(local.customers, remote.customers),
    prospects: mergeRows(local.prospects, remote.prospects),
    factories: mergeRows(local.factories, remote.factories),
    machines: mergeRows(local.machines, remote.machines),
    toolingAssets: mergeRows(local.toolingAssets, remote.toolingAssets),
    fixtureAssets: mergeRows(local.fixtureAssets, remote.fixtureAssets),
    resourceUsageEvents: mergeRows(local.resourceUsageEvents, remote.resourceUsageEvents),
    maintenancePlans: mergeRows(local.maintenancePlans, remote.maintenancePlans),
    maintenanceWorkOrders: mergeRows(local.maintenanceWorkOrders, remote.maintenanceWorkOrders),
    machineDowntime: mergeRows(local.machineDowntime, remote.machineDowntime),
    purchaseOrders: mergePurchaseOrderRows(local.purchaseOrders, remote.purchaseOrders),
    components: mergeRows(local.components, remote.components),
    vendors: mergeRows(local.vendors, remote.vendors),
    operations: mergeRows(local.operations, remote.operations),
    quotations: mergeRows(local.quotations, remote.quotations),
    materials: mergeRows(local.materials, remote.materials),
    componentParts: mergeRows(local.componentParts, remote.componentParts),
    materialCostEntries: mergeRows(local.materialCostEntries, remote.materialCostEntries),
    bomLines: mergeRows(local.bomLines, remote.bomLines),
    materialProcessLinks: mergeRows(local.materialProcessLinks, remote.materialProcessLinks),
    materialConsumptions: mergeRows(local.materialConsumptions, remote.materialConsumptions),
    inventoryTransactions: mergeRows(local.inventoryTransactions, remote.inventoryTransactions),
    contactProfiles: mergeRows(local.contactProfiles, remote.contactProfiles),
    processDefinitions: mergeRows(local.processDefinitions, remote.processDefinitions),
    plannedCosts: mergeRows(local.plannedCosts, remote.plannedCosts),
    transportRoutes: mergeRows(local.transportRoutes, remote.transportRoutes),
    transportLegs: mergeRows(local.transportLegs, remote.transportLegs),
    paymentTransactions: mergeRows(local.paymentTransactions, remote.paymentTransactions),
    inspectionMeasurements: mergeRows(local.inspectionMeasurements, remote.inspectionMeasurements),
    supplierInvoices: mergeRows(local.supplierInvoices, remote.supplierInvoices),
    supplierPayments: mergeRows(local.supplierPayments, remote.supplierPayments),
    supplierFinanceApprovals: mergeRows(local.supplierFinanceApprovals, remote.supplierFinanceApprovals),
    supplierPaymentAllocations: mergeRows(local.supplierPaymentAllocations, remote.supplierPaymentAllocations),
    routeRelationships: mergeRows(local.routeRelationships, remote.routeRelationships),
    followUpAssignments: mergeRows(local.followUpAssignments, remote.followUpAssignments)
  };
}

function serverConfig() {
  if (typeof window === "undefined") return null;
  if (window.localStorage.getItem("aximach.storage.mode") === "local-only") return null;
  const base = (window.localStorage.getItem("aximach.scheduler.url") || "").trim().replace(/\/+$/, "");
  const key = window.localStorage.getItem("aximach.scheduler.key") || "";
  const userMode = getServerAuthMode() === "users";
  const session = readServerSession(base);
  if (!base || (userMode ? !session : !key && !session)) return null;
  try {
    const parsed = new URL(base);
    const host = parsed.hostname.replace(/^\[|\]$/g, "");
    const octets = host.split(".").map(Number);
    const privateIpv4 = octets.length === 4 && octets.every(n => Number.isInteger(n) && n >= 0 && n <= 255)
      && (octets[0] === 10
        || (octets[0] === 192 && octets[1] === 168)
        || (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31));
    const localHost = host === "localhost" || host === "127.0.0.1";
    if (parsed.protocol !== "https:" && !(parsed.protocol === "http:" && (localHost || privateIpv4))) return null;
  } catch {
    return null;
  }
  return { base, key, headers: getServerAuthHeaders(key, base, undefined, userMode) };
}
async function putRemote(data: ManufacturingData, cfg: { base: string; key: string; headers: Record<string,string> }, restoreGeneration: number): Promise<{ data: ManufacturingData; restoreGeneration: number }> {
  const response = await fetch(cfg.base + "/api/manufacturing-data", {
    method: "PUT",
    headers: { "content-type": "application/json", ...cfg.headers },
    body: JSON.stringify({ data, restoreGeneration })
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "Manufacturing data sync failed.");
  return { data: normaliseData(body.data || data), restoreGeneration: Number.isSafeInteger(body.restoreGeneration) ? body.restoreGeneration : restoreGeneration };
}
async function getRemote(cfg: { base: string; key: string; headers: Record<string,string> }): Promise<{ data: ManufacturingData; restoreGeneration: number }> {
  const response = await fetch(cfg.base + "/api/manufacturing-data", { headers: cfg.headers });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "Could not refresh shared manufacturing data.");
  return { data: normaliseData(body.data || emptyManufacturingData()), restoreGeneration: Number.isSafeInteger(body.restoreGeneration) ? body.restoreGeneration : 0 };
}

export function useManufacturingData() {
  const [data, setData] = useState<ManufacturingData>(() => readManufacturingData());
  const [syncStatus, setSyncStatus] = useState<DataStatus>("local");

  useEffect(() => {
    let cancelled = false;
    let busy = false;
    let syncPending = false;

    const syncOnce = async () => {
      if (busy) { syncPending = true; return; }
      const cfg = serverConfig();
      if (!cfg) { if (!cancelled) setSyncStatus("local"); return; }

      busy = true;
      try {
        do {
          syncPending = false;
          const localBeforeFetch = readManufacturingData();
          const remote = await getRemote(cfg);
          if (!serverConfig()) { if (!cancelled) setSyncStatus("local"); return; }
          const generationKey = "aximach.manufacturing.restore-generation";
          const savedGeneration = window.localStorage.getItem(generationKey);
          const hasPreviouslySavedConnection = Boolean(window.localStorage.getItem("aximach.scheduler.url") && (window.localStorage.getItem("aximach.scheduler.key") || readServerSession(cfg.base)) && window.localStorage.getItem("aximach.storage.mode") !== "local-only");
          const generationChanged = savedGeneration !== null && Number(savedGeneration) !== remote.restoreGeneration;
          const restoredBeforeThisDeviceWasUpgraded = savedGeneration === null && hasPreviouslySavedConnection && remote.restoreGeneration > 0;
          const currentSession = readServerSession(cfg.base);
          const scopedUserSession = Boolean(currentSession && currentSession.user.role !== "admin");
          const scopeMarkerKey = "aximach.manufacturing.user-scope";
          const scopeMarker = scopedUserSession ? JSON.stringify({ id: currentSession!.user.id, companyIds: [...(currentSession!.user.companyIds || [])].sort(), factoryIds: [...(currentSession!.user.factoryIds || [])].sort() }) : "";
          const tenantScopeChanged = scopedUserSession && window.localStorage.getItem(scopeMarkerKey) !== scopeMarker;
          if (scopedUserSession) window.localStorage.setItem(scopeMarkerKey, scopeMarker);
          else window.localStorage.removeItem(scopeMarkerKey);
          if (tenantScopeChanged || generationChanged || restoredBeforeThisDeviceWasUpgraded) {
            window.localStorage.setItem(generationKey, String(remote.restoreGeneration));
            writeLocal(remote.data, false);
            if (!cancelled) setData(remote.data);
            syncPending = false;
            break;
          }
          if (savedGeneration === null) window.localStorage.setItem(generationKey, String(remote.restoreGeneration));
          const localAfterFetch = readManufacturingData();

          // An edit made while the network request was in flight must be sent on
          // the next pass rather than being hidden by an older response.
          if (JSON.stringify(localAfterFetch) !== JSON.stringify(localBeforeFetch)) syncPending = true;

          const merged = mergeManufacturingData(localAfterFetch, remote.data);
          if (JSON.stringify(merged) !== JSON.stringify(remote.data)) {
            if (!cancelled) setSyncStatus("syncing");
            const saved = await putRemote(merged, cfg, remote.restoreGeneration);
            if (!serverConfig()) { if (!cancelled) setSyncStatus("local"); return; }
            const localAfterPut = readManufacturingData();
            if (JSON.stringify(localAfterPut) !== JSON.stringify(localAfterFetch)) syncPending = true;
            const finalData = mergeManufacturingData(localAfterPut, saved.data);
            writeLocal(finalData, false);
            if (!cancelled) setData(finalData);
          } else if (JSON.stringify(merged) !== JSON.stringify(localAfterFetch)) {
            writeLocal(merged, false);
            if (!cancelled) setData(merged);
          }
        } while (syncPending && !cancelled);

        if (!cancelled) setSyncStatus("synced");
      } catch {
        if (!cancelled) setSyncStatus("error");
      } finally {
        busy = false;
        if (syncPending && !cancelled) void syncOnce();
      }
    };

    const refreshLocal = (event?: Event) => {
      const eventData = (event as CustomEvent<ManufacturingData> | undefined)?.detail;
      setData(eventData ? normaliseData(eventData) : readManufacturingData());
      // Same-window edits and other-tab edits sync immediately, not on the
      // next polling interval. The queue above coalesces overlapping changes.
      void syncOnce();
    };
    const syncWhenActive = () => {
      if (document.visibilityState !== "hidden") void syncOnce();
    };
    const syncWhenModeChanges = () => { void syncOnce(); };

    window.addEventListener("aximach-manufacturing-data-updated", refreshLocal as EventListener);
    window.addEventListener("aximach-storage-mode-change", syncWhenModeChanges);
    window.addEventListener("aximach-server-session-updated", syncWhenModeChanges);
    window.addEventListener("storage", refreshLocal);
    window.addEventListener("focus", syncWhenActive);
    window.addEventListener("online", syncWhenActive);
    document.addEventListener("visibilitychange", syncWhenActive);

    void syncOnce();
    const timer = window.setInterval(() => { void syncOnce(); }, 2500);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener("aximach-manufacturing-data-updated", refreshLocal as EventListener);
      window.removeEventListener("aximach-storage-mode-change", syncWhenModeChanges);
      window.removeEventListener("aximach-server-session-updated", syncWhenModeChanges);
      window.removeEventListener("storage", refreshLocal);
      window.removeEventListener("focus", syncWhenActive);
      window.removeEventListener("online", syncWhenActive);
      document.removeEventListener("visibilitychange", syncWhenActive);
    };
  }, []);

  const update = useCallback((change: (current: ManufacturingData) => ManufacturingData) => {
    const current = readManufacturingData();
    const next = normaliseData(change(current));
    const stamp = nowIso();
    next.updatedAt = stamp;
    const previousOrders = new Map(current.purchaseOrders.map(po => [po.id, po]));
    next.purchaseOrders = next.purchaseOrders.map(po => {
      const previous = previousOrders.get(po.id);
      const previousLines = new Map((previous?.lines || []).map(line => [line.id, line]));
      let lineChanged = false;
      const lines = po.lines.map(line => {
        const old = previousLines.get(line.id);
        const withoutTime = (value: PurchaseOrderLine | undefined) => {
          if (!value) return null;
          const copy = { ...value };
          delete copy.updatedAt;
          return copy;
        };
        const changed = !old || JSON.stringify(withoutTime(old)) !== JSON.stringify(withoutTime(line));
        if (changed) lineChanged = true;
        return { ...line, updatedAt: changed ? stamp : (line.updatedAt || old?.updatedAt || previous?.updatedAt || stamp) };
      });
      return { ...po, ...(lineChanged ? { updatedAt: stamp } : {}), lines };
    });
    writeLocal(next);
    setData(next);
    setSyncStatus(serverConfig() ? "syncing" : "local");
  }, []);

  return { data, update, syncStatus };
}
/** Remove only known AXIMACH demo seeds; preserve user-edited and user-entered records. */
export function removeLegacyDemoData() {
  if (typeof window === "undefined") return;
  const marker = "aximach.demo-data-cleanup.v3";
  if (window.localStorage.getItem(marker) === "done") return;
  const safeRead = (key: string) => {
    try { return JSON.parse(window.localStorage.getItem(key) || "null"); } catch { return null; }
  };
  // Retire only the reserved synthetic DEMO- namespace. Real company, PO,
  // component, vendor and production records are preserved unchanged.
  const canonical = readManufacturingData();
  const stamp = nowIso();
  const archiveRows = <T extends {id:string;deletedAt?:string;updatedAt?:string}>(rows:T[]) =>
    rows.filter((row):row is T=>Boolean(row&&typeof row.id==="string"))
      .map(row=>row.id.startsWith("DEMO-")?{...row,deletedAt:row.deletedAt||stamp,updatedAt:stamp}:row);
  const hasReservedDemo = Object.values(canonical).some(value=>
    Array.isArray(value)&&value.some((row:any)=>typeof row?.id==="string"&&row.id.startsWith("DEMO-")&&!row.deletedAt)
  );
  if (hasReservedDemo) {
    const archived:ManufacturingData = {
      ...canonical,
      updatedAt:stamp,
      companies:archiveRows(canonical.companies),
      customers:archiveRows(canonical.customers),
      prospects:archiveRows(canonical.prospects),
      factories:archiveRows(canonical.factories),
      purchaseOrders:canonical.purchaseOrders.filter(po=>Boolean(po&&typeof po.id==="string")).map(po=>({
        ...po,
        ...(po.id.startsWith("DEMO-")?{deletedAt:po.deletedAt||stamp,updatedAt:stamp}:{}),
        lines:(Array.isArray(po.lines)?po.lines:[]).filter(line=>Boolean(line&&typeof line.id==="string")).map(line=>line.id.startsWith("DEMO-")?{...line,deletedAt:line.deletedAt||stamp,updatedAt:stamp}:line)
      })),
      components:archiveRows(canonical.components),
      vendors:archiveRows(canonical.vendors),
      operations:archiveRows(canonical.operations),
      quotations:archiveRows(canonical.quotations),
      materials:archiveRows(canonical.materials),
      componentParts:archiveRows(canonical.componentParts),
      materialCostEntries:archiveRows(canonical.materialCostEntries),
      bomLines:archiveRows(canonical.bomLines),
      materialProcessLinks:archiveRows(canonical.materialProcessLinks),
      materialConsumptions:archiveRows(canonical.materialConsumptions),
      inventoryTransactions:archiveRows(canonical.inventoryTransactions),
      contactProfiles:archiveRows(canonical.contactProfiles),
      processDefinitions:archiveRows(canonical.processDefinitions),
      plannedCosts:archiveRows(canonical.plannedCosts),
      transportRoutes:archiveRows(canonical.transportRoutes),
      transportLegs:archiveRows(canonical.transportLegs),
      paymentTransactions:archiveRows(canonical.paymentTransactions),
      inspectionMeasurements:archiveRows(canonical.inspectionMeasurements),
      supplierInvoices:archiveRows(canonical.supplierInvoices),
      supplierPayments:archiveRows(canonical.supplierPayments),
      supplierFinanceApprovals:archiveRows(canonical.supplierFinanceApprovals),
      supplierPaymentAllocations:archiveRows(canonical.supplierPaymentAllocations),
      routeRelationships:archiveRows(canonical.routeRelationships),
      followUpAssignments:archiveRows(canonical.followUpAssignments)
    };
    writeLocal(archived);
  }
  const route = safeRead("aximach.processRoute.v2");
  if (Array.isArray(route)) {
    const knownVendors = new Set(["Steel Mart", "Ramesh CNC", "Tech Mach", "HeatTreat Co", "Precision Grind", "TapTech", "SurfacePro", "CoatWell"]);
    const demoVendorCount = route.filter((step: any) => knownVendors.has(String(step?.vendor || ""))).length;
    const demoDateCount = route.filter((step: any) => String(step?.startDate || "").startsWith("2025-12-")).length;
    if (route.length >= 8 && demoVendorCount >= 3 && demoDateCount >= 3) window.localStorage.removeItem("aximach.processRoute.v2");
  }
  const costing = safeRead("aximach.costing.components.v1");
  if (Array.isArray(costing)) {
    const clean = costing.filter((row: any) => !(row?.id === "cmp-1001" && row?.code === "CMP-1001" && row?.name === "Hydraulic Shaft"));
    if (clean.length !== costing.length) window.localStorage.setItem("aximach.costing.components.v1", JSON.stringify(clean));
  }
  const templates = safeRead("aximach.processMaster.v1");
  if (Array.isArray(templates)) {
    const exactDefaults: Record<string, { name: string; notes: string }> = {
      "pm-turn": { name: "CNC Turning", notes: "Record drawing revision and first-off approval." },
      "pm-vmc": { name: "VMC Milling", notes: "Confirm workholding, tool offsets and datum." },
      "pm-grind": { name: "Cylindrical Grinding", notes: "Record wheel specification and dressing interval." },
      "pm-wire": { name: "Wire EDM", notes: "Confirm wire diameter and cut strategy." },
      "pm-heat": { name: "Heat Treatment", notes: "Capture batch certificate and process parameters." },
      "pm-coat": { name: "Surface Coating", notes: "Record specification, thickness and certificate." },
      "pm-inspect": { name: "Final Inspection", notes: "Record accepted, rejected and rework quantities." },
      "pm-transport": { name: "Transport / Handover", notes: "Capture dispatch and receipt timestamps." }
    };
    const clean = templates.filter((row: any) => {
      const seed = exactDefaults[String(row?.id || "")];
      return !(seed && row?.name === seed.name && row?.vendor === "" && row?.notes === seed.notes);
    });
    if (clean.length !== templates.length) window.localStorage.setItem("aximach.processMaster.v1", JSON.stringify(clean));
  }
  const contacts = safeRead("aximach.vendorContacts.v1");
  if (Array.isArray(contacts)) {
    const clean = contacts.filter((row: any) => !(["demo-v1", "demo-v2"].includes(String(row?.id || "")) && /demo|example|sample/i.test(String(row?.company || "")) && !String(row?.phone || "").trim()));
    if (clean.length !== contacts.length) window.localStorage.setItem("aximach.vendorContacts.v1", JSON.stringify(clean));
  }
  const po = safeRead("aximach.poMeta.v1");
  if (po && (po.company === "ABC Precision Pvt Ltd" || po.poNumber === "PO-2026-001" || String(po.component || "").includes("CMP-1001 - Hydraulic Shaft"))) {
    window.localStorage.removeItem("aximach.poMeta.v1");
  }
  window.localStorage.setItem(marker, "done");
}
