// Boss d'Apprendre de conjugaison par temps (quête, lot 21) : même combat que le boss des irréguliers
// (20 formes à taper, 3 erreurs au plus, une erreur = un cœur), mais sur un temps et des verbes précis.
import type { TenseId } from './conj'
import type { VerbItem } from './content-types'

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

export const CONJ_BOSS_TEMPS: ConjBossTemps[] = [
  { id: 'capra', name: 'Capra', stage: 'orhei', title: 'Capra et le présent en -ez / -esc', topic: 'présent des verbes en -ez et -esc',
    tenses: ['prezent'], keep: (v) => /(ez|esc)$/.test(present(v)),
    intro: { ro: 'Eu număr, tu cânți: hai să vedem!', fr: 'Moi je compte, toi tu chantes : voyons !' } },
  { id: 'lupul', name: 'Lupul', stage: 'soroca', title: 'Lupul et le passé composé', topic: 'passé composé',
    tenses: ['perfectCompus'], keep: () => true,
    intro: { ro: 'Ce ai făcut ieri? Spune-mi!', fr: 'Qu’as-tu fait hier ? Dis-le-moi !' } },
  { id: 'mosene', name: 'Moș Ene', stage: 'balti', title: 'Moș Ene et l’imparfait', topic: 'imparfait',
    tenses: ['imperfect'], keep: () => true,
    intro: { ro: 'Pe vremea mea, nu era ca azi…', fr: 'De mon temps, ce n’était pas comme aujourd’hui…' } },
  { id: 'praslea', name: 'Prâslea', stage: 'cahul', title: 'Prâslea et les 3 futurs', topic: 'les 3 futurs',
    tenses: ['viitor'], keep: () => true,
    intro: { ro: 'Mâine voi merge mai departe. Și tu?', fr: 'Demain j’irai plus loin. Et toi ?' } },
  { id: 'baba', name: 'Baba', stage: 'saharna', title: 'Baba et l’impératif', topic: 'impératif',
    tenses: ['imperativ'], keep: (v) => !!v.forms.imperativ,
    intro: { ro: 'Fă ce-ți spun! Hai, vino încoace!', fr: 'Fais ce que je te dis ! Allez, viens ici !' } },
]

export const CONJ_BOSS_TEMPS_BY_ID = new Map(CONJ_BOSS_TEMPS.map((b) => [b.id, b]))
