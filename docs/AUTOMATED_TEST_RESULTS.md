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
