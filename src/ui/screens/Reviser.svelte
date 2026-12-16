<script lang="ts">
  // R0 · Réviser (et S8 · état vide). Maquettes validées le 2026-12-09.
  import { liveQuery } from 'dexie'
  import { forecast, newStartedToday, queueStats } from '../../engine/queue'
  import { loadReviewContext } from '../../db/review-data'
  import { loadGrammarContext } from '../../db/grammar-data'
  import { go } from '../router.svelte'
  import { themeSlugs } from '../../engine/quiz'
  import QuizSheet from '../QuizSheet.svelte'
  import { listView } from '../cards-filter.svelte'

  let quizOpen = $state(false)

  const ctx = liveQuery(() => loadReviewContext())
  // Leçons de grammaire dont le rappel espacé est dû (une carte FSRS par leçon, validé le 2026-12-09).
  const gram = liveQuery(() => loadGrammarContext())
  let dueLessons = $derived($gram?.dueLessons ?? [])

  const JOURS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']

  let view = $derived.by(() => {
    const c = $ctx
    if (!c) return null
    const now = new Date()
    const stats = queueStats(c.cards, now, {
      newPerDay: c.settings.newPerDay,
      newStartedToday: newStartedToday(c.todayLog, now),
      liveItems: c.liveItems,
    })
    const days = forecast(c.cards, now, 7, c.liveItems)
    const labels = days.map((_, i) => {
      if (i === 0) return 'Auj.'
      const d = new Date(now)
      d.setDate(d.getDate() + i)
      return JOURS[d.getDay()]
    })
    return {
      stats, days, labels, max: Math.max(1, ...days), packCount: c.packCount, tomorrow: days[1],
      themes: themeSlugs(c.items.values()),
    }
  })

  let todo = $derived(view ? view.stats.due + view.stats.newToday : 0)
  const plural = (n: number, w: string) => `${n} ${w}${n > 1 ? 's' : ''}`
</script>

<section>
  <header>
    {#if view}
      <span class="muted small">{plural(view.stats.total, 'carte')} · {plural(view.packCount, 'pack')}</span>
    {/if}
    <h1>Réviser</h1>
  </header>
  <div class="frise" aria-hidden="true"></div>

  {#if view && view.stats.total === 0}
    <div class="empty">
      <h2>Aucune carte pour l'instant</h2>
      <p class="muted">Le premier pack de vocabulaire (« Famille et quotidien ») arrive avec la prochaine mise à jour.</p>
    </div>
  {:else if view}
    <div class="tiles">
      <div class="tile">
        <span class="num accent">{view.stats.due}</span>
        <span class="lbl">À revoir</span>
        <span class="sub">aujourd'hui</span>
      </div>
      <div class="tile">
        <span class="num">{view.stats.newToday}</span>
        <span class="lbl">Nouvelles</span>
        <span class="sub">
          {view.stats.newTodayProduction ? `dont ${view.stats.newTodayProduction} FR → RO` : `${view.stats.newAvailable} en attente`}
        </span>
      </div>
      <div class="tile">
        <span class="num ocre">{view.stats.leeches}</span>
        <span class="lbl">Points faibles</span>
        <span class="sub">ratées en boucle</span>
      </div>
    </div>

    {#if todo === 0}
      <div class="empty">
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/><circle cx="12" cy="12" r="10"/></svg>
        <h2>Aucune carte à revoir</h2>
        <p class="muted">
          Tout est à jour.
          {#if view.tomorrow}Les prochaines reviennent demain ({plural(view.tomorrow, 'carte')}).{/if}
        </p>
      </div>
    {/if}

    <a class="card forecast" href="#/reviser/calendrier">
      <span class="f-head"><span class="kicker">7 prochains jours</span><span class="small cal-link">Calendrier
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></span></span>
      <div class="chart" role="img"
        aria-label="Prévision des révisions : {view.days[0]} aujourd'hui, puis {view.days.slice(1).join(', ')}">
        {#each view.days as n, i}
          <div class="col">
            <span class="small muted">{n}</span>
            <div class="bar" class:today={i === 0} style:height="{Math.max(4, (n / view.max) * 72)}px"></div>
            <span class="small" class:muted={i > 0} class:bold={i === 0}>{view.labels[i]}</span>
          </div>
        {/each}
      </div>
    </a>

    {#if dueLessons.length}
      <a class="card lessons" href="#/apprendre/grammaire/rappel/{encodeURIComponent(dueLessons[0].id)}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6c3-1.5 5.5-1.5 8 0 2.5-1.5 5-1.5 8 0v13c-3-1.5-5.5-1.5-8 0-2.5-1.5-5-1.5-8 0zM12 6v13"/></svg>
        <span class="grow"><span class="t">{plural(dueLessons.length, 'leçon')} à revoir</span>
          <span class="small muted">{dueLessons[0].title} · 3 exercices</span></span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
      </a>
    {/if}

    <div class="card list">
      <a href="#/reviser/points-faibles" class="row">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9L2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>
        <span class="grow"><span class="t">Points faibles</span>
          <span class="small muted">{view.stats.leeches ? `${plural(view.stats.leeches, 'carte')} à reformuler ou suspendre` : 'Aucune pour l’instant'}</span></span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
      </a>
      <div class="sep"></div>
      <a href="#/reviser/cartes" class="row" onclick={() => (listView.from = 'reviser')}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/></svg>
        <span class="grow"><span class="t">Mes cartes</span><span class="small muted">Rechercher, filtrer par niveau, thème, pack, état</span></span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
      </a>
    </div>

    <div class="actions">
      <button class="quiz" onclick={() => (quizOpen = true)}>
        <span class="big">Quiz</span><span class="small muted">types et thèmes mélangés</span>
      </button>
      <button class="go" disabled={todo === 0} onclick={() => go('reviser', 'session')}>
        <span class="big">Réviser</span>
        <span class="small">
          {#if todo === 0}rien pour aujourd'hui
          {:else if view.stats.due && view.stats.newToday}{view.stats.due} à revoir + {plural(view.stats.newToday, 'nouvelle')}
          {:else if view.stats.due}{view.stats.due} à revoir
          {:else}{plural(view.stats.newToday, 'nouvelle')}{/if}
        </span>
      </button>
    </div>
  {/if}
</section>

{#if quizOpen && view}
  <QuizSheet themes={view.themes} hasWeak={view.stats.leeches > 0} onclose={() => (quizOpen = false)} />
{/if}

<style>
  .forecast { display: block; color: inherit; text-decoration: none; }
  .f-head { display: flex; justify-content: space-between; align-items: center; }
  .cal-link { display: flex; align-items: center; gap: 2px; color: var(--text); font-weight: 600; }
  section { display: grid; gap: 16px; }
  header { display: grid; gap: 2px; }
  header h1 { margin: 0; font-size: 28px; font-weight: 700; }
  .small { font-size: 12px; }
  .bold { font-weight: 700; }
  .tiles { display: flex; gap: 10px; }
  .tile { flex: 1; min-width: 0; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-s); padding: 12px; display: flex; flex-direction: column; gap: 2px; }
  .num { font-family: var(--font-title); font-size: 30px; font-weight: 700; line-height: 1.1; }
  .accent { color: var(--accent); }
  .ocre { color: var(--ocre); }
  .lbl { font-size: 13px; font-weight: 600; }
  .sub { font-size: 11px; color: var(--text-2); }
  .kicker { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
  .chart { display: flex; align-items: flex-end; gap: 8px; height: 112px; margin-top: 10px; }
  .col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .bar { width: 100%; background: var(--surface-2); border-radius: 4px 4px 0 0; }
  .bar.today { background: var(--accent); }
  .list { padding: 0; }
  .row { display: flex; align-items: center; gap: 12px; padding: 12px 14px; min-height: 56px; color: var(--text); text-decoration: none; }
  .grow { flex: 1; display: flex; flex-direction: column; gap: 2px; }
  .t { font-size: 15px; font-weight: 600; }
  .sep { height: 1px; background: var(--line); margin: 0 14px; }
  .actions { display: flex; gap: 10px; }
  .quiz { flex: 0 0 34%; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 2px; background: var(--surface); color: var(--text); border: 1px solid var(--line); border-radius: var(--radius); padding: 14px 8px; cursor: pointer; text-align: center; }
  .go { flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; gap: 2px; background: var(--accent-btn); color: #fff; border: 0; border-radius: 16px; padding: 14px 18px; min-height: 64px; box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 4px 0 color-mix(in srgb, var(--accent-btn) 62%, #000); cursor: pointer; text-align: left; }
  .go:active { transform: translateY(3px); box-shadow: inset 0 1px 0 rgba(255,255,255,.12), 0 1px 0 color-mix(in srgb, var(--accent-btn) 62%, #000); }
  .go:disabled { background: var(--surface-2); color: var(--text-2); box-shadow: none; cursor: default; }
  .go .small { font-size: 13px; font-weight: 600; opacity: .9; }
  .big { font-family: var(--font-title); font-size: 20px; font-weight: 700; }
  .empty { display: grid; justify-items: center; text-align: center; gap: 8px; padding: 16px 24px; }
  .empty h2 { margin: 0; font-size: 22px; }
  .empty p { margin: 0; }
  .lessons { display: flex; align-items: center; gap: 12px; padding: 12px 14px; text-decoration: none; color: var(--text); min-height: 56px; }
</style>
