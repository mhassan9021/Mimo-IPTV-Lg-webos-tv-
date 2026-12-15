#!/usr/bin/env python3
"""Every script and stylesheet in the page must carry the build version as its
cache query. The host serves them with max-age=600, so a fixed query number means
a browser may keep handing out the previous build for ten minutes after a push,
which is how a reload kept landing on an older version."""
import re, sys

def main(path, want):
    html = open(path, encoding="utf-8").read()
    found = re.findall(r"\?v=([0-9A-Za-z.\-]+)", html)
    bad = sorted({q for q in found if q != want})
    if bad:
        print("cache query does not match the version %s: %s" % (want, ", ".join(bad)))
        return 1
    print("cache query ok: ?v=%s on %d assets" % (want, len(found)))
    return 0

if __name__ == "__main__":
    sys.exit(main(sys.argv[1], sys.argv[2]))
