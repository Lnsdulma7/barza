/* Scène du feu de camp en origami à facettes (2A), décor épuré. Dépend de lib.js (tri, blob, oLeaf, oStrip, origami, mix, P, f1, ell, rng). */
function hill(c, ridge, bottom, seed, h = 7) {
  const r = rng(seed); let s = '';
  const R = ridge.map((p, i) => [p[0], p[1], i % 2 ? h : 0]);
  const B = ridge.map(p => [p[0], bottom, 0]);
  for (let i = 0; i < R.length - 1; i++) {
    const M = [(R[i][0] + R[i + 1][0]) / 2 + (r() - .5) * 6, (R[i][1] + R[i + 1][1]) / 2 + (bottom - (R[i][1] + R[i + 1][1]) / 2) * (.35 + r() * .2), h * (.3 + r() * .5)];
    s += tri(c, R[i], R[i + 1], M) + tri(c, R[i], M, B[i]) + tri(c, M, B[i + 1], B[i]) + tri(c, R[i + 1], B[i + 1], M);
  }
  return s + `<polyline points="${P(ridge)}" fill="none" stroke="#fffdf8" stroke-opacity=".45" stroke-width=".5" stroke-linejoin="round"/>`;
}
function house(x, y, w, hh, wall, roof, win = '#7c9bb8') {
  const rh = hh * .75, a = [x, y, 0], b = [x + w, y, 0], c = [x + w, y - hh, 0], d = [x, y - hh, 0];
  let s = tri(wall, a, b, c) + tri(wall, a, c, d);
  // toit plié : deux pans autour du faîte
  const L = [x - 2, y - hh + .5, 0], Rr = [x + w + 2, y - hh + .5, 0], T = [x + w / 2, y - hh - rh, 3], M = [x + w / 2, y - hh + .5, 1.5];
  s += tri(roof, L, T, M) + tri(roof, M, T, Rr, .85);
  s += `<rect x="${f1(x + w * .38)}" y="${f1(y - hh * .55)}" width="${f1(w * .24)}" height="${f1(hh * .55)}" fill="${mix(roof, '#2b1f30', .45)}"/>`;
  s += `<rect x="${f1(x + w * .1)}" y="${f1(y - hh * .78)}" width="${f1(w * .18)}" height="${f1(hh * .25)}" fill="${win}"/>`;
  s += `<rect x="${f1(x + w * .72)}" y="${f1(y - hh * .78)}" width="${f1(w * .18)}" height="${f1(hh * .25)}" fill="${win}"/>`;
  return s;
}
function sun(cx, cy, r, col, n, len) {
  let rays = '';
  for (let i = 0; i < n; i++) {
    const a = i / n * 2 * Math.PI, a1 = a - .09, a2 = a + .09;
    const p1 = [cx + Math.cos(a1) * (r + 3), cy + Math.sin(a1) * (r + 3), 0], p2 = [cx + Math.cos(a2) * (r + 3), cy + Math.sin(a2) * (r + 3), 0];
    const t = [cx + Math.cos(a) * (r + 3 + len * (i % 2 ? .65 : 1)), cy + Math.sin(a) * (r + 3 + len * (i % 2 ? .65 : 1)), 0], m = [cx + Math.cos(a) * (r + 4), cy + Math.sin(a) * (r + 4), 1.5];
    rays += tri(col, p1, m, t) + tri(col, m, p2, t, .9);
  }
  return `<g class="orays" style="transform-origin:${cx}px ${cy}px">${rays}</g>` + blob(col, ell(cx, cy, r, r, 0, 9, .2), [cx - 1, cy - 1], 6, 3, .5);
}
function cloud(x, y, s, seed) {
  const pts = [[x - 14 * s, y + 3 * s], [x - 10 * s, y - 3 * s], [x - 3 * s, y - 7 * s], [x + 5 * s, y - 6 * s], [x + 11 * s, y - 2 * s], [x + 15 * s, y + 3 * s]];
  return blob('#fbf6ee', pts, [x, y - 2 * s], 5, seed, .45);
}
function bird(x, y, k) {
  return tri('#5d5772', [x, y, 1], [x - 4 * k, y - 2 * k, 0], [x - 1 * k, y + .6 * k, 0]) + tri('#5d5772', [x, y, 1], [x + 4 * k, y - 2.4 * k, 0], [x + 1 * k, y + .6 * k, 0], .85);
}
function star(x, y, k) {
  return tri('#f6e7b0', [x, y - 2 * k, 0], [x + .7 * k, y, 0], [x, y, 1]) + tri('#f6e7b0', [x + 2 * k, y, 0], [x, y + .7 * k, 0], [x, y, 1]) + tri('#f6e7b0', [x, y + 2 * k, 0], [x - .7 * k, y, 0], [x, y, 1]) + tri('#f6e7b0', [x - 2 * k, y, 0], [x, y - .7 * k, 0], [x, y, 1]);
}

const PAL = {
  jour: { sky: ['#cfe3e6', '#e9efe2'], far: '#a9c3b6', mid: '#8fb27f', near: '#b7cc8c', tree: '#4f7f55', tree2: '#5f8f5a', trunk: '#8a5b3f', sunc: '#f4cf6a', night: 0 },
  soir: { sky: ['#e9b79a', '#f5dcc0'], far: '#b9a3a8', mid: '#9a9f7a', near: '#c0b886', tree: '#56704f', tree2: '#6a7f55', trunk: '#7f523c', sunc: '#f2a35e', night: .35 },
  nuit: { sky: ['#2f3560', '#4a4f78'], far: '#a9c3b6', mid: '#8fb27f', near: '#b7cc8c', tree: '#4f7f55', tree2: '#5f8f5a', trunk: '#8a5b3f', sunc: '#f3ead2', night: 1 }
};

function scene(moment = 'jour', flag = 'md') {
  const C = PAL[moment], u = 'fs' + moment;
  const sh = `filter="url(#${u}ds)"`;
  const defs = `<defs>
<linearGradient id="${u}sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.sky[0]}"/><stop offset="1" stop-color="${C.sky[1]}"/></linearGradient>
<radialGradient id="${u}gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffc46a" stop-opacity=".9"/><stop offset=".55" stop-color="#ff9a4a" stop-opacity=".35"/><stop offset="1" stop-color="#ff8a3a" stop-opacity="0"/></radialGradient>
<filter id="${u}ds" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx=".6" dy="1.1" stdDeviation=".8" flood-color="#2a1a20" flood-opacity=".32"/></filter>
<filter id="${u}pp" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="4" result="n"/><feTurbulence type="fractalNoise" baseFrequency=".02 .7" numOctaves="2" seed="9" result="f"/><feBlend in="n" in2="f" mode="multiply" result="nf"/><feColorMatrix in="nf" type="saturate" values="0" result="g"/><feComponentTransfer in="g" result="g2"><feFuncR type="linear" slope=".2" intercept=".88"/><feFuncG type="linear" slope=".2" intercept=".88"/><feFuncB type="linear" slope=".2" intercept=".88"/></feComponentTransfer><feBlend in="SourceGraphic" in2="g2" mode="multiply" result="m"/><feComposite in="m" in2="SourceGraphic" operator="in"/></filter>
</defs>`;
  const css = `<style>
.${u} .orays{animation:${u}r 40s linear infinite}
.${u} .ocl1{animation:${u}c 26s ease-in-out infinite alternate}
.${u} .ocl2{animation:${u}c 34s ease-in-out infinite alternate-reverse}
.${u} .obd{animation:${u}b 18s linear infinite}
.${u} .ofl{transform-box:fill-box;transform-origin:50% 100%;animation:${u}f .9s ease-in-out infinite alternate}
.${u} .ofl2{animation-duration:.7s;animation-delay:-.3s}
.${u} .ogl{animation:${u}g 1.6s ease-in-out infinite alternate}
@keyframes ${u}r{to{transform:rotate(360deg)}}
@keyframes ${u}c{to{transform:translateX(14px)}}
@keyframes ${u}b{0%{transform:translate(-30px,4px)}100%{transform:translate(300px,-6px)}}
@keyframes ${u}f{0%{transform:scale(1,1) skewX(0)}100%{transform:scale(.94,1.08) skewX(-3deg)}}
@keyframes ${u}g{0%{opacity:.75}100%{opacity:1}}
@media(prefers-reduced-motion:reduce){.${u} *{animation:none!important}}
</style>`;
  let s = `<rect width="260" height="182" fill="url(#${u}sk)"/>`;
  // grand pli du ciel (deux pans très légers)
  s += `<polygon points="0,0 150,0 60,120 0,120" fill="#fffdf8" opacity=".10"/>`;
  if (C.night >= 1) {
    [[30, 22, 1.2], [70, 14, .9], [112, 30, 1], [150, 12, .8], [236, 28, 1.1], [214, 58, .8], [92, 50, .7], [176, 40, .9]].forEach(([x, y, k]) => s += star(x, y, k));
    s += `<mask id="${u}mo"><rect width="260" height="182" fill="#fff"/><circle cx="210" cy="32" r="9" fill="#000"/></mask><g mask="url(#${u}mo)">` + blob('#f3ead2', ell(204, 36, 10, 10, 0, 9, .2), [202, 34], 5, 8, .5) + '</g>' ;
  } else {
    s += sun(204, 40, 11, C.sunc, 12, moment === 'soir' ? 6 : 9);
    s += `<g class="ocl1">${cloud(66, 34, 1.15, 3)}</g><g class="ocl2">${cloud(150, 22, .8, 6)}</g>`;
    s += `<g class="obd">${bird(0, 46, 1)}${bird(10, 41, .8)}</g>`;
  }
  const W = C.night >= 1 ? '#ffd27a' : '#7c9bb8';
  // collines lointaines, village, collines médianes, sol
  s += `<g ${sh}>${hill(C.far, [[-4, 96], [30, 82], [62, 90], [98, 76], [140, 88], [178, 74], [214, 86], [264, 78]], 140, 2, 6)}</g>`;
  s += `<g ${sh}>${house(184, 104, 15, 10, '#f4efe4', '#d08a4a', W)}${house(206, 100, 12, 9, '#e6eef2', '#c9773f', W)}</g>`;
  s += `<g ${sh}>${hill(C.mid, [[-4, 118], [24, 108], [70, 116], [120, 104], [168, 112], [214, 102], [264, 110]], 160, 5, 7)}</g>`;
  s += `<g ${sh}>${hill(C.near, [[-4, 140], [40, 134], [96, 140], [150, 133], [210, 139], [264, 132]], 182, 9, 5)}</g>`;
  // arbre (noyer) derrière Barza
  s += `<g ${sh}>${oStrip(C.trunk, [[34, 148], [36, 118], [40, 96]], 3.2)}${oStrip(C.trunk, [[37, 116], [52, 104]], 1.8)}${oStrip(C.trunk, [[36, 112], [22, 100]], 1.6)}</g>`;
  s += `<g ${sh}>${blob(C.tree, ell(38, 78, 34, 24, -4, 11, .2), [32, 70], 12, 11, .5)}${blob(C.tree2, ell(58, 88, 16, 12, 10, 8, .3), [55, 84], 7, 4, .5)}${blob(C.tree2, ell(16, 90, 14, 10, -8, 8, .1), [14, 86], 6, 7, .5)}</g>`;
  // tache de terre et lueur du feu
  s += blob('#d9c19a', ell(132, 152, 26, 5, 0, 8, .3), [130, 151], 1.5, 12, .5);
  const glo = C.night >= 1 ? 1 : (C.night ? .7 : .45);
  s += `<ellipse class="ogl" cx="132" cy="138" rx="${C.night ? 62 : 40}" ry="${C.night ? 42 : 26}" fill="url(#${u}gl)" opacity="${glo}" style="mix-blend-mode:screen"/>`;
  // Barza (origami 2A), debout sur une patte, tournée vers le feu
  const bz = origami('content', flag).replace('<svg ', `<svg x="46" y="76" width="76" height="76" `);
  // nuit : voile bleu sur tout sauf le feu
  let over = '';
  if (C.night) over = `<rect width="260" height="182" fill="#1d2150" opacity="${C.night >= 1 ? .5 : .14}" style="mix-blend-mode:multiply"/>`;
  // feu : bûches pliées et flammes en papier
  let fire = `<g ${sh}>${oStrip('#7a4a32', [[116, 154], [148, 146]], 2.6)}${oStrip('#8f5a3c', [[118, 145], [148, 154]], 2.6)}</g>`;
  fire += `<g ${sh}><g class="ofl">${oLeaf('#d9503a', [132, 150], [132, 112], 8)}${oLeaf('#d9503a', [126, 150], [119, 126], 5)}${oLeaf('#d9503a', [138, 150], [146, 124], 5)}</g>`;
  fire += `<g class="ofl ofl2">${oLeaf('#f08a3c', [132, 150], [131, 120], 5.5)}${oLeaf('#f08a3c', [127, 150], [123, 132], 3.5)}${oLeaf('#f08a3c', [137, 150], [141, 131], 3.5)}</g>`;
  fire += `<g class="ofl">${oLeaf('#f6c94e', [132, 150], [132, 130], 3.2)}</g></g>`;
  // étincelles
  fire += [[128, 104], [139, 98], [134, 90]].map(([x, y], i) => `<polygon points="${P([[x, y - 1.4], [x + 1, y], [x, y + 1.4], [x - 1, y]])}" fill="#f6c94e" opacity="${.9 - i * .2}"/>`).join('');
  const nightGlow = C.night ? `<ellipse class="ogl" cx="122" cy="132" rx="46" ry="30" fill="url(#${u}gl)" opacity="${C.night >= 1 ? .55 : .3}" style="mix-blend-mode:screen"/>` : '';
  return `<svg class="sc ${u}" viewBox="0 0 260 182" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs}${css}<g filter="url(#${u}pp)">${s}${bz}${over}${fire}${nightGlow}</g></svg>`;
}
