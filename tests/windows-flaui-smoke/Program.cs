using System.Diagnostics;
using FlaUI.Core;
using FlaUI.Core.AutomationElements;
using FlaUI.UIA3;

if (args.Length != 1 || !File.Exists(args[0]))
{
    Console.Error.WriteLine("Usage: Aximach.WindowsSmoke.exe <installed-AXIMACH-exe>");
    return 2;
}

var executable = Path.GetFullPath(args[0]);
var isolatedData = Path.Combine(Path.GetTempPath(), $"AXIMACH-FlaUI-{Guid.NewGuid():N}.json");
Environment.SetEnvironmentVariable("AXIMACH_DATA_FILE", isolatedData);
Environment.SetEnvironmentVariable("AXIMACH_SMOKE_TEST", null);
Environment.SetEnvironmentVariable("AXIMACH_SMOKE_LOG", null);

using var application = Application.Launch(new ProcessStartInfo
{
    FileName = executable,
    WorkingDirectory = Path.GetDirectoryName(executable)!,
    UseShellExecute = false
});
using var automation = new UIA3Automation();

try
{
    Window? mainWindow = null;
    var deadline = DateTime.UtcNow.AddSeconds(35);
    while (DateTime.UtcNow < deadline)
    {
        if (application.HasExited)
            throw new InvalidOperationException($"Installed AXIMACH exited early with code {application.ExitCode}.");

        try { mainWindow = application.GetMainWindow(automation); }
        catch { /* Wait for Electron to publish its top-level window. */ }

        if (mainWindow is not null && mainWindow.BoundingRectangle.Width > 0 && mainWindow.BoundingRectangle.Height > 0)
            break;

        mainWindow = null;
        Thread.Sleep(500);
    }

    if (mainWindow is null)
        throw new TimeoutException("FlaUI could not find a visible AXIMACH desktop window within 35 seconds.");

    var title = mainWindow.Title ?? "";
    Console.WriteLine($"FlaUI UIA3 window: {title}");
    if (!title.Contains("AXIMACH", StringComparison.OrdinalIgnoreCase))
        throw new InvalidOperationException($"Unexpected desktop window title: '{title}'.");

    var bounds = mainWindow.BoundingRectangle;
    if (bounds.Width < 640 || bounds.Height < 480)
        throw new InvalidOperationException($"The installed AXIMACH window is not at a usable desktop size: {bounds.Width}x{bounds.Height}.");

    // Electron exposes the native window/menu through Windows UI Automation;
    // its Chromium React controls are not in the UIA tree. The preceding
    // packaged-app watchdog separately verifies renderer mount and data I/O.
    var nativeNames = mainWindow.FindAllDescendants()
        .Select(element => element.Name ?? "")
        .Where(name => !string.IsNullOrWhiteSpace(name))
        .Distinct(StringComparer.OrdinalIgnoreCase)
        .ToArray();

    Thread.Sleep(2500);
    if (application.HasExited)
        throw new InvalidOperationException($"The installed AXIMACH window exited during the desktop stability check (code {application.ExitCode}).");

    Console.WriteLine($"FlaUI found visible desktop window '{title}' at {bounds.Width}x{bounds.Height}.");
    Console.WriteLine($"FlaUI inspected {nativeNames.Length} native UI Automation elements.");
    foreach (var name in nativeNames.Take(20))
        Console.WriteLine($"UIA3: {name}");

    Console.WriteLine("PASS: FlaUI independently installed-app launch check verified the AXIMACH desktop window, usable bounds and stable running process.");
    return 0;
}
finally
{
    if (!application.HasExited)
        application.Close();
    try { if (File.Exists(isolatedData)) File.Delete(isolatedData); } catch { }
}
