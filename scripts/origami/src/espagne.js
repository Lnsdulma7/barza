/* Icônes de culture du voyage espagnol (8) : charte origami à facettes, viewBox 0 0 40 40, sol vers y 35.
   Affichées à 30 px : une seule silhouette forte par icône, peu de détails, couleurs lisibles sur fond clair et sombre.
   Se charge après lib.js et persos.js : réutilise blob, tri, ell, oStrip, dia. Écrites par gen.mjs (lot icones) dans
   src/assets/icones/es-<nom>.svg. */
let ES_N = 0;
const esBlob = (c, pts, A, h, k = .5) => blob(c, pts, A, h, 5000 + ES_N++, k);
const esBox = (c, x0, y0, x1, y1, h = 2) => esBlob(c, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], [x0 + (x1 - x0) * .42, y0 + (y1 - y0) * .4], h);
const esLay = (s) => `<g SH>${s}</g>`;
const esSol = (rx = 14) => `<ellipse cx="20" cy="37" rx="${rx}" ry="1.5" fill="#3a2418" opacity=".25" BL1/>`;
/* Facette plate : quadrilatère plié en deux tons. */
const esPli = (c, a, b, d, e, k = 1) => {
  const f = (p, t) => `<polygon points="${P(p)}" fill="${shade(c, t * k)}" stroke="${shade(c, t * k)}" stroke-width=".18" stroke-linejoin="round"/>`;
  return f([a, b, d], 1.08) + f([a, d, e], .9);
};
/* Toit à deux pans vu de face, arête décalée. */
const esToit = (c, x0, x1, y, xs, ys) => tri(c, [x0, y, 0], [xs, ys, 3], [xs + (x1 - xs) * .15, y, 1.6], 1.08) + tri(c, [xs, ys, 3], [x1, y, 0], [xs + (x1 - xs) * .15, y, 1.6], .86);
/* Arche ajourée : tracé du trou, puis anneau de claveaux pliés. */
const esTrou = (cx, base, r, y) => `M${cx - r},${base} V${y} A${r},${r} 0 0 1 ${cx + r},${y} V${base} Z`;
const esAjour = (inner, trous) => {
  const id = 'esc' + ES_N++;
  return `<clipPath id="${id}"><path d="M-5,-5 H45 V45 H-5 Z ${trous.join(' ')}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
};
/* Arche à lobes (plâtre ciselé de l'Alhambra). */
const esLobes = (cx, base, r, y, n) => {
  let d = `M${cx - r},${base} V${y}`;
  for (let i = 1; i <= n; i++) { const a = Math.PI * (1 + i / n), c = r * Math.sin(Math.PI / 2 / n) * 1.05; d += ` A${f1(c)},${f1(c)} 0 0 1 ${f1(cx + Math.cos(a) * r)},${f1(y + Math.sin(a) * r)}`; }
  return d + ` V${base} Z`;
};
const esClaveaux = (cx, y, r, w, n, c1, c2, a0 = Math.PI, a1 = 2 * Math.PI) => {
  let s = '';
  for (let i = 0; i < n; i++) {
    const p = (R, k) => { const a = a0 + (a1 - a0) * k / n; return [cx + Math.cos(a) * R, y + Math.sin(a) * R]; };
    s += esPli(i % 2 ? c2 : c1, p(r + w, i), p(r + w, i + 1), p(r, i + 1), p(r, i), 1.06 - .2 * i / n);
  }
  return s;
};
const esEau = (y, c = '#5f9fc4') => esBlob(c, [[3, y + 1], [12, y - .4], [22, y + .3], [32, y - .5], [37.4, y + 1.2], [33, y + 4.2], [20, y + 5], [7, y + 4.2]], [17, y + 1.6], 1.4);
const esRaisins = (x, y) => tri('#5a8a3c', [x - .4, y - 2, 1], [x + 3.4, y - 4.6, 0], [x + 3.6, y - 1.4, 0])
  + [[-2.3, 0], [0, -.4], [2.3, 0], [-1.2, 2], [1.2, 2], [0, 4]].map(([a, b]) => esBlob('#a9c454', ell(x + a, y + b, 1.5, 1.5, 0, 7, .3), [x + a - .4, y + b - .5], 1.6)).join('');

/* Habillage : ombre calculée sur toute l'image, sinon elle est coupée net sous les bandes fines ; tracés arrondis au
   dixième et filtre de grain inutilisé retiré, pour alléger le fichier. */
const esIcone = (id, table = ES_ICON) => noGrain(wrapO(table[id](), '0 0 40 40'))
  .replace(/(<filter id="p\d+ds") x="-20%" y="-20%" width="140%" height="140%"/, '$1 filterUnits="userSpaceOnUse" x="-4" y="-4" width="48" height="48"')
  .replace(/<filter id="p\d+pp"[\s\S]*?<\/filter>/, '')
  .replace(/ (points|d)="([^"]+)"/g, (_, k, v) => ` ${k}="${v.replace(/\d+\.\d+/g, n => String(+(+n).toFixed(1)))}"`);

const ES_ICON = {
  /* Madrid : la tourelle de la Real Casa de Correos, son horloge, sa boule dorée et les raisins du Nouvel An. */
  horloge: () => esSol(13)
    + esLay(esBox('#b5503c', 5, 24.5, 35, 36.4, 2) + esPli('#f0e4d0', [4, 22.6], [36, 22.6], [36, 25], [4, 25]))
    + esLay(esBox('#f0e4d0', 10.4, 9.6, 29.6, 36.4, 3) + esPli('#d9c6a6', [9.2, 8], [30.8, 8], [30.8, 10.4], [9.2, 10.4]))
    + esLay(esToit('#56607a', 13.4, 26.6, 8, 20, 3.4)) + esLay(esBlob('#f2c94e', ell(20, 2.9, 1.9, 1.9, 0, 8, .2), [19.4, 2.3], 2))
    + esLay(esBlob('#3f4660', ell(20, 19.6, 7.8, 7.8, 0, 12, .26), [19, 18], 2, .8))
    + esBlob('#fffaf0', ell(20, 19.6, 6, 6, 0, 12, .26), [19, 18.4], 1.2)
    + `<path d="M20.3,19.8 V15.8" stroke="#3a3448" stroke-width="1.7"/><path d="M20,20.4 L16.9,14.9" stroke="#c8433d" stroke-width="1.1"/><circle cx="20" cy="19.8" r="1.1" fill="#3a3448"/>`
    + `<g transform="translate(30.6 28.6) scale(1.4) translate(-30.4 -30)">${esLay(esRaisins(30.4, 30.6))}</g>`,
  /* Tolède : le pont d'Alcántara, sa grande arche sur le Tage et sa porte fortifiée. */
  pont: () => {
    const trous = [esTrou(13.4, 36, 7, 30), esTrou(27, 36, 2.9, 30.4)];
    return esSol(15) + esEau(32)
      + ''
      + esLay(esAjour(esBlob('#cfa56c', [[2.4, 20], [37.6, 20], [37.6, 34], [2.4, 34]], [16, 23], 2.4), trous)
        + esClaveaux(13.4, 30, 7, 1.9, 9, '#e6c690', '#d2a868') + esClaveaux(27, 30.4, 2.9, 1.3, 7, '#e6c690', '#d2a868'))
      + esLay(esPli('#e6c690', [1.4, 18.2], [31, 18.2], [31, 20.8], [1.4, 20.8]))
      + esLay(esBox('#c69a62', 29.8, 8, 38, 35.4, 3) + [29.4, 32.6, 35.8].map(x => esBox('#dbb47e', x, 4.8, x + 2.5, 8.6, 1)).join('')
        + `<path d="M31.9,19.6 V14.6 a2,2 0 0 1 4,0 V19.6 Z" fill="#4a3528"/>`);
  },
  /* Grenade : les arcs à lobes de l'Alhambra, colonnes fines, frise d'azulejos et vasque. */
  alhambra: () => {
    const trous = [esLobes(20, 40, 5.4, 19.6, 7), esLobes(8.8, 40, 3.4, 21, 5), esLobes(31.2, 40, 3.4, 21, 5)];
    const col = (x) => esPli('#fffaf0', [x - .8, 24], [x + .8, 24], [x + .8, 34], [x - .8, 34]) + esPli('#e0c08a', [x - 1.8, 21.8], [x + 1.8, 21.8], [x + 1, 24.2], [x - 1, 24.2]) + esPli('#e0c08a', [x - 1.3, 33.8], [x + 1.3, 33.8], [x + 1.7, 35.6], [x - 1.7, 35.6]);
    return esSol(15)
      + esLay(esAjour(esBlob('#ecca98', [[3.4, 9], [36.6, 9], [36.6, 22.6], [3.4, 22.6]], [17, 13], 2.4)
        + esClaveaux(20, 19.6, 5, 2.6, 7, '#fbecd0', '#f3ddb6') + esClaveaux(8.8, 21, 3, 2.2, 5, '#fbecd0', '#f3ddb6') + esClaveaux(31.2, 21, 3, 2.2, 5, '#fbecd0', '#f3ddb6'), trous))
      + esLay([4.4, 13.4, 26.6, 35.6].map(col).join(''))
      + esLay(esPli('#2f7f96', [2.4, 6.2], [37.6, 6.2], [37.6, 9.8], [2.4, 9.8]) + [6, 13, 20, 27, 34].map(x => dia(x, 8, 1.5, '#f6e3b4')).join(''))
      + esLay(esToit('#b5583e', 1.4, 38.6, 6.4, 17, 2.6))
      + esLay(esPli('#efe4d2', [18.4, 31], [21.6, 31], [22.2, 35], [17.8, 35]) + esPli('#fffaf0', [15.8, 34.4], [24.2, 34.4], [25, 36.4], [15, 36.4])) + esLay(esBlob('#fffaf0', [[14.4, 28.4], [25.6, 28.4], [23.4, 31.6], [16.6, 31.6]], [19, 29.6], 1.4) + esBlob('#6fb4d8', ell(20, 28.4, 5.2, 1.1, 0, 10, .2), [19, 28.1], .6));
  },
  /* Ripoll : le porche roman, ses voussures emboîtées et sa porte sombre. */
  porche: () => {
    const panneau = (x0, x1) => [15, 20.2, 25.4, 30.6].map((y, i) => esPli(i % 2 ? '#d8c39c' : '#e8d8b6', [x0, y], [x1, y], [x1, y + 4.8], [x0, y + 4.8]) + dia((x0 + x1) / 2, y + 2.4, 1.3, '#a08358')).join('');
    const ordre = (r, w, n, c1, c2) => esLay(esPli(c1, [20 - r - w, 24], [20 - r, 24], [20 - r, 36.4], [20 - r - w, 36.4]) + esPli(c2, [20 + r, 24], [20 + r + w, 24], [20 + r + w, 36.4], [20 + r, 36.4]) + esClaveaux(20, 24, r, w, n, c1, c2));
    return esSol(16)
      + esLay(esBlob('#a99878', [[7, 12], [20, 4.4], [33, 12]], [18, 9], 2) + esPli('#96604a', [5.4, 11.4], [20, 2.8], [20, 5], [6.6, 12.8]) + esPli('#7d4c3a', [20, 2.8], [34.6, 11.4], [33.4, 12.8], [20, 5]))
      + esLay(esBox('#c8b48c', 1.8, 11.6, 38.2, 36.4, 2) + panneau(2.6, 6.8) + panneau(33.2, 37.4))
      + esLay(esPli('#efe2c4', [1, 10.4], [39, 10.4], [39, 13], [1, 13]))
      + ordre(10, 2.4, 13, '#f0e3c6', '#d6c096') + ordre(7.7, 2.4, 11, '#c98f62', '#a8714a') + ordre(5.4, 2.4, 9, '#f0e3c6', '#d6c096')
      + `<path d="${esTrou(20, 36.4, 5.4, 24)}" fill="#2f2434"/><path d="M20,18.6 A5.4,5.4 0 0 1 25.4,24 V36.4 H20 Z" fill="#43334a"/>`;
  },
  /* Saragosse : la basilique du Pilar derrière le pont de Pierre et l'Èbre. */
  pilar: () => {
    const tour = (x) => esLay(esBox('#d79a66', x - 2.2, 10.4, x + 2.2, 27, 2) + esPli('#f0dcb8', [x - 2.7, 14.6], [x + 2.7, 14.6], [x + 2.7, 16], [x - 2.7, 16]) + esToit('#3f7f8c', x - 2.6, x + 2.6, 10.6, x, 3));
    const arcs = [6.6, 15.5, 24.5, 33.4], trous = arcs.map(x => esTrou(x, 40, 3.1, 31.4));
    return esSol(15) + tour(6.2) + tour(33.8)
      + esLay(esBox('#e0ab78', 9.6, 18, 30.4, 27, 2)) + esLay(esBox('#f0dcb8', 14.4, 14.6, 25.6, 19, 1.4))
      + esLay(esBlob('#3f8f9c', [[13.6, 15], [14.6, 10.4], [17, 7.4], [20, 6.2], [23, 7.4], [25.4, 10.4], [26.4, 15]], [18.6, 10], 4)
        + `<path d="M17,14.8 L18.4,7.2 M23,14.8 L21.6,7.2" stroke="#f2c94e" stroke-width="1.1"/>`)
      + esLay(esPli('#f0dcb8', [18.9, 3.6], [21.1, 3.6], [21.1, 6.8], [18.9, 6.8]) + esToit('#f2c94e', 18.4, 21.6, 3.8, 20, .8))
      + esEau(32.6)
      + esLay(esAjour(esBlob('#b9ab94', [[1.6, 26], [38.4, 26], [38.4, 35.4], [1.6, 35.4]], [17, 28], 2), trous)
        + arcs.map(x => esClaveaux(x, 31.4, 3.1, 1.1, 7, '#ddd0b8', '#a89a82')).join(''))
      + esLay(esPli('#ddd0b8', [1, 24.8], [39, 24.8], [39, 27], [1, 27]));
  },
  /* Anboto : la crête calcaire, son nuage d'orage et la forêt au pied. */
  foret: () => {
    const hetre = (x, y, r, c) => esLay(oStrip('#9a8f86', [[x, y + 1], [x, y - r * 1.2]], .8) + esBlob(c, ell(x, y - r * 1.75, r, r * 1.08, 0, 9, .25), [x - r * .3, y - r * 2.1], r * .8));
    const roc = (a, b, d, k) => tri('#a9adb8', a, b, d, k);
    return esSol(15)
      + esLay(roc([2, 34, 0], [10, 17, 2], [15, 34, 2], 1.1) + roc([10, 17, 2], [15, 34, 2], [14, 20, 1], .84)
        + roc([14, 20, 1], [21, 4, 5], [15, 34, 2], 1.16) + roc([21, 4, 5], [15, 34, 2], [23, 34, 3], .98) + roc([21, 4, 5], [23, 34, 3], [28, 17, 2], .78)
        + roc([28, 17, 2], [23, 34, 3], [31, 34, 1], .9) + roc([28, 17, 2], [31, 14.4, 2], [31, 34, 1], .98) + roc([31, 14.4, 2], [31, 34, 1], [38, 34, 0], .7)
        + tri('#d9dce2', [17.6, 11.8, 1], [21, 4, 4], [20.6, 13.4, 3], 1.1) + tri('#d9dce2', [21, 4, 4], [20.6, 13.4, 3], [24.2, 9.8, 1], .88))
      + esLay(`<polygon points="31.6,10.4 27.4,17.4 30.4,17.4 28.4,23.4 34.6,15.2 31.6,15.2 34,10.4" fill="#f6cf4a" stroke="#d9a02e" stroke-width=".3"/>`)
      + esLay(esBlob('#66708c', [[22.6, 9.4], [24.4, 6], [28, 5.6], [30.4, 3.2], [34, 4.4], [35.4, 7], [38, 8.4], [37, 11.6], [30, 12.4], [24, 11.8]], [29, 7], 3))
      + esLay(esBlob('#6f9a4a', [[2, 34], [12, 31.6], [26, 32], [38, 34], [35, 37], [5, 37]], [17, 33.6], 1.4))
      + hetre(20.4, 33.4, 4.6, '#3f7f4c') + hetre(8.6, 34.6, 5.2, '#5f9f4e') + hetre(30.6, 34.8, 5.4, '#4f9458');
  },
  /* Cantabrie : la cabane pasiega (toit de lauzes, escalier extérieur vers l'étage) et le muret de pierre sèche dans le pré. */
  cabane: () => {
    const pierres = (y, xs, h) => xs.slice(0, -1).map((x, i) => esBox(['#c3bdb0', '#a7a196', '#d2ccbf', '#b3ab9c'][(i + (y | 0)) % 4], x + .15, y, xs[i + 1] - .15, y + h, 1.2)).join('');
    const rang = (y, d) => pierres(y, [8, 13 + d, 18.4 - d, 24 + d, 29 - d, 33], 4.2);
    const pan = (a, b, c, k) => esPli(c, a, b, [b[0], b[1] + 3], [a[0], a[1] + 3], k);
    return esSol(16)
      + esLay(esBlob('#7fb05a', [[1.4, 30], [9, 25], [28, 24], [38.6, 28.6], [38, 36.4], [2, 36.4]], [17, 28], 2.4))
      + esLay(esBlob('#c9bda4', [[8, 14], [20.5, 5], [33, 14]], [19, 11], 2) + rang(13.8, 0) + rang(18, 1.4) + rang(22.2, 0) + rang(26.4, 1.4) + rang(30.4, 0))
      + esLay(pan([4.6, 14.6], [20.5, 2.6], '#8790a0') + pan([20.5, 2.6], [36.4, 14.6], '#5f6778') + `<path d="M9.9,10.6 V13.6 M15.2,6.6 V9.6 M25.8,6.6 V9.6 M31.1,10.6 V13.6" stroke="#4a5160" stroke-width=".6"/>`)
      + `<path d="M23.4,33 V27.6 a2.8,2.8 0 0 1 5.6,0 V33 Z" fill="#3a2a26"/>`
      + esLay(esBox('#9a5c36', 17.6, 12.6, 23, 21.6, 1.2))
      + esLay([[17, 23.8, 21.6], [13.8, 17, 24.4], [10.6, 13.8, 27.2], [7.4, 10.6, 30]].map(([a, b, y]) => esPli('#e3c795', [a, y], [b, y], [b, 34], [a, 34], .94) + esPli('#fff4da', [a - .3, y - .5], [b, y - .5], [b, y + .7], [a - .3, y + .7])).join(''))
      + esLay(pierres(31.4, [2, 7.6, 14, 20, 26.6, 32, 38], 4.9));
  },
  /* Finisterre : le phare de pierre claire à pans et sa maison, sur la falaise. */
  phare: () => esSol(15) + esEau(32, '#4f8fb8')
    + `<g transform="translate(1.6 0)"><polygon points="21,7.6 36.6,3 36.6,12.8" fill="#f6d25e" opacity=".85"/>`
    + esLay(esBlob('#8f7f6c', [[3, 34.4], [6, 29], [12, 27], [26, 27], [31, 30], [34, 34.4], [24, 36], [10, 36]], [16, 29.6], 3))
    + esLay(esBox('#e9dcc4', 6.6, 21, 16, 28.4, 2) + esPli('#b5583e', [7.6, 18.4], [15, 18.4], [17, 21.4], [5.6, 21.4]) + esPli('#4a5570', [9, 23], [11.4, 23], [11.4, 26], [9, 26]))
    + esLay(tri('#f3e8d4', [14, 28.4, 0], [15.4, 12.4, 1], [17.6, 28.4, 2], 1.04) + tri('#f3e8d4', [15.4, 12.4, 1], [17.6, 28.4, 2], [17.8, 12.4, 2], 1.04)
      + esPli('#fbf3e6', [17.8, 12.4], [22, 12.4], [22.6, 28.4], [17.6, 28.4]) + esPli('#cbbb9f', [22, 12.4], [24.6, 12.4], [26, 28.4], [22.6, 28.4])
      + esPli('#4a5570', [18.8, 16.4], [21, 16.4], [21, 19.4], [18.8, 19.4]) + esPli('#4a5570', [18.8, 22.4], [21, 22.4], [21, 25.4], [18.8, 25.4]))
    + esLay(esPli('#c9b590', [13.4, 10.8], [26.6, 10.8], [25.6, 13], [14.4, 13]))
    + esLay(esBlob('#f6cf4a', [[16, 5.6], [24, 5.6], [24, 11], [16, 11]], [19, 7.6], 2) + `<path d="M16.2,5.6 V11 M20,5.6 V11 M23.8,5.6 V11" stroke="#4a5570" stroke-width=".9"/>`)
    + esLay(esToit('#4a5570', 14.8, 25.2, 5.8, 20, 1.4)) + '</g>',
};
