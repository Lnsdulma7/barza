<script lang="ts">
  import { prenomJoueur } from '../compte/etat.svelte'
  import { avecNom } from '../../engine/compte'
  import SignalerLien from '../signalement/SignalerLien.svelte'
  import { getTargetLang, SPECIAL_LETTERS } from '../../engine/langs'
  import { phrase } from '../../engine/phrases-langue'
  // Langue apprise : attribut `lang` du texte appris (lecteurs d'écran, correcteur du clavier).
  const langue = getTargetLang()
  import { t } from '../../i18n'
  import { frNb } from '../../engine/histoires'
  import Consigne from '../Consigne.svelte'
  import { bumpChemin, loadChemin } from '../../db/jour-data'
  import { cheminStep } from '../../engine/jour'
  import { chrono } from '../../engine/chrono'
  // S1 · Session de quiz (QCM, traduction à taper, phrase à trous, mots dans l'ordre),
  // S2 · correction, S6 · confirmation de sortie, S3 · fin de session. Maquettes validées le 2026-12-09.
  import { onDestroy, onMount, tick, untrack } from 'svelte'
  import type { CardItem } from '../../engine/packs'
  import {
    answerQuiz, buildQuiz, DEFAULT_QUIZ_CONFIG, grade, isRetry, seededRng, selectItems, shuffle, skipQuiz, startQuiz,
    type Question, type QuizState, type Verdict,
  } from '../../engine/quiz'
  import { practice } from '../practice.svelte'
  import { BOSS_QUESTIONS, BOSS_TOTAL, bossEnd, bossRemaining, hitBoss, startFight } from '../../engine/boss'
  import BossVie, { type HitEvent } from '../boss/BossVie.svelte'
  import { bossHitFeedback } from '../boss/bossSfx'
  import { superBossOf } from '../../engine/quete'
  import { QUETE } from '../../db/quete-data'
  import { STAGES } from '../../db/journey-data'
  import BossFin from '../boss/BossFin.svelte'
  import { bossSprite } from '../voyage/assets'
  import { duckBossMusic, setBossRage, startBossMusic, stopBossMusic } from '../bossMusic'
  import { isRage } from '../../engine/boss-music'
  import { loadReviewContext } from '../../db/review-data'
  import { loadQuizConfig, recordQuizAnswer } from '../../db/quiz-data'
  import { verdictTitle, type Title } from '../../engine/praise'
  import Cigogne from '../Cigogne.svelte'
  import Combo from '../xp/Combo.svelte'
  import XpFin from '../xp/XpFin.svelte'
  import { go } from '../router.svelte'
  import { canSpeak, speakTarget, stopSpeech } from '../speech'
  import { answerFeedback, feedback } from '../sfx'
  import FeteFin from '../fetes/FeteFin.svelte'
  import { feteIcon } from '../fetes/store'
  import { loseHeart } from '../../db/hearts-data'
  import PlusDeCoeurs from '../coeurs/PlusDeCoeurs.svelte'
  import PerteCoeur from '../coeurs/PerteCoeur.svelte'
  import ObjetsBarre from '../objets/ObjetsBarre.svelte'
  import FantomeChip from '../succes/FantomeChip.svelte'
  import ProtectionMsg from '../objets/Protection.svelte'
  import Sablier from '../objets/Sablier.svelte'
  import { ObjetsSession } from '../objets/session.svelte'
  import { allowedKinds, respin, sablierMs, strictVerdict } from '../../engine/piment'
  import { objetIcon } from '../coeurs/store'
  import { lanternKeep, lanternStart, type Protection } from '../../engine/objets'
  import CoeursFin from '../coeurs/CoeursFin.svelte'
  import { heartsRefund } from '../../engine/hearts'
  import CoeursLigne from '../coeurs/CoeursLigne.svelte'
  import { heartsLive } from '../coeurs/store'
  import { savePaused, takePaused } from '../coeurs/paused'
  import { eclatPourTon } from '../../engine/verdict-fx'
  import { eclatVerdict } from '../fx/verdict'

  const LETTERS = SPECIAL_LETTERS[langue] ?? []

  let loading = $state(true)
  let items = $state<Map<string, CardItem>>(new Map())
  let quiz = $state<QuizState>(startQuiz([]))
  let confirmExit = $state(false)

  // Réponse en cours
  let picked = $state<number | undefined>(undefined)
  let typed = $state('')
  let placed = $state<number[]>([])
  // Correction
  let verdict = $state<Verdict | undefined>(undefined)
  let given = $state('')
  let title = $state<Title | undefined>(undefined)
  let gaveUp = $state(false)
  /** L'erreur est partie d'office dans les révisions (2026-12-10). */
  let queued = $state(false)
  let input = $state<HTMLInputElement | undefined>(undefined)

  let since = $state(new Date())
  // Super boss de ville : jusqu'à 20 questions ; 3 écus puis 7 vies à faire tomber (engine/boss-fight.ts) ; une erreur = un cœur, à 0 cœur le combat est perdu.
  const sb = untrack(() => practice.current?.superBoss)
  const sbCity = sb ? superBossOf(QUETE, sb) : undefined
  let fight = $state(startFight())
  let bossHit = $state<HitEvent | undefined>(undefined)
  let hitN = 0
  let sbMood = $state<'defi' | 'touche' | 'moqueur'>('defi')
  let sbRetenir = $state<{ ro: string; note: string }[]>([])
  // La fin n'est annoncée qu'après la correction de la dernière réponse (le coup et la perte de cœur se voient).
  let sbOver = $derived(sb && !verdict ? (bossEnd(fight, BOSS_QUESTIONS) ?? (!loading && !quiz.queue[0] ? 'perdu' : undefined)) : undefined)
  // Cœurs (v0.13) : perdus pendant ce quiz, restants après la dernière erreur, fenêtre « Plus de cœurs ».
  let lostHearts = $state(0)
  let reste = $state<number | undefined>(undefined)
  let gate = $state(false)
  type Saved = { quiz: QuizState; items: CardItem[]; since: number; lost: number }
  // Objets (v0.14) : bouclier, lanterne, fer à cheval.
  const obj = new ObjetsSession()
  let keep = $state<Set<number> | undefined>(undefined)
  let hint = $state<string | undefined>(undefined)
  let prot = $state<Protection | undefined>(undefined)
  // v0.16.3 : épée (question tranchée), sablier vide, clochette (voix seule).
  let cut = $state(false)
  let timedOut = $state(false)

  function onSword() {
    chrono.take()
    cut = true
  }

  function onSpice() {
    const kinds = allowedKinds(obj.piments)
    if (kinds) {
      const snap = $state.snapshot(quiz) as QuizState
      quiz = { ...snap, queue: respin(snap.queue, [...items.values()], kinds, seededRng(Date.now())) }
      resetAnswer()
    }
  }

  function onTimeout() {
    if (verdict || cut) return
    timedOut = true
    void validate(true)
  }

  // Clochette : le mot est lu dès qu'il s'affiche, puisqu'il n'est pas écrit.
  $effect(() => { if (deaf && q) speakTarget(q.speak) })

  function onLantern() {
    if (!q) return
    if (q.choices) keep = lanternKeep(q.choices.map((_, i) => i), (i) => i === q!.answerIndex, seededRng(Date.now()))
    else if (q.tiles) hint = q.answer.split(' ')[0]
    else hint = lanternStart(q.accepted?.[0] ?? q.answer)
  }

  async function setup() {
    loading = true
    since = new Date()
    lostHearts = 0
    gate = false
    obj.reset()
    const [ctx, config] = await Promise.all([loadReviewContext(), loadQuizConfig()])
    const rng = seededRng(Date.now())
    const pool = [...ctx.items.values()]
    items = ctx.items
    const p = practice.current
    const saved = p ? undefined : takePaused<Saved>(location.hash)
    if (saved) {
      // Reprise d'un quiz gardé à l'écran « Plus de cœurs ».
      for (const it of saved.data.items) if (!items.has(it.id)) items.set(it.id, it)
      quiz = saved.data.quiz
      since = new Date(saved.data.since)
      lostHearts = saved.data.lost
    } else if (sb) {
      fight = startFight(); bossHit = undefined; sbMood = 'defi'; sbRetenir = []
      const chosen = selectItems(pool, ctx.cards, [], rng)
      quiz = startQuiz(buildQuiz(chosen, pool, { ...DEFAULT_QUIZ_CONFIG, auto: true, length: BOSS_QUESTIONS }, rng))
    } else if (p?.pool && p.chemin) {
      // Quiz de fête du menu de fête (v0.36) : 10 questions, moitié mots de la fête, moitié révisions.
      for (const it of p.pool) items.set(it.id, it)
      const all = [...items.values()]
      const fete = shuffle(p.pool, rng).slice(0, 5)
      const ids = new Set(fete.map((i) => i.id))
      const rev = selectItems(pool, ctx.cards, [], rng).filter((i) => !ids.has(i.id)).slice(0, 5)
      quiz = startQuiz(buildQuiz(shuffle([...fete, ...rev], rng), all, { ...DEFAULT_QUIZ_CONFIG, auto: true, length: 10 }, rng))
    } else if (p?.pool) {
      // Session de fête (v0.13) : 12 questions sur les mots de la fête, tous types mélangés.
      for (const it of p.pool) items.set(it.id, it)
      const chosen = shuffle(p.pool, rng)
      quiz = startQuiz(buildQuiz(chosen, p.pool, { ...DEFAULT_QUIZ_CONFIG, auto: true, length: 12 }, rng))
    } else if (p) {
      // Entraînement ciblé (M3) : les mots du point, avec les types conseillés s'ils sont possibles.
      const chosen = shuffle(pool.filter((it) => p.itemIds.includes(it.id) && !it.deprecated), rng)
      const length = Math.min(10, Math.max(5, chosen.length * 2))
      const target = { ...DEFAULT_QUIZ_CONFIG, auto: !p.kinds.length, kinds: p.kinds, length }
      let questions = buildQuiz(chosen, pool, target, rng)
      if (!questions.length) questions = buildQuiz(chosen, pool, { ...DEFAULT_QUIZ_CONFIG, length }, rng)
      quiz = startQuiz(questions)
    } else {
      const chosen = selectItems(pool, ctx.cards, config.auto ? [] : config.themes, rng)
      quiz = startQuiz(buildQuiz(chosen, pool, config, rng))
    }
    resetAnswer()
    loading = false
  }
  onMount(setup)
  // Musique S1 « Marche de la forteresse » tout au long du combat ; le tempo monte au dernier quart de vie.
  if (sb) { onMount(() => void startBossMusic('super')); onDestroy(() => stopBossMusic()) }
  $effect(() => { if (sb) { setBossRage(isRage(bossRemaining(fight), BOSS_TOTAL)); if (sbOver) stopBossMusic() } })

  let q = $derived<Question | undefined>(quiz.queue[0])
  // Rythme de la note de fin d'exercice : le chrono part quand une question s'affiche.
  $effect(() => { if (q) chrono.start() })
  let item = $derived(q ? items.get(q.itemId) : undefined)
  let deaf = $derived(!!q && obj.has('clochette') && q.promptLang === 'ro' && !q.cloze && !verdict)
  let finished = $derived(!loading && (!q || !!sbOver))
  // Son de victoire en fin de quiz (v0.12.1), une seule fois.
  let cheered = false
  $effect(() => {
    if (finished && quiz.total > 0 && !cheered && !sb) {
      cheered = true
      feedback('fin')
      if (!practice.current || practice.current.chemin) bumpChemin('quiz')
    }
  })
  let done = $derived(sb ? fight.asked : quiz.answered.length)
  let totalQ = $derived(sb ? Math.min(BOSS_QUESTIONS, fight.asked + quiz.queue.length) : quiz.total)
  let isText = $derived(!!q && !q.choices && !q.tiles)

  let ready = $derived.by(() => {
    if (!q) return false
    if (q.choices) return picked !== undefined
    if (q.tiles) return placed.length === q.tiles.length - (q.extra ?? 0)
    return typed.trim().length > 0
  })

  // À 0 cœur, la question suivante est remplacée par la fenêtre « Plus de cœurs » (H2).
  $effect(() => {
    // En plein combat de boss, 0 cœur = combat perdu : la fenêtre ne s'ouvre qu'avant la première question.
    if (!loading && q && !verdict && $heartsLive && $heartsLive.count <= 0 && (!sb || fight.asked === 0)) gate = true
  })

  function leave(keepPlace: boolean) {
    if (keepPlace) {
      const snap = $state.snapshot(quiz) as QuizState
      const ids = new Set(snap.queue.map((x) => x.itemId))
      savePaused<Saved>({
        route: location.hash, question: Math.min(done + 1, quiz.total), kind: 'quiz', label: 'quiz',
        data: { quiz: snap, items: [...ids].map((id) => items.get(id)).filter((x): x is CardItem => !!x), since: since.getTime(), lost: lostHearts },
      })
    }
    gate = false
    quit()
  }

  function resetAnswer() {
    reste = undefined
    keep = undefined
    hint = undefined
    prot = undefined
    picked = undefined
    typed = ''
    placed = []
    verdict = undefined
    given = ''
    title = undefined
    gaveUp = false
    queued = false
    cut = false
    timedOut = false
  }

  async function validate(giveUp = false) {
    if (!q || (!ready && !giveUp) || verdict) return
    const answer = q.choices ? picked! : q.tiles ? placed.map((i) => q!.tiles![i]).join(' ') : typed
    given = giveUp ? '' : q.choices ? q.choices[picked!] : String(answer)
    gaveUp = giveUp
    verdict = giveUp ? 'faux' : strictVerdict(grade(q, answer), obj.has('aiguille'))
    title = timedOut ? { text: t('quiz.correction.tempsEcoule'), tone: 'faux' } as Title : verdictTitle(verdict, verdict === 'juste' ? quiz.combo + 1 : 0, { gaveUp })
    answerFeedback(verdict, title.tone)
    if (verdict === 'faux') {
      prot = await obj.miss(q.key)
      if (!prot) {
        lostHearts += 1
        reste = await loseHeart()
      }
    }
    if (sb) {
      const wasShielded = fight.shields === 1
      const r = hitBoss(fight, verdict, { saved: verdict === 'faux' && !!prot, heartsLeft: reste })
      fight = r.fight
      bossHit = { kind: r.hit, n: ++hitN }
      if (verdict === 'faux') {
        sbMood = 'moqueur'
        if (sbRetenir.length < 3) sbRetenir = [...sbRetenir, { ro: q.answer, note: q.prompt }]
      } else sbMood = r.hit === 'ecu-vibre' ? 'moqueur' : 'touche'
      void bossHitFeedback(r.hit, r.hit === 'ecu-brise' && wasShielded)
      duckBossMusic()
    }
    queued = await recordQuizAnswer($state.snapshot(q) as Question, verdict, given)
  }

  // Rattrapage : une fois les questions de départ toutes posées, il ne reste que les « deuxièmes essais » des erreurs.
  // Le compteur le dit (« Rattrapage 1/2 ») au lieu de rester bloqué à 10/10.
  let retryDone = $state(0)
  let retryTotal = $derived(retryDone + quiz.queue.filter(isRetry).length)
  let rattrapage = $derived(!sb && !loading && done >= quiz.total && !!q && isRetry(q))

  async function next() {
    if (!q || (!verdict && !cut)) return
    stopSpeech()
    // Pas de deuxième essai pendant un boss : l'erreur et le « presque » passent leur chemin.
    if (isRetry(q) && !sb) retryDone++
    quiz = cut || (sb && verdict !== 'juste') ? skipQuiz(quiz) : answerQuiz(quiz, verdict!, isRetry(q))
    if (sb) { sbMood = 'defi'; bossHit = undefined }
    resetAnswer()
    // Pas de focus automatique (v0.12.1) : le clavier s'ouvre seulement quand on touche la case.
  }

  function insertLetter(l: string) {
    if (!input) {
      typed += l
      return
    }
    const start = input.selectionStart ?? typed.length
    const end = input.selectionEnd ?? typed.length
    typed = typed.slice(0, start) + l + typed.slice(end)
    tick().then(() => {
      input?.setSelectionRange(start + l.length, start + l.length)
    })
  }

  function onKey(e: KeyboardEvent) {
    if (confirmExit || finished || loading) return
    if (e.key === 'Enter') {
      e.preventDefault()
      if (verdict) next()
      else validate()
    } else if (e.key === 'Escape') {
      confirmExit = true
    } else if (q?.choices && !verdict && ['1', '2', '3', '4'].includes(e.key)) {
      picked = Number(e.key) - 1
    }
  }

  function quit() {
    if (practice.current?.fete || practice.current?.chemin) go('accueil')
    else if (practice.current) go('profil', 'erreurs')
    else go(cheminAvant === 'quiz' ? 'accueil' : 'reviser')
  }
  // Quiz mélangé du chemin du jour : après le bilan, retour à l'accueil.
  let cheminAvant: string | undefined
  onMount(() => { void loadChemin().then((c) => { cheminAvant = cheminStep(c) }) })
  onDestroy(() => {
    practice.current = null
    obj.reset()
  })

  let missedWords = $derived(quiz.missed.map((id) => items.get(id)?.text ?? id))
  let rate = $derived(quiz.total ? quiz.firstTry / quiz.total : 0)
</script>

<svelte:window onkeydown={onKey} />

{#snippet listen(text: string, size = 52)}
  {#if canSpeak()}
    <button class="listen" style:width="{size}px" style:height="{size}px" aria-label={t('quiz.ecouter')} onclick={() => speakTarget(text)}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>
    </button>
  {/if}
{/snippet}

{#if loading}
  <p class="muted center">{t('quiz.preparation')}</p>
{:else if finished && quiz.total === 0}
  <section class="end">
    <div class="end-head">
      <Cigogne humeur="endormie" taille={104} />
      <div class="end-title">
        <h1>{t('quiz.vide.titre')}</h1>
        <span class="muted small14">{t('quiz.vide.texte')}</span>
      </div>
    </div>
    <div class="spacer"></div>
    <button class="btn block big-btn" onclick={quit}>{t('quiz.vide.retour')}</button>
  </section>
{:else if finished && sb && sbCity}
  <!-- B2 · Super boss vaincu / B3 · super boss raté -->
  <BossFin boss={{ id: sbCity.superBoss.id, name: sbCity.superBoss.name, stageName: STAGES.find((st) => st.id === sbCity.stage)?.name ?? '', win: sbCity.superBoss.lines.vaincu }}
    won={sbOver === 'gagne'} sub={t('quiz.boss.erreursN', { n: fight.errors })} retenir={sbRetenir} faults={fight.errors}
    onretry={() => void setup()} onlesson={() => go('reviser')} onclose={() => go('accueil', 'voyage')} />
{:else if finished && practice.current?.fete}
  <!-- E3 · Fête accomplie -->
  <FeteFin occKey={practice.current.fete.key} firstTry={quiz.firstTry} total={quiz.total} {since} />
{:else if finished}
  <!-- S3 · Fin du quiz -->
  <section class="end">
    <div class="end-head">
      <Cigogne humeur={rate >= 0.7 ? 'fiere' : 'encourage'} taille={104} />
      <div class="end-title">
        <span lang={langue} class="ocre bold small14">{rate >= 0.7 ? avecNom(phrase('bravo'), prenomJoueur()) : avecNom(phrase('bine'), prenomJoueur())}</span>
        <h1>{t('quiz.fin.titre')}</h1>
        <span class="muted small14">{t('quiz.fin.reussites', { n: quiz.firstTry, total: quiz.total })}</span>
      </div>
    </div>
    <div class="frise" aria-hidden="true"></div>
    <XpFin {since} cap={obj.cap} />
    <CoeursFin lost={lostHearts} refund={heartsRefund(quiz.firstTry, quiz.total, lostHearts)} key="quiz:{since.getTime()}" />

    {#if quiz.bestCombo >= 3}
      <div class="card row-card">
        <span class="muted small12">{t('quiz.fin.meilleurCombo')}</span>
        <span class="bold ocre">×{quiz.bestCombo}</span>
      </div>
    {/if}

    {#if missedWords.length}
      <div class="card errors">
        <span class="bold">{t('quiz.fin.erreursARevoir', { n: missedWords.length })}</span>
        <span lang={langue} class="muted small12">{missedWords.join(' · ')}</span>
        <span class="muted small12">{t('quiz.fin.parties')}</span>
      </div>
    {/if}

    <div class="spacer"></div>
    <button class="btn secondary block" onclick={setup}>{t('quiz.fin.refaire')}</button>
    <button class="btn block big-btn" onclick={quit}>{t('quiz.fin.continuer')}</button>
  </section>
{:else if q}
  <!-- S1 · Question -->
  <section class="session">
    <div class="top">
      <!-- Super boss : pas de compteur de questions, seule la barre de vie du boss compte. -->
      {#if sb}
        <span class="grow"></span>
      {:else}
        <div class="progress" role="progressbar" aria-label={t('quiz.progression')} aria-valuemin="0" aria-valuemax={totalQ} aria-valuenow={Math.min(done, totalQ)}>
          <div style:width="{(Math.min(done, totalQ) / Math.max(1, totalQ)) * 100}%" class:full={rattrapage}></div>
        </div>
        {#if rattrapage}
          <span class="count ratt" aria-live="polite">{t('quiz.rattrapage.compteur', { n: Math.min(retryDone + 1, retryTotal), total: retryTotal })}</span>
        {:else}
        <span class="count">{#if practice.current?.fete}<img class="fete-ico" src={feteIcon(practice.current.fete.icone)} alt="" width="20" height="20" />{/if}{Math.min(done, totalQ)}/{totalQ}</span>
        {/if}
      {/if}
      <button class="icon" aria-label={t('quiz.quitterLabel')} onclick={() => (confirmExit = true)}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </div>
    {#if rattrapage && retryDone === 0}
      <div class="ratt-ban" role="status"><b>{quiz.total}/{quiz.total} !</b> {t('quiz.rattrapage.bandeau', { n: retryTotal })}</div>
    {/if}
    {#if sb && sbCity}
      <BossVie name={sbCity.superBoss.name} sprite={bossSprite(sbCity.superBoss.id, sbMood)} alt={sbCity.superBoss.name} {fight} hit={bossHit} />
    {/if}
    <div class="meta">
      <span class="meta-l">
        <!-- Super boss : le nom est déjà sur la carte du boss, pas de titre au-dessus des cœurs. -->
        {#if !sb}<span class="muted small12">{practice.current ? practice.current.title : t('quiz.titreParDefaut')}{isRetry(q) ? ` · ${t('quiz.deuxiemeEssai')}` : ''}{item ? ` · ${item.level}` : ''}</span>{/if}
        {#if $heartsLive}<CoeursLigne count={$heartsLive.count} size={16} />{/if}
      </span>
      <Combo {since} />
    </div>
    <div class="ghost-l"><FantomeChip kind="quiz" {since} tick={done} /></div>
    <ObjetsBarre {obj} qKey={verdict || cut ? undefined : q.key} started={done > 0 || !!verdict} onlantern={onLantern} onsword={onSword} place="quiz" onspice={onSpice} />
    {#if obj.has('sablier') && !cut}
      <Sablier limitMs={sablierMs(q.kind)} qKey={q.key} running={!verdict && !gate && !confirmExit} onexpire={onTimeout} />
    {/if}

    <div class="prompt">
      <Consigne text={q.instruction} />
      {#if q.cloze}
        <p lang={langue} class="cloze">{q.cloze.before}<span class="hole">{typed || '…'}</span>{q.cloze.after}</p>
        <span class="muted small14 center-t">« {q.cloze.translation} » · {t('quiz.cloze.forme')} : <b lang={langue}>{q.cloze.hint}</b></span>
      {:else if deaf}
        <button class="deaf" aria-label={t('quiz.reecouter')} onclick={() => speakTarget(q!.speak)}>
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#1C140C" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>
        </button>
      {:else if q.promptLang === 'ro'}
        <div class="with-listen">
          {@render listen(q.speak)}
          <span lang={langue} class="big-prompt">{q.prompt}</span>
        </div>
      {:else}
        <span class="big-prompt">{frNb(q.prompt)}</span>
      {/if}
      {#if hint && !verdict}<span class="lhint">{t('quiz.lanterne')} <b lang={langue}>« {hint}… »</b></span>{/if}
    </div>

    <div class="spacer"></div>

    {#if cut}
      <div class="note-obj" role="status"><img src={objetIcon('epee')} alt="" width="24" height="24" /><span><b>{t('quiz.tranchee.titre')}</b> {t('quiz.tranchee.texte')}</span></div>
      <button class="btn block big-btn" onclick={next}>{t('quiz.tranchee.suivante')}</button>
    {:else if !verdict}
      {#if q.choices}
        <div class="choices" role="radiogroup" aria-label={t('quiz.propositions')}>
          {#each q.choices as c, i}
            <button role="radio" aria-checked={picked === i} class="choice" class:sel={picked === i} class:off={keep && !keep.has(i)} disabled={keep && !keep.has(i)}
              lang={q.kind === 'qcm-prod' ? 'ro' : undefined} onclick={() => (picked = i)}>{c}</button>
          {/each}
        </div>
      {:else if q.tiles}
        <div class="line-answer" aria-label={t('quiz.taPhrase')}>
          {#each placed as ti, pos}
            <button class="tile placed" lang={langue} onclick={() => (placed = placed.filter((_, k) => k !== pos))}>{q.tiles[ti]}</button>
          {:else}
            <span class="muted small14">{t('quiz.ordre.consigne')}</span>
          {/each}
        </div>
        {#if q.extra}
          <span class="muted small12 extra-hint">{t('quiz.ordre.enTrop', { n: q.extra })}</span>
        {/if}
        <div class="tiles">
          {#each q.tiles as tile, i}
            <button class="tile" lang={langue} disabled={placed.includes(i)} onclick={() => (placed = [...placed, i])}>{tile}</button>
          {/each}
        </div>
      {:else}
        <label class="field">
          <span class="muted small12">{t('quiz.saisie.taReponse')}</span>
          <input bind:this={input} bind:value={typed} lang={langue} autocomplete="off" autocapitalize="off" spellcheck="false"
            {...{ autocorrect: 'off' }} />
        </label>
        {#if langue === 'ro'}<span class="muted small12">{t('quiz.saisie.diacritiques')}</span>{/if}
      {/if}
    {/if}

    {#if verdict}
      <!-- S2 · Correction -->
      <div class="feedback {title?.tone ?? verdict}" role="status" use:eclatVerdict={eclatPourTon(title?.tone ?? verdict)}>
        <span class="v-title" lang={title?.lang}>{title?.text ?? ''}</span>
        {#if timedOut}<span class="small14">{t('objetsMoteur.tempsEcoule')}</span>{/if}
        {#if reste !== undefined}<PerteCoeur {reste} />{/if}
        {#if prot}<ProtectionMsg by={prot} />{/if}
        {#if verdict !== 'juste' && !gaveUp}
          <div class="pair"><span class="muted small12">{t('quiz.saisie.taReponse')}</span><span lang={q.kind === 'qcm-rec' ? undefined : 'ro'} class="strike">{given}</span></div>
        {/if}
        <div class="pair expected">
          <span class="grow">
            <span class="muted small12">{verdict === 'juste' ? t('quiz.correction.reponse') : t('quiz.correction.attendue')}</span>
            <span lang={q.kind === 'qcm-rec' ? undefined : 'ro'} class="bold">{q.answer}</span>
          </span>
          {@render listen(q.speak, 44)}
        </div>
        {#if verdict === 'presque'}
          <p class="small14">{t('quiz.correction.presque')}</p>
        {/if}
        {#if item && (q.kind === 'trous' || q.kind === 'ordre' || verdict !== 'juste')}
          <p class="small14 muted"><b lang={langue}>{item.text}</b> : {item.fr}</p>
        {/if}
        {#if verdict === 'faux' && queued}
          <p class="small12 queued">{t('quiz.correction.ajoute')}</p>
        {/if}
        <button class="btn block big-btn" onclick={next}>{t('quiz.correction.continuer')}</button>
        <SignalerLien ctx={{ ecran: 'quiz', itemId: q.itemId, prompt: q.prompt, attendu: q.answer, donnee: given || undefined }} />
        {#if verdict !== 'juste' && !isRetry(q)}
          <span class="muted small12 center">{t('quiz.correction.reviendra')}</span>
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
          <button class="btn big-btn block" disabled={!ready} onclick={() => validate()}>{t('quiz.saisie.valider')}</button>
          {#if isText || q.tiles}
            <button class="dunno" onclick={() => validate(true)}>{t('quiz.saisie.jeNeSaisPas')}</button>
          {/if}
        </div>
      </div>
    {/if}
  </section>

  {#if confirmExit}
    <!-- S6 · Quitter le quiz ? -->
    <div class="scrim" role="presentation" onclick={() => (confirmExit = false)}></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="exit-title">
      <div class="handle" aria-hidden="true"></div>
      <h1 id="exit-title">{t('quiz.quitter.titre')}</h1>
      <p class="muted">
        {#if done}{t('quiz.quitter.gardees', { n: done })}{:else}{t('quiz.quitter.rienPerdu')}{/if}
      </p>
      <!-- svelte-ignore a11y_autofocus -->
      <button class="btn block big-btn" autofocus onclick={() => (confirmExit = false)}>{t('quiz.quitter.continuer')}</button>
      <button class="btn secondary block" onclick={quit}>{t('quiz.quitter.quitter')}</button>
    </div>
  {/if}
{/if}

{#if gate && q}
  <PlusDeCoeurs question={Math.min(done + 1, quiz.total)} nom="quiz" keep={!practice.current} onresume={() => (gate = false)} onquit={leave} />
{/if}

<style>
  .ghost-l:empty { display: none; }
  .ghost-l { display: flex; }
  .meta-l { display: flex; flex-direction: column; gap: 4px; }
  .center { text-align: center; }
  .bold { font-weight: 700; }
  .ocre { color: var(--ocre); }
  .small12 { font-size: 12px; }
  .small14 { font-size: 14px; }
  .spacer { flex: 1; }
  .grow { flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .big-btn { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; }
  .btn.secondary:disabled { opacity: .7; cursor: default; }

  .session { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 40px - env(safe-area-inset-top)); }
  .top { display: flex; align-items: center; gap: 14px; }
  .progress { flex: 1; height: 10px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .progress div { height: 100%; background: var(--ocre); transition: width .3s ease; }
  .progress div.full { background: var(--accent); }
  .ratt { color: var(--ocre); font-weight: 800; }
  .ratt-ban { background: color-mix(in srgb, var(--ocre) 16%, var(--surface)); border-radius: var(--radius-s); padding: 8px 12px; font-size: 13px; line-height: 1.4; }
  .count { font-size: 13px; font-weight: 600; color: var(--text-2); }
  .count { display: inline-flex; align-items: center; gap: 6px; }
  .fete-ico { image-rendering: pixelated; }
  .icon { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; padding: 0; cursor: pointer; }
  .meta { display: flex; justify-content: space-between; align-items: center; min-height: 28px; }
  .combo { font-size: 13px; font-weight: 700; color: var(--ocre); border: 0; border-radius: 999px; padding: 3px 10px; }

  .deaf { width: 84px; height: 84px; border-radius: 50%; background: var(--ocre); border: none; display: grid; place-items: center; cursor: pointer; }
  .note-obj { display: flex; gap: 10px; align-items: center; padding: 10px 12px; background: #2a2416; border-radius: 10px; font-size: 14px; line-height: 1.4; margin-bottom: 12px; }
  .note-obj img { image-rendering: pixelated; flex: none; }
  .prompt { display: flex; flex-direction: column; gap: 12px; padding-top: 16px; }
  /* Proposition B (Léo, 2026-12-12) : sous la bulle de consigne de Barza, la question seule, grande et centrée. */
  .with-listen { display: flex; align-items: center; justify-content: center; gap: 14px; }
  .big-prompt { font-family: var(--font-title); font-size: 30px; font-weight: 700; line-height: 1.2; overflow-wrap: anywhere; text-align: center; }
  .prompt > .big-prompt { align-self: center; }
  .cloze { font-family: var(--font-title); font-size: 24px; font-weight: 700; line-height: 1.4; margin: 0; text-align: center; }
  .center-t { text-align: center; }
  .hole { display: inline-block; min-width: 3em; border-bottom: 2px solid var(--ocre); color: var(--ocre); padding: 0 4px; text-align: center; }
  .listen { flex: none; border-radius: 999px; background: var(--surface-2); border: 0; display: grid; place-items: center; cursor: pointer; padding: 0; }

  .choices { display: flex; flex-direction: column; gap: 10px; }
  .choice.off { text-decoration: line-through; opacity: .45; }
  .lhint { font-size: 13px; color: var(--ocre); }
  .choice{ width: 100%; min-height: 56px; text-align: left; padding: 12px 16px; background: transparent; color: var(--text); border: 1px solid var(--chip-line); border-radius: 20px; font-size: 16px; font-weight: 600; cursor: pointer; box-shadow: none; }
  .choice.sel{ background: color-mix(in srgb, var(--accent) 14%, var(--surface)); color: var(--accent-soft); border-color: color-mix(in srgb, var(--accent) 55%, transparent); }

  .line-answer { min-height: 64px; display: flex; flex-wrap: wrap; gap: 8px; align-content: flex-start; padding: 10px 0; border-bottom: 2px solid var(--line); }
  .tiles { display: flex; flex-wrap: wrap; gap: 8px; }
  .tile{ min-height: 46px; padding: 0 14px; border-radius: 999px; background: transparent; color: var(--text); border: 1px solid var(--chip-line); font-size: 16px; font-weight: 600; cursor: pointer; box-shadow: none; }
  .tile:disabled { opacity: .25; cursor: default; }
  .tile.placed{ background: color-mix(in srgb, var(--accent) 14%, var(--surface)); color: var(--accent-soft); border-color: color-mix(in srgb, var(--accent) 55%, transparent); }

  .field { display: flex; flex-direction: column; gap: 6px; }
  .field input { min-height: 56px; padding: 0 14px; background: var(--surface); color: var(--text); border: 2px solid var(--line); border-radius: 10px; font-size: 18px; }
  .field input:focus { border-color: var(--ocre); outline: none; }

  .bottom { display: flex; flex-direction: column; gap: 10px; padding: 8px 0; position: sticky; bottom: 0; margin-top: auto; background: linear-gradient(to bottom, transparent, var(--bg) 10px); z-index: 4; }
  .letters { display: flex; gap: 8px; }
  .letter{ flex: 1; min-height: 48px; background: transparent; color: var(--text); border: 1px solid var(--chip-line); border-radius: 999px; font-size: 20px; font-weight: 600; cursor: pointer; box-shadow: none; }

  /* « Excellent » : réservé aux séries, en violet (2026-12-10). */
  .queued { margin: 0; color: var(--text-2); }
  .actions { display: flex; flex-direction: column; gap: 2px; }
  .dunno { align-self: center; background: none; border: 0; min-height: 44px; padding: 0 16px; font-size: 14px; font-weight: 600; color: var(--text-2); cursor: pointer; }
  .extra-hint { color: var(--ocre); }
  .feedback p { margin: 0; }
  .pair { display: flex; flex-direction: column; gap: 2px; }
  .pair.expected { flex-direction: row; align-items: center; gap: 12px; background: var(--surface-2); border-radius: 10px; padding: 10px 12px; }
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
  .errors, .row-card { display: flex; flex-direction: column; gap: 6px; padding: 12px 14px; }
  .row-card { flex-direction: row; justify-content: space-between; align-items: center; }
</style>
