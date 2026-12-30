// Boss d'Apprendre de conjugaison par temps (quête, lot 21) : même combat que le boss des irréguliers
// (jusqu'à 20 formes à taper, écus et vies comme les autres boss, une erreur = un cœur), mais sur un temps et des verbes précis.
import type { TenseId } from './conj'
import type { VerbItem } from './content-types'
import { lazyWith, msg } from '../i18n/lazy'

export interface ConjBossTemps {
  id: string
  name: string
  stage: string
  title: string
  topic: string
  tenses: TenseId[]
  keep: (v: VerbItem) => boolean
  intro: { ro: string; fr: string }
}

const present = (v: VerbItem): string => v.forms.prezent?.[0] ?? ''

/** Un boss de temps dont le titre, le sujet et l'intro sont lus dans le catalogue à chaque accès. */
const conjBoss = (base: Omit<ConjBossTemps, 'title' | 'topic' | 'intro'>): ConjBossTemps => {
  const k = `grammaireMoteur.conjBoss.${base.id}`
  return lazyWith<typeof base, Pick<ConjBossTemps, 'title' | 'topic' | 'intro'>>(base, {
    title: () => msg(`${k}.title`),
    topic: () => msg(`${k}.topic`),
    intro: () => ({ ro: msg(`${k}.introRo`), fr: msg(`${k}.introFr`) }),
  })
}

export const CONJ_BOSS_TEMPS: ConjBossTemps[] = [
  conjBoss({ id: 'capra', name: 'Capra', stage: 'orhei',
    tenses: ['prezent'], keep: (v) => /(ez|esc)$/.test(present(v)) }),
  conjBoss({ id: 'lupul', name: 'Lupul', stage: 'soroca',
    tenses: ['perfectCompus'], keep: () => true }),
  conjBoss({ id: 'mosene', name: 'Moș Ene', stage: 'balti',
    tenses: ['imperfect'], keep: () => true }),
  conjBoss({ id: 'praslea', name: 'Prâslea', stage: 'cahul',
    tenses: ['viitor'], keep: () => true }),
  conjBoss({ id: 'baba', name: 'Baba', stage: 'saharna',
    tenses: ['imperativ'], keep: (v) => !!v.forms.imperativ }),
  // Seuls les verbes très fréquents du pack ont le plus-que-parfait (22) : le boss pioche parmi eux.
  conjBoss({ id: 'gerila', name: 'Gerilă', stage: 'ungheni',
    tenses: ['plusCaPerfect'], keep: (v) => !!v.forms.plusCaPerfect }),
]

export const CONJ_BOSS_TEMPS_BY_ID = new Map(CONJ_BOSS_TEMPS.map((b) => [b.id, b]))
