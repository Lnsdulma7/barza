<script lang="ts">
  import { liveQuery } from 'dexie'
  import { db } from './db/db'
  import { route } from './ui/router.svelte'
  import TabBar from './ui/TabBar.svelte'
  import UpdatePrompt from './ui/UpdatePrompt.svelte'
  import Accueil from './ui/screens/Accueil.svelte'
  import Bientot from './ui/screens/Bientot.svelte'
  import Profil from './ui/screens/Profil.svelte'

  const settings = liveQuery(() => db.settings.get('me'))
  $effect(() => {
    document.documentElement.classList.toggle('reduce-motion', !!$settings?.reduceMotion)
  })
</script>

<main>
  {#if route.tab === 'accueil'}
    <Accueil />
  {:else if route.tab === 'reviser'}
    <Bientot titre="Réviser" phase="version 0.2"
      contenu={['À revoir : tes cartes du jour (FSRS)', 'Points faibles', 'Quiz mélangés']} />
  {:else if route.tab === 'apprendre'}
    <Bientot titre="Apprendre" phase="phase 3"
      contenu={['Leçons de grammaire et leurs exercices', 'Conjugaisons, boss des irréguliers']} />
  {:else if route.tab === 'lire'}
    <Bientot titre="Lire & parler" phase="phase 5"
      contenu={['Histoires et dialogues en Moldavie', 'Jeux de rôle', "Journal d'écriture", 'Fiches culture']} />
  {:else}
    <Profil />
  {/if}
</main>

<UpdatePrompt />
<TabBar />

<style>
  main {
    max-width: 560px; margin: 0 auto;
    padding: calc(16px + env(safe-area-inset-top)) 16px calc(var(--tabbar-h) + 24px + env(safe-area-inset-bottom));
  }
</style>
