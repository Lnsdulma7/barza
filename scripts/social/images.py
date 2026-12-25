"""Fabrique les images de la page Social (src/assets/social) à partir des dessins de Barza déjà dans l'app.

Seul le foulard rouge est recoloré : une couleur par ami ou par joueur. Chaque pose animée est une bande
horizontale d'images de même taille. Usage, depuis la racine du dépôt : python3 -I scripts/social/images.py
"""
import io
import json
from pathlib import Path

import numpy as np
from PIL import Image

ASSETS = Path(__file__).resolve().parents[2] / 'src' / 'assets'
SORTIE = ASSETS / 'social'

# Teinte visée (degrés), facteur de saturation, facteur de clarté ; None = rouge d'origine.
FOULARDS = {
    'leo': None, 'ana': (212, .95, 1.02), 'mihai': (135, .75, .88), 'ines': (268, .7, 1.08),
    'tomas': (44, 1, 1.22), 'noa': (178, .85, .92), 'vera': (330, .8, 1.15),
}
METAUX = {
    'bronze': ['#5a3014', '#b0703a', '#ffd2a6'], 'argent': ['#4c525e', '#a2abb6', '#ffffff'],
    'or': ['#6f4a08', '#d9a527', '#fff6bf'], 'platine': ['#174e55', '#6fb5b4', '#f0fffb'],
    'rubis': ['#5f0f1d', '#cf3f50', '#ffd0ca'], 'diamant': ['#1f3a86', '#6fa3ec', '#ffffff'],
    'gris': ['#978d7e', '#cfc6b7', '#f7f2e9'],
}


def images(manifeste, paquet, rangs):
    tailles = json.loads((ASSETS / manifeste).read_text())['tailles']
    brut = (ASSETS / paquet).read_bytes()
    debut, sorties = 0, []
    for i, taille in enumerate(tailles):
        if i in rangs:
            sorties.append(Image.open(io.BytesIO(brut[debut:debut + taille])).convert('RGBA'))
        debut += taille
    return sorties


def foulard(image, reglage):
    if not reglage:
        return image
    teinte, saturation, clarte = reglage
    alpha = image.getchannel('A')
    hsv = np.asarray(image.convert('RGB').convert('HSV')).copy()
    degres = hsv[..., 0].astype(int) * 360 // 255
    rouge = ((degres >= 344) | (degres <= 11)) & (hsv[..., 1] > 135) & (hsv[..., 2] > 60)
    hsv[..., 0][rouge] = teinte * 255 // 360
    hsv[..., 1][rouge] = np.clip(hsv[..., 1][rouge] * saturation, 0, 255)
    hsv[..., 2][rouge] = np.clip(hsv[..., 2][rouge] * clarte, 0, 255)
    sortie = Image.fromarray(hsv, 'HSV').convert('RGB').convert('RGBA')
    sortie.putalpha(alpha)
    return sortie


def cadre_commun(liste):
    boites = [i.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox() for i in liste]
    return (min(b[0] for b in boites), min(b[1] for b in boites), max(b[2] for b in boites), max(b[3] for b in boites))


def bande(liste, reglage, cote):
    boite = cadre_commun(liste)
    vignettes = []
    for image in liste:
        vignette = foulard(image.crop(boite), reglage)
        vignette.thumbnail((cote, cote), Image.LANCZOS)
        vignettes.append(vignette)
    largeur, hauteur = vignettes[0].size
    sortie = Image.new('RGBA', (largeur * len(vignettes), hauteur))
    for i, vignette in enumerate(vignettes):
        sortie.paste(vignette, (i * largeur, 0))
    return sortie, largeur, hauteur


def metal(image, palette):
    alpha = image.getchannel('A')
    gris = np.asarray(image.convert('L')).astype(float) / 255
    gris = np.clip((gris - .12) / .8, 0, 1)[..., None]
    bas, milieu, haut = (np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float) for c in palette)
    rvb = np.where(gris < .5, bas + (milieu - bas) * gris * 2, milieu + (haut - milieu) * (gris * 2 - 1))
    sortie = Image.fromarray(rvb.astype('uint8'), 'RGB').convert('RGBA')
    sortie.putalpha(alpha)
    return sortie


def enregistrer(image, nom, qualite=84):
    image.save(SORTIE / f'{nom}.webp', 'WEBP', quality=qualite, method=4)


def main():
    SORTIE.mkdir(exist_ok=True)
    vol = images('bravo/bravo.json', 'bravo/bravo.bin', range(0, 12))
    assis = images('retour/retour.json', 'retour/retour.bin', range(181, 229, 6))
    ravi = images('retour/retour.json', 'retour/retour.bin', range(79, 99, 3))
    tete = images('retour/retour.json', 'retour/retour.bin', [165])[0]
    tailles = {}

    def poses(nom, liste, couleurs, cote):
        for couleur in couleurs:
            sortie, largeur, hauteur = bande(liste, FOULARDS[couleur], cote)
            enregistrer(sortie, f'{nom}-{couleur}')
        tailles[nom] = {'images': len(liste), 'largeur': largeur, 'hauteur': hauteur}

    portes = [f for f in FOULARDS if f != 'vera']  # « vera » ne colore qu'un portrait de joueur
    poses('vol', vol, portes, 250)
    poses('assis', assis, portes, 300)
    poses('ravi', ravi, portes, 300)

    x0, y0, x1, _ = cadre_commun([tete])
    cote = int((x1 - x0) * .86)
    visage = tete.crop((x0 - 10, y0 - 8, x0 - 10 + cote, y0 - 8 + cote))
    for couleur, reglage in FOULARDS.items():
        portrait = foulard(visage, reglage)
        portrait.thumbnail((150, 150), Image.LANCZOS)
        enregistrer(portrait, f'tete-{couleur}', 88)
    for couleur in portes:
        sortie, _, _ = bande(ravi[3:4], FOULARDS[couleur], 420)
        enregistrer(sortie, f'grand-{couleur}')
    medaillon = visage.copy()
    medaillon.thumbnail((200, 200), Image.LANCZOS)
    for nom, palette in METAUX.items():
        enregistrer(metal(medaillon, palette), f'metal-{nom}', 88)
    (SORTIE / 'poses.json').write_text(json.dumps(tailles, indent=1) + '\n')


if __name__ == '__main__':
    main()
