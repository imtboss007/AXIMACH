export function layoutManufacturingUniverseNodes(nodes:Array<{id:string;kind?:string}>, groupOrder:string[], options?:{nodeWidth?:number;nodeHeight?:number;columns?:number;innerColumns?:number;gapX?:number;gapY?:number;groupGapX?:number;groupGapY?:number}):Record<string,{x:number;y:number}>;
type GraphPoint = {x:number;y:number};
export function routeRelationshipHandles(type:string, sourcePoint?:GraphPoint, targetPoint?:GraphPoint):[string,string];
export function routeRelationshipEdgeGeometry(type:string, sourcePoint:GraphPoint, targetPoint:GraphPoint, layout?:string, parallelIndex?:number,routingLaneIndex?:number):{sourceHandle:string;targetHandle:string;edgeType:"manufacturing";pathOptions:{mode:"bezier";curvature:number}|{mode:"smoothstep";offset:number;borderRadius:number}};
export function manufacturingGraphEdgeKey(source:string,target:string,type:string):string;

export type FactoryCellRouteRelationshipRecord = {
  id?:string;
  fromOperationId:string;
  toOperationId:string;
  relationshipType?:string;
  status?:string;
};
export type FactoryCellRelationshipGroup<T extends FactoryCellRouteRelationshipRecord = FactoryCellRouteRelationshipRecord> = {
  from:string;
  to:string;
  relationshipType:string;
  records:T[];
};
export function groupFactoryCellRelationshipRecords<T extends FactoryCellRouteRelationshipRecord>(
  routeRelationships:T[],
  zoneByOperationId:ReadonlyMap<string,string>
):FactoryCellRelationshipGroup<T>[];

export function filterManufacturingGraphEdgesToFocus<T extends {source:string;target:string}>(edges:T[],focusNodeIds:string[]):T[];

export type ManufacturingGraphPort = {
  id:string;
  type:"source"|"target";
  position:"left"|"right"|"top"|"bottom";
  offset:number;
};
export function assignManufacturingGraphPorts<T extends {
  source:string;
  target:string;
  sourceHandle?:string|null;
  targetHandle?:string|null;
}>(edges:T[]):{
  edges:T[];
  portsByNode:Record<string,ManufacturingGraphPort[]>;
};

export type FactoryCellSequenceOperation = {
  id:string; poId?:string; poLineId?:string; componentId?:string; branch?:string;
  sequence:number; deletedAt?:string;
};
export type FactoryCellSequenceRecord = {
  fromOperationId:string; toOperationId:string; poId:string; poLineId:string; componentId:string; branch:string;
};
export type FactoryCellSequenceGroup = {
  from:string; to:string; relationshipType:"main"; sequenceOnly:true; records:FactoryCellSequenceRecord[];
};
export function groupFactoryCellSequenceRecords(
  operations:FactoryCellSequenceOperation[],
  zoneByOperationId:ReadonlyMap<string,string>,
  routeRelationships?:FactoryCellRouteRelationshipRecord[]
):FactoryCellSequenceGroup[];
