<script lang="ts">
  import { t } from '../../i18n'
  import { getTargetLang, quoted, tx } from '../../engine/langs'
  import { placementFor } from '../../engine/placement'
  import { endFlow } from '../jour/apprendre'
  // L0 · Apprendre en « escalier » (choisi par Léo le 2026-12-19, planche « Réviser et Apprendre ») :
  // sélecteur Grammaire / Conjugaisons, puis la leçon du jour en 3 marches (comprendre, s'exercer, défi du thème).
  // Toutes les leçons restent à portée, repliées dessous.
  import { liveQuery } from 'dexie'
  import type { Snippet } from 'svelte'
  import { db } from '../../db/db'
  import { loadGrammarContext } from '../../db/grammar-data'
  import { recommendLesson, themeOfLesson, themesWithLessons } from '../../engine/grammar'
  import { bossAchievement, BOSS_QUESTIONS, GRAM_BOSSES } from '../../engine/boss'
  import { lessonOfDay, stepsDone } from '../../engine/escalier'
  import { go } from '../router.svelte'
  import { bossSprite } from '../voyage/assets'
  import Cigogne from '../Cigogne.svelte'
  import Escalier, { type Marche } from '../escalier/Escalier.svelte'
  import Anneau from '../escalier/Anneau.svelte'
  import PliIco from '../escalier/PliIco.svelte'
  import { anneau, escalier, isMarked, lockLesson, mark, today } from '../escalier/jour.svelte'
  import Bientot from './Bientot.svelte'

  let { side = 'grammaire', conjugaisons }: { side?: 'grammaire' | 'conjugaisons'; conjugaisons?: Snippet } = $props()

  const ctx = liveQuery(() => loadGrammarContext())
  const bossWins = liveQuery(async () => {
    const got = await db.achievements.bulkGet(GRAM_BOSSES.map((b) => bossAchievement(b.id)))
    return new Set(GRAM_BOSSES.filter((_, i) => !!got[i]).map((b) => b.id))
  })
  let allOpen = $state(false)

  let view = $derived.by(() => {
    const c = $ctx
    if (!c) return null
    const themes = themesWithLessons(c.idx).map((th) => ({
      ...th,
      states: th.lessons.map((l) => c.progress.get(l.id)?.state ?? 'nouvelle'),
      levels: levelRange(th.lessons.map((l) => l.level)),
    }))
    const acquired = themes.reduce((n, th) => n + th.states.filter((s) => s === 'acquise' || s === 'arevoir').length, 0)
    const reco = recommendLesson(c.idx, c.progress, c.misses, placementFor(c.profile, getTargetLang())?.level)
    const id = lessonOfDay(escalier.lesson, today(), reco?.lesson.id, (x) => c.idx.lessonById.has(x))
    const lesson = id ? c.idx.lessonById.get(id) : undefined
    return {
      themes, acquired, total: c.idx.lessons.length, lesson,
      reason: lesson && reco?.lesson.id === lesson.id ? reco.reason : t('apprendre.leconDuJour'),
      progress: lesson ? c.progress.get(lesson.id) : undefined,
    }
  })

  // La leçon du jour reste en place toute la journée, pour que ses marches puissent toutes se cocher.
  $effect(() => {
    const id = view?.lesson?.id
    if (id && escalier.lesson?.id !== id) lockLesson(id)
  })

  function levelRange(levels: string[]): string {
    const order = ['B1', 'B1+', 'B2', 'B2+', 'C1']
    const sorted = [...new Set(levels)].sort((a, b) => order.indexOf(a) - order.indexOf(b))
    const lo = sorted[0]?.replace('+', '')
    const hi = sorted.at(-1)?.replace('+', '')
    return lo === hi ? (lo ?? '') : `${lo} → ${hi}`
  }

  // Le boss dont la liste de leçons contient celle-ci ; à défaut, un boss du même thème.
  let boss = $derived(
    view?.lesson ? (GRAM_BOSSES.find((b) => b.lessons.includes(view!.lesson!.id)) ?? GRAM_BOSSES.find((b) => themeOfLesson(b.lessons[0]) === themeOfLesson(view!.lesson!.id))) : undefined,
  )

  let steps = $derived.by((): Marche[] => {
    const l = view?.lesson
    const p = view?.progress
    if (!l || !p) return []
    const n = l.exercises.length
    const id = encodeURIComponent(l.id)
    const out: Marche[] = [
      {
        title: t('apprendre.comprendre.titre'),
        sub: t('apprendre.comprendre.sous'),
        doneSub: t('apprendre.comprendre.fait'),
        done: p.state !== 'nouvelle' || isMarked(`lu:${l.id}`),
        body: lessonBody,
        cta: t('apprendre.comprendre.cta'),
        minutes: t('apprendre.minutes', { min: 2 }),
        onGo: () => { mark(`lu:${l.id}`); go('apprendre', `grammaire/lecon/${id}`) },
      },
      p.state === 'arevoir'
        ? {
            title: t('apprendre.revoir.titre'), sub: t('apprendre.revoir.sous'), done: false, body: practiceBody,
            cta: t('apprendre.revoir.cta'), minutes: t('apprendre.minutes', { min: 2 }),
            onGo: () => go('apprendre', `grammaire/rappel/${id}`),
          }
        : {
            title: t('apprendre.exercer.titre'),
            sub: p.done ? t('apprendre.exercer.faits', { done: p.done, n }) : t('apprendre.exercer.nombre', { n }),
            doneSub: t('apprendre.exercer.acquise'),
            done: p.state === 'acquise',
            body: practiceBody,
            cta: t('apprendre.exercer.cta', { n }),
            minutes: t('apprendre.minutes', { min: Math.max(2, Math.round((n * 40) / 60)) }),
            onGo: () => go('apprendre', `grammaire/exercices/${id}`),
          },
    ]
    if (boss) {
      out.push({
        title: t('apprendre.defi.titre', { nom: boss.name }),
        sub: t('apprendre.defi.sous', { n: BOSS_QUESTIONS }),
        doneSub: t('apprendre.defi.vaincu', { nom: boss.name }),
        done: !!$bossWins?.has(boss.id),
        body: bossBody,
        cta: t('apprendre.defi.cta', { nom: boss.name }),
        minutes: t('apprendre.minutes', { min: 4 }),
        onGo: () => go('apprendre', `grammaire/boss/${boss!.id}`),
      })
    }
    return out
  })
  let k = $derived(stepsDone(steps.map((s) => s.done)))

  function pick(s: 'grammaire' | 'conjugaisons') {
    go('apprendre', s === 'grammaire' ? '' : 'conjugaisons')
  }
  // Arrivée normale dans Apprendre : on sort du fil « Aujourd'hui ».
  endFlow()
</script>

<section>
  <header class="top">
    <div>
      <h1>{t('apprendre.titre')}</h1>
      {#if side === 'grammaire'}
        <p class="sub muted">{steps.length && k >= steps.length ? t('apprendre.sousTitre.fait') : t('apprendre.sousTitre.etapes', { n: steps.length || 3 })}</p>
      {:else if anneau.n}
        <p class="sub muted">{anneau.sub}</p>
      {/if}
    </div>
    {#if side === 'grammaire' && steps.length}
      <Anneau {k} n={steps.length} />
    {:else if side === 'conjugaisons' && anneau.n}
      <Anneau k={anneau.k} n={anneau.n} />
    {/if}
  </header>

  <div class="seg" role="tablist" aria-label={t('apprendre.onglets.label')}>
    <button role="tab" aria-selected={side === 'grammaire'} class:on={side === 'grammaire'} onclick={() => pick('grammaire')}>{t('apprendre.onglets.grammaire')}</button>
    <button role="tab" aria-selected={side === 'conjugaisons'} class:on={side === 'conjugaisons'} onclick={() => pick('conjugaisons')}>{t('apprendre.onglets.conjugaisons')}</button>
  </div>

  {#if side === 'conjugaisons'}
    {#if conjugaisons}
      {@render conjugaisons()}
    {:else}
      <Bientot titre={t('apprendre.bientot.titre')} phase={t('apprendre.bientot.phase')} contenu={[t('apprendre.bientot.contenu1'), t('apprendre.bientot.contenu2'), t('apprendre.bientot.contenu3')]} />
    {/if}
  {:else if view}
    {#if view.lesson}
      {#key view.lesson.id}<Escalier {steps} {fini} />{/key}
    {:else if view.total}
      <div class="card done-all">
        <Cigogne humeur="fiere" taille={88} />
        <b>{t('apprendre.toutesAcquises.titre')}</b>
        <span class="muted">{t('apprendre.toutesAcquises.texte')}</span>
      </div>
    {:else}
      <p class="muted">{t('apprendre.aucuneLecon')}</p>
    {/if}

    {#if view.themes.length}
      <h2 class="sec">{t('apprendre.plus.titre')}</h2>
      <button class="all" aria-expanded={allOpen} onclick={() => (allOpen = !allOpen)}>
        <span class="ico"><PliIco name="livre" size={26} /></span>
        <span class="grow"><span class="t">{t('apprendre.plus.toutes')}</span>
          <span class="s muted">{t('apprendre.plus.bilan', { n: view.acquired, total: view.total, themes: view.themes.length })}</span></span>
        <svg class="chev" class:on={allOpen} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
      </button>
      {#if allOpen}
        <div class="card list">
          {#each view.themes as th, i (th.id)}
            {#if i}<div class="sep"></div>{/if}
            <a class="row" href="#/apprendre/grammaire/theme/{th.id}">
              <span class="grow"><span class="t">{th.title}</span>{#if th.levels !== 'B1'}<span class="s muted">{th.levels}</span>{/if}</span>
              <span class="dots" aria-label={t('apprendre.plus.avancement', { n: th.states.filter((s) => s === 'acquise' || s === 'arevoir').length, total: th.lessons.length })}>
                {#each th.states as s}<i class:on={s === 'acquise' || s === 'arevoir'} class:half={s === 'encours'}></i>{/each}
              </span>
              <svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
            </a>
          {/each}
        </div>
      {/if}
      <div class="chips"><a class="chip" href="#/apprendre/grammaire/memo">{t('apprendre.memo')}</a></div>
    {/if}
  {/if}
</section>

{#snippet lessonBody()}
  {#if view?.lesson}
    <p class="lt">{tx(view.lesson.title)}{#if view.lesson.level !== 'B1'} <span class="badge">{view.lesson.level}</span>{/if}</p>
    {#if view.lesson.teaser}<p lang="ro" class="ro">{view.lesson.teaser}</p>{/if}
    <p class="note muted">{view.reason}</p>
  {/if}
{/snippet}

{#snippet practiceBody()}
  {#if view?.lesson}
    <p class="lt">{view.progress?.state === 'arevoir' ? t('apprendre.corps.rappel') : t('apprendre.corps.aToi')}</p>
    <p class="note muted">{view.progress?.state === 'arevoir' ? t('apprendre.corps.rappelTexte') : t('apprendre.corps.aToiTexte')}</p>
  {/if}
{/snippet}

{#snippet bossBody()}
  {#if boss}
    <div class="boss">
      <img src={bossSprite(boss.id, $bossWins?.has(boss.id) ? 'vaincu' : 'defi')} alt="" width="64" height="68" />
      <span><b>{boss.title}</b><span lang="ro" class="ro">{quoted(boss.intro.ro)}</span></span>
    </div>
  {/if}
{/snippet}

{#snippet fini()}
  <Cigogne humeur="fiere" taille={96} />
  <b class="bravo">{t('apprendre.fini.bravo')}</b>
  <p class="note muted">{t('apprendre.fini.texte')}</p>
  <button class="btn secondary again" onclick={() => lockLesson(undefined)}>{t('apprendre.fini.suivante')}</button>
{/snippet}

<style>
  section { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0; }
  .top { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; }
  .top h1 { margin: 0; font-size: 28px; font-weight: 800; }
  .sub { margin: 2px 0 0; font-size: 14px; }
  .seg { display: flex; background: var(--surface); border-radius: 999px; padding: 4px; margin-top: 16px; }
  .seg button { flex: 1; min-height: 44px; border: 0; border-radius: 999px; background: transparent; color: var(--text-2); font-size: 15px; font-weight: 700; cursor: pointer; }
  .seg button.on { background: var(--text); color: var(--bg); }
  .lt { margin: 0; font-size: 19px; font-weight: 800; line-height: 1.25; }
  .ro { display: block; margin: 0; font-size: 14px; font-weight: 700; color: var(--ocre); }
  .note { margin: 0; font-size: 14px; }
  .badge { font-size: 12px; font-weight: 700; color: var(--text-2); vertical-align: middle; }
  .boss { display: flex; align-items: center; gap: 12px; }
  .boss b { display: block; font-size: 16px; }
  .boss img { flex: none; }
  .bravo { font-size: 19px; }
  .again { min-height: 44px; margin-top: 6px; }
  .done-all { margin-top: 18px; display: grid; justify-items: center; text-align: center; gap: 6px; }
  .sec { font-size: 13px; font-weight: 800; color: var(--text-2); margin: 26px 2px 8px; }
  .all { display: flex; align-items: center; gap: 12px; width: 100%; background: var(--surface); border: 1px solid var(--card-line, var(--line)); border-radius: 18px; padding: 10px 14px; min-height: 60px; text-align: left; color: var(--text); cursor: pointer; }
  .ico { width: 40px; height: 40px; flex: none; border-radius: 12px; background: var(--surface-2); display: grid; place-items: center; }
  .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .t { font-size: 15.5px; font-weight: 700; }
  .s { font-size: 13px; }
  .chev { flex: none; color: var(--text-2); transition: transform .2s; }
  .chev.on { transform: rotate(90deg); }
  .list { padding: 0; margin-top: 8px; }
  .sep { height: 1px; background: var(--line); margin: 0 14px; }
  .row { display: flex; align-items: center; gap: 12px; padding: 10px 14px; text-decoration: none; color: var(--text); min-height: 56px; }
  .dots { display: flex; gap: 4px; flex: none; }
  .dots i { width: 9px; height: 9px; border-radius: 50%; background: var(--surface-2); display: block; }
  .dots i.half { background: color-mix(in srgb, var(--ocre) 45%, var(--surface-2)); }
  .dots i.on { background: var(--ocre); }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
  .chip { display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 999px; box-shadow: inset 0 0 0 1.5px var(--chip-line); text-decoration: none; color: var(--text); font-weight: 700; font-size: 14px; }
</style>
