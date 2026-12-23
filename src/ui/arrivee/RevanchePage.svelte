<script lang="ts">
  // V2 « Le duel du soir » (VALIDÉE par Léo le 2026-12-17) : Barza, épée au bec, face au verbe dans une arène au clair de
  // lune. On rejoue les essais : trois coups parés, deux qui portent. La barre de résistance se vide, le verbe se brise.
  import { t } from '../../i18n'
  import { onMount, onDestroy } from 'svelte'
  import type { ArriveePage } from '../../engine/arrivee'
  import { TENSE_BY_ID, type TenseId } from '../../engine/conj'
  import { cigogneUrl } from '../cigogne-url'
  const encourage = cigogneUrl('encourage')
  const hourra = cigogneUrl('hourra')
  import epee from '../../assets/objets/epee.svg?url'
  import bouclier from '../../assets/objets/bouclier.svg?url'
  import arene from '../../assets/arrivee/arene.svg'
  import { Confetti, Timeline } from './anim'
  import type { ArriveeAudio } from './audio'

  let { page, inf, forme, rm, audio, titleId, onaction, onlater }: {
    page: Extract<ArriveePage, { kind: 'revanche' }>; inf: string; forme: string; rm: boolean; audio: ArriveeAudio; titleId: string
    onaction: () => void; onlater: () => void
  } = $props()

  const tenseLabel = TENSE_BY_ID[page.tense as TenseId]?.label ?? ''
  // Les essais réels (5 derniers) : on complète à gauche si l'historique est plus court.
  const essais = page.essais
  const nHits = Math.max(1, essais.filter((x) => x).length)
  let lunge = $state(0) // 0 repos, 1 en avant
  let hit = $state(0)   // nombre de coups qui ont porté
  let parry = $state(false)
  let ticks = $state(rm ? 9 : 0)
  let won = $state(rm)
  let jump = $state(false)
  let slash = $state(false)
  let shake = $state(false)
  let show = $state(rm ? 9 : 0)
  let cv = $state<HTMLCanvasElement>()
  const tl = new Timeline()
  let fx: Confetti | undefined
  const bars = 5
  const hpLeft = $derived(rm ? 0 : Math.max(0, bars - Math.round((hit * bars) / nHits)))

  onMount(() => {
    if (rm) return
    if (cv) fx = new Confetti(cv, rm)
    const A = audio
    ticks = 0
    for (let i = 0; i < 8; i++) { A.kick(i * 0.18, 0.22, 80); if (i % 2) A.snare(i * 0.18, 0.06) }
    const first = 500, gap = 480
    essais.forEach((ok, i) => {
      const at = first + i * gap + (i >= essais.length - nHits ? 120 : 0)
      tl.at(at, () => {
        lunge = 1; ticks = i + 1
        tl.at(360, () => (lunge = 0))
        tl.at(150, () => {
          if (!ok) { parry = true; A.clank(0, 0.12); A.vibe(25); tl.at(260, () => (parry = false)); fx?.burst(window.innerWidth * 0.75, window.innerHeight * 0.32, 10, ['#ffffff', '#c8c4d4'], 'p', 2.2, 0.1) }
          else {
            hit++; slash = true; shake = true; A.whoosh(0, 0.18, 0.3, 800, 5000); A.kick(0, 0.45, 70); A.vibe([50, 20, 50])
            tl.at(260, () => (slash = false)); tl.at(240, () => (shake = false))
            fx?.burst(window.innerWidth * 0.72, window.innerHeight * 0.33, 24, ['#ff9c90', '#ef5b4d', '#ffffff'], 'p', 2.4, 0.1)
          }
        })
      })
    })
    const end = first + essais.length * gap + 400
    tl.at(end, () => {
      won = true; jump = true
      A.noise(0, 0.5, 0.3, 'highpass', 1200)
      for (const [i, m] of [96, 99, 103].entries()) A.bell(m, i * 0.04, 0.07, 2.76, 0.4)
      fx?.burst(window.innerWidth * 0.7, window.innerHeight * 0.32, 70, ['#ff9c90', '#ef5b4d', '#d2b8ff', '#ffffff'], 'p', 3, 0.12)
      tl.at(420, () => (jump = false))
    })
    tl.at(end + 200, () => {
      for (const [i, m] of [64, 67, 71, 76].entries()) A.brass(m, i * 0.1, 0.35, 0.07)
      A.brass(76, 0.42, 1.3, 0.07); A.brass(71, 0.42, 1.3, 0.05); A.brass(67, 0.42, 1.3, 0.05)
      A.crash(0.42, 0.18); A.kick(0.42, 0.5, 70); A.vibe([60, 40, 140])
      tl.at(420, () => fx?.burst(window.innerWidth / 2, window.innerHeight * 0.4, 90, ['#b48ce6', '#d2b8ff', '#ffd23f', '#ffffff', '#a6e59b']))
      show = 1
    })
    tl.at(end + 800, () => (show = 9))
  })
  onDestroy(() => { tl.dispose(); fx?.dispose() })
</script>

<section class="ar-pg v2">
  <div class="ar-stage" aria-hidden="true">
    <img class="bg" src={arene} alt="" />
    <svg class="lan" viewBox="0 0 120 128" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {#each [20, 100] as x}
        <g transform="translate({x} 70)"><g class="torch" class:still={rm}>
          <polygon points="0,-18 -6,0 0,3" fill="#e8933a"/><polygon points="0,-18 6,0 0,3" fill="#c4402f"/>
          <polygon points="0,-11 -3.5,0 0,2" fill="#ffd23f"/><polygon points="0,-11 3.5,0 0,2" fill="#f0b42a"/>
          <polygon points="0,-6 -1.5,0 0,1" fill="#fff4c2"/><polygon points="0,-6 1.5,0 0,1" fill="#f3e0a0"/>
        </g></g>
      {/each}
    </svg>
    <div class="bird" class:lunge class:jump>
      <img class="ar-px" src={won ? hourra : encourage} width={won ? 123 : 96} alt="" />
      <img class="ar-px sw" src={epee} width="56" alt="" />
    </div>
    <div class="foe" class:shake>
      <p class="res">{t('revanchePage.resistance')}</p>
      <div class="hp">{#each Array(bars) as _, i (i)}<span class:gone={i >= hpLeft}></span>{/each}</div>
      <div class="wc" class:won>
        <b class="wd" lang="ro">{inf}</b>
        <span class="wf" lang="ro">{won ? `${forme} ✓` : `${forme} ?`}</span>
      </div>
      <img class="ar-px sh" class:on={parry} src={bouclier} width="44" alt="" />
    </div>
    <i class="slash" class:go={slash}></i>
    <div class="ticks">
      {#each essais as ok, i (i)}<span class:ok class:on={ticks > i} class:ko={!ok}>{ok ? '✓' : '✕'}</span>{/each}
    </div>
    <canvas class="ar-cv" bind:this={cv}></canvas>
  </div>
  <div class="ar-sheet">
    <p class="ar-ov ar-in on-v" class:on={show >= 1}>{t('revanchePage.kicker', { temps: tenseLabel })}</p>
    <h2 class="ar-tt ar-in" class:on={show >= 1} id={titleId} tabindex="-1">{t('revanchePage.titre1')}<br />{t('revanchePage.titre2')}</h2>
    <p class="ar-sb ar-in" class:on={show >= 1}>{t('revanchePage.sous')}</p>
    <div class="ar-actions ar-in" class:on={show >= 9}>
      <button class="btn block" onclick={onaction}>{t('revanchePage.fiche')}</button>
      <button class="ar-later" onclick={onlater}>{t('revanchePage.plusTard')}</button>
    </div>
  </div>
</section>

<style>
  .v2 { background: #120b22; }
  .bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center bottom; }
  .lan { position: absolute; inset: 0; width: 100%; height: 100%; }
  .torch { transform-box: fill-box; transform-origin: 50% 100%; animation: torch .6s ease-in-out infinite alternate; }
  .torch.still { animation: none; }
  @keyframes torch { from { transform: skewX(-4deg) scaleY(.9); } to { transform: skewX(4deg) scaleY(1.1); } }
  .bird { position: absolute; left: 7%; bottom: 23%; z-index: 3; transition: transform .35s cubic-bezier(.3, 1.2, .5, 1); }
  .bird img { display: block; }
  .bird .sw { position: absolute; left: 70px; top: 14px; transform: rotate(30deg); }
  .bird.lunge { transform: translateX(110px); }
  .bird.jump { animation: jump .42s ease-out; }
  @keyframes jump { 50% { transform: translateY(-26px); } }
  .foe { position: absolute; right: 6%; bottom: 23%; width: 150px; z-index: 3; animation: bob 1.6s ease-in-out 4; }
  @keyframes bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
  .foe.shake { animation: shake .24s; }
  @keyframes shake { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(14px); } }
  .res { font-size: 12px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; color: #d2b8ff; margin: 0 0 4px; }
  .hp { display: flex; gap: 3px; padding: 3px; background: #120b1e; border-radius: 6px; box-shadow: 0 0 0 2px #6d4aa6; }
  .hp span { flex: 1; height: 10px; border-radius: 2px; background: #ef5b4d; box-shadow: inset 0 -3px 0 #a8221a; transition: background .2s; }
  .hp span.gone { background: var(--surface-2); box-shadow: none; }
  .wc { margin-top: 10px; background: var(--faux-bg); border-radius: 16px; padding: 14px 10px; text-align: center; box-shadow: 0 0 0 3px rgba(239, 91, 77, .5), 0 18px 30px -12px #000; transition: background .3s, box-shadow .3s; }
  .wc.won { background: var(--juste-bg); box-shadow: 0 0 0 3px var(--juste-btn), 0 0 30px rgba(108, 192, 92, .5); animation: crack .5s cubic-bezier(.2, 1.5, .4, 1); }
  @keyframes crack { 0% { transform: scale(.6) rotate(-6deg); } 60% { transform: scale(1.12); } 100% { transform: none; } }
  .wd { display: block; font-size: 30px; font-weight: 800; line-height: 1; color: var(--faux-tx); }
  .wf { display: block; font-size: 14px; font-weight: 700; margin-top: 4px; color: var(--faux-tx); opacity: .8; }
  .wc.won .wd, .wc.won .wf { color: var(--juste-tx); opacity: 1; }
  .sh { position: absolute; left: -26px; top: 50px; opacity: 0; transform: scale(.6); transition: opacity .15s, transform .2s; }
  .sh.on { opacity: 1; transform: scale(1.1); }
  .slash { position: absolute; right: 8%; bottom: 40%; width: 200px; height: 6px; border-radius: 3px; background: #fff; box-shadow: 0 0 18px 4px #d2b8ff; opacity: 0; transform: rotate(-30deg); z-index: 6; }
  .slash.go { animation: slash .26s; }
  @keyframes slash { 0% { opacity: 0; transform: rotate(-30deg) scaleX(.1); } 40% { opacity: 1; transform: rotate(-30deg) scaleX(1); } 100% { opacity: 0; transform: rotate(-30deg) scaleX(1.1); } }
  .ticks { position: absolute; left: 0; right: 0; bottom: 14px; display: flex; gap: 6px; justify-content: center; z-index: 5; }
  .ticks span { width: 32px; height: 32px; border-radius: 9px; display: grid; place-items: center; font-weight: 800; font-size: 14px; opacity: .25; transition: opacity .2s; }
  .ticks span.on { opacity: 1; animation: pop .25s; }
  .ticks span.ko { background: var(--surface-2); color: var(--text-2); }
  .ticks span.ok { background: var(--juste-bg); color: var(--juste-tx); }
  @keyframes pop { 0% { transform: scale(1.4); } 100% { transform: none; } }
  @media (prefers-reduced-motion: reduce) { .foe, .foe.shake, .bird.jump, .wc.won, .slash.go { animation: none; } .bird, .sh { transition: none; } }
</style>
