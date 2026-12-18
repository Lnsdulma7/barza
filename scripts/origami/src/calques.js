/* ---------- COFFRE EN CALQUES (animations d'ouverture) ----------
   Même dessin que coffre() (persos.js), découpé en calques superposables, tous en viewBox 0 0 40 40.
   Ordre d'empilement : couvercle-ouvert (derrière), corps, pieces, couvercle (fermé, devant). */
const COFFRE_CALQUES = {
  corps: () => wrapO(`<ellipse cx="20" cy="35" rx="14" ry="1.8" fill="#3a2418" opacity=".22" BL1/><g SH>${torso('#9a6a3e', [[7, 20], [33, 20], [33, 34], [7, 34]], 3)}${oStrip('#e8b84a', [[7, 24], [33, 24]], 1)}${oStrip('#e8b84a', [[12, 20], [12, 34]], .9)}${oStrip('#e8b84a', [[28, 20], [28, 34]], .9)}</g>`, '0 0 40 40'),
  couvercle: () => wrapO(`<g SH>${blob('#8a5a32', [[6, 20], [8, 13], [14, 10], [26, 10], [32, 13], [34, 20]], [20, 13], 4, 3, .5)}${oStrip('#e8b84a', [[12, 10.6], [12, 20]], .9)}${oStrip('#e8b84a', [[28, 10.6], [28, 20]], .9)}</g><g SH>${blob('#f2c94e', [[17.6, 18], [22.4, 18], [22.4, 24], [17.6, 24]], [20, 20.5], 1.5, 4, .5)}<rect x="19.4" y="20.4" width="1.2" height="2" fill="#5a3a2a"/></g>`, '0 0 40 40'),
  'couvercle-ouvert': () => wrapO(`<g SH>${tri('#7a4e2c', [7, 20, 0], [33, 20, 0], [31, 7, 3], .95)}${tri('#7a4e2c', [7, 20, 0], [31, 7, 3], [9, 7, 3], 1.05)}${oStrip('#e8b84a', [[9, 8], [31, 8]], .9)}</g>`, '0 0 40 40'),
  lueur: () => wrapO(`<ellipse cx="20" cy="16" rx="13" ry="8" fill="#ffd27a" opacity=".6" BL1/>`, '0 0 40 40'),
  pieces: () => wrapO(`<g SH>${[[13, 19.5], [17, 18], [21, 18.6], [25.5, 19.6], [19, 16.4], [23, 16]].map(([x, y], i) => blob('#f2c94e', ell(x, y, 2.4, 1.6, 0, 6, .2), [x - .3, y - .3], 1.2, 40 + i, .5)).join('')}${dia(16, 15, 1.6, '#e85a6a')}${dia(26, 16.4, 1.4, '#5ab0e0')}</g>`, '0 0 40 40'),
};
