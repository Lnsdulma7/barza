<script lang="ts">
  // C1 « L'altitude » (VALIDÉE par Léo le 2026-12-17) : Barza s'envole au-dessus de Chișinău, le ciel fonce, l'altimètre monte
  // avec le compteur de mots appris, un anneau doré à traverser, une mer de nuages dorés sous les étoiles.
  // Variante « thème maîtrisé » : même vol, le compteur est le pourcentage du thème.
  import { t } from '../../i18n'
  import type { MessageKey } from '../../i18n'
  import { onMount, onDestroy } from 'svelte'
  import { CAPS_MOTS, type ArriveePage } from '../../engine/arrivee'
  import { cigogneUrl } from '../cigogne-url'
  const hourra = cigogneUrl('hourra')
  const contente = cigogneUrl('contente')
  import world from '../../assets/arrivee/altitude.svg'
  import front from '../../assets/arrivee/nuages-avant.svg'
  import { Confetti, Timeline } from './anim'
  import type { ArriveeAudio } from './audio'
  import { getTargetLang, quoted } from '../../engine/langs'
  import { nombreDeMots, phrase } from '../../engine/phrases-langue'

  let { page, rm, audio, titleId, onaction, onlater }: {
    page: Extract<ArriveePage, { kind: 'cap' }>; rm: boolean; audio: ArriveeAudio; titleId: string; onaction: () => void; onlater: () => void
  } = $props()

  const RO: Record<number, MessageKey> = {
    25: 'capPage.c25', 50: 'capPage.c50', 100: 'capPage.c100', 250: 'capPage.c250', 500: 'capPage.c500', 1000: 'capPage.c1000',
  }
  const theme = page.theme
  const target = theme ? Math.round(theme.pct * 100) : page.cap
  const marks = theme ? [0, 25, 50, 80, 100] : [0, ...CAPS_MOTS.filter((c) => c <= page.cap)]
  const next = CAPS_MOTS.find((c) => c > page.cap)
  const ro = theme ? phrase('themeMaitrise') : nombreDeMots(page.cap) ?? (RO[page.cap] ? t(RO[page.cap]) : t('capPage.autre', { n: page.cap }))
  let e = $state(rm ? 1 : 0)
  let count = $state(rm ? target : 0)
  let show = $state(rm ? 9 : 0)
  let flap = $state(false)
  let ring = $state(false)
  let stageW = $state(360)
  let stageH = $state(400)
  let cv = $state<HTMLCanvasElement>()
  const tl = new Timeline()
  let fx: Confetti | undefined
  const worldH = $derived((stageW * 520) / 120)
  const frontH = $derived((stageW * 700) / 120)
  // Départ : sol en bas de l'image ; arrivée : étoiles et mer de nuages.
  const wy = $derived(Math.round(-(worldH - stageH) * (1 - e)))
  const fy = $derived(Math.round(-frontH * 0.638 + frontH * 0.686 * e))
  const sway = $derived(rm ? 0 : Math.round(Math.sin(e * 9) * 10))

  onMount(() => {
    if (rm) return
    if (cv) fx = new Confetti(cv, rm)
    const A = audio
    const D = 3200
    A.whoosh(0, 3.4, 0.18, 180, 2600)
    A.noise(0.2, 3, 0.06, 'lowpass', 300, 1, 1200)
    let last = -1, fr = 0, acc = 0
    tl.loop((dt, t) => {
      const k = Math.min(1, (t * 1000) / D)
      e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2
      count = Math.round(target * e)
      acc += dt
      if (k < 1 && acc > 0.12) { acc = 0; fr ^= 1; flap = !!fr; if (fr) A.noise(0, 0.06, 0.04, 'lowpass', 600) }
      const mi = marks.findIndex((m, i) => i > last && count >= m)
      if (mi > last && mi > 0) { last = mi; A.tambal(67 + mi * 4, 0, 0.3); A.vibe(15) }
      if (k >= 1) { flap = true; return false }
    })
    tl.at(D - 150, () => {
      ring = true
      for (const [i, m] of [67, 72, 76].entries()) A.brass(m, i * 0.12, 0.25, 0.08)
      A.brass(79, 0.36, 1.3, 0.08); A.brass(72, 0.36, 1.3, 0.06); A.brass(76, 0.36, 1.3, 0.06)
      A.crash(0.36, 0.2); A.kick(0.36, 0.5, 70)
      A.vibe([40, 30, 40, 30, 160])
      tl.at(360, () => { fx?.burst(window.innerWidth / 2, window.innerHeight * 0.32, 90, ['#ffd23f', '#fff4c2', '#ffffff', '#e9b872'], 's', 3.4, 0.03); fx?.burst(window.innerWidth / 2, window.innerHeight * 0.3, 60) })
      tl.at(700, () => (ring = false))
    })
    tl.at(D + 300, () => (show = 1))
    tl.at(D + 900, () => (show = 9))
  })
  onDestroy(() => { tl.dispose(); fx?.dispose() })
</script>

<section class="ar-pg c1">
  <div class="ar-stage" bind:clientWidth={stageW} bind:clientHeight={stageH}>
    <img class="w" src={world} alt="" style="width:100%;height:{worldH}px;transform:translateY({wy}px)" />
    <img class="f" src={front} alt="" style="width:100%;height:{frontH}px;transform:translateY({fy}px)" />
    <div class="bird" style="transform:translate({sway}px,{rm ? 0 : Math.round(Math.sin(e * 13) * 6)}px)" aria-hidden="true">
      <img class="ar-px" src={flap || rm ? hourra : contente} width={flap || rm ? 164 : 128} alt="" />
    </div>
    <div class="ring" class:go={ring} aria-hidden="true"></div>
    <div class="count">
      <div class="n">{count}{theme ? ' %' : ''}</div>
      <div class="u">{theme ? t('capPage.maitrises') : t('capPage.motsAppris')}</div>
    </div>
    <div class="alt" aria-hidden="true">
      <i class="track"></i>
      {#each marks as m, i (m)}<span class="mk" style="bottom:{(i / (marks.length - 1)) * 100}%">{m}<i class:big={m === marks[marks.length - 1]}></i></span>{/each}
      <i class="dia" style="bottom:{e * 100}%"></i>
    </div>
    <canvas class="ar-cv" bind:this={cv} aria-hidden="true"></canvas>
  </div>
  <div class="ar-sheet sh">
    <p class="ar-ov ar-in" class:on={show >= 1}>{theme ? t('capPage.themeMaitrise') : t('capPage.capFranchi')}</p>
    <h2 class="ar-tt ar-in" class:on={show >= 1} id={titleId} tabindex="-1">{theme ? theme.label : t('capPage.altitude')}</h2>
    <p class="ar-ro ar-in" class:on={show >= 1} lang={getTargetLang()}>{quoted(ro)}</p>
    <div class="st ar-in" class:on={show >= 9}>
      {#if theme}
        <div class="ar-stat"><b>{page.maitrises}</b><span>{t('capPage.maitrisesTotal')}</span></div>
      {:else}
        <div class="ar-stat"><b>{page.maitrises}</b><span>{t('capPage.dejaMaitrises')}</span></div>
        {#if next}<div class="ar-stat"><b>{next}</b><span>{t('capPage.prochainCap')}</span></div>{/if}
      {/if}
    </div>
    <div class="ar-actions ar-in" class:on={show >= 9}>
      <button class="btn block" onclick={onaction}>{t('capPage.voirMots')}</button>
      <button class="ar-later" onclick={onlater}>{t('capPage.plusTard')}</button>
    </div>
  </div>
</section>

<style>
  .c1 { background: #0b0f2a; }
  .w, .f { position: absolute; left: 0; top: 0; max-width: none; }
  .f { opacity: .92; z-index: 3; }
  .bird { position: absolute; left: 50%; top: 46%; width: 164px; margin-left: -82px; z-index: 4; display: flex; justify-content: center; }
  .bird img { display: block; }
  .ring { position: absolute; left: 50%; top: 40%; width: 200px; height: 70px; margin-left: -100px; border-radius: 50%; box-shadow: 0 0 0 5px #ffd23f, 0 0 24px 6px rgba(255, 210, 63, .55); opacity: 0; z-index: 3; }
  .ring.go { animation: ring .9s ease-out; }
  @keyframes ring { 0% { opacity: 0; transform: scale(.4); } 40% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(1.9); } }
  .count { position: absolute; left: 0; right: 0; top: calc(44px + env(safe-area-inset-top)); text-align: center; z-index: 5; }
  .n { font-size: 76px; font-weight: 800; line-height: .95; color: #fff; text-shadow: 0 4px 0 #1d3f70, 0 0 24px rgba(0, 0, 0, .4); }
  .u { font-size: 13px; font-weight: 800; letter-spacing: .18em; text-transform: uppercase; color: #fff; text-shadow: 0 1px 3px rgba(0, 0, 0, .55); }
  .alt { position: absolute; right: 14px; top: 130px; bottom: 24px; width: 52px; z-index: 5; }
  .track { position: absolute; right: 22px; top: 0; bottom: 0; width: 4px; border-radius: 2px; background: rgba(255, 255, 255, .4); }
  .mk { position: absolute; right: 18px; transform: translateY(50%); display: flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 800; color: #fff; text-shadow: 0 1px 2px rgba(0, 0, 0, .7); }
  .mk i { width: 10px; height: 3px; background: #fff; border-radius: 2px; }
  .mk i.big { width: 16px; }
  .dia { position: absolute; right: 15px; width: 18px; height: 18px; transform: translateY(50%) rotate(45deg); background: #ffd23f; box-shadow: 0 0 0 3px #7a2c08, 0 0 12px #ffd23f; }
  .sh { background: color-mix(in srgb, var(--bg) 93%, transparent); backdrop-filter: blur(4px); }
  .st { display: flex; gap: 8px; margin-top: 12px; }
  .ar-tt { font-size: 26px; }
  @media (prefers-reduced-motion: reduce) { .ring.go { animation: none; } }
</style>
