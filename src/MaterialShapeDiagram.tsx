import type { ReactNode } from "react";

export type MaterialDimensionKey = { mark: string; label: string };
export const MATERIAL_SHAPE_DIAGRAM_KEYS: Record<string, MaterialDimensionKey[]> = {
  "Round bar": [{ mark: "D", label: "Diameter" }, { mark: "L", label: "Length" }],
  "Square bar": [{ mark: "A", label: "Side width" }, { mark: "L", label: "Length" }],
  "Hexagonal bar": [{ mark: "AF", label: "Across flats" }, { mark: "L", label: "Length" }],
  "Flat bar": [{ mark: "B", label: "Width" }, { mark: "T", label: "Thickness" }, { mark: "L", label: "Length" }],
  "Sheet": [{ mark: "W", label: "Width" }, { mark: "L", label: "Length" }, { mark: "T", label: "Thickness" }],
  "Plate": [{ mark: "W", label: "Width" }, { mark: "L", label: "Length" }, { mark: "T", label: "Thickness" }],
  "Coil": [{ mark: "OD", label: "Outside diameter" }, { mark: "ID", label: "Inside diameter" }, { mark: "W", label: "Coil width" }, { mark: "T", label: "Strip thickness" }],
  "Pipe": [{ mark: "OD", label: "Outside diameter" }, { mark: "ID", label: "Inside diameter" }, { mark: "L", label: "Length" }],
  "Round tube": [{ mark: "OD", label: "Outside diameter" }, { mark: "ID", label: "Inside diameter" }, { mark: "L", label: "Length" }],
  "Square tube": [{ mark: "A", label: "Outside side" }, { mark: "T", label: "Wall thickness" }, { mark: "L", label: "Length" }],
  "Rectangular tube": [{ mark: "B", label: "Outer width" }, { mark: "H", label: "Outer height" }, { mark: "T", label: "Wall thickness" }, { mark: "L", label: "Length" }],
  "Angle": [{ mark: "A", label: "Vertical leg" }, { mark: "B", label: "Horizontal leg" }, { mark: "T", label: "Thickness" }, { mark: "L", label: "Length" }],
  "Channel": [{ mark: "A", label: "Overall height" }, { mark: "B", label: "Flange width" }, { mark: "T", label: "Web thickness" }, { mark: "S", label: "Flange thickness" }, { mark: "L", label: "Length" }],
  "I-beam / H-beam": [{ mark: "A", label: "Overall height" }, { mark: "B", label: "Flange width" }, { mark: "T", label: "Web thickness" }, { mark: "S", label: "Flange thickness" }, { mark: "L", label: "Length" }],
  "T-section": [{ mark: "A", label: "Overall height" }, { mark: "B", label: "Flange width" }, { mark: "T", label: "Web thickness" }, { mark: "S", label: "Flange thickness" }, { mark: "L", label: "Length" }],
  "Wire": [{ mark: "D", label: "Diameter" }, { mark: "L", label: "Length" }],
  "Wire rod": [{ mark: "D", label: "Diameter" }, { mark: "L", label: "Length" }],
  "Billet": [{ mark: "B", label: "Width" }, { mark: "H", label: "Height" }, { mark: "L", label: "Length" }],
  "Bloom": [{ mark: "B", label: "Width" }, { mark: "H", label: "Height" }, { mark: "L", label: "Length" }],
  "Slab": [{ mark: "B", label: "Width" }, { mark: "T", label: "Thickness" }, { mark: "L", label: "Length" }],
  "Casting": [{ mark: "B", label: "Overall envelope width" }, { mark: "H", label: "Overall envelope height" }, { mark: "T", label: "Section thickness" }, { mark: "L", label: "Length / depth" }],
  "Forging": [{ mark: "B", label: "Overall envelope width" }, { mark: "H", label: "Overall envelope height" }, { mark: "T", label: "Section thickness" }, { mark: "L", label: "Length / depth" }],
  "Perforated sheet": [{ mark: "W", label: "Width" }, { mark: "L", label: "Length" }, { mark: "T", label: "Thickness" }],
  "Chequered plate": [{ mark: "W", label: "Width" }, { mark: "L", label: "Length" }, { mark: "T", label: "Base thickness" }],
  "Expanded metal / mesh": [{ mark: "W", label: "Width" }, { mark: "L", label: "Length" }, { mark: "T", label: "Strand thickness" }],
  "Custom profile": [{ mark: "B", label: "Envelope width" }, { mark: "H", label: "Envelope height" }, { mark: "T", label: "Reference section thickness" }, { mark: "L", label: "Stock length" }],
  "Cut blank": [{ mark: "B", label: "Blank width" }, { mark: "L", label: "Blank length" }, { mark: "T", label: "Blank thickness" }],
  "Other": [{ mark: "B", label: "Envelope width" }, { mark: "H", label: "Envelope height" }, { mark: "T", label: "Section depth / thickness" }, { mark: "L", label: "Stock length" }]
};

type Props = { shape: string; unit?: "mm" | "inch" };
type DimProps = { x1: number; y1: number; x2: number; y2: number; label: string; tx: number; ty: number };
const Dim = ({ x1, y1, x2, y2, label, tx, ty }: DimProps) => (
  <g className="material-shape-dimension">
    <line x1={x1} y1={y1} x2={x2} y2={y2} markerStart="url(#material-shape-arrow)" markerEnd="url(#material-shape-arrow)" />
    <text x={tx} y={ty}>{label}</text>
  </g>
);
const Witness = ({ x1, y1, x2, y2 }: { x1:number; y1:number; x2:number; y2:number }) =>
  <line className="material-shape-witness" x1={x1} y1={y1} x2={x2} y2={y2} />;
const Rect = ({ x, y, w, h, className = "" }: { x:number; y:number; w:number; h:number; className?:string }) =>
  <rect className={className} x={x} y={y} width={w} height={h} fill="url(#material-shape-hatch)" stroke="currentColor" strokeWidth="2.2" />;

function LengthElevation({ title = "LONGITUDINAL VIEW", kind = "solid" }: { title?:string; kind?: "solid"|"tube"|"beam"|"sheet"|"coil"|"angle" }) {
  return <g className="material-shape-length-view">
    <text x="440" y="73" className="material-shape-view-title">{title}</text>
    {kind === "coil" ? <>
      <Rect x={360} y={112} w={160} h={58} />
      <path d="M365 120 H515 M365 130 H515 M365 140 H515 M365 150 H515 M365 160 H515" className="material-shape-detail-lines" />
      <Dim x1={360} y1={204} x2={520} y2={204} label="W" tx={440} ty={195}/>
      <Witness x1={360} y1={172} x2={360} y2={210}/><Witness x1={520} y1={172} x2={520} y2={210}/>
    </> : kind === "sheet" ? <>
      <Rect x={375} y={125} w={135} h={12}/>
      <Dim x1={375} y1={184} x2={510} y2={184} label="T" tx={442} ty={175}/>
      <Witness x1={375} y1={137} x2={375} y2={190}/><Witness x1={510} y1={137} x2={510} y2={190}/>
    </> : kind === "beam" ? <>
      <Rect x={360} y={115} w={160} h={58}/>
      <rect x="360" y="115" width="160" height="10" fill="currentColor" opacity=".18"/>
      <rect x="360" y="163" width="160" height="10" fill="currentColor" opacity=".18"/>
      <Dim x1={360} y1={208} x2={520} y2={208} label="L" tx={440} ty={199}/>
      <Witness x1={360} y1={174} x2={360} y2={214}/><Witness x1={520} y1={174} x2={520} y2={214}/>
    </> : kind === "tube" ? <>
      <Rect x={360} y={119} w={160} h={50}/>
      <line x1="360" y1="132" x2="520" y2="132" className="material-shape-detail-lines"/>
      <line x1="360" y1="156" x2="520" y2="156" className="material-shape-detail-lines"/>
      <Dim x1={360} y1={208} x2={520} y2={208} label="L" tx={440} ty={199}/>
      <Witness x1={360} y1={170} x2={360} y2={214}/><Witness x1={520} y1={170} x2={520} y2={214}/>
    </> : kind === "angle" ? <>
      <Rect x={360} y={125} w={160} h={42}/>
      <line x1="360" y1="125" x2="520" y2="125" className="material-shape-detail-lines"/>
      <Dim x1={360} y1={208} x2={520} y2={208} label="L" tx={440} ty={199}/>
      <Witness x1={360} y1={169} x2={360} y2={214}/><Witness x1={520} y1={169} x2={520} y2={214}/>
    </> : <>
      <Rect x={360} y={124} w={160} h={45}/>
      <Dim x1={360} y1={208} x2={520} y2={208} label="L" tx={440} ty={199}/>
      <Witness x1={360} y1={171} x2={360} y2={214}/><Witness x1={520} y1={171} x2={520} y2={214}/>
    </>}
  </g>;
}

function ShapeDrawing({ shape }: { shape:string }): ReactNode {
  // Round solid sections: diameter is read through the centre; length is a separate elevation.
  if (["Round bar","Wire","Wire rod"].includes(shape)) return <g>
    <circle cx="160" cy="150" r="66" fill="url(#material-shape-hatch)" stroke="currentColor" strokeWidth="2.2"/>
    <Dim x1={94} y1={150} x2={226} y2={150} label="D" tx={160} ty={138}/>
    <Witness x1={94} y1={150} x2={94} y2={225}/><Witness x1={226} y1={150} x2={226} y2={225}/>
    <LengthElevation />
    <text x="160" y="245" className="material-shape-diagram-note">END VIEW</text>
  </g>;

  if (shape === "Square bar") return <g>
    <Rect x={94} y={84} w={132} h={132}/>
    <Dim x1={94} y1={62} x2={226} y2={62} label="A" tx={160} ty={52}/>
    <Witness x1={94} y1={62} x2={94} y2={84}/><Witness x1={226} y1={62} x2={226} y2={84}/>
    <LengthElevation />
    <text x="160" y="245" className="material-shape-diagram-note">END VIEW (A × A)</text>
  </g>;

  if (shape === "Hexagonal bar") return <g>
    <path d="M160 76 L218 110 L218 190 L160 224 L102 190 L102 110 Z" fill="url(#material-shape-hatch)" stroke="currentColor" strokeWidth="2.2"/>
    {/* The two vertical faces are the parallel flats; AF is the horizontal distance between them. */}
    <Dim x1={102} y1={246} x2={218} y2={246} label="AF" tx={160} ty={236}/>
    <Witness x1={102} y1={150} x2={102} y2={252}/><Witness x1={218} y1={150} x2={218} y2={252}/>
    <LengthElevation />
    <text x="160" y="276" className="material-shape-diagram-note">HEX END VIEW · AF = PARALLEL-FLAT DISTANCE</text>
  </g>;

  if (shape === "Flat bar") return <g>
    <Rect x={76} y={125} w={168} h={48}/>
    <Dim x1={76} y1={101} x2={244} y2={101} label="B" tx={160} ty={91}/>
    <Witness x1={76} y1={101} x2={76} y2={125}/><Witness x1={244} y1={101} x2={244} y2={125}/>
    <Dim x1={267} y1={125} x2={267} y2={173} label="T" tx={281} ty={153}/>
    <Witness x1={244} y1={125} x2={272} y2={125}/><Witness x1={244} y1={173} x2={272} y2={173}/>
    <LengthElevation />
    <text x="160" y="245" className="material-shape-diagram-note">END VIEW</text>
  </g>;

  if (["Sheet","Plate","Perforated sheet","Chequered plate","Expanded metal / mesh"].includes(shape)) {
    const isPlate = shape === "Plate" || shape === "Chequered plate";
    return <g>
      <text x="160" y="61" className="material-shape-view-title">PLAN VIEW</text>
      <Rect x={72} y={83} w={178} h={126}/>
      {shape === "Perforated sheet" && Array.from({length:4},(_,i)=>Array.from({length:6},(_,j)=><circle key={i+"-"+j} cx={88+j*29} cy={99+i*28} r="4.5" fill="var(--ax-theme-panel,#18232d)" stroke="currentColor" strokeWidth="1"/>))}
      {shape === "Chequered plate" && Array.from({length:5},(_,i)=><g key={i} fill="currentColor" opacity=".28"><path d={`M ${82+i*34} 95 l12 -8 12 8 -12 8 Z`}/><path d={`M ${82+i*34} 135 l12 -8 12 8 -12 8 Z`}/><path d={`M ${82+i*34} 175 l12 -8 12 8 -12 8 Z`}/></g>)}
      {shape === "Expanded metal / mesh" && <path d="M78 112 L104 88 L130 112 L156 88 L182 112 L208 88 L244 120 M78 160 L104 136 L130 160 L156 136 L182 160 L208 136 L244 168 M78 208 L104 184 L130 208 L156 184 L182 208 L208 184 L244 216 M78 112 L78 160 L104 184 L104 136 L130 112 L130 160 L156 184 L156 136 L182 112 L182 160 L208 184 L208 136 L244 120 L244 168" className="material-shape-detail-lines"/>}
      <Dim x1={72} y1={64} x2={250} y2={64} label="W" tx={161} ty={54}/>
      <Witness x1={72} y1={64} x2={72} y2={83}/><Witness x1={250} y1={64} x2={250} y2={83}/>
      <Dim x1={273} y1={83} x2={273} y2={209} label="L" tx={288} ty={150}/>
      <Witness x1={250} y1={83} x2={278} y2={83}/><Witness x1={250} y1={209} x2={278} y2={209}/>
      <g className="material-shape-thickness-detail">
        <text x="440" y="73" className="material-shape-view-title">EDGE VIEW</text>
        {shape === "Chequered plate" ? <>
          <Rect x={370} y={143} w={150} h={18}/>
          {Array.from({length:5},(_,i)=><path key={i} d={`M ${378+i*28} 143 l7 -8 7 8 Z`} fill="url(#material-shape-hatch)" stroke="currentColor" strokeWidth="1"/> )}
          <Dim x1={535} y1={143} x2={535} y2={161} label="T" tx={548} ty={155}/>
          <Witness x1={520} y1={143} x2={540} y2={143}/><Witness x1={520} y1={161} x2={540} y2={161}/>
        </> : <>
          <Rect x={370} y={135} w={150} h={isPlate?26:12}/>
          <Dim x1={535} y1={135} x2={535} y2={135+(isPlate?26:12)} label="T" tx={548} ty={150}/>
          <Witness x1={520} y1={135} x2={540} y2={135}/><Witness x1={520} y1={135+(isPlate?26:12)} x2={540} y2={135+(isPlate?26:12)}/>
        </>}
      </g>
      <text x="160" y="245" className="material-shape-diagram-note">PLAN: WIDTH × LENGTH</text>
    </g>;
  }

  if (shape === "Coil") return <g>
    <circle cx="160" cy="142" r="78" fill="url(#material-shape-hatch)" stroke="currentColor" strokeWidth="2.2"/>
    <circle cx="160" cy="142" r="34" fill="var(--ax-theme-panel,#18232d)" stroke="currentColor" strokeWidth="2.2"/>
    <Dim x1={254} y1={64} x2={254} y2={220} label="OD" tx={270} ty={146}/>
    <Witness x1={160} y1={64} x2={260} y2={64}/><Witness x1={160} y1={220} x2={260} y2={220}/>
    <Dim x1={126} y1={142} x2={194} y2={142} label="ID" tx={160} ty={158}/>
    <Witness x1={126} y1={142} x2={126} y2={123}/><Witness x1={194} y1={142} x2={194} y2={123}/>
    <LengthElevation kind="coil"/>
    <text x="160" y="245" className="material-shape-diagram-note">COIL FRONT VIEW</text>
    <g className="material-shape-thickness-detail">
      <text x="440" y="231" className="material-shape-view-title">MAGNIFIED STRIP EDGE · NOT TO SCALE</text>
      <rect x="394" y="242" width="104" height="24" fill="url(#material-shape-hatch)" stroke="currentColor" strokeWidth="1.5"/>
      <line x1="510" y1="242" x2="510" y2="266" className="material-shape-thickness-line" markerStart="url(#material-shape-arrow)" markerEnd="url(#material-shape-arrow)"/>
      <text x="524" y="258" className="material-shape-length-label">T</text>
    </g>
  </g>;

  if (shape === "Pipe" || shape === "Round tube") return <g>
    <circle cx="160" cy="150" r="76" fill="url(#material-shape-hatch)" stroke="currentColor" strokeWidth="2.2"/>
    <circle cx="160" cy="150" r="43" fill="var(--ax-theme-panel,#18232d)" stroke="currentColor" strokeWidth="2.2"/>
    <Dim x1={260} y1={74} x2={260} y2={226} label="OD" tx={276} ty={154}/>
    <Witness x1={160} y1={74} x2={266} y2={74}/><Witness x1={160} y1={226} x2={266} y2={226}/>
    <Dim x1={117} y1={150} x2={203} y2={150} label="ID" tx={160} ty={138}/>
    <Witness x1={117} y1={150} x2={117} y2={128}/><Witness x1={203} y1={150} x2={203} y2={128}/>
    <LengthElevation kind="tube"/>
    <text x="160" y="245" className="material-shape-diagram-note">END VIEW · HOLLOW SECTION</text>
  </g>;

  if (shape === "Square tube") return <g>
    <Rect x={92} y={82} w={136} h={136}/>
    <rect x="115" y="105" width="90" height="90" fill="var(--ax-theme-panel,#18232d)" stroke="currentColor" strokeWidth="2"/>
    <Dim x1={92} y1={60} x2={228} y2={60} label="A" tx={160} ty={50}/>
    <Witness x1={92} y1={60} x2={92} y2={82}/><Witness x1={228} y1={60} x2={228} y2={82}/>
    <Dim x1={92} y1={94} x2={115} y2={94} label="T" tx={103} ty={84}/>
    <Witness x1={92} y1={94} x2={92} y2={82}/><Witness x1={115} y1={94} x2={115} y2={105}/>
    <LengthElevation kind="tube"/>
    <text x="160" y="245" className="material-shape-diagram-note">HOLLOW SQUARE END VIEW</text>
  </g>;

  if (shape === "Rectangular tube") return <g>
    <Rect x={76} y={94} w={168} h={112}/>
    <rect x="98" y="116" width="124" height="68" fill="var(--ax-theme-panel,#18232d)" stroke="currentColor" strokeWidth="2"/>
    <Dim x1={76} y1={70} x2={244} y2={70} label="B" tx={160} ty={60}/>
    <Witness x1={76} y1={70} x2={76} y2={94}/><Witness x1={244} y1={70} x2={244} y2={94}/>
    <Dim x1={267} y1={94} x2={267} y2={206} label="H" tx={282} ty={154}/>
    <Witness x1={244} y1={94} x2={272} y2={94}/><Witness x1={244} y1={206} x2={272} y2={206}/>
    <Dim x1={76} y1={105} x2={98} y2={105} label="T" tx={87} ty={94}/>
    <Witness x1={76} y1={105} x2={76} y2={94}/><Witness x1={98} y1={105} x2={98} y2={116}/>
    <LengthElevation kind="tube"/>
    <text x="160" y="245" className="material-shape-diagram-note">HOLLOW RECTANGULAR END VIEW</text>
  </g>;

  if (shape === "Angle") return <g>
    <path d="M90 82 H132 V178 H235 V220 H90 Z" fill="url(#material-shape-hatch)" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round"/>
    <Dim x1={70} y1={82} x2={70} y2={220} label="A" tx={56} ty={154}/>
    <Witness x1={70} y1={82} x2={90} y2={82}/><Witness x1={70} y1={220} x2={90} y2={220}/>
    <Dim x1={90} y1={242} x2={235} y2={242} label="B" tx={162} ty={232}/>
    <Witness x1={90} y1={220} x2={90} y2={246}/><Witness x1={235} y1={220} x2={235} y2={246}/>
    <Dim x1={90} y1={103} x2={132} y2={103} label="T" tx={111} ty={92}/>
    <Witness x1={90} y1={103} x2={90} y2={82}/><Witness x1={132} y1={103} x2={132} y2={82}/>
    <LengthElevation kind="angle"/>
    <text x="160" y="267" className="material-shape-diagram-note">UNEQUAL / EQUAL ANGLE END VIEW</text>
  </g>;

  if (shape === "Channel") return <g>
    <path d="M90 82 H235 V116 H124 V186 H235 V220 H90 Z" fill="url(#material-shape-hatch)" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round"/>
    <Dim x1={65} y1={82} x2={65} y2={220} label="A" tx={50} ty={154}/>
    <Witness x1={65} y1={82} x2={90} y2={82}/><Witness x1={65} y1={220} x2={90} y2={220}/>
    <Dim x1={90} y1={60} x2={235} y2={60} label="B" tx={162} ty={50}/>
    <Witness x1={90} y1={60} x2={90} y2={82}/><Witness x1={235} y1={60} x2={235} y2={82}/>
    <Dim x1={90} y1={151} x2={124} y2={151} label="T" tx={107} ty={140}/>
    <Witness x1={90} y1={132} x2={90} y2={168}/><Witness x1={124} y1={132} x2={124} y2={168}/>
    <Dim x1={260} y1={82} x2={260} y2={116} label="S" tx={274} ty={103}/>
    <Witness x1={235} y1={82} x2={266} y2={82}/><Witness x1={235} y1={116} x2={266} y2={116}/>
    <LengthElevation kind="beam"/>
    <text x="160" y="245" className="material-shape-diagram-note">CHANNEL END VIEW · OPEN SIDE RIGHT</text>
  </g>;

  if (shape === "I-beam / H-beam") return <g>
    <path d="M80 64 H300 V98 H211 V216 H300 V250 H80 V216 H169 V98 H80 Z" fill="url(#material-shape-hatch)" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round"/>
    <Dim x1={80} y1={42} x2={300} y2={42} label="B" tx={190} ty={31}/><Witness x1={80} y1={42} x2={80} y2={64}/><Witness x1={300} y1={42} x2={300} y2={64}/>
    <Dim x1={326} y1={64} x2={326} y2={250} label="A" tx={346} ty={162}/><Witness x1={300} y1={64} x2={332} y2={64}/><Witness x1={300} y1={250} x2={332} y2={250}/>
    <Dim x1={169} y1={157} x2={211} y2={157} label="T" tx={190} ty={146}/><Witness x1={169} y1={143} x2={169} y2={171}/><Witness x1={211} y1={143} x2={211} y2={171}/>
    <Dim x1={54} y1={64} x2={54} y2={98} label="S" tx={42} ty={85}/><Witness x1={54} y1={64} x2={80} y2={64}/><Witness x1={54} y1={98} x2={80} y2={98}/>
    <LengthElevation kind="beam"/>
    <text x="190" y="276" className="material-shape-diagram-note">I / H SECTION · END VIEW</text>
  </g>;

  if (shape === "T-section") return <g>
    <path d="M80 64 H300 V98 H211 V250 H169 V98 H80 Z" fill="url(#material-shape-hatch)" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round"/>
    <Dim x1={80} y1={42} x2={300} y2={42} label="B" tx={190} ty={31}/><Witness x1={80} y1={42} x2={80} y2={64}/><Witness x1={300} y1={42} x2={300} y2={64}/>
    <Dim x1={326} y1={64} x2={326} y2={250} label="A" tx={346} ty={162}/><Witness x1={300} y1={64} x2={332} y2={64}/><Witness x1={211} y1={250} x2={332} y2={250}/>
    <Dim x1={169} y1={157} x2={211} y2={157} label="T" tx={190} ty={146}/><Witness x1={169} y1={143} x2={169} y2={171}/><Witness x1={211} y1={143} x2={211} y2={171}/>
    <Dim x1={54} y1={64} x2={54} y2={98} label="S" tx={42} ty={85}/><Witness x1={54} y1={64} x2={80} y2={64}/><Witness x1={54} y1={98} x2={80} y2={98}/>
    <LengthElevation kind="beam"/>
    <text x="190" y="276" className="material-shape-diagram-note">T SECTION · END VIEW</text>
  </g>;

  if (shape === "Billet" || shape === "Bloom") {
    const w = shape === "Billet" ? 126 : 168, h = shape === "Billet" ? 126 : 104, x = 160-w/2, y = 150-h/2;
    return <g>
      <Rect x={x} y={y} w={w} h={h}/>
      <Dim x1={x} y1={y-22} x2={x+w} y2={y-22} label="B" tx={160} ty={y-32}/>
      <Witness x1={x} y1={y-22} x2={x} y2={y}/><Witness x1={x+w} y1={y-22} x2={x+w} y2={y}/>
      <Dim x1={x+w+24} y1={y} x2={x+w+24} y2={y+h} label="H" tx={x+w+38} ty={153}/>
      <Witness x1={x+w} y1={y} x2={x+w+28} y2={y}/><Witness x1={x+w} y1={y+h} x2={x+w+28} y2={y+h}/>
      <LengthElevation />
      <text x="160" y="245" className="material-shape-diagram-note">{shape.toUpperCase()} END VIEW</text>
    </g>;
  }

  if (shape === "Cut blank") return <g>
    <text x="160" y="61" className="material-shape-view-title">BLANK PLAN VIEW</text>
    <Rect x={72} y={83} w={178} h={126}/>
    <Dim x1={72} y1={64} x2={250} y2={64} label="B" tx={161} ty={54}/>
    <Witness x1={72} y1={64} x2={72} y2={83}/><Witness x1={250} y1={64} x2={250} y2={83}/>
    <Dim x1={273} y1={83} x2={273} y2={209} label="L" tx={288} ty={150}/>
    <Witness x1={250} y1={83} x2={278} y2={83}/><Witness x1={250} y1={209} x2={278} y2={209}/>
    <text x="440" y="73" className="material-shape-view-title">EDGE VIEW</text>
    <Rect x={382} y={139} w={132} h={16}/>
    <Dim x1={535} y1={139} x2={535} y2={155} label="T" tx={548} ty={151}/>
    <Witness x1={514} y1={139} x2={540} y2={139}/><Witness x1={514} y1={155} x2={540} y2={155}/>
    <text x="160" y="245" className="material-shape-diagram-note">RECTANGULAR CUT BLANK · WIDTH × LENGTH × THICKNESS</text>
  </g>;

  if (shape === "Slab") return <g>
    <text x="160" y="61" className="material-shape-view-title">PLAN VIEW</text>
    <Rect x={72} y={83} w={178} h={126}/>
    <Dim x1={72} y1={64} x2={250} y2={64} label="B" tx={161} ty={54}/><Witness x1={72} y1={64} x2={72} y2={83}/><Witness x1={250} y1={64} x2={250} y2={83}/>
    <Dim x1={273} y1={83} x2={273} y2={209} label="L" tx={288} ty={150}/><Witness x1={250} y1={83} x2={278} y2={83}/><Witness x1={250} y1={209} x2={278} y2={209}/>
    <text x="440" y="73" className="material-shape-view-title">END VIEW</text>
    <Rect x={382} y={132} w={132} h={25}/>
    <Dim x1={535} y1={132} x2={535} y2={157} label="T" tx={548} ty={151}/><Witness x1={514} y1={132} x2={540} y2={132}/><Witness x1={514} y1={157} x2={540} y2={157}/>
    <text x="160" y="245" className="material-shape-diagram-note">SLAB PLAN · WIDTH × LENGTH</text>
  </g>;

  if (shape === "Casting" || shape === "Forging") {
    const irregular = shape === "Casting";
    const stepped = shape === "Forging";
    const minX = irregular ? 72 : stepped ? 78 : 82;
    const maxX = irregular ? 240 : stepped ? 248 : 248;
    const minY = irregular ? 69 : stepped ? 82 : 88;
    const maxY = irregular ? 226 : stepped ? 210 : 220;
    const topWitnessX = irregular ? 181 : stepped ? 142 : minX;
    const bottomWitnessX = irregular ? 111 : stepped ? 78 : minX;
    return <g>
      {irregular ? <path d="M88 94 L110 78 L150 84 L181 69 L220 87 L239 111 L226 153 L240 195 L205 221 L152 212 L111 226 L80 188 L89 146 L72 118 Z" fill="url(#material-shape-hatch)" stroke="currentColor" strokeWidth="2.2"/> :
       stepped ? <path d="M78 210 V155 H108 V110 H142 V82 H224 V112 H248 V210 Z" fill="url(#material-shape-hatch)" stroke="currentColor" strokeWidth="2.2"/> :
       <Rect x={82} y={88} w={166} h={132}/>}
      {/* B and H are true overall envelope dimensions of the illustrated front profile. */}
      <Dim x1={minX} y1={48} x2={maxX} y2={48} label="B" tx={(minX+maxX)/2} ty={38}/>
      <Witness x1={minX} y1={48} x2={minX} y2={irregular?118:stepped?210:88}/>
      <Witness x1={maxX} y1={48} x2={maxX} y2={irregular?195:stepped?210:88}/>
      <Dim x1={maxX+27} y1={minY} x2={maxX+27} y2={maxY} label="H" tx={maxX+42} ty={(minY+maxY)/2+5}/>
      <Witness x1={topWitnessX} y1={minY} x2={maxX+32} y2={minY}/>
      <Witness x1={bottomWitnessX} y1={maxY} x2={maxX+32} y2={maxY}/>
      <text x="440" y="73" className="material-shape-view-title">THICKNESS / LENGTH</text>
      <Rect x={370} y={112} w={150} h={42}/>
      <Dim x1={540} y1={112} x2={540} y2={154} label="T" tx={552} ty={137}/>
      <Witness x1={520} y1={112} x2={545} y2={112}/><Witness x1={520} y1={154} x2={545} y2={154}/>
      <Dim x1={370} y1={208} x2={520} y2={208} label="L" tx={445} ty={198}/>
      <Witness x1={370} y1={154} x2={370} y2={213}/><Witness x1={520} y1={154} x2={520} y2={213}/>
      <text x="165" y="253" className="material-shape-diagram-note">{shape.toUpperCase()} · ENVELOPE REFERENCE ONLY</text>
    </g>;
  }

  if (shape === "Other") return <g>
    <text x="160" y="61" className="material-shape-view-title">GENERIC STOCK ENVELOPE</text>
    <rect x="82" y="88" width="166" height="132" fill="none" stroke="currentColor" strokeWidth="1.6" strokeDasharray="7 5"/>
    <Rect x={96} y={102} w={138} h={104}/>
    <Dim x1={82} y1={64} x2={248} y2={64} label="B" tx={165} ty={54}/>
    <Witness x1={82} y1={64} x2={82} y2={88}/><Witness x1={248} y1={64} x2={248} y2={88}/>
    <Dim x1={274} y1={88} x2={274} y2={220} label="H" tx={289} ty={154}/>
    <Witness x1={248} y1={88} x2={279} y2={88}/><Witness x1={248} y1={220} x2={279} y2={220}/>
    <text x="440" y="73" className="material-shape-view-title">DEPTH / LENGTH</text>
    <Rect x={370} y={112} w={150} h={42}/>
    <Dim x1={540} y1={112} x2={540} y2={154} label="T" tx={552} ty={137}/>
    <Witness x1={520} y1={112} x2={545} y2={112}/><Witness x1={520} y1={154} x2={545} y2={154}/>
    <Dim x1={370} y1={208} x2={520} y2={208} label="L" tx={445} ty={198}/>
    <Witness x1={370} y1={154} x2={370} y2={213}/><Witness x1={520} y1={154} x2={520} y2={213}/>
    <text x="165" y="253" className="material-shape-diagram-note">GENERIC ENVELOPE ONLY · SELECT A SPECIFIC PROFILE WHERE POSSIBLE</text>
  </g>;

  if (shape === "Custom profile") return <g>
    <text x="160" y="61" className="material-shape-view-title">CUSTOM SECTION · ENVELOPE ONLY</text>
    <rect x="72" y="83" width="178" height="126" fill="none" stroke="currentColor" strokeWidth="1.6" strokeDasharray="7 5"/>
    <text x="161" y="142" className="material-shape-diagram-note">PROFILE GEOMETRY</text>
    <text x="161" y="158" className="material-shape-diagram-note">NOT DEFINED</text>
    <Dim x1={72} y1={64} x2={250} y2={64} label="B" tx={161} ty={54}/>
    <Witness x1={72} y1={64} x2={72} y2={83}/><Witness x1={250} y1={64} x2={250} y2={83}/>
    <Dim x1={273} y1={83} x2={273} y2={209} label="H" tx={288} ty={150}/>
    <Witness x1={250} y1={83} x2={278} y2={83}/><Witness x1={250} y1={209} x2={278} y2={209}/>
    <text x="440" y="73" className="material-shape-view-title">REFERENCE DETAILS</text>
    <Rect x={384} y={132} w={126} h={22}/>
    <Dim x1={532} y1={132} x2={532} y2={154} label="T" tx={545} ty={147}/>
    <Witness x1={510} y1={132} x2={537} y2={132}/><Witness x1={510} y1={154} x2={537} y2={154}/>
    <Dim x1={360} y1={208} x2={520} y2={208} label="L" tx={440} ty={198}/>
    <Witness x1={360} y1={154} x2={360} y2={214}/><Witness x1={520} y1={154} x2={520} y2={214}/>
    <text x="160" y="248" className="material-shape-diagram-note">SCHEMATIC OUTLINE ONLY · USE THE ACTUAL PROFILE DRAWING FOR PRODUCTION</text>
  </g>;

  return <g><Rect x={90} y={88} w={150} h={120}/><Dim x1={90} y1={64} x2={240} y2={64} label="B" tx={165} ty={54}/><Dim x1={265} y1={88} x2={265} y2={208} label="H" tx={280} ty={154}/><LengthElevation /></g>;
}

export default function MaterialShapeDiagram({ shape, unit = "mm" }: Props) {
  const keys = MATERIAL_SHAPE_DIAGRAM_KEYS[shape] || MATERIAL_SHAPE_DIAGRAM_KEYS.Other;
  return <section className="material-shape-diagram" aria-label={shape + " dimension reference diagram"}>
    <header className="material-shape-diagram-heading">
      <div><strong>{shape} · Dimension reference</strong><small>Arrows point to the actual edges or faces used for each measurement.</small></div>
      <span>SCHEMATIC</span>
    </header>
    <div className="material-shape-diagram-canvas">
      <svg viewBox="0 0 560 300" role="img" aria-label={shape + " section and length views with dimension arrows"} preserveAspectRatio="xMidYMid meet">
        <defs>
          <pattern id="material-shape-hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
            <rect width="10" height="10" fill="var(--ax-theme-accent-soft,rgba(23,164,197,.15))"/>
            <path d="M0 0 V10" stroke="var(--ax-theme-accent,#22a8ca)" strokeWidth="4"/>
          </pattern>
          <marker id="material-shape-arrow" markerWidth="7" markerHeight="7" refX="3.5" refY="3.5" orient="auto-start-reverse">
            <path d="M0 0 L7 3.5 L0 7 Z" fill="var(--ax-theme-muted,#afc0cc)"/>
          </marker>
        </defs>
        <g className="material-shape-diagram-drawing"><ShapeDrawing shape={shape}/></g>
      </svg>
    </div>
    <div className="material-shape-dimension-key">
      {keys.map(item => <span key={item.mark}><b>{item.mark}</b><span>{item.label}</span></span>)}
    </div>
    <small className="material-shape-diagram-footnote">Reference sketch only · dimensions are entered in {unit === "inch" ? "inches" : "millimetres"} ({unit}); drawings are schematic and not to scale.</small>
  </section>;
}
