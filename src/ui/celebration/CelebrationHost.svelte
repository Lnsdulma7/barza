<script lang="ts">
  // Montre les pages de série, d'objectif et de dégel (voir host.svelte.ts), et surveille l'XP du jour : si la série (ou l'objectif)
  // est atteinte et qu'aucune page n'a été vue, elle s'ouvre dès qu'on est hors d'un exercice. On n'a pas besoin de finir la session.
  import { xpLive } from '../xp/store'
  import Celebration from './Celebration.svelte'
  import { celeb, declencher, enAttente, montrerFeteTest } from './host.svelte'

  let { inSession }: { inSession: boolean } = $props()
  const xp = xpLive()

  /** Attendre que les autres pages plein écran soient fermées (arrivée, fête, ouverture), puis laisser l'écran se poser. */
  function quandLibre(suite: () => void): () => void {
    const t = setInterval(() => {
      if (document.querySelector('[aria-modal="true"], .ouv, .arrivee')) return
      clearInterval(t)
      suite()
    }, 700)
    return () => clearInterval(t)
  }

  $effect(() => {
    const ctx = $xp
    if (ctx && celeb.apresTest && !inSession && !celeb.page) return quandLibre(() => void montrerFeteTest(ctx))
  })

  $effect(() => {
    const ctx = $xp
    if (!ctx || inSession || celeb.page || celeb.apresTest || !enAttente(ctx)) return
    return quandLibre(() => void declencher(ctx, 0))
  })
</script>

{#if celeb.page}
  <Celebration serie={celeb.page.serie} objectif={celeb.page.objectif} before={celeb.page.before} degel={celeb.page.degel} onclose={() => (celeb.page = undefined)} />
{/if}
