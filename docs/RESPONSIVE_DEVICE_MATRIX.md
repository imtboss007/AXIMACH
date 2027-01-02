# Responsive Device Matrix

**Assessment date:** 7 December 2026

## Current test coverage and evidence

| Environment | Test method | Evidence/status |
|---|---|---|
| Desktop Chromium | Playwright browser smoke for app routes/navigation | CI run required per head commit |
| Android Chrome/WebView | Android APK + Android 12 API 31 emulator acceptance | Run #6250 passed on prior code head; newer visual-experience commits await their own emulator run |
| Windows | Electron installer, launch test and FlaUI inspection | CI job per head; current follow-up runs still in progress at report creation |
| Tablet / hybrid touch | Playwright viewport and any-pointer/coarse-pointer coverage | Existing route/header acceptance; verify on each current head |
| iOS Safari | Not available in current CI evidence | Not tested |
| Physical Android phone/tablet | Manual physical device | Not tested in this automated pass |
| Firefox / Edge | Not in stated workflow evidence | Not tested |
| Low-memory Android hardware | Capability gates classify low-power signals | Device-specific frame/memory benchmark not yet measured |
| Offline / slow network | Needs explicit route and persistence acceptance | Not fully tested here |

## Responsive implementation evidence

- React workspaces use the current app shell and dedicated mobile navigation.
- Process Map and Route Flow include dedicated mobile/landscape behavior and Android emulator acceptance.
- Theme Studio style selection uses adaptive CSS columns.
- Experience Lab has desktop, tablet and phone preview widths, with narrow-screen preview panels stacking to one column.
- Touch preview buttons meet a 44 CSS-pixel minimum in the dedicated example; the mobile-first design preset raises minimum control height to 40 CSS pixels where applied. This does not prove every legacy control meets a 44px target.

## Required acceptance sizes

Record rendered measurements and screenshots at:
- 360×800 and 390×844 phone portrait;
- 800×1280 tablet portrait;
- 1024×768 hybrid-touch/tablet landscape;
- 1366×768 laptop;
- 1920×1080 desktop.

For each route, verify safe-area insets, no horizontal page overflow, usable form/keyboard interaction, non-overlapping menus, graph nodes/labels within viewport and readable exports. Do not equate a responsive preview with a physical-device test.


## 13 Dec 2026 — Last completed cross-platform acceptance baseline

**Completed workflow:** [#6960](https://github.com/imtboss007/AXIMACH/actions/runs/49124606005)  
**Tested code head:** `3dd17e65b6e3ed193857e03d346c3e9842d33dc2`  
**Result:** all required jobs passed: manufacturing/module regression, Windows installer, frontend build/browser smoke, Android APK and Android 12/API 31 emulator acceptance. The optional demo-only GitHub Pages preview failed; it is not a release gate. This is the last completed all-platform baseline, not certification of later code commits.

The browser smoke viewport matrix includes 360×800, 390×844, 412×915, 768×900 and 1440×960; separate Process Map checks include 844×390 landscape. Android emulator configuration: API 31, Google APIs image, x86_64, Pixel 2 profile, software SwiftShader GPU, emulator animations disabled. This is emulator evidence, not a physical handset check.

Subsequent changes include the Theme Studio semantic colours, source-inventory reconciliation, card contrast correction and Process Scene fallback. Their exact-head workflow #6969 is pending at the time of this update; no newer pass is claimed. iOS Safari, Firefox/Edge, physical device, low-memory hardware and offline/slow-network measurements remain untested.
