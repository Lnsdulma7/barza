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
  import Cigogne from '../Cigogne.svelte'
  import PixIco from '../progress/PixIco.svelte'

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

  // Le graphique ne s'affiche que s'il y a des révisions à venir (sinon une rangée de zéros).
  let upcoming = $derived(view ? view.days.slice(1).reduce((a, b) => a + b, 0) : 0)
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
      <Cigogne humeur="endormie" taille={96} />
      <h2>Aucune carte pour l'instant</h2>
      <p class="muted">Le premier pack de vocabulaire (« Famille et quotidien ») arrive avec la prochaine mise à jour.</p>
    </div>
  {:else if view}
    <!-- Audit UX/UI 2026-12-16 : l'action d'abord. Un grand bouton principal, les chiffres en une ligne dessous. -->
    {#if todo > 0}
      <div class="hero">
        <button class="btn block go" onclick={() => go('reviser', 'session')}>Réviser · {plural(todo, 'carte')}</button>
        <p class="summary muted">
          {view.stats.due} à revoir, {plural(view.stats.newToday, 'nouvelle')}{#if view.stats.newTodayProduction} (dont {view.stats.newTodayProduction} FR → RO){/if},
          {view.stats.leeches} point{view.stats.leeches > 1 ? 's' : ''} faible{view.stats.leeches > 1 ? 's' : ''}
        </p>
      </div>
    {:else}
      <div class="empty">
        <Cigogne humeur="endormie" taille={96} />
        <h2>Tout est à jour</h2>
        <p class="muted">
          Aucune carte à revoir aujourd'hui.
          {#if view.tomorrow}Les prochaines reviennent demain ({plural(view.tomorrow, 'carte')}).{/if}
        </p>
      </div>
    {/if}
    <button class="btn secondary block" onclick={() => (quizOpen = true)}>Quiz · types et thèmes mélangés</button>

    {#if dueLessons.length}
      <a class="card lessons" href="#/apprendre/grammaire/rappel/{encodeURIComponent(dueLessons[0].id)}">
        <span class="gi"><PixIco name="livre" size={22} /></span>
        <span class="grow"><span class="t">{plural(dueLessons.length, 'leçon')} à revoir</span>
          <span class="small muted">{dueLessons[0].title} · 3 exercices</span></span>
        {@render chevron()}
      </a>
    {/if}

    {#if upcoming > 0}
      <a class="card forecast" href="#/reviser/calendrier">
        <span class="f-head"><span class="t">7 prochains jours</span><span class="cal-link">Calendrier {@render chevron()}</span></span>
        <div class="chart" role="img"
          aria-label="Prévision des révisions : {view.days[0]} aujourd'hui, puis {view.days.slice(1).join(', ')}">
          {#each view.days as n, i}
            <div class="col">
              <span class="small muted">{n || ''}</span>
              <div class="bar" class:today={i === 0} style:height="{Math.max(4, (n / view.max) * 72)}px"></div>
              <span class="small" class:muted={i > 0} class:bold={i === 0}>{view.labels[i]}</span>
            </div>
          {/each}
        </div>
      </a>
    {/if}

    <nav class="card list" aria-label="Mes cartes">
      <a href="#/reviser/points-faibles" class="row">
        <span class="gi"><PixIco name="faible" size={22} /></span>
        <span class="grow"><span class="t">Points faibles</span>
          <span class="small muted">{view.stats.leeches ? `${plural(view.stats.leeches, 'carte')} à reformuler ou suspendre` : 'Aucune pour l’instant'}</span></span>
        {@render chevron()}
      </a>
      <a href="#/reviser/cartes" class="row" onclick={() => (listView.from = 'reviser')}>
        <span class="gi"><PixIco name="cartes" size={22} /></span>
        <span class="grow"><span class="t">Mes cartes</span><span class="small muted">Rechercher, filtrer par niveau, thème, pack, état</span></span>
        {@render chevron()}
      </a>
      {#if upcoming === 0}
        <a href="#/reviser/calendrier" class="row">
          <span class="gi"><PixIco name="cal" size={22} /></span>
          <span class="grow"><span class="t">Calendrier</span><span class="small muted">Ta série et les révisions à venir</span></span>
          {@render chevron()}
        </a>
      {/if}
    </nav>
  {/if}
</section>

{#if quizOpen && view}
  <QuizSheet themes={view.themes} hasWeak={view.stats.leeches > 0} onclose={() => (quizOpen = false)} />
{/if}

{#snippet chevron()}
  <svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
{/snippet}

<style>
  section { display: grid; gap: 14px; }
  header { display: grid; gap: 2px; }
  header h1 { margin: 0; font-size: 28px; font-weight: 700; }
  .small { font-size: 12px; }
  .bold { font-weight: 700; }
  .hero { display: grid; gap: 8px; margin-top: 4px; }
  .go { min-height: 64px; font-size: 19px; }
  .summary { margin: 0; text-align: center; font-size: 14px; }
  .forecast { display: block; color: inherit; text-decoration: none; }
  .f-head { display: flex; justify-content: space-between; align-items: center; }
  .cal-link { display: flex; align-items: center; gap: 2px; color: var(--text-2); font-size: 13px; font-weight: 600; }
  .chart { display: flex; align-items: flex-end; gap: 8px; height: 112px; margin-top: 10px; }
  .col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .bar { width: 100%; background: var(--surface-2); border-radius: 4px 4px 0 0; }
  .bar.today { background: var(--accent); }
  .list { padding: 4px 0; display: grid; }
  .list > * + * { box-shadow: inset 0 1px 0 var(--line); }
  .row, .lessons { display: flex; align-items: center; gap: 14px; padding: 8px 16px; min-height: 64px; color: var(--text); text-decoration: none; }
  .gi { width: 40px; height: 40px; flex: none; border-radius: 10px; background: var(--surface-2); display: grid; place-items: center; }
  .grow { flex: 1; display: flex; flex-direction: column; gap: 1px; }
  .t { font-size: 16px; font-weight: 700; }
  .grow .small { font-size: 13px; }
  .chev { flex: none; color: var(--text-2); }
  .empty { display: grid; justify-items: center; text-align: center; gap: 6px; padding: 8px 24px 4px; }
  .empty h2 { margin: 0; font-size: 22px; }
  .empty p { margin: 0; }
</style>
