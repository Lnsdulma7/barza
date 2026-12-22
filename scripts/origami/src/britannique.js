// Monde britannique (langue apprise : anglais) : foulard de Barza et six accessoires, dessinés dans le fil de maquettes (2026-12-23).
// Le foulard anglais est blanc avec une bande rouge au centre : une croix rouge bordée de blanc (le bleu-blanc-rouge se lisait comme le drapeau français).
FL.gb = ['#f6eee2', '#c8433d', '#f6eee2'];

const ACC_EN = {
  casquette: () => blob('#ab8a56', [[8, 21], [10, 15], [20, 12], [30, 15], [32, 21], [20, 23]], [18, 15], 4, 821, .5)
    + blob('#9a7a4a', [[8, 21], [32, 21], [31, 24], [9, 24]], [20, 21.6], 1.5, 820, .5)
    + blob('#86683c', [[28, 21.6], [39, 23], [38.4, 26], [27.6, 24.6]], [32, 22.6], 1.5, 822, .5)
    + oStrip('#8a6a40', [[9.6, 19.6], [30.4, 19.6]], .7) + dia(14, 17.4, 1.8, '#c8433d'),
  bonnet: () => blob('#2f5a44', ell(20, 19, 15, 8, -6, 14, .2), [15, 14], 5, 823, .5)
    + blob('#27493a', [[6, 22], [34, 20], [34, 26], [6, 27]], [20, 23], 2, 824, .5)
    + [9, 16, 23, 30].map(x => oStrip('#1f3a2e', [[x, 21.4], [x + .4, 26.6]], 1)).join('')
    + oStrip('#1f3a2e', [[6, 24.4], [34, 22.6]], .8)
    + blob('#c8433d', ell(21, 11.4, 4.4, 4, 0, 8, .2), [20, 10.8], 2, 826, .5),
  houx: () => [[-1, 0], [1, 0], [-1, 1], [1, 1]].map(([d, k], i) => oLeaf('#2f6a3a', [20, 24 - k * 7], [20 + d * 11, 18 - k * 8], 4.6 - k * .6)
    + oStrip('#1f4a28', [[20, 24 - k * 7], [20 + d * 9, 19 - k * 8]], .35)).join('')
    + [[18.4, 25.4], [24, 27.4]].map(([x, y], i) => blob('#c8433d', ell(x, y, 3.2, 3.2, 0, 7, .2), [x - .7, y - .7], 1.8, 830 + i, .5)).join(''),
  chene: () => ring(20, 22, 15, 2.2, '#2f5520', 16)
    + [[4, 16], [10, 11], [20, 9], [30, 11], [36, 16], [36, 27], [4, 27]].map(([x, y], i) => oLeaf(i % 2 ? '#3f6a28' : '#2f5520', [20, 22], [x, y], 5)).join('')
    + [[5, 26], [35, 26]].map(([x, y], i) => blob('#b08a3a', ell(x, y, 3.6, 4.6, 0, 8, .2), [x - .8, y - .9], 2, 835 + i, .5)
      + blob('#6a5226', ell(x, y - 4.4, 3.8, 2.4, 0, 7, .2), [x, y - 4.6], 1.2, 837 + i, .5)).join(''),
  tasse: () => `<path d="M28,18 q7,2 6,6 t-7,5" fill="none" stroke="#5f8aa8" stroke-width="3.2"/>`
    + blob('#8fb4cc', [[10, 15], [28, 15], [26, 31], [12, 31]], [17, 18], 3, 840, .5)
    + blob('#6a95b4', [[10, 15], [28, 15], [27.4, 19], [10.6, 19]], [20, 16], 1.5, 841, .5)
    + blob('#f3ece0', ell(20, 33, 12, 3, 0, 10, .2), [20, 32.6], 1.5, 843, .5),
  marron: () => oStrip('#7a5236', [[15, 4], [21, 15]], 1.4)
    + blob('#7a5236', ell(21, 26, 11.4, 10.6, -12, 10, .2), [17.6, 22], 5, 845, .5)
    + blob('#f3e2c0', ell(21.6, 29, 4.2, 2.8, -12, 8, .2), [21.6, 28.6], 1.4, 846, .5)
    + `<circle cx="21" cy="15.4" r="1.8" fill="none" stroke="#5a3a24" stroke-width="1"/>`,
};

Object.assign(ACC, { casquette: ACC_EN.casquette, bonnet: ACC_EN.bonnet, houx: ACC_EN.houx, chene: ACC_EN.chene, tasse: ACC_EN.tasse, marron: ACC_EN.marron });
/* x, y, taille, rotation dans le repère du sprite de Barza (-2 8 80 80) */
Object.assign(ACC_AT, { casquette: [28, 9, 33, -5], bonnet: [28, 7, 32, -11], chene: [26, 7, 36, -5], houx: [14, 50, 21, -8], tasse: [13, 48, 23, -5], marron: [18, 46, 21, 8] });
// Icônes de boutique des six accessoires (assets/icones/<nom>.svg, lot « icones » de gen.mjs).
for (const k of ['casquette', 'bonnet', 'houx', 'chene', 'tasse', 'marron']) SHOP[k] = ACC[k];
Object.assign(SHOP_NOM, { casquette: 'Casquette plate', bonnet: 'Bonnet écossais', houx: 'Branche de houx', chene: 'Couronne de chêne', tasse: 'Tasse de thé', marron: 'Marron sur ficelle' });
