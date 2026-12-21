// Jour de fête (v0.36, VALIDÉ par Léo le 2026-12-17) : page plein écran à l'ouverture (enveloppe → carte de vœux),
// boutons de la session du jour en « menu de fête » (C2). Logique pure et données, testées dans tests/fete-jour.test.ts.
// Choix de Léo : carte « la troupe » (K3) pour Crăciun, « carte postale » (K2) pour les anniversaires (le sien et
// Ziua Barzei), « carte brodée » (K1) pour toutes les autres fêtes. Musique : Colindă pour les fêtes d'hiver,
// Fanfare pour les autres. Une page par fête, rattrapable jusqu'à la fête suivante (seule la plus récente).
import type { Occurrence } from './fetes'
import { lazyObject, msg } from '../i18n/lazy'

export type Carte = 'brodee' | 'postale' | 'troupe'
export type FeteMusique = 'fanfare' | 'colinda'

export function carteOf(feteId: string): Carte {
  if (feteId === 'craciun') return 'troupe'
  if (feteId === 'anniversaire' || feteId === 'ziua-barza') return 'postale'
  return 'brodee'
}

const HIVER = new Set(['ziua-barza', 'craciun', 'anul-nou', 'craciun-vechi', 'boboteaza'])
export const musiqueOf = (feteId: string): FeteMusique => (HIVER.has(feteId) ? 'colinda' : 'fanfare')

/** Couleurs de la fête : fond (texte blanc lisible dessus, ≥ 4,5:1), motif, accent, clair. */
export const FETE_COULEURS: Record<string, [string, string, string, string]> = {
  'anul-nou': ['#2a3f8a', '#e9b872', '#ffd23f', '#ffffff'],
  'craciun-vechi': ['#1f6a3a', '#d62828', '#ffd23f', '#ffffff'],
  boboteaza: ['#2a5a94', '#bfe0f5', '#ffffff', '#e9b872'],
  martisor: ['#b0232a', '#ffffff', '#d62828', '#f3b9cc'],
  'ziua-femeii': ['#a1306a', '#f3b9cc', '#ffd23f', '#ffffff'],
  paste: ['#a3322b', '#ffd23f', '#ffffff', '#8fc489'],
  blajini: ['#56477a', '#e9b872', '#ffffff', '#a1306a'],
  'ziua-victoriei': ['#2f5a8a', '#ffd23f', '#ffffff', '#d62828'],
  anniversaire: ['#6a3aa0', '#e9b872', '#ef6a5c', '#86b4dc'],
  independenta: ['#1f4fa0', '#ffd23f', '#d62828', '#ffffff'],
  'limba-noastra': ['#7a4a1a', '#e9b872', '#d62828', '#ffffff'],
  'ziua-vinului': ['#6a1f45', '#e9b872', '#a8384a', '#4a8a2a'],
  'hram-chisinau': ['#2a6a5a', '#e9b872', '#d62828', '#ffffff'],
  'ziua-barza': ['#a8402c', '#e9b872', '#ffffff', '#86b4dc'],
  craciun: ['#9e1f24', '#2a8a3a', '#ffd23f', '#ffffff'],
}
export const couleursOf = (feteId: string) => FETE_COULEURS[feteId] ?? ['#c4402f', '#e9b872', '#ef6a5c', '#ffffff']

const camel = (id: string) => id.replace(/-(\w)/g, (_, c: string) => c.toUpperCase())
const FETE_IDS = ["anul-nou", "craciun-vechi", "boboteaza", "martisor", "ziua-femeii", "paste", "blajini", "ziua-victoriei", "anniversaire", "independenta", "limba-noastra", "ziua-vinului", "hram-chisinau", "ziua-barza", "craciun"]

/** Nom court pour les boutons (2 lignes au plus). */
export const FETE_COURT: Record<string, string> = lazyObject(Object.fromEntries(FETE_IDS.map((id) => [id, () => msg(`feteMoteur.court.${camel(id)}`)])))

/** Point de grammaire de la fête (étape 2 du menu de fête). */
export interface FeteGram {
  titre: string
  ro: string
  fr: string
  explication: string
  /** Petite question : phrase à trou (« ___ »), 3 choix, le premier est le bon (mélangés à l'affichage). */
  q: { ro: string; fr: string; choix: [string, string, string] }
}

const feteGram = (id: string): FeteGram => {
  const k = `feteMoteur.gram.${camel(id)}`
  return lazyObject<FeteGram>({
    titre: () => msg(`${k}.titre`),
    ro: () => msg(`${k}.ro`),
    fr: () => msg(`${k}.fr`),
    explication: () => msg(`${k}.explication`),
    q: () => lazyObject<FeteGram['q']>({ ro: () => msg(`${k}.qRo`), fr: () => msg(`${k}.qFr`), choix: () => [msg(`${k}.c1`), msg(`${k}.c2`), msg(`${k}.c3`)] }),
  })
}

export const FETE_GRAM: Record<string, FeteGram> = Object.fromEntries(FETE_IDS.map((id) => [id, feteGram(id)]))

/** Vœux de la troupe (carte K3, Crăciun). */
export const TROUPE: [string, string][] = [['bunica', 'Crăciun fericit!'], ['lilia', 'Colindăm?'], ['nanas', 'Sărbători fericite!']]

/** Mot de la carte postale (K2). */
export function postale(feteId: string, nom: string): { ro: string; fr: string; signe: string } {
  const k = feteId === 'ziua-barza' ? 'feteMoteur.postaleBarza' : 'feteMoteur.postaleAnniv'
  return { ro: msg(`${k}.ro`, { nom }), fr: msg(`${k}.fr`, { nom }), signe: msg(`${k}.signe`) }
}

/** Ligne de retard : « Hier, c’était… », « Il y a 4 jours, c’était… ». */
export function retardTexte(days: number, nomFr: string): string | undefined {
  if (days <= 0) return undefined
  const quand = days === 1 ? msg('feteMoteur.hier') : msg('feteMoteur.ilYa', { n: days })
  const nom = /^ton /i.test(nomFr) ? nomFr.toLowerCase() : nomFr
  return msg('feteMoteur.retard', { quand, nom })
}

/** Clé de la marque « page vue » d'une fête. */
export const vueKey = (o: Pick<Occurrence, 'key'>) => `fetevue:${o.key}`

/**
 * Fêtes à montrer en page plein écran : celles du jour de la fête la plus récente (passée ou du jour, pas avant la mise
 * en service), ni faites ni déjà vues. `jour` : toutes les occurrences de ce jour-là (voir loadFetesContext).
 */
export function pagesAOuvrir(jour: Occurrence[], done: Set<string>, vues: Set<string>): Occurrence[] {
  return jour.filter((o) => !done.has(o.key) && !vues.has(o.key))
}
