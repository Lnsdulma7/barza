<script lang="ts">
  import { prenomJoueur } from '../compte/etat.svelte'
  import { avecNom } from '../../engine/compte'
  import SignalerLien from '../signalement/SignalerLien.svelte'
  import { getTargetLang, getUiLang, SPECIAL_LETTERS } from '../../engine/langs'
  import { phrase } from '../../engine/phrases-langue'
  // Langue apprise : attribut `lang` du texte appris (lecteurs d'écran, correcteur du clavier).
  const langue = getTargetLang()
  /** Interface et langue apprise identiques (anglais appris en anglais) : la traduction française n'aurait rien à dire. */
  const memeLangue = getUiLang() === langue
  import { t } from '../../i18n'
  import { localeOf } from '../../i18n/helpers'
  import { tx } from '../../engine/langs'
  import Consigne from '../Consigne.svelte'
  import ExplicationSheet from '../jour/ExplicationSheet.svelte'
  import { endFlow, inFlow, startConj } from '../jour/apprendre'
  import { bumpChemin } from '../../db/jour-data'
  import { chrono } from '../../engine/chrono'
  // G3 · Exercices de leçon (maquettes validées le 2026-12-09) : moteur de session commun (S1),
  // correction (S2) avec renvoi à la règle, sortie (S6) et fin de session (S3).
  import { onDestroy, onMount, tick } from 'svelte'
  import { duckBossMusic, startBossMusic, stopBossMusic } from '../bossMusic'
  import { loadGrammarContext, loadLesson, recordGramAnswer, recordLessonResult } from '../../db/grammar-data'
  import {
    answerGram, givenText, gradeGram, isGramRetry, skipGram, lessonQuestions, MASTERY_RATIO, recallQuestions, startGramSession, themeOfLesson,
    type GramQuestion, type GramSession,
  } from '../../engine/grammar'
  import type { ExamRun } from '../examen/run'
  import type { Skill } from '../../engine/skills'
  import type { LessonItem } from '../../engine/content-types'
  import { seededRng, type Verdict } from '../../engine/quiz'
  import Cigogne from '../Cigogne.svelte'
  import Combo from '../xp/Combo.svelte'
  import EncouragementPage from '../EncouragementPage.svelte'
  import { shouldEncourage } from '../../engine/encouragement'
  import XpFin from '../xp/XpFin.svelte'
  import { go } from '../router.svelte'
  import { canSpeak, speakTarget, stopSpeech } from '../speech'
  import { verdictTitle, type Title } from '../../engine/praise'
  import { answerFeedback, feedback } from '../sfx'
  import { loseHeart } from '../../db/hearts-data'
  import PlusDeCoeurs from '../coeurs/PlusDeCoeurs.svelte'
  import PerteCoeur from '../coeurs/PerteCoeur.svelte'
  import CoeursFin from '../coeurs/CoeursFin.svelte'
  import { heartsRefund } from '../../engine/hearts'
  import CoeursLigne from '../coeurs/CoeursLigne.svelte'
  import { heartsLive } from '../coeurs/store'
  import { savePaused, takePaused } from '../coeurs/paused'
  import ObjetsBarre from '../objets/ObjetsBarre.svelte'
  import Sablier from '../objets/Sablier.svelte'
  import { sablierMs, strictVerdict } from '../../engine/piment'
  import { objetIcon } from '../coeurs/store'
  import FantomeChip from '../succes/FantomeChip.svelte'
  import ProtectionMsg from '../objets/Protection.svelte'
  import { ObjetsSession } from '../objets/session.svelte'
  import { lanternKeep, lanternStart, type Protection } from '../../engine/objets'
  import { bossEnd, bossQuestions, GRAM_BOSS_BY_ID, hitBoss, startFight, type BossEnd } from '../../engine/boss'
  import BossVie, { type HitEvent } from '../boss/BossVie.svelte'
  import { bossHitFeedback } from '../boss/bossSfx'
  import BossFin from '../boss/BossFin.svelte'
  import { bossSprite } from '../voyage/assets'
  import type { Retenir } from '../minijeu/assets'
  import { untrack } from 'svelte'
  import { startMiniMusic, stopMiniMusic } from '../miniMusic'
  import { eclatPourTon } from '../../engine/verdict-fx'
  import { eclatVerdict } from '../fx/verdict'

  /** `rappel` : 3 exercices tirés au hasard, pour la carte de révision de la leçon (« À revoir »). */
  /** `boss` (v0.14) : combat contre un boss de grammaire (`bossId`), sans deuxième essai. */
  /** `exam` : série de « Préparer mon examen » (questions déjà choisies, fin gérée par l'écran appelant). */
  let { lessonId = '', mode = 'lecon', bossId, exam }: { lessonId?: string; mode?: 'lecon' | 'rappel' | 'boss'; bossId?: string; exam?: ExamRun } = $props()
  let recall = $derived(mode === 'rappel')
  const boss = untrack(() => (mode === 'boss' && bossId ? GRAM_BOSS_BY_ID.get(bossId) : undefined))
  // Musique de combat (v0.17) : tout au long de l'épreuve, coupée en fondu à la fin.
  if (boss) { onMount(() => void startBossMusic('apprendre')); onDestroy(() => stopBossMusic()) }
  $effect(() => { if (boss && bossOver) stopBossMusic() })
  // Musique de fond (chill hop, comme au début de la session du jour) pendant les exercices hors boss ; coupée au bilan.
  onDestroy(() => stopMiniMusic())
  $effect(() => { if (!boss && !loading && !finished) void startMiniMusic('hop'); else if (!boss) stopMiniMusic() })
  // Combat : 3 écus puis 7 vies à faire tomber (engine/boss-fight.ts), fin du combat.
  let fight = $state(startFight())
  let bossHit = $state<HitEvent | undefined>(undefined)
  let hitN = 0
  let bossOver = $state<BossEnd>(undefined)
  let bossMood = $state<'defi' | 'touche' | 'moqueur'>('defi')
  let bossRetenir = $state<Retenir[]>([])
  // Objets (v0.14).
  const obj = new ObjetsSession()
  let keep = $state<Set<number> | undefined>(undefined)
  let hint = $state<string | undefined>(undefined)
  let prot = $state<Protection | undefined>(undefined)
  let lessonOf = $state<Map<string, string>>(new Map())

  function onLantern() {
    if (!q) return
    if (q.choices) keep = lanternKeep(q.choices.map((_, i) => i), (i) => q!.accepted.map((a) => a.toLowerCase()).includes(q!.choices![i].toLowerCase()), seededRng(Date.now()))
    else if (q.kind === 'order') hint = q.answer.split(' ')[0]
    else hint = lanternStart(q.accepted[0] ?? q.answer)
  }

  const LETTERS = SPECIAL_LETTERS[langue] ?? []

  let loading = $state(true)
  let lesson = $state<LessonItem | undefined>(undefined)
  /** Feuille « Comprendre pourquoi » : la leçon de l'exercice, sans quitter la session. */
  let explication = $state(false)
  let lessonQ = $state<LessonItem | undefined>(undefined)

  async function openExplication() {
    const id = q ? (lessonOf.get(q.exerciseId) ?? lessonId) : lessonId
    // La leçon de l'exercice en cours n'est pas toujours celle de la session (rappel, boss).
    lessonQ = id === lesson?.id ? lesson : (exam?.idx.lessonById.get(id) ?? (await loadLesson(id)) ?? lesson)
    explication = true
  }
  function closeExplication() {
    explication = false
    stopSpeech()
  }
  let s = $state<GramSession>(startGramSession([]))
  let confirmExit = $state(false)

  let picked = $state<string | undefined>(undefined)
  let tokenPicked = $state<number | undefined>(undefined)
  let typed = $state('')
  let placed = $state<number[]>([])
  let verdict = $state<Verdict | undefined>(undefined)
  let given = $state('')
  let title = $state<Title | undefined>(undefined)
  let gaveUp = $state(false)
  let input = $state<HTMLInputElement | undefined>(undefined)

  let since = $state(new Date())
  // Cœurs (v0.13), comme au quiz.
  let lostHearts = $state(0)
  let reste = $state<number | undefined>(undefined)
  let gate = $state(false)
  type Saved = { s: GramSession; since: number; lost: number }

  async function setup() {
    loading = true
    since = new Date()
    lostHearts = 0
    gate = false
    obj.reset()
    fight = startFight()
    bossHit = undefined
    bossOver = undefined
    bossMood = 'defi'
    bossRetenir = []
    const c = exam ? { idx: exam.idx } : await loadGrammarContext()
    lessonOf = c.idx.lessonOfExercise
    lesson = c.idx.lessonById.get(boss ? boss.lessons[0] : (exam?.lessonId ?? lessonId))
    const rng = seededRng(Date.now())
    const saved = boss || exam ? undefined : takePaused<Saved>(location.hash)
    if (boss) s = startGramSession(bossQuestions(boss, c.idx, rng))
    else if (saved) {
      s = saved.data.s
      since = new Date(saved.data.since)
      lostHearts = saved.data.lost
    } else if (exam) s = startGramSession(exam.questions)
    else s = startGramSession(lesson ? (recall ? recallQuestions(lesson, c.idx, rng) : lessonQuestions(lesson, c.idx, rng)) : [])
    graded = false
    skill = undefined
    reset()
    loading = false
  }
  onMount(setup)

  let q = $derived<GramQuestion | undefined>(s.queue[0])
  // Rythme de la note de fin d'exercice : le chrono part quand une question s'affiche.
  $effect(() => { if (q) chrono.start() })
  let finished = $derived(!loading && (!q || !!bossOver))

  // Fin de série : la carte de rappel de la leçon est notée une seule fois.
  let graded = false
  let skill = $state<Skill | undefined>(undefined)
  $effect(() => {
    if (finished && s.total > 0 && !graded && !boss) {
      graded = true
      feedback('fin')
      // Préparation d'examen : ni le chemin du jour ni la carte de rappel des leçons ne bougent.
      if (exam) return exam.onDone({ firstTry: s.firstTry, total: s.total, lost: lostHearts, since, cap: obj.cap })
      bumpChemin('apprendre')
      recordLessonResult(lessonId, s.firstTry / s.total).then((sk) => (skill = sk))
    }
  })
  const dateFr = (d: Date) =>
    d.toDateString() === new Date().toDateString()
      ? t('gramSession.date.plusTard')
      : t('gramSession.date.le', { date: d.toLocaleDateString(localeOf(), { weekday: 'long', day: 'numeric', month: 'long' }) })
  let isText = $derived(!!q && !q.choices && !q.tokens)
  let ready = $derived.by(() => {
    if (!q) return false
    if (q.kind === 'error-spot') return tokenPicked !== undefined
    if (q.choices) return picked !== undefined
    if (q.kind === 'order') return placed.length === q.tokens!.length
    return typed.trim().length > 0
  })

  $effect(() => {
    // En plein combat de boss, 0 cœur = combat perdu : la fenêtre ne s'ouvre qu'avant la première question.
    if (!loading && q && !verdict && $heartsLive && $heartsLive.count <= 0 && (!boss || fight.asked === 0)) gate = true
  })

  function leave(keepPlace: boolean) {
    if (keepPlace) savePaused<Saved>({
      route: location.hash, question: Math.min(s.answered + 1, s.total), kind: 'gram', label: recall ? 'rappel' : 'leçon',
      data: { s: $state.snapshot(s) as GramSession, since: since.getTime(), lost: lostHearts },
    })
    gate = false
    quit()
  }

  // v0.16.3 : épée (question tranchée, jamais en boss), sablier vide.
  let cut = $state(false)
  let timedOut = $state(false)
  onDestroy(() => obj.reset())
  function onSword() {
    chrono.take()
    cut = true
  }
  function onTimeout() {
    if (verdict || cut) return
    timedOut = true
    void validate(true)
  }

  function reset() {
    cut = false
    timedOut = false
    reste = undefined
    keep = undefined
    hint = undefined
    prot = undefined
    picked = undefined
    tokenPicked = undefined
    typed = ''
    placed = []
    verdict = undefined
    given = ''
    title = undefined
    gaveUp = false
  }

  async function validate(giveUp = false) {
    if (!q || (!ready && !giveUp) || verdict) return
    const answer: string | number =
      q.kind === 'error-spot' ? tokenPicked! : q.choices ? picked! : q.kind === 'order' ? placed.map((i) => q!.tokens![i]).join(' ') : typed
    gaveUp = giveUp
    verdict = giveUp ? 'faux' : strictVerdict(gradeGram(q, answer), obj.has('aiguille'))
    given = giveUp ? '' : givenText(q, answer)
    title = timedOut ? { text: t('quiz.correction.tempsEcoule'), tone: 'faux' } : q.kind === 'error-spot' && verdict === 'juste' && s.combo + 1 < 5
      ? { text: t('gramSession.bienVu'), tone: 'juste' }
      : verdictTitle(verdict, verdict === 'juste' ? s.combo + 1 : 0, { gaveUp })
    answerFeedback(verdict, title.tone)
    if (verdict === 'faux') {
      prot = await obj.miss(q.key)
      if (!prot) {
        lostHearts += 1
        reste = await loseHeart()
        if (boss) {
          bossMood = 'moqueur'
          if (bossRetenir.length < 3) bossRetenir = [...bossRetenir, { ro: q.kind === 'cloze' ? q.speak : q.answer, note: q.explain ?? q.translation }]
        }
      }
    }
    if (boss) {
      const wasShielded = fight.shields === 1
      const r = hitBoss(fight, verdict, { saved: verdict === 'faux' && !!prot, heartsLeft: reste })
      fight = r.fight
      bossHit = { kind: r.hit, n: ++hitN }
      if (verdict !== 'faux') bossMood = r.hit === 'ecu-vibre' ? 'moqueur' : 'touche'
      void bossHitFeedback(r.hit, r.hit === 'ecu-brise' && wasShielded)
    }
    await recordGramAnswer($state.snapshot(q) as GramQuestion, verdict, given)
  }

  let cheered = false
  let cheer = $state(false)
  function endCheer() {
    cheer = false
    chrono.start() // le temps de réflexion de la question ne compte qu'à partir d'ici
  }

  async function next() {
    if (!q || (!verdict && !cut)) return
    stopSpeech()
    s = cut ? skipGram(s) : answerGram(s, verdict!, !boss && exam?.retry !== false)
    reset()
    // Aux trois quarts, une seule fois, jamais en combat de boss : Barza encourage (pas de gain).
    if (!boss && shouldEncourage(s.answered, s.total, cheered)) { cheered = true; cheer = true }
    if (boss) {
      bossMood = 'defi'
      bossHit = undefined
      bossOver = bossEnd(fight, s.total)
    }
    // Pas de focus automatique (v0.12.1) : le clavier s'ouvre seulement quand on touche la case.
  }

  function insertLetter(l: string) {
    if (!input) return void (typed += l)
    const start = input.selectionStart ?? typed.length
    const end = input.selectionEnd ?? typed.length
    typed = typed.slice(0, start) + l + typed.slice(end)
    tick().then(() => input?.setSelectionRange(start + l.length, start + l.length))
  }

  function onKey(e: KeyboardEvent) {
    if (cheer || confirmExit || finished || loading) return
    if (e.key === 'Enter') {
      e.preventDefault()
      if (verdict) next()
      else validate()
    } else if (e.key === 'Escape') confirmExit = true
  }

  // Lancée depuis « Aujourd'hui » : la fin enchaîne sur la conjugaison, quitter ramène à l'accueil.
  const flow = !boss && !exam && inFlow()
  function quit() {
    if (flow && !finished) { endFlow(); return go('accueil') }
    if (exam) exam.onQuit()
    else if (boss) go('apprendre', `grammaire/boss/${boss.id}`)
    else go('apprendre', `grammaire/lecon/${encodeURIComponent(lessonId)}`)
  }

  let rate = $derived(s.total ? s.firstTry / s.total : 0)
</script>

<svelte:window onkeydown={onKey} />

{#snippet listen(text: string, size = 52)}
  {#if canSpeak()}
    <button class="listen" style:width="{size}px" style:height="{size}px" aria-label={t('commun.ecouter')} onclick={() => speakTarget(text)}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>
    </button>
  {/if}
{/snippet}

{#if loading}
  <p class="muted center">{t('gramSession.preparation')}</p>
{:else if finished && s.total === 0}
  <section class="end">
    <h1>{t('gramSession.vide.titre')}</h1>
    <p class="muted">{t('gramSession.vide.texte')}</p>
    <button class="btn block big" onclick={quit}>{t('commun.retour')}</button>
  </section>
{:else if finished && boss}
  <!-- B2 · Boss vaincu / B3 · boss raté -->
  <BossFin {boss} won={bossOver === 'gagne'} sub={t('quiz.boss.erreursN', { n: fight.errors })} retenir={bossRetenir} faults={fight.errors}
    onretry={setup} onlesson={() => go('apprendre', `grammaire/lecon/${encodeURIComponent(boss.lessons[0])}`)} onclose={() => go('apprendre', 'grammaire')}>
    <XpFin {since} cap={obj.cap} />
    <!-- Boss vaincu : pas de compte des cœurs restants (demande de Léo, 2026-12-22). -->
    {#if bossOver !== 'gagne'}<CoeursFin lost={lostHearts} />{/if}
  </BossFin>
{:else if finished && exam}
  <!-- Fin gérée par ExamSession. -->
{:else if finished}
  <!-- S3 · Fin de la leçon -->
  <section class="end">
    <div class="end-head">
      <Cigogne humeur={rate >= MASTERY_RATIO ? 'fiere' : 'encourage'} taille={104} />
      <div class="end-title">
        <span lang={langue} class="ocre bold small14">{rate >= MASTERY_RATIO ? avecNom(phrase('bravo'), prenomJoueur()) : avecNom(phrase('bine'), prenomJoueur())}</span>
        <h1>{recall ? t('gramSession.fin.rappel') : rate >= MASTERY_RATIO ? t('gramSession.fin.acquise') : t('gramSession.fin.terminee')}</h1>
        <span class="muted small14">{t('gramSession.fin.reussites', { n: s.firstTry, total: s.total })}</span>
      </div>
    </div>
    <div class="frise" aria-hidden="true"></div>
    <XpFin {since} cap={obj.cap} />
    <CoeursFin lost={lostHearts} refund={heartsRefund(s.firstTry, s.total, lostHearts)} key="gram:{since.getTime()}" />
    {#if s.bestCombo >= 3}
      <div class="card row-card"><span class="muted small12">{t('quiz.fin.meilleurCombo')}</span><span class="bold ocre">×{s.bestCombo}</span></div>
    {/if}
    <div class="card">
      <p class="small14 nomargin">
        {#if recall}
          {rate >= MASTERY_RATIO ? t('gramSession.bilan.tientBien') : rate >= 0.5 ? t('gramSession.bilan.presque') : t('gramSession.bilan.vite')}
          {#if skill}{t('gramSession.bilan.prochainRappel', { quand: dateFr(skill.due) })}{/if}
        {:else if rate >= MASTERY_RATIO}
          {t('gramSession.bilan.acquise', { pct: Math.round(MASTERY_RATIO * 100) })}
          {#if skill}{t('gramSession.bilan.reviendra', { quand: dateFr(skill.due) })}{/if}
        {:else}
          {t('gramSession.bilan.pasAcquise', { pct: Math.round(MASTERY_RATIO * 100) })}
        {/if}
      </p>
    </div>
    <div class="spacer"></div>
    {#if recall}
      <button class="btn secondary block" onclick={quit}>{t('gramSession.boutons.relire')}</button>
      {#if flow}<button class="btn block big" onclick={startConj}>{t('gramSession.boutons.continuerConj')}</button>
      {:else}<button class="btn block big" onclick={() => go('reviser')}>{t('commun.continuer')}</button>{/if}
    {:else}
      <button class="btn secondary block" onclick={setup}>{t('gramSession.boutons.refaire')}</button>
      {#if flow}<button class="btn block big" onclick={startConj}>{t('gramSession.boutons.continuerConj')}</button>
      {:else}<button class="btn block big" onclick={() => go('apprendre', lesson ? `grammaire/theme/${themeOfLesson(lesson.id)}` : '')}>{t('commun.continuer')}</button>{/if}
    {/if}
    <button class="btn secondary block" onclick={() => { if (flow) endFlow(); go('accueil') }}>{t('gramSession.boutons.accueil')}</button>
  </section>
{:else if q}
  <section class="session">
    <div class="top">
      <!-- Boss : pas de compteur de questions, seule la barre de vie du boss compte. -->
      {#if boss}
        <span class="grow"></span>
      {:else}
        <div class="progress" role="progressbar" aria-label={t('commun.progression')} aria-valuemin="0" aria-valuemax={s.total} aria-valuenow={Math.min(s.answered, s.total)}>
          <div style:width="{(Math.min(s.answered, s.total) / Math.max(1, s.total)) * 100}%"></div>
        </div>
        <span class="count">{Math.min(s.answered, s.total)}/{s.total}</span>
      {/if}
      <button class="icon" aria-label={t('gramSession.quitterLabel')} onclick={() => (confirmExit = true)}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </div>
    {#if boss}
      <BossVie name={boss.name} sprite={bossSprite(boss.id, bossMood)} alt={boss.name} {fight} hit={bossHit} />
      <div class="meta">
        {#if $heartsLive}<CoeursLigne count={$heartsLive.count} size={16} />{/if}
      </div>
    {:else}
    <div class="meta">
      <span class="meta-l">
        <span class="muted small12">{exam ? exam.label : recall ? t('gramSession.rappel') : t('gramSession.lecon')} · {exam ? exam.title : tx(lesson?.title)}{isGramRetry(q) ? ` · ${t('quiz.deuxiemeEssai')}` : ''}</span>
        {#if $heartsLive}<CoeursLigne count={$heartsLive.count} size={16} />{/if}
      </span>
      <Combo {since} />
    </div>
    <div class="ghost-l">{#if !exam}<FantomeChip kind="grammaire" {since} tick={s.answered} />{/if}</div>
    {/if}
    <ObjetsBarre {obj} qKey={verdict || cut ? undefined : q.key} started={s.answered > 0 || !!verdict} lanternOk={q.kind !== 'error-spot'} onlantern={onLantern}
      onsword={boss ? undefined : onSword} place={boss ? undefined : 'grammaire'} />
    {#if obj.has('sablier') && !cut}
      <Sablier limitMs={sablierMs('gram:' + q.kind)} qKey={q.key} running={!verdict && !gate && !confirmExit && !cheer} onexpire={onTimeout} />
    {/if}

    <div class="prompt" class:dim={!!verdict && q.kind === 'error-spot'}>
      <Consigne text={q.instruction} />
      {#if q.cloze}
        <p lang={langue} class="sentence">{q.cloze.before}<span class="hole">{(q.choices ? picked : typed) || '…'}</span>{q.cloze.after}</p>
        {#if !memeLangue}<span class="muted small14">{q.translation}</span>{/if}
      {:else if q.kind === 'error-spot'}
        <div class="tokens">
          {#each q.tokens! as tok, i}
            <button lang={langue} class="tok" class:sel={tokenPicked === i} disabled={!!verdict} onclick={() => (tokenPicked = i)}>{tok}</button>
          {/each}
        </div>
        {#if !memeLangue}<span class="muted small14">{q.translation}</span>{/if}
      {:else if q.kind === 'order'}
        <span class="big-prompt fr">{q.translation}</span>
      {:else if q.kind === 'choice'}
        <span class="big-prompt fr">{q.prompt}</span>
      {:else}
        <span lang={langue} class="big-prompt">{q.prompt}</span>
        {#if !memeLangue}<span class="muted small14 arrow">→ {q.translation}</span>{/if}
      {/if}
      {#if hint && !verdict}<span class="lhint">{t('quiz.lanterne')} <b lang={langue}>« {hint}… »</b></span>{/if}
    </div>

    <div class="spacer"></div>

    {#if cut}
      <div class="note-obj" role="status"><img src={objetIcon('epee')} alt="" width="24" height="24" /><span><b>{t('quiz.tranchee.titre')}</b> {t('quiz.tranchee.texte')}</span></div>
      <button class="btn block big" onclick={next}>{t('quiz.tranchee.suivante')}</button>
    {:else if !verdict}
      {#if q.choices && q.kind === 'cloze'}
        <div class="chips" role="radiogroup" aria-label={t('quiz.propositions')}>
          {#each q.choices as c, ci}
            <button role="radio" aria-checked={picked === c} lang={langue} class="chip" class:sel={picked === c} class:off={keep && !keep.has(ci)} disabled={keep && !keep.has(ci)} onclick={() => (picked = c)}>{c}</button>
          {/each}
        </div>
      {:else if q.choices}
        <div class="choices" role="radiogroup" aria-label={t('quiz.propositions')}>
          {#each q.choices as c, ci}
            <button role="radio" aria-checked={picked === c} lang={langue} class="choice" class:sel={picked === c} class:off={keep && !keep.has(ci)} disabled={keep && !keep.has(ci)} onclick={() => (picked = c)}>{c}</button>
          {/each}
        </div>
      {:else if q.kind === 'order'}
        <div class="line-answer" aria-label={t('quiz.taPhrase')}>
          {#each placed as ti, pos}
            <button class="tile placed" lang={langue} onclick={() => (placed = placed.filter((_, k) => k !== pos))}>{q.tokens![ti]}</button>
          {:else}
            <span class="muted small14">{t('quiz.ordre.consigne')}</span>
          {/each}
        </div>
        <div class="tiles">
          {#each q.tokens! as tok, i}
            <button class="tile" lang={langue} disabled={placed.includes(i)} onclick={() => (placed = [...placed, i])}>{tok}</button>
          {/each}
        </div>
      {:else if isText}
        <label class="field">
          <span class="muted small12">{t('quiz.saisie.taReponse')}</span>
          <input bind:this={input} bind:value={typed} lang={langue} autocomplete="off" autocapitalize="off" spellcheck="false" {...{ autocorrect: 'off' }} />
        </label>
      {/if}
    {/if}

    {#if verdict}
      <div class="feedback {title?.tone ?? verdict}" role="status" use:eclatVerdict={eclatPourTon(title?.tone ?? verdict)}>
        <span class="v-title" lang={title?.lang}>{title?.text ?? ''}</span>
        {#if timedOut}<span class="small14">{t('objetsMoteur.tempsEcoule')}</span>{/if}
        {#if reste !== undefined}<PerteCoeur {reste} />{/if}
        {#if prot}<ProtectionMsg by={prot} />{/if}
        {#if verdict === 'faux' && given}
          <div class="pair"><span class="muted small12">{q.kind === 'error-spot' ? t('gramSession.tuAsTouche') : t('quiz.saisie.taReponse')}</span><span lang={langue} class="strike">{given}</span></div>
        {/if}
        <div class="pair expected">
          <span class="grow">
            <span class="muted small12">{q.kind === 'error-spot' ? t('gramSession.phraseCorrigee') : verdict === 'juste' ? t('quiz.correction.reponse') : t('quiz.correction.attendue')}</span>
            <span lang={langue} class="bold">{q.kind === 'cloze' ? q.speak : q.answer}</span>
          </span>
          {@render listen(q.speak, 44)}
        </div>
        {#if verdict === 'presque' && langue === 'ro'}
          <p class="small14">{t('gramSession.diacritiques')}</p>
        {/if}
        {#if q.explain}
          <p class="explain small14">{q.explain}</p>
        {/if}
        <!-- Avant, « Revoir la règle » était un lien qui quittait la session. La feuille garde l'exercice derrière. -->
        <button class="explain-link" onclick={() => void openExplication()}>
          {t('explication.bouton')}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
        </button>
        <div class="split" aria-hidden="true"></div>
        <button class="btn block big" onclick={next}>{t('quiz.correction.continuer')}</button>
        <SignalerLien ctx={{ ecran: 'grammaire', itemId: q.exerciseId, prompt: q.prompt, attendu: q.answer, donnee: given || undefined }} />
        {#if verdict === 'faux' && !isGramRetry(q) && !boss && !prot && exam?.retry !== false}
          <span class="muted small12 center">{t('gramSession.reviendra')}</span>
        {/if}
      </div>
    {:else if !cut}
      <div class="bottom">
        {#if isText && LETTERS.length}
          <div class="letters" aria-label={t('quiz.saisie.lettres')}>
            {#each LETTERS as l}
              <button class="letter" onpointerdown={(e) => e.preventDefault()} onclick={() => insertLetter(l)}>{l}</button>
            {/each}
          </div>
        {/if}
        <div class="actions">
          <button class="btn big block" disabled={!ready} onclick={() => validate()}>{t('quiz.saisie.valider')}</button>
          {#if isText || q.kind === 'order'}
            <button class="dunno" onclick={() => validate(true)}>{t('quiz.saisie.jeNeSaisPas')}</button>
          {/if}
        </div>
      </div>
    {/if}
  </section>

  {#if confirmExit}
    <div class="scrim" role="presentation" onclick={() => (confirmExit = false)}></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="exit-title">
      <div class="handle" aria-hidden="true"></div>
      <h1 id="exit-title">{t('gramSession.quitter.titre')}</h1>
      <p class="muted">{s.answered ? t('gramSession.quitter.gardees') : t('quiz.quitter.rienPerdu')}</p>
      <!-- svelte-ignore a11y_autofocus -->
      <button class="btn block big" autofocus onclick={() => (confirmExit = false)}>{t('commun.continuer')}</button>
      <button class="btn secondary block" onclick={quit}>{t('commun.quitter')}</button>
    </div>
  {/if}
{/if}

{#if explication}
  <ExplicationSheet
    titre={tx(lessonQ?.title) || t('explication.titreDefaut')}
    idea={lessonQ?.idea}
    scene={lessonQ?.scene}
    steps={lessonQ?.steps}
    recap={lessonQ?.body}
    pitfall={lessonQ?.pitfall}
    examples={lessonQ?.examples ?? []}
    given={verdict === 'faux' ? given : ''}
    expected={q ? (q.kind === 'cloze' ? q.speak : q.answer) : ''}
    onclose={closeExplication}
  />
{/if}

{#if cheer && !finished}
  <EncouragementPage reste={s.total - s.answered} onclose={endCheer} />
{/if}

{#if gate && q && !finished}
  <PlusDeCoeurs question={Math.min(s.answered + 1, s.total)} nom={boss ? 'combat' : recall ? 'rappel' : 'leçon'} keep={!boss && !exam} onresume={() => (gate = false)} onquit={leave} />
{/if}

<style>
  .ghost-l:empty { display: none; }
  .ghost-l { display: flex; }
  .meta-l { display: flex; flex-direction: column; gap: 4px; }
  .lhint { font-size: 13px; color: var(--ocre); }
  .chip.off, .choice.off { text-decoration: line-through; opacity: .45; }
  .center { text-align: center; }
  .bold { font-weight: 700; }
  .ocre { color: var(--ocre); }
  .small12 { font-size: 12px; }
  .small14 { font-size: 14px; }
  .nomargin { margin: 0; }
  .spacer { flex: 1; }
  .grow { flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .big { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; }

  .session { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 40px - env(safe-area-inset-top)); }
  .top { display: flex; align-items: center; gap: 14px; }
  .progress { flex: 1; height: 10px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .progress div { height: 100%; background: var(--ocre); transition: width .3s ease; }
  .count { font-size: 13px; font-weight: 600; color: var(--text-2); }
  .icon { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; padding: 0; cursor: pointer; }
  .meta { display: flex; justify-content: space-between; align-items: center; min-height: 28px; gap: 8px; }
  .combo { font-size: 13px; font-weight: 700; color: var(--ocre); border: 0; border-radius: 999px; padding: 3px 10px; white-space: nowrap; }

  .prompt { display: flex; flex-direction: column; gap: 12px; padding-top: 16px; }
  .prompt.dim { opacity: .55; }
  /* Proposition B (Léo, 2026-12-12) : sous la bulle de consigne de Barza, la question seule, grande et centrée. */
  .big-prompt { font-family: var(--font-title); font-size: 30px; font-weight: 700; line-height: 1.25; overflow-wrap: anywhere; text-align: center; }
  .big-prompt.fr { font-size: 24px; }
  .sentence { font-family: var(--font-title); font-size: 24px; font-weight: 700; line-height: 1.45; margin: 0; text-align: center; }
  .prompt > .muted.small14 { text-align: center; }
  .hole { display: inline-block; min-width: 2.4em; border-bottom: 3px solid var(--ocre); color: var(--ocre); padding: 0 4px; text-align: center; }
  .listen { flex: none; border-radius: 999px; background: var(--surface-2); border: 0; display: grid; place-items: center; cursor: pointer; padding: 0; }

  .tokens { justify-content: center; display: flex; flex-wrap: wrap; gap: 8px; }
  .tok { min-height: 44px; padding: 0 12px; background: var(--surface); color: var(--text); border: 0; border-radius: 10px; font-size: 17px; font-weight: 600; cursor: pointer; }
  .tok.sel { background: var(--sel-bg); border: 0; }
  .tok:disabled { cursor: default; }

  .chips { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; }
  .chip { min-width: 72px; min-height: 52px; padding: 0 16px; background: var(--surface); color: var(--text); border: 0; border-radius: 10px; font-size: 18px; font-weight: 700; cursor: pointer; }
  .chip.sel { background: var(--sel-bg); }
  .choices { display: flex; flex-direction: column; gap: 10px; }
  .choice{ width: 100%; min-height: 56px; text-align: left; padding: 12px 16px; background: transparent; color: var(--text); border: 1px solid var(--chip-line); border-radius: 20px; font-size: 16px; font-weight: 600; cursor: pointer; box-shadow: none; }
  .choice.sel{ background: color-mix(in srgb, var(--accent) 14%, var(--surface)); color: var(--accent-soft); border-color: color-mix(in srgb, var(--accent) 55%, transparent); }

  .line-answer { min-height: 64px; display: flex; flex-wrap: wrap; gap: 8px; align-content: flex-start; padding: 10px 0; border-bottom: 2px solid var(--line); }
  .tiles { display: flex; flex-wrap: wrap; gap: 8px; }
  .tile{ min-height: 46px; padding: 0 14px; border-radius: 999px; background: transparent; color: var(--text); border: 1px solid var(--chip-line); font-size: 16px; font-weight: 600; cursor: pointer; box-shadow: none; }
  .tile:disabled { opacity: .25; cursor: default; }
  .tile.placed{ background: color-mix(in srgb, var(--accent) 14%, var(--surface)); color: var(--accent-soft); border-color: color-mix(in srgb, var(--accent) 55%, transparent); }

  /* Même entrée que dans les marches (option E1). */
  .explain-link {
    display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%;
    margin-top: 12px; padding: 13px 14px; border-radius: 14px; cursor: pointer;
    color: var(--v-tx, var(--text));
    background: color-mix(in srgb, currentColor 9%, transparent);
    border: 2px solid color-mix(in srgb, currentColor 75%, transparent);
    font-family: var(--font-title); font-size: 15px; font-weight: 700;
  }
  .split { height: 1px; background: color-mix(in srgb, var(--v-tx, var(--text)) 22%, transparent); margin: 14px -4px 2px; }

  .field { display: flex; flex-direction: column; gap: 6px; }
  .field input { min-height: 56px; padding: 0 14px; background: var(--surface); color: var(--text); border: 2px solid var(--line); border-radius: 10px; font-size: 18px; }
  .field input:focus { border-color: var(--ocre); outline: none; }

  .bottom { display: flex; flex-direction: column; gap: 10px; padding: 8px 0 calc(8px + env(safe-area-inset-bottom)); }
  .letters { display: flex; gap: 8px; }
  .letter{ flex: 1; min-height: 48px; background: transparent; color: var(--text); border: 1px solid var(--chip-line); border-radius: 999px; font-size: 20px; font-weight: 600; cursor: pointer; box-shadow: none; }

  .note-obj { display: flex; gap: 10px; align-items: center; padding: 10px 12px; background: #2a2416; border-radius: 10px; font-size: 14px; line-height: 1.4; margin-bottom: 12px; }
  .note-obj img { image-rendering: pixelated; flex: none; }
  .actions { display: flex; flex-direction: column; gap: 2px; }
  .dunno { align-self: center; background: none; border: 0; min-height: 44px; padding: 0 16px; font-size: 14px; font-weight: 600; color: var(--text-2); cursor: pointer; }
  .feedback p { margin: 0; }
  .explain { background: var(--surface-2); border-radius: 10px; padding: 10px 12px; line-height: 1.45; }
  .pair { display: flex; flex-direction: column; gap: 2px; }
  .pair.expected { flex-direction: row; align-items: center; gap: 12px; }
  .strike { text-decoration: line-through; text-decoration-color: var(--accent); }

  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 20; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 21; max-width: 560px; margin: 0 auto; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0; padding: 10px 20px calc(28px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 14px; }
  .sheet h1 { margin: 0; font-size: 24px; font-weight: 700; }
  .sheet p { margin: 0; font-size: 15px; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; }

  .end { display: flex; flex-direction: column; gap: 14px; min-height: calc(100dvh - 40px - env(safe-area-inset-top)); }
  .end-head { display: flex; align-items: center; gap: 14px; padding-top: 8px; }
  .end-title { display: flex; flex-direction: column; gap: 4px; }
  .end-title h1 { margin: 0; font-size: 26px; font-weight: 700; }
  .row-card { display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; }
</style>
