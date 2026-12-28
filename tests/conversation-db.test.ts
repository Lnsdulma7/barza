import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { BarzaDB } from '../src/db/db'
import { CONVERSATIONS, countAiExchange, finishConversation, loadConvPrefs, setAiConsent } from '../src/db/conversation-data'
import { DAILY_AI_EXCHANGES, aiLeft } from '../src/engine/conversation'
import { exportAll } from '../src/db/backup-io'
import { parseBackup } from '../src/db/backup'

let n = 0
const fresh = async () => {
  const base = new BarzaDB(`conv-test-${n++}`)
  await base.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 3, freezes: 1, dailyGoal: 40 })
  return base
}

describe('conversations en base', () => {
  it('compte le plafond du jour sans toucher au reste du profil', async () => {
    const base = await fresh()
    for (let i = 0; i < 4; i++) await countAiExchange('2026-12-22', base)
    const p = await loadConvPrefs(base)
    expect(aiLeft(p.usage, '2026-12-22')).toBe(DAILY_AI_EXCHANGES - 4)
    expect((await base.profile.get('me'))?.streakDays).toBe(3)
  })
  it('garde la meilleure note de chaque conversation', async () => {
    const base = await fresh()
    const id = CONVERSATIONS[0].id
    await finishConversation(id, 8, '2026-12-22', base)
    await finishConversation(id, 5, '2026-12-23', base)
    expect((await loadConvPrefs(base)).progress[id]).toEqual({ done: 2, best: 8, lastDay: '2026-12-23' })
  })
  it('retient l\'accord, puis sa désactivation, sans toucher aux autres réglages', async () => {
    const base = await fresh()
    expect((await loadConvPrefs(base)).consent).toBeUndefined()
    await setAiConsent(true, base)
    expect((await loadConvPrefs(base)).consent).toBe(true)
    await setAiConsent(false, base)
    const prefs = await loadConvPrefs(base)
    expect(prefs.consent).toBe(false)
    expect((await base.settings.get('me'))?.sounds).toBe(true)
  })
  it('traverse la sauvegarde exportée', async () => {
    const base = await fresh()
    await finishConversation(CONVERSATIONS[0].id, 7, '2026-12-22', base)
    await countAiExchange('2026-12-22', base)
    await setAiConsent(true, base)
    const parsed = await parseBackup(JSON.stringify(await exportAll('test', 'manual', base)))
    const profile = (parsed.data.profile as { conversations?: unknown; aiUsage?: unknown }[])[0]
    expect(profile.conversations).toBeTruthy()
    expect(profile.aiUsage).toEqual({ day: '2026-12-22', n: 1 })
    expect((parsed.data.settings as { aiConsent?: boolean }[])[0].aiConsent).toBe(true)
  })
})

describe('IA simulée réservée à Plus', () => {
  it('l’ancien interrupteur de test (aiSim) n’ouvre plus l’IA sans Plus', async () => {
    const base = await fresh()
    await base.settings.put({ id: 'me', sounds: true, vibrations: true, theme: 'sombre', speechRate: 0.9, retention: 0.9, reduceMotion: false, newPerDay: 10, aiSim: true })
    expect((await loadConvPrefs(base)).sim).toBe(false)
  })
})
