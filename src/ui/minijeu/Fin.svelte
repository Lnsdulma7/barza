<script lang="ts">
  // J3 (gagné, +1 cœur) et J6 (raté, on rejoue) du lot 14.
  import CoeursLigne from '../coeurs/CoeursLigne.svelte'
  import { heartsLive } from '../coeurs/store'
  import { vulpita, type Retenir } from './assets'
  import type { TropheeUp } from '../../db/trophees-data'
  import TropheeGagne from '../trophees/TropheeGagne.svelte'

  let { ups = [], won, gained, label, sub, retenir, demain, onagain, onclose }: {
    /** Montées de palier des trophées (v0.47). */
    ups?: TropheeUp[]
    won: boolean
    /** +1 cœur gagné (première victoire du jour). */
    gained: boolean
    label: string
    sub: string
    retenir: Retenir[]
    demain: string
    onagain: () => void
    onclose: () => void
  } = $props()
  let h = $derived($heartsLive)
</script>

<section class="fin">
  <div class="grow"></div>
  <div class="top">
    <img class="px" src={vulpita(won ? 'fiere' : 'decue')} alt={won ? 'Vulpița, fière' : 'Vulpița, déçue'} width="130" height="139" />
    <span class="label">{label}</span>
    <h1>{won ? 'Bravo, Léo!' : 'Pas cette fois'}</h1>
    <span class="muted s14">{sub}</span>
    {#if won && h}
      <span class="gain">
        <CoeursLigne count={h.count} size={22} />
        {#if gained}<b>+1</b>{/if}
      </span>
      {#if !gained}<span class="muted s13">Ton cœur du jour est déjà gagné : cette partie était pour le plaisir.</span>{/if}
    {/if}
  </div>
  {#if won && ups.length}<TropheeGagne {ups} />{/if}
  <div class="card ret">
    <span class="label">À retenir</span>
    {#each retenir as r, k (k)}
      <span><b lang="ro">{r.ro}</b> <span class="muted">· {r.note}</span></span>
    {/each}
    <span class="muted s12">{won ? demain : 'Aucun cœur perdu ici. Rejoue autant que tu veux aujourd’hui.'}</span>
  </div>
  <div class="grow"></div>
  {#if won}
    <button class="btn block" onclick={onclose}>Continuer</button>
    <button class="link" onclick={onagain}>Rejouer</button>
  {:else}
    <button class="btn block" onclick={onagain}>Rejouer</button>
    <button class="link" onclick={onclose}>Plus tard</button>
  {/if}
</section>

<style>
  .fin { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 32px - env(safe-area-inset-top)); }
  .grow { flex: 1; }
  .top { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; }
  h1 { margin: 0; font-size: 30px; font-weight: 700; }
  .gain { display: flex; align-items: center; gap: 8px; margin-top: 6px; }
  .gain b { font-family: var(--font-title); font-size: 22px; color: var(--accent); }
  .ret { display: flex; flex-direction: column; gap: 6px; padding: 10px 14px; font-size: 14px; }
  .label { font-size: 13px; font-weight: 700; color: var(--ocre); }
  .ret .label { color: var(--text-2); }
  .px { image-rendering: pixelated; }
  .link { min-height: 52px; background: none; border: 0; color: var(--text-2); font: inherit; font-size: 15px; cursor: pointer; }
  .s14 { font-size: 14px; } .s13 { font-size: 13px; } .s12 { font-size: 12px; }
</style>
