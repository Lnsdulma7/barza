<script lang="ts" module>
  // Une fin d'exercice ne rend ses cœurs qu'une fois, même si l'écran est redessiné.
  const refunded = new Set<string>()
</script>

<script lang="ts">
  // S3 · bloc « Cœurs » de la fin d'exercice (maquette S3-coeurs du lot 11).
  // v0.16.3 : à 75 % de bonnes réponses ou plus, les cœurs perdus sont rendus (heartsRefund), avec un petit rebond.
  import { onMount } from 'svelte'
  import CoeursLigne from './CoeursLigne.svelte'
  import { heartsLive, hhmm } from './store'
  import { addHearts } from '../../db/hearts-data'
  let { lost, refund = 0, key = '' }: { lost: number; refund?: number; key?: string } = $props()
  let h = $derived($heartsLive)
  let back = $state(0)
  onMount(() => {
    if (refund <= 0) return
    const k = key || String(Date.now())
    if (refunded.has(k)) {
      back = refund
      return
    }
    refunded.add(k)
    void addHearts(refund).then(() => (back = refund))
  })
</script>

{#if h}
  <div class="card coeurs" class:back={back > 0}>
    <div class="col">
      <span class="label">Cœurs</span>
      <CoeursLigne count={h.count} size={18} />
    </div>
    <div class="col right muted">
      {#if back > 0}
        <span class="rendu">{back} rendu{back > 1 ? 's' : ''} : 75 % de réussite ou plus</span>
      {:else}
        <span>{lost ? `${lost} perdu${lost > 1 ? 's' : ''}` : 'aucun perdu'}</span>
      {/if}
      {#if h.nextAt}<span>+1 à {hhmm(h.nextAt)}</span>{/if}
    </div>
  </div>
{/if}

<style>
  .coeurs { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 14px; }
  .col { display: flex; flex-direction: column; gap: 6px; }
  .right { align-items: flex-end; font-size: 13px; text-align: right; }
  .label { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
  .rendu { color: var(--juste); font-weight: 700; }
  .back { border-color: color-mix(in srgb, var(--juste) 55%, var(--line)); animation: pulse .7s cubic-bezier(.2, 1.6, .4, 1); }
  @keyframes pulse { 0% { transform: scale(.96); } 60% { transform: scale(1.03); } 100% { transform: scale(1); } }
  @media (prefers-reduced-motion: reduce) { .back { animation: none; } }
</style>
