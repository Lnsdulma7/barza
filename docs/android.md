# App Android (Capacitor) : ce qui est fait, ce qui reste à Léo

La même app (code Svelte) est emballée pour Android avec Capacitor 8. La PWA GitHub Pages continue de marcher telle quelle.

## Construire

- `npm run build:android` : construit le site pour Android (`BARZA_NATIVE=1` : base `/`, pas de service worker, dossier `dist-native/`) et copie dans `android/`.
- `npm run android:debug` : fait la même chose puis un APK de test (`android/app/build/outputs/apk/debug/app-debug.apk`). Demande JDK 21 et le SDK Android.
- La CI « Construire l'app Android (debug) » fait cela à chaque envoi et publie l'APK en artefact `storklang-debug-apk` (14 jours). Elle n'a aucun secret.

## Différences avec la PWA

| Sujet | Dans l'app Android |
| --- | --- |
| Hors-ligne | Les fichiers sont dans l'app. Pas de service worker, pas de « nouvelle version disponible » : les mises à jour passent par Google Play. |
| Progression | IndexedDB de la WebView, origine `https://localhost`. **Elle est séparée de celle de la PWA** : pour passer de la PWA à l'app, exporter la sauvegarde dans la PWA puis l'importer dans l'app (Réglages). |
| Export de sauvegarde | La WebView ne sait pas télécharger un fichier : on écrit dans le cache de l'app puis on ouvre le partage Android (Drive, Fichiers, e-mail). Import : sélecteur de fichier normal. |
| Rappels | Ceux de la PWA (service worker) n'existent pas dans l'app ; aucune permission de notification n'est déclarée. À décider plus tard (notifications natives). |
| Micro | `RECORD_AUDIO` et `MODIFY_AUDIO_SETTINGS` sont déclarés car « s'enregistrer » (shadowing) existe. Enregistrement local, rien n'est envoyé. |
| Sauvegarde Android automatique | Désactivée (`allowBackup=false`) tant qu'on n'a pas testé qu'une restauration d'IndexedDB est sûre. |

## À vérifier sur un vrai téléphone (non testé ici : pas de téléphone ni d'émulateur)

1. L'APK s'installe et s'ouvre, la progression reste après fermeture et réouverture.
2. Export puis import d'une sauvegarde de la PWA.
3. Synthèse vocale (`speechSynthesis`) : voix roumaine et autres langues dans la WebView. Si absente ou capricieuse, il faudra un plugin natif de synthèse vocale.
4. Micro : la demande d'autorisation apparaît et l'enregistrement marche.
5. Les 7 langues d'interface et le thème « Système ».

## Ce que seul Léo peut faire (rien n'a été créé ni dépensé)

1. **Compte Google Play Console** : 25 $ une fois, pièce d'identité, compte « personnel ». Un compte personnel créé après nov. 2023 doit faire un **test fermé avec 12 testeurs pendant 14 jours consécutifs** avant la production (démarrer fin janvier pour le 20 février).
2. **Identifiant du paquet** : `app.storklang.android` (dans `capacitor.config.ts`). Il ne change plus après la première publication. À valider ou changer **avant** de créer l'application dans la console.
3. **Clé de signature** (étapes simples) :
   - Dans la console Play, laisser Google gérer la clé de signature (« Play App Signing », recommandé) ;
   - créer une clé d'envoi : `keytool -genkeypair -v -keystore storklang-upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000` ;
   - **sauvegarder le fichier `.jks` et ses mots de passe hors du dépôt** (le dépôt est public ; les `.jks` sont ignorés par git) ;
   - ensuite, soit on signe sur ton ordinateur avec les variables `STORKLANG_KEYSTORE`, `STORKLANG_KEYSTORE_PASSWORD`, `STORKLANG_KEY_ALIAS`, `STORKLANG_KEY_PASSWORD`, soit tu ajoutes la clé en secrets GitHub quand on fera le workflow de publication (étape à valider avec toi).
4. **Politique de confidentialité** : une page web publique (URL demandée par Play). Contenu à écrire avec toi : données sur le téléphone, micro local, aucun suivi, aucun compte, IA plus tard.
5. **Formulaire « Sécurité des données »** (console Play) : à ce stade, aucune donnée collectée ni partagée ; à revoir avec l'IA et les abonnements.
6. **Fiche de store** : nom Storklang, sous-titre « Speak a new language », description, captures, icône 512, classification du contenu (questionnaire), public visé (13+), pays, e-mail de contact public.
7. **Abonnement Plus** (plus tard) : compte marchand/banque et fiscalité à confirmer avec un comptable.

Rien de cela n'est un avis juridique.
