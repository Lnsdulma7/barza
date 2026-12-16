<script lang="ts">
  // B1 · Boss des irréguliers : intro (maquette validée le 2026-12-09), puis la séance (ConjSession, mode boss).
  import { liveQuery } from 'dexie'
  import { db } from '../../db/db'
  import { BOSS_ACHIEVEMENT, loadConjContext } from '../../db/conj-data'
  import { bossProgress, BOSS_HEARTS, BOSS_SIZE, BOSS_UNLOCK } from '../../engine/conj'
  import Cigogne from '../Cigogne.svelte'
  import { go } from '../router.svelte'
  import { conjSession } from './state.svelte'
  import { apprendreBubbles } from '../../db/quete-data'
  import DefiDialogue from '../boss/DefiDialogue.svelte'

  let defi = $state(false)
  import './conj.css'

  const ctx = liveQuery(() => loadConjContext())
  const won = liveQuery(() => db.achievements.get(BOSS_ACHIEVEMENT))
  let progress = $derived($ctx ? bossProgress($ctx.verbs, $ctx.skills) : 0)
  let unlocked = $derived(progress >= BOSS_UNLOCK || !!$won)
  let bossVerbs = $derived($ctx ? $ctx.verbs.filter((v) => v.boss) : [])

  function fight() {
    if (!unlocked) return
    defi = true
  }
  function start() {
    conjSession.current = { mode: 'boss', title: 'Boss : les irréguliers', verbIds: bossVerbs.map((v) => v.id), tenses: ['prezent', 'perfectCompus'], length: BOSS_SIZE }
    go('apprendre', 'conjugaisons/session')
  }
  function trainFirst() {
    conjSession.current = { mode: 'tableau', title: 'Irréguliers', verbIds: bossVerbs.map((v) => v.id), tenses: ['prezent', 'perfectCompus'], length: 5 }
    go('apprendre', 'conjugaisons/session')
  }
</script>

<section class="boss">
  <div class="close">
    <button class="cj-icon" aria-label="Fermer" onclick={() => go('apprendre', 'conjugaisons')}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
  </div>
  <div class="hero">
    <Cigogne humeur={unlocked ? 'fiere' : 'encourage'} taille={132} />
    <span class="kicker">Boss du module 1</span>
    <h1>Les irréguliers</h1>
    <span class="muted center">Présent et passé composé des {bossVerbs.length} verbes qui font tout bouger.</span>
  </div>
  <div class="frise" aria-hidden="true"></div>
  <div class="cj-chips center-chips" lang="ro">
    {#each bossVerbs as v}<span class="cj-chip static">{v.inf}</span>{/each}
  </div>

  <div class="cj-card facts">
    <div><span class="muted">Épreuve</span><span class="b">{BOSS_SIZE} questions à taper</span></div>
    <div><span class="muted">Droit à l'erreur</span><span class="b">{BOSS_HEARTS} erreurs au plus</span></div>
    <div><span class="muted">Tes cœurs</span><span class="b">une erreur = un cœur</span></div>
    <div><span class="muted">1re victoire</span><span class="b ocre">{$won ? 'Coffre gagné' : 'Coffre · 40 lei'}</span></div>
  </div>

  <p class="muted note">
    {#if unlocked}
      Débloqué. Les erreurs de diacritiques ne coûtent rien, et tu peux retenter autant que tu veux. Après la 1re victoire, chaque victoire a 1 chance sur 3 de lâcher un objet (une fois par jour).
    {:else}
      Se débloque quand tu réussis {Math.round(BOSS_UNLOCK * 100)} % de ces tableaux (présent et passé composé). Tu en es à {Math.round(progress * 100)} %.
    {/if}
  </p>

  <div class="grow"></div>
  {#if unlocked}
    <button class="btn block cj-big" onclick={fight}>Affronter le boss</button>
  {:else}
    <button class="btn block cj-big" onclick={trainFirst}>S'entraîner sur les irréguliers</button>
  {/if}
  <button class="later" onclick={() => go('apprendre', 'conjugaisons')}>Plus tard</button>
</section>
{#if defi}
  <DefiDialogue bossId="spiridus" name="Spiridușul" kicker="Boss d’Apprendre · Chișinău" bubbles={apprendreBubbles('spiridus', { ro: 'Hai, prinde-mă dacă poți!', fr: 'Allez, attrape-moi si tu peux !' }, !!$won)}
    onstart={start} onskip={() => (defi = false)} />
{/if}

<style>
  .boss { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 40px - env(safe-area-inset-top)); }
  .close { display: flex; justify-content: flex-end; margin: -8px -8px 0 0; }
  .hero { display: flex; flex-direction: column; align-items: center; gap: 6px; }
  .kicker { font-size: 12px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--ocre); }
  .hero h1 { margin: 0; font-size: 30px; font-weight: 700; }
  .center { text-align: center; font-size: 14px; }
  .center-chips { justify-content: center; }
  .static { cursor: default; }
  .facts { padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; font-size: 14px; }
  .facts > div { display: flex; justify-content: space-between; align-items: center; }
  .b { font-weight: 600; }
  .ocre { color: var(--ocre); }
  .note { font-size: 13px; text-align: center; margin: 0; }
  .grow { flex: 1; }
  .later { min-height: 44px; background: none; border: 0; color: var(--text-2); font-size: 14px; font-weight: 600; cursor: pointer; }
</style>
