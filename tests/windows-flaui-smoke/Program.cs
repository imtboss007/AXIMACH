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
    AutomationElement? mainWindow = null;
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

    var names = mainWindow.FindAllDescendants()
        .Select(element => element.Name ?? "")
        .Where(name => !string.IsNullOrWhiteSpace(name))
        .Distinct(StringComparer.OrdinalIgnoreCase)
        .ToArray();

    Console.WriteLine($"FlaUI found {names.Length} named desktop UI elements.");
    foreach (var name in names.Take(40))
        Console.WriteLine($"UIA3: {name}");

    var requiredMarkers = new[] { "AXIMACH WORKSPACE", "Load full demo", "Open navigation menu" };
    if (!names.Any(name => requiredMarkers.Any(marker => name.Contains(marker, StringComparison.OrdinalIgnoreCase))))
        throw new InvalidOperationException("The installed executable opened a window, but FlaUI could not find the expected AXIMACH workspace/accessibility controls.");

    Console.WriteLine("PASS: FlaUI independently launched the installed AXIMACH EXE and verified its visible desktop workspace controls.");
    return 0;
}
finally
{
    if (!application.HasExited)
        application.Close();
    try { if (File.Exists(isolatedData)) File.Delete(isolatedData); } catch { }
}
