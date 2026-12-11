# Research: AXIMACH Dashboard UX System

**Feature**: [spec.md](./spec.md)  
**Evidence snapshot**: active branch `feat/aximach-creative-technique-intelligence`, reviewed 2026-12-11.

## Findings

1. The 25 design languages are declared in `src/visualExperience.mjs` and currently contain 25 distinct primary accent values. Dashboard-specific selectors are in `src/interactive-dashboard.css`.
2. Theme Studio is the current presentation preference authority. `src/aximachThemeStudio.ts` produces `--ax-style-*` CSS variables; `src/App.tsx` applies the selected design style to the document root; `src/ThemeStudio.tsx` exposes the preset picker and preview/apply path.
3. Dashboard receives `designStyleId` and sets `data-visual-style` on its root. The dashboard's style CSS is scoped to that attribute.
4. The existing `src/visuals/NumberTicker.tsx` is already used elsewhere in AXIMACH. It supports a starting value, a Motion spring and a reduced-motion jump. Reusing it is preferable to keeping a second metric-counter implementation.
5. Dashboard principle mapping is documented in `docs/DASHBOARD_DESIGN_STYLES_AND_19_UX_PRINCIPLES.md`; the 19 names are tracked separately from the 25 visual styles and from the recovered 441 GitHub component/effect names.
6. The existing CI has functional Node tests, Playwright browser smoke tests, Windows packaging, Android APK packaging and an Android emulator acceptance job. A browser-viewport pass is not a physical-device result.
7. The most recent known failed run before these Spec Kit artifacts was `48702028264`: Windows installer and Android APK plus Android emulator acceptance passed; web browser acceptance failed in the phone workspace shell; three source regressions still expected the removed duplicate `MetricNumber`. The latest code commits update those three tests and mobile preference/touch sizing, but latest-head workflow status must be checked before claiming success.

## Decisions

- Reuse the saved theme store and current Motion runtime.
- Do not add GSAP, Three.js, React Three Fiber or another library for this dashboard slice.
- Keep view navigation and data interactions immediate; do not animate navigation.
- Use one screen-reader value and hide the visual count-up span from duplicate announcement.
- Validate every named design preset in the rendered interface, not only via a catalogue/count assertion.
- Preserve manufacturing IDs, records, values, API and authorization boundaries.

## Open verification items

- Latest-head CI must complete and all jobs must be inspected.
- Inspect actual screenshots for all 25 dashboard style states, especially the styles previously reported as too similar or overly red.
- Confirm the Companies mobile shell reports the default density and width attributes after the App preference effect change.
