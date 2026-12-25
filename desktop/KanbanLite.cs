using System;
using System.Drawing;
using System.IO;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

sealed class KanbanLite : Form
{
    const string Host = "desktop.kanbanlite.invalid";
    const string Start = "https://" + Host + "/index.html";
    readonly WebView2 view = new WebView2();
    readonly string test;
    readonly string profile;

    [STAThread]
    static int Main(string[] args)
    {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        var mode = args.Length == 1 && (args[0] == "--test-write" || args[0] == "--test-read") ? args[0] : null;
        Environment.ExitCode = 1;
        try
        {
            using (var app = new KanbanLite(mode)) Application.Run(app);
        }
        catch (Exception ex)
        {
            Report(ex, mode);
        }
        return Environment.ExitCode;
    }

    static void Report(Exception ex, string mode)
    {
        if (mode != null) File.WriteAllText("desktop-error.txt", ex.ToString());
        else MessageBox.Show("KanbanLite could not start. Check that Microsoft Edge WebView2 Runtime is installed.\n\n" + ex.Message, "KanbanLite", MessageBoxButtons.OK, MessageBoxIcon.Error);
    }

    KanbanLite(string mode)
    {
        test = mode;
        profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "KanbanLite", mode == null ? "Profile" : "TestProfile");
        Text = "KanbanLite";
        Icon = System.Drawing.Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        BackColor = Color.FromArgb(9, 15, 32);
        StartPosition = FormStartPosition.CenterScreen;
        MinimumSize = new Size(640, 480);
        Size = new Size(Math.Min(1440, Screen.PrimaryScreen.WorkingArea.Width),
                        Math.Min(940, Screen.PrimaryScreen.WorkingArea.Height));
        view.Dock = DockStyle.Fill;
        view.DefaultBackgroundColor = BackColor;
        Controls.Add(view);
        Shown += StartView;
    }

    async void StartView(object sender, EventArgs args)
    {
        try
        {
            var env = await CoreWebView2Environment.CreateAsync(null, profile);
            await view.EnsureCoreWebView2Async(env);
            var core = view.CoreWebView2;
            core.SetVirtualHostNameToFolderMapping(Host, Path.Combine(Application.StartupPath, "ui"), CoreWebView2HostResourceAccessKind.Deny);
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.IsZoomControlEnabled = true;
            core.Settings.AreHostObjectsAllowed = false;
            core.NavigationStarting += (s,e) => { e.Cancel = e.Uri != Start; };
            core.NewWindowRequested += (s,e) => {
                e.Handled = true;
                if (e.IsUserInitiated && e.Uri == "https://github.com/Arhaan-Siddiquee/KanbanLite")
                    System.Diagnostics.Process.Start(e.Uri);
            };
            core.NavigationCompleted += Loaded;
            core.Navigate(Start);
        }
        catch (Exception ex) { Report(ex,test); Close(); }
    }

    async void Loaded(object sender, CoreWebView2NavigationCompletedEventArgs e)
    {
        if (e.WebErrorStatus == CoreWebView2WebErrorStatus.OperationCanceled) return;
        try
        {
            if (!e.IsSuccess) throw new Exception(e.WebErrorStatus.ToString());
            if (test == null) { Environment.ExitCode = 0; return; }
            await Until("document.querySelector('.cloudbank') && document.querySelector('.tile') && document.querySelector('.bar')");
            if (test == "--test-write")
            {
                await view.ExecuteScriptAsync("document.querySelector('[aria-label=\"Change atmosphere\"]').click()");
                await Until("document.querySelector('.Day')");
                await view.ExecuteScriptAsync("document.querySelector('.tile').click()");
                await Until("document.querySelector('dialog input[type=checkbox]')");
                await view.ExecuteScriptAsync("document.querySelector('dialog input[type=checkbox]').click()");
                await Task.Delay(300);
                await view.ExecuteScriptAsync("document.querySelector('dialog form button.cream').click()");
            }
            await Until("document.querySelector('.Day') && document.querySelector('.tile').textContent.includes('0/3') && !document.querySelector('dialog')");
            await Task.Delay(1200);
            using (var output = File.Create(test + ".png"))
                await view.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png, output);
            Environment.ExitCode = 0;
            Close();
        }
        catch (Exception ex) { Report(ex,test); Close(); }
    }

    async Task Until(string condition)
    {
        for (int i=0; i<80; i++)
        {
            if (await view.ExecuteScriptAsync("Boolean(" + condition + ")") == "true") return;
            await Task.Delay(200);
        }
        throw new Exception("Failed desktop check " + condition + " " + await view.ExecuteScriptAsync("document.body.innerText.slice(0,500)"));
    }
}
