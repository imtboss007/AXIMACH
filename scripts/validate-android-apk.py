#!/usr/bin/env python3
"""Independent static validation of the generated AXIMACH Android APK.

Uses Androguard 4.1.4 to parse the Android binary manifest and APK metadata.
Emulator installation and launch are verified separately in GitHub Actions.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

from androguard.core.apk import APK

EXPECTED_PACKAGE = "com.aximach.manufacturingos"
REQUIRED_PERMISSION = "android.permission.INTERNET"


def main() -> int:
    if len(sys.argv) != 2:
        raise SystemExit("Usage: validate-android-apk.py <app.apk>")

    apk_path = Path(sys.argv[1])
    if not apk_path.is_file() or apk_path.stat().st_size == 0:
        raise SystemExit(f"APK is missing or empty: {apk_path}")

    apk = APK(str(apk_path))
    if not apk.is_valid_APK():
        raise SystemExit("Androguard could not parse the APK manifest")

    package = apk.get_package()
    if package != EXPECTED_PACKAGE:
        raise SystemExit(
            f"Unexpected Android package: {package!r}; expected {EXPECTED_PACKAGE!r}"
        )

    main_activities = sorted(apk.get_main_activities() or [])
    if not main_activities:
        raise SystemExit("APK has no launcher activity")

    permissions = sorted(set(apk.get_permissions() or []))
    if REQUIRED_PERMISSION not in permissions:
        raise SystemExit(f"Required permission missing: {REQUIRED_PERMISSION}")

    signed = bool(apk.is_signed())
    if not signed:
        raise SystemExit("Androguard did not detect APK signing metadata")

    result = {
        "validator": "Androguard 4.1.4",
        "apk": apk_path.name,
        "bytes": apk_path.stat().st_size,
        "package": package,
        "version_name": apk.get_androidversion_name(),
        "version_code": apk.get_androidversion_code(),
        "launcher_activities": main_activities,
        "internet_permission": True,
        "signed": signed,
        "result": "PASS",
    }
    print(json.dumps(result, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
