import type { ReactNode } from "react";

type MaterialShapeDiagramProps={shape:string;unit?:"mm"|"inch"};
type KeyItem={mark:string;label:string};
const SHAPE_KEYS:Record<string,KeyItem[]>={
 "Round bar":[{mark:"D",label:"Diameter"},{mark:"L",label:"Stock length"}],
 "Square bar":[{mark:"A",label:"Side width"},{mark:"L",label:"Stock length"}],
 "Hexagonal bar":[{mark:"AF",label:"Across flats"},{mark:"L",label:"Stock length"}],
 "Flat bar":[{mark:"B",label:"Width"},{mark:"T",label:"Thickness"},{mark:"L",label:"Length"}],
 "Sheet":[{mark:"W",label:"Width"},{mark:"L",label:"Length"},{mark:"T",label:"Thickness"}],
 "Plate":[{mark:"W",label:"Width"},{mark:"L",label:"Length"},{mark:"T",label:"Thickness"}],
 "Coil":[{mark:"W",label:"Coil width"},{mark:"OD",label:"Outside diameter"},{mark:"ID",label:"Inside diameter"},{mark:"T",label:"Thickness"}],
 "Pipe":[{mark:"OD",label:"Outside diameter"},{mark:"ID",label:"Inside diameter"},{mark:"L",label:"Length"}],
 "Round tube":[{mark:"OD",label:"Outside diameter"},{mark:"ID",label:"Inside diameter"},{mark:"L",label:"Length"}],
 "Square tube":[{mark:"A",label:"Outside side"},{mark:"T",label:"Wall thickness"},{mark:"L",label:"Length"}],
 "Rectangular tube":[{mark:"B",label:"Outer width"},{mark:"H",label:"Outer height"},{mark:"T",label:"Wall thickness"},{mark:"L",label:"Length"}],
 "Angle":[{mark:"A",label:"Vertical leg"},{mark:"B",label:"Horizontal leg"},{mark:"T",label:"Thickness"},{mark:"L",label:"Length"}],
 "Channel":[{mark:"A",label:"Overall height"},{mark:"B",label:"Flange width"},{mark:"T",label:"Web thickness"},{mark:"S",label:"Flange thickness"},{mark:"L",label:"Length"}],
 "I-beam / H-beam":[{mark:"A",label:"Overall height"},{mark:"B",label:"Flange width"},{mark:"T",label:"Web thickness"},{mark:"S",label:"Flange thickness"},{mark:"L",label:"Length"}],
 "T-section":[{mark:"A",label:"Overall height"},{mark:"B",label:"Flange width"},{mark:"T",label:"Web thickness"},{mark:"S",label:"Flange thickness"},{mark:"L",label:"Length"}],
 "Wire":[{mark:"D",label:"Diameter"},{mark:"L",label:"Length"}],
 "Wire rod":[{mark:"D",label:"Diameter"},{mark:"L",label:"Length"}],
 "Billet":[{mark:"B",label:"Width"},{mark:"H",label:"Height"},{mark:"L",label:"Length"}],
 "Bloom":[{mark:"B",label:"Width"},{mark:"H",label:"Height"},{mark:"L",label:"Length"}],
 "Slab":[{mark:"B",label:"Width"},{mark:"T",label:"Thickness"},{mark:"L",label:"Length"}],
 "Casting":[{mark:"B",label:"Overall width"},{mark:"H",label:"Overall height"},{mark:"T",label:"Section thickness"},{mark:"L",label:"Length / depth"}],
 "Forging":[{mark:"B",label:"Overall width"},{mark:"H",label:"Overall height"},{mark:"T",label:"Section thickness"},{mark:"L",label:"Length / depth"}],
 "Perforated sheet":[{mark:"W",label:"Width"},{mark:"L",label:"Length"},{mark:"T",label:"Thickness"}],
 "Chequered plate":[{mark:"W",label:"Width"},{mark:"L",label:"Length"},{mark:"T",label:"Base thickness"}],
 "Expanded metal / mesh":[{mark:"W",label:"Width"},{mark:"L",label:"Length"},{mark:"T",label:"Strand thickness"}],
 "Custom profile":[{mark:"A",label:"Profile dimensions"},{mark:"L",label:"Length"}],
 "Cut blank":[{mark:"B",label:"Width"},{mark:"H",label:"Height"},{mark:"T",label:"Thickness"},{mark:"L",label:"Length"}],
 "Other":[{mark:"B",label:"Width"},{mark:"H",label:"Height"},{mark:"T",label:"Thickness"},{mark:"L",label:"Length"}]
};
const ShapeDrawing=({shape}:{shape:string})=>{
 const ring=(cx:number,cy:number,r:number,inner:number):ReactNode=><path d={`M ${cx-r} ${cy} a ${r} ${r} 0 1 0 ${2*r} 0 a ${r} ${r} 0 1 0 -${2*r} 0 M ${cx-inner} ${cy} a ${inner} ${inner} 0 1 1 ${2*inner} 0 a ${inner} ${inner} 0 1 1 -${2*inner} 0`} fill="url(#material-shape-hatch)" fillRule="evenodd" stroke="currentColor" strokeWidth="2.2"/>;
 const rect=(x:number,y:number,w:number,h:number):ReactNode=><rect x={x} y={y} width={w} height={h} fill="url(#material-shape-hatch)" stroke="currentColor" strokeWidth="2.2"/>;
 const dim=(x1:number,y1:number,x2:number,y2:number,label:string,tx:number,ty:number):ReactNode=><g className="material-shape-dimension"><line x1={x1} y1={y1} x2={x2} y2={y2} markerStart="url(#material-shape-arrow)" markerEnd="url(#material-shape-arrow)"/><text x={tx} y={ty}>{label}</text></g>;
 if(shape==="Round bar"||shape==="Wire"||shape==="Wire rod"||shape==="Pipe"||shape==="Round tube"||shape==="Coil"){
  const isHollow=["Pipe","Round tube","Coil"].includes(shape);
  const isCoil=shape==="Coil";
  return <g>
   {isCoil?<>{ring(258,124,78,35)}<path d="M340 56 H470 V192 H340" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".35"/>{dim(258,37,258,211,"OD",300,43)}{dim(258,89,258,159,"ID",300,119)}{dim(180,124,223,124,"T",199,112)}{dim(365,217,505,217,"W",430,209)}</>:isHollow?ring(258,124,83,42):<circle cx="258" cy="124" r="82" fill="url(#material-shape-hatch)" stroke="currentColor" strokeWidth="2.2"/>}
   {!isCoil&&dim(350,42,350,206,isHollow?"OD":"D",374,128)}
   {isHollow&&!isCoil&&dim(218,124,300,124,"ID",258,113)}
   {dim(405,72,500,72,"L",455,60)}
   <text x="475" y="235" className="material-shape-diagram-note">Cross-section</text>
  </g>;
 }
 if(shape==="Hexagonal bar")return <g><path d="M258 42 L330 83 L330 165 L258 206 L186 165 L186 83 Z" fill="url(#material-shape-hatch)" stroke="currentColor" strokeWidth="2.2"/>{dim(186,225,330,225,"AF",258,216)}{dim(370,42,370,206,"L",392,128)}</g>;
 if(shape==="Square bar"||shape==="Square tube"||shape==="Rectangular tube"){
  const outerW=shape==="Rectangular tube"?196:160,outerH=shape==="Rectangular tube"?122:160,x=258-outerW/2,y=124-outerH/2;
  return <g>{rect(x,y,outerW,outerH)}{shape!=="Square bar"&&<rect x={x+25} y={y+25} width={outerW-50} height={outerH-50} fill="var(--ax-theme-panel,#202b35)" stroke="currentColor" strokeWidth="1.5"/>}{dim(x,y-18,x+outerW,y-18,shape==="Rectangular tube"?"B":"A",258,y-27)}{dim(x+outerW+24,y,x+outerW+24,y+outerH,"H",x+outerW+39,127)}{shape!=="Square bar"&&dim(x,y+outerH+24,x+25,y+outerH+24,"T",x+12,y+outerH+43)}{dim(420,48,510,48,"L",465,37)}</g>;
 }
 if(["I-beam / H-beam","Channel","T-section","Angle"].includes(shape)){
  let path="";
  if(shape==="I-beam / H-beam")path="M178 38 H398 V76 H309 V172 H398 V210 H178 V172 H267 V76 H178 Z";
  if(shape==="Channel")path="M208 38 H410 V76 H248 V172 H410 V210 H208 Z";
  if(shape==="T-section")path="M160 38 H405 V76 H302 V210 H263 V76 H160 Z";
  if(shape==="Angle")path="M198 38 H244 V164 H414 V210 H198 Z";
  return <g><path d={path} fill="url(#material-shape-hatch)" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round"/>
   {dim(445,38,445,210,"A",463,128)}
   {dim(178,232,398,232,"B",288,223)}
   {dim(shape==="Angle"?198:shape==="Channel"?208:267,shape==="Angle"?198:shape==="Channel"?248:309,shape==="Angle"?244:shape==="Channel"?248:309,shape==="Angle"?80:125,"T",shape==="Angle"?221:shape==="Channel"?228:288,shape==="Angle"?70:115)}
   {dim(425,38,425,76,"S",437,62)}
   {dim(465,82,530,82,"L",496,70)}
  </g>;
 }
 if(["Sheet","Plate","Slab","Perforated sheet","Chequered plate","Expanded metal / mesh","Cut blank","Billet","Bloom","Casting","Forging","Custom profile","Flat bar"].includes(shape)){
  const x=165,y=48,w=210,h=150;
  return <g><path d={shape==="Angle"?"":""}/>
   {shape==="Custom profile"?<path d="M165 48 H245 V92 H290 V65 H375 V198 H165 Z" fill="url(#material-shape-hatch)" stroke="currentColor" strokeWidth="2.2"/>:rect(x,y,w,h)}
   {shape==="Perforated sheet"&&Array.from({length:5},(_,i)=>Array.from({length:7},(_,j)=><circle key={i+"-"+j} cx={185+j*28} cy={68+i*28} r="5" fill="var(--ax-theme-panel,#202b35)" stroke="currentColor" strokeWidth="1"/>))}
   {shape==="Chequered plate"&&Array.from({length:6},(_,i)=><path key={i} d={`M ${180+i*32} 48 l12 12 h-12 Z`} fill="currentColor" opacity=".25"/>)}
   {shape==="Expanded metal / mesh"&&<path d="M175 60 l190 125 M175 100 l140 98 M220 48 l155 105 M175 180 l190 -125 M220 198 l155 -105" fill="none" stroke="currentColor" strokeWidth="1.5"/>}
   {dim(x,y-18,x+w,y-18,"B / W",270,y-28)}{dim(x+w+24,y,x+w+24,y+h,"H / L",414,126)}{dim(x,y+h+24,x+42,y+h+24,"T",185,y+h+43)}{dim(430,52,515,52,"L",473,41)}
  </g>;
 }
 return <g>{rect(170,50,190,145)}{dim(170,32,360,32,"B",265,23)}{dim(385,50,385,195,"H",401,126)}{dim(170,218,220,218,"T",195,210)}{dim(430,52,510,52,"L",470,41)}</g>;
};
export default function MaterialShapeDiagram({shape,unit="mm"}:MaterialShapeDiagramProps){
 const dimensions=SHAPE_KEYS[shape]||SHAPE_KEYS.Other;
 return <section className="material-shape-diagram" aria-label={shape+" dimension reference diagram"}>
  <header className="material-shape-diagram-heading"><div><strong>{shape} · Dimension reference</strong><small>Use the letters in the drawing to identify each measurement below.</small></div><span>SCHEMATIC</span></header>
  <div className="material-shape-diagram-canvas">
   <svg viewBox="0 0 560 255" role="img" aria-label={shape+" cross-section with dimension arrows"}>
    <defs>
     <pattern id="material-shape-hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><rect width="10" height="10" fill="var(--ax-theme-accent-soft,rgba(23,164,197,.15))"/><path d="M0 0 V10" stroke="var(--ax-theme-accent,#22a8ca)" strokeWidth="4"/></pattern>
     <marker id="material-shape-arrow" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto-start-reverse"><path d="M0 0 L6 3 L0 6 Z" fill="currentColor"/></marker>
    </defs>
    <g className="material-shape-diagram-drawing"><ShapeDrawing shape={shape}/></g>
   </svg>
  </div>
  <div className="material-shape-dimension-key">
   {dimensions.map(item=><span key={item.mark}><b>{item.mark}</b><span>{item.label}</span></span>)}
  </div>
  <small className="material-shape-diagram-footnote">Reference sketch only · dimensions are entered in {unit==="inch"?"inches":"millimetres"} ({unit}); confirm stock tolerances with the supplier.</small>
 </section>;
}
