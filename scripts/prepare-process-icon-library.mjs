#!/usr/bin/env node
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, renameSync, rmSync } from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const unzipper = require("unzipper");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const packageJson = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
const lock = JSON.parse(readFileSync(path.join(root, "package-lock.json"), "utf8"));
const archivePath = path.join(root, "assets", "icon-library-source", "AXIMACH_Manufacturing_Icon_Library_WebP_Repo_v1.zip");
const outputRoot = path.join(root, "public", "aximach-icons");
const licenseRoot = path.join(outputRoot, "licenses");
const archiveEntryRoot = "AXIMACH_Manufacturing_Icon_Library_WebP_Repo/";
const expectedArchiveBytes = 13178245;
const expectedArchiveSha256 = "222af1b64b233f10cb1faa9ce542ab39906e51a6082db92dbb13f7e22f3ddac4";
const archiveAssetPrefix = archiveEntryRoot + "public/aximach-icons/";

function fail(message) {
  console.error("\n[AXIMACH built-in HD manufacturing icon library] " + message + "\n");
  process.exit(1);
}
function packageInfo(name) {
  const metadataPath = path.join(root, "node_modules", ...name.split("/"), "package.json");
  if (!existsSync(metadataPath)) fail("Required package is missing: " + name + ". Run npm ci.");
  const metadata = JSON.parse(readFileSync(metadataPath, "utf8"));
  const locked = lock.packages?.["node_modules/" + name]?.version;
  if (!locked || metadata.version !== locked) fail("Installed " + name + " does not match package-lock.json.");
  if (!packageJson.dependencies?.[name]) fail(name + " is not declared as an application dependency.");
  return { metadata, locked };
}
async function downloadSourceArchiveIfConfigured() {
  if (existsSync(archivePath)) return;
  const url = process.env.AXIMACH_HD_ICON_ARCHIVE_URL;
  if (!url) fail(
    "The 774-image source archive is not available. Add AXIMACH_Manufacturing_Icon_Library_WebP_Repo_v1.zip at " +
    "assets/icon-library-source/ or set AXIMACH_HD_ICON_ARCHIVE_URL to its GitHub PR attachment URL. " +
    "AXIMACH will not silently ship the old low-resolution sprite."
  );
  const response = await fetch(url, { redirect: "follow" });
  if (!response.ok) fail("Could not fetch the HD source archive (HTTP " + response.status + ").");
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length !== expectedArchiveBytes || createHash("sha256").update(bytes).digest("hex") !== expectedArchiveSha256) {
    fail("The downloaded HD source archive does not match the verified 774-image source pack (size/SHA-256 mismatch).");
  }
  mkdirSync(path.dirname(archivePath), { recursive: true });
  const temporary = archivePath + ".download";
  writeFileSync(temporary, bytes);
  renameSync(temporary, archivePath);
  console.log("Downloaded AXIMACH HD source archive: " + bytes.length.toLocaleString("en-IN") + " bytes.");
}

const tabler = packageInfo("@tabler/icons");
const tablerFont = packageInfo("@tabler/icons-webfont");
const lucide = packageInfo("lucide-react");
if (String(tabler.metadata.license).toUpperCase() !== "MIT") fail("@tabler/icons is not the expected MIT-licensed package.");
if (String(lucide.metadata.license).toUpperCase() !== "ISC") fail("lucide-react is not the expected ISC-licensed package.");
if (tabler.locked !== tablerFont.locked) fail("Tabler icon glyphs and webfont package versions do not match.");
const tablerRoot = path.join(root, "node_modules", "@tabler", "icons-webfont");
if (!existsSync(path.join(tablerRoot, "dist", "tabler-icons.min.css")) ||
    !existsSync(path.join(tablerRoot, "dist", "tabler-icons-filled.min.css"))) {
  fail("Both Tabler outline and filled offline webfonts must be installed.");
}
const mainEntry = readFileSync(path.join(root, "src", "main.tsx"), "utf8");
if (!mainEntry.includes("@tabler/icons-webfont/dist/tabler-icons.min.css") ||
    !mainEntry.includes("@tabler/icons-webfont/dist/tabler-icons-filled.min.css")) {
  fail("The application entry must import both Tabler offline font stylesheets.");
}
const tablerSource = readFileSync(path.join(root, "src", "tablerIconCatalogue.ts"), "utf8");
const tablerGlyphs = [...tablerSource.matchAll(/\{\s*name:\s*["'][^"']+["'],\s*variant:\s*["'](?:outline|filled)["']\s*\}/g)];
if (tablerGlyphs.length < 6000) fail("The checked-in Tabler glyph catalogue is incomplete (" + tablerGlyphs.length + " entries).");

await downloadSourceArchiveIfConfigured();
const archiveBytes = readFileSync(archivePath);
if (archiveBytes.length !== expectedArchiveBytes || createHash("sha256").update(archiveBytes).digest("hex") !== expectedArchiveSha256) {
  fail("The local HD source archive does not match the verified 774-image source pack (size/SHA-256 mismatch).");
}
const zip = await unzipper.Open.file(archivePath);
const entries = new Map(zip.files.filter(entry => entry.type === "File").map(entry => [entry.path.replaceAll("\\", "/"), entry]));
const manifestEntry = entries.get(archiveEntryRoot + "metadata/manifest.json");
if (!manifestEntry) fail("The WebP source archive has no metadata/manifest.json.");
const archiveManifest = JSON.parse((await manifestEntry.buffer()).toString("utf8"));
if (archiveManifest.assetCount !== 774 || !Array.isArray(archiveManifest.assets) || archiveManifest.assets.length !== 774) {
  fail("Expected exactly 774 indexed manufacturing illustrations; found " + (archiveManifest.assets?.length ?? "no manifest") + ".");
}
if (archiveManifest.iconCanvas !== "512x512" || !archiveManifest.formats?.includes("WebP")) {
  fail("The supplied source pack is not the required 512x512 WebP library.");
}

rmSync(outputRoot, { recursive: true, force: true });
mkdirSync(licenseRoot, { recursive: true });
const families = new Map((archiveManifest.families || []).map(family => [family.id, family.title]));
const bundled = [];
const seenIds = new Set();
const seenPaths = new Set();
let totalBytes = 0;
for (const asset of archiveManifest.assets) {
  if (!asset?.id || !asset?.name || !asset?.family || !asset?.path || asset.format !== "WebP" || asset.dimensions !== "512x512") {
    fail("Invalid or non-HD asset metadata found in the source manifest.");
  }
  if (seenIds.has(asset.id) || seenPaths.has(asset.path)) fail("Duplicate icon ID or asset path in source manifest: " + asset.id);
  seenIds.add(asset.id);
  seenPaths.add(asset.path);
  const relative = asset.path.replace(/^\/+/, "").replace(/^aximach-icons\//, "");
  if (relative.includes("..") || relative.includes("\\")) fail("Unsafe icon path in source manifest: " + asset.path);
  const archiveEntry = entries.get(archiveAssetPrefix + relative);
  if (!archiveEntry) fail("Missing source WebP for " + asset.id + ": " + asset.path);
  const image = await archiveEntry.buffer();
  if (image.length < 512 || image.subarray(0, 4).toString("ascii") !== "RIFF" || image.subarray(8, 12).toString("ascii") !== "WEBP") {
    fail("Invalid WebP image data for " + asset.id + ".");
  }
  const target = path.resolve(outputRoot, relative);
  if (!target.startsWith(outputRoot + path.sep)) fail("Icon path escaped the public library root.");
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, image);
  totalBytes += image.length;
  bundled.push({
    id: asset.id,
    name: asset.name,
    family: asset.family,
    familyTitle: families.get(asset.family) || asset.family,
    aliases: [asset.slug, asset.family, asset.name].filter(Boolean),
    webpPath: "aximach-icons/" + relative,
    sourceFile: asset.sourceFile || ""
  });
}
if (bundled.length !== 774) fail("Only " + bundled.length + " HD images were extracted; expected all 774.");
const tablerLicense = path.join(root, "node_modules", "@tabler", "icons", "LICENSE");
const lucideLicense = path.join(root, "node_modules", "lucide-react", "LICENSE");
if (!existsSync(tablerLicense) || !existsSync(lucideLicense)) fail("Third-party icon license files are missing.");
writeFileSync(path.join(licenseRoot, "TABLER-MIT.txt"), readFileSync(tablerLicense));
writeFileSync(path.join(licenseRoot, "LUCIDE-ISC.txt"), readFileSync(lucideLicense));
const notices = {
  schemaVersion: 2,
  purpose: "Preloaded, offline manufacturing illustrations and open-source interface icons in AXIMACH Web, Windows and Android packages.",
  noRuntimeDownloads: true,
  manufacturingIllustrations: {
    name: "AXIMACH Manufacturing Icon Library",
    sourceArchive: "AXIMACH_Manufacturing_Icon_Library_WebP_Repo_v1.zip",
    assetCount: bundled.length,
    canvas: "512x512",
    format: "WebP",
    extractedBytes: totalBytes,
    originalSourceLicense: "Not specified in the supplied source pack; source provenance retained.",
    offlinePath: "public/aximach-icons/"
  },
  sources: [
    {
      name: "AXIMACH HD Manufacturing Illustrations",
      assetCount: bundled.length,
      canvas: "512x512",
      format: "WebP",
      rendering: "774 individual images extracted at build time and copied into the offline application package."
    },
    {
      name: "Tabler Icons",
      version: tabler.locked,
      license: "MIT",
      upstream: "https://github.com/tabler/tabler-icons",
      catalogue: "src/tablerIconCatalogue.ts",
      glyphEntries: tablerGlyphs.length
    },
    {
      name: "Lucide React",
      version: lucide.locked,
      license: "ISC",
      upstream: "https://github.com/lucide-icons/lucide"
    }
  ]
};
writeFileSync(path.join(outputRoot, "OPEN_SOURCE_NOTICES.json"), JSON.stringify(notices, null, 2) + "\n");
const generated = [
  "// Generated by scripts/prepare-process-icon-library.mjs. Do not edit by hand.",
  "export type BundledProcessIconAsset = { id:string; name:string; family:string; familyTitle:string; aliases:string[]; webpPath:string; sourceFile:string };",
  "export const BUNDLED_PROCESS_ICON_CATALOG: BundledProcessIconAsset[] = " + JSON.stringify(bundled) + ";",
  "export const BUNDLED_PROCESS_ICON_BY_ID = new Map(BUNDLED_PROCESS_ICON_CATALOG.map(item => [item.id, item]));",
  ""
].join("\n");
writeFileSync(path.join(root, "src", "processIconBundledCatalog.generated.ts"), generated);
console.log("Prepared " + bundled.length.toLocaleString("en-IN") + " individual 512x512 WebP manufacturing illustrations (" + totalBytes.toLocaleString("en-IN") + " bytes).");
console.log("Prepared " + tablerGlyphs.length.toLocaleString("en-IN") + " Tabler outline/filled glyph entries (MIT) and the complete Lucide React set (ISC).");
console.log("All 774 manufacturing illustrations and all bundled interface icons are local and available offline.");
