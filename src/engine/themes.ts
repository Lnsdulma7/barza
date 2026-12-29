// Nom affiché d'un thème de vocabulaire (`theme:sante-quotidienne`). Quelques thèmes ont un nom dans le catalogue ; les
// autres prennent le titre de leur paquet, déjà traduit : « Santé au quotidien ».
import { t, type MessageKey } from '../i18n'
import type { Pack } from './content-types'
import { tx } from './langs'

export const WEAK_THEME = 'points-faibles'

const THEME_KEYS: Record<string, MessageKey> = {
  famille: 'themes.famille',
  politesse: 'themes.politesse',
  repas: 'themes.repas',
  marche: 'themes.marche',
  transport: 'themes.transport',
  travail: 'themes.travail',
  sport: 'themes.sport',
  sante: 'themes.sante',
  quotidien: 'themes.quotidien',
  culture: 'themes.culture',
  [WEAK_THEME]: 'themes.pointsFaibles',
}

const slugsDuPack = new WeakMap<Pack, string[]>()
function slugsOf(pack: Pack): string[] {
  let slugs = slugsDuPack.get(pack)
  if (!slugs) {
    slugs = [...new Set(pack.items.flatMap((i) => i.tags.filter((tag) => tag.startsWith('theme:')).map((tag) => tag.slice(6))))]
    slugsDuPack.set(pack, slugs)
  }
  return slugs
}

/** Paquet qui donne son nom à chaque thème : le plus facile de ceux qui l'utilisent. */
let paquets = new Map<string, Pack>()

/** Retient les paquets de la langue apprise, dont les titres nomment les thèmes. */
export function nommerThemes(packs: Pack[]): void {
  const noms = new Map<string, Pack>()
  for (const p of packs) {
    for (const slug of slugsOf(p)) {
      const deja = noms.get(slug)
      if (!deja || p.pack.level < deja.pack.level) noms.set(slug, p)
    }
  }
  paquets = noms
}

/** Titre d'un paquet sans son niveau : « Questions et demandes (A1) » → « Questions et demandes ». */
const titre = (pack: Pack): string => tx(pack.pack.title).replace(/\s*\([ABC][12]\)$/, '')

const nom = (slug: string): string | undefined => {
  if (slug in THEME_KEYS) return t(THEME_KEYS[slug])
  const pack = paquets.get(slug)
  return pack && titre(pack)
}

/** Nom d'un thème ; à défaut de catalogue et de paquet, son identifiant rendu lisible. */
export function themeLabel(slug: string): string {
  return nom(slug) ?? slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, ' ')
}

/** Thèmes et leurs noms, par ordre alphabétique ; deux thèmes du même nom sont départagés par leur niveau, puis par un numéro. */
export function themesNommes(slugs: string[]): { slug: string; label: string }[] {
  const noms = slugs.map((slug) => ({ slug, label: themeLabel(slug) }))
  const fois = new Map<string, number>()
  for (const { label } of noms) fois.set(label, (fois.get(label) ?? 0) + 1)
  const pris = new Map<string, number>()
  return noms
    .map(({ slug, label }) => {
      const niveau = paquets.get(slug)?.pack.level
      const precis = fois.get(label)! > 1 && niveau ? `${label} (${niveau})` : label
      const rang = (pris.get(precis) ?? 0) + 1
      pris.set(precis, rang)
      return { slug, label: rang > 1 ? `${precis} ${rang}` : precis }
    })
    .sort((a, b) => a.label.localeCompare(b.label))
}

/** Thèmes d'un mot à écrire à côté de lui ; un thème sans vrai nom est omis. */
export function themesAffiches(item: { tags: string[] }): string[] {
  return item.tags.filter((tag) => tag.startsWith('theme:')).flatMap((tag) => nom(tag.slice(6)) ?? [])
}
