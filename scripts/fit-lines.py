#!/usr/bin/env python3
"""Put each line of words on the print's own line. For every row, find the
vertical shift that best lands the render's ink on the print's ink inside a
window around that row, then store it on the row."""
import json, sys
CLAMP = []
import numpy as np
from PIL import Image

def ink(path):
    return np.array(Image.open(path).convert('L')) < 160

def dil(m, r=2):
    o = m.copy()
    for d in range(1, r + 1):
        o[d:, :] |= m[:-d, :]; o[:-d, :] |= m[d:, :]
        o[:, d:] |= m[:, :-d]; o[:, :-d] |= m[:, d:]
    return o

def fit(p):
    fn = 'quran/data/print/%d.js' % p
    src = open(fn).read()
    head = src[:src.index('{"p"')]
    rec = json.loads(src[src.index('{"p"'):src.rindex('}') + 1])
    g = ink('quran/pages/%d.jpg' % p)
    r = ink('/tmp/qp/%d.png' % p)
    for b in rec.get('b', []):
        if not b.get('x0'): continue
        y0 = max(0, b['y'] - 45); y1 = min(1829, b['y'] + b['h'] + 45)
        x0, x1 = 262, 1108
        gs = g[y0:y1, x0:x1]; rs = dil(r[y0:y1, x0:x1], 2)
        if gs.sum() == 0 or rs.sum() == 0: continue
        best = (-1, 0)
        for dy in range(-40, 41, 2):
            sh = np.roll(gs, dy, axis=0)
            if dy > 0: sh[:dy, :] = False
            elif dy < 0: sh[dy:, :] = False
            v = (sh & rs).sum() / max(1, sh.sum())
            if v > best[0]: best = (v, dy)
        # refine by one pixel either side
        v0, dy0 = best
        for dy in (dy0 - 1, dy0 + 1):
            sh = np.roll(gs, dy, axis=0)
            if dy > 0: sh[:dy, :] = False
            elif dy < 0: sh[dy:, :] = False
            v = (sh & rs).sum() / max(1, sh.sum())
            if v > v0: v0, dy0 = v, dy
        v = -int(dy0)
        if abs(v) > 12:
            CLAMP.append({'page': p, 'row': rec.get('b', []).index(b), 'want': v})
            b['dy'] = 0
        else:
            b['dy'] = v
    open(fn, 'w').write(head + json.dumps(rec, ensure_ascii=False, separators=(',', ':')) + ';')
    return [b.get('dy', 0) for b in rec.get('b', []) if b.get('x0')]

if __name__ == '__main__':
    a, b = int(sys.argv[1]), int(sys.argv[2])
    vals = []
    for p in range(a, b + 1):
        if p <= 2: continue
        vals += fit(p)
    import collections
    json.dump(CLAMP, open('/tmp/clamp.json','w'))
    print('rows', len(vals), collections.Counter(vals).most_common(8))
    print('rows wanting more than 12 px:', len(CLAMP), 'on', len(set(c['page'] for c in CLAMP)), 'pages')
