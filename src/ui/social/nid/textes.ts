import { t } from '../../../i18n'
import type { Ami } from '../../../engine/social-exemples'

export const nouvelle = (a: Ami): string => t(`socialNid.nouvelle.${a.id}`, { nom: a.nom })

export function nomDeLangue(langue: 'ro' | 'en' | 'es' | 'it'): string {
  const nom = t(`langues.${langue}`)
  return nom[0].toUpperCase() + nom.slice(1)
}

export const langueNiveau = (a: Ami): string => t('socialNid.langueNiveau', { langue: nomDeLangue(a.langue), niveau: a.niveau })
