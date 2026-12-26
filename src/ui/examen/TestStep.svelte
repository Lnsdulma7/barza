<script lang="ts">
  // « Je ne sais pas » : 5 questions à choix, sans note, qui fixent le niveau de départ.
  import { onMount } from 'svelte'
  import { t } from '../../i18n'
  import { getTargetLang } from '../../engine/langs'
  import { levelFromScore, levelTest, nextLevelIndex, type Subject } from '../../engine/examen'
  import { gradeGram, toQuestion, type GramQuestion, type GrammarIndex } from '../../engine/grammar'
  import { seededRng } from '../../engine/quiz'
  import { replace } from '../router.svelte'
  import { setSubjectLevel } from './draft.svelte'

  let { subjects, index, idx }: { subjects: Subject[]; index: number; idx: GrammarIndex } = $props()
  let subject = $derived(subjects[index] ?? subjects[0])
  let questions = $state<GramQuestion[]>([])
  let n = $state(0)
  let good = 0
  let picked = $state<string | undefined>(undefined)
  let q = $derived(questions[n])

  onMount(() => {
    const rng = seededRng(Date.now())
    questions = levelTest(subject, idx, rng).map((e, i) => toQuestion(e, rng, i)).filter((x): x is GramQuestion => !!x)
    if (!questions.length) replace('accueil', 'examen/date')
  })

  function validate() {
    if (!q || picked === undefined) return
    if (gradeGram(q, picked) !== 'faux') good++
    picked = undefined
    if (n + 1 < questions.length) n++
    else {
      setSubjectLevel(subject.id, levelFromScore(good, questions.length, subject.levels.length), index === 0)
      const i = nextLevelIndex(subjects, index + 1)
      replace('accueil', i >= 0 ? `examen/niveau/${i}` : 'examen/date')
    }
  }
</script>

<h1>{subject.title}</h1>
<p class="muted">{t('examen.test.sous')}</p>
{#if q}
  <span class="muted small">{t('examen.test.question', { n: n + 1, total: questions.length })}</span>
  <span class="small">{q.instruction}</span>
  <p class="prompt" lang={q.cloze ? getTargetLang() : undefined}>{q.cloze ? `${q.cloze.before}…${q.cloze.after}` : q.prompt}</p>
  <div class="list" role="radiogroup" aria-label={t('quiz.propositions')}>
    {#each q.choices ?? [] as c}
      <button class="opt" role="radio" aria-checked={picked === c} lang={getTargetLang()} onclick={() => (picked = c)}>{c}</button>
    {/each}
  </div>
{/if}
<div class="grow"></div>
<button class="exam-cta" disabled={picked === undefined} onclick={validate}>{t('examen.test.valider')}</button>

<style>
  .small { font-size: 14px; }
  .prompt { font-size: 22px; font-weight: 700; text-align: center; margin: 8px 0; }
  .list { display: flex; flex-direction: column; gap: 10px; }
  .grow { flex: 1; }
</style>
