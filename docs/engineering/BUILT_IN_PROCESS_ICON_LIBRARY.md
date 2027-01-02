# Built-in AXIMACH Process Icon Library

## Runtime behaviour

AXIMACH uses a self-contained, offline-first icon catalogue in Process Directory and Icon Studio. The picker combines the project's own manufacturing process atlas and mechanical component glyphs with two open-source icon collections that are already installed as application dependencies:

- **Tabler Icons 3.50.0 — MIT.** The checked-in glyph catalogue indexes the outline and filled variants. The matching Tabler webfont stylesheets and font files are bundled into the Vite application.
- **Lucide React — ISC.** The application bundles the complete exported Lucide icon set and renders the selected icon as a local React component.
- **AXIMACH manufacturing artwork.** Existing checked-in process sprite atlases and mechanical glyph artwork remain included.

The collections are indexed in the process icon picker with stable IDs (`tabler:<variant>:<name>` and `lucide:<component>`). The picker displays the source and licence family for a selected third-party icon.

## Offline packaging

The icon preparation step does not contact an external icon service and does not download assets. It validates the installed, lockfile-pinned packages and checked-in Tabler catalogue, copies their MIT/ISC license texts into `public/aximach-icons/licenses/`, and writes `OPEN_SOURCE_NOTICES.json`.

Vite copies the webfont, bundled React components, catalogue and notices into `dist/`. The same `dist/` directory is packaged by Electron for the Windows installer and copied by Capacitor into Android WebView assets for the APK. Runtime icon rendering therefore does not require a network connection.

## Legacy ZIP compatibility

Historical process icons previously imported by a user remain readable from IndexedDB through the existing ZIP compatibility store. The original 1,608-entry AXIMACH ZIP source is **not** a build dependency and is not claimed to be part of this open-source replacement. The ten-part source archive manifest is retained as provenance for that optional user-provided collection; builds no longer fail when those unattached binary parts are absent.

## Acceptance

- The icon preparer validates package-lock versions and MIT/ISC licence metadata.
- The checked-in Tabler catalogue contains at least 6,000 outline/filled entries (the current checked-in index contains 6,257 entries).
- Tabler font stylesheets and font files are included in the web output.
- Lucide icon exports and Tabler glyph identifiers are included in the application JavaScript.
- Both license texts and source notices are packaged in web, Windows and Android app assets.
- No build or runtime step depends on the missing 186 MB ZIP or performs an icon download.
- Historical IndexedDB-imported ZIP icons remain supported for backward compatibility.

## Open-source sources

- Tabler Icons: https://github.com/tabler/tabler-icons (MIT)
- Lucide: https://github.com/lucide-icons/lucide (ISC; `lucide-react` package)
- AXIMACH project: https://github.com/imtboss007/AXIMACH
