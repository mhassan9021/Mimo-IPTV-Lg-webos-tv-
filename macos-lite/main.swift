/* Mimo IPTV, the small macOS shell: one window, WKWebView, the app's own files.
   No Electron, no bundled Chromium, no mushaf: Quran pages come from the
   quran-data tag over the network, the same way the hosted copy does. */
import Cocoa
import WebKit

final class AppDelegate: NSObject, NSApplicationDelegate, NSWindowDelegate {
    var window: NSWindow!
    var web: WKWebView!

    func applicationDidFinishLaunching(_ note: Notification) {
        let version = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? ""

        let cfg = WKWebViewConfiguration()
        cfg.mediaTypesRequiringUserActionForPlayback = []
        cfg.preferences.setValue(false, forKey: "developerExtrasEnabled")
        cfg.suppressesIncrementalRendering = false

        web = WKWebView(frame: .zero, configuration: cfg)
        web.translatesAutoresizingMaskIntoConstraints = false

        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1440, height: 900),
                          styleMask: [.titled, .closable, .miniaturizable, .resizable],
                          backing: .buffered, defer: false)
        window.title = "Mimo IPTV " + version
        window.minSize = NSSize(width: 960, height: 600)
        window.backgroundColor = NSColor(calibratedRed: 12.0/255.0, green: 13.0/255.0, blue: 18.0/255.0, alpha: 1.0)
        window.contentView = web
        window.delegate = self
        /* the frame comes back where it was left; first run gets a sensible size */
        window.setFrameAutosaveName("MimoMainWindow")
        if window.frame.width < 900 || window.frame.height < 560 {
            window.setContentSize(NSSize(width: 1440, height: 900))
        }
        window.center()
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)

        buildMenu()

        if let res = Bundle.main.resourceURL {
            let appDir = res.appendingPathComponent("app")
            let index = appDir.appendingPathComponent("index.html")
            web.loadFileURL(index, allowingReadAccessTo: appDir)
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { return true }

    @objc func reload(_ sender: Any?) { web.reload() }

    private func buildMenu() {
        let main = NSMenu()

        let appItem = NSMenuItem()
        main.addItem(appItem)
        let appMenu = NSMenu()
        appItem.submenu = appMenu
        appMenu.addItem(withTitle: "About Mimo IPTV", action: #selector(NSApplication.orderFrontStandardAboutPanel(_:)), keyEquivalent: "")
        appMenu.addItem(NSMenuItem.separator())
        appMenu.addItem(withTitle: "Hide Mimo IPTV", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
        appMenu.addItem(NSMenuItem.separator())
        appMenu.addItem(withTitle: "Quit Mimo IPTV", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")

        let viewItem = NSMenuItem()
        main.addItem(viewItem)
        let viewMenu = NSMenu(title: "View")
        viewItem.submenu = viewMenu
        let r = NSMenuItem(title: "Reload", action: #selector(reload(_:)), keyEquivalent: "r")
        r.target = self
        viewMenu.addItem(r)
        viewMenu.addItem(NSMenuItem.separator())
        viewMenu.addItem(withTitle: "Enter Full Screen", action: #selector(NSWindow.toggleFullScreen(_:)), keyEquivalent: "f")
        let fs = viewMenu.items.last
        fs?.keyEquivalentModifierMask = [.command, .control]

        let winItem = NSMenuItem()
        main.addItem(winItem)
        let winMenu = NSMenu(title: "Window")
        winItem.submenu = winMenu
        winMenu.addItem(withTitle: "Minimize", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
        winMenu.addItem(withTitle: "Zoom", action: #selector(NSWindow.performZoom(_:)), keyEquivalent: "")

        NSApp.mainMenu = main
    }
}

let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.setActivationPolicy(.regular)
app.run()
