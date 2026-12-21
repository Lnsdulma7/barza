// Conversion des fichiers de référence (objectifs CECR, glossaire, fiches de temps) du format 1 au
// format 2 (Storklang v1) : les textes écrits en français seul deviennent des objets par langue
// { fr: "…" }. Les paires ro/fr (exemples) restent des champs frères. Logique pure, idempotente :
// un fichier déjà au format 2 est rendu tel quel. Voir content-convert.ts pour les packs.
import type { Localized } from './langs.ts'

type Json = Record<string, any> // contenu JSON brut, avant et après conversion

const loc = (v: unknown): Localized | undefined => (typeof v === 'string' ? { fr: v } : (v as Localized | undefined))
function localize(o: Json | undefined, keys: string[]) {
  if (o) for (const k of keys) if (k in o) o[k] = loc(o[k])
}

/** Ajoute formatVersion / sources en tête du fichier, puis applique `edit` à la copie. */
function convertFile(file: Json, edit: (out: Json) => void): Json {
  if (file.formatVersion === 2) return file
  const out: Json = { ...structuredClone(file), formatVersion: 2, sources: ['fr'] }
  edit(out)
  return out
}

export const convertCecr = (file: Json): Json => convertFile(file, (out) => out.goals.forEach((g: Json) => localize(g, ['text'])))

export const convertGlossary = (file: Json): Json =>
  convertFile(file, (out) => Object.values(out.terms as Record<string, Json>).forEach((t) => localize(t, ['titre', 'court', 'explication'])))

export const convertFiches = (file: Json): Json =>
  convertFile(file, (out) => {
    for (const f of Object.values(out.fiches as Record<string, Json>)) {
      localize(f, ['formation', 'emplois', 'idee', 'retenir'])
      localize(f.scene, ['where', 'note'])
      for (const s of (f.etapes ?? []) as Json[]) {
        localize(s, ['title', 'body'])
        localize(s.check, ['q', 'a'])
      }
    }
  })
