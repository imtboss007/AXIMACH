import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdtemp, lstat, readFile, rm, mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
const require = createRequire(import.meta.url);
const extract = require("../vendor/secure-extract-zip");
const fixtures = {
  "safe-nested-symlink.zip":"UEsDBBQAAAAIAAAAIQD6QwfhHwAAAB0AAAAPAAAAbmVzdGVkL3BhcnQudHh0c4zw9HV09lAoTkxLVUitKClKTC7JzM9TSM5ITc4GAFBLAwQUAAAACAAAACEAN72QDQoAAAAIAAAAFAAAAG5lc3RlZC9wYXJ0LWxpbmsudHh0K0gsKtErqSgBAFBLAQIUAxQAAAAIAAAAIQD6QwfhHwAAAB0AAAAPAAAAAAAAAAAAAACkgQAAAABuZXN0ZWQvcGFydC50eHRQSwECFAMUAAAACAAAACEAN72QDQoAAAAIAAAAFAAAAAAAAAAAAAAA/6FMAAAAbmVzdGVkL3BhcnQtbGluay50eHRQSwUGAAAAAAIAAgB/AAAAiAAAAAAA",
  "zip-slip.zip":"UEsDBBQAAAAAAM1umF1HPvp0CQAAAAkAAAAfAAAALi4vYXhpbWFjaC16aXAtc2xpcC1vdXRzaWRlLnR4dG1hbGljaW91c1BLAQIUAxQAAAAAAM1umF1HPvp0CQAAAAkAAAAfAAAAAAAAAAAAAACAAQAAAAAuLi9heGltYWNoLXppcC1zbGlwLW91dHNpZGUudHh0UEsFBgAAAAABAAEATQAAAEYAAAAAAA==",
  "backslash-traversal.zip":"UEsDBBQAAAAAAM1umF1HPvp0CQAAAAkAAAAjAAAALi5cLi5cYXhpbWFjaC1iYWNrc2xhc2gtb3V0c2lkZS50eHRtYWxpY2lvdXNQSwECFAMUAAAAAAM1umF1HPvp0CQAAAAkAAAAjAAAAAAAAAAAAAACAAQAAAAAuLi5cLi5cYXhpbWFjaC1iYWNrc2xhc2gtb3V0c2lkZS50eHRQSwUGAAAAAAEAAQBRAAAASgAAAAAA",
  "external-symlink.zip":"UEsDBBQAAAAIAAAAIQDeUdM9KgAAAC8AAAAPAAAAbGluay10by1vdXRzaWRl09PT14OhktwC/cSKzNzE5Azd1IqSosTkEt2qzALd/NKS4syUVL2SihIAUEsBAhQDFAAAAAgAAAAhAN5R0z0qAAAALwAAAA8AAAAAAAAAAAAAAP+hAAAAAGxpbmstdG8tb3V0c2lkZVBLBQYAAAAAAQABAD0AAABXAAAAAAA=",
  "symlink-then-file.zip":"UEsDBBQAAAAAAAAAIQBJuqQACgAAAAoAAAAQAAAAbmVzdGVkL2FsaWFzLnR4dHRhcmdldC50eHRQSwMEFAAAAAAAAAAhAEr01VQLAAAACwAAABAAAABuZXN0ZWQvYWxpYXMudHh0cmVwbGFjZW1lbnRQSwECFAMUAAAAAAAAACEASbqkAAoAAAAKAAAAEAAAAAAAAAAAAAAA/6EAAAAAbmVzdGVkL2FsaWFzLnR4dFBLAQIUAxQAAAAAAAAAIQBK9NVUCwAAAAsAAAAQAAAAAAAAAAAAAACkgTgAAABuZXN0ZWQvYWxpYXMudHh0UEsFBgAAAAACAAIAfAAAAHEAAAAAAA=="
};
async function withTempDirectory(run) {
  const parent=await mkdtemp(path.join(os.tmpdir(),"aximach-extract-zip-"));
  const destination=path.join(parent,"out");
  const fixtureDirectory=path.join(parent,"fixtures");
  await mkdir(fixtureDirectory);
  for(const [name,data] of Object.entries(fixtures))await writeFile(path.join(fixtureDirectory,name),Buffer.from(data,"base64"));
  try{await run({parent,destination,fixtureDirectory});}
  finally{await rm(parent,{recursive:true,force:true});}
}
test("secure ZIP extraction still handles regular nested files and safe internal symlinks",async()=>{
  await withTempDirectory(async({destination,fixtureDirectory})=>{
    await extract(path.join(fixtureDirectory,"safe-nested-symlink.zip"),{dir:destination});
    assert.equal(await readFile(path.join(destination,"nested","part.txt"),"utf8"),"AXIMACH safe extraction check");
    assert.equal(await readFile(path.join(destination,"nested","part-link.txt"),"utf8"),"AXIMACH safe extraction check");
    assert.equal((await lstat(path.join(destination,"nested","part-link.txt"))).isSymbolicLink(),true);
  });
});
test("secure ZIP extraction rejects forward-slash traversal before writing outside",async()=>{
  await withTempDirectory(async({parent,destination,fixtureDirectory})=>{
    await assert.rejects(extract(path.join(fixtureDirectory,"zip-slip.zip"),{dir:destination}),/Unsafe ZIP entry traversal path|escapes the extraction directory|invalid relative path/);
    await assert.rejects(lstat(path.join(parent,"aximach-zip-slip-outside.txt")),{code:"ENOENT"});
  });
});
test("secure ZIP extraction rejects Windows backslash traversal on every host",async()=>{
  await withTempDirectory(async({destination,fixtureDirectory})=>{
    await assert.rejects(extract(path.join(fixtureDirectory,"backslash-traversal.zip"),{dir:destination}),/Unsafe ZIP entry traversal path|escapes the extraction directory|invalid relative path/);
  });
});
test("secure ZIP extraction rejects symlink targets outside the extraction root",async()=>{
  await withTempDirectory(async({destination,fixtureDirectory})=>{
    await assert.rejects(extract(path.join(fixtureDirectory,"external-symlink.zip"),{dir:destination}),/ZIP symlink target escapes the extraction root/);
    await assert.rejects(lstat(path.join(destination,"link-to-outside")),{code:"ENOENT"});
  });
});
test("secure ZIP extraction rejects replacing an existing symlink with a regular entry",async()=>{
  await withTempDirectory(async({destination,fixtureDirectory})=>{
    await assert.rejects(extract(path.join(fixtureDirectory,"symlink-then-file.zip"),{dir:destination}),/Refusing to overwrite a symlink ZIP destination/);
    assert.equal((await lstat(path.join(destination,"nested","alias.txt"))).isSymbolicLink(),true);
  });
});
