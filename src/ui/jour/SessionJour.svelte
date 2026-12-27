<script lang="ts">
  import { getTargetLang } from '../../engine/langs'
  // Session du jour (v0.26, demande de Léo du 2026-12-16 ; Barza v3 : 6 temps une fois « Parler » ajouté) : jeu de révision sur les mots dus
  // (« Rejouer la scène » ou « La vendange », en alternance ; remplace l'échauffement) → scène écoutée sans texte puis lue →
  // comprendre (3 questions sur la scène) → 9 exercices variés sur les 5 mots du jour → cartes retournées (mots du jour + mots ratés au jeu) → bilan.
  import { onMount } from 'svelte'
  import type { CardItem } from '../../engine/packs'
  import { buildComprehension, buildJourExercises, pickScene, pickSpeakLines, type JourEx, type JourPlan, type SceneLine } from '../../engine/jour'
  import { buildTrous, buildVendange, JEU_MIN, pickJeu, selectJeuItems, type JeuKind, type TrousRound, type VendangeRound } from '../../engine/jeu'
  import { cardId } from '../../engine/srs'
  import { seededRng } from '../../engine/quiz'
  import { bumpChemin, doneScenes, gradeFresh, gradeJeu, loadJour, markSceneDone, SCENES } from '../../db/jour-data'
  import { dayKey } from '../../engine/xp'
  import { db } from '../../db/db'
  import { actives, candidateCount, mixExercises, ruleSlots } from '../../engine/priorites'
  import { loadRules } from '../../db/priorites-data'
  import Session from '../screens/Session.svelte'
  import Cigogne from '../Cigogne.svelte'
  import EncouragementPage from '../EncouragementPage.svelte'
  import XpFin from '../xp/XpFin.svelte'
  import { allySprite } from '../voyage/assets'
  import { go } from '../router.svelte'
  import { feedback } from '../sfx'
  import Scene from './Scene.svelte'
  import Ecouter from './Ecouter.svelte'
  import Parler from './Parler.svelte'
  import Exercices from './Exercices.svelte'
  import JeuTrous from './JeuTrous.svelte'
  import JeuVendange from './JeuVendange.svelte'
  import Stepper from './Stepper.svelte'
  import { startApprendre } from './apprendre'
  import { startJour } from './jourSince'
  import { clearJour, readJour, saveJour, type ExercicesProgress, type ParlerProgress, type TrousProgress, type VendangeProgress } from './reprise'
  import { oralOuvert } from '../../engine/offre'
  import { loadReviewContext } from '../../db/review-data'
  import type { SessionState } from '../../engine/queue'
  import { avecPrenom } from '../compte/etat.svelte'
  import { t } from '../../i18n'

  type Phase = 'chargement' | 'jeu' | 'ecoute' | 'scene' | 'comprendre' | 'exercices' | 'parler' | 'cartes' | 'bilan'
  let phase = $state<Phase>('chargement')
  let plan = $state<JourPlan | null>(null)
  let items = $state<Map<string, CardItem>>(new Map())
  let exercises = $state<JourEx[]>([])
  let comprehension = $state<JourEx[]>([])
  /** Priorités : les exercices composés sans écoute, pris si « Je ne peux pas écouter » est dit sur la scène. */
  let silentExercises: JourEx[] | undefined
  let speakLines = $state<SceneLine[]>([])
  /** Oral : répliques dites (auto-évaluation), pour le bilan. */
  let spoken = $state(0)
  /** Résultat du temps « comprendre », ajouté à celui des exercices. */
  let compr = $state({ missed: new Set<string>(), right: 0, total: 0 })
  let retention = 0.9
  /** Mode silencieux (réglage) ou « Je ne peux pas écouter » dit pendant la session : l'écoute est écartée jusqu'au bilan. */
  let noListen = $state(false)
  /** « Je ne peux pas parler » : le temps « Parler » est passé. Le mode silencieux (réglage) l'écarte d'office. */
  let noSpeak = $state(false)
  let silentMode = $state(false)
  /** Mots dont l'exercice d'écoute a été passé : ils n'avancent pas dans la mémorisation (la carte revient plus tard). */
  let skippedWords = $state<string[]>([])
  let since = $state(new Date())
  let t0 = Date.now()
  /** Jeu du début : mots joués, réussis du premier coup, et mots ratés (2 erreurs ou plus, repris dans les cartes). */
  let jeu = $state<{ failed: string[]; total: number; firstTry: number }>({ failed: [], total: 0, firstTry: 0 })
  /** Cartes retournées de la fin (ids de cartes ratées). */
  let warm = $state<{ failed: string[]; total: number; firstTry: number }>({ failed: [], total: 0, firstTry: 0 })
  let jeuKind = $state<JeuKind>('trous')
  let trousRounds = $state<TrousRound[]>([])
  let vendangeRounds = $state<VendangeRound[]>([])
  let cartesIds = $state<string[]>([])
  let ex = $state<{ missed: Set<string>; right: number; total: number }>({ missed: new Set(), right: 0, total: 0 })
  let cheer = $state(false)

  /** Avancement du temps en cours, donné par le composant affiché : `phase` évite de le rendre au temps suivant. */
  type Step = ExercicesProgress | TrousProgress | VendangeProgress | ParlerProgress | SessionState
  let step = $state.raw<{ phase: Phase; data: Step } | undefined>(undefined)
  const resume = <T extends Step>() => (step?.phase === phase ? (step.data as T) : undefined)
  const keep = (data: Step) => { step = { phase, data } }

  interface Snapshot {
    phase: Phase; step?: { phase: Phase; data: Step }; since: string; elapsed: number
    silentExercises?: JourEx[]
    plan: JourPlan; exercises: JourEx[]; comprehension: JourEx[]; speakLines: SceneLine[]
    jeuKind: JeuKind; trousRounds: TrousRound[]; vendangeRounds: VendangeRound[]; cartesIds: string[]
    jeu: typeof jeu; warm: typeof warm; spoken: number; skippedWords: string[]; refused: boolean; noSpeak: boolean
    savedAt: string; elsewhere: string[]
    /** Encouragement gagné, pas encore vu (absent des sessions gardées avant la v0.201). */
    cheer?: boolean
    compr: { missed: string[]; right: number; total: number }; ex: { missed: string[]; right: number; total: number }
  }

  /** « Je ne peux pas écouter » dit pendant la session (le réglage silencieux, lui, est relu à chaque reprise). */
  let refused = false
  /** Cartes notées ailleurs (Réviser) pendant que la session était quittée : on ne les note pas une seconde fois. */
  let elsewhere: string[] = []
  /** Session finie : plus rien à garder, même si un dernier changement d'état arrive avant le bilan. */
  let done = false

  // Chaque réponse et chaque changement de temps sont gardés : quitter la session ne la fait pas recommencer.
  $effect(() => {
    if (done || phase === 'chargement' || phase === 'bilan' || !plan) return
    // Daté du début de la session : commencée avant minuit, elle ne remplace pas celle du lendemain.
    saveJour<Snapshot>({
      savedAt: new Date().toISOString(), elsewhere,
      phase, step, since: since.toISOString(), elapsed: Date.now() - t0,
      plan, exercises, silentExercises, comprehension, speakLines, jeuKind, trousRounds, vendangeRounds, cartesIds,
      jeu, warm, spoken, skippedWords, refused, noSpeak, cheer,
      compr: { ...compr, missed: [...compr.missed] }, ex: { ...ex, missed: [...ex.missed] },
    }, since)
  })

  async function restore(s: Snapshot) {
    const ctx = await loadReviewContext()
    items = ctx.items
    retention = ctx.settings.retention
    silentMode = ctx.settings.silent === true
    refused = s.refused
    noListen = refused || silentMode
    noSpeak = s.noSpeak
    cheer = s.cheer ?? false
    ;({ plan, exercises, comprehension, speakLines, jeuKind, trousRounds, vendangeRounds, cartesIds, jeu, warm, spoken, skippedWords, step } = s)
    compr = { ...s.compr, missed: new Set(s.compr.missed) }
    ex = { ...s.ex, missed: new Set(s.ex.missed) }
    since = new Date(s.since)
    silentExercises = s.silentExercises
    startJour(since)
    t0 = Date.now() - s.elapsed
    const savedAt = new Date(s.savedAt).getTime()
    const reviewed = new Set(ctx.cards.filter((c) => c.lastReview && c.lastReview.getTime() > savedAt).map((c) => c.id))
    elsewhere = [...s.elsewhere, ...reviewed]
    plan = { ...s.plan, due: s.plan.due.filter((c) => !reviewed.has(c.id)) }
    cartesIds = s.cartesIds.filter((id) => !reviewed.has(id))
    phase = s.phase
    // « Parler » n'est plus proposé (ou le mode silencieux a été activé entre-temps) : une session gardée là passe à la suite.
    if (phase === 'parler' && (!oralOuvert() || silentMode)) await endParler(0)
  }

  onMount(async () => {
    const saved = readJour<Snapshot>()
    if (saved) return restore(saved)
    startJour(since)
    const { ctx, plan: p, budget, priorites } = await loadJour(true)
    plan = p
    items = ctx.items
    retention = ctx.settings.retention
    noListen = ctx.settings.silent === true
    silentMode = noListen
    const fresh = p.fresh.map((id) => ctx.items.get(id)).filter((x): x is CardItem => !!x)
    const pool = [...ctx.items.values()]
    if (actives(priorites).length) {
      const rules = await loadRules(ruleSlots(budget.exercises, priorites), seededRng(Date.now() + 3))
      const candidates = buildJourExercises(fresh, pool, seededRng(Date.now()), p.scene, candidateCount(budget.exercises))
      exercises = mixExercises(candidates, rules, budget.exercises, priorites, !noListen)
      silentExercises = mixExercises(candidates, rules, budget.exercises, priorites, false)
    } else exercises = buildJourExercises(fresh, pool, seededRng(Date.now()), p.scene, budget.exercises)
    speakLines = p.scene ? pickSpeakLines(p.scene, p.fresh, budget.parlerLines) : []
    comprehension = p.scene ? buildComprehension(p.scene, p.fresh, seededRng(Date.now() + 2), budget.compr) : []
    const ids = selectJeuItems(p.due, ctx.items)
    if (ids.length >= JEU_MIN) {
      const rng = seededRng(Date.now() + 1)
      const vend = buildVendange(ids, ctx.items, rng)
      // La vendange se joue à l'oreille : en mode silencieux, on garde seulement « Rejouer la scène ».
      jeuKind = noListen ? 'trous' : pickJeu(dayKey(new Date()), vend.length >= JEU_MIN)
      vendangeRounds = vend
      trousRounds = buildTrous(ids, ctx.items, [...ctx.items.values()], SCENES, rng)
      phase = 'jeu'
    } else phase = afterWarmup()
  })

  /** Fin du jeu : chaque carte due des mots joués est notée ; les mots à 2 erreurs ou plus reviennent dans les cartes de la fin. */
  async function endJeu(r: { misses: Record<string, number>; total: number; firstTry: number }) {
    const played = jeuKind === 'vendange' ? vendangeRounds.map((x) => x.itemId) : trousRounds.map((x) => x.itemId)
    const all = Object.fromEntries(played.map((id) => [id, r.misses[id] ?? 0]))
    await gradeJeu(plan?.due ?? [], all, retention)
    jeu = { failed: played.filter((id) => (all[id] ?? 0) >= 2), total: r.total, firstTry: r.firstTry }
    phase = afterWarmup()
    if (phase === 'bilan') await toBilan()
    // Aucun mot nouveau : il ne reste que les cartes, c'est ici que Barza encourage.
    else if (phase === 'cartes') cheer = true
  }

  function afterWarmup(): Phase {
    if (!plan?.fresh.length && exercises.length) return 'exercices'
    if (!plan?.fresh.length) return afterExercises() === 'cartes' ? 'cartes' : 'bilan'
    return plan.scene ? 'ecoute' : 'exercices'
  }

  /** Cartes de la fin : les mots du jour et les mots ratés au jeu du début. */
  function afterExercises(): Phase {
    // Un mot dont l'écoute a été passée n'avance pas (sa carte revient plus tard), sauf s'il a été raté dans un autre exercice.
    const ids = [...(plan?.fresh.filter((id) => !skippedWords.includes(id) || ex.missed.has(id)) ?? []), ...jeu.failed].map((id) => cardId(id, 'rec'))
    cartesIds = [...new Set(ids)].filter((id) => !elsewhere.includes(id))
    return cartesIds.length ? 'cartes' : 'bilan'
  }

  function quit() {
    go('accueil')
  }

  /** Fin (ou saut) du temps « Parler » : on enchaîne sur les cartes retournées puis le bilan. */
  async function endParler(said: number) {
    spoken = said
    phase = afterExercises()
    if (phase === 'bilan') await toBilan()
  }

  /** Fin du temps « comprendre » : on garde le résultat et on passe aux exercices. */
  function endCompr(r: { missed: Set<string>; right: number; total: number }) {
    compr = r
    phase = 'exercices'
  }

  async function finish(r0: { missed: Set<string>; right: number; total: number; skipped: Set<string> }) {
    skippedWords = [...r0.skipped]
    if (r0.skipped.size && !silentMode) refused = noListen = true
    const r = { missed: new Set([...compr.missed, ...r0.missed]), right: compr.right + r0.right, total: compr.total + r0.total }
    ex = r
    if (plan) {
      // Les mots ratés entrent tout de suite en « Encore » ; les autres sont notés par les cartes de la fin.
      await gradeFresh(plan.fresh.filter((id) => r.missed.has(id) && !elsewhere.includes(cardId(id, 'rec'))), r.missed, retention)
      if (plan.scene) await markSceneDone(plan.scene.id)
    }
    phase = oralOuvert() && speakLines.length && !noSpeak && !silentMode ? 'parler' : afterExercises()
    if (phase === 'bilan') await toBilan()
    // Les exercices finis, il reste les cartes et le bilan : Barza encourage une fois (≈ les trois quarts du chemin),
    // dans la pause entre deux temps, jamais au milieu d'une question : même une session courte (objectif de 5 min) a le sien.
    else if (r.total) cheer = true
  }

  async function toBilan() {
    done = true
    clearJour()
    await bumpChemin('jour')
    phase = 'bilan'
    feedback('fin')
  }

  let toRework = $derived.by(() => {
    const ids = [...jeu.failed, ...warm.failed.map((cid) => cid.slice(0, cid.lastIndexOf('#'))), ...ex.missed]
    return [...new Set(ids)].map((id) => items.get(id)?.text ?? id)
  })
  let minutes = $derived(Math.max(1, Math.round((Date.now() - t0) / 60000)))
  let tot = $derived(jeu.total + warm.total + ex.total)
  let firstTries = $derived(jeu.firstTry + warm.firstTry + ex.right)
  let good = $derived(tot ? firstTries / tot : 1)
</script>

{#if phase === 'chargement'}
  <p class="muted center">{t('sessionJour.preparation')}</p>
{:else if phase === 'jeu' && jeuKind === 'vendange'}
  <JeuVendange rounds={vendangeRounds} resume={resume<VendangeProgress>()} onsave={keep} onend={endJeu} onquit={quit} />
{:else if phase === 'jeu'}
  <JeuTrous rounds={trousRounds} resume={resume<TrousProgress>()} onsave={keep} onend={endJeu} onquit={quit} />
{:else if phase === 'scene' && plan?.scene}
  <Scene scene={plan.scene} fresh={plan.fresh} {items} onnext={() => (phase = comprehension.length ? 'comprendre' : 'exercices')} onquit={quit} />
{:else if phase === 'ecoute' && plan?.scene}
  <Ecouter scene={plan.scene} silent={noListen} onnext={() => (phase = 'scene')} onskip={() => { refused = noListen = true; exercises = silentExercises ?? exercises; phase = 'scene' }} onquit={quit} />
{:else if phase === 'comprendre'}
  <Exercices exercises={comprehension} resume={resume<ExercicesProgress>()} onsave={keep} {items} temps={2} scene={plan?.scene} onend={endCompr} onquit={quit} />
{:else if phase === 'exercices'}
  <Exercices {exercises} {items} resume={resume<ExercicesProgress>()} onsave={keep} silent={noListen} onend={finish} onquit={quit} />
{:else if phase === 'parler'}
  <Parler lines={speakLines} resume={resume<ParlerProgress>()} onsave={keep} onend={(r) => endParler(r.said)} onskip={(r) => { noSpeak = true; endParler(r.said) }} onquit={quit} />
{:else if phase === 'cartes'}
  <Session jour={{ ids: cartesIds, pause: cheer, resume: resume<SessionState>(), onsave: keep, onend: (r) => { warm = r; toBilan() }, onquit: quit }} />
{:else if phase === 'bilan'}
  <!-- S6 · Bilan -->
  <section class="end">
    <Stepper phase={5} onquit={quit} />
    <div class="end-head">
      <Cigogne humeur={good >= 0.7 ? 'fiere' : 'encourage'} taille={96} />
      <div class="end-title">
        <span lang={getTargetLang()} class="ocre bold s14">{avecPrenom(good >= 0.7 ? 'sessionJour.bravo' : 'sessionJour.bine')}</span>
        <h1>{t('sessionJour.titre')}</h1>
        <span class="muted s13">{t('sessionJour.resume', { minutes, n: firstTries, total: tot })}</span>
      </div>
    </div>
    <div class="frise" aria-hidden="true"></div>

    <div class="stats">
      <div class="card stat"><span class="n">{jeu.total + warm.total}</span><span class="muted s12">{t('sessionJour.motsRevus')}</span></div>
      <div class="card stat"><span class="n ocre">{plan?.fresh.length ?? 0}</span><span class="muted s12">{t('sessionJour.nouveauxMots')}</span></div>
      <div class="card stat"><span class="n">{ex.right}/{ex.total}</span><span class="muted s12">{t('sessionJour.exercices')}</span></div>
      {#if spoken}<div class="card stat"><span class="n">{spoken}</span><span class="muted s12">{t('sessionJour.repliquesDites')}</span></div>{/if}
    </div>

    {#if tot > 0}<XpFin {since} />{/if}

    {#if toRework.length}
      <div class="card col">
        <span class="bold">{t('sessionJour.aRetravailler', { n: toRework.length })}</span>
        <span lang={getTargetLang()} class="muted s12">{toRework.join(' · ')}</span>
        <span class="muted s12">{t('sessionJour.reviennent')}</span>
      </div>
    {/if}
    {#if !plan?.fresh.length}
      <div class="card col"><span class="muted s13">{t('sessionJour.tousDecouverts')}</span></div>
    {/if}

    <div class="spacer"></div>
    <button class="btn block big-btn" onclick={startApprendre}>{t('sessionJour.continuer')}</button>
    <button class="btn secondary block" onclick={quit}>{t('sessionJour.retourAccueil')}</button>
  </section>
{/if}

{#if cheer && phase === 'cartes'}
  <EncouragementPage onclose={() => (cheer = false)} />
{/if}

<style>
  .center { text-align: center; }
  .bold { font-weight: 700; }
  .ocre { color: var(--ocre); }
  .s12 { font-size: 12px; }
  .s13 { font-size: 13px; }
  .s14 { font-size: 14px; }
  .txt { color: var(--text); }
  .spacer { flex: 1; }
  .end { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 40px - env(safe-area-inset-top)); padding-bottom: env(safe-area-inset-bottom); }
  .end-head { display: flex; align-items: center; gap: 14px; padding-top: 4px; }
  .end-title { display: flex; flex-direction: column; gap: 4px; }
  .end-title h1 { margin: 0; font-size: 24px; font-weight: 700; }
  .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(0, 1fr)); gap: 8px; }
  .stat { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 10px 6px; text-align: center; }
  .n { font-family: var(--font-title); font-size: 24px; font-weight: 700; }
  .col { display: flex; flex-direction: column; gap: 4px; padding: 12px 14px; }
  .next { display: flex; align-items: center; gap: 10px; padding: 10px 14px; }
  .next img { image-rendering: pixelated; }
  .big-btn { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; }
</style>
