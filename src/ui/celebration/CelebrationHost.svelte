<script lang="ts">
  // Montre les pages de série, d'objectif et de dégel (voir host.svelte.ts), et surveille l'XP du jour : si la série (ou l'objectif)
  // est atteinte et qu'aucune page n'a été vue, elle s'ouvre dès qu'on est hors d'un exercice. On n'a pas besoin de finir la session.
  import Degel from '../gel/Degel.svelte'
  import { xpLive } from '../xp/store'
  import Celebration from './Celebration.svelte'
  import { celeb, declencher, enAttente } from './host.svelte'

  let { inSession }: { inSession: boolean } = $props()
  const xp = xpLive()

  $effect(() => {
    const ctx = $xp
    if (!ctx || inSession || celeb.page || celeb.degel || !enAttente(ctx)) return
    // Attendre que les autres pages plein écran soient fermées (arrivée, fête, ouverture), puis laisser l'écran se poser.
    const t = setInterval(() => {
      if (document.querySelector('[aria-modal="true"], .ouv, .arrivee')) return
      clearInterval(t)
      void declencher(ctx, 0)
    }, 700)
    return () => clearInterval(t)
  })
</script>

{#if celeb.degel}
  <Degel variante={celeb.degel.variante} jours={celeb.degel.jours} streak={celeb.degel.streak} onclose={() => (celeb.degel = undefined)} />
{:else if celeb.page}
  <Celebration serie={celeb.page.serie} objectif={celeb.page.objectif} before={celeb.page.before} onclose={() => (celeb.page = undefined)} />
{/if}
