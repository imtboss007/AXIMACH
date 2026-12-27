import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const partDirectory = resolve(root, "src/processIconSpriteParts");
const partCount = 10;
const encoded = Array.from({ length: partCount }, (_, index) => {
  const part = String(index).padStart(2, "0");
  return readFileSync(resolve(partDirectory, `part-${part}.b64`), "utf8").trim();
}).join("");

if (!encoded || encoded.length % 4 !== 0 || !/^[A-Za-z0-9+/]+=*$/.test(encoded)) {
  throw new Error("The AXIMACH process icon atlas source parts are incomplete or malformed.");
}

const sprite = Buffer.from(encoded, "base64");
if (sprite.length < 50_000 ||
    sprite.toString("ascii", 0, 4) !== "RIFF" ||
    sprite.toString("ascii", 8, 12) !== "WEBP") {
  throw new Error("The reconstructed AXIMACH process icon atlas is not a complete WebP image.");
}

const assetDirectory = resolve(root, "src/assets");
mkdirSync(assetDirectory, { recursive: true });
writeFileSync(resolve(assetDirectory, "manufacturing-process-icons.webp"), sprite);
process.stdout.write(`Prepared offline AXIMACH process icon atlas: ${sprite.length.toLocaleString()} bytes (1536×870, 32×29 tiles).\\n`);
