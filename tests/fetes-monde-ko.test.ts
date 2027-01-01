// Monde coréen : calendrier, textes et skins sont choisis à l'import d'après la langue apprise.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'

const store = new Map<string, string>()
beforeEach(() => {
  vi.resetModules()
  store.clear()
  store.set('storklang.targetLang', 'ko')
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })
})
afterEach(() => vi.unstubAllGlobals())

const lire = (f: string) => JSON.parse(readFileSync(`content/fetes/${f}.json`, 'utf8'))
const fetes: { id: string; pack: string; ro: string; salut: { ro: string; ruby?: string } }[] = lire('calendrier.ko').fetes
const packDe = (f: { pack: string }) => lire(`fete.${f.pack.replace('ko.fete.', 'ko.')}`)

describe('monde coréen : fêtes', () => {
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
      expect(couleursOf(f.id)[0], `couleur ${f.id}`).not.toBe('#c4402f')
    }
  })
  it('chaque fête a une icône, un pack, et Seollal a la carte de la troupe coréenne', async () => {
    const { CALENDRIER, FETE_PACKS } = await import('../src/db/fetes-data')
    const { carteOf, TROUPE, postale } = await import('../src/engine/fete-jour')
    for (const f of CALENDRIER.fetes) {
      expect(existsSync(`src/assets/fetes/${f.icone}.svg`), f.icone).toBe(true)
      expect(FETE_PACKS.has(f.pack), f.pack).toBe(true)
    }
    expect(carteOf('seollal')).toBe('troupe')
    for (const [a] of TROUPE) expect(existsSync(`src/assets/allies/${a}-content.svg`), a).toBe(true)
    expect(postale('anniversaire', 'Léo').ro).toMatch(/^Léo 씨, /)
    expect(postale('anniversaire').ro).toMatch(/^생일 축하해요/)
    expect(postale('ziua-barza').ro).toMatch(/^안녕하세요/)
  })
  it('les dates : fixes, et la table de 2027 à 2032 pour les sept fêtes lunaires ; hors table, rien et pas d’erreur', async () => {
    const { parseOccurrence, FETES } = await import('../src/db/fetes-data')
    const { dateOf, occurrencesBetween } = await import('../src/engine/fetes')
    const jour = (k: string) => { const d = parseOccurrence(k)!.date; return [d.getMonth() + 1, d.getDate()] }
    const fixes: Record<string, number[]> = { eorininal: [5, 5], eobeoinal: [5, 8], hangeulnal: [10, 9], gimjang: [11, 22], seongtanjeol: [12, 25], 'ziua-barza': [12, 9] }
    for (const [id, d] of Object.entries(fixes)) expect(jour(`${id}:2027`), id).toEqual(d)
    const tables: Record<string, number[][]> = {
      seollal: [[2, 7], [1, 27], [2, 13], [2, 3], [1, 23], [2, 11]],
      daeboreum: [[2, 21], [2, 10], [2, 27], [2, 17], [2, 6], [2, 25]],
      seokga: [[5, 13], [5, 2], [5, 20], [5, 9], [5, 28], [5, 16]],
      dano: [[6, 9], [5, 28], [6, 16], [6, 5], [6, 24], [6, 12]],
      boknal: [[7, 20], [7, 14], [7, 19], [7, 14], [7, 19], [7, 13]],
      chuseok: [[9, 15], [10, 3], [9, 22], [9, 12], [10, 1], [9, 19]],
      dongji: [[12, 22], [12, 21], [12, 21], [12, 22], [12, 22], [12, 21]],
    }
    for (const [id, dates] of Object.entries(tables)) for (const [i, d] of dates.entries()) expect(jour(`${id}:${2027 + i}`), `${id} ${2027 + i}`).toEqual(d)
    const table = FETES.filter((f) => f.date.type === 'table')
    expect(table.map((f) => f.id)).toEqual(Object.keys(tables))
    for (const f of table) for (const an of [2026, 2033]) expect(dateOf(f, an), `${f.id} ${an}`).toBeUndefined()
    expect(FETES.filter((f) => f.ferie).map((f) => f.id)).toEqual(['seollal', 'eorininal', 'seokga', 'chuseok', 'hangeulnal', 'seongtanjeol'])
    // Aucune des fêtes du monde ne tombe le même jour qu'une autre entre 2027 et 2032.
    const vus = new Map<string, string>()
    for (const o of occurrencesBetween(FETES.filter((f) => f.date.type !== 'anniversaire'), new Date(2027, 0, 1), new Date(2032, 11, 31))) {
      const clef = o.date.toDateString()
      expect(vus.get(clef), `${o.key} le même jour que ${vus.get(clef)}`).toBeUndefined()
      vus.set(clef, o.key)
    }
  })
  it('les vœux sont en hangeul seul, sans lecture annotée, et présents dans le pack de leur fête', async () => {
    for (const f of fetes) {
      expect(f.salut.ruby, f.id).toBeUndefined()
      expect(/^[\p{Script=Hangul}\s.,!?]+$/u.test(f.salut.ro), `vœu ${f.id}`).toBe(true)
      expect(/^[\p{Script=Hangul}\s]+$/u.test(f.ro), `nom ${f.id}`).toBe(true)
      expect(packDe(f).items.some((i: { type: string; text?: string }) => i.type === 'phrase' && i.text === f.salut.ro), `vœu dans le pack ${f.id}`).toBe(true)
    }
  })
  it('les skins sont ceux du monde coréen, avec les noms coréens des fêtes partagées', async () => {
    const { SKIN_DEFS, SKIN_BY_ID } = await import('../src/db/objets-data')
    expect(SKIN_DEFS).toHaveLength(6)
    expect(SKIN_DEFS.every((d) => fetes.some((f) => f.id === d.fete))).toBe(true)
    expect(SKIN_BY_ID.get('ziua-barza:plume')?.ro).toBe('황새의 깃털')
  })
  it('les packs évitent ce qui est écarté (drapeau, statue, culte, rites aux ancêtres, viande de chien)', () => {
    for (const f of fetes) {
      const txt = JSON.stringify(packDe(f)).toLowerCase()
      for (const mot of ['drapeau', 'statue', 'temple', 'prière', 'autel', 'ancêtre', 'bouddha', 'chien', '태극기', '제사', '차례', '개고기']) expect(new RegExp(/^[a-zéê]/.test(mot) ? `(?<!\\p{L})${mot}` : mot, 'u').test(txt), `${f.id} : ${mot}`).toBe(false)
    }
  })
  it('les packs ont une traduction française, leurs vœux non courants notent le doute', () => {
    const doutes = fetes.flatMap((f) => packDe(f).items).filter((i: { review?: { status: string } }) => i.review?.status === 'doute')
    expect(doutes.map((i: { text: string }) => i.text)).toEqual(['보름달처럼 환한 한 해 보내세요!', '어린이날 축하해요!', '부모님, 감사합니다!', '환하고 평안한 하루 보내세요!', '즐거운 단오 보내세요!', '시원한 여름 보내세요!', '한글날을 축하해요!', '김장 맛있게 담그세요!', '따뜻한 팥죽 드세요!'])
    for (const f of fetes) {
      const p = packDe(f)
      expect(p.lang).toBe('ko')
      expect(p.sources).toEqual(['fr'])
      for (const it of p.items.slice(1)) { expect(it.fr, it.id).toBeTruthy(); expect(it.examples[0].fr, it.id).toBeTruthy() }
    }
  })
})
