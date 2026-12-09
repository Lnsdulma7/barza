import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { buildBackup, parseBackup } from '../src/db/backup'
import { CURRENT_SCHEMA_VERSION, migrate } from '../src/db/migrations'

const sample = {
  profile: [{ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 3, freezes: 1, dailyGoal: 20 }],
  settings: [],
  cards: [{ id: 'voc.a.b#ro-fr', itemId: 'voc.a.b', direction: 'ro-fr', due: new Date('2026-12-12T08:00:00Z'), stability: 3.1, difficulty: 5, scheduledDays: 3, learningSteps: 0, reps: 2, lapses: 0, state: 2, leech: false, createdAt: new Date('2026-12-09T08:00:00Z') }],
  reviewLog: [{ id: 1, cardId: 'voc.a.b#ro-fr', reviewedAt: new Date('2026-12-09T08:00:00Z'), rating: 3, stateBefore: 0, stabilityBefore: 0 }],
  attempts: [],
  errors: [],
  xpLog: [{ id: 1, at: new Date('2026-12-09T08:00:00Z'), amount: 10, reason: 'révision due' }],
  achievements: [],
  canDo: [],
  journal: [{ id: 'j1', text: 'Am fost la piață.', createdAt: new Date('2026-12-09T08:00:00Z'), updatedAt: new Date('2026-12-09T08:00:00Z') }],
  importedPacks: [],
  skills: [{ id: 'conj:verb.a#prezent', kind: 'conj', ref: 'verb.a', tense: 'prezent', due: new Date('2026-12-12T08:00:00Z'), stability: 2, difficulty: 5, scheduledDays: 2, learningSteps: 0, reps: 1, lapses: 0, state: 2, createdAt: new Date('2026-12-10T08:00:00Z') }],
}

describe('sauvegarde', () => {
  it('fait un aller-retour export → import sans perte, dates comprises', async () => {
    const file = await buildBackup(sample, { appVersion: '0.1.0', now: new Date('2026-12-09T10:00:00Z') })
    expect(file.schemaVersion).toBe(CURRENT_SCHEMA_VERSION)
    const { data, summary } = await parseBackup(JSON.stringify(file))
    expect(data).toEqual(sample)
    expect((data.cards as { due: Date }[])[0].due).toBeInstanceOf(Date)
    expect(summary).toMatchObject({ cards: 1, reviews: 1, xp: 10 })
  })

  it('refuse un fichier modifié ou tronqué', async () => {
    const file = await buildBackup(sample, { appVersion: '0.1.0' })
    ;(file.data.xpLog as { amount: number }[])[0].amount = 9999
    await expect(parseBackup(JSON.stringify(file))).rejects.toThrow(/somme de contrôle/)
    await expect(parseBackup('{"app":"barza"')).rejects.toThrow(/JSON/)
    await expect(parseBackup('{"app":"autre"}')).rejects.toThrow(/pas une sauvegarde Barza/)
  })

  it('refuse une sauvegarde venant d’une version plus récente', () => {
    expect(() => migrate({}, CURRENT_SCHEMA_VERSION + 1)).toThrow(/plus récente/)
  })

  it('applique les migrations dans l’ordre, sans modifier l’original', () => {
    const table = {
      1: (d: Record<string, unknown>) => ({ ...d, v2: true }),
      2: (d: Record<string, unknown>) => ({ ...d, v3: (d.v2 as boolean) && true }),
    }
    const original = { cards: [] }
    expect(migrate(original, 1, table, 3)).toEqual({ cards: [], v2: true, v3: true })
    expect(original).toEqual({ cards: [] })
    expect(() => migrate(original, 1, { 1: table[1] }, 3)).toThrow(/Migration manquante/)
  })

  it('lit toujours la sauvegarde figée du schéma 1', async () => {
    const text = readFileSync('tests/fixtures/backup-v1.json', 'utf8')
    const { summary } = await parseBackup(text)
    expect(summary.cards).toBe(1)
  })

  it('migre une sauvegarde du schéma 1 : table skills vide ajoutée', async () => {
    const { data } = await parseBackup(readFileSync('tests/fixtures/backup-v1.json', 'utf8'))
    expect(data.skills).toEqual([])
  })

  it('lit toujours la sauvegarde figée du schéma 2 (suivi des conjugaisons)', async () => {
    const { data, summary } = await parseBackup(readFileSync('tests/fixtures/backup-v2.json', 'utf8'))
    expect(summary.schemaVersion).toBe(2)
    const s = (data.skills as { id: string; due: Date }[])[0]
    expect(s.id).toBe('conj:verb.conj.merge#imperfect')
    expect(s.due).toBeInstanceOf(Date)
  })
})
