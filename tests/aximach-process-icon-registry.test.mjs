import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
 
import test from "node:test";

const rowFiles = [1, 2, 3, 4].map(index =>
  readFileSync(new URL("../src/userProcessIconCatalog.rows-" + index + ".ts", import.meta.url), "utf8")
);
const catalogue = readFileSync(new URL("../src/userProcessIconCatalog.data.ts", import.meta.url), "utf8");
const resolver = readFileSync(new URL("../src/userProcessIconCatalog.ts", import.meta.url), "utf8");
const studio = readFileSync(new URL("../src/IconStudio.tsx", import.meta.url), "utf8");
const renderer = readFileSync(new URL("../src/ProcessAtlasIcon.tsx", import.meta.url), "utf8");
const artwork = readFileSync(new URL("../src/ProcessDirectoryArtwork.tsx", import.meta.url), "utf8");
const categoryArtwork = readFileSync(new URL("../src/ProcessCategoryAtlasIcon.tsx", import.meta.url), "utf8");
const categoryAtlasParts = Array.from({ length: 9 }, (_, index) => {
  const part = String(index).padStart(2, "0");
  return readFileSync(new URL("../src/processIconSpriteParts/hd-category-atlas-" + part + ".b64", import.meta.url), "utf8").trim();
});
const categoryAtlas = Buffer.from(categoryAtlasParts.join(""), "base64");
const spriteSourceParts = Array.from({ length: 10 }, (_, index) => {
  const part = String(index).padStart(2, "0");
  return readFileSync(new URL("../src/processIconSpriteParts/part-" + part + ".b64", import.meta.url), "utf8").trim();
});
const sprite = Buffer.from(spriteSourceParts.join(""), "base64");

function recordsFromSource(source) {
  return [...source.matchAll(/\["([^"]+)","([^"]+)","([^"]+)",(\d+),(\d+),(\d+),(\[[^\]]*\]),(true|false)\]/g)]
    .map(match => ({
      id: match[1], name: match[2], sourceSheet: match[3],
      row: Number(match[4]), column: Number(match[5]),
      priority: Number(match[6]), aliases: JSON.parse(match[7]),
      referenceOnly: match[8] === "true"
    }));
}

const records = rowFiles.flatMap(recordsFromSource);

test("AXIMACH process icon registry contains all unique indexed artwork identities", () => {
  assert.equal(records.length, 899, "the four generated source indexes must retain all 899 reviewed entries");
  assert.equal(new Set(records.map(item => item.id)).size, records.length, "every registry ID must be unique");
  assert.equal(records.filter(item => !item.referenceOnly).length, 897, "only process illustrations are selectable");
  assert.equal(records.filter(item => item.referenceOnly).length, 2, "overview/reference sheets stay out of selection results");
  for (const item of records) {
    assert.ok(item.id.length > 0 && item.name.length > 0, "every icon has a stable ID and canonical name");
    assert.ok(item.row >= 0 && item.row < 29, item.id + " has an out-of-range atlas row");
    assert.ok(item.column >= 0 && item.column < 32, item.id + " has an out-of-range atlas column");
    assert.ok(Array.isArray(item.aliases), item.id + " aliases must be an array");
  }
});

test("specific operation names and shop-floor aliases are preserved for exact search", () => {
  const byName = name => records.filter(item => item.name.toLowerCase() === name.toLowerCase());
  assert.equal(byName("Spiral Point Tapping").length, 1);
  assert.ok(byName("External Cylindrical Grinding").length >= 2);
  assert.ok(records.some(item => item.aliases.some(alias => alias.toLowerCase() === "od grinding")));
  assert.ok(records.some(item => item.aliases.some(alias => alias.toLowerCase() === "power tapping")));
  assert.ok(records.some(item => item.aliases.some(alias => alias.toLowerCase() === "through feed centerless grinding")));
  assert.ok(records.some(item => item.name === "Surface Grinding"));
  assert.ok(records.some(item => item.name === "Rotary Table Grinding"));
});

test("resolver indexes canonical names and aliases, normalises text, and excludes reference-only sheets", () => {
  assert.ok(resolver.includes("const exactIndex = new Map<string, UserProcessIcon[]>()"));
  assert.ok(resolver.includes("[item.name, ...(item.aliases || [])]"));
  assert.ok(resolver.includes(".filter((item) => !item.referenceOnly)"));
  assert.ok(resolver.includes('.replace(/centre/g, "center")'));
  assert.ok(resolver.includes('.replace(/\\s+/g, " ")'));
  assert.ok(resolver.includes("export function findManufacturingProcessIcon"));
  assert.ok(resolver.includes("export function findUserProcessIconById"));
});

test("Icon Studio and Process Directory share the stable user-process icon resolver and renderer", () => {
  assert.ok(studio.includes("USER_PROCESS_ICON_CATALOG.filter(item=>!item.referenceOnly)"));
  assert.ok(studio.includes('name:"aximach-process:"+item.id'));
  assert.ok(studio.includes("findUserProcessIconById"));
  assert.ok(studio.includes("ProcessAtlasIcon entry="));
  assert.ok(artwork.includes("findManufacturingProcessIcon(subcategoryLabel||processLabel,category)"));
  assert.ok(artwork.includes("findUserProcessIconById(assignedId)"));
  assert.ok(artwork.includes("<ProcessAtlasIcon entry={catalogueEntry}"));
  assert.ok(renderer.includes("USER_PROCESS_ICON_SPRITE_URL"));
  assert.ok(renderer.includes("backgroundPosition"));
  assert.ok(renderer.includes('role="img"'));
});

test("HD category artwork is the automatic Process Directory thumbnail, after explicit Icon Studio assignments", () => {
  assert.ok(artwork.includes('import { ProcessCategoryAtlasIcon, resolveProcessCategoryIconIndex } from "./ProcessCategoryAtlasIcon"'));
  assert.ok(artwork.includes("const hdCategoryIndex=resolveProcessCategoryIconIndex(subcategoryLabel||processLabel,category)"));
  assert.ok(artwork.indexOf("if(assignedAtlas)") < artwork.indexOf("const hdCategoryIndex="));
  assert.ok(artwork.indexOf("const hdCategoryIndex=") < artwork.indexOf("if(catalogueEntry)"));
  assert.ok(artwork.includes("<ProcessCategoryAtlasIcon index={hdCategoryIndex}"));
  assert.ok(categoryArtwork.includes('backgroundImage: \'url("/aximach-icons/process-category-icons.webp")\''));
  assert.ok(categoryArtwork.includes('backgroundSize: "600% 600%"'));
  assert.ok(categoryArtwork.includes("/fabricat|forming|pressing|stamping|forging|deep draw|sheet metal/"));
  assert.equal(categoryAtlas.subarray(0, 4).toString("ascii"), "RIFF", "category artwork must reconstruct to a real image");
  assert.equal(categoryAtlas.subarray(8, 12).toString("ascii"), "WEBP", "category artwork must be a valid WebP asset");
  assert.ok(categoryAtlas.length > 30000, "the category atlas must contain the full 36-tile artwork");
});

test("atlas manifest and renderer agree on the 32-column by 29-row 48x30 tile grid", () => {
  assert.ok(catalogue.includes("columns: 32"));
  assert.ok(catalogue.includes("rows: 29"));
  assert.ok(catalogue.includes("tileWidth: 48"));
  assert.ok(catalogue.includes("tileHeight: 30"));
  assert.ok(catalogue.includes('path: "src/assets/manufacturing-process-icons.webp"'));
  assert.ok(resolver.includes('import manufacturingProcessSpriteUrl from "./assets/manufacturing-process-icons.webp"'));
  assert.equal(sprite.subarray(0,4).toString("ascii"), "RIFF", "atlas source must decode to a real RIFF file");
  assert.equal(sprite.subarray(8,12).toString("ascii"), "WEBP", "atlas source must decode to WebP, not a placeholder");
  assert.ok(sprite.length > 50000, "atlas source must contain the complete reviewed sprite");
});
