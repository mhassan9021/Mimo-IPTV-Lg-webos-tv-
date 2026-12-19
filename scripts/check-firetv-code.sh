#!/bin/sh
# Fails unless the Fire TV download code's URL serves the APK built for this
# release. The code 6761809 on the install page points at
#
#   .../releases/latest/download/mimo-iptv-android.apk
#
# which only works while the newest release carries an asset of exactly that
# name. 0.9.255 shipped without one and every Fire TV user got a 404, silently.
#
# The URL is also dead between the moment a release is published and the moment
# its assets finish uploading, and dead again for anyone holding a pinned
# releases/download/<old tag>/... link after that release's assets are deleted.
# Publish with scripts/publish-release.sh, which creates the release as a draft,
# uploads the assets, then publishes it, and never deletes an old release's
# assets.
#
#   scripts/check-firetv-code.sh [path-to-the-apk-just-built]
#
# With no argument it checks that the URL answers and that the package it serves
# reports the version in appinfo.json. With an APK it also compares the bytes.
#
# Needs curl. aapt2 is used when it can be found (ANDROID_BUILD_TOOLS, or aapt2
# on PATH); without it the version check is skipped and said so.
set -e
U="https://github.com/mhassan9021/Mimo-IPTV-Lg-webos-tv-/releases/latest/download/mimo-iptv-android.apk"
ROOT=$(cd "$(dirname "$0")/.." && pwd)
WANT=${1:-}
V=$(node -p "require('$ROOT/appinfo.json').version")
AAPT=${AAPT2:-}
if [ -z "$AAPT" ]; then
  if [ -n "$ANDROID_BUILD_TOOLS" ] && [ -x "$ANDROID_BUILD_TOOLS/aapt2" ]; then AAPT="$ANDROID_BUILD_TOOLS/aapt2"
  elif command -v aapt2 >/dev/null 2>&1; then AAPT=$(command -v aapt2)
  fi
fi
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
CODE=$(curl -sL -o "$TMP/dl.apk" -w '%{http_code}' "$U")
if [ "$CODE" != "200" ]; then
  echo "firetv code: FAIL, $U answered $CODE. The newest release has no mimo-iptv-android.apk." >&2
  echo "firetv code: build one (docs/ANDROID-BUILD.md) and attach it, or do not ship this release as Latest." >&2
  exit 1
fi
SIZE=$(wc -c < "$TMP/dl.apk")
echo "firetv code: serves $SIZE bytes"
if [ -n "$AAPT" ]; then
  BADGE=$("$AAPT" dump badging "$TMP/dl.apk" 2>/dev/null | head -1 || true)
  case "$BADGE" in
    *"versionName='$V'"*) echo "firetv code: the served package reports $V" ;;
    *) echo "firetv code: FAIL, the served package is not $V: $BADGE" >&2; exit 1 ;;
  esac
else
  echo "firetv code: aapt2 not found, version of the served package not checked"
fi
if [ -n "$WANT" ]; then
  A=$(sha256sum "$TMP/dl.apk" | cut -d' ' -f1)
  B=$(sha256sum "$WANT" | cut -d' ' -f1)
  if [ "$A" != "$B" ]; then
    echo "firetv code: FAIL, the served file is not the APK just built ($A != $B)" >&2
    exit 1
  fi
  echo "firetv code: the served file is the APK just built"
fi
