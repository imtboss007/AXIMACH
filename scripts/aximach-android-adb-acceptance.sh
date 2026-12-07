#!/usr/bin/env bash
set -euo pipefail

APK_PATH="$1"
METADATA_PATH="$2"
ADB_SERIAL="${ANDROID_SERIAL:-emulator-${EMULATOR_PORT:-5554}}"
ARTIFACT_DIR="artifacts/package-verification"

mkdir -p "$ARTIFACT_DIR"
if [[ ! -f "$APK_PATH" ]]; then
  echo "APK artifact not found: $APK_PATH" >&2
  exit 2
fi
if [[ ! -f "$METADATA_PATH" ]]; then
  echo "APK inspection metadata not found: $METADATA_PATH" >&2
  exit 2
fi
command -v adb >/dev/null
command -v python >/dev/null

# The package and launcher component are read from Androguard's inspection
# output for this exact APK. The package identity is separately checked by
# validate-android-apk.py before this artifact is published.
APK_COMPONENTS="$(python - "$METADATA_PATH" <<'PY'
import json
import sys
from pathlib import Path

metadata = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
package = metadata.get("package")
activities = metadata.get("launcher_activities")
if not isinstance(package, str) or not package.strip():
    raise SystemExit("APK metadata does not contain a valid package name")
if not isinstance(activities, list) or not activities:
    raise SystemExit("APK metadata does not contain a launchable activity")
activity = activities[0]
if not isinstance(activity, str) or not activity.strip():
    raise SystemExit("APK metadata contains an invalid launcher activity")
if activity.startswith("."):
    activity = package + activity
elif "." not in activity:
    activity = package + "." + activity
if not activity.startswith(package + "."):
    raise SystemExit(f"Launcher activity {activity!r} does not belong to APK package {package!r}")
print(package)
print(activity)
PY
)"
mapfile -t APK_COMPONENT <<< "$APK_COMPONENTS"
if [[ "${#APK_COMPONENT[@]}" -ne 2 ]]; then
  echo "Could not derive exactly one package/activity launch target from APK metadata." >&2
  exit 2
fi
PACKAGE="${APK_COMPONENT[0]}"
LAUNCHER_ACTIVITY="${APK_COMPONENT[1]}"
cp "$METADATA_PATH" "$ARTIFACT_DIR/android-apk-metadata.json"

cleanup() {
  adb -s "$ADB_SERIAL" logcat -d -v threadtime > "$ARTIFACT_DIR/android-logcat.txt" 2>&1 || true
}
trap cleanup EXIT

if ! adb -s "$ADB_SERIAL" get-state >/dev/null 2>&1; then
  echo "The Android Emulator Runner did not expose the expected ADB device: $ADB_SERIAL" >&2
  adb devices -l >&2 || true
  exit 1
fi
adb -s "$ADB_SERIAL" wait-for-device
booted=0
for attempt in $(seq 1 240); do
  if [[ "$(adb -s "$ADB_SERIAL" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" == "1" ]]; then
    booted=1
    break
  fi
  sleep 1
done
if [[ "$booted" -ne 1 ]]; then
  echo "Android emulator did not finish booting within 240 seconds." >&2
  exit 1
fi

API_LEVEL="$(adb -s "$ADB_SERIAL" shell getprop ro.build.version.sdk | tr -d '\r')"
if [[ "$API_LEVEL" != "31" ]]; then
  echo "Expected Android 12 API 31 from the Google S system image; got API $API_LEVEL." >&2
  exit 1
fi
{
  echo "serial=$ADB_SERIAL"
  echo "api_level=$API_LEVEL"
  echo "release=$(adb -s "$ADB_SERIAL" shell getprop ro.build.version.release | tr -d '\r')"
  echo "fingerprint=$(adb -s "$ADB_SERIAL" shell getprop ro.build.fingerprint | tr -d '\r')"
  echo "apk_package=$PACKAGE"
  echo "apk_launcher_activity=$LAUNCHER_ACTIVITY"
} > "$ARTIFACT_DIR/android-device-info.txt"

# Record the actual system WebView provider/version used by this emulator.
adb -s "$ADB_SERIAL" shell dumpsys webviewupdate > "$ARTIFACT_DIR/android-webview-provider.txt" 2>&1 || true

adb -s "$ADB_SERIAL" install -r "$APK_PATH"
PACKAGE_PATH="$(adb -s "$ADB_SERIAL" shell pm path "$PACKAGE" | tr -d '\r')"
if [[ "$PACKAGE_PATH" != package:* ]]; then
  echo "AXIMACH package was not installed: $PACKAGE_PATH" >&2
  exit 1
fi
adb -s "$ADB_SERIAL" logcat -c
adb -s "$ADB_SERIAL" shell am force-stop "$PACKAGE"
adb -s "$ADB_SERIAL" shell am start -W -n "$PACKAGE/$LAUNCHER_ACTIVITY" > "$ARTIFACT_DIR/android-launch.txt"

app_pid=""
for attempt in $(seq 1 60); do
  app_pid="$(adb -s "$ADB_SERIAL" shell pidof "$PACKAGE" | tr -d '\r' || true)"
  if [[ -n "$app_pid" ]]; then
    break
  fi
  sleep 1
done
if [[ -z "$app_pid" ]]; then
  echo "AXIMACH process did not remain running after launch." >&2
  adb -s "$ADB_SERIAL" logcat -d -v threadtime > "$ARTIFACT_DIR/android-logcat.txt" || true
  exit 1
fi

# The launcher activity can exist before Capacitor's WebView has rendered React.
# Wait beyond index.html's 10-second startup monitor, then verify the process
# and foreground activity again before capturing the screenshot.
sleep 15
app_pid="$(adb -s "$ADB_SERIAL" shell pidof "$PACKAGE" | tr -d '\r' || true)"
if [[ -z "$app_pid" ]]; then
  echo "AXIMACH process exited while the WebView workspace was starting." >&2
  adb -s "$ADB_SERIAL" logcat -d -v threadtime > "$ARTIFACT_DIR/android-logcat.txt" || true
  exit 1
fi

adb -s "$ADB_SERIAL" shell dumpsys activity activities > "$ARTIFACT_DIR/android-activities.txt"
FOREGROUND_ACTIVITY="$(grep -E 'mResumedActivity|topResumedActivity' "$ARTIFACT_DIR/android-activities.txt" | head -n 1 || true)"
if [[ -z "$FOREGROUND_ACTIVITY" || "$FOREGROUND_ACTIVITY" != *"$PACKAGE"* ]]; then
  echo "AXIMACH is not the resumed foreground Android activity: $FOREGROUND_ACTIVITY" >&2
  exit 1
fi
adb -s "$ADB_SERIAL" shell dumpsys package "$PACKAGE" > "$ARTIFACT_DIR/android-package.txt"
# Save Android's accessibility tree as a second signal about visible content.
adb -s "$ADB_SERIAL" shell uiautomator dump /sdcard/aximach-window.xml >/dev/null 2>&1 || true
adb -s "$ADB_SERIAL" pull /sdcard/aximach-window.xml "$ARTIFACT_DIR/android-window-hierarchy.xml" >/dev/null 2>&1 || true
adb -s "$ADB_SERIAL" exec-out screencap -p > "$ARTIFACT_DIR/aximach-android-launch.png"
if [[ ! -s "$ARTIFACT_DIR/aximach-android-launch.png" ]] || [[ "$(wc -c < "$ARTIFACT_DIR/aximach-android-launch.png")" -lt 10000 ]]; then
  echo "AXIMACH launch screenshot is missing or unexpectedly small." >&2
  exit 1
fi
PNG_SIGNATURE="$(head -c 8 "$ARTIFACT_DIR/aximach-android-launch.png" | od -An -tx1 | tr -d ' \n')"
if [[ "$PNG_SIGNATURE" != "89504e470d0a1a0a" ]]; then
  echo "Android screenshot is not a valid PNG file." >&2
  exit 1
fi

adb -s "$ADB_SERIAL" logcat -d -v threadtime > "$ARTIFACT_DIR/android-logcat.txt"
if grep -q "ANR in $PACKAGE" "$ARTIFACT_DIR/android-logcat.txt" || \
   { grep -q "FATAL EXCEPTION" "$ARTIFACT_DIR/android-logcat.txt" && grep -q "Process: $PACKAGE" "$ARTIFACT_DIR/android-logcat.txt"; }; then
  echo "AXIMACH encountered a fatal exception or ANR during the launch smoke test." >&2
  exit 1
fi

# Inspect the actual Android WebView document through Chrome DevTools Protocol.
# This checks React's rendered DOM, not merely that the native activity is alive.
WEBVIEW_SOCKET=""
for attempt in $(seq 1 30); do
  WEBVIEW_SOCKET="$(adb -s "$ADB_SERIAL" shell cat /proc/net/unix 2>/dev/null | tr -d '\r' | grep -oE 'webview_devtools_remote_[0-9]+' | head -n 1 || true)"
  if [[ -n "$WEBVIEW_SOCKET" ]]; then
    break
  fi
  sleep 1
done
adb -s "$ADB_SERIAL" forward --remove tcp:9222 >/dev/null 2>&1 || true
if [[ -n "$WEBVIEW_SOCKET" ]]; then
  adb -s "$ADB_SERIAL" forward tcp:9222 "localabstract:$WEBVIEW_SOCKET"
  if node scripts/aximach-android-webview-probe.mjs "$ARTIFACT_DIR/android-webview-probe.json" "$ARTIFACT_DIR/aximach-android-process-map-graph.png"; then
    WEBVIEW_PROBE_STATUS=0
  else
    WEBVIEW_PROBE_STATUS=$?
  fi
else
  printf '{"error":"Android WebView DevTools socket not found after 30 seconds","app_pid":"%s"}\n' "$app_pid" > "$ARTIFACT_DIR/android-webview-probe.json"
  WEBVIEW_PROBE_STATUS=1
fi

if python scripts/check-android-screenshot.py "$ARTIFACT_DIR/aximach-android-launch.png" > "$ARTIFACT_DIR/android-screenshot-analysis.json"; then
  SCREENSHOT_STATUS=0
else
  SCREENSHOT_STATUS=$?
fi

if [[ "$WEBVIEW_PROBE_STATUS" -ne 0 ]]; then
  echo "AXIMACH Android WebView did not render a complete, visible React workspace. See android-webview-probe.json." >&2
  exit 1
fi

# Pull the real route-document exports from the Android app's Downloads folder.
# File listings alone are not sufficient acceptance evidence: validate the
# downloaded SVG/PNG bytes and publish them with the emulator diagnostics.
EXPORT_DIR="$ARTIFACT_DIR/route-exports"
mkdir -p "$EXPORT_DIR"
mapfile -t ROUTE_EXPORT_FILES < <(python - "$ARTIFACT_DIR/android-webview-probe.json" <<'PY'
import json
import re
import sys
from pathlib import Path

data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
rows = data.get("graphAcceptance", {}).get("appExportFiles", [])
expected = {
    ("SVG", "A0"), ("SVG", "A1"), ("SVG", "A2"),
    ("SVG", "A3"), ("SVG", "A4"), ("PNG", "A4")
}
found = set()
for row in rows:
    fmt = str(row.get("format", "")).upper()
    paper = str(row.get("paper", "")).upper()
    name = str(row.get("fileName", ""))
    if (fmt, paper) in expected and re.fullmatch(r"[A-Za-z0-9._-]+", name):
        found.add((fmt, paper, name))
if {(fmt, paper) for fmt, paper, _ in found} != expected:
    raise SystemExit(f"Expected A0-A4 SVG and A4 PNG exports; found {sorted((fmt, paper) for fmt, paper, _ in found)}")
for _, _, name in sorted(found):
    print(name)
PY
)
if [[ "${#ROUTE_EXPORT_FILES[@]}" -ne 6 ]]; then
  echo "Expected exactly six route-document exports; found ${#ROUTE_EXPORT_FILES[@]}." >&2
  exit 1
fi
for export_name in "${ROUTE_EXPORT_FILES[@]}"; do
  adb -s "$ADB_SERIAL" pull "/sdcard/Download/AXIMACH/$export_name" "$EXPORT_DIR/$export_name" >/dev/null
done

python - "$EXPORT_DIR" "$ARTIFACT_DIR/route-export-validation.json" <<'PY'
import json
import struct
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

directory = Path(sys.argv[1])
report_path = Path(sys.argv[2])
expected_svg = [f for f in directory.glob("*.svg") if any(f"-{paper}-" in f.name for paper in ("A0", "A1", "A2", "A3", "A4"))]
expected_png = [f for f in directory.glob("*.png") if "-A4-" in f.name]
if len(expected_svg) != 5 or len(expected_png) != 1:
    raise SystemExit(f"Expected 5 SVG and 1 A4 PNG files; found {len(expected_svg)} SVG and {len(expected_png)} PNG.")

results = []
for path in sorted(expected_svg):
    if path.stat().st_size < 1000:
        raise SystemExit(f"SVG export is unexpectedly small: {path.name}")
    root = ET.parse(path).getroot()
    if not root.tag.lower().endswith("svg"):
        raise SystemExit(f"Invalid SVG root element: {path.name}")
    view_box = [float(value) for value in root.attrib.get("viewBox", "").replace(",", " ").split()]
    if len(view_box) != 4 or view_box[2] <= 0 or view_box[3] <= 0:
        raise SystemExit(f"Invalid SVG viewBox: {path.name}")
    namespace = {"svg": "http://www.w3.org/2000/svg"}
    path_count = len(root.findall(".//svg:path", namespace))
    text_count = len(root.findall(".//svg:text", namespace))
    if path_count < 1 or text_count < 1:
        raise SystemExit(f"SVG is missing route geometry or document text: {path.name}")
    results.append({
        "file": path.name, "format": "SVG", "bytes": path.stat().st_size,
        "viewBox": view_box, "pathCount": path_count, "textCount": text_count
    })

png = expected_png[0]
raw = png.read_bytes()
if len(raw) < 10000 or raw[:8] != b"\x89PNG\r\n\x1a\n" or raw[12:16] != b"IHDR":
    raise SystemExit(f"Invalid or incomplete A4 PNG export: {png.name}")
width, height = struct.unpack(">II", raw[16:24])
if width < 300 or height < 200:
    raise SystemExit(f"A4 PNG dimensions are unexpectedly small: {width}x{height}")
results.append({
    "file": png.name, "format": "PNG", "bytes": len(raw),
    "width": width, "height": height
})
report_path.write_text(json.dumps({
    "status": "passed", "validatedExports": len(results), "exports": results
}, indent=2) + "\n", encoding="utf-8")
print(f"PASS: validated {len(results)} Android route-document exports (A0-A4 SVG and A4 PNG).")
PY
if [[ "$SCREENSHOT_STATUS" -ne 0 ]]; then
  cat "$ARTIFACT_DIR/android-screenshot-analysis.json" >&2 || true
  echo "AXIMACH Android screenshot is blank or effectively uniform; launch acceptance must fail." >&2
  exit 1
fi

echo "PASS: Google Android 12 API $API_LEVEL emulator booted; APK inspection selected $PACKAGE/$LAUNCHER_ACTIVITY; ADB installed AXIMACH; foreground activity verified; app process $app_pid stayed alive; valid PNG screenshot and logcat were captured."
