<script lang="ts">
  // Tas de pièces de fin d'exercice (idée de Léo, lot 12) : les pièces tombent après le son de victoire,
  // le tas grossit avec les lei gagnés (15 pièces au plus), moins de 1,5 s, un toucher passe l'animation.
  // Animation coupée si « Réduire les animations » est activé (réglage ou système).
  import { t } from '../../i18n'
  import { onMount } from 'svelte'
  import { pileSize } from '../../engine/lei'
  import { coinSounds } from './pieces-son'
  import Leu from './Leu.svelte'

  let { lei, reduce = false, delay = 600 }: { lei: number; reduce?: boolean; delay?: number } = $props()
  const STEP = 55
  const W = 150
  let skip = $state(false)
  let n = $derived(pileSize(lei))
  let coins = $derived.by(() => {
    const out: { x: number; y: number; i: number }[] = []
    let left = n
    let k = 5
    let row = 0
    let i = 0
    while (left > 0) {
      const take = Math.min(k, left)
      for (let j = 0; j < take; j++) out.push({ x: (W - take * 22) / 2 + j * 22, y: 60 - row * 12, i: i++ })
      left -= take
      k = Math.max(1, k - 1)
      row++
    }
    return out
  })
  onMount(() => {
    const sys = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || sys) skip = true
    else coinSounds(n, STEP, delay)
  })
</script>

{#if n > 0}
  <button class="pile" class:skip style:width="{W}px" aria-label={t('lei.piles', { n })} onclick={() => (skip = true)}>
    {#each coins as c (c.i)}
      <span class="coin" style:left="{c.x}px" style:top="{c.y}px" style:animation-delay="{delay + c.i * STEP}ms"><Leu size={22} /></span>
    {/each}
  </button>
{/if}

<style>
  .pile { position: relative; height: 84px; flex: none; background: none; border: 0; padding: 0; cursor: pointer; }
  .coin { position: absolute; animation: tombe .45s cubic-bezier(.5, 0, .75, 0) both; }
  .skip .coin { animation: none; }
  @keyframes tombe {
    0% { transform: translateY(-140px); opacity: 0; }
    60% { opacity: 1; }
    80% { transform: translateY(3px); }
    100% { transform: translateY(0); }
  }
</style>
