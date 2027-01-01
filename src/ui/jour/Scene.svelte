<script lang="ts">
  import Cible from '../Cible.svelte'
  import { getTargetLang, getUiLang } from '../../engine/langs'
  import { t } from '../../i18n'
  import { allyShort } from '../../i18n/helpers'
  import { tx } from '../../engine/langs'
  import { frNb } from '../../engine/histoires'
  // S1 · Scène des alliés (maquette validée) : 4 à 6 répliques, mots du jour surlignés,
  // toucher un mot = sa traduction, écoute réplique par réplique ou en entier, français à la demande.
  import { onDestroy } from 'svelte'
  import type { CardItem } from '../../engine/packs'
  import { lineSegments, plainLine, shortFr, type Scene } from '../../engine/jour'
  import { rubyParts } from '../../engine/ruby-lookup'
  import { allySprite, speakAlly } from '../voyage/assets'
  import { canSpeak, stopSpeech } from '../speech'
  import Stepper from './Stepper.svelte'


  let { scene, fresh, items, onnext, onquit }: {
    scene: Scene
    fresh: string[]
    items: Map<string, CardItem>
    onnext: () => void
    onquit: () => void
  } = $props()

  let first = $derived(scene.lines[0]?.who)

  let tip = $state<{ line: number; ref: string } | null>(null)
  let showFr = $state(false)
  let speaking = $state<number | null>(null)
  let playingAll = $state(false)
  let run = 0

  function say(i: number) {
    tip = null
    speaking = i
    speakAlly(scene.lines[i].who, plainLine(scene.lines[i].ro))
    waitEnd(run).then(() => { if (speaking === i && !playingAll) speaking = null })
  }

  /** Attend la fin de la voix (la synthèse ne prévient pas de façon fiable sur Android). */
  async function waitEnd(mine: number) {
    await new Promise((r) => setTimeout(r, 400))
    while (mine === run && window.speechSynthesis?.speaking) await new Promise((r) => setTimeout(r, 150))
  }

  async function playAll() {
    if (playingAll) { stop(); return }
    const mine = ++run
    playingAll = true
    for (let i = 0; i < scene.lines.length && mine === run; i++) {
      speaking = i
      speakAlly(scene.lines[i].who, plainLine(scene.lines[i].ro))
      await waitEnd(mine)
      if (mine === run) await new Promise((r) => setTimeout(r, 250))
    }
    if (mine === run) { playingAll = false; speaking = null }
  }
  function stop() {
    run++
    playingAll = false
    speaking = null
    stopSpeech()
  }
  onDestroy(stop)

  function next() {
    stop()
    onnext()
  }
</script>

<section class="scene gf">
  <Stepper phase={1} onquit={() => { stop(); onquit() }} />

  <div class="head">
    <h1 lang={getTargetLang()}><Cible text={scene.title} ruby={scene.titleRuby} inline /></h1>
    <span class="muted s13">{tx(scene.where)}</span>
  </div>

  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="lines" onclick={(e) => { if (!(e.target as HTMLElement).closest('.w')) tip = null }}>
    {#each scene.lines as line, i}
      {@const right = line.who !== first}
      {@const segs = lineSegments(line)}
      {@const rubies = rubyParts(plainLine(line.ro), segs.map((x) => x.t))}
      <div class="line" class:right>
        <div class="who">
          <img src={allySprite(line.who, speaking === i ? 'parle' : line.mood ?? 'content')} alt="" width="40" height="43" />
          <span>{allyShort(line.who)}</span>
        </div>
        <div class="bubble" class:on={speaking === i}>
          <p lang={getTargetLang()}>
            {#each segs as seg, k}
              {#if seg.ref}
                {@const it = items.get(seg.ref)}
                <button class="w" class:new={fresh.includes(seg.ref)} aria-expanded={tip?.line === i && tip.ref === seg.ref}
                  onclick={() => (tip = tip?.line === i && tip.ref === seg.ref ? null : { line: i, ref: seg.ref! })}><Cible text={seg.t} ruby={rubies[k]} part="texte" inline /></button>{#if tip?.line === i && tip.ref === seg.ref && it}
                  <span class="tip" role="status">
                    <b lang={getTargetLang()}><Cible text={it.text} inline /></b>
                    <span>{it.fr}</span>
                    <span class="tip-n">{fresh.includes(seg.ref) ? t('scene.motDuJour') : t('scene.dejaVu')}</span>
                  </span>
                {/if}
              {:else}<Cible text={seg.t} ruby={rubies[k]} part="texte" inline />{/if}
            {/each}<Cible text={plainLine(line.ro)} part="romaji" />
          </p>
          {#if showFr}<span class="fr">{frNb(line.fr)}</span>{/if}
          {#if canSpeak()}
            <button class="say" aria-label={t('scene.ecouterReplique')} onclick={() => say(i)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>
            </button>
          {/if}
        </div>
      </div>
    {/each}
  </div>

  <div class="spacer"></div>

  <div class="words">
    <span class="label">{t('scene.motsDuJour', { n: fresh.length })}</span>
    <div class="chips">
      {#each scene.words.filter((w) => fresh.includes(w)) as w}
        {@const it = items.get(w)}
        {#if it}<span class="chip" lang={getTargetLang()} title={shortFr(it.fr)}><Cible text={it.text} part="texte" inline /></span>{/if}
      {/each}
    </div>
  </div>
  <div class="foot">
  <div class="row">
    {#if canSpeak()}
      <button class="btn rond" class:on={playingAll} aria-label={playingAll ? t('scene.arreter') : t('scene.toutEcouter')} onclick={playAll}>
        {#if playingAll}<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>
        {:else}<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>{/if}
      </button>
    {/if}
    <button class="btn rond" class:on={showFr} aria-pressed={showFr} aria-label={showFr ? t('scene.cacherFr') : t('scene.voirFr')} onclick={() => (showFr = !showFr)}>{getUiLang().toUpperCase()}</button>
    <button class="btn block big-btn" onclick={next}>{t('scene.sEntrainer')}</button>
  </div>
  </div>
</section>

<style>
  .scene { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 40px - env(safe-area-inset-top)); padding-bottom: env(safe-area-inset-bottom); }
  .head { display: flex; flex-direction: column; gap: 2px; }
  .head h1 { margin: 0; font-family: var(--font-title); font-size: 24px; font-weight: 700; }
  .s13 { font-size: 13px; }
  .lines { display: flex; flex-direction: column; gap: 10px; }
  .line { display: flex; gap: 8px; align-items: flex-start; }
  .line.right { flex-direction: row-reverse; }
  .who { flex: none; width: 52px; display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 12px; color: var(--text-2); text-align: center; }
  .who img { image-rendering: pixelated; }
  .bubble { position: relative; flex: 1; min-width: 0; background: var(--surface-2); border: 0; border-radius: 10px; padding: 9px 40px 9px 11px; display: flex; flex-direction: column; gap: 4px; }
  .line.right .bubble { background: var(--surface); }
  .bubble.on { background: var(--sel-bg); }
  .bubble p { margin: 0; font-size: 16px; line-height: 1.45; }
  .fr { font-size: 13px; color: var(--text-2); }
  .say { position: absolute; top: 7px; right: 7px; width: 30px; height: 30px; border-radius: 999px; background: var(--bg); border: 0; display: grid; place-items: center; cursor: pointer; }
  .w { font: inherit; color: var(--ocre); font-weight: 700; background: none; border: 0; padding: 0; border-bottom: 2px dotted var(--ocre); cursor: pointer; }
  .w:not(.new) { color: var(--text); border-bottom-color: var(--text-2); font-weight: 600; }
  .tip { display: flex; flex-direction: column; gap: 2px; margin: 6px 0 2px; background: var(--text); color: var(--bg); border-radius: 10px; padding: 9px 11px; font-size: 14px; line-height: 1.35; }
  .tip b { font-size: 15px; }
  .tip-n { font-size: 12.5px; opacity: .7; }
  .spacer { flex: 1; }
  .label { font-size: 13px; font-weight: 700; color: var(--text-2); }
  .words { display: flex; flex-direction: column; gap: 6px; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .chip { font-size: 13px; font-weight: 600; padding: 5px 10px; border-radius: 999px; background: var(--surface); border: 0; }
  .row { display: flex; gap: 8px; }
  /* Pied collant : « On s’entraîne » reste à l'écran, même sur les petits écrans. */
  .foot { position: sticky; bottom: 0; margin: auto -16px calc(-1 * var(--focus-pb, 16px)); padding: 10px 16px var(--focus-pb, 16px); display: flex; flex-direction: column; gap: 10px; background: linear-gradient(to bottom, transparent, var(--bg) 14px); z-index: 4; }
  .row .btn { min-height: 52px; }
  .big-btn { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; }
</style>
