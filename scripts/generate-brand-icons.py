#!/usr/bin/env python3
"""Generate consistent AXIMACH desktop, web and Android application icons."""
from __future__ import annotations
import argparse
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
NAVY = (11, 28, 42, 255)
CYAN = (105, 214, 224, 255)
ICE = (215, 248, 251, 255)
BLUE = (139, 183, 245, 255)

def icon(size: int, adaptive_foreground: bool = False) -> Image.Image:
    scale = 3
    n = size * scale
    image = Image.new("RGBA", (n, n), (0, 0, 0, 0) if adaptive_foreground else NAVY)
    draw = ImageDraw.Draw(image)
    if not adaptive_foreground:
        draw.rounded_rectangle((0, 0, n-1, n-1), radius=int(n*.22), fill=NAVY)
    # Keep the adaptive foreground inside the Android launcher safe zone.
    s = .68 if adaptive_foreground else 1.0
    ox = (1-s)*n/2
    oy = (1-s)*n/2
    def pts(values):
        return [(int(ox+x*s*n/512), int(oy+y*s*n/512)) for x,y in values]
    def width(v): return max(1,int(v*s*n/512))
    if not adaptive_foreground:
        hexagon = pts([(256,35),(446,145),(446,367),(256,477),(66,367),(66,145)])
        draw.line(hexagon+[hexagon[0]], fill=(66,104,121,220), width=width(7), joint="curve")
    draw.polygon(pts([(124,388),(234,118),(252,94),(260,94),(278,118),(187,388)]), fill=CYAN)
    draw.polygon(pts([(242,106),(250,106),(268,118),(388,388),(324,388),(233,118)]), fill=BLUE)
    draw.polygon(pts([(188,282),(321,282),(342,331),(168,331)]), fill=ICE)
    # Precision path node and terminal points.
    cx,cy=pts([(344,120)])[0]
    r=width(25)
    draw.ellipse((cx-r,cy-r,cx+r,cy+r), fill=NAVY, outline=(156,236,240,255), width=width(9))
    r2=width(8)
    draw.ellipse((cx-r2,cy-r2,cx+r2,cy+r2), fill=(241,255,255,255))
    for x,y,col in [(164,390,CYAN),(348,390,BLUE)]:
        cx,cy=pts([(x,y)])[0]; r=width(7)
        draw.ellipse((cx-r,cy-r,cx+r,cy+r),fill=col)
    return image.resize((size,size),Image.Resampling.LANCZOS)

def save_icons(platform: str) -> None:
    assets = ROOT / "assets" / "icons"
    assets.mkdir(parents=True, exist_ok=True)
    full = icon(1024)
    if platform in ("windows", "all"):
        full.save(assets / "aximach.ico", format="ICO",
                  sizes=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)])
        full.save(assets / "aximach-1024.png", format="PNG", optimize=True)
    if platform in ("android", "all"):
        res = ROOT / "android" / "app" / "src" / "main" / "res"
        densities = {"mdpi":48,"hdpi":72,"xhdpi":96,"xxhdpi":144,"xxxhdpi":192}
        for density,size in densities.items():
            folder = res / ("mipmap-" + density)
            folder.mkdir(parents=True,exist_ok=True)
            icon(size).save(folder / "ic_launcher.png", optimize=True)
            icon(size).save(folder / "ic_launcher_round.png", optimize=True)
        nodpi = res / "drawable-nodpi"
        nodpi.mkdir(parents=True,exist_ok=True)
        icon(432,adaptive_foreground=True).save(nodpi / "ic_launcher_foreground.png", optimize=True)
        adaptive = res / "mipmap-anydpi-v26"
        adaptive.mkdir(parents=True,exist_ok=True)
        xml = '''<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@drawable/ic_launcher_foreground"/>
</adaptive-icon>
'''
        (adaptive / "ic_launcher.xml").write_text(xml,encoding="utf-8")
        (adaptive / "ic_launcher_round.xml").write_text(xml,encoding="utf-8")
        values = res / "values"
        values.mkdir(parents=True,exist_ok=True)
        (values / "ic_launcher_background.xml").write_text('''<?xml version="1.0" encoding="utf-8"?>
<resources><color name="ic_launcher_background">#0B1C2A</color></resources>
''',encoding="utf-8")
        manifest = ROOT / "android" / "app" / "src" / "main" / "AndroidManifest.xml"
        if not manifest.exists():
            raise SystemExit("Android manifest missing; run npx cap sync android before generating launcher icons.")
        text = manifest.read_text(encoding="utf-8")
        import re
        if "<application" not in text:
            raise SystemExit("Android manifest has no application element.")
        text = re.sub(r'<application\b([^>]*)>', lambda m:
            '<application'+re.sub(r'\s+android:(?:roundIcon|icon)="[^"]*"','',m.group(1))+
            ' android:icon="@mipmap/ic_launcher" android:roundIcon="@mipmap/ic_launcher_round">',
            text,count=1)
        manifest.write_text(text,encoding="utf-8")

def main() -> None:
    parser=argparse.ArgumentParser()
    parser.add_argument("--platform",choices=["windows","android","all"],required=True)
    args=parser.parse_args()
    public=ROOT/"public"
    public.mkdir(exist_ok=True)
    if args.platform in ("windows","all"):
        save_icons("windows")
    if args.platform in ("android","all"):
        save_icons("android")
    # The PWA and Apple home-screen icon are generated on both build lanes.
    mark=icon(512)
    mark.save(public/"aximach-icon-512.png",optimize=True)
    icon(180).save(public/"apple-touch-icon.png",optimize=True)
    print("AXIMACH precision-manufacturing icons generated for",args.platform)

if __name__=="__main__":
    main()
