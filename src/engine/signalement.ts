// Signalement d'une erreur de contenu par l'apprenant. Sans serveur : le signalement est gardé sur l'appareil,
// puis envoyé par e-mail (lien mailto) ou copié. Un futur serveur remplacera seulement l'envoi.

/** Adresse dédiée qui reçoit les signalements (le dépôt est public : pas de boîte personnelle). */
export const ADRESSE_SIGNALEMENT = 'barza.swore223@passmail.net'

export const MOTIFS = ['traduction', 'refusee', 'faute', 'audio', 'autre'] as const
export type Motif = (typeof MOTIFS)[number]

/** Ce que l'écran sait de l'exercice au moment du signalement. */
export interface Contexte {
  /** Écran ou type d'exercice (« quiz », « jour », « grammaire »…). */
  ecran: string
  itemId?: string
  /** La question posée. */
  prompt?: string
  /** La réponse attendue. */
  attendu?: string
  /** La réponse de l'apprenant. */
  donnee?: string
}

export interface Signalement extends Contexte {
  id: string
  date: string
  motif: Motif
  note?: string
  /** Langue apprise et langue d'interface, ex. « ro » / « fr ». */
  langue: string
  interface: string
  version: string
}

export const MAX_SIGNALEMENTS = 200
const MAX_NOTE = 500
/** Un mailto trop long est refusé par certains clients : les textes de l'exercice sont rognés. */
const MAX_TEXTE = 200
const rogner = (v?: string) => (v && v.length > MAX_TEXTE ? v.slice(0, MAX_TEXTE) + '…' : v)

/** Ajoute un signalement en tête de liste ; les plus anciens sortent au-delà du plafond. */
export function ajouter(liste: readonly Signalement[], s: Signalement): Signalement[] {
  return [s, ...liste].slice(0, MAX_SIGNALEMENTS)
}

export function retirer(liste: readonly Signalement[], id: string): Signalement[] {
  return liste.filter((s) => s.id !== id)
}

/**
 * Fusionne les signalements d'une sauvegarde importée avec ceux de l'appareil, sans doublon (même id).
 * On n'écrase jamais la liste locale : une ancienne sauvegarde (sans signalements) ne doit rien effacer.
 */
export function fusionner(locale: readonly Signalement[], importee: readonly unknown[]): Signalement[] {
  const valides = importee.filter(estValide)
  const vus = new Set(locale.map((s) => s.id))
  const nouveaux = valides.filter((s) => !vus.has(s.id))
  return [...locale, ...nouveaux].sort((a, b) => b.date.localeCompare(a.date)).slice(0, MAX_SIGNALEMENTS)
}

function estValide(x: unknown): x is Signalement {
  const s = x as Partial<Signalement> | null
  return !!s && typeof s === 'object' && typeof s.id === 'string' && typeof s.date === 'string' && (MOTIFS as readonly string[]).includes(s.motif as string)
}

export function creer(ctx: Contexte, motif: Motif, note: string, meta: { langue: string; interface: string; version: string }, now = new Date()): Signalement {
  const n = note.trim().slice(0, MAX_NOTE)
  return { ...ctx, prompt: rogner(ctx.prompt), attendu: rogner(ctx.attendu), donnee: rogner(ctx.donnee), id: crypto.randomUUID(), date: now.toISOString(), motif, note: n || undefined, ...meta }
}

/** Texte du message, lisible par une personne et par Claude. Les champs vides sont omis. */
export function corps(s: Signalement): string {
  const lignes: [string, string | undefined][] = [
    ['Motif', s.motif],
    ['Note', s.note],
    ['Écran', s.ecran],
    ['Carte', s.itemId],
    ['Question', s.prompt],
    ['Réponse attendue', s.attendu],
    ['Ma réponse', s.donnee],
    ['Langue apprise', s.langue],
    ['Langue de l’interface', s.interface],
    ['Version', s.version],
    ['Date', s.date],
  ]
  return lignes.filter(([, v]) => v).map(([k, v]) => `${k} : ${v}`).join('\n')
}

export function sujet(s: Signalement): string {
  return `Storklang : erreur signalée (${s.langue}${s.itemId ? ` · ${s.itemId}` : ''})`
}

export function mailto(s: Signalement): string {
  return `mailto:${ADRESSE_SIGNALEMENT}?subject=${encodeURIComponent(sujet(s))}&body=${encodeURIComponent(corps(s))}`
}

// ---- Stockage local (pas de table Dexie ; la sauvegarde exportée les inclut depuis le schéma 4) ----

const CLE = 'barza.signalements'

export function lire(): Signalement[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLE) ?? '[]')
    return Array.isArray(v) ? v.filter(estValide) : []
  } catch {
    return []
  }
}

export function ecrire(liste: readonly Signalement[]): void {
  try {
    localStorage.setItem(CLE, JSON.stringify(liste))
  } catch {
    // Stockage plein ou refusé : le signalement peut quand même partir par e-mail.
  }
}
