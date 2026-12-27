import { describe, expect, it } from 'vitest'
import { avecNom, chiffres, compteActif, connecter, deconnecter, emailValide, lireEtat, retirer, type EtatCompte } from '../src/engine/compte'
import { adresser, postale } from '../src/engine/fete-jour'
import { UI_LANGS } from '../src/engine/langs'
import { t } from '../src/i18n'

const VIDE: EtatCompte = { connus: [] }
const ana = { prenom: 'Ana', email: 'ana@exemple.fr', methode: 'email' } as const
const ion = { prenom: 'Ion', email: 'ion@exemple.fr', methode: 'google' } as const

describe('compte', () => {
  it('connecte, déconnecte et garde le compte connu', () => {
    const e = connecter(VIDE, ana)
    expect(compteActif(e)).toEqual(ana)
    const apres = deconnecter(e)
    expect(compteActif(apres)).toBeUndefined()
    expect(apres.connus).toEqual([ana])
  })
  it('une simple connexion garde le prénom déjà connu, sans doublon', () => {
    const e = connecter(connecter(VIDE, ana), { prenom: '', email: ' ANA@exemple.fr ', methode: 'email' })
    expect(e.connus).toEqual([ana])
  })
  it('le compte le plus récent passe devant', () => {
    expect(connecter(connecter(VIDE, ana), ion).connus.map((c) => c.prenom)).toEqual(['Ion', 'Ana'])
  })
  it('retirer un autre compte ne déconnecte pas ; retirer le sien, si', () => {
    const e = connecter(connecter(VIDE, ana), ion)
    expect(compteActif(retirer(e, ana.email))).toEqual(ion)
    expect(retirer(e, ion.email)).toEqual({ connus: [ana] })
  })
  it('relit un état abîmé sans planter', () => {
    for (const brut of [null, '', '{', 'null', '[]', '{"connus":3}', '{"actif":"x"}', '{"connus":[null,{"email":1}]}'])
      expect(lireEtat(brut)).toEqual(VIDE)
    const e = connecter(VIDE, ana)
    expect(lireEtat(JSON.stringify(e))).toEqual(e)
  })
  it('adresse et code', () => {
    expect(['a@b.fr', ' a.b+c@d.co '].every(emailValide)).toBe(true)
    expect(['', 'a', 'a@b', 'a b@c.fr', '@b.fr'].some(emailValide)).toBe(false)
    expect(chiffres('482 913')).toBe('482913')
    expect(chiffres('12a34567')).toBe('123456')
  })
})

describe('carte postale sans prénom', () => {
  it('commence par le vœu', () => {
    expect(postale('anniversaire', 'Ana').ro).toMatch(/^Dragă Ana, la mulți ani!/)
    expect(postale('anniversaire').ro).toMatch(/^La mulți ani!/)
    expect(postale('anniversaire').fr).toMatch(/^Joyeux anniversaire/)
  })
  it.each(UI_LANGS.map((l) => l.code))('ne laisse jamais {nom} à l’écran (interface %s)', (code) => {
    const cles = ['postaleBarza', 'postaleAnniv', 'postaleBarzaEn', 'postaleAnnivEn', 'postaleBarzaEs', 'postaleAnnivEs'] as const
    for (const cle of cles) for (const face of ['ro', 'fr'] as const) {
      const texte = adresser(t(`feteMoteur.${cle}.${face}`, undefined, code))
      expect(texte).not.toMatch(/\{nom\}/)
      expect(texte).toMatch(/^[¡¿]?\p{Lu}/u)
    }
  })
  it('félicitations avec et sans prénom', () => {
    expect(avecNom('Bravo, {nom} !', 'Ana')).toBe('Bravo, Ana !')
    expect(avecNom('Bravo, {nom} !')).toBe('Bravo !')
    expect(avecNom('¡Bravo, {nom}!')).toBe('¡Bravo!')
  })
})
