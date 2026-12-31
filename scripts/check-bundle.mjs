// npm run check:bundle — après `npm run build` : vérifie le poids du code chargé au lancement (budget dans ce fichier).
// Le code de démarrage = le paquet principal et tout ce que index.html précharge. Une nouvelle langue ou un nouveau contenu
// ne doit pas l'alourdir : le contenu propre à une langue se charge à la demande (voir les fichiers `import.meta.glob`
// de src/db/jour-data.ts, fetes-data.ts, histoires-data.ts, ui/onboarding/placement-data.ts).
// Pour savoir ce qui pèse : `npx vite build` puis `npx vite-bundle-visualizer`, ou lister dist/assets par taille.
import { readFileSync, readdirSync, statSync } from 'node:fs'

const DIST = process.env.DIST ?? 'dist'
// Plafonds en Ko (mesurés le 2026-12-31 : paquet principal 375, démarrage total 2 821 ; ≈ 6 % de marge ; avant : 3 524 puis 6 400).
const BUDGETS = { principal: 400, demarrage: 3000, unePiece: 400 }

const html = readFileSync(`${DIST}/index.html`, 'utf8')
const fichiers = [...new Set([...html.matchAll(/assets\/[A-Za-z0-9._-]+\.js/g)].map((m) => m[0]))]
const tailles = fichiers.map((f) => ({ f, ko: Math.round(statSync(`${DIST}/${f}`).size / 1024) }))
const principal = tailles.find((t) => /\/index-/.test(t.f))
const total = tailles.reduce((n, t) => n + t.ko, 0)
const plusGros = [...tailles].sort((a, b) => b.ko - a.ko).slice(0, 5)

console.log(`Code chargé au lancement : ${total} Ko en ${tailles.length} fichiers (budget ${BUDGETS.demarrage} Ko)`)
console.log(`Paquet principal : ${principal?.ko ?? '?'} Ko (budget ${BUDGETS.principal} Ko)`)
console.log('Les plus lourds :\n' + plusGros.map((t) => `  ${String(t.ko).padStart(5)} Ko  ${t.f}`).join('\n'))

const echecs = []
if (!principal) echecs.push('paquet principal introuvable dans index.html')
else if (principal.ko > BUDGETS.principal) echecs.push(`paquet principal ${principal.ko} Ko > ${BUDGETS.principal} Ko`)
if (total > BUDGETS.demarrage) echecs.push(`code de démarrage ${total} Ko > ${BUDGETS.demarrage} Ko`)
for (const t of tailles) if (t.ko > BUDGETS.unePiece) echecs.push(`${t.f} pèse ${t.ko} Ko > ${BUDGETS.unePiece} Ko : à charger à la demande`)

// Aucun fichier du dossier assets ne doit dépasser 8 Mio : au-delà, le service worker ne le garde plus hors-ligne (vite.config.ts).
for (const nom of readdirSync(`${DIST}/assets`)) {
  const ko = Math.round(statSync(`${DIST}/assets/${nom}`).size / 1024)
  if (ko > 8 * 1024) echecs.push(`${nom} pèse ${ko} Ko : trop gros pour le cache hors-ligne`)
}
if (echecs.length) {
  console.error(`\nBudget de poids dépassé :\n- ${echecs.join('\n- ')}\n\nCharger le contenu à la demande plutôt que de relever le budget.`)
  process.exit(1)
}
console.log('\nBudget de poids respecté.')
