<script lang="ts">
  import { t } from '../../i18n'
  import { tx } from '../../engine/langs'
  // G4 · Mémo (maquette validée le 2026-12-09) : les tableaux des leçons, rangés par thème,
  // chacun avec un lien vers sa leçon.
  import { liveQuery } from 'dexie'
  import { loadGrammarContext } from '../../db/grammar-data'
  import { markdownTables, themesWithLessons } from '../../engine/grammar'
  import { renderMarkdown } from '../../engine/markdown'
  import SubHead from '../progress/SubHead.svelte'
  import { previousScreen } from '../router.svelte'
  import { retourVers } from '../retour-apprendre'

  // Ouvert depuis la conjugaison : le fil d'Ariane et le repli du retour le disent.
  const venuDeConj = previousScreen().startsWith('apprendre/conjugaisons')

  const ctx = liveQuery(() => loadGrammarContext())

  let themes = $derived(
    $ctx
      ? themesWithLessons($ctx.idx)
          .map((t) => ({ ...t, sheets: t.lessons.flatMap((l) => [tx(l.body), ...(l.steps ?? []).map((st) => tx(st.body))].flatMap(markdownTables).map((md) => ({ lesson: l, md }))) }))
          .filter((t) => t.sheets.length)
      : [],
  )
  let active = $state<string | undefined>(undefined)
  let current = $derived(themes.find((t) => t.id === active) ?? themes[0])
</script>

<section>
  <SubHead title={t('memo.titre')} subtitle={venuDeConj ? `${t('apprendre.titre')} · ${t('apprendre.portes.conjugaison')}` : t('memo.sous')}
    back={venuDeConj ? '#/apprendre/conjugaisons' : '#/apprendre/grammaire'} onback={retourVers(/^apprendre(\/|$)/)} />
  {#if themes.length}
    <div class="chips" role="tablist" aria-label={t('memo.themes')}>
      {#each themes as th (th.id)}
        <button role="tab" aria-selected={current?.id === th.id} class:on={current?.id === th.id} onclick={() => (active = th.id)}>{th.title}</button>
      {/each}
    </div>
    {#if current}
      {#each current.sheets as sh}
        <div class="sheet">
          <span class="label">{tx(sh.lesson.title)}</span>
          <div class="md">{@html renderMarkdown(sh.md)}</div>
          <a href="#/apprendre/grammaire/lecon/{encodeURIComponent(sh.lesson.id)}">{t('memo.voirLecon')}</a>
        </div>
      {/each}
    {/if}
  {:else if $ctx}
    <p class="muted">{t('memo.bientot')}</p>
  {/if}
</section>

<style>
  section { display: grid; gap: 12px; }
  .chips { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 2px; }
  .chips button { flex: none; min-height: 40px; padding: 0 14px; border-radius: 999px; background: var(--surface-2); color: var(--text); border: 0; font-size: 13px; font-weight: 600; cursor: pointer; }
  .chips button.on { background: var(--ocre); color: #1c140c; }
  .sheet { display: flex; flex-direction: column; gap: 6px; }
  .sheet a { font-size: 13px; font-weight: 600; text-decoration: none; align-self: flex-start; min-height: 32px; display: flex; align-items: center; }
  .label { font-size: 13px; font-weight: 700; color: var(--text-2); }
  .md :global(table) { width: 100%; border-collapse: collapse; background: var(--surface); border: 0; border-radius: 10px; overflow: hidden; font-size: 14px; }
  .md :global(th), .md :global(td) { text-align: left; padding: 7px 8px; border-top: 1px solid var(--line); vertical-align: top; }
  .md :global(thead th) { border-top: 0; font-size: 12px; color: var(--text-2); font-weight: 600; }
  .md :global(tbody th) { font-size: 13px; color: var(--text-2); font-weight: 500; }
  .md :global(strong) { color: var(--ocre); }
</style>
