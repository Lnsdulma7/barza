<script lang="ts">
  // Fin d'une conversation : les segments de la barre du haut s'envolent, forment la roue des phrases justes, la roue fait un
  // tour, le chiffre monte, puis Bunica dit au revoir. Un appui n'importe où affiche tout de suite le résultat.
  import { onMount } from 'svelte'
  import type { AllyId } from '../../engine/journey'
  import type { Quality } from '../../engine/conversation'
  import { allySprite } from '../voyage/assets'
  import { confetti, originOf, reducedMotion } from '../fx/confetti'
  import { feedback } from '../sfx'
  import { t } from '../../i18n'
  import { getTargetLang } from '../../engine/langs'
  import { isAbort, OUT, pause, play, SPRING } from './anim'

  /** Les mots de fin sont dans la langue du monde actif (roumain par défaut). */
  const learned = getTargetLang()
  const en = learned === 'en'
  let { ally, marks, rects, instant = false, onquit, onreview, ondone }: {
    ally: AllyId; /** Retour de « Revoir mes erreurs » : le résultat s'affiche tout de suite. */ instant?: boolean; marks: Quality[]; /** Position écran de chaque segment de la barre, juste avant le changement d'écran. */ rects: DOMRect[]
    onquit: () => void; onreview: () => void; ondone: () => void
  } = $props()

  const total = marks.length
  const right = marks.filter((q) => q === 'juste').length
  const wrong = total - right
  const good = right >= Math.ceil(total * 0.6)
  // La roue regroupe les réponses : les justes d'abord, puis celles à revoir.
  const order = [...marks.keys()].filter((i) => marks[i] === 'juste').concat([...marks.keys()].filter((i) => marks[i] !== 'juste'))
  const GREEN = '#3f8f2b'
  const OCHRE = '#f2b13a'
  const R = 88
  const span = 360 / total
  const point = (deg: number) => { const a = ((deg - 90) * Math.PI) / 180; return `${(110 + R * Math.cos(a)).toFixed(2)} ${(110 + R * Math.sin(a)).toFixed(2)}` }
  const petals = order.map((_, k) => ({ d: `M${point(span * k + span / 4)}A${R} ${R} 0 0 1 ${point(span * (k + 1) - span / 4)}`, good: k < right }))

  let count = $state(0)
  let mood = $state<'content' | 'parle'>('content')
  let root: HTMLElement
  let ring: HTMLElement
  let wheel: SVGGElement
  let numEl: HTMLElement
  let nodes: Record<string, HTMLElement | undefined> = {}
  const hold: Animation[] = []
  const ctl = new AbortController()

  const hide = (el: Element | undefined) => { const a = el?.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, fill: 'both' }); if (a) hold.push(a) }
  const keep = (a: Animation | undefined) => { if (a) hold.push(a); return a }

  /** Tout afficher dans l'état final. */
  function skip() {
    ctl.abort()
    for (const a of hold) a.cancel()
    for (const a of [...(wheel?.getAnimations({ subtree: true }) ?? []), ...(root?.getAnimations({ subtree: true }) ?? [])]) a.cancel()
    count = right
    mood = 'content'
    ondone()
  }

  async function run() {
    const petalEls = [...wheel.children] as SVGPathElement[]
    const rest = ['titre', 'sous', 'num', 'duo', 'bye', 'cta'].map((k) => nodes[k])
    rest.forEach(hide)
    // Départ : chaque pétale sur son segment de la barre (même place, même couleur).
    const target = petalEls.map((p) => p.getBoundingClientRect())
    const from = petalEls.map((_, k) => {
      const r = rects[order[k]], b = target[k]
      return { x: r.left + r.width / 2 - (b.left + b.width / 2), y: r.top + r.height / 2 - (b.top + b.height / 2), a: ((-(span * k + span / 2) + 540) % 360) - 180 }
    })
    const at = (k: number, x = from[k].x, y = from[k].y, a = from[k].a, s = 0.56, w = 24) => ({ transform: `translate(${x}px,${y}px) rotate(${a}deg) scale(${s})`, strokeWidth: w })
    petalEls.forEach((p, k) => keep(play(p, [at(k), at(k)], 1)))
    try {
      await pause(350, ctl.signal)
      keep(play(nodes.num, [{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'none' }], 300))
      for (let k = 0; k < total; k++) {
        const side = k < total / 2 ? 1 : -1
        const { x, y, a } = from[k]
        keep(play(petalEls[k], [at(k), { ...at(k, x * 0.45 + side * 95, y * 0.5, a * 0.4 + side * 70, 1.15, 24), offset: 0.5 }, { ...at(k, 0, 0, 0, 1.18, 24), offset: 0.84 }, at(k, 0, 0, 0, 1, 18)], 560, { easing: 'cubic-bezier(.45,.05,.3,1)' }))
        if (k < right) setTimeout(() => { if (!ctl.signal.aborted) { count = k + 1; play(numEl, [{ transform: 'scale(1.22)' }, { transform: 'none' }], 200, { fill: 'none' }) } }, reducedMotion() ? 0 : 470)
        await pause(k < total - 3 ? 105 : 150, ctl.signal)
      }
      await pause(430, ctl.signal)
      keep(play(wheel, [{ transform: 'rotate(0)' }, { transform: 'rotate(-22deg)', offset: 0.16 }, { transform: 'rotate(368deg)', offset: 0.82, easing: 'ease-in-out' }, { transform: 'rotate(360deg)' }], 1250, { easing: 'ease-out', fill: 'none' }))
      petalEls.forEach((p, k) => play(p, [{ strokeWidth: 18 }, { strokeWidth: 26 }, { strokeWidth: 18 }], 360, { delay: 210 + k * 62, fill: 'none' }))
      await pause(1010, ctl.signal)
      count = right
      play(numEl, [{ transform: 'none' }, { transform: 'scale(1.5)' }, { transform: 'scale(.94)' }, { transform: 'none' }], 620, { fill: 'none' })
      void feedback('fin')
      confetti(originOf(ring), 16, [GREEN, '#e9b872', '#f6eee4'])
      keep(play(nodes.titre, [{ opacity: 0, transform: 'translateY(16px) scale(.9)' }, { opacity: 1, transform: 'none' }], 460, { easing: SPRING }))
      keep(play(nodes.sous, [{ opacity: 0 }, { opacity: 1 }], 320, { delay: 240 }))
      // Les boutons arrivent avec le titre : jamais besoin d'attendre la fin de l'animation.
      keep(play(nodes.cta, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], 360, { delay: 300 }))
      await pause(320, ctl.signal)
      keep(play(nodes.duo, [{ opacity: 0, transform: 'translateY(70px)' }, { opacity: 1, transform: 'none' }], 480, { easing: SPRING }))
      await pause(380, ctl.signal)
      mood = 'parle'
      keep(play(nodes.bye, [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'none' }], 420, { easing: SPRING }))
      await pause(420, ctl.signal)
      await pause(1100, ctl.signal)
      mood = 'content'
      // Les réponses à revoir font signe : on relie la couleur jaune au bouton.
      for (const p of petalEls.slice(right)) play(p, [{ transform: 'none' }, { transform: 'scale(1.3)' }, { transform: 'none' }], 460, { fill: 'none' })
      ondone()
    } catch (e) {
      if (!isAbort(e)) throw e
    }
  }

  onMount(() => { if (instant) { skip(); return } void run(); return () => { ctl.abort(); for (const a of hold) a.cancel() } })
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<section class="fin" bind:this={root} onclick={skip}>
  <div class="page">
    <button class="x" aria-label={t('conversation.quitter')} onclick={(e) => { e.stopPropagation(); onquit() }}>
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>
    </button>
    <h1 lang={learned} bind:this={nodes.titre}>{good ? t(en ? 'conversation.fin.titreEn' : 'conversation.fin.titreRo') : t(en ? 'conversation.fin.essaiEn' : 'conversation.fin.essaiRo')}</h1>
    <p class="sub" bind:this={nodes.sous}>{good ? t('conversation.fin.titre') : t('conversation.fin.essai')}</p>

    <div class="ring" bind:this={ring}>
      <svg viewBox="0 0 220 220" aria-hidden="true">
        <g bind:this={wheel} style:transform-origin="110px 110px">
          {#each petals as p}<path d={p.d} stroke={p.good ? GREEN : OCHRE} />{/each}
        </g>
      </svg>
      <div class="num" bind:this={nodes.num} role="img" aria-label={`${right} ${t('conversation.fin.justes')} ${t('conversation.fin.sur', { total })}`}>
        <strong bind:this={numEl}>{count}</strong>
        <span>{t('conversation.fin.justes')}<br />{t('conversation.fin.sur', { total })}</span>
      </div>
    </div>

    <div class="duo" bind:this={nodes.duo}>
      <img src={allySprite(ally, mood)} alt="" width="156" height="175" />
      <div class="bub" bind:this={nodes.bye}><p lang={learned}>{t(en ? 'conversation.fin.adieuEn' : 'conversation.fin.adieuRo')}</p><small>{t('conversation.fin.adieu')}</small></div>
    </div>

    <div class="foot" bind:this={nodes.cta}>
      {#if wrong > 0}
        <button class="btn block" onclick={(e) => { e.stopPropagation(); onreview() }}>{t('conversation.fin.revoir', { n: wrong })}</button>
        <button class="btn secondary block" onclick={(e) => { e.stopPropagation(); onquit() }}>{t('conversation.fin.terminer')}</button>
      {:else}
        <button class="btn block" onclick={(e) => { e.stopPropagation(); onquit() }}>{t('conversation.fin.terminer')}</button>
      {/if}
    </div>
  </div>
</section>

<style>
  .fin { position: fixed; inset: 0; z-index: 40; background: var(--bg); overflow-y: auto; }
  .page { max-width: 560px; min-height: 100%; margin: 0 auto; padding: calc(16px + env(safe-area-inset-top)) 16px max(24px, calc(14px + env(safe-area-inset-bottom))); display: flex; flex-direction: column; align-items: center; text-align: center; }
  .x { align-self: flex-start; width: 44px; height: 44px; margin: 0 0 20px -9px; display: grid; place-items: center; background: none; border: 0; padding: 0; cursor: pointer; }
  h1 { margin: 12px 0 0; font-size: 27px; line-height: 1.2; }
  .sub { margin: 6px 0 0; font-size: 15px; color: var(--text-2); font-weight: 500; }
  .ring { position: relative; width: 220px; height: 220px; margin: 28px 0 22px; flex: none; }
  .ring svg { position: absolute; inset: 0; overflow: visible; }
  .ring path { fill: none; stroke-width: 18; stroke-linecap: round; transform-box: fill-box; transform-origin: center; }
  .num { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .num strong { font-family: var(--font-title); font-size: 78px; line-height: 1; font-weight: 800; color: var(--juste); font-variant-numeric: tabular-nums; }
  .num span { font-size: 15px; font-weight: 600; color: var(--text-2); line-height: 1.25; }
  .duo { display: flex; align-items: flex-start; gap: 6px; text-align: left; }
  .duo img { width: 156px; height: auto; }
  .bub { margin-top: 10px; background: var(--surface); border: 1px solid var(--card-line, var(--surface-2)); border-radius: 18px; padding: 14px 16px; transform-origin: left 60%; }
  .bub p { margin: 0; font-size: 20px; font-weight: 700; line-height: 1.35; }
  .bub small { display: block; margin-top: 6px; font-size: 15px; color: var(--text-2); font-weight: 500; }
  .foot { width: 100%; margin-top: auto; padding-top: 18px; display: flex; flex-direction: column; gap: 10px; }
</style>
