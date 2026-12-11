<script lang="ts">
  // G4 · Mémo (maquette validée le 2026-12-09) : les tableaux des leçons, rangés par thème,
  // chacun avec un lien vers sa leçon.
  import { liveQuery } from 'dexie'
  import { loadGrammarContext } from '../../db/grammar-data'
  import { markdownTables, themesWithLessons } from '../../engine/grammar'
  import { renderMarkdown } from '../../engine/markdown'
  import SubHead from '../progress/SubHead.svelte'

  const ctx = liveQuery(() => loadGrammarContext())

  let themes = $derived(
    $ctx
      ? themesWithLessons($ctx.idx)
          .map((t) => ({ ...t, sheets: t.lessons.flatMap((l) => [l.body, ...(l.steps ?? []).map((st) => st.body)].flatMap(markdownTables).map((md) => ({ lesson: l, md }))) }))
          .filter((t) => t.sheets.length)
      : [],
  )
  let active = $state<string | undefined>(undefined)
  let current = $derived(themes.find((t) => t.id === active) ?? themes[0])
</script>

<section>
  <SubHead title="Mémo" subtitle="Apprendre · Grammaire" back="#/apprendre" />
  {#if themes.length}
    <div class="chips" role="tablist" aria-label="Thèmes">
      {#each themes as t (t.id)}
        <button role="tab" aria-selected={current?.id === t.id} class:on={current?.id === t.id} onclick={() => (active = t.id)}>{t.title}</button>
      {/each}
    </div>
    {#if current}
      {#each current.sheets as sh}
        <div class="sheet">
          <span class="label">{sh.lesson.title}</span>
          <div class="md">{@html renderMarkdown(sh.md)}</div>
          <a href="#/apprendre/grammaire/lecon/{encodeURIComponent(sh.lesson.id)}">Voir la leçon →</a>
        </div>
      {/each}
    {/if}
  {:else if $ctx}
    <p class="muted">Les tableaux arriveront avec les leçons.</p>
  {/if}
</section>

<style>
  section { display: grid; gap: 12px; }
  .chips { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 2px; }
  .chips button { flex: none; min-height: 40px; padding: 0 14px; border-radius: 999px; background: var(--surface-2); color: var(--text); border: 1px solid var(--line); font-size: 13px; font-weight: 600; cursor: pointer; }
  .chips button.on { background: var(--ocre); color: #1c140c; border-color: var(--ocre); }
  .sheet { display: flex; flex-direction: column; gap: 6px; }
  .sheet a { font-size: 13px; font-weight: 600; text-decoration: none; align-self: flex-start; min-height: 32px; display: flex; align-items: center; }
  .label { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
  .md :global(table) { width: 100%; border-collapse: collapse; background: var(--surface); border: 1px solid var(--line); border-radius: 10px; overflow: hidden; font-size: 14px; }
  .md :global(th), .md :global(td) { text-align: left; padding: 7px 8px; border-top: 1px solid var(--line); vertical-align: top; }
  .md :global(thead th) { border-top: 0; font-size: 12px; color: var(--text-2); font-weight: 600; }
  .md :global(tbody th) { font-size: 13px; color: var(--text-2); font-weight: 500; }
  .md :global(strong) { color: var(--ocre); }
</style>
