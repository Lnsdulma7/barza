# Conversation avec un allié (v8)

- Deux modes, même déroulé de 10 échanges : **guidé** (réponses à choisir, hors ligne, gratuit) et **libre** (réponses écrites jugées par une IA, en ligne, avec plafond de 10 échanges par jour, consentement requis).
- Choix du mode : `chooseMode` (`src/engine/conversation.ts`). Hors ligne ou plafond atteint → guidé.
- L'IA est **simulée** (`src/engine/conversation-ai.ts`) et activée par `Settings.aiSim` (test). **À retirer avant la publication.**
- Un vrai serveur devra : garder la clé du modèle, appliquer le plafond, ne transmettre aucun identifiant (le texte de consentement l'affirme), et ne pas compter un message non parti.
- Une conversation écourtée par le plafond n'enregistre pas de « meilleure note ».
- Contenu : `content/conversations/*.json`, validé par `npm run check:content`.
- Page Confidentialité (`src/ui/screens/Confidentialite.svelte`, catalogues `confidentialite`) : à relire quand le vrai serveur d'IA sera branché (retirer « Version de test »).
- Dictée : app Android seulement (`src/platform/dictee.ts`). iPhone à faire : NSSpeechRecognitionUsageDescription dans Info.plist + retirer le test de plateforme.

## Journal d'écriture : « Corriger avec l'IA »
- Écrans : `src/ui/journal/Journal.svelte` (liste) et `JournalTexte.svelte` (écrire, attente, résultat). Routes `#/lire/journal` et `#/lire/journal/<id|nouveau>`.
- Correction **simulée** (`src/engine/journal.ts`, règles sur quelques fautes courantes) derrière `JournalProvider` (`journal-ai.ts`) : le vrai serveur remplacera `simulatedJournalProvider`. Même interrupteur `Settings.aiSim` et même accord que la conversation ; à retirer avant la publication.
- Plafond : 3 corrections par jour (`Profile.journalAi`), comptées seulement si la correction a abouti.
- Texte corrigé gardé dans `JournalEntry.correction` (JSON, `parseCorrection`). Formes « à retenir » : pack utilisateur `user.journal.<langue>` (source `importé`), cartes créées en priorité.
- Hors connexion, plafond atteint ou quitter : le texte est gardé en brouillon.
