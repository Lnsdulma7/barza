<script lang="ts">
  // Boss d'Apprendre par temps (quête, lot 21) : intro puis dialogue de défi, puis la séance de boss (ConjSession).
  import { liveQuery } from 'dexie'
  import { db } from '../../db/db'
  import { apprendreBubbles } from '../../db/quete-data'
  import { bossAchievement } from '../../engine/boss'
  import { BOSS_HEARTS, BOSS_SIZE } from '../../engine/conj'
  import { CONJ_BOSS_TEMPS_BY_ID } from '../../engine/conj-boss'
  import DefiDialogue from '../boss/DefiDialogue.svelte'
  import Cigogne from '../Cigogne.svelte'
  import { bossSprite } from '../voyage/assets'
  import { go } from '../router.svelte'
  import { conjSession } from './state.svelte'
  import './conj.css'

  let { bossId }: { bossId: string } = $props()
  const boss = $derived(CONJ_BOSS_TEMPS_BY_ID.get(bossId))
  const won = liveQuery(() => db.achievements.get(bossAchievement(bossId)))
  let defi = $state(false)

  function start() {
    if (!boss) return
    conjSession.current = { mode: 'boss', title: `Boss : ${boss.name}`, verbIds: [], tenses: boss.tenses, length: BOSS_SIZE, bossId: boss.id }
    go('apprendre', 'conjugaisons/session')
  }
</script>

{#if boss}
  <section class="boss">
    <div class="hero">
      <img class="px" src={bossSprite(boss.id)} alt={boss.name} width="104" height="112" />
      <span class="kicker">Boss d’Apprendre</span>
      <h1>{boss.name}</h1>
      <span class="muted center">{boss.topic}</span>
    </div>
    <div class="cj-card facts">
      <div><span class="muted">Épreuve</span><span class="b">{BOSS_SIZE} formes à taper</span></div>
      <div><span class="muted">Droit à l'erreur</span><span class="b">{BOSS_HEARTS} erreurs au plus</span></div>
      <div><span class="muted">Tes cœurs</span><span class="b">une erreur = un cœur</span></div>
      <div><span class="muted">1re victoire</span><span class="b ocre">{$won ? 'Coffre gagné' : 'Coffre · 40 lei'}</span></div>
    </div>
    <div class="grow"></div>
    <button class="btn block cj-big" onclick={() => (defi = true)}>Affronter {boss.name}</button>
    <button class="later" onclick={() => go('accueil', 'voyage')}>Plus tard</button>
  </section>
  {#if defi}
    <DefiDialogue bossId={boss.id} name={boss.name} kicker="Boss d’Apprendre" bubbles={apprendreBubbles(boss.id, boss.intro, !!$won)} onstart={start} onskip={() => (defi = false)} />
  {/if}
{:else}
  <section class="boss"><p class="muted">Boss inconnu.</p><Cigogne humeur="surprise" taille={96} /></section>
{/if}

<style>
  .boss { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 40px - env(safe-area-inset-top)); }
  .hero { display: flex; flex-direction: column; align-items: center; gap: 6px; padding-top: 16px; }
  .px { image-rendering: pixelated; }
  .kicker { font-size: 12px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--ocre); }
  .hero h1 { margin: 0; font-size: 30px; font-weight: 700; }
  .center { text-align: center; font-size: 14px; }
  .facts { padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; font-size: 14px; }
  .facts > div { display: flex; justify-content: space-between; }
  .grow { flex: 1; }
  .later { background: none; border: 0; color: var(--text-2); min-height: 44px; cursor: pointer; }
</style>
