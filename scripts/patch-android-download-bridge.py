from pathlib import Path
import re

root=Path("android/app/src/main/java")
candidates=list(root.rglob("MainActivity.java")) if root.exists() else []
if len(candidates)!=1:
    raise SystemExit(f"Expected exactly one generated MainActivity.java, found {len(candidates)}")
path=candidates[0]
source=path.read_text(encoding="utf-8")
package=re.search(r"^package\s+[\w.]+\s*;",source,re.M)
if not package:
    raise SystemExit("Generated MainActivity.java has no package declaration.")
imports=[
"import android.app.Activity;",
"import android.print.PrintManager;",
"import android.content.ContentValues;",
"import android.content.Context;",
"import android.net.Uri;",
"import android.os.Build;",
"import android.os.Environment;",
"import android.provider.MediaStore;",
"import android.util.Base64;",
"import android.webkit.JavascriptInterface;",
"import android.webkit.WebView;",
"import android.webkit.WebViewClient;",
"import android.print.PrintAttributes;",
"import android.print.PrintDocumentAdapter;",
"import android.print.PrintAttributes.MediaSize;",
"import android.print.PrintAttributes.Resolution;",
"import android.print.PrintAttributes.Margins;",
"import android.widget.Toast;",
"import java.io.File;",
"import java.io.FileOutputStream;",
"import java.io.OutputStream;",
"import java.io.IOException;",
"import java.nio.charset.StandardCharsets;"
]
for item in imports:
    if item not in source:
        source=source.replace(package.group(0),package.group(0)+"\n"+item,1)

register='getBridge().getWebView().addJavascriptInterface(new AximachDownloadBridge(this), "AXIMACH_DOWNLOAD_BRIDGE");'
if register not in source:
    super_line="super.onCreate(savedInstanceState);"
    if source.count(super_line)!=1:
        raise SystemExit("Expected one super.onCreate(savedInstanceState) call in MainActivity.")
    source=source.replace(super_line,super_line+"\n        "+register,1)

bridge=r'''
/** Native Android Downloads and PrintManager bridge for AXIMACH WebView exports. */
final class AximachDownloadBridge {
    private final Activity activity;
    private Uri pendingUri;
    private OutputStream output;
    private File fallbackFile;
    private String pendingName = "";
    private WebView printWebView;

    AximachDownloadBridge(Activity activity) {
        this.activity = activity;
    }

    @JavascriptInterface
    public synchronized boolean beginDownload(String fileName, String mimeType) {
        try {
            cancelDownload();
            String safeName = sanitize(fileName);
            String safeMime = (mimeType == null || mimeType.trim().isEmpty())
                ? "application/octet-stream" : mimeType.trim();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues values = new ContentValues();
                values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
                values.put(MediaStore.Downloads.MIME_TYPE, safeMime);
                values.put(MediaStore.Downloads.RELATIVE_PATH,
                    Environment.DIRECTORY_DOWNLOADS + "/AXIMACH");
                values.put(MediaStore.Downloads.IS_PENDING, 1);
                pendingUri = activity.getContentResolver().insert(
                    MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                if (pendingUri == null) return false;
                output = activity.getContentResolver().openOutputStream(pendingUri, "w");
            } else {
                File base = activity.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                if (base == null) return false;
                File folder = new File(base, "AXIMACH");
                if (!folder.exists() && !folder.mkdirs()) return false;
                fallbackFile = new File(folder, safeName);
                output = new FileOutputStream(fallbackFile, false);
            }
            if (output == null) {
                removePending();
                return false;
            }
            pendingName = safeName;
            return true;
        } catch (Exception error) {
            cancelDownload();
            return false;
        }
    }

    @JavascriptInterface
    public synchronized boolean appendDownloadChunk(String base64Chunk) {
        try {
            if (output == null || base64Chunk == null) return false;
            byte[] bytes = Base64.decode(base64Chunk, Base64.DEFAULT);
            output.write(bytes);
            return true;
        } catch (Exception error) {
            return false;
        }
    }

    @JavascriptInterface
    public synchronized boolean finishDownload() {
        try {
            if (output == null) return false;
            output.flush();
            output.close();
            output = null;
            if (pendingUri != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues values = new ContentValues();
                values.put(MediaStore.Downloads.IS_PENDING, 0);
                activity.getContentResolver().update(pendingUri, values, null, null);
            } else if (fallbackFile != null) {
                android.content.Intent scan = new android.content.Intent(
                    android.content.Intent.ACTION_MEDIA_SCANNER_SCAN_FILE,
                    Uri.fromFile(fallbackFile));
                activity.sendBroadcast(scan);
            }
            String savedName = pendingName;
            pendingUri = null;
            fallbackFile = null;
            pendingName = "";
            activity.runOnUiThread(() -> Toast.makeText(activity,
                "Saved to Downloads/AXIMACH: " + savedName, Toast.LENGTH_LONG).show());
            return true;
        } catch (Exception error) {
            cancelDownload();
            return false;
        }
    }

    @JavascriptInterface
    public synchronized void cancelDownload() {
        try { if (output != null) output.close(); } catch (Exception ignored) {}
        output = null;
        if (pendingUri != null) {
            try { activity.getContentResolver().delete(pendingUri, null, null); } catch (Exception ignored) {}
        }
        if (fallbackFile != null && fallbackFile.exists()) {
            try { fallbackFile.delete(); } catch (Exception ignored) {}
        }
        pendingUri = null;
        fallbackFile = null;
        pendingName = "";
    }

    @JavascriptInterface
    public boolean printHtml(String htmlBase64, String jobName, String paperSize, String orientation) {
        try {
            byte[] bytes = Base64.decode(htmlBase64, Base64.DEFAULT);
            String html = new String(bytes, StandardCharsets.UTF_8);
            String safeJob = sanitize(jobName == null ? "AXIMACH Route" : jobName);
            String size = paperSize == null ? "A3" : paperSize.toUpperCase();
            boolean landscape = "landscape".equalsIgnoreCase(orientation);
            activity.runOnUiThread(() -> openPrintJob(html, safeJob, size, landscape));
            return true;
        } catch (Exception error) {
            return false;
        }
    }

    private void openPrintJob(String html, String jobName, String paperSize, boolean landscape) {
        try {
            printWebView = new WebView(activity);
            printWebView.getSettings().setJavaScriptEnabled(false);
            printWebView.setWebViewClient(new WebViewClient() {
                @Override
                public void onPageFinished(WebView view, String url) {
                    PrintManager manager = (PrintManager) activity.getSystemService(Context.PRINT_SERVICE);
                    if (manager == null) {
                        Toast.makeText(activity, "Android print service is unavailable.", Toast.LENGTH_LONG).show();
                        return;
                    }
                    PrintDocumentAdapter adapter = view.createPrintDocumentAdapter(jobName);
                    MediaSize media = mediaSize(paperSize);
                    if (landscape) media = media.asLandscape(); else media = media.asPortrait();
                    PrintAttributes attributes = new PrintAttributes.Builder()
                        .setMediaSize(media)
                        .setResolution(new Resolution("aximach", "AXIMACH 300 DPI", 300, 300))
                        .setMinMargins(Margins.NO_MARGINS)
                        .build();
                    manager.print(jobName, adapter, attributes);
                }
            });
            printWebView.loadDataWithBaseURL("https://localhost/", html, "text/html", "UTF-8", null);
        } catch (Exception error) {
            Toast.makeText(activity, "Could not start the Android print job.", Toast.LENGTH_LONG).show();
        }
    }

    private MediaSize mediaSize(String paperSize) {
        switch (paperSize) {
            case "A0": return MediaSize.ISO_A0;
            case "A1": return MediaSize.ISO_A1;
            case "A2": return MediaSize.ISO_A2;
            case "A4": return MediaSize.ISO_A4;
            case "A3":
            default: return MediaSize.ISO_A3;
        }
    }

    private String sanitize(String value) {
        String result = value == null ? "AXIMACH-export" : value.replaceAll("[^A-Za-z0-9._-]", "-");
        while (result.contains("..")) result = result.replace("..", ".");
        if (result.isEmpty()) result = "AXIMACH-export";
        return result.length() > 140 ? result.substring(0, 140) : result;
    }

    private void removePending() {
        try { if (pendingUri != null) activity.getContentResolver().delete(pendingUri, null, null); } catch (Exception ignored) {}
        pendingUri = null;
        try { if (output != null) output.close(); } catch (Exception ignored) {}
        output = null;
    }
}
'''
if "final class AximachDownloadBridge" not in source:
    source=source.rstrip()+"\n\n"+bridge+"\n"
path.write_text(source,encoding="utf-8")
print("Patched",path,"with Android Downloads MediaStore bridge and A-series PrintManager bridge")
