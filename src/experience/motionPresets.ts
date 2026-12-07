export type AxMotionPresetName = "overlay" | "dialog" | "popover" | "sheet" | "list-item" | "attention" | "drawer" | "toast" | "tab" | "expand" | "page";
export type AxMotionMode = "reduced" | "balanced" | "expressive";

const AXIMACH_SPRINGS = {
  balanced: { type: "spring" as const, stiffness: 430, damping: 36, mass: 0.82 },
  expressive: { type: "spring" as const, stiffness: 520, damping: 30, mass: 0.78 }
};

const AXIMACH_EASE = [0.22, 1, 0.36, 1] as const;

/** Shared named transitions; reduced mode never moves or scales interface content. */
export function resolveAxMotionPreset(
  preset: AxMotionPresetName,
  mode: AxMotionMode,
  motionScale = 1
) {
  const scale = Number.isFinite(motionScale) ? Math.min(1.25, Math.max(0.8, motionScale)) : 1;
  if (mode === "reduced") {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1, x: 0, y: 0, scale: 1 },
      exit: { opacity: 0, x: 0, y: 0, scale: 1 },
      transition: { duration: 0.01 }
    };
  }

  const spring = mode === "expressive" ? AXIMACH_SPRINGS.expressive : AXIMACH_SPRINGS.balanced;
  const transition = preset === "overlay"
    ? { duration: 0.16 * scale, ease: AXIMACH_EASE }
    : { ...spring, stiffness: spring.stiffness / (scale * scale), damping: spring.damping / scale };

  switch (preset) {
    case "overlay":
      return { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition };
    case "dialog":
      return {
        initial: { opacity: 0, y: 14, scale: 0.97 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 7, scale: 0.985 },
        transition
      };
    case "popover":
      return {
        initial: { opacity: 0, y: -5, scale: 0.98 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: -3, scale: 0.99 },
        transition
      };
    case "sheet":
      return {
        initial: { opacity: 0, y: 26 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: 20 },
        transition
      };
    case "list-item":
      return {
        initial: { opacity: 0, y: 9 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -4 },
        transition
      };
    case "attention":
      return {
        initial: { opacity: 0, scale: 0.96 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.98 },
        transition
      };
    case "drawer":
      return {
        initial: { opacity: 0, x: 18 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: 12 },
        transition
      };
    case "toast":
      return {
        initial: { opacity: 0, y: 9, scale: 0.985 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 6, scale: 0.99 },
        transition
      };
    case "tab":
      return {
        initial: { opacity: 0, y: 4 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -3 },
        transition
      };
    case "expand":
      return {
        initial: { opacity: 0, scale: 0.985 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.99 },
        transition
      };
    case "page":
      return {
        initial: { opacity: 0, x: 8 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -5 },
        transition
      };
  }
}
