import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useAximachExperience } from "./ExperienceRuntime";
import {
  Activity, ArrowRight, Check, Command, Eye, Layers3, MousePointer2,
  Play, RotateCcw, Sparkles, Undo2, Zap
} from "lucide-react";

type LabTab = "interactions" | "motion" | "effects" | "spatial" | "data" | "accessibility";
type ViewportMode = "desktop" | "tablet" | "phone";

const tabs: Array<{ id: LabTab; label: string; description: string; icon: typeof Sparkles }> = [
  { id: "interactions", label: "UI details", description: "Small interactions that make complex work feel clear.", icon: MousePointer2 },
  { id: "motion", label: "Motion", description: "Interruptible transitions, feedback and useful movement.", icon: Activity },
  { id: "effects", label: "VFX", description: "Optional CSS and canvas effects, isolated from factory data.", icon: Sparkles },
  { id: "spatial", label: "3D & depth", description: "Touch-friendly depth and perspective previews.", icon: Layers3 },
  { id: "data", label: "Data views", description: "Readable charts, relationships and dense information.", icon: Zap },
  { id: "accessibility", label: "Accessibility", description: "Contrast, reduced motion and usable controls.", icon: Eye }
];

const commandItems = [
  { id: "production", label: "Open production plan", detail: "Planning workspace" },
  { id: "process", label: "Inspect process route", detail: "Process Map" },
  { id: "quality", label: "Review quality checks", detail: "Quality & Inspection" },
  { id: "vendors", label: "Find a capable vendor", detail: "Vendor Directory" },
  { id: "reports", label: "View production reports", detail: "Reports & Analytics" }
];

const sampleMetrics = {
  output: { label: "Output", value: "1,240", suffix: "units", values: [34, 48, 44, 62, 56, 72, 68, 86] },
  quality: { label: "First-pass yield", value: "98.4", suffix: "%", values: [81, 87, 84, 91, 89, 94, 92, 98] },
  capacity: { label: "Capacity used", value: "76", suffix: "%", values: [58, 64, 69, 62, 73, 71, 79, 76] }
} as const;

function ParticlePreview({ intensity, staticMode }: { intensity: number; staticMode: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    let width = 0;
    let height = 0;
    let frame = 0;
    let stopped = false;
    const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let staticMotion = staticMode || (motionQuery?.matches ?? false);
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    const points = Array.from({ length: 34 }, (_, index) => ({
      x: ((index * 37 + 13) % 97) / 100,
      y: ((index * 61 + 17) % 91) / 100,
      phase: index * 0.73
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const schedule = () => {
      if (!stopped && !staticMotion && document.visibilityState !== "hidden") {
        frame = window.requestAnimationFrame(draw);
      }
    };

    const draw = (time: number) => {
      if (stopped) return;
      context.clearRect(0, 0, width, height);
      const positions = points.map(point => ({
        x: point.x * width + (staticMotion ? 0 : Math.sin(time * 0.00025 + point.phase) * 9),
        y: point.y * height + (staticMotion ? 0 : Math.cos(time * 0.0002 + point.phase) * 8)
      }));
      context.lineWidth = 0.7;
      for (let i = 0; i < positions.length; i += 1) {
        for (let j = i + 1; j < positions.length; j += 1) {
          const dx = positions[i].x - positions[j].x;
          const dy = positions[i].y - positions[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < 76) {
            context.strokeStyle = "rgba(106, 190, 231, " + ((1 - distance / 76) * intensity / 150).toFixed(3) + ")";
            context.beginPath();
            context.moveTo(positions[i].x, positions[i].y);
            context.lineTo(positions[j].x, positions[j].y);
            context.stroke();
          }
        }
      }
      positions.forEach((point, index) => {
        context.beginPath();
        context.arc(point.x, point.y, index % 4 === 0 ? 2.7 : 1.6, 0, Math.PI * 2);
        context.fillStyle = "rgba(123, 211, 244, " + (0.25 + intensity / 150).toFixed(2) + ")";
        context.fill();
      });
      schedule();
    };

    const onVisibilityChange = () => {
      window.cancelAnimationFrame(frame);
      if (document.visibilityState !== "hidden") draw(performance.now());
    };
    const onMotionPreferenceChange = () => {
      staticMotion = staticMode || (motionQuery?.matches ?? false);
      window.cancelAnimationFrame(frame);
      draw(performance.now());
    };

    resize();
    draw(0);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    observer?.observe(canvas);
    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery?.addEventListener?.("change", onMotionPreferenceChange);
    return () => {
      stopped = true;
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery?.removeEventListener?.("change", onMotionPreferenceChange);
    };
  }, [intensity, reducedMotion]);

  return <canvas ref={canvasRef} className="axlab-particle-canvas" aria-hidden="true" />;
}

export default function ExperienceShowcase({
  styleLabel,
  surfaceTreatment,
  accent
}: {
  styleLabel: string;
  surfaceTreatment: string;
  accent: string;
}) {
  const [tab, setTab] = useState<LabTab>("interactions");
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [saved, setSaved] = useState(false);
  const [undoReady, setUndoReady] = useState(false);
  const [skeleton, setSkeleton] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [activePanel, setActivePanel] = useState("overview");
  const [notice, setNotice] = useState("Choose a control to try its interaction.");
  const [replay, setReplay] = useState(0);
  const [reducedPreview, setReducedPreview] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [intensity, setIntensity] = useState(62);
  const [metric, setMetric] = useState<keyof typeof sampleMetrics>("output");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const { capabilities } = useAximachExperience();
  const staticPreview = reducedPreview || capabilities.reducedMotion || capabilities.lowPower;

  const announce = (message: string) => setNotice(message);
  const filteredCommands = commandItems.filter(item =>
    (item.label + " " + item.detail).toLowerCase().includes(commandQuery.toLowerCase())
  );
  const stageWidth = viewport === "phone" ? "390px" : viewport === "tablet" ? "760px" : "100%";

  const handleLabKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      setCommandOpen(true);
      setCommandQuery("");
      return;
    }
    if (event.key === "Escape" && commandOpen) {
      event.preventDefault();
      setCommandOpen(false);
      setCommandQuery("");
    }
  };

  return <section className="ax-theme-section axlab" aria-labelledby="axlab-title"
    style={{ "--axlab-accent": accent } as CSSProperties} onKeyDown={handleLabKeyDown}>
    <div className="ax-theme-section-heading axlab-heading">
      <div>
        <strong id="axlab-title">Interactive Experience Lab</strong>
        <small>Live previews · safe to explore · no manufacturing records are changed</small>
      </div>
      <span className="axlab-state"><i /> LIVE PREVIEW</span>
    </div>
    <div className="axlab-intro">
      <div>
        <b>{styleLabel}</b>
        <span>Active design language · {surfaceTreatment} surfaces</span>
      </div>
      <button type="button" className="button-quiet compact-button" onClick={() => {
        setSaved(false); setUndoReady(false); setSkeleton(false);
        setCommandOpen(false); setCommandQuery(""); setActivePanel("overview");
        setReducedPreview(false); setHighContrast(false); setIntensity(62);
        setMetric("output"); setTilt({ x: 0, y: 0 }); setReplay(value => value + 1);
        setNotice("All local preview controls have been reset.");
      }}><RotateCcw size={13} /> Reset lab</button>
    </div>
    <div className="axlab-tabs" role="tablist" aria-label="Experience Lab categories">
      {tabs.map(item => {
        const Icon = item.icon;
        return <button key={item.id} type="button" role="tab" aria-selected={tab === item.id}
          className={tab === item.id ? "is-active" : ""}
          onClick={() => setTab(item.id)}>
          <Icon size={14} /><span>{item.label}</span>
        </button>;
      })}
    </div>
    <div className="axlab-stage-toolbar">
      <span>PREVIEW CANVAS</span>
      <div role="group" aria-label="Preview width">
        {(["desktop", "tablet", "phone"] as const).map(value =>
          <button type="button" key={value} aria-pressed={viewport === value}
            className={viewport === value ? "is-active" : ""}
            onClick={() => setViewport(value)}>{value}</button>
        )}
      </div>
    </div>
    <div className={"axlab-stage" + (highContrast ? " is-high-contrast" : "")}
      data-viewport={viewport} style={{ maxWidth: stageWidth }}>
      <div className="axlab-stage-caption">
        <span>{tabs.find(item => item.id === tab)?.description}</span>
        <small>{viewport.toUpperCase()} VIEW</small>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab} className={"axlab-panel axlab-panel-" + tab}
          initial={staticPreview ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: staticPreview ? 0 : 0.18 }}>
          {tab === "interactions" && <div className="axlab-interaction-grid">
            <article className="axlab-demo-card axlab-demo-primary">
              <div className="axlab-card-heading"><b>Optimistic save + undo</b><small>CONFIRMATION</small></div>
              <p>Try a local action. Undo reverses the preview state immediately.</p>
              <div className="axlab-action-row">
                <button type="button" className="button-primary" onClick={() => {
                  setSaved(true); setUndoReady(true); announce("Preview saved. You can undo this local change.");
                }}><Check size={14} /> {saved ? "Saved" : "Save layout"}</button>
                <button type="button" className="button-quiet" disabled={!undoReady}
                  onClick={() => { setSaved(false); setUndoReady(false); announce("Preview change undone."); }}>
                  <Undo2 size={14} /> Undo
                </button>
              </div>
              <span className={"axlab-inline-state" + (saved ? " is-success" : "")}>{saved ? "✓ Layout saved in this preview" : "No changes saved"}</span>
            </article>
            <article className="axlab-demo-card">
              <div className="axlab-card-heading"><b>Skeleton / loading state</b><small>PROGRESSIVE</small></div>
              <p>Switch between stable content and a loading placeholder.</p>
              <button type="button" className="button-quiet compact-button" onClick={() => setSkeleton(value => !value)}>
                {skeleton ? "Show content" : "Show skeleton"}
              </button>
              <div className="axlab-skeleton-area" aria-live="polite">
                {skeleton ? <><i /><i /><i /></> : <><strong>Production summary</strong><span>Ready · 12 operations in view</span></>}
              </div>
            </article>
            <article className="axlab-demo-card">
              <div className="axlab-card-heading"><b>Command menu</b><small>⌘ / CTRL PATTERN</small></div>
              <p>Search common workspaces and actions in one place.</p>
              <button type="button" className="button-quiet axlab-command-trigger"
                aria-expanded={commandOpen} onClick={() => { setCommandOpen(value => !value); setCommandQuery(""); }}>
                <Command size={14} /> Search actions <kbd>Ctrl K</kbd>
              </button>
              {commandOpen && <div className="axlab-command-menu">
                <input autoFocus value={commandQuery} onChange={event => setCommandQuery(event.target.value)}
                  placeholder="Search actions…" aria-label="Search command actions" />
                {filteredCommands.length ? filteredCommands.map(item =>
                  <button type="button" key={item.id} onClick={() => {
                    setCommandOpen(false); announce(item.label + " selected in preview.");
                  }}><span>{item.label}</span><small>{item.detail}</small></button>
                ) : <p>No matching actions.</p>}
              </div>}
            </article>
            <article className="axlab-demo-card">
              <div className="axlab-card-heading"><b>Contextual tabs</b><small>DISCLOSURE</small></div>
              <div className="axlab-mini-tabs" role="tablist" aria-label="Sample panel">
                {["overview", "quality", "history"].map(item =>
                  <button type="button" key={item} role="tab" aria-selected={activePanel === item}
                    onClick={() => setActivePanel(item)}>{item}</button>
                )}
              </div>
              <motion.div key={activePanel} className="axlab-tab-content" initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }} transition={{ duration: reducedPreview ? 0 : 0.16 }}>
                <b>{activePanel === "overview" ? "At-a-glance" : activePanel === "quality" ? "Inspection status" : "Revision history"}</b>
                <span>{activePanel === "overview" ? "Only the next useful detail is shown." : activePanel === "quality" ? "12 checks · 11 accepted · 1 review" : "Last update · Today, 09:30"}</span>
              </motion.div>
            </article>
          </div>}

          {tab === "motion" && <div className="axlab-motion-grid">
            <article className="axlab-demo-card">
              <div className="axlab-card-heading"><b>Interruptible transition</b><small>REPLAY</small></div>
              <p>Replay the motion at any point. It does not block other controls.</p>
              <div className="axlab-motion-track">
                <motion.div key={replay} className="axlab-motion-object"
                  initial={{ x: staticPreview ? 0 : -70, opacity: 0.35, scale: 0.92 }}
                  animate={{ x: 0, opacity: 1, scale: 1 }}
                  transition={staticPreview ? { duration: 0 } : { type: "spring", stiffness: 390, damping: 28 }} />
              </div>
              <button type="button" className="button-quiet compact-button" onClick={() => setReplay(value => value + 1)}>
                <Play size={13} /> Replay transition
              </button>
            </article>
            <article className="axlab-demo-card">
              <div className="axlab-card-heading"><b>Useful feedback</b><small>PRESS / RELEASE</small></div>
              <p>Buttons respond to touch and keyboard as well as pointer input.</p>
              <button type="button" className="axlab-spring-button" onClick={() => announce("Action confirmed with tactile feedback.")}>
                Press to confirm <ArrowRight size={15} />
              </button>
            </article>
            <article className="axlab-demo-card axlab-demo-wide">
              <div className="axlab-card-heading"><b>Directional reveal</b><small>STATE CHANGE</small></div>
              <div className="axlab-direction-row">
                <span>Process queued</span><motion.i animate={{ x: staticPreview ? 0 : [0, 5, 0] }}
                  transition={staticPreview ? { duration: 0 } : { repeat: Infinity, duration: 1.8 }} />
                <strong>Ready for review</strong>
              </div>
              <p>Motion explains progress; state labels remain visible without animation.</p>
            </article>
            <label className="axlab-motion-toggle">
              <input type="checkbox" checked={reducedPreview} onChange={event => setReducedPreview(event.target.checked)} />
              <span><b>Preview reduced motion</b><small>Local to this lab; does not change device settings</small></span>
            </label>
          </div>}

          {tab === "effects" && <div className="axlab-effects-grid">
            <article className="axlab-demo-card axlab-effect-tile axlab-effect-glass">
              <span className="axlab-effect-label">LIQUID GLASS</span>
              <b>Layered workspace</b><small>Blur and translucency are confined to this preview.</small>
            </article>
            <article className="axlab-demo-card axlab-effect-tile axlab-effect-holo">
              <span className="axlab-effect-label">HOLOGRAPHIC</span>
              <b>Material response</b><small>Pointer hover reveals a restrained spectral finish.</small>
            </article>
            <article className="axlab-demo-card axlab-effect-tile axlab-effect-crt">
              <span className="axlab-effect-label">CRT / SCANLINE</span>
              <b>Technical console</b><small>Decorative treatment only; text remains selectable.</small>
            </article>
            <article className="axlab-demo-card axlab-particle-card">
              <div className="axlab-card-heading"><b>Interactive particle field</b><small>CANVAS</small></div>
              <ParticlePreview intensity={intensity} staticMode={staticPreview} />
              <label className="axlab-range-label">Effect intensity <b>{intensity}%</b>
                <input type="range" min="10" max="100" step="5" value={intensity}
                  onChange={event => setIntensity(Number(event.target.value))} />
              </label>
            </article>
          </div>}

          {tab === "spatial" && <div className="axlab-spatial-grid">
            <article className="axlab-demo-card axlab-spatial-demo">
              <div className="axlab-card-heading"><b>Pointer-responsive 3D card</b><small>CSS PERSPECTIVE</small></div>
              <p>Move across the card or drag a finger to explore depth.</p>
              <div className="axlab-tilt-stage" onPointerMove={event => {
                const rect = event.currentTarget.getBoundingClientRect();
                setTilt({
                  x: ((event.clientX - rect.left) / rect.width - 0.5) * 18,
                  y: -((event.clientY - rect.top) / rect.height - 0.5) * 14
                });
              }} onPointerLeave={() => setTilt({ x: 0, y: 0 })}>
                <div className="axlab-tilt-card" style={{ transform: "perspective(760px) rotateX(" + tilt.y + "deg) rotateY(" + tilt.x + "deg)" }}>
                  <span>AXIMACH · PROCESS INTELLIGENCE</span>
                  <b>Live route model</b>
                  <small>3D depth preview</small>
                  <i /><i /><i />
                </div>
              </div>
            </article>
            <article className="axlab-demo-card axlab-spatial-note">
              <div className="axlab-card-heading"><b>Depth and hierarchy</b><small>SPATIAL UI</small></div>
              <div className="axlab-depth-stack"><i /><i /><i /><b>Primary workspace</b></div>
              <p>Elevation separates navigation, the active workspace and supporting detail.</p>
              <span className="axlab-inline-state">No WebGL renderer required for this preview</span>
            </article>
          </div>}

          {tab === "data" && <div className="axlab-data-grid">
            <article className="axlab-demo-card axlab-chart-card">
              <div className="axlab-card-heading"><b>Interactive data preview</b><small>ILLUSTRATIVE DATA</small></div>
              <div className="axlab-metric-switch" role="group" aria-label="Sample metric">
                {(Object.keys(sampleMetrics) as Array<keyof typeof sampleMetrics>).map(key =>
                  <button type="button" key={key} aria-pressed={metric === key}
                    className={metric === key ? "is-active" : ""} onClick={() => setMetric(key)}>
                    {sampleMetrics[key].label}
                  </button>
                )}
              </div>
              <div className="axlab-chart-summary"><b>{sampleMetrics[metric].value}</b><span>{sampleMetrics[metric].suffix}</span></div>
              <div className="axlab-bar-chart" role="img" aria-label={sampleMetrics[metric].label + " trend, illustrative values"}>
                {sampleMetrics[metric].values.map((value, index) =>
                  <i key={index} style={{ height: value + "%" }} title={"Sample period " + (index + 1) + ": " + value} />
                )}
              </div>
              <p className="axlab-chart-footnote">Illustrative sample only · never factory telemetry or a saved AXIMACH record</p>
            </article>
            <article className="axlab-demo-card axlab-flow-card">
              <div className="axlab-card-heading"><b>Readable process flow</b><small>RELATIONSHIPS</small></div>
              <div className="axlab-flow-row">
                <span>Plan</span><i aria-hidden="true" /><span>Machine</span><i aria-hidden="true" /><span>Inspect</span>
              </div>
              <p>Directional relationships use separate node spacing and a dedicated connector lane.</p>
              <span className="axlab-inline-state is-success">3 steps · 2 directed links · no crossing arrows</span>
            </article>
          </div>}


          {tab === "accessibility" && <div className="axlab-access-grid">
            <article className="axlab-demo-card">
              <div className="axlab-card-heading"><b>Contrast preview</b><small>READABILITY</small></div>
              <p>Compare default and stronger contrast for dense operational labels.</p>
              <button type="button" className="button-quiet compact-button" aria-pressed={highContrast}
                onClick={() => setHighContrast(value => !value)}>{highContrast ? "Use standard contrast" : "Use high contrast"}</button>
              <div className="axlab-contrast-sample"><b>Inspection status</b><span>ACCEPTED · 24 / 24 characteristics</span><small>Text and state are both communicated.</small></div>
            </article>
            <article className="axlab-demo-card">
              <div className="axlab-card-heading"><b>Keyboard-friendly controls</b><small>FOCUS VISIBLE</small></div>
              <p>Tab through these controls. Focus rings remain visible and labels are explicit.</p>
              <div className="axlab-action-row">
                <button type="button" className="button-quiet" onClick={() => announce("Keyboard action activated.")}>Action</button>
                <button type="button" className="button-primary" onClick={() => announce("Accessible confirmation activated.")}>Confirm</button>
              </div>
              <label className="axlab-check-row"><input type="checkbox" defaultChecked /> <span>Include accessible status text</span></label>
            </article>
            <article className="axlab-demo-card axlab-demo-wide">
              <div className="axlab-card-heading"><b>Touch target and safe spacing</b><small>MOBILE FIRST</small></div>
              <div className="axlab-touch-targets"><button type="button" onClick={() => announce("Large target activated.")}>Large touch target</button><button type="button" onClick={() => announce("Secondary target activated.")}>Secondary</button></div>
              <p>Controls retain usable spacing at the phone preview width. Hover is never required.</p>
            </article>
          </div>}
        </motion.div>
      </AnimatePresence>
    </div>
    <div className="axlab-status" role="status" aria-live="polite">
      <span><i /> {notice}</span>
      {commandOpen && <button type="button" onClick={() => setCommandOpen(false)}>Close command menu</button>}
    </div>
    <p className="axlab-footnote">This lab contains working preview interactions. It does not imply that every portfolio/VFX technique is enabled in production workspaces. GPU-heavy shaders, WebXR, audio-reactive scenes and unverified third-party effects remain gated until separately engineered and tested.</p>
  </section>;
}
