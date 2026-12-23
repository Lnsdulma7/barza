"""Range les images de la scène « Objectif atteint » dans un seul fichier (même format que la scène d'intro).

    python3 scripts/objectif-scene/paquet.py <dossier d'images>

Le dossier vient de Blender (sources : dossier du projet, scene-objectif/src/) : nuage0.png à nuage2.png, 000.png, 001.png…
et meta.json ({ segments: { nom: [première image, nombre] }, etoile: [[x, y], …] }).
Écrit src/assets/objectif/barza.pack (les WebP bout à bout, les nuages en premier) et barza.json.
"""
import io
import json
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

SORTIE = Path(__file__).resolve().parents[2] / 'src/assets/objectif'


def webp(fichier: Path) -> bytes:
    tampon = io.BytesIO()
    Image.open(fichier).convert('RGBA').save(tampon, 'WEBP', quality=80, method=6, alpha_quality=80)
    return tampon.getvalue()


def main() -> None:
    dossier = Path(sys.argv[1])
    meta = json.loads((dossier / 'meta.json').read_text())
    total = sum(nombre for _, nombre in meta['segments'].values())
    fichiers = [*(dossier / f'nuage{i}.png' for i in range(3)), *(dossier / f'{i:03d}.png' for i in range(total))]
    with ThreadPoolExecutor(4) as pool:
        images = list(pool.map(webp, fichiers))
    SORTIE.mkdir(parents=True, exist_ok=True)
    (SORTIE / 'barza.pack').write_bytes(b''.join(images))
    (SORTIE / 'barza.json').write_text(json.dumps({**meta, 'tailles': [len(i) for i in images]}) + '\n')
    print(f'{total} images, {sum(map(len, images)) // 1024} Ko')


if __name__ == '__main__':
    main()
