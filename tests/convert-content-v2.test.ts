// Format de contenu 3 (depuis le format 1 ou 2) : la conversion ne perd, ne change et ne déplace aucun texte.
import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { convertPack, packFiles } from '../scripts/convert-content-v2'
import { tx } from '../src/engine/langs'

type Json = Record<string, any> // contenu JSON brut
const read = (f: string): Json => JSON.parse(readFileSync(f, 'utf8'))
/** Retire les traductions ajoutées après la conversion (clé « en ») : le test ne compare que le texte français d'origine. */
const GLOSS_KEYS = new Set(['en', 'es', 'de', 'it', 'ru', 'titleEn', 'titleEs', 'titleDe', 'titleIt', 'titleRu', 'titlePl'])
/** `pl` est le polonais à côté d'un texte français, mais le pluriel dans `forms` : retiré seulement si l'objet a aussi `fr`. */
const isGlossKey = (k: string, o: object) => GLOSS_KEYS.has(k) || (k === 'pl' && 'fr' in o)
const withoutEn = (v: unknown): unknown => Array.isArray(v) ? v.map(withoutEn) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => !isGlossKey(k, v)).map(([k, x]) => [k, withoutEn(x)])) : v
/** Retire aussi la montée de version qui publie les traductions anglaises (entrée de changelog « Traductions … »). */
const withoutEnRelease = (v: Json): Json => {
  const out = withoutEn(v) as Json
  const log = (out.pack?.changelog ?? []).filter((c: Json) => !String(c.note).startsWith('Traductions'))
  if (out.pack) out.pack = { ...out.pack, changelog: log, version: log[log.length - 1].version }
  return out
}
const V1 = 'tests/fixtures/content-v1'
const isLoc = (v: unknown): v is Record<string, string> => !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).every((k) => k === 'fr')

/** Remet un pack converti dans la forme du format 1 (inverse de convertPack) pour comparer au fichier d'origine. */
function backToV1(v: unknown, key = ''): unknown {
  if (Array.isArray(v)) return v.map((x) => backToV1(x))
  if (!v || typeof v !== 'object') return v
  const o = v as Json
  const out: Json = {}
  for (const [k, x] of Object.entries(o)) {
    if (k === 'text') out.ro = x
    else if (k === 'region') out.md = { note: tx(x.note, 'fr') }
    else if (k === 'lang' || k === 'sources') continue
    else out[k] = isLoc(x) && k !== 'nodes' && k !== 'accept' && k !== 'forms' ? tx(x, 'fr') : backToV1(x, k)
  }
  void key
  return out
}

describe('conversion du contenu au format 3', () => {
  for (const f of readdirSync(V1)) {
    it(`${f} : chaque texte est retrouvé à l'identique après la conversion`, () => {
      const before = read(join(V1, f))
      const after = convertPack(before)
      expect(after.formatVersion).toBe(3)
      expect(after.lang).toBe('ro')
      expect(after.sources).toEqual(['fr'])
      const back = backToV1(after) as Json
      const original = { ...before, $schema: after.$schema }
      back.formatVersion = 1
      expect(back).toEqual(JSON.parse(JSON.stringify(original)))
    })
  }

  it('format 2 → 3 : le texte appris d’un mot, d’une expression et d’un exemple s’appelle text', () => {
    const v2 = { formatVersion: 2, lang: 'ro', sources: ['fr'], pack: { id: 'a.b' }, items: [
      { type: 'vocab', id: 'voc.a.b', ro: 'casă', fr: 'maison', alt: [{ ro: 'căsuță' }], examples: [{ ro: 'O casă.', fr: 'Une maison.' }] },
      { type: 'exercise', id: 'ex.a.b', prompt: 'x', accept: { '1': ['x'] } },
    ] }
    const v3 = convertPack(v2)
    expect(v3.formatVersion).toBe(3)
    expect(v3.items[0]).toEqual({ type: 'vocab', id: 'voc.a.b', text: 'casă', fr: 'maison', alt: [{ text: 'căsuță' }], examples: [{ text: 'O casă.', fr: 'Une maison.' }] })
    expect(v3.items[1]).toEqual(v2.items[1])
    expect(convertPack(v3)).toBe(v3)
  })

  it('est idempotent', () => {
    const once = convertPack(read(join(V1, 'fete.martisor.json')))
    expect(convertPack(once)).toBe(once)
  })

  it('les fichiers du dépôt sont ceux que produit le convertisseur', () => {
    const fixtures = new Map(readdirSync(V1).map((f) => [f, read(join(V1, f))]))
    for (const f of packFiles()) {
      const name = f.split('/').pop()!
      if (fixtures.has(name)) expect(withoutEnRelease(read(f)), f).toEqual(convertPack(fixtures.get(name)!))
      expect(read(f).formatVersion, f).toBe(3)
    }
  })

  it('region remplace md, et les consignes, leçons et exercices sont par langue', () => {
    const p = read('content/packs/core.b1.grammaire-1.json')
    const lesson = p.items.find((i: Json) => i.type === 'lesson')
    expect(lesson.title).toMatchObject({ fr: expect.any(String) })
    expect(lesson.steps[0].body).toMatchObject({ fr: expect.any(String) })
    const ex = p.items.find((i: Json) => i.type === 'exercise')
    expect(ex.explain).toMatchObject({ fr: expect.any(String) })
    const famille = read('content/packs/core.b1.famille-quotidien.json')
    const md = famille.items.find((i: Json) => i.region)
    expect(md.region.code).toBe('md')
    expect(md).not.toHaveProperty('md')
    expect(typeof md.fr).toBe('string') // la traduction d'un mot reste un champ frère
  })
})

describe('conversion : cas limites', () => {
  it('un format plus récent ou un pack sans items est rendu tel quel', () => {
    const futur = { formatVersion: 4, lang: 'ro', items: [{ type: 'vocab', id: 'voc.a.b', ro: 'x' }] }
    expect(convertPack(futur)).toBe(futur)
    const vide = { formatVersion: 2, pack: { id: 'a.b' } }
    expect(convertPack(vide)).toBe(vide)
  })

  it('une variante avec note et un exemple de leçon passent au format 3', () => {
    const v3 = convertPack({ formatVersion: 2, lang: 'ro', sources: ['fr'], pack: { id: 'a.b' }, items: [
      { type: 'vocab', id: 'voc.a.b', ro: 'văr', fr: 'cousin', alt: [{ ro: 'verișor', note: { fr: 'oral' } }], examples: [] },
      { type: 'lesson', id: 'gram.a.b', title: { fr: 't' }, body: { fr: 'b' }, exercises: [], examples: [{ ro: 'Casa.', fr: 'La maison.' }] },
    ] })
    expect(v3.items[0].alt).toEqual([{ text: 'verișor', note: { fr: 'oral' } }])
    expect(v3.items[1].examples).toEqual([{ text: 'Casa.', fr: 'La maison.' }])
  })
})
