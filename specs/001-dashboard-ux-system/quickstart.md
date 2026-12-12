# Quickstart: Dashboard Visual System

## Manual verification

1. Open the existing AXIMACH Main Dashboard.
2. Open Theme Studio through the dashboard's style action.
3. Preview and apply each of the 25 named styles. Record screenshot evidence for light and dark appearance where available.
4. Confirm each style changes palette, typography, surface and component details; confirm status red remains semantic rather than becoming the only general accent.
5. Exercise Overview, Shop Floor, Business Network and Reports.
6. Select and change an operation; expand/collapse the process-flow view; inspect exceptions and completed states.
7. Change motion mode through Balanced, Expressive and Reduced. Repeat with OS reduced-motion enabled.
8. Use keyboard only and a screen reader to verify focus, labels and KPI announcements.
9. Test phone viewports 390×844 and 412×660. Verify no horizontal overflow, no overlapping controls and 44px primary actions.
10. Confirm saved manufacturing values and navigation context are unchanged.

## Automated verification

- `npm run build`
- `npm run test:functional`
- `npm run test:browser`
- Workflow: inspect every job in the latest commit's GitHub Actions run.

A test status is not considered passed until its process exits successfully and its result is linked to the current feature head.
