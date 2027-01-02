// Voyage à travers la Moldavie (phase 4, v0.12) : étapes débloquées par l'XP totale, alliés rencontrés.
// Les textes et les seuils viennent de content/voyage/voyage.json (seuils VALIDÉS par Léo le 2026-12-09).
// Moteur pur, sans accès à la base.

import type { Localized } from './langs'

export type RoAllyId = 'bunica' | 'nanas' | 'cumatra' | 'andrei' | 'nicu' | 'lilia'
/** Alliés du monde anglais (voyage.en.json). */
export type EnAllyId = 'peggy' | 'olly' | 'rosie' | 'dev' | 'morwenna' | 'hamish'
/** Alliés du monde espagnol (voyage.es.json). */
export type EsAllyId = 'carmen' | 'paco' | 'lola' | 'jordi' | 'nerea' | 'xoan'
/** Alliés du monde allemand (voyage.de.json). */
export type DeAllyId = 'greta' | 'emre' | 'ingrid' | 'milena' | 'jochen' | 'vroni'
/** Alliés du monde italien (voyage.it.json). */
export type ItAllyId = 'tommaso' | 'elda' | 'samira' | 'gennaro' | 'efisio' | 'rosalia'
/** Alliés du monde russe (voyage.ru.json). */
export type RuAllyId = 'timofei' | 'zoia' | 'arina' | 'rinat' | 'olga' | 'aial'
/** Alliés du monde polonais (voyage.pl.json). */
export type PlAllyId = 'halina' | 'linh' | 'bogdan' | 'hania' | 'marek' | 'staszek'
/** Alliés du monde ukrainien (voyage.uk.json). */
export type UkAllyId = 'oksana' | 'taras' | 'iryna' | 'dmytro' | 'sofiia' | 'ibrahim'
/** Alliés du monde swahili (voyage.sw.json). */
export type SwAllyId = 'neema' | 'juma' | 'saidi' | 'zawadi' | 'ally' | 'amina'
/** Alliés du monde grec (voyage.el.json). */
export type ElAllyId = 'eleni' | 'stavros' | 'yannis' | 'despina' | 'manolis' | 'katerina'
/** Alliés du monde japonais (voyage.ja.json). */
export type JaAllyId = 'tanaka' | 'kenji' | 'yuki' | 'ota' | 'taka' | 'mio'
/** Alliés du monde chinois (voyage.zh.json). */
export type ZhAllyId = 'wang' | 'li' | 'lin' | 'zhou' | 'chen' | 'mei'
/** Alliés du monde coréen (voyage.ko.json). */
export type KoAllyId = 'park' | 'minjun' | 'jiwon' | 'kim' | 'sungho' | 'hyejin'
export type AllyId = KoAllyId | JaAllyId | ZhAllyId | ElAllyId | RoAllyId | EnAllyId | EsAllyId | DeAllyId | ItAllyId | RuAllyId | PlAllyId | UkAllyId | SwAllyId
export const ALLY_IDS: AllyId[] = ['andrei', 'nicu', 'lilia', 'bunica', 'cumatra', 'nanas']
export const EN_ALLY_IDS: EnAllyId[] = ['peggy', 'olly', 'rosie', 'dev', 'morwenna', 'hamish']
export const ES_ALLY_IDS: EsAllyId[] = ['carmen', 'paco', 'lola', 'jordi', 'nerea', 'xoan']
export const DE_ALLY_IDS: DeAllyId[] = ['greta', 'emre', 'ingrid', 'milena', 'jochen', 'vroni']
export const IT_ALLY_IDS: ItAllyId[] = ['tommaso', 'elda', 'samira', 'gennaro', 'efisio', 'rosalia']
export const RU_ALLY_IDS: RuAllyId[] = ['timofei', 'zoia', 'arina', 'rinat', 'olga', 'aial']
export const PL_ALLY_IDS: PlAllyId[] = ['halina', 'linh', 'bogdan', 'hania', 'marek', 'staszek']
export const UK_ALLY_IDS: UkAllyId[] = ['oksana', 'taras', 'iryna', 'dmytro', 'sofiia', 'ibrahim']
export const EL_ALLY_IDS: ElAllyId[] = ['eleni', 'stavros', 'yannis', 'despina', 'manolis', 'katerina']
export const SW_ALLY_IDS: SwAllyId[] = ['neema', 'juma', 'saidi', 'zawadi', 'ally', 'amina']
export const JA_ALLY_IDS: JaAllyId[] = ['tanaka', 'kenji', 'yuki', 'ota', 'taka', 'mio']
export const ZH_ALLY_IDS: ZhAllyId[] = ['wang', 'li', 'lin', 'zhou', 'chen', 'mei']
export const KO_ALLY_IDS: KoAllyId[] = ['park', 'minjun', 'jiwon', 'kim', 'sungho', 'hyejin']
export type IconId = 'sac' | 'carnet' | 'bol' | 'parchemin'
/** Icônes de culture du monde anglais (assets/icones/en-<nom>.svg). */
  | 'horloge' | 'bois' | 'arc' | 'peniche' | 'pont' | 'phare' | 'mur' | 'chardon'
/** Icônes de culture du monde espagnol (assets/icones/es-<nom>.svg), validées par Léo le 2026-12-27. */
  | 'es-horloge' | 'es-pont' | 'es-alhambra' | 'es-porche' | 'es-pilar' | 'es-foret' | 'es-cabane' | 'es-phare'
/** Icônes de culture du monde allemand (assets/icones/de-<nom>.svg), tirées de la maquette figée le 2026-12-23. */
  | 'de-musikanten' | 'de-ratten' | 'de-hexe' | 'de-holle' | 'de-krabat' | 'de-michel' | 'de-wolper' | 'de-watzmann'
/** Icônes de culture du monde italien (assets/icones/it-<nom>.svg), tirées de la maquette figée le 2026-12-23. */
  | 'it-arlecchino' | 'it-laurino' | 'it-befana' | 'it-pasquino' | 'it-pulcinella' | 'it-jana' | 'it-liotru' | 'it-colapesce'
/** Icônes de culture du monde russe (assets/icones/ru-<nom>.svg), tirées de la maquette figée le 2026-12-23. */
  | 'ru-kot' | 'ru-morskoy' | 'ru-yaga' | 'ru-snegurka' | 'ru-jar' | 'ru-khoziaika' | 'ru-byk' | 'ru-kochtchei'
/** Icônes de culture du monde polonais (assets/icones/pl-<nom>.svg). */
  | 'pl-smok' | 'pl-bazyliszek' | 'pl-koziolki' | 'pl-poludnica' | 'pl-stolem' | 'pl-liczyrzepa' | 'pl-skarbnik' | 'pl-twardowski'
/** Icônes de culture du monde ukrainien (assets/icones/uk-<nom>.svg). */
  | 'uk-lysagora' | 'uk-mavka' | 'uk-vovkulak' | 'uk-chuhaister' | 'uk-molfar' | 'uk-vodianyk' | 'uk-rusalka' | 'uk-zmiy'
/** Icônes de culture du monde swahili (assets/icones/sw-<nom>.svg), reprises du dessin du boss de ville. */
  | 'sw-zimwi' | 'sw-sungura' | 'sw-jini' | 'sw-nguva' | 'sw-mbuyu' | 'sw-nunda' | 'sw-joka' | 'sw-mngwa'
/** Icônes de culture du monde grec (assets/icones/el-<nom>.svg). */
  | 'el-kallikantzaros' | 'el-drakos' | 'el-neraida' | 'el-vrykolakas' | 'el-stoicheio' | 'el-lamia' | 'el-gorgona' | 'el-charos'
/** Icônes de culture du monde japonais (assets/icones/ja-<nom>.svg), reprises du dessin du boss de ville. */
  | 'ja-tanuki' | 'ja-tengu' | 'ja-kitsune' | 'ja-kodama' | 'ja-kappa' | 'ja-nue' | 'ja-kijimuna' | 'ja-ryujin'
/** Icônes de culture du monde chinois (assets/icones/zh-<nom>.svg), reprises du dessin du boss de ville. */
  | 'zh-nian' | 'zh-huli' | 'zh-pixiu' | 'zh-qilin' | 'zh-baisu' | 'zh-fenghuang' | 'zh-wukong' | 'zh-longwang'
/** Icônes de culture du monde coréen (assets/icones/ko-<nom>.svg), reprises du dessin du boss de ville. */
  | 'ko-dokkaebi' | 'ko-haetae' | 'ko-gumiho' | 'ko-jangseung' | 'ko-bulgasari' | 'ko-seolmundae' | 'ko-horangi' | 'ko-imugi'

export interface Line { ro: string; fr: string; region?: { code: string; note: Localized } }
export interface Stage {
  id: string
  name: string
  xp: number
  tagline: Localized
  intro: Localized
  allies: AllyId[]
  greeting: Line & { ally: AllyId }
  accessory?: 'sac'
  /** `route` : boss déjà jouable (sinon il arrive en v0.13). */
  boss: { id: string; name: string; topic: Localized; route?: string }
  culture: { icon: IconId; title: Localized; sub: Localized }
}
export interface Ally {
  id: AllyId
  name: string
  age: Localized
  place: Localized
  bio: Localized
  register: Localized
  grammar: Localized
  themes: Localized
  /** `gender` : voix d'homme ou de femme (2026-12-10). */
  voice: { pitch: number; rate: number; gender?: 'm' | 'f' }
  lines: Line[]
  review: { status: 'ok' | 'doute' | 'natif-requis' }
}
export interface VoyageFile { version: string; stages: Stage[]; allies: Ally[] }

/** Indice de l'étape atteinte avec `xp` (0 = Chișinău). */
export function stageIndex(stages: Pick<Stage, 'xp'>[], xp: number): number {
  let i = 0
  for (let k = 1; k < stages.length; k++) if (xp >= stages[k].xp) i = k
  return i
}

export interface JourneyProgress {
  index: number
  stage: Stage
  next?: Stage
  /** XP restante avant l'étape suivante (0 à la dernière). */
  toNext: number
  /** Avancée vers l'étape suivante, de 0 à 1 (1 à la dernière). */
  ratio: number
}

export function journeyProgress(stages: Stage[], xp: number): JourneyProgress {
  const index = stageIndex(stages, xp)
  const stage = stages[index]
  const next = stages[index + 1]
  if (!next) return { index, stage, toNext: 0, ratio: 1 }
  return { index, stage, next, toNext: next.xp - xp, ratio: (xp - stage.xp) / (next.xp - stage.xp) }
}

/** Alliés rencontrés : ceux des étapes atteintes, dans l'ordre du voyage. */
export function metAllies(stages: Stage[], index: number): AllyId[] {
  return stages.slice(0, index + 1).flatMap((s) => s.allies)
}

/** Où l'on rencontre chaque allié (indice d'étape). */
export function allyStage(stages: Stage[], id: AllyId): number {
  return stages.findIndex((s) => s.allies.includes(id))
}

const CEDILLA = /[şţŞŢ]/
// Ponctuation roumaine : pas d'espace avant « ! ? : ; » (contrairement au français).
const RO_SPACE = /\s[!?:;]/

/** Contrôle du fichier du voyage (npm run check:content et tests). */
export function validateVoyage(v: VoyageFile): string[] {
  const errs: string[] = []
  const allyIds = new Set(v.allies.map((a) => a.id))
  const expected: AllyId[] = v.allies.some((a) => (EN_ALLY_IDS as string[]).includes(a.id)) ? EN_ALLY_IDS : v.allies.some((a) => (ES_ALLY_IDS as string[]).includes(a.id)) ? ES_ALLY_IDS : v.allies.some((a) => (DE_ALLY_IDS as string[]).includes(a.id)) ? DE_ALLY_IDS : v.allies.some((a) => (IT_ALLY_IDS as string[]).includes(a.id)) ? IT_ALLY_IDS : v.allies.some((a) => (RU_ALLY_IDS as string[]).includes(a.id)) ? RU_ALLY_IDS : v.allies.some((a) => (PL_ALLY_IDS as string[]).includes(a.id)) ? PL_ALLY_IDS : v.allies.some((a) => (UK_ALLY_IDS as string[]).includes(a.id)) ? UK_ALLY_IDS : v.allies.some((a) => (SW_ALLY_IDS as string[]).includes(a.id)) ? SW_ALLY_IDS : v.allies.some((a) => (EL_ALLY_IDS as string[]).includes(a.id)) ? EL_ALLY_IDS : v.allies.some((a) => (JA_ALLY_IDS as string[]).includes(a.id)) ? JA_ALLY_IDS : v.allies.some((a) => (ZH_ALLY_IDS as string[]).includes(a.id)) ? ZH_ALLY_IDS : v.allies.some((a) => (KO_ALLY_IDS as string[]).includes(a.id)) ? KO_ALLY_IDS : ALLY_IDS
  for (const id of expected) if (!allyIds.has(id)) errs.push(`allié manquant : ${id}`)
  if (v.stages[0]?.xp !== 0) errs.push('la première étape doit être à 0 XP')
  const seen = new Set<string>()
  v.stages.forEach((s, i) => {
    if (seen.has(s.id)) errs.push(`étape ${s.id} en double`)
    seen.add(s.id)
    if (i > 0 && s.xp <= v.stages[i - 1].xp) errs.push(`étape ${s.id} : seuil non croissant`)
    for (const a of [...s.allies, s.greeting.ally]) if (!allyIds.has(a)) errs.push(`étape ${s.id} : allié inconnu ${a}`)
  })
  for (const a of allyIds) {
    const n = v.stages.filter((s) => s.allies.includes(a)).length
    if (n !== 1) errs.push(`allié ${a} : rencontré dans ${n} étape(s) au lieu d'une`)
  }
  const ro = [...v.stages.map((s) => s.greeting.ro), ...v.allies.flatMap((a) => a.lines.map((l) => l.ro))]
  for (const t of ro) {
    if (CEDILLA.test(t)) errs.push(`cédille au lieu de la virgule : « ${t} »`)
    if (RO_SPACE.test(t)) errs.push(`espace avant la ponctuation : « ${t} »`)
  }
  return errs
}
