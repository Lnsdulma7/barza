// Suggestions après la session du jour (v0.45, choix de Léo le 2026-12-18) : une page « défi d'allié » par catégorie
// (grammaire, conjugaison, quiz, oral), d'après les faiblesses des 7 derniers jours. 3 pages par jour au plus, une par catégorie,
// « Plus tard » arrête les suggestions pour la journée. Logique pure, testée dans tests/suggestions.test.ts.
import { lazyFields, msg } from '../i18n/lazy'
import { BOOT_TARGET_LANG } from './langs'
import type { AllyId } from './journey'
import { nomAllie } from './noms-monde'
export type SugCat = 'gram' | 'conj' | 'quiz' | 'oral'
export const SUG_MAX = 3
export const WINDOW_DAYS = 7
/** Seuils de déclenchement (choisis par Léo) : erreurs d'une même leçon, ratés d'un même temps, mots d'un même thème, fautes à l'oral, jours de silence. */
export const SEUIL = { gram: 3, conj: 3, quiz: 5, oral: 3, silence: 4 } as const

export interface AttemptLite { itemId: string; exercise: string; correct: boolean; at: Date }
const DAY = 86_400_000
const since = (now: Date) => new Date(now.getTime() - WINDOW_DAYS * DAY)

export interface Signal { cat: SugCat; why: string; /** Plus grand = plus urgent. */ score: number; arg?: string; ids?: string[]; label?: string }

/** Leçon de grammaire où l'on a le plus raté cette semaine (3 erreurs au moins). `misses` : ratés par leçon (grammar.recentMisses). */
export function gramSignal(misses: Map<string, number>, titleOf: (id: string) => string | undefined): Signal | undefined {
  let best: [string, number] | undefined
  for (const [id, n] of misses) if (n >= SEUIL.gram && (!best || n > best[1])) best = [id, n]
  if (!best) return undefined
  const t = titleOf(best[0]) ?? msg('rappelsMoteur.laGrammaire')
  return { cat: 'gram', arg: best[0], label: t, score: best[1], why: msg('rappelsMoteur.whyGram', { n: best[1], titre: t }) }
}

/** Temps de conjugaison le plus raté cette semaine (3 ratés au moins). Les tentatives s'appellent `conj-<mode>:<temps>`. */
export function conjSignal(attempts: AttemptLite[], now: Date, labelOf: (tense: string) => string | undefined): Signal | undefined {
  const from = since(now)
  const by = new Map<string, { miss: number; total: number }>()
  for (const a of attempts) {
    if (a.at < from || !a.exercise.startsWith('conj-')) continue
    const t = a.exercise.slice(a.exercise.indexOf(':') + 1)
    if (!t) continue
    const e = by.get(t) ?? { miss: 0, total: 0 }
    e.total++
    if (!a.correct) e.miss++
    by.set(t, e)
  }
  let best: [string, { miss: number; total: number }] | undefined
  for (const e of by) if (e[1].miss >= SEUIL.conj && (!best || e[1].miss > best[1].miss)) best = e
  if (!best) return undefined
  const l = labelOf(best[0]) ?? best[0]
  return { cat: 'conj', arg: best[0], label: l, score: best[1].miss, why: msg('rappelsMoteur.whyConj', { miss: best[1].miss, total: best[1].total, temps: l.toLowerCase() }) }
}

export interface VocabLite { id: string; themes: string[] }
/** Thème dont 5 mots au moins sont ratés (cette semaine) ou en retard de révision. */
export function quizSignal(vocab: VocabLite[], attempts: AttemptLite[], dueIds: Set<string>, now: Date, labelOf: (theme: string) => string): Signal | undefined {
  const from = since(now)
  const weak = new Set<string>(dueIds)
  for (const a of attempts) if (!a.correct && a.at >= from && a.itemId.startsWith('voc.')) weak.add(a.itemId)
  const by = new Map<string, string[]>()
  for (const v of vocab) if (weak.has(v.id)) for (const t of v.themes) by.set(t, [...(by.get(t) ?? []), v.id])
  let best: [string, string[]] | undefined
  for (const e of by) if (e[1].length >= SEUIL.quiz && (!best || e[1].length > best[1].length)) best = e
  if (!best) return undefined
  const l = labelOf(best[0])
  return { cat: 'quiz', arg: best[0], label: l, ids: best[1], score: best[1].length, why: msg('rappelsMoteur.whyQuiz', { n: best[1].length, theme: l }) }
}

export interface RecLite { at: Date; ms?: number }
/** Oral : pas de répétition à voix haute depuis 4 jours (alors qu'on en a déjà fait). */
export function oralSignal(recordings: RecLite[], now: Date): Signal | undefined {
  if (!recordings.length) return undefined
  const last = Math.max(...recordings.map((r) => r.at.getTime()))
  const jours = Math.floor((now.getTime() - last) / DAY)
  if (jours < SEUIL.silence) return undefined
  return { cat: 'oral', score: jours, why: msg('rappelsMoteur.whyOral', { n: jours }) }
}

// ———— Mémoire du jour : 3 pages au plus, pas deux fois la même catégorie, « Plus tard » arrête la journée ————
export interface SugMemory { day: string; shown: SugCat[]; stopped: boolean }
export const freshSug = (day: string): SugMemory => ({ day, shown: [], stopped: false })

/** Prochaine suggestion à montrer, ou rien. Priorité aux signaux les plus forts, dans l'ordre de leur score. */
export function nextSuggestion(signals: Signal[], memory: SugMemory | undefined, day: string): { signal?: Signal; memory: SugMemory; /** Pages encore possibles aujourd'hui (celle-ci comprise). */ left: number } {
  const m = memory && memory.day === day ? memory : freshSug(day)
  if (m.stopped || m.shown.length >= SUG_MAX) return { memory: m, left: 0 }
  const rest = signals.filter((s) => !m.shown.includes(s.cat)).sort((a, b) => b.score - a.score)
  if (!rest.length) return { memory: m, left: 0 }
  const signal = rest[0]
  return { signal, memory: { ...m, shown: [...m.shown, signal.cat] }, left: Math.min(rest.length, SUG_MAX - m.shown.length) }
}

/** Un défi d'allié : l'allié, son nom et ses couleurs restent ici ; la catégorie, la réplique et le bouton sont lus dans le catalogue. */
function defi<K extends SugCat>(cle: K, base: { ally: AllyId; name: string; couleur: [string, string] }) {
  return lazyFields(base, { cat: () => msg(`rappelsMoteur.defi.${cle}.cat`), ro: () => msg(`rappelsMoteur.defi.${cle}.ro`), fr: () => msg(`rappelsMoteur.defi.${cle}.fr`), cta: () => msg(`rappelsMoteur.defi.${cle}.cta`) }) as typeof base & { cat: string; ro: string; fr: string; cta: string }
}

/** Les défis des 4 alliés (choisis par Léo : P3 « Défi d'allié »). */
export const DEFI_RO: Record<SugCat, { ally: AllyId; name: string; cat: string; ro: string; fr: string; cta: string; couleur: [string, string] }> = {
  gram: defi('gram', { ally: 'bunica', name: 'Bunica', couleur: ['#3f5fa8', '#5d7cc4'] }),
  conj: defi('conj', { ally: 'nicu', name: 'Nea Nicu', couleur: ['#c8433d', '#dc6a5c'] }),
  quiz: defi('quiz', { ally: 'cumatra', name: 'Tania', couleur: ['#b8701a', '#d9892c'] }),
  oral: defi('oral', { ally: 'lilia', name: 'Lilia', couleur: ['#4f7f8a', '#6a9aa4'] }),
}

const COULEURS: Record<SugCat, [string, string]> = { gram: ['#3f5fa8', '#5d7cc4'], conj: ['#c8433d', '#dc6a5c'], quiz: ['#b8701a', '#d9892c'], oral: ['#4f7f8a', '#6a9aa4'] }

/** Défis du monde anglais : les alliés du voyage anglais, leurs répliques en anglais (le reste vient du catalogue). */
const EN_LINES: Record<SugCat, { ally: AllyId; name: string; ro: string }> = {
  gram: { ally: 'peggy', name: 'Nan Peggy', ro: 'Love, whose coat is this?' },
  conj: { ally: 'dev', name: 'Dev', ro: 'What were you doing yesterday at this time?' },
  quiz: { ally: 'olly', name: 'Olly', ro: 'Come on, ten questions, quick!' },
  oral: { ally: 'rosie', name: 'Rosie', ro: 'Listen carefully and say it out loud!' },
}
export const DEFI_EN = Object.fromEntries(
  (Object.keys(EN_LINES) as SugCat[]).map((k) => [
    k,
    lazyFields(
      { ally: EN_LINES[k].ally, name: EN_LINES[k].name, ro: EN_LINES[k].ro, couleur: COULEURS[k] },
      { fr: () => msg(`rappelsMoteur.defi.${k}.fr`), cat: () => msg(`rappelsMoteur.defi.${k}.cat`), cta: () => msg(`rappelsMoteur.defi.${k}.cta`) },
    ),
  ]),
) as typeof DEFI_RO

/** Défis du monde espagnol : les alliés du voyage espagnol. */
const ES_LINES: Record<SugCat, { ally: AllyId; name: string; ro: string }> = {
  gram: { ally: 'carmen', name: 'Carmen', ro: '¿De quién es este abrigo, hijo?' },
  conj: { ally: 'paco', name: 'Paco', ro: '¿Qué hacías ayer a esta hora?' },
  quiz: { ally: 'lola', name: 'Lola', ro: '¡Venga, diez preguntas, rápido!' },
  oral: { ally: 'nerea', name: 'Nerea', ro: '¡Escucha bien y repite en voz alta!' },
}
export const DEFI_ES = Object.fromEntries(
  (Object.keys(ES_LINES) as SugCat[]).map((k) => [
    k,
    lazyFields(
      { ally: ES_LINES[k].ally, name: ES_LINES[k].name, ro: ES_LINES[k].ro, couleur: COULEURS[k] },
      { fr: () => msg(`rappelsMoteur.defi.${k}.fr`), cat: () => msg(`rappelsMoteur.defi.${k}.cat`), cta: () => msg(`rappelsMoteur.defi.${k}.cta`) },
    ),
  ]),
) as typeof DEFI_RO

/** Défis du monde allemand : les alliés du voyage allemand. */
const DE_LINES: Record<SugCat, { ally: AllyId; name: string; ro: string }> = {
  gram: { ally: 'greta', name: 'Greta', ro: 'Mein Junge, wessen Mantel ist das?' },
  conj: { ally: 'emre', name: 'Emre', ro: 'Was hast du gestern um diese Zeit gemacht?' },
  quiz: { ally: 'jochen', name: 'Jochen', ro: 'Los, zehn Fragen, schnell!' },
  oral: { ally: 'ingrid', name: 'Ingrid', ro: 'Hör gut zu und sprich laut nach!' },
}
export const DEFI_DE = Object.fromEntries(
  (Object.keys(DE_LINES) as SugCat[]).map((k) => [
    k,
    lazyFields(
      { ally: DE_LINES[k].ally, name: DE_LINES[k].name, ro: DE_LINES[k].ro, couleur: COULEURS[k] },
      { fr: () => msg(`rappelsMoteur.defi.${k}.fr`), cat: () => msg(`rappelsMoteur.defi.${k}.cat`), cta: () => msg(`rappelsMoteur.defi.${k}.cta`) },
    ),
  ]),
) as typeof DEFI_RO

/** Défis du monde italien : les alliés du voyage italien. */
const IT_LINES: Record<SugCat, { ally: AllyId; name: string; ro: string }> = {
  gram: { ally: 'tommaso', name: 'Tommaso', ro: 'Di chi è questo cappotto, ragazzo?' },
  conj: { ally: 'elda', name: 'Elda', ro: "Che cosa facevi ieri a quest'ora?" },
  quiz: { ally: 'gennaro', name: 'Gennaro', ro: 'Forza, dieci domande, presto!' },
  oral: { ally: 'samira', name: 'Samira', ro: 'Ascolta bene e ripeti ad alta voce!' },
}
export const DEFI_IT = Object.fromEntries(
  (Object.keys(IT_LINES) as SugCat[]).map((k) => [
    k,
    lazyFields(
      { ally: IT_LINES[k].ally, name: IT_LINES[k].name, ro: IT_LINES[k].ro, couleur: COULEURS[k] },
      { fr: () => msg(`rappelsMoteur.defi.${k}.fr`), cat: () => msg(`rappelsMoteur.defi.${k}.cat`), cta: () => msg(`rappelsMoteur.defi.${k}.cta`) },
    ),
  ]),
) as typeof DEFI_RO

/** Défis du monde russe : les alliés du voyage russe. */
const RU_LINES: Record<SugCat, { ally: AllyId; name: string; ro: string }> = {
  gram: { ally: 'timofei', name: 'Timofeï', ro: 'Дружок, чей это тулуп?' },
  conj: { ally: 'zoia', name: 'Zoïa', ro: 'Что ты делал вчера в это время?' },
  quiz: { ally: 'rinat', name: 'Rinat', ro: 'Давай, десять вопросов, быстро!' },
  oral: { ally: 'arina', name: 'Arina', ro: 'Слушай внимательно и повторяй вслух!' },
}
export const DEFI_RU = Object.fromEntries(
  (Object.keys(RU_LINES) as SugCat[]).map((k) => [
    k,
    lazyFields(
      { ally: RU_LINES[k].ally, ro: RU_LINES[k].ro, couleur: COULEURS[k] },
      { name: () => nomAllie(RU_LINES[k].ally, RU_LINES[k].name), fr: () => msg(`rappelsMoteur.defi.${k}.fr`), cat: () => msg(`rappelsMoteur.defi.${k}.cat`), cta: () => msg(`rappelsMoteur.defi.${k}.cta`) },
    ),
  ]),
) as typeof DEFI_RO

/** Défis du monde polonais : les alliés du voyage polonais (`fr` : clé de la traduction). */
const PL_LINES: Record<SugCat, { ally: AllyId; name: string; ro: string; fr: string }> = {
  gram: { ally: 'bogdan', name: 'Bogdan', ro: 'Zagadka: mój, moja czy moje?', fr: 'rappelsMoteur.defi.devinettePl' },
  conj: { ally: 'halina', name: 'Halina', ro: 'Co robisz dziś po południu?', fr: 'rappelsMoteur.defi.apresMidiPl' },
  quiz: { ally: 'linh', name: 'Linh', ro: 'Dziesięć pytań, szybko!', fr: 'rappelsMoteur.defi.quiz.fr' },
  oral: { ally: 'hania', name: 'Hania', ro: 'Słuchaj uważnie i powtarzaj na głos!', fr: 'rappelsMoteur.defi.oral.fr' },
}
export const DEFI_PL = Object.fromEntries(
  (Object.keys(PL_LINES) as SugCat[]).map((k) => [
    k,
    lazyFields(
      { ally: PL_LINES[k].ally, name: PL_LINES[k].name, ro: PL_LINES[k].ro, couleur: COULEURS[k] },
      { fr: () => msg(PL_LINES[k].fr), cat: () => msg(`rappelsMoteur.defi.${k}.cat`), cta: () => msg(`rappelsMoteur.defi.${k}.cta`) },
    ),
  ]),
) as typeof DEFI_RO

/** Défis du monde ukrainien : les alliés du voyage ukrainien. */
const UK_LINES: Record<SugCat, { ally: AllyId; name: string; ro: string; fr: string }> = {
  gram: { ally: 'iryna', name: 'Iryna', ro: 'Загадка: мій, моя чи моє?', fr: 'Devinette : мій, моя ou моє ?' },
  conj: { ally: 'oksana', name: 'Oksana', ro: 'Що ти робиш сьогодні по обіді?', fr: 'Que fais-tu cet après-midi ?' },
  quiz: { ally: 'sofiia', name: 'Sofiia', ro: 'Десять запитань, швидко!', fr: 'Dix questions, vite !' },
  oral: { ally: 'dmytro', name: 'Dmytro', ro: 'Слухай уважно і повторюй уголос!', fr: 'Écoute bien et répète à voix haute !' },
}
export const DEFI_UK = Object.fromEntries(
  (Object.keys(UK_LINES) as SugCat[]).map((k) => [
    k,
    lazyFields(
      { ally: UK_LINES[k].ally, name: UK_LINES[k].name, ro: UK_LINES[k].ro, fr: UK_LINES[k].fr, couleur: COULEURS[k] },
      { cat: () => msg(`rappelsMoteur.defi.${k}.cat`), cta: () => msg(`rappelsMoteur.defi.${k}.cta`) },
    ),
  ]),
) as typeof DEFI_RO

/** Défis du monde swahili : les alliés du voyage swahili. */
const SW_LINES: Record<SugCat, { ally: AllyId; name: string; ro: string; fr: string }> = {
  gram: { ally: 'zawadi', name: 'Bi Zawadi', ro: 'Kitendawili: huyu, hii au hiki?', fr: 'Devinette : huyu, hii ou hiki ?' },
  conj: { ally: 'neema', name: 'Mama Neema', ro: 'Unafanya nini alasiri hii?', fr: 'Que fais-tu cet après-midi ?' },
  quiz: { ally: 'juma', name: 'Juma', ro: 'Maswali kumi, haraka!', fr: 'Dix questions, vite !' },
  oral: { ally: 'amina', name: 'Amina', ro: 'Sikiliza vizuri na rudia kwa sauti!', fr: 'Écoute bien et répète à voix haute !' },
}
export const DEFI_SW = Object.fromEntries(
  (Object.keys(SW_LINES) as SugCat[]).map((k) => [
    k,
    lazyFields(
      { ally: SW_LINES[k].ally, name: SW_LINES[k].name, ro: SW_LINES[k].ro, fr: SW_LINES[k].fr, couleur: COULEURS[k] },
      { cat: () => msg(`rappelsMoteur.defi.${k}.cat`), cta: () => msg(`rappelsMoteur.defi.${k}.cta`) },
    ),
  ]),
) as typeof DEFI_RO

/** Défis du monde grec : les alliés du voyage grec. */
const EL_LINES: Record<SugCat, { ally: AllyId; name: string; ro: string; fr: string }> = {
  gram: { ally: 'despina', name: 'Despina', ro: 'Αίνιγμα: ο, η ή το;', fr: 'Devinette : ο, η ou το ?' },
  conj: { ally: 'eleni', name: 'Eleni', ro: 'Τι κάνεις σήμερα το απόγευμα;', fr: 'Que fais-tu cet après-midi ?' },
  quiz: { ally: 'katerina', name: 'Katerina', ro: 'Δέκα ερωτήσεις, γρήγορα!', fr: 'Dix questions, vite !' },
  oral: { ally: 'manolis', name: 'Manolis', ro: 'Άκου προσεκτικά και επανάλαβε δυνατά!', fr: 'Écoute bien et répète à voix haute !' },
}
export const DEFI_EL = Object.fromEntries(
  (Object.keys(EL_LINES) as SugCat[]).map((k) => [
    k,
    lazyFields(
      { ally: EL_LINES[k].ally, name: EL_LINES[k].name, ro: EL_LINES[k].ro, fr: EL_LINES[k].fr, couleur: COULEURS[k] },
      { cat: () => msg(`rappelsMoteur.defi.${k}.cat`), cta: () => msg(`rappelsMoteur.defi.${k}.cta`) },
    ),
  ]),
) as typeof DEFI_RO

/** Défis du monde japonais : les alliés du voyage japonais. */
const JA_LINES: Record<SugCat, { ally: AllyId; name: string; ro: string; fr: string }> = {
  gram: { ally: 'ota', name: 'Ōta-jiisan', ro: 'なぞなぞだよ。「は」かな、「が」かな？', fr: 'Une devinette : は ou が ?' },
  conj: { ally: 'tanaka', name: 'Tanaka-san', ro: 'きょうの ごごは なにを しますか？', fr: 'Que fais-tu cet après-midi ?' },
  quiz: { ally: 'taka', name: 'Taka', ro: 'しつもんは じゅっこ。はやく、はやく！', fr: 'Dix questions. Vite, vite !' },
  oral: { ally: 'mio', name: 'Mio', ro: 'よく きいて、こえに だして みよう！', fr: 'Écoute bien et dis-le à voix haute !' },
}
export const DEFI_JA = Object.fromEntries(
  (Object.keys(JA_LINES) as SugCat[]).map((k) => [
    k,
    lazyFields(
      { ally: JA_LINES[k].ally, name: JA_LINES[k].name, ro: JA_LINES[k].ro, fr: JA_LINES[k].fr, couleur: COULEURS[k] },
      { cat: () => msg(`rappelsMoteur.defi.${k}.cat`), cta: () => msg(`rappelsMoteur.defi.${k}.cta`) },
    ),
  ]),
) as typeof DEFI_RO

/** Défis du monde chinois : les alliés du voyage chinois (noms en pinyin). */
const ZH_LINES: Record<SugCat, { ally: AllyId; name: string; ro: string; fr: string }> = {
  gram: { ally: 'zhou', name: 'Lǎo Zhōu', ro: '猜个谜：用“了”还是“过”？', fr: 'Une devinette : 了 ou 过 ?' },
  conj: { ally: 'wang', name: 'Wáng āyí', ro: '你今天下午做什么？', fr: 'Que fais-tu cet après-midi ?' },
  quiz: { ally: 'chen', name: 'Xiǎo Chén', ro: '十个问题，快点儿！', fr: 'Dix questions. Vite, vite !' },
  oral: { ally: 'mei', name: 'Méi', ro: '仔细听，然后大声说出来！', fr: 'Écoute bien et dis-le à voix haute !' },
}
export const DEFI_ZH = Object.fromEntries(
  (Object.keys(ZH_LINES) as SugCat[]).map((k) => [
    k,
    lazyFields(
      { ally: ZH_LINES[k].ally, name: ZH_LINES[k].name, ro: ZH_LINES[k].ro, fr: ZH_LINES[k].fr, couleur: COULEURS[k] },
      { cat: () => msg(`rappelsMoteur.defi.${k}.cat`), cta: () => msg(`rappelsMoteur.defi.${k}.cta`) },
    ),
  ]),
) as typeof DEFI_RO

/** Défis du monde coréen : les alliés du voyage coréen. */
const KO_LINES: Record<SugCat, { ally: AllyId; name: string; ro: string; fr: string }> = {
  gram: { ally: 'kim', name: 'Kim-harabeoji', ro: '수수께끼예요. “은”일까요, “이”일까요?', fr: 'Une devinette : 은 ou 이 ?' },
  conj: { ally: 'park', name: 'Park-ajumma', ro: '오늘 오후에 뭐 해요?', fr: 'Que fais-tu cet après-midi ?' },
  quiz: { ally: 'sungho', name: 'Sung-ho', ro: '질문은 열 개예요. 빨리, 빨리!', fr: 'Dix questions. Vite, vite !' },
  oral: { ally: 'hyejin', name: 'Hye-jin', ro: '잘 듣고 큰 소리로 말해 봐요!', fr: 'Écoute bien et dis-le à voix haute !' },
}
export const DEFI_KO = Object.fromEntries(
  (Object.keys(KO_LINES) as SugCat[]).map((k) => [
    k,
    lazyFields(
      { ally: KO_LINES[k].ally, name: KO_LINES[k].name, ro: KO_LINES[k].ro, fr: KO_LINES[k].fr, couleur: COULEURS[k] },
      { cat: () => msg(`rappelsMoteur.defi.${k}.cat`), cta: () => msg(`rappelsMoteur.defi.${k}.cta`) },
    ),
  ]),
) as typeof DEFI_RO

/** Défis du monde actif (roumain, anglais, espagnol, allemand, italien, russe, polonais, ukrainien, swahili, grec, japonais, chinois ou coréen). */
export const DEFI = BOOT_TARGET_LANG === 'en' ? DEFI_EN : BOOT_TARGET_LANG === 'es' ? DEFI_ES : BOOT_TARGET_LANG === 'de' ? DEFI_DE : BOOT_TARGET_LANG === 'it' ? DEFI_IT : BOOT_TARGET_LANG === 'ru' ? DEFI_RU : BOOT_TARGET_LANG === 'pl' ? DEFI_PL : BOOT_TARGET_LANG === 'uk' ? DEFI_UK : BOOT_TARGET_LANG === 'sw' ? DEFI_SW : BOOT_TARGET_LANG === 'el' ? DEFI_EL : BOOT_TARGET_LANG === 'ja' ? DEFI_JA : BOOT_TARGET_LANG === 'zh' ? DEFI_ZH : BOOT_TARGET_LANG === 'ko' ? DEFI_KO : DEFI_RO
