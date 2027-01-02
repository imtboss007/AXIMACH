export type AxMotionMode = "system" | "reduced" | "balanced" | "expressive";
export type AxVfxMode = "off" | "ambient" | "showcase";

export interface AxExperiencePreferences {
  motion: AxMotionMode;
  motionScale: number;
  vfx: AxVfxMode;
}

export const EXPERIENCE_STORAGE_KEY = "aximach.experience.preferences.v1";
export const EXPERIENCE_CHANGE_EVENT = "aximach:experience-preferences-change";

export const DEFAULT_EXPERIENCE_PREFERENCES: AxExperiencePreferences = {
  motion: "system",
  motionScale: 1,
  vfx: "ambient"
};

function isMotionMode(value: unknown): value is AxMotionMode {
  return value === "system" || value === "reduced" || value === "balanced" || value === "expressive";
}

function isVfxMode(value: unknown): value is AxVfxMode {
  return value === "off" || value === "ambient" || value === "showcase";
}

export function normalizeExperiencePreferences(value: unknown): AxExperiencePreferences {
  const source = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const rawScale = typeof source.motionScale === "number" ? source.motionScale : Number(source.motionScale);
  return {
    motion: isMotionMode(source.motion) ? source.motion : DEFAULT_EXPERIENCE_PREFERENCES.motion,
    motionScale: Number.isFinite(rawScale) ? Math.min(1.25, Math.max(0.8, rawScale)) : 1,
    vfx: isVfxMode(source.vfx) ? source.vfx : DEFAULT_EXPERIENCE_PREFERENCES.vfx
  };
}

export function readExperiencePreferences(): AxExperiencePreferences {
  if (typeof window === "undefined") return DEFAULT_EXPERIENCE_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(EXPERIENCE_STORAGE_KEY);
    return raw ? normalizeExperiencePreferences(JSON.parse(raw)) : DEFAULT_EXPERIENCE_PREFERENCES;
  } catch {
    return DEFAULT_EXPERIENCE_PREFERENCES;
  }
}

/** Persists only visual-experience preferences; manufacturing records are never touched. */
export function saveExperiencePreferences(
  patch: Partial<AxExperiencePreferences>
): AxExperiencePreferences {
  const next = normalizeExperiencePreferences({ ...readExperiencePreferences(), ...patch });
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(EXPERIENCE_STORAGE_KEY, JSON.stringify(next)); } catch { /* storage may be unavailable */ }
    window.dispatchEvent(new CustomEvent<AxExperiencePreferences>(EXPERIENCE_CHANGE_EVENT, { detail: next }));
  }
  return next;
}
