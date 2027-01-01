<script lang="ts">
  import Cible from '../Cible.svelte'
  import { getTargetLang } from '../../engine/langs'
  // Temps 2a de la session du jour (Barza v3, maquette validée) : la scène écoutée SANS texte, puis « Afficher le texte »
  // mène à la lecture (Scene.svelte). « Je ne peux pas écouter » passe directement à la lecture et le signale (onskip).
  import { onDestroy, onMount } from 'svelte'
  import { t } from '../../i18n'
  import { tx } from '../../engine/langs'
  import { plainLine, type Scene } from '../../engine/jour'
  import { allySprite, speakAlly } from '../voyage/assets'
  import { canSpeak, stopSpeech } from '../speech'
  import Stepper from './Stepper.svelte'

  let { scene, silent = false, onnext, onskip, onquit }: { scene: Scene; silent?: boolean; onnext: () => void; onskip: () => void; onquit: () => void } = $props()

  let current = $state<number | null>(null)
  let playing = $state(false)
  let run = 0

  async function waitEnd(mine: number) {
    await new Promise((r) => setTimeout(r, 400))
    while (mine === run && window.speechSynthesis?.speaking) await new Promise((r) => setTimeout(r, 150))
  }

  async function play() {
    const mine = ++run
    playing = true
    for (let i = 0; i < scene.lines.length && mine === run; i++) {
      current = i
      speakAlly(scene.lines[i].who, plainLine(scene.lines[i].ro))
      await waitEnd(mine)
      if (mine === run) await new Promise((r) => setTimeout(r, 250))
    }
    if (mine === run) { playing = false; current = null }
  }
  function leave(f: () => void) {
    run++
    stopSpeech()
    f()
  }

  onMount(() => {
    // Sans voix sur l'appareil ou en mode silencieux, il n'y a rien à écouter : on passe à la lecture.
    if (silent || !canSpeak()) { onskip(); return }
    const id = setTimeout(play, 350)
    return () => clearTimeout(id)
  })
  onDestroy(() => { run++; stopSpeech() })
</script>

<section class="ecoute gf">
  <Stepper phase={1} onquit={() => leave(onquit)} />
  <div class="head">
    <h1 lang={getTargetLang()}><Cible text={scene.title} /></h1>
    <span class="muted s13">{t('ecouterScene.indice', { lieu: tx(scene.where) })}</span>
  </div>

  <div class="stage">
    <div class="cast">
      {#each [...new Set(scene.lines.map((l) => l.who))] as who}
        <img class:on={current !== null && scene.lines[current].who === who} src={allySprite(who, current !== null && scene.lines[current].who === who ? 'parle' : 'content')} alt="" width="80" height="86" />
      {/each}
    </div>
    <p class="muted s14" aria-live="polite">{playing ? t('ecouterScene.enCours') : t('ecouterScene.consigne')}</p>
    {#if !playing}<button class="btn secondary" onclick={play}>{t('ecouterScene.reecouter')}</button>{/if}
  </div>

  <div class="foot">
    <button class="btn block big-btn" onclick={() => leave(onnext)}>{t('ecouterScene.afficher')}</button>
    <button class="skip" onclick={() => leave(onskip)}>{t('ecouterScene.nePeuxPas')}</button>
  </div>
</section>

<style>
  .ecoute { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 40px - env(safe-area-inset-top)); padding-bottom: env(safe-area-inset-bottom); }
  .head { display: flex; flex-direction: column; gap: 2px; }
  .head h1 { margin: 0; font-family: var(--font-title); font-size: 24px; font-weight: 700; }
  .s13 { font-size: 13px; }
  .s14 { font-size: 14px; margin: 0; }
  .stage { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; background: var(--surface-2); border-radius: 20px; padding: 24px 16px; }
  .cast { display: flex; gap: 14px; justify-content: center; }
  .cast img { image-rendering: pixelated; opacity: .75; transition: transform .2s, opacity .2s; }
  .cast img.on { opacity: 1; transform: translateY(-6px) scale(1.06); }
  :global(html.reduce-motion) .cast img { transition: none; }
  .foot { display: flex; flex-direction: column; gap: 10px; }
  .foot .btn { min-height: 52px; }
  .skip { display: block; width: 100%; min-height: 48px; margin-top: 4px; background: none; border: 0; padding: 8px 0 0; color: var(--text); font: inherit; font-size: 15px; font-weight: 600; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; cursor: pointer; }
  .big-btn { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; }
</style>
