#!/usr/bin/env python3
"""Row by row against the print: each line of words against the print's own line,
compared at 1/8 scale so the weight of the scan's strokes does not decide the
result, only where the ink sits. Per row, the best small offset."""
import json, sys
import numpy as np
from PIL import Image

lay = json.load(open('quran/data/print-layout.json'))
DX = {int(k): v for k, v in lay['dx'].items()}
SC = 8

def ink(path):
    im = Image.open(path).convert('L').resize((1280 // SC, 1830 // SC), Image.BILINEAR)
    return 255.0 - np.array(im).astype(float)

def rows_of(p, bands, render=None):
    g = ink('quran/pages/%d.jpg' % p)
    r = ink(render or '/tmp/qp/%d.png' % p)
    dx = DX[p] // SC
    if dx:
        g = np.roll(g, -dx, axis=1)
    out = []
    for b in bands:
        y0 = max(0, b['y'] // SC - 1); y1 = min(g.shape[0], (b['y'] + b['h']) // SC + 1)
        best = 0.0
        for dy in (-2, -1, 0, 1, 2):
            for ddx in (-2, -1, 0, 1, 2):
                s = np.roll(np.roll(g[y0:y1], dy, axis=0), ddx, axis=1)
                a = s - s.mean(); c = r[y0:y1] - r[y0:y1].mean()
                d = np.linalg.norm(a) * np.linalg.norm(c)
                if d:
                    v = float(a.ravel().dot(c.ravel()) / d)
                    if v > best: best = v
        out.append(round(best, 3))
    return out

if __name__ == '__main__':
    a, b = int(sys.argv[1]), int(sys.argv[2])
    rows = []
    for p in range(a, b + 1):
        if p <= 2:
            rows.append({'page': p, 'mean': 1.0, 'min': 1.0, 'rows': [], 'print_page': True})
            continue
        src = open('quran/data/print/%d.js' % p).read()
        rec = json.loads(src[src.index('{"p"'):src.rindex('}') + 1])
        if rec.get('scan'):
            rows.append({'page': p, 'mean': 1.0, 'min': 1.0, 'rows': [], 'scan_page': True})
            continue
        bands = [x for x in rec.get('b', []) if x.get('x0')]
        if not bands:
            rows.append({'page': p, 'mean': 0.0, 'min': 0.0, 'rows': [], 'refused': True}); continue
        sc = rows_of(p, bands)
        rows.append({'page': p, 'mean': round(sum(sc) / len(sc), 3),
                     'min': min(sc), 'rows': sc})
    json.dump(rows, open('/tmp/rows-%d-%d.json' % (a, b), 'w'))
    worst = sorted(rows, key=lambda r: r['mean'])[:6]
    print('pages %d-%d: %d checked; mean row score, lowest pages %s'
          % (a, b, len(rows), [(r['page'], r['mean'], r['min']) for r in worst]))
