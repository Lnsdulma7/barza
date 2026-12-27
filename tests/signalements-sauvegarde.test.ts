import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { buildBackup, parseBackup } from '../src/db/backup'
import { fusionner, type Signalement } from '../src/engine/signalement'

const sig = (id: string, date: string): Signalement => ({ id, date, motif: 'faute', ecran: 'quiz', langue: 'ro', interface: 'fr', version: '0.275.0', prompt: 'Bună' })

describe('signalements dans la sauvegarde', () => {
  it('fait un aller-retour export → import sans perte', async () => {
    const liste = [sig('a', '2026-12-27T08:00:00.000Z')]
    const file = await buildBackup({ cards: [], signalements: liste }, { appVersion: '0.275.0' })
    expect(file.schemaVersion).toBe(4)
    const { data } = await parseBackup(JSON.stringify(file))
    expect(data.signalements).toEqual(liste)
  })

  it('migre une sauvegarde du schéma 3 : signalements vides, progression intacte', async () => {
    const text = readFileSync('tests/fixtures/backup-v3.json', 'utf8')
    const { data, summary } = await parseBackup(text)
    expect(summary.schemaVersion).toBe(3)
    expect(data.signalements).toEqual([])
    expect(summary.cards).toBe(1)
    expect(summary.xp).toBe(10)
    expect((data.cards as { id: string }[])[0].id).toBe('voc.a.b#rec')
  })

  it('migre aussi les schémas 1 et 2 jusqu’au schéma 4', async () => {
    for (const f of ['backup-v1', 'backup-v2', 'backup-v2-realiste']) {
      const { data } = await parseBackup(readFileSync(`tests/fixtures/${f}.json`, 'utf8'))
      expect(data.signalements).toEqual([])
    }
  })

  it('fusion : ajoute les nouveaux, ignore les doublons et les lignes invalides, garde la liste locale', () => {
    const locale = [sig('a', '2026-12-26T08:00:00.000Z')]
    const importee = [sig('a', '2026-12-26T08:00:00.000Z'), sig('b', '2026-12-27T08:00:00.000Z'), { id: 'x', motif: 'inconnu' }, null, 'texte']
    const r = fusionner(locale, importee)
    expect(r.map((s) => s.id)).toEqual(['b', 'a'])
    expect(fusionner(locale, [])).toEqual(locale)
  })

  it('fusion : respecte le plafond de 200', () => {
    const importee = Array.from({ length: 250 }, (_, i) => sig(`s${i}`, new Date(2026, 0, 1, 0, i).toISOString()))
    expect(fusionner([], importee)).toHaveLength(200)
  })
})
