<script lang="ts">
  // Barza surgit en plein écran aux trois quarts d'une session (v0.27, maquette validée par Léo le 2026-12-16) :
  // expression « Hourra », son « Claque et élan », message roumain. Jamais de gain, jamais de reproche.
  // Elle reste jusqu'à ce qu'on touche l'écran ou « On continue ! ».
  import { onMount } from 'svelte'
  import Cigogne from './Cigogne.svelte'
  import { feedback } from './sfx'
  import { encouragementTag, pickEncouragement } from '../engine/encouragement'

  /** `reste` : questions restantes (étiquette) ; absent = « Presque au bout ». */
  let { reste, onclose }: { reste?: number; onclose: () => void } = $props()
  const msg = pickEncouragement()
  // Petites étincelles ocre qui partent derrière Barza (coupées si on réduit les animations).
  const sparks = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2
    const r = 90 + ((i * 37) % 40)
    return { dx: Math.round(Math.cos(a) * r), dy: Math.round(Math.sin(a) * r * 0.8) }
  })

  onMount(() => {
    // Le son part avec l'apparition ; les réglages « Sons » et « Vibrations » du Profil sont respectés par feedback().
    const t = setTimeout(() => void feedback('encouragement'), 120)
    return () => clearTimeout(t)
  })
  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); onclose() }
  }
</script>

<svelte:window onkeydown={onKey} />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="ov" role="dialog" aria-modal="true" aria-labelledby="enc-ro" tabindex="-1" onclick={onclose}>
  <div class="frise top"></div>
  <span class="tag">{encouragementTag(reste)}</span>
  <div class="bz">
    <div class="halo"></div>
    <div class="sparks" aria-hidden="true">{#each sparks as s}<i style:--dx="{s.dx}px" style:--dy="{s.dy}px"></i>{/each}</div>
    <Cigogne humeur="hourra" taille={280} />
  </div>
  <div class="say">
    <div class="ro" id="enc-ro" lang="ro">{msg.ro}</div>
    <div class="fr">{msg.fr}</div>
    <div class="road" aria-hidden="true"><b></b><s class="f"></s><b></b><s class="f"></s><b></b><s></s><b class="last"></b></div>
  </div>
  <button class="btn go" onclick={(e) => { e.stopPropagation(); onclose() }}>On continue !</button>
  <div class="frise bot"></div>
</div>

<style>
  .ov {
    position: fixed; inset: 0; z-index: 45; display: flex; flex-direction: column; align-items: center; justify-content: space-between; text-align: center;
    padding: 0 0 calc(22px + env(safe-area-inset-bottom));
    background: radial-gradient(circle at 50% 42%, #5a3a1c 0, #2a1b12 46%, #17120f 80%);
    animation: fade .25s ease-out both; cursor: pointer;
  }
  .frise { width: 100%; }
  .top { animation: slide .4s ease-out both; margin-top: env(safe-area-inset-top); }
  .tag { margin-top: 18px; font-size: 13px; font-weight: 700; color: var(--ocre); background: rgb(233 184 114 / .12); border-radius: 99px; padding: 5px 12px; animation: up .3s .15s both; }
  .bz { position: relative; width: min(74vw, 300px); margin-top: 4px; display: grid; place-items: center; animation: rise .75s cubic-bezier(.2, 1.5, .45, 1) .12s both; }
  .halo { position: absolute; inset: 8% 4%; border-radius: 50%; background: radial-gradient(circle, rgb(233 184 114 / .27), transparent 65%); animation: halo 2.4s ease-in-out infinite; }
  .bz :global(.cigogne) { position: relative; }
  .sparks i { position: absolute; left: 50%; top: 48%; width: 7px; height: 7px; background: var(--ocre); opacity: 0; animation: spark .7s ease-out .5s both; }
  .say { padding: 0 18px; animation: pop .4s cubic-bezier(.2, 1.6, .5, 1) .55s both; }
  .ro { font-family: var(--font-title); font-size: 30px; font-weight: 800; line-height: 1.1; color: var(--text); }
  .fr { color: var(--text-2); margin-top: 6px; font-size: 15px; }
  .road { display: flex; justify-content: center; align-items: center; gap: 6px; margin: 14px 0 0; animation: up .35s .85s both; }
  .road b { width: 22px; height: 22px; transform: rotate(45deg); border-radius: 4px; background: var(--accent); }
  .road b.last { background: transparent; box-shadow: inset 0 0 0 3px var(--ocre); animation: pulse 1.1s ease-in-out 1.2s infinite; }
  .road s { width: 22px; height: 4px; background: var(--line); border-radius: 2px; }
  .road s.f { background: var(--accent); }
  .go { width: calc(100% - 32px); max-width: 420px; animation: up .3s 1.1s both; }
  .bot { opacity: .9; }
  @keyframes fade { from { opacity: 0; } }
  @keyframes slide { from { transform: scaleX(0); } }
  @keyframes up { from { opacity: 0; transform: translateY(14px); } }
  @keyframes rise { 0% { opacity: 0; transform: translateY(70%) scale(.8, 1.1); } 60% { opacity: 1; transform: translateY(-6%) scale(1.05, .95); } 100% { transform: none; } }
  @keyframes pop { 0% { opacity: 0; transform: scale(.6); } 100% { opacity: 1; transform: none; } }
  @keyframes halo { 0%, 100% { transform: scale(1); opacity: .8; } 50% { transform: scale(1.1); opacity: 1; } }
  @keyframes spark { 0% { opacity: 1; transform: translate(-50%, -50%); } 100% { opacity: 0; transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) rotate(90deg); } }
  @keyframes pulse { 50% { box-shadow: inset 0 0 0 3px var(--ocre), 0 0 0 6px rgb(233 184 114 / .2); } }
</style>
