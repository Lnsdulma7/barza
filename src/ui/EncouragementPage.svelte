<script lang="ts">
  // Barza encourage en plein écran aux trois quarts d'une session. v0.59 : version origami « Le cri » (animation n° 13 de la planche
  // « toutes les animations en origami », choisie par Léo le 2026-12-18) : Barza fonce vers l'écran, « HAI ! » éclate avec un éclair,
  // une onde et une secousse, des rayons tournent derrière, la piste d'arrivée se remplit. Son « Claque et élan » (v0.27).
  // Jamais de gain, jamais de reproche. Elle reste jusqu'à ce qu'on touche l'écran ou « On continue ! ».
  import { t } from '../i18n'
  import { getTargetLang, getUiLang } from '../engine/langs'
  import { phrase } from '../engine/phrases-langue'
  import { onMount } from 'svelte'
  import Cigogne from './Cigogne.svelte'
  import { feedback } from './sfx'
  import { reducedMotion } from './fx/confetti'
  import { encouragementTag, pickEncouragement } from '../engine/encouragement'

  /** `reste` : questions restantes (étiquette) ; absent = « Presque au bout ». */
  let { reste, onclose }: { reste?: number; onclose: () => void } = $props()
  const msg = pickEncouragement()
  const still = reducedMotion()
  // 18 traits qui jaillissent derrière Barza (couleurs alternées), coupés si on réduit les animations.
  const lines = Array.from({ length: 18 }, (_, i) => ({ r: i * 20, d: (0.1 + (i % 4) * 0.07).toFixed(2), c: i % 2 ? '#fff0b8' : '#f2c94e' }))
  let slam = $state(still)
  let flash = $state(false)
  let shake = $state(false)

  onMount(() => {
    // Le son part avec l'apparition ; les réglages « Sons » et « Vibrations » du Profil sont respectés par feedback().
    const tSon = setTimeout(() => void feedback('encouragement'), 120)
    // Le « HAI ! » éclate quand Barza arrive : éclair blanc, onde de choc, secousse.
    const tHai = still ? undefined : setTimeout(() => {
      slam = true; flash = true; shake = true
      setTimeout(() => (flash = false), 320)
      setTimeout(() => (shake = false), 420)
    }, 450)
    return () => { clearTimeout(tSon); clearTimeout(tHai) }
  })
  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); onclose() }
  }
</script>

<svelte:window onkeydown={onKey} />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="ov" class:still class:shake role="dialog" aria-modal="true" aria-labelledby="enc-ro" tabindex="-1" onclick={onclose}>
  <div class="rays" aria-hidden="true"></div>
  <div class="lines" aria-hidden="true">{#each lines as l}<i style:--r="{l.r}deg" style:--d="{l.d}s" style:--c={l.c}></i>{/each}</div>
  <div class="flash" class:on={flash} aria-hidden="true"></div>
  {#if slam && !still}<div class="shock" aria-hidden="true"></div>{/if}
  <span class="tag">{encouragementTag(reste)}</span>
  <div class="bz"><Cigogne humeur="hourra" taille={230} /></div>
  <div class="hai" class:on={slam} lang={getTargetLang()} aria-hidden="true">{phrase('encHai')}</div>
  <div class="say">
    <div class="ro" id="enc-ro" lang={getTargetLang()}>{msg.ro}</div>
    {#if getUiLang() !== getTargetLang()}<div class="fr">{msg.fr}</div>{/if}
    <div class="track" aria-hidden="true"><i class="tf"></i><b class="fin"></b></div>
  </div>
  <button class="btn go" onclick={(e) => { e.stopPropagation(); onclose() }}>{t('encouragement.continuer')}</button>
</div>

<style>
  .ov {
    position: fixed; inset: 0; z-index: 45; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; text-align: center; overflow: hidden;
    padding: env(safe-area-inset-top) 18px calc(96px + env(safe-area-inset-bottom));
    background: radial-gradient(70% 45% at 50% 40%, #ff8a3a, #c8433d 45%, #5a1a14);
    animation: fade .25s ease-out both; cursor: pointer; color: #fff;
  }
  .rays { position: absolute; left: 50%; top: 38%; width: 720px; height: 720px; margin: -360px; opacity: .55; pointer-events: none;
    background: repeating-conic-gradient(from 0deg, #ffd23f33 0 9deg, #0000 9deg 24deg);
    -webkit-mask: radial-gradient(closest-side, #000 20%, transparent); mask: radial-gradient(closest-side, #000 20%, transparent);
    animation: spin 5s linear infinite; }
  .lines { position: absolute; left: 50%; top: 38%; width: 0; height: 0; pointer-events: none; }
  .lines i { position: absolute; width: 5px; height: 46px; margin-left: -2.5px; top: -160px; transform-origin: 50% 160px; border-radius: 3px; background: var(--c); opacity: 0; animation: lns .6s ease-out both; animation-delay: var(--d); }
  .flash { position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; }
  .flash.on { animation: flash .3s ease-out; }
  .shock { position: absolute; left: 50%; top: 52%; width: 40px; height: 40px; margin: -20px; border-radius: 50%; border: 4px solid #fff0b8; box-shadow: 0 0 18px #fff0b8; animation: shock .6s ease-out both; pointer-events: none; }
  .tag { position: relative; font-size: 13px; font-weight: 700; color: #fff; background: rgb(0 0 0 / .25); border-radius: 99px; padding: 5px 12px; animation: up .3s .15s both; }
  .bz { position: relative; margin-top: 6px; animation: zoom .5s cubic-bezier(.2, 1.4, .4, 1) both; }
  .hai { position: relative; margin-top: -6px; font-family: var(--font-title); font-size: 58px; font-weight: 800; line-height: 1; letter-spacing: .02em; color: #fff; text-shadow: 0 3px 0 #8e2a1e, 0 0 24px #ffd23f; opacity: 0; }
  .hai.on { animation: slam .5s cubic-bezier(.2, 1.6, .4, 1) both; }
  .say { position: relative; padding: 0 8px; width: 100%; }
  .ro { font-family: var(--font-title); font-size: 30px; font-weight: 800; line-height: 1.1; animation: up .4s .9s both; }
  .fr { margin-top: 6px; font-size: 16px; font-weight: 700; animation: up .4s 1s both; }
  .track { position: relative; width: 220px; height: 14px; margin: 16px auto 0; border-radius: 8px; background: rgb(0 0 0 / .3); animation: up .3s 1.2s both; }
  .tf { position: absolute; left: 0; top: 0; bottom: 0; width: 0; border-radius: 8px; background: #ffd23f; animation: fill .9s 1.3s ease-out forwards; }
  .fin { position: absolute; right: -6px; top: -7px; width: 28px; height: 28px; border-radius: 6px; border: 2px solid #fff;
    background: conic-gradient(#fff 25%, #1c140c 0 50%, #fff 0 75%, #1c140c 0) 0 0 / 14px 14px; }
  .go { position: absolute; left: 16px; right: 16px; bottom: calc(24px + env(safe-area-inset-bottom)); width: auto; max-width: 420px; margin: 0 auto; animation: up .3s 1.4s both; }
  .shake { animation: shk .4s linear 1, fade .25s ease-out both; }
  .still *, .still { animation: none !important; }
  .still .hai { opacity: 1; }
  .still .lines, .still .rays { display: none; }
  :global(:root.reduce-motion) .ov * { animation: none !important; }
  :global(:root.reduce-motion) .ov .hai { opacity: 1; }
  :global(:root.reduce-motion) .ov .lines, :global(:root.reduce-motion) .ov .rays { display: none; }
  @keyframes fade { from { opacity: 0; } }
  @keyframes up { from { opacity: 0; transform: translateY(14px); } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes zoom { 0% { opacity: 0; transform: scale(.2) translateY(60px); } 100% { opacity: 1; transform: none; } }
  @keyframes slam { 0% { opacity: 0; transform: scale(3.2); } 60% { opacity: 1; transform: scale(.9); } 100% { opacity: 1; transform: none; } }
  @keyframes lns { 0% { opacity: 0; transform: rotate(var(--r)) translateY(30px) scaleY(.2); } 40% { opacity: 1; } 100% { opacity: 0; transform: rotate(var(--r)) translateY(-40px) scaleY(1); } }
  @keyframes flash { from { opacity: .7; } to { opacity: 0; } }
  @keyframes shock { 0% { opacity: .95; transform: scale(1); } 100% { opacity: 0; transform: scale(14); } }
  @keyframes fill { to { width: 75%; } }
  @keyframes shk { 0%, 100% { transform: none; } 25% { transform: translate(5px, 2px); } 50% { transform: translate(-5px, -2px); } 75% { transform: translate(3px, 0); } }
</style>
