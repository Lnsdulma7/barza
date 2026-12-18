<script lang="ts">
  import { endFlow } from '../jour/apprendre'
  // L0 · Apprendre (maquette validée le 2026-12-09) : sélecteur Grammaire / Conjugaisons commun aux deux fils,
  // puis, côté Grammaire, la leçon conseillée et les thèmes avec leur avancement.
  import { liveQuery } from 'dexie'
  import type { Snippet } from 'svelte'
  import { loadGrammarContext } from '../../db/grammar-data'
  import { lessonMinutes, recommendLesson, themesWithLessons } from '../../engine/grammar'
  import { go } from '../router.svelte'
  import Bientot from './Bientot.svelte'

  let { side = 'grammaire', conjugaisons }: { side?: 'grammaire' | 'conjugaisons'; conjugaisons?: Snippet } = $props()

  const ctx = liveQuery(() => loadGrammarContext())

  let view = $derived.by(() => {
    const c = $ctx
    if (!c) return null
    const themes = themesWithLessons(c.idx).map((t) => ({
      ...t,
      acquired: t.lessons.filter((l) => c.progress.get(l.id)?.state === 'acquise' || c.progress.get(l.id)?.state === 'arevoir').length,
      levels: levelRange(t.lessons.map((l) => l.level)),
    }))
    const acquired = themes.reduce((n, t) => n + t.acquired, 0)
    return { themes, acquired, total: c.idx.lessons.length, reco: recommendLesson(c.idx, c.progress, c.misses, c.profile.placement?.level) }
  })

  function levelRange(levels: string[]): string {
    const order = ['B1', 'B1+', 'B2', 'B2+', 'C1']
    const sorted = [...new Set(levels)].sort((a, b) => order.indexOf(a) - order.indexOf(b))
    const lo = sorted[0]?.replace('+', '')
    const hi = sorted.at(-1)?.replace('+', '')
    return lo === hi ? (lo ?? '') : `${lo} → ${hi}`
  }

  function pick(s: 'grammaire' | 'conjugaisons') {
    go('apprendre', s === 'grammaire' ? '' : 'conjugaisons')
  }
  // Arrivée normale dans Apprendre : on sort du fil « Aujourd'hui ».
  endFlow()
</script>

<section>
  <header>
    {#if side === 'grammaire' && view}
      <span class="muted small">{view.acquired} leçon{view.acquired > 1 ? 's' : ''} acquise{view.acquired > 1 ? 's' : ''} sur {view.total}</span>
    {/if}
    <h1>Apprendre</h1>
  </header>

  <div class="seg" role="tablist" aria-label="Grammaire ou conjugaisons">
    <button role="tab" aria-selected={side === 'grammaire'} class:on={side === 'grammaire'} onclick={() => pick('grammaire')}>Grammaire</button>
    <button role="tab" aria-selected={side === 'conjugaisons'} class:on={side === 'conjugaisons'} onclick={() => pick('conjugaisons')}>Conjugaisons</button>
  </div>
  <div class="frise" aria-hidden="true"></div>

  {#if side === 'conjugaisons'}
    {#if conjugaisons}
      {@render conjugaisons()}
    {:else}
      <Bientot titre="Conjugaisons" phase="phase 3" contenu={['Verbe du jour et 7 modes d’entraînement', 'Dictionnaire de verbes', 'Boss des irréguliers']} />
    {/if}
  {:else if view}
    {#if view.reco}
      {@const r = view.reco}
      <div class="card reco">
        <span class="label">Leçon conseillée</span>
        <div class="reco-title">
          <span class="t">{r.lesson.title}</span>
          {#if r.lesson.level !== 'B1'}<span class="badge">{r.lesson.level}</span>{/if}
        </div>
        {#if r.lesson.teaser}<span lang="ro" class="teaser">{r.lesson.teaser}</span>{/if}
        <span class="why muted">{r.reason}</span>
        {#if $ctx?.progress.get(r.lesson.id)?.state === 'arevoir'}
          <button class="btn block go braise" onclick={() => go('apprendre', `grammaire/rappel/${encodeURIComponent(r.lesson.id)}`)}>Réviser · 3 exercices</button>
        {:else}
          <button class="btn block go braise" onclick={() => go('apprendre', `grammaire/lecon/${encodeURIComponent(r.lesson.id)}`)}>
            Commencer · {lessonMinutes(r.lesson)} min
          </button>
        {/if}
      </div>
    {:else if view.total}
      <div class="card reco">
        <span class="label">Bravo</span>
        <span>Toutes les leçons disponibles sont acquises. Les prochaines arrivent avec les mises à jour.</span>
      </div>
    {/if}

    <div class="list-head">
      <span class="label sec">Thèmes</span>
      <a href="#/apprendre/grammaire/memo">Mémo des tableaux <span aria-hidden="true">›</span></a>
    </div>
    {#if view.themes.length}
      <div class="card list">
        {#each view.themes as t, i (t.id)}
          {#if i}<div class="sep"></div>{/if}
          <a class="row" href="#/apprendre/grammaire/theme/{t.id}">
            <span class="grow">
              <span class="name"><span>{t.title}</span>{#if t.levels !== 'B1'}<span class="badge">{t.levels}</span>{/if}</span>
              <span class="bar" aria-hidden="true"><span style:width="{(t.acquired / t.lessons.length) * 100}%"></span></span>
            </span>
            <span class="num muted">{t.acquired}/{t.lessons.length}</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
          </a>
        {/each}
      </div>
      <p class="muted small">Prochains thèmes : noms et articles, adjectifs, syntaxe et négation.</p>
    {:else}
      <p class="muted">Aucune leçon installée pour l’instant.</p>
    {/if}
  {/if}
</section>

<style>
  section { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
  header { display: flex; flex-direction: column; gap: 2px; }
  header h1 { margin: 0; font-size: 28px; font-weight: 700; }
  .small { font-size: 13px; }
  .seg { display: flex; background: var(--surface); border: 0; border-radius: 10px; padding: 4px; }
  .seg button { flex: 1; min-height: 44px; border: 0; border-radius: 10px; background: transparent; color: var(--text-2); font-size: 15px; font-weight: 600; cursor: pointer; }
  .seg button.on { background: var(--accent-btn); color: #fff; font-weight: 700; }
  .label { font-size: 13px; font-weight: 700; color: var(--text-2); }
  .label.sec { font-size: 17px; color: var(--text); }
  .reco { display: flex; flex-direction: column; gap: 8px; padding: 14px; }
  .reco-title { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .reco-title .t { font-family: var(--font-title); font-size: 20px; font-weight: 700; line-height: 1.25; }
  .teaser { font-size: 14px; font-weight: 600; color: var(--ocre); }
  .why { font-size: 13px; }
  .go { min-height: 52px; font-family: var(--font-title); font-size: 18px; font-weight: 700; }
  .badge { font-size: 11px; font-weight: 700; color: var(--text-2); border: 0; border-radius: 10px; padding: 1px 6px; white-space: nowrap; }
  .list-head { display: flex; justify-content: space-between; align-items: baseline; margin-top: 4px; }
  .list-head a { font-size: 13px; font-weight: 600; text-decoration: none; min-height: 44px; display: flex; align-items: center; gap: 4px; }
  .list { padding: 0; }
  .sep { height: 1px; background: var(--line); margin: 0 14px; }
  .row { display: flex; align-items: center; gap: 12px; padding: 12px 14px; text-decoration: none; color: var(--text); min-height: 56px; }
  .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
  .name { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 600; }
  .bar { height: 6px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .bar span { display: block; height: 100%; background: var(--ocre); }
  .num { font-size: 13px; font-weight: 600; }
</style>
