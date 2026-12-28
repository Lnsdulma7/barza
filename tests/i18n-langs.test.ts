// Catalogues d'interface en espagnol, allemand, italien, russe et roumain : mêmes variables que le français,
// formes de pluriel de la langue, pas de texte vide, pas de cédille roumaine. Une clé absente est permise
// (elle retombe sur l'anglais) ; une clé en trop ne l'est pas.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { findMessage, keysOf, registerCatalog, t, varsOf, type Message } from '../src/i18n'
import { fr } from '../src/i18n/fr'
import { loadCatalog, unflatten } from '../src/i18n/catalogs'
import { setUiLang, type LangCode } from '../src/engine/langs'
import { catalogs } from '../src/i18n'

const LANGS: LangCode[] = ['es', 'de', 'it', 'ru', 'ro', 'pl']
const texts = (m: Message) => (typeof m === 'string' ? [m] : Object.values(m))
const frKeys = new Set(keysOf(fr))

describe('unflatten', () => {
  it('rebâtit l’arbre', () => {
    expect(unflatten({ 'a.b': 'x', 'a.c': { one: '1', other: 'n' } })).toEqual({ a: { b: 'x', c: { one: '1', other: 'n' } } })
  })
})

describe('fichiers', () => {
  it.each(LANGS)('%s : messages.json est de l’UTF-8 valide', (lang) => {
    const bytes = readFileSync(new URL(`../src/i18n/${lang}/messages.json`, import.meta.url))
    expect(() => new TextDecoder('utf-8', { fatal: true }).decode(bytes)).not.toThrow()
  })
})

describe('repli et pluriels', () => {
  it('une clé absente retombe sur l’anglais, puis le français', async () => {
    registerCatalog('es', { nav: { accueil: 'Inicio' } })
    expect(t('nav.accueil', undefined, 'es')).toBe('Inicio')
    expect(t('nav.reviser', undefined, 'es')).toBe(t('nav.reviser', undefined, 'en'))
  })
  it('le russe accorde 1, 2, 5 et 21', async () => {
    await loadCatalog('ru')
    const forms = [1, 2, 5, 21].map((n) => t('accueil.tuile.mots', { n }, 'ru'))
    expect(new Set(forms).size).toBeGreaterThan(2)
  })
})

describe.each(LANGS)('catalogue d’interface %s', (lang) => {
  it('a des clés connues, les variables du français et les formes de pluriel de la langue', async () => {
    await loadCatalog(lang)
    const tree = catalogs[lang]!
    const keys = keysOf(tree as never)
    expect(keys.length).toBeGreaterThan(frKeys.size * 0.99)
    const cats = new Set(new Intl.PluralRules(lang).resolvedOptions().pluralCategories)
    for (const k of keys) {
      expect(frKeys.has(k), `${k} : clé inconnue`).toBe(true)
      const m = findMessage(tree as never, k)!
      const f = findMessage(fr, k)!
      const other = (x: Message) => (typeof x === 'string' ? x : x.other)
      expect(varsOf(m), k).toEqual(varsOf(f))
      expect(typeof m === 'string', `${k} : forme chaîne/pluriel`).toBe(typeof f === 'string')
      if (typeof m !== 'string') for (const form of Object.keys(m)) expect(cats.has(form as never), `${k} : forme ${form}`).toBe(true)
      for (const x of texts(m)) {
        expect(x.trim(), k).not.toBe('')
        expect(x, k).not.toMatch(/[şţŞŢ]/)
      }
      expect(other(m)).toBeTypeOf('string')
    }
  })

  it('t() lit la langue', async () => {
    await loadCatalog(lang)
    setUiLang(lang)
    try {
      expect(t('nav.accueil')).not.toBe('nav.accueil')
      expect(t('nav.accueil')).not.toBe(t('nav.accueil', undefined, 'fr'))
    } finally {
      setUiLang('fr')
    }
  })
})
