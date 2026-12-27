// Ce qui est ouvert à tous, et ce que la formule Plus ouvre en plus.
import type { Formule } from './abonnement'

// Abonnement Plus (décision de Léo, 2026-12-25) : la vente n'est pas ouverte (pas de compte Apple ni Google). Ce drapeau, faux,
// garde le paiement fermé : aucun achat, aucun argent. Le brancher sur l'achat avec le paiement du store.
export const PLUS_OUVERT: boolean = false

// Aperçu du parcours (demande de Léo, 2026-12-25) : tant que la vente est fermée, on peut quand même cliquer à travers toutes les
// étapes (rappel, comparaison, choix, bienvenue) sans rien acheter. À la fin, les avantages de Plus s'ouvrent pour de vrai sur
// l'appareil (demande de Léo, 2026-12-26). À retirer quand PLUS_OUVERT passe à vrai.
export const PLUS_PARCOURS_APERCU: boolean = true
/** Le parcours est atteignable : vente ouverte, ou aperçu. */
export const PLUS_PARCOURS_ACCESSIBLE: boolean = PLUS_OUVERT || PLUS_PARCOURS_APERCU

// Formule en cours, gardée sur l'appareil. À l'ouverture de la vente, elle viendra du store (voir acheter() dans abonnement.ts).
// Clé à part pour l'aperçu : quand la vente ouvrira, un ancien aperçu ne comptera pas comme un abonnement.
const CLE_FORMULE = PLUS_OUVERT ? 'storklang.plus.actif' : 'storklang.plus.apercu'
function lireFormule(): Formule | undefined {
  if (!PLUS_PARCOURS_ACCESSIBLE) return undefined
  try {
    const v = localStorage.getItem(CLE_FORMULE)
    // '1' : première version de l'aperçu, qui ne retenait pas la formule.
    if (v === '1') return 'annuel'
    return v === 'annuel' || v === 'mensuel' || v === 'famille' ? v : undefined
  } catch {
    return undefined
  }
}
let formule = lireFormule()
export const formuleEnCours = (): Formule | undefined => formule
/** Change la formule en cours (undefined = Gratuit). L'affichage passe par ui/plus/souscrire.ts, qui règle aussi les cœurs. */
export function definirFormule(f: Formule | undefined): void {
  formule = f
  try {
    if (f) localStorage.setItem(CLE_FORMULE, f)
    else localStorage.removeItem(CLE_FORMULE)
  } catch {
    /* stockage indisponible : la formule vaut pour ce lancement seulement */
  }
}
/** La formule en cours donne les avantages de Plus (Famille les comprend tous). */
export const plusActif = (): boolean => formule !== undefined

// Conversation guidée (réponses prévues à l'avance, sans IA) : débranchée, Léo ne l'a pas trouvée réussie (2026-12-27).
// Le code et le contenu restent ; plus aucune entrée ne mène à ces conversations.
export const CONVERSATION_GUIDEE_OUVERTE: boolean = false

/** Exercices à voix haute (« Répète avec… » de la session du jour, « Répéter à voix haute » des histoires) : réservés à Plus. */
export const oralOuvert = plusActif
/** Deuxième et troisième sujets d'examen : réservés à Plus. */
export const examensPlusOuverts = plusActif
/**
 * Conversation libre et correction des textes. Tant que la vente est fermée, il n'y a pas de serveur : Plus ouvre une IA simulée,
 * sans aucun envoi. À l'arrivée du vrai serveur, redemander l'accord : celui de la simulation disait que rien n'est envoyé.
 */
export const iaSimuleeOuverte = (): boolean => !PLUS_OUVERT && plusActif()

// Page Social (maquettes validées par Léo, 2026-12-25). Les comptes et le serveur viennent avec la version 1.1 : ce drapeau,
// faux, garde fermé tout ce qui demanderait de vrais joueurs.
export const SOCIAL_OUVERT: boolean = false
// En attendant, la page se parcourt avec des joueurs d'exemple, signalés « Aperçu » : aucun envoi, rien dans la sauvegarde.
export const SOCIAL_APERCU: boolean = true

// Comptes (pages validées par Léo, 2026-12-27) : pas encore de serveur. Ce drapeau, faux, garde fermés les vrais envois et la
// sauvegarde en ligne ; les pages se parcourent en aperçu, avec un compte simulé sur le téléphone (ui/compte/service.ts).
export const COMPTE_OUVERT: boolean = false
