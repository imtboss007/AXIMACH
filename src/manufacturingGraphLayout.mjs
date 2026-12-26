/** Deterministic, collision-free group grid for the Manufacturing Universe. */
export function layoutManufacturingUniverseNodes(nodes = [], groupOrder = [], options = {}) {
  const nodeWidth = Math.max(120, Number(options.nodeWidth) || 190);
  const nodeHeight = Math.max(64, Number(options.nodeHeight) || 92);
  const columns = Math.max(1, Math.floor(Number(options.columns) || 4));
  const innerColumns = Math.max(1, Math.floor(Number(options.innerColumns) || 2));
  const gapX = Math.max(8, Number(options.gapX) || 26);
  const gapY = Math.max(8, Number(options.gapY) || 28);
  const groupGapX = Math.max(16, Number(options.groupGapX) || 72);
  const groupGapY = Math.max(20, Number(options.groupGapY) || 72);
  const groups = new Map(groupOrder.map((kind) => [kind, []]));
  for (const node of nodes || []) {
    if (!node?.id) continue;
    const kind = node.kind || "other";
    if (!groups.has(kind)) groups.set(kind, []);
    groups.get(kind).push(node);
  }
  const orderedKinds = [...groupOrder.filter(kind => groups.has(kind)), ...[...groups.keys()].filter(kind => !groupOrder.includes(kind))];
  const tileWidth = innerColumns * nodeWidth + (innerColumns - 1) * gapX;
  const bandCount = Math.ceil(orderedKinds.length / columns);
  const bandHeights = [];
  for (let band = 0; band < bandCount; band += 1) {
    const bandKinds = orderedKinds.slice(band * columns, (band + 1) * columns);
    const maxRows = Math.max(1, ...bandKinds.map(kind => Math.ceil(groups.get(kind).length / innerColumns)));
    bandHeights.push(maxRows * nodeHeight + Math.max(0, maxRows - 1) * gapY + groupGapY);
  }
  const bandOffsets = [];
  let offsetY = 0;
  for (const height of bandHeights) {
    bandOffsets.push(offsetY);
    offsetY += height;
  }
  const positions = {};
  orderedKinds.forEach((kind, groupIndex) => {
    const band = Math.floor(groupIndex / columns);
    const column = groupIndex % columns;
    const items = groups.get(kind) || [];
    items.forEach((node, index) => {
      const localColumn = index % innerColumns;
      const localRow = Math.floor(index / innerColumns);
      positions[node.id] = {
        x: column * (tileWidth + groupGapX) + localColumn * (nodeWidth + gapX),
        y: bandOffsets[band] + localRow * (nodeHeight + gapY)
      };
    });
  });
  return positions;
}

/** Handles separate overlapping semantic relationships between the same node pair. */
export function routeRelationshipHandles(type, sourcePoint, targetPoint) {
  if (sourcePoint && targetPoint
    && Number.isFinite(sourcePoint.x) && Number.isFinite(sourcePoint.y)
    && Number.isFinite(targetPoint.x) && Number.isFinite(targetPoint.y)) {
    const dx = targetPoint.x - sourcePoint.x;
    const dy = targetPoint.y - sourcePoint.y;
    if (Math.abs(dx) + Math.abs(dy) > 0.001) {
      if (Math.abs(dx) >= Math.abs(dy)) {
        return dx >= 0
          ? ["source-right", "target-left"]
          : ["source-left", "target-right"];
      }
      return dy >= 0
        ? ["source-bottom", "target-top"]
        : ["source-top", "target-bottom"];
    }
  }
  const map = {
    main: ["source-right","target-left"],
    alternate: ["source-top","target-left"],
    rework: ["source-bottom","target-left"],
    dependency: ["source-top","target-top"],
    parallel: ["source-bottom","target-bottom"],
    merge: ["source-right","target-bottom"],
    split: ["source-top","target-right"],
    "follow-on": ["source-right","target-top"],
    feedback: ["source-left","target-left"],
    conditional: ["source-bottom","target-top"],
    successor: ["source-left","target-bottom"],
    transport: ["source-right-transport","target-left-transport"],
    "quality-inspection": ["source-right","target-left"],
    "hold-release": ["source-bottom","target-top"],
    "outsourced-operation": ["source-right","target-left"],
    "tooling-fixture-dependency": ["source-top","target-bottom"],
    "setup-changeover": ["source-right","target-left"],
    "calibration-dependency": ["source-top","target-top"],
    "material-substitution": ["source-bottom","target-bottom"],
    "scrap-disposition": ["source-bottom","target-left"],
    "queue-waiting": ["source-right","target-left"],
    "traceability-link": ["source-top","target-bottom"]
  };
  return map[type] || map.main;
}

/** Stable key includes relationship type so multiple link types are never collapsed. */
export function manufacturingGraphEdgeKey(source, target, type) {
  return [source, target, type].join("::");
}

/**
 * Collapse cell-level edges only when their endpoints AND semantic relationship
 * type match. Different saved route types between the same cells remain separate
 * visible edges; multiple operation-level records of the same type share one
 * cell-level connector.
 */
export function groupFactoryCellRelationshipRecords(routeRelationships = [], zoneByOperationId = new Map()) {
  const grouped = new Map();
  for (const record of routeRelationships || []) {
    if (!record || record.status === "Disabled") continue;
    const from = zoneByOperationId.get(record.fromOperationId);
    const to = zoneByOperationId.get(record.toOperationId);
    if (!from || !to || from === to) continue;
    const relationshipType = String(record.relationshipType || "main").trim().toLowerCase() || "main";
    const key = manufacturingGraphEdgeKey(from, to, relationshipType);
    const value = grouped.get(key) || { from, to, relationshipType, records: [] };
    value.records.push(record);
    grouped.set(key, value);
  }
  return [...grouped.values()].sort((a, b) =>
    a.from.localeCompare(b.from) ||
    a.to.localeCompare(b.to) ||
    a.relationshipType.localeCompare(b.relationshipType)
  );
}


const RELATIONSHIP_PATH_ORDER = [
  "main", "alternate", "rework", "dependency", "parallel", "merge",
  "split", "follow-on", "feedback", "conditional", "successor", "transport",
  "quality-inspection", "hold-release", "outsourced-operation", "tooling-fixture-dependency",
  "setup-changeover", "calibration-dependency", "material-substitution", "scrap-disposition",
  "queue-waiting", "traceability-link"
];

const RELATIONSHIP_CURVATURE = {
  main: 0.24,
  alternate: 0.38,
  rework: 0.54,
  dependency: 0.30,
  parallel: 0.68,
  merge: 0.44,
  split: 0.58,
  "follow-on": 0.34,
  feedback: 0.76,
  conditional: 0.62,
  successor: 0.20,
  transport: 0.48,
  "quality-inspection": 0.28,
  "hold-release": 0.62,
  "outsourced-operation": 0.42,
  "tooling-fixture-dependency": 0.30,
  "setup-changeover": 0.52,
  "calibration-dependency": 0.22,
  "material-substitution": 0.66,
  "scrap-disposition": 0.74,
  "queue-waiting": 0.18,
  "traceability-link": 0.58
};

/**
 * Resolve graph edge ports and path options from the actual node geometry.
 * Orthogonal/vertical/swimlane layouts use rounded step paths; all other
 * layouts use Bezier paths. Semantic edge types and parallel edges receive
 * distinct routing offsets/curvatures so links between the same nodes remain
 * independently visible.
 */
export function routeRelationshipEdgeGeometry(
  type,
  sourcePoint,
  targetPoint,
  layout = "orthogonal",
  parallelIndex = 0,
  routingLaneIndex = 0
) {
  let [sourceHandle, targetHandle] = routeRelationshipHandles(type, sourcePoint, targetPoint);
  if (type === "transport" && sourceHandle === "source-right" && targetHandle === "target-left") {
    sourceHandle = "source-right-transport";
    targetHandle = "target-left-transport";
  }
  const semanticIndex = Math.max(0, RELATIONSHIP_PATH_ORDER.indexOf(type));
  const extraLane = Math.max(0, Number(parallelIndex) || 0);
  const routingLane = Math.min(6, Math.max(0, Number(routingLaneIndex) || 0));
  const orthogonal = layout === "orthogonal" || layout === "vertical" || layout === "vertical-spaced" || layout === "swimlane";

  if (orthogonal) {
    return {
      sourceHandle,
      targetHandle,
      edgeType: "manufacturing",
      pathOptions: {
        mode: "smoothstep",
        offset: 16 + semanticIndex * 1.8 + routingLane * 8 + extraLane * 10,
        borderRadius: 10 + (semanticIndex % 3) * 3
      }
    };
  }

  const base = RELATIONSHIP_CURVATURE[type] || 0.26;
  return {
    sourceHandle,
    targetHandle,
    edgeType: "manufacturing",
    pathOptions: {
      mode: "bezier",
      curvature: Math.min(0.86, Math.max(0.16, base + routingLane * 0.045 + extraLane * 0.095))
    }
  };
}


/**
 * Allocate a distinct physical handle to every edge endpoint on a node side.
 * Shared handles cause all arrows to converge at one pixel; per-edge ports
 * distribute the connectors along the card boundary while retaining direction.
 */
export function assignManufacturingGraphPorts(edges = []) {
  const countByKey = new Map();
  // React Flow positions Handles by physical side, not by semantic handle ID.
  // Source/target and transport/non-transport IDs on the same node side must
  // therefore share one allocator bucket or their offsets can collide.
  const sideOf = handle => String(handle || "")
    .replace(/-\d+$/, "")
    .replace(/^(source|target)-/, "")
    .replace(/-transport$/, "");
  const keyOf = (nodeId, handle) => String(nodeId) + "::" + sideOf(handle);
  for (const edge of edges || []) {
    if (!edge?.source || !edge?.target) continue;
    const sourceHandle = edge.sourceHandle || "source-right";
    const targetHandle = edge.targetHandle || "target-left";
    const sourceKey = keyOf(edge.source, sourceHandle);
    const targetKey = keyOf(edge.target, targetHandle);
    countByKey.set(sourceKey, (countByKey.get(sourceKey) || 0) + 1);
    countByKey.set(targetKey, (countByKey.get(targetKey) || 0) + 1);
  }
  const nextIndex = new Map();
  const portsByNode = {};
  const allocate = (nodeId, handle, kind) => {
    const canonicalHandle = String(handle || "").replace(/-\d+$/, "");
    const key = keyOf(nodeId, canonicalHandle);
    const count = countByKey.get(key) || 1;
    const index = nextIndex.get(key) || 0;
    nextIndex.set(key, index + 1);
    const offset = count <= 1 ? 50 : 12 + 76 * index / (count - 1);
    const side = sideOf(canonicalHandle);
    const port = {
      // Keep the original semantic handle family in the ID for React Flow,
      // while sharing the physical-side offset sequence across all families.
      id: canonicalHandle + "-" + index,
      type: kind,
      position: side,
      offset: Math.round(offset * 100) / 100
    };
    (portsByNode[nodeId] ||= []).push(port);
    return port.id;
  };
  const routedEdges = (edges || []).map(edge => ({
    ...edge,
    sourceHandle: allocate(edge.source, edge.sourceHandle || "source-right", "source"),
    targetHandle: allocate(edge.target, edge.targetHandle || "target-left", "target")
  }));
  return { edges: routedEdges, portsByNode };
}


/** Keep only links whose two endpoints are inside the currently focused graph route. */
export function filterManufacturingGraphEdgesToFocus(edges = [], focusNodeIds = []) {
  const focus = new Set((focusNodeIds || []).filter(id => typeof id === "string" && id.trim()));
  if (!focus.size) return (edges || []).slice();
  return (edges || []).filter(edge => edge && focus.has(String(edge.source)) && focus.has(String(edge.target)));
}


/**
 * Derive muted visual connectors from adjacent saved operation rows in the
 * same PO-line/component/branch lane. These indicate saved order only, not
 * an explicit route relationship or process dependency.
 */
export function groupFactoryCellSequenceRecords(operations = [], zoneByOperationId = new Map(), routeRelationships = []) {
  const explicitPairs = new Set();
  for (const record of routeRelationships || []) {
    if (!record?.fromOperationId || !record?.toOperationId) continue;
    explicitPairs.add(record.fromOperationId + "::" + record.toOperationId);
    explicitPairs.add(record.toOperationId + "::" + record.fromOperationId);
  }
  const lanes = new Map();
  for (const operation of operations || []) {
    if (!operation || operation.deletedAt || !operation.id) continue;
    const zoneId = zoneByOperationId.get(operation.id);
    if (!zoneId) continue;
    const sequence = Number(operation.sequence);
    if (!Number.isFinite(sequence)) continue;
    const laneKey = [operation.poId || "",operation.poLineId || "",operation.componentId || "",operation.branch || "Main route"].join("::");
    const lane = lanes.get(laneKey) || new Map();
    const rows = lane.get(sequence) || [];
    rows.push({operation,zoneId});
    lane.set(sequence,rows);
    lanes.set(laneKey,lane);
  }
  const grouped = new Map();
  for (const lane of lanes.values()) {
    const levels = [...lane.entries()].sort((a,b)=>a[0]-b[0]);
    for (let index=1;index<levels.length;index+=1) {
      const [previousSequence,previousRows]=levels[index-1];
      const [currentSequence,currentRows]=levels[index];
      if(previousSequence===currentSequence||previousRows.length!==1||currentRows.length!==1)continue;
      const previous=previousRows[0],current=currentRows[0];
      if(previous.zoneId===current.zoneId)continue;
      if(explicitPairs.has(previous.operation.id+"::"+current.operation.id))continue;
      const key=manufacturingGraphEdgeKey(previous.zoneId,current.zoneId,"sequence-only");
      const value=grouped.get(key)||{from:previous.zoneId,to:current.zoneId,relationshipType:"main",sequenceOnly:true,records:[]};
      value.records.push({
        fromOperationId:previous.operation.id,toOperationId:current.operation.id,
        poId:previous.operation.poId||"",poLineId:previous.operation.poLineId||"",
        componentId:previous.operation.componentId||"",branch:previous.operation.branch||"Main route"
      });
      grouped.set(key,value);
    }
  }
  return [...grouped.values()].sort((a,b)=>a.from.localeCompare(b.from)||a.to.localeCompare(b.to));
}
