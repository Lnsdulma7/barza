// Migrations de la sauvegarde exportée. Fonctions pures, testées avec les fichiers de tests/fixtures/.
// Pour ajouter une version : incrémenter CURRENT_SCHEMA_VERSION, ajouter migrations[N] (N → N+1),
// et figer un exemple de sauvegarde vN dans tests/fixtures/backup-vN.json.

export const CURRENT_SCHEMA_VERSION = 2

export type BackupData = Record<string, unknown>

/** migrations[n] transforme des données au format n en format n+1. */
export const migrations: Record<number, (data: BackupData) => BackupData> = {
  // v0.7 : nouvelle table `skills` (conjugaisons, leçons), vide pour une sauvegarde plus ancienne.
  1: (data) => ({ ...data, skills: Array.isArray(data.skills) ? data.skills : [] }),
}

export function migrate(data: BackupData, fromVersion: number, table = migrations, target = CURRENT_SCHEMA_VERSION): BackupData {
  if (!Number.isInteger(fromVersion) || fromVersion < 1) throw new Error(`Version de sauvegarde invalide : ${fromVersion}`)
  if (fromVersion > target)
    throw new Error(`Cette sauvegarde vient d'une version plus récente de l'app (schéma ${fromVersion}). Mets l'app à jour avant de l'importer.`)
  let out = structuredClone(data)
  for (let v = fromVersion; v < target; v++) {
    const step = table[v]
    if (!step) throw new Error(`Migration manquante : schéma ${v} → ${v + 1}`)
    out = step(out)
  }
  return out
}
