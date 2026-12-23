"""Range les images d'une scène de Barza (intro, retour) dans un seul fichier, chargé d'un coup à l'ouverture de la scène.

    python3 scripts/intro-scene/paquet.py <dossier d'images> [intro | retour]

Le dossier vient de Blender (sources : dossier du projet, scene-intro/src/anim.py, scene-retour/src/anim_retour.py) : 000.png, 001.png…,
ombre*.png et meta.json ({ segment: [première image, nombre d'images] }).
Écrit src/assets/<scène>/barza.bin (les WebP bout à bout, les ombres en premier) et src/assets/<scène>/barza.json
(les segments et la taille de chaque WebP, dans le même ordre).
"""
import io
import json
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

ASSETS = Path(__file__).resolve().parents[2] / 'src/assets'


def webp(fichier: Path) -> bytes:
    tampon = io.BytesIO()
    Image.open(fichier).convert('RGBA').save(tampon, 'WEBP', quality=78, method=6, alpha_quality=80)
    return tampon.getvalue()


def main() -> None:
    dossier = Path(sys.argv[1])
    sortie = ASSETS / (sys.argv[2] if len(sys.argv) > 2 else 'intro')
    segments = json.loads((dossier / 'meta.json').read_text())
    total = sum(nombre for _, nombre in segments.values())
    fichiers = [*sorted(dossier.glob('ombre*.png')), *(dossier / f'{i:03d}.png' for i in range(total))]
    with ThreadPoolExecutor(4) as pool:
        images = list(pool.map(webp, fichiers))
    sortie.mkdir(parents=True, exist_ok=True)
    (sortie / 'barza.bin').write_bytes(b''.join(images))
    (sortie / 'barza.json').write_text(json.dumps({'segments': segments, 'tailles': [len(i) for i in images]}) + '\n')
    print(f'{total} images, {sum(map(len, images)) // 1024} Ko')


if __name__ == '__main__':
    main()
