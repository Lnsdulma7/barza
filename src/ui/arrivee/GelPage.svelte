<script lang="ts">
  // G1 « Le givre de fenêtre » (VALIDÉE par Léo le 2026-12-17, redessinée en origami le 2026-12-18) : à la réouverture après un gel,
  // le froid entre par les bords, des facettes de glace pliées et des fougères de papier gagnent la vitre, la scène du feu bleuit,
  // un reflet traverse la vitre, puis le cristal du gel (un flocon origami) se pose.
  // Le gel protège la série : jamais de reproche. La glace se brise quand les 100 XP du jour sont atteints (dégel, ui/gel/Degel).
  // Animation réduite : la glace apparaît en fondu (0,25 s), sans fougères, reflet ni étincelles.
  import { t } from '../../i18n'
  import { onMount, onDestroy } from 'svelte'
  import '../home/feu.css'
  import '../gel/glace.css'
  import { habillageAt } from '../../engine/saison'
  import type { ArriveePage } from '../../engine/arrivee'
  import { cristalSvg, facettesGivre, fougeresSvg, givreSvg } from '../gel/glace'
  import { Confetti, Timeline } from './anim'
  import type { ArriveeAudio } from './audio'
  import { sceneRaw } from './scenes'
  import { xpLive } from '../xp/store'
  import { getTargetLang } from '../../engine/langs'
  import { phrase, sansTraduction } from '../../engine/phrases-langue'

  let { page, rm, audio, titleId, onaction, onlater }: {
    page: Extract<ArriveePage, { kind: 'gel' }>; rm: boolean; audio: ArriveeAudio; titleId: string; onaction: () => void; onlater: () => void
  } = $props()
  const xpCtx = xpLive()
  let seuil = $derived($xpCtx?.streakMin ?? 200)

  const deux = page.jours > 1
  const next = page.streak + 1
  /** Au plus 2 cristaux à l'écran ; au-delà, un « ×N ». */
  const cristaux = Math.min(page.jours, 2)
  let nuit = $state('')
  let givre = $state('')
  let run = $state(false)
  let frozen = $state(false)
  let glint = $state(false)
  let crys = $state(rm ? cristaux : 0)
  let show = $state(rm ? 9 : 0)
  let fade = $state(false)
  let fxCv = $state<HTMLCanvasElement>()
  let stage = $state<HTMLElement>()
  const tl = new Timeline()
  let fx: Confetti | undefined

  onMount(async () => {
    nuit = await sceneRaw(`${habillageAt()}-nuit`, 'gn_')
    if (!stage) return
    // Taille réelle de la scène : la glace est dessinée à cette taille, sans déformation.
    const r = stage.getBoundingClientRect()
    const W = Math.max(1, Math.round(r.width)), H = Math.max(1, Math.round(r.height))
    const f = facettesGivre(W, H, 11, deux ? 0.06 : 0)
    givre = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">${givreSvg(W, H, f)}${rm ? '' : fougeresSvg(W, H, 5)}</svg>`
    if (rm) {
      frozen = true
      requestAnimationFrame(() => (fade = true))
      audio.iceTing(0, 96, 0.07); audio.iceTing(0.05, 103, 0.05)
      return
    }
    if (fxCv) fx = new Confetti(fxCv, rm)
    const A = audio
    A.vibe([12, 40, 12, 40, 12, 40, 30])
    // Sons : crépitement de givre qui monte, clochettes de glace qui descendent, puis un « ting » clair au reflet.
    A.frostCrackle(0, 1.4, 46, 0.05); A.noise(0, 1.5, 0.14, 'highpass', 6000, 0.5, 9000)
    ;[100, 96, 93, 89].forEach((m, i) => A.iceTing(0.15 + i * 0.28, m, 0.035))
    ;[96, 100, 103, 108].forEach((m, i) => A.iceTing(1.32 + i * 0.06, m, 0.06))
    A.kick(1.5, 0.32, 70); A.iceTing(1.55, 84, 0.08)
    if (deux) A.iceTing(1.75, 88, 0.08)
    tl.at(60, () => { frozen = true; run = true })
    tl.at(1250, () => { glint = true; for (let i = 0; i < 6; i++) fx?.burst(40 + Math.random() * (r.width - 80), 40 + Math.random() * (r.height - 80), 4, ['#ffffff', '#bfe6fa'], 's', 0.3, 0) })
    for (let i = 0; i < cristaux; i++) tl.at(1480 + i * 180, () => { crys = i + 1; fx?.burst(r.width / 2 + (i - (cristaux - 1) / 2) * 90, r.height * 0.42, 16, ['#ffffff', '#bfe6fa', '#8fcbea'], 'p', 1.8, 0.02) })
    tl.at(1900, () => (show = 1))
    tl.at(2300, () => (show = 9))
  })
  onDestroy(() => { tl.dispose(); fx?.dispose() })
</script>

<section class="ar-pg">
  <div class="ar-stage feu" bind:this={stage} aria-hidden="true">
    <div class="sc" class:frozen>{@html nuit}</div>
    <div class="tint" class:frozen></div>
    <div class="glace ice" class:run class:set={rm} class:fade={rm} class:on={fade}>{@html givre}</div>
    <div class="glint" class:go={glint}></div>
    <div class="crow">
      {#each Array(cristaux) as _, i (i)}<span class="crys" class:on={crys > i}>{@html cristalSvg()}</span>{/each}
      {#if page.jours > 2}<b class="mult" class:on={crys >= cristaux}>×{page.jours}</b>{/if}
    </div>
    <canvas class="ar-cv" bind:this={fxCv}></canvas>
  </div>
  <div class="ar-sheet gel">
    <p class="ar-ov ar-in" class:on={show >= 1}>{page.jours > 1 ? (page.jours === 2 ? t('gelPage.deuxGels') : t('gelPage.nGels', { n: page.jours })) : t('gelPage.gelUtilise')}</p>
    <h2 class="ar-tt ar-in" class:on={show >= 1} id={titleId} tabindex="-1" lang={getTargetLang()}>{phrase('serieAbri')}</h2>
    {#if !sansTraduction()}<p class="ar-ro ar-in" class:on={show >= 1}>{t('gelPage.titreFr')}</p>{/if}
    <p class="ar-sb ar-in" class:on={show >= 1}>{deux ? t('gelPage.veillePl') : t('gelPage.veilleSg')} {t('gelPage.suite', { seuil, next })}</p>
    <p class="sr">{t('gelPage.sr', { n: page.streak })}</p>
    <div class="ar-actions ar-in" class:on={show >= 9}>
      <button class="btn block" onclick={onaction}>{t('gelPage.continuer')}</button>
      <button class="ar-later" onclick={onlater}>{t('gelPage.plusTard')}</button>
    </div>
  </div>
</section>

<style>
  .sc { position: absolute; inset: 0; }
  .sc :global(svg) { position: absolute; inset: 0; width: 100%; height: 100%; }
  /* Le flou et la désaturation sont posés d'un coup sous la glace qui arrive (pas de transition : filtre coûteux sur Android). */
  .sc.frozen { filter: saturate(.25) brightness(.92) blur(1.1px); }
  .sc.frozen :global(*) { animation-play-state: paused !important; }
  .tint { position: absolute; inset: 0; background: rgba(127, 196, 236, .38); opacity: 0; transition: opacity 1.3s; pointer-events: none; }
  .tint.frozen { opacity: 1; }
  .ice { position: absolute; inset: 0; pointer-events: none; z-index: 3; }
  .ice.fade { opacity: 0; transition: opacity .25s; }
  .ice.fade.on { opacity: 1; }
  .glint { position: absolute; inset: -40px; z-index: 4; pointer-events: none; opacity: 0;
    background: linear-gradient(115deg, #0000 0 44%, #ffffff70 44% 49%, #0000 49% 51%, #ffffff40 51% 52.5%, #0000 52.5%); background-size: 260% 100%; background-position: 120% 0; }
  .glint.go { animation: glint .75s ease-in-out forwards; }
  @keyframes glint { 0% { opacity: 1; background-position: 120% 0; } 100% { opacity: 1; background-position: -30% 0; } }
  .crow { position: absolute; left: 0; right: 0; top: 12%; display: flex; justify-content: center; align-items: center; gap: 14px; z-index: 5; pointer-events: none; }
  .crys { width: 92px; height: 92px; opacity: 0; filter: drop-shadow(0 0 14px #8fcbeacc); }
  .crys :global(svg) { width: 100%; height: 100%; display: block; }
  .crys.on { opacity: 1; animation: pose .5s cubic-bezier(.2, 1.3, .4, 1); }
  .crys.on :global(svg) { animation: tourne 14s linear infinite; }
  .mult { font-size: 28px; font-weight: 800; color: #e6f6ff; opacity: 0; text-shadow: 0 2px 0 #2f6a8a; }
  .mult.on { opacity: 1; animation: pose .5s cubic-bezier(.2, 1.3, .4, 1); }
  @keyframes tourne { to { transform: rotate(360deg); } }
  @keyframes pose { 0% { transform: translateY(-70px) scale(.4) rotate(-60deg); opacity: 0; } 70% { transform: translateY(6px) scale(1.12) rotate(8deg); opacity: 1; } 100% { transform: none; } }
  .gel::before { display: none; background: conic-gradient(#8fcbea 25%, #e6f6ff 0 50%, #8fcbea 0 75%, #e6f6ff 0) 0 0 / 8px 8px !important; }
  /* Texte du dessus : bleu assez foncé pour tenir 4,5:1 sur le fond Ivoire comme sur le fond sombre. */
  .gel .ar-ov { color: #8fcbea; }
  :global(:root[data-theme='ivoire']) .gel .ar-ov { color: #2f6a8a; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  @media (prefers-reduced-motion: reduce) { .tint { transition: none; } .glint.go { animation: none; } .crys.on, .crys.on :global(svg), .mult.on { animation: none; } }
  :global(.reduce-motion) .crys.on, :global(.reduce-motion) .crys.on :global(svg), :global(.reduce-motion) .mult.on, :global(.reduce-motion) .glint.go { animation: none; }
</style>
