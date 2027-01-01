import { afterEach, describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { checkScenes } from '../src/engine/jour'
import { scenesOfLang } from '../src/db/jour-data'
import { hasHanzi, pinyinOf, plainHanzi } from '../src/engine/ecritures-zh'
import { avecNom } from '../src/engine/compte'
import { setTargetLang } from '../src/engine/langs'
import { aLaVendange, buildMarche, confusable, gameFor, marcheHint, nombresTable, sommeEnChiffres } from '../src/engine/minijeu'
import { langueDuMarche } from '../src/engine/nombres'
import { joursDeSuite, nombreDeMots, phrase, PHRASE_IDS, reponsesDeSuite } from '../src/engine/phrases-langue'
import { rubyFor } from '../src/engine/ruby-lookup'
import { vulpitaDit } from '../src/engine/vulpita-phrases'
import { DEFI_ZH } from '../src/engine/suggestions'
import { checkPinyinZh } from '../scripts/content-check'

const items = new Map<string, { id: string }>()
for (const f of readdirSync('content/packs').filter((n) => n.startsWith('zh.core.'))) {
  for (const it of JSON.parse(readFileSync(`content/packs/${f}`, 'utf8')).items as { id: string }[]) items.set(it.id, it)
}

describe('scènes chinoises de la session du jour', async () => {
  const scenes = await scenesOfLang('zh')
  it('passent les contrôles des scènes (éléments existants, crochets, couverture)', () => {
    expect(scenes.length).toBeGreaterThanOrEqual(47)
    expect(checkScenes({ version: '1.0.0', pack: 'core.zh.a1', scenes } as never, items)).toEqual([])
  })
  it('seuls les alliés du monde parlent, sans « leo »', () => {
    const allies = new Set(['wang', 'li', 'lin', 'zhou', 'chen', 'mei'])
    for (const s of scenes) for (const l of s.lines) {
      expect(l.who).not.toBe('leo')
      expect(allies.has(l.who)).toBe(true)
    }
  })
  it('volumes : 16 scènes A1, 14 A2, 9 B1, 8 B2 (les paliers suivent l’ordre des fichiers)', () => {
    const par = [0, 0, 0, 0]
    for (const s of scenes) par[s.bande ?? 0]++
    expect(par).toEqual([16, 14, 9, 8])
  })
  it('pinyin : chaque réplique redonne son texte sans crochets, avec une syllabe par caractère', () => {
    for (const s of scenes) {
      expect(checkPinyinZh({ id: `${s.id} titre`, text: s.title, ruby: s.titleRuby })).toEqual([])
      for (const [i, l] of s.lines.entries()) {
        const texte = l.ro.replace(/\[([^\]]+)\]/g, '$1')
        expect(checkPinyinZh({ id: `${s.id} ${i + 1}`, text: texte, ruby: l.ruby })).toEqual([])
        expect(plainHanzi(l.ruby ?? '')).toBe(texte)
      }
    }
  })
})

describe('Jeu du jour chinois', () => {
  afterEach(() => setTargetLang('ro'))
  const m = langueDuMarche('zh')!
  const py = (texte: string) => pinyinOf(rubyFor(texte) ?? texte)
  it('écrit les nombres en hanzi, avec leur pinyin à tons', () => {
    const attendu: [number, string, string][] = [
      [0, '零', 'líng'], [1, '一', 'yī'], [4, '四', 'sì'], [10, '十', 'shí'], [11, '十一', 'shí yī'], [20, '二十', 'èr shí'],
      [35, '三十五', 'sān shí wǔ'], [99, '九十九', 'jiǔ shí jiǔ'], [100, '一百', 'yī bǎi'],
    ]
    for (const [n, hanzi, pinyin] of attendu) {
      expect(m.nombre(n)).toBe(hanzi)
      expect(py(m.nombre(n))).toBe(pinyin)
      expect(m.lecture!(n)).toBe(pinyin)
    }
    expect(new Set(Array.from({ length: 101 }, (_, n) => m.nombre(n))).size).toBe(101)
  })
  it('met 块 après le nombre, et 2 se dit 两 devant 块', () => {
    expect(m.prix(35)).toBe('三十五块')
    expect(py(m.prix(35))).toBe('sān shí wǔ kuài')
    expect([m.prix(2), py(m.prix(2))]).toEqual(['两块', 'liǎng kuài'])
    setTargetLang('zh')
    expect(sommeEnChiffres(35)).toBe('35 块')
  })
  it('pas de Vendange, mais un Marché entièrement annoté en pinyin', () => {
    setTargetLang('zh')
    expect(aLaVendange()).toBe(false)
    expect([gameFor('2027-01-01', false), gameFor('2027-01-02', false)]).toEqual(['marche', 'marche'])
    for (const c of buildMarche(() => 0.5, 8)) {
      expect(c.line).toMatch(/^[一-龥]+。.+给你[一-龥]+块。$/)
      expect(hasHanzi(c.line)).toBe(true)
      expect(checkPinyinZh({ id: c.line, text: c.line, ruby: rubyFor(c.line) })).toEqual([])
    }
    expect(confusable(13)).toBe(30)
    expect(marcheHint({ price: 13 })).toContain('shí sān')
    expect(nombresTable()[0].rows[0].ro).toBe('一')
  })
  it('Vulpita et Barza parlent chinois', () => {
    setTargetLang('zh')
    expect(vulpitaDit('bravo2')).toBe('太棒了！')
    for (const id of PHRASE_IDS) expect(phrase(id).replace('{nom}', ''), id).toMatch(/^[\u4e00-\u9fff，。！？：、…… ]+$/)
    expect(avecNom(phrase('bravo'), 'Léo')).toContain('Léo')
    expect([joursDeSuite(7), reponsesDeSuite(5), nombreDeMots(100)]).toEqual(['连续7天！', '连续答对5题！', '100个词！'])
  })
  it('les défis des alliés viennent du voyage chinois', () => {
    const allies = new Set(['wang', 'zhou', 'chen', 'mei'])
    for (const k of ['gram', 'conj', 'quiz', 'oral'] as const) {
      expect(allies.has(DEFI_ZH[k].ally)).toBe(true)
      expect(DEFI_ZH[k].ro).toMatch(/\p{Script=Han}/u)
    }
  })
})
