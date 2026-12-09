<script lang="ts">
  import { liveQuery } from 'dexie'
  import { cardsReviewedToday, newStartedToday, queueStats } from '../../engine/queue'
  import { loadReviewContext } from '../../db/review-data'
  import Cigogne from '../Cigogne.svelte'
  import { go } from '../router.svelte'

  const ctx = liveQuery(() => loadReviewContext())

  let todayCount = $derived.by(() => {
    const c = $ctx
    if (!c) return 0
    const now = new Date()
    const s = queueStats(c.cards, now, { newPerDay: c.settings.newPerDay, newStartedToday: newStartedToday(c.todayLog, now), liveItems: c.liveItems })
    return s.due + s.newToday
  })
  // Objectif du jour en v0.2 : cartes révisées (validé le 2026-12-09), l'XP prendra le relais en phase 4.
  let goal = $derived($ctx?.profile.dailyGoal ?? 20)
  let reviewed = $derived($ctx ? cardsReviewedToday($ctx.todayLog, new Date()) : 0)
  let done = $derived(Math.min(reviewed, goal))
  let dueCount = $derived(todayCount)
  let profile = $derived($ctx?.profile)
</script>

<section>
  <div class="hero">
    <div class="stage"><Cigogne humeur={(dueCount ?? 0) > 0 ? 'encourage' : 'endormie'} taille={120} /></div>
    <div>
      <h1>Bună, Léo !</h1>
      <p class="muted">
        {#if (dueCount ?? 0) > 0}
          {dueCount} carte{dueCount > 1 ? 's' : ''} au programme aujourd'hui.
        {:else}
          Rien à revoir pour l'instant.
        {/if}
      </p>
    </div>
  </div>

  <div class="frise" aria-hidden="true"></div>

  <div class="card goal">
    <div class="goal-head">
      <h2>Objectif du jour</h2>
      <span class="muted">{done} / {goal} cartes</span>
    </div>
    <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax={goal} aria-valuenow={done}>
      <div style:width="{(done / goal) * 100}%"></div>
    </div>
    <p class="muted small">Série : {profile?.streakDays ?? 0} jour(s)</p>
  </div>

  <button class="btn block" onclick={() => go('reviser')}>Réviser</button>

</section>

<style>
  section { display: grid; gap: 16px; }
  .hero { display: flex; align-items: center; gap: 12px; padding-top: 8px; }
  .stage { flex: none; display: grid; place-items: center; width: 150px; aspect-ratio: 1; border-radius: 16px; background: #3b2418; }
  .hero h1 { margin-bottom: .2em; }
  .goal-head { display: flex; justify-content: space-between; align-items: baseline; }
  .goal h2 { margin: 0; font-size: 1.1rem; }
  .bar { height: 12px; border-radius: 6px; background: var(--surface-2); overflow: hidden; margin: 10px 0 8px; }
  .bar div { height: 100%; background: var(--ocre); transition: width .4s ease; }
  .small { font-size: .875rem; margin: 0; }
</style>
