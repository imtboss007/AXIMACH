export type RouteFlowLayoutName = "orthogonal"|"s-curve"|"horizontal"|"vertical"|"swimlane"|"timeline"|"radial"|"circular"|"organic";
export interface RouteFlowLayoutOperation {
  id:string;
  sequence?:number;
  poLineId?:string;
  componentId?:string;
  partId?:string;
  componentPartId?:string;
  branch?:string;
  relationType?:string;
  parentId?:string;
  plannedStart?:string;
  actualStart?:string;
  deletedAt?:string;
}
export interface RouteFlowPoint { x:number; y:number }
export function buildRouteFlowOperationPositions(
  operations:RouteFlowLayoutOperation[],
  layout?:RouteFlowLayoutName,
  compact?:boolean
):Record<string,RouteFlowPoint>;
export interface RouteFlowTransportFocusLeg {
  id:string;
  sourceOperationIds?:string[];
  anchorOperationId?:string;
  targetOperationIds?:string[];
  targetOperationId?:string;
}
export function selectRouteFlowPhoneFocusNodeIds(
  operations:RouteFlowLayoutOperation[],
  nodePositions?:Record<string,RouteFlowPoint>|Map<string,RouteFlowPoint>,
  transportLegs?:RouteFlowTransportFocusLeg[],
  availableNodeIds?:Set<string>
):string[];

export interface RouteFlowPhoneViewport { x:number; y:number; zoom:number }
export function calculateRouteFlowPhoneViewport(
  nodes:Array<{
    position?:RouteFlowPoint;
    width?:number;
    height?:number;
    measured?:{width?:number;height?:number};
    style?:{width?:number|string;height?:number|string};
  }>,
  viewport:{width:number;height:number},
  topInset?:number,
  bottomInset?:number
):RouteFlowPhoneViewport|null;
