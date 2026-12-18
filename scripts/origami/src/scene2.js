/* Feu de camp en origami à facettes, tour 2 : décor enrichi, 4 saisons x 4 moments, animé.
   Dépend de lib.js (tri, blob, oLeaf, oStrip, origami, mix, P, f1, ell, rng) et de scene.js (hill, house, sun, cloud, bird, star). */
const SEA = {
  printemps: { far: '#9fc3a6', mid: '#7fb06a', near: '#9fca6e', vine: '#5f9a4c', tree: ['#3f7a4a', '#58924f', '#6fa65a'], acc: ['#f3b6c4', '#fbe3ea'], snow: 0, ray: [11, 8] },
  ete:       { far: '#a8bf8a', mid: '#9db45c', near: '#c3c46a', vine: '#5e8a3c', tree: ['#2f6a3e', '#447f45', '#5b9350'], acc: ['#f2c13e', '#7a4a2a'], snow: 0, ray: [14, 12] },
  automne:   { far: '#b8a98c', mid: '#b98f4e', near: '#c9a560', vine: '#c2642f', tree: ['#b8452f', '#d9772f', '#e6a63c', '#8a8a3a'], acc: ['#d9772f', '#b8452f'], snow: 0, ray: [10, 7] },
  hiver:     { far: '#c3d2de', mid: '#dbe5ec', near: '#f1f4f5', vine: '#8a6a52', tree: ['#7f5a42'], acc: ['#ffffff', '#cfdde6'], snow: 1, ray: [8, 5] }
};
const SKY = {
  aube: ['#f2c2b4', '#f8e6c6'], jour: ['#bfdbe6', '#eaf1e4'], soir: ['#e7a27e', '#f4d2a6'], nuit: ['#262b55', '#454a78']
};
const GRADE = { aube: ['#f0a8a0', .16], jour: null, soir: ['#e48a48', .2], nuit: ['#252c68', .4] };

function poplar(x, y, h, c, seed) { return blob(c, ell(x, y - h / 2, h * .16, h / 2, 0, 8, .4), [x - .6, y - h * .55], 3, seed, .45) + oStrip('#7a5a3e', [[x, y + 1], [x, y - 1.5]], .6); }
function well(x, y, wood, roof) {
  return blob('#b9b3a8', ell(x, y, 5, 2.4, 0, 8, .2), [x, y - 1], 2, 21, .5) + oStrip(wood, [[x - 4, y - 1], [x - 4, y - 11]], .6) + oStrip(wood, [[x + 4, y - 1], [x + 4, y - 11]], .6)
    + tri(roof, [x - 6.5, y - 10, 0], [x, y - 15, 2], [x, y - 10, 1]) + tri(roof, [x, y - 10, 1], [x, y - 15, 2], [x + 6.5, y - 10, 0], .82);
}
function nest(x, y, occupied, snow) {
  let s = oStrip('#7a5a3e', [[x, y + 30], [x, y]], 1);
  s += blob('#8a6a48', ell(x, y - 1, 7, 2.6, 0, 9, .2), [x, y - 2], 2, 31, .5);
  if (snow) s += blob('#ffffff', ell(x, y - 3, 6.5, 1.4, 0, 7, .2), [x, y - 3.5], 1, 33, .5);
  if (occupied) s += blob('#f6eee2', ell(x - 1, y - 6, 3.4, 3, -10, 7, .2), [x - 1.5, y - 7], 3, 35, .5) + tri('#3e3850', [x - 4, y - 5, 0], [x + 1, y - 5.5, 1], [x - 1, y - 3.2, 0])
    + blob('#f6eee2', ell(x + 2, y - 10, 1.8, 1.8, 0, 6, .2), [x + 1.6, y - 10.4], 1.5, 36, .5) + tri('#ee8b5e', [x + 3.4, y - 10.6, 1], [x + 7.5, y - 9.6, 0], [x + 3.4, y - 9.4, 0]);
  return s;
}
function vines(x0, x1, y0, n, c, season) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const y = y0 + i * 4.2, sh = i * 3;
    if (season === 'hiver') { for (let x = x0 + sh; x < x1 - sh; x += 5) s += oStrip('#8a6a52', [[x, y + 1.2], [x, y - 2]], .35); continue; }
    s += oStrip(c, [[x0 + sh, y], [x1 - sh, y - 2]], 1.1);
    if (season === 'automne') for (let x = x0 + sh + 3; x < x1 - sh; x += 7) s += `<polygon points="${P([[x, y - 1], [x + 1.2, y + .4], [x, y + 1.8], [x - 1.2, y + .4]])}" fill="#6a3a6e"/>`;
  }
  return s;
}
function sunflower(x, y, r, stem, seed) {
  const rr = rng(seed); let s = oStrip('#5e8a3c', [[x + 1, y + stem], [x + .5, y + stem * .5], [x, y]], .9);
  s += oLeaf('#5e8a3c', [x + .8, y + stem * .55], [x + 6 + rr() * 2, y + stem * .45], 2.2) + oLeaf('#4f7a34', [x + .6, y + stem * .75], [x - 6 - rr() * 2, y + stem * .62], 2.2);
  const n = 11;
  for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI + rr() * .15; s += oLeaf(i % 2 ? '#f2c13e' : '#f5cf4e', [x + Math.cos(a) * r * .38, y + Math.sin(a) * r * .38], [x + Math.cos(a) * r, y + Math.sin(a) * r], r * .2); }
  s += blob('#6a3f24', ell(x, y, r * .42, r * .42, 0, 8, .3), [x - .3, y - .3], 2, seed, .45);
  return s;
}
function tulip(x, y, c, h) {
  return oStrip('#4f8a3c', [[x, y], [x, y - h]], .45) + oLeaf('#4f8a3c', [x, y - 1], [x + 3, y - h * .55], 1)
    + oLeaf(c, [x, y - h + .5], [x - 2, y - h - 4], 1.4) + oLeaf(c, [x, y - h + .5], [x + 2, y - h - 4], 1.4) + oLeaf(mix(c, '#ffffff', .15), [x, y - h + .5], [x, y - h - 4.6], 1.3);
}
function daisy(x, y, k) { let s = ''; for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * Math.PI; s += oLeaf('#fbf6ee', [x, y], [x + Math.cos(a) * 2.4 * k, y + Math.sin(a) * 1.6 * k], .7 * k); } return s + `<circle cx="${x}" cy="${y}" r="${.7 * k}" fill="#f2c13e"/>`; }
function pumpkin(x, y, r, seed) { return blob('#e07a2c', ell(x, y, r * 1.25, r, 0, 10, .1), [x - .5, y - .8], r * .8, seed, .45) + oStrip('#5e6a2c', [[x, y - r + .5], [x + 1, y - r - 2]], .5); }
function basket(x, y) {
  let s = blob('#9a6a3e', [[x - 7, y - 4], [x + 7, y - 4], [x + 5, y + 2], [x - 5, y + 2]], [x, y - 1], 2, 41, .5);
  [[-4, -6], [-1.5, -7.5], [1.5, -6.5], [4, -5.5], [-2.5, -4.6], [.5, -4.8], [3, -4.4]].forEach(([dx, dy], i) => s += `<polygon points="${P([[x + dx, y + dy - 1.4], [x + dx + 1.3, y + dy], [x + dx, y + dy + 1.4], [x + dx - 1.3, y + dy]])}" fill="${i % 2 ? '#5a2f62' : '#74407a'}"/>`);
  return s;
}
function fir(x, y, h) {
  let s = oStrip('#6a4a34', [[x, y], [x, y - 3]], .7);
  for (let i = 0; i < 3; i++) { const w = h * (.42 - i * .1), yb = y - 2 - i * h * .26, yt = yb - h * .38; s += tri('#3f6a52', [x - w, yb, 0], [x, yt, 2], [x, yb, 1]) + tri('#3f6a52', [x, yb, 1], [x, yt, 2], [x + w, yb, 0], .8) + tri('#ffffff', [x - w * .45, yt + (yb - yt) * .45, 0], [x, yt, 2], [x + w * .45, yt + (yb - yt) * .45, 0]); }
  return s;
}
function sled(x, y) { return oStrip('#b8452f', [[x - 8, y - 3], [x + 6, y - 3]], 1.3) + oStrip('#7a4a32', [[x - 9, y], [x + 7, y], [x + 9, y - 2]], .5) + oStrip('#7a4a32', [[x - 6, y], [x - 6, y - 2]], .4) + oStrip('#7a4a32', [[x + 4, y], [x + 4, y - 2]], .4); }
function snowcap(pts) { return blob('#ffffff', pts, [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length - .5], 1.5, 51, .5); }

function woodpile(x, y) {
  let s = oStrip('#6a4a34', [[x - 15, y], [x - 15, y - 15]], .7) + oStrip('#6a4a34', [[x + 15, y], [x + 15, y - 15]], .7);
  const rows = [[5, 0], [4, 1], [3, 2]];
  rows.forEach(([n, j]) => { for (let i = 0; i < n; i++) { const cx = x - (n - 1) * 3.2 + i * 6.4, cy = y - 2.8 - j * 5.4; s += blob('#9a6a45', ell(cx, cy, 3.1, 2.8, 0, 7, .2), [cx - .3, cy - .3], 1.5, 80 + i + j * 7, .5) + `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="1.5" fill="#d8b88a"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r=".6" fill="#b08a5e"/>`; } });
  s += blob('#ffffff', [[x - 17, y - 17], [x - 10, y - 21], [x, y - 22], [x + 10, y - 21], [x + 17, y - 17], [x + 9, y - 15.5], [x, y - 16.5], [x - 9, y - 15.5]], [x, y - 19], 2.5, 90, .5);
  s += tri('#b8693a', [x - 18, y - 16, 0], [x, y - 24, 2], [x + 18, y - 16, 0]);
  s += blob('#ffffff', [[x - 19, y - 16], [x - 8, y - 22], [x, y - 25.5], [x + 8, y - 22], [x + 19, y - 16], [x + 8, y - 18], [x, y - 20], [x - 8, y - 18]], [x, y - 21], 2, 91, .5);
  return s;
}
function treeFor(sn) {
  const C = SEA[sn], tr = '#8a5b3f';
  let s = `<g FILT>${oStrip(tr, [[30, 152], [33, 122], [38, 98]], 3.6)}${oStrip(tr, [[34, 118], [54, 100]], 2)}${oStrip(tr, [[33, 114], [16, 98]], 1.8)}${oStrip(tr, [[38, 100], [30, 82]], 1.4)}${oStrip(tr, [[38, 99], [50, 84]], 1.4)}`;
  if (sn === 'hiver') {
    s += oStrip(tr, [[54, 100], [64, 92]], 1) + oStrip(tr, [[16, 98], [8, 90]], .9) + oStrip(tr, [[30, 82], [24, 72]], .9) + oStrip(tr, [[50, 84], [56, 74]], .9) + oStrip(tr, [[44, 92], [44, 78]], .8) + oStrip(tr, [[24, 106], [14, 108]], .7);
    s += snowcap([[45, 99], [56, 97], [56, 99.5], [46, 101]]) + snowcap([[12, 96], [20, 96], [20, 98], [13, 98]]) + snowcap([[27, 81], [33, 81], [33, 83], [28, 83]]) + snowcap([[47, 83], [52, 82], [52, 84], [48, 85]]);
    return s + '</g>';
  }
  s += '</g><g FILT>';
  const T = C.tree;
  s += blob(T[0], ell(36, 76, 36, 25, -4, 12, .2), [30, 70], 12, 11, .5);
  s += blob(T[1], ell(60, 86, 17, 13, 10, 9, .3), [57, 82], 7, 4, .5) + blob(T[1], ell(12, 88, 16, 12, -8, 9, .1), [10, 84], 6, 7, .5);
  s += blob(T[2] || T[1], ell(40, 62, 20, 12, 0, 9, .1), [36, 58], 7, 13, .5);
  if (sn === 'automne') s += blob(T[3], ell(22, 70, 12, 9, -6, 8, .2), [20, 67], 5, 17, .5) + blob(T[2], ell(56, 72, 11, 8, 6, 8, .2), [54, 70], 5, 19, .5);
  if (sn === 'ete') s += blob(T[0], ell(26, 92, 13, 8, 0, 8, .2), [24, 90], 5, 23, .5);
  s += '</g>';
  if (sn === 'printemps') {
    const r = rng(77); let fl = '';
    for (let i = 0; i < 34; i++) { const a = r() * 2 * Math.PI, d = Math.sqrt(r()), x = 36 + Math.cos(a) * 34 * d, y = 76 + Math.sin(a) * 22 * d, k = .9 + r() * .8, c = r() < .6 ? C.acc[0] : C.acc[1]; fl += `<polygon points="${P([[x, y - k * 1.4], [x + k, y], [x, y + k * 1.4], [x - k, y]])}" fill="${c}"/>`; }
    s += fl;
    // mărțișor sur une branche
    s += oStrip('#ffffff', [[56, 96], [57, 104]], .35) + oStrip('#c8433d', [[57.6, 96], [58.6, 104]], .35) + `<polygon points="${P([[58, 104], [59.4, 105.6], [58, 107.2], [56.6, 105.6]])}" fill="#c8433d"/>`;
  }
  return s;
}

function particles(sn, moment, u) {
  const r = rng(99 + sn.length); let s = '';
  const N = { printemps: 16, ete: 6, automne: 30, hiver: 56 }[sn];
  for (let i = 0; i < N; i++) {
    const x = r() * 270 - 5, dur = sn === 'hiver' ? 9 + r() * 7 : 7 + r() * 6, del = -r() * dur, dx = (r() - .3) * 40, rot = (r() - .5) * 720;
    let shape;
    if (sn === 'hiver') { const k = 1.2 + r() * 1.6; shape = [0, 60, 120].map(a => `<polygon points="${P([[0, -k * 1.6], [k * .45, 0], [0, k * 1.6], [-k * .45, 0]])}" transform="rotate(${a})" fill="#ffffff"/>`).join(''); }
    else if (sn === 'automne') shape = oLeaf(['#d9772f', '#b8452f', '#e6a63c', '#8a8a3a'][i % 4], [0, -2.4], [0, 2.4], 1.4 + r() * .6);
    else if (sn === 'printemps') { const k = .9 + r() * .6; shape = `<polygon points="${P([[0, -k * 1.5], [k, 0], [0, k * 1.5], [-k, 0]])}" fill="${r() < .5 ? '#f3b6c4' : '#fbe3ea'}"/>`; }
    else shape = '';
    if (shape) s += `<g transform="translate(${f1(x)} -8)"><g class="opf" style="animation-duration:${f1(dur)}s;animation-delay:${f1(del)}s;--dx:${f1(dx)}px;--r:${f1(rot)}deg">${shape}</g></g>`;
  }
  if (sn === 'ete' && moment !== 'nuit') {
    // papillons
    [[150, 118, '#f2c13e'], [214, 126, '#f3b6c4'], [96, 132, '#fbf6ee']].forEach(([x, y, c], i) => s += `<g transform="translate(${x} ${y})"><g class="obf" style="animation-delay:${-i * 1.7}s"><g class="owg">${tri(c, [0, 0, 1], [-3, -2.6, 0], [-2.6, 1, 0])}${tri(c, [0, 0, 1], [3, -2.6, 0], [2.6, 1, 0], .85)}</g></g></g>`);
  }
  if (moment === 'nuit' && sn !== 'hiver') {
    for (let i = 0; i < 12; i++) { const x = 70 + r() * 180, y = 100 + r() * 50; s += `<circle class="off" cx="${f1(x)}" cy="${f1(y)}" r=".9" fill="#f8f0a0" style="animation-delay:${f1(-r() * 3)}s"/>`; }
  }
  return s;
}


function crescentPath(x1, y1, r1, x2, y2, r2) {
  const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const px = x1 + a * dx / d, py = y1 + a * dy / d, ox = -dy / d * h, oy = dx / d * h;
  const A = [px + ox, py + oy], B = [px - ox, py - oy];
  return `M${f1(A[0])},${f1(A[1])} A${r1},${r1} 0 1 1 ${f1(B[0])},${f1(B[1])} A${r2},${r2} 0 1 0 ${f1(A[0])},${f1(A[1])}Z`;
}
function bigMoon(u, astre) {
  const cx = 200, cy = 56, r = 26, path = crescentPath(cx, cy, r, cx + 5.24, cy - 3.02, 20);
  let s = `<circle class="ohalo" cx="${cx}" cy="${cy}" r="${r * 1.9}" fill="url(#${u}mh)"/>`;
  s += `<defs><radialGradient id="${u}mh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f6eac0" stop-opacity=".45"/><stop offset="1" stop-color="#f6eac0" stop-opacity="0"/></radialGradient><clipPath id="${u}mc"><path d="${path}"/></clipPath>`;
  if (astre === 'cartoon') {
    s += `<radialGradient id="${u}mf" cx=".3" cy=".3" r=".9"><stop offset="0" stop-color="#fffbe6"/><stop offset=".6" stop-color="#fbe9a8"/><stop offset="1" stop-color="#efcf72"/></radialGradient></defs>`;
    s += `<g class="obig"><path d="${path}" fill="url(#${u}mf)" stroke="#d9a94a" stroke-width="1.8" stroke-linejoin="round"/>`;
    s += `<g clip-path="url(#${u}mc)"><circle cx="${cx - 14}" cy="${cy + 6}" r="4" fill="#efd58a"/><circle cx="${cx - 8}" cy="${cy + 17}" r="2.6" fill="#efd58a"/><circle cx="${cx - 18}" cy="${cy - 8}" r="2" fill="#efd58a"/><path d="M${cx - 22},${cy - 4} Q${cx - 20},${cy - 18} ${cx - 8},${cy - 23}" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/></g></g>`;
    s += [[150, 56, 3], [176, 96, 2.2], [246, 104, 2.6]].map(([x, y, k]) => `<path d="M${x},${y - k * 1.8} Q${x + k * .25},${y - k * .25} ${x + k * 1.8},${y} Q${x + k * .25},${y + k * .25} ${x},${y + k * 1.8} Q${x - k * .25},${y + k * .25} ${x - k * 1.8},${y} Q${x - k * .25},${y - k * .25} ${x},${y - k * 1.8}Z" fill="#fff3c0" class="off"/>`).join('');
    return s;
  }
  s += `</defs><g class="obig"><g clip-path="url(#${u}mc)" filter="url(#${u}ds)">${blob('#f3ead2', ell(cx, cy, r + .5, r + .5, 0, 16, .1), [cx - 6, cy - 4], 14, 8, .55)}${blob('#e9dcbc', ell(cx - 12, cy + 8, 5, 4, 0, 7, .2), [cx - 12, cy + 7], 2, 4, .5)}${blob('#e9dcbc', ell(cx - 6, cy + 18, 3, 2.4, 0, 6, .2), [cx - 6, cy + 17.5], 1.5, 5, .5)}${blob('#e9dcbc', ell(cx - 19, cy - 6, 3, 2.6, 0, 6, .2), [cx - 19, cy - 6.5], 1.5, 6, .5)}</g><path d="${path}" fill="none" stroke="#fffdf8" stroke-opacity=".5" stroke-width=".6"/></g>`;
  return s;
}
function bigSun(u, cx, cy, r, col, sn, astre) {
  const n = { printemps: 14, ete: 18, automne: 12, hiver: 10 }[sn], len = { printemps: 14, ete: 20, automne: 12, hiver: 9 }[sn];
  let s = `<circle class="ohalo" cx="${cx}" cy="${cy}" r="${r * 2.1}" fill="url(#${u}sg)"/>`;
  if (astre === 'cartoon') {
    s += `<defs><radialGradient id="${u}sf" cx=".32" cy=".3" r=".85"><stop offset="0" stop-color="${mix(col, '#ffffff', .6)}"/><stop offset=".55" stop-color="${col}"/><stop offset="1" stop-color="${mix(col, '#e0702a', .45)}"/></radialGradient></defs>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${r * 1.45}" fill="${col}" opacity=".18"/><circle cx="${cx}" cy="${cy}" r="${r * 1.22}" fill="${col}" opacity=".22"/>`;
    let rays = '';
    for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, l = len * (i % 2 ? .6 : 1), r0 = r + 5; rays += `<line x1="${f1(cx + Math.cos(a) * r0)}" y1="${f1(cy + Math.sin(a) * r0)}" x2="${f1(cx + Math.cos(a) * (r0 + l))}" y2="${f1(cy + Math.sin(a) * (r0 + l))}" stroke="${mix(col, '#e0702a', .25)}" stroke-width="${i % 2 ? 3 : 4.4}" stroke-linecap="round"/>`; }
    s += `<g class="orays" style="transform-origin:${cx}px ${cy}px">${rays}</g>`;
    s += `<g class="obig"><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${u}sf)" stroke="${mix(col, '#c0501f', .5)}" stroke-width="1.8"/><path d="M${cx - r * .62},${cy - r * .2} Q${cx - r * .55},${cy - r * .6} ${cx - r * .2},${cy - r * .7}" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".7"/></g>`;
    return s;
  }
  let rays = '';
  for (let i = 0; i < n; i++) {
    const a = i / n * 2 * Math.PI, w = .1, l = len * (i % 2 ? .62 : 1), r0 = r + 2;
    const p1 = [cx + Math.cos(a - w) * r0, cy + Math.sin(a - w) * r0, 0], p2 = [cx + Math.cos(a + w) * r0, cy + Math.sin(a + w) * r0, 0];
    const t = [cx + Math.cos(a) * (r0 + l), cy + Math.sin(a) * (r0 + l), 0], m = [cx + Math.cos(a) * (r0 + 2), cy + Math.sin(a) * (r0 + 2), 2.5];
    rays += tri(col, p1, m, t) + tri(col, m, p2, t, .86);
  }
  s += `<g class="orays" style="transform-origin:${cx}px ${cy}px" filter="url(#${u}ds)">${rays}</g>`;
  s += `<g class="obig" filter="url(#${u}ds)">${blob(col, ell(cx, cy, r, r, 0, 16, .1), [cx - 5, cy - 5], 16, 41, .6)}${blob(mix(col, '#fff6d8', .3), ell(cx, cy, r * .55, r * .55, 0, 10, .3), [cx - 3, cy - 3], 8, 42, .5)}</g>`;
  return s;
}

function scene2(sn = 'printemps', moment = 'jour', flag = 'md', astre = 'std') {
  const C = SEA[sn], u = 'o' + sn.slice(0, 3) + moment + astre.slice(0, 2);
  const night = moment === 'nuit';
  let sky = SKY[moment];
  if (moment === 'jour' && sn === 'hiver') sky = ['#cbd9e2', '#eef1ee'];
  if (moment === 'jour' && sn === 'ete') sky = ['#a9d4ea', '#f0f2dc'];
  if (moment === 'jour' && sn === 'automne') sky = ['#cfd9d6', '#f3e6c8'];
  const FILT = `filter="url(#${u}ds)"`;
  const defs = `<defs>
<linearGradient id="${u}sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
<radialGradient id="${u}gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffc46a" stop-opacity=".9"/><stop offset=".55" stop-color="#ff9a4a" stop-opacity=".35"/><stop offset="1" stop-color="#ff8a3a" stop-opacity="0"/></radialGradient>
<radialGradient id="${u}sg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3c4" stop-opacity=".8"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
<filter id="${u}ds" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx=".6" dy="1.1" stdDeviation=".8" flood-color="#2a1a20" flood-opacity=".3"/></filter>
<filter id="${u}pp" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="4" result="n"/><feTurbulence type="fractalNoise" baseFrequency=".02 .7" numOctaves="2" seed="9" result="f"/><feBlend in="n" in2="f" mode="multiply" result="nf"/><feColorMatrix in="nf" type="saturate" values="0" result="g"/><feComponentTransfer in="g" result="g2"><feFuncR type="linear" slope=".2" intercept=".88"/><feFuncG type="linear" slope=".2" intercept=".88"/><feFuncB type="linear" slope=".2" intercept=".88"/></feComponentTransfer><feBlend in="SourceGraphic" in2="g2" mode="multiply" result="m"/><feComposite in="m" in2="SourceGraphic" operator="in"/></filter>
<mask id="${u}mo"><rect width="260" height="182" fill="#fff"/><circle cx="218" cy="52" r="9" fill="#000"/></mask>
</defs>`;
  const css = `<style>
.${u} .orays{animation:${u}r 50s linear infinite}
.${u} .obig{transform-box:fill-box;transform-origin:50% 50%;animation:${u}bg 4s ease-in-out infinite alternate}
.${u} .ohalo{animation:${u}g 3s ease-in-out infinite alternate}
.${u} .ocl1{animation:${u}c 24s ease-in-out infinite alternate}
.${u} .ocl2{animation:${u}c 32s ease-in-out infinite alternate-reverse}
.${u} .ocl3{animation:${u}c 40s ease-in-out infinite alternate}
.${u} .obd{animation:${u}b 22s linear infinite}
.${u} .obd2{animation:${u}b 30s linear infinite;animation-delay:-12s}
.${u} .owgb{transform-box:fill-box;transform-origin:50% 50%;animation:${u}w .5s ease-in-out infinite alternate}
.${u} .ofl{transform-box:fill-box;transform-origin:50% 100%;animation:${u}f .9s ease-in-out infinite alternate}
.${u} .ofl2{animation-duration:.7s;animation-delay:-.3s}
.${u} .ogl{animation:${u}g 1.6s ease-in-out infinite alternate}
.${u} .osm{transform-box:fill-box;transform-origin:50% 50%;animation:${u}s 4.5s linear infinite}
.${u} .ospk{animation:${u}k 2.4s linear infinite}
.${u} .opf{animation:${u}p 10s linear infinite}
.${u} .obf{animation:${u}bf 6s ease-in-out infinite alternate}
.${u} .owg{transform-box:fill-box;transform-origin:50% 50%;animation:${u}w .25s ease-in-out infinite alternate}
.${u} .off{animation:${u}ff 3s ease-in-out infinite alternate}
.${u} .owd{stroke-dasharray:60 200;animation:${u}wd 9s ease-in-out infinite}
.${u} .otr{transform-box:fill-box;transform-origin:50% 100%;animation:${u}t 5s ease-in-out infinite alternate}
.${u} .up{animation:${u}br 3.2s ease-in-out infinite}
.${u} .leg2{transform-box:view-box;transform-origin:44px 61px;animation:${u}lg 3.2s ease-in-out infinite}
.${u} .pan{transform-box:view-box;transform-origin:56px 47px;animation:${u}pn 2.4s ease-in-out infinite}
.${u} .tuft{transform-box:view-box;transform-origin:43px 21px;animation:${u}tf 3.2s ease-in-out infinite}
.${u} .fan{transform-box:view-box;transform-origin:29px 54px;animation:${u}fn 3.2s ease-in-out infinite}
@keyframes ${u}r{to{transform:rotate(360deg)}}
@keyframes ${u}bg{0%{transform:scale(1)}100%{transform:scale(1.035)}}
@keyframes ${u}c{to{transform:translateX(16px)}}
@keyframes ${u}b{0%{transform:translate(-40px,6px)}100%{transform:translate(310px,-8px)}}
@keyframes ${u}w{to{transform:scaleY(.4)}}
@keyframes ${u}f{0%{transform:scale(1,1) skewX(0)}100%{transform:scale(.93,1.1) skewX(-4deg)}}
@keyframes ${u}g{0%{opacity:.75}100%{opacity:1}}
@keyframes ${u}s{0%{transform:translate(0,0) scale(.5);opacity:0}15%{opacity:.7}100%{transform:translate(8px,-42px) scale(1.5);opacity:0}}
@keyframes ${u}k{0%{transform:translate(0,0);opacity:1}100%{transform:translate(4px,-30px);opacity:0}}
@keyframes ${u}p{0%{transform:translate(0,0) rotate(0)}100%{transform:translate(var(--dx),200px) rotate(var(--r))}}
@keyframes ${u}bf{0%{transform:translate(0,0)}33%{transform:translate(10px,-8px)}66%{transform:translate(-6px,-12px)}100%{transform:translate(14px,-2px)}}
@keyframes ${u}ff{0%{opacity:.1}100%{opacity:1}}
@keyframes ${u}wd{0%{stroke-dashoffset:60;opacity:0}20%{opacity:.8}60%{stroke-dashoffset:-200;opacity:0}100%{stroke-dashoffset:-200;opacity:0}}
@keyframes ${u}t{0%{transform:rotate(-1.5deg)}100%{transform:rotate(1.5deg)}}
@keyframes ${u}br{0%,100%{transform:translateY(0)}50%{transform:translateY(.6px)}}
@keyframes ${u}lg{0%,100%{transform:rotate(0)}50%{transform:rotate(-5deg)}}
@keyframes ${u}pn{0%,100%{transform:rotate(0)}50%{transform:rotate(7deg)}}
@keyframes ${u}tf{0%,100%{transform:rotate(0)}50%{transform:rotate(-6deg)}}
@keyframes ${u}fn{0%,100%{transform:rotate(0)}50%{transform:rotate(3deg)}}
@media(prefers-reduced-motion:reduce){.${u} *{animation:none!important}}
</style>`;
  let s = `<rect width="260" height="182" fill="url(#${u}sk)"/><polygon points="0,0 160,0 70,130 0,130" fill="#fffdf8" opacity=".09"/><polygon points="160,0 260,0 260,90" fill="#2b1f30" opacity=".04"/>`;
  // astre
  let moonL = '';
  if (night) {
    [[30, 46, 1.2], [70, 42, .9], [112, 52, 1], [150, 44, .8], [244, 40, 1.1], [160, 64, .8], [92, 66, .7], [176, 46, .9], [130, 70, .6], [60, 62, .7]].forEach(([x, y, k]) => s += star(x, y, k));
    if (astre === 'std') s += `<g mask="url(#${u}mo)">` + blob('#f3ead2', ell(212, 56, 10, 10, 0, 9, .2), [210, 54], 5, 8, .5) + '</g>';
    else moonL = bigMoon(u, astre);
  } else {
    const col = moment === 'jour' ? (sn === 'hiver' ? '#f5dc8a' : '#f4c95a') : moment === 'aube' ? '#f6b27a' : '#f2965a';
    if (astre === 'std') {
      const sp = moment === 'jour' ? [212, 56] : moment === 'aube' ? [228, 80] : [226, 78];
      s += `<circle cx="${sp[0]}" cy="${sp[1]}" r="${sn === 'ete' ? 34 : 26}" fill="url(#${u}sg)"/>`;
      s += sun(sp[0], sp[1], sn === 'ete' ? 12 : 10.5, col, C.ray[0], C.ray[1]);
    } else {
      const sp = moment === 'jour' ? [202, 60] : [212, 104];
      s += bigSun(u, sp[0], sp[1], moment === 'jour' ? 24 : 30, col, sn, astre);
    }
  }
  // nuages et oiseaux
  const cc = night ? '#8c8fb0' : moment === 'jour' ? '#fbf6ee' : '#fbe6d8';
  s += `<g class="ocl1">${cloud(70, 50, 1.15, 3).replace(/#fbf6ee/g, cc)}</g><g class="ocl2">${cloud(158, 44, .8, 6).replace(/#fbf6ee/g, cc)}</g><g class="ocl3">${cloud(120, 64, .6, 9).replace(/#fbf6ee/g, cc)}</g>`;
  if (!night) {
    if (sn === 'automne') s += `<g class="obd">${[[0, 0], [-7, -4], [-7, 4], [-14, -8], [-14, 8]].map(([dx, dy]) => `<g transform="translate(${dx} ${60 + dy})"><g class="owgb">${tri('#fbf6ee', [0, 0, 1], [-4, -2, 0], [-1, .6, 0])}${tri('#3e3850', [0, 0, 1], [4, -2.4, 0], [1, .6, 0], .85)}</g></g>`).join('')}</g>`;
    else s += `<g class="obd"><g transform="translate(0 60)"><g class="owgb">${bird(0, 0, 1)}</g></g><g transform="translate(10 55)"><g class="owgb">${bird(0, 0, .8)}</g></g></g><g class="obd2"><g transform="translate(0 72)"><g class="owgb">${bird(0, 0, .7)}</g></g></g>`;
    s += `<path class="owd" d="M70,96 C100,90 120,100 150,92 S200,86 230,94" fill="none" stroke="#ffffff" stroke-width=".8" stroke-linecap="round"/>`;
  }
  // collines lointaines + peupliers
  s += `<g ${FILT}>${hill(C.far, [[-4, 98], [30, 86], [62, 94], [98, 80], [140, 92], [178, 78], [214, 90], [264, 82]], 150, 2, 6)}</g>`;
  if (C.snow) s += '';
  const popC = sn === 'automne' ? '#d9a53c' : sn === 'hiver' ? '#9a8a7a' : '#5f8f5a';
  s += `<g ${FILT}>${[[100, 84, 16], [106, 86, 12], [168, 84, 14], [250, 86, 15]].map(([x, y, h], i) => poplar(x, y, h, popC, 60 + i)).join('')}</g>`;
  // village
  const W = night ? '#ffd27a' : '#7c9bb8';
  const roof = C.snow ? '#f4f6f6' : '#d08a4a';
  s += `<g ${FILT}>${house(176, 106, 15, 10, '#f4efe4', roof, W)}${house(196, 102, 12, 9, '#e6eef2', C.snow ? '#ffffff' : '#c9773f', W)}${house(214, 107, 14, 9, '#f4efe4', C.snow ? '#f0f4f6' : '#b8693a', W)}${well(236, 108, '#7a5a3e', C.snow ? '#ffffff' : '#b8693a')}</g>`;
  if (night || moment !== 'jour') s += [[181, 99], [200, 96], [219, 101]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${night ? 8 : 5}" fill="#ffd27a" opacity="${night ? .5 : .12}" style="mix-blend-mode:screen"/>`).join('');
  // colline médiane + vigne
  s += `<g ${FILT}>${hill(C.mid, [[-4, 120], [24, 110], [70, 118], [120, 106], [168, 114], [214, 104], [264, 112]], 170, 5, 7)}</g>`;
  s += `<g ${FILT}>${vines(150, 240, 115, 3, C.vine, sn)}</g>`;
  s += `<g ${FILT}>${nest(250, 96, sn === 'printemps' || sn === 'ete', C.snow)}</g>`;
  // sol proche + chemin
  s += `<g ${FILT}>${hill(C.near, [[-4, 142], [40, 136], [96, 142], [150, 135], [210, 141], [264, 134]], 182, 9, 5)}</g>`;
  { const pc = C.snow ? '#dfe6ea' : '#d9c19a'; s += `<polygon points="${P([[146, 156], [170, 150], [192, 142], [210, 134], [216, 135], [200, 146], [180, 156], [158, 162]])}" fill="${pc}"/><polygon points="${P([[146, 156], [170, 150], [192, 142], [210, 134], [200, 146], [180, 156]])}" fill="${mix(pc, '#fffdf8', .25)}"/>`; }
  s += blob(C.snow ? '#e4eaee' : '#d9c19a', ell(132, 154, 26, 5, 0, 8, .3), [130, 153], 1.5, 12, .5);
  // arbre (balance légère)
  s += `<g class="otr">${treeFor(sn).replace(/FILT/g, FILT)}</g>`;
  // accessoires de saison
  let pr = '';
  if (sn === 'printemps') {
    pr += [[176, 166, '#c8433d', 8], [184, 163, '#f2c13e', 9], [192, 168, '#e86a8a', 7], [232, 164, '#c8433d', 9], [240, 168, '#f2c13e', 7], [248, 162, '#e86a8a', 8], [8, 170, '#e86a8a', 7], [70, 168, '#f2c13e', 6]].map(([x, y, c, h]) => tulip(x, y, c, h)).join('');
    pr += [[100, 164], [112, 170], [206, 160], [222, 172], [56, 172], [156, 170], [24, 160]].map(([x, y]) => daisy(x, y, 1)).join('');
  } else if (sn === 'ete') {
    // champ de tournesols dense : 4 rangs, du fond (petits) au premier plan (grands)
    const rf = rng(808); let k = 0;
    [[114, 4, 8, 14, 184], [124, 5.5, 12, 14, 190], [138, 7.5, 18, 15, 196]].forEach(([y, r, st, step, x0]) => {
      for (let x = x0 + rf() * 4; x < 266; x += step + rf() * 3) pr += sunflower(f1(x), f1(y + rf() * 4), r * (.9 + rf() * .2), st, 81 + (k++));
    });
  } else if (sn === 'automne') {
    // tapis de feuilles mortes autour de l'arbre
    const rl = rng(515), LC = ['#d9772f', '#b8452f', '#e6a63c', '#8a8a3a', '#c9602f'];
    pr += [[12, 158, 9], [30, 156, 11], [50, 159, 8], [70, 161, 6]].map(([x, y, w], i) => blob(LC[i], ell(x, y, w, 2.6, 0, 8, .2), [x, y - 1], 2.5, 61 + i, .5)).join('');
    for (let i = 0; i < 150; i++) { const a = rl() * Math.PI * 2, d = Math.sqrt(rl()), x = 36 + Math.cos(a) * 48 * d, y = 158 + Math.sin(a) * 10 * d, ang = rl() * Math.PI * 2, l = 2 + rl() * 1.4; pr += oLeaf(LC[i % 5], [x, y], [x + Math.cos(ang) * l, y + Math.sin(ang) * l * .5], .9 + rl() * .4); }
    pr += pumpkin(184, 160, 4.5, 91) + pumpkin(194, 164, 3.4, 92) + pumpkin(232, 158, 5, 93) + basket(214, 166);
    pr += oStrip('#d9a53c', [[246, 166], [244, 146]], 1.5) + oStrip('#c9933a', [[250, 166], [251, 148]], 1.5) + oStrip('#e0b24a', [[254, 166], [258, 147]], 1.5);
  } else {
    // congères, tas de bois enneigé, 2 sapins seulement
    pr += woodpile(196, 162);
    pr += sled(168, 167);
    pr += [[150, 162], [156, 158], [163, 160]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.4" ry=".8" fill="#c9d6de"/>`).join('');
  }
  if (sn === 'hiver') s += [[30, 150, 40, 5], [100, 158, 26, 4], [226, 150, 36, 5], [160, 136, 30, 3], [60, 132, 34, 3]].map(([x, y, w, h], i) => blob('#ffffff', [[x - w, y + h * .6], [x - w * .55, y - h * .5], [x, y - h], [x + w * .6, y - h * .4], [x + w, y + h * .6]], [x, y], 2, 71 + i, .55)).join('');
  s += `<g ${FILT}>${pr}</g>`;
  // Barza
  const bz = '<g class="stork">' + origami('content', flag).replace('<svg ', `<svg x="46" y="78" width="76" height="76" `).replace(/<\/svg>$/, '<!--ACC--></svg>') + '</g>';
  let over = '';
  if (C.snow && false) over += '';
  const G2 = GRADE[moment];
  if (G2) over += `<rect width="260" height="182" fill="${G2[0]}" opacity="${G2[1]}" style="mix-blend-mode:multiply"/>`;
  // feu
  const glo = night ? 1 : moment === 'jour' ? .4 : .7;
  let fire = `<ellipse class="ogl" cx="132" cy="140" rx="${night ? 96 : 44}" ry="${night ? 62 : 28}" fill="url(#${u}gl)" opacity="${glo}" style="mix-blend-mode:screen"/>`;
  fire += [0, 1, 2].map(i => `<g transform="translate(${129 + i * 2} ${112 - i * 2})"><g class="osm" style="animation-delay:${-i * 1.5}s">${blob(night ? '#9a9ab4' : '#ece6dc', ell(0, 0, 5, 3.6, 0, 7, .2), [0, -.5], 2, 70 + i, .5)}</g></g>`).join('');
  fire += `<g ${FILT}>${[[116, 158], [118, 162], [148, 158], [146, 162]].map(([x, y]) => blob('#9a948a', ell(x, y - 4, 3, 2, 0, 6, .2), [x, y - 5], 1.5, x, .5)).join('')}`;
  fire += `${oStrip('#7a4a32', [[116, 155], [148, 147]], 2.6)}${oStrip('#8f5a3c', [[118, 146], [148, 155]], 2.6)}</g>`;
  fire += `<g ${FILT}><g class="ofl">${oLeaf('#d9503a', [132, 151], [132, 112], 8)}${oLeaf('#d9503a', [126, 151], [118, 126], 5)}${oLeaf('#d9503a', [138, 151], [147, 124], 5)}</g>`;
  fire += `<g class="ofl ofl2">${oLeaf('#f08a3c', [132, 151], [131, 120], 5.5)}${oLeaf('#f08a3c', [127, 151], [122, 132], 3.5)}${oLeaf('#f08a3c', [137, 151], [142, 131], 3.5)}</g>`;
  fire += `<g class="ofl">${oLeaf('#f6c94e', [132, 151], [132, 130], 3.2)}</g></g>`;
  fire += [[128, 110], [137, 108], [133, 112]].map(([x, y], i) => `<polygon class="ospk" style="animation-delay:${-i * .8}s" points="${P([[x, y - 1.4], [x + 1, y], [x, y + 1.4], [x - 1, y]])}" fill="#f6c94e"/>`).join('');
  // Nuit (v0.47) : éclairage renforcé. Lueur chaude du feu sur Barza et l'arbre, clair de lune froid sur le décor, halo de la lune.
  const nightGlow = night
    ? `<defs><radialGradient id="${u}ml" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#cfdcff" stop-opacity=".55"/><stop offset=".6" stop-color="#8fa6e8" stop-opacity=".2"/><stop offset="1" stop-color="#8fa6e8" stop-opacity="0"/></radialGradient></defs>`
      + `<ellipse cx="212" cy="56" rx="170" ry="130" fill="url(#${u}ml)" style="mix-blend-mode:screen"/>`
      + `<ellipse class="ogl" cx="112" cy="128" rx="70" ry="50" fill="url(#${u}gl)" opacity=".7" style="mix-blend-mode:screen"/>`
      + `<ellipse class="ogl" cx="84" cy="118" rx="44" ry="36" fill="url(#${u}gl)" opacity=".45" style="mix-blend-mode:screen"/>`
    : moment !== 'jour' ? `<ellipse class="ogl" cx="120" cy="134" rx="40" ry="26" fill="url(#${u}gl)" opacity=".25" style="mix-blend-mode:screen"/>` : '';
  return `<svg class="sc ${u}" viewBox="0 0 260 182" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs}${css}<g filter="url(#${u}pp)">${s}${bz}${over}${moonL}${fire}${nightGlow}${particles(sn, moment, u)}</g></svg>`;
}
