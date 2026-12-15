#!/bin/sh
# Builds the Samsung Tizen package for the version in appinfo.json.
#   scripts/build-wgt.sh <out-dir>
# The same file set as the ipk, plus tizen/config.xml at the root and the app
# document renamed index.html. This package carries no bundled free-channel
# catalogue: freeChannels is forced false in its config.js, because the store
# listing says the app includes no channels and a reviewer would see the list.
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
OUT=${1:-"$ROOT/dist"}
V=$(node -p "require('$ROOT/appinfo.json').version")
WEB="js css assets fonts quran app.html manifest.webmanifest appinfo.json"
B=$(mktemp -d)
mkdir -p "$OUT"
for x in $WEB; do cp -R "$ROOT/$x" "$B/"; done
mv "$B/app.html" "$B/index.html"
cp "$ROOT/tizen/config.xml" "$B/config.xml"
# the same trim the ipk does: the TV fetches the page scans and print data from the
# quran-data tag, so they are not carried in the package
rm -rf "$B/quran/assets/qcf2" "$B/quran/data" "$B/quran/assets/print" "$B/quran/pages"
sed -i 's/freeChannels: true/freeChannels: false/' "$B/js/config.js"
python3 "$ROOT/scripts/check-cache-query.py" "$ROOT/app.html" "$V"
grep -q 'freeChannels: false' "$B/js/config.js"
(cd "$B" && zip -qr "$OUT/mimo-iptv-tizen-$V.wgt" . -x '*.DS_Store')
rm -rf "$B"
echo "wgt: $OUT/mimo-iptv-tizen-$V.wgt"
