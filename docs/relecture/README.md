# Relecture du contenu : garde-fous de qualité

Sans budget de relecture native, la qualité repose sur **quatre couches**, de la moins chère à la plus fine. Aucune ne fait de l'agent relecteur un « natif » : il ne l'est pas, et l'app ne le prétend jamais.

1. **Contrôles automatiques** (`npm run check:content`, bloquants en CI via `npm test`) : `scripts/content-check.ts` (schéma, IDs, règles par langue, exercices) et `scripts/content-quality.ts` (orthographe Hunspell (Nodehun) en anglais, français, espagnol, italien, allemand ; typographie par langue ; exemples qui contiennent leur mot ; fuite de la réponse ; majuscule de phrase ; relecture indépendante notée dans le journal du pack). Mots propres au jeu : `content/lexique/<langue>.txt`.
2. **Relecteur indépendant par langue** : un agent sans contexte de production relit chaque lot avec la checklist de sa langue (ci-dessous), sans modifier les fichiers. Il sépare **erreurs certaines**, **améliorations** et **doutes** (jamais tranchés par lui).
3. **Passe de correction** : les erreurs certaines sont corrigées, les améliorations appliquées si elles n'abîment rien, les doutes consignés dans le journal du pack et remontés à Léo.
4. **Journal** : une entrée du changelog du pack contenant « relecture indépendante » est **obligatoire** pour tout pack d'une autre langue que le roumain (contrôlée). Les éléments douteux gardent `review.status: "doute"` ; ceux à faire valider par un humain, `"natif-requis"`.

Le bouton de signalement d'erreur de l'app complète le dispositif quand le serveur existera.

## Limites connues (à dire telles quelles)

- Allemand : le contrôle ne vérifie pas la majuscule des noms.
- Espagnol : la paire `¿ ?` est contrôlée sur le texte entier, pas phrase par phrase ; `¡ !` n'est pas contrôlé.
- Un exemple doit contenir le mot ou une de ses formes : pour un verbe irrégulier, renseigner `forms` ou `alt` (sinon le contrôle bloque).
- Un dictionnaire ne voit pas une faute qui donne un autre mot valide (« a / à », « their / there », « ou / où »), ni une phrase grammaticalement fausse faite de mots corrects : c'est le rôle du relecteur.
- Le russe, le roumain et les langues sans dictionnaire n'ont que la typographie et les règles de `content-check.ts`.
- Le même modèle écrit et relit : ses erreurs sont corrélées. D'où les contrôles automatiques qui ne dépendent pas de lui, et la validation de Léo mot par mot pour chaque nouvelle langue.

## Lancer une relecture

Briefer l'agent avec : le fichier du pack, la checklist commune, la checklist de la langue apprise, celle du français (traductions et explications), et la consigne « ne modifie rien, sépare erreurs, améliorations, doutes ».

### Checklist commune (toutes langues)

- Chaque phrase de la langue apprise est grammaticalement correcte, naturelle, au niveau annoncé (A1, A2…).
- Chaque traduction française est juste et naturelle ; les ambiguïtés tu/vous, genre, singulier/pluriel sont signalées ou traitées.
- Les exemples contiennent bien le mot qu'ils illustrent et ne contredisent pas sa traduction.
- Aucune fuite : la traduction ou la consigne ne contient pas la réponse.
- Les registres (familier, courant, soutenu) sont justes ; les différences régionales (britannique/américain, Espagne/Amérique latine, Allemagne/Autriche/Suisse…) sont nommées.
- Exercices : une seule bonne réponse, `accept` cohérent avec le prompt, explication exacte.
- Leçons : règles exactes, tableaux justes, pièges réels, pas de simplification fausse.

### Français (traductions, explications, consignes)

- Orthographe et accords (participes passés, pluriels, genre des mots d'emprunt).
- Typographie : espace insécable avant `? ! ; :`, guillemets « », points de suspension `…`, majuscules et accents (À, É, Ç), ligatures œ/æ.
- Tutoiement cohérent dans l'app (« tu » pour les consignes) ; « vous » seulement quand la phrase source l'impose.
- Un mot de la langue apprise cité dans une explication est entre « » ou en italique.
- Pas d'anglicisme inutile ; pas de calque de la langue apprise.

### Par langue apprise

[Anglais](en.md) · [Espagnol](es.md) · [Italien](it.md) · [Allemand](de.md) · [Russe](ru.md) · [Roumain (journal du 2026-12-27)](ro.md)

## Contrôles complémentaires (v0.134.0)

- `npm run check:grammar` : LanguageTool (Java 21 et Maven) contrôle l'accord et la conjugaison des phrases en anglais, français, espagnol et allemand. L'italien est chargé mais ses règles de grammaire sont très pauvres : il ne repère presque rien. Avertissements, jamais bloquants (workflow « Qualité du contenu »).
- `npm run check:frequence` : wordfreq signale un mot rare pour son niveau, ou des mots rares dans les exemples de niveau A1-A2. Seuils d'amorçage dans le script, à ajuster.
- `npm run check:retro -- export|compare <pack>` : aller-retour de traduction. Un traducteur qui ne voit pas la traduction du pack retraduit les textes appris, puis un second relecteur juge les écarts de sens (voir l'en-tête de `scripts/retro-traduction.ts`). À faire à chaque nouveau pack ou grosse modification, et à noter au journal du pack.
- Limite commune : c'est toujours le même modèle qui écrit et qui relit ; ces filtres attrapent les fautes grossières, pas les erreurs systématiques.

- `npm run audit:langues` : parcourt les écrans dans chaque combinaison interface × langue apprise et liste les textes dans la mauvaise langue (français en interface anglaise, roumain en apprenant l'anglais). Prérequis : `npm run build` puis `npx vite preview --port 4173`. Exceptions légitimes dans `scripts/audit-langues.allow.txt`. Informatif pour l'instant ; `--strict` pour le rendre bloquant quand le contenu sera traduit.
