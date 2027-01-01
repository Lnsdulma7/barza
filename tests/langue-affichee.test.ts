// Rien ne s'affiche dans une autre langue que celle de l'interface ou celle qu'on apprend : noms des thèmes, noms des
// boss, phrases de Barza (série, combo, caps de mots).
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { PL_GRAM_BOSSES } from '../src/engine/boss-pl'
import { RU_GRAM_BOSSES } from '../src/engine/boss-ru'
import { ES_GRAM_BOSSES } from '../src/engine/boss-es'
import { serieMessage } from '../src/engine/celebration'
import type { Pack } from '../src/engine/content-types'
import { setTargetLang, setUiLang, type LangCode } from '../src/engine/langs'
import { packsOfLang } from '../src/engine/packs'
import { joursDeSuite, nombreDeMots } from '../src/engine/phrases-langue'
import { comboTexte, verdictTitle } from '../src/engine/praise'
import { themeLabel, themesAffiches, themesNommes } from '../src/engine/themes'
import { themeSlugs, seededRng } from '../src/engine/quiz'
import { alternanceTexte } from '../src/engine/conj'
import { nomsBoss } from '../src/i18n/fr/nomsMonde'
import { loadCatalog, registerAllCatalogs } from '../src/i18n/catalogs'
import { fr } from '../src/i18n/fr'
import { catalogs, findMessage, t, type MessageKey } from '../src/i18n'
import { msg } from '../src/i18n/lazy'
import { REMPLACEMENTS } from '../src/i18n/noms-moldaves'
import { CATALOGUE, titreAffiche } from '../src/engine/boutique'
import { ACCESSOIRES } from '../src/ui/accessoires'
import { ACCESSOIRES_EXPLOIT } from '../src/db/succes-data'
import { QUETE_PL, QUETE_RU, QUETE_UK, QUETE_EL, QUETE_SW, QUETE_JA, QUETE_KO } from '../src/db/world-all'
import type { CardItem } from '../src/engine/packs'

registerAllCatalogs()
afterEach(() => { setTargetLang('ro'); setUiLang('fr') })

const DIR = join(import.meta.dirname, '../content/packs')
const PACKS = readdirSync(DIR).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(DIR, f), 'utf8')) as Pack)
const brut = (slug: string) => slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, ' ')

describe('noms des thèmes', () => {
  it.each(['ro', 'en', 'es', 'de', 'it', 'ru', 'pl'] as LangCode[])('chaque thème du cours (%s) a un nom, et deux thèmes n’ont jamais le même', (lang) => {
    setTargetLang(lang)
    setUiLang('en')
    const slugs = themeSlugs(packsOfLang(PACKS).flatMap((p) => p.items) as CardItem[])
    expect(slugs.length).toBeGreaterThan(20)
    for (const slug of slugs) expect(themesAffiches({ tags: [`theme:${slug}`] }), slug).toHaveLength(1)
    const noms = themesNommes(slugs).map((x) => x.label)
    expect(new Set(noms).size).toBe(noms.length)
  })
  it('les packs d’examen, sans thème, n’effacent pas les noms', () => {
    setTargetLang('en')
    packsOfLang(PACKS)
    const slug = themeSlugs(packsOfLang(PACKS).flatMap((p) => p.items) as CardItem[]).find((s) => themeLabel(s) !== brut(s))!
    const nom = themeLabel(slug)
    packsOfLang([{ ...PACKS.find((p) => p.lang === 'en')!, items: [] }])
    expect(themeLabel(slug)).toBe(nom)
  })
  it('suit la langue d’interface et retire le niveau du titre', () => {
    setTargetLang('pl')
    packsOfLang(PACKS)
    expect(themeLabel('zdrowie')).toBe('Santé chez le médecin')
    setUiLang('en')
    expect(themeLabel('zdrowie')).not.toBe(brut('zdrowie'))
    expect(themeLabel('zdrowie')).not.toBe('Santé chez le médecin')
  })
})

describe('boss des mondes russe, polonais et ukrainien', () => {
  it('ont tous un nom au catalogue', () => {
    const ids = [QUETE_RU, QUETE_PL, QUETE_UK, QUETE_EL, QUETE_SW, QUETE_JA, QUETE_KO].flatMap((q) => q.cities.flatMap((c) => [c.superBoss.id, c.apprendreBoss.id]))
    expect(Object.keys(nomsBoss).sort()).toEqual([...ids].sort())
  })
  it('nom, titre et répliques suivent la langue d’interface', () => {
    setTargetLang('ru')
    const leshi = RU_GRAM_BOSSES.find((b) => b.id === 'leshi')!
    expect(leshi.title).toBe('Le Léchi · comparatifs')
    setUiLang('en')
    expect(leshi.title).toBe('The Leshy · comparatives')
    expect(leshi.intro.fr).toMatch(/^In the forest/)
    expect(QUETE_RU.cities[0].superBoss.name).toBe('The Learned Cat')
    expect(QUETE_UK.cities[0].superBoss.name).toBe('The Witch of Lysa Hora')
    expect(PL_GRAM_BOSSES.find((b) => b.id === 'kaczka')!.name).toBe('The Golden Duck')
    expect(ES_GRAM_BOSSES[0].name).toBe('El Trasgu')
  })
  it('le résumé des leçons est dans la langue apprise', () => {
    for (const b of RU_GRAM_BOSSES) expect(b.lessonsLabel).not.toMatch(/[a-z]/i)
  })
})

describe('phrases de Barza dans la langue apprise', () => {
  it('accordent le nombre', () => {
    expect([1, 3, 7, 21].map((n) => joursDeSuite(n, 'ru'))).toEqual(['1 день подряд!', '3 дня подряд!', '7 дней подряд!', '21 день подряд!'])
    expect([25, 100].map((n) => nombreDeMots(n, 'pl'))).toEqual(['25 słów!', '100 słów!'])
    expect(joursDeSuite(7, 'ro')).toBeUndefined()
  })
  it('série, combo et félicitations ne sont en roumain que si on apprend le roumain', () => {
    expect(comboTexte(5)).toBe('Cinci la rând!')
    setTargetLang('es')
    expect(comboTexte(5)).toBe('¡5 seguidas!')
    expect(serieMessage(7).ro).toBe('¡7 días seguidos!')
    expect(serieMessage(1).ro).toBe('¡Tu racha empieza hoy!')
    const rng = seededRng(1)
    const titres = Array.from({ length: 60 }, () => verdictTitle('juste', 1, { rng }))
    expect(titres.some((x) => x.lang === 'es')).toBe(true)
    expect(titres.some((x) => /^(Bine|Foarte)/.test(x.text))).toBe(false)
  })
})

describe('textes de contenu', () => {
  const lire = (f: string) => JSON.parse(readFileSync(join(import.meta.dirname, '../content', f), 'utf8'))
  const UI: LangCode[] = ['fr', 'en', 'es', 'de', 'it', 'ru', 'pl']
  it.each(['de', 'it', 'ru', 'pl'] as LangCode[])('grammaire des fêtes (%s) : titre, règle et question dans chaque langue, une seule bonne réponse', (lang) => {
    for (const [id, g] of Object.entries<Record<string, Record<string, string> & string>>(lire(`fetes/textes.${lang}.json`).gram)) {
      for (const champ of ['titre', 'explication', 'question']) for (const ui of UI) if (ui !== lang) expect(g[champ][ui], `${id}.${champ}.${ui}`).toBeTruthy()
      expect(g.question.ro.split('___'), id).toHaveLength(2)
      expect(new Set([g.c1, g.c2, g.c3]).size, id).toBe(3)
    }
  })
  it('conjugaison : étiquettes et remarques suivent la langue d’interface', () => {
    for (const f of Object.values<{ badges: (string | Record<string, string>)[] }>(lire('conjugaisons/fiches-temps.json').fiches)) {
      for (const b of f.badges) if (typeof b !== 'string') for (const ui of UI) expect(b[ui]).toBeTruthy()
    }
    setUiLang('en')
    expect(alternanceTexte('impératif irrégulier : vino')).toBe('irregular imperative: vino')
    expect(alternanceTexte('d → z (vezi)')).toBe('d → z (vezi)')
  })
})

describe('noms moldaves des objets (boutique, vestiaire, profil, succès)', () => {
  const UI = ['fr', 'en', 'es', 'de', 'it', 'ru', 'pl', 'ro'] as LangCode[]
  beforeAll(async () => { for (const l of UI) await loadCatalog(l) })
  const noms = () => [...CATALOGUE.flatMap((o) => [o.nom, o.desc]), ...Object.values(ACCESSOIRES).flatMap((a) => [a.nom, a.avec ?? '']), ...Object.values(ACCESSOIRES_EXPLOIT).map((a) => a.nom),
    ...['vestiaire.slot.tenue_bunica', 'martisor.aria', 'martisor.titre', 'martisor.kicker', 'exploitMoteur.martisorOrigine'].map((cle) => msg(cle))]
  const MOLDAVE = /[ăâîșțȚ]|cozonac|fluier|ghiocel|bunica|bunici|\bie\b/i

  it('le cours de roumain les garde', () => {
    setTargetLang('ro')
    expect(CATALOGUE.find((o) => o.id === 'theme:iarna')!.nom).toBe('Iarnă')
    expect(ACCESSOIRES.fluier.nom).toBe('Fluier')
    expect(titreAffiche('Călător')).toEqual({ nom: '« Călător »', lang: 'ro' })
    for (const cle of Object.keys(REMPLACEMENTS)) expect(msg(cle), cle).toBe(t(cle as MessageKey))
  })
  it.each(UI.filter((l) => l !== 'ro'))('les autres cours les traduisent (interface %s)', (ui) => {
    setTargetLang('pl')
    setUiLang(ui)
    // « ie », « â » et « î » existent en français, « gospodarz » en polonais : on ne cherche que des mots entiers et moldaves.
    const re = ui === 'fr' ? /[ășțȚ]|cozonac|fluier|ghiocel|bunica/i : ui === 'pl' ? /[ăâîșțȚ]|cozonac|fluier|ghiocel|bunic/i : MOLDAVE
    expect(noms().filter((n) => re.test(n))).toEqual([])
  })
  it('un titre déjà porté reste enregistré en roumain et s’affiche traduit', () => {
    setTargetLang('en')
    expect(titreAffiche('Călător')).toEqual({ nom: '« Voyageur »', lang: undefined })
    setUiLang('de')
    expect(titreAffiche('Călător').nom).toBe('„Reisender“')
    setUiLang('ro')
    expect(titreAffiche('Călător').nom).toBe('„Călător”')
    expect(CATALOGUE.find((o) => o.id === 'titre:calator')!.value).toBe('Călător')
  })
  it('chaque remplacement vise une clé existante, traduite partout', () => {
    for (const [cle, autre] of Object.entries(REMPLACEMENTS)) {
      expect(findMessage(fr, cle), cle).toBeTruthy()
      for (const ui of UI) expect(findMessage(catalogs[ui] as never, `horsRoumain.${autre}`), `${ui} ${autre}`).toBeTruthy()
    }
  })
  it('aucun écran ne lit ces clés sans passer par msg()', () => {
    const racine = join(import.meta.dirname, '../src')
    for (const f of readdirSync(racine, { recursive: true }) as string[]) {
      if (!/\.(svelte|ts)$/.test(f) || f.startsWith('i18n')) continue
      const code = readFileSync(join(racine, f), 'utf8')
      expect(code, f).not.toContain('t(`vestiaire.slot.')
      for (const cle of Object.keys(REMPLACEMENTS)) expect(code.includes(` t('${cle}'`) || code.includes(`{t('${cle}'`), `${f} : ${cle}`).toBe(false)
    }
  })
})
