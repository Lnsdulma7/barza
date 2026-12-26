<script lang="ts">
  // « Pour quand ? » : une ou deux semaines, ou le calendrier (jamais dans le passé).
  import { t } from '../../i18n'
  import { localeOf } from '../../i18n/helpers'
  import { saveExam } from '../../db/examen-data'
  import type { ExamState } from '../../engine/examen'
  import { dayKey } from '../../engine/xp'
  import { replace } from '../router.svelte'
  import { draft, resetDraft } from './draft.svelte'

  let { previous }: { previous?: ExamState } = $props()

  const today = dayKey(new Date())
  const inDays = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return dayKey(d) }
  const label = (k: string) => new Date(`${k}T12:00`).toLocaleDateString(localeOf(), { weekday: 'long', day: 'numeric', month: 'long' })
  const QUICK = [{ key: 'semaine', date: inDays(7) }, { key: 'deux', date: inDays(14) }] as const
  let custom = $state(!!draft.date && !QUICK.some((q) => q.date === draft.date))
  let valid = $derived(draft.date >= today)
  let busy = $state(false)
  let error = $state(false)

  async function start() {
    if (!valid || busy) return
    busy = true
    error = false
    // Changer la date, ajouter ou retirer un sujet garde l'avancement ; un tout autre sujet repart de zéro.
    const same = previous && previous.subjects.some((id) => draft.subjects.includes(id))
    try {
      await saveExam({
        subjects: [...draft.subjects], level: draft.level, levels: Object.fromEntries(Object.entries($state.snapshot(draft.levels)).filter(([id]) => draft.subjects.includes(id))), date: draft.date,
        started: same ? previous.started : today, sessions: same ? previous.sessions : 0, day: same ? $state.snapshot(previous.day) : undefined,
      })
      resetDraft()
      replace('accueil')
    } catch {
      error = true
      busy = false
    }
  }
</script>

<h1>{t('examen.date.titre')}</h1>
<p class="muted">{t('examen.date.sous')}</p>
<div class="list" role="radiogroup" aria-label={t('examen.date.titre')}>
  {#each QUICK as q}
    <button class="opt" role="radio" aria-checked={!custom && draft.date === q.date} onclick={() => { custom = false; draft.date = q.date }}>
      <b>{t(`examen.date.${q.key}`)}</b><small>{label(q.date)}</small>
    </button>
  {/each}
  <label class="opt" class:sel={custom}>
    <b>{t('examen.date.choisir')}</b>
    <input type="date" min={today} value={custom ? draft.date : ''} oninput={(e) => { custom = true; draft.date = e.currentTarget.value }} />
  </label>
</div>
<p class="muted small">{t('examen.date.pause')}</p>
{#if error}<p role="alert">{t('examen.date.erreur')}</p>{/if}
<div class="grow"></div>
<button class="exam-cta" disabled={!valid || busy} onclick={start}>{error ? t('examen.date.reessayer') : t('examen.date.parti')}</button>

<style>
  .list { display: flex; flex-direction: column; gap: 10px; }
  .sel { border-color: var(--exam) !important; }
  input { min-height: 48px; border: 0; background: var(--surface-2); color: var(--text); border-radius: 12px; padding: 0 12px; font: inherit; font-size: 16px; }
  .small { font-size: 14px; }
  .grow { flex: 1; }
</style>
