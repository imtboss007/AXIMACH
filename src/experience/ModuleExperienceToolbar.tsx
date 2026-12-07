import { useEffect, useState } from "react";
import { ChevronDown, Palette, RotateCcw, SlidersHorizontal } from "lucide-react";
import {
  DEFAULT_MODULE_EXPERIENCE_PREFERENCES,
  MODULE_EXPERIENCE_CHANGE_EVENT,
  readModuleExperiencePreferences,
  saveModuleExperiencePreferences,
  type AxModuleExperiencePreferences
} from "./moduleExperiencePreferences";

const densityLabels = {
  comfortable: "Comfortable",
  balanced: "Balanced",
  compact: "Compact"
} as const;

/**
 * Cross-module presentation controls. One preference set is shared by all
 * manufacturing workspaces and is deliberately stored separately from records.
 */
export default function ModuleExperienceToolbar({ onOpenThemeStudio }: { onOpenThemeStudio: () => void }) {
  const [preferences, setPreferences] = useState<AxModuleExperiencePreferences>(readModuleExperiencePreferences);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const refresh = () => setPreferences(readModuleExperiencePreferences());
    const onStorage = (event: StorageEvent) => {
      if (event.key === "aximach.module.experience.v1" || event.key === null) refresh();
    };
    window.addEventListener(MODULE_EXPERIENCE_CHANGE_EVENT, refresh);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(MODULE_EXPERIENCE_CHANGE_EVENT, refresh);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.axDensity = preferences.density;
    root.dataset.axWorkspaceWidth = preferences.width;
    root.dataset.axControlSize = preferences.controls;
  }, [preferences]);

  const update = (patch: Partial<AxModuleExperiencePreferences>) => {
    setPreferences(saveModuleExperiencePreferences(patch));
  };
  const isDefault = preferences.density === DEFAULT_MODULE_EXPERIENCE_PREFERENCES.density
    && preferences.width === DEFAULT_MODULE_EXPERIENCE_PREFERENCES.width
    && preferences.controls === DEFAULT_MODULE_EXPERIENCE_PREFERENCES.controls;

  return <details className="ax-module-experience-toolbar" open={open} onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>
      <SlidersHorizontal size={14} />
      <span>Workspace view</span>
      <b>{densityLabels[preferences.density]}</b>
      <span className="ax-module-experience-scope">Applies across all modules</span>
      <ChevronDown size={14} className="ax-module-experience-chevron" />
    </summary>
    <div className="ax-module-experience-panel">
      <label>
        <span>Information density</span>
        <select value={preferences.density} onChange={event => update({ density: event.target.value as AxModuleExperiencePreferences["density"] })}>
          <option value="comfortable">Comfortable · more breathing room</option>
          <option value="balanced">Balanced · recommended</option>
          <option value="compact">Compact · more information</option>
        </select>
      </label>
      <label>
        <span>Workspace width</span>
        <select value={preferences.width} onChange={event => update({ width: event.target.value as AxModuleExperiencePreferences["width"] })}>
          <option value="standard">Standard</option>
          <option value="wide">Expanded</option>
        </select>
      </label>
      <label>
        <span>Control size</span>
        <select value={preferences.controls} onChange={event => update({ controls: event.target.value as AxModuleExperiencePreferences["controls"] })}>
          <option value="standard">Standard</option>
          <option value="touch">Large touch targets</option>
        </select>
      </label>
      <button type="button" className="button-quiet compact-button" onClick={onOpenThemeStudio}>
        <Palette size={13} /> Themes, motion &amp; VFX
      </button>
      <button type="button" className="button-quiet compact-button" disabled={isDefault}
        onClick={() => update(DEFAULT_MODULE_EXPERIENCE_PREFERENCES)}>
        <RotateCcw size={13} /> Reset view
      </button>
      <p role="status" aria-live="polite">These settings change layout and control presentation only. Manufacturing records, calculations and permissions are unchanged.</p>
    </div>
  </details>;
}
