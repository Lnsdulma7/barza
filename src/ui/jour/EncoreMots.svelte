<script lang="ts">
  // « Découvrir 5 nouveaux mots ? » (retours de Léo, 2026-12-11 puis 2026-12-12) : encadré en pointillés ocre, avec
  // un allié de la prochaine scène à gauche (à la place du « + ») et un reflet brillant qui passe pour inviter à toucher.
  // Il apparaît avec une animation la première fois qu'on revient à l'accueil après une session du jour, avec « Nouveau ».
  import { onMount, untrack } from 'svelte'
  import type { AllyId } from '../../engine/journey'
  import { allySprite } from '../voyage/assets'

  let { day, jour, who, onclick }: { day: string; jour: number; who?: AllyId; onclick: () => void } = $props()
  const KEY = 'barza.encore.vu'
  const stamp = untrack(() => `${day}:${jour}`)
  const fresh = localStorage.getItem(KEY) !== stamp
  onMount(() => { localStorage.setItem(KEY, stamp) })
</script>

<button class="encore" class:fresh {onclick}>
  {#if who}
    <img class="ally" src={allySprite(who, 'parle')} alt="" width="36" height="39" />
  {:else}
    <span class="plus" aria-hidden="true">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
    </span>
  {/if}
  <span class="txt">
    <span class="t">Découvrir 5 nouveaux mots ?{#if fresh}<span class="tag">Nouveau</span>{/if}</span>
    <span class="s">{who ? 'Tes alliés discutent dans cette nouvelle scène.' : 'Cinq mots jamais vus, en petits exercices.'}</span>
  </span>
  <svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
  <span class="reflet" aria-hidden="true"></span>
</button>

<style>
  .encore { position: relative; overflow: hidden; display: flex; align-items: center; gap: 12px; margin: -2px 0 0 40px; min-height: 60px; padding: 10px 14px 10px 10px; box-sizing: border-box; text-align: left;
    background: color-mix(in srgb, var(--ocre) 8%, transparent); border: 1.5px dashed color-mix(in srgb, var(--ocre) 65%, transparent); border-radius: 14px;
    color: var(--text); font: inherit; cursor: pointer; }
  .encore:active { transform: translateY(1px); background: color-mix(in srgb, var(--ocre) 13%, transparent); }
  .ally { flex: none; image-rendering: pixelated; margin: -4px 0; }
  .plus { width: 28px; height: 28px; flex: none; display: grid; place-items: center; border-radius: 999px; border: 2px solid var(--ocre); box-sizing: border-box; }
  .txt { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .t { font-size: 15px; font-weight: 700; display: flex; align-items: center; flex-wrap: wrap; gap: 4px 8px; }
  .s { font-size: 13px; color: var(--text-2); }
  .chev { flex: none; }
  .tag { font-size: 10px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: #1c140c; background: var(--ocre); border-radius: 999px; padding: 2px 7px; }
  /* Reflet brillant : une bande claire traverse l'encadré toutes les 4 s. */
  .reflet { position: absolute; inset: 0; pointer-events: none;
    background: linear-gradient(105deg, transparent 35%, color-mix(in srgb, #fff 22%, transparent) 48%, color-mix(in srgb, var(--ocre) 30%, transparent) 52%, transparent 65%);
    transform: translateX(-110%); animation: reflet 4s ease-in-out 1.2s infinite; }
  @keyframes reflet { 0% { transform: translateX(-110%); } 30%, 100% { transform: translateX(110%); } }
  /* Apparition : glisse depuis le fil, puis deux halos ocre. */
  .fresh { animation: apparait .55s cubic-bezier(.2, .9, .3, 1.2) .35s both, halo 1.1s ease-out 1s 2; }
  .fresh .ally, .fresh .plus { animation: sautille .6s ease-out .45s both; }
  @keyframes apparait { from { opacity: 0; transform: translateY(-10px) scale(.94); } to { opacity: 1; transform: none; } }
  @keyframes halo { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--ocre) 45%, transparent); } 100% { box-shadow: 0 0 0 12px transparent; } }
  @keyframes sautille { from { transform: translateY(8px) scale(.7); opacity: 0; } 60% { transform: translateY(-4px); opacity: 1; } to { transform: none; } }
  :global(html.reduce-motion) .encore *, :global(html.reduce-motion) .fresh { animation: none; }
  :global(html.reduce-motion) .reflet { display: none; }
  @media (prefers-reduced-motion: reduce) { .fresh, .encore * { animation: none; } .reflet { display: none; } }
</style>
