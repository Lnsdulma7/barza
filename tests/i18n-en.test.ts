// Catalogue anglais : mêmes clés et mêmes variables que le français, pas de français resté dedans.
import { describe, expect, it } from 'vitest'
import { findMessage, keysOf, t, varsOf, type Message } from '../src/i18n'
import { en } from '../src/i18n/en'
import { fr } from '../src/i18n/fr'
import { registerAllCatalogs } from '../src/i18n/catalogs'
import { setUiLang } from '../src/engine/langs'

const texts = (m: Message | undefined) => (m == null ? [] : typeof m === 'string' ? [m] : Object.values(m))
const frKeys = keysOf(fr)
const enKeys = keysOf(en as never)

describe('catalogue anglais', () => {
  it('a exactement les clés du catalogue français', () => {
    expect(new Set(enKeys)).toEqual(new Set(frKeys))
  })

  it('garde les variables de chaque message, sans en ajouter', () => {
    for (const k of frKeys) {
      const f = findMessage(fr, k)!
      const e = findMessage(en as never, k)!
      const frVars = new Set(texts(f).flatMap((x) => varsOf(x)))
      const enVars = new Set(texts(e).flatMap((x) => varsOf(x)))
      // L'anglais peut écrire « a » au lieu de {n} dans la forme « one », mais pas ajouter ni oublier une variable de « other ».
      for (const v of enVars) expect(frVars.has(v), `${k} : variable {${v}} inconnue`).toBe(true)
      const enOther = typeof e === 'string' ? e : e.other
      const frOther = typeof f === 'string' ? f : f.other
      expect(varsOf(enOther), k).toEqual(varsOf(frOther))
    }
  })

  it('n’a aucun texte vide, apostrophes typographiques, pas de cédille roumaine', () => {
    for (const k of enKeys) {
      for (const x of texts(findMessage(en as never, k))) {
        expect(x.trim(), k).not.toBe('')
        expect(x, k).not.toMatch(/\w'\w/)
        expect(x, k).not.toMatch(/[şţ]/)
      }
    }
  })

  it('ne laisse pas de lettres accentuées françaises (le roumain ă â î ș ț reste permis)', () => {
    // « Léo » (nom du joueur) et « Genève/Montréal » sont permis ; le roumain (ă â î ș ț) n’est pas du français.
    for (const k of enKeys) {
      // Textes de fête appris en espagnol (accents espagnols permis), comme le roumain.
      if (/^feuReactions\.\w+\.es$/.test(k) || /\.(gramEs|courtEs|postaleBarzaEs|postaleAnnivEs)\b/.test(k)) continue
      for (const x of texts(findMessage(en as never, k))) {
        const sans = x.replace(/Léo/g, '')
        expect(sans, k).not.toMatch(/[éèêëàùçôûœ]/)
      }
    }
  })
})

describe('t() en anglais', () => {
  it('lit le catalogue anglais, avec les pluriels anglais', () => {
    registerAllCatalogs()
    setUiLang('en')
    try {
      expect(t('nav.accueil')).toBe('Home')
      expect(t('accueil.tuile.mots', { n: 1 })).toBe('1 word')
      expect(t('accueil.tuile.mots', { n: 0 })).toBe('0 words')
      expect(t('accueil.tuile.mots', { n: 2 })).toBe('2 words')
    } finally {
      setUiLang('fr')
    }
  })
})
