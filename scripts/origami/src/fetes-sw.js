/* Icônes des fêtes swahilies (12) : charte origami à facettes, viewBox 0 0 40 40, sol vers y 36.
   Se charge après espagne.js, fetes-es.js, fetes-ru.js (briques esBlob, esBox, esLay, esSol, ruCercle, ruFlamme) et la signature kanga (KG, kangaQ, kangaB, swRosace, korosho).
   Ni drapeau, ni symbole d'État, de parti ou militaire (pas de girafe, pas de houe croisée avec un marteau) ; aucune figure sacrée. */
const swFleur = (x, y, r, c, c2 = '#f6cf4a', n = 5, a0 = -90) => [...Array(n)].map((_, i) => { const a = (a0 + i * 360 / n) * Math.PI / 180; return oLeaf(c, [x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r], r * .42); }).join('') + `<circle cx="${x}" cy="${y}" r="${f1(r * .24)}" fill="${c2}"/>`;
const swEclat = (x, y, r, c, n = 8) => [...Array(n)].map((_, i) => { const a = i / n * 2 * Math.PI, k = i % 2 ? .72 : 1; return oLeaf(c, [x + Math.cos(a) * r * .3, y + Math.sin(a) * r * .3], [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k], r * .11); }).join('');
const swTrait = (d, c, w) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

const FETE_ICON_SW = {
  /* Mwaka Mpya : le tambour ngoma et les éclats de fête. */
  'mwaka-mpya': () => esSol(10)
    + esLay(swEclat(8, 10, 7, '#e2603f') + swEclat(32, 9, 6.4, '#e0708a') + swEclat(20, 5, 4.6, '#efae3a'))
    + esLay(oStrip('#c48a4e', [[5, 22], [15, 15]], .8) + ruCercle(15.4, 14.8, 1.5, '#fbeed3') + oStrip('#c48a4e', [[35, 22], [25, 15]], .8) + ruCercle(24.6, 14.8, 1.5, '#fbeed3'))
    + esLay(esBlob('#8a5230', [[10, 18.6], [30, 18.6], [28, 28], [25.4, 36.4], [14.6, 36.4], [12, 28]], [17, 25], 3.4, .6) + esBlob('#fbeed3', ell(20, 18.4, 10.6, 3.6, 0, 18, 0), [17, 17.4], 1, .75))
    + swTrait('M10.4,21 L13.4,28.6 L16.6,22 L20,29.4 L23.4,22 L26.6,28.6 L29.6,21', '#fbeed3', .9) + kangaB([[12.4, 31], [20, 32.2], [27.6, 31]], 1.9, KG.corail, 3.4),
  /* Siku ya Wanyamapori : l'hippopotame dans l'eau, un pique-bœuf sur la tête. */
  wanyamapori: () => esLay(esBlob('#7fc0c4', [[1, 32], [8, 29.6], [20, 28.6], [32, 29.6], [39, 32], [34, 37], [6, 37]], [20, 32], 1.4))
    + esLay([[-1, 9.4], [1, 30.6]].map(([d, x]) => esBlob('#7a6680', ell(x, 13.4, 3.4, 3.6, 0, 8, .2), [x, 12.4], 1.6) + esBlob('#d99aa0', ell(x, 13.6, 1.7, 2, 0, 7, .2), [x, 13.2], .6)).join('') + esBlob('#8f7a94', [[10, 14], [15, 10], [25, 10], [30, 14], [31, 23], [27, 29], [13, 29], [9, 23]], [18, 15], 4.4, .55))
    + esLay(esBlob('#a38ca6', [[8, 23.6], [13, 19.4], [27, 19.4], [32, 23.6], [32.6, 29.6], [27, 33.6], [13, 33.6], [7.4, 29.6]], [18, 23.4], 4, .58))
    + [15, 25].map(x => `<ellipse cx="${x}" cy="22.6" rx="1.4" ry="1" fill="#4a3850"/>`).join('') + [14.6, 25.4].map(x => `<circle cx="${x}" cy="15.6" r="2.2" fill="#fdf3dc"/><circle cx="${x}" cy="15.8" r="1.35" fill="#2a1e2c"/><circle cx="${x - .4}" cy="15.3" r=".4" fill="#fff"/>`).join('')
    + swTrait('M11,28.6 Q20,32.4 29,28.6', '#4a3850', .8) + esPli('#fdf6e6', [13.4, 29.2], [15.6, 29.9], [15.4, 32.2], [13.6, 31.6]) + esPli('#fdf6e6', [24.4, 29.9], [26.6, 29.2], [26.4, 31.6], [24.6, 32.2])
    + '<path d="M3,34.4 h7 M29,35 h8 M16,35.8 h8" stroke="#e8f7f4" stroke-width=".8" stroke-linecap="round"/>'
    + esLay(oLeaf('#7a5238', [19, 7], [27.6, 8.8], 1.7) + esBlob('#8f6242', ell(19.4, 6.6, 3.6, 2.5, -14, 10, 0), [18.6, 5.8], 1.3) + ruCercle(16.4, 4, 1.8, '#8f6242', .9) + tri('#d8473f', [15.2, 3.2, 0], [15.2, 5, 0], [12.2, 4.6, .4])) + '<circle cx="16" cy="3.6" r=".5" fill="#f6cf4a"/><path d="M19,9 V10.6 M21,9 V10.6" stroke="#5a3a28" stroke-width=".6"/>',
  /* Idd el-Fitr : la lanterne allumée et le croissant de la nouvelle lune. */
  'idd-el-fitr': () => esSol(9)
    + esLay([...Array(9)].map((_, i) => { const p = (k, r, dx) => { const a = (62 + k * 26) * Math.PI / 180; return [13.4 + dx + Math.cos(a) * r, 12.6 + Math.sin(a) * r]; }, w = k => 5.4 * Math.sin(Math.PI * k / 9); return esPli('#f0bf4a', p(i, 10.6, 0), p(i + 1, 10.6, 0), p(i + 1, 10.6 - w(i + 1), 0), p(i, 10.6 - w(i), 0), i % 2 ? .94 : 1.06); }).join(''))
    + star5(32.6, 7, 2.6, '#f6dc8a', 4, .34) + star5(5, 31, 2, '#f6dc8a', 4, .34)
    + swTrait('M20.6,11.4 a3,3 0 1 1 5.8,0', '#b87a2a', 1)
    + esLay(esBlob('#d99a34', [[23.5, 9.6], [31, 17], [16, 17]], [22.4, 14], 2) + esBlob('#f8d778', [[16.6, 17], [30.4, 17], [31.4, 30], [15.6, 30]], [22, 23], 2.4) + esBox('#d99a34', 14.8, 16.2, 32.2, 18.2, .8) + esBox('#d99a34', 14, 29.6, 33, 33.2, 1) + esBox('#b87a2a', 16.6, 33.2, 30.4, 35.8, .8))
    + swTrait('M19.6,18.2 V29.6 M27.4,18.2 V29.6', '#b87a2a', .9) + oLeaf('#e2603f', [23.5, 28.6], [23.5, 19.4], 2.5) + oLeaf('#fdf0c0', [23.5, 28.4], [23.5, 23.4], 1.3)
    + [16.6, 20, 23.5, 27, 30.4].map(x => dia(x, 31.4, 1, '#8a3f6e')).join(''),
  /* Pasaka : les lis blancs dans un pot de terre ceint d'un kanga. */
  pasaka: () => esSol(9)
    + swTrait('M20,27 Q19,18 20,12 M19.6,27 Q14,21 10.4,17 M20.4,27 Q26,21 29.6,17', '#4f8a4a', 1.2)
    + esLay([[18, 27, 7, 25], [22, 27, 33, 25], [19, 26, 13, 12], [21, 26, 27.4, 12]].map(([a, b, c, d], i) => oLeaf(i % 2 ? '#5f9a54' : '#4a8648', [a, b], [c, d], 2)).join(''))
    + [[20, 9.6, 1.12, 0], [9.4, 15, .9, -34], [30.6, 15, .9, 34]].map(([x, y, k, r]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">` + esLay(oLeaf('#f4ecdc', [0, 5], [-6.6, -3.4], 2.3) + oLeaf('#f4ecdc', [0, 5], [6.6, -3.4], 2.3) + oLeaf('#fffaf0', [0, 5.6], [-3, -6.4], 2.3) + oLeaf('#fffaf0', [0, 5.6], [3, -6.4], 2.3) + oLeaf('#fffdf6', [0, 6], [0, -4.6], 2.4)) + [-1.6, 0, 1.6].map(d => `<path d="M0,2 L${d},-2" stroke="#d9a02e" stroke-width=".5"/><circle cx="${d}" cy="-2.2" r=".8" fill="#e89a2e"/>`).join('') + '</g>').join('')
    + esLay(esBlob('#b8603a', [[11, 25], [29, 25], [26.6, 36.4], [13.4, 36.4]], [18, 30], 3) + esBox('#cf7448', 10, 23.6, 30, 26.6, 1)) + kangaB([[12.2, 30.4], [27.8, 30.4]], 2, KG.prune, 3.4),
  /* Mei Mosi : la caisse à outils, scie, pinceau et mètre. */
  wafanyakazi: () => esSol(16)
    + esLay(esBlob('#c9d0d6', [[8, 22], [13.4, 22], [20.4, 4], [14.6, 3]], [13, 12], 1.4) + esBlob('#a8683a', [[12, 1], [22, 2], [21, 8.4], [11.8, 7.4]], [16, 4], 1.8)) + swTrait('M7.6,21 L14.2,4', '#8f989f', .5) + `<ellipse cx="16.8" cy="4.8" rx="2.4" ry="1.3" fill="#5a3424"/>`
    + esLay(oStrip('#efae3a', [[25, 24], [25, 12]], 1) + esBox('#aab2ba', 22.6, 9, 27.4, 12.4, .8) + esBlob('#e2603f', [[22.6, 9], [27.4, 9], [27.6, 4.6], [25.6, 1.4], [24.4, 3.4], [22.6, 2.6]], [25, 6], 1.2))
    + esLay(oStrip('#f6e6b8', [[31, 24], [34, 9]], 1.4)) + [[31.6, 20], [32.2, 17], [32.8, 14], [33.4, 11]].map(([x, y]) => `<path d="M${x - 1},${y} l1.6,.3" stroke="#7a4a2a" stroke-width=".6"/>`).join('')
    + esLay(esBlob('#9a5c34', [[3, 21], [37, 21], [34.6, 36], [5.4, 36]], [16, 27], 3) + esBox('#b87444', 2, 20, 38, 23, 1)) + kangaB([[5.2, 30], [34.8, 30]], 2.6, KG.lagon, 4.2),
  /* Siku ya Mama : un bouquet d'hibiscus tenu par un kanga. */
  mama: () => esSol(9)
    + esLay([[20, 24, 5.4, 17], [20, 24, 34.6, 17], [20, 22, 12, 3], [20, 22, 28.6, 3]].map(([a, b, c, d], i) => oLeaf(i % 2 ? '#5f9a54' : '#4a8648', [a, b], [c, d], 2.8)).join('') + esBlob('#4a8648', [[13, 21], [27, 21], [23, 36], [17, 36]], [19, 27], 1.6))
    + esLay(swFleur(20, 10.4, 8.2, '#d8405a', '#7a2438') + swFleur(11.4, 18, 6.4, '#f08a7a', '#c0304a', 5, -70) + swFleur(28.6, 18, 6.4, '#f4bd4e', '#c94f38', 5, -110))
    + swTrait('M20,10.4 L22.8,5.8', '#f6cf4a', .9) + '<circle cx="23" cy="5.4" r="1" fill="#f6cf4a"/>'
    + esLay(esBlob('#e0708a', [[8.6, 21.6], [20, 24.6], [31.4, 21.6], [24.6, 32], [15.4, 32]], [18, 26], 2.2)) + [[14.4, 25.6], [20, 28], [25.6, 25.6]].map(([x, y]) => dia(x, y, 1.4, '#fdeedd')).join('')
    + esLay(tri('#e0708a', [20, 32.4, 0], [12, 36.8, 0], [17.4, 37, 1]) + tri('#6a2f56', [20, 32.4, 0], [28, 36.8, 0], [22.6, 37, 1])) + kangaB([[14.6, 32], [25.4, 32]], 1.6, ['#6a2f56', '#6a2f56', '#fdeedd'], 3),
  /* Idd el-Hajj : le grand plateau de pilau que l'on partage. */
  'idd-el-hajj': () => esSol(16)
    + [[13, 11.4], [19, 9], [27, 11.4]].map(([x, y]) => swTrait(`M${x},${y} q-2.4,-2.6 0,-5 q1.6,-1.8 .4,-3.4`, '#cdbba0', 1.1)).join('')
    + esLay(esBlob('#b9822f', ell(20, 28.6, 18.6, 8, 0, 22, 0), [15, 25.4], 1.4, .8) + esBlob('#e2ad48', ell(20, 27.2, 18.6, 7.8, 0, 22, 0), [15, 24], 1.4, .82))
    + esLay(esBlob('#c98a45', [[5.4, 27], [8, 20], [13, 14.4], [20, 11.4], [27, 14.4], [32, 20], [34.6, 27], [28, 31.4], [12, 31.4]], [17, 18], 5, .58))
    + [[11, 23], [15.6, 18], [14.6, 26.6], [20.6, 21.8], [24.6, 17.4], [27.4, 25], [19, 14.8], [30, 22], [22, 28.4], [9.4, 27.4], [31.6, 27]].map(([x, y], i) => `<path d="M${x - .9},${y} l1.8,${i % 2 ? -.7 : .7}" stroke="#fbeed3" stroke-width=".9" stroke-linecap="round"/>`).join('')
    + esLay([[17.6, 24.4], [24, 21.4], [12, 20.6]].map(([x, y]) => esBlob('#8a4a2a', [[x - 2, y - .6], [x, y - 1.9], [x + 2.1, y - .4], [x + 1.3, y + 1.6], [x - 1.4, y + 1.5]], [x - .3, y - .4], 1.2)).join('') + oStrip('#7a4426', [[20, 13], [25.4, 10.4]], .7) + star5(28, 28.6, 1.9, '#7a4426', 8, .45) + ruCercle(8.6, 24.4, 1.8, '#e2603f', 1) + ruCercle(32.6, 24.6, 1.6, '#e2603f', 1))
    + [4.4, 8.6, 14, 20, 26, 31.4, 35.6].map(x => dia(x, 33.9 - Math.pow((x - 20) / 18.6, 2) * 5.2, 1, '#8a3f6e')).join(''),
  /* Siku ya Kiswahili : deux bulles en kanga, avec les sons ng' et dh propres au swahili. */
  kiswahili: () => esSol(12)
    + esLay(esBlob('#8a3f6e', [[13.6, 17], [36.6, 17], [38.4, 19], [38.4, 31], [36.6, 33], [34, 33], [34.6, 37], [28.6, 33], [13.6, 33], [12, 31], [12, 19]], [24, 23], 1.8, .8)) + swTrait('M21,24.4 a3,3 0 1 0 0,3.2 M21,20.8 V29.4 M26,20.8 V29.4 M26,26 Q29.6,22 31,25.6 V29.4', '#fdf0d8', 1.7)
    + esLay(esBlob('#e2603f', [[3.4, 2], [30, 2], [32, 4], [32, 17.4], [30, 19.4], [12, 19.4], [6, 24.4], [6.8, 19.4], [3.4, 19.4], [1.6, 17.4], [1.6, 4]], [14, 8], 2, .8))
    + swTrait('M7,14.6 V7.6 M7,9.8 Q8.6,7 11,7.6 Q12.8,8.2 12.8,10.4 V14.6 M23,10.6 a3.1,3.1 0 1 0 0,.8 M23,7.6 V14.6 Q22.6,17.4 19,17.2 Q17.6,17 17,16.2 M27,5 L26.2,8', '#fdf0d8', 1.9) + dia(28.6, 15.6, 1.4, '#f0b23e'),
  /* Mwaka Kogwa : la paillote de palmes qui brûle, la fumée, les tiges de bananier. */
  'mwaka-kogwa': () => esSol(16)
    + esLay(esBlob('#cfc3b4', [[21, 11], [18.6, 7.4], [21, 4.4], [25.4, 4.8], [27.4, 1.6], [33, 1], [37.4, 4], [35.6, 7.8], [30, 8.4], [28, 11.4]], [27, 6], 2.6))
    + esLay(esBox('#c99a52', 12, 24, 28, 36, 2) + esBox('#5a3424', 17.4, 27, 22.6, 36, .6)) + [14, 25.2, 27].map(x => `<path d="M${x},27 V35.6" stroke="#9a6e34" stroke-width=".6"/>`).join('')
    + esLay([[8, 28], [12, 28.8], [16, 28.8], [20, 29], [24, 28.8], [28, 28.8], [32, 28]].map(([x, y], i) => tri(i % 2 ? '#d9ae62' : '#c4924a', [x - 3, y - 2, 0], [20, 13, 2], [x + 3, y - 2, 0]) + tri(i % 2 ? '#d9ae62' : '#c4924a', [x - 3, y - 2.2, 0], [x + 3, y - 2.2, 0], [x, y + 1.6, .6], .92)).join(''))
    + ruFlamme(20.4, 22.6, 1.5) + ruFlamme(13.8, 25, .74) + ruFlamme(27, 25, .74)
    + [-1, 1].map(d => { const X = x => 20 + d * (x - 20); return esLay(oStrip('#7fae52', [[X(1.6), 37], [X(6.6), 14]], 1.35) + oLeaf('#4f8f48', [X(6.4), 15], [X(1.2), 5.4], 2.3) + oLeaf('#66a656', [X(6.6), 15], [X(8.4), 3], 2.4) + oLeaf('#4f8f48', [X(6.6), 15.6], [X(13.6), 9], 2)); }).join(''),
  /* Nane Nane : le panier tressé de la récolte. */
  'nane-nane': () => esSol(14)
    + esLay([[11, 21, 3.4, 11], [13, 21, 17, 5]].map(([a, b, c, d]) => oLeaf('#6fa650', [a, b], [c, d], 2.8)).join('') + `<g transform="rotate(-10 11 14)">${esBlob('#f2c04a', [[8, 23], [7.4, 12], [9.4, 5.6], [11, 3.6], [12.8, 5.6], [14.6, 12], [14, 23]], [10.4, 12], 2)}</g>`) + [[8.6, 9], [11, 8.4], [8.4, 12.4], [11, 12], [13.2, 11.4], [9, 15.8], [11.4, 15.4], [13.8, 14.8]].map(([x, y]) => dia(x, y, .8, '#c98a2a')).join('')
    + esLay([[27, 11, 21, 2], [27, 11, 26, .6], [27, 11, 31.4, 1.6], [27, 11, 34.4, 5]].map(([a, b, c, d], i) => oLeaf(i % 2 ? '#5f9a54' : '#4a8648', [a, b], [c, d], 1.7)).join('') + esBlob('#dd8a34', ell(27, 16.4, 5.6, 7.4, 0, 12, 0), [25, 13], 2.4)) + [[24.6, 13], [27, 12], [29.4, 13], [23.6, 16.4], [27, 16], [30.4, 16.4]].map(([x, y]) => dia(x, y, 1, '#a85a20')).join('')
    + esLay(esBlob('#d8473f', ell(18.4, 19.6, 4.4, 4, 0, 11, 0), [17, 18], 2) + star5(18.4, 16.4, 2, '#4a8648', 5, .35) + esBlob('#8a3f6e', ell(33, 21, 3.6, 4.4, 24, 10, 0), [32, 19.6], 1.6))
    + esLay(esBlob('#d8b06a', [[3.6, 21], [36.4, 21], [32.4, 36.6], [7.6, 36.6]], [16, 27], 3))
    + '<clipPath id="swk1"><polygon points="4.3,21 35.7,21 31.8,35.8 8.2,35.8"/></clipPath><g clip-path="url(#swk1)">' + [0, 1, 2, 3].map(r => [...Array(11)].map((_, i) => { const y = 23.6 + r * 3.2, h = .62 + r * .7, x0 = 4.4 + h, w = (31.2 - 2 * h) / 9, x = x0 + (i - 1) * w, s = r % 2 ? .9 : -.9; return `<polygon points="${P([[x + .9 - s * .5, y], [x + w - .1 + .4 - s * .5, y], [x + w - .1 + .4 + s * .5, y + 2.8], [x + .9 + s * .5, y + 2.8]])}" fill="${i % 2 ? (r % 2 ? '#c4553a' : '#8a3f6e') : '#efd9a8'}"/>`; }).join('')).join('') + '</g>'
    + esLay(esBox('#c0924e', 2.6, 19.8, 37.4, 22.8, 1)),
  /* Siku ya Ndege Wanaohama : la cigogne blanche en vol devant le soleil, l'acacia en bas. */
  'ndege-wanaohama': () => esLay(esBlob('#f3b24a', ell(20, 18, 14.6, 14.6, 0, 22, 0), [17, 14], 1.8, .8))
    + esLay(oStrip('#6a4630', [[29, 37], [29.6, 30]], .9) + esBlob('#6f8f3e', [[20.6, 30.6], [24, 27.8], [30, 26.6], [36, 28], [38.6, 30.6], [30, 31.4]], [28, 28.6], 1.6))
    + esLay([[17.6, 17, 3, 5.4], [18, 17.4, 5.4, 2.4], [18.6, 17.4, 8.6, .8]].map(([a, b, c, d]) => oLeaf('#363246', [a, b], [c, d], 1.8)).join('') + esBlob('#fbf6ea', [[15.4, 19], [24, 17.4], [14, 5.6], [9.4, 8.6]], [15.6, 13], 2)
      + [[24, 17, 27.4, 1.2], [24.6, 17.4, 31, 2.4], [25, 18, 34, 5]].map(([a, b, c, d]) => oLeaf('#363246', [a, b], [c, d], 1.8)).join('') + esBlob('#efe7d8', [[18, 18], [26, 19], [30, 9.6], [25.4, 6.4]], [24, 13], 2))
    + esLay(oStrip('#d8583a', [[10, 22.6], [1.6, 27]], .6) + oStrip('#d8583a', [[11, 23.4], [3.4, 28.6]], .6) + oLeaf('#363246', [13, 21.4], [6.6, 23.6], 2) + esBlob('#fffaf0', [[10.4, 22.4], [15, 18.6], [24, 17.6], [30, 18.6], [24, 23.4], [15, 24.4]], [18, 20.4], 2.4) + oStrip('#fffaf0', [[27, 20], [32, 19]], 1.3) + ruCercle(32.4, 18.8, 2.2, '#fffaf0', 1) + tri('#d8583a', [34, 17.8, 0], [34, 19.8, 0], [39.6, 20.6, .6]))
    + '<circle cx="33" cy="18.4" r=".6" fill="#2a2430"/>',
  /* Krismasi : le flamboyant rouge, en fleur en décembre, étoile et cadeaux. */
  krismasi: () => esSol(16)
    + esLay(oStrip('#7a5238', [[20, 36], [19.6, 27], [20, 18]], 1.7) + oStrip('#7a5238', [[19.8, 27], [10, 19]], 1) + oStrip('#7a5238', [[19.8, 25], [30, 18]], 1))
    + esLay([[8, 19.4, 7, 4], [32, 19.4, 7, 4], [20, 19, 9, 4.4]].map(([x, y, a, b]) => esBlob('#4f8f48', ell(x, y, a, b, 0, 12, 0), [x - 1, y - 1.6], 2)).join('') + [[11, 14.6, 8, 5], [29, 14.6, 8, 5], [20, 11.6, 9.6, 5.6]].map(([x, y, a, b]) => esBlob('#d8402f', ell(x, y, a, b, 0, 14, 0), [x - 2, y - 2], 2.8)).join(''))
    + [[6, 15], [10, 12.4], [14, 16], [17, 9.4], [21.4, 13], [25, 9.6], [28, 14.4], [32.4, 12.6], [34.6, 16], [20, 16.4]].map(([x, y], i) => swFleur(x, y, 1.9, i % 2 ? '#f28a4a' : '#f6b0a0', '#fbeed3', 4, i * 20)).join('')
    + star5(20, 4.6, 4.4, '#f6cf4a', 5, .46)
    + esLay(kangaQ([[5, 28], [15, 28], [15, 36.4], [5, 36.4]], KG.prune, { n: 4, b: 1.4, k: .3, jina: false, side: false }) + kangaQ([[25, 29.6], [35.6, 29.6], [35.6, 36.4], [25, 36.4]], KG.safran, { n: 4, b: 1.4, k: .26, jina: false, side: false }))
    + esLay([[10, 28, '#f0a03c'], [30.3, 29.6, '#9a3524']].map(([x, y, c]) => oLeaf(c, [x, y], [x - 4, y - 2.6], 1.4) + oLeaf(c, [x, y], [x + 4, y - 2.6], 1.4)).join('')),
};
const swIcone = (id) => noGrain(wrapO(FETE_ICON_SW[id](), '0 0 40 40'));
