# AXIMACH Full Manufacturing Icon Library — Offline App Bundling

## Verified source archive

- Filename: `AXIMACH_Manufacturing_Icon_Library_v1.zip`
- Size: **186,486,334 bytes** (approximately 178 MiB)
- SHA-256: `167c435ef271668a8c9e4a1d0a20f791ddffb9e502f8316b04774dfc80e4f452`
- ZIP integrity: passed; **1,608 entries**.
- Contents: **774 WebP icons, 806 PNG assets, 23 JPG previews**, metadata and source examples.

## Required installed-app behavior

The complete source archive is part of the application payload. A user must not need to import, download, copy or configure a separate icon library after installing AXIMACH.

Every build performs these steps:

1. Reassemble the ten committed, checksummed parts into `assets/icon-library-source/AXIMACH_Manufacturing_Icon_Library_v1.zip`.
2. Verify each part's size and SHA-256 and then verify the full archive's size and SHA-256.
3. Extract and validate all 774 indexed 512×512 WebP icons into `public/aximach-icons/`, and generate the typed catalog.
4. Copy the complete original archive into `public/aximach-icon-library/AXIMACH_Manufacturing_Icon_Library_v1.zip`.

Vite copies both public directories into `dist/`. Electron Builder includes `dist/**/*` in the Windows application package. Capacitor uses `dist` as its `webDir`, so the same library is copied into the Android app assets before APK compilation. The selected icons render from local WebP files without a network request or a user import step. The full original archive is also retained inside each package for the complete source/reference collection.

The full source archive is approximately 178 MiB. APK and Windows installer size will increase accordingly; this is intentional and is not a reason to remove or externalise the library.

## Owner-requested 20 MB multi-upload format

The verified original was split into **10 parts of 20,000,000 bytes maximum** (the final part is 6,486,334 bytes). The parts were compared byte-for-byte against the source. Their sizes and SHA-256 values are recorded in `assets/icon-library-source/manifest.json`.

Target paths are `assets/icon-library-source/AXIMACH_Manufacturing_Icon_Library_v1.zip.part01` through `part10`. Keep the parts outside Git LFS: they are intended as ordinary Git files. Do not rename or reorder them.

## Build commands

`prepare:full-icon-library` is automatically invoked by `prebuild`, `predev` and `pretest:functional`. A normal `npm run build`, Windows packaging command, or Android web build therefore prepares the same full library. Users of the packaged application do not run these commands.

The reassembled ZIP is a generated, ignored build input. Commit the ten verified parts and manifest, not the generated ZIP.

## Upload status

The manifest and reassembly script are committed. **The ten binary parts still need to be visible on the target branch before CI can reassemble the source.** Do not claim the packaged app contains the library until GitHub Actions verifies the expected archive checksum in `dist/aximach-icon-library/` and the Windows/Android package jobs pass.
