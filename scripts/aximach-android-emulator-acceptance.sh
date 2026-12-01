#!/usr/bin/env bash
set -euo pipefail

APK_PATH="${1:?Pass the APK artifact path as the first argument}"
if [[ ! -f "$APK_PATH" ]]; then
  echo "APK artifact not found: $APK_PATH" >&2
  exit 2
fi

mkdir -p artifacts/package-verification
APPIUM_LOG="/tmp/aximach-appium-console.log"
APPIUM_PID=""

cleanup() {
  if [[ -f "$APPIUM_LOG" ]]; then
    cp "$APPIUM_LOG" artifacts/package-verification/aximach-appium-console.log
  fi
  if [[ -n "$APPIUM_PID" ]]; then
    kill "$APPIUM_PID" 2>/dev/null || true
    wait "$APPIUM_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT

appium --address 127.0.0.1 --port 4723 --log-level info > "$APPIUM_LOG" 2>&1 &
APPIUM_PID=$!

APPIUM_READY=0
for attempt in $(seq 1 45); do
  if curl -fsS http://127.0.0.1:4723/status >/dev/null; then
    APPIUM_READY=1
    break
  fi
  sleep 2
done

if [[ "$APPIUM_READY" -ne 1 ]]; then
  cat "$APPIUM_LOG"
  echo "Appium server did not become ready." >&2
  exit 1
fi

node scripts/aximach-appium-android-smoke.mjs "$APK_PATH"
echo "PASS: Appium independently installed, launched and checked the AXIMACH APK."

# Appium fullReset must stay disabled so session teardown does not uninstall the app.
# Verify that the same package remains installed before handing control to Maestro.
PACKAGE_PATH="$(adb shell pm path com.aximach.manufacturingos | tr -d '\r')"
if [[ "$PACKAGE_PATH" != package:* ]]; then
  echo "AXIMACH package was not left installed after Appium session teardown: $PACKAGE_PATH" >&2
  exit 1
fi
echo "PASS: AXIMACH remains installed after Appium closes; Maestro can now launch the package."

# Appium already installed and launched this APK; let Maestro reset and exercise it.
kill "$APPIUM_PID" 2>/dev/null || true
wait "$APPIUM_PID" 2>/dev/null || true
APPIUM_PID=""
trap - EXIT
if [[ -f "$APPIUM_LOG" ]]; then
  cp "$APPIUM_LOG" artifacts/package-verification/aximach-appium-console.log
fi

maestro test .maestro/aximach-android-smoke.yaml
