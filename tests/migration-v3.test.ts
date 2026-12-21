// Storklang v1 : sauvegarde et base locale passent au schéma 3 (sens de cartes et exercices neutres).
// Le test d'équivalence compare la progression calculée après migration à une photo prise
// par le code d'avant (v0.66.1) : tests/fixtures/backup-v2-realiste.attendu.json.
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { parseBackup } from '../src/db/backup'
import { importAll } from '../src/db/backup-io'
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

describe('équivalence de la progression avant/après (sauvegarde réaliste : 90 cartes, 267 révisions, 18 jours)', () => {
  it('import d’une sauvegarde v2 : XP, série, cartes, file du jour et statistiques identiques', async () => {
    const base = new BarzaDB(`mig3-import-${n++}`)
    await withPack(base)
    await importAll(REALISTE, base)
    const snap = JSON.parse(JSON.stringify(await progressSnapshot(base, [PACK], NOW)))
    expect(snap).toEqual(ATTENDU)
    expect((await base.cards.toArray()).every((c) => c.direction === 'rec' || c.direction === 'prod')).toBe(true)
  })

  it('mise à niveau de la base locale v2 → v3 : progression identique et copie de sécurité', async () => {
    const name = `mig3-upgrade-${n++}`
    const raw = rawV2()
    const old = legacyDbV2(name)
    await old.open()
    await old.table('packs').put({ id: PACK.pack.id, version: PACK.pack.version, source: 'embarqué', installedAt: new Date(2026, 11, 1), data: PACK })
    raw.settings = [{ id: 'me', sounds: true, vibrations: true, theme: 'sombre', speechRate: 0.9, retention: 0.9, reduceMotion: false, voiceURI: 'Google română', quiz: { auto: false, kinds: ['qcm-fr-ro', 'taper'], themes: [], length: 10 } }]
    raw.errors = [{ id: 'voc.famille.socru|qcm-ro-fr', itemId: 'voc.famille.socru', kind: 'qcm-ro-fr', count: 2, lastAt: new Date(2026, 11, 3) }]
    for (const [t, rows] of Object.entries(raw)) if (t !== 'importedPacks') await old.table(t).bulkPut(rows)
    old.close()

    const base = new BarzaDB(name)
    await base.open()
    expect(base.verno).toBe(3)
    const snap = JSON.parse(JSON.stringify(await progressSnapshot(base, [PACK], NOW)))
    expect(snap).toEqual(ATTENDU)
    expect(await base.attempts.where('itemId').equals(PACK.items[1].id).first()).toMatchObject({ exercise: 'qcm-rec' })
    expect(await base.errors.toArray()).toEqual([{ id: 'voc.famille.socru|qcm-rec', itemId: 'voc.famille.socru', kind: 'qcm-rec', count: 2, lastAt: new Date(2026, 11, 3) }])
    const s = await base.settings.get('me')
    expect(s).toMatchObject({ targetLang: 'ro', uiLang: 'fr', voices: { ro: 'Google română' }, quiz: { kinds: ['qcm-prod', 'taper'] } })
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
})
