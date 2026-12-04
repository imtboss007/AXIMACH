#!/usr/bin/env python3
import json
import struct
import sys
import zlib
from pathlib import Path

path = Path(sys.argv[1])
data = path.read_bytes()
if not data.startswith(b"\x89PNG\r\n\x1a\n"):
    raise SystemExit("ANDROID SCREENSHOT CHECK FAILED: invalid PNG signature")

offset = 8
width = height = bit_depth = color_type = interlace = None
idat = bytearray()
while offset + 12 <= len(data):
    length = struct.unpack(">I", data[offset:offset + 4])[0]
    kind = data[offset + 4:offset + 8]
    chunk = data[offset + 8:offset + 8 + length]
    if kind == b"IHDR":
        width, height, bit_depth, color_type, compression, filtering, interlace = struct.unpack(">IIBBBBB", chunk)
    elif kind == b"IDAT":
        idat.extend(chunk)
    elif kind == b"IEND":
        break
    offset += length + 12

channels_by_type = {2: 3, 6: 4}
if bit_depth != 8 or color_type not in channels_by_type or interlace != 0:
    raise SystemExit(f"ANDROID SCREENSHOT CHECK FAILED: unsupported PNG layout (bit_depth={bit_depth}, color_type={color_type}, interlace={interlace})")

channels = channels_by_type[color_type]
stride = width * channels
raw = zlib.decompress(bytes(idat))
if len(raw) < height * (stride + 1):
    raise SystemExit("ANDROID SCREENSHOT CHECK FAILED: PNG pixel data is truncated")

def paeth(a, b, c):
    p = a + b - c
    pa, pb, pc = abs(p-a), abs(p-b), abs(p-c)
    return a if pa <= pb and pa <= pc else (b if pb <= pc else c)

sample_step = max(4, width // 150)
y_start = min(80, height // 10)
y_end = max(y_start + 1, height - min(100, height // 12))
previous = bytearray(stride)
white = 0
samples = 0
colors = {}
for y in range(height):
    begin = y * (stride + 1)
    filter_type = raw[begin]
    scan = bytearray(raw[begin + 1:begin + 1 + stride])
    if filter_type == 1:
        for i in range(stride):
            scan[i] = (scan[i] + (scan[i-channels] if i >= channels else 0)) & 255
    elif filter_type == 2:
        for i in range(stride):
            scan[i] = (scan[i] + previous[i]) & 255
    elif filter_type == 3:
        for i in range(stride):
            left = scan[i-channels] if i >= channels else 0
            scan[i] = (scan[i] + ((left + previous[i]) // 2)) & 255
    elif filter_type == 4:
        for i in range(stride):
            left = scan[i-channels] if i >= channels else 0
            up = previous[i]
            upper_left = previous[i-channels] if i >= channels else 0
            scan[i] = (scan[i] + paeth(left, up, upper_left)) & 255
    elif filter_type != 0:
        raise SystemExit(f"ANDROID SCREENSHOT CHECK FAILED: unknown PNG filter {filter_type}")

    if y_start <= y < y_end:
        for x in range(0, width, sample_step):
            i = x * channels
            red, green, blue = scan[i], scan[i+1], scan[i+2]
            key = (red >> 4, green >> 4, blue >> 4)
            colors[key] = colors.get(key, 0) + 1
            samples += 1
            if red >= 246 and green >= 246 and blue >= 246:
                white += 1
    previous = scan

white_fraction = white / max(samples, 1)
dominant_fraction = max(colors.values(), default=0) / max(samples, 1)
unique_colors = len(colors)
report = {
    "image": str(path),
    "width": width,
    "height": height,
    "sampled_content_pixels": samples,
    "near_white_fraction": round(white_fraction, 5),
    "dominant_color_fraction": round(dominant_fraction, 5),
    "quantized_unique_colors": unique_colors,
}
print(json.dumps(report, indent=2))
if (white_fraction > 0.995 and unique_colors <= 16) or (dominant_fraction > 0.998 and unique_colors <= 8):
    raise SystemExit("ANDROID SCREENSHOT CHECK FAILED: app viewport is effectively blank/uniform.")
print("PASS: Android screenshot contains visible non-uniform app content.")