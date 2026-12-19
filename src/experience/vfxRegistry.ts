import type { AxVfxMode } from "./experiencePreferences";

export type VfxCost = "low" | "medium" | "high";
export type VfxSurface = "controls" | "graphs" | "hero" | "showcase" | "workspaces";

export interface VfxRuntimeCapabilities {
  reducedMotion: boolean;
  lowPower: boolean;
  webgl2: boolean;
}

export interface VfxEffectDefinition {
  id: string;
  label: string;
  description: string;
  minimumMode: Exclude<AxVfxMode, "off">;
  cost: VfxCost;
  surfaces: VfxSurface[];
  requiresWebGL: boolean;
  status: "active" | "planned";
}

/**
 * One inventory for visual effects. Only active effects can enter the runtime.
 * Planned GPU-heavy effects remain visible to engineering but are never executed.
 */
export const AXIMACH_VFX_REGISTRY: readonly VfxEffectDefinition[] = [
  {
    id: "focus-halo",
    label: "Precision focus halo",
    description: "Subtle focus and selected-state emphasis on interactive controls",
    minimumMode: "ambient",
    cost: "low",
    surfaces: ["controls", "workspaces"],
    requiresWebGL: false,
    status: "active"
  },
  {
    id: "route-flow-emphasis",
    label: "Route relationship emphasis",
    description: "Clarifies selected React Flow relationships without changing route data",
    minimumMode: "ambient",
    cost: "low",
    surfaces: ["graphs"],
    requiresWebGL: false,
    status: "active"
  },
  {
    id: "workspace-surface-hover",
    label: "Workspace surface depth",
    description: "A restrained hover/focus lift for cards and panels across the operational workspaces",
    minimumMode: "ambient",
    cost: "low",
    surfaces: ["workspaces"],
    requiresWebGL: false,
    status: "active"
  },
  {
    id: "factory-process-flow",
    label: "Factory cell focus",
    description: "Subtle selected-cell emphasis in the isometric factory workcell map",
    minimumMode: "ambient",
    cost: "low",
    surfaces: ["workspaces"],
    requiresWebGL: false,
    status: "active"
  },
  {
    id: "sequence-flow-activity",
    label: "Live sequence progress",
    description: "A fine highlight follows only saved progress on running production stages",
    minimumMode: "ambient",
    cost: "low",
    surfaces: ["graphs", "workspaces"],
    requiresWebGL: false,
    status: "active"
  },
  {
    id: "factory-route-dynamics",
    label: "Saved route-flow animation",
    description: "Animates only selected saved relationships in the schematic factory map",
    minimumMode: "ambient",
    cost: "low",
    surfaces: ["graphs", "workspaces"],
    requiresWebGL: false,
    status: "active"
  },
  {
    id: "operational-status-glow",
    label: "Operational status emphasis",
    description: "Adds a subtle non-colour-only outline to focused operational status controls",
    minimumMode: "ambient",
    cost: "low",
    surfaces: ["controls", "workspaces"],
    requiresWebGL: false,
    status: "active"
  },
  {
    id: "hero-light-sweep",
    label: "Hero surface light sweep",
    description: "A restrained material highlight limited to the AXIMACH hero sphere",
    minimumMode: "showcase",
    cost: "medium",
    surfaces: ["hero", "showcase"],
    requiresWebGL: false,
    status: "active"
  },
  {
    id: "particle-field",
    label: "Particle field",
    description: "Future opt-in particle effect; renderer and performance budget are not yet implemented",
    minimumMode: "showcase",
    cost: "high",
    surfaces: ["showcase"],
    requiresWebGL: true,
    status: "planned"
  },
  {
    id: "flow-field",
    label: "Manufacturing flow field",
    description: "Future process-flow visualization; not enabled until a data-bound renderer exists",
    minimumMode: "showcase",
    cost: "high",
    surfaces: ["showcase", "graphs"],
    requiresWebGL: true,
    status: "planned"
  },
  {
    id: "volumetric-lighting",
    label: "Volumetric lighting",
    description: "Future showcase-only effect; no shader is registered",
    minimumMode: "showcase",
    cost: "high",
    surfaces: ["showcase"],
    requiresWebGL: true,
    status: "planned"
  }
] as const;

const MODE_RANK: Record<AxVfxMode, number> = { off: 0, ambient: 1, showcase: 2 };

/** Returns only implemented effects that pass the user, motion and device gates. */
export function resolveEnabledVfx(
  mode: AxVfxMode,
  capabilities: VfxRuntimeCapabilities
): VfxEffectDefinition[] {
  if (mode === "off" || capabilities.reducedMotion) return [];
  return AXIMACH_VFX_REGISTRY.filter(effect =>
    effect.status === "active" &&
    MODE_RANK[mode] >= MODE_RANK[effect.minimumMode] &&
    (!capabilities.lowPower || effect.cost === "low") &&
    (!effect.requiresWebGL || capabilities.webgl2)
  );
}
