# Textes d'interface (Barza v2)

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

## Deuxième langue d'interface : l'anglais (Barza v5)
- **Choix de la langue** : `src/i18n/ui-lang.ts`. `loadUiLang()` lit `settings.uiLang` avant le premier rendu (`main.ts`) ; `changeUiLang()` l'enregistre puis recharge l'appli. Pas d'état réactif : tout change d'un coup. Sélecteur dans Réglages (`UI_LANGS` dans `engine/langs.ts`).
- **Catalogue** : `src/i18n/en/` reprend les fichiers de `fr/`, typé `Translated<typeof fr>` : TypeScript refuse une clé manquante ou en trop. `catalogs.ts` les enregistre. `tests/i18n-en.test.ts` vérifie mêmes clés, mêmes variables, pas de cédille ni d'accent français. Pour ajouter une langue : copier `en/`, traduire, l'ajouter à `catalogs.ts` et `UI_LANGS`.
- **Phrases en morceaux** : `tParts(clé, emplacements, vars)` (helpers.ts) laisse placer du balisage dans une phrase unique.
- **Coffres** : `ChestRef.meta` (additif, sans migration) ; l'affichage passe par `chestLabel()` / `chestOrigin()`, avec repli sur le texte français stocké pour les anciens coffres.
- **Pauses** : `pausedType` (quiz, rappel, leçon) et des clés par type (ta/ton).
- **Limite connue** : le CONTENU (cartes, CECR, histoires, fêtes, alliés, leçons, slogans de voyage) est en `Localized` sans clé `en` : repli sur le français. `sens()` écrit « RO » en dur (acceptable tant que la langue apprise est unique).

## À revoir
- Clés construites avec `as MessageKey` (`msg()`, `paire()` de FeuDeCamp) : non vérifiées par TypeScript, couvertes par le test de balayage.
- Accords du français « 0 et 1 au singulier » : revoir (`reminderContent(0)`).
- Pluriels anglais à une seule forme (relecture v5) : « {n} mistakes at most », « {n} days ago », « {n} seconds left »…

## Autres langues d'interface : es, de, it, ru, ro (v0.277.0)
- Un fichier `src/i18n/<langue>/messages.json` par langue : une entrée par clé (`groupe.sous.clé` → texte, ou formes de pluriel `{one, few, many, other}` de `Intl.PluralRules` de la langue). Chargé à la demande par `loadCatalog()` (`catalogs.ts`) avant le premier rendu ; clé absente → anglais → français.
- `tests/i18n-langs.test.ts` : pas de clé inconnue, mêmes variables que le français, formes de pluriel valides, pas de cédille roumaine. Ajouter une clé au français : la traduction manquante retombe sur l'anglais, à compléter dans les 5 fichiers.
- Produits par lots, puis relus par une passe indépendante par langue (checklist : sens, accords, orthographe, naturel, terminologie, langue apprise inchangée). Jamais présentés comme relus par un natif.
- Limites connues : messages à nombre non pluriel (`succesMoteur.*.mesure`, `feteMoteur.ilYa`, `rappelsMoteur.whyOral`…) faux pour certaines valeurs de n en russe/roumain ; à passer en messages à pluriel côté code.

## Gloses du contenu dans les autres langues (v0.281.0)
- Le contenu d'apprentissage garde son texte appris (`text`, `ro` des répliques) et ses traductions dans des champs frères de `fr` : `en`, `es`, `de`, `it`, `ru`, `ro` (et `titleEn`, `titleEs`… à côté de `titleFr`). Une interface qui n'est ni le français ni la langue apprise lit la glose de sa langue, sinon l'anglais, sinon `fr` (`swapFrForGloss`, `glossData`, `withGlosses`, `gloss()`).
- Outil : `python3 scripts/gloss_tool.py extract <langue> sortie.json content/<dossier>` liste les textes sans glose ; `inject <langue> traductions.json sortie.json` écrit le champ à côté de `fr`, après avoir vérifié que chaque texte est resté à sa place (garder l'extraction d'origine, ne pas la refaire entre-temps ; au moindre écart, rien n'est écrit) ; `bump "Traductions …"` monte la version des packs modifiés (sans bump, les installations existantes ne resynchronisent pas le pack).
- Un fichier de la langue `<langue>.` (pack espagnol avec l'interface espagnole) n'a pas de glose à écrire.
- Limite : pas de glose `ro` (interface roumaine pour apprendre une autre langue) : la clé `ro` sert déjà de texte appris dans les scènes et les conversations. Une interface roumaine lit donc l'anglais, puis le français, tant qu'un nom de champ dédié n'est pas choisi.
- Journal des lots de gloses (es, de, it, ru) : 1 scènes et histoires ; 2 marches et conversations ; 3 fêtes (16 packs et skins, packs montés d'une version). Le numéro de version de l'app et le changelog de ces lots sont portés par les PR 335 et 344 ; le lot 3 n'en ajoute pas pour éviter les conflits avec les autres fils.

## Polonais (v0.292.0)
- Mêmes règles que es/de/it/ru/ro. `lei` reste écrit `lei` dans le catalogue et se place là où un génitif pluriel est juste (`koron`, `rubli`…, voir `CURRENCY`). `{cible}` et les noms arrivent au nominatif : tourner la phrase en conséquence.
- Jamais de forme qui suppose le genre de l'utilisateur (« zrobiłeś », « gotowy »).
- `lei.ordinal2`/`ordinal3` : caractère invisible (U+2060), le polonais écrit l'ordinal en toutes lettres.
- Limite : `succesMoteur.*.mesure` n'a que deux formes (1 / plusieurs) : « 302 opanowanych słów » est approximatif.
- Gloses `pl` du contenu : cours d’anglais, de roumain, d’espagnol, d’italien, d’allemand et de russe complets (v0.296.0). Cours de français : repli sur l'anglais.
