<script lang="ts">
  // « Ma progression » (maquette validée le 2026-12-28, remplace M1 · Statistiques) : mots maîtrisés,
  // points à renforcer, jours actifs, temps de pratique et mémoire. Aucun calcul n'écrit dans la base.
  import { liveQuery } from 'dexie'
  import { examLive } from '../../db/examen-data'
  import { loadProgressContext } from '../../db/progress-data'
  import { daysLeft, examPhase, lessonOrder } from '../../engine/examen'
  import { groupErrors, longPauseCounts, pct, periodStart, retentionCounts, type Period } from '../../engine/progress'
  import { activityStamps, lastDays, masteredByMonth, masteredSince, memoryStates, practice } from '../../engine/progression'
  import { dayKey } from '../../engine/xp'
  import { t } from '../../i18n'
  import { localeOf, periodOptions } from '../../i18n/helpers'
  import Cigogne from '../Cigogne.svelte'
  import InfoSheet from '../progress/InfoSheet.svelte'
  import Segmented from '../progress/Segmented.svelte'
  import SubHead from '../progress/SubHead.svelte'
  import { train } from '../progress/train'
  import { go } from '../router.svelte'

  const ctx = liveQuery(() => loadProgressContext())
  const exam = examLive()
  let period = $state<Period>('7j')
  let info = $state<'retention' | 'etats' | null>(null)

  let view = $derived.by(() => {
    const c = $ctx
    if (!c) return null
    const now = new Date()
    const start = periodStart(period, now)
    const states = memoryStates(c.cards, c.liveItems, now)
    const total = states.nouvelles + states.enCours + states.maitrisees
    const ret = retentionCounts(c.log, start)
    const long = longPauseCounts(c.log, start)
    // La période d'avant, de même longueur, pour comparer la mémoire.
    let before: number | undefined
    if (start) {
      const prev = new Date(start)
      prev.setDate(prev.getDate() - (period === '7j' ? 7 : 30))
      const r = retentionCounts(c.log.filter((l) => l.reviewedAt < start), prev)
      before = r.reviewed ? r.recalled / r.reviewed : undefined
    }
    const stamps = activityStamps(c.log, c.attempts)
    const done = practice(stamps, start)
    const own = c.log.filter((l) => c.liveItems.has(l.cardId.split('#')[0]))
    const first = own.length ? new Date(Math.min(...own.map((l) => l.reviewedAt.getTime()))) : now
    return {
      states, total, ret, long, before, done, first,
      // Le total est la somme des lignes affichées, arrondies à la minute.
      minutes: done.parts.reduce((n, p) => n + Math.round(p.seconds / 60), 0),
      retention: ret.reviewed ? ret.recalled / ret.reviewed : undefined,
      gained: start ? masteredSince(c.cards, c.log, c.liveItems, start) : 0,
      months: period === 'tout' ? masteredByMonth(c.cards, c.log, c.liveItems, now) : [],
      days: period === 'tout' ? [] : lastDays(now, period === '7j' ? 7 : 30),
      weak: groupErrors(c.attempts, c.items, start, c.verbs, c.grammar).slice(0, 3),
    }
  })

  let control = $derived.by(() => {
    const e = $exam
    const today = dayKey(new Date())
    if (!e?.state || examPhase(e.state, today) !== 'actif') return null
    const names = e.state.subjects.map((id) => e.subjects.find((s) => s.id === id)?.title ?? id)
    const subjects = e.subjects.filter((s) => e.state!.subjects.includes(s.id))
    const notions = lessonOrder(subjects, e.state.level, e.state.levels).length
    return { title: names.join(' + '), days: daysLeft(e.state.date, today), notions }
  })

  let periods = $derived(periodOptions())
  const share = (n: number, total: number) => (total ? (n / total) * 100 : 0)
  const month = (d: Date, long = false) => d.toLocaleDateString(localeOf(), { month: long ? 'long' : 'short' })
  const initial = (d: Date) => d.toLocaleDateString(localeOf(), { weekday: 'narrow' })
  function duration(seconds: number) {
    const min = Math.round(seconds / 60)
    return min < 60 ? t('stats.minutes', { n: min }) : t('stats.heures', { h: Math.floor(min / 60), m: String(min % 60).padStart(2, '0') })
  }
  let hero = $derived.by(() => {
    const v = view
    if (!v) return ''
    if (v.gained) return t('stats.gagnes', { n: v.gained })
    const n = v.states.maitrisees
    if (!n) return t('stats.aucun')
    return period === 'tout' ? t('stats.acquisDepuis', { n, mois: month(v.first, true) }) : t('stats.acquis', { n })
  })
</script>

{#snippet infoIcon()}
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>
{/snippet}

<section>
  <SubHead title={t('stats.titre')} />
  <Segmented options={periods} bind:value={period} label={t('stats.periode')} />

  {#if view}
    <div class="hero">
      <h2>{hero}</h2>
      <Cigogne humeur="fiere" taille={96} />
    </div>

    <button class="card block tap" onclick={() => (info = 'etats')} aria-haspopup="dialog">
      <span class="split" role="img" aria-label={t('stats.etatsAria', { nouvelles: view.states.nouvelles, enCours: view.states.enCours, maitrisees: view.states.maitrisees })}>
        <span style:width="{share(view.states.maitrisees, view.total)}%" class="s-done"></span>
        <span style:width="{share(view.states.enCours, view.total)}%" class="s-mid"></span>
      </span>
      <span class="three">
        <span><b>{view.states.maitrisees}</b><small><i class="dot s-done"></i>{t('stats.maitrises')}</small></span>
        <span><b>{view.states.enCours}</b><small><i class="dot s-mid"></i>{t('stats.enCours')}</small></span>
        <span><b>{view.states.nouvelles}</b><small><i class="dot s-new"></i>{t('stats.aDecouvrir')}</small></span>
      </span>
      <span class="t-head"><span class="muted small12">{t('stats.surMots', { n: view.total })}</span>{@render infoIcon()}</span>
    </button>

    {#if control}
      <button class="card block tap control" onclick={() => go('accueil')}>
        <span class="over">{control.days === 0 ? t('stats.controleAujourdhui') : t('stats.controleJours', { n: control.days })}</span>
        <b class="subject">{control.title}</b>
        <span class="small12">{t('stats.notions', { n: control.notions })}</span>
      </button>
    {/if}

    {#if view.weak.length}
      <h2 class="title">{t('stats.renforcer')}</h2>
      <div class="card list">
        {#each view.weak as g (g.id)}
          <button class="line" onclick={() => train(g)}>
            <span><b>{g.label}</b><small>{t('stats.erreurs', { n: g.count })}</small></span>
            <span aria-hidden="true">›</span>
          </button>
        {/each}
      </div>
    {/if}

    <h2 class="title">{period === '7j' ? t('stats.semaine') : period === '30j' ? t('stats.mois') : t('stats.parMois')}</h2>
    <div class="card block">
      {#if period === 'tout'}
        {#if view.months.length}
          {@const max = Math.max(1, ...view.months.map((m) => m.count))}
          <div class="months">
            {#each view.months as m (m.month.getTime())}
              <div><b>{m.count}</b><i style:height="{(m.count / max) * 90}px"></i><span>{month(m.month)}</span></div>
            {/each}
          </div>
        {/if}
      {:else}
        <div class="days" class:many={period === '30j'} role="img" aria-label={t('stats.joursAria', { actifs: view.done.days.size, total: view.days.length })}>
          {#each view.days as d (d.getTime())}
            {@const on = view.done.days.has(dayKey(d))}
            <div><i class:on>{on ? '✓' : ''}</i>{#if period === '7j'}<span>{initial(d)}</span>{/if}</div>
          {/each}
        </div>
      {/if}
      <span class="facts">
        <span><b>{view.done.days.size}</b> {t('stats.joursActifs', { n: view.done.days.size })}</span>
        <span><b>{view.done.sessions}</b> {t('stats.sessions', { n: view.done.sessions })}</span>
      </span>
    </div>

    <h2 class="title">{t('stats.temps')}</h2>
    <div class="card block">
      {#if view.done.parts.length}
        <p class="sentence"><b class="big">{duration(view.minutes * 60)}</b> {t('stats.dePratique')}</p>
        <div class="parts">
          {#each view.done.parts as p (p.activity)}
            <span>{t(`stats.activite.${p.activity}`)}</span>
            <span class="track"><i style:width="{share(p.seconds, view.done.parts[0].seconds)}%"></i></span>
            <b>{duration(p.seconds)}</b>
          {/each}
        </div>
      {:else}
        <p class="sentence muted">{t('stats.tempsVide')}</p>
      {/if}
    </div>

    <h2 class="title">{t('stats.memoire')}</h2>
    <button class="card block tap" onclick={() => (info = 'retention')} aria-haspopup="dialog">
      <span class="t-head">
        {#if view.retention !== undefined}
          <span class="sentence"><b class="big">{pct(view.retention)}</b> {t('stats.retenus')}</span>
        {:else}
          <span class="muted">{t('stats.memoireVide')}</span>
        {/if}
        {@render infoIcon()}
      </span>
      {#if view.long.reviewed}
        <span class="sentence"><b class="long">{pct(view.long.recalled / view.long.reviewed)}</b> {t('stats.retenusLong', { n: view.long.reviewed })}</span>
      {:else if view.ret.reviewed}
        <span class="muted small12">{t('stats.retenusLongVide')}</span>
      {/if}
      {#if period === 'tout'}
        <span class="muted small12">{t('stats.debuts')}</span>
      {:else if view.before !== undefined}
        <span class="muted small12">{t(period === '7j' ? 'stats.avant7' : 'stats.avant30', { pct: pct(view.before) })}</span>
      {/if}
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
  section { display: grid; gap: 12px; }
  .hero { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .hero h2 { margin: 0; font-size: 24px; }
  .title { margin: 10px 0 0; font-size: 17px; }
  .tap { text-align: left; color: var(--text); font: inherit; cursor: pointer; width: 100%; }
  .block { display: flex; flex-direction: column; gap: 10px; padding: 14px; }
  .t-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; width: 100%; }
  .t-head :global(svg) { flex: none; }
  .small12 { font-size: 12px; }
  .split { display: flex; height: 14px; border-radius: 999px; overflow: hidden; background: var(--surface-2); }
  .three { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .three > span { display: flex; flex-direction: column; }
  .three b { font-family: var(--font-title); font-size: 22px; }
  .three small { display: flex; align-items: center; gap: 5px; font-size: 12px; color: var(--text-2); }
  .dot { width: 9px; height: 9px; border-radius: 3px; flex: none; }
  .s-new { background: var(--surface-2); border: 1px solid var(--text-2); box-sizing: border-box; }
  .s-mid { background: var(--ocre); }
  .s-done { background: #3f8d57; }
  .control { background: var(--exam); color: var(--exam-on); border-color: var(--exam); }
  .over { font-size: 12px; font-weight: 700; }
  .subject { font-family: var(--font-title); font-size: 19px; }
  .list { padding: 0 14px; }
  .line {
    display: flex; justify-content: space-between; align-items: center; gap: 10px; width: 100%; min-height: 56px;
    padding: 8px 0; background: none; border: 0; color: var(--text); font: inherit; text-align: left; cursor: pointer;
  }
  .line + .line { border-top: 1px solid var(--surface-2); }
  .line > span:first-child { display: flex; flex-direction: column; }
  .line small { font-size: 12px; color: var(--text-2); }
  .days { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; justify-items: center; }
  .days.many { grid-template-columns: repeat(10, 1fr); }
  .days div { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 12px; color: var(--text-2); width: 100%; }
  .days i {
    width: 100%; max-width: 36px; aspect-ratio: 1; border-radius: 999px; background: var(--line);
    display: grid; place-items: center; font-style: normal; font-weight: 700; color: #fff;
  }
  .days i.on { background: #3f8d57; }
  .many i { font-size: 11px; }
  .months { display: flex; justify-content: center; align-items: flex-end; gap: 8px; }
  .months div { flex: 1; min-width: 0; max-width: 64px; display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 12px; color: var(--text-2); }
  .months i { width: 100%; min-height: 2px; border-radius: 4px 4px 0 0; background: #3f8d57; }
  .facts { display: flex; flex-wrap: wrap; gap: 4px 18px; font-size: 14px; color: var(--text-2); }
  .facts b { color: var(--text); }
  .sentence { margin: 0; }
  .big { font-family: var(--font-title); font-size: 26px; }
  .long { font-family: var(--font-title); font-size: 20px; color: var(--juste-tx); }
  .parts { display: grid; grid-template-columns: auto 1fr auto; gap: 8px 10px; align-items: center; font-size: 14px; }
  .parts b { text-align: right; white-space: nowrap; }
  .track { height: 10px; border-radius: 999px; background: var(--surface-2); overflow: hidden; }
  .track i { display: block; height: 100%; background: var(--ocre); }
</style>
