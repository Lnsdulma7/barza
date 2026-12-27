<script lang="ts">
  import { avecPrenom } from '../compte/etat.svelte'
  import { t } from '../../i18n'
  import { allyShort } from '../../i18n/helpers'
  // Fête de fin de session (F1+ « Les 3 crans », VALIDÉE par Léo le 2026-12-20) : plein écran, une fois par jour quand les 3 étapes
  // sont faites. Les crans s'allument un à un, puis flash, rayons, confettis, Barza bondit ; le duel facultatif arrive avec son intérêt
  // en une ligne, « Relever le défi » ou « Plus tard » (la carte du boss attend alors sur l'accueil).
  import { onMount } from 'svelte'
  import { cigogneUrl } from '../cigogne-url'
  const barzaHourra = cigogneUrl('hourra')
  import Leu from '../lei/Leu.svelte'
  import { feedback } from '../sfx'
  import { confetti, reducedMotion } from '../fx/confetti'

  let { duel, onduel, onlater }: {
    duel: { name: string; sprite: string }
    onduel: () => void
    onlater: () => void
  } = $props()

  const steps = () => [t('filDuJour.vocabulaire'), t('filDuJour.grammaire'), t('filDuJour.synthese')]
  const R = 100
  const C = 2 * Math.PI * R
  const SEG = C / 3 - 8 * (R / 38)
  const TITRE = [...t('filDuJour.accomplie')]
  let root = $state<HTMLElement>()
  let cap = $state<HTMLElement>()
  let ringEl = $state<HTMLElement>()
  let arcs = $state<SVGCircleElement[]>([])
  let ck = $state<SVGPathElement>()
  let rays = $state<HTMLElement>()
  let flash = $state<HTMLElement>()
  let bz = $state<HTMLElement>()
  let sheet = $state<HTMLElement>()
  let zm = $state<HTMLElement>()
  let go = $state<HTMLElement>()
  let titleEl = $state<HTMLElement>()
  let sub = $state<HTMLElement>()
  let label = $state<HTMLElement>()
  let stepTxt = $state<{ n: number; t: string } | null>(null)
  let full = $state(false)
  let stopped = false
  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
  const OUT = 'cubic-bezier(.2,.8,.2,1)'
  const SPRING = 'cubic-bezier(.2,1.5,.4,1)'
  const A = (el: Element | undefined, kf: Keyframe[], o: KeyframeAnimationOptions) => el ? el.animate(kf, { fill: 'forwards', ...o }).finished.catch(() => {}) : Promise.resolve()

  function wave(x: number, y: number, col = '#ffe08a', sc = 3.2) {
    if (!root) return
    const w = document.createElement('i')
    Object.assign(w.style, { position: 'absolute', left: x + 'px', top: y + 'px', width: '40px', height: '40px', margin: '-20px 0 0 -20px', borderRadius: '50%', border: `3px solid ${col}`, pointerEvents: 'none', zIndex: '7' })
    root.append(w)
    void A(w, [{ transform: 'scale(.3)', opacity: 1 }, { transform: `scale(${sc})`, opacity: 0 }], { duration: 600, easing: OUT }).then(() => w.remove())
  }
  function shards(x: number, y: number, n = 12) {
    if (!root) return
    const cols = ['#ffcf5c', '#fff4c2', '#ff9b3d', '#ef6a5c']
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i')
      Object.assign(s.style, { position: 'absolute', left: x + 'px', top: y + 'px', width: '12px', height: '10px', clipPath: 'polygon(0 0,100% 30%,40% 100%)', background: cols[i % 4], pointerEvents: 'none', zIndex: '7' })
      root.append(s)
      const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 60
      void A(s, [{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 20}px) rotate(${(Math.random() - .5) * 720}deg) scale(.4)`, opacity: 0 }], { duration: 700 + Math.random() * 300, easing: OUT }).then(() => s.remove())
    }
  }
  const center = (el: Element) => { const r = el.getBoundingClientRect(), b = root!.getBoundingClientRect(); return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2 } }

  function showAll() {
    full = true
    for (const a of arcs) a.setAttribute('opacity', '1')
    ck?.setAttribute('stroke-dashoffset', '0')
    for (const e of [label, ringEl, bz, titleEl, sub, sheet, rays]) if (e) e.style.opacity = '1'
    if (sheet) sheet.style.transform = 'none'
    for (const s of titleEl?.querySelectorAll<HTMLElement>('span') ?? []) s.style.opacity = '1'
  }

  onMount(() => {
    if (reducedMotion()) { showAll(); return }
    void (async () => {
      void A(label, [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 400 })
      await A(ringEl, [{ transform: 'scale(.4) rotate(-90deg)', opacity: 0 }, { transform: 'scale(1) rotate(0)', opacity: 1 }], { duration: 550, easing: SPRING })
      const ang = [-86, 34, 154]
      for (let i = 0; i < 3; i++) {
        if (stopped) return
        await wait(i ? 260 : 120)
        stepTxt = { n: i + 1, t: steps()[i] }
        void A(cap, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.08)', offset: .6 }, { opacity: 1, transform: 'scale(1)' }], { duration: 320, easing: OUT })
        const a = arcs[i]
        a.setAttribute('opacity', '1')
        await A(a, [{ strokeDasharray: `0.01 ${C}` }, { strokeDasharray: `${SEG} ${C}` }], { duration: 340, easing: OUT })
        if (stopped) return
        const mid = (ang[i] + 55) * Math.PI / 180, c = center(ringEl!)
        wave(c.x + Math.cos(mid) * R, c.y + Math.sin(mid) * R)
        shards(c.x + Math.cos(mid) * R, c.y + Math.sin(mid) * R)
        void feedback('etape')
        void A(a, [{ strokeWidth: 24 }, { strokeWidth: 34 }, { strokeWidth: 24 }], { duration: 300 })
        void A(ringEl, [{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 260 })
        await wait(330)
      }
      if (stopped) return
      void A(cap, [{ opacity: 1 }, { opacity: 0, transform: 'scale(.7)' }], { duration: 200 })
      void A(flash, [{ opacity: .75 }, { opacity: 0 }], { duration: 520, easing: 'ease-out' })
      void feedback('fin')
      void A(root, [{ transform: 'translate(0,0)' }, { transform: 'translate(-5px,3px)' }, { transform: 'translate(5px,-3px)' }, { transform: 'translate(-2px,1px)' }, { transform: 'none' }], { duration: 360, fill: 'none' })
      void A(ringEl, [{ transform: 'scale(1) rotate(0)' }, { transform: 'scale(1.18) rotate(200deg)', offset: .45 }, { transform: 'scale(1) rotate(360deg)' }], { duration: 900, easing: 'cubic-bezier(.65,0,.35,1)' })
      setTimeout(() => void A(ck, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 380, easing: OUT }), 720)
      void A(rays, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 600, easing: OUT })
      rays?.animate([{ rotate: '0deg' }, { rotate: '360deg' }], { duration: 24000, iterations: Infinity })
      const rc = center(ringEl!)
      wave(rc.x, rc.y, '#fff4c2', 7)
      confetti({ x: -10, y: innerHeight }, 90, undefined, undefined, { angle: -Math.PI / 3.1, spread: 0.5, speed: 19 })
      confetti({ x: innerWidth + 10, y: innerHeight }, 90, undefined, undefined, { angle: -Math.PI + Math.PI / 3.1, spread: 0.5, speed: 19 })
      confetti({ x: rc.x, y: rc.y }, 50, undefined, undefined, { angle: -Math.PI / 2, spread: 6.2, speed: 9 })
      await wait(180)
      if (stopped) return
      if (bz) bz.style.opacity = '1'
      void A(bz, [{ transform: 'translateY(260px)' }, { transform: 'translateY(-70px) scale(.88,1.16)', offset: .5 }, { transform: 'translateY(0) scale(1.18,.84)', offset: .78 }, { transform: 'translateY(-8px) scale(.97,1.04)', offset: .9 }, { transform: 'none' }], { duration: 850, easing: 'ease-out' }).then(() => { if (!stopped) bz?.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-6px)' }, { transform: 'translateY(0)' }], { duration: 1400, iterations: Infinity, easing: 'ease-in-out' }) })
      titleEl?.querySelectorAll<HTMLElement>('span').forEach((s, i) => void A(s, [{ opacity: 0, transform: 'translateY(26px) scale(.3) rotate(-12deg)' }, { opacity: 1, transform: 'translateY(-6px) scale(1.15)', offset: .7 }, { opacity: 1, transform: 'none' }], { duration: 460, delay: 250 + i * 32, easing: OUT }))
      void A(sub, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 450, delay: 900 })
      await wait(1500)
      if (stopped) return
      void A(sheet, [{ opacity: 1, transform: 'translateY(320px)' }, { opacity: 1, transform: 'translateY(-10px)', offset: .7 }, { opacity: 1, transform: 'none' }], { duration: 560, easing: OUT })
      void A(zm, [{ transform: 'translate(140px,40px) rotate(25deg)' }, { transform: 'translate(140px,40px) rotate(25deg)', offset: .35 }, { transform: 'translate(-6px,-6px) rotate(-8deg)', offset: .8 }, { transform: 'none' }], { duration: 900, easing: OUT })
      await wait(820)
      if (stopped) return
      void feedback('dragon')
      void A(zm, [{ transform: 'none' }, { transform: 'scale(1.12,.92)' }, { transform: 'scale(.96,1.08) rotate(-3deg)' }, { transform: 'none' }], { duration: 420 })
      await wait(500)
      go?.classList.add('shine')
    })()
    return () => { stopped = true }
  })
</script>

<div class="fete" bind:this={root} role="dialog" aria-modal="true" aria-label={t('filDuJour.accomplie')}>
  <div class="lab" bind:this={label}>{t('filDuJour.sessionDuJour')}</div>
  <div class="rays" bind:this={rays} aria-hidden="true"></div>
  <div class="ringw" bind:this={ringEl} aria-hidden="true">
    <svg viewBox="0 0 240 240">
      <defs><linearGradient id="ffg" x1="0" x2="1"><stop offset="0" stop-color="#ffb347" /><stop offset="1" stop-color="#fff4c2" /></linearGradient></defs>
      <circle cx="120" cy="120" r={R} fill="none" stroke="#ffffff1f" stroke-width="24" />
      {#each [0, 1, 2] as i}
        <circle bind:this={arcs[i]} cx="120" cy="120" r={R} fill="none" stroke="url(#ffg)" stroke-width="24" stroke-linecap="round" stroke-dasharray="{SEG} {C}" opacity="0" transform="rotate({-86 + i * 120} 120 120)" style="filter:drop-shadow(0 0 14px #ffcf5c)" />
      {/each}
      <path bind:this={ck} d="M82 123l26 26 47-55" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset={full ? 0 : 1} />
    </svg>
  </div>
  <div class="cap" bind:this={cap}>{#if stepTxt}<small>{t('feteFin.etape', { n: stepTxt.n })}</small>{stepTxt.t}{/if}</div>
  <img class="bz" bind:this={bz} src={barzaHourra} alt="" width="118" />
  <div class="ttl" bind:this={titleEl} aria-hidden="true">{#each TITRE as ch}<span>{ch === ' ' ? '\u00a0' : ch}</span>{/each}</div>
  <div class="sub" bind:this={sub}>{avecPrenom('feteFin.bravo', 'prenom')}</div>
  <div class="sheet" bind:this={sheet}>
    <img class="zmh" bind:this={zm} src={duel.sprite} alt="" width="104" />
    <div class="k">{t('feteFin.facultatif')} <Leu size={16} /> {t('feteFin.leiAGagner', { n: 15 })}</div>
    <b class="t">{t('filDuJour.defie', { nom: duel.name })}</b>
    <div class="why"><em>{t('feteFin.pourquoiTitre')}</em> {t('feteFin.pourquoi')}</div>
    <button class="go" bind:this={go} onclick={onduel}>{t('filDuJour.relever')}</button>
    <button class="later" onclick={onlater}>{t('feteFin.plusTard')}<small>{t('feteFin.attendra')}</small></button>
  </div>
  <div class="flash" bind:this={flash} aria-hidden="true"></div>
</div>

<style>
  .fete { position: fixed; inset: 0; z-index: 60; overflow: hidden; color: #f6eee4; background: radial-gradient(120% 70% at 50% 28%, #3a1c14 0%, #1d130f 55%, #120c0a 100%); font-family: var(--font-text); }
  .lab { position: absolute; top: calc(30px + env(safe-area-inset-top)); left: 0; right: 0; text-align: center; font-size: 12px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; color: #ffc9c2; opacity: 0; }
  .rays { position: absolute; left: 50%; top: 24vh; width: 640px; height: 640px; margin: -320px 0 0 -320px; border-radius: 50%; opacity: 0; background: repeating-conic-gradient(from 0deg, #ffcf5c33 0deg 7deg, #0000 7deg 22deg); -webkit-mask: radial-gradient(#000 18%, #0000 62%); mask: radial-gradient(#000 18%, #0000 62%); }
  .ringw { position: absolute; left: 50%; top: 11vh; width: 240px; height: 240px; margin-left: -120px; opacity: 0; }
  .ringw svg { width: 100%; height: 100%; overflow: visible; }
  .cap { position: absolute; left: 50%; top: calc(11vh + 80px); width: 180px; margin-left: -90px; text-align: center; font-weight: 800; font-size: 15px; line-height: 1.2; color: #fff4c2; opacity: 0; }
  .cap small { display: block; font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: #ffb27a; margin-bottom: 3px; }
  .bz { position: absolute; left: calc(50% + 66px); top: calc(11vh + 135px); opacity: 0; transform-origin: 50% 100%; }
  .ttl { position: absolute; top: calc(11vh + 260px); left: 0; right: 0; text-align: center; font-size: 31px; font-weight: 800; letter-spacing: -.01em; font-family: var(--font-title); }
  .ttl span { display: inline-block; opacity: 0; }
  .sub { position: absolute; top: calc(11vh + 304px); left: 0; right: 0; padding: 0 24px; text-align: center; font-size: 15px; color: #d9c8b6; opacity: 0; }
  .flash { position: absolute; inset: 0; background: #fff6d8; opacity: 0; pointer-events: none; z-index: 9; }
  .sheet { position: absolute; left: 14px; right: 14px; bottom: calc(16px + env(safe-area-inset-bottom)); border-radius: 24px; background: linear-gradient(#34121d, #240c14); border: 1px solid rgba(214, 52, 86, .55); box-shadow: 0 -10px 40px #0009, 0 5px 0 #0f0508; padding: 18px 18px 12px; opacity: 0; z-index: 6; }
  .zmh { position: absolute; right: 8px; top: -46px; filter: drop-shadow(0 6px 0 rgba(0, 0, 0, .35)); transform-origin: 50% 100%; }
  .k { font-size: 12px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: #ffc2cf; display: flex; align-items: center; gap: 6px; }
  .t { display: block; font-size: 25px; margin: 4px 0 6px; padding-right: 96px; font-family: var(--font-title); }
  .why { font-size: 14px; line-height: 1.4; color: #f3dfe4; }
  .why em { font-style: normal; font-weight: 800; color: #fff; }
  .go { margin-top: 14px; width: 100%; min-height: 52px; border: 0; border-radius: 99px; background: #c4402f; color: #fff; font: inherit; font-weight: 800; font-size: 16px; box-shadow: 0 4px 0 #8f2a1e; cursor: pointer; position: relative; overflow: hidden; }
  .go:active { transform: translateY(3px); box-shadow: none; }
  .go::after { content: ''; position: absolute; top: 0; bottom: 0; width: 60px; left: -80px; background: linear-gradient(90deg, #fff0, #fff6, #fff0); transform: skewX(-20deg); }
  .go:global(.shine)::after { animation: shine 1.1s .2s ease-out; }
  @keyframes shine { to { left: 110%; } }
  .later { margin-top: 6px; width: 100%; min-height: 46px; border: 0; background: none; border-radius: 99px; display: flex; flex-direction: column; align-items: center; justify-content: center; font: inherit; font-weight: 800; font-size: 15px; color: #f6eee4; cursor: pointer; }
  .later small { font-weight: 400; font-size: 12px; color: #cdb4bb; }
  @media (prefers-reduced-motion: reduce) { .rays { display: none; } }
  :global(.reduce-motion) .rays { display: none; }
</style>
