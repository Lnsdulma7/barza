<script lang="ts">
  import { getTargetLang } from '../engine/langs'
  import { t } from '../i18n'
  import { gloss, tx, type Localized } from '../engine/langs'
  // Blocs pédagogiques communs aux leçons de grammaire (G2) et aux fiches de temps (C3) :
  // l'idée, une scène de la vraie vie, la règle pas à pas avec petits tests, à retenir.
  // Les mots de grammaire soulignés ([[terme]]) ouvrent leur explication (glossaire).
  import type { LessonScene, LessonStep } from '../engine/content-types'
  import { GLOSSARY, type GlossaryTerm } from '../engine/glossary'
  import { renderMarkdown } from '../engine/markdown'
  import { canSpeak, speakTarget } from './speech'

  let {
    idea,
    scene,
    steps,
    recap,
    onTap,
    feuille = false,
  }: {
    idea?: Localized | string; scene?: LessonScene; steps?: LessonStep[]; recap?: Localized | string
    onTap?: (word: string) => void
    /** Dans la feuille « Comprendre pourquoi » : titres de section au même style que la feuille, sans petits tests. */
    feuille?: boolean
  } = $props()

  let term = $state<GlossaryTerm | null>(null)
  let revealed = $state<Record<number, boolean>>({})
  $effect(() => {
    void steps
    revealed = {}
  })

  function onTermClick(e: MouseEvent) {
    const el = (e.target as HTMLElement).closest<HTMLElement>('.term')
    if (!el?.dataset.term) return
    term = GLOSSARY[el.dataset.term] ?? null
  }
</script>

{#snippet listen(text: string)}
  {#if canSpeak()}
    <button class="listen" aria-label={t('leconBlocs.ecouter')} onclick={() => speakTarget(text)}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>
    </button>
  {/if}
{/snippet}

{#snippet roLine(text: string)}
  <span lang={getTargetLang()} class="ro">
    {#if onTap}
      {#each text.split(' ') as mot, i}{#if i}{' '}{/if}<button class="w" onclick={() => onTap(mot)}>{mot}</button>{/each}
    {:else}{text}{/if}
  </span>
{/snippet}

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="blocs" class:feuille onclick={onTermClick}>
  {#if idea}
    <div class="idea">
      <span class="label">{t('leconBlocs.idee')}</span>
      <div class="md">{@html renderMarkdown(tx(idea))}</div>
    </div>
  {/if}

  {#if scene}
    <span class="label">{t('leconBlocs.vraieVie', { lieu: tx(scene.where) })}</span>
    <div class="scene">
      {#each scene.lines as l}
        <div class="line">
          {#if l.who}<span class="who">{l.who}</span>{/if}
          <div class="row">
            <span class="grow">{@render roLine(l.ro)}<span class="muted fr">{gloss(l)}</span></span>
            {@render listen(l.ro)}
          </div>
        </div>
      {/each}
      <div class="md small why">{@html renderMarkdown(tx(scene.note))}</div>
    </div>
  {/if}

  {#if steps?.length}
    <span class="label">{t('leconBlocs.pasAPas')}</span>
    {#each steps as st, i}
      <div class="step">
        <h2><span class="num">{i + 1}</span>{tx(st.title)}</h2>
        <div class="md">{@html renderMarkdown(tx(st.body))}</div>
        {#if st.check && !feuille}
          <div class="check">
            <div class="md small"><strong class="q">{t('leconBlocs.petitTest')}</strong> {@html renderMarkdown(tx(st.check.q))}</div>
            {#if revealed[i]}
              <div class="md small answer">{@html renderMarkdown(tx(st.check.a))}</div>
            {:else}
              <button class="btn secondary reveal" onclick={() => (revealed[i] = true)}>{t('leconBlocs.voirReponse')}</button>
            {/if}
          </div>
        {/if}
      </div>
    {/each}
  {/if}

  {#if recap}
    <span class="label">{t('leconBlocs.aRetenir')}</span>
    <div class="md recap">{@html renderMarkdown(tx(recap))}</div>
  {/if}
</div>

{#if term}
  <div class="scrim" role="presentation" onclick={() => (term = null)}></div>
  <div class="sheet" role="dialog" aria-modal="true" aria-label={tx(term.titre)}>
    <div class="handle" aria-hidden="true"></div>
    <span class="label">{t('leconBlocs.motGrammaire')}</span>
    <span class="wt">{tx(term.titre)}</span>
    <p class="court">{tx(term.court)}</p>
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <div class="md small" onclick={onTermClick}>{@html renderMarkdown(tx(term.explication))}</div>
    {#if term.exemple}
      <div class="row ex">
        <span class="grow"><span lang={getTargetLang()} class="ro">{term.exemple.ro}</span><span class="muted fr">{gloss(term.exemple)}</span></span>
        {@render listen(term.exemple.ro)}
      </div>
    {/if}
    <button class="btn block" onclick={() => (term = null)}>{t('leconBlocs.compris')}</button>
  </div>
{/if}

<style>
  .blocs { display: flex; flex-direction: column; gap: 12px; }
  .label { font-size: 13px; font-weight: 700; color: var(--text-2); margin-top: 4px; }
  /* Un seul style de titre de section dans la feuille d'explication (revue UX/UI). */
  .feuille .label { font-size: 13px; font-weight: 800; color: var(--ocre); text-transform: uppercase; letter-spacing: .4px; margin-top: 10px; }
  .feuille .scene { background: var(--surface-2); }
  .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .md { font-size: 15px; line-height: 1.55; }
  .md.small { font-size: 14px; line-height: 1.45; }
  .md :global(p) { margin: 0 0 .6em; }
  .md :global(p:last-child) { margin-bottom: 0; }
  .md :global(strong) { color: var(--ocre); }
  .md :global(ul) { margin: 0 0 .6em; padding-left: 1.2em; }
  .md :global(ul:last-child) { margin-bottom: 0; }
  .md :global(table) { width: 100%; border-collapse: collapse; background: var(--bg); border: 0; border-radius: 10px; overflow: hidden; margin: 0 0 .6em; font-size: 14px; }
  .md :global(table:last-child) { margin-bottom: 0; }
  .md :global(th), .md :global(td) { text-align: left; padding: 7px 8px; border-top: 1px solid var(--line); vertical-align: top; }
  .md :global(thead th) { border-top: 0; font-size: 12px; color: var(--text-2); font-weight: 600; }
  .md :global(tbody th) { font-size: 13px; color: var(--text-2); font-weight: 500; }
  .md :global(.term) { background: none; border: 0; padding: 0; font: inherit; color: inherit; cursor: pointer; text-decoration: underline dotted var(--ocre); text-decoration-thickness: 2px; text-underline-offset: 3px; }

  .idea { display: flex; flex-direction: column; gap: 6px; padding: 12px 14px; background: color-mix(in srgb, var(--ocre) 10%, var(--surface)); border-radius: 10px; }
  .idea .label { margin-top: 0; }
  .idea .md { font-size: 16px; }
  .scene { display: flex; flex-direction: column; gap: 8px; padding: 12px; background: var(--surface); border: 0; border-radius: 10px; }
  .line { display: flex; flex-direction: column; gap: 2px; }
  .who { font-size: 12px; font-weight: 600; color: var(--ocre); }
  .row { display: flex; align-items: center; gap: 12px; }
  .ro { font-size: 16px; font-weight: 600; line-height: 1.5; }
  .fr { font-size: 13px; }
  .w { background: none; border: 0; padding: 0; font: inherit; color: inherit; cursor: pointer; border-bottom: 1px dotted var(--text-2); }
  .listen { flex: none; width: 40px; height: 40px; border-radius: 999px; background: var(--surface-2); border: 0; display: grid; place-items: center; cursor: pointer; padding: 0; }
  .why { border-top: 1px solid var(--line); padding-top: 8px; }
  .step { display: flex; flex-direction: column; gap: 8px; padding: 12px 14px; background: var(--surface); border: 0; border-radius: 10px; }
  .step h2 { margin: 0; display: flex; align-items: center; gap: 10px; font-size: 17px; font-weight: 700; font-family: var(--font-title); }
  .num { flex: none; width: 26px; height: 26px; border-radius: 999px; background: var(--ocre); color: #1c140c; display: grid; place-items: center; font-family: var(--font-body, inherit); font-size: 14px; }
  .check { display: flex; flex-direction: column; gap: 8px; padding: 10px 12px; background: var(--surface-2); border-radius: 10px; }
  .check .md :global(p) { display: inline; }
  .q { color: var(--text) !important; }
  .answer { color: var(--text); padding: 8px 10px; background: color-mix(in srgb, var(--ocre) 12%, var(--surface)); border-radius: 10px; }
  .reveal { align-self: flex-start; min-height: 40px; padding: 0 14px; }
  .recap { padding: 12px 14px; border: 0; border-radius: 10px; }

  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 40; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 41; max-width: 560px; max-height: 85vh; overflow-y: auto; margin: 0 auto; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0; padding: 10px 20px calc(24px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 12px; }
  .sheet .ex { padding: 10px 12px; background: var(--bg); border: 0; border-radius: 10px; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; }
  .wt { font-family: var(--font-title); font-size: 24px; font-weight: 700; }
  .court { margin: 0; font-weight: 600; line-height: 1.45; }
</style>
