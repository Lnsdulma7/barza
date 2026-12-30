// npm run audit:perf — mesure le coût de chaque écran, langue par langue, et échoue si un budget est dépassé.
// Pour chaque langue apprise et chaque écran : requêtes réseau et octets chargés, lignes lues dans IndexedDB (dont les packs),
// blocages du fil principal (Long Animation Frames) avec le processeur ralenti 4× pour imiter un téléphone.
// Garde-fou contre les régressions : une nouvelle langue ou un nouveau contenu ne doit pas alourdir les écrans des autres langues.
// Prérequis : `npm run build`, puis `npx vite preview --port 4173`. Chrome via CHROME_PATH, sinon le Chromium de Playwright.
// Options : --seulement=en,ro (langues), --ecrans=accueil,lire (écrans), --json=fichier (rapport complet), --sans-budget.
import { chromium } from 'playwright-core'
import { writeFileSync } from 'node:fs'
import { BUDGETS, ECRANS, LANGUES_PAR_DEFAUT } from './audit-perf.budgets.mjs'

const BASE = process.env.AUDIT_URL ?? 'http://localhost:4173/barza/'
const arg = (nom) => process.argv.find((a) => a.startsWith(`--${nom}=`))?.slice(nom.length + 3)
const langues = (arg('seulement') ?? LANGUES_PAR_DEFAUT.join(',')).split(',')
const ecrans = arg('ecrans') ? ECRANS.filter((e) => arg('ecrans').split(',').includes(e.nom)) : ECRANS
const sansBudget = process.argv.includes('--sans-budget')
const profil = process.argv.includes('--profil')

// Chrome de l'environnement d'intégration continue (comme audit-langues.mjs), sinon le Chromium de Playwright.
const lancement = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] } : process.env.CI ? { channel: 'chrome' } : { args: ['--no-sandbox'] }
const browser = await chromium.launch(lancement)

/** Compte, dans la page, les lectures IndexedDB (appels et lignes) par table et les blocages du fil principal. */
const instrumentation = () => {
  window.__perf = { lectures: {}, lignes: {}, cles: {}, blocages: [], t0: performance.now() }
  const note = (store, n, methode) => {
    const rang = methode === 'getAllKeys' ? window.__perf.cles : window.__perf.lignes
    window.__perf.lectures[store] = (window.__perf.lectures[store] ?? 0) + 1
    rang[store] = (rang[store] ?? 0) + n
  }
  const wrap = (proto, method) => {
    const orig = proto[method]
    proto[method] = function (...a) {
      const req = orig.apply(this, a)
      const store = this.name ?? this.objectStore?.name ?? '?'
      req.addEventListener('success', () => {
        const r = req.result
        note(store, Array.isArray(r) ? r.length : r === undefined || r === null ? 0 : 1, method)
      })
      return req
    }
  }
  for (const m of ['getAll', 'getAllKeys', 'get', 'count']) {
    wrap(IDBObjectStore.prototype, m)
    wrap(IDBIndex.prototype, m)
  }
  try {
    new PerformanceObserver((l) => l.getEntries().filter((e) => e.startTime >= window.__perf.t0).forEach((e) => { window.__perf.blocages.push(Math.round(e.blockingDuration || Math.max(0, e.duration - 50))); window.__perf.scripts = (window.__perf.scripts ?? 0) + Math.round(e.scripts.reduce((a, x) => a + x.duration, 0)); window.__perf.rendu = (window.__perf.rendu ?? 0) + Math.round(Math.max(0, e.startTime + e.duration - e.renderStart)) })).observe({ type: 'long-animation-frame', buffered: true })
  } catch { /* navigateur sans LoAF */ }
}

async function preparer(langue) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 840 }, deviceScaleFactor: 1, serviceWorkers: 'block' })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => erreurs.add(String(e).slice(0, 160)))
  page.on('console', (m) => { if (m.type() === 'error' && !/vibrate|Failed to load resource/.test(m.text())) erreurs.add(m.text().slice(0, 160)) })
  await page.goto(BASE, { waitUntil: 'load' })
  await page.waitForTimeout(2500)
  await page.evaluate(async (l) => {
    const db = await new Promise((r) => { const o = indexedDB.open('barza'); o.onsuccess = () => r(o.result) })
    const tx = db.transaction(['settings', 'profile'], 'readwrite')
    tx.objectStore('profile').put({ id: 'me', onboarding: { version: 999, at: new Date() } })
    const st = tx.objectStore('settings')
    const cur = await new Promise((r) => { const g = st.get('me'); g.onsuccess = () => r(g.result) })
    st.put({ ...(cur || { id: 'me' }), uiLang: 'fr', targetLang: l })
    await new Promise((r) => (tx.oncomplete = r))
  }, langue)
  // Laisse l'installation des packs de cette langue se terminer, puis repart d'un lancement « normal ».
  await page.reload({ waitUntil: 'load' })
  await page.waitForSelector('nav', { timeout: 60000 })
  await page.waitForTimeout(8000)
  await page.reload({ waitUntil: 'load' })
  await page.waitForSelector('nav', { timeout: 60000 })
  await page.waitForTimeout(4000)
  return { ctx, page }
}

const lignes = []
const echecs = []
const erreurs = new Set()
for (const langue of langues) {
  const { ctx, page } = await preparer(langue)
  const cdp = await ctx.newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  for (const ecran of ecrans) {
    // Revient à une page neutre pour que chaque écran soit mesuré « à froid » de l'intérieur de l'app.
    await page.goto(`${BASE}#/profil/reglages`)
    await page.reload({ waitUntil: 'load' })
    await page.waitForSelector('nav', { timeout: 60000 })
    await page.waitForTimeout(1500)
    const reseau = { n: 0, octets: 0, js: 0 }
    const surReponse = async (r) => {
      reseau.n++
      const t = r.headers()['content-length']
      const taille = t ? +t : 0
      reseau.octets += taille
      if (/\.js(\?|$)/.test(r.url())) reseau.js += taille
    }
    page.on('response', surReponse)
    await page.evaluate(instrumentation)
    const t0 = Date.now()
    if (profil) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start') }
    await page.goto(`${BASE}#/${ecran.route}`)
    await page.waitForTimeout(ecran.attente ?? 3000)
    if (profil) {
      const { profile } = await cdp.send('Profiler.stop')
      const noeuds = new Map(profile.nodes.map((n) => [n.id, n]))
      const propre = {}
      profile.samples.forEach((id, i) => {
        const f = noeuds.get(id).callFrame
        if (f.functionName === '(idle)' || f.functionName === '(program)') return
        const k = `${f.functionName || '(anonyme)'} ${f.url.split('/').pop()}:${f.lineNumber}`
        propre[k] = (propre[k] ?? 0) + profile.timeDeltas[i]
      })
      // Temps cumulé (la fonction et ce qu'elle appelle), pour trouver la fonction de l'app qui coûte, pas seulement la feuille.
      const parents = new Map()
      profile.nodes.forEach((n) => (n.children ?? []).forEach((c) => parents.set(c, n.id)))
      const cumul = {}
      profile.samples.forEach((id, i) => {
        const vus = new Set()
        for (let n = id; n !== undefined; n = parents.get(n)) {
          const f = noeuds.get(n).callFrame
          if (!f.url.includes('/assets/') || !f.functionName) continue
          const k = `${f.functionName} ${f.url.split('/').pop()}:${f.lineNumber}`
          if (vus.has(k)) continue
          vus.add(k)
          cumul[k] = (cumul[k] ?? 0) + profile.timeDeltas[i]
        }
      })
      const haut = Object.entries(cumul).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `    cumul ${Math.round(v / 1000)} ms  ${k}`)
      console.log(`  [cumul ${ecran.nom}]\n${haut.join('\n')}`)
      const top = Object.entries(propre).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `    ${Math.round(v / 1000)} ms  ${k}`)
      console.log(`  [profil ${ecran.nom}]\n${top.join('\n')}`)
    }
    page.off('response', surReponse)
    const mesure = await page.evaluate(() => ({ ...window.__perf, tas: Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1048576) }))
    const blocage = mesure.blocages.reduce((a, b) => a + b, 0)
    const pire = Math.max(0, ...mesure.blocages)
    const packs = mesure.lignes.packs ?? 0
    const ligne = { langue, ecran: ecran.nom, requetes: reseau.n, kooctets: Math.round(reseau.octets / 1024), lignesPacks: packs, lignesCartes: mesure.lignes.cards ?? 0, lecturesPacks: mesure.lectures.packs ?? 0, clesPacks: mesure.cles.packs ?? 0, blocageMs: blocage, pireMs: pire, tasMo: mesure.tas, duree: Date.now() - t0 }
    lignes.push(ligne)
    const budget = { ...BUDGETS.defaut, ...(BUDGETS.ecrans[ecran.nom] ?? {}) }
    const depasse = []
    if (ligne.requetes > budget.requetes) depasse.push(`requêtes ${ligne.requetes} > ${budget.requetes}`)
    if (ligne.kooctets > budget.kooctets) depasse.push(`${ligne.kooctets} Ko chargés > ${budget.kooctets} Ko`)
    if (ligne.lecturesPacks > budget.lecturesPacks) depasse.push(`lectures de packs ${ligne.lecturesPacks} > ${budget.lecturesPacks}`)
    if (ligne.blocageMs > budget.blocageMs) depasse.push(`blocage ${ligne.blocageMs} ms > ${budget.blocageMs} ms`)
    if (ligne.pireMs > budget.pireMs) depasse.push(`pire image ${ligne.pireMs} ms > ${budget.pireMs} ms`)
    console.log(`${langue.padEnd(3)} ${ecran.nom.padEnd(14)} req ${String(ligne.requetes).padStart(3)}  ${String(ligne.kooctets).padStart(5)} Ko  packs ${String(packs).padStart(5)} (clés ${String(ligne.clesPacks).padStart(6)}, ${ligne.lecturesPacks} lect.)  cartes ${String(ligne.lignesCartes).padStart(5)}  blocage ${String(blocage).padStart(5)} ms (script ${mesure.scripts ?? 0}, rendu ${mesure.rendu ?? 0}, pire ${pire})  tas ${mesure.tas} Mo${depasse.length ? '  ✗ ' + depasse.join(' ; ') : ''}`)
    if (depasse.length) echecs.push(`${langue} / ${ecran.nom} : ${depasse.join(' ; ')}`)
  }
  await ctx.close()
}
await browser.close()
for (const e of erreurs) echecs.push(`erreur dans la page : ${e}`)
if (arg('json')) writeFileSync(arg('json'), JSON.stringify(lignes, null, 1))

if (echecs.length) {
  console.log(`\n${echecs.length} budget(s) dépassé(s) :\n- ${echecs.join('\n- ')}`)
  if (!sansBudget) process.exit(1)
} else console.log('\nTous les budgets de performance sont respectés.')
