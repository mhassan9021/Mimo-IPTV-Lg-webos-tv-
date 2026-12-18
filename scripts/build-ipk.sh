#!/bin/sh
# Builds the webOS ipk and the Tizen wgt for the version in appinfo.json.
#   scripts/build-ipk.sh <out-dir>
# The manifest check runs on the tree before anything is packed: a package that
# declares something it does not ship is refused by the TV with no useful error,
# which is exactly what happened from 0.9.181 to 0.9.194.
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
OUT=${1:-"$ROOT/dist"}
V=$(node -p "require('$ROOT/appinfo.json').version")
WEB="js css assets fonts quran app.html manifest.webmanifest appinfo.json"
B=$(mktemp -d)
D="$B/usr/palm/applications/io.byoplayer.tv"
P="$B/usr/palm/packages/io.byoplayer.tv"
mkdir -p "$D" "$P" "$OUT"
for x in $WEB; do cp -R "$ROOT/$x" "$D/"; done
# 0.9.257: the helper service ships again. The QR pairing (sign in, and a Stalker
# portal) is served by it: without it the TV cannot open the pairing page and the
# screen can only say the helper is missing. The packageinfo below must declare it
# or the TV refuses the package; check-ipk-manifest.py enforces that both ways.
mkdir -p "$B/usr/palm/services"
cp -R "$ROOT/services/io.byoplayer.tv.service" "$B/usr/palm/services/"
# the package opens the app document itself, not the hosted loader: a television
# has no version.json to ask for
mv "$D/app.html" "$D/index.html"
# the TV fetches the page scans and the print data from the quran-data tag
rm -rf "$D/quran/assets/qcf2" "$D/quran/data" "$D/quran/assets/print" "$D/quran/pages"
python3 -c "import json;json.dump({'id':'io.byoplayer.tv','version':'$V','app':'io.byoplayer.tv','services':[{'name':'io.byoplayer.tv.service'}]},open('$P/packageinfo.json','w'),indent=2)"
python3 "$ROOT/scripts/check-cache-query.py" "$ROOT/app.html" "$V"
python3 "$ROOT/scripts/check-ipk-manifest.py" "$B"
SZ=$(du -sk "$D" | cut -f1)
C=$(mktemp -d); K=$(mktemp -d)
printf 'Package: io.byoplayer.tv\nVersion: %s\nSection: misc\nPriority: optional\nArchitecture: all\nInstalled-Size: %s\nMaintainer: Mohamed Ahmed hassan <m.hassan90n@gmail.com>\nDescription: This is a webOS application.\nwebOS-Package-Format-Version: 2\nwebOS-Packager-Version: x.y.x\n' "$V" "$SZ" > "$C/control"
printf '2.0\n' > "$K/debian-binary"
(cd "$C" && tar czf "$K/control.tar.gz" --owner=0 --group=0 --numeric-owner control)
(cd "$B" && tar czf "$K/data.tar.gz" --owner=0 --group=0 --numeric-owner usr)
# the ar header holds 16-character names, so the members are passed bare from
# inside their folder; an absolute path there silently produces a package the TV
# cannot unpack (0.9.196 and 0.9.197 both failed that way).
(cd "$K" && python3 "$ROOT/scripts/mkipk.py" "$OUT/io.byoplayer.tv_${V}_all.ipk" debian-binary control.tar.gz data.tar.gz)
rm -rf "$B" "$C" "$K"
echo "ipk: $OUT/io.byoplayer.tv_${V}_all.ipk"
