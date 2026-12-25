// Ce qui est ouvert à tous. Les exercices où l'on parle à voix haute (« Répète avec… » de la session du jour, « Répéter à voix
// haute » des histoires) sont retirés (décision de Léo, 2026-12-24) : ils reviendront avec la formule payante, qui n'existe pas
// encore. Leur code reste en place ; il suffira de brancher ce drapeau sur l'abonnement.
export const ORAL_OUVERT: boolean = false

// Abonnement Plus (décision de Léo, 2026-12-25) : la vente n'est pas ouverte (pas de compte Apple ni Google). Ce drapeau, faux,
// garde le paiement fermé : aucun achat, aucun argent. Le brancher sur l'achat avec le paiement du store.
export const PLUS_OUVERT: boolean = false

// Aperçu du parcours (demande de Léo, 2026-12-25) : tant que la vente est fermée, on peut quand même cliquer à travers toutes les
// étapes (rappel, comparaison, choix, bienvenue) pour les voir. Rien n'est acheté ni activé. À retirer quand PLUS_OUVERT passe à vrai.
export const PLUS_PARCOURS_APERCU: boolean = true
/** Le parcours est atteignable : vente ouverte, ou aperçu. */
export const PLUS_PARCOURS_ACCESSIBLE: boolean = PLUS_OUVERT || PLUS_PARCOURS_APERCU
