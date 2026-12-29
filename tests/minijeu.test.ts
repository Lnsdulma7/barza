import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { BarzaDB } from '../src/db/db'
import { loseHeart, readHearts, winMinigame } from '../src/db/hearts-data'
import { indexItems } from '../src/engine/packs'
import { seededRng } from '../src/engine/quiz'
import {
  buildMarche, buildVendange, change, COINS, fallTime, gameOfDay, genderNote, leiRo, marcheHint, marcheWon,
  numberRo, ruleOfDay, spawnGap, VENDANGE_MS, VENDANGE_RULES, vendangeEnd, vendangeWon,
} from '../src/engine/minijeu'

const pack = JSON.parse(readFileSync('content/packs/core.b1.famille-quotidien.json', 'utf8'))
const items = indexItems([pack])

describe('alternance des jeux', () => {
  it('Vendange et Marché alternent un jour sur deux, y compris d’un mois à l’autre', () => {
    const days = ['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02']
    const g = days.map(gameOfDay)
    for (let i = 1; i < g.length; i++) expect(g[i]).not.toBe(g[i - 1])
  })

  it('la règle de la Vendange tourne : féminin, masculin, neutre', () => {
    const seen = new Set<string>()
    for (let d = 1; d <= 12; d++) {
      const day = `2026-12-${String(d).padStart(2, '0')}`
      if (gameOfDay(day) === 'vendange') seen.add(ruleOfDay(day).gender)
    }
    expect([...seen].sort()).toEqual(['f', 'm', 'n'])
  })
})

describe('Vendange', () => {
  it('accélère au fil des 60 s', () => {
    expect(spawnGap(0)).toBeGreaterThan(spawnGap(VENDANGE_MS))
    expect(fallTime(0)).toBeGreaterThan(fallTime(VENDANGE_MS))
  })

  for (const rule of VENDANGE_RULES) {
    it(`assez de grappes à toucher pour gagner (${rule.short})`, () => {
      for (let seed = 1; seed <= 20; seed++) {
        const g = buildVendange(items.values(), rule, seededRng(seed))
        expect(g.length).toBeGreaterThan(30)
        expect(g.filter((x) => x.ok).length).toBeGreaterThanOrEqual(15)
        for (const x of g) {
          expect(x.ok).toBe(x.gender === rule.gender)
          expect(x.at + x.fall).toBeLessThan(VENDANGE_MS + 6000)
          expect(x.x).toBeGreaterThanOrEqual(0)
          expect(x.x).toBeLessThanOrEqual(0.8)
        }
      }
    })
  }

  it('fin : 12 grappes gagnent, la 4e erreur arrête, le temps aussi', () => {
    expect(vendangeEnd({ caught: 12, errors: 3 }, 30_000)).toBe('gagne')
    expect(vendangeEnd({ caught: 5, errors: 4 }, 30_000)).toBe('trop-erreurs')
    expect(vendangeEnd({ caught: 11, errors: 0 }, VENDANGE_MS)).toBe('temps')
    expect(vendangeEnd({ caught: 11, errors: 0 }, 10_000)).toBeUndefined()
    expect(vendangeWon({ caught: 12, errors: 3 })).toBe(true)
    expect(vendangeWon({ caught: 11, errors: 0 })).toBe(false)
  })

  it('note « À retenir »', () => {
    expect(genderNote('pom', 'm', 'pomi')).toBe('masculin : un pom, doi pomi')
    expect(genderNote('tată', 'm')).toBe('masculin (malgré le -ă) : un tată')
    expect(genderNote('frate', 'm', 'frați')).toBe('masculin : un frate, doi frați')
    expect(genderNote('scaun', 'n', 'scaune')).toBe('neutre : un scaun, două scaune')
    expect(genderNote('casă', 'f', 'case')).toBe('féminin : o casă, două case')
  })
})

describe('nombres en lettres', () => {
  it.each([
    [1, 'unu'], [2, 'doi'], [10, 'zece'], [11, 'unsprezece'], [12, 'doisprezece'], [13, 'treisprezece'],
    [14, 'paisprezece'], [16, 'șaisprezece'], [19, 'nouăsprezece'], [20, 'douăzeci'], [30, 'treizeci'],
    [37, 'treizeci și șapte'], [21, 'douăzeci și unu'], [60, 'șaizeci'], [99, 'nouăzeci și nouă'], [100, 'o sută'],
  ])('%i = %s', (n, w) => expect(numberRo(n)).toBe(w))

  it('« de » à partir de 20, « un leu » au singulier', () => {
    expect(leiRo(1)).toBe('un leu')
    expect(leiRo(2)).toBe('doi lei')
    expect(leiRo(19)).toBe('nouăsprezece lei')
    expect(leiRo(20)).toBe('douăzeci de lei')
    expect(leiRo(22)).toBe('douăzeci și doi de lei')
    expect(leiRo(37)).toBe('treizeci și șapte de lei')
    expect(leiRo(100)).toBe('o sută de lei')
  })

  it('diacritiques à virgule seulement', () => {
    for (let n = 1; n <= 100; n++) expect(leiRo(n)).not.toMatch(/[şţŞŢ]/)
  })
})

describe('Marché', () => {
  it('8 clients, monnaie entre 1 et 50 lei, jamais de chiffres dans la réplique', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const cs = buildMarche(seededRng(seed))
      expect(cs).toHaveLength(8)
      for (const c of cs) {
        expect(change(c)).toBeGreaterThanOrEqual(1)
        expect(change(c)).toBeLessThanOrEqual(50)
        expect(c.line).not.toMatch(/\d/)
        expect(c.line).toContain(leiRo(c.price))
      }
    }
  })

  it('6 justes sur 8 pour gagner', () => {
    expect(marcheWon(6)).toBe(true)
    expect(marcheWon(5)).toBe(false)
  })

  it('les pièces permettent de rendre toute somme', () => {
    expect(COINS).toEqual([1, 2, 5, 10, 20, 50])
  })

  it('piège 13/30 expliqué', () => {
    expect(marcheHint({ price: 13 })).toContain('treizeci')
    expect(marcheHint({ price: 30 })).toContain('treisprezece')
    expect(marcheHint({ price: 37 })).toBeUndefined()
  })
})

describe('jeu du jour et cœurs', () => {
  it('+2 cœurs une fois par jour, même au-delà de 5, jamais de perte', async () => {
    const base = new BarzaDB('minijeu-test')
    await base.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 0, freezes: 0, dailyGoal: 40 })
    const T0 = new Date(2026, 11, 11, 9).getTime()
    expect(await winMinigame(T0, base)).toEqual({ gained: true, count: 7 })
    expect(await winMinigame(T0 + 1000, base)).toEqual({ gained: false, count: 7 })
    expect(await winMinigame(T0 + 24 * 3600_000, base)).toEqual({ gained: true, count: 9 })
    // À 0 cœur, le jeu reste jouable et rend un cœur.
    for (let i = 0; i < 9; i++) await loseHeart(T0 + 25 * 3600_000, base)
    expect((await readHearts(T0 + 25 * 3600_000, base)).count).toBe(0)
    expect((await winMinigame(T0 + 48 * 3600_000 + 60_000, base)).gained).toBe(true)
  })
})

import { gameFor, LEI_EXEMPLES, nombresTable, PIEGES, TEENS_ORAL } from '../src/engine/minijeu'
import { comboRo, isComboMilestone } from '../src/engine/praise'
describe('tableau des nombres (v0.16.3)', () => {
  it('1 à 19 et les dizaines, avec les formes féminines et orales', () => {
    const t = nombresTable()
    const all = t.flatMap((b) => b.rows)
    expect(all.map((r) => r.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 30, 40, 50, 60, 70, 80, 90, 100])
    expect(all.find((r) => r.n === 2)?.fem).toBe('două')
    expect(all.find((r) => r.n === 14)?.ro).toBe('paisprezece')
    expect(all.filter((r) => r.oral).map((r) => r.n)).toEqual(Object.keys(TEENS_ORAL).map(Number))
    // Diacritiques à virgule seulement.
    expect(JSON.stringify(t)).not.toMatch(/[şţŞŢ]/)
  })
  it('« de » à partir de 20 dans les exemples de prix', () => {
    expect(LEI_EXEMPLES.map(leiRo)).toEqual(['un leu', 'doi lei', 'nouăsprezece lei', 'douăzeci de lei', 'douăzeci și unu de lei', 'treizeci și cinci de lei', 'o sută de lei'])
    expect(PIEGES.every(([a, b]) => b === (a - 10) * 10)).toBe(true)
  })
})

describe('combo fêté', () => {
  it('tous les 5 d’affilée, en roumain', () => {
    expect([3, 5, 7, 10, 15, 20].filter(isComboMilestone)).toEqual([5, 10, 15, 20])
    expect(comboRo(5)).toBe('Cinci la rând!')
    expect(comboRo(25)).toBe('Douăzeci și cinci la rând!')
  })
})

describe('mode sans écoute ni oral', () => {
  it('le Marché remplace toujours la vendange, la rotation reste la même sinon', () => {
    for (let d = 10; d < 20; d++) {
      const day = `2026-12-${d}`
      expect(gameFor(day, true)).toBe('marche')
      expect(gameFor(day, false)).toBe(gameOfDay(day))
    }
  })
})

import { afterEach } from 'vitest'
import { setTargetLang, type LangCode } from '../src/engine/langs'
import { nombreEnLettres, nounsOf, prixEnLettres, sommeEnChiffres, piegesDuTableau } from '../src/engine/minijeu'
import { packsOfLang } from '../src/engine/packs'
import { readdirSync } from 'node:fs'
describe('Jeu du jour dans la langue apprise', () => {
  afterEach(() => setTargetLang('ro'))
  const jours = Array.from({ length: 28 }, (_, i) => `2027-02-${String(i + 1).padStart(2, '0')}`)
  const PACKS = readdirSync('content/packs').filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`content/packs/${f}`, 'utf8')))

  it.each<[LangCode, number, string, string]>([
    ['en', 21, 'twenty-one crowns', '21 crowns'], ['es', 21, 'veintiún doblones', '21 doblones'], ['es', 31, 'treinta y un doblones', '31 doblones'],
    ['de', 21, 'einundzwanzig Mark', '21 Mark'], ['de', 1, 'eine Mark', '1 Mark'], ['it', 28, 'ventotto lire', '28 lire'], ['it', 33, 'trentatré lire', '33 lire'],
    ['ru', 21, 'двадцать один рубль', '21 рубль'], ['ru', 12, 'двенадцать рублей', '12 рублей'], ['ru', 34, 'тридцать четыре рубля', '34 рубля'],
    ['pl', 21, 'dwadzieścia jeden złotych', '21 złotych'], ['pl', 22, 'dwadzieścia dwa złote', '22 złote'], ['pl', 13, 'trzynaście złotych', '13 złotych'],
    ['ro', 21, 'douăzeci și unu de lei', '21 lei'],
  ])('%s : %i en lettres et en chiffres', (lang, n, lettres, chiffres) => {
    setTargetLang(lang)
    expect(prixEnLettres(n)).toBe(lettres)
    expect(sommeEnChiffres(n)).toBe(chiffres)
  })

  it.each<LangCode>(['en', 'es', 'de', 'it', 'ru', 'pl'])('Marché (%s) : ni roumain, ni chiffres, monnaie toujours rendable', (lang) => {
    setTargetLang(lang)
    const mots = Array.from({ length: 100 }, (_, i) => nombreEnLettres(i + 1))
    expect(new Set(mots).size).toBe(100)
    expect(JSON.stringify([mots, nombresTable()])).not.toMatch(/undefined|sprezece|zeci|[șță]/)
    for (const palier of [1, 2, 3, 4] as const) {
      for (let seed = 1; seed <= 20; seed++) {
        for (const c of buildMarche(seededRng(seed), 8, palier)) {
          expect(change(c)).toBeGreaterThanOrEqual(1)
          expect(change(c)).toBeLessThanOrEqual(50)
          expect(c.line).toContain(prixEnLettres(c.price))
          expect(c.line).not.toMatch(/\d|lei|plătește/)
          if (palier === 1) expect(c.price).toBeLessThanOrEqual(30)
        }
      }
    }
    for (const [a, b] of piegesDuTableau()) expect(marcheHint({ price: a })).toContain(nombreEnLettres(b))
  })

  it.each<LangCode>(['ro', 'en', 'es', 'de', 'it', 'ru', 'pl'])('%s : chaque jeu proposé est jouable et parle la langue apprise', (lang) => {
    setTargetLang(lang)
    const mots = indexItems(packsOfLang(PACKS))
    for (const day of jours) {
      if (gameFor(day, false) === 'marche') continue
      const rule = ruleOfDay(day)
      const grappes = buildVendange(mots.values(), rule, seededRng(1))
      expect(grappes.filter((g) => g.ok).length, `${day} ${rule.gender}`).toBeGreaterThanOrEqual(15)
      expect(grappes.some((g) => /^(der|die|das) /.test(g.word))).toBe(false)
      expect(rule.sample).toBeTruthy()
      if (lang !== 'ro') expect(rule.ro).not.toContain('cules')
    }
    expect(jours.some((d) => gameFor(d, false) === 'vendange')).toBe(lang !== 'en')
  })

  it('pas de pluriel ni de nom à deux genres dans la vigne', () => {
    setTargetLang('es')
    const noms = nounsOf(indexItems(packsOfLang(PACKS)).values()).map((n) => n.text)
    for (const mot of ['gafas', 'pantalones', 'turista']) expect(noms).not.toContain(mot)
    expect(noms).toContain('crisis')
  })

  it('note de genre : le petit mot devant le nom', () => {
    setTargetLang('es')
    expect(genderNote('agua', 'f')).toBe('féminin : esta agua')
    setTargetLang('de')
    expect(genderNote('Haus', 'n')).toBe('neutre : das Haus')
  })
})
