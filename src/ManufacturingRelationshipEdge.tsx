import { BaseEdge, EdgeLabelRenderer, getBezierPath, getSmoothStepPath, Position, useViewport } from "@xyflow/react";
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
  motionArrow?:boolean;
  denseMarkers?:boolean;
  selected?:boolean;
  suppressDenseMarkers?:boolean;
  routingLaneIndex?:number;
  sequenceOnly?:boolean;
};

type ManufacturingRelationshipEdgeModel = Edge<ManufacturingRelationshipData,"manufacturing">;

/**
 * Shared manufacturing connector.
 * React Flow owns the SVG path and native endpoint arrowhead; the semantic
 * relationship glyph remains in EdgeLabelRenderer as a separate path overlay.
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
  const requestedStroke=typeof props.style?.stroke==="string"?props.style.stroke.trim():"";
  const normalizedStroke=requestedStroke.toLowerCase().replace(/\s+/g,"");
  const invisibleStroke=!requestedStroke||["none","transparent","rgba(0,0,0,0)","#0000","#00000000"].includes(normalizedStroke)||
    /rgba\([^)]*,0(?:\.0+)?\)$/.test(normalizedStroke);
  const pulseColour=invisibleStroke?connector.color:requestedStroke;
  // An arrow approaches the receiving handle from outside the card:
  // Left means travel right; Right means travel left; Top means travel down;
  // Bottom means travel up. Keeping this tangent correct also keeps the
  // offset triangle in the visible inter-card gap instead of under the node.
  const arrowAngle=props.targetPosition===Position.Left?0:
    props.targetPosition===Position.Right?Math.PI:
    props.targetPosition===Position.Top?Math.PI/2:
    props.targetPosition===Position.Bottom?-Math.PI/2:0;
  const arrowLength=11*screenScale;
  const arrowHalfWidth=5.5*screenScale;
  // Keep the complete triangle in the open gap before the receiving card.
  // The old tip sat exactly on the target handle and could be covered by the node layer.
  const arrowTipOffset=24*screenScale;
  const arrowTipX=props.targetX-Math.cos(arrowAngle)*arrowTipOffset;
  const arrowTipY=props.targetY-Math.sin(arrowAngle)*arrowTipOffset;
  const arrowBaseX=arrowTipX-Math.cos(arrowAngle)*arrowLength;
  const arrowBaseY=arrowTipY-Math.sin(arrowAngle)*arrowLength;
  const arrowCenterX=arrowTipX-Math.cos(arrowAngle)*arrowLength/2;
  const arrowCenterY=arrowTipY-Math.sin(arrowAngle)*arrowLength/2;
  const arrowPerpendicularX=-Math.sin(arrowAngle)*arrowHalfWidth;
  const arrowPerpendicularY=Math.cos(arrowAngle)*arrowHalfWidth;
  const arrowheadPath=`M ${arrowTipX} ${arrowTipY} L ${arrowBaseX+arrowPerpendicularX} ${arrowBaseY+arrowPerpendicularY} L ${arrowBaseX-arrowPerpendicularX} ${arrowBaseY-arrowPerpendicularY} Z`;
  const requestedStrokeWidth=Number(props.style?.strokeWidth);
  const edgeStrokeWidth=Math.max(2.5,Number.isFinite(requestedStrokeWidth)?requestedStrokeWidth:2.8);
  // Render the connector path again inside React Flow's transformed HTML edge
  // layer. This avoids browser/WebView clipping of the per-edge SVG viewport
  // while keeping the path in the same graph coordinate system as its nodes.
  const edgeViewPadding=48;
  const edgeCoordinates=(path.match(/-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi)||[]).map(Number);
  const edgeXs:number[]=[];
  const edgeYs:number[]=[];
  for(let index=0;index+1<edgeCoordinates.length;index+=2){
    edgeXs.push(edgeCoordinates[index]);
    edgeYs.push(edgeCoordinates[index+1]);
  }
  const edgeMinX=edgeXs.length?Math.min(...edgeXs):Math.min(props.sourceX,props.targetX);
  const edgeMaxX=edgeXs.length?Math.max(...edgeXs):Math.max(props.sourceX,props.targetX);
  const edgeMinY=edgeYs.length?Math.min(...edgeYs):Math.min(props.sourceY,props.targetY);
  const edgeMaxY=edgeYs.length?Math.max(...edgeYs):Math.max(props.sourceY,props.targetY);
  const edgeViewLeft=edgeMinX-edgeViewPadding;
  const edgeViewTop=edgeMinY-edgeViewPadding;
  const edgeViewWidth=Math.max(1,edgeMaxX-edgeMinX+edgeViewPadding*2);
  const edgeViewHeight=Math.max(1,edgeMaxY-edgeMinY+edgeViewPadding*2);
  const edgeViewBox=`${edgeViewLeft} ${edgeViewTop} ${edgeViewWidth} ${edgeViewHeight}`;
  const edgeDashArray=typeof props.style?.strokeDasharray==="string"?props.style.strokeDasharray:undefined;
  const denseMarkers=Boolean(props.data?.denseMarkers);
  // Dense graphs suppress repetitive main-route glyphs but retain compact
  // semantic markers for alternate, rework, material and other typed links.
  const showSemanticMarker=!denseMarkers||relationshipType!=="main";
  const renderSemanticMarker=showSemanticMarker&&(!props.data?.suppressDenseMarkers||Boolean(props.data?.selected));
  const markerSize=(denseMarkers?13:22)*screenScale;
  const markerFontSize=(denseMarkers?7.5:12)*screenScale;
  // React Flow 13 can isolate individual edges in separate SVG viewports.
  // Draw the directional arrowhead in the same edge group as its path so it
  // cannot lose a fragment reference when SVGs are independently mounted.
  // This is more reliable than positioning an HTML triangle over the canvas.
  return <g data-testid="manufacturing-edge-arrowhead" data-relationship={relationshipType}
    data-sequence-only={String(Boolean(props.data?.sequenceOnly))}
    data-edge-id={props.id} data-source={props.source} data-target={props.target}>
    {props.data?.sequenceOnly&&<title>Saved operation sequence only; no explicit route relationship is recorded.</title>}
    <BaseEdge id={props.id} path={path} markerStart={props.markerStart}
      style={{...props.style,stroke:pulseColour,strokeWidth:edgeStrokeWidth,strokeOpacity:1,opacity:1,fill:"none",vectorEffect:"non-scaling-stroke"}}
      interactionWidth={props.interactionWidth??22} label={props.label} labelX={labelX} labelY={labelY}
      labelStyle={props.labelStyle} labelShowBg={props.labelShowBg} labelBgStyle={props.labelBgStyle}
      labelBgPadding={props.labelBgPadding} labelBgBorderRadius={props.labelBgBorderRadius}/>
    <path data-testid="manufacturing-edge-arrowhead-shape" data-edge-id={props.id}
      data-target-position={props.targetPosition} data-arrow-angle={String(arrowAngle)} d={arrowheadPath}
      fill={pulseColour} stroke="none" pointerEvents="none" aria-hidden="true"/>
    <EdgeLabelRenderer>
      <div data-testid="manufacturing-edge-connector-overlay" className="manufacturing-edge-connector-overlay nodrag nopan"
        data-edge-id={props.id} aria-hidden="true"
        style={{position:"absolute",left:edgeViewLeft,top:edgeViewTop,width:edgeViewWidth,height:edgeViewHeight,
          overflow:"visible",pointerEvents:"none",zIndex:0}}>
        <svg data-testid="manufacturing-edge-visible-connector-canvas"
          width={edgeViewWidth} height={edgeViewHeight} viewBox={edgeViewBox}
          preserveAspectRatio="none" aria-hidden="true"
          style={{display:"block",width:"100%",height:"100%",overflow:"visible",pointerEvents:"none"}}>
          <path data-testid="manufacturing-edge-visible-connector-underlay" data-edge-id={props.id}
            d={path} fill="none" stroke="#06131c" strokeWidth={edgeStrokeWidth+4}
            strokeDasharray={edgeDashArray} strokeLinecap="round" strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"/>
          <path data-testid="manufacturing-edge-visible-connector" data-edge-id={props.id}
            d={path} fill="none" stroke={pulseColour} strokeWidth={edgeStrokeWidth}
            strokeDasharray={edgeDashArray} strokeLinecap="round" strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"/>
        </svg>
      </div>
      <div data-testid="manufacturing-edge-direction-arrow" className="manufacturing-edge-direction-arrow nodrag nopan"
        data-edge-id={props.id} data-target-zone-id={props.target} data-target-position={props.targetPosition}
        data-arrow-angle={String(arrowAngle)} aria-hidden="true"
        style={{
          position:"absolute",left:arrowCenterX,top:arrowCenterY,
          width:arrowLength,height:arrowLength,
          transform:`translate(-50%,-50%) rotate(${arrowAngle*180/Math.PI}deg)`,
          transformOrigin:"50% 50%",
          background:pulseColour,
          clipPath:"polygon(0 0,100% 50%,0 100%)",
          WebkitClipPath:"polygon(0 0,100% 50%,0 100%)",
          filter:"drop-shadow(0 0 1px rgba(235,250,255,.88)) drop-shadow(0 1px 2px rgba(0,0,0,.9))",
          opacity:1,pointerEvents:"none",zIndex:4
        }}/>
      {renderSemanticMarker&&<div data-testid="manufacturing-edge-marker" className="manufacturing-edge-marker-html nodrag nopan"
        data-relationship={relationshipType} data-symbol={connector.symbol}
        style={{
          position:"absolute",left:0,top:0,width:markerSize,height:markerSize,
          transform:`translate(-50%,-50%) translate(${labelX}px,${labelY}px)`,
          borderColor:pulseColour,color:pulseColour,fontSize:markerFontSize,pointerEvents:"none"
        }}>
        <span data-testid="manufacturing-edge-relationship-glyph">{connector.symbol}</span>
      </div>}
    </EdgeLabelRenderer>
    {props.data?.flowMotion&&props.data?.motionArrow&&<path
      className="ax-manufacturing-edge-flow-arrow" data-testid="manufacturing-edge-flow-arrow"
      d="M -6 -4 L 5 0 L -6 4 Z" fill={pulseColour}
      stroke="#0a1720" strokeWidth=".7" strokeLinejoin="round" pointerEvents="none">
      <animateMotion dur="2.2s" repeatCount="indefinite" path={path} rotate="auto"/>
    </path>}
    {props.data?.flowMotion&&!props.data?.motionArrow&&<circle className="ax-manufacturing-edge-pulse" r="3.7" fill={pulseColour}>
      <animateMotion dur="2.2s" repeatCount="indefinite" path={path}/>
    </circle>}
  </g>;
}