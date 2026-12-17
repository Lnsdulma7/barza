<script lang="ts">
  // G1 « Le givre de fenêtre » (VALIDÉE par Léo le 2026-12-17) : à la réouverture après un gel, le froid entre par les bords, des
  // fougères de givre poussent en pixels, la scène du feu bleuit, un reflet traverse la vitre, puis le cristal du gel se pose.
  // Le gel protège la série : jamais de reproche. La glace se brise quand les 100 XP du jour sont atteints (dégel, ui/gel/Degel).
  // Animation réduite : la glace apparaît en fondu (0,25 s), sans fougères, reflet ni étincelles.
  import { onMount, onDestroy } from 'svelte'
  import '../home/feu.css'
  import { habillageAt } from '../../engine/saison'
  import type { ArriveePage } from '../../engine/arrivee'
  import gelIcon from '../../assets/icones/gel.svg?url'
  import { buildPane, paintFrost } from '../gel/ice'
  import { Confetti, Timeline } from './anim'
  import type { ArriveeAudio } from './audio'
  import { sceneRaw } from './scenes'

  let { page, rm, audio, titleId, onaction, onlater }: {
    page: Extract<ArriveePage, { kind: 'gel' }>; rm: boolean; audio: ArriveeAudio; titleId: string; onaction: () => void; onlater: () => void
  } = $props()

  const deux = page.jours > 1
  const next = page.streak + 1
  let nuit = $state('')
  let frozen = $state(false)
  let glint = $state(false)
  let crys = $state(rm ? page.jours : 0)
  let show = $state(rm ? 9 : 0)
  let fade = $state(false)
  let iceCv = $state<HTMLCanvasElement>()
  let fxCv = $state<HTMLCanvasElement>()
  let stage = $state<HTMLElement>()
  const tl = new Timeline()
  let fx: Confetti | undefined

  onMount(async () => {
    nuit = await sceneRaw(`${habillageAt()}-nuit`, 'gn_')
    if (!iceCv || !stage) return
    const r = stage.getBoundingClientRect()
    const w = Math.max(1, Math.ceil(r.width / 2)), h = Math.max(1, Math.ceil(r.height / 2))
    iceCv.width = w; iceCv.height = h
    const ctx = iceCv.getContext('2d')
    if (!ctx) return
    const pane = buildPane(w, h, 11, deux ? 0.06 : 0)
    const img = ctx.createImageData(w, h)
    if (rm) {
      paintFrost(ctx, img, pane, 9)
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
    tl.at(60, () => (frozen = true))
    tl.loop((_, t) => { paintFrost(ctx, img, pane, t); return t < 1.45 }, 2)
    tl.at(1500, () => paintFrost(ctx, img, pane, 9))
    tl.at(1250, () => { glint = true; for (let i = 0; i < 6; i++) fx?.burst(40 + Math.random() * (r.width - 80), 40 + Math.random() * (r.height - 80), 4, ['#ffffff', '#bfe6fa'], 's', 0.3, 0) })
    for (let i = 0; i < page.jours; i++) tl.at(1480 + i * 180, () => { crys = i + 1; fx?.burst(r.width / 2 + (i - (page.jours - 1) / 2) * 90, r.height * 0.42, 16, ['#ffffff', '#bfe6fa', '#8fcbea'], 's', 1.8, 0.02) })
    tl.at(1900, () => (show = 1))
    tl.at(2300, () => (show = 9))
  })
  onDestroy(() => { tl.dispose(); fx?.dispose() })
</script>

<section class="ar-pg">
  <div class="ar-stage feu" bind:this={stage} aria-hidden="true">
    <div class="sc" class:frozen>{@html nuit}</div>
    <div class="tint" class:frozen></div>
    <canvas class="ice" class:fade={rm} class:on={fade} bind:this={iceCv}></canvas>
    <div class="glint" class:go={glint}></div>
    <div class="crow">
      {#each Array(page.jours) as _, i (i)}<img class="ar-px crys" class:on={crys > i} src={gelIcon} width="72" alt="" />{/each}
    </div>
    <canvas class="ar-cv" bind:this={fxCv}></canvas>
  </div>
  <div class="ar-sheet gel">
    <p class="ar-ov ar-in" class:on={show >= 1}>{deux ? 'Deux gels utilisés' : 'Gel utilisé'}</p>
    <h2 class="ar-tt ar-in" class:on={show >= 1} id={titleId} tabindex="-1" lang="ro">Seria ta e la adăpost</h2>
    <p class="ar-ro ar-in" class:on={show >= 1}>Ta série est à l’abri</p>
    <p class="ar-sb ar-in" class:on={show >= 1}>{deux ? 'Deux gels ont veillé sur ta série.' : 'Ton gel a veillé sur ta série.'} Fais tes 100 XP aujourd’hui et la glace cassera : ta flamme repartira à {next}.</p>
    <p class="sr">Ta série de {page.streak} jour{page.streak > 1 ? 's' : ''} est gelée, donc protégée.</p>
    <div class="ar-actions ar-in" class:on={show >= 9}>
      <button class="btn block" onclick={onaction}>On continue</button>
      <button class="ar-later" onclick={onlater}>Plus tard</button>
    </div>
  </div>
</section>

<style>
  .sc { position: absolute; inset: 0; transition: filter 1.3s; }
  .sc :global(svg) { position: absolute; inset: 0; width: 100%; height: 100%; }
  .sc.frozen { filter: saturate(.25) brightness(.92) blur(1.2px); }
  .sc.frozen :global(*) { animation-play-state: paused !important; }
  .tint { position: absolute; inset: 0; background: #7fc4ec; mix-blend-mode: color; opacity: 0; transition: opacity 1.3s; pointer-events: none; }
  .tint.frozen { opacity: .6; }
  .ice { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; pointer-events: none; z-index: 3; }
  .ice.fade { opacity: 0; transition: opacity .25s; }
  .ice.fade.on { opacity: 1; }
  .glint { position: absolute; inset: -40px; z-index: 4; pointer-events: none; opacity: 0; mix-blend-mode: screen;
    background: linear-gradient(115deg, #0000 0 44%, #ffffff70 44% 49%, #0000 49% 51%, #ffffff40 51% 52.5%, #0000 52.5%); background-size: 260% 100%; background-position: 120% 0; }
  .glint.go { animation: glint .7s steps(14) forwards; }
  @keyframes glint { 0% { opacity: 1; background-position: 120% 0; } 100% { opacity: 1; background-position: -30% 0; } }
  .crow { position: absolute; left: 0; right: 0; top: 12%; display: flex; justify-content: center; gap: 18px; z-index: 5; pointer-events: none; }
  .crys { opacity: 0; filter: drop-shadow(0 0 18px #8fcbeacc); }
  .crys.on { opacity: 1; animation: pose .42s cubic-bezier(.2, 1.3, .4, 1); }
  @keyframes pose { 0% { transform: translateY(-60px) scale(.4) rotate(-40deg); opacity: 0; } 70% { transform: translateY(6px) scale(1.12) rotate(6deg); opacity: 1; } 100% { transform: none; } }
  .gel::before { background: conic-gradient(#8fcbea 25%, #e6f6ff 0 50%, #8fcbea 0 75%, #e6f6ff 0) 0 0 / 8px 8px !important; }
  .gel .ar-ov { color: #8fcbea; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  @media (prefers-reduced-motion: reduce) { .sc, .tint { transition: none; } .glint.go { animation: none; } .crys.on { animation: none; } }
</style>
