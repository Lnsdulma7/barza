import { describe, expect, it } from 'vitest'
import { acceptedJa, gradeJa, kanaToRomaji, parseRuby, plainOf, readingOf, romajiToKana, toHiragana } from '../src/engine/ecritures-ja'

describe('romaji → kana', () => {
  it.each([
    ['taberu', 'たべる'], ['shinbun', 'しんぶん'], ['shin\'ai', 'しんあい'], ['konnichiwa', 'こんにちわ'],
    ['kippu', 'きっぷ'], ['matcha', 'まっちゃ'], ['gakkou', 'がっこう'], ['kyou', 'きょう'], ['tōkyō', 'とうきょう'],
    ['sensei', 'せんせい'], ['nihon', 'にほん'], ['hon', 'ほん'], ['tsukue', 'つくえ'], ['si', 'し'], ['tya', 'ちゃ'],
    ['ryokou', 'りょこう'], ['onna', 'おんな'], ['kon\'ya', 'こんや'], ['fairu', 'ふぁいる'],
  ])('%s', (r, k) => expect(romajiToKana(r)).toBe(k))
})

describe('kana → romaji', () => {
  it.each([
    ['たべる', 'taberu'], ['しんぶん', 'shinbun'], ['しんあい', "shin'ai"], ['きっぷ', 'kippu'], ['まっちゃ', 'matcha'],
    ['きょう', 'kyou'], ['コーヒー', 'koohii'], ['ちず', 'chizu'], ['ファイル', 'fairu'],
  ])('%s', (k, r) => expect(kanaToRomaji(k)).toBe(r))
})

describe('furigana', () => {
  it('découpe et recompose', () => {
    expect(parseRuby('食[た]べる')).toEqual([{ base: '食', reading: 'た' }, { base: 'べる' }])
    expect(plainOf('お母[かあ]さん')).toBe('お母さん')
    expect(readingOf('お母[かあ]さん')).toBe('おかあさん')
    expect(readingOf('日本語[にほんご]を勉強[べんきょう]する')).toBe('にほんごをべんきょうする')
  })
  it('katakana → hiragana', () => expect(toHiragana('コーヒー')).toBe('こーひー'))
})

describe('correction', () => {
  const acc = acceptedJa('食べる', '食[た]べる')
  it('kana, romaji et kanji', () => {
    for (const a of ['食べる', 'たべる', 'taberu', 'タベル', ' たべる。']) expect(gradeJa(a, acc)).toBe('juste')
    expect(gradeJa('のむ', acc)).toBe('faux')
    expect(gradeJa('', acc)).toBe('faux')
  })
  it('longueur des voyelles : presque', () => {
    expect(gradeJa('gakou', acceptedJa('学校', '学校[がっこう]'))).toBe('faux')
    expect(gradeJa('tokyo', acceptedJa('東京', '東京[とうきょう]'))).toBe('presque')
    expect(gradeJa('とうきょう', acceptedJa('東京', '東京[とうきょう]'))).toBe('juste')
  })
  it('mot en katakana', () => {
    expect(gradeJa('こーひー', acceptedJa('コーヒー'))).toBe('juste')
    expect(gradeJa('koohii', acceptedJa('コーヒー'))).toBe('juste')
  })
})

import { checkRubyJa } from '../scripts/content-check'
describe('contrôle du contenu japonais', () => {
  it('kanji sans lecture, ruby incohérent', () => {
    expect(checkRubyJa({ id: 'a', text: '食べる', ruby: '食[た]べる', examples: [] })).toEqual([])
    expect(checkRubyJa({ id: 'a', text: '食べる', examples: [] })).toHaveLength(1)
    expect(checkRubyJa({ id: 'a', text: '飲む', ruby: '食[た]べる', examples: [] }).length).toBeGreaterThan(0)
    expect(checkRubyJa({ id: 'a', text: 'ありがとう', examples: [{ text: '私は学生です。' }] })).toHaveLength(1)
  })
})

import { kanaQuiz } from '../src/engine/ecritures-ja'
describe('entraînement kana', () => {
  it('10 questions, 4 choix distincts dont la bonne réponse', () => {
    const qs = kanaQuiz('katakana', 10)
    expect(qs).toHaveLength(10)
    expect(new Set(qs.map((q) => q.kana)).size).toBe(10)
    for (const q of qs) { expect(q.choices).toHaveLength(4); expect(new Set(q.choices).size).toBe(4); expect(q.choices).toContain(q.answer); expect(/[ァ-ヶ]/.test(q.kana)).toBe(true) }
  })
})
