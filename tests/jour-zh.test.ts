import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { checkScenes } from '../src/engine/jour'
import { scenesOfLang } from '../src/db/jour-data'
import { plainHanzi } from '../src/engine/ecritures-zh'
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
