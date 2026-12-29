// Monde polonais : calendrier, textes et skins sont choisis à l'import d'après la langue apprise.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'

const store = new Map<string, string>()
beforeEach(() => {
  vi.resetModules()
  store.clear()
  store.set('storklang.targetLang', 'pl')
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })
})
afterEach(() => vi.unstubAllGlobals())

describe('monde polonais : fêtes', () => {
  it('le calendrier, les noms courts et la grammaire couvrent les mêmes fêtes', async () => {
    const { CALENDRIER } = await import('../src/db/fetes-data')
    const { FETE_COURT, FETE_GRAM, couleursOf } = await import('../src/engine/fete-jour')
    const calendrier = JSON.parse(readFileSync('content/fetes/calendrier.pl.json', 'utf8'))
    expect(CALENDRIER.fetes.map((f) => f.id)).toEqual(calendrier.fetes.map((f: { id: string }) => f.id))
    for (const f of CALENDRIER.fetes) {
      expect(FETE_COURT[f.id], `court ${f.id}`).toBeTruthy()
      const g = FETE_GRAM[f.id]
      expect(g?.titre, `gram ${f.id}`).toBeTruthy()
      expect(g.q.ro, `trou ${f.id}`).toContain('___')
      expect(g.q.choix, `choix ${f.id}`).toHaveLength(3)
      expect(g.q.choix[0], `bonne réponse ${f.id}`).toBeTruthy()
      expect(couleursOf(f.id)[0], `couleur ${f.id}`).not.toBe('#c4402f')
    }
  })
  it('chaque fête a une icône qui existe, et Wigilia a la carte de la troupe polonaise', async () => {
    const { CALENDRIER } = await import('../src/db/fetes-data')
    const { carteOf, TROUPE, postale } = await import('../src/engine/fete-jour')
    for (const f of CALENDRIER.fetes) expect(existsSync(`src/assets/fetes/${f.icone}.svg`), f.icone).toBe(true)
    expect(carteOf('wigilia')).toBe('troupe')
    expect(TROUPE.map((t) => t[0])).toEqual(['halina', 'hania', 'staszek'])
    expect(postale('anniversaire', 'Léo').ro).toContain('Léo')
    expect(postale('ziua-barza', 'Léo').ro).toContain('Barza')
  })
  it('la Toussaint reste sobre, et les fêtes mobiles suivent Pâques occidentale', async () => {
    const { estSobre, musiqueOf } = await import('../src/engine/fete-jour')
    const { parseOccurrence } = await import('../src/db/fetes-data')
    expect(estSobre('wszystkich-swietych')).toBe(true)
    expect(musiqueOf('wszystkich-swietych')).toBeUndefined()
    const jour = (k: string) => { const d = parseOccurrence(k)!.date; return [d.getMonth() + 1, d.getDate()] }
    expect(jour('wielkanoc:2027')).toEqual([3, 28])
    expect(jour('smigus-dyngus:2027')).toEqual([3, 29])
    expect(jour('tlusty-czwartek:2027')).toEqual([2, 4])
  })
  it('en interface anglaise, la grammaire et les noms sont en anglais', async () => {
    store.set('storklang.uiLang', 'en')
    const { FETE_GRAM, FETE_COURT, postale } = await import('../src/engine/fete-jour')
    expect(FETE_GRAM.wigilia.fr).toBe('We share the Christmas wafer.')
    expect(FETE_GRAM.wigilia.explication).toContain('takes the instrumental')
    expect(FETE_COURT.anniversaire).toBe('Your birthday')
    expect(postale('anniversaire', 'Léo').fr).toContain('happy birthday')
  })
  it('les skins sont ceux du monde polonais, avec les noms polonais des fêtes partagées', async () => {
    const { SKIN_DEFS, SKIN_BY_ID } = await import('../src/db/objets-data')
    const { CALENDRIER } = await import('../src/db/fetes-data')
    const fetes = new Set(CALENDRIER.fetes.map((f) => f.id))
    expect(SKIN_DEFS.every((d) => fetes.has(d.fete))).toBe(true)
    expect(SKIN_BY_ID.get('anniversaire:potion')?.ro).toBe('Tort urodzinowy')
  })
})
