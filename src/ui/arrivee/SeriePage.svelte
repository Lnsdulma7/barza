<script lang="ts">
  // S1 « La flamme vive » (VALIDÉE par Léo le 2026-12-17) : un feu en pixels qui grandit avec le palier, le chiffre compte
  // les jours, la semaine s'allume (gel compris), puis les jours au total et le record. Jamais de reproche.
  import { t } from '../../i18n'
  import { onMount, onDestroy } from 'svelte'
  import { serieMessage } from '../../engine/celebration'
  import { FLAMME, FLAMME_MINI } from '../celebration/flamme'
  import gelIcon from '../../assets/icones/gel.svg?url'
  import buches from '../../assets/arrivee/buches.png'
  import type { ArriveePage } from '../../engine/arrivee'
  import { Confetti, Timeline } from './anim'
  import type { ArriveeAudio } from './audio'

  let { page, rm, audio, titleId, onaction, onlater }: {
    page: Extract<ArriveePage, { kind: 'serie' }>; rm: boolean; audio: ArriveeAudio; titleId: string; onaction: () => void; onlater: () => void
  } = $props()

  const n = page.streak
  const msg = serieMessage(n)
  const big = page.palier >= 60 ? 1 : page.palier >= 30 ? 0.96 : page.palier >= 14 ? 0.84 : 0.72
  const wide = page.palier >= 30 ? 29 : page.palier >= 14 ? 25 : 21
  const gels = page.week.filter((d) => d.statut === 'gel').length
  let num = $state(rm ? n : 0)
  let lit = $state(rm ? 9 : 0)
  let show = $state(rm ? 9 : 0)
  let fireCv = $state<HTMLCanvasElement>()
  let fxCv = $state<HTMLCanvasElement>()
  let stage = $state<HTMLElement>()
  let I = 0.12
  let W = 9
  const tl = new Timeline()
  let fx: Confetti | undefined

  // Feu « Doom » : 5 tons + tramage, 12 images par seconde, comme la scène du feu.
  const COL = [[90, 34, 6], [196, 64, 47], [255, 140, 26], [255, 210, 63], [255, 244, 194]]
  const TH = [0.12, 0.27, 0.43, 0.62, 0.8]
  const BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
  function hs(x: number, y: number) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) & 65535) / 65535 }
  function vn(x: number, y: number) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy = y - yi, sx = fx0 * fx0 * (3 - 2 * fx0), sy = fy * fy * (3 - 2 * fy)
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1)
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy
  }
  function startFire(cv: HTMLCanvasElement) {
    const c = cv.getContext('2d')!
    const FW = 72, FH = 80
    const im = c.createImageData(FW, FH)
    let acc = 0, t = 0
    tl.loop((dt) => {
      acc += dt; t += dt
      if (acc < 1 / 12) return
      acc = 0
      const D = im.data, tip = 1 - Math.min(0.96, 0.2 + I * 0.8)
      for (let y = 0; y < FH; y++) {
        const ny = y / FH
        for (let x = 0; x < FW; x++) {
          const o = (y * FW + x) * 4
          let v = 0
          if (ny > tip) {
            const rel = (ny - tip) / (1 - tip)
            const sway = Math.sin(t * 2.3 + y * 0.11) * 2.2 * (1 - rel) + Math.sin(t * 5.1 + y * 0.3) * 0.8 * (1 - rel)
            const w = W * Math.pow(rel, 0.55) * (0.85 + 0.15 * Math.sin(t * 3 + y * 0.2))
            const d = Math.abs(x - FW / 2 - sway) / Math.max(1, w)
            const nz = vn(x * 0.2, y * 0.13 + t * 4.2) * 0.6 + vn(x * 0.45, y * 0.3 + t * 7) * 0.4
            v = (1 - d) * (0.5 + 0.5 * Math.pow(rel, 0.7)) + (nz - 0.5) * 0.62 * (1.1 - rel * 0.5)
            if (rel > 0.92) v -= (rel - 0.92) * 4
          }
          v += (BY[y & 3][x & 3] / 16 - 0.5) * 0.07
          let k = -1
          for (let i = TH.length - 1; i >= 0; i--) if (v > TH[i]) { k = i; break }
          if (k < 0) D[o + 3] = 0
          else { const col = COL[k]; D[o] = col[0]; D[o + 1] = col[1]; D[o + 2] = col[2]; D[o + 3] = 255 }
        }
      }
      c.putImageData(im, 0, 0)
    }, 7)
  }
  function startEmbers(cv: HTMLCanvasElement, fire: HTMLElement) {
    const c = cv.getContext('2d')!
    const r = cv.getBoundingClientRect(), fr = fire.getBoundingClientRect()
    const w = Math.round(r.width / 2), h = Math.round(r.height / 2)
    cv.width = w; cv.height = h
    const cx = (fr.left + fr.width / 2 - r.left) / 2, cy = (fr.bottom - r.top) / 2 - 8, spread = fr.width / 2 / 2 * 0.5
    const E: { x: number; y: number; vx: number; vy: number; l: number }[] = []
    let acc = 0
    tl.loop((dt) => {
      acc += dt * I * 10
      while (acc > 1) { acc--; E.push({ x: cx + (Math.random() - 0.5) * spread * 2, y: cy, vx: (Math.random() - 0.5) * 6, vy: -(10 + Math.random() * 16), l: 1.6 + Math.random() }) }
      c.clearRect(0, 0, w, h)
      for (let i = E.length - 1; i >= 0; i--) {
        const e = E[i]
        e.l -= dt; e.x += e.vx * dt + Math.sin(e.l * 6) * 0.1; e.y += e.vy * dt
        c.fillStyle = e.l > 1 ? '#ffd23f' : e.l > 0.5 ? '#ff8c1a' : '#a83a0a'
        c.fillRect(e.x | 0, e.y | 0, 1, 1)
        if (e.l <= 0) E.splice(i, 1)
      }
    }, 7)
  }

  onMount(() => {
    if (rm) return
    const A = audio
    const fire = fireCv?.parentElement as HTMLElement
    if (fireCv) startFire(fireCv)
    if (fxCv && fire) startEmbers(fxCv, fire)
    A.crackle(0, 4.5, 14, 0.05)
    A.noise(0, 4.5, 0.05, 'lowpass', 400)
    const t0 = 400, dur = 1700
    tl.at(t0, () => {
      const s0 = performance.now()
      tl.loop(() => { const k = Math.min(1, (performance.now() - s0) / dur); I = 0.12 + (big - 0.12) * k; W = 9 + (wide - 9) * k; return k < 1 })
    })
    const steps = Math.min(n, 30)
    for (let i = 0; i < steps; i++) {
      const at = t0 + Math.round(dur * Math.pow(i / steps, 0.8))
      tl.at(at, () => { num = Math.round(((i + 1) * n) / steps); if (i < 16) A.vibe(10) })
      A.tambal(62 + Math.round((i * 17) / steps), at / 1000, 0.22)
    }
    tl.at(t0 + dur + 100, () => { num = n; for (const m of [62, 66, 69, 74]) A.brass(m, 0, 0.9, 0.07); A.brass(78, 0, 1.2, 0.06); A.crash(0, 0.2); A.kick(0, 0.5, 80); A.snare(0, 0.15); A.vibe([70, 40, 140]); show = 1; fx?.burst(window.innerWidth / 2, window.innerHeight * 0.4, 70, ['#ffd23f', '#ff8c1a', '#fff4c2', '#ef6a5c'], 's', 3.6, 0.05); fx?.burst(window.innerWidth / 2, window.innerHeight * 0.35, 50) })
    tl.at(t0 + dur + 700, () => (show = 2))
    page.week.forEach((d, i) => tl.at(2500 + i * 150, () => { lit = i + 1; if (d.statut === 'gel') A.bell(88, 0, 0.06, 1.5, 0.5); else if (d.statut === 'fait') A.pluck(74 + i * 2, 0, 0.25) }))
    tl.at(2500 + 7 * 150 + 100, () => (show = 9))
  })
  // Les confettis de la salve partent d'un canvas dédié (celui des braises est redessiné en continu).
  let cfCv = $state<HTMLCanvasElement>()
  $effect(() => { if (cfCv && !fx) fx = new Confetti(cfCv, rm) })
  onDestroy(() => { tl.dispose(); fx?.dispose() })
</script>

<section class="ar-pg s1">
  <div class="ar-stage" bind:this={stage}>
    <p class="ar-ov ov">{t('seriePage.kicker')}</p>
    <div class="halo" style="opacity:{rm ? 1 : 0.3 + 0.7 * Math.min(1, num / n)}"></div>
    <div class="fire">
      {#if rm}<div class="still" aria-hidden="true">{@html FLAMME}</div>
      {:else}<canvas bind:this={fireCv} width="72" height="80" aria-hidden="true"></canvas>{/if}
      <img class="ar-px logs" src={buches} alt="" />
    </div>
    <canvas class="ar-cv" bind:this={fxCv} aria-hidden="true"></canvas>
    <canvas class="ar-cv" bind:this={cfCv} aria-hidden="true"></canvas>
  </div>
  <div class="low">
    <div class="num" class:pop={num === n && !rm}>{num}</div>
    <h2 class="lab" id={titleId} tabindex="-1">{t('seriePage.jours')}</h2>
    <p class="ar-ro ar-in" class:on={show >= 1} lang="ro">« {msg.ro} »</p>
    <div class="week ar-in" class:on={show >= 2} role="list" aria-label={t('seriePage.semaineAria')}>
      {#each page.week as d, i (d.key)}
        <div class="d" role="listitem">
          <span class="c" class:fait={lit > i && d.statut === 'fait'} class:gel={lit > i && d.statut === 'gel'} class:auj={d.aujourdhui}>
            {#if lit > i && d.statut === 'fait'}<i class="fl">{@html FLAMME_MINI}</i>{:else if lit > i && d.statut === 'gel'}<img class="ar-px" src={gelIcon} width="22" alt={t('seriePage.gelAlt')} />{/if}
          </span>
          <b>{d.aujourdhui ? t('seriePage.auj') : d.lettre}</b>
        </div>
      {/each}
    </div>
    <p class="stats ar-in" class:on={show >= 2}><span><b>{t('seriePage.total', { n: page.total })}</b> {t('seriePage.auTotal')}</span> · <span>{t('seriePage.record')} <b>{t('seriePage.total', { n: page.record })}</b></span>{#if gels}<span class="g">{t('seriePage.gelsUtilises', { n: gels })}</span>{/if}</p>
    <div class="ar-actions ar-in" class:on={show >= 9}>
      <button class="btn block" onclick={onaction}>{t('seriePage.continuer')}</button>
      <button class="ar-later" onclick={onlater}>{t('seriePage.plusTard')}</button>
    </div>
  </div>
</section>

<style>
  .s1 { background: radial-gradient(120% 70% at 50% 62%, #6a2a0c 0%, #2a1209 52%, var(--bg) 100%); }
  .ov { position: absolute; top: calc(48px + env(safe-area-inset-top)); left: 0; right: 0; text-align: center; z-index: 3; }
  .halo { position: absolute; left: 10%; right: 10%; top: 12%; bottom: 0; background: radial-gradient(closest-side, rgba(255, 140, 26, .4), transparent); }
  .fire { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); width: min(78vw, 300px); }
  .fire canvas, .still { display: block; width: 100%; aspect-ratio: 72 / 80; image-rendering: pixelated; }
  .still :global(svg) { width: 60%; margin: 8% auto 0; display: block; }
  .logs { width: 100%; margin-top: -9%; position: relative; }
  .low { flex: none; padding: 6px 18px calc(16px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; align-items: center; text-align: center; position: relative; z-index: 4; }
  .num { font-size: 84px; font-weight: 800; line-height: .95; color: var(--flamme-coeur); text-shadow: 0 5px 0 #7a2c08, 0 0 30px rgba(255, 140, 26, .55); letter-spacing: -.02em; }
  .num.pop { animation: pop .5s cubic-bezier(.2, 1.4, .4, 1); }
  @keyframes pop { 0% { transform: scale(1.3); } 100% { transform: none; } }
  .lab { font-size: 14px; font-weight: 800; letter-spacing: .18em; text-transform: uppercase; margin: 6px 0 4px; color: var(--text); }
  .lab:focus { outline: none; }
  .week { display: flex; justify-content: space-between; width: 100%; max-width: 360px; background: color-mix(in srgb, var(--surface) 82%, transparent); border-radius: 18px; padding: 10px 12px; margin-top: 12px; box-shadow: 0 14px 28px -14px #000; }
  .d { text-align: center; width: 36px; }
  .d b { display: block; font-size: 12px; font-weight: 800; color: var(--text-2); margin-top: 3px; }
  .c { width: 34px; height: 34px; border-radius: 11px; background: var(--surface-2); display: grid; place-items: center; box-shadow: inset 0 2px 0 rgba(0, 0, 0, .35); transition: background .2s; }
  .c.fait { background: #43280f; box-shadow: inset 0 0 0 2px rgba(255, 140, 26, .45); }
  .c.gel { background: #1c2e3a; box-shadow: inset 0 0 0 2px rgba(143, 203, 234, .4); }
  .c.auj { box-shadow: 0 0 0 2px var(--ocre); }
  .fl :global(svg) { width: 20px; height: 22px; display: block; }
  .stats { font-size: 14px; color: var(--text-2); margin: 10px 0 0; font-weight: 600; }
  .stats b { color: var(--text); }
  .g { color: #8fcbea; }
  @media (prefers-reduced-motion: reduce) { .num.pop { animation: none; } }
</style>
