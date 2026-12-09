"""Génère les icônes PWA (PNG) à partir du sprite pixel « contente » de la cigogne.
Usage : python3 -I scripts/make-icons.py src/assets/cigogne/contente.svg public/icons
"""
import re, sys
from PIL import Image, ImageDraw

svg = open(sys.argv[1], encoding="utf-8").read()
out = sys.argv[2]
vb = [int(v) for v in re.search(r'viewBox="([^"]+)"', svg).group(1).split()]
W, H = vb[2], vb[3]
rects = re.findall(r'<rect x="(-?\d+)" y="(-?\d+)" width="[^"]+" height="[^"]+" fill="(#[0-9a-fA-F]{6})"/>', svg)
BG = "#3B2418"  # fond des planches validées

def render(size, pad_ratio):
    img = Image.new("RGB", (size, size), BG)
    d = ImageDraw.Draw(img)
    inner = size * (1 - 2 * pad_ratio)
    cell = int(inner // max(W, H))
    ox = (size - cell * W) // 2
    oy = (size - cell * H) // 2
    for x, y, fill in rects:
        x, y = int(x), int(y)
        d.rectangle([ox + x * cell, oy + y * cell, ox + (x + 1) * cell - 1, oy + (y + 1) * cell - 1], fill=fill)
    return img

render(192, 0.08).save(f"{out}/icon-192.png")
render(512, 0.08).save(f"{out}/icon-512.png")
render(512, 0.2).save(f"{out}/icon-maskable-512.png")   # zone de sécurité des icônes adaptatives Android
render(180, 0.08).save(f"{out}/apple-touch-icon.png")
render(64, 0.04).save(f"{out}/favicon-64.png")
print("ok", W, H, len(rects))
