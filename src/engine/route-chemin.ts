// « Ta route » en chemin (Sentier plié, choisi par Léo le 2026-12-18) : la liste des étapes de chaque ville,
// de haut en bas, avec leur état. Logique pure, testée dans tests/route-chemin.test.ts.
//
// Dans chaque ville : l'arrivée (faite dès que la ville est ouverte), le coffre de la ville (sauf Chișinău),
// la fiche culture (bientôt), les deux boss d'Apprendre, puis le super boss qui ouvre la ville suivante.
// À Ungheni, les retrouvailles avec le frère après le dernier super boss.
// Les règles d'ouverture ne changent pas : ville = XP de l'étape ET super boss de la précédente (openStageIndex),
// super boss = XP de la ville suivante. Les boss d'Apprendre ne bloquent rien : le chemin les propose dans l'ordre.
import { stageIndex, type Stage } from './journey'
import { tx } from './langs'
import { bossAchievement } from './boss'
import { openStageIndex, superBossAchievement, type QueteCity, type QueteFile } from './quete'
import { t } from '../i18n'

export type PathKind = 'arrivee' | 'coffre' | 'culture' | 'bossA' | 'bossB' | 'super' | 'finale'
export type PathState = 'done' | 'open' | 'locked' | 'soon'

export interface PathNode {
  kind: PathKind
  /** Identifiant stable : « <étape>:<genre> ». */
  key: string
  title: string
  sub: string
  state: PathState
  bossId?: string
  /** Écran à ouvrir (sans « #/ »). */
  route?: string
  /** XP qui ouvre le nœud (super boss). */
  thr?: number
  /** Clé du coffre de ville dans l'inventaire. */
  chestKey?: string
}

export interface PathCity {
  index: number
  stage: Stage
  city: QueteCity
  open: boolean
  nodes: PathNode[]
}

export interface PathInput {
  stages: Stage[]
  quete: QueteFile
  xp: number
  /** Identifiants des achievements obtenus. */
  achievements: ReadonlySet<string>
  /** Clés des coffres encore fermés dans l'inventaire. */
  chests: ReadonlySet<string>
  /** Écran d'un boss d'Apprendre, ou undefined s'il n'a pas encore de leçons (« bientôt »). */
  bossRoute: (id: string) => string | undefined
}

export interface PathModel {
  cities: PathCity[]
  /** Ville ouverte la plus loin. */
  openIndex: number
  /** Le nœud « À toi ! » : le premier ouvert pas encore fait de la ville ouverte, sinon ce qui manque (le super boss). */
  current?: string
  souvenirs: number
}

export function buildPath(i: PathInput): PathModel {
  const { stages, quete, xp, achievements: ach, chests } = i
  const beaten = new Set(quete.cities.map((c) => c.superBoss.id).filter((id) => ach.has(superBossAchievement(id))))
  const reached = stageIndex(stages, xp)
  const openIndex = openStageIndex(quete, reached, beaten)
  const last = stages.length - 1

  const cities: PathCity[] = stages.map((stage, k) => {
    const city = quete.cities.find((c) => c.stage === stage.id)!
    const open = k <= openIndex
    const next = stages[k + 1]
    const lock = (s: PathState): PathState => (open ? s : 'locked')
    const boss = (kind: 'bossA' | 'bossB', id: string, name: string, topic: string): PathNode => {
      const route = i.bossRoute(id)
      const state: PathState = ach.has(bossAchievement(id)) ? 'done' : route ? 'open' : 'soon'
      return { kind, key: `${stage.id}:${kind}`, title: name, sub: t('voyageMoteur.bossApprendre', { sujet: topic }), state: lock(state), bossId: id, route }
    }
    const nodes: PathNode[] = [
      { kind: 'arrivee', key: `${stage.id}:arrivee`, title: t('voyageMoteur.arrivee', { ville: stage.name }), sub: tx(stage.tagline), state: lock('done'), route: `accueil/etape/${stage.id}` },
    ]
    if (k > 0) {
      const chestKey = `etape:${stage.id}`
      const state: PathState = chests.has(chestKey) ? 'open' : ach.has(`etape:${stage.id}`) ? 'done' : 'locked'
      nodes.push({ kind: 'coffre', key: `${stage.id}:coffre`, title: t('voyageMoteur.coffre', { ville: stage.name }), sub: t('voyageMoteur.coffreSub'), state: lock(state), chestKey, route: `profil/coffre/${encodeURIComponent(chestKey)}` })
    }
    nodes.push({ kind: 'culture', key: `${stage.id}:culture`, title: tx(stage.culture.title), sub: t('voyageMoteur.ficheCulture', { sujet: tx(stage.culture.sub) }), state: lock('soon') })
    nodes.push(boss('bossA', stage.boss.id, stage.boss.name, tx(stage.boss.topic)))
    // Monde sans boss de grammaire jouable : le boss d'étape EST celui d'Apprendre (pas de doublon).
    if (city.apprendreBoss.id !== stage.boss.id) nodes.push(boss('bossB', city.apprendreBoss.id, city.apprendreBoss.name, tx(city.apprendreBoss.topic).replace(/^[^·]*·\s*/, '')))
    const sb = city.superBoss
    const sbState: PathState = beaten.has(sb.id) ? 'done' : k === last || reached > k ? 'open' : 'locked'
    nodes.push({ kind: 'super', key: `${stage.id}:super`, title: sb.name, sub: t('voyageMoteur.superBoss', { lieu: tx(sb.place) }), state: lock(sbState), bossId: sb.id, route: `accueil/superboss/${sb.id}`, thr: next?.xp })
    if (k === last) nodes.push({ kind: 'finale', key: `${stage.id}:finale`, title: t('voyageMoteur.retrouvailles'), sub: t('voyageMoteur.freretAttend', { frere: quete.story.brother }), state: beaten.has(sb.id) ? 'open' : 'locked' })
    return { index: k, stage, city, open, nodes }
  })

  const here = cities[openIndex]
  const cur = here.nodes.find((n) => n.state === 'open' && n.kind !== 'arrivee') ?? here.nodes.find((n) => n.state === 'locked')
  return { cities, openIndex, current: cur?.key, souvenirs: beaten.size }
}

/** XP qui manque pour défier le super boss de la ville (0 s'il est ouvert). */
export function xpMissing(n: PathNode, xp: number): number {
  return n.thr ? Math.max(0, n.thr - xp) : 0
}
