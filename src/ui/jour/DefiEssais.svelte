<script lang="ts">
  // Page de défi qui surgit quand les deuxièmes essais commencent (option D1 validée par Léo le 2026-12-22,
  // seuil de 2 exercices). Elle remplace l'encouragement des trois quarts dans la même marche : deux pages
  // pleines dans un si court moment se gêneraient. Ocre, la couleur de la jauge crantée (demande de Léo) :
  // le rouge reste aux erreurs, aux cœurs perdus et au bouton Continuer.
  import { onMount } from 'svelte'
  import { t } from '../../i18n'
  import { getTargetLang, getUiLang } from '../../engine/langs'
  import { phrase } from '../../engine/phrases-langue'
  import Cigogne from '../Cigogne.svelte'
  import { feedback } from '../sfx'
  import { reducedMotion } from '../fx/confetti'

  let { nombre, onclose }: { nombre: number; onclose: () => void } = $props()

  const still = reducedMotion()
  /** Un cran par exercice à reprendre, comme la jauge de l'en-tête : la page annonce ce qu'on va voir. */
  let crans = $derived(Array.from({ length: nombre }, (_, i) => i))
  let pose = $state(still)

  onMount(() => {
    // Son discret : le son de fête de l'encouragement sonnerait faux après une série d'erreurs.
    const son = setTimeout(() => void feedback('etape'), 120)
    const pose2 = still ? undefined : setTimeout(() => (pose = true), 420)
    return () => { clearTimeout(son); clearTimeout(pose2) }
  })

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); onclose() }
  }
</script>

<svelte:window onkeydown={onKey} />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="ov" class:still role="dialog" aria-modal="true" aria-label={t('defiEssais.compte', { n: nombre })} tabindex="-1" onclick={onclose}>
  <div class="rays" aria-hidden="true"></div>
  <div class="halo" aria-hidden="true"></div>

  <span class="tag">{t('defiEssais.tag')}</span>
  <div class="bz"><Cigogne humeur="fiere" taille={200} /></div>
  <div class="ro" lang={getTargetLang()}>{phrase('defiEssais')}</div>
  {#if getUiLang() !== getTargetLang()}<div class="fr">{t('defiEssais.phraseFr')}</div>{/if}

  <div class="n" class:on={pose}>{nombre}</div>
  <p class="quoi">{t('defiEssais.exercices')}</p>

  <div class="crans" aria-hidden="true">{#each crans as c}<i style:--d="{0.9 + c * 0.07}s"></i>{/each}</div>

  <p class="dit">{t('defiEssais.promesse')}</p>
  <button class="btn go" onclick={(e) => { e.stopPropagation(); onclose() }}>{t('defiEssais.go')}</button>
</div>

<style>
  .ov {
    position: fixed; inset: 0; z-index: 45; display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 2px; text-align: center; overflow: hidden; cursor: pointer; color: #f6eee4;
    padding: env(safe-area-inset-top) 18px calc(72px + env(safe-area-inset-bottom));
    background: radial-gradient(72% 46% at 50% 38%, #4a3418, #2a1d10 48%, #17120f);
    animation: fade .25s ease-out both;
  }
  .rays {
    position: absolute; left: 50%; top: 36%; width: 720px; height: 720px; margin: -360px; opacity: .3; pointer-events: none;
    background: repeating-conic-gradient(from 0deg, #e9b87259 0 9deg, #0000 9deg 24deg);
    -webkit-mask: radial-gradient(closest-side, #000 18%, transparent); mask: radial-gradient(closest-side, #000 18%, transparent);
    animation: spin 7s linear infinite;
  }
  .halo { position: absolute; left: 50%; top: 36%; width: 380px; height: 380px; margin: -190px; border-radius: 50%; pointer-events: none;
    background: radial-gradient(circle, #e9b87257 0%, transparent 68%); }
  .tag { position: relative; font-size: 13px; font-weight: 700; background: rgb(0 0 0 / .3); border-radius: 99px; padding: 5px 12px; animation: up .3s .15s both; }
  .bz { position: relative; margin-top: 4px; animation: zoom .5s cubic-bezier(.2, 1.4, .4, 1) both; }
  /* Écran court : la page ne défile pas, Barza doit rétrécir au lieu d'être coupée. */
  @media (max-height: 700px) { .bz { transform: scale(.78); margin: -14px 0; } }
  .ro { position: relative; margin-top: 4px; font-family: var(--font-title); font-size: 26px; font-weight: 800; color: #f6eee4; animation: up .4s .7s both; }
  .fr { position: relative; margin-top: 4px; font-size: 15px; color: #cbbba6; animation: up .4s .8s both; }
  .n { position: relative; margin-top: 14px; font-family: var(--font-title); font-size: 72px; font-weight: 800; line-height: 1; color: #e9b872; opacity: 0; }
  .n.on { animation: slam .5s cubic-bezier(.2, 1.6, .4, 1) both; }
  .quoi { position: relative; margin: 2px 0 0; font-size: 14px; color: #cbbba6; animation: up .4s 1s both; }
  .crans { position: relative; display: flex; gap: 4px; width: min(240px, 70%); margin: 16px 0 0; }
  /* Même grammaire que la jauge de l'en-tête : creux cerclé = en cours, sourd = à venir.
     Ocre plein voudrait dire « déjà repris », l'inverse de ce que la page annonce (revue UX/UI). */
  .crans i { flex: 1; height: 10px; border-radius: 999px; background: #4a3f36; animation: up .3s var(--d) both; }
  .crans i:first-child { background: #2d2420; box-shadow: inset 0 0 0 2px #e9b872; }
  .dit { position: relative; margin: 14px 0 0; max-width: 270px; font-size: 13.5px; line-height: 1.5; color: #cbbba6; animation: up .4s 1.3s both; }
  .go {
    position: absolute; left: 16px; right: 16px; bottom: calc(24px + env(safe-area-inset-bottom)); width: auto; max-width: 420px; margin: 0 auto;
    background: #e9b872; color: #2a1d10; animation: up .3s 1.4s both;
  }
  .still *, .still { animation: none !important; }
  .still .n { opacity: 1; }
  /* Le halo reste : il n'est pas animé, il porte la lumière de la page. Seuls les rayons tournants partent. */
  .still .rays { display: none; }
  :global(:root.reduce-motion) .ov * { animation: none !important; }
  :global(:root.reduce-motion) .ov .n { opacity: 1; }
  :global(:root.reduce-motion) .ov .rays { display: none; }
  @keyframes fade { from { opacity: 0; } }
  @keyframes up { from { opacity: 0; transform: translateY(14px); } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes zoom { 0% { opacity: 0; transform: scale(.3) translateY(50px); } 100% { opacity: 1; transform: none; } }
  @keyframes slam { 0% { opacity: 0; transform: scale(2.6); } 60% { opacity: 1; transform: scale(.92); } 100% { opacity: 1; transform: none; } }
</style>
