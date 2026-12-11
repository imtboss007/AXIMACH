# Automated Test Results

## Visual Experience implementation commit

GitHub Actions run [47754742983](https://github.com/imtboss007/AXIMACH/actions/runs/47754742983) completed successfully for commit `d8239c6`:

| Gate | Result |
|---|---|
| Manufacturing/module regression suite | PASS |
| TypeScript + Vite production build | PASS |
| Playwright browser module/navigation smoke | PASS |
| Windows installer package + independent FlaUI inspection | PASS |
| Android debug APK + Androguard validation | PASS |
| Android 12 API 31 emulator acceptance | PASS |

The 25-profile functional test was first committed separately and observed failing with ERR_MODULE_NOT_FOUND before the implementation existed; it passed after `d8239c6`.

## Additional browser acceptance

A new Playwright check is now added for Theme Studio itself: exactly 25 presets, mobile viewport bounds, live style application and saved preference persistence. Its CI result is pending on the commit containing this test. Do not count it as passed until that workflow completes.

No physical iOS/Safari or physical Android device test is claimed.


## Android 12 follow-up defect found and targeted repair

The successful emulator report for run 47755896495 exposed two quality gaps that the prior gate did not reject:
- An offline Google Fonts @import failure bubbled against the already-loaded local stylesheet and populated a misleading startup error message.
- In Light appearance, the global heading override made the fixed dark Manufacturing Universe masthead title dark-on-dark.

The follow-up adds a non-critical resource filter to the boot monitor, fixed light typography for the dark masthead, a Playwright computed-colour contrast assertion, and Android WebView acceptance for local stylesheet rules plus 4.5:1 masthead contrast. These checks are pending until the new workflow completes.


## Universal module-experience feature branch — 7 Dec 2026

Feature PR: [#33](https://github.com/imtboss007/AXIMACH/pull/33), draft and stacked on PR #32.

Run #6295 on the feature branch (47831327235) provides the following results at the inspected commit:
- Manufacturing/module regression: 604 passed, 0 failed; separate server suite: 346 passed, 0 failed.
- Windows installer and independent desktop inspection: success.
- Android debug APK and Androguard: success.
- Browser smoke: failed on an acceptance-test selector that expected a .button-primary on the dashboard. The actual Dashboard Workspace exposes .dashboard-cockpit-command; the selector was corrected in subsequent commits.
- Android 12 emulator acceptance on that run was still running at last inspection; no pass is claimed for that job.

The same browser suite also identified a serious axe rule mismatch on the Workspace View disclosure when an explicit accessible name replaced its visible text. The component now uses the native summary visible text as the accessible name. The latest code adds browser tests for settings persistence/reset, no manufacturing-data mutation, 44px targets, direct Theme Studio access and the 22-module mobile shell.

Latest complete-head run #6306 (workflow run ID 47832473546) is PENDING at this report revision. Do not mark the feature fully verified until all jobs pass and latest browser/Android artifacts are inspected.

## 11 Dec 2026 — Design-intelligence and anti-slop gates

- Vendored catalogue regression tests verify the original 521 AXIMACH source entries and the 157-row A–K status register, plus the imported UI/UX Pro Max datasets.
- On run [48699305015](https://github.com/imtboss007/AXIMACH/actions/runs/48699305015), the manufacturing/module job passed **632 tests, 0 failures**; the separate server suite passed **346 tests, 0 failures**.
- The frontend production build and the Impeccable detector step completed in that run. Browser smoke then stopped at the 412×660 mobile masthead geometry check. The rendered screen showed all controls at 48px height, 8px horizontal gap and 8px row gap, but the first assertion calculated the row gap from DOM order rather than rendered order.
- The Playwright test now groups controls by measured visual row; verification is pending on the latest workflow.
- Windows installer and Android APK jobs were still progressing in the recorded run; they are not marked PASS here.
- The earlier 5f4e402 run passed Windows install/FlaUI, Android APK packaging/Androguard and Android 12 emulator acceptance, but those results predate the 11 December catalogue and mobile-spacing changes and must not be substituted for the latest-head result.

Never claim the overall task is complete based only on source-level tests or an intermediate commit.

## 11 Dec 2026 — 441-name catalogue and KPI motion regression

The recovered 441-name GitHub technique catalogue is now imported at `data/design-intelligence/recovered-github-techniques-441.csv`; its 441-entry adoption matrix is at `data/design-intelligence/recovered-technique-adoption-matrix.csv`. Both are searched by the local catalogue CLI.

The dashboard now uses a spring-based numeric transition for actual KPI count changes, adapted from the MIT Cult UI AnimatedNumber pattern and using the existing Motion runtime. Initial count is rendered immediately; subsequent saved-record count changes interpolate; reduced-motion users receive a static formatted number. The new source-level regression test verifies this contract. This is not a simulated timer or synthetic KPI.

The previous 632 manufacturing/module + 346 server test run predated the new 441 catalogue and KPI adaptation. The current exact-head workflow is [#48700907626](https://github.com/imtboss007/AXIMACH/actions/runs/48700907626); its latest status must be checked before final acceptance.
