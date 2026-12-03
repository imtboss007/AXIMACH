import test from "node:test";
import assert from "node:assert/strict";
import { processSceneLabelBounds, relaxProcessSceneLabels } from "../src/processSceneLabelLayout.js";

function boundsByKind(kind, width, responsiveWidth = width) {
  if (responsiveWidth <= 760) {
    return ({
      operation: { width: 142, height: 100 },
      material: { width: 142, height: 100 },
      transport: { width: 32, height: 32 },
      transportLeg: { width: 32, height: 32 },
      catalogue: { width: 142, height: 100 },
      core: { width: 100, height: 42 }
    })[kind];
  }
  return ({
    operation: { width: 184, height: 112 },
    material: { width: 190, height: 202 },
    transport: { width: 34, height: 34 },
    transportLeg: { width: 34, height: 34 },
    catalogue: { width: 184, height: 112 },
    core: { width: 140, height: 56 }
  })[kind];
}
const gap = 14;

function assertNoCollisions(items, viewportWidth = 1280, responsiveWidth = viewportWidth) {
  const boxes = items.map(item => {
    const base = boundsByKind(item.kind, viewportWidth, responsiveWidth);
    const scale = item.screen.scale ?? 1;
    return { id: item.id, x: item.screen.x, y: item.screen.y, width: base.width * scale, height: base.height * scale };
  });
  for (let i = 0; i < boxes.length; i += 1) {
    for (let j = i + 1; j < boxes.length; j += 1) {
      const a = boxes[i], b = boxes[j];
      const overlaps = Math.abs(a.x - b.x) < (a.width + b.width) / 2 + gap &&
        Math.abs(a.y - b.y) < (a.height + b.height) / 2 + gap;
      assert.equal(overlaps, false, "labels overlap: " + a.id + " / " + b.id);
    }
  }
}

test("clusters mixed process, catalogue, material and transport labels without collisions", () => {
  const items = [
    { id: "core", kind: "core", screen: { x: 600, y: 350, z: 0 } },
    ...Array.from({ length: 14 }, (_, i) => ({
      id: "operation-" + i, kind: "operation",
      screen: { x: 600 + (i % 4) * 3, y: 350 + (i % 3) * 3, z: 0 }
    })),
    ...Array.from({ length: 4 }, (_, i) => ({
      id: "material-" + i, kind: "material",
      screen: { x: 604, y: 354, z: 0 }
    })),
    ...Array.from({ length: 3 }, (_, i) => ({
      id: "catalogue-" + i, kind: "catalogue",
      screen: { x: 598, y: 348, z: 0 }
    })),
    ...Array.from({ length: 3 }, (_, i) => ({
      id: "transport-" + i, kind: "transport",
      screen: { x: 600, y: 350, z: 0 }
    }))
  ];
  const result = relaxProcessSceneLabels(items, 1280, 800);
  assert.equal(result.length, items.length);
  assert.deepEqual(result.map(item => item.id), items.map(item => item.id));
  assertNoCollisions(result, 1280);
});

test("keeps dense manufacturing labels full-size instead of shrinking text to thumbnails", () => {
  const items = [
    ...Array.from({ length: 22 }, (_, i) => ({
      id: "dense-" + i, kind: i % 5 === 0 ? "material" : i % 4 === 0 ? "catalogue" : "operation",
      screen: { x: 490 + (i % 2), y: 300 + (i % 3), z: 0 }
    })),
    // Material and transport labels share a route ID in real Process Map data.
    { id: "dense-0", kind: "transport", screen: { x: 490, y: 300, z: 0 } }
  ];
  const result = relaxProcessSceneLabels(items, 1080, 700);
  assert.equal(result.length, items.length);
  assert.ok(result.every(item => item.screen.scale === 1), "dense labels must remain at their readable CSS size");
  assertNoCollisions(result, 1080);
});

test("uses browser viewport breakpoints when the Process Map is inside a narrower desktop panel", () => {
  const items = [
    ...Array.from({ length: 9 }, (_, i) => ({
      id: "narrow-panel-operation-" + i,
      kind: "operation",
      screen: { x: 360 + (i % 2), y: 300 + (i % 3), z: 0 }
    })),
    { id: "narrow-panel-transport", kind: "transport", screen: { x: 360, y: 300, z: 0 } }
  ];
  // The scene is only 720px wide, but the browser is desktop-sized.
  // CSS therefore renders desktop cards (184px), not tablet cards.
  const result = relaxProcessSceneLabels(items, 720, 620, 1280);
  assert.equal(result.length, items.length);
  assertNoCollisions(result, 720, 1280);
});

test("keeps edge labels clamped within the visible overlay and preserves original depth", () => {
  const result = relaxProcessSceneLabels([
    { id: "left", kind: "operation", screen: { x: -100, y: 90, z: .2 } },
    { id: "right", kind: "catalogue", screen: { x: 900, y: 90, z: .4 } },
    { id: "bottom", kind: "material", screen: { x: 400, y: 900, z: .6 } }
  ], 800, 520);
  assert.equal(result.length, 3);
  for (const item of result) {
    assert.ok(item.screen.x >= 0 && item.screen.x <= 800);
    assert.ok(item.screen.y >= 0 && item.screen.y <= 520);
  }
  assert.deepEqual(result.map(item => item.screen.z), [.2, .4, .6]);
});


test("keeps full label rectangles inside phone, short-landscape, hybrid-tablet and desktop scene bounds", () => {
  const items = [
    { id: "core", kind: "core", screen: { x: 190, y: 210, z: 0 } },
    ...Array.from({ length: 10 }, (_, i) => ({
      id: "phone-operation-" + i, kind: "operation",
      screen: { x: 190 + (i % 3) * 2, y: 210 + (i % 4) * 2, z: 0 }
    })),
    ...Array.from({ length: 3 }, (_, i) => ({
      id: "phone-material-" + i, kind: "material",
      screen: { x: 192, y: 212, z: 0 }
    })),
    ...Array.from({ length: 2 }, (_, i) => ({
      id: "phone-catalogue-" + i, kind: "catalogue",
      screen: { x: 188, y: 208, z: 0 }
    })),
    { id: "phone-transport", kind: "transport", screen: { x: 190, y: 210, z: 0 } },
    { id: "phone-transport-leg", kind: "transportLeg", screen: { x: 190, y: 210, z: 0 } }
  ];

  for (const viewport of [
    { width: 390, height: 844, name: "phone portrait" },
    { width: 844, height: 390, name: "short landscape" },
    { width: 1365, height: 620, name: "hybrid tablet landscape" },
    { width: 1280, height: 800, name: "desktop" }
  ]) {
    const result = relaxProcessSceneLabels(items, viewport.width, viewport.height);
    assert.equal(result.length, items.length, viewport.name + " must retain every label");
    for (const item of result) {
      const base = boundsByKind(item.kind, viewport.width);
      const scale = item.screen.scale ?? 1;
      const left = item.screen.x - base.width * scale / 2;
      const right = item.screen.x + base.width * scale / 2;
      const top = item.screen.y - base.height * scale / 2;
      const bottom = item.screen.y + base.height * scale / 2;
      // Dense portrait routes may exceed the visible viewport; their overlay is
      // intentionally scrollable, so verify against the packed content height.
      const contentHeight = Number(result.layoutHeight) || viewport.height;
      assert.ok(left >= -0.5, viewport.name + " clips left edge of " + item.id + ": " + left);
      assert.ok(right <= viewport.width + 0.5, viewport.name + " clips right edge of " + item.id + ": " + right);
      assert.ok(top >= -0.5, viewport.name + " clips top edge of " + item.id + ": " + top);
      assert.ok(bottom <= contentHeight + 0.5, viewport.name + " clips bottom edge of " + item.id + ": " + bottom);
      assert.ok(result.layoutHeight === undefined || result.layoutHeight >= viewport.height, viewport.name + " must expose a scrollable content height");
    }
  }
});

test("keeps a dense short-landscape label shelf collision-free by expanding the scene instead of overlapping labels", () => {
  const items = [
    { id: "dense-core", kind: "core", screen: { x: 420, y: 195, z: 0 } },
    ...Array.from({ length: 16 }, (_, i) => ({
      id: "dense-operation-" + i, kind: "operation",
      screen: { x: 420 + (i % 3), y: 195 + (i % 4), z: 0 }
    })),
    ...Array.from({ length: 4 }, (_, i) => ({
      id: "dense-material-" + i, kind: "material",
      screen: { x: 420, y: 195, z: 0 }
    })),
    ...Array.from({ length: 4 }, (_, i) => ({
      id: "dense-transport-" + i, kind: "transport",
      screen: { x: 420, y: 195, z: 0 }
    })),
    ...Array.from({ length: 3 }, (_, i) => ({
      id: "dense-transport-leg-" + i, kind: "transportLeg",
      screen: { x: 420, y: 195, z: 0 }
    }))
  ];
  const result = relaxProcessSceneLabels(items, 844, 390);
  assert.equal(result.length, items.length, "all process, material and transport labels must be retained");
  assertNoCollisions(result, 844);
  assert.ok(result.layoutHeight >= 390, "the packed layout must report a sufficient scene height");
  assert.ok(result.every(item => item.screen.collision === false), "the dense layout must not return fallback overlaps");
});

test("packs populated phone portrait Process Map labels to their rendered footprint without clipping", () => {
  const items = [
    ...Array.from({length:5},(_,i)=>({id:"phone-operation-"+i,kind:"operation",screen:{x:148,y:168,z:0}})),
    ...Array.from({length:2},(_,i)=>({id:"phone-material-"+i,kind:"material",screen:{x:148,y:168,z:0}})),
    ...Array.from({length:2},(_,i)=>({id:"phone-transport-"+i,kind:"transport",screen:{x:148,y:168,z:0}}))
  ];
  const result = relaxProcessSceneLabels(items,297,336,390);
  assert.equal(result.length,items.length,"all operation, material and transport markers must remain present");
  assert.ok(result.layoutHeight>336,"dense phone routes must expose scrollable content instead of forcing overlapping cards into one viewport");
  assertNoCollisions(result,297,390);
  assert.ok(result.every(item=>item.screen.collision===false),"every visible phone label must have a collision-free position");
});

test("phone/tablet collision bounds match the final projected-card CSS dimensions",()=>{
  for(const width of [390,640,760]){
    assert.deepEqual(processSceneLabelBounds("operation",width),{width:142,height:100});
    assert.deepEqual(processSceneLabelBounds("material",width),{width:142,height:100});
    assert.deepEqual(processSceneLabelBounds("catalogue",width),{width:142,height:100});
  }
});

test("reports enough scrollable content height for every full-size label", () => {
  const items = [
    { id: "low-operation", kind: "operation", screen: { x: 150, y: 790, z: 0 } },
    { id: "low-material", kind: "material", screen: { x: 150, y: 650, z: 0 } },
    { id: "low-transport", kind: "transport", screen: { x: 40, y: 820, z: 0 } }
  ];
  const result = relaxProcessSceneLabels(items, 390, 844, 390);
  assert.ok(result.layoutHeight >= 844);
  for (const item of result) {
    const bounds = boundsByKind(item.kind, 390);
    const scale = item.screen.scale ?? 1;
    assert.ok(item.screen.y + bounds.height * scale / 2 + 42 <= result.layoutHeight,
      "scroll content must contain " + item.id);
  }
});


test("clips visible process connectors to the outside of both node cards", async () => {
  const { clipProcessSceneEdge } = await import("../src/processSceneLabelLayout.js");
  const horizontal = clipProcessSceneEdge(
    { x: 100, y: 100 }, { x: 400, y: 100 },
    { width: 134, height: 84 }, { width: 184, height: 112 }
  );
  assert.ok(horizontal);
  assert.equal(horizontal.x, 172);
  assert.equal(horizontal.y, 100);
  assert.equal(horizontal.length, 131);
  assert.equal(horizontal.angle, 0);

  const diagonal = clipProcessSceneEdge(
    { x: 100, y: 100 }, { x: 300, y: 250 },
    { width: 134, height: 84 }, { width: 134, height: 84 }
  );
  assert.ok(diagonal);
  const ux = Math.cos(diagonal.angle * Math.PI / 180);
  const uy = Math.sin(diagonal.angle * Math.PI / 180);
  assert.ok(diagonal.x > 100 && diagonal.y > 100);
  assert.ok(diagonal.length > 0);
  assert.ok(Number.isFinite(ux) && Number.isFinite(uy));
  assert.equal(clipProcessSceneEdge({x:0,y:0},{x:2,y:2},{width:10,height:10},{width:10,height:10}), null);
});
