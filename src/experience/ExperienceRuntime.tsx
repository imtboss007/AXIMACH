import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import {
  EXPERIENCE_CHANGE_EVENT, readExperiencePreferences,
  type AxExperiencePreferences, type AxMotionMode
} from "./experiencePreferences";
import { resolveEnabledVfx, type VfxRuntimeCapabilities } from "./vfxRegistry";

interface RuntimeCapabilities extends VfxRuntimeCapabilities {
  saveData: boolean;
  coarsePointer: boolean;
  visible: boolean;
}

interface ExperienceContextValue {
  preferences: AxExperiencePreferences;
  capabilities: RuntimeCapabilities;
  effectiveMotion: Exclude<AxMotionMode, "system">;
  enabledVfx: string[];
}

const ExperienceContext = createContext<ExperienceContextValue | null>(null);

function detectCapabilities(): RuntimeCapabilities {
  if (typeof window === "undefined") {
    return { reducedMotion: false, lowPower: false, webgl2: false, saveData: false, coarsePointer: false, visible: true };
  }
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    hardwareConcurrency?: number;
    connection?: { saveData?: boolean };
  };
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const coarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  const saveData = nav.connection?.saveData === true;
  const lowHardware = (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4)
    || (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 4);
  let webgl2 = false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    webgl2 = Boolean(gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    canvas.width = 1;
    canvas.height = 1;
  } catch { webgl2 = false; }
  return {
    reducedMotion,
    lowPower: saveData || lowHardware,
    webgl2,
    saveData,
    coarsePointer,
    visible: document.visibilityState !== "hidden"
  };
}

function resolveMotion(mode: AxMotionMode, reducedMotion: boolean): Exclude<AxMotionMode, "system"> {
  if (reducedMotion || mode === "reduced") return "reduced";
  return mode === "system" ? "balanced" : mode;
}

export function AximachExperienceProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState(readExperiencePreferences);
  const [capabilities, setCapabilities] = useState(detectCapabilities);

  useEffect(() => {
    const refresh = () => {
      setPreferences(readExperiencePreferences());
      setCapabilities(detectCapabilities());
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === "aximach.experience.preferences.v1" || event.key === null) refresh();
    };
    window.addEventListener(EXPERIENCE_CHANGE_EVENT, refresh);
    window.addEventListener("storage", onStorage);
    window.addEventListener("resize", refresh, { passive: true });
    document.addEventListener("visibilitychange", refresh);
    const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    motionQuery?.addEventListener?.("change", refresh);
    const connection = (navigator as Navigator & { connection?: EventTarget }).connection;
    connection?.addEventListener?.("change", refresh);
    return () => {
      window.removeEventListener(EXPERIENCE_CHANGE_EVENT, refresh);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("resize", refresh);
      document.removeEventListener("visibilitychange", refresh);
      motionQuery?.removeEventListener?.("change", refresh);
      connection?.removeEventListener?.("change", refresh);
    };
  }, []);

  const effectiveMotion = resolveMotion(preferences.motion, capabilities.reducedMotion);
  const enabledVfx = useMemo(
    () => capabilities.visible ? resolveEnabledVfx(preferences.vfx, capabilities).map(effect => effect.id) : [],
    [preferences.vfx, capabilities]
  );

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.axMotion = effectiveMotion;
    root.dataset.axVfx = enabledVfx.length ? preferences.vfx : "off";
    root.dataset.axVfxEffects = enabledVfx.join(" ");
    root.dataset.axLowPower = String(capabilities.lowPower);
    root.dataset.axReducedMotion = String(capabilities.reducedMotion || effectiveMotion === "reduced");
    root.style.setProperty("--ax-motion-scale", String(preferences.motionScale));
    root.style.setProperty("--ax-motion-fast", `${120 * preferences.motionScale}ms`);
    root.style.setProperty("--ax-motion-standard", `${180 * preferences.motionScale}ms`);
    root.style.setProperty("--ax-motion-slow", `${260 * preferences.motionScale}ms`);
  }, [effectiveMotion, enabledVfx, preferences.motionScale, preferences.vfx, capabilities.lowPower, capabilities.reducedMotion]);

  const value = useMemo<ExperienceContextValue>(() => ({
    preferences, capabilities, effectiveMotion, enabledVfx
  }), [preferences, capabilities, effectiveMotion, enabledVfx]);

  return <MotionConfig reducedMotion={effectiveMotion === "reduced" ? "always" : "never"}
    transition={{ type: "spring", duration: 0.22 * preferences.motionScale, bounce: effectiveMotion === "expressive" ? 0.18 : 0.06 }}>
    <ExperienceContext.Provider value={value}>{children}</ExperienceContext.Provider>
  </MotionConfig>;
}

export function useAximachExperience(): ExperienceContextValue {
  const context = useContext(ExperienceContext);
  if (!context) throw new Error("useAximachExperience must be used inside AximachExperienceProvider");
  return context;
}
