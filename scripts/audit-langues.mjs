// npm run audit:langues — parcourt les écrans de l'app dans chaque combinaison (langue d'interface × langue apprise)
// et signale les textes dans la mauvaise langue : français en interface anglaise, roumain quand on apprend l'anglais.
// Détection par signes distinctifs (accents, mots courants) : une aide à la relecture, pas une preuve. Les mots
// légitimes (noms propres, mots enseignés) vont dans scripts/audit-langues.allow.txt (une sous-chaîne par ligne).
// Prérequis : `npm run build`, puis `npx vite preview --port 4173` ; Chrome via CHROME_PATH ou le canal « chrome ».
// Option --strict : sortie en erreur s'il reste des textes signalés.
import { chromium } from 'playwright-core'
import { readFileSync, existsSync, writeFileSync } from 'node:fs'

const BASE = process.env.AUDIT_URL ?? 'http://localhost:4173/barza/'
const ROUTES = ['', 'reviser', 'apprendre', 'lire', 'profil', 'accueil/voyage', 'accueil/calendrier', 'accueil/trophees', 'profil/boutique',
  'profil/reglages', 'reviser/quiz', 'apprendre/grammaire', 'apprendre/conjugaisons', 'lire/journal']
const COMBOS = [['fr', 'ro'], ['en', 'ro'], ['fr', 'en'], ['en', 'en'], ['fr', 'es'], ['en', 'es'], ['fr', 'de'], ['en', 'de'], ['fr', 'it'], ['en', 'it'], ['fr', 'ru'], ['en', 'ru'], ['pl', 'ro'], ['pl', 'en'], ['fr', 'pl'], ['en', 'pl'], ['fr', 'uk'], ['en', 'uk'], ['fr', 'el'], ['en', 'el'], ['fr', 'sw'], ['en', 'sw'], ['fr', 'ja'], ['en', 'ja']]
const allow = existsSync(new URL('./audit-langues.allow.txt', import.meta.url))
  ? readFileSync(new URL('./audit-langues.allow.txt', import.meta.url), 'utf8').split('\n').map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean) : []

const DETECT = {
  fr: /[éèêàùçôœ]|\b(le|la|les|des|une|du|pour|avec|dans|vous|tu|ton|mots?|jour|série|cartes?|réviser|aujourd|encore|bravo|leçon|choisis|sans|plus|moins)\b/i,
  ro: /[ăşșțţ]|\b(și|este|pentru|care|foarte|bună|sunt|bine|ziua|noapte)\b/i,
}
/** Langues interdites pour un texte non marqué : le français hors interface française, le roumain hors apprentissage du roumain. */
const forbidden = (ui, target) => [ui !== 'fr' && 'fr', target !== 'ro' && ui !== 'ro' && 'ro'].filter(Boolean)

/**
 * Au premier lancement, l'app peut se recharger toute seule (langue détectée) pendant que le script lit la page : sur une
 * machine lente, la lecture tombe au mauvais moment. On attend alors la page rechargée et on recommence.
 */
async function evaluer(page, fn, arg) {
  for (let essai = 1; ; essai++) {
    try {
      return await page.evaluate(fn, arg)
    } catch (e) {
      if (essai === 3 || !/context was destroyed|navigation/i.test(String(e))) throw e
      await page.waitForLoadState('load')
      await page.waitForTimeout(1500)
    }
  }
}

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] } : { channel: 'chrome' })
let total = 0
const report = []
for (const [ui, target] of COMBOS) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } })
  const page = await ctx.newPage()
  await page.goto(BASE); await page.waitForTimeout(1500)
  await evaluer(page, async ([u, tg]) => {
    const db = await new Promise((r) => { const o = indexedDB.open('barza'); o.onsuccess = () => r(o.result) })
    const tx = db.transaction(['settings', 'profile'], 'readwrite')
    tx.objectStore('profile').put({ id: 'me', onboarding: { version: 1 } })
    const st = tx.objectStore('settings')
    const cur = await new Promise((r) => { const g = st.get('me'); g.onsuccess = () => r(g.result) })
    st.put({ ...(cur || { id: 'me' }), uiLang: u, targetLang: tg })
    await new Promise((r) => (tx.oncomplete = r))
  }, [ui, target])
  await page.reload(); await page.waitForTimeout(4000)
  const bad = forbidden(ui, target)
  for (const r of ROUTES) {
    await page.goto(`${BASE}#/${r}`); await page.waitForTimeout(1500)
    const lines = await evaluer(page, () => {
      const out = []
      for (const e of document.querySelectorAll('body *')) {
        if (e.children.length || !e.textContent.trim()) continue
        out.push(e.textContent.trim().replace(/\s+/g, ' '))
      }
      for (const e of document.querySelectorAll('[aria-label]')) out.push(e.getAttribute('aria-label'))
      return out
    })
    for (const text of new Set(lines)) {
      if (text.length < 3 || allow.some((a) => text.includes(a))) continue
      const lang = bad.find((l) => DETECT[l].test(text))
      if (lang) { report.push(`[${ui}/${target}] #/${r} (${lang}) ${text}`); total++ }
    }
  }
  await ctx.close()
}
await browser.close()
writeFileSync(process.env.AUDIT_OUT ?? '/tmp/audit-langues.txt', report.join('\n') + '\n')
console.log(report.join('\n'))
console.log(`\n→ ${total} texte(s) dans la mauvaise langue (${COMBOS.map((c) => c.join('/')).join(', ')}), voir ${process.env.AUDIT_OUT ?? '/tmp/audit-langues.txt'}`)
if (total && process.argv.includes('--strict')) process.exit(1)
