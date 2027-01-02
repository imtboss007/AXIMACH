# AXIMACH Icon Intelligence — V10 Execution Profile

**Purpose:** apply the user's Universal GitHub Project Intelligence & Implementation Engine V10 to the specific AXIMACH manufacturing-icon workflow. This is an executable engineering brief, not a claim that every item below is already implemented.

## Mission

Make one approved manufacturing-process icon reusable everywhere in AXIMACH. The user should be able to search by a process, machine, synonym, operation description, or reference image and receive the exact approved artwork already catalogued. Never generate a visually similar replacement when an approved icon exists.

## Repository baseline (refresh before every implementation batch)

- Repository: `imtboss007/AXIMACH`
- Current feature branch: `feat/aximach-creative-technique-intelligence`
- PR #34: keep open and draft; do not merge, release, or deploy without explicit approval.
- Existing icon-related source: `src/IconStudio.tsx`, `src/ProcessAtlasIcon.tsx`, `src/userProcessIconCatalog.ts`, `src/userProcessIconCatalog.data.ts`, `src/userProcessIconCatalog.rows-*.ts`, `src/ProcessDirectoryArtwork.tsx`.
- Existing source-of-truth artwork expected by the renderer: `public/process-icon-library/manufacturing-process-icons.webp`.
- User-supplied source package: 30 manufacturing icon sheets in `Icons.zip`, plus the reviewed contact sheet and atlas files in the originating conversation. Conversation attachments are not automatically available to GitHub Actions; explicitly add the verified production asset to the repository before claiming offline availability.
- Latest inspected feature head: `49d4fd20353268ae9993f0767bd48cc1b05623bc`. Exact-head workflow run #7600 failed in frontend build, Windows packaging, and manufacturing regression; Android emulator acceptance was skipped. Security audit passed. Do not treat the separate agentic-compile success as product-build success.

## User experience contract

### A. Search and reuse

1. Provide one prominent search field in Icon Studio.
2. Search canonical process name, machine name, operation family, common shop-floor wording, spelling variants, abbreviations, aliases, and user tags.
3. Normalize case, punctuation, diacritics, whitespace, and common British/American variants (centre/center).
4. Rank in this order: exact canonical name; exact approved alias; exact machine/process context; token match; fuzzy/semantic suggestion.
5. Exact/alias matches must return the same stable icon ID and artwork. Suggestions must be visibly labelled as suggestions and must never silently replace an exact match.
6. Show the canonical name, family, stable ID, source sheet, and preview. If multiple meanings are plausible, ask for the process context rather than choosing an arbitrary icon.
7. Search results must work in Icon Studio and every icon picker across the application.

### B. New icon intake

Accept:
- One reference image.
- Multiple images.
- A ZIP containing numbered sheets.
- A contact sheet / atlas.
- A plain-language process or machine description.

For uploaded sheets:
1. Preserve the original file unchanged as source evidence.
2. Detect image dimensions, page count, grid, margins, tile boundaries, and numbering.
3. Create a contact-sheet preview for human review.
4. Extract candidate tiles without stretching, cropping away meaningful geometry, or changing the user's depicted process.
5. Record each tile's original filename, sheet number, row, column, source dimensions, crop rectangle, and source checksum.
6. Use image understanding to identify the manufacturing operation; use text/OCR only as supporting evidence.
7. Compare candidates against the existing registry and flag duplicates/near-duplicates.
8. Never invent a process name where the illustration is ambiguous. Put it in a review queue.
9. Ask for confirmation only for genuinely ambiguous process meaning or an icon whose visual identity materially differs from an existing entry. Batch-confirm clear, labelled rows together.

### C. Icon creation when no approved icon exists

Create a consistent manufacturing pictogram that is:
- Technically faithful to the operation and its tooling/workpiece relationship.
- Clear at 16, 20, 24, 32 and 48 px.
- Legible in light and dark themes.
- Geometrically consistent with the approved AXIMACH icon family.
- Clean, high-contrast, uncluttered, and recognisable without a text label.
- Exported as SVG where vector creation is suitable, with an optimised raster fallback only when needed.

Before adding it:
1. Check for an existing exact or alias match.
2. Check the visual duplicate index.
3. Validate that the drawing depicts the intended process (not merely a generic machine).
4. Assign a stable, immutable ID.
5. Store canonical name, family, aliases, tags, source/provenance, version, checksum, and review state.
6. Generate preview sizes and add search-index entries.
7. Mark as `approved` only after the defined review gate. Unreviewed generated art must not appear as an approved exact match.

### D. Central registry and global reuse

Create/maintain one registry with:
- Stable icon ID (never use array index as identity).
- Canonical name and category/family.
- Search aliases and tags.
- Asset path and media type.
- Source provenance and checksum.
- Version and approval state.
- Optional machine/process relationship.
- Deprecated/replaced-by metadata without deleting historical IDs.

All application modules must use one shared resolver and renderer. Do not create local icon maps in individual pages. A module should request an icon by stable ID or process label plus context. The shared resolver returns the canonical asset and accessible label.

If no exact approved icon exists:
- Show a neutral, clearly marked generic placeholder.
- Offer “Request / create icon”.
- Never substitute a different manufacturing process icon without telling the user.

### E. Icon Studio controls

Provide:
- Search all / family filters.
- Exact-match and suggestion distinction.
- Grid/list view.
- Large preview and source provenance.
- Favourite / recent icons.
- Copy stable ID.
- Assign icon to a module/process.
- Import image/ZIP.
- Review queue for unlabelled or ambiguous tiles.
- Duplicate comparison and merge aliases.
- Version history and restore.
- Export approved SVG/PNG and registry JSON.
- Offline availability status.

Keep the UI compact, readable and touch-friendly. Preserve current AXIMACH theme tokens and reduced-motion preferences. Do not add a new UI framework for this feature.

## Data and asset rules

- The user's 30 sheets are the primary artwork source. Do not replace them with unrelated stock icons.
- Keep originals in a source/evidence folder or immutable archive; package optimised, approved assets for runtime.
- Use a sprite only if its grid dimensions, cell positions and crop math are verified. A sprite path in TypeScript is not proof the binary exists.
- Prefer individually named SVGs for newly created icons and stable IDs for lookup; sprite atlases can remain for imported sheet artwork.
- Keep a machine-readable manifest (JSON/CSV) and a human-readable index.
- Make asset import reproducible through a script; never rely on manual one-off crops.
- Keep runtime offline-capable. No remote image service, paid API, external CDN, or network fetch is required to render an approved icon.
- Do not store uploaded artwork in localStorage. Persist durable registry metadata and assets through the application's existing server/data layer where supported; use local cache only as a cache.

## Acceptance tests (must be executable)

1. Registry IDs are unique and stable.
2. Canonical names and aliases normalise to deterministic results.
3. Ambiguous aliases do not silently choose a wrong process.
4. Reference-only sheets/posters are not returned as process icons.
5. Every approved registry asset path exists and can be decoded.
6. Every atlas crop is within source image bounds and has the expected dimensions.
7. Every module picker resolves the same ID to the same artwork.
8. Missing icons use an explicit placeholder, never a misleading substitute.
9. Importing the same file twice is idempotent by checksum.
10. Duplicate candidates are flagged rather than silently duplicated.
11. Search works offline and on Android / Windows package builds.
12. SVGs have accessible labels and decorative images are hidden from assistive technology.
13. Visual snapshots cover light/dark themes and 16–48 px rendering.
14. Existing manufacturing/module regression tests remain green.
15. Browser smoke, Android APK, Android 12 emulator, and Windows installer all pass on the exact tested commit.

## V10 execution sequence for this workstream

**P0 — integrity and build:** inspect branch/head, inspect latest Actions failure logs, confirm source sheets and packaged atlas, repair missing/broken imports or asset paths, add registry/asset validation. Do not start new decorative work until the build is green.

**P1 — reliable search:** canonical ID resolver, aliases, normalisation, deterministic ranking, ambiguity handling, one shared renderer, global picker integration.

**P2 — intake and persistence:** reproducible ZIP/image import, crop manifest, duplicate detection, review queue, asset packaging, offline persistence.

**P3 — creation studio:** guided new-icon generation/authoring, SVG quality checks, preview sizes, versioning and approval.

**P4 — polish and acceptance:** responsive Icon Studio, keyboard/touch/accessibility, screenshot tests, package verification and exact-head GitHub Actions.

For every batch: inspect source → define defect → choose minimal compatible solution → implement → inspect diff → run targeted tests → update requirement register → run exact-head Actions. No test or agent execution may be claimed without actual evidence.

## Requirement register IDs

| ID | Requirement | Priority |
|---|---|---|
| AXI-ICON-001 | Preserve and package the user's source atlas and original sheets | P0 |
| AXI-ICON-002 | Verify sprite path, dimensions, crop math and runtime asset availability | P0 |
| AXI-ICON-003 | Stable icon IDs and machine-readable registry | P0 |
| AXI-ICON-004 | Deterministic canonical-name and alias search | P1 |
| AXI-ICON-005 | Shared resolver/renderer across every module and picker | P1 |
| AXI-ICON-006 | Clear ambiguity and no misleading fallback | P1 |
| AXI-ICON-007 | Image/ZIP import and reproducible crop manifest | P2 |
| AXI-ICON-008 | Duplicate detection and review queue | P2 |
| AXI-ICON-009 | Persistent, offline-capable approved icon library | P2 |
| AXI-ICON-010 | Guided creation of missing process pictograms | P3 |
| AXI-ICON-011 | Approval, versioning, restore and export | P3 |
| AXI-ICON-012 | Responsive/accessibility/performance acceptance | P4 |
| AXI-ICON-013 | Exact-head Android, Windows, browser and regression validation | P4 |

## Current verified gaps at V10 profile creation

- The branch contains the registry/search code and Icon Studio integration points.
- The renderer references `/process-icon-library/manufacturing-process-icons.webp`.
- The inspected branch tree did **not** contain `public/process-icon-library/manufacturing-process-icons.webp`; the user-uploaded atlas exists in the conversation but is not yet committed to the repository. This is a P0 packaging defect.
- The latest exact-head workflow #7600 failed in the frontend build, Windows packaging and manufacturing regression jobs. Security audit passed; Android emulator acceptance was skipped. Retrieve and fix the actual failing logs before claiming a cause or a repair.
- The current search resolver has exact/alias and substring matching. Fuzzy/semantic ranking, ambiguity UI, ZIP intake, durable registry persistence, duplicate review, and approval/version workflow are not yet demonstrated as complete.
- The prior catalogue row files exist on the branch. Their presence does not prove that all 30 source sheets have been fully mapped or that every crop points to the intended tile. Reconcile the full source archive against the registry before calling the atlas complete.

## Delivery report format

Report repository, branch, exact commit; discovered existing/defective/missing capabilities; implementation files; open-source research and adoption decisions; actual test commands and exact Actions run IDs; asset packaging status; unresolved blockers. Distinguish implemented from tested. Keep PR #34 draft and do not merge or deploy.
