# Barza

PWA personnelle pour apprendre le roumain parlé en Moldavie (niveau B1 → C1). Hors-ligne, sans compte, sans serveur : toutes les données restent sur le téléphone.

- **Stack** : Vite, Svelte 5 + TypeScript, Dexie (IndexedDB), ts-fsrs, vite-plugin-pwa, Vitest. Déployée sur GitHub Pages.
- **Contenu** : packs JSON dans `content/packs/`, validés par `content/schema/pack-2.schema.json` et `npm run check:content`.
- **Format du contenu** : `docs/format-contenu-2.md` (7 langues, `Localized`, `tx()`).
- **Documents de référence** : stack et journal des décisions, schéma du contenu et de la sauvegarde (Claude Docs du projet).

## Commandes

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm test` | Tests (FSRS, sauvegarde et migrations, validation du contenu) |
| `npm run check` | Vérification des types |
| `npm run check:content` | Validation des packs (bloquante au build) |
| `npm run build` | Build de production dans `dist/` |
| `npm run icons` | Regénère les icônes (PWA, Android, iOS) depuis le rendu 3D de Barza (`scripts/icone/`) |

## Structure

```
content/      packs JSON et schéma (aucun code)
src/engine/   logique pure et testée (FSRS, types du contenu)
src/db/       base Dexie, sauvegarde, migrations
src/ui/       composants et écrans Svelte
scripts/      contrôles du contenu, génération des icônes
tests/        Vitest et fichiers figés (fixtures)
```

## Règles qui ne cassent jamais la progression

- Un ID de contenu n'est jamais modifié ni réutilisé ; un élément retiré passe en `"deprecated": true`.
- Tout changement de structure de la base incrémente `CURRENT_SCHEMA_VERSION`, ajoute une migration et une sauvegarde figée dans `tests/fixtures/`.
