<script lang="ts">
  // O4 : test de positionnement en 4 blocs. Pas de correction affichée pendant le test :
  // le bilan arrive en O5. « Je ne sais pas » compte comme une erreur, sans pénalité de plus.
  import './onboarding.css'
  import data from '../../../content/placement/test-positionnement.json'
  import { scorePlacement, shuffledChoices, type Outcome, type PlacementResult, type PlacementTest } from '../../engine/placement'
  import { romanianVoices, speakRo } from '../speech'
  import { db } from '../../db/db'

  let { onDone }: { onDone: (r: PlacementResult | null) => void } = $props()

  const test = data as unknown as PlacementTest
  const blocks = test.blocks
  const total = blocks.reduce((n, b) => n + b.questions.length, 0)

  let b = $state(0)
  let q = $state(0)
  let answers = $state<Record<string, Outcome>>({})
  let selected = $state<string | null>(null)
  /** Bloc audio passé faute de voix roumaine : écran d'explication. */
  let skippedAudio = $state(false)

  let block = $derived(blocks[b])
  let question = $derived(block.questions[q])
  let choices = $derived(shuffledChoices(question))
  let number = $derived(blocks.slice(0, b).reduce((n, x) => n + x.questions.length, 0) + q + 1)
  let longChoices = $derived(choices.some((c) => c.length > 22))

  /** Découpe `**mot**` pour mettre le mot ciblé en valeur. */
  function parts(s: string) {
    return s.split(/\*\*(.+?)\*\*/g).map((t, i) => ({ t, strong: i % 2 === 1 }))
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
      else speakRo(blocks[i].questions[0].ro)
    }
  }

  function record(o: Outcome) {
    answers[question.id] = o
    selected = null
    if (q + 1 < block.questions.length) {
      q++
      if (block.audio) speakRo(block.questions[q].ro)
    } else if (b + 1 < blocks.length) enterBlock(b + 1)
    else finish()
    window.scrollTo(0, 0)
  }

  function finish() {
    if (Object.keys(answers).length === 0) return onDone(null)
    onDone(scorePlacement(test, answers))
  }

  function quit() {
    onDone(null)
  }
</script>

<div class="ob">
  <div class="top">
    <div class="segs" role="progressbar" aria-label="Avancement du test" aria-valuemin="1" aria-valuemax={total} aria-valuenow={number}>
      {#each blocks as _, i}<div class:done={i < b} class:cur={i === b}></div>{/each}
    </div>
    <button class="x" aria-label="Quitter le test" onclick={quit}>
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>
    </button>
  </div>
  <div class="meta">
    <span class="ob-kicker">Bloc {b + 1} sur {blocks.length} · {block.title}</span>
    {#if !skippedAudio}<span class="muted">question {number}</span>{/if}
  </div>

  {#if skippedAudio}
    <div class="ob-head">
      <h1>Bloc écoute passé</h1>
      <p>Aucune voix roumaine n'est disponible sur ce téléphone. Ce bloc ne compte pas dans ton résultat ; tu pourras refaire le test depuis le Profil une fois la voix installée.</p>
    </div>
    <div class="ob-fill"></div>
    <div class="ob-cta"><button class="btn block" onclick={() => (b + 1 < blocks.length ? enterBlock(b + 1) : finish())}>Continuer</button></div>
  {:else}
    <div class="prompt">
      <span class="muted instr">{question.instruction}</span>
      {#if block.audio}
        <div class="listen">
          <button class="spk" aria-label="Réécouter la phrase" onclick={() => speakRo(question.ro)}>
            <svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l5 4V5L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>
          </button>
          <button class="ob-link" onclick={() => speakRo(question.ro, { slower: true })}>Plus lentement</button>
        </div>
      {:else}
        <span lang="ro" class="ro">{#each parts(question.ro) as p}{#if p.strong}<strong>{p.t}</strong>{:else}{p.t}{/if}{/each}</span>
        {#if question.fr}<span class="muted fr">{question.fr}</span>{/if}
      {/if}
    </div>
    <div class="ob-fill"></div>
    {#key question.id}
      <div class="choices" class:long={longChoices} role="radiogroup" aria-label="Réponses">
        {#each choices as c}
          <button role="radio" aria-checked={selected === c} class:sel={selected === c} lang={block.id === 'grammaire' || block.id === 'verbes' ? 'ro' : 'fr'} onclick={() => (selected = c)}>{c}</button>
        {/each}
      </div>
    {/key}
    <div class="ob-cta">
      <button class="btn block" disabled={!selected} onclick={() => record(selected === question.answer ? 'juste' : 'faux')}>Valider</button>
      <button class="ob-link" onclick={() => record('ne-sait-pas')}>Je ne sais pas</button>
    </div>
  {/if}
</div>

<style>
  .top { display: flex; align-items: center; gap: 14px; }
  .segs { flex: 1; display: flex; gap: 4px; }
  .segs div { flex: 1; height: 8px; border-radius: 999px; background: var(--surface-2); }
  .segs div.done { background: var(--ocre); }
  .segs div.cur { background: var(--accent); }
  .x { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; color: var(--text-2); cursor: pointer; }
  .meta { display: flex; justify-content: space-between; padding-top: 6px; font-size: 12px; }
  .prompt { padding-top: 32px; display: flex; flex-direction: column; gap: 14px; }
  .instr, .fr { font-size: 14px; }
  .ro { font-family: var(--font-title); font-size: 26px; font-weight: 700; line-height: 1.3; }
  .ro strong { color: var(--ocre); }
  .listen { display: flex; flex-direction: column; align-items: center; gap: 4px; padding-top: 16px; }
  .spk { width: 96px; height: 96px; border-radius: 999px; border: 0; background: var(--accent-btn); color: #fff; display: grid; place-items: center; cursor: pointer; }
  .choices { display: flex; flex-wrap: wrap; gap: 10px; }
  .choices button { flex: 1 1 40%; min-height: 56px; padding: 8px 12px; background: var(--surface); color: var(--text); border: 2px solid var(--line); border-radius: var(--radius-s); font-size: 17px; font-weight: 600; cursor: pointer; }
  .choices.long button { flex-basis: 100%; font-size: 15px; text-align: left; }
  .choices button.sel { border-color: var(--ocre); background: var(--surface-2); }
  .btn:disabled { opacity: .45; cursor: default; }
</style>
