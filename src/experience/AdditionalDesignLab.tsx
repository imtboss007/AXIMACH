import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Menu, RotateCcw, Search, Sparkles } from "lucide-react";

const backgroundOptions = [
  ["op-art", "Op-art rings"], ["silk", "Silk ribbon"], ["paper", "Crumpled paper"],
  ["smoke", "Black smoke"], ["sunlight", "Dappled sunlight"], ["halftone", "Halftone dots"],
  ["grain", "Blurred grain"], ["mat", "Cutting mat"], ["gradient", "Grainy gradient"],
  ["neon", "Rainy neon"], ["ink", "Ink sketch"], ["night", "Night vision"],
  ["plaster", "Plaster relief"], ["window", "Airplane window"], ["renaissance", "Renaissance"]
] as const;
const textOptions = ["Split-flap", "Typewriter", "Scramble decode", "Mask rise", "Gradient flow", "Word stagger", "Variable weight", "Marker highlight", "Number count-up", "Rotating word", "Scroll reveal", "Outline to fill", "RGB glitch", "Text on a path", "Squiggle underline", "3D extrude", "Text mask", "Strike and replace"];
const navOptions = ["Morphing navigation", "Top morph", "Layered drawer", "Right drawer", "Bottom morph", "Serif side drawer", "Diagonal full screen", "Minimal top morph", "Page drop", "Push-down drawer"];
const componentNames = ["Bottom sheet", "Drawer", "Modal dialog", "Toast notification", "Mega menu", "Popover", "Tooltip", "Hamburger menu", "Accordion", "Stepper", "Segmented control", "Toggle switch", "Carousel", "Range slider", "Chips", "Breadcrumbs", "Skeleton screen", "Pagination", "Badges", "Empty state"];

export default function AdditionalDesignLab({ onNotice }: { onNotice: (message: string) => void }) {
  const [background, setBackground] = useState("op-art");
  const [textEffect, setTextEffect] = useState("Gradient flow");
  const [navigation, setNavigation] = useState(3);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("VMC machining");
  const [segment, setSegment] = useState("Overview");
  const [slide, setSlide] = useState(0);
  const [expanded, setExpanded] = useState("principles");
  const [density, setDensity] = useState(50);
  const [toast, setToast] = useState(false);
  const filtered = useMemo(() => ["VMC machining", "CNC turning", "Wire EDM", "Grinding", "Inspection", "Assembly"].filter(x => x.toLowerCase().includes(query.toLowerCase())), [query]);
  return <div className="axlab-additional">
    <div className="axlab-additional-intro"><b>Advanced UX & creative patterns</b><span>Live, local previews inspired by your additional references · sample content only</span></div>
    <div className="axlab-additional-grid">
      <article className="axlab-demo-card axlab-demo-wide">
        <div className="axlab-card-heading"><b>15 background treatments</b><small>SELECT TO PREVIEW</small></div>
        <div className={"axlab-background-preview axbg-"+background}><span>AXIMACH / MATERIAL INTELLIGENCE</span><strong>Make complexity feel clear.</strong><small>{backgroundOptions.find(x=>x[0]===background)?.[1]}</small></div>
        <div className="axlab-chip-list" aria-label="Background presets">{backgroundOptions.map(([id,label])=><button type="button" key={id} className={background===id?"is-active":""} aria-pressed={background===id} onClick={()=>setBackground(id)}>{label}</button>)}</div>
      </article>
      <article className="axlab-demo-card">
        <div className="axlab-card-heading"><b>18 text animation styles</b><small>CHOOSE A TREATMENT</small></div>
        <label className="axlab-field-label">Text effect<select value={textEffect} onChange={e=>setTextEffect(e.target.value)}>{textOptions.map(x=><option key={x}>{x}</option>)}</select></label>
        <div className={"axlab-type-preview axtext-"+textOptions.indexOf(textEffect)} key={textEffect}><span>PRECISION</span><strong>Premium manufacturing intelligence</strong><small>{textEffect} · preview</small></div>
        <button type="button" className="button-quiet compact-button" onClick={()=>onNotice(textEffect+" preview replayed.")}>Replay text effect</button>
      </article>
      <article className="axlab-demo-card">
        <div className="axlab-card-heading"><b>10 navigation patterns</b><small>SELECT A NAV MODEL</small></div>
        <label className="axlab-field-label">Navigation style<select value={navigation} onChange={e=>{setNavigation(Number(e.target.value));setDrawerOpen(false)}}>{navOptions.map((x,i)=><option value={i} key={x}>{x}</option>)}</select></label>
        <div className={"axlab-nav-preview axnav-"+navigation}>
          <button type="button" aria-expanded={drawerOpen} onClick={()=>setDrawerOpen(x=>!x)}><Menu size={15}/><span>Workspace menu</span><ChevronDown size={13}/></button>
          {drawerOpen&&<div className="axlab-nav-drawer">{["Dashboard","Production","Process Map","Quality","Inventory"].map(x=><button type="button" key={x} onClick={()=>{setDrawerOpen(false);onNotice(x+" navigation preview selected.")}}>{x}<ArrowRight size={12}/></button>)}</div>}
        </div>
        <small className="axlab-muted">Drawer is a functional preview; production navigation remains unchanged.</small>
      </article>
      <article className="axlab-demo-card">
        <div className="axlab-card-heading"><b>Searchable combobox</b><small>RECOGNITION OVER RECALL</small></div>
        <label className="axlab-field-label">Operation<select value={selected} onChange={e=>setSelected(e.target.value)}><option>{selected}</option></select></label>
        <div className="axlab-combo"><Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Filter operations…" aria-label="Filter sample operations"/></div>
        <div className="axlab-combo-results">{filtered.map(x=><button type="button" key={x} onClick={()=>{setSelected(x);setQuery("")}}>{x}{selected===x&&<Check size={13}/>}</button>)}{!filtered.length&&<span>No matching operation</span>}</div>
        <small className="axlab-muted">Selected: {selected}</small>
      </article>
      <article className="axlab-demo-card">
        <div className="axlab-card-heading"><b>Segmented control & carousel</b><small>DIRECT MANIPULATION</small></div>
        <div className="axlab-metric-switch">{["Overview","Quality","Timeline"].map(x=><button type="button" key={x} aria-pressed={segment===x} className={segment===x?"is-active":""} onClick={()=>setSegment(x)}>{x}</button>)}</div>
        <div className="axlab-carousel-preview"><button type="button" aria-label="Previous card" onClick={()=>setSlide(x=>(x+2)%3)}><ArrowLeft size={15}/></button><div><b>{["Production overview","Quality checkpoints","Route timeline"][slide]}</b><span>{["12 operations · 3 active","24 checks · 1 review","3 stages · 2 handoffs"][slide]}</span></div><button type="button" aria-label="Next card" onClick={()=>setSlide(x=>(x+1)%3)}><ArrowRight size={15}/></button></div>
        <small className="axlab-muted">Current section: {segment}</small>
      </article>
      <article className="axlab-demo-card">
        <div className="axlab-card-heading"><b>Progressive disclosure</b><small>COMMON REGION · PROXIMITY</small></div>
        {["principles","details","history"].map(x=><div className="axlab-accordion" key={x}><button type="button" aria-expanded={expanded===x} onClick={()=>setExpanded(expanded===x?"":x)}>{x==="principles"?"Design principles":x==="details"?"Operation details":"Change history"}<ChevronDown size={14}/></button>{expanded===x&&<p>{x==="principles"?"Keep status visible, prevent errors early, and use motion only when it clarifies a change.":x==="details"?"Material, machine, tooling and inspection information stays grouped around the operation.":"Show who changed a record, when it changed and what was affected."}</p>}</div>)}
      </article>
      <article className="axlab-demo-card">
        <div className="axlab-card-heading"><b>Useful feedback & empty states</b><small>FEEDFORWARD · POKA-YOKE</small></div>
        <div className="axlab-empty-preview"><Sparkles size={20}/><b>No saved process templates</b><span>Create a reusable route after validating its operations.</span><button type="button" className="button-primary" onClick={()=>{setToast(true);onNotice("Create-template action previewed; no record was created.")}}>Create template</button></div>
        {toast&&<div className="axlab-inline-toast" role="status">Preview action confirmed <button type="button" onClick={()=>setToast(false)}>Dismiss</button></div>}
      </article>
      <article className="axlab-demo-card">
        <div className="axlab-card-heading"><b>Adaptive density & sticky context</b><small>JAKOB'S LAW · TESLER'S LAW</small></div>
        <label className="axlab-field-label">Information density · {density}%<input type="range" min="20" max="80" step="5" value={density} onChange={e=>setDensity(Number(e.target.value))}/></label>
        <div className="axlab-density-preview" style={{gap:(density/10)+"px"}}><b>Operation register</b><div><span>OP-027</span><strong>VMC finish milling</strong><em>Ready</em></div><div><span>OP-028</span><strong>Dimensional inspection</strong><em>Queued</em></div><div><span>OP-029</span><strong>Deburr & clean</strong><em>Planned</em></div></div>
      </article>
    </div>
    <div className="axlab-additional-footer"><b>Component inventory covered</b><span>{componentNames.join(" · ")}</span><small>Implemented in this lab: searchable combobox, segmented controls, carousel, accordion, drawer, toast, empty state and range control. Remaining component variants are mapped for module-by-module migration.</small></div>
  </div>;
}
