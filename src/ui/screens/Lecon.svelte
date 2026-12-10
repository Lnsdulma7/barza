<script lang="ts">
  // G2 · Leçon (maquette validée le 2026-12-09, version pédagogique v0.13) : à voir avant, l'idée,
  // une scène de la vraie vie, la règle pas à pas avec petits tests, à retenir, exemples avec audio
  // et mots touchables, piège à éviter, puis « S'exercer ». Les mots de grammaire soulignés
  // ouvrent leur explication (glossaire).
  import { liveQuery } from 'dexie'
  import { loadGrammarContext } from '../../db/grammar-data'
  import { addItemToReviews } from '../../db/quiz-data'
  import { GLOSSARY, type GlossaryTerm } from '../../engine/glossary'
  import { themeOfLesson, themeTitle } from '../../engine/grammar'
  import { renderMarkdown } from '../../engine/markdown'
  import type { CardItem } from '../../engine/packs'
  import { normalize } from '../../engine/quiz'
  import { go } from '../router.svelte'
  import { canSpeak, speakRo } from '../speech'

  let { lessonId }: { lessonId: string } = $props()

  const ctx = liveQuery(() => loadGrammarContext())

  let lesson = $derived($ctx?.idx.lessonById.get(lessonId))
  let position = $derived.by(() => {
    if (!$ctx || !lesson) return ''
    const theme = themeOfLesson(lesson.id)
    const same = $ctx.idx.lessons.filter((l) => themeOfLesson(l.id) === theme)
    return `${themeTitle(theme)} · leçon ${same.indexOf(lesson) + 1} sur ${same.length} · ${lesson.level}`
  })

  /** Formes du vocabulaire → élément, pour les mots touchables. */
  let lexicon = $derived.by(() => {
    const m = new Map<string, CardItem>()
    for (const it of $ctx?.vocab.values() ?? []) {
      const forms = [it.ro.replace(/^a\s+/, ''), ...(it.type === 'vocab' ? Object.values(it.forms ?? {}) : [])]
      for (const f of forms) if (!f.includes(' ') && !m.has(normalize(f))) m.set(normalize(f), it)
    }
    return m
  })

  let word = $state<{ text: string; item?: CardItem } | null>(null)
  let added = $state(false)

  function tap(t: string) {
    added = false
    word = { text: t.replace(/[.,!?;:«»"“”]/g, ''), item: lexicon.get(normalize(t)) }
  }

  let term = $state<GlossaryTerm | null>(null)
  let revealed = $state<Record<number, boolean>>({})
  $effect(() => {
    void lessonId
    revealed = {}
  })

  /** Un mot de grammaire touché (bouton .term rendu par le Markdown) ouvre son explication. */
  function onTermClick(e: MouseEvent) {
    const el = (e.target as HTMLElement).closest<HTMLElement>('.term')
    if (!el?.dataset.term) return
    term = GLOSSARY[el.dataset.term] ?? null
  }

  async function add() {
    if (word?.item) added = await addItemToReviews(word.item.id)
  }
</script>

{#snippet listen(text: string)}
  {#if canSpeak()}
    <button class="listen" aria-label="Écouter" onclick={() => speakRo(text)}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>
    </button>
  {/if}
{/snippet}

{#snippet roLine(text: string)}
  <span lang="ro" class="ro">
    {#each text.split(' ') as t, i}{#if i}{' '}{/if}<button class="w" onclick={() => tap(t)}>{t}</button>{/each}
  </span>
{/snippet}

{#if $ctx && !lesson}
  <p class="muted">Cette leçon n’existe plus. <a href="#/apprendre">Retour</a></p>
{:else if lesson}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <section onclick={onTermClick}>
    <div class="head">
      <a href="#/apprendre/grammaire/theme/{themeOfLesson(lesson.id)}" aria-label="Retour" class="icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
      </a>
      <div class="grow">
        <span class="muted xs">{position}</span>
        <h1>{lesson.title}</h1>
      </div>
      <a href="#/apprendre/grammaire/memo" aria-label="Ouvrir le mémo" class="icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>
      </a>
    </div>
    <div class="frise" aria-hidden="true"></div>

    {#if lesson.before?.length}
      <p class="before">
        <span class="muted">À voir avant :</span>
        {#each lesson.before as id, i}{#if i}<span class="muted">{' · '}</span>{/if}<a href="#/apprendre/grammaire/lecon/{encodeURIComponent(id)}">{$ctx?.idx.lessonById.get(id)?.title ?? id}</a>{/each}
      </p>
    {/if}

    {#if lesson.idea}
      <div class="idea">
        <span class="label">L’idée</span>
        <div class="md">{@html renderMarkdown(lesson.idea)}</div>
      </div>
    {/if}

    {#if lesson.scene}
      <span class="label">Dans la vraie vie · {lesson.scene.where}</span>
      <div class="scene">
        {#each lesson.scene.lines as l}
          <div class="line">
            {#if l.who}<span class="who">{l.who}</span>{/if}
            <div class="ex bare">
              <span class="grow">{@render roLine(l.ro)}<span class="muted fr">{l.fr}</span></span>
              {@render listen(l.ro)}
            </div>
          </div>
        {/each}
        <div class="md small why">{@html renderMarkdown(lesson.scene.note)}</div>
      </div>
    {/if}

    {#if lesson.steps?.length}
      <span class="label">Pas à pas</span>
      {#each lesson.steps as st, i}
        <div class="step">
          <h2><span class="num">{i + 1}</span>{st.title}</h2>
          <div class="md">{@html renderMarkdown(st.body)}</div>
          {#if st.check}
            <div class="check">
              <div class="md small"><strong class="q">Petit test :</strong> {@html renderMarkdown(st.check.q)}</div>
              {#if revealed[i]}
                <div class="md small answer">{@html renderMarkdown(st.check.a)}</div>
              {:else}
                <button class="btn secondary reveal" onclick={() => (revealed[i] = true)}>Voir la réponse</button>
              {/if}
            </div>
          {/if}
        </div>
      {/each}
      <span class="label">À retenir</span>
      <div class="md recap">{@html renderMarkdown(lesson.body)}</div>
    {:else}
      <div class="md">{@html renderMarkdown(lesson.body)}</div>
    {/if}

    {#if lesson.examples?.length}
      <span class="label">Exemples · touche un mot</span>
      {#each lesson.examples as ex}
        <div class="ex">
          <span class="grow">
            {@render roLine(ex.ro)}
            <span class="muted fr">{ex.fr}</span>
          </span>
          {@render listen(ex.ro)}
        </div>
      {/each}
    {/if}

    {#if lesson.pitfall}
      <div class="pitfall">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9L2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>
        <div class="md small">{@html renderMarkdown(lesson.pitfall)}</div>
      </div>
    {/if}

    {#if lesson.md}
      <div class="mdnote">
        <span class="badge">MD</span>
        <p>{lesson.md.note}</p>
      </div>
    {/if}

    <div class="bottom">
      {#if $ctx?.progress.get(lesson.id)?.state === 'arevoir'}
        <button class="btn secondary block" onclick={() => go('apprendre', `grammaire/rappel/${encodeURIComponent(lesson.id)}`)}>Rappel du jour · 3 exercices</button>
      {/if}
      <button class="btn block big" onclick={() => go('apprendre', `grammaire/exercices/${encodeURIComponent(lesson.id)}`)}>
        S’exercer · {lesson.exercises.length} exercices
      </button>
      <span class="muted xs center">Voix roumaine standard (synthèse du téléphone)</span>
    </div>
  </section>

  {#if word}
    <div class="scrim" role="presentation" onclick={() => (word = null)}></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-label="Mot">
      <div class="handle" aria-hidden="true"></div>
      <div class="wrow">
        <span lang="ro" class="wt">{word.item ? word.item.ro : word.text}</span>
        {@render listen(word.item ? word.item.ro : word.text)}
      </div>
      {#if word.item}
        <span>{word.item.fr}</span>
        <button class="btn secondary block" disabled={added} onclick={add}>{added ? 'Ajouté aux révisions' : 'Ajouter aux révisions'}</button>
      {:else}
        <span class="muted">Ce mot n’est pas encore dans tes packs de vocabulaire.</span>
      {/if}
      <button class="btn block" onclick={() => (word = null)}>Fermer</button>
    </div>
  {/if}

  {#if term}
    <div class="scrim" role="presentation" onclick={() => (term = null)}></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-label={term.titre}>
      <div class="handle" aria-hidden="true"></div>
      <span class="label">Mot de grammaire</span>
      <span class="wt">{term.titre}</span>
      <p class="court">{term.court}</p>
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <div class="md small" onclick={onTermClick}>{@html renderMarkdown(term.explication)}</div>
      {#if term.exemple}
        <div class="ex">
          <span class="grow"><span lang="ro" class="ro">{term.exemple.ro}</span><span class="muted fr">{term.exemple.fr}</span></span>
          {@render listen(term.exemple.ro)}
        </div>
      {/if}
      <button class="btn block" onclick={() => (term = null)}>J’ai compris</button>
    </div>
  {/if}
{/if}

<style>
  section { display: flex; flex-direction: column; gap: 12px; }
  .head { display: flex; align-items: center; gap: 4px; margin: 0 -8px; }
  .head h1 { margin: 0; font-size: 22px; font-weight: 700; }
  .icon { width: 44px; height: 44px; flex: none; display: grid; place-items: center; }
  .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .xs { font-size: 12px; }
  .center { text-align: center; }
  .label { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); margin-top: 4px; }

  .md { font-size: 15px; line-height: 1.55; }
  .md.small { font-size: 14px; line-height: 1.45; }
  .md :global(p) { margin: 0 0 .6em; }
  .md :global(p:last-child) { margin-bottom: 0; }
  .md :global(strong) { color: var(--ocre); }
  .md :global(ul) { margin: 0 0 .6em; padding-left: 1.2em; }
  .md :global(table) { width: 100%; border-collapse: collapse; background: var(--surface); border: 1px solid var(--line); border-radius: 10px; overflow: hidden; margin: 0 0 .6em; font-size: 14px; }
  .md :global(th), .md :global(td) { text-align: left; padding: 7px 8px; border-top: 1px solid var(--line); vertical-align: top; }
  .md :global(thead th) { border-top: 0; font-size: 12px; color: var(--text-2); font-weight: 600; }
  .md :global(tbody th) { font-size: 13px; color: var(--text-2); font-weight: 500; }
  .md :global(.term) { background: none; border: 0; padding: 0; font: inherit; color: inherit; cursor: pointer; text-decoration: underline dotted var(--ocre); text-decoration-thickness: 2px; text-underline-offset: 3px; }
  .md :global(strong .term) { color: var(--ocre); }

  .before { margin: 0; font-size: 14px; line-height: 1.5; }
  .before a { color: var(--ocre); }
  .idea { display: flex; flex-direction: column; gap: 6px; padding: 12px 14px; border-left: 4px solid var(--ocre); background: var(--surface); border-radius: 10px; }
  .idea .label { margin-top: 0; }
  .idea .md { font-size: 16px; }
  .scene { display: flex; flex-direction: column; gap: 8px; padding: 12px; background: var(--surface); border: 1px solid var(--line); border-radius: 12px; }
  .line { display: flex; flex-direction: column; gap: 2px; }
  .who { font-size: 12px; font-weight: 600; color: var(--ocre); }
  .ex.bare { padding: 0; background: none; border: 0; }
  .why { border-top: 1px dashed var(--line); padding-top: 8px; }
  .step { display: flex; flex-direction: column; gap: 8px; padding: 12px 14px; background: var(--surface); border: 1px solid var(--line); border-radius: 12px; }
  .step h2 { margin: 0; display: flex; align-items: center; gap: 10px; font-size: 17px; font-weight: 700; font-family: var(--font-title); }
  .num { flex: none; width: 26px; height: 26px; border-radius: 999px; background: var(--ocre); color: #1c140c; display: grid; place-items: center; font-family: var(--font-body, inherit); font-size: 14px; }
  .step .md :global(table) { background: var(--bg); }
  .check { display: flex; flex-direction: column; gap: 8px; padding: 10px 12px; background: var(--surface-2); border-radius: 10px; }
  .check .md :global(p) { display: inline; }
  .q { color: var(--text) !important; }
  .answer { color: var(--text); border-left: 3px solid var(--ocre); padding-left: 10px; }
  .reveal { align-self: flex-start; min-height: 40px; padding: 0 14px; }
  .recap { padding: 12px 14px; border: 1px dashed var(--ocre); border-radius: 12px; }
  .court { margin: 0; font-weight: 600; line-height: 1.45; }

  .ex { display: flex; align-items: center; gap: 12px; padding: 10px 12px; background: var(--surface); border: 1px solid var(--line); border-radius: 10px; }
  .ro { font-size: 16px; font-weight: 600; line-height: 1.5; }
  .fr { font-size: 13px; }
  .w { background: none; border: 0; padding: 0; font: inherit; color: inherit; cursor: pointer; border-bottom: 1px dotted var(--text-2); }
  .listen { flex: none; width: 40px; height: 40px; border-radius: 999px; background: var(--surface-2); border: 1px solid var(--line); display: grid; place-items: center; cursor: pointer; padding: 0; }

  .pitfall { display: flex; gap: 10px; padding: 10px 12px; background: var(--surface-2); border-radius: 10px; }
  .pitfall svg { flex: none; margin-top: 3px; }
  .mdnote { display: flex; gap: 10px; align-items: flex-start; padding: 10px 12px; border: 1px solid var(--line); border-radius: 10px; }
  .mdnote p { margin: 0; font-size: 14px; line-height: 1.45; }
  .badge { flex: none; font-size: 11px; font-weight: 700; color: #1c140c; background: var(--ocre); border-radius: 6px; padding: 1px 6px; margin-top: 2px; }

  .bottom { position: sticky; bottom: calc(var(--tabbar-h) + 8px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 6px; padding-top: 12px; background: linear-gradient(to top, var(--bg) 75%, transparent); }
  .big { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; box-shadow: 0 4px 0 rgba(0,0,0,.35); }

  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 20; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 21; max-width: 560px; margin: 0 auto; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0; padding: 10px 20px calc(24px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 12px; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; }
  .wrow { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .wt { font-family: var(--font-title); font-size: 24px; font-weight: 700; }
  .btn.secondary:disabled { opacity: .7; }
</style>
