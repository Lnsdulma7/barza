<script lang="ts">
  import { getTargetLang } from '../../engine/langs'
  // Feuille « Comprendre pourquoi » (option E1, validée par Léo le 2026-12-22) : une vraie explication
  // de la notion, ouverte par-dessus l'exercice et sans le quitter. On la ferme, l'encadré de verdict est
  // toujours là, on clique sur Continuer.
  //
  // Le contenu est attaché à la NOTION, jamais à l'exercice (66 marches au lieu de ~530 exercices) :
  // « Pourquoi ici » vient du champ `deep` de la marche, le reste de la leçon de grammaire ou de la fiche
  // de temps déjà écrites (idée, pas à pas, à retenir, piège, exemples).
  import { t } from '../../i18n'
  import { onMount } from 'svelte'
  import { tx, type Localized } from '../../engine/langs'
  import type { Example, LessonScene, LessonStep } from '../../engine/content-types'
  import LeconBlocs from '../LeconBlocs.svelte'
  import SonIcone from '../SonIcone.svelte'
  import { renderMarkdown } from '../../engine/markdown'
  import { canSpeak, speakTarget } from '../speech'

  let {
    titre, deep, idea, scene, steps, recap, pitfall, examples = [], given = '', expected = '', onclose,
  }: {
    titre: string
    /** « Pourquoi ici » : la notion au regard de la question posée. */
    deep?: Localized
    idea?: Localized
    scene?: LessonScene
    steps?: LessonStep[]
    /** « À retenir » de la leçon (Markdown, tableaux compris). */
    recap?: Localized
    pitfall?: Localized
    examples?: Example[]
    /** Rappel en en-tête : la réponse donnée et celle attendue. Vide = pas de rappel. */
    given?: string
    expected?: string
    onclose: () => void
  } = $props()

  let closeEl = $state<HTMLButtonElement | undefined>(undefined)
  /** Décalage pendant le glissé vers le bas (la poignée doit vraiment servir : revue UX/UI). */
  let drag = $state(0)
  let from = 0

  function dragStart(e: PointerEvent) {
    from = e.clientY
    drag = 0
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  function dragMove(e: PointerEvent) {
    if (!from) return
    drag = Math.max(0, e.clientY - from)
  }
  function dragEnd() {
    if (!from) return
    from = 0
    if (drag > 70) onclose()
    else drag = 0
  }

  // Le bouton retour d'Android ferme la feuille au lieu de quitter l'exercice.
  onMount(() => {
    history.pushState({ ...history.state, sheet: 'explication' }, '', location.href)
    // Le lecteur d'écran et le clavier restaient sur l'encadré derrière (revue UX/UI).
    closeEl?.focus()
    const onPop = () => onclose()
    window.addEventListener('popstate', onPop)
    return () => {
      window.removeEventListener('popstate', onPop)
      if ((history.state as { sheet?: string } | null)?.sheet === 'explication') history.back()
    }
  })

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.stopPropagation()
      onclose()
    }
  }
</script>

<svelte:window onkeydown={onKey} />

<div class="scrim" role="presentation" onclick={onclose}></div>
<div
  class="sheet"
  class:dragging={drag > 0}
  style="translate: 0 {drag}px"
  role="dialog"
  aria-modal="true"
  aria-label={titre}
>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="grab"
    onpointerdown={dragStart}
    onpointermove={dragMove}
    onpointerup={dragEnd}
    onpointercancel={dragEnd}
  >
    <div class="handle" aria-hidden="true"></div>
  </div>
  <div class="head">
    <div class="head-line">
      <h2>{titre}</h2>
      <button class="close" bind:this={closeEl} aria-label={t('explication.fermer')} onclick={onclose}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </div>
    {#if expected}
      <div class="rappel">
        {#if given}
          <span class="col"><span class="k">{t('marche.taReponse')}</span><span class="bad" lang={getTargetLang()}>{given}</span></span>
        {/if}
        <span class="col"><span class="k">{t('marche.reponseAttendue')}</span><b lang={getTargetLang()}>{expected}</b></span>
      </div>
    {/if}
  </div>

  <div class="body">
    {#if deep}
      <h3>{t('explication.pourquoiIci')}</h3>
      <div class="md">{@html renderMarkdown(tx(deep))}</div>
    {/if}

    <LeconBlocs {idea} {scene} {steps} {recap} feuille />

    {#if pitfall}
      <h3>{t('explication.piege')}</h3>
      <div class="md piege">{@html renderMarkdown(tx(pitfall))}</div>
    {/if}

    {#if examples.length}
      <h3>{t('explication.phrases')}</h3>
      {#each examples.slice(0, 3) as ex}
        <div class="ex">
          <span class="grow"><b lang={getTargetLang()}>{ex.text}</b><br /><span class="muted small">{ex.fr}</span></span>
          {#if canSpeak()}
            <button class="listen" aria-label={t('commun.ecouter')} onclick={() => speakTarget(ex.text)}><SonIcone size={20} /></button>
          {/if}
        </div>
      {/each}
    {/if}
  </div>

  <div class="foot">
    <button class="btn block secondary" onclick={onclose}>{t('explication.retourExercice')}</button>
  </div>
</div>

<style>
  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 30; animation: fade .15s ease-out; }
  .sheet {
    position: fixed; left: 0; right: 0; bottom: 0; top: 14dvh; z-index: 31; max-width: 560px; margin: 0 auto;
    background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0;
    padding: 10px 0 0; display: flex; flex-direction: column; animation: up .22s ease-out;
  }
  .grab { padding: 2px 0 6px; margin: -2px 0 -4px; touch-action: none; cursor: grab; align-self: stretch; display: flex; justify-content: center; }
  .sheet:not(.dragging) { transition: translate .18s ease-out; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; }
  .head { padding: 6px 16px 10px; border-bottom: 1px solid var(--line); }
  .head-line { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  h2 { margin: 0; font-family: var(--font-title); font-size: 21px; font-weight: 700; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; overflow: hidden; }
  h3 { font-size: 13px; font-weight: 800; color: var(--ocre); text-transform: uppercase; letter-spacing: .4px; margin: 18px 0 6px; }
  h3:first-child { margin-top: 0; }
  .close { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; padding: 0; cursor: pointer; margin-right: -10px; }
  .rappel { display: flex; gap: 12px; margin-top: 8px; background: var(--surface-2); border-radius: var(--radius-s); padding: 8px 10px; }
  .rappel .col { flex: 1; display: flex; flex-direction: column; min-width: 0; }
  .rappel .k { color: var(--text-2); font-size: 12px; }
  .rappel .bad { color: var(--accent); text-decoration: line-through; overflow-wrap: anywhere; }
  .rappel b { overflow-wrap: anywhere; }
  .body { overflow-y: auto; padding: 14px 16px; flex: 1; font-size: 15px; line-height: 1.6; }
  .piege { background: color-mix(in srgb, var(--accent) 10%, var(--surface-2)); border-radius: var(--radius-s); padding: 10px 12px; }
  .ex { display: flex; align-items: center; gap: 10px; background: var(--surface-2); border-radius: var(--radius-s); padding: 10px 12px; margin: 6px 0; }
  .grow { flex: 1; min-width: 0; }
  .small { font-size: 13px; }
  .listen { width: 40px; height: 40px; flex: none; display: grid; place-items: center; background: none; border: 0; cursor: pointer; color: var(--text); }
  .foot { padding: 10px 16px calc(14px + env(safe-area-inset-bottom)); border-top: 1px solid var(--line); }
  .md :global(table) { width: 100%; border-collapse: collapse; margin: 8px 0; font-size: 14px; }
  .md :global(th), .md :global(td) { border: 1px solid var(--line); padding: 6px 8px; text-align: left; }
  @keyframes fade { from { opacity: 0; } }
  @keyframes up { from { transform: translateY(14px); opacity: .6; } }
  @media (prefers-reduced-motion: reduce) { .sheet, .scrim { animation: none; } }
</style>
