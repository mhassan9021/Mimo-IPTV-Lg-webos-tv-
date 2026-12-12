# Mushaf pages: where they come from and what lets us ship them

## The artwork

These are the printed pages of the Madinah Mushaf (Hafs 'an 'Asim), 604 pages,
as published by the King Fahd Glorious Qur'an Printing Complex. The page we ship
is the whole printed page: the ornamental border, the banded header carrying the
surah name and the juz, the green verse rosettes, and the page number in its
cartouche at the foot. The app draws nothing on or around it.

## Licence basis

The Complex publishes a complete free digital copy of this mushaf and states its
terms on https://qurancomplex.gov.sa/mushaf-printing, under حقوق الاستخدام:

> بناء على موافقة معالي وزير الشؤون الإسلامية والدعوة والإرشاد، المشرف العام على
> مجمع الملك فهد لطباعة المصحف الشريف، يتشرف المجمع بإتاحة نسخة رقمية كاملة من
> مصحف المدينة النبوية المطبوع في المجمع ... ويمكن استخدام النسخة المذكورة مجانا
> في المجالات الشخصية والأعمال الفردية كافة، وأعمال الجهات الحكومية والجهات
> والمؤسسات الخاصة والأهلية، وأعمال الطباعة الورقية، والنشر المكتبي والإعلامي،
> ومواقع الإنترنت والبرامج الحاسوبية وغيرها، وذلك داخل المملكة العربية السعودية
> وخارجها.

In short: the digital copy may be used free of charge in personal work, in
government and institutional work, in paper printing, in desktop and media
publishing, on websites and in computer programs, inside Saudi Arabia and
outside it. The one right the Complex reserves is physical: printing mushafs
inside the Kingdom for commercial sale, or importing them for that purpose
(Royal Decree 136/8 of 1/2/1406H and Royal Decree 9/B/46356 of 28/9/1424H).

Mimo is distributed free of charge and nothing here is printed on paper, so the
reserved right is not touched.

## The source we rasterised

The Complex publishes the Illustrator source of this edition as a single archive:

- `https://qurancomplex.gov.sa/files/downloads/1441-mushaf-hafs-ai.zip`
- 443,825,492 bytes, SHA-256
  `c2fa8d93a7c4f689b58eb32756e1ae56cd1b7ce4826f63e09723be8b092224fb`, which matches
  the hash published on https://qurancomplex.gov.sa/mushaf-printing.
- It holds 604 files, `001___Hafs39__DM.ai` to `604___Hafs39__DM.ai`, one printed
  page each, and no cover of any kind.

We rasterised those 604 pages ourselves. Nothing in the artwork was redrawn,
recoloured or retouched: each page is the Complex's own vector output, including
the green ornamental border, the banded surah and juz header, the margin sajda
markers and the page cartouche. No page was taken from a scan, a photograph or a
third party's copy of the book.

## What we ship

`quran/pages/1.png` to `quran/pages/604.png`, rendered from the source above with
Ghostscript at 240.8 dpi, 1280 x 1830 px each, drawn without anti-aliasing and
saved as a 4-colour palette PNG (paper white, cream, the frame green, and the
text black). 604 files, 33,900,000 bytes in total (about 33.9 MB), 54 KB average,
17 KB smallest, 62 KB largest. `quran/pages/MANIFEST.sha256` lists the SHA-256 of
every file we ship.

Two decisions, both about size. The pages are rendered without anti-aliasing
because a smooth-edged render puts a different grey on every glyph edge and the
palette then has to carry thousands of tones; the flat 4-colour render keeps the
same vector shapes and compresses to a fifth of the size, and the app scales it
down at fit and up at zoom, which smooths it on screen. The width is 1280 rather
than 1488 so the whole package fits the delivery limit; at the widest zoom, which
stretches a page to 1920 px, the page is enlarged 1.5x instead of 1.29x.

## Earlier set, no longer shipped

An earlier build used the ornate lavender Madinah mushaf from
https://github.com/QuranHub/quran-pages-images (`kfgqpc/hafs-wasat`, commit
`9661ebcedfbac858f1e3b33e9b66be235b200014`), re-encoded as WebP. That set is not
part of the package: the owner identified this green edition as the one he means
by the real Quran.

## The cover on the Quran tab

The cover artwork is the cover of the same edition, taken from the King Fahd
Complex Superior HD scan of the Madinah mushaf published on archive.org as item
`Hafs-HD`, page n0, at 1815 x 2608. The white page margin was trimmed to the
artwork (1633 x 2348), then the white outside the scalloped gold edge was made
transparent so the ornament sits on the app's black background instead of
floating as a white card. Nothing inside the scallop was altered: the artwork
keeps every printed colour, including the fine gold spikes and dots that run
into the margin. The transparent edge is anti-aliased by two pixels and the
colour is un-premultiplied against white, so there is no white fringe.

Shipped as `quran/cover.webp`, WebP quality 92 with alpha, 1.4 MB, shown at 600
px wide on the 1920 x 1080 stage.
