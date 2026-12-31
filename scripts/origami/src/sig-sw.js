/* Signature du monde swahili : le kanga en papier plié (bordure « pindo », champ « mji » à motifs, bandeau « jina »). Dépend de lib.js, persos.js.
   Couleurs toujours choisies hors combinaisons de drapeaux ; le bandeau du proverbe est évoqué par des tirets, jamais par du faux texte. */
const KG = {
  corail: ['#e2603f', '#7a2438', '#fbeed3', '#f0b23e'],
  prune: ['#8a3f6e', '#f0a03c', '#fdf0d8', '#e2603f'],
  safran: ['#efae3a', '#9a3524', '#fdf2da', '#c94f38'],
  lagon: ['#3d9aa0', '#f3e3c2', '#fdf4e0', '#ec7a4c'],
  creme: ['#f6e6c8', '#b23c34', '#7a2438', '#e79a34'],
  rose: ['#e0708a', '#6a2f56', '#fdeedd', '#f4bd4e'],
};
// korosho : noix de cajou (motif classique du kanga), pliée en deux tons
const korosho = (x, y, k = 1, a = '#fbeed3', b = '#e2603f', r = 0) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${r}) scale(${k})"><polygon points="-.6,-6 3.4,-4.6 5,-.4 3.4,3.6 -.4,5.4 -3.8,3.6 -4.2,.4 -1.6,-1.2 .4,-2.8" fill="${a}"/><polygon points="3.4,-4.6 5,-.4 3.4,3.6 -.4,5.4 1,1 1.6,-2" fill="${shade(a, .86)}"/><polygon points="1.8,-1.6 2.6,.8 .4,3 -1.8,2.2 -1,.8 .8,.2" fill="${b}"/></g>`;
// rosace centrale : huit pétales plies autour d'un losange
const rosace = (x, y, k = 1, a = '#fbeed3', b = '#e2603f', c = '#f0b23e') => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})">${[0, 45, 90, 135, 180, 225, 270, 315].map((r, i) => `<g transform="rotate(${r})"><polygon points="0,0 -1.9,-3.8 0,${i % 2 ? -5.6 : -7}" fill="${i % 2 ? c : a}"/><polygon points="0,0 1.9,-3.8 0,${i % 2 ? -5.6 : -7}" fill="${shade(i % 2 ? c : a, .84)}"/></g>`).join('')}<circle r="2" fill="${b}"/><circle r=".8" fill="${a}"/></g>`;
// panneau de kanga posé sur un quadrilatère [hg, hd, bd, bg]
function kangaQ(q, pal = KG.corail, o = {}) {
  const [c, bd, li, ac] = pal, n = o.n ?? 6, b = o.b ?? 3, U = (u, v) => [0, 1].map(i => (q[0][i] * (1 - u) + q[1][i] * u) * (1 - v) + (q[3][i] * (1 - u) + q[2][i] * u) * v);
  const W = Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1]), Ht = Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]), bu = b / W, bv = b / Ht;
  const cell = (col, u0, v0, u1, v1, k) => tri(col, [...U(u0, v0), 0], [...U(u1, v0), .6], [...U(u0, v1), 0], k) + tri(col, [...U(u1, v0), .6], [...U(u1, v1), 0], [...U(u0, v1), 0], k * .97);
  let s = '<g SH>';
  for (let i = 0; i < n; i++) { const k = i % 2 ? .9 : 1.03, a = i / n, z = (i + 1) / n; s += cell(bd, a, 0, z, 1, k); const A = Math.max(a, bu), Z = Math.min(z, 1 - bu); if (Z > A) s += cell(c, A, o.top === false ? 0 : bv, Z, 1 - bv, k); }
  s += '</g>';
  const L = (u0, v0, u1, v1, w, col) => { const A = U(u0, v0), B = U(u1, v1); return `<path d="M${f1(A[0])},${f1(A[1])} L${f1(B[0])},${f1(B[1])}" stroke="${col}" stroke-width="${w}"/>`; };
  s += L(bu, 1 - bv, 1 - bu, 1 - bv, .5, li) + (o.top === false ? '' : L(bu, bv, 1 - bu, bv, .5, li)) + L(bu, o.top === false ? 0 : bv, bu, 1 - bv, .5, li) + L(1 - bu, o.top === false ? 0 : bv, 1 - bu, 1 - bv, .5, li);
  const nd = Math.max(3, Math.round(W / 4)); for (let i = 0; i < nd; i++) { const p = U((i + .5) / nd, 1 - bv / 2); s += dia(p[0], p[1], b * .27, li); if (o.top !== false) { const t = U((i + .5) / nd, bv / 2); s += dia(t[0], t[1], b * .27, li); } }
  if (o.jina !== false && Ht > 13) { const v = 1 - bv - 1.5 / Ht; [[.3, .38], [.41, .52], [.55, .6], [.63, .71]].forEach(([a, z]) => s += L(a, v, z, v, .7, li)); }
  const m = U(.5, o.mv ?? .46), k = o.k ?? Math.min(1, (Ht - 2 * b) / 15);
  if (o.motif !== null) s += o.motif === 'korosho' ? korosho(m[0], m[1], k, li, ac, 20) : rosace(m[0], m[1], k, li, bd, ac);
  if (o.side !== false) { const f = o.su ?? .24, y = o.mv ?? .46, A = U(f, y), B = U(1 - f, y); s += korosho(A[0], A[1], k * .62, li, ac, -20) + `<g transform="translate(${f1(2 * B[0])} 0) scale(-1 1)">${korosho(B[0], B[1], k * .62, li, ac, -20)}</g>`; }
  return s;
}
// bande de kanga (ceinture, bandeau, écharpe) : fond, deux lisérés, losanges
const kangaB = (pts, w = 2.2, pal = KG.corail, step = 4) => { const [c, bd, li] = pal; let s = `<g SH>${oStrip(bd, pts, w)}${oStrip(c, pts, w * .68)}</g>`; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step)); for (let j = 0; j < n; j++) { const t = (j + .5) / n; s += dia(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, w * .42, li); } } return s; };
