<script lang="ts">
  import { t } from '../../i18n'
  import { tx } from '../../engine/langs'
  import SonIcone from '../SonIcone.svelte'
  // O4 : test de positionnement, en 4 blocs. Pas de correction affichée pendant le test :
  // le bilan arrive en O5. « Je ne sais pas » compte comme une erreur, sans pénalité de plus.
  // Test unique à longueur adaptative (plus de choix « rapide »/« complet », voir placement.ts) :
  // on pose d'abord le cœur (12 questions) puis, seulement si le profil est avancé ou ambigu,
  // on enchaîne sur les questions restantes sans que l'utilisateur ait rien à choisir.
  import './onboarding.css'
  import { placementOf } from './placement-data'
  import type { LangCode } from '../../engine/langs'
  import { levelsOfTest, placementCore, placementContinuation, scorePlacement, shouldContinuePlacement, shuffledChoices, type Level, type Outcome, type PlacementResult, type PlacementTest, type Raison } from '../../engine/placement'
  import vulpita from '../../assets/minijeu/vulpita-contente.webp'
  import { romanianVoices, speakTarget } from '../speech'
  import { db } from '../../db/db'
  import { patchProfile } from '../../db/onboarding'

  // `startLevel` et `raisons` viennent du niveau ressenti et des raisons d'apprendre : ils règlent l'ordre et le choix des questions,
  // jamais leur nombre ni la règle d'arrêt (engine/placement.ts).
  let { onDone, startLevel = 'B1', raisons = [], reprise, lang = 'ro' }: { onDone: (r: PlacementResult | null) => void; startLevel?: Level; raisons?: Raison[]; reprise?: Record<string, Outcome>; lang?: LangCode } = $props()
  /** Écran d'entrée du test (planche parcours4, écran 8). */
  let entre = $state(false)

  // Test de la langue apprise (la langue choisie au premier lancement n'est pas encore appliquée à l'appli).
  const full: PlacementTest = placementOf(lang)
  const plancher = levelsOfTest(full)[0]
  const core = placementCore(full, startLevel, raisons)

  const coreLen = core.blocks.reduce((n, b) => n + b.questions.length, 0)

  let blocks = $state(core.blocks)
  let extended = $state(false)
  /** Écran « On continue un peu » entre le cœur et la suite : pas de surprise, pas de « Bloc 1 » qui revient. */
  let showTransition = $state(false)
  let total = $derived(blocks.reduce((n, b) => n + b.questions.length, 0))

  let b = $state(0)
  let q = $state(0)
  let answers = $state<Record<string, Outcome>>({ ...reprise })
  let selected = $state<string | null>(null)
  /** Bloc audio passé faute de voix roumaine : écran d'explication. */
  let skippedAudio = $state(false)

  let block = $derived(blocks[b])
  let question = $derived(block.questions[q])
  let choices = $derived(shuffledChoices(question))
  let number = $derived(blocks.slice(0, b).reduce((n, x) => n + x.questions.length, 0) + q + 1)
  /** Compteur affiché : relatif à la phase en cours (n/12, puis n/16 max pendant la suite), jamais le total cumulé. */
  let phaseNumber = $derived(extended ? number - coreLen : number)
  let phaseMax = $derived(extended ? total - coreLen : coreLen)
  /** Pendant l'écran de transition, on ne montre pas encore les segments de la suite (pas de surprise avant qu'elle soit confirmée). */
  let segCount = $derived(showTransition ? coreLen : total)
  let longChoices = $derived(choices.some((c) => c.length > 22))

  /** Découpe `**mot**` pour mettre le mot ciblé en valeur. */
  function parts(s: string) {
    return s.split(/\*\*(.+?)\*\*/g).map((t, i) => ({ t, strong: i % 2 === 1 }))
  }

  // Reprise d'un test en pause : on se place sur la première question du cœur sans réponse.
  if (reprise) {
    const bi = core.blocks.findIndex((bl) => bl.questions.some((qn) => answers[qn.id] === undefined))
    if (bi >= 0) {
      b = bi
      q = core.blocks[bi].questions.findIndex((qn) => answers[qn.id] === undefined)
      entre = true
    }
  }

  async function enterBlock(i: number) {
    b = i
    q = 0
    selected = null
    skippedAudio = false
    if (blocks[i].audio) {
      const s = await db.settings.get('me')
      const voices = await romanianVoices()
      if (s?.voiceCheck === 'absente' || !voices.length) skippedAudio = true
      else speakTarget(blocks[i].questions[0].ro, { lang: 'ro' })
    }
  }

  function record(o: Outcome) {
    answers[question.id] = o
    selected = null
    if (q + 1 < block.questions.length) {
      q++
      if (block.audio) speakTarget(block.questions[q].ro, { lang: 'ro' })
    } else if (b + 1 < blocks.length) enterBlock(b + 1)
    else continueOrFinish()
    window.scrollTo(0, 0)
  }

  /** Fin du cœur : on continue avec les questions restantes sur un profil avancé ou ambigu, sinon on conclut. */
  function continueOrFinish() {
    if (!extended && shouldContinuePlacement(scorePlacement(full, answers), plancher)) {
      extended = true
      const rest = placementContinuation(full, core).blocks
      blocks = [...blocks, ...rest]
      showTransition = true
      return
    }
    finish()
  }

  function confirmExtension() {
    showTransition = false
    enterBlock(b + 1)
  }

  /** Le cœur (12 questions, 1 par niveau et par bloc) est la plus petite base qui donne un score fiable : en dessous, un niveau peut n'avoir aucune réponse et retomber à 0 par défaut. */
  const coreQuestionIds = core.blocks.flatMap((bl) => bl.questions.map((qn) => qn.id))
  function coreComplete() {
    return coreQuestionIds.every((id) => answers[id] !== undefined)
  }

  function finish() {
    onDone(scorePlacement(full, answers))
  }

  /** Quitter en pleine suite (cœur déjà complet) garde le score au lieu de tout jeter ; avant la fin du cœur, le résultat ne serait pas fiable. */
  function quit() {
    if (coreComplete()) return onDone(scorePlacement(full, answers))
    quitter = true
  }
  /** Écran « Quitter le test ? » (planche parcours4, écran 11) : les réponses sont gardées, on reprend où on s'est arrêté. */
  let quitter = $state(false)
  async function reprendrePlusTard() {
    if (Object.keys(answers).length) await patchProfile({ testEnPause: $state.snapshot(answers) })
    onDone(null)
  }
</script>

{#if quitter}
  <div class="ob">
    <div class="entree">
      <img src={vulpita} alt="" width="170" />
      <h1>{t('placementTest.quitterTitre')}</h1>
      <p class="muted transition-txt">{t('placementTest.quitterTexte')}</p>
    </div>
    <div class="ob-cta">
      <button class="btn block" onclick={() => (quitter = false)}>{t('placementTest.quitterContinuer')}</button>
      <button class="btn block secondary" onclick={reprendrePlusTard}>{t('placementTest.quitterPlusTard')}</button>
    </div>
  </div>
{:else}
<div class="ob">
  <div class="top">
    <button class="x" aria-label={t('placementTest.quitterAria')} onclick={quit}>
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>
    </button>
    <div class="segs" role="progressbar" aria-label={t('placementTest.avancementAria')} aria-valuemin="1" aria-valuemax={total} aria-valuenow={number}>
      {#each Array.from({ length: segCount }) as _, i}<div class:done={i < number}></div>{/each}
    </div>
  </div>
  {#if entre && !showTransition}
    <div class="meta">
      <span class="ob-kicker">{t('placementTest.bloc', { titre: tx(block.title) })}</span>
      {#if !skippedAudio}<span class="muted">{t(extended ? 'placementTest.questionMax' : 'placementTest.question', { n: phaseNumber, max: phaseMax })}</span>{/if}
    </div>
  {/if}

  {#if !entre}
    <div class="entree">
      <img src={vulpita} alt="" width="170" />
      <h1>{t('placementTest.entree')}</h1>
    </div>
    <div class="ob-cta"><button class="btn block" onclick={() => (entre = true)}>{t('placementTest.cEstParti')}</button></div>
  {:else if showTransition}
    <div class="entree">
      <img src={vulpita} alt="" width="170" />
      <h1>{t('placementTest.onContinue')}</h1>
      <p class="muted transition-txt">{t('placementTest.onContinueTexte')}</p>
    </div>
    <div class="ob-cta"><button class="btn block" onclick={confirmExtension}>{t('placementTest.continuer')}</button></div>
  {:else if skippedAudio}
    <div class="ob-head">
      <h1>{t('placementTest.blocPasse')}</h1>
      <p>{t('placementTest.blocPasseTexte')}</p>
    </div>
    <div class="ob-fill"></div>
    <div class="ob-cta"><button class="btn block" onclick={() => (b + 1 < blocks.length ? enterBlock(b + 1) : continueOrFinish())}>{t('placementTest.continuer')}</button></div>
  {:else}
    <div class="prompt">
      <span class="muted instr">{tx(question.instruction)}</span>
      {#if block.audio}
        <div class="listen">
          <button class="spk" aria-label={t('placementTest.reecouterAria')} onclick={() => speakTarget(question.ro, { lang: 'ro' })}>
            <SonIcone size={36} />
          </button>
          <button class="ob-link" onclick={() => speakTarget(question.ro, { slower: true, lang: 'ro' })}>{t('placementTest.plusLentement')}</button>
        </div>
      {:else}
        <span {lang} class="ro">{#each parts(question.ro) as p}{#if p.strong}<strong>{p.t}</strong>{:else}{p.t}{/if}{/each}</span>
        {#if question.fr}<span class="muted fr">{question.fr}</span>{/if}
      {/if}
    </div>
    <div class="ob-fill"></div>
    {#key question.id}
      <div class="choices" class:long={longChoices} role="radiogroup" aria-label={t('placementTest.reponsesAria')}>
        {#each choices as c}
          <button role="radio" aria-checked={selected === c} class:sel={selected === c} lang={block.id === 'grammaire' || block.id === 'verbes' ? lang : 'fr'} onclick={() => (selected = c)}>{c}</button>
        {/each}
      </div>
    {/key}
    <div class="ob-cta">
      <button class="btn block" disabled={!selected} onclick={() => record(selected === question.answer ? 'juste' : 'faux')}>{t('placementTest.valider')}</button>
      <button class="ob-link" onclick={() => record('ne-sait-pas')}>{t('placementTest.jeNeSaisPas')}</button>
    </div>
  {/if}
</div>
{/if}

<style>
  .top { display: flex; align-items: center; gap: 14px; }
  .segs { flex: 1; display: flex; gap: 4px; }
  .segs div { flex: 1; height: 8px; border-radius: 999px; background: var(--surface-2); }
  .segs div.done { background: var(--sq-on); }
  .x { width: 44px; height: 44px; margin-left: -12px; display: grid; place-items: center; background: none; border: 0; color: var(--text-2); cursor: pointer; }
  .meta { display: flex; justify-content: space-between; padding-top: 6px; font-size: 12px; }
  .prompt { padding-top: 32px; display: flex; flex-direction: column; gap: 14px; }
  .instr, .fr { font-size: 14px; }
  .ro { font-family: var(--font-title); font-size: 26px; font-weight: 700; line-height: 1.3; }
  .ro strong { color: var(--ocre); }
  .listen { display: flex; flex-direction: column; align-items: center; gap: 4px; padding-top: 16px; }
  .spk { width: 84px; height: 84px; border-radius: 999px; border: 0; background: var(--accent-btn); color: #fff; display: grid; place-items: center; cursor: pointer; }
  .choices { display: flex; flex-wrap: wrap; gap: 10px; }
  .choices button { flex: 1 1 40%; min-height: 56px; padding: 8px 12px; background: var(--surface); color: var(--text); border: 2px solid transparent; border-radius: var(--radius-s); font-size: 17px; font-weight: 600; cursor: pointer; }
  .choices.long button { flex-basis: 100%; font-size: 15px; text-align: left; }
  .choices button.sel { border-color: var(--text); }
  .btn:disabled { opacity: .45; cursor: default; }
  .entree { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 12px; padding: 0 8px; }
  .entree h1 { margin: 0; font-size: 22px; font-weight: 800; line-height: 1.25; }
  .transition-txt { text-align: center; font-size: 14px; line-height: 1.45; padding: 0 8px; }
</style>
