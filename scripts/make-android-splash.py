"""Remplace l'écran de démarrage Android de Capacitor par un fond uni de la couleur de l'app.
Usage : python3 -I scripts/make-android-splash.py android/app/src/main/res
"""
import sys
from pathlib import Path
from PIL import Image

BG = (0x17, 0x12, 0x0F, 255)

for p in Path(sys.argv[1]).glob('drawable*/splash.png'):
    Image.new('RGBA', Image.open(p).size, BG).save(p)
