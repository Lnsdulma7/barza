"""Range les images d'une scène calculée dans Blender dans un seul fichier, chargé d'un coup par l'appli.

    python3 scripts/film/paquet.py <dossier d'images> <sortie sans extension> [qualité] [qualité de la transparence]

    intro         : … src/assets/intro/barza                   (sources : dossier du projet, scene-intro/src/)
    encouragement : … src/assets/encourager/encourager 70 100  (sources : dossier du projet, scene-encouragement/src/ ;
                    plus légère, car gardée hors connexion)
                    … src/assets/encourager/encourager-elastique 70 90 et encourager-drapeau 70 100
                    (sources : dossier du projet, scene-encouragement-2/src/)
    bravo         : … src/assets/bravo/bravo 78 90          (sources : dossier du projet, scene-bravo/src/)
    retour        : … src/assets/retour/retour                 (sources : dossier du projet, scene-retour/images/ ; deux ombres)
    promesse      : … src/assets/onboarding/promesse 72 90  (sources : dossier du projet, scene-promesse/src/)
    villes        : … src/assets/villes/film-<1 à 9> 60 100    (sources : dossier du projet, villes-debloquees/film-etape-<n>/images-540x1170.tar)
    vulpita       : … src/assets/onboarding/vulpita 72 90   (sources : dossier du projet, scene-promesse/src/)

Le dossier contient 000.png, 001.png…, meta.json ({ segment: [première image, nombre d'images] })
et, si les ombres sont à part, ombre.png (ou ombre-dos.png, ombre-face.png… : toutes, par ordre alphabétique).
ancres.json, s'il existe, donne un point suivi par image ([x, y] depuis le milieu de l'image) : recopié tel quel.
Écrit <sortie>.bin (les WebP bout à bout, l'ombre en premier) et <sortie>.json
(les segments et la taille de chaque WebP, dans le même ordre).
"""
import io
import json
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image


def webp(fichier: Path, qualite: int, transparence: int) -> bytes:
    tampon = io.BytesIO()
    Image.open(fichier).convert('RGBA').save(tampon, 'WEBP', quality=qualite, method=6, alpha_quality=transparence)
    return tampon.getvalue()


def main() -> None:
    dossier, sortie = Path(sys.argv[1]), Path(sys.argv[2])
    qualite, transparence = (int(x) for x in (sys.argv[3:5] or (78, 80)))
    segments = json.loads((dossier / 'meta.json').read_text())
    total = sum(nombre for _, nombre in segments.values())
    fichiers = [*sorted(dossier.glob('ombre*.png')), *(dossier / f'{i:03d}.png' for i in range(total))]
    with ThreadPoolExecutor(4) as pool:
        images = list(pool.map(lambda f: webp(f, qualite, transparence), fichiers))
    sortie.parent.mkdir(parents=True, exist_ok=True)
    sortie.with_suffix('.bin').write_bytes(b''.join(images))
    contenu = {'segments': segments, 'tailles': [len(i) for i in images]}
    if (dossier / 'ancres.json').exists():
        contenu['ancres'] = json.loads((dossier / 'ancres.json').read_text())
    sortie.with_suffix('.json').write_text(json.dumps(contenu) + '\n')
    print(f'{total} images, {sum(map(len, images)) // 1024} Ko')


if __name__ == '__main__':
    main()
