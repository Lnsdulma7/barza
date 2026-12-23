"""Range les images d'une scène de Barza (intro, retour) dans un seul fichier, chargé d'un coup à l'ouverture de la scène.

    python3 scripts/intro-scene/paquet.py <dossier d'images> [intro | retour]

Le dossier vient de Blender (sources : dossier du projet, scene-intro/src/anim.py, scene-retour/src/anim_retour.py) : 000.png, 001.png…,
ombre*.png et meta.json ({ segment: [première image, nombre d'images] }).
Écrit src/assets/<scène>/<nom>.bin (les WebP bout à bout, les ombres en premier) et <nom>.json ; <nom> = barza pour l'intro, retour pour le retour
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
    scene = sys.argv[2] if len(sys.argv) > 2 else 'intro'
    sortie = ASSETS / scene
    # Le paquet de l'intro garde son nom ; celui du retour porte le sien (le service worker le garde en cache : sw.ts).
    nom = 'barza' if scene == 'intro' else scene
    segments = json.loads((dossier / 'meta.json').read_text())
    total = sum(nombre for _, nombre in segments.values())
    ombres = sorted(dossier.glob('ombre*.png'))
    attendues = 1 if scene == 'intro' else 2
    if len(ombres) != attendues:
        sys.exit(f'{attendues} ombre(s) attendue(s) pour « {scene} », {len(ombres)} trouvée(s) dans {dossier}')
    fichiers = [*ombres, *(dossier / f'{i:03d}.png' for i in range(total))]
    with ThreadPoolExecutor(4) as pool:
        images = list(pool.map(webp, fichiers))
    sortie.mkdir(parents=True, exist_ok=True)
    (sortie / f'{nom}.bin').write_bytes(b''.join(images))
    (sortie / f'{nom}.json').write_text(json.dumps({'segments': segments, 'tailles': [len(i) for i in images]}) + '\n')
    print(f'{total} images, {sum(map(len, images)) // 1024} Ko')


if __name__ == '__main__':
    main()
