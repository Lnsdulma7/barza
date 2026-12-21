<script lang="ts">
  // Rangée de cœurs pixel (5 cases, jusqu'à 10 avec les gains du jeu du jour et des objets).
  import { t } from '../../i18n'
  import { BASE, objetIcon } from './store'
  let { count, size = 18 }: { count: number; size?: number } = $props()
  let slots = $derived(Math.max(BASE, count))
</script>

<span class="ligne" role="img" aria-label={t('coeursLigne.aria', { n: count, base: BASE })}>
  {#each Array(slots) as _, i}
    <img src={objetIcon(i < count ? 'coeur' : 'coeur-vide')} alt="" width={size} height={size} />
  {/each}
</span>

<style>
  .ligne { display: inline-flex; gap: 2px; align-items: center; }
  img { image-rendering: pixelated; }
</style>
