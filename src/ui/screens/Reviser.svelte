<script lang="ts">
  import { tx } from '../../engine/langs'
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

  const plural = (n: number, w: string) => `${n} ${w}${n > 1 ? 's' : ''}`
  let todo = $derived(view ? view.stats.due + view.stats.newToday : 0)

  let steps = $derived.by((): Marche[] => {
    if (!view) return []
    const s = view.stats
    const lesson = dueLessons[0]
    return [
      {
        title: 'Tes cartes du jour',
        sub: [s.due && `${s.due} à revoir`, s.newToday && plural(s.newToday, 'nouvelle')].filter(Boolean).join(' · '),
        doneSub: view.reviewedToday ? `Fait · ${plural(view.reviewedToday, 'carte')} revue${view.reviewedToday > 1 ? 's' : ''}` : 'Rien à revoir aujourd’hui',
        done: todo === 0,
        body: cardsBody,
        cta: `Réviser · ${plural(todo, 'carte')}`,
        minutes: `≈ ${cardsMinutes(todo)} min`,
        onGo: () => go('reviser', 'session'),
      },
      {
        title: dueLessons.length > 1 ? `${dueLessons.length} leçons à revoir` : 'Une leçon à revoir',
        sub: lesson ? `${tx(lesson.title).split(' : ')[0]} · 3 exercices` : '',
        doneSub: 'Aucune leçon à revoir',
        done: !lesson,
        body: lessonBody,
        cta: 'Revoir la leçon',
        minutes: '≈ 2 min',
        onGo: () => lesson && go('apprendre', `grammaire/rappel/${encodeURIComponent(lesson.id)}`),
      },
      {
        title: 'Quiz mélangé',
        sub: 'Tous les types et tous les thèmes',
        done: isMarked('quiz'),
        body: quizBody,
        cta: 'Lancer le quiz',
        minutes: '≈ 4 min',
        onGo: () => (quizOpen = true),
      },
    ]
  })
  let k = $derived(stepsDone(steps.map((s) => s.done)))
</script>

<section>
  {#if view && view.stats.total === 0}
    <header><h1>Réviser</h1></header>
    <div class="empty">
      <Cigogne humeur="endormie" taille={96} />
      <h2>Aucune carte pour l'instant</h2>
      <p class="muted">Le premier pack de vocabulaire (« Famille et quotidien ») arrive avec la prochaine mise à jour.</p>
    </div>
  {:else if view}
    <header class="top">
      <div>
        <h1>Réviser</h1>
        <p class="sub muted">{k >= steps.length ? 'Tout est fait pour aujourd’hui' : '3 petites étapes'}</p>
      </div>
      <Anneau {k} n={steps.length} />
    </header>

    <Escalier {steps} {fini} />

    <h2 class="sec">Tes outils</h2>
    <nav class="tools" aria-label="Tes outils">
      <a class="tool" href="#/reviser/points-faibles">
        <PliIco name="faible" size={28} /><b>Points faibles</b><small>{view.stats.leeches || 'aucun'}</small>
      </a>
      <a class="tool" href="#/reviser/cartes" onclick={() => (listView.from = 'reviser')}>
        <PliIco name="cartes2" size={28} /><b>Mes cartes</b><small>{view.stats.total}</small>
      </a>
      <a class="tool" href="#/reviser/calendrier">
        <PliIco name="cal" size={28} /><b>Calendrier</b><small>{view.streak ? `série ${view.streak}` : 'à venir'}</small>
      </a>
    </nav>
  {/if}
</section>

{#if quizOpen && view}
  <QuizSheet themes={view.themes} hasWeak={view.stats.leeches > 0} onclose={() => (quizOpen = false)} />
{/if}

{#snippet cardsBody()}
  <p class="lt">{plural(todo, 'carte')} t’attend{todo > 1 ? 'ent' : ''}</p>
  {#if view?.stats.newTodayProduction}<p class="muted note">dont {view.stats.newTodayProduction} FR → RO</p>{/if}
{/snippet}

{#snippet lessonBody()}
  {#if dueLessons[0]}
    <p class="lt">{tx(dueLessons[0].title)}</p>
    {#if dueLessons[0].teaser}<p lang="ro" class="ro">{dueLessons[0].teaser}</p>{/if}
  {/if}
{/snippet}

{#snippet quizBody()}
  <p class="lt">10 questions mélangées</p>
  <p class="muted note">QCM, mots à taper, phrases à trous, dictée.</p>
{/snippet}

{#snippet fini()}
  <Cigogne humeur="fiere" taille={96} />
  <b class="bravo">Bravo, c’est fait !</b>
  <p class="muted note">Les prochaines cartes reviennent au bon moment. <a href="#/reviser/calendrier">Voir le calendrier</a></p>
  <button class="btn secondary again" onclick={() => (quizOpen = true)}>Encore un quiz</button>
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
