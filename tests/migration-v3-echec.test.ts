// Si la mise à niveau vers le schéma 3 échoue en cours de route, la base reste entièrement
// en version 2 : aucune carte perdue ni à moitié convertie.
import 'fake-indexeddb/auto'
import { expect, it, vi } from 'vitest'
import { BarzaDB } from '../src/db/db'
import { legacyDbV2 } from './helpers/legacy-db'

vi.mock('../src/db/migrations', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/db/migrations')>()
  // Panne simulée au milieu : après la copie et la réécriture des cartes, pendant les erreurs.
  return { ...real, errorToV3: () => { throw new Error('panne simulée') } }
})

it('une panne pendant la mise à niveau ne change rien aux données', async () => {
  const old = legacyDbV2('mig3-echec')
  await old.open()
  const card = { id: 'voc.a.b#ro-fr', itemId: 'voc.a.b', direction: 'ro-fr', due: new Date(2026, 11, 22), stability: 9, difficulty: 5, scheduledDays: 9, learningSteps: 0, reps: 3, lapses: 0, state: 2, leech: false, createdAt: new Date(2026, 11, 1) }
  await old.table('cards').put(card)
  await old.table('reviewLog').add({ cardId: 'voc.a.b#ro-fr', reviewedAt: new Date(2026, 11, 13), rating: 3, stateBefore: 2, stabilityBefore: 4 })
  await old.table('errors').put({ id: 'voc.a.b|qcm-ro-fr', itemId: 'voc.a.b', kind: 'qcm-ro-fr', count: 1, lastAt: new Date(2026, 11, 2) })
  old.close()

  await expect(new BarzaDB('mig3-echec').open()).rejects.toThrow()

  const again = legacyDbV2('mig3-echec')
  await again.open()
  expect(again.verno).toBe(2)
  expect(await again.table('cards').toArray()).toEqual([card])
  expect((await again.table('reviewLog').toArray())[0].cardId).toBe('voc.a.b#ro-fr')
  expect(again.tables.map((t) => t.name)).not.toContain('copies')
  again.close()
})
