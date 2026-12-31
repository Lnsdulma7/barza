// Monde swahili : calendrier, textes et skins sont choisis à l'import d'après la langue apprise.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'

const store = new Map<string, string>()
beforeEach(() => {
  vi.resetModules()
  store.clear()
  store.set('storklang.targetLang', 'sw')
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })
})
afterEach(() => vi.unstubAllGlobals())

describe('monde swahili : fêtes', () => {
  it('le calendrier, les noms courts et la grammaire couvrent les mêmes fêtes', async () => {
    const { CALENDRIER } = await import('../src/db/fetes-data')
    const { FETE_COURT, FETE_GRAM, couleursOf } = await import('../src/engine/fete-jour')
    const calendrier = JSON.parse(readFileSync('content/fetes/calendrier.sw.json', 'utf8'))
    expect(CALENDRIER.fetes.map((f) => f.id)).toEqual(calendrier.fetes.map((f: { id: string }) => f.id))
    expect(CALENDRIER.fetes).toHaveLength(14)
    for (const f of CALENDRIER.fetes) {
      expect(FETE_COURT[f.id], `court ${f.id}`).toBeTruthy()
      const g = FETE_GRAM[f.id]
      expect(g?.titre, `gram ${f.id}`).toBeTruthy()
      expect(g.q.ro, `trou ${f.id}`).toContain('___')
      expect(g.q.choix, `choix ${f.id}`).toHaveLength(3)
      expect(new Set(g.q.choix).size, `choix distincts ${f.id}`).toBe(3)
      expect(g.q.choix[0], `bonne réponse ${f.id}`).toBeTruthy()
      expect(g.ro.replace(/[.!?]$/, '').toLowerCase(), `la phrase contient la bonne réponse ${f.id}`).toContain(g.q.choix[0].toLowerCase())
      expect(couleursOf(f.id)[0], `couleur ${f.id}`).not.toBe('#c4402f')
    }
  })
  it('chaque fête a une icône qui existe, un pack, et Krismasi a la carte de la troupe swahilie', async () => {
    const { CALENDRIER, FETE_PACKS } = await import('../src/db/fetes-data')
    const { carteOf, TROUPE, postale } = await import('../src/engine/fete-jour')
    for (const f of CALENDRIER.fetes) {
      expect(existsSync(`src/assets/fetes/${f.icone}.svg`), f.icone).toBe(true)
      expect(FETE_PACKS.has(f.pack), f.pack).toBe(true)
    }
    expect(carteOf('krismasi')).toBe('troupe')
    expect(carteOf('anniversaire')).toBe('postale')
    expect(TROUPE.map((t) => t[0])).toEqual(['neema', 'juma', 'saidi'])
    expect(postale('anniversaire', 'Léo').ro).toContain('Léo')
    expect(postale('ziua-barza', 'Léo').ro).toContain('Léo')
    expect(postale('anniversaire').ro).toMatch(/^Heri/)
  })
  it('les dates : fixes, Pâques occidental, deux dimanches et samedis de rang, Mwaka Kogwa le 23 juillet', async () => {
    const { parseOccurrence } = await import('../src/db/fetes-data')
    const jour = (k: string) => { const d = parseOccurrence(k)!.date; return [d.getMonth() + 1, d.getDate()] }
    expect(jour('mwaka-mpya:2027')).toEqual([1, 1])
    expect(jour('wanyamapori:2027')).toEqual([3, 3])
    expect(jour('pasaka:2027')).toEqual([3, 28])
    expect(jour('wafanyakazi:2027')).toEqual([5, 1])
    expect(jour('mama:2027')).toEqual([5, 9])
    expect(jour('kiswahili:2027')).toEqual([7, 7])
    expect(jour('mwaka-kogwa:2027')).toEqual([7, 23])
    expect(jour('nane-nane:2027')).toEqual([8, 8])
    expect(jour('ndege-wanaohama:2027')).toEqual([10, 9])
    expect(jour('krismasi:2027')).toEqual([12, 25])
    expect(jour('ziua-barza:2027')).toEqual([12, 9])
    const { CALENDRIER } = await import('../src/db/fetes-data')
    expect(CALENDRIER.fetes.filter((f) => f.ferie).map((f) => f.id)).toEqual(['mwaka-mpya', 'idd-fitr', 'pasaka', 'wafanyakazi', 'idd-hajj', 'kiswahili', 'nane-nane', 'krismasi'])
  })
  it('les deux Idd suivent la table lunaire de 2027 à 2032 ; hors table, pas de fête et pas d’erreur', async () => {
    const { parseOccurrence, FETES } = await import('../src/db/fetes-data')
    const { dateOf, occurrencesBetween } = await import('../src/engine/fetes')
    const jour = (k: string) => { const d = parseOccurrence(k)!.date; return [d.getMonth() + 1, d.getDate()] }
    const fitr = [[3, 9], [2, 26], [2, 14], [2, 4], [1, 24], [1, 14]]
    const hajj = [[5, 16], [5, 5], [4, 24], [4, 13], [4, 2], [3, 22]]
    for (const [i, an] of [2027, 2028, 2029, 2030, 2031, 2032].entries()) {
      expect(jour(`idd-fitr:${an}`), `fitr ${an}`).toEqual(fitr[i])
      expect(jour(`idd-hajj:${an}`), `hajj ${an}`).toEqual(hajj[i])
    }
    const idd = FETES.filter((f) => f.date.type === 'table')
    expect(idd.map((f) => f.id)).toEqual(['idd-fitr', 'idd-hajj'])
    for (const f of idd) {
      expect(f.quand?.fr, f.id).toMatch(/un jour près/)
      expect(dateOf(f, 2026), `${f.id} 2026`).toBeUndefined()
      expect(dateOf(f, 2033), `${f.id} 2033`).toBeUndefined()
    }
    // Une fenêtre qui sort de la table (2025 à 2026) ne donne ni fête lunaire ni erreur.
    expect(occurrencesBetween(idd, new Date(2025, 0, 1), new Date(2026, 11, 31))).toEqual([])
    // Aucune des fêtes du monde ne tombe le même jour qu'une autre entre 2027 et 2032.
    const vus = new Map<string, string>()
    for (const o of occurrencesBetween(FETES.filter((f) => f.date.type !== 'anniversaire'), new Date(2027, 0, 1), new Date(2032, 11, 31))) {
      const clef = o.date.toDateString()
      expect(vus.get(clef), `${o.key} le même jour que ${vus.get(clef)}`).toBeUndefined()
      vus.set(clef, o.key)
    }
  })
  it('les skins sont ceux du monde swahili, avec les noms swahilis des fêtes partagées', async () => {
    const { SKIN_DEFS, SKIN_BY_ID } = await import('../src/db/objets-data')
    const { CALENDRIER } = await import('../src/db/fetes-data')
    const fetes = new Set(CALENDRIER.fetes.map((f) => f.id))
    expect(SKIN_DEFS).toHaveLength(6)
    expect(SKIN_DEFS.every((d) => fetes.has(d.fete))).toBe(true)
    expect(SKIN_BY_ID.get('anniversaire:potion')?.ro).toBe('Keki ya kuzaliwa')
    expect(SKIN_BY_ID.get('ziua-barza:plume')?.ro).toBe('Unyoya wa korongo')
  })
  it('les packs de fêtes évitent ce qui est écarté (drapeau, armée, État, croix, animal sacrifié)', () => {
    for (const f of JSON.parse(readFileSync('content/fetes/calendrier.sw.json', 'utf8')).fetes as { id: string; pack: string }[]) {
      const txt = readFileSync(`content/fetes/fete.${f.pack.replace('sw.fete.', 'sw.')}.json`, 'utf8').toLowerCase()
      for (const mot of ['bendera', 'drapeau', 'jeshi', 'armée', 'rais', 'chama', 'parti', 'croix', 'msalaba', 'sacrifi', 'mchinjo', 'chinja', 'popobawa', 'giraffe', 'twiga']) expect(txt, `${f.pack} : ${mot}`).not.toMatch(new RegExp(`\\b${mot}`, 'i'))
    }
  })
  it('les packs de fêtes sont en swahili sans accent, avec une traduction française, et notent leur doute', () => {
    for (const f of JSON.parse(readFileSync('content/fetes/calendrier.sw.json', 'utf8')).fetes as { pack: string }[]) {
      const p = JSON.parse(readFileSync(`content/fetes/fete.${f.pack.replace('sw.fete.', 'sw.')}.json`, 'utf8'))
      expect(p.lang).toBe('sw')
      expect(p.sources).toEqual(['fr'])
      for (const it of p.items.filter((i: { type: string }) => i.type === 'vocab' || i.type === 'phrase')) {
        expect(it.text, it.id).not.toMatch(/[áàâäéèêëíìîïóòôöúùûüñç]/i)
        expect(it.fr, it.id).toBeTruthy()
        expect(it.examples[0].text, it.id).not.toMatch(/[áàâäéèêëíìîïóòôöúùûüñç]/i)
      }
    }
  })
})
