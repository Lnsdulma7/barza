/* Fêtes du monde anglais (maquette du 2026-12-25) : 13 icônes + 39 skins de fête, charte origami à facettes.
   Se charge après lib.js, persos.js, persos2.js, troupe.js, troupe2.js (scripts/origami/src) : réutilise O, blob, tri,
   oLeaf, oStrip, ell, dia, lozRow, star5, ring, flame, egg, feather, vial, candle. viewBox 0 0 40 40, sol vers y 34-36. */

const EN_SEED = (() => { let s = 1000; return () => s++; })();
const EB = (c, pts, A, h, k = .5) => blob(c, pts, A, h, EN_SEED(), k);
const shieldPts = [[8, 6], [32, 6], [32, 19], [27, 29], [20, 35], [13, 29], [8, 19]];

/* ---------- briques ---------- */
const bigBen = () => EB('#c9a36a', [[14, 12], [26, 12], [26, 35], [14, 35]], [18, 20], 3)
  + tri('#5e5878', [13, 12, 0], [20, 1, 2], [20, 12, 1], 1.05) + tri('#5e5878', [20, 1, 2], [27, 12, 0], [20, 12, 1], .85)
  + EB('#f6eee2', ell(20, 17.4, 4.4, 4.4, 0, 10, .2), [19, 16.4], 1.5)
  + `<line x1="20" y1="17.4" x2="20" y2="14" stroke="#3a3448" stroke-width=".8"/><line x1="20" y1="17.4" x2="20.4" y2="14.4" stroke="#c8433d" stroke-width=".5"/>`
  + [16.5, 20, 23.5].map(x => `<rect x="${x - .8}" y="24" width="1.6" height="8" fill="#8a6a3e"/>`).join('');
const flute = (liq = '#f2d07a') => EB('#e6eef2', [[16, 4], [24, 4], [23, 20], [20, 22], [17, 20]], [19, 9], 3)
  + EB(liq, [[16.6, 8], [23.4, 8], [22.6, 19.4], [20, 21.4], [17.4, 19.4]], [20, 13], 2)
  + oStrip('#e6eef2', [[20, 22], [20, 32]], .6) + EB('#e6eef2', ell(20, 33, 6, 1.6, 0, 8, .2), [20, 32.6], 1)
  + [[18.4, 12], [21, 15], [19.6, 17.6], [21.4, 10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".55" fill="#fffdf8"/>`).join('');
const popper = () => tri('#3f5fa8', [10, 34, 0], [20, 14, 0], [24, 22, 2]) + tri('#f2c94e', [10, 34, 0], [24, 22, 2], [26, 18, 0], .9)
  + `<path d="M22,16 q4,-8 10,-6" fill="none" stroke="#e85a6a" stroke-width=".9"/><path d="M24,18 q8,-4 10,2" fill="none" stroke="#5ab0e0" stroke-width=".9"/><path d="M21,15 q0,-8 6,-11" fill="none" stroke="#f2c94e" stroke-width=".9"/>`
  + [[30, 6, '#e85a6a'], [34, 13, '#f2c94e'], [27, 3, '#5ab0e0'], [33, 22, '#e85a6a']].map(([x, y, c]) => dia(x, y, 1.2, c)).join('');
const thistle = () => oStrip('#4f7a3c', [[20, 36], [20, 20]], .7)
  + oLeaf('#4f7a3c', [20, 31], [10, 24], 2.4) + oLeaf('#4f7a3c', [20, 28], [30, 22], 2.4)
  + EB('#6a8a4a', ell(20, 19, 5, 5, 0, 9, .2), [19, 18], 3)
  + [-4, -2, 0, 2, 4].map((d, i) => oLeaf(i % 2 ? '#8a5ab8' : '#a070cc', [20 + d * .5, 15], [20 + d * 1.6, 4], 1.5)).join('')
  + [[16, 19], [24, 19], [18, 22], [22, 22]].map(([x, y]) => dia(x, y, .7, '#3f5a2a')).join('');
const tartan = () => EB('#2f5a44', shieldPts, [18, 14], 5)
  + `<g opacity=".85"><path d="M14,6 V30 M26,6 V30" stroke="#c8433d" stroke-width="2.2"/><path d="M8,12 H32 M9,22 H31" stroke="#c8433d" stroke-width="2.2"/>`
  + `<path d="M20,6 V35 M8,17 H32" stroke="#2a3a6a" stroke-width="1.4"/><path d="M11,6 V24 M29,6 V24" stroke="#f2c94e" stroke-width=".4"/></g>`;
const haggis = () => EB('#e9e3d8', ell(20, 32, 15, 3.4, 0, 12, .2), [20, 31.6], 1.5)
  + EB('#d9b88a', ell(20, 23, 11, 8.4, 0, 12, .2), [16, 19], 6) + EB('#c9a070', ell(22, 26, 7, 4, 0, 10, .2), [22, 25], 2)
  + `<path d="M11,19 Q20,24 29,19 M10,25 Q20,30 30,25" fill="none" stroke="#8a6a48" stroke-width=".7"/>`
  + oStrip('#2f5a44', [[14, 15], [26, 15]], 1.3) + `<path d="M17,14 V16.4 M23,14 V16.4" stroke="#c8433d" stroke-width=".6"/>`
  + oLeaf('#2f5a44', [20, 15], [15, 10], 1.8) + oLeaf('#2f5a44', [20, 15], [25, 10], 1.8);
const envelope = () => EB('#f3e6d0', [[5, 11], [35, 11], [35, 31], [5, 31]], [18, 18], 3)
  + tri('#e6d6bc', [5, 11, 0], [35, 11, 0], [20, 23, 1.5], .95)
  + `<path d="M5,31 L17,21 M35,31 L23,21" stroke="#cdbb9a" stroke-width=".6"/>`
  + heartB('#c8433d', 20, 22, 5);
function heartB(c, x, y, r) { return EB(c, [[x, y + r * .95], [x - r, y - r * .05], [x - r * .95, y - r * .6], [x - r * .5, y - r], [x, y - r * .55], [x + r * .5, y - r], [x + r * .95, y - r * .6], [x + r, y - r * .05]], [x - r * .3, y - r * .4], r * .7); }
const rose = (c = '#c8433d') => oStrip('#4f7a3c', [[20, 36], [20, 16]], .6) + oLeaf('#4f7a3c', [20, 28], [12, 23], 2.4) + oLeaf('#4f7a3c', [20, 25], [28, 21], 2.2)
  + oLeaf(mix(c, '#2b1f30', .15), [20, 17], [13, 8], 3.4) + oLeaf(mix(c, '#2b1f30', .15), [20, 17], [27, 8], 3.4)
  + EB(c, ell(20, 11, 5.4, 5.8, 0, 9, .2), [19, 9.4], 4) + `<path d="M17.6,10 q2.4,-3 4.8,0 q-2.4,2.6 -4.8,0" fill="none" stroke="${mix(c, '#2b1f30', .35)}" stroke-width=".6"/>`;
const heartFlask = () => heartB('#e86a9a', 20, 24, 11) + `<polygon points="13,18 16,15.4 15.6,21" fill="#fffdf8" opacity=".7"/>`
  + EB('#dde6ea', [[17.4, 8], [22.6, 8], [22.6, 14], [17.4, 14]], [20, 11], 2) + EB('#b07a4a', [[16.8, 4], [23.2, 4], [22.8, 8.4], [17.2, 8.4]], [20, 6], 2);
const chocBox = () => heartB('#a8243a', 20, 22, 13) + heartB('#c8433d', 20, 21, 9)
  + oStrip('#f2c94e', [[8, 15], [32, 26]], .7) + oLeaf('#f2c94e', [24, 19], [29, 14], 2) + oLeaf('#f2c94e', [24, 19], [30, 21], 2);
const pan = () => oStrip('#5a5468', [[27, 24], [37, 33]], 1.7) + EB('#6a6478', ell(17, 24, 13, 7, 0, 12, .2), [15, 22], 3)
  + EB('#4e4a5c', ell(17, 23.4, 10.4, 5.2, 0, 12, .2), [16, 22], 1);
const pancake = (x = 17, y = 22.6, rx = 9, ry = 4.2) => EB('#e3b066', ell(x, y, rx, ry, 0, 12, .2), [x - 2, y - 1], 2)
  + [[x - 3, y], [x + 2, y - 1], [x + 4, y + 1.4], [x - 1, y + 1.6]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="1.4" ry=".6" fill="#b9823e" opacity=".7"/>`).join('');
const flipPan = () => pan().replace(/ell\(/, 'ell(') + EB('#e3b066', [[9, 10], [17, 6], [26, 8], [27, 11], [18, 14], [10, 13]], [15, 9], 2)
  + `<path d="M8,16 q-3,-5 1,-9 M29,15 q3,-4 0,-8" fill="none" stroke="#bfae94" stroke-width=".6" stroke-dasharray="1.4 1"/>`;
const stack = () => [30, 26, 22, 18].map((y, i) => EB(i % 2 ? '#e3b066' : '#d9a35a', ell(20, y, 12, 3.6, 0, 12, .2), [18, y - 1], 2)).join('')
  + EB('#8a4a1a', [[11, 17], [29, 17], [28, 20], [26, 24], [24.4, 20], [18, 21], [16, 26], [14.6, 20]], [20, 18], 1.5)
  + EB('#f6d26a', [[17, 13], [23, 13], [23, 16], [17, 16]], [20, 14.4], 1.5);
const lemon = () => EB('#f2d04a', ell(16, 24, 10, 8, -20, 12, .2), [13, 21], 5)
  + EB('#fff3b0', ell(25, 26, 7.4, 7.4, 0, 12, .2), [24, 25], 1.5)
  + [0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * 2 * Math.PI; return `<line x1="25" y1="26" x2="${f1(25 + Math.cos(a) * 6)}" y2="${f1(26 + Math.sin(a) * 6)}" stroke="#e6c04a" stroke-width=".6"/>`; }).join('')
  + [[8, 8], [11, 5], [6, 4], [9, 11]].map(([x, y]) => `<rect x="${x}" y="${y}" width="1.2" height="1.2" fill="#fffdf8" stroke="#d8cfc0" stroke-width=".2"/>`).join('');
const shamrock = (c = '#3f8a3e', x = 20, y = 18, r = 7) => oStrip('#2f6a2e', [[x, y], [x + 2, y + 16]], .6)
  + [-90, 30, 150].map((deg, i) => { const a = deg * Math.PI / 180; return heartRot(i % 2 ? c : mix(c, '#ffffff', .12), x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .62, deg + 90); }).join('');
function heartRot(c, x, y, r, deg) { return `<g transform="rotate(${f1(deg)} ${f1(x)} ${f1(y)})">${heartB(c, x, y, r)}</g>`; }
const greenHat = () => EB('#2f7a3a', ell(20, 30, 16, 3.6, 0, 12, .2), [20, 29.4], 2)
  + EB('#2f7a3a', [[11, 30], [12, 8], [28, 8], [29, 30]], [18, 16], 4)
  + EB('#2a2a3a', [[11.6, 22], [28.4, 22], [28.6, 26], [11.4, 26]], [20, 24], 1.5)
  + EB('#f2c94e', [[17, 21.4], [23, 21.4], [23, 26.6], [17, 26.6]], [20, 24], 1.5) + EB('#2a2a3a', [[18.6, 22.8], [21.4, 22.8], [21.4, 25.2], [18.6, 25.2]], [20, 24], .5)
  + `<g transform="translate(17 1) scale(.42)">${shamrock('#5aa05a', 20, 16, 8)}</g>`;
const potOfGold = () => EB('#5a5668', [[8, 18], [32, 18], [31, 28], [26, 33], [14, 33], [9, 28]], [17, 22], 5)
  + EB('#6e6a7c', ell(20, 18, 12.4, 2.6, 0, 10, .2), [20, 17.6], 1)
  + [[13, 15], [17, 13], [21, 12.4], [25, 13.4], [28, 15.4], [15, 17], [20, 15.6], [24, 16.4]].map(([x, y]) => EB('#f2c94e', ell(x, y, 2.6, 1.6, 0, 8, .2), [x - .4, y - .4], 1.2)).join('')
  + oStrip('#5a5668', [[13, 33], [12, 36]], .8) + oStrip('#5a5668', [[27, 33], [28, 36]], .8);
const enBasket = () => EB('#c98a4a', [[7, 20], [33, 20], [30, 34], [10, 34]], [18, 25], 3)
  + [23, 27, 31].map(y => `<path d="M8,${y} H32" stroke="#9a6a3e" stroke-width=".6"/>`).join('')
  + `<path d="M9,20 Q20,0 31,20" fill="none" stroke="#9a6a3e" stroke-width="1.6"/>`
  + egg('#f3b6c4', 14, 18, 4.4) + egg('#9cc8e6', 21, 17, 4.6) + egg('#f6d26a', 27.4, 18.4, 4.2)
  + oLeaf('#7ab05a', [9, 21], [6, 15], 1.4) + oLeaf('#7ab05a', [31, 21], [34, 15], 1.4);
const pastelEgg = () => egg('#9cc8e6') + `<path d="M10.4,18 l3,-2.4 3,2.4 3,-2.4 3,2.4 3,-2.4 3,2.4 1.4,-1" fill="none" stroke="#f6eee2" stroke-width="1.1"/>`
  + `<path d="M10.6,25 Q20,27.6 29.4,25" fill="none" stroke="#f3b6c4" stroke-width="1.6"/>` + [[15, 29], [20, 30.6], [25, 29]].map(([x, y]) => dia(x, y, 1, '#f6d26a')).join('');
const crossBun = () => EB('#c98a4a', ell(20, 24, 13, 9, 0, 12, .2), [17, 20], 6)
  + `<path d="M10,22 Q20,18 30,22 M20,15 Q22,24 20,33" fill="none" stroke="#f6eee2" stroke-width="1.8" stroke-linecap="round"/>`;
const daffodil = () => oStrip('#4f8a3c', [[20, 36], [20, 18]], .6) + oLeaf('#4f8a3c', [20, 34], [12, 20], 1.8) + oLeaf('#4f8a3c', [20, 34], [27, 22], 1.6)
  + [0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * 2 * Math.PI - Math.PI / 2; return oLeaf('#f6dc6a', [20, 14], [20 + Math.cos(a) * 9, 14 + Math.sin(a) * 9], 2.8); }).join('')
  + EB('#f2a03a', ell(20, 14, 4, 4, 0, 9, .2), [19, 13], 3) + `<circle cx="20" cy="14" r="1.8" fill="#d9802a"/>`;
const usFlag = (x0 = 6, y0 = 6, w = 28, h = 18) => {
  let s = EB('#f6eee2', [[x0, y0], [x0 + w, y0 + 1], [x0 + w, y0 + h + 1], [x0, y0 + h]], [x0 + 6, y0 + 5], 2);
  for (let i = 0; i < 7; i++) { const y = y0 + i * h / 6.5; s += `<path d="M${x0},${f1(y)} Q${x0 + w / 2},${f1(y - 1.2)} ${x0 + w},${f1(y + 1)}" stroke="#c8433d" stroke-width="${f1(h / 13)}" fill="none"/>`; }
  s += EB('#2a3f8a', [[x0, y0], [x0 + w * .45, y0 + .4], [x0 + w * .45, y0 + h * .54], [x0, y0 + h * .52]], [x0 + 3, y0 + 3], 1.5);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) s += `<circle cx="${f1(x0 + 1.8 + c * w * .1)}" cy="${f1(y0 + 1.8 + r * h * .15)}" r=".55" fill="#fffdf8"/>`;
  return s;
};
const flagPole = () => oStrip('#8a6a48', [[9, 36], [9, 3]], .7) + `<circle cx="9" cy="3" r="1.2" fill="#c9963a"/>` + usFlag(9.4, 5, 22, 14);
const libertyBell = () => oStrip('#6a4a34', [[8, 6], [32, 6]], 1.3) + EB('#b8823a', [[12, 31], [13, 20], [15, 12], [20, 9], [25, 12], [27, 20], [28, 31]], [18, 17], 6)
  + EB('#a0702e', ell(20, 31.4, 9.4, 2.4, 0, 8, .2), [20, 31], 1) + oStrip('#b8823a', [[20, 6], [20, 9]], 1.4)
  + `<path d="M21,13 l-1.4,4 1.6,3 -1.2,4 1,4" fill="none" stroke="#4a3020" stroke-width=".7"/>` + EB('#5a3a26', ell(20, 34.4, 2, 2, 0, 6, .2), [20, 34], 1);
const usFirework = () => { let s = ''; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * Math.PI; s += oLeaf(['#c8433d', '#f6eee2', '#3f5fa8'][i % 3], [20 + Math.cos(a) * 3, 15 + Math.sin(a) * 3], [20 + Math.cos(a) * 13, 15 + Math.sin(a) * 13], 1.2); } return s + star5(20, 15, 3.4, '#f2c94e') + oStrip('#c8433d', [[20, 36], [20, 27]], .7); };
const jackO = (glow = false) => (glow ? `<circle cx="20" cy="23" r="15" fill="#f6c94e" opacity=".25" BL1/>` : '')
  + EB('#e07a2a', ell(13, 24, 7, 9.6, 0, 10, .2), [11, 21], 4) + EB('#e07a2a', ell(27, 24, 7, 9.6, 0, 10, .2), [25, 21], 4) + EB('#f08a3a', ell(20, 24, 8, 10.4, 0, 10, .2), [18, 20], 5)
  + oStrip('#4f6a2c', [[20, 14], [21, 9]], 1.1) + oLeaf('#5a8a3c', [21, 11], [27, 8], 1.8)
  + `<polygon points="13,20 17,20 15,16.6" fill="#4a2a10"/><polygon points="23,20 27,20 25,16.6" fill="#4a2a10"/>`
  + `<path d="M12,26 L14.6,28 17,26 20,28.6 23,26 25.4,28 28,26 26,31 14,31 Z" fill="#4a2a10"/>`
  + (glow ? `<polygon points="13.6,19.4 16.4,19.4 15,17.6" fill="#f6c94e"/><polygon points="23.6,19.4 26.4,19.4 25,17.6" fill="#f6c94e"/>` : '');
const pumpkinLantern = () => `<path d="M9,22 Q20,2 31,22" fill="none" stroke="#3a3448" stroke-width="1"/>` + jackO(true);
const witchPotion = () => flask('#dde6ea', '#7a4ac0') + `<path d="M16,28 q2,-2 4,0 q2,-2 4,0 l-4,2.4 z" fill="#2a2338"/>`
  + [[16, 2], [22, 1], [19, -1]].map(([x, y]) => `<circle cx="${x}" cy="${y + 3}" r="${x % 3 ? .9 : 1.3}" fill="#8adc7a" opacity=".8"/>`).join('');
const broom = () => oStrip('#8a5a32', [[8, 4], [26, 26]], 1.4)
  + [[-5, 0], [-2.5, 1], [0, 0], [2.5, 1], [5, 0]].map(([d, i]) => oLeaf(i ? '#d9b05a' : '#c99a44', [25, 25], [30 + d * .6, 36 - d * .9], 2.2)).join('')
  + oStrip('#c8433d', [[23.4, 24.4], [27, 27.6]], .8);
const bonfire = () => [[[7, 35], [33, 27]], [[7, 28], [33, 35]], [[12, 36], [28, 24]]].map(([a, b]) => oStrip('#7a5236', [a, b], 1.5)).join('')
  + flame(20, 30, 1.25) + oLeaf('#f08a3c', [14, 30], [11, 17], 3) + oLeaf('#f08a3c', [26, 30], [29, 18], 3)
  + [[8, 10], [31, 7], [24, 3]].map(([x, y]) => dia(x, y, .9, '#f6c94e')).join('');
const rocket = () => oStrip('#8a6a48', [[22, 36], [18, 20]], .5) + EB('#c8433d', [[14, 10], [20, 8], [22, 22], [16, 24]], [17, 15], 3)
  + tri('#3f5fa8', [14, 10, 0], [20, 8, 0], [14.6, 3, 2]) + oStrip('#f2c94e', [[15, 16], [21, 15]], .7)
  + `<path d="M17,24 q-3,5 -1,10" fill="none" stroke="#f08a3c" stroke-width=".8"/>`;
const sparkler = () => oStrip('#7a7f88', [[10, 36], [24, 14]], 1.3) + star5(26, 11, 9, '#f6c94e', 8, .25) + star5(26, 11, 4, '#fffdf8', 6, .35)
  + [[33, 4], [35, 15], [18, 4], [30, 21]].map(([x, y]) => dia(x, y, .8, '#f6c94e')).join('');
const toffeeApple = () => oStrip('#c9a46a', [[20, 18], [21, 3]], .8)
  + EB('#a8241f', ell(20, 25, 10, 9, 0, 12, .2), [16, 21], 6) + `<path d="M13,21 Q15,17 19,17" fill="none" stroke="#fffdf8" stroke-width="1" opacity=".7"/>`
  + EB('#c9862a', ell(20, 32.6, 9, 2.4, 0, 10, .2), [20, 32], 1);
const poppy = (x = 20, y = 16, r = 9) => oStrip('#3f6a2c', [[x, y + 2], [x + 1, 36]], .6) + oLeaf('#4f7a3c', [x + 1, 30], [x + 9, 25], 2)
  + [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([dx, dy], i) => EB(i % 2 ? '#c8261f' : '#d8322a', ell(x + dx * r * .38, y + dy * r * .36, r * .55, r * .5, 0, 8, .2), [x + dx * r * .3, y + dy * r * .3], 3)).join('')
  + EB('#1f1a20', ell(x, y, r * .22, r * .22, 0, 7, .2), [x, y], 1.2) + `<circle cx="${x}" cy="${y}" r=".7" fill="#4f7a3c"/>`;
const poppyWreath = () => ring(20, 20, 12, 2.6, '#3f6a2c', 16)
  + [0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * 2 * Math.PI - Math.PI / 2; return EB('#d02a22', ell(20 + Math.cos(a) * 12, 20 + Math.sin(a) * 12, 3.2, 3.2, 0, 8, .2), [19.4 + Math.cos(a) * 12, 19.4 + Math.sin(a) * 12], 2) + `<circle cx="${f1(20 + Math.cos(a) * 12)}" cy="${f1(20 + Math.sin(a) * 12)}" r=".9" fill="#1f1a20"/>`; }).join('');
const soberCandle = () => EB('#7a7f88', [[11, 31], [29, 31], [27, 35], [13, 35]], [20, 33], 1.5) + candle('#efe6d6', 16, 31, 3.4);
const cornucopia = () => tri('#c98a4a', [32, 30, 0], [6, 14, 0], [18, 22, 3]) + tri('#a86e36', [32, 30, 0], [18, 22, 3], [8, 34, 0], .9)
  + oStrip('#c98a4a', [[32, 30], [36, 34], [34, 36]], 1) + [12, 16, 20, 24].map(x => `<path d="M${x},${14 + (x - 6) * .4} l-1,8" stroke="#8a5a2a" stroke-width=".5"/>`).join('')
  + EB('#e07a2a', ell(9, 22, 4.6, 4, 0, 9, .2), [8, 21], 3) + EB('#8a2a3a', ell(12, 14, 3, 3, 0, 8, .2), [11.4, 13.4], 2) + EB('#f2c94e', ell(5, 28, 3.6, 2.4, -30, 8, .2), [5, 27.4], 2)
  + oLeaf('#5a8a3c', [12, 18], [16, 10], 1.6);
const pieSlice = () => tri('#d98a3a', [6, 28, 0], [34, 22, 0], [30, 32, 2], 1.05) + tri('#c97a2a', [6, 28, 0], [30, 32, 2], [10, 34, 0], .85)
  + EB('#e8b46a', [[30, 21], [35, 21.6], [35, 33], [30, 33]], [32, 26], 2) + oStrip('#e8b46a', [[6, 28], [34, 22]], .8)
  + EB('#f6eee2', ell(22, 23.4, 3.2, 2, 0, 8, .2), [22, 23], 1.5);
const cornCob = () => oLeaf('#7aa04a', [20, 36], [8, 8], 4) + oLeaf('#8ab05a', [20, 36], [32, 10], 4)
  + EB('#f2c94e', ell(20, 19, 5.6, 13, 0, 12, .2), [19, 16], 4)
  + [0, 1, 2, 3, 4, 5, 6].map(r => [-1, 0, 1].map(c => `<circle cx="${f1(20 + c * 2.6)}" cy="${f1(9 + r * 3)}" r=".9" fill="#e0a83a"/>`).join('')).join('');
const turkeyFeather = () => oStrip('#efe3c4', [[12, 34], [27, 6]], .5) + oLeaf('#8a5a32', [14, 30], [28, 5], 6)
  + `<path d="M16,25 l7,1 M18,20 l7,1 M21,15 l6,.6" stroke="#f6eee2" stroke-width="1"/>` + oLeaf('#c9862a', [17, 26], [27, 8], 2.2);
const stocking = () => EB('#c8433d', [[13, 11], [26, 11], [26, 23], [31, 27], [31, 33], [26, 35], [17, 35], [12, 30], [13, 22]], [18, 18], 4)
  + EB('#f6eee2', [[25, 27.4], [31, 27], [31, 33], [27, 35], [24, 34]], [28, 31], 1.2) + EB('#f6eee2', [[12, 29], [17, 30], [17, 35], [12.6, 31.6]], [14, 32], 1)
  + EB('#f6eee2', [[11, 4], [28, 4], [28, 11.6], [11, 11.6]], [19, 7], 2.4) + `<circle cx="29.6" cy="6" r="1.5" fill="none" stroke="#c9963a" stroke-width=".7"/>`
  + lozRow(15.6, 23.6, 17, 1.1, '#f6eee2', 4) + lozRow(15.6, 23.6, 22, 1.1, '#2f7a3a', 4);
const cracker = () => EB('#c8433d', [[11, 16], [29, 16], [29, 24], [11, 24]], [19, 19], 3)
  + tri('#c8433d', [11, 16, 0], [11, 24, 0], [5, 14, 1], .9) + tri('#c8433d', [11, 24, 0], [5, 26, 0], [5, 14, 1], .8)
  + tri('#c8433d', [29, 16, 0], [35, 14, 1], [29, 24, 0], .95) + tri('#c8433d', [29, 24, 0], [35, 14, 1], [35, 26, 0], .8)
  + oStrip('#f2c94e', [[11, 16], [11, 24]], .7) + oStrip('#f2c94e', [[29, 16], [29, 24]], .7) + lozRow(14, 26, 20, 1, '#f2c94e', 4)
  + `<path d="M3,10 l2,2 M37,10 l-2,2 M20,10 v3" stroke="#f2c94e" stroke-width=".8"/>`;
const pudding = () => EB('#5a3324', ell(20, 25, 12, 9, 0, 12, .2), [16, 21], 7)
  + EB('#f6eee2', [[9, 21], [12, 16], [20, 14.6], [28, 16], [31, 21], [27, 22], [26, 25], [23, 21.6], [18, 23], [15, 26], [13, 22]], [20, 18], 2)
  + [[14, 29], [22, 30], [27, 27], [18, 27]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".7" fill="#2a1a14"/>`).join('')
  + oLeaf('#2f6a3a', [20, 15], [13, 10], 2) + oLeaf('#2f6a3a', [20, 15], [27, 10], 2) + `<circle cx="19" cy="14" r="1.4" fill="#c8433d"/><circle cx="21.4" cy="13.6" r="1.4" fill="#c8433d"/>`
  + EB('#e9e3d8', ell(20, 33.4, 14, 2.6, 0, 10, .2), [20, 33], 1);
const mistletoe = () => oStrip('#6a8a4a', [[20, 9], [20, 22]], .5)
  + [[-1, 14], [1, 14], [-1, 20], [1, 20], [-.4, 26], [.4, 26]].map(([d, y], i) => EB(i % 2 ? '#7aa04a' : '#6a9040', ell(20 + d * 7, y, 6, 2.6, d * 25, 8, .2), [20 + d * 6, y - .6], 1.5)).join('')
  + [[17, 22.4], [20, 23.6], [23, 22.4], [18.6, 25.4], [21.4, 25.4], [20, 28]].map(([x, y]) => EB('#f6f2e6', ell(x, y, 1.7, 1.7, 0, 6, .2), [x - .4, y - .4], 1)).join('')
  + oLeaf('#c8433d', [20, 8], [13, 4], 2.2) + oLeaf('#c8433d', [20, 8], [27, 4], 2.2) + oStrip('#c8433d', [[20, 8], [18, 13]], .6) + oStrip('#c8433d', [[20, 8], [22, 13]], .6);
const giftBox = () => EB('#3f7a4a', [[8, 16], [32, 16], [31, 34], [9, 34]], [18, 22], 4) + EB('#4f8a5a', [[6, 12], [34, 12], [34, 17], [6, 17]], [20, 14], 2)
  + oStrip('#c8433d', [[20, 12], [20, 34]], 1.6) + oStrip('#c8433d', [[6, 14.6], [34, 14.6]], 1.2)
  + oLeaf('#c8433d', [20, 12], [12, 6], 2.6) + oLeaf('#c8433d', [20, 12], [28, 6], 2.6);
const football = () => EB('#f6eee2', ell(20, 21, 12, 12, 0, 14, .2), [16, 17], 7)
  + [[20, 21], [11, 17], [29, 17], [14, 29], [26, 29], [20, 11]].map(([x, y], i) => EB('#2a2a34', [[x, y - 2.6], [x + 2.5, y - .8], [x + 1.6, y + 2.1], [x - 1.6, y + 2.1], [x - 2.5, y - .8]], [x, y], i ? .8 : 1.2)).join('');
const sandwich = () => tri('#f3d9a0', [6, 30, 0], [34, 30, 0], [18, 10, 2], 1.05) + EB('#e9c27a', [[6, 30], [34, 30], [33, 34], [7, 34]], [20, 32], 1)
  + `<path d="M8,27.6 Q20,25 32,27.6" fill="none" stroke="#7ab05a" stroke-width="1.4"/><path d="M9,25.6 Q20,23.6 31,25.6" fill="none" stroke="#e9d8c0" stroke-width="1.4"/>`
  + `<path d="M6,30 L18,10 L34,30" fill="none" stroke="#c9963a" stroke-width=".7"/>`;

/* ---------- ICÔNES (13) ---------- */
const FETE_ICON_EN = {
  'new-year': () => O(bigBen() + star5(7, 8, 5, '#f2c94e', 8, .3) + star5(33, 6, 4, '#e85a6a', 8, .3) + star5(33, 18, 3, '#5ab0e0', 8, .3)),
  burns: () => O(thistle()),
  valentine: () => O(envelope()),
  pancake: () => O(flipPan()),
  patrick: () => O(greenHat()),
  easter: () => O(enBasket()),
  independence: () => O(oStrip('#8a6a48', [[6, 36], [6, 4]], .7) + usFlag(6.4, 5, 27, 18)),
  halloween: () => O(jackO()),
  bonfire: () => O(bonfire()),
  remembrance: () => O(poppy()),
  thanksgiving: () => O(cornucopia()),
  christmas: () => O(stocking()),
  boxing: () => O(giftBox()),
};

/* ---------- SKINS (3 par fête, 39) ---------- */
const SKIN_EN = {
  'new-year:sablier': () => O(bigBen()), 'new-year:potion': () => O(flute()), 'new-year:ardei': () => O(popper()),
  'burns:plume': () => O(thistle()), 'burns:bouclier': () => O(tartan()), 'burns:potion': () => O(haggis()),
  'valentine:plume': () => O(rose()), 'valentine:potion': () => O(heartFlask()), 'valentine:bouclier': () => O(chocBox()),
  'pancake:bouclier': () => O(pan()), 'pancake:potion': () => O(stack()), 'pancake:potion-verte': () => O(lemon()),
  'patrick:fer': () => O(shamrock('#3f8a3e', 20, 15, 11)), 'patrick:potion-verte': () => O(vial('#3fa05a') + `<g transform="translate(14.4 18) scale(.28)">${shamrock('#f6eee2', 20, 18, 9)}</g>`), 'patrick:bouclier': () => O(potOfGold()),
  'easter:potion': () => O(pastelEgg()), 'easter:potion-verte': () => O(crossBun()), 'easter:plume': () => O(daffodil()),
  'independence:lanterne': () => O(usFirework()), 'independence:clochette': () => O(libertyBell()), 'independence:epee': () => O(flagPole()),
  'halloween:lanterne': () => O(pumpkinLantern()), 'halloween:potion': () => O(witchPotion()), 'halloween:epee': () => O(broom()),
  'bonfire:ardei': () => O(rocket()), 'bonfire:lanterne': () => O(sparkler()), 'bonfire:potion': () => O(toffeeApple()),
  'remembrance:plume': () => O(poppy(18, 14, 8)), 'remembrance:bouclier': () => O(poppyWreath()), 'remembrance:lanterne': () => O(soberCandle()),
  'thanksgiving:potion': () => O(pieSlice()), 'thanksgiving:potion-verte': () => O(cornCob()), 'thanksgiving:plume': () => O(turkeyFeather()),
  'christmas:ardei': () => O(cracker()), 'christmas:potion': () => O(pudding()), 'christmas:plume': () => O(mistletoe()),
  'boxing:bouclier': () => O(giftBox()), 'boxing:potion': () => O(sandwich()), 'boxing:fer': () => O(football()),
};
var SKIN_EN_NOM = {
  'new-year:sablier': ['Big Ben at midnight', 'Big Ben à minuit'], 'new-year:potion': ['Glass of fizz', 'Flûte pétillante'], 'new-year:ardei': ['Party popper', 'Lanceur de serpentins'],
  'burns:plume': ['Thistle', 'Chardon'], 'burns:bouclier': ['Tartan shield', 'Bouclier tartan'], 'burns:potion': ['Haggis', 'Haggis'],
  'valentine:plume': ['Red rose', 'Rose rouge'], 'valentine:potion': ['Love potion', 'Philtre d’amour'], 'valentine:bouclier': ['Box of chocolates', 'Boîte de chocolats'],
  'pancake:bouclier': ['Frying pan', 'Poêle à crêpes'], 'pancake:potion': ['Pancake stack', 'Pile de pancakes'], 'pancake:potion-verte': ['Lemon and sugar', 'Citron et sucre'],
  'patrick:fer': ['Shamrock', 'Trèfle irlandais'], 'patrick:potion-verte': ['Green potion', 'Potion verte au trèfle'], 'patrick:bouclier': ['Pot of gold', 'Chaudron d’or'],
  'easter:potion': ['Painted egg', 'Œuf peint'], 'easter:potion-verte': ['Hot cross bun', 'Brioche à la croix'], 'easter:plume': ['Daffodil', 'Jonquille'],
  'independence:lanterne': ['Firework', 'Feu d’artifice'], 'independence:clochette': ['Liberty Bell', 'Cloche de la Liberté'], 'independence:epee': ['Stars and Stripes', 'Petit drapeau américain'],
  'halloween:lanterne': ['Jack-o\'-lantern', 'Citrouille-lanterne'], 'halloween:potion': ['Witch’s brew', 'Potion de sorcière'], 'halloween:epee': ['Broomstick', 'Balai de sorcière'],
  'bonfire:ardei': ['Rocket', 'Fusée'], 'bonfire:lanterne': ['Sparkler', 'Cierge magique'], 'bonfire:potion': ['Toffee apple', 'Pomme d’amour'],
  'remembrance:plume': ['Poppy', 'Coquelicot'], 'remembrance:bouclier': ['Poppy wreath', 'Couronne de coquelicots'], 'remembrance:lanterne': ['Candle', 'Bougie du souvenir'],
  'thanksgiving:potion': ['Pumpkin pie', 'Tarte à la citrouille'], 'thanksgiving:potion-verte': ['Corn on the cob', 'Épi de maïs'], 'thanksgiving:plume': ['Turkey feather', 'Plume de dinde'],
  'christmas:ardei': ['Christmas cracker', 'Papillote à pétard'], 'christmas:potion': ['Christmas pudding', 'Pudding de Noël'], 'christmas:plume': ['Mistletoe', 'Gui'],
  'boxing:bouclier': ['Christmas box', 'Boîte de Noël'], 'boxing:potion': ['Leftover sandwich', 'Sandwich aux restes'], 'boxing:fer': ['Football', 'Ballon de foot'],
};

/* ---------- passe 2 (revues designer + relecteur, 2026-12-25) ---------- */
const partyHat = () => tri('#3f5fa8', [8, 34, 0], [20, 4, 0], [20, 34, 3], 1.05) + tri('#3f5fa8', [20, 4, 0], [32, 34, 0], [20, 34, 3], .85)
  + [[12, 28, 28], [15, 20, 25], [17.4, 13, 22.6]].map(([x0, y, x1]) => oStrip('#f2c94e', [[x0, y], [40 - x0, y]], .8)).join('')
  + EB('#f6eee2', ell(20, 34, 12, 2.4, 0, 10, .2), [20, 33.6], 1) + EB('#e85a6a', ell(20, 4, 3, 3, 0, 8, .2), [19.4, 3.4], 2)
  + `<path d="M32,30 q4,-6 2,-12 M8,30 q-4,-6 -1,-12" fill="none" stroke="#e85a6a" stroke-width=".9"/>` + star5(34, 12, 3, '#f2c94e', 6, .4) + star5(5, 14, 2.6, '#5ab0e0', 6, .4);
const quill = () => EB('#f3e6c8', [[6, 18], [26, 16], [27, 34], [7, 35]], [14, 22], 2) + [21, 25, 29].map(y => `<line x1="10" y1="${y}" x2="23" y2="${y - .4}" stroke="#bfae94" stroke-width=".6"/>`).join('')
  + EB('#e9d8b4', ell(16.5, 17, 11, 2.6, -5, 10, .2), [16, 16.4], 1.5) + EB('#e9d8b4', ell(17, 34.6, 11, 2.4, -3, 10, .2), [17, 34], 1.5)
  + oStrip('#efe3c4', [[22, 30], [34, 4]], .6) + oLeaf('#f6eee2', [24, 25], [35, 3], 4.4) + oLeaf('#c8c0d8', [26, 20], [34, 5], 1.6)
  + tri('#3a3448', [21, 31.6, 0], [22.6, 30.4, 1], [20.4, 33.4, 0]) + `<path d="M11,30 q3,-3 6,0 t5,-1" fill="none" stroke="#3a3448" stroke-width=".7"/>`;
const bagpipes = () => EB('#2f5a44', ell(17, 24, 10, 8, -20, 12, .2), [14, 20], 5) + `<path d="M8,21 L28,27 M10,28 L25,18" stroke="#c8433d" stroke-width="1.6" opacity=".8"/>`
  + [[[20, 17], [24, 2]], [[23, 18], [30, 5]], [[25, 20], [35, 10]]].map(([a, b]) => oStrip('#3a3030', [a, b], 1.1)).join('')
  + [[24, 2], [30, 5], [35, 10]].map(([x, y]) => EB('#f6eee2', ell(x, y, 1.6, 1.2, 0, 6, .2), [x, y], 1)).join('')
  + oStrip('#3a3030', [[12, 30], [8, 37]], 1.2) + oStrip('#3a3030', [[14, 18], [6, 12]], .8);
const waxEnvelope = () => EB('#f3e6d0', [[5, 11], [35, 11], [35, 31], [5, 31]], [18, 18], 3) + tri('#e6d6bc', [5, 11, 0], [35, 11, 0], [20, 23, 1.5], .95)
  + `<path d="M5,31 L17,21 M35,31 L23,21" stroke="#cdbb9a" stroke-width=".6"/>` + EB('#b8302a', [[20, 18], [24, 19], [25.4, 23], [23, 26.6], [18, 27], [15, 24], [15.6, 20]], [19, 21], 2)
  + `<circle cx="20.2" cy="22.6" r="2.4" fill="none" stroke="#8a1f1a" stroke-width=".6"/>` + oLeaf('#d8584a', [20.2, 22.6], [20.2, 20.6], .8);
const squareChoc = () => EB('#7a2a3a', [[6, 12], [34, 12], [34, 32], [6, 32]], [16, 18], 3) + [[11, 17], [20, 17], [29, 17], [11, 26], [20, 26], [29, 26]].map(([x, y], i) => EB(i % 2 ? '#5a3324' : '#7a4a30', ell(x, y, 3, 3, 0, 8, .2), [x - .6, y - .6], 1.6)).join('')
  + oStrip('#f2c94e', [[6, 21.6], [34, 21.6]], .8) + oLeaf('#f2c94e', [20, 21.6], [14, 17], 2) + oLeaf('#f2c94e', [20, 21.6], [26, 17], 2);
const lemonPancake = () => EB('#e9e3d8', ell(20, 29, 15, 3.6, 0, 12, .2), [20, 28.6], 1.5) + tri('#e3b066', [6, 27, 0], [33, 26, 0], [22, 14, 2.5], 1.05) + tri('#d9a35a', [6, 27, 0], [22, 14, 2.5], [12, 18, 0], .9)
  + [[14, 23], [22, 22], [26, 24], [18, 19]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.4" ry=".6" fill="#b9823e" opacity=".7"/>`).join('')
  + EB('#f2d04a', [[25, 14], [33, 14], [33, 17], [25, 17]], [29, 15], 1.5) + EB('#fff3b0', ell(29, 12.6, 4, 2.6, 0, 8, .2), [29, 12.2], 1);
const roundShamrock = (x = 20, y = 15, r = 11) => oStrip('#2f6a2e', [[x, y], [x + 3, y + 20]], .9)
  + [-90, 30, 150].map((deg, i) => { const a = deg * Math.PI / 180, cx = x + Math.cos(a) * r * .5, cy = y + Math.sin(a) * r * .5; return EB(i % 2 ? '#3f8a3e' : '#4f9a4a', ell(cx, cy, r * .42, r * .42, 0, 9, .2), [cx - 1, cy - 1], 2.4); }).join('')
  + `<circle cx="${x}" cy="${y}" r="1.2" fill="#2f6a2e"/>`;
const harp = () => oStrip('#c9963a', [[10, 35], [10, 8], [18, 5], [30, 10], [32, 16]], 1.6) + oStrip('#b8823a', [[10, 35], [32, 16]], 1.8)
  + [13, 16, 19, 22, 25, 28].map((x, i) => `<line x1="${x}" y1="${f1(7 + i * .7 + (x > 18 ? (x - 18) * .3 : 0))}" x2="${x}" y2="${f1(32.4 - (x - 10) * .86)}" stroke="#f6eee2" stroke-width=".5"/>`).join('')
  + `<g transform="translate(4 1) scale(.3)">${roundShamrock(20, 15, 11)}</g>`;
const ghost = () => EB('#f6f2ea', [[10, 34], [10, 16], [13, 8], [20, 5], [27, 8], [30, 16], [30, 34], [26, 31], [22.6, 35], [20, 31.6], [17.4, 35], [14, 31]], [17, 14], 6)
  + EB('#2a2338', ell(16, 17, 2, 2.8, 0, 7, .2), [16, 16.4], .8) + EB('#2a2338', ell(24, 17, 2, 2.8, 0, 7, .2), [24, 16.4], .8) + EB('#2a2338', ell(20, 24, 2.2, 3, 0, 7, .2), [20, 23.6], .8);
const cauldron = () => EB('#5a5668', [[7, 18], [33, 18], [32, 28], [26, 34], [14, 34], [8, 28]], [16, 22], 5) + EB('#7ac25a', ell(20, 18, 12.6, 2.8, 0, 10, .2), [20, 17.6], 1)
  + [[15, 13, 2.2], [22, 10, 1.6], [26, 14, 2.6], [18, 7, 1.2]].map(([x, y, r]) => EB('#9ad87a', ell(x, y, r, r, 0, 7, .2), [x - .4, y - .4], 1)).join('')
  + oStrip('#3a3448', [[12, 34], [11, 37]], 1) + oStrip('#3a3448', [[28, 34], [29, 37]], 1);
const hotDog = () => EB('#e0a85a', ell(20, 24, 15, 6, -15, 12, .2), [18, 21], 4) + EB('#b8452a', ell(20, 21.6, 15.4, 3.2, -15, 12, .2), [17, 20.6], 2.4)
  + `<path d="M8,24 q3,-3 5,0 t5,-1 t5,-1 t5,-1 t4,-2" fill="none" stroke="#f2c94e" stroke-width="1.2"/>` + EB('#d09a4a', ell(20, 27.6, 13, 3.6, -15, 10, .2), [20, 27], 1.5);
const vigilLantern = () => oStrip('#4a4a52', [[20, 3], [20, 8]], .6) + `<circle cx="20" cy="3.6" r="1.8" fill="none" stroke="#4a4a52" stroke-width=".8"/>`
  + EB('#4a4a52', [[12, 8], [28, 8], [26, 12], [14, 12]], [20, 10], 1.5) + EB('#efe6c8', [[14, 12], [26, 12], [26, 30], [14, 30]], [20, 21], 3) + flame(20, 27, .55)
  + EB('#4a4a52', [[12, 30], [28, 30], [27, 34], [13, 34]], [20, 32], 1.5) + oStrip('#4a4a52', [[14, 12], [14, 30]], .6) + oStrip('#4a4a52', [[26, 12], [26, 30]], .6) + oStrip('#4a4a52', [[20, 12], [20, 30]], .4);
const dove = () => EB('#f6f2ea', [[6, 24], [14, 18], [24, 18], [30, 14], [34, 16], [30, 20], [28, 26], [18, 29], [10, 28]], [17, 21], 4)
  + oLeaf('#e6e0d4', [20, 20], [14, 5], 4) + oLeaf('#f6f2ea', [22, 20], [28, 6], 3.4) + tri('#e8a050', [34, 16, 0], [37.6, 16.6, 0], [34, 17.6, 1])
  + `<circle cx="31.6" cy="15.6" r=".7" fill="#2a2338"/>` + oStrip('#5a8a3c', [[33, 18.6], [37, 23]], .4) + oLeaf('#5a8a3c', [35, 20.4], [38, 19], 1);
const turkeyFront = () => [-60, -36, -12, 12, 36, 60].map((d, i) => { const a = (d - 90) * Math.PI / 180; return oLeaf(['#8a5a32', '#c9862a', '#b0561f'][i % 3], [20, 24], [20 + Math.cos(a) * 15, 24 + Math.sin(a) * 15], 3.6); }).join('')
  + EB('#7a4a2a', ell(20, 25, 7.4, 8.6, 0, 10, .2), [18, 22], 4) + EB('#9a6a42', ell(20, 17, 4, 4.4, 0, 9, .2), [19, 16], 3)
  + tri('#e8a050', [19, 18, 0], [21, 18, 0], [20, 20.4, 1]) + `<path d="M20.6,19 q1.6,2 .4,4" fill="none" stroke="#c8433d" stroke-width="1.1"/><circle cx="18.6" cy="16.4" r=".6" fill="#2a2338"/><circle cx="21.4" cy="16.4" r=".6" fill="#2a2338"/>`
  + oStrip('#e8a050', [[17, 33], [16, 36]], .6) + oStrip('#e8a050', [[23, 33], [24, 36]], .6);
const autumnLeaves = () => oLeaf('#c8433d', [20, 34], [8, 10], 5) + oLeaf('#e0902a', [20, 34], [30, 8], 5) + oLeaf('#c9a43a', [20, 34], [20, 5], 4.6) + oStrip('#7a5236', [[20, 34], [20, 37]], .6);
const cracker2 = () => EB('#c8433d', [[11, 15], [29, 15], [29, 25], [11, 25]], [18, 18], 4)
  + [[11, -1], [29, 1]].map(([x, d]) => tri('#c8433d', [x, 15, 0], [x + d * 2.6, 20, 1], [x, 25, 0], .7) + tri('#d8504a', [x + d * 2.6, 20, 1], [x + d * 8, 12, 0], [x + d * 8, 28, 0], d > 0 ? .85 : 1.05)).join('')
  + oStrip('#f2c94e', [[11, 15], [11, 25]], .9) + oStrip('#f2c94e', [[29, 15], [29, 25]], .9) + lozRow(14.6, 25.4, 20, 1.2, '#f2c94e', 3.6)
  + star5(20, 8, 4, '#f6c94e', 8, .3) + `<path d="M14,10 l-2,-3 M26,10 l2,-3" stroke="#f6c94e" stroke-width=".8"/>`;
const sandwich2 = () => tri('#ead2a0', [6, 31, 0], [34, 31, 0], [20, 12, 3], 1.06) + tri('#d8b87a', [34, 31, 0], [20, 12, 3], [33, 27, 0], .8)
  + EB('#7ab05a', [[6, 31], [34, 31], [34, 33], [6, 33]], [20, 32], 1) + EB('#e8c8b0', [[6, 33], [34, 33], [34, 35], [6, 35]], [20, 34], 1)
  + EB('#ead2a0', [[6, 35], [34, 35], [33, 37], [7, 37]], [20, 36], 1) + `<path d="M20,12 L6,31 M20,12 L34,31" stroke="#c9963a" stroke-width="1"/>`;
const wellies = () => [[9, '#2f6a3a'], [21, '#3a7a44']].map(([x, c], i) => EB(c, [[x, 8], [x + 9, 8], [x + 9, 28], [x + 13, 30], [x + 13, 35], [x, 35]], [x + 3, 14], 3) + EB(mix(c, '#000000', .25), [[x, 32], [x + 13, 32], [x + 13, 35], [x, 35]], [x + 6, 33.4], .8) + oStrip('#f2c94e', [[x, 9.4], [x + 9, 9.4]], .6)).join('');

Object.assign(FETE_ICON_EN, {
  'new-year': () => O(partyHat()), burns: () => O(quill()), valentine: () => O(waxEnvelope()), pancake: () => O(stack()),
  halloween: () => O(ghost()), thanksgiving: () => O(turkeyFront()),
});
for (const k of ['burns:plume', 'patrick:potion-verte', 'independence:epee', 'halloween:potion', 'remembrance:plume', 'thanksgiving:plume', 'boxing:bouclier', 'pancake:potion']) delete SKIN_EN[k];
Object.assign(SKIN_EN, {
  'burns:clochette': () => O(bagpipes()), 'valentine:bouclier': () => O(squareChoc()), 'pancake:potion': () => O(lemonPancake()),
  'patrick:fer': () => O(roundShamrock()), 'patrick:clochette': () => O(harp()),
  'independence:epee': () => O(hotDog()), 'halloween:potion': () => O(cauldron()),
  'remembrance:plume': () => O(dove()), 'remembrance:lanterne': () => O(vigilLantern()),
  'thanksgiving:plume': () => O(autumnLeaves()), 'christmas:ardei': () => O(cracker2()),
  'boxing:bouclier': () => O(wellies()), 'boxing:potion': () => O(sandwich2()),
});
for (const k of Object.keys(SKIN_EN_NOM)) if (!SKIN_EN[k]) delete SKIN_EN_NOM[k];
Object.assign(SKIN_EN_NOM, {
  'new-year:potion': ['Glass of bubbly', 'Coupe de champagne'], 'burns:clochette': ['Bagpipes', 'Cornemuse'],
  'pancake:potion': ['Pancake with lemon', 'Crêpe au citron'], 'patrick:clochette': ['Irish harp', 'Harpe irlandaise'],
  'independence:epee': ['Hot dog', 'Hot-dog'], 'halloween:potion': ['Witch\'s cauldron', 'Chaudron de sorcière'],
  'remembrance:plume': ['Dove of peace', 'Colombe de la paix'], 'remembrance:lanterne': ['Vigil lantern', 'Lanterne de veillée'],
  'thanksgiving:plume': ['Autumn leaves', 'Feuilles d\u2019automne'], 'boxing:bouclier': ['Wellies', 'Bottes de pluie'],
  'boxing:potion': ['Turkey sandwich', 'Sandwich à la dinde'], 'boxing:fer': ['Football (soccer ball)', 'Ballon de foot'],
});
