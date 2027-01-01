using System.Reflection;
using System.Runtime.InteropServices;
using System.Text.Json;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace Pero;

static class Program
{
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr hWnd);
    [DllImport("user32.dll")] static extern bool ShowWindowAsync(IntPtr hWnd, int cmd);
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr hWnd);

    [STAThread]
    static void Main()
    {
        ApplicationConfiguration.Initialize();
#if VERIFY
        using var mutex = new Mutex(true, @"Local\PeroStudio-Writer-Verify-B11571", out bool first);
#else
        using var mutex = new Mutex(true, @"Local\PeroStudio-Writer-B11571", out bool first);
#endif
        if (!first)
        {
            var id = Environment.ProcessId;
            foreach (var p in System.Diagnostics.Process.GetProcessesByName(System.Diagnostics.Process.GetCurrentProcess().ProcessName))
                if (p.Id != id && p.MainWindowHandle != IntPtr.Zero)
                {
                    if (IsIconic(p.MainWindowHandle)) ShowWindowAsync(p.MainWindowHandle,9);
                    SetForegroundWindow(p.MainWindowHandle);
                    break;
                }
            return;
        }
        Application.Run(new EditorWindow());
    }
}

sealed class EditorWindow : Form
{
    const string Home = "https://perostudio.local/index.html";
    readonly WebView2 web = new() { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.FromArgb(25,21,51) };
    readonly string folder = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"PeroStudio");
    bool loaded, closing, safe, full;
    FormWindowState previous;
    Rectangle before;
    Task backupTask = Task.CompletedTask;
    [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr hwnd,int attr,ref int value,int size);

    public EditorWindow()
    {
        Text = "Pero Studio";
        BackColor = web.DefaultBackgroundColor;
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition = FormStartPosition.CenterScreen;
        MinimumSize = new Size(640, 450);
        Width = 1440; Height = 920;
        WindowState = FormWindowState.Maximized;
        Controls.Add(web);
        FormClosing += ClosingEditor;
        Shown += Start;
#if VERIFY
        folder = Path.Combine(AppContext.BaseDirectory, "CheckProfile");
        WindowState = FormWindowState.Normal;
        ShowInTaskbar = false;
        StartPosition = FormStartPosition.Manual;
        Location = new Point(-3500,-3500);
#endif
    }

    async void Start(object? sender, EventArgs args)
    {
        try
        {
            int dark = 1, caption = 0x321D26;
            DwmSetWindowAttribute(Handle,20,ref dark,4);
            DwmSetWindowAttribute(Handle,35,ref caption,4);
            var env = await CoreWebView2Environment.CreateAsync(null,Path.Combine(folder,"Profile"));
            await web.EnsureCoreWebView2Async(env);
            var core = web.CoreWebView2;
#if VERIFY
            core.IsMuted = true;
#endif
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.IsZoomControlEnabled = false;
            core.Settings.AreBrowserAcceleratorKeysEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.IsSwipeNavigationEnabled = false;
            core.Settings.IsPinchZoomEnabled = false;
            core.NavigationStarting += (_,e) => { if (e.Uri != Home) e.Cancel=true; };
            core.NewWindowRequested += (_,e) => e.Handled=true;
            core.DocumentTitleChanged += (_,_) => Text = core.DocumentTitle;
            core.AddWebResourceRequestedFilter("https://perostudio.local/*",CoreWebView2WebResourceContext.All);
            core.WebResourceRequested += (_,e) => {
                if (e.Request.Uri==Home)
                    e.Response = env.CreateWebResourceResponse(Assembly.GetExecutingAssembly().GetManifestResourceStream("Index"),200,"OK","Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store");
                else e.Response = env.CreateWebResourceResponse(null,404,"Not found","");
            };
            core.DownloadStarting += SaveAs;
            core.WebMessageReceived += Message;
            core.Navigate(Home);
        }
        catch(Exception ex)
        {
#if VERIFY
            File.WriteAllText(Path.Combine(AppContext.BaseDirectory,"failed.txt"),ex.ToString());
#else
            MessageBox.Show("Could not open the editor. Check your Microsoft Edge WebView2 installation.\n\n"+ex.Message,"Pero Studio");
#endif
            Close();
        }
    }
    void SaveAs(object? sender,CoreWebView2DownloadStartingEventArgs e)
    {
        var deferral=e.GetDeferral();
        BeginInvoke(() => {
            try
            {
                e.Handled=true;
                var name=Path.GetFileName(e.ResultFilePath);
                var ext=Path.GetExtension(name);
                using var dialog = new SaveFileDialog {FileName=name, DefaultExt=ext.TrimStart('.'), Filter=$"File {ext}|*{ext}|All files|*.*", OverwritePrompt=true};
                if(dialog.ShowDialog(this)==DialogResult.OK) e.ResultFilePath=dialog.FileName;
                else e.Cancel=true;
            }
            finally { deferral.Complete(); }
        });
    }
    void ScreenMode(bool value)
    {
        if(value==full)return;
        full=value;
        if(full)
        {
            previous=WindowState;
            before=previous==FormWindowState.Normal ? Bounds : RestoreBounds;
            Rectangle area=Screen.FromControl(this).Bounds;
            WindowState=FormWindowState.Normal;
            FormBorderStyle=FormBorderStyle.None;
            Bounds=area;
        }
        else
        {
            FormBorderStyle=FormBorderStyle.Sizable;
            Bounds=before;
            WindowState=previous;
        }
    }
    void Message(object? sender,CoreWebView2WebMessageReceivedEventArgs e)
    {
        if(e.Source!=Home)return;
        using var msg=JsonDocument.Parse(e.WebMessageAsJson);
        var data=msg.RootElement;
        switch(data.GetProperty("type").GetString())
        {
            case "backup":
                if(Guid.TryParse(data.GetProperty("id").GetString(),out var id))
                    backupTask=Backup(backupTask,id,data.GetProperty("data").GetString()!);
                break;
            case "reveal":
                if(Guid.TryParse(data.GetProperty("id").GetString(),out var bookId))
                    Reveal(bookId);
                break;
            case "screen": ScreenMode(!full);break;
            case "exitScreen": ScreenMode(false);break;
            case "ready":
                loaded=true;
#if VERIFY
                Verify();
#endif
                break;
        }
    }
    async void Reveal(Guid id)
    {
        await backupTask;
        string file=Path.Combine(folder,"Books",id+".pero");
        if(File.Exists(file))
        {
            var start=new System.Diagnostics.ProcessStartInfo("explorer.exe");
            start.Arguments="/select,\""+file+"\"";
            System.Diagnostics.Process.Start(start);
        }
        else web.CoreWebView2.PostWebMessageAsString("backupError");
    }
    async Task Backup(Task last,Guid id,string contents)
    {
        await last;
        try
        {
            await Task.Run(() => {
                var dir=Path.Combine(folder,"Books");
                Directory.CreateDirectory(dir);
                string target=Path.Combine(dir,id+".pero");
                string staging=target+".tmp";
                if(File.Exists(target)&&File.GetLastWriteTime(target).Date<DateTime.Today)
                {
                    string archive=Path.Combine(dir,"History",id.ToString());
                    Directory.CreateDirectory(archive);
                    string date=File.GetLastWriteTime(target).ToString("yyyy-MM-dd");
                    string copy=Path.Combine(archive,date+".pero");
                    if(!File.Exists(copy))File.Copy(target,copy);
                }
                File.WriteAllText(staging,contents);
                File.Move(staging,target,true);
            });
        }
        catch {if(!IsDisposed) web.CoreWebView2.PostWebMessageAsString("backupError");}
    }
    async void ClosingEditor(object? sender,FormClosingEventArgs e)
    {
        if(!loaded||safe)return;
        e.Cancel=true;
        if(closing)return;
        closing=true;
        try
        {
            bool ok=false;
            try
            {
                // Script execution returns before promises settle, so use a separate completion flag.
                await web.ExecuteScriptAsync("window.closeStatus=0;window.peroSave().then(ok=>window.closeStatus=ok?1:2)");
                for(int i=0;i<200;i++)
                {
                    await Task.Delay(25);
                    string result=await web.ExecuteScriptAsync("window.closeStatus");
                    if(result=="0")continue;
                    ok=result=="1";break;
                }
                await backupTask;
            }
            catch { ok=false; }
            if(!ok && MessageBox.Show(this,"Your latest changes may be unsaved. Close Pero Studio anyway?","Pero Studio",MessageBoxButtons.YesNo,MessageBoxIcon.Warning,MessageBoxDefaultButton.Button2)!=DialogResult.Yes)return;
            safe=true;
            BeginInvoke(Close);
        }
        finally {closing=false;}
    }
#if VERIFY
    bool verifying;
    async void Verify()
    {
        var root=AppContext.BaseDirectory;
        try
        {
            if(!verifying)
            {
                verifying=true;
                await Task.Delay(750);
                await using(var stream=File.Create(Path.Combine(root,"preview.png")))
                    await web.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,stream);
                await web.ExecuteScriptAsync("document.querySelector('#guide[open] [data-tour=skip]')?.click();document.querySelector('#listen').click()");
                string playback = "";
                for (int i = 0; i < 50; i++)
                {
                    await Task.Delay(100);
                    playback = await web.ExecuteScriptAsync("document.querySelector('#player').dataset.state==='playing'");
                    if(playback=="true")break;
                }
                File.WriteAllText(Path.Combine(root,"music.txt"), playback);
                await web.ExecuteScriptAsync("document.querySelector('#guide[open] [data-tour=skip]')?.click();document.querySelector('#listen').click()");
                await web.ExecuteScriptAsync("document.querySelector('.tiptap').focus();document.execCommand('insertText',false,'Test passage ');");
                await Task.Delay(900);
                await backupTask;
                web.CoreWebView2.Reload();
            }
            else
            {
                string result=await web.ExecuteScriptAsync("document.querySelector('.tiptap').innerText.includes('Test passage ')");
                File.WriteAllText(Path.Combine(root,"result.txt"),result);
                Close();
            }
        }
        catch(Exception ex){ File.WriteAllText(Path.Combine(root,"failed.txt"),ex.ToString()); Close(); }
    }
#endif
}
