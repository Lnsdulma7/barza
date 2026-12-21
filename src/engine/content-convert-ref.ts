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

/** Variante régionale d'une réplique : `md: "…"` devient `region: { code: 'md', note: { fr } }`. */
function regionOfLine(line: Json): void {
  if (typeof line.md !== 'string') return
  line.region = { code: 'md', note: { fr: line.md } }
  delete line.md
}

/** Scènes de la session du jour : seul le lieu est un texte d'explication (les répliques sont des paires ro/fr). */
export const convertScenes = (file: Json): Json =>
  convertFile(file, (out) => (out.scenes as Json[]).forEach((s) => localize(s, ['where'])))

/** Voyage : étapes (accroche, présentation, sujet du boss, culture) et fiches des alliés. */
export const convertVoyage = (file: Json): Json =>
  convertFile(file, (out) => {
    for (const st of out.stages as Json[]) {
      localize(st, ['tagline', 'intro'])
      localize(st.boss, ['topic'])
      localize(st.culture, ['title', 'sub'])
    }
    for (const a of out.allies as Json[]) {
      localize(a, ['age', 'place', 'bio', 'register', 'grammar', 'themes'])
      for (const l of a.lines as Json[]) regionOfLine(l)
    }
  })

/** Quête : titre de l'histoire, lieu du super boss, sujet du boss d'Apprendre, souvenir. */
export const convertQuete = (file: Json): Json =>
  convertFile(file, (out) => {
    localize(out.story, ['title'])
    for (const c of out.cities as Json[]) {
      localize(c.superBoss, ['place'])
      localize(c.apprendreBoss, ['topic'])
      localize(c.souvenir, ['title'])
    }
  })

/** Histoires de lecture : lieu et titres de paragraphes (français) ; `md` devient une variante régionale. */
export const convertHistoires = (file: Json): Json =>
  convertFile(file, (out) => {
    for (const st of out.stories as Json[]) {
      localize(st, ['where'])
      for (const b of st.blocks as Json[]) localize(b, ['title'])
      if (st.md) {
        st.region = { code: 'md', note: loc(st.md.note) }
        delete st.md
      }
    }
  })

/** Test de positionnement : libellés de compétences, titres de blocs et consignes. */
export const convertPlacement = (file: Json): Json =>
  convertFile(file, (out) => {
    for (const k of Object.keys(out.skills)) out.skills[k] = loc(out.skills[k])
    for (const b of out.blocks as Json[]) {
      localize(b, ['title'])
      for (const q of b.questions as Json[]) localize(q, ['instruction'])
    }
  })

/** Calendrier des fêtes : l'indication « quand » (français). Noms et saluts restent des paires ro/fr. */
export const convertCalendrier = (file: Json): Json =>
  convertFile(file, (out) => (out.fetes as Json[]).forEach((f) => localize(f, ['quand'])))

/** Marches (exercices pas à pas) : titre, bulle de Barza, coup de pouce et explications (français). Les phrases fr des exercices sont des paires ro/fr. */
export const convertMarches = (file: Json): Json =>
  convertFile(file, (out) => {
    for (const g of out.grammaire as Json[]) {
      localize(g, ['title', 'barza', 'tip'])
      for (const e of [...(g.exercises ?? []), ...(g.autrement ?? [])] as Json[]) localize(e, ['why'])
    }
    for (const c of out.conjugaison as Json[]) localize(c, ['title', 'barza', 'tip'])
  })
