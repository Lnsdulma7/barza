<script lang="ts">
  // Cœurs de l'en-tête d'exercice : un seul grand cœur et le nombre, comme en haut de l'accueil.
  import { t } from '../../i18n'
  import { regles } from '../../engine/hearts'
  import { heartsLive, objetIcon } from './store'
  const { base } = regles()
  let n = $derived($heartsLive?.count)
</script>

{#if n !== undefined}
  <span class="ligne compte" role="img" aria-label={t('coeursLigne.aria', { n, base })}><img src={objetIcon(n > 0 ? 'coeur' : 'coeur-vide')} alt="" width="28" height="28" /><b>{n}</b></span>
{/if}

<style>
  .compte { display: inline-flex; align-items: center; gap: 5px; flex: none; }
  b { font-size: 21px; font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; }
  img { image-rendering: pixelated; }
</style>
