#!/usr/bin/env python3
"""Génère les 4 scènes de l'accueil (jour, aube, soir, nuit) en SVG autonomes :
   src/ui/home/scenes/<moment>.svg.  Usage (depuis la racine du dépôt) : python3 -I scripts/feu-scene/make-scenes.py
   Les sprites de la cigogne viennent de src/assets/cigogne (contente = jour/aube/soir, endormie = nuit)."""
import importlib.util, os, re, sys
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.abspath(os.path.join(here, '..', '..'))
spec = importlib.util.spec_from_file_location('feu_scene', os.path.join(here, 'feu_scene.py'))
fs = importlib.util.module_from_spec(spec); spec.loader.exec_module(fs)
fs.load_sprites(os.path.join(root, 'src', 'assets', 'cigogne'))
out = os.path.join(root, 'src', 'ui', 'home', 'scenes'); os.makedirs(out, exist_ok=True)

def symbol(sid):
    g = fs.G()
    for (x, y), c in fs.SPR[sid].items(): g.set(x, y, c)
    return '<symbol id="%s" viewBox="0 0 32 33">%s</symbol>' % (sid, g.paths())

for t in ('jour', 'aube', 'soir', 'nuit'):
    s = fs.scene('B', t, 'h', 'R2')
    sid = fs.T[t]['stork']
    i = s.index('>') + 1
    s = s[:i] + '<defs>' + symbol(sid) + '</defs>' + s[i:]
    s = re.sub(r' role="img" aria-label="[^"]*"', ' aria-hidden="true"', s, count=1)
    path = os.path.join(out, t + '.svg')
    open(path, 'w', encoding='utf-8').write(s)
    print(t, len(s), 'octets')
