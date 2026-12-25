<script lang="ts">
  // Dix œufs : un par réussite commune, le coffre posé sur le huitième.
  import { t } from '../../i18n'
  import { QUESTIONS_PAR_JOUEUR, SEUIL_COFFRE } from '../../engine/social'
  import { COFFRE } from './images'

  let { reussites }: { reussites: number } = $props()
</script>

<div class="oeufs" role="img" aria-label={t('socialDefi.oeufs', { n: reussites })}>
  {#each { length: QUESTIONS_PAR_JOUEUR * 2 } as _, i (i)}
    <i class:ok={i < reussites} class:but={i === SEUIL_COFFRE - 1}>
      {#if i < reussites}
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 12.5l4 4 8-9" /></svg>
      {:else if i === SEUIL_COFFRE - 1}
        <img src={COFFRE} alt="" />
      {/if}
    </i>
  {/each}
</div>
