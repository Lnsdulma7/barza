let HEAD_DY = 5;
/* Alliés, boss et objets en origami à facettes (planche d'essai). Dépend de lib.js. */
let PU = 0;
function wrapO(inner, vb = '0 0 80 90') {
  const u = 'p' + (PU++);
  const defs = `<defs><filter id="${u}ds" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx=".45" dy=".7" stdDeviation=".45" flood-color="#2a1a20" flood-opacity=".38"/></filter><filter id="${u}b1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1"/></filter><filter id="${u}pp" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="3" seed="2" result="n"/><feTurbulence type="fractalNoise" baseFrequency=".04 .9" numOctaves="2" seed="7" result="f"/><feBlend in="n" in2="f" mode="multiply" result="nf"/><feColorMatrix in="nf" type="saturate" values="0" result="g"/><feComponentTransfer in="g" result="g2"><feFuncR type="linear" slope=".22" intercept=".86"/><feFuncG type="linear" slope=".22" intercept=".86"/><feFuncB type="linear" slope=".22" intercept=".86"/></feComponentTransfer><feBlend in="SourceGraphic" in2="g2" mode="multiply" result="m"/><feComposite in="m" in2="SourceGraphic" operator="in"/></filter></defs>`;
  const hi = inner.indexOf('<!--H-->'); if (hi >= 0) inner = inner.slice(0, hi) + `<g transform="translate(0 ${HEAD_DY})">` + inner.slice(hi + 8) + '</g>';
  return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${defs}<g filter="url(#${u}pp)">${inner.replace(/SH/g, `filter="url(#${u}ds)"`).replace(/BL1/g, `filter="url(#${u}b1)"`)}</g></svg>`;
}
const SK = { peau: '#f2c9a8', peau2: '#e6b08c' };
const dia = (x, y, k, c) => `<polygon points="${P([[x, y - k], [x + k * .8, y], [x, y + k], [x - k * .8, y]])}" fill="${c}"/>`;
const lozRow = (x0, x1, y, k, c, step) => { let s = ''; for (let x = x0; x <= x1; x += step) s += dia(x, y, k, c); return s; };
function eyes(mood, ex = [34, 46], ey = 36, col = '#3a3148') {
  if (mood === 'content') return ex.map(x => `<polyline points="${x - 2.4},${ey + .8} ${x - 1},${ey - 1.2} ${x + 1},${ey - 1.2} ${x + 2.4},${ey + .8}" fill="none" stroke="${col}" stroke-width="1.1"/>`).join('');
  if (mood === 'colere') return ex.map((x, i) => blob(col, ell(x, ey, 1.6, 2.1, 0, 6, .3), [x, ey - .3], 1, 3 + i, .5) + `<polyline points="${x - 3},${ey - 4 + (i ? 1.4 : 0)} ${x + 3},${ey - 4 + (i ? 0 : 1.4)}" stroke="${col}" stroke-width="1.1"/>` + `<polygon points="${P([[x - .6, ey - 1.2], [x + .2, ey - 1.4], [x - .3, ey - .4]])}" fill="#fffdf8"/>`).join('');
  return ex.map((x, i) => blob(col, ell(x, ey, 1.8, 2.4, 0, 6, .3), [x, ey - .3], 1, 3 + i, .5) + `<polygon points="${P([[x - .8, ey - 1.4], [x + .2, ey - 1.6], [x - .4, ey - .4]])}" fill="#fffdf8"/>`).join('');
}
function cheeks(ex = [34, 46], cy = 40, c = '#f0a39c') { return ex.map(x => { const X = x + (x < 40 ? -3 : 3); return tri(c, [X - 2.4, cy, 0], [X, cy - 1.4, 0], [X, cy + 1.4, .6]) + tri(c, [X, cy - 1.4, 0], [X + 2.4, cy, 0], [X, cy + 1.4, .6], .9); }).join(''); }
function mouth(mood, x = 40, y = 42) {
  if (mood === 'content') return `<path d="M${x - 2.2},${y} Q${x},${y + 2.6} ${x + 2.2},${y}" fill="#8a3a3a"/>`;
  if (mood === 'colere') return `<path d="M${x - 2.6},${y + 1} L${x - 1},${y - .2} L${x + .8},${y + .8} L${x + 2.6},${y - .2}" fill="none" stroke="#5a2a2a" stroke-width=".9"/>`;
  return `<ellipse cx="${x}" cy="${y + .6}" rx="1.2" ry="1.4" fill="#8a3a3a"/>`;
}
function headB(c, cx = 40, cy = 34, rx = 13.5, ry = 12.5, seed = 5) { return blob(c, ell(cx, cy, rx, ry, 0, 10, .25), [cx - 2, cy - 2.5], 8, seed, .5); }
function torso(c, pts, seed = 9) { const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length; return blob(c, pts, [cx - 2, cy - 2], 6, seed, .5); }
function legs(c, shoe, y0 = 70, y1 = 82) { return oStrip(c, [[35, y0], [35, y1]], 2.4) + oStrip(c, [[45, y0], [45, y1]], 2.4) + blob(shoe, ell(34.4, y1 + 1, 3.6, 1.8, 0, 6, .2), [34, y1 + .4], 1.5, 4, .5) + blob(shoe, ell(45.6, y1 + 1, 3.6, 1.8, 0, 6, .2), [45, y1 + .4], 1.5, 5, .5); }
function arm(c, a, b, skin = SK.peau) { return oStrip(c, [a, b], 2.4) + blob(skin, ell(b[0], b[1], 2.1, 2.1, 0, 6, .2), [b[0] - .3, b[1] - .3], 1.5, 6, .5); }
const shadow = (cx = 40, w = 16) => `<ellipse cx="${cx}" cy="85" rx="${w}" ry="2.2" fill="#3a2418" opacity=".22" BL1/>`;

/* ---------- ALLIÉS ---------- */
function bunica(m = 'content') {
  let s = shadow();
  s += `<g SH>${legs('#7a4a32', '#5a3a2a', 72, 82)}</g>`;
  s += `<g SH>${torso('#7a4a32', [[27, 62], [53, 62], [55, 78], [25, 78]], 3)}${torso('#5e9a5a', [[28, 50], [52, 50], [54, 66], [26, 66]], 4)}</g>`;
  s += `<g SH>${torso('#f6eee2', [[32, 54], [48, 54], [49, 76], [31, 76]], 8)}${lozRow(33, 47, 72, 1.1, '#c8433d', 3.5)}</g>`;
  s += `<g SH>${arm('#5e9a5a', [28, 54], [22, 66])}</g>`;
  s += `<g SH>${oStrip('#b07a4a', [[55, 58], [60, 36]], .9)}${blob('#b07a4a', ell(60.6, 32, 3, 4.2, 10, 7, .2), [60, 31], 2, 8, .5)}${arm('#5e9a5a', [52, 54], [56, 57])}</g>`;
  s += '<!--H-->';
  // foulard bleu autour du visage
  s += `<g SH>${blob('#4f78b0', [[24, 32], [28, 21], [40, 17], [52, 21], [56, 32], [55, 46], [50, 50], [30, 50], [25, 46]], [40, 26], 9, 11, .5)}</g>`;
  s += `<g SH>${headB(SK.peau, 40, 36, 11.5, 11, 6)}</g>`;
  s += blob('#c9c4cc', ell(30, 33, 2.4, 4, 0, 6, .2), [30, 32], 1, 3, .5) + blob('#c9c4cc', ell(50, 33, 2.4, 4, 0, 6, .2), [50, 32], 1, 3, .5);
  s += lozRow(30, 50, 22.5, 1, '#e8c46a', 4);
  s += eyes(m, [35, 45], 36) + `<circle cx="35" cy="36" r="3.1" fill="none" stroke="#7a5a3e" stroke-width=".7"/><circle cx="45" cy="36" r="3.1" fill="none" stroke="#7a5a3e" stroke-width=".7"/><line x1="38.1" y1="36" x2="41.9" y2="36" stroke="#7a5a3e" stroke-width=".7"/>`;
  s += cheeks([35, 45], 40.5) + mouth(m, 40, 43);
  return wrapO(s);
}
function nanas(m = 'content') {
  let s = shadow();
  s += `<g SH>${legs('#2f3a52', '#1f1a1a')}</g>`;
  s += `<g SH>${torso('#2f3a52', [[26, 50], [54, 50], [55, 72], [25, 72]], 3)}${torso('#f6eee2', [[36, 50], [44, 50], [43, 64], [37, 64]], 4)}${oStrip('#a6362f', [[40, 51], [40, 60]], .7)}</g>`;
  // écharpe de parrain (brodée)
  s += `<g SH>${oStrip('#f6eee2', [[28, 51], [50, 70]], 2.2)}${[0, 1, 2, 3, 4].map(i => dia(30 + i * 4.4, 53 + i * 3.8, 1, '#c8433d')).join('')}</g>`;
  s += `<g SH>${arm('#2f3a52', [27, 53], [22, 66])}${arm('#2f3a52', [53, 53], [58, 46])}</g>`;
  s += `<g SH>${blob('#f3ece0', [[55, 36], [61, 36], [60, 43], [56, 43]], [58, 39], 2, 4, .5)}${blob('#9a2a3a', [[55.6, 38.5], [60.4, 38.5], [59.8, 42.6], [56.2, 42.6]], [58, 40.5], 1, 5, .5)}${oStrip('#f3ece0', [[58, 43], [58, 46]], .5)}</g>`;
  s += '<!--H-->';
  s += `<g SH>${headB(SK.peau, 40, 34, 12.5, 12, 7)}</g>`;
  s += `<g SH>${blob('#5a3a2a', [[27, 32], [29, 23], [38, 19.5], [48, 20], [53, 26], [53, 31], [48, 26], [36, 26], [30, 30]], [40, 23], 4, 9, .5)}</g>`;
  s += eyes(m, [35, 45], 34) + cheeks([35, 45], 38.5);
  s += `<path d="M33.5,40.4 Q37,38.4 40,40 Q43,38.4 46.5,40.4 Q43,41.8 40,41 Q37,41.8 33.5,40.4Z" fill="#4a2f22"/>` + mouth(m, 40, 43);
  return wrapO(s);
}
function cumatra(m = 'content') {
  let s = shadow();
  s += `<g SH>${legs(SK.peau, '#7a4a32', 72, 82)}</g>`;
  s += `<g SH>${torso('#a98ac8', [[28, 50], [52, 50], [57, 75], [23, 75]], 3)}${[[32, 58], [40, 62], [48, 58], [36, 69], [45, 69]].map(([x, y]) => dia(x, y, 1, '#f6eee2')).join('')}</g>`;
  s += `<g SH>${arm('#a98ac8', [28, 53], [23, 66])}${arm('#a98ac8', [52, 53], [57, 42])}${blob('#2f2a3a', [[55, 34], [60, 34], [60, 43], [55, 43]], [57.5, 38], 1.5, 3, .5)}</g>`;
  // cheveux bouclés roux (boucles = petits blobs)
  const r = rng(21); let curls = '';
  for (let i = 0; i < 16; i++) { const a = Math.PI * (1.05 + i / 15 * .9) , d = 13.5 + r() * 2; curls += blob(i % 2 ? '#e07a3c' : '#ec8f4a', ell(40 + Math.cos(a) * d, 33 + Math.sin(a) * d * .95, 4.2, 4.2, 0, 6, r()), [40 + Math.cos(a) * d - .5, 33 + Math.sin(a) * d * .95 - .5], 3, i, .5); }
  curls += blob('#e07a3c', ell(26, 42, 4, 5, 0, 6, .2), [26, 41], 3, 30, .5) + blob('#e07a3c', ell(54, 42, 4, 5, 0, 6, .2), [54, 41], 3, 31, .5);
  s += '<!--H-->';
  s += `<g SH>${curls}</g><g SH>${headB(SK.peau, 40, 35, 12, 11.5, 8)}</g>`;
  s += `<g SH>${blob('#ec8f4a', [[29, 31], [33, 25], [41, 23], [49, 25], [52, 31], [46, 28], [38, 29.5], [32, 31]], [40, 26], 3, 10, .5)}</g>`;
  s += eyes(m, [35, 45], 36) + cheeks([35, 45], 40) + mouth(m, 40, 42.6);
  return wrapO(s);
}
function andrei(m = 'content') {
  let s = shadow();
  s += `<g SH>${legs('#3a3f52', '#e9e3d8')}</g>`;
  s += `<g SH>${torso('#5d86b8', [[26, 50], [54, 50], [55, 72], [25, 72]], 3)}${torso('#f6eee2', [[36, 50], [44, 50], [44, 72], [36, 72]], 4)}${dia(40, 58, 1.6, '#c8433d')}</g>`;
  s += `<g SH>${arm('#5d86b8', [27, 53], [22, 66])}${arm('#5d86b8', [53, 53], [58, 60])}${blob('#2f2a3a', [[56, 54], [61, 54], [61, 63], [56, 63]], [58.5, 58], 1.5, 3, .5)}</g>`;
  s += '<!--H-->';
  s += `<g SH>${headB(SK.peau, 40, 34, 12.5, 12, 9)}</g>`;
  s += `<g SH>${blob('#6a4a34', [[27, 33], [28, 24], [36, 19], [46, 19.5], [53, 25], [53, 33], [50, 27], [44, 26.5], [42, 29], [36, 26.5], [30, 29]], [40, 23], 5, 12, .5)}</g>`;
  s += eyes(m, [35, 45], 35) + cheeks([35, 45], 39.5) + mouth(m, 40, 42);
  return wrapO(s);
}
function nicu(m = 'content') {
  let s = shadow();
  s += `<g SH>${legs('#3a3448', '#2a2020')}</g>`;
  s += `<g SH>${torso('#8a5f3f', [[26, 50], [54, 50], [55, 73], [25, 73]], 3)}${[54, 60, 66].map(y => `<circle cx="40" cy="${y}" r=".9" fill="#e8c46a"/>`).join('')}${oStrip('#7a4f33', [[40, 50], [40, 73]], .3)}</g>`;
  s += `<g SH>${arm('#8a5f3f', [27, 53], [22, 66])}${arm('#8a5f3f', [53, 53], [57, 44])}${oStrip('#6a4a34', [[57.5, 44], [57.5, 30]], .6)}${blob('#f2c94e', [[51, 20], [64, 20], [64, 30], [51, 30]], [57.5, 25], 2.5, 7, .5)}<text x="57.5" y="28.2" font-family="Plus Jakarta Sans,Arial" font-weight="800" font-size="7.5" text-anchor="middle" fill="#3a2a1a">12</text></g>`;
  s += '<!--H-->';
  s += `<g SH>${headB(SK.peau, 40, 35, 12.5, 12, 10)}</g>`;
  s += `<g SH>${blob('#b8b4ba', [[27.5, 36], [28, 28], [34, 25.5], [46, 25.5], [52, 28], [52.5, 36], [49.5, 31], [30.5, 31]], [40, 28], 3, 13, .5)}${blob('#4a4652', [[27, 28], [30, 21], [40, 19], [50, 21], [53, 28], [40, 26.5]], [40, 22], 4, 14, .5)}${oStrip('#4a4652', [[38, 27], [52, 28.5]], 1.2)}</g>`;
  s += eyes(m, [35, 45], 36) + cheeks([35, 45], 40);
  s += `<path d="M34,41.2 Q37,39.4 40,41 Q43,39.4 46,41.2 Q43,42.8 40,42 Q37,42.8 34,41.2Z" fill="#c9c4cc"/>` + mouth(m, 40, 43.6);
  return wrapO(s);
}
function lilia(m = 'content') {
  let s = shadow();
  s += `<g SH>${legs(SK.peau, '#5a3a2a', 72, 82)}</g>`;
  s += `<g SH>${torso('#b8453f', [[28, 60], [52, 60], [57, 78], [23, 78]], 3)}${lozRow(27, 53, 75, 1.1, '#e8c46a', 3.7)}${torso('#f6eee2', [[28, 49], [52, 49], [53, 63], [27, 63]], 4)}${lozRow(33, 47, 55, 1, '#c8433d', 3.5)}</g>`;
  s += `<g SH>${arm('#f6eee2', [28, 52], [23, 64])}${arm('#f6eee2', [52, 52], [56, 62])}${blob('#4f8a3c', ell(60, 64, 7, 6, 0, 9, .2), [59, 62], 4, 7, .5)}${[0, 1, 2].map(i => `<path d="M${55 + i * 2.6},${59.5 + i * .3} Q${56 + i * 2.6},64 ${55.5 + i * 2.6},${68.5 - i * .3}" stroke="#2f5e2a" stroke-width=".6" fill="none"/>`).join('')}</g>`;
  s += '<!--H-->';
  s += `<g SH>${blob('#6a4a34', ell(40, 20, 6, 5, 0, 7, .2), [39, 19], 4, 15, .5)}${headB(SK.peau, 40, 35, 12.5, 12, 11)}</g>`;
  s += `<g SH>${blob('#6a4a34', [[27.5, 34], [29, 26], [36, 23], [44, 23], [51, 26], [52.5, 34], [49, 29], [40, 27], [31, 29]], [40, 25], 3, 16, .5)}${oStrip('#c8433d', [[28.5, 27.5], [51.5, 27.5]], 1.3)}${lozRow(31, 49, 27.5, .8, '#f6eee2', 3)}</g>`;
  s += eyes(m, [35, 45], 36) + cheeks([35, 45], 40) + mouth(m, 40, 42.6);
  return wrapO(s);
}
function vulpita(m = 'content') {
  let s = shadow();
  s += `<g SH>${oLeaf('#e0782f', [50, 72], [66, 56], 6)}${oLeaf('#f6eee2', [62, 60], [66, 56], 2.6)}</g>`;
  s += `<g SH>${legs('#3a2a22', '#2a1e18', 72, 82)}</g>`;
  s += `<g SH>${torso('#e0782f', [[28, 52], [52, 52], [54, 74], [26, 74]], 3)}${torso('#f6eee2', [[33, 56], [47, 56], [48, 74], [32, 74]], 4)}${lozRow(34, 46, 66, 1, '#c8433d', 3)}</g>`;
  s += `<g SH>${arm('#e0782f', [28, 55], [23, 65], '#3a2a22')}${arm('#e0782f', [52, 55], [57, 65], '#3a2a22')}</g>`;
  s += `<g SH>${tri('#e0782f', [26, 30, 0], [28, 14, 2], [36, 24, 0])}${tri('#f0a39c', [28, 26, 0], [28.6, 18, 1], [33, 24, 0], .95)}${tri('#e0782f', [54, 30, 0], [52, 14, 2], [44, 24, 0], .85)}${tri('#f0a39c', [52, 26, 0], [51.4, 18, 1], [47, 24, 0], .8)}</g>`;
  s += `<g SH>${blob('#e0782f', [[25, 34], [30, 25], [40, 22], [50, 25], [55, 34], [52, 42], [40, 46], [28, 42]], [40, 30], 9, 17, .5)}${blob('#f6eee2', [[29, 38], [36, 36], [40, 40], [44, 36], [51, 38], [46, 45], [40, 47], [34, 45]], [40, 42], 4, 18, .5)}</g>`;
  s += blob('#2a1e18', ell(40, 41, 1.8, 1.3, 0, 6, .2), [40, 40.6], 1, 19, .5);
  s += eyes(m, [34, 46], 34, '#2a1e18') + mouth(m, 40, 43.4);
  return wrapO(s);
}

/* ---------- BOSS ---------- */
function spiridus(m = 'colere') {
  let s = shadow();
  s += `<g SH>${legs('#3a3448', '#2a2020')}</g>`;
  s += `<g SH>${torso('#f6eee2', [[27, 50], [53, 50], [55, 73], [25, 73]], 3)}${lozRow(30, 50, 69, 1.1, '#c8433d', 3.4)}${oStrip('#b8453f', [[26, 62], [54, 62]], 1.4)}</g>`;
  s += `<g SH>${arm('#f6eee2', [27, 53], [22, 64])}${arm('#f6eee2', [53, 53], [58, 46])}${oStrip('#e8c46a', [[58, 46], [62, 32]], .7)}${dia(62.4, 30.6, 2.4, '#f2c94e')}</g>`;
  s += '<!--H-->';
  s += `<g SH>${tri(SK.peau, [26, 34, 0], [14, 24, 1], [28, 38, 1])}${tri(SK.peau2, [26, 34, 0], [14, 24, 1], [24, 31, 0], .9)}${tri(SK.peau, [54, 34, 0], [66, 24, 1], [52, 38, 1], .85)}${tri(SK.peau2, [54, 34, 0], [66, 24, 1], [56, 31, 0], .8)}</g>`;
  s += `<g SH>${headB(SK.peau, 40, 35, 12.5, 12, 20)}</g>`;
  s += `<g SH>${blob('#3a3448', [[26, 28], [28, 20], [34, 15], [46, 15], [52, 20], [54, 28], [40, 26]], [40, 19], 6, 21, .5)}${oStrip('#c8433d', [[27, 26.5], [53, 26.5]], 1.1)}</g>`;
  s += eyes(m, [35, 45], 36) + cheeks([35, 45], 40) + mouth(m, 40, 43);
  return wrapO(s);
}
function zmeu(m = 'colere') {
  let s = shadow(40, 20);
  s += `<g SH>${oLeaf('#5aa05a', [28, 54], [10, 40], 7)}${oLeaf('#5aa05a', [52, 54], [70, 40], 7)}</g>`;
  s += `<g SH>${oLeaf('#4f8f4f', [48, 74], [64, 80], 4)}${tri('#e8c46a', [63, 78, 0], [68, 81, 1], [63, 82, 0])}</g>`;
  s += `<g SH>${legs('#4f8f4f', '#3f7a3f')}</g>`;
  s += `<g SH>${torso('#5aa05a', [[25, 50], [55, 50], [57, 75], [23, 75]], 3)}${torso('#cfe0a0', [[33, 54], [47, 54], [48, 74], [32, 74]], 4)}${[58, 63, 68].map(y => `<line x1="34" y1="${y}" x2="46" y2="${y}" stroke="#9ab070" stroke-width=".5"/>`).join('')}</g>`;
  s += `<g SH>${arm('#5aa05a', [26, 53], [21, 64], '#4f8f4f')}${arm('#5aa05a', [54, 53], [59, 44], '#4f8f4f')}${blob('#e8b84a', ell(60, 40, 3.6, 3.6, 0, 7, .2), [59.4, 39.4], 2, 22, .5)}${oLeaf('#4f8a3c', [60, 36.6], [62.6, 34], 1)}</g>`;
  s += `<g SH>${tri('#e9dcc0', [31, 26, 0], [27, 13, 2], [36, 24, 0])}${tri('#e9dcc0', [49, 26, 0], [54, 13, 2], [44, 24, 0], .85)}</g>`;
  s += `<g SH>${headB('#5aa05a', 40, 35, 14, 12.5, 23)}${blob('#7ab86a', ell(40, 41.5, 7, 4.2, 0, 8, .2), [40, 40.5], 3, 24, .5)}</g>`;
  s += `<circle cx="37.6" cy="41" r=".7" fill="#2f5e2a"/><circle cx="42.4" cy="41" r=".7" fill="#2f5e2a"/>`;
  s += eyes(m, [34, 46], 34) + mouth(m, 40, 44);
  return wrapO(s);
}
function dochia(m = 'colere') {
  let s = shadow();
  s += `<g SH>${legs(SK.peau, '#5a3a2a', 74, 82)}</g>`;
  s += `<g SH>${torso('#f6eee2', [[27, 50], [53, 50], [57, 78], [23, 78]], 3)}${lozRow(27, 53, 73, 1.2, '#c8433d', 3.6)}${lozRow(32, 48, 56, 1, '#c8433d', 4)}${oStrip('#3a3448', [[26, 64], [54, 64]], 1.6)}</g>`;
  s += `<g SH>${arm('#f6eee2', [27, 53], [22, 64])}${oStrip('#8a6a48', [[58, 82], [60, 36]], 1)}${arm('#f6eee2', [53, 53], [59, 52])}</g>`;
  s += '<!--H-->';
  s += `<g SH>${blob('#c8433d', [[24, 34], [27, 22], [40, 17], [53, 22], [56, 34], [55, 48], [48, 52], [32, 52], [25, 48]], [40, 26], 9, 25, .5)}</g>`;
  s += `<g SH>${headB(SK.peau, 40, 37, 11, 10.5, 26)}</g>`;
  s += lozRow(30, 50, 23, 1, '#f6eee2', 4);
  s += eyes(m, [35.5, 44.5], 37) + cheeks([35.5, 44.5], 41) + mouth(m, 40, 43.4);
  s += `<path d="M33,45.5 Q40,49 47,45.5" fill="none" stroke="#d9a98a" stroke-width=".6"/>`;
  return wrapO(s);
}
function ursul(m = 'colere') {
  let s = shadow(40, 19);
  s += `<g SH>${blob('#8a5f3f', ell(33, 80, 5, 3.6, 0, 7, .2), [33, 79], 2, 27, .5)}${blob('#8a5f3f', ell(47, 80, 5, 3.6, 0, 7, .2), [47, 79], 2, 28, .5)}</g>`;
  s += `<g SH>${blob('#9a6a45', ell(40, 64, 16, 15, 0, 10, .2), [37, 60], 8, 29, .5)}${blob('#d8b88a', ell(40, 67, 9, 9, 0, 8, .2), [39, 65], 4, 30, .5)}</g>`;
  s += `<g SH>${oStrip('#8a5f3f', [[26, 56], [21, 66]], 3.2)}${oStrip('#8a5f3f', [[54, 56], [60, 52]], 3.2)}${oLeaf('#7ab0d0', [56, 48], [70, 56], 3.4)}${tri('#7ab0d0', [69, 56, 0], [73, 52, 1], [73, 59, 0])}</g>`;
  s += `<g SH>${blob('#9a6a45', ell(28, 22, 4.6, 4.6, 0, 7, .2), [27, 21], 3, 31, .5)}${blob('#9a6a45', ell(52, 22, 4.6, 4.6, 0, 7, .2), [51, 21], 3, 32, .5)}${dia(28, 22, 2, '#d8b88a')}${dia(52, 22, 2, '#d8b88a')}${headB('#9a6a45', 40, 34, 14, 12.5, 33)}${blob('#d8b88a', ell(40, 40, 6, 4.4, 0, 8, .2), [40, 39], 3, 34, .5)}</g>`;
  s += blob('#2a1e18', ell(40, 38, 2.2, 1.6, 0, 6, .2), [40, 37.6], 1, 35, .5);
  s += eyes(m, [34, 46], 32, '#2a1e18') + mouth(m, 40, 42);
  return wrapO(s);
}

/* ---------- OBJETS (viewBox 0 0 40 40) ---------- */
function coffre(open = false) {
  let s = `<ellipse cx="20" cy="35" rx="14" ry="1.8" fill="#3a2418" opacity=".22" BL1/>`;
  if (open) s += `<g SH>${tri('#7a4e2c', [7, 20, 0], [33, 20, 0], [31, 7, 3], .95)}${tri('#7a4e2c', [7, 20, 0], [31, 7, 3], [9, 7, 3], 1.05)}${oStrip('#e8b84a', [[9, 8], [31, 8]], .9)}</g><ellipse cx="20" cy="16" rx="13" ry="8" fill="#ffd27a" opacity=".6" BL1/>`;
  s += `<g SH>${torso('#9a6a3e', [[7, 20], [33, 20], [33, 34], [7, 34]], 3)}${oStrip('#e8b84a', [[7, 24], [33, 24]], 1)}${oStrip('#e8b84a', [[12, 20], [12, 34]], .9)}${oStrip('#e8b84a', [[28, 20], [28, 34]], .9)}</g>`;
  if (open) s += `<g SH>${[[13, 19.5], [17, 18], [21, 18.6], [25.5, 19.6], [19, 16.4], [23, 16]].map(([x, y], i) => blob('#f2c94e', ell(x, y, 2.4, 1.6, 0, 6, .2), [x - .3, y - .3], 1.2, 40 + i, .5)).join('')}${dia(16, 15, 1.6, '#e85a6a')}${dia(26, 16.4, 1.4, '#5ab0e0')}</g>`;
  else s += `<g SH>${blob('#8a5a32', [[6, 20], [8, 13], [14, 10], [26, 10], [32, 13], [34, 20]], [20, 13], 4, 3, .5)}${oStrip('#e8b84a', [[12, 10.6], [12, 20]], .9)}${oStrip('#e8b84a', [[28, 10.6], [28, 20]], .9)}</g><g SH>${blob('#f2c94e', [[17.6, 18], [22.4, 18], [22.4, 24], [17.6, 24]], [20, 20.5], 1.5, 4, .5)}<rect x="19.4" y="20.4" width="1.2" height="2" fill="#5a3a2a"/></g>`;
  return wrapO(s, '0 0 40 40');
}
function potion(c = '#d9503a') {
  let s = `<ellipse cx="20" cy="36" rx="9" ry="1.6" fill="#3a2418" opacity=".22" BL1/>`;
  s += `<g SH>${blob('#dde6ea', ell(20, 25, 10, 10, 0, 10, .2), [18, 22], 6, 3, .5)}${blob(c, [[11, 26], [14, 31], [20, 34], [26, 31], [29, 26], [20, 24.5]], [20, 28], 3, 4, .5)}${blob('#dde6ea', [[16.5, 9], [23.5, 9], [23.5, 16], [16.5, 16]], [20, 12], 2, 5, .5)}${blob('#b07a4a', [[16, 5], [24, 5], [23.6, 10], [16.4, 10]], [20, 7], 2.5, 6, .5)}</g>`;
  s += `<polygon points="14,20 16.5,17 16,23" fill="#fffdf8" opacity=".75"/>`;
  return wrapO(s, '0 0 40 40');
}
function bouclier() {
  let s = `<ellipse cx="20" cy="37" rx="10" ry="1.6" fill="#3a2418" opacity=".22" BL1/>`;
  const pts = [[7, 7], [20, 4], [33, 7], [32, 20], [27, 30], [20, 35], [13, 30], [8, 20]];
  s += `<g SH>${blob('#b8453f', pts, [19, 15], 7, 7, .5)}${blob('#f6eee2', [[13, 11], [20, 9], [27, 11], [26, 20], [20, 28], [14, 20]], [19.5, 16], 4, 8, .55)}${dia(20, 17, 4.6, '#c8433d')}${dia(20, 17, 1.8, '#e8c46a')}</g>`;
  return wrapO(s, '0 0 40 40');
}
function fer() {
  let s = `<ellipse cx="20" cy="36" rx="10" ry="1.6" fill="#3a2418" opacity=".22" BL1/>`;
  const arc = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI * .3 + i / 10 * Math.PI * 1.6; arc.push([20 + Math.cos(a) * 11, 21 - Math.sin(a) * 12]); }
  s += `<g SH>${oStrip('#9aa4ac', arc.reverse(), 3)}${arc.filter((_, i) => i % 2 && i > 0 && i < 10).map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r=".7" fill="#4a5058"/>`).join('')}</g>`;
  return wrapO(s, '0 0 40 40');
}
function epee() {
  let s = `<ellipse cx="20" cy="37" rx="8" ry="1.4" fill="#3a2418" opacity=".22" BL1/>`;
  s += `<g SH>${oLeaf('#c9d2d8', [20, 26], [20, 2], 3.2)}${oStrip('#e8b84a', [[12, 26], [28, 26]], 1.4)}${oStrip('#7a4a32', [[20, 27], [20, 33]], 1.3)}${dia(20, 34.6, 1.8, '#e8b84a')}${dia(20, 26, 1.4, '#c8433d')}</g>`;
  return wrapO(s, '0 0 40 40');
}
function sablier() {
  let s = `<ellipse cx="20" cy="37" rx="9" ry="1.4" fill="#3a2418" opacity=".22" BL1/>`;
  s += `<g SH>${tri('#dde6ea', [12, 7, 0], [28, 7, 0], [20, 20, 2])}${tri('#dde6ea', [12, 33, 0], [28, 33, 0], [20, 20, 2], .9)}${tri('#e8b84a', [15.5, 33, 0], [24.5, 33, 0], [20, 26, 1.5])}${tri('#e8b84a', [16, 11, 0], [24, 11, 0], [20, 17, 1], .95)}${oStrip('#8a5a32', [[10, 6], [30, 6]], 1.4)}${oStrip('#8a5a32', [[10, 34], [30, 34]], 1.4)}</g><line x1="20" y1="20" x2="20" y2="26" stroke="#e8b84a" stroke-width=".5"/>`;
  return wrapO(s, '0 0 40 40');
}
function coeur() {
  let s = `<ellipse cx="20" cy="36" rx="9" ry="1.4" fill="#3a2418" opacity=".22" BL1/>`;
  s += `<g SH>${blob('#e0504a', [[20, 33], [8, 21], [7, 14], [10, 9], [15, 8], [20, 12], [25, 8], [30, 9], [33, 14], [32, 21]], [16, 15], 7, 9, .5)}</g>`;
  return wrapO(s, '0 0 40 40');
}
