/* Illustrations des pages (cœur et suggestions), en origami à facettes. Dépend des libs origami et de vulp.js. */
const SVGW = (vb, inner, cls = '') => `<svg class="art ${cls}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><filter id="ads" x="-15%" y="-15%" width="130%" height="140%"><feDropShadow dx=".6" dy="1.1" stdDeviation=".8" flood-color="#2a1a20" flood-opacity=".3"/></filter><radialGradient id="aglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient></defs>${inner}</svg>`;
const place = (svg, x, y, w, h) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
const heartP = (x, y, k, c = '#e5484d') => blob(c, [[x, y + 4 * k], [x - 4.6 * k, y - .4 * k], [x - 4.4 * k, y - 3.4 * k], [x - 2.2 * k, y - 4.6 * k], [x, y - 2.8 * k], [x + 2.2 * k, y - 4.6 * k], [x + 4.4 * k, y - 3.4 * k], [x + 4.6 * k, y - .4 * k]], [x - 1 * k, y - 1.6 * k], 2.4 * k, 77, .5);
const paperBg = (c1, c2, seed) => { const r = rng(seed); let s = `<rect width="260" height="182" fill="${c1}"/>`; for (let i = 0; i < 14; i++) { const x = r() * 280 - 10, y = r() * 200 - 10, w = 40 + r() * 70; s += tri(r() < .5 ? c1 : c2, [x, y, 0], [x + w, y + r() * 30, 0], [x + r() * w, y + w * .7, 4], .9 + r() * .2); } return s; };
function lbl(x, y, t, c = '#2b1d12', bg = '#fffdf8', fs = 6) { const w = t.length * fs * .56 + 5; return `<g><rect x="${f1(x - w / 2)}" y="${f1(y - fs * .85)}" width="${f1(w)}" height="${f1(fs * 1.35)}" rx="${f1(fs * .67)}" fill="${bg}" opacity=".95"/><text x="${x}" y="${f1(y + fs * .2)}" font-family="Plus Jakarta Sans,Arial" font-weight="800" font-size="${fs}" text-anchor="middle" fill="${c}">${t}</text></g>`; }

/* ---------- pages « regagner un cœur » ---------- */
const GAME_ART = {
  vendange() {
    // fond : la scène de Vulpita ; des grappes tombent dans le panier, un cœur jaillit à chaque prise
    const bg = vulpScene('jour').replace('<svg ', '<svg width="260" height="182" ');
    const words = ['casă', 'pom', 'carte', 'scaun', 'mamă'];
    let o = '';
    words.forEach((w, i) => { const x = 112 + (i % 3) * 12 + (i > 2 ? 6 : 0); o += `<g class="a-fall" style="--d:${i * .55}s;--x:${132 - x}px"><g transform="translate(${x} 18)">${grapes(0, 0, 1.1, i % 2 ? '#6a3a6e' : '#7a4a7e', 900 + i, '#4f8a3c')}${lbl(0, 13, w, '#2f4a2a', '#f1f8e8', 5.4)}</g></g>`; });
    o += [0, 1, 2, 3, 4].map(i => `<g class="a-hpop" style="--d:${i * .55 + .95}s"><g transform="translate(132 148)">${heartP(0, 0, 1.2)}</g></g>`).join('');
    return SVGW('0 0 260 182', bg + o);
  },
  marche() {
    // zoom sur l'étal du soir : des pièces tombent sur le comptoir, l'ardoise se balance
    const bg = vulpScene('soir').replace('<svg ', '<svg width="260" height="182" ');
    let o = '';
    [[208, 1], [214, .9], [220, 1.1], [226, .85], [217, 1]].forEach(([x, k], i) => o += `<g class="a-coin" style="--d:${i * .32}s"><g transform="translate(${x} 0)">${coin(0, 152 - i * 1.2, k * 1.1, 600 + i)}</g></g>`);
    o += `<g class="a-hpop" style="--d:1.9s"><g transform="translate(218 140)">${heartP(0, 0, 1.4)}</g></g>`;
    o += `<g class="a-tag"><g transform="translate(240 106)">${oStrip('#5a4a3a', [[0, -6], [0, -2.6]], .2)}${lbl(0, 0, 'zece lei', '#2b1d12', '#f6d06a', 4.6)}</g></g>`;
    o += place(vulpitaFlamme('content'), 150, 112, 44, 47);
    return SVGW('150 86 110 77', bg + o);
  },
  drum() {
    // Chișinău en papier plié : le chemin se dessine, le trolleybus le suit, un cœur attend au bout
    let s = paperBg('#cfe0f0', '#bcd2ea', 11);
    s += `<g filter="url(#ads)">${hill('#9cc9a0', [[-4, 92], [60, 84], [140, 90], [200, 80], [264, 88]], 182, 3, 6)}</g>` + `<g filter="url(#ads)">${hill('#b7d89a', [[-4, 140], [70, 132], [150, 138], [264, 130]], 182, 5, 4)}</g>`;
    const H = [[70, 80, 20, 14, '#f4efe4', '#c9773f'], [96, 70, 16, 18, '#e6eef2', '#3f5fa8'], [118, 84, 22, 12, '#f4efe4', '#b8693a'], [150, 66, 14, 24, '#f6eee2', '#5d5772'], [170, 82, 20, 14, '#e6eef2', '#c8433d'], [196, 72, 18, 18, '#f4efe4', '#4f9a5a'], [222, 86, 16, 12, '#e6eef2', '#c9773f']];
    s += `<g filter="url(#ads)">${H.map(([x, y, w, h, a, b]) => house(x, y, w, h, a, b)).join('')}</g>`;
    s += `<path d="M20,150 C60,150 70,120 110,118 S160,132 190,112 S230,98 238,92" fill="none" stroke="#f6eee2" stroke-width="7" stroke-linecap="round"/>`;
    const PD = 'M20,150 C60,150 70,120 110,118 S160,132 190,112 S230,98 238,92';
    s += `<mask id="adm"><path class="a-mpath" pathLength="100" d="${PD}" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="100" stroke-dashoffset="0"/></mask><path mask="url(#adm)" d="${PD}" fill="none" stroke="#c8433d" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="3 3.4"/>`;
    const bus = blob('#e9b43a', [[-9, -5], [9, -5], [10, 3], [-10, 3]], [0, -1], 2, 601, .5) + `<rect x="-7" y="-3.4" width="4" height="2.6" fill="#cfe3ee"/><rect x="-1.5" y="-3.4" width="4" height="2.6" fill="#cfe3ee"/><rect x="4" y="-3.4" width="3.4" height="2.6" fill="#cfe3ee"/><circle cx="-6" cy="3.4" r="1.6" fill="#3a3448"/><circle cx="6" cy="3.4" r="1.6" fill="#3a3448"/><line x1="-3" y1="-5" x2="-8" y2="-12" stroke="#3a3448" stroke-width=".5"/><line x1="0" y1="-5" x2="-5" y2="-12" stroke="#3a3448" stroke-width=".5"/>`;
    s += `<g class="a-bus" style="offset-path:path('M20,150 C60,150 70,120 110,118 S160,132 190,112 S230,98 238,92')">${bus}</g>`;
    s += `<g class="a-pin"><g transform="translate(238 82)">${heartP(0, 0, 1.6)}${oStrip('#c8433d', [[0, 4], [0, 10]], .5)}</g></g>`;
    s += place(allyM('nicu', 'content'), -4, 86, 84, 94);
    return SVGW('0 0 260 182', s);
  },
  placinte() {
    // la plăcintă gonfle, la vapeur dessine un cœur, la farine vole
    let s = paperBg('#f3dcb4', '#ecd0a0', 21);
    s += `<g filter="url(#ads)">${blob('#9a6a3e', [[60, 140], [250, 140], [250, 150], [60, 150]], [150, 144], 3, 701, .5)}${oStrip('#7a4a32', [[70, 150], [70, 182]], 2)}${oStrip('#7a4a32', [[240, 150], [240, 182]], 2)}</g>`;
    s += `<g filter="url(#ads)">${blob('#dde6ea', ell(160, 138, 46, 7, 0, 12, .2), [160, 136], 2, 702, .5)}</g>`;
    s += `<g class="a-puff"><g transform="translate(120 102) scale(2)" filter="url(#ads)">${placinta()}</g></g>`;
    s += `<g filter="url(#ads)">${oStrip('#d9b07a', [[200, 136], [236, 126]], 2.4)}${oStrip('#b9823e', [[196, 137], [202, 135]], 2.6)}${oStrip('#b9823e', [[234, 127], [240, 125]], 2.6)}</g>`;
    s += `<path class="a-steam" d="M150,96 C140,80 160,74 150,58" fill="none" stroke="#fffdf8" stroke-width="3" stroke-linecap="round" opacity=".8"/><path class="a-steam a-s2" d="M170,96 C180,80 160,74 170,58" fill="none" stroke="#fffdf8" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
    s += `<g class="a-hpop a-steamheart" style="--d:1.2s"><g transform="translate(160 48)">${heartP(0, 0, 2.2)}</g></g>`;
    { const r = rng(55); for (let i = 0; i < 12; i++) s += `<circle class="a-flour" style="--d:${f1(r() * 2)}s;--dx:${f1((r() - .5) * 30)}px" cx="${f1(120 + r() * 80)}" cy="${f1(130 + r() * 8)}" r="${f1(.8 + r())}" fill="#fffdf8"/>`; }
    s += place(allyM('bunica', 'content'), -6, 70, 98, 110);
    return SVGW('0 0 260 182', s);
  },
  cosuri() {
    // les mots volent dans le bon panier : -e à gauche, -uri à droite
    let s = paperBg('#e4dcf2', '#d6cce8', 31);
    s += `<g filter="url(#ads)">${hill('#b8d8a0', [[-4, 152], [80, 146], [180, 150], [264, 144]], 182, 4, 4)}</g>`;
    const bask = (x, t) => `<g filter="url(#ads)">${blob('#9a6a3e', [[x - 22, 128], [x + 22, 128], [x + 17, 158], [x - 17, 158]], [x, 138], 3, 800 + x, .5)}${[-12, -4, 4, 12].map(d => `<line x1="${x + d}" y1="130" x2="${x + d * .8}" y2="157" stroke="#7a4a32" stroke-width=".6"/>`).join('')}<path d="M${x - 21},128 Q${x},104 ${x + 21},128" fill="none" stroke="#7a4a32" stroke-width="1.8"/></g>${lbl(x, 146, t, '#fffdf8', '#5d3e8a', 8)}`;
    s += `<g class="a-bk1">${bask(64, '-e')}</g><g class="a-bk2">${bask(196, '-uri')}</g>`;
    const items = [['loc', 'locuri', 1, '#4f9a5a'], ['măr', 'mere', 0, '#c8433d'], ['tren', 'trenuri', 1, '#3f5fa8'], ['scaun', 'scaune', 0, '#b07a4a'], ['oraș', 'orașe', 0, '#e9b43a']];
    items.forEach(([sg, pl, right, c], i) => { const tx = right ? 66 : -66; s += `<g class="a-toss" style="--d:${i * .5}s;--tx:${tx}px"><g transform="translate(130 70)">${blob(c, ell(0, 0, 6, 6, 0, 8, .2), [-1.5, -1.5], 4, 810 + i, .5)}${lbl(0, 12, pl, '#2b1d12', '#fffdf8', 6)}</g></g>`; });
    s += place(allyM('cumatra', 'content'), 96, 86, 68, 77);
    return SVGW('0 0 260 182', s);
  },
  hora() {
    // une ronde de cartes qui tourne (la hora), deux cartes se retournent et se trouvent
    let s = paperBg('#f2c4b8', '#eab0a2', 41);
    s += `<g filter="url(#ads)">${blob('#c8433d', ell(130, 160, 110, 16, 0, 16, .2), [130, 156], 3, 901, .5)}</g>${lozRow(40, 220, 160, 2, '#f6eee2', 12)}`;
    const N = 8; let ring = '';
    const words = ['mamă', 'maman', 'casă', 'maison', 'pâine', 'pain', 'apă', 'eau'];
    for (let i = 0; i < N; i++) { const a = i / N * 2 * Math.PI; const x = 130 + Math.cos(a) * 82, y = 92 + Math.sin(a) * 36; ring += `<g class="a-card" style="--d:${i * .12}s"><g transform="translate(${f1(x)} ${f1(y)})"><g class="${i === 0 || i === 1 ? 'a-flip' : ''}" style="--fd:${i ? 1.4 : .9}s">${blob(i % 2 ? '#fffdf8' : '#f6eee2', [[-11, -14], [11, -14], [11, 14], [-11, 14]], [-2, -4], 2, 910 + i, .5)}${lozRow(-6, 6, -9, .9, '#c8433d', 4)}<text y="3" font-family="Plus Jakarta Sans,Arial" font-weight="800" font-size="5.4" text-anchor="middle" fill="#2b1d12">${words[i]}</text></g></g></g>`; }
    s += `<g class="a-ring" style="transform-origin:130px 92px">${ring}</g>`;
    s += `<g class="a-hpop" style="--d:2.1s"><g transform="translate(130 70)">${heartP(0, 0, 2)}</g></g>`;
    s += place(allyM('andrei', 'content'), 88, 64, 84, 94);
    return SVGW('0 0 260 182', s);
  }
};

/* ---------- pages de suggestion (après la session du jour) ---------- */
const CAT = {
  gram: { c: '#3f5fa8', c2: '#5d7cc4', ally: 'bunica', emblem: () => O(book()) },
  conj: { c: '#c8433d', c2: '#dc6a5c', ally: 'nicu', emblem: () => O(clock()) },
  quiz: { c: '#b8701a', c2: '#d9892c', ally: 'cumatra', emblem: () => O(cardsFan()) },
  oral: { c: '#4f7f8a', c2: '#6a9aa4', ally: 'lilia', emblem: () => O(soundHorn()) }
};
function cardsFan() { return [-20, 0, 20].map((a, i) => `<g transform="rotate(${a} 20 34)">${blob(['#f6eee2', '#fffdf8', '#efe3c4'][i], [[13, 8], [27, 8], [27, 30], [13, 30]], [18, 14], 2, 950 + i, .5)}${dia(20, 19, 2, '#c8433d')}</g>`).join(''); }
function soundHorn() { return blob('#4f7f8a', [[8, 16], [16, 16], [28, 6], [28, 34], [16, 24], [8, 24]], [16, 20], 4, 960, .5) + [0, 1, 2].map(i => `<path d="M${31 + i * 3},${14 - i * 2} Q${35 + i * 4},20 ${31 + i * 3},${26 + i * 2}" fill="none" stroke="#c8433d" stroke-width="1.3" stroke-linecap="round"/>`).join(''); }

// diagnostics animés de la proposition 2 (viewBox 260×120)
const DIAG = {
  gram() {
    const res = [1, 0, 1, 0, 0, 1, 0]; let s = '';
    res.forEach((ok, i) => { const x = 22 + i * 32; s += `<g class="a-tile" style="--d:${i * .16}s"><g transform="translate(${x} 34)">${blob(ok ? '#e4f2dc' : '#fbe1dc', [[0, 0], [24, 0], [24, 28], [0, 28]], [8, 8], 2, 970 + i, .5)}<text x="12" y="19" font-family="Plus Jakarta Sans,Arial" font-weight="800" font-size="13" text-anchor="middle" fill="${ok ? '#3f8a4e' : '#c8433d'}">${ok ? '✓' : '✗'}</text></g></g>`; });
    s += `<g class="a-reveal" style="--d:1.5s">${lbl(130, 86, 'casa mamei · cartea fetei', '#fffdf8', '#3f5fa8', 9)}</g>`;
    s += `<text x="130" y="108" font-family="Plus Jakarta Sans,Arial" font-weight="600" font-size="8" text-anchor="middle" fill="#6a5444">4 erreurs sur 7 au génitif cette semaine</text>`;
    return SVGW('0 0 260 120', s);
  },
  conj() {
    const T = ['prezent', 'perfect compus', 'imperfect', 'viitor', 'conjunctiv', 'condițional']; let w = '';
    T.forEach((t, i) => { const a = i / T.length * 2 * Math.PI - Math.PI / 2, a2 = (i + 1) / T.length * 2 * Math.PI - Math.PI / 2, m = (a + a2) / 2; w += tri(i % 2 ? '#f6eee2' : '#efe3c4', [0, 0, 6], [Math.cos(a) * 56, Math.sin(a) * 56, 0], [Math.cos(a2) * 56, Math.sin(a2) * 56, 0], 1) + `<text transform="translate(${f1(Math.cos(m) * 33)} ${f1(Math.sin(m) * 33)}) rotate(${f1(m * 180 / Math.PI)})" font-family="Plus Jakarta Sans,Arial" font-weight="800" font-size="6.4" text-anchor="middle" dominant-baseline="middle" fill="${t === 'imperfect' ? '#c8433d' : '#5a4636'}">${t}</text>`; });
    let s = `<g transform="translate(76 60)"><g class="a-wheel">${w}</g>${blob('#c8433d', ell(0, 0, 6, 6, 0, 8, .2), [-1, -1], 3, 980, .5)}</g>`;
    s += `<polygon points="134,60 146,53 146,67" fill="#c8433d"/>`;
    s += `<g class="a-reveal" style="--d:2.3s">${lbl(204, 48, 'eu mergeam', '#fffdf8', '#c8433d', 9)}<text x="204" y="70" font-family="Plus Jakarta Sans,Arial" font-weight="600" font-size="7.4" text-anchor="middle" fill="#6a5444">3 ratés sur 5 hier</text></g>`;
    return SVGW('0 0 260 120', s);
  },
  quiz() {
    const W = ['nora', 'ginere', 'cumnat', 'socru', 'nepot', 'mătușă', 'văr', 'unchi']; let s = '';
    W.forEach((t, i) => { const x = 20 + (i % 4) * 58, y = 22 + Math.floor(i / 4) * 30, slip = [1, 2, 4, 6, 7].includes(i); s += `<g class="${slip ? 'a-slip' : ''}" style="--d:${.3 + i * .12}s"><g transform="translate(${x} ${y})">${lbl(20, 0, t, '#2b1d12', '#f1e8d6', 8.4)}</g></g>`; });
    s += `<g transform="translate(30 92)"><rect width="200" height="8" rx="4" fill="#ebe1cd"/><rect class="a-gauge" width="200" height="8" rx="4" fill="#d9892c"/></g><text x="130" y="114" font-family="Plus Jakarta Sans,Arial" font-weight="600" font-size="7.6" text-anchor="middle" fill="#6a5444">Mots de la famille retenus : <tspan font-weight="800">68 %</tspan> (92 % la semaine dernière)</text>`;
    return SVGW('0 0 260 120', s);
  },
  oral() {
    let s = ''; const r = rng(4);
    for (let i = 0; i < 40; i++) { const x = 14 + i * 5.8, h = 8 + r() * 34, gap = [9, 10, 21, 22, 31].includes(i); s += `<rect class="a-bar ${gap ? 'a-gap' : ''}" style="--d:${(i * .03).toFixed(2)}s" x="${f1(x)}" y="${f1(52 - h / 2)}" width="3.6" height="${f1(h)}" rx="1.8" fill="${gap ? '#c8433d' : '#4f7f8a'}"/>`; }
    s += `<g class="a-reveal" style="--d:1.6s">${lbl(70, 92, 'ș', '#fffdf8', '#c8433d', 14)}${lbl(130, 92, 'ț', '#fffdf8', '#c8433d', 14)}${lbl(190, 92, 'ă', '#fffdf8', '#c8433d', 14)}</g>`;
    s += `<text x="130" y="114" font-family="Plus Jakarta Sans,Arial" font-weight="600" font-size="7.6" text-anchor="middle" fill="#6a5444">3 fautes de son à la dernière dictée</text>`;
    return SVGW('0 0 260 120', s);
  }
};
