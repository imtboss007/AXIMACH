# Visual Regression Report

## Verified implementation

The Theme Studio contains 25 design-language choices. A browser acceptance test now exercises the real UI at a 390px viewport, checks card geometry, applies Minimalist Premium, verifies persistence, then restores Industrial Engineering.

## Existing visual checks

The preceding Android 12 API 31 emulator run completed successfully and captured Route Flow / Process Map graph screenshots and diagnostics. That run validates the graph acceptance script, not the 25 new Theme Studio profiles.

## Remaining visual work

No screenshot-diff baseline exists yet for all 25 styles across every workspace. Dashboard, data registers, Route Flow, Process Map, Manufacturing Universe and Theme Studio still require systematic screenshot review at desktop, tablet landscape and Android portrait. The browser acceptance added in this commit must pass before claiming the style selector's mobile behavior verified.


## Universal module-experience feature branch

The Workspace View toolbar is now present in the shared shell and the existing 22-module mobile browser tour has been extended to confirm its visibility and bounds after each module switch. The desktop browser test exercises comfortable/balanced/compact density, standard/expanded width, standard/large-touch controls, persistence, reset and presentation-vs-manufacturing-data separation. It also verifies direct Theme Studio access.

The test's first attempt used a dashboard selector that did not exist; it now measures the actual dashboard-cockpit-command. No latest-head screenshot artifact or visual-diff baseline has been accepted yet. Run #6306 is pending. A screenshot matrix for every style on dashboard, registers, Route Flow, Process Map, Manufacturing Universe, analytics and integrations remains required.

## 11 Dec 2026 — Mobile dashboard layout acceptance

The phone masthead has a Playwright geometry check at 412×660. On the run before the test correction, the measured controls were all 48px high, the side-by-side actions had an 8px horizontal gap and the 3D action row had an 8px row gap; the test incorrectly calculated a negative gap because it assumed button DOM order equals visual row order. The assertion has been updated to cluster actual element rectangles by their rendered top coordinate. The next workflow result is the authority for whether it passes.

All-style screenshot-diff coverage across 25 style profiles and all major workspaces remains incomplete.
