import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Monitor, Palette, RotateCcw } from "lucide-react";
import { DESIGN_STYLE_PRESETS } from "./visualExperience.mjs";
import ExperienceControls from "./experience/ExperienceControls";
import {
  DEFAULT_MODULE_EXPERIENCE_PREFERENCES,
  readModuleExperiencePreferences,
  saveModuleExperiencePreferences,
  type AxModuleExperiencePreferences
} from "./experience/moduleExperiencePreferences";
import "./settings-workspace.css";

type SectionId = "appearance" | "workspace" | "dashboard" | "spatial" | "motion";
type DashboardView = "command" | "production" | "network" | "insights";
type DashboardBackground = "op-art" | "silk" | "paper" | "smoke" | "sunlight" | "halftone" | "grain" | "mat" | "gradient" | "neon" | "ink" | "night" | "plaster" | "window" | "renaissance";
type OrbMode = "sphere" | "cube" | "vortex" | "molecular" | "orbit" | "mesh" | "holographic" | "radial" | "particle" | "industrial" | "kinetic" | "multi-core";
type OrbSpeed = "Slow" | "Normal" | "Fast";

const DASHBOARD_KEY = "aximach.dashboard.experience.v2";
const ORB_KEYS = ["aximach.command-centre.orb.preferences.v1", "aximach.orb.preferences.v1"] as const;
const sections: Array<{ id: SectionId; title: string; detail: string }> = [
  { id: "appearance", title: "Appearance", detail: "Colours and design language" },
  { id: "workspace", title: "Workspace", detail: "Density, width and controls" },
  { id: "dashboard", title: "Dashboard", detail: "Default view and visible panels" },
  { id: "spatial", title: "3D workspace", detail: "Geometry and rotation" },
  { id: "motion", title: "Motion & effects", detail: "Feedback and reduced motion" }
];
const backgrounds: Array<{ id: DashboardBackground; label: string }> = [
  { id: "op-art", label: "Op-art" }, { id: "silk", label: "Silk" }, { id: "paper", label: "Paper" },
  { id: "smoke", label: "Smoke" }, { id: "sunlight", label: "Sunlight" }, { id: "halftone", label: "Halftone" },
  { id: "grain", label: "Grain" }, { id: "mat", label: "Cutting mat" }, { id: "gradient", label: "Grainy gradient" },
  { id: "neon", label: "Neon" }, { id: "ink", label: "Ink" }, { id: "night", label: "Night vision" },
  { id: "plaster", label: "Plaster" }, { id: "window", label: "Window" }, { id: "renaissance", label: "Renaissance" }
];
const orbModes: Array<{ id: OrbMode; label: string }> = [
  { id: "industrial", label: "Industrial topology" }, { id: "mesh", label: "Digital mesh" },
  { id: "molecular", label: "Molecular network" }, { id: "cube", label: "Geometric cube" },
  { id: "holographic", label: "Holographic" }, { id: "sphere", label: "Classic sphere" },
  { id: "vortex", label: "Vortex" }, { id: "orbit", label: "Orbiting core" },
  { id: "radial", label: "Radial command" }, { id: "particle", label: "Particle field" },
  { id: "kinetic", label: "Kinetic geometry" }, { id: "multi-core", label: "Multi-core" }
];

interface DashboardPreferences {
  view: DashboardView;
  density: "comfortable" | "balanced" | "compact";
  showPriority: boolean;
  showRoute: boolean;
  background: DashboardBackground;
}
interface OrbPreferences {
  mode: OrbMode;
  speed: OrbSpeed;
  autoRotate: boolean;
  reduceMotion: boolean;
  sphereSize: number;
  orbitIntensity: number;
  moduleRotationEnabled: boolean;
  recordRotationEnabled: boolean;
  zoomed: boolean;
}
function readDashboardPreferences(): DashboardPreferences {
  const defaults: DashboardPreferences = { view: "command", density: "balanced", showPriority: true, showRoute: true, background: "mat" };
  try {
    const raw = localStorage.getItem(DASHBOARD_KEY);
    const source = raw ? JSON.parse(raw) as Record<string, unknown> : {};
    const validViews: DashboardView[] = ["command", "production", "network", "insights"];
    const validBackgrounds = backgrounds.map(item => item.id);
    return {
      view: validViews.includes(source.view as DashboardView) ? source.view as DashboardView : defaults.view,
      density: source.density === "compact" || source.density === "comfortable" || source.density === "balanced" ? source.density : defaults.density,
      showPriority: typeof source.showPriority === "boolean" ? source.showPriority : defaults.showPriority,
      showRoute: typeof source.showRoute === "boolean" ? source.showRoute : defaults.showRoute,
      background: validBackgrounds.includes(source.background as DashboardBackground) ? source.background as DashboardBackground : defaults.background
    };
  } catch { return defaults; }
}
function writeDashboardPreferences(next: DashboardPreferences) {
  try { localStorage.setItem(DASHBOARD_KEY, JSON.stringify(next)); } catch { /* current session remains usable */ }
}
function readOrbPreferences(): OrbPreferences {
  const defaults: OrbPreferences = {
    mode: "industrial", speed: "Normal", autoRotate: false, reduceMotion: false,
    sphereSize: 1, orbitIntensity: .8, moduleRotationEnabled: true, recordRotationEnabled: true, zoomed: false
  };
  try {
    const raw = localStorage.getItem(ORB_KEYS[0]) || localStorage.getItem(ORB_KEYS[1]);
    const source = raw ? JSON.parse(raw) as Record<string, unknown> : {};
    const modes = orbModes.map(item => item.id);
    return {
      mode: modes.includes(source.mode as OrbMode) ? source.mode as OrbMode : defaults.mode,
      speed: source.speed === "Slow" || source.speed === "Normal" || source.speed === "Fast" ? source.speed : defaults.speed,
      autoRotate: typeof source.autoRotate === "boolean" ? source.autoRotate : defaults.autoRotate,
      reduceMotion: source.reduceMotion === true,
      sphereSize: Number.isFinite(Number(source.sphereSize)) ? Math.max(.6, Math.min(1.12, Number(source.sphereSize))) : defaults.sphereSize,
      orbitIntensity: Number.isFinite(Number(source.orbitIntensity)) ? Math.max(0, Math.min(1, Number(source.orbitIntensity))) : defaults.orbitIntensity,
      moduleRotationEnabled: source.moduleRotationEnabled !== false,
      recordRotationEnabled: source.recordRotationEnabled !== false,
      zoomed: source.zoomed === true
    };
  } catch { return defaults; }
}

export default function SettingsWorkspace({
  themeLabel, designStyleId, onOpenThemeStudio
}: { themeLabel: string; designStyleId: string; onOpenThemeStudio: () => void }) {
  const [section, setSection] = useState<SectionId>("appearance");
  const [workspace, setWorkspace] = useState<AxModuleExperiencePreferences>(readModuleExperiencePreferences);
  const [dashboard, setDashboard] = useState<DashboardPreferences>(readDashboardPreferences);
  const [orb, setOrb] = useState<OrbPreferences>(readOrbPreferences);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.axDensity = workspace.density;
    root.dataset.axWorkspaceWidth = workspace.width;
    root.dataset.axControlSize = workspace.controls;
  }, [workspace]);

  const updateWorkspace = (patch: Partial<AxModuleExperiencePreferences>) => {
    const next = saveModuleExperiencePreferences(patch);
    setWorkspace(next);
    if (patch.density) setDashboard(current => {
      const updated = { ...current, density: next.density };
      writeDashboardPreferences(updated);
      return updated;
    });
  };
  const updateDashboard = (patch: Partial<DashboardPreferences>) => setDashboard(current => {
    const next = { ...current, ...patch };
    writeDashboardPreferences(next);
    return next;
  });
  const updateOrb = (patch: Partial<OrbPreferences>) => setOrb(current => {
    const next = { ...current, ...patch };
    const encoded = JSON.stringify(next);
    for (const key of ORB_KEYS) {
      try { localStorage.setItem(key, encoded); } catch { /* preferences stay active in this session */ }
    }
    return next;
  });
  const styleLabel = DESIGN_STYLE_PRESETS.find(item => item.id === designStyleId)?.label ?? "Industrial Engineering";

  return <section className="workspace-page axsettings" data-testid="settings-workspace">
    <header className="axsettings-header">
      <div>
        <span className="axsettings-eyebrow">AXIMACH / SYSTEM</span>
        <h1>Settings</h1>
        <p>Configure the workstation once. Operational screens stay focused on manufacturing work.</p>
      </div>
      <span className="axsettings-device-state"><Monitor size={14}/> DEVICE PREFERENCES</span>
    </header>
    <div className="axsettings-layout">
      <nav className="axsettings-nav" aria-label="Settings categories">
        {sections.map(item => <button type="button" key={item.id} className={section === item.id ? "is-active" : ""}
          aria-current={section === item.id ? "page" : undefined} onClick={() => setSection(item.id)}>
          <strong>{item.title}</strong><small>{item.detail}</small>
        </button>)}
      </nav>
      <div className="axsettings-content">
        {section === "appearance" && <div className="axsettings-section">
          <span className="axsettings-kicker">01 / VISUAL SYSTEM</span><h2>Appearance</h2>
          <p className="axsettings-intro">Choose the industrial palette and design language used across AXIMACH. The Theme Studio contains the full style library.</p>
          <div className="axsettings-summary-row">
            <div><small>ACTIVE COLOUR THEME</small><strong>{themeLabel}</strong></div>
            <div><small>DESIGN LANGUAGE</small><strong>{styleLabel}</strong></div>
            <button type="button" className="axsettings-primary" onClick={onOpenThemeStudio}><Palette size={15}/> Open Theme Studio <ArrowUpRight size={14}/></button>
          </div>
          <p className="axsettings-note">Theme Studio contains 25 design languages, ten coordinated palettes, appearance modes and visual reference labs.</p>
        </div>}
        {section === "workspace" && <div className="axsettings-section">
          <span className="axsettings-kicker">02 / WORKSTATION</span><h2>Workspace layout</h2>
          <p className="axsettings-intro">These preferences apply to the dashboard and all 22 manufacturing modules.</p>
          <div className="axsettings-fields">
            <label className="axsettings-field"><span>Information density</span>
              <select value={workspace.density} onChange={event => updateWorkspace({ density: event.target.value as AxModuleExperiencePreferences["density"] })}>
                <option value="comfortable">Comfortable</option><option value="balanced">Balanced</option><option value="compact">Compact</option>
              </select><small>Controls spacing in registers, forms and operational panels.</small>
            </label>
            <label className="axsettings-field"><span>Workspace width</span>
              <select value={workspace.width} onChange={event => updateWorkspace({ width: event.target.value as AxModuleExperiencePreferences["width"] })}>
                <option value="standard">Standard width</option><option value="wide">Expanded width</option>
              </select><small>Use more of the available desktop workspace.</small>
            </label>
            <label className="axsettings-field"><span>Touch controls</span>
              <select value={workspace.controls} onChange={event => updateWorkspace({ controls: event.target.value as AxModuleExperiencePreferences["controls"] })}>
                <option value="standard">Standard controls</option><option value="touch">Larger 44px touch targets</option>
              </select><small>Improves tapping accuracy on phones and tablets.</small>
            </label>
          </div>
          <button type="button" className="axsettings-reset"
            disabled={workspace.density === DEFAULT_MODULE_EXPERIENCE_PREFERENCES.density && workspace.width === DEFAULT_MODULE_EXPERIENCE_PREFERENCES.width && workspace.controls === DEFAULT_MODULE_EXPERIENCE_PREFERENCES.controls}
            onClick={() => updateWorkspace(DEFAULT_MODULE_EXPERIENCE_PREFERENCES)}><RotateCcw size={13}/> Reset workspace layout</button>
        </div>}
        {section === "dashboard" && <div className="axsettings-section">
          <span className="axsettings-kicker">03 / COMMAND VIEW</span><h2>Dashboard defaults</h2>
          <p className="axsettings-intro">Choose what opens first and which supporting panels remain visible. These options are not shown on the dashboard itself.</p>
          <div className="axsettings-fields">
            <label className="axsettings-field"><span>Opening view</span>
              <select value={dashboard.view} onChange={event => updateDashboard({ view: event.target.value as DashboardView })}>
                <option value="command">Command</option><option value="production">Shop floor</option><option value="network">Network</option><option value="insights">Intelligence</option>
              </select><small>Sets the dashboard lens selected when you open Main Dashboard.</small>
            </label>
            <label className="axsettings-field"><span>Dashboard scene</span>
              <select value={dashboard.background} onChange={event => updateDashboard({ background: event.target.value as DashboardBackground })}>
                {backgrounds.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select><small>One optional surface treatment; it never changes manufacturing data.</small>
            </label>
          </div>
          <div className="axsettings-toggles">
            <label><span><strong>Priority / exception queue</strong><small>Show recorded overdue work and quality holds.</small></span>
              <input type="checkbox" checked={dashboard.showPriority} onChange={event => updateDashboard({ showPriority: event.target.checked })}/></label>
            <label><span><strong>Selected job route</strong><small>Show the selected component's recorded process route.</small></span>
              <input type="checkbox" checked={dashboard.showRoute} onChange={event => updateDashboard({ showRoute: event.target.checked })}/></label>
          </div>
          <button type="button" className="axsettings-reset" onClick={() => updateDashboard({ view: "command", density: workspace.density, showPriority: true, showRoute: true, background: "mat" })}><RotateCcw size={13}/> Reset dashboard defaults</button>
        </div>}
        {section === "spatial" && <div className="axsettings-section">
          <span className="axsettings-kicker">04 / SPATIAL DISPLAY</span><h2>3D Command Centre</h2>
          <p className="axsettings-intro">Set the starting geometry and rotation behaviour for the existing interactive manufacturing sphere.</p>
          <div className="axsettings-fields">
            <label className="axsettings-field"><span>Core geometry</span>
              <select value={orb.mode} onChange={event => updateOrb({ mode: event.target.value as OrbMode })}>
                {orbModes.map(item => <option value={item.id} key={item.id}>{item.label}</option>)}
              </select><small>Choose the shape shown when you open the 3D Command Centre.</small>
            </label>
            <label className="axsettings-field"><span>Rotation speed</span>
              <select value={orb.speed} onChange={event => updateOrb({ speed: event.target.value as OrbSpeed })}>
                <option value="Slow">Slow</option><option value="Normal">Normal</option><option value="Fast">Fast</option>
              </select><small>Applies only when automatic rotation is enabled.</small>
            </label>
          </div>
          <div className="axsettings-toggles">
            <label><span><strong>Automatic rotation</strong><small>Off by default to keep the command sphere still until you interact.</small></span>
              <input type="checkbox" checked={orb.autoRotate} onChange={event => updateOrb({ autoRotate: event.target.checked })}/></label>
            <label><span><strong>Reduce sphere motion</strong><small>Suppresses the internal sphere animation even when the device allows motion.</small></span>
              <input type="checkbox" checked={orb.reduceMotion} onChange={event => updateOrb({ reduceMotion: event.target.checked })}/></label>
          </div>
          <button type="button" className="axsettings-reset" onClick={() => updateOrb({ mode: "industrial", speed: "Normal", autoRotate: false, reduceMotion: false, sphereSize: 1, orbitIntensity: .8, moduleRotationEnabled: true, recordRotationEnabled: true, zoomed: false })}><RotateCcw size={13}/> Reset 3D display</button>
        </div>}
        {section === "motion" && <div className="axsettings-section">
          <span className="axsettings-kicker">05 / INTERACTION FEEDBACK</span><h2>Motion & visual effects</h2>
          <p className="axsettings-intro">Control interface feedback here. OS reduced-motion and low-power safeguards remain authoritative.</p>
          <ExperienceControls/>
        </div>}
      </div>
    </div>
    <footer className="axsettings-footer"><Check size={14}/> Presentation settings are stored on this device and do not alter manufacturing records, calculations or permissions.</footer>
  </section>;
}