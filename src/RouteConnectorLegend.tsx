import { Boxes, Truck } from "lucide-react";
import { RELATIONSHIP_CONNECTOR_DEFINITIONS } from "./routeRelationshipStyles.mjs";

const CONNECTORS = RELATIONSHIP_CONNECTOR_DEFINITIONS;

export function RouteConnectorLegend({compact=false}:{compact?:boolean}={}) {
  return <div className={"route-connector-legend"+(compact?" is-compact":"")} aria-label="Complete 23-type manufacturing connector legend">
    {CONNECTORS.map(({id,label,description})=><span key={id} className={"route-connector-legend-item route-flow-curve-"+id} title={description}>
      <i className={"route-legend-line route-legend-"+id} aria-hidden="true"/>
      <i className={"route-legend-arrow-marker route-legend-arrow-"+id} aria-hidden="true"/>
      {id==="material"?<Boxes size={12} aria-hidden="true"/>:id==="transport"?<Truck size={12} aria-hidden="true"/>:null}
      <b>{label}</b>
    </span>)}
  </div>;
}
