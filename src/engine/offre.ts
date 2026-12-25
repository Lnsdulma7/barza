// Ce qui est ouvert à tous. Les exercices où l'on parle à voix haute (« Répète avec… » de la session du jour, « Répéter à voix
// haute » des histoires) sont retirés (décision de Léo, 2026-12-24) : ils reviendront avec la formule payante, qui n'existe pas
// encore. Leur code reste en place ; il suffira de brancher ce drapeau sur l'abonnement.
export const ORAL_OUVERT: boolean = false

// Abonnement Plus (décision de Léo, 2026-12-25) : la page des formules et le parcours sont codés, mais la vente n'est pas ouverte
// (pas de compte Apple ni Google). Tant que ce drapeau est faux, la page affiche « Bientôt disponible », sans prix ni bouton,
// et le parcours (rappel, comparaison, choix, bienvenue) n'est pas atteignable. Le brancher sur l'achat avec le paiement du store.
export const PLUS_OUVERT: boolean = false
