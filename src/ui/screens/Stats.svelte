<script lang="ts">
  import { goalXp } from '../../engine/xp'
  import { t } from '../../i18n'
  import { localeOf, periodOptions } from '../../i18n/helpers'
  // M1 · Statistiques (maquette validée le 2026-12-09). Les barres comptent les cartes révisées par jour,
  // comme l'objectif du jour (décision du 2026-12-09, en attendant l'XP de la phase 4).
  import { liveQuery } from 'dexie'
  import { loadProgressContext } from '../../db/progress-data'
  import {
    cardsByState, goalDays, pct, periodStart, retentionCounts, reviewBars, successRate, type Period,
  } from '../../engine/progress'
  import Segmented from '../progress/Segmented.svelte'
  import SubHead from '../progress/SubHead.svelte'
  import InfoSheet from '../progress/InfoSheet.svelte'

  const ctx = liveQuery(() => loadProgressContext())
  let period = $state<Period>('7j')
  let info = $state<'retention' | 'etats' | null>(null)

  let view = $derived.by(() => {
    const c = $ctx
    if (!c) return null
    const now = new Date()
    // Les barres comptent des cartes : l'objectif en XP (v0.11) est ramené en cartes (10 XP ≈ 1 révision).
    const goal = Math.round(goalXp(c.profile) / 10)
    const start = periodStart(period, now)
    const bars = reviewBars(c.log, period, goal, now)
    const max = Math.max(goal, ...bars.map((b) => b.count), 1)
    const states = cardsByState(c.cards, c.liveItems, now)
    const totalWords = states.nouvelles + states.enCours + states.maitrisees
    const ret = retentionCounts(c.log, start)
    return {
      goal, goalXp: goalXp(c.profile),
      bars,
      max,
      total: bars.reduce((n, b) => n + b.count, 0),
      reached: goalDays(bars),
      retention: ret.reviewed ? ret.recalled / ret.reviewed : undefined,
      ret,
      success: successRate(c.attempts, start),
      states,
      totalWords,
    }
  })

  const share = (n: number, total: number) => (total ? (n / total) * 100 : 0)
  const fmt = (d: Date) => d.toLocaleDateString(localeOf(), { day: 'numeric', month: 'short' })
  const revised = (n: number) => t('stats.revisees', { n })
  let periods = $derived(periodOptions())
</script>

{#snippet infoIcon()}
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>
{/snippet}

<section>
  <SubHead title={t('stats.titre')} />
  <Segmented options={periods} bind:value={period} label={t('stats.periode')} />

  {#if view}
    <div class="card block">
      <div class="row">
        <span class="label">{period === 'tout' ? t('stats.parSemaine') : t('stats.parJour')}</span>
        {#if period !== 'tout'}<span class="muted small12">{t('stats.objectif', { xp: view.goalXp, cartes: view.goal })}</span>{/if}
      </div>
      {#if view.total === 0}
        <!-- Audit UX/UI : sans données, une phrase plutôt qu'une rangée de zéros. -->
        <p class="empty muted">{t('stats.vide')}</p>
      {:else}
      <div
        class="bars" class:dense={view.bars.length > 7}
        role="img"
        aria-label={t('stats.barresAria', { liste: view.bars.map((b) => `${fmt(b.start)} ${b.count}`).join(', ') })}
      >
        {#each view.bars as b (b.start.getTime())}
          <div class="col">
            {#if view.bars.length <= 7}<span class="num">{b.count}</span>{/if}
            <div class="track"><div class="bar" class:hit={b.goalReached} style:height="{(b.count / view.max) * 100}%"></div></div>
            {#if b.label}<span class="num">{b.label}</span>{/if}
          </div>
        {/each}
      </div>
      {#if view.bars.length > 7}
        <div class="row muted small11"><span>{fmt(view.bars[0].start)}</span><span>{period === 'tout' ? t('stats.cetteSemaine') : t('stats.aujourdhui')}</span></div>
      {/if}
      {/if}
      <span class="muted small12">
        {#if period === 'tout'}
          {t('stats.total', { revisees: revised(view.total) })}
        {:else}
          {t('stats.objectifAtteint', { n: view.reached, total: view.bars.length, revisees: revised(view.total) })}
        {/if}
      </span>
    </div>

    <div class="tiles">
      <button class="card tile tap" onclick={() => (info = 'retention')} aria-haspopup="dialog">
        <span class="t-head"><span class="label">{t('stats.retention')}</span>{@render infoIcon()}</span>
        {#if view.retention !== undefined}<span class="big ocre">{pct(view.retention)}</span>{/if}
        <span class="muted small12">{view.retention === undefined ? t('stats.retentionVide') : t('stats.retentionNote', { n: view.ret.reviewed })}</span>
      </button>
      <div class="card tile">
        <span class="label">{t('stats.reussite')}</span>
        {#if view.success !== undefined}<span class="big">{pct(view.success)}</span>{/if}
        <span class="muted small12">{view.success === undefined ? t('stats.reussiteVide') : t('stats.reussiteNote')}</span>
      </div>
    </div>

    <button class="card block tap" onclick={() => (info = 'etats')} aria-haspopup="dialog">
      <span class="t-head"><span class="label">{t('stats.motsParEtat')}</span>{@render infoIcon()}</span>
      <span class="split" role="img" aria-label={t('stats.etatsAria', { nouvelles: view.states.nouvelles, enCours: view.states.enCours, maitrisees: view.states.maitrisees })}>
        <span style:width="{share(view.states.nouvelles, view.totalWords)}%" class="s-new"></span>
        <span style:width="{share(view.states.enCours, view.totalWords)}%" class="s-mid"></span>
        <span style:width="{share(view.states.maitrisees, view.totalWords)}%" class="s-done"></span>
      </span>
      <span class="row muted small12">
        <span class="lg"><i class="dot s-new"></i>{t('stats.pasVus', { n: view.states.nouvelles })}</span>
        <span class="lg"><i class="dot s-mid"></i>{t('stats.enCours', { n: view.states.enCours })}</span>
        <span class="lg"><i class="dot s-done"></i>{t('stats.maitrises', { n: view.states.maitrisees })}</span>
      </span>
      {#if view.states.suspendues}<span class="muted small12">{t('stats.suspendus', { n: view.states.suspendues })}</span>{/if}
    </button>
  {/if}
</section>

{#if info === 'retention' && view}
  <InfoSheet kind="retention" value={view.retention} reviewed={view.ret.reviewed} recalled={view.ret.recalled}
    periodLabel={period === 'tout' ? t('stats.depuisDebut') : t('stats.surPeriode', { periode: periods.find((p) => p.id === period)?.label ?? '' })}
    onclose={() => (info = null)} />
{:else if info === 'etats' && view}
  <InfoSheet kind="etats" states={view.states} onclose={() => (info = null)} />
{/if}

<style>
  .tap { text-align: left; color: var(--text); font: inherit; cursor: pointer; width: 100%; }
  .t-head { display: flex; justify-content: space-between; align-items: center; gap: 6px; width: 100%; }
  .lg { display: flex; align-items: center; gap: 5px; }
  .dot { width: 9px; height: 9px; border-radius: 3px; display: inline-block; }
  section { display: grid; gap: 14px; }
  .block { display: flex; flex-direction: column; gap: 10px; padding: 14px; }
  .row { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
  .label { font-size: 13px; font-weight: 700; color: var(--text-2); }
  .small11 { font-size: 11px; }
  .small12 { font-size: 12px; }
  .bars { display: flex; align-items: flex-end; gap: 8px; height: 124px; }
  .bars.dense { gap: 2px; height: 100px; }
  .col { flex: 1; min-width: 0; height: 100%; display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .track { flex: 1; width: 100%; display: flex; align-items: flex-end; }
  .num { font-size: 11px; color: var(--text-2); }
  .bar { width: 100%; min-height: 2px; background: var(--surface-2); border-radius: 4px 4px 0 0; }
  .dense .bar { border-radius: 2px 2px 0 0; }
  .bar.hit { background: var(--accent); }
  .tiles { display: flex; gap: 10px; }
  .tile { flex: 1; display: flex; flex-direction: column; gap: 2px; padding: 12px; }
  .big { font-family: var(--font-title); font-size: 28px; font-weight: 700; }
  .ocre { color: var(--ocre); }
  .split { display: flex; height: 14px; border-radius: 999px; overflow: hidden; background: var(--surface-2); }
  .s-new { background: #4a3d35; }
  .s-mid { background: var(--ocre); }
  .s-done { background: var(--accent); }
  .empty { margin: 14px 0 6px; font-size: 14px; }
</style>
