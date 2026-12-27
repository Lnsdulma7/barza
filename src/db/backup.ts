// Export / import de la sauvegarde. Voir le doc de schéma, section « Sauvegarde exportée et migrations ».
import { CURRENT_SCHEMA_VERSION, migrate, type BackupData } from './migrations'

export interface BackupFile {
  app: 'barza'
  schemaVersion: number
  appVersion: string
  exportedAt: string
  reason: 'manual' | 'pre-update'
  data: BackupData
  checksum: string
}

export const BACKUP_TABLES = [
  'profile', 'settings', 'cards', 'reviewLog', 'attempts', 'errors',
  'xpLog', 'achievements', 'canDo', 'journal', 'importedPacks', 'skills', 'signalements',
] as const

const DATE_KEYS = new Set(['due', 'lastReview', 'createdAt', 'reviewedAt', 'at', 'lastAt', 'updatedAt', 'installedAt', 'resetAt', 'doneAt'])

/** JSON stable (clés triées) pour un checksum reproductible. */
function stable(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value)
  if (value instanceof Date) return JSON.stringify(value.toISOString())
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`
  const obj = value as Record<string, unknown>
  return `{${Object.keys(obj).sort().filter((k) => obj[k] !== undefined).map((k) => `${JSON.stringify(k)}:${stable(obj[k])}`).join(',')}}`
}

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return 'sha256-' + [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Convertit les dates en chaînes ISO (JSON) ou l'inverse. */
function mapDates(value: unknown, toDate: boolean): unknown {
  if (Array.isArray(value)) return value.map((v) => mapDates(v, toDate))
  if (value instanceof Date) return toDate ? value : value.toISOString()
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value)) {
      if (toDate && DATE_KEYS.has(k) && typeof v === 'string') out[k] = new Date(v)
      else out[k] = mapDates(v, toDate)
    }
    return out
  }
  return value
}

export async function buildBackup(
  data: BackupData,
  opts: { appVersion: string; reason?: BackupFile['reason']; now?: Date; schemaVersion?: number },
): Promise<BackupFile> {
  const json = mapDates(data, false) as BackupData
  return {
    app: 'barza',
    schemaVersion: opts.schemaVersion ?? CURRENT_SCHEMA_VERSION,
    appVersion: opts.appVersion,
    exportedAt: (opts.now ?? new Date()).toISOString(),
    reason: opts.reason ?? 'manual',
    data: json,
    checksum: await sha256(stable(json)),
  }
}

export interface ParsedBackup {
  data: BackupData
  summary: { exportedAt: string; schemaVersion: number; cards: number; reviews: number; xp: number }
}

/** Lit un fichier de sauvegarde : vérifie, migre, restaure les dates. Lève une erreur lisible sinon. */
export async function parseBackup(text: string): Promise<ParsedBackup> {
  let file: BackupFile
  try {
    file = JSON.parse(text)
  } catch {
    throw new Error("Ce fichier n'est pas un JSON lisible.")
  }
  if (file?.app !== 'barza' || typeof file.schemaVersion !== 'number' || typeof file.data !== 'object')
    throw new Error("Ce fichier n'est pas une sauvegarde Barza.")
  if ((await sha256(stable(file.data))) !== file.checksum)
    throw new Error('La sauvegarde est incomplète ou a été modifiée (somme de contrôle invalide).')
  const migrated = migrate(file.data, file.schemaVersion)
  const data = mapDates(migrated, true) as BackupData
  const arr = (k: string) => (Array.isArray(data[k]) ? (data[k] as unknown[]) : [])
  return {
    data,
    summary: {
      exportedAt: file.exportedAt,
      schemaVersion: file.schemaVersion,
      cards: arr('cards').length,
      reviews: arr('reviewLog').length,
      xp: arr('xpLog').filter((e) => !String((e as { reason?: string }).reason ?? '').startsWith('lei:')).reduce<number>((n, e) => n + (Number((e as { amount?: number }).amount) || 0), 0),
    },
  }
}
