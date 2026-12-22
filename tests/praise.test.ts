import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { EXCELLENT_COMBO, excellentText, missTexts, praiseTexts, verdictTitle } from '../src/engine/praise'
import { seededRng } from '../src/engine/quiz'
import { allyPitch, voiceForGender } from '../src/ui/speech'

describe('titres de correction variés (2026-12-10)', () => {
  it('varie les félicitations sans répéter deux fois de suite', () => {
    const rng = seededRng(4)
    const seen = Array.from({ length: 30 }, () => verdictTitle('juste', 1, { rng }).text)
    expect(new Set(seen).size).toBeGreaterThan(4)
    for (let i = 1; i < seen.length; i++) expect(seen[i]).not.toBe(seen[i - 1])
    expect(seen.every((t) => praiseTexts().includes(t))).toBe(true)
    expect(seen).not.toContain(excellentText())
  })
  it('« Excellent » seulement en combo, ton violet', () => {
    expect(verdictTitle('juste', EXCELLENT_COMBO - 1).tone).toBe('juste')
    expect(verdictTitle('juste', EXCELLENT_COMBO)).toEqual({ text: excellentText(), tone: 'excellent' })
  })
  it('erreurs variées, « Je ne sais pas » à part', () => {
    expect(missTexts()).toContain(verdictTitle('faux', 0).text)
    expect(verdictTitle('faux', 0, { gaveUp: true }).tone).toBe('abandon')
    expect(verdictTitle('presque', 3).tone).toBe('presque')
  })
  it('les formules roumaines sont marquées lang=ro', () => {
    const rng = seededRng(1)
    for (let i = 0; i < 40; i++) {
      const t = verdictTitle('juste', 1, { rng })
      expect(t.lang === 'ro').toBe(t.text === 'Bine!' || t.text === 'Foarte bine!')
    }
  })
})

describe('voix des alliés', () => {
  const v = (name: string, lang = 'ro-RO') => ({ name, voiceURI: name, lang })
  it('prend une voix d’homme si l’appareil en a une', () => {
    expect(voiceForGender([v('Google română'), v('Romanian male')], 'm')?.name).toBe('Romanian male')
    expect(voiceForGender([v('Google română')], 'm')).toBeUndefined()
    expect(voiceForGender([v('English male', 'en-US')], 'm')).toBeUndefined()
  })
  it('sinon garde la hauteur grave du fichier', () => {
    expect(allyPitch(0.5, 'm', false)).toBe(0.5)
    expect(allyPitch(0.5, 'm', true)).toBe(1)
    expect(allyPitch(1.15, 'f', false)).toBe(1.15)
  })
})

// v0.16.3 (Léo : « c'est toujours marqué Juste » au Marché) : tous les titres de correction passent par
// verdictTitle. Ce test refuse un libellé de verdict écrit en dur dans un écran.
describe('aucun titre de correction en dur dans les écrans', () => {
  const files: string[] = []
  const walk = (d: string) => {
    for (const f of readdirSync(d)) {
      const p = join(d, f)
      if (statSync(p).isDirectory()) walk(p)
      else if (p.endsWith('.svelte')) files.push(p)
    }
  }
  walk('src/ui')
  // Libellés propres aux corrections (« Bravo », « Pas cette fois »… servent aussi ailleurs : fins de jeu, succès).
  const LABELS = ['Juste', 'Faux', 'Exact', 'Bien joué', 'C’est ça', 'Très bien', 'Pas tout à fait', 'Raté, ça viendra', 'Presque… mais non'].map((t) => t.replace(/\s*[!.…]+$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  // Un libellé seul, en début de texte ou de chaîne, suivi de « ! », « : », « . » ou de la fin de balise.
  const BAD = new RegExp(`(?:>|['"\`])\\s*(?:${LABELS.join('|')})\\s*(?:!|:|\\.(?!\\.)|<|['"\`])`)
  it('verdictTitle partout', () => {
    expect(files.length).toBeGreaterThan(20)
    const hits = files.flatMap((f) => readFileSync(f, 'utf8').split('\n').map((l, i) => [f, i + 1, l] as const)).filter(([, , l]) => BAD.test(l))
    expect(hits.map(([f, n, l]) => `${f}:${n} ${l.trim()}`)).toEqual([])
  })
  it('le détecteur attrape bien les cas du Marché et des histoires', () => {
    expect(BAD.test('<b>Juste : {unit(change(c))}</b>')).toBe(true)
    expect(BAD.test("{picked === q.answer ? 'Juste !' : 'Pas tout à fait.'}")).toBe(true)
    expect(BAD.test('<p>Juste, mais attention aux diacritiques</p>')).toBe(false)
    expect(BAD.test('Justes <b>{right}</b>')).toBe(false)
  })
})

describe('voiceForGender : langue demandée', () => {
  const list = [
    { name: 'English female', voiceURI: 'en-f', lang: 'en-US' },
    { name: 'Română femeie', voiceURI: 'ro-f', lang: 'ro-RO' },
  ]
  it('ne choisit que parmi les voix de la langue demandée', () => {
    expect(voiceForGender(list, 'f', 'en')?.voiceURI).toBe('en-f')
    expect(voiceForGender(list, 'f')?.voiceURI).toBe('ro-f')
    expect(voiceForGender(list, 'm', 'en')).toBeUndefined()
  })
})
