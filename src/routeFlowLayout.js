const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

function numberDate(value) {
  if (!value) return NaN;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : NaN;
}

/**
 * Build deterministic XY positions for a saved PO-line manufacturing graph.
 * This helper only places existing nodes; it never invents route links.
 */
export function buildRouteFlowOperationPositions(operations, layout = "orthogonal", compact = false) {
  const rows = (operations || []).filter(row => row && row.id && row.relationType !== "subprocess" && !row.deletedAt);
  // A PO component may contain several independently routed part lines. A
  // branch name is not a unique route key: "Main route" repeats for every part.
  const routeKey = row => [row.poLineId || row.componentId || "", row.partId || row.componentPartId || "__component__", row.branch || "Main route"].join("::");
  const routeKeys = [...new Set(rows.map(routeKey))];
  const branchIndex = new Map(routeKeys.map((key, index) => [key, index]));
  const grouped = new Map(routeKeys.map(key => [key, []]));
  for (const row of rows) grouped.get(routeKey(row)).push(row);
  for (const bucket of grouped.values()) bucket.sort((a, b) => (a.sequence || 0) - (b.sequence || 0));

  // Space is based on rendered card width, not viewport width. The previous
  // 194px mobile step placed 192px nodes almost edge-to-edge and hid connectors.
  // Reserve a full vehicle-icon corridor between adjacent part lanes:
  // 192px operation card + 60px carrier node + 28px breathing space.
  // Process Map's vertical-spaced layout reserves three dedicated side corridors
  // for material cards, BOM links and vehicle markers; other phone views retain
  // their existing geometry so Route Flow's compact camera is unchanged.
  const stepX = compact ? (layout === "vertical-spaced" ? 780 : (layout === "vertical" ? 420 : 280)) : 278;
  const stepY = compact ? (layout === "vertical-spaced" ? 248 : 204) : 190;
  const positions = {};
  const total = Math.max(1, rows.length);
  const dateValues = rows.map(row => numberDate(row.plannedStart || row.actualStart)).filter(Number.isFinite);
  const minDate = dateValues.length ? Math.min(...dateValues) : 0;
  const maxDate = dateValues.length ? Math.max(...dateValues) : minDate;

  if (layout === "radial" || layout === "circular") {
    const ringCapacity = compact ? 8 : 10;
    const baseRadius = compact ? 360 : 460;
    rows.forEach((row, index) => {
      const ring = Math.floor(index / ringCapacity);
      const slot = index % ringCapacity;
      const ringCount = Math.min(ringCapacity, total - ring * ringCapacity);
      const angle = layout === "radial"
        ? -Math.PI * .82 + (slot / Math.max(1, ringCount - 1)) * Math.PI * 1.64
        : -Math.PI / 2 + (slot / Math.max(1, ringCount)) * Math.PI * 2;
      const lane = branchIndex.get(routeKey(row)) || 0;
      const laneRadius = baseRadius + ring * (compact ? 112 : 142) + lane * (compact ? 76 : 94);
      positions[row.id] = {
        x: (compact ? 540 : 720) + Math.cos(angle) * laneRadius,
        y: (compact ? 420 : 520) + Math.sin(angle) * laneRadius * (layout === "radial" ? .68 : .82)
      };
    });
    return positions;
  }

  rows.forEach(row => {
    const branch = row.branch || "Main route";
    const key = routeKey(row);
    const lane = branchIndex.get(key) || 0;
    const bucket = grouped.get(key) || [];
    const index = bucket.findIndex(candidate => candidate.id === row.id);
    const sequence = Math.max(0, index);
    const xStart = compact ? 62 : 130;
    // Leave an upstream band for material and inbound-transport cards on phones.
    const yStart = compact ? 420 : 145;
    let point;

    switch (layout) {
      case "vertical":
      case "vertical-spaced":
        point = { x: xStart + lane * stepX, y: yStart + sequence * stepY };
        break;
      case "swimlane":
        point = { x: xStart + sequence * stepX, y: yStart + lane * stepY };
        break;
      case "timeline": {
        const stamp = numberDate(row.plannedStart || row.actualStart);
        const ratio = Number.isFinite(stamp) && maxDate > minDate
          ? (stamp - minDate) / (maxDate - minDate)
          : sequence / Math.max(1, bucket.length - 1);
        point = { x: xStart + ratio * Math.max(stepX * 2, (bucket.length - 1) * stepX), y: yStart + lane * stepY };
        break;
      }
      case "orthogonal": {
        const columns = compact ? 2 : 4;
        const rowIndex = Math.floor(sequence / columns);
        const slot = sequence % columns;
        const column = rowIndex % 2 ? columns - 1 - slot : slot;
        point = { x: xStart + column * stepX, y: yStart + lane * stepY * 2 + rowIndex * (compact ? 228 : 154) };
        break;
      }
      case "s-curve": {
        const amplitude = compact ? 64 : 82;
        point = { x: xStart + sequence * stepX, y: yStart + lane * stepY + Math.sin(sequence * .82) * amplitude };
        break;
      }
      case "organic": {
        const angle = sequence * GOLDEN_ANGLE + lane * .72;
        const radius = (compact ? 210 : 250) + Math.sqrt(sequence + 1) * (compact ? 62 : 78) + lane * (compact ? 110 : 140);
        point = { x: (compact ? 380 : 520) + Math.cos(angle) * radius, y: (compact ? 300 : 400) + Math.sin(angle) * radius * .72 };
        break;
      }
      case "horizontal":
      default:
        point = { x: xStart + sequence * stepX, y: yStart + lane * stepY };
        break;
    }
    positions[row.id] = point;
  });

  // Rebase alternate/rework branches close to their saved parent operation.
  // The saved parentId is used only as an anchor; the stored relationship stays authoritative.
  for (const row of rows) {
    if (!row.parentId || (row.relationType !== "alternate" && row.relationType !== "rework")) continue;
    // Process Map phone branches stay in their own spaced lane. Their saved
    // parent relationship is still rendered as an explicit graph edge; do not
    // pull the branch node back into the parent lane where material cards sit.
    if (layout === "vertical-spaced") continue;
    const parent = positions[row.parentId];
    if (!parent) continue;
    const branch = row.branch || "Main route";
    const key = routeKey(row);
    const lane = branchIndex.get(key) || 0;
    const local = grouped.get(key) || [];
    const index = Math.max(0, local.findIndex(candidate => candidate.id === row.id));
    const direction = index % 2 === 0 ? 1 : -1;
    if (layout === "vertical") {
      positions[row.id] = { x: parent.x + direction * (compact ? 145 : 170), y: parent.y + stepY };
    } else if (layout === "radial" || layout === "circular" || layout === "organic") {
      // Keep the branch's selected geometry rather than pulling it out of its layout.
    } else {
      positions[row.id] = { x: parent.x + (compact ? 248 : 278), y: parent.y + direction * (compact ? 148 : 162) + (lane > 0 ? direction * lane * 22 : 0) };
    }
  }
  return positions;
}
/**
 * Choose a connected primary route for the initial compact phone camera.
 * Branch labels such as "Shaft subassembly" are valid primary routes; only
 * explicit alternate and rework branches are excluded from the preferred set.
 */
export function selectRouteFlowPhoneFocusNodeIds(operations, nodePositions, transportLegs = [], availableNodeIds) {
  const rows=(operations||[]).filter(row=>row&&row.id&&row.relationType!=="subprocess"&&!row.deletedAt);
  const primary=rows.filter(row=>{
    const branch=String(row.branch||"Main route");
    const relation=String(row.relationType||"").toLowerCase();
    return relation!=="alternate"&&relation!=="rework"&&!/alternate|rework/i.test(branch);
  });
  const candidates=primary.length?primary:rows;
  const groups=new Map();
  const routeKey=row=>[
    row.poLineId||row.componentId||"",
    row.partId||row.componentPartId||"__component__",
    row.branch||"Main route"
  ].join("::");
  for(const row of candidates){
    const key=routeKey(row);
    const group=groups.get(key)||[];
    group.push(row);
    groups.set(key,group);
  }
  const ordered=[...groups.values()]
    .map(group=>group.slice().sort((a,b)=>(a.sequence||0)-(b.sequence||0)));
  // On a phone, the first branch with multiple connected process stages is
  // the useful initial viewport. The longest route can be several lanes to
  // the right (because part/branch lanes preserve source order), which makes
  // a perfectly centred camera appear blank if the first/default lanes are
  // what the user expects to see. Prefer the leftmost real connected lane.
  const connected=ordered.filter(group=>group.length>1);
  const positionOf=id=>nodePositions instanceof Map?nodePositions.get(id):nodePositions?.[id];
  // Prefer a real process → transport → process path when one is available.
  // This keeps a vehicle symbol in the first phone viewport and never invents
  // a connection from visual adjacency alone.
  const allowedIds=availableNodeIds instanceof Set?availableNodeIds:null;
  const rowsById=new Map(rows.map(row=>[row.id,row]));
  const transportCandidates=[];
  for(const leg of transportLegs||[]){
    if(!leg?.id)continue;
    const transportId="transport-"+leg.id;
    if(allowedIds&&!allowedIds.has(transportId))continue;
    const sourceIds=leg.sourceOperationIds?.length?leg.sourceOperationIds:(leg.anchorOperationId?[leg.anchorOperationId]:[]);
    const targetIds=leg.targetOperationIds?.length?leg.targetOperationIds:(leg.targetOperationId?[leg.targetOperationId]:[]);
    for(const sourceId of sourceIds){
      const source=rowsById.get(sourceId);
      const sourcePosition=positionOf(sourceId);
      if(!source||!sourcePosition||(allowedIds&&!allowedIds.has(sourceId)))continue;
      for(const targetId of targetIds){
        const target=rowsById.get(targetId);
        const targetPosition=positionOf(targetId);
        if(!target||!targetPosition||(allowedIds&&!allowedIds.has(targetId)))continue;
        const sameBranch=(source.branch||"Main route")===(target.branch||"Main route");
        const samePart=(source.partId||source.componentPartId||"__component__")===(target.partId||target.componentPartId||"__component__");
        const distance=Math.hypot(targetPosition.x-sourcePosition.x,targetPosition.y-sourcePosition.y);
        transportCandidates.push({
          sourceId,targetId,transportId,
          score:distance+(sameBranch?0:600)+(samePart?0:240)
        });
      }
    }
  }
  if(transportCandidates.length){
    transportCandidates.sort((a,b)=>a.score-b.score||a.sourceId.localeCompare(b.sourceId)||a.targetId.localeCompare(b.targetId)||a.transportId.localeCompare(b.transportId));
    const bestTransport=transportCandidates[0];
    return [bestTransport.sourceId,bestTransport.transportId,bestTransport.targetId];
  }
  if(nodePositions&&connected.length){
    connected.sort((a,b)=>{
      const minX=group=>Math.min(...group.map(row=>positionOf(row.id)?.x??Number.POSITIVE_INFINITY));
      const left=minX(a)-minX(b);
      return left||b.length-a.length||(a[0]?.sequence||0)-(b[0]?.sequence||0)||String(a[0]?.id||"").localeCompare(String(b[0]?.id||""));
    });
  }else{
    ordered.sort((a,b)=>b.length-a.length||(a[0]?.sequence||0)-(b[0]?.sequence||0)||String(a[0]?.id||"").localeCompare(String(b[0]?.id||"")));
  }
  const best=(nodePositions&&connected.length?connected[0]:ordered[0])||[];
  return best.slice(0,3).map(row=>row.id);
}

/**
 * Calculate a real phone camera target for a compact Route Flow lane.
 * The top toolbar sits over the React Flow canvas, so the usable content
 * rectangle is vertically biased below it rather than centred behind it.
 */
function positiveDimension(value, fallback) {
  const parsed = typeof value === "number" ? value : Number.parseFloat(String(value ?? ""));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function calculateRouteFlowPhoneViewport(nodes, viewport, topInset = 86, bottomInset = 24) {
  const entries = (nodes || []).filter(node =>
    node && node.position && Number.isFinite(node.position.x) && Number.isFinite(node.position.y)
  ).map(node => ({
    x: node.position.x,
    y: node.position.y,
    width: positiveDimension(node.measured?.width ?? node.width ?? node.style?.width, 192),
    height: positiveDimension(node.measured?.height ?? node.height ?? node.style?.height, 116)
  }));
  if (!entries.length || !viewport || !Number.isFinite(viewport.width) || !Number.isFinite(viewport.height) ||
      viewport.width <= 0 || viewport.height <= topInset + bottomInset + 40) return null;

  const left = Math.min(...entries.map(node => node.x));
  const top = Math.min(...entries.map(node => node.y));
  const right = Math.max(...entries.map(node => node.x + node.width));
  const bottom = Math.max(...entries.map(node => node.y + node.height));
  const contentWidth = Math.max(1, right - left) + 44;
  const contentHeight = Math.max(1, bottom - top) + 44;
  const availableWidth = Math.max(120, viewport.width - 32);
  const availableHeight = Math.max(120, viewport.height - topInset - bottomInset);
  const zoom = Math.max(.2, Math.min(.82, availableWidth / contentWidth, availableHeight / contentHeight));
  const toolbarBias = (topInset - bottomInset) / 2;

  return {
    x: (left + right) / 2,
    y: (top + bottom) / 2 - toolbarBias / zoom,
    zoom
  };
}
