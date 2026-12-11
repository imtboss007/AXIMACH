export type AxMotionPolicy = "reduced" | "balanced" | "expressive";

const AX_EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Short, capped entrance offsets for grouped interface elements. */
export function resolveAxStaggerDelay(
  index: number,
  policy: AxMotionPolicy,
  baseDelay = 0.045,
  maxDelay = 0.18
): number {
  if (policy === "reduced" || !Number.isFinite(index) || index <= 0) return 0;
  const safeBase = Number.isFinite(baseDelay) ? Math.min(0.12, Math.max(0, baseDelay)) : 0.045;
  const safeMax = Number.isFinite(maxDelay) ? Math.min(0.4, Math.max(0, maxDelay)) : 0.18;
  return Math.min(safeMax, Math.max(0, index) * safeBase);
}

/** Rolling numerical updates are brief, cancelable and fully stationary in reduced mode. */
export function resolveAxRollingNumberTransition(policy: AxMotionPolicy, motionScale = 1) {
  if (policy === "reduced") return { duration: 0, ease: AX_EASE_OUT };
  const scale = Number.isFinite(motionScale) ? Math.min(1.25, Math.max(0.8, motionScale)) : 1;
  return { duration: 0.42 * scale, ease: AX_EASE_OUT };
}

/** Resolve the pointer's location inside an interactive surface for origin-aware feedback. */
export function resolveAxPointerOrigin(
  rect: { left: number; top: number; width: number; height: number },
  clientX: number,
  clientY: number
): string {
  const percent = (value: number, start: number, size: number) => {
    if (!Number.isFinite(value) || !Number.isFinite(start) || !Number.isFinite(size) || size <= 0) return 50;
    return Math.min(100, Math.max(0, ((value - start) / size) * 100));
  };
  return `${percent(clientX, rect.left, rect.width).toFixed(1)}% ${percent(clientY, rect.top, rect.height).toFixed(1)}%`;
}
