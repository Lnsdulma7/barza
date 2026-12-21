# Textes d'interface (Storklang v2)

Les textes de l'interface passent par `t('domaine.clé', { variables })` (`src/i18n/`). Le catalogue français (`src/i18n/fr/`, un fichier par domaine d'écran) est la référence et fixe le type des clés. Les autres langues sont des catalogues partiels (`registerCatalog`) : clé absente → anglais → français. Les textes de **contenu** restent dans `content/` (lus par `tx()`).

## Règles
- Pluriel : un message `{ one, other, … }` et la variable `n` (`Intl.PluralRules` de la langue). Le français met 0 au singulier.
- Pas de clé nommée `other` dans un groupe (réservée aux pluriels).
- Une langue d'apprentissage (roumain, etc.) écrite dans l'écran reste dans le code ; ses explications passent par le catalogue.
- Cliquet : `tests/i18n-no-hardcoded.test.ts` liste les écrans extraits ; ajouter un fichier à `EXTRACTED` une fois extrait, ne jamais en retirer. Il ne lit pas le `<script>` : grep à la main.

## À faire avant la 2e langue d'interface
- Réactivité : `getUiLang()` n'est pas réactif ; passer la langue en état Svelte (ou recharger) et l'initialiser avant le premier rendu.
- Genre/accord : remplacer `pausedFem` (libellé français) par une clé par type de pause.
- Textes venant d'ailleurs (`paused.label`, `chest.label`, `chest.origin`, `Accueil.svelte` fêtes) : extraits avec leurs domaines.
