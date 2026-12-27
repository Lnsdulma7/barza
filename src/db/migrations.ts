// Migrations de la sauvegarde exportée. Fonctions pures, testées avec les fichiers de tests/fixtures/.
// Pour ajouter une version : incrémenter CURRENT_SCHEMA_VERSION, ajouter migrations[N] (N → N+1),
// et figer un exemple de sauvegarde vN dans tests/fixtures/backup-vN.json.
// Les fonctions « par ligne » (…ToV3) servent aussi à la mise à niveau de la base locale (db.ts, version 3).

export const CURRENT_SCHEMA_VERSION = 4

export type BackupData = Record<string, unknown>
type Row = Record<string, unknown>

// ---------------------------------------------------------------- schéma 3 (Storklang v1)
// Les noms liés au couple roumain/français deviennent neutres en langue (choix de Léo, 2026-12-21) :
// sens de carte `ro-fr` → `rec` (comprendre), `fr-ro` → `prod` (produire) ; exercices
// `qcm-ro-fr` → `qcm-rec`, `qcm-fr-ro` → `qcm-prod`. Rien d'autre ne change : dates, notes,
// stabilités et historique sont recopiés tels quels.

const LEGACY_DIRECTION: Record<string, string> = { 'ro-fr': 'rec', 'fr-ro': 'prod' }
const LEGACY_EXERCISE: Record<string, string> = { 'qcm-ro-fr': 'qcm-rec', 'qcm-fr-ro': 'qcm-prod' }

/** `voc.x#ro-fr` → `voc.x#rec`. Un identifiant déjà neutre (ou sans sens) est rendu tel quel. */
export function neutralCardId(id: string): string {
  const i = id.lastIndexOf('#')
  if (i < 0) return id
  const dir = LEGACY_DIRECTION[id.slice(i + 1)]
  return dir ? `${id.slice(0, i)}#${dir}` : id
}

/** Nom d'exercice neutre (`qcm-ro-fr` → `qcm-rec`) ; les autres noms sont rendus tels quels. */
export function neutralExercise(name: string): string {
  return LEGACY_EXERCISE[name] ?? name
}

const isRow = (x: unknown): x is Row => !!x && typeof x === 'object' && !Array.isArray(x)

export function cardToV3(row: Row): Row {
  const out = { ...row }
  if (typeof out.id === 'string') out.id = neutralCardId(out.id)
  if (typeof out.direction === 'string') out.direction = LEGACY_DIRECTION[out.direction] ?? out.direction
  return out
}

export function reviewToV3(row: Row): Row {
  return typeof row.cardId === 'string' ? { ...row, cardId: neutralCardId(row.cardId) } : row
}

export function attemptToV3(row: Row): Row {
  return typeof row.exercise === 'string' ? { ...row, exercise: neutralExercise(row.exercise) } : row
}

/** Journal d'erreurs : l'id est fait de morceaux séparés par « | » (`<itemId>|<exercice>[|diacritiques]`). */
export function errorToV3(row: Row): Row {
  const out = { ...row }
  if (typeof out.id === 'string') out.id = out.id.split('|').map(neutralExercise).join('|')
  if (typeof out.kind === 'string') out.kind = neutralExercise(out.kind)
  return out
}

/**
 * Réglages : types de quiz renommés ; langue apprise (`ro`) et langue d'interface (`fr`) notées ;
 * la voix choisie (`voiceURI`, forcément roumaine jusqu'ici) est rangée par langue dans `voices`.
 */
export function settingsToV3(row: Row): Row {
  const { voiceURI, ...rest } = row
  const out: Row = { ...rest, targetLang: row.targetLang ?? 'ro', uiLang: row.uiLang ?? 'fr' }
  if (typeof voiceURI === 'string' && voiceURI) out.voices = { ...(isRow(row.voices) ? row.voices : {}), ro: voiceURI }
  if (isRow(row.quiz) && Array.isArray(row.quiz.kinds))
    out.quiz = { ...row.quiz, kinds: row.quiz.kinds.map((k) => (typeof k === 'string' ? neutralExercise(k) : k)) }
  return out
}

function mapRows(data: BackupData, key: string, fn: (row: Row) => Row): unknown {
  const rows = data[key]
  return Array.isArray(rows) ? rows.map((r) => (isRow(r) ? fn(r) : r)) : rows
}

/** migrations[n] transforme des données au format n en format n+1. */
export const migrations: Record<number, (data: BackupData) => BackupData> = {
  // v0.7 : nouvelle table `skills` (conjugaisons, leçons), vide pour une sauvegarde plus ancienne.
  1: (data) => ({ ...data, skills: Array.isArray(data.skills) ? data.skills : [] }),
  // Storklang v1 : noms neutres en langue (voir plus haut).
  2: (data) => ({
    ...data,
    cards: mapRows(data, 'cards', cardToV3),
    reviewLog: mapRows(data, 'reviewLog', reviewToV3),
    attempts: mapRows(data, 'attempts', attemptToV3),
    errors: mapRows(data, 'errors', errorToV3),
    settings: mapRows(data, 'settings', settingsToV3),
  }),
  // Signalements d'erreur (v0.275) : nouvelle clé, vide pour une sauvegarde plus ancienne. Rien d'autre ne change.
  3: (data) => ({ ...data, signalements: Array.isArray(data.signalements) ? data.signalements : [] }),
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
