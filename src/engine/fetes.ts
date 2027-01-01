// Fêtes du calendrier moldave et anniversaires (v0.13) ; calendrier anglais (content/fetes/calendrier.en.json, dates vérifiées le 2026-12-24). Logique pure, testée dans tests/fetes.test.ts.
// Une fête « en attente » reste en tête de l'accueil tant qu'elle n'est pas faite, jusqu'à la fête suivante.
// Dates vérifiées le 2026-12-10 (timeanddate, officeholidays, Moldpres) : voir content/fetes/calendrier.json.

import type { Localized } from './langs'
import { msg } from '../i18n/lazy'

export type DateRule =
  /** Même jour chaque année (mois 1-12). */
  | { type: 'fixe'; mois: number; jour: number }
  /** Pâques orthodoxe + décalage en jours (Paștele Blajinilor = +8, le lundi). */
  | { type: 'paques'; decalage: number }
  /** Premier samedi du mois (Ziua Vinului : premier week-end d'octobre). */
  | { type: 'premier-samedi'; mois: number }
  /** Pâques occidental (calendrier grégorien) + décalage en jours (Pancake Day = -47). Monde anglais. */
  | { type: 'paques-occ'; decalage: number }
  /** Ne-ième jour de la semaine d'un mois (`jour` : 0 dimanche … 6 samedi). Thanksgiving = 4e jeudi de novembre. Monde anglais. */
  | { type: 'jour-du-mois'; mois: number; jour: number; rang: number }
  /**
   * Date écrite à l'avance, année par année (« MM-JJ »), pour une fête que le moteur ne sait pas calculer : date lunaire
   * (Idd el-Fitr, Idd el-Hajj du monde swahili). Une année absente de la table n'a pas la fête, sans erreur.
   * Les dates sont données à un jour près : l'observation de la lune peut les décaler.
   */
  | { type: 'table'; dates: Record<string, string> }
  /** Anniversaire de l'utilisateur, date du profil (« MM-JJ »). */
  | { type: 'anniversaire' }

export interface Fete {
  id: string
  ro: string
  fr: string
  /** Vœu du jour, affiché sur l'accueil et la fiche. */
  salut: { ro: string; fr: string; /** Japonais : lectures des kanji, `食[た]べる`. */ ruby?: string }
  date: DateRule
  /** Icône pixel (src/assets/fetes/<icone>.svg). */
  icone: string
  /** Pack de la fête (content/fetes/<pack>.json). */
  pack: string
  /** Jour férié officiel en Moldavie. */
  ferie: boolean
  /** Première année où la fête existe dans l'app (ex. anniversaire de Barza : 2027). */
  depuis?: number
  /** Libellé de date quand la règle n'est pas fixe (« dimanche, date mobile »…). */
  quand?: Localized
}

export interface CalendrierFile {
  fetes: Fete[]
}

export interface Occurrence {
  fete: Fete
  /** Jour local, à minuit. */
  date: Date
  /** Clé de l'occurrence : « craciun:2026 ». */
  key: string
}

/** Pâques orthodoxe (dimanche, calendrier grégorien), algorithme julien de Meeus, valable 1900-2099. */
export function orthodoxEaster(year: number): Date {
  const a = year % 4
  const b = year % 7
  const c = year % 19
  const d = (19 * c + 15) % 30
  const e = (2 * a + 4 * b - d + 34) % 7
  const month = Math.floor((d + e + 114) / 31)
  const day = ((d + e + 114) % 31) + 1
  // Date julienne → grégorienne : +13 jours entre 1900 et 2099.
  return new Date(year, month - 1, day + 13)
}

/** Pâques occidental (dimanche), algorithme grégorien anonyme (Meeus/Jones/Butcher), valable pour toute année grégorienne. */
export function westernEaster(year: number): Date {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(year, month - 1, day)
}

/** Ne-ième `weekday` (0 dimanche … 6 samedi) d'un mois : 4e jeudi de novembre, etc. */
function nthWeekday(year: number, month: number, weekday: number, rank: number): Date {
  const first = new Date(year, month - 1, 1)
  return new Date(year, month - 1, 1 + ((weekday - first.getDay() + 7) % 7) + (rank - 1) * 7)
}

function firstSaturday(year: number, month: number): Date {
  const d = new Date(year, month - 1, 1)
  d.setDate(1 + ((6 - d.getDay() + 7) % 7))
  return d
}

/** Date de la fête pour une année donnée, ou rien (anniversaire inconnu, fête pas encore créée). */
export function dateOf(fete: Fete, year: number, birthday?: string): Date | undefined {
  if (fete.depuis && year < fete.depuis) return undefined
  const r = fete.date
  switch (r.type) {
    case 'fixe':
      return new Date(year, r.mois - 1, r.jour)
    case 'paques': {
      const e = orthodoxEaster(year)
      return new Date(year, e.getMonth(), e.getDate() + r.decalage)
    }
    case 'premier-samedi':
      return firstSaturday(year, r.mois)
    case 'paques-occ': {
      const e = westernEaster(year)
      return new Date(year, e.getMonth(), e.getDate() + r.decalage)
    }
    case 'jour-du-mois':
      return nthWeekday(year, r.mois, r.jour, r.rang)
    case 'table': {
      const m = r.dates[String(year)]?.match(/^(\d{2})-(\d{2})$/)
      return m ? new Date(year, Number(m[1]) - 1, Number(m[2])) : undefined
    }
    case 'anniversaire': {
      const m = birthday?.match(/^(\d{2})-(\d{2})$/)
      return m ? new Date(year, Number(m[1]) - 1, Number(m[2])) : undefined
    }
  }
}

function dayStart(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

/** Toutes les occurrences entre deux jours inclus, dans l'ordre (puis dans l'ordre du calendrier). */
export function occurrencesBetween(fetes: Fete[], from: Date, to: Date, birthday?: string): Occurrence[] {
  const a = dayStart(from).getTime()
  const b = dayStart(to).getTime()
  const out: Occurrence[] = []
  for (let y = from.getFullYear(); y <= to.getFullYear(); y++) {
    fetes.forEach((fete) => {
      const date = dateOf(fete, y, birthday)
      if (date && date.getTime() >= a && date.getTime() <= b) out.push({ fete, date, key: `${fete.id}:${y}` })
    })
  }
  const order = new Map(fetes.map((f, i) => [f.id, i]))
  return out.sort((x, y) => x.date.getTime() - y.date.getTime() || order.get(x.fete.id)! - order.get(y.fete.id)!)
}

/**
 * Fête à proposer aujourd'hui (VALIDÉ par Léo : elle reste tant qu'elle n'est pas faite).
 * C'est la plus récente fête passée ou du jour ; dès que la suivante arrive, elle la remplace
 * (l'ancienne reste rejouable depuis le calendrier). Les fêtes d'avant `since` (mise en service
 * des fêtes sur le téléphone) ne sont jamais proposées. Le même jour, la première non faite.
 */
export function pendingFete(fetes: Fete[], done: Set<string>, today: Date, since: Date, birthday?: string): Occurrence | undefined {
  const from = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate())
  const past = occurrencesBetween(fetes, from, today, birthday)
  if (!past.length) return undefined
  const lastDay = past[past.length - 1].date.getTime()
  if (lastDay < dayStart(since).getTime()) return undefined
  return past.filter((o) => o.date.getTime() === lastDay).find((o) => !done.has(o.key))
}

/** Occurrences du jour de la fête la plus récente (passée ou du jour), faites ou non ; rien avant `since`. */
export function latestFeteDay(fetes: Fete[], today: Date, since: Date, birthday?: string): Occurrence[] {
  const from = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate())
  const past = occurrencesBetween(fetes, from, today, birthday)
  if (!past.length) return []
  const lastDay = past[past.length - 1].date.getTime()
  if (lastDay < dayStart(since).getTime()) return []
  return past.filter((o) => o.date.getTime() === lastDay)
}

/**
 * Coffre de fête encore gagnable pour l'occurrence `occ` (v0.37, VALIDÉ : on peut retenter jusqu'à la fête suivante) :
 * la fête est passée ou du jour, et aucune autre fête n'a eu lieu depuis.
 */
export function feteChestOpen(fetes: Fete[], occ: Pick<Occurrence, 'date'>, today: Date, birthday?: string): boolean {
  const day = dayStart(occ.date)
  const t = dayStart(today).getTime()
  if (day.getTime() > t) return false
  const after = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)
  return after.getTime() > t || occurrencesBetween(fetes, after, today, birthday).length === 0
}

/** Clé de l'achievement « fête faite ». */
export function feteAchievement(o: Pick<Occurrence, 'key'>): string {
  return `fete:${o.key}`
}

/** Règle `table` : au moins une année, années à quatre chiffres, dates « MM-JJ » qui existent, et un libellé `quand` (« à un jour près »). */
function validateTable(id: string, dates: Record<string, string>, quand?: Localized): string[] {
  const errs: string[] = []
  const annees = Object.keys(dates)
  if (!annees.length) errs.push(`${id} : table de dates vide`)
  if (!quand?.fr) errs.push(`${id} : la règle table demande un libellé « quand » (date lunaire, à un jour près)`)
  for (const a of annees) {
    if (!/^\d{4}$/.test(a)) errs.push(`${id} : année invalide « ${a} » dans la table`)
    const m = dates[a].match(/^(\d{2})-(\d{2})$/)
    const d = m ? new Date(2000, Number(m[1]) - 1, Number(m[2])) : undefined
    if (!m || d!.getMonth() !== Number(m[1]) - 1 || d!.getDate() !== Number(m[2])) errs.push(`${id} : date invalide « ${dates[a]} » pour ${a} (attendu MM-JJ)`)
  }
  return errs
}

/** Contrôles du fichier calendrier (check:content) : IDs uniques, règles valides, virgules roumaines. */
export function validateCalendrier(file: CalendrierFile, packIds: Set<string>): string[] {
  const errs: string[] = []
  const seen = new Set<string>()
  for (const f of file.fetes) {
    if (seen.has(f.id)) errs.push(`id en double : ${f.id}`)
    seen.add(f.id)
    if (!/^[a-z0-9-]+$/.test(f.id)) errs.push(`${f.id} : id invalide`)
    if (!packIds.has(f.pack)) errs.push(`${f.id} : pack inconnu ${f.pack}`)
    const r = f.date
    if (r.type === 'fixe' && (r.mois < 1 || r.mois > 12 || r.jour < 1 || r.jour > 31)) errs.push(`${f.id} : date invalide`)
    if (r.type === 'premier-samedi' && (r.mois < 1 || r.mois > 12)) errs.push(`${f.id} : mois invalide`)
    if (r.type === 'jour-du-mois' && (r.mois < 1 || r.mois > 12 || r.jour < 0 || r.jour > 6 || r.rang < 1 || r.rang > 5)) errs.push(`${f.id} : règle jour-du-mois invalide`)
    if (r.type === 'table') errs.push(...validateTable(f.id, r.dates, f.quand))
    for (const s of [f.ro, f.salut.ro]) if (/[şţŞŢ]/.test(s)) errs.push(`${f.id} : cédille au lieu de la virgule dans « ${s} »`)
  }
  return errs
}

/** Prochaine fête strictement après aujourd'hui (celle du jour, ou en attente, a sa propre carte). */
export function nextFete(fetes: Fete[], today: Date, birthday?: string): Occurrence | undefined {
  const from = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
  const to = new Date(today.getFullYear() + 1, today.getMonth(), today.getDate())
  return occurrencesBetween(fetes, from, to, birthday)[0]
}

/** Nombre de jours entre aujourd'hui et une date (minuit local, robuste au changement d'heure). */
export function daysUntil(date: Date, today: Date): number {
  const a = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  const b = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  return Math.round((b - a) / 86400000)
}

/** « Demain », « Dans 9 jours » : un compte à rebours doux, jamais un reproche. */
export function dansLabel(n: number): string {
  return n <= 1 ? msg('feteMoteur.demain') : msg('feteMoteur.dansJours', { n })
}
