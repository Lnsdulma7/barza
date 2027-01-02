<script lang="ts">
  // Coréen · Écritures : tableaux des lettres du hangeul (toucher = écouter) et entraînement « quelle romanisation ? ».
  import { t } from '../../i18n'
  import { CONSONANTES, CONSONANTES_DOUBLES, VOYELLES_COMPOSEES, VOYELLES_SIMPLES, hangeulQuiz, type HangeulQuestion, type Serie } from '../../engine/ecritures-ko'
  import { speakTarget } from '../speech'
  import { affichageKo, reglerAffichageKo } from '../affichage-ko.svelte'

  let serie = $state<Serie>('lettres')
  let quiz = $state<HangeulQuestion[] | null>(null)
  let i = $state(0)
  let score = $state(0)
  let choisi = $state<string | null>(null)

  const rows: { titre: () => string; cells: readonly (readonly [string, string])[] }[] = [
    { titre: () => t('ecritures.consonnes'), cells: CONSONANTES },
    { titre: () => t('ecritures.consonnesDoubles'), cells: CONSONANTES_DOUBLES },
    { titre: () => t('ecritures.voyellesSimples'), cells: VOYELLES_SIMPLES },
    { titre: () => t('ecritures.voyellesComposees'), cells: VOYELLES_COMPOSEES },
  ]

  function start() {
    quiz = hangeulQuiz(serie, 10)
    i = 0
    score = 0
    choisi = null
  }
  function pick(c: string) {
    if (!quiz || choisi) return
    choisi = c
    if (c === quiz[i].answer) score += 1
    void speakTarget(quiz[i].signe)
  }
  function next() {
    choisi = null
    i += 1
  }
  const fini = $derived(!!quiz && i >= quiz.length)
</script>

<section>
  <header class="top">
    <h1>{t('ecritures.titre')}</h1>
    <p class="muted">{t('ecritures.hangeulSous')}</p>
  </header>

  {#if !quiz}
    <label class="opt"><input type="checkbox" checked={affichageKo.romanisation} onchange={(e) => reglerAffichageKo(e.currentTarget.checked)} /> {t('ecritures.romanisationAide')}</label>
    {#each rows as r}
      <h2>{r.titre()}</h2>
      <div class="grid">
        {#each r.cells as [k, ro]}
          <button class="cell" onclick={() => speakTarget(k)} aria-label={ro}>
            <span class="jp" lang="ko">{k}</span>
            {#if affichageKo.romanisation}<span class="ro">{ro}</span>{/if}
          </button>
        {/each}
      </div>
    {/each}
    <div class="seg" role="tablist">
      {#each ['lettres', 'syllabes'] as const as s}
        <button role="tab" aria-selected={serie === s} class:on={serie === s} onclick={() => (serie = s)}>{t(`ecritures.${s}`)}</button>
      {/each}
    </div>
    <p class="muted small">{t(serie === 'lettres' ? 'ecritures.lettresSous' : 'ecritures.syllabesSous')}</p>
    <button class="btn block go" onclick={start}>{t('ecritures.entrainer')}</button>
  {:else if fini}
    <div class="card centre">
      <h2>{t('ecritures.fin')}</h2>
      <p class="big">{t('ecritures.score', { n: score, total: quiz.length })}</p>
      <button class="btn block" onclick={start}>{t('ecritures.rejouer')}</button>
      <button class="btn secondary block" onclick={() => (quiz = null)}>{t('ecritures.retour')}</button>
    </div>
  {:else}
    <div class="card centre">
      <p class="muted">{i + 1} / {quiz.length} · {t('ecritures.question')}</p>
      <p class="jp huge" lang="ko">{quiz[i].signe}</p>
      <div class="reponses">
        {#each quiz[i].choices as c}
          <button class="btn secondary" class:ok={choisi && c === quiz[i].answer} class:ko={choisi === c && c !== quiz[i].answer} disabled={!!choisi} onclick={() => pick(c)}>{c}</button>
        {/each}
      </div>
      {#if choisi}
        <p aria-live="polite">{choisi === quiz[i].answer ? t('ecritures.juste') : t('ecritures.faux', { bonne: quiz[i].answer })}</p>
        <button class="btn block" onclick={next}>{t('ecritures.suivant')}</button>
      {/if}
    </div>
  {/if}
</section>

<style>
  section { padding: 16px 16px calc(var(--tabbar-h) + 24px); display: flex; flex-direction: column; gap: 12px; }
  h1 { margin: 0; font-family: var(--font-title); font-size: 1.75rem; }
  h2 { margin: 8px 0 0; font-size: 15px; color: var(--ocre); }
  .muted { color: var(--text-2); margin: 0; }
  .small { font-size: 14px; }
  .seg { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .seg button { min-height: 48px; padding: 8px; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-s); color: var(--text); font: inherit; cursor: pointer; }
  .seg button.on { background: var(--sel-bg); border-color: var(--ocre); }
  .jp { font-size: 22px; font-weight: 700; }
  .opt { display: flex; gap: 8px; align-items: center; min-height: 44px; }
  .grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
  .cell { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 64px; padding: 6px; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-s); color: var(--text); font: inherit; cursor: pointer; }
  .cell:active { background: var(--sel-bg); }
  .ro { font-size: 12px; color: var(--nouvelle); }
  .go { margin-top: 12px; }
  .centre { text-align: center; display: flex; flex-direction: column; gap: 12px; padding: 18px; }
  .huge { font-size: 96px; line-height: 1.1; margin: 0; }
  .big { font-size: 28px; font-weight: 700; margin: 0; }
  .reponses { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .reponses .btn { min-height: 56px; font-size: 20px; }
  .reponses .ok { background: var(--juste-bg); color: var(--juste-tx); border-color: var(--juste-btn); }
  .reponses .ko { background: var(--faux-bg); color: var(--faux-tx); border-color: var(--faux-btn); }
</style>
