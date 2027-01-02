// Mini duel du jour (v0.35, VALIDÉ par Léo le 2026-12-17) : après le jeu bonus (gagné ou fermé), un mini boss
// défie Léo en 5 questions « relevées » sur les mots du jour. 1 faute permise, la 2e = perdu. Aucun cœur en jeu.
// Revanche illimitée (5 nouvelles questions) ; XP pendant le duel (3 par bonne réponse, +1 par réponse en combo
// dès la 3e), pleine au 1er essai, moitié à la 1re revanche, rien ensuite ; 15 lei à la victoire, une fois par jour.
// 16 mini boss (ceux d'Apprendre) dans un ordre mélangé, sans répétition avant d'avoir fait le tour.
// Logique pure, testée dans tests/duel.test.ts.
import type { CardItem } from './packs'
import { acceptedForms, buildQuestion, findCloze, sentenceTiles, shuffle, type Question, type Rng } from './quiz'
import { dayIndex } from './minijeu'
import { msg } from '../i18n/lazy'
import { BOOT_TARGET_LANG } from './langs'
import { bossNomme } from './noms-monde'

export const DUEL_QUESTIONS = 5
/** Fautes permises : la suivante fait perdre le duel. */
export const DUEL_FAULTS = 1
export const DUEL_LEI = 15
/** XP selon l'essai du jour : 1er essai, 1re revanche, puis plus rien (anti-farming). */
export const DUEL_TRY_MULT = [1, 0.5] as const

export interface MiniBoss { id: string; name: string }
/** Les 16 mini boss : les 8 boss historiques du voyage et les 8 boss d'Apprendre de la quête. */
const MINI_BOSSES_RO: MiniBoss[] = [
  { id: 'spiridus', name: 'Spiridușul' },
  { id: 'cocos', name: 'Cocoșul' },
  { id: 'zmeu', name: 'Zmeul' },
  { id: 'pacala', name: 'Păcală' },
  { id: 'tandala', name: 'Tândală' },
  { id: 'sanziana', name: 'Sânziana' },
  { id: 'dochia', name: 'Baba Dochia' },
  { id: 'baci', name: 'Baciul' },
  { id: 'ursul', name: 'Ursul' },
  { id: 'capra', name: 'Capra' },
  { id: 'lupul', name: 'Lupul' },
  { id: 'mosene', name: 'Moș Ene' },
  { id: 'praslea', name: 'Prâslea' },
  { id: 'baba', name: 'Baba' },
  { id: 'setila', name: 'Setilă' },
  { id: 'gerila', name: 'Gerilă' },
]
/** Monde britannique : les 8 boss d'Apprendre de la quête anglaise (les super boss ont leur propre trophée). */
const MINI_BOSSES_EN: MiniBoss[] = [
  { id: 'kelpie', name: 'The Kelpie' }, { id: 'afanc', name: 'The Afanc' }, { id: 'brownie', name: 'The Brownie' }, { id: 'knocker', name: 'The Knocker' },
  { id: 'selkie', name: 'The Selkie' }, { id: 'greenman', name: 'The Green Man' }, { id: 'boggart', name: 'The Boggart' }, { id: 'grendel', name: 'Grendel' },
]
/** Monde espagnol : les 8 boss d'Apprendre de la quête espagnole. */
const MINI_BOSSES_ES: MiniBoss[] = [
  { id: 'trasgu', name: 'El Trasgu' },
  { id: 'encantada', name: 'La Encantada' },
  { id: 'cuelebre', name: 'El Cuélebre' },
  { id: 'nassos', name: 'L’Home dels Nassos' },
  { id: 'serrana', name: 'La Serrana de la Vera' },
  { id: 'gamusino', name: 'El Gamusino' },
  { id: 'garoe', name: 'El Garoé' },
  { id: 'meiga', name: 'A Meiga' },
]
/** Monde allemand : les 8 boss d'Apprendre de la quête allemande. */
const MINI_BOSSES_DE: MiniBoss[] = [
  { id: 'igel', name: 'Der Igel' },
  { id: 'till', name: 'Till Eulenspiegel' },
  { id: 'heinzel', name: 'Die Heinzelmännchen' },
  { id: 'loreley', name: 'Die Loreley' },
  { id: 'mittag', name: 'Die Mittagsfrau' },
  { id: 'krapp', name: 'Der Nachtkrapp' },
  { id: 'klabauter', name: 'Der Klabautermann' },
  { id: 'butt', name: 'Der Butt' },
]
/** Monde italien : les 8 boss d'Apprendre de la quête italienne. */
const MINI_BOSSES_IT: MiniBoss[] = [
  { id: 'linchetto', name: 'Il Linchetto' },
  { id: 'salvadego', name: 'L’Homo Salvadego' },
  { id: 'mbriana', name: 'La Bella \'Mbriana' },
  { id: 'gatto', name: 'Il Gatto Mammone' },
  { id: 'giufa', name: 'Giufà' },
  { id: 'marabbecca', name: 'A Marabbecca' },
  { id: 'anguana', name: 'L’Anguana' },
  { id: 'badalisc', name: 'Il Badalisc' },
]
/** Monde russe : les 8 boss d'Apprendre de la quête russe. */
const MINI_BOSSES_RU: MiniBoss[] = [
  { id: 'leshi', name: 'Le Léchi' },
  { id: 'domovoi', name: 'Le Domovoï' },
  { id: 'kikimora', name: 'La Kikimora' },
  { id: 'morozko', name: 'Morozko' },
  { id: 'kolobok', name: 'Kolobok' },
  { id: 'liagouchka', name: 'La Princesse grenouille' },
  { id: 'emelia', name: 'Émélia' },
  { id: 'shurale', name: 'Chouralé' },
]
/** Monde polonais : les 8 boss d'Apprendre de la quête polonaise. */
export const MINI_BOSSES_PL: MiniBoss[] = [
  { id: 'klobuk', name: 'Le Kłobuk' },
  { id: 'kaczka', name: 'La Cane d’or' },
  { id: 'krasnoludek', name: 'Le Petit Nain' },
  { id: 'goplana', name: 'Goplana' },
  { id: 'flisak', name: 'Le Flotteur de bois' },
  { id: 'planetnik', name: 'Le Płanetnik' },
  { id: 'bebok', name: 'Le Bebok' },
  { id: 'licho', name: 'Le Licho' },
]
/** Monde ukrainien : les 8 boss d'Apprendre de la quête ukrainienne. */
export const MINI_BOSSES_UK: MiniBoss[] = [
  { id: 'rukavychka', name: 'La Moufle' },
  { id: 'lisovyk', name: 'Le Lisovyk' },
  { id: 'kotyhoroshko', name: 'Kotyhoroshko' },
  { id: 'mykyta', name: 'Le Renard Mykyta' },
  { id: 'kotsky', name: 'Pan Kotsky' },
  { id: 'ivasyk', name: 'Ivasyk-Telesyk' },
  { id: 'shchedryk', name: 'L’Hirondelle Shchedryk' },
  { id: 'sova', name: 'La Chouette sage' },
]
/** Monde swahili : les 8 boss d'Apprendre de la quête swahilie. */
export const MINI_BOSSES_SW: MiniBoss[] = [
  { id: 'kenge', name: 'Le Varan Kenge' },
  { id: 'kibwengo', name: 'Le Kibwengo' },
  { id: 'kima', name: 'Le Singe Kima' },
  { id: 'kobe', name: 'La Tortue Kobe' },
  { id: 'fisi', name: 'La Hyène Fisi' },
  { id: 'kinyonga', name: 'Le Caméléon Kinyonga' },
  { id: 'kanga', name: 'La Pintade Kanga' },
  { id: 'kakakuona', name: 'Le Pangolin Kakakuona' },
]
/** Monde grec : les 8 boss d'Apprendre de la quête grecque. */
export const MINI_BOSSES_EL: MiniBoss[] = [
  { id: 'karagiozis', name: 'Karagiozis' },
  { id: 'chelona', name: 'La Tortue d’Ésope' },
  { id: 'martis', name: 'Martis' },
  { id: 'koukouvagia', name: 'La Chouette' },
  { id: 'tzitzikas', name: 'La Cigale' },
  { id: 'kavouras', name: 'Le Petit Crabe' },
  { id: 'meltemi', name: 'Le Meltémi' },
  { id: 'moira', name: 'La Moira' },
]
/** Monde japonais : les 8 boss d'Apprendre de la quête japonaise. */
export const MINI_BOSSES_JA: MiniBoss[] = [
  { id: 'nurikabe', name: 'Nurikabe' },
  { id: 'chochin', name: 'Chōchin-obake' },
  { id: 'kasa', name: 'Kasa-obake' },
  { id: 'bakeneko', name: 'Bakeneko' },
  { id: 'rokurokubi', name: 'Rokurokubi' },
  { id: 'nopperabo', name: 'Nopperabō' },
  { id: 'yamabiko', name: 'Yamabiko' },
  { id: 'zashiki', name: 'Zashiki-warashi' },
]
/** Monde chinois : les 8 boss d'Apprendre de la quête chinoise. */
export const MINI_BOSSES_ZH: MiniBoss[] = [
  { id: 'yutu', name: 'Yùtù' },
  { id: 'taotie', name: 'Tāotiè' },
  { id: 'jingwei', name: 'Jīngwèi' },
  { id: 'zhulong', name: 'Zhúlóng' },
  { id: 'dapeng', name: 'Dàpéng' },
  { id: 'tiangou', name: 'Tiāngǒu' },
  { id: 'xiezhi', name: 'Xièzhì' },
  { id: 'baize', name: 'Báizé' },
]
/** Mini boss du monde actif ; le cycle du duel s'adapte à leur nombre et ignore les identifiants de l'autre monde. */
/** Monde coréen : les 8 boss d'Apprendre de la quête coréenne. */
export const MINI_BOSSES_KO: MiniBoss[] = [
  { id: 'samjok', name: 'Samjok-o' },
  { id: 'dalgyal', name: 'Dalgyal-gwisin' },
  { id: 'bulgae', name: 'Bulgae' },
  { id: 'cheonma', name: 'Cheonma' },
  { id: 'bonghwang', name: 'Bonghwang' },
  { id: 'hyeonmu', name: 'Hyeonmu' },
  { id: 'eoduksini', name: 'Eoduksini' },
  { id: 'seongju', name: 'Seongju-sin' },
]
export const MINI_BOSSES: MiniBoss[] = BOOT_TARGET_LANG === 'en' ? MINI_BOSSES_EN : BOOT_TARGET_LANG === 'es' ? MINI_BOSSES_ES : BOOT_TARGET_LANG === 'de' ? MINI_BOSSES_DE : BOOT_TARGET_LANG === 'it' ? MINI_BOSSES_IT : BOOT_TARGET_LANG === 'ru' ? MINI_BOSSES_RU.map(bossNomme) : BOOT_TARGET_LANG === 'pl' ? MINI_BOSSES_PL.map(bossNomme) : BOOT_TARGET_LANG === 'uk' ? MINI_BOSSES_UK.map(bossNomme) : BOOT_TARGET_LANG === 'sw' ? MINI_BOSSES_SW.map(bossNomme) : BOOT_TARGET_LANG === 'el' ? MINI_BOSSES_EL.map(bossNomme) : BOOT_TARGET_LANG === 'ja' ? MINI_BOSSES_JA.map(bossNomme) : BOOT_TARGET_LANG === 'zh' ? MINI_BOSSES_ZH.map(bossNomme) : BOOT_TARGET_LANG === 'ko' ? MINI_BOSSES_KO.map(bossNomme) : MINI_BOSSES_RO
export const MINI_BOSS_BY_ID = new Map(MINI_BOSSES.map((b) => [b.id, b]))

/** État gardé dans le profil. `cycle` : ordre mélangé en cours ; `pos` : prochain boss à tirer. */
export interface DuelState {
  day: string
  boss: string
  /** Duels commencés aujourd'hui (le 1er compte). */
  tries: number
  won: boolean
  cycle: string[]
  pos: number
}

/**
 * Duel du jour : le même toute la journée ; un nouveau jour tire le boss suivant du cycle.
 * Cycle épuisé : nouveau mélange, qui ne recommence jamais par le boss d'hier.
 */
export function duelToday(prev: DuelState | undefined, day: string, rng: Rng): DuelState {
  if (prev && prev.day === day) return prev
  let cycle = prev?.cycle.filter((id) => MINI_BOSS_BY_ID.has(id)) ?? []
  let pos = prev?.pos ?? 0
  if (!cycle.length || pos >= cycle.length) {
    cycle = shuffle(MINI_BOSSES.map((b) => b.id), rng)
    if (prev && cycle[0] === prev.boss) cycle = [...cycle.slice(1), cycle[0]]
    pos = 0
  }
  return { day, boss: cycle[pos], tries: 0, won: false, cycle, pos: pos + 1 }
}

/** Début d'un duel : un essai de plus (sert au barème d'XP). */
export function startTry(s: DuelState): DuelState {
  return { ...s, tries: s.tries + 1 }
}

/** XP d'une bonne réponse. `streak` : bonnes réponses d'affilée (celle-ci comprise) ; `tryIndex` : 0 = 1er essai. */
export function duelXp(streak: number, tryIndex: number): number {
  const mult = DUEL_TRY_MULT[tryIndex] ?? 0
  return Math.round((3 + Math.max(0, streak - 2)) * mult)
}

export type DuelEnd = 'gagne' | 'perdu' | undefined
export function duelEnd(answered: number, faults: number, total = DUEL_QUESTIONS): DuelEnd {
  if (faults > DUEL_FAULTS) return 'perdu'
  if (answered >= total) return 'gagne'
  return undefined
}

// ————— Apparitions sur l'accueil (VALIDÉES le 2026-12-17) —————

export type DuelApparition = 'irruption' | 'face' | 'ombre'
/** Le duel apparaît un jour en Irruption, le lendemain en Face-à-face, puis Sortie de l'ombre, et on recommence. */
export function duelApparition(day: string): DuelApparition {
  return (['irruption', 'face', 'ombre'] as const)[((dayIndex(day) % 3) + 3) % 3]
}

// ————— Questions —————

export type DuelKind = 'taper' | 'trous' | 'ordre' | 'dictee'
export interface DuelQuestion extends Question {
  duel: DuelKind
}

/** Exemple court pour la dictée : 3 à 8 mots, pas de dialogue. */
function dictation(item: CardItem): { text: string; fr: string } | undefined {
  const ex = item.examples.find((e) => !e.text.includes('—') && sentenceTiles(e.text).length >= 3 && sentenceTiles(e.text).length <= 8)
  if (ex) return ex
  return item.type === 'phrase' && sentenceTiles(item.text).length >= 3 && !/…|\.\.\./.test(item.text) ? { text: item.text, fr: item.fr } : undefined
}

function dictee(item: CardItem, key: string): DuelQuestion | undefined {
  const d = dictation(item)
  if (!d) return undefined
  return {
    key, kind: 'taper', duel: 'dictee', itemId: item.id,
    instruction: msg('divMoteur.duelDictee'), prompt: d.fr, promptLang: 'fr',
    answer: d.text, accepted: acceptedForms(d.text), speak: d.text,
  }
}

/**
 * 5 questions de production, sans QCM : FR → RO à taper, phrase à trous à taper, remise en ordre avec 2 mots en
 * trop, dictée, et une expression (ou un 2e mot) à traduire. Mots du jour d'abord, puis mots déjà vus.
 * `today` : éléments travaillés aujourd'hui ; `seen` : éléments déjà vus ; `pool` : tous (distracteurs).
 */
export function buildDuel(today: CardItem[], seen: CardItem[], pool: CardItem[], rng: Rng): DuelQuestion[] {
  const ids = new Set<string>()
  const ranked = [...shuffle(today, rng), ...shuffle(seen.filter((s) => !today.some((t) => t.id === s.id)), rng)]
    .filter((it) => (ids.has(it.id) ? false : (ids.add(it.id), true)))
  const used = new Set<string>()
  const out: DuelQuestion[] = []
  const take = (ok: (it: CardItem) => boolean, make: (it: CardItem, key: string) => DuelQuestion | undefined) => {
    for (const it of ranked) {
      if (used.has(it.id) || !ok(it)) continue
      const q = make(it, `duel-${out.length}`)
      if (q) { used.add(it.id); out.push(q); return true }
    }
    return false
  }
  const q = (kind: 'taper' | 'trous' | 'ordre', extra = 0) => (it: CardItem, key: string): DuelQuestion =>
    ({ ...buildQuestion(it, kind, pool, rng, key, { extra }), duel: kind })
  // 1. FR → RO à taper (un mot du jour)
  take((it) => it.type === 'vocab', q('taper')) || take(() => true, q('taper'))
  // 2. Phrase à trous, réponse à taper
  take((it) => !!findCloze(it), (it, key) => {
    const b = buildQuestion(it, 'trous', pool, rng, key)
    return { ...b, duel: 'trous', instruction: msg('divMoteur.duelTrous') }
  })
  // 3. Mots dans l'ordre, avec 2 mots en trop
  take((it) => it.examples.some((e) => !e.text.includes('—') && sentenceTiles(e.text).length >= 3 && sentenceTiles(e.text).length <= 9), q('ordre', 2))
  // 4. Dictée
  take(() => true, dictee)
  // 5. Une expression à traduire, sinon un autre mot
  take((it) => it.type === 'phrase' && !/…|\.\.\./.test(it.text), q('taper')) || take(() => true, q('taper'))
  // Contenu trop maigre : on complète par des mots à traduire.
  while (out.length < DUEL_QUESTIONS && take(() => true, q('taper'))) { /* rien */ }
  return out.slice(0, DUEL_QUESTIONS)
}
