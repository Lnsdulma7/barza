<script lang="ts">
  // « + Encore 5 mots » (retour de Léo, 2026-12-11) : encadré discret en pointillés ocre, pour qu'on voie que c'est
  // cliquable. Il apparaît avec une animation la première fois qu'on revient à l'accueil après une session du jour
  // (une fois par session terminée), avec l'étiquette « Nouveau ».
  import { onMount, untrack } from 'svelte'

  let { day, jour, onclick }: { day: string; jour: number; onclick: () => void } = $props()
  const KEY = 'barza.encore.vu'
  const stamp = untrack(() => `${day}:${jour}`)
  const fresh = localStorage.getItem(KEY) !== stamp
  onMount(() => { localStorage.setItem(KEY, stamp) })
</script>

<button class="encore" class:fresh {onclick}>
  <span class="plus" aria-hidden="true">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
  </span>
  <span class="txt">
    <span class="t">Encore 5 mots{#if fresh}<span class="tag">Nouveau</span>{/if}</span>
    <span class="s">Une nouvelle scène avec tes alliés</span>
  </span>
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
</button>

<style>
  .encore { display: flex; align-items: center; gap: 12px; margin: -2px 0 0 40px; min-height: 56px; padding: 10px 14px 10px 12px; box-sizing: border-box; text-align: left;
    background: color-mix(in srgb, var(--ocre) 7%, transparent); border: 1.5px dashed color-mix(in srgb, var(--ocre) 65%, transparent); border-radius: 14px;
    color: var(--text); font: inherit; cursor: pointer; }
  .encore:active { transform: translateY(1px); background: color-mix(in srgb, var(--ocre) 12%, transparent); }
  .plus { width: 28px; height: 28px; flex: none; display: grid; place-items: center; border-radius: 999px; border: 2px solid var(--ocre); box-sizing: border-box; }
  .txt { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .t { font-size: 15px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
  .s { font-size: 13px; color: var(--text-2); }
  .tag { font-size: 10px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: #1c140c; background: var(--ocre); border-radius: 999px; padding: 2px 7px; }
  /* Apparition : glisse depuis le fil, puis deux halos ocre. */
  .fresh { animation: apparait .55s cubic-bezier(.2, .9, .3, 1.2) .35s both, halo 1.1s ease-out 1s 2; }
  .fresh .plus { animation: tourne .6s ease-out .45s both; }
  @keyframes apparait { from { opacity: 0; transform: translateY(-10px) scale(.94); } to { opacity: 1; transform: none; } }
  @keyframes halo { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--ocre) 45%, transparent); } 100% { box-shadow: 0 0 0 12px transparent; } }
  @keyframes tourne { from { transform: rotate(-90deg) scale(.6); } to { transform: none; } }
  :global(html.reduce-motion) .fresh, :global(html.reduce-motion) .fresh .plus { animation: none; }
  @media (prefers-reduced-motion: reduce) { .fresh, .fresh .plus { animation: none; } }
</style>
