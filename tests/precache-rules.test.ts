import { describe, expect, it } from 'vitest'
import { dessinsDesBoss, estADemande, estDessinDeBoss, langueDuFichier } from '../scripts/precache-rules'

describe('précache : ce qui est gardé à la demande', () => {
  it('contenu des langues hors ro/fr/en', () => {
    expect(langueDuFichier('assets/ja.core.a1.bunpou-C7KcvS4Z.js')).toBe('ja')
    expect(langueDuFichier('assets/fr.core.a1.salutations-AAAAAAAA.js')).toBeNull()
    expect(langueDuFichier('assets/en.core.a1.salutations-AAAAAAAA.js')).toBeNull()
    expect(langueDuFichier('assets/core.b1.grammaire-1-Xayz2ToP.js')).toBeNull()
    expect(langueDuFichier('assets/index-Cvsbai7S.js')).toBeNull()
  })
  it('dessins de boss seulement', () => {
    expect(estDessinDeBoss('assets/ryujin-defi-ChXhRdWN.svg')).toBe(true)
    expect(estDessinDeBoss('assets/baba-vaincu-DIEAhJNc.svg')).toBe(true)
    expect(estDessinDeBoss('assets/accordeon-CD7NZWFm.svg')).toBe(false)
    expect(estDessinDeBoss('assets/bunica-content-DIEAhJNc.svg')).toBe(false)
    expect(estADemande('assets/index-Cvsbai7S.js')).toBe(false)
  })
  it('préchargement : les dessins du monde actif', () => {
    const tous = ['assets/afanc-defi-C0w6mutg.svg', 'assets/afanc-vaincu-DhTil8ud.svg', 'assets/ryujin-defi-ChXhRdWN.svg']
    expect(dessinsDesBoss(tous, ['afanc'])).toEqual(tous.slice(0, 2))
  })
})
