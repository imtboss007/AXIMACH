# AXIMACH Full Manufacturing Icon Source Archive

## Verified original

- Filename: `AXIMACH_Manufacturing_Icon_Library_v1.zip`
- Size: **186,486,334 bytes**
- SHA-256: `167c435ef271668a8c9e4a1d0a20f791ddffb9e502f8316b04774dfc80e4f452`
- ZIP integrity: passed; 1,608 entries.
- Contents: 774 WebP, 806 PNG, 23 JPG previews, metadata and source examples.

## Owner-requested 20 MB multi-upload format

The verified original was split into **10 parts of 20,000,000 bytes maximum** (the final part is 6,486,334 bytes). All ten parts were compared byte-for-byte against the source. The exact part sizes and SHA-256 values are stored in `assets/icon-library-source/manifest.json`.

Target paths are:

`assets/icon-library-source/AXIMACH_Manufacturing_Icon_Library_v1.zip.part01` through `part10`.

Each part is below GitHub's 25 MB browser-upload individual-file limit and 100 MiB normal Git individual-file limit. Keep the parts outside Git LFS: they are intended as ordinary Git files. Do not rename or reorder them.

### Reassemble and verify

After all ten parts and the manifest are present in the working tree, run:

```bash
node scripts/reassemble-full-icon-library.mjs
```

The script checks the size and SHA-256 of every part, concatenates in manifest order, then checks the final archive size and SHA-256. On failure it deletes the incomplete output.

## Runtime separation

The installed application uses the separately verified **13,178,245-byte WebP build archive**:

`assets/AXIMACH_Manufacturing_Icon_Library_WebP_Repo_v1.zip`

The 178 MiB original is a master artwork/reference source only. It is not required by `prebuild`, `predev`, Android APK or Windows installer packaging. Do not replace the runtime ZIP with the full source ZIP or its parts.

## Upload status

**SPLIT AND CHECKSUMMED LOCALLY — GITHUB BINARY UPLOAD NOT YET COMPLETED.** The connected GitHub API tools in this session support UTF-8 text Git objects but do not expose a binary multi-file upload operation. The manifest and reassembly script are committed; the ten .part files still need to be uploaded to the target branch. Do not claim the full archive is in GitHub until all ten parts are visible there and a clean reassembly passes.
