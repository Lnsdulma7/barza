<script lang="ts">
  // S2-S5 · Exercices des mots du jour (maquettes validées) : écoute, paires, réplique à compléter,
  // FR → RO, remise en ordre. Pas de cœur perdu ici (session du jour). Chaque mot raté est noté.
  import { onDestroy } from 'svelte'
  import { chrono } from '../../engine/chrono'
  import { normalize } from '../../engine/quiz'
  import type { CardItem } from '../../engine/packs'
  import type { JourEx } from '../../engine/jour'
  import { recordJourAnswer } from '../../db/jour-data'
  import { allySprite, speakAlly } from '../voyage/assets'
  import { canSpeak, speakRo, stopSpeech } from '../speech'
  import { answerFeedback, feedback } from '../sfx'
  import ComboFete from '../xp/ComboFete.svelte'
  import { isComboMilestone } from '../../engine/praise'
  import { verdictTitle, type Title } from '../../engine/praise'
  import Stepper from './Stepper.svelte'
  import Consigne from '../Consigne.svelte'

  let { exercises, items, onend, onquit }: {
    exercises: JourEx[]
    items: Map<string, CardItem>
    onend: (r: { missed: Set<string>; right: number; total: number }) => void
    onquit: () => void
  } = $props()

  let i = $state(0)
  let ex = $derived<JourEx | undefined>(exercises[i])
  let picked = $state<number | undefined>(undefined)
  let placed = $state<number[]>([])
  let verdict = $state<'juste' | 'faux' | undefined>(undefined)
  const missed = new Set<string>()
  let right = 0
  // Corrections variées (praise.ts, comme les quiz) : « Excellent » en violet à partir de 5 d'affilée.
  let combo = 0
  let title = $state<Title | undefined>(undefined)
  let fire = $state<{ n: number; id: number } | null>(null)
  function setTitle(v: 'juste' | 'faux') {
    combo = v === 'juste' ? combo + 1 : 0
    title = verdictTitle(v, combo)
    // v0.16.3 : la session du jour fête aussi les séries (Barza au centre, vibration du combo).
    if (isComboMilestone(combo)) {
      fire = { n: combo, id: i }
      feedback('combo')
    }
  }
  // Paires : gauche choisie, paires trouvées (indices), erreur affichée brièvement.
  let left = $state<number | undefined>(undefined)
  let found = $state<number[]>([])
  /** Paire qui vient d'être trouvée : rebond et couleur vive avant de passer en grisé (v0.16.3). */
  let justFound = $state<number | undefined>(undefined)
  let wrongPair = $state<[number, number] | null>(null)
  let pairMiss = false

  const SHORT: Record<string, string> = { andrei: 'Andrei', bunica: 'Bunica', cumatra: 'Tania', nicu: 'Nea Nicu', lilia: 'Lilia', nanas: 'Nașul' }

  function listen(e: JourEx, slow = false) {
    if (e.kind !== 'ecoute') return
    if (e.who && !slow) speakAlly(e.who, e.speak)
    else speakRo(e.speak, { slower: slow })
  }

  // Nouvelle question : remise à zéro, chrono, écoute lancée d'office.
  $effect(() => {
    const e = exercises[i]
    if (!e) return
    picked = undefined
    placed = []
    verdict = undefined
    left = undefined
    found = []
    wrongPair = null
    pairMiss = false
    chrono.start()
    if (e.kind === 'ecoute') setTimeout(() => { if (exercises[i] === e) listen(e) }, 250)
  })

  let ready = $derived.by(() => {
    if (!ex) return false
    if (ex.kind === 'ordre') return placed.length === ex.tiles.length
    if (ex.kind === 'paires') return false
    return picked !== undefined
  })

  function expected(e: JourEx): string {
    if (e.kind === 'ordre') return e.words.join(' ')
    if (e.kind === 'paires') return ''
    return e.choices[e.answerIndex]
  }
  const EXERCISE: Record<JourEx['kind'], string> = { ecoute: 'qcm-ro-fr', 'qcm-fr-ro': 'qcm-fr-ro', paires: 'qcm-ro-fr', trous: 'trous', ordre: 'ordre' }

  async function validate() {
    if (!ex || !ready || verdict || ex.kind === 'paires') return
    const answer = ex.kind === 'ordre' ? placed.map((k) => ex.tiles[k]).join(' ') : ex.choices[picked!]
    const ok = ex.kind === 'ordre' ? normalize(answer) === normalize(ex.words.join(' ')) : picked === ex.answerIndex
    verdict = ok ? 'juste' : 'faux'
    setTitle(verdict)
    answerFeedback(verdict, title?.tone)
    if (ok) right++
    else missed.add(ex.itemId)
    await recordJourAnswer({ itemId: ex.itemId, exercise: EXERCISE[ex.kind], correct: ok, answer, expected: expected(ex), ms: chrono.take() })
  }

  async function tapRight(r: number) {
    if (!ex || ex.kind !== 'paires' || left === undefined || found.includes(left)) return
    const l = left
    const target = ex.right[r]
    const pair = ex.pairs[l]
    if (target === l) {
      found = [...found, l]
      left = undefined
      justFound = l
      setTimeout(() => { if (justFound === l) justFound = undefined }, 900)
      // La voix dit le mot roumain une seule fois, au match (plus au toucher de la tuile).
      // Dernière paire : le son de fin d'exercice passe d'abord, la voix le suit sans être coupée.
      if (found.length === ex.pairs.length) {
        verdict = pairMiss ? 'faux' : 'juste'
        setTitle(verdict)
        if (!pairMiss) right++
        await answerFeedback(verdict, title?.tone)
        chrono.take()
      } else feedback('paire')
      speakRo(pair.ro)
      await recordJourAnswer({ itemId: pair.itemId, exercise: 'qcm-ro-fr', correct: true, answer: pair.fr, expected: pair.fr })
    } else {
      wrongPair = [l, r]
      pairMiss = true
      missed.add(pair.itemId)
      answerFeedback('faux')
      await recordJourAnswer({ itemId: pair.itemId, exercise: 'qcm-ro-fr', correct: false, answer: ex.pairs[target].fr, expected: pair.fr })
      setTimeout(() => { wrongPair = null; left = undefined }, 650)
    }
  }

  function next() {
    stopSpeech()
    if (i + 1 >= exercises.length) onend({ missed, right, total: exercises.length })
    else i += 1
  }
  onDestroy(stopSpeech)

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (verdict) next()
      else validate()
    }
  }
  const TITLES: Record<JourEx['kind'], string> = {
    ecoute: 'Écoute et choisis', 'qcm-fr-ro': 'Comment dit-on en roumain ?', paires: 'Associe les paires', trous: 'Complète la réplique', ordre: 'Remets dans l’ordre',
  }
</script>

<svelte:window onkeydown={onKey} />

<ComboFete {fire} />

{#if ex}
  <section class="ex">
    <Stepper phase={2} n={i + (verdict ? 1 : 0)} total={exercises.length} onquit={onquit} />
    <Consigne text={ex.kind === 'ecoute' && ex.who ? `Écoute ${SHORT[ex.who]} et choisis` : TITLES[ex.kind]} />

    {#if ex.kind === 'ecoute'}
      <div class="listen-row">
        {#if ex.who}<img src={allySprite(ex.who, 'parle')} alt="" width="72" height="77" />{/if}
        {#if canSpeak()}
          <button class="big-listen" aria-label="Écouter" onclick={() => listen(ex)}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>
          </button>
          <button class="slow" aria-label="Écouter lentement" onclick={() => listen(ex, true)}>lent</button>
        {:else}
          <span lang="ro" class="big">{ex.speak}</span>
        {/if}
      </div>
      {#if verdict}<p lang="ro" class="said">{ex.speak}</p>{/if}
    {:else if ex.kind === 'qcm-fr-ro'}
      <p class="big">{ex.prompt}</p>
    {:else if ex.kind === 'trous'}
      <div class="line">
        {#if ex.who}
          <div class="who"><img src={allySprite(ex.who, 'pensif')} alt="" width="40" height="43" /><span>{SHORT[ex.who]}</span></div>
        {/if}
        <p class="bubble" lang="ro">{ex.before}<span class="hole">{picked !== undefined ? ex.choices[picked] : ' '}</span>{ex.after}</p>
      </div>
      <p class="muted small13 tr">{ex.fr}</p>
    {:else if ex.kind === 'ordre'}
      <div class="line">
        {#if ex.who}<div class="who"><img src={allySprite(ex.who, 'content')} alt="" width="40" height="43" /><span>{SHORT[ex.who]}</span></div>{/if}
        <p class="prompt-fr">{ex.fr}</p>
      </div>
    {/if}

    <div class="spacer"></div>

    {#if ex.kind === 'paires'}
      <p class="muted small13">Touche un mot roumain, puis sa traduction.</p>
      <div class="pairs">
        {#each ex.pairs as p, k}
          {@const r = ex.right[k]}
          <button class="pair" lang="ro" class:ok={found.includes(k)} class:hit={justFound === k} class:sel={left === k} class:ko={wrongPair?.[0] === k}
            disabled={found.includes(k) || !!verdict} onclick={() => (left = k)}>{p.ro}</button>
          <button class="pair" class:ok={found.includes(r)} class:hit={justFound === r} class:ko={wrongPair?.[1] === k}
            disabled={found.includes(r) || !!verdict} onclick={() => tapRight(k)}>{ex.pairs[r].fr}</button>
        {/each}
      </div>
    {:else if ex.kind === 'ordre'}
      <div class="answer-line">
        {#each placed as k, pos}
          <button class="tile placed" lang="ro" disabled={!!verdict} onclick={() => (placed = placed.filter((_, x) => x !== pos))}>{ex.tiles[k]}</button>
        {:else}
          <span class="muted small13">Touche les mots dans l'ordre.</span>
        {/each}
      </div>
      <div class="tiles">
        {#each ex.tiles as t, k}
          <button class="tile" lang="ro" disabled={placed.includes(k) || !!verdict} onclick={() => (placed = [...placed, k])}>{t}</button>
        {/each}
      </div>
    {:else}
      <div class="choices" role="radiogroup" aria-label="Propositions">
        {#each ex.choices as c, k}
          <button role="radio" aria-checked={picked === k} class="choice" lang={ex.kind === 'ecoute' ? undefined : 'ro'}
            class:sel={picked === k && !verdict} class:ok={!!verdict && k === ex.answerIndex} class:ko={verdict === 'faux' && picked === k}
            disabled={!!verdict} onclick={() => (picked = k)}>{c}</button>
        {/each}
      </div>
    {/if}

    {#if verdict}
      <div class="feedback {title?.tone ?? verdict}" role="status">
        <span class="v-title" lang={title?.lang}>{verdict === 'faux' && ex.kind === 'paires' ? 'Toutes trouvées' : (title?.text ?? '')}</span>
        {#if verdict === 'faux' && ex.kind !== 'paires'}
          <span class="small13">Réponse : <b lang="ro">{expected(ex)}</b></span>
        {/if}
        {#if ex.kind === 'paires' && verdict === 'faux'}
          <span class="small13 muted">Les mots ratés reviendront bientôt dans tes révisions.</span>
        {/if}
        <button class="btn block big-btn" onclick={next}>Continuer</button>
      </div>
    {:else if ex.kind !== 'paires'}
      <button class="btn block big-btn" disabled={!ready} onclick={validate}>Valider</button>
    {/if}
  </section>
{/if}

<style>
  .ex { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 40px - env(safe-area-inset-top)); padding-bottom: env(safe-area-inset-bottom); }
  .small13 { font-size: 13px; }
  .center { text-align: center; }
  .spacer { flex: 1; }
  /* Proposition B (2026-12-12) : la question seule, grande et centrée sous la bulle de Barza. */
  .big { font-family: var(--font-title); font-size: 32px; font-weight: 700; margin: 10px 0 0; text-align: center; }
  .listen-row { display: flex; align-items: center; justify-content: center; gap: 14px; padding-top: 8px; }
  .listen-row img, .who img { image-rendering: pixelated; }
  .big-listen { width: 76px; height: 76px; border-radius: 999px; background: var(--accent-btn); border: 0; display: grid; place-items: center; box-shadow: 0 4px 0 rgba(0,0,0,.35); cursor: pointer; }
  .slow { align-self: flex-end; width: 52px; height: 52px; border-radius: 999px; background: var(--surface-2); border: 1px solid var(--line); color: var(--text-2); font-size: 12px; font-weight: 700; cursor: pointer; }
  .said { margin: 0; font-size: 18px; font-weight: 700; color: var(--ocre); text-align: center; }
  .line { display: flex; gap: 8px; align-items: flex-start; }
  .who { flex: none; width: 52px; display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 10.5px; color: var(--text-2); }
  .bubble { flex: 1; margin: 0; background: var(--surface-2); border: 1px solid var(--line); border-radius: 12px; padding: 10px 12px; font-size: 17px; line-height: 1.5; }
  .hole { display: inline-block; min-width: 72px; border-bottom: 2px solid var(--ocre); color: var(--ocre); font-weight: 700; text-align: center; }
  .tr { margin: 0 0 0 60px; }
  .prompt-fr { flex: 1; margin: 0; font-size: 17px; font-weight: 600; padding-top: 10px; }
  .choices { display: flex; flex-direction: column; gap: 10px; }
  .choice { width: 100%; min-height: 56px; text-align: left; padding: 12px 16px; background: var(--surface); color: var(--text); border: 2px solid var(--line); border-radius: 10px; font-size: 16px; font-weight: 600; cursor: pointer; }
  .choice.sel { background: var(--surface-2); border-color: var(--ocre); }
  .choice.ok { border-color: var(--juste); }
  .choice.ko { border-color: var(--accent); }
  .choice:disabled { cursor: default; }
  .pairs { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .pair { min-height: 58px; padding: 6px 8px; background: var(--surface); color: var(--text); border: 2px solid var(--line); border-radius: 10px; font-size: 15px; font-weight: 600; cursor: pointer; }
  .pair.sel { border-color: var(--ocre); background: var(--surface-2); }
  .pair.ok { opacity: .45; border-color: color-mix(in srgb, var(--juste) 45%, var(--line)); }
  .pair.ko { border-color: var(--accent); animation: shake .35s; }
  /* Match réussi : la tuile saute, passe au vert vif, puis s'efface en grisé. */
  .pair.hit { opacity: 1; animation: hit .9s ease-out; }
  @keyframes hit {
    0% { transform: scale(1); background: var(--surface); }
    25% { transform: scale(1.12) translateY(-4px); background: var(--juste); border-color: var(--juste); color: #12200f; box-shadow: 0 0 18px color-mix(in srgb, var(--juste) 60%, transparent); }
    45% { transform: scale(.96); background: var(--juste); color: #12200f; }
    65% { transform: scale(1.03); background: color-mix(in srgb, var(--juste) 70%, var(--surface)); border-color: var(--juste); color: #12200f; }
    100% { transform: scale(1); opacity: .45; }
  }
  @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
  @media (prefers-reduced-motion: reduce) { .pair.hit, .pair.ko { animation: none; } }
  :global(.reduce-motion) .pair.hit, :global(.reduce-motion) .pair.ko { animation: none; }
  .answer-line { min-height: 100px; border-bottom: 2px solid var(--line); display: flex; flex-wrap: wrap; gap: 8px; align-content: flex-start; padding-bottom: 8px; }
  .tiles { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .tile { min-height: 44px; padding: 0 14px; border-radius: 10px; background: var(--surface); color: var(--text); border: 1px solid var(--line); border-bottom-width: 3px; font-size: 16px; font-weight: 600; cursor: pointer; }
  .tile:disabled { opacity: .25; cursor: default; }
  .tile.placed { background: var(--surface-2); border-color: var(--ocre); opacity: 1; }
  .feedback { display: flex; flex-direction: column; gap: 8px; background: var(--surface); border: 1px solid var(--line); border-top: 4px solid var(--juste); border-radius: 14px; padding: 14px 16px; }
  .feedback.faux { border-top-color: var(--accent); }
  .v-title { font-size: 17px; font-weight: 700; color: var(--juste); }
  .feedback.faux .v-title { color: var(--accent); }
  .feedback.excellent { border-top-color: var(--excellent); border-color: color-mix(in srgb, var(--excellent) 55%, var(--line)); }
  .feedback.excellent .v-title { color: var(--excellent); }
  .big-btn { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; box-shadow: 0 4px 0 rgba(0,0,0,.35); }
</style>
