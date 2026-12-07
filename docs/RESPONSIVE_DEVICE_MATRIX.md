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
