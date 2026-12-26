# AXIMACH Master Source Register

The prior **111-entry** register is retained as the row-level inventory:
- [Inventory guide](audits/README-111-entry-inventory.md)
- [Entries 1–38](audits/111-entry-inventory-part-01.csv)
- [Entries 39–76](audits/111-entry-inventory-part-02.csv)
- [Entries 77–111](audits/111-entry-inventory-part-03.csv)

Those CSVs preserve the earlier workbook's review/adoption snapshot; they are not a fresh 2026 verification of every upstream source. Ambiguous names, commercial services and sources without clear licences remain blocked until individually resolved.

## Newly named virtualization sources — GitHub metadata check, 7 Dec 2026

| Source | Metadata | Licence metadata | Status / AXIMACH use |
|---|---|---|---|
| https://github.com/Artleboss2/Veyra | Repository found; active, main | MIT | VERIFIED metadata; Windows Android-emulator candidate |
| https://github.com/BangerSoul/EmberbirdOS | Repository found; active, master | Apache-2.0 | VERIFIED metadata; QEMU+WHPX Android subsystem candidate |
| https://github.com/xoureldeen/Vectras-VM-Android | Repository found; active, master | GPL-2.0 | VERIFIED metadata; Android-hosted QEMU VM, not APK test runner |
| https://github.com/rhn-1k/QubeVM | Repository found; active, main | GPL-3.0 | VERIFIED metadata; Android QEMU virtualizer, compatibility review needed |
| https://github.com/VirtualBox/virtualbox | Repository found; active, main | GPL-3.0 metadata | NEEDS LICENSE REVIEW; component licensing/redistribution needs deeper review |
| https://github.com/qemu/qemu | Repository found; active, master | NOASSERTION from GitHub API | NEEDS LICENSE REVIEW; inspect upstream release and per-component notices |
| https://github.com/google/android-emulator-container-scripts | Repository found; active, master | Apache-2.0 | VERIFIED metadata; CI/container host compatibility still required |
| https://github.com/waydroid/waydroid | Repository found; active, main | GPL-3.0 | VERIFIED metadata; Linux container host requirements apply |
| https://github.com/BlissRoms-x86/BlissOS | Supplied URL returned 404 | Unknown | NOT FOUND at supplied URL; canonical source unresolved |
| https://github.com/android-x86/android-x86 | Supplied URL returned 404 | Unknown | NOT FOUND at supplied URL; canonical source unresolved |

The exact metadata snapshot is also in [supplemental-virtualization-sources.csv](audits/supplemental-virtualization-sources.csv). Repository existence and API licence metadata do not prove full source, security, maintenance, compatibility or commercial-use acceptance.

## Current AXIMACH foundation

Verified from the current branch: React 19, TypeScript, Vite, Capacitor, Electron, custom CSS, Motion, Lucide/Tabler, custom WebGL shader canvas, React Flow, ECharts, Zod and Playwright. The 111-entry register remains the main index for the rest of the supplied list. Fresh per-repository verification is still outstanding for candidates not directly inspected in this initiative.


## Added creative engineering sources — 9 Dec 2026

| Supplied source | Verified location / pinned snapshot | Capability class | Primary status | AXIMACH decision |
|---|---|---|---|---|
| [VoiceStudio-Labs/VoiceStudio](https://github.com/VoiceStudio-Labs/VoiceStudio) | The supplied repository README says development moved to [debpalash/VoiceStudio](https://github.com/debpalash/VoiceStudio), commit `b6a1a54f5fe9dbc297c1f9efc47ba06079491657` | Standalone local AI voice studio: voice cloning/design, dubbing, dictation, transcription and narration | VERIFIED (supplied URL redirects development to canonical repository) | Study only; do not embed its AGPL-3.0-only application code in AXIMACH. Revisit only as a separately licensed/isolated tool if voice workflows are approved. |
| [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes), commit `55aaaf237bf8a57efadd7b56dea463fe4dc67b93` | Main branch; README + root package manifest + LICENSE inspected | HTML/CSS/JS/media to deterministic MP4 rendering; CLI, Studio and SDK workflows | VERIFIED | Reuse selectively as an optional, separate media-production workflow. Do not add to the AXIMACH app bundle or main Node runtime. |
| [Nutlope/hallmark](https://github.com/Nutlope/hallmark), commit `04977e15f3dfd6ee4b74c887dac3eb52665d6c92` | Main branch; README, `skills/hallmark/SKILL.md`, `scripts/sloplint.mjs` and LICENSE inspected | AI design skill, project-aware direction, theme references, responsive browser audit and preservation checks | VERIFIED REFERENCE COLLECTION | Study selected QA principles and use them as review prompts. Do not install it as an AXIMACH runtime package or let its opinionated style rules override manufacturing usability. |

### Compatibility notes

- VoiceStudio's canonical root and Electron workspace declare `AGPL-3.0-only`; its monorepo uses Bun workspaces. The supplied VoiceStudio-Labs URL is not the current development home.
- HyperFrames' README advertises Node.js `>=22.19`; AXIMACH's package currently declares `>=20.18.0`. Keep rendering in a separate tool/process until a supported isolated workflow is validated.
- Hallmark's skill targets coding-agent harnesses; its browser render checks need Puppeteer Core and Chrome. AXIMACH already uses Playwright. Do not add another browser automation stack merely to run the skill.
- No source code from these three repositories has been copied into AXIMACH. No runtime dependencies were added for them.

The original supplied inventory and the recovered source-derived 441-name catalogue remain separate records; these three repositories are additional source-register entries, not additions to the 441 count.

## 11 Dec 2026 — Recovered AXIMACH A–K source register and design intelligence

The governing `MASTER_UI_UX_VFX_MOTION_CREATIVE_ENGINEERING_SPEC.md` is the source of truth for the complete A–K source inventory and design requirements.

- Original Section 2 contains 157 list entries across 11 groups A–K; repeated entries and exact repository URLs are preserved.
- Machine-readable status: `data/design-intelligence/source-repository-status.csv`.
- Machine-readable original UI/UX/VFX/design/QA index: `data/design-intelligence/aximach-master-spec-index.csv` — 521 list entries, 519 distinct strings, each preserving section, heading and source line.
- UI/UX Pro Max source catalogues are copied under `data/design-intelligence/ui-ux-pro-max/` with the upstream MIT licence.
- Recovered GitHub design-technique catalogue: 441 distinct names from 460 source occurrences in React Bits, Magic UI, Cult UI and Motion Primitives; imported at `data/design-intelligence/recovered-github-techniques-441.csv`.
- AXIMACH adoption decisions for every recovered name are in `data/design-intelligence/recovered-technique-adoption-matrix.csv`.
- Combined searchable inventory is now 2,103 structured records: 521 original AXIMACH master-spec entries + 984 UI/UX Pro Max records + 157 A–K status entries + 441 recovered GitHub technique names. The inventory is mixed and overlapping, not 2,103 unique techniques.
- Search CLI: `scripts/aximach-design-intelligence.mjs`. Commands: `npm run design:intelligence:summary`, `npm run design:intelligence:manufacturing`, and `npm run test:design-intelligence`.

**Reconciled 13 Dec 2026:** the original A–K inventory remains 157 rows (IDs 1–157), with 36 VERIFIED, 13 REPO_FOUND_ONLY, 3 NOT_VERIFIED_OFFICIAL and 105 NOT_INVESTIGATED. The current status CSV has 159 rows because two later PowerSync successor repositories are separately appended as IDs 158–159 (both VERIFIED); they are not part of the original 157-entry A–K source count. The four core inventories remain 521 master-spec entries + 984 UI/UX Pro Max records + 157 original A–K entries + 441 recovered GitHub technique names = 2,103 mixed, overlapping structured records. Including the two supplemental repository rows gives 2,105 register-inclusive records; neither total is a count of unique techniques. The adoption matrix is a separate 441-row decision view over the recovered names, not another 441 source techniques. Use `node scripts/aximach-design-intelligence.mjs reconcile` to reproduce the counts. The 105 NOT_INVESTIGATED rows remain open and must not be described as source-verified.


## 11 Dec 2026 — Permanent owner-supplied visual reference extension

- Governing companion: [AXIMACH_VISUAL_REFERENCE_EXTENSION.md](AXIMACH_VISUAL_REFERENCE_EXTENSION.md).
- Ten named service-section website references, ten navigation patterns and six website effects were extracted from five owner-supplied screenshots.
- The screenshot lists are preserved verbatim and in order. Duplicate screenshots are recorded as provenance, not double-counted.
- Website identities have separate verification states. In particular, **Grail** remains unresolved; DHK Architects requires geography/identity confirmation. Do not guess or silently substitute a similarly named business.
- The reference register supplies AXIMACH placement guidance, accessibility/performance requirements and source/licence guardrails.
- This addition is permanent and additive to the existing 111-entry, 157-row A–K, 521-entry master-spec, 984-record UI/UX Pro Max and 441-name recovered GitHub technique inventories. It does not change those counts.
- All listed patterns are review inputs, not claims of implementation. Track source verification, adoption, implementation and test evidence separately.



## 18 Dec 2026 — Sections 26–28 and screenshot source reconciliation

The current source-status CSV contains **207 rows**: original A–K entries 1–157, PowerSync successor rows 158–159, and 48 supplemental source rows 160–207. The 48 additions include 42 unique sources from the newly supplied repository list after duplicate normalization, two previously named prompt sources (AutoGPT and n8n) that were missing from the row-level CSV, and four new repositories identified in the screenshots. The VoltAgent/Awesome Design.md screenshot source is already canonical row 36. The existing OpenBB row 120 now points to the OpenBQ Foundation repository.

| Current CSV status | Rows |
|---|---:|
| VERIFIED | 38 |
| REPO_FOUND_ONLY | 77 |
| NOT_VERIFIED_OFFICIAL | 3 |
| NOT_FOUND | 2 |
| DUPLICATE CAPABILITY | 7 |
| NOT_INVESTIGATED | 80 |
| **Total** | **207** |

REPO_FOUND_ONLY means repository identity and GitHub metadata were located; it does not mean full source-code, security, maintenance, licence, commercial-use, compatibility or runtime acceptance. See [V8 added-source decisions](design-intelligence/V8_ADDED_SOURCE_DECISIONS.md) for screenshot-source classification, canonical Perplexica→Vane and OpenBB→OpenBQ mapping, archived Flowise, licence caveats, no-integration decisions and Section 28 execution reality.

The core mixed inventory (521 master-spec entries + 984 UI/UX Pro Max records + 157 A–K entries + 441 recovered design-technique names) remains **2,103**. Adding the two PowerSync rows and 48 supplemental source rows gives **2,153 register-inclusive rows/records**; these are overlapping inventories, not unique capabilities or implemented features. No new package was installed from the source addendum.

## 19 Dec 2026 — P4 source-status reconciliation

The current data/design-intelligence/source-repository-status.csv contains 223 rows: 33 VERIFIED, 88 REPO_FOUND_ONLY, 69 NOT_INVESTIGATED, 29 DUPLICATE CAPABILITY, 2 NOT_VERIFIED_OFFICIAL and 2 NOT_FOUND. These rows are source entries, not unique implemented capabilities. Repository metadata-only findings remain REPO_FOUND_ONLY; no new package, agent runtime or paid service is inferred to be integrated. See docs/engineering/P0-P7_EXECUTION_STATUS.md for the full P0–P7 status and scope notes.
