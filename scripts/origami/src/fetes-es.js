/* Icônes des fêtes espagnoles (10) : charte origami à facettes, viewBox 0 0 40 40, sol vers y 36.
   Se charge après espagne.js, dont il reprend les briques (esBlob, esBox, esPli, esLay…). Saint-Valentin et les deux
   anniversaires gardent les icônes communes. Écrites par gen.mjs (lot icones) dans src/assets/fetes/es-<nom>.svg. */
const esGrain = (x, y, r = 2.5, c = '#a9c454') => esBlob(c, ell(x, y, r, r, 0, 8, .3), [x - r * .3, y - r * .35], r);
const esFlamme = (x, y, k = 1) => esLay(oLeaf('#d9503a', [x, y], [x - .6 * k, y - 20 * k], 6.4 * k)) + oLeaf('#f08a3c', [x, y], [x + .4 * k, y - 14 * k], 4.6 * k) + oLeaf('#f6cf4a', [x, y], [x, y - 8.6 * k], 2.8 * k);

const FETE_ICON_ES = {
  /* Nochevieja : les raisins de minuit dans une coupe. */
  nochevieja: () => esSol(10)
    + esLay([[13, 12.4], [18, 10.6], [23, 10.8], [27.4, 12.6], [15.6, 8], [20.6, 6.2], [25.2, 8.2]].map(([x, y]) => esGrain(x, y, 2.9)).join('') + oStrip('#7a5a36', [[20.6, 5], [21.6, 1.6]], .5) + tri('#5a8a3c', [21.4, 3, 1], [28.4, .8, 0], [26.6, 5.2, 0]))
    + esLay(esBlob('#dfeaf0', [[8, 13.4], [32, 13.4], [29.6, 20.4], [24, 24.6], [16, 24.6], [10.4, 20.4]], [17, 17], 3) + esBlob('#f2d07a', [[10, 16.6], [30, 16.6], [28.4, 20], [23.4, 23.2], [16.6, 23.2], [11.6, 20]], [18, 18.6], 2))
    + esLay(esPli('#dfeaf0', [18.8, 24.4], [21.2, 24.4], [21, 33.6], [19, 33.6]) + esBlob('#dfeaf0', [[12.4, 35.6], [19, 33], [21, 33], [27.6, 35.6], [26.4, 36.8], [13.6, 36.8]], [19, 34.6], 1.4))
    + [[4.6, 9], [35, 6.4], [34.6, 25]].map(([x, y]) => dia(x, y, 1.8, '#f2c94e')).join(''),
  /* Reyes : le roscón, ses fruits confits et la couronne dorée. */
  reyes: () => {
    const p = (r, a, k = .62) => [20 + Math.cos(a) * r, 26 + Math.sin(a) * r * k];
    let g = '';
    for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * Math.PI, b = (i + 1) / 14 * 2 * Math.PI, m = i % 2 ? .92 : 1.08; g += esPli('#d99a4e', p(17, a), p(17, b), p(12, b), p(12, a), m) + esPli('#e8b468', p(12, a), p(12, b), p(7, b), p(7, a), m); }
    const fruits = ['#c8433d', '#4f9458', '#f2c94e', '#c8433d', '#f6eee2', '#4f9458', '#c8433d', '#f2c94e', '#4f9458', '#f6eee2'];
    return esSol(15) + esLay(esBlob('#b87a38', ell(20, 27.8, 17.2, 10.6, 0, 14, 0), [20, 28], 1) + g + `<ellipse cx="20" cy="26" rx="7" ry="4.3" fill="#7a4a22"/>`)
      + fruits.map((c, i) => { const a = i / 10 * 2 * Math.PI + .3, [x, y] = p(12, a); return esPli(c, [x - 1.8, y - .4], [x + .6, y - 1.6], [x + 1.9, y + .3], [x - .5, y + 1.5]); }).join('')
      + esLay(esBlob('#f2c94e', [[11, 7.4], [15, 13], [20, 4], [25, 13], [29, 7.4], [27.6, 23], [12.4, 23]], [18, 16], 3)
        + esPli('#d9a02e', [12.4, 20], [27.6, 20], [27.4, 23.4], [12.6, 23.4]) + dia(20, 21.7, 1.5, '#c8433d') + dia(15.4, 21.7, 1.2, '#3f8aa0') + dia(24.6, 21.7, 1.2, '#3f8aa0'))
      + [[11, 7], [20, 3.6], [29, 7]].map(([x, y]) => esGrain(x, y, 1.6, '#c8433d')).join('');
  },
  /* Fallas : un ninot de carton coloré dans les flammes. */
  fallas: () => esSol(14)
    + esLay([[5, 22], [10.4, 10], [15, 17], [20, 4], [25, 17], [29.6, 10], [35, 22]].map(([x, y], i) => tri('#d9503a', [x - 4.4, 36, 0], [x, y, 0], [x + .6, 36, 3], 1.1) + tri('#d9503a', [x + .6, 36, 3], [x, y, 0], [x + 4.4, 36, 0], .88)).join(''))
    + [[6, 28], [12, 21], [20, 20], [28, 21], [34, 28]].map(([x, y]) => tri('#f08a3c', [x - 3.6, 36, 0], [x, y, 0], [x + .4, 36, 2], 1.1) + tri('#f08a3c', [x + .4, 36, 2], [x, y, 0], [x + 3.6, 36, 0], .92)).join('')
    + esLay(esPli('#3f5fa8', [15, 27], [19.6, 27], [19, 35], [14, 35]) + esPli('#3f8a5a', [20.4, 27], [25, 27], [26, 35], [21, 35]))
    + esLay(esPli('#f2c94e', [14.6, 18.4], [7.6, 13], [8.8, 10.8], [16, 15.8]) + esPli('#f2c94e', [25.4, 18.4], [32.4, 13], [31.2, 10.8], [24, 15.8]) + esGrain(7.4, 11, 1.7, '#f2c9a8') + esGrain(32.6, 11, 1.7, '#f2c9a8'))
    + esLay(esBlob('#7a4a9a', [[14.4, 15.4], [25.6, 15.4], [27, 28.4], [13, 28.4]], [18, 20], 3) + [18.6, 22, 25.4].map(y => dia(20, y, 1.1, '#f2c94e')).join(''))
    + esLay(esBlob('#f2c9a8', ell(20, 10.8, 5.4, 5.2, 0, 10, .2), [18.6, 9.4], 3) + `<circle cx="18" cy="10.4" r=".9" fill="#3a3148"/><circle cx="22" cy="10.4" r=".9" fill="#3a3148"/><path d="M17.4,12.8 Q20,15.4 22.6,12.8" fill="none" stroke="#a8332e" stroke-width=".9"/>` + dia(20, 11.8, 1, '#e0705a'))
    + esLay(tri('#e0503f', [13.6, 8, 0], [21.6, .6, 3], [20.4, 7.4, 2]) + tri('#3f8aa0', [21.6, .6, 3], [26.4, 8, 0], [20.4, 7.4, 2], .9) + esGrain(21.8, 1.4, 1.3, '#f2c94e'))
    + esLay([[7, 29], [12.6, 31], [18, 28.6], [23.4, 31], [28.6, 28.6], [33.6, 31]].map(([x, y]) => tri('#f6cf4a', [x - 3.6, 37, 0], [x, y, 0], [x + .4, 37, 2], 1.08) + tri('#f6cf4a', [x + .4, 37, 2], [x, y, 0], [x + 3.6, 37, 0], .92)).join('')),
  /* Pascua : le tambour des processions et la palme des Rameaux. */
  pascua: () => {
    const palme = (sx) => { let g = ''; for (let i = 0; i < 7; i++) { const t = i / 6, x = 20 + sx * (3 + t * 7.4), y = 21 - t * 12.6; g += oLeaf('#e0c25a', [x, y], [x + sx * 5.4, y - .6 + t * 1.4], 1.5) + oLeaf('#c9a83e', [x, y], [x - sx * 1.6, y - 5.6], 1.5); } return g + oStrip('#a8862e', [[20 + sx * 2, 23], [20 + sx * 10.6, 7.4]], .6); };
    const bande = (y0, y1, c) => [6, 13, 20, 27].map((x, i) => { const f = (u) => 2.6 * Math.sin(Math.PI * (u - 6) / 28); return esPli(c, [x, y0 + f(x)], [x + 7, y0 + f(x + 7)], [x + 7, y1 + f(x + 7)], [x, y1 + f(x)], [1.1, 1.02, .9, .78][i]); }).join('');
    return esSol(14) + esLay(palme(1)) + esLay(palme(-1))
      + esLay(bande(20, 34, '#6a4a94')) + [6, 13, 20, 27].map((x, i) => `<path d="M${x + .6},${[23.4, 25, 26, 25][i]} L${x + 3.5},${[32.4, 34, 34, 32.6][i]} L${x + 6.4},${[25, 26, 25, 23.4][i]}" fill="none" stroke="#fffaf0" stroke-width=".9"/>`).join('')
      + esLay(bande(20, 23.2, '#f2c94e') + bande(31.8, 34.8, '#f2c94e')) + esLay(esBlob('#fffaf0', ell(20, 20, 14, 3.4, 0, 14, 0), [18, 19.4], 1.4))
      + esLay(oStrip('#8a5a36', [[15, 19.6], [29.6, 12.4]], .8) + esGrain(14.6, 19.6, 1.6, '#c98f62')) + esLay(oStrip('#8a5a36', [[25, 20], [10.4, 12.4]], .8) + esGrain(25.4, 20, 1.6, '#c98f62'));
  },
  /* San Juan : le feu sur la plage, la mer et la lune. */
  'san-juan': () => esSol(16)
    + esLay(esBlob('#f6e6b4', [[30.4, 1.6], [34.6, 2.6], [37.8, 6], [38, 10.4], [35.6, 14], [31.4, 15.4], [28, 14.4], [31.4, 12.4], [32.8, 9], [32.4, 5]], [35, 8.6], 2, .75))
    + esLay(esBlob('#3f7fa8', [[2, 24], [9, 22.4], [16, 23.6], [24, 22.4], [31, 23.6], [38, 22.6], [38, 30], [2, 30]], [15, 25], 1.6) + `<path d="M4,25.6 q2.4,-1.6 4.8,0 M31,26 q2.4,-1.6 4.8,0" fill="none" stroke="#e8f2f6" stroke-width=".9"/>`)
    + esLay(esBlob('#e6c88e', [[1.6, 30.4], [12, 27.6], [28, 27.4], [38.4, 30], [36, 36.6], [4, 36.6]], [17, 30.4], 2))
    + esFlamme(12.8, 32.6, .82) + esFlamme(27.2, 32.6, .82) + esFlamme(20, 33, 1.35)
    + esLay(oStrip('#7a5236', [[10, 34.4], [29, 30.4]], 1.4) + oStrip('#96683f', [[11, 30.4], [30, 34.4]], 1.4))
    + [[11, 9], [27, 6], [6.6, 15]].map(([x, y]) => dia(x, y, 1.3, '#f2a03c')).join(''),
  /* San Fermín : la chemise blanche, le foulard et la ceinture rouges. */
  'san-fermin': () => esSol(12)
    + esLay(esBlob('#e9e4da', [[13.4, 7.6], [9.6, 8.8], [2.8, 17.4], [7.4, 22], [13, 17]], [9, 14], 2) + esBlob('#e9e4da', [[26.6, 7.6], [30.4, 8.8], [37.2, 17.4], [32.6, 22], [27, 17]], [31, 14], 2))
    + esLay(esBlob('#fffaf0', [[13, 7.4], [27, 7.4], [29.2, 10.4], [28.8, 36], [11.2, 36], [10.8, 10.4]], [18, 17], 3))
    + esLay(esPli('#c8332e', [10.8, 28], [29.2, 28], [29.2, 32.2], [10.8, 32.2]) + esPli('#c8332e', [23.6, 30], [27, 30], [28, 37.4], [24.4, 37.4]))
    + esLay(esBlob('#b52a28', [[14.4, 6.6], [17, 4.4], [23, 4.4], [25.6, 6.6], [23.6, 9.6], [16.4, 9.6]], [19.4, 7], 1.4)) + `<polygon points="16.6,6.4 18,5.3 22,5.3 23.4,6.4 21.8,7.6 18.2,7.6" fill="#5a1a28"/>`
    + esLay(tri('#d9403a', [13.6, 6.6, 0], [20, 10, 3], [13.4, 16, 0], 1.1) + tri('#d9403a', [20, 10, 3], [13.4, 16, 0], [18.6, 13, 1], .9) + tri('#d9403a', [26.4, 6.6, 0], [20, 10, 3], [26.6, 16, 0], .95) + tri('#d9403a', [20, 10, 3], [26.6, 16, 0], [21.4, 13, 1], .78))
    + esLay(oLeaf('#d9403a', [20, 11], [16.4, 22], 2.4) + oLeaf('#c8332e', [20, 11], [23.8, 21], 2.4)) + esLay(esGrain(20, 11.2, 2.3, '#e0504a')),
  /* Fiesta Nacional : le drapeau espagnol. */
  'fiesta-nacional': () => {
    const bande = (y0, y1, c) => [[8, 0], [15.4, 1.8], [23, -.4], [30.6, 1.6], [37.6, 0]].slice(0, -1).map(([x, d], i, t) => { const [X, D] = [[15.4, 1.8], [23, -.4], [30.6, 1.6], [37.6, 0]][i]; return esPli(c, [x, y0 + d], [X, y0 + D], [X, y1 + D], [x, y1 + d], i % 2 ? .88 : 1.06); }).join('');
    return `<ellipse cx="9" cy="37" rx="7" ry="1.4" fill="#3a2418" opacity=".25" BL1/>`
      + esLay(esPli('#9a6a42', [5.4, 4], [8, 4], [8, 37], [5.4, 37])) + esLay(esGrain(6.7, 3.2, 2.1, '#f2c94e'))
      + esLay(bande(5.6, 10.8, '#c8332e') + bande(10.8, 21.2, '#f4c63a') + bande(21.2, 26.4, '#c8332e'));
  },
  /* Todos los Santos : le chrysanthème et la bougie. */
  'todos-santos': () => esSol(14)
    + esLay(oStrip('#4f7a3c', [[14.6, 36], [15, 18]], .9) + oLeaf('#4f7a3c', [14.8, 31], [4.6, 27.4], 3) + oLeaf('#5f8f48', [14.8, 27], [22.4, 22.6], 2.6))
    + esLay([[18, 11.4, 2.5, '#b58acb', '#c9a2da'], [16, 9, 2.4, '#d5b5e3', '#e4cbee'], [13, 6.6, 2.1, '#efdff5', '#e0c4ea']].map(([n, r, w, c1, c2], k) =>
      Array.from({ length: n }, (_, i) => { const a = (i + k / 2) / n * 2 * Math.PI; return oLeaf(i % 2 ? c1 : c2, [15 + Math.cos(a) * r * .2, 13 + Math.sin(a) * r * .2], [15 + Math.cos(a) * r, 13 + Math.sin(a) * r], w); }).join('')).join('') + esGrain(15, 13, 2.2, '#f2d07a'))
    + esLay(esBox('#c8433d', 26.6, 25, 35.4, 36.4, 2.4) + esPli('#e6b8a0', [26, 24.4], [36, 24.4], [36, 26.4], [26, 26.4])) + `<path d="M31,24.6 V22.4" stroke="#3a3448" stroke-width=".9"/>` + esFlamme(31, 23.6, .42),
  /* Constitución : le livre de 1978 et son ruban aux couleurs du drapeau. */
  constitucion: () => esSol(13)
    + esLay(esPli('#efe4cc', [10, 6.6], [32.8, 6.6], [32.8, 36.4], [10, 36.4]) + `<path d="M31.2,8 V36 M32,8 V36" stroke="#c9b590" stroke-width=".4"/>`)
    + esLay(esBox('#2f4a7a', 7, 3.6, 30.4, 34.4, 3) + esPli('#22365c', [7, 3.6], [10.2, 3.6], [10.2, 34.4], [7, 34.4]))
    + esLay(`<polygon points="12.6,8 28,8 28,12.6 12.6,12.6" fill="#f2d07a"/>` + `<path d="M14.6,10.3 H26" stroke="#8a6420" stroke-width="1.1"/>` + dia(20.3, 21, 5.2, '#f2d07a') + dia(20.3, 21, 3.2, '#2f4a7a') + dia(20.3, 21, 1.5, '#f2d07a'))
    + esLay(esPli('#c8332e', [23.4, 26], [25.2, 26], [25.2, 38.4], [23.4, 37]) + esPli('#f4c63a', [25.2, 26], [27.6, 26], [27.6, 37.4], [25.2, 38.4]) + esPli('#c8332e', [27.6, 26], [29.4, 26], [29.4, 38.6], [27.6, 37.4])),
  /* Navidad : le belén, l'étable et son étoile. */
  navidad: () => esSol(15)
    + esLay(esBlob('#5a3a2c', [[7, 16], [33, 16], [33, 35.6], [7, 35.6]], [18, 22], 1.4))
    + `<circle cx="20" cy="25" r="8" fill="#f6cf4a" opacity=".35" BL1/>`
    + esLay(esPli('#a8744a', [5.6, 16], [8.8, 16], [8.8, 36.4], [5.6, 36.4]) + esPli('#a8744a', [31.2, 16], [34.4, 16], [34.4, 36.4], [31.2, 36.4]))
    + esLay(esPli('#d9a65a', [1.6, 18.6], [20, 8], [20, 12.4], [3, 21.6]) + esPli('#b9823e', [20, 8], [38.4, 18.6], [37, 21.6], [20, 12.4]))
    + esLay(oStrip('#96683f', [[13, 30.6], [26.4, 37]], 1.3) + oStrip('#96683f', [[27, 30.6], [13.6, 37]], 1.3) + esBlob('#e8c060', [[9.8, 26.6], [30.2, 26.6], [27.4, 32.6], [12.6, 32.6]], [18, 29], 2))
    + esLay(esBlob('#fffaf0', [[16.4, 22.6], [27, 22], [29.2, 27], [15.6, 28]], [21, 24.6], 2.4) + esGrain(14.2, 24, 3.3, '#f2c9a8'))
    + esLay(star5(20, 7, 6.6, '#f6cf4a', 8, .42)),
};
