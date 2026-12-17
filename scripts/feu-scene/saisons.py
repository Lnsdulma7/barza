#!/usr/bin/env python3
"""Barza · scène du feu habillée selon la saison (v0.36, choix de Léo du 2026-12-17) :
   printemps = noyer en fleurs (p1), été = tournesols (e1), automne = feuilles qui tombent (a2),
   hiver = colinde au village (h2) jusqu'à Boboteaza, puis neige douce (h1) jusqu'à fin février.
   Réutilise le moteur feu_scene.py (variante B, rendu R2). Écrit src/ui/home/scenes/<saison>-<moment>.svg.
   Usage (depuis la racine du dépôt) : python3 -I scripts/feu-scene/make-scenes.py"""
import importlib.util, json, math, os, sys, copy

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'src', 'ui', 'home', 'scenes')
spec = importlib.util.spec_from_file_location('feu_scene', os.path.join(HERE, 'feu_scene.py'))
fs = importlib.util.module_from_spec(spec); spec.loader.exec_module(fs)
fs.load_sprites(os.path.join(ROOT, 'src', 'assets', 'cigogne'))
G, W, H, GROUND, FX, FY, nz, mix = fs.G, fs.W, fs.H, fs.GROUND, fs.FX, fs.FY, fs.nz, fs.mix
BASE_T = copy.deepcopy(fs.T)
NIGHT = '#0c1634'

def nt(c, t, k=.62):
    """Couleur de jour → version du moment (la nuit, on assombrit vers le bleu nuit)."""
    if t == 'nuit': return mix(c, NIGHT, k)
    if t == 'soir': return mix(c, '#5a2a3a', .3)
    if t == 'aube': return mix(c, '#6a5a8a', .2)
    return c

def pal(t, **over):
    P = copy.deepcopy(BASE_T[t])
    for k, v in over.items():
        if isinstance(v, (tuple, list)): P[k] = tuple(nt(c, t) for c in v)
        else: P[k] = nt(v, t)
    return P

# ---------------------------------------------------------------- éléments communs
def recolor(g, m):
    for y in range(H):
        for x in range(W):
            c = g.p[y][x]
            if c in m: g.p[y][x] = m[c]

def thin(g, keep, seed):
    for y in range(H):
        for x in range(W):
            if g.p[y][x] and nz(x // 2, y // 2, seed) > keep: g.p[y][x] = None

def sprinkle(g, mask_g, cols, dens, seed):
    for y in range(H):
        for x in range(W):
            if mask_g.p[y][x] and nz(x, y, seed) < dens: g.set(x, y, cols[int(nz(x, y, seed + 1) * len(cols)) % len(cols)])

def bare_tree(P, t, snow=None, frost=None):
    """Noyer nu : grosses branches étalées dans la zone visible (lignes 18 à 40), ramifiées, neige ou givre sur le dessus."""
    g = G(); c0, c1, c2 = P['trunk']
    def line(x, y, ang, L, w):
        for i in range(int(L) + 1):
            xx = x + math.cos(ang) * i; yy = y + math.sin(ang) * i
            ww = max(1, round(w * (1 - i / (L + 1) * .5)))
            for k in range(ww):
                g.set(int(round(xx)), int(round(yy)) + k, c2 if k == 0 else c1 if k < ww - 1 else c0)
    def br(x, y, ang, L, w, d):
        line(x, y, ang, L, w)
        ex, ey = x + math.cos(ang) * L, y + math.sin(ang) * L
        if d >= 3 or L < 3: return
        mx, my = x + math.cos(ang) * L * .55, y + math.sin(ang) * L * .55
        j = (nz(d, int(L * 10), 7) - .5) * .25
        br(ex, ey, ang - .42 + j, L * .62, max(1, w - 1), d + 1)
        br(ex, ey, ang + .36 + j, L * .55, max(1, w - 1), d + 1)
        br(mx, my, ang + (.7 if ang < -1.57 else -.7), L * .45, 1, d + 2)
    for x0, y0, ang, L, w in ((27, 31, -2.75, 15, 3), (27, 26, -1.95, 11, 3), (29, 26, -1.25, 11, 3), (30, 30, -.42, 20, 3), (29, 28, -.85, 15, 2)):
        br(x0, y0, ang, L, w, 0)
    if snow:
        src = [row[:] for row in g.p]
        for y in range(1, H):
            for x in range(W):
                if src[y][x] and not src[y - 1][x]: g.set(x, y - 1, snow[0] if nz(x, y, 3) < .7 else snow[1])
    if frost:
        for y in range(1, H):
            for x in range(W):
                if g.p[y][x] and not g.get(x, y - 1) and nz(x, y, 8) < .7: g.p[y][x] = frost
    return g

def anim_particles(cls, pts, cols, size=1):
    out = []
    for i, (x, y, dx, dy, dur, dl) in enumerate(pts):
        c = cols[i % len(cols)]
        px = '<rect x="%d" y="%d" width="%d" height="1" fill="%s"/>' % (x, y, size, c)
        if size == 1 and i % 2: px += '<rect x="%d" y="%d" width="1" height="1" fill="%s"/>' % (x + 1, y + 1, c)
        out.append('<g class="%s" style="--dx:%dpx;--dy:%dpx;--t:%.1fs;--d:%.1fs">%s</g>' % (cls, dx, dy, dur, dl, px))
    return ''.join(out)

def falling(cls, n, seed, cols, x0=0, x1=W, y0=14, dx=(6, 18), dy=(24, 50), dur=(6, 11), size=1):
    pts = []
    for i in range(n):
        pts.append((int(x0 + nz(i, 1, seed) * (x1 - x0)), int(y0 + nz(i, 2, seed) * 20), int(dx[0] + nz(i, 3, seed) * (dx[1] - dx[0])),
                    int(dy[0] + nz(i, 4, seed) * (dy[1] - dy[0])), dur[0] + nz(i, 5, seed) * (dur[1] - dur[0]), -nz(i, 6, seed) * dur[1]))
    return anim_particles(cls, pts, cols, size)

def flock(t, col, wing, y, cls='migr', n=5, big=True):
    """Vol de cigognes en V (blanches, bouts d'ailes noirs)."""
    if t == 'nuit': return ''
    s = []
    for i in range(n):
        ox = -abs(i - n // 2) * 6; oy = abs(i - n // 2) * 3
        s.append('<g transform="translate(%d,%d)"><path class="b1" fill="%s" d="M0 1h2v1h-2zM2 2h3v1h-3zM5 1h2v1h-2z"/><path class="b1" fill="%s" d="M0 1h1v1h-1zM6 1h1v1h-1z"/>'
                 '<path class="b2" fill="%s" d="M0 3h2v1h-2zM2 2h3v1h-3zM5 3h2v1h-2z"/><path fill="#d9442a" d="M5 2h1v1h-1z"/></g>' % (ox + 40, oy, col, wing, col))
    return '<g class="%s"><g transform="translate(0,%d)">%s</g></g>' % (cls, y, ''.join(s))

# ---------------------------------------------------------------- habillages
# Chaque habillage : pal (palette), et des crochets : land(g, P, t), canopy(g, P, t) → g ou None, back(P, t) → svg (après le sol),
# front(P, t) → svg (devant tout, avant les feuilles de premier plan), sky(P, t) → svg (dans le ciel), mist (densité).

def snow_ground(g, P, t, fire_clear=True):
    snow = [nt('#e9e5dd', t), nt('#d8e4ee', t), nt('#c4d4e4', t)]
    for y in range(GROUND, H):
        for x in range(W):
            if g.p[y][x]:
                r = nz(x, y, 61)
                g.p[y][x] = snow[0] if r < .55 else snow[1] if r < .88 else snow[2]
    for x in range(W): g.set(x, GROUND, snow[0])
    if fire_clear:
        for y in range(GROUND + 1, H):
            for x in range(W):
                d = ((x - 80) / 26) ** 2 + ((y - 70) / 5.5) ** 2
                if d <= 1:
                    c = nt('#6e5846', t) if nz(x, y, 5) > .15 else nt('#55432f', t)
                    if d > .7 and (x + y) % 2 == 0: c = snow[1]
                    g.set(x, y, c)

def snow_hills(g, P, t):
    """Collines blanches : on recolore lointain/moyen/vignes en tons de neige."""
    m = {}
    for k, v in (('far', '#c9d6e6'), ('far_hi', '#e2ded6'), ('mid', '#dbe5ef'), ('mid_hi', '#ebe7df')):
        m[P[k]] = nt(v, t)
    for i, c in enumerate(P['leaf']): m[c] = nt('#e2ded6' if i % 2 else '#c9d6e6', t)
    for y in range(0, GROUND + 2):
        for x in range(W):
            c = g.p[y][x]
            if c in m: g.p[y][x] = m[c]

def no_flowers(g, P, t):
    fl = {nt(c, t) if t == 'nuit' else c for c in ('#d9443a', '#f2cf4a', '#f4f0e0')}
    fl |= {mix(c, '#101830', .45) for c in ('#d9443a', '#f2cf4a', '#f4f0e0')}
    for y in range(GROUND, H):
        for x in range(W):
            if g.p[y][x] in fl: g.p[y][x] = None

def flowers(g, t, cols, n, seed, ymin=GROUND + 2, ymax=H - 4, stem=None):
    for i in range(n):
        x = int(nz(i, 9, seed) * 116) + 2; y = ymin + int(nz(i, 10, seed) * (ymax - ymin))
        d = ((x - 72) / 42) ** 2 + ((y - 72) / 7.2) ** 2
        if d < .9: continue
        g.set(x, y, nt(cols[i % len(cols)], t))
        if stem: g.set(x, y + 1, nt(stem, t))

# ---- PRINTEMPS -------------------------------------------------------------
def p1_pal(t): return pal(t, leaf=('#2c6428', '#4b9536', '#7cc247', '#bfe57a'), leaf_out='#1d4a20', grass='#5a9a3a', grass_hi='#86c552', grass_lo='#437a2e', mid='#64a052', mid_hi='#8cc464')
def p1_canopy(g, P, t):
    sprinkle(g, g, [nt('#fbe4ee', t), nt('#ffffff', t), nt('#f3b9cc', t)], .07, 71)
    return g
def p1_land(g, P, t):
    flowers(g, t, ['#ffffff', '#f2d64a', '#9a86e0', '#f3b9cc'], 22, 72, stem='#3c7a2c')
def p1_front(P, t):
    if t == 'nuit': return falling('petal', 6, 73, ['#c8b8d8', '#9a8ab0'], x0=4, x1=60, dur=(8, 13))
    return falling('petal', 10, 73, ['#fbe4ee', '#f3b9cc', '#ffffff'], x0=4, x1=64, dur=(7, 12))

def p2_pal(t): return pal(t, leaf=('#3a6a2c', '#5e9a40', '#94c860', '#cfe89a'), leaf_out='#28502a', grass='#5a8a3a', grass_hi='#7cae50', grass_lo='#46702e')
def p2_canopy(g, P, t):
    for y in range(H):
        for x in range(W):
            if g.p[y][x] and nz(x, y, 81) > .55: g.p[y][x] = None      # bourgeons : feuillage clairsemé
    return g
def p2_land(g, P, t):
    snow = [nt('#e9e5dd', t), nt('#d4e0ec', t)]
    for i, (cx, cy, rx) in enumerate([(8, 70, 7), (52, 77, 6), (112, 66, 6), (118, 78, 5), (24, 80, 5), (100, 81, 4)]):
        g.ell(cx, cy, rx, 2.2, snow[0]); g.ell(cx + 1, cy - 1, rx * .6, 1.4, snow[0])
        for x in range(cx - rx, cx + rx + 1):
            if g.get(x, cy + 1) == snow[0] and nz(x, cy, 4) < .5: g.set(x, cy + 1, snow[1])
    # perce-neige (ghiocei) : tête blanche penchée, tige verte
    for i in range(16):
        x = int(nz(i, 1, 83) * 114) + 3; y = GROUND + 4 + int(nz(i, 2, 83) * 15)
        if ((x - 72) / 42) ** 2 + ((y - 72) / 7.2) ** 2 < .95: continue
        g.set(x, y, nt('#3e8a34', t)); g.set(x, y - 1, nt('#3e8a34', t)); g.set(x + 1, y - 2, nt('#ffffff', t)); g.set(x + 1, y - 1, nt('#e4ecf0', t))
def p2_back(P, t):
    # mărțișor (cordon rouge et blanc) pendu à la branche, au-dessus de Barza
    g = G(); x = 47
    for k, y in enumerate(range(30, 39)): g.set(x, y, nt('#d62828' if k % 2 == 0 else '#ffffff', t, .45))
    g.rect(x - 1, 39, 3, 2, nt('#d62828', t, .45)); g.set(x, 41, nt('#ffffff', t, .45)); g.set(x - 1, 41, nt('#ffffff', t, .45))
    return '<g class="marti">%s</g>' % g.paths()

def p3_pal(t): return pal(t, leaf=('#28602a', '#45903a', '#76bd4c', '#b2df78'), leaf_out='#1b4620', grass='#55933a', grass_hi='#7cbc50', grass_lo='#3f742d')
def p3_sky(P, t):
    s = ''
    if t == 'jour':   # arc-en-ciel d'après la giboulée
        g = G(); cols = ['#e45c4a', '#f2a03a', '#f4dc5a', '#6cc06a', '#5a9ae0', '#8a6ad0']
        for y in range(10, 60):
            for x in range(40, 120):
                d = math.hypot(x - 82, (y - 66) * 1.05)
                i = int((44 - d) / 1.6)
                if 0 <= i < 6 and (x + y) % 3 != 0: g.set(x, y, cols[i])
        s += '<g opacity=".38">%s</g>' % g.paths()
    s += flock(t, '#ffffff', '#1a1410', 22)
    return s
def p3_land(g, P, t):
    # nid de cigognes sur le clocher (x 80), avec une cigogne
    y0 = int(fs.far_y(80, 1.4)) - 13
    g.rect(78, y0 - 1, 8, 2, nt('#8a6532', t)); g.set(77, y0, nt('#6b4a22', t)); g.set(86, y0, nt('#6b4a22', t))
    g.rect(80, y0 - 4, 3, 3, nt('#ffffff', t)); g.set(82, y0 - 5, nt('#ffffff', t)); g.set(83, y0 - 5, nt('#d9442a', t)); g.set(84, y0 - 5, nt('#d9442a', t))
    g.set(80, y0 - 2, nt('#1a1410', t))
    flowers(g, t, ['#f2d64a', '#ffffff', '#e04a3a'], 14, 91, stem='#3c7a2c')

# ---- ÉTÉ --------------------------------------------------------------------
def e1_pal(t): return pal(t, leaf=('#1c4622', '#2c6a2e', '#4a9038', '#78b850'), leaf_out='#12321a', grass='#6a9a3a', grass_hi='#94c04e', grass_lo='#557c2e', far='#9ab46a', far_hi='#b8cc82')
def e1_land(g, P, t):
    # champ de tournesols sur la colline moyenne, à droite (le clocher reste visible)
    for x in range(54, W):
        top = int(fs.mid_y(x, 1.4))
        for y in range(top, GROUND):
            g.set(x, y, nt('#3f7a2c', t) if (x + y) % 3 else nt('#4f8c34', t))
    for row, y in enumerate(range(50, GROUND, 3)):
        for x in range(54 + (row % 2) * 2, W, 4):
            if y < int(fs.mid_y(x, 1.4)) + 1: continue
            sz = 1 if y < 55 else 2
            g.rect(x, y, sz, sz, nt('#f6c21a', t)); g.set(x + sz, y, nt('#e09a12', t))
            if sz == 2: g.set(x, y, nt('#6b3d12', t))
def e1_sky(P, t): return ''

def e2_pal(t): return pal(t, leaf=('#1f4a24', '#2f6c30', '#4f943a', '#80bc56'), leaf_out='#14341c', far='#d6b45c', far_hi='#ecd282', mid='#c9a24a', mid_hi='#e2c068',
                         grass='#7a9a3e', grass_hi='#a6c45a', grass_lo='#627e32')
def e2_land(g, P, t):
    # sillons de blé
    for x in range(W):
        top = int(fs.mid_y(x, 1.4))
        for y in range(top + 1, GROUND):
            if (x + y * 2) % 5 == 0: g.set(x, y, nt('#b08a3a', t))
    # căpițe (meules de foin)
    for cx, by, w in ((62, 58, 9), (74, 60, 7), (108, 57, 9)):
        for k in range(w):
            half = (w - k) * 5 // 9 + 1
            for dx in range(-half, half + 1): g.set(cx + dx, by - k, nt('#f0cc6a' if dx < -1 else '#d4a444' if dx < 2 else '#9a7228', t))
        for dx in range(-(w * 5 // 9) - 1, w * 5 // 9 + 2): g.set(cx + dx, by + 1, nt('#6a5420', t))
        g.set(cx, by - w, nt('#6b4a22', t)); g.set(cx, by - w - 1, nt('#6b4a22', t))
    flowers(g, t, ['#e0302a', '#e0302a', '#f4f0e0', '#5a6ae0'], 30, 93, stem='#3c6a2a')
def e2_sky(P, t): return ''

def e3_pal(t): return pal(t, leaf=('#1c4622', '#2c6a2e', '#4a9038', '#78b850'), leaf_out='#12321a', grass='#5e943a', grass_hi='#86ba50', grass_lo='#4a782e')
def e3_canopy(g, P, t):
    for (x, y) in [(20, 27), (31, 29), (14, 31), (44, 31), (26, 31), (37, 33), (50, 25), (9, 27)]:
        g.set(x, y, nt('#8ab83c', t)); g.set(x + 1, y, nt('#6a9a2c', t)); g.set(x, y + 1, nt('#4a7a22', t))
    return g
def e3_back(P, t):
    g = G()   # tranche de pastèque (pepene) posée près de la bûche
    x0, y0 = 106, 70
    for k in range(9):
        h = 3 - abs(k - 4) // 2
        for j in range(h): g.set(x0 + k, y0 - j, nt('#e8404a', t))
        g.set(x0 + k, y0 + 1, nt('#2e7a2a', t)); g.set(x0 + k, y0, nt('#f4f0c8', t) if 0 < k < 8 else nt('#2e7a2a', t))
    for k in (2, 4, 6): g.set(x0 + k, y0 - 1, nt('#1a1410', t))
    return '<g>%s</g>' % g.paths()
def e3_front(P, t):
    if t == 'nuit':
        s = ''
        pts = [(14, 50), (30, 56), (64, 48), (72, 60), (88, 50), (104, 62), (116, 52), (50, 64), (8, 62), (100, 46), (40, 46), (80, 58)]
        for i, (x, y) in enumerate(pts):
            s += '<rect class="lu" style="--d:%.1fs" x="%d" y="%d" width="1" height="1" fill="#e2ff6a"/>' % (-i * .7, x, y)
        return s
    # papillons
    s = ''
    for i, (x, y, c) in enumerate([(18, 52, '#f6c21a'), (66, 46, '#ffffff'), (110, 56, '#e86a3a')]):
        s += '<g class="papi" style="--d:%.1fs"><path class="b1" fill="%s" d="M%d %dh1v1h-1zM%d %dh1v1h-1z"/><path class="b2" fill="%s" d="M%d %dh3v1h-3z"/></g>' % (-i * 2.3, c, x, y, x + 2, y, c, x, y + 1)
    return s

# ---- AUTOMNE ------------------------------------------------------------------
def a1_pal(t): return pal(t, leaf=('#4a4a1a', '#7a7a26', '#b89a30', '#e8c64e'), leaf_out='#34320f', grass='#6a7f36', grass_hi='#8ea04a', grass_lo='#56682a')
def a1_land(g, P, t):
    # vignes rouges et dorées, grappes violettes
    for rx in range(58, 124, 5):
        for dy in range(0, 10):
            x = rx + dy // 2 - 4; y = 50 + dy
            if 0 <= x < W and y >= int(fs.mid_y(x, 1.4)):
                g.set(x, y, nt('#d0562a' if dy % 3 else '#e8a032', t)); g.set(x + 1, y, nt('#a8381e', t))
                if dy % 3 == 1: g.set(x + 2, y, nt('#5a2a7a', t)); g.set(x + 2, y + 1, nt('#7a3a9a', t))
def a1_back(P, t):
    g = G()   # panier de raisin (coș) contre la bûche, à droite de Barza
    x0, y0 = 22, 66
    for y in range(y0, y0 + 6):
        for x in range(x0 + (1 if y > y0 + 3 else 0), x0 + 9 - (1 if y > y0 + 3 else 0)):
            g.set(x, y, nt('#a8803d' if (x + y) % 2 else '#7a5a28', t))
    for x in range(x0 + 1, x0 + 8):
        g.set(x, y0 - 1, nt('#5a2a7a' if x % 2 else '#7a3a9a', t)); g.set(x, y0 - 2, nt('#7a3a9a', t) if 2 < x - x0 < 7 else None)
    g.set(x0 + 4, y0 - 3, nt('#4a8a2a', t)); g.set(x0 + 5, y0 - 3, nt('#6aa83a', t))
    for k in range(5): g.set(x0 + 2 + k, y0 - 4 - (1 if k in (1, 2, 3) else 0), nt('#6b4428', t))
    return '<g>%s</g>' % g.paths()

def a2_pal(t): return pal(t, leaf=('#6a2812', '#a8441a', '#e07a24', '#f6b444'), leaf_out='#4a1a0a', grass='#6a7a36', grass_hi='#8a9a46', grass_lo='#54602a',
                         mid='#7a8a46', mid_hi='#9aa25a')
def a2_canopy(g, P, t):
    thin(g, .78, 101); return g
def a2_land(g, P, t):
    no_flowers(g, P, t)
    cols = [nt(c, t) for c in ('#e07a24', '#c8481a', '#f6b444', '#a8441a')]
    for y in range(GROUND + 1, H):
        for x in range(W):
            if nz(x, y, 103) < .16: g.set(x, y, cols[int(nz(x, y, 104) * 4) % 4])
    for (x, y) in [(20, 70), (48, 76), (110, 72), (64, 80)]:
        g.set(x, y, nt('#6b4a22', t)); g.set(x + 1, y, nt('#8a6532', t))
def a2_front(P, t):
    return falling('feuille', 9, 105, [nt('#e07a24', t), nt('#f6b444', t), nt('#c8481a', t)], x0=2, x1=70, dur=(7, 12), size=2)

def a3_pal(t):
    P = pal(t, leaf=('#4a5222', '#6e7a2c', '#a0a03a', '#d2c45a'), leaf_out='#343a18', grass='#5a6e3a', grass_hi='#78884a', grass_lo='#48582e')
    if t == 'jour': P['sky'] = [mix(c, '#aeb4ba', .45) for c in BASE_T['jour']['sky']]; P['cloud'] = ('#eef0f2', '#c4ccd4')
    return P
def a3_canopy(g, P, t): thin(g, .7, 111); return g
def a3_back(P, t):
    g = G()   # citrouilles (dovleci)
    for cx, cy, r in ((10, 72, 3), (17, 74, 2), (112, 70, 3)):
        g.ell(cx, cy, r + 1, r, nt('#e8862a', t))
        for y in range(cy - r, cy + r + 1): g.set(cx, y, nt('#c0601a', t))
        g.set(cx, cy - r - 1, nt('#4a7a2a', t))
    return '<g>%s</g>' % g.paths()
def a3_sky(P, t): return flock(t, '#ffffff', '#1a1410', 24, cls='migr sud', n=7)

# ---- HIVER --------------------------------------------------------------------
def h_pal(t): return pal(t, leaf=('#5a4030', '#6b5040', '#7a5e4a', '#8a6e58'), leaf_out='#4a3326', far='#c9d6e6', far_hi='#e2ded6', mid='#dbe5ef', mid_hi='#ebe7df')
def h1_land(g, P, t):
    no_flowers(g, P, t); snow_hills(g, P, t); snow_ground(g, P, t)
def h1_canopy(g, P, t): return bare_tree(P, t, snow=(nt('#eeeae3', t), nt('#d8d6d2', t)))
def h1_front(P, t):
    c = ['#ffffff', '#e2ded6'] if t != 'nuit' else ['#c8d0e8', '#9aa6c8']
    return falling('flocon', 18, 121, c, x0=0, x1=W, y0=12, dx=(-4, 6), dy=(40, 64), dur=(7, 13))
def snow_log(P, t):
    g = G()
    for x in range(36, 80): g.set(x, 61, nt('#eeeae3', t) if nz(x, 1, 7) < .8 else None)
    return '<g>%s</g>' % g.paths()

def h2_land(g, P, t):
    h1_land(g, P, t)
    # maisons du village aux toits enneigés, fenêtres allumées
    for hx_, w_ in ((58, 5), (66, 4), (96, 5), (106, 4)):
        y0 = int(fs.far_y(hx_, 1.4)) - 3
        g.rect(hx_, y0, w_, 3, nt('#b89a78', t, .5)); g.rect(hx_ - 1, y0 - 1, w_ + 2, 1, nt('#eeeae3', t, .4))
        g.set(hx_ + 1, y0 + 1, '#ffd36a'); g.set(hx_ + w_ - 2, y0 + 1, '#ffc24a')
def h2_back(P, t):
    g = G()   # steaua des colindători, sur sa perche, à gauche de Barza
    px, py = 15, 44
    for y in range(py + 4, 68): g.set(px, y, nt('#6b4428', t, .4))
    star = ["...y...", "..yyy..", "yyyryyy", ".yrrry.", "..yry..", ".yy.yy.", "y.....y"]
    for j, r in enumerate(star):
        for i, ch in enumerate(r):
            if ch != '.': g.set(px - 3 + i, py - 3 + j, '#ffd23f' if ch == 'y' else '#d62828')
    for k in range(5): g.set(px - 3 - k // 2, py + 3 + k, ['#d62828', '#2a8a3a', '#3a6ad0', '#ffffff', '#d62828'][k]); g.set(px + 3 + k // 2, py + 3 + k, ['#3a6ad0', '#ffffff', '#d62828', '#2a8a3a', '#ffd23f'][k])
    lights = ''
    cols = ['#ff5a4a', '#ffd23f', '#5ad06a', '#6aa0ff']
    tree = bare_tree(P, t); spots = []
    for y in range(19, 40):
        for x in range(2, 66):
            if tree.p[y][x] and not tree.get(x, y - 1) and nz(x, y, 151) < .1: spots.append((x, y - 1))
    for i, (x, y) in enumerate(spots[:22]):
        lights += '<rect class="lum l%d" x="%d" y="%d" width="1" height="1" fill="%s"/>' % (i % 2, x, y, cols[i % 4])
    return '<g>%s</g>%s' % (g.paths(), lights)

def h3_pal(t):
    P = pal(t, leaf=('#5a4a40', '#6b5a4e', '#7a6a5e', '#8a7a6e'), leaf_out='#4a3a30', grass='#6e8478', grass_hi='#9ab0a8', grass_lo='#5a6e64',
            far='#8a9aa8', far_hi='#aebccc', mid='#7a8c88', mid_hi='#a4b4b4')
    if t == 'jour':
        P['sky'] = ['#7fb0d6', '#9cc4e2', '#bad6ec', '#d4e6f2', '#eaf2f6']; P['sun'] = ('#fffbe8', '#ffe9a8', '#fffdf2')
    return P
def h3_land(g, P, t):
    no_flowers(g, P, t)
    fr = [nt('#e6f0f4', t), nt('#cfe0ea', t)]
    for y in range(GROUND, H):
        for x in range(W):
            c = g.p[y][x]
            if c in (P['grass'], P['grass_hi'], P['grass_lo']) and nz(x, y, 131) < .3: g.p[y][x] = fr[int(nz(x, y, 132) * 2)]
    for x in range(W):
        top = int(fs.mid_y(x, 1.4))
        if nz(x, 1, 133) < .5: g.set(x, top, fr[0])
def h3_canopy(g, P, t): return bare_tree(P, t, frost=nt('#d8ecf6', t, .5))
def h3_front(P, t):
    # fumée du feu qui monte droit dans l'air froid
    return falling('fumee', 6, 141, ['#c8ccd0', '#a8aeb4'] if t != 'nuit' else ['#5a6078', '#46506a'], x0=FX - 3, x1=FX + 3, y0=40, dx=(-3, 3), dy=(-24, -14), dur=(4, 6), size=2)

SEASONS = [
 ('printemps', 'Printemps', '1er mars → 31 mai', [
   ('p1', 'Noyer en fleurs', 'Feuillage vert tendre, fleurs blanches et roses dans le noyer, pétales qui tombent, prairie fleurie.', p1_pal, dict(canopy=p1_canopy, land=p1_land, front=p1_front)),
   ('p2', 'Mărțișor et perce-neige', 'Bourgeons clairsemés, dernières plaques de neige, perce-neige (ghiocei), un mărțișor rouge et blanc pend à la branche.', p2_pal, dict(canopy=p2_canopy, land=p2_land, back=p2_back)),
   ('p3', 'Retour des cigognes', 'Un nid habité sur le clocher, un vol de cigognes qui rentre, un arc-en-ciel après la giboulée.', p3_pal, dict(sky=p3_sky, land=p3_land)),
 ]),
 ('ete', 'Été', '1er juin → 31 août', [
   ('e1', 'Tournesols', 'Un champ de tournesols sur la colline, le grand symbole de l’été moldave. Feuillage vert profond.', e1_pal, dict(land=e1_land)),
   ('e2', 'Blés et meules', 'Collines dorées, sillons de blé, meules de foin (căpițe), coquelicots dans l’herbe.', e2_pal, dict(land=e2_land)),
   ('e3', 'Pastèque et lucioles', 'Une tranche de pastèque près de la bûche, noix vertes, papillons le jour, nuée de lucioles la nuit.', e3_pal, dict(canopy=e3_canopy, front=lambda P, t: e3_back(P, t) + e3_front(P, t))),
 ]),
 ('automne', 'Automne', '1er septembre → 30 novembre', [
   ('a1', 'Vendanges', 'Vignes rouges et dorées chargées de grappes, panier de raisin près de Barza, noyer qui jaunit.', a1_pal, dict(land=a1_land, front=a1_back)),
   ('a2', 'Feuilles qui tombent', 'Noyer roux, feuilles qui tombent en tourbillonnant, tapis de feuilles et noix au sol.', a2_pal, dict(canopy=a2_canopy, land=a2_land, front=a2_front)),
   ('a3', 'Brume et migration', 'Ciel gris perle, brume épaisse, citrouilles, et les cigognes qui partent vers le sud.', a3_pal, dict(canopy=a3_canopy, back=a3_back, sky=a3_sky, mist=.9)),
 ]),
 ('hiver', 'Hiver', '1er décembre → fin février', [
   ('h1', 'Neige douce', 'Noyer nu sous la neige, collines blanches, flocons qui tombent, le feu fait fondre la neige autour.', h_pal, dict(canopy=h1_canopy, land=h1_land, front=h1_front, log=True)),
   ('h2', 'Colinde au village', 'La neige, plus le village aux fenêtres allumées, la steaua des chanteurs de colinde et des lumières dans le noyer.', h_pal, dict(canopy=h1_canopy, land=h2_land, back=h2_back, front=h1_front, log=True)),
   ('h3', 'Givre sans neige', 'L’hiver moldave sans neige : herbe givrée, branches nues blanchies, ciel froid très clair, fumée qui monte droit.', h3_pal, dict(canopy=h3_canopy, land=h3_land, front=h3_front)),
 ]),
]

def scene_s(t, P, hk):
    key, style = 'B', 'R2'
    fs.T[t] = P
    try:
        V = fs.VAR[key]; sx = V['sx']; sy = 33
        sky = fs.draw_sky(t, key)
        sa, sr0 = fs.draw_sun(t, 0); _, sr1 = fs.draw_sun(t, 1)
        cl = fs.draw_clouds(t)
        sta, stb = fs.draw_stars(t)
        land, trunk = fs.draw_land(t, key, key)
        if 'land' in hk: hk['land'](land, P, t)
        canopy = fs.draw_canopy(t, key)
        if 'canopy' in hk: canopy = hk['canopy'](canopy, P, t)
        glow_in, glow_out = fs.glow_layers()
        ff = fs.fire_front(t); lg = fs.log_stork(t, sx); fg = fs.front_grass(t)
        if hk.get('log'):
            for x in range(W):
                for y in range(H):
                    pass
        if 'land' in hk and hk['land'] in (h1_land, h2_land):
            snowc = [nt('#e9e5dd', t), nt('#d8e4ee', t)]
            for y in range(H):
                for x in range(W):
                    if fg.p[y][x]: fg.p[y][x] = snowc[(x + y) % 2]
        if hk.get('land') is h3_land:
            for y in range(H):
                for x in range(W):
                    if fg.p[y][x] and nz(x, y, 7) < .4: fg.p[y][x] = nt('#e6f0f4', t)
        for gg in (land, trunk, canopy, lg, fg):
            fs.warm(gg, FX, FY - 6, 62, P['warm'])
        fs.warm(ff, FX, FY - 6, 20, P['warm'])
        sh_a, sh_b = fs.shadows(t, sx, key)
        edge, body, dark = fs.rim_layers(P['stork'], sx, sy)
        S = ['<svg class="sc t-%s" viewBox="0 0 %d %d" shape-rendering="crispEdges" aria-hidden="true">' % (t, W, H)]
        S.append('<defs>%s</defs>' % ''.join('<symbol id="%s" viewBox="0 0 32 33">%s</symbol>' % (sid, symbol_paths(sid)) for sid in (P['stork'],)))
        S.append('<g>%s</g>' % sky.paths())
        if P['star']:
            S.append('<g class="tw1">%s</g><g class="tw2">%s</g>' % (sta.paths(), stb.paths()))
            S.append('<path class="shoot" fill="#fff6c8" d="M0 0h1v1h-1zM-1 -1h1v1h-1zM-2 -2h1v1h-1z"/>')
        S.append('<g class="sun">%s<g class="ray1">%s</g><g class="ray2">%s</g></g>' % (sa.paths(), sr0.paths(), sr1.paths()))
        if 'sky' in hk: S.append(hk['sky'](P, t))
        S.append('<g class="cloud">%s</g>' % cl.paths())
        if 'sky' not in hk: S.append(fs.birds_svg(t))
        S.append('<g>%s</g>' % land.paths())
        S.append('<g class="mist" opacity="%.2f">%s</g>' % (hk.get('mist', .5), fs.mist(t).paths()))
        S.append('<g>%s</g>' % trunk.paths())
        S.append('<g class="shd" opacity=".34">%s</g><g class="shd2" opacity=".30">%s</g>' % (sh_a.paths(), sh_b.paths()))
        S.append('<g class="canopy">%s</g>' % canopy.paths())
        if t == 'nuit':
            o1, o2 = fs.owl()
            S.append('<g class="owl"><g class="o1">%s</g><g class="o2">%s</g></g>' % (o1.paths(), o2.paths()))
        if 'back' in hk: S.append(hk['back'](P, t))
        k = {'jour': .35, 'aube': .75, 'soir': .95, 'nuit': 1}[t]
        S.append('<g opacity="%.2f"><g class="gl2">%s</g><g class="gl1">%s</g></g>' % (k, glow_out.paths().replace('fill="', 'fill-opacity=".26" fill="'), glow_in.paths().replace('fill="', 'fill-opacity=".30" fill="')))
        S.append('<g class="stork"><g style="filter:%s"><use href="#%s" x="%d" y="%d" width="32" height="33"/></g>'
                 '<g opacity="%.2f"><g class="rim"><g fill-opacity=".92">%s</g><g fill-opacity=".38">%s</g></g></g><g opacity="%.2f" fill-opacity=".22">%s</g></g>' %
                 (P['filt'], P['stork'], sx, sy, fs.LIT[t], edge.paths(), body.paths(), .9 if t in ('nuit', 'soir') else .4, dark.paths()))
        S.append('<g>%s</g>' % lg.paths())
        if hk.get('log'): S.append(snow_log(P, t))
        for i in range(3): S.append('<g class="fl f%d">%s</g>' % (i + 1, fs.flame(i).paths()))
        S.append('<g>%s</g>' % ff.paths())
        S.append(fs.spark_group(t))
        if t in ('soir', 'nuit', 'aube') and 'front' not in hk:
            for i, (x, y) in enumerate([(70, 56), (82, 58), (60, 60), (106, 57), (52, 52), (96, 54), (112, 60), (40, 58)]):
                S.append('<rect class="lu" style="--d:%.1fs" x="%d" y="%d" width="1" height="1" fill="#d8f56a"/>' % (-i * 1.1, x, y))
        if 'front' in hk: S.append(hk['front'](P, t))
        S.append('<g>%s</g>' % fg.paths())
        fgl = fs.fg_leaves(t)
        if hk.get('canopy') in (h1_canopy, h3_canopy):
            fgl = G()
        elif hk.get('canopy') is a2_canopy:
            thin(fgl, .6, 9)
        S.append('<g class="fgl">%s</g>' % fgl.paths())
        S.append('<g opacity=".28">%s</g>' % fs.vignette().paths())
        S.append('</svg>')
        return ''.join(S)
    finally:
        fs.T[t] = BASE_T[t]

_sym = {}
def symbol_paths(sid):
    if sid not in _sym:
        g = G()
        for (x, y), c in fs.SPR[sid].items(): g.set(x, y, c)
        _sym[sid] = g.paths()
    return _sym[sid]

CHOIX = {'printemps': 'p1', 'ete': 'e1', 'automne': 'a2', 'hiver-colinde': 'h2', 'hiver': 'h1'}

def find(pid):
    for _, _, _, props in SEASONS:
        for p in props:
            if p[0] == pid: return p
    raise KeyError(pid)

os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    if f.endswith('.svg'): os.remove(os.path.join(OUT, f))
for key, pid in CHOIX.items():
    _, name, _, palf, hk = find(pid)
    for t in ('jour', 'aube', 'soir', 'nuit'):
        svg = scene_s(t, palf(t), hk)
        open(os.path.join(OUT, '%s-%s.svg' % (key, t)), 'w', encoding='utf-8').write(svg)
        print(key, t, len(svg), 'octets')
