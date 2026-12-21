"""Génère les icônes de lancement et l'écran de démarrage Android à partir des icônes de la PWA.
Usage : python3 -I scripts/make-android-icons.py public/icons android/app/src/main/res
Les images existantes (celles de Capacitor) sont remplacées à leur taille.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

BG = (0x17, 0x12, 0x0F, 255)
icons, res = Path(sys.argv[1]), Path(sys.argv[2])
plain = Image.open(icons / 'icon-512.png').convert('RGBA')
maskable = Image.open(icons / 'icon-maskable-512.png').convert('RGBA')

for d, legacy, fg in [('mdpi', 48, 108), ('hdpi', 72, 162), ('xhdpi', 96, 216), ('xxhdpi', 144, 324), ('xxxhdpi', 192, 432)]:
    out = res / f'mipmap-{d}'
    sq = plain.resize((legacy, legacy), Image.LANCZOS)
    sq.save(out / 'ic_launcher.png')
    mask = Image.new('L', (legacy * 4, legacy * 4), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, legacy * 4 - 1, legacy * 4 - 1), fill=255)
    rnd = sq.copy()
    rnd.putalpha(mask.resize((legacy, legacy), Image.LANCZOS))
    rnd.save(out / 'ic_launcher_round.png')
    maskable.resize((fg, fg), Image.LANCZOS).save(out / 'ic_launcher_foreground.png')

# Écran de démarrage : fond uni de la couleur de l'app (pas de logo Capacitor).
for p in res.glob('drawable*/splash.png'):
    w, h = Image.open(p).size
    Image.new('RGBA', (w, h), BG).save(p)
