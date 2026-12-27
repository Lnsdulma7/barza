<script lang="ts">
  import { getTargetLang } from '../../engine/langs'
  import { t } from '../../i18n'
  import { allyShort } from '../../i18n/helpers'
  // Jeu du début de session, version « La vendange de Barza » (maquette C de la planche, validée par Léo) :
  // il entend un mot roumain et touche la grappe de sa traduction ; Barza la cueille et la dépose dans le panier.
  // Une grappe ratée revient en fin de partie. Mots déjà vus seulement ; pas de chrono, pas de cœur.
  import { onDestroy, onMount } from 'svelte'
  import type { VendangeRound } from '../../engine/jeu'
  import { verdictTitle, type Title } from '../../engine/praise'
  import { recordJourAnswer } from '../../db/jour-data'
  import { canSpeak, speakTarget, stopSpeech } from '../speech'
  import { answerFeedback } from '../sfx'
  import Cigogne from '../Cigogne.svelte'
  import Stepper from './Stepper.svelte'
  import type { VendangeProgress } from './reprise'
  import nid from '../../assets/icones/nid.svg'
  import panier from '../../assets/minijeu/panier.svg'
  import { GRAPPES } from './vendange-art'
  import VulpScene from '../minijeu/VulpScene.svelte'
  import { jeuIcon } from '../minijeu/assets'
  const TEINTE = { p: 'none', r: 'hue-rotate(38deg) saturate(1.15)', g: 'hue-rotate(125deg) saturate(1.1)' } as const
  import { useMiniMusic } from '../miniMusic'
  import { eclatPourTon } from '../../engine/verdict-fx'
  import { eclatVerdict } from '../fx/verdict'

  let { rounds, resume, onsave, onend, onquit }: {
    rounds: VendangeRound[]
    resume?: VendangeProgress
    onsave?: (p: VendangeProgress) => void
    onend: (r: { misses: Record<string, number>; total: number; firstTry: number }) => void
    onquit: () => void
  } = $props()
  useMiniMusic('hop')

  const grapes = rounds.map((x, k) => ({ ...x, pos: GRAPPES[k], svg: `<img class="cl" src="${jeuIcon('grappe')}" alt="" width="92" height="92" style="filter:${TEINTE[GRAPPES[k][2]]}" />` }))
  // svelte-ignore state_referenced_locally
  const from = resume
  // svelte-ignore state_referenced_locally
  let queue = $state<number[]>(from ? [...from.queue] : rounds.map((_, k) => k))
  let gone = $state<number[]>([...(from?.gone ?? [])])
  let bad = $state<number | undefined>(undefined)
  let back = $state<number[]>([...(from?.back ?? [])])
  let busy = false
  let done = $state(false)
  let title = $state<Title | undefined>(undefined)
  let hint = $state('')
  const misses: Record<string, number> = { ...from?.misses }
  let stage = $state<HTMLElement | undefined>(undefined)
  let field = $state<HTMLElement | undefined>(undefined)
  let basketEl = $state<HTMLElement | undefined>(undefined)
  let flyer = $state<HTMLElement | undefined>(undefined)
  let flyerAt = $state('translate(20px, 4px)')
  const reduced = () => typeof document !== 'undefined' && (document.documentElement.classList.contains('reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches)
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, reduced() ? 0 : ms))
  let alive = true

  let target = $derived(queue.length ? grapes[queue[0]] : undefined)
  let filled = $derived(gone.length)

  function save(q: number[], g: number[]) {
    onsave?.({ queue: [...q], gone: [...g], back: [...back], misses: { ...misses } })
  }
  // Panier déjà plein au moment de quitter : on retrouve l'écran de fin.
  onMount(() => { if (!queue.length) finished() })
  function finished() {
    title = verdictTitle('juste', Object.keys(misses).length ? 0 : 99)
    done = true
  }

  function hear() { if (target) speakTarget(target.ro) }
  onMount(() => { setTimeout(() => { if (alive) hear() }, 400) })
  onDestroy(() => { alive = false; stopSpeech() })

  async function pick(k: number) {
    if (busy || done || !target || gone.includes(k)) return
    if (k === queue[0]) {
      busy = true
      hint = ''
      await recordJourAnswer({ itemId: target.itemId, exercise: 'qcm-rec', correct: true, answer: target.fr, expected: target.fr })
      // Dernière grappe d'un panier sans faute : le bandeau dit « Excellent », avec son son et ses confettis.
      answerFeedback('juste', queue.length === 1 && !Object.keys(misses).length ? 'excellent' : undefined)
      save(queue.slice(1), [...gone, k])
      const g = stage?.querySelector<HTMLElement>(`[data-k="${k}"]`)
      if (g && field && basketEl) {
        const gr = g.getBoundingClientRect(), fr = field.getBoundingClientRect(), br = basketEl.getBoundingClientRect()
        flyerAt = `translate(${gr.left - fr.left + gr.width / 2 - 27}px, ${gr.top - fr.top + 30}px)`
        await sleep(650)
        gone = [...gone, k]
        flyerAt = `translate(${br.left - fr.left + 10}px, ${br.top - fr.top - 30}px)`
        await sleep(650)
      } else gone = [...gone, k]
      flyerAt = 'translate(20px, 4px)'
      queue = queue.slice(1)
      if (!queue.length) finished()
      else if (alive) setTimeout(() => { if (alive) hear() }, 300)
      busy = false
    } else {
      const tg = target
      misses[tg.itemId] = (misses[tg.itemId] ?? 0) + 1
      bad = k
      hint = t('jeuVendange.pasMur')
      setTimeout(() => { if (bad === k) bad = undefined }, 450)
      await recordJourAnswer({ itemId: tg.itemId, exercise: 'qcm-rec', correct: false, answer: grapes[k].fr, expected: tg.fr })
      answerFeedback('presque')
      const q = queue[0]
      if (!back.includes(q)) back = [...back, q]
      queue = [...queue.slice(1), q]
      save(queue, gone)
      setTimeout(() => { if (alive) hear() }, 900)
    }
  }

  function finish() {
    stopSpeech()
    onend({ misses, total: rounds.length, firstTry: rounds.length - Object.keys(misses).length })
  }
</script>

<section class="jeu gf vendange">
  <Stepper phase={0} n={filled} total={rounds.length} {onquit} />

  <div class="stage" bind:this={stage}>
    <div class="bg"><VulpScene moment="nuit" /></div>
    {#each grapes as g, k}
      <button class="grape" data-k={k} class:gone={gone.includes(k)} class:bad={bad === k} class:ret={back.includes(k) && !gone.includes(k)}
        style="left:{g.pos[0]}%;top:{(g.pos[1] / 336) * 100}%;--rot:{g.pos[3]}deg" aria-label={g.fr} onclick={() => pick(k)}>
        {@html g.svg}<span class="th"></span><span class="tag2">{g.fr}</span>
      </button>
    {/each}
  </div>

  <div class="field" bind:this={field}>
    <img class="nid" src={nid} alt="" width="64" height="64" />
    {#if canSpeak()}
      <button class="speak" aria-label={t('jeuVendange.ecouterMot')} disabled={done} onclick={hear}>
        <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>
      </button>
    {:else}
      <span class="nospeak" lang={getTargetLang()}>{target?.ro}</span>
    {/if}
    <div class="pan" bind:this={basketEl}><img src={panier} alt="" width="72" height="72" /><span class="pcnt">{filled}/{rounds.length}</span></div>
    <div class="flyer" bind:this={flyer} style="transform:{flyerAt}"><Cigogne humeur={done ? 'fiere' : 'contente'} taille={54} /></div>
  </div>

  {#if done}
    <div class="feedback {title?.tone ?? 'juste'}" role="status" use:eclatVerdict={eclatPourTon(title?.tone ?? 'juste')}>
      <span class="v-title" lang={title?.lang}>{title?.text}</span>
      <span class="small13 muted">{t('jeuVendange.panierPlein', { n: rounds.length })}</span>
      <button class="btn block big-btn" onclick={finish}>{t('jeuVendange.continuer')}</button>
    </div>
  {:else}
    <p class="hint small13 muted" role="status">{hint || (canSpeak() ? t('jeuVendange.indiceEcoute') : t('jeuVendange.indiceLis'))}</p>
  {/if}
</section>

<style>
  .jeu { display: flex; flex-direction: column; gap: 10px; min-height: calc(100dvh - 40px - env(safe-area-inset-top)); padding-bottom: env(safe-area-inset-bottom); }
  .small13 { font-size: 13px; }
  .stage { position: relative; height: 336px; border-radius: 18px; overflow: hidden; background: #1b1210; flex: none; }
  .stage .bg { position: absolute; inset: 0; }
  /* Décor seul : Vulpita, à moitié cachée par les grappes, gênerait le jeu. Voile de nuit pour faire ressortir les étiquettes. */
  .stage .bg :global(:is(.vj-v, .vj-g, .vj-co)) { display: none; }
  .stage .bg::after { content: ''; position: absolute; inset: 0; background: rgb(12 14 36 / .38); }
  .stage .bg :global(.vscene) { aspect-ratio: auto !important; height: 100%; border-radius: 0; }
  .grape { position: absolute; width: 104px; margin-left: -52px; border: 0; background: none; padding: 0; cursor: pointer; color: inherit; font-family: inherit; transform-origin: 50% 0; animation: sway 3.6s ease-in-out infinite; display: flex; flex-direction: column; align-items: center; }
  .grape:nth-of-type(2n) { animation-delay: -1.3s; }
  .grape:nth-of-type(3n) { animation-delay: -2.4s; }
  .grape :global(.cl) { display: block; margin: 0 auto; transition: transform .15s; }
  .grape:active :global(.cl), .grape:active .tag2 { transform: scale(.95); }
  .grape .th { width: 2px; height: 8px; background: #c9b48a; margin-top: -1px; }
  .grape .tag2 { background: #e8d9b8; color: #2a1d14; font-weight: 800; font-size: 14px; line-height: 1.15; border-radius: 4px; padding: 8px 10px 11px; min-width: 92px; min-height: 48px; display: grid; place-items: center; box-shadow: 0 4px 0 #9c8458; position: relative; transform: rotate(var(--rot, 0deg)); transform-origin: 50% 0; }
  .grape .tag2::after { content: ''; position: absolute; left: 8px; right: 8px; bottom: 4px; height: 2px; background: repeating-linear-gradient(90deg, var(--accent-btn) 0 4px, transparent 4px 8px); }
  .grape:hover .tag2 { background: #f1e5c8; }
  .grape:focus-visible { outline: 3px solid var(--ocre); outline-offset: 3px; border-radius: 6px; }
  .grape.gone { opacity: 0; transform: scale(.3); transition: all .35s; pointer-events: none; }
  .grape.bad { animation: wob .4s; }
  .grape.bad :global(.cl) { filter: grayscale(.8); }
  .grape.bad .tag2 { background: #e3b0a4; }
  .grape.ret .tag2 { background: #f2cf86; box-shadow: 0 4px 0 #a9822f; }
  .stage :global(.ff) { animation: ffl 7s ease-in-out infinite; }
  .field { position: relative; height: 100px; flex: none; }
  .nid { position: absolute; left: 10px; bottom: 0; }
  .pan { position: absolute; right: 10px; bottom: 0; }
  .pan img { image-rendering: pixelated; display: block; }
  .pcnt { position: absolute; left: 0; right: 0; top: -16px; text-align: center; font-weight: 800; font-size: 14px; color: var(--ocre); }
  .flyer { position: absolute; left: 0; top: 0; transition: transform .55s cubic-bezier(.4, .1, .3, 1); z-index: 4; }
  .speak { position: absolute; left: 50%; top: 10px; margin-left: -39px; width: 78px; height: 78px; border-radius: 50%; border: 0; background: var(--accent-btn); box-shadow: none; display: grid; place-items: center; cursor: pointer; color: #fff; }
  .speak:active { transform: scale(.95); }
  .speak:disabled { opacity: .4; cursor: default; box-shadow: none; }
  .speak::after { content: ''; position: absolute; inset: -6px; border-radius: 50%; border: 3px solid var(--accent); opacity: 0; animation: ring 1.6s infinite; }
  .speak:disabled::after { display: none; }
  .nospeak { position: absolute; left: 50%; top: 24px; transform: translateX(-50%); font-family: var(--font-title); font-size: 28px; font-weight: 700; }
  .hint { margin: 0; text-align: center; min-height: 20px; }
  .big-btn { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; }
  @keyframes sway { 0%, 100% { transform: rotate(-1.2deg); } 50% { transform: rotate(1.2deg); } }
  @keyframes wob { 0%, 100% { transform: rotate(0); } 25% { transform: rotate(-8deg); } 75% { transform: rotate(8deg); } }
  @keyframes ring { 0% { transform: scale(.85); opacity: .7; } 100% { transform: scale(1.25); opacity: 0; } }
  @keyframes ffl { 0%, 100% { transform: translate(0, 0); opacity: .2; } 30% { transform: translate(10px, -14px); opacity: 1; } 60% { transform: translate(-8px, -6px); opacity: .5; } }
  @media (prefers-reduced-motion: reduce) { .grape, .grape.bad, .speak::after, .stage :global(.ff), .flyer { animation: none; transition: none; } }
  :global(.reduce-motion) .grape, :global(.reduce-motion) .grape.bad, :global(.reduce-motion) .speak::after, :global(.reduce-motion) .stage :global(.ff), :global(.reduce-motion) .flyer { animation: none; transition: none; }
</style>
