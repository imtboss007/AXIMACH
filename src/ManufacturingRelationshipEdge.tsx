import { BaseEdge, getBezierPath, getSmoothStepPath, useStore } from "@xyflow/react";
import type { Edge, EdgeProps } from "@xyflow/react";
import { getRelationshipConnectorStyle } from "./routeRelationshipStyles.mjs";

type RelationshipPathOptions =
  | { mode:"bezier"; curvature:number }
  | { mode:"smoothstep"; offset:number; borderRadius:number };

type ManufacturingRelationshipData = {
  relationshipType?:string;
  routeLayout?:string;
  layout?:string;
  parallelIndex?:number;
  pathOptions?:RelationshipPathOptions;
  flowMotion?:boolean;
};

type ManufacturingRelationshipEdgeModel = Edge<ManufacturingRelationshipData,"manufacturing">;

/** Shared manufacturing connector with per-edge Bezier or rounded orthogonal routing. */
export function ManufacturingRelationshipEdge(props:EdgeProps<ManufacturingRelationshipEdgeModel>) {
  const zoom=useStore(state=>state.transform[2]);
  const screenScale=1/Math.max(0.12,Math.min(zoom,2.5));
  const options=props.data?.pathOptions;
  const [path,labelX,labelY]=options?.mode==="smoothstep"
    ? getSmoothStepPath({
        sourceX:props.sourceX,
        sourceY:props.sourceY,
        sourcePosition:props.sourcePosition,
        targetX:props.targetX,
        targetY:props.targetY,
        targetPosition:props.targetPosition,
        offset:options.offset,
        borderRadius:options.borderRadius
      })
    : getBezierPath({
        sourceX:props.sourceX,
        sourceY:props.sourceY,
        sourcePosition:props.sourcePosition,
        targetX:props.targetX,
        targetY:props.targetY,
        targetPosition:props.targetPosition,
        curvature:options?.mode==="bezier"?options.curvature:.25
      });

  const pulseColour=typeof props.style?.stroke==="string"?props.style.stroke:"#24c8df";
  const relationshipType=String(props.data?.relationshipType||"main").toLowerCase();
  const connector=getRelationshipConnectorStyle(relationshipType);
  // SVG marker context-stroke support is inconsistent in embedded Android WebViews.
  // Draw the destination arrowhead in the edge's own SVG coordinate space instead.
  const directionByTarget:Record<string,{x:number;y:number}>={
    left:{x:1,y:0},right:{x:-1,y:0},top:{x:0,y:1},bottom:{x:0,y:-1}
  };
  const direction=directionByTarget[String(props.targetPosition)]||directionByTarget.left;
  const normal={x:-direction.y,y:direction.x};
  const tip={x:props.targetX-direction.x*4*screenScale,y:props.targetY-direction.y*4*screenScale};
  const base={x:tip.x-direction.x*16*screenScale,y:tip.y-direction.y*16*screenScale};
  const arrowheadPath=[
    "M",tip.x,tip.y,
    "L",base.x+normal.x*7,base.y+normal.y*7,
    "L",base.x-normal.x*7,base.y-normal.y*7,
    "Z"
  ].join(" ");
  return <g data-testid="manufacturing-edge-arrowhead" data-relationship={relationshipType}>
    <BaseEdge id={props.id} path={path} markerStart={props.markerStart} markerEnd={undefined} style={{...props.style,vectorEffect:"non-scaling-stroke"}}
      interactionWidth={props.interactionWidth??22} label={props.label} labelX={labelX} labelY={labelY}
      labelStyle={props.labelStyle} labelShowBg={props.labelShowBg} labelBgStyle={props.labelBgStyle}
      labelBgPadding={props.labelBgPadding} labelBgBorderRadius={props.labelBgBorderRadius}/>
    <path data-testid="manufacturing-explicit-arrowhead" data-direction={String(props.targetPosition)}
      d={arrowheadPath} fill={pulseColour} stroke={pulseColour} strokeWidth={1.2*screenScale} vectorEffect="non-scaling-stroke"
      strokeLinejoin="round" pointerEvents="none"/>
    <g data-testid="manufacturing-edge-marker" data-relationship={relationshipType}
      data-symbol={connector.symbol} pointerEvents="none">
      <circle cx={base.x} cy={base.y} r={9*screenScale} fill="#ffffff" stroke={pulseColour} strokeWidth={1.7*screenScale} vectorEffect="non-scaling-stroke"/>
      <text data-testid="manufacturing-edge-marker-symbol" x={base.x} y={base.y+.5}
        textAnchor="middle" dominantBaseline="central" fontSize={13*screenScale} fontWeight="900"
        fill={pulseColour} stroke="#ffffff" strokeWidth="1.2" paintOrder="stroke"
        strokeLinejoin="round">{connector.symbol}</text>
    </g>
    {props.data?.flowMotion&&<circle className="ax-manufacturing-edge-pulse" r="3.7" fill={pulseColour}>
      <animateMotion dur="2.2s" repeatCount="indefinite" path={path}/>
    </circle>}
  </g>;
}
