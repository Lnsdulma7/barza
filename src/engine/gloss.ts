// Traductions du contenu : une interface qui n'est pas en français montre les champs de sa langue (`en`, `es`, `de`,
// `it`, `ru`, `ro`) à la place de `fr`, avec l'anglais en secours tant qu'un texte n'est pas traduit.
import { BOOT_TARGET_LANG, BOOT_UI_LANG, type LangCode } from './langs'

/** Langues dont on cherche la glose, dans l'ordre : celle de l'interface, puis l'anglais. */
function glossChain(ui: string): string[] {
  // Pas de glose `ro` pour l'instant : la clé `ro` sert de texte appris dans les scènes et les conversations.
  return ui === 'en' || ui === 'ro' ? ['en'] : [ui, 'en']
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

const firstText = (o: Record<string, unknown>, chain: string[], field: (l: string) => string): string | undefined => {
  for (const l of chain) {
    const v = o[field(l)]
    if (typeof v === 'string' && v) return v
  }
  return undefined
}

/** Copie seulement ce qui change : un objet qui a `fr` et une glose (`en`, `de`…) prend la glose à la place de `fr`. */
export function swapFrForGloss(node: unknown, ui: string): unknown {
  const chain = glossChain(ui)
  const walk = (n: unknown): unknown => {
    if (Array.isArray(n)) {
      let changed: unknown[] | undefined
      n.forEach((v, i) => {
        const r = walk(v)
        if (r !== v) (changed ??= n.slice())[i] = r
      })
      return changed ?? n
    }
    if (n && typeof n === 'object') {
      const obj = n as Record<string, unknown>
      let changed: Record<string, unknown> | undefined
      for (const [k, v] of Object.entries(obj)) {
        const r = walk(v)
        if (r !== v) (changed ??= { ...obj })[k] = r
      }
      let out = changed ?? obj
      const titre = typeof out.titleFr === 'string' ? firstText(out, chain, (l) => `title${cap(l)}`) : undefined
      if (titre) out = { ...out, titleFr: titre }
      const texte = typeof out.fr === 'string' ? firstText(out, chain, (l) => l) : undefined
      if (texte) out = { ...out, fr: texte }
      return out === obj ? n : out
    }
    return n
  }
  return walk(node)
}

/** Version anglaise (gardée pour les tests et les appels existants). */
export const swapFrForEn = (node: unknown): unknown => swapFrForGloss(node, 'en')

/** Vrai quand les gloses du contenu doivent suivre la langue d'interface `ui` pour la langue apprise `target`. */
export const needsGloss = (ui: string, target: string): boolean => ui !== 'fr' && ui !== target

/**
 * Pour les contenus chargés à l'import (scènes, histoires, marchés…) : leurs `fr` deviennent la glose de la langue
 * d'interface quand elle existe (sinon l'anglais) si l'interface n'est ni le français ni la langue apprise.
 * Se règle sur les copies locales des langues (démarrage).
 */
export function glossData<T>(data: T): T {
  return needsGloss(BOOT_UI_LANG, BOOT_TARGET_LANG) ? (swapFrForGloss(data, BOOT_UI_LANG) as T) : data
}

export type { LangCode }
