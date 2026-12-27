// Monde anglais : le calendrier, les skins et les textes de fêtes sont choisis à l'import d'après la langue apprise
// (copie dans localStorage). On recharge les modules avec l'anglais pour vérifier qu'ils sont complets.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'

const store = new Map<string, string>()
beforeEach(() => {
  vi.resetModules()
  store.clear()
  store.set('storklang.targetLang', 'es')
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })
})
afterEach(() => vi.unstubAllGlobals())

describe('monde espagnol', () => {
  it('le calendrier, les noms courts et la grammaire couvrent les mêmes fêtes', async () => {
    const { CALENDRIER } = await import('../src/db/fetes-data')
    const { FETE_COURT, FETE_GRAM, couleursOf } = await import('../src/engine/fete-jour')
    const calendrier = JSON.parse(readFileSync('content/fetes/calendrier.es.json', 'utf8'))
    expect(CALENDRIER.fetes.map((f) => f.id)).toEqual(calendrier.fetes.map((f: { id: string }) => f.id))
    for (const f of CALENDRIER.fetes) {
      expect(FETE_COURT[f.id], `court ${f.id}`).toBeTruthy()
      const g = FETE_GRAM[f.id]
      expect(g?.titre, `gram ${f.id}`).toBeTruthy()
      expect(g.q.ro, `trou ${f.id}`).toContain('___')
      expect(g.q.choix, `choix ${f.id}`).toHaveLength(3)
      expect(couleursOf(f.id)[0], `couleur ${f.id}`).not.toBe('#c4402f')
    }
  })
  it('chaque fête a sa propre icône, dessinée, sans emprunt aux fêtes des autres mondes', async () => {
    const { CALENDRIER } = await import('../src/db/fetes-data')
    const communes = ['valentine', 'anniversaire', 'ziua-barza']
    const icones = CALENDRIER.fetes.map((f) => f.icone)
    expect(new Set(icones).size).toBe(icones.length)
    for (const i of icones) {
      expect(i.startsWith('es-') || communes.includes(i), i).toBe(true)
      expect(existsSync(`src/assets/fetes/${i}.svg`), i).toBe(true)
    }
  })
  it('les skins sont ceux du monde espagnol, et les identifiants partagés gardent le nom anglais', async () => {
    const { SKIN_DEFS, SKIN_BY_ID } = await import('../src/db/objets-data')
    const { CALENDRIER } = await import('../src/db/fetes-data')
    const fetes = new Set(CALENDRIER.fetes.map((f) => f.id))
    expect(SKIN_DEFS.every((d) => fetes.has(d.fete))).toBe(true)
    expect(SKIN_BY_ID.get('anniversaire:potion')?.ro).toBe('Tarta de cumpleaños')
  })
})

describe('monde roumain', () => {
  it('garde les noms roumains des skins partagés', async () => {
    store.set('storklang.targetLang', 'ro')
    const { SKIN_BY_ID } = await import('../src/db/objets-data')
    expect(SKIN_BY_ID.get('anniversaire:potion')?.ro).toBe('Tort')
  })
})
