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
  // Each semantic route keeps its colour and line pattern and now has its own
  // destination symbol, so a viewer can distinguish route meaning at a glance.
  // Glyphs point right by default. Orient along the final approach into the target handle.
  const rotation=props.targetPosition==="right"?180:props.targetPosition==="top"?90:props.targetPosition==="bottom"?-90:0;
  const marker=relationshipType==="alternate"||relationshipType==="follow-on"
    ? <path data-testid={"manufacturing-edge-arrowhead-"+relationshipType} d="M-18 -7 L-10 0 L-18 7 M-9 -7 L-1 0 L-9 7" fill="none" stroke={pulseColour} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>
    : relationshipType==="rework"
      ? <g data-testid="manufacturing-edge-arrowhead-rework">
          <path d="M-19 7 C-27 -7 -10 -17 -2 -7" fill="none" stroke={pulseColour} strokeWidth="2.2" strokeLinecap="round"/>
          <path d="M0 0 L-10 -7 L-9 5 Z" fill={pulseColour}/>
        </g>
      : relationshipType==="dependency"
        ? <g data-testid="manufacturing-edge-arrowhead-dependency">
            <circle cx="-14" cy="0" r="3.6" fill="none" stroke={pulseColour} strokeWidth="2.1"/>
            <path d="M0 0 L-10 -6.5 L-10 6.5 Z" fill={pulseColour}/>
          </g>
        : relationshipType==="parallel"
          ? <g data-testid="manufacturing-edge-arrowhead-parallel">
              <path d="M0 -4 L-10 -10 L-10 2 Z M0 4 L-10 -2 L-10 10 Z" fill={pulseColour}/>
            </g>
          : relationshipType==="merge"
            ? <g data-testid="manufacturing-edge-arrowhead-merge">
                <path d="M-20 -9 C-12 -9 -9 -3 0 0 M-20 9 C-12 9 -9 3 0 0" fill="none" stroke={pulseColour} strokeWidth="2.1" strokeLinecap="round"/>
                <path d="M0 0 L-10 -6.5 L-10 6.5 Z" fill={pulseColour}/>
              </g>
            : relationshipType==="split"
              ? <g data-testid="manufacturing-edge-arrowhead-split">
                  <path d="M-20 0 L-9 -8 L0 0 M-9 8 L0 0" fill="none" stroke={pulseColour} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M0 0 L-10 -6.5 L-10 6.5 Z" fill={pulseColour}/>
                </g>
              : relationshipType==="feedback"
                ? <g data-testid="manufacturing-edge-arrowhead-feedback">
                    <path d="M-18 8 C-27 -5 -12 -17 -2 -8" fill="none" stroke={pulseColour} strokeWidth="2.2" strokeLinecap="round"/>
                    <path d="M0 0 L-10 -7 L-9 5 Z" fill={pulseColour}/>
                    <circle cx="-18" cy="8" r="2.3" fill={pulseColour}/>
                  </g>
                : relationshipType==="conditional"
                  ? <g data-testid="manufacturing-edge-arrowhead-conditional">
                      <path d="M-16 0 L-10 -6 L-4 0 L-10 6 Z" fill="none" stroke={pulseColour} strokeWidth="2"/>
                      <path d="M0 0 L-9 -6 L-9 6 Z" fill={pulseColour}/>
                    </g>
                  : relationshipType==="transport"
                    ? <g data-testid="manufacturing-edge-arrowhead-transport">
                        <path d="M-20 -7 H-14 M-18 0 H-11 M-20 7 H-14" fill="none" stroke={pulseColour} strokeWidth="1.9" strokeLinecap="round"/>
                        <path d="M0 0 L-11 -7 L-11 7 Z" fill={pulseColour}/>
                      </g>
                    : relationshipType==="successor"
                      ? <g data-testid="manufacturing-edge-arrowhead-successor">
                          <path d="M0 0 L-13 -9 L-13 9 Z" fill={pulseColour}/>
                          <path d="M-17 -9 V9" stroke={pulseColour} strokeWidth="2" strokeLinecap="round"/>
                        </g>
                      : <path data-testid="manufacturing-edge-arrowhead-main" d="M0 0 L-12 -8 L-12 8 Z" fill={pulseColour}/>;
  return <g>
    <BaseEdge id={props.id} path={path} markerStart={props.markerStart} style={props.style}
      interactionWidth={props.interactionWidth??22} label={props.label} labelX={labelX} labelY={labelY}
      labelStyle={props.labelStyle} labelShowBg={props.labelShowBg} labelBgStyle={props.labelBgStyle}
      labelBgPadding={props.labelBgPadding} labelBgBorderRadius={props.labelBgBorderRadius}/>
    <g data-testid="manufacturing-edge-arrowhead" data-relationship={relationshipType}
      aria-hidden="true" transform={`translate(${props.targetX} ${props.targetY}) rotate(${rotation})`}>
      {marker}
    </g>
    {props.data?.flowMotion&&<circle className="ax-manufacturing-edge-pulse" r="3.7" fill={pulseColour}>
      <animateMotion dur="2.2s" repeatCount="indefinite" path={path}/>
    </circle>}
  </g>;
}
