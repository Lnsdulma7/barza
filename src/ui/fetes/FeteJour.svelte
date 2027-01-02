<script lang="ts">
  import { getTargetLang } from '../../engine/langs'
  import { phrase } from '../../engine/phrases-langue'
  import { prenomJoueur } from '../compte/etat.svelte'
  import { t } from '../../i18n'
  import { tx } from '../../engine/langs'
  // Page « jour de fête » (v0.36, VALIDÉE par Léo le 2026-12-17) : à l'ouverture de l'app, une enveloppe scellée ;
  // on la touche, la carte de vœux sort (K1 brodée, K2 carte postale pour les anniversaires, K3 la troupe pour
  // Crăciun), confettis et musique de fête. Une seule fois par fête (marque « fetevue: » dans la sauvegarde),
  // rattrapable jusqu'à la fête suivante. Revue du designer : dialogue accessible, retour Android = Plus tard,
  // musique coupée en arrière-plan, animations réduites respectées, petit écran défilant.
  import '@fontsource/caveat/latin-700.css'
  import '@fontsource/caveat/latin-ext-700.css'
  import '../home/feu.css'
  import { onDestroy, tick } from 'svelte'
  import type { Occurrence } from '../../engine/fetes'
  import { daysUntil } from '../../engine/fetes'
  import { carteOf, couleursOf, estSobre, musiqueOf, pagesAOuvrir, postale, retardTexte, TROUPE } from '../../engine/fete-jour'
  import { habillageAt } from '../../engine/saison'
  import { feteCulture, feteItems, markFeteVue } from '../../db/fetes-data'
  import { holdFete, finPageFete } from '../splash/fin'
  import { playFeteMusic, stopFeteMusic } from '../feteMusic'
  import { reducedMotion } from '../fx/confetti'
  import { allySprite } from '../voyage/assets'
  import type { AllyId } from '../../engine/journey'
  import { replace, route } from '../router.svelte'
  import { dayMonth, feteIcon, fetesLive } from './store'
  import { cigogneUrl } from '../cigogne-url'
  const hourra = cigogneUrl('hourra')
  const fiere = cigogneUrl('fiere')

  const ctx = fetesLive()
  const scenes = import.meta.glob<string>('../home/scenes/*.svg', { query: '?raw', import: 'default' })

  let pages = $state<Occurrence[]>([])
  let idx = $state(0)
  let opened = $state(false)
  let opening = $state(false)
  let flip = $state(false)
  let allies = $state(0)
  let recto = $state('')
  let rm = $state(false)
  let decided = false
  let pushed = false
  let timers: ReturnType<typeof setTimeout>[] = []
  let canvas = $state<HTMLCanvasElement>()
  let titleEl = $state<HTMLElement>()
  let envEl = $state<HTMLButtonElement>()

  $effect(() => {
    const c = $ctx
    if (decided || !c) return
    if (route.tab !== 'accueil' || route.sub !== '') return
    decided = true
    const list = pagesAOuvrir(c.jour, c.done, c.vues)
    if (!list.length) { finPageFete(); return }
    holdFete()
    rm = reducedMotion()
    pages = list
    void markFeteVue(list.map((o) => o.key))
    history.pushState({ ...history.state, feteJour: 1 }, '', location.href)
    pushed = true
    addEventListener('popstate', onPop)
    document.addEventListener('visibilitychange', onHidden)
    void tick().then(() => envEl?.focus())
  })

  let occ = $derived(pages[idx])
  let fete = $derived(occ?.fete)
  let carte = $derived(fete ? carteOf(fete.id) : 'brodee')
  let cols = $derived(fete ? couleursOf(fete.id) : couleursOf(''))
  let today = new Date(new Date().toDateString())
  let late = $derived(occ ? -daysUntil(occ.date, today) : 0)
  let retard = $derived(fete ? retardTexte(late, fete.id === 'anniversaire' ? t('feteJour.tonAnniversaire') : fete.fr) : undefined)
  let quand = $derived(occ ? (fete?.id === 'anniversaire' ? t('feteJour.tonJour') : late > 0 ? dayMonth(occ.date) : t('feteJour.aujourdhui', { date: dayMonth(occ.date) })) : '')
  let mots = $derived(fete ? feteItems(fete).filter((i) => i.type === 'vocab' && i.text !== fete.ro).slice(0, 3) : [])
  let cult = $derived.by(() => {
    const b = fete ? tx(feteCulture(fete)?.body) : ''
    const s = b.replace(/\*\*/g, '').replace(/\[\[([^\]|]*)(\|[^\]]*)?\]\]/g, '$1').split(/(?<=[.!?])\s/)[0] ?? ''
    return s.length > 170 ? '' : s
  })
  let pc = $derived(fete ? postale(fete.id, prenomJoueur()) : undefined)

  function shade(h: string, k: number) {
    const n = parseInt(h.slice(1), 16)
    const f = (c: number) => Math.max(0, Math.min(255, Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k)))
    return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, '0')).join('')
  }
  function px(pattern: string[], w: number, h: number, fill: Record<string, string>, bg = '') {
    let r = bg ? `<rect width='${w}' height='${h}' fill='${bg}'/>` : ''
    pattern.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') r += `<rect x='${x}' y='${y}' width='1' height='1' fill='${fill[ch]}'/>` }))
    return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' shape-rendering='crispEdges'>${r}</svg>`
  }
  const dataUrl = (svg: string) => `url(data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29')})`
  let emb = $derived(dataUrl(px(['......a.......', '.....aba......', '....ab.ba.....', '...ab.c.ba....', '....ab.ba.....', '.....aba......', '......a.......', '..............', 'c............c', '..............'], 14, 10, { a: cols[0], b: cols[2], c: cols[1] }, '#fbf3e4')))
  let rosette = $derived(px(['...a...', '..aba..', '.ab.ba.', 'aba.aba', '.ab.ba.', '..aba..', '...a...'], 7, 7, { a: cols[0], b: cols[2] }))
  let vars = $derived(`--c1:${cols[0]};--c2:${cols[1]};--c3:${cols[2]};--c1d:${shade(cols[0], -0.25)};--c1l:${shade(cols[0], 0.12)};--emb:${emb}`)

  async function open() {
    if (!fete || opening) return
    opening = true
    const musique = musiqueOf(fete.id)
    if (musique) void playFeteMusic(musique)
    if (carte === 'postale') {
      const k = `../home/scenes/${habillageAt()}-soir.svg`
      recto = (await scenes[k]?.()) ?? ''
    }
    timers.push(setTimeout(async () => {
      opened = true
      if (!estSobre(fete.id)) burst()
      if (carte === 'postale') flip = rm ? true : false
      if (carte === 'postale' && !rm) timers.push(setTimeout(() => { flip = true }, 1800))
      if (carte === 'troupe') {
        if (rm) allies = 3
        else for (let i = 1; i <= 3; i++) timers.push(setTimeout(() => { allies = i }, 500 + i * 450))
      }
      await tick()
      titleEl?.focus()
    }, rm ? 0 : 550))
  }

  function burst() {
    const cv = canvas
    if (rm || !cv) return
    const r = cv.getBoundingClientRect()
    const W = (cv.width = Math.round(r.width / 3)), H = (cv.height = Math.round(r.height / 3))
    const x = cv.getContext('2d')
    if (!x) return
    const palette = [...cols, '#ffe27a']
    const P = Array.from({ length: 120 }, (_, i) => ({ x: W / 2, y: H * 0.38, vx: (Math.random() - 0.5) * 3.2, vy: -Math.random() * 3 - 1, c: palette[i % palette.length], s: Math.random() < 0.3 ? 2 : 1 }))
    let f = 0
    const step = () => {
      x.clearRect(0, 0, W, H)
      for (const p of P) {
        p.vy += 0.07; p.x += p.vx + Math.sin((f + p.y) / 9) * 0.15; p.y += p.vy
        x.fillStyle = p.c
        x.fillRect(Math.round(p.x), Math.round(p.y), p.s, (f >> 2) % 2 ? p.s : 1)
      }
      if (++f < 260 && cv.isConnected) requestAnimationFrame(step)
      else x.clearRect(0, 0, W, H)
    }
    requestAnimationFrame(step)
  }

  function reset() {
    timers.forEach(clearTimeout)
    timers = []
    stopFeteMusic()
    opened = false
    opening = false
    flip = false
    allies = 0
  }

  async function suivante() {
    reset()
    idx++
    await tick()
    envEl?.focus()
  }

  function cleanup() {
    reset()
    removeEventListener('popstate', onPop)
    document.removeEventListener('visibilitychange', onHidden)
    pages = []
    finPageFete()
  }
  function onPop() {
    pushed = false
    cleanup()
  }
  function onHidden() {
    if (document.hidden) stopFeteMusic()
  }
  function plusTard() {
    if (pushed) history.back() // → popstate → cleanup
    else cleanup()
  }
  function feter() {
    const key = occ?.key
    pushed = false
    cleanup()
    if (key) replace('accueil', `fete/${encodeURIComponent(key)}`)
  }

  onDestroy(() => {
    timers.forEach(clearTimeout)
    removeEventListener('popstate', onPop)
    document.removeEventListener('visibilitychange', onHidden)
  })
</script>

{#if fete && occ}
  <div class="fj" class:rm role="dialog" aria-modal="true" aria-labelledby="fj-t" style={vars}>
    <canvas class="cf" bind:this={canvas} aria-hidden="true"></canvas>
    <div class="sc">
      {#if !opened}
        <div class="envz">
          <p class="when" id="fj-t" tabindex="-1">
            {#if pages.length > 1 && idx === 0}{phrase('feteDouble')}{:else if late > 0}{t('feteJour.carteAttend')}{:else}{phrase('feteAttend')}{/if}
          </p>
          <p class="ffr">
            {#if pages.length > 1 && idx === 0}{t('feteJour.doubleFr')}{:else if late > 0}{t('feteJour.gardee')}{:else}{t('feteJour.recue')}{/if}
          </p>
          <button class="env" class:op={opening} bind:this={envEl} onclick={open} aria-label={t('feteJour.ouvrirAria', { nom: fete.ro })}>
            <span class="bk"></span><span class="bord"></span><span class="fl"></span><span class="fr"></span>
            <span class="seal"><img src={feteIcon(fete.icone)} alt="" width="34" height="34" /></span>
          </button>
          <p class="tapme" class:hide={opening}>{t('feteJour.toucher')}</p>
        </div>
      {:else if carte === 'brodee'}
        <div class="kcard k1">
          <div class="in1">
            {#each ['left:-4px;top:-4px', 'right:-4px;top:-4px', 'left:-4px;bottom:-4px', 'right:-4px;bottom:-4px'] as p (p)}
              <span class="ros" style={p} aria-hidden="true">{@html rosette}</span>
            {/each}
            <div class="med"><img src={feteIcon(fete.icone)} alt="" width="64" height="64" /></div>
            <p class="when">{quand}</p>
            <h2 class="rib" lang={getTargetLang()} id="fj-t" tabindex="-1">{fete.salut.ro}</h2>
            <p class="ffr">{fete.salut.fr}</p>
            {#if retard}<p class="late">{retard}</p>{/if}
            <div class="tags">{#each mots as m (m.id)}<span><b lang={getTargetLang()}>{m.text}</b> · {m.fr}</span>{/each}</div>
            {#if cult}<p class="cult">{cult}</p>{/if}
            <img class="stork" src={fiere} alt="" />
          </div>
        </div>
      {:else if carte === 'postale' && pc}
        <div class="kcard k2">
          <div class="pc" class:flip class:flat={rm}>
            <button class="rec feu" onclick={() => (flip = !flip)} aria-label={t('feteJour.retourner')} tabindex={flip ? -1 : 0} aria-hidden={flip}>
              <span class="rsc">{@html recto}</span>
              <span class="garl" aria-hidden="true">{#each Array(10) as _, i (i)}<i style="left:{3 + i * 10}%;top:{6 + Math.sin((i / 9) * Math.PI) * 16}px;background:{cols[i % 4]};animation-delay:{-(i % 3) * 0.4}s"></i>{/each}</span>
              <img class="big" src={feteIcon(fete.icone)} alt="" />
              <span class="hello" lang={getTargetLang()}>{phrase('feteSalutari')}</span>
            </button>
            <button class="ver" onclick={() => (flip = !flip)} aria-label={t('feteJour.retourner')} tabindex={flip ? 0 : -1} aria-hidden={!flip}>
              <span class="msg"><span lang={getTargetLang()}>{pc.ro}</span><span class="sig">{pc.signe}</span><i>{pc.fr}</i></span>
              <span class="rt" aria-hidden="true">
                <span class="stamp"><span><img src={feteIcon(fete.icone)} alt="" /></span></span>
                <span class="pm">{phrase('fetePoste')}<br />{dayMonth(occ.date).toUpperCase()}<br />{occ.date.getFullYear()}</span>
                <span class="addr">{#if prenomJoueur()}<span>{phrase('feteCatre').replace('{nom}', prenomJoueur()!)}</span>{/if}<span>{phrase('feteAcasa')}</span></span>
              </span>
            </button>
          </div>
          {#if rm}<button class="voir" onclick={() => (flip = !flip)}>{flip ? t('feteJour.voirRecto') : t('feteJour.voirVerso')}</button>{/if}
          <div class="under">
            <p class="when">{quand}</p>
            <h2 class="fro" lang={getTargetLang()} id="fj-t" tabindex="-1">{fete.salut.ro}</h2>
            <p class="ffr">{fete.salut.fr}</p>
            {#if retard}<p class="late">{retard}</p>{/if}
            <div class="tags">{#each mots as m (m.id)}<span><b lang={getTargetLang()}>{m.text}</b> · {m.fr}</span>{/each}</div>
          </div>
        </div>
      {:else}
        <div class="kcard k3">
          <div class="fan" aria-hidden="true">{#each Array(12) as _, i (i)}<i style="background:{cols[i % 4]};animation-delay:{-(i % 4) * 0.3}s"></i>{/each}</div>
          <img class="ficon" src={feteIcon(fete.icone)} alt="" />
          <p class="when">{quand}</p>
          <h2 class="gold" lang={getTargetLang()} id="fj-t" tabindex="-1">{fete.salut.ro}</h2>
          <p class="ffr">{fete.salut.fr}</p>
          {#if retard}<p class="late">{retard}</p>{/if}
          <div class="tags">{#each mots as m (m.id)}<span><b lang={getTargetLang()}>{m.text}</b> · {m.fr}</span>{/each}</div>
          <p class="pr" lang={getTargetLang()}>{phrase('fetePrietenii')}</p>
          <div class="troupe">
            {#each TROUPE as [a, txt], i (a)}
              <div class="al {i === 0 ? 'l' : i === 2 ? 'r' : 'm'}" class:in={allies > i}>
                <span class="bb" lang={getTargetLang()}>{txt}</span>
                <img src={allySprite(a as AllyId, 'content')} alt="" width="56" height="62" />
              </div>
            {/each}
            <img class="stork mid" src={hourra} alt="" />
          </div>
        </div>
      {/if}
    </div>
    <div class="btns">
      {#if opened && idx < pages.length - 1}
        <button class="bn" onclick={suivante}>{t('feteJour.suivante', { n: idx + 2, total: pages.length })}</button>
      {/if}
      <button class="bp" class:hide={!opened} inert={!opened} onclick={feter}>{t('feteJour.feter')}</button>
      <button class="bs" onclick={plusTard}>{t('feteJour.plusTard')}</button>
    </div>
  </div>
{/if}

<style>
  .fj {
    position: fixed; inset: 0; z-index: 999; display: flex; flex-direction: column;
    background: radial-gradient(circle at 50% 30%, color-mix(in srgb, var(--c1) 30%, var(--bg)), var(--bg) 70%);
    color: var(--text);
  }
  .cf { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 5; image-rendering: pixelated; }
  .sc { flex: 1; overflow-y: auto; padding: 16px 14px 8px; display: flex; flex-direction: column; align-items: center; }
  .sc > * { width: 100%; max-width: 380px; margin: auto 0; }
  .when { font-size: 13px; font-weight: 700; color: var(--ocre); margin: 10px 0 2px; }
  .ffr { font-size: 15px; color: var(--text-2); margin: 0 0 4px; }
  .fro { font-size: 30px; font-weight: 800; line-height: 1.08; margin: 4px 0; }
  h2:focus { outline: none; }
  .late { font-size: 13px; background: #0000000f; border-radius: 10px; padding: 6px 10px; margin: 6px 0 0; }
  .hide { visibility: hidden; }

  /* enveloppe */
  .envz { display: flex; flex-direction: column; align-items: center; text-align: center; }
  .envz .when { font-size: 22px; margin: 0; font-family: var(--font-title); }
  .envz .when:focus { outline: none; }
  .env { position: relative; width: 230px; height: 150px; margin-top: 34px; cursor: pointer; border: 0; background: none; padding: 0; perspective: 600px; }
  .env span { position: absolute; }
  .env .bk { inset: 0; background: var(--c1); border-radius: 8px; box-shadow: 0 10px 30px #0008; }
  .env .fr { inset: 0; border-radius: 8px; z-index: 3;
    background: linear-gradient(150deg, transparent 49.5%, var(--c1d) 50%) left / 50% 100% no-repeat, linear-gradient(210deg, transparent 49.5%, var(--c1d) 50%) right / 50% 100% no-repeat; }
  .env .fl { left: 0; right: 0; top: 0; height: 58%; transform-origin: top; z-index: 4; transition: transform .6s ease-in; }
  .env .fl::before { content: ''; position: absolute; inset: 0; background: var(--c1l); clip-path: polygon(0 0, 100% 0, 50% 100%); }
  .env .seal { left: 50%; top: 58%; width: 52px; height: 52px; margin: -26px 0 0 -26px; border-radius: 50%; background: var(--c3); z-index: 5; display: grid; place-items: center; box-shadow: 0 0 0 3px #0003; transition: opacity .3s; }
  .env .seal img { image-rendering: pixelated; }
  .env .bord { display: none; left: 8px; right: 8px; top: 8px; height: 6px; z-index: 1; background: conic-gradient(var(--c2) 25%, var(--c3) 0 50%, var(--c2) 0 75%, var(--c3) 0) 0 0 / 6px 6px; }
  .env.op .fl { transform: rotateX(180deg); z-index: 1; }
  .env.op .seal { opacity: 0; }
  .tapme { margin-top: 20px; font-weight: 800; color: var(--ocre); animation: fj-pulse 1.4s ease-in-out infinite; }
  @keyframes fj-pulse { 50% { opacity: .45; } }

  /* boutons */
  .btns { display: flex; flex-direction: column; gap: 6px; padding: 8px 16px calc(12px + env(safe-area-inset-bottom)); z-index: 6; max-width: 412px; width: 100%; margin: 0 auto; }
  .bp, .bn { min-height: 52px; border: 0; border-radius: 999px; background: var(--accent-btn); color: #fff; font-weight: 800; font-size: 17px; box-shadow: none; cursor: pointer; }
  .bn { background: transparent; color: var(--text); box-shadow: inset 0 0 0 1.5px var(--text); }
  .bs { min-height: 48px; border: 0; background: none; color: var(--text-2); font-weight: 700; font-size: 15px; cursor: pointer; }

  /* cartes */
  .kcard { position: relative; border-radius: 14px; animation: fj-in .8s cubic-bezier(.2, 1.1, .3, 1) both; }
  @keyframes fj-in { from { opacity: 0; transform: translateY(40%) scale(.5) rotate(-4deg); } }
  .tags { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin-top: 8px; }
  .tags span { font-size: 12px; border: 1.5px dashed var(--c1); border-radius: 8px; padding: 3px 8px; background: #fff9ee; color: #2a1c14; }
  .tags b { color: var(--c1); }

  /* K1 brodée */
  .k1 { background: var(--emb) 0 0 / 14px 10px, #fbf3e4; padding: 20px; }
  .k1 .in1 { position: relative; background: #fbf3e4; border-radius: 6px; box-shadow: 0 0 0 2px var(--c1); display: flex; flex-direction: column; align-items: center; text-align: center; padding: 10px 12px 56px; color: #2a1c14; overflow: hidden; }
  .k1 .ros { position: absolute; width: 30px; height: 30px; z-index: 2; display: block; }
  .k1 .ros :global(svg) { width: 100%; height: 100%; display: block; }
  .k1 .med { position: relative; width: 112px; height: 112px; display: grid; place-items: center; }
  .k1 .med::before { content: ''; position: absolute; inset: 0; border-radius: 50%; background: repeating-conic-gradient(var(--c2) 0 10deg, transparent 10deg 20deg); opacity: .35; animation: fj-spin 18s linear infinite; }
  .k1 .med::after { content: ''; position: absolute; inset: 16px; border-radius: 50%; background: #fff6e4; box-shadow: 0 0 0 3px var(--c1), 0 0 0 6px var(--c3); }
  .k1 .med img { position: relative; z-index: 1; image-rendering: pixelated; }
  @keyframes fj-spin { to { transform: rotate(360deg); } }
  .k1 .when { color: var(--c1); margin: 2px 0; }
  .rib { position: relative; z-index: 1; margin: 8px 6px 2px; padding: 6px 18px 7px; background: var(--c1); color: #fff; font-family: var(--font-text); font-weight: 800; font-size: 21px; line-height: 1.15; box-shadow: 0 3px 0 var(--c1d); }
  .rib::before, .rib::after { content: ''; position: absolute; top: 6px; width: 16px; height: 100%; background: var(--c1d); z-index: -1; }
  .rib::before { left: -12px; clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 40% 50%); }
  .rib::after { right: -12px; clip-path: polygon(0 0, 100% 0, 60% 50%, 100% 100%, 0 100%); }
  .k1 .ffr { color: #5a4636; margin: 6px 0 2px; }
  .k1 .late { color: #4a3a2c; }
  .k1 .cult { font-size: 13px; line-height: 1.4; color: #4a3a2c; margin: 8px 0 0; }
  .k1 .stork { position: absolute; width: 58px; height: 60px; left: 4px; bottom: -2px; }

  /* K2 carte postale */
  .k2 { perspective: 900px; }
  .pc { position: relative; height: 236px; transform-style: preserve-3d; transition: transform .9s cubic-bezier(.4, .1, .2, 1); }
  .pc.flip { transform: rotateY(180deg); }
  .pc > button { position: absolute; inset: 0; border-radius: 10px; backface-visibility: hidden; -webkit-backface-visibility: hidden; overflow: hidden; box-shadow: 0 8px 20px #0007; padding: 0; border: 0; cursor: pointer; font: inherit; text-align: left; }
  .pc.flat { transform: none; transition: none; }
  .pc.flat > button { backface-visibility: visible; transform: none; }
  .pc.flat.flip .rec, .pc.flat:not(.flip) .ver { display: none; }
  .rec { display: block; line-height: 0; background: #2a1c14; border: 6px solid #fbf3e4 !important; }
  .rsc { position: absolute; inset: 0; }
  .rsc :global(svg) { width: 100%; height: 100%; image-rendering: pixelated; }
  .rec .garl { position: absolute; left: 0; right: 0; top: -6px; height: 60px; z-index: 3; }
  .rec .garl i { position: absolute; width: 9px; height: 12px; border-radius: 2px; animation: fj-blink 1.2s steps(1) infinite; }
  @keyframes fj-blink { 50% { filter: brightness(.55); } }
  .rec .big { position: absolute; right: 10px; top: 16px; width: 58px; height: 58px; image-rendering: pixelated; filter: drop-shadow(0 2px 0 #0008); animation: fj-sway 2.4s ease-in-out infinite; }
  @keyframes fj-sway { 50% { transform: rotate(6deg) translateY(2px); } }
  .rec .hello { position: absolute; left: 0; right: 0; bottom: 10px; text-align: center; line-height: 1; font: 700 30px Caveat, cursive; color: #fff; text-shadow: 0 2px 0 var(--c1), 0 0 10px #000; }
  .ver { background: #fbf3e4 !important; color: #2a1c14; transform: rotateY(180deg); display: grid !important; grid-template-columns: 1.25fr 1fr; padding: 12px !important; }
  .ver .msg { display: flex; flex-direction: column; font: 600 18px/1.15 Caveat, cursive; padding-right: 10px; border-right: 1.5px solid #d8c6a8; overflow: hidden; }
  .ver .msg i { display: block; font: 500 12px/1.3 var(--font-text); color: #5a4636; font-style: normal; margin-top: 6px; }
  .ver .sig { font: 700 19px Caveat, cursive; color: var(--c1); margin-top: 2px; }
  .ver .rt { position: relative; padding-left: 10px; display: block; }
  .stamp { position: absolute; right: 0; top: 0; width: 58px; height: 68px; background: var(--c3); padding: 5px; display: block;
    -webkit-mask: radial-gradient(circle 3px, #0000 98%, #000) -3px -3px / 7px 7px; mask: radial-gradient(circle 3px, #0000 98%, #000) -3px -3px / 7px 7px; }
  .stamp > span { width: 100%; height: 100%; background: #fff6e4; display: grid; place-items: center; }
  .stamp img { width: 34px; height: 34px; image-rendering: pixelated; }
  .pm { position: absolute; right: 30px; top: 44px; width: 66px; height: 66px; border: 2px solid #4a3a6acc; border-radius: 50%; display: grid; place-items: center; text-align: center; font: 800 9px/1.2 var(--font-text); color: #4a3a6acc; transform: rotate(-14deg); }
  .addr { position: absolute; left: 10px; right: 0; bottom: 4px; font: 600 17px/1.6 Caveat, cursive; }
  .addr span { display: block; border-bottom: 1px solid #cbb89a; }
  .voir { display: block; margin: 8px auto 0; min-height: 44px; border: 0; border-radius: 12px; background: var(--surface-2); color: var(--text); font-weight: 700; padding: 0 16px; }
  .under { margin-top: 14px; text-align: center; }
  .k2 .tags span { background: var(--surface-2); color: var(--text); border-color: var(--c3); }
  .k2 .tags b { color: var(--ocre); }

  /* K3 la troupe */
  .k3 { overflow: hidden; background: radial-gradient(circle at 50% 35%, var(--c1l), var(--c1) 55%, var(--c1d)); color: #fff; text-align: center; padding: 34px 10px 0; display: flex; flex-direction: column; align-items: center; }
  .fan { position: absolute; left: -4px; right: -4px; top: 0; height: 30px; display: flex; justify-content: space-between; }
  .fan::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 2px; background: #fff8; }
  .fan i { width: 22px; height: 26px; clip-path: polygon(0 0, 100% 0, 50% 100%); animation: fj-flag 1.4s ease-in-out infinite; transform-origin: top; }
  @keyframes fj-flag { 50% { transform: rotate(5deg); } }
  .k3 .ficon { width: 56px; height: 56px; image-rendering: pixelated; filter: drop-shadow(0 3px 0 #0006); }
  .gold { font-family: var(--font-text); font-size: 28px; font-weight: 800; line-height: 1.05; margin: 4px 0 2px; color: #ffe7a8;
    background: linear-gradient(100deg, #fff2c0 0 35%, #fff 45%, #ffd36a 55%, #e9a83a 100%); background-size: 220% 100%; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
    filter: drop-shadow(0 2px 0 #0007); animation: fj-foil 2.6s linear infinite; }
  @keyframes fj-foil { from { background-position: 120% 0; } to { background-position: -100% 0; } }
  .k3 .when { color: #ffe7a8; margin: 2px 0 0; }
  .k3 .ffr { color: #fff; margin: 0; }
  .k3 .late { background: #0003; }
  .k3 .tags span { background: #0003; border-color: #ffe7a8; color: #fff; }
  .k3 .tags b { color: #ffe7a8; }
  .k3 .pr { font-size: 13px; font-weight: 700; color: #ffe7a8; margin: 12px 0 14px; }
  .troupe { position: relative; width: 100%; height: 230px; }
  .al { position: absolute; bottom: 0; width: 62px; text-align: center; opacity: 0; transform: translateY(30px); transition: transform .5s cubic-bezier(.2, 1.6, .4, 1), opacity .3s; }
  .al.in { opacity: 1; transform: none; }
  .al.l { left: 6px; } .al.r { right: 6px; } .al.m { left: 50%; margin-left: -31px; bottom: 112px; }
  .al img { image-rendering: pixelated; }
  .bb { position: absolute; bottom: 66px; left: 50%; transform: translateX(-50%); width: max-content; max-width: 120px; background: #fff; color: #2a1c14; font-size: 12px; font-weight: 800; border-radius: 9px; padding: 4px 7px; }
  .al.l .bb { left: 0; transform: none; } .al.r .bb { left: auto; right: 0; transform: none; }
  .bb::after { content: ''; position: absolute; left: 50%; bottom: -5px; margin-left: -5px; border: 5px solid transparent; border-bottom: 0; border-top-color: #fff; }
  .al.l .bb::after { left: 22px; } .al.r .bb::after { left: auto; right: 17px; }
  .stork.mid { position: absolute; left: 50%; bottom: 4px; margin-left: -44px; width: 88px; height: 91px; animation: fj-hop .7s steps(4) infinite; }
  @keyframes fj-hop { 50% { transform: translateY(-10px); } }

  /* animations réduites (réglage de l'app ou du téléphone) */
  .rm *, .rm *::before { animation: none !important; transition: none !important; }
  @media (prefers-reduced-motion: reduce) { .fj *, .fj *::before { animation: none !important; transition: none !important; } }
</style>
