# Implementation Plan: AXIMACH Responsive, Accessibility and Performance Quality

**Branch**: `feat/aximach-device-quality` | **Date**: 2026-12-11 | **Spec**: [spec.md](./spec.md)

## Summary

Strengthen the existing browser, module-route and Android emulator test suite into a repeatable device-quality matrix. Fix actual defects in module CSS/component behavior; do not relax assertions to achieve a green run. Separate browser emulation, emulator acceptance and physical device verification.

## Technical Context

- **Language/Version**: Existing TypeScript, CSS, Node.js.
- **Primary Dependencies**: Existing Playwright, axe-core where available, current Android WebView probe and CI workflows.
- **Storage**: Test fixture and screenshot artifacts only.
- **Testing**: `npm run test:browser`, `npm run test:functional`, Android emulator acceptance, accessibility audit.
- **Target Platform**: Web browsers, Electron and Capacitor/Android.
- **Project Type**: Existing multi-platform application.
- **Performance Goals**: No critical runtime errors; responsive primary interactions; no runaway animation loop.
- **Constraints**: 22 module routes, no fake physical-device claims, preserve all business data semantics.
- **Scale/Scope**: 22 workspaces and shared navigation/shell.

## Constitution Check

Pass with conditions: use real evidence, maintain accessibility, preserve workflows, and distinguish emulation from actual hardware.

## Project Structure

- `tests/aximach-browser-smoke.mjs`
- `tests/aximach-react-flow-workspaces.test.mjs`
- `tests/aximach-universal-module-experience.test.mjs`
- `scripts/aximach-android-webview-probe.mjs`
- `.github/workflows/build.yml`
- `docs/ACCESSIBILITY_AUDIT.md`, `docs/PERFORMANCE_AUDIT.md`, `docs/RESPONSIVE_DEVICE_MATRIX.md`

## Phases

1. Audit current coverage and establish an explicit route × viewport matrix.
2. Add layout geometry, control target, focus and overflow assertions.
3. Run axe/keyboard/screen-reader checks across representative screen families.
4. Run Android emulator and WebView tests; distinguish physical-device results.
5. Fix failures in product code and update evidence reports.
6. Converge until all mandatory checks pass or blockers are explicitly recorded.
