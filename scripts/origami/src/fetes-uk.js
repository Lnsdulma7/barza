/* Icônes des fêtes ukrainiennes (12) : charte origami à facettes, viewBox 0 0 40 40, sol vers y 36.
   Se charge après espagne.js, fetes-es.js et fetes-ru.js (briques esBlob, esBox, esPli, esLay, esSol, esAjour, ruCercle, ruGrain, ruFlamme).
   Ni drapeau, ni trident, ni symbole d'État ou militaire ; la fleur de Petrykivka est la signature du monde ukrainien. */
const petryk = (x, y, k = 1, a = '#d8405a', b = '#f2b63a', f = '#3f8a5a') => `<g transform="translate(${x} ${y}) scale(${k})">${[-1, 1].map(d => `<path d="M0,3 C${d * 4},3.6 ${d * 7},1.4 ${d * 8.4},-1.6 C${d * 7.2},4 ${d * 4},7 0,6Z" fill="${f}"/>`).join('')}${[0, 72, 144, 216, 288].map((r, i) => `<path d="M0,0 C-3.2,-1.4 -3.4,-5.2 0,-6.6 C3.4,-5.2 3.2,-1.4 0,0Z" fill="${i % 2 ? shade(a, .86) : a}" transform="rotate(${r})"/>`).join('')}<circle r="2" fill="${b}"/><circle r=".8" fill="#7a3a1a"/>${[[-6, 6.8], [0, 8.4], [6, 6.8]].map(([u, v]) => `<circle cx="${u}" cy="${v}" r=".6" fill="${b}"/>`).join('')}</g>`;
const ukOeuf = (cx, cy, rx, ry, n = 20) => [...Array(n)].map((_, i) => { const t = i / n * 2 * Math.PI; return [cx + rx * Math.sin(t) * (1 - .1 * Math.cos(t)), cy - ry * Math.cos(t)]; });
const ukPath = (pts) => 'M' + pts.map(p => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' L') + 'Z';
const ukRot = (pts, cx, cy, deg) => { const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]); };
/* Varenyk : demi-lune pincée, à plat sur l'assiette. */
const ukVarenyk = (x, y, s, deg) => {
  const arc = [...Array(11)].map((_, i) => { const a = i / 10 * Math.PI; return [x + 7 * s * Math.cos(a), y - 5.6 * s * Math.sin(a)]; });
  const pts = ukRot([...arc, [x - 4 * s, y + 1.4 * s], [x + 4 * s, y + 1.4 * s]], x, y, deg), top = ukRot(arc, x, y, deg);
  return esLay(esBlob('#f1dfb4', pts, [x, y - 1.4 * s], 2.2 * s) + `<path d="M${top.map(p => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' L')}" fill="none" stroke="#c9a45c" stroke-width="1.1" stroke-dasharray=".8 .8"/>`);
};

const FETE_ICON_UK = {
  /* Saint Nicolas : la mitre, et le grand cadeau trouvé sous l'oreiller. */
  mykolai: () => esSol(16)
    + esLay(esBox('#c8283a', 19.6, 12.4, 35.4, 29, 2.4) + esBox('#f6cf4a', 26.4, 12.4, 28.6, 29, .8) + esBox('#f6cf4a', 19.6, 19.6, 35.4, 21.8, .8))
    + esLay(oLeaf('#f6cf4a', [27.5, 12.4], [21.8, 6.6], 2.6) + oLeaf('#f6cf4a', [27.5, 12.4], [33.2, 6.6], 2.6) + ruCercle(27.5, 12, 1.5, '#e8a02e', 1))
    + esLay(esBlob('#fbf3e4', [[6.4, 28], [7, 13], [13.8, 3], [20.6, 13], [21.2, 28]], [13.8, 16], 3.2)
      + esBox('#f2b63a', 12.2, 6, 15.4, 28, .9) + esBox('#f2b63a', 6.4, 23.4, 21.2, 28, 1.2) + esBox('#c8283a', 7.4, 13.6, 20.2, 15.2, .6))
    + dia(13.8, 19, 1.6, '#c8283a')
    + esLay(esBlob('#e9eef4', [[3, 31], [6, 27], [20, 25.6], [34, 27], [37, 31], [34, 35.4], [20, 36.6], [6, 35.4]], [16, 30], 3.6, .62)) + petryk(20, 30.4, .6),
  /* Sviatyi vechir : le didoukh, gerbe d'épis des ancêtres, liée au milieu et épanouie en éventail. */
  'sviatyi-vechir': () => esSol(14)
    + [...Array(9)].map((_, j) => { const tx = 5.5 + j * 3.6, ty = 8.5 + Math.abs(j - 4) * 1.5; return esLay(oStrip(j % 2 ? '#d9a93a' : '#c99a2e', [[20 + (j - 4) * .7, 24], [tx, ty + 2]], .6)); }).join('')
    + esLay(esBlob('#d9a93a', [[11, 36.4], [29, 36.4], [23.4, 23.6], [16.6, 23.6]], [18, 30], 2.4))
    + [...Array(9)].map((_, j) => { const tx = 5.5 + j * 3.6, ty = 8.5 + Math.abs(j - 4) * 1.5, bx = 20 + (j - 4) * .7, dx = tx - bx, dy = ty + 2 - 24, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, px = -uy, py = ux, ex = tx + ux * 4.4, ey = ty + 2 + uy * 4.4; return esLay(oLeaf(j % 2 ? '#f0c24a' : '#e6b23a', [tx - ux * 1.4, ty + 2 - uy * 1.4], [ex, ey], 2.2)) + [-1, 0, 1].map(d => `<path d="M${ex.toFixed(2)},${ey.toFixed(2)} l${(ux * 2.2 + px * d * 1.1).toFixed(2)},${(uy * 2.2 + py * d * 1.1).toFixed(2)}" stroke="#c99a2e" stroke-width=".45"/>`).join(''); }).join('')
    + esLay(esBox('#c8283a', 15.8, 22, 24.2, 25.4, 1.2) + oLeaf('#c8283a', [20, 23.7], [15.4, 28.4], 1.5) + oLeaf('#c8283a', [20, 23.7], [24.6, 28.4], 1.5)) + petryk(20, 31.2, .42, '#fbf6ea', '#f2b63a'),
  /* Rizdvo : le pavouk de paille suspendu, entre deux branches de sapin aux baies rouges. */
  rizdvo: () => esSol(15)
    + '<path d="M20,0 V5" stroke="#8a6a3a" stroke-width="1"/>'
    + esLay(oStrip('#e0b24a', [[20, 5.5], [32, 16], [20, 26.5], [8, 16], [20, 5.5]], 1.05) + oStrip('#e8c25a', [[20, 10.8], [26.2, 16], [20, 21.2], [13.8, 16], [20, 10.8]], .85)
      + oStrip('#d9a93a', [[8, 16], [32, 16]], .8) + oStrip('#d9a93a', [[20, 5.5], [20, 26.5]], .8))
    + esLay(oLeaf('#e8c25a', [20, 26.5], [16.8, 34.4], 1.7) + oLeaf('#e0b24a', [20, 26.5], [20, 35.4], 1.7) + oLeaf('#e8c25a', [20, 26.5], [23.2, 34.4], 1.7))
    + [[20, 5.5], [32, 16], [8, 16], [20, 26.5]].map(([x, y]) => esLay(ruCercle(x, y, 2.5, '#c8283a', 1.8))).join('') + esLay(ruCercle(20, 16, 2.2, '#f6eee2', 1.6))
    + [-1, 1].map(d => { const X = (x) => 20 + d * (x - 20); return esLay(oStrip('#6a4a2a', [[X(2), 37], [X(15), 27.4]], .6) + [[.2, 1], [.42, 1], [.64, 1], [.86, 1]].map(([t]) => { const bx = X(2 + 13 * t), by = 37 - 9.6 * t; return oLeaf('#3f8048', [bx, by], [X(2 + 13 * t - 1) , by - 6.2], 1.5) + oLeaf('#4f9458', [bx, by], [X(2 + 13 * t + 5.4), by - 3.6], 1.5); }).join('') + oLeaf('#4f9458', [X(15), 27.4], [X(19), 24.4], 1.5)) + ruCercle(X(9), 33, 1.5, '#c8283a', 1.2) + ruCercle(X(14), 30.2, 1.5, '#c8283a', 1.2); }).join(''),
  /* Shchedryi vechir : l'hirondelle du Shchedryk qui entre dans la maison, et le grain qu'on sème. */
  'shchedryi-vechir': () => esSol(14)
    + esLay(oLeaf('#1f2a4a', [18, 15], [2.6, 8.6], 3.6) + oLeaf('#1f2a4a', [22, 15], [37.4, 8.6], 3.6) + oLeaf('#2c3a62', [18, 15.6], [5.6, 14], 2.2) + oLeaf('#2c3a62', [22, 15.6], [34.4, 14], 2.2))
    + esLay(oLeaf('#1f2a4a', [19, 19], [15, 29.4], 1.7) + oLeaf('#1f2a4a', [21, 19], [25, 29.4], 1.7))
    + esLay(esBlob('#1f2a4a', ell(20, 15.4, 3.8, 6, 0, 10, 0), [19, 12.5], 2.6) + esBlob('#ffffff', ell(20, 17.8, 2.3, 3.5, 0, 8, 0), [19.6, 16], 1))
    + esLay(ruCercle(20, 8.4, 3, '#1f2a4a', 1.6) + ruCercle(20, 10.8, 1.8, '#c8283a', .9)) + '<polygon points="19.2,5.6 20.8,5.6 20,3.4" fill="#2a2430"/><circle cx="19" cy="7.6" r=".5" fill="#fff"/><circle cx="21" cy="7.6" r=".5" fill="#fff"/>'
    + [[7, 21], [11, 24.6], [30, 22.4], [33.6, 26], [26, 19.6]].map(([x, y]) => ruGrain(x, y, 1.1, '#efe2b8')).join('')
    + esLay(esBlob('#c8283a', [[7, 30], [33, 30], [29.4, 36.4], [10.6, 36.4]], [17, 32.4], 2.6)) + petryk(20, 33.6, .46, '#fbf6ea', '#f2b63a')
    + [[13, 29.4], [17, 28.4], [21, 28], [25, 28.4], [28.6, 29.4], [15, 30.4], [23, 29.8], [19, 29.8], [26.6, 30.4]].map(([x, y]) => ruGrain(x, y, 1.5, '#efe2b8')).join(''),
  /* Masnytsia : varenyky au fromage frais sur une assiette de terre cuite, une noix de beurre. */
  masnytsia: () => esSol(16)
    + esLay(esBlob('#f6eee2', ell(20, 28.4, 18, 8.2, 0, 22, 0), [14, 25], 1.2, .8) + esBlob('#b5503a', ell(20, 28.2, 16.6, 7.2, 0, 22, 0), [15, 25.6], 1.8, .7))
    + [[12, 27.6, 1, -14], [28, 27.6, 1, 14], [20, 22.8, 1.05, 0]].map(([x, y, s, d]) => `<ellipse cx="${x}" cy="${y + 1.6}" rx="${7.4 * s}" ry="2.2" fill="#2a140c" opacity=".32"/>` + ukVarenyk(x, y, s, d)).join('')
    + esLay(esBox('#ecd08a', 16.6, 12.4, 23.6, 17.6, 1.6) + esBlob('#f4e2a6', [[16.8, 12.6], [23.4, 12.6], [22, 14], [18, 14]], [20, 13.2], .5))
    + esLay([[30, 22, 36, 11], [30, 22, 38, 17], [30, 22, 33, 8], [30, 22, 26, 10]].map(([a, b, c, d], i) => oLeaf(i % 2 ? '#4f9458' : '#3f8a5a', [a, b], [c, d], .7)).join(''))
    + petryk(20, 33.6, .44, '#fbf6ea', '#f2b63a'),
  /* Velykden : la pysanka au rosace à huit branches, entre deux krashanky. */
  velykden: () => esSol(15)
    + esLay(esBlob('#c8283a', ukOeuf(20, 19, 10.5, 14, 22), [17, 13], 3.6, .62))
    + `<clipPath id="uke1"><path d="${ukPath(ukOeuf(20, 19, 10.5, 14, 22))}"/></clipPath><g clip-path="url(#uke1)">`
    + '<path d="M8,11.6 H32 M8,27.2 H32" stroke="#f6cf4a" stroke-width="1"/>'
    + [...Array(7)].map((_, i) => `<polygon points="${[[9 + i * 3.6, 11.6], [10.8 + i * 3.6, 7.6], [12.6 + i * 3.6, 11.6]].map(p => p.join(',')).join(' ')}" fill="${i % 2 ? '#2a2430' : '#fbf6ea'}"/><polygon points="${[[9 + i * 3.6, 27.2], [10.8 + i * 3.6, 31.2], [12.6 + i * 3.6, 27.2]].map(p => p.join(',')).join(' ')}" fill="${i % 2 ? '#2a2430' : '#fbf6ea'}"/>`).join('')
    + star5(20, 19.4, 8.2, '#f6cf4a', 8, .45) + star5(20, 19.4, 4.4, '#fbf6ea', 8, .5) + '<circle cx="20" cy="19.4" r="1.3" fill="#2a2430"/></g>'
    + esLay(esBlob('#3f8a5a', ukOeuf(9, 30.6, 5, 6, 16), [7.6, 27.6], 2.2, .62)) + '<path d="M4.4,29.4 H13.6" stroke="#f6cf4a" stroke-width="1"/><path d="M4.6,32 l1.4,-1.2 l1.4,1.2 l1.4,-1.2 l1.4,1.2 l1.4,-1.2 l1.4,1.2" stroke="#fbf6ea" stroke-width=".7" fill="none"/>'
    + esLay(esBlob('#2f4a86', ukOeuf(31, 30.6, 5, 6, 16), [29.6, 27.6], 2.2, .62)) + '<path d="M26.4,29.4 H35.6" stroke="#fbf6ea" stroke-width="1"/><path d="M26.6,32 l1.4,-1.2 l1.4,1.2 l1.4,-1.2 l1.4,1.2 l1.4,-1.2 l1.4,1.2" stroke="#fbf6ea" stroke-width=".7" fill="none"/>',
  /* Journée de la vychyvanka : la chemise de lin brodée de losanges rouges et noirs. */
  vyshyvanka: () => esSol(16)
    + esLay(esBlob('#fbf3e4', [[10, 12], [30, 12], [30.6, 36], [9.4, 36]], [18, 22], 2.4)
      + esBlob('#f4ead6', [[10, 12], [2.6, 15.4], [2, 26.6], [10, 24.6]], [6, 19.6], 2) + esBlob('#f4ead6', [[30, 12], [37.4, 15.4], [38, 26.6], [30, 24.6]], [34, 19.6], 2))
    + esLay(esBlob('#fbf3e4', [[15.4, 11.4], [24.6, 11.4], [22.8, 14.6], [20, 16.6], [17.2, 14.6]], [20, 13.2], 1) + esBox('#c8283a', 19, 14.6, 21, 22.6, .6))
    + esLay(esBox('#c8283a', 2, 24, 10, 26.4, .6) + esBox('#c8283a', 30, 24, 38, 26.4, .6) + esBox('#c8283a', 9.4, 33, 30.6, 35, .6))
    + [[4.6, 20.4], [7.2, 20.4], [5.9, 18.2], [5.9, 22.6], [34.8, 20.4], [32.2, 20.4], [34.1, 18.2], [34.1, 22.6]].map(([x, y], i) => dia(x, y, 1.3, i % 4 === 0 || i % 4 === 1 ? '#2a2430' : '#c8283a')).join('')
    + [14, 17, 20, 23, 26].map((x, i) => dia(x, 30, 1.6, i % 2 ? '#2a2430' : '#c8283a')).join('') + dia(20, 18.4, 1.1, '#2a2430') + dia(20, 21.6, 1.1, '#2a2430')
    + [12.4, 15.2, 24.8, 27.6].map((x, i) => dia(x, 13.2 + (i % 2 ? .6 : 0), 1, '#c8283a')).join(''),
  /* Kupala : le grand feu de la nuit, et un petit vinok aux rubans ondoyants. */
  kupala: () => esSol(15)
    + esLay(oStrip('#6a4a2a', [[6, 36], [26, 32.6]], 1.3) + oStrip('#7a5a32', [[6, 32.6], [26, 36]], 1.3)) + ruFlamme(16, 34, 2.1)
    + esLay([...Array(12)].map((_, i) => { const a = i / 12 * 2 * Math.PI; return oLeaf(i % 2 ? '#3f8a5a' : '#4f9a62', [30 + Math.cos(a) * 5.4, 10 + Math.sin(a) * 5.4], [30 + Math.cos(a + .55) * 5.4, 10 + Math.sin(a + .55) * 5.4], 1.5); }).join(''))
    + [[0, '#d8405a'], [90, '#fbf6ea'], [180, '#d8405a'], [270, '#fbf6ea']].map(([d, c]) => { const a = d * Math.PI / 180; return esLay(ruCercle(30 + Math.cos(a) * 5.4, 10 + Math.sin(a) * 5.4, 1.6, c, 1.2)); }).join('')
    + '<path d="M28.4,15.6 C26,18.4 31,20 28,23.2 C26.4,25 28.6,26.4 27.4,28" stroke="#c8283a" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M31.8,15.6 C34,18.4 29.6,20 32.6,23.2 C34.2,25 32.2,26.4 33.4,28" stroke="#f6cf4a" stroke-width=".9" fill="none" stroke-linecap="round"/>',
  /* Spas du miel : le pot de miel couvert d'un linge, le coquelicot et l'abeille. */
  'medovyi-spas': () => esSol(14)
    + '<path d="M9,17 Q8,12 9,8.4 M32,17 Q33,12 31.6,7" stroke="#3f8a5a" stroke-width="1.1" fill="none"/>'
    + esLay([0, 90, 180, 270].map(d => { const a = d * Math.PI / 180; return ruCercle(9 + Math.cos(a) * 2.7, 7 + Math.sin(a) * 2.7, 2.7, '#d8403a', 1.3); }).join('') + ruCercle(9, 7, 1.4, '#2a2430', 1))
    + esLay([0, 90, 180, 270].map(d => { const a = d * Math.PI / 180; return ruCercle(31.6 + Math.cos(a) * 2.4, 6 + Math.sin(a) * 2.4, 2.4, '#d8403a', 1.3); }).join('') + ruCercle(31.6, 6, 1.2, '#2a2430', 1))
    + esLay(esBlob('#e0a030', [[10, 17], [30, 17], [32.4, 22], [32.4, 31], [29.4, 35.6], [10.6, 35.6], [7.6, 31], [7.6, 22]], [17, 24], 3.2, .6) + esBlob('#f3c860', [[11, 22], [13.4, 19.6], [14.4, 30], [12, 32]], [12.8, 25], .8, .7))
    + esLay(esBlob('#fbf6ea', [[9, 13], [31, 13], [34.4, 15.6], [30.4, 18.4], [9.6, 18.4], [5.6, 15.6]], [18, 15.6], 1.6) + esBox('#c8283a', 9.6, 17.2, 30.4, 18.8, .5))
    + esLay(esBlob('#fbf3e4', [[13, 22], [27, 22], [27.6, 31.6], [12.4, 31.6]], [19, 26], 1.2)) + `<polygon points="${[0, 1, 2, 3, 4, 5].map(i => { const a = (i * 60 + 30) * Math.PI / 180; return (20 + Math.cos(a) * 4.2).toFixed(2) + ',' + (26.8 + Math.sin(a) * 4.2).toFixed(2); }).join(' ')}" fill="#e0a030" stroke="#b8702c" stroke-width=".5"/>`
    + `<polygon points="${[0, 1, 2, 3, 4, 5].map(i => { const a = (i * 60 + 30) * Math.PI / 180; return (20 + Math.cos(a) * 1.8).toFixed(2) + ',' + (26.8 + Math.sin(a) * 1.8).toFixed(2); }).join(' ')}" fill="#f3c860"/>`
    + esLay(oLeaf('#e8f0f4', [19.6, 5.6], [15.2, 0.8], 2) + oLeaf('#e8f0f4', [23.2, 5.6], [27.6, 0.8], 2))
    + esLay(esBlob('#f2c94e', ell(21.4, 8, 4.2, 3, 0, 12, 0), [20.4, 7], 1.6)) + '<path d="M19.6,5.2 V10.8 M21.6,5.1 V10.9 M23.6,5.4 V10.6" stroke="#2a2430" stroke-width="1" />' + '<circle cx="17" cy="7.8" r="1.4" fill="#2a2430"/>',
  /* Pokrova : le rushnyk brodé posé en plis sur le toit d'une chaumière, deux pans qui pendent. */
  pokrova: () => esSol(15)
    + esLay(esBox('#fbf6ea', 10, 26, 30, 35.4, 1.8) + esBlob('#8a5a2a', [[4, 27], [20, 14], [36, 27], [32, 28.6], [8, 28.6]], [20, 23], 2.4)
      + esBox('#6a4020', 18, 29.4, 22, 35.4, .8) + esBox('#f6e6b0', 12, 29, 16, 32.4, .6) + esBox('#f6e6b0', 24, 29, 28, 32.4, .6))
    + (() => { const A = [20, 6, 3], L = [[5, 23, 0], [10, 20.6, 0], [15, 23.6, 0], [20, 21, 0], [25, 23.6, 0], [30, 20.6, 0], [35, 23, 0]]; return esLay(L.slice(0, -1).map((p, i) => tri('#f3f6fa', A, p, L[i + 1], i % 2 ? .88 : 1.1)).join('')); })()
    + '<path d="M5,21.4 L10,19 L15,22 L20,19.4 L25,22 L30,19 L35,21.4" stroke="#c8283a" stroke-width="1.5" fill="none" stroke-linejoin="round"/>'
    + esLay(esBlob('#f3f6fa', [[2, 22], [7.4, 22], [7.2, 34], [2.2, 34]], [4.6, 27], 1.4) + esBlob('#f3f6fa', [[32.6, 22], [38, 22], [37.8, 34], [32.8, 34]], [35.4, 27], 1.4) + esBox('#c8283a', 2.2, 30, 7.2, 32.4, .5) + esBox('#c8283a', 32.8, 30, 37.8, 32.4, .5))
    + dia(4.7, 26, 1.1, '#c8283a') + dia(35.3, 26, 1.1, '#c8283a') + dia(4.7, 33.2, .7, '#2a2430') + dia(35.3, 33.2, .7, '#2a2430') + petryk(20, 15, .5),
  /* Journée de l'écriture : l'abécédaire ouvert sur le Ї et le Є, avec la plume. */
  pysmennist: () => esSol(16)
    + esLay(esBlob('#8a2a3a', [[1.6, 17], [20, 19.6], [38.4, 17], [38.4, 34], [20, 37.2], [1.6, 34]], [16, 27], 2.4))
    + esLay(esBlob('#fbf6ea', [[3.8, 16.2], [19.4, 18.4], [19.4, 33.6], [3.8, 31.2]], [10, 24], 2) + esBlob('#f4ead6', [[20.6, 18.4], [36.2, 16.2], [36.2, 31.2], [20.6, 33.6]], [30, 24], 2))
    + '<rect x="9" y="22.6" width="3.8" height="9" rx=".7" fill="#2f4a86"/><circle cx="8.8" cy="19.6" r="1.6" fill="#2f4a86"/><circle cx="13" cy="19.6" r="1.6" fill="#2f4a86"/>'
    + '<path d="M32.4,22.8 A5.4,5.4 0 1 0 32.4,31.6 M24.6,27.2 H31.4" stroke="#c8283a" stroke-width="3" fill="none" stroke-linecap="round"/>'
    + '<path d="M15.4,23 H18 M15.4,26.4 H18 M15.4,29.8 H18" stroke="#b8a67c" stroke-width=".8"/>'
    + esLay(oLeaf('#2f4a86', [26, 15], [36.4, 2.4], 2.8) + oLeaf('#4a6aae', [26, 15], [34, 4.6], 1.4)) + '<path d="M26,15 L36,2.8" stroke="#f6eee2" stroke-width=".6"/><polygon points="25.2,15.4 27,14.4 25.4,17.6" fill="#2a2430"/>',
  /* Soirées d'Andriï : la kalyta de miel en tresse, suspendue à un ruban rouge noué. */
  vechornytsi: () => esSol(10)
    + esAjour(esLay(esBlob('#a86a2a', ell(20, 19.8, 12, 11.6, 0, 18, 0), [14, 12], 3.2, .7) + [...Array(18)].map((_, i) => { const a = i / 18 * 2 * Math.PI, c = ['#e0a654', '#c98a3a', '#f0c070'][i % 3]; return oLeaf(c, [20 + Math.cos(a - .1) * 4.8, 19.8 + Math.sin(a - .1) * 4.6], [20 + Math.cos(a + .32) * 11.2, 19.8 + Math.sin(a + .32) * 10.8], 1.9); }).join('')), ['M16,19.8 a4,3.9 0 1 0 8,0 a4,3.9 0 1 0 -8,0Z'])
    + esLay(oStrip('#c8283a', [[20, 0], [20, 8]], .9) + esBlob('#c8283a', ell(15.6, 6.2, 4.2, 2.4, -25, 12, 0), [15.2, 6], 1.4) + esBlob('#c8283a', ell(24.4, 6.2, 4.2, 2.4, 25, 12, 0), [24.8, 6], 1.4) + oLeaf('#a8283a', [20, 8], [16.6, 14.6], 1.6) + oLeaf('#a8283a', [20, 8], [23.4, 14.6], 1.6) + ruCercle(20, 8, 1.6, '#a8283a', 1.2)),
};
const ukIcone = (id) => noGrain(wrapO(FETE_ICON_UK[id](), '0 0 40 40'));
