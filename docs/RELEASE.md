# Publishing a release

Every download link people are given comes in one of two shapes:

- `https://github.com/mhassan9021/Mimo-IPTV-Lg-webos-tv-/releases/latest/download/<file>`
  This is a 302 to `releases/download/<newest tag>/<file>`. It only works while
  the newest release carries a file with exactly that name.
- `https://github.com/mhassan9021/Mimo-IPTV-Lg-webos-tv-/releases/download/<tag>/<file>`
  Pinned to one release. It works for as long as that release keeps its assets.

Two things break them, and both happened on 2026-12-19, which is why a Windows
user got a failed download from a link that had worked:

1. **Publishing before the assets are up.** A release created as published is
   "latest" at once. Until its assets finish uploading, every `latest/download`
   URL answers 404. The Windows folder zip is 416 MB and takes about half a
   minute, so the window is not small, and the Fire TV downloader code
   (`releases/latest/download/mimo-iptv-android.apk`) sits in the same window.
2. **Deleting the previous release's assets.** That kills every pinned link
   people already have and leaves the newest release as the only carrier of the
   file names.

So publish with `scripts/publish-release.sh <version> <dist dir> <notes file>`,
which creates the release as a draft, uploads all five assets, publishes it with
make_latest, and then requests each `latest/download` URL to prove they answer.
Never delete an older release's assets: the disk is not ours to save, and a dead
link costs more than an old file.

What to hand a person directly: the pinned URL for the build you want them on,
for example

    https://github.com/mhassan9021/Mimo-IPTV-Lg-webos-tv-/releases/download/v0.9.260/mimo-iptv-windows-64bit-folder.zip

and the install page (`https://mhassan9021.github.io/Mimo-IPTV-Lg-webos-tv-/install.html`)
for anything public, because it follows the newest release by itself.
