import { describe, expect, it } from 'vitest'
import { ENCOURAGEMENT_MESSAGES, ENCOURAGEMENT_MIN, encouragementAt, encouragementTag, pickEncouragement, shouldEncourage } from '../src/engine/encouragement'
import { MOTIFS, VIBRATIONS } from '../src/engine/sfx-motifs'

describe('encouragement aux trois quarts', () => {
  it('tombe après la réponse n° arrondi(¾ × total)', () => {
    expect(encouragementAt(8)).toBe(6)
    expect(encouragementAt(6)).toBe(5)
    expect(encouragementAt(10)).toBe(8)
    expect(encouragementAt(12)).toBe(9)
  })

  it('surgit une seule fois, jamais avant, jamais à la dernière question', () => {
    const total = 8
    const fired = Array.from({ length: total + 1 }, (_, a) => shouldEncourage(a, total, false))
    expect(fired.filter(Boolean).length).toBe(2) // a = 6 et 7 : le moteur demande, l'écran marque « déjà vu » dès la 1re
    expect(fired[5]).toBe(false)
    expect(fired[6]).toBe(true)
    expect(fired[8]).toBe(false)
    expect(shouldEncourage(6, total, true)).toBe(false)
    expect(shouldEncourage(7, total, true)).toBe(false)
  })

  it('saute les sessions très courtes', () => {
    for (let total = 0; total < ENCOURAGEMENT_MIN; total++) {
      for (let a = 0; a <= total; a++) expect(shouldEncourage(a, total, false)).toBe(false)
    }
    expect(shouldEncourage(5, ENCOURAGEMENT_MIN, false)).toBe(true)
  })

  it('en tout cas il reste toujours au moins une question à faire', () => {
    for (let total = ENCOURAGEMENT_MIN; total <= 40; total++) expect(encouragementAt(total)).toBeLessThan(total)
  })

  it('messages sans culpabilisation ni mention du temps, diacritiques avec virgule', () => {
    for (const m of ENCOURAGEMENT_MESSAGES) {
      expect(m.ro + m.fr).not.toMatch(/erreur|faute|raté|minute|temps|lent|vite|[şţ]/i)
    }
    expect(pickEncouragement(0)).toBe(ENCOURAGEMENT_MESSAGES[0])
    expect(pickEncouragement(0.999)).toBe(ENCOURAGEMENT_MESSAGES.at(-1))
  })

  it('étiquette au singulier et au pluriel', () => {
    expect(encouragementTag(1)).toBe('Plus qu’une question')
    expect(encouragementTag(2)).toBe('Plus que 2 questions')
    expect(encouragementTag()).toBe('Presque au bout')
  })

  it('son propre : claquements de bec puis notes, distinct des autres sons', () => {
    const m = MOTIFS.encouragement
    expect(m.rafales?.length).toBe(2)
    expect(MOTIFS.fin.rafales).toBeUndefined()
    expect(VIBRATIONS.encouragement).not.toEqual(VIBRATIONS.fin)
  })
})
