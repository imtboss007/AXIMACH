# Built-in AXIMACH Process Icon Library

## Application behaviour

The Process Directory and Icon Studio use the 774-image manufacturing WebP library as a bundled application asset. On first use, AXIMACH seeds the bundled archive into IndexedDB automatically, then reuses the offline cache. Users must not be asked to download, browse for, or import a ZIP.

## Required binary asset

Place the supplied optimized WebP archive at:

`public/aximach-icons/AXIMACH_Manufacturing_Icon_Library_WebP_Repo_v1.zip`

Expected source archive:
- File: `AXIMACH_Manufacturing_Icon_Library_WebP_Repo_v1(1).zip`
- Size: 13,178,245 bytes
- SHA-256: `222af1b64b233f10cb1faa9ce542ab39906e51a6082db92dbb13f7e22f3ddac4`
- Contents: 774 individual 512×512 WebP illustrations, metadata/asset-index.csv and metadata/manifest.json.

The ZIP is a static asset, not a user-facing download. Vite copies it into `dist/aximach-icons/`; Electron and Capacitor then package it with the app. The runtime calls `ensureBundledProcessIconLibrary()` and stores the extracted WebP assets in IndexedDB for offline use.

## Acceptance

- No file picker or manual ZIP import UI.
- First launch seeds exactly 774 images from the bundled archive.
- Subsequent launches use the offline IndexedDB cache without re-extracting.
- Existing process icon IDs remain stable (`zip:<id>`).
- Selected icon data is embedded into shared process records for other devices.
- Windows installer and Android APK both contain the archive.
- CI verifies the archive checksum, size, manifest and 774 WebP entries before packaging.

## Packaging status

The runtime integration is committed. The binary archive itself must also be present at the required path before a release can be considered complete. Do not release an APK or installer claiming the 774-icon library is bundled while that file is absent.
