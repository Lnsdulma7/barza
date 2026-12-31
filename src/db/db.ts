// Base locale (IndexedDB via Dexie). Voir le doc de schéma, section « Données locales ».
import Dexie, { type EntityTable } from 'dexie'
import type { Pack } from '../engine/content-types'
import type { ReviewLogEntry, StoredCard } from '../engine/srs'
import type { QuizConfig } from '../engine/quiz'
import { migratePlacement, type PlacementResult } from '../engine/placement'
import type { Skill } from '../engine/skills'
import type { LangCode } from '../engine/langs'
import { convertPack } from '../engine/content-convert'
import { attemptToV3, cardToV3, errorToV3, reviewToV3, settingsToV3 } from './migrations'
import { repairLegacyNames, SAFETY_COPY_ID } from './repair-v3'

export interface InstalledPack {
  id: string
  version: string
  source: 'embarqué' | 'importé'
  installedAt: Date
  data: Pack
  /** Langue d'interface dont les traductions sont gardées dans `data` (packs embarqués allégés, voir content/gloss-slim.ts). */
  glossUi?: string
}
export interface Attempt {
  id?: number
  itemId: string
  exercise: string
  /** Réussi (« presque juste » compris). */
  correct: boolean
  answer?: string
  /** Depuis la v0.6 : verdict exact et réponse attendue (journal d'erreurs M3). */
  verdict?: 'juste' | 'presque' | 'faux'
  expected?: string
  at: Date
  /** Depuis la v0.12.7 : temps de réflexion (ms, audio exclu) pour la note de fin d'exercice. */
  ms?: number
  /** Depuis la v0.16.3 : bonus « piment » en % (sablier, ardei iute…) d'une bonne réponse. */
  boost?: number
  /** Depuis la v0.35 : XP fixée d'une réponse du mini duel (exercice `duel:…`). */
  fixedXp?: number
}
export interface ErrorEntry { id: string; itemId: string; kind: string; count: number; lastAt: Date; note?: string }
/**
 * Journal d'XP. Depuis la v0.11, une ligne `reason: 'jour'` par journée terminée fige son total
 * (calculé depuis l'historique, voir engine/xp.ts) : un changement de barème ne retire jamais d'XP gagnée.
 */
export interface XpEntry {
  id?: number; at: Date; amount: number; reason: string; itemId?: string; day?: string; rules?: number
  /**
   * Depuis la v0.12.7, le même journal garde aussi les LEI (raison `lei:…`, jamais comptée dans l'XP) :
   * `key` unique (session, jour d'objectif, étape…), note et score d'une fin d'exercice. Voir db/lei-data.ts.
   */
  key?: string; grade?: string; score?: number; kind?: string; n?: number
  /** v0.15 : erreurs au premier essai d'une fin d'exercice (succès « Sans faute »). */
  faults?: number
}
export interface Profile {
  id: 'me'
  rank: string
  journeyStage: string
  streakDays: number
  lastActiveDay?: string
  freezes: number
  /** Ancien objectif en cartes (v0.2 à v0.10), gardé pour la conversion : 1 carte = 10 XP. */
  dailyGoal: number
  /** Objectif du jour en XP (v0.11, VALIDÉ par Léo : l'objectif compte l'XP du jour). */
  dailyGoalXp?: number
  /** Objectif du jour en MINUTES (5/10/15/20), historique des réglages avec leur jour d'effet (engine/minutes.ts). Absent = dérivé de `dailyGoalXp`. */
  dailyMinutes?: import('../engine/minutes').MinutesSetting[]
  accessory?: string
  /** Prénom donné dans Profil : il suit la sauvegarde (le compte local, lui, n'y est pas). */
  prenom?: string
  /** Vestiaire (v0.12.7) : thème, frise, timbre et titre portés ; absent = Broderie, damier, Bois, sans titre. */
  look?: { theme?: string; frise?: string; timbre?: string; titre?: string; confettis?: string; cri?: string; cadre?: string; bulle?: string; tenue_lilia?: string; tenue_nicu?: string; tenue_bunica?: string }
  /** Objet épinglé dans la liste de souhaits de la boutique. */
  wish?: string
  /** Résultat du dernier test de positionnement (O5). Les champs détaillés arrivent en v0.4. */
  placement?: { level: string; at: Date } & Partial<Omit<PlacementResult, 'level' | 'at'>>
  /** Niveaux estimés des autres langues apprises (clé = code de langue) ; `placement` reste celui du roumain. */
  placementLangs?: Record<string, { level: string; at: Date } & Partial<Omit<PlacementResult, 'level' | 'at'>>>
  /** Niveau ressenti (1 à 5) déclaré au parcours d'entrée : choisit seulement par où le test commence. */
  /** Temps actif crédité le jour où le test d'entrée est terminé (moitié du temps prévu) : la toute première série démarre validée. */
  /** Réponses déjà données d'un test de niveau quitté en cours : on le reprend où on s'était arrêté. */
  testEnPause?: Record<string, import('../engine/placement').Outcome>
  creditTest?: { day: string; seconds: number }
  ressenti?: import('../engine/placement').Ressenti
  /** Raisons d'apprendre choisies au parcours d'entrée (plusieurs possibles) ; servent au test et aux messages d'accueil. */
  raisons?: import('../engine/parcours').RaisonChoix[]
  /** Ce que l'apprenant veut travailler en priorité : oriente les exercices de la session du jour. */
  priorites?: import('../engine/priorites').Priorite[]
  /** Premier lancement terminé ou passé (O1-O6). Absent = parcours à proposer. */
  onboarding?: { version: number; at: Date }
  /** Date d'anniversaire « MM-JJ » (fêtes, v0.13). Absente = celle de Léo, 08-07. */
  birthday?: string
  /** Cœurs (v0.13) : état brut, la recharge se calcule à la lecture (engine/hearts.ts). Absent = cœurs pleins. */
  hearts?: import('../engine/hearts').HeartsState
  /** Chemin du jour (session du jour → 2 leçons → quiz), remis à zéro chaque jour. */
  chemin?: import('../engine/jour').CheminState
  /** Part de réponses justes du premier coup des dernières sessions du jour (3 au plus) : adapte le nombre de mots nouveaux. */
  jourRecent?: number[]
  /** Objets bonus et coffres pas encore ouverts (v0.14). Absent = sac vide. */
  objets?: import('../engine/objets').Inventory
  /** Histoires graduées (v0.16) : reprise, mots touchés, meilleur score. Absent = rien lu. */
  histoires?: Record<string, import('../engine/histoires').StoryProgress>
  /** Mini duel du jour (v0.35) : boss du jour, essais, victoire, cycle des 16 mini boss. */
  duel?: import('../engine/duel').DuelState
  /** Conversations avec un allié (v8) : meilleure note et nombre de conversations finies, par conversation. */
  conversations?: Record<string, import('../engine/conversation').ConvProgress>
  /** Échanges déjà faits avec l'IA aujourd'hui (plafond par jour, v8). */
  aiUsage?: import('../engine/conversation').AiUsage
  /** Corrections du Journal faites avec l'IA aujourd'hui (plafond par jour, v8). */
  journalAi?: import('../engine/journal').JournalUsage
  /** Salle des trophées (v0.47) : victoires comptées par trophée, revanches, duels parfaits, fêtes par année. */
  trophees?: import('../engine/trophees').TropheesState
  /** « Préparer mon examen » : préparation en cours, par langue apprise. Absent = aucune. */
  examen?: import('../engine/examen').ExamStates
}
export interface Achievement { id: string; at: Date }
/** Objectif « je peux… » (M2). `by` : qui l'a coché ; `off` : décoché par moi (l'app ne le recoche plus). */
export interface CanDo { id: string; at: Date; by?: 'app' | 'moi'; off?: boolean }
export interface JournalEntry { id: string; prompt?: string; text: string; correction?: string; createdAt: Date; updatedAt: Date }
/**
 * Enregistrement de ma voix (shadowing, v0.16.2) : un seul par phrase (id = sentenceRef, le nouvel essai remplace l'ancien).
 * Hors sauvegarde exportée (choix de Léo). `peaks` : silhouette 0-1 pour l'affichage, `ms` : durée.
 * `stars` : ancienne auto-évaluation (v0.16.2, retirée en v0.16.3), ignorée.
 */
export interface Recording { id: string; sentenceRef: string; audio: Blob; at: Date; peaks?: number[]; ms?: number; tries?: number; stars?: number }
export interface Settings {
  id: 'me'
  sounds: boolean
  vibrations: boolean
  /** Musique des mini-jeux (v0.33), activée par défaut ; coupée aussi par « Sons ». */
  music?: boolean
  /** Volume de la musique des mini-jeux, 0,05 à 1 (0,35 par défaut). */
  musicVolume?: number
  theme: 'sombre' | 'clair' | 'système'
  /** Thème automatique (v0.34) : Ivoire de l'aube au crépuscule, Broderie la nuit. Désactivé par défaut. */
  themeAuto?: boolean
  /** Ville servant au calcul du lever et du coucher du soleil (id de engine/theme-auto). */
  themeCity?: string
  /** Langue apprise (schéma 3). Absente = roumain. */
  targetLang?: LangCode
  /** Langue de l'interface (schéma 3). Absente = français. */
  uiLang?: LangCode
  /** Voix choisie pour chaque langue apprise (schéma 3 ; avant : `voiceURI`, toujours roumaine). */
  voices?: Partial<Record<LangCode, string>>
  /** Accent préféré par langue apprise (anglais : US, GB, AU, IN) ; sert tant qu'aucune voix précise n'est choisie. */
  accents?: Partial<Record<LangCode, string>>
  /** Mode silencieux (Barza v3) : pas d'écoute ni d'oral ; ces exercices sont écartés d'office, sans perte ni gain. */
  silent?: boolean
  /** Rappel actif en révision : taper la réponse avant de la voir. Absent = activé ; false = retourner la carte d'un tap. */
  recall?: boolean
  /** Conversation libre avec l'IA (v8) : l'apprenant a accepté l'envoi de ses messages ; false = désactivée. Absent = pas encore demandé. */
  aiConsent?: boolean
  /** TEST (v8) : simule l'IA sans réseau ni coût, tant qu'il n'y a pas de serveur. À retirer avant la publication. */
  aiSim?: boolean
  speechRate: number
  retention: number
  reduceMotion: boolean
  /** Nouvelles cartes par jour (validé : 10). */
  newPerDay?: number
  /** Derniers réglages de l'écran « Préparer un quiz » (R5). */
  quiz?: QuizConfig
  /** Derniers réglages de « Préparer un entraînement » (C5), par mode. */
  conj?: Record<string, unknown>
  /** Vérification de la voix roumaine (O2). */
  voiceCheck?: 'ok' | 'absente' | 'plus-tard'
  /** Rappels discrets via Chrome (v0.10), désactivés par défaut. */
  reminders?: boolean
  /** Jour local (AAAA-MM-JJ) du dernier rappel affiché (écrit par le service worker). */
  reminderLastShownDay?: string
  /** Jour local de la dernière ouverture de Barza (pas de rappel ce jour-là). */
  lastOpenedDay?: string
}

/**
 * Copie de sécurité prise dans la base elle-même, juste avant une mise à niveau qui transforme
 * mes données (schéma 3). Hors sauvegarde exportée. `data` a la forme d'une sauvegarde de ce schéma.
 */
export interface SafetyCopy { id: string; at: Date; schemaVersion: number; data: Record<string, unknown[]> }

/** Tables transformées ou copiées par la mise à niveau vers le schéma 3. */
const COPIED_TABLES = ['profile', 'settings', 'cards', 'reviewLog', 'attempts', 'errors', 'xpLog', 'achievements', 'canDo', 'journal', 'skills'] as const

export const DEFAULT_SETTINGS: Settings = {
  id: 'me',
  sounds: true,
  vibrations: true,
  theme: 'sombre',
  speechRate: 0.9,
  retention: 0.9,
  reduceMotion: false,
  newPerDay: 10,
}

export const DEFAULT_PROFILE: Profile = {
  id: 'me',
  rank: 'B1',
  journeyStage: 'chisinau',
  streakDays: 0,
  freezes: 0,
  dailyGoal: 20,
}

export class BarzaDB extends Dexie {
  packs!: EntityTable<InstalledPack, 'id'>
  cards!: EntityTable<StoredCard, 'id'>
  reviewLog!: EntityTable<ReviewLogEntry & { id?: number }, 'id'>
  attempts!: EntityTable<Attempt, 'id'>
  errors!: EntityTable<ErrorEntry, 'id'>
  xpLog!: EntityTable<XpEntry, 'id'>
  profile!: EntityTable<Profile, 'id'>
  achievements!: EntityTable<Achievement, 'id'>
  canDo!: EntityTable<CanDo, 'id'>
  journal!: EntityTable<JournalEntry, 'id'>
  recordings!: EntityTable<Recording, 'id'>
  settings!: EntityTable<Settings, 'id'>
  skills!: EntityTable<Skill, 'id'>
  copies!: EntityTable<SafetyCopy, 'id'>

  constructor(name = 'barza') {
    super(name)
    // Version 1 du schéma local. Toute évolution = nouvelle version + upgrade() + migration de sauvegarde.
    this.version(1).stores({
      packs: 'id',
      cards: 'id, itemId, due, leech',
      reviewLog: '++id, cardId, reviewedAt',
      attempts: '++id, itemId, at',
      errors: 'id, itemId, lastAt',
      xpLog: '++id, at',
      profile: 'id',
      achievements: 'id',
      canDo: 'id',
      journal: 'id, updatedAt',
      recordings: 'id, sentenceRef',
      settings: 'id',
    })
    // Version 2 (v0.7) : suivi FSRS des conjugaisons (verbe + temps) et des leçons de grammaire.
    this.version(2).stores({ skills: 'id, kind, ref, due' })
    // Version 3 (Barza v1) : sens de cartes et exercices neutres en langue, langues dans les réglages.
    // Même transformation que la migration de sauvegarde 2 → 3 (migrations.ts). Tout se passe dans
    // la transaction de mise à niveau : si une étape échoue, la base reste entièrement en version 2.
    this.version(3).stores({ copies: 'id' }).upgrade(async (tx) => {
      const data: Record<string, unknown[]> = {}
      for (const t of COPIED_TABLES) data[t] = await tx.table(t).toArray()
      await tx.table('copies').put({ id: SAFETY_COPY_ID, at: new Date(), schemaVersion: 2, data })
      // Clés primaires changées (cartes, erreurs) : on vide puis on réécrit.
      await tx.table('cards').clear()
      await tx.table('cards').bulkAdd(data.cards.map((r) => cardToV3(r as Record<string, unknown>)))
      await tx.table('errors').clear()
      await tx.table('errors').bulkPut(data.errors.map((r) => errorToV3(r as Record<string, unknown>)))
      await tx.table('reviewLog').toCollection().modify((r: Record<string, unknown>) => { Object.assign(r, reviewToV3(r)) })
      await tx.table('attempts').toCollection().modify((r: Record<string, unknown>) => { Object.assign(r, attemptToV3(r)) })
      await tx.table('settings').toCollection().modify((r: Record<string, unknown>) => {
        const next = settingsToV3(r)
        for (const k of Object.keys(r)) if (!(k in next)) delete r[k]
        Object.assign(r, next)
      })
    })
    // Rattrapage des anciens noms écrits par un onglet resté sur l'ancienne version (voir repair-v3.ts).
    this.on('ready', (vip) =>
      vip.transaction('rw', ['copies', 'cards', 'reviewLog', 'attempts', 'errors', 'settings'], (tx) => repairLegacyNames(tx))
        .catch((err) => console.error('Rattrapage du schéma 3 impossible', err)))
    // Barza v9 : les packs installés au format de contenu 2 passent au format 3 (`text` au lieu de `ro`) dès l'ouverture,
    // car les écrans lisent les packs avant que la synchronisation de démarrage ne les réinstalle. Pas de nouvelle version
    // Dexie : le numéro de version sert aussi de numéro de schéma de sauvegarde (sw.ts, backup-io.ts).
    // Fait une seule fois par appareil : relire et recopier les 1 000 packs (≈ 28 Mo) coûtait plusieurs centaines de ms à chaque
    // lancement. Les packs installés ensuite viennent du contenu embarqué, déjà au format 3 (voir startup.ts).
    this.on('ready', (vip) => {
      if (packsFormatDone()) return
      return vip.transaction('rw', ['packs'], (tx) =>
        tx.table('packs').toCollection().modify((r: { data?: unknown }) => {
          // `false` = ligne laissée telle quelle.
          if (!r.data || typeof r.data !== 'object' || !Array.isArray((r.data as { items?: unknown }).items)) return false
          const converted = convertPack(r.data as Record<string, unknown>)
          if (converted === r.data) return false
          r.data = converted
        }))
        .then(() => markPacksFormatDone())
        .catch((err) => console.error('Conversion des packs au format 3 impossible', err))
    })
    // Un niveau estimé par langue apprise : un ancien résultat A1/A2 (test anglais) quitte le champ du roumain.
    this.on('ready', (vip) =>
      vip.transaction('rw', ['profile'], (tx) =>
        tx.table('profile').toCollection().modify((r: Record<string, unknown>) => {
          const next = migratePlacement(r as { placement?: never })
          if (next !== r) { for (const k of Object.keys(r)) if (!(k in next)) delete r[k]; Object.assign(r, next) }
        }))
        .catch((err) => console.error('Rangement du niveau par langue impossible', err)))
    // Une version plus récente de l'app ouvre la base dans un autre onglet : on lâche la base et on
    // recharge, pour ne jamais écrire avec du code périmé (le service worker, lui, s'arrête seulement).
    this.on('versionchange', () => {
      this.close({ disableAutoOpen: true })
      if (typeof window !== 'undefined') window.location.reload()
      return false
    })
  }
}

const PACKS_FORMAT_KEY = 'barza.packs-format3'
function packsFormatDone(): boolean {
  try { return localStorage.getItem(PACKS_FORMAT_KEY) === '1' } catch { return false }
}
function markPacksFormatDone() {
  try { localStorage.setItem(PACKS_FORMAT_KEY, '1') } catch { /* stockage indisponible : on recommencera */ }
}

export const db = new BarzaDB()

/** Demande au navigateur de ne pas effacer les données en cas de manque d'espace. */
export async function requestPersistence(): Promise<boolean> {
  if (!navigator.storage?.persist) return false
  if (await navigator.storage.persisted()) return true
  return navigator.storage.persist()
}
