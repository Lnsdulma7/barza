# Textes d'interface (Storklang v2)

Les textes de l'interface passent par `t('domaine.clé', { variables })` (`src/i18n/`). Le catalogue français (`src/i18n/fr/`, un fichier par domaine d'écran) est la référence et fixe le type des clés. Les autres langues sont des catalogues partiels (`registerCatalog`) : clé absente → anglais → français. Les textes de **contenu** restent dans `content/` (lus par `tx()`).

## Règles
- Pluriel : un message `{ one, other, … }` et la variable `n` (`Intl.PluralRules` de la langue). Le français met 0 au singulier.
- Pas de clé nommée `other` dans un groupe (réservée aux pluriels).
- Une langue d'apprentissage (roumain, etc.) écrite dans l'écran reste dans le code ; ses explications passent par le catalogue.
- Cliquet : `tests/i18n-no-hardcoded.test.ts` liste les écrans extraits ; ajouter un fichier à `EXTRACTED` une fois extrait, ne jamais en retirer. Il ne lit pas le `<script>` : grep à la main.

## Le moteur lit aussi le catalogue
Les modules de `src/engine/` appellent `t()` directement (`src/i18n/index.ts` n'importe que `engine/langs`, donc pas de cycle). Selon la forme du texte :
- phrase isolée : `msg('groupe.clé', vars)` (`src/i18n/lazy.ts`), ou une fonction (`praiseTexts()`, `statusLabel()`) ;
- table gardant sa forme (`OBJETS[id].nom`, `TENSES[i].label`, `GRAM_BOSSES[i].intro`) : `lazyFields`, `lazyWith`, `lazyObject` ou `lazyList` ; le texte est lu **à chaque accès** ;
- **ne jamais** faire `{ ...x }`, `Object.fromEntries` ou une constante calculée au chargement du module sur un objet paresseux : le texte serait figé dans la langue de l'instant ;
- le test `tests/i18n.test.ts` balaie ces tables : chaque champ doit avoir un texte qui n'est pas une clé.

Les noms propres (boss, villes, personnages) restent dans le moteur. Les répliques `ro` des alliés et de Barza sont du contenu d'apprentissage rangé dans le catalogue français pour le moment.

## Laissé volontairement hors catalogue
- messages de contrôle du contenu (`errs.push(...)`, scripts) : destinés aux développeurs ;
- l'écran de secours de mise à jour (`src/ui/upgrade-failure.ts`) : affiché avant le démarrage de l'appli ;
- `ui/bonus/*` : les jeux bonus sont à supprimer.

## À faire avant la 2e langue d'interface
- Réactivité : `getUiLang()` n'est pas réactif ; passer la langue en état Svelte (ou recharger) et l'initialiser avant le premier rendu.
- Genre/accord : remplacer `pausedFem` (libellé français) par une clé par type de pause.
- Textes enregistrés en base (`paused.label`, `chest.label`, `chest.origin`, créés dans `db/objets-data.ts`) : enregistrer une clé et ses variables, pas la phrase.
- Fragments de phrases à réunir en un message (`goalSheet.converti.*`, `gelInfo.protege`) ; `sens()` qui écrit « RO » en dur ; regex française du Pimenter sur `OBJETS[p].effet` ; `STAGES` / « Sac de voyage » dans `db/boutique-data.ts` ; `libelleJour` (doublon avec `serieCal.etat*`) ; `ACCESSOIRES_EXPLOIT`.
- Clés construites avec `as MessageKey` (`msg()`, `paire()` de FeuDeCamp) : non vérifiées par TypeScript, couvertes par le test de balayage.
- Accords du français « 0 et 1 au singulier » : revoir à la 2e langue (`reminderContent(0)`).
