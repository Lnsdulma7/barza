// Textes de l'interface (Storklang v2) : le socle `t()` et le contrôle des catalogues.
import { describe, expect, it } from 'vitest'
import { catalogs, fill, findMessage, keysOf, registerCatalog, t, varsOf } from '../src/i18n'
import { fr } from '../src/i18n/fr'

describe('t()', () => {
  it('lit un texte simple et remplace les variables', () => {
    expect(t('nav.accueil')).toBe('Accueil')
    expect(t('accueil.pause.reprise', { heure: '14:30' })).toBe('Reprise à 14:30')
  })

  it('choisit la forme de pluriel avec n (0 et 1 au singulier en français)', () => {
    expect(t('accueil.tuile.mots', { n: 0 })).toBe('0 mot')
    expect(t('accueil.tuile.mots', { n: 1 })).toBe('1 mot')
    expect(t('accueil.tuile.mots', { n: 2 })).toBe('2 mots')
  })

  it('laisse visible une variable oubliée au lieu de la perdre', () => {
    expect(fill('Salut {nom}', {})).toBe('Salut {nom}')
  })

  it('retombe sur le français quand la langue demandée n’a pas la clé, puis préfère l’anglais', () => {
    expect(t('nav.accueil', undefined, 'es')).toBe('Accueil')
    registerCatalog('en', { nav: { accueil: 'Home' } })
    registerCatalog('es', { nav: { reviser: 'Repasar' } })
    try {
      expect(t('nav.accueil', undefined, 'es')).toBe('Home')
      expect(t('nav.reviser', undefined, 'es')).toBe('Repasar')
      expect(t('nav.apprendre', undefined, 'es')).toBe('Apprendre')
    } finally {
      delete catalogs.en
      delete catalogs.es
    }
  })

  it('utilise les formes de pluriel de la langue (russe : one, few, many)', () => {
    registerCatalog('ru', { accueil: { tuile: { mots: { one: '{n} слово', few: '{n} слова', many: '{n} слов', other: '{n} слова' } } } })
    try {
      expect(t('accueil.tuile.mots', { n: 1 }, 'ru')).toBe('1 слово')
      expect(t('accueil.tuile.mots', { n: 3 }, 'ru')).toBe('3 слова')
      expect(t('accueil.tuile.mots', { n: 5 }, 'ru')).toBe('5 слов')
    } finally {
      delete catalogs.ru
    }
  })
})

describe('catalogue français', () => {
  const keys = keysOf(fr)

  it('n’a aucun texte vide et chaque message se retrouve par sa clé', () => {
    expect(keys.length).toBeGreaterThan(50)
    for (const k of keys) {
      const m = findMessage(fr, k)
      expect(m, k).toBeTruthy()
      const texts = typeof m === 'string' ? [m] : Object.values(m ?? {})
      for (const x of texts) expect(x.trim(), k).not.toBe('')
    }
  })

  it('écrit les apostrophes en typographique (’) et sans cédille roumaine', () => {
    for (const k of keys) {
      const m = findMessage(fr, k)
      const texts = typeof m === 'string' ? [m] : Object.values(m ?? {})
      for (const x of texts) {
        expect(x, k).not.toMatch(/\w'\w/)
        expect(x, k).not.toMatch(/[şţ]/)
      }
    }
  })

  it('donne les mêmes variables à toutes les formes d’un pluriel (« one » peut en avoir moins)', () => {
    for (const k of keys) {
      const m = findMessage(fr, k)
      if (typeof m === 'string' || !m) continue
      // La forme « one » peut écrire le nombre en lettres (« Une leçon ») : ses variables sont alors incluses dans celles de « other ».
      const other = new Set(varsOf(m.other))
      for (const [form, text] of Object.entries(m)) {
        const vars = varsOf(text)
        if (form === 'one') expect(vars.every((v) => other.has(v)), `${k}.one`).toBe(true)
        else expect(vars, `${k}.${form}`).toEqual([...other])
      }
    }
  })
})

describe('listes dans un message', () => {
  it('les initiales des jours sont sept, de dimanche à samedi', () => {
    expect(t('initialesJours.semaine').split(' ')).toHaveLength(7)
  })
})
