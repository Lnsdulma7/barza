<script lang="ts">
  import Cible from '../Cible.svelte'
  import { frNb } from '../../engine/histoires'
  import SignalerLien from '../signalement/SignalerLien.svelte'
  import { getTargetLang } from '../../engine/langs'
  import { t } from '../../i18n'
  import { allyShort } from '../../i18n/helpers'
  // S2-S5 · Exercices des mots du jour (maquettes validées) : écoute, paires, réplique à compléter,
  // FR → RO, remise en ordre. Pas de cœur perdu ici (session du jour). Chaque mot raté est noté.
  import { onDestroy, onMount, untrack } from 'svelte'
  import { chrono } from '../../engine/chrono'
  import { gradeText, normalize } from '../../engine/quiz'
  import type { CardItem } from '../../engine/packs'
  import { rubyParts } from '../../engine/ruby-lookup'
  import { LISTENING_KINDS, plainLine, type JourEx, type Scene } from '../../engine/jour'
  import { recordJourAnswer } from '../../db/jour-data'
  import { recordGramAnswer, recordLessonResult } from '../../db/grammar-data'
  import { RECALL_SIZE } from '../../engine/grammar'
  import { recordForm } from '../../db/conj-data'
  import { allySprite, speakAlly } from '../voyage/assets'
  import { canSpeak, speakTarget, stopSpeech } from '../speech'
  import { answerFeedback, feedback, pairFeedback } from '../sfx'
  import { centerOf, superFinal, supernova } from '../fx/boom'
  import ComboFete from '../xp/ComboFete.svelte'
  import { isComboMilestone } from '../../engine/praise'
  import { verdictTitle, type Title } from '../../engine/praise'
  import Stepper from './Stepper.svelte'
  import type { ExercicesProgress } from './reprise'
  import Consigne from '../Consigne.svelte'
  import { eclatPourTon } from '../../engine/verdict-fx'
  import { eclatVerdict } from '../fx/verdict'

  let { exercises, items, temps = 3, scene, silent = false, resume, onsave, onend, onquit }: {
    exercises: JourEx[]
    /** Temps de la barre : 2 = comprendre, 3 = construire. */
    temps?: 2 | 3
    /** Scène à revoir au besoin (temps « comprendre »). */
    scene?: Scene
    /** Mode silencieux ou « Je ne peux pas écouter » déjà dit : les exercices d'écoute sont écartés d'office. */
    silent?: boolean
    items: Map<string, CardItem>
    /** Reprise d'une session quittée : question en cours, erreurs, paires déjà trouvées. */
    resume?: ExercicesProgress
    onsave?: (p: ExercicesProgress) => void
    onend: (r: { missed: Set<string>; right: number; total: number; skipped: Set<string> }) => void
    onquit: () => void
  } = $props()

  // svelte-ignore state_referenced_locally
  const from = resume
  let i = $state(from?.i ?? 0)
  let ex = $derived<JourEx | undefined>(exercises[i])
  let picked = $state<number | undefined>(undefined)
  let showScene = $state(false)
  let typed = $state('')
  let almost = $state(false)
  // « Je ne peux pas écouter » : l'exercice est validé sans XP ni cœur, sans toucher à la mémorisation ; l'écoute est écartée pour la suite.
  // svelte-ignore state_referenced_locally
  let refused = from?.refused === true
  // svelte-ignore state_referenced_locally
  let noListen = silent || !canSpeak() || refused
  const skipped = new Set<string>(from?.skipped)
  let skippedCount = from?.skippedCount ?? 0
  let placed = $state<number[]>([])
  let verdict = $state<'juste' | 'faux' | undefined>(undefined)
  const missed = new Set<string>(from?.missed)
  let right = from?.right ?? 0
  const lessons: Record<string, [number, number]> = { ...from?.lessons }
  // Corrections variées (praise.ts, comme les quiz) : « Excellent » en violet à partir de 5 d'affilée.
  let combo = from?.combo ?? 0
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
  let pairsEl = $state<HTMLElement | undefined>(undefined)


  function listen(e: JourEx, slow = false) {
    if (e.kind !== 'ecoute' && e.kind !== 'dictee') return
    if (e.who && !slow) speakAlly(e.who, e.speak)
    else speakTarget(e.speak, { slower: slow })
  }

  // Nouvelle question : remise à zéro, chrono, écoute lancée d'office.
  $effect(() => {
    const e = exercises[i]
    if (!e) return
    picked = undefined
    showScene = false
    typed = ''
    almost = false
    placed = []
    verdict = undefined
    left = undefined
    found = []
    wrongPair = null
    pairMiss = false
    // Paires à moitié faites au moment de quitter : on les retrouve cochées.
    if (from && from.i === i && e.kind === 'paires') { found = [...from.found]; pairMiss = from.pairMiss }
    if (noListen && LISTENING_KINDS.includes(e.kind)) { untrack(() => skip(e)); return }
    chrono.start()
    if (e.kind === 'ecoute' || e.kind === 'dictee') setTimeout(() => { if (exercises[i] === e) listen(e) }, 250)
  })

  let ready = $derived.by(() => {
    if (!ex) return false
    if (ex.kind === 'ordre') return placed.length === ex.tiles.length
    if (ex.kind === 'paires') return false
    if (ex.kind === 'taper' || ex.kind === 'dictee' || (ex.kind === 'regle' && !ex.choices)) return typed.trim().length > 0
    return picked !== undefined
  })

  function expected(e: JourEx): string {
    if (e.kind === 'ordre') return e.words.join(' ')
    if (e.kind === 'paires') return ''
    if (e.kind === 'taper' || e.kind === 'dictee' || e.kind === 'regle') return e.answer
    return e.choices[e.answerIndex]
  }
  const EXERCISE: Record<Exclude<JourEx['kind'], 'regle'>, string> = { ecoute: 'qcm-rec', 'qcm-prod': 'qcm-prod', paires: 'qcm-rec', trous: 'trous', ordre: 'ordre', compr: 'qcm-rec', taper: 'taper', dictee: 'taper' }

  /** Garde l'avancement. Une question déjà corrigée (ou des paires complètes) reprend à la suivante. */
  function save() {
    const done = !!verdict
    onsave?.({ i: done ? i + 1 : i, right, missed: [...missed], skipped: [...skipped], skippedCount, refused, combo, found: done ? [] : [...found], pairMiss: done ? false : pairMiss, lessons })
  }
  async function finishAll() {
    // Assez de réponses sur une leçon : son rappel espacé est noté, comme dans Apprendre.
    for (const [id, [ok, n]] of Object.entries(lessons)) if (n >= RECALL_SIZE) await recordLessonResult(id, ok / n)
    onend({ missed, right, total: exercises.length - skippedCount, skipped: new Set(skipped) })
  }
  // Quitté juste après la dernière réponse : on enchaîne directement.
  onMount(() => { if (i >= exercises.length) finishAll() })

  const isAnswer = (e: JourEx, c: string, k: number) => (e.kind === 'regle' ? e.accepted.map(normalize).includes(normalize(c)) : 'answerIndex' in e && k === e.answerIndex)

  async function validate() {
    if (!ex || !ready || verdict || ex.kind === 'paires') return
    if (ex.kind === 'regle') return validateRule(ex)
    const typedKind = ex.kind === 'taper' || ex.kind === 'dictee'
    const grade = typedKind ? gradeText(typed, ex.accepted) : undefined
    const answer = typedKind ? typed.trim() : ex.kind === 'ordre' ? placed.map((k) => ex.tiles[k]).join(' ') : ex.choices[picked!]
    const ok = typedKind ? grade !== 'faux' : ex.kind === 'ordre' ? normalize(answer) === normalize(ex.words.join(' ')) : picked === ex.answerIndex
    almost = grade === 'presque'
    verdict = ok ? 'juste' : 'faux'
    setTitle(verdict)
    answerFeedback(verdict, title?.tone)
    if (ok) right++
    else missed.add(ex.itemId)
    save()
    await recordJourAnswer({ itemId: ex.itemId, exercise: EXERCISE[ex.kind], correct: ok, answer, expected: expected(ex), ms: chrono.take() })
  }

  /** Grammaire ou conjugaison : la réponse rejoint le suivi de la leçon ou du verbe, pas celui des mots. */
  async function validateRule(e: Extract<JourEx, { kind: 'regle' }>) {
    const answer = e.choices ? e.choices[picked!] : typed.trim()
    const grade = e.choices ? (e.accepted.map(normalize).includes(normalize(answer)) ? 'juste' : 'faux') : gradeText(answer, e.accepted)
    almost = grade === 'presque'
    verdict = grade === 'faux' ? 'faux' : 'juste'
    setTitle(verdict)
    answerFeedback(verdict, title?.tone)
    if (verdict === 'juste') right++
    if (e.source.type === 'gram') {
      const [ok, n] = lessons[e.source.lessonId] ?? [0, 0]
      lessons[e.source.lessonId] = [ok + (verdict === 'juste' ? 1 : 0), n + 1]
    }
    save()
    const ms = chrono.take()
    if (e.source.type === 'gram') await recordGramAnswer(e.source.question, grade, answer, new Date(), undefined, ms)
    else await recordForm({ verbId: e.source.verbId, tense: e.source.tense, expected: e.answer }, 'session', grade, answer, new Date(), undefined, ms)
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
      // Supernova entre les deux tuiles (v0.58) ; la dernière paire déclenche en plus la supernova géante.
      const btns = pairsEl?.querySelectorAll<HTMLElement>('.pair')
      const ta = btns?.[2 * l], tb = btns?.[2 * r + 1]
      if (ta && tb && pairsEl) {
        const A = centerOf(ta), B = centerOf(tb)
        supernova({ x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 }, found.length - 1)
        if (found.length === ex.pairs.length) {
          const c = centerOf(pairsEl), perfect = !pairMiss, grid = pairsEl
          setTimeout(() => superFinal(c, perfect, grid), 650)
        }
      }
      setTimeout(() => { if (justFound === l) justFound = undefined }, 900)
      // La voix dit le mot roumain une seule fois, au match (plus au toucher de la tuile).
      // Dernière paire : le son de fin d'exercice passe d'abord, la voix le suit sans être coupée.
      if (found.length === ex.pairs.length) {
        verdict = pairMiss ? 'faux' : 'juste'
        setTitle(verdict)
        if (!pairMiss) right++
        save()
        await answerFeedback(verdict, title?.tone)
        chrono.take()
      } else {
        save()
        void pairFeedback(found.length - 1)
      }
      speakTarget(pair.ro)
      await recordJourAnswer({ itemId: pair.itemId, exercise: 'qcm-rec', correct: true, answer: pair.fr, expected: pair.fr })
    } else {
      wrongPair = [l, r]
      pairMiss = true
      missed.add(pair.itemId)
      save()
      answerFeedback('faux')
      await recordJourAnswer({ itemId: pair.itemId, exercise: 'qcm-rec', correct: false, answer: ex.pairs[target].fr, expected: pair.fr })
      setTimeout(() => { wrongPair = null; left = undefined }, 650)
    }
  }

  /** Exercice d'écoute passé : ni vrai ni faux, rien n'est enregistré ; le mot n'avance pas dans la mémorisation. */
  function skip(e: JourEx) {
    noListen = true
    skippedCount++
    if (e.kind !== 'paires' && e.kind !== 'regle') skipped.add(e.itemId)
    chrono.take()
    next()
  }

  function next() {
    stopSpeech()
    if (i + 1 >= exercises.length) return finishAll()
    i += 1
    verdict = undefined
    found = []
    pairMiss = false
    save()
  }
  onDestroy(stopSpeech)

  function onKey(e: KeyboardEvent) {
    // Entrée sur un bouton (Écouter, « Je ne peux pas écouter »…) garde son rôle ; elle valide seulement depuis le champ ou la page.
    const tag = (e.target as HTMLElement | null)?.tagName
    if (e.key === 'Enter' && (tag === 'INPUT' || tag === 'BODY')) {
      e.preventDefault()
      if (verdict) next()
      else validate()
    }
  }
  const TITLES: Record<JourEx['kind'], () => string> = {
    taper: () => t('exercices.ecris'), dictee: () => t('exercices.ecoutEcris'),
    ecoute: () => t('exercices.ecouteChoisis'), 'qcm-prod': () => t('exercices.commentDit'), paires: () => t('exercices.associe'), trous: () => t('exercices.complete'), ordre: () => t('exercices.remets'), compr: () => t('exercices.comprends'), regle: () => t('exercices.complete'),
  }
</script>

<svelte:window onkeydown={onKey} />

<ComboFete {fire} />

{#if ex}
  <section class="ex gf">
    <Stepper phase={temps} n={i + (verdict ? 1 : 0)} total={exercises.length} onquit={onquit} />
    <Consigne text={ex.kind === 'regle' ? ex.consigne : ex.kind === 'ecoute' && ex.who ? t('exercices.ecouteEt', { nom: allyShort(ex.who) }) : TITLES[ex.kind]()} />
    <div class="corps" class:court={ex.kind === 'paires'}>

    {#if ex.kind === 'ecoute' || ex.kind === 'dictee'}
      <div class="listen-row">
        {#if ex.who}<img src={allySprite(ex.who, 'parle')} alt="" width="72" height="77" />{/if}
        {#if canSpeak()}
          <button class="big-listen" aria-label={t('exercices.ecouter')} onclick={() => listen(ex)}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>
          </button>
          <button class="slow" aria-label={t('exercices.lentAria')} onclick={() => listen(ex, true)}>{t('exercices.lent')}</button>
        {:else}
          <span lang={getTargetLang()} class="big"><Cible text={ex.speak} /></span>
        {/if}
      </div>
      {#if verdict}<p lang={getTargetLang()} class="said"><Cible text={ex.speak} /></p>{/if}
    {:else if ex.kind === 'taper'}
      <p class="big" class:mot={ex.prompt.length < 15} class:long={ex.prompt.length > 34}>{ex.prompt}</p>
    {:else if ex.kind === 'compr'}
      <div class="line">
        <div class="who"><img src={allySprite(ex.who, 'parle')} alt="" width="40" height="43" /><span>{allyShort(ex.who)}</span></div>
        <p class="bubble" lang={getTargetLang()}><Cible text={ex.ro} /></p>
      </div>
      {#if scene}
        <button class="link-scene" aria-expanded={showScene} onclick={() => (showScene = !showScene)}>{showScene ? t('exercices.cacherScene') : t('exercices.voirScene')}</button>
        {#if showScene}
          <ul class="scene-ref" lang={getTargetLang()}>
            {#each scene.lines as l}<li><b>{allyShort(l.who)}</b> <Cible text={plainLine(l.ro)} /></li>{/each}
          </ul>
        {/if}
      {/if}
    {:else if ex.kind === 'qcm-prod'}
      <p class="big" class:mot={ex.prompt.length < 15} class:long={ex.prompt.length > 34}>{ex.prompt}</p>
    {:else if ex.kind === 'regle'}
      <div class="line">
        <p class="bubble" lang={getTargetLang()}>{ex.before}{#if ex.trou}<span class="hole">{ex.choices && picked !== undefined ? ex.choices[picked] : ' '}</span>{ex.after}{/if}</p>
      </div>
      {#if ex.fr}<p class="muted small13">{frNb(ex.fr)}</p>{/if}
    {:else if ex.kind === 'trous'}
      {@const bouts = [ex.before, ex.choices[ex.answerIndex], ex.after]}
      {@const rubies = rubyParts(bouts.join(''), bouts)}
      <div class="line">
        {#if ex.who}
          <div class="who"><img src={allySprite(ex.who, 'pensif')} alt="" width="40" height="43" /><span>{allyShort(ex.who)}</span></div>
        {/if}
        <p class="bubble" lang={getTargetLang()}><Cible text={ex.before} ruby={rubies[0]} part="texte" /><span class="hole">{picked !== undefined ? ex.choices[picked] : ' '}</span><Cible text={ex.after} ruby={rubies[2]} part="texte" /></p>
      </div>
      <p class="muted small13 tr">{frNb(ex.fr)}</p>
    {:else if ex.kind === 'ordre'}
      <div class="line">
        {#if ex.who}<div class="who"><img src={allySprite(ex.who, 'content')} alt="" width="40" height="43" /><span>{allyShort(ex.who)}</span></div>{/if}
        <p class="prompt-fr">{frNb(ex.fr)}</p>
      </div>
    {/if}

    </div>

    {#if ex.kind === 'paires'}
      <div class="pairs" bind:this={pairsEl}>
        {#each ex.pairs as p, k}
          {@const r = ex.right[k]}
          <button class="pair" lang={getTargetLang()} class:ok={found.includes(k)} class:hit={justFound === k} class:sel={left === k} class:ko={wrongPair?.[0] === k}
            disabled={found.includes(k) || !!verdict} onclick={() => (left = k)}><Cible text={p.ro} /></button>
          <button class="pair" class:ok={found.includes(r)} class:hit={justFound === r} class:ko={wrongPair?.[1] === k}
            disabled={found.includes(r) || !!verdict} onclick={() => tapRight(k)}>{ex.pairs[r].fr}</button>
        {/each}
      </div>
    {:else if ex.kind === 'taper' || ex.kind === 'dictee' || (ex.kind === 'regle' && !ex.choices)}
      <input class="typed" class:ok={verdict === 'juste'} class:ko={verdict === 'faux'} lang={getTargetLang()} type="text" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="done"
        aria-label={t('exercices.tape')} placeholder={t('quiz.saisie.taReponse')} bind:value={typed} disabled={!!verdict} />
    {:else if ex.kind === 'ordre'}
      <div class="answer-line">
        {#each placed as k, pos}
          <button class="tile placed" lang={getTargetLang()} disabled={!!verdict} onclick={() => (placed = placed.filter((_, x) => x !== pos))}>{ex.tiles[k]}</button>
        {:else}
          <span class="muted small13">{t('exercices.toucheOrdre')}</span>
        {/each}
      </div>
      <div class="tiles">
        {#each ex.tiles as tile, k}
          <button class="tile" class:used={placed.includes(k)} lang={getTargetLang()} disabled={placed.includes(k) || !!verdict} onclick={() => (placed = [...placed, k])}>{tile}</button>
        {/each}
      </div>
    {:else}
      <div class="choices" role="radiogroup" aria-label={t('exercices.propositions')}>
        {#each ex.choices ?? [] as c, k}
          <button role="radio" aria-checked={picked === k} class="choice" lang={ex.kind === 'ecoute' || ex.kind === 'compr' ? undefined : 'ro'}
            class:sel={picked === k && !verdict} class:ok={!!verdict && isAnswer(ex, c, k)} class:ko={verdict === 'faux' && picked === k}
            disabled={!!verdict} onclick={() => (picked = k)}>{#if ex.kind === 'qcm-prod' || ex.kind === 'trous'}<Cible text={c} />{:else}{c}{/if}</button>
        {/each}
      </div>
    {/if}

    {#if verdict}
      <div class="feedback {title?.tone ?? verdict}" role="status" use:eclatVerdict={eclatPourTon(title?.tone ?? verdict, almost)}>
        <span class="v-title" lang={title?.lang}>{verdict === 'faux' && ex.kind === 'paires' ? t('exercices.toutesTrouvees') : (title?.text ?? '')}</span>
        {#if almost}<span class="small13">{t('exercices.presque')}</span>{/if}
        {#if verdict === 'faux' && ex.kind !== 'paires'}
          <span class="small13">{t('exercices.reponse')} <b lang={ex.kind === 'compr' ? undefined : 'ro'}>{expected(ex)}</b></span>
        {/if}
        {#if ex.kind === 'paires' && verdict === 'faux'}
          <span class="small13 muted">{t('exercices.ratesReviennent')}</span>
        {/if}
        <button class="btn block big-btn" onclick={next}>{t('exercices.continuer')}</button>
        <SignalerLien ctx={{ ecran: 'jour:' + ex.kind, itemId: 'itemId' in ex ? ex.itemId : undefined, prompt: 'prompt' in ex ? ex.prompt : undefined, attendu: expected(ex) || undefined, donnee: typed || undefined }} />
      </div>
    {:else if ex.kind !== 'paires'}
      <button class="btn block big-btn" disabled={!ready} onclick={validate}>{t('exercices.valider')}</button>
      {#if ex.kind === 'ecoute' || ex.kind === 'dictee'}
        <button class="skip" onclick={() => { refused = true; skip(ex!) }}>{t('exercices.nePeuxEcouter')}</button>
      {/if}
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
  .big-listen { width: 76px; height: 76px; border-radius: 999px; background: var(--accent-btn); border: 0; display: grid; place-items: center; box-shadow: none; cursor: pointer; }
  .big-listen:active { transform: scale(.95); }
  .slow { align-self: flex-end; width: 52px; height: 52px; border-radius: 999px; background: var(--surface-2); border: 0; color: var(--text-2); font-size: 12px; font-weight: 700; cursor: pointer; }
  .said { margin: 0; font-size: 18px; font-weight: 700; color: var(--ocre); text-align: center; }
  .line { display: flex; gap: 8px; align-items: flex-start; }
  .who { flex: none; width: 52px; display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 12px; color: var(--text-2); }
  .bubble { flex: 1; margin: 0; background: var(--surface-2); border: 0; border-radius: 10px; padding: 10px 12px; font-size: 17px; line-height: 1.5; }
  .hole { display: inline-block; min-width: 72px; border-bottom: 2px solid var(--ocre); color: var(--ocre); font-weight: 700; text-align: center; }
  .tr { margin: 0 0 0 60px; }
  .typed::placeholder { color: var(--text-2); }
  .skip { display: block; width: 100%; min-height: 48px; margin-top: 4px; background: none; border: 0; padding: 8px 0 0; color: var(--text); font: inherit; font-size: 15px; font-weight: 600; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; cursor: pointer; }
  .typed { width: 100%; min-height: 56px; padding: 12px 16px; background: var(--surface); color: var(--text); border: 1px solid color-mix(in srgb, var(--text) 45%, transparent); border-radius: 20px; font: inherit; font-size: 18px; font-weight: 600; box-sizing: border-box; }
  .typed:focus-visible { outline: 2px solid var(--ocre); outline-offset: 2px; }
  .typed.ok { border-color: var(--juste); }
  .typed.ko { border-color: var(--accent-soft); }
  .link-scene { align-self: flex-start; min-height: 44px; background: none; border: 0; padding: 0 4px; color: var(--ocre); font: inherit; font-size: 14px; font-weight: 700; text-decoration: underline; cursor: pointer; }
  .scene-ref { margin: 0; padding: 10px 12px; list-style: none; display: flex; flex-direction: column; gap: 6px; background: var(--surface); border-radius: 12px; font-size: 14px; line-height: 1.4; }
  .scene-ref b { color: var(--text-2); font-weight: 600; }
  .prompt-fr { flex: 1; margin: 0; font-size: 17px; font-weight: 600; padding-top: 10px; }
  .choices { display: flex; flex-direction: column; gap: 10px; }
  .choice{ width: 100%; min-height: 56px; text-align: left; padding: 12px 16px; background: transparent; color: var(--text); border: 1px solid var(--chip-line); border-radius: 20px; font-size: 16px; font-weight: 600; cursor: pointer; box-shadow: none; }
  .choice.sel{ background: color-mix(in srgb, var(--accent) 14%, var(--surface)); color: var(--accent-soft); border-color: color-mix(in srgb, var(--accent) 55%, transparent); }
  .choice.ok{ background: color-mix(in srgb, var(--juste) 24%, var(--surface)); color: var(--juste); }
  .choice.ko{ background: color-mix(in srgb, var(--accent) 22%, var(--surface)); color: var(--accent-soft); }
  .choice:disabled { cursor: default; }
  .pairs { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  /* Cartes vives (v0.58, choix de Léo) : blanches au repos, elles s'allument en or au toucher, puis passent au vert à la paire trouvée. */
  .pair { min-height: 58px; padding: 6px 8px; background: #fffdf8; color: #2a1d16; border: 0; border-radius: 12px; font-size: 15px; font-weight: 700; cursor: pointer; }
  :global(:root[data-theme="ivoire"]) .pair { box-shadow: inset 0 0 0 1.5px #e3d8c4; }
  .pair.sel { background: #ffc83d; color: #2a1d16; box-shadow: 0 0 0 3px #ffd96b, 0 0 24px 5px #ffd96b; animation: allume .4s cubic-bezier(.3, 1.6, .5, 1); }
  .pair.ok { background: #2f5e2c; color: #c6f0b8; box-shadow: none; }
  :global(:root[data-theme="ivoire"]) .pair.ok { background: #d9f3cb; color: #245c18; box-shadow: none; }
  .pair.ko { background: #e8574a; color: #fff; box-shadow: none; animation: shake .35s; }
  /* Match réussi : flash blanc, or lumineux, vert vif, puis le vert posé. */
  .pair.hit { animation: hit .8s ease-out; }
  @keyframes allume { 0% { transform: scale(1); filter: brightness(1.8); } 45% { transform: scale(1.08); filter: brightness(1.25); } 100% { transform: scale(1); filter: none; } }
  @keyframes hit {
    0% { transform: scale(1); }
    18% { transform: scale(1.16); background: #fff; color: #2a1d16; box-shadow: 0 0 0 3px #ffd96b, 0 0 34px 10px #ffd96b; }
    45% { transform: scale(.95); background: #58b83f; color: #fff; box-shadow: 0 0 22px 6px #58b83f; }
    80% { background: #58b83f; color: #fff; box-shadow: none; }
    100% { transform: scale(1); }
  }
  @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
  @media (prefers-reduced-motion: reduce) { .pair.hit, .pair.ko, .pair.sel { animation: none; } }
  :global(.reduce-motion) .pair.hit, :global(.reduce-motion) .pair.ko, :global(.reduce-motion) .pair.sel { animation: none; }
  .answer-line { min-height: 100px; border-bottom: 2px solid var(--line); display: flex; flex-wrap: wrap; gap: 8px; align-content: flex-start; padding-bottom: 8px; }
  .tiles { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .tile{ min-height: 46px; padding: 0 14px; border-radius: 999px; background: transparent; color: var(--text); border: 1px solid var(--chip-line); font-size: 16px; font-weight: 600; cursor: pointer; box-shadow: none; }
  .tile:disabled { opacity: .25; cursor: default; }
  .tile.placed{ background: color-mix(in srgb, var(--accent) 14%, var(--surface)); color: var(--accent-soft); border-color: color-mix(in srgb, var(--accent) 55%, transparent); }
  .big-btn { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; }
</style>
