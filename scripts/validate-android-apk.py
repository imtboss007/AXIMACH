#!/usr/bin/env python3
"""Inspect and validate the generated AXIMACH Android APK."""
from __future__ import annotations

import argparse
import json
from pathlib import Path

from androguard.core.apk import APK

EXPECTED_PACKAGE = "com.aximach.manufacturingos"
REQUIRED_PERMISSION = "android.permission.INTERNET"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("apk", type=Path)
    parser.add_argument("--metadata-output", type=Path,
                        help="Write inspected package and launcher metadata as JSON.")
    args = parser.parse_args()

    apk_path = args.apk
    if not apk_path.is_file() or apk_path.stat().st_size == 0:
        raise SystemExit(f"APK is missing or empty: {apk_path}")

    apk = APK(str(apk_path))
    if not apk.is_valid_APK():
        raise SystemExit("Androguard could not parse the APK manifest")

    package = apk.get_package()
    if package != EXPECTED_PACKAGE:
        raise SystemExit(
            f"Unexpected Android package: {package!r}; expected AXIMACH identity {EXPECTED_PACKAGE!r}"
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
    rendered = json.dumps(result, indent=2)
    if args.metadata_output:
        args.metadata_output.parent.mkdir(parents=True, exist_ok=True)
        args.metadata_output.write_text(rendered + "\\n", encoding="utf-8")
    print(rendered)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
