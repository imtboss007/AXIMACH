import { BaseEdge, EdgeLabelRenderer, getBezierPath, getSmoothStepPath, useViewport } from "@xyflow/react";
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

/**
 * Shared manufacturing connector.
 * React Flow owns the path and native SVG arrow marker. The semantic glyph is
 * rendered in EdgeLabelRenderer so it shares the live viewport transform on Android.
 */
export function ManufacturingRelationshipEdge(props:EdgeProps<ManufacturingRelationshipEdgeModel>) {
  const {zoom}=useViewport();
  const screenScale=1/Math.max(.4,Math.min(zoom,2.5));
  const options=props.data?.pathOptions;
  const [path,labelX,labelY]=options?.mode==="smoothstep"
    ? getSmoothStepPath({
        sourceX:props.sourceX,sourceY:props.sourceY,
        sourcePosition:props.sourcePosition,targetX:props.targetX,targetY:props.targetY,
        targetPosition:props.targetPosition,offset:options.offset,borderRadius:options.borderRadius
      })
    : getBezierPath({
        sourceX:props.sourceX,sourceY:props.sourceY,
        sourcePosition:props.sourcePosition,targetX:props.targetX,targetY:props.targetY,
        targetPosition:props.targetPosition,curvature:options?.mode==="bezier"?options.curvature:.25
      });
  const relationshipType=String(props.data?.relationshipType||"main").toLowerCase();
  const connector=getRelationshipConnectorStyle(relationshipType);
  const pulseColour=typeof props.style?.stroke==="string"?props.style.stroke:connector.color;
  const markerSize=22*screenScale;
  const markerFontSize=12*screenScale;
  return <g data-testid="manufacturing-edge-arrowhead" data-relationship={relationshipType}
    data-edge-id={props.id} data-source={props.source} data-target={props.target}>
    <BaseEdge id={props.id} path={path} markerStart={props.markerStart} markerEnd={props.markerEnd}
      style={{...props.style,vectorEffect:"non-scaling-stroke"}}
      interactionWidth={props.interactionWidth??22} label={props.label} labelX={labelX} labelY={labelY}
      labelStyle={props.labelStyle} labelShowBg={props.labelShowBg} labelBgStyle={props.labelBgStyle}
      labelBgPadding={props.labelBgPadding} labelBgBorderRadius={props.labelBgBorderRadius}/>
    <EdgeLabelRenderer>
      <div data-testid="manufacturing-edge-marker" className="manufacturing-edge-marker-html nodrag nopan"
        data-relationship={relationshipType} data-symbol={connector.symbol}
        style={{
          position:"absolute",left:0,top:0,width:markerSize,height:markerSize,
          transform:`translate(-50%,-50%) translate(${labelX}px,${labelY}px)`,
          borderColor:pulseColour,color:pulseColour,fontSize:markerFontSize,pointerEvents:"none"
        }}>
        <span data-testid="manufacturing-edge-marker-symbol">{connector.symbol}</span>
      </div>
    </EdgeLabelRenderer>
    {props.data?.flowMotion&&<circle className="ax-manufacturing-edge-pulse" r="3.7" fill={pulseColour}>
      <animateMotion dur="2.2s" repeatCount="indefinite" path={path}/>
    </circle>}
  </g>;
}
