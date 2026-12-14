#!/usr/bin/env python3
"""Lay every page out from its own scan: 15 bands, surah headings and basmalas cut
from the print, the words placed on the print's own rows."""
import json, os, sys
import numpy as np
from PIL import Image

lay = json.load(open('quran/data/print-layout.json'))
DX = {int(k): v for k, v in lay['dx'].items()}
SUR = {int(k): v for k, v in lay['surah_of'].items()}
pg = json.load(open('quran/data/qcf-pages.json'))
juz = {}
for p in range(1, 605):
    d = json.load(open('quran/data/raw/p%d.json' % p))
    for v in d['verses']:
        for w in v['words']:
            if w.get('page_number') == p:
                juz[p] = v.get('juz_number'); break
        if p in juz: break

def mask_of(p):
    dx = DX[p]
    a = np.array(Image.open('quran/pages/%d.jpg' % p).convert('L'))
    m = (a < 135)
    m[:184, :] = False; m[1650:, :] = False
    m[:, :250 + dx] = False; m[:, 1130 + dx:] = False
    return m, a

def dp_cuts(pr, m, y0=184, y1=1650, lo=52, hi=135):
    ys = np.arange(y0 + lo, y1 - lo)
    INF = 1e18
    cost = np.full((m, len(pr)), INF); back = np.zeros((m, len(pr)), dtype=int)
    cost[1, ys] = pr[ys]
    for i in range(2, m):
        prev = cost[i - 1]
        for y in ys:
            a = max(0, y - hi); b = y - lo
            if b <= a: continue
            seg = prev[a:b]; j = int(np.argmin(seg))
            cost[i, y] = pr[y] + seg[j]; back[i, y] = a + j
    best = ys[int(np.argmin(cost[m - 1, ys]))]
    cuts = [best]
    for i in range(m - 1, 1, -1):
        best = back[i, best]; cuts.append(best)
    cuts.append(y0); cuts.append(y1); cuts.sort()
    return cuts


def row_cuts(mask, m, gap=5, lo=50, hi=140):
    """The print's own rows, found from the blank gaps between its lines, then
    split or merged until there are exactly fifteen."""
    prof = mask.sum(axis=1)
    ink = prof > 3
    runs = []
    start = None; blank = 0
    for y in range(184, 1650):
        if ink[y]:
            if start is None: start = y
            blank = 0
        else:
            if start is not None:
                blank += 1
                if blank >= gap:
                    runs.append([start, y - blank]); start = None; blank = 0
    if start is not None: runs.append([start, 1649])
    runs = [r for r in runs if r[1] - r[0] >= 20]
    while len(runs) > m:
        i = min(range(len(runs) - 1), key=lambda j: runs[j + 1][0] - runs[j][1])
        runs[i] = [runs[i][0], runs[i + 1][1]]
        del runs[i + 1]
    while len(runs) < m:
        i = max(range(len(runs)), key=lambda j: runs[j][1] - runs[j][0])
        a, b = runs[i]
        if b - a < 2 * lo: break
        mid = (a + b) // 2
        seg = prof[a + lo:b - lo]
        cut = a + lo + int(np.argmin(seg)) if len(seg) else mid
        runs[i:i + 1] = [[a, cut], [cut, b]]
    cs = [runs[0][0]] + [r[0] for r in runs[1:]] + [runs[-1][1]]
    cs = [184] + [r[0] for r in runs] + [1650]
    return cs

def surah_starts(L):
    s = 0; prev = None
    for ln in L:
        su = int(ln[0]['v'].split(':')[0])
        if prev is not None and su != prev: s += 1
        prev = su
    if L and L[0][0]['v'].split(':')[1] == '1': s += 1
    return s

def ext(mask, y0, y1):
    seg = mask[y0:y1]
    rows = np.where(seg.sum(axis=1) > 2)[0]
    if len(rows) == 0: return None
    cols = np.where(seg[rows.min():rows.max() + 1].sum(axis=0) > 1)[0]
    return int(rows.min() + y0), int(rows.max() + y0), int(cols.min()), int(cols.max())

_wcache = {}
def widths(p):
    if p in _wcache: return _wcache[p]
    from fontTools.ttLib import TTFont
    f = TTFont('quran/assets/qcf2/p%d.woff2' % p, lazy=True)
    upem = f['head'].unitsPerEm; cmap = f.getBestCmap(); hmtx = f['hmtx']
    def wch(ch):
        g = cmap.get(ord(ch)); return hmtx[g][0] / upem * 100 if g else 0
    out = [[sum(wch(c) for c in w['c']) for w in ln] for ln in pg[str(p)]['lines']]
    f.close(); _wcache[p] = out
    return out

def build(p):
    L = pg[str(p)]['lines']; n = len(L); m = 15
    mask, grey = mask_of(p)
    cs = row_cuts(mask, m)
    exts = [ext(mask, cs[i], cs[i + 1]) for i in range(m)]
    if any(e is None for e in exts): return None, 'empty band'
    # the page's own line numbers say which row each line of words sits on;
    # every row without words is a surah heading or a basmala, cut from the print
    plan = [None] * m
    for li, ln in enumerate(L):
        k = ln[0]['ln'] - 1
        if k < 0 or k >= m or plan[k] is not None:
            return None, 'line numbers do not map to 15 rows'
        plan[k] = li
    if any(x is None for x in plan) != True and False: pass
    # the print's text column is the same on every page; the page font's own line
    # widths set the size, measured on the full lines only
    ws = widths(p)
    natw = [sum(l) for l in ws]
    # size the page from the print's own line widths: for every full line, the
    # size that would make the font's line as wide as the print's, then the
    # median so one badly measured row cannot set the page
    wmax = max(exts[k][3] - exts[k][2] for k in range(m) if plan[k] is not None)
    ratios = []
    for k in range(m):
        li = plan[k]
        if li is None: continue
        w = exts[k][3] - exts[k][2]
        if w >= 0.85 * wmax and natw[li] > 0:
            ratios.append(100.0 * w / natw[li])
    ratios.sort()
    fs = ratios[len(ratios) // 2] if ratios else 55.0
    if not (50.0 <= fs <= 60.0):          # a page whose rows did not measure cleanly
        top = sorted(natw, reverse=True)[:5]
        fs = 872.0 * 100.0 / (sum(top) / len(top))
    col = int(wmax)
    cx = 688
    img = Image.open('quran/pages/%d.jpg' % p).convert('RGB')
    arr = np.array(img)
    bands = []
    for bi, it in enumerate(plan):
        k = bi
        if it is None:
            t, b, cx0, cx1 = exts[k]
            ax0 = max(0, cx0 - 8); ax1 = min(1279, cx1 + 8)
            fn = 'quran/assets/print/band/%d-%d.webp' % (p, k)
            img.crop((ax0, t - 4, ax1, b + 4)).save(fn, quality=90, method=6)
            bands.append({'y': t - 4, 'h': (b - t) + 8, 'x': ax0, 'w': ax1 - ax0, 'img': fn})
        else:
            t, b, x0, x1 = exts[k]
            bands.append({'y': t, 'h': b - t, 'x0': cx - 440, 'x1': cx + 440,
                          'w': [[w['c'], w['v']] for w in L[it]]})
    # the page's own surah plate, juz plate and cartouche, cut 1:1 from its own
    # scan and placed on the shared frame at the print's own position
    dx = DX[p]
    strips = {}
    for name, box in (('sur', (180, 96, 800, 196)), ('juz', (830, 96, 1240, 196)),
                      ('cart', (560, 1650, 730, 1740))):
        x0, y0, x1, y1 = box
        fn = 'quran/assets/print/strip/%d-%s.webp' % (p, name)
        img.crop((x0 + dx, y0, x1 + dx, y1)).save(fn, quality=90, method=6)
        strips[name] = {'img': fn, 'x': x0, 'y': y0, 'w': x1 - x0, 'h': y1 - y0}
    return {'p': p, 's': SUR.get(p), 'j': juz.get(p), 'fs': round(fs, 2), 'col': col,
            'st': strips, 'b': bands}, None

if __name__ == '__main__':
    os.makedirs('quran/assets/print/band', exist_ok=True)
    os.makedirs('quran/assets/print/strip', exist_ok=True)
    bad = []
    for p in range(3, 605):
        if os.path.exists('quran/assets/print/strip/%d-sur.webp' % p) and os.path.exists('quran/data/print/%d.js' % p):
            continue
        rec, err = build(p)
        if rec is None:
            bad.append((p, err)); continue
        open('quran/data/print/%d.js' % p, 'w').write(
            'window.QPRINT=window.QPRINT||{};window.QPRINT[%d]=%s;' % (p, json.dumps(rec, ensure_ascii=False, separators=(',', ':'))))
    print('built', 602 - len(bad), 'failed', len(bad))
    for b in bad[:15]: print(b)
    json.dump(bad, open('/tmp/build-bad.json', 'w'))
