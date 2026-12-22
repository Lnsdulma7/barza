/* Troupe complète en origami : humeurs (alliés, boss), 20 boss restants. Dépend de lib.js, persos.js, persos2.js. */

/* ---------- HUMEURS ---------- */
// Alliés : content, parle, surpris, pensif. Boss : defi, moqueur, touche, vaincu.
const DARK = '#3a3148';
function arcUp(x, y, k = 1, col = DARK) { return `<polyline points="${x - 2.4 * k},${y + .8 * k} ${x - 1 * k},${y - 1.2 * k} ${x + 1 * k},${y - 1.2 * k} ${x + 2.4 * k},${y + .8 * k}" fill="none" stroke="${col}" stroke-width="${1.1 * k}"/>`; }
function arcDown(x, y, k = 1, col = DARK) { return `<polyline points="${x - 2.4 * k},${y - .6 * k} ${x - 1 * k},${y + 1.2 * k} ${x + 1 * k},${y + 1.2 * k} ${x + 2.4 * k},${y - .6 * k}" fill="none" stroke="${col}" stroke-width="${1.1 * k}"/>`; }
function dotEye(x, y, k = 1, col = DARK, dx = 0, dy = 0) { return blob(col, ell(x + dx, y + dy, 1.8 * k, 2.4 * k, 0, 6, .3), [x + dx, y + dy - .3], 1, 3, .5) + `<polygon points="${P([[x + dx - .8 * k, y + dy - 1.4 * k], [x + dx + .2 * k, y + dy - 1.6 * k], [x + dx - .4 * k, y + dy - .4 * k]])}" fill="#fffdf8"/>`; }
function bigEye(x, y, k = 1, col = DARK) { return `<circle cx="${x}" cy="${y}" r="${2.9 * k}" fill="#fffdf8" stroke="${col}" stroke-width="${.6 * k}"/>` + `<circle cx="${x}" cy="${y + .3 * k}" r="${1.3 * k}" fill="${col}"/>`; }
function brow(x, y, k, col, tilt) { return `<polyline points="${x - 2.6 * k},${y + tilt * k} ${x + 2.6 * k},${y - tilt * k}" stroke="${col}" stroke-width="${1 * k}" stroke-linecap="round"/>`; }
eyes = function (mood, ex = [34, 46], ey = 36, col = DARK, k = 1) {
  const L = ex[0] < (ex[1] ?? 99);
  switch (mood) {
    case 'content': case 'moqueur': case 'contente': case 'fiere': return ex.map(x => arcUp(x, ey, k, col)).join('');
    case 'colere': case 'defi': return ex.map((x, i) => dotEye(x, ey, k, col) + brow(x, ey - 4 * k, k, col, (i === 0) === L ? -1.1 : 1.1)).join('');
    case 'touche': case 'surpris': case 'surprise': return ex.map(x => bigEye(x, ey, k, col)).join('');
    case 'vaincu': return ex.map((x, i) => arcDown(x, ey, k, col) + brow(x, ey - 3.6 * k, k, col, (i === 0) === L ? 1 : -1)).join('');
    case 'pensif': return ex.map((x, i) => dotEye(x, ey, k, col, .7 * k, -.8 * k) + (i === ex.length - 1 ? brow(x, ey - 4.2 * k, k, col, .8) : '')).join('');
    case 'decue': return ex.map((x, i) => dotEye(x, ey, k, col) + brow(x, ey - 3.8 * k, k, col, (i === 0) === L ? 1 : -1)).join('');
    default: return ex.map(x => dotEye(x, ey, k, col)).join('');
  }
};
mouth = function (mood, x = 40, y = 42, k = 1) {
  switch (mood) {
    case 'content': case 'contente': return `<path d="M${x - 2.2 * k},${y} Q${x},${y + 2.6 * k} ${x + 2.2 * k},${y}" fill="#8a3a3a"/>`;
    case 'fiere': return `<path d="M${x - 2.6 * k},${y} Q${x},${y + 2 * k} ${x + 2.6 * k},${y - .8 * k}" fill="none" stroke="#8a3a3a" stroke-width="${.9 * k}" stroke-linecap="round"/>`;
    case 'moqueur': return `<path d="M${x - 3 * k},${y - .4 * k} Q${x},${y + 4 * k} ${x + 3 * k},${y - .4 * k}Z" fill="#7a2a2a"/><path d="M${x - .4 * k},${y + 1.6 * k} Q${x + 1.2 * k},${y + 3.6 * k} ${x + 1.8 * k},${y + 1}" fill="#e0707a"/>`;
    case 'colere': case 'defi': return `<path d="M${x - 2.6 * k},${y + .8 * k} Q${x},${y - .2 * k} ${x + 2.6 * k},${y - 1 * k}" fill="none" stroke="#5a2a2a" stroke-width="${.9 * k}" stroke-linecap="round"/>`;
    case 'touche': case 'surpris': case 'surprise': return `<ellipse cx="${x}" cy="${y + .6 * k}" rx="${1.3 * k}" ry="${1.6 * k}" fill="#7a2a2a"/>`;
    case 'vaincu': case 'decue': return `<path d="M${x - 2.6 * k},${y + 1 * k} q${1.3 * k},${-1.4 * k} ${2.6 * k},0 t${2.6 * k},0" fill="none" stroke="#5a2a2a" stroke-width="${.8 * k}"/>`;
    case 'parle': return `<ellipse cx="${x}" cy="${y + .8 * k}" rx="${2 * k}" ry="${1.5 * k}" fill="#7a2a2a"/><ellipse cx="${x}" cy="${y + 1.5 * k}" rx="${1.2 * k}" ry=".6" fill="#e0707a"/>`;
    case 'pensif': return `<line x1="${x - 1.4 * k}" y1="${y + .8 * k}" x2="${x + 2 * k}" y2="${y + .4 * k}" stroke="#5a2a2a" stroke-width="${.8 * k}" stroke-linecap="round"/>`;
    default: return `<ellipse cx="${x}" cy="${y + .6 * k}" rx="${1.2 * k}" ry="${1.4 * k}" fill="#8a3a3a"/>`;
  }
};
// effets autour de la tête (dans le groupe de la tête)
function moodFx(m, hx = 56, hy = 22) {
  if (m === 'touche') return `<path d="M${hx},${hy} q2.4,3.6 0,5 q-2.4,-1.4 0,-5Z" fill="#9cc8e6" stroke="#6a9cc0" stroke-width=".3"/>` + dia(hx - 30, hy - 2, 1.6, '#f2c94e') + dia(hx - 34, hy + 3, 1.1, '#f2c94e');
  if (m === 'surpris') return `<g SH>${tri('#c8433d', [hx + 1, hy - 6, 0], [hx + 3.4, hy - 6, 0], [hx + 2, hy + 1, 1])}<circle cx="${hx + 2.2}" cy="${hy + 3}" r="1.2" fill="#c8433d"/></g>`;
  if (m === 'pensif') return [[hx + 1, hy + 2, 1], [hx + 3.4, hy - 1.4, 1.5], [hx + 7, hy - 6, 2.4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2b1f30" stroke="#2b1f30" stroke-width=".4"/>`).join('');
  if (m === 'parle') return `<g SH>${blob('#2b1f30', [[hx - 1, hy - 8], [hx + 12, hy - 8], [hx + 12, hy - 1], [hx + 4, hy - 1], [hx + 1, hy + 2], [hx + 1, hy - 1], [hx - 1, hy - 1]], [hx + 5, hy - 4], 2, 9, .6)}${[0, 1, 2].map(i => `<circle cx="${hx + 2.6 + i * 3}" cy="${hy - 4.5}" r=".7" fill="#fffdf8"/>`).join('')}</g>`;
  if (m === 'moqueur') return `<g SH>${tri('#f2c94e', [hx + 2, hy - 2, 0], [hx + 5, hy - 5, 1], [hx + 4, hy, 0])}</g>`;
  return '';
}
// drapeau blanc brodé du vaincu (tenu à droite)
function whiteFlag(x = 64, y = 60) {
  return `<g SH>${oStrip('#8a6a48', [[x, y], [x, y - 32]], .6)}${tri('#f6eee2', [x, y - 31, 0], [x + 13, y - 28, 1.5], [x, y - 22, 0])}${tri('#f6eee2', [x, y - 22, 0], [x + 13, y - 28, 1.5], [x + 12, y - 20, 0], .86)}${dia(x + 5.6, y - 26, 1.6, '#c8433d')}</g>`;
}
const isBossMood = m => ['defi', 'moqueur', 'touche', 'vaincu'].includes(m);

/* ---------- GABARIT HUMAIN ---------- */
// o : { skin, top, pants, shoe, skirt, belt, motif, arm, back, hair, hat, beard, prop, front, ey, w }
function H(o, m) {
  const ey = o.ey ?? 35, sk = o.skin ?? SK.peau, w = o.w ?? 0;
  let s = shadow(40, o.sh ?? 16);
  if (o.behind) s += o.behind;
  if (o.skirt) s += `<g SH>${legs(o.leg ?? sk, o.shoe ?? '#4a3426', 74, 82)}</g>`;
  else s += `<g SH>${legs(o.pants ?? '#3a3448', o.shoe ?? '#2a2020')}</g>`;
  const tp = o.tp ?? [[26 - w, 50], [54 + w, 50], [55 + w, 73], [25 - w, 73]];
  s += `<g SH>${o.skirt ? torso(o.skirt, [[28 - w, 60], [52 + w, 60], [57 + w, 78], [23 - w, 78]], 3) : ''}${torso(o.top, tp, 4)}${o.belt ? oStrip(o.belt, [[25 - w, 63], [55 + w, 63]], 1.4) : ''}${o.motif ?? ''}</g>`;
  s += `<g SH>${arm(o.arm ?? o.top, [27 - w, 53], [22 - w, 65], o.hand ?? sk)}</g>`;
  if (m === 'vaincu') s += whiteFlag(60 + w, 64) + `<g SH>${arm(o.arm ?? o.top, [53 + w, 53], [60 + w, 56], o.hand ?? sk)}</g>`;
  else s += `<g SH>${o.prop ?? ''}${arm(o.arm ?? o.top, [53 + w, 53], o.ph ?? [57 + w, 46], o.hand ?? sk)}</g>`;
  s += '<!--H-->';
  if (o.back) s += `<g SH>${o.back}</g>`;
  s += `<g SH>${_headB(sk, 40, ey, o.rx ?? 12.5, o.ry ?? 12, o.seed ?? 20)}</g>`;
  if (o.hair) s += `<g SH>${o.hair}</g>`;
  if (o.beard) s += `<g SH>${o.beard}</g>`;
  const ex = o.ex ?? [35, 45];
  s += eyes(m, ex, ey + (o.eyeDy ?? 1), o.eyeCol ?? DARK) + (o.cheeks === false ? '' : cheeks(ex, ey + 5));
  if (!o.noMouth) s += mouth(m, 40, ey + (o.my ?? 8));
  if (o.hat) s += `<g SH>${o.hat}</g>`;
  if (o.front) s += o.front;
  s += moodFx(m, 56, ey - 12);
  return wrapO(s);
}
const _headB = headB;
// pièces réutilisables
const hairCap = (c, y = 0) => blob(c, [[27.5, 34 + y], [28, 25 + y], [36, 20.5 + y], [46, 20.5 + y], [52, 25 + y], [52.5, 34 + y], [48, 28 + y], [40, 27 + y], [32, 28 + y]], [40, 24 + y], 4, 12, .5);
const beardB = (c, len = 8) => blob(c, [[29, 38], [34, 42], [40, 41], [46, 42], [51, 38], [50, 44 + len * .4], [44, 48 + len], [40, 50 + len], [36, 48 + len], [30, 44 + len * .4]], [40, 44 + len * .4], 4, 13, .5);
const strawHat = (c = '#e8c46a') => blob(c, ell(40, 25, 19, 4, 0, 12, .2), [40, 24], 2, 14, .5) + blob(c, [[31, 25], [32, 17], [40, 15], [48, 17], [49, 25]], [40, 18], 4, 15, .5) + oStrip('#c8433d', [[31.5, 23], [48.5, 23]], 1);
const cusma = (c, h = 16) => blob(c, [[27, 28], [28, 28 - h], [40, 26 - h - 2], [52, 28 - h], [53, 28], [40, 30]], [40, 26 - h / 2], 5, 16, .5);
const fx = (n, c, x0, y0, step) => { let s = ''; for (let i = 0; i < n; i++) s += dia(x0 + i * step, y0, .9, c); return s; };

/* ---------- 20 BOSS ---------- */
const BOSS = {};
BOSS.pacala = m => H({ top: '#f6eee2', belt: '#c8433d', pants: '#7a5236', motif: lozRow(31, 49, 56, 1, '#c8433d', 4.5), hair: hairCap('#8a5a32', 1), hat: strawHat(),
  prop: oStrip('#8a6a48', [[57, 47], [62, 30]], .6) + blob('#c9a06a', ell(64, 28, 5, 4.2, 0, 8, .2), [63.4, 27], 2.5, 30, .5) + oStrip('#c8433d', [[61, 30], [66, 26]], .5) }, m);
BOSS.tandala = m => H({ top: '#f6eee2', belt: '#3a5a8a', pants: '#5a4a3a', motif: lozRow(31, 49, 56, 1, '#3a5a8a', 4.5), hair: hairCap('#6a4a34'), hat: cusma('#7a5236', 14) + lozRow(30, 50, 27, .8, '#5a3a26', 3.4),
  prop: oStrip('#b07a4a', [[57, 47], [61, 32]], .9) + blob('#b07a4a', ell(61.6, 28.6, 3.2, 4.4, 10, 7, .2), [61, 28], 2, 31, .5) }, m);
BOSS.sanziana = m => H({ skirt: '#f6eee2', top: '#f6eee2', leg: SK.peau, shoe: '#c9a06a', motif: lozRow(27, 53, 75, 1.1, '#e8b84a', 3.7) + lozRow(32, 48, 56, 1, '#e8b84a', 4),
  behind: `<g SH>${pleat('#cfe3ee', [30, 54], [[24, 50], [10, 38], [8, 52], [14, 62], [24, 62]], 3)}${pleat('#cfe3ee', [50, 54], [[56, 50], [70, 38], [72, 52], [66, 62], [56, 62]], 3)}</g>`,
  back: blob('#f2d07a', [[26, 32], [28, 22], [40, 18], [52, 22], [54, 32], [55, 50], [48, 52], [32, 52], [25, 50]], [40, 30], 6, 32, .5), hair: blob('#f2d07a', [[28, 32], [30, 25], [40, 22], [50, 25], [52, 32], [46, 28], [40, 29], [34, 28]], [40, 25], 3, 33, .5),
  hat: [[29, 25], [33, 21.5], [37.5, 20], [42.5, 20], [47, 21.5], [51, 25]].map(([x, y], i) => blob(['#f2c94e', '#fbf6ee', '#e85a6a'][i % 3], ell(x, y, 2.1, 2.1, 0, 6, .2), [x - .3, y - .3], 1.5, 34 + i, .5)).join(''),
  prop: oStrip('#5e8a3c', [[57, 47], [60, 32]], .5) + [[60, 31], [62, 33], [58.6, 33.6], [61, 29]].map(([x, y]) => dia(x, y, 1.3, '#f2c94e')).join('') }, m);
BOSS.baci = m => H({ top: '#7a5236', pants: '#f3ece0', shoe: '#5a3a26', belt: '#c8433d', motif: torso('#f6eee2', [[36, 50], [44, 50], [44, 62], [36, 62]], 5) + lozRow(32, 48, 69, 1, '#e8c46a', 4),
  hair: '', beard: blob('#e9e3d8', [[33, 41], [40, 39.5], [47, 41], [45, 43.4], [40, 42.4], [35, 43.4]], [40, 41.5], 1, 35, .5), hat: cusma('#f3ece0', 17) + fx(5, '#d9d0c0', 32, 18, 4),
  prop: oStrip('#8a6a48', [[59, 84], [61, 24]], .9) + oStrip('#8a6a48', [[61, 25], [64, 22]], .7),
  front: `<g SH>${blob('#fbf6ee', ell(16, 78, 7, 5, 0, 10, .2), [15, 76], 4, 36, .5)}${blob('#3a3448', ell(10, 75, 2.6, 2.2, 0, 6, .2), [10, 74.6], 1.5, 37, .5)}<circle cx="9.4" cy="74.6" r=".5" fill="#fff"/>${oStrip('#3a3448', [[13, 82], [13, 85]], .5)}${oStrip('#3a3448', [[19, 82], [19, 85]], .5)}</g>` }, m);
BOSS.mosene = m => H({ top: '#3f5fa8', pants: '#2f3a6a', shoe: '#2a2020', motif: fx(4, '#f2c94e', 32, 66, 5),
  beard: beardB('#f3ece0', 12) + blob('#f3ece0', [[33.5, 41.2], [40, 39.4], [46.5, 41.2], [40, 43]], [40, 41], 1, 38, .5), noMouth: true,
  hat: blob('#3f5fa8', [[27, 30], [30, 20], [40, 15], [50, 18], [58, 26], [62, 34], [56, 28], [50, 26], [53, 30]], [42, 22], 5, 39, .5) + oStrip('#f6eee2', [[27, 29], [53, 29]], 1.6) + blob('#f2c94e', ell(62, 35, 2.4, 2.4, 0, 6, .2), [61.6, 34.6], 1.5, 40, .5),
  prop: blob('#c9a06a', [[54, 42], [62, 40], [64, 48], [56, 50]], [59, 45], 3, 41, .5) + oStrip('#8a6a48', [[55, 42], [62, 40]], .5) + [[62, 36], [66, 39], [64, 33]].map(([x, y]) => dia(x, y, .9, '#f6eac0')).join(''), ph: [56, 46] }, m);
BOSS.praslea = m => H({ top: '#f6eee2', pants: '#3a3448', motif: torso('#2f4a7a', [[26, 50], [33, 50], [33, 72], [25, 72]], 6) + torso('#2f4a7a', [[47, 50], [54, 50], [55, 72], [47, 72]], 7) + lozRow(36, 44, 56, .9, '#c8433d', 4), belt: '#c8433d',
  hair: hairCap('#4a3426', 1), hat: blob('#2a2228', [[28, 26], [30, 18], [40, 16], [50, 18], [52, 26]], [40, 20], 4, 42, .5) + blob('#2a2228', ell(40, 26, 15, 2.6, 0, 10, .2), [40, 25.4], 1, 43, .5) + oLeaf('#e8b84a', [48, 20], [58, 10], 1.6),
  prop: blob('#f2c94e', ell(58, 42, 3.8, 3.8, 0, 8, .2), [57.4, 41.4], 2.5, 44, .5) + oLeaf('#4f8a3c', [58, 38.4], [61, 35.6], 1.1) }, m);
BOSS.baba = m => H({ skirt: '#5a3a6a', top: '#4a3a5a', leg: SK.peau, shoe: '#2a2020', motif: lozRow(27, 53, 75, 1, '#c8433d', 3.7),
  back: blob('#2f2a3a', [[24, 36], [27, 22], [40, 16], [53, 22], [56, 36], [56, 52], [24, 52]], [40, 28], 9, 45, .5), rx: 11, ry: 10.5, ey: 36,
  hair: blob('#2f2a3a', [[26, 32], [30, 23], [40, 20], [50, 23], [54, 32], [48, 27], [32, 27]], [40, 24], 3, 46, .5) + oStrip('#c8433d', [[28, 27.5], [52, 27.5]], .8), hat: '',
  prop: oStrip('#6a4a34', [[60, 84], [62, 28]], 1) + blob('#3a3448', ell(64, 46, 4.6, 3.8, 0, 8, .2), [63.6, 45], 2.5, 47, .5) + `<path d="M60,43 Q64,38 68,43" fill="none" stroke="#3a3448" stroke-width=".6"/>`, ph: [59, 47] }, m);
BOSS.setila = m => H({ top: '#8a5f3f', w: 5, pants: '#5a4a3a', belt: '#c8433d', motif: blob('#e8c4a0', ell(40, 63, 9, 8, 0, 9, .2), [39, 61], 3, 48, .5), sh: 20,
  hair: blob('#5a3a26', [[28, 36], [28, 30], [31, 33]], [29, 33], 1, 49, .5) + blob('#5a3a26', [[52, 36], [52, 30], [49, 33]], [51, 33], 1, 50, .5), beard: blob('#5a3a26', [[30, 40], [40, 44], [50, 40], [48, 47], [40, 49], [32, 47]], [40, 45], 2, 51, .5),
  prop: blob('#9a6a3e', [[54, 34], [64, 34], [65, 46], [53, 46]], [59, 40], 3, 52, .5) + oStrip('#5a3a26', [[53.5, 37], [64.5, 37]], .7) + oStrip('#5a3a26', [[53.5, 43], [64.5, 43]], .7), ph: [56, 42] }, m);
BOSS.gerila = m => H({ skin: '#cfe3f2', top: '#3f6aa0', pants: '#2f4a7a', shoe: '#e9f0f6', motif: lozRow(30, 50, 69, 1, '#e9f0f6', 4) + oStrip('#e9f0f6', [[26, 51], [54, 51]], 1.6),
  back: `${tri('#cfe3f2', [28, 34, 0], [16, 26, 1], [24, 40, 0])}${tri('#b9d2e6', [52, 34, 0], [64, 26, 1], [56, 40, 0], .85)}`, hair: blob('#ffffff', [[28, 28], [31, 21], [40, 18], [49, 21], [52, 28], [46, 25], [40, 26], [34, 25]], [40, 22], 3, 53, .5),
  beard: blob('#ffffff', [[31, 41], [40, 44], [49, 41], [46, 50], [43, 47], [40, 52], [37, 47], [34, 50]], [40, 46], 2, 54, .5), eyeCol: '#2f4a7a', noMouth: true,
  front: [[33, 51], [37, 52], [43, 52], [47, 51]].map(([x, y]) => tri('#e9f6ff', [x - 1, y, 0], [x + 1, y, 0], [x, y + 4, 1])).join(''), prop: [[60, 42], [63, 38]].map(([x, y]) => dia(x, y, 1.8, '#e9f6ff')).join('') }, m);
BOSS.capcaun = m => H({ skin: '#9a6a45', top: '#7a4a32', pants: '#4a3426', belt: '#c8433d', motif: lozRow(30, 50, 69, 1, '#e8c46a', 4), ex: [34.5, 45.5], eyeCol: '#2a1e18', cheeks: false, noMouth: true,
  back: blob('#6a4a34', [[26, 26], [21, 34], [21, 48], [26, 46], [29, 32]], [24, 36], 3, 55, .5) + blob('#6a4a34', [[54, 26], [59, 34], [59, 48], [54, 46], [51, 32]], [56, 36], 3, 56, .5),
  beard: blob('#b48a62', [[33, 40], [40, 38], [47, 40], [46, 46], [40, 48], [34, 46]], [40, 42], 3, 57, .5) + blob('#1e1612', ell(40, 40, 2, 1.4, 0, 6, .2), [40, 39.6], 1, 58, .5) + tri('#fffdf8', [36, 45, 0], [37.4, 45, 0], [36.7, 47.4, 0]) + tri('#fffdf8', [42.6, 45, 0], [44, 45, 0], [43.3, 47.4, 0]),
  prop: oStrip('#6a4a34', [[57, 47], [62, 28]], 1.2) + blob('#6a4a34', ell(63, 26, 3.6, 5, 15, 7, .2), [62.4, 25], 2, 59, .5) }, m);
BOSS.ielele = m => H({ skirt: '#fbf6ee', top: '#fbf6ee', leg: SK.peau, shoe: '#e8c46a', motif: lozRow(27, 53, 75, 1, '#e8b84a', 3.7),
  behind: [[14, 0], [66, 1]].map(([x, i]) => `<g SH>${blob('#eef2f6', [[x - 6, 80], [x - 6, 56], [x - 4, 48], [x, 45], [x + 4, 48], [x + 6, 56], [x + 6, 80]], [x, 56], 4, 60 + i, .5)}${blob(SK.peau, ell(x, 52, 3.4, 3.4, 0, 7, .2), [x, 51.6], 2, 62 + i, .5)}${arcUp(x - 1.4, 52, .45)}${arcUp(x + 1.4, 52, .45)}</g>`).join(''),
  back: blob('#f2d07a', [[26, 32], [28, 22], [40, 18], [52, 22], [54, 32], [55, 52], [25, 52]], [40, 30], 6, 64, .5) + blob('#eef2f6', [[24, 30], [28, 18], [40, 14], [52, 18], [56, 30], [58, 54], [22, 54]], [40, 26], 4, 65, .55),
  hair: blob('#f2d07a', [[28, 32], [30, 25], [40, 22], [50, 25], [52, 32], [46, 28], [40, 29], [34, 28]], [40, 25], 3, 66, .5), hat: [[32, 20], [36, 17], [40, 15.5], [44, 17], [48, 20]].map(([x, y]) => tri('#f2c94e', [x - 1.8, y + 2, 0], [x, y - 2.6, 1.5], [x + 1.8, y + 2, 0])).join(''), prop: '' }, m);
BOSS.muma = m => H({ skin: '#8fb07a', skirt: '#4f7a4f', top: '#5f8a5a', leg: '#8fb07a', shoe: '#4a3426', ex: [35, 45], eyeCol: '#2a2a1e',
  back: blob('#4f6a3a', [[22, 40], [24, 24], [34, 16], [46, 16], [56, 24], [58, 40], [60, 54], [52, 50], [28, 50], [20, 54]], [40, 30], 8, 67, .5),
  hair: [[28, 22], [36, 17], [46, 18], [53, 24], [24, 32], [56, 33]].map(([x, y], i) => oLeaf(['#3f7a4a', '#6a8a3a', '#8a6a3a'][i % 3], [40, 28], [x, y], 2.4)).join('') + blob('#c8433d', ell(50, 18, 4, 2.6, 0, 7, .2), [50, 17], 2, 68, .5) + `<circle cx="49" cy="17.4" r=".6" fill="#fff"/><circle cx="51.4" cy="18" r=".5" fill="#fff"/>` + oStrip('#f3ece0', [[50, 19], [50, 22]], .7),
  front: tri('#7a9a62', [39, 39, 0], [42, 39, 0], [40.4, 42, 1]),
  prop: oStrip('#6a4a34', [[60, 84], [61, 50], [58, 38], [62, 28]], .9) + oLeaf('#5e8a3c', [61.4, 30], [66, 27], 1.4) }, m);
BOSS.solomonar = m => H({ top: '#2f3a5a', pants: '#2f3a5a', shoe: '#1f1a1a', motif: fx(3, '#e8c46a', 34, 66, 6),
  beard: beardB('#d9d6dc', 14), noMouth: true, hair: blob('#d9d6dc', [[27.5, 36], [28, 28], [33, 26], [47, 26], [52, 28], [52.5, 36], [49, 30], [31, 30]], [40, 28], 2, 69, .5),
  hat: [[30, 22, 6], [38, 18, 7], [47, 20, 6.5], [54, 25, 4.5], [26, 26, 4.4]].map(([x, y, r], i) => blob('#8a8ea0', ell(x, y, r, r * .8, 0, 7, .2), [x - .5, y - .5], 3, 70 + i, .5)).join('') + `<polygon points="44,24 41,30 43.6,30 41.4,35 47,28 44.2,28 46,24" fill="#f2c94e"/>`,
  prop: blob('#7a2a2a', [[53, 38], [63, 38], [63, 48], [53, 48]], [58, 43], 2, 75, .5) + oStrip('#e8c46a', [[58, 38.4], [58, 47.6]], .4) + dia(58, 43, 1.4, '#e8c46a'), ph: [56, 46] }, m);
BOSS.statu = m => H({ top: '#c8433d', pants: '#3a3448', w: -3, motif: '', sh: 12, ey: 40, rx: 11, ry: 10,
  beard: blob('#f3ece0', [[30, 44], [36, 48], [40, 47], [44, 48], [50, 44], [52, 62], [48, 76], [44, 84], [40, 80], [36, 84], [32, 76], [28, 62]], [40, 58], 6, 76, .5), noMouth: true, my: 6,
  hat: blob('#c8433d', [[29, 34], [32, 24], [40, 12], [47, 6], [46, 18], [51, 34], [40, 32]], [41, 24], 5, 77, .5) + blob('#e8c46a', ell(47, 6, 1.8, 1.8, 0, 6, .2), [47, 5.6], 1, 78, .5),
  prop: oStrip('#8a6a48', [[54, 50], [58, 40]], .8) + blob('#7a7f88', [[54, 36], [64, 36], [64, 41], [54, 41]], [59, 38.5], 2, 79, .5), ph: [55, 48] }, m);
BOSS.ursitoare = m => H({ skirt: '#fbf6ee', top: '#fbf6ee', leg: SK.peau, shoe: '#e8c46a', motif: lozRow(27, 53, 75, 1, '#e8b84a', 3.7) + lozRow(32, 48, 56, 1, '#e8b84a', 4),
  behind: [[18, 0], [62, 1]].map(([x, i]) => `<g SH>${blob('#fbf6ee', [[x - 7, 76], [x - 6, 54], [x, 50], [x + 6, 54], [x + 7, 76]], [x, 60], 4, 80 + i, .5)}${blob(SK.peau, ell(x, 44, 6, 6, 0, 8, .2), [x - 1, 43], 3, 82 + i, .5)}${blob('#fbf6ee', [[x - 7, 44], [x - 5, 37], [x, 35], [x + 5, 37], [x + 7, 44], [x + 3, 40], [x - 3, 40]], [x, 38], 2, 84 + i, .5)}${arcUp(x - 2.4, 45, .6)}${arcUp(x + 2.4, 45, .6)}</g>`).join(''),
  back: blob('#fbf6ee', [[25, 34], [28, 22], [40, 17], [52, 22], [55, 34], [55, 50], [25, 50]], [40, 28], 6, 86, .5), hair: blob('#d9d6dc', [[29, 31], [31, 25], [40, 23], [49, 25], [51, 31], [40, 28.5]], [40, 26], 2, 87, .5) + lozRow(32, 48, 21.6, .8, '#e8b84a', 4),
  prop: oStrip('#b07a4a', [[57, 47], [60, 34]], .6) + blob('#e8c46a', ell(60, 32, 2.4, 3.4, 0, 7, .2), [59.6, 31.5], 1.5, 88, .5) + `<path d="M60,30 Q70,40 64,56" fill="none" stroke="#c8433d" stroke-width=".5"/>` }, m);
BOSS.valva = m => H({ skin: '#2a1e28', skirt: '#9a2a3a', top: '#9a2a3a', leg: '#2a1e28', shoe: '#2a1e28', motif: lozRow(27, 53, 75, 1, '#e8b84a', 3.7), eyeCol: '#f2c94e', cheeks: false, noMouth: m !== 'moqueur' && m !== 'touche',
  back: blob('#9a2a3a', [[22, 40], [25, 22], [40, 10], [55, 22], [58, 40], [58, 54], [22, 54]], [40, 26], 10, 89, .5), hand: '#2a1e28',
  hat: blob('#b8394a', [[24, 30], [28, 18], [40, 10], [52, 18], [56, 30], [52, 24], [40, 20], [28, 24]], [40, 18], 4, 90, .5),
  prop: oStrip('#3a3448', [[58, 46], [58, 52]], .3) + blob('#3a3448', [[55, 52], [61, 52], [62, 62], [54, 62]], [58, 57], 2, 91, .5) + blob('#f2c94e', ell(58, 57, 2.2, 3, 0, 6, .2), [58, 56.5], 1.5, 92, .5) + `<circle cx="58" cy="57" r="7" fill="#f2c94e" opacity=".22" BL1/>`, ph: [58, 46] }, m);

// --- animaux et créatures ---
function animalFace(m, ex, ey, my, col = '#2a1e18', k = 1) { return eyes(m, ex, ey, col, k) + (my ? mouth(m, ex.reduce((a, b) => a + b, 0) / ex.length, my, k) : '') + moodFx(m, ex[ex.length - 1] + 8, ey - 12); }
BOSS.cocos = m => {
  let s = shadow(40, 16);
  s += `<g SH>${[[36, 70], [44, 70]].map(([x, y]) => oStrip('#e8b84a', [[x, y], [x, 82]], .8) + [-1, 0, 1].map(j => oStrip('#e8b84a', [[x, 82], [x + j * 2.4, 84]], .4)).join('')).join('')}</g>`;
  s += `<g SH>${pleat('#3f8a7a', [26, 58], [[24, 52], [12, 30], [8, 40], [6, 52], [10, 62], [18, 66], [26, 66]], 4)}${pleat('#2f6a6a', [26, 58], [[16, 38], [10, 46], [12, 56]], 2)}</g>`;
  s += `<g SH>${blob('#d9643a', [[24, 58], [30, 48], [42, 44], [52, 50], [54, 62], [48, 72], [34, 74], [26, 68]], [38, 56], 9, 93, .5)}${blob('#e8b84a', [[42, 56], [50, 54], [52, 64], [46, 70], [40, 66]], [46, 61], 3, 94, .5)}${pleat('#b8452f', [34, 56], [[30, 54], [24, 62], [30, 68], [38, 66]], 2)}</g>`;
  if (m === 'vaincu') s += whiteFlag(60, 66); else s += `<g SH>${oStrip('#c9a06a', [[50, 58], [58, 66]], .4)}${blob('#c9a06a', [[54, 64], [62, 64], [64, 74], [52, 74]], [58, 69], 3, 95, .5)}${oStrip('#8a5a32', [[54, 65], [62, 65]], .6)}${[[56, 70], [60, 71]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#f2c94e"/>`).join('')}</g>`;
  s += '<!--H-->';
  s += `<g SH>${[[40, 22], [44, 19], [48, 22]].map(([x, y], i) => blob('#c8433d', ell(x, y, 2.6, 3.4, 0, 6, .2), [x, y - .4], 2, 96 + i, .5)).join('')}</g>`;
  s += `<g SH>${blob('#e0703a', [[34, 40], [35, 30], [42, 24], [50, 26], [54, 34], [52, 44], [46, 48], [38, 48]], [44, 32], 7, 99, .5)}</g>`;
  s += `<g SH>${tri('#f2c94e', [52, 33, 0], [60, 35.4, 0], [52, 36, 1.5])}${tri('#e8b84a', [52, 36, 1.5], [60, 35.4, 0], [52, 38, 0], .85)}${blob('#c8433d', ell(51, 41, 1.8, 3, 0, 6, .2), [51, 40.4], 1, 100, .5)}</g>`;
  s += animalFace(m, [46], 31, 0);
  return wrapO(s);
};
BOSS.capra = m => {
  const o = { skin: '#f3ece0', top: '#f6eee2', pants: '#e9e3d8', shoe: '#5a4a3a', hand: '#e9e3d8', motif: torso('#c8433d', [[28, 50], [52, 50], [53, 62], [27, 62]], 5) + lozRow(31, 49, 56, 1, '#f2c94e', 4.5), cheeks: true, ex: [34.5, 45.5],
    back: `${oStrip('#c9b89a', [[33, 26], [28, 16], [20, 14]], 1.4)}${oStrip('#c9b89a', [[47, 26], [52, 16], [60, 14]], 1.4)}${tri('#f3ece0', [28, 32, 0], [16, 30, 1], [27, 36, 0])}${tri('#e6dccb', [52, 32, 0], [64, 30, 1], [53, 36, 0], .85)}`,
    beard: blob('#f3ece0', [[37, 44], [43, 44], [41, 52], [39, 52]], [40, 47], 1.5, 101, .5) + blob('#e9b0a0', ell(40, 41, 2.4, 1.4, 0, 6, .2), [40, 40.6], 1, 102, .5), my: 9,
    prop: oStrip('#e8b84a', [[38, 50], [42, 50]], .4) + blob('#e8b84a', ell(40, 52.4, 1.8, 2, 0, 6, .2), [40, 52], 1, 103, .5) + oStrip('#5e8a3c', [[57, 47], [59, 38]], .4) + [[59, 37], [61, 39], [57.6, 39]].map(([x, y]) => dia(x, y, 1.2, '#f2c94e')).join('') };
  return H(o, m);
};
BOSS.lupul = m => {
  const o = { skin: '#8a8a96', top: '#6a6a78', pants: '#4a4a56', shoe: '#3a3a44', hand: '#6a6a78', cheeks: false, ex: [34.5, 45.5], eyeCol: '#2a1e18', noMouth: true,
    motif: blob('#d9d6dc', ell(40, 60, 7, 8, 0, 8, .2), [40, 58], 2, 104, .5),
    back: `${tri('#8a8a96', [28, 30, 0], [26, 14, 2], [36, 24, 0])}${tri('#d9a8a8', [29, 26, 0], [28, 18, 1], [33, 24, 0], .95)}${tri('#8a8a96', [52, 30, 0], [54, 14, 2], [44, 24, 0], .85)}${tri('#d9a8a8', [51, 26, 0], [52, 18, 1], [47, 24, 0], .8)}`,
    beard: blob('#d9d6dc', [[32, 38], [40, 36], [48, 38], [47, 45], [40, 48], [33, 45]], [40, 41], 3, 105, .5) + blob('#2a1e18', ell(40, 39, 2, 1.4, 0, 6, .2), [40, 38.6], 1, 106, .5) + `<path d="M36,44 Q40,46.4 44,44" fill="none" stroke="#2a1e18" stroke-width=".6"/>` + tri('#fffdf8', [37, 44.2, 0], [38.2, 44.6, 0], [37.6, 46, 0]) + tri('#fffdf8', [43, 44.2, 0], [41.8, 44.6, 0], [42.4, 46, 0]),
    hat: '', front: `<g SH>${blob('#c8433d', [[30, 48], [50, 48], [48, 52], [32, 52]], [40, 50], 2, 107, .5)}${tri('#c8433d', [44, 50, 0], [48, 58, 1], [42, 56, 0])}</g>`,
    prop: oStrip('#c9a06a', [[57, 46], [57, 36]], .5) + `<circle cx="57" cy="34" r="2.2" fill="none" stroke="#c9a06a" stroke-width="1"/>` + oStrip('#c9a06a', [[57, 40], [59.4, 40]], .4) };
  return H(o, m);
};
BOSS.balaur = m => {
  const V = '#8a6ab8', V2 = '#6a4a98', VB = '#d9c8ea';
  let s = shadow(40, 22);
  s += `<g SH>${taper(V2, [[50, 76], [62, 80], [72, 76], [74, 68]], [4, 3.2, 2, .8])}${tri('#e8c46a', [74, 68, 0], [71, 63, 1.5], [77, 64, 0])}</g>`;
  s += `<g SH>${[[33, 72], [47, 72]].map(([x, y]) => blob(V2, ell(x, y + 4, 5, 6, 0, 7, .2), [x, y + 3], 3, x, .5) + [-1, 0, 1].map(j => tri('#fffdf8', [x + j * 1.6 - .6, 83, 0], [x + j * 1.6 + .6, 83, 0], [x + j * 1.6, 85, 0])).join('')).join('')}</g>`;
  s += `<g SH>${blob(V, [[26, 56], [34, 48], [46, 48], [54, 56], [54, 72], [26, 72]], [40, 58], 8, 108, .5)}${blob(VB, [[33, 56], [47, 56], [47, 72], [33, 72]], [40, 63], 2, 109, .5)}${pleat(V2, [28, 54], [[22, 52], [10, 44], [12, 56], [20, 60]], 3)}${pleat(V2, [52, 54], [[58, 52], [70, 44], [68, 56], [60, 60]], 3)}</g>`;
  if (m === 'vaincu') s += whiteFlag(64, 70);
  s += '<!--H-->';
  [[-1, 22, 30], [0, 40, 22], [1, 58, 30]].forEach(([d, hx, hy], i) => {
    s += `<g SH>${taper(V, [[40 + d * 6, 52], [40 + d * 12, 44], [hx, hy + 6]], [4.4, 3.8, 3.4])}${tri('#e8c46a', [hx - 3, hy - 4, 0], [hx - 5, hy - 11, 2], [hx - 1, hy - 5, 0])}${tri('#e8c46a', [hx + 3, hy - 4, 0], [hx + 5, hy - 11, 2], [hx + 1, hy - 5, 0], .85)}${blob(V, ell(hx, hy, 6.4, 5.6, 0, 8, .2), [hx - .6, hy - .8], 4, 110 + i, .5)}${blob(VB, ell(hx, hy + 3, 3.6, 2.2, 0, 6, .2), [hx, hy + 2.6], 1.5, 113 + i, .5)}</g>`;
    s += eyes(m, [hx - 2.4, hx + 2.4], hy - 1, '#2a1e18', .6) + mouth(m, hx, hy + 3, .6);
  });
  s += moodFx(m, 64, 16);
  return wrapO(s);
};
const BOSS_ALL = { spiridus: m => spiridus(m), cocos: BOSS.cocos, zmeu: m => zmeuAilesM(m), pacala: BOSS.pacala, tandala: BOSS.tandala, sanziana: BOSS.sanziana, dochia: m => dochia(m), baci: BOSS.baci, ursul: m => ursulDeboutM(m), capra: BOSS.capra,
  lupul: BOSS.lupul, mosene: BOSS.mosene, praslea: BOSS.praslea, baba: BOSS.baba, setila: BOSS.setila, gerila: BOSS.gerila, balaur: BOSS.balaur, capcaun: BOSS.capcaun, ielele: BOSS.ielele, muma: BOSS.muma, solomonar: BOSS.solomonar, statu: BOSS.statu, ursitoare: BOSS.ursitoare, valva: BOSS.valva };
const BOSS_NAMES_FR = { spiridus: 'Spiridușul', cocos: 'Cocoșul cu punguța', zmeu: 'Zmeul', pacala: 'Păcală', tandala: 'Tândală', sanziana: 'Sânziana', dochia: 'Baba Dochia', baci: 'Baciul', ursul: 'Ursul', capra: 'Capra', lupul: 'Lupul', mosene: 'Moș Ene', praslea: 'Prâslea', baba: 'Baba', setila: 'Setilă', gerila: 'Gerilă', balaur: 'Balaurul', capcaun: 'Căpcăunul', ielele: 'Ielele', muma: 'Muma Pădurii', solomonar: 'Solomonarul', statu: 'Statu-Palmă', ursitoare: 'Ursitoarele', valva: 'Vâlva' };

// Zmeul et Ursul avec humeurs : on ajoute regard, effets et drapeau
function zmeuAilesM(m) {
  let svg = zmeuAiles();
  const extra = (m === 'vaincu' ? whiteFlag(66, 70) : '') + (m !== 'defi' ? blob('#4f9a5a', ell(54, 25, 3, 2.8, 0, 6, .2), [54, 24.6], 1, 120, .5) + eyes(m, [54], 25, '#2a1e18') : '') + (m === 'moqueur' ? `<path d="M60,33 Q65,37 70,32" fill="#7a2a2a"/>` : '') + moodFx(m, 62, 14);
  return svg.replace(/<\/g><\/svg>$/, extra.replace(/SH/g, '') + '</g></svg>');
}
function ursulDeboutM(m) {
  let svg = ursulDebout();
  let extra = '';
  if (m !== 'defi') extra += blob('#7a5236', ell(40, 27, 8, 3.2, 0, 7, .2), [40, 26.6], 1, 121, .5) + eyes(m, [35, 45], 27, '#1e1612', .8);
  if (m === 'vaincu') extra += whiteFlag(68, 70);
  extra += moodFx(m, 54, 16);
  return svg.replace(/<\/g><\/svg>$/, extra.replace(/SH/g, '') + '</g></svg>');
}
function withMood(svg, m, fx = [56, 27], flag = [64, 68]) {
  const extra = (m === 'vaincu' ? whiteFlag(flag[0], flag[1]) : '') + moodFx(m, fx[0], fx[1]);
  return svg.replace(/<\/g><\/svg>$/, extra.replace(/SH/g, '') + '</g></svg>');
}
BOSS_ALL.spiridus = m => withMood(spiridus(m), m);
BOSS_ALL.dochia = m => withMood(dochia(m), m, [56, 27], [66, 68]);
const ALLY_ALL = { bunica, nanas, cumatra, andrei, nicu, lilia };
const allyM = (id, m) => withMood(ALLY_ALL[id](m), m, [56, 27]);
