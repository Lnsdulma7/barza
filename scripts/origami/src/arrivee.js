/* Décors des pages d'arrivée (Cap, Revanche, Série) en origami à facettes : remplacent les anciens PNG pixel art.
   Mêmes tailles et mêmes repères que les PNG (altitude 120×520, nuages-avant 120×700, arène 120×128, bûches 64×22). */
const ARR_SVG = (w, h, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inner}</svg>`;

// Dégradé par paliers : liste de [position 0-1, couleur].
function arrGrad(stops, t) {
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i][0]) { const [t0, c0] = stops[i - 1], [t1, c1] = stops[i]; return mix(c0, c1, (t - t0) / (t1 - t0 || 1)); }
  }
  return stops[stops.length - 1][1];
}
// Ciel : bandes de triangles, chacun un peu plus clair ou foncé (papier plié, pas de dégradé lisse).
function arrSky(w, h, stops, seed, cell = 24, y0 = 0, y1 = h) {
  const r = rng(seed); let s = '';
  const cols = Math.ceil(w / cell) + 1;
  for (let y = y0; y < y1; y += cell) {
    const yb = Math.min(y + cell, y1);
    for (let i = -1; i < cols; i++) {
      const x = i * cell - (Math.floor(y / cell) % 2) * cell / 2;
      const zc = () => r() * 2.4;
      const c1 = arrGrad(stops, (y + cell * .3) / h), c2 = arrGrad(stops, (y + cell * .75) / h);
      s += tri(c1, [x, y, zc()], [x + cell, y, zc()], [x + cell / 2, yb + 1, zc()], .97 + r() * .06);
      s += tri(c2, [x + cell, y, zc()], [x + cell * 1.5, yb + 1, zc()], [x + cell / 2, yb + 1, zc()], .97 + r() * .06);
    }
  }
  return s;
}
// Étoile : petit losange plié.
const arrStar = (x, y, k, c = '#fff4c2') => tri(c, [x, y - 2 * k, 1], [x + .8 * k, y, 0], [x, y + 2 * k, 0], 1.1) + tri(c, [x, y - 2 * k, 1], [x - .8 * k, y, 0], [x, y + 2 * k, 0], .95)
  + tri(c, [x - 1.6 * k, y, 1], [x, y - .7 * k, 0], [x + 1.6 * k, y, 0], 1.05) + tri(c, [x - 1.6 * k, y, 1], [x, y + .7 * k, 0], [x + 1.6 * k, y, 0], .92);
// Nuage plié : bulles de papier superposées, base plate.
function arrCloud(cx, cy, w, c, seed, shadowC) {
  const r = rng(seed); let s = '';
  const n = 3 + Math.floor(w / 24);
  s += blob(shadowC, [[cx - w / 2, cy + 3], [cx + w / 2, cy + 3], [cx + w / 2 - 3, cy + 6], [cx - w / 2 + 3, cy + 6]], [cx, cy + 4.5], 1.2, seed + 1, .5);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), x = cx - w / 2 + w * (.1 + .8 * t), rad = w * (.16 + .12 * Math.sin(Math.PI * t)) * (.85 + r() * .3);
    s += blob(i % 2 ? mix(c, '#fffdf8', .5) : c, ell(x, cy - rad * .45 * Math.sin(Math.PI * t) + 2, rad, rad * .78, 0, 8, r()), [x - rad * .3, cy - rad * .9], 5, seed + 10 + i, .5);
  }
  return s;
}

function artAltitude() {
  const W = 120, H = 520, r = rng(41);
  const stops = [[0, '#0b0f2a'], [.17, '#1b2a66'], [.3, '#3a5c9e'], [.5, '#6f9bd0'], [.8, '#b9d6ee'], [1, '#f2dcb8']];
  let s = arrSky(W, H, stops, 7, 40);
  // Étoiles et lune dans la nuit du haut.
  for (let i = 0; i < 44; i++) s += arrStar(r() * W, 6 + r() * 120, .55 + r() * .6, i % 5 ? '#fff4c2' : '#ffffff');
  s += blob('#fff3d6', ell(22, 26, 9, 9, 0, 10), [19, 22], 5, 61, .5);
  // Mer de nuages dorés (niveau de l'arrivée).
  for (let i = 0; i < 5; i++) s += arrCloud(i * 28 - 2, 166 + (i % 2) * 6, 44, i % 3 ? '#f2a64a' : '#f7c06a', 300 + i, '#b9602c');
  for (let i = 0; i < 4; i++) s += arrCloud(i * 32 + 12, 178 + (i % 2) * 5, 48, i % 2 ? '#ea8e3e' : '#f4b45a', 340 + i, '#a8522a');
  // Nuages blancs d'altitude, à l'écart les uns des autres.
  for (const [x, y, w, sd] of [[30, 255, 40, 400], [94, 294, 44, 410], [50, 340, 50, 420], [12, 410, 36, 430], [100, 436, 46, 440]]) s += arrCloud(x, y, w, '#ffffff', sd, '#9fbadb');
  // Sol : collines et Chișinău de papier (cathédrale, immeubles).
  s += blob('#5d9a4a', [[-4, 520], [-4, 500], [30, 492], [66, 497], [124, 490], [124, 520]], [60, 506], 5, 91, .5);
  s += blob('#3f7a3a', [[-4, 520], [-4, 508], [40, 504], [84, 509], [124, 503], [124, 520]], [60, 514], 4, 92, .5);
  const bld = (x, y, w, h, c, sd) => blob(c, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], [x + w * .3, y + h * .3], 2, sd, .5);
  const base = 498;
  for (const [x, w, h, c] of [[2, 8, 16, '#6c7fa6'], [12, 7, 11, '#7e8fb2'], [78, 9, 20, '#6c7fa6'], [89, 8, 14, '#7e8fb2'], [104, 9, 22, '#6c7fa6'], [20, 6, 9, '#8a99ba']]) s += bld(x, base - h + 4, w, h, c, 500 + x);
  s += bld(44, base - 12, 20, 16, '#c9b78c', 530) + blob('#e8c24a', ell(54, base - 17, 6.5, 6.5, 0, 8), [52, base - 20], 4, 531, .5)
    + tri('#e8c24a', [53, base - 25, 2], [55, base - 25, 2], [54, base - 29, 4]) + bld(41, base - 6, 4, 10, '#b3a07a', 532) + bld(63, base - 6, 4, 10, '#b3a07a', 533);
  // Fenêtres allumées.
  for (const [x, y] of [[5, base - 8], [80, base - 14], [92, base - 7], [107, base - 16], [111, base - 8]]) s += `<rect x="${x}" y="${y}" width="1.6" height="1.6" fill="#ffd678"/>`;
  return ARR_SVG(W, H, s);
}

function artNuagesAvant() {
  const W = 120, H = 700; let s = '';
  for (const [x, y, w, sd] of [[8, 118, 44, 700], [102, 226, 56, 710], [34, 336, 78, 720], [100, 458, 54, 730], [18, 578, 62, 740]]) s += arrCloud(x, y, w, '#f4f8ff', sd, '#a6bde0');
  return ARR_SVG(W, H, s);
}

function artArene() {
  const W = 120, H = 128, r = rng(77);
  const stops = [[0, '#120b2e'], [.35, '#33205c'], [.62, '#7a3f78'], [.85, '#c46a70']];
  let s = arrSky(W, 96, [[0, '#120b2e'], [.45, '#33205c'], [.8, '#7a3f78'], [1, '#d07a72']], 9, 20);
  for (let i = 0; i < 26; i++) s += arrStar(r() * W, 4 + r() * 50, .45 + r() * .5, i % 4 ? '#fff4c2' : '#ffffff');
  s += blob('#fff3d6', ell(22, 18, 7, 7, 0, 10), [19, 15], 4, 61, .5);
  // Montagnes de papier : deux plans.
  s += tri('#3d2a5e', [-4, 96, 0], [34, 66, 6], [70, 96, 0]) + tri('#4a336e', [34, 66, 6], [70, 96, 0], [52, 96, 3])
    + tri('#35244f', [40, 96, 0], [84, 58, 8], [128, 96, 0]) + tri('#463163', [84, 58, 8], [128, 96, 0], [100, 96, 3]) + tri('#2d1f45', [84, 58, 8], [62, 96, 0], [40, 96, 0], .9);
  // Nuage violet.
  s += arrCloud(92, 28, 28, '#7d5aa0', 120, '#4a346f');
  // Mur de pierre : rangées de blocs, un peu décalées.
  s += `<rect x="0" y="94" width="120" height="40" fill="#4b3f5e"/>`;
  const rows = [[94, 100], [100, 106], [106, 112], [112, 118], [118, 128]];
  rows.forEach(([ya, yb], ri) => {
    const bw = 17; let x = -(ri % 2) * bw / 2;
    while (x < W) {
      const c = ['#6c6180', '#7a6e8e', '#5c5170', '#847898'][Math.floor(r() * 4)];
      s += tri(c, [x + .4, ya + .4, r() * 2], [x + bw - .4, ya + .4, r() * 2], [x + bw / 2, yb - .3, 0], 1.02) + tri(mix(c, '#2b1f30', .12), [x + bw / 2, yb - .3, 0], [x + bw - .4, ya + .4, 2], [x + bw - .4, yb - .3, 0], .98)
        + tri(mix(c, '#2b1f30', .06), [x + .4, ya + .4, 1], [x + bw / 2, yb - .3, 0], [x + .4, yb - .3, 0], 1);
      x += bw;
    }
  });
  s += `<rect x="0" y="93" width="120" height="1.6" fill="#a89cbc"/>`;
  // Deux poteaux de torche (les flammes sont animées par la page, à x=7 et x=113, y≈66).
  for (const x of [7, 113]) {
    s += blob('#8b5a34', [[x - 2.2, 72], [x + 2.2, 72], [x + 2.6, 96], [x - 2.6, 96]], [x - 1, 80], 2.4, 800 + x, .5);
    s += blob('#4a3a50', [[x - 4.4, 69], [x + 4.4, 69], [x + 3.2, 74], [x - 3.2, 74]], [x - 1, 71], 2.6, 810 + x, .5);
  }
  return ARR_SVG(W, H, s);
}

function artBuches() {
  const W = 64, H = 22, r = rng(5); let s = '';
  // Deux bûches croisées et une troisième devant, façon papier plié, bouts clairs.
  const log = (x1, y1, x2, y2, c, sd) => {
    const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy), nx = -dy / l * 3.4, ny = dx / l * 3.4;
    return blob(c, [[x1 + nx, y1 + ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny], [x1 - nx, y1 - ny]], [x1 + dx * .3 + nx * .4, y1 + dy * .3 + ny * .4], 3, sd, .5)
      + blob('#e0b784', ell(x2, y2, 2.2, 3.4, Math.atan2(dy, dx) * 180 / Math.PI + 90, 8), [x2 - .5, y2 - 1], 1, sd + 5, .5);
  };
  s += blob('#2a1209', [[6, 19], [58, 19], [54, 22], [10, 22]], [32, 21], 1, 1, .5).replace(/fill="[^"]+"/g, 'fill="#2a1209" opacity=".4"');
  s += log(6, 15, 56, 8, '#7a4a26', 10);
  s += log(8, 8, 54, 15, '#8f5a2e', 20);
  s += log(14, 17, 50, 17, '#6a3f20', 30);
  return ARR_SVG(W, H, s);
}
