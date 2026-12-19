/* Copie de travail de /mnt/project-files/scene-minimaliste/src/scene-min2.js (planche validée par Léo le 2026-12-19). */
/* Scène du feu MINIMALISTE, tour 2 (choix de Léo du 2026-12-19 : A, sans contours de décor). Rien n'est codé dans l'app.
   Barza plus à gauche, feu au centre exact, soleil et lune bien plus grands ; jour : soleil entier (choix du 2026-12-19, tour 3) ;
   aube et soir : demi-soleil derrière une colline « en cisaille » qui monte doucement ; nuit : lune origami blanc bleuté, corps très large, pointes presque jointes.
   Saisons : fleurs + pétales de cerisier au printemps, 4 tournesols en été, citrouilles + feuilles en automne, tas de bûches enneigé + flocons en hiver (soleil jaune d'hiver).
   Dépend de lib.js (origami, tri, blob, oLeaf, oStrip, ell, mix, P, f1, rng) et de scene2.js (bigSun, sunflower, tulip, daisy, pumpkin, basket). */
// Valeurs qui dépendent du thème [sombre, ivoire]. theme 'auto' (app) : variables CSS --scn-* (feu.css), repli sur la valeur sombre.
const M2_VARS = { line: ['#5a4c40', '#b9ab95'], mglow: ['#cfdcff', '#9fb3e0'], mglowo: ['.5', '.4'], mst: ['#f4f7ff', '#8fa2cf'], flake: ['#e8f0ff', '#9fb5d4'], shc: ['#000000', '#3a2418'], sho: ['.7', '.2'], glow: ['1', '.6'], dark: ['1', '0'] };
function tv(theme, k) { const [d, i] = M2_VARS[k]; return theme === 'sombre' ? d : theme === 'ivoire' ? i : `var(--scn-${k}, ${d})`; }
const M2_SUN = { printemps: '#f2d878', ete: '#e8b23a', automne: '#e07a3a', hiver: '#f5dc8a' }; // hiver : jaune d'hiver de la scène d'origine
const M2_TINT = { printemps: '#8fb573', ete: '#c9a24a', automne: '#c0703a', hiver: '#9fb3c4' };
const M2 = {
  barza: { x: -9, y: 40, s: 136 },   // queue à x ≈ 3, bec à x ≈ 115
  fire: { cx: 130, by: 173, k: 1.6 } // centre exact du cadre (260 / 2)
};

function m2Fire() {
  const { cx, by, k } = M2.fire;
  let f = `<g>${[[116, 158], [118, 162], [148, 158], [146, 162]].map(([x, y]) => blob('#9a948a', ell(x, y - 4, 3, 2, 0, 6, .2), [x, y - 5], 1.5, x, .5)).join('')}`;
  f += `${oStrip('#7a4a32', [[116, 155], [148, 147]], 2.6)}${oStrip('#8f5a3c', [[118, 146], [148, 155]], 2.6)}</g>`;
  f += `<g><g class="ofl">${oLeaf('#d9503a', [132, 151], [132, 112], 8)}${oLeaf('#d9503a', [126, 151], [118, 126], 5)}${oLeaf('#d9503a', [138, 151], [147, 124], 5)}</g>`;
  f += `<g class="ofl ofl2">${oLeaf('#f08a3c', [132, 151], [131, 120], 5.5)}${oLeaf('#f08a3c', [127, 151], [122, 132], 3.5)}${oLeaf('#f08a3c', [137, 151], [142, 131], 3.5)}</g>`;
  f += `<g class="ofl">${oLeaf('#f6c94e', [132, 151], [132, 130], 3.2)}</g></g>`;
  f += [[127, 118], [137, 116], [132, 121]].map(([x, y], i) => `<polygon class="ospk" style="animation-delay:${-i * .8}s" points="${P([[x, y - 1], [x + .7, y], [x, y + 1], [x - .7, y]])}" fill="#f6c94e"/>`).join('');
  return `<g transform="translate(${cx} ${by}) scale(${k}) translate(-132 -158)">${f}</g>`;
}

// Lune seule : croissant épais, blanc bleuté fantomatique, léger halo froid (pas de disque derrière).
function m2Moon(u, theme) {
  // Lune en origami (facettes), blanc bleuté fantomatique, corps très large, pointes presque jointes.
  const cx = 204, cy = 58, r = 42, r2 = 25, d = 17.9, ang = -32 * Math.PI / 180;
  const path = crescentPath(cx, cy, r, cx + Math.cos(ang) * d, cy + Math.sin(ang) * d, r2);
  const defs = `<defs><filter id="${u}mb" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>`
    + `<clipPath id="${u}mc"><path d="${path}"/></clipPath></defs>`;
  const glow = `<path class="ohalo" d="${path}" style="fill:${tv(theme, 'mglow')};opacity:${tv(theme, 'mglowo')}" filter="url(#${u}mb)"/>`;
  const col = '#d9e3f8';
  const body = `<g clip-path="url(#${u}mc)">${blob(col, ell(cx, cy, r + .5, r + .5, 0, 18, .1), [cx - 16, cy + 10], 16, 8, .62)}`
    + `${blob(mix(col, '#9fb0d8', .35), ell(cx - 24, cy + 12, 5.5, 4.4, 0, 7, .2), [cx - 24, cy + 11], 2, 4, .5)}${blob(mix(col, '#9fb0d8', .35), ell(cx - 10, cy + 30, 3.8, 3, 0, 6, .2), [cx - 10, cy + 29.5], 1.5, 5, .5)}${blob(mix(col, '#9fb0d8', .35), ell(cx - 30, cy - 10, 3.2, 2.8, 0, 6, .2), [cx - 30, cy - 10.5], 1.5, 6, .5)}${blob(mix(col, '#9fb0d8', .3), ell(cx + 4, cy + 34, 3, 2.4, 0, 6, .2), [cx + 4, cy + 33.5], 1.2, 7, .5)}</g>`
    + `<path d="${path}" fill="none" style="stroke:${tv(theme, 'mst')}" stroke-opacity=".5" stroke-width=".7"/>`;
  return defs + glow + `<g class="obig">${body}</g>`;
}

// Soleil couché derrière une seule ligne de colline (aube, soir) : demi-disque coupé par la crête, crête vide.
function m2SetSun(u, sn, moment, theme) {
  const col = moment === 'aube' ? mix(M2_SUN[sn], '#f6a07a', .5) : mix(M2_SUN[sn], '#e8703a', .55);
  // colline « en cisaille » : légères dents, monte doucement de bas en haut vers la droite
  const ridge = [[174, 138], [196, 127], [203, 130], [222, 118], [229, 121], [248, 107], [255, 110], [264, 106]]; // 3 pics seulement (choix de Léo)
  const cx = 220, cy = 120;
  let s = `<defs><clipPath id="${u}hc"><polygon points="${P([[140, 0], [264, 0], ...ridge.slice().reverse(), [140, 158]])}"/></clipPath></defs>`;
  s += `<g clip-path="url(#${u}hc)">${bigSun(u, cx, cy, 34, col, sn, 'geant')}</g>`;
  s += `<polyline points="${P(ridge)}" fill="none" style="stroke:${tv(theme, 'line')}" stroke-width="1.5" stroke-linejoin="miter"/>`;
  return s;
}

// Éléments de saison (plus de décor : seulement ces touches).
function m2Season(u, sn) {
  let s = '';
  if (sn === 'printemps') {
    const tl = [[8, 180, '#e86a8a', 12], [36, 181, '#f2c13e', 10], [90, 181, '#c8433d', 11], [172, 180, '#e86a8a', 13], [202, 181, '#c8433d', 11], [230, 180, '#f2c13e', 13], [254, 181, '#e86a8a', 11]];
    s += tl.map(([x, y, c, h]) => `<g transform="translate(${x} ${y}) scale(1.5) translate(${-x} ${-y})">${tulip(x, y, c, h / 1.5)}</g>`).join('');
    s += [[20, 177], [56, 178], [74, 175], [104, 178], [158, 177], [188, 175], [216, 177], [244, 175]].map(([x, y]) => daisy(x, y, 1.7)).join('');
  } else if (sn === 'ete') {
    s += [[190, 156, 7.5, 20], [206, 148, 8.5, 28], [222, 153, 8, 23], [238, 146, 8.5, 30]].map(([x, y, r, st], i) => sunflower(x, y, r, st, 81 + i)).join('');
  } else if (sn === 'automne') {
    s += '<g transform="translate(250 178) scale(1.3) translate(-260 -178)">'; // reste dans le cadre (rien de coupé au bord)
    s += pumpkin(196, 170, 6, 91) + pumpkin(210, 174, 4.6, 92) + pumpkin(246, 168, 6.6, 93) + basket(228, 174);
    s += oStrip('#d9a53c', [[254, 174], [252, 148]], 1.6) + oStrip('#c9933a', [[258, 174], [259, 150]], 1.6) + '</g>';
  } else {
    // tas de bûches enneigé de la scène d'origine, à bonne distance du feu
    s += `<g transform="translate(224 176) scale(1.25) translate(-224 -176)">${woodpile(224, 176)}</g>`;
    s += [[192, 178, 16, 3], [246, 178, 9, 2.6]].map(([x, yy, w, h], i) => blob('#ffffff', [[x - w, yy + h * .6], [x - w * .5, yy - h * .6], [x, yy - h], [x + w * .6, yy - h * .4], [x + w, yy + h * .6]], [x, yy], 1.5, 71 + i, .55)).join('');
  }
  return s;
}
// Ce qui tombe : flocons (hiver) et feuilles (automne), agrandis.
function m2Fall(sn, theme) {
  if (sn === 'ete') return '';
  const r = rng(99 + sn.length); let s = '';
  const N = sn === 'hiver' ? 16 : sn === 'printemps' ? 18 : 14;
  for (let i = 0; i < N; i++) {
    const x = r() * 270 - 5, dur = sn === 'hiver' ? 10 + r() * 7 : 8 + r() * 6, del = -r() * dur, dx = (r() - .3) * 40, rot = (r() - .5) * 540;
    let shape;
    if (sn === 'hiver') {
      // flocon à 6 branches (traits), lisible sur Ivoire comme sur sombre ; pas une étoile
      const k = 3 + r() * 2.2, c = tv(theme, 'flake'), a = k * .42;
      const arm = `M0,0 L0,${f1(-k)} M0,${f1(-k * .55)} L${f1(-a * .7)},${f1(-k * .55 - a * .6)} M0,${f1(-k * .55)} L${f1(a * .7)},${f1(-k * .55 - a * .6)}`;
      shape = `<g style="stroke:${c}" stroke-width=".7" stroke-linecap="round" fill="none">${[0, 60, 120, 180, 240, 300].map(d => `<path d="${arm}" transform="rotate(${d})"/>`).join('')}</g>`;
    }
    else if (sn === 'printemps') {
      // pétale de cerisier : goutte rose à facettes, agrandie
      const k = 2.2 + r() * 1.2, c = ['#f3b6c4', '#f7c9d4', '#ec9fb4'][i % 3];
      shape = tri(c, [0, -k * 1.5, 0], [k, 0, 1], [0, k * 1.2, 0]) + tri(c, [0, -k * 1.5, 0], [0, k * 1.2, 0], [-k, 0, 1], .9) + `<path d="M0,${f1(-k * 1.5)} L${f1(-k * .35)},${f1(-k * 1.9)} L${f1(k * .35)},${f1(-k * 1.9)}Z" fill="${c}"/>`;
    }
    else shape = oLeaf(['#d9772f', '#b8452f', '#e6a63c', '#8a8a3a'][i % 4], [0, -5.6], [0, 5.6], 3 + r() * 1);
    s += `<g transform="translate(${f1(x)} -10)"><g class="opf" style="animation-duration:${f1(dur)}s;animation-delay:${f1(del)}s;--dx:${f1(dx)}px;--r:${f1(rot)}deg">${shape}</g></g>`;
  }
  return s;
}

function sceneMin2(sn = 'printemps', moment = 'jour', theme = 'ivoire', soleil = 'entier') {
  const u = 'n' + sn.slice(0, 3) + moment + theme.slice(0, 2) + soleil.slice(0, 2), night = moment === 'nuit';
  const defs = `<defs>
<radialGradient id="${u}gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${mix('#ffb45a', M2_SUN[sn], .35)}" stop-opacity=".9"/><stop offset=".55" stop-color="${mix('#ff9a4a', M2_SUN[sn], .3)}" stop-opacity=".35"/><stop offset="1" stop-color="#ff8a3a" stop-opacity="0"/></radialGradient>
<radialGradient id="${u}sg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3c4" stop-opacity=".8"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
<radialGradient id="${u}sh" cx=".5" cy=".5" r=".5"><stop offset="0" style="stop-color:${tv(theme, 'shc')};stop-opacity:${tv(theme, 'sho')}"/><stop offset="1" style="stop-color:${tv(theme, 'shc')};stop-opacity:0"/></radialGradient>
<filter id="${u}ds" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx=".6" dy="1.1" stdDeviation=".8" flood-color="#2a1a20" flood-opacity=".3"/></filter>
</defs>`;
  const css = `<style>
.${u} .orays{animation:${u}r 60s linear infinite}
.${u} .obig{transform-box:fill-box;transform-origin:50% 50%;animation:${u}bg 4s ease-in-out infinite alternate}
.${u} .ohalo{animation:${u}g 3s ease-in-out infinite alternate}
.${u} .ofl{transform-box:fill-box;transform-origin:50% 100%;animation:${u}f .9s ease-in-out infinite alternate}
.${u} .ofl2{animation-duration:.7s;animation-delay:-.3s}
.${u} .ogl{animation:${u}g 1.6s ease-in-out infinite alternate}
.${u} .ospk{animation:${u}k 2.4s linear infinite}
.${u} .opf{animation:${u}p 10s linear infinite}
.${u} .up{animation:${u}br 3.2s ease-in-out infinite}
.${u} .leg2{transform-box:view-box;transform-origin:44px 61px;animation:${u}lg 3.2s ease-in-out infinite}
.${u} .pan{transform-box:view-box;transform-origin:56px 47px;animation:${u}pn 2.4s ease-in-out infinite}
.${u} .tuft{transform-box:view-box;transform-origin:43px 21px;animation:${u}tf 3.2s ease-in-out infinite}
.${u} .fan{transform-box:view-box;transform-origin:29px 54px;animation:${u}fn 3.2s ease-in-out infinite}
@keyframes ${u}r{to{transform:rotate(360deg)}}
@keyframes ${u}bg{0%{transform:scale(1)}100%{transform:scale(1.03)}}
@keyframes ${u}f{0%{transform:scale(1,1) skewX(0)}100%{transform:scale(.93,1.1) skewX(-4deg)}}
@keyframes ${u}g{0%{opacity:.75}100%{opacity:1}}
@keyframes ${u}k{0%{transform:translate(0,0);opacity:1}100%{transform:translate(3px,-7px);opacity:0}}
@keyframes ${u}p{0%{transform:translate(0,0) rotate(0)}100%{transform:translate(var(--dx),205px) rotate(var(--r))}}
@keyframes ${u}br{0%,100%{transform:translateY(0)}50%{transform:translateY(.6px)}}
@keyframes ${u}lg{0%,100%{transform:rotate(0)}50%{transform:rotate(-5deg)}}
@keyframes ${u}pn{0%,100%{transform:rotate(0)}50%{transform:rotate(7deg)}}
@keyframes ${u}tf{0%,100%{transform:rotate(0)}50%{transform:rotate(-6deg)}}
@keyframes ${u}fn{0%,100%{transform:rotate(0)}50%{transform:rotate(3deg)}}
@media(prefers-reduced-motion:reduce){.${u} *{animation:none!important}}
</style>`;
  let s = '';
  // astre
  if (night) s += m2Moon(u, theme);
  else if (moment === 'jour') {
    const col = M2_SUN[sn];
    if (soleil === 'demi') {
      // demi-soleil : centre sur le bord droit, la moitié gauche seulement est visible
      s += `<defs><clipPath id="${u}dc"><rect x="0" y="0" width="260" height="182"/></clipPath></defs><g clip-path="url(#${u}dc)">${bigSun(u, 260, 50, 40, col, sn, 'geant')}</g>`;
    } else s += bigSun(u, 206, 54, 32, col, sn, 'geant');
  } else s += m2SetSun(u, sn, moment, theme);
  // ombre au sol
  s += `<ellipse cx="120" cy="176" rx="104" ry="4" fill="url(#${u}sh)"/>`;
  // lueur du feu
  const glo = night ? .9 : moment === 'jour' ? .35 : .6;
  // l'opacité passe par une enveloppe : l'élément animé (ogl) garde sa propre animation d'opacité
  s += `<g style="opacity:calc(${tv(theme, 'glow')} * ${glo})"><ellipse class="ogl" cx="${M2.fire.cx}" cy="140" rx="${night ? 84 : 60}" ry="38" fill="url(#${u}gl)"/></g>`;
  // saison (derrière Barza et le feu)
  s += `<g filter="url(#${u}ds)">${m2Season(u, sn)}</g>`;
  // Barza
  const { x: bx, y: by, s: bs } = M2.barza;
  s += '<g class="stork">' + origami('content', 'md').replace('<svg ', `<svg x="${bx}" y="${by}" width="${bs}" height="${bs}" `).replace(/<\/svg>$/, '<!--ACC--></svg>') + '</g>';
  if (moment !== 'jour' && theme !== 'ivoire') s += `<g style="opacity:calc(${tv(theme, 'dark')} * ${night ? .3 : .16})"><ellipse class="ogl" cx="104" cy="128" rx="34" ry="40" fill="url(#${u}gl)"/></g>`;
  s += m2Fire();
  s += m2Fall(sn, theme);
  s = s.replace(/(class="ohalo"[^>]*?) r="([\d.]+)"/g, (_, a, r) => `${a} r="${Math.min(+r, 52)}"`);
  return `<svg class="sc ${u}" viewBox="0 0 260 182" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs}${css}${s}</svg>`;
}
