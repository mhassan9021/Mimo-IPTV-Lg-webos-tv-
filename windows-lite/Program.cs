using System;
using System.IO;
using System.Reflection;
using System.Windows.Forms;

namespace MimoLite
{
    internal static class Program
    {
        /* The WebView2 assemblies are carried inside this exe, so the app is one
           file: nothing to install beside it. The handler is registered in the
           type's static constructor, which runs before Main and therefore before
           any WebView2 type is touched. */
        static Program()
        {
            AppDomain.CurrentDomain.AssemblyResolve += Resolve;
        }

        private static Assembly Resolve(object sender, ResolveEventArgs e)
        {
            string name;
            try { name = new AssemblyName(e.Name).Name; } catch { return null; }
            if (name != "Microsoft.Web.WebView2.Core" && name != "Microsoft.Web.WebView2.WinForms") return null;
            using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream(name + ".dll"))
            {
                if (s == null) return null;
                var b = new byte[s.Length];
                s.Read(b, 0, b.Length);
                return Assembly.Load(b);
            }
        }

        [STAThread]
        private static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            try
            {
                Application.Run(new MainForm());
            }
            catch (Exception ex)
            {
                MessageBox.Show(ex.Message, "Mimo IPTV", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }
    }
}
