#!/usr/bin/env python3
"""Lay every page out from its own scan: 15 bands, surah headings and basmalas cut
from the print, the words placed on the print's own rows."""
import json, os, sys
import numpy as np
from PIL import Image
from fontTools.ttLib import TTFont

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


def line_bands(mask, a, b, maxh, minh=34, join=6):
    """The print's lines inside a window: runs of ink separated by blank paper.
    A run holding two touching lines is cut at the low point between them, and
    pieces a few pixels apart that still add up to less than a line are put back
    together, so a band is one printed line and not a fragment of one."""
    seg = mask[a:b]
    ink = seg.sum(axis=1) > 2
    prof = seg.sum(axis=1).astype(float)
    runs = []
    start = None
    for i, v in enumerate(ink):
        if v and start is None: start = i
        elif not v and start is not None:
            runs.append([start + a, i + a]); start = None
    if start is not None: runs.append([start + a, len(ink) + a])
    out = []
    for r in runs:
        stack = [r]
        while stack:
            y0, y1 = stack.pop()
            if y1 - y0 <= maxh or y1 - y0 < 2 * minh:
                out.append([y0, y1]); continue
            mid0 = y0 + minh; mid1 = y1 - minh
            if mid1 <= mid0:
                out.append([y0, y1]); continue
            cut = mid0 + int(np.argmin(prof[mid0 - a:mid1 - a]))
            stack.append([cut, y1]); stack.append([y0, cut])
    out.sort()
    joined = True
    while joined:
        joined = False
        for i in range(len(out) - 1):
            gap = out[i + 1][0] - out[i][1]
            if gap <= join and (out[i + 1][1] - out[i][0]) <= maxh:
                out[i:i + 2] = [[out[i][0], out[i + 1][1]]]
                joined = True
                break
    return [tuple(r) for r in out]

def refine(mask, y0, y1, maxh, med, pad=70):
    """Put the band on the print's own line: the line inside the window the cut
    overlaps most, and among equals the one nearest the page's own row height."""
    a = max(184, y0 - pad); b = min(1650, y1 + pad)
    bands = line_bands(mask, a, b, maxh)
    if not bands: return (y0, y1, 'no ink')
    cands = [r for r in bands if min(r[1], y1) - max(r[0], y0) > 0]
    if not cands: return (y0, y1, 'cut lands on no line')
    best = max(cands, key=lambda r: (min(r[1], y1) - max(r[0], y0), -abs((r[1] - r[0]) - med)))
    return (best[0], best[1], None)

def surah_starts(L):
    s = 0; prev = None
    for ln in L:
        su = int(ln[0]['v'].split(':')[0])
        if prev is not None and su != prev: s += 1
        prev = su
    if L and L[0][0]['v'].split(':')[1] == '1': s += 1
    return s

def ext(mask, y0, y1, cx0=262, cx1=1108):
    """The print's own line in a band: its rows of ink, and its width taken from
    the lines of ink themselves. A row of ink that runs the full width of the
    column is the frame's ornament, not a line of words, and is left out of the
    width so a short line measures short."""
    seg = mask[y0:y1]
    rows = np.where(seg.sum(axis=1) > 2)[0]
    if len(rows) == 0: return None
    full = cx1 - cx0
    lo, hi = None, None
    for r in rows:
        cols = np.where(seg[r])[0]
        cols = cols[(cols >= cx0) & (cols <= cx1)]
        if len(cols) == 0: continue
        span = cols.max() - cols.min()
        if len(cols) > 0.55 * full: continue   # a solid rule is the frame, not words
        lo = cols.min() if lo is None else min(lo, cols.min())
        hi = cols.max() if hi is None else max(hi, cols.max())
    if lo is None:
        body = seg[rows.min():rows.max() + 1]
        cols = np.where(body.sum(axis=0) > 1)[0]
        lo, hi = cols.min(), cols.max()
    return int(rows.min() + y0), int(rows.max() + y0), int(lo), int(hi)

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

def ink_span(a, y0, y1, cx0=262, cx1=1108):
    m = a[y0:y1] < 160
    full = cx1 - cx0
    lo = hi = None
    for r in range(m.shape[0]):
        cols = np.where(m[r])[0]
        cols = cols[(cols >= cx0) & (cols <= cx1)]
        if len(cols) == 0 or len(cols) > 0.55 * full: continue
        lo = cols.min() if lo is None else min(lo, cols.min())
        hi = cols.max() if hi is None else max(hi, cols.max())
    return None if lo is None else int(hi - lo)

def words_fit(rec, p):
    """Every line of words as wide as the print's ink on the row it sits on."""
    a = np.array(Image.open('quran/pages/%d.jpg' % p).convert('L'))
    f = TTFont('quran/assets/qcf2/p%d.woff2' % p, lazy=True)
    upem = f['head'].unitsPerEm; cmap = f.getBestCmap(); hmtx = f['hmtx']
    fs = rec['fs']
    worst = None
    for b in rec['b']:
        if not b.get('x0'): continue
        w = ink_span(a, b['y'], b['y'] + b['h'])
        if w is None or w < 60: continue
        nat = sum(hmtx[cmap[ord(c)]][0] / upem * 100 for wd in b['w'] for c in wd[0] if ord(c) in cmap) * fs / 100.0
        r = nat / w
        if not (0.75 <= r <= 1.30):
            worst = (b['y'], int(nat), int(w))
            break
    f.close()
    return worst

def natw_of_word(w, p, ws, L):
    for li, ln in enumerate(L):
        for j, x in enumerate(ln):
            if x is w: return ws[li][j]
    return 0.0

def flow_rows(L, exts, m, fs, natw_of, wmax):
    """Fill the print's own rows from the page's words by width. Used where the
    source's line breaks are not the print's: every word is kept, in order, and
    each row takes as many words as the print's row is wide."""
    words = [w for ln in L for w in ln]
    # a row is the print's own (a plate or a basmala) when its ink is much
    # narrower than the page's lines, or when it is dense like a plate
    text_rows = []
    for k in range(m):
        t, b, x0, x1 = exts[k]
        w = x1 - x0
        if w < 0.72 * wmax:
            continue
        text_rows.append(k)
    if not text_rows:
        return None, 'no text rows'
    out = {}
    i = 0
    for j, k in enumerate(text_rows):
        t, b, x0, x1 = exts[k]
        w = (x1 - x0) * 1.02
        acc = 0.0
        take = []
        while i < len(words):
            c = natw_of(words[i]) * fs / 100.0
            if take and acc + c > w:
                break
            take.append(words[i]); acc += c; i += 1
        out[k] = take
    if i < len(words):
        return None, 'words left over after filling the rows'
    return out, None

def build(p, m=15):
    L = pg[str(p)]['lines']; n = len(L)
    mask, grey = mask_of(p)
    cs = dp_cuts(mask.sum(axis=1).astype(float), m)
    hs = []
    for i in range(m):
        e = ext(mask, cs[i], cs[i + 1])
        if e is not None: hs.append(e[1] - e[0])
    med = sorted(hs)[len(hs) // 2] if hs else 90
    maxh = int(1.35 * med)
    exts = []
    refined = 0; fallback = 0
    for i in range(m):
        e = ext(mask, cs[i], cs[i + 1])
        if e is None:
            exts.append(None); continue
        ry0, ry1, why = refine(mask, e[0], e[1], maxh, med)
        if why:
            fallback += 1
        elif (ry0, ry1) != (e[0], e[1]):
            refined += 1
        else:
            refined += 1
        exts.append((int(ry0), int(ry1), int(e[2]), int(e[3])))
    fixed = []
    for i, e in enumerate(exts):
        clash = i > 0 and fixed[-1] is not None and e[0] < fixed[-1][1]
        fixed.append((int(cs[i]), int(cs[i + 1]), e[2], e[3]) if clash else e)
    exts = fixed
    # the print's text column is the same on every page; the page font's own line
    # widths set the size, measured on the full lines only
    ws = widths(p)
    natw = [sum(l) for l in ws]
    top = sorted(natw, reverse=True)[:5]
    fs = 872.0 * 100.0 / (sum(top) / len(top))
    col = 872
    cx = 688
    wmax = max(exts[k][3] - exts[k][2] for k in range(m))
    # which row does each line of words sit on? The source's own line numbers say,
    # where they agree with the print. Where they do not, the words are flowed into
    # the print's own rows by width, so the print's rows are right and no word is lost.
    plan = [None] * m
    flowed = 0
    ok = True
    try:
        for li, ln in enumerate(L):
            k = ln[0]['ln'] - 1
            if k < 0 or k >= m or plan[k] is not None:
                ok = False; break
            plan[k] = li
    except Exception:
        ok = False
    if ok:
        for k in range(m):
            li = plan[k]
            if li is None: continue
            w = exts[k][3] - exts[k][2]
            nat = natw[li] * fs / 100.0
            if w >= 60 and not (0.75 <= nat / w <= 1.30):
                ok = False; break
    rowwords = {}
    if ok:
        for k in range(m):
            if plan[k] is not None:
                rowwords[k] = [[w['c'], w['v']] for w in L[plan[k]]]
    else:
        flowed = 1
        words = [w for ln in L for w in ln]
        text_rows = [k for k in range(m) if (exts[k][3] - exts[k][2]) >= 0.72 * wmax]
        i = 0
        for k in text_rows:
            w = (exts[k][3] - exts[k][2]) * 1.02
            acc = 0.0
            take = []
            while i < len(words):
                c = natw_of_word(words[i], p, ws, L) * fs / 100.0
                if take and acc + c > w:
                    break
                take.append([words[i]['c'], words[i]['v']]); acc += c; i += 1
            if take:
                rowwords[k] = take
        if i < len(words):
            return None, 'words left over after filling the print rows'
    img = Image.open('quran/pages/%d.jpg' % p).convert('RGB')
    arr = np.array(img)
    bands = []
    for k in range(m):
        if k not in rowwords:
            t, b, cx0, cx1 = exts[k]
            ax0 = max(0, cx0 - 8); ax1 = min(1279, cx1 + 8)
            fn = 'quran/assets/print/band/%d-%d.webp' % (p, k)
            img.crop((ax0, t - 4, ax1, b + 4)).save(fn, quality=90, method=6)
            bands.append({'y': t - 4, 'h': (b - t) + 8, 'x': ax0, 'w': ax1 - ax0, 'img': fn})
        else:
            t, b, x0, x1 = exts[k]
            bands.append({'y': t, 'h': b - t, 'x0': cx - 440, 'x1': cx + 440,
                          'w': rowwords[k]})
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
            'rf': refined, 'tc': fallback, 'flow': flowed, 'st': strips, 'b': bands}, None

if __name__ == '__main__':
    os.makedirs('quran/assets/print/band', exist_ok=True)
    os.makedirs('quran/assets/print/strip', exist_ok=True)
    bad = []
    for p in range(3, 605):
        if os.path.exists('quran/assets/print/strip/%d-sur.webp' % p) and os.path.exists('quran/data/print/%d.js' % p):
            continue
        rec, err = build(p)
        if rec is not None and words_fit(rec, p) is None:
            pass
        else:
            for mm in (16, 17):
                r2, e2 = build(p, mm)
                if r2 is not None and words_fit(r2, p) is None:
                    rec, err = r2, e2; break
        if rec is None:
            bad.append((p, err)); continue
        open('quran/data/print/%d.js' % p, 'w').write(
            'window.QPRINT=window.QPRINT||{};window.QPRINT[%d]=%s;' % (p, json.dumps(rec, ensure_ascii=False, separators=(',', ':'))))
    print('built', 602 - len(bad), 'failed', len(bad))
    for b in bad[:15]: print(b)
    json.dump(bad, open('/tmp/build-bad.json', 'w'))
