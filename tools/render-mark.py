"""
Derives every shipped size of the site mark from one master.

The mark is `tools/assets/mark-source.png` — the hero shader's wave inside
the picture frame, 512px, transparent outside the frame. It is a stippled
raster, so it is scaled here rather than redrawn: there is no vector version
and there should not be one.

The master itself is not served. At 512px of dither it is 130KB, which is
not a thing to put in a browser tab, and nothing on the site displays the
mark larger than 64px.

    python3 tools/render-mark.py

Writes into public/icons/:

  mark-64.png            the nav, transparent (2x of its 28px box)
  icon-32.png            tab icon, transparent
  icon-192.png           manifest, transparent
  icon-512.png           manifest, transparent
  icon-512-maskable.png  manifest, opaque, inside the 80% safe zone
  apple-icon-180.png     home screen, opaque
"""

import struct
import zlib
from pathlib import Path

SOURCE = Path("tools/assets/mark-source.png")
OUT = Path("public/icons")

# The light page colour. Only the icons that may not be transparent use it:
# iOS composites a touch icon onto black, and a launcher may crop a maskable
# icon to any shape, so both need a ground of their own.
GROUND = (0xF4, 0xF6, 0xF8)


def read_png(path):
    data = path.read_bytes()
    pos, idat, w, h, ct = 8, b"", None, None, None
    while pos < len(data):
        length = struct.unpack(">I", data[pos : pos + 4])[0]
        tag = data[pos + 4 : pos + 8]
        chunk = data[pos + 8 : pos + 8 + length]
        if tag == b"IHDR":
            w, h, _, ct = struct.unpack(">IIBB", chunk[:10])
        elif tag == b"IDAT":
            idat += chunk
        pos += 12 + length
    if ct != 6:
        raise SystemExit(f"{path}: expected 8-bit RGBA, got colour type {ct}")

    raw = zlib.decompress(idat)
    stride = w * 4
    prev = bytearray(stride)
    rows, i = [], 0
    for _ in range(h):
        filt = raw[i]
        i += 1
        line = bytearray(raw[i : i + stride])
        i += stride
        if filt == 1:
            for x in range(4, stride):
                line[x] = (line[x] + line[x - 4]) & 255
        elif filt == 2:
            for x in range(stride):
                line[x] = (line[x] + prev[x]) & 255
        elif filt == 3:
            for x in range(stride):
                left = line[x - 4] if x >= 4 else 0
                line[x] = (line[x] + ((left + prev[x]) >> 1)) & 255
        elif filt == 4:
            for x in range(stride):
                a = line[x - 4] if x >= 4 else 0
                b = prev[x]
                c = prev[x - 4] if x >= 4 else 0
                p = a + b - c
                pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                pred = a if (pa <= pb and pa <= pc) else (b if pb <= pc else c)
                line[x] = (line[x] + pred) & 255
        prev = line
        rows.append(bytes(line))
    return w, h, rows


def write_png(path, size, rows):
    raw = b"".join(b"\x00" + row for row in rows)

    def chunk(tag, payload):
        body = tag + payload
        return (
            struct.pack(">I", len(payload))
            + body
            + struct.pack(">I", zlib.crc32(body) & 0xFFFFFFFF)
        )

    png = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(raw, 9))
        + chunk(b"IEND", b"")
    )
    path.write_bytes(png)
    print(f"  {path}  {size}x{size}  {len(png) // 1024 or 1}KB")


def resample(src, src_size, size, ground=None, pad=0.0):
    """
    Box filter, on premultiplied alpha.

    Averaging straight RGBA would pull the colour of fully transparent
    pixels into the edge — here that is black, and it would leave a dark
    fringe all round the frame at every size below the master.

    `pad` insets the drawing as a fraction of the canvas, for the maskable
    icon's safe zone. `ground` composites onto an opaque colour.
    """
    inner = round(size * (1 - 2 * pad))
    offset = (size - inner) // 2
    scale = src_size / inner
    rows = []

    for y in range(size):
        row = bytearray()
        for x in range(size):
            r = g = b = a = 0.0
            if offset <= x < offset + inner and offset <= y < offset + inner:
                x0, x1 = int((x - offset) * scale), int((x - offset + 1) * scale)
                y0, y1 = int((y - offset) * scale), int((y - offset + 1) * scale)
                x1, y1 = max(x1, x0 + 1), max(y1, y0 + 1)
                n = 0
                for sy in range(y0, min(y1, src_size)):
                    line = src[sy]
                    for sx in range(x0, min(x1, src_size)):
                        px = line[sx * 4 : sx * 4 + 4]
                        alpha = px[3] / 255
                        r += px[0] * alpha
                        g += px[1] * alpha
                        b += px[2] * alpha
                        a += alpha
                        n += 1
                if n:
                    r, g, b, a = r / n, g / n, b / n, a / n

            if ground is None:
                # Back out of premultiplied.
                out = (
                    (round(r / a), round(g / a), round(b / a), round(a * 255))
                    if a > 0.002
                    else (0, 0, 0, 0)
                )
            else:
                out = (
                    round(r + ground[0] * (1 - a)),
                    round(g + ground[1] * (1 - a)),
                    round(b + ground[2] * (1 - a)),
                    255,
                )
            row += bytes(min(255, max(0, v)) for v in out)
        rows.append(bytes(row))
    return rows


if __name__ == "__main__":
    width, height, rows = read_png(SOURCE)
    if width != height:
        raise SystemExit(f"{SOURCE}: expected a square master, got {width}x{height}")
    OUT.mkdir(parents=True, exist_ok=True)
    print(f"{SOURCE} {width}x{height} ->")

    for name, size in [
        ("mark-64.png", 64),
        ("icon-32.png", 32),
        ("icon-192.png", 192),
        ("icon-512.png", 512),
    ]:
        write_png(OUT / name, size, resample(rows, width, size))

    write_png(
        OUT / "apple-icon-180.png",
        180,
        resample(rows, width, 180, ground=GROUND),
    )
    write_png(
        OUT / "icon-512-maskable.png",
        512,
        resample(rows, width, 512, ground=GROUND, pad=0.1),
    )
