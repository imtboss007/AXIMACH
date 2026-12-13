import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Menu, RotateCcw, Search, Sparkles } from "lucide-react";

const backgroundOptions = [
  ["op-art", "Op-art rings"], ["silk", "Silk ribbon"], ["paper", "Crumpled paper"],
  ["smoke", "Black smoke"], ["sunlight", "Dappled sunlight"], ["halftone", "Halftone dots"],
  ["grain", "Blurred grain"], ["mat", "Cutting mat"], ["gradient", "Grainy gradient"],
  ["neon", "Rainy neon"], ["ink", "Ink sketch"], ["night", "Night vision"],
  ["plaster", "Plaster relief"], ["window", "Airplane window"], ["renaissance", "Renaissance"]
] as const;
const textOptions = ["Split-flap", "Typewriter", "Scramble decode", "Mask rise", "Gradient flow", "Word stagger", "Variable weight", "Marker highlight", "Number count-up", "Rotating word", "Scroll reveal", "Outline to fill", "RGB glitch", "Text on a path", "Squiggle underline", "3D extrude", "Text mask", "Strike and replace"];
const navOptions = ["Morphing navigation", "Top morphing navigation", "Layered drawer", "Right side drawer", "Bottom morphing navigation", "Serif side drawer", "Diagonal full screen", "Minimal top morph", "Page drop navigation", "Push-down drawer"];
const principleOptions = [
  ["Scroll snap", "Keep related content aligned to deliberate scroll positions."],
  ["Jakob's law", "Reuse familiar navigation and interaction patterns."],
  ["Object constancy", "Keep an item visually identifiable while it moves or changes."],
  ["Labor illusion", "Show meaningful progress without fabricating work."],
  ["Poka-yoke", "Prevent invalid actions before they create bad records."],
  ["Hover delay", "Avoid menus appearing from accidental pointer passes."],
  ["Goal gradient", "Make progress toward a clear completion goal visible."],
  ["Spatial model", "Keep navigation and content in a predictable relationship."],
  ["Tesler's law", "Place complexity where it can be managed, not hidden."],
  ["Sticky headers", "Keep essential context visible in long workspaces."],
  ["Feedforward", "Explain the likely outcome before an action is taken."],
  ["Fling", "Support natural momentum without losing control."],
  ["Spinner delay", "Avoid showing a spinner for work that completes instantly."],
  ["Common region", "Group controls that belong together."],
  ["Recognition", "Show choices rather than making users remember codes."],
  ["Signifiers", "Make interactive elements look and behave interactively."],
  ["Proximity", "Place labels and controls close to the information they affect."],
  ["Postel's law", "Validate strictly while providing clear, helpful input guidance."],
  ["Aesthetic-usability", "Make complex work feel calm, polished and approachable."]
];

export default function AdditionalDesignLab({ accent }: { accent: string }) {
  const [background, setBackground] = useState("op-art");
  const [textEffect, setTextEffect] = useState("Gradient flow");
  const [navigation, setNavigation] = useState(3);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigationTriggerRef = useRef<HTMLButtonElement>(null);
  const navigationWasOpen = useRef(false);
  useEffect(() => {
    if (navigationWasOpen.current && !drawerOpen) navigationTriggerRef.current?.focus();
    navigationWasOpen.current = drawerOpen;
  }, [drawerOpen]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("VMC machining");
  const [activePrinciple, setActivePrinciple] = useState("Poka-yoke");
  const [notice, setNotice] = useState("");
  const announce = (message: string) => setNotice(message);
  const [segment, setSegment] = useState("Overview");
  const [slide, setSlide] = useState(0);
  const [expanded, setExpanded] = useState("principles");
  const [density, setDensity] = useState(50);
  const [toast, setToast] = useState(false);
  const filtered = useMemo(() => ["VMC machining", "CNC turning", "Wire EDM", "Grinding", "Inspection", "Assembly"].filter(x => x.toLowerCase().includes(query.toLowerCase())), [query]);
  const resetPreviews = () => {
    setBackground("op-art"); setTextEffect("Gradient flow"); setNavigation(3); setDrawerOpen(false);
    setQuery(""); setSelected("VMC machining"); setActivePrinciple("Poka-yoke"); setNotice("");
    setSegment("Overview"); setSlide(0); setExpanded("principles"); setDensity(50); setToast(false);
  };
  return <div className="axlab-additional" style={{ "--axlab-accent": accent } as CSSProperties}>
    <div className="axlab-additional-intro"><div><b>Advanced UX & creative patterns</b><span>Live, local previews inspired by your additional references · sample content only</span></div><button type="button" className="axlab-reset-preview" onClick={resetPreviews}><RotateCcw size={13}/> Reset previews</button></div>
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
        <button type="button" className="button-quiet compact-button" onClick={()=>announce(textEffect+" preview replayed.")}>Replay text effect</button>
      </article>
      <article className="axlab-demo-card">
        <div className="axlab-card-heading"><b>10 navigation patterns</b><small>SELECT A NAV MODEL</small></div>
        <label className="axlab-field-label">Navigation style<select value={navigation} onChange={e=>{setNavigation(Number(e.target.value));setDrawerOpen(false)}}>{navOptions.map((x,i)=><option value={i} key={x}>{x}</option>)}</select></label>
        <div className={"axlab-nav-preview axnav-"+navigation}>
          <button ref={navigationTriggerRef} type="button" aria-expanded={drawerOpen} aria-controls="axlab-navigation-preview-drawer" onClick={()=>setDrawerOpen(x=>!x)}><Menu size={15}/><span>Workspace menu</span><ChevronDown size={13}/></button>
          {drawerOpen&&<div id="axlab-navigation-preview-drawer" className="axlab-nav-drawer" role="group" aria-label={navOptions[navigation]+" preview navigation"} onKeyDown={event=>{if(event.key==="Escape"){event.preventDefault();setDrawerOpen(false);}}}>{["Dashboard","Production","Process Map","Quality","Inventory"].map(x=><button type="button" key={x} onClick={()=>{setDrawerOpen(false);announce(x+" navigation preview selected.")}}>{x}<ArrowRight size={12}/></button>)}</div>}
        </div>
        <small className="axlab-muted">Drawer is a functional preview; production navigation remains unchanged.</small>
      </article>
      <article className="axlab-demo-card">
        <div className="axlab-card-heading"><b>Searchable combobox</b><small>RECOGNITION OVER RECALL</small></div>
        <label className="axlab-field-label" htmlFor="axlab-operation-combobox">Operation</label>
        <div className="axlab-combo"><Search size={14}/><input id="axlab-operation-combobox" role="combobox" value={query} onChange={e=>setQuery(e.target.value)} placeholder={selected+" · type to filter"} aria-label="Search manufacturing operations" aria-autocomplete="list" aria-expanded={filtered.length>0} aria-haspopup="listbox" aria-controls="axlab-operation-options"/></div>
        <div className="axlab-combo-results" id="axlab-operation-options" role="listbox" aria-label="Matching operations">{filtered.map(x=><button type="button" role="option" aria-selected={selected===x} key={x} onClick={()=>{setSelected(x);setQuery("")}}>{x}{selected===x&&<Check size={13}/>}</button>)}{!filtered.length&&<span role="status">No matching operation</span>}</div>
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
        <div className="axlab-empty-preview"><Sparkles size={20}/><b>No saved process templates</b><span>Create a reusable route after validating its operations.</span><button type="button" className="button-primary" onClick={()=>{setToast(true);announce("Create-template action previewed; no record was created.")}}>Create template</button></div>
        {toast&&<div className="axlab-inline-toast" role="status">Preview action confirmed <button type="button" onClick={()=>setToast(false)}>Dismiss</button></div>}
      </article>
      <article className="axlab-demo-card axlab-demo-wide">
        <div className="axlab-card-heading"><b>19 UX & animation principles</b><small>SELECT TO LEARN</small></div>
        <div className="axlab-principle-list">{principleOptions.map(([name])=><button type="button" key={name} className={activePrinciple===name?"is-active":""} aria-pressed={activePrinciple===name} onClick={()=>setActivePrinciple(name)}>{name}</button>)}</div>
        <div className="axlab-principle-detail"><b>{activePrinciple}</b><span>{principleOptions.find(([name])=>name===activePrinciple)?.[1]}</span></div>
      </article>
      <article className="axlab-demo-card">
        <div className="axlab-card-heading"><b>Adaptive density & sticky context</b><small>JAKOB'S LAW · TESLER'S LAW</small></div>
        <label className="axlab-field-label">Information density · {density}%<input type="range" min="20" max="80" step="5" value={density} onChange={e=>setDensity(Number(e.target.value))}/></label>
        <div className="axlab-density-preview" style={{gap:(density/10)+"px"}}><b>Operation register</b><div><span>OP-027</span><strong>VMC finish milling</strong><em>Ready</em></div><div><span>OP-028</span><strong>Dimensional inspection</strong><em>Queued</em></div><div><span>OP-029</span><strong>Deburr & clean</strong><em>Planned</em></div></div>
      </article>
    </div>
    <div className="axlab-additional-footer"><b>Design and interaction patterns</b><span>15 background treatments · 18 text treatments · 10 navigation patterns · 19 UX principles</span><small>The dedicated component gallery below demonstrates all 20 component families with working local interactions. These previews do not alter production data.</small></div>
    {notice && <div className="axlab-inline-toast" role="status" aria-live="polite">{notice}<button type="button" onClick={()=>setNotice("")}>Dismiss</button></div>}
  </div>;
}
