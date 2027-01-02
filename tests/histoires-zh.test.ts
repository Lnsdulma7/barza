import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { checkStories, plain, sentences, wordCount } from '../src/engine/histoires'
import { storiesOfLang } from '../src/db/histoires-data'
import { plainHanzi } from '../src/engine/ecritures-zh'
import { checkPinyinZh } from '../scripts/content-check'

const ids = new Set<string>()
for (const f of readdirSync('content/packs').filter((n) => n.startsWith('zh.core.'))) {
  for (const it of JSON.parse(readFileSync(`content/packs/${f}`, 'utf8')).items as { id: string }[]) ids.add(it.id)
}

describe('histoires chinoises', async () => {
  const stories = await storiesOfLang('zh')
  it('histoires valides (mots, renvois, questions, preuves)', () => {
    expect(stories).toHaveLength(14)
    expect(stories.map((s) => s.level)).toEqual(['A1', 'A1', 'A1', 'A1', 'A2', 'A2', 'A2', 'A2', 'B1', 'B1', 'B1', 'B2', 'B2', 'B2'])
    expect(checkStories({ version: '1.0.0', stories } as never, ids)).toEqual([])
  })
  it('textes courts et un renvoi de pack par mot connu', () => {
    for (const s of stories) {
      expect(wordCount(s)).toBeGreaterThanOrEqual(50)
      expect(Object.values(s.words).some((w) => w.ref)).toBe(true)
    }
  })
  it('pinyin : chaque caractère est annoté, le texte est redonné, syllabes valides', () => {
    for (const s of stories) {
      const un = (path: string, text: string, ruby?: string) => expect(checkPinyinZh({ id: `${s.id} ${path}`, text, ruby })).toEqual([])
      un('titre', s.title, s.titleRuby)
      for (const [i, b] of s.blocks.entries()) un(`bloc ${i + 1}`, plain(b.ro), b.ruby)
      for (const [k, w] of Object.entries(s.words)) un(`mot ${k}`, k, w.ruby)
      for (const [i, q] of s.questions.entries()) {
        un(`question ${i + 1}`, q.q, q.qRuby)
        q.options.forEach((o, j) => un(`question ${i + 1} option ${j + 1}`, o, q.optionsRuby?.[j]))
      }
    }
  })
  it('le mot touché garde le caractère du pack, traductions en français', () => {
    for (const s of stories) {
      expect(s.title).toMatch(/\p{Script=Han}/u)
      expect(s.titleFr.trim()).not.toBe('')
      for (const b of s.blocks) {
        expect(plainHanzi(b.ruby ?? '')).toBe(plain(b.ro))
        expect(b.ro).not.toMatch(/\s/)
      }
    }
  })
  it('les phrases se coupent sur la ponctuation chinoise', () => {
    expect(sentences('你好！我是王阿姨。你是[谁]？')).toEqual(['你好！', '我是王阿姨。', '你是谁？'])
  })
  it('le folklore reste celui du monde (Nián, renard, Píxiū, Qílín, serpent blanc, Roi Singe, roi-dragon)', () => {
    const tout = stories.map((s) => s.blocks.map((b) => plain(b.ro)).join('')).join('')
    for (const w of ['年', '九条尾巴', '貔貅', '麒麟', '白素贞', '孙悟空', '龙王', '科科尔']) expect(tout).toContain(w)
  })
})
