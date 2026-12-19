# Accessibility Audit

**Assessment date:** 7 December 2026  
**Scope:** Current shared UI foundation and newly implemented Experience Lab. Not a formal WCAG conformance certification.

## Existing and newly added controls

- Shared focus-visible styling for buttons, links, inputs, selects, textareas and tab-indexed controls.
- Motion preference respects OS `prefers-reduced-motion`; shared CSS suppresses animation/transitions when requested.
- Theme Studio selection cards use buttons and `aria-pressed`; the visual-style grid is operable with keyboard.
- Experience Lab navigation uses tab roles and `aria-selected`.
- Lab action feedback uses `role=status` and `aria-live=polite`.
- Lab command menu has a visible search input and Ctrl/Cmd+K / Escape shortcuts while focus is within the lab.
- Data chart demo has an accessible description and explicitly states that values are illustrative.
- High-contrast preview increases text/border emphasis and does not rely on colour alone for state.
- Touch preview controls have 44px minimum height.

## Known limitations / outstanding checks

- No automated result in this report establishes WCAG 2.2 AA conformance for all 22 workspaces.
- Every production dialog, drawer, popover, table, chart and graph needs its own keyboard and screen-reader inspection.
- ECharts and React Flow need accessible textual summaries/alternative navigation for complex data, not colour-only graph semantics.
- Some legacy compact controls may be below 44 CSS pixels; audit and resize per component without breaking dense workflows.
- Focus order, screen-reader announcements, zoom/reflow to 200/400%, browser high-contrast mode and Android TalkBack require explicit testing.
- Automated axe-core/Playwright reports should be saved per route and manually reviewed; automated scans do not replace keyboard/screen-reader testing.

## Acceptance checklist

- Complete every task by keyboard; visible focus never clipped.
- Use semantic headings, labels, table headers and status text.
- Ensure error/help text is associated with its control.
- Test modal focus trap, Escape close and focus restoration.
- Maintain status meaning without colour alone.
- Respect reduced-motion preferences and provide static alternatives.
- Validate contrast and text zoom in actual rendered themes.


## Workspace View cross-module controls

The new shared toolbar is mounted in the App shell for all 22 module routes. It offers density, workspace width, touch target sizing, reset and direct Theme Studio access. The presentation preference key is separate from manufacturing data; Playwright verifies the data blob remains unchanged after selections.

An intermediate browser axe run identified label-content-name-mismatch on the toolbar's summary, because its explicit accessible name replaced the visible text. The component now uses the native visible summary text without an overriding aria-label. The latest full-head accessibility/browser run is pending; this fix is not yet reported as a passed scan.

The 44px touch preference is applied through scoped CSS. It does not certify every legacy control or graph handle at 44px under every profile. Screen-reader, keyboard-only, zoom/reflow, 400% scaling and physical TalkBack/VoiceOver testing remain open.

## 11 Dec 2026 — Touch-target source alignment

The imported UX catalogue specifies 48dp targets on Android and 44pt on iOS, plus at least 8px between adjacent touch controls. The dashboard now applies 48px minimum targets to the mobile masthead actions, view controls, filters, operation rows and related action controls, with 8px spacing in the phone layout. Playwright checks the 412×660 Android-sized viewport for target size, horizontal and row spacing, overlap, clipping and horizontal overflow.

A previous browser run failed because the test calculated row spacing by DOM order while the 3D workspace button visually appeared in a different row. The test was corrected to group controls by measured top coordinate and inspect actual visual row gaps. The corrected latest run must pass before the mobile geometry check is marked verified.


## 13 Dec 2026 — Automated route accessibility baseline

Workflow [#6960](https://github.com/imtboss007/AXIMACH/actions/runs/49124606005) passed its browser acceptance job on code head `3dd17e65b6e3ed193857e03d346c3e9842d33dc2`. CI installs axe-core before the browser run and fails if that engine is missing. The smoke test runs WCAG 2.1 A/AA rules (WCAG 2.0 A/AA and 2.1 A/AA tags) across all 22 module workspaces and blocks critical/serious violations. It also checks rendered contrast, navigation names, phone drawer behavior, touch geometry, Route Flow graph focus/selection and module startup errors.

This proves the automated browser gate on that specific code head only. It does not replace keyboard-only walkthroughs, screen-reader testing, text zoom/reflow, 400% scaling, Android TalkBack, iOS VoiceOver or physical-device checks. The current later code head has not yet completed the same full workflow; see the responsive device matrix for the pending run.
