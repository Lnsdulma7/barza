/* Signature du monde japonais : le furoshiki (carré de tissu noué) en papier plié. Dépend de lib.js, persos.js, persos2.js, troupe.js.
   Palettes volontairement hors blanc + rouge (drapeau) ; aucun motif de chrysanthème (emblème impérial). */
const FU = { // fond, bord, motif, accent
  mousse: ['#3f8060', '#2a5a46', '#f1e8cc', '#e6b04a'],
  indigo: ['#41609a', '#293f6c', '#f3ead2', '#e6b04a'],
  kaki: ['#e07c42', '#9c4a2a', '#fdf0d4', '#41609a'],
  prune: ['#8a5484', '#5a3259', '#f9e9da', '#eeb64a'],
  moutarde: ['#e6ac40', '#a86c28', '#fdf4dc', '#41609a'],
  lagon: ['#3c979a', '#23606c', '#f3ecd4', '#e6b04a'],
  ecru: ['#ecd7ae', '#b99a6e', '#41609a', '#e07c42'],
};
const trait = (d, c, w = .5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const poser = (x, y, k, r, s) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${r}) scale(${k})">${s}</g>`;
const MOTIF = {
  // karakusa : rinceau en spirale
  karakusa: (x, y, k, c, r = 0) => poser(x, y, k, r, trait('M-4,2.4 C-1,3.6 3.6,2.4 3.4,-.8 C3.2,-3.4 -.6,-3.6 -.8,-1.2 C-.8,.4 1.4,.5 1.4,-.8', c, .85) + trait('M-4,2.4 C-5,1 -4.4,-.8 -3,-.8', c, .7)),
  // seigaiha : vagues concentriques
  vague: (x, y, k, c) => poser(x, y, k, 0, trait('M-3.6,2 A3.6,3.6 0 0 1 3.6,2 M-2.2,2 A2.2,2.2 0 0 1 2.2,2 M-.8,2 A.8,.8 0 0 1 .8,2', c, .7)),
  // sashiko : point de croix brodé
  sashiko: (x, y, k, c, r = 0) => poser(x, y, k, r, trait('M0,-3 V-1 M0,1 V3 M-3,0 H-1 M1,0 H3', c, .85)),
  // asanoha : étoile de chanvre
  asanoha: (x, y, k, c) => poser(x, y, k, 0, [0, 60, 120, 180, 240, 300].map(a => `<g transform="rotate(${a})">${trait('M0,0 L-1.1,-2 L0,-3.9 L1.1,-2 Z', c, .5)}</g>`).join('')),
  // uroko : écailles triangulaires
  uroko: (x, y, k, c) => poser(x, y, k, 0, `<polygon points="0,-2.6 2.6,1.8 -2.6,1.8" fill="${c}"/>`),
};
const retrait = (pts, t) => { const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length; return pts.map(p => [cx + (p[0] - cx) * t, cy + (p[1] - cy) * t]); };
// pan de furoshiki : panneau facetté, liséré cousu, motifs posés aux points voulus [x, y, k, rot]
function fPan(pts, pal, motif, spots, seed = 5000, t = .84) {
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length, q = retrait(pts, t);
  return `<g SH>${blob(pal[1], pts, [cx - 1, cy - 1], 2, seed, .6)}${blob(pal[0], retrait(pts, t + .06), [cx - 1, cy - 1.4], 3, seed + 1, .55)}</g><polygon points="${P(q)}" fill="none" stroke="${pal[2]}" stroke-width=".45" stroke-dasharray="1.5 .9"/>` + spots.map(([x, y, k = .7, r = 0]) => MOTIF[motif](x, y, k, pal[2], r)).join('');
}
// nœud : deux oreilles pointues, centre serré, pans optionnels
function fNoeud(x, y, k, pal, r = 0, pans = false) {
  const q = (c, a, b, d, f = 1) => tri(c, a, b, d, f);
  return `<g SH><g transform="translate(${f1(x)} ${f1(y)}) rotate(${r}) scale(${k})">${pans ? q(pal[1], [0, 0, 1], [-5, 9, 0], [-.6, 8, 0]) + q(pal[0], [0, 0, 1], [.6, 8.6, 0], [5.4, 8, 0], .95) : ''}${[-1, 1].map(d => q(pal[0], [0, 0, 1.6], [d * 4, -4.6, 1.4], [d * 9, -4, 0], d < 0 ? 1.05 : .94) + q(pal[1], [0, 0, 1.6], [d * 9, -4, 0], [d * 5.4, 1.8, 0], d < 0 ? 1.05 : .95)).join('')}${q(pal[0], [-2, 0, 0], [0, -2.2, 0], [0, 0, 1.6], 1.08)}${q(pal[0], [0, -2.2, 0], [2, 0, 0], [0, 0, 1.6])}${q(pal[0], [2, 0, 0], [0, 2.2, 0], [0, 0, 1.6], .84)}${q(pal[0], [0, 2.2, 0], [-2, 0, 0], [0, 0, 1.6], .94)}</g></g>`;
}
// baluchon : (x, y) = nœud
function fSac(x, y, k, pal, motif = 'sashiko', seed = 5050) {
  const T = ([a, b]) => [x + a * k, y + b * k], b = [[-2.4, .6], [2.4, .6], [8.6, 5], [10.4, 11], [7, 16.4], [-7, 16.4], [-10.4, 11], [-8.6, 5]].map(T);
  return `<g SH>${blob(pal[0], b, T([-2, 8]), 5, seed, .55)}</g>` + [[-6.4, 9], [-2.6, 12.6], [2.6, 12.6], [6.6, 9]].map(p => { const a = T([p[0] * .14, 1]), c = T([p[0] * .8, p[1] * .7]); return trait(`M${f1(a[0])},${f1(a[1])} L${f1(c[0])},${f1(c[1])}`, pal[1], .5 * k); }).join('') + [[-5.4, 11], [0, 9], [5.4, 11]].map(p => { const [a, c] = T(p); return MOTIF[motif](a, c, k * .75, pal[2]); }).join('') + fNoeud(x, y, k * .95, pal);
}
// bande nouée (ceinture, bretelle) : bord, fond, points cousus
const fBande = (pts, w, pal) => `<g SH>${oStrip(pal[1], pts, w)}${oStrip(pal[0], pts, w * .7)}</g><path d="M${pts.map(p => f1(p[0]) + ',' + f1(p[1])).join(' L')}" fill="none" stroke="${pal[2]}" stroke-width="${f1(w * .22)}" stroke-dasharray="1.5 1.2"/>`;
// le boss vaincu s'excuse : il tend un petit baluchon (remplace le fanion blanc à losange rouge des autres mondes, trop proche du drapeau)
const offre = (x, y) => fSac(x, y - 14.6, .84, FU.ecru, 'sashiko', 5060);
