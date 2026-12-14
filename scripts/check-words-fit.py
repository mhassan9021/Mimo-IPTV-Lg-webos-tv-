#!/usr/bin/env python3
"""Do the page's words fit the print's own rows? For every row, compare the width
the line of words takes in the page font with the width of the print's ink on
that row. A row where they disagree is a row whose words and print do not match."""
import json, sys
import numpy as np
from PIL import Image

def ink_width(p, y0, y1, cx0=262, cx1=1108):
    a = np.array(Image.open('quran/pages/%d.jpg' % p).convert('L'))[y0:y1]
    m = a < 160
    full = cx1 - cx0
    lo = hi = None
    for r in range(m.shape[0]):
        cols = np.where(m[r])[0]
        cols = cols[(cols >= cx0) & (cols <= cx1)]
        if len(cols) == 0: continue
        if len(cols) > 0.55 * full: continue
        lo = cols.min() if lo is None else min(lo, cols.min())
        hi = cols.max() if hi is None else max(hi, cols.max())
    return None if lo is None else int(hi - lo)

rows_out = []
for p in range(3, 605):
    src = open('quran/data/print/%d.js' % p).read()
    rec = json.loads(src[src.index('{"p"'):src.rindex('}') + 1])
    fs = rec['fs']
    import glob
    from fontTools.ttLib import TTFont
    f = TTFont('quran/assets/qcf2/p%d.woff2' % p, lazy=True)
    upem = f['head'].unitsPerEm; cmap = f.getBestCmap(); hmtx = f['hmtx']
    bad = []
    for i, b in enumerate(rec['b']):
        if not b.get('x0'): continue
        w = ink_width(p, b['y'], b['y'] + b['h'])
        if w is None: continue
        nat = sum(hmtx[cmap[ord(c)]][0] / upem * 100 for wd in b['w'] for c in wd[0] if ord(c) in cmap) * fs / 100.0
        if w < 60: continue
        r = nat / w
        if not (0.75 <= r <= 1.30):
            bad.append({'row': i + 1, 'words': int(nat), 'print': int(w), 'ratio': round(r, 2)})
    f.close()
    if bad: rows_out.append({'page': p, 'rows': bad})
json.dump(rows_out, open('/tmp/fit-check.json', 'w'))
print('pages whose words do not fit the print rows:', len(rows_out))
for r in rows_out[:30]: print(' ', r['page'], r['rows'][0])
