# Format de contenu 2, puis 3 (Storklang v1, v9)

> **Format 3 (v9)** : dans les packs, le texte de la langue apprise d'un mot, d'une expression, d'un exemple (de mot ou de leçon) et d'une variante `alt` s'écrit sous la clé `text` (et non plus `ro`) ; la traduction reste un champ frère `fr`. Un pack anglais écrit donc `{ "text": "hello", "fr": "bonjour" }`. Les règles ci-dessous restent valables, sauf la règle 5 : lire `text` au lieu de `ro`. Les packs au format 1 ou 2 (installés, importés par une sauvegarde) sont convertis au format 3 (`convertPack`). Les packs d'une langue autre que le roumain ont un ID préfixé (`en.core.a1.salutations`), contrôlé automatiquement. Schéma : `content/schema/pack-3.schema.json`. Les autres fichiers (scènes, histoires, marches, test de niveau…) gardent leur format 2 jusqu'à leur passage à une 2e langue.

Référence du format des fichiers de `content/`. Il rend le contenu capable d'accueillir 7 langues (roumain, anglais, français, espagnol, allemand, italien, russe), apprises et d'interface, sans toucher à la progression. Cadrage et décisions : doc « Storklang v1 : schéma de contenu neutre » du projet.

## Règles

1. **En-tête** : chaque pack porte `formatVersion: 2`, `lang` (langue apprise, `"ro"` aujourd'hui) et `sources` (langues de traduction fournies, `["fr"]` aujourd'hui). Les autres fichiers (CECR, glossaire, fiches de temps, voyage, quête, scènes, histoires, test de niveau, calendrier, marches) portent `formatVersion: 2` et `sources`.
2. **Clés de langue** : `ro`, `en`, `fr`, `es`, `de`, `it`, `ru`. Un objet qui porte un texte en plusieurs langues les utilise comme clés, à côté de ses autres champs (`{ "who": "andrei", "ro": "…", "fr": "…" }`). Aucun autre champ ne porte ce nom.
3. **Chaîne simple** = texte dans la langue apprise (`prompt`, `options`, `accept`, `forms`, `inf`, titres roumains de scènes ou d'histoires) ou note interne (`review.note`, changelog).
4. **Explications** (titres, consignes, leçons, pas à pas, pièges, notes de scène, remarques, `literal`, notes de variante, bulles, coups de pouce et explications approfondies `deep` des marches, présentations du voyage) : un objet par langue, `{ "fr": "…" }`, une clé par langue de `sources`. Type `Localized` dans `src/engine/langs.ts`.
5. **Paires de traduction** (`ro`/`fr` d'une réplique, d'un exemple, d'un exercice) : champs frères, inchangés.
6. **Niveaux** : A1, A2, B1, B1+, B2, B2+, C1, C2.
7. **Variante régionale** : `region: { code: "md", note: { "fr": "…" } }` (l'ancien `md`).
8. **Codes de grammaire** (`pos`, `gender`, `group`, temps de `forms`) : restent des codes, jamais affichés tels quels.
9. **Russe** : accent tonique par l'accent aigu combinant (U+0301), retiré pour comparer une réponse tapée ; `translit` facultatif ; `aspect` (`perf`/`imperf`) et `pair` pour les verbes ; cas en balises `gram:`.
10. **IDs** : inchangés pour le roumain ; pour une autre langue apprise, la langue suit le préfixe de type (`voc.es.familia.suegro`, `exp.en.salutations.hello`), contrôlé automatiquement.
11. **Contrôles par langue** (`npm run check:content`) : chaque texte a sa version dans `lang` et dans chaque langue de `sources` ; règles propres (roumain : ș/ț à virgule ; russe : lettres cyrilliques ; espagnol : ¿ ¡ ; allemand : ß, trémas…).
12. **Conversion** : les scripts sont idempotents, un test vérifie que chaque texte d'origine se retrouve à l'identique à sa nouvelle place, et un pack importé au format 1 est converti à la lecture.

## Lire un texte dans le code

Toujours passer par `tx(texte)` (`src/engine/langs.ts`) : langue d'interface (`getUiLang`), puis anglais, puis français, puis la première version trouvée. `allTexts(texte)` donne toutes les versions (contrôles de contenu).

**Piège** : TypeScript ne vérifie pas les interpolations Svelte (`{x.title}`) ni les template strings (`` `${x.title}` ``) : un `Localized` y afficherait « [object Object] ». Après un changement de champ, faire un `grep` sur `src/` et parcourir les écrans concernés.

## Convertisseurs

| Fichiers | Code | Script |
| --- | --- | --- |
| Packs, fêtes, jeu d'exemple | `src/engine/content-convert.ts` | `scripts/convert-content-v2.ts` |
| CECR, glossaire, fiches de temps, voyage, quête, scènes, histoires, test de niveau, calendrier, marches | `src/engine/content-convert-ref.ts` | `scripts/convert-ref-v2.ts` |

Schéma des packs : `content/schema/pack-2.schema.json` (le format 1 reste dans `pack-1.schema.json`). Les packs déjà installés sur l'appareil sont remplacés quand `formatVersion` diffère (`src/db/reviews.ts`, `src/db/fetes-data.ts`).

## Explication approfondie d'une notion (`deep`)

La feuille « Comprendre pourquoi » d'un exercice n'a pas de contenu à elle : elle est **attachée à la notion, jamais à l'exercice** (66 marches au lieu d'environ 530 exercices, et autant de paires de langues en moins à écrire).

- `deep` (`Localized`, facultatif) sur une marche de `content/marches/*.json` : le « Pourquoi ici », deux ou trois phrases qui partent de la langue de départ et expliquent la notion au regard de ce que la marche demande.
- Le reste de la feuille est repris tel quel de la notion : leçon de grammaire du pack (`idea`, `scene`, `steps`, `body`, `pitfall`, `examples`) pour une marche de grammaire, fiche du temps (`idee`, `scene`, `etapes`, `retenir`, `exemples`) pour une marche de conjugaison. Rien n'est dupliqué.
- Sans `deep`, la feuille s'ouvre quand même, avec la notion seule : une langue peut donc démarrer sans ce champ et le recevoir plus tard.

## Reste à décider

- **Réponses et options** du test de niveau et des questions d'histoires : elles restent des chaînes tant qu'une seule langue de départ existe ; leur langue (apprise ou de départ) dépendra de la 2e langue apprise.
- **Profil par langue** (niveau, voyage, histoires) : reporté à la version qui ajoute une 2e langue apprise.

## Sauvegarde (schéma 3)

Sens de cartes neutres `#rec` (comprendre) et `#prod` (produire) à la place de `#ro-fr` / `#fr-ro`, langues apprise et d'interface dans les réglages, voix rangée par langue. Migration 2 → 3 « tout ou rien », avec copie de sécurité (table `copies`) et rattrapage pendant 30 jours des anciens noms écrits par un onglet périmé (`src/db/repair-v3.ts`). Tests sur des sauvegardes figées : `tests/fixtures/backup-v2-realiste*.json`.

## Sauvegarde (schéma 4)

Nouvelle clé `signalements` (erreurs signalées par l'apprenant, gardées dans le stockage local de l'appareil, pas dans Dexie). Migration 3 → 4 : clé ajoutée vide, rien d'autre ne change. À l'import, les signalements de la sauvegarde sont fusionnés avec ceux de l'appareil (même id = doublon ignoré, plafond de 200) : une ancienne sauvegarde n'efface jamais rien. Le numéro de schéma de la sauvegarde n'est plus égal à la version de Dexie (qui reste à 3). Tests : `tests/signalements-sauvegarde.test.ts`, sauvegarde figée `tests/fixtures/backup-v3.json`.

## Textes d'interface
Les textes de l'interface (écrans et messages du moteur) ne sont pas dans `content/` : voir `docs/interface-i18n.md`.
