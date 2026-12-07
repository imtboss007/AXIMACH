export type RouteExportNode = { id:string; [key:string]:unknown };
export type RouteExportEdge = { id?:string; source:string; target:string };
export type RouteExportPosition = { x:number; y:number; row:number; column:number; rank?:number };
export type RouteExportPositionOptions = {
  nodeW?:number; nodeH?:number; gapX?:number; gapY?:number; startX?:number; startY?:number;
};
export type RouteExportGraphLayoutOptions = RouteExportPositionOptions & {
  bottomLaneGap?:number; bottomPadding?:number; sweeps?:number;
};
export type RouteExportGraphLayout<T extends {id:string}=RouteExportNode> = {
  nodes:T[];
  positions:RouteExportPosition[];
  positionsById:Record<string,RouteExportPosition>;
  ranks:Record<string,number>;
  columns:number; rows:number; width:number; height:number;
  bottomRailStart:number; bottomLaneGap:number;
  nonAdjacentEdgeIds:string[];
};
export type RouteExportConnectorOptions = {
  nodeW?:number; nodeH?:number; lane?:number; index?:number;
  sourcePortOffset?:number; targetPortOffset?:number; railY?:number|null;
  routeMode?:"auto"|"rail";
};
export type RouteExportConnectorGeometry = {
  path:string; labelX:number; labelY:number;
  source:{x:number;y:number}; target:{x:number;y:number};
  mode?:"adjacent"|"return-lane"|"legacy";
};
export function orderRouteExportNodes<T extends {id:string}>(nodes:T[],edges:RouteExportEdge[]):T[];
export function buildRouteExportPositions(count:number,columns:number,options?:RouteExportPositionOptions):RouteExportPosition[];
export function buildRouteExportGraphLayout<T extends {id:string}>(nodes:T[],edges:RouteExportEdge[],options?:RouteExportGraphLayoutOptions):RouteExportGraphLayout<T>;
export function buildRouteExportConnectorGeometry(
  source:RouteExportPosition,
  target:RouteExportPosition,
  options?:RouteExportConnectorOptions
):RouteExportConnectorGeometry;
