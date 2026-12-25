// Traductions anglaises du contenu : une interface en anglais montre les champs `en` à la place de `fr`.
import { BOOT_TARGET_LANG, BOOT_UI_LANG } from './langs'

/** Copie seulement ce qui change : un objet qui a `fr` et `en` en chaînes prend `en` à la place de `fr`. */
export function swapFrForEn(node: unknown): unknown {
  if (Array.isArray(node)) {
    let changed: unknown[] | undefined
    node.forEach((v, i) => {
      const r = swapFrForEn(v)
      if (r !== v) (changed ??= node.slice())[i] = r
    })
    return changed ?? node
  }
  if (node && typeof node === 'object') {
    const obj = node as Record<string, unknown>
    let changed: Record<string, unknown> | undefined
    for (const [k, v] of Object.entries(obj)) {
      const r = swapFrForEn(v)
      if (r !== v) (changed ??= { ...obj })[k] = r
    }
    const base = changed ?? obj
    const titreFr = typeof base.titleFr === 'string' && typeof base.titleEn === 'string' && base.titleEn ? { ...base, titleFr: base.titleEn } : undefined
    if (titreFr) return typeof base.fr === 'string' && typeof base.en === 'string' && base.en ? { ...titreFr, fr: base.en } : titreFr
    if (typeof base.fr === 'string' && typeof base.en === 'string' && base.en) return { ...base, fr: base.en }
    return changed ?? node
  }
  return node
}

/**
 * Pour les contenus chargés à l'import (scènes, histoires, marchés…) : leurs `fr` deviennent leurs `en` quand l'interface
 * est en anglais et que la langue apprise n'est pas l'anglais. Se règle sur les copies locales des langues (démarrage).
 */
export function glossData<T>(data: T): T {
  return BOOT_UI_LANG === 'en' && BOOT_TARGET_LANG !== 'en' ? (swapFrForEn(data) as T) : data
}
