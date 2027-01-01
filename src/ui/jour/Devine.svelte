<script lang="ts">
  import Cible from '../Cible.svelte'
  // Temps 1 « Devine » de la session du jour (demande de Léo, 2026-12-29) : avant la scène, 2 mots du jour à deviner.
  // Effet de pré-test : essayer avant de voir aide à retenir, même si on se trompe. Rien n'est noté : ni XP, ni cœur, ni carte.
  import { getTargetLang } from '../../engine/langs'
  import { t } from '../../i18n'
  import type { CardItem } from '../../engine/packs'
  import { shortFr } from '../../engine/jour'
  import { canSpeak, speakTarget } from '../speech'
  import Stepper from './Stepper.svelte'

  let { words, silent = false, onnext, onquit }: { words: CardItem[]; silent?: boolean; onnext: () => void; onquit: () => void } = $props()

  let i = $state(0)
  let guess = $state('')
  let shown = $state(false)
  let item = $derived(words[i])
  let last = $derived(i >= words.length - 1)

  // Aucun mot à montrer (élément introuvable) : on passe directement à la suite.
  $effect(() => { if (!words.length) onnext() })

  function reveal() { if (guess.trim()) shown = true }
  function skip() { shown = true }
  function next() {
    if (last) return onnext()
    i++
    guess = ''
    shown = false
  }
</script>

{#if item}
  <section class="devine gf">
    <Stepper phase={1} onquit={onquit} />
    <div class="head">
      <h1>{t('devine.titre')}</h1>
      <span class="muted s13">{t('devine.consigne')}</span>
    </div>

    <div class="face">
      <span class="dots" role="img" aria-label={t('devine.mot', { n: i + 1, total: words.length })}>
        {#each words as _, k}<i class:on={k === i}></i>{/each}
      </span>
      <span lang={getTargetLang()} class="word"><Cible text={item.text} /></span>
      <div class="row">
        {#if canSpeak() && !silent}
          <button class="listen" aria-label={t('commun.ecouter')} onclick={() => speakTarget(item.text)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>
          </button>
        {/if}
      </div>
      {#if !shown}
        <!-- svelte-ignore a11y_autofocus -->
        <input class="in" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" autofocus enterkeyhint="go"
          aria-label={t('devine.aria')} bind:value={guess} onkeydown={(e) => { if (e.key === 'Enter') { e.preventDefault(); reveal() } }} />
      {:else}
        {#if guess.trim()}<span class="muted s13 wrote">{t('devine.tuAsEcrit', { reponse: guess.trim() })}</span>{/if}
        <span class="fr">{shortFr(item.fr)}</span>
      {/if}
    </div>

    <div class="foot">
      {#if !shown}
        <button class="btn block big-btn" disabled={!guess.trim()} onclick={reveal}>{t('devine.voir')}</button>
        <button class="btn secondary block" onclick={skip}>{t('devine.jeNeSais')}</button>
      {:else}
        <button class="btn block big-btn" onclick={next}>{last ? t('devine.versScene') : t('devine.suivant')}</button>
      {/if}
    </div>
  </section>
{/if}

<style>
  .devine { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 40px - env(safe-area-inset-top)); padding-bottom: env(safe-area-inset-bottom); }
  .head { display: flex; flex-direction: column; gap: 2px; }
  .head h1 { margin: 0; font-family: var(--font-title); font-size: 24px; font-weight: 700; }
  .s12 { font-size: 12px; }
  .s13 { font-size: 13px; }
  .face { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; background: var(--surface); border-radius: 18px; padding: 24px 20px; text-align: center; }
  .row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; justify-content: center; }
  .word { font-family: var(--font-title); font-size: 34px; font-weight: 700; line-height: 1.15; overflow-wrap: anywhere; }
  .listen { width: 44px; height: 44px; border-radius: 999px; background: var(--surface-2); border: 0; display: grid; place-items: center; cursor: pointer; }
  .in { width: 100%; max-width: 420px; min-height: 56px; border-radius: 12px; border: 1px solid var(--line); background: var(--bg); color: var(--text); font: inherit; font-size: 20px; padding: 0 14px; text-align: center; }
  .in:focus { outline: none; border-color: var(--ocre); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ocre) 45%, transparent); }
  .dots { display: flex; gap: 6px; }
  .dots i { width: 8px; height: 8px; border-radius: 999px; background: var(--line); }
  .dots i.on { background: var(--ocre); }
  .wrote { font-size: 14px; }
  .head span, .face span { text-wrap: balance; }
  .fr { font-size: 24px; font-weight: 700; color: var(--ocre); overflow-wrap: anywhere; }
  .foot { display: flex; flex-direction: column; gap: 10px; }
  .big-btn { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; }
</style>
