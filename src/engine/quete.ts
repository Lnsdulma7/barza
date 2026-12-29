// Quête de Barza (v0.17, histoire A « Le nid vide » VALIDÉE par Léo le 2026-12-13) : Barza cherche son frère
// Cocor de ville en ville. Chaque ville a un super boss (garde la sortie) et un boss d'Apprendre.
// Les textes viennent de content/quete/quete.json. Moteur pur, sans accès à la base.
import type { Line } from './journey'
import { gloss, type Localized } from './langs'

export type BossMoodKey = 'defi' | 'moqueur' | 'touche' | 'vaincu'
export interface BossLines { defi: Line; moqueur: Line; touche: Line; vaincu: Line }
export interface QueteBoss { id: string; name: string; lines: BossLines }
export interface QueteCity {
  stage: string
  superBoss: QueteBoss & { place: Localized }
  apprendreBoss: QueteBoss & { topic: Localized }
  souvenir: { id: string; title: Localized }
}
export interface QueteFile {
  version: string
  story: { title: Localized; brother: string; defiBarza: Line; defiBoss: Line; finale: Line }
  cities: QueteCity[]
}

/**
 * Les quêtes et voyages des langues autres que le roumain portent le texte appris sous `text` (format de contenu 3) ;
 * le moteur et l'interface lisent encore `ro` : on convertit à la lecture, sans toucher au fichier.
 */
export function normalizeQuete(raw: unknown): QueteFile {
  return normalizeLearned(raw) as QueteFile
}

/** Convertit `{ text, fr }` en `{ ro, fr }` partout dans un fichier de contenu (quête, voyage). */
export function normalizeLearned(raw: unknown): unknown {
  const walk = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(walk)
    if (v && typeof v === 'object') {
      const o = v as Record<string, unknown>
      if (typeof o.text === 'string' && typeof o.fr === 'string' && !('ro' in o)) {
        const { text, ...rest } = o
        return { ...(walk(rest) as object), ro: text }
      }
      return Object.fromEntries(Object.entries(o).map(([k, x]) => [k, walk(x)]))
    }
    return v
  }
  return walk(raw)
}

export interface DefiBubble { who: 'boss' | 'barza'; ro: string; fr: string }

/** Dialogue de défi (D1 · D2) : 3 bulles, une phrase de roumain simple chacune. */
export function defiDialogue(q: QueteFile, boss: QueteBoss, replay = false): DefiBubble[] {
  const first = replay ? boss.lines.moqueur : boss.lines.defi
  return [
    { who: 'boss', ro: first.ro, fr: gloss(first) },
    { who: 'barza', ro: q.story.defiBarza.ro, fr: gloss(q.story.defiBarza) },
    { who: 'boss', ro: q.story.defiBoss.ro, fr: gloss(q.story.defiBoss) },
  ]
}

export function cityOf(q: QueteFile, stageId: string): QueteCity | undefined {
  return q.cities.find((c) => c.stage === stageId)
}
export function superBossOf(q: QueteFile, bossId: string): QueteCity | undefined {
  return q.cities.find((c) => c.superBoss.id === bossId)
}
export function apprendreBossOf(q: QueteFile, bossId: string): QueteCity | undefined {
  return q.cities.find((c) => c.apprendreBoss.id === bossId)
}

/**
 * Une ville s'ouvre avec l'XP de l'étape ET la victoire sur le super boss de la ville précédente (VALIDÉ le 2026-12-13).
 * `beaten` : identifiants des super boss vaincus ; `reachedXp` : indice d'étape atteint par l'XP seule.
 */
export function openStageIndex(q: QueteFile, reachedXp: number, beaten: ReadonlySet<string>): number {
  let open = 0
  while (open < reachedXp && beaten.has(q.cities[open]?.superBoss.id)) open++
  return open
}

/** Souvenirs du frère trouvés : un par super boss vaincu. */
export function souvenirsFound(q: QueteFile, beaten: ReadonlySet<string>): string[] {
  return q.cities.filter((c) => beaten.has(c.superBoss.id)).map((c) => c.souvenir.id)
}

export const superBossAchievement = (id: string) => `boss:${id}`

const CEDILLA = /[şţŞŢ]/
const RO_SPACE = /\s[!?:;]/

/** Contrôle du fichier de la quête (npm run check:content et tests). */
export function validateQuete(q: QueteFile, stageIds: string[]): string[] {
  const errs: string[] = []
  if (q.cities.length !== stageIds.length) errs.push(`${q.cities.length} villes au lieu de ${stageIds.length}`)
  q.cities.forEach((c, i) => {
    if (c.stage !== stageIds[i]) errs.push(`ville ${i + 1} : ${c.stage} au lieu de ${stageIds[i]}`)
    for (const b of [c.superBoss, c.apprendreBoss]) {
      for (const k of ['defi', 'moqueur', 'touche', 'vaincu'] as const) {
        const l = b.lines[k]
        if (!l?.ro || !l?.fr) errs.push(`${b.id} : réplique ${k} manquante`)
      }
    }
  })
  const ids = q.cities.flatMap((c) => [c.superBoss.id, c.apprendreBoss.id])
  if (new Set(ids).size !== ids.length) errs.push('identifiant de boss en double')
  const ro = [q.story.defiBarza.ro, q.story.defiBoss.ro, q.story.finale.ro, ...q.cities.flatMap((c) => [c.superBoss, c.apprendreBoss].flatMap((b) => Object.values(b.lines).map((l) => l.ro)))]
  for (const t of ro) {
    if (CEDILLA.test(t)) errs.push(`cédille au lieu de la virgule : « ${t} »`)
    if (RO_SPACE.test(t)) errs.push(`espace avant la ponctuation : « ${t} »`)
  }
  return errs
}
