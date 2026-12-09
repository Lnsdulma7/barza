<script lang="ts">
  import { goalXp } from '../../engine/xp'
  // M1 · Statistiques (maquette validée le 2026-12-09). Les barres comptent les cartes révisées par jour,
  // comme l'objectif du jour (décision du 2026-12-09, en attendant l'XP de la phase 4).
  import { liveQuery } from 'dexie'
  import { loadProgressContext } from '../../db/progress-data'
  import {
    cardsByState, goalDays, pct, PERIODS, periodStart, retention, reviewBars, successRate, type Period,
  } from '../../engine/progress'
  import Segmented from '../progress/Segmented.svelte'
  import SubHead from '../progress/SubHead.svelte'

  const ctx = liveQuery(() => loadProgressContext())
  let period = $state<Period>('7j')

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
    return {
      goal,
      bars,
      max,
      total: bars.reduce((n, b) => n + b.count, 0),
      reached: goalDays(bars),
      retention: retention(c.log, start),
      success: successRate(c.attempts, start),
      states,
      totalWords,
    }
  })

  const share = (n: number, total: number) => (total ? (n / total) * 100 : 0)
  const fmt = (d: Date) => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
  const revised = (n: number) => `${n} carte${n > 1 ? 's' : ''} révisée${n > 1 ? 's' : ''}`
</script>

<section>
  <SubHead title="Statistiques" />
  <Segmented options={PERIODS} bind:value={period} label="Période" />

  {#if view}
    <div class="card block">
      <div class="row">
        <span class="label">{period === 'tout' ? 'Cartes révisées par semaine' : 'Cartes révisées par jour'}</span>
        {#if period !== 'tout'}<span class="muted small12">objectif ≈ {view.goal}</span>{/if}
      </div>
      <div
        class="bars" class:dense={view.bars.length > 7}
        role="img"
        aria-label={`Cartes révisées : ${view.bars.map((b) => `${fmt(b.start)} ${b.count}`).join(', ')}`}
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
        <div class="row muted small11"><span>{fmt(view.bars[0].start)}</span><span>{period === 'tout' ? 'cette semaine' : "aujourd'hui"}</span></div>
      {/if}
      <span class="muted small12">
        {#if period === 'tout'}
          {revised(view.total)} au total
        {:else}
          Objectif atteint {view.reached} jour{view.reached > 1 ? 's' : ''} sur {view.bars.length} · {revised(view.total)}
        {/if}
      </span>
    </div>

    <div class="tiles">
      <div class="card tile">
        <span class="label">Rétention</span>
        <span class="big ocre">{pct(view.retention)}</span>
        <span class="muted small12">{view.retention === undefined ? 'pas encore de carte arrivée à échéance' : "cartes retrouvées à l'échéance"}</span>
      </div>
      <div class="card tile">
        <span class="label">Taux de réussite</span>
        <span class="big">{pct(view.success)}</span>
        <span class="muted small12">{view.success === undefined ? 'pas encore de quiz sur la période' : 'quiz et exercices'}</span>
      </div>
    </div>

    <div class="card block">
      <span class="label">Cartes par état</span>
      <div class="split" role="img" aria-label={`${view.states.nouvelles} nouvelles, ${view.states.enCours} en cours, ${view.states.maitrisees} maîtrisées`}>
        <div style:width="{share(view.states.nouvelles, view.totalWords)}%" class="s-new"></div>
        <div style:width="{share(view.states.enCours, view.totalWords)}%" class="s-mid"></div>
        <div style:width="{share(view.states.maitrisees, view.totalWords)}%" class="s-done"></div>
      </div>
      <div class="row muted small12">
        <span>Nouvelles {view.states.nouvelles}</span><span>En cours {view.states.enCours}</span><span>Maîtrisées {view.states.maitrisees}</span>
      </div>
      {#if view.states.suspendues}<span class="muted small12">Suspendues : {view.states.suspendues}</span>{/if}
    </div>
  {/if}
</section>

<style>
  section { display: grid; gap: 14px; }
  .block { display: flex; flex-direction: column; gap: 10px; padding: 14px; }
  .row { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
  .label { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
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
  .s-new { background: var(--surface-2); }
  .s-mid { background: var(--ocre); }
  .s-done { background: var(--accent); }
</style>
