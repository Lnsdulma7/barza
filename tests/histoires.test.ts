import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import type { Pack } from '../src/engine/content-types'
import { addableRefs, checkStories, modelBars, nbHyphen, peaks, plain, prepareQuestions, segments, sentences, shadowCount, shadowLines, shadowRef, storyLei, wordCount, type StoriesFile } from '../src/engine/histoires'
import { cardsToCreate, indexItems } from '../src/engine/packs'
import { todayQueue } from '../src/engine/queue'
import { newCard } from '../src/engine/srs'
import { attemptBase, scoreDay } from '../src/engine/xp'
import { seededRng } from '../src/engine/quiz'
import { BarzaDB } from '../src/db/db'
import { addStoryWords, deleteStoryRecordings, rateRecording, finishShadow, finishStory, saveRecording, saveShadow, storyRecordings, wordStates, loadStoriesProgress, recordStoryAnswer, saveStoryPos, touchWord } from '../src/db/histoires-data'
import { BACKUP_TABLES } from '../src/db/backup'
import { collectEvents } from '../src/db/xp-data'
import { syncEmbeddedPacks } from '../src/db/reviews'

const load = (f: string) => JSON.parse(readFileSync(f, 'utf8'))
const file: StoriesFile = load('content/histoires/histoires-b1-1.json')
const core: Pack = load('content/packs/core.b1.famille-quotidien.json')
const hist: Pack = load('content/packs/core.b1.histoires-1.json')
const ids = new Set([...core.items, ...hist.items].map((i) => i.id))
const story = file.stories[1]

let n = 0
const fresh = async () => {
  const base = new BarzaDB(`hist-test-${n++}`)
  await base.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 0, freezes: 0, dailyGoal: 40 })
  await syncEmbeddedPacks([core, hist], base, new Date(2026, 11, 1))
  return base
}

describe('contenu des histoires', () => {
  it('8 histoires B1 valides (mots, renvois, questions, preuves, virgules)', () => {
    expect(file.stories).toHaveLength(8)
    expect(checkStories(file, ids)).toEqual([])
  })
  it('150 à 250 mots chacune', () => {
    for (const s of file.stories) {
      expect(wordCount(s)).toBeGreaterThanOrEqual(150)
      expect(wordCount(s)).toBeLessThanOrEqual(250)
    }
  })
  it('chaque mot du pack des histoires sert dans une histoire', () => {
    const used = new Set(file.stories.flatMap((s) => Object.values(s.words).flatMap((w) => (w.ref ? [w.ref] : []))))
    for (const it of hist.items) expect(used.has(it.id)).toBe(true)
  })
  it('détecte un mot entre crochets sans traduction et une preuve absente', () => {
    const bad: StoriesFile = { ...file, stories: [{ ...story, blocks: [{ ro: 'Un [cuvânt] nou.', fr: 'Un mot nouveau.', title: 'Titre' }], words: {}, questions: story.questions }] }
    const errs = checkStories(bad, ids)
    expect(errs.some((e) => e.includes('sans traduction'))).toBe(true)
    expect(errs.some((e) => e.includes('preuve absente'))).toBe(true)
  })
})

describe('découpage du texte', () => {
  it('mots touchables avec leur clé en minuscules, traits d’union insécables', () => {
    const segs = segments('[Nu vă supărați], Andrei i-a dat [roșii].')
    expect(segs.filter((s) => s.key).map((s) => s.key)).toEqual(['nu vă supărați', 'roșii'])
    expect(segs.map((s) => s.t).join('')).toBe('Nu vă supărați, Andrei i‑a dat roșii.')
    expect(nbHyphen('s-o vezi')).toBe('s‑o vezi')
  })
  it('français : espaces fines insécables', async () => {
    const { frNb } = await import('../src/engine/histoires')
    expect(frNb('Vous désirez ? « Oui » !')).toBe('Vous désirez\u202f? «\u202fOui\u202f»\u202f!')
  })
  it('titres des parties : titre du paragraphe, puis dialogue avec les noms', async () => {
    const { sectionTitles } = await import('../src/engine/histoires')
    const t = sectionTitles(story.blocks.slice(0, 6), (b) => b.who === 'leo' ? 'Léo' : b.who === 'lilia' ? 'Lilia' : '?')
    expect([...t]).toEqual([[0, 'La liste de courses'], [1, 'Au marché'], [2, 'Dialogue · Lilia et Léo'], [5, 'À l’étal de Lilia']])
  })
  it('phrases pour l’écoute', () => {
    expect(sentences('Bună! Ce doriți? Roșiile sunt [proaspete].')).toEqual(['Bună!', 'Ce doriți?', 'Roșiile sunt proaspete.'])
  })
  it('mots ajoutables : seulement ceux qui ont un élément, sans doublon', () => {
    const cumatra = file.stories.find((s) => s.id === 'hist.b1.la-cumatra-la-cafea')!
    expect(addableRefs(cumatra, ['ăla', 'borcan', 'borcan', 'caise'])).toEqual(['voc.hist.borcan', 'voc.marche.caisa'])
  })
  it('questions mélangées : la bonne réponse reste la première option du fichier', () => {
    for (const q of prepareQuestions(story, seededRng(4))) expect(q.options[q.answer]).toBe(story.questions.find((x) => x.q === q.q)!.options[0])
  })
  it('lei : 2 par bonne réponse à la première lecture seulement', () => {
    expect(storyLei(4, true)).toBe(8)
    expect(storyLei(4, false)).toBe(0)
  })
})

describe('pack « à la demande »', () => {
  it('aucune carte créée d’office, mots exclus de l’index tant qu’ils n’ont pas de carte', () => {
    expect(cardsToCreate(hist, new Set(), new Date())).toEqual([])
    expect(indexItems([core, hist]).has('voc.hist.borcan')).toBe(true)
    expect(indexItems([core, hist], new Set()).has('voc.hist.borcan')).toBe(false)
    expect(indexItems([core, hist], new Set(['voc.hist.borcan'])).has('voc.hist.borcan')).toBe(true)
    expect(indexItems([core, hist], new Set()).has('voc.marche.rosie')).toBe(true)
  })
  it('un mot ajouté depuis une histoire passe avant les autres nouvelles cartes', () => {
    const now = new Date(2026, 11, 11)
    const old = newCard('voc.marche.rosie', 'ro-fr', new Date(2026, 11, 1))
    const picked = { ...newCard('voc.hist.borcan', 'ro-fr', now), picked: true }
    expect(todayQueue([old, picked], now, { newPerDay: 1 }).fresh.map((c) => c.itemId)).toEqual(['voc.hist.borcan'])
  })
})

describe('XP des histoires', () => {
  it('une question rapporte 10 XP de base', () => {
    expect(attemptBase('hist:hist.b1.x#1')).toEqual({ category: 'lecture', base: 10 })
  })
})

describe('histoires en base', () => {
  it('progression : reprise qui ne recule pas, mots touchés sans doublon', async () => {
    const base = await fresh()
    await saveStoryPos(story.id, 3, base)
    await saveStoryPos(story.id, 1, base)
    await touchWord(story.id, 'tarabă', base)
    await touchWord(story.id, 'tarabă', base)
    const p = (await loadStoriesProgress(base))[story.id]
    expect(p.pos).toBe(3)
    expect(p.touched).toEqual(['tarabă'])
  })

  it('ajout aux révisions : cartes « picked » en tête, une carte déjà révisée n’est pas touchée', async () => {
    const base = await fresh()
    expect(await base.cards.get('voc.hist.borcan#ro-fr')).toBeUndefined()
    // roșie a déjà une carte jamais vue : elle passe en tête ; une carte déjà révisée n'est pas touchée.
    const learned = { ...newCard('voc.marche.taraba', 'ro-fr', new Date()), state: 2, reps: 3 }
    await base.cards.put(learned)
    expect(await addStoryWords(['voc.hist.borcan', 'voc.marche.rosie', 'voc.marche.taraba'], new Date(), base)).toBe(2)
    expect((await base.cards.get('voc.hist.borcan#ro-fr'))?.picked).toBe(true)
    expect((await base.cards.get('voc.marche.rosie#ro-fr'))?.picked).toBe(true)
    expect((await base.cards.get('voc.marche.taraba#ro-fr'))?.picked).toBeUndefined()
    expect([...(await wordStates(['voc.hist.borcan', 'voc.hist.plic', 'voc.marche.taraba', 'voc.repas.cina'], base))]).toEqual([
      ['voc.hist.borcan', 'prioritaire'], ['voc.hist.plic', 'aucune'], ['voc.marche.taraba', 'apprise'], ['voc.repas.cina', 'nouvelle'],
    ])
    // Un nouveau démarrage ne crée toujours pas les autres cartes du pack.
    await syncEmbeddedPacks([core, hist], base)
    expect(await base.cards.where('itemId').startsWith('voc.hist.').count()).toBe(1)
  })

  it('fin : lei une seule fois, meilleur score gardé', async () => {
    const base = await fresh()
    const t = new Date(2026, 11, 11, 10)
    expect(await finishStory(story, 3, t, base)).toEqual({ lei: 6, first: true })
    expect(await finishStory(story, 4, new Date(t.getTime() + 1000), base)).toEqual({ lei: 0, first: false })
    const p = (await loadStoriesProgress(base))[story.id]
    expect(p.best).toBe(4)
    expect(p.doneAt).toEqual(t)
    expect((await base.xpLog.toArray()).filter((e) => e.reason === 'lei:histoire').map((e) => e.amount)).toEqual([6])
  })

  it('XP : 10 par bonne réponse, moitié un autre jour pour une question déjà réussie, rien sur une erreur', async () => {
    const base = await fresh()
    const d1 = new Date(2026, 11, 10, 10)
    const d2 = new Date(2026, 11, 11, 10)
    await recordStoryAnswer(story, 0, { correct: true, answer: 'a', expected: 'a' }, d1, base)
    await recordStoryAnswer(story, 1, { correct: false, answer: 'b', expected: 'a' }, d1, base)
    await recordStoryAnswer(story, 0, { correct: true, answer: 'a', expected: 'a' }, d2, base)
    await recordStoryAnswer(story, 1, { correct: true, answer: 'a', expected: 'a' }, new Date(d2.getTime() + 1000), base)
    const ev = await collectEvents(base)
    const day1 = scoreDay(ev.filter((e) => e.at < d2))
    const day2 = scoreDay(ev.filter((e) => e.at >= d2))
    expect(day1.map((a) => a.xp)).toEqual([10, 0])
    expect(day2.map((a) => a.xp)).toEqual([5, 10])
    // Même calcul quand on ne lit que la journée (accueil, bilan).
    expect(scoreDay(await collectEvents(base, d2)).map((a) => a.xp)).toEqual([5, 10])
    expect((await base.errors.toArray()).map((e) => e.kind)).toEqual([`hist:${story.id}#2`])
  })
})

describe('mode Répéter (shadowing, v0.16.2)', () => {
  it('découpe chaque histoire en phrases aux références uniques et stables, sans perdre de texte', () => {
    for (const s of file.stories) {
      const lines = shadowLines(s)
      expect(new Set(lines.map((l) => l.ref)).size).toBe(lines.length)
      expect(lines.length).toBeGreaterThan(10)
      for (const l of lines) {
        expect(l.ref.startsWith(`${s.id}#b`)).toBe(true)
        expect(l.ro).not.toMatch(/[[\]]/)
        // Une phrase reste courte à répéter.
        expect(l.ro.split(/\s+/).length).toBeLessThanOrEqual(25)
      }
      const joined = lines.map((l) => l.ro).join(' ').replace(/\s+/g, '')
      expect(joined).toBe(s.blocks.map((b) => plain(b.ro)).join('').replace(/\s+/g, ''))
    }
    const l0 = shadowLines(story)[0]
    expect(l0.ref).toBe(shadowRef(story.id, 0, 0))
    expect(l0.ref).toBe(`${story.id}#b0.1`)
  })
  it('donne le français seulement aux blocs d’une phrase', () => {
    const lines = shadowLines(story)
    for (const l of lines) {
      const n = lines.filter((x) => x.block === l.block).length
      expect(!!l.fr).toBe(n === 1)
    }
  })
  it('peaks : n barres normalisées, maximum par tranche ; modelBars de même taille', () => {
    expect(peaks([0, 0.2, 0.4, 0.1], 2)).toEqual([0.5, 1])
    expect(peaks([], 3)).toEqual([0, 0, 0])
    expect(peaks([0.5], 4)).toEqual([1, 1, 1, 1])
    const m = modelBars('Bună dimineața! Ce doriți?', 30)
    expect(m).toHaveLength(30)
    expect(Math.max(...m)).toBe(1)
    expect(Math.min(...m)).toBeGreaterThanOrEqual(0)
  })
  it('garde la reprise et les phrases dites, puis pose le repère « répétée » sans XP ni lei', async () => {
    const base = await fresh()
    const [a, b] = shadowLines(story)
    await saveShadow(story.id, 0, a.ref, base)
    await saveShadow(story.id, 1, undefined, base)
    await saveShadow(story.id, 1, a.ref, base)
    let p = (await loadStoriesProgress(base))[story.id]
    expect(p.shadow).toEqual({ pos: 1, said: [a.ref] })
    await saveShadow(story.id, 2, b.ref, base)
    const xpBefore = await base.xpLog.count()
    const when = new Date(2026, 11, 11, 21)
    await finishShadow(story.id, when, base)
    await finishShadow(story.id, new Date(2026, 11, 12), base)
    p = (await loadStoriesProgress(base))[story.id]
    expect(p.shadow).toEqual({ pos: 0, said: [a.ref, b.ref], doneAt: when })
    expect(shadowCount(shadowLines(story), p.shadow!.said)).toEqual({ said: 2, total: shadowLines(story).length })
    expect(await base.xpLog.count()).toBe(xpBefore)
    expect(await base.attempts.count()).toBe(0)
  })
  it('un seul enregistrement par phrase : le nouvel essai remplace l’ancien ; effacement par histoire', async () => {
    const base = await fresh()
    const [a, b] = shadowLines(story)
    const other = shadowLines(file.stories[0])[0]
    await saveRecording(a.ref, new Blob(['un']), { ms: 1000 }, new Date(1), base)
    const r = await saveRecording(a.ref, new Blob(['deux']), { ms: 2000, peaks: [1] }, new Date(2), base)
    await saveRecording(b.ref, new Blob(['b']), {}, new Date(3), base)
    await saveRecording(other.ref, new Blob(['x']), {}, new Date(4), base)
    expect(r.tries).toBe(2)
    const mine = await storyRecordings(story.id, base)
    expect(mine.map((x) => x.id).sort()).toEqual([a.ref, b.ref].sort())
    expect(mine.find((x) => x.id === a.ref)?.ms).toBe(2000)
    await deleteStoryRecordings(story.id, base)
    expect(await storyRecordings(story.id, base)).toEqual([])
    expect(await base.recordings.count()).toBe(1)
  })
  it('étoiles : mon avis sur le dernier essai (1-5), effacé au nouvel essai, hors progression', async () => {
    const base = await fresh()
    const [a] = shadowLines(story)
    await saveRecording(a.ref, new Blob(['un']), {}, new Date(1), base)
    expect(await rateRecording(a.ref, 4, base)).toBe(4)
    expect(await rateRecording(a.ref, 9, base)).toBe(5)
    expect((await base.recordings.get(a.ref))?.stars).toBe(5)
    await saveRecording(a.ref, new Blob(['deux']), {}, new Date(2), base)
    expect((await base.recordings.get(a.ref))?.stars).toBeUndefined()
    expect(await base.attempts.count()).toBe(0)
    expect(await base.xpLog.count()).toBe(0)
    expect((await loadStoriesProgress(base))[story.id]).toBeUndefined()
  })
  it('les enregistrements restent hors de la sauvegarde exportée', () => {
    expect(BACKUP_TABLES as readonly string[]).not.toContain('recordings')
  })
})
