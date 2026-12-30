import { afterEach, describe, expect, it } from 'vitest'
import { currencyName, setTargetLang, setUiLang } from '../src/engine/langs'
import { registerAllCatalogs } from '../src/i18n/catalogs'
import { t } from '../src/i18n'

describe('monnaie selon la langue apprise', () => {
  registerAllCatalogs()
  afterEach(() => { setTargetLang('ro'); setUiLang('fr') })

  it('garde les lei en roumain', () => {
    setTargetLang('ro'); setUiLang('en')
    expect(t('objetFiche.acheter', { n: 300 })).toBe('Buy for 300 lei')
  })
  it('passe aux crowns en anglais, aux couronnes en interface française', () => {
    setTargetLang('en'); setUiLang('en')
    expect(t('objetFiche.acheter', { n: 300 })).toBe('Buy for 300 crowns')
    setUiLang('fr')
    expect(t('objetFiche.acheter', { n: 300 })).toBe('Acheter pour 300 couronnes')
    expect(t('lei.pour10')).toBe('Couronnes pour 10 questions')
  })
  it('ne touche ni aux nombres ni aux leçons de roumain', () => {
    setTargetLang('en'); setUiLang('en')
    expect(t('jeuDuJour.rends')).not.toContain('lei') // le Marché rend la monnaie du monde appris
    expect(t('tableauNombres.direLei')).toContain('lei')
    expect(t('minijeuMoteur.nombres.unAdix.note' as never)).toContain('doi lei')
  })
  it('passe aux doblones en espagnol', () => {
    setTargetLang('es'); setUiLang('fr')
    expect(t('objetFiche.acheter', { n: 300 })).toBe('Acheter pour 300 doblones')
    setUiLang('en')
    expect(t('objetFiche.acheter', { n: 300 })).toBe('Buy for 300 doubloons')
  })
  it('passe aux francs en français', () => {
    setTargetLang('fr'); setUiLang('en')
    expect(t('objetFiche.acheter', { n: 300 })).toBe('Buy for 300 francs')
    setUiLang('de')
    expect(currencyName('fr', 'de')).toBe('Franken')
  })
  it('passe aux roubles en russe', () => {
    setTargetLang('ru'); setUiLang('fr')
    expect(t('objetFiche.acheter', { n: 300 })).toBe('Acheter pour 300 roubles')
    setUiLang('en')
    expect(t('objetFiche.acheter', { n: 300 })).toBe('Buy for 300 roubles')
  })
  it('passe aux zlotys en polonais', () => {
    setTargetLang('pl'); setUiLang('fr')
    expect(t('objetFiche.acheter', { n: 300 })).toBe('Acheter pour 300 zlotys')
    setUiLang('en')
    expect(t('objetFiche.acheter', { n: 300 })).toBe('Buy for 300 zlotys')
  })
  it('passe aux euros en grec', () => {
    setTargetLang('el'); setUiLang('fr')
    expect(t('objetFiche.acheter', { n: 300 })).toBe('Acheter pour 300 euros')
  })
  it('passe aux hryvnias en ukrainien', () => {
    setTargetLang('uk'); setUiLang('fr')
    expect(t('objetFiche.acheter', { n: 300 })).toBe('Acheter pour 300 hryvnias')
  })
  it('passe aux shillings en swahili', () => {
    setTargetLang('sw'); setUiLang('fr')
    expect(t('objetFiche.acheter', { n: 300 })).toBe('Acheter pour 300 shillings')
  })
  it('passe aux marks en allemand', () => {
    setTargetLang('de'); setUiLang('fr')
    expect(t('objetFiche.acheter', { n: 300 })).toBe('Acheter pour 300 marks')
    setUiLang('en')
    expect(t('objetFiche.acheter', { n: 300 })).toBe('Buy for 300 marks')
  })
  it('passe aux lires en italien', () => {
    setTargetLang('it'); setUiLang('fr')
    expect(t('objetFiche.acheter', { n: 300 })).toBe('Acheter pour 300 lires')
    setUiLang('en')
    expect(t('objetFiche.acheter', { n: 300 })).toBe('Buy for 300 lire')
  })
  it('donne lei par défaut', () => { expect(currencyName('ro', 'fr')).toBe('lei'); expect(currencyName('fr', 'fr')).toBe('francs') })
})

describe('phrases de la langue apprise', () => {
  afterEach(() => { setTargetLang('ro'); setUiLang('fr') })
  it('le salut suit la langue apprise', async () => {
    const { salut } = await import('../src/engine/salut')
    const { phrase } = await import('../src/engine/phrases-langue')
    setTargetLang('en'); expect(phrase(salut(7))).toBe('Good morning'); expect(phrase(salut(20))).toBe('Good evening')
    setTargetLang('ro'); expect(phrase(salut(7))).toBe('Bună dimineața')
  })
  it('chaque phrase existe dans chaque langue apprise, et la traduction disparaît quand l\'interface est la langue apprise', async () => {
    const { PHRASE_IDS, phrase, pair } = await import('../src/engine/phrases-langue')
    for (const id of PHRASE_IDS) { expect(phrase(id, 'en')).toBeTruthy(); expect(phrase(id, 'en')).not.toBe(phrase(id, 'ro')) }
    for (const id of PHRASE_IDS) { expect(phrase(id, 'es')).toBeTruthy(); expect(phrase(id, 'es')).not.toBe(phrase(id, 'ro')) }
    for (const id of PHRASE_IDS) { expect(phrase(id, 'de')).toBeTruthy(); expect(phrase(id, 'de')).not.toBe(phrase(id, 'ro')) }
    for (const id of PHRASE_IDS) { expect(phrase(id, 'it')).toBeTruthy(); expect(phrase(id, 'it')).not.toBe(phrase(id, 'ro')) }
    for (const id of PHRASE_IDS) { expect(phrase(id, 'fr')).toBeTruthy(); expect(phrase(id, 'fr')).not.toBe(phrase(id, 'ro')) }
    setTargetLang('es'); setUiLang('fr'); expect(pair('bulleQuiz', 'Un petit quiz ?')).toEqual(['¿Un quiz rápido?', 'Un petit quiz ?'])
    setTargetLang('en'); setUiLang('en'); expect(pair('bulleQuiz', 'x')).toEqual(['A quick quiz?'])
    setUiLang('fr'); expect(pair('bulleQuiz', 'Un petit quiz ?')).toEqual(['A quick quiz?', 'Un petit quiz ?'])
  })
})

describe('nom de la langue apprise dans les consignes', () => {
  afterEach(() => { setTargetLang('ro'); setUiLang('fr') })
  it('{cible} suit la langue apprise, dans la langue de l\'interface', () => {
    setTargetLang('ro'); setUiLang('fr'); expect(t('quizTypes.consigneTaper')).toBe('Traduis en roumain')
    setTargetLang('en'); expect(t('quizTypes.consigneTaper')).toBe('Traduis en anglais')
    setUiLang('en'); expect(t('quizTypes.consigneTaper')).toBe('Translate into English')
  })
  it('seul le roumain affiche la barre de diacritiques roumains', async () => {
    const { SPECIAL_LETTERS } = await import('../src/engine/langs')
    expect(SPECIAL_LETTERS.ro).toContain('ș')
    expect(SPECIAL_LETTERS.en).toBeUndefined()
    expect(SPECIAL_LETTERS.es).toContain('ñ')
  })
})
