// État de la feuille « Signaler une erreur » : un seul exemplaire, monté dans App, ouvert depuis n'importe quel bandeau.
import { getTargetLang, getUiLang } from '../../engine/langs'
import { ajouter, creer, ecrire, lire, retirer, type Contexte, type Motif, type Signalement } from '../../engine/signalement'

export const signalements = $state<{ liste: Signalement[]; ouvert: Contexte | null; envoye: Signalement | null }>({
  liste: lire(),
  ouvert: null,
  envoye: null,
})

/** Ouvre la feuille pour l'exercice en cours. */
export function signaler(ctx: Contexte) {
  signalements.envoye = null
  signalements.ouvert = ctx
}

export function fermer() {
  signalements.ouvert = null
  signalements.envoye = null
}

/** Enregistre le signalement sur l'appareil ; la feuille passe à l'écran de remerciement. */
export function enregistrer(motif: Motif, note: string) {
  if (!signalements.ouvert) return
  const s = creer(signalements.ouvert, motif, note, { langue: getTargetLang(), interface: getUiLang(), version: __APP_VERSION__ })
  signalements.liste = ajouter(signalements.liste, s)
  ecrire(signalements.liste)
  signalements.envoye = s
}

export function supprimer(id: string) {
  signalements.liste = retirer(signalements.liste, id)
  ecrire(signalements.liste)
}
