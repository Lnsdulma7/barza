// Icônes de l'app : Barza de face, en buste, qui fait un clin d'œil, sur une tache de papier corail et un fond jaune.
// Écrit celles de la PWA (public/icons), d'Android et d'iOS. Usage : npm run icons
// Chromium : celui de Playwright, ou le chemin donné par CHROME_PATH.
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { chromium } from 'playwright-core'

const JAUNE = '#ffd654'
const CORAIL = '#ffa595'
const CORAIL_TRANCHE = '#d78a86'
const TACHE = 'M102.1,62.5C101.9,66.5 101.9,70.3 101.3,74.2C100.6,78.2 99.8,82.3 98.1,86.0C96.4,89.8 93.9,93.5 91.0,96.6C88.1,99.7 84.4,102.5 80.6,104.6C76.7,106.8 72.3,108.4 68.0,109.3C63.7,110.2 59.0,110.4 54.7,110.0C50.3,109.6 46.0,108.5 42.0,107.1C38.0,105.7 34.3,103.6 30.7,101.5C27.1,99.5 23.7,97.2 20.5,94.6C17.3,92.0 13.9,89.2 11.5,85.9C9.1,82.6 7.1,78.6 6.1,74.7C5.0,70.8 5.2,66.5 5.3,62.5C5.4,58.5 6.1,54.5 6.8,50.4C7.6,46.4 8.4,42.2 10.0,38.2C11.6,34.3 13.5,29.8 16.6,26.7C19.6,23.5 23.9,20.7 28.2,19.3C32.4,17.9 37.7,18.1 42.1,18.3C46.5,18.4 50.6,19.8 54.7,20.2C58.8,20.6 62.4,20.5 66.6,20.7C70.8,20.9 75.6,20.3 80.0,21.3C84.3,22.3 89.4,24.0 92.8,26.7C96.2,29.4 99.0,33.6 100.6,37.6C102.2,41.6 102.3,46.3 102.6,50.4C102.8,54.6 102.3,58.5 102.1,62.5Z'

// Buste rendu en 3D (même modèle que les planches des stores), détouré.
const buste = readFileSync('scripts/icone/barza-face.webp').toString('base64')
const [LARGEUR_BUSTE, HAUTEUR_BUSTE] = [112, 142.5]
// Point du visage, un peu sous le milieu tête et huppe, dans l’icône pleine : ce point vient au centre quand on réduit.
const VISAGE = [50, 48]

// La pastille des notifications garde la silhouette entière, sans son ombre au sol.
const barza = readFileSync('src/assets/cigogne/contente.svg', 'utf8').replace(/<ellipse[^>]*filter[^>]*\/>/, '')
// Centre et hauteur de Barza dans son dessin (huppe et pied compris).
const CENTRE = [40.5, 47.5]
const HAUTEUR = 69

const OMBRE = `<defs><filter id="ombre" x="-20%" y="-20%" width="140%" height="140%">
  <feDropShadow dx=".8" dy="1.7" stdDeviation="1.6" flood-color="#583428" flood-opacity=".28"/></filter></defs>`

/** Icône entière ; `echelle` réduit la tache et le buste pour que la tête et la huppe tiennent dans les découpes rondes. */
function icone(echelle) {
  const reduction = `translate(50 50) scale(${echelle}) translate(${-VISAGE[0]} ${-VISAGE[1]})`
  return `${OMBRE}<rect width="100" height="100" fill="${JAUNE}"/><g transform="${echelle === 1 ? '' : reduction}">
    <g transform="translate(1.6 1.5) scale(.9)"><path d="${TACHE}" transform="translate(0 2.1)" fill="${CORAIL_TRANCHE}" filter="url(#ombre)"/>
      <path d="${TACHE}" fill="${CORAIL}"/></g>
    <image href="data:image/webp;base64,${buste}" x="-5.6" y="4" width="${LARGEUR_BUSTE}" height="${HAUTEUR_BUSTE}" filter="url(#ombre)"/></g>`
}

/** Barza centrée, haute de `part` % de l'icône. */
function placee(part) {
  const echelle = part / HAUTEUR
  const [x, y] = [50 - (CENTRE[0] + 2) * echelle, 50 - (CENTRE[1] - 8) * echelle]
  return barza.replace('<svg ', `<svg x="${x}" y="${y}" width="${80 * echelle}" height="${80 * echelle}" overflow="visible" `)
}

const SILHOUETTE = '<filter id="contour"><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.6 0"/></filter>'

const badge = () => `<defs>${SILHOUETTE}</defs><g filter="url(#contour)">${placee(94)}</g>`

const PLEINE = 1
const MASQUABLE = 0.82 // tient dans le cercle garanti par les icônes masquables du web (80 %)
const RONDE = 0.9 // déjà découpée en rond, sans marge à prévoir
const ADAPTATIVE = 0.68 // tient dans le cercle garanti par les icônes adaptatives d'Android (61 %)

const RES = 'android/app/src/main/res'
const DENSITES = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 }
const SORTIES = [
  { fichier: 'public/icons/icon-192-v4.png', taille: 192, dessin: icone(PLEINE) },
  { fichier: 'public/icons/icon-512-v4.png', taille: 512, dessin: icone(PLEINE) },
  { fichier: 'public/icons/icon-maskable-512-v4.png', taille: 512, dessin: icone(MASQUABLE) },
  { fichier: 'public/icons/apple-touch-icon-v4.png', taille: 180, dessin: icone(PLEINE) },
  { fichier: 'public/icons/favicon-64-v4.png', taille: 64, dessin: icone(PLEINE) },
  { fichier: 'public/icons/badge-96.png', taille: 96, dessin: badge(), transparent: true },
  { fichier: 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png', taille: 1024, dessin: icone(PLEINE) },
  ...Object.entries(DENSITES).flatMap(([densite, taille]) => [
    { fichier: `${RES}/mipmap-${densite}/ic_launcher.png`, taille, dessin: icone(PLEINE) },
    { fichier: `${RES}/mipmap-${densite}/ic_launcher_round.png`, taille, dessin: icone(RONDE), rond: true, transparent: true },
    { fichier: `${RES}/mipmap-${densite}/ic_launcher_foreground.png`, taille: taille * 2.25, dessin: icone(ADAPTATIVE) },
  ]),
]

const navigateur = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined })
const page = await navigateur.newPage()
for (const { fichier, taille, dessin, rond, transparent } of SORTIES) {
  mkdirSync(dirname(fichier), { recursive: true })
  await page.setViewportSize({ width: taille, height: taille })
  await page.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${taille}" height="${taille}" style="display:block;${rond ? 'border-radius:50%' : ''}">${dessin}</svg></body>`)
  await page.screenshot({ path: fichier, omitBackground: !!transparent })
}
await navigateur.close()
console.log(`${SORTIES.length} icônes écrites`)
