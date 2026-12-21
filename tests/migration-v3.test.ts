// Storklang v1 : sauvegarde et base locale passent au schéma 3 (sens de cartes et exercices neutres).
// Le test d'équivalence compare la progression calculée après migration à une photo prise
// par le code d'avant (v0.66.1) : tests/fixtures/backup-v2-realiste.attendu.json.
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { parseBackup } from '../src/db/backup'
import { exportStoredBackup, importAll } from '../src/db/backup-io'
import { BarzaDB } from '../src/db/db'
import { errorToV3, migrate, neutralCardId, neutralExercise, settingsToV3 } from '../src/db/migrations'
import type { Pack } from '../src/engine/content-types'
import { legacyDbV2 } from './helpers/legacy-db'
import { progressSnapshot } from './helpers/progress-snapshot'

const PACK = JSON.parse(readFileSync('content/packs/core.b1.famille-quotidien.json', 'utf8')) as Pack
const REALISTE = readFileSync('tests/fixtures/backup-v2-realiste.json', 'utf8')
const ATTENDU = JSON.parse(readFileSync('tests/fixtures/backup-v2-realiste.attendu.json', 'utf8'))
const NOW = new Date(2026, 11, 20, 21)
let n = 0

async function withPack(base: BarzaDB) {
  await base.packs.put({ id: PACK.pack.id, version: PACK.pack.version, source: 'embarqué', installedAt: new Date(2026, 11, 1), data: PACK })
}

/** Les tables de la sauvegarde v2 réaliste, dates restaurées, au format d'origine (sans migration). */
function rawV2(): Record<string, Record<string, unknown>[]> {
  const file = JSON.parse(REALISTE)
  const revive = (v: unknown): unknown =>
    Array.isArray(v) ? v.map(revive)
      : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typeof x === 'string' && /^(due|lastReview|createdAt|reviewedAt|at|lastAt|updatedAt|installedAt|resetAt|doneAt)$/.test(k) ? new Date(x) : revive(x)]))
        : v
  return revive(file.data) as Record<string, Record<string, unknown>[]>
}

/** Plus aucun ancien nom dans les tables de progression (la copie de sécurité, elle, les garde). */
async function expectNoLegacyNames(base: BarzaDB) {
  for (const t of base.tables) {
    if (t.name === 'copies' || t.name === 'packs') continue
    expect(JSON.stringify(await t.toArray()), t.name).not.toMatch(/ro-fr|fr-ro/)
  }
}

describe('migration 2 → 3 (fonctions pures)', () => {
  it('renomme les sens de cartes et les exercices, et seulement eux', () => {
    expect(neutralCardId('voc.famille.socru#ro-fr')).toBe('voc.famille.socru#rec')
    expect(neutralCardId('voc.famille.socru#fr-ro')).toBe('voc.famille.socru#prod')
    expect(neutralCardId('voc.famille.socru#rec')).toBe('voc.famille.socru#rec')
    expect(neutralCardId('conj:verb.a#prezent')).toBe('conj:verb.a#prezent')
    expect(neutralExercise('qcm-ro-fr')).toBe('qcm-rec')
    expect(neutralExercise('qcm-fr-ro')).toBe('qcm-prod')
    expect(neutralExercise('taper')).toBe('taper')
    expect(neutralExercise('duel:dictee')).toBe('duel:dictee')
  })

  it('réécrit les ids du journal d’erreurs morceau par morceau', () => {
    expect(errorToV3({ id: 'voc.a|qcm-fr-ro|diacritiques', kind: 'diacritiques' })).toEqual({ id: 'voc.a|qcm-prod|diacritiques', kind: 'diacritiques' })
    expect(errorToV3({ id: 'voc.a|qcm-ro-fr', kind: 'qcm-ro-fr' })).toEqual({ id: 'voc.a|qcm-rec', kind: 'qcm-rec' })
    expect(errorToV3({ id: 'voc.a|taper', kind: 'taper' })).toEqual({ id: 'voc.a|taper', kind: 'taper' })
  })

  it('range la voix par langue et note les langues dans les réglages', () => {
    expect(settingsToV3({ id: 'me', voiceURI: 'voix-ro', quiz: { auto: false, kinds: ['qcm-ro-fr', 'taper'], themes: [], length: 10 } })).toEqual({
      id: 'me', targetLang: 'ro', uiLang: 'fr', voices: { ro: 'voix-ro' }, quiz: { auto: false, kinds: ['qcm-rec', 'taper'], themes: [], length: 10 },
    })
    expect(settingsToV3({ id: 'me' })).toEqual({ id: 'me', targetLang: 'ro', uiLang: 'fr' })
  })

  it('migre la sauvegarde figée du schéma 2 sans toucher au reste', () => {
    const file = JSON.parse(readFileSync('tests/fixtures/backup-v2.json', 'utf8'))
    const out = migrate(file.data, 2)
    const card = (out.cards as Record<string, unknown>[])[0]
    expect(card).toEqual({ ...file.data.cards[0], id: 'voc.famille.socru#rec', direction: 'rec' })
    expect((out.reviewLog as Record<string, unknown>[])[0]).toEqual({ ...file.data.reviewLog[0], cardId: 'voc.famille.socru#rec' })
    for (const k of ['profile', 'xpLog', 'achievements', 'canDo', 'journal', 'importedPacks', 'skills']) expect(out[k]).toEqual(file.data[k])
  })

  it('migre une sauvegarde du schéma 1 jusqu’au schéma 3', async () => {
    const { data } = await parseBackup(readFileSync('tests/fixtures/backup-v1.json', 'utf8'))
    expect((data.cards as { id: string }[]).every((c) => !c.id.includes('ro-fr') && !c.id.includes('fr-ro'))).toBe(true)
    expect(data.skills).toEqual([])
  })
})

describe('équivalence de la progression avant/après (sauvegarde réaliste : 90 cartes, 267 révisions, 54 réponses de quiz, 20 erreurs, 18 jours)', () => {
  it('import d’une sauvegarde v2 : XP, série, cartes, file du jour et statistiques identiques', async () => {
    const base = new BarzaDB(`mig3-import-${n++}`)
    await withPack(base)
    await importAll(REALISTE, base)
    const snap = JSON.parse(JSON.stringify(await progressSnapshot(base, [PACK], NOW)))
    expect(snap).toEqual(ATTENDU)
    await expectNoLegacyNames(base)
    expect(await base.settings.get('me')).toMatchObject({ targetLang: 'ro', uiLang: 'fr', voices: { ro: 'Google română' } })
  })

  it('mise à niveau de la base locale v2 → v3 : progression identique et copie de sécurité', async () => {
    const name = `mig3-upgrade-${n++}`
    const raw = rawV2()
    const old = legacyDbV2(name)
    await old.open()
    await old.table('packs').put({ id: PACK.pack.id, version: PACK.pack.version, source: 'embarqué', installedAt: new Date(2026, 11, 1), data: PACK })
    for (const [t, rows] of Object.entries(raw)) if (t !== 'importedPacks') await old.table(t).bulkPut(rows)
    old.close()

    const base = new BarzaDB(name)
    await base.open()
    expect(base.verno).toBe(3)
    const snap = JSON.parse(JSON.stringify(await progressSnapshot(base, [PACK], NOW)))
    expect(snap).toEqual(ATTENDU)
    await expectNoLegacyNames(base)
    const s = await base.settings.get('me')
    expect(s).toMatchObject({ targetLang: 'ro', uiLang: 'fr', voices: { ro: 'Google română' }, quiz: { kinds: ['qcm-prod', 'qcm-rec', 'taper'] } })
    expect(s).not.toHaveProperty('voiceURI')
    // Copie de sécurité : les données d'avant, au format du schéma 2, intactes.
    const copy = await base.copies.get('avant-schema-3')
    expect(copy?.schemaVersion).toBe(2)
    expect(copy?.data.cards).toHaveLength(raw.cards.length)
    expect((copy?.data.cards as { id: string }[]).every((c) => /#(ro-fr|fr-ro)$/.test(c.id))).toBe(true)
    expect(copy?.data.reviewLog).toHaveLength(raw.reviewLog.length)
    expect(copy?.data.settings).toEqual(raw.settings)
    base.close()
  })

  it('rattrape les anciens noms écrits ensuite par un onglet resté sur l’ancienne version', async () => {
    const name = `mig3-onglet-${n++}`
    const old = legacyDbV2(name)
    await old.open()
    const card = (id: string, reps: number, last: Date) => ({ id, itemId: id.split('#')[0], direction: id.split('#')[1], due: new Date(2026, 11, 30), stability: 9, difficulty: 5, scheduledDays: 9, learningSteps: 0, reps, lapses: 0, state: 2, lastReview: last, leech: false, createdAt: new Date(2026, 11, 1) })
    await old.table('cards').bulkPut([card('voc.a#ro-fr', 4, new Date(2026, 11, 10)), card('voc.b#ro-fr', 2, new Date(2026, 11, 10))])
    await old.table('errors').put({ id: 'voc.a|qcm-ro-fr', itemId: 'voc.a', kind: 'qcm-ro-fr', count: 2, lastAt: new Date(2026, 11, 3) })
    old.close()
    const base = new BarzaDB(name)
    await base.open()
    base.close()

    // L'ancien code rouvre la base convertie et y écrit avec les anciens noms.
    const stale = legacyDbV2(name)
    await stale.open()
    await stale.table('cards').bulkPut([card('voc.a#ro-fr', 1, new Date(2026, 11, 5)), card('voc.b#ro-fr', 3, new Date(2026, 11, 12)), card('voc.c#fr-ro', 1, new Date(2026, 11, 12))])
    await stale.table('reviewLog').add({ cardId: 'voc.b#ro-fr', reviewedAt: new Date(2026, 11, 12), rating: 3, stateBefore: 2, stabilityBefore: 4 })
    await stale.table('attempts').add({ itemId: 'voc.a', exercise: 'qcm-fr-ro', correct: true, at: new Date(2026, 11, 12) })
    await stale.table('errors').put({ id: 'voc.a|qcm-ro-fr', itemId: 'voc.a', kind: 'qcm-ro-fr', count: 1, lastAt: new Date(2026, 11, 12) })
    await stale.table('settings').put({ id: 'me', voiceURI: 'Voix B', targetLang: 'ro', uiLang: 'fr', voices: { ro: 'Voix A' } })
    stale.close()

    const again = new BarzaDB(name)
    await again.open()
    await expectNoLegacyNames(again)
    const cards = new Map((await again.cards.toArray()).map((c) => [c.id, c]))
    expect([...cards.keys()].sort()).toEqual(['voc.a#rec', 'voc.b#rec', 'voc.c#prod'])
    expect(cards.get('voc.a#rec')?.reps).toBe(4) // la version convertie était plus avancée
    expect(cards.get('voc.b#rec')?.reps).toBe(3) // l'ancien onglet a révisé ensuite : on garde sa version
    expect(await again.errors.get('voc.a|qcm-rec')).toMatchObject({ count: 3, kind: 'qcm-rec' })
    expect(await again.settings.get('me')).toMatchObject({ voices: { ro: 'Voix B' } })
    again.close()
  })

  it('supprime la copie de sécurité et arrête le rattrapage après 30 jours', async () => {
    const name = `mig3-purge-${n++}`
    const old = legacyDbV2(name)
    await old.open()
    old.close()
    const base = new BarzaDB(name)
    await base.open()
    await base.copies.update('avant-schema-3', { at: new Date(Date.now() - 31 * 86_400_000) })
    base.close()
    const again = new BarzaDB(name)
    await again.open()
    expect(await again.copies.count()).toBe(0)
    again.close()
  })

  it('écran de secours : exporte la base v2 telle quelle, et ce fichier se réimporte en v3', async () => {
    const name = `mig3-secours-${n++}`
    const old = legacyDbV2(name)
    await old.open()
    for (const [t, rows] of Object.entries(rawV2())) if (t !== 'importedPacks') await old.table(t).bulkPut(rows)
    old.close()
    const file = await exportStoredBackup('0.67.0', name)
    expect(file.schemaVersion).toBe(2)
    expect(JSON.stringify(file.data.cards)).toMatch(/#ro-fr/)
    const base = new BarzaDB(`mig3-secours-${n++}`)
    await withPack(base)
    await importAll(JSON.stringify(file), base)
    expect(JSON.parse(JSON.stringify(await progressSnapshot(base, [PACK], NOW)))).toEqual(ATTENDU)
  })
})

describe('session mise en pause avant la mise à jour', () => {
  it('reprend avec les noms neutres', async () => {
    const store = new Map<string, string>()
    Object.assign(globalThis, { localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) } })
    const { readPaused } = await import('../src/ui/coeurs/paused')
    store.set('barza.pause', JSON.stringify({ route: '#/quiz', question: 2, at: 1, kind: 'quiz', label: 'Quiz', data: { quiz: { queue: [{ kind: 'qcm-fr-ro', itemId: 'voc.a' }, { kind: 'qcm-ro-fr', itemId: 'voc.b' }] }, cards: ['voc.a#ro-fr'], answer: 'ro-fr est écrit ici' } }))
    expect(readPaused()?.data).toEqual({ quiz: { queue: [{ kind: 'qcm-prod', itemId: 'voc.a' }, { kind: 'qcm-rec', itemId: 'voc.b' }] }, cards: ['voc.a#rec'], answer: 'ro-fr est écrit ici' })
  })
})
