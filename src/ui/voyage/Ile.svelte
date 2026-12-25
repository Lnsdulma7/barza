<script lang="ts">
  import { t } from '../../i18n'
  // La grande île de la ville en cours : socles, boss, empreintes de Barza et allié. Toute la scène est dessinée sur une
  // page de 390 × 760 px (engine/route-iles.ts) ; elle reste centrée et garde ses proportions sur les écrans plus larges.
  // `opening` : la ville vient de s'ouvrir. Barza atterrit sur l'île blanche, la couleur s'étale sous ses pattes, puis
  // les étapes poussent.
  import type { PathCity, PathNode } from '../../engine/route-chemin'
  import { barzaSpot, footprints, ISLE, SLOT_POS, type IsleStep } from '../../engine/route-iles'
  import { objetIcon } from '../coeurs/store'
  import { allySprite, bossSprite } from './assets'
  import { barzaUrl, isleUrl, socleUrl } from './iles-assets'
  import { fmt } from './store'

  let { city, steps, opening = false, onstep }: { city: PathCity; steps: IsleStep[]; opening?: boolean; onstep: (node: PathNode) => void } = $props()
  let cur = $derived(steps.find((s) => s.cur))
  let arrival = $derived(city.nodes[0])
  // Empreintes : arrivée, étapes dans l'ordre, bas de l'île ; franches jusqu'à l'étape « À toi ! ».
  let prints = $derived(footprints([[196, 236], ...steps.map((s) => SLOT_POS[s.slot]), [200, 746]], cur ? steps.indexOf(cur) + 1 : 99))
  let barza = $derived(cur ? barzaSpot(cur.slot) : undefined)
  let allyAt = $derived(city.index === 0 ? [60, 246] : cur?.slot === 'co' ? [300, 212] : [186, 222])
  const sizeOf = (s: IsleStep) => (s.slot === 'S' ? 118 : 86)
  const stateLabel = (s: IsleStep) => (s.done ? t('voyage.fait') : s.closed ? t('voyage.ferme') : t('voyage.ouvert'))
</script>

<div class="isle" class:opening style="width:{ISLE.w}px;height:{ISLE.h}px">
  {#if opening}<img class="fond vierge blanc" src={isleUrl('grande', city.index, true)} alt="" />{/if}
  <img class="fond couleur" src={isleUrl('grande', city.index)} alt="" />
  <svg class="prints" viewBox="0 0 {ISLE.w} {ISLE.h}" fill="none" stroke="var(--ile-pas)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    {#each prints as p}
      <path class="print" opacity={p.faded ? 0.28 : 0.9} transform="translate({p.x.toFixed(1)} {p.y.toFixed(1)}) scale(1 .55) rotate({p.angle.toFixed(0)}) translate({p.side * 6} 0)" d="M0 7V-9M0 2L-7-6M0 2L7-6" />
    {/each}
  </svg>

  <button class="ally" style="left:{allyAt[0]}px;top:{allyAt[1]}px" aria-label={arrival.title} onclick={() => onstep(arrival)}>
    <img src={allySprite(city.stage.greeting.ally, 'parle')} alt="" width="58" height="65" />
  </button>

  {#each steps as s, i (s.node.key)}
    {@const w = sizeOf(s)}
    {@const big = s.slot === 'S'}
    {@const base = big ? 80 : 82}
    <button class="step" class:closed={s.closed} class:big data-cur={s.cur || undefined} style="left:{SLOT_POS[s.slot][0]}px;top:{SLOT_POS[s.slot][1]}px;--d:{i + 1}" aria-label={t('voyage.noeudAria', { titre: s.node.title, etat: stateLabel(s) })} onclick={() => onstep(s.node)}>
      <img class="so" src={socleUrl(city.index, big, s.closed)} class:blanc={s.closed} alt="" />
      {#if s.slot === 'co'}
        <img class="piece" src={objetIcon(s.done ? 'coffre-ouvert' : 'coffre')} alt="" width="58" height="58" style="bottom:{base - 4}px" />
      {:else if s.node.bossId}
        <img class="piece" src={bossSprite(s.node.bossId, s.done ? 'vaincu' : 'defi')} alt="" width={w} height={(w * 9) / 8} style="bottom:{base - w * 0.1}px" />
      {/if}
      {#if s.done}<span class="ok" class:big aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>{/if}
      {#if s.cur}<span class="bubble" style="bottom:{base + (w * 9) / 8 - w * 0.1 + 4}px">{s.closed ? t('voyage.gagneXp') : t('voyage.aToi')}</span>{/if}
      <span class="nom"><i>{s.node.title}{#if s.closed && big && s.node.thr}<small>{t('voyage.desXp', { xp: fmt(s.node.thr) })}</small>{/if}</i></span>
    </button>
  {/each}

  {#if barza}
    <span class="moi" style="left:{barza[0]}px;top:{barza[1]}px"><img src={barzaUrl(cur?.closed ? 'penche' : 'salut')} alt="" width="180" height="170" /></span>
  {/if}
</div>

<style>
  .isle { --ile-pas: #8a5a3a; position: relative; left: 50%; margin-left: -195px; }
  .fond { position: absolute; inset: 0; width: 100%; height: 100%; }
  .prints { position: absolute; inset: 0; overflow: visible; pointer-events: none; }
  .step { position: absolute; width: 150px; height: 150px; margin: -75px 0 0 -75px; border: 0; background: none; padding: 0; transition: scale .12s; color: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .step:active { scale: .94; }
  .so { position: absolute; inset: 0; width: 150px; height: 150px; }
  .piece { position: absolute; left: 50%; translate: -50% 0; }
  .closed .piece { filter: grayscale(1) brightness(1.55) contrast(.55) sepia(.22); }
  .nom { position: absolute; top: 104px; left: 50%; translate: -50% 0; width: max-content; max-width: 140px; font-size: 14px; line-height: 1.2; font-weight: 700; text-align: center; color: #2a1d16; }
  .big .nom { top: 120px; max-width: 170px; }
  .nom i { font-style: normal; display: inline-block; background: #fffdf8; border-radius: .6em; padding: .1em .6em .15em; }
  .nom small { display: block; font-size: .93em; font-weight: 600; color: #6a5444; }
  .ok { position: absolute; width: 26px; height: 26px; border-radius: 50%; background: #2f7a28; display: grid; place-items: center; left: 98px; top: 72px; box-shadow: 0 0 0 2.5px #fff; }
  .ok.big { left: 112px; top: 84px; }
  .bubble { position: absolute; left: 50%; translate: -50% 0; background: #fffdf8; color: #b8362a; font-weight: 800; font-size: 15px; padding: 6px 14px; border-radius: 14px; white-space: nowrap; animation: bob 1.7s ease-in-out infinite; z-index: 3; }
  .bubble::after { content: ''; position: absolute; left: 50%; top: 100%; margin-left: -7px; border: 7px solid transparent; border-top-color: #fffdf8; border-bottom: 0; }
  .moi { position: absolute; width: 180px; height: 170px; margin: -128px 0 0 -90px; pointer-events: none; transform-origin: 50% 76%; animation: hop 2.6s ease-in-out infinite; }
  .ally { position: absolute; border: 0; background: none; padding: 0; min-width: 44px; min-height: 44px; }
  /* Villes fermées : en papier blanc ; la nuit, un papier gris pour qu'elles ne brillent pas plus que la ville en cours. */
  :global(:root:not([data-theme='ivoire'])) .blanc { filter: brightness(.42) saturate(.9); }
  :global(:root:not([data-theme='ivoire'])) .so.blanc { filter: brightness(.8); }
  /* Ouverture : Barza arrive sur l'île blanche, la couleur s'étale sous ses pattes, puis les étapes poussent. */
  .opening .couleur { animation: spread 1.3s .55s cubic-bezier(.45, 0, .35, 1) both; }
  .opening .vierge { animation: leave .1s 1.9s both; }
  .opening .moi { animation: land .6s .05s cubic-bezier(.3, 1.3, .5, 1) both, hop 2.6s 2s ease-in-out infinite; }
  .opening .step, .opening .ally { animation: grow .5s cubic-bezier(.2, 1.6, .4, 1) both; animation-delay: calc(1.5s + var(--d, 0) * .16s); }
  .opening .prints { animation: fade .4s 1.8s both; }
  @keyframes spread { from { clip-path: circle(0 at 220px 326px); } to { clip-path: circle(520px at 220px 326px); } }
  @keyframes leave { to { opacity: 0; } }
  @keyframes land { 0% { transform: translateY(-190px) scale(.94, 1.06); opacity: 0; } 25% { opacity: 1; } 70% { transform: scale(1.1, .86); } 100% { transform: none; } }
  @keyframes grow { from { transform: scale(0); opacity: 0; } 30% { opacity: 1; } to { transform: none; opacity: 1; } }
  @keyframes fade { from { opacity: 0; } }
  @keyframes bob { 50% { transform: translateY(-5px); } }
  @keyframes hop { 0%, 66%, 100% { transform: none; } 70% { transform: scale(1.04, .94); } 78% { transform: translateY(-10px) scale(.98, 1.03); } 87% { transform: scale(1.04, .95); } }
  :global(.reduce-motion) .isle *, :global(.reduce-motion) .isle { animation: none !important; }
  @media (prefers-reduced-motion: reduce) { .isle *, .isle { animation: none !important; } .vierge { display: none; } }
  :global(.reduce-motion) .vierge { display: none; }
</style>
