/* Scène de Vulpița en origami à facettes (2026-12-18) : clairière verte, vigne (Vendange), étal du marché (Marché).
   Dépend de lib.js, persos.js, persos2.js, troupe.js, troupe2.js, scene.js, scene2.js (tri, blob, oLeaf, oStrip, hill, cloud, bird, star, poplar, rng, mix, P, f1, ell, vulpitaFlamme). */
function grapes(x, y, k, c, seed, leaf = '#4f8a3c') {
  const r = rng(seed); let s = oStrip('#6a4a34', [[x, y - 2 * k], [x + .6 * k, y - 4.4 * k]], .35 * k) + oLeaf(leaf, [x, y - 2.6 * k], [x + 4.6 * k, y - 4.8 * k], 1.8 * k);
  const rows = [[-3, 0, 3], [-2, 1.9, 3], [-1, 3.7, 2], [-.4, 5.3, 2], [0, 6.8, 1]];
  rows.forEach(([x0, dy, n], j) => { for (let i = 0; i < n; i++) { const cx = x + (x0 + i * 2.1) * k * .9, cy = y + dy * k; { const bc = mix(c, '#2b1f30', r() * .18); s += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(1.15 * k)}" fill="${bc}"/><circle cx="${f1(cx - .35 * k)}" cy="${f1(cy - .4 * k)}" r="${f1(.4 * k)}" fill="${mix(bc, '#fffdf8', .28)}"/>`; } } });
  return s;
}
function coin(x, y, k = 1, seed = 1) { return blob('#e9b43a', ell(x, y, 3 * k, 3 * k, 0, 8, .2), [x - .8 * k, y - .8 * k], 2 * k, seed, .5) + blob('#f6d06a', ell(x, y, 1.7 * k, 1.7 * k, 0, 6, .3), [x - .4 * k, y - .4 * k], 1 * k, seed + 1, .5); }
function apple(x, y, k = 1, c = '#c8433d', seed = 3) { return blob(c, ell(x, y, 2.2 * k, 2 * k, 0, 7, .3), [x - .7 * k, y - .7 * k], 1.6 * k, seed, .5) + oStrip('#6a4a34', [[x, y - 1.8 * k], [x + .3 * k, y - 3 * k]], .25 * k); }
function fern(x, y, h, c, seed, flip = 1) {
  const r = rng(seed); let s = '';
  const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([x + flip * Math.sin(t * 1.3) * h * .35, y - t * h]); }
  s += oStrip(mix(c, '#2b1f30', .2), pts, .35);
  for (let i = 1; i < 8; i++) { const [px, py] = pts[i], l = h * .28 * (1 - i / 10); s += oLeaf(c, [px, py], [px - l, py - l * .2 - r()], l * .22) + oLeaf(c, [px, py], [px + l, py - l * .3 - r()], l * .22); }
  return s;
}
function mushroom(x, y, k, c = '#c8433d') { return oStrip('#efe3c4', [[x, y], [x, y - 3 * k]], .9 * k) + blob(c, [[x - 3.4 * k, y - 2.6 * k], [x - 2 * k, y - 5 * k], [x, y - 5.8 * k], [x + 2 * k, y - 5 * k], [x + 3.4 * k, y - 2.6 * k]], [x - .5 * k, y - 4.2 * k], 2 * k, 7, .5) + `<circle cx="${f1(x - 1.2 * k)}" cy="${f1(y - 4.2 * k)}" r="${f1(.5 * k)}" fill="#f6eee2"/><circle cx="${f1(x + 1.3 * k)}" cy="${f1(y - 3.6 * k)}" r="${f1(.45 * k)}" fill="#f6eee2"/>`; }
function lantern(x, y, c, lit, u, i, k = 1) {
  const glow = lit ? `<circle class="vglw" style="animation-delay:${-i * .7}s;mix-blend-mode:screen" cx="${x}" cy="${f1(y + 4 * k)}" r="${9 * k}" fill="url(#${u}lg)"/>` : '';
  return `<g class="vlan" style="transform-origin:${x}px ${f1(y - 2)}px;animation-delay:${-i * .9}s">` + oStrip('#3a3448', [[x, y - 2], [x, y]], .25) + blob(lit ? mix(c, '#ffe7a0', .35) : c, ell(x, y + 4 * k, 2.8 * k, 3.6 * k, 0, 8, .2), [x - .8 * k, y + 3 * k], 2.4 * k, 60 + i, .5) + `<rect x="${f1(x - 1.6 * k)}" y="${f1(y - .2)}" width="${f1(3.2 * k)}" height=".8" fill="#3a3448"/><rect x="${f1(x - 1.6 * k)}" y="${f1(y + 7.4 * k)}" width="${f1(3.2 * k)}" height=".8" fill="#3a3448"/>` + glow + '</g>';
}
function stall(x, y) {
  // étal du marché : piliers, auvent rayé vert/crème, comptoir, cagettes, balance, ardoise de prix
  let s = oStrip('#7a5236', [[x, y], [x, y - 26]], .9) + oStrip('#7a5236', [[x + 40, y], [x + 40, y - 26]], .9);
  for (let i = 0; i < 6; i++) {
    const a = x - 3 + i * 7.67, b = a + 7.67, c = i % 2 ? '#f6eee2' : '#3f8a4e';
    s += tri(c, [a, y - 33, 2], [b, y - 33, 2], [b, y - 26, 0], .95) + tri(c, [a, y - 33, 2], [b, y - 26, 0], [a, y - 26, 0], 1.02);
    s += tri(c, [a, y - 26, 0], [b, y - 26, 0], [(a + b) / 2, y - 23, 1], .8);
  }
  s += [x + 2, x + 17, x + 32].map(q => `<polygon points="${P([[q + 1.2, y - 31.6], [q + 2.2, y - 30.4], [q + 1.2, y - 29.2], [q + .2, y - 30.4]])}" fill="#c8433d"/>`).join('');
  s += blob('#9a6a3e', [[x - 2, y - 11], [x + 42, y - 11], [x + 42, y - 3], [x - 2, y - 3]], [x + 20, y - 8], 2.5, 51, .5);
  s += oStrip('#7a5236', [[x - 2, y - 11], [x + 42, y - 11]], .7);
  s += blob('#c9933a', [[x + 1, y - 15], [x + 13, y - 15], [x + 12, y - 11], [x + 2, y - 11]], [x + 7, y - 13], 1.5, 52, .5);
  s += grapes(x + 4, y - 17, .55, '#6a3a6e', 53) + grapes(x + 9.5, y - 17.5, .55, '#7a4a7e', 54);
  s += blob('#c9933a', [[x + 26, y - 15], [x + 38, y - 15], [x + 37, y - 11], [x + 27, y - 11]], [x + 32, y - 13], 1.5, 55, .5);
  [[28.6, -15.6], [31.6, -16.2], [34.6, -15.6], [30, -17.8], [33.2, -18]].forEach(([dx, dy], i) => s += apple(x + dx, y + dy, .7, i % 3 ? '#c8433d' : '#e0a23c', 56 + i));
  s += oStrip('#5d5772', [[x + 20, y - 11], [x + 20, y - 20]], .4) + oStrip('#5d5772', [[x + 15, y - 20], [x + 25, y - 20]], .3);
  s += tri('#c9963a', [x + 13.4, y - 16, 0], [x + 16.6, y - 16, 0], [x + 15, y - 17.4, 1]) + tri('#c9963a', [x + 23.4, y - 15.4, 0], [x + 26.6, y - 15.4, 0], [x + 25, y - 16.8, 1]);
  s += blob('#3a4a3c', [[x + 44, y - 18], [x + 53, y - 18], [x + 53, y - 9], [x + 44, y - 9]], [x + 48, y - 14], 1, 57, .5) + oStrip('#7a5236', [[x + 45, y - 9], [x + 44, y]], .35) + oStrip('#7a5236', [[x + 52, y - 9], [x + 53, y]], .35);
  s += `<text x="${x + 48.5}" y="${y - 12.2}" font-family="Plus Jakarta Sans,Arial" font-weight="800" font-size="3.4" text-anchor="middle" fill="#f6eee2">5 lei</text><text x="${x + 48.5}" y="${y - 9.8}" font-family="Plus Jakarta Sans,Arial" font-weight="600" font-size="2.2" text-anchor="middle" fill="#cfe3c4">kg</text>`;
  s += coin(x + 18, y - 12.4, .6, 58) + coin(x + 21.4, y - 12.8, .6, 60) + `<polygon class="vspk" points="${P([[x + 21.6, y - 16], [x + 22.3, y - 14.6], [x + 21.6, y - 13.2], [x + 20.9, y - 14.6]])}" fill="#fff6c8"/>`;
  return s;
}
function den(x, y) {
  // terrier de Vulpița sous les racines : petite porte ronde verte
  let s = blob('#6a5a3c', [[x - 16, y], [x - 12, y - 10], [x - 4, y - 15], [x + 6, y - 14], [x + 14, y - 8], [x + 18, y]], [x, y - 8], 5, 71, .5);
  s += blob('#2f3a2a', ell(x + 1, y - 4.6, 6.4, 5.6, 0, 10, .2), [x + 1, y - 5], 1, 72, .5);
  s += blob('#3f8a4e', ell(x + 1, y - 4.2, 5.2, 4.6, 0, 10, .2), [x, y - 5], 2.5, 73, .5);
  s += `<circle cx="${x + 4}" cy="${y - 4}" r=".7" fill="#f2c94e"/>` + [-3, 0, 3].map(d => `<line x1="${x + 1 + d}" y1="${y - 8.4}" x2="${x + 1 + d}" y2="${y - .4}" stroke="#2f6a3a" stroke-width=".35"/>`).join('');
  s += oStrip('#7a5236', [[x - 14, y - 2], [x - 20, y - 6]], 1.2) + oStrip('#7a5236', [[x + 16, y - 2], [x + 23, y - 4]], 1.1);
  return s;
}
function barrelV(x, y, k) { return blob('#9a6a3e', [[x - 4 * k, y - 9 * k], [x + 4 * k, y - 9 * k], [x + 5 * k, y - 4.5 * k], [x + 4 * k, y], [x - 4 * k, y], [x - 5 * k, y - 4.5 * k]], [x - .6 * k, y - 6 * k], 3 * k, 210 + Math.round(x), .5) + [-7.4, -4.5, -1.6].map(d => oStrip('#5a4a3a', [[x - 4.6 * k, y + d * k], [x + 4.6 * k, y + d * k]], .35 * k)).join(''); }

function vulpScene(moment = 'jour', cl = null) {
  const u = 'vp' + moment + (cl || ''), night = moment === 'nuit', eve = moment === 'soir';
  const sky = night ? ['#173a35', '#2f5a48'] : eve ? ['#9cc7a0', '#f2deaa'] : ['#bfe3c6', '#eef5dc'];
  const FILT = `filter="url(#${u}ds)"`;
  const defs = `<defs>
<linearGradient id="${u}sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
<radialGradient id="${u}lg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".95"/><stop offset=".5" stop-color="#ffd25a" stop-opacity=".35"/><stop offset="1" stop-color="#ffc040" stop-opacity="0"/></radialGradient>
<radialGradient id="${u}sg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbd8" stop-opacity=".85"/><stop offset="1" stop-color="#fffbd8" stop-opacity="0"/></radialGradient>
<radialGradient id="${u}ff" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e8ff9a" stop-opacity="1"/><stop offset=".4" stop-color="#b8f060" stop-opacity=".5"/><stop offset="1" stop-color="#9ae040" stop-opacity="0"/></radialGradient>
<filter id="${u}ds" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx=".6" dy="1.1" stdDeviation=".8" flood-color="#14281e" flood-opacity=".32"/></filter>
<filter id="${u}pp" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .07 0" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="gi"/><feBlend in="SourceGraphic" in2="gi" mode="multiply"/></filter>
<mask id="${u}mo"><rect width="260" height="182" fill="#fff"/><circle cx="213" cy="35" r="11.5" fill="#000"/></mask>
</defs>`;
  const css = `<style>
.${u} .vcl1{animation:${u}c 26s ease-in-out infinite alternate}.${u} .vcl2{animation:${u}c 34s ease-in-out infinite alternate-reverse}
.${u} .vrays{transform-origin:206px 44px;animation:${u}r 60s linear infinite}
.${u} .vlan{animation:${u}sw 3.4s ease-in-out infinite alternate}
.${u} .vglw{animation:${u}gl 1.8s ease-in-out infinite alternate}
.${u} .vtr{transform-box:fill-box;transform-origin:50% 100%;animation:${u}t 5s ease-in-out infinite alternate}
.${u} .vvx{transform-box:fill-box;transform-origin:50% 0%;animation:${u}t 4s ease-in-out infinite alternate-reverse}
.${u} .vfox{transform-box:fill-box;transform-origin:50% 100%;animation:${u}br 3.2s ease-in-out infinite}
.${u} .vdrop{animation:${u}dr 4.6s cubic-bezier(.5,0,.8,.6) infinite}
.${u} .vbf{animation:${u}bf 6s ease-in-out infinite alternate}
.${u} .vwg{transform-box:fill-box;transform-origin:50% 50%;animation:${u}w .26s ease-in-out infinite alternate}
.${u} .vfly{animation:${u}fl 5s ease-in-out infinite alternate}
.${u} .vfg{animation:${u}gl 1.3s ease-in-out infinite alternate}
.${u} .vspk{transform-box:fill-box;transform-origin:50% 50%;animation:${u}k 2.2s ease-in-out infinite}
.${u} .vlf{animation:${u}lf 9s linear infinite}
.${u} .vbd{animation:${u}b 24s linear infinite}
.${u} .vstr{animation:${u}gl 2.6s ease-in-out infinite alternate}
.${u} .vwat{stroke-dasharray:6 10;animation:${u}wa 2.4s linear infinite}
.${u} .vzz{animation:${u}zz 2.4s ease-in-out infinite}
@keyframes ${u}zz{0%,100%{opacity:.2;transform:translateY(0)}50%{opacity:1;transform:translateY(-2px)}}
@keyframes ${u}c{to{transform:translateX(14px)}}
@keyframes ${u}r{to{transform:rotate(360deg)}}
@keyframes ${u}sw{0%{transform:rotate(-5deg)}100%{transform:rotate(5deg)}}
@keyframes ${u}gl{0%{opacity:.45}100%{opacity:1}}
@keyframes ${u}t{0%{transform:rotate(-1.2deg)}100%{transform:rotate(1.2deg)}}
@keyframes ${u}br{0%,100%{transform:translateY(0) scaleY(1)}50%{transform:translateY(.4px) scaleY(.985)}}
@keyframes ${u}dr{0%,62%{transform:translate(0,0);opacity:0}64%{opacity:1}86%{transform:translate(-2px,26px);opacity:1}90%,100%{transform:translate(-2px,26px);opacity:0}}
@keyframes ${u}bf{0%{transform:translate(0,0)}33%{transform:translate(12px,-8px)}66%{transform:translate(-5px,-13px)}100%{transform:translate(15px,-3px)}}
@keyframes ${u}w{to{transform:scaleY(.35)}}
@keyframes ${u}fl{0%{transform:translate(0,0)}50%{transform:translate(6px,-5px)}100%{transform:translate(-4px,-9px)}}
@keyframes ${u}k{0%,100%{transform:scale(.3);opacity:0}50%{transform:scale(1.3);opacity:1}}
@keyframes ${u}lf{0%{transform:translate(0,0) rotate(0)}100%{transform:translate(var(--dx),190px) rotate(var(--r))}}
@keyframes ${u}b{0%{transform:translate(-30px,4px)}100%{transform:translate(300px,-10px)}}
@keyframes ${u}wa{to{stroke-dashoffset:-16}}
@media(prefers-reduced-motion:reduce){.${u} *{animation:none!important}}
.rm .${u} *{animation:none!important}
</style>`;
  let s = `<rect width="260" height="182" fill="url(#${u}sk)"/><polygon points="0,0 150,0 60,120 0,120" fill="#fffdf8" opacity="${night ? .03 : .1}"/>`;
  if (night) {
    [[24, 30, 1.1], [64, 22, .8], [104, 40, 1], [150, 18, .9], [176, 36, .7], [236, 22, 1.1], [126, 58, .6], [200, 64, .7], [44, 56, .7]].forEach(([x, y, k], i) => s += `<g class="vstr" style="animation-delay:${-i * .4}s">${star(x, y, k)}</g>`);
    s += `<circle cx="206" cy="40" r="30" fill="url(#${u}sg)" opacity=".3"/><g mask="url(#${u}mo)">` + blob('#f3ead2', ell(206, 40, 13, 13, 0, 10, .2), [203, 37], 6, 8, .5) + '</g>';
  } else {
    s += `<circle cx="206" cy="44" r="${eve ? 40 : 34}" fill="url(#${u}sg)"/>`;
    const col = eve ? '#f2a85a' : '#f4d46a';
    let rays = ''; for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * Math.PI, L = 30 * (i % 2 ? .78 : 1); rays += tri(col, [206 + Math.cos(a - .08) * 18, 44 + Math.sin(a - .08) * 18, 0], [206 + Math.cos(a) * 19, 44 + Math.sin(a) * 19, 1.5], [206 + Math.cos(a) * L, 44 + Math.sin(a) * L, 0]) + tri(col, [206 + Math.cos(a) * 19, 44 + Math.sin(a) * 19, 1.5], [206 + Math.cos(a + .08) * 18, 44 + Math.sin(a + .08) * 18, 0], [206 + Math.cos(a) * L, 44 + Math.sin(a) * L, 0], .9); }
    s += `<g class="vrays">${rays}</g>` + blob(col, ell(206, 44, 15, 15, 0, 14, .1), [202, 40], 12, 41, .6) + blob(mix(col, '#fff6d8', .3), ell(206, 44, 8, 8, 0, 10, .3), [204, 42], 6, 42, .5);
  }
  const cc = night ? '#5f8a76' : '#fbf6ee';
  s += `<g class="vcl1">${cloud(60, 36, 1.1, 3).replace(/#fbf6ee/g, cc)}</g><g class="vcl2">${cloud(140, 28, .75, 6).replace(/#fbf6ee/g, cc)}</g>`;
  if (!night) s += `<g class="vbd"><g transform="translate(0 48)">${bird(0, 0, 1)}${bird(9, -4, .8)}</g></g>`;
  // collines vertes en 3 couches, bosquets et peupliers
  const G1 = night ? '#2f5a4a' : '#9cc9a0', G2 = night ? '#2a5a3e' : '#76b46a', G3 = night ? '#2f6a3c' : '#8cc46a';
  s += `<g ${FILT}>${hill(G1, [[-4, 84], [28, 72], [64, 80], [100, 66], [146, 78], [186, 68], [226, 80], [264, 70]], 140, 2, 6)}</g>`;
  { const r = rng(333); let fo = ''; [[70, 140, 80], [150, 200, 80], [206, 262, 84]].forEach(([a, b, y]) => { for (let x = a; x < b; x += 5 + r() * 3) { const h = 5 + r() * 4; fo += blob(night ? (r() < .5 ? '#24503a' : '#2a5a40') : (r() < .5 ? '#5f9f62' : '#6fae6a'), ell(x, y - h * .5 + r() * 3, h * .55, h * .6, 0, 7, r()), [x - 1, y - h * .7], 2, 400 + Math.round(x), .5); } }); s += `<g ${FILT}>${fo}</g>`; }
  const popC = night ? '#24503a' : '#4f8f5a';
  s += `<g ${FILT}>${[[92, 72, 15], [98, 74, 11], [178, 70, 14], [240, 76, 16], [246, 78, 11]].map(([x, y, h], i) => poplar(x, y, h, popC, 60 + i)).join('')}</g>`;
  // colline de vigne (Vendange)
  s += `<g ${FILT}>${hill(G2, [[-4, 106], [30, 96], [74, 102], [118, 90], [164, 98], [210, 92], [264, 100]], 170, 5, 7)}</g>`;
  let vn = '';
  for (let row = 0; row < 4; row++) {
    const y = 104 + row * 7.5, x0 = 96 + row * 3, x1 = 196 - row * 2, sl = -5;
    const yy = x => y + sl * (x - x0) / (x1 - x0);
    vn += oStrip('#6a4a34', [[x0, yy(x0) - 3.6], [x1, yy(x1) - 3.6]], .22);
    for (let x = x0; x < x1; x += 8) vn += oStrip('#7a5a3e', [[x, yy(x) + 2], [x, yy(x) - 4.4]], .38);
    const r = rng(700 + row);
    for (let x = x0 + 1; x < x1 - 1; x += 3.2) vn += oLeaf(night ? (r() < .5 ? '#2f6a3a' : '#3a7a40') : (r() < .5 ? '#4f8a3c' : '#62a04a'), [x, yy(x) - 1], [x + (r() - .5) * 6, yy(x) - 4.6 - r() * 2], 1.9 + r() * .6);
    if (cl !== 'ferme') for (let x = x0 + 4; x < x1 - 2; x += 7 + r() * 3) vn += grapes(x, yy(x) + .4, .48 + row * .08, row % 2 ? '#6a3a6e' : '#7a4a7e', 200 + row * 30 + Math.round(x), night ? '#2f6a3a' : '#4f8a3c');
  }
  s += `<g ${FILT}>${vn}</g>`;
  // ruisseau
  s += `<path d="M150,134 C170,130 186,138 206,132 S240,128 264,134 L264,142 C240,136 214,144 194,142 S164,138 150,140Z" fill="${night ? '#2c5a60' : '#8fcfc4'}"/><path class="vwat" d="M156,137 C176,133 196,141 216,135 S246,132 262,137" fill="none" stroke="#e8fbf4" stroke-opacity=".7" stroke-width=".7" stroke-linecap="round"/>`;
  // sol proche + chemin vers l'étal
  s += `<g ${FILT}>${hill(G3, [[-4, 142], [44, 136], [96, 142], [150, 136], [204, 142], [264, 138]], 182, 9, 5)}</g>`;
  s += `<polygon points="${P([[96, 182], [118, 170], [150, 162], [176, 158], [182, 160], [156, 168], [130, 178], [118, 182]])}" fill="${night ? '#5a5a3c' : '#d9c79a'}"/>`;
  // grand noyer à gauche + lanternes + terrier
  const tr = '#7a5236';
  let tree = `<g ${FILT}>${oStrip(tr, [[28, 150], [31, 120], [36, 94]], 4)}${oStrip(tr, [[32, 116], [56, 96]], 2.2)}${oStrip(tr, [[31, 110], [12, 94]], 2)}${oStrip(tr, [[36, 96], [28, 76]], 1.5)}${oStrip(tr, [[36, 95], [50, 78]], 1.5)}</g><g ${FILT}>`;
  const T = night ? ['#1f4a32', '#2a5c3a', '#336a42'] : ['#2f7a44', '#46914e', '#5ea85a'];
  tree += blob(T[0], ell(34, 70, 40, 27, -4, 13, .2), [28, 64], 12, 11, .5) + blob(T[1], ell(62, 82, 18, 13, 10, 9, .3), [59, 78], 7, 4, .5) + blob(T[1], ell(8, 84, 17, 12, -8, 9, .1), [6, 80], 6, 7, .5) + blob(T[2], ell(38, 56, 22, 13, 0, 9, .1), [34, 52], 7, 13, .5) + blob(T[0], ell(22, 90, 13, 8, 0, 8, .2), [20, 88], 5, 23, .5) + '</g>';
  tree += [[58, 98, 6], [44, 92, 7], [14, 98, 5], [68, 90, 5]].map(([x, y, l], i) => oStrip('#3a3448', [[x, y - l], [x, y - 2]], .2) + lantern(x, y, ['#3f8a4e', '#e9b43a', '#c8433d', '#6fb05a'][i % 4], (night || eve) && !cl, u, i)).join('');
  s += `<g class="vtr">${tree}</g>`;
  s += `<g ${FILT}>${den(30, 158)}</g>`;
  // étal du marché (Marché), plus grand et proche
  s += `<g ${FILT}><g transform="translate(190 170) scale(1.3) translate(-190 -170)">${stall(190, 170)}</g></g>`;
  s += `<path d="M185,128 Q212,136 243,127" fill="none" stroke="${night ? '#8aa08a' : '#5a4a3a'}" stroke-width=".35"/>` + [[192, 130.6], [202, 133], [212, 133.6], [222, 132.6], [232, 130]].map(([x, y], i) => lantern(x, y, ['#e9b43a', '#3f8a4e', '#c8433d'][i % 3], (night || eve) && !cl, u, i + 4, .7)).join('');
  // hautes herbes
  { const r = rng(616); let gr = ''; for (let i = 0; i < 46; i++) { const x = r() * 260, y = 150 + r() * 32; if (x > 66 && x < 146 && y < 172) continue; gr += oLeaf(night ? '#2f6a3c' : (r() < .5 ? '#5aa04a' : '#79b858'), [x, y], [x + (r() - .5) * 4, y - 5 - r() * 5], .7); } s += gr; }
  // premier plan : fougères, champignons, trèfles, panier de raisin, raisins et pièces
  let fg = fern(4, 182, 24, night ? '#2f6a3c' : '#4f9a5a', 301) + fern(16, 182, 17, night ? '#2a5c36' : '#5aa05a', 302, -1) + fern(250, 182, 22, night ? '#2f6a3c' : '#4f9a5a', 303, -1) + fern(260, 182, 15, night ? '#2a5c36' : '#5aa05a', 304);
  fg += barrelV(160, 156, 1.1) + barrelV(171, 158, 1) + grapes(165, 146, .6, '#6a3a6e', 87);
  fg += [[100, 168], [112, 172], [150, 178], [176, 170], [40, 176], [70, 178], [236, 176]].map(([x, y]) => daisy(x, y, 1)).join('');
  fg += mushroom(58, 170, 1.1) + mushroom(64, 172, .8, '#e0782f') + mushroom(168, 176, .9);
  fg += blob('#9a6a3e', [[120, 162], [144, 162], [141, 174], [123, 174]], [132, 166], 3, 81, .5) + [124, 130, 136].map(x => `<line x1="${x}" y1="163" x2="${x + .6}" y2="173.6" stroke="#7a4a32" stroke-width=".5"/>`).join('') + `<path d="M122,162 Q132,150 142,162" fill="none" stroke="#7a4a32" stroke-width="1.2"/>`;
  fg += grapes(126, 159, .8, '#6a3a6e', 82) + grapes(133, 158, .85, '#7a4a7e', 83) + grapes(139, 160, .7, '#6a3a6e', 84);
  fg += grapes(152, 174, .55, '#7a4a7e', 85) + coin(108, 176, .7, 86) + coin(112, 178, .6, 88);
  for (let i = 0; i < 14; i++) { const r = rng(500 + i), x = 70 + r() * 180, y = 166 + r() * 14; fg += [0, 1, 2].map(k => oLeaf(night ? '#3f7a44' : '#6ab45a', [x, y], [x + Math.cos(k * 2.1 - 1.6) * 2.2, y + Math.sin(k * 2.1 - 1.6) * 2.2], .9)).join(''); }
  s += `<g ${FILT}>${fg}</g>`;
  // grains qui tombent de la vigne vers le panier (Vendange)
  if (!cl) s += [[130, 128, 0], [136, 125, -1.6], [126, 131, -3.1]].map(([x, y, d]) => `<g class="vdrop" style="animation-delay:${d}s">${blob('#7a4a7e', ell(x, y, 1.3, 1.3, 0, 6, .2), [x - .4, y - .4], 1.2, 90, .5)}</g>`).join('');
  // Vulpița sur un billot devant son terrier
  s += `<g ${FILT}>${blob('#9a6a45', ell(84, 162, 10, 3, 0, 9, .2), [84, 161], 2, 91, .5)}${blob('#8a5a38', [[74, 162], [94, 162], [94, 170], [74, 170]], [84, 165], 2, 92, .5)}<ellipse cx="84" cy="162" rx="6.5" ry="1.9" fill="#d8b88a"/></g>`;
  const fox = vulpitaFlamme('content').replace('<svg ', `<svg x="54" y="96" width="66" height="70" `);
  const zz = (x, y, k = 1) => [['z', 0, 0, 5], ['z', 7, -9, 6.5], ['Z', 15, -19, 8]].map(([t, dx, dy, fs], i) => `<text class="vzz" style="animation-delay:${i * .6}s" x="${x + dx * k}" y="${y + dy * k}" font-family="Plus Jakarta Sans,Arial" font-weight="800" font-size="${fs * k * 1.7}" fill="#fffdf8" stroke="#2f4a5a" stroke-width=".9" paint-order="stroke">${t}</text>`).join('');
  if (cl !== 'ferme') s += `<g class="vfox">${fox}</g>`;
  if (cl === 'sieste') s += zz(100, 110);
  if (cl === 'ferme') s += zz(36, 146, .8);
  if (cl) {
    // panier couvert d'un torchon brodé, étal bâché, ardoise « Închis »
    s += `<g ${FILT}>${blob('#f6eee2', [[118, 160], [146, 160], [144, 166], [120, 166]], [132, 161], 2, 93, .5)}${lozRow(122, 142, 163, .9, '#c8433d', 4)}</g>`;
    s += `<g ${FILT}>${blob('#f1e6d2', [[186, 152], [246, 152], [248, 168], [184, 168]], [214, 156], 2, 94, .5)}${lozRow(190, 242, 160, 1.1, '#c8433d', 6.5)}</g>`;
    s += `<g ${FILT}>${oStrip('#5a4a3a', [[206, 122], [212, 116], [218, 122]], .25)}${blob('#3a4a3c', [[200, 122], [224, 122], [224, 136], [200, 136]], [212, 128], 1, 95, .5)}<text x="212" y="129" font-family="Plus Jakarta Sans,Arial" font-weight="800" font-size="5.2" text-anchor="middle" fill="#f6eee2">Închis</text><text x="212" y="134" font-family="Plus Jakarta Sans,Arial" font-weight="600" font-size="3.2" text-anchor="middle" fill="#cfe3c4">revin mâine</text></g>`;
  }
  // vigne de premier plan qui pend en haut à droite (profondeur)
  { let fr = oStrip('#6a4a34', [[196, -2], [220, 7], [246, 3], [264, 11]], .9); const r = rng(818); [[204, 2], [214, 6], [224, 7], [236, 4], [248, 6], [258, 10]].forEach(([x, y], i) => { fr += oLeaf(night ? '#2a5c36' : (i % 2 ? '#3f8a4e' : '#4f9a5a'), [x, y], [x + (r() - .5) * 8, y + 10 + r() * 4], 4.4); }); fr += grapes(230, 13, 1.2, '#6a3a6e', 830, '#3f8a4e') + grapes(254, 17, 1, '#7a4a7e', 831, '#4f9a5a'); s += `<g class="vvx" ${FILT}>${fr}</g>`; }
  if (night) s += `<rect width="260" height="182" fill="#0d2a26" opacity=".26" style="mix-blend-mode:multiply"/>`;
  if (cl) s += `<rect width="260" height="182" fill="#3a4a7a" opacity=".16" style="mix-blend-mode:multiply"/>`;
  if (eve) s += `<rect width="260" height="182" fill="#e8a050" opacity=".12" style="mix-blend-mode:multiply"/>`;
  // particules : papillons de jour, lucioles le soir et la nuit, feuilles qui tombent
  let pt = '';
  if (!night) [[150, 122, '#f2c13e'], [212, 112, '#f3b6c4'], [104, 130, '#fbf6ee'], [66, 112, '#b8e08a']].forEach(([x, y, c], i) => pt += `<g transform="translate(${x} ${y})"><g class="vbf" style="animation-delay:${-i * 1.6}s"><g class="vwg">${tri(c, [0, 0, 1], [-3, -2.6, 0], [-2.6, 1, 0])}${tri(c, [0, 0, 1], [3, -2.6, 0], [2.6, 1, 0], .85)}</g></g></g>`);
  if (night || eve) { const r = rng(777); for (let i = 0; i < (night ? 24 : 10); i++) { const x = 20 + r() * 230, y = 80 + r() * 90; pt += `<g class="vfly" style="animation-delay:${f1(-r() * 5)}s;animation-duration:${f1(4 + r() * 3)}s"><circle class="vfg" style="animation-delay:${f1(-r() * 1.3)}s" cx="${f1(x)}" cy="${f1(y)}" r="${f1(2.4 + r() * 1.5)}" fill="url(#${u}ff)"/><circle cx="${f1(x)}" cy="${f1(y)}" r=".55" fill="#f4ffc0"/></g>`; } }
  { const r = rng(909); for (let i = 0; i < 9; i++) { const x = r() * 120, dur = 8 + r() * 6; pt += `<g transform="translate(${f1(x)} 60)"><g class="vlf" style="animation-duration:${f1(dur)}s;animation-delay:${f1(-r() * dur)}s;--dx:${f1(30 + r() * 50)}px;--r:${f1((r() - .5) * 600)}deg">${oLeaf(['#5ea85a', '#8cc46a', '#e6c04a'][i % 3], [0, -2.2], [0, 2.2], 1.3)}</g></g>`; } }
  s += pt;
  return `<svg class="sc ${u}" viewBox="0 0 260 182" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs}${css}<g filter="url(#${u}pp)">${s}</g></svg>`;
}
