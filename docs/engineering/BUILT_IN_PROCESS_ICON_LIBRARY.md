# Built-in AXIMACH Process Icon Library

## Runtime behaviour

The 774-image, 512×512 WebP manufacturing library is shipped as static assets inside AXIMACH. Process Directory, Icon Studio-linked process records, and icon selection use those packaged images directly.

- No user ZIP download.
- No user ZIP import or export.
- No first-launch extraction.
- No IndexedDB cache required for the built-in library.
- The images work offline because they are part of the installed app.
- Existing historical ZIP-imported icons remain readable from IndexedDB for backward compatibility.
- Selected process icons continue to be embedded in the saved process record where cross-device record portability is required.

## One-time source archive

The optimized source archive is retained in the repository as a build input at:

`assets/AXIMACH_Manufacturing_Icon_Library_WebP_Repo_v1.zip`

Expected archive:
- Original supplied file: `AXIMACH_Manufacturing_Icon_Library_WebP_Repo_v1(1).zip`
- Size: 13,178,245 bytes
- SHA-256: `222af1b64b233f10cb1faa9ce542ab39906e51a6082db92dbb13f7e22f3ddac4`
- Contents: 774 individual 512×512 WebP illustrations, `metadata/asset-index.csv` and `metadata/manifest.json`.

This source ZIP is a build input only. Users never see it.

## Build process

`npm run prepare:process-icon-library` validates the exact size and SHA-256, verifies the ZIP directory and metadata, checks every WebP signature, extracts the image files to `public/aximach-icons/`, and generates `src/processIconBundledCatalog.generated.ts`.

The package `prebuild` and `pretest:functional` scripts run this preparer before TypeScript compilation and tests. Vite copies the WebP assets into `dist/aximach-icons/`; Capacitor and Electron then package those files into Android and Windows deliverables.

The library uses stable IDs in the form `zip:<id>`. The catalogue contains all 774 items and their family names.

## Acceptance

- All 774 images exist in the generated static output.
- The generated catalogue and picker use matching stable IDs.
- The picker renders bundled WebP paths directly.
- There is no manual ZIP upload control.
- Process Directory suggestions and explicit icon assignments can resolve the bundled IDs.
- Windows installer and Android APK each include `dist/aximach-icons/`.
- CI fails safely if the source archive is missing, has the wrong hash, or does not contain exactly 774 valid WebP images.

## Current repository status

The static catalogue, renderer, build preparer, and tests are committed. The 13 MB source archive still needs to be added once at the repository path above; the GitHub connection available in this session can write text files but cannot transfer the local binary ZIP into the Git repository. Until that one-time repository asset upload is completed, builds intentionally stop at the preparer rather than generating incomplete APK or EXE files.
