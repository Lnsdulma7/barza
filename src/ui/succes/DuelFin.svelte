<script lang="ts">
  // F2 · Fantôme battu / F3 · Le record tient encore (lot 16, VALIDÉ). Ton neutre quand le record tient.
  import { t } from '../../i18n'
  import { localeOf } from '../../i18n/helpers'
  import type { GhostDuel } from '../../db/lei-data'
  import { aheadUntil, strip } from '../../engine/fantome'
  import Cigogne from '../Cigogne.svelte'
  import Fantome from './Fantome.svelte'

  let { duel, score, record }: { duel: GhostDuel; score: number; record: boolean } = $props()
  let won = $derived(record || score > duel.best)
  let cells = $derived(strip(duel.mine, duel.theirs))
  let until = $derived(aheadUntil(duel.mine, duel.theirs))
  const fmt = (d: Date) => d.toLocaleDateString(localeOf(), { day: 'numeric', month: 'short' })
</script>

<div class="card duel" class:won>
  <span class="label" class:ocre={won}>{won ? t('duelFin.battu') : t('duelFin.tient')}</span>
  <span class="muted s13">{won
    ? t('duelFin.nouveauRecord')
    : until > 0 && until < duel.mine.length
      ? t('duelFin.devant', { until, n: duel.best - score })
      : t('duelFin.reste', { n: duel.best - score > 1 ? duel.best - score : 1, date: fmt(duel.bestAt) })}</span>
  <div class="vs">
    <span class="side"><Cigogne humeur={won ? 'fiere' : 'encourage'} taille={52} /><span class="muted s12">{t('duelFin.aujourdhui')}</span><b class:ocre={won}>{score}</b></span>
    <span class="muted s14 contre">{t('duelFin.contre')}</span>
    <span class="side"><Fantome taille={52} /><span class="muted s12">{t('duelFin.fantome')}</span><b class="blue">{duel.best}</b></span>
  </div>
  {#if cells.length}
    <span class="label">{t('duelFin.parQuestion')}</span>
    <div class="strip" role="img" aria-label={t('duelFin.stripAria', { n: cells.filter(Boolean).length, total: cells.length })}>
      {#each cells as ok}<span class:ok></span>{/each}
    </div>
    <span class="muted s12">{t('duelFin.legende')}</span>
  {/if}
</div>

<style>
  .duel { padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; }
  .duel.won { border: 0; }
  .label { font-size: 13px; font-weight: 700; color: var(--text-2); }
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
