# Changelog

## 0.2.0 — 2026-12-09

Écran Réviser (phase 2, deuxième étape), d'après les maquettes validées R0, R1, R2, S3, S6, S8.

- Réviser (R0) : compteurs « À revoir », « Nouvelles », « Points faibles », prévision sur 7 jours, accès aux points faibles ; « Mes cartes » et « Quiz » marqués « bientôt ».
- Session (R1) : recto puis verso (traduction, exemples, formes, note MD), lecture par la synthèse vocale roumaine, 4 boutons avec l'intervalle prévu, raccourcis clavier (Espace, 1 à 4). Chaque note est enregistrée tout de suite ; une carte ratée revient dans la même session.
- Quitter (S6) sans rien perdre ; fin de session (S3) avec réussites du premier coup, objectif du jour et erreurs à revoir.
- Points faibles (R2) : cartes oubliées 6 fois, à suspendre ou réactiver (historique gardé). Les reformulations viendront avec les packs.
- 10 nouvelles cartes par jour (choix de Léo) ; objectif du jour compté en cartes révisées en attendant l'XP (choix de Léo).
- Carte FR→RO débloquée à 7 jours de stabilité et au moins 2 rappels réussis.
- Packs embarqués : tout fichier de content/packs/ est installé au démarrage, les cartes manquantes sont créées sans toucher à la progression. Jeu d'exemple chargé seulement en mode dev.
- 37 tests automatisés (file du jour, session, installation des packs, enregistrement des notes).
- Contenu : premier pack « Famille et quotidien » (core.b1.famille-quotidien 1.0.0), 189 éléments (famille élargie, politesse, repas, marché, transports), relu par un agent relecteur ; 14 éléments MD à faire vérifier par un natif.
- IDs du pack ajoutés à content/published-ids.json (aucun ne pourra disparaître sans passer en deprecated).

## 0.1.0 — 2026-12-09

Socle de l'app (phase 2, première étape).

- Projet Vite + Svelte 5 + TypeScript, thème « Broderie », polices auto-hébergées.
- Navigation à 5 onglets ; Accueil avec la cigogne, l'objectif du jour et les cartes à revoir ; autres onglets marqués « bientôt ».
- Profil : export et import de la sauvegarde (avec aperçu, et export automatique avant remplacement), réglages sons, vibrations, réduction des animations.
- PWA hors-ligne, message « Nouvelle version disponible », icônes tirées de la cigogne.
- Moteur de révisions FSRS (ts-fsrs) : carte FR→RO débloquée à 7 jours de stabilité, « Point faible » après 6 oublis.
- Base locale Dexie (schéma 1), sauvegarde avec version de schéma, somme de contrôle et migrations.
- Schéma JSON des packs et script de validation (cédilles, IDs, renvois, jeux de rôle).
- 18 tests automatisés ; déploiement GitHub Pages par GitHub Actions.
