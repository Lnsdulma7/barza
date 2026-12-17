# Skins de fête des objets (45 icônes 16x16) et coffre de fête brodé. Pixel art, palette Broderie, jamais d’émoji.
# Usage : python3 -I scripts/skins-fete/gen_skins.py <sortie.json> | --export (écrit src/assets/skins/ et content/fetes/skins.json)
import json, math, sys
PAL = {'#': '#24160f', 'N': '#8a5a3a', 'n': '#b07a4a', 'O': '#e9b872', 'R': '#c4402f', 'r': '#ef6a5c',
       'W': '#fffaf0', 'w': '#e8dccb', 'Y': '#f2c230', 'y': '#f7dc6f', 'S': '#bbaa98', 'M': '#8f857c', 'm': '#cfc5ba',
       'G': '#3f8f4a', 'g': '#8fd18a', 'E': '#2b5a3c', 'B': '#8fcbea', 'b': '#d4eef9',
       'U': '#2f6fd0', 'V': '#6e1a35', 'v': '#a8325a', 'p': '#e07aa0', 'K': '#3a2a5e', 'k': '#6a56a8'}

def G(): return [['.'] * 16 for _ in range(16)]
def outline(g):
    out = [r[:] for r in g]
    for y in range(16):
        for x in range(16):
            if g[y][x] != '.': continue
            if any(0 <= x+dx < 16 and 0 <= y+dy < 16 and g[y+dy][x+dx] not in '.#' for dx, dy in ((1,0),(-1,0),(0,1),(0,-1))):
                out[y][x] = '#'
    return [''.join(r) for r in out]
def rows(lines):
    g = G()
    for y, l in enumerate(lines):
        for x, c in enumerate(l.ljust(16, '.')[:16]): g[y][x] = c
    return g

# ---------- Ziua Vinului ----------
vin_bouteille = outline(rows([
 '', '.......nn', '.......VV', '.......VV', '.......VV', '......VVVV', '.....VVVVVV', '.....VvVVVV',
 '.....VvWWWV', '.....VvWvWV', '.....VvWWWV', '.....VVVVVV', '.....VVVVVV', '.....VVVVVV']))
vin_pahar = outline(rows([
 '', '', '....bbbbbbbb', '....bWbbbbbb', '....bvVVVVVb', '....bVVVVVVb', '.....bVVVVb', '......bbbb',
 '.......bb', '.......bb', '.......bb', '.....bbbbbb']))
def butoi():
    g = G()
    widths = {2:3, 3:4, 4:5, 5:5, 6:6, 7:6, 8:6, 9:6, 10:5, 11:5, 12:4, 13:3}
    for y, w in widths.items():
        for x in range(8-w, 8+w):
            g[y][x] = 'n' if (x % 2 == 0) else 'N'
    for y in (3, 7, 12):
        w = widths[y]
        for x in range(8-w, 8+w): g[y][x] = 'M'
    for x, y in ((7,9),(8,9),(7,10),(8,10)): g[y][x] = 'V'
    g[9][7] = 'v'
    g[1][6] = g[1][7] = '.'
    return outline(g)
vin_butoi = butoi()

# ---------- Mărțișor ----------
mar_fer = outline(rows([
 '', '', '....RR....WW', '....RRR..WWW', '.....RRRWWW', '....RRR..WWW', '..yYRR....WWYy', '..yYO.R..W.OYy',
 '..yYO......OYy', '..yYO......OYy', '..yYOO....OOYy', '...yYOOOOOOYy', '...yyYYYYYYyy', '.....yyyyyy']))
def plume_mar():
    g = G()
    for t in range(12):
        x, y = 2 + t, 13 - t
        g[y][x] = 'S' if t < 3 else g[y][x]
        if t >= 2:
            band = 'R' if (t // 2) % 2 == 0 else 'W'
            for dx, dy in ((0,-1),(-1,-1),(1,0),(0,-2),(-1,-2)):
                xx, yy = x+dx, y+dy
                if 0 <= xx < 16 and 0 <= yy < 16 and (t < 11 or dy > -2): g[yy][xx] = band
            g[y][x] = 'w'
    g[13][2] = 'N'; g[14][1] = 'N'
    return outline(g)
mar_plume = plume_mar()
mar_fiole = outline(rows([
 '..........G', '.........G.WW', '.......nnGWWW', '.......nn..W', '.......RW', '.......WR', '......gWRg',
 '.....ggGGGG', '....gWGGGGGG', '....gWGGWGGG', '....gGGWWWGG', '....GGGGWGGG', '.....GGGGGG']))

# ---------- Crăciun ----------
def glob():
    g = G()
    cx, cy = 7.5, 9.0
    for y in range(16):
        for x in range(16):
            d = math.hypot(x-cx, y-cy)
            if d <= 5.2: g[y][x] = 'R'
    for x in range(3, 13):
        if g[9][x] == 'R': g[9][x] = 'Y' if x % 2 else 'y'
    for x in (4,6,8,10):
        if g[8][x] == 'R': g[8][x] = 'W'
        if g[10][x+1] == 'R': g[10][x+1] = 'W'
    g[6][5] = g[7][4] = 'r'; g[6][6] = 'W'
    for x in (6,7,8,9): g[3][x] = 'Y'
    g[2][7] = g[2][8] = 'y'; g[1][7] = 'M'
    return outline(g)
cr_glob = glob()
def steaua():
    g = G()
    cx, cy = 7.5, 6.5
    for y in range(14):
        for x in range(16):
            dx, dy = abs(x-cx), abs(y-cy)
            if dx + dy <= 7 or max(dx, dy) <= 4.6: g[y][x] = 'Y'
            if dx + dy <= 7 and dx + dy > 5.6: g[y][x] = 'y'
            if math.hypot(x-cx, y-cy) <= 2.6: g[y][x] = 'R'
    g[5][6] = 'W'
    for y in (12, 13, 14, 15): g[y][7] = 'N'; g[y][8] = 'n'
    g[12][5] = 'R'; g[13][4] = 'R'; g[12][10] = 'B'; g[13][11] = 'B'
    return outline(g)
cr_steaua = steaua()
def coronita():
    g = G()
    cx, cy = 7.5, 7.0
    for y in range(16):
        for x in range(16):
            d = math.hypot(x-cx, y-cy)
            if 3.3 <= d <= 6.2: g[y][x] = 'G' if (x + y) % 3 else 'g'
    for x, y in ((3,4),(11,3),(13,8),(2,9),(9,1)): g[y][x] = 'R'
    for x, y in ((6,12),(7,13),(8,13),(9,12),(7,12),(8,12),(5,14),(10,14)): g[y][x] = 'R'
    g[12][7] = g[12][8] = 'r'
    return outline(g)
cr_coronita = coronita()

# ---------- Anniversaire ----------
ann_tort = outline(rows([
 '.......y', '.......Y', '.......W', '.......R', '.......W', '...WWWWWWWWWW', '...WWpWWWpWWW', '...nWnnnWnnWn',
 '...nnnnnnnnnn', '...RRRRRRRRRR', '...nnnnnnnnnn', '...nnnnnnnnnn', '..wwwwwwwwwwww']))
ann_bougie = outline(rows([
 '.......y', '......yYy', '......yYy', '.......y', '.......M', '......WWB', '......WBB', '......BBW',
 '......BWW', '......WWB', '......WBB', '......BBW', '......BWW', '....wwwwwww', '.....wwwww']))
ann_cornet = outline(rows([
 '', '', '.............R', '...........RYR', '.........RRYYR', '.......RYYRRYR', '.....RRYYRRYYR', '...RRYYRRYYRRR',
 '.WWRYYRRYYRRYR', '..W..RRYYRRYYR', '.W.......RRYYR', '..W........RYR', '.W...........R']))

SKINS = {
  'martisor': [('fer', 'Potcoavă de mărțișor', 'Fer porte-bonheur', mar_fer),
               ('plume', 'Pana mărțișorului', 'Plume rouge et blanche', mar_plume),
               ('potion-verte', 'Fiola ghiocelului', 'Fiole perce-neige', mar_fiole)],
  'craciun': [('potion', 'Globuleț', 'Boule du sapin', cr_glob),
              ('lanterne', 'Steaua', 'Étoile des colindători', cr_steaua),
              ('bouclier', 'Coroniță', 'Couronne de sapin', cr_coronita)],
  'ziua-vinului': [('potion', 'Sticlă de vin', 'Bouteille de vin', vin_bouteille),
                   ('potion-verte', 'Pahar de vin', 'Verre de vin', vin_pahar),
                   ('bouclier', 'Butoi', 'Tonneau', vin_butoi)],
  'anniversaire': [('potion', 'Tort', 'Gâteau d’anniversaire', ann_tort),
                   ('sablier', 'Lumânare', 'Bougie qui se consume', ann_bougie),
                   ('clochette', 'Trompetă', 'Cornet de fête', ann_cornet)],
}

# ---------- Coffres de fête (couvercle + corps, comme src/ui/celebration/pixel.ts) ----------
def fix(rs): return [(r + '.' * 16)[:16] for r in rs]
CHESTS = {
  'lada': {  # F1 Lada de zestre : coffre de dot peint
    'lid': fix(['..aaaaaaaaaaaa..', '.aeeeeeeeeeeeea.', '.aeReOeReOeReea.', '.aOOOOOOOOOOOOa.']),
    'body': fix(['.aaaaaaaaaaaaaa.', '.aOeeeeeeeeeeOa.', '.aOeRgeOOegReOa.', '.aOgRgeOOegRgOa.', '.aOeeeeeeeeeeOa.', '.aOOOOOOOOOOOOa.', '.aaaaaaaaaaaaaa.', '.aa..........aa.']),
    'pal': {'a': '#24160f', 'e': '#2b5a3c', 'O': '#e9b872', 'R': '#c4402f', 'g': '#8fd18a'}},
  'brode': {  # F2 Coffre brodé (ie)
    'lid': fix(['..aaaaaaaaaaaa..', '.aWWWWWWWWWWWWa.', '.aWRWWRWWRWWRWa.', '.aRkRRkRRkRRkRa.']),
    'body': fix(['.aaaaaaaaaaaaaa.', '.aWWWWWWWWWWWWa.', '.aWRWRWYYWRWRWa.', '.aRWkWRYYRWkWRa.', '.aWRWRWWWWRWRWa.', '.aWWWWWWWWWWWWa.', '.aaaaaaaaaaaaaa.']),
    'pal': {'a': '#24160f', 'W': '#efe3cf', 'R': '#c4402f', 'k': '#24160f', 'Y': '#f2c230'}},
  'paquet': {  # F3 Paquet de fête : couleurs de la fête
    'lid': fix(['....RR....RR....', '....RRR..RRR....', '.....RRRRRR.....', '.aaaaaaaaaaaaaa.', '.aCCCCCRRCCCCCa.', '.aaaaaaaaaaaaaa.']),
    'body': fix(['..accccRRcccca..', '..acCccRRccCca..', '..acccCRRCccca..', '..accccRRcccca..', '..acCccRRccCca..', '..accccRRcccca..', '..aaaaaaaaaaaa..']),
    'pal': {'a': '#24160f', 'C': '#c4402f', 'c': '#a8325a', 'R': '#f2c230'}},
}
# Couleurs du paquet par fête (C = couvercle, c = corps, R = ruban)
PAQUET = {'martisor': {'C': '#fffaf0', 'c': '#efe3cf', 'R': '#c4402f'},
          'craciun': {'C': '#3f8f4a', 'c': '#2b5a3c', 'R': '#c4402f'},
          'ziua-vinului': {'C': '#a8325a', 'c': '#6e1a35', 'R': '#8fd18a'},
          'anniversaire': {'C': '#6a56a8', 'c': '#3a2a5e', 'R': '#f2c230'}}

def svg(rs, pal=PAL, label=''):
    rects = ''.join(f'<rect x="{x}" y="{y}" width="1.04" height="1.04" fill="{pal[c]}"/>' for y, r in enumerate(rs) for x, c in enumerate(r) if c in pal)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" role="img" aria-label="{label}" shape-rendering="crispEdges">{rects}</svg>'

import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from importlib import import_module
SKINS.update(import_module('gen_skins2').SKINS2)

def export(root):
    """Écrit les icônes dans src/assets/skins/<fête>--<objet>.svg et le contenu dans content/fetes/skins.json."""
    out = []
    for fete, lst in SKINS.items():
        for obj, ro, fr, rs in lst:
            assert len(rs) == 16 and all(len(r) == 16 for r in rs), (fete, obj)
            open(os.path.join(root, 'src/assets/skins', f'{fete}--{obj}.svg'), 'w').write(svg(rs, label=fr))
            out.append({'id': f'{fete}:{obj}', 'fete': fete, 'objet': obj, 'ro': ro, 'fr': fr})
    doc = {'_doc': 'Skins de fête des objets (v0.37). 3 par fête, chacun pour un objet différent. Icônes : src/assets/skins/<fête>--<objet>.svg (scripts/skins-fete/gen_skins.py).', 'skins': out}
    open(os.path.join(root, 'content/fetes/skins.json'), 'w').write(json.dumps(doc, ensure_ascii=False, indent=1) + '\n')
    print('ok', len(out))

if __name__ == '__main__' and sys.argv[1] == '--export':
    export(os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')))
elif __name__ == '__main__':
    out = {'skins': {}, 'chests': {}, 'paquet': PAQUET}
    for fete, lst in SKINS.items():
        out['skins'][fete] = []
        for obj, ro, fr, rs in lst:
            assert len(rs) == 16 and all(len(r) == 16 for r in rs), (fete, obj)
            out['skins'][fete].append({'obj': obj, 'ro': ro, 'fr': fr, 'svg': svg(rs, label=fr), 'rows': rs})
    for k, c in CHESTS.items():
        out['chests'][k] = {'lid': c['lid'], 'body': c['body'], 'pal': c['pal']}
    json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False)
    for fete, lst in out['skins'].items():
        for s in lst:
            print(fete, s['obj']); print('\n'.join(s['rows']))
