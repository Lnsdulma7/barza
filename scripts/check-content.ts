// npm run check:content — valide tous les packs de content/packs/ et content/fetes/ (bloquant en CI).
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { checkMondeJa, checkMondeKo, checkPacks, checkRubyJa } from './content-check.ts'

const dir = 'content/packs'
// Packs des fêtes (v0.13) : même format, validés avec les autres (IDs uniques sur l'ensemble).
const FETES = 'content/fetes'
const files = [
  ...readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => join(dir, f)),
  ...readdirSync(FETES).filter((f) => /^fete\..+\.json$/.test(f)).map((f) => join(FETES, f)),
]
const packs = files.map((f) => JSON.parse(readFileSync(f, 'utf8')))
const previous: string[] = existsSync('content/published-ids.json')
  ? JSON.parse(readFileSync('content/published-ids.json', 'utf8'))
  : []

// Préparation d'examen : packs à part (jamais installés), vérifiés avec les mêmes règles et les mêmes IDs publiés.
const exam = readdirSync('content/examen').map((f) => JSON.parse(readFileSync(`content/examen/${f}`, 'utf8')))
const problems = checkPacks([...packs, ...exam], previous)
if (problems.length) {
  for (const p of problems) console.error(`✗ [${p.pack}]${p.item ? ` ${p.item}` : ''} : ${p.message}`)
  console.error(`\n${problems.length} problème(s) dans ${files.length} pack(s).`)
  process.exit(1)
}
console.log(`✓ ${files.length} pack(s) valides, ${packs.reduce((n, p) => n + p.items.length, 0)} élément(s).`)

// Objectifs CECR « je peux… » (M2) : IDs stables, niveaux, critères sur des thèmes existants.
import { validateCanDo, type CanDoGoal } from '../src/engine/progress.ts'
import { themeSlugs } from '../src/engine/quiz.ts'
import { indexItems, type CardItem } from '../src/engine/packs.ts'
const goals: CanDoGoal[] = JSON.parse(readFileSync('content/cecr/objectifs-cecr.json', 'utf8')).goals
const goalErrs = validateCanDo(goals, new Set(themeSlugs(indexItems(packs).values() as Iterable<CardItem>)))
if (goalErrs.length) {
  for (const e of goalErrs) console.error(`✗ [objectifs CECR] ${e}`)
  process.exit(1)
}
console.log(`✓ ${goals.length} objectifs CECR valides.`)

// Voyage et alliés (v0.12) : seuils croissants, alliés connus, virgules roumaines, ponctuation.
import { validateVoyage, type VoyageFile } from '../src/engine/journey.ts'
const voyage: VoyageFile = JSON.parse(readFileSync('content/voyage/voyage.json', 'utf8'))
const voyageErrs = validateVoyage(voyage)
if (voyageErrs.length) {
  for (const e of voyageErrs) console.error(`✗ [voyage] ${e}`)
  process.exit(1)
}
console.log(`✓ voyage valide : ${voyage.stages.length} étapes, ${voyage.allies.length} alliés.`)

// Voyage anglais : mêmes contrôles (6 alliés propres au monde anglais, texte appris sous `text`).
import { normalizeLearned } from '../src/engine/quete.ts'
const voyageEn = normalizeLearned(JSON.parse(readFileSync('content/voyage/voyage.en.json', 'utf8'))) as VoyageFile
const voyageEnErrs = validateVoyage(voyageEn)
if (voyageEnErrs.length) {
  for (const e of voyageEnErrs) console.error(`✗ [voyage en] ${e}`)
  process.exit(1)
}
console.log(`✓ voyage anglais valide : ${voyageEn.stages.length} étapes, ${voyageEn.allies.length} alliés.`)

// Voyage espagnol : mêmes contrôles (6 alliés propres au monde espagnol, texte appris sous `text`).
const voyageEs = normalizeLearned(JSON.parse(readFileSync('content/voyage/voyage.es.json', 'utf8'))) as VoyageFile
const voyageEsErrs = validateVoyage(voyageEs)
if (voyageEsErrs.length) {
  for (const e of voyageEsErrs) console.error(`✗ [voyage es] ${e}`)
  process.exit(1)
}
console.log(`✓ voyage espagnol valide : ${voyageEs.stages.length} étapes, ${voyageEs.allies.length} alliés.`)

// Voyage allemand : mêmes contrôles (6 alliés propres au monde allemand, texte appris sous `text`).
const voyageDe = normalizeLearned(JSON.parse(readFileSync('content/voyage/voyage.de.json', 'utf8'))) as VoyageFile
const voyageDeErrs = validateVoyage(voyageDe)
if (voyageDeErrs.length) {
  for (const e of voyageDeErrs) console.error(`✗ [voyage de] ${e}`)
  process.exit(1)
}
console.log(`✓ voyage allemand valide : ${voyageDe.stages.length} étapes, ${voyageDe.allies.length} alliés.`)

// Voyage italien : mêmes contrôles (6 alliés propres au monde italien, texte appris sous `text`).
const voyageIt = normalizeLearned(JSON.parse(readFileSync('content/voyage/voyage.it.json', 'utf8'))) as VoyageFile
const voyageItErrs = validateVoyage(voyageIt)
if (voyageItErrs.length) {
  for (const e of voyageItErrs) console.error(`✗ [voyage it] ${e}`)
  process.exit(1)
}
console.log(`✓ voyage italien valide : ${voyageIt.stages.length} étapes, ${voyageIt.allies.length} alliés.`)

// Voyage russe : mêmes contrôles (6 alliés propres au monde russe, texte appris sous `text`).
const voyageRu = normalizeLearned(JSON.parse(readFileSync('content/voyage/voyage.ru.json', 'utf8'))) as VoyageFile
const voyageRuErrs = validateVoyage(voyageRu)
if (voyageRuErrs.length) {
  for (const e of voyageRuErrs) console.error(`✗ [voyage ru] ${e}`)
  process.exit(1)
}
console.log(`✓ voyage russe valide : ${voyageRu.stages.length} étapes, ${voyageRu.allies.length} alliés.`)

// Voyage polonais : mêmes contrôles (6 alliés propres au monde polonais, texte appris sous `text`).
const voyagePl = normalizeLearned(JSON.parse(readFileSync('content/voyage/voyage.pl.json', 'utf8'))) as VoyageFile
const voyagePlErrs = validateVoyage(voyagePl)
if (voyagePlErrs.length) {
  for (const e of voyagePlErrs) console.error(`✗ [voyage pl] ${e}`)
  process.exit(1)
}
console.log(`✓ voyage polonais valide : ${voyagePl.stages.length} étapes, ${voyagePl.allies.length} alliés.`)

// Voyage ukrainien : mêmes contrôles (6 alliés propres au monde ukrainien).
const voyageUk = normalizeLearned(JSON.parse(readFileSync('content/voyage/voyage.uk.json', 'utf8'))) as VoyageFile
const voyageUkErrs = validateVoyage(voyageUk)
if (voyageUkErrs.length) {
  for (const e of voyageUkErrs) console.error(`✗ [voyage uk] ${e}`)
  process.exit(1)
}
console.log(`✓ voyage ukrainien valide : ${voyageUk.stages.length} étapes, ${voyageUk.allies.length} alliés.`)

// Voyage grec : mêmes contrôles (6 alliés propres au monde grec).
const voyageEl = normalizeLearned(JSON.parse(readFileSync('content/voyage/voyage.el.json', 'utf8'))) as VoyageFile
const voyageElErrs = validateVoyage(voyageEl)
if (voyageElErrs.length) {
  for (const e of voyageElErrs) console.error(`✗ [voyage el] ${e}`)
  process.exit(1)
}
console.log(`✓ voyage grec valide : ${voyageEl.stages.length} étapes, ${voyageEl.allies.length} alliés.`)

const queteEl = normalizeQuete(JSON.parse(readFileSync('content/quete/quete.el.json', 'utf8')))
const queteElErrs = validateQuete(queteEl, voyageEl.stages.map((s) => s.id))
if (queteElErrs.length) {
  for (const e of queteElErrs) console.error(`✗ [quête el] ${e}`)
  process.exit(1)
}
console.log(`✓ quête grecque valide : ${queteEl.cities.length} villes, ${queteEl.cities.length * 2} boss.`)

// Voyage chinois : mêmes contrôles (6 alliés propres au monde chinois).
const voyageZh = normalizeLearned(JSON.parse(readFileSync('content/voyage/voyage.zh.json', 'utf8'))) as VoyageFile
const voyageZhErrs = validateVoyage(voyageZh)
if (voyageZhErrs.length) {
  for (const e of voyageZhErrs) console.error(`✗ [voyage zh] ${e}`)
  process.exit(1)
}
console.log(`✓ voyage chinois valide : ${voyageZh.stages.length} étapes, ${voyageZh.allies.length} alliés.`)

const queteZh = normalizeQuete(JSON.parse(readFileSync('content/quete/quete.zh.json', 'utf8')))
const queteZhErrs = validateQuete(queteZh, voyageZh.stages.map((s) => s.id))
if (queteZhErrs.length) {
  for (const e of queteZhErrs) console.error(`✗ [quête zh] ${e}`)
  process.exit(1)
}
console.log(`✓ quête chinoise valide : ${queteZh.cities.length} villes, ${queteZh.cities.length * 2} boss.`)

// Voyage swahili : mêmes contrôles (6 alliés propres au monde swahili).
const voyageSw = normalizeLearned(JSON.parse(readFileSync('content/voyage/voyage.sw.json', 'utf8'))) as VoyageFile
const voyageSwErrs = validateVoyage(voyageSw)
if (voyageSwErrs.length) {
  for (const e of voyageSwErrs) console.error(`✗ [voyage sw] ${e}`)
  process.exit(1)
}
console.log(`✓ voyage swahili valide : ${voyageSw.stages.length} étapes, ${voyageSw.allies.length} alliés.`)

// Quête de Barza (v0.17) : 8 villes alignées sur le voyage, répliques complètes, diacritiques.
import { normalizeQuete, validateQuete, type QueteFile } from '../src/engine/quete.ts'
const quete: QueteFile = JSON.parse(readFileSync('content/quete/quete.json', 'utf8'))
const queteErrs = validateQuete(quete, voyage.stages.map((s) => s.id))
if (queteErrs.length) {
  for (const e of queteErrs) console.error(`✗ [quête] ${e}`)
  process.exit(1)
}
console.log(`✓ quête valide : ${quete.cities.length} villes, ${quete.cities.length * 2} boss.`)
const queteEn = normalizeQuete(JSON.parse(readFileSync('content/quete/quete.en.json', 'utf8')))
const queteEnErrs = validateQuete(queteEn, queteEn.cities.map((c) => c.stage))
if (queteEnErrs.length) {
  for (const e of queteEnErrs) console.error(`✗ [quête en] ${e}`)
  process.exit(1)
}
console.log(`✓ quête anglaise valide : ${queteEn.cities.length} villes, ${queteEn.cities.length * 2} boss.`)
const queteEs = normalizeQuete(JSON.parse(readFileSync('content/quete/quete.es.json', 'utf8')))
const queteEsErrs = validateQuete(queteEs, voyageEs.stages.map((s) => s.id))
if (queteEsErrs.length) {
  for (const e of queteEsErrs) console.error(`✗ [quête es] ${e}`)
  process.exit(1)
}
console.log(`✓ quête espagnole valide : ${queteEs.cities.length} villes, ${queteEs.cities.length * 2} boss.`)
const queteDe = normalizeQuete(JSON.parse(readFileSync('content/quete/quete.de.json', 'utf8')))
const queteDeErrs = validateQuete(queteDe, voyageDe.stages.map((s) => s.id))
if (queteDeErrs.length) {
  for (const e of queteDeErrs) console.error(`✗ [quête de] ${e}`)
  process.exit(1)
}
console.log(`✓ quête allemande valide : ${queteDe.cities.length} villes, ${queteDe.cities.length * 2} boss.`)

const queteIt = normalizeQuete(JSON.parse(readFileSync('content/quete/quete.it.json', 'utf8')))
const queteItErrs = validateQuete(queteIt, voyageIt.stages.map((s) => s.id))
if (queteItErrs.length) {
  for (const e of queteItErrs) console.error(`✗ [quête it] ${e}`)
  process.exit(1)
}
console.log(`✓ quête italienne valide : ${queteIt.cities.length} villes, ${queteIt.cities.length * 2} boss.`)

const queteRu = normalizeQuete(JSON.parse(readFileSync('content/quete/quete.ru.json', 'utf8')))
const queteRuErrs = validateQuete(queteRu, voyageRu.stages.map((s) => s.id))
if (queteRuErrs.length) {
  for (const e of queteRuErrs) console.error(`✗ [quête ru] ${e}`)
  process.exit(1)
}
console.log(`✓ quête russe valide : ${queteRu.cities.length} villes, ${queteRu.cities.length * 2} boss.`)

const quetePl = normalizeQuete(JSON.parse(readFileSync('content/quete/quete.pl.json', 'utf8')))
const quetePlErrs = validateQuete(quetePl, voyagePl.stages.map((s) => s.id))
if (quetePlErrs.length) {
  for (const e of quetePlErrs) console.error(`✗ [quête pl] ${e}`)
  process.exit(1)
}
console.log(`✓ quête polonaise valide : ${quetePl.cities.length} villes, ${quetePl.cities.length * 2} boss.`)

const queteUk = normalizeQuete(JSON.parse(readFileSync('content/quete/quete.uk.json', 'utf8')))
const queteUkErrs = validateQuete(queteUk, voyageUk.stages.map((s) => s.id))
if (queteUkErrs.length) {
  for (const e of queteUkErrs) console.error(`✗ [quête uk] ${e}`)
  process.exit(1)
}
console.log(`✓ quête ukrainienne valide : ${queteUk.cities.length} villes, ${queteUk.cities.length * 2} boss.`)

const queteSw = normalizeQuete(JSON.parse(readFileSync('content/quete/quete.sw.json', 'utf8')))
const queteSwErrs = validateQuete(queteSw, voyageSw.stages.map((s) => s.id))
if (queteSwErrs.length) {
  for (const e of queteSwErrs) console.error(`✗ [quête sw] ${e}`)
  process.exit(1)
}
console.log(`✓ quête swahilie valide : ${queteSw.cities.length} villes, ${queteSw.cities.length * 2} boss.`)

// Voyage et quête japonais : mêmes contrôles (6 alliés propres au monde japonais), puis lecture des kanji dans tout le monde japonais.
const voyageJaBrut = JSON.parse(readFileSync('content/voyage/voyage.ja.json', 'utf8'))
const voyageJa = normalizeLearned(voyageJaBrut) as VoyageFile
const voyageJaErrs = validateVoyage(voyageJa)
if (voyageJaErrs.length) {
  for (const e of voyageJaErrs) console.error(`✗ [voyage ja] ${e}`)
  process.exit(1)
}
console.log(`✓ voyage japonais valide : ${voyageJa.stages.length} étapes, ${voyageJa.allies.length} alliés.`)

const queteJaBrut = JSON.parse(readFileSync('content/quete/quete.ja.json', 'utf8'))
const queteJa = normalizeQuete(queteJaBrut)
const queteJaErrs = validateQuete(queteJa, voyageJa.stages.map((s) => s.id))
if (queteJaErrs.length) {
  for (const e of queteJaErrs) console.error(`✗ [quête ja] ${e}`)
  process.exit(1)
}
console.log(`✓ quête japonaise valide : ${queteJa.cities.length} villes, ${queteJa.cities.length * 2} boss.`)

const mondeJa: [string, unknown][] = [['voyage', voyageJaBrut], ['quête', queteJaBrut]]
for (const genre of ['scenes', 'histoires']) for (const n of [1, 2, 3, 4]) mondeJa.push([`${genre}-${n}`, JSON.parse(readFileSync(`content/${genre}/${genre}-ja-${n}.json`, 'utf8'))])
const mondeJaErrs = mondeJa.flatMap(([nom, contenu]) => checkMondeJa(contenu, nom))
if (mondeJaErrs.length) {
  for (const e of mondeJaErrs) console.error(`✗ [monde ja] ${e}`)
  process.exit(1)
}
console.log('✓ monde japonais : chaque kanji a sa lecture (voyage, quête, scènes, histoires).')

// Fêtes (v0.13) : calendrier cohérent avec les packs des fêtes.
import { validateCalendrier, type CalendrierFile } from '../src/engine/fetes.ts'
const calendrier: CalendrierFile = JSON.parse(readFileSync(join(FETES, 'calendrier.json'), 'utf8'))
const calErrs = validateCalendrier(calendrier, new Set(packs.map((p) => p.pack.id)))
if (calErrs.length) {
  for (const e of calErrs) console.error(`✗ [fêtes] ${e}`)
  process.exit(1)
}
console.log(`✓ calendrier des fêtes valide : ${calendrier.fetes.length} fête(s).`)
const calendrierEn: CalendrierFile = JSON.parse(readFileSync(join(FETES, 'calendrier.en.json'), 'utf8'))
const calEnErrs = validateCalendrier(calendrierEn, new Set(packs.map((p) => p.pack.id)))
if (calEnErrs.length) {
  for (const e of calEnErrs) console.error(`✗ [fêtes en] ${e}`)
  process.exit(1)
}
console.log(`✓ calendrier des fêtes anglais valide : ${calendrierEn.fetes.length} fête(s).`)

// Skins de fête des objets (v0.37) : 3 par fête, objets connus et distincts, une icône chacun.
import { validateSkins, type SkinDef } from '../src/engine/skins.ts'
import { OBJET_IDS } from '../src/engine/objets.ts'
const skinDefs: SkinDef[] = JSON.parse(readFileSync(join(FETES, 'skins.json'), 'utf8')).skins
const skinErrs = validateSkins(skinDefs, calendrier.fetes.map((f) => f.id), OBJET_IDS)
for (const d of skinDefs) if (!existsSync(`src/assets/skins/${d.fete}--${d.objet}.svg`)) skinErrs.push(`icône manquante : ${d.id}`)
if (skinErrs.length) {
  for (const e of skinErrs) console.error(`✗ [skins] ${e}`)
  process.exit(1)
}
console.log(`✓ skins de fête valides : ${skinDefs.length} skin(s).`)
const skinDefsEn: SkinDef[] = JSON.parse(readFileSync(join(FETES, 'skins.en.json'), 'utf8')).skins
const skinEnErrs = validateSkins(skinDefsEn, calendrierEn.fetes.map((f) => f.id), OBJET_IDS)
for (const d of skinDefsEn) if (!existsSync(`src/assets/skins/${d.fete}--${d.objet}.svg`)) skinEnErrs.push(`icône manquante : ${d.id}`)
for (const f of calendrierEn.fetes) if (!existsSync(`src/assets/fetes/${f.icone}.svg`)) skinEnErrs.push(`icône de fête manquante : ${f.id}`)
if (skinEnErrs.length) {
  for (const e of skinEnErrs) console.error(`✗ [skins en] ${e}`)
  process.exit(1)
}
console.log(`✓ skins de fête anglais valides : ${skinDefsEn.length} skin(s).`)

// Monde espagnol : calendrier, packs des fêtes, icônes ; skins seulement pour les deux fêtes partagées (3 chacune).
const calendrierEs: CalendrierFile = JSON.parse(readFileSync(join(FETES, 'calendrier.es.json'), 'utf8'))
const calEsErrs = validateCalendrier(calendrierEs, new Set(packs.map((p) => p.pack.id)))
for (const f of calendrierEs.fetes) if (!existsSync(`src/assets/fetes/${f.icone}.svg`)) calEsErrs.push(`icône de fête manquante : ${f.id}`)
const skinDefsEs: SkinDef[] = JSON.parse(readFileSync(join(FETES, 'skins.es.json'), 'utf8')).skins
const fetesAvecSkins = [...new Set(skinDefsEs.map((d) => d.fete))]
calEsErrs.push(...validateSkins(skinDefsEs, fetesAvecSkins, OBJET_IDS))
for (const d of skinDefsEs) if (!existsSync(`src/assets/skins/${d.fete}--${d.objet}.svg`)) calEsErrs.push(`icône manquante : ${d.id}`)
if (calEsErrs.length) {
  for (const e of calEsErrs) console.error(`✗ [fêtes es] ${e}`)
  process.exit(1)
}
console.log(`✓ calendrier des fêtes espagnol valide : ${calendrierEs.fetes.length} fête(s), ${skinDefsEs.length} skin(s).`)

// Monde allemand : calendrier, packs des fêtes, icônes ; skins seulement pour les deux fêtes partagées (3 chacune).
const calendrierDe: CalendrierFile = JSON.parse(readFileSync(join(FETES, 'calendrier.de.json'), 'utf8'))
const calDeErrs = validateCalendrier(calendrierDe, new Set(packs.map((p) => p.pack.id)))
for (const f of calendrierDe.fetes) if (!existsSync(`src/assets/fetes/${f.icone}.svg`)) calDeErrs.push(`icône de fête manquante : ${f.id}`)
const skinDefsDe: SkinDef[] = JSON.parse(readFileSync(join(FETES, 'skins.de.json'), 'utf8')).skins
const fetesAvecSkinsDe = [...new Set(skinDefsDe.map((d) => d.fete))]
calDeErrs.push(...validateSkins(skinDefsDe, fetesAvecSkins, OBJET_IDS))
for (const d of skinDefsDe) if (!existsSync(`src/assets/skins/${d.fete}--${d.objet}.svg`)) calDeErrs.push(`icône manquante : ${d.id}`)
if (calDeErrs.length) {
  for (const e of calDeErrs) console.error(`✗ [fêtes de] ${e}`)
  process.exit(1)
}
console.log(`✓ calendrier des fêtes allemand valide : ${calendrierDe.fetes.length} fête(s), ${skinDefsDe.length} skin(s).`)

// Monde italien : calendrier, packs des fêtes, icônes ; skins seulement pour les deux fêtes partagées (3 chacune).
const calendrierIt: CalendrierFile = JSON.parse(readFileSync(join(FETES, 'calendrier.it.json'), 'utf8'))
const calItErrs = validateCalendrier(calendrierIt, new Set(packs.map((p) => p.pack.id)))
for (const f of calendrierIt.fetes) if (!existsSync(`src/assets/fetes/${f.icone}.svg`)) calItErrs.push(`icône de fête manquante : ${f.id}`)
const skinDefsIt: SkinDef[] = JSON.parse(readFileSync(join(FETES, 'skins.it.json'), 'utf8')).skins
calItErrs.push(...validateSkins(skinDefsIt, fetesAvecSkins, OBJET_IDS))
for (const d of skinDefsIt) if (!existsSync(`src/assets/skins/${d.fete}--${d.objet}.svg`)) calItErrs.push(`icône manquante : ${d.id}`)
if (calItErrs.length) {
  for (const e of calItErrs) console.error(`✗ [fêtes it] ${e}`)
  process.exit(1)
}
console.log(`✓ calendrier des fêtes italien valide : ${calendrierIt.fetes.length} fête(s), ${skinDefsIt.length} skin(s).`)

// Monde russe : calendrier, packs des fêtes, icônes ; skins seulement pour les deux fêtes partagées (3 chacune).
const calendrierRu: CalendrierFile = JSON.parse(readFileSync(join(FETES, 'calendrier.ru.json'), 'utf8'))
const calRuErrs = validateCalendrier(calendrierRu, new Set(packs.map((p) => p.pack.id)))
for (const f of calendrierRu.fetes) if (!existsSync(`src/assets/fetes/${f.icone}.svg`)) calRuErrs.push(`icône de fête manquante : ${f.id}`)
const skinDefsRu: SkinDef[] = JSON.parse(readFileSync(join(FETES, 'skins.ru.json'), 'utf8')).skins
calRuErrs.push(...validateSkins(skinDefsRu, fetesAvecSkins, OBJET_IDS))
for (const d of skinDefsRu) if (!existsSync(`src/assets/skins/${d.fete}--${d.objet}.svg`)) calRuErrs.push(`icône manquante : ${d.id}`)
if (calRuErrs.length) {
  for (const e of calRuErrs) console.error(`✗ [fêtes ru] ${e}`)
  process.exit(1)
}
console.log(`✓ calendrier des fêtes russe valide : ${calendrierRu.fetes.length} fête(s), ${skinDefsRu.length} skin(s).`)

// Monde polonais : calendrier, packs des fêtes, icônes ; skins seulement pour les deux fêtes partagées (3 chacune).
const calendrierPl: CalendrierFile = JSON.parse(readFileSync(join(FETES, 'calendrier.pl.json'), 'utf8'))
const calPlErrs = validateCalendrier(calendrierPl, new Set(packs.map((p) => p.pack.id)))
for (const f of calendrierPl.fetes) if (!existsSync(`src/assets/fetes/${f.icone}.svg`)) calPlErrs.push(`icône de fête manquante : ${f.id}`)
const skinDefsPl: SkinDef[] = JSON.parse(readFileSync(join(FETES, 'skins.pl.json'), 'utf8')).skins
calPlErrs.push(...validateSkins(skinDefsPl, fetesAvecSkins, OBJET_IDS))
for (const d of skinDefsPl) if (!existsSync(`src/assets/skins/${d.fete}--${d.objet}.svg`)) calPlErrs.push(`icône manquante : ${d.id}`)
if (calPlErrs.length) {
  for (const e of calPlErrs) console.error(`✗ [fêtes pl] ${e}`)
  process.exit(1)
}
console.log(`✓ calendrier des fêtes polonais valide : ${calendrierPl.fetes.length} fête(s), ${skinDefsPl.length} skin(s).`)

// Monde ukrainien : même contrôle que le polonais (skins seulement pour les deux fêtes partagées).
const calendrierUk: CalendrierFile = JSON.parse(readFileSync(join(FETES, 'calendrier.uk.json'), 'utf8'))
const calUkErrs = validateCalendrier(calendrierUk, new Set(packs.map((p) => p.pack.id)))
for (const f of calendrierUk.fetes) if (!existsSync(`src/assets/fetes/${f.icone}.svg`)) calUkErrs.push(`icône de fête manquante : ${f.id}`)
const skinDefsUk: SkinDef[] = JSON.parse(readFileSync(join(FETES, 'skins.uk.json'), 'utf8')).skins
calUkErrs.push(...validateSkins(skinDefsUk, fetesAvecSkins, OBJET_IDS))
for (const d of skinDefsUk) if (!existsSync(`src/assets/skins/${d.fete}--${d.objet}.svg`)) calUkErrs.push(`icône manquante : ${d.id}`)
if (calUkErrs.length) {
  for (const e of calUkErrs) console.error(`✗ [fêtes uk] ${e}`)
  process.exit(1)
}
console.log(`✓ calendrier des fêtes ukrainien valide : ${calendrierUk.fetes.length} fête(s), ${skinDefsUk.length} skin(s).`)

// Monde swahili : même contrôle (skins seulement pour les deux fêtes partagées), plus la règle `table` des deux Idd.
const calendrierSw: CalendrierFile = JSON.parse(readFileSync(join(FETES, 'calendrier.sw.json'), 'utf8'))
const calSwErrs = validateCalendrier(calendrierSw, new Set(packs.map((p) => p.pack.id)))
for (const f of calendrierSw.fetes) if (!existsSync(`src/assets/fetes/${f.icone}.svg`)) calSwErrs.push(`icône de fête manquante : ${f.id}`)
const skinDefsSw: SkinDef[] = JSON.parse(readFileSync(join(FETES, 'skins.sw.json'), 'utf8')).skins
calSwErrs.push(...validateSkins(skinDefsSw, fetesAvecSkins, OBJET_IDS))
for (const d of skinDefsSw) if (!existsSync(`src/assets/skins/${d.fete}--${d.objet}.svg`)) calSwErrs.push(`icône manquante : ${d.id}`)
if (calSwErrs.length) {
  for (const e of calSwErrs) console.error(`✗ [fêtes sw] ${e}`)
  process.exit(1)
}
console.log(`✓ calendrier des fêtes swahili valide : ${calendrierSw.fetes.length} fête(s), ${skinDefsSw.length} skin(s).`)

// Monde japonais : même contrôle, plus la lecture des kanji dans les vœux (`salut.ruby`).
const calendrierJa: CalendrierFile = JSON.parse(readFileSync(join(FETES, 'calendrier.ja.json'), 'utf8'))
const calJaErrs = validateCalendrier(calendrierJa, new Set(packs.map((p) => p.pack.id)))
for (const f of calendrierJa.fetes) {
  if (!existsSync(`src/assets/fetes/${f.icone}.svg`)) calJaErrs.push(`icône de fête manquante : ${f.id}`)
  calJaErrs.push(...checkRubyJa({ id: f.id, text: f.ro }), ...checkRubyJa({ id: `${f.id}.salut`, text: f.salut.ro, ruby: f.salut.ruby }))
}
const skinDefsJa: SkinDef[] = JSON.parse(readFileSync(join(FETES, 'skins.ja.json'), 'utf8')).skins
calJaErrs.push(...validateSkins(skinDefsJa, fetesAvecSkins, OBJET_IDS))
for (const d of skinDefsJa) if (!existsSync(`src/assets/skins/${d.fete}--${d.objet}.svg`)) calJaErrs.push(`icône manquante : ${d.id}`)
if (calJaErrs.length) {
  for (const e of calJaErrs) console.error(`✗ [fêtes ja] ${e}`)
  process.exit(1)
}
console.log(`✓ calendrier des fêtes japonais valide : ${calendrierJa.fetes.length} fête(s), ${skinDefsJa.length} skin(s).`)

// Monde chinois : même contrôle (skins seulement pour les deux fêtes partagées), plus la règle `table` de onze fêtes (lunaires et solaires).
const calendrierZh: CalendrierFile = JSON.parse(readFileSync(join(FETES, 'calendrier.zh.json'), 'utf8'))
const calZhErrs = validateCalendrier(calendrierZh, new Set(packs.map((p) => p.pack.id)))
for (const f of calendrierZh.fetes) if (!existsSync(`src/assets/fetes/${f.icone}.svg`)) calZhErrs.push(`icône de fête manquante : ${f.id}`)
const skinDefsZh: SkinDef[] = JSON.parse(readFileSync(join(FETES, 'skins.zh.json'), 'utf8')).skins
calZhErrs.push(...validateSkins(skinDefsZh, fetesAvecSkins, OBJET_IDS))
for (const d of skinDefsZh) if (!existsSync(`src/assets/skins/${d.fete}--${d.objet}.svg`)) calZhErrs.push(`icône manquante : ${d.id}`)
if (calZhErrs.length) {
  for (const e of calZhErrs) console.error(`✗ [fêtes zh] ${e}`)
  process.exit(1)
}
console.log(`✓ calendrier des fêtes chinois valide : ${calendrierZh.fetes.length} fête(s), ${skinDefsZh.length} skin(s).`)
// Monde coréen : même contrôle ; pas de lecture annotée (hangeul seul, voir checkMondeKo).
const calendrierKo: CalendrierFile = JSON.parse(readFileSync(join(FETES, 'calendrier.ko.json'), 'utf8'))
const calKoErrs = validateCalendrier(calendrierKo, new Set(packs.map((p) => p.pack.id)))
for (const f of calendrierKo.fetes) {
  if (!existsSync(`src/assets/fetes/${f.icone}.svg`)) calKoErrs.push(`icône de fête manquante : ${f.id}`)
  if (f.salut.ruby) calKoErrs.push(`${f.id} : pas de ruby en coréen`)
}
calKoErrs.push(...checkMondeKo(calendrierKo.fetes.map((f) => ({ text: f.ro })).concat(calendrierKo.fetes.map((f) => ({ text: f.salut.ro }))), 'calendrier des fêtes coréen'))
const skinDefsKo: SkinDef[] = JSON.parse(readFileSync(join(FETES, 'skins.ko.json'), 'utf8')).skins
calKoErrs.push(...validateSkins(skinDefsKo, fetesAvecSkins, OBJET_IDS))
for (const d of skinDefsKo) if (!existsSync(`src/assets/skins/${d.fete}--${d.objet}.svg`)) calKoErrs.push(`icône manquante : ${d.id}`)
if (calKoErrs.length) {
  for (const e of calKoErrs) console.error(`✗ [fêtes ko] ${e}`)
  process.exit(1)
}
console.log(`✓ calendrier des fêtes coréen valide : ${calendrierKo.fetes.length} fête(s), ${skinDefsKo.length} skin(s).`)

// Monde grec : même contrôle que le polonais (skins seulement pour les deux fêtes partagées).
const calendrierEl: CalendrierFile = JSON.parse(readFileSync(join(FETES, 'calendrier.el.json'), 'utf8'))
const calElErrs = validateCalendrier(calendrierEl, new Set(packs.map((p) => p.pack.id)))
for (const f of calendrierEl.fetes) if (!existsSync(`src/assets/fetes/${f.icone}.svg`)) calElErrs.push(`icône de fête manquante : ${f.id}`)
const skinDefsEl: SkinDef[] = JSON.parse(readFileSync(join(FETES, 'skins.el.json'), 'utf8')).skins
calElErrs.push(...validateSkins(skinDefsEl, fetesAvecSkins, OBJET_IDS))
for (const d of skinDefsEl) if (!existsSync(`src/assets/skins/${d.fete}--${d.objet}.svg`)) calElErrs.push(`icône manquante : ${d.id}`)
if (calElErrs.length) {
  for (const e of calElErrs) console.error(`✗ [fêtes el] ${e}`)
  process.exit(1)
}
console.log(`✓ calendrier des fêtes grec valide : ${calendrierEl.fetes.length} fête(s), ${skinDefsEl.length} skin(s).`)

// Glossaire (v0.13) : chaque [[terme]] d'une leçon ou d'une fiche de temps existe.
import { checkGlossary, GLOSSARY } from '../src/engine/glossary.ts'
const fiches = JSON.parse(readFileSync('content/conjugaisons/fiches-temps.json', 'utf8'))
const glossErrs = checkGlossary(packs.flatMap((p) => p.items), GLOSSARY, [JSON.stringify(fiches)])
if (glossErrs.length) {
  for (const e of glossErrs) console.error(`✗ [glossaire] ${e}`)
  process.exit(1)
}
console.log(`✓ glossaire valide : ${Object.keys(GLOSSARY).length} termes.`)

// Conversations guidées (Barza v8) : 10 tours, une réponse juste/presque/faux par tour, virgules roumaines, ponctuation.
import { fromNeutralFile, validateConversations, type ConversationsFile } from '../src/engine/conversation.ts'
const convFiles = readdirSync('content/conversations').filter((f) => f.endsWith('.json'))
let convCount = 0
for (const f of convFiles) {
  const raw = JSON.parse(readFileSync(join('content/conversations', f), 'utf8'))
  const file: ConversationsFile = f.startsWith('visites-en') ? fromNeutralFile(raw) : raw
  const errs = validateConversations(file)
  if (errs.length) {
    for (const e of errs) console.error(`✗ [conversations/${f}] ${e}`)
    process.exit(1)
  }
  convCount += file.conversations.length
}
console.log(`✓ ${convCount} conversation(s) valide(s).`)

// Garde-fous de qualité (v9) : orthographe, typographie, exemples, relecture indépendante notée.
import { qualityReport } from './content-quality.ts'
const quality = qualityReport(packs)
for (const w of quality.warnings.slice(0, 5)) console.warn(`⚠ [${w.pack}]${w.item ? ` ${w.item}` : ''} : ${w.message}`)
if (quality.warnings.length > 5) console.warn(`⚠ … et ${quality.warnings.length - 5} autre(s) avertissement(s) (traduction française des packs roumains).`)
if (quality.errors.length) {
  for (const e of quality.errors) console.error(`✗ [${e.pack}]${e.item ? ` ${e.item}` : ''} : ${e.message}`)
  console.error(`\n${quality.errors.length} problème(s) de qualité.`)
  process.exit(1)
}
console.log(`✓ qualité du contenu : ${packs.length} pack(s), ${quality.warnings.length} avertissement(s).`)

// Voyage et quête coréens : mêmes contrôles (6 alliés propres au monde coréen), puis règles du coréen dans tout le monde coréen.
const voyageKoBrut = JSON.parse(readFileSync('content/voyage/voyage.ko.json', 'utf8'))
const voyageKo = normalizeLearned(voyageKoBrut) as VoyageFile
const voyageKoErrs = validateVoyage(voyageKo)
if (voyageKoErrs.length) {
  for (const e of voyageKoErrs) console.error(`✗ [voyage ko] ${e}`)
  process.exit(1)
}
console.log(`✓ voyage coréen valide : ${voyageKo.stages.length} étapes, ${voyageKo.allies.length} alliés.`)
const queteKoBrut = JSON.parse(readFileSync('content/quete/quete.ko.json', 'utf8'))
const queteKo = normalizeQuete(queteKoBrut)
const queteKoErrs = validateQuete(queteKo, voyageKo.stages.map((s) => s.id))
if (queteKoErrs.length) {
  for (const e of queteKoErrs) console.error(`✗ [quête ko] ${e}`)
  process.exit(1)
}
console.log(`✓ quête coréenne valide : ${queteKo.cities.length} villes, ${queteKo.cities.length * 2} boss.`)
const mondeKo: [string, unknown][] = [['voyage', voyageKoBrut], ['quête', queteKoBrut]]
for (const genre of ['scenes', 'histoires']) for (const n of [1, 2, 3, 4]) mondeKo.push([`${genre}-${n}`, JSON.parse(readFileSync(`content/${genre}/${genre}-ko-${n}.json`, 'utf8'))])
const mondeKoErrs = mondeKo.flatMap(([nom, contenu]) => checkMondeKo(contenu, nom))
if (mondeKoErrs.length) {
  for (const e of mondeKoErrs) console.error(`✗ [monde ko] ${e}`)
  process.exit(1)
}
console.log('✓ monde coréen : hangeul seul, sans ruby (voyage, quête, scènes, histoires).')
