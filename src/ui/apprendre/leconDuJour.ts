// La leçon de grammaire du jour : celle qui reste en place toute la journée (verrou), sinon la leçon conseillée.
import { getTargetLang } from '../../engine/langs'
import { placementFor } from '../../engine/placement'
import { recommendLesson } from '../../engine/grammar'
import { lessonOfDay } from '../../engine/escalier'
import type { GrammarContext } from '../../db/grammar-data'
import { escalier, today } from '../escalier/jour.svelte'

export function leconDuJour(c: GrammarContext) {
  const reco = recommendLesson(c.idx, c.progress, c.misses, placementFor(c.profile, getTargetLang())?.level)
  const id = lessonOfDay(escalier.lesson, today(), reco?.lesson.id, (x) => c.idx.lessonById.has(x))
  const lesson = id ? c.idx.lessonById.get(id) : undefined
  return { lesson, progress: lesson ? c.progress.get(lesson.id) : undefined }
}
