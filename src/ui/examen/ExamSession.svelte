<script lang="ts">
  // Session violette du jour : la notion, les exercices, puis le défi (contrôle blanc la veille).
  import { onMount } from 'svelte'
  import { t } from '../../i18n'
  import { tx, getTargetLang } from '../../engine/langs'
  import { examResults, loadExam, markExamStep, type ExamContext } from '../../db/examen-data'
  import { examPhase, planDay, stepsDone, type DayPlan } from '../../engine/examen'
  import { toQuestion, type GramQuestion } from '../../engine/grammar'
  import { renderMarkdown } from '../../engine/markdown'
  import { seededRng } from '../../engine/quiz'
  import { heartsRefund } from '../../engine/hearts'
  import { dayKey } from '../../engine/xp'
  import { replace } from '../router.svelte'
  import GramSession from '../screens/GramSession.svelte'
  import XpFin from '../xp/XpFin.svelte'
  import CoeursFin from '../coeurs/CoeursFin.svelte'
  import { combineResults, type ExamResult, type ExamRun } from './run'

  type Phase = 'notions' | 'exercices' | 'intro' | 'defi' | 'fin'
  let ctx = $state.raw<ExamContext>()
  let plan = $state.raw<DayPlan>()
  let phase = $state<Phase>('notions')
  let exercises = $state.raw<GramQuestion[]>([])
  let defi = $state.raw<GramQuestion[]>([])
  let results = $state.raw<ExamResult[]>([])
  const rng = seededRng(Date.now())

  let lesson = $derived(plan && ctx?.idx.lessonById.get(plan.lessonId))
  let title = $derived(ctx?.state?.subjects.map((id) => ctx!.subjects.find((s) => s.id === id)?.title ?? id).join(' + ') ?? '')

  onMount(async () => {
    const today = dayKey(new Date())
    const c = await loadExam()
    if (!c.state || examPhase(c.state, today) !== 'actif') return replace('accueil')
    const chosen = c.state.subjects.map((id) => c.subjects.find((s) => s.id === id)).filter((s) => !!s)
    const p = planDay(c.state, chosen, c.idx, await examResults(c.idx), today, rng)
    if (!p) return replace('accueil')
    const build = (ids: string[]) => ids.map((id, i) => toQuestion(c.idx.exercises.get(id)!, rng, i)).filter((q): q is GramQuestion => !!q)
    exercises = build(p.exercises)
    defi = build(p.defi)
    const done = stepsDone(c.state, today)
    // Reprise à la première étape pas encore faite ; tout fait : on peut refaire la session.
    if (done.includes('exercices') && !done.includes('defi')) phase = 'intro'
    else if (done.includes('notions') && !done.includes('exercices')) phase = 'exercices'
    ctx = c
    plan = p
  })

  async function readNotion() {
    await markExamStep('notions')
    phase = 'exercices'
  }

  /** Quitter remplace l'entrée de la session : « retour » ne la rouvre pas. */
  const leave = () => replace('accueil')

  function run(kind: 'exercices' | 'defi'): ExamRun {
    return {
      idx: ctx!.idx, lessonId: plan!.lessonId, title,
      questions: kind === 'defi' ? defi : exercises,
      label: kind === 'exercices' ? t('examen.carte.exercices') : plan!.mock ? t('examen.carte.blanc') : t('examen.carte.defi'),
      retry: kind === 'exercices',
      onDone: (r) => {
        results = [...results, r]
        void markExamStep(kind)
        phase = kind === 'exercices' ? 'intro' : 'fin'
      },
      onQuit: leave,
    }
  }
  let last = $derived(results.at(-1))
  let all = $derived(results.length ? combineResults(results) : undefined)
</script>

{#if ctx && plan && lesson}
  {#if phase === 'exercices'}
    <GramSession exam={run('exercices')} />
  {:else if phase === 'defi'}
    <GramSession exam={run('defi')} />
  {:else if phase === 'notions'}
    <section class="page">
      <div class="top"><span class="sur">{t('examen.session.notions')} · {title}</span><button class="x" aria-label={t('examen.fermer')} onclick={leave}>×</button></div>
      <h1>{tx(lesson.title)}</h1>
      {#if lesson.idea}<div class="card md">{@html renderMarkdown(tx(lesson.idea))}</div>{/if}
      <div class="md">{@html renderMarkdown(tx(lesson.body))}</div>
      {#if lesson.examples?.length}
        <h2>{t('examen.session.exemples')}</h2>
        {#each lesson.examples as ex}<div class="card ex"><b lang={getTargetLang()}>{ex.text}</b><span class="muted">{ex.fr}</span></div>{/each}
      {/if}
      {#if lesson.pitfall}<div class="card md"><b>{t('examen.session.piege')}</b>{@html renderMarkdown(tx(lesson.pitfall))}</div>{/if}
      <div class="pied"><button class="cta" onclick={readNotion}>{t('examen.session.auxExercices')}</button></div>
    </section>
  {:else if phase === 'intro'}
    <section class="page center">
      <div class="hero">
        <h1>{plan.mock ? t('examen.session.blancTitre') : t('examen.session.defiTitre')}</h1>
        <p>{plan.mock ? t('examen.session.blancSous', { n: defi.length }) : t('examen.session.defiSous', { n: defi.length })}</p>
      </div>
      <div class="grow"></div>
      <button class="cta" onclick={() => (phase = 'defi')}>{t('examen.session.relever')}</button>
      <button class="btn secondary block" onclick={leave}>{t('examen.session.accueil')}</button>
    </section>
  {:else if last}
    <section class="page center">
      <div class="hero">
        <h1>{t('examen.session.fin')}</h1>
        <p>{plan.mock ? t('examen.session.scoreBlanc', { n: last.firstTry, total: last.total }) : t('examen.session.score', { n: last.firstTry, total: last.total })}</p>
      </div>
      {#if all}
        <XpFin since={all.since} cap={all.cap} />
        <CoeursFin lost={all.lost} refund={heartsRefund(all.firstTry, all.total, all.lost)} key="exam:{all.since.getTime()}" />
      {/if}
      <div class="grow"></div>
      <button class="cta" onclick={leave}>{t('examen.session.accueil')}</button>
    </section>
  {/if}
{/if}

<style>
  .page { display: flex; flex-direction: column; gap: 14px; min-height: calc(100dvh - 40px); }
  .top { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .sur { font-size: 12px; font-weight: 800; letter-spacing: .05em; text-transform: uppercase; color: var(--text-2); }
  .x { width: 48px; height: 48px; flex: none; border: 0; background: none; color: var(--text); font-size: 28px; cursor: pointer; }
  h2 { margin: 6px 0 0; font-size: 17px; }
  .md { line-height: 1.55; min-width: 0; overflow-x: auto; }
  .md :global(td), .md :global(th) { overflow-wrap: break-word; word-break: normal; }
  .ex { display: flex; flex-direction: column; gap: 2px; }
  .hero { padding: 24px 18px; border-radius: 26px; background: var(--exam); color: var(--exam-on); text-align: center; }
  .hero h1, .hero p { margin: 0; }
  .grow { flex: 1; }
  .pied { position: sticky; bottom: calc(-1 * var(--focus-pb, 0px)); margin: auto -16px calc(-1 * var(--focus-pb, 0px)); padding: 10px 16px var(--focus-pb, 16px); background: var(--bg); display: flex; flex-direction: column; }
  .cta { flex: none; min-height: 58px; border: 0; border-radius: 999px; background: var(--exam); color: var(--exam-on); font: inherit; font-size: 18px; font-weight: 800; cursor: pointer; box-shadow: 0 4px 0 var(--exam-ombre); }
</style>
