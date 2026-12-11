<script lang="ts">
  // S3 · bloc « Cœurs » de la fin d'exercice (maquette S3-coeurs du lot 11).
  import CoeursLigne from './CoeursLigne.svelte'
  import { heartsLive, hhmm } from './store'
  let { lost }: { lost: number } = $props()
  let h = $derived($heartsLive)
</script>

{#if h}
  <div class="card coeurs">
    <div class="col">
      <span class="label">Cœurs</span>
      <CoeursLigne count={h.count} size={18} />
    </div>
    <div class="col right muted">
      <span>{lost ? `${lost} perdu${lost > 1 ? 's' : ''}` : 'aucun perdu'}</span>
      {#if h.nextAt}<span>+1 à {hhmm(h.nextAt)}</span>{/if}
    </div>
  </div>
{/if}

<style>
  .coeurs { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 14px; }
  .col { display: flex; flex-direction: column; gap: 6px; }
  .right { align-items: flex-end; font-size: 13px; }
  .label { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
</style>
