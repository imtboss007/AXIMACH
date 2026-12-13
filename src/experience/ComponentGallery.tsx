import { useState, type CSSProperties } from "react";
import {
  BadgeCheck, Bell, ChevronDown, ChevronLeft, ChevronRight, CircleHelp,
  Layers, Menu, Plus, RotateCcw, X
} from "lucide-react";

const sampleSlides = [
  { title: "Production overview", detail: "12 operations · 3 active" },
  { title: "Quality checkpoints", detail: "24 checks · 1 review" },
  { title: "Route timeline", detail: "3 stages · 2 hand-offs" }
];

export default function ComponentGallery({ accent }: { accent: string }) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [megaOpen, setMegaOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const [hamburgerOpen, setHamburgerOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [segment, setSegment] = useState("Overview");
  const [enabled, setEnabled] = useState(true);
  const [slide, setSlide] = useState(0);
  const [range, setRange] = useState(65);
  const [chips, setChips] = useState(["CNC", "Inspection"]);
  const [crumb, setCrumb] = useState("Process Map");
  const [skeleton, setSkeleton] = useState(false);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("Ready");
  const [created, setCreated] = useState(false);
  const chipOptions = ["CNC", "VMC", "Grinding", "Inspection"];
  const resetPreviews = () => {
    setSheetOpen(false); setDrawerOpen(false); setModalOpen(false); setToast(""); setMegaOpen(false);
    setPopoverOpen(false); setTooltipOpen(false); setHamburgerOpen(false); setStep(1); setSegment("Overview");
    setEnabled(true); setSlide(0); setRange(65); setChips(["CNC", "Inspection"]); setCrumb("Process Map");
    setSkeleton(false); setPage(1); setStatus("Ready"); setCreated(false);
  };

  return <section className="axcg" style={{ "--axlab-accent": accent } as CSSProperties} aria-labelledby="axcg-title">
    <div className="axlab-additional-intro">
      <b id="axcg-title">20 interactive component patterns</b>
      <span>Working previews with keyboard-friendly controls. No production record is changed.</span>
      <button type="button" className="axlab-reset-preview" onClick={resetPreviews}><RotateCcw size={13}/> Reset previews</button>
    </div>
    <div className="axcg-grid">
      <article className="axlab-demo-card axcg-card">
        <div className="axlab-card-heading"><b>1. Bottom sheet</b><small>TOUCH-FIRST</small></div>
        <p>Reveal contextual actions from the bottom edge.</p>
        <button type="button" className="button-quiet compact-button" aria-expanded={sheetOpen} onClick={() => setSheetOpen(v => !v)}>Open bottom sheet</button>
        {sheetOpen && <div className="axcg-sheet" role="region" aria-label="Bottom sheet preview">
          <div><b>Quick actions</b><button type="button" aria-label="Close bottom sheet" onClick={() => setSheetOpen(false)}><X size={13}/></button></div>
          <button type="button" onClick={() => { setSheetOpen(false); }}>View operation</button>
          <button type="button" onClick={() => { setSheetOpen(false); }}>Add inspection</button>
        </div>}
      </article>
      <article className="axlab-demo-card axcg-card">
        <div className="axlab-card-heading"><b>2. Drawer</b><small>CONTEXTUAL NAV</small></div>
        <p>Open a secondary navigation panel without losing context.</p>
        <button type="button" className="button-quiet compact-button" aria-expanded={drawerOpen} onClick={() => setDrawerOpen(v => !v)}><Layers size={13}/> {drawerOpen ? "Close drawer" : "Open drawer"}</button>
        {drawerOpen && <div className="axcg-drawer" role="region" aria-label="Drawer preview">{["Overview", "Operations", "Materials"].map(item => <button type="button" key={item} onClick={() => setDrawerOpen(false)}>{item}<ChevronRight size={12}/></button>)}</div>}
      </article>
      <article className="axlab-demo-card axcg-card">
        <div className="axlab-card-heading"><b>3. Modal dialog</b><small>FOCUS & CONSENT</small></div>
        <p>Preview a confirmation before a consequential action.</p>
        <button type="button" className="button-quiet compact-button" aria-haspopup="dialog" aria-expanded={modalOpen} onClick={() => setModalOpen(true)}>Preview confirmation</button>
        {modalOpen && <div className="axcg-modal-preview" role="dialog" aria-modal="false" aria-labelledby="axcg-modal-title">
          <div><b id="axcg-modal-title">Confirm route preview?</b><button type="button" aria-label="Close confirmation" onClick={() => setModalOpen(false)}><X size={13}/></button></div>
          <p>This local preview does not change any route or production data.</p>
          <div className="axlab-action-row"><button type="button" className="button-quiet" onClick={() => setModalOpen(false)}>Cancel</button><button type="button" className="button-primary" onClick={() => setModalOpen(false)}>Confirm preview</button></div>
        </div>}
      </article>
      <article className="axlab-demo-card axcg-card">
        <div className="axlab-card-heading"><b>4. Toast notification</b><small>FEEDBACK</small></div>
        <p>Give short-lived feedback with a persistent dismiss option.</p>
        <button type="button" className="button-quiet compact-button" onClick={() => setToast("Your preview preferences were saved locally.")}><Bell size={13}/> Show toast</button>
        {toast && <div className="axcg-toast" role="status" aria-live="polite">{toast}<button type="button" aria-label="Dismiss notification" onClick={() => setToast("")}><X size={12}/></button></div>}
      </article>
      <article className="axlab-demo-card axcg-card">
        <div className="axlab-card-heading"><b>5. Mega menu</b><small>DISCOVERABILITY</small></div>
        <p>Group related destinations instead of presenting a long flat list.</p>
        <button type="button" className="button-quiet compact-button" aria-expanded={megaOpen} onClick={() => setMegaOpen(v => !v)}>Browse capabilities <ChevronDown size={13}/></button>
        {megaOpen && <div className="axcg-mega">{["Production", "Quality", "Supply chain"].map((group,index)=><div key={group}><b>{group}</b><span>{["Planning · Operations","Inspection · NCR","Inventory · Vendors"][index]}</span></div>)}</div>}
      </article>
      <article className="axlab-demo-card axcg-card">
        <div className="axlab-card-heading"><b>6. Popover</b><small>NEARBY DETAIL</small></div>
        <p>Show focused information close to its trigger.</p>
        <button type="button" className="button-quiet compact-button" aria-expanded={popoverOpen} onClick={() => setPopoverOpen(v => !v)}><CircleHelp size={13}/> What is first-pass yield?</button>
        {popoverOpen && <div className="axcg-popover" role="note">The share of units accepted without rework at the first inspection.</div>}
      </article>
      <article className="axlab-demo-card axcg-card">
        <div className="axlab-card-heading"><b>7. Tooltip</b><small>HOVER / FOCUS</small></div>
        <p>Give a short hint without hiding the control's label.</p>
        <div className="axcg-tooltip-wrap"><button type="button" className="button-quiet compact-button" aria-describedby={tooltipOpen ? "axcg-tooltip" : undefined} onMouseEnter={() => setTooltipOpen(true)} onMouseLeave={() => setTooltipOpen(false)} onFocus={() => setTooltipOpen(true)} onBlur={() => setTooltipOpen(false)}>Inspection tolerance</button>{tooltipOpen && <span id="axcg-tooltip" role="tooltip">Allowed dimensional variation</span>}</div>
      </article>
      <article className="axlab-demo-card axcg-card">
        <div className="axlab-card-heading"><b>8. Hamburger menu</b><small>COMPACT NAV</small></div>
        <p>Expose a compact navigation list on constrained screens.</p>
        <button type="button" className="button-quiet compact-button" aria-expanded={hamburgerOpen} onClick={() => setHamburgerOpen(v => !v)}><Menu size={14}/> {hamburgerOpen ? "Close menu" : "Open menu"}</button>
        {hamburgerOpen && <nav className="axcg-hamburger" aria-label="Hamburger menu preview">{["Dashboard", "Process Map", "Quality"].map(item => <button key={item} type="button" onClick={() => setHamburgerOpen(false)}>{item}</button>)}</nav>}
      </article>
      <article className="axlab-demo-card axcg-card">
        <div className="axlab-card-heading"><b>9. Accordion</b><small>PROGRESSIVE DISCLOSURE</small></div>
        <details className="axcg-details"><summary>Operation requirements</summary><p>Confirm machine, tooling, material and inspection requirements before release.</p></details>
      </article>
      <article className="axlab-demo-card axcg-card">
        <div className="axlab-card-heading"><b>10. Stepper</b><small>GUIDED TASK</small></div>
        <p>Step {step} of 3 · {["Select operation", "Set process inputs", "Review and confirm"][step-1]}</p>
        <div className="axcg-stepper"><button type="button" disabled={step===1} onClick={() => setStep(v=>v-1)}>Back</button><span>{step}/3</span><button type="button" disabled={step===3} onClick={() => setStep(v=>v+1)}>Next</button></div>
      </article>
      <article className="axlab-demo-card axcg-card">
        <div className="axlab-card-heading"><b>11. Segmented control</b><small>VIEW SWITCH</small></div>
        <div className="axlab-metric-switch" role="group" aria-label="Segmented view">{["Overview","Quality","History"].map(x=><button type="button" key={x} aria-pressed={segment===x} className={segment===x?"is-active":""} onClick={() => setSegment(x)}>{x}</button>)}</div>
        <small className="axlab-muted">Selected view: {segment}</small>
      </article>
      <article className="axlab-demo-card axcg-card">
        <div className="axlab-card-heading"><b>12. Toggle switch</b><small>BOOLEAN SETTING</small></div>
        <label className="axcg-switch"><input type="checkbox" role="switch" checked={enabled} onChange={e=>setEnabled(e.target.checked)}/><span>{enabled ? "Notifications enabled" : "Notifications paused"}</span></label>
      </article>
      <article className="axlab-demo-card axcg-card">
        <div className="axlab-card-heading"><b>13. Carousel</b><small>DIRECT MANIPULATION</small></div>
        <div className="axlab-carousel-preview"><button type="button" aria-label="Previous card" onClick={() => setSlide(v=>(v+sampleSlides.length-1)%sampleSlides.length)}><ChevronLeft size={14}/></button><div><b>{sampleSlides[slide].title}</b><span>{sampleSlides[slide].detail}</span></div><button type="button" aria-label="Next card" onClick={() => setSlide(v=>(v+1)%sampleSlides.length)}><ChevronRight size={14}/></button></div>
        <small className="axlab-muted">Card {slide+1} of {sampleSlides.length}</small>
      </article>
      <article className="axlab-demo-card axcg-card">
        <div className="axlab-card-heading"><b>14. Range slider</b><small>ADJUSTMENT</small></div>
        <label className="axlab-field-label">Process intensity · {range}%<input type="range" min="0" max="100" step="5" value={range} onChange={e=>setRange(Number(e.target.value))}/></label>
      </article>
      <article className="axlab-demo-card axcg-card">
        <div className="axlab-card-heading"><b>15. Chips</b><small>MULTI-SELECT</small></div>
        <div className="axlab-chip-list">{chipOptions.map(item=><button type="button" key={item} aria-pressed={chips.includes(item)} className={chips.includes(item)?"is-active":""} onClick={() => setChips(v=>v.includes(item)?v.filter(x=>x!==item):[...v,item])}>{item}</button>)}</div>
        <small className="axlab-muted">{chips.length} filters selected</small>
      </article>
      <article className="axlab-demo-card axcg-card">
        <div className="axlab-card-heading"><b>16. Breadcrumbs</b><small>LOCATION CONTEXT</small></div>
        <nav className="axcg-breadcrumbs" aria-label="Breadcrumb preview">{["Manufacturing", "Production", "Process Map"].map((item,index)=><button key={item} type="button" aria-current={crumb===item?"page":undefined} onClick={() => setCrumb(item)}>{index>0&&<ChevronRight size={11}/>}<span>{item}</span></button>)}</nav>
        <small className="axlab-muted">Current location: {crumb}</small>
      </article>
      <article className="axlab-demo-card axcg-card">
        <div className="axlab-card-heading"><b>17. Skeleton screen</b><small>PERCEIVED SPEED</small></div>
        <button type="button" className="button-quiet compact-button" onClick={() => setSkeleton(v=>!v)}>{skeleton ? "Show content" : "Show skeleton"}</button>
        <div className="axcg-skeleton" aria-live="polite">{skeleton ? <><i/><i/><i/></> : <><b>Production order</b><span>Ready · 12 operations</span></>}</div>
      </article>
      <article className="axlab-demo-card axcg-card">
        <div className="axlab-card-heading"><b>18. Pagination</b><small>LONG LISTS</small></div>
        <div className="axcg-pagination"><button type="button" disabled={page===1} onClick={() => setPage(v=>v-1)}>Previous</button><span>Page {page} of 5</span><button type="button" disabled={page===5} onClick={() => setPage(v=>v+1)}>Next</button></div>
      </article>
      <article className="axlab-demo-card axcg-card">
        <div className="axlab-card-heading"><b>19. Badges</b><small>STATUS AT A GLANCE</small></div>
        <label className="axlab-field-label">Status<select value={status} onChange={e=>setStatus(e.target.value)}><option>Ready</option><option>Review</option><option>On hold</option></select></label>
        <span className={"axcg-badge axcg-badge-"+status.toLowerCase().replace(" ","-")}>{status}</span>
      </article>
      <article className="axlab-demo-card axcg-card">
        <div className="axlab-card-heading"><b>20. Empty state</b><small>NEXT STEP</small></div>
        {created ? <div className="axcg-empty-complete"><BadgeCheck size={20}/><b>Preview template created</b><button type="button" onClick={() => setCreated(false)}>Reset preview</button></div> : <div className="axlab-empty-preview"><Plus size={20}/><b>No saved templates</b><span>Show the next useful action, not a blank panel.</span><button type="button" className="button-primary" onClick={() => setCreated(true)}>Create preview template</button></div>}
      </article>
    </div>
    <p className="axcg-note">These are isolated component demonstrations. Their local state is discarded when the lab is closed; production records and workflows are not changed.</p>
  </section>;
}
