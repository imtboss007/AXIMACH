#!/usr/bin/env node
import { createHash } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdir, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { pipeline } from "node:stream/promises";

const root = process.cwd();
const folder = path.join(root, "assets", "icon-library-source");
const manifest = JSON.parse(await readFile(path.join(folder, "manifest.json"), "utf8"));
const output = path.join(folder, manifest.archive);
const hash = createHash("sha256");
let total = 0;

await mkdir(folder, { recursive: true });
try {
  const out = createWriteStream(output, { flags: "w" });
  for (const part of manifest.parts) {
    const file = path.join(folder, part.filename);
    const bytes = await readFile(file);
    if (bytes.length !== part.size_bytes) throw new Error(`Size mismatch: ${part.filename}`);
    const digest = createHash("sha256").update(bytes).digest("hex");
    if (digest !== part.sha256) throw new Error(`SHA-256 mismatch: ${part.filename}`);
    hash.update(bytes);
    total += bytes.length;
    if (!out.write(bytes)) await new Promise(resolve => out.once("drain", resolve));
    console.log(`Verified part ${part.index}/${manifest.part_count}: ${part.filename}`);
  }
  out.end();
  await new Promise((resolve, reject) => { out.once("finish", resolve); out.once("error", reject); });
  const finalHash = hash.digest("hex");
  if (total !== manifest.archive_size_bytes) throw new Error(`Archive size mismatch: ${total}`);
  if (finalHash !== manifest.archive_sha256) throw new Error("Reassembled archive SHA-256 mismatch");
  console.log(`Reassembled and verified ${output} (${total} bytes)`);
} catch (error) {
  await rm(output, { force: true });
  throw error;
}
