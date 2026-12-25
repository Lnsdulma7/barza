<script lang="ts">
  // K1 · Calendrier de série (maquettes K1-calendrier et K1-fete, lot 13). S'ouvre depuis la flamme de
  // l'accueil, la carte « 7 prochains jours » de Réviser et la case Série du Profil.
  // Jours passés : série validée (moitié de l’objectif), révisé sous le seuil, gel. Jours à venir : cartes prévues.
  import { getTargetLang } from '../../engine/langs'
  import { t } from '../../i18n'
  import { liveQuery } from 'dexie'
  import SubHead from '../progress/SubHead.svelte'
  import { loadProgressContext } from '../../db/progress-data'
  import { activeDays, activityByDay, leadingBlanks, monthDays, monthStart, plannedByDay, type CalendarDay } from '../../engine/calendar'
  import { occurrencesBetween, type Occurrence } from '../../engine/fetes'
  import { FETES } from '../../db/fetes-data'
  import { dayKey, streakMinXp } from '../../engine/xp'
  import { GIVRE, xpLive } from '../xp/store'
  import { feteIcon, fetesLive } from '../fetes/store'
  import { localeOf } from '../../i18n/helpers'

  let { back = '#/profil' }: { back?: string } = $props()

  const xp = xpLive()
  const progress = liveQuery(() => loadProgressContext())
  const fetes = fetesLive()
  const now = new Date()

  /** Mois affiché, en décalage par rapport au mois courant. */
  let offset = $state(0)
  let selectedKey = $state(dayKey(now))
  const MAX_AHEAD = 12

  let data = $derived.by(() => {
    if (!$xp || !$progress) return null
    const activity = activityByDay($progress.log, $progress.attempts, $xp.days)
    const keys = [...activity.keys()].sort()
    const firstKey = keys[0] ?? dayKey(now)
    const [y, m] = firstKey.split('-').map(Number)
    const minOffset = (y - now.getFullYear()) * 12 + (m - 1 - now.getMonth())
    return {
      activity,
      frozen: new Set($xp.streak.frozenDays),
      planned: plannedByDay($progress.cards, now, $progress.liveItems),
      minOffset: Math.min(0, minOffset),
    }
  })

  let first = $derived(monthStart(now, offset))
  let days = $derived(data ? monthDays(first, now, data.activity, data.frozen, data.planned, (k) => streakMinXp($xp?.goal ?? 400, k), $xp?.validated) : [])
  let events = $derived.by(() => {
    const m = new Map<string, Occurrence[]>()
    if (!$fetes) return m
    const last = new Date(first.getFullYear(), first.getMonth() + 1, 0)
    for (const o of occurrencesBetween(FETES, first, last, $fetes.birthday)) {
      const k = dayKey(o.date)
      m.set(k, [...(m.get(k) ?? []), o])
    }
    return m
  })
  let selected = $derived(days.find((d) => d.key === selectedKey))
  let title = $derived(first.toLocaleDateString(localeOf(), { month: 'long', year: 'numeric' }).replace(/^./, (c) => c.toUpperCase()))

  function move(step: number) {
    offset += step
    const f = monthStart(now, offset)
    // Le mois courant garde aujourd'hui sélectionné ; les autres, leur premier jour.
    selectedKey = offset === 0 ? dayKey(now) : dayKey(f)
  }

  let seuil = $derived($xp?.streakMin ?? 200)
  let STATE_LABEL = $derived({ valide: t('serieCal.etatValide'), actif: t('serieCal.etatActif', { n: seuil }), gel: t('serieCal.etatGel'), vide: '' })
  function cellLabel(d: CalendarDay): string {
    const parts = [d.date.toLocaleDateString(localeOf(), { weekday: 'long', day: 'numeric', month: 'long' })]
    if (d.today) parts.push(t('serieCal.aujourdhui'))
    if (STATE_LABEL[d.state]) parts.push(STATE_LABEL[d.state])
    if (d.planned) parts.push(t('serieCal.prevues', { n: d.planned }))
    for (const o of events.get(d.key) ?? []) parts.push(t('serieCal.fete', { nom: o.fete.ro }))
    return parts.join(', ')
  }
  const longDate = (d: Date) => d.toLocaleDateString(localeOf(), { weekday: 'long', day: 'numeric', month: 'long' })
  const feteOpen = (o: Occurrence) => o.date.getTime() <= new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
</script>

<section class="cal">
  <SubHead title={t('serieCal.titre')} over={t('serieCal.over')} {back} />

  {#if $xp}
    <div class="tiles">
      <div class="tile"><b class="flamme">{t('serieCal.jours', { n: $xp.streak.streak })}</b><span>{t('serieCal.enCours')}</span></div>
      <div class="tile"><b>{t('serieCal.jours', { n: $xp.streak.record })}</b><span>{t('serieCal.record')}</span></div>
      <div class="tile"><b>{activeDays(days)}</b><span>{t('serieCal.actifs', { n: activeDays(days) })}</span></div>
      <div class="tile" data-gel role="button" tabindex="0"><b style:color={GIVRE}>{$xp.streak.freezes + $xp.streak.boughtLeft}</b><span>{t('serieCal.gels', { n: $xp.streak.freezes + $xp.streak.boughtLeft })}</span></div>
    </div>
  {/if}

  <div class="month-nav">
    <button class="arrow" aria-label={t('serieCal.moisPrec')} disabled={!data || offset <= data.minOffset} onclick={() => move(-1)}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
    </button>
    <h2 aria-live="polite">{title}</h2>
    <button class="arrow" aria-label={t('serieCal.moisSuiv')} disabled={offset >= MAX_AHEAD} onclick={() => move(1)}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
    </button>
  </div>

  <div class="grid" role="grid" aria-label={t('serieCal.joursDe', { mois: title })}>
    {#each t('serieCal.initiales').split(' ') as j, i (i)}<span class="dow" aria-hidden="true">{j}</span>{/each}
    {#each Array(leadingBlanks(first)) as _, i (i)}<span></span>{/each}
    {#each days as d (d.key)}
      {@const ev = events.get(d.key) ?? []}
      <button class="day" class:sel={d.key === selectedKey} aria-label={cellLabel(d)} aria-pressed={d.key === selectedKey} onclick={() => (selectedKey = d.key)}>
        <span class="num st-{d.state}" class:today={d.today} class:future={d.future}>{d.date.getDate()}</span>
        <span class="under">
          {#each ev.slice(0, 1) as o (o.key)}<img src={feteIcon(o.fete.icone)} alt="" width="13" height="13" />{/each}
          {#if d.state === 'gel'}
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={GIVRE} stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3 7l18 10M21 7L3 17"/></svg>
          {:else if d.planned}<span class="planned">{d.planned}</span>{/if}
        </span>
      </button>
    {/each}
  </div>

  <div class="legend">
    <span><i class="sw st-valide"></i>{t('serieCal.legValide')}</span>
    <span><i class="sw st-actif"></i>{t('serieCal.legActif', { n: seuil })}</span>
    <span data-gel role="button" tabindex="0"><i class="sw st-gel"></i>{t('serieCal.legGel')}</span>
    <span><span class="planned w14">14</span>{t('serieCal.cartesPrevues')}</span>
    <span><img src={feteIcon('craciun')} alt="" width="14" height="14" />{t('serieCal.legFete')}</span>
  </div>

  <a class="btn secondary block fetes-lien" href="#/profil/fetes">{t('serieCal.calendrierFetes')}</a>

  {#if selected}
    {@const ev = events.get(selected.key) ?? []}
    <div class="card panel" aria-live="polite">
      {#each ev as o (o.key)}
        <div class="fete">
          <img src={feteIcon(o.fete.icone)} alt="" width="40" height="40" />
          <span class="f-t">
            <span class="label">{longDate(selected.date)}</span>
            <b lang={getTargetLang()} class="f-ro">{o.fete.ro}</b>
            <span class="muted s13">{o.fete.fr}{o.fete.ferie ? ` · ${t('serieCal.ferie')}` : ''}{feteOpen(o) ? '' : ` · ${t('serieCal.attendra')}`}</span>
          </span>
          {#if feteOpen(o)}<a class="go" href="#/profil/fete/{o.key}">{$fetes?.done.has(o.key) ? t('serieCal.rejouer') : t('serieCal.ouvrir')}</a>{/if}
        </div>
      {/each}
      {#if !ev.length}<span class="label">{selected.today ? t('serieCal.auj', { date: longDate(selected.date) }) : longDate(selected.date)}</span>{/if}
      {#if !selected.future}
        {@const a = selected.activity}
        <div class="kv"><span class="muted">{t('serieCal.xpGagnee')}</span><b>{t('serieCal.xp', { n: a?.xp ?? 0 })}{STATE_LABEL[selected.state] ? ` · ${STATE_LABEL[selected.state]}` : ''}</b></div>
        <div class="kv"><span class="muted">{t('serieCal.cartesRevisees')}</span><b>{a?.cards ?? 0}</b></div>
        <div class="kv"><span class="muted">{t('serieCal.exercices')}</span><b>{a?.exercises ?? 0}</b></div>
      {/if}
      {#if selected.future || selected.today}
        <div class="kv"><span class="muted">{t('serieCal.cartesPrevues')}</span><b>{selected.planned ? t('serieCal.aRevoir', { n: selected.planned }) : t('serieCal.aucune')}</b></div>
      {/if}
    </div>
  {/if}
</section>

<style>
  .cal { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }
  .tiles { display: flex; gap: 8px; }
  .tile { flex: 1; min-width: 0; background: var(--surface); border: 0; border-radius: 10px; padding: 8px 4px; display: flex; flex-direction: column; align-items: center; gap: 1px; text-align: center; }
  .tile b { font-family: var(--font-title); font-size: 20px; }
  .tile span { font-size: 11px; color: var(--text-2); }
  .flamme { color: var(--flamme); }
  .month-nav { display: flex; align-items: center; gap: 10px; }
  .month-nav h2 { flex: 1; margin: 0; text-align: center; font-family: var(--font-title); font-size: 20px; }
  .arrow { width: 44px; height: 44px; display: grid; place-items: center; background: var(--surface); border: 0; border-radius: 10px; color: var(--text); cursor: pointer; }
  .arrow:disabled { opacity: .35; cursor: default; }
  .grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; }
  .dow { font-size: 11px; font-weight: 600; color: var(--text-3, #8c7c6e); text-align: center; }
  .day { height: 52px; padding: 3px 0 0; background: transparent; border: none; border-radius: 10px; display: flex; flex-direction: column; align-items: center; gap: 2px; color: inherit; font: inherit; cursor: pointer; }
  .day.sel { background: var(--surface-2); }
  .num { width: 30px; height: 30px; border-radius: 10px; display: grid; place-items: center; font-size: 14px; font-weight: 600; color: #6e5f53; box-sizing: border-box; }
  .num.future { color: var(--text-2); }
  .num.today { box-shadow: 0 0 0 2px var(--ocre); color: var(--text); }
  .st-valide { background: var(--accent-btn); color: #fff; }
  .st-actif { border: 0; color: var(--text); }
  .st-gel { background: rgba(143, 203, 234, .18); border: 0; color: #8fcbea; }
  .under { height: 13px; display: flex; align-items: center; gap: 2px; }
  .under img, .legend img, .fete img { image-rendering: pixelated; }
  .planned { font-size: 10px; color: var(--text-3, #8c7c6e); }
  .w14 { width: 14px; text-align: center; }
  .legend { display: flex; flex-wrap: wrap; gap: 8px 14px; font-size: 12px; color: var(--text-2); }
  .legend > span { display: flex; align-items: center; gap: 6px; }
  .sw { width: 14px; height: 14px; border-radius: 4px; box-sizing: border-box; display: inline-block; }
  .panel { display: flex; flex-direction: column; gap: 8px; padding: 12px 14px; }
  .label { font-size: 13px; font-weight: 700; color: var(--text-2); }
  .kv { display: flex; justify-content: space-between; gap: 10px; font-size: 14px; }
  .fete { display: flex; align-items: center; gap: 12px; }
  .f-t { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .f-ro { font-family: var(--font-title); font-size: 18px; }
  .go { padding: 8px 12px; border: 0; border-radius: 10px; font-weight: 600; font-size: 14px; text-decoration: none; }
  .fetes-lien { text-decoration: none; box-sizing: border-box; }
  .s12 { font-size: 12px; }
  .s13 { font-size: 13px; }
</style>
