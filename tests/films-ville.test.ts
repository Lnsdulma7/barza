import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { BarzaDB } from '../src/db/db'
import { loadJourneyContext, marquerFilmVu } from '../src/db/journey-data'
import { QUETE_EN } from '../src/db/quete-data'
import { filmAchievement, filmAVoir, filmsOuverts, RETROUVAILLES } from '../src/engine/films-ville'
import { WORLD_QUETE } from '../src/db/world'
import { FILMS } from '../src/ui/villes/films'
import { nombreImages } from '../src/ui/villes/images'
import { REPLIQUES } from '../src/ui/villes/repliques'
import { FPS } from '../src/ui/film/temps'

const boss = (n: number, q = WORLD_QUETE) => q.cities.slice(0, n).map((c) => `boss:${c.superBoss.id}`)

describe('films de « Ta route » : lequel montrer', () => {
  it('au départ : le premier film, sans annonce sur la tuile', () => {
    expect(filmAVoir(WORLD_QUETE, 0, new Set())).toEqual({ numero: 1, etape: 'chisinau', nouvelleVille: false, annonce: false })
    expect(filmAVoir(WORLD_QUETE, 0, new Set(['film:chisinau']))).toBeUndefined()
  })
  it('une ville s’ouvre : son film est annoncé', () => {
    expect(filmAVoir(WORLD_QUETE, 1, new Set(['film:chisinau', ...boss(1)]))).toEqual({ numero: 2, etape: 'orhei', nouvelleVille: true, annonce: true })
  })
  it('déjà loin sans avoir vu les films : ils passent dans l’ordre', () => {
    const vus = new Set(boss(3))
    const ordre: number[] = []
    for (let f = filmAVoir(WORLD_QUETE, 3, vus); f; f = filmAVoir(WORLD_QUETE, 3, vus)) { ordre.push(f.numero); expect(f.nouvelleVille).toBe(f.numero === 4); vus.add(filmAchievement(f)) }
    expect(ordre).toEqual([1, 2, 3, 4])
  })
  it('les retrouvailles attendent le dernier super boss, dans les deux mondes', () => {
    for (const q of [WORLD_QUETE, QUETE_EN]) {
      expect(filmsOuverts(q, 7, new Set(boss(7, q)))).toHaveLength(8)
      const vus = new Set([...boss(8, q), ...q.cities.map((c) => `film:${c.stage}`)])
      const fin = filmAVoir(q, 7, vus)!
      expect(fin).toMatchObject({ numero: RETROUVAILLES, nouvelleVille: false, annonce: true })
      expect(filmAVoir(q, 7, vus.add(filmAchievement(fin)))).toBeUndefined()
    }
  })
  it('un film montré est retenu en base, et peut être revu', async () => {
    const base = new BarzaDB('films-test')
    await base.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 0, freezes: 0, dailyGoal: 40 })
    const film = (await loadJourneyContext(undefined, base)).film!
    await marquerFilmVu(film, undefined, base)
    const ctx = await loadJourneyContext(undefined, base)
    expect(ctx.film).toBeUndefined()
    expect(ctx.filmsVus).toEqual([{ numero: 1, etape: 'chisinau' }])
  })
})

describe('films de « Ta route » : déroulé', () => {
  it('neuf films ; bulles, titre et sons tiennent dans les images', () => {
    expect(FILMS).toHaveLength(RETROUVAILLES)
    FILMS.forEach((f, i) => {
      const duree = nombreImages(i + 1) / FPS
      expect(f.titre).toBeLessThan(duree)
      let libre = 0
      for (const b of f.bulles) {
        expect(b.de).toBeGreaterThanOrEqual(libre)
        expect(b.a - b.de).toBeGreaterThanOrEqual(1)
        libre = b.a
      }
      expect(libre).toBeLessThan(f.titre)
      expect(f.sons.every((s, k) => !k || s.at >= f.sons[k - 1].at)).toBe(true)
      expect(f.sons[f.sons.length - 1].at).toBeLessThan(duree)
    })
  })
  it('chaque réplique existe en roumain, en anglais et en français', () => {
    for (const r of Object.values(REPLIQUES)) {
      expect(r.ro && r.en && r.fr).toBeTruthy()
      expect(r.ro).not.toMatch(/[şţŞŢ]|\s[!?]/)
    }
  })
})
