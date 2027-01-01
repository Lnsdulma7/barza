<script lang="ts">
  import Cible from '../Cible.svelte'
  import { getTargetLang } from '../../engine/langs'
  // Temps 5 de la session du jour, « Parler » (Barza v3, maquette validée) : 2 répliques de la scène. Pour chacune : écouter le
  // modèle, s'enregistrer (micro local), réécouter sa voix, s'évaluer. Aucune note automatique, ni XP ni mémorisation ; la voix reste
  // en mémoire le temps de la phrase et n'est jamais gardée. « Je ne peux pas parler » passe tout le temps sans perte (onskip).
  import { onDestroy } from 'svelte'
  import { t } from '../../i18n'
  import { allyShort } from '../../i18n/helpers'
  import { plainLine, type SceneLine } from '../../engine/jour'
  import { allySprite, speakAlly } from '../voyage/assets'
  import { canSpeak, stopSpeech } from '../speech'
  import { canRecord, micError, playBlob, startRecording, type MicError } from '../lire/recorder'
  import Stepper from './Stepper.svelte'
  import type { ParlerProgress } from './reprise'

  let { lines, resume, onsave, onend, onskip, onquit }: { lines: SceneLine[]; resume?: ParlerProgress; onsave?: (p: ParlerProgress) => void; onend: (r: { said: number }) => void; onskip: (r: { said: number }) => void; onquit: () => void } = $props()

  // svelte-ignore state_referenced_locally
  let i = $state(resume?.i ?? 0)
  let phase = $state<'ecoute' | 'rec' | 'eval'>('ecoute')
  let take = $state<Blob | null>(null)
  let live = $state<number[]>([])
  let elapsed = $state(0)
  let playing = $state<'model' | 'me' | null>(null)
  let mic = $state<MicError | 'nostart' | null>(canRecord() ? null : 'absent')
  // svelte-ignore state_referenced_locally
  let said = resume?.said ?? 0
  let starting = $state(false)
  let destroyed = false
  let run = 0
  let stopRec: (() => void) | null = null
  let stopPlay: (() => void) | null = null
  let tick: ReturnType<typeof setInterval> | undefined

  let line = $derived(lines[i])
  const last = $derived(i === lines.length - 1)

  async function waitEnd(mine: number) {
    await new Promise((r) => setTimeout(r, 400))
    while (mine === run && window.speechSynthesis?.speaking) await new Promise((r) => setTimeout(r, 150))
  }
  function halt() {
    run++
    playing = null
    stopSpeech()
    stopPlay?.()
    stopPlay = null
  }
  async function listen() {
    if (playing) { halt(); return }
    const mine = ++run
    playing = 'model'
    speakAlly(line.who, plainLine(line.ro))
    await waitEnd(mine)
    if (mine === run) playing = null
  }
  function playMine() {
    if (playing) { halt(); return }
    if (!take) return
    const mine = ++run
    playing = 'me'
    stopPlay = playBlob(take, () => { if (mine === run) playing = null })
  }
  async function record() {
    if (phase === 'rec' || starting) return
    halt()
    starting = true
    try {
      live = []
      const r = await startRecording((v) => { live = [...live.slice(-39), v] })
      // Quitté pendant la demande d'autorisation : on referme le micro tout de suite.
      if (destroyed) { r.stop(); return }
      stopRec = r.stop
      phase = 'rec'
      const t0 = Date.now()
      elapsed = 0
      tick = setInterval(() => (elapsed = Math.floor((Date.now() - t0) / 1000)), 250)
      const res = await r.result
      clearInterval(tick)
      stopRec = null
      if (res.ms < 400 || !res.blob.size) { phase = 'ecoute'; return }
      take = res.blob
      phase = 'eval'
    } catch (e) {
      clearInterval(tick)
      const m = micError(e)
      mic = m === 'autre' ? 'nostart' : m
      phase = 'ecoute'
    } finally {
      starting = false
    }
  }
  function evaluate(v: 'refaire' | 'presque' | 'bien') {
    halt()
    if (v === 'refaire') { take = null; phase = 'ecoute'; return }
    said++
    if (last) { onend({ said }); return }
    i++
    take = null
    phase = 'ecoute'
    onsave?.({ i, said })
  }
  function leave(f: () => void) {
    halt()
    stopRec?.()
    f()
  }
  onDestroy(() => { destroyed = true; halt(); clearInterval(tick); stopRec?.() })
</script>

<section class="parler">
  <Stepper phase={4} onquit={() => leave(onquit)} />
  <div class="head">
    <h1>{t('parler.consigne', { nom: allyShort(line.who) })}</h1>
    <span class="muted s13">{t('parler.phrase', { n: i + 1, total: lines.length })}</span>
  </div>

  <div class="line">
    <div class="who"><img src={allySprite(line.who, playing === 'model' ? 'parle' : 'content')} alt="" width="48" height="52" /></div>
    <div class="bubble"><p lang={getTargetLang()}><Cible text={plainLine(line.ro)} /></p><span class="fr">{line.fr}</span></div>
  </div>

  {#if canSpeak() && phase !== 'rec' && !starting}
    <button class="btn secondary" onclick={listen}>{playing === 'model' ? t('parler.arreterModele') : t('parler.ecouterModele')}</button>
  {/if}

  <div class="stage">
    {#if phase === 'eval'}
      <p class="muted s14">{t('parler.evalTitre')}</p>
      <div class="row">
        {#if take}<button class="btn secondary" onclick={playMine}>{playing === 'me' ? t('parler.arreterMoi') : t('parler.reecouterMoi')}</button>{/if}
      </div>
    {:else if mic}
      <p class="muted s13" role="status">{mic === 'refuse' ? t('parler.micRefuse') : mic === 'absent' ? t('parler.micAbsent') : t('parler.micPasDemarre')}</p>
      <p class="muted s14">{t('parler.sansMicro')}</p>
      {#if mic !== 'absent'}<button class="btn secondary" onclick={() => (mic = null)}>{t('parler.reessayerMicro')}</button>{/if}
    {:else if phase === 'rec'}
      <div class="wave" aria-hidden="true">{#each live as v}<i style:height="{8 + v * 38}px"></i>{/each}</div>
      <p class="muted s13" aria-live="polite">{t('parler.enCours', { n: elapsed })}</p>
      <button class="mic on" aria-label={t('parler.arreterRec')} onclick={() => stopRec?.()}>■</button>
    {:else}
      <p class="muted s14">{t('parler.dire')}</p>
      <button class="mic" aria-label={t('parler.enregistrer')} onclick={record}>🎙</button>
    {/if}
  </div>

  {#if phase === 'eval' || (mic && phase !== 'rec')}
    <div class="eval" role="group" aria-label={t('parler.evalTitre')}>
      {#if take}<button onclick={() => evaluate('refaire')}><span aria-hidden="true">😕</span>{t('parler.aRefaire')}</button>{/if}
      <button onclick={() => evaluate('presque')}><span aria-hidden="true">🙂</span>{t('parler.presque')}</button>
      <button onclick={() => evaluate('bien')}><span aria-hidden="true">😄</span>{t('parler.bienDit')}</button>
    </div>
  {/if}

  <p class="muted s12 note">{t('parler.note')}</p>
  <div class="foot">
    <button class="skip" onclick={() => leave(() => onskip({ said }))}>{t('parler.nePeuxPas')}</button>
  </div>
</section>

<style>
  .parler { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 40px - env(safe-area-inset-top)); padding-bottom: env(safe-area-inset-bottom); }
  .head h1 { margin: 0; font-family: var(--font-title); font-size: 24px; font-weight: 700; }
  .s12 { font-size: 13px; } .s13 { font-size: 13px; } .s14 { font-size: 14px; margin: 0; }
  .line { display: flex; gap: 8px; align-items: flex-start; }
  .who img { image-rendering: pixelated; }
  .bubble { flex: 1; background: var(--surface-2); border-radius: 10px; padding: 10px 12px; display: flex; flex-direction: column; gap: 4px; }
  .bubble p { margin: 0; font-size: 18px; font-weight: 600; line-height: 1.4; }
  .fr { font-size: 13px; color: var(--text-2); }
  .stage { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; text-align: center; }
  .row { display: flex; gap: 8px; }
  .mic { width: 76px; height: 76px; border-radius: 50%; border: 0; background: var(--accent-btn); color: #fff; font-size: 28px; cursor: pointer; box-shadow: 0 0 0 8px color-mix(in srgb, var(--accent-btn) 28%, transparent); }
  .mic.on { animation: pulse 1s ease-in-out infinite; }
  @keyframes pulse { 50% { transform: scale(1.06); } }
  :global(html.reduce-motion) .mic.on { animation: none; }
  @media (prefers-reduced-motion: reduce) { .mic.on { animation: none; } }
  .wave { display: flex; align-items: center; gap: 2px; height: 52px; }
  .wave i { width: 4px; background: var(--ocre); border-radius: 2px; }
  .eval { display: grid; grid-template-columns: repeat(auto-fit, minmax(0, 1fr)); gap: 8px; }
  .eval button { min-height: 64px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; background: var(--surface); color: var(--text); border: 1px solid color-mix(in srgb, var(--text) 40%, transparent); border-radius: 14px; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
  .eval span { font-size: 22px; }
  .note { text-align: center; margin: 0; }
  .foot { display: flex; flex-direction: column; }
  .skip { display: block; width: 100%; min-height: 48px; margin-top: 4px; background: none; border: 0; padding: 8px 0 0; color: var(--text); font: inherit; font-size: 15px; font-weight: 600; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; cursor: pointer; }
</style>
