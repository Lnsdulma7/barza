<script lang="ts">
  // Session du jour en 4 temps (VALIDÉE par Léo le 2026-12-10, maquettes S0-S6) :
  // échauffement (10 cartes dues au plus, une seule reprise par carte ratée) → scène des alliés →
  // 9 exercices variés sur les 5 mots du jour → bilan. « Encore 5 mots » saute l'échauffement.
  import { onMount } from 'svelte'
  import type { CardItem } from '../../engine/packs'
  import { buildJourExercises, pickScene, type JourEx, type JourPlan } from '../../engine/jour'
  import { seededRng } from '../../engine/quiz'
  import { bumpChemin, doneScenes, gradeFresh, loadJour, markSceneDone, SCENES } from '../../db/jour-data'
  import { db } from '../../db/db'
  import Session from '../screens/Session.svelte'
  import Cigogne from '../Cigogne.svelte'
  import XpFin from '../xp/XpFin.svelte'
  import { allySprite } from '../voyage/assets'
  import { go } from '../router.svelte'
  import { feedback } from '../sfx'
  import Scene from './Scene.svelte'
  import Exercices from './Exercices.svelte'
  import Stepper from './Stepper.svelte'
  import { startApprendre } from './apprendre'

  let { encore = false }: { encore?: boolean } = $props()

  type Phase = 'chargement' | 'echauffement' | 'scene' | 'exercices' | 'bilan'
  let phase = $state<Phase>('chargement')
  let plan = $state<JourPlan | null>(null)
  let items = $state<Map<string, CardItem>>(new Map())
  let exercises = $state<JourEx[]>([])
  let retention = 0.9
  const since = new Date()
  const t0 = Date.now()
  let warm = $state<{ failed: string[]; total: number; firstTry: number }>({ failed: [], total: 0, firstTry: 0 })
  let ex = $state<{ missed: Set<string>; right: number; total: number }>({ missed: new Set(), right: 0, total: 0 })
  let nextScene = $state<{ title: string; who: string[] } | null>(null)
  let moreWords = $state(false)

  onMount(async () => {
    const { ctx, plan: p } = await loadJour(!encore)
    plan = p
    items = ctx.items
    retention = ctx.settings.retention
    const fresh = p.fresh.map((id) => ctx.items.get(id)).filter((x): x is CardItem => !!x)
    exercises = buildJourExercises(fresh, [...ctx.items.values()], seededRng(Date.now()), p.scene)
    phase = p.due.length ? 'echauffement' : afterWarmup()
  })

  function afterWarmup(): Phase {
    if (!plan?.fresh.length) return 'bilan'
    return plan.scene ? 'scene' : 'exercices'
  }

  function quit() {
    go('accueil')
  }

  async function finish(r: { missed: Set<string>; right: number; total: number }) {
    ex = r
    if (plan) {
      await gradeFresh(plan.fresh, r.missed, retention)
      if (plan.scene) await markSceneDone(plan.scene.id)
    }
    await toBilan()
  }

  async function toBilan() {
    await bumpChemin('jour')
    // Prochaine scène et mots encore neufs, pour « Encore 5 mots » et l'aperçu.
    const [cards, done] = await Promise.all([db.cards.toArray(), doneScenes()])
    const next = pickScene(SCENES, cards, done)
    nextScene = next ? { title: next.scene.title, who: [...new Set(next.scene.lines.map((l) => l.who))].slice(0, 2) } : null
    moreWords = !!next || cards.some((c) => c.direction === 'ro-fr' && c.reps === 0 && !c.suspended)
    phase = 'bilan'
    feedback('fin')
  }

  let toRework = $derived.by(() => {
    const ids = [...warm.failed.map((cid) => cid.slice(0, cid.lastIndexOf('#'))), ...ex.missed]
    return [...new Set(ids)].map((id) => items.get(id)?.ro ?? id)
  })
  let minutes = $derived(Math.max(1, Math.round((Date.now() - t0) / 60000)))
  let good = $derived(warm.total + ex.total ? (warm.firstTry + ex.right) / (warm.total + ex.total) : 1)
</script>

{#if phase === 'chargement'}
  <p class="muted center">Préparation de la session…</p>
{:else if phase === 'echauffement' && plan}
  <Session jour={{ ids: plan.due.map((c) => c.id), onend: (r) => { warm = r; phase = afterWarmup(); if (phase === 'bilan') toBilan() }, onquit: quit }} />
{:else if phase === 'scene' && plan?.scene}
  <Scene scene={plan.scene} fresh={plan.fresh} {items} onnext={() => (phase = 'exercices')} onquit={quit} />
{:else if phase === 'exercices'}
  <Exercices {exercises} {items} onend={finish} onquit={quit} />
{:else if phase === 'bilan'}
  <!-- S6 · Bilan -->
  <section class="end">
    <Stepper phase={3} onquit={quit} />
    <div class="end-head">
      <Cigogne humeur={good >= 0.7 ? 'fiere' : 'encourage'} taille={96} />
      <div class="end-title">
        <span lang="ro" class="ocre bold s14">{good >= 0.7 ? 'Bravo, Léo!' : 'Bine, Léo!'}</span>
        <h1>{encore ? '5 mots de plus' : 'Session du jour terminée'}</h1>
        <span class="muted s13">{minutes} min · {warm.firstTry + ex.right} réussite{warm.firstTry + ex.right > 1 ? 's' : ''} sur {warm.total + ex.total} du premier coup</span>
      </div>
    </div>
    <div class="frise" aria-hidden="true"></div>

    <div class="stats">
      {#if !encore}<div class="card stat"><span class="n">{warm.total}</span><span class="muted s12">cartes revues</span></div>{/if}
      <div class="card stat"><span class="n ocre">{plan?.fresh.length ?? 0}</span><span class="muted s12">nouveaux mots</span></div>
      <div class="card stat"><span class="n">{ex.right}/{ex.total}</span><span class="muted s12">exercices</span></div>
    </div>

    {#if warm.total + ex.total > 0}<XpFin {since} />{/if}

    {#if toRework.length}
      <div class="card col">
        <span class="bold">{toRework.length} mot{toRework.length > 1 ? 's' : ''} à retravailler</span>
        <span lang="ro" class="muted s12">{toRework.join(' · ')}</span>
        <span class="muted s12">Ils reviennent bientôt dans tes révisions.</span>
      </div>
    {/if}
    {#if !plan?.fresh.length}
      <div class="card col"><span class="muted s13">Tu as découvert tous les mots disponibles. De nouveaux packs arriveront bientôt.</span></div>
    {/if}

    {#if nextScene}
      <div class="card next">
        {#each nextScene.who as w}<img src={allySprite(w as never, 'content')} alt="" width="40" height="43" />{/each}
        <span class="muted s13">Prochaine scène : <b lang="ro" class="txt">{nextScene.title}</b></span>
      </div>
    {/if}

    <div class="spacer"></div>
    <button class="btn block big-btn" onclick={startApprendre}>Continuer : grammaire</button>
    {#if moreWords}
      <button class="btn secondary block" onclick={() => go('accueil', `jour/encore/${Date.now()}`)}>Encore 5 mots</button>
    {/if}
    <button class="btn secondary block" onclick={quit}>Retour à l’accueil</button>
  </section>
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
  .big-btn { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; box-shadow: 0 4px 0 rgba(0,0,0,.35); }
</style>
