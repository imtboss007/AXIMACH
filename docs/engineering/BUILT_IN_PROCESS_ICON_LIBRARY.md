# Built-in AXIMACH Process Icon Library

## Built-in manufacturing artwork

AXIMACH's Process Directory and Icon Studio use the supplied AXIMACH Manufacturing Icon Library WebP Repo Pack. The source manifest defines **774 individual WebP illustrations on 512×512 canvases** across manufacturing process families and machine categories.

The build extracts the images into `public/aximach-icons/` and generates `src/processIconBundledCatalog.generated.ts` from the archive's own `metadata/manifest.json`. The Process Icon Picker reads this generated catalogue; the selected image is rendered from its individual WebP file, not from the older 48×30 sprite atlas.

The verified source archive is 13,178,245 bytes with SHA-256 `222af1b64b233f10cb1faa9ce542ab39906e51a6082db92dbb13f7e22f3ddac4`. The source archive is expected at `assets/icon-library-source/AXIMACH_Manufacturing_Icon_Library_WebP_Repo_v1.zip`. For a GitHub PR attachment workflow, set `AXIMACH_HD_ICON_ARCHIVE_URL` to the public GitHub user-attachment URL; the build checks the exact byte length and SHA-256 before extraction. The build downloads the source archive at build time, extracts all 774 assets and verifies the WebP signatures and manifest dimensions. No icon upload or download is required from the installed app.

## Offline packaging

Vite copies the complete `public/aximach-icons/` tree into `dist/aximach-icons/`. Electron includes `dist/**/*` in the Windows application payload. Capacitor syncs the same Vite output into Android WebView assets. Both installed applications therefore render manufacturing illustrations locally with no runtime network request.

The manufacturing source pack's README states that its 512×512 canvases are upscaled/sharpened crops from reference sheets. The source pack does not specify a redistribution licence. The build preserves the supplied manifest and does not mislabel the artwork as MIT/ISC. Tabler (MIT) and Lucide (ISC) remain separately attributed in the generated notices.

## Acceptance checks

- Source archive has exactly 774 manifest assets.
- All 774 entries declare WebP and 512×512 canvases.
- Every manifest path resolves to a file inside the archive; unsafe paths and duplicate IDs are rejected.
- All 774 WebP files are copied into the Vite output.
- Browser, Windows installer and Android APK packaging verify the offline asset count.
- App UI uses individual 512×512 WebP images. No user import is required to access the supplied library.
