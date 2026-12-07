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
