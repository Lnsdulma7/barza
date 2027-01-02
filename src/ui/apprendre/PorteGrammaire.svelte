<script lang="ts">
  // Porte Grammaire : la leçon du jour en carte rouge, puis le programme par thèmes (le thème en cours est ouvert).
  import { liveQuery } from 'dexie'
  import { t } from '../../i18n'
  import { tx } from '../../engine/langs'
  import { themesWithLessons, themeOfLesson } from '../../engine/grammar'
  import { BOSS_QUESTIONS, GRAM_BOSSES, bossAchievement } from '../../engine/boss'
  import { nextLessonStep } from '../../engine/portes'
  import { db } from '../../db/db'
  import { loadGrammarContext } from '../../db/grammar-data'
  import { go } from '../router.svelte'
  import { bossSprite } from '../voyage/assets'
  import SubHead from '../progress/SubHead.svelte'
  import Cigogne from '../Cigogne.svelte'
  import { lockLesson } from '../escalier/jour.svelte'
  import { leconDuJour } from './leconDuJour'
  import Ligne from './Ligne.svelte'
  import { programme } from './programme.svelte'

  const ctx = liveQuery(() => loadGrammarContext())
  const bossWins = liveQuery(async () => {
    const got = await db.achievements.bulkGet(GRAM_BOSSES.map((b) => bossAchievement(b.id)))
    return new Set(GRAM_BOSSES.filter((_, i) => !!got[i]).map((b) => b.id))
  })

  let view = $derived.by(() => {
    const c = $ctx
    if (!c) return null
    const done = (id: string) => ['acquise', 'arevoir'].includes(c.progress.get(id)?.state ?? '')
    const themes = themesWithLessons(c.idx).map((th) => ({ ...th, done: th.lessons.filter((l) => done(l.id)).length }))
    const { lesson, progress } = leconDuJour(c)
    return { themes, acquired: themes.reduce((n, th) => n + th.done, 0), total: c.idx.lessons.length, lesson, p: progress, progressOf: (id: string) => c.progress.get(id) }
  })
  let current = $derived(view?.lesson ? themeOfLesson(view.lesson.id) : null)
  let open = $derived(programme.theme ?? current)

  const L = $derived(view?.lesson)
  function go1() {
    if (!L || !view?.p) return
    const id = encodeURIComponent(L.id)
    const step = nextLessonStep(view.p.state)
    go('apprendre', step === 'lecon' ? `grammaire/lecon/${id}` : step === 'rappel' ? `grammaire/rappel/${id}` : `grammaire/exercices/${id}`)
  }
  let n = $derived(L?.exercises.length ?? 0)
  let minutes = $derived(Math.max(3, Math.round(2 + (n * 40) / 60)))
  let sub = $derived(
    !view?.p ? '' : view.p.state === 'nouvelle' ? t('apprendre.gramPage.nouvelle') : view.p.state === 'arevoir' ? t('apprendre.gramPage.arevoir')
      : view.p.state === 'acquise' ? t('apprendre.gramPage.acquise') : t('apprendre.gramPage.reprise', { done: Math.min(n, (view.p.done ?? 0) + 1), n }),
  )
  let lu = $derived(!!view?.p && view.p.state !== 'nouvelle')
  let fill = $derived(n ? Math.round(((view?.p?.done ?? 0) / n) * 100) : 0)
  // Le « ? » ou « ! » français ne reste jamais seul à la ligne.
  const insecable = (s: string) => s.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
  const bossOf = (themeId: string) => GRAM_BOSSES.find((b) => b.lessons.some((l) => themeOfLesson(l) === themeId))
</script>

{#snippet fleche()}
  <svg class="go-l" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
{/snippet}

<section>
  <SubHead title={t('apprendre.portes.grammaire')} subtitle={view ? t('apprendre.portes.leconsAcquises', { n: view.acquired, total: view.total }) : ''} back="#/apprendre" />

  {#if view}
    {#if L && view.p}
      <button class="hero" onclick={go1}>
        <span class="hk">{t('apprendre.gramPage.kicker', { min: minutes })}</span>
        <span class="gauge" aria-hidden="true"><span><i style:width="{lu ? 100 : 0}%"></i></span><span><i style:width="{fill}%"></i></span></span>
        <span class="ht">{insecable(tx(L.title))}</span>
        <span class="hs">{sub}</span>
        <span class="chips" aria-hidden="true"><span class:ok={lu}>{lu ? '✓ ' : ''}{t('apprendre.gramPage.lecon')}</span><span class:on={lu}>{t('apprendre.gramPage.exercices')}</span></span>
        <span class="go" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
      </button>
    {:else if view.total}
      <div class="card done-all">
        <Cigogne humeur="fiere" taille={88} />
        <b>{t('apprendre.toutesAcquises.titre')}</b>
        <span class="muted">{t('apprendre.toutesAcquises.texte')}</span>
        <button class="btn secondary" onclick={() => lockLesson(undefined)}>{t('apprendre.fini.suivante')}</button>
      </div>
    {:else}
      <p class="muted">{t('apprendre.aucuneLecon')}</p>
    {/if}

    {#if view.themes.length}
      <h2 class="sec">{t('apprendre.gramPage.programme')}</h2>
      <div class="card prog">
        {#each view.themes as th (th.id)}
          {@const full = th.done === th.lessons.length}
          <div class="chap" class:open={open === th.id}>
            <button class="ch" aria-expanded={open === th.id} onclick={() => (programme.theme = open === th.id ? '' : th.id)}>
              <span class="grow"><span class="t">{th.title}</span><span class="s">{full ? t('apprendre.gramPage.acquis') : t('apprendre.gramPage.sur', { done: th.done, total: th.lessons.length })}</span></span>
              <span class="dots" aria-hidden="true">{#each th.lessons as l (l.id)}{@const s = view.progressOf(l.id)?.state}<i class:on={s === 'acquise' || s === 'arevoir'} class:half={s === 'encours' || l.id === L?.id}></i>{/each}</span>
              <svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
            </button>
            {#if open === th.id}
              <div class="lecs">
                {#each th.lessons as l, i (l.id)}
                  {@const s = view.progressOf(l.id)?.state}
                  {@const ok = s === 'acquise' || s === 'arevoir'}
                  <a class="lec" class:cur={!ok && l.id === L?.id} href="#/apprendre/grammaire/lecon/{encodeURIComponent(l.id)}">
                    <span class="pt" class:ok class:cur={!ok && l.id === L?.id}>
                      {#if ok}<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>{:else}{i + 1}{/if}
                    </span>
                    <span class="grow"><span class="t">{insecable(tx(l.title))}</span>{#if l.teaser}<span lang="ro" class="ro">{l.teaser}</span>{/if}</span>
                    {#if !ok && l.id === L?.id}<span class="now">{t('apprendre.gramPage.enCours')}</span>{/if}
                    {@render fleche()}
                  </a>
                {/each}
                {#each [bossOf(th.id)] as b}
                  {#if b}
                    <a class="lec bossl" href="#/apprendre/grammaire/boss/{b.id}">
                      <span class="pt" class:ok={$bossWins?.has(b.id)}>{#if $bossWins?.has(b.id)}<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>{/if}</span>
                      <span class="grow"><span class="t">{t('apprendre.gramPage.defi', { nom: b.name })}</span><span class="s">{t('apprendre.gramPage.defiSous', { n: BOSS_QUESTIONS })}</span></span>
                      <img src={bossSprite(b.id, $bossWins?.has(b.id) ? 'vaincu' : 'defi')} alt="" width="40" height="44" />
                      {@render fleche()}
                    </a>
                  {/if}
                {/each}
              </div>
            {/if}
          </div>
        {/each}
      </div>
      <div class="card list"><Ligne icone="tableau" titre={t('apprendre.portes.memo')} sous={t('apprendre.portes.memoSous')} href="#/apprendre/grammaire/memo" /></div>
      <p class="nota muted">{t('apprendre.gramPage.note')}</p>
    {/if}
  {/if}
</section>

<style>
  section { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0; }
  .hero { display: flex; flex-direction: column; gap: 4px; position: relative; width: 100%; margin-top: 16px; padding: 15px 18px 16px; border: 0; border-radius: 22px; background: var(--accent-btn); color: #fff; font: inherit; text-align: left; cursor: pointer; box-shadow: 0 4px 0 #8a2d21; }
  .hk { font-size: 14px; font-weight: 700; line-height: 1.3; }
  .gauge { display: flex; gap: 6px; margin: 6px 0 2px; padding-right: 62px; }
  .gauge > span { flex: 1; height: 9px; border-radius: 999px; background: rgba(255,255,255,.24); overflow: hidden; }
  .gauge i { display: block; height: 100%; border-radius: 999px; background: linear-gradient(90deg, #ffb347, #ffd66b 60%, #fff4c2); }
  .ht { font-size: 22px; font-weight: 700; line-height: 1.2; margin-top: 3px; padding-right: 56px; text-wrap: balance; }
  .hs { font-size: 15px; font-weight: 500; line-height: 1.4; padding-right: 56px; }
  .chips { display: flex; gap: 6px; margin-top: 9px; }
  .chips span { flex: 1; text-align: center; font-size: 13px; font-weight: 700; background: rgba(0,0,0,.16); border-radius: 10px; padding: 6px 2px; white-space: nowrap; }
  .chips .on { background: #fff; color: #a83425; }
  .go { position: absolute; right: 16px; top: 16px; width: 48px; height: 48px; border-radius: 999px; background: #fff; color: var(--accent-btn); display: grid; place-items: center; }
  .done-all { margin-top: 16px; display: grid; justify-items: center; text-align: center; gap: 6px; }
  .sec { font-size: 17px; font-weight: 700; margin: 28px 2px 10px; }
  .prog { padding: 0; overflow: hidden; }
  .chap + .chap { border-top: 1px solid var(--line); }
  .ch { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 64px; padding: 10px 14px; background: none; border: 0; font: inherit; color: var(--text); text-align: left; cursor: pointer; }
  .chap.open .chev { transform: rotate(90deg); }
  .chev { flex: none; color: var(--text-2); transition: transform .2s; }
  .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .t { font-size: 16px; font-weight: 700; line-height: 1.3; }
  .s { font-size: 14px; color: var(--text-2); line-height: 1.4; }
  .ro { display: block; font-size: 14px; font-weight: 600; color: var(--ocre); line-height: 1.35; }
  /* 7 points par rangée au plus : un long chapitre laisse sa place au titre sur un petit écran. */
  .dots { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 5px; max-width: 100px; }
  .dots i { width: 10px; height: 10px; border-radius: 999px; background: var(--surface-2); }
  .dots .on { background: var(--juste, #2f7a28); }
  .dots .half { background: var(--accent-btn); }
  /* Liste des leçons en cartes à toucher (choix de Léo, 2027-01-02). */
  .lecs { display: grid; gap: 8px; padding: 2px 10px 12px; }
  .lec { display: flex; align-items: center; gap: 12px; min-height: 64px; padding: 12px; border: 1px solid var(--line); border-radius: 14px; background: var(--surface); box-shadow: 0 3px 0 var(--line); text-decoration: none; color: var(--text); }
  .lec:active { transform: translateY(3px); box-shadow: none; }
  .lec.cur { border: 2px solid var(--accent-btn); box-shadow: 0 3px 0 var(--accent-btn); }
  .lec.cur:active { box-shadow: none; }
  .lec .t { font-size: 15.5px; }
  .pt { width: 28px; height: 28px; flex: none; border-radius: 999px; background: var(--surface-2); display: grid; place-items: center; font-size: 13px; font-weight: 800; color: var(--text-2); }
  .pt.ok { background: #3f7a45; color: #fff; }
  .pt.cur { background: var(--accent-btn); color: #fff; }
  .now { flex: none; font-size: 13px; font-weight: 700; color: var(--accent); }
  .go-l { flex: none; color: var(--text-2); }
  .bossl img { flex: none; }
  .bossl .pt:not(.ok) { visibility: hidden; }
  .list { margin-top: 14px; padding: 0; overflow: hidden; }
  .nota { margin: 10px 4px 0; font-size: 14px; }
</style>
