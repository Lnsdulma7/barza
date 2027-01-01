import { describe, expect, it } from 'vitest'
import { gradeKo, hangeulQuiz, isKorean, romanize } from '../src/engine/ecritures-ko'

describe('romanisation révisée', () => {
  const cas: [string, string][] = [
    ['안녕하세요', 'annyeonghaseyo'], ['감사합니다', 'gamsahamnida'], ['한국어', 'hangugeo'], ['학교', 'hakgyo'], ['먹어요', 'meogeoyo'],
    ['좋아요', 'joayo'], ['같이', 'gachi'], ['종류', 'jongnyu'], ['독립', 'dongnip'], ['신라', 'silla'], ['설날', 'seollal'],
    ['많이', 'mani'], ['읽어요', 'ilgeoyo'], ['음악', 'eumak'], ['꽃', 'kkot'], ['밥', 'bap'], ['국물', 'gungmul'], ['좋다', 'jota'], ['어머니', 'eomeoni'],
    ['물 주세요', 'mul juseyo'], ['한국 사람', 'hanguk saram'], ['입니다', 'imnida'], ['없어요', 'eopseoyo'], ['앉아요', 'anjayo'],
  ]
  for (const [ko, rom] of cas) it(`${ko} → ${rom}`, () => expect(romanize(ko)).toBe(rom))
})

describe('correction', () => {
  it('hangeul, romanisation et espaces', () => {
    expect(gradeKo('안녕하세요', ['안녕하세요'])).toBe('juste')
    expect(gradeKo('Annyeonghaseyo', ['안녕하세요'])).toBe('juste')
    expect(gradeKo('물주세요', ['물 주세요'])).toBe('juste')
    expect(gradeKo('annyonghaseyo', ['안녕하세요'])).toBe('presque')
    expect(gradeKo('안녕히', ['안녕하세요'])).toBe('faux')
    expect(gradeKo('', ['안녕'])).toBe('faux')
  })
  it('détecte le hangeul', () => {
    expect(isKorean('물')).toBe(true)
    expect(isKorean('mul')).toBe(false)
    expect(isKorean('水')).toBe(false)
  })
})

describe('entraînement', () => {
  it('4 choix uniques contenant la bonne réponse', () => {
    for (const s of ['lettres', 'syllabes'] as const) for (const q of hangeulQuiz(s, 10)) {
      expect(q.choices).toHaveLength(4)
      expect(new Set(q.choices).size).toBe(4)
      expect(q.choices).toContain(q.answer)
    }
  })
})
