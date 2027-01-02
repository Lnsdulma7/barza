<script lang="ts">
  // Réviser · « Le paquet de cartes » (choisi par Léo le 2026-12-25, maquettes « 9 maquettes »).
  // Un seul paquet à la fois : onglets Mots / Leçon / Verbes, la carte du dessus, un bouton. Le maître de l'école présente la page.
  // Le total et la durée (mots + leçons + verbes dus) viennent de `reviewTotals` ; la tuile « À revoir » de l'accueil, elle, ne compte que les mots et leur durée.
  import { liveQuery } from 'dexie'
  import { getTargetLang, tx } from '../../engine/langs'
  import { t } from '../../i18n'
  import { newStartedToday, queueStats, todayQueue, forecast } from '../../engine/queue'
  import { memoryStates } from '../../engine/progression'
  import { reviewTotals } from '../../engine/escalier'
  import { duePairs, TENSE_BY_ID } from '../../engine/conj'
  import { loadReviewContext } from '../../db/review-data'
  import { loadGrammarContext } from '../../db/grammar-data'
  import { loadConjContext } from '../../db/conj-data'
  import { themeSlugs } from '../../engine/quiz'
  import { go } from '../router.svelte'
  import { listView } from '../cards-filter.svelte'
  import { conjSession } from '../conj/state.svelte'
  import QuizSheet from '../QuizSheet.svelte'
  import Cigogne from '../Cigogne.svelte'
  import Maitre from '../reviser/Maitre.svelte'
  import Icone from '../IconeTrait.svelte'

  let quizOpen = $state(false)
  let picked = $state<'mots' | 'lecon' | 'verbes' | null>(null)

  const ctx = liveQuery(() => loadReviewContext())
  const gram = liveQuery(() => loadGrammarContext())
  const conj = liveQuery(() => loadConjContext())
  const langue = getTargetLang()

  let view = $derived.by(() => {
    const c = $ctx
    if (!c) return null
    const now = new Date()
    const opts = { newPerDay: c.settings.newPerDay, newStartedToday: newStartedToday(c.todayLog, now), liveItems: c.liveItems }
    const stats = queueStats(c.cards, now, opts)
    const first = todayQueue(c.cards, now, opts).due[0]
    return {
      stats,
      first,
      item: first ? c.items.get(first.itemId) : undefined,
      reviewedToday: c.todayLog.length,
      themes: themeSlugs(c.items.values()),
      tomorrow: forecast(c.cards, now, 2, c.liveItems)[1] ?? 0,
      etat: memoryStates(c.cards, c.liveItems, now),
    }
  })
  let lesson = $derived($gram?.dueLessons[0])
  let pairs = $derived($conj ? duePairs([...$conj.skills.values()], new Date()) : [])
  let verbOf = $derived(pairs[0] && $conj ? $conj.byId.get(pairs[0].verbId) : undefined)

  let nMots = $derived(view?.stats.due ?? 0)
  let nLecons = $derived($gram?.dueLessons.length ?? 0)
  let nVerbes = $derived(pairs.length)
  let totaux = $derived(reviewTotals(nMots, nLecons, nVerbes))
  /** Les onglets qui ont quelque chose à revoir (« Mots » seul : pas d'onglets). */
  let onglets = $derived(([['mots', nMots], ['lecon', nLecons], ['verbes', nVerbes]] as const).filter(([, n]) => n > 0))
  let tab = $derived(onglets.some(([id]) => id === picked) ? picked : (onglets[0]?.[0] ?? null))

  function startVerbs() {
    if (!pairs.length) return
    conjSession.current = { mode: 'tableau', title: t('conj.accueil.aRevoir'), verbIds: [], tenses: [], length: Math.min(10, pairs.length), pairs: pairs.slice(0, 10) }
    go('apprendre', 'conjugaisons/session')
  }
  function start() {
    if (tab === 'mots') go('reviser', 'revoir')
    else if (tab === 'lecon' && lesson) go('apprendre', `grammaire/rappel/${encodeURIComponent(lesson.id)}`)
    else if (tab === 'verbes') startVerbs()
  }
  const tabLabel = (id: string) => t(`reviser.onglets.${id as 'mots'}`)

  /** Première visite : aucune carte n'a encore été vue, on ne peut pas dire « tout est revu ». */
  let premiere = $derived(!!view && view.etat.maitrisees + view.etat.enCours === 0 && view.reviewedToday === 0)

  let resume = $derived(
    [view?.reviewedToday ? t('reviser.cartes.faites', { n: view.reviewedToday }) : ''].filter(Boolean).join(' · '),
  )
</script>

<section>
  {#if view && view.stats.total === 0}
    <header class="vide-h"><h1>{t('reviser.titre')}</h1></header>
    <div class="empty">
      <Cigogne humeur="endormie" taille={96} />
      <h2>{t('reviser.vide.titre')}</h2>
      <p class="muted">{t('reviser.vide.texte')}</p>
    </div>
  {:else if view && $gram && $conj}
    {#if totaux.total > 0 && tab}
      <Maitre pose="presente" phraseId={tab === 'lecon' ? 'reviseLecon' : tab === 'verbes' ? 'reviseVerbes' : 'reviseDebut'}
        texte={tab === 'lecon' ? t('reviser.maitre.lecon') : tab === 'verbes' ? t('reviser.maitre.verbes') : t('reviser.maitre.debut', { n: totaux.total, min: totaux.minutes })} />

      {#if onglets.length > 1}
        <div class="seg" role="group" aria-label={t('reviser.onglets.label')}>
          {#each onglets as [id, n] (id)}
            <button aria-pressed={tab === id} class:on={tab === id} onclick={() => (picked = id)}>{tabLabel(id)} <small>{n}</small></button>
          {/each}
        </div>
      {/if}

      <div class="deck" class:stack={tab !== 'lecon'}>
        {#if tab !== 'lecon'}<i aria-hidden="true"></i><i aria-hidden="true"></i>{/if}
        <button class="face" onclick={start}>
          {#if tab === 'mots' && view.item && view.first}
            <span class="dk">{view.first.direction === 'rec' ? t('reviser.paquet.mot') : t('reviser.paquet.motProd')}</span>
            {#if view.first.direction === 'rec'}<span lang={langue} class="dw">{view.item.text}</span>{:else}<span class="dw">{view.item.fr}</span>{/if}
            <span class="dh">{t('reviser.paquet.indice')}</span>
          {:else if tab === 'lecon' && lesson}
            <span class="dk">{t('reviser.paquet.lecon')}</span>
            <span class="dw petit">{tx(lesson.title).split(' : ')[0]}</span>
            {#if lesson.teaser}<span lang={langue} class="ro">{lesson.teaser}</span>{/if}
            <span class="dh">{t('reviser.paquet.leconIndice')}</span>
          {:else if tab === 'verbes' && verbOf && pairs[0]}
            <span class="dk">{TENSE_BY_ID[pairs[0].tense].label}</span>
            <span lang={langue} class="dw">{verbOf.inf}</span>
            <span class="dh">{t('reviser.paquet.verbeIndice')}</span>
          {/if}
        </button>
      </div>

      <button class="btn block big" onclick={start}>
        {tab === 'mots' ? t('reviser.paquet.ctaMots', { n: nMots }) : tab === 'lecon' ? t('reviser.paquet.ctaLecon') : t('reviser.paquet.ctaVerbes', { n: nVerbes })}
      </button>
    {:else}
      <Maitre pose={premiere ? 'presente' : 'fier'} phraseId={premiere ? 'reviseDebut' : 'reviseFin'} texte={premiere ? t('reviser.maitre.premiere') : t('reviser.maitre.fin')} />
      <div class="fin" class:neuf={premiere}>
        {#if premiere}
          <span class="dw petit">{t('reviser.premiere.titre')}</span>
          <span class="dh">{t('reviser.premiere.texte')}</span>
        {:else if view.tomorrow}
          <span class="dk">{t('reviser.fait.titre')}</span>
          <span class="dw petit">{t('reviser.fait.demain', { n: view.tomorrow })}</span>
        {:else}
          <span class="dw petit">{t('reviser.fait.titre')}</span>
          <span class="dh">{t('reviser.fait.repos')}</span>
        {/if}
        {#if resume}<span class="dh">{resume}</span>{/if}
      </div>
    {/if}

    <h2 class="sec">{t('reviser.tuiles.titre')}</h2>
    <nav class="tools" aria-label={t('reviser.tuiles.titre')}>
      <button class="tool" disabled={!view.stats.newToday} onclick={() => go('reviser', 'nouveaux')}>
        <Icone nom="nouveaux" /><b>{t('reviser.tuiles.nouveaux')}</b><small>{t('reviser.tuiles.nouveauxSous', { n: view.stats.newToday })}</small>
      </button>
      <button class="tool" onclick={() => (quizOpen = true)}>
        <Icone nom="quiz" /><b>{t('reviser.tuiles.quiz')}</b><small>{t('reviser.tuiles.quizSous')}</small>
      </button>
      <a class="tool" href="#/reviser/points-faibles">
        <Icone nom="faibles" /><b>{t('reviser.tuiles.faibles')}</b><small>{t('reviser.tuiles.faiblesSous', { n: view.stats.leeches })}</small>
      </a>
    </nav>

    {#if totaux.total === 0}
      <h2 class="sec">{t('reviser.memoire.titre')}</h2>
      <a class="card mem" href="#/reviser/cartes" onclick={() => (listView.from = 'reviser')}>
        <span class="membar" aria-hidden="true">
          <i style:flex={view.etat.maitrisees || 0.001} style="background:var(--juste)"></i>
          <i style:flex={view.etat.enCours || 0.001} style="background:var(--ocre-2, #e0a33f)"></i>
          <i style:flex={view.etat.nouvelles || 0.001} style="background:var(--piste, var(--surface-2))"></i>
        </span>
        <span class="leg">
          <span><b>{view.etat.maitrisees}</b><small><i style="background:var(--juste)"></i>{t('reviser.memoire.solides')}</small></span>
          <span><b>{view.etat.enCours}</b><small><i style="background:var(--ocre-2, #e0a33f)"></i>{t('reviser.memoire.enCours')}</small></span>
          <span><b>{view.etat.nouvelles}</b><small><i style="background:var(--piste, var(--surface-2))"></i>{t('reviser.memoire.aDecouvrir')}</small></span>
        </span>
      </a>
    {/if}

    <div class="liens">
      <a href="#/reviser/cartes" onclick={() => (listView.from = 'reviser')}>{t('reviser.voirCartes', { n: view.stats.total })}<span aria-hidden="true">›</span></a>
      <a href="#/reviser/calendrier">{t('reviser.calendrier')}<span aria-hidden="true">›</span></a>
    </div>
  {/if}
</section>

{#if quizOpen && view}
  <QuizSheet themes={view.themes} hasWeak={view.stats.leeches > 0} onclose={() => (quizOpen = false)} />
{/if}

<style>
  section { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0; }
  .vide-h h1 { margin: 0; font-size: 28px; font-weight: 800; }
  .empty { display: grid; justify-items: center; text-align: center; gap: 6px; padding: 8px 24px 4px; }
  .empty h2 { margin: 0; font-size: 22px; }
  .empty p { margin: 0; }

  .seg { display: flex; background: var(--surface-2); border-radius: 999px; padding: 4px; margin-bottom: 12px; position: relative; z-index: 1; }
  .seg button { flex: 1; min-height: 44px; border: 0; background: none; border-radius: 999px; font: inherit; font-size: 15px; font-weight: 700; color: var(--text-2); cursor: pointer; }
  .seg button.on { background: var(--text); color: var(--bg); }
  .seg small { font-size: 14px; opacity: .85; }

  .deck { position: relative; isolation: isolate; margin: 22px 0 28px; height: clamp(200px, calc(100dvh - 440px), 256px); }
  .seg + .deck { height: clamp(176px, calc(100dvh - 500px), 256px); }
  .deck > * { position: absolute; inset: 0; border-radius: 22px; background: var(--surface); border: 1px solid var(--line); }
  .deck:not(.stack) { margin-bottom: 20px; }
  .deck.stack { margin-bottom: 38px; }
  .deck i:nth-child(1) { transform: translateY(38px) scale(.88); background: var(--surface-2); }
  .deck i:nth-child(2) { transform: translateY(19px) scale(.94); }
  .face { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 10px; padding: 24px; font: inherit; color: var(--text); cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .face:active { transform: scale(.99); }
  .dk { font-size: 15px; color: var(--text-2); }
  .dw { font-family: var(--font-title); font-size: 36px; font-weight: 800; line-height: 1.15; overflow-wrap: anywhere; }
  .dw.petit { font-size: 28px; text-wrap: balance; }
  .dh { font-size: 15px; color: var(--text-2); max-width: 24ch; }
  .ro { font-size: 17px; font-weight: 700; color: var(--ocre); }
  .big { min-height: 56px; }

  .fin { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 8px; margin-top: 14px; padding: 26px 20px; min-height: 180px; border-radius: 22px; background: #397040; color: #fff; }
  .fin .dk, .fin .dh { color: #fff; }
  .fin.neuf { background: var(--surface); color: var(--text); border: 1px solid var(--card-line, var(--line)); }
  .fin.neuf .dh { color: var(--text-2); }

  .sec { font-size: 17px; font-weight: 700; margin: 28px 2px 10px; }
  .tools { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .tool { background: var(--surface); border: 1px solid var(--card-line, var(--line)); border-radius: 18px; padding: 12px 6px 10px; display: grid; justify-items: center; align-content: start; gap: 4px; text-decoration: none; color: var(--text); min-height: 96px; font: inherit; cursor: pointer; text-align: center; }
  .tool:disabled { cursor: default; }
  .tool:disabled :global(.ic) { opacity: .45; }
  .tool b { font-size: 14px; font-weight: 700; line-height: 1.2; }
  .tool small { font-size: 13px; color: var(--text-2); }

  .mem { display: grid; gap: 12px; padding: 16px; text-decoration: none; color: var(--text); }
  .membar { display: flex; gap: 3px; height: 12px; }
  .membar i { border-radius: 4px; }
  .membar i:first-child { border-radius: 999px 4px 4px 999px; }
  .membar i:last-child { border-radius: 4px 999px 999px 4px; }
  .leg { display: grid; grid-template-columns: repeat(3, auto); justify-content: space-between; }
  .leg b { display: block; font-size: 20px; font-weight: 800; line-height: 1.2; }
  .leg small { display: flex; align-items: center; gap: 6px; font-size: 14px; color: var(--text-2); }
  .leg small i { width: 9px; height: 9px; border-radius: 3px; }

  .liens { margin-top: 14px; }
  .liens a { display: flex; justify-content: space-between; align-items: center; min-height: 52px; padding: 0 14px 0 4px; font-size: 16px; font-weight: 700; color: var(--text); text-decoration: none; }
  .liens a + a { border-top: 1px solid var(--line); }
</style>
