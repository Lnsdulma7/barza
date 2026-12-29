<script lang="ts">
  import { avecPrenom } from '../compte/etat.svelte'
  // Animation d'achat en boutique (v0.48, choix de Léo le 2026-12-18) : « Le tampon Cumpărat! » (~1,6 s) ; pour un objet
  // cher (≥ 600 lei) ou souhaité, la version fête s'y ajoute : guirlande, rayons dorés, bandeau « Felicitări! », Barza qui
  // saute, canons de confettis et « Hora de noce ». Calque fixe au-dessus de la fiche (sous la barre d'onglets), animé en
  // transform/opacity seulement. Toucher la scène = passer à la fin. Animations réduites : fondu et son, ni secousse ni vibration.
  import { t } from '../../i18n'
  import { localeOf } from '../../i18n/helpers'
  import { onMount } from 'svelte'
  import { TIMELINE } from '../../engine/achat'
  import { blob, ell, oStrip, P, shade, tri } from '../origami/prims.js'
  import { cigogneUrl } from '../cigogne-url'
  const hourra = cigogneUrl('hourra')
  import leu from '../../assets/icones/leu.svg?raw'
  import { confetti, reducedMotion } from '../fx/confetti'
  import { buzz } from '../sfx'
  import { achatSound, type AchatSound } from './achat-sons'
  import { getTargetLang } from '../../engine/langs'
  import { phrase } from '../../engine/phrases-langue'

  interface Props {
    nom: string
    prix: number
    from: number
    festive: boolean
    stage: HTMLElement
    bal: HTMLElement
    btn: DOMRect
    onbal: (n: number) => void
    onreveal: () => void
    ondone: () => void
  }
  let { nom, prix, from, festive, stage, bal, btn, onbal, onreveal, ondone }: Props = $props()

  const rm = reducedMotion()
  const PAPIER = '#f3e6cf'
  const ENCRE = '#c8433d'
  const COLS = ['#c8433d', '#e9b872', '#3f8a4e', '#f3e6cf', '#5b77b8', '#ef6a5c']
  const svg = (vb: string, w: number, h: number, inner: string) => `<svg viewBox="${vb}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="overflow:visible">${inner}</svg>`

  // ——— dessins origami (calculés une fois) ———
  const quad = (c: string, x0: number, x1: number, k: number, y0 = 0, y1 = 80) =>
    tri(c, [x0, y0, 0], [x1, y0, 0], [(x0 + x1) / 2, (y0 + y1) / 2, 6], 1.03 * k) + tri(c, [x0, y0, 0], [(x0 + x1) / 2, (y0 + y1) / 2, 6], [x0, y1, 0], 0.95 * k) +
    tri(c, [x1, y0, 0], [x1, y1, 0], [(x0 + x1) / 2, (y0 + y1) / 2, 6], 0.98 * k) + tri(c, [x0, y1, 0], [(x0 + x1) / 2, (y0 + y1) / 2, 6], [x1, y1, 0], 0.9 * k)
  const bonSvg = svg('0 0 150 80', 150, 80, quad(PAPIER, 0, 150, 1))
  const talonSvg = svg('154 0 56 80', 56, 80, quad(PAPIER, 154, 210, 1))
  const perfSvg = svg('0 0 210 80', 210, 80, Array.from({ length: 9 }, (_, i) => `<circle cx="152" cy="${5 + i * 8.8}" r="1.6" fill="#171210" opacity=".7"/>`).join(''))
  const outil = svg('0 0 60 80', 60, 80, blob('#8a5a34', ell(30, 18, 10, 14, 0, 7), [27, 14], 8, 21, 0.5) + tri('#8a5a34', [22, 30, 2], [38, 30, 2], [30, 46, 6], 0.9) + blob(shade('#8a5a34', 0.8), [[10, 50], [50, 50], [52, 62], [8, 62]], [28, 54], 6, 23, 0.55) + `<rect x="9" y="62" width="42" height="5" rx="1.5" fill="${ENCRE}"/>`)
  const tampon = svg('0 0 120 120', 128, 128, `<g opacity=".94"><circle cx="60" cy="60" r="54" fill="none" stroke="${ENCRE}" stroke-width="5"/><circle cx="60" cy="60" r="46" fill="none" stroke="${ENCRE}" stroke-width="1.6"/>` +
    `<text x="60" y="64" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="19" font-weight="800" fill="${ENCRE}" lang="${getTargetLang()}">${phrase('achete')}</text>` +
    `<text x="60" y="86" text-anchor="middle" font-family="system-ui, sans-serif" font-size="9" font-weight="700" letter-spacing="1" fill="${ENCRE}">${t('achatScene.paye', { prix })}</text>` +
    [0, 1, 2, 3, 4].map((i) => `<polygon points="${P(ell(26 + i * 17, 34, 3, 3, 0, 5, -Math.PI / 2) as [number, number][])}" fill="${ENCRE}"/>`).join('') + '</g>')
  const rayons = svg('0 0 300 300', 300, 300, Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2, b = a + 0.12
    return tri(i % 2 ? '#e9b872' : '#f5d58f', [150, 150, 10], [150 + Math.cos(a) * 150, 150 + Math.sin(a) * 150, 0], [150 + Math.cos(b) * 150, 150 + Math.sin(b) * 150, 0], 1)
  }).join(''))
  const fanions = svg('0 0 390 64', 390, 64, `<path d="M-6,6 Q195,40 396,6" fill="none" stroke="#e9d9bb" stroke-width="1.4"/>` +
    ['#c8433d', '#e9b872', '#3f8a4e', '#f3e6cf', '#5b77b8'].concat(['#c8433d', '#e9b872', '#3f8a4e', '#f3e6cf', '#5b77b8', '#c8433d']).map((c, i) => {
      const x = 14 + i * 33.6, t = x / 390, y = 6 + 4 * 17 * t * (1 - t) * 2
      return `<g class="flag" style="transform-origin:${x.toFixed(1)}px ${y.toFixed(1)}px;animation-delay:${i * 40}ms">${tri(c, [x - 12, y, 0], [x, y, 2], [x, y + 24, 0], 1.05) + tri(c, [x, y, 2], [x + 12, y, 0], [x, y + 24, 0], 0.86)}</g>`
    }).join(''))
  const bandeau = svg('0 0 220 44', 220, 44, `<rect x="0" y="4" width="220" height="38" rx="4" fill="#fff6e6" opacity=".92"/>` + oStrip('#c8433d', [[8, 24], [60, 20], [160, 20], [212, 24]], 14) +
    `<text x="110" y="28" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="18" font-weight="800" fill="#fff6e6" lang="${getTargetLang()}">${phrase('felicitations')}</text>`)

  let root: HTMLDivElement
  let ticket = $state<HTMLDivElement>()
  let dead = false
  const anims: Animation[] = []
  const timers: ReturnType<typeof setTimeout>[] = []
  let sound: AchatSound | undefined
  let revealed = false
  let raf = 0
  let R = { x: 0, y: 0, w: 0, h: 0 }
  let tabTop = 0
  let showTicket = $state(false)
  let showFete = $state(false)
  let skipArea = $state({ x: 0, y: 0, w: 0, h: 0 })

  const wait = (ms: number) => new Promise<void>((r) => { timers.push(setTimeout(r, ms)) })
  function play(el: Element | null | undefined, kf: Keyframe[], o: KeyframeAnimationOptions = {}): Promise<unknown> {
    if (!el || dead) return Promise.resolve()
    const a = el.animate(kf, { fill: 'forwards', easing: 'cubic-bezier(.2,.8,.2,1)', ...o })
    anims.push(a)
    return a.finished.catch(() => {})
  }
  const q = (s: string) => root.querySelector(s)

  function countDown(ms: number) {
    const t0 = performance.now(), to = from - prix
    const tick = () => {
      const k = Math.min(1, (performance.now() - t0) / ms)
      onbal(Math.round(from + (to - from) * (1 - (1 - k) ** 2)))
      if (k < 1 && !dead) raf = requestAnimationFrame(tick)
    }
    tick()
    play(bal, [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 320 })
  }
  function pieces(n: number) {
    const b = bal.getBoundingClientRect()
    for (let i = 0; i < n; i++) {
      const el = root.querySelector<HTMLElement>(`[data-coin="${i}"]`)
      const sx = b.left + b.width / 2 - 11, sy = b.bottom + 2
      const dx = R.x + R.w / 2 - 11 - sx + (i - n / 2) * 10, dy = R.y + R.h / 2 - 11 - sy
      const kf: Keyframe[] = []
      for (let k = 0; k <= 10; k++) { const s = k / 10; kf.push({ transform: `translate(${dx * s}px,${dy * s - Math.sin(s * Math.PI) * 60}px) rotate(${s * 540}deg) scale(${1 - s * 0.35})`, opacity: s > 0.92 ? 0 : 1 }) }
      if (el) { el.style.left = `${sx}px`; el.style.top = `${sy}px` }
      play(el, kf, { duration: 520, delay: i * 70, easing: 'ease-in' })
      timers.push(setTimeout(() => sound?.clink(0, 0.14), i * 70 + 470))
    }
  }

  async function run() {
    sound = await achatSound()
    if (dead) { sound?.stop(0); return }
    const r = stage.getBoundingClientRect()
    R = { x: r.left, y: r.top, w: r.width, h: r.height }
    skipArea = R
    tabTop = innerHeight - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tabbar-h')) || 64)
    if (rm) {
      onbal(from - prix)
      sound?.clink(0, 0.18); sound?.clink(0.07, 0.16); sound?.fin()
      await wait(120)
      reveal()
      if (festive) { const ms = sound?.hora() ?? 0; await wait(Math.max(900, Math.min(ms, 7000))) }
      return finish()
    }
    showTicket = true
    await Promise.resolve()
    if (dead || !ticket) return
    // 1 · le bon monte du bouton jusqu'au centre de la scène
    const cx = R.x + R.w / 2 - 105, cy = R.y + R.h / 2 - 50
    ticket.style.left = `${cx}px`; ticket.style.top = `${cy}px`
    const sx = btn.left + btn.width / 2 - 105 - cx, sy = btn.top + btn.height / 2 - 40 - cy
    sound?.clink(0, 0.18)
    await play(ticket, [{ transform: `translate(${sx}px,${sy}px) scale(.6)`, opacity: 0 }, { transform: 'translate(0,0) rotate(-4deg) scale(1.1)', opacity: 1 }], { duration: TIMELINE.monte })
    if (dead) return
    // 2 · le tampon s'abat : choc, secousse de la scène seule, vibration, pièces et décompte
    await play(q('.outil'), [{ transform: 'translateY(-170px)', opacity: 0 }, { transform: 'translateY(-26px)', opacity: 1, offset: 0.6 }, { transform: 'translateY(46px)' }], { duration: TIMELINE.tampon, easing: 'cubic-bezier(.6,0,1,.6)' })
    if (dead) return
    sound?.tampon(); void buzz([35])
    play(stage, [{ transform: 'translate(0,0)' }, { transform: 'translate(-3px,2px)' }, { transform: 'translate(3px,-1px)' }, { transform: 'translate(0,0)' }], { duration: 160, fill: 'none' })
    play(q('.encre'), [{ opacity: 0, transform: 'rotate(-12deg) scale(1.15)' }, { opacity: 1, transform: 'rotate(-12deg) scale(1)' }], { duration: 120 })
    play(q('.texte'), [{ opacity: 1 }, { opacity: 0.5 }], { duration: 120 })
    countDown(TIMELINE.decompte); pieces(5)
    // 3 · l'outil repart, le talon se déchire, le bon se replie
    await wait(TIMELINE.reste)
    await play(q('.outil'), [{ transform: 'translateY(46px)', opacity: 1 }, { transform: 'translateY(-200px)', opacity: 0 }], { duration: TIMELINE.sortie, easing: 'ease-in' })
    if (dead) return
    play(q('.talon'), [{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(120px,-60px) rotate(70deg)', opacity: 0 }], { duration: TIMELINE.dechire, easing: 'ease-in' })
    play(q('.encre'), [{ opacity: 1, transform: 'rotate(-12deg) scale(1)' }, { opacity: 0, transform: 'rotate(-12deg) scale(1)' }], { duration: 300 })
    await play(q('.bon'), [{ transform: 'perspective(500px) rotateX(0) scale(1)', opacity: 1 }, { transform: 'perspective(500px) rotateX(85deg) scale(.6)', opacity: 0 }], { duration: TIMELINE.plie, easing: 'ease-in' })
    if (dead) return
    showTicket = false
    reveal()
    if (festive) await fete()
    else await wait(500)
    finish()
  }

  function reveal() {
    if (revealed) return
    revealed = true
    onreveal()
    if (!rm) {
      const s = root.querySelector('.shine')
      play(s, [{ transform: 'translateX(-150%) skewX(-18deg)' }, { transform: 'translateX(450%) skewX(-18deg)' }], { duration: 650, easing: 'ease-in-out' })
      confetti({ x: R.x + R.w / 2, y: R.y + R.h / 2 }, festive ? 70 : 34)
      if (!festive) sound?.fin()
    }
  }

  async function fete() {
    showFete = true
    await Promise.resolve()
    if (dead) return
    const ms = sound?.hora() ?? 6600
    void buzz([30, 60, 30, 60, 80])
    play(q('.rayons'), [{ opacity: 0, transform: 'scale(.4) rotate(0deg)' }, { opacity: 0.4, transform: 'scale(1) rotate(40deg)', offset: 0.1 }, { opacity: 0.3, transform: 'scale(1.05) rotate(240deg)', offset: 0.85 }, { opacity: 0, transform: 'scale(1.1) rotate(280deg)' }], { duration: ms, easing: 'linear' })
    play(q('.fanions'), [{ transform: 'translateY(-70px)' }, { transform: 'translateY(0)', offset: 0.06 }, { transform: 'translateY(0)', offset: 0.92 }, { transform: 'translateY(-70px)' }], { duration: ms })
    play(q('.bandeau'), [{ opacity: 0, transform: 'scale(.3) rotate(-8deg)' }, { opacity: 1, transform: 'scale(1.12) rotate(2deg)', offset: 0.04 }, { opacity: 1, transform: 'scale(1)', offset: 0.07 }, { opacity: 1, transform: 'scale(1)', offset: 0.9 }, { opacity: 0, transform: 'scale(.9)' }], { duration: ms })
    const kf: Keyframe[] = [{ transform: 'translateY(0)' }, { transform: 'translateY(-34px)', offset: 0.05 }]
    for (let i = 0; i < 12; i++) kf.push({ transform: `translateY(${i % 2 ? -30 : -52}px) rotate(${i % 2 ? 6 : -6}deg)`, offset: 0.05 + (i + 1) * 0.07 })
    kf.push({ transform: 'translateY(0)' })
    play(q('.barza'), kf, { duration: ms, easing: 'ease-in-out' })
    for (const [d, k] of [[0, 1], [1000, 0.7]] as const) timers.push(setTimeout(() => {
      if (dead) return
      confetti({ x: 8, y: tabTop - 12 }, Math.round(60 * k), COLS, undefined, { angle: -1.15, spread: 0.6, speed: 15 })
      confetti({ x: innerWidth - 8, y: tabTop - 12 }, Math.round(60 * k), COLS, undefined, { angle: -Math.PI + 1.15, spread: 0.6, speed: 15 })
    }, d))
    await wait(ms)
  }

  function finish() {
    if (dead) return
    dead = true
    cancelAnimationFrame(raf)
    for (const t of timers) clearTimeout(t)
    ondone()
  }
  /** Toucher la scène : état final tout de suite, musique coupée en fondu de 150 ms. */
  function skip() {
    if (dead) return
    dead = true
    cancelAnimationFrame(raf)
    for (const t of timers) clearTimeout(t)
    for (const a of anims) { try { a.cancel() } catch { /* déjà finie */ } }
    sound?.stop(150)
    onbal(from - prix)
    if (!revealed) { revealed = true; onreveal() }
    ondone()
  }

  onMount(() => {
    void run()
    return () => {
      dead = true
      cancelAnimationFrame(raf)
      for (const t of timers) clearTimeout(t)
      sound?.stop(150)
    }
  })
</script>

<div class="scene" bind:this={root} aria-hidden="true">
  <div class="shine" style:left="{skipArea.x}px" style:top="{skipArea.y}px" style:width="{skipArea.w * 0.4}px" style:height="{skipArea.h}px"></div>
  {#each Array(5) as _, i (i)}<span class="coin" data-coin={i} style="opacity:0;left:0;top:0">{@html leu.replace('<svg ', '<svg width="22" height="22" ')}</span>{/each}
  {#if showTicket}
    <div class="ticket" bind:this={ticket}>
      <div class="bon ly">{@html bonSvg}</div>
      <div class="talon ly" style="left:150px">{@html talonSvg}</div>
      <div class="ly" style="left:0;top:0">{@html perfSvg}</div>
      <div class="texte ly">
        <b class="t1">{t('achatScene.bon')}</b>
        <b class="t2">{nom}</b>
        <b class="t3">{t('achatScene.prix', { prix: prix.toLocaleString(localeOf()) })}</b>
      </div>
      <div class="encre ly" style="left:62px;top:-34px;opacity:0">{@html tampon}</div>
      <div class="outil ly" style="left:80px;top:-30px;opacity:0">{@html outil}</div>
    </div>
  {/if}
  {#if showFete}
    <div class="fanions" style:top="{Math.max(0, skipArea.y - 26)}px">{@html fanions}</div>
    <div class="rayons" style:left="{skipArea.x + skipArea.w / 2 - 150}px" style:top="{skipArea.y + skipArea.h / 2 - 150}px" style="opacity:0">{@html rayons}</div>
    <div class="bandeau-w" style:left="{skipArea.x + skipArea.w / 2 - 110}px" style:top="{skipArea.y + skipArea.h - 58}px">
      <div class="bandeau" style="opacity:0">{@html bandeau}<span class="sub">{avecPrenom('achatScene.belAchat')}</span></div>
    </div>
    <img class="barza" src={hourra} alt="" width="120" height="120" style:right="24px" style:bottom="calc(var(--tabbar-h) + env(safe-area-inset-bottom) + 6px)" />
  {/if}
  <button class="skip" tabindex="-1" aria-hidden="true" style:left="{skipArea.x}px" style:top="{skipArea.y}px" style:width="{skipArea.w}px" style:height="{skipArea.h}px" onclick={skip}></button>
</div>

<style>
  .scene { position: fixed; inset: 0; z-index: 9; pointer-events: none; overflow: hidden; }
  .skip { position: absolute; background: transparent; border: 0; padding: 0; pointer-events: auto; cursor: pointer; }
  .ly { position: absolute; }
  .ticket { position: absolute; width: 210px; height: 80px; will-change: transform; opacity: 0; }
  .texte { left: 0; top: 0; width: 150px; height: 80px; display: flex; flex-direction: column; justify-content: center; gap: 3px; padding-left: 12px; }
  .texte b { font-weight: 700; line-height: 1.1; }
  .t1 { font: 800 8px/1.1 system-ui, sans-serif; letter-spacing: 2px; color: #8a5a1c; }
  .t2 { font-family: var(--font-title); font-size: 15px; color: #3a2418; }
  .t3 { font: 800 12px/1.1 system-ui, sans-serif; color: #b5762a; }
  .coin { position: absolute; display: flex; will-change: transform; }
  .shine { position: absolute; background: linear-gradient(100deg, transparent, #fff7e0aa, transparent); transform: translateX(-150%) skewX(-18deg); }
  .fanions { position: absolute; left: 0; right: 0; height: 64px; will-change: transform; }
  .fanions :global(svg) { width: 100%; height: 64px; }
  .fanions :global(.flag) { animation: sway 1.1s ease-in-out infinite alternate; }
  @keyframes sway { from { transform: rotate(-5deg); } to { transform: rotate(5deg); } }
  .rayons { position: absolute; width: 300px; height: 300px; will-change: transform, opacity; }
  .bandeau-w { position: absolute; width: 220px; }
  .bandeau { text-align: center; filter: drop-shadow(0 2px 3px #0008); }
  .bandeau :global(svg) { display: block; }
  .sub { display: inline-block; margin-top: 6px; padding: 3px 10px; border-radius: 999px; background: var(--surface); color: var(--text); font-size: 13px; font-weight: 700; }
  .barza { position: absolute; will-change: transform; }
  :global(.reduce-motion) .fanions :global(.flag) { animation: none; }
</style>
