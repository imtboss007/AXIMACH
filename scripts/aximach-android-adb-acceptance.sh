#!/usr/bin/env bash
set -euo pipefail

APK_PATH="$1"
PACKAGE="com.aximach.manufacturingos"
ADB_SERIAL="localhost:15555"
CONTAINER_NAME="aximach-google-android-emulator"
ARTIFACT_DIR="artifacts/package-verification"
IMAGE="us-docker.pkg.dev/android-emulator-268719/images/aximach-api34:latest"

mkdir -p "$ARTIFACT_DIR"
if [[ ! -f "$APK_PATH" ]]; then
  echo "APK artifact not found: $APK_PATH" >&2
  exit 2
fi
if [[ ! -e /dev/kvm ]]; then
  echo "/dev/kvm is unavailable; Google Android Emulator Container Scripts requires KVM." >&2
  exit 2
fi
command -v adb >/dev/null
command -v docker >/dev/null

mkdir -p "$HOME/.android"
if [[ ! -s "$HOME/.android/adbkey" ]]; then
  adb keygen "$HOME/.android/adbkey" >/dev/null
fi
ADBKEY="$(cat "$HOME/.android/adbkey")"

cleanup() {
  docker logs "$CONTAINER_NAME" > "$ARTIFACT_DIR/google-android-emulator-container.log" 2>&1 || true
  docker stop "$CONTAINER_NAME" >/dev/null 2>&1 || true
}
trap cleanup EXIT

docker run --detach --rm \
  --name "$CONTAINER_NAME" \
  --privileged \
  --device /dev/kvm \
  --publish 127.0.0.1:15555:5555/tcp \
  --publish 127.0.0.1:18554:8554/tcp \
  --env "ADBKEY=$ADBKEY" \
  "$IMAGE"

adb start-server
connected=0
for attempt in $(seq 1 90); do
  adb connect "$ADB_SERIAL" >/dev/null 2>&1 || true
  if adb -s "$ADB_SERIAL" get-state >/dev/null 2>&1; then
    connected=1
    break
  fi
  sleep 2
done
if [[ "$connected" -ne 1 ]]; then
  docker logs "$CONTAINER_NAME" || true
  echo "Could not connect ADB to the Google Android emulator container." >&2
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
if [[ "$API_LEVEL" != "34" ]]; then
  echo "Expected Android API 34 from the Google U system image; got API $API_LEVEL." >&2
  exit 1
fi
{
  echo "serial=$ADB_SERIAL"
  echo "api_level=$API_LEVEL"
  echo "release=$(adb -s "$ADB_SERIAL" shell getprop ro.build.version.release | tr -d '\r')"
  echo "fingerprint=$(adb -s "$ADB_SERIAL" shell getprop ro.build.fingerprint | tr -d '\r')"
} > "$ARTIFACT_DIR/android-device-info.txt"

adb -s "$ADB_SERIAL" install -r "$APK_PATH"
PACKAGE_PATH="$(adb -s "$ADB_SERIAL" shell pm path "$PACKAGE" | tr -d '\r')"
if [[ "$PACKAGE_PATH" != package:* ]]; then
  echo "AXIMACH package was not installed: $PACKAGE_PATH" >&2
  exit 1
fi
adb -s "$ADB_SERIAL" logcat -c
adb -s "$ADB_SERIAL" shell am force-stop "$PACKAGE"
adb -s "$ADB_SERIAL" shell am start -W -n "$PACKAGE/.MainActivity" > "$ARTIFACT_DIR/android-launch.txt"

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

adb -s "$ADB_SERIAL" shell dumpsys activity activities > "$ARTIFACT_DIR/android-activities.txt"
if ! grep -q "$PACKAGE" "$ARTIFACT_DIR/android-activities.txt"; then
  echo "AXIMACH was not present in the active Android activity stack." >&2
  exit 1
fi
adb -s "$ADB_SERIAL" shell dumpsys package "$PACKAGE" > "$ARTIFACT_DIR/android-package.txt"
adb -s "$ADB_SERIAL" exec-out screencap -p > "$ARTIFACT_DIR/aximach-android-launch.png"
if [[ ! -s "$ARTIFACT_DIR/aximach-android-launch.png" ]] || [[ "$(wc -c < "$ARTIFACT_DIR/aximach-android-launch.png")" -lt 10000 ]]; then
  echo "AXIMACH launch screenshot is missing or unexpectedly small." >&2
  exit 1
fi

adb -s "$ADB_SERIAL" logcat -d -v threadtime > "$ARTIFACT_DIR/android-logcat.txt"
if grep -q "ANR in $PACKAGE" "$ARTIFACT_DIR/android-logcat.txt" || \
   { grep -q "FATAL EXCEPTION" "$ARTIFACT_DIR/android-logcat.txt" && grep -q "Process: $PACKAGE" "$ARTIFACT_DIR/android-logcat.txt"; }; then
  echo "AXIMACH encountered a fatal exception or ANR during the launch smoke test." >&2
  exit 1
fi

echo "PASS: Google Android API $API_LEVEL emulator booted; ADB installed AXIMACH; MainActivity launched; app process $app_pid stayed alive; screenshot and logcat were captured."
