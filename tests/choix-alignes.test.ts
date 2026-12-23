// Deux garde-fous après les retours de Léo (2026-12-23) : des boutons de réponse désalignés par un libellé trop long,
// et le bandeau « Excellent » resté muet (verdict annoncé à l'écran mais pas au son).
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { deborde } from '../src/ui/fx/choix'

const svelte = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? svelte(join(dir, e.name)) : e.name.endsWith('.svelte') ? [join(dir, e.name)] : [],
  )
const fichiers = svelte('src').map((f) => [f, readFileSync(f, 'utf8')] as const)

describe('choix de réponse', () => {
  it('empile dès qu’un seul libellé dépasse', () => {
    expect(deborde([{ scrollWidth: 90, clientWidth: 100 }, { scrollWidth: 100, clientWidth: 100 }])).toBe(false)
    expect(deborde([{ scrollWidth: 90, clientWidth: 100 }, { scrollWidth: 130, clientWidth: 100 }])).toBe(true)
  })

  it('tout conteneur `.choices` disposé en ligne utilise choixAlignes', () => {
    const enLigne = fichiers.filter(([, s]) => {
      const regle = s.match(/^\s*\.choices \{[^}]*\}/m)?.[0]
      return !!regle && /flex|grid/.test(regle) && !regle.includes('flex-direction: column')
    })
    expect(enLigne.length).toBeGreaterThan(0)
    for (const [f, s] of enLigne) expect(s, f).toContain('use:choixAlignes')
  })
})

describe('son du verdict', () => {
  it('un écran qui affiche un titre de verdict passe aussi son ton au son (sinon « Excellent » est muet)', () => {
    for (const [f, s] of fichiers) {
      if (!s.includes('verdictTitle(')) continue
      expect(s, f).not.toMatch(/answerFeedback\((verdict|v)\)/)
    }
  })
})
