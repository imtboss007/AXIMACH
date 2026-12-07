import { useState } from "react";
import {
  readExperiencePreferences, saveExperiencePreferences,
  type AxExperiencePreferences, type AxMotionMode, type AxVfxMode
} from "./experiencePreferences";
import { AXIMACH_VFX_REGISTRY } from "./vfxRegistry";

const motionOptions: Array<{ value: AxMotionMode; label: string }> = [
  { value: "system", label: "Follow device preference" },
  { value: "reduced", label: "Reduced motion" },
  { value: "balanced", label: "Balanced" },
  { value: "expressive", label: "Expressive feedback" }
];

const vfxOptions: Array<{ value: AxVfxMode; label: string }> = [
  { value: "off", label: "Off · maximum restraint" },
  { value: "ambient", label: "Subtle · controls and graphs" },
  { value: "showcase", label: "Showcase · hero surfaces" }
];

export default function ExperienceControls() {
  const [preferences, setPreferences] = useState<AxExperiencePreferences>(readExperiencePreferences);
  const update = (patch: Partial<AxExperiencePreferences>) => {
    setPreferences(saveExperiencePreferences(patch));
  };
  const activeEffects = AXIMACH_VFX_REGISTRY.filter(effect => effect.status === "active");
  const plannedEffects = AXIMACH_VFX_REGISTRY.filter(effect => effect.status === "planned");

  return <section className="ax-theme-section ax-experience-controls" aria-labelledby="ax-experience-controls-title">
    <div className="ax-theme-section-heading">
      <div><strong id="ax-experience-controls-title">Motion &amp; visual effects</strong>
        <small>One application-wide control surface · saved on this device</small></div>
      <span>EXPERIENCE ENGINE</span>
    </div>
    <div className="ax-experience-control-grid">
      <label className="ax-experience-field">
        <span>Motion behaviour</span>
        <select value={preferences.motion} onChange={event => update({ motion: event.target.value as AxMotionMode })}>
          {motionOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        <small>System reduced-motion preference always takes priority.</small>
      </label>
      <label className="ax-experience-field">
        <span>Motion speed · {Math.round(preferences.motionScale * 100)}%</span>
        <input type="range" min="0.8" max="1.25" step="0.05" value={preferences.motionScale}
          onChange={event => update({ motionScale: Number(event.target.value) })}
          aria-label="Motion speed" />
        <small>Changes shared feedback timing, not manufacturing calculations.</small>
      </label>
      <label className="ax-experience-field">
        <span>Visual effects</span>
        <select value={preferences.vfx} onChange={event => update({ vfx: event.target.value as AxVfxMode })}>
          {vfxOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        <small>Low-power devices, data-saver mode and reduced motion suppress effects.</small>
      </label>
    </div>
    <div className="ax-experience-registry" aria-label="Visual effect registry status">
      <div><b>{activeEffects.length} active CSS effects</b><span>{activeEffects.map(effect => effect.label).join(" · ")}</span></div>
      <div><b>{plannedEffects.length} gated future effects</b><span>{plannedEffects.map(effect => effect.label).join(" · ")}</span></div>
    </div>
    <p className="ax-experience-footnote">Operational workspaces stay restrained. Effects run only on registered surfaces; planned particle and shader effects remain disabled until their renderers and performance budgets exist.</p>
  </section>;
}
