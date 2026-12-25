// Glossaire des mots de grammaire (content/glossaire/glossaire.json) : chaque terme technique
// d'une leçon peut renvoyer à une explication simple, ouverte en touchant le mot.
import file from '../../content/glossaire/glossaire.json'
import type { ContentItem } from './content-types'
import { termKeys } from './markdown'
import { allTexts, type Localized } from './langs'

export interface GlossaryTerm {
  titre: Localized
  court: Localized
  explication: Localized
  exemple?: { ro: string; fr: string; en?: string }
}

export interface GlossaryFile {
  version: string
  terms: Record<string, GlossaryTerm>
}

export const GLOSSARY: Record<string, GlossaryTerm> = (file as GlossaryFile).terms

/** Textes Markdown d'une leçon où un renvoi au glossaire est possible. */
export function lessonTexts(item: ContentItem): string[] {
  if (item.type !== 'lesson') return []
  // Toutes les langues : un renvoi cassé dans une traduction se voit autant que dans le français.
  return [
    ...allTexts(item.body),
    ...allTexts(item.idea),
    ...allTexts(item.pitfall),
    ...allTexts(item.scene?.note),
    ...(item.steps ?? []).flatMap((s) => [...allTexts(s.body), ...allTexts(s.check?.q), ...allTexts(s.check?.a)]),
  ]
}

/** Renvois cassés : clés citées mais absentes du glossaire (dans les leçons et dans le glossaire lui-même). */
export function checkGlossary(items: ContentItem[], terms: Record<string, GlossaryTerm> = GLOSSARY, extra: string[] = []): string[] {
  const out: string[] = []
  const known = new Set(Object.keys(terms))
  for (const it of items)
    for (const t of lessonTexts(it)) for (const k of termKeys(t)) if (!known.has(k)) out.push(`${it.id} : terme « ${k} » absent du glossaire`)
  for (const [key, t] of Object.entries(terms))
    for (const text of allTexts(t.explication)) for (const k of termKeys(text)) if (!known.has(k)) out.push(`glossaire ${key} : terme « ${k} » absent du glossaire`)
  for (const t of extra) for (const k of termKeys(t)) if (!known.has(k)) out.push(`terme « ${k} » absent du glossaire`)
  return out
}
