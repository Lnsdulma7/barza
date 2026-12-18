// Contrôle automatique : aucune question ne doit contenir ou révéler la réponse attendue.
// Cause du bug de départ (2026-12-16) : le champ `fr` de certains mots contenait la forme roumaine
// (« ressembler : a semăna cu… »), et il sert d'énoncé dans « Traduis en roumain ».
// On génère les questions avec les vrais moteurs, sur tout le contenu, et on cherche la réponse dans l'énoncé.
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import famille from '../content/packs/core.b1.famille-quotidien.json'
import histoires from '../content/packs/core.b1.histoires-1.json'
import grammaire from '../content/packs/core.b1.grammaire-1.json'
import conjs from '../content/packs/core.b1.conjugaisons-1.json'
import marchesFile from '../content/marches/marches-1.json'
import placement from '../content/placement/test-positionnement.json'
import scenes1 from '../content/scenes/scenes-1.json'
import scenes2 from '../content/scenes/scenes-2.json'
import scenes3 from '../content/scenes/scenes-3.json'
import scenes4 from '../content/scenes/scenes-4.json'
import type { ExerciseItem, Pack, VerbItem } from '../src/engine/content-types'
import type { CardItem } from '../src/engine/packs'
import { revealsAnswer } from '../src/engine/leak'
import { buildQuestion, kindsFor, normalize, seededRng, QUIZ_KINDS, type Question } from '../src/engine/quiz'
import { toQuestion } from '../src/engine/grammar'
import { choiceQuestion, slots, TENSES, hasTense } from '../src/engine/conj'
import { conjQuestions, gramQuestions, type MarchesFile } from '../src/engine/marches'
import { buildJourExercises, type Scene, type ScenesFile } from '../src/engine/jour'
import { buildTrous } from '../src/engine/jeu'

const reveals = revealsAnswer

/** Lettres propres au roumain : un énoncé français n'en contient pas (â et î existent en français). */
const RO_ONLY = /[ăășțşţ]/i

const cards = [...(famille as unknown as Pack).items, ...(histoires as unknown as Pack).items].filter(
  (i): i is CardItem => i.type === 'vocab' || i.type === 'phrase',
)
const exercises = [...(grammaire as unknown as Pack).items, ...(conjs as unknown as Pack).items].filter(
  (i): i is ExerciseItem => i.type === 'exercise',
)
const verbs = (conjs as unknown as Pack).items.filter((i): i is VerbItem => i.type === 'verb')
const scenes = [scenes1, scenes2, scenes3, scenes4].flatMap((f) => (f as unknown as ScenesFile).scenes)

const fails = (list: string[]) => expect(list, list.join('\n')).toEqual([])

describe('contenu : le français d\'un mot ne contient pas son roumain', () => {
  it('fr ne révèle ni le mot, ni ses variantes', () => {
    const bad: string[] = []
    for (const c of cards) {
      const answers = [c.ro, ...(c.alt ?? []).map((a) => a.ro)]
      if (answers.some((a) => reveals(c.fr, a)) || RO_ONLY.test(c.fr)) bad.push(`${c.id} : « ${c.fr} » contient « ${c.ro} »`)
    }
    fails(bad)
  })
})

describe('quiz : tous les types, tous les mots', () => {
  it('aucun énoncé ne révèle la réponse', () => {
    const bad: string[] = []
    const rng = seededRng(7)
    for (const c of cards) {
      for (const kind of kindsFor(c, cards)) {
        for (let extra = 0; extra <= 2; extra++) {
          const q: Question = buildQuestion(c, kind, cards, rng, `${c.id}:${kind}`, { extra })
          const shownFr = [q.instruction, q.promptLang === 'fr' ? q.prompt : '', q.cloze?.translation ?? ''].join(' | ')
          if ((kind === 'taper' || kind === 'qcm-fr-ro') && RO_ONLY.test(q.prompt)) bad.push(`${c.id} [${kind}] énoncé « ${q.prompt} » contient du roumain`)
          if (kind === 'taper' || kind === 'qcm-fr-ro') {
            for (const a of q.accepted ?? [q.answer]) if (reveals(shownFr, a)) bad.push(`${c.id} [${kind}] « ${shownFr} » révèle « ${a} »`)
          }
          if (kind === 'trous' && reveals(q.cloze!.translation, q.answer)) bad.push(`${c.id} [trous] traduction révèle « ${q.answer} »`)
          if (kind === 'trous' && q.answer.length > 2 && q.prompt.includes(q.answer)) bad.push(`${c.id} [trous] le trou laisse « ${q.answer} »`)
          // QCM roumain → français : le français n'a pas à répéter le mot de l'énoncé.
          if (kind === 'qcm-ro-fr') for (const ch of q.choices ?? []) if (reveals(ch, q.prompt)) bad.push(`${c.id} [qcm-ro-fr] choix « ${ch} » répète « ${q.prompt} »`)
        }
      }
    }
    expect(QUIZ_KINDS.length).toBe(5)
    fails([...new Set(bad)])
  })
})

describe('grammaire et conjugaison : exercices écrits', () => {
  it('consigne et traduction ne donnent pas la réponse', () => {
    const bad: string[] = []
    const rng = seededRng(3)
    for (const ex of exercises) {
      const q = toQuestion(ex, rng)
      if (!q) continue
      const shown = [q.instruction, q.translation ?? ''].join(' | ')
      for (const a of q.accepted) if (a.length >= 4 && reveals(shown, a)) bad.push(`${ex.id} [${ex.kind}] « ${shown} » révèle « ${a} »`)
      // Transformer, corriger : l'énoncé ne doit pas déjà être la réponse.
      if (ex.kind === 'transform' || ex.kind === 'error-spot') {
        if (q.accepted.some((a) => normalize(a) === normalize(q.prompt))) bad.push(`${ex.id} : l'énoncé est déjà la réponse`)
      }
      // Phrase à trou : le trou doit être vide dans l'énoncé affiché.
      if (q.cloze && q.cloze.before + q.cloze.after === ex.prompt) bad.push(`${ex.id} : pas de trou`)
    }
    fails(bad)
  })

  it('conjugaison à choix : la phrase de l\'énoncé ne contient pas la réponse', () => {
    const bad: string[] = []
    for (const ex of exercises.filter((e) => e.kind === 'choice' && e.id.startsWith('ex.conj.'))) {
      const q = choiceQuestion(ex, seededRng(1))
      const shown = `${q.before} ${q.after} ${q.fr}`
      for (const a of q.accepted) if (reveals(shown, a)) bad.push(`${ex.id} : « ${shown} » révèle « ${a} »`)
      if (q.answerIndex < 0) bad.push(`${ex.id} : bonne réponse absente des choix`)
    }
    fails(bad)
  })

  it('tableaux, sprint, roulette, boss : le sens français ne contient pas de roumain', () => {
    // L'infinitif est donné par construction (on le conjugue) : seul le sens français doit rester du français.
    const bad = verbs.filter((v) => RO_ONLY.test(v.fr)).map((v) => `${v.id} : « ${v.fr} »`)
    fails(bad)
  })
})

describe('marches (grammaire et conjugaison pas à pas)', () => {
  const file = marchesFile as unknown as MarchesFile
  const vmap = new Map(verbs.map((v) => [v.id, v]))
  it('le sens en français et l\'étiquette ne donnent pas la réponse, le trou est vide', () => {
    const bad: string[] = []
    const rng = seededRng(11)
    const all = [...file.grammaire.flatMap((m) => gramQuestions(m, rng)), ...file.conjugaison.flatMap((m) => conjQuestions(m, vmap, rng))]
    for (const q of all) {
      const shown = `${q.fr} ${q.label ?? ''}`
      if (q.phase === 'autre') continue // formats « Autrement » : pas de trou
      if (!q.ro.includes('___')) bad.push(`${q.key} : pas de trou dans « ${q.ro} »`)
      if (q.itemId.startsWith('marche:') && RO_ONLY.test(q.fr)) bad.push(`${q.key} : sens « ${q.fr} » contient du roumain`)
      for (const a of q.accepted) if (a.length >= 4 && reveals(q.itemId.startsWith('marche:') ? shown : q.label ?? '', a)) bad.push(`${q.key} : « ${shown} » révèle « ${a} »`)
      if (q.itemId.startsWith('marche:') && reveals(q.ro.replace('___', ''), q.answer) && q.answer.length >= 4) bad.push(`${q.key} : « ${q.ro} » contient déjà « ${q.answer} »`)
    }
    fails(bad)
  })
})

describe('session du jour et jeu du début', () => {
  const pool = cards
  it('exercices des mots du jour : l\'énoncé ne révèle pas la réponse', () => {
    const bad: string[] = []
    for (const scene of scenes as Scene[]) {
      const fresh = scene.words.map((id) => pool.find((c) => c.id === id)).filter((c): c is CardItem => !!c)
      for (let seed = 1; seed <= 5; seed++) {
        for (const ex of buildJourExercises(fresh, pool, seededRng(seed), scene)) {
          if (ex.kind === 'qcm-fr-ro') {
            const a = ex.choices[ex.answerIndex]
            if (reveals(ex.prompt, a) || RO_ONLY.test(ex.prompt)) bad.push(`${scene.id} [qcm-fr-ro] « ${ex.prompt} » révèle « ${a} »`)
          }
          if (ex.kind === 'trous') {
            const a = ex.choices[ex.answerIndex]
            if (reveals(ex.fr, a)) bad.push(`${scene.id} [trous] « ${ex.fr} » révèle « ${a} »`)
          }
          if (ex.kind === 'ecoute') for (const ch of ex.choices) if (reveals(ch, ex.speak)) bad.push(`${scene.id} [ecoute] choix « ${ch} » répète « ${ex.speak} »`)
        }
      }
    }
    fails([...new Set(bad)])
  })

  it('« Rejouer la scène » : l\'énoncé ne révèle pas le mot à retrouver', () => {
    const bad: string[] = []
    const byId = new Map(pool.map((c) => [c.id, c]))
    const rounds = buildTrous([...byId.keys()], byId, pool, scenes as Scene[], seededRng(5))
    for (const r of rounds) {
      const shown = r.mode === 'qcm' ? r.fr : r.fr
      if (reveals(shown, r.answer)) bad.push(`${r.itemId} [${r.mode}] « ${shown} » révèle « ${r.answer} »`)
      if (r.mode === 'phrase' && `${r.before}${r.after}`.includes(r.answer) && !r.before.trim() && !r.after.trim()) bad.push(`${r.itemId} : pas de trou`)
    }
    fails([...new Set(bad)])
  })
})

describe('test de positionnement', () => {
  it('ni la consigne, ni la phrase, ni la traduction ne donnent la bonne réponse', () => {
    const bad: string[] = []
    const t = placement as unknown as { blocks: { id: string; questions: { id: string; instruction: string; ro: string; fr?: string; answer: string; distractors: string[] }[] }[] }
    for (const b of t.blocks) {
      for (const q of b.questions) {
        const ro = q.ro.replace(/\*\*/g, '')
        const shown = `${q.instruction} ${q.fr ?? ''}`
        // Grammaire / verbes : réponse en roumain, à insérer dans le trou (« ____ »).
        if (q.ro.includes('____')) {
          if (reveals(shown, q.answer)) bad.push(`${q.id} : « ${shown} » révèle « ${q.answer} »`)
        } else if (b.id !== 'ecoute') {
          // Vocabulaire : la bonne réponse est du français ; le roumain affiché ne doit pas la contenir.
          if (reveals(`${shown} ${ro}`, q.answer) && q.answer.length >= 5 && !/^\s*$/.test(q.answer)) bad.push(`${q.id} : l'énoncé contient « ${q.answer} »`)
        }
        if (new Set([q.answer, ...q.distractors]).size !== q.distractors.length + 1) bad.push(`${q.id} : doublon dans les choix`)
      }
    }
    fails(bad)
  })
})
