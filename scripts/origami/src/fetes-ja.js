/* Icônes des fêtes japonaises (12) : charte origami à facettes, viewBox 0 0 40 40, sol vers y 36.
   Se charge après lib, persos, troupe2, espagne.js (esBlob, esBox, esLay, esSol, esPli) et la signature sig-ja.js (FU, MOTIF, fBande, fNoeud, trait).
   Ni drapeau ni disque rouge, ni chrysanthème, ni couple de poupées impériales, ni casque de guerrier ; aucun objet de culte, aucune figure sacrée. */
const jaCercle = (x, y, r, c, h = 2) => esBlob(c, ell(x, y, r, r, 0, 12, .2), [x - r * .3, y - r * .35], h);
// fleur à cinq pétales échancrés (cerisier) ou ronds (pêcher, prunier)
const jaFleur = (x, y, r, c, { fendu = true, coeur = '#c9486e', a0 = -90 } = {}) => [...Array(5)].map((_, i) => `<g transform="translate(${x} ${y}) rotate(${a0 + 90 + i * 72}) scale(${r / 5})">${fendu ? tri(c, [0, 0, 0], [-2.5, -3, 0], [0, -4, .9]) + tri(c, [-2.5, -3, 0], [-1.1, -5.2, 0], [0, -4, .9], 1.05) + tri(c, [0, 0, 0], [0, -4, .9], [2.5, -3, 0], .9) + tri(c, [0, -4, .9], [1.1, -5.2, 0], [2.5, -3, 0], .94) : tri(c, [0, 0, 0], [-2.6, -2.8, 0], [0, -5, .8], 1.04) + tri(c, [0, 0, 0], [0, -5, .8], [2.6, -2.8, 0], .9)}</g>`).join('') + [0, 72, 144, 216, 288].map(a => { const q = (a + a0 + 36) * Math.PI / 180; return `<circle cx="${f1(x + Math.cos(q) * r * .3)}" cy="${f1(y + Math.sin(q) * r * .3)}" r="${f1(r * .09)}" fill="${coeur}"/>`; }).join('') + `<circle cx="${x}" cy="${y}" r="${f1(r * .15)}" fill="${coeur}"/>`;
// tige de bambou à nœuds, coupée en biseau
const jaBambou = (x, y0, y1, w, c = '#6fa04a') => esPli(c, [x - w, y0 + w * 1.5], [x + w, y0 - w * 1.1], [x + w, y1], [x - w, y1]) + `<polygon points="${P([[x - w, y0 + w * 1.5], [x + w, y0 - w * 1.1], [x + w * .9, y0 + w * .6], [x - w * .2, y0 + w * 1.9]])}" fill="#e9f0bf"/>` + [.42, .74].map(t => `<path d="M${f1(x - w)},${f1(y0 + (y1 - y0) * t)} H${f1(x + w)}" stroke="#3f6a2c" stroke-width=".7"/>`).join('');
// carpe de tissu (koinobori) qui flotte vers la droite ; (x, y) = bouche
const jaCarpe = (x, y, k, c, c2, ec, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">` + esLay(esBlob(c, [[0, -4.2], [8, -4.8], [16, -3.2], [21, -1.8], [21, 1.6], [15, 3.6], [8, 4.8], [0, 4.2]], [9, -1.4], 2.6, .6) + tri(c2, [20, -2, 0], [29, -5.4, 0], [25.4, 0, 1]) + tri(c2, [20, 1.8, 0], [25.4, 0, 1], [29, 4.8, 0], .9) + tri(c2, [20, -2, 0], [25.4, 0, 1], [20, 1.8, 0]) + tri(c2, [9, -4.8, 0], [15, -7, 0], [15.4, -3.2, .6]) + tri(c2, [9, 4.6, 0], [13.6, 6.8, 0], [14.6, 3.6, .6], .9))
  + `<ellipse cx="0.2" cy="0" rx="1.3" ry="4.2" fill="${shade(c2, .7)}"/><circle cx="4.8" cy="-.8" r="2.1" fill="#fffaf0"/><circle cx="5" cy="-.8" r="1.1" fill="#2a2430"/>` + [[10, -1.6], [10, 1.8], [13.4, 0], [16.6, -1], [16.4, 1.6]].map(([a, b]) => `<path d="M${a},${b - 1.5} q1.9,1.5 0,3" stroke="${ec}" stroke-width=".8" fill="none" stroke-linecap="round"/>`).join('') + '</g>';
const jaBoule = (x, y, r, c, h = 2.4) => esBlob(c, ell(x, y, r, r * .92, 0, r < 3 ? 8 : 9, .3), [x - r * .3, y - r * .4], h, .55);
const vapeur = (pts, c = '#cdbba0') => pts.map(([x, y]) => trait(`M${x},${y} q-2,-2.2 0,-4.4 q1.6,-1.8 .2,-3.8`, c, 1)).join('');

const FETE_ICON_JA = {
  /* Shōgatsu : le décor de bambou et de pin posé devant les maisons, fleurs de prunier. */
  shogatsu: () => esSol(12)
    + esLay([[10, 30, 2.6, 17], [12, 29, 6, 11], [30, 30, 37.4, 17], [28, 29, 34, 11], [11, 30, 2.4, 23], [29, 30, 37.6, 23]].map(([a, b, c, e], i) => oLeaf(i % 2 ? '#3f7a4a' : '#2f6440', [a, b], [c, e], 2.3)).join(''))
    + esLay(jaBambou(14, 9.4, 28, 2.9) + jaBambou(26, 12.6, 28, 2.9) + jaBambou(20, 4.6, 29, 3.1, '#7fb054'))
    + esLay(esBlob('#d8b06a', [[9.6, 25.4], [30.4, 25.4], [31, 36.4], [9, 36.4]], [18, 29], 2.6)) + [...Array(8)].map((_, i) => `<path d="M${11.4 + i * 2.5},26.4 V35.8" stroke="#a87f3c" stroke-width=".5"/>`).join('')
    + esLay(oStrip('#b98a3c', [[9.4, 28.6], [30.6, 28.6]], 1) + oStrip('#b98a3c', [[9.2, 33.4], [30.8, 33.4]], 1))
    + esLay(jaFleur(11.6, 25, 3.8, '#f0a0b4', { fendu: false }) + jaFleur(17.4, 27.6, 2.9, '#fbeedd', { fendu: false, a0: -60 }) + jaFleur(28.4, 25.4, 3.6, '#e0708a', { fendu: false, coeur: '#f6cf4a', a0: -70 })),
  /* Setsubun : la boîte de bois pleine de haricots de soja grillés et le masque d'oni en papier, bleu. */
  setsubun: () => esSol(15)
    + esLay([[-1, 12], [1, 28]].map(([d, x]) => tri('#f0c04a', [x - d * 2.4, 8.4, 0], [x + d * 1.6, .8, 1.4], [x + d * 3, 9.6, 0], d > 0 ? .86 : 1.05)).join('') + [[9, 15], [10, 9.6], [15, 6.4], [20, 5.4], [25, 6.4], [30, 9.6], [31, 15]].map(([x, y]) => esBlob('#4a3a52', ell(x, y, 3.4, 3.2, 0, 7, .3), [x - 1, y - 1.2], 1.6)).join('') + esBlob('#4f86b4', [[9.4, 13], [13, 8.6], [27, 8.6], [30.6, 13], [30, 21], [26, 26.4], [14, 26.4], [10, 21]], [17, 13], 4.4))
    + [15, 25].map((x, i) => `<ellipse cx="${x}" cy="14.4" rx="2.3" ry="2.1" fill="#fdf3d6"/><circle cx="${x + (i ? -.3 : .3)}" cy="14.6" r="1.15" fill="#2a2430"/>`).join('') + trait('M12,10.8 L17.4,12 M28,10.8 L22.6,12', '#2f2a44', 1.3)
    + esLay(esBlob('#6fa3cc', [[18, 16], [22, 16], [23.2, 19.4], [16.8, 19.4]], [19.4, 17], 1.4)) + `<path d="M14,21 Q20,24 26,21 Q24,25 20,25 Q16,25 14,21Z" fill="#7a2a30"/>` + tri('#fdf6e6', [15.4, 21.4, 0], [17.4, 22, 0], [16.2, 18.8, .5]) + tri('#fdf6e6', [24.6, 21.4, 0], [22.6, 22, 0], [23.8, 18.8, .5])
    + esLay([[8.4, 24.6], [12, 23.2], [16, 23], [20, 22.8], [24, 23], [28, 23.2], [31.6, 24.6], [14, 21.4], [26, 21.4]].slice(0, 7).map(([x, y]) => jaBoule(x, y + 1.4, 2.2, '#e9c684', 1.2)).join(''))
    + esLay(esBlob('#e2bf86', [[5.4, 25.6], [34.6, 25.6], [33, 36.6], [7, 36.6]], [16, 29], 2.4) + esBox('#eed3a2', 4.4, 25, 35.6, 27.2, .8)) + trait('M9.4,27.4 V36 M30.6,27.4 V36', '#a87a44', .6) + `<path d="M17,31.8 q3,-3 6,0 q-3,3 -6,0Z" fill="none" stroke="#a8622c" stroke-width=".9"/>`
    + esLay([[3.4, 34.6], [37, 35], [35.6, 20]].map(([x, y]) => jaBoule(x, y, 1.9, '#e9c684', 1.1)).join('')),
  /* Hinamatsuri : les gâteaux de riz en losange, rose, blanc et vert, et la branche de pêcher (aucune poupée). */
  hinamatsuri: () => esSol(13) + '<g transform="translate(1.4 .6) scale(.91)">'
    + esLay(oStrip('#7a5238', [[30, 30], [27, 18], [31, 9], [29, 2.6]], 1) + oStrip('#7a5238', [[27.4, 18], [20, 11], [13, 9]], .8) + [[31, 9, 36.4, 5.6], [20, 11, 18, 4.4], [27.6, 20, 34.6, 18]].map(([a, b, c, e]) => oLeaf('#6fa650', [a, b], [c, e], 1.4)).join(''))
    + esLay(jaFleur(28.8, 4.6, 4.2, '#f08aa4', { fendu: false, coeur: '#f6cf4a' }) + jaFleur(13, 8.6, 4.2, '#f08aa4', { fendu: false, coeur: '#f6cf4a', a0: -50 }) + jaFleur(23.4, 12.6, 4.6, '#f6a8ba', { fendu: false, coeur: '#c9486e', a0: -110 }) + jaFleur(33, 13, 3.6, '#f6a8ba', { fendu: false, coeur: '#c9486e' }))
    + esLay([[31.6, '#7fb06a'], [27.2, '#fbf3e2'], [22.8, '#f09aae']].map(([y, c]) => esPli(c, [4, y], [18, y + 5], [18, y + 8.6], [4, y + 3.6], .96) + esPli(c, [18, y + 5], [32, y], [32, y + 3.6], [18, y + 8.6], .84) + tri(c, [4, y, 0], [18, y - 5, 1], [18, y + 5, 1.4], 1.06) + tri(c, [18, y - 5, 1], [32, y, 0], [18, y + 5, 1.4], 1.02)).join('')) + '</g>',
  /* Hanami : les boulettes de riz aux trois couleurs sous une branche de cerisier. */
  hanami: () => esSol(12)
    + esLay(oStrip('#6b4636', [[1, 6], [13, 9.4], [24, 6], [37, 9]], 1.3) + oStrip('#6b4636', [[13, 9.4], [8, 16], [3, 18]], .9) + oStrip('#6b4636', [[28, 7], [33.4, 14.6]], .9))
    + esLay([[6.2, 6.6, 4.6, -90], [15.6, 6.4, 5, -60], [26, 5.2, 4.8, -100], [34.4, 8.6, 4.2, -70], [6, 17, 4.4, -80], [33.6, 17.4, 4, -60]].map(([x, y, r, a]) => jaFleur(x, y, r, '#f9c3d0', { a0: a })).join(''))
    + `<g transform="rotate(24 20 26)">` + esLay(oStrip('#c9a35c', [[20, 11], [20, 39]], .6) + jaBoule(20, 15.6, 4.5, '#f09aae') + jaBoule(20, 23, 4.5, '#fdf6e6') + jaBoule(20, 30.4, 4.5, '#9cc06a')) + '</g>'
    + esLay([[30.4, 27, 30], [33, 33.6, -20], [6.4, 27.4, 50], [9, 34.6, 10]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">${oLeaf('#f9c3d0', [0, 1.8], [0, -2], 1.2)}</g>`).join('')),
  /* Kodomo no hi : les carpes de tissu qui nagent dans le vent, indigo, lagon et orange. */
  kodomo: () => esSol(8)
    + esLay(oStrip('#b98a4a', [[6, 37], [6, 3]], .9) + jaCercle(6, 2.8, 1.7, '#e6b04a', 1)) + esLay([0, 60, 120, 180, 240, 300].map((a, i) => { const q = a * Math.PI / 180; return tri(i % 2 ? '#e07c42' : '#3c979a', [6, 7, 1], [6 + Math.cos(q) * 4, 7 + Math.sin(q) * 4, 0], [6 + Math.cos(q + .7) * 3.4, 7 + Math.sin(q + .7) * 3.4, 0]); }).join(''))
    + [14.2, 23.6, 31.6].map(y => trait(`M6,${y - 1.6} L9,${y}`, '#8a6844', .5)).join('')
    + jaCarpe(8.6, 14.4, 1.04, '#41609a', '#293f6c', '#f3ead2', -6) + jaCarpe(8.6, 23.8, .88, '#e07c42', '#b05428', '#fdf0d4', 4) + jaCarpe(8.6, 31.8, .7, '#3c979a', '#23606c', '#f3ecd4', -3),
  /* Tanabata : les vœux écrits sur des bandes de papier, accrochés au bambou. */
  tanabata: () => esSol(7)
    + esLay(oStrip('#6fa04a', [[12, 37.4], [13, 22], [17, 9], [26, 2.4]], 1.1) + oStrip('#6fa04a', [[13.4, 20], [24, 14], [33, 13.6]], .7) + oStrip('#6fa04a', [[12.6, 27], [6, 22], [3, 22]], .6))
    + esLay([[26, 2.4, 33, 1.4], [25, 3, 31, 6], [22, 5, 20, .4], [18, 8, 11, 5], [17, 10, 10, 10], [33, 13.6, 39, 11], [32, 13.6, 38.4, 16], [25, 13.8, 24.6, 8.4], [14, 18, 7, 15.6], [6, 22, 2, 17]].map(([a, b, c, e], i) => oLeaf(i % 2 ? '#7fb054' : '#4f8f48', [a, b], [c, e], 1.3)).join(''))
    + [[21.4, 15.4, '#e07c42', -3], [28, 14, '#f0c04a', 4], [34.4, 13.8, '#4f86b4', -2], [5.4, 22, '#8a5484', 3]].map(([x, y, c, r], i) => { const h = i === 1 ? 15 : 12.4; return `<g transform="rotate(${r} ${x} ${y})">` + trait(`M${x},${y} v2.6`, '#8a6844', .5) + esLay(esPli(c, [x - 2.6, y + 2.6], [x + 2.6, y + 2.6], [x + 2.6, y + h], [x - 2.6, y + h])) + trait(`M${x + .9},${y + 4.8} v${h - 7.4} M${x - 1},${y + 4.8} v${h - 9.4}`, '#fdf3df', .8).replace('/>', ' stroke-dasharray="1.6 1.1"/>') + '</g>'; }).join('')
    + esLay(star5(34, 32, 3.8, '#f6cf4a', 5, .46) + star5(21.6, 34, 2.4, '#f6dc8a', 5, .46) + star5(5, 6, 2.6, '#f6dc8a', 5, .46)),
  /* Obon : la lanterne de papier allumée des danses d'été, et deux petites sur leur fil (ni autel, ni visage : rien du Chōchin-obake). */
  obon: () => { const graine = ES_N; const lanterne = (x, y, k, c, c2, n) => { const w = t => 4.6 + 6.2 * Math.pow(Math.sin(Math.PI * (.1 + t * .8)), .8), H = 19, Q = (a, b) => [x + a * k, y + b * k], L = (a, b) => Q(a, b).map(f1).join(',');
      return esLay(oStrip('#7a5236', [Q(0, -3.4), Q(0, 0)], .7 * k) + [...Array(n)].map((_, i) => { const a = i / n, b = (i + 1) / n, p = w(a), q = w(b), A = 1.6 + a * H, B = 1.6 + b * H, f = i % 2 ? .95 : 1.04; return [[-1, -.5, .9], [-.5, .12, 1.1], [.12, .62, 1], [.62, 1, .82]].map(([u, v, s]) => esPli(c, Q(u * p, A), Q(v * p, A), Q(v * q, B), Q(u * q, B), f * s)).join(''); }).join(''))
      + [...Array(n - 1)].map((_, i) => { const t = (i + 1) / n, p = w(t), Y = 1.6 + t * H; return trait(`M${L(-p, Y)} Q${L(0, Y + 1)} ${L(p, Y)}`, shade(c, .72), .45 * k); }).join('')
      + `<ellipse cx="${x}" cy="${f1(y + 11.2 * k)}" rx="${f1(5.4 * k)}" ry="${f1(6.6 * k)}" fill="#fff3c0" opacity=".42"/>` + [[-2.3, 13.2], [2.3, 13.2], [0, 9.6]].map(([a, b]) => MOTIF.vague(...Q(a, b), .62 * k, c2)).join('')
      + esLay(esBox('#4a3a52', ...Q(-5, -.6), ...Q(5, 2.2), .7) + esBox('#4a3a52', ...Q(-5, H + 1), ...Q(5, H + 3.8), .7)); };
    const dessin = esSol(9) + trait('M1,5.6 Q20,1.4 39,5.6', '#7a5236', .9)
      + lanterne(6.2, 7, .5, '#3c979a', '#f3ecd4', 5) + lanterne(33.8, 7, .5, '#8a5484', '#f6e6ee', 5)
      + lanterne(20, 6.2, 1.12, '#f0a848', '#b05428', 8)
      + esLay(oStrip('#e07c42', [[20, 32], [20, 34]], .5) + tri('#e07c42', [20, 33, 1], [18, 38, 0], [20, 38.4, .5]) + tri('#e07c42', [20, 33, 1], [20, 38.4, .5], [22, 38, 0], .86));
    ES_N = graine + 2; // comme le dessin remplacé (deux blocs) : les facettes des fêtes suivantes ne bougent pas
    return dessin; },
  /* Tsukimi : la pleine lune d'automne, les boulettes blanches et les herbes hautes. */
  tsukimi: () => esSol(13)
    + esLay(esBlob('#f4d98a', ell(23, 14.6, 13.4, 13.4, 0, 22, 0), [19, 10], 1.6, .8)) + [[28, 9.6, 2], [30.4, 15, 1.3], [25.6, 5.4, 1]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e6c36a" opacity=".7"/>`).join('')
    + [[9, 36, 6, 20, 4.4, 6], [10, 36, 9, 18, 10.4, 3.4], [11, 36, 13, 21, 17, 9]].map(([a, b, c, e, g, h]) => trait(`M${a},${b} Q${c},${e} ${g},${h}`, '#8a9a4a', .9)).join('')
    + esLay([[4.4, 6, -1], [10.4, 3.4, 1], [17, 9, 1]].flatMap(([x, y, d]) => [0, 1, 2, 3].map(i => oLeaf(i % 2 ? '#e6cfa0' : '#d3b684', [x + (x < 5 ? .8 : x > 15 ? -1.2 : -.2) * (1 + i * .1), y + 5.4 - i * .4], [x + d * (1.4 * i - .6) + d, y - 1.6 + i * 1.7], 1)).join('')))
    + esLay(esBlob('#a8683a', [[10.6, 32], [35.4, 32], [33, 34.6], [13, 34.6]], [21, 33], 1) + esBlob('#8a5230', [[17, 34.4], [29, 34.4], [30.4, 37], [15.6, 37]], [22, 35.4], 1))
    + esLay([[14.6, 29.4], [20.2, 29.6], [25.8, 29.6], [31.4, 29.4], [17.4, 25], [23, 25.2], [28.6, 25], [20.2, 20.6], [25.8, 20.6], [23, 16.4]].map(([x, y]) => jaBoule(x, y, 2.95, '#fdf8ec', 2)).join('')),
  /* Kōnotori : la cigogne orientale (bec noir, tour de l'œil rouge) sur sa tour à nid, au-dessus des rizières. */
  kounotori: () => esLay(esBlob('#9fb7a0', [[1.6, 31], [7, 24], [14, 27.8], [25, 22.6], [33, 27], [38.4, 31], [30, 32], [10, 32]], [18, 27], 1.6)) + esLay(esBlob('#7fb8c4', [[1.4, 30], [38.6, 30], [35.6, 37.4], [4.4, 37.4]], [18, 32], 1))
    + [5.6, 10.4, 15.4, 26, 31, 35].map((x, i) => esLay([-1.4, 0, 1.4].map(u => oLeaf(i % 2 ? '#8fbb4a' : '#6f9f3c', [x, 36.4 - (i % 2) * 1.6], [x + u * 1.5, 30.6 - (i % 2) * 1.6 + Math.abs(u) * .7], .7)).join(''))).join('')
    + esLay(oStrip('#8a7a6a', [[20.6, 37.4], [20.6, 24]], 1.1) + esBlob('#7a5a3c', [[11, 21], [30.4, 21], [27.6, 25.4], [13.6, 25.4]], [19, 22.6], 1.8)) + trait('M10,21.4 L17,24.6 M13,20.6 L22,25 M20,20.8 L28.4,24.4 M31.4,21 L24,25 M27,20.6 L17,25.2', '#b08a5a', .7)
    + esLay(oStrip('#d8583a', [[19, 16], [18.6, 21.4]], .6) + oStrip('#d8583a', [[21.8, 16], [22.4, 21.4]], .6) + oLeaf('#35304a', [16, 12.6], [7.6, 17.6], 2.2) + oLeaf('#35304a', [16, 13.6], [9.4, 19.6], 1.8) + esBlob('#fffaf0', [[10.6, 14.6], [15, 9.8], [22, 8.8], [26, 10.6], [25.4, 14.8], [20.6, 17.4], [14.6, 17]], [18, 11.4], 3) + taper('#fffaf0', [[24, 12], [27.4, 8.6], [26.4, 4.6]], [2.4, 1.6, 1.5]) + jaCercle(27, 4, 2.5, '#fffaf0', 1.4) + tri('#35304a', [28.9, 2.6, 0], [29, 5.2, 0], [38, 6, .6]))
    + '<circle cx="27.6" cy="3.6" r="1.1" fill="#d8402f"/><circle cx="27.6" cy="3.6" r=".55" fill="#2a2430"/>' + trait('M15.4,13.6 q4,1.8 8,-.8', '#d9cfbe', .6)
    + esLay(jaCercle(27.8, 19.2, 2, '#f1e8d8', 1) + tri('#35304a', [29.3, 18, 0], [29.5, 19.8, 0], [33, 16.6, .4])) + '<circle cx="28.3" cy="18.6" r=".45" fill="#2a2430"/>',
  /* Shichi-go-san : le long sac de bonbons « de mille ans », une grue de papier et un pin dessinés dessus. */
  'shichi-go-san': () => esSol(10)
    + esLay([[14.6, 2.6, '#f6b6c0', -5], [18.4, .8, '#fdf3e0', -1], [22.4, 1.4, '#f6b6c0', 3], [26, 3.4, '#f4dc9a', 7]].map(([x, y, c, r]) => `<g transform="rotate(${r} ${x} 16)">${oStrip(c, [[x, y], [x, 18]], 1.5)}</g>`).join(''))
    + trait('M13.6,11 C9,2.6 3.4,7 6.4,14 M26.4,11 C31,2.6 36.6,7 33.6,14', '#e07c42', 1.2)
    + esLay(esBlob('#3c979a', [[10.6, 10.6], [29.4, 10.6], [30.4, 36.8], [9.6, 36.8]], [18, 20], 2.4, .7) + esBox('#23606c', 10.2, 10, 29.8, 13, .8)) + [13, 16.5, 20, 23.5, 27].map(x => dia(x, 11.5, .8, '#f3ecd4')).join('')
    // grue de papier plié
    + esLay(tri('#fffaf0', [18, 23.6, 1], [12.4, 15.6, 0], [21.4, 22, 1.4]) + tri('#f1e4cc', [20, 23, 1], [24, 15, 0], [23.4, 23.4, 0], .96) + tri('#fffaf0', [16, 24.6, 0], [20.4, 21.4, 1.6], [24.6, 24.6, 0]) + tri('#e6d6b8', [16, 24.6, 0], [24.6, 24.6, 0], [20.4, 27.4, .6], .92) + tri('#fffaf0', [23.4, 24.6, 0], [22.6, 23, .6], [28, 17.6, 0]) + tri('#fffaf0', [17.2, 24.6, 0], [17.6, 23, .6], [11.8, 20.4, 0], .92))
    // pin et vagues
    + esLay([[15, 33, 4.4, 2], [24.4, 32.4, 4.6, 2.1], [19.8, 30.4, 4, 1.9]].map(([x, y, a, b]) => esBlob('#a9cf7a', [[x - a, y + b], [x - a * .6, y - b * .5], [x, y - b], [x + a * .6, y - b * .5], [x + a, y + b]], [x - 1, y - .4], 1)).join('')) + trait('M12,36 H28', '#f3ecd4', .6)
    + fNoeud(20, 13.4, .5, FU.kaki, 0),
  /* Tōji : le bain de bois où flottent des yuzu, au jour le plus court. */
  toji: () => vapeur([[11, 13], [20, 11], [29, 13]], '#b9c6c8') + esSol(16)
    + esLay([[5, 5], [35, 6], [26, 2.6]].map(([x, y]) => [0, 60, 120].map(a => { const q = a * Math.PI / 180; return oStrip('#9cc4d8', [[x - Math.cos(q) * 2.2, y - Math.sin(q) * 2.2], [x + Math.cos(q) * 2.2, y + Math.sin(q) * 2.2]], .3); }).join('')).join(''))
    + esLay(esBlob('#c99a5e', ell(20, 20, 17.6, 6, 0, 20, 0), [17, 17], 1.2, .84) + esBlob('#8fcbd0', ell(20, 20.2, 15.2, 4.6, 0, 18, 0), [17, 18.4], 1, .7)) + trait('M9,21.4 q2,-1 4,0 M26,22.6 q2,-1 4,0 M21,17 q1.6,-.8 3.2,0', '#eefafa', .7)
    + esLay([[13, 17.6, 3.5], [21.4, 20, 3.9], [28.6, 17.8, 3.1]].map(([x, y, r]) => jaBoule(x, y, r, '#f4c53a', 2.6) + oLeaf('#5f9a44', [x, y - r * .7], [x + r * 1.1, y - r * 1.25], .9)).join(''))
    + esLay([...Array(10)].map((_, i) => { const a = i / 10, b = (i + 1) / 10, X = t => 20 - Math.cos(t * Math.PI) * 17.6, X2 = t => 20 - Math.cos(t * Math.PI) * 15, Y = t => 20 + Math.sin(t * Math.PI) * 5.8, Y2 = t => 33 + Math.sin(t * Math.PI) * 4; return esPli(i % 2 ? '#dcb074' : '#cf9f62', [X(a), Y(a)], [X(b), Y(b)], [X2(b), Y2(b)], [X2(a), Y2(a)], 1.04 - a * .16); }).join(''))
    + `<path d="M3.2,23.4 Q20,33 36.8,23.4 M4.6,30.6 Q20,39.4 35.4,30.6" fill="none" stroke="#a87a34" stroke-width="1.3"/><path d="M3.2,23 Q20,32.6 36.8,23" fill="none" stroke="#f0cf8a" stroke-width=".35"/>`,
  /* Ōmisoka : les nouilles de sarrasin du dernier soir, longues comme une longue vie. */
  omisoka: () => vapeur([[8, 14], [14.6, 12]]) + esSol(13)
    + esLay(oStrip('#7a3a2c', [[22, 20], [35.4, 2]], .7) + oStrip('#7a3a2c', [[25, 20.6], [38.4, 4.4]], .7))
    + esLay(esBlob('#2f4674', [[2.6, 20], [37.4, 20], [34.6, 29], [28, 35], [12, 35], [5.4, 29]], [15, 26], 4.4) + esBlob('#233558', [[13, 34.8], [27, 34.8], [26, 37.2], [14, 37.2]], [19, 36], .8) + esBlob('#e9dcc0', ell(20, 20, 17.6, 5.6, 0, 20, 0), [17, 18.4], 1, .86) + esBlob('#8a5430', ell(20, 20.2, 15.4, 4.3, 0, 18, 0), [17, 18.8], .8, .7))
    + [[7, 20], [8.4, 21.8], [7.6, 18.6], [10, 23]].map(([x, y], i) => trait(`M${x},${y} q3,-2.4 6,0 t6,0 t6,0 ${i === 2 ? '' : 't4,0'}`, i % 2 ? '#cdb089' : '#b59672', 1.3)).join('')
    // crevette en beignet, rondelles de ciboule, tranche de pâte de poisson rose
    + esLay(taper('#e2a648', [[11, 19], [17, 15.4], [24, 15.6], [28, 18]], [2.2, 3, 2.7, 1.9]) + oLeaf('#e0603c', [27.4, 17.6], [33.4, 13.4], 1.5) + oLeaf('#e0603c', [27.6, 18], [34.4, 17.4], 1.4)) + [[14, 16.8], [18, 15], [21.6, 16.4], [25, 15.8], [17, 17.6]].map(([x, y]) => dia(x, y, .8, '#f6cf7a')).join('')
    + [[22, 21.6], [26, 20.8], [24.4, 22.8]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.4" ry=".8" fill="none" stroke="#6fa04a" stroke-width=".8"/>`).join('')
    + MOTIF.vague(13.6, 29.6, 1, '#f3ead2') + MOTIF.vague(20.6, 31.4, 1, '#f3ead2') + MOTIF.vague(27.6, 29.6, 1, '#f3ead2')
    + esLay(star5(5.4, 5, 2.6, '#f6dc8a', 4, .32) + star5(22, 4, 2, '#f6dc8a', 4, .32)),
};
const jaIcone = (id) => esIcone(id, FETE_ICON_JA);
