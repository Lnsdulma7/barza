/* Tour 2 des personnages origami : cous (têtes rattachées), 3 Zmeul, 3 Ursul, 2 Vulpița. Dépend de lib.js et persos.js. */
// tête rattachée : un cou de la couleur de la tête passe sous le menton et entre dans le buste


// bande effilée : largeur variable le long d'un tracé, pli central en relief
function taper(c, pts, ws, k = 1) {
  let s = ''; const L = [], R = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = ws[i];
    L.push([pts[i][0] + nx * w, pts[i][1] + ny * w, 0]); R.push([pts[i][0] - nx * w, pts[i][1] - ny * w, 0]);
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const A = [...pts[i], ws[i] * .8], B = [...pts[i + 1], ws[i + 1] * .8];
    s += tri(c, L[i], A, B, k) + tri(c, L[i], B, L[i + 1], k) + tri(c, R[i], A, B, k) + tri(c, R[i], B, R[i + 1], k);
  }
  return s;
}
// éventail plissé (ailes) : triangles alternés depuis l'attache
function pleat(c, apex, pts, h = 4) { let s = ''; for (let i = 0; i < pts.length - 1; i++) s += tri(c, [...apex, h], [...pts[i], 0], [...pts[i + 1], 0], i % 2 ? .82 : 1.06); return s; }
function spiral(cx, cy, r0, r1, t0, t1, n) { const o = []; for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, r = r0 + (r1 - r0) * i / n; o.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } return o; }
function eyeD(x, y, k = 1, col = '#2a1e18', angry = true, side = 1) {
  return blob(col, ell(x, y, 1.5 * k, 1.9 * k, 0, 6, .3), [x, y - .3], 1, 7, .5) + `<polygon points="${P([[x - .6 * k, y - 1 * k], [x + .2 * k, y - 1.2 * k], [x - .3 * k, y - .2 * k]])}" fill="#fffdf8"/>`
    + (angry ? `<polyline points="${x - 2.6 * k * side},${y - 3.6 * k} ${x + 2.4 * k * side},${y - 2.2 * k}" stroke="${col}" stroke-width="${1.1 * k}"/>` : '');
}
const ZG = '#4f9a5a', ZG2 = '#3f7f4a', ZB = '#e6d48a', ZH = '#efe3c4';

/* ---------- ZMEUL ---------- */
// Z1 : serpent ondulant (dragon des contes, sans ailes, crinière)
function zmeuSerpent() {
  let s = `<ellipse cx="40" cy="85" rx="24" ry="2.2" fill="#3a2418" opacity=".22" BL1/>`;
  const body = [[8, 76], [16, 80], [26, 78], [30, 70], [24, 62], [22, 54], [30, 47], [42, 50], [50, 58], [58, 56], [60, 46], [56, 38]];
  const ws = [.6, 1.6, 2.6, 3.4, 3.9, 4.2, 4.4, 4.5, 4.4, 4.2, 4, 3.8];
  // pattes
  s += `<g SH>${[[24, 66, 16, 72], [28, 52, 22, 46], [50, 60, 46, 68], [58, 52, 66, 56]].map(([x, y, x2, y2]) => oStrip(ZG2, [[x, y], [x2, y2]], 1.3) + [-1, 0, 1].map(j => tri('#fffdf8', [x2, y2, 0], [x2 + (x2 - x) * .25 + j * 1.2, y2 + (y2 - y) * .25 + j * .8, 0], [x2 + j * .6, y2 + .8, .5])).join('')).join('')}</g>`;
  // crête dorsale
  let crest = ''; for (let i = 2; i < body.length - 1; i++) { const a = body[i - 1], b = body[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l, p = body[i], w = ws[i]; crest += tri('#d9503a', [p[0] + nx * w - dx / l * 1.6, p[1] + ny * w - dy / l * 1.6, 0], [p[0] + nx * (w + 4), p[1] + ny * (w + 4), 1.5], [p[0] + nx * w + dx / l * 1.6, p[1] + ny * w + dy / l * 1.6, 0]); }
  s += `<g SH>${crest}${taper(ZG, body, ws)}${taper(ZB, body.slice(3), ws.slice(3).map(w => w * .38), 1.05)}</g>`;
  s += `<g SH>${tri('#d9503a', [8, 76, 0], [2, 70, 1], [4, 79, 0])}${tri('#d9503a', [8, 76, 0], [3, 84, 1], [6, 78, 0], .85)}</g>`;
  // tête : museau long, cornes, crinière, moustaches
  s += `<g SH>${pleat('#d9503a', [50, 34], [[44, 40], [40, 32], [42, 24], [48, 20], [54, 22]], 3)}</g>`;
  s += `<g SH>${tri(ZH, [52, 26, 0], [46, 12, 2], [56, 24, 0])}${tri(ZH, [56, 25, 0], [58, 10, 2], [60, 25, 0], .85)}</g>`;
  s += `<g SH>${blob(ZG, [[48, 30], [52, 24], [60, 22], [68, 26], [76, 30], [76, 34], [66, 36], [56, 40], [49, 37]], [58, 28], 6, 44, .4)}${blob(ZG2, [[56, 37], [66, 35], [75, 35], [70, 39], [58, 41]], [64, 38], 2, 45, .5)}</g>`;
  s += tri('#fffdf8', [68, 35.2, 0], [69.4, 35.2, 0], [68.7, 37, 0]) + tri('#fffdf8', [72, 35, 0], [73.4, 35, 0], [72.7, 36.6, 0]);
  s += `<circle cx="74" cy="29.5" r=".7" fill="#2a3a2a"/>` + eyeD(61, 28, 1, '#2a1e18');
  s += `<path d="M74,32 Q80,36 78,44" fill="none" stroke="${ZB}" stroke-width=".7"/><path d="M73,33 Q76,40 72,46" fill="none" stroke="${ZB}" stroke-width=".6"/>`;
  s += `<g SH>${blob('#e8b84a', ell(68, 54, 3.2, 3.2, 0, 7, .2), [67.5, 53.5], 2, 46, .5)}${oLeaf('#4f8a3c', [68, 51], [70.5, 48.6], 1)}</g>`;
  return wrapO(s);
}
// Z2 : dressé, grandes ailes plissées ouvertes, pomme d'or
function zmeuAiles() {
  let s = `<ellipse cx="40" cy="85" rx="20" ry="2.2" fill="#3a2418" opacity=".22" BL1/>`;
  s += `<g SH>${pleat(ZG2, [46, 46], [[52, 44], [62, 26], [76, 18], [74, 30], [78, 38], [70, 42], [72, 50], [60, 52]], 5)}</g>`;
  s += `<g SH>${taper(ZG2, [[46, 76], [56, 82], [66, 82], [72, 76], [70, 70]], [4, 3.4, 2.6, 1.6, .8])}${tri('#d9503a', [70, 70, 0], [66, 64, 1.5], [74, 66, 0])}</g>`;
  s += `<g SH>${blob(ZG2, ell(36, 74, 5, 6, -10, 7, .2), [35, 72], 3, 47, .5)}${blob(ZG2, ell(47, 74, 5, 6, 10, 7, .2), [46, 72], 3, 48, .5)}${[[33, 81], [49, 81]].map(([x, y]) => blob(ZG, ell(x, y, 4, 2, 0, 6, .2), [x, y - .5], 1.5, x, .5) + [-1, 0, 1].map(j => tri('#fffdf8', [x + j * 1.6 - .6, y + 1, 0], [x + j * 1.6 + .6, y + 1, 0], [x + j * 1.6 + 1.2 * Math.sign(x - 40), y + 2.6, 0])).join('')).join('')}</g>`;
  s += `<g SH>${blob(ZG, [[30, 52], [40, 46], [50, 50], [54, 62], [50, 76], [32, 76], [28, 64]], [40, 56], 8, 49, .45)}${blob(ZB, [[36, 52], [44, 50], [48, 62], [45, 74], [36, 74], [34, 62]], [40, 60], 3, 50, .55)}${[56, 61, 66, 71].map(y => `<line x1="35.5" y1="${y}" x2="46.5" y2="${y - .6}" stroke="#c9b06a" stroke-width=".5"/>`).join('')}</g>`;
  s += `<g SH>${pleat(ZG, [34, 46], [[28, 44], [18, 26], [4, 18], [6, 30], [2, 38], [10, 42], [8, 50], [20, 52]], 5)}${[[18, 26], [6, 30], [10, 42]].map(([x, y]) => `<line x1="34" y1="46" x2="${x}" y2="${y}" stroke="#fffdf8" stroke-opacity=".35" stroke-width=".4"/>`).join('')}</g>`;
  s += `<g SH>${oStrip(ZG, [[46, 54], [54, 60]], 1.8)}${blob('#e8b84a', ell(57, 61, 3.6, 3.6, 0, 7, .2), [56.4, 60.4], 2, 51, .5)}${oLeaf('#4f8a3c', [57, 57.4], [59.6, 54.8], 1)}</g>`;
  // cou attaché au buste puis tête de profil
  s += `<g SH>${taper(ZG, [[40, 50], [42, 42], [44, 36], [48, 31]], [5, 4.4, 4, 3.8])}${[[39, 46], [41, 40], [44, 34]].map(([x, y]) => tri('#d9503a', [x - 2, y, 0], [x - 6, y - 2, 1.5], [x - 2, y - 3, 0])).join('')}</g>`;
  s += `<g SH>${tri(ZH, [44, 24, 0], [36, 12, 2], [48, 22, 0])}${tri(ZH, [48, 22, 0], [46, 9, 2], [51, 22, 0], .85)}</g>`;
  s += `<g SH>${blob(ZG, [[40, 28], [44, 21], [52, 19], [60, 22], [70, 26], [71, 31], [62, 33], [52, 36], [42, 34]], [52, 25], 6, 52, .4)}${blob(ZG2, [[52, 34], [62, 32], [70, 32], [64, 36], [54, 38]], [60, 35], 2, 53, .5)}</g>`;
  s += tri('#fffdf8', [63, 32.4, 0], [64.4, 32.4, 0], [63.7, 34.2, 0]) + tri('#fffdf8', [67, 32, 0], [68.4, 32, 0], [67.7, 33.6, 0]) + `<circle cx="68.5" cy="26.5" r=".7" fill="#2a3a2a"/>` + eyeD(54, 25, 1);
  return wrapO(s);
}
// Z3 : accroupi en garde, ailes repliées en grue de papier, queue en crochet
function zmeuGarde() {
  let s = `<ellipse cx="40" cy="85" rx="26" ry="2.2" fill="#3a2418" opacity=".22" BL1/>`;
  s += `<g SH>${taper(ZG2, [[24, 70], [14, 70], [8, 62], [10, 54], [16, 52], [18, 57]], [4.2, 3.6, 3, 2.4, 1.6, .7])}${tri('#d9503a', [18, 57, 0], [21, 52, 1.5], [22, 59, 0])}</g>`;
  s += `<g SH>${tri(ZG2, [40, 60, 2], [34, 24, 0], [46, 58, 0])}${tri(ZG2, [40, 60, 2], [30, 30, 0], [34, 24, 0], .85)}</g>`;
  s += `<g SH>${[[26, 72], [50, 72]].map(([x, y]) => oStrip(ZG2, [[x, y], [x - 1, 82]], 2.6)).join('')}</g>`;
  s += `<g SH>${blob(ZG, [[18, 66], [26, 56], [40, 54], [54, 56], [60, 64], [56, 74], [24, 76]], [38, 60], 9, 54, .45)}${blob(ZB, [[28, 70], [52, 70], [54, 75], [26, 76]], [40, 72], 2, 55, .5)}</g>`;
  s += `<g SH>${[[32, 74], [56, 72]].map(([x, y]) => oStrip(ZG, [[x, y], [x + 1, 82]], 2.6)).join('')}${[[33, 83], [58, 83], [25, 83], [49, 83]].map(([x, y]) => [-1, 0, 1].map(j => tri('#fffdf8', [x + j * 1.6 - .6, y, 0], [x + j * 1.6 + .6, y, 0], [x + j * 1.6 + 1.4, y + 1.6, 0])).join('')).join('')}</g>`;
  s += `<g SH>${tri(ZG, [44, 58, 2], [36, 20, 0], [52, 56, 0], 1.05)}${tri(ZG, [44, 58, 2], [30, 26, 0], [36, 20, 0], .9)}<line x1="44" y1="58" x2="36" y2="20" stroke="#fffdf8" stroke-opacity=".4" stroke-width=".4"/></g>`;
  s += `<g SH>${taper(ZG, [[52, 60], [58, 54], [62, 50]], [5, 4.4, 4])}${[[53, 56], [57, 51]].map(([x, y]) => tri('#d9503a', [x - 1, y - 2, 0], [x - 3, y - 7, 1.5], [x + 2, y - 3, 0])).join('')}</g>`;
  s += `<g SH>${tri(ZH, [60, 44, 0], [56, 32, 2], [64, 43, 0])}${tri(ZH, [64, 43, 0], [66, 31, 2], [67, 44, 0], .85)}</g>`;
  s += `<g SH>${blob(ZG, [[56, 50], [60, 44], [68, 42], [74, 46], [79, 52], [78, 56], [70, 57], [62, 58]], [68, 48], 6, 56, .4)}${blob(ZG2, [[66, 57], [74, 56], [79, 56], [74, 60], [66, 60]], [72, 58], 2, 57, .5)}</g>`;
  s += tri('#fffdf8', [73, 56.4, 0], [74.4, 56.4, 0], [73.7, 58, 0]) + `<circle cx="77.2" cy="51" r=".7" fill="#2a3a2a"/>` + eyeD(68, 48, 1);
  s += `<g class="sm">${blob('#cfcac0', ell(79, 46, 1.6, 1.2, 0, 6, .2), [79, 45.6], 1, 58, .5)}${blob('#ddd8ce', ell(80.5, 42.5, 1.2, 1, 0, 6, .2), [80.5, 42.2], 1, 59, .5)}</g>`;
  return wrapO(s, '0 0 82 90');
}

/* ---------- URSUL (brun des Carpates, pas de nounours : museau long, bosse d'épaule, petits yeux, griffes) ---------- */
const UB = '#7a5236', UB2 = '#5e3e28', UB3 = '#9a6c46', UM = '#b48a62';
// U1 : à quatre pattes, de profil
function ursulMarche() {
  let s = `<ellipse cx="42" cy="84" rx="30" ry="2.4" fill="#3a2418" opacity=".22" BL1/>`;
  s += `<g SH>${[[22, 70, 20, 82], [50, 68, 52, 82]].map(([x, y, x2, y2]) => taper(UB2, [[x, y], [x2, y2]], [4.4, 3.4])).join('')}</g>`;
  s += `<g SH>${blob(UB, [[8, 62], [12, 50], [22, 42], [34, 36], [46, 40], [58, 46], [62, 56], [58, 70], [44, 72], [24, 74], [12, 72]], [32, 46], 11, 60, .45)}${blob(UB3, [[22, 44], [32, 38], [42, 40], [36, 46], [26, 48]], [32, 42], 3, 61, .5)}</g>`;
  s += `<g SH>${[[16, 70, 14, 82], [56, 66, 60, 82]].map(([x, y, x2, y2]) => taper(UB, [[x, y], [x2, y2]], [5, 3.8])).join('')}${[[12, 83.4], [58, 83.4], [18, 83.4], [50, 83.4]].map(([x, y]) => blob(UB2, ell(x + 1, y - .6, 4, 1.6, 0, 6, .2), [x + 1, y - 1], 1, x, .5) + [0, 1, 2].map(j => tri('#efe3c4', [x + 3 + j * .2, y - 1.4 + j * .9, 0], [x + 5.4, y - 1 + j * .9, 0], [x + 3 + j * .2, y - .4 + j * .9, 0])).join('')).join('')}</g>`;
  // tête basse, longue, attachée au garrot
  s += `<g SH>${blob(UB, [[54, 46], [62, 44], [70, 46], [76, 52], [80, 56], [78, 60], [70, 62], [60, 62], [54, 56]], [64, 50], 7, 62, .45)}${blob(UM, [[70, 53], [78, 54], [80, 57], [77, 60], [70, 60]], [75, 56], 2.5, 63, .5)}</g>`;
  s += `<g SH>${blob(UB2, ell(61, 44.5, 2.6, 2.4, 0, 6, .2), [61, 44], 1.5, 64, .5)}</g>`;
  s += blob('#1e1612', ell(79.4, 56.4, 1.4, 1.1, 0, 6, .2), [79.2, 56], 1, 65, .5) + eyeD(67.5, 51, .8, '#1e1612', true, -1);
  s += `<path d="M72,60.4 L76,60" stroke="#3a2418" stroke-width=".5"/>`;
  return wrapO(s, '0 0 84 90');
}
// U2 : debout, menaçant, griffes levées, gueule ouverte
function ursulDebout() {
  let s = `<ellipse cx="40" cy="85" rx="20" ry="2.4" fill="#3a2418" opacity=".22" BL1/>`;
  s += `<g SH>${taper(UB2, [[33, 66], [31, 80]], [6, 5])}${taper(UB2, [[47, 66], [49, 80]], [6, 5])}${[[30, 82], [50, 82]].map(([x, y]) => blob(UB2, ell(x, y, 5, 2.2, 0, 6, .2), [x, y - .5], 1.5, x, .5)).join('')}</g>`;
  s += `<g SH>${blob(UB, [[24, 52], [30, 40], [40, 36], [50, 40], [56, 52], [56, 66], [50, 74], [30, 74], [24, 66]], [40, 48], 11, 66, .45)}${blob(UB3, [[32, 44], [40, 41], [48, 44], [46, 54], [40, 58], [34, 54]], [40, 48], 3, 67, .5)}</g>`;
  s += `<g SH>${taper(UB, [[28, 46], [20, 36], [16, 26]], [5, 4.2, 3.6])}${taper(UB, [[52, 46], [60, 36], [64, 26]], [5, 4.2, 3.6])}${[[16, 24, -1], [64, 24, 1]].map(([x, y, d]) => blob(UB2, ell(x, y, 4, 3.4, 0, 6, .2), [x, y], 1.5, x, .5) + [-1.6, 0, 1.6].map(j => tri('#efe3c4', [x + j - .5, y - 2.6, 0], [x + j + .5, y - 2.6, 0], [x + j + d * .8, y - 6, 0])).join('')).join('')}</g>`;
  // tête : vue de trois quarts, museau qui avance, petites oreilles rondes
  s += `<g SH>${blob(UB, ell(31, 22, 3, 2.8, 0, 6, .2), [31, 21.6], 2, 68, .5)}${blob(UB, ell(49, 22, 3, 2.8, 0, 6, .2), [49, 21.6], 2, 69, .5)}${oStrip(UB, [[40, 34], [40, 40]], 5)}${blob(UB, [[29, 30], [32, 23], [40, 20], [48, 23], [51, 30], [48, 36], [40, 38], [32, 36]], [40, 26], 7, 70, .45)}</g>`;
  s += `<g SH>${blob(UM, [[34, 32], [40, 29], [46, 32], [46, 38], [40, 41], [34, 38]], [40, 33], 4, 71, .5)}</g>`;
  s += blob('#1e1612', ell(40, 31.4, 2, 1.4, 0, 6, .2), [40, 31], 1, 72, .5);
  s += `<path d="M36,35.4 Q40,41 44,35.4 Q40,37 36,35.4Z" fill="#5a1e1e"/>` + tri('#fffdf8', [36.6, 35.6, 0], [37.8, 35.9, 0], [37.2, 37.2, 0]) + tri('#fffdf8', [43.4, 35.6, 0], [42.2, 35.9, 0], [42.8, 37.2, 0]);
  s += eyeD(35, 27, .75, '#1e1612', true, 1) + eyeD(45, 27, .75, '#1e1612', true, -1);
  return wrapO(s);
}
// U3 : assis de profil, poisson dans la gueule
function ursulPecheur() {
  let s = `<ellipse cx="40" cy="85" rx="24" ry="2.4" fill="#3a2418" opacity=".22" BL1/>`;
  s += `<g SH>${blob(UB2, ell(30, 78, 12, 6, 0, 8, .2), [30, 76], 4, 73, .5)}</g>`;
  s += `<g SH>${blob(UB, [[14, 74], [16, 58], [24, 46], [36, 40], [46, 42], [52, 50], [52, 64], [48, 76], [30, 80]], [32, 54], 12, 74, .45)}${blob(UB3, [[26, 46], [36, 42], [42, 44], [34, 50]], [34, 45], 2.5, 75, .5)}</g>`;
  s += `<g SH>${taper(UB, [[46, 58], [50, 70], [52, 80]], [5, 4.4, 4])}${blob(UB2, ell(55, 82, 5, 2.2, 0, 6, .2), [55, 81.5], 1.5, 76, .5)}${[0, 1, 2].map(j => tri('#efe3c4', [58 + j * .3, 80.8 + j * .8, 0], [61, 81.2 + j * .8, 0], [58 + j * .3, 81.6 + j * .8, 0])).join('')}</g>`;
  s += `<g SH>${blob(UB, ell(43, 34, 2.8, 2.6, 0, 6, .2), [43, 33.6], 1.5, 77, .5)}${taper(UB, [[42, 46], [46, 40]], [6, 5])}${blob(UB, [[40, 38], [46, 33], [54, 33], [62, 37], [68, 41], [67, 45], [58, 47], [48, 47], [42, 44]], [52, 38], 7, 78, .45)}${blob(UM, [[60, 40], [67, 41.5], [68, 45], [62, 46.5]], [64, 43], 2, 79, .5)}</g>`;
  s += blob('#1e1612', ell(67.6, 42, 1.2, 1, 0, 6, .2), [67.4, 41.7], 1, 80, .5) + eyeD(54, 37.5, .8, '#1e1612', false);
  // saumon tenu dans la gueule
  s += `<g SH>${blob('#e08a7a', [[56, 46], [62, 44.6], [70, 46], [74, 48], [70, 50], [62, 50.4], [56, 49]], [64, 47], 2.5, 81, .5)}${tri('#c8665a', [56, 47.5, 0], [50, 44, 1], [51, 51, 0])}${blob('#c9d6de', [[60, 47], [70, 47.4], [66, 49.4], [60, 49.2]], [64, 48.3], 1, 82, .5)}<circle cx="71.6" cy="47.4" r=".5" fill="#1e1612"/></g>`;
  return wrapO(s, '0 0 82 90');
}

/* ---------- VULPIȚA : queue géante enroulée ---------- */
function vulpBody(m) {
  let s = '';
  s += `<g SH>${legs('#3a2a22', '#2a1e18', 72, 82)}</g>`;
  s += `<g SH>${torso('#e0782f', [[30, 52], [50, 52], [52, 74], [28, 74]], 3)}${torso('#f6eee2', [[34, 56], [46, 56], [47, 74], [33, 74]], 4)}${lozRow(35, 45, 66, 1, '#c8433d', 3)}</g>`;
  s += `<g SH>${arm('#e0782f', [30, 55], [25, 65], '#3a2a22')}${arm('#e0782f', [50, 55], [55, 65], '#3a2a22')}</g>`;
  s += '<!--H-->';
  s += `<g SH>${tri('#e0782f', [26, 30, 0], [28, 14, 2], [36, 24, 0])}${tri('#f0a39c', [28, 26, 0], [28.6, 18, 1], [33, 24, 0], .95)}${tri('#e0782f', [54, 30, 0], [52, 14, 2], [44, 24, 0], .85)}${tri('#f0a39c', [52, 26, 0], [51.4, 18, 1], [47, 24, 0], .8)}</g>`;
  s += `<g SH>${blob('#e0782f', [[25, 34], [30, 25], [40, 22], [50, 25], [55, 34], [52, 42], [40, 47], [28, 42]], [40, 30], 9, 17, .5)}${blob('#f6eee2', [[29, 38], [36, 36], [40, 40], [44, 36], [51, 38], [46, 45], [40, 48], [34, 45]], [40, 42], 4, 18, .5)}</g>`;
  s += blob('#2a1e18', ell(40, 41, 1.8, 1.3, 0, 6, .2), [40, 40.6], 1, 19, .5);
  s += eyes(m, [34, 46], 34, '#2a1e18') + mouth(m, 40, 43.4);
  return s;
}
function tailW(n, wmax, tip) { const o = []; for (let i = 0; i <= n; i++) { const t = i / n; o.push(Math.max(.6, wmax * Math.sin(Math.PI * Math.min(1, t * 1.15 + .08)) * (tip ? 1 : 1))); } return o; }
// V1 : queue dressée derrière elle, qui s'enroule en grande spirale au-dessus de la tête
function vulpitaSpirale(m = 'content') {
  let s = `<ellipse cx="44" cy="85" rx="20" ry="2.2" fill="#3a2418" opacity=".22" BL1/>`;
  const p1 = [[48, 72], [60, 70], [70, 58], [77, 40]];
  const p2 = spiral(58, 28, 19, 3.5, 0, -Math.PI * 1.8, 20).slice(1);
  const pts = [...p1, ...p2.map(p => [p[0], p[1]])];
  // remplace le début de la spirale par une transition douce
  const ws = pts.map((_, i) => { const t = i / (pts.length - 1); return Math.max(.8, 8.5 * Math.sin(Math.PI * (t * .85 + .12))); });
  s += `<g SH>${taper('#e0782f', pts, ws)}</g>`;
  const k = pts.length; s += `<g SH>${taper('#f6eee2', pts.slice(k - 6), ws.slice(k - 6).map((w, i) => w * (.95 - i * .02)))}</g>`;
  s += vulpBody(m);
  return wrapO(s, '0 0 86 90');
}
// V2 : queue gigantesque qui passe devant et s'enroule autour d'elle, la pointe blanche remonte près du visage
function vulpitaEcharpe(m = 'content') {
  let s = `<ellipse cx="40" cy="85" rx="26" ry="2.4" fill="#3a2418" opacity=".22" BL1/>`;
  // partie arrière (derrière le corps)
  const back = [[46, 72], [58, 66], [66, 54], [64, 44], [56, 40]];
  s += `<g SH>${taper('#c9662a', back, [4, 7, 9, 8.5, 7])}</g>`;
  s += vulpBody(m);
  // partie avant : revient par le bas et entoure les pieds, pointe blanche qui remonte à gauche
  const front = [[66, 62], [68, 72], [60, 80], [44, 84], [28, 82], [16, 74], [14, 62], [20, 52], [26, 48]];
  const wf = [8, 9, 9, 8.5, 8, 7.5, 6.5, 5, 3];
  s += `<g SH>${taper('#e0782f', front, wf)}${taper('#f6eee2', front.slice(5), wf.slice(5).map(w => w * .96))}</g>`;
  return wrapO(s, '0 0 84 90');
}

// V3 : queue en boule derrière elle, presque une flamme (pointes qui montent, bout blanc)
function vulpitaFlamme(m = 'content') {
  let s = `<ellipse cx="42" cy="85" rx="22" ry="2.2" fill="#3a2418" opacity=".22" BL1/>`;
  const out = [[44, 74], [56, 76], [68, 70], [74, 58], [74, 44], [70, 32], [72, 20], [64, 28], [62, 14], [56, 24], [50, 12], [46, 26], [40, 30], [44, 44], [42, 60]];
  s += `<g SH>${blob('#c9662a', out, [60, 46], 16, 95, .55)}</g>`;
  s += `<g SH>${blob('#e0782f', [[48, 70], [60, 70], [68, 60], [70, 46], [66, 36], [60, 40], [56, 30], [50, 38], [48, 52]], [58, 52], 12, 96, .5)}</g>`;
  s += `<g SH>${blob('#f6eee2', [[66, 30], [72, 20], [64, 26], [62, 14], [56, 24], [50, 12], [48, 24], [54, 30], [60, 32]], [60, 24], 5, 97, .5)}${blob('#ec8f4a', [[52, 64], [62, 62], [66, 52], [60, 48], [54, 54]], [59, 56], 4, 98, .5)}</g>`;
  s += vulpBody(m);
  return wrapO(s, '0 0 84 90');
}
