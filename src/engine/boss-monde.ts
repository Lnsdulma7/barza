// Boss de grammaire d'un monde : les 8 boss d'Apprendre de sa quête, rattachés aux leçons les plus proches de leur notion.
// Nom, titre et traductions sont lus dans la langue d'interface à chaque accès.
import { lazyWith } from '../i18n/lazy'
import type { GramBoss } from './boss'
import { gloss, tx, type LangCode } from './langs'
import { nomBoss, nomEtape } from './noms-monde'

interface Line { text?: string; ro?: string; fr: string }
interface City { stage: string; apprendreBoss: { id: string; name: string; lines: Record<'defi' | 'vaincu', Line>; topic: { fr: string } & Partial<Record<LangCode, string>> } }
/** Leçons (`gram.<langue>.<slug>`) qui nourrissent un boss, et leur résumé affiché à l'intro, dans la langue apprise. */
export type LeconsBoss = Record<string, { slugs: string[]; label: string }>

export function bossDuMonde(lang: LangCode, quete: { cities: unknown }, voyage: { stages: unknown }, lecons: LeconsBoss): GramBoss[] {
  const stages = voyage.stages as { id: string; name: string }[]
  return (quete.cities as City[]).map(({ stage, apprendreBoss: b }) => {
    const nom = () => nomBoss(b.id, b.name)
    const etape = stages.find((s) => s.id === stage)?.name ?? stage
    const base = {
      id: b.id,
      stage,
      lessons: lecons[b.id].slugs.map((s) => `gram.${lang}.${s}`),
      lessonsLabel: lecons[b.id].label,
    }
    return lazyWith<typeof base, Pick<GramBoss, 'name' | 'stageName' | 'title' | 'intro' | 'win'>>(base, {
      name: nom,
      stageName: () => nomEtape(stage, etape),
      title: () => `${nom()} · ${tx(b.topic).replace(/^[^·]*·\s*/, '')}`,
      intro: () => ({ ro: b.lines.defi.text ?? b.lines.defi.ro ?? '', fr: gloss(b.lines.defi) }),
      win: () => ({ ro: b.lines.vaincu.text ?? b.lines.vaincu.ro ?? '', fr: gloss(b.lines.vaincu) }),
    })
  })
}
