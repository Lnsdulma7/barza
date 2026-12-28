// État de l'aperçu, en mémoire seulement : il repart de zéro à la prochaine ouverture de l'app.
import type { EnfantId } from './exemples'

export const suivi = $state({
  enfant: 'lina' as EnfantId,
  /** Objectif en jours par semaine. */
  objectif: 4,
  /** Nombre proposé, tant que l'enfant n'a pas répondu. */
  propose: undefined as number | undefined,
  /** « Aperçu : rien n'a été envoyé » à montrer au retour. */
  envoye: false,
})
