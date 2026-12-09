# Changelog

## Non publié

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
