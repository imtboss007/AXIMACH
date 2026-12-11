export type AxWorkspaceDensity = "comfortable" | "balanced" | "compact";
export type AxWorkspaceWidth = "standard" | "wide";
export type AxWorkspaceControls = "standard" | "touch";

export interface AxModuleExperiencePreferences {
  density: AxWorkspaceDensity;
  width: AxWorkspaceWidth;
  controls: AxWorkspaceControls;
}

export const MODULE_EXPERIENCE_STORAGE_KEY = "aximach.module.experience.v1";
export const MODULE_EXPERIENCE_CHANGE_EVENT = "aximach:module-experience-change";

export const DEFAULT_MODULE_EXPERIENCE_PREFERENCES: AxModuleExperiencePreferences = {
  density: "balanced",
  width: "standard",
  controls: "standard"
};

const isDensity = (value: unknown): value is AxWorkspaceDensity =>
  value === "comfortable" || value === "balanced" || value === "compact";
const isWidth = (value: unknown): value is AxWorkspaceWidth =>
  value === "standard" || value === "wide";
const isControls = (value: unknown): value is AxWorkspaceControls =>
  value === "standard" || value === "touch";

export function normalizeModuleExperiencePreferences(value: unknown): AxModuleExperiencePreferences {
  const source = value && typeof value === "object" ? value as Record<string, unknown> : {};
  return {
    density: isDensity(source.density) ? source.density : DEFAULT_MODULE_EXPERIENCE_PREFERENCES.density,
    width: isWidth(source.width) ? source.width : DEFAULT_MODULE_EXPERIENCE_PREFERENCES.width,
    controls: isControls(source.controls) ? source.controls : DEFAULT_MODULE_EXPERIENCE_PREFERENCES.controls
  };
}

export function readModuleExperiencePreferences(): AxModuleExperiencePreferences {
  if (typeof window === "undefined") return DEFAULT_MODULE_EXPERIENCE_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(MODULE_EXPERIENCE_STORAGE_KEY);
    return raw ? normalizeModuleExperiencePreferences(JSON.parse(raw)) : DEFAULT_MODULE_EXPERIENCE_PREFERENCES;
  } catch {
    return DEFAULT_MODULE_EXPERIENCE_PREFERENCES;
  }
}

/** Stores presentation-only preferences. It never reads or writes manufacturing records. */
export function saveModuleExperiencePreferences(
  patch: Partial<AxModuleExperiencePreferences>
): AxModuleExperiencePreferences {
  const next = normalizeModuleExperiencePreferences({ ...readModuleExperiencePreferences(), ...patch });
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(MODULE_EXPERIENCE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Keep the current session usable when browser storage is unavailable.
    }
    window.dispatchEvent(new CustomEvent<AxModuleExperiencePreferences>(MODULE_EXPERIENCE_CHANGE_EVENT, { detail: next }));
  }
  return next;
}
