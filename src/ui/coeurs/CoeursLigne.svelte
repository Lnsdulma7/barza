<script lang="ts">
  // Rangée de cœurs pixel : 5 cases (10 avec Plus), et davantage avec les gains du jeu du jour et des objets.
  // Au-delà de 10, un « +n » remplace les cœurs qui déborderaient.
  import { t } from '../../i18n'
  import { regles } from '../../engine/hearts'
  import { objetIcon } from './store'
  let { count, size = 18 }: { count: number; size?: number } = $props()
  const CASES_MAX = 10
  const { base } = regles()
  let slots = $derived(Math.min(CASES_MAX, Math.max(base, count)))
</script>

<span class="ligne" role="img" aria-label={t('coeursLigne.aria', { n: count, base })}>
  {#each Array(slots) as _, i}
    <img src={objetIcon(i < count ? 'coeur' : 'coeur-vide')} alt="" width={size} height={size} />
  {/each}
  {#if count > CASES_MAX}<b class="plus" style:font-size="{Math.max(13, size * .8)}px">+{count - CASES_MAX}</b>{/if}
</span>

<style>
  .ligne { display: inline-flex; gap: 2px; align-items: center; }
  .plus { margin-left: 3px; line-height: 1; }
  img { image-rendering: pixelated; }
</style>
