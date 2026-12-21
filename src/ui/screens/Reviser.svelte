<script lang="ts">
  import { getUiLang, tx } from '../../engine/langs'
  import { t } from '../../i18n'
  // R0 · Réviser en « escalier » (choisi par Léo le 2026-12-19, planche « Réviser et Apprendre ») :
  // 3 marches (cartes du jour, leçon à revoir, quiz mélangé), seule la marche du moment est dépliée.
  // Les outils passent dessous en 3 tuiles ; la prévision des 7 jours reste dans Calendrier.
  import { liveQuery } from 'dexie'
  import { newStartedToday, queueStats } from '../../engine/queue'
  import { loadReviewContext } from '../../db/review-data'
  import { loadGrammarContext } from '../../db/grammar-data'
  import { go } from '../router.svelte'
  import { themeSlugs } from '../../engine/quiz'
  import { cardsMinutes, stepsDone } from '../../engine/escalier'
  import QuizSheet from '../QuizSheet.svelte'
  import { listView } from '../cards-filter.svelte'
  import Cigogne from '../Cigogne.svelte'
  import Escalier, { type Marche } from '../escalier/Escalier.svelte'
  import Anneau from '../escalier/Anneau.svelte'
  import PliIco from '../escalier/PliIco.svelte'
  import { isMarked } from '../escalier/jour.svelte'

  let quizOpen = $state(false)

  const ctx = liveQuery(() => loadReviewContext())
  // Leçons de grammaire dont le rappel espacé est dû (une carte FSRS par leçon, validé le 2026-12-09).
  const gram = liveQuery(() => loadGrammarContext())
  let dueLessons = $derived($gram?.dueLessons ?? [])

  let view = $derived.by(() => {
    const c = $ctx
    if (!c) return null
    const now = new Date()
    const stats = queueStats(c.cards, now, {
      newPerDay: c.settings.newPerDay,
      newStartedToday: newStartedToday(c.todayLog, now),
      liveItems: c.liveItems,
    })
    return { stats, reviewedToday: c.todayLog.length, streak: c.profile.streakDays ?? 0, themes: themeSlugs(c.items.values()) }
  })

  let todo = $derived(view ? view.stats.due + view.stats.newToday : 0)

  let steps = $derived.by((): Marche[] => {
    if (!view) return []
    const s = view.stats
    const lesson = dueLessons[0]
    return [
      {
        title: t('reviser.cartes.titre'),
        sub: [s.due && t('reviser.cartes.aRevoir', { n: s.due }), s.newToday && t('reviser.cartes.nouvelles', { n: s.newToday })].filter(Boolean).join(' · '),
        doneSub: view.reviewedToday ? t('reviser.cartes.faites', { n: view.reviewedToday }) : t('reviser.cartes.rien'),
        done: todo === 0,
        body: cardsBody,
        cta: t('reviser.cartes.cta', { n: todo }),
        minutes: t('reviser.minutes', { min: cardsMinutes(todo) }),
        onGo: () => go('reviser', 'session'),
      },
      {
        title: t('reviser.lecons.titre', { n: dueLessons.length }),
        sub: lesson ? t('reviser.lecons.sous', { titre: tx(lesson.title).split(' : ')[0] }) : '',
        doneSub: t('reviser.lecons.aucune'),
        done: !lesson,
        body: lessonBody,
        cta: t('reviser.lecons.cta'),
        minutes: t('reviser.minutes', { min: 2 }),
        onGo: () => lesson && go('apprendre', `grammaire/rappel/${encodeURIComponent(lesson.id)}`),
      },
      {
        title: t('reviser.quiz.titre'),
        sub: t('reviser.quiz.sous'),
        done: isMarked('quiz'),
        body: quizBody,
        cta: t('reviser.quiz.cta'),
        minutes: t('reviser.minutes', { min: 4 }),
        onGo: () => (quizOpen = true),
      },
    ]
  })
  let k = $derived(stepsDone(steps.map((s) => s.done)))
</script>

<section>
  {#if view && view.stats.total === 0}
    <header><h1>{t('reviser.titre')}</h1></header>
    <div class="empty">
      <Cigogne humeur="endormie" taille={96} />
      <h2>{t('reviser.vide.titre')}</h2>
      <p class="muted">{t('reviser.vide.texte')}</p>
    </div>
  {:else if view}
    <header class="top">
      <div>
        <h1>{t('reviser.titre')}</h1>
        <p class="sub muted">{k >= steps.length ? t('reviser.sousTitre.fait') : t('reviser.sousTitre.etapes', { n: steps.length })}</p>
      </div>
      <Anneau {k} n={steps.length} />
    </header>

    <Escalier {steps} {fini} />

    <h2 class="sec">{t('reviser.outils.titre')}</h2>
    <nav class="tools" aria-label={t('reviser.outils.titre')}>
      <a class="tool" href="#/reviser/points-faibles">
        <PliIco name="faible" size={28} /><b>{t('reviser.outils.pointsFaibles')}</b><small>{view.stats.leeches || t('reviser.outils.aucun')}</small>
      </a>
      <a class="tool" href="#/reviser/cartes" onclick={() => (listView.from = 'reviser')}>
        <PliIco name="cartes2" size={28} /><b>{t('reviser.outils.mesCartes')}</b><small>{view.stats.total}</small>
      </a>
      <a class="tool" href="#/reviser/calendrier">
        <PliIco name="cal" size={28} /><b>{t('reviser.outils.calendrier')}</b><small>{view.streak ? t('reviser.outils.serie', { n: view.streak }) : t('reviser.outils.aVenir')}</small>
      </a>
    </nav>
  {/if}
</section>

{#if quizOpen && view}
  <QuizSheet themes={view.themes} hasWeak={view.stats.leeches > 0} onclose={() => (quizOpen = false)} />
{/if}

{#snippet cardsBody()}
  <p class="lt">{t('reviser.cartes.attendent', { n: todo })}</p>
  {#if view?.stats.newTodayProduction}<p class="muted note">{t('reviser.cartes.dontProduction', { n: view.stats.newTodayProduction, source: getUiLang().toUpperCase(), cible: 'RO' })}</p>{/if}
{/snippet}

{#snippet lessonBody()}
  {#if dueLessons[0]}
    <p class="lt">{tx(dueLessons[0].title)}</p>
    {#if dueLessons[0].teaser}<p lang="ro" class="ro">{dueLessons[0].teaser}</p>{/if}
  {/if}
{/snippet}

{#snippet quizBody()}
  <p class="lt">{t('reviser.quiz.corps')}</p>
  <p class="muted note">{t('reviser.quiz.types')}</p>
{/snippet}

{#snippet fini()}
  <Cigogne humeur="fiere" taille={96} />
  <b class="bravo">{t('reviser.fini.bravo')}</b>
  <p class="muted note">{t('reviser.fini.suite')} <a href="#/reviser/calendrier">{t('reviser.fini.calendrier')}</a></p>
  <button class="btn secondary again" onclick={() => (quizOpen = true)}>{t('reviser.quiz.encore')}</button>
{/snippet}

<style>
  section { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0; }
  header h1 { margin: 0; font-size: 28px; font-weight: 800; }
  .top { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; }
  .sub { margin: 2px 0 0; font-size: 14px; }
  .lt { margin: 0; font-size: 19px; font-weight: 800; line-height: 1.25; }
  .ro { margin: 0; font-size: 14px; font-weight: 700; color: var(--ocre); }
  .note { margin: 0; font-size: 14px; }
  .sec { font-size: 13px; font-weight: 800; color: var(--text-2); margin: 26px 2px 8px; }
  .tools { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .tool { background: var(--surface); border: 1px solid var(--card-line, var(--line)); border-radius: 18px; padding: 12px 6px 10px; display: grid; justify-items: center; gap: 4px; text-decoration: none; color: var(--text); min-height: 88px; }
  .tool b { font-size: 13px; font-weight: 700; text-align: center; line-height: 1.2; }
  .tool small { font-size: 12px; color: var(--text-2); font-weight: 600; }
  .bravo { font-size: 19px; }
  .again { min-height: 44px; margin-top: 6px; }
  .empty { display: grid; justify-items: center; text-align: center; gap: 6px; padding: 8px 24px 4px; }
  .empty h2 { margin: 0; font-size: 22px; }
  .empty p { margin: 0; }
</style>
