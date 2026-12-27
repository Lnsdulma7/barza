<script lang="ts">
  import { avecPrenom } from '../compte/etat.svelte'
  import { t } from '../../i18n'
  import Consigne from '../Consigne.svelte'
  import { bumpChemin } from '../../db/jour-data'
  import { endFlow, inFlow } from '../jour/apprendre'
  import { chrono } from '../../engine/chrono'
  // C4 · Exercices de conjugaison (tableau, sprint, roulette, choix du temps) et B1 · boss des irréguliers.
  // Maquettes validées le 2026-12-09. Plein écran : la barre d'onglets disparaît.
  import { onDestroy, onMount, tick } from 'svelte'
  import { loadConjContext, loadConjSettings, recordBossWin, recordForm, recordTable, saveConjSettings, type ConjContext } from '../../db/conj-data'
  import {
    answerBoss, bossPrompts, choiceQuestion, filterVerbs, gradeForm, pickChoices, pickTables, randomPrompt, slots, startBoss,
    ROULETTE_RELAUNCHES, SPRINT_SECONDS, TENSE_BY_ID,
    type BossState, type ChoiceQuestion, type FormPrompt, type Pair, type Slot,
  } from '../../engine/conj'
  import { bossEnd } from '../../engine/boss-fight'
  import type { VerbItem } from '../../engine/content-types'
  import BossVie, { type HitEvent } from '../boss/BossVie.svelte'
  import { bossHitFeedback } from '../boss/bossSfx'
  import { bossSprite, type BossMood } from '../voyage/assets'
  import { seededRng, type Verdict } from '../../engine/quiz'
  import Cigogne from '../Cigogne.svelte'
  import Combo from '../xp/Combo.svelte'
  import XpFin from '../xp/XpFin.svelte'
  import { go } from '../router.svelte'
  import { canSpeak, speakTarget, stopSpeech } from '../speech'
  import { EXCELLENT_COMBO, verdictTitle, type Title } from '../../engine/praise'
  import { answerFeedback, feedback, haptic } from '../sfx'
  import { startBossMusic, stopBossMusic } from '../bossMusic'
  import { startMiniMusic, stopMiniMusic } from '../miniMusic'
  import { conjSession, type ConjSessionConfig } from './state.svelte'
  import { loseHeart } from '../../db/hearts-data'
  import PlusDeCoeurs from '../coeurs/PlusDeCoeurs.svelte'
  import PerteCoeur from '../coeurs/PerteCoeur.svelte'
  import ObjetsBarre from '../objets/ObjetsBarre.svelte'
  import Sablier from '../objets/Sablier.svelte'
  import { sablierMs, strictVerdict } from '../../engine/piment'
  import FantomeChip from '../succes/FantomeChip.svelte'
  import ProtectionMsg from '../objets/Protection.svelte'
  import { ObjetsSession } from '../objets/session.svelte'
  import type { Protection } from '../../engine/objets'
  import { CONJ_BOSS_TEMPS_BY_ID } from '../../engine/conj-boss'
  import { winBoss } from '../../db/objets-data'
  import { objetIcon } from '../coeurs/store'
  import type { BossReward } from '../../engine/objets'
  import CoeursFin from '../coeurs/CoeursFin.svelte'
  import EncouragementPage from '../EncouragementPage.svelte'
  import { shouldEncourage } from '../../engine/encouragement'
  import { heartsRefund } from '../../engine/hearts'
  import CoeursLigne from '../coeurs/CoeursLigne.svelte'
  import { heartsLive } from '../coeurs/store'
  import './conj.css'
  import { lossTrophee, winTrophee, type TropheeUp } from '../../db/trophees-data'
  import TropheeGagne from '../trophees/TropheeGagne.svelte'
  import { eclatPourTon } from '../../engine/verdict-fx'
  import { eclatVerdict } from '../fx/verdict'

  const LETTERS = ['ă', 'â', 'î', 'ș', 'ț']

  let cfg = $state<ConjSessionConfig | null>(null)
  let ctx = $state<ConjContext | null>(null)
  let loading = $state(true)
  let confirmExit = $state(false)
  let finished = $state(false)
  // Musique de combat du boss des irréguliers (v0.17) : de la 1re question à la fin.
  onDestroy(() => stopBossMusic())
  $effect(() => { if (cfg?.mode === 'boss' && !loading && !finished) void startBossMusic('apprendre'); else stopBossMusic() })
  // Musique de fond (chill hop) pendant les exercices hors boss ; le sprint chronométré reste sans musique.
  onDestroy(() => stopMiniMusic())
  $effect(() => { if (cfg && cfg.mode !== 'boss' && cfg.mode !== 'sprint' && !loading && !finished) void startMiniMusic('hop'); else stopMiniMusic() })
  // Son de victoire en fin d'exercice (v0.12.1), sauf boss raté. Remis à zéro avec `finished`.
  let cheered = false
  $effect(() => {
    if (!finished) cheered = false
    else if (!cheered && (mode === 'boss' ? bossOver === 'gagne' : mode === 'sprint' || total > 0)) {
      cheered = true
      feedback('fin')
      bumpChemin('apprendre')
    }
  })
  let rng = seededRng(Date.now())

  // Suivi commun
  let index = $state(0)
  let total = $state(0)
  let correct = $state(0)
  let answered = $state(0)
  let combo = $state(0)
  let bestCombo = $state(0)
  let misses = $state<{ wrong: string; right: string; what: string }[]>([])

  // Tableau
  let tables = $state<Pair[]>([])
  let cells = $state<Slot[]>([])
  let typedCells = $state<string[]>([])
  let cellVerdicts = $state<Verdict[] | null>(null)
  let focusIdx = $state(0)
  let inputs = $state<HTMLInputElement[]>([])

  // Une forme (sprint, roulette, boss)
  let prompt = $state<FormPrompt | null>(null)
  let prompts = $state<FormPrompt[]>([])
  let typed = $state('')
  let verdict = $state<Verdict | null>(null)
  let title = $state<Title | undefined>(undefined)
  let gaveUp = $state(false)
  let single = $state<HTMLInputElement | undefined>(undefined)
  let relaunches = $state(ROULETTE_RELAUNCHES)
  let history = $state<{ ok: Verdict; text: string; expected: string; what: string }[]>([])

  // Sprint
  let left = $state(SPRINT_SECONDS)
  let timer: ReturnType<typeof setInterval> | undefined
  let record = $state(0)
  let newRecord = $state(false)

  // Choix du temps
  let choices = $state<ChoiceQuestion[]>([])
  let picked = $state<number | undefined>(undefined)

  // Boss
  let boss = $state<BossState>(startBoss())
  let bossHit = $state<HitEvent | undefined>(undefined)
  let hitN = 0
  /** Fin du combat : boss tombé, cœurs à 0 ou questions épuisées. */
  let bossOver = $derived(cfg?.mode === 'boss' && total > 0 ? bossEnd(boss, total) : undefined)
  let bossId = $derived(cfg?.bossId ?? 'spiridus')
  let bossName = $derived(CONJ_BOSS_TEMPS_BY_ID.get(bossId)?.name ?? 'Spiridușul')
  let bossFace = $derived<BossMood>(!verdict ? 'defi' : verdict === 'faux' || bossHit?.kind === 'ecu-vibre' ? 'moqueur' : 'touche')
  let bossMood = $state<'triste' | 'encourage' | 'fiere'>('fiere')

  let verbs = $derived(ctx && cfg ? (cfg.verbIds.length ? cfg.verbIds.map((id) => ctx!.byId.get(id)).filter((v): v is VerbItem => !!v) : ctx.verbs) : [])
  let mode = $derived(cfg?.mode ?? 'tableau')
  let current = $derived(mode === 'tableau' && ctx ? ctx.byId.get(tables[index]?.verbId ?? '') : undefined)
  let currentTense = $derived(tables[index]?.tense)
  let q = $derived(mode === 'choix' ? choices[index] : undefined)
  // Rythme de la note de fin d'exercice : le chrono part à chaque tableau, forme ou question affichée.
  $effect(() => { void cells; void prompt; void q; chrono.start() })

  onMount(async () => {
    cfg = conjSession.current
    if (!cfg) {
      go('apprendre', 'conjugaisons')
      return
    }
    ctx = await loadConjContext()
    record = (await loadConjSettings('sprintRecord', { best: 0 })).best
    start()
  })
  onDestroy(() => {
    clearInterval(timer)
    obj.reset()
  })

  let since = $state(new Date())

  // Cœurs (v0.13) : une erreur coûte un cœur (un tableau raté = un seul cœur). Pas de « garder ma place » ici :
  // la séance se relance en un geste depuis Conjugaisons.
  let lostHearts = $state(0)
  let reste = $state<number | undefined>(undefined)
  let gate = $state(false)
  // Objets (v0.14) : bouclier et fer à cheval (pas de lanterne en conjugaison).
  const obj = new ObjetsSession()
  let prot = $state<Protection | undefined>(undefined)
  let loot = $state<(BossReward & { chestKey?: string }) | undefined>(undefined)
  let tropheeUps = $state<TropheeUp[]>()
  /** Une erreur : -1 cœur, sauf si un objet la protège. Renvoie true si elle est protégée. */
  async function heartMiss(key = `q${answered}`): Promise<boolean> {
    prot = await obj.miss(key)
    if (prot) return true
    lostHearts += 1
    reste = await loseHeart()
    return false
  }
  // v0.16.3 : épée (tableau, roulette, choix du temps ; jamais en sprint ni en boss), sablier vide, aiguille.
  let timedOut = $state(false)
  let swordMsg = $state(false)
  let aiguille = $derived(obj.has('aiguille'))
  function onSword() {
    chrono.take()
    swordMsg = true
    total -= 1
    if (mode === 'tableau') {
      tables = tables.filter((_, i) => i !== index)
      if (index >= tables.length) finished = true
      else loadTable()
    } else if (mode === 'choix') {
      choices = choices.filter((_, i) => i !== index)
      picked = undefined
      if (index >= choices.length) finished = true
    } else if (index >= total) finished = true
    else nextPrompt()
  }
  function onTimeout() {
    timedOut = true
    if (mode === 'tableau') void validateTable(true)
    else if (mode === 'choix') void validateChoice(true)
    else void validateSingle(true)
  }

  // Encouragement de Barza aux trois quarts (v0.27) : une fois par exercice, jamais en sprint (le chrono tourne) ni en boss.
  let cheerShown = false
  let cheer = $state(false)
  function maybeCheer(done: number, count: number) {
    if (mode === 'sprint' || mode === 'boss' || finished) return
    if (shouldEncourage(done, count, cheerShown)) { cheerShown = true; cheer = true }
  }
  function endCheer() {
    cheer = false
    chrono.start() // le temps de réflexion ne compte qu'à partir d'ici
  }

  // Pendant un sprint, pas d'interruption : la fenêtre ne s'ouvre qu'avant la première réponse (chrono arrêté).
  let waiting = $derived(mode === 'tableau' ? !cellVerdicts : mode === 'sprint' ? answered === 0 : !verdict)
  $effect(() => {
    // En plein combat de boss, 0 cœur = combat perdu : la fenêtre ne s'ouvre qu'avant la première question.
    if (!loading && !finished && waiting && $heartsLive && $heartsLive.count <= 0 && !gate && (mode !== 'boss' || answered === 0)) {
      gate = true
      if (mode === 'sprint') clearInterval(timer)
    }
  })
  function resumeFromGate() {
    gate = false
    if (mode === 'sprint') start()
  }

  function start() {
    if (!cfg || !ctx) return
    rng = seededRng(Date.now())
    index = 0; correct = 0; answered = 0; combo = 0; bestCombo = 0; misses = []; history = []; lostHearts = 0; reste = undefined; prot = undefined; loot = undefined; tropheeUps = undefined; obj.reset()
    since = new Date()
    finished = false; newRecord = false; confirmExit = false; cheerShown = false; cheer = false
    if (mode === 'tableau') {
      tables = cfg.pairs?.length
        ? cfg.pairs.filter((p) => ctx!.byId.has(p.verbId))
        : pickTables({ verbs, tenses: cfg.tenses, count: cfg.length, skills: ctx.skills, now: new Date(), rng })
      total = tables.length
      loadTable()
    } else if (mode === 'choix') {
      choices = pickChoices(ctx.exercises, cfg.tenses, cfg.length, rng).map((e) => choiceQuestion(e, rng))
      total = choices.length
      picked = undefined; verdict = null
    } else if (mode === 'boss') {
      const bt = cfg.bossId ? CONJ_BOSS_TEMPS_BY_ID.get(cfg.bossId) : undefined
      prompts = bt ? bossPrompts(ctx.verbs, rng, { tenses: bt.tenses, keep: bt.keep }) : bossPrompts(ctx.verbs, rng)
      total = prompts.length
      boss = startBoss()
      bossHit = undefined
      bossMood = 'fiere'
      nextPrompt()
    } else {
      total = mode === 'sprint' ? 0 : cfg.length
      relaunches = ROULETTE_RELAUNCHES
      nextPrompt()
      if (mode === 'sprint') {
        left = SPRINT_SECONDS
        clearInterval(timer)
        timer = setInterval(() => {
          left -= 1
          // Pack de vibrations (v0.16.3) : un tic à chacune des 5 dernières secondes.
          if (left > 0 && left <= 5) haptic('chrono')
          if (left <= 0) endSprint()
        }, 1000)
      }
    }
    loading = false
    if (!total && mode !== 'sprint') finished = true
  }

  // ————— Tableau —————
  function loadTable() {
    const p = tables[index]
    const v = p && ctx?.byId.get(p.verbId)
    cells = v ? slots(v, p.tense) : []
    typedCells = cells.map(() => '')
    cellVerdicts = null
    focusIdx = 0
    // Pas de focus automatique (v0.12.1) : le clavier s'ouvre seulement quand on touche une case.
  }

  let tableReady = $derived(typedCells.length > 0 && typedCells.every((t) => t.trim()))

  async function validateTable(giveUp = false) {
    if ((!tableReady && !giveUp) || cellVerdicts || !current || !currentTense) return
    // « Je ne sais pas » : les cases vides comptent comme ratées, les autres sont corrigées.
    gaveUp = giveUp
    swordMsg = false
    cellVerdicts = cells.map((c, i) => (typedCells[i].trim() && !timedOut ? strictVerdict(gradeForm(typedCells[i], c.accepted), aiguille) : 'faux'))
    const ok = cellVerdicts.filter((v) => v !== 'faux').length
    answered += cells.length
    correct += ok
    const allGood = cellVerdicts.every((v) => v === 'juste')
    combo = allGood ? combo + 1 : 0
    bestCombo = Math.max(bestCombo, combo)
    title = timedOut ? { text: t('quiz.correction.tempsEcoule'), tone: 'faux' } : verdictTitle(allGood ? 'juste' : 'faux', combo)
    cells.forEach((c, i) => {
      if (cellVerdicts![i] === 'faux') misses = [...misses, { wrong: typedCells[i], right: c.expected, what: `${current!.inf} · ${TENSE_BY_ID[currentTense!].au} · ${c.person}` }]
    })
    answerFeedback(cellVerdicts.some((v) => v === 'faux') ? 'faux' : cellVerdicts.some((v) => v === 'presque') ? 'presque' : 'juste', title.tone)
    if (cellVerdicts.some((v) => v === 'faux')) await heartMiss()
    await recordTable(current.id, currentTense, $state.snapshot(cells) as Slot[], $state.snapshot(typedCells) as string[], $state.snapshot(cellVerdicts) as Verdict[])
  }

  function nextTable() {
    // « Continuer » coupe net la récitation (retour de Léo, 2026-12-10).
    stopSpeech()
    gaveUp = false
    timedOut = false
    reste = undefined
    prot = undefined
    index += 1
    if (index >= tables.length) finished = true
    else { loadTable(); maybeCheer(index, tables.length) }
  }

  // ————— Formes isolées —————
  function nextPrompt() {
    stopSpeech()
    typed = ''
    verdict = null
    gaveUp = false
    timedOut = false
    if (mode !== 'sprint') { reste = undefined; prot = undefined }
    if (mode === 'boss') prompt = prompts[boss.asked] ?? null
    else prompt = randomPrompt(verbs, cfg!.tenses, rng, prompt ?? undefined)
  }

  function relaunch() {
    if (relaunches <= 0 || verdict) return
    relaunches -= 1
    nextPrompt()
  }

  async function validateSingle(giveUp = false) {
    if (!prompt || verdict || (!typed.trim() && !giveUp)) return
    if (giveUp) typed = ''
    gaveUp = giveUp
    swordMsg = false
    const v: Verdict = giveUp ? 'faux' : strictVerdict(gradeForm(typed, prompt.accepted), aiguille && mode !== 'boss')
    const what = `${prompt.inf} · ${TENSE_BY_ID[prompt.tense].au} · ${prompt.person}`
    answered += 1
    if (v !== 'faux') correct += 1
    combo = v === 'juste' ? combo + 1 : v === 'presque' ? combo : 0
    bestCombo = Math.max(bestCombo, combo)
    answerFeedback(v, v === 'juste' && combo >= EXCELLENT_COMBO ? 'excellent' : undefined)
    let saved = false
    if (v === 'faux') {
      misses = [...misses, { wrong: typed, right: prompt.expected, what }]
      if (mode === 'sprint') heartMiss()
      else saved = await heartMiss()
    }
    const p = $state.snapshot(prompt) as FormPrompt
    recordForm(p, mode, v, typed)
    if (mode === 'sprint') {
      // Pas de correction détaillée pendant le sprint : on enchaîne.
      history = [{ ok: v, text: typed, expected: p.expected, what }, ...history].slice(0, 3)
      nextPrompt()
      return
    }
    title = timedOut ? { text: t('quiz.correction.tempsEcoule'), tone: 'faux' } : verdictTitle(v, combo, { gaveUp: giveUp })
    verdict = v
    if (mode === 'boss') {
      const wasShielded = boss.shields === 1
      const r = answerBoss(boss, v, { saved, heartsLeft: reste })
      boss = r.fight
      bossHit = { kind: r.hit, n: ++hitN }
      if (v === 'faux') bossMood = 'encourage'
      void bossHitFeedback(r.hit, r.hit === 'ecu-brise' && wasShielded)
    }
  }

  async function nextSingle() {
    if (!verdict) return
    if (mode === 'boss') {
      bossHit = undefined
      if (bossOver) return endBoss()
      index = boss.asked
      nextPrompt()
      return
    }
    index += 1
    if (index >= total) finished = true
    else {
      relaunches = Math.max(relaunches, 0)
      nextPrompt()
      maybeCheer(index, total)
    }
  }

  async function endSprint() {
    clearInterval(timer)
    left = 0
    finished = true
    if (correct > record) {
      newRecord = record > 0
      record = correct
      await saveConjSettings('sprintRecord', { best: correct })
    }
  }

  async function endBoss() {
    finished = true
    if (bossOver === 'gagne') {
      bossMood = 'fiere'
      loot = await winBoss(cfg?.bossId ?? 'spiridus')
      if (!cfg?.bossId) await recordBossWin()
      tropheeUps = await winTrophee(cfg?.bossId ?? 'spiridus', correct === answered)
    } else {
      // Cigogne triste brièvement après un boss raté, puis elle encourage (décision du 2026-12-09).
      bossMood = 'triste'
      void lossTrophee(cfg?.bossId ?? 'spiridus')
      setTimeout(() => (bossMood = 'encourage'), 1800)
    }
  }

  // ————— Choix du temps —————
  async function validateChoice(timeout = false) {
    if (!q || (picked === undefined && !timeout) || verdict) return
    swordMsg = false
    const v: Verdict = !timeout && picked === q.answerIndex ? 'juste' : 'faux'
    verdict = v
    answered += 1
    if (v === 'juste') correct += 1
    combo = v === 'juste' ? combo + 1 : 0
    bestCombo = Math.max(bestCombo, combo)
    title = timeout ? { text: t('quiz.correction.tempsEcoule'), tone: 'faux' } : verdictTitle(v, combo)
    answerFeedback(v, title.tone)
    const pickedText = picked === undefined ? '' : q.options[picked]
    if (v === 'faux') {
      misses = [...misses, { wrong: pickedText, right: q.options[q.answerIndex], what: q.before + '…' }]
      heartMiss()
    }
    if (q.verbId && q.tense) recordForm({ verbId: q.verbId, tense: q.tense, expected: q.accepted[0] }, 'choix', v, pickedText)
  }

  function nextChoice() {
    stopSpeech()
    index += 1
    picked = undefined
    verdict = null
    timedOut = false
    reste = undefined
    prot = undefined
    if (index >= total) finished = true
    else maybeCheer(index, total)
  }

  // ————— Clavier et lettres —————
  function insertLetter(l: string) {
    const el = mode === 'tableau' ? inputs[focusIdx] : single
    const get = () => (mode === 'tableau' ? typedCells[focusIdx] : typed)
    const set = (s: string) => (mode === 'tableau' ? (typedCells[focusIdx] = s) : (typed = s))
    const val = get()
    // On ne rouvre pas le clavier si la case n'était pas déjà en cours de saisie (v0.12.1).
    const typing = !!el && document.activeElement === el
    const startPos = el?.selectionStart ?? val.length
    const end = el?.selectionEnd ?? val.length
    set(val.slice(0, startPos) + l + val.slice(end))
    tick().then(() => {
      if (typing) el?.focus()
      el?.setSelectionRange(startPos + l.length, startPos + l.length)
    })
  }

  function onKey(e: KeyboardEvent) {
    if (cheer || confirmExit || finished || loading) return
    if (e.key === 'Escape') { confirmExit = true; return }
    if (e.key !== 'Enter') return
    e.preventDefault()
    if (mode === 'tableau') {
      if (cellVerdicts) nextTable()
      else if (focusIdx < cells.length - 1 && !tableReady) inputs[focusIdx + 1]?.focus()
      else validateTable()
    } else if (mode === 'choix') {
      if (verdict) nextChoice()
      else validateChoice()
    } else if (verdict) nextSingle()
    else validateSingle()
  }

  function quit() {
    stopSpeech()
    clearInterval(timer)
    conjSession.current = null
    // Lancée depuis « Aujourd'hui » : retour à l'accueil.
    if (inFlow()) { endFlow(); go('accueil') }
    else go('apprendre', 'conjugaisons')
  }

  let progressNow = $derived(mode === 'boss' ? boss.asked : index)
  let rate = $derived(answered ? correct / answered : 0)
</script>

<svelte:window onkeydown={onKey} />

{#snippet listen(text: string)}
  {#if canSpeak()}
    <button class="cj-listen" aria-label={t('conj.ecouter')} onclick={() => speakTarget(text)}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>
    </button>
  {/if}
{/snippet}

{#snippet extras(key: string | undefined, limit: number)}
  {#if swordMsg}
    <div class="note-obj" role="status"><img src={objetIcon('epee')} alt="" width="22" height="22" /><span><b>{t('quiz.tranchee.titre')}</b> {t('conjSession.tranchee')}</span></div>
  {/if}
  {#if obj.has('sablier') && key}
    <Sablier limitMs={limit} qKey={key} running={!gate && !confirmExit && !cheer} onexpire={onTimeout} />
  {/if}
{/snippet}

{#snippet letters()}
  <div class="letters" aria-label={t('quiz.saisie.lettres')}>
    {#each LETTERS as l}
      <button class="letter" onpointerdown={(e) => e.preventDefault()} onclick={() => insertLetter(l)}>{l}</button>
    {/each}
  </div>
{/snippet}

{#snippet closeBtn()}
  <button class="cj-icon" aria-label={t('conjSession.quitterLabel')} onclick={() => (answered ? (confirmExit = true) : quit())}>
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
  </button>
{/snippet}

{#if loading}
  <p class="muted">{t('conjSession.preparation')}</p>
{:else if finished}
  <!-- Fin de séance -->
  <section class="screen">
    <div class="end-head">
      {#if mode === 'boss'}
        <Cigogne humeur={bossMood} taille={104} />
      {:else}
        <Cigogne humeur={total === 0 && mode !== 'sprint' ? 'endormie' : rate >= 0.7 ? 'fiere' : 'encourage'} taille={104} />
      {/if}
      <div class="end-title">
        {#if mode === 'boss'}
          <span class="ocre bold small14">{bossOver === 'gagne' ? t('conjSession.fin.bossVaincu') : t('conjSession.fin.pasCetteFois')}</span>
          <h1>{bossOver === 'gagne' ? avecPrenom('conjSession.fin.bravo') : t('conjSession.fin.bossResiste')}</h1>
          <span class="muted small14">{t('conjSession.fin.bonnesSur', { n: correct, total: answered })}</span>
        {:else if mode === 'sprint'}
          <span class="ocre bold small14">{newRecord ? t('conjSession.fin.record') : t('conjSession.fin.sprintTermine')}</span>
          <h1>{t('conjSession.fin.bonnes', { n: correct })}</h1>
          <span class="muted small14">{t('conjSession.fin.tonRecord', { n: record })}</span>
        {:else if total === 0}
          <h1>{t('conjSession.fin.rien')}</h1>
          <span class="muted small14">{t('conjSession.fin.rienTexte')}</span>
        {:else}
          <h1>{t('conjSession.fin.terminee')}</h1>
          <span class="muted small14">{t('conjSession.fin.justesSur', { n: correct, total: answered })}</span>
        {/if}
      </div>
    </div>
    <div class="frise" aria-hidden="true"></div>
    <!-- Boss vaincu : pas de compte des cœurs restants (demande de Léo, 2026-12-22). -->
    {#if total > 0 || mode === 'sprint'}<XpFin {since} cap={obj.cap} />{#if bossOver !== 'gagne'}<CoeursFin lost={lostHearts} refund={heartsRefund(correct, answered, lostHearts, mode === 'boss')} key="conj:{since.getTime()}" />{/if}{/if}
    {#if mode === 'boss' && bossOver === 'gagne' && loot}
      {#if loot.chest}
        <a class="cj-card row-card loot" href="#/profil/coffre/{encodeURIComponent(loot.chestKey ?? '')}"><img src={objetIcon('coffre')} alt="" width="32" height="32" /><span class="grow-t"><b>{t('conjSession.fin.coffre')}</b><span class="muted small12">{t('conjSession.fin.coffreSous', { lei: loot.lei })}</span></span></a>
      {:else if loot.objet}
        <div class="cj-card row-card loot"><img src={objetIcon(loot.objet)} alt="" width="32" height="32" /><span class="grow-t"><b>{t('conjSession.fin.objet')}</b><span class="muted small12">{t('conjSession.fin.objetSous')}</span></span></div>
      {/if}
      {#if tropheeUps?.length}<TropheeGagne ups={tropheeUps} />{/if}
    {:else if mode === 'boss'}
      <p class="muted small14">{t('conjSession.fin.ratees')}</p>
    {/if}
    {#if bestCombo >= 3}
      <div class="cj-card row-card"><span class="muted small14">{t('quiz.fin.meilleurCombo')}</span><span class="bold ocre">×{bestCombo}</span></div>
    {/if}
    {#if misses.length}
      <div class="cj-card misses">
        <span class="bold">{t('conjSession.fin.erreurs', { n: misses.length })}</span>
        {#each misses.slice(0, 6) as m}
          <span class="small14"><span class="muted">{m.what}</span> : <s class="muted">{m.wrong}</s> → <b lang="ro">{m.right}</b></span>
        {/each}
        <span class="muted small12">{t('conjSession.fin.reviendront')}</span>
      </div>
    {/if}
    <div class="grow"></div>
    {#if total > 0 || mode === 'sprint'}
      <button class="btn secondary block" onclick={start}>{mode === 'boss' ? t('conjSession.fin.retenter') : t('conjSession.fin.recommencer')}</button>
    {/if}
    <button class="btn block cj-big" onclick={quit}>{t('conjSession.fin.terminer')}</button>
  </section>
{:else if mode === 'tableau' && current && currentTense}
  <!-- C4 · Tableau à compléter -->
  <section class="screen">
    <div class="top">
      <div class="progress" role="progressbar" aria-label={t('commun.progression')} aria-valuemin="0" aria-valuemax={total} aria-valuenow={progressNow}><div style:width="{(progressNow / Math.max(1, total)) * 100}%"></div></div>
      <span class="count">{progressNow}/{total}</span>
      {@render closeBtn()}
    </div>
    <div class="meta"><span class="meta-l"><span class="muted small12">{cfg?.title && cfg.title !== t('conjSession.tableau.titre') ? t('conjSession.tableau.titreNom', { nom: cfg.title }) : t('conjSession.tableau.titre')}</span>{#if $heartsLive}<CoeursLigne count={$heartsLive.count} size={16} />{/if}</span><Combo {since} /></div>
    <div class="ghost-l"><FantomeChip kind="conjugaison" {since} tick={answered} /></div>
    <ObjetsBarre {obj} qKey={cellVerdicts ? undefined : `t${index}`} started={answered > 0} lanternOk={false} onsword={onSword} place="conjugaison" />
    {@render extras(cellVerdicts ? undefined : `t${index}-${current.id}`, sablierMs('conj-tableau:') * cells.length)}
    <div class="ask">
      <Consigne>{t('conjSession.tableau.conjugueAu')} <b class="ocre">{TENSE_BY_ID[currentTense].au}</b></Consigne>
      <div class="verb"><span lang="ro" class="inf">{current.inf}</span><span class="muted">{current.fr}</span></div>
    </div>

    <div class="rows">
      {#each cells as c, i}
        <label class="row">
          <span class="person">{c.person}</span>
          {#if cellVerdicts}
            <span lang="ro" class="res {cellVerdicts[i]}">
              {#if cellVerdicts[i] === 'faux'}<s class="muted">{typedCells[i]}</s> <b>{c.expected}</b>{:else}{c.expected}{#if cellVerdicts[i] === 'presque'}<span class="small12 ocre">{t('conjSession.tableau.diacritiques')}</span>{/if}{/if}
            </span>
          {:else}
            <input bind:this={inputs[i]} bind:value={typedCells[i]} lang="ro" placeholder="…" autocomplete="off" autocapitalize="off" spellcheck="false"
              {...{ autocorrect: 'off' }} onfocus={() => (focusIdx = i)} />
          {/if}
        </label>
      {/each}
    </div>
    <div class="grow"></div>

    {#if cellVerdicts}
      {@const ok = cellVerdicts.filter((v) => v !== 'faux').length}
      <div class="panel" class:bad={ok < cells.length} class:excellent={title?.tone === 'excellent'} role="status"
        use:eclatVerdict={eclatPourTon(title?.tone ?? 'juste', cellVerdicts.some((v) => v !== 'juste'))}>
        <div class="panel-top"><span class="score">{t('conjSession.tableau.score', { n: ok, total: cells.length })}</span>{@render listen(cells.map((c) => c.expected).join(', '))}</div>
        {#if timedOut}<span class="small14">{t('objetsMoteur.tempsEcoule')}</span>{/if}{#if reste !== undefined}<PerteCoeur {reste} />{/if}{#if prot}<ProtectionMsg by={prot} />{/if}
        {#if ok < cells.length}
          <p class="small14">{t('conjSession.tableau.journal')}</p>
        {:else if cellVerdicts.some((v) => v === 'presque')}
          <p class="small14">{t('conjSession.correction.presqueTableau')}</p>
        {:else}
          <p class="small14 praise" lang={title?.lang}>{title?.text ?? t('conjSession.tableau.parfait')}</p>
        {/if}
        {#if current.alternations?.length && ok < cells.length}<p lang="ro" class="muted small12">{t('conjSession.tableau.alternances', { liste: current.alternations.join(' ; ') })}</p>{/if}
        <button class="btn block cj-big" onclick={nextTable}>{t('quiz.correction.continuer')}</button>
      </div>
    {:else}
      <div class="bottom">
        {@render letters()}
        <div class="actions">
          <button class="btn cj-big block" disabled={!tableReady} onclick={() => validateTable()}>{t('quiz.saisie.valider')}</button>
          <button class="dunno" onclick={() => validateTable(true)}>{t('quiz.saisie.jeNeSaisPas')}</button>
        </div>
      </div>
    {/if}
  </section>
{:else if mode === 'choix' && q}
  <!-- C4 · Choix du temps en contexte -->
  <section class="screen">
    <div class="top">
      <div class="progress" role="progressbar" aria-label={t('commun.progression')} aria-valuemin="0" aria-valuemax={total} aria-valuenow={index}><div style:width="{(index / Math.max(1, total)) * 100}%"></div></div>
      <span class="count">{index}/{total}</span>
      {@render closeBtn()}
    </div>
    <div class="meta"><span class="meta-l"><span class="muted small12">{t('conjSession.choix.titre')}</span>{#if $heartsLive}<CoeursLigne count={$heartsLive.count} size={16} />{/if}</span><Combo {since} /></div>
    <div class="ghost-l"><FantomeChip kind="conjugaison" {since} tick={answered} /></div>
    <ObjetsBarre {obj} qKey={verdict ? undefined : `c${index}`} started={answered > 0} lanternOk={false} onsword={onSword} place="conjugaison" />
    {@render extras(verdict ? undefined : `c${index}-${q.before}`, sablierMs('conj-choix'))}
    <div class="ask">
      <Consigne text={t('conjSession.choix.consigne')} />
      <p lang="ro" class="sentence">{q.before}<span class="hole" class:ok={!!verdict}>{verdict ? q.options[q.answerIndex] : picked !== undefined ? q.options[picked] : ' '}</span>{q.after}</p>
      {#if !verdict}<details class="tr"><summary>{t('conjSession.choix.traduction')}</summary><span>{q.fr}</span></details>{/if}
    </div>
    <div class="grow"></div>
    {#if verdict}
      <div class="panel" class:bad={verdict === 'faux' && !gaveUp} class:mid={verdict === 'presque'} class:excellent={title?.tone === 'excellent'} class:abandon={gaveUp} role="status" use:eclatVerdict={eclatPourTon(gaveUp ? 'abandon' : (title?.tone ?? verdict))}>
        <span class="v-title" lang={title?.lang}>{title?.text ?? ''}</span>
        {#if timedOut}<span class="small14">{t('objetsMoteur.tempsEcoule')}</span>{/if}{#if reste !== undefined}<PerteCoeur {reste} />{/if}{#if prot}<ProtectionMsg by={prot} />{/if}
        {#if verdict === 'faux' && picked !== undefined}<span class="small14">{t('conjSession.correction.taReponseDeux')} <s lang="ro">{q.options[picked]}</s></span>{/if}
        <div class="expected"><span class="grow2"><span lang="ro" class="bold">{q.before}{q.options[q.answerIndex]}{q.after}</span><span class="muted small14">{q.fr}</span></span>{@render listen(q.before + q.options[q.answerIndex] + q.after)}</div>
        {#if q.explain}<p class="small14">{q.explain}</p>{/if}
        <button class="btn block cj-big" onclick={nextChoice}>{t('quiz.correction.continuer')}</button>
      </div>
    {:else}
      <div class="choices" role="radiogroup" aria-label={t('quiz.propositions')}>
        {#each q.options as o, i}
          <button role="radio" aria-checked={picked === i} class="choice" class:sel={picked === i} lang="ro" onclick={() => (picked = i)}>{o}</button>
        {/each}
      </div>
      <div class="bottom"><button class="btn block cj-big" disabled={picked === undefined} onclick={() => validateChoice()}>{t('quiz.saisie.valider')}</button></div>
    {/if}
  </section>
{:else if prompt}
  <!-- C4 · Sprint, roulette ; B1 · boss -->
  <section class="screen">
    {#if mode === 'sprint'}
      <div class="top"><span class="muted small12 grow">{t('conjSession.sprint.titre', { n: SPRINT_SECONDS })}</span>{@render closeBtn()}</div>
      <div class="sprint-head">
        <div class="ring" role="timer" aria-label={t('conjSession.sprint.restantes', { n: left })} style:--p="{(left / SPRINT_SECONDS) * 100}%"><span>{left}</span></div>
        <div class="sprint-score"><span class="big-num">{correct}</span><span class="muted small14">{t('conjSession.fin.bonnesLabel', { n: correct })}</span>{#if record > 0}<span class="ocre bold small14">{t('conjSession.fin.tonRecord', { n: record })}</span>{/if}</div>
      </div>
    {:else}
      <div class="top">
        <!-- Boss : pas de compteur de questions, seule la barre de vie du boss compte. -->
        {#if mode === 'boss'}
          <span class="grow"></span>
        {:else}
          <div class="progress" role="progressbar" aria-label={t('commun.progression')} aria-valuemin="0" aria-valuemax={total} aria-valuenow={progressNow}><div style:width="{(progressNow / Math.max(1, total)) * 100}%"></div></div>
          <span class="count">{progressNow}/{total}</span>
        {/if}
        {@render closeBtn()}
      </div>
      {#if mode === 'boss'}<BossVie name={bossName} sprite={bossSprite(bossId, bossFace)} alt={bossName} fight={boss} hit={bossHit} />{/if}
      <div class="meta">
        <span class="meta-l">{#if mode !== 'boss'}<span class="muted small12">{t('conjSession.roulette.titre')}</span>{/if}{#if $heartsLive}<CoeursLigne count={$heartsLive.count} size={16} />{/if}</span>
        {#if mode !== 'boss'}<Combo {since} />{/if}
      </div>
      {#if mode === 'roulette'}
        <ObjetsBarre {obj} qKey={verdict ? undefined : `r${answered}`} started={answered > 0} lanternOk={false} onsword={onSword} place="conjugaison" />
        {@render extras(verdict ? undefined : `r${answered}-${prompt.inf}-${prompt.tense}-${prompt.person}`, sablierMs('conj-roulette'))}
      {:else}
        <ObjetsBarre {obj} started={answered > 0} lanternOk={false} />
      {/if}
    {/if}

    {#if mode === 'roulette'}
      <div class="reels">
        <div class="reel"><span class="cj-label">{t('conjSession.roulette.verbe')}</span><div class="box"><span lang="ro">{prompt.inf}</span></div></div>
        <div class="reel"><span class="cj-label">{t('conjSession.roulette.temps')}</span><div class="box"><span>{TENSE_BY_ID[prompt.tense].label}</span></div></div>
        <div class="reel"><span class="cj-label">{t('conjSession.roulette.personne')}</span><div class="box"><span lang="ro">{prompt.person}</span></div></div>
      </div>
      {#if !verdict}
        <button class="relaunch" disabled={relaunches <= 0} onclick={relaunch}>{t('conjSession.roulette.relancer', { n: relaunches })}</button>
      {/if}
    {:else}
      <div class="ask">
        <Consigne text={t('conjSession.roulette.consigne')} />
        <div class="cj-chips">
          <span class="cj-chip on static" lang="ro">{prompt.inf}</span>
          <span class="cj-chip static">{TENSE_BY_ID[prompt.tense].label}</span>
          <span class="cj-chip static" lang="ro">{prompt.person}</span>
        </div>
        <span class="muted small14">{prompt.fr}</span>
      </div>
    {/if}

    {#if !verdict}
      <label class="field">
        <span class="muted small12">{t('quiz.saisie.taReponse')}</span>
        <input bind:this={single} bind:value={typed} lang="ro" autocomplete="off" autocapitalize="off" spellcheck="false" {...{ autocorrect: 'off' }} />
      </label>
      {#if mode === 'sprint'}
        <div class="hist" aria-label={t('conjSession.sprint.derniers')} aria-live="polite">
          {#each history as h}
            <span class={h.ok}>{h.ok === 'faux' ? '✗' : '✓'} <span lang="ro">{h.text}</span>{#if h.ok === 'faux'} → <b lang="ro">{h.expected}</b> <span class="muted">· {h.what}</span>{/if}</span>
          {/each}
        </div>
        <span class="muted small12">{t('conjSession.sprint.pasDeCorrection')}</span>
      {/if}
    {/if}
    <div class="grow"></div>

    {#if verdict}
      <div class="panel" class:bad={verdict === 'faux' && !gaveUp} class:mid={verdict === 'presque'} class:excellent={title?.tone === 'excellent'} class:abandon={gaveUp} role="status" use:eclatVerdict={eclatPourTon(gaveUp ? 'abandon' : (title?.tone ?? verdict))}>
        <span class="v-title" lang={title?.lang}>{title?.text ?? ''}</span>
        {#if timedOut}<span class="small14">{t('objetsMoteur.tempsEcoule')}</span>{/if}{#if reste !== undefined}<PerteCoeur {reste} />{/if}{#if prot}<ProtectionMsg by={prot} />{/if}
        {#if verdict !== 'juste' && !gaveUp}<span class="small14">{t('conjSession.correction.taReponseDeux')} <s lang="ro">{typed}</s></span>{/if}
        <div class="expected"><span class="grow2"><span class="muted small12">{verdict === 'juste' ? t('quiz.correction.reponse') : t('quiz.correction.attendue')}</span><span lang="ro" class="bold">{prompt.expected}</span>{#if prompt.accepted.length > 1}<span lang="ro" class="muted small12">{t('conjSession.correction.aussi', { formes: prompt.accepted.filter((a) => a !== prompt!.expected).join(', ') })}</span>{/if}</span>{@render listen(prompt.expected)}</div>
        {#if verdict === 'presque'}<p class="small14">{t('conjSession.correction.presque')}{mode === 'boss' ? t('conjSession.correction.presqueBoss') : ''}</p>{/if}
        <button class="btn block cj-big" onclick={nextSingle}>{mode === 'boss' && bossOver ? t('conjSession.correction.voirResultat') : t('quiz.correction.continuer')}</button>
      </div>
    {:else}
      <div class="bottom">
        {@render letters()}
        <div class="actions">
          <button class="btn cj-big block" disabled={!typed.trim()} onclick={() => validateSingle()}>{t('quiz.saisie.valider')}</button>
          {#if mode !== 'sprint'}<button class="dunno" onclick={() => validateSingle(true)}>{t('quiz.saisie.jeNeSaisPas')}</button>{/if}
        </div>
      </div>
    {/if}
  </section>
{/if}

{#if cheer && !finished}
  <EncouragementPage reste={Math.max(1, total - index)} onclose={endCheer} />
{/if}

{#if gate}
  <PlusDeCoeurs question={progressNow + 1} nom={mode === 'boss' ? 'boss' : 'séance'} keep={false} onresume={resumeFromGate} onquit={() => { gate = false; quit() }} />
{/if}

{#if confirmExit}
  <div class="scrim" role="presentation" onclick={() => (confirmExit = false)}></div>
  <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="exit-title">
    <div class="handle" aria-hidden="true"></div>
    <h1 id="exit-title">{t('conjSession.quitter.titre')}</h1>
    <p class="muted">{t('conjSession.quitter.texte')}</p>
    <!-- svelte-ignore a11y_autofocus -->
    <button class="btn block cj-big" autofocus onclick={() => (confirmExit = false)}>{t('commun.continuer')}</button>
    <button class="btn secondary block" onclick={quit}>{t('commun.quitter')}</button>
  </div>
{/if}

<style>
  .ghost-l:empty { display: none; }
  .ghost-l { display: flex; }
  .meta-l { display: flex; flex-direction: column; gap: 4px; }
  .bold { font-weight: 700; }
  .ocre { color: var(--ocre); }
  .small12 { font-size: 12px; }
  .small14 { font-size: 14px; }
  .grow { flex: 1; }
  .grow2 { flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .screen { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 40px - env(safe-area-inset-top)); }
  .top { display: flex; align-items: center; gap: 14px; }
  .progress { flex: 1; height: 10px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .progress div { height: 100%; background: var(--ocre); transition: width .3s ease; }
  .count { font-size: 13px; font-weight: 600; color: var(--text-2); }
  .meta { display: flex; justify-content: space-between; align-items: center; min-height: 28px; }
  .combo { font-size: 13px; font-weight: 700; color: var(--ocre); border: 0; border-radius: 999px; padding: 3px 10px; }
  .hearts { display: flex; gap: 4px; }
  .ask { display: flex; flex-direction: column; gap: 6px; padding-top: 8px; }
  /* Proposition B (Léo, 2026-12-12) : sous la bulle de consigne de Barza, la question seule, grande et centrée. */
  .verb { display: flex; align-items: baseline; justify-content: center; gap: 10px; flex-wrap: wrap; }
  .inf { font-family: var(--font-title); font-size: 32px; font-weight: 700; }
  .ask :global(.cj-chips) { justify-content: center; }
  .ask > .muted.small14 { text-align: center; }
  .rows { display: flex; flex-direction: column; gap: 8px; }
  .row { display: flex; align-items: center; gap: 10px; }
  .person { width: 92px; flex: none; white-space: nowrap; font-size: 15px; color: var(--text-2); }
  .row input, .field input { flex: 1; min-width: 0; min-height: 48px; padding: 0 12px; background: var(--surface); color: var(--text); border: 2px solid var(--line); border-radius: 10px; font-size: 18px; }
  .row input:focus, .field input:focus { border-color: var(--ocre); outline: none; }
  .res { flex: 1; min-height: 48px; display: flex; align-items: center; gap: 8px; padding: 0 12px; border-radius: 10px; font-size: 18px; border: 0; background: #1e2a1e; }
  .res.presque { background: var(--presque-bg); color: var(--presque-tx); }
  .res.faux { background: var(--faux-bg); color: var(--faux-tx); }
  .field { display: flex; flex-direction: column; gap: 6px; }
  .field input { min-height: 56px; font-size: 22px; }
  .bottom { display: flex; flex-direction: column; gap: 10px; padding: 8px 0 calc(8px + env(safe-area-inset-bottom)); }
  .letters { display: flex; gap: 6px; }
  .letter{ flex: 1; min-height: 48px; background: transparent; color: var(--text); border: 1px solid var(--chip-line); border-radius: 999px; font-size: 20px; font-weight: 600; cursor: pointer; box-shadow: none; }
  .panel p { margin: 0; }
  .panel-top { display: flex; align-items: center; justify-content: space-between; }
  .score { font-family: var(--font-title); font-size: 22px; font-weight: 700; color: var(--v-tx); }
  /* « Excellent » : réservé aux séries, en violet (2026-12-10). */
  .actions { display: flex; flex-direction: column; gap: 2px; }
  .dunno { align-self: center; background: none; border: 0; min-height: 44px; padding: 0 16px; font-size: 14px; font-weight: 600; color: var(--text-2); cursor: pointer; }
  .expected { display: flex; align-items: center; gap: 12px; background: var(--surface-2); border-radius: 10px; padding: 10px 12px; }
  .sentence { font-family: var(--font-title); font-size: 24px; font-weight: 700; line-height: 1.4; margin: 6px 0 0; text-align: center; }
  .hole { display: inline-block; min-width: 3.5em; border-bottom: 3px solid var(--ocre); color: var(--ocre); padding: 0 4px; text-align: center; }
  .hole.ok { border-bottom-color: var(--juste); color: var(--juste); }
  .tr summary { min-height: 44px; display: flex; align-items: center; color: var(--text-2); font-size: 13px; text-decoration: underline; cursor: pointer; list-style: none; }
  .tr span { font-size: 14px; color: var(--text-2); }
  .choices { display: flex; flex-direction: column; gap: 10px; }
  .loot { display: flex; gap: 12px; align-items: center; color: var(--text); text-decoration: none; }
  .loot img { image-rendering: pixelated; }
  .grow-t { flex: 1; display: flex; flex-direction: column; gap: 2px; }
  .choice{ width: 100%; min-height: 56px; text-align: left; padding: 12px 16px; background: transparent; color: var(--text); border: 1px solid var(--chip-line); border-radius: 20px; font-size: 16px; font-weight: 600; cursor: pointer; box-shadow: none; }
  .choice.sel{ background: color-mix(in srgb, var(--accent) 14%, var(--surface)); color: var(--accent-soft); border-color: color-mix(in srgb, var(--accent) 55%, transparent); }
  .static { cursor: default; }
  .sprint-head { display: flex; align-items: center; gap: 18px; }
  .ring { width: 96px; height: 96px; border-radius: 999px; background: conic-gradient(var(--ocre) 0 var(--p), var(--surface-2) var(--p) 100%); display: grid; place-items: center; flex: none; }
  .ring span { width: 80px; height: 80px; border-radius: 999px; background: var(--bg); display: grid; place-items: center; font-family: var(--font-title); font-size: 28px; font-weight: 700; }
  .sprint-score { display: flex; flex-direction: column; gap: 2px; }
  .big-num { font-family: var(--font-title); font-size: 34px; font-weight: 700; color: var(--accent); line-height: 1; }
  .hist { display: flex; flex-direction: column; gap: 4px; font-size: 13px; min-height: 60px; }
  .hist .juste, .hist .presque { color: var(--juste); }
  .hist .faux { color: var(--accent); }
  .reels { display: flex; gap: 8px; padding-top: 16px; }
  .reel { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 0; }
  .box { width: 100%; min-height: 88px; display: grid; place-items: center; background: var(--surface); border: 2px solid var(--ocre); border-radius: 10px; padding: 6px; font-family: var(--font-title); font-size: 17px; font-weight: 700; text-align: center; overflow-wrap: anywhere; }
  .relaunch { align-self: center; min-height: 44px; padding: 0 16px; background: none; border: 0; border-radius: 999px; color: var(--text-2); font-size: 14px; font-weight: 600; cursor: pointer; }
  .relaunch:disabled { opacity: .5; cursor: default; }
  .end-head { display: flex; align-items: center; gap: 14px; padding-top: 8px; }
  .end-title { display: flex; flex-direction: column; gap: 4px; }
  .end-title h1 { margin: 0; font-size: 26px; font-weight: 700; }
  .row-card { display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; }
  .misses { display: flex; flex-direction: column; gap: 6px; padding: 12px 14px; }
  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 20; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 21; max-width: 560px; margin: 0 auto; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0; padding: 10px 20px calc(28px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 14px; }
  .sheet h1 { margin: 0; font-size: 24px; font-weight: 700; }
  .sheet p { margin: 0; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; }
</style>
