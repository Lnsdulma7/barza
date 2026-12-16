<script lang="ts">
  // Explication du gel de série, ouverte en touchant un gel (data-gel) n'importe où dans l'app.
  import { onMount } from 'svelte'
  import { liveQuery } from 'dexie'
  import { loadXpContext } from '../../db/xp-data'
  import { FREEZE_EVERY, FREEZE_MAX } from '../../engine/xp'
  import { GIVRE } from './store'
  import { gelSheet, closeGel } from '../gel.svelte'

  const xp = liveQuery(() => loadXpContext())
  let have = $derived($xp ? $xp.streak.freezes + $xp.streak.boughtLeft : 0)
  let btn: HTMLButtonElement | undefined = $state()
  onMount(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && closeGel()
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  })
  $effect(() => { if (gelSheet.open) btn?.focus() })
</script>

{#if gelSheet.open}
  <div class="scrim" role="presentation" onclick={closeGel}></div>
  <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="gel-title">
    <div class="handle" aria-hidden="true"></div>
    <h1 id="gel-title"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={GIVRE} stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3 7l18 10M21 7L3 17"/></svg>Le gel de série</h1>
    <p>Un gel sauve ta série un jour où tu n’as pas pratiqué : elle continue, sans augmenter. Il s’utilise <b>tout seul</b>, tu n’as rien à faire.</p>
    {#if $xp}<p class="stock">En réserve : <b style:color={GIVRE}>{have}</b> gel{have > 1 ? 's' : ''}</p>{/if}
    <div class="rows">
      <div class="r"><b>Le gagner</b><span class="muted s13">Un gel est offert tous les {FREEZE_EVERY} jours de série (au 7e, 14e, 21e jour…). Tu peux en garder {FREEZE_MAX} au plus.</span></div>
      <div class="r"><b>L’acheter</b><span class="muted s13">Boutique, rayon « Utile » : 300 lei. Un seul gel acheté à la fois en réserve ; il est utilisable dès le lendemain.</span></div>
      <div class="r"><b>Le trouver</b><span class="muted s13">Un coffre peut en contenir un, de temps en temps.</span></div>
    </div>
    <p class="muted s13">Les gels gagnés servent en premier, puis ceux achetés. Chaque jour manqué utilise un gel ; sans gel en réserve, la série repart de zéro.</p>
    <a class="btn secondary block" href="#/profil/boutique" onclick={closeGel}>Voir la boutique</a>
    <button class="btn block" bind:this={btn} onclick={closeGel}>Compris</button>
  </div>
{/if}

<style>
  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.6); z-index: 40; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 41; max-width: 560px; max-height: 88vh; overflow-y: auto; margin: 0 auto; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0; padding: 10px 20px calc(24px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 12px; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; flex: none; }
  h1 { margin: 0; font-size: 24px; font-weight: 700; display: flex; align-items: center; gap: 10px; }
  p { margin: 0; font-size: 14px; line-height: 1.5; }
  .stock { font-size: 16px; }
  .rows { background: var(--bg); border-radius: var(--radius-s); padding: 10px 12px; display: flex; flex-direction: column; gap: 10px; }
  .r { display: flex; flex-direction: column; gap: 2px; }
  .btn.block { display: block; text-align: center; text-decoration: none; padding: 14px 16px; box-sizing: border-box; }
</style>
