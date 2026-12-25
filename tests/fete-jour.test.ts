import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { carteOf, couleursOf, estSobre, FETE_COULEURS, FETE_COURT, FETE_GRAM, musiqueOf, pagesAOuvrir, postale, retardTexte, vueKey } from '../src/engine/fete-jour'
import { FETE_TRACKS, trackSeconds } from '../src/engine/fete-music'
import { latestFeteDay, type Fete, type Occurrence } from '../src/engine/fetes'
import { BarzaDB } from '../src/db/db'
import { FETES, loadFetesContext, markFetesStart, markFeteVue, completeFete, parseOccurrence } from '../src/db/fetes-data'

describe('cartes et musiques de fête', () => {
  it('K3 pour Crăciun, K2 pour les anniversaires, K1 pour les autres', () => {
    expect(carteOf('craciun')).toBe('troupe')
    expect(carteOf('anniversaire')).toBe('postale')
    expect(carteOf('ziua-barza')).toBe('postale')
    for (const f of FETES.filter((x) => !['craciun', 'anniversaire', 'ziua-barza'].includes(x.id))) expect(carteOf(f.id), f.id).toBe('brodee')
  })
  it('Colindă en hiver, Fanfare sinon', () => {
    for (const id of ['craciun', 'anul-nou', 'craciun-vechi', 'boboteaza', 'ziua-barza']) expect(musiqueOf(id)).toBe('colinda')
    for (const id of ['martisor', 'paste', 'anniversaire', 'ziua-vinului']) expect(musiqueOf(id)).toBe('fanfare')
  })
  it('chaque fête a ses couleurs, son nom court et son point de grammaire', () => {
    for (const f of FETES) {
      expect(FETE_COULEURS[f.id], f.id).toBeTruthy()
      expect(FETE_COURT[f.id], f.id).toBeTruthy()
      expect(FETE_GRAM[f.id], f.id).toBeTruthy()
      expect(couleursOf(f.id)).toHaveLength(4)
    }
  })
  it('les points de grammaire : bonne réponse en premier, trou présent, diacritiques à virgule', () => {
    for (const [id, g] of Object.entries(FETE_GRAM)) {
      expect(g.q.ro, id).toContain('___')
      expect(new Set(g.q.choix).size, id).toBe(3)
      expect(g.titre.length, id).toBeLessThanOrEqual(30)
      const all = [g.ro, g.q.ro, ...g.q.choix].join(' ')
      expect(all, id).not.toMatch(/[şţŞŢ]/)
      // la bonne réponse complète la phrase de l'exemple : elle ne doit pas figurer dans les mauvaises
      expect(g.q.choix.slice(1), id).not.toContain(g.q.choix[0])
    }
  })
  it('retard : hier, il y a N jours, rien le jour même', () => {
    expect(retardTexte(0, 'Crăciun')).toBeUndefined()
    expect(retardTexte(1, 'Crăciun')).toMatch(/^Hier, c’était Crăciun/)
    expect(retardTexte(4, 'ton anniversaire')).toMatch(/^Il y a 4 jours, c’était ton anniversaire/)
  })
  it('carte postale : Ziua Barzei signée par la troupe, anniversaire par Barza', () => {
    expect(postale('ziua-barza', 'Léo').signe).toContain('Bunica')
    expect(postale('anniversaire', 'Léo').signe).toBe('Barza')
  })
  it('musiques : 8 à 14 secondes, sans boucle', () => {
    for (const id of ['fanfare', 'colinda'] as const) {
      expect(FETE_TRACKS[id].notes().length).toBeGreaterThan(50)
      expect(trackSeconds(id)).toBeGreaterThan(7)
      expect(trackSeconds(id)).toBeLessThan(15)
    }
  })
})

const occ = (key: string): Occurrence => ({ key, date: new Date(2026, 11, 25), fete: { id: key.split(':')[0] } as Fete })

describe('pages à ouvrir', () => {
  it('ni faites ni déjà vues', () => {
    const jour = [occ('craciun:2026'), occ('anniversaire:2026')]
    expect(pagesAOuvrir(jour, new Set(), new Set()).map((o) => o.key)).toEqual(['craciun:2026', 'anniversaire:2026'])
    expect(pagesAOuvrir(jour, new Set(['craciun:2026']), new Set()).map((o) => o.key)).toEqual(['anniversaire:2026'])
    expect(pagesAOuvrir(jour, new Set(), new Set(['craciun:2026', 'anniversaire:2026']))).toEqual([])
    expect(vueKey(occ('craciun:2026'))).toBe('fetevue:craciun:2026')
  })
})

describe('jour de fête en base locale', () => {
  it('rattrapage jusqu’à la fête suivante, une seule fois, seulement la plus récente', async () => {
    const base = new BarzaDB(`fj-${Math.random()}`)
    await markFetesStart(new Date(2026, 11, 1), base)
    // Crăciun (25/12) : visible le jour même et avec du retard, jusqu'à Anul Nou
    let c = await loadFetesContext(new Date(2026, 11, 25), base)
    expect(pagesAOuvrir(c.jour, c.done, c.vues).map((o) => o.fete.id)).toContain('craciun')
    c = await loadFetesContext(new Date(2026, 11, 29), base)
    expect(pagesAOuvrir(c.jour, c.done, c.vues).map((o) => o.fete.id)).toEqual(['craciun'])
    await markFeteVue(['craciun:2026'], new Date(2026, 11, 29), base)
    c = await loadFetesContext(new Date(2026, 11, 30), base)
    expect(pagesAOuvrir(c.jour, c.done, c.vues)).toEqual([])
    // Anul Nou (1er janvier) : nouvelle page
    c = await loadFetesContext(new Date(2027, 0, 1), base)
    expect(pagesAOuvrir(c.jour, c.done, c.vues).map((o) => o.fete.id)).toEqual(['anul-nou'])
  })
  it('rien avant la mise en service (1er lancement)', async () => {
    const base = new BarzaDB(`fj-${Math.random()}`)
    await markFetesStart(new Date(2026, 11, 28), base)
    const c = await loadFetesContext(new Date(2026, 11, 28), base)
    expect(pagesAOuvrir(c.jour, c.done, c.vues)).toEqual([])
  })
  it('le menu de fête reste le jour où la fête est faite', async () => {
    const base = new BarzaDB(`fj-${Math.random()}`)
    await markFetesStart(new Date(2026, 11, 1), base)
    const o = parseOccurrence('craciun:2026')!
    let c = await loadFetesContext(new Date(2026, 11, 25), base)
    expect(c.menu?.key).toBe('craciun:2026')
    await completeFete(o, new Date(2026, 11, 25, 10), base)
    c = await loadFetesContext(new Date(2026, 11, 25, 18), base)
    expect(c.menu?.key).toBe('craciun:2026')
    c = await loadFetesContext(new Date(2026, 11, 26), base)
    expect(c.menu).toBeUndefined()
  })
  it('latestFeteDay : deux fêtes le même jour sortent ensemble', () => {
    const fetes = [
      { id: 'a', ro: 'a', fr: 'a', salut: { ro: '', fr: '' }, date: { type: 'fixe', mois: 12, jour: 25 }, icone: 'a', pack: 'p', ferie: true },
      { id: 'b', ro: 'b', fr: 'b', salut: { ro: '', fr: '' }, date: { type: 'fixe', mois: 12, jour: 25 }, icone: 'b', pack: 'p', ferie: true },
    ] as Fete[]
    expect(latestFeteDay(fetes, new Date(2026, 11, 27), new Date(2026, 0, 1))).toHaveLength(2)
  })
})

describe('monde anglais : couleurs et musique', () => {
  const EN_IDS = ['new-year', 'burns', 'valentine', 'pancake', 'patrick', 'easter', 'independence', 'halloween', 'bonfire', 'remembrance', 'thanksgiving', 'christmas', 'boxing']
  it('chaque fête a ses couleurs, avec un texte blanc lisible (≥ 4,5:1) sur le fond', () => {
    const lum = (h: string) => {
      const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
    }
    for (const id of EN_IDS) {
      expect(FETE_COULEURS[id], id).toBeTruthy()
      expect(1.05 / (lum(FETE_COULEURS[id][0]) + 0.05), id).toBeGreaterThanOrEqual(4.5)
    }
  })
  it('Christmas a la carte de la troupe, Remembrance est sobre (ni musique ni confettis)', () => {
    expect(carteOf('christmas')).toBe('troupe')
    expect(musiqueOf('remembrance')).toBeUndefined()
    expect(estSobre('remembrance')).toBe(true)
    for (const id of ['new-year', 'christmas', 'boxing']) expect(musiqueOf(id)).toBe('colinda')
    for (const id of ['halloween', 'easter', 'thanksgiving']) expect(musiqueOf(id)).toBe('fanfare')
  })
})
