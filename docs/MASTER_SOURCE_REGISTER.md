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
