import { describe, expect, it } from 'vitest'
import { State } from 'ts-fsrs'
import pack from '../content/packs/core.b1.famille-quotidien.json'
import scenes1 from '../content/scenes/scenes-1.json'
import scenes2 from '../content/scenes/scenes-2.json'
import scenes3 from '../content/scenes/scenes-3.json'
import scenes4 from '../content/scenes/scenes-4.json'
import { newCard, type StoredCard } from '../src/engine/srs'
import { advanceSession, startSession } from '../src/engine/queue'
import { normalize, seededRng } from '../src/engine/quiz'
import type { CardItem } from '../src/engine/packs'
import {
  buildComprehension, buildJourExercises, pickSpeakLines, PARLER_LINES, checkScenes, COMPR_MAX, LISTENING_KINDS, cheminBump, cheminStep, cheminToday, exItems, JOUR_DUE_MAX, JOUR_EXERCISES,
  lineSegments, pickScene, plainLine, planJour, shortFr, type ScenesFile,
} from '../src/engine/jour'
import { themeOf, themesDesRaisons } from '../src/engine/themes-raisons'
import { scenesOfLang } from '../src/db/jour-data'

const SCENES_RO = await scenesOfLang('ro')
const SCENES_EN = await scenesOfLang('en')

const items = (pack as { items: CardItem[] }).items
const byId = new Map(items.map((i) => [i.id, i]))
const file: ScenesFile = { ...(scenes1 as ScenesFile), scenes: [scenes1, scenes2, scenes3, scenes4].flatMap((f) => (f as ScenesFile).scenes) }
const now = new Date('2026-12-11T10:00:00')

function allNew(): StoredCard[] {
  return items.flatMap((it, i) => [newCard(it.id, 'rec', new Date(now.getTime() + i)), newCard(it.id, 'prod', new Date(now.getTime() + i))])
}
function seen(c: StoredCard, dueInDays = 3): StoredCard {
  return { ...c, state: State.Review, reps: 2, stability: 4, due: new Date(now.getTime() + dueInDays * 86_400_000) }
}

describe('scènes', () => {
  it('le fichier des scènes passe tous les contrôles', () => {
    expect(checkScenes(file, byId)).toEqual([])
    expect(file.scenes).toHaveLength(38)
  })

  it('détecte crochets en trop, mots absents et cédilles', () => {
    const bad: ScenesFile = { ...file, scenes: [{ ...file.scenes[0], lines: [{ who: 'andrei', ro: 'Un [naş] și [fin]', fr: '', refs: ['voc.famille.nas'] }] }] }
    const errs = checkScenes(bad, byId).join('\n')
    expect(errs).toMatch(/2 crochet/)
    expect(errs).toMatch(/cédille/)
    expect(errs).toMatch(/n'apparaît dans aucune réplique/)
  })

  it('découpe une réplique en segments et retire les crochets', () => {
    const l = { ro: '[Nașul] tău și [nașa] ta.', refs: ['a', 'b'] }
    expect(lineSegments(l)).toEqual([{ t: 'Nașul', ref: 'a' }, { t: ' tău și ' }, { t: 'nașa', ref: 'b' }, { t: ' ta.' }])
    expect(plainLine(l.ro)).toBe('Nașul tău și nașa ta.')
  })

  it('traduction courte', () => {
    expect(shortFr('parrain (de baptême ou de mariage)')).toBe('parrain')
    expect(shortFr('neveu ; petit-fils')).toBe('neveu')
    expect(shortFr('compère : le parrain de son enfant')).toBe('compère')
  })

  it('réplique à trous : propositions à la même casse', () => {
    const scene = file.scenes[0]
    for (let seed = 1; seed <= 40; seed++) {
      for (const e of buildJourExercises(scene.words.map((w) => byId.get(w)!), items, seededRng(seed), scene)) {
        if (e.kind !== 'trous') continue
        const caps = e.choices.map((c) => c.charAt(0) === c.charAt(0).toLocaleUpperCase('ro'))
        expect(new Set(caps).size).toBe(1)
      }
    }
  })
})

describe('plan de la session du jour', () => {
  it('prend la première scène dont les mots sont neufs', () => {
    const p = pickScene(file.scenes, allNew(), new Set())
    expect(p?.scene.id).toBe('scene.famille.nunta')
    expect(p?.fresh).toHaveLength(5)
  })

  it('saute une scène faite ou dont presque tous les mots sont déjà vus', () => {
    const first = file.scenes[0]
    const cards = allNew().map((c) => (first.words.slice(0, 3).includes(c.itemId) ? seen(c) : c))
    expect(pickScene(file.scenes, cards, new Set())?.scene.id).toBe(file.scenes[1].id)
    expect(pickScene(file.scenes, allNew(), new Set([first.id]))?.scene.id).toBe(file.scenes[1].id)
    // Il reste 2 mots neufs (< 3) : scène sautée ; avec 1 seul mot vu, elle reste proposée, avec 4 mots.
    const one = allNew().map((c) => (c.itemId === first.words[0] ? seen(c) : c))
    expect(pickScene(file.scenes, one, new Set())?.fresh).toHaveLength(4)
  })

  it('échauffement : 10 cartes dues au plus, aucune pour « Encore 5 mots »', () => {
    const cards = allNew().map((c, i) => (i < 40 && c.direction === 'rec' ? seen(c, -1) : c))
    const p = planJour(cards, now, { scenes: file.scenes, doneScenes: new Set() })
    expect(p.due).toHaveLength(JOUR_DUE_MAX)
    expect(planJour(cards, now, { scenes: file.scenes, doneScenes: new Set(), warmup: false }).due).toHaveLength(0)
  })

  it('sans scène disponible : les 5 prochains mots nouveaux', () => {
    const p = planJour(allNew(), now, { scenes: file.scenes, doneScenes: new Set(file.scenes.map((s) => s.id)) })
    expect(p.scene).toBeUndefined()
    expect(p.fresh).toHaveLength(5)
  })
})

describe('échauffement : une carte ratée revient une seule fois', () => {
  it('fin garantie même si on rate toujours', () => {
    const a = seen(newCard('voc.x.a', 'rec', now), -1)
    const b = seen(newCard('voc.x.b', 'rec', now), -1)
    let s = startSession([a.id, b.id])
    let n = 0
    while (s.queue.length && n < 20) {
      const head = s.queue[0] === a.id ? a : b
      s = advanceSession(s, { ...head, state: State.Relearning, due: now }, true, now, { once: true })
      n++
    }
    expect(n).toBe(4)
    expect(s.failed).toEqual([a.id, b.id])
  })

  it('une carte réussie ne revient pas', () => {
    const a = seen(newCard('voc.x.a', 'rec', now), -1)
    const s = advanceSession(startSession([a.id]), { ...a, state: State.Relearning, due: now }, false, now, { once: true })
    expect(s.queue).toEqual([])
  })
})

describe('exercices des mots du jour', () => {
  const scene = file.scenes[0]
  const fresh = scene.words.map((w) => byId.get(w)!)

  it('9 exercices variés, chaque mot travaillé hors des paires', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const ex = buildJourExercises(fresh, items, seededRng(seed), scene)
      expect(ex).toHaveLength(JOUR_EXERCISES)
      expect(new Set(ex.map((e) => e.kind)).size).toBeGreaterThanOrEqual(4)
      const solo = new Set(ex.filter((e) => e.kind !== 'paires').flatMap(exItems))
      for (const w of scene.words) expect(solo.has(w)).toBe(true)
      expect(new Set(ex.map((e) => e.key)).size).toBe(ex.length)
    }
  })

  it('les QCM ont 4 propositions distinctes dont la bonne', () => {
    for (let seed = 1; seed <= 30; seed++) {
      for (const e of buildJourExercises(fresh, items, seededRng(seed), scene)) {
        if (e.kind === 'ecoute' || e.kind === 'qcm-prod' || e.kind === 'trous') {
          expect(new Set(e.choices).size).toBe(e.choices.length)
          expect(e.choices.length).toBeGreaterThanOrEqual(3)
          expect(e.answerIndex).toBeGreaterThanOrEqual(0)
        }
        if (e.kind === 'trous') expect(e.before + e.choices[e.answerIndex] + e.after).toBe(plainLine(scene.lines.find((l) => plainLine(l.ro) === e.before + e.choices[e.answerIndex] + e.after)!.ro))
        if (e.kind === 'ordre') expect([...e.tiles].sort()).toEqual([...e.words].sort())
      }
    }
  })

  it('fonctionne pour toutes les scènes et sans scène', () => {
    for (const sc of file.scenes) {
      const f = sc.words.map((w) => byId.get(w)!)
      expect(buildJourExercises(f, items, seededRng(3), sc)).toHaveLength(JOUR_EXERCISES)
    }
    expect(buildJourExercises(fresh, items, seededRng(3))).toHaveLength(JOUR_EXERCISES)
  })
})

describe('chemin du jour', () => {
  it('session du jour, puis 2 leçons, puis le quiz', () => {
    let c = cheminToday(undefined, '2026-12-11')
    expect(cheminStep(c)).toBe('jour')
    c = cheminBump(c, '2026-12-11', 'jour')
    expect(cheminStep(c)).toBe('apprendre')
    c = cheminBump(c, '2026-12-11', 'apprendre')
    expect(cheminStep(c)).toBe('apprendre')
    c = cheminBump(c, '2026-12-11', 'apprendre')
    expect(cheminStep(c)).toBe('quiz')
    c = cheminBump(c, '2026-12-11', 'quiz')
    expect(cheminStep(c)).toBe('fini')
    // Le lendemain, tout repart à zéro.
    expect(cheminStep(cheminToday(c, '2026-12-12'))).toBe('jour')
  })
})

describe('compréhension de la scène (temps 3)', () => {
  it('pour chaque scène : questions sur des répliques avec un mot du jour, bonne traduction et choix distincts', () => {
    for (const scene of file.scenes) {
      for (let seed = 1; seed <= 5; seed++) {
        const qs = buildComprehension(scene, scene.words, seededRng(seed))
        expect(qs.length).toBeGreaterThanOrEqual(1)
        expect(qs.length).toBeLessThanOrEqual(COMPR_MAX)
        for (const q of qs) {
          if (q.kind !== 'compr') throw new Error('type inattendu')
          const line = scene.lines.find((l) => plainLine(l.ro) === q.ro)
          expect(line).toBeDefined()
          expect(q.choices[q.answerIndex]).toBe(line!.fr)
          expect(new Set(q.choices).size).toBe(q.choices.length)
          expect(q.choices.length).toBeGreaterThanOrEqual(3)
          expect(scene.words).toContain(q.itemId)
        }
        expect(new Set(qs.map((q) => q.kind === 'compr' && q.ro)).size).toBe(qs.length)
      }
    }
  })
  it('mots du jour partiels : seules les répliques avec un mot du jour, sur ces mots', () => {
    const scene = file.scenes[0]
    const fresh = scene.words.slice(0, 2)
    for (let seed = 1; seed <= 10; seed++) {
      for (const q of buildComprehension(scene, fresh, seededRng(seed))) expect(fresh).toContain(q.kind === 'compr' ? q.itemId : '')
    }
  })
  it('scène trop courte : aucune question plutôt qu’un QCM à 2 choix', () => {
    const scene = { ...file.scenes[0], lines: file.scenes[0].lines.slice(0, 2) }
    expect(buildComprehension(scene, scene.words, seededRng(1))).toEqual([])
  })
})

describe('Construire : taper et dictée', () => {
  const scene = file.scenes[0]
  const fresh = scene.words.map((w) => byId.get(w)!)
  it('chaque session a 2 exercices à taper et 2 dictées, avec réponse acceptée', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const ex = buildJourExercises(fresh, items, seededRng(seed), scene)
      expect(ex.filter((e) => e.kind === 'taper')).toHaveLength(2)
      expect(ex.filter((e) => e.kind === 'dictee')).toHaveLength(2)
      for (const e of ex) {
        if (e.kind !== 'taper' && e.kind !== 'dictee') continue
        expect(e.accepted.length).toBeGreaterThan(0)
        expect(e.accepted).toContain(normalize(e.answer))
      }
    }
  })
  it('les exercices d’écoute sont ceux que « Je ne peux pas écouter » écarte', () => {
    expect(LISTENING_KINDS).toEqual(['ecoute', 'dictee'])
  })
  it('sans écoute, il reste au moins 5 exercices jouables', () => {
    const ex = buildJourExercises(fresh, items, seededRng(4), scene)
    expect(ex.filter((e) => !LISTENING_KINDS.includes(e.kind)).length).toBeGreaterThanOrEqual(5)
  })
})

describe('Parler : répliques à répéter (temps 5)', () => {
  it('2 répliques au plus, dans l’ordre de la scène, de préférence avec un mot du jour', () => {
    for (const scene of file.scenes) {
      const picked = pickSpeakLines(scene, scene.words)
      expect(picked.length).toBeGreaterThanOrEqual(1)
      expect(picked.length).toBeLessThanOrEqual(PARLER_LINES)
      const idx = picked.map((l) => scene.lines.indexOf(l))
      expect(idx).toEqual([...idx].sort((a, b) => a - b))
      for (const l of picked) expect(l.refs.some((r) => scene.words.includes(r))).toBe(true)
    }
  })
  it('sans mot du jour, des répliques quelconques', () => {
    expect(pickSpeakLines(file.scenes[0], []).length).toBe(PARLER_LINES)
  })
})

const scenesCards = (scenes: { words: string[] }[]) => [...new Set(scenes.flatMap((s) => s.words))].map((id) => newCard(id, 'rec', now))

describe('raisons d\'apprendre → vocabulaire', () => {
  const themes = themesDesRaisons(['voyage'])
  it('lit le thème d\'un élément', () => {
    expect(themeOf('voc.famille.nas')).toBe('famille')
    expect(themeOf('voc.en.travail.boss')).toBe('travail')
  })
  it('choisit d\'abord une scène du thème aimé', () => {
    const p = pickScene(SCENES_RO, scenesCards(SCENES_RO), new Set(), undefined, themes)
    expect(p?.scene.id.split('.')[1]).toBe('marche')
  })
  it('ne saute jamais de palier', () => {
    const p = pickScene(SCENES_EN, scenesCards(SCENES_EN), new Set(), undefined, themesDesRaisons(['travail']))
    expect(p?.scene.bande).toBe(0)
    expect(p?.scene.id).toBe(SCENES_EN[0].id)
  })
  it('sans scène : thème préféré au niveau en cours seulement, mots ajoutés devant', () => {
    const carte = (id: string, i: number) => newCard(id, 'rec', new Date(now.getTime() + i))
    const cartes = [carte('voc.en.maison.a', 0), carte('voc.en.voyage.b', 1), carte('voc.en.travail2.c', 2), carte('voc.en.travail.d', 3), { ...carte('voc.en.corps.e', 4), picked: true }]
    const niveau = (id: string) => (id.includes('travail2') ? 'B1' : 'A1')
    const p = planJour(cartes, now, { scenes: [], doneScenes: new Set(), themes: themesDesRaisons(['travail']), niveau })
    expect(p.fresh).toEqual(['voc.en.corps.e', 'voc.en.travail.d', 'voc.en.maison.a', 'voc.en.voyage.b', 'voc.en.travail2.c'])
  })
  it('sans raisons, rien ne change', () => {
    expect(pickScene(SCENES_RO, scenesCards(SCENES_RO), new Set(), undefined, themesDesRaisons([]))?.scene.id).toBe(SCENES_RO[0].id)
  })
})
