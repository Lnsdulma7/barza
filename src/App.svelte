<script lang="ts">
  import { getTargetLang } from './engine/langs'
  import { autoTheme } from './engine/theme-auto'
  import { DEFAULT_LOOK } from './engine/boutique'
  import { liveQuery } from 'dexie'
  import { fixerPrenomProfil } from './ui/compte/etat.svelte'
  import { setTimbre } from './ui/sfx'
  import { db } from './db/db'
  import { go, replace, route } from './ui/router.svelte'
  import type { NavCompte } from './ui/compte/nav'
  import TabBar from './ui/TabBar.svelte'
  import UpdatePrompt from './ui/UpdatePrompt.svelte'
  import SignalerFeuille from './ui/signalement/SignalerFeuille.svelte'
  import GelInfo from './ui/xp/GelInfo.svelte'
  import { openGel } from './ui/gel.svelte'
  import Accueil from './ui/screens/Accueil.svelte'
  import { oralOuvert } from './engine/offre'
  import { journeyLive } from './ui/voyage/store'
  import { pliFini } from './ui/splash/fin'
  import SkinFini from './ui/skins/SkinFini.svelte'
  import './db/startup'
  import { startLook } from './ui/look'
  import Onboarding from './ui/onboarding/Onboarding.svelte'
  import CoeurPages from './ui/coeurs/CoeurPages.svelte'
  import CelebrationHost from './ui/celebration/CelebrationHost.svelte'
  import SuggestionPages from './ui/suggestions/SuggestionPages.svelte'
  import Ouverture from './ui/splash/Ouverture.svelte'
  import Preparation from './ui/Preparation.svelte'
  import FeteJour from './ui/fetes/FeteJour.svelte'
  import { PLUS_PARCOURS_ACCESSIBLE, CONVERSATION_GUIDEE_OUVERTE, plusActif } from './engine/offre'
  import Arrivee from './ui/arrivee/Arrivee.svelte'
  import { checkOnboarding, onboarding } from './ui/onboarding/state.svelte'
  import { refundRetired } from './db/lei-data'
  import { installPress } from './ui/fx/press'
  import { marcheById } from './db/marches-data'
  /** Écrans de Lire : les histoires de la langue apprise se chargent à la demande, on les attend avant d'afficher. */
  async function loadLire<T>(load: () => Promise<T>): Promise<T> {
    const [m] = await Promise.all([load(), import('./db/histoires-data').then((d) => d.storiesReady)])
    return m
  }

  checkOnboarding()
  void refundRetired()
  startLook()

  // Pendant une session de révision, pas de barre d'onglets (maquette R1).
  let inSession = $derived(
    onboarding.open ||
      (route.tab === 'reviser' && (route.sub === 'session' || route.sub === 'revoir' || route.sub === 'nouveaux' || route.sub === 'douce' || route.sub === 'quiz')) ||
      (route.tab === 'accueil' && /^(jeu|jour|marche|duel|examen|film)(\/|$)/.test(route.sub)) ||
      (route.tab === 'accueil' && /^plus\/(rappel|compare|choisir|bienvenue)$/.test(route.sub) && PLUS_PARCOURS_ACCESSIBLE) ||
      (route.tab === 'profil' && (route.sub.startsWith('coffre/') || route.sub.startsWith('compte/'))) ||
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

  const navCompte: NavCompte = {
    aller: (page, remplacer) => (remplacer ? replace : go)('profil', page === 'compte' ? 'compte' : `compte/${page}`),
    sortir: () => go('profil'),
    // Le retour du téléphone ne doit pas ramener à la page du code.
    fini: () => replace('profil'),
    premier: false,
  }

  const settings = liveQuery(() => db.settings.get('me'))
  // Vestiaire (v0.12.5) : thème, frise et timbre portés.
  let autoTick = $state(Date.now())
  $effect(() => {
    const t = setInterval(() => (autoTick = Date.now()), 60_000)
    const vis = () => { if (document.visibilityState === 'visible') autoTick = Date.now() }
    document.addEventListener('visibilitychange', vis)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', vis) }
  })
  const prenomLive = liveQuery(async () => (await db.profile.get('me'))?.prenom ?? '')
  $effect(() => { fixerPrenomProfil($prenomLive) })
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
<Preparation />
<SkinFini />
{#if !onboarding.open}<FeteJour /><Arrivee /><CoeurPages /><SuggestionPages /><CelebrationHost inSession={inSession || filmEnCours} />{/if}

{#if onboarding.open}
  <Onboarding />
{:else}
<main class:focus={inSession}>
  {#if route.tab === 'accueil'}
    {#if route.sub === 'voyage'}
      <!-- Après le film : c'est là que la page montre la nouvelle ville prendre sa couleur. -->
      {#if $journey && !filmEnCours}{#await import('./ui/voyage/Voyage.svelte') then m}<m.default  />{/await}{/if}
    {:else if route.sub === 'jeu' || route.sub.startsWith('jeu/')}
      {#key route.sub}{#await import('./ui/minijeu/JeuDuJour.svelte') then m}<m.default force={route.sub.slice(4)} />{/await}{/key}
    {:else if route.sub === 'jour' || route.sub.startsWith('jour/')}
      {#key route.sub}{#await import('./ui/jour/SessionJour.svelte') then m}<m.default  />{/await}{/key}
    {:else if route.sub === 'examen/session'}
      {#await import('./ui/examen/ExamSession.svelte') then m}<m.default  />{/await}
    {:else if route.sub === 'examen' || route.sub.startsWith('examen/')}
      {#await import('./ui/examen/ExamWizard.svelte') then m}<m.default step={route.sub.slice(7)} />{/await}
    {:else if route.sub === 'duel'}
      {#await import('./ui/duel/Duel.svelte') then m}<m.default  />{/await}
    {:else if route.sub === 'plus' || route.sub.startsWith('plus/')}
      {#await import('./ui/plus/Parcours.svelte') then m}<m.default etape={route.sub.slice(5)} />{/await}
    {:else if route.sub.startsWith('marche/')}
      {#key route.sub}{#await Promise.all([import('./ui/jour/Marche.svelte'), marcheById(route.sub.slice(7))]) then [m, marche]}<m.default marcheId={route.sub.slice(7)} {marche} />{/await}{/key}
    {:else if route.sub.startsWith('film/')}
      {#key route.sub}{#await import('./ui/villes/FilmRevu.svelte') then m}<m.default chemin={route.sub.slice(5)} />{/await}{/key}
    {:else if route.sub === 'calendrier'}
      {#await import('./ui/calendrier/Serie.svelte') then m}<m.default back="#/accueil" />{/await}
    {:else if route.sub === 'trophees'}
      {#await import('./ui/trophees/Vitrine.svelte') then m}<m.default  />{/await}
    {:else if route.sub.startsWith('fete/')}
      {#key route.sub}{#await import('./ui/fetes/Fete.svelte') then m}<m.default occKey={decodeURIComponent(route.sub.slice(5))} />{/await}{/key}
    {:else if route.sub.startsWith('fetegram/')}
      {#key route.sub}{#await import('./ui/fetes/FeteGram.svelte') then m}<m.default feteId={route.sub.slice(9)} />{/await}{/key}
    {:else if route.sub.startsWith('superboss/')}
      {#key route.sub}{#await import('./ui/boss/SuperBossIntro.svelte') then m}<m.default bossId={route.sub.slice(10)} />{/await}{/key}
    {:else if route.sub.startsWith('etape/')}
      {#key route.sub}{#await import('./ui/voyage/Etape.svelte') then m}<m.default stageId={route.sub.slice(6)} />{/await}{/key}
    {:else}
      <Accueil />
    {/if}
  {:else if route.tab === 'reviser'}
    {#if route.sub === 'session'}
      {#await import('./ui/screens/Session.svelte') then m}<m.default  />{/await}
    {:else if route.sub === 'revoir'}
      {#key route.sub}{#await import('./ui/screens/Session.svelte') then m}<m.default source="dues" />{/await}{/key}
    {:else if route.sub === 'nouveaux'}
      {#key route.sub}{#await import('./ui/screens/Session.svelte') then m}<m.default source="nouvelles" />{/await}{/key}
    {:else if route.sub === 'douce'}
      {#key route.sub}{#await import('./ui/screens/Session.svelte') then m}<m.default douce />{/await}{/key}
    {:else if route.sub === 'quiz'}
      {#await import('./ui/screens/Quiz.svelte') then m}<m.default  />{/await}
    {:else if route.sub === 'points-faibles'}
      {#await import('./ui/screens/PointsFaibles.svelte') then m}<m.default  />{/await}
    {:else if route.sub === 'calendrier'}
      {#await import('./ui/calendrier/Serie.svelte') then m}<m.default back="#/reviser" />{/await}
    {:else if route.sub === 'cartes'}
      {#await import('./ui/screens/MesCartes.svelte') then m}<m.default  />{/await}
    {:else if route.sub.startsWith('carte/')}
      {#await import('./ui/screens/FicheCarte.svelte') then m}<m.default itemId={decodeURIComponent(route.sub.slice(6))} />{/await}
    {:else}
      {#await import('./ui/screens/Reviser.svelte') then m}<m.default  />{/await}
    {/if}
  {:else if route.tab === 'apprendre'}
    {#if route.sub.startsWith('grammaire/theme/')}
      {#await import('./ui/screens/GramTheme.svelte') then m}<m.default themeId={decodeURIComponent(route.sub.slice(16))} />{/await}
    {:else if route.sub.startsWith('grammaire/lecon/')}
      {#await import('./ui/screens/Lecon.svelte') then m}<m.default lessonId={decodeURIComponent(route.sub.slice(16))} />{/await}
    {:else if route.sub.startsWith('grammaire/exercices/')}
      {#key route.sub}{#await import('./ui/screens/GramSession.svelte') then m}<m.default lessonId={decodeURIComponent(route.sub.slice(20))} />{/await}{/key}
    {:else if route.sub.startsWith('grammaire/rappel/')}
      {#key route.sub}{#await import('./ui/screens/GramSession.svelte') then m}<m.default mode="rappel" lessonId={decodeURIComponent(route.sub.slice(17))} />{/await}{/key}
    {:else if /^grammaire\/boss\/[^/]+\/combat$/.test(route.sub)}
      {#key route.sub}{#await import('./ui/screens/GramSession.svelte') then m}<m.default mode="boss" bossId={route.sub.split('/')[2]} />{/await}{/key}
    {:else if route.sub.startsWith('grammaire/boss/')}
      {#key route.sub}{#await import('./ui/boss/BossIntro.svelte') then m}<m.default bossId={route.sub.slice(15)} />{/await}{/key}
    {:else if route.sub === 'ecritures'}
      {#if getTargetLang() === 'zh'}{#await import('./ui/ecritures/Tons.svelte') then m}<m.default />{/await}{:else if getTargetLang() === 'ko'}{#await import('./ui/ecritures/Hangeul.svelte') then m}<m.default />{/await}{:else}{#await import('./ui/ecritures/Kana.svelte') then m}<m.default />{/await}{/if}
    {:else if route.sub === 'grammaire/memo'}
      {#await import('./ui/screens/Memo.svelte') then m}<m.default  />{/await}
    {:else if route.sub === 'conjugaisons/verbes'}
      {#await import('./ui/conj/ConjVerbes.svelte') then m}<m.default  />{/await}
    {:else if route.sub.startsWith('conjugaisons/verbe/')}
      {#await import('./ui/conj/ConjVerbe.svelte') then m}<m.default verbId={decodeURIComponent(route.sub.slice(19))} />{/await}
    {:else if route.sub.startsWith('conjugaisons/temps')}
      {#await import('./ui/conj/ConjTemps.svelte') then m}<m.default tense={route.sub.slice(19)} />{/await}
    {:else if route.sub === 'conjugaisons/session'}
      {#await import('./ui/conj/ConjSession.svelte') then m}<m.default  />{/await}
    {:else if route.sub.startsWith('conjugaisons/boss-temps/')}
      {#key route.sub}{#await import('./ui/conj/BossTemps.svelte') then m}<m.default bossId={route.sub.slice(24)} />{/await}{/key}
    {:else if route.sub.startsWith('conjugaisons/boss')}
      {#await import('./ui/conj/BossIntro.svelte') then m}<m.default  />{/await}
    {:else if route.sub === 'grammaire'}
      {#await import('./ui/apprendre/PorteGrammaire.svelte') then m}<m.default  />{/await}
    {:else if route.sub === 'conjugaisons'}
      {#await import('./ui/apprendre/PorteConjugaison.svelte') then m}<m.default  />{/await}
    {:else}
      {#await import('./ui/apprendre/Portes.svelte') then m}<m.default  />{/await}
    {/if}
  {:else if route.tab === 'lire'}
    {#if route.sub === 'histoires'}
      {#await loadLire(() => import('./ui/lire/Histoires.svelte')) then m}<m.default  />{/await}
    {:else if route.sub.startsWith('histoire/')}
      {#key route.sub}{#await loadLire(() => import('./ui/lire/Lecteur.svelte')) then m}<m.default id={decodeURIComponent(route.sub.slice(9))} />{/await}{/key}
    {:else if route.sub === 'journal'}
      {#await import('./ui/journal/Journal.svelte') then m}<m.default  />{/await}
    {:else if route.sub.startsWith('journal/')}
      {#key route.sub}{#await import('./ui/journal/JournalTexte.svelte') then m}<m.default id={decodeURIComponent(route.sub.slice(8))} />{/await}{/key}
    {:else if route.sub.startsWith('conversation/') && (plusActif() || CONVERSATION_GUIDEE_OUVERTE)}
      {#key route.sub}{#await import('./ui/conversation/Conversation.svelte') then m}<m.default id={decodeURIComponent(route.sub.slice(13))} />{/await}{/key}
    {:else if oralOuvert() && route.sub.startsWith('repeter/')}
      {#key route.sub}{#await loadLire(() => import('./ui/lire/Repeter.svelte')) then m}<m.default id={decodeURIComponent(route.sub.slice(8))} />{/await}{/key}
    {:else}
      {#await loadLire(() => import('./ui/lire/LireParler.svelte')) then m}<m.default  />{/await}
    {/if}
  {:else if route.tab === 'social'}
    {#key route.sub}{#await import('./ui/social/Social.svelte') then m}<m.default sub={route.sub} />{/await}{/key}
  {:else if route.sub === 'stats'}
    {#await import('./ui/screens/Progression.svelte') then m}<m.default  />{/await}
  {:else if route.sub === 'calendrier'}
    {#await import('./ui/calendrier/Serie.svelte') then m}<m.default back="#/profil" />{/await}
  {:else if route.sub === 'cecr'}
    {#await import('./ui/screens/Cecr.svelte') then m}<m.default  />{/await}
  {:else if route.sub === 'erreurs'}
    {#await import('./ui/screens/Erreurs.svelte') then m}<m.default  />{/await}
  {:else if route.sub === 'coeurs'}
    {#await import('./ui/coeurs/Sac.svelte') then m}<m.default  />{/await}
  {:else if route.sub === 'succes'}
    {#await import('./ui/succes/Succes.svelte') then m}<m.default  />{/await}
  {:else if route.sub === 'records'}
    {#await import('./ui/succes/Records.svelte') then m}<m.default  />{/await}
  {:else if route.sub.startsWith('coffre/')}
    {#key route.sub}{#await import('./ui/objets/Coffre.svelte') then m}<m.default chestKey={decodeURIComponent(route.sub.slice(7))} />{/await}{/key}
  {:else if route.sub === 'fetes'}
    {#await import('./ui/fetes/Calendrier.svelte') then m}<m.default  />{/await}
  {:else if route.sub === 'album'}
    {#await import('./ui/skins/Album.svelte') then m}<m.default  />{/await}
  {:else if route.sub.startsWith('fete/')}
    {#key route.sub}{#await import('./ui/fetes/Fete.svelte') then m}<m.default occKey={decodeURIComponent(route.sub.slice(5))} from="calendrier" />{/await}{/key}
  {:else if route.sub === 'carnet'}
    {#await import('./ui/voyage/Carnet.svelte') then m}<m.default  />{/await}
  {:else if route.sub === 'boutique'}
    {#await import('./ui/boutique/Boutique.svelte') then m}<m.default  />{/await}
  {:else if route.sub.startsWith('boutique/')}
    {#key route.sub}{#await import('./ui/boutique/ObjetFiche.svelte') then m}<m.default id={decodeURIComponent(route.sub.slice(9))} />{/await}{/key}
  {:else if route.sub === 'vestiaire'}
    {#await import('./ui/boutique/Vestiaire.svelte') then m}<m.default  />{/await}
  {:else if route.sub === 'suivi' || route.sub.startsWith('suivi/')}
    {#await import('./ui/suivi/Suivi.svelte') then m}<m.default page={route.sub.slice(6)} />{/await}
  {:else if route.sub === 'compte' || route.sub.startsWith('compte/')}
    {#key route.sub}{#await import('./ui/compte/Compte.svelte') then m}<m.default page={route.sub.slice(7) || 'compte'} nav={navCompte} />{/await}{/key}
  {:else if route.sub === 'reglages'}
    {#await import('./ui/screens/Reglages.svelte') then m}<m.default  />{/await}
  {:else if route.sub === 'confidentialite'}
    {#await import('./ui/screens/Confidentialite.svelte') then m}<m.default  />{/await}
  {:else if route.sub.startsWith('carnet/')}
    {#await import('./ui/voyage/Allie.svelte') then m}<m.default allyId={route.sub.slice(7)} />{/await}
  {:else}
    {#await import('./ui/screens/Profil.svelte') then m}<m.default  />{/await}
  {/if}
</main>

{#if !inSession && !filmEnCours}<TabBar />{/if}
{/if}

{#if filmEnCours && $journey}
  <!-- Appli ouverte directement sur « Ta route » : le film ne commence pas derrière l'écran d'ouverture. -->
  {#await pliFini then}{#await import('./ui/villes/FilmVisite.svelte') then m}<m.default ctx={$journey} onfini={() => (filmMontre = true)} />{/await}{/await}
{:else if reward && $journey}
  {#key reward.kind + reward.index}{#await import('./ui/voyage/Recompense.svelte') then m}<m.default {reward} ctx={$journey} />{/await}{/key}
{:else if !inSession && route.tab === 'accueil'}
  {#await import('./ui/succes/Martisor.svelte') then m}<m.default  />{/await}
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
