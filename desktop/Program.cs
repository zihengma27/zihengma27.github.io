using System.ComponentModel;
using System.Diagnostics;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace MathAtlas;

internal static class Program
{
    [STAThread]
    private static void Main()
    {
        ApplicationConfiguration.Initialize();
        Application.Run(new AtlasWindow());
    }
}

internal sealed class AtlasWindow : Form
{
    private const string AppHost = "math-atlas.invalid";
    private const string AppOrigin = "https://" + AppHost;
    private const string RuntimeDownload = "https://developer.microsoft.com/microsoft-edge/webview2/#download";
    private static readonly Color OpeningColor = Color.FromArgb(19, 29, 39);

    private readonly WebView2 _view = new()
    {
        Dock = DockStyle.Fill,
        DefaultBackgroundColor = OpeningColor,
    };

    private readonly AtlasResources _resources = new();

    public AtlasWindow()
    {
        Text = "mak · 数学图鉴";
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = OpeningColor;
        if (Environment.ProcessPath is { } executable)
            Icon = Icon.ExtractAssociatedIcon(executable);
        Controls.Add(_view);
    }

    protected override void OnLoad(EventArgs e)
    {
        var workArea = Screen.FromControl(this).WorkingArea;
        float scale = DeviceDpi / 96f;
        ClientSize = new Size((int)Math.Min(1180 * scale, workArea.Width * .89),
            (int)Math.Min(820 * scale, workArea.Height * .85));
        MinimumSize = new Size(Math.Min((int)(390 * scale), ClientSize.Width),
            Math.Min((int)(460 * scale), ClientSize.Height));
        CenterToScreen();
        base.OnLoad(e);
    }

    protected override async void OnShown(EventArgs e)
    {
        base.OnShown(e);
        try
        {
            string profile = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "mak", "WebView2");
            var environment = await CoreWebView2Environment.CreateAsync(userDataFolder: profile);
            if (IsDisposed)
                return;

            await _view.EnsureCoreWebView2Async(environment);
            if (IsDisposed)
                return;

            var browser = _view.CoreWebView2;
            browser.Settings.AreHostObjectsAllowed = false;
            browser.Settings.IsWebMessageEnabled = false;
            browser.AddWebResourceRequestedFilter(AppOrigin + "/*", CoreWebView2WebResourceContext.All,
                CoreWebView2WebResourceRequestSourceKinds.All);
            browser.WebResourceRequested += ServePage;
            browser.NavigationStarting += OnNavigationStarting;
            browser.NewWindowRequested += OnNewWindowRequested;
            browser.Navigate(AppOrigin + "/");
        }
        catch (WebView2RuntimeNotFoundException) when (!IsDisposed)
        {
            var choice = MessageBox.Show(this, "此电脑需要安装 Microsoft Edge WebView2 Runtime。打开微软下载页？",
                Text, MessageBoxButtons.YesNo, MessageBoxIcon.Information);
            if (choice == DialogResult.Yes)
                OpenExternal(RuntimeDownload);
            Close();
        }
        catch (Exception error)
        {
            if (IsDisposed)
                return;
            MessageBox.Show(this, $"无法启动 mak。\n\n{error.Message}", Text,
                MessageBoxButtons.OK, MessageBoxIcon.Error);
            Close();
        }
    }

    private void ServePage(object? sender, CoreWebView2WebResourceRequestedEventArgs e)
    {
        var environment = _view.CoreWebView2.Environment;
        if (IsAtlasUri(e.Request.Uri) && _resources.Open(new Uri(e.Request.Uri)) is { } file)
        {
            e.Response = environment.CreateWebResourceResponse(file.Content, 200, "OK",
                $"Content-Type: {file.MimeType}\r\nX-Content-Type-Options: nosniff");
            return;
        }

        e.Response = environment.CreateWebResourceResponse(Stream.Null, 404, "Not Found", "");
    }

    private void OnNavigationStarting(object? sender, CoreWebView2NavigationStartingEventArgs e)
    {
        if (IsAtlasUri(e.Uri))
            return;

        e.Cancel = true;
        if (e.IsUserInitiated)
            OpenExternal(e.Uri);
    }

    private void OnNewWindowRequested(object? sender, CoreWebView2NewWindowRequestedEventArgs e)
    {
        e.Handled = true;
        if (!e.IsUserInitiated)
            return;

        if (IsAtlasUri(e.Uri))
        {
            _view.CoreWebView2.Navigate(e.Uri);
            return;
        }
        OpenExternal(e.Uri);
    }

    private static bool IsAtlasUri(string address) =>
        Uri.TryCreate(address, UriKind.Absolute, out var uri) && uri.Scheme == Uri.UriSchemeHttps &&
        uri.Host.Equals(AppHost, StringComparison.OrdinalIgnoreCase) && uri.IsDefaultPort && uri.UserInfo.Length == 0;

    private void OpenExternal(string address)
    {
        if (!Uri.TryCreate(address, UriKind.Absolute, out var uri) || uri.Scheme != Uri.UriSchemeHttps)
            return;

        try
        {
            Process.Start(new ProcessStartInfo(uri.AbsoluteUri) { UseShellExecute = true });
        }
        catch (Win32Exception)
        {
            MessageBox.Show(this, $"无法打开默认浏览器。\n\n{uri.AbsoluteUri}", Text,
                MessageBoxButtons.OK, MessageBoxIcon.Information);
        }
    }
}
