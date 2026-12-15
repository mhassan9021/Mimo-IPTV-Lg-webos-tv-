#!/usr/bin/env bash
# Builds the small macOS app: a WKWebView window, the app's files, no mushaf.
# Runs on the macOS runner from windows/ (see dist:mac in windows/package.json).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="$ROOT/windows/out"
STAGE="$OUT/mimo-lite-stage"
APP="$STAGE/Mimo IPTV.app"
VER="$(node -e "process.stdout.write(require('$ROOT/appinfo.json').version)")"

echo "== Mimo lite $VER"
rm -rf "$STAGE" "$OUT/mimo-iptv-macos-lite.dmg"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources/app"

# the app's files, without quran: pages and print data come from the data tag
for d in index.html appinfo.json manifest.webmanifest js css fonts assets; do
  cp -R "$ROOT/$d" "$APP/Contents/Resources/app/"
done

# icon
TMP="$(mktemp -d)"
ICONSET="$TMP/AppIcon.iconset"
mkdir -p "$ICONSET"
for s in 16 32 128 256 512; do
  sips -z $s $s "$ROOT/assets/icon512.png" --out "$ICONSET/icon_${s}x${s}.png" >/dev/null
  d=$((s*2))
  sips -z $d $d "$ROOT/assets/icon512.png" --out "$ICONSET/icon_${s}x${s}@2x.png" >/dev/null
done
iconutil -c icns "$ICONSET" -o "$APP/Contents/Resources/AppIcon.icns"

# universal binary
swiftc -O -target x86_64-apple-macos11 -o "$TMP/mimo-x86" "$ROOT/macos-lite/main.swift" -framework Cocoa -framework WebKit
swiftc -O -target arm64-apple-macos11 -o "$TMP/mimo-arm" "$ROOT/macos-lite/main.swift" -framework Cocoa -framework WebKit
lipo -create "$TMP/mimo-x86" "$TMP/mimo-arm" -output "$APP/Contents/MacOS/mimo"
chmod +x "$APP/Contents/MacOS/mimo"

cat > "$APP/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key><string>Mimo IPTV</string>
  <key>CFBundleDisplayName</key><string>Mimo IPTV</string>
  <key>CFBundleIdentifier</key><string>io.byoplayer.tv.lite</string>
  <key>CFBundleExecutable</key><string>mimo</string>
  <key>CFBundleIconFile</key><string>AppIcon</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>$VER</string>
  <key>CFBundleVersion</key><string>$VER</string>
  <key>LSMinimumSystemVersion</key><string>11.0</string>
  <key>NSHighResolutionCapable</key><true/>
  <key>NSPrincipalClass</key><string>NSApplication</string>
</dict>
</plist>
PLIST

cat > "$STAGE/READ ME - Mimo IPTV lite.txt" <<'TXT'
Mimo IPTV, the small macOS build

This app is one window around the system's own web engine (WebKit), carrying
Mimo's pages with it. It is about a tenth of the size of the full build because
it does not bring a browser engine of its own, and because the Quran pages are
read from the network instead of being kept on disk: the first time you open a
page it needs a connection.

What to expect, honestly:
- It runs on WebKit, not Chromium. The player depends on what the engine can
  decode, and WebKit is not Chrome, so some provider streams may look or behave
  differently, and some may not play at all. If a stream fails here and plays in
  the full build, the full build is the one to use.
- The app is not signed with a paid Apple certificate. macOS will refuse the
  first launch. Open it once with the right mouse button and choose Open, then
  Open again, or go to System Settings > Privacy and Security and choose
  Open Anyway.
- Command-R reloads the page. Control-Command-F enters full screen.

The full build (Mimo IPTV.dmg) is the one to use if anything misbehaves.
TXT

hdiutil create -volname "Mimo IPTV" -srcfolder "$STAGE" -ov -format UDZO "$OUT/mimo-iptv-macos-lite.dmg" >/dev/null
ls -la "$OUT/mimo-iptv-macos-lite.dmg"
shasum -a 256 "$OUT/mimo-iptv-macos-lite.dmg"
