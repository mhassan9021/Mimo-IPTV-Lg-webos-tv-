# The small Windows shell (WebView2)

One file, about 10 MB, that opens Mimo in the Edge WebView2 runtime Windows
already has, instead of carrying a whole Chromium the way the Electron build
does (355 MB at 0.9.195).

What it is: a .NET Framework 4.7.2 WinForms window with one WebView2 control.
.NET Framework 4.7.2 is part of Windows 10 1803 and later and of Windows 11, and
the WebView2 Runtime is part of Windows 11 and present on almost every Windows
10 machine, so the exe needs nothing installed beside it. If the runtime is
missing the app says so and links to Microsoft's installer instead of failing.

What it does as an app, not a page:
- its own icon, and the window title carries the version
- remembers the window size and place in %LOCALAPPDATA%\MimoIPTV\window.txt,
  maximises on first run, and falls back to maximised if the saved rectangle is
  no longer on any screen
- no browser chrome: no address bar, no status bar, no dev tools, no default
  context menu, no zoom control
- F5 or Ctrl+R reloads, F11 toggles full screen, Esc leaves it
- the app's own files are embedded in the exe and unpacked once per version to
  %LOCALAPPDATA%\MimoIPTV\web, and served from the virtual host https://mimo.local
  so the page gets a real secure origin

What it deliberately does not carry: the mushaf. The Quran pages are read from
the quran-data tag at runtime, exactly as the hosted copy does, which is why the
payload is 9.4 MB of compressed app instead of the 289 MB of scans and print data
the Electron package was shipping. Only quran/cover.png is bundled, because the
Quran landing page draws it from disk.

Build (on Windows, or on Linux with the .NET SDK):

    # 1. payload: the web app, zipped, plus the x64 WebView2 loader and the two
    #    managed WebView2 assemblies, all embedded in the exe
    mkdir -p payload
    (cd .. && zip -q -r -9 windows-lite/payload/web.zip index.html appinfo.json \
        manifest.webmanifest js css fonts assets quran/cover.png)
    cp ~/.nuget/packages/microsoft.web.webview2/*/runtimes/win-x64/native/WebView2Loader.dll payload/
    cp ~/.nuget/packages/microsoft.web.webview2/*/lib/net45/Microsoft.Web.WebView2.Core.dll payload/
    cp ~/.nuget/packages/microsoft.web.webview2/*/lib/net45/Microsoft.Web.WebView2.WinForms.dll payload/

    # 2. build
    dotnet build -c Release

The exe lands in bin/Release/net472/. Bump <Version> in the csproj with the rest
of the release (see VERSION.md at the repo root; this is a sixth place).
