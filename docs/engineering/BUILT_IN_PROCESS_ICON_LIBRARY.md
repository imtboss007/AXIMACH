# Built-in AXIMACH Process Icon Library

## No-cost open-source source packs

AXIMACH now uses a pinned, preloaded vector icon library assembled from two public GitHub repositories:

- **FreeCAD CAM** — 142 CAM operation, machine, tool and tool-shape SVG icons from `FreeCAD/FreeCAD`, pinned to commit `dd6ccff6ffe4889461f61467e46b66c98a971e97`, under LGPL-2.1.
- **Game Icons mechanical subset** — 127 manufacturing/mechanical SVG icons from `game-icons/icons`, pinned to commit `82d948812bfe3f269ef8f731dcdb07b08160edc4`, under CC BY 3.0. Author attribution is retained per icon.

The pinned file manifest is `assets/icon-library-source/opensource-manufacturing-icons.json`. The build fetches those exact SVG source files and license texts from the pinned GitHub commits, verifies the SVG content, writes them into `public/aximach-icons/opensource/`, and generates `src/processIconBundledCatalog.generated.ts`.

## Offline application behavior

The GitHub fetch happens only while preparing a developer/CI build. Vite copies the resulting assets into `dist/aximach-icons`; Electron packages `dist/**/*` into the Windows app; Capacitor copies the same Vite output into Android WebView assets. Installed AXIMACH does not contact GitHub and does not require users to import icons.

SVGs are resolution-independent vector artwork and remain crisp at different display sizes. The picker supports these alongside Tabler, Lucide, the legacy AXIMACH atlas and user-imported artwork.

## Licensing and scope

The generated `OPEN_SOURCE_NOTICES.json` and `licenses/` files are shipped with the app. The FreeCAD and Game Icons sources are identified separately; Game Icons attribution is retained in the generated catalogue. This replacement pack is 269 open-source vector icons. It is not represented as the separate 774-image / 512×512 WebP archive that was previously supplied, whose redistribution licence was not established.

## CI acceptance

CI verifies that the web build, Windows ASAR and Android assets each contain all 269 SVGs and both source licences. No external icon download occurs at application runtime.
