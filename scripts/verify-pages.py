#!/usr/bin/env python3
"""Every rendered page against its own scan: best-offset ink overlap at half scale."""
import json, sys
import numpy as np
from PIL import Image

lay = json.load(open('quran/data/print-layout.json'))
DX = {int(k): v for k, v in lay['dx'].items()}

def mask(path, img=None):
    im = Image.open(path).convert('L')
    im = im.resize((640, 915), Image.BILINEAR)
    a = np.array(im)
    m = a < 130
    m[:90, :] = False; m[845:, :] = False; m[:, :118] = False; m[:, 578:] = False
    return m

def dil(m, r=2):
    out = m.copy()
    for d in range(1, r + 1):
        out[d:, :] |= m[:-d, :]; out[:-d, :] |= m[d:, :]
        out[:, d:] |= m[:, :-d]; out[:, :-d] |= m[:, d:]
    return out

def check(p):
    s = mask('quran/pages/%d.jpg' % p)
    r = mask('/tmp/qp/%d.png' % p)
    dx0 = DX[p] // 2
    if dx0:
        s = np.roll(s, -dx0, axis=1)
        if dx0 < 0: s[:, :-dx0] = False
        else: s[:, -dx0:] = False
    dr = dil(r, 2)
    best = None
    for dy in range(-7, 8, 2):
        for dx in range(-5, 6, 2):
            ss = np.roll(np.roll(s, dy, axis=0), dx, axis=1)
            d = dil(ss, 2)
            a = (r & d).sum() / max(1, r.sum())
            b = (ss & dr).sum() / max(1, ss.sum())
            sc = min(a, b)
            if best is None or sc > best[0]:
                best = (sc, dx, dy, a, b)
    sc, dx, dy, a, b = best
    res = {'page': p, 'score': round(float(sc), 3), 'dx': dx * 2, 'dy': dy * 2,
           'render_on_scan': round(float(a), 3), 'scan_on_render': round(float(b), 3),
           'pass': bool(sc >= 0.72)}
    return res

if __name__ == '__main__':
    a, b = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (1, 604)
    out = []
    for p in range(a, b + 1):
        try: out.append(check(p))
        except Exception as e:
            out.append({'page': p, 'pass': False, 'score': 0, 'error': str(e)})
    json.dump(out, open('/tmp/verify-%d-%d.json' % (a, b), 'w'))
    bad = [r for r in out if not r['pass']]
    print('pages %d-%d: %d checked, %d pass, %d fail' % (a, b, len(out), len(out) - len(bad), len(bad)))
    print('worst:', sorted(out, key=lambda r: r['score'])[:12])
