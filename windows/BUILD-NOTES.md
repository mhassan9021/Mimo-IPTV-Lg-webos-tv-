# How the Windows files are built

Sizes here are larger than the 0.9.195 files on purpose. The content is the same;
the compression level is not.

## mimo-iptv-windows-64bit.exe and mimo-iptv-windows-32bit.exe

Electron portable builds, 0.9.203.

1. `cd windows && node copy-app.js` copies the web app into `windows/app`.
2. `npx electron-builder --win dir --x64` (or `--ia32`) builds `out/win-unpacked`
   (`out/win-ia32-unpacked`). About 13 seconds.
3. `7za a -t7z -mx=1 out.7z ./out/win-unpacked/*` compresses it. About 38 seconds,
   and that is the whole reason these files are bigger: electron-builder's own
   default level needs more than the two minutes a build command gets on this
   machine, and `-mx=1` fits. The archive is the same file list either way.
4. The portable exe is electron-builder's own SFX stub (the first 118,636 bytes of
   its own `--win portable` output) followed by that archive:
   `cat stub.bin out.7z > mimo-iptv-windows-64bit.exe`.

Checked before upload: the version resource reads 0.9.203 with `rcedit
--get-version-string FileVersion` under wine, and `7za l` lists 73 files
including `resources/app.asar` at 312 MB, so the Quran pages are inside.

## mimo-iptv-windows-64bit-lite.exe

The WebView2 shell in `windows-lite/`, .NET Framework 4.7.2.

1. Copy the packaged app tree (the same file set as the ipk, no page scans) into
   `windows-lite/build-web`.
2. `7za a -tzip -mx=1 ../payload/web.zip ./*` packs it, again at `-mx=1` so all
   three Windows files are built the same way.
3. `dotnet build -c Release` with the .NET 8 SDK; the net472 reference assemblies
   and WebView2 packages come from the NuGet cache, so no network is needed.

Checked before upload: `FileVersion` reads 0.9.203.0 and the embedded
`appinfo.json` reads 0.9.203.

## What was needed on a bare Ubuntu 22.04 box

- wine: `wine64` and `libwine` 6.0.3 debs from the jammy universe pool, extracted
  with `dpkg-deb -x`, with `usr/lib/wine/wineserver` rewritten to exec the
  extracted `wineserver64` (the shipped script hardcodes `/usr/lib/wine`).
  electron-builder needs it only to run `rcedit`.
- .NET 8 SDK at `/tmp/dotnet` for the lite shell.

## 0.9.252: why the two portables and the lite shell would not start

Two separate faults, both in packaging, not in the app.

**The portables.** They were a hand-assembled self-extractor: 118,636 bytes of an
NSIS stub cut from an older `--win portable` output, with a fresh 7z archive
appended. An NSIS stub is compiled against the archive it was built with, so it
cannot unpack a different one. It failed with no message at all, and the same
stub was used for both bitnesses, which is why both files were dead. They are now
built by electron-builder itself:

    npx electron-builder --win portable --x64 --publish never -c.compression=store

`compression=store` is what makes it fit in a build window; the default LZMA pass
on a 557 MB app takes longer than the command is given. The files are bigger for
it (584 MB and 554 MB instead of 398 MB and 392 MB) and they work.

**The lite shell.** `windows-lite/app.manifest` ended with `</Project>` instead of
`</assembly>`, so the embedded manifest was invalid XML and Windows refused to
start the process with "The application has failed to start because its
side-by-side configuration is incorrect". Nothing about assemblies or runtimes was
missing. The manifest parses now; check it before a build with:

    python3 -c "import xml.dom.minidom as m; m.parse('windows-lite/app.manifest')"
