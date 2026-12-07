import { Handle, Position } from "@xyflow/react";
import type { CSSProperties } from "react";

type Port = {id:string;type:"source"|"target";position:"left"|"right"|"top"|"bottom";offset:number};
type Props = {ports?:Port[];transport?:boolean};

const SIDES = {
  left:Position.Left,
  right:Position.Right,
  top:Position.Top,
  bottom:Position.Bottom
} as const;

/** Renders one separately positioned handle for every saved graph edge. */
export function ManufacturingGraphPorts({ports=[],transport=false}:Props) {
  const fallback:Port[] = [
    ...(["left","right","top","bottom"] as const).flatMap(position=>[
      {id:"source-"+position,type:"source" as const,position,offset:50},
      {id:"target-"+position,type:"target" as const,position,offset:50}
    ]),
    ...(transport?[
      {id:"source-right-transport",type:"source" as const,position:"right" as const,offset:84},
      {id:"target-left-transport",type:"target" as const,position:"left" as const,offset:84}
    ]:[])
  ];
  return <>
    {fallback.map(port=><Handle key={"fallback-"+port.id} id={port.id} type={port.type} position={SIDES[port.position]}
      style={{"--rf-port-offset":port.offset+"%"} as CSSProperties}/>)}
    {ports.map(port=><Handle key={port.id} id={port.id} type={port.type} position={SIDES[port.position]}
      style={{"--rf-port-offset":port.offset+"%"} as CSSProperties}/>)}
  </>;
}
