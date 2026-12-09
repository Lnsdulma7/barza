// Lien entre la base Dexie et le fichier de sauvegarde.
import { buildBackup, parseBackup, type BackupFile } from './backup'
import { db, type BarzaDB } from './db'

export async function exportAll(appVersion: string, reason: BackupFile['reason'] = 'manual', base: BarzaDB = db) {
  const data = {
    profile: await base.profile.toArray(),
    settings: await base.settings.toArray(),
    cards: await base.cards.toArray(),
    reviewLog: await base.reviewLog.toArray(),
    attempts: await base.attempts.toArray(),
    errors: await base.errors.toArray(),
    xpLog: await base.xpLog.toArray(),
    achievements: await base.achievements.toArray(),
    canDo: await base.canDo.toArray(),
    journal: await base.journal.toArray(),
    importedPacks: (await base.packs.toArray()).filter((p) => p.source === 'importé'),
    skills: await base.skills.toArray(),
  }
  return buildBackup(data, { appVersion, reason })
}

/** Remplace toute la progression par celle du fichier (après confirmation dans l'interface). */
export async function importAll(text: string, base: BarzaDB = db) {
  const { data, summary } = await parseBackup(text)
  const rows = <T>(k: string) => (Array.isArray(data[k]) ? (data[k] as T[]) : [])
  await base.transaction(
    'rw',
    [base.profile, base.settings, base.cards, base.reviewLog, base.attempts, base.errors, base.xpLog, base.achievements, base.canDo, base.journal, base.packs, base.skills],
    async () => {
      for (const t of [base.profile, base.settings, base.cards, base.reviewLog, base.attempts, base.errors, base.xpLog, base.achievements, base.canDo, base.journal, base.skills])
        await t.clear()
      await base.profile.bulkPut(rows('profile'))
      await base.settings.bulkPut(rows('settings'))
      await base.cards.bulkPut(rows('cards'))
      await base.reviewLog.bulkPut(rows('reviewLog'))
      await base.attempts.bulkPut(rows('attempts'))
      await base.errors.bulkPut(rows('errors'))
      await base.xpLog.bulkPut(rows('xpLog'))
      await base.achievements.bulkPut(rows('achievements'))
      await base.canDo.bulkPut(rows('canDo'))
      await base.journal.bulkPut(rows('journal'))
      await base.packs.bulkPut(rows('importedPacks'))
      await base.skills.bulkPut(rows('skills'))
    },
  )
  return summary
}

export function downloadBackup(file: BackupFile) {
  const blob = new Blob([JSON.stringify(file, null, 1)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `barza-sauvegarde-${file.exportedAt.slice(0, 10)}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
