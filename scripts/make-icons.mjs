// Icônes de l'app : Barza de profil, découpée dans du papier crème, sur un fond rouge plié.
// Écrit celles de la PWA (public/icons), d'Android et d'iOS. Usage : npm run icons
// Chromium : celui de Playwright, ou le chemin donné par CHROME_PATH.
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { chromium } from 'playwright-core'

const ROUGE = '#b5332c'
const CREME = '#fbf3e2'

// Sans son ombre au sol : ici, elle flotte sur le papier rouge.
const barza = readFileSync('src/assets/cigogne/contente.svg', 'utf8').replace(/<ellipse[^>]*filter[^>]*\/>/, '')
// Centre et hauteur de Barza dans son dessin (huppe et pied compris).
const CENTRE = [40.5, 47.5]
const HAUTEUR = 69

/** Mélange deux couleurs hexadécimales. */
function melange(a, b, part) {
  const canal = (i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - part) + parseInt(b.slice(i, i + 2), 16) * part)
  return `rgb(${canal(1)}, ${canal(3)}, ${canal(5)})`
}

/** Fond : huit grands pans pliés autour d'un point, éclairés d'en haut à gauche. */
function fond() {
  const bords = ['0,0', '56,0', '100,0', '100,46', '100,100', '44,100', '0,100', '0,52']
  const lumiere = [0.12, 0.05, -0.02, -0.12, -0.2, -0.12, 0, 0.1]
  // L'aplat dessous évite un liseré clair entre deux pans.
  return `<rect width="100" height="100" fill="${ROUGE}"/>` + bords.map((bord, i) => {
    const couleur = lumiere[i] > 0 ? melange(ROUGE, '#ff8a70', lumiere[i]) : melange(ROUGE, '#3a0a10', -lumiere[i])
    return `<polygon points="${bord} ${bords[(i + 1) % 8]} 42,40" fill="${couleur}" stroke="${couleur}" stroke-width=".3"/>`
  }).join('')
}

/** Barza centrée, haute de `part` % de l'icône. */
function placee(part) {
  const echelle = part / HAUTEUR
  const [x, y] = [50 - (CENTRE[0] + 2) * echelle, 50 - (CENTRE[1] - 8) * echelle]
  return barza.replace('<svg ', `<svg x="${x}" y="${y}" width="${80 * echelle}" height="${80 * echelle}" overflow="visible" `)
}

// Le contour crème : la silhouette élargie, lissée, avec une ombre portée.
const CONTOUR = `<filter id="contour" x="-20%" y="-20%" width="140%" height="140%">
  <feMorphology in="SourceAlpha" operator="dilate" radius="1.2"/><feGaussianBlur stdDeviation=".3"/>
  <feComponentTransfer result="large"><feFuncA type="linear" slope="3" intercept="-1"/></feComponentTransfer>
  <feFlood flood-color="${CREME}"/><feComposite in2="large" operator="in"/>
  <feDropShadow dx=".6" dy="1.4" stdDeviation="1.2" flood-color="#2a0508" flood-opacity=".5" result="papier"/>
  <feMerge><feMergeNode in="papier"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`
const SILHOUETTE = '<filter id="contour"><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.6 0"/></filter>'

const icone = (part) => `<defs>${CONTOUR}</defs>${fond()}<g filter="url(#contour)">${placee(part)}</g>`
const badge = () => `<defs>${SILHOUETTE}</defs><g filter="url(#contour)">${placee(94)}</g>`

const PLEINE = 80
const MASQUABLE = 70 // tient dans le cercle garanti par les icônes masquables du web (80 %)
const ADAPTATIVE = 52 // tient dans le cercle garanti par les icônes adaptatives d'Android (61 %)

const RES = 'android/app/src/main/res'
const DENSITES = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 }
const SORTIES = [
  { fichier: 'public/icons/icon-192-v2.png', taille: 192, dessin: icone(PLEINE) },
  { fichier: 'public/icons/icon-512-v2.png', taille: 512, dessin: icone(PLEINE) },
  { fichier: 'public/icons/icon-maskable-512-v2.png', taille: 512, dessin: icone(MASQUABLE) },
  { fichier: 'public/icons/apple-touch-icon-v2.png', taille: 180, dessin: icone(PLEINE) },
  { fichier: 'public/icons/favicon-64-v2.png', taille: 64, dessin: icone(90) },
  { fichier: 'public/icons/badge-96.png', taille: 96, dessin: badge(), transparent: true },
  { fichier: 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png', taille: 1024, dessin: icone(PLEINE) },
  ...Object.entries(DENSITES).flatMap(([densite, taille]) => [
    { fichier: `${RES}/mipmap-${densite}/ic_launcher.png`, taille, dessin: icone(PLEINE) },
    { fichier: `${RES}/mipmap-${densite}/ic_launcher_round.png`, taille, dessin: icone(MASQUABLE), rond: true, transparent: true },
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
