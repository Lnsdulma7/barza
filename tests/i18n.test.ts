// Textes de l'interface (Storklang v2) : le socle `t()` et le contrôle des catalogues.
import { describe, expect, it } from 'vitest'
import { catalogs, fill, findMessage, keysOf, registerCatalog, t, varsOf } from '../src/i18n'
import { fr } from '../src/i18n/fr'
import { OBJETS, OBJET_FAMILLES, OBJET_IDS } from '../src/engine/objets'
import { CATALOGUE } from '../src/engine/boutique'
import { ACCESSOIRES } from '../src/ui/accessoires'
import { SUCCES, FAMILLES, NIVEAU_FR } from '../src/engine/succes'
import { PALIER_FR, CAT_FR, SPECIAUX } from '../src/engine/trophees'
import { ACCESSOIRES_EXPLOIT } from '../src/db/succes-data'
import { FETE_COURT, FETE_GRAM } from '../src/engine/fete-jour'
import { SAISON_BULLE, HABILLAGE_LABEL } from '../src/engine/saison'
import { palierLabel } from '../src/engine/palier'
import { palierLabel as rankLabel } from '../src/engine/rank'
import { GRAM_THEMES } from '../src/engine/grammar'
import { GRAM_BOSSES } from '../src/engine/boss'
import { TENSES, IMPERATIVE_PERSONS, VERB_SELECTIONS } from '../src/engine/conj'
import { CONJ_BOSS_TEMPS } from '../src/engine/conj-boss'
import { DEFI } from '../src/engine/suggestions'
import { DUEL_TEXT } from '../src/engine/fantome'
import { ENCOURAGEMENT_MESSAGES, encouragementTag } from '../src/engine/encouragement'
import { reminderContent } from '../src/engine/reminders'
import { annonceAchat } from '../src/engine/achat'
import { BULLES, CADRES, CONFETTIS, CRIS_BOUTIQUE, TENUES, THEME_VARA } from '../src/ui/cosmetiques'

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

describe('catalogues à lecture paresseuse (objets, boutique, accessoires, cosmétiques)', () => {
  // Une clé de catalogue absente ferait afficher la clé elle-même (`objets.plume.nom`).
  const cle = /^[a-zA-Z]+\.[\w.]+$/
  const textes: [string, string | undefined][] = []
  for (const id of OBJET_IDS) textes.push([`objet ${id} nom`, OBJETS[id].nom], [`objet ${id} effet`, OBJETS[id].effet])
  for (const f of OBJET_FAMILLES) textes.push([`famille ${f.ids[0]}`, f.titre])
  for (const o of CATALOGUE) textes.push([`boutique ${o.id} nom`, o.nom], [`boutique ${o.id} desc`, o.desc])
  for (const [k, a] of Object.entries(ACCESSOIRES)) textes.push([`accessoire ${k} nom`, a.nom])
  for (const [k, a] of Object.entries(ACCESSOIRES)) if (k !== 'sac') textes.push([`accessoire ${k} avec`, a.avec])
  for (const [n, rec] of Object.entries({ TENUES, CADRES, BULLES, CONFETTIS, CRIS_BOUTIQUE })) for (const [k, v] of Object.entries(rec)) textes.push([`${n} ${k} nom`, v.nom], [`${n} ${k} desc`, v.desc])
  for (const x of SUCCES) textes.push([`succès ${x.id} nom`, x.nom], [`succès ${x.id} mesure1`, x.mesure1], [`succès ${x.id} mesure`, x.mesure], [`succès ${x.id} aide`, x.aide])
  for (const f of FAMILLES) textes.push([`famille de succès ${f.id}`, f.nom])
  for (const [i, n] of [...NIVEAU_FR].entries()) textes.push([`niveau ${i}`, n])
  for (const [i, n] of [...PALIER_FR].entries()) textes.push([`palier ${i}`, n])
  for (const [k, c] of Object.entries(CAT_FR)) textes.push([`catégorie ${k} nom`, c.nom], [`catégorie ${k} aide`, c.aide])
  for (const d of SPECIAUX) textes.push([`trophée spécial ${d.id} nom`, d.nom], [`trophée spécial ${d.id} aide`, d.aide])
  for (const [k, a] of Object.entries(ACCESSOIRES_EXPLOIT)) textes.push([`exploit ${k} nom`, a.nom], [`exploit ${k} desc`, a.desc])
  for (const [k, v] of Object.entries(FETE_COURT)) textes.push([`fête ${k} nom court`, v])
  for (const [k, g] of Object.entries(FETE_GRAM)) textes.push([`fête ${k} titre`, g.titre], [`fête ${k} ro`, g.ro], [`fête ${k} fr`, g.fr], [`fête ${k} explication`, g.explication], [`fête ${k} q ro`, g.q.ro], [`fête ${k} q fr`, g.q.fr], ...g.q.choix.map((c, i): [string, string] => [`fête ${k} choix ${i}`, c]))
  for (const [k, v] of Object.entries(SAISON_BULLE)) textes.push([`bulle ${k} ro`, v[0]], [`bulle ${k} fr`, v[1]])
  for (const [k, v] of Object.entries(HABILLAGE_LABEL)) textes.push([`habillage ${k}`, v])
  for (const x of GRAM_THEMES) textes.push([`thème ${x.id} titre`, x.title], [`thème ${x.id} résumé`, x.summary], [`thème ${x.id} sujets`, x.topics])
  for (const b of GRAM_BOSSES) textes.push([`boss ${b.id} titre`, b.title], [`boss ${b.id} leçons`, b.lessonsLabel], [`boss ${b.id} intro ro`, b.intro.ro], [`boss ${b.id} intro fr`, b.intro.fr], [`boss ${b.id} win ro`, b.win.ro], [`boss ${b.id} win fr`, b.win.fr])
  for (const x of TENSES) textes.push([`temps ${x.id} label`, x.label], [`temps ${x.id} court`, x.short], [`temps ${x.id} au`, x.au])
  for (const [i, x] of [...IMPERATIVE_PERSONS].entries()) textes.push([`personne impératif ${i}`, x])
  for (const x of VERB_SELECTIONS) textes.push([`sélection ${x.id}`, x.label])
  for (const b of CONJ_BOSS_TEMPS) textes.push([`boss temps ${b.id} titre`, b.title], [`boss temps ${b.id} sujet`, b.topic], [`boss temps ${b.id} intro ro`, b.intro.ro], [`boss temps ${b.id} intro fr`, b.intro.fr])
  for (const [k, d] of Object.entries(DEFI)) textes.push([`défi ${k} cat`, d.cat], [`défi ${k} ro`, d.ro], [`défi ${k} fr`, d.fr], [`défi ${k} cta`, d.cta])
  for (const [k, v] of Object.entries(DUEL_TEXT)) textes.push([`duel ${k}`, v])
  for (const [i, m] of ENCOURAGEMENT_MESSAGES.entries()) textes.push([`encouragement ${i} ro`, m.ro], [`encouragement ${i} fr`, m.fr])
  textes.push(['thème Vară nom', THEME_VARA.nom], ['thème Vară desc', THEME_VARA.desc])

  it.each(textes)('%s a un texte', (_nom, texte) => {
    expect(texte).toBeTruthy()
    expect(texte).not.toMatch(cle)
  })
  it('les paliers de jeu et de rang gardent leur texte', () => {
    expect(palierLabel(1)).toBe('Palier 1 · Doux')
    expect(palierLabel(4)).toBe('Palier 4 · Expert')
    expect(rankLabel({ id: 'B2-3', level: 'B2', step: 3, xp: 30000 })).toBe('B2 · palier 3')
  })
  it('la raison « erreurs récentes » s’accorde', () => {
    expect(t('grammaireMoteur.reasons.erreurs', { n: 1 })).toBe('1 erreur récente sur ce point')
    expect(t('grammaireMoteur.reasons.erreurs', { n: 3 })).toBe('3 erreurs récentes sur ce point')
  })
  it('rappel et étiquette s’accordent', () => {
    expect(reminderContent(1).title).toBe('1 carte à revoir')
    expect(reminderContent(5).title).toBe('5 cartes à revoir')
    expect(encouragementTag(1)).toBe('Plus qu’une question')
    expect(encouragementTag(4)).toBe('Plus que 4 questions')
    expect(encouragementTag()).toBe('Presque au bout')
  })
  it('l’annonce d’achat garde sa phrase', () => {
    expect(annonceAchat('Plume', 1250)).toBe('Plume acheté. Solde : 1\u202f250 lei.')
  })
  it('les noms des objets sont ceux d’avant', () => {
    expect(OBJETS['potion-verte'].nom).toBe('Potion')
    expect(OBJETS.fer.nom).toBe('Fer à cheval')
  })
})
