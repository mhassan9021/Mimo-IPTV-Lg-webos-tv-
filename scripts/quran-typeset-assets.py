#!/usr/bin/env python3
"""Build the typeset-page assets from the shipped mushaf scans.

Reads quran/pages/N.jpg and writes:
  quran/data/pages.json          page -> 15 lines -> words
  quran/assets/frame.webp        the page frame, text area knocked out, recoloured
  quran/assets/surah/N.webp      surah heading band (line 1) for each surah start
  quran/assets/cart-surah/N.webp surah name cartouche in the top border
  quran/assets/cart-juz/N.webp   juz cartouche in the top border
  quran/assets/cart-page/N.webp  page number cartouche in the bottom border

Colour: the print's blue ground becomes the app green, its pink flowers a sage
tint; black line work and the paper stay as printed.
"""
import json, os, sys
from PIL import Image
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = os.path.join(ROOT, 'quran', 'pages')
OUT = os.path.join(ROOT, 'quran', 'assets')
DATA = os.path.join(ROOT, 'quran', 'data')

# rects in the 1280x1830 scan
FRAME_TEXT = (205, 215, 1160, 1665)
R_SURAH_CART = (250, 92, 532, 178)
R_JUZ_CART   = (858, 92, 1142, 178)
R_PAGE_CART  = (600, 1632, 700, 1706)
R_BAND       = (250, 186, 1110, 300)
PAPER = (250, 246, 232)
RECOLOUR = None   # set to hsv_recolour for the green variant; None keeps the print's colours

def identity(im):
    return im

def hsv_recolour(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32) / 255.0
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = a.max(axis=2); mn = a.min(axis=2); v = mx
    s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    h = np.zeros_like(mx)
    d = np.maximum(mx - mn, 1e-6)
    h = np.where(mx == r, ((g - b) / d) % 6, h)
    h = np.where(mx == g, (b - r) / d + 2, h)
    h = np.where(mx == b, (r - g) / d + 4, h)
    h = h / 6.0
    # blue ground -> deep green; pink flowers -> light sage
    blue = (h > 0.47) & (h < 0.75) & (s > 0.12)
    pink = ((h > 0.80) | (h < 0.06)) & (s > 0.10)
    ink = v < 0.30
    h2 = np.where(blue, 0.418, np.where(pink, 0.418, h))
    s2 = np.where(blue, np.minimum(1.0, s * 1.05), np.where(pink, s * 0.55, s))
    v2 = np.where(blue, v * (0.55 + 0.40 * (1 - s)), np.where(pink, np.minimum(1.0, v * 1.0), v))
    # keep ink as ink
    h2 = np.where(ink, h, h2); s2 = np.where(ink, s, s2); v2 = np.where(ink, v, v2)
    hi = (np.floor(h2 * 6) % 6).astype(np.int32)
    f = h2 * 6 - np.floor(h2 * 6)
    p_ = v2 * (1 - s2); q_ = v2 * (1 - f * s2); t_ = v2 * (1 - (1 - f) * s2)
    r = np.select([hi == 0, hi == 1, hi == 2, hi == 3, hi == 4, hi == 5], [v2, q_, p_, p_, t_, v2])
    g = np.select([hi == 0, hi == 1, hi == 2, hi == 3, hi == 4, hi == 5], [t_, v2, v2, q_, p_, p_])
    b = np.select([hi == 0, hi == 1, hi == 2, hi == 3, hi == 4, hi == 5], [p_, p_, t_, v2, v2, q_])
    out = (np.stack([r, g, b], axis=-1) * 255).clip(0, 255).astype(np.uint8)
    return Image.fromarray(out)

def save(im, path, scale=2, q=80):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    w = int(im.width * scale); h = int(im.height * scale)
    im.resize((w, h), Image.LANCZOS).save(path, 'WEBP', quality=q, method=6)

def main():
    # page -> surah start map from the repo's own data
    js = open(os.path.join(ROOT, 'js', 'quran-data.js'), encoding='utf-8').read()
    i = js.find('window.QURAN_AYAHS=') + len('window.QURAN_AYAHS=')
    depth = 0
    for j in range(i, len(js)):
        if js[j] == '{': depth += 1
        elif js[j] == '}':
            depth -= 1
            if depth == 0:
                AY = json.loads(js[i:j + 1]); break
    starts = {}
    juz_page = {}
    for p in range(1, 605):
        for seg in AY[str(p)]:
            if seg[1] == 1 and seg[0] not in starts:
                starts[seg[0]] = p
    # juz cartouche: one page per juz, taken from the repo's page->juz map
    i = js.find('window.QURAN_MAP=') + len('window.QURAN_MAP=')
    depth = 0
    for j in range(i, len(js)):
        if js[j] == '{': depth += 1
        elif js[j] == '}':
            depth -= 1
            if depth == 0:
                MAP = json.loads(js[i:j + 1]); break
    for p in range(1, 605):
        jz = MAP[str(p)][1]
        if jz not in juz_page: juz_page[jz] = p

    os.makedirs(OUT, exist_ok=True)
    total = 0
    # frame from a plain page (no surah band)
    im = Image.open(os.path.join(PAGES, '300.jpg')).convert('RGB')
    fr = im.copy(); d = fr.load()
    for y in range(FRAME_TEXT[1], FRAME_TEXT[3]):
        for x in range(FRAME_TEXT[0], FRAME_TEXT[2]):
            d[x, y] = PAPER
    fr = (RECOLOUR or (lambda x: x))(fr)
    save(fr, os.path.join(OUT, 'frame.webp'), 2, 80)
    # surah bands and cartouches
    for sn, p in starts.items():
        im = Image.open(os.path.join(PAGES, '%d.jpg' % p)).convert('RGB')
        band = (RECOLOUR or (lambda x: x))(im.crop(R_BAND))
        save(band, os.path.join(OUT, 'surah', '%d.webp' % sn), 1.5, 78)
        cs = (RECOLOUR or (lambda x: x))(im.crop(R_SURAH_CART))
        save(cs, os.path.join(OUT, 'cart-surah', '%d.webp' % sn), 2, 82)
    for jz, p in juz_page.items():
        im = Image.open(os.path.join(PAGES, '%d.jpg' % p)).convert('RGB')
        save((RECOLOUR or (lambda x: x))(im.crop(R_JUZ_CART)), os.path.join(OUT, 'cart-juz', '%d.webp' % jz), 2, 82)
    for p in range(1, 605):
        im = Image.open(os.path.join(PAGES, '%d.jpg' % p)).convert('RGB')
        save((RECOLOUR or (lambda x: x))(im.crop(R_PAGE_CART)), os.path.join(OUT, 'cart-page', '%d.webp' % p), 2, 82)
    for root, _, files in os.walk(OUT):
        for f in files:
            total += os.path.getsize(os.path.join(root, f))
    print('assets bytes', total, 'files', sum(len(f) for _, _, f in os.walk(OUT)))

if __name__ == '__main__':
    main()
