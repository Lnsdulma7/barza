# Skins des 11 autres fêtes (validés au fil du 2026-12-17). Importé par gen_skins.py.
# Importé par gen-skins.py.
import math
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
def ell(g, cx, cy, rx, ry, c, test=None):
    for y in range(16):
        for x in range(16):
            if ((x-cx)/rx)**2 + ((y-cy)/ry)**2 <= 1 and (test is None or test(x, y)): g[y][x] = c
def line(g, pts, c):
    for x, y in pts:
        if 0 <= x < 16 and 0 <= y < 16: g[y][x] = c
def diag(x0, y0, n, dx=1, dy=-1): return [(x0+i*dx, y0+i*dy) for i in range(n)]

# --- Anul Nou ---
def ceas():
    g = G(); ell(g, 7.5, 8.5, 6.2, 6.2, 'O'); ell(g, 7.5, 8.5, 5, 5, 'W')
    line(g, [(7,4),(8,4)], 'R'); line(g, [(7,13),(8,13)], 'R'); line(g, [(3,8),(3,9)], 'R'); line(g, [(12,8),(12,9)], 'R')
    line(g, [(7,5),(7,6),(7,7),(7,8),(8,8),(8,5),(8,6),(8,7)], '#'); line(g, [(9,7),(10,6)], 'N')
    line(g, [(2,1),(3,1),(1,2),(2,2),(3,2),(12,1),(13,1),(12,2),(13,2),(14,2)], 'Y')
    return outline(g)
def cupa():
    return outline(rows(['', '......W..W', '..W....W', '..yyyyyyyyyyy', '..yWyyyWyyyyy', '...yyyyyyWyy', '....yyyyyyy', '......bbb',
                         '.......b', '.......b', '.......b', '.......b', '.....bbbbb', '....bbbbbbb']))
def petarda():
    g = G()
    for i in range(8):
        x, y = 3+i, 13-i
        for dx, dy in ((0,0),(1,0),(0,-1),(1,-1),(-1,0),(0,1)):
            xx, yy = x+dx, y+dy
            if 0 <= xx < 16 and 0 <= yy < 16: g[yy][xx] = 'Y' if i in (1, 5) else 'R'
    g[12][4] = 'r'; g[11][5] = 'r'
    line(g, [(12,4),(12,3),(13,2)], 'N'); line(g, [(14,1),(13,0),(15,1),(14,0),(15,0)], 'y'); g[1][13] = 'Y'
    return outline(g)
# --- Crăciun (ancien style) ---
sfesnic = rows(['.......y', '......yYy', '......yYy', '.......y', '.......M', '......WWW', '......WWw', '......WWw',
                '......WWw', '......WWw', '......WWw', '....YYYYYYY', '.....yYYYY', '......YYY', '....YYYYYYY'])
def clopotel():
    g = G(); ell(g, 7.5, 9, 5.2, 5.2, 'Y'); ell(g, 6, 7.5, 1.5, 1.2, 'y')
    line(g, [(4,10),(5,11),(6,11),(7,11),(8,11),(9,11),(10,11),(11,10)], 'N'); line(g, [(7,12),(8,12)], '#')
    line(g, [(6,2),(7,2),(8,2),(9,2),(5,1),(10,1),(6,3),(9,3),(7,3),(8,3)], 'R')
    return outline(g)
cana = rows(['', '......M..M', '.....M..M', '......M..M', '...VVVVVVVV', '...VvVVVVVVVVV', '...VvVVVVVV..V', '...VvVVVVVV..V',
             '...VvOOVVVV..V', '...VOyOVVVVVVV', '...VvOOVVVV', '...VVVVVVVV', '....VVVVVV'])
# --- Boboteaza ---
aghiasma = rows(['', '.......nn', '.......BB', '.......BB', '......BBBB', '.....BBBBBB', '.....BbBBBB', '.....BbWYWB',
                 '.....BbYYYB', '.....BbWYWB', '.....BbBBBB', '.....BBBBBB', '.....BBBBBB'])
cruce = rows(['', '......bbbb', '......bWbB', '......bWbB', '......bbBB', '.bbbbbbWbBBBBBB', '.bWWWWWWWWWWWWB', '.bbbbbbWbBBBBBB',
              '......bWbB', '......bWbB', '......bWbB', '......bWbB', '......bWbB', '......bbBB'])
def busuioc():
    g = G()
    line(g, [(7,14),(7,13),(7,12),(8,11),(8,10),(8,9),(8,8),(8,7),(8,6),(8,5),(8,4),(8,3)], 'G')
    for x, y, c in ((6,10,'g'),(5,10,'G'),(6,11,'G'),(9,8,'g'),(10,8,'G'),(10,7,'g'),(6,7,'g'),(5,6,'G'),(7,6,'g'),(9,5,'g'),(10,4,'G'),(7,3,'g'),(8,2,'g'),(9,2,'G'),(8,1,'g'),(10,10,'g'),(11,10,'G'),(9,11,'g'),(5,8,'g'),(6,8,'G')):
        g[y][x] = c
    line(g, [(6,13),(7,13),(8,13),(6,14),(8,14)], 'R')
    return outline(g)
# --- Ziua Femeii ---
lalea = rows(['', '.....R.R.R', '.....RRrRR', '.....RrRRR', '.....RrRRR', '......RRR', '.......G', '.......G',
              '...gg..G..g', '....gG.G.Gg', '.....gGGG', '.......G', '.......G', '.......G'])
vaza = rows(['', '...p...R...p', '..ppp.RrR.ppp', '...p...R...p', '...G...G...G', '....G..G..G', '.....G.G.G', '......GGG',
             '.....BBBBB', '....BbBBBBB', '....BbBBBBB', '....BBBBBBB', '.....BBBBB', '......BBB'])
def oglinda():
    g = G(); ell(g, 7.5, 6, 5.3, 5.3, 'p'); ell(g, 7.5, 6, 4, 4, 'B')
    line(g, [(5,4),(6,3),(5,5),(6,4)], 'b'); line(g, [(7,1),(3,3),(12,3),(2,7),(13,7)], 'R'); line(g, [(7,11)], 'p')
    for y in (12, 13, 14): g[y][7] = 'p'; g[y][8] = 'v'
    return outline(g)
# --- Paște ---
def ou(cols):
    g = G(); ell(g, 7.5, 8.5, 5, 6.3, cols[0])
    if len(cols) > 1:
        for y in range(16):
            for x in range(16):
                if g[y][x] != '.':
                    if y in (6, 11): g[y][x] = cols[1]
                    if y in (8, 9) and (x + y) % 2 == 0: g[y][x] = cols[2]
                    if y in (8, 9) and (x + y) % 2 == 1: g[y][x] = cols[3]
    line(g, [(5,6),(5,7),(6,5)], 'r'); g[6][5] = 'W'
    return outline(g)
ou_rosu = ou('R')
def ou_incondeiat():
    g = G(); ell(g, 7.5, 8.5, 5, 6.3, 'R')
    for x in range(16):
        if g[6][x] != '.': g[6][x] = 'Y'
        if g[11][x] != '.': g[11][x] = 'Y'
        for y in (8, 9):
            if g[y][x] != '.': g[y][x] = 'W' if (x % 3 == 0) else ('k' if x % 3 == 1 else 'R')
    line(g, [(7,3),(8,3),(7,14),(8,14)], 'W')
    return outline(g)
def pasca():
    g = G(); ell(g, 7.5, 8.5, 6.5, 5.2, 'O')
    for x in range(16):
        for y in range(16):
            if g[y][x] == 'O' and (x + y) % 2: g[y][x] = 'n'
    ell(g, 7.5, 8.5, 4.2, 3, 'W')
    line(g, [(7,7),(8,7),(7,8),(8,8),(7,9),(8,9),(7,10),(8,10),(5,8),(6,8),(9,8),(10,8)], 'O')
    return outline(g)
# --- Paștele Blajinilor ---
ulcior = rows(['', '......nnnn', '.......nn', '.......nn..NN', '......nnnn...N', '.....nnnnnn..N', '....nnOnnnnn.N', '....nOnnnnnnNN',
               '....nOnRRRnn', '....nnnnnnnn', '....nnnnnnnn', '.....nnnnnn', '......NNNN'])
stergar = rows(['', '...wwwwwwwwww', '...WWWWWWWWWW', '...WWWWWWWWWW', '...WWWWWWWWWW', '...WWWWWWWWWW', '...WWWWWWWWWW', '...WWWWWWWWWW',
                '...RWRWRWRWRW', '...WRkRWRkRWR', '...RWRWRWRWRW', '...WWWWWWWWWW', '...R.R.R.R.R.', '...R.R.R.R.R'])
def colac():
    g = G(); ell(g, 7.5, 8, 6.5, 6, 'O'); ell(g, 7.5, 8, 2.6, 2.3, '.')
    for y in range(16):
        for x in range(16):
            if g[y][x] == 'O' and (x - y) % 3 == 0: g[y][x] = 'n'
            elif g[y][x] == 'O' and (x - y) % 3 == 1: g[y][x] = 'y'
    return outline(g)
# --- Ziua Victoriei (sobre) ---
garoafa = rows(['', '......RrRR', '.....RrRRrR', '.....RRrRRR', '......RRR', '.......G', '.......G', '.......G',
                '....G..G', '.....G.G', '......GG', '.......G', '.......G', '.......G'])
flacara = rows(['.......r', '.......r', '......rRr', '......RyR', '.....RyyR', '.....RyYyR', '....RyYYyR', '....RyYYyR',
                '.....RyyR', '......RR', '....MMMMMM', '...mMMMMMMm', '....MMMMMM', '.....MMMM'])
def lauri():
    g = G()
    for a in range(125, 416, 9):
        t = math.radians(a)
        sx, sy = round(7.5 + 5 * math.cos(t)), round(7 - 5 * math.sin(t))
        g[sy][sx] = 'G'
        rr = 6.2 if (a // 9) % 2 else 3.9
        lx, ly = round(7.5 + rr * math.cos(t)), round(7 - rr * math.sin(t))
        if 0 <= lx < 16 and 0 <= ly < 16: g[ly][lx] = 'g'
    line(g, [(7,12),(8,12),(6,13),(9,13),(5,14),(10,14),(7,13),(8,13)], 'R')
    return outline(g)
# --- Independența ---
scut = (['..UUUUYYYYRRRR', '..UUUUYYYYRRRR', '..UUUUYYYYRRRR', '..UUUUYOOYRRRR', '..UUUUYOOYRRRR', '..UUUUYYYYRRRR', '..UUUUYYYYRRRR', '...UUUYYYYRRR',
             '....UUYYYYRR', '.....UYYYYR', '......YYYY', '.......YY'])
scut = [r for r in [''] + scut]
def artificii():
    g = G(); cols = 'YrBgy'
    for i in range(12):
        t = i / 12 * math.pi * 2
        for r in (2, 3, 4, 5, 6):
            x, y = round(7.5 + r * math.cos(t)), round(6.5 + r * math.sin(t))
            if 0 <= x < 16 and 0 <= y < 16 and (r % 2 == 0 or r == 5): g[y][x] = cols[i % 5]
    g[6][7] = g[7][8] = g[6][8] = g[7][7] = 'W'
    line(g, [(7,13),(7,14),(7,15)], 'M')
    return outline(g)
stegulet = rows(['', '...N', '...NUUUYYYRRR', '...NUUUYYYRRR', '...NUUUYOYRRR', '...NUUUYYYRRR', '...NUUUYYYRRR', '...N', '...N',
                 '...N', '...N', '...N', '...N', '..NNN'])
# --- Limba noastră ---
def pana_scris():
    g = G()
    for t in range(10):
        x, y = 4 + t, 11 - t
        g[y][x] = 'w'
        for dx, dy in ((0,-1),(-1,-1),(1,0),(-1,-2)):
            xx, yy = x+dx, y+dy
            if 0 <= xx < 16 and 0 <= yy < 16 and t > 1: g[yy][xx] = 'W'
    line(g, [(3,12),(2,13)], 'k')
    for x, y in ((1,14),(2,14),(3,14),(4,14),(2,15),(3,15)): g[y][x] = 'K'
    return outline(g)
carte = rows(['', '', '', '..WWWWW.WWWWW', '.WWwwwWNWwwwWW', '.WWWWWWNWWWWWW', '.WwwwWWNWwwwWW', '.WWWWWWNWWWWWW',
              '.WwwwwWNWwwwwW', '.WWWWWWNWWWWWW', '.WWwwwWNWwwwWW', '.WWWWWWNWWWWWW', '.RRRRRRRRRRRRR', '...RRR....RRR'])
def creion():
    g = G()
    for i in range(10):
        x, y = 3 + i, 12 - i
        for dx, dy in ((0,0),(1,0),(0,-1),(1,-1)):
            xx, yy = x+dx, y+dy
            if 0 <= xx < 16 and 0 <= yy < 16: g[yy][xx] = 'Y' if i < 8 else 'p'
        if i == 7:
            for dx, dy in ((0,0),(1,0),(0,-1),(1,-1)): g[y+dy][x+dx] = 'M'
    line(g, [(2,13),(3,13),(2,12)], 'O'); g[14][1] = '#'; g[13][2] = 'O'; g[12][4] = 'y'; g[11][5] = 'y'
    return outline(g)
# --- Hram Chișinău ---
def lampion():
    g = G(); ell(g, 7.5, 8, 5.5, 4.5, 'R')
    for y in range(16):
        for x in range(16):
            if g[y][x] == 'R' and x in (5, 10): g[y][x] = 'r'
    line(g, [(5,3),(6,3),(7,3),(8,3),(9,3),(10,3),(5,13),(6,13),(7,13),(8,13),(9,13),(10,13)], 'Y')
    line(g, [(7,1),(8,1),(7,2),(8,2)], 'M'); line(g, [(7,14),(8,14),(7,15)], 'Y')
    return outline(g)
placinta = rows(['', '', '', '', '......OOOO', '....OOyyyyOO', '...OyyOyyOyyO', '..OyyyOyyyOyyO', '..OyyOyyyyyOyO', '..nOyyyyyyyyOn',
                 '...nOOOOOOOOn', '....nnnnnnnn'])
sabia = rows(['.......W', '......WSW', '......WS', '......WS', '......WS', '......WS', '......WS', '......WS',
              '......WS', '...YYYYYYYY', '...Y..RR..Y', '.......NN', '.......NN', '.......NN', '......YYYY'])
# --- Ziua Barzei ---
def pana_barza():
    g = G()
    for t in range(12):
        x, y = 2 + t, 13 - t
        g[y][x] = 'S' if t < 3 else 'w'
        if t >= 2:
            band = 'M' if t >= 8 else 'W'
            for dx, dy in ((0,-1),(-1,-1),(1,0),(0,-2),(-1,-2)):
                xx, yy = x+dx, y+dy
                if 0 <= xx < 16 and 0 <= yy < 16 and (t < 11 or dy > -2): g[yy][xx] = band
    g[13][2] = 'R'; g[14][1] = 'R'
    return outline(g)
cuib = rows(['', '', '', '', '', '....W.WW.W', '...WWWWWWWW', '..NnNnNnNnNnN', '.nNnNnNnNnNnNn', '.NnNNnNnNNnNnN', '..nNnNnNnNnNn',
             '...NnNnNnNnN', '.N..nnnnnn..N'])
def ou_barza():
    g = G(); ell(g, 7.5, 7.5, 4.6, 5.8, 'W'); line(g, [(5,4),(5,5),(6,3)], 'W')
    for x, y in ((9,6),(10,9),(6,10),(8,11)): g[y][x] = 'w'
    for x in range(1, 15): g[14][x] = 'N' if x % 2 else 'n'
    for x in range(2, 14): g[13][x] = 'n' if x % 2 else 'N'
    return outline(g)

def O(f): return outline(f) if isinstance(f, list) else f
SKINS2 = {
  'anul-nou': [('sablier', 'Ceasul de miezul nopții', 'Horloge de minuit', ceas()), ('potion', 'Cupă de șampanie', 'Coupe de champagne', cupa()), ('ardei', 'Petardă', 'Pétard', petarda())],
  'craciun-vechi': [('lanterne', 'Sfeșnic', 'Bougeoir de veillée', outline(sfesnic)), ('fer', 'Clopoțel', 'Grelot', clopotel()), ('potion', 'Cană de vin fiert', 'Tasse de vin chaud', outline(cana))],
  'boboteaza': [('potion-verte', 'Aghiasmă', 'Fiole d’eau bénite', outline(aghiasma)), ('bouclier', 'Cruce de gheață', 'Croix de glace', outline(cruce)), ('plume', 'Busuioc', 'Brin de basilic', busuioc())],
  'ziua-femeii': [('plume', 'Lalea', 'Tulipe', outline(lalea)), ('potion-verte', 'Vază cu flori', 'Vase de fleurs', outline(vaza)), ('miroir', 'Oglinjoară', 'Miroir de poche fleuri', oglinda())],
  'paste': [('potion', 'Ou roșu', 'Œuf rouge', ou_rosu), ('bouclier', 'Ou încondeiat', 'Œuf peint', ou_incondeiat()), ('potion-verte', 'Pască', 'Pască (gâteau de Pâques)', pasca())],
  'blajini': [('potion-verte', 'Ulcior', 'Cruche d’eau', outline(ulcior)), ('plume', 'Ștergar', 'Serviette brodée', outline(stergar)), ('bouclier', 'Colac', 'Pain tressé en couronne', colac())],
  'ziua-victoriei': [('plume', 'Garoafă', 'Œillet', outline(garoafa)), ('lanterne', 'Flacăra amintirii', 'Flamme du souvenir', outline(flacara)), ('bouclier', 'Cunună de lauri', 'Couronne de laurier', lauri())],
  'independenta': [('bouclier', 'Scut tricolor', 'Écu tricolore', outline(rows(scut))), ('lanterne', 'Artificii', 'Feu d’artifice', artificii()), ('epee', 'Steguleț', 'Petit drapeau', outline(stegulet))],
  'limba-noastra': [('plume', 'Pană de scris', 'Plume d’écrivain', pana_scris()), ('lanterne', 'Carte deschisă', 'Livre ouvert', outline(carte)), ('aiguille', 'Creion', 'Crayon', creion())],
  'hram-chisinau': [('lanterne', 'Lampion', 'Lampion', lampion()), ('potion', 'Plăcintă', 'Plăcintă', outline(placinta)), ('epee', 'Sabia lui Ștefan', 'Épée d’Étienne le Grand', outline(sabia))],
  'ziua-barza': [('plume', 'Pană de barză', 'Plume de cigogne', pana_barza()), ('bouclier', 'Cuib', 'Nid', outline(cuib)), ('potion', 'Ou de barză', 'Œuf de cigogne', ou_barza())],
}
