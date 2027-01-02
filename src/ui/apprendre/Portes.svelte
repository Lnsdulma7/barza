<script lang="ts">
  // Apprendre · « Deux portes » (choisi par Léo le 2026-12-25) : Grammaire et Conjugaison, chacune garde sa place.
  // La page ne montre que deux cartes et trois raccourcis ; le détail est derrière chaque porte.
  import { liveQuery } from 'dexie'
  import { t } from '../../i18n'
  import { tx, getTargetLang } from '../../engine/langs'
  import { themesWithLessons } from '../../engine/grammar'
  import { GRAM_BOSSES } from '../../engine/boss'
  import { nextLessonStep, solidVerbs } from '../../engine/portes'
  import { verbOfDay } from '../../engine/conj'
  import { loadGrammarContext } from '../../db/grammar-data'
  import { loadConjContext } from '../../db/conj-data'
  import { go } from '../router.svelte'
  import { bossSprite } from '../voyage/assets'
  import { endFlow } from '../jour/apprendre'
  import { conjSession } from '../conj/state.svelte'
  import { mark } from '../escalier/jour.svelte'
  import { leconDuJour } from './leconDuJour'
  import Ligne from './Ligne.svelte'

  const gram = liveQuery(() => loadGrammarContext())
  const conj = liveQuery(() => loadConjContext())

  let g = $derived.by(() => {
    const c = $gram
    if (!c) return null
    const themes = themesWithLessons(c.idx)
    const acquired = themes.reduce((n, th) => n + th.lessons.filter((l) => ['acquise', 'arevoir'].includes(c.progress.get(l.id)?.state ?? '')).length, 0)
    const { lesson, progress } = leconDuJour(c)
    return { acquired, total: c.idx.lessons.length, lesson, state: progress?.state ?? 'nouvelle' }
  })
  let cj = $derived.by(() => {
    const c = $conj
    if (!c) return null
    return { count: c.verbs.length, solid: solidVerbs(c.verbs, c.skills), vdj: verbOfDay(c.verbs, new Date()) }
  })

  // Le boss du thème de la leçon du jour (le premier boss à défaut) : c'est lui qui garde la porte.
  let boss = $derived((g?.lesson && GRAM_BOSSES.find((b) => b.lessons.includes(g!.lesson!.id))) || GRAM_BOSSES[0])

  function lesson() {
    const l = g?.lesson
    if (!l) return go('apprendre', 'grammaire')
    const id = encodeURIComponent(l.id)
    const step = nextLessonStep(g.state)
    go('apprendre', step === 'lecon' ? `grammaire/lecon/${id}` : step === 'rappel' ? `grammaire/rappel/${id}` : `grammaire/exercices/${id}`)
  }
  function train() {
    const v = cj?.vdj
    if (!v) return go('apprendre', 'conjugaisons')
    mark(`tableau:${v.id}`)
    conjSession.current = { mode: 'tableau', title: t('conj.accueil.tableau.titreSession', { inf: v.inf }), verbIds: [v.id], tenses: ['prezent'], length: 1, pairs: [{ verbId: v.id, tense: 'prezent' }] }
    go('apprendre', 'conjugaisons/session')
  }
  // Arrivée normale dans Apprendre : on sort du fil « Aujourd'hui ».
  endFlow()
  const pct = (n: number, total: number) => Math.round((n / Math.max(1, total)) * 100)
</script>

<section>
  <header class="top">
    <h1>{t('apprendre.titre')}</h1>
    <p class="sub muted">{t('apprendre.portes.sous')}</p>
  </header>

  {#if g && g.total}
    <div class="porte">
      <div class="ptop">
        <div class="grow">
          <h2>{t('apprendre.portes.grammaire')}</h2>
          <p class="muted">{t('apprendre.portes.leconsAcquises', { n: g.acquired, total: g.total })}</p>
        </div>
        {#if boss}<img src={bossSprite(boss.id)} alt="" width="84" height="92" />{/if}
      </div>
      <div class="mini" role="img" aria-label={t('apprendre.portes.avancement', { pct: pct(g.acquired, g.total) })}><i style:width="{pct(g.acquired, g.total)}%"></i></div>
      {#if g.lesson}
        <div class="pk"><span class="muted">{t('apprendre.portes.tuEnEsA')}</span><b>{tx(g.lesson.title)}</b></div>
        <button class="btn block" onclick={lesson}>{g.state === 'nouvelle' ? t('apprendre.portes.commencer') : g.state === 'arevoir' ? t('apprendre.portes.revoir') : t('apprendre.portes.reprendre')}</button>
      {/if}
      <a class="voir" href="#/apprendre/grammaire">{t('apprendre.portes.voirLecons', { n: g.total })}<span aria-hidden="true">›</span></a>
    </div>
  {/if}

  {#if cj && cj.count}
    <div class="porte">
      <div class="ptop">
        <div class="grow">
          <h2>{t('apprendre.portes.conjugaison')}</h2>
          <p class="muted">{t('apprendre.portes.verbesSolides', { n: cj.solid, total: cj.count })}</p>
        </div>
        <img src={bossSprite('baba')} alt="" width="84" height="92" />
      </div>
      <div class="mini" role="img" aria-label={t('apprendre.portes.avancement', { pct: pct(cj.solid, cj.count) })}><i style:width="{pct(cj.solid, cj.count)}%"></i></div>
      {#if cj.vdj}
        <div class="pk"><span class="muted">{t('apprendre.portes.verbeDuJour')}</span><b><span lang="ro">{cj.vdj.inf}</span>, {tx(cj.vdj.fr)}</b></div>
        <button class="btn secondary block" onclick={train}>{t('apprendre.portes.entrainer')}</button>
      {/if}
      <a class="voir" href="#/apprendre/conjugaisons">{t('apprendre.portes.voirTemps')}<span aria-hidden="true">›</span></a>
    </div>
  {/if}

  {#if getTargetLang() === 'ja' || getTargetLang() === 'zh' || getTargetLang() === 'ko'}
    <div class="card list">
      <Ligne icone="tableau" titre={t('ecritures.titre')} sous={getTargetLang() === 'zh' ? t('ecritures.sousZh') : getTargetLang() === 'ko' ? t('ecritures.hangeulSous') : t('ecritures.sous')} href="#/apprendre/ecritures" />
    </div>
  {/if}

  {#if g}
    <div class="card list">
      <Ligne icone="tableau" titre={t('apprendre.portes.memo')} sous={t('apprendre.portes.memoSous')} href="#/apprendre/grammaire/memo" />
      {#if cj?.count}
        <Ligne icone="jeu" titre={t('apprendre.portes.jeux')} sous={t('apprendre.portes.jeuxSous')} href="#/apprendre/conjugaisons" />
        <Ligne icone="liste" titre={t('apprendre.portes.verbes')} sous={t('apprendre.portes.verbesSous', { n: cj.count })} href="#/apprendre/conjugaisons/verbes" />
      {/if}
    </div>
  {/if}
</section>

<style>
  section { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
  .top h1 { margin: 0; font-size: 28px; font-weight: 800; line-height: 1.2; }
  .sub { margin: 2px 0 4px; font-size: 15px; line-height: 1.4; }
  .porte { background: var(--surface); border: 1px solid var(--card-line, var(--line)); border-radius: 18px; padding: 16px; display: grid; gap: 14px; }
  .ptop { display: flex; align-items: flex-start; gap: 12px; }
  .grow { flex: 1; min-width: 0; }
  .porte h2 { margin: 0; font-size: 24px; font-weight: 800; line-height: 1.2; }
  .ptop p { margin: 2px 0 0; font-size: 15px; }
  .ptop img { margin: -4px 0 -12px; flex: none; }
  .mini { height: 8px; border-radius: 999px; background: var(--surface-2); overflow: hidden; }
  .mini i { display: block; height: 100%; border-radius: 999px; background: var(--juste, #2f7a28); }
  .pk { display: grid; gap: 2px; font-size: 15px; }
  .pk b { font-size: 18px; line-height: 1.3; }
  .btn { min-height: 56px; }
  .voir { display: flex; justify-content: space-between; align-items: center; min-height: 44px; margin: -4px 0 -6px; padding: 0 4px; font-size: 16px; font-weight: 700; color: var(--text); text-decoration: none; }
  .list { padding: 0; overflow: hidden; }
  .list :global(.ligne + .ligne), .list :global(a.ligne + a.ligne) { border-top: 1px solid var(--line); }
</style>
