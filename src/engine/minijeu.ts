// Jeu du jour (v0.13.1), avec Vulpita. Règles VALIDÉES par Léo le 2026-12-11 (lot 14, J1-J6) :
// - deux jeux qui alternent un jour sur deux : Vendange (mots qui tombent) et Marché (rendre la monnaie) ;
// - Vendange : 60 s, toucher les grappes dont le mot suit la règle du jour ; gagné à 12 grappes, 3 erreurs au plus
//   (une mauvaise grappe touchée compte, une bonne qu'on laisse tomber non) ;
// - Marché : 8 clients, prix dit ou écrit en toutes lettres (jamais en chiffres), monnaie en 1, 2, 5, 10, 20, 50 lei ;
//   gagné à 6 justes ;
// - victoire = +1 cœur une fois par jour, même au-delà de 5 (hearts.minigameWin) ; rejouable sans limite ;
//   le jeu ne coûte jamais de cœur, ne rapporte ni XP ni lei.
import type { CardItem } from './packs'
import type { Rng } from './quiz'
import type { Palier } from './palier'
import { shuffle } from './quiz'
import { lazyFields, msg } from '../i18n/lazy'
import { getTargetLang, type LangCode } from './langs'
import { langueDuMarche } from './nombres'
import { estEcarte } from './vendange-ecartes'
import { vulpitaDit } from './vulpita-phrases'

export type MiniGame = 'vendange' | 'marche'

/** Numéro du jour local (AAAA-MM-JJ → jours depuis l'époque), pour l'alternance. */
export function dayIndex(day: string): number {
  const [y, m, d] = day.split('-').map(Number)
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000)
}

export function gameOfDay(day: string): MiniGame {
  return dayIndex(day) % 2 === 0 ? 'vendange' : 'marche'
}

/** Jeu proposé à ce joueur : la vendange se joue à l'oreille, donc le mode « sans écoute ni oral » prend toujours le Marché. L'anglais aussi : ses noms n'ont pas de genre. */
export function gameFor(day: string, silent: boolean, lang: LangCode = getTargetLang()): MiniGame {
  return silent || !aLaVendange(lang) ? 'marche' : gameOfDay(day)
}

// ---------------------------------------------------------------- Vendange

export const VENDANGE_MS = 60_000
export const VENDANGE_GOAL = 12
export const VENDANGE_MAX_ERRORS = 3

export type Gender = 'f' | 'm' | 'n'

export interface VendangeRule {
  gender: Gender
  /** « Attrape les noms féminins » (langue d'interface, lu à chaque accès). */
  title: string
  /** « féminins » */
  short: string
  /** « féminin » (accordé avec « grappe », au singulier). */
  adj: string
  /** Réplique de Vulpita, dans la langue apprise. */
  ro: string
  /** Exemples de la consigne : « o casă, o carte ». */
  sample: string
}

/** Genres à attraper dans chaque langue, dans l'ordre de rotation (les trois si rien n'est précisé). */
const GENRES: Partial<Record<LangCode, Gender[]>> = { en: [], sw: [], ja: [], zh: [], ko: [], es: ['f', 'm'], it: ['f', 'm'], fr: ['f', 'm'] }
const genresDe = (lang: LangCode): Gender[] => GENRES[lang] ?? ['f', 'm', 'n']

/** La Vendange n'existe que si les noms de la langue ont un genre. */
export const aLaVendange = (lang: LangCode = getTargetLang()): boolean => genresDe(lang).length > 0

/** Exemples de la consigne ; en roumain, ils montrent aussi le pluriel, qui révèle le neutre. */
const EXEMPLES: Partial<Record<LangCode, Partial<Record<Gender, string>>>> = {
  ro: { f: 'o casă, două case', m: 'un pom, doi pomi', n: 'un scaun, două scaune' },
  es: { f: 'la casa, la flor', m: 'el libro, el árbol' },
  de: { f: 'die Lampe, die Tür', m: 'der Tisch, der Baum', n: 'das Haus, das Buch' },
  it: { f: 'la casa, la chiave', m: 'il libro, il mare' },
  ru: { f: 'книга, ночь', m: 'стол, день', n: 'окно, море' },
  pl: { f: 'książka, noc', m: 'stół, dzień', n: 'okno, morze' },
  uk: { f: 'книга, ніч', m: 'стіл, день', n: 'вікно, море' },
  el: { f: 'η γυναίκα, η νύχτα', m: 'ο δρόμος, ο ήλιος', n: 'το παιδί, το βιβλίο' },
}

export const VENDANGE_RULES: VendangeRule[] = [
  { gender: 'f' as const }, { gender: 'm' as const }, { gender: 'n' as const },
].map((r) => lazyFields(r, {
  ro: () => vulpitaDit(r.gender),
  sample: () => EXEMPLES[getTargetLang()]?.[r.gender] ?? '',
  title: () => msg(`minijeuMoteur.regle.${r.gender}.titre`),
  short: () => msg(`minijeuMoteur.regle.${r.gender}.court`),
  adj: () => msg(`minijeuMoteur.regle.${r.gender}.adj`),
})) as VendangeRule[]

/** Règle du jour : les jours de Vendange tournent sur les genres de la langue : féminin, masculin, et neutre s'il existe. */
export function ruleOfDay(day: string, lang: LangCode = getTargetLang()): VendangeRule {
  const genres = genresDe(lang)
  const rules = genres.length ? VENDANGE_RULES.filter((r) => genres.includes(r.gender)) : VENDANGE_RULES
  const n = Math.floor(dayIndex(day) / 2)
  return rules[((n % rules.length) + rules.length) % rules.length]
}

export interface Grape {
  id: number
  itemId: string
  word: string
  gender: Gender
  /** Le mot suit la règle : à toucher. */
  ok: boolean
  /** Départ (ms depuis le début du jeu). */
  at: number
  /** Durée de la chute (ms). */
  fall: number
  /** Position horizontale, 0..1. */
  x: number
}

/** Intervalle entre deux grappes : 1,8 s au début, 1 s à la fin (« un peu plus vite au fil du jeu »). */
/** Facteur de durée selon le palier : 1 = barème d'origine (palier 2) ; plus petit = plus rapide. */
export const VENDANGE_TEMPO: Record<Palier, number> = { 1: 1.25, 2: 1, 3: 0.85, 4: 0.72 }
export function spawnGap(t: number, tempo = 1): number {
  const k = Math.min(1, Math.max(0, t / VENDANGE_MS))
  return Math.round((1800 - 800 * k) * tempo)
}

/** Durée de chute : 5,2 s au début, 3,6 s à la fin. */
export function fallTime(t: number, tempo = 1): number {
  const k = Math.min(1, Math.max(0, t / VENDANGE_MS))
  return Math.round((5200 - 1600 * k) * tempo)
}

type Noun = CardItem & { text: string; gender: Gender }

/** Au-delà, le mot sortirait de l'écran d'un petit téléphone (« Wettbewerbsvorteil »). */
const MOT_MAX = 14

/** Les noms allemands s'apprennent avec leur article, qui donnerait la réponse : la grappe ne montre que le nom. */
const sansArticle = (text: string): string => (getTargetLang() === 'de' ? text.replace(/^(der|die|das) /, '') : text)

/** Les noms grecs s'apprennent avec leur article (« η γυναίκα »), qui donne le genre : la grappe ne montre que le nom. Pluriels (« τα », « οι ») écartés. */
const GENRE_GREC: Record<string, Gender> = { ο: 'm', η: 'f', το: 'n' }
function nomGrec(v: { gender?: Gender; text?: string }): void {
  const m = /^(ο|η|το) (\S+)$/.exec(v.text ?? '')
  if (m) { v.gender = GENRE_GREC[m[1]]; v.text = m[2] } else v.gender = undefined
}

export function nounsOf(pool: Iterable<CardItem>): Noun[] {
  const out: Noun[] = []
  for (const it0 of pool) {
    const it = getTargetLang() === 'el' && it0.type === 'vocab' ? ({ ...it0 } as CardItem) : it0
    if (getTargetLang() === 'el') nomGrec(it as { gender?: Gender; text?: string })
    const v = it as CardItem & { pos?: string; gender?: Gender; text?: string }
    if (it.type !== 'vocab' || it.deprecated || v.pos !== 'nom' || !v.gender || !v.text) continue
    const text = sansArticle(v.text)
    if (!text.includes(' ') && text.length <= MOT_MAX && !estEcarte(text, getTargetLang())) out.push({ ...v, text } as Noun)
  }
  return out
}

/** Suite des grappes d'une partie (environ 45 % à toucher), du début à la fin des 60 s. */
export function buildVendange(pool: Iterable<CardItem>, rule: VendangeRule, rng: Rng, palier: Palier = 2): Grape[] {
  const tempo = VENDANGE_TEMPO[palier]
  const nouns = nounsOf(pool)
  const yes = nouns.filter((n) => n.gender === rule.gender)
  const no = nouns.filter((n) => n.gender !== rule.gender)
  if (yes.length === 0 || no.length === 0) return []
  let bagYes: Noun[] = []
  let bagNo: Noun[] = []
  const draw = (ok: boolean): Noun => {
    if (ok) {
      if (bagYes.length === 0) bagYes = shuffle(yes, rng)
      return bagYes.pop()!
    }
    if (bagNo.length === 0) bagNo = shuffle(no, rng)
    return bagNo.pop()!
  }
  const times: number[] = []
  for (let t = 400; t < VENDANGE_MS - 1500; t += spawnGap(t, tempo)) times.push(t)
  // Proportion fixe (45 %, au moins 16) pour que chaque partie soit gagnable, puis mélangée.
  const nOk = Math.max(16, Math.round(times.length * 0.45))
  const flags = shuffle(times.map((_, i) => i < nOk), rng)
  const out: Grape[] = []
  let lastX = 0.5
  times.forEach((t, id) => {
    const ok = flags[id]
    const n = draw(ok)
    // Pas deux grappes l'une sur l'autre : on s'écarte d'au moins un tiers de la largeur.
    let x = rng()
    if (Math.abs(x - lastX) < 0.3) x = (x + 0.5) % 1
    lastX = x
    out.push({ id, itemId: n.id, word: n.text, gender: n.gender, ok, at: t, fall: fallTime(t, tempo), x: x * 0.8 })
  })
  return out
}

export interface VendangeScore {
  caught: number
  errors: number
}

export type VendangeEnd = 'gagne' | 'trop-erreurs' | 'temps' | undefined

/** Fin de partie : 12 grappes (gagné), 4e erreur, ou fin du temps. */
export function vendangeEnd(s: VendangeScore, elapsed: number): VendangeEnd {
  if (s.errors > VENDANGE_MAX_ERRORS) return 'trop-erreurs'
  if (s.caught >= VENDANGE_GOAL) return 'gagne'
  if (elapsed >= VENDANGE_MS) return 'temps'
  return undefined
}

export function vendangeWon(s: VendangeScore): boolean {
  return s.caught >= VENDANGE_GOAL && s.errors <= VENDANGE_MAX_ERRORS
}

/** Petit mot qui montre le genre devant n'importe quel nom : l'article en allemand, « ce / cette » ailleurs (pas d'élision à gérer). */
const DEVANT_LE_NOM: Partial<Record<LangCode, Partial<Record<Gender, string>>>> = {
  es: { f: 'esta', m: 'este' },
  de: { f: 'die', m: 'der', n: 'das' },
  it: { f: 'questa', m: 'questo' },
  ru: { f: 'эта', m: 'этот', n: 'это' },
  pl: { f: 'ta', m: 'ten', n: 'to' },
  uk: { f: 'ця', m: 'цей', n: 'це' },
  el: { f: 'η', m: 'ο', n: 'το' },
}

/** Note « À retenir » pour un nom : « masculin : un pom, doi pomi », « féminin : esta casa ». */
export function genderNote(word: string, gender: Gender, plural?: string): string {
  const lang = getTargetLang()
  if (lang !== 'ro') return msg('minijeuMoteur.noteGenre', { genre: msg(`genre.${gender}`), ex: `${DEVANT_LE_NOM[lang]?.[gender] ?? ''} ${word}`.trim() })
  const one = gender === 'f' ? 'o' : 'un'
  const two = gender === 'm' ? 'doi' : 'două'
  const ex = plural ? `${one} ${word}, ${two} ${plural}` : `${one} ${word}`
  const trap = gender === 'm' && /ă$/.test(word)
  return msg(trap ? 'minijeuMoteur.noteGenrePiege' : 'minijeuMoteur.noteGenre', { genre: msg(`genre.${gender}`), ex })
}

// ---------------------------------------------------------------- Marché

export const MARCHE_CLIENTS = 8
export const MARCHE_GOAL = 6
export const COINS = [1, 2, 5, 10, 20, 50] as const
export const NOTES_PAID = [10, 20, 50, 100] as const

const UNITS = ['zero', 'unu', 'doi', 'trei', 'patru', 'cinci', 'șase', 'șapte', 'opt', 'nouă']
const TEENS = ['zece', 'unsprezece', 'doisprezece', 'treisprezece', 'paisprezece', 'cincisprezece', 'șaisprezece', 'șaptesprezece', 'optsprezece', 'nouăsprezece']
const TENS = ['', '', 'douăzeci', 'treizeci', 'patruzeci', 'cincizeci', 'șaizeci', 'șaptezeci', 'optzeci', 'nouăzeci']

/** Nombre de 1 à 100 en lettres, accordé au masculin (leu). */
export function numberRo(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 100) throw new RangeError(`numberRo: ${n}`)
  if (n === 100) return 'o sută'
  if (n < 10) return UNITS[n]
  if (n < 20) return TEENS[n - 10]
  const t = TENS[Math.floor(n / 10)]
  const u = n % 10
  return u === 0 ? t : `${t} și ${UNITS[u]}`
}

/** Somme en lei, en lettres : « un leu », « doi lei », « douăzeci și unu de lei » (« de » à partir de 20). */
export function leiRo(n: number): string {
  if (n === 1) return 'un leu'
  const w = numberRo(n)
  return n % 100 === 0 || n % 100 >= 20 ? `${w} de lei` : `${w} lei`
}

/** Nombre en lettres dans la langue apprise. */
export const nombreEnLettres = (n: number): string => langueDuMarche(getTargetLang())?.nombre(n) ?? numberRo(n)

/** Le même, lisible sans furigana : en kana pour le japonais (« さんじゅう »), en pinyin pour le chinois (« sān shí »). */
export const nombreALire = (n: number): string => langueDuMarche(getTargetLang())?.lecture?.(n) ?? nombreEnLettres(n)

/** Prix en lettres dans la langue apprise : « treizeci și șapte de lei », « treinta y siete doblones ». */
export const prixEnLettres = (n: number): string => langueDuMarche(getTargetLang())?.prix(n) ?? leiRo(n)

/** Somme en chiffres avec la monnaie du monde : « 21 lei », « 21 рубль ». */
export function sommeEnChiffres(n: number): string {
  const langue = langueDuMarche(getTargetLang())
  if (langue) return `${n} ${langue.monnaie(n)}`
  return n === 1 ? msg('marcheJeu.leu') : msg('marcheJeu.lei', { n })
}

export interface Client {
  /** « Doamna », « Domnul »… */
  who: string
  price: number
  paid: number
  /** Réplique de Vulpita : « Face treizeci și șapte de lei. Doamna plătește cu cincizeci. » */
  line: string
}

const WHO = ['Doamna', 'Domnul', 'Bunica', 'Bunelul', 'Fata', 'Băiatul', 'Vecina', 'Șoferul']

/** Prix et billet tendu : la monnaie va de 1 à 49 lei ; on glisse des prix « pièges » (13/30, 14/40…). */
/** `palier` : 1 prix ≤ 30 et peu de pièges, 2 barème d'origine, 3 et 4 plus de pièges (-sprezece / -zeci). */
export function buildMarche(rng: Rng, count = MARCHE_CLIENTS, palier: Palier = 2): Client[] {
  const trapRate = [0.2, 0.4, 0.6, 0.8][palier - 1]
  const langue = langueDuMarche(getTargetLang())
  const pieges = langue?.pieges.flat().filter((p) => palier > 1 || p <= 30)
  const who = shuffle(langue?.clients ?? WHO, rng)
  const out: Client[] = []
  for (let i = 0; i < count; i++) {
    const trap = rng() < trapRate
    let price: number
    if (trap && pieges) {
      price = pieges[Math.floor(rng() * pieges.length)]
    } else if (trap) {
      const d = 3 + Math.floor(rng() * 6) // 3..8
      price = rng() < 0.5 ? 10 + d : d * 10 // 13..18 ou 30..80
      if (palier === 1 && price > 30) price = 10 + d
    } else {
      price = palier === 1 ? 3 + Math.floor(rng() * 28) : 3 + Math.floor(rng() * 93) // 3..95 (palier 1 : 3..30)
    }
    const paid = NOTES_PAID.find((p) => p > price && p - price < 50) ?? 100
    const w = who[i % who.length]
    const line = langue?.replique(langue.prix(price), w, langue.nombre(paid)) ?? `Face ${leiRo(price)}. ${w} plătește cu ${numberRo(paid)}.`
    out.push({ who: w, price, paid, line })
  }
  return out
}

export function change(c: Pick<Client, 'price' | 'paid'>): number {
  return c.paid - c.price
}

export function marcheWon(right: number): boolean {
  return right >= MARCHE_GOAL
}

/** Nombre qui sonne presque pareil : 13 ↔ 30, 14 ↔ 40… (-sprezece / -zeci). */
export function confusable(p: number): number | undefined {
  const langue = langueDuMarche(getTargetLang())
  if (langue) return langue.pieges.find((x) => x.includes(p))?.find((x) => x !== p)
  if (p >= 12 && p <= 19) return (p - 10) * 10
  if (p >= 20 && p < 100 && p % 10 === 0) return 10 + p / 10
  return undefined
}

/** Explication d'une erreur au Marché (J5) : piège -sprezece / -zeci quand il y en a un. */
export function marcheHint(c: Pick<Client, 'price'>): string | undefined {
  const o = confusable(c.price)
  if (o === undefined) return undefined
  const [teen, ten] = c.price < o ? [c.price, o] : [o, c.price]
  return msg('minijeuMoteur.piege', { dizaine: nombreALire(ten), nDizaine: ten, ado: nombreALire(teen), nAdo: teen })
}

// ---------------------------------------------------------------- Tableau des nombres (v0.16.3)
// Aide du Marché (demande de Léo, 2026-12-12) : ouvert depuis l'accueil du jeu et après chaque erreur,
// en feuille par-dessus l'exercice (on ne le quitte pas).

/** Formes orales courantes de 11 à 19 (« unșpe », « doișpe »…), très entendues au marché. */
export const TEENS_ORAL: Record<number, string> = {
  11: 'unșpe', 12: 'doișpe', 13: 'treișpe', 14: 'paișpe', 15: 'cinșpe', 16: 'șaișpe', 17: 'șaptișpe', 18: 'optișpe', 19: 'nouășpe',
}

export interface NombreLigne {
  n: number
  ro: string
  /** Forme féminine quand elle diffère (o carte, două mere). */
  fem?: string
  oral?: string
}

export interface NombreBloc { title: string; note?: string; rows: NombreLigne[] }

const FEM: Record<number, string> = { 1: 'una (o)', 2: 'două', 12: 'douăsprezece' }

export function nombresTable(): NombreBloc[] {
  const langue = langueDuMarche(getTargetLang())
  const row = (n: number): NombreLigne => (langue ? { n, ro: langue.nombre(n), fem: langue.feminin[n] } : { n, ro: numberRo(n), fem: FEM[n], oral: TEENS_ORAL[n] })
  // Les notes expliquent la formation des nombres roumains : elles ne valent que pour le roumain.
  const note = (cle: string) => (langue ? undefined : msg(`minijeuMoteur.nombres.${cle}.note`))
  return [
    { title: msg('minijeuMoteur.nombres.unAdix.titre'), note: note('unAdix'), rows: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(row) },
    { title: msg('minijeuMoteur.nombres.ados.titre'), note: note('ados'), rows: [11, 12, 13, 14, 15, 16, 17, 18, 19].map(row) },
    { title: msg('minijeuMoteur.nombres.dizaines.titre'), note: note('dizaines'), rows: [20, 30, 40, 50, 60, 70, 80, 90, 100].map(row) },
  ]
}

/** Paires qui se confondent à l'oreille : 13 / 30, 14 / 40… */
export const PIEGES: [number, number][] = [[13, 30], [14, 40], [15, 50], [16, 60], [17, 70], [18, 80], [19, 90]]

/** Paires à montrer dans le tableau, pour la langue apprise. */
export const piegesDuTableau = (): [number, number][] => langueDuMarche(getTargetLang())?.pieges ?? PIEGES

/** Règle « de » du prix, avec exemples tirés de leiRo. */
export const LEI_EXEMPLES = [1, 2, 19, 20, 21, 35, 100]
