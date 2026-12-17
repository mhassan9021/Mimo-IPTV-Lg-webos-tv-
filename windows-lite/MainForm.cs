using System;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace MimoLite
{
    /* Mimo IPTV, the small Windows shell: one window, the app's own pages, and
       the WebView2 runtime that Windows already carries. Nothing else. */
    internal sealed class MainForm : Form
    {
        private const string AppName = "Mimo IPTV";
        private const string VirtualHost = "mimo.local";

        private readonly WebView2 _web = new WebView2();
        private bool _full;
        private FormWindowState _stateBeforeFull = FormWindowState.Maximized;
        private Rectangle _boundsBeforeFull;

        [DllImport("kernel32", CharSet = CharSet.Unicode, SetLastError = true)]
        private static extern bool SetDllDirectory(string path);

        internal static string Root
        {
            get { return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "MimoIPTV"); }
        }
        private static string WebDir { get { return Path.Combine(Root, "web"); } }
        private static string LoaderDir { get { return Path.Combine(Root, "loader"); } }
        private static string DataDir { get { return Path.Combine(Root, "browser"); } }
        private static string StateFile { get { return Path.Combine(Root, "window.txt"); } }
        private static string Version
        {
            get
            {
                try { return Assembly.GetExecutingAssembly().GetName().Version.ToString(); }
                catch { return "0"; }
            }
        }

        public MainForm()
        {
            Text = AppName + " " + Version.Split('.')[0] + "." + Version.Split('.')[1] + "." + Version.Split('.')[2];
            BackColor = Color.FromArgb(12, 13, 18);
            MinimumSize = new Size(960, 600);
            StartPosition = FormStartPosition.Manual;
            try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }
            _web.Dock = DockStyle.Fill;
            _web.DefaultBackgroundColor = Color.FromArgb(12, 13, 18);
            Controls.Add(_web);
            RestoreWindow();
        }

        protected override async void OnLoad(EventArgs e)
        {
            base.OnLoad(e);
            try
            {
                string web = ExtractPayload();
                var options = new CoreWebView2EnvironmentOptions(
                    "--disable-web-security --allow-running-insecure-content --autoplay-policy=no-user-gesture-required");
                var env = await CoreWebView2Environment.CreateAsync(null, DataDir, options);
                await _web.EnsureCoreWebView2Async(env);
                var s = _web.CoreWebView2.Settings;
                s.AreDefaultContextMenusEnabled = false;
                s.AreDevToolsEnabled = false;
                s.IsStatusBarEnabled = false;
                s.IsZoomControlEnabled = false;
                s.AreBrowserAcceleratorKeysEnabled = false;
                s.IsBuiltInErrorPageEnabled = false;
                _web.CoreWebView2.SetVirtualHostNameToFolderMapping(VirtualHost, web, CoreWebView2HostResourceAccessKind.Allow);
                _web.CoreWebView2.WebMessageReceived += OnMessage;
                _web.CoreWebView2.NavigationCompleted += OnNav;
                /* 0.9.252: the app's Full button and its Fullscreen key go through the
                   browser's Fullscreen API. WebView2 reports that to the host through
                   ContainsFullScreenElement, and a host that does not listen leaves the
                   window exactly as it was, which is what "fullscreen does nothing"
                   looked like. The shell only reacts; it never blocks the request. */
                _web.CoreWebView2.ContainsFullScreenElementChanged += OnFullScreenElementChanged;
                _web.CoreWebView2.Navigate("https://" + VirtualHost + "/index.html?shell=winlite&v=" + Version);
            }
            catch (WebView2RuntimeNotFoundException)
            {
                MessageBox.Show(
                    "Mimo needs the Microsoft Edge WebView2 Runtime.\r\n\r\nIt is already on Windows 11 and on almost every Windows 10 machine. If this one does not have it, you have two ways in:\r\n\r\n1. Install it once from Microsoft, then open Mimo again:\r\nhttps://go.microsoft.com/fwlink/p/?LinkId=2124703\r\n\r\n2. Or download mimo-iptv-windows-64bit.exe from the same release page. It carries everything inside and needs nothing installed.",
                    AppName, MessageBoxButtons.OK, MessageBoxIcon.Warning);
                Close();
            }
            catch (Exception ex)
            {
                MessageBox.Show("Mimo could not start its window.\r\n\r\n" + ex.Message, AppName, MessageBoxButtons.OK, MessageBoxIcon.Error);
                Close();
            }
        }

        private async void OnNav(object sender, CoreWebView2NavigationCompletedEventArgs e)
        {
            try
            {
                await _web.CoreWebView2.ExecuteScriptAsync(@"
(function(){
  if(window.__mimoShellKeys)return; window.__mimoShellKeys=1;
  window.addEventListener('keydown',function(e){
    var k=e.key;
    if(k==='F5'||((e.ctrlKey||e.metaKey)&&(k==='r'||k==='R'))){e.preventDefault();e.stopPropagation();location.reload();return;}
    if(k==='F11'){e.preventDefault();e.stopPropagation();window.chrome.webview.postMessage('fullscreen');return;}
    if(k==='Escape'){window.chrome.webview.postMessage('escape');return;}
  },true);
})();");
            }
            catch { }
        }

        private void OnMessage(object sender, CoreWebView2WebMessageReceivedEventArgs e)
        {
            string m;
            try { m = e.TryGetWebMessageAsString(); } catch { return; }
            if (m == "fullscreen") ToggleFull();
            else if (m == "escape" && _full) ToggleFull();
        }

        /* 0.9.252: one place that enters full screen and one that leaves it, whether
           the request came from the page (its Full button, its Fullscreen key) or from
           F11 in this shell. On the way out the window gets back the border and the
           exact state and rectangle it had, so leaving full screen is not a resize. */
        private void OnFullScreenElementChanged(object sender, object e)
        {
            bool on;
            try { on = _web.CoreWebView2.ContainsFullScreenElement; } catch { return; }
            if (on) EnterFull(); else ExitFull();
        }

        private void EnterFull()
        {
            if (_full) return;
            _stateBeforeFull = WindowState;
            _boundsBeforeFull = Bounds;
            FormBorderStyle = FormBorderStyle.None;
            WindowState = FormWindowState.Normal;
            Bounds = Screen.FromControl(this).Bounds;
            _full = true;
        }

        private void ExitFull()
        {
            if (!_full) return;
            FormBorderStyle = FormBorderStyle.Sizable;
            Bounds = _boundsBeforeFull;
            WindowState = _stateBeforeFull;
            _full = false;
        }

        private void ToggleFull()
        {
            if (_full) ExitFull(); else EnterFull();
        }

        protected override bool ProcessCmdKey(ref Message msg, Keys keyData)
        {
            if (keyData == Keys.F5 || keyData == (Keys.Control | Keys.R))
            {
                try { _web.CoreWebView2.Reload(); } catch { }
                return true;
            }
            if (keyData == Keys.F11) { ToggleFull(); return true; }
            if (keyData == Keys.Escape && _full) { ToggleFull(); return true; }
            return base.ProcessCmdKey(ref msg, keyData);
        }

        /* ---- the app's files, unpacked once per version ---- */
        private static string ExtractPayload()
        {
            Directory.CreateDirectory(Root);
            string stamp = Path.Combine(WebDir, ".version");
            string want = Version;
            bool ok = File.Exists(Path.Combine(WebDir, "index.html")) && File.Exists(stamp) && File.ReadAllText(stamp).Trim() == want;
            if (!ok)
            {
                try { if (Directory.Exists(WebDir)) Directory.Delete(WebDir, true); } catch { }
                Directory.CreateDirectory(WebDir);
                using (Stream z = Assembly.GetExecutingAssembly().GetManifestResourceStream("web.zip"))
                {
                    if (z == null) throw new InvalidOperationException("The app's files are missing from this build.");
                    using (var zip = new ZipArchive(z, ZipArchiveMode.Read))
                    {
                        foreach (var entry in zip.Entries)
                        {
                            if (string.IsNullOrEmpty(entry.Name)) continue;
                            string target = Path.Combine(WebDir, entry.FullName.Replace('/', Path.DirectorySeparatorChar));
                            Directory.CreateDirectory(Path.GetDirectoryName(target));
                            entry.ExtractToFile(target, true);
                        }
                    }
                }
                File.WriteAllText(stamp, want);
            }
            Directory.CreateDirectory(LoaderDir);
            string loader = Path.Combine(LoaderDir, "WebView2Loader.dll");
            using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream("WebView2Loader.dll"))
            {
                if (s != null)
                {
                    using (var f = File.Create(loader)) s.CopyTo(f);
                }
            }
            SetDllDirectory(LoaderDir);
            return WebDir;
        }

        /* ---- window size and place, remembered between runs ---- */
        private void RestoreWindow()
        {
            try
            {
                if (File.Exists(StateFile))
                {
                    string[] p = File.ReadAllText(StateFile).Split(',');
                    if (p.Length >= 5)
                    {
                        var r = new Rectangle(int.Parse(p[0]), int.Parse(p[1]), int.Parse(p[2]), int.Parse(p[3]));
                        if (OnScreen(r))
                        {
                            Bounds = r;
                            WindowState = p[4] == "max" ? FormWindowState.Maximized : FormWindowState.Normal;
                            return;
                        }
                    }
                }
            }
            catch { }
            WindowState = FormWindowState.Maximized;
        }

        private static bool OnScreen(Rectangle r)
        {
            if (r.Width < 640 || r.Height < 400) return false;
            foreach (Screen s in Screen.AllScreens)
            {
                var hit = Rectangle.Intersect(s.WorkingArea, r);
                if (hit.Width >= 200 && hit.Height >= 200) return true;
            }
            return false;
        }

        protected override void OnFormClosing(FormClosingEventArgs e)
        {
            try
            {
                var r = _full ? _boundsBeforeFull : (WindowState == FormWindowState.Normal ? Bounds : RestoreBounds);
                string state = _full ? (_stateBeforeFull == FormWindowState.Maximized ? "max" : "normal")
                    : (WindowState == FormWindowState.Maximized ? "max" : "normal");
                Directory.CreateDirectory(Root);
                File.WriteAllText(StateFile, string.Format("{0},{1},{2},{3},{4}", r.X, r.Y, r.Width, r.Height, state));
            }
            catch { }
            base.OnFormClosing(e);
        }
    }
}
