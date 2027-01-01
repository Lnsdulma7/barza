// Jeu du jour en japonais (Marché en yens, pas de Vendange : les noms n'ont pas de genre), phrases de Barza et furigana du monde.
import { afterEach, describe, expect, it } from 'vitest'
import { scenesOfLang } from '../src/db/jour-data'
import { storiesOfLang } from '../src/db/histoires-data'
import { avecNom } from '../src/engine/compte'
import { couperRuby, hasKanji, plainOf, readingOf, romajiPhrase } from '../src/engine/ecritures-ja'
import { plain, segments, sentences } from '../src/engine/histoires'
import { lineSegments, plainLine } from '../src/engine/jour'
import { quoted, setTargetLang } from '../src/engine/langs'
import { aLaVendange, buildMarche, confusable, gameFor, marcheHint, nombresTable, sommeEnChiffres } from '../src/engine/minijeu'
import { langueDuMarche } from '../src/engine/nombres'
import { joursDeSuite, nombreDeMots, phrase, PHRASE_IDS, reponsesDeSuite } from '../src/engine/phrases-langue'
import { rubyFor, rubyParts } from '../src/engine/ruby-lookup'
import { vulpitaDit } from '../src/engine/vulpita-phrases'

const lu = (texte: string) => readingOf(rubyFor(texte) ?? texte)

describe('Jeu du jour japonais', () => {
  afterEach(() => setTargetLang('ro'))
  const m = langueDuMarche('ja')!
  it('écrit les nombres en kanji, avec leur lecture', () => {
    const attendu: [number, string, string][] = [
      [0, '零', 'れい'], [1, '一', 'いち'], [4, '四', 'よん'], [7, '七', 'なな'], [9, '九', 'きゅう'], [10, '十', 'じゅう'], [11, '十一', 'じゅういち'],
      [14, '十四', 'じゅうよん'], [20, '二十', 'にじゅう'], [37, '三十七', 'さんじゅうなな'], [40, '四十', 'よんじゅう'], [99, '九十九', 'きゅうじゅうきゅう'], [100, '百', 'ひゃく'],
    ]
    for (const [n, kanji, kana] of attendu) {
      expect(m.nombre(n)).toBe(kanji)
      expect(lu(m.nombre(n))).toBe(kana)
      expect(m.lecture!(n)).toBe(kana)
    }
    expect(new Set(Array.from({ length: 101 }, (_, n) => m.nombre(n))).size).toBe(101)
  })
  it('met le yen après le nombre, et 四 se lit « よ » devant 円', () => {
    expect(m.prix(37)).toBe('三十七円')
    expect([1, 4, 7, 9, 14, 40, 44, 100].map((n) => lu(m.prix(n)))).toEqual(['いちえん', 'よえん', 'ななえん', 'きゅうえん', 'じゅうよえん', 'よんじゅうえん', 'よんじゅうよえん', 'ひゃくえん'])
    setTargetLang('ja')
    expect(sommeEnChiffres(37)).toBe('37 円')
  })
  it('pas de Vendange, mais un Marché entièrement annoté', () => {
    setTargetLang('ja')
    expect(aLaVendange()).toBe(false)
    expect([gameFor('2027-01-01', false), gameFor('2027-01-02', false)]).toEqual(['marche', 'marche'])
    for (const c of buildMarche(() => 0.5, 8)) {
      expect(c.line).toMatch(/^[一-龥]+円です。.+は[一-龥]+円を出します。$/)
      expect(hasKanji(lu(c.line)), c.line).toBe(false)
    }
    expect(confusable(13)).toBe(30)
    expect(marcheHint({ price: 13 })).toContain('さんじゅう')
    expect(nombresTable()[0].rows[0].ro).toBe('一')
  })
  it('Vulpita et Barza parlent japonais, en kana seulement', () => {
    setTargetLang('ja')
    expect(vulpitaDit('bravo2')).toBe('すごい！')
    for (const id of PHRASE_IDS) expect(phrase(id).replace('{nom}', '')).toMatch(/^[ぁ-んァ-ヶー、。！？： ]+$/)
    expect(avecNom(phrase('bravo'), 'Léo')).toBe('すごい、Léoさん！')
    expect(avecNom(phrase('bravo'))).toBe('すごい！')
    expect([7, 20, 30].map((n) => joursDeSuite(n))).toEqual(['なのか れんぞく！', 'はつか れんぞく！', '30にち れんぞく！'])
    expect([reponsesDeSuite(5), nombreDeMots(100)]).toEqual(['5もん れんぞく！', 'たんご 100こ！'])
    expect(quoted('はい')).toBe('「はい」')
  })
})

describe('furigana du monde japonais', () => {
  it('coupe une phrase annotée entre ses mots touchables', () => {
    expect(couperRuby('今[いま]は夜[よる]です。', ['今', 'は', '夜', 'です。'])).toEqual(['今[いま]', 'は', '夜[よる]', 'です。'])
    expect(couperRuby('百円[ひゃくえん]です', ['百', '円です'])).toEqual(['百', '円です'])
  })
  it('romaji lisible : particules, espaces et ponctuation', () => {
    expect(romajiPhrase('こんばんは、田中[たなか]さん。お元気[げんき]ですか。')).toBe('konbanwa, tanakasan. ogenkidesuka.')
    expect(romajiPhrase('私[わたし]は日光[にっこう]へ行[い]った！')).toBe('watashiwa nikkoue itta!')
    expect(romajiPhrase('三[さん]十[じゅう]四[よ]円[えん]')).toBe("sanjuuyoen")
    expect(romajiPhrase('花[はな]')).toBe('hana')
    expect(romajiPhrase('今日[きょう]はご飯[はん]とこのお茶[ちゃ]があります。帰[かえ]りは、「何[なに]」？')).toBe('kyouwa gohantokono ochagaarimasu. kaeriwa, “nani”?')
    expect(romajiPhrase('おすすめは何[なん]ですか。はっはっは。')).toBe('osusumewa nandesuka. hahhahha.')
  })
  it('chaque morceau de scène et d’histoire garde la lecture de ses kanji', async () => {
    const verifier = (texte: string, morceaux: string[]) => {
      const rubies = rubyParts(texte, morceaux)
      expect(rubies.map(plainOf)).toEqual(morceaux)
      for (const r of rubies) expect(hasKanji(readingOf(r)), `${texte} : ${r}`).toBe(false)
    }
    const scenes = await scenesOfLang('ja')
    const histoires = await storiesOfLang('ja')
    expect(scenes.length && histoires.length).toBeTruthy()
    for (const s of scenes) {
      verifier(s.title, [s.title])
      for (const l of s.lines) verifier(plainLine(l.ro), lineSegments(l).map((x) => x.t))
    }
    for (const s of histoires) {
      for (const b of s.blocks) {
        verifier(plain(b.ro), segments(b.ro).map((x) => x.t))
        for (const p of sentences(b.ro)) verifier(p, [p])
      }
      for (const q of s.questions) for (const x of [q.q, q.proof, ...q.options]) verifier(x, [x])
    }
  })
})
