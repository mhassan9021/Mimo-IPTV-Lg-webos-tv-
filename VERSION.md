# Where the version lives

The app version has to be bumped in every place below, or one of the builds ends
up carrying a version that is not the release's. The tag and the release name are
the release version; these are the copies inside the files.

| # | File | What to change | Why it matters |
|---|------|----------------|----------------|
| 1 | `appinfo.json` | `version` (and `build` in the release notes) | webOS reads it; the LG set's About screen shows it |
| 2 | `js/config.js` | `version` and `build` in `window.APP_CONFIG` | the About screen in every build, the PWA and the TVs |
| 3 | `tizen/config.xml` | `version="..."` on the `<widget>` | the Samsung wgt package version |
| 4 | `windows/package.json` | `version` | the Windows and macOS installers: the file name (`Mimo-IPTV-<version>-macOS.dmg`) and the bundle version |
| 5 | `docs/appinfo.json` | `version` | the hosted copy on GitHub Pages, which is the iPhone home-screen app |
| 6 | `docs/version.json` and `version.json` | `version` | the document asks for this file with a unique URL; a stale page reloads itself once when it does not match the build it is running |

Two more are written at packaging time by the build scripts, which live outside
this repo, so they are bumped in the script when the release is built:

- the IPK's `DEBIAN/control` (`Version:`), in the ipk build script
- the Android `AndroidManifest.xml` (`versionName` / `versionCode`), in the apk build script

Bumping only the tag, or only `appinfo.json`, is how 0.9.179 stayed in
`windows/package.json` and `tizen/config.xml` while the web app was at 0.9.195:
the macOS DMG shipped named `Mimo-IPTV-0.9.179-macOS.dmg` while the app inside
reported 0.9.195. Check every row above before a release.

Every `?v=` on a script or stylesheet in `index.html` must be the version itself.
The host serves those files with `max-age=600`, so a fixed number there lets a
browser keep running the previous build for ten minutes after a push, and a
reload lands on the old version. `scripts/check-cache-query.py` fails the ipk
build when they do not match.

One more copy, outside the table: `docs/js/config.js` is the hosted app's own copy
of `js/config.js`, so the About screen of the web build reads the version from
there. 0.9.255 shipped with it left at the previous version and the web app said
0.9.254 in About while the release said 0.9.255. Copy it with the rest, and check
every copy at once before a release:

    for f in js/*.js css/*.css app.html appinfo.json version.json manifest.webmanifest; do
      cmp -s "$f" "docs/$f" || echo "docs differs: $f"; done

## The Fire TV download code breaks with every release

The Downloader code 6761809 on the install page resolves to

    https://github.com/mhassan9021/Mimo-IPTV-Lg-webos-tv-/releases/latest/download/mimo-iptv-android.apk

`latest` is whatever release is newest, and that URL only works while the newest
release carries an asset named exactly `mimo-iptv-android.apk`. 0.9.255 shipped
without one, so the code served a 404 to every Fire TV user until the APK was
built and attached. Any release that becomes Latest without that asset breaks the
code again, silently.

So, before calling a release done, run `scripts/check-firetv-code.sh` with the APK
you just built. It fetches that URL, refuses a 404, refuses a package that does not
report the version in `appinfo.json`, and refuses bytes that are not the APK you
built. What it does by hand:

    U=https://github.com/mhassan9021/Mimo-IPTV-Lg-webos-tv-/releases/latest/download/mimo-iptv-android.apk
    curl -sIL "$U" | grep -i "^HTTP"
    curl -sL "$U" -o /tmp/dl.apk && sha256sum /tmp/dl.apk && ls -l /tmp/dl.apk

Compare the size and the hash with the APK that was just built, and check the
package itself reports the release version:

    aapt2 dump badging /tmp/dl.apk | head -1     # versionName='<release>'

If the release has no APK, either build one (docs/ANDROID-BUILD.md) or do not let
that release be the newest one until it has one.
