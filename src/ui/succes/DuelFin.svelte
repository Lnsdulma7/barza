<script lang="ts">
  // F2 · Fantôme battu / F3 · Le record tient encore (lot 16, VALIDÉ). Ton neutre quand le record tient.
  import type { GhostDuel } from '../../db/lei-data'
  import { aheadUntil, strip } from '../../engine/fantome'
  import Cigogne from '../Cigogne.svelte'
  import Fantome from './Fantome.svelte'

  let { duel, score, record }: { duel: GhostDuel; score: number; record: boolean } = $props()
  let won = $derived(record || score > duel.best)
  let cells = $derived(strip(duel.mine, duel.theirs))
  let until = $derived(aheadUntil(duel.mine, duel.theirs))
  const fmt = (d: Date) => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
</script>

<div class="card duel" class:won>
  <span class="label" class:ocre={won}>{won ? 'Fantôme battu !' : 'Le record tient encore'}</span>
  <span class="muted s13">{won
    ? 'Nouveau record : le fantôme rejouera celui-ci la prochaine fois.'
    : until > 0 && until < duel.mine.length
      ? `Tu étais devant jusqu’à la question ${until}. Il reste ${duel.best - score} point${duel.best - score > 1 ? 's' : ''} pour le battre.`
      : `Il reste ${Math.max(1, duel.best - score)} point${duel.best - score > 1 ? 's' : ''} pour battre ton record du ${fmt(duel.bestAt)}.`}</span>
  <div class="vs">
    <span class="side"><Cigogne humeur={won ? 'fiere' : 'encourage'} taille={52} /><span class="muted s12">Aujourd’hui</span><b class:ocre={won}>{score}</b></span>
    <span class="muted s14 contre">contre</span>
    <span class="side"><Fantome taille={52} /><span class="muted s12">Fantôme (record)</span><b class="blue">{duel.best}</b></span>
  </div>
  {#if cells.length}
    <span class="label">Question par question</span>
    <div class="strip" role="img" aria-label="{cells.filter(Boolean).length} questions sur {cells.length} devant ou à égalité">
      {#each cells as ok}<span class:ok></span>{/each}
    </div>
    <span class="muted s12">Ocre : tu étais devant ou à égalité · bleu-gris : le fantôme menait.</span>
  {/if}
</div>

<style>
  .duel { padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; }
  .duel.won { border: 1.5px solid var(--ocre); }
  .label { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
  .ocre { color: var(--ocre); }
  .s12 { font-size: 12px; }
  .s13 { font-size: 13px; line-height: 1.4; }
  .s14 { font-size: 14px; }
  .vs { display: flex; align-items: flex-end; gap: 6px; }
  .side { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .side b { font-family: var(--font-title); font-size: 32px; line-height: 1; }
  .blue { color: #c9d6e0; }
  .contre { padding-bottom: 10px; }
  .strip { display: flex; gap: 4px; }
  .strip span { flex: 1; height: 22px; border-radius: 4px; background: #3a4650; }
  .strip span.ok { background: var(--ocre); }
</style>
