// Journal d'écriture (Storklang v8) : logique pure de la correction « avec l'IA », sans écran ni réseau.
// La correction est SIMULÉE : quelques règles sur des fautes courantes en roumain. Le vrai serveur d'IA viendra
// remplacer `correctText` (voir journal-ai.ts) ; le format `JournalCorrection` restera le même.

/** Un morceau du texte : tel quel, ou corrigé (`from` = ce que l'apprenant avait écrit, `text` = la forme juste). */
export interface JournalPart { text: string; from?: string }
/** Une forme à retenir, avec sa traduction. */
export interface JournalKeep { text: string; fr: string }
export interface JournalCorrection {
  parts: JournalPart[]
  keep: JournalKeep[]
}
/** Verdict global, qui choisit la phrase de Bunica. */
export type JournalVerdict = 'perfect' | 'presque' | 'bien'

/** Corrections permises par jour avec l'IA. À valider avec l'offre Plus. */
export const DAILY_JOURNAL_CORRECTIONS = 3
export const JOURNAL_MAX_CHARS = 1500
/** Nombre de sujets du jour (catalogue `journal.sujets.s0` à `s5`). */
export const JOURNAL_TOPICS = 6

export interface JournalUsage { day: string; n: number }
export const journalLeft = (u: JournalUsage | undefined, day: string): number =>
  Math.max(0, DAILY_JOURNAL_CORRECTIONS - (u && u.day === day ? u.n : 0))
export const addJournalUse = (u: JournalUsage | undefined, day: string): JournalUsage => ({ day, n: (u && u.day === day ? u.n : 0) + 1 })

/** Sujet du jour : un tour dans la liste, jour après jour. */
export function topicOf(day: Date): string {
  const n = Math.floor(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 86_400_000)
  return `s${n % JOURNAL_TOPICS}`
}

export const countSentences = (text: string): number => text.split(/[.!?…]+/).filter((s) => s.trim()).length

export function verdictOf(c: JournalCorrection): JournalVerdict {
  const n = c.parts.filter((p) => p.from !== undefined).length
  return n === 0 ? 'perfect' : n <= 2 ? 'presque' : 'bien'
}

// ————— Règles de la correction simulée —————
interface Rule {
  re: RegExp
  /** Le groupe à corriger : 0 = toute la correspondance. */
  group?: number
  fix: (m: RegExpExecArray) => string
  keep?: (m: RegExpExecArray) => JournalKeep
}

const DIACRITICS: Record<string, [string, string]> = {
  si: ['și', 'et'], piata: ['piață', 'marché'], acasa: ['acasă', 'à la maison'],
  tara: ['țară', 'pays'], mancare: ['mâncare', 'nourriture'], buna: ['bună', 'bonne'],
}
const CEDILLA_FIX: Record<string, string> = { ş: 'ș', ţ: 'ț', Ş: 'Ș', Ţ: 'Ț' }
/** « J'ai faim, soif, froid » se disent avec « mi-e » (le datif), pas avec « avoir ». */
const FEEL: Record<string, string> = { foame: 'j’ai faim', sete: 'j’ai soif', frig: 'j’ai froid' }

const RULES: Rule[] = [
  { re: /\bmergut\b/gi, fix: () => 'mers', keep: () => ({ text: 'am mers', fr: 'je suis allé' }) },
  { re: /\b(două|trei|patru|cinci|șase|șapte|opt|nouă|zece) (kilogram|litru)\b/gi, group: 2, fix: (m) => (m[2].toLowerCase() === 'litru' ? `${m[2].slice(0, -1)}i` : `${m[2]}e`),
    keep: (m) => (m[2].toLowerCase() === 'litru' ? { text: 'litri', fr: 'litres' } : { text: 'kilograme', fr: 'kilos' }) },
  { re: /\bam (foame|sete|frig)\b/gi, fix: (m) => `mi-e ${m[1].toLowerCase()}`, keep: (m) => ({ text: `mi-e ${m[1].toLowerCase()}`, fr: FEEL[m[1].toLowerCase()] }) },
  { re: /\bmult frumos\b/gi, fix: () => 'foarte frumos', keep: () => ({ text: 'foarte frumos', fr: 'très beau' }) },
  { re: /\b(?:si|piata|acasa|tara|mancare|buna)\b/gi, fix: (m) => DIACRITICS[m[0].toLowerCase()][0], keep: (m) => ({ text: DIACRITICS[m[0].toLowerCase()][0], fr: DIACRITICS[m[0].toLowerCase()][1] }) },
  { re: /[\p{L}]*[şţŞŢ][\p{L}]*/gu, fix: (m) => m[0].replace(/[şţŞŢ]/g, (c) => CEDILLA_FIX[c]) },
]

/** Une phrase qui commençait par une majuscule la garde. */
const keepCapital = (was: string, now: string): string => (was[0] !== was[0].toLowerCase() && now ? now[0].toUpperCase() + now.slice(1) : now)

interface Hit { start: number; end: number; to: string; keep?: JournalKeep }

/** Corrige un texte avec les règles simulées : repère les fautes, rend le texte découpé et les formes à retenir. */
export function correctText(text: string): JournalCorrection {
  const hits: Hit[] = []
  for (const rule of RULES) {
    for (const m of text.matchAll(new RegExp(rule.re.source, rule.re.flags))) {
      const whole = m as RegExpExecArray
      const g = rule.group ?? 0
      const start = whole.index + (g === 0 ? 0 : whole[0].indexOf(whole[g]))
      const to = keepCapital(whole[g], rule.fix(whole))
      if (to === whole[g]) continue
      hits.push({ start, end: start + whole[g].length, to, keep: rule.keep?.(whole) })
    }
  }
  hits.sort((a, b) => a.start - b.start)
  const parts: JournalPart[] = []
  const keep: JournalKeep[] = []
  let at = 0
  for (const h of hits) {
    if (h.start < at) continue // deux règles sur le même mot : la première gagne
    if (h.start > at) parts.push({ text: text.slice(at, h.start) })
    parts.push({ text: h.to, from: text.slice(h.start, h.end) })
    if (h.keep && !keep.some((k) => k.text === h.keep!.text)) keep.push(h.keep)
    at = h.end
  }
  if (at < text.length) parts.push({ text: text.slice(at) })
  return { parts, keep }
}

/** Texte entier une fois corrigé. */
export const correctedText = (c: JournalCorrection): string => c.parts.map((p) => p.text).join('')

/** Ce qu'on garde dans la base : le texte JSON de la correction (le champ `correction` du journal est une chaîne). */
export const serializeCorrection = (c: JournalCorrection): string => JSON.stringify(c)
export function parseCorrection(s: string | undefined): JournalCorrection | undefined {
  if (!s) return undefined
  try {
    const c = JSON.parse(s) as JournalCorrection
    return Array.isArray(c.parts) && Array.isArray(c.keep) ? c : undefined
  } catch { return undefined }
}
