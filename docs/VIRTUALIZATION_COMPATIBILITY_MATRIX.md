# Virtualization Compatibility Matrix

**Source:** `docs/audits/supplemental-virtualization-sources.csv`  
**Assessment date:** 7 December 2026  
**Rule:** Repository existence and GitHub licence metadata do not prove that an emulator can run on the user's host or that an APK is compatible.

| Candidate | Recorded metadata | Intended role | Current AXIMACH decision |
|---|---|---|---|
| Veyra | Repository found; MIT metadata | Windows-hosted Android emulator candidate | Verified metadata; host/feature compatibility not proven |
| EmberbirdOS | Repository found; Apache-2.0 metadata | QEMU + WHPX Android subsystem | Verified metadata; Windows host requirements apply |
| Vectras VM | Repository found; GPL-2.0 metadata | Android-hosted QEMU VM | Not a replacement for Android APK instrumentation |
| QubeVM | Repository found; GPL-3.0 metadata | Android QEMU virtualization | Compatibility/security review required |
| VirtualBox | Repository found; GPL-3.0 API metadata | General-purpose desktop virtualization | Component/licensing review required |
| QEMU | Repository found; GitHub API NOASSERTION | General-purpose machine emulator | Inspect release and per-component licences |
| Android Emulator Container Scripts | Repository found; Apache-2.0 metadata | Containerized Android emulator CI | Container host and KVM compatibility required |
| Waydroid | Repository found; GPL-3.0 metadata | Android container on Linux | Linux host prerequisites apply |
| Bliss OS (supplied URL) | Supplied URL returned 404 | Android-x86 OS | Exact canonical source unresolved |
| Android-x86 (supplied URL) | Supplied URL returned 404 | Android-x86 OS | Exact canonical source unresolved |

## Tool-to-test mapping

- Use Android Emulator + ADB for Android API-level instrumentation and WebView acceptance.
- Use Android Emulator Container Scripts only on a compatible Linux runner with suitable virtualization support.
- Use QEMU / VirtualBox for guest operating-system tests, not as a shortcut to validate Android UI touch behavior.
- Waydroid is relevant only to compatible Linux hosts.
- Vectras VM and QubeVM are Android-hosted virtualization tools; they are not substitutes for CI APK build, ADB instrumentation or Playwright.
- Browser viewport emulation is not hardware virtualization. It cannot validate OEM keyboard behavior, GPU drivers, WebView quirks, device memory pressure or physical touch.

## AXIMACH CI baseline

The current repository's Android build and Android 12 emulator acceptance remain the authoritative existing automation. Do not add a second virtualization stack unless it provides a new OS/device coverage requirement and has a supported host.
