import { describe, expect, it } from 'vitest'
import { buildVisit, currentVisit, topicOfStory, GENERIC_TOPIC } from '../src/engine/visites'
import type { Story, StoryProgress } from '../src/engine/histoires'

const story = (id: string) => ({ id, blocks: [] } as unknown as Story)
const prog = (p: Partial<StoryProgress>): StoryProgress => ({ pos: 0, touched: [], ...p })
const base = { conv: {}, written: new Set<string>() }

describe('visites', () => {
  it('avec une conversation : lire, parler, écrire', () => {
    const v = buildVisit({ ...base, story: story('hist.b1.placintele-bunicii'), progress: undefined, convId: 'conv.bunica.visite' })
    expect(v.steps.map((s) => s.kind)).toEqual(['lire', 'parler', 'ecrire'])
    expect(v.next).toBe(0)
    expect(v.started).toBe(false)
  })
  it('sans conversation : deux temps', () => {
    const v = buildVisit({ ...base, story: story('hist.a1.en-bakery'), progress: undefined, convId: undefined })
    expect(v.steps.map((s) => s.kind)).toEqual(['lire', 'ecrire'])
    expect(v.topic).toBe(`${GENERIC_TOPIC}:hist.a1.en-bakery`)
    expect(buildVisit({ ...base, story: story('hist.a2.en-train'), progress: undefined, convId: undefined }).topic).not.toBe(v.topic)
  })
  it('la suite passe de l’histoire à la conversation puis au texte', () => {
    const s = story('hist.b1.placintele-bunicii')
    const mk = (progress: StoryProgress | undefined, conv = {}, written = new Set<string>()) => buildVisit({ story: s, progress, convId: 'conv.bunica.visite', conv, written })
    expect(mk(prog({ doneAt: new Date() })).next).toBe(1)
    expect(mk(prog({ doneAt: new Date() }), { 'conv.bunica.visite': { done: 1, best: 7 } }).next).toBe(2)
    expect(mk(prog({ doneAt: new Date() }), { 'conv.bunica.visite': { done: 1, best: 7 } }, new Set([topicOfStory(s.id)])).next).toBe(-1)
  })
  it('propose la visite commencée avant la première', () => {
    const a = buildVisit({ ...base, story: story('a'), progress: undefined, convId: undefined })
    const b = buildVisit({ ...base, story: story('b'), progress: prog({ pos: 2 }), convId: undefined })
    expect(currentVisit([a, b])?.story.id).toBe('b')
    expect(currentVisit([a])?.story.id).toBe('a')
  })
})

describe('conversations des visites', () => {
  it('chaque conversation liée existe et le fichier est valide', async () => {
    const { readFileSync } = await import('node:fs')
    const { validateConversations } = await import('../src/engine/conversation')
    const { CONV_OF_STORY } = await import('../src/engine/visites')
    const file = JSON.parse(readFileSync('content/conversations/visites-a2.json', 'utf8'))
    expect(validateConversations(file)).toEqual([])
    const ids = new Set([...file.conversations.map((c: { id: string }) => c.id), 'conv.bunica.visite'])
    for (const [story, id] of Object.entries(CONV_OF_STORY)) if (!story.includes('.en-')) expect(ids.has(id)).toBe(true)
  })
  it('les conversations anglaises sont valides et liées aux histoires anglaises', async () => {
    const { readFileSync } = await import('node:fs')
    const { validateConversations, fromNeutralFile } = await import('../src/engine/conversation')
    const { CONV_OF_STORY } = await import('../src/engine/visites')
    const file = fromNeutralFile(JSON.parse(readFileSync('content/conversations/visites-en.json', 'utf8')))
    expect(validateConversations(file)).toEqual([])
    const ids = new Set(file.conversations.map((c) => c.id))
    for (const f of ['histoires-en-1', 'histoires-en-2']) {
      const stories = JSON.parse(readFileSync(`content/histoires/${f}.json`, 'utf8')).stories as { id: string }[]
      for (const s of stories) expect(ids.has(CONV_OF_STORY[s.id])).toBe(true)
    }
    expect(ids.size).toBe(10)
  })
})
