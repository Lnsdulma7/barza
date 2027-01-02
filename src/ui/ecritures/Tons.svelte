<script lang="ts">
  // Chinois · Écritures : les quatre tons, les sons du pinyin (toucher = écouter) et l'entraînement « quel pinyin ? ».
  import { t } from '../../i18n'
  import { FINALS, INITIALS, TONE_SETS, toneClass, toneQuiz, type ToneQuestion } from '../../engine/ecritures-zh'
  import { speakTarget } from '../speech'
  import { affichageZh, reglerAffichageZh } from '../affichage-zh.svelte'

  type Onglet = 'tons' | 'initiales' | 'finales'
  let onglet = $state<Onglet>('tons')
  let quiz = $state<ToneQuestion[] | null>(null)
  let i = $state(0)
  let score = $state(0)
  let choisi = $state<string | null>(null)

  const cls = (pinyin: string) => (affichageZh.couleurs ? toneClass(pinyin) : '')

  function start() {
    quiz = toneQuiz(10)
    i = 0
    score = 0
    choisi = null
    void speakTarget(quiz[0].hanzi)
  }
  function pick(c: string) {
    if (!quiz || choisi) return
    choisi = c
    if (c === quiz[i].answer) score += 1
  }
  function next() {
    choisi = null
    i += 1
    if (quiz && i < quiz.length) void speakTarget(quiz[i].hanzi)
  }
  const fini = $derived(!!quiz && i >= quiz.length)
</script>

<section>
  <header class="top">
    <h1>{t('ecritures.titre')}</h1>
    <p class="muted">{t('ecritures.sousZh')}</p>
  </header>

  <div class="seg three" role="tablist">
    {#each ['tons', 'initiales', 'finales'] as const as o}
      <button role="tab" aria-selected={onglet === o} class:on={onglet === o} onclick={() => { onglet = o; quiz = null }}>{t(`ecritures.onglet.${o}`)}</button>
    {/each}
  </div>

  {#if !quiz}
    <label class="opt"><input type="checkbox" checked={affichageZh.pinyin} onchange={(e) => reglerAffichageZh('pinyin', e.currentTarget.checked)} /> {t('ecritures.pinyinAide')}</label>
    <label class="opt"><input type="checkbox" checked={affichageZh.couleurs} onchange={(e) => reglerAffichageZh('couleurs', e.currentTarget.checked)} /> {t('ecritures.couleursAide')}</label>

    {#if onglet === 'tons'}
      <p class="muted small">{t('ecritures.tonsSous')}</p>
      <div class="legende">
        {#each [[1, t('ecritures.ton1')], [2, t('ecritures.ton2')], [3, t('ecritures.ton3')], [4, t('ecritures.ton4')], [5, t('ecritures.ton5')]] as [n, label]}
          <span class="pastille {affichageZh.couleurs ? `ton${n}` : ''}">{label}</span>
        {/each}
      </div>
      {#each TONE_SETS as set}
        <h2>{set.syllable}</h2>
        <div class="grid">
          {#each set.chars as c}
            <button class="cell" onclick={() => speakTarget(c.hanzi)} aria-label={c.pinyin}>
              <span class="han {cls(c.pinyin)}" lang="zh">{c.hanzi}</span>
              {#if affichageZh.pinyin}<span class="py {cls(c.pinyin)}">{c.pinyin}</span>{/if}
            </button>
          {/each}
        </div>
      {/each}
    {:else}
      <p class="muted small">{t(onglet === 'initiales' ? 'ecritures.initialesSous' : 'ecritures.finalesSous')}</p>
      <div class="grid g4">
        {#each onglet === 'initiales' ? INITIALS : FINALS as c}
          <button class="cell" onclick={() => speakTarget(c.hanzi)} aria-label={c.pinyin}>
            <span class="sign">{c.sign}</span>
            <span class="han small" lang="zh">{c.hanzi}</span>
            {#if affichageZh.pinyin}<span class="py {cls(c.pinyin)}">{c.pinyin}</span>{/if}
          </button>
        {/each}
      </div>
    {/if}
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
      <p class="muted">{i + 1} / {quiz.length} · {t('ecritures.questionZh')}</p>
      <button class="huge han" lang="zh" onclick={() => speakTarget(quiz![i].hanzi)} aria-label={t('ecritures.ecouter')}>{quiz[i].hanzi}</button>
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
  .seg { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .seg button { min-height: 48px; padding: 8px; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-s); color: var(--text); font: inherit; cursor: pointer; }
  .seg button.on { background: var(--sel-bg); border-color: var(--ocre); }
  .opt { display: flex; gap: 8px; align-items: center; min-height: 44px; }
  .legende { display: flex; flex-wrap: wrap; gap: 6px; }
  .pastille { background: var(--surface-2); border-radius: 20px; padding: 4px 10px; font-size: 13px; font-weight: 600; }
  .grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
  .grid.g4 { grid-template-columns: repeat(3, 1fr); }
  .cell { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; min-height: 72px; padding: 6px; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-s); color: var(--text); font: inherit; cursor: pointer; }
  .cell:active { background: var(--sel-bg); }
  .han { font-size: 28px; font-weight: 700; }
  .han.small { font-size: 22px; }
  .sign { font-size: 20px; font-weight: 800; color: var(--ocre); }
  .py { font-size: 14px; font-weight: 600; }
  .go { margin-top: 12px; }
  .centre { text-align: center; display: flex; flex-direction: column; gap: 12px; padding: 18px; }
  .huge { font-size: 96px; line-height: 1.1; margin: 0; background: none; border: 0; color: var(--text); cursor: pointer; }
  .big { font-size: 28px; font-weight: 700; margin: 0; }
  .reponses { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .reponses .btn { min-height: 56px; font-size: 22px; }
  .reponses .ok { background: var(--juste-bg); color: var(--juste-tx); border-color: var(--juste-btn); }
  .reponses .ko { background: var(--faux-bg); color: var(--faux-tx); border-color: var(--faux-btn); }
</style>
