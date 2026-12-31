// Monde grec : calendrier, textes et skins sont choisis à l'import d'après la langue apprise.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'

const store = new Map<string, string>()
beforeEach(() => {
  vi.resetModules()
  store.clear()
  store.set('storklang.targetLang', 'el')
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })
})
afterEach(() => vi.unstubAllGlobals())

describe('monde grec : fêtes', () => {
  it('le calendrier, les noms courts et la grammaire couvrent les mêmes fêtes', async () => {
    const { CALENDRIER } = await import('../src/db/fetes-data')
    const { FETE_COURT, FETE_GRAM, couleursOf } = await import('../src/engine/fete-jour')
    const calendrier = JSON.parse(readFileSync('content/fetes/calendrier.el.json', 'utf8'))
    expect(CALENDRIER.fetes.map((f) => f.id)).toEqual(calendrier.fetes.map((f: { id: string }) => f.id))
    expect(CALENDRIER.fetes).toHaveLength(14)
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
  it('chaque fête a une icône qui existe, et Різдво a la carte de la troupe grecne', async () => {
    const { CALENDRIER } = await import('../src/db/fetes-data')
    const { carteOf, TROUPE, postale } = await import('../src/engine/fete-jour')
    for (const f of CALENDRIER.fetes) expect(existsSync(`src/assets/fetes/${f.icone}.svg`), f.icone).toBe(true)
    expect(carteOf('christougenna')).toBe('troupe')
    expect(carteOf('anniversaire')).toBe('postale')
    expect(TROUPE.map((t) => t[0])).toEqual(['eleni', 'yannis', 'despina'])
    expect(postale('anniversaire', 'Léo').ro).toContain('Léo')
    expect(postale('ziua-barza', 'Léo').ro).toContain('Léo')
  })
  it('les dates : Pâques orthodoxe, Tsiknopempti et Kathara Deftera avant, fixes', async () => {
    const { parseOccurrence, CALENDRIER } = await import('../src/db/fetes-data')
    const jour = (k: string) => { const d = parseOccurrence(k)!.date; return [d.getMonth() + 1, d.getDate()] }
    expect(jour('pascha:2027')).toEqual([5, 2])
    expect(jour('tsiknopempti:2027')).toEqual([3, 4])
    expect(jour('kathara-deftera:2027')).toEqual([3, 15])
    expect(jour('christougenna:2027')).toEqual([12, 25])
    expect(jour('klidonas:2027')).toEqual([6, 23])
    expect(jour('glossa:2027')).toEqual([2, 9])
    expect(CALENDRIER.fetes.filter((f) => f.ferie).map((f) => f.id)).toEqual(['protochronia', 'kathara-deftera', 'pascha', 'protomagia', 'dekapentavgoustos', 'christougenna'])
  })
  it('les skins sont ceux du monde grec, avec les noms grecs des fêtes partagées', async () => {
    const { SKIN_DEFS, SKIN_BY_ID } = await import('../src/db/objets-data')
    const { CALENDRIER } = await import('../src/db/fetes-data')
    const fetes = new Set(CALENDRIER.fetes.map((f) => f.id))
    expect(SKIN_DEFS.every((d) => fetes.has(d.fete))).toBe(true)
    expect(SKIN_BY_ID.get('anniversaire:potion')?.ro).toBe('Τούρτα γενεθλίων')
    expect(SKIN_BY_ID.get('ziua-barza:plume')?.ro).toBe('Φτερό πελαργού')
  })
  it('les packs de fêtes évitent ce qui est écarté (drapeau, armée, Russie)', () => {
    for (const f of JSON.parse(readFileSync('content/fetes/calendrier.el.json', 'utf8')).fetes as { pack: string }[]) {
      const txt = readFileSync(`content/fetes/fete.${f.pack.replace('el.fete.', 'el.')}.json`, 'utf8').toLowerCase()
      for (const mot of ['turquie', 'chypre', 'macédoine', 'armée', 'drapeau', 'soldat']) expect(txt, `${f.pack} : ${mot}`).not.toContain(mot)
    }
  })
})
