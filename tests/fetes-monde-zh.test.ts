// Monde chinois : calendrier, textes et skins sont choisis à l'import d'après la langue apprise.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'

const store = new Map<string, string>()
beforeEach(() => {
  vi.resetModules()
  store.clear()
  store.set('storklang.targetLang', 'zh')
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })
})
afterEach(() => vi.unstubAllGlobals())

const calendrier = () => JSON.parse(readFileSync('content/fetes/calendrier.zh.json', 'utf8')) as { fetes: { id: string; pack: string; date: { type: string; dates?: Record<string, string> } }[] }
const fichier = (pack: string) => `content/fetes/fete.${pack.replace('zh.fete.', 'zh.')}.json`

describe('monde chinois : fêtes', () => {
  it('le calendrier, les noms courts et la grammaire couvrent les mêmes fêtes', async () => {
    const { CALENDRIER } = await import('../src/db/fetes-data')
    const { FETE_COURT, FETE_GRAM, couleursOf } = await import('../src/engine/fete-jour')
    expect(CALENDRIER.fetes.map((f) => f.id)).toEqual(calendrier().fetes.map((f) => f.id))
    expect(CALENDRIER.fetes).toHaveLength(14)
    for (const f of CALENDRIER.fetes) {
      expect(FETE_COURT[f.id], `court ${f.id}`).toBeTruthy()
      const g = FETE_GRAM[f.id]
      expect(g?.titre, `gram ${f.id}`).toBeTruthy()
      expect(g.q.ro, `trou ${f.id}`).toContain('___')
      expect(g.q.choix, `choix ${f.id}`).toHaveLength(3)
      expect(new Set(g.q.choix).size, `choix distincts ${f.id}`).toBe(3)
      expect(g.ro, `la phrase contient la bonne réponse ${f.id}`).toContain(g.q.choix[0])
      expect(g.q.ro.replace('___', g.q.choix[0]), `la phrase à trou, complétée, redonne la phrase ${f.id}`).toBe(g.ro.replace(/[.]$/, ''))
      expect(couleursOf(f.id)[0], `couleur ${f.id}`).not.toBe('#c4402f')
    }
  })
  it('chaque fête a une icône qui existe et un pack ; Chunjie a la carte de la troupe chinoise, Qingming est sobre', async () => {
    const { CALENDRIER, FETE_PACKS } = await import('../src/db/fetes-data')
    const { carteOf, TROUPE, postale, estSobre } = await import('../src/engine/fete-jour')
    for (const f of CALENDRIER.fetes) {
      expect(existsSync(`src/assets/fetes/${f.icone}.svg`), f.icone).toBe(true)
      expect(FETE_PACKS.has(f.pack), f.pack).toBe(true)
    }
    expect(carteOf('chunjie')).toBe('troupe')
    expect(carteOf('anniversaire')).toBe('postale')
    expect(TROUPE.map((t) => t[0])).toEqual(['mei', 'li', 'wang'])
    expect(estSobre('qingming')).toBe(true)
    expect(estSobre('chunjie')).toBe(false)
    expect(postale('anniversaire', 'Léo').ro).toContain('Léo')
    expect(postale('ziua-barza', 'Léo').ro).toContain('Léo')
    expect(postale('anniversaire').ro).toContain('生日快乐')
  })
  it('les dates de 2027 à 2029 sont celles de la planche (table), sans calcul Intl : Nouvel An le 6 février 2027, Petit Nouvel An le 30 janvier', async () => {
    const { parseOccurrence, CALENDRIER } = await import('../src/db/fetes-data')
    const jour = (k: string) => { const d = parseOccurrence(k)!.date; return [d.getFullYear(), d.getMonth() + 1, d.getDate()] }
    const attendu: Record<string, string[]> = {
      yuandan: ['01-01', '01-01', '01-01'], laba: ['01-15', '01-04', '01-22'], xiaonian: ['01-30', '01-19', '02-06'], chunjie: ['02-06', '01-26', '02-13'],
      yuanxiao: ['02-20', '02-09', '02-27'], longtaitou: ['03-09', '02-26', '03-16'], qingming: ['04-05', '04-04', '04-04'], duanwu: ['06-09', '05-28', '06-16'],
      qixi: ['08-08', '08-26', '08-16'], zhongqiu: ['09-15', '10-03', '09-22'], chongyang: ['10-08', '10-26', '10-16'], dongzhi: ['12-22', '12-21', '12-21'],
    }
    for (const [id, dates] of Object.entries(attendu)) for (const [i, an] of [2027, 2028, 2029].entries()) {
      const [m, j] = dates[i].split('-').map(Number)
      expect(jour(`${id}:${an}`), `${id} ${an}`).toEqual([an, m, j])
    }
    expect(jour('ziua-barza:2027')).toEqual([2027, 12, 9])
    expect(CALENDRIER.fetes.filter((f) => f.ferie).map((f) => f.id)).toEqual(['yuandan', 'chunjie', 'qingming', 'duanwu', 'zhongqiu'])
    // Dix fêtes lunaires et deux fêtes solaires en table, avec un libellé « quand » ; aucun calcul `chinese` de Intl.
    const tables = calendrier().fetes.filter((f) => f.date.type === 'table')
    expect(tables).toHaveLength(11)
    for (const f of tables) expect(Object.keys(f.date.dates!).sort(), f.id).toEqual(['2027', '2028', '2029'])
    expect(readFileSync('content/fetes/calendrier.zh.json', 'utf8')).not.toMatch(/Intl|"chinese"/)
  })
  it('hors de la table (2026, 2030), les fêtes en table n’existent pas, sans erreur ; aucune fête ne tombe le même jour qu’une autre', async () => {
    const { FETES } = await import('../src/db/fetes-data')
    const { dateOf, occurrencesBetween } = await import('../src/engine/fetes')
    const tables = FETES.filter((f) => f.date.type === 'table')
    for (const f of tables) { expect(dateOf(f, 2026), `${f.id} 2026`).toBeUndefined(); expect(dateOf(f, 2030), `${f.id} 2030`).toBeUndefined() }
    expect(occurrencesBetween(tables, new Date(2025, 0, 1), new Date(2026, 11, 31))).toEqual([])
    const vus = new Map<string, string>()
    for (const o of occurrencesBetween(FETES.filter((f) => f.date.type !== 'anniversaire'), new Date(2027, 0, 1), new Date(2029, 11, 31))) {
      const clef = o.date.toDateString()
      expect(vus.get(clef), `${o.key} le même jour que ${vus.get(clef)}`).toBeUndefined()
      vus.set(clef, o.key)
    }
  })
  it('les skins sont ceux du monde chinois, avec les noms chinois des fêtes partagées', async () => {
    const { SKIN_DEFS, SKIN_BY_ID } = await import('../src/db/objets-data')
    const { CALENDRIER } = await import('../src/db/fetes-data')
    const fetes = new Set(CALENDRIER.fetes.map((f) => f.id))
    expect(SKIN_DEFS).toHaveLength(6)
    expect(SKIN_DEFS.every((d) => fetes.has(d.fete))).toBe(true)
    expect(SKIN_BY_ID.get('anniversaire:potion')?.ro).toBe('生日蛋糕')
    expect(SKIN_BY_ID.get('ziua-barza:plume')?.ro).toBe('鹳的羽毛')
  })
  it('les packs de fêtes évitent ce qui est écarté (drapeau, armée, État, pétards, offrandes, encens, fantômes)', () => {
    for (const f of calendrier().fetes) {
      const txt = readFileSync(fichier(f.pack), 'utf8')
      for (const mot of ['国旗', '军', '鞭炮', '烟花', '爆竹', '香', '供品', '鬼', '纸钱', '坟', '五角星']) expect(txt, `${f.pack} : ${mot}`).not.toContain(mot)
      for (const mot of ['drapeau', 'armée', 'pétard', 'offrande', 'encens', 'fantôme']) expect(txt.toLowerCase(), `${f.pack} : ${mot}`).not.toMatch(new RegExp(`\\b${mot}`))
    }
  })
  it('les packs de fêtes sont en chinois avec pinyin, traduits en français et en anglais', () => {
    for (const f of calendrier().fetes) {
      const p = JSON.parse(readFileSync(fichier(f.pack), 'utf8'))
      expect(p.lang).toBe('zh')
      expect(p.sources).toEqual(['fr'])
      expect(p.items.length).toBeGreaterThanOrEqual(10)
      for (const it of p.items.filter((i: { type: string }) => i.type === 'vocab' || i.type === 'phrase')) {
        expect(it.text, it.id).toMatch(/[\u4e00-\u9fff]/)
        expect(it.ruby, it.id).toMatch(/\[[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]+\]/)
        expect(it.fr, it.id).toBeTruthy()
        expect(it.en, it.id).toBeTruthy()
        expect(it.examples[0].ruby, it.id).toBeTruthy()
        expect(it.examples[0].en, it.id).toBeTruthy()
      }
    }
  })
})
