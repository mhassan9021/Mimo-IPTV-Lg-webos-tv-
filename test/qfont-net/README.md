# QCF font test package

One printed page (page 3 of the Madinah mushaf) drawn exactly as the print build
draws it, with the page's QCF word-glyph font fetched from the network instead of
bundled. Nothing else is in the package.

It answers one question on a real TV: do the QCF page glyphs render correctly when
they arrive over the network, or does the TV's engine break them?

## What it fetches

- The page font: `https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p3.woff2`
  (150,620 bytes, `access-control-allow-origin: *`). Fetched with `fetch()`, then
  loaded through `FontFace` from the bytes; if `fetch` fails it retries with XHR.
- Nothing else. The page record (`quran/data/print/3.js`, 3 KB), the frame and the
  three plates are in the package.

## What it puts on screen

1. font: HTTP status, byte count, and which path fetched it (fetch or XHR).
2. `FontFace.load` result and `document.fonts.check`.
3. For rows 1 to 3: the measured advance width against the width the same words
   have in the page font's own metrics, and the difference in percent.
4. The same words measured in a plain font, which must be far narrower.
5. A verdict line: GLYPHS OK, FONT LOADED BUT NOT DRAWN, or FONT DID NOT LOAD.
6. One word drawn at 150px so a close photograph shows the glyph quality.

The page is scaled to fit the screen, so the measured widths are divided by that
scale (0.56831) before they are compared.

## Build

    cd test/qfont-net/app && tar czf ../../data.tar.gz ...   # see the ipk script
    python3 /tmp/mkipk.py out.ipk debian-binary control.tar.gz data.tar.gz

App id `com.mimo.qfonttest`, version 0.0.1, so it installs beside the real app and
does not replace it.
