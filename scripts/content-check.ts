// Contrôles du contenu (bloquants au build). Voir le doc de schéma, section « Contrôles automatiques ».
import Ajv from 'ajv'
import schema from '../content/schema/pack-1.schema.json' with { type: 'json' }
import { ID_PREFIX, type ContentItem, type Pack } from '../src/engine/content-types.ts'

export interface Problem {
  pack: string
  item?: string
  message: string
}

const ajv = new Ajv({ allErrors: true, strict: false })
const validateSchema = ajv.compile(schema)

const CEDILLA = /[şţŞŢ]/u

/** Toutes les chaînes d'un objet, avec leur chemin. */
function* strings(value: unknown, path = ''): Generator<[string, string]> {
  if (typeof value === 'string') yield [path, value]
  else if (Array.isArray(value)) for (let i = 0; i < value.length; i++) yield* strings(value[i], `${path}[${i}]`)
  else if (value && typeof value === 'object')
    for (const [k, v] of Object.entries(value)) yield* strings(v, path ? `${path}.${k}` : k)
}

/** IDs cités par un élément (renvois à vérifier). */
function references(item: ContentItem): string[] {
  const refs = [...(item.see ?? [])]
  if (item.type === 'lesson') {
    refs.push(...item.exercises, ...(item.before ?? []))
    if (item.boss) refs.push(item.boss)
  }
  if (item.type === 'culture') refs.push(...(item.vocab ?? []))
  if (item.type === 'story')
    for (const s of item.sentences) for (const t of s.tokens ?? []) if (t.ref) refs.push(t.ref)
  return refs
}

function checkRoleplay(item: Extract<ContentItem, { type: 'roleplay' }>): string[] {
  const out: string[] = []
  const ids = Object.keys(item.nodes)
  if (!item.nodes[item.start]) return [`nœud de départ « ${item.start} » absent`]
  for (const [id, node] of Object.entries(item.nodes))
    for (const c of node.choices)
      if (c.next !== null && !item.nodes[c.next]) out.push(`le nœud « ${id} » mène à « ${c.next} », absent`)
  // Atteignabilité depuis le départ.
  const seen = new Set<string>()
  const stack = [item.start]
  while (stack.length) {
    const id = stack.pop()!
    if (seen.has(id) || !item.nodes[id]) continue
    seen.add(id)
    for (const c of item.nodes[id].choices) if (c.next) stack.push(c.next)
  }
  for (const id of ids) if (!seen.has(id)) out.push(`nœud « ${id} » inatteignable`)
  // Chaque nœud doit pouvoir mener à une fin (choix null ou nœud sans choix).
  const canEnd = new Map<string, boolean>()
  const ends = (id: string, path: Set<string>): boolean => {
    if (canEnd.has(id)) return canEnd.get(id)!
    if (path.has(id)) return false
    const node = item.nodes[id]
    if (!node) return false
    path.add(id)
    const r = node.choices.length === 0 || node.choices.some((c) => c.next === null || ends(c.next, path))
    path.delete(id)
    canEnd.set(id, r)
    return r
  }
  for (const id of ids) if (seen.has(id) && !ends(id, new Set())) out.push(`depuis « ${id} », aucun chemin ne mène à une fin`)
  return out
}

/** Cohérence d'un exercice rédigé (voir ExerciseItem dans content-types.ts). */
export function checkExercise(item: Extract<ContentItem, { type: 'exercise' }>): string[] {
  const out: string[] = []
  const norm = (s: string) => s.normalize('NFC').toLowerCase().replace(/[.,!?;:«»"]/g, '').trim()
  const first = item.accept['1'] ?? []
  if (item.kind === 'cloze') {
    const holes = item.prompt.match(/\{\{.+?\}\}/g) ?? []
    if (holes.length !== 1) out.push(`phrase à trous : ${holes.length} trou(s) au lieu de 1`)
    if (!first.length) out.push('phrase à trous : accept["1"] manquant')
    else if (holes[0] && norm(holes[0].slice(2, -2)) !== norm(first[0])) out.push('phrase à trous : le trou et accept["1"][0] diffèrent')
  }
  if (item.kind === 'choice' && !item.options) out.push('choix : options manquantes')
  if (item.options) {
    const good = item.options.filter((o) => first.some((a) => norm(a) === norm(o)))
    if (good.length !== 1) out.push(`options : ${good.length} bonne(s) réponse(s) au lieu de 1`)
    if (new Set(item.options.map(norm)).size !== item.options.length) out.push('options en double')
  }
  if (item.kind === 'error-spot') {
    const words = item.prompt.split(/\s+/).map(norm)
    const faux = item.accept.faux ?? []
    if (!faux.length || !(item.accept.correct ?? []).length) out.push('repérage d\'erreur : accept.faux et accept.correct sont requis')
    for (const f of faux) if (!words.includes(norm(f))) out.push(`repérage d'erreur : « ${f} » absent de la phrase`)
  }
  if (item.kind === 'order' && first.length && norm(first[0]) !== norm(item.prompt)) out.push('ordre : accept["1"][0] doit être la phrase du prompt')
  if (['transform', 'order'].includes(item.kind) && !first.length) out.push('accept["1"] manquant')
  return out
}

/**
 * Vérifie un ensemble de packs.
 * `previousIds` : IDs publiés dans les versions précédentes (aucun ne doit disparaître).
 */
export function checkPacks(packs: Pack[], previousIds: Iterable<string> = []): Problem[] {
  const problems: Problem[] = []
  const allIds = new Map<string, string>()
  const packIds = new Set<string>()

  for (const pack of packs) {
    const pid = pack?.pack?.id ?? '(sans id)'
    if (!validateSchema(pack)) {
      for (const e of validateSchema.errors ?? [])
        problems.push({ pack: pid, message: `schéma : ${e.instancePath || '/'} ${e.message}` })
      continue
    }
    if (packIds.has(pid)) problems.push({ pack: pid, message: 'pack en double' })
    packIds.add(pid)

    for (const [path, s] of strings(pack)) {
      if (CEDILLA.test(s)) problems.push({ pack: pid, message: `cédille interdite (ş ţ) dans ${path} : « ${s} »` })
      if (s !== s.normalize('NFC')) problems.push({ pack: pid, message: `texte non normalisé NFC dans ${path}` })
    }

    for (const item of pack.items) {
      const prefix = ID_PREFIX[item.type]
      if (!item.id.startsWith(prefix))
        problems.push({ pack: pid, item: item.id, message: `l'ID d'un élément « ${item.type} » doit commencer par « ${prefix} »` })
      if (allIds.has(item.id))
        problems.push({ pack: pid, item: item.id, message: `ID déjà utilisé dans le pack ${allIds.get(item.id)}` })
      allIds.set(item.id, pid)
      if (item.type === 'roleplay')
        for (const m of checkRoleplay(item)) problems.push({ pack: pid, item: item.id, message: m })
      if (item.type === 'exercise')
        for (const m of checkExercise(item)) problems.push({ pack: pid, item: item.id, message: m })
    }
  }

  for (const pack of packs) {
    if (!pack?.items) continue
    const pid = pack.pack.id
    for (const req of pack.pack.requires ?? [])
      if (!packIds.has(req)) problems.push({ pack: pid, message: `pack requis absent : ${req}` })
    for (const item of pack.items)
      for (const ref of references(item))
        if (!allIds.has(ref)) problems.push({ pack: pid, item: item.id, message: `renvoi vers un ID inexistant : ${ref}` })
  }

  for (const id of previousIds)
    if (!allIds.has(id))
      problems.push({ pack: '(historique)', item: id, message: 'ID publié puis supprimé : le passer en "deprecated": true au lieu de le retirer' })

  return problems
}
