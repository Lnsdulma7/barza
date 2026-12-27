"""Fabrique la bande animée de Barza assis qui salue (src/assets/compte/salut.webp), pour la page d'entrée du compte.

Les images viennent de la scène d'intro déjà dans l'app (segment « coucou », 18 images à 24 i/s, qui boucle).
Usage, depuis la racine du dépôt : python3 -I scripts/compte-images.py
"""
import io
import json
from pathlib import Path

from PIL import Image

ASSETS = Path(__file__).resolve().parents[1] / 'src' / 'assets'
# 18 images côte à côte : au-delà de 8 192 px de large, certains téléphones n'affichent plus la bande.
LARGEUR_MAX = 8192


def main():
    manifeste = json.loads((ASSETS / 'intro/barza.json').read_text())
    premiere, nombre = manifeste['segments']['coucou']
    tailles = manifeste['tailles']
    brut = (ASSETS / 'intro/barza.bin').read_bytes()
    vues = []
    for i in range(premiere, premiere + nombre):
        debut = sum(tailles[:i])
        vues.append(Image.open(io.BytesIO(brut[debut:debut + tailles[i]])).convert('RGBA'))
    boites = [v.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox() for v in vues]
    boite = (min(b[0] for b in boites), min(b[1] for b in boites), max(b[2] for b in boites), max(b[3] for b in boites))
    largeur, hauteur = boite[2] - boite[0], boite[3] - boite[1]
    echelle = min(1, LARGEUR_MAX // nombre / largeur)
    largeur, hauteur = int(largeur * echelle), int(hauteur * echelle)
    bande = Image.new('RGBA', (largeur * nombre, hauteur))
    for i, vue in enumerate(vues):
        bande.paste(vue.crop(boite).resize((largeur, hauteur), Image.LANCZOS), (i * largeur, 0))
    sortie = ASSETS / 'compte'
    sortie.mkdir(exist_ok=True)
    bande.save(sortie / 'salut.webp', quality=84, method=6)
    (sortie / 'salut.json').write_text(json.dumps({'images': nombre, 'largeur': largeur, 'hauteur': hauteur}, indent=1) + '\n')


main()
