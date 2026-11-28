# Mimo IPTV

A bring-your-own-playlist IPTV player for LG webOS TVs, Android / Android TV, Samsung Tizen TVs, and iPhone/iPad (web app).

Poster-driven streaming layout: featured banner, horizontal poster rows per category, detail page, search, favourites, full-screen Live TV with live preview. The design is original.

**It ships with no channels, playlists or provider links.** You add your own M3U link or Xtream login, and only ones you have the right to use.

## Features
- Add sources: M3U playlist link, or Xtream login (server, username, password). Several sources, switch any time.
- Tabs: Home, Live TV, Movies, Series (seasons and episodes for Xtream), Favourites, Search.
- Home: featured banner, then rows: Recently played (with progress bar, stored on the TV), My favourites, Top rated (only if your Xtream provider gives ratings), Recently added (Xtream added-dates; for an M3U with no dates the row is labelled "Start of your list"), then category rows.
- Audio and subtitle picker while playing: press Up on a movie/episode (Info or Yellow on live). Lists the audio and subtitle tracks the stream reports, with language names for many languages. Your language choice is remembered. External subtitles: from `#EXTVLCOPT:sub-file=` lines in an M3U, from Xtream info when the provider includes subtitle links, or paste a .srt/.vtt link in the panel (UTF-8 and Arabic windows-1256 files decode correctly). No machine translation.
- Resume: movies and episodes continue where you stopped.
- Home (cont.): Each row scrolls sideways, "See all" opens a full grid.
- Detail page for movies and series with large poster, and plot, year, genre and rating when your Xtream provider supplies them.
- Poster quality depends entirely on your playlist or provider: it uses the image link in `tvg-logo` (M3U) or the poster/cover fields (Xtream). Missing or broken images show the title on a coloured tile.
- Remote control navigation (arrows, OK, Back). Magic Remote pointer clicks also work.
- Hold OK on a title for 0.6 s (or press Yellow/Red) to add or remove a favourite.
- Player: OK pause/play, Up/Down changes channel on live, Left/Right seek 10 s on movies and episodes, Back closes.
- HLS plays with the TV's native player, with hls.js as a fallback.
- Data stays on the TV (localStorage). No server, no analytics.

## Install on your own LG TV (Developer Mode, free)
1. On a PC, make a free LG developer account at https://webostv.developer.lge.com and install the webOS CLI: `npm i -g @webos-tools/cli`.
2. On the TV, open the LG Content Store, install the **Developer Mode** app, sign in with that account, turn Dev Mode **on**, and note the TV's IP address and the passphrase shown (the TV restarts once).
3. TV and PC must be on the same Wi-Fi. Register the TV: `ares-setup-device --add mytv -i "host=TV_IP" -i "port=9922" -i "username=prisoner"`, then `ares-novacom --device mytv --getkey` and type the passphrase.
4. Install the package: `ares-install --device mytv dist/io.byoplayer.tv_0.9.6_all.ipk`
5. Launch: `ares-launch --device mytv io.byoplayer.tv`, or open **Mimo IPTV** from the TV's app list.
6. The Dev Mode session runs for 1000 hours. Open the Developer Mode app now and then and press **Extend**, or installed dev apps are removed.

To rebuild the package after changes: `ares-package . -o dist --exclude test --exclude node_modules` (or `npm run package`).

## Test without a TV
`sh test/make-media.sh` (needs ffmpeg), then `npm i`, then `npm run mock` and `npm run serve` in two terminals, then `npm test`. The test drives the UI with a real browser against a local mock server that serves synthetic placeholder items.

## Audio and subtitle limits
- Only tracks that the stream contains are offered. Embedded tracks in HLS (.m3u8) streams are switched through the bundled hls.js. For MP4/MKV files the app can only use what the TV's own player exposes to web apps, which varies by webOS version; the panel says so when nothing is reported.
- If hls.js cannot play a stream the app falls back once to the TV's built-in player. The panel has an Engine switch to choose manually.

## Known limits (version 0.9.6)
- Stream codec support (HEVC, AC3) depends on each device's own player.
- No EPG/TV guide, no parental lock.
- Playlists are re-downloaded on every launch.

## Platforms
- **LG webOS**: the main app. `appinfo.json` + `services/` hold the webOS packaging and the native helper service (fetches with custom User-Agents, no browser CORS limits).
- **Android / Android TV**: the same web app in a WebView wrapper (Java source in the Android build docs). The wrapper adds a native fetch bridge (`MimoNative`) so providers that block browser cross-origin requests still work, and maps remote keys (Back, Play/Pause, FF/RW, Info) to the app.
- **Samsung Tizen**: the same web app as a Tizen widget (`config.xml` in the Tizen project). Tizen packaged apps have no browser CORS restriction.
- **iPhone / iPad (web app)**: the `docs/` folder is a ready GitHub Pages site. Serve it, open the page in Safari, Share -> Add to Home Screen. On iOS there is no way around browser CORS, so sources whose servers disallow cross-origin browser access will not load there.

## Branding
Name and id are set in `appinfo.json` ("title", "id") and `js/config.js`.
