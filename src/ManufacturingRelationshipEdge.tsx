import { BaseEdge, getBezierPath, getSmoothStepPath } from "@xyflow/react";
import type { Edge, EdgeProps } from "@xyflow/react";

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
  // SVG marker context-stroke support is inconsistent in embedded Android WebViews.
  // Draw the destination arrowhead in the edge's own SVG coordinate space instead.
  const directionByTarget:Record<string,{x:number;y:number}>={
    left:{x:1,y:0},right:{x:-1,y:0},top:{x:0,y:1},bottom:{x:0,y:-1}
  };
  const direction=directionByTarget[String(props.targetPosition)]||directionByTarget.left;
  const normal={x:-direction.y,y:direction.x};
  const tip={x:props.targetX-direction.x*2,y:props.targetY-direction.y*2};
  const base={x:tip.x-direction.x*12,y:tip.y-direction.y*12};
  const arrowheadPath=[
    "M",tip.x,tip.y,
    "L",base.x+normal.x*5.5,base.y+normal.y*5.5,
    "L",base.x-normal.x*5.5,base.y-normal.y*5.5,
    "Z"
  ].join(" ");
  return <g data-testid="manufacturing-edge-arrowhead" data-relationship={relationshipType}>
    <BaseEdge id={props.id} path={path} markerStart={props.markerStart} markerEnd={undefined} style={props.style}
      interactionWidth={props.interactionWidth??22} label={props.label} labelX={labelX} labelY={labelY}
      labelStyle={props.labelStyle} labelShowBg={props.labelShowBg} labelBgStyle={props.labelBgStyle}
      labelBgPadding={props.labelBgPadding} labelBgBorderRadius={props.labelBgBorderRadius}/>
    <path data-testid="manufacturing-explicit-arrowhead" data-direction={String(props.targetPosition)}
      d={arrowheadPath} fill={pulseColour} stroke={pulseColour} strokeWidth={.8}
      strokeLinejoin="round" pointerEvents="none"/>
    {props.data?.flowMotion&&<circle className="ax-manufacturing-edge-pulse" r="3.7" fill={pulseColour}>
      <animateMotion dur="2.2s" repeatCount="indefinite" path={path}/>
    </circle>}
  </g>;
}
