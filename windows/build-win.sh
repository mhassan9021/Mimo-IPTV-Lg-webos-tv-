#!/bin/sh
# Builds the four Windows files for one version and names them by bitness.
# Run from windows/ after: npm install && (npm install runs copy-app.js).
#
#   mimo-iptv-windows-64bit.exe            portable, x64, mushaf inside
#   mimo-iptv-windows-32bit.exe            portable, ia32, mushaf inside
#   mimo-iptv-windows-64bit-nomushaf.exe   portable, x64, no quran page scans
#   mimo-iptv-windows-64bit-lite.exe       WebView2 shell (windows-lite/)
#
# Needs wine on the build machine: electron-builder uses it to set the icon and
# the version resource on the executable. Without wine it stops with
# "wine is required"; do not work around that by skipping the exe edit, because
# the result carries Electron's own icon.
set -e
V=$(node -p "require('../appinfo.json').version")
echo "version $V"
CSC_IDENTITY_AUTO_DISCOVERY=false npx electron-builder --win portable --x64 --publish never
mv "out/mimo-iptv-windows-x64.exe" "out/mimo-iptv-windows-64bit.exe"
CSC_IDENTITY_AUTO_DISCOVERY=false npx electron-builder --win portable --ia32 --publish never
mv "out/mimo-iptv-windows-ia32.exe" "out/mimo-iptv-windows-32bit.exe"
for f in out/mimo-iptv-windows-64bit.exe out/mimo-iptv-windows-32bit.exe; do
  node ../scripts/asar-version.js "$f" || true
done
echo "now build the two variants: nomushaf (app tree without quran page scans) and the WebView2 lite shell"
