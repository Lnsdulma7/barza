<script lang="ts">
  import SignalerLien from '../signalement/SignalerLien.svelte'
  import { getTargetLang } from '../../engine/langs'
  import { avecPrenom } from '../compte/etat.svelte'
  import { t } from '../../i18n'
  import { tx, type Localized } from '../../engine/langs'
  import SonIcone from '../SonIcone.svelte'
  // Une « marche » d'Aujourd'hui › Apprendre (lot 19, maquettes PA-A1 à PA-A3 validées) : la notion en une phrase (Regarder),
  // puis 6 exercices qui montent doucement (Avec aide, Tout seul), puis Bravo. Chaque erreur coûte un cœur (choix de Léo).
  import { onMount } from 'svelte'
  import { useMiniMusic } from '../miniMusic'
  import { chrono } from '../../engine/chrono'
  import { verdictTitle, type Title } from '../../engine/praise'
  import {
    answerRun, conjPattern, conjQuestions, fill, gradeMarche, gramQuestions, ladderStep, passFor, startRun,
    type ConjMarche, type GramMarche, type MarcheQ, type MarcheRun,
  } from '../../engine/marches'
  import { seededRng, type Verdict } from '../../engine/quiz'
  import { loadConjContext } from '../../db/conj-data'
  import { bumpChemin, recordJourAnswer } from '../../db/jour-data'
  import { loseHeart } from '../../db/hearts-data'
  import { MARCHE_BY_ID, markMarchePassed, nextMarcheOf } from '../../db/marches-data'
  import type { LessonItem, LessonScene, LessonStep, VerbItem } from '../../engine/content-types'
  import Cigogne from '../Cigogne.svelte'
  import Combo from '../xp/Combo.svelte'
  import XpFin from '../xp/XpFin.svelte'
  import PerteCoeur from '../coeurs/PerteCoeur.svelte'
  import CoeursFin from '../coeurs/CoeursFin.svelte'
  import CoeursLigne from '../coeurs/CoeursLigne.svelte'
  import PlusDeCoeurs from '../coeurs/PlusDeCoeurs.svelte'
  import DefiEssais from './DefiEssais.svelte'
  import EncouragementPage from '../EncouragementPage.svelte'
  import { choixAlignes } from '../fx/choix'
  import ExplicationSheet from './ExplicationSheet.svelte'
  import { glossData } from '../../engine/gloss'
  import fichesFile from '../../../content/conjugaisons/fiches-temps.json'
  import { loadLesson } from '../../db/grammar-data'
  import { shouldEncourage } from '../../engine/encouragement'
  import { heartsLive } from '../coeurs/store'
  import { allySprite, speakAlly } from '../voyage/assets'
  import { canSpeak, speakTarget, stopSpeech } from '../speech'
  import { answerFeedback, feedback } from '../sfx'
  import { endFlow, inFlow, startConj } from './apprendre'
  import { go } from '../router.svelte'
  import { eclatPourTon } from '../../engine/verdict-fx'
  import { eclatVerdict } from '../fx/verdict'

  let { marcheId }: { marcheId: string } = $props()

  const m = MARCHE_BY_ID.get(marcheId)
  const isConj = !!m && 'tense' in m
  const LETTERS = ['ă', 'â', 'î', 'ș', 'ț']

  let loading = $state(true)
  let verbs = $state<Map<string, VerbItem>>(new Map())
  let intro = $state(true)
  let run = $state<MarcheRun>(startRun([]))
  let picked = $state<string | undefined>(undefined)
  let typed = $state('')
  let verdict = $state<Verdict | undefined>(undefined)
  let title = $state<Title | undefined>(undefined)
  let given = $state('')
  let reste = $state<number | undefined>(undefined)
  let lost = $state(0)
  let gate = $state(false)
  let confirmExit = $state(false)
  let since = $state(new Date())
  let ended = $state(false)
  let passed = $state(false)
  let tries = 0
  // Format « Autrement » : tuiles posées (remets en ordre) et cases du tableau.
  let placed = $state<number[]>([])
  let cellTyped = $state<string[]>([])
  let focusCell = $state(0)
  let shown = $state(0)
  // Feuille « Comprendre pourquoi » (option E1, 2026-12-22) : le contenu vient de la notion
  // (leçon de grammaire ou fiche du temps), jamais de l'exercice.
  let explication = $state(false)
  let lesson = $state<LessonItem | undefined>(undefined)
  // La leçon n'est lue qu'à la première ouverture de la feuille : lire tous les packs coûte cher,
  // et la plupart des marches se font sans jamais l'ouvrir.
  async function openExplication() {
    if (!isConj && m && !lesson) lesson = await loadLesson((m as GramMarche).lesson)
    explication = true
  }
  function closeExplication() {
    explication = false
    stopSpeech()
  }

  let q = $derived<MarcheQ | undefined>(run.queue[0])
  let blanks = $derived((q?.cells ?? []).map((c, i) => ({ c, i })).filter((x) => x.c.blank))
  let ready = $derived(
    !!q && (q.kind === 'order' ? placed.length > 0
      : q.kind === 'table' ? blanks.every((_, k) => (cellTyped[k] ?? '').trim().length > 0)
      : q.choices ? picked !== undefined : typed.trim().length > 0),
  )
  let step = $derived(ladderStep(q, intro))
  let ladderNames = $derived([t('marche.regarder'), t('marche.avecAide'), t('marche.toutSeul'), t('marche.autrement'), t('marche.bravo')])
  // Mots courts pour tenir sur une ligne à 320 px ; les mots complets restent dans l'aria-label.
  let ladderShort = $derived([t('marche.voir'), t('marche.aide'), t('marche.seul'), t('marche.varier'), t('marche.bravo')])
  const KIND_KEYS = { order: 'marche.ordre', error: 'marche.erreur', tense: 'marche.temps', table: 'marche.tableau' } as const
  const kindLabel = (k: keyof typeof KIND_KEYS) => t(KIND_KEYS[k])
  const flow = inFlow()
  useMiniMusic('hop')

  onMount(async () => {
    since = new Date()
    if (isConj) verbs = (await loadConjContext()).byId
    build()
    loading = false
  })

  /** Fiche du temps (conjugaison) : même matière pédagogique que l'onglet Apprendre. */
  const FICHES = glossData(fichesFile).fiches as Record<string, {
    idee?: Localized; etapes?: LessonStep[]; retenir?: Localized; scene?: LessonScene; exemples?: { ro: string; fr: string }[]
  }>
  let fiche = $derived(isConj && m ? FICHES[(m as ConjMarche).tense] : undefined)
  let explicationTitre = $derived(tx(m?.title) || t('explication.titreDefaut'))
  /** Bonne réponse à montrer (encadré de verdict et rappel de la feuille). */
  /** Toutes les questions du premier passage sont faites : on est dans les deuxièmes essais. */
  let enRattrapage = $derived(run.retryQueued > 0 && (q?.retry ?? false))
  let attendu = $derived(q ? (q.solution ?? fill(q.ro, q.answer)) : '')
  /** Réponse donnée remise dans la phrase, pour qu'elle se compare à `attendu` (revue UX/UI). */
  let donne = $derived(q && given ? fill(q.ro, given.split('|').join(' ')) : '')
  let explicationExemples = $derived(
    isConj
      ? (fiche?.exemples ?? []).map((e) => ({ text: e.ro, fr: e.fr }))
      : (lesson?.examples ?? []),
  )

  function build() {
    if (!m) return
    const rng = seededRng(Date.now() + tries++)
    run = startRun(isConj ? conjQuestions(m as ConjMarche, verbs, rng) : gramQuestions(m as GramMarche, rng))
    intro = true
    ended = false
    reset()
  }
  function reset() {
    picked = undefined
    typed = ''
    placed = []
    cellTyped = []
    focusCell = 0
    verdict = undefined
    explication = false
    title = undefined
    given = ''
    reste = undefined
  }

  $effect(() => { if (!loading && q && !intro && !verdict && $heartsLive && $heartsLive.count <= 0) gate = true })
  $effect(() => { if (q && !intro) chrono.start() })

  async function validate(giveUp = false) {
    if (!q || verdict || (!ready && !giveUp)) return
    const answer = giveUp ? '' : q.kind === 'order' ? placed.map((i) => q!.tiles![i]).join(' ') : q.kind === 'table' ? blanks.map((_, k) => (cellTyped[k] ?? '').trim()).join('|') : q.choices ? picked! : typed
    verdict = giveUp ? 'faux' : gradeMarche(q, answer)
    given = answer
    title = verdictTitle(verdict, verdict === 'juste' ? run.combo + 1 : 0, { gaveUp: giveUp })
    answerFeedback(verdict, title.tone)
    if (verdict === 'faux') {
      lost += 1
      reste = await loseHeart()
    }
    await recordJourAnswer({ itemId: q.itemId, exercise: q.exercise, correct: verdict !== 'faux', answer, expected: q.answer, ms: chrono.take() })
  }

  let cheered = false
  let cheer = $state(false)
  /** Page de défi des deuxièmes essais : une seule fois par marche, à partir de 2 exercices à reprendre. */
  let defi = $state(0)
  let defiVu = false
  function endCheer() {
    cheer = false
    chrono.start() // le temps de réflexion ne compte qu'à partir d'ici
  }

  async function next() {
    if (!verdict) return
    stopSpeech()
    run = answerRun(run, verdict)
    reset()
    // Les deuxièmes essais commencent : Barza lance le défi, et prend la place de l'encouragement.
    if (!defiVu && run.retryQueued >= 2 && (run.queue[0]?.retry ?? false)) {
      defiVu = true
      cheered = true
      defi = run.retryQueued
    } else if (run.queue.length && shouldEncourage(run.answered, run.total, cheered)) {
      // Aux trois quarts de la marche, une seule fois : Barza encourage (pas de gain).
      cheered = true
      cheer = true
    }
    if (!run.queue.length) {
      ended = true
      feedback('fin')
      passed = run.firstTry >= passFor(run.total)
      if (passed && m) await markMarchePassed(m.id)
      // Une marche terminée avance le chemin du jour (comme une leçon ou une conjugaison).
      await bumpChemin('apprendre')
    }
  }

  function insertLetter(l: string) {
    if (q?.kind === 'table') cellTyped[focusCell] = (cellTyped[focusCell] ?? '') + l
    else typed += l
  }
  function toggleTile(i: number) {
    placed = placed.includes(i) ? placed.filter((x) => x !== i) : [...placed, i]
  }

  function onKey(e: KeyboardEvent) {
    // La feuille d'explication a la main sur le clavier : sinon Échap ouvrirait « Quitter cette marche ? »
    // et Entrée passerait à la question suivante derrière la feuille.
    if (explication || cheer || confirmExit || loading || ended) return
    if (e.key === 'Enter') {
      e.preventDefault()
      if (intro) intro = false
      else if (verdict) next()
      else validate()
    } else if (e.key === 'Escape') confirmExit = true
  }

  function quit() {
    endFlow()
    go('accueil')
  }
  async function again() {
    if (m) go('accueil', `marche/${(await nextMarcheOf(isConj ? 'conj' : 'gram')).id}`)
  }
  function listenIntro() {
    if (m) speakAlly(m.ex.who, m.ex.ro)
  }
  let pattern = $derived(isConj && m ? conjPattern(verbs.get((m as ConjMarche).verbs[0])!, m as ConjMarche) : [])
  let patternVerb = $derived(isConj && m ? verbs.get((m as ConjMarche).verbs[0]) : undefined)
  $effect(() => { shown = run.total ? Math.min(run.answered, run.total) : 0 })
</script>

<svelte:window onkeydown={onKey} />

{#snippet ladder()}
  <div class="ladder" class:dim={enRattrapage} aria-label={t('marche.etapeAria', { etape: ladderNames[step] })}>
    {#each ladderNames as l, i}
      <span class="rung" class:done={i < step} class:cur={i === step} aria-label={l}>{ladderShort[i]}</span>
    {/each}
  </div>
{/snippet}

{#snippet top()}
  <div class="top">
    {#if enRattrapage}
      <!-- Deuxième essai : la même jauge, découpée en un cran par question à reprendre (choix de Léo). -->
      <div
        class="progress seg"
        class:dense={run.retryQueued > 6}
        role="progressbar"
        aria-label={t('marche.deuxiemeEssai')}
        aria-valuemin="0"
        aria-valuemax={run.retryQueued}
        aria-valuenow={run.retries.length}
        aria-valuetext={t('marche.jaugeEssai', {
          repris: run.retries.filter((r) => r === 'ok').length,
          manques: run.retries.filter((r) => r === 'ko').length,
          restants: run.retryQueued - run.retries.length,
        })}
      >
        {#each { length: run.retryQueued } as _, i}
          <span class="cran" class:ok={run.retries[i] === 'ok'} class:ko={run.retries[i] === 'ko'} class:cur={i === run.retries.length}></span>
        {/each}
      </div>
      <!-- Pas de compteur ici : les crans comptent déjà, et un « 0/3 » après « 8/10 » se lit comme une régression. -->
      <span class="phase">{t('marche.deuxiemeEssai')}</span>
    {:else}
      <div class="progress" role="progressbar" aria-label={t('commun.progression')} aria-valuemin="0" aria-valuemax={run.total} aria-valuenow={shown}>
        <div style:width="{(shown / Math.max(1, run.total)) * 100}%"></div>
      </div>
      <span class="count">{shown}/{run.total}</span>
    {/if}
    <button class="icon" aria-label={t('commun.quitter')} onclick={() => (confirmExit = true)}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
  </div>
  <div class="ctx">
    <div class="ctx-meta">
      <span class="ctx-kind">{t('marche.contexte', { type: isConj ? t('marche.conjugaison') : t('marche.grammaire') })}{m?.level ? ` · ${m.level}` : ''}</span>
      {#if $heartsLive}<CoeursLigne count={$heartsLive.count} size={14} />{/if}
    </div>
    <h2 class="ctx-title">{tx(m?.title)}</h2>
  </div>
{/snippet}

{#if !m}
  <section class="end"><h1>{t('marche.introuvable')}</h1><button class="btn block big" onclick={quit}>{t('commun.retour')}</button></section>
{:else if loading}
  <p class="muted center">{t('marche.preparation')}</p>
{:else if ended}
  <section class="end">
    <div class="end-head">
      <Cigogne humeur={passed ? 'fiere' : 'encourage'} taille={104} />
      <div class="end-title">
        <span lang={getTargetLang()} class="ocre bold">{avecPrenom(passed ? 'sessionJour.bravo' : 'sessionJour.bine')}</span>
        <h1>{passed ? t('marche.franchie') : t('marche.aRefaire')}</h1>
        <span class="score">{t('marche.reussites', { n: run.firstTry, total: run.total })}</span>
      </div>
    </div>
    <div class="frise" aria-hidden="true"></div>
    <XpFin {since} />
    <CoeursLigne count={$heartsLive?.count ?? 0} size={16} />
    <CoeursFin {lost} />
    <div class="card"><p class="nomargin">
      {#if passed}{t('marche.notionPosee')}
      {:else}{t('marche.ilFaut', { n: passFor(run.total), total: run.total })}{/if}
    </p></div>
    <div class="spacer"></div>
    {#if !passed}<button class="btn secondary block" onclick={build}>{t('marche.refaire')}</button>{/if}
    <!-- Les deux sorties sont toujours visibles (choix de Léo, 2026-12-22, option A) : avant, le retour à l'accueil
         était REMPLACÉ par « Continuer : conjugaison » dans le fil d'Aujourd'hui, et le bilan n'avait aucune sortie. -->
    {#if flow && !isConj}<button class="btn block big" onclick={startConj}>{t('marche.continuerConj')}</button>{/if}
    <button class="btn block {flow && !isConj ? 'secondary' : 'big'}" onclick={quit}>{t('sessionJour.retourAccueil')}</button>
  </section>
{:else if intro}
  <section class="session">
    {@render top()}
    {@render ladder()}
    <div class="row-b">
      <Cigogne humeur="encourage" taille={78} />
      <div class="bubble"><span>{tx(m.barza)}</span></div>
    </div>
    <div class="card show">
      <span class="label">{isConj ? t('marche.motif') : t('marche.enUnePhrase')}</span>
      {#if !isConj}
        {#each (m as GramMarche).show as r}
          <div class="show-row">
            <span lang={getTargetLang()} class="show-ro">
              {#if r.hi}{@const i = r.ro.indexOf(r.hi)}{r.ro.slice(0, i)}<b class="hi">{r.hi}</b>{r.ro.slice(i + r.hi.length)}{:else}{r.ro}{/if}
            </span>
            <span class="muted small">{r.fr}</span>
          </div>
        {/each}
      {:else}
        <span class="muted small">{patternVerb?.inf} · {patternVerb?.fr}</span>
        <div class="pattern" lang={getTargetLang()}>
          {#each pattern as row}
            <span class="muted">{row.person}</span>
            <span class="form">{#each row.parts as p}{#if p.hi}<b class="hi">{p.t}</b>{:else}{p.t}{/if}{/each}</span>
          {/each}
        </div>
      {/if}
      <div class="ally">
        <img src={allySprite(m.ex.who, 'parle')} alt="" width="40" height="43" />
        <span class="grow"><b lang={getTargetLang()}>{m.ex.ro}</b><br /><span class="muted small">{m.ex.fr}</span></span>
        {#if canSpeak()}<button class="listen" aria-label={t('commun.ecouter')} onclick={listenIntro}><SonIcone size={22} /></button>{/if}
      </div>
    </div>
    <p class="muted small tipline">{tx(m.tip)}</p>
    <div class="spacer"></div>
    <button class="btn block big" onclick={() => (intro = false)}>{t('marche.compris')}</button>
  </section>
{:else if q}
  <section class="session">
    {@render top()}
    {@render ladder()}
    <div class="prompt">
      <span class="label">{q.kind ? t('marche.autrementType', { type: kindLabel(q.kind) }) : q.choices ? (q.phase === 'aide' ? t('marche.bonMot') : t('marche.choisis')) : t('marche.ecrisMot')}{q.label ? ` · ${q.label}` : ''}</span>
      {#if q.kind !== 'error'}<span class="muted">{q.fr}</span>{/if}
      {#if q.kind === 'order'}
        <div class="tray" lang={getTargetLang()} aria-label={t('marche.taPhraseAria')}>
          {#each placed as i}<button class="tile" onclick={() => !verdict && toggleTile(i)}>{q.tiles![i]}</button>{/each}
        </div>
      {:else if q.kind === 'error'}
        <p class="sentence small-s">{q.fr}</p>
      {:else if q.kind === 'tense'}
        <p lang={getTargetLang()} class="sentence">{q.ro}</p>
      {:else if q.kind === 'table'}
        <div class="table" lang={getTargetLang()}>
          {#each q.cells! as c, i}
            {@const k = blanks.findIndex((b) => b.i === i)}
            <span class="muted">{c.person}</span>
            {#if c.blank}
              <input class="cell" class:cur={focusCell === k} bind:value={cellTyped[k]} readonly={!!verdict} onfocus={() => (focusCell = k)} autocomplete="off" autocapitalize="off" spellcheck="false" aria-label={t('marche.formePour', { personne: c.person })} />
            {:else}<span class="form">{c.form}</span>{/if}
          {/each}
        </div>
      {:else}
        <p lang={getTargetLang()} class="sentence">{q.ro.split('___')[0]}<span class="hole">{(q.choices ? picked : typed) || '?'}</span>{q.ro.split('___')[1]}</p>
      {/if}
    </div>
    <div class="spacer"></div>
    {#if verdict}
      <div class="feedback {title?.tone ?? verdict}" role="status" use:eclatVerdict={eclatPourTon(title?.tone ?? verdict)}>
        <span class="v-title" lang={title?.lang}>{title?.text ?? ''}</span>
        {#if verdict === 'faux' && given}<div class="pair"><span class="grow"><span class="muted small">{t('marche.taReponse')}</span><span lang={getTargetLang()} class="strike">{donne}</span></span></div>{/if}
        <div class="pair"><span class="grow"><span class="muted small">{verdict === 'juste' ? t('marche.reponse') : t('marche.reponseAttendue')}</span><span lang={getTargetLang()} class="bold">{attendu}</span></span>
          {#if canSpeak()}<button class="listen" aria-label={t('commun.ecouter')} onclick={() => speakTarget(q!.speak)}><SonIcone size={22} /></button>{/if}
        </div>
        {#if verdict === 'presque'}<p class="small">{t('marche.presque')}</p>{/if}
        {#if verdict === 'faux'}<p class="small tip"><b>{t('marche.coupDePouce')}</b> · {q.why ?? tx(m.tip)}</p>{/if}
        <!-- Le coup de pouce court reste : il suffit souvent. Le bouton ouvre la vraie explication (option E1). -->
        <button class="explain-link" onclick={() => void openExplication()}>
          {t('explication.bouton')}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
        </button>
        <div class="split" aria-hidden="true"></div>
        <button class="btn block big" onclick={next}>{t('commun.continuer')}</button>
        <SignalerLien ctx={{ ecran: 'marche', itemId: q.itemId, attendu: attendu || undefined, donnee: donne || undefined }} />
        <!-- La perte de cœur passe après la bonne réponse (revue UX/UI) : on ne lit plus la sanction avant l'enseignement. -->
        {#if reste !== undefined}<PerteCoeur {reste} />{/if}
      </div>
    {:else}
      {#if q.kind === 'order'}
        <div class="bank" lang={getTargetLang()} aria-label={t('marche.motsAria')}>
          {#each q.tiles! as tile, i}<button class="tile" class:used={placed.includes(i)} disabled={placed.includes(i)} onclick={() => toggleTile(i)}>{tile}</button>{/each}
        </div>
      {:else if q.kind === 'table'}
        <div class="letters" aria-label={t('marche.lettresAria')}>
          {#each LETTERS as l}<button class="letter" onpointerdown={(e) => e.preventDefault()} onclick={() => insertLetter(l)}>{l}</button>{/each}
        </div>
      {:else if q.choices}
        <div class="choices" class:long={q.kind === 'error'} use:choixAlignes role="radiogroup" aria-label={t('marche.propositions')}>
          {#each q.choices as c}
            <button role="radio" aria-checked={picked === c} lang={getTargetLang()} class="choice" class:sel={picked === c} onclick={() => (picked = c)}>{c}</button>
          {/each}
        </div>
      {:else}
        <label class="field"><span class="muted small">{t('marche.taReponse')}</span>
          <input bind:value={typed} lang={getTargetLang()} autocomplete="off" autocapitalize="off" spellcheck="false" {...{ autocorrect: 'off' }} />
        </label>
        <div class="letters" aria-label={t('marche.lettresAria')}>
          {#each LETTERS as l}<button class="letter" onpointerdown={(e) => e.preventDefault()} onclick={() => insertLetter(l)}>{l}</button>{/each}
        </div>
      {/if}
      <div class="actions">
        <button class="btn big block" disabled={!ready} onclick={() => validate()}>{t('marche.valider')}</button>
        {#if !q.choices && q.kind !== 'order'}<button class="dunno" onclick={() => validate(true)}>{t('marche.jeNeSaisPas')}</button>{/if}
        <div class="combo"><Combo {since} /></div>
      </div>
    {/if}
  </section>
  {#if defi && !ended}
    <DefiEssais nombre={defi} onclose={() => { defi = 0; chrono.start() }} />
  {/if}

  {#if cheer && !ended}
    <EncouragementPage reste={run.total - run.answered} onclose={endCheer} />
  {/if}
  {#if gate}
    <PlusDeCoeurs question={Math.min(run.answered + 1, run.total)} nom="marche" keep={false} onresume={() => (gate = false)} onquit={quit} />
  {/if}
  {#if explication && m}
    <ExplicationSheet
      titre={explicationTitre}
      deep={m.deep}
      idea={isConj ? fiche?.idee : lesson?.idea}
      scene={isConj ? fiche?.scene : lesson?.scene}
      steps={isConj ? fiche?.etapes : lesson?.steps}
      recap={isConj ? fiche?.retenir : lesson?.body}
      pitfall={isConj ? undefined : lesson?.pitfall}
      examples={explicationExemples}
      given={verdict === 'faux' ? donne : ''}
      expected={attendu}
      onclose={closeExplication}
    />
  {/if}
{/if}

{#if confirmExit && !loading && !ended}
  <div class="scrim" role="presentation" onclick={() => (confirmExit = false)}></div>
  <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="exit-title">
    <div class="handle" aria-hidden="true"></div>
    <h1 id="exit-title">{t('marche.quitterTitre')}</h1>
    <p class="muted">{t('marche.quitterTexte')}</p>
    <!-- svelte-ignore a11y_autofocus -->
    <button class="btn block big" autofocus onclick={() => (confirmExit = false)}>{t('commun.continuer')}</button>
    <button class="btn secondary block" onclick={quit}>{t('commun.quitter')}</button>
  </div>
{/if}

<style>
  .session, .end { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 40px - env(safe-area-inset-top)); padding: 0 20px 20px; box-sizing: border-box; }
  .top { display: flex; align-items: center; gap: 12px; padding-top: 16px; }
  .progress { flex: 1; height: 10px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .progress div { height: 100%; background: var(--ocre); transition: width .3s; }
  /* Deuxième essai : un cran par question à reprendre, même grain que la jauge ci-dessus. */
  .progress.seg { display: flex; gap: 4px; background: none; overflow: visible; }
  .progress.seg.dense { gap: 3px; }
  .progress.seg.dense .cran { border-radius: 4px; }
  .cran { flex: 1; height: 10px; border-radius: 999px; background: var(--cran-avenir); transition: background .25s, box-shadow .25s; }
  .cran.ok { background: var(--ocre); }
  .cran.ko { background: var(--cran-manque); }
  /* Creux cerclé : un remplissage ambré faisait compter le cran en cours comme déjà repris. */
  .cran.cur { background: var(--surface-2); box-shadow: inset 0 0 0 2px var(--ocre); }
  .phase { font-size: 12px; font-weight: 700; color: var(--ocre); flex: none; }
  .count { font-size: 13px; font-weight: 600; color: var(--text-2); font-variant-numeric: tabular-nums; min-width: 3ch; text-align: right; }
  /* Zone tactile 44 px ; la marge négative aligne l'icône sur la marge de 20 px de la page. */
  .icon { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; padding: 0; cursor: pointer; margin-right: -10px; }
  /* Contexte sur 2 lignes : métadonnées discrètes + cœurs, puis le titre de la marche (2 lignes au plus). */
  .ctx { display: flex; flex-direction: column; gap: 4px; }
  .ctx-meta { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 12px; color: var(--text-2); }
  .ctx-kind { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ctx-title { margin: 0; font-size: 15px; font-weight: 600; line-height: 1.3; text-wrap: balance; display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .ladder { display: flex; gap: 4px; }
  /* Pendant le deuxième essai, l'échelle redescendrait à l'étape d'origine de la question : on l'estompe. */
  .ladder.dim { opacity: .45; }
  /* Mots courts, une seule ligne ; toutes les pastilles ont 2 px de bordure pour garder la même hauteur. */
  .rung { flex: 1 1 0; min-width: 0; text-align: center; font-size: 12px; font-weight: 700; line-height: 1.2; white-space: nowrap; padding: 5px 2px; border-radius: 999px; box-sizing: border-box; border: 2px dashed var(--line); color: var(--text-2); }
  .rung.done { background: var(--ocre); color: #1c140c; border-color: var(--ocre); }
  .rung.cur { background: var(--surface-2); color: var(--text); border-style: solid; border-color: var(--ocre); }
  .row-b { display: flex; gap: 12px; align-items: flex-start; margin-top: 8px; }
  .bubble { flex: 1; background: var(--surface-2); border-radius: 18px; padding: 11px 14px; font-size: 15px; line-height: 1.4; }
  .show { display: flex; flex-direction: column; gap: 12px; padding: 18px; border-radius: 18px; }
  .label { font-size: 13px; font-weight: 700; color: var(--ocre); }
  .show-row { display: flex; flex-direction: column; gap: 2px; }
  .show-ro { font-family: var(--font-title); font-size: 26px; font-weight: 700; }
  .hi { color: var(--accent); }
  .pattern { display: grid; grid-template-columns: 80px 1fr; row-gap: 8px; font-size: 20px; align-items: baseline; }
  .form { font-weight: 700; }
  .ally { display: flex; align-items: center; gap: 10px; background: var(--surface-2); border-radius: 10px; padding: 10px 12px; }
  .ally img { image-rendering: pixelated; }
  .tipline { margin: 0; line-height: 1.4; }
  .prompt { display: flex; flex-direction: column; gap: 8px; padding-top: 12px; }
  .sentence { font-family: var(--font-title); font-size: 28px; font-weight: 700; line-height: 1.3; margin: 4px 0; }
  .hole { display: inline-block; min-width: 80px; text-align: center; border-bottom: 3px solid var(--ocre); color: var(--ocre); }
  /* Côte à côte, à largeur égale ; `choixAlignes` les empile dès qu'un libellé ne tient pas. */
  .choices { display: flex; gap: 10px; }
  .choice{ flex: 1 1 0; min-width: 0; padding: 8px 10px; min-height: 60px; border-radius: 20px; background: transparent; border: 1px solid var(--chip-line); color: var(--text); font-size: 17px; font-weight: 600; cursor: pointer; box-shadow: none; }
  .choice.sel{ background: color-mix(in srgb, var(--accent) 14%, var(--surface)); color: var(--accent-soft); border-color: color-mix(in srgb, var(--accent) 55%, transparent); }
  .choices.long { flex-direction: column; }
  .choices.long .choice { text-align: left; padding: 12px 16px; font-size: 16px; }
  .small-s { font-size: 20px; }
  .tray { display: flex; flex-wrap: wrap; gap: 8px; min-height: 64px; padding: 8px 0; border-bottom: 2px solid var(--line); align-content: flex-start; }
  .bank { display: flex; flex-wrap: wrap; gap: 8px; }
  .tile { min-height: 48px; padding: 0 14px; border-radius: 14px; background: var(--surface-2); border: 1px solid var(--chip-line); color: var(--text); font-size: 17px; font-weight: 600; cursor: pointer; }
  .tile.used { visibility: hidden; }
  .table { display: grid; grid-template-columns: 90px 1fr; row-gap: 8px; align-items: center; font-size: 18px; }
  .cell { min-height: 44px; font-size: 18px; padding: 0 12px; border-radius: 10px; border: 2px solid var(--line); background: var(--surface); color: var(--text); }
  .cell.cur { border-color: var(--ocre); }
  .field { display: flex; flex-direction: column; gap: 4px; }
  .field input { min-height: 52px; font-size: 20px; padding: 0 14px; border-radius: 10px; border: 2px solid var(--line); background: var(--surface); color: var(--text); }
  .letters { display: flex; gap: 8px; }
  .letter{ flex: 1; min-height: 48px; background: transparent; color: var(--text); border: 1px solid var(--chip-line); border-radius: 999px; font-size: 20px; font-weight: 600; cursor: pointer; box-shadow: none; }
  .actions { display: flex; flex-direction: column; gap: 6px; }
  .combo:empty { display: none; }
  .dunno { background: none; border: 0; color: var(--text-2); font-size: 14px; min-height: 40px; cursor: pointer; text-decoration: underline; }
  .pair { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .strike { text-decoration: line-through; }
  .tip { margin: 0; }
  .listen { width: 44px; height: 44px; border-radius: 999px; background: var(--surface-2); border: 0; cursor: pointer; }
  .end-head { display: flex; gap: 14px; align-items: center; padding-top: 24px; }
  .end-title { display: flex; flex-direction: column; gap: 2px; }
  /* Bouton « Comprendre pourquoi » : encadré, et séparé de Continuer pour qu'on ne le rate pas du pouce. */
  .explain-link {
    display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%;
    margin-top: 12px; padding: 13px 14px; border-radius: 14px; cursor: pointer;
    color: var(--v-tx, var(--text));
    background: color-mix(in srgb, currentColor 9%, transparent);
    border: 2px solid color-mix(in srgb, currentColor 75%, transparent);
    font-family: var(--font-title); font-size: 15px; font-weight: 700;
  }
  .split { height: 1px; background: color-mix(in srgb, var(--v-tx, var(--text)) 22%, transparent); margin: 14px -4px 2px; }
  /* Le score du premier coup passe devant l'XP (revue UX/UI du 2026-12-22) : c'est le seul chiffre qui parle d'apprentissage. */
  .score { font-size: 15px; font-weight: 700; color: var(--text); }
  .small { font-size: 13px; }
  .center { text-align: center; }
  .bold { font-weight: 700; }
  .ocre { color: var(--ocre); }
  .nomargin { margin: 0; }
  .spacer { flex: 1; }
  .grow { flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .big { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; }
  /* Feuille « Quitter cette marche ? » : fixée en bas de l'écran, au-dessus du fond assombri. */
  .scrim { position: fixed; inset: 0; background: rgba(0, 0, 0, .55); z-index: 30; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 31; max-width: 560px; margin: 0 auto; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0; padding: 10px 20px calc(18px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 10px; }
  .sheet h1 { margin: 0; font-size: 20px; }
  .sheet p { margin: 0; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; }
</style>
