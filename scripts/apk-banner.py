#!/usr/bin/env python3
"""Put the 1280x720 launcher banner into a built APK.

The Android shell is not in this repo, so the APK is repacked from a previous
release. res/drawable/banner.png was a 320x180 image with no density qualifier,
which Android reads as mdpi and stretches x2 on a 1080p Fire TV (the launcher's
banner slot is 320x180 dp, i.e. 640x360 px there) and x4 on a 4K one. That is
why the tile looked soft in the Fire TV launcher.

assets/banner1280.png is the same artwork at 1280x720, so a 1080p set downscales
it into its slot and a 4K set draws it 1:1.

    scripts/apk-banner.py <apk-in> <apk-out> [banner.png]

Everything else in the APK is copied through unchanged, including the signature
block, so sign the result again afterwards.
"""
import os
import sys
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_BANNER = os.path.join(HERE, '..', 'assets', 'banner1280.png')
TARGET = 'res/drawable/banner.png'


def main():
    if len(sys.argv) < 3:
        print(__doc__.strip().splitlines()[0])
        print('usage: scripts/apk-banner.py <apk-in> <apk-out> [banner.png]')
        return 2
    src, dst = sys.argv[1], sys.argv[2]
    banner = sys.argv[3] if len(sys.argv) > 3 else DEFAULT_BANNER
    data = open(banner, 'rb').read()
    if data[:8] != b'\x89PNG\r\n\x1a\n':
        raise SystemExit('banner is not a PNG: ' + banner)
    w = int.from_bytes(data[16:20], 'big')
    h = int.from_bytes(data[20:24], 'big')
    if (w, h) != (1280, 720):
        raise SystemExit('banner must be 1280x720, this one is %dx%d' % (w, h))

    seen = False
    with zipfile.ZipFile(src) as zin, zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED) as zout:
        for it in zin.infolist():
            if it.filename.startswith('META-INF/'):
                continue
            if it.filename == TARGET:
                seen = True
                blob = data
            else:
                blob = zin.read(it.filename)
            zi = zipfile.ZipInfo(it.filename, date_time=it.date_time)
            zi.external_attr = it.external_attr
            zi.compress_type = zipfile.ZIP_STORED if it.filename == 'resources.arsc' else zipfile.ZIP_DEFLATED
            zout.writestr(zi, blob)
    if not seen:
        raise SystemExit('no %s in %s' % (TARGET, src))
    print('banner %dx%d written into %s (%d bytes)' % (w, h, dst, os.path.getsize(dst)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
