import { describe, expect, it } from 'vitest'
import { acceptedZh, digitsToMarks, gradeZh, isChineseAnswer, normalizePinyin, parsePinyin, pinyinOf, sliceRuby, plainHanzi, toneOf, toneQuiz, TONE_SETS } from '../src/engine/ecritures-zh'

describe('tons', () => {
  it.each([['mā', 1], ['má', 2], ['mǎ', 3], ['mà', 4], ['ma', 5], ['nǚ', 3], ['lǜ', 4]])('%s', (s, t) => expect(toneOf(s)).toBe(t))
  it.each([['ni3', 'nǐ'], ['hao3', 'hǎo'], ['liu2', 'liú'], ['gui4', 'guì'], ['lv4', 'lǜ'], ['nu:3', 'nǚ'], ['zhong1', 'zhōng'], ['xue2', 'xué'], ['ma', 'ma'], ['bei3', 'běi'], ['dou1', 'dōu']])('chiffres %s', (d, m) => expect(digitsToMarks(d)).toBe(m))
})

describe('annotation', () => {
  it('découpe et recompose', () => {
    expect(parsePinyin('你[nǐ]好[hǎo]')).toEqual([{ base: '你', reading: 'nǐ' }, { base: '好', reading: 'hǎo' }])
    expect(plainHanzi('你[nǐ]好[hǎo]！')).toBe('你好！')
    expect(pinyinOf('你[nǐ]好[hǎo]！')).toBe('nǐ hǎo!')
    expect(pinyinOf('我[wǒ]是[shì]学[xué]生[shēng]，你[nǐ]呢[ne]？')).toBe('wǒ shì xué shēng, nǐ ne?')
  })
})

describe('correction', () => {
  const acc = acceptedZh('你好', '你[nǐ]好[hǎo]')
  it('caractères, accents, chiffres', () => {
    for (const a of ['你好', 'nǐ hǎo', 'ni3 hao3', 'nǐhǎo', 'Ni3 Hao3', ' 你好！']) expect(gradeZh(a, acc)).toBe('juste')
  })
  it('sans tons : presque', () => {
    expect(gradeZh('ni hao', acc)).toBe('presque')
    expect(gradeZh('nihao', acc)).toBe('presque')
  })
  it('mauvais ton ou mot : faux', () => {
    expect(gradeZh('ni2 hao3', acc)).toBe('faux')
    expect(gradeZh('nǐ hāo', acc)).toBe('faux')
    expect(gradeZh('再见', acc)).toBe('faux')
    expect(gradeZh('', acc)).toBe('faux')
  })
  it('ton neutre et ü', () => {
    expect(gradeZh('ma', acceptedZh('吗', '吗[ma]'))).toBe('juste')
    expect(gradeZh('nv3', acceptedZh('女', '女[nǚ]'))).toBe('juste')
    expect(gradeZh('nü3', acceptedZh('女', '女[nǚ]'))).toBe('juste')
  })
  it('reconnaît le chinois, pas le japonais', () => {
    expect(isChineseAnswer(acc)).toBe(true)
    expect(isChineseAnswer(['学校', 'がっこう'])).toBe(false)
  })
  it('normalise', () => expect(normalizePinyin("xī'ān")).toBe('xī' + 'ān'))
})

describe('entraînement aux tons', () => {
  it('chaque ensemble a un pinyin de la bonne syllabe avec des tons différents', () => {
    for (const s of TONE_SETS) {
      const tones = s.chars.map((c) => toneOf(c.pinyin))
      expect(new Set(tones).size).toBe(tones.length)
    }
  })
  it('les choix contiennent la bonne réponse', () => {
    for (const q of toneQuiz(10)) expect(q.choices).toContain(q.answer)
  })
})

import { checkPinyinZh } from '../scripts/content-check'
describe('contrôle du contenu chinois', () => {
  it('pinyin manquant, incohérent ou invalide', () => {
    expect(checkPinyinZh({ id: 'a', text: '你好', ruby: '你[nǐ]好[hǎo]', examples: [{ text: '你好！', ruby: '你[nǐ]好[hǎo]！' }] })).toEqual([])
    expect(checkPinyinZh({ id: 'a', text: '你好', examples: [] })).toHaveLength(1)
    expect(checkPinyinZh({ id: 'a', text: '你好', ruby: '您[nín]好[hǎo]', examples: [] }).length).toBeGreaterThan(0)
    expect(checkPinyinZh({ id: 'a', text: '你好', ruby: '你[nǐi]好[hǎo]', examples: [] }).length).toBeGreaterThan(0)
    expect(checkPinyinZh({ id: 'a', text: '你好', ruby: '你[ni3]好[hǎo]', examples: [] }).length).toBeGreaterThan(0)
    expect(checkPinyinZh({ id: 'a', text: '花儿', ruby: '花[huā]儿[r]', examples: [] })).toEqual([])
  })
})

describe('sliceRuby', () => {
  it('répartit le texte annoté sur les morceaux', () => {
    expect(sliceRuby(['你好', '，', '吗？'], '你[nǐ]好[hǎo]，吗[ma]？')).toEqual(['你[nǐ]好[hǎo]', '，', '吗[ma]？'])
  })
  it('refuse un texte qui ne correspond pas', () => {
    expect(sliceRuby(['你好'], '你[nǐ]')).toBeNull()
    expect(sliceRuby(['你'], '你[nǐ]好[hǎo]')).toBeNull()
    expect(sliceRuby(['我'], '你[nǐ]')).toBeNull()
  })
})
