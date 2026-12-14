#!/usr/bin/env python3
"""Keep only the page scans the app draws, so the package carries 41 images not 604."""
import json, os, glob, sys
root = sys.argv[1] if len(sys.argv) > 1 else 'stage'
os.chdir(root)
keep = {1, 2}
for fn in glob.glob('quran/data/print/*.js'):
    src = open(fn).read()
    rec = json.loads(src[src.index('{"p"'):src.rindex('}') + 1])
    if rec.get('scan'):
        keep.add(rec['p'])
for f in glob.glob('quran/pages/*.jpg'):
    if int(os.path.basename(f).split('.')[0]) not in keep:
        os.remove(f)
print('page scans kept:', len(keep))
