<script lang="ts">
  import { liveQuery } from 'dexie'
  import { db } from './db/db'
  import { route } from './ui/router.svelte'
  import TabBar from './ui/TabBar.svelte'
  import UpdatePrompt from './ui/UpdatePrompt.svelte'
  import Accueil from './ui/screens/Accueil.svelte'
  import Bientot from './ui/screens/Bientot.svelte'
  import Profil from './ui/screens/Profil.svelte'
  import Reviser from './ui/screens/Reviser.svelte'
  import Session from './ui/screens/Session.svelte'
  import Quiz from './ui/screens/Quiz.svelte'
  import PointsFaibles from './ui/screens/PointsFaibles.svelte'
  import MesCartes from './ui/screens/MesCartes.svelte'
  import FicheCarte from './ui/screens/FicheCarte.svelte'
  import Stats from './ui/screens/Stats.svelte'
  import Cecr from './ui/screens/Cecr.svelte'
  import Erreurs from './ui/screens/Erreurs.svelte'
  import Apprendre from './ui/screens/Apprendre.svelte'
  import GramTheme from './ui/screens/GramTheme.svelte'
  import Lecon from './ui/screens/Lecon.svelte'
  import GramSession from './ui/screens/GramSession.svelte'
  import Memo from './ui/screens/Memo.svelte'
  import './db/startup'
  import Onboarding from './ui/onboarding/Onboarding.svelte'
  import { checkOnboarding, onboarding } from './ui/onboarding/state.svelte'

  checkOnboarding()

  // Pendant une session de révision, pas de barre d'onglets (maquette R1).
  let inSession = $derived(
    onboarding.open ||
      (route.tab === 'reviser' && (route.sub === 'session' || route.sub === 'quiz')) ||
      (route.tab === 'apprendre' && (route.sub.startsWith('grammaire/exercices/') || route.sub.startsWith('grammaire/rappel/'))),
  )

  $effect(() => {
    document.documentElement.classList.toggle('no-tabbar', inSession)
  })

  const settings = liveQuery(() => db.settings.get('me'))
  $effect(() => {
    document.documentElement.classList.toggle('reduce-motion', !!$settings?.reduceMotion)
  })
</script>

{#if onboarding.open}
  <Onboarding />
{:else}
<main class:focus={inSession}>
  {#if route.tab === 'accueil'}
    <Accueil />
  {:else if route.tab === 'reviser'}
    {#if route.sub === 'session'}
      <Session />
    {:else if route.sub === 'quiz'}
      <Quiz />
    {:else if route.sub === 'points-faibles'}
      <PointsFaibles />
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
    {:else if route.sub === 'grammaire/memo'}
      <Memo />
    {:else}
      <Apprendre side={route.sub.startsWith('conjugaisons') ? 'conjugaisons' : 'grammaire'} />
    {/if}
  {:else if route.tab === 'lire'}
    <Bientot titre="Lire & parler" phase="phase 5"
      contenu={['Histoires et dialogues en Moldavie', 'Jeux de rôle', "Journal d'écriture", 'Fiches culture']} />
  {:else if route.sub === 'stats'}
    <Stats />
  {:else if route.sub === 'cecr'}
    <Cecr />
  {:else if route.sub === 'erreurs'}
    <Erreurs />
  {:else}
    <Profil />
  {/if}
</main>

{#if !inSession}<TabBar />{/if}
{/if}

<UpdatePrompt />

<style>
  main.focus { padding-bottom: 16px; }
  main {
    max-width: 560px; margin: 0 auto;
    padding: calc(16px + env(safe-area-inset-top)) 16px calc(var(--tabbar-h) + 24px + env(safe-area-inset-bottom));
  }
</style>
