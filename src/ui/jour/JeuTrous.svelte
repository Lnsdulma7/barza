<script lang="ts">
  import { frNb } from '../../engine/histoires'
  import { getTargetLang } from '../../engine/langs'
  import { t } from '../../i18n'
  import { allyShort } from '../../i18n/helpers'
  // Jeu du début de session, version « Rejouer la scène » (maquette B de la planche, validée par Léo) :
  // la conversation d'une scène d'un autre jour revient, il choisit le mot qui manque. Les alliés réagissent.
  // Mots déjà vus seulement ; pas de cœur, pas de chrono. Erreurs comptées par mot (jeuNote).
  import { onDestroy, onMount } from 'svelte'
  import type { TrousRound } from '../../engine/jeu'
  import { verdictTitle, type Title } from '../../engine/praise'
  import { recordJourAnswer } from '../../db/jour-data'
  import { allySprite, speakAlly } from '../voyage/assets'
  import { speakTarget, stopSpeech } from '../speech'
  import { answerFeedback } from '../sfx'
  import Cigogne from '../Cigogne.svelte'
  import Stepper from './Stepper.svelte'
  import type { TrousProgress } from './reprise'
  import { useMiniMusic } from '../miniMusic'
  import { eclatPourTon } from '../../engine/verdict-fx'
  import { eclatVerdict } from '../fx/verdict'

  let { rounds, resume, onsave, onend, onquit }: {
    rounds: TrousRound[]
    resume?: TrousProgress
    onsave?: (p: TrousProgress) => void
    onend: (r: { misses: Record<string, number>; total: number; firstTry: number }) => void
    onquit: () => void
  } = $props()
  useMiniMusic('hop')


  // svelte-ignore state_referenced_locally
  const from = resume
  let i = $state(from?.i ?? 0)
  let wrong = $state<number[]>([...(from?.wrong ?? [])])
  let solved = $state(false)
  let title = $state<Title | undefined>(undefined)
  let combo = from?.combo ?? 0
  const misses: Record<string, number> = { ...from?.misses }
  let firstTry = from?.firstTry ?? 0
  /** Réplique déjà jouées, gardées au-dessus : ça fait une conversation. */
  // svelte-ignore state_referenced_locally
  let past = $state<{ r: TrousRound }[]>(rounds.slice(0, from?.i ?? 0).map((r) => ({ r })))
  let chat = $state<HTMLElement | undefined>(undefined)
  let r = $derived(rounds[i])

  function full(x: TrousRound): string {
    return x.mode === 'phrase' ? `${x.before}${x.answer}${x.after}` : x.answer
  }
  function say(x: TrousRound) {
    if (x.who) speakAlly(x.who, full(x))
    else speakTarget(full(x))
  }

  /** Une réplique résolue reprend à la suivante. */
  function save() {
    onsave?.({ i: solved ? i + 1 : i, wrong: solved ? [] : [...wrong], misses: { ...misses }, firstTry, combo })
  }
  onMount(() => { if (i >= rounds.length) onend({ misses, total: rounds.length, firstTry }) })

  async function pick(k: number) {
    if (!r || solved || wrong.includes(k)) return
    const ok = k === r.answerIndex
    await recordJourAnswer({ itemId: r.itemId, exercise: r.mode === 'qcm' ? 'qcm-prod' : 'trous', correct: ok, answer: r.choices[k], expected: r.answer })
    if (ok) {
      combo = wrong.length ? 0 : combo + 1
      if (!wrong.length) firstTry++
      title = verdictTitle('juste', combo)
      solved = true
      save()
      answerFeedback('juste', title.tone)
      say(r)
    } else {
      wrong = [...wrong, k]
      misses[r.itemId] = (misses[r.itemId] ?? 0) + 1
      combo = 0
      save()
      answerFeedback('presque')
    }
  }

  function next() {
    stopSpeech()
    if (r) past = [...past, { r }]
    if (i + 1 >= rounds.length) return onend({ misses, total: rounds.length, firstTry })
    i += 1
    wrong = []
    solved = false
    title = undefined
    queueMicrotask(() => chat?.scrollTo({ top: chat.scrollHeight, behavior: 'smooth' }))
  }
  onDestroy(stopSpeech)
</script>

{#if r}
  <section class="jeu gf">
    <Stepper phase={0} n={i + (solved ? 1 : 0)} total={rounds.length} {onquit} />

    <div class="chat" bind:this={chat}>
      {#each past as p}
        {@render line(p.r, true)}
      {/each}
      {@render line(r, false)}
    </div>

    {#if solved}
      <div class="feedback {title?.tone ?? 'juste'}" role="status" use:eclatVerdict={eclatPourTon(title?.tone ?? 'juste')}>
        <span class="v-title" lang={title?.lang}>{title?.text}</span>
        <span class="small13 muted">{r.fr}</span>
        <button class="btn block big-btn" onclick={next}>{t('jeuTrous.continuer')}</button>
      </div>
    {:else}
      <div class="choices" role="group" aria-label={t('jeuTrous.propositions')}>
        {#each r.choices as c, k}
          <button class="choice" lang={getTargetLang()} class:ko={wrong.includes(k)} disabled={wrong.includes(k)} onclick={() => pick(k)}>{c}</button>
        {/each}
        {#if wrong.length}<p class="hint small13 muted" role="status">{t('jeuTrous.presque')}</p>{/if}
      </div>
    {/if}
  </section>
{/if}

{#snippet line(x: TrousRound, done: boolean)}
  <div class="msg">
    <div class="who">
      {#if x.who}
        <img src={allySprite(x.who, done || (x === r && solved) ? 'content' : wrong.length && x === r ? 'pensif' : 'parle')} alt="" width="40" height="43" />
        <span>{allyShort(x.who)}</span>
      {:else}
        <Cigogne humeur={done || (x === r && solved) ? 'contente' : 'encourage'} taille={88} />
        <span>{t('jeuTrous.barza')}</span>
      {/if}
    </div>
    <div class="bubble" lang={getTargetLang()}>
      {#if x.mode === 'phrase'}
        {x.before}<span class="hole" class:filled={done || (x === r && solved)}>{done || (x === r && solved) ? x.answer : ' '}</span>{x.after}
      {:else}
        <span lang="fr" class="qcm">{frNb(t('jeuTrous.commentDit', { mot: x.fr }))}</span>
        {#if done || (x === r && solved)}<b class="hole filled">{x.answer}</b>{/if}
      {/if}
    </div>
  </div>
{/snippet}

<style>
  .jeu { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 40px - env(safe-area-inset-top)); padding-bottom: env(safe-area-inset-bottom); }
  .small13 { font-size: 13px; }
  .chat { flex: 1; display: flex; flex-direction: column; gap: 10px; overflow-y: auto; padding-top: 6px; }
  .msg { display: flex; gap: 8px; align-items: flex-end; animation: rise .3s ease-out; }
  .who { flex: none; width: 52px; display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 13px; color: var(--text-2); }
  .who img { image-rendering: pixelated; }
  .bubble { flex: 1; margin: 0; background: var(--surface); border-radius: 10px 18px 18px 10px; padding: 10px 14px; font-size: 17px; line-height: 1.55; box-shadow: 0 10px 24px -14px rgba(0,0,0,.65); }
  .hole { display: inline-block; min-width: 76px; border-bottom: 2px solid var(--ocre); color: var(--ocre); font-weight: 700; text-align: center; }
  .hole.filled { border-bottom: 0; color: var(--juste); border-radius: 8px; background: var(--juste-bg); padding: 0 8px; animation: pop .35s; }
  .qcm { font-style: normal; }
  .choices { display: flex; flex-direction: column; gap: 10px; }
  .choice { width: 100%; min-height: 56px; text-align: left; padding: 12px 16px; background: transparent; color: var(--text); border: 1px solid var(--chip-line); border-radius: 20px; font-size: 17px; font-weight: 600; cursor: pointer; box-shadow: none; }
  .choice:active:not(:disabled) { background: var(--sel-bg); }
  .choice.ko { background: color-mix(in srgb, var(--accent) 16%, var(--surface)); color: var(--accent-soft); opacity: .6; animation: shake .35s; }
  .hint { margin: 0; text-align: center; }
  .big-btn { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; }
  @keyframes rise { from { transform: translateY(14px); opacity: 0; } to { transform: none; opacity: 1; } }
  @keyframes pop { 0% { transform: scale(.7); } 60% { transform: scale(1.12); } 100% { transform: scale(1); } }
  @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
  @media (prefers-reduced-motion: reduce) { .msg, .hole.filled, .choice.ko { animation: none; } }
  :global(.reduce-motion) .msg, :global(.reduce-motion) .hole.filled, :global(.reduce-motion) .choice.ko { animation: none; }
</style>
