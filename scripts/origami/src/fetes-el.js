/* Icônes des fêtes grecques (12) : charte origami à facettes, viewBox 0 0 40 40, sol vers y 36.
   Se charge après espagne.js, fetes-es.js et fetes-ru.js (briques esBlob, esBox, esLay, esSol, esAjour, ruCercle, ruGrain, ruFlamme).
   Ni drapeau, ni croix, ni objet religieux, ni symbole militaire ; le rameau d'olivier est la signature du monde grec. */
const olivier = (x, y, k = 1, a = '#7f9a6a', b = '#b9c8a6', o = '#4a3a56') => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-8,4 Q0,3.4 8,-4" fill="none" stroke="#7a5a3e" stroke-width=".9"/>${[[-6, 3.8, -9.6, -.6], [-3.4, 3.4, -5, -3.4], [0, 2, -.6, -5.6], [3.4, 0, 3.8, -7], [-4.6, 4, -4, 8.2], [-.6, 2.8, 1.6, 7.6], [3, .4, 7, 4.2], [7.6, -3.6, 11.4, -6.6]].map(([p, q, r, s], i) => oLeaf(i % 2 ? b : a, [p, q], [r, s], 1.25)).join('')}${[[-2.4, 5.6], [5, -1.6]].map(([p, q]) => `<ellipse cx="${p}" cy="${q}" rx="1.35" ry="1.7" fill="${o}"/><circle cx="${p - .4}" cy="${q - .6}" r=".4" fill="#a89ab8"/>`).join('')}</g>`;
const elOeuf = (cx, cy, r, c) => esLay(esBlob(c, [...Array(16)].map((_, i) => { const t = i / 16 * 2 * Math.PI; return [cx + r * .8 * Math.sin(t) * (1 - .12 * Math.cos(t)), cy - r * Math.cos(t)]; }), [cx - r * .25, cy - r * .35], r * .45, .6)) + `<ellipse cx="${cx - r * .28}" cy="${cy - r * .42}" rx="${r * .13}" ry="${r * .22}" fill="#fff" opacity=".7" transform="rotate(18 ${cx - r * .28} ${cy - r * .42})"/>`;
// fleur à pétales pliés
const elFleur = (x, y, r, c, co = '#f2b63a', n = 8, w = .3) => [...Array(n)].map((_, i) => { const a = i / n * 2 * Math.PI; return oLeaf(i % 2 ? c : shade(c, .9), [x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r], r * w); }).join('') + ruCercle(x, y, r * .3, co, .8);

const FETE_ICON_EL = {
  /* Jour de l'an : la vassilopita entamée, sa pièce cachée, et la grenade qui porte bonheur. */
  protochronia: () => esSol(17)
    + esLay(esBlob('#f6eee2', ell(16.4, 30, 15.6, 6, 0, 22, 0), [13, 27.6], 1.2, .8))
    + esLay(esBlob('#a8642c', [[3.4, 22], [29.4, 22], [28.4, 29.6], [22, 32.6], [10.6, 32.6], [4.4, 29.6]], [14, 27], 2, .7) + esBlob('#e2a64e', ell(16.4, 21.4, 13.2, 5.6, 0, 18, 0), [13, 18.6], 2, .7))
    + '<path d="M16.4,21.2 L29,22.6 L28.4,29.6 L22.6,32.4Z" fill="#f4dfa6"/><path d="M16.4,21.2 L22.6,26.4 L22.6,32.4 L16.6,28Z" fill="#e8cb86"/>'
    + esLay(ruCercle(21, 28.4, 2.7, '#f6cf4a', 1.4)) + '<circle cx="21" cy="28.4" r="1.7" fill="none" stroke="#b8862a" stroke-width=".5"/>'
    + [[8, 20], [11, 18], [14, 20.6], [17, 17.6], [10.6, 22.6], [21, 18.6], [14.6, 23.6]].map(([x, y]) => oLeaf('#fbf0d4', [x - .9, y], [x + 1.1, y - .6], .5)).join('')
    + esLay(oLeaf('#c8283a', [31, 9.4], [28, 3.4], 1.3) + oLeaf('#d8404a', [31, 9.4], [31.4, 2.6], 1.3) + oLeaf('#c8283a', [31, 9.4], [34.6, 4], 1.3) + esBlob('#c8283a', ell(31, 15.2, 7, 6.8, 0, 14, .1), [28.6, 12.4], 3.6, .6))
    + esLay(esBlob('#f6dcc0', [[29.6, 11.6], [34.6, 11.4], [36.4, 15.6], [33.6, 19.6], [29.4, 18.4]], [32.6, 15.4], .8, .7)) + [[31.4, 13.4], [33.8, 13.2], [30.8, 15.8], [33, 15.6], [35, 15.4], [31.8, 17.8], [33.8, 17.6]].map(([x, y]) => dia(x, y, 1.1, '#d8283c')).join(''),
  /* Journée de la langue grecque : l'abécédaire ouvert sur l'alpha et l'oméga, le rameau pour marque-page. */
  glossa: () => esSol(16)
    + esLay(esBlob('#8a3a30', [[2.6, 15.4], [20, 19], [37.4, 15.4], [37.4, 33], [20, 36.8], [2.6, 33]], [18, 27], 1.4, .8))
    + esLay(esBlob('#fbf3e0', [[4.4, 13], [12, 12.4], [20, 16.4], [20, 34.4], [12, 31.6], [4.4, 31.4]], [11, 20], 1.4, .75) + esBlob('#f4e8cc', [[35.6, 13], [28, 12.4], [20, 16.4], [20, 34.4], [28, 31.6], [35.6, 31.4]], [29, 20], 1.4, .75))
    + '<path d="M7,28.6 L11.6,16.2 L16.4,29.6 M8.6,24.8 L14.8,25.6" fill="none" stroke="#c8483a" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<path d="M23.6,29.2 L26.6,28.8 Q23.6,26 24,21.8 Q24.8,17 28.4,17 Q32,17.2 32.6,21.6 Q32.8,25.4 30.4,28 L33.2,27.6" fill="none" stroke="#3f6f6c" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>'
    + olivier(20.6, 7.6, .82),
  /* Tsiknopempti : les brochettes qui fument sur la braise. */
  tsiknopempti: () => esSol(16)
    + [[11, 1.6], [20, .4], [29, 1.6]].map(([x, d]) => `<path d="M${x},${11 + d} q-3,-2.6 0,-5 t0,-5" fill="none" stroke="#b8aca4" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>`).join('')
    + esLay(oStrip('#4a4450', [[9, 30], [5.6, 36.6]], 1) + oStrip('#4a4450', [[31, 30], [34.4, 36.6]], 1))
    + esLay(esBlob('#5a5462', [[3, 24], [37, 24], [34, 32], [6, 32]], [16, 26.6], 2.4, .7)) + [7, 12, 17, 22, 27, 32].map((x, i) => esLay(ruCercle(x + .6, 24, 2.5, i % 2 ? '#f08a3c' : '#e0503f', 1.4))).join('') + [9.4, 15, 24.6, 30].map(x => dia(x, 23, .9, '#f6cf4a')).join('')
    + [[16.6, 0], [21, 1]].map(([y, k]) => `<path d="M1.4,${y + 1} L38.6,${y - .6}" stroke="#d8b47c" stroke-width="1"/>` + esLay([7, 12.6, 18.2, 23.8, 29.4].map((x, i) => (i + k) % 2 ? esBlob(i % 4 === 1 || k && i % 4 === 0 ? '#5f9a4e' : '#d8483a', [[x, y - 1.7], [x + 3.6, y - 1.9], [x + 3.8, y + 1.8], [x + .2, y + 2]], [x + 1.6, y - .4], 1, .6) : esBlob('#a85c34', [[x - .8, y - 2.2], [x + 4.4, y - 2.4], [x + 4.8, y + 2.2], [x - .6, y + 2.4]], [x + 1.6, y - .8], 1.6, .6)).join(''))).join('')
    + esLay(esBlob('#f2d43e', ell(35, 33, 4, 3, -20, 10, .1), [34, 32], 1.4, .6)) + `<ellipse cx="35" cy="33" rx="3.1" ry="2.3" fill="#fff6cc" transform="rotate(-20 35 33)"/>` + [...Array(7)].map((_, i) => { const a = i / 7 * 2 * Math.PI, q = d => [35 + Math.cos(a + d) * 2.6, 33 + Math.sin(a + d) * 1.9]; return `<polygon points="${P([[35 + Math.cos(a) * .4, 33 + Math.sin(a) * .3], q(-.32), q(.32)])}" fill="#f0c42e"/>`; }).join(''),
  /* Le Martis : bracelet de fils rouge et blanc torsadés, et la première hirondelle. */
  'proti-martiou': () => esSol(13)
    + esLay([...Array(22)].map((_, i) => { const a = i / 22 * 2 * Math.PI, b = a + .36; const p = (t, r) => [18 + Math.cos(t) * r * .92, 21.6 + Math.sin(t) * r * .84]; return esBlob(i % 2 ? '#fbf6ea' : '#c8283a', [p(a - .1, 9), p(a + .19, 9), p(b + .1, 13), p(b - .19, 13)], p(a + .13, 11), 1.3, .5); }).join(''))
    + '<path d="M17.4,33.6 C15,34.4 13.4,34.6 12,36 M18.6,33.6 C21,34.4 22.6,34.6 24,36" fill="none" stroke="#c8283a" stroke-width="1.2" stroke-linecap="round"/>' + esLay(ruCercle(18, 32.4, 2.2, '#c8283a', 1.4) + ruCercle(11.4, 36.2, 1.8, '#c8283a', 1) + ruCercle(24.6, 36.2, 1.8, '#fbf6ea', 1))
    + esLay(oLeaf('#2c3a5a', [27.6, 9.6], [15.4, 2.4], 2.6) + oLeaf('#3a4a70', [28.6, 9], [31.6, 1], 2.2) + oLeaf('#2c3a5a', [25.6, 11.6], [18.4, 14.6], 1.1) + oLeaf('#2c3a5a', [25.8, 12], [20.4, 17.6], 1.1) + esBlob('#2c3a5a', ell(28.6, 9.8, 4.8, 2.9, -18, 12, 0), [28, 8.8], 1.8, .6) + esBlob('#fbf6ea', ell(29.4, 11.2, 3.2, 1.4, -18, 9, 0), [29, 10.8], .7, .6) + ruCercle(33.2, 7.8, 2.2, '#2c3a5a', 1.3) + ruCercle(34, 9, 1, '#c8483a', .5))
    + '<polygon points="35.2,7 38.4,7.6 35.2,8.6" fill="#e0a030"/><circle cx="33.8" cy="7.2" r=".5" fill="#fff"/>',
  /* Lundi pur : le cerf-volant hexagonal et sa queue de papillotes. */
  'kathara-deftera': () => esSol(12)
    + (() => { const C = [22.4, 14], R = 12.6, h = [...Array(6)].map((_, i) => { const a = (i * 60 + 12) * Math.PI / 180; return [C[0] + Math.cos(a) * R, C[1] + Math.sin(a) * R]; }), c = ['#d8483a', '#f2b63a', '#3f8f8a', '#d8483a', '#f2b63a', '#3f8f8a'];
      return `<path d="M${h[2][0]},${h[2][1]} C12,30 7,27 6,32 C5.4,35 9,36.4 12,35.4" fill="none" stroke="#8a6a4a" stroke-width=".8"/>` + esLay([[13.6, 28.4, 40], [8, 29, -20], [6, 33, 70], [10.6, 35.6, 10]].map(([x, y, r], i) => `<g transform="rotate(${r} ${x} ${y})">${oLeaf(c[i], [x, y], [x - 3.2, y - .2], 1.4) + oLeaf(c[i + 1], [x, y], [x + 3.2, y + .2], 1.4)}</g>`).join(''))
        + `<path d="M${C[0]},${C[1]} Q31,28 35.4,36" fill="none" stroke="#8a6a4a" stroke-width=".6"/>`
        + esLay(h.map((p, i) => { const q = h[(i + 1) % 6]; return tri(c[i], [...C, 3], [...p, 0], [...q, 0], i % 2 ? .94 : 1.04) + `<polygon points="${P([[C[0] + (p[0] - C[0]) * .5, C[1] + (p[1] - C[1]) * .5], [C[0] + (q[0] - C[0]) * .5, C[1] + (q[1] - C[1]) * .5], C])}" fill="#fff6dc" opacity=".3"/>`; }).join('') + h.map((p, i) => oLeaf(c[(i + 2) % 6], [(p[0] + h[(i + 1) % 6][0]) / 2, (p[1] + h[(i + 1) % 6][1]) / 2], [C[0] + ((p[0] + h[(i + 1) % 6][0]) / 2 - C[0]) * 1.28, C[1] + ((p[1] + h[(i + 1) % 6][1]) / 2 - C[1]) * 1.28], 1.1)).join(''))
        + h.slice(0, 3).map((p, i) => `<path d="M${p[0]},${p[1]} L${h[i + 3][0]},${h[i + 3][1]}" stroke="#7a5230" stroke-width=".8"/>`).join('') + ruCercle(...C, 1.5, '#fbf3e0', .8); })(),
  /* Pâques : les œufs rouges qu'on entrechoque, sur la brioche tressée. */
  pascha: () => esSol(17)
    + '<g transform="translate(.6 1.2) scale(.96)">' + esLay(esBlob('#8a4a1c', [[2, 29], [6, 25], [34, 25], [38, 29], [35, 34.6], [20, 36.4], [5, 34.6]], [18, 28], 2, .75))
    + esLay([[6.4, 30, 25], [13, 31.4, -25], [20, 30.6, 25], [27, 31.4, -25], [33.6, 30, 25]].map(([x, y, r], i) => esBlob(i % 2 ? '#d98f3c' : '#c47a2c', ell(x, y, 5.8, 3.7, r, 12, 0), [x - 1, y - 1.8], 2.6, .5)).join(''))
    + [[8, 28.4], [14, 30], [19.4, 28.8], [25.6, 30.4], [32, 28.6], [21.6, 32]].map(([x, y]) => oLeaf('#fbe8bc', [x - 1, y], [x + 1, y - .7], .5)).join('')
    + elOeuf(12, 17.4, 9.4, '#c8202e') + elOeuf(28.4, 17.4, 9.4, '#d8303a')
    + '<path d="M21.4,17.6 l2.2,-1.4 l1.4,2 l2.2,-2.2 l1.6,2 l2,-1.2 M25,18.2 l-.6,2.4 M27.2,16 l.4,-2.4" fill="none" stroke="#fbe8dc" stroke-width=".7" stroke-linejoin="round" stroke-linecap="round"/>' + [[20.2, 4.6, 20.2, 9], [16.6, 5.6, 18, 9.2], [23.8, 5.6, 22.4, 9.2]].map(([a, b, c, d]) => `<path d="M${a},${b} L${c},${d}" stroke="#f2b63a" stroke-width="1.2" stroke-linecap="round"/>`).join('') + '</g>',
  /* Premier mai : la couronne de fleurs qu'on accroche à la porte. */
  protomagia: () => esSol(13)
    + esLay(esAjour(esBlob('#8a6a42', ell(20, 19.6, 13, 13, 0, 22, 0), [16, 12], 2, .8), ['M10.4,19.6 a9.6,9.6 0 1 0 19.2,0 a9.6,9.6 0 1 0 -19.2,0Z']))
    + esLay([...Array(18)].map((_, i) => { const a = i / 18 * 2 * Math.PI, r = i % 2 ? 15.6 : 7.6; return oLeaf(['#4f8a4a', '#7fae5a', '#5f9a52'][i % 3], [20 + Math.cos(a) * 11.4, 19.6 + Math.sin(a) * 11.4], [20 + Math.cos(a + .4) * r, 19.6 + Math.sin(a + .4) * r], 1.8); }).join(''))
    + esLay([[-90, '#d8303a', 5.2], [-28, '#fbf6ea', 4.6], [22, '#e88aa4', 4.6], [72, '#f2b63a', 4.4], [118, '#d8303a', 5], [168, '#fbf6ea', 4.6], [214, '#a878b8', 4.6]].map(([d, c, r]) => { const a = d * Math.PI / 180; return elFleur(20 + Math.cos(a) * 11.6, 19.6 + Math.sin(a) * 11.6, r, c, c === '#d8303a' ? '#2f2630' : c === '#f2b63a' ? '#a8642c' : '#f2b63a', 7, .36); }).join('')),
  /* Klidonas : la cruche d'eau muette coiffée de fleurs, devant le feu de la Saint-Jean. */
  klidonas: () => esSol(17)
    + esLay(oStrip('#6a4a2a', [[21, 36], [37, 33]], 1.2) + oStrip('#7a5a32', [[21, 33], [37, 36]], 1.2)) + ruFlamme(29, 34, 1.9)
    + esLay(`<path d="M7.6,17.6 Q1.4,18 3,24.4 M18.4,17.6 Q24.6,18 23,24.4" fill="none" stroke="#a84f38" stroke-width="1.9"/>` + esBlob('#c8674a', [[9.4, 13], [16.6, 13], [16.4, 17], [21, 21], [22.4, 27], [19.6, 34], [16.6, 36.4], [9.4, 36.4], [6.4, 34], [3.6, 27], [5, 21], [9.6, 17]], [11, 23], 5, .55) + esBox('#d97a5a', 8.4, 11.6, 17.6, 14.4, 1))
    + '<path d="M4.4,24 Q13,27.4 21.6,24 M4,29 Q13,32.4 22,29" fill="none" stroke="#f3e6c8" stroke-width=".9"/>' + [7, 10, 13, 16, 19].map(x => dia(x, 28.2 - Math.pow((x - 13) / 6, 2) * 1.2, 1.2, '#f3e6c8')).join('')
    + esLay(oLeaf('#5f9a52', [13, 11.6], [5.6, 5], 1.6) + oLeaf('#5f9a52', [13, 11.6], [20.6, 5], 1.6) + elFleur(9, 6.8, 3.6, '#e88aa4', '#f2b63a', 7, .36) + elFleur(17, 6.8, 3.6, '#fbf6ea', '#f2b63a', 7, .36) + elFleur(13, 4.2, 3.8, '#d8303a', '#2f2630', 7, .36)),
  /* 15 août : le panigyri du village, guirlande de lampions, laouto et table dressée. */
  dekapentavgoustos: () => esSol(16)
    + '<path d="M1,5 Q20,15 39,5" fill="none" stroke="#6a4a3a" stroke-width=".8"/>' + esLay([[4.6, 7.4, '#f2b63a'], [11, 10, '#d8483a'], [17.6, 11, '#3f8f8a']].map(([x, y, c]) => esBlob(c, [[x - 1.6, y], [x + 1.6, y], [x + 2.8, y + 3], [x + 1.6, y + 6], [x - 1.6, y + 6], [x - 2.8, y + 3]], [x - .4, y + 2.4], 1.6, .5) + `<circle cx="${x}" cy="${y + 3}" r="1.1" fill="#fff6cc" opacity=".8"/>`).join(''))
    + `<g transform="rotate(36 20 26)">` + esLay(oStrip('#7a4a2c', [[20, 24], [20, 5.4]], 1.4) + esBlob('#5a3420', [[18.2, 6], [21.8, 6], [22.6, 1.4], [17.4, 1.4]], [20, 3], 1, .5) + esBlob('#b8703c', [[20, 17], [24.6, 20], [28.6, 26], [28.4, 32], [24, 36.6], [16, 36.6], [11.6, 32], [11.4, 26], [15.4, 20]], [18, 25], 3.6, .55) + esBlob('#e2ac68', [[20, 19.4], [23.6, 21.8], [26.4, 26.6], [26.2, 31.4], [23, 34.8], [17, 34.8], [13.8, 31.4], [13.6, 26.6], [16.4, 21.8]], [18.6, 25], 1.2, .65))
    + '<circle cx="20" cy="26.4" r="2.8" fill="#4a2a1c"/><circle cx="20" cy="26.4" r="3.5" fill="none" stroke="#c8604a" stroke-width=".6"/>' + [19.1, 20, 20.9].map(x => `<path d="M${x},2.6 V32" stroke="#fff6e0" stroke-width=".35"/>`).join('') + oStrip('#4a2a1c', [[17, 32], [23, 32]], .7) + [[17.6, 2.6, -1], [22.4, 2.6, 1], [18, 4.8, -1], [22, 4.8, 1]].map(([x, y, d]) => `<path d="M${x},${y} h${d * 1.3}" stroke="#a8703c" stroke-width="1.1" stroke-linecap="round"/>`).join('') + '</g>',
  /* Saint-Dimitri : les chrysanthèmes d'octobre en pot, au « petit été ». */
  'agios-dimitrios': () => esSol(14)
    + esLay([[20, 26, 9.4, 17], [20, 26, 20, 11], [20, 26, 30.6, 17]].map(([a, b, c, d]) => oStrip('#4f7a44', [[a, b], [c, d]], .7)).join('') + [[14, 23, 6.6, 26], [26, 23, 33.4, 26], [16.6, 21, 14.6, 25.6], [23.6, 21, 25.4, 25.6]].map(([a, b, c, d]) => oLeaf('#5f9a52', [a, b], [c, d], 1.8)).join(''))
    + esLay(esBlob('#c8674a', [[10.6, 27], [29.4, 27], [27, 36.4], [13, 36.4]], [18, 30], 2.4, .6) + esBox('#d97a5a', 9.4, 25, 30.6, 28.6, 1.2)) + [14, 17, 20, 23, 26].map(x => dia(x, 32.4, 1.1, '#f3e6c8')).join('')
    + [[9.4, 15.4, '#e89a2e', '#f6c94e'], [30.6, 15.4, '#a84a6a', '#d87a94'], [20, 9.4, '#f2b63a', '#fbe08a']].map(([x, y, a, b]) => esLay([...Array(16)].map((_, i) => { const t = i / 16 * 2 * Math.PI; return oLeaf(a, [x, y], [x + Math.cos(t) * 7.4, y + Math.sin(t) * 7.4], 1.2); }).join('') + [...Array(11)].map((_, i) => { const t = i / 11 * 2 * Math.PI + .2; return oLeaf(b, [x, y], [x + Math.cos(t) * 4.8, y + Math.sin(t) * 4.8], 1.1); }).join('') + ruCercle(x, y, 1.5, a, 1))).join(''),
  /* Journée de l'olivier : le vieil arbre, son panier d'olives et la goutte d'huile. */
  'imera-elias': () => esSol(17)
    + esLay(esBlob('#8a6a4c', [[8.6, 36.4], [12, 30], [11, 24], [7.6, 18], [10.6, 16.6], [15, 21.4], [18, 15.6], [21, 16.6], [19.6, 24], [20, 30], [24, 36.4]], [15, 27], 3, .5)) + '<path d="M14.6,33 Q13.4,28 15.6,24 M17.6,34 Q18.6,30 17.2,26" fill="none" stroke="#5a4230" stroke-width=".7"/>'
    + esLay(esBlob('#7f9a6a', ell(8.6, 13, 7.6, 6.2, 0, 12, .1), [6.6, 10.4], 3, .55) + esBlob('#94ae7c', ell(22.6, 12.4, 8.4, 6.6, 0, 12, .1), [20.4, 9.6], 3, .55) + esBlob('#a9c08e', ell(15.4, 7.6, 8.4, 6, 0, 12, .1), [13, 5], 3, .55))
    + [[5, 14.6], [9.4, 11.6], [12.6, 15.6], [15, 8.6], [19.4, 6], [20.6, 13.6], [25.6, 10.6], [27, 15], [10.6, 5.6]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.1" ry="1.45" fill="#4a2f4e"/><circle cx="${x - .35}" cy="${y - .5}" r=".35" fill="#b49abc"/>`).join('')
    + esLay([[25.6, 27.6], [28.6, 26.4], [31.6, 26.6], [34.6, 27.6], [30, 28]].map(([x, y], i) => ruCercle(x, y, 1.9, i % 2 ? '#7a8a3e' : '#5a3a5e', 1.2)).join('')) + esLay(esBlob('#c99a54', [[23, 28.4], [37.4, 28.4], [35.4, 36.4], [25, 36.4]], [29, 31], 1.8, .65) + esBox('#dcb270', 22.2, 27.6, 38.2, 29.8, .8)) + '<path d="M24.4,32 H36.4 M24.8,34.2 H36 M27,30 V36.2 M30.2,30 V36.2 M33.4,30 V36.2" stroke="#9a6e34" stroke-width=".5"/>',
  /* Noël : le petit bateau illuminé, et le triangle des enfants qui chantent les kalanda. */
  christougenna: () => esSol(16)
    + '<g transform="translate(1 2) scale(.945)">' + esLay(oStrip('#7a5030', [[19, 27], [19, 2.6]], .7)) + esLay(tri('#fbf3e0', [20, 4.4, 0], [33.4, 24, 2], [20, 25, 0]) + tri('#eaddc0', [18, 7.6, 0], [6.6, 24, 2], [18, 25, 0]))
    + '<path d="M2.4,25.6 L19,2.6 L37.6,25.6" fill="none" stroke="#6a4a3a" stroke-width=".5"/>' + [[6.6, 19.8, '#f2b63a'], [10.8, 14, '#d8483a'], [15, 8.2, '#f2b63a'], [23.6, 8.4, '#d8483a'], [28.4, 14.2, '#f2b63a'], [33, 20, '#d8483a']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2.3" fill="${c}" opacity=".28"/>` + ruCercle(x, y, 1.25, c, .8)).join('')
    + esLay(star5(19, 2.8, 3.4, '#f6cf4a')) + olivier(26, 20.4, .42)
    + esLay(esBlob('#a8443a', [[1.6, 25], [10, 27], [30, 27], [38.8, 24.4], [34, 33.4], [30, 35.6], [10, 35.6], [5.4, 32.6]], [17, 29.6], 3, .6) + oStrip('#f3e6c8', [[2.6, 26.4], [10, 28.4], [30, 28.4], [38, 26]], .7)) + [11, 17, 23, 29].map(x => `<circle cx="${x}" cy="31.8" r="1.3" fill="#fbe08a" stroke="#6a2a24" stroke-width=".5"/>`).join('')
    + '<path d="M1,35.8 q3.2,-2.4 6.4,0 t6.4,0 t6.4,0 t6.4,0 t6.4,0 t6,0" fill="none" stroke="#5f9aa8" stroke-width="1.5" stroke-linecap="round"/>' + '</g>',
};
const elIcone = (id) => noGrain(wrapO(FETE_ICON_EL[id](), '0 0 40 40'));
