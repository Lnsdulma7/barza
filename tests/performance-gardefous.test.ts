// Garde-fous de performance (analyse du code source) : ils échouent quand un changement réintroduit une cause de lenteur
// déjà corrigée. Ajouter une langue ou du contenu ne doit ni alourdir le démarrage ni multiplier les lectures de la base.
// Mesures réelles (réseau, lectures, blocages) : `npm run audit:perf` ; poids du code de démarrage : `npm run check:bundle`.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

const SRC = join(process.cwd(), 'src')
function fichiers(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    return statSync(p).isDirectory() ? fichiers(p) : /\.(ts|svelte)$/.test(n) ? [p] : []
  })
}
const SOURCES = fichiers(SRC).map((p) => ({ chemin: relative(process.cwd(), p).replaceAll('\\', '/'), texte: readFileSync(p, 'utf8') }))
const lignesDe = (re: RegExp) => SOURCES.flatMap(({ chemin, texte }) => texte.split('\n').flatMap((l, i) => (re.test(l) ? [`${chemin}:${i + 1}  ${l.trim()}`] : [])))

describe('contenu par langue : chargé à la demande, jamais au démarrage', () => {
  // Fichiers de contenu propres à une langue : `xxx.en.json`, `xxx-en-1.json`.
  const PAR_LANGUE = /content\/[^']*[.-](en|es|de|it|ru|pl|uk|el|sw|fr)[.-][^']*\.json'|content\/[^']*\.(en|es|de|it|ru|pl|uk|el|sw|fr)\.json'/
  // Dette connue (code qui garde encore toutes les langues en mémoire) : ne pas l'allonger. Une nouvelle langue passe par un
  // `import.meta.glob` chargé à la demande, comme jour-data.ts, fetes-data.ts, histoires-data.ts et placement-data.ts.
  const DETTE = new Set([
    'src/db/world-all.ts', 'src/db/objets-data.ts', 'src/db/conversation-data.ts', 'src/engine/fete-jour.ts', 'src/engine/placement-lang.ts',
    'src/engine/boss-en.ts', 'src/engine/boss-es.ts', 'src/engine/boss-de.ts', 'src/engine/boss-it.ts', 'src/engine/boss-ru.ts', 'src/engine/boss-pl.ts', 'src/engine/boss-uk.ts', 'src/engine/boss-el.ts',
  ])
  it("aucun nouveau fichier n'importe en dur du contenu d'une langue", () => {
    const fautifs = lignesDe(/^\s*import [^(]* from '/)
      .filter((l) => PAR_LANGUE.test(l) && !DETTE.has(l.split(':')[0]))
    expect(fautifs, `Import statique de contenu par langue (alourdit le démarrage de toutes les langues). Utiliser import.meta.glob sans eager :\n${fautifs.join('\n')}`).toEqual([])
  })
  it('aucun import.meta.glob « eager » sur le contenu (content/)', () => {
    const fautifs = lignesDe(/import\.meta\.glob[^\n]*content\/[^\n]*eager:\s*true/)
    expect(fautifs, fautifs.join('\n')).toEqual([])
  })
})

describe('lectures de la base : pas de relecture inutile', () => {
  // Les packs pèsent ≈ 28 Mo pour toutes les langues : les écrans passent par readPacks() (cache, langue apprise seulement).
  const AUTORISES = new Set(['src/db/packs-cache.ts', 'src/db/startup.ts', 'src/db/backup-io.ts', 'src/db/reviews.ts', 'src/sw.ts'])
  it('personne ne lit toute la table des packs hors du cache', () => {
    const fautifs = lignesDe(/\.packs\.(toArray|toCollection)\(/).filter((l) => !AUTORISES.has(l.split(':')[0]))
    expect(fautifs, `Lire les packs avec readPacks(base) de src/db/packs-cache.ts :\n${fautifs.join('\n')}`).toEqual([])
  })
  it("l'ouverture de la base ne réécrit pas les packs à chaque lancement", () => {
    const db = SOURCES.find((s) => s.chemin === 'src/db/db.ts')!.texte
    expect(db).toContain('packsFormatDone()')
  })
  it('les packs embarqués ne sont chargés au démarrage que si la synchronisation est nécessaire', () => {
    const startup = SOURCES.find((s) => s.chemin === 'src/db/startup.ts')!.texte
    expect(startup).toMatch(/PACKS_SYNC_KEY|packs-sync/)
  })
})
