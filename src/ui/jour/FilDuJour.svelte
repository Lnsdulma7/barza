<script lang="ts">
  // Fil du jour (accueil repensé, maquettes A0v2-A1 et A2 du lot 17) : le chemin du jour se lit de haut en bas,
  // l'étape en cours devient le bouton principal. Remplace le Chemin horizontal + le bouton « Vocabulaire ».
  import { CHEMIN_APPRENDRE, type CheminState, type CheminStep } from '../../engine/jour'
    import { tick } from 'svelte'
  import { feedback } from '../sfx'
  import { reducedMotion } from '../fx/confetti'
  import Leu from '../lei/Leu.svelte'
  import Lettres from '../accueil/Lettres.svelte'
  import { t } from '../../i18n'
  
  type Cta = { t: string; s: string; go: () => void }
  let { state: cs, step, jour, apprendre, quiz, duel, fete, hold = false }: {
    state: CheminState; step: CheminStep
    /** Menu de fête (v0.36, C2) : les 3 étapes prennent les couleurs et les mots de la fête. `t`/`s`/`short` : textes des 3 étapes. */
    fete?: { icone: string; vars: string; k: string[]; t: (string | undefined)[]; s: (string | undefined)[]; short: (string | undefined)[] }
    jour: Cta; apprendre: () => void; quiz: () => void
    /** Vrai tant que la fête de fin est à l'écran : la carte de session reste, le duel attend. */
    hold?: boolean
    /** Mini duel du jour : remplace la carte de session quand les 3 étapes sont faites (VALIDÉ le 2026-12-20). */
    duel?: { name: string; sprite: string; state: 'dispo' | 'perdu' | 'gagne'; go: () => void }
  } = $props()
  let filEl = $state<HTMLElement>()
  let swap = $state<HTMLElement>()
  let sessEl = $state<HTMLElement>()
  let dcEl = $state<HTMLElement>()
  let phase = $state<'sess' | 'duel'>(hold ? 'sess' : 'duel')
  let moving = $state(false)
  $effect(() => { if (!hold && !moving) phase = 'duel' })
  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
  const OUT = 'cubic-bezier(.2,.8,.2,1)'
  const rel = (el: Element) => { const r = el.getBoundingClientRect(), b = filEl!.getBoundingClientRect(); return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height, cx: r.left - b.left + r.width / 2, cy: r.top - b.top + r.height / 2 } }
  /** Transition H2 (« La jauge s'enroule », VALIDÉE le 2026-12-20, un peu accélérée) : les 3 traits de la jauge s'enroulent en cercle, filent dans le
   *  petit cercle à 3 crans de la carte du boss, qui s'ouvre autour. Appelée quand on quitte la fête avec « Plus tard ». */
  export async function playH2() {
    if (reducedMotion() || !filEl || !swap || !sessEl || !duel) { phase = 'duel'; return }
    moving = true
    await tick()
    const dc = dcEl
    const spans = [...sessEl.querySelectorAll<HTMLElement>('.gauge > span')]
    if (!dc || spans.length < 3) { moving = false; phase = 'duel'; return }
    dc.style.opacity = '0'
    const h0 = sessEl.offsetHeight
    swap.style.height = h0 + 'px'
    const NS = 'http://www.w3.org/2000/svg'
    const ov = document.createElementNS(NS, 'svg')
    Object.assign(ov.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible', zIndex: '7', pointerEvents: 'none' })
    ov.innerHTML = '<defs><linearGradient id="h2g" x1="0" x2="1"><stop offset="0" stop-color="#ffb347"/><stop offset=".6" stop-color="#ffd66b"/><stop offset="1" stop-color="#fff4c2"/></linearGradient></defs>' + [0, 1, 2].map(() => '<path fill="none" stroke="url(#h2g)" stroke-linecap="round" style="filter:drop-shadow(0 0 5px #ffcf5c)"/>').join('')
    filEl.append(ov)
    const P = [...ov.querySelectorAll('path')]
    const rs = spans.map(rel)
    const N = 28, SPAN = 108 * Math.PI / 180
    const lineP = (k: number) => [...Array(N)].map((_, j) => [rs[k].x + 4.5 + (rs[k].w - 9) * j / (N - 1), rs[k].cy])
    const arcP = (k: number, cx: number, cy: number, R: number, rot: number) => [...Array(N)].map((_, j) => { const a = (-90 + k * 120 + 4 + rot) * Math.PI / 180 + SPAN * j / (N - 1); return [cx + Math.cos(a) * R, cy + Math.sin(a) * R] })
    const mix = (a: number[][], b: number[][], t: number) => a.map((p, j) => [p[0] + (b[j][0] - p[0]) * t, p[1] + (b[j][1] - p[1]) * t])
    const draw = (pts: number[][], k: number, sw: number) => { P[k].setAttribute('d', 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')); P[k].setAttribute('stroke-width', String(sw)) }
    const ease = (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
    const tween = (dur: number, fn: (e: number) => void) => new Promise<void>((res) => { const t0 = performance.now(); const f = (t: number) => { const u = Math.min(1, (t - t0) / dur); fn(ease(u)); if (u < 1) requestAnimationFrame(f); else res() }; requestAnimationFrame(f) })
    for (let k = 0; k < 3; k++) draw(lineP(k), k, 9)
    spans.forEach((s) => (s.style.visibility = 'hidden'))
    void sessEl.animate([{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: 'scale(.94)', filter: 'blur(4px)' }], { duration: 400, easing: OUT, fill: 'forwards' })
    const C1 = { x: filEl.clientWidth / 2, y: rs[0].cy + 58 }, R1 = 74
    await tween(120, (e) => [0, 1, 2].forEach((k) => draw(lineP(k).map((p) => [p[0], p[1] - 10 * e]), k, 9 + 3 * e)))
    void feedback('etape')
    await tween(540, (e) => [0, 1, 2].forEach((k) => draw(mix(lineP(k).map((p) => [p[0], p[1] - 10]), arcP(k, C1.x, C1.y, R1, -40), e), k, 12)))
    await tween(480, (e) => [0, 1, 2].forEach((k) => draw(arcP(k, C1.x, C1.y, R1 + 6 * Math.sin(e * Math.PI), -40 + 400 * e), k, 12)))
    void feedback('etape')
    const ring = dc.querySelector<SVGElement>('.ringd')!
    const rr = rel(ring), R2 = 38 * 64 / 92
    await tween(390, (e) => [0, 1, 2].forEach((k) => draw(arcP(k, C1.x + (rr.cx - C1.x) * e, C1.y + (rr.cy - C1.y) * e, R1 + (R2 - R1) * e, 320 * (1 - e) + 360 * e), k, 12 + (9 * 64 / 92 - 12) * e)))
    // La carte du boss s'ouvre autour du cercle.
    const d = rel(dc)
    const ox = rr.cx - d.x, oy = rr.cy - d.y
    dc.style.opacity = '1'
    const txt = [...dc.querySelectorAll<HTMLElement>('.kr, h2, .sb, .gob')]
    txt.forEach((e) => (e.style.opacity = '0'))
    const zmEl = dc.querySelector<HTMLElement>('.zm')
    if (zmEl) zmEl.style.opacity = '0'
    void swap.animate([{ height: h0 + 'px' }, { height: dc.offsetHeight + 'px' }], { duration: 400, easing: OUT, fill: 'forwards' })
    await dc.animate([{ clipPath: `circle(30px at ${ox}px ${oy}px)` }, { clipPath: `circle(460px at ${ox}px ${oy}px)` }], { duration: 400, easing: 'cubic-bezier(.5,0,.2,1)' }).finished.catch(() => {})
    ov.remove()
    txt.forEach((e, i) => void e.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: i * 60, easing: OUT, fill: 'forwards' }))
    await wait(220)
    if (zmEl) {
      zmEl.style.opacity = '1'
      void feedback('dragon')
      await zmEl.animate([{ transform: 'translateY(70px) scale(.6)', opacity: 0 }, { transform: 'translateY(-14px) scale(1.15)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: OUT }).finished.catch(() => {})
    }
    moving = false
    phase = 'duel'
    swap.getAnimations().forEach((a) => a.cancel())
    swap.style.height = ''
  }
  const GLINTS = [[18, -2], [62, 4], [100, -6], [40, 22], [86, 24]]
  const ORDER: CheminStep[] = ['jour', 'apprendre', 'quiz']
  let cur = $derived(step === 'fini' ? 3 : ORDER.indexOf(step))
  // Wording validé le 2026-12-20 (W1) : des noms de matière, universels ; le temps est celui de TOUTE la session.
  let titres = $derived([t('filDuJour.vocabulaire'), t('filDuJour.grammaire'), t('filDuJour.synthese')])
  let steps = $derived([
    { t: fete?.t[0] ?? titres[0], s: fete?.s[0] ?? jour.s, go: jour.go },
    { t: fete?.t[1] ?? titres[1], s: fete?.s[1] ?? t('filDuJour.leconsFaites', { n: Math.min(cs.apprendre, CHEMIN_APPRENDRE), total: CHEMIN_APPRENDRE }), go: apprendre },
    { t: fete?.t[2] ?? titres[2], s: fete?.s[2] ?? t('filDuJour.syntheseSous'), go: quiz },
  ])
  // Jauge en 3 traits lumineux : un trait par étape ; l'étape en cours se remplit avec les leçons faites (au moins un éclat).
  let fill = $derived([0, 1, 2].map((i) => (i < cur ? 100 : i === cur ? (i === 1 ? Math.max(14, Math.round((100 * Math.min(cs.apprendre, CHEMIN_APPRENDRE)) / CHEMIN_APPRENDRE)) : 14) : 0)))
  let fini = $derived(cur >= 3)
  let showDuel = $derived(!!duel && cur >= 3 && (phase === 'duel' || moving))
  let showSess = $derived(!showDuel || moving)
</script>

<section class="fil" bind:this={filEl} aria-label={t('filDuJour.aria')} style={fete?.vars}>
  <ol>
    <li class="cur sess-li">
      <div class="swap" bind:this={swap}>
      {#if showSess}
      <div class="sess" bind:this={sessEl} class:fini class:fete={!!fete}>
        {#snippet corps()}
          <span class="label"><span class="fl1"><Lettres t={t('filDuJour.sessionDuJour')} /></span>{#if fini}<span class="term gold"><Lettres t={t('filDuJour.terminee')} />{#each GLINTS as g, i}<i class="glint" style="left:{g[0]}%;top:{g[1]}px;animation-delay:{i * 0.38}s" aria-hidden="true"></i>{/each}</span>{:else}<span class="tm">{t('filDuJour.duree')}</span>{/if}</span>
          <span class="gauge" aria-hidden="true">{#each fill as f}<span><i class:cur={f > 0 && f < 100} style="width:{f}%"></i></span>{/each}</span>
          {#if fini}
            <span class="c-t">{t('filDuJour.accomplie')}</span>
            <span class="c-s">{t('filDuJour.aDemain')}</span>
          {:else}
            {#if fete}<span class="c-k fk">{fete.k[cur]}</span>{/if}
            <span class="c-t">{steps[cur].t}</span>
            <span class="c-s">{steps[cur].s}</span>
          {/if}
          <span class="chips3" aria-hidden="true">{#each titres as titre, i}<span class:on={i === cur} class:ok={i < cur || fini}>{i < cur || fini ? '✓ ' : ''}{i === 1 ? t('filDuJour.grammaireCourt') : titre}</span>{/each}</span>
        {/snippet}
        {#if fini}
          <div class="cta fin">{@render corps()}</div>
        {:else}
          <button class="cta braise" data-snd="emerveil" onclick={steps[cur].go} aria-label={t('filDuJour.ctaAria', { titre: steps[cur].t, sous: steps[cur].s, n: cur + 1 })}>
            {@render corps()}
            {#if fete}<img class="f-ic" src={fete.icone} alt="" width="40" height="40" />{/if}
            <span class="go" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
          </button>
        {/if}
      </div>
      {/if}
      {#if showDuel && duel}
        <svelte:element this={duel.state === 'gagne' ? 'div' : 'button'} class="dc" bind:this={dcEl} class:win={duel.state === 'gagne'} class:lose={duel.state === 'perdu'} onclick={duel.state === 'gagne' ? undefined : duel.go}>
          <svg class="ringd" viewBox="0 0 92 92" aria-hidden="true">
            <defs><linearGradient id="dcg" x1="0" x2="1"><stop offset="0" stop-color="#ffb347" /><stop offset="1" stop-color="#fff4c2" /></linearGradient></defs>
            {#each [0, 1, 2] as i}<circle cx="46" cy="46" r="38" fill="none" stroke="url(#dcg)" stroke-width="9" stroke-linecap="round" stroke-dasharray="71.59 167.17" transform="rotate({-86 + i * 120} 46 46)" style="filter:drop-shadow(0 0 5px #ffcf5c)" />{/each}
            <path d="M32 47l10 10 18-21" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <div class="dtx">
            <div class="kr"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>{t('filDuJour.accomplie')}</div>
            <h2>{duel.state === 'gagne' ? t('filDuJour.vaincu', { nom: duel.name }) : duel.state === 'perdu' ? t('filDuJour.manche', { nom: duel.name }) : t('filDuJour.defie', { nom: duel.name })}</h2>
            <div class="sb">{#if duel.state === 'gagne'}{t('filDuJour.gagneSous')}{:else if duel.state === 'perdu'}{t('filDuJour.perduSous')}{:else}{t('filDuJour.dispoSous')} <Leu size={13} /> {t('filDuJour.lei', { n: 15 })}{/if}</div>
            {#if duel.state !== 'gagne'}<span class="gob">{duel.state === 'perdu' ? t('filDuJour.revanche') : t('filDuJour.relever')}</span>{/if}
          </div>
          <img class="zm" src={duel.sprite} alt="" width="56" />
        </svelte:element>
      {/if}
      </div>
    </li>
  </ol>
</section>

<style>
  .fil { position: relative; display: flex; flex-direction: column; gap: 10px; }
  .label :global(.term) { display: inline-block; position: relative; }
  /* « terminée » en or qui scintille en continu (choix de Léo). Couleur pleine : le dégradé en background-clip:text sur des lettres
     inline-block rendait le mot invisible sur Android (v0.57). Le scintillement passe par la luminosité et une lueur. */
  .label :global(.term.gold) { color: #c98a0e; text-shadow: 0 1px 0 rgba(110, 70, 10, .35), 0 0 10px rgba(240, 198, 74, .45); animation: shimmer 2.2s ease-in-out infinite; }
  .glint { position: absolute; width: 10px; height: 10px; pointer-events: none; animation: glint 1.9s ease-in-out infinite; }
  .glint::before, .glint::after { content: ''; position: absolute; left: 50%; top: 50%; background: #fff6c8; border-radius: 2px; box-shadow: 0 0 6px #ffd96a; }
  .glint::before { width: 2px; height: 10px; margin: -5px 0 0 -1px; }
  .glint::after { width: 10px; height: 2px; margin: -1px 0 0 -5px; }
  @keyframes glint { 0%, 100% { transform: scale(0) rotate(0); opacity: 0; } 45% { transform: scale(1) rotate(45deg); opacity: 1; } 70% { transform: scale(.4) rotate(90deg); opacity: .4; } }
  :global(.reduce-motion) .glint { animation: none; opacity: 0; }
  @media (prefers-reduced-motion: reduce) { .glint { animation: none; opacity: 0; } }
  :global(.reduce-motion) .label :global(.term.gold) { animation: none; }
  @keyframes shimmer { 0%, 100% { filter: brightness(1); } 50% { filter: brightness(1.28) saturate(1.1); } }
  @media (prefers-reduced-motion: reduce) { .label :global(.term.gold) { animation: none; } }
  .label { font-size: 13px; line-height: 1.2; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: #ffd9d3; }
  .label .tm { font-weight: 700; opacity: .9; }
  /* Carte « Session du jour » (accueil Storklang, VALIDÉE le 2026-12-20) : un seul bloc, jauge à 3 traits lumineux, étapes en puces. */
  .sess-li { display: block; min-height: 0; }
  .sess .cta { display: flex; flex-direction: column; align-items: stretch; gap: 4px; width: 100%; padding: 13px 18px 13px; border-radius: 22px; background: var(--accent-btn); color: #fff; box-shadow: 0 4px 0 color-mix(in srgb, var(--accent-btn) 70%, #000); text-align: left; position: relative; }
  .sess .cta:active { box-shadow: none; transform: translateY(3px); }
  .sess.fete .cta { background: var(--fc1, var(--accent-btn)); box-shadow: 0 4px 0 var(--fc1d, rgba(0,0,0,.3)); }
  .sess.fini .cta { background: #3f7a45; box-shadow: 0 4px 0 #2c5b30; transform: none; }
  .sess.fini .label { color: #d6f0d0; }
  .sess .c-t { font-size: 21px; padding-right: 56px; margin-top: 2px; }
  .sess .c-s { padding-right: 56px; }
  .sess .go { position: absolute; right: 16px; top: 16px; width: 44px; height: 44px; border-radius: 999px; background: #fff; color: var(--accent-btn); display: grid; place-items: center; }
  .sess.fete .go { color: var(--fc1, var(--accent-btn)); }
  .sess .f-ic { position: absolute; right: 18px; bottom: 56px; }
  .gauge { display: flex; gap: 6px; margin: 6px 0 0; padding-right: 56px; }
  .gauge > span { flex: 1; height: 9px; border-radius: 999px; background: rgba(255,255,255,.22); overflow: hidden; position: relative; }
  .gauge i { position: absolute; inset: 0 auto 0 0; border-radius: 999px; background: linear-gradient(90deg, #ffb347, #ffd66b 60%, #fff4c2); box-shadow: 0 0 10px #ffcf5c, 0 0 18px rgba(255,155,61,.6); }
  .gauge i.cur { background: linear-gradient(90deg, #ff8a3a, #ffc24d, #fff1b0); animation: lueur 1.8s ease-in-out infinite; }
  @keyframes lueur { 50% { filter: brightness(1.25); } }
  :global(.reduce-motion) .gauge i.cur { animation: none; }
  @media (prefers-reduced-motion: reduce) { .gauge i.cur { animation: none; } }
  .chips3 { display: flex; gap: 6px; margin-top: 8px; }
  .chips3 > span { flex: 1; text-align: center; white-space: nowrap; font-size: 12px; font-weight: 700; background: rgba(255,255,255,.18); border-radius: 10px; padding: 6px 4px; }
  .chips3 > span.on { background: #fff; color: var(--accent-btn); }
  .sess.fete .chips3 > span.on { color: var(--fc1, var(--accent-btn)); }
  .chips3 > span.ok { opacity: .85; }
  .sess.fini .chips3 > span.on { background: rgba(255,255,255,.18); color: inherit; }
  ol { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px; }
  li { position: relative; display: flex; align-items: center; gap: 14px; min-height: 36px; }
  .dot { width: 26px; height: 26px; flex: none; box-sizing: border-box; border-radius: 999px; display: grid; place-items: center; font-size: 12px; font-weight: 700;
    background: var(--bg); border: 2px solid var(--line); color: var(--text-2); position: relative; z-index: 1; }
  .done .dot { background: var(--ocre); border-color: var(--ocre); }
  .cur .dot { border: 3px solid var(--accent); color: var(--accent); box-shadow: 0 0 0 5px color-mix(in srgb, var(--accent) 18%, transparent); }
  .cur .dot.fin { border-color: var(--ocre); box-shadow: none; }
  .row { flex: 1; min-height: 36px; text-align: left; background: none; border: 0; padding: 0; color: var(--text-2); font: inherit; font-size: 14px; cursor: pointer; }
  .r-t { color: var(--text); font-weight: 600; }
  .vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .r-t.done-t { color: var(--text-2); font-weight: 500; text-decoration: line-through; text-decoration-color: var(--ocre); }
  .cta { position: relative; flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; text-align: left; background: var(--accent-btn); color: #fff; border: 0; border-radius: 28px;
    padding: 16px 22px 16px 22px; box-shadow: none; cursor: pointer; font: inherit; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
  /* Menu de fête (v0.36) : couleurs de la fête, icône pixel. */
  .cta.fete { background: var(--fc1, var(--accent-btn)); box-shadow: none; overflow: hidden; padding-bottom: 22px; }
  .c-k.fk { color: var(--fc3, #ffe7a8); font-size: 12px; font-weight: 700; letter-spacing: .02em; }
  .f-ic { image-rendering: pixelated; flex: none; filter: drop-shadow(0 2px 0 rgba(0,0,0,.35)); }
  .cta.soft:active, .cta.bonus:active { box-shadow: none; }
  .cta.soft { background: var(--surface); color: var(--text); border: 0; box-shadow: none; padding: 12px 14px 12px 16px; }
  .c-txt { flex: 1; display: flex; flex-direction: column; gap: 3px; min-width: 0; }
  .c-t { font-family: var(--font-title); font-size: 22px; font-weight: 700; line-height: 1.15; }
  .soft .c-t { font-family: var(--font-text); font-size: 15px; font-weight: 600; }
  .c-s { font-size: 14px; font-weight: 600; opacity: .88; }
  .soft .c-s { font-size: 13px; font-weight: 400; color: var(--text-2); opacity: 1; }
  /* Jeu bonus (lot 19) : violet, distinct du rouge du fil et du vert vigne du Jeu du jour ; réagit au toucher (Braise). */
  .swap { display: grid; }
  .swap > * { grid-area: 1 / 1; }
  /* Carte du duel (VERSION DU DESIGNER, 2026-12-20) : cercle à 3 crans, texte court, bouton blanc de 48 px, boss à droite. */
  .dc { position: relative; border-radius: 20px; padding: 12px 14px 14px; color: #fff; background: #2a1018; border: 1px solid rgba(214,52,86,.5); box-shadow: 0 4px 0 #0f0508; display: flex; gap: 12px; text-align: left; font: inherit; width: 100%; cursor: pointer; align-items: flex-start; }
  button.dc:active { transform: translateY(3px); box-shadow: none; }
  .dc.win { background: #3f7a45; border-color: #2c5b30; box-shadow: 0 5px 0 #2c5b30; }
  .dc.lose { background: #4a3426; border-color: #34241a; box-shadow: 0 5px 0 #34241a; }
  .dc .ringd { width: 52px; height: 52px; flex: none; margin-top: 2px; }
  .dtx { flex: 1; min-width: 0; }
  .dc .kr { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 800; letter-spacing: .05em; text-transform: uppercase; color: #ffc2cf; padding-right: 62px; }
  .dc.win .kr, .dc.lose .kr { color: #fff; }
  .dc h2 { font-family: var(--font-title); font-size: 19px; line-height: 1.15; margin: 3px 0 2px; font-weight: 700; padding-right: 62px; }
  .dc .sb { font-size: 13px; opacity: .95; display: block; }
  .dc .sb :global(.leu) { vertical-align: -2px; }
  .dc .gob { display: inline-flex; align-items: center; margin-top: 8px; background: #fff; color: #8f1f3b; border-radius: 99px; min-height: 36px; padding: 0 16px; font-weight: 800; font-size: 14px; }
  .dc .zm { position: absolute; right: 10px; top: 10px; filter: drop-shadow(0 4px 0 rgba(0,0,0,.35)); }
  .dc.win .zm, .dc.lose .zm { top: 14px; }
</style>
