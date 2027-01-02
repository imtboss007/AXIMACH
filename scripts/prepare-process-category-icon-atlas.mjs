import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const partsDirectory = path.join(root, "src", "processIconSpriteParts");
const partNames = Array.from({ length: 9 }, (_, index) =>
  `hd-category-atlas-${String(index).padStart(2, "0")}.b64`
);

const encoded = [];
for (const name of partNames) {
  const value = (await readFile(path.join(partsDirectory, name), "utf8")).trim();
  if (!value || !/^[A-Za-z0-9+/=]+$/.test(value)) {
    throw new Error(`Invalid or empty HD process icon atlas segment: ${name}`);
  }
  encoded.push(value);
}

const base64 = encoded.join("");
if (base64.length < 50000) {
  throw new Error(`HD process icon atlas is incomplete (${base64.length} base64 characters).`);
}

const image = Buffer.from(base64, "base64");
if (image.length < 30000 ||
    image.toString("ascii", 0, 4) !== "RIFF" ||
    image.toString("ascii", 8, 12) !== "WEBP") {
  throw new Error("Reconstructed HD process category atlas is not a valid WebP image.");
}

const outputDirectory = path.join(root, "public", "aximach-icons");
await mkdir(outputDirectory, { recursive: true });
const outputPath = path.join(outputDirectory, "process-category-icons.webp");
await writeFile(outputPath, image);
console.log(`Prepared HD AXIMACH process category atlas: ${image.length.toLocaleString("en-US")} bytes from ${partNames.length} verified segments.`);
