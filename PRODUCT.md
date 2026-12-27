# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Aujourd'hui : un seul utilisateur, Léo : francophone, sur son téléphone Android, usage strictement personnel. Niveau actuel B1 en roumain, objectifs B2 puis C1. Il apprend pour la conversation de tous les jours, en famille et en voyage en Moldavie. Séances courtes, souvent à une main. Cible décidée le 2026-12-20 : grand public adulte (voyage, famille), sur Google Play et l'App Store, à partir de 13 ans.

## Product Purpose
Barza (nom retenu le 2026-12-27, qui remplace Storklang validé le 2026-12-20 ; sous-titre de store « Speak a new language ») est le nom de l'application multilingue en préparation ; la cigogne Barza et Vulpita restent les personnages principaux. Le produit actuel est une PWA d'apprentissage du roumain tel qu'on le parle en Moldavie. Elle permet de réviser (répétition espacée FSRS), de s'exercer (quiz, grammaire, conjugaisons), de lire et parler (histoires, jeux de rôle, journal, culture) et de suivre sa progression sur l'échelle CECR. Réussite = progresser réellement de B1 vers B2 puis C1 et tenir des conversations en Moldavie.

## Positioning
Contenu centré sur la Moldavie (éléments « MD » : vocabulaire régional, emprunts au russe à l'oral, usages), préparé à l'avance et embarqué, sans IA en temps réel. Une mascotte cigogne (barza) et un voyage à travers les villes moldaves (Chișinău, Orhei, Soroca, Bălți, Cahul…). La gamification récompense la réussite et la mémorisation réelle, jamais le temps passé.

## Barza (décisions du 2026-12-20)
7 langues au départ (roumain, anglais, français, espagnol, allemand, italien, russe), niveaux A1 à C2, un monde de folklore par langue avec la même histoire (Barza cherche son frère). Cœur d'apprentissage gratuit et hors-ligne, offre Plus (quota d'IA), aucune publicité. Emballage Capacitor (Android puis iPhone), publication visée le 2027-02-20, social public en v1.1. Version 1 (livrée) : contenu au format 2 et sauvegarde schéma 3, voir `docs/format-contenu-2.md`. Les règles « sans IA » et « sans Play Store » de ce document valent pour la PWA actuelle ; la version store les assouplit (IA hybride en ligne, plafond d'usage).

## Operating Context
Installée sur Android depuis GitHub Pages (HTTPS), fonctionne hors-ligne. Données uniquement sur le téléphone (IndexedDB), avec export/import JSON. Prononciation par la synthèse vocale du système (voix roumaine, accent standard). Contenu livré en « packs » JSON versionnés, séparés du code.

## Capabilities and Constraints
- Stack : Svelte 5 + TypeScript, Vite, ts-fsrs, Dexie, vite-plugin-pwa, Vitest.
- Hors périmètre de la PWA actuelle : comptes, serveur, multi-utilisateur, notifications de rappel, reconnaissance vocale, API d'IA, traqueurs. La version store (Capacitor) ajoute stores, IA en option et comptes pour le social ; aucun traqueur dans tous les cas.
- Aucune dépendance ni service payant sans validation explicite de Léo.
- Diacritiques roumains avec virgule obligatoires (ș, ț), ainsi que ă, â, î ; contrôles de qualité propres à chaque langue (voir `docs/format-contenu-2.md`).
- Ne jamais casser la progression : IDs de contenu stables, migrations de sauvegarde testées.
- Le contenu « MD » et les dialogues attendent une validation par un natif (optionnelle).

## Brand Commitments
Nom du produit : Barza (ex-Storklang). Mascotte : cigogne pixel chibi avec foulard et aile brodés, création originale. Direction visuelle déjà actée : « Broderie » (bruns chauds, rouge et ocre, frise brodée) et police Plus Jakarta Sans.

## Evidence on Hand
Packs de contenu dans `content/packs/`, maquettes et planches validées dans les fichiers du projet, app en ligne : https://lnsdulma7.github.io/barza/. Pas de témoignages ni de données d'usage externes.

## Product Principles
1. La gamification sert l'apprentissage : on récompense la réussite, pas le temps passé, et on évite tout mécanisme culpabilisant.
2. Hors-ligne et privé d'abord : tout fonctionne sans réseau, les données restent sur le téléphone.
3. La progression de Léo est sacrée : rien ne la casse lors d'une mise à jour.
4. Le contenu moldave est signalé et expliqué, jamais présenté comme sûr s'il est douteux.
5. Utilisable d'une main sur téléphone, en séances courtes, avec de gros boutons.

## Accessibility & Inclusion
Contrastes suffisants, tailles de texte lisibles, gros boutons, mode sombre, option de réduction des animations.
