<script lang="ts">
  // Dégel (v0.41, VALIDÉ par Léo le 2026-12-17) : quand les 100 XP du jour sont atteints après un gel, la glace qui protégeait la
  // flamme se brise, juste avant « La flamme ». Deux versions qui alternent, un dégel sur deux :
  //  - D1 « La flamme brise la glace » : une lueur monte, trois vagues de fissures, la vitre éclate ; un toucher saute à la fin.
  //  - D2 « Le coup de bec » : Barza frappe la vitre (trois coups qui s'enchaînent seuls ; on peut aussi taper soi-même).
  // ≈ 2 s ; « Continuer » reste désactivé pendant l'animation. Animation réduite : la glace s'efface en fondu (0,25 s), sans éclats.
  // Jamais de reproche : on célèbre la flamme qui repart, on ne parle pas du jour manqué.
  import { onMount, onDestroy, tick } from 'svelte'
  import type { DegelVariante } from '../../engine/degel'
  import cContente from '../../assets/cigogne/contente.svg?url'
  import cSurprise from '../../assets/cigogne/surprise.svg?url'
  import cHourra from '../../assets/cigogne/hourra.svg?url'
  import { Confetti, Timeline } from '../arrivee/anim'
  import { ArriveeAudio } from '../arrivee/audio'
  import { FLAMME } from '../celebration/flamme'
  import { reducedMotion } from '../fx/confetti'
  import { buildCracks, buildPane, makeShards, paintCracked, paintFrost, stepShards, type Cracks, type Pane, type Shard } from './ice'

  let { variante, jours, streak, onclose }: { variante: DegelVariante; jours: number; streak: number; onclose: () => void } = $props()

  const rm = reducedMotion()
  const audio = new ArriveeAudio()
  const tl = new Timeline()
  const deux = jours > 1
  let num = $state(streak - 1)
  let warm = $state(false)
  let live = $state(false) // flamme qui vit à nouveau (après l'éclat)
  let ready = $state(false)
  let glow = $state(false)
  let iceOff = $state(false)
  let mood = $state<'contente' | 'surprise' | 'hourra'>('contente')
  let bx = $state(-130)
  let by = $state(600)
  let bmove = $state('none')
  let barzaEl = $state<HTMLElement>()
  let root = $state<HTMLElement>()
  let flameEl = $state<HTMLElement>()
  let iceCv = $state<HTMLCanvasElement>()
  let shCv = $state<HTMLCanvasElement>()
  let cfCv = $state<HTMLCanvasElement>()
  let btn = $state<HTMLButtonElement>()
  let fx: Confetti | undefined
  let broke = false
  let pane: Pane
  let cracks: Cracks
  let ictx: CanvasRenderingContext2D
  let img: ImageData
  let GW = 0, GH = 0, cx = 0, cy = 0
  let shards: Shard[] | null = null

  /** Rejoue une animation CSS (classe retirée puis remise à la main : Svelte regrouperait les deux changements). */
  function restart(el: HTMLElement | undefined, cls = 'shake') {
    if (!el) return
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls)
  }
  const reveal = () => { ready = true; void tick().then(() => btn?.focus({ preventScroll: true })) }
  const bump = () => { num = streak }

  onMount(async () => {
    await audio.start()
    const r = root!.getBoundingClientRect()
    GW = Math.ceil(r.width / 2); GH = Math.ceil(r.height / 2)
    for (const c of [iceCv!, shCv!]) { c.width = GW; c.height = GH }
    ictx = iceCv!.getContext('2d')!
    pane = buildPane(GW, GH, variante === 'D1' ? 31 : 47, deux ? 0.07 : 0)
    img = ictx.createImageData(GW, GH)
    paintFrost(ictx, img, pane, 9)
    const fr = flameEl!.getBoundingClientRect()
    cx = (fr.left + fr.width / 2 - r.left) / 2; cy = (fr.top + fr.height * 0.55 - r.top) / 2
    if (rm) { rmPlay(); return }
    fx = new Confetti(cfCv!, rm)
    cracks = buildCracks(pane, variante === 'D1' ? 5 : 9, cx, variante === 'D1' ? cy : GH * 0.42, variante === 'D1' ? 'radial' : 'big')
    if (variante === 'D1') playD1(); else playD2()
  })
  onDestroy(() => { tl.dispose(); fx?.dispose(); audio.stop() })

  function rmPlay() {
    tl.at(500, () => {
      audio.iceTing(0, 91, 0.06); audio.pluck(69, 0.1, 0.3); audio.pluck(74, 0.15, 0.3); audio.vibe(30)
      iceOff = true; warm = true; live = true; bump()
      tl.at(300, reveal)
    })
  }

  /** Vitre en éclats : les cellules du réseau de fissures tombent, la flamme repart. */
  function explode(mode: 'radial' | 'fall') {
    if (broke) return
    broke = true
    shards = makeShards(img, cracks, GW, GH, mode, cx, cy)
    ictx.clearRect(0, 0, GW, GH)
    warm = true; live = true; glow = false
    const sctx = shCv!.getContext('2d')!
    let landed = 0
    tl.loop(() => {
      sctx.clearRect(0, 0, GW, GH)
      const alive = shards ? stepShards(sctx, shards, GH, () => { if (landed++ < 1) audio.tinkles(0, 3, 0.1, 0.04) }) : 0
      if (!alive) { shards = null; return false }
    }, 4)
    fx?.burst(window.innerWidth / 2, cy * 2, 60, ['#ffd23f', '#ff8c1a', '#ef6a5c', '#ffffff'], 'p', 3, 0.05)
    tl.at(250, bump)
    tl.at(550, reveal)
  }

  // ---- D1 : la flamme brise la glace
  function playD1() {
    const A = audio
    A.noise(0.2, 0.9, 0.12, 'lowpass', 180, 1, 420); A.kick(0.3, 0.2, 55)
    const T = deux ? [700, 920, 1120, 1300] : [700, 1000, 1250]
    const R = deux ? [24, 60, 110, 999] : [30, 80, 999]
    T.forEach((t, i) => A.crack(t / 1000, 0.25 + i * 0.08))
    const B = T[T.length - 1] + 200
    A.noise(B / 1000, 1.2, 0.28, 'highpass', 2500, 0.5); A.kick(B / 1000, 0.55, 70); A.tinkles(B / 1000 + 0.02, 30, 1.1, 0.05); A.flameWhoosh(B / 1000 + 0.05, 0.26)
    ;[62, 66, 69, 74].forEach((m, i) => A.pluck(m, B / 1000 + 0.25 + i * 0.05, 0.32, (i - 1.5) * 0.2)); A.pluck(78, B / 1000 + 0.5, 0.3)
    tl.at(200, () => (glow = true))
    tl.at(900, () => (warm = true))
    T.forEach((t, i) => tl.at(t, () => {
      if (broke) return
      paintCracked(ictx, img, pane, cracks, R[i])
      A.vibe(22 + i * 6)
      restart(root)
    }))
    tl.at(B, () => { A.vibe([60, 30, 120]); explode('radial') })
  }

  // ---- D2 : le coup de bec
  function playD2() {
    const A = audio
    const pecks: [number, number][] = deux ? [[60, 300], [125, 250], [70, 190], [92, 130]] : [[62, 290], [125, 230], [90, 150]]
    const hits: [number, number, number][] = []
    let i = 0, busy = false
    const peck = (x: number, y: number) => {
      if (busy || broke) return
      busy = true
      const last = i >= pecks.length - 1
      i++
      const px = Math.max(-10, Math.min(window.innerWidth - 100, x * 2 - 100)), py = Math.max(80, Math.min(window.innerHeight - 160, y * 2 - 42))
      mood = 'surprise'; bmove = 'left .16s ease-out, top .16s ease-out'; bx = px; by = py
      tl.at(150, () => { restart(barzaEl, 'jump') })
      tl.at(240, () => {
        A.peck(0, 0.45); A.crack(0.01, last ? 0.5 : 0.3)
        hits.push([x, y, last ? 400 : 30 + i * 6])
        paintCracked(ictx, img, pane, cracks, -1, hits)
        A.vibe(last ? [40, 20, 40] : 28)
        fx?.burst(x * 2, y * 2, 12, ['#ffffff', '#bfe6fa'], 'p', 2, 0.08)
        restart(root)
      })
      tl.at(420, () => {
        busy = false; mood = 'contente'
        if (last) finish()
        else peck(...pecks[i])
      })
    }
    const finish = () => {
      if (broke) return
      A.noise(0, 0.4, 0.2, 'highpass', 2000); A.kick(0, 0.4, 80); A.vibe([50, 30, 90, 30, 140])
      mood = 'hourra'; bmove = 'left .5s ease-in'; bx = window.innerWidth + 60
      explode('fall')
      A.tinkles(0.4, 18, 0.8, 0.05); A.flameWhoosh(0.45, 0.2); [62, 66, 69, 74].forEach((m, q) => A.pluck(m, 0.65 + q * 0.05, 0.3))
    }
    userPeck = (x, y) => { if (!busy && !broke) peck(x, y) }
    bmove = 'left .35s cubic-bezier(.2,1.2,.4,1)'; bx = 20; by = 600
    tl.at(420, () => peck(...pecks[0]))
  }
  let userPeck: (x: number, y: number) => void = () => {}

  function tapScreen(e: PointerEvent) {
    if (variante === 'D2') {
      const r = root!.getBoundingClientRect()
      userPeck((e.clientX - r.left) / 2, (e.clientY - r.top) / 2)
    } else if (variante === 'D1' && !rm && !broke) {
      // Toucher = passer directement à l'éclat.
      paintCracked(ictx, img, pane, cracks, 9999)
      audio.vibe([60, 30, 120]); audio.crack(0, 0.4); audio.tinkles(0.05, 20, 0.8, 0.05); audio.flameWhoosh(0.1, 0.2)
      explode('radial')
    }
  }
</script>

<div class="dg" bind:this={root} role="dialog" aria-modal="true" aria-label="Ta série repart">
  <div class="halo" class:on={warm}></div>
  <div class="glow" class:go={glow} style="left:50%;top:{cy ? cy * 2 : 220}px"></div>
  <div class="col">
    <p class="kick">Seria continuă</p>
    <div class="fl" class:warm class:live bind:this={flameEl} aria-hidden="true">{@html FLAMME}</div>
    <div class="nombre" aria-live="polite"><span class="sr">Ta série repart à {streak} jour{streak > 1 ? 's' : ''}.</span><span aria-hidden="true">{num}</span></div>
    <div class="sub">jour{streak > 1 ? 's' : ''} d’affilée</div>
    <p class="ro" lang="ro">Flacăra arde din nou</p>
    <p class="fr">Ta flamme repart.</p>
  </div>
  <canvas class="ice" class:off={iceOff} bind:this={iceCv} aria-hidden="true"></canvas>
  <canvas class="sh" bind:this={shCv} aria-hidden="true"></canvas>
  {#if variante === 'D2'}
    <div class="barza" bind:this={barzaEl} style="left:{bx}px;top:{by}px;transition:{bmove}" aria-hidden="true">
      <img class="px" src={mood === 'hourra' ? cHourra : mood === 'surprise' ? cSurprise : cContente} alt="" />
    </div>
  {/if}
  <canvas class="cf" bind:this={cfCv} aria-hidden="true"></canvas>
  {#if !ready}<div class="tap" onpointerdown={tapScreen} aria-hidden="true"></div>{/if}
  <button class="btn block go" bind:this={btn} disabled={!ready} onclick={onclose}>Continuer</button>
</div>

<style>
  .dg { position: fixed; inset: 0; z-index: 49; background: var(--bg); overflow: hidden; animation: fade .25s ease-out both; }
  .dg:global(.shake) { animation: shk .12s linear 1; }
  @keyframes fade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes shk { 0% { transform: translate(0, 0); } 33% { transform: translate(2px, 1px); } 66% { transform: translate(-2px, 0); } 100% { transform: none; } }
  .halo { position: absolute; inset: 0; background: radial-gradient(90% 55% at 50% 30%, #3a1f0f, transparent 70%); opacity: 0; transition: opacity .6s; }
  .halo.on { opacity: 1; }
  .glow { position: absolute; width: 20px; height: 20px; margin: -10px; border-radius: 50%; z-index: 2; opacity: 0; pointer-events: none; mix-blend-mode: screen;
    background: radial-gradient(#ffd23f, #ff8c1a88 40%, #ff8c1a00 70%); }
  .glow.go { animation: glow 1.1s ease-in forwards; }
  @keyframes glow { 0% { opacity: 0; transform: scale(1); } 70% { opacity: 1; transform: scale(9); } 100% { opacity: .9; transform: scale(14); } }
  .col { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; text-align: center; padding: calc(96px + env(safe-area-inset-top)) 22px 0; }
  .kick { font-size: 12px; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; color: var(--ocre); margin: 0; }
  .fl { width: 128px; height: 149px; margin: 18px 0 4px; filter: hue-rotate(170deg) saturate(.5) brightness(1.2); transition: filter .5s; }
  .fl.warm { filter: none; }
  .fl.live { animation: flick .16s steps(2) infinite; }
  @keyframes flick { 0% { transform: scaleY(1); } 100% { transform: scaleY(1.04) translateY(-2px); } }
  .fl :global(svg) { width: 100%; height: 100%; display: block; image-rendering: pixelated; }
  .nombre { font-size: 76px; line-height: 1; font-weight: 800; color: var(--text); font-variant-numeric: tabular-nums; }
  .sub { color: var(--text-2); font-weight: 700; margin-top: 4px; }
  .ro { font-style: italic; font-weight: 600; color: var(--ocre); margin: 14px 0 0; }
  .fr { color: var(--text-2); font-size: 15px; margin: 2px 0 0; }
  .ice { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; z-index: 3; pointer-events: none; transition: opacity .25s; }
  .ice.off { opacity: 0; }
  .sh { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; z-index: 4; pointer-events: none; }
  .cf { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; z-index: 7; pointer-events: none; }
  .tap { position: absolute; inset: 0; z-index: 5; }
  .barza { position: absolute; width: 112px; height: 115px; z-index: 6; pointer-events: none; }
  .barza img { width: 100%; image-rendering: pixelated; image-rendering: crisp-edges; }
  .barza:global(.jump) img { animation: hop .22s cubic-bezier(.5, 0, .5, 1); }
  @keyframes hop { 0% { transform: none; } 40% { transform: translate(8px, 4px) rotate(16deg); } 100% { transform: none; } }
  .go { position: absolute; z-index: 8; left: 22px; right: 22px; bottom: calc(24px + env(safe-area-inset-bottom)); width: auto; min-height: 56px; }
  .go:disabled { opacity: .45; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  @media (prefers-reduced-motion: reduce) { .dg, .dg:global(.shake) { animation: none; } .glow.go { animation: none; } .fl.live { animation: none; } }
</style>
