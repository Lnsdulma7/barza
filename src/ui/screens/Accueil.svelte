<script lang="ts">
  import { liveQuery } from 'dexie'
  import { db, DEFAULT_PROFILE } from '../../db/db'
  import Cigogne from '../Cigogne.svelte'
  import { go } from '../router.svelte'

  const dueCount = liveQuery(() => db.cards.where('due').belowOrEqual(new Date()).count())
  const profile = liveQuery(() => db.profile.get('me'))
  const todayXp = liveQuery(() => {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    return db.xpLog.where('at').aboveOrEqual(start).toArray().then((r) => r.reduce((n, e) => n + e.amount, 0))
  })

  let goal = $derived($profile?.dailyGoal ?? DEFAULT_PROFILE.dailyGoal)
  let done = $derived(Math.min($todayXp ?? 0, goal))
</script>

<section>
  <div class="hero">
    <div class="stage"><Cigogne humeur={($dueCount ?? 0) > 0 ? 'encourage' : 'endormie'} taille={120} /></div>
    <div>
      <h1>Bună, Léo !</h1>
      <p class="muted">
        {#if ($dueCount ?? 0) > 0}
          {$dueCount} carte{$dueCount! > 1 ? 's' : ''} à revoir aujourd'hui.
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
      <span class="muted">{done} / {goal} XP</span>
    </div>
    <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax={goal} aria-valuenow={done}>
      <div style:width="{(done / goal) * 100}%"></div>
    </div>
    <p class="muted small">Série : {$profile?.streakDays ?? 0} jour(s)</p>
  </div>

  <button class="btn block" onclick={() => go('reviser')}>Réviser</button>

  <p class="muted small note">
    Version 0.1 : le socle de l'app. Le premier pack de vocabulaire et l'écran de révision arrivent dans la prochaine version.
  </p>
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
  .note { text-align: center; }
</style>
