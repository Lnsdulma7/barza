<script lang="ts">
  // Dégel (v0.41, VALIDÉ par Léo le 2026-12-17 ; redessiné en origami le 2026-12-18) : quand les 100 XP du jour sont atteints après un gel,
  // la glace qui protégeait la flamme se brise, juste avant « La flamme ». La vitre est faite de grandes plaques de glace (≈ 95 px).
  // Deux versions qui alternent, un dégel sur deux :
  //  - D1 « La flamme brise la glace » : une lueur monte, trois vagues de fissures, les plaques s'envolent en se retournant ; un toucher saute à l'éclat.
  //  - D2 « Le coup de bec » : Barza frappe la vitre (trois coups qui s'enchaînent seuls ; on peut aussi taper soi-même).
  // ≈ 2 s ; « Continuer » reste désactivé pendant l'animation. Animation réduite : la glace s'efface en fondu (0,25 s), sans éclats.
  // Jamais de reproche : on célèbre la flamme qui repart, on ne parle pas du jour manqué.
  import { t } from '../../i18n'
  import { onMount, onDestroy, tick } from 'svelte'
  import type { DegelVariante } from '../../engine/degel'
  import { semaineRecente } from '../../engine/celebration'
  import cContente from '../../assets/cigogne/contente.svg?url'
  import cSurprise from '../../assets/cigogne/surprise.svg?url'
  import cHourra from '../../assets/cigogne/hourra.svg?url'
  import { Confetti, Timeline } from '../arrivee/anim'
  import { ArriveeAudio } from '../arrivee/audio'
  import { FLAMME } from '../celebration/flamme'
  import { reducedMotion } from '../fx/confetti'
  import { xpLive } from '../xp/store'
  import { avance, eclats, impactSvg, plaques, plaquesProches, plaquesSvg, transformEclat, type Eclat, type Plaque } from './glace'
  import FilJours from './FilJours.svelte'
  import './glace.css'

  let { variante, jours, streak, onclose }: { variante: DegelVariante; jours: number; streak: number; onclose: () => void } = $props()

  const rm = reducedMotion()
  const audio = new ArriveeAudio()
  const tl = new Timeline()
  const deux = jours > 1
  const xp = xpLive()
  const week = $derived(semaineRecente(new Date(), $xp?.days ?? new Map(), $xp?.streak.frozenDays ?? [], $xp?.goal, $xp?.validated))
  let num = $state(streak - 1)
  let warm = $state(false)
  let live = $state(false) // flamme qui vit à nouveau (après l'éclat)
  let allume = $state(false) // case du jour du fil
  let ready = $state(false)
  let glow = $state(false)
  let iceOff = $state(false)
  let vitre = $state('')
  let mood = $state<'contente' | 'surprise' | 'hourra'>('contente')
  let bx = $state(-130)
  let by = $state(600)
  let bmove = $state('none')
  let barzaEl = $state<HTMLElement>()
  let root = $state<HTMLElement>()
  let flameEl = $state<HTMLElement>()
  let glaceEl = $state<HTMLElement>()
  let cfCv = $state<HTMLCanvasElement>()
  let btn = $state<HTMLButtonElement>()
  let fx: Confetti | undefined
  let broke = false
  let pl: Plaque[] = []
  let els: SVGGElement[] = []
  let impacts: SVGGElement | null = null
  let GW = 0, GH = 0, cx = 0
  let cy = $state(0)

  /** Rejoue une animation CSS (classe retirée puis remise à la main : Svelte regrouperait les deux changements). */
  function restart(el: HTMLElement | undefined, cls = 'shake') {
    if (!el) return
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls)
  }
  const reveal = () => { ready = true; void tick().then(() => btn?.focus({ preventScroll: true })) }
  const bump = () => { num = streak }
  const echelle = () => GW / 340

  onMount(async () => {
    await audio.start()
    // Taille réelle de l'écran : la vitre est dessinée à cette taille et les points d'impact suivent la flamme.
    const r = root!.getBoundingClientRect()
    GW = Math.round(r.width); GH = Math.round(r.height)
    pl = plaques(GW, GH, variante === 'D1' ? 31 : 47, deux ? 0.08 : 0)
    vitre = `<svg viewBox="0 0 ${GW} ${GH}" aria-hidden="true" focusable="false"><g class="plaques">${plaquesSvg(pl)}</g><g class="impacts"></g></svg>`
    await tick()
    els = [...glaceEl!.querySelectorAll<SVGGElement>('.pl')]
    impacts = glaceEl!.querySelector<SVGGElement>('.impacts')
    const fr = flameEl!.getBoundingClientRect()
    cx = fr.left + fr.width / 2 - r.left; cy = fr.top + fr.height * 0.55 - r.top
    if (rm) { rmPlay(); return }
    fx = new Confetti(cfCv!, rm)
    if (variante === 'D1') playD1(); else playD2()
  })
  onDestroy(() => { tl.dispose(); fx?.dispose(); audio.stop() })

  /** La flamme repart : le fil des jours s'allume, le chiffre passe à la série, « Continuer » s'active. */
  function chaud() {
    warm = true; live = true
    tl.at(300, () => (allume = true))
    tl.at(250, bump)
    tl.at(550, reveal)
  }

  function rmPlay() {
    tl.at(500, () => {
      audio.iceTing(0, 91, 0.06); audio.pluck(69, 0.1, 0.3); audio.pluck(74, 0.15, 0.3); audio.vibe(30)
      iceOff = true; chaud()
    })
  }

  const fissure = (r: number) => { for (const i of plaquesProches(pl, cx, cy, r * echelle())) els[i]?.classList.add('crk') }

  /** Vitre en éclats : les plaques s'envolent (radial) ou tombent (fall), la flamme repart. */
  function explode(mode: 'radial' | 'fall') {
    if (broke) return
    broke = true
    glow = false
    impacts?.setAttribute('opacity', '0')
    const E: Eclat[] = eclats(pl, mode, cx, cy, GH)
    const dos = els.map((e) => e.querySelector<SVGElement>('.dos'))
    const face = els.map((e) => e.querySelector<SVGElement>('.face'))
    const back = els.map(() => false)
    let landed = false
    tl.loop(() => {
      let vivants = 0
      for (const e of E) {
        if (e.parti) continue
        const ok = avance(e, GH)
        if (!ok) { e.parti = true; els[e.i].style.display = 'none'; continue }
        vivants++
        els[e.i].setAttribute('transform', transformEclat(e))
        const b = Math.cos(e.f) < 0
        if (b !== back[e.i]) { back[e.i] = b; face[e.i]?.setAttribute('visibility', b ? 'hidden' : 'visible'); dos[e.i]?.setAttribute('visibility', b ? 'visible' : 'hidden') }
        if (!landed && e.d <= 0 && e.y + e.cy > GH - 6) { landed = true; audio.tinkles(0, 3, 0.1, 0.04) }
      }
      if (!vivants) { vitre = ''; return false }
    }, 5)
    fx?.burst(GW / 2, cy, 60, ['#ffd23f', '#ff8c1a', '#ef6a5c', '#ffffff'], 'p', 3, 0.05)
    chaud()
  }

  // ---- D1 : la flamme brise la glace
  function playD1() {
    const A = audio
    A.noise(0.2, 0.9, 0.12, 'lowpass', 180, 1, 420); A.kick(0.3, 0.2, 55)
    const T = deux ? [700, 920, 1120, 1300] : [700, 1000, 1250]
    const R = deux ? [50, 120, 220, 9999] : [70, 170, 9999]
    T.forEach((t, i) => A.crack(t / 1000, 0.25 + i * 0.08))
    const B = T[T.length - 1] + 200
    A.noise(B / 1000, 1.2, 0.28, 'highpass', 2500, 0.5); A.kick(B / 1000, 0.55, 70); A.tinkles(B / 1000 + 0.02, 30, 1.1, 0.05); A.flameWhoosh(B / 1000 + 0.05, 0.26)
    ;[62, 66, 69, 74].forEach((m, i) => A.pluck(m, B / 1000 + 0.25 + i * 0.05, 0.32, (i - 1.5) * 0.2)); A.pluck(78, B / 1000 + 0.5, 0.3)
    tl.at(200, () => (glow = true))
    T.forEach((t, i) => tl.at(t, () => {
      if (broke) return
      fissure(R[i])
      A.vibe(22 + i * 6)
      restart(root)
    }))
    tl.at(B, () => { A.vibe([60, 30, 120]); explode('radial') })
  }

  // ---- D2 : le coup de bec
  function playD2() {
    const A = audio
    // Positions des coups en fractions de l'écran (la dernière est près de la flamme).
    const F: [number, number][] = deux ? [[0.34, 0.74], [0.72, 0.6], [0.4, 0.46], [0.58, 0.33]] : [[0.34, 0.74], [0.7, 0.59], [0.5, 0.38]]
    const pecks = F.map(([a, b]) => [a * GW, b * GH] as [number, number])
    let i = 0, busy = false
    const peck = (x: number, y: number) => {
      if (busy || broke) return
      busy = true
      const last = i >= pecks.length - 1
      i++
      const px = Math.max(-10, Math.min(GW - 100, x - 100)), py = Math.max(80, Math.min(GH - 160, y - 42))
      mood = 'surprise'; bmove = 'left .16s ease-out, top .16s ease-out'; bx = px; by = py
      tl.at(150, () => { restart(barzaEl, 'jump') })
      tl.at(240, () => {
        A.peck(0, 0.45); A.crack(0.01, last ? 0.5 : 0.3)
        for (const k of plaquesProches(pl, x, y, (last ? 170 : 70 + i * 10) * echelle())) els[k]?.classList.add('crk')
        impacts?.insertAdjacentHTML('beforeend', impactSvg(x, y, last))
        A.vibe(last ? [40, 20, 40] : 28)
        fx?.burst(x, y, 12, ['#ffffff', '#bfe6fa'], 'p', 2, 0.08)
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
      mood = 'hourra'; bmove = 'left .5s ease-in'; bx = GW + 60
      explode('fall')
      A.tinkles(0.4, 18, 0.8, 0.05); A.flameWhoosh(0.45, 0.2); [62, 66, 69, 74].forEach((m, q) => A.pluck(m, 0.65 + q * 0.05, 0.3))
    }
    userPeck = (x, y) => { if (!busy && !broke) peck(x, y) }
    bmove = 'left .35s cubic-bezier(.2,1.2,.4,1)'; bx = 20; by = Math.round(GH * 0.78)
    tl.at(420, () => peck(...pecks[0]))
  }
  let userPeck: (x: number, y: number) => void = () => {}

  function tapScreen(e: PointerEvent) {
    if (variante === 'D2') {
      const r = root!.getBoundingClientRect()
      userPeck(e.clientX - r.left, e.clientY - r.top)
    } else if (variante === 'D1' && !rm && !broke) {
      // Toucher = passer directement à l'éclat.
      fissure(99999)
      audio.vibe([60, 30, 120]); audio.crack(0, 0.4); audio.tinkles(0.05, 20, 0.8, 0.05); audio.flameWhoosh(0.1, 0.2)
      explode('radial')
    }
  }
</script>

<div class="dg" bind:this={root} role="dialog" aria-modal="true" aria-label={t('degel.aria')}>
  <div class="halo" class:on={warm}></div>
  <div class="glow" class:go={glow} style="left:50%;top:{cy || 220}px"></div>
  <div class="col">
    <p class="kick">{t('degel.kick')}</p>
    <div class="fl" class:warm class:live bind:this={flameEl} aria-hidden="true">{@html FLAMME}</div>
    <div class="nombre" aria-live="polite"><span class="sr">{t('degel.sr', { n: streak })}</span><span aria-hidden="true">{num}</span></div>
    <div class="sub">{t('degel.sub', { n: streak })}</div>
    <p class="ro" lang="ro">{t('degel.ro')}</p>
    <p class="fr">{t('degel.fr')}</p>
    <FilJours {week} {allume} />
  </div>
  <div class="glace ice" class:off={iceOff} bind:this={glaceEl}>{@html vitre}</div>
  {#if variante === 'D2'}
    <div class="barza" bind:this={barzaEl} style="left:{bx}px;top:{by}px;transition:{bmove}" aria-hidden="true">
      <img src={mood === 'hourra' ? cHourra : mood === 'surprise' ? cSurprise : cContente} alt="" />
    </div>
  {/if}
  <canvas class="cf" bind:this={cfCv} aria-hidden="true"></canvas>
  {#if !ready}<div class="tap" onpointerdown={tapScreen} aria-hidden="true"></div>{/if}
  <button class="btn block go" bind:this={btn} disabled={!ready} onclick={onclose}>{t('degel.continuer')}</button>
</div>

<style>
  .dg { position: fixed; inset: 0; z-index: 49; background: var(--bg); overflow: hidden; animation: fade .25s ease-out both; }
  .dg:global(.shake) { animation: shk .12s linear 1; }
  @keyframes fade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes shk { 0% { transform: translate(0, 0); } 33% { transform: translate(2px, 1px); } 66% { transform: translate(-2px, 0); } 100% { transform: none; } }
  .halo { position: absolute; inset: 0; background: radial-gradient(90% 55% at 50% 30%, color-mix(in srgb, var(--flamme) 26%, transparent), transparent 70%); opacity: 0; transition: opacity .6s; }
  .halo.on { opacity: 1; }
  .glow { position: absolute; width: 20px; height: 20px; margin: -10px; border-radius: 50%; z-index: 2; opacity: 0; pointer-events: none;
    background: radial-gradient(#ffd23f, #ff8c1a88 40%, #ff8c1a00 70%); }
  .glow.go { animation: glow 1.1s ease-in forwards; }
  @keyframes glow { 0% { opacity: 0; transform: scale(1); } 70% { opacity: 1; transform: scale(9); } 100% { opacity: .9; transform: scale(14); } }
  .glow:not(.go) { transition: opacity 1s; }
  .col { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; text-align: center; padding: calc(96px + env(safe-area-inset-top)) 22px 0; }
  .kick { font-size: 12px; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; color: var(--ocre); margin: 0; }
  .fl { width: 140px; height: 157px; margin: 14px 0 4px; filter: hue-rotate(185deg) saturate(.55) brightness(1.18); transition: filter .5s; }
  .fl.warm { filter: none; }
  .fl :global(svg) { width: 100%; height: 100%; display: block; overflow: visible; }
  .fl.live :global(.fla) { animation: flick 1.2s ease-in-out infinite; transform-origin: 50% 92%; transform-box: view-box; }
  .fl.live :global(.lay.a) { animation: sway 1.6s ease-in-out infinite; }
  .fl.live :global(.lay.b) { animation: sway 1.3s ease-in-out infinite reverse; }
  .fl.live :global(.lay.c) { animation: sway 1s ease-in-out infinite; }
  .fl :global(.lay) { transform-box: view-box; transform-origin: 50% 92%; }
  @keyframes flick { 0%, 100% { transform: none; } 30% { transform: scale(1.03, .97) skewX(-1.5deg); } 65% { transform: scale(.98, 1.03) skewX(1.5deg); } }
  @keyframes sway { 0%, 100% { transform: none; } 50% { transform: skewX(3deg) scaleY(1.04); } }
  .nombre { font-size: 76px; line-height: 1; font-weight: 800; color: var(--flamme); font-variant-numeric: tabular-nums; }
  .sub { color: var(--text-2); font-weight: 700; margin-top: 4px; }
  .ro { font-style: italic; font-weight: 600; color: var(--ocre); margin: 14px 0 0; }
  .fr { color: var(--text-2); font-size: 15px; margin: 2px 0 0; }
  .ice { position: absolute; inset: 0; z-index: 3; pointer-events: none; transition: opacity .25s; }
  .ice.off { opacity: 0; }
  .cf { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 7; pointer-events: none; }
  .tap { position: absolute; inset: 0; z-index: 5; }
  .barza { position: absolute; width: 112px; height: 112px; z-index: 6; pointer-events: none; }
  .barza img { width: 100%; display: block; }
  .barza:global(.jump) img { animation: hop .22s cubic-bezier(.5, 0, .5, 1); }
  @keyframes hop { 0% { transform: none; } 40% { transform: translate(8px, 4px) rotate(16deg); } 100% { transform: none; } }
  .go { position: absolute; z-index: 8; left: 22px; right: 22px; bottom: calc(24px + env(safe-area-inset-bottom)); width: auto; min-height: 56px; }
  .go:disabled { opacity: .45; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  @media (prefers-reduced-motion: reduce) { .dg, .dg:global(.shake) { animation: none; } .glow.go { animation: none; } .fl.live :global(.fla), .fl.live :global(.lay) { animation: none; } }
</style>
