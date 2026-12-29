/* Icônes des fêtes polonaises (12) : charte origami à facettes, viewBox 0 0 40 40, sol vers y 36.
   Exportées par scripts/origami/fetes-pl.cjs. Se charge après espagne.js, fetes-es.js et fetes-ru.js (briques esBlob, esPli, esLay, esSol, ruCercle, ruGrain, ruFlamme).
   Ni drapeau ni symbole d'État ou militaire ; la fleur de papier découpé est la signature du monde polonais. */
const plFleur = (x, y, k = 1, a = '#d8405a', b = '#f2b63a', f = '#3f8a5a') => `<g transform="translate(${x} ${y}) scale(${k})">${[-1, 1].map((d) => `<path d="M0,3 C${d * 3},3.4 ${d * 6},2 ${d * 7.6},-1 C${d * 7.4},3.4 ${d * 4.4},6.4 0,5.6Z" fill="${f}"/>`).join('')}${[0, 45, 90, 135, 180, 225, 270, 315].map((r, i) => `<path d="M0,0 L-1.7,-3.4 L0,-4.8 L1.7,-3.4Z" fill="${i % 2 ? shade(a, .86) : a}" transform="rotate(${r})"/>`).join('')}${[0, 60, 120, 180, 240, 300].map((r) => `<path d="M0,0 L-1,-1.9 L0,-2.8 L1,-1.9Z" fill="${b}" transform="rotate(${r})"/>`).join('')}<circle r=".9" fill="#3f5f9a"/></g>`;
const plGoutte = (x, y, k, c = '#4f9ad6') => esLay(tri(c, [x, y - 6 * k, 2], [x - 2.7 * k, y, 0], [x, y, 2], 1.12) + tri(c, [x, y - 6 * k, 2], [x, y, 2], [x + 2.7 * k, y, 0], .86) + esBlob(c, ell(x, y, 2.7 * k, 2.6 * k, 0, 10, .2), [x - .7 * k, y - .6 * k], 1.4 * k));
const plBougie = (x, y, w, h, c) => esLay(esBlob('#5a4a52', [[x - w * .8, y - h - 2], [x, y - h - 4.6], [x + w * .8, y - h - 2]], [x, y - h - 3], 1.2) + esBox(c, x - w, y - h, x + w, y, 1.8) + esBox('#5a4a52', x - w - .6, y - h - 2, x + w + .6, y - h, .8) + esBox('#5a4a52', x - w - .6, y - 1.4, x + w + .6, y + .4, .8)) + ruFlamme(x, y - 2, .52);
const plFlamme = (x, y, k) => ruFlamme(x, y, k);

const FETE_ICON_PL = {
  /* Sylwester : les douze coups de minuit et le feu d'artifice. */
  sylwester: () => esSol(11)
    + [[7.4, 9, '#d8405a'], [33, 7.6, '#4f8ad0'], [34.4, 22, '#f2b63a'], [5.6, 22.4, '#3f8a5a']].map(([x, y, c], i) => [...Array(8)].map((_, j) => { const a = j / 8 * 2 * Math.PI + i * .2, r = i < 2 ? 5.4 : 4; return oLeaf(c, [x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.6], [x + Math.cos(a) * r, y + Math.sin(a) * r], .8); }).join('')).join('')
    + esLay(esBlob('#c98f3e', ell(20, 22.6, 12.4, 12.4, 0, 18, 0), [16, 18], 2.4, .8) + esBlob('#fbf6ea', ell(20, 22.6, 10, 10, 0, 16, 0), [17, 19], 1.4, .7))
    + [...Array(12)].map((_, i) => `<path d="M20,14.2 v${i % 3 ? 1 : 1.8}" stroke="#4a3a32" stroke-width="${i % 3 ? .6 : 1}" transform="rotate(${i * 30} 20 22.6)"/>`).join('')
    + '<path d="M20,22.6 V15.8 M20,22.6 L19.2,18" stroke="#d8405a" stroke-width="1.3" stroke-linecap="round"/><circle cx="20" cy="22.6" r="1.2" fill="#4a3a32"/>',
  /* Trzech Króli : les trois couronnes du cortège. */
  'trzech-kroli': () => esSol(15)
    + star5(20, 6.6, 5.4, '#f6cf4a', 8, .45)
    + [[20, 21.6, .92, '#f2b63a', '#d8405a'], [11, 33, 1, '#e8a02e', '#3f6fa0'], [29, 33, 1, '#f2b63a', '#3f8a5a']].map(([x, y, k, c, p]) => `<g transform="translate(${x} ${y}) scale(${k})">${esLay(esBlob(c, [[-8, 2], [-8.6, -6.4], [-4.4, -2.8], [0, -9], [4.4, -2.8], [8.6, -6.4], [8, 2]], [-1, -2], 2.4) + esBox(shade(c, .84), -8, .4, 8, 3.4, 1)) + [-8.6, 0, 8.6].map((a, i) => ruCercle(a, i === 1 ? -9.4 : -6.8, 1.3, p, 1)).join('') + dia(-4.4, 1.9, 1.3, p) + dia(0, 1.9, 1.3, p) + dia(4.4, 1.9, 1.3, p)}</g>`).join(''),
  /* Tłusty czwartek : la pyramide de pączki glacés. */
  'tlusty-czwartek': () => esSol(16)
    + [[11.6, 29.6, 1], [28.4, 29.6, 2], [20, 16.4, 3]].map(([x, y, n]) => esLay(esBlob('#b8702c', ell(x, y, 9, 6.6, 0, 14, .1), [x - 2, y - 1], 3) + esBlob('#e0a654', [[x - 8.9, y - .8], [x + 8.9, y - .8], [x + 8.7, y + 1.4], [x - 8.7, y + 1.4]], [x, y], .8) + esBlob(n === 2 ? '#f3b9cc' : '#fbf3e4', [[x - 7.6, y - 1], [x - 6.6, y - 4.6], [x - 2.6, y - 6.6], [x + 2.6, y - 6.6], [x + 6.6, y - 4.6], [x + 7.6, y - 1], [x + 5.4, y + 1.2], [x + 3, y - .8], [x + .4, y + 1.8], [x - 2.4, y - .6], [x - 5, y + 1]], [x - 1.4, y - 4], 2)) + [[-4, -3], [-1, -4.8], [2.4, -3.4], [.4, -1.8], [4.8, -2.4]].map(([a, b]) => `<rect x="${x + a - .9}" y="${y + b - .4}" width="1.8" height=".8" rx=".3" fill="#e0803a" transform="rotate(${a * 23} ${x + a} ${y + b})"/>`).join('')).join(''),
  /* Marzanna : la poupée de paille de l'hiver, au bord de l'eau. */
  marzanna: () => esLay(esBlob('#5f9fc4', [[3, 34], [10, 32.4], [20, 33.2], [30, 32.2], [37, 34], [33, 37.6], [20, 38.4], [7, 37.6]], [17, 34.6], 1.4))
    + esLay(oStrip('#8a5a32', [[20, 36], [20, 22]], 1) + oStrip('#8a5a32', [[7, 19.6], [33, 19.6]], .9))
    + esLay([[7, 19.6, -1], [33, 19.6, 1]].map(([x, y, d]) => [-24, 0, 24].map((r) => { const a = r * Math.PI / 180; return oLeaf('#e8c25a', [x - d, y], [x + d * Math.cos(a) * 4.6, y + Math.sin(a) * 4.6], 1); }).join('')).join(''))
    + esLay(esBlob('#d8405a', [[13, 17.4], [27, 17.4], [33, 21.8], [26.6, 22], [31, 32.6], [9, 32.6], [13.4, 22], [7, 21.8]], [18, 22], 3) + esBox('#f6eee2', 10.6, 28.4, 29.4, 30, .6)) + plFleur(20, 23.6, .62, '#f2b63a', '#f6eee2')
    + esLay(esBox('#d9ae45', 17.8, 14.6, 22.2, 18.6, 1))
    + esLay([...Array(9)].map((_, i) => { const a = Math.PI + i / 8 * Math.PI; return oLeaf('#d9ae45', [20 + Math.cos(a) * 4.6, 10.6 + Math.sin(a) * 4], [20 + Math.cos(a) * 9, 10 + Math.sin(a) * 8], 1.3); }).join('') + esBlob('#efd07a', ell(20, 11, 5.6, 5.8, 0, 12, .2), [18.4, 9], 2.4))
    + `<circle cx="17.8" cy="10.8" r=".9" fill="#3a2a22"/><circle cx="22.2" cy="10.8" r=".9" fill="#3a2a22"/><path d="M18,13.6 Q20,15 22,13.6" fill="none" stroke="#a8382e" stroke-width=".8" stroke-linecap="round"/>` + [[14.6, 7.4, '#4f8ad0'], [20, 4.8, '#d8405a'], [25.4, 7.4, '#4f8ad0']].map(([x, y, c]) => ruCercle(x, y, 1.6, c, 1.2)).join(''),
  /* Wielkanoc : le panier et ses œufs décorés (pisanki). */
  wielkanoc: () => esSol(15)
    + '<path d="M7,24 Q8,3.4 20,3.4 Q32,3.4 33,24" fill="none" stroke="#8a5a32" stroke-width="2.2"/><path d="M7,24 Q8,3.4 20,3.4 Q32,3.4 33,24" fill="none" stroke="#c98f4a" stroke-width="1" stroke-dasharray="2 1.4"/>'
    + esLay([[8.6, 21], [31.4, 21], [14.6, 14.4], [25.6, 14.4]].map(([x, y]) => oLeaf('#5aa868', [20, 26], [x, y], 1.9)).join(''))
    + [[12.8, 20, '#d8405a', -12], [27.2, 20, '#3f6fa0', 12], [20, 17.4, '#f2b63a', 0]].map(([x, y, c, r]) => `<g transform="rotate(${r} ${x} ${y})">${esLay(esBlob(c, [[x, y - 7], [x + 3.2, y - 4.4], [x + 4.7, y], [x + 3.8, y + 4.4], [x, y + 6.4], [x - 3.8, y + 4.4], [x - 4.7, y], [x - 3.2, y - 4.4]], [x - 1.2, y - 2], 2.6))}<path d="M${x - 4},${y - 3} l1.6,1.6 l1.6,-1.6 l1.6,1.6 l1.6,-1.6 l1.6,1.6" fill="none" stroke="#fbf6ea" stroke-width=".8"/>${dia(x - 2.2, y + 1.6, 1.1, '#fbf6ea') + dia(x + 2.2, y + 1.6, 1.1, '#fbf6ea') + dia(x, y + 1.6, 1.1, '#fbf6ea')}</g>`).join('')
    + esLay(esBlob('#b8783a', [[5, 23.6], [35, 23.6], [31.6, 36.4], [8.4, 36.4]], [16, 27], 3)) + [0, 1, 2].map((r) => [...Array(7 - r)].map((_, i) => { const w = 27 - r * 2.4, n = 7 - r, x = 20 - w / 2 + w / n * i; return `<path d="M${(x + .5).toFixed(1)},${25.8 + r * 3.6} h${(w / n - 1).toFixed(1)}" stroke="${(i + r) % 2 ? '#e2ad68' : '#8a5a2a'}" stroke-width="1.5" stroke-linecap="round"/>`; }).join('')).join('')
    + esLay(esPli('#fbf6ea', [4, 22.4], [36, 22.4], [35.4, 25], [4.6, 25], 1)),
  /* Śmigus-dyngus : le seau d'eau du lundi de Pâques. */
  'smigus-dyngus': () => esSol(11)
    + esLay(esBlob('#4f9ad6', [[10, 18], [9, 12.6], [11.6, 7.6], [16.4, 4.6], [22, 3.6], [27.4, 5], [30.6, 8.4], [29.4, 10.8], [26.4, 9.6], [24.4, 11], [26.4, 13.6], [31, 13.4], [35.4, 15.6], [37, 19.8], [34.6, 22.6], [32.6, 20], [29.6, 18]], [18, 10], 3) + esBlob('#a9d8f0', [[13, 17.4], [12.8, 13], [15.4, 9.2], [20, 7], [24, 6.8], [20.8, 10], [20.4, 13.4], [23.6, 17.4]], [16.4, 12], 1.8))
    + plGoutte(35, 9.4, .95) + plGoutte(36, 30, .8) + plGoutte(5.4, 13, .75, '#6fb6e2')
    + esLay(esBlob('#d8405a', [[8.4, 17], [31.6, 17], [28.6, 36.4], [11.4, 36.4]], [16, 22], 3.4) + esBox('#f6eee2', 8, 15.8, 32, 18.4, .8) + oStrip('#f6eee2', [[11.2, 33.6], [28.8, 33.6]], .7)) + plFleur(20, 25, 1, '#f2b63a', '#f6eee2'),
  /* Majówka : le premier barbecue du grand pont de mai. */
  majowka: () => esSol(13)
    + [[13.4, 11, 1], [20, 8.4, 1.25], [26.8, 11, .95]].map(([x, y, k]) => esLay(esBlob('#cfd6da', [[x - 1.2 * k, y + 4 * k], [x - 2.6 * k, y + .6 * k], [x - .4 * k, y - 2 * k], [x - 1.6 * k, y - 5 * k], [x + 1.6 * k, y - 2.4 * k], [x + 1 * k, y + .4 * k], [x + 2 * k, y + 3.4 * k]], [x, y], 1.2))).join('')
    + esLay(oStrip('#5a6068', [[13, 28], [8, 37]], .95) + oStrip('#5a6068', [[27, 28], [32, 37]], .95) + oStrip('#6c737c', [[20, 29], [20, 37]], .95))
    + esLay(esBlob('#d8405a', [[5, 21], [35, 21], [31.6, 28], [25.6, 31.6], [14.4, 31.6], [8.4, 28]], [15, 24], 3.4))
    + esLay(esBox('#8d959e', 3.6, 19.2, 36.4, 21.4, 1))
    + esLay([[10.6, -10], [18.4, 6], [26.4, -6]].map(([x, r]) => `<g transform="rotate(${r} ${x + 1.5} 17.6)">${esBlob('#b8602e', [[x - 2.8, 16.4], [x - 1.4, 15.2], [x + 4.4, 15.2], [x + 5.8, 16.4], [x + 5.8, 18.2], [x + 4.4, 19.4], [x - 1.4, 19.4], [x - 2.8, 18.2]], [x + 1, 16.6], 1.8)}<path d="M${x - .4},16 l1,2.4 M${x + 1.8},16 l1,2.4" stroke="#6e3416" stroke-width=".7" stroke-linecap="round"/></g>`).join(''))
    + plFleur(20, 25.4, .72, '#f2b63a', '#f6eee2'),
  /* Noc świętojańska : la couronne qui flotte avec sa bougie. */
  'noc-swietojanska': () => esLay(esBlob('#7fbbe0', ell(20, 29.6, 18.6, 8, 0, 24, 0), [14, 26], 1.4, .7)) + '<path d="M4.6,32.4 Q12,37.4 22,36.6 M27,35.8 Q33,34.6 36,31.6" fill="none" stroke="#e6f4fb" stroke-width=".9" stroke-linecap="round"/>'
    + esLay(esBlob('#4f9458', ell(20, 26, 14.4, 6, 0, 18, 0), [16, 24], 1.6, .8) + esBlob('#7fbbe0', ell(20, 25.4, 8.6, 2.8, 0, 14, 0), [18, 25], .5))
    + esLay(esBox('#fbf6ea', 18.2, 14.6, 21.8, 26, 1)) + plFlamme(20, 14.4, 1.06)
    + [[7.2, 25.4, '#fbf6ea'], [13.4, 30.2, '#d8405a'], [20.4, 31.8, '#f2b63a'], [27.2, 30, '#fbf6ea'], [32.8, 25.2, '#d8405a'], [27.6, 21.4, '#f2b63a']].map(([x, y, c]) => esLay(star5(x, y, 4.4, c, 6, .52)) + ruGrain(x, y, 1.4, c === '#f2b63a' ? '#d8405a' : '#f2c94e')).join(''),
  /* Wszystkich Świętych : les lanternes et le chrysanthème. */
  'wszystkich-swietych': () => esSol(15) + plBougie(11, 35.6, 4.4, 14, '#c8433d') + plBougie(29.4, 35.6, 4, 10.6, '#e0a02e')
    + esLay(oStrip('#3f8048', [[20.6, 35], [20.6, 20]], .6) + oLeaf('#4f9458', [20.6, 36], [16.6, 27], 2) + oLeaf('#3f8048', [20.6, 36], [24.4, 26.6], 2))
    + esLay([...Array(14)].map((_, i) => { const a = i / 14 * 2 * Math.PI; return oLeaf(i % 2 ? '#fbf6ea' : '#e8dcc4', [20.6 + Math.cos(a) * 1.6, 17 + Math.sin(a) * 1.6], [20.6 + Math.cos(a) * 7.4, 17 + Math.sin(a) * 7.4], 1.7); }).join('') + [...Array(9)].map((_, i) => { const a = i / 9 * 2 * Math.PI + .3; return oLeaf('#fffdf6', [20.6 + Math.cos(a), 17 + Math.sin(a)], [20.6 + Math.cos(a) * 4.6, 17 + Math.sin(a) * 4.6], 1.3); }).join('') + ruGrain(20.6, 17, 1.8, '#f2c94e')),
  /* Święty Marcin (Poznań) : le croissant au pavot blanc. */
  'swiety-marcin': () => { const n = 9, seg = [...Array(n)].map((_, i) => { const a = Math.PI * (1.06 - i / (n - 1) * 1.12), d = Math.abs(i - 4), r = 11.6 - (d > 3 ? .6 : 0); return [20 + Math.cos(a) * r * (1.06 - (d > 3 ? .2 : 0)), 27.6 - Math.sin(a) * r * .98, 8.4 - d * .95, a]; });
    const ordre = [0, 8, 1, 7, 2, 6, 3, 5, 4].map((i) => [i, ...seg[i]]);
    return esSol(14) + '<g transform="rotate(-14 20 24)">' + esLay(ordre.map(([i, x, y, w, a]) => `<g transform="rotate(${(90 - a * 180 / Math.PI).toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})">${esBlob(i % 2 ? '#c47e2f' : '#d6923e', [[x - 3.6, y - w * .7], [x, y - w], [x + 3.6, y - w * .7], [x + 3, y + w * .62], [x, y + w * .8], [x - 3, y + w * .62]], [x - .6, y - w * .3], 2.6)}</g>`).join(''))
      + esLay(esBlob('#fbf3e4', [[7.6, 19], [10.6, 13], [15.4, 9.4], [20, 8.4], [24.6, 9.4], [29.4, 13], [32.4, 19], [29.6, 21.4], [27, 18], [24.6, 22], [21.8, 18.6], [19.2, 22.6], [16.6, 18.6], [13.6, 21.6], [11, 18.6]], [18.6, 13], 2))
      + [[13.4, 15.4], [17, 12.4], [21, 14.2], [24.4, 12.6], [27.4, 15.8], [19, 16.2], [22.6, 17]].map(([x, y], i) => esLay(esPli(i % 2 ? '#c98f4a' : '#8a5a2a', [x - 1.2, y - .6], [x + 1, y - 1], [x + 1.2, y + .6], [x - .8, y + .8], 1))).join('') + '</g>'; },
  /* Andrzejki : la cire qu'on verse à travers une clé. */
  andrzejki: () => esLay(esBlob('#5f9fc4', ell(20, 32.6, 16, 5, 0, 18, 0), [15, 31], 1.4, .8) + esBlob('#a9d8f0', ell(20, 32, 13, 3.4, 0, 16, 0), [16, 31], .8, .7))
    + esLay(esBlob('#f2b63a', [[13, 32], [14.4, 29.6], [17.4, 30.4], [20, 28.6], [23.4, 30.2], [26.6, 29.4], [27.4, 32], [24, 33.6], [19, 33], [15.6, 34]], [19, 31], 1.6))
    + '<path d="M9,17 A9.4,5.8 0 0 1 27.8,17" fill="none" stroke="#6a5a3e" stroke-width="3.8"/>'
    + esLay(esBlob('#f2b63a', [[17, 8], [20.8, 8], [20.4, 20], [21.2, 30.6], [16.8, 30.6], [17.4, 20]], [19.8, 18], 1.6))
    + `${esLay(oStrip('#8a7a5c', [[27.6, 17], [39.4, 17]], 1.8) + esBox('#7a6a4c', 31, 17.6, 34, 25, 1) + esBox('#7a6a4c', 36, 17.6, 39, 23, 1))}<path d="M9,17 A9.4,5.8 0 0 0 27.8,17" fill="none" stroke="#6a5a3e" stroke-width="4"/><path d="M9,17 A9.4,5.8 0 0 0 27.8,17" fill="none" stroke="#b8a67c" stroke-width="2"/><path d="M9.2,16 A9.4,5.8 0 0 1 14.6,11.8 M22.4,11.8 A9.4,5.8 0 0 1 27.6,16" fill="none" stroke="#a8966e" stroke-width="1.3"/>`
    + esLay(esBlob('#b8683a', [[8, 2], [21, 2], [21.6, 8.4], [18, 8.6], [10, 8.2]], [13, 4], 1.8) + oStrip('#8a5a32', [[8.4, 3.6], [4, 3]], 1) + esBlob('#f2b63a', ell(15, 2.2, 5.4, .9, 0, 10, 0), [14, 2], .4)),
  /* Wigilia : la première étoile, le foin sous la nappe et l'assiette de l'invité. */
  wigilia: () => star5(20, 8, 7.6, '#f6cf4a', 8, .45) + star5(20, 8, 3.6, '#fff3b0', 8, .5) + esSol(16)
    + esLay([[8, 33, 1.6, 36.4], [8, 31, 1, 32.6], [10, 34, 6, 38], [32, 33, 38.4, 36.4], [32, 31, 39, 32.4], [30, 34, 34.4, 38], [15, 35, 13, 38.4], [25, 35, 26.6, 38.4]].map(([a, b, c, d], i) => oLeaf(i % 2 ? '#e8c25a' : '#cfa23a', [a, b], [c, d], .9)).join(''))
    + esLay([[7.6, -1], [32.4, 1]].map(([x, d]) => [0, 1, 2].map((i) => oLeaf(i % 2 ? '#4f9458' : '#3f8048', [x - d * 3, 28], [x + d * (5.6 - i * 1.6), 25.4 - i * 3.6], 1.7)).join('')).join(''))
    + esLay(esBlob('#b9cbd8', ell(20, 28, 14.4, 7.6, 0, 18, 0), [16, 25], 1.8, .8) + esBlob('#eef3f5', ell(20, 27.4, 12.6, 6.2, 0, 16, 0), [16, 25], 1, .7) + esBlob('#a8283a', ell(20, 27.2, 10.2, 4.7, 0, 16, 0), [17, 25.6], .9))
    + [[15, 27], [20.2, 29], [25, 26.4], [20, 25]].map(([x, y]) => esLay(tri('#f3e2b8', [x - 2.6, y + .9, 0], [x, y - 2.2, 1.4], [x + 2.6, y + .9, 0], 1.05))).join(''),
};
const plIcone = (id) => noGrain(wrapO(FETE_ICON_PL[id](), '0 0 40 40'));
