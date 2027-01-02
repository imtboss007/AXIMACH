export type ProcessSceneLabelKind =
  | "operation"
  | "material"
  | "transport"
  | "transportLeg"
  | "catalogue"
  | "core";

export interface ProcessSceneLabelCandidate {
  id: string;
  kind: ProcessSceneLabelKind;
  screen: {
    x: number;
    y: number;
    z: number;
    scale?: number;
    collision?: boolean;
  };
}

export function relaxProcessSceneLabels<T extends ProcessSceneLabelCandidate>(
  items: T[],
  width: number,
  height: number,
  responsiveWidth?: number,
  compactOperations?: boolean
): T[];

export function processSceneLabelBounds(kind: ProcessSceneLabelKind, viewportWidth: number, compactOperations?: boolean): { width: number; height: number };


export interface ProcessSceneEdgeBounds {
  width: number;
  height: number;
}

export interface ProcessSceneEdgeSegment {
  x: number;
  y: number;
  length: number;
  angle: number;
}

export function clipProcessSceneEdge(
  from: { x: number; y: number } | null | undefined,
  to: { x: number; y: number } | null | undefined,
  fromBounds?: ProcessSceneEdgeBounds | null,
  toBounds?: ProcessSceneEdgeBounds | null,
  gap?: number
): ProcessSceneEdgeSegment | null;
