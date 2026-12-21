<script lang="ts">
  // R5 · Préparer un quiz (feuille au-dessus de l'onglet Réviser). Maquette validée le 2026-12-09.
  import { t } from '../i18n'
  import { onMount } from 'svelte'
  import { QUIZ_KINDS, QUIZ_LENGTHS, themeLabel, WEAK_THEME, DEFAULT_QUIZ_CONFIG, type QuizConfig, type QuizKind } from '../engine/quiz'
  import { loadQuizConfig, saveQuizConfig } from '../db/quiz-data'
  import { go } from './router.svelte'
  import { mark } from './escalier/jour.svelte'

  let { themes, hasWeak, onclose }: { themes: string[]; hasWeak: boolean; onclose: () => void } = $props()

  let config = $state<QuizConfig>({ ...DEFAULT_QUIZ_CONFIG })
  onMount(async () => {
    const c = await loadQuizConfig()
    // On ne garde que les thèmes qui existent encore.
    config = { ...c, themes: c.themes.filter((th) => th === WEAK_THEME ? hasWeak : themes.includes(th)) }
  })

  let allThemes = $derived(hasWeak ? [WEAK_THEME, ...themes] : themes)
  let canStart = $derived(config.auto || config.kinds.length > 0)

  function toggleKind(k: QuizKind) {
    config.kinds = config.kinds.includes(k) ? config.kinds.filter((x) => x !== k) : [...config.kinds, k]
  }
  function toggleTheme(th: string) {
    config.themes = config.themes.includes(th) ? config.themes.filter((x) => x !== th) : [...config.themes, th]
  }

  async function start() {
    if (!canStart) return
    await saveQuizConfig($state.snapshot(config) as QuizConfig)
    mark('quiz')
    go('reviser', 'quiz')
  }
</script>

<div class="scrim" role="presentation" onclick={onclose}></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="quiz-title">
  <div class="handle" aria-hidden="true"></div>
  <h1 id="quiz-title">{t('quiz.feuille.titre')}</h1>

  <button class="auto" role="switch" aria-checked={config.auto} onclick={() => (config.auto = !config.auto)}>
    <span class="grow">
      <span class="t">{t('quiz.feuille.melange')}</span>
      <span class="small muted">{t('quiz.feuille.melangeSous')}</span>
    </span>
    <span class="switch" class:on={config.auto} aria-hidden="true"><span></span></span>
  </button>

  {#if !config.auto}
    <fieldset>
      <legend class="kicker">{t('quiz.feuille.types')}</legend>
      {#each QUIZ_KINDS as k}
        <label class="check">
          <input type="checkbox" checked={config.kinds.includes(k.id)} onchange={() => toggleKind(k.id)} />
          <span class="box" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>
          </span>
          <span>{t(k.labelKey)}</span>
        </label>
      {/each}
      <div class="check off">
        <span class="box" aria-hidden="true"></span>
        <span>{t('quiz.feuille.dictee')}</span>
        <span class="soon">{t('quiz.feuille.bientot')}</span>
      </div>
    </fieldset>

    <fieldset>
      <legend class="kicker">{t('quiz.feuille.themes')}</legend>
      <div class="chips">
        {#each allThemes as th}
          <button class="chip" aria-pressed={config.themes.includes(th)} onclick={() => toggleTheme(th)}>{themeLabel(th)}</button>
        {/each}
      </div>
      <span class="small muted">{config.themes.length ? '' : t('quiz.feuille.aucunTheme')}</span>
    </fieldset>
  {/if}

  <fieldset>
    <legend class="kicker">{t('quiz.feuille.longueur')}</legend>
    <div class="seg" role="radiogroup" aria-label={t('quiz.feuille.longueur')}>
      {#each QUIZ_LENGTHS as n}
        <button role="radio" aria-checked={config.length === n} class:sel={config.length === n} onclick={() => (config.length = n)}>{n}</button>
      {/each}
    </div>
  </fieldset>

  <button class="btn block big-btn braise" disabled={!canStart} onclick={start}>{t('quiz.feuille.lancer')}</button>
</div>

<style>
  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 20; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 21; max-width: 560px; margin: 0 auto; max-height: 92dvh; overflow-y: auto;
    background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0;
    padding: 10px 20px calc(24px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 14px; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; }
  h1 { margin: 0; font-size: 24px; font-weight: 700; }
  .small { font-size: 12px; }
  .kicker { font-size: 13px; font-weight: 700; color: var(--text-2); padding: 0; margin-bottom: 6px; }
  fieldset { border: 0; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; min-width: 0; }

  .auto { display: flex; align-items: center; gap: 12px; background: var(--surface-2); border: 0; border-radius: 10px; padding: 12px 14px; text-align: left; cursor: pointer; }
  .grow { flex: 1; display: flex; flex-direction: column; gap: 2px; }
  .t { font-size: 15px; font-weight: 600; }
  .switch { width: 50px; height: 30px; border-radius: 999px; background: var(--line); position: relative; flex: none; transition: background .2s; }
  .switch span { position: absolute; left: 3px; top: 3px; width: 24px; height: 24px; border-radius: 999px; background: #fff; transition: left .2s; }
  .switch.on { background: var(--accent-btn); }
  .switch.on span { left: 23px; }

  .check { display: flex; align-items: center; gap: 12px; min-height: 44px; font-size: 15px; cursor: pointer; }
  .check input { position: absolute; opacity: 0; width: 1px; height: 1px; }
  .box { width: 22px; height: 22px; border-radius: 10px; flex: none; display: grid; place-items: center; border: 2px solid var(--line); }
  .box svg { opacity: 0; }
  .check input:checked + .box { background: var(--accent-btn); border-color: var(--accent-btn); }
  .check input:checked + .box svg { opacity: 1; }
  .check input:focus-visible + .box { outline: 3px solid var(--ocre); outline-offset: 2px; }
  .check.off { opacity: .5; cursor: default; }
  .soon { margin-left: auto; font-size: 13px; font-weight: 700; color: var(--text-2); border: 0; border-radius: 10px; padding: 1px 5px; }

  .chips { display: flex; flex-wrap: wrap; gap: 8px; }
  .chip { min-height: 40px; padding: 0 14px; border-radius: 999px; font-size: 14px; font-weight: 600; background: var(--surface-2); color: var(--text); border: 0; cursor: pointer; }
  .chip[aria-pressed='true'] { background: var(--ocre); color: #1c140c; }

  .seg { display: flex; background: var(--surface-2); border-radius: 10px; padding: 4px; }
  .seg button { flex: 1; min-height: 44px; border: 0; background: none; color: var(--text-2); font-size: 15px; font-weight: 600; border-radius: 10px; cursor: pointer; }
  .seg button.sel { background: var(--bg); color: var(--text); font-weight: 700; }

  .big-btn { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; margin-top: 4px; }
</style>
