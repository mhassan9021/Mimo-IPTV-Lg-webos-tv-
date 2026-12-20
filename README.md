# Mimo IPTV (LG webOS)


> **Install guide (Arabic + English, with videos):** https://mhassan9021.github.io/Mimo-IPTV-Lg-webos-tv-/install.html — step-by-step setup for LG webOS, Android / Android TV, Samsung Tizen, Windows and browser, with direct download links.
>
> **دليل التثبيت (عربي وإنجليزي، مع فيديو الشرح):** https://mhassan9021.github.io/Mimo-IPTV-Lg-webos-tv-/install.html — خطوات التثبيت لتلفاز LG وأندرويد وسامسونج وويندوز والمتصفح، مع روابط التنزيل المباشرة.

> **Releasing:** the version is written in five files plus two build scripts. See [VERSION.md](VERSION.md) before tagging a release, so no build ships with a stale version.

A bring-your-own-playlist IPTV player for LG webOS TVs with a poster-driven streaming layout: featured banner, horizontal poster rows per category, detail page, search, favourites. The design is original.

**It ships with no channels, playlists or provider links.** You add your own M3U link or Xtream login, and only ones you have the right to use.

## See it running

**Open the web app in your browser, nothing to download:** https://mhassan9021.github.io/Mimo-IPTV-Lg-webos-tv-/

It runs on a phone, a laptop or a TV browser. Add a playlist or an Xtream login and it plays.

| Home | Live TV |
|---|---|
| ![Home: featured film, top rated movies row](screenshots/home.jpg) | ![Live TV: channel list, categories, preview](screenshots/live-tv.jpg) |
| **Live match** | **Quran** |
| ![A live football match playing](screenshots/live-match.jpg) | ![The Quran page, mushaf](screenshots/quran.jpg) |

The four screens above are the real app, on a real TV, playing a real provider's line.

## Features
- Add sources: M3U playlist link, or Xtream login (server, username, password). Several sources, switch any time.
- Tabs: Home, Live TV, Movies, Series (seasons and episodes for Xtream), Favourites, Search.
- Home: featured banner, then rows: Recently played (with progress bar, stored on the TV), My favourites, Top rated (only if your Xtream provider gives ratings), Recently added (Xtream added-dates; for an M3U with no dates the row is labelled "Start of your list"), then category rows.
- Audio and subtitle picker while playing: press Up on a movie/episode (Info or Yellow on live). Lists the audio and subtitle tracks the stream reports, with language names for many languages. Your language choice is remembered. External subtitles: from `#EXTVLCOPT:sub-file=` lines in an M3U, from Xtream info when the provider includes subtitle links, or paste a .srt/.vtt link in the panel (UTF-8 and Arabic windows-1256 files decode correctly). No machine translation.
- Resume: movies and episodes continue where you stopped.
- Home (cont.): Each row scrolls sideways, "See all" opens a full grid.
- Detail page for movies and series with large poster, and plot, year, genre and rating when your Xtream provider supplies them.
- Poster quality depends entirely on your playlist or provider: it uses the image link in `tvg-logo` (M3U) or the poster/cover fields (Xtream). Missing or broken images show the title on a coloured tile.
- Matches tab: fixtures, live scores and results in Cairo time, with day filters (Today, Tomorrow, Next 7 days, Results, any day), competition chips, favourite teams and paging. Times are converted to Cairo time on the TV. Data comes from ESPN's public soccer scoreboard: free, no key, no account.
- Home opens with a **Tonight** row: the next prayer and its countdown, any match in progress, what you were watching, and the next kick-offs, all in one line at the top of Home. Each tile takes you to the section it belongs to.
- Settings > Profiles: a profile per person. Each keeps its own favourites, history and continue-watching on this TV, and the first profile keeps whatever was already saved. A profile can be marked as a kids profile, which hides adult content the way Parental control does and locks the sections that change accounts. A profile with a 4-digit PIN cannot be left without it, so a child stays in the kids profile; the PIN is stored on this TV only.
- Icons: every top tab, Settings entry and Settings page title has a small line icon, drawn inline (no font, no download), mirrored correctly in Arabic.
- Settings > Phone remote: scan the QR with a phone on the same Wi-Fi and use it as a second remote: arrows, OK, Back, play/pause, volume, and a text box that types into the search box. The page is served by the TV itself, so nothing leaves the home network. It needs the Mimo helper service, which the webOS package installs; the other packages say so instead of offering a code.
- Match alerts: while the app is open it checks the day's scoreboard and shows a banner over whatever is playing when a team you follow kicks off, scores or reaches full time. Off until you turn it on, in Matches > Alerts. A TV web app has no background push, so nothing is sent or checked while Mimo is closed.
- Settings > Prayer times: today's times for your city (Cairo and all Egyptian governorates by default, 35 cities in all), the Hijri date, the next prayer with a countdown, and the calculation method (Egyptian General Authority by default). Times come from the Aladhan API: free, no key, no account. An optional adhan reminder shows a banner at prayer time over whatever is playing and offers to pause it; Ramadan mode adds the iftar and suhoor times and a Quran shortcut.
- Settings > TMDB API key: its own page. Save, show/hide, test and remove the key, or send it from your phone with a QR code (valid 5 minutes, Refresh QR). The key stays on the TV and is sent only to TMDB. It is optional: it fills in cast, character names, ratings and trailers that your provider leaves blank.
- Remote control navigation (arrows, OK, Back). Magic Remote pointer clicks also work.
- Hold OK on a title for 0.6 s (or press Yellow/Red) to add or remove a favourite.
- Player: OK pause/play, Up/Down changes channel on live, Left/Right seek 10 s on movies and episodes, Back closes.
- HLS plays with the TV's native player, with hls.js as a fallback.
- Data stays on the TV (localStorage). No server, no analytics.

## Install on your own LG TV (Developer Mode, free)
1. On a PC, make a free LG developer account at https://webostv.developer.lge.com and install the webOS CLI: `npm i -g @webos-tools/cli`.
2. On the TV, open the LG Content Store, install the **Developer Mode** app, sign in with that account, turn Dev Mode **on**, and note the TV's IP address and the passphrase shown (the TV restarts once).
3. TV and PC must be on the same Wi-Fi. Register the TV: `ares-setup-device --add mytv -i "host=TV_IP" -i "port=9922" -i "username=prisoner"`, then `ares-novacom --device mytv --getkey` and type the passphrase.
4. Install the package: `ares-install --device mytv dist/io.byoplayer.tv_0.9.263_all.ipk`
5. Launch: `ares-launch --device mytv io.byoplayer.tv`, or open **Mimo IPTV** from the TV's app list.
6. The Dev Mode session runs for 1000 hours. Open the Developer Mode app now and then and press **Extend**, or installed dev apps are removed.

To rebuild the package after changes: `ares-package . -o dist --exclude test --exclude node_modules` (or `npm run package`).

Packaging rule, learned the hard way in 0.9.195: `packageinfo.json` may declare a service in `services` **only** when that service is actually inside the package. A declaration with no `usr/palm/services/...` behind it makes the set refuse the whole ipk on a fresh install. `ares-package` writes the key by itself when it packages a service, so let it: never hand-write that key.

## Test without a TV
`sh test/make-media.sh` (needs ffmpeg), then `npm i`, then `npm run mock` and `npm run serve` in two terminals, then `npm test`. The test drives the UI with a real browser against a local mock server that serves synthetic placeholder items.

## Audio and subtitle limits
- Only tracks that the stream contains are offered. Embedded tracks in HLS (.m3u8) streams are switched through the bundled hls.js. For MP4/MKV files the app can only use what the TV's own player exposes to web apps, which varies by webOS version; the panel says so when nothing is reported.
- If hls.js cannot play a stream the app falls back once to the TV's built-in player. The panel has an Engine switch to choose manually.

## Known limits
- Not yet tested on a real LG TV. Remote focus feel, stream codecs (HEVC, AC3) and whether the TV allows requests to your provider's server must be confirmed on the TV.
- No EPG/TV guide, no parental lock.
- Matches data is ESPN's public soccer feed. It covers the main competitions (England, Spain, Italy, Germany, France, Netherlands, Portugal, Turkey, Saudi Pro League, CAF Champions League and Confederation Cup, the UEFA competitions, MLS and more) but not the Egyptian Premier League. Competitions outside the named list appear under "All competitions" with the name ESPN gives them. A day's list is cached on the TV for 10 minutes; press Refresh to pull the latest scores.
- Playlists are re-downloaded on every launch.

## Branding
Name and id are set in `appinfo.json` ("title", "id") and `js/config.js`.

## Quran print build
The Quran pages are rebuilt from the printed Madinah scans. Before touching `scripts/build-print-pages.py`, `scripts/verify-rows.py` or `js/quran-print.js`, read [scripts/QURAN-PRINT-NOTES.md](scripts/QURAN-PRINT-NOTES.md): what each page is (font page, scan page, pages 1-2), that word spacing on a font page is the font's own and never fitted, and the eighteen pages whose rows must not be retried as spacing work.
