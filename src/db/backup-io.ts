// Lien entre la base Dexie et le fichier de sauvegarde.
import { oublierEmpreintes, PACKS_SYNC_KEY } from './packs-sync'
import Dexie from 'dexie'
import { buildBackup, parseBackup, type BackupFile } from './backup'
import { db, type BarzaDB, type InstalledPack, type Profile } from './db'
import { migratePlacement } from '../engine/placement'
import { convertPack } from '../engine/content-convert'
import { saveFile } from '../platform/native'
import { ecrire, fusionner, lire } from '../engine/signalement'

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
    // Gardés dans le stockage local de l'appareil (pas dans Dexie).
    signalements: lire(),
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
      await base.profile.bulkPut(rows<Profile>('profile').map((p) => migratePlacement(p)))
      await base.settings.bulkPut(rows('settings'))
      await base.cards.bulkPut(rows('cards'))
      await base.reviewLog.bulkPut(rows('reviewLog'))
      await base.attempts.bulkPut(rows('attempts'))
      await base.errors.bulkPut(rows('errors'))
      await base.xpLog.bulkPut(rows('xpLog'))
      await base.achievements.bulkPut(rows('achievements'))
      await base.canDo.bulkPut(rows('canDo'))
      await base.journal.bulkPut(rows('journal'))
      // Un pack importé au format 1 (sauvegarde d'avant Barza) est converti à l'entrée.
      await base.packs.bulkPut(rows<InstalledPack>('importedPacks').map((p) => ({ ...p, data: convertPack(p.data as never) as never })))
      await base.skills.bulkPut(rows('skills'))
    },
  )
  // La prochaine ouverture revérifie les packs et crée les cartes manquantes.
  try { localStorage.removeItem(PACKS_SYNC_KEY) } catch { /* stockage indisponible : la synchronisation se refera d'elle-même */ }
  oublierEmpreintes()
  // Les signalements s'ajoutent à ceux de l'appareil (jamais d'écrasement).
  const locaux = lire()
  const fusion = fusionner(locaux, rows('signalements'))
  if (JSON.stringify(fusion) !== JSON.stringify(locaux)) ecrire(fusion)
  return summary
}

/**
 * Exporte la base telle qu'elle est sur le téléphone, sans la mettre à niveau : filet de sécurité
 * quand une mise à niveau échoue (écran « Mise à jour impossible »). Le fichier porte la version
 * de schéma réelle des données ; l'import d'une version plus récente de l'app saura le migrer.
 */
export async function exportStoredBackup(appVersion: string, name = 'barza'): Promise<BackupFile> {
  const raw = new Dexie(name)
  await raw.open()
  try {
    const has = (t: string) => raw.tables.some((x) => x.name === t)
    const all = async (t: string) => (has(t) ? raw.table(t).toArray() : [])
    const data: Record<string, unknown[]> = {}
    for (const t of ['profile', 'settings', 'cards', 'reviewLog', 'attempts', 'errors', 'xpLog', 'achievements', 'canDo', 'journal', 'skills']) data[t] = await all(t)
    data.signalements = lire()
    data.importedPacks = ((await all('packs')) as { source?: string }[]).filter((p) => p.source === 'importé')
    return buildBackup(data, { appVersion, reason: 'pre-update', schemaVersion: raw.verno })
  } finally {
    raw.close()
  }
}

export async function downloadBackup(file: BackupFile): Promise<void> {
  await saveFile(`barza-sauvegarde-${file.exportedAt.slice(0, 10)}.json`, 'application/json', JSON.stringify(file, null, 1))
}
