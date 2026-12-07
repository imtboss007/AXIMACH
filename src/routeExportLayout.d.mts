export type RouteExportNode = { id:string; [key:string]:unknown };
export type RouteExportEdge = { source:string; target:string };
export type RouteExportPosition = { x:number; y:number; row:number; column:number };
export type RouteExportPositionOptions = {
  nodeW?:number; nodeH?:number; gapX?:number; gapY?:number; startX?:number; startY?:number;
};
export type RouteExportConnectorOptions = {
  nodeW?:number; nodeH?:number; lane?:number; index?:number;
};
export type RouteExportConnectorGeometry = {
  path:string;
  labelX:number;
  labelY:number;
  source:{x:number;y:number};
  target:{x:number;y:number};
};
export function orderRouteExportNodes<T extends {id:string}>(nodes:T[],edges:RouteExportEdge[]):T[];
export function buildRouteExportPositions(count:number,columns:number,options?:RouteExportPositionOptions):RouteExportPosition[];
export function buildRouteExportConnectorGeometry(
  source:RouteExportPosition,
  target:RouteExportPosition,
  options?:RouteExportConnectorOptions
):RouteExportConnectorGeometry;
