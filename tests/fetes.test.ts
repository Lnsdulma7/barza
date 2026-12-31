import { describe, expect, it } from 'vitest'
import { dateOf, occurrencesBetween, orthodoxEaster, pendingFete, validateCalendrier, westernEaster, type Fete } from '../src/engine/fetes'

const ymd = (d?: Date) => (d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : undefined)

const f = (id: string, date: Fete['date'], extra: Partial<Fete> = {}): Fete => ({
  id, ro: id, fr: id, salut: { ro: 'x', fr: 'x' }, date, icone: id, pack: `fete.${id}`, ferie: true, ...extra,
})

const CAL: Fete[] = [
  f('anul-nou', { type: 'fixe', mois: 1, jour: 1 }),
  f('craciun-vechi', { type: 'fixe', mois: 1, jour: 7 }),
  f('paste', { type: 'paques', decalage: 0 }),
  f('blajini', { type: 'paques', decalage: 8 }),
  f('anniversaire', { type: 'anniversaire' }),
  f('ziua-vinului', { type: 'premier-samedi', mois: 10 }),
  f('ziua-barza', { type: 'fixe', mois: 12, jour: 9 }, { depuis: 2027 }),
  f('craciun', { type: 'fixe', mois: 12, jour: 25 }),
]

describe('Pâques orthodoxe', () => {
  // Dates publiées (calendriers orthodoxes) : 2024-05-05, 2025-04-20, 2026-04-12, 2027-05-02, 2028-04-16, 2030-04-28.
  it.each([
    [2024, '2024-05-05'], [2025, '2025-04-20'], [2026, '2026-04-12'], [2027, '2027-05-02'], [2028, '2028-04-16'], [2030, '2030-04-28'],
  ])('%i', (y, want) => {
    const d = orthodoxEaster(y)
    expect(ymd(d)).toBe(want)
    expect(d.getDay()).toBe(0)
  })
  it('Paștele Blajinilor tombe le lundi, 8 jours après (2027-05-10)', () => {
    const d = dateOf(CAL[3], 2027)!
    expect(ymd(d)).toBe('2027-05-10')
    expect(d.getDay()).toBe(1)
  })
})

describe('dates des fêtes', () => {
  it('Ziua Vinului : premier samedi d’octobre (2025-10-04, 2026-10-03)', () => {
    expect(ymd(dateOf(CAL[5], 2025))).toBe('2025-10-04')
    expect(ymd(dateOf(CAL[5], 2026))).toBe('2026-10-03')
  })
  it('anniversaire : date du profil, rien sans date', () => {
    expect(ymd(dateOf(CAL[4], 2027, '08-07'))).toBe('2027-08-07')
    expect(dateOf(CAL[4], 2027)).toBeUndefined()
  })
  it('une fête n’existe pas avant sa première année', () => {
    expect(dateOf(CAL[6], 2026)).toBeUndefined()
    expect(ymd(dateOf(CAL[6], 2027))).toBe('2027-12-09')
  })
  it('occurrences dans l’ordre, à cheval sur deux années', () => {
    const o = occurrencesBetween(CAL, new Date(2026, 11, 20), new Date(2027, 0, 10))
    expect(o.map((x) => x.key)).toEqual(['craciun:2026', 'anul-nou:2027', 'craciun-vechi:2027'])
  })
})

describe('fête en attente', () => {
  const since = new Date(2026, 11, 10)
  it('rien avant la mise en service (le 9 décembre 2026 n’est pas proposé)', () => {
    expect(pendingFete(CAL, new Set(), new Date(2026, 11, 12), since)).toBeUndefined()
  })
  it('le jour même, puis les jours suivants tant qu’elle n’est pas faite', () => {
    expect(pendingFete(CAL, new Set(), new Date(2026, 11, 25), since)?.key).toBe('craciun:2026')
    expect(pendingFete(CAL, new Set(), new Date(2026, 11, 30, 18), since)?.key).toBe('craciun:2026')
  })
  it('faite : plus rien jusqu’à la suivante', () => {
    expect(pendingFete(CAL, new Set(['craciun:2026']), new Date(2026, 11, 28), since)).toBeUndefined()
  })
  it('la fête suivante remplace celle qui n’a pas été faite', () => {
    expect(pendingFete(CAL, new Set(), new Date(2027, 0, 2), since)?.key).toBe('anul-nou:2027')
  })
  it('anniversaire de Léo le 7 août', () => {
    expect(pendingFete(CAL, new Set(), new Date(2027, 7, 7, 9), since, '08-07')?.key).toBe('anniversaire:2027')
  })
  it('deux fêtes le même jour : la première non faite', () => {
    const cal = [...CAL, f('ziua-europei', { type: 'fixe', mois: 1, jour: 7 })]
    expect(pendingFete(cal, new Set(), new Date(2027, 0, 7), since)?.key).toBe('craciun-vechi:2027')
    expect(pendingFete(cal, new Set(['craciun-vechi:2027']), new Date(2027, 0, 7), since)?.key).toBe('ziua-europei:2027')
  })
})

describe('validation du calendrier', () => {
  it('signale doublons, pack inconnu et cédilles', () => {
    const errs = validateCalendrier({ fetes: [CAL[0], CAL[0], f('x', { type: 'fixe', mois: 13, jour: 1 }, { ro: 'Ziua Ţării' })] }, new Set(['fete.anul-nou']))
    expect(errs.join('\n')).toMatch(/double/)
    expect(errs.join('\n')).toMatch(/pack inconnu fete.x/)
    expect(errs.join('\n')).toMatch(/date invalide/)
    expect(errs.join('\n')).toMatch(/cédille/)
  })
})

// ---------------------------------------------------------------- base locale
import 'fake-indexeddb/auto'
import { BarzaDB } from '../src/db/db'
import { addFeteWords, completeFete, FETE_PACKS, FETES, feteById, feteItems, loadFetesContext, markFetesStart, parseOccurrence, syncFetePacks } from '../src/db/fetes-data'
import { syncEmbeddedPacks } from '../src/db/reviews'

describe('fêtes en base locale', () => {
  it('chaque fête du calendrier a son pack, sa fiche et au moins 12 mots', () => {
    for (const f of FETES) {
      expect(FETE_PACKS.has(f.pack), f.id).toBe(true)
      expect(feteItems(f).length, f.id).toBeGreaterThanOrEqual(12)
    }
  })

  it('mise en service, fête en attente puis faite', async () => {
    const base = new BarzaDB(`fetes-${Math.random()}`)
    await markFetesStart(new Date(2026, 11, 10), base)
    await markFetesStart(new Date(2026, 11, 20), base)
    let ctx = await loadFetesContext(new Date(2026, 11, 26), base)
    expect(ctx.since.getDate()).toBe(10)
    expect(ctx.pending?.key).toBe('craciun:2026')
    await completeFete(ctx.pending!, new Date(2026, 11, 26), base)
    ctx = await loadFetesContext(new Date(2026, 11, 27), base)
    expect(ctx.pending).toBeUndefined()
    expect(ctx.done.has('craciun:2026')).toBe(true)
    // Le 9 décembre 2026 (avant la mise en service et avant 2027) n'est jamais proposé.
    expect((await loadFetesContext(new Date(2026, 11, 12), base)).pending).toBeUndefined()
  })

  it('anniversaire : 7 août par défaut', async () => {
    const base = new BarzaDB(`fetes-${Math.random()}`)
    await markFetesStart(new Date(2026, 11, 10), base)
    expect((await loadFetesContext(new Date(2027, 7, 8), base)).pending?.key).toBe('anniversaire:2027')
    expect(parseOccurrence('anniversaire:2027')?.date.getDate()).toBe(7)
  })

  it('ajout des mots : cartes créées une fois, en tête des nouveaux, réinstallées après import', async () => {
    const base = new BarzaDB(`fetes-${Math.random()}`)
    const craciun = feteById('craciun')!
    const n = await addFeteWords(craciun, new Date(), base)
    expect(n).toBe(feteItems(craciun).length)
    expect(await addFeteWords(craciun, new Date(), base)).toBe(0)
    const card = await base.cards.get(`${feteItems(craciun)[0].id}#rec`)
    expect(card?.createdAt.getFullYear()).toBe(2000)
    expect((await loadFetesContext(new Date(), base)).added.has('fete.craciun')).toBe(true)
    // Sauvegarde importée : cartes présentes, pack absent → réinstallé au démarrage.
    await base.packs.delete('fete.craciun')
    await syncFetePacks(base)
    expect(await base.packs.get('fete.craciun')).toBeTruthy()
    expect(await base.packs.get('fete.anul-nou')).toBeUndefined()
    // Les packs des fêtes ne créent pas de cartes d'office.
    await syncEmbeddedPacks([], base)
    expect(await base.cards.where('itemId').startsWith('voc.fete-anul-nou.').count()).toBe(0)
  })
})

describe('fêtes du monde anglais', () => {
  // Pâques occidental publié : 2026-04-05, 2027-03-28, 2028-04-16.
  it.each([[2026, '2026-04-05'], [2027, '2027-03-28'], [2028, '2028-04-16']])('Pâques occidental %i', (y, want) => {
    const d = westernEaster(y)
    expect(ymd(d)).toBe(want)
    expect(d.getDay()).toBe(0)
  })
  const pancake = f('pancake', { type: 'paques-occ', decalage: -47 })
  const thanks = f('thanksgiving', { type: 'jour-du-mois', mois: 11, jour: 4, rang: 4 })
  it('Pancake Day : mardi, 47 jours avant Pâques (2027-02-09)', () => {
    const d = dateOf(pancake, 2027)!
    expect(ymd(d)).toBe('2027-02-09')
    expect(d.getDay()).toBe(2)
  })
  it('Thanksgiving : 4e jeudi de novembre (2026-11-26, 2027-11-25, 2028-11-23)', () => {
    for (const [y, want] of [[2026, '2026-11-26'], [2027, '2027-11-25'], [2028, '2028-11-23']] as const) {
      const d = dateOf(thanks, y)!
      expect(ymd(d)).toBe(want)
      expect(d.getDay()).toBe(4)
    }
  })
  it('refuse une règle jour-du-mois invalide', () => {
    const bad = f('x', { type: 'jour-du-mois', mois: 11, jour: 9, rang: 4 }, { pack: 'p' })
    expect(validateCalendrier({ fetes: [bad] }, new Set(['p']))).toEqual(['x : règle jour-du-mois invalide'])
  })
})

describe('règle table : date lunaire écrite à l’avance (monde swahili)', () => {
  const idd = f('idd', { type: 'table', dates: { '2027': '03-09', '2028': '02-26' } }, { pack: 'p', quand: { fr: 'date lunaire, à un jour près' } })
  it('donne la date de l’année, et rien hors de la table (sans erreur)', () => {
    expect(ymd(dateOf(idd, 2027))).toBe('2027-03-09')
    expect(ymd(dateOf(idd, 2028))).toBe('2028-02-26')
    expect(dateOf(idd, 2026)).toBeUndefined()
    expect(dateOf(idd, 2033)).toBeUndefined()
  })
  it('les occurrences ne comptent que les années de la table', () => {
    const occ = occurrencesBetween([idd], new Date(2026, 0, 1), new Date(2029, 11, 31))
    expect(occ.map((o) => o.key)).toEqual(['idd:2027', 'idd:2028'])
  })
  it('le validateur accepte une table correcte et refuse les erreurs', () => {
    expect(validateCalendrier({ fetes: [idd] }, new Set(['p']))).toEqual([])
    const mal = (dates: Record<string, string>, quand?: Fete['quand']) => validateCalendrier({ fetes: [f('x', { type: 'table', dates }, { pack: 'p', quand })] }, new Set(['p'])).join('\n')
    expect(mal({}, { fr: 'x' })).toMatch(/vide/)
    expect(mal({ '2027': '02-30' }, { fr: 'x' })).toMatch(/date invalide/)
    expect(mal({ '27': '03-09' }, { fr: 'x' })).toMatch(/année invalide/)
    expect(mal({ '2027': '03-09' })).toMatch(/quand/)
  })
})
