<script lang="ts">
  // G1 · Thème de grammaire (maquette validée le 2026-12-09) : leçons du thème et leur état.
  import { liveQuery } from 'dexie'
  import { loadGrammarContext } from '../../db/grammar-data'
  import { GRAM_THEMES, themeOfLesson, themeTitle, type LessonState } from '../../engine/grammar'
  import SubHead from '../progress/SubHead.svelte'
  import { GRAM_BOSSES } from '../../engine/boss'
  import { bossSprite } from '../voyage/assets'

  let { themeId }: { themeId: string } = $props()

  const ctx = liveQuery(() => loadGrammarContext())

  const STATES: Record<LessonState, { label: string; tone: string }> = {
    nouvelle: { label: 'Nouvelle', tone: '' },
    encours: { label: 'En cours', tone: '' },
    acquise: { label: 'Acquise', tone: 'ocre' },
    arevoir: { label: 'À revoir', tone: 'red' },
  }

  let view = $derived.by(() => {
    const c = $ctx
    if (!c) return null
    const lessons = c.idx.lessons.filter((l) => themeOfLesson(l.id) === themeId).map((l) => ({ lesson: l, p: c.progress.get(l.id)! }))
    const acquired = lessons.filter((x) => x.p.state === 'acquise' || x.p.state === 'arevoir').length
    return { lessons, acquired }
  })
  let theme = $derived(GRAM_THEMES.find((t) => t.id === themeId))
  // v0.14 : boss jouables (Zmeul pour les cas, Păcală pour les pronoms).
  let boss = $derived(GRAM_BOSSES.find((b) => themeOfLesson(b.lessons[0]) === themeId))
</script>

<section>
  <SubHead title={themeTitle(themeId)} subtitle="Apprendre · Grammaire" back="#/apprendre" />
  {#if view}
    <div class="intro">
      {#if theme}<p class="muted">{theme.summary}</p>{/if}
      <span class="muted small">{view.acquired} leçon{view.acquired > 1 ? 's' : ''} acquise{view.acquired > 1 ? 's' : ''} sur {view.lessons.length}</span>
      <span class="bar" aria-hidden="true"><span style:width="{(view.acquired / Math.max(1, view.lessons.length)) * 100}%"></span></span>
    </div>

    {#each view.lessons as { lesson, p }, i (lesson.id)}
      {@const s = STATES[p.state]}
      <a class="card row" href="#/apprendre/grammaire/lecon/{encodeURIComponent(lesson.id)}">
        {#if p.state === 'acquise'}
          <span class="ring done" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1c140c" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>
          </span>
        {:else}
          <span class="ring" aria-hidden="true" style:--deg="{p.score * 360}deg" class:due={p.state === 'arevoir'}><span>{i + 1}</span></span>
        {/if}
        <span class="grow">
          <span class="t">{lesson.title}</span>
          {#if lesson.teaser}<span lang="ro" class="teaser muted">{lesson.teaser}</span>{/if}
          <span class="badges"><span class="badge">{lesson.level}</span><span class="badge {s.tone}">{s.label}{p.state === 'encours' ? ` · ${Math.round(p.score * 100)} %` : ''}</span></span>
        </span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
      </a>
    {/each}

    {#if boss}
    <a class="boss open" href="#/apprendre/grammaire/boss/{boss.id}">
      <img src={bossSprite(boss.id)} alt="" width="34" height="38" />
      <span class="grow"><span class="t small">Boss : {boss.name}</span><span class="muted xs">Étape {boss.stageName} · 15 questions mélangées</span></span>
      <span class="badge ocre">ouvert</span>
    </a>
    {:else}
    <div class="boss">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h14v6a7 7 0 0 1-14 0z"/><path d="M9 21h6"/><path d="M12 17v4"/></svg>
      <span class="grow"><span class="t small">Boss du thème</span><span class="muted xs">Arrivera avec les leçons de ce thème</span></span>
      <span class="badge">bientôt</span>
    </div>
    {/if}
  {/if}
</section>

<style>
  section { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; }
  .intro { display: flex; flex-direction: column; gap: 6px; padding-top: 4px; }
  .intro p { margin: 0; font-size: 14px; line-height: 1.45; }
  .small { font-size: 13px; }
  .xs { font-size: 12px; }
  .bar { display: block; height: 6px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .bar span { display: block; height: 100%; background: var(--ocre); }
  .row { display: flex; align-items: center; gap: 12px; padding: 12px 14px; text-decoration: none; color: var(--text); }
  .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
  .t { font-size: 15px; font-weight: 600; line-height: 1.3; }
  .teaser { font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .badges { display: flex; gap: 6px; }
  .badge { font-size: 11px; font-weight: 700; color: var(--text-2); border: 1px solid var(--line); border-radius: 6px; padding: 1px 6px; white-space: nowrap; }
  .badge.ocre { background: var(--ocre); color: #1c140c; border-color: var(--ocre); }
  .badge.red { color: var(--accent); border-color: var(--accent); }
  .ring { flex: none; width: 34px; height: 34px; border-radius: 999px; display: grid; place-items: center; background: conic-gradient(var(--ocre) var(--deg, 0deg), var(--surface-2) 0); }
  .ring.due { background: conic-gradient(var(--accent) var(--deg, 0deg), var(--surface-2) 0); }
  .ring > span { width: 26px; height: 26px; border-radius: 999px; background: var(--surface); display: grid; place-items: center; font-size: 12px; font-weight: 700; color: var(--text-2); }
  .ring.done { background: var(--ocre); }
  .boss.open { opacity: 1; border: 1px solid var(--ocre); text-decoration: none; color: var(--text); }
  .boss img { image-rendering: pixelated; }
  .boss { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border: 1px dashed var(--line); border-radius: 12px; opacity: .75; margin-top: 6px; }
</style>
