<script lang="ts">
  import { autoTheme } from './engine/theme-auto'
  import { DEFAULT_LOOK } from './engine/boutique'
  import { liveQuery } from 'dexie'
  import { setTimbre } from './ui/sfx'
  import { db } from './db/db'
  import { route } from './ui/router.svelte'
  import TabBar from './ui/TabBar.svelte'
  import UpdatePrompt from './ui/UpdatePrompt.svelte'
  import SignalerFeuille from './ui/signalement/SignalerFeuille.svelte'
  import GelInfo from './ui/xp/GelInfo.svelte'
  import { openGel } from './ui/gel.svelte'
  import Accueil from './ui/screens/Accueil.svelte'
  import LireParler from './ui/lire/LireParler.svelte'
  import Histoires from './ui/lire/Histoires.svelte'
  import Lecteur from './ui/lire/Lecteur.svelte'
  import Repeter from './ui/lire/Repeter.svelte'
  import { oralOuvert } from './engine/offre'
  import Conversation from './ui/conversation/Conversation.svelte'
  import Journal from './ui/journal/Journal.svelte'
  import JournalTexte from './ui/journal/JournalTexte.svelte'
  import Profil from './ui/screens/Profil.svelte'
  import Social from './ui/social/Social.svelte'
  import Reviser from './ui/screens/Reviser.svelte'
  import Session from './ui/screens/Session.svelte'
  import Quiz from './ui/screens/Quiz.svelte'
  import PointsFaibles from './ui/screens/PointsFaibles.svelte'
  import MesCartes from './ui/screens/MesCartes.svelte'
  import FicheCarte from './ui/screens/FicheCarte.svelte'
  import Stats from './ui/screens/Stats.svelte'
  import Reglages from './ui/screens/Reglages.svelte'
  import Confidentialite from './ui/screens/Confidentialite.svelte'
  import Cecr from './ui/screens/Cecr.svelte'
  import Erreurs from './ui/screens/Erreurs.svelte'
  import Portes from './ui/apprendre/Portes.svelte'
  import PorteGrammaire from './ui/apprendre/PorteGrammaire.svelte'
  import PorteConjugaison from './ui/apprendre/PorteConjugaison.svelte'
  import GramTheme from './ui/screens/GramTheme.svelte'
  import Lecon from './ui/screens/Lecon.svelte'
  import GramSession from './ui/screens/GramSession.svelte'
  import Memo from './ui/screens/Memo.svelte'
  import ConjVerbes from './ui/conj/ConjVerbes.svelte'
  import ConjVerbe from './ui/conj/ConjVerbe.svelte'
  import ConjTemps from './ui/conj/ConjTemps.svelte'
  import ConjSession from './ui/conj/ConjSession.svelte'
  import BossIntro from './ui/conj/BossIntro.svelte'
  import BossTemps from './ui/conj/BossTemps.svelte'
  import Voyage from './ui/voyage/Voyage.svelte'
  import Etape from './ui/voyage/Etape.svelte'
  import Carnet from './ui/voyage/Carnet.svelte'
  import Boutique from './ui/boutique/Boutique.svelte'
  import ObjetFiche from './ui/boutique/ObjetFiche.svelte'
  import Vestiaire from './ui/boutique/Vestiaire.svelte'
  import Allie from './ui/voyage/Allie.svelte'
  import SessionJour from './ui/jour/SessionJour.svelte'
  import Marche from './ui/jour/Marche.svelte'
  import Duel from './ui/duel/Duel.svelte'
  import ExamSession from './ui/examen/ExamSession.svelte'
  import ExamWizard from './ui/examen/ExamWizard.svelte'
  import Recompense from './ui/voyage/Recompense.svelte'
  import Sac from './ui/coeurs/Sac.svelte'
  import JeuDuJour from './ui/minijeu/JeuDuJour.svelte'
  import BossGramIntro from './ui/boss/BossIntro.svelte'
  import Coffre from './ui/objets/Coffre.svelte'
  import Succes from './ui/succes/Succes.svelte'
  import Records from './ui/succes/Records.svelte'
  import Martisor from './ui/succes/Martisor.svelte'
  import { journeyLive } from './ui/voyage/store'
  import { pliFini } from './ui/splash/fin'
  import FilmVisite from './ui/villes/FilmVisite.svelte'
  import FilmRevu from './ui/villes/FilmRevu.svelte'
  import Fete from './ui/fetes/Fete.svelte'
  import FeteGram from './ui/fetes/FeteGram.svelte'
  import SuperBossIntro from './ui/boss/SuperBossIntro.svelte'
  import Calendrier from './ui/fetes/Calendrier.svelte'
  import Album from './ui/skins/Album.svelte'
  import SkinFini from './ui/skins/SkinFini.svelte'
  import Serie from './ui/calendrier/Serie.svelte'
  import Vitrine from './ui/trophees/Vitrine.svelte'
  import './db/startup'
  import { startLook } from './ui/look'
  import Onboarding from './ui/onboarding/Onboarding.svelte'
  import CoeurPages from './ui/coeurs/CoeurPages.svelte'
  import CelebrationHost from './ui/celebration/CelebrationHost.svelte'
  import SuggestionPages from './ui/suggestions/SuggestionPages.svelte'
  import Ouverture from './ui/splash/Ouverture.svelte'
  import FeteJour from './ui/fetes/FeteJour.svelte'
  import Parcours from './ui/plus/Parcours.svelte'
  import { PLUS_PARCOURS_ACCESSIBLE } from './engine/offre'
  import Arrivee from './ui/arrivee/Arrivee.svelte'
  import { checkOnboarding, onboarding } from './ui/onboarding/state.svelte'
  import { refundRetired } from './db/lei-data'
  import { installPress } from './ui/fx/press'

  checkOnboarding()
  void refundRetired()
  startLook()

  // Pendant une session de révision, pas de barre d'onglets (maquette R1).
  let inSession = $derived(
    onboarding.open ||
      (route.tab === 'reviser' && (route.sub === 'session' || route.sub === 'revoir' || route.sub === 'nouveaux' || route.sub === 'douce' || route.sub === 'quiz')) ||
      (route.tab === 'accueil' && /^(jeu|jour|marche|duel|examen|film)(\/|$)/.test(route.sub)) ||
      (route.tab === 'accueil' && /^plus\/(rappel|compare|choisir|bienvenue)$/.test(route.sub) && PLUS_PARCOURS_ACCESSIBLE) ||
      (route.tab === 'profil' && route.sub.startsWith('coffre/')) ||
      (route.tab === 'social' && /^(montee|descente)$/.test(route.sub)) ||
      (route.tab === 'lire' && (oralOuvert() ? /^(histoire|repeter|conversation|journal)\// : /^(histoire|conversation|journal)\//).test(route.sub)) ||
      (route.tab === 'apprendre' &&
        (route.sub.startsWith('grammaire/exercices/') || route.sub.startsWith('grammaire/rappel/') || /^grammaire\/boss\/[^/]+\/combat/.test(route.sub) || /^conjugaisons\/(session|boss)/.test(route.sub))),
  )

  $effect(() => {
    document.documentElement.classList.toggle('no-tabbar', inSession)
  })

  // S5 : nouveau palier fêté hors des sessions, au retour sur un écran calme. Une ville ouverte attend la visite de « Ta route ».
  const journey = journeyLive()
  // « Ta route » : le film qui attend passe à l'ouverture de la page, un seul par visite.
  let surTaRoute = $derived(route.tab === 'accueil' && route.sub === 'voyage')
  let filmMontre = $state(false)
  // « Revoir l'histoire » ouvert depuis la page : au retour, c'est toujours la même visite.
  let quitteLaRoute = $derived(!surTaRoute && !(route.tab === 'accueil' && route.sub.startsWith('film/')))
  $effect(() => { if (quitteLaRoute) filmMontre = false })
  let filmEnCours = $derived(surTaRoute && !onboarding.open && !filmMontre && !!$journey && (!!$journey.film || !!$journey.pendingEtape))
  let reward = $derived(!inSession && !filmEnCours && $journey?.pending ? $journey.pending : undefined)

  const settings = liveQuery(() => db.settings.get('me'))
  // Vestiaire (v0.12.5) : thème, frise et timbre portés.
  let autoTick = $state(Date.now())
  $effect(() => {
    const t = setInterval(() => (autoTick = Date.now()), 60_000)
    const vis = () => { if (document.visibilityState === 'visible') autoTick = Date.now() }
    document.addEventListener('visibilitychange', vis)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', vis) }
  })
  const look = liveQuery(async () => (await db.profile.get('me'))?.look ?? {})
  $effect(() => {
    const l = $look
    // Profil pas encore lu : on garde le thème posé par index.html.
    if (!l) return
    const root = document.documentElement
    // Thème automatique : remplace le thème porté (Ivoire de jour, Broderie la nuit), recalculé chaque minute.
    const theme = $settings?.themeAuto ? autoTheme(new Date(autoTick), $settings.themeCity) : (l.theme ?? DEFAULT_LOOK.theme)
    if (theme !== 'broderie') root.dataset.theme = theme
    else delete root.dataset.theme
    // Copie lue par index.html au prochain lancement, pour ne pas changer de thème sous les yeux.
    try { localStorage.setItem('storklang.theme', theme) } catch { /* stockage indisponible */ }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'ivoire' ? '#f8f3e8' : '#17120F')
    if (l.frise && l.frise !== 'damier') root.dataset.frise = l.frise
    else delete root.dataset.frise
    setTimbre(l.timbre)
  })
  // Animations au toucher (v0.43) : Braise, Pli de papier, Lueur des lettres.
  $effect(() => installPress())
  // Toucher un gel (élément marqué data-gel) n'importe où ouvre son explication.
  $effect(() => {
    const hit = (e: Event) => {
      const el = (e.target as Element | null)?.closest?.('[data-gel]')
      if (!el) return
      if (e instanceof KeyboardEvent && e.key !== 'Enter' && e.key !== ' ') return
      e.preventDefault(); e.stopPropagation(); openGel()
    }
    addEventListener('click', hit, true)
    addEventListener('keydown', hit, true)
    return () => { removeEventListener('click', hit, true); removeEventListener('keydown', hit, true) }
  })
  $effect(() => {
    document.documentElement.classList.toggle('reduce-motion', !!$settings?.reduceMotion)
    // Copie synchrone pour l'animation d'ouverture, qui démarre avant la lecture de la base.
    if ($settings) {
      try { localStorage.setItem('barza.reduceMotion', $settings.reduceMotion ? '1' : '0') } catch { /* stockage indisponible */ }
    }
  })
</script>

<Ouverture />
<SkinFini />
{#if !onboarding.open}<FeteJour /><Arrivee /><CoeurPages /><SuggestionPages /><CelebrationHost inSession={inSession || filmEnCours} />{/if}

{#if onboarding.open}
  <Onboarding />
{:else}
<main class:focus={inSession}>
  {#if route.tab === 'accueil'}
    {#if route.sub === 'voyage'}
      <!-- Après le film : c'est là que la page montre la nouvelle ville prendre sa couleur. -->
      {#if $journey && !filmEnCours}<Voyage />{/if}
    {:else if route.sub === 'jeu' || route.sub.startsWith('jeu/')}
      {#key route.sub}<JeuDuJour force={route.sub.slice(4)} />{/key}
    {:else if route.sub === 'jour' || route.sub.startsWith('jour/')}
      {#key route.sub}<SessionJour />{/key}
    {:else if route.sub === 'examen/session'}
      <ExamSession />
    {:else if route.sub === 'examen' || route.sub.startsWith('examen/')}
      <ExamWizard step={route.sub.slice(7)} />
    {:else if route.sub === 'duel'}
      <Duel />
    {:else if route.sub === 'plus' || route.sub.startsWith('plus/')}
      <Parcours etape={route.sub.slice(5)} />
    {:else if route.sub.startsWith('marche/')}
      {#key route.sub}<Marche marcheId={route.sub.slice(7)} />{/key}
    {:else if route.sub.startsWith('film/')}
      {#key route.sub}<FilmRevu chemin={route.sub.slice(5)} />{/key}
    {:else if route.sub === 'calendrier'}
      <Serie back="#/accueil" />
    {:else if route.sub === 'trophees'}
      <Vitrine />
    {:else if route.sub.startsWith('fete/')}
      {#key route.sub}<Fete occKey={decodeURIComponent(route.sub.slice(5))} />{/key}
    {:else if route.sub.startsWith('fetegram/')}
      {#key route.sub}<FeteGram feteId={route.sub.slice(9)} />{/key}
    {:else if route.sub.startsWith('superboss/')}
      {#key route.sub}<SuperBossIntro bossId={route.sub.slice(10)} />{/key}
    {:else if route.sub.startsWith('etape/')}
      {#key route.sub}<Etape stageId={route.sub.slice(6)} />{/key}
    {:else}
      <Accueil />
    {/if}
  {:else if route.tab === 'reviser'}
    {#if route.sub === 'session'}
      <Session />
    {:else if route.sub === 'revoir'}
      {#key route.sub}<Session source="dues" />{/key}
    {:else if route.sub === 'nouveaux'}
      {#key route.sub}<Session source="nouvelles" />{/key}
    {:else if route.sub === 'douce'}
      {#key route.sub}<Session douce />{/key}
    {:else if route.sub === 'quiz'}
      <Quiz />
    {:else if route.sub === 'points-faibles'}
      <PointsFaibles />
    {:else if route.sub === 'calendrier'}
      <Serie back="#/reviser" />
    {:else if route.sub === 'cartes'}
      <MesCartes />
    {:else if route.sub.startsWith('carte/')}
      <FicheCarte itemId={decodeURIComponent(route.sub.slice(6))} />
    {:else}
      <Reviser />
    {/if}
  {:else if route.tab === 'apprendre'}
    {#if route.sub.startsWith('grammaire/theme/')}
      <GramTheme themeId={decodeURIComponent(route.sub.slice(16))} />
    {:else if route.sub.startsWith('grammaire/lecon/')}
      <Lecon lessonId={decodeURIComponent(route.sub.slice(16))} />
    {:else if route.sub.startsWith('grammaire/exercices/')}
      {#key route.sub}<GramSession lessonId={decodeURIComponent(route.sub.slice(20))} />{/key}
    {:else if route.sub.startsWith('grammaire/rappel/')}
      {#key route.sub}<GramSession mode="rappel" lessonId={decodeURIComponent(route.sub.slice(17))} />{/key}
    {:else if /^grammaire\/boss\/[^/]+\/combat$/.test(route.sub)}
      {#key route.sub}<GramSession mode="boss" bossId={route.sub.split('/')[2]} />{/key}
    {:else if route.sub.startsWith('grammaire/boss/')}
      {#key route.sub}<BossGramIntro bossId={route.sub.slice(15)} />{/key}
    {:else if route.sub === 'grammaire/memo'}
      <Memo />
    {:else if route.sub === 'conjugaisons/verbes'}
      <ConjVerbes />
    {:else if route.sub.startsWith('conjugaisons/verbe/')}
      <ConjVerbe verbId={decodeURIComponent(route.sub.slice(19))} />
    {:else if route.sub.startsWith('conjugaisons/temps')}
      <ConjTemps tense={route.sub.slice(19)} />
    {:else if route.sub === 'conjugaisons/session'}
      <ConjSession />
    {:else if route.sub.startsWith('conjugaisons/boss-temps/')}
      {#key route.sub}<BossTemps bossId={route.sub.slice(24)} />{/key}
    {:else if route.sub.startsWith('conjugaisons/boss')}
      <BossIntro />
    {:else if route.sub === 'grammaire'}
      <PorteGrammaire />
    {:else if route.sub === 'conjugaisons'}
      <PorteConjugaison />
    {:else}
      <Portes />
    {/if}
  {:else if route.tab === 'lire'}
    {#if route.sub === 'histoires'}
      <Histoires />
    {:else if route.sub.startsWith('histoire/')}
      {#key route.sub}<Lecteur id={decodeURIComponent(route.sub.slice(9))} />{/key}
    {:else if route.sub === 'journal'}
      <Journal />
    {:else if route.sub.startsWith('journal/')}
      {#key route.sub}<JournalTexte id={decodeURIComponent(route.sub.slice(8))} />{/key}
    {:else if route.sub.startsWith('conversation/')}
      {#key route.sub}<Conversation id={decodeURIComponent(route.sub.slice(13))} />{/key}
    {:else if oralOuvert() && route.sub.startsWith('repeter/')}
      {#key route.sub}<Repeter id={decodeURIComponent(route.sub.slice(8))} />{/key}
    {:else}
      <LireParler />
    {/if}
  {:else if route.tab === 'social'}
    {#key route.sub}<Social sub={route.sub} />{/key}
  {:else if route.sub === 'stats'}
    <Stats />
  {:else if route.sub === 'calendrier'}
    <Serie back="#/profil" />
  {:else if route.sub === 'cecr'}
    <Cecr />
  {:else if route.sub === 'erreurs'}
    <Erreurs />
  {:else if route.sub === 'coeurs'}
    <Sac />
  {:else if route.sub === 'succes'}
    <Succes />
  {:else if route.sub === 'records'}
    <Records />
  {:else if route.sub.startsWith('coffre/')}
    {#key route.sub}<Coffre chestKey={decodeURIComponent(route.sub.slice(7))} />{/key}
  {:else if route.sub === 'fetes'}
    <Calendrier />
  {:else if route.sub === 'album'}
    <Album />
  {:else if route.sub.startsWith('fete/')}
    {#key route.sub}<Fete occKey={decodeURIComponent(route.sub.slice(5))} from="calendrier" />{/key}
  {:else if route.sub === 'carnet'}
    <Carnet />
  {:else if route.sub === 'boutique'}
    <Boutique />
  {:else if route.sub.startsWith('boutique/')}
    {#key route.sub}<ObjetFiche id={decodeURIComponent(route.sub.slice(9))} />{/key}
  {:else if route.sub === 'vestiaire'}
    <Vestiaire />
  {:else if route.sub === 'reglages'}
    <Reglages />
  {:else if route.sub === 'confidentialite'}
    <Confidentialite />
  {:else if route.sub.startsWith('carnet/')}
    <Allie allyId={route.sub.slice(7)} />
  {:else}
    <Profil />
  {/if}
</main>

{#if !inSession && !filmEnCours}<TabBar />{/if}
{/if}

{#if filmEnCours && $journey}
  <!-- Appli ouverte directement sur « Ta route » : le film ne commence pas derrière l'écran d'ouverture. -->
  {#await pliFini then}<FilmVisite ctx={$journey} onfini={() => (filmMontre = true)} />{/await}
{:else if reward && $journey}
  {#key reward.kind + reward.index}<Recompense {reward} ctx={$journey} />{/key}
{:else if !inSession && route.tab === 'accueil'}
  <Martisor />
{/if}

<UpdatePrompt />
<SignalerFeuille />
<GelInfo />

<style>
  /* Écrans plein écran (sessions, jeux, bilans) : la colonne remplit toute la hauteur dynamique (dvh), sans espace sous le
     bandeau de verdict, quelle que soit la taille d'écran (v0.42.1). Seule la zone sûre du bas reste en marge, et le bandeau la recouvre. */
  main.focus {
    --focus-pb: max(24px, calc(14px + env(safe-area-inset-bottom)));
    padding-bottom: var(--focus-pb); min-height: 100vh; min-height: 100dvh; display: flex; flex-direction: column;
  }
  /* La colonne de chaque écran remplit la hauteur (flex) : ses anciens min-height en dvh sont neutralisés, sinon la marge du bas
     (v0.52.0, réponses et boutons jamais collés au bord) ferait défiler l'écran de quelques pixels. */
  main.focus > :global(*) { flex: 1 0 auto; min-height: 0 !important; }
  main.focus :global(.feedback), main.focus :global(.panel) { margin-bottom: calc(-1 * var(--focus-pb)); padding-bottom: calc(18px + var(--focus-pb)); }
  main {
    max-width: 560px; margin: 0 auto;
    padding: calc(16px + env(safe-area-inset-top)) 16px calc(var(--tabbar-h) + 24px + env(safe-area-inset-bottom));
  }
</style>
