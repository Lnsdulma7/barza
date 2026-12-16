#!/usr/bin/env python3
"""Barza · scène du feu de camp (pixel art) : moteur de dessin. Utilisé par make-scenes.py."""
import math, re, sys

W, H = 120, 84
GROUND = 62          # haut du sol
FX, FY = 94, 66      # centre-bas du feu

# ---------- utilitaires couleur / bruit ----------
def hx(h):
    h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
def tohex(c): return '#%02x%02x%02x' % tuple(max(0, min(255, int(round(v)))) for v in c)
def mix(a, b, t):
    a, b = hx(a), hx(b); return tohex([a[i] + (b[i] - a[i]) * t for i in range(3)])
def nz(x, y, s=0):
    n = (x * 374761393 + y * 668265263 + s * 2246822519) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffff) / 65535.0
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
def bay(x, y): return (BAYER[y % 4][x % 4] + .5) / 16

class G:
    def __init__(s): s.p = [[None] * W for _ in range(H)]
    def set(s, x, y, c):
        if 0 <= x < W and 0 <= y < H: s.p[y][x] = c
    def get(s, x, y): return s.p[y][x] if 0 <= x < W and 0 <= y < H else None
    def rect(s, x, y, w, h, c):
        for j in range(y, y + h):
            for i in range(x, x + w): s.set(i, j, c)
    def disc(s, cx, cy, r, c):
        for y in range(int(cy - r) - 1, int(cy + r) + 2):
            for x in range(int(cx - r) - 1, int(cx + r) + 2):
                if (x - cx) ** 2 + (y - cy) ** 2 <= r * r: s.set(x, y, c)
    def ell(s, cx, cy, rx, ry, c):
        for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
            for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
                if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1: s.set(x, y, c)
    def paths(s, opacity=None):
        by = {}; active = {}
        for y in range(H + 1):
            runs = set()
            if y < H:
                row = s.p[y]; x = 0
                while x < W:
                    c = row[x]
                    if c is None: x += 1; continue
                    x2 = x
                    while x2 < W and row[x2] == c: x2 += 1
                    runs.add((x, x2 - x, c)); x = x2
            for k in list(active):
                if k not in runs:
                    x, w, c = k; y0 = active.pop(k)
                    by.setdefault(c, []).append('M%d %dh%dv%dh-%dz' % (x, y0, w, y - y0, w))
            for k in runs:
                if k not in active: active[k] = y
        return ''.join('<path fill="%s" d="%s"/>' % (c, ''.join(d)) for c, d in by.items())

def warm(g, cx, cy, R, strength, col='#ff9a2e'):
    if strength <= 0: return
    for y in range(H):
        for x in range(W):
            c = g.p[y][x]
            if c is None: continue
            d = math.hypot(x - cx, (y - cy) * 1.45)
            if d >= R: continue
            f = round((1 - d / R) ** 1.15 * strength * 4) / 4
            if f > 0: g.p[y][x] = mix(c, col, min(f, .8))

# ---------- palettes par moment ----------
T = {
 'jour': dict(label='Jour', sky=['#5aa9e0', '#78bfe8', '#9bd0ee', '#bde0f0', '#e2efe4'],
   far='#86ae8a', far_hi='#a5c8a0', mid='#5f9457', mid_hi='#7db368', grass='#4f8a3f', grass_hi='#6fae52', grass_lo='#3b6e30',
   dirt='#8d6b45', dirt_lo='#6e5035', trunk=('#4a2f1b', '#6b4428', '#8d5e36'),
   leaf=('#1f4d2a', '#2f7035', '#4d9a42', '#7cc060'), leaf_out='#163a20', light=(1, -1), warm=.10,
   cloud=('#ffffff', '#d3e6f2'), star=False, stork='st-c', filt='none', bg_f='#17120f',
   sun=('#fff3a6', '#ffd447', '#fff8cc')),
 'aube': dict(label='Crépuscule du matin', sky=['#4b4d86', '#7f6a9e', '#c0839b', '#ee9f8d', '#f8cf98'],
   far='#7a7390', far_hi='#9a8ba6', mid='#586a63', mid_hi='#728775', grass='#46663f', grass_hi='#5f8550', grass_lo='#34502f',
   dirt='#7d6247', dirt_lo='#5f4a36', trunk=('#3f2a20', '#5e4030', '#85604a'),
   leaf=('#1c3f35', '#2a5f45', '#468457', '#78ae72'), leaf_out='#12302a', light=(-1, -1), warm=.28,
   cloud=('#f6c6c0', '#cf8f9f'), star=False, stork='st-c', filt='saturate(1.05) brightness(.97)', bg_f='#17120f',
   sun=('#ffe9b0', '#ffb860', '#ffd9a0')),
 'soir': dict(label='Crépuscule du soir', sky=['#33265a', '#6e3a66', '#b9535a', '#ec8446', '#f9bf66'],
   far='#53405e', far_hi='#71566a', mid='#434c3a', mid_hi='#5a6a45', grass='#3a4e2e', grass_hi='#546e3d', grass_lo='#2a3a22',
   dirt='#6e5238', dirt_lo='#503b2a', trunk=('#35221a', '#523526', '#7a4e34'),
   leaf=('#18352a', '#27533a', '#427a46', '#7aa65a'), leaf_out='#10261f', light=(1, -1), warm=.5,
   cloud=('#f09a60', '#a8505a'), star=False, stork='st-c', filt='sepia(.18) saturate(1.1) brightness(.92)', bg_f='#17120f',
   sun=('#ffd890', '#ffa040', '#ffc070')),
 'nuit': dict(label='Nuit', sky=['#080d26', '#101a46', '#19285a', '#243468', '#31437a'],
   far='#1a2842', far_hi='#2a3c5c', mid='#173038', mid_hi='#244a4a', grass='#1b3830', grass_hi='#2a5240', grass_lo='#122820',
   dirt='#4a3a2c', dirt_lo='#352a20', trunk=('#1f1620', '#34263a', '#524058'),
   leaf=('#0e2a2a', '#17403a', '#26604a', '#3c8058'), leaf_out='#08201f', light=(1, -1), warm=.78,
   cloud=('#25346a', '#1b2756'), star=True, stork='st-s', filt='brightness(.78) saturate(.9)', bg_f='#17120f',
   sun=('#f4efd8', '#d5d0b4', '#fff8e0')),
}

# ---------- variantes ----------
VAR = {
 'A': dict(name='A · Le chêne protecteur', desc="Un grand chêne dont la couronne couvre Barza. Village et peupliers au loin. La version la plus fidèle à V1.",
   trunk=(14, 66, 12), canopy=[(14, 19, 17), (33, 13, 15), (30, 28, 11), (49, 23, 10), (7, 34, 9), (46, 7, 10), (20, 36, 8), (58, 14, 11), (66, 9, 8)], bg='village', extra=None, sx=40),
 'B': dict(name='B · Le noyer et les vignes', desc="Un noyer moldave, dos de Barza contre le tronc, avec des noix qui pendent. Vignes et clocher sur les collines.",
   trunk=(28, 66, 13), canopy=[(27, 17, 17), (47, 11, 13), (11, 24, 12), (44, 24, 10), (57, 19, 8), (21, 5, 10), (34, 31, 9), (62, 11, 10), (70, 7, 7)], bg='vignes', extra='noix', sx=42),
 'C': dict(name='C · Le nid vide', desc="Un arbre élancé avec un nid vide dans la fourche : clin d'œil à la quête du frère Cocostârc. Lisière de forêt au loin.",
   trunk=(13, 66, 11), canopy=[(13, 15, 16), (29, 11, 14), (7, 29, 10), (36, 25, 11), (22, 25, 10), (49, 21, 9), (42, 8, 9), (59, 13, 10), (67, 8, 7)], bg='foret', extra='nid', sx=40),
}

def tpal(t): return T[t]

# ---------- ciel ----------
def draw_sky(t, v):
    P = tpal(t); g = G(); n = len(P['sky']); hmax = 50
    for y in range(GROUND):
        f = min(y / hmax, 1) * (n - 1); i = min(int(f), n - 2); fr = f - i
        p = max(0, min(1, (fr - .45) / .55))
        for x in range(W):
            g.set(x, y, P['sky'][i + 1] if bay(x, y) < p else P['sky'][i])
    return g

def draw_sun(t, anim_frame):
    """soleil/lune : retourne (statique g, rayons g)"""
    P = tpal(t); a = G(); r = G()
    if t == 'jour': cx, cy, R = 98, 13, 6
    elif t == 'aube': cx, cy, R = 24, 40, 7
    elif t == 'soir': cx, cy, R = 98, 41, 7
    else: cx, cy, R = 96, 14, 6
    if t == 'nuit':
        a.disc(cx, cy, R, P['sun'][0])
        for (dx, dy) in [(-2, -1), (1, 2), (2, -2), (-1, 3)]:
            a.set(cx + dx, cy + dy, P['sun'][1]); a.set(cx + dx + 1, cy + dy, P['sun'][1])
        for x in range(cx - R - 3, cx + R + 4):
            for y in range(cy - R - 3, cy + R + 4):
                d = math.hypot(x - cx, y - cy)
                if R < d <= R + 2.6 and (x + y) % 2 == 0: r.set(x, y, '#4a5a98')
        return a, r
    for x in range(cx - R - 7, cx + R + 8):
        for y in range(cy - R - 7, cy + R + 8):
            d = math.hypot(x - cx, y - cy)
            if R < d <= R + 5 and (x + y) % 2 == 0: a.set(x, y, P['sun'][2])
    a.disc(cx, cy, R + 1, P['sun'][1]); a.disc(cx, cy, R, P['sun'][0])
    for k in range(8):
        ang = k * math.pi / 4 + (math.pi / 8 if anim_frame else 0)
        for L in (R + 3, R + 4, R + 5):
            r.set(int(round(cx + math.cos(ang) * L)), int(round(cy + math.sin(ang) * L)), P['sun'][1])
    return a, r

def draw_clouds(t):
    P = tpal(t); g = G()
    specs = {'jour': [(22, 13, 1.0), (70, 24, .8)], 'aube': [(40, 18, 1.0), (98, 30, .7)], 'soir': [(30, 20, 1.0), (72, 33, .8)], 'nuit': [(36, 22, 1.0)]}[t]
    for cx, cy, s in specs:
        for dx, dy, rx, ry in [(0, 0, 9, 3), (-6, 1, 6, 2.2), (6, 1, 6, 2.4), (1, -2, 5, 2.6)]:
            g.ell(int(cx + dx * s), int(cy + dy), rx * s, ry, P['cloud'][0])
        for x in range(int(cx - 12 * s), int(cx + 13 * s)):
            for y in range(cy, cy + 5):
                if g.get(x, y) and not g.get(x, y + 1): g.set(x, y, P['cloud'][1])
    return g

def draw_stars(t):
    a, b = G(), G()
    if not tpal(t)['star']: return a, b
    for i in range(34):
        x = int(nz(i, 1, 7) * (W - 6)) + 3; y = int(nz(i, 2, 7) * 38) + 2
        (a if i % 2 else b).set(x, y, '#fff6c8')
        if i % 6 == 0:
            for dx, dy in [(-1, 0), (1, 0), (0, -1), (0, 1)]: (a if i % 2 else b).set(x + dx, y + dy, '#c8c4a0')
    return a, b

# ---------- terre ----------
def far_y(x, ph=0): return 41 + 4 * math.sin(x / 17 + ph) + 2.5 * math.sin(x / 7.3 + 1.3 * ph)
def mid_y(x, ph=0): return 51 + 3 * math.sin(x / 21 + 2 * ph) + 1.5 * math.sin(x / 9 + ph)

def draw_land(t, v, key):
    P = tpal(t); V = VAR[key]; g = G()
    ph = {'A': 0.0, 'B': 1.4, 'C': 2.6}[key]
    # collines lointaines
    for x in range(W):
        y0 = int(far_y(x, ph))
        for y in range(y0, GROUND):
            c = P['far_hi'] if y == y0 else P['far']
            if y > y0 + 4 and bay(x, y) < (y - y0 - 4) / 9: c = P['mid']
            g.set(x, y, c)
    # décor lointain
    far = V['bg']
    if far == 'village':
        for hx_, w_ in [(66, 4), (73, 3), (79, 4), (101, 3)]:
            y0 = int(far_y(hx_, ph)) - 3
            g.rect(hx_, y0, w_, 3, mix('#f4e6d0', P['far'], .35 if t in ('nuit', 'soir') else 0))
            g.rect(hx_ - 1, y0 - 1, w_ + 2, 1, '#b9473a' if t not in ('nuit',) else '#5a2a34')
            if t in ('nuit', 'soir', 'aube'): g.set(hx_ + 1, y0 + 1, '#ffd36a')
        for px_ in (53, 56, 109, 112):
            y0 = int(far_y(px_, ph))
            for yy in range(y0 - 11, y0): g.set(px_, yy, P['leaf'][1]); 
            for yy in range(y0 - 11, y0 - 3): g.set(px_ + 1, yy, P['leaf'][0])
    elif far == 'vignes':
        # clocher
        cx_ = 80; y0 = int(far_y(cx_, ph))
        g.rect(cx_, y0 - 9, 4, 9, mix('#eadfc8', P['far'], .3 if t != 'jour' else 0))
        for k in range(3): g.rect(cx_ + 1 - k * 0 , y0 - 11 - k, 2 - 0, 1, '#b9473a') if k == 0 else None
        g.rect(cx_ + 1, y0 - 12, 2, 3, '#b9473a'); g.set(cx_ + 1, y0 - 13, '#b9473a')
        g.set(cx_ + 1, y0 - 6, '#2a1c14'); g.set(cx_ + 2, y0 - 6, '#2a1c14')
        if t in ('nuit', 'soir'): g.set(cx_ + 1, y0 - 6, '#ffd36a')
    elif far == 'foret':
        for x in range(60, W, 3):
            y0 = int(far_y(x, ph)); hh = 6 + int(nz(x, 3) * 5)
            for k in range(hh):
                half = int((hh - k) / 3)
                for dx in range(-half, half + 1): g.set(x + dx, y0 - hh + k + 1, P['leaf'][0] if k % 3 else P['leaf'][1])
    # collines moyennes
    for x in range(W):
        y0 = int(mid_y(x, ph))
        for y in range(y0, GROUND + 2):
            g.set(x, y, P['mid_hi'] if y == y0 else P['mid'])
    if far == 'vignes':
        for rx in range(58, 124, 5):
            for dy in range(0, 10):
                x = rx + dy // 2 - 4; y = 50 + dy
                if 0 <= x < W and y >= int(mid_y(x, ph)):
                    g.set(x, y, P['leaf'][3]); g.set(x + 1, y, P['leaf'][2])
                    if dy % 4 == 0: g.set(x - 1, y, '#6b4428')
    # sol
    for y in range(GROUND, H):
        for x in range(W):
            c = P['grass']
            r_ = nz(x, y, 3)
            if r_ < .07: c = P['grass_hi']
            elif r_ < .13: c = P['grass_lo']
            g.set(x, y, c)
    for x in range(W): g.set(x, GROUND, P['grass_hi'])
    # clairière de terre battue
    for y in range(GROUND + 1, H):
        for x in range(W):
            d = ((x - 72) / 42) ** 2 + ((y - 72) / 7.2) ** 2
            if d <= 1:
                c = P['dirt']
                if nz(x, y, 5) < .12: c = P['dirt_lo']
                if d > .72 and (x + y) % 2 == 0: c = P['grass']
                g.set(x, y, c)
    # fleurs
    for i in range(9):
        x = int(nz(i, 9, 11) * 116) + 2; y = GROUND + 3 + int(nz(i, 10, 11) * 16)
        if g.get(x, y) in (P['grass'], P['grass_hi'], P['grass_lo']):
            col = ['#d9443a', '#f2cf4a', '#f4f0e0'][i % 3]
            if t == 'nuit': col = mix(col, '#101830', .45)
            g.set(x, y, col); g.set(x, y + 1, P['grass_lo'])
    # pierres arrière du foyer
    for k in range(-7, 8):
        x = FX + k; y = FY - 1 - int(abs(k) * .12)
        if abs(k) > 2: g.set(x, y - 1, '#6b6760' if k % 2 else '#7f7b72')
    tg = G()
    # tronc
    tx, ty, tw = V['trunk']
    c0, c1, c2 = P['trunk']
    for y in range(24, ty):
        prog = (y - 24) / (ty - 24)
        half = tw / 2 + prog ** 3 * 5 + (1 if key == 'C' else 0)
        cx = tx + math.sin(y / 11.0) * 1.0
        for x in range(int(cx - half), int(cx + half) + 1):
            u = (x - (cx - half)) / (2 * half)
            col = c1
            if u < .28: col = c0
            elif u > .72: col = c2
            if nz(x, y // 3, 4) < .15: col = c0 if u < .6 else c1
            tg.set(x, y, col)
    # racines
    for dx, ln in [(-9, 5), (-6, 4), (7, 5), (10, 4)]:
        for k in range(ln):
            tg.set(tx + dx + (k if dx > 0 else -k) // 2 * 0, ty - 3 + k // 2 , c0)
    for k in range(5): tg.set(tx - 8 + k, ty - 1, c0); tg.set(tx + 8 - k, ty - 1, c1)
    # mousse
    for k in range(10):
        tg.set(tx - 6 + int(nz(k, 2, 4) * 4), ty - 4 - int(nz(k, 3, 4) * 6), P['leaf'][1])
    # nœud
    tg.rect(tx - 1, 46, 2, 2, c0); tg.set(tx, 46, '#2a1810')
    # branches visibles sous la couronne, vers Barza
    for k in range(18):
        x = tx + 4 + k; y = 33 - k // 3 + (1 if key == 'B' else 0)
        for yy in range(y, y + 3): tg.set(x, yy, c1 if yy < y + 2 else c0)
        tg.set(x, y, c2)
    return g, tg

# ---------- canopée ----------
def draw_canopy(t, key):
    P = tpal(t); V = VAR[key]; g = G(); circles = V['canopy']
    lx, ly = P['light']
    mask = {}
    for y in range(0, 46):
        for x in range(0, 70):
            best = None
            for i, (cx, cy, r) in enumerate(circles):
                ang = math.atan2(y - cy, x - cx)
                rr = r + 1.6 * math.sin(ang * 6 + i * 1.7) + 1.1 * math.sin(ang * 11 + i)
                d = math.hypot(x - cx, y - cy) / rr
                if d <= 1 and (best is None or d < best[0]): best = (d, i, cx, cy, rr)
            if best: mask[(x, y)] = best
    for (x, y), (d, i, cx, cy, rr) in mask.items():
        nx = (x - cx) / rr; ny = (y - cy) / rr
        L = -ny * .75 + nx * .5 * lx + (nz(x // 2, y // 2, 9) - .5) * .7 + (i % 3) * .05
        tone = 0 if L < -.05 else 1 if L < .32 else 2 if L < .68 else 3
        if nz(x, y, 13) < .07: tone = max(0, tone - 1)
        elif nz(x, y, 14) < .05: tone = min(3, tone + 1)
        c = P['leaf'][tone]
        edge = any((x + dx, y + dy) not in mask for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        if edge:
            below = (x, y + 1) not in mask or (x - 1, y) not in mask
            c = P['leaf_out'] if below else P['leaf'][max(tone - 1, 0)]
        g.set(x, y, c)
    if V['extra'] == 'noix':
        for (x, y) in [(20, 27), (31, 29), (14, 31), (44, 31), (26, 31), (37, 33)]:
            if (x, y) in mask or (x, y - 1) in mask:
                g.set(x, y, '#6b4a22'); g.set(x + 1, y, '#8a6532'); g.set(x, y + 1, '#4a3016')
    return g

def draw_nid(t):
    """nid vide dans la fourche (variante C) – devant la couronne"""
    P = tpal(t); g = G(); cx, cy = 25, 24
    base = ['#8a6532', '#a8803d', '#cfa65c', '#5a3d1c']
    for x in range(cx - 8, cx + 9):
        for y in range(cy, cy + 5):
            d = ((x - cx) / 8.4) ** 2 + ((y - cy - .5) / 4.2) ** 2
            if d <= 1:
                g.set(x, y, base[(x * 2 + y * 3) % 3 if nz(x, y, 2) > .3 else 3])
    for x in range(cx - 6, cx + 7): g.set(x, cy, '#3a2412')           # intérieur ombré (vide)
    for x in range(cx - 5, cx + 6): g.set(x, cy + 1 if abs(x - cx) < 4 else cy, '#2a190d')
    for dx, dy, L in [(-9, -1, 4), (8, -2, 3), (-6, 5, 3), (4, 5, 4)]:
        for k in range(L): g.set(cx + dx + k * (1 if dx < 0 else -1) // 1, cy + dy + (k // 2) * (1 if dy > 0 else -1), '#cfa65c')
    # fourche en dessous
    for k in range(7):
        g.rect(cx - 2 + k // 3, cy + 5 + k, 4, 1, P['trunk'][1]); g.set(cx - 2 + k // 3, cy + 5 + k, P['trunk'][0])
    return g

# ---------- feu ----------
def flame(f):
    gs = {'o': G(), 'm': G(), 'c': G()}
    tongues = [[(0, 17, 6, 0), (-5, 9, 3, -1), (5, 11, 3, 1)],
               [(0, 14, 6, 1), (-5, 11, 3, 0), (5, 8, 3, -1)],
               [(0, 18, 6, -1), (-5, 8, 3, -1), (5, 12, 3, 0)]][f]
    for key, sw, sh_, col in (('o', 1, 1, '#d9421e'), ('m', .72, .72, '#f58f26'), ('c', .42, .55, '#ffe27a')):
        for dx, h, hw, sh in tongues:
            hh = h * sh_
            for k in range(int(hh)):
                fr = k / hh
                half = hw * sw * (1 - fr ** 1.55)
                cx = FX + dx * (1 if key == 'o' else .85) + sh * fr * 2.2
                for x in range(int(round(cx - half)), int(round(cx + half)) + 1):
                    gs[key].set(x, FY - 2 - k, col)
    out = G()
    for key in ('o', 'm', 'c'):
        for y in range(H):
            for x in range(W):
                if gs[key].p[y][x]: out.p[y][x] = gs[key].p[y][x]
    return out

def fire_front(t):
    P = tpal(t); g = G()
    for k in range(-8, 9):                                  # pierres devant
        x = FX + k; y = FY + 2 - int(abs(k) * .1) + (1 if abs(k) < 6 else 0)
        if abs(k) % 3 != 2:
            g.rect(x, y - 1, 2, 2, '#8a867c'); g.set(x, y - 1, '#a9a59a'); g.set(x + 1, y, '#5f5b55')
    for (dx, rot) in ((-1, 1), (1, -1)):                    # bûches croisées
        for k in range(-7, 8):
            x = FX + k; y = FY - 1 + int(k * .22 * rot)
            g.set(x, y, '#6b4428'); g.set(x, y + 1, '#4a2f1b'); g.set(x, y - 1, '#8d5e36') if k % 2 else None
    for x in range(FX - 4, FX + 5):
        if nz(x, 1, 5) < .5: g.set(x, FY - 2, '#ffb43a')
    return g

def glow_layers():
    a, b = G(), G()
    for y in range(H):
        for x in range(W):
            d = math.hypot(x - FX, (y - FY + 6) * 1.4)
            if d < 9: a.set(x, y, '#ff9a2e')
            elif d < 19 and (x + y) % 2 == 0: b.set(x, y, '#ff9a2e')
    return a, b

def spark_group(t):
    outs = []
    cfg = [(-4, -26, 2.6, 0, '#ffd27a'), (3, -32, 3.1, -1.1, '#ff9a3a'), (7, -22, 2.2, -0.5, '#ffe9a8'),
           (-8, -36, 3.6, -2.0, '#ff9a3a'), (1, -28, 2.9, -1.7, '#ffd27a')]
    for i, (dx, dy, dur, dl, c) in enumerate(cfg):
        x = FX + (-3, 2, 5, -5, 0)[i]
        outs.append('<g class="sp" style="--dx:%dpx;--dy:%dpx;--t:%.1fs;--d:%.1fs"><rect x="%d" y="%d" width="1" height="1" fill="%s"/>%s</g>' %
                    (dx, dy, dur, dl, x, FY - 12, c, '<rect x="%d" y="%d" width="1" height="1" fill="%s"/>' % (x, FY - 11, c) if i % 2 else ''))
    return ''.join(outs)

def frame():
    g = G(); D = '#2a1810'; OC = '#c8902e'; RD = '#a3322b'; BR = '#3a2216'
    for x in range(W):
        for y in (0, H - 1): g.set(x, y, D)
        for y in (1, 2, H - 3, H - 2):
            seg = (x // 3) % 2
            g.set(x, y, OC if seg == 0 else RD)
        for y in (3, H - 4): g.set(x, y, BR)
    for y in range(H):
        for x in (0, W - 1): g.set(x, y, D)
        for x in (1, 2, W - 3, W - 2):
            seg = (y // 3) % 2
            g.set(x, y, OC if seg == 0 else RD)
        for x in (3, W - 4): g.set(x, y, BR)
    for cx, cy in ((4, 4), (W - 5, 4), (4, H - 5), (W - 5, H - 5)):
        for dx in range(-3, 4):
            for dy in range(-3, 4):
                if abs(dx) + abs(dy) <= 3 and 0 <= cx + dx < W:
                    g.set(cx + dx, cy + dy, OC if abs(dx) + abs(dy) < 3 else D)
        g.set(cx, cy, RD)
    return g

def front_grass(t):
    P = tpal(t); g = G()
    for x in range(4, W - 4):
        h = int(nz(x, 4, 21) * 4)
        if nz(x, 5, 21) < .6:
            for k in range(h):
                g.set(x, H - 5 - k, P['grass_lo'] if k < h - 1 else P['grass'])
    return g

def log_stork(t, sx):
    P = tpal(t); g = G(); x0, x1 = sx - 6, sx + 38
    bark = ['#6b4428', '#8d5e36', '#4a2f1b']
    for x in range(x0, x1):
        for y in range(62, 68):
            c = bark[0]
            if y == 62: c = bark[1]
            elif y >= 66: c = bark[2]
            elif nz(x // 2, y, 6) < .13: c = bark[2]
            g.set(x, y, c)
    for y in range(62, 68):                                  # bouts arrondis
        g.set(x0, y, None if y in (62, 67) else '#d7b27a'); g.set(x0 + 1, y, '#d7b27a' if y in (64, 65) else bark[0])
        g.set(x1 - 1, y, None if y in (62, 67) else bark[2])
    g.set(x0 + 2, 64, '#a8803d'); g.set(x0 + 1, 64, '#a8803d'); g.set(x0 + 1, 65, '#a8803d')
    return g

# ---------- assemblage v2 ----------
SPR = {}
def load_sprites(cdir):
    out = ''
    for sid, fn in (('st-c', 'contente'), ('st-s', 'endormie')):
        s = open('%s/%s.svg' % (cdir, fn), encoding='utf-8').read()
        inner = re.sub(r'^<svg[^>]*>', '', s.strip()); inner = re.sub(r'</svg>\s*$', '', inner)
        out += '<symbol id="%s" viewBox="0 0 32 33">%s</symbol>' % (sid, inner)
        pix = {}
        for m in re.finditer(r'<rect x="(-?\d+)" y="(-?\d+)" width="1\.04" height="1\.04" fill="(#[0-9a-fA-F]+)"', inner):
            pix[(int(m.group(1)), int(m.group(2)))] = m.group(3).lower()
        SPR[sid] = pix
    return '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' + out + '</svg>'

OUT_C = '#24160f'

def outline(g, dark='#120a06', k=.55):
    src = [row[:] for row in g.p]
    for y in range(H):
        for x in range(W):
            c = src[y][x]
            if c is None: continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                xx, yy = x + dx, y + dy
                if 0 <= xx < W and 0 <= yy < H and src[yy][xx] is None:
                    g.p[y][x] = mix(c, dark, k); break

def quantize(grids, n):
    cnt = {}
    for g in grids:
        for row in g.p:
            for c in row:
                if c: cnt[c] = cnt.get(c, 0) + 1
    pal = [c for c, _ in sorted(cnt.items(), key=lambda kv: -kv[1])[:n]]
    rgb = [hx(c) for c in pal]; cache = {}
    def near(c):
        if c in cache: return cache[c]
        r = hx(c); best = min(range(len(pal)), key=lambda i: sum((r[j] - rgb[i][j]) ** 2 for j in range(3)))
        cache[c] = pal[best]; return pal[best]
    for g in grids:
        for y in range(H):
            for x in range(W):
                if g.p[y][x]: g.p[y][x] = near(g.p[y][x])

def sky_bands(t):
    P = tpal(t); g = G(); n = len(P['sky']); bh = GROUND // n + 1
    for y in range(GROUND):
        i = min(y // bh, n - 1); r = y % bh
        for x in range(W):
            c = P['sky'][i]
            if i < n - 1 and r >= bh - 3:
                rr = r - (bh - 3)
                if (rr == 0 and (x + y) % 4 == 0) or (rr == 1 and (x + y) % 2 == 0) or (rr == 2 and (x + y) % 4 != 0): c = P['sky'][i + 1]
            g.set(x, y, c)
    return g

def stars4(t):
    a, b = G(), G()
    if not tpal(t)['star']: return a, b
    for i in range(14):
        x = int(nz(i, 1, 17) * (W - 10)) + 5; y = int(nz(i, 2, 17) * 36) + 3
        tgt = a if i % 2 else b
        tgt.set(x, y, '#fffbe0')
        if i % 3 == 0:
            for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)): tgt.set(x + dx, y + dy, '#d8d4a8')
    for i in range(30):
        x = int(nz(i, 5, 19) * (W - 4)) + 2; y = int(nz(i, 6, 19) * 40) + 2
        (a if i % 2 else b).set(x, y, '#aab4d8')
    return a, b

LIT = {'jour': .18, 'aube': .55, 'soir': .85, 'nuit': 1.0}

def rim_layers(sid, sx, sy):
    pix = SPR[sid]; edge, body, dark = G(), G(), G()
    for (x, y), c in pix.items():
        if c == OUT_C: continue
        X, Y = sx + x, sy + y
        r1 = (x + 1, y) not in pix or pix[(x + 1, y)] == OUT_C
        r2 = (x + 2, y) not in pix or pix[(x + 2, y)] == OUT_C
        if r1:
            edge.set(X, Y, '#ffb040')
        elif r2 and (x + y) % 2 == 0:
            edge.set(X, Y, '#ffb040')
        elif x >= 14 and y >= 14 and (x + y) % 2 == 0:
            body.set(X, Y, '#ff8a20')
        if x <= 11 and (x + y) % 2 == 1 and (x - 1, y) in pix: dark.set(X, Y, '#0c1030')
    return edge, body, dark

def shadows(t, sx, key):
    a, b = G(), G()
    for y in range(66, 74):
        for x in range(sx - 14, sx + 40):
            d = ((x - (sx + 11)) / 26.0) ** 2 + ((y - 69.5) / 3.0) ** 2
            if d <= 1 and (d <= .55 or (x + y) % 2 == 0): a.set(x, y, '#05030a')
    tx, ty, tw = VAR[key]['trunk']
    for y in range(63, 72):
        for x in range(tx - 12, tx + 18):
            d = ((x - (tx + 2)) / 15.0) ** 2 + ((y - 66.5) / 3.0) ** 2
            if d <= 1 and (d <= .5 or (x + y) % 2 == 0): b.set(x, y, '#05030a')
    return a, b

def fg_leaves(t):
    P = tpal(t); g = G(); dark = mix(P['leaf'][0], '#000000', .4)
    mid = mix(P['leaf'][1], '#000000', .35); hi = mix(P['leaf'][2], '#000000', .3)
    clumps = [(120, 2, 16), (106, -5, 12), (122, 19, 10), (94, -7, 8), (-3, 76, 9), (4, 86, 11), (116, 88, 11), (124, 78, 9)]
    for i, (cx, cy, r) in enumerate(clumps):
        for y in range(0, H):
            for x in range(0, W):
                ang = math.atan2(y - cy, x - cx)
                rr = r + 1.3 * math.sin(ang * 7 + i) + .9 * math.sin(ang * 13 + i * 2)
                d = math.hypot(x - cx, y - cy) / rr
                if d <= 1:
                    c = dark if d > .62 else mid
                    if d < .5 and nz(x, y, 31) < .1: c = hi
                    g.set(x, y, c)
    return g

def mist(t):
    P = tpal(t); g = G(); col = P['sky'][-1] if t != 'nuit' else '#4a5a88'
    for y in range(40, 56):
        dens = 1 - abs(y - 48) / 8.0
        if dens <= 0: continue
        for x in range(W):
            n_ = nz(x // 4, y // 2, 41)
            if n_ < dens * .65 and bay(x, y) < dens: g.set(x, y, col)
    return g

def vignette():
    g = G()
    for y in range(H):
        for x in range(W):
            d = math.hypot((x - W / 2) / (W / 2), (y - H / 2) / (H / 2))
            if d > 1.05 and bay(x, y) < (d - 1.05) * 1.1: g.set(x, y, '#000000')
    return g

def owl():
    rows = ["b.bbb.b", "bbbbbbb", "bYKbKYb", "bbbOobb", "bbwwwbb", ".bwwwb.", "..b.b.."]
    col = {'b': '#5a4430', 'Y': '#ffd23f', 'K': '#140c08', 'O': '#d98a2a', 'w': '#cdbb98', 'o': '#d98a2a'}
    g = G(); g2 = G()
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch != '.':
                g.set(46 + x, 22 + y, col[ch])
                g2.set(46 + x, 22 + y, col['b'] if ch in 'YK' else col[ch])
    return g, g2

def birds_svg(t):
    if t == 'nuit': return ''
    col = {'jour': '#2c3a4a', 'aube': '#3a2a4a', 'soir': '#2a1a2a'}[t]
    f1 = 'M0 1h1v1h-1zM1 0h1v1h-1zM2 1h1v1h-1zM3 0h1v1h-1zM4 1h1v1h-1z'
    f2 = 'M0 0h1v1h-1zM1 1h1v1h-1zM2 1h1v1h-1zM3 1h1v1h-1zM4 0h1v1h-1z'
    return ('<g class="bird"><g transform="translate(0,22)"><path class="b1" fill="%s" d="%s"/><path class="b2" fill="%s" d="%s"/></g></g>' % (col, f1, col, f2) +
            '<g class="bird b2g"><g transform="translate(0,28)"><path class="b1" fill="%s" d="%s"/><path class="b2" fill="%s" d="%s"/></g></g>' % (col, f1, col, f2))

def scene(key, t, uid, style):
    P = tpal(t); V = VAR[key]; sx = V['sx']; sy = 33
    sky = sky_bands(t) if style == 'R3' else draw_sky(t, key)
    sa, sr0 = draw_sun(t, 0); _, sr1 = draw_sun(t, 1)
    cl = draw_clouds(t)
    if style == 'R3':
        outline(cl, '#2a2040' if t != 'jour' else '#5a86a8', .4)
    sta, stb = stars4(t) if style == 'R3' else draw_stars(t)
    land, trunk = draw_land(t, key, key)
    canopy = draw_canopy(t, key)
    glow_in, glow_out = glow_layers()
    ff = fire_front(t); lg = log_stork(t, sx); fg = front_grass(t)
    for gg in (land, trunk, canopy, lg, fg):
        warm(gg, FX, FY - 6, 62, P['warm'])
    warm(ff, FX, FY - 6, 20, P['warm'])
    if style == 'R3':
        for gg in (trunk, lg, ff): outline(gg)
    sh_a, sh_b = shadows(t, sx, key)
    edge, body, dark = rim_layers(P['stork'], sx, sy)
    if style == 'R3':
        quantize([sky, land, trunk, canopy, lg, ff, fg], 40)
    S = ['<svg class="sc t-%s k-%s st-%s" viewBox="0 0 %d %d" shape-rendering="crispEdges" role="img" aria-label="%s">' % (t, key, style, W, H, P['label'])]
    S.append('<g>%s</g>' % sky.paths())
    if P['star']:
        S.append('<g class="tw1">%s</g><g class="tw2">%s</g>' % (sta.paths(), stb.paths()))
        S.append('<path class="shoot" fill="#fff6c8" d="M0 0h1v1h-1zM-1 -1h1v1h-1zM-2 -2h1v1h-1z"/>')
    S.append('<g class="sun">%s<g class="ray1">%s</g><g class="ray2">%s</g></g>' % (sa.paths(), sr0.paths(), sr1.paths()))
    S.append('<g class="cloud">%s</g>' % cl.paths())
    if style == 'R2': S.append(birds_svg(t))
    S.append('<g>%s</g>' % land.paths())
    if style == 'R2':
        S.append('<g class="mist" opacity=".5">%s</g>' % mist(t).paths())
    S.append('<g>%s</g>' % trunk.paths())
    S.append('<g class="shd" opacity=".34">%s</g><g class="shd2" opacity=".30">%s</g>' % (sh_a.paths(), sh_b.paths()))
    S.append('<g class="canopy">%s</g>' % canopy.paths())
    if style == 'R2' and t == 'nuit':
        o1, o2 = owl()
        S.append('<g class="owl"><g class="o1">%s</g><g class="o2">%s</g></g>' % (o1.paths(), o2.paths()))
    k = {'jour': .35, 'aube': .75, 'soir': .95, 'nuit': 1}[t]
    S.append('<g opacity="%.2f"><g class="gl2">%s</g><g class="gl1">%s</g></g>' % (k, glow_out.paths().replace('fill="', 'fill-opacity=".26" fill="'), glow_in.paths().replace('fill="', 'fill-opacity=".30" fill="')))
    S.append('<g class="stork"><g style="filter:%s"><use href="#%s" x="%d" y="%d" width="32" height="33"/></g>'
             '<g opacity="%.2f"><g class="rim"><g fill-opacity=".92">%s</g><g fill-opacity=".38">%s</g></g></g><g opacity="%.2f" fill-opacity=".22">%s</g></g>' %
             (P['filt'], P['stork'], sx, sy, LIT[t], edge.paths().replace('fill="', 'fill="'), body.paths(), .9 if t in ('nuit', 'soir') else .4, dark.paths()))
    S.append('<g>%s</g>' % lg.paths())
    for i in range(3): S.append('<g class="fl f%d">%s</g>' % (i + 1, flame(i).paths()))
    S.append('<g>%s</g>' % ff.paths())
    S.append(spark_group(t))
    if t in ('soir', 'nuit', 'aube'):
        pts = [(70, 56), (82, 58), (60, 60), (106, 57)] + ([(52, 52), (96, 54), (112, 60), (40, 58)] if style == 'R2' else [])
        for i, (x, y) in enumerate(pts):
            S.append('<rect class="lu" style="--d:%.1fs" x="%d" y="%d" width="1" height="1" fill="#d8f56a"/>' % (-i * 1.1, x, y))
    if t == 'jour':
        S.append('<g class="vent"><path fill="#ffffffcc" d="M30 44h5v1h-5zM35 43h4v1h-4zM39 42h3v1h-3z"/></g>')
    S.append('<g class="drift"><rect x="22" y="38" width="2" height="1" fill="%s"/><rect x="23" y="39" width="1" height="1" fill="%s"/></g>' % (P['leaf'][3], P['leaf'][2]))
    S.append('<g>%s</g>' % fg.paths())
    if style == 'R2':
        S.append('<g class="fgl">%s</g>' % fg_leaves(t).paths())
        S.append('<g opacity=".28">%s</g>' % vignette().paths())
    S.append('</svg>')
    return ''.join(S)
