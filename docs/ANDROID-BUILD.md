# How the Android APK is built

There is no Android project in this repo. The 0.9.195 APK was built outside it and
that project is not available, so the 0.9.255 APK was assembled from the 0.9.195
package: its native shell (the WebView activity and the MimoNative bridge) is kept
byte for byte, the web app inside `assets/www` is replaced, the version is patched
in the manifest, and the package is signed again.

What that means in practice: the shell is the 0.9.195 one, so the app runs the
0.9.255 web code inside the 0.9.195 Android wrapper. The bridge is unchanged
between the two, which is what `test/verify-android.js` exercises.

## Steps

1. Build tools (no SDK install needed): download `build-tools_r34-linux.zip` from
   `https://dl.google.com/android/repository/`, unzip, and use `zipalign`,
   `aapt2` and `lib/apksigner.jar` from it. Java 11 or newer runs the jar.
2. Web tree: copy `js`, `css`, `fonts`, `assets`, `app.html` (as `index.html`),
   `appinfo.json`, `manifest.webmanifest`, and from `quran/` only `cover.png`,
   `PROVENANCE.md` and `assets/cart-juz/`. No page scans, no print data: the app
   fetches those from the `quran-data` tag at runtime.
3. Manifest: patch `android:versionName` (same length string, so it can be swapped
   in the string pool) and `android:versionCode` (an int attribute on `<manifest>`)
   directly in the binary XML. Do not re-encode the file.
4. Repack: copy every entry of the 0.9.195 APK except `META-INF/*` and
   `assets/www/*`, add the new tree and the patched manifest. `resources.arsc`
   must stay stored, not deflated.
5. `zipalign -f -p 4` then `apksigner sign` with the release keystore, and check
   with `apksigner verify -v` that v1 and v2 both verify and with
   `aapt2 dump badging` that the package reads `versionName='0.9.255'`.

## The signing key

The 0.9.195 APK was signed with a key that is not in this repo and was not kept,
so 0.9.255 is signed with a new one: `CN=Mimo IPTV, O=Mimo, C=EG`, alias `mimo`.
The keystore is not in this repo and must never be committed to it, since the repo
is public: anyone with it could sign a fake Mimo APK that installs over the real
one. It is held in the user's vault as the login "Mimo Android signing keystore
(base64 jks)", where the password field is the base64 of the `.jks` file and the
username field is the keystore password.

Consequence to keep in mind: because the key changed, an installed 0.9.195 APK
cannot be upgraded in place. Android refuses to replace an app signed with a
different key, so the old app has to be uninstalled first. From this build on the
key stays the same, so later APKs upgrade in place normally.

## The launcher banner

The Fire TV launcher draws an app's tile from `res/drawable/banner.png`, not from
the mipmap icons. Through 0.9.273 that file was a 320x180 image with no density
qualifier, which Android reads as mdpi: the launcher's banner slot is 320x180 dp,
so a 1080p set (xhdpi) draws it at 640x360 px and a 4K set at 1280x720 px, both
from a 320x180 source. That is why the tile looked soft.

`assets/banner1280.png` is the same artwork at 1280x720, so a 1080p set
downscales it into its slot and a 4K set draws it 1:1. `scripts/apk-banner.py`
puts it into a built APK before signing:

    python3 scripts/apk-banner.py mimo-iptv-android-unsigned.apk out.apk
    zipalign -f -p 4 out.apk out-aligned.apk && apksigner sign ...

The mipmap icons are already right for every density (48 to 192 px), so only the
banner needs this.
