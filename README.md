# Mimo IPTV

A bring-your-own-playlist IPTV player for LG webOS TVs, Android and Android TV, Samsung Tizen TVs, and iPhone/iPad (web app). Poster-driven layout: featured banner, category rows, full-screen Live TV with live preview, detail pages, search, favourites, resume, audio/subtitle picker.

**It ships with no channels, playlists or provider links.** You add your own M3U link or Xtream login, and only ones you have the right to use. Data stays on your device (localStorage). No server, no analytics, no accounts.

## Screenshots

The screens below are the real app running on a built-in demo playlist with invented titles and generated artwork, so no real provider, account or copyrighted artwork appears. With your own playlist you see your own channels and artwork.

| Home | Movies | Grid |
| --- | --- | --- |
| ![Home](screenshots/home.png) | ![Movies](screenshots/movies.png) | ![Grid](screenshots/grid.png) |

| Details | Live TV with full-screen preview | Search |
| --- | --- | --- |
| ![Details](screenshots/details.png) | ![Live TV](screenshots/livetv.png) | ![Search](screenshots/search.png) |

| Settings |
| --- |
| ![Settings](screenshots/settings.png) |

### Arabic interface

Settings > Language switches the whole app between English and العربية. Arabic flips every screen to right-to-left, mirrors remote and Magic Remote navigation, and uses a bundled Arabic font, so it works offline. The choice is remembered.

| Home (Arabic) | Movies (Arabic) | Details (Arabic) |
| --- | --- | --- |
| ![Home Arabic](screenshots/home-ar.png) | ![Movies Arabic](screenshots/movies-ar.png) | ![Details Arabic](screenshots/details-ar.png) |

| Live TV (Arabic) | Settings language pane (Arabic) |
| --- | --- |
| ![Live TV Arabic](screenshots/livetv-ar.png) | ![Settings Arabic](screenshots/settings-ar.png) |

## Download

Everything is on the **[Releases](../../releases)** page. Pick your platform below.

---

## LG webOS TV

**What you need:** the file `io.byoplayer.tv_0.9.11_all.ipk` from Releases, a computer on the same Wi-Fi as the TV, and 15 minutes.

1. On the TV: open the **LG Content Store**, search for **Developer Mode**, install it (free).
2. On the computer: go to https://webostv.developer.lge.com and make a free LG account.
3. Open the **Developer Mode** app on the TV, sign in with that account, turn **Dev Mode** on. The TV restarts once. Open it again and write down the **IP address** and the **passphrase** it shows.
4. On the computer: install Node.js from https://nodejs.org, then open a terminal (Command Prompt on Windows) and run `npm install -g @webos-tools/cli`.
5. In the same terminal, one line at a time:
   - `ares-setup-device --add mytv -i "host=TV_IP_ADDRESS" -i "port=9922" -i "username=prisoner"` (put the TV's IP in place of TV_IP_ADDRESS)
   - `ares-novacom --device mytv --getkey` and type the passphrase when asked
   - `ares-install --device mytv io.byoplayer.tv_0.9.11_all.ipk`
6. **Mimo IPTV** now appears in the TV's app list. About every 6 weeks, open the Developer Mode app and press **Extend** or LG removes dev apps.

*Easier alternative:* once this app is published to the **Homebrew Channel** (webOS homebrew store), you can install it straight from the TV with no computer. That publishing step is planned.

## Android phone, tablet or Android TV

1. Get the app:
   - **Phone or tablet:** download `mimo-iptv-android.apk` from the [latest release](../../releases/latest).
   - **Android TV or Fire TV:** install **Downloader** (free, from the device's own app store), open it, type the code **6761809** in the address box and press Go. It downloads the same file.
   - No Downloader? This link always gives the newest version: `https://github.com/mhassan9021/Mimo-IPTV-Lg-webos-tv-/releases/latest/download/mimo-iptv-android.apk`. A USB stick works too.
   - **Already have a playlist file?** In the app: **Settings > Add account > Playlist file > Choose file**. It picks the .m3u or .m3u8 from the phone's storage, or from a USB stick on a TV that has a file picker. No link needed.
2. Open the downloaded file. Android asks once to allow installs from this source: say **Allow**.
3. Press **Install**, then open **Mimo IPTV**. On Android TV it sits in the apps row. The remote works: arrows, OK, Back, Play/Pause, Fast forward, Rewind.

## Samsung Tizen TV

Samsung TVs only run apps signed with your own free Samsung account, so this takes one setup on a computer (about 30 minutes, once):

1. On the computer: install the free **Tizen Studio** from https://developer.tizen.org/development/tizen-studio/download.
2. In Tizen Studio's **Certificate Manager**, sign in with a free Samsung account and create a certificate profile (it walks you through it).
3. On the TV: open **Apps**, type **1 2 3 4 5** on the remote, set **Developer mode** to **On**, enter the computer's IP address, and restart the TV.
4. In Tizen Studio's **Device Manager**, connect to the TV's IP.
5. Download `mimo-iptv-tizen-0.9.11-unsigned.wgt` from Releases, sign it with your certificate profile (right-click in Device Manager or use `tizen package -t wgt -s YOUR_PROFILE`), and install it to the TV.
6. **Mimo IPTV** appears in the TV's apps.

## iPhone / iPad (web app, no install)

1. In **Safari**, open: https://mhassan9021.github.io/Mimo-IPTV-Lg-webos-tv-/
2. Tap **Share** (the square with the arrow) and then **Add to Home Screen**.
3. You now have a fullscreen **Mimo IPTV** icon that works like an app.

*Honest limit:* on iPhone, sources whose servers block cross-origin browser requests will not load. That is an iOS rule with no workaround; the TV and Android versions are not affected. A playlist file imported from the Files app sidesteps it, because the list comes from the device and nothing is fetched from the server.

## Windows PC

Two ways, both free.

**Right now, no download:** open https://mhassan9021.github.io/Mimo-IPTV-Lg-webos-tv-/ in Edge or Chrome, then use the browser's own install: Edge menu > Apps > Install this site as an app (Chrome: menu > Cast, save and share > Install page as app). It gets its own window and a Start menu entry, and it updates itself.

**Installer:** `Mimo-IPTV-Setup-0.9.11.exe` from Releases installs the same app with a desktop shortcut and a Start menu entry, and F11 switches full screen. It is not code-signed, so Windows SmartScreen shows "Windows protected your PC" the first time: choose **More info**, then **Run anyway**. That warning is expected for any unsigned installer; signing would need a paid certificate.

## Any other smart TV (browser)

The same web app address works in many TV browsers: open https://mhassan9021.github.io/Mimo-IPTV-Lg-webos-tv-/ in the TV's browser. The native apps above give a much better experience, but this is a quick way to try it.

---

## Features
- Sources: M3U playlist link, an .m3u or .m3u8 file from the device, or Xtream login (server, username, password). Several sources, switch any time.
- Free channels: a separate account with 49 live channels the broadcasters publish free on their own sites and CDNs. Arabic and world news, plus sport, documentary, kids and religion. No login, nothing copied from any provider list.
- Stalker portal login (portal address + MAC address) on LG webOS and in the Android app. A browser page cannot send the portal's cookie, so on Samsung Tizen and in the web app a portal source is not offered and a link is used instead. No channels are shipped: the list and the streams come from your own portal, and the MAC has to be the one your provider registered for you.
- Tabs: Home, Live TV, Movies, Series, Multi Screen, Search, Settings.
- Live TV: Favourites / Channels / Guide / Events tabs, category sidebar, live preview of the focused channel as a full-screen background. OK = fullscreen, hold OK = options.
- Home: featured banner, Recently played with progress, My favourites, Top rated and Recently added (when your provider supplies ratings/dates), then category rows, each ending in "View all".
- Player: audio and subtitle tracks the stream reports, external subtitles from `#EXTVLCOPT:sub-file=`, Xtream info, or a pasted .srt/.vtt link (UTF-8 and Arabic windows-1256). Resume where you stopped. Subtitle download via OpenSubtitles with your own API key.
- Favourites: hold OK on a title (or Yellow/Red) to add or remove.
- Remote-first navigation; Magic Remote pointer works on LG, touch works on Android and iPhone.
- Interface language: English or Arabic (Settings > Language), with full right-to-left layout and a bundled Arabic font. The choice is remembered.
- HLS via hls.js with a native-player fallback. Engine can be switched manually.

## How each platform is built
- **LG webOS**: the main app (`appinfo.json`, `index.html`, `css/`, `js/`) plus a native helper service (`services/`) that fetches with custom User-Agents and no browser CORS limits.
- **Android**: the same web app in a WebView wrapper. A native bridge (`MimoNative`) does playlist/Xtream/subtitle fetches outside the browser, and remote keys map to the app.
- **Samsung Tizen**: the same web app packaged as a Tizen widget; packaged apps have no browser CORS restriction.
- **iPhone**: the `docs/` folder is the web app served by GitHub Pages.

## Test without a TV
`sh test/make-media.sh` (needs ffmpeg), then `npm i`, then `npm run mock` and `npm run serve` in two terminals, then `npm test`. The tests drive the UI in a real browser against a local mock server with synthetic placeholder items.

## Known limits (0.9.11)
- Portal login needs the LG or Android app. Tizen, the web app and phone browsers cannot send the MAC cookie a Stalker portal expects, so there a portal has to be added as an M3U or Xtream link instead.
- Stream codec support (HEVC, AC3) depends on each device's own player.
- No EPG grid beyond per-channel now/next, no parental lock.
- Playlists are re-downloaded on every launch. A playlist file is stored on the device instead, and is read from there on each launch.
- LG and Samsung TVs have no file picker, so on those a playlist has to be a link. Fire TV boxes usually have no picker either: the app says so and you use a link instead.

## Making a release
- Bump the version in `appinfo.json`, `js/config.js` and this README.
- Upload the APK to the release twice: once as `mimo-iptv-android-<version>.apk` and once as a copy named exactly `mimo-iptv-android.apk`. The fixed name is what `releases/latest/download/mimo-iptv-android.apk` and the Downloader code **6761809** point at, so every normal release needs it. Drafts and prereleases are skipped by "latest".

## Branding
Name and id are set in `appinfo.json` ("title", "id") and `js/config.js`.

## License
MIT. See [LICENSE](LICENSE).
