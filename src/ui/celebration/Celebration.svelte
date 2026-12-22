<script lang="ts">
  // Pages de célébration (v0.28, maquette animée validée par Léo le 2026-12-16) :
  //  - « La flamme » : la série du jour est validée (100 XP), en 2 temps : la série, puis le coffre du jour ;
  //  - « Objectif atteint » : seulement si l'objectif d'XP tombe sans que la série le fasse ; sinon une ligne sur la page de série.
  // Jamais de reproche, jamais de gain de temps passé. Sons et vibrations suivent les réglages ; animation réduite = sans mouvement.
  import { t } from '../../i18n'
  import { onDestroy, onMount } from 'svelte'
  import { openChest, syncChests } from '../../db/objets-data'
  import { LEI_BONUS } from '../../engine/lei'
  import { libelleJour, semaineRecente, serieMessage } from '../../engine/celebration'
  import { chestKeyJour, chestKeySerie, chestLook, coffreDuJour, semainePos, type ChestContent } from '../../engine/objets'
  import { dayKey } from '../../engine/xp'
  import Cigogne from '../Cigogne.svelte'
  import { objetIcon } from '../coeurs/store'
  import { confetti, reducedMotion } from '../fx/confetti'
  import { feedback, haptic } from '../sfx'
  import { xpLive } from '../xp/store'
  import ChestStage from './ChestStage.svelte'
  import LootList from './LootList.svelte'
  import Trail from './Trail.svelte'
  import TasDePieces from '../lei/TasDePieces.svelte'
  import { BRAISES, FLAMME, PASTILLE_FAIT, PASTILLE_GEL } from './flamme'

  /** `serie` : page de série ; `objectif` : l'objectif tombe dans la même séance (ligne) ou seul (page). `before` : XP du jour avant la séance. */
  let { serie, objectif, before, onclose }: { serie: boolean; objectif: boolean; before: number; onclose: () => void } = $props()
  const xp = xpLive()
  const now = new Date()
  const today = dayKey(now)
  let step = $state<'serie' | 'coffre' | 'objectif'>(serie ? 'serie' : 'objectif')
  let streak = $derived($xp?.streak.streak ?? 1)
  let goal = $derived($xp?.goal ?? 0)
  let xpToday = $derived($xp?.today ?? 0)
  let week = $derived(semaineRecente(now, $xp?.days ?? new Map(), $xp?.streak.frozenDays ?? [], $xp?.goal, $xp?.validated))
  let msg = $derived(serieMessage(streak))
  let coffre = $derived(coffreDuJour(streak))
  let chestKey = $derived(coffre.kind === 'petit' ? chestKeyJour(today) : coffre.kind === 'grand' ? chestKeySerie(today) : undefined)
  let opened = $state<ChestContent | undefined | false>(false)
  let ready = $state(false)
  let shown = $state(0) // jours de la semaine déjà cochés (cascade)
  let rolled = $state(false)
  let filled = $state(0)
  let goalHit = $state(false)
  const reduced = reducedMotion()
  const timers: ReturnType<typeof setTimeout>[] = []
  const at = (ms: number, fn: () => void) => { timers.push(setTimeout(fn, reduced ? 0 : ms)) }
  onDestroy(() => timers.forEach(clearTimeout))

  onMount(() => {
    // Le coffre est donné avant la page : il est déjà dans le sac si on ferme sans l'ouvrir.
    void syncChests().then(() => (ready = true))
    if (step === 'serie') playSerie()
    else playObjectif()
  })

  function playSerie() {
    shown = reduced ? 7 : 0
    rolled = reduced
    at(700, () => (rolled = true))
    for (let i = 0; i < 7; i++) at(950 + i * 160, () => { shown = i + 1; if (week[i]?.statut !== 'vide') void haptic('tic') })
    at(1300, () => { void feedback('serie'); confetti(undefined, 70, ['#ff8c1a', '#ffd23f', '#ef6a5c', '#fff4c2']) })
  }
  function playObjectif() {
    const start = Math.min(20, Math.floor((Math.min(before, goal) / Math.max(1, goal)) * 20))
    filled = reduced ? 20 : start
    for (let i = start; i < 20; i++) at(500 + (i - start) * Math.max(70, 700 / Math.max(1, 20 - start)), () => { filled = i + 1; void haptic('tic') })
    at(500 + (20 - start) * 120 + 200, () => { goalHit = true; void feedback('plein'); confetti(undefined, 90) })
  }

  const label = $derived(coffre.kind === 'petit' ? t('celebration.ouvrirJour') : coffre.kind === 'grand' ? t('celebration.ouvrirSerie') : t('celebration.continuer'))
  function next() {
    if (step === 'serie' && chestKey) { step = 'coffre'; return }
    onclose()
  }
  const ouvrir = () => openChest(chestKey!)
  const pos = $derived(semainePos(streak))
</script>

<div class="ov" role="dialog" aria-modal="true" aria-label={step === 'objectif' ? t('celebration.ariaObjectif') : step === 'coffre' ? t('celebration.ariaCoffre') : t('celebration.ariaSerie')}>
  {#if step === 'serie'}
    <section class="page s1">
      <div class="bubble"><b lang="ro">{msg.ro}</b> {msg.fr}</div>
      <div class="scene">
        <div class="shadow"></div>
        <div class="flame">{@html FLAMME}</div>
        <div class="cig"><Cigogne humeur="fiere" taille={96} /></div>
        {#each [[70, 1.2, -10], [110, 1.6, 14], [94, 2.1, -4], [82, 0.5, 8]] as [l, d, x], i}<i class="ember" aria-hidden="true" style:left="{l}px" style:--d="{d}s" style:--x="{x}px">{@html BRAISES[i % 2]}</i>{/each}
      </div>
      <div class="nombre"><span class="sr" aria-live="polite">{t('celebration.serieJours', { n: streak })}</span><span class="roll" aria-hidden="true"><span class:go={rolled}>{Math.max(0, streak - 1)}<br />{streak}</span></span></div>
      <div class="sub">{t('celebration.jourSerie', { n: streak })}</div>
      <div class="week" role="list">
        {#each week as d, i}
          <div class="d" class:today={d.aujourdhui} role="listitem" aria-label={libelleJour(d)}>
            <div class="dot" class:done={i < shown && d.statut === 'fait'} class:gel={i < shown && d.statut === 'gel'} class:ring={i < shown && d.aujourdhui}>
              {#if i < shown && d.statut === 'fait'}{@html PASTILLE_FAIT}{:else if i < shown && d.statut === 'gel'}{@html PASTILLE_GEL}{/if}
            </div>
            <span aria-hidden="true">{d.lettre}</span>
          </div>
        {/each}
      </div>
      {#if objectif}
        <p class="line"><b>{t('celebration.objectifAussi')}</b> : {t('celebration.objectifAussiSuite', { xp: xpToday, lei: LEI_BONUS.objectif })}</p>
      {/if}
      <div class="grow"></div>
      <button class="btn block big" class:tremble={!!chestKey && ready} onclick={next} disabled={!ready && !!chestKey}>
        {#if chestKey}<img class="px" src={objetIcon('coffre')} alt="" width="28" height="28" />{/if}{label}
      </button>
    </section>
  {:else if step === 'coffre' && chestKey}
    <section class="page">
      <span class="kick">{coffre.kind === 'petit' ? t('celebration.kickCoffre', { n: coffre.n }) : t('celebration.kickGrand')}</span>
      <h1>{opened === false ? t('celebration.recompense') : t('celebration.dansCoffre')}</h1>
      <ChestStage look={chestLook(chestKey)} {ouvrir} onopened={(c) => (opened = c)} />
      {#if opened}<LootList content={opened} />{/if}
      <div class="grow"></div>
      <Trail pos={Math.max(2, pos)} ouvert={opened !== false} />
      <button class="btn block big sec" class:ghost={opened === false} onclick={onclose} disabled={opened === false}>{t('celebration.continuer')}</button>
    </section>
  {:else}
    <section class="page xpg">
      <span class="kick">{t('celebration.kickObjectif')}</span>
      <h1 class:in={goalHit}>{t('celebration.objectifAtteint')}</h1>
      <div class="cigx" class:jump={goalHit}><Cigogne humeur="fiere" taille={120} /></div>
      <div class="count">{xpToday} <small>{t('celebration.xp')}</small></div>
      <div class="meter" class:full={goalHit} role="progressbar" aria-label={t('celebration.objectifAria')} aria-valuemin="0" aria-valuemax={goal} aria-valuenow={Math.min(xpToday, goal)}>
        {#each Array(20) as _, i}<i class:f={i < filled}></i>{/each}
      </div>
      <p class="lei" class:in={goalHit}>{t('celebration.lei', { n: LEI_BONUS.objectif })}</p>
      {#if goalHit}<TasDePieces lei={LEI_BONUS.objectif} reduce={reduced} delay={400} />{/if}
      <div class="grow"></div>
      <button class="btn block big" onclick={onclose}>{t('celebration.continuer')}</button>
    </section>
  {/if}
</div>

<style>
  .ov { position: fixed; inset: 0; z-index: 48; background: var(--bg); overflow-y: auto; animation: fade .25s ease-out both; }
  .page { min-height: 100dvh; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 10px; padding: calc(30px + env(safe-area-inset-top)) 20px calc(20px + env(safe-area-inset-bottom)); max-width: 460px; margin: 0 auto; }
  .grow { flex: 1; min-height: 8px; }
  .kick { font-size: 12.5px; font-weight: 800; letter-spacing: .04em; color: var(--ocre); }
  h1 { margin: 0; font-size: 28px; font-weight: 800; }
  .btn.big { display: flex; width: 100%; gap: 10px; min-height: 60px; font-size: 17px; font-weight: 800; }
  .ghost { visibility: hidden; }
  .px { image-rendering: pixelated; }

  /* Série : la flamme */
  .bubble { position: relative; background: var(--surface-2); border-radius: 16px; padding: 10px 14px; font-size: 15px; line-height: 1.35; max-width: 280px; animation: up .5s 1.2s cubic-bezier(.2, 1.2, .4, 1) both; }
  .bubble b { color: var(--ocre); }
  .bubble::after { content: ''; position: absolute; left: 50%; bottom: -8px; margin-left: -8px; border: 8px solid transparent; border-bottom: 0; border-top-color: var(--surface-2); }
  .scene { position: relative; width: 220px; height: 210px; margin-top: 6px; }
  .flame { position: absolute; left: 50%; bottom: 10px; width: 150px; margin-left: -92px; transform-origin: 50% 100%; animation: flameIn .9s .1s cubic-bezier(.3, 1.6, .5, 1) both; }
  .flame :global(svg) { display: block; width: 100%; height: auto; overflow: visible; }
  /* Les trois couches se dépliaient une à une (rouge, orange, jaune), puis se balancent chacune à son rythme. */
  .flame :global(.lay) { transform-box: view-box; transform-origin: 50% 92%; opacity: 0; animation: layin .5s cubic-bezier(.2, 1.6, .4, 1) both, sway 1.3s ease-in-out infinite; }
  .flame :global(.lay.a) { animation-delay: .25s, .8s; animation-duration: .5s, 1.6s; }
  .flame :global(.lay.b) { animation-delay: .4s, .95s; animation-direction: normal, reverse; }
  .flame :global(.lay.c) { animation-delay: .55s, 1.1s; animation-duration: .5s, 1s; }
  .cig { position: absolute; right: -34px; bottom: 0; width: 92px; animation: hop .6s .55s cubic-bezier(.3, 1.7, .5, 1) both; }
  .shadow { position: absolute; left: 50%; bottom: 6px; width: 150px; height: 18px; margin-left: -75px; border-radius: 50%; background: radial-gradient(closest-side, rgba(255, 140, 26, .45), transparent); }
  .ember { position: absolute; bottom: 60px; width: 10px; height: 10px; opacity: 0; animation: ember 1.7s linear infinite; animation-delay: var(--d); }
  .ember :global(svg) { display: block; width: 100%; height: 100%; }
  .nombre { font-size: 96px; line-height: 1; font-weight: 800; letter-spacing: -.03em; color: var(--flamme); font-variant-numeric: tabular-nums; }
  .roll { display: inline-block; height: 96px; overflow: hidden; vertical-align: top; }
  .roll > span { display: block; transition: transform .6s cubic-bezier(.3, 1.5, .5, 1); }
  .roll > span.go { transform: translateY(-96px); }
  .sub { font-size: 24px; line-height: 1.1; font-weight: 800; color: var(--flamme); animation: fade .5s .9s both; }
  .week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; width: 100%; margin-top: 18px; }
  .d { display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 13px; font-weight: 700; color: var(--text-2); }
  .d.today { color: var(--flamme); }
  .dot { width: 36px; height: 36px; border-radius: 50%; background: var(--surface-2); display: grid; place-items: center; position: relative; }
  .dot :global(svg) { position: absolute; inset: 0; width: 100%; height: 100%; }
  .dot.done, .dot.gel { background: none; animation: dotpop .45s cubic-bezier(.2, 1.8, .4, 1) both; }
  .dot.ring::before { content: ''; position: absolute; inset: -6px; border-radius: 50%; border: 3px solid var(--flamme-coeur); animation: ring .7s ease-out both; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .line { margin: 14px 0 0; font-size: 14px; color: var(--text-2); animation: up .5s 2.4s both; }
  .line b { color: var(--text); }

  /* Objectif d'XP */
  .xpg h1 { opacity: 0; margin-top: 6px; }
  .xpg h1.in { animation: stamp .5s cubic-bezier(.2, 1.8, .4, 1) both; }
  .cigx { margin-top: 18px; }
  .cigx.jump { animation: jump .7s cubic-bezier(.3, 1.6, .5, 1) 2; }
  .count { font-size: 72px; line-height: 1; font-weight: 800; font-variant-numeric: tabular-nums; color: var(--ocre); margin-top: 8px; }
  .count small { font-size: 24px; color: var(--text-2); }
  .meter { width: 100%; display: grid; grid-template-columns: repeat(20, minmax(0, 1fr)); gap: 3px; padding: 6px; background: #0f0b09; border-radius: 10px; margin-top: 14px; }
  .meter i { height: 22px; background: var(--surface-2); border-radius: 2px; }
  .meter i.f { background: var(--ocre); box-shadow: inset 0 -4px 0 #b98536; }
  .meter.full { animation: flash .5s steps(2) 3; }
  .meter.full i { background: var(--flamme-coeur); box-shadow: inset 0 -4px 0 #d49a1a; }
  .lei { margin: 18px 0 0; font-size: 20px; font-weight: 800; color: var(--ocre); opacity: 0; }
  .lei.in { animation: up .5s .6s cubic-bezier(.2, 1.4, .4, 1) both; }

  @keyframes fade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes up { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
  @keyframes flameIn { 0% { transform: scale(.1); } 40% { transform: scale(1.15, .8); } 65% { transform: scale(.9, 1.18); } 100% { transform: scale(1); } }
  @keyframes layin { 0% { opacity: 0; transform: scaleY(0) rotate(-12deg); } 100% { opacity: 1; transform: none; } }
  @keyframes sway { 0%, 100% { transform: none; } 50% { transform: skewX(3deg) scaleY(1.04); } }
  @keyframes hop { from { transform: translateY(60px); opacity: 0; } to { transform: none; opacity: 1; } }
  @keyframes ember { 0% { transform: translate(0, 0) rotate(0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translate(var(--x), -150px) rotate(220deg); opacity: 0; } }
  @keyframes dotpop { 0% { transform: scale(.4); } 60% { transform: scale(1.25); } 100% { transform: scale(1); } }
  @keyframes ring { 0% { transform: scale(.6); opacity: 1; } 100% { transform: scale(1.6); opacity: 0; } }
  @keyframes stamp { 0% { transform: scale(2.2); opacity: 0; } 100% { transform: none; opacity: 1; } }
  @keyframes jump { 0%, 100% { transform: none; } 40% { transform: translateY(-26px) scale(1.05, .95); } }
  @keyframes flash { 50% { filter: brightness(1.6); } }
  @media (prefers-reduced-motion: reduce) {
    .ov *, .ov *::before { animation: none !important; transition: none !important; }
    .xpg h1, .lei { opacity: 1; }
    .flame :global(.lay) { opacity: 1; }
  }
  /* Le bouton « Ouvrir mon coffre » vibre par à-coups (un petit tremblement, puis une pause) pour inviter à toucher. */
  .tremble { animation: tremble 2.6s ease-in-out 1s infinite; }
  @keyframes tremble {
    0%, 22%, 100% { transform: none; }
    3% { transform: translateX(-4px) rotate(-1.2deg); } 6% { transform: translateX(4px) rotate(1.2deg); }
    9% { transform: translateX(-4px) rotate(-1deg); } 12% { transform: translateX(4px) rotate(1deg); }
    15% { transform: translateX(-2px); } 18% { transform: translateX(2px); } 20% { transform: none; }
  }
  @media (prefers-reduced-motion: reduce) { .tremble { animation: none; } }
  :global(.reduce-motion) .ov *, :global(.reduce-motion) .ov *::before { animation: none !important; transition: none !important; }
  :global(.reduce-motion) .xpg h1, :global(.reduce-motion) .lei { opacity: 1; }
  :global(.reduce-motion) .flame :global(.lay) { opacity: 1; }
</style>
