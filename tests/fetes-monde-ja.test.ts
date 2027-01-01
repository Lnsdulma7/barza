// Monde japonais : calendrier, textes et skins sont choisis à l'import d'après la langue apprise.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { hasKanji, plainOf } from '../src/engine/ecritures-ja'

const store = new Map<string, string>()
beforeEach(() => {
  vi.resetModules()
  store.clear()
  store.set('storklang.targetLang', 'ja')
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })
})
afterEach(() => vi.unstubAllGlobals())

const lire = (f: string) => JSON.parse(readFileSync(`content/fetes/${f}.json`, 'utf8'))
const fetes: { id: string; pack: string; ro: string; salut: { ro: string; ruby: string } }[] = lire('calendrier.ja').fetes
const packDe = (f: { pack: string }) => lire(`fete.${f.pack.replace('ja.fete.', 'ja.')}`)

describe('monde japonais : fêtes', () => {
  it('le calendrier, les noms courts et la grammaire couvrent les mêmes fêtes', async () => {
    const { CALENDRIER } = await import('../src/db/fetes-data')
    const { FETE_COURT, FETE_GRAM, couleursOf } = await import('../src/engine/fete-jour')
    expect(CALENDRIER.fetes.map((f) => f.id)).toEqual(fetes.map((f) => f.id))
    expect(CALENDRIER.fetes).toHaveLength(14)
    for (const f of CALENDRIER.fetes) {
      expect(FETE_COURT[f.id], `court ${f.id}`).toBeTruthy()
      const g = FETE_GRAM[f.id]
      expect(g?.titre, `gram ${f.id}`).toBeTruthy()
      expect(new Set(g.q.choix).size, `choix distincts ${f.id}`).toBe(3)
      expect(g.q.ro.replace('___', g.q.choix[0]), `la bonne réponse redonne la phrase ${f.id}`).toBe(g.ro)
      expect(hasKanji(g.ro), `grammaire en kana ${f.id}`).toBe(false)
      expect(couleursOf(f.id)[0], `couleur ${f.id}`).not.toBe('#c4402f')
    }
  })
  it('chaque fête a une icône, un pack, et Shōgatsu a la carte de la troupe japonaise', async () => {
    const { CALENDRIER, FETE_PACKS } = await import('../src/db/fetes-data')
    const { carteOf, TROUPE, postale } = await import('../src/engine/fete-jour')
    for (const f of CALENDRIER.fetes) {
      expect(existsSync(`src/assets/fetes/${f.icone}.svg`), f.icone).toBe(true)
      expect(FETE_PACKS.has(f.pack), f.pack).toBe(true)
    }
    expect(carteOf('shogatsu')).toBe('troupe')
    for (const [a] of TROUPE) expect(existsSync(`src/assets/allies/${a}-content.svg`), a).toBe(true)
    expect(postale('anniversaire', 'Léo').ro).toMatch(/^Léoさん、/)
    expect(postale('anniversaire').ro).toMatch(/^おたんじょうび/)
    expect(postale('ziua-barza').ro).toMatch(/^こんにちは/)
  })
  it('les dates : fixes, et la table de 2027 à 2032 pour Setsubun, Tsukimi et Tōji ; hors table, rien et pas d’erreur', async () => {
    const { parseOccurrence, FETES } = await import('../src/db/fetes-data')
    const { dateOf, occurrencesBetween } = await import('../src/engine/fetes')
    const jour = (k: string) => { const d = parseOccurrence(k)!.date; return [d.getMonth() + 1, d.getDate()] }
    const fixes: Record<string, number[]> = { shogatsu: [1, 1], hinamatsuri: [3, 3], hanami: [3, 27], kodomo: [5, 5], tanabata: [7, 7], obon: [8, 13], kounotori: [9, 24], 'shichi-go-san': [11, 15], omisoka: [12, 31], 'ziua-barza': [12, 9] }
    for (const [id, d] of Object.entries(fixes)) expect(jour(`${id}:2027`), id).toEqual(d)
    const tables: Record<string, number[][]> = {
      setsubun: [[2, 3], [2, 3], [2, 2], [2, 3], [2, 3], [2, 3]],
      tsukimi: [[9, 15], [10, 3], [9, 22], [9, 12], [10, 1], [9, 19]],
      toji: [[12, 22], [12, 21], [12, 21], [12, 22], [12, 22], [12, 21]],
    }
    for (const [id, dates] of Object.entries(tables)) for (const [i, d] of dates.entries()) expect(jour(`${id}:${2027 + i}`), `${id} ${2027 + i}`).toEqual(d)
    const table = FETES.filter((f) => f.date.type === 'table')
    expect(table.map((f) => f.id)).toEqual(Object.keys(tables))
    for (const f of table) for (const an of [2026, 2033]) expect(dateOf(f, an), `${f.id} ${an}`).toBeUndefined()
    expect(FETES.filter((f) => f.ferie).map((f) => f.id)).toEqual(['shogatsu', 'kodomo'])
    // Aucune des fêtes du monde ne tombe le même jour qu'une autre entre 2027 et 2032.
    const vus = new Map<string, string>()
    for (const o of occurrencesBetween(FETES.filter((f) => f.date.type !== 'anniversaire'), new Date(2027, 0, 1), new Date(2032, 11, 31))) {
      const clef = o.date.toDateString()
      expect(vus.get(clef), `${o.key} le même jour que ${vus.get(clef)}`).toBeUndefined()
      vus.set(clef, o.key)
    }
  })
  it('les vœux portent leurs lectures, et la table de furigana les connaît dès le démarrage', async () => {
    await import('../src/db/fetes-data')
    const { rubyFor } = await import('../src/engine/ruby-lookup')
    for (const f of fetes) {
      expect(plainOf(f.salut.ruby), f.id).toBe(f.salut.ro)
      expect(packDe(f).items.some((i: { type: string; text?: string }) => i.type === 'phrase' && i.text === f.salut.ro), `vœu dans le pack ${f.id}`).toBe(true)
      expect(rubyFor(f.salut.ro), f.id).toBe(f.salut.ruby)
      expect(hasKanji(f.ro), `nom en kana ${f.id}`).toBe(false)
    }
  })
  it('les skins sont ceux du monde japonais, avec les noms japonais des fêtes partagées', async () => {
    const { SKIN_DEFS, SKIN_BY_ID } = await import('../src/db/objets-data')
    expect(SKIN_DEFS).toHaveLength(6)
    expect(SKIN_DEFS.every((d) => fetes.some((f) => f.id === d.fete))).toBe(true)
    expect(SKIN_BY_ID.get('ziua-barza:plume')?.ro).toBe('コウノトリの はね')
  })
  it('les packs évitent ce qui est écarté (drapeau, empereur, armée, culte, poupées impériales, sabre)', () => {
    for (const f of fetes) {
      const txt = JSON.stringify(packDe(f)).toLowerCase()
      for (const mot of ['drapeau', 'empereur', 'impérial', 'armée', 'guerrier', 'samouraï', 'sanctuaire', 'temple', 'prière', 'autel', 'prince', '天皇', '神社', '寺', '国旗', '武士', '雛人形']) expect(new RegExp(/^[a-zï]/.test(mot) ? `(?<!\\p{L})${mot}` : mot, 'u').test(txt), `${f.id} : ${mot}`).toBe(false)
    }
  })
  it('les packs ont une traduction française et notent leur doute', () => {
    const doutes = fetes.flatMap((f) => packDe(f).items).filter((i: { review?: { status: string } }) => i.review?.status === 'doute')
    expect(doutes.map((i: { text: string }) => i.text)).toEqual(['楽しいひな祭りを！', 'こどもの日、おめでとう！', 'よいお盆を。', 'お帰り、コウノトリ！'])
    for (const f of fetes) {
      const p = packDe(f)
      expect(p.lang).toBe('ja')
      expect(p.sources).toEqual(['fr'])
      for (const it of p.items.slice(1)) { expect(it.fr, it.id).toBeTruthy(); expect(it.examples[0].fr, it.id).toBeTruthy() }
    }
  })
})
