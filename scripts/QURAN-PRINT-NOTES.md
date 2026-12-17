# Quran print pages: what each page is, and one trap

Read this before changing `scripts/build-print-pages.py` or `js/quran-print.js`.

## What a page is made of

Every page is one of three things, and the renderer picks by what is in `quran/data/print/<p>.js`:

1. **A font page.** The page's own QCF V2 page font, at one font size for the page, with each row placed on the print's own line. `fs` is derived from the print's row pitch: `872 * 100 / mean(row height)`.
2. **A scan page** (`"scan": 1`). The print's own pixels, `quran/pages/<p>.jpg`, at 1:1. Used where the source's line breaks do not land on the print's rows.
3. **Pages 1 and 2.** Always the print's own image, no data file.

Counts as shipped (commit `c9abe2f`): 39 scan pages + pages 1-2 = **41 image pages**, **563 font pages**, 604 total.

## Word spacing on a font page is the font's own

The row container `.mshln` is `display:flex; justify-content:center` with `white-space:nowrap`. Each word is a span at its own advance width. Nothing stretches, compresses or justifies the gaps: the spacing you see on a font page is the print's own font spacing, because the font is the print's own glyph set. What we choose per row is only **where the row sits** (the print's ink box, taken from the scan) and one **font size for the page**. Per-row gap fitting exists nowhere in the shipped build: no page file at `c9abe2f` carries `ws`.

That matters when comparing against the print: a row that measures slightly off is a placement difference, not a spacing difference, unless someone has introduced `ws` for that page.

## The trap: rows whose band is not on the print's line

Eighteen pages (29, 77, 207, 295, 341, 356, 367, 377, 453, 496, 499, 507, 519, 528, 549, 579, 585, 591) were tried again as font pages with per-row gap fitting, on branch `quran-space-retry` (local, not shipped).

Result: **three** cleared the 0.65 anchor that way, **fifteen did not**, and the fifteen were never spacing problems. On those pages the band found for the row does not sit on the print's line at all, so no arrangement of spaces can put the words onto it.

Example, page 585, row 0: the print's ink inside that band is a small fragment near the bottom of the band, while our words fill the row. Lowest-row scores on the fifteen after fitting: 29 0.630, 77 0.527, 295 0.649, 341 0.638, 367 0.569, 377 0.569, 453 0.642, 496 0.639, 507 0.647, 519 0.643, 528 0.647, 549 0.630, 579 0.626, 585 0.562, 591 0.617.

**Do not retry those fifteen as spacing work.** They stay scan pages. Fixing them means fixing row segmentation on those pages, which was tried and regressed other pages.

Of the three that did pass, 207 (4.8 px added per gap) and 356 (3.3 px) are candidates for a future build. 499 needed about 9.5 px per gap: it passes the overlap metric but the gaps are ours, not the print's, so it stays a scan page.

## Verifying

`scripts/verify-rows.py` scores every row against the scan: ink overlap, `min(ours-in-print, print-in-ours)`. Pass line 0.65. Anchors: page 300 mean 0.857, lowest 0.808; a control with five rows moved 40 px scores 0.455-0.603. Anything below the line is a page to look at, not a page to declare passing.
