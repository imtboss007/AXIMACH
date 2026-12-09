# License and Commercial Use Matrix

**Assessment date:** 7 December 2026  
**Rule:** This is an engineering intake matrix, not legal advice or a blanket licence approval.

## Existing application dependencies

The following package names and versions were read from the current `package.json`. Direct dependency presence does not by itself prove that every transitive dependency, asset, font or copied source fragment is cleared for redistribution.

| Technology | Current use | Intake status |
|---|---|---|
| React / React DOM | Application UI | Existing dependency; retain notices |
| Motion | UI motion and transitions | Existing dependency; retain notices |
| ECharts | Charts and capability visualisation | Existing dependency; retain notices |
| Zod | Validation at data boundaries | Existing dependency; retain notices |
| @xyflow/react | Manufacturing route graphs | Existing dependency; retain notices |
| Lucide / Tabler | Icons and icon catalogue | Existing dependency; preserve upstream notices |
| Playwright | Browser acceptance | Development dependency; preserve notices |
| ExcelJS / PptxGenJS | Data exports | Existing dependencies; preserve notices |
| Three.js / R3F / Drei / GSAP | Not present in package manifest | Not adopted by this implementation |

## External candidates

The repository's 111-entry source audit is preserved in `docs/audits/111-entry-inventory-part-*.csv`. Its recorded licence columns are historical review notes, not refreshed legal opinions. Apply its next-action field before any reuse.

The prior inventory explicitly flags candidates requiring additional review, including:
- Unlumen UI, where free primitives and Pro terms differ by item;
- Skiper UI, Animmaster Library and several ambiguous catalogues where an inspected licence file was absent;
- AGPL-licensed candidates and projects with dual/commercial licensing;
- OpenSanctions, where code and bulk-data rights differ (the register records bulk data as CC BY-NC);
- commercial services and datasets whose API/data-use terms are distinct from software licences.

Do not copy code, assets, fonts, prompts, datasets or designs merely because the source is public. Do not use a non-commercial dataset for a commercial AXIMACH feature without a separate right to do so.

## Virtualization source metadata

The current supplemental metadata record is `docs/audits/supplemental-virtualization-sources.csv`. It reports MIT for Veyra, Apache-2.0 for EmberbirdOS, GPL-2.0 for Vectras VM, GPL-3.0 for QubeVM and Waydroid, Apache-2.0 for Android Emulator Container Scripts, and review-needed metadata for VirtualBox and QEMU. The supplied Bliss OS and Android-x86 URLs returned 404 in that previous metadata check. These are repository/API metadata observations only; they are not full redistribution approvals.

## Adoption rule

No external source was newly copied into the application in this implementation. The Experience Lab and shared style rules use the existing AXIMACH React/Motion/CSS stack. Any future third-party reuse must add exact source URL, commit, file path, licence text, notices, transitive dependencies, use restrictions and review evidence to this matrix before merging.


## Newly verified creative sources — 9 December 2026

| Source | Observed licence | Commercial/reuse boundary | AXIMACH decision |
|---|---|---|---|
| [VoiceStudio](https://github.com/debpalash/VoiceStudio) | AGPL-3.0-only, also declared in root and Electron package manifests | Strong copyleft obligations apply to covered use/distribution; model, weights, bundled media and third-party engines may have their own terms. This is not a blanket clearance for embedding its code in AXIMACH. | Do not embed or copy code. Keep standalone research only unless a separately appropriate commercial licence and model/data rights are verified. |
| [HyperFrames](https://github.com/heygen-com/hyperframes) | Apache-2.0 per GitHub metadata and repository LICENSE | Preserve licence and notices; check every bundled codec, font, model, asset and third-party dependency separately. | Eligible for selective use as a separate optional renderer after Node/runtime and asset review. No code copied in this change. |
| [Hallmark](https://github.com/Nutlope/hallmark) | MIT per GitHub metadata, package manifest and LICENSE | Preserve MIT notice for any copied skill/script. Referenced photos each carry separate image licences; a repo-level MIT licence does not relicense photos. | Study and selectively reuse its QA ideas; no package or skill install performed. |

### Licence caution for the recovered design catalogue

React Bits' inspected `LICENSE.md` is **MIT + Commons Clause**, not unrestricted MIT. It permits use inside an application/product under its terms but restricts selling, sublicensing or redistributing the component/tools themselves. Do not copy its catalogue assets or component packs into a separately sold asset pack or hosted component service. The catalogue links are research references; no component source was copied into AXIMACH.

This matrix records engineering intake only and is not legal advice or a global commercial-use opinion.
