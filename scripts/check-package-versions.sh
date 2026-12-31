#!/bin/sh
# Reads the version back out of every built package and compares it with
# appinfo.json. Added after 0.9.266 shipped with 0.9.265 inside tizen/config.xml:
# the build named the file from appinfo.json but copied that file verbatim, so
# the filename was right and the package was wrong.
#   scripts/check-package-versions.sh <dist dir>
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
D=${1:-"$ROOT/dist"}
V=$(node -p "require('$ROOT/appinfo.json').version")
VC=$(echo "$V" | awk -F. "{print \$NF}")
fail=0
say(){ printf '%s\n' "$*"; }

IPK="$D/io.byoplayer.tv_${V}_all.ipk"
WGT="$D/mimo-iptv-tizen-$V.wgt"
APK="$D/mimo-iptv-android.apk"

if [ -f "$IPK" ]; then
  t=$(mktemp -d); (cd "$t" && ar x "$IPK" 2>/dev/null || python3 - "$IPK" "$t" <<'PY'
import sys
d=open(sys.argv[1],'rb').read(); i=d.index(b'data.tar.gz')
open(sys.argv[2]+'/data.tar.gz','wb').write(d[i+len('data.tar.gz'):])
PY
  )
  got=$(tar xzOf "$t/data.tar.gz" usr/palm/applications/io.byoplayer.tv/appinfo.json 2>/dev/null | python3 -c 'import json,sys;print(json.load(sys.stdin).get("version",""))')
  pk=$(tar xzOf "$t/control.tar.gz" control 2>/dev/null | awk '/^Version:/{print $2}')
  rm -rf "$t"
  if [ "$got" = "$V" ] && [ "$pk" = "$V" ]; then say "ipk  ok  appinfo $got  control $pk"; else say "ipk  WRONG appinfo '$got' control '$pk' expected $V"; fail=1; fi
else say "ipk  missing"; fail=1; fi

if [ -f "$WGT" ]; then
  got=$(unzip -p "$WGT" config.xml 2>/dev/null | sed -n 's/.*<widget[^>]* version="\([^"]*\)".*/\1/p' | head -1)
  app=$(unzip -p "$WGT" appinfo.json 2>/dev/null | python3 -c 'import json,sys;print(json.load(sys.stdin).get("version",""))')
  if [ "$got" = "$V" ] && [ "$app" = "$V" ]; then say "wgt  ok  widget $got  appinfo $app"; else say "wgt  WRONG widget '$got' appinfo '$app' expected $V"; fail=1; fi
else say "wgt  missing"; fail=1; fi

if [ -f "$APK" ]; then
  b=$(/tmp/btx/android-14/aapt2 dump badging "$APK" 2>/dev/null | head -1)
  n=$(printf '%s' "$b" | sed -n "s/.*versionName='\([^']*\)'.*/\1/p")
  c=$(printf '%s' "$b" | sed -n "s/.*versionCode='\([^']*\)'.*/\1/p")
  if [ "$n" = "$V" ] && [ "$c" = "$VC" ]; then say "apk  ok  versionName $n  versionCode $c"; else say "apk  WRONG versionName '$n' versionCode '$c' expected $V / $VC"; fail=1; fi
  # the app the package carries must be the one we just built
  src=$(unzip -p "$APK" assets/www/js/app.js 2>/dev/null | md5sum | cut -d' ' -f1)
  ref=$(md5sum "$ROOT/js/app.js" | cut -d' ' -f1)
  if [ "$src" = "$ref" ]; then say "apk  ok  assets/www/js/app.js matches the tree"; else say "apk  WRONG assets/www/js/app.js does not match js/app.js"; fail=1; fi
else say "apk  missing"; fail=1; fi

[ "$fail" = 0 ] && say "all packages at $V" || { say "VERSION CHECK FAILED"; exit 1; }
