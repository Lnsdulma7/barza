import { describe, expect, it } from 'vitest'
import { clampMusicVolume, LOOP_STEPS, MINI_MUSIC_FOR, MINI_TRACKS, miniStep } from '../src/engine/mini-music'

describe('musiques des mini-jeux', () => {
  it('chaque piste donne des sons valides sur toute la boucle', () => {
    for (const id of ['hop', 'hora'] as const) {
      let notes = 0
      for (let s = 0; s < LOOP_STEPS; s++) {
        for (const e of MINI_TRACKS[id].events(s)) {
          expect(e.v).toBeGreaterThan(0)
          expect(e.v).toBeLessThanOrEqual(1)
          if (e.m !== undefined) { expect(e.m).toBeGreaterThanOrEqual(30); expect(e.m).toBeLessThanOrEqual(110) }
          notes++
        }
      }
      expect(notes).toBeGreaterThan(100)
    }
  })
  it('la boucle est fermée : le pas 128 rejoue le pas 0', () => {
    for (const id of ['hop', 'hora'] as const) {
      expect(MINI_TRACKS[id].events(LOOP_STEPS)).toEqual(MINI_TRACKS[id].events(0))
    }
  })
  it('choix de Léo : chill hop en session, hora pour le jeu du jour et les bonus', () => {
    expect(MINI_MUSIC_FOR).toEqual({ session: 'hop', jeuDuJour: 'hora', bonus: 'hora' })
  })
  it('tempos et volume', () => {
    expect(miniStep('hora')).toBeCloseTo(0.15, 3)
    expect(clampMusicVolume(undefined)).toBe(0.35)
    expect(clampMusicVolume(5)).toBe(1)
    expect(clampMusicVolume(0)).toBe(0.05)
  })
})
