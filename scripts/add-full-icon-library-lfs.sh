#!/usr/bin/env bash
set -Eeuo pipefail

readonly EXPECTED_BRANCH="feat/aximach-creative-technique-intelligence"
readonly DEST_REL="assets/AXIMACH_Manufacturing_Icon_Library_v1.zip"
readonly EXPECTED_SIZE="186486334"
readonly EXPECTED_SHA256="167c435ef271668a8c9e4a1d0a20f791ddffb9e502f8316b04774dfc80e4f452"

fail() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }

ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || fail "Run this script from inside a local AXIMACH Git clone."
cd "$ROOT"

BRANCH="$(git branch --show-current)"
[[ "$BRANCH" == "$EXPECTED_BRANCH" ]] || fail "Wrong branch: '$BRANCH'. Switch to '$EXPECTED_BRANCH' first."

command -v git-lfs >/dev/null 2>&1 || fail "Git LFS is not installed. Install Git LFS first; do not try to commit this 178 MB archive as a normal Git blob."
git lfs version >/dev/null 2>&1 || fail "Git LFS is installed but not operational."

SOURCE="${1:-$DEST_REL}"
[[ -f "$SOURCE" ]] || fail "Archive not found: $SOURCE. Put AXIMACH_Manufacturing_Icon_Library_v1.zip in assets/ or pass its path as the first argument."

ACTUAL_SIZE="$(wc -c < "$SOURCE" | tr -d '[:space:]')"
[[ "$ACTUAL_SIZE" == "$EXPECTED_SIZE" ]] || fail "Wrong archive size: $ACTUAL_SIZE bytes; expected $EXPECTED_SIZE."

if command -v sha256sum >/dev/null 2>&1; then
  ACTUAL_SHA256="$(sha256sum "$SOURCE" | awk '{print $1}')"
elif command -v shasum >/dev/null 2>&1; then
  ACTUAL_SHA256="$(shasum -a 256 "$SOURCE" | awk '{print $1}')"
else
  fail "Install sha256sum or shasum so the archive can be verified before upload."
fi
[[ "$ACTUAL_SHA256" == "$EXPECTED_SHA256" ]] || fail "SHA-256 mismatch. Refusing to upload a different archive."

# Avoid surprise usage charges: the owner must confirm included LFS quota
# before the network upload begins.
[[ "${AXIMACH_CONFIRM_GITHUB_LFS_FREE_QUOTA:-}" == "yes" ]] || fail "First verify Settings > Billing > Usage for Git LFS. If included quota is sufficient and no paid overage is needed, rerun with AXIMACH_CONFIRM_GITHUB_LFS_FREE_QUOTA=yes."

DEST="$ROOT/$DEST_REL"
mkdir -p "$(dirname "$DEST")"
SOURCE_ABS="$(cd "$(dirname "$SOURCE")" && pwd -P)/$(basename "$SOURCE")"
DEST_ABS="$(pwd -P)/$DEST_REL"
if [[ "$SOURCE_ABS" != "$DEST_ABS" ]]; then
  cp "$SOURCE" "$DEST"
fi

git lfs install
git lfs track --filename "$DEST_REL"
git add .gitattributes
git add -f "$DEST_REL"

if git diff --cached --quiet; then
  printf 'The full icon archive is already committed at the expected path.\n'
else
  git commit -m "assets: add full manufacturing icon source archive via Git LFS"
fi

git push origin "$EXPECTED_BRANCH"
git lfs ls-files --long | grep -F "$DEST_REL" >/dev/null || fail "Push returned, but Git LFS does not list the source archive."
printf 'SUCCESS: full icon source archive pushed to %s on %s.\n' "$DEST_REL" "$EXPECTED_BRANCH"
