<script lang="ts">
  import { choixAlignes } from '../fx/choix'
  import { t } from '../../i18n'
  import { getUiLang, tx } from '../../engine/langs'
  import SonIcone from '../SonIcone.svelte'
  // O4 : test de positionnement, en 4 blocs. Pas de correction affichée pendant le test :
  // le bilan arrive en O5. « Je ne sais pas » compte comme une erreur, sans pénalité de plus.
  // Une seule salve de 10 questions, chacune choisie selon les réponses précédentes (engine/placement.ts).
  import './onboarding.css'
  import { onMount } from 'svelte'
  import { placementOf } from './placement-data'
  import type { LangCode } from '../../engine/langs'
  import { nextQuestion, placementProgress, scorePlacement, shuffledChoices, type Level, type Outcome, type PlacementOptions, type PlacementResult, type PlacementTest, type Raison } from '../../engine/placement'
  import vulpita from '../../assets/minijeu/vulpita-contente.webp'
  import VulpitaAccueil from './scenes/VulpitaAccueil.svelte'
  import { speakTarget, voicesOfLang } from '../speech'
  import { db } from '../../db/db'
  import { patchProfile } from '../../db/onboarding'

  // `startLevel` et `raisons` viennent du niveau ressenti et des raisons d'apprendre : ils règlent l'ordre et le choix des questions,
  // jamais leur nombre.
  let { onDone, startLevel = 'B1', raisons = [], reprise, lang = 'ro' }: { onDone: (r: PlacementResult | null) => void; startLevel?: Level; raisons?: Raison[]; reprise?: Record<string, Outcome>; lang?: LangCode } = $props()
  /** Écran d'entrée du test (planche parcours4, écran 8). */
  let entre = $state(false)
  /** « C'est parti » touché avant que le test soit prêt : il commence dès que possible. */
  let attendu = $state(false)

  // Test de la langue apprise (la langue choisie au premier lancement n'est pas encore appliquée à l'appli).
  const full: PlacementTest = placementOf(lang)
  /** Faux sans voix pour l'écoute ; `null` tant qu'on ne sait pas (le test ne démarre pas avant). */
  let audio = $state<boolean | null>(null)
  const options = (): PlacementOptions => ({ startLevel, raisons, audio: audio ?? true })

  let answers = $state<Record<string, Outcome>>({})
  let current = $state<ReturnType<typeof nextQuestion>>(null)
  let selected = $state<string | null>(null)
  /** Dernière réponse donnée : la jauge finit de se remplir avant le résultat. */
  let fini = $state(false)

  let choices = $derived(current ? shuffledChoices(current.question) : [])
  /** Jauge unique, sans compteur. */
  let avancement = $derived(audio === null ? 0 : placementProgress(full, answers, options()))
  let longChoices = $derived(choices.some((c) => c.length > 22))

  async function preparer() {
    // Avant toute attente : quitter tout de suite ne perd pas un test en pause. Toutes les réponses gardées comptent, même si la voix a disparu depuis.
    if (reprise) answers = { ...reprise }
    if (full.blocks.some((bl) => bl.audio)) {
      const s = await db.settings.get('me')
      audio = s?.voiceCheck !== 'absente' && (await voicesOfLang(lang)).length > 0
    } else audio = true
    current = nextQuestion(full, answers, options())
    // Reprise d'un test en pause : on retombe directement sur la question suivante.
    if (Object.keys(answers).length) {
      entre = true
      ecouter()
    }
    if (!current) finish()
    else if (attendu) commencer()
  }
  onMount(() => {
    preparer().catch((err: unknown) => {
      // Voix ou réglages illisibles : le test continue sans l'écoute.
      console.error('Test de niveau : préparation incomplète', err)
      audio = false
      current = nextQuestion(full, answers, options())
      if (attendu) commencer()
    })
  })

  /** Découpe `**mot**` pour mettre le mot ciblé en valeur. */
  function parts(s: string) {
    return s.split(/\*\*(.+?)\*\*/g).map((t, i) => ({ t, strong: i % 2 === 1 }))
  }

  function ecouter() {
    if (current?.block.audio) speakTarget(current.question.ro, { lang })
  }

  function commencer() {
    if (!current) {
      attendu = true
      return
    }
    entre = true
    ecouter()
  }

  function record(o: Outcome) {
    if (fini || !current) return
    answers[current.question.id] = o
    selected = null
    const suivante = nextQuestion(full, answers, options())
    if (!suivante) return finish()
    current = suivante
    ecouter()
    window.scrollTo(0, 0)
  }

  function finish() {
    fini = true
    setTimeout(() => onDone(scorePlacement(full, answers)), 500)
  }

  function quit() {
    if (!fini) quitter = true
  }
  /** Écran « Quitter le test ? » (planche parcours4, écran 11) : les réponses sont gardées, on reprend où on s'est arrêté. */
  let quitter = $state(false)
  async function reprendrePlusTard() {
    if (fini) return
    fini = true
    await patchProfile({ testEnPause: Object.keys(answers).length ? $state.snapshot(answers) : undefined })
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
<div class="ob" class:gf={entre}>
  <div class="top">
    <button class="x" aria-label={t('placementTest.quitterAria')} onclick={quit}>
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>
    </button>
    <div class="jauge" role="progressbar" aria-label={t('placementTest.avancementAria')} aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(avancement * 100)}>
      <i style:width="{avancement * 100}%"></i>
    </div>
  </div>
  {#if !entre}
    <div class="entree">
      {#if !reprise}<VulpitaAccueil />{/if}
      <h1>{t('placementTest.entree')}</h1>
    </div>
    <div class="ob-cta"><button class="btn block" aria-busy={attendu} onclick={commencer}>{t('placementTest.cEstParti')}</button></div>
  {:else if current}
    {@const { block, question } = current}
    <div class="meta"><span class="ob-kicker">{t('placementTest.bloc', { titre: tx(block.title) })}</span></div>
    <div class="prompt">
      <span class="muted instr">{tx(question.instruction)}</span>
      {#if block.audio}
        <div class="listen">
          <button class="spk" aria-label={t('placementTest.reecouterAria')} onclick={() => speakTarget(question.ro, { lang })}>
            <SonIcone size={36} />
          </button>
          <button class="ob-link" onclick={() => speakTarget(question.ro, { slower: true, lang })}>{t('placementTest.plusLentement')}</button>
        </div>
      {:else}
        <span {lang} class="ro">{#each parts(question.ro) as p}{#if p.strong}<strong>{p.t}</strong>{:else}{p.t}{/if}{/each}</span>
        {#if question.fr}<span class="muted fr">{question.fr}</span>{/if}
      {/if}
    </div>
    <div class="ob-fill"></div>
    {#key current.question.id}
      <div class="choices" class:long={longChoices} use:choixAlignes role="radiogroup" aria-label={t('placementTest.reponsesAria')}>
        {#each choices as c}
          <button role="radio" aria-checked={selected === c} class:sel={selected === c} lang={current.block.id === 'grammaire' || current.block.id === 'verbes' ? lang : getUiLang()} onclick={() => (selected = c)}>{c}</button>
        {/each}
      </div>
    {/key}
    <div class="ob-cta">
      <button class="btn block" disabled={!selected} onclick={() => record(selected === current?.question.answer ? 'juste' : 'faux')}>{t('placementTest.valider')}</button>
      <button class="ob-link" onclick={() => record('ne-sait-pas')}>{t('placementTest.jeNeSaisPas')}</button>
    </div>
  {/if}
</div>
{/if}

<style>
  .top { display: flex; align-items: center; gap: 14px; }
  .jauge { flex: 1; height: 12px; border-radius: 999px; background: var(--surface-2); overflow: hidden; }
  .jauge i { display: block; height: 100%; min-width: 12px; border-radius: 999px; background: var(--sq-on); transition: width .45s ease-out; }
  @media (prefers-reduced-motion: reduce) { .jauge i { transition: none; } }
  .x { width: 44px; height: 44px; margin-left: -12px; display: grid; place-items: center; background: none; border: 0; color: var(--text-2); cursor: pointer; }
  .meta { padding-top: 6px; }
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
  .entree h1 { margin: 0; font-size: 22px; font-weight: 800; line-height: 1.25; text-wrap: balance; }
  .transition-txt { text-align: center; font-size: 14px; line-height: 1.45; padding: 0 8px; }
</style>
