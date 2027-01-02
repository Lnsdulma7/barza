// Jeu du jour en coréen : le Marché compte en sino-coréen (원 après le nombre), pas de Vendange (pas de genre).
import { afterEach, describe, expect, it } from 'vitest'
import { setTargetLang } from '../src/engine/langs'
import { aLaVendange, buildMarche } from '../src/engine/minijeu'
import { langueDuMarche } from '../src/engine/nombres'
import { phrase } from '../src/engine/phrases-langue'
import { vulpitaDit } from '../src/engine/vulpita-phrases'

describe('Jeu du jour coréen', () => {
  afterEach(() => setTargetLang('ro'))
  it('compte de 0 à 100 en sino-coréen', () => {
    const m = langueDuMarche('ko')!
    expect([0, 1, 9, 10, 11, 20, 37, 40, 99, 100].map((n) => m.nombre(n))).toEqual(['영', '일', '구', '십', '십일', '이십', '삼십칠', '사십', '구십구', '백'])
  })
  it('le prix met « 원 » après le nombre', () => {
    expect(langueDuMarche('ko')!.prix(37)).toBe('삼십칠 원')
  })
  it('pas de Vendange, un Marché avec les bonnes particules', () => {
    setTargetLang('ko')
    expect(aLaVendange()).toBe(false)
    const clients = buildMarche(() => 0.5, 6)
    expect(clients).toHaveLength(6)
    for (const c of clients) expect(c.line).toMatch(/^.+ 원입니다\. \S+( \S+)?(은|는) .+ 원을 내요\.$/)
    expect(langueDuMarche('ko')!.replique('일 원', '할머니', '오십')).toBe('일 원입니다. 할머니는 오십 원을 내요.')
  })
  it('Vulpița et Barza parlent coréen', () => {
    setTargetLang('ko')
    expect(vulpitaDit('bravo2')).toBe('대단해요!')
    expect(phrase('bravo', 'ko')).toBe('잘했어요, {nom} 씨!')
  })
})
