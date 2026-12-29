<script lang="ts">
  // S1 « La flamme vive » (VALIDÉE par Léo le 2026-12-17) : la flamme en origami grandit avec le palier, le chiffre compte
  // les jours, la semaine s'allume (gel compris), puis les jours au total et le record. Jamais de reproche.
  import { t } from '../../i18n'
  import { onMount, onDestroy } from 'svelte'
  import { serieMessage } from '../../engine/celebration'
  import { BRAISES, FLAMME, PASTILLE_FAIT, PASTILLE_GEL } from '../celebration/flamme'
  import '../origami/flamme.css'
  import type { ArriveePage } from '../../engine/arrivee'
  import { Confetti, Timeline } from './anim'
  import type { ArriveeAudio } from './audio'
  import { getTargetLang, quoted } from '../../engine/langs'

  let { page, rm, audio, titleId, onaction, onlater }: {
    page: Extract<ArriveePage, { kind: 'serie' }>; rm: boolean; audio: ArriveeAudio; titleId: string; onaction: () => void; onlater: () => void
  } = $props()

  const n = page.streak
  const msg = serieMessage(n)
  const big = page.palier >= 60 ? 1 : page.palier >= 30 ? 0.96 : page.palier >= 14 ? 0.88 : 0.8
  // Braises de papier : départ (px depuis le centre), retard (s), dérive (px). Plus le palier est haut, plus il y en a.
  const braises = [[-40, 1.2, -18], [30, 1.6, 22], [8, 2.1, -6], [-18, 0.5, 12], [48, 0.9, 10], [-52, 1.9, -12], [18, 0.3, 26], [-6, 1.4, -24]]
    .slice(0, page.palier >= 30 ? 8 : page.palier >= 14 ? 6 : 4)
  const gels = page.week.filter((d) => d.statut === 'gel').length
  let num = $state(rm ? n : 0)
  let lit = $state(rm ? 9 : 0)
  let show = $state(rm ? 9 : 0)
  const tl = new Timeline()
  let fx: Confetti | undefined

  onMount(() => {
    if (rm) return
    const A = audio
    A.crackle(0, 4.5, 14, 0.05)
    A.noise(0, 4.5, 0.05, 'lowpass', 400)
    const t0 = 400, dur = 1700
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
  let cfCv = $state<HTMLCanvasElement>()
  $effect(() => { if (cfCv && !fx) fx = new Confetti(cfCv, rm) })
  onDestroy(() => { tl.dispose(); fx?.dispose() })
</script>

<section class="ar-pg s1">
  <div class="ar-stage">
    <p class="ar-ov ov">{t('seriePage.kicker')}</p>
    <div class="halo" style="opacity:{rm ? 1 : 0.3 + 0.7 * Math.min(1, num / n)}"></div>
    <div class="foyer" aria-hidden="true">
      <div class="feu" style="--ech:{big}">
        <div class="flamme-vive">{@html FLAMME}</div>
        {#if !rm}{#each braises as [x, d, dx], i (i)}<i class="etincelle" style="--x0:{x}px; --d:{d}s; --x:{dx}px">{@html BRAISES[i % 2]}</i>{/each}{/if}
      </div>
    </div>
    <canvas class="ar-cv" bind:this={cfCv} aria-hidden="true"></canvas>
  </div>
  <div class="low">
    <div class="num" class:pop={num === n && !rm}>{num}</div>
    <h2 class="lab" id={titleId} tabindex="-1">{t('seriePage.jours')}</h2>
    <p class="ar-ro ar-in" class:on={show >= 1} lang={getTargetLang()}>{quoted(msg.ro)}</p>
    <div class="week ar-in" class:on={show >= 2} role="list" aria-label={t('seriePage.semaineAria')}>
      {#each page.week as d, i (d.key)}
        <div class="d" role="listitem">
          <span class="c" class:plein={lit > i && d.statut !== 'vide'} class:auj={d.aujourdhui}>
            {#if lit > i && d.statut === 'fait'}{@html PASTILLE_FAIT}{:else if lit > i && d.statut === 'gel'}<span class="gp" role="img" aria-label={t('seriePage.gelAlt')}>{@html PASTILLE_GEL}</span>{/if}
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
  .s1 { background: radial-gradient(110% 60% at 50% 40%, color-mix(in srgb, #ff8c1a 26%, var(--bg)) 0%, var(--bg) 72%); }
  .ov { position: absolute; top: calc(48px + env(safe-area-inset-top)); left: 0; right: 0; text-align: center; z-index: 3; }
  .halo { position: absolute; left: 6%; right: 6%; top: 12%; bottom: 0; background: radial-gradient(closest-side, rgba(255, 140, 26, .3), transparent); }
  /* La flamme reste sous le titre et grandit depuis ses bûches. */
  .foyer { position: absolute; left: 0; right: 0; top: calc(80px + env(safe-area-inset-top)); bottom: 8px; display: flex; justify-content: center; align-items: flex-end; }
  .feu { position: relative; height: 100%; max-height: 340px; aspect-ratio: 100 / 112; max-width: 86%; display: flex; align-items: flex-end; transform: scale(var(--ech)); transform-origin: 50% 100%; animation: grandir 1.7s .4s cubic-bezier(.3, 1.3, .5, 1) backwards; }
  .flamme-vive { width: 100%; }
  .etincelle { position: absolute; left: calc(50% + var(--x0)); bottom: 30%; width: 12px; height: 12px; opacity: 0; animation: etincelle 1.8s var(--d) linear infinite; }
  .etincelle :global(svg) { display: block; width: 100%; height: 100%; }
  @keyframes grandir { from { transform: scale(.3); } }
  @keyframes etincelle { 0% { transform: translate(0, 0) rotate(0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translate(var(--x), -170px) rotate(220deg); opacity: 0; } }
  .low { flex: none; padding: 6px 18px calc(16px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; align-items: center; text-align: center; position: relative; z-index: 4; }
  .num { font-size: 84px; font-weight: 800; line-height: .95; color: var(--flamme); letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
  .num.pop { animation: pop .5s cubic-bezier(.2, 1.4, .4, 1); }
  @keyframes pop { 0% { transform: scale(1.3); } 100% { transform: none; } }
  .lab { font-size: 14px; font-weight: 800; letter-spacing: .18em; text-transform: uppercase; margin: 6px 0 4px; color: var(--text); }
  .lab:focus { outline: none; }
  .week { display: flex; justify-content: space-between; width: 100%; max-width: 360px; background: var(--surface); border-radius: 18px; padding: 10px 12px; margin-top: 12px; box-shadow: 0 14px 28px -16px rgba(0, 0, 0, .55); }
  .d { text-align: center; width: 36px; }
  .d b { display: block; font-size: 12px; font-weight: 800; color: var(--text-2); margin-top: 3px; }
  .c { display: block; width: 36px; height: 36px; border-radius: 50%; background: var(--surface-2); }
  .c.plein { background: none; }
  .c.auj { box-shadow: 0 0 0 3px var(--flamme); }
  .c :global(svg) { display: block; width: 36px; height: 36px; }
  .gp { display: block; }
  .stats { font-size: 14px; color: var(--text-2); margin: 10px 0 0; font-weight: 600; }
  .stats b { color: var(--text); }
  .g { color: color-mix(in srgb, #3d9fd0 62%, var(--text)); margin-left: 4px; }
  @media (prefers-reduced-motion: reduce) { .num.pop, .feu, .etincelle { animation: none; } }
  :global(.reduce-motion) .feu, :global(.reduce-motion) .etincelle { animation: none; }
</style>
