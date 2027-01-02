import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const archivePath = path.join(root, "assets", "icon-library-source", "AXIMACH_Manufacturing_Icon_Library_v1.zip");
const expectedBytes = 186_486_334;
const expectedSha256 = "167c435ef271668a8c9e4a1d0a20f791ddffb9e502f8316b04774dfc80e4f452";
const outputRoot = path.join(root, "public", "aximach-icons");
const generatedFile = path.join(root, "src", "processIconBundledCatalog.generated.ts");
const bundledArchivePath = path.join(root, "public", "aximach-icon-library", "AXIMACH_Manufacturing_Icon_Library_v1.zip");

function fail(message) {
  console.error("\n[AXIMACH bundled icon library] " + message + "\n");
  process.exit(1);
}
if (!existsSync(archivePath)) {
  fail("The verified full manufacturing icon library is not available. Reassemble the ten committed parts at assets/icon-library-source/AXIMACH_Manufacturing_Icon_Library_v1.zip before building. Do not ask app users to import or download it.");
}

const archive = readFileSync(archivePath);
if (archive.length !== expectedBytes) fail("Unexpected archive size: " + archive.length + " bytes (expected " + expectedBytes + ").");
const digest = createHash("sha256").update(archive).digest("hex");
if (digest !== expectedSha256) fail("The source ZIP SHA-256 does not match the supplied AXIMACH WebP library. Refusing to package an unverified asset.");
if (archive.toString("ascii", 0, 2) !== "PK") fail("The supplied file is not a ZIP archive.");

const view = new DataView(archive.buffer, archive.byteOffset, archive.byteLength);
let eocd = -1;
for (let offset = archive.length - 22; offset >= Math.max(0, archive.length - 65_557); offset--) {
  if (view.getUint32(offset, true) === 0x06054b50) { eocd = offset; break; }
}
if (eocd < 0) fail("The ZIP end-of-directory record is missing.");
const disk = view.getUint16(eocd + 4, true);
const directoryDisk = view.getUint16(eocd + 6, true);
const diskCount = view.getUint16(eocd + 8, true);
const totalCount = view.getUint16(eocd + 10, true);
const directorySize = view.getUint32(eocd + 12, true);
const directoryOffset = view.getUint32(eocd + 16, true);
if (disk || directoryDisk || diskCount !== totalCount || totalCount === 0xffff || directoryOffset + directorySize > archive.length) {
  fail("Multi-disk or ZIP64 source archives are not supported.");
}

const entries = new Map();
let cursor = directoryOffset;
for (let index = 0; index < totalCount; index++) {
  if (cursor + 46 > archive.length || view.getUint32(cursor, true) !== 0x02014b50) fail("The ZIP central directory is damaged.");
  const flags = view.getUint16(cursor + 8, true);
  const method = view.getUint16(cursor + 10, true);
  const compressedSize = view.getUint32(cursor + 20, true);
  const uncompressedSize = view.getUint32(cursor + 24, true);
  const nameLength = view.getUint16(cursor + 28, true);
  const extraLength = view.getUint16(cursor + 30, true);
  const commentLength = view.getUint16(cursor + 32, true);
  const localOffset = view.getUint32(cursor + 42, true);
  const name = archive.toString("utf8", cursor + 46, cursor + 46 + nameLength).replaceAll(String.fromCharCode(92), "/");
  if (name && !name.endsWith("/")) entries.set(name, { name, flags, method, compressedSize, uncompressedSize, localOffset });
  cursor += 46 + nameLength + extraLength + commentLength;
}
function readEntry(entry) {
  if (!entry || (entry.flags & 1)) fail("Missing or encrypted archive entry: " + (entry?.name || "unknown"));
  const local = entry.localOffset;
  if (local + 30 > archive.length || view.getUint32(local, true) !== 0x04034b50) fail("Invalid local ZIP header: " + entry.name);
  const nameLength = view.getUint16(local + 26, true);
  const extraLength = view.getUint16(local + 28, true);
  const start = local + 30 + nameLength + extraLength;
  const end = start + entry.compressedSize;
  if (end > archive.length) fail("Truncated ZIP entry: " + entry.name);
  const compressed = archive.subarray(start, end);
  const bytes = entry.method === 0 ? Buffer.from(compressed) :
    entry.method === 8 ? inflateRawSync(compressed) :
    fail("Unsupported compression method in " + entry.name);
  if (bytes.length !== entry.uncompressedSize) fail("Extracted-size mismatch for " + entry.name);
  return bytes;
}
function parseCsv(source) {
  const rows = []; let row = []; let cell = ""; let quoted = false;
  for (let index = 0; index < source.length; index++) {
    const ch = source[index];
    if (quoted) {
      if (ch === '"' && source[index + 1] === '"') { cell += '"'; index++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n") { row.push(cell); if (row.some(value => value.trim())) rows.push(row); row = []; cell = ""; }
    else if (ch !== "\r") cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
const csvPathSuffix = "/metadata/asset-index.csv";
const csvEntry = [...entries.values()].find(entry => entry.name.endsWith(csvPathSuffix));
if (!csvEntry) fail("metadata/asset-index.csv is missing.");
const archiveRoot = csvEntry.name.slice(0, -csvPathSuffix.length);
const manifestEntry = entries.get(archiveRoot + "/metadata/manifest.json");
if (!manifestEntry) fail("metadata/manifest.json is missing.");
const manifest = JSON.parse(readEntry(manifestEntry).toString("utf8"));
const familyTitles = new Map((manifest.families || []).map(family => [family.id, family.title]));
const rows = parseCsv(readEntry(csvEntry).toString("utf8"));
if (rows.length < 2) fail("The WebP asset index is empty.");
const headers = rows[0].map(value => value.replace(String.fromCharCode(0xfeff), "").trim());
const col = name => headers.indexOf(name);
for (const name of ["id", "family", "name", "sourceFile"]) if (col(name) < 0) fail("The asset index is missing column " + name + ".");
const pathColumn = col("webpPath") >= 0 ? col("webpPath") : col("path");
if (pathColumn < 0) fail("The asset index has no WebP path column.");

const assets = [];
const seen = new Set();
for (const row of rows.slice(1)) {
  const id = row[col("id")]?.trim();
  const family = row[col("family")]?.trim();
  const name = row[col("name")]?.trim();
  const webpPath = row[pathColumn]?.trim();
  const sourceFile = row[col("sourceFile")]?.trim() || "";
  if (!id || !family || !name || !webpPath) continue;
  if (!/^[a-z0-9][a-z0-9-]{1,80}$/i.test(id) || !webpPath.startsWith("/aximach-icons/") || webpPath.includes("..") || seen.has(id)) {
    fail("Invalid or duplicate asset index record: " + id);
  }
  seen.add(id);
  const entry = entries.get(archiveRoot + "/public" + webpPath);
  if (!entry) fail("Indexed WebP asset is missing: " + webpPath);
  const bytes = readEntry(entry);
  if (bytes.length < 16 || bytes.toString("ascii", 0, 4) !== "RIFF" || bytes.toString("ascii", 8, 12) !== "WEBP") {
    fail("Invalid WebP artwork: " + name);
  }
  const relative = webpPath.slice("/aximach-icons/".length);
  const target = path.resolve(outputRoot, relative);
  if (!target.startsWith(outputRoot + path.sep)) fail("Unsafe output path in asset index: " + webpPath);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, bytes);
  assets.push({ id: "zip:" + id, name, family, familyTitle: familyTitles.get(family) || family, aliases: [], webpPath: "aximach-icons/" + relative, sourceFile });
}
const manifestIconCount = (manifest.families || []).reduce((sum, family) => sum + Number(family.iconCount || 0), 0);
if (assets.length !== 774 || manifestIconCount !== 774) {
  fail("Expected 774 WebP assets and 774 manifest family entries; extracted " + assets.length + " images and found " + manifestIconCount + " manifest entries.");
}
mkdirSync(path.join(outputRoot, "metadata"), { recursive: true });
writeFileSync(path.join(outputRoot, "metadata", "asset-index.csv"), readEntry(csvEntry));
writeFileSync(path.join(outputRoot, "metadata", "manifest.json"), readEntry(manifestEntry));
const generated = [
  "// Generated by scripts/prepare-process-icon-library.mjs. Do not edit by hand.",
  "export type BundledProcessIconAsset = { id:string; name:string; family:string; familyTitle:string; aliases:string[]; webpPath:string; sourceFile:string };",
  "export const BUNDLED_PROCESS_ICON_CATALOG: BundledProcessIconAsset[] = " + JSON.stringify(assets) + ";",
  "export const BUNDLED_PROCESS_ICON_BY_ID = new Map(BUNDLED_PROCESS_ICON_CATALOG.map(item => [item.id, item]));",
  ""
].join(String.fromCharCode(10));
writeFileSync(generatedFile, generated);
mkdirSync(path.dirname(bundledArchivePath), { recursive: true });
copyFileSync(archivePath, bundledArchivePath);
console.log("Packaged " + assets.length + " verified 512×512 WebP illustrations (" + (assets.reduce((sum, asset) => sum + 1, 0)) + " catalog entries).");
console.log("Bundled complete 1,608-entry manufacturing source library at public/aximach-icon-library/ (" + archive.length.toLocaleString() + " bytes).");
console.log("Source SHA-256: " + digest);
