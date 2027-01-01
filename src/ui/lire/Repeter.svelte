<script lang="ts">
  import Cible from '../Cible.svelte'
  import { getTargetLang } from '../../engine/langs'
  import { t } from '../../i18n'
  import { allyFull } from '../../i18n/helpers'
  import SonIcone from '../SonIcone.svelte'
  // L8-L11 · Mode « Répéter » (shadowing, lot 19, v0.16.2) : phrase par phrase, écouter le modèle (voix de l'allié),
  // s'enregistrer (micro local, arrêt auto 15 s), comparer. Pas de note ni d'XP ; seul le dernier essai par phrase
  // est gardé, sur le téléphone, hors sauvegarde (choix de Léo, 2026-12-11).
  // Étoiles d'auto-évaluation retirées en v0.16.3 (Léo : pas pertinentes sans évaluation réelle).
  import { onDestroy } from 'svelte'
  import { deleteStoryRecordings, finishShadow, loadStoriesProgress, saveRecording, saveShadow, storyById, storyRecordings } from '../../db/histoires-data'
  import type { Recording } from '../../db/db'
  import { ALLIES } from '../../db/journey-data'
  import { frNb, modelBars, nbHyphen, peaks, shadowCount, shadowLines, type ShadowLine, type Story } from '../../engine/histoires'
  import Cigogne from '../Cigogne.svelte'
  import { go } from '../router.svelte'
  import { canSpeak, speakTarget, stopSpeech } from '../speech'
  import { allySprite } from '../voyage/assets'
  import { canRecord, micError, playBlob, startRecording, type MicError } from './recorder'

  let { id }: { id: string } = $props()
  // svelte-ignore state_referenced_locally
  const story: Story | undefined = storyById(id)
  const lines: ShadowLine[] = story ? shadowLines(story) : []
  const BARS = 30

  let phase = $state<'ecoute' | 'rec' | 'compare' | 'fin'>('ecoute')
  let i = $state(0)
  let slow = $state(true)
  let showFr = $state(false)
  let listens = $state(0)
  let said = $state<string[]>([])
  let recs = $state(new Map<string, Recording>())
  let mic = $state<MicError | null>(canRecord() ? null : 'absent')
  let live = $state<number[]>([])
  let elapsed = $state(0)
  let playing = $state<'model' | 'me' | 'both' | null>(null)
  let stopRec: (() => void) | null = null
  let stopPlay: (() => void) | null = null
  let run = 0

  let line = $derived(lines[i])
  let mine = $derived(line ? recs.get(line.ref) : undefined)

  loadStoriesProgress().then(async (all) => {
    if (!story) return
    const sh = all[story.id]?.shadow
    said = sh?.said ?? []
    i = Math.min(sh?.pos ?? 0, lines.length - 1)
    recs = new Map((await storyRecordings(story.id)).map((r) => [r.id, r]))
    if (recs.get(lines[i]?.ref)) phase = 'compare'
  })

  const speaker = (l: ShadowLine) => (!l.who ? t('repeter.narrateur') : l.name ?? allyFull(l.who))
  const isAlly = (l: ShadowLine) => !!l.who && l.who !== 'leo' && ALLIES.has(l.who as never)
  function voiceOf(l: ShadowLine) {
    const a = isAlly(l) ? ALLIES.get(l.who as never) : undefined
    return a?.voice ? { pitch: a.voice.pitch, rate: a.voice.rate, gender: a.voice.gender } : {}
  }

  // ————— Écoute du modèle —————
  async function speakModel(token: number) {
    const v = voiceOf(line)
    speakTarget(line.ro, { ...v, rate: (v.rate ?? 1) * (slow ? 0.8 : 1) })
    await new Promise((r) => setTimeout(r, 400))
    while (token === run && window.speechSynthesis?.speaking) await new Promise((r) => setTimeout(r, 120))
  }
  async function listen() {
    if (playing) { halt(); return }
    const t = ++run
    playing = 'model'
    listens++
    await speakModel(t)
    if (t === run) playing = null
  }
  function playMine() {
    if (playing) { halt(); return }
    if (!mine) return
    const t = ++run
    playing = 'me'
    stopPlay = playBlob(mine.audio, () => { if (t === run) playing = null })
  }
  async function playBoth() {
    if (playing) { halt(); return }
    if (!mine) return
    const t = ++run
    playing = 'both'
    await speakModel(t)
    if (t !== run) return
    await new Promise((r) => setTimeout(r, 350))
    if (t !== run) return
    stopPlay = playBlob(mine.audio, () => { if (t === run) playing = null })
  }
  function halt() {
    run++
    playing = null
    stopSpeech()
    stopPlay?.()
    stopPlay = null
  }

  // ————— Enregistrement —————
  let tick: ReturnType<typeof setInterval> | undefined
  async function record() {
    if (!story || phase === 'rec') return
    halt()
    try {
      live = []
      const r = await startRecording((v) => { live = [...live.slice(-39), v] })
      stopRec = r.stop
      phase = 'rec'
      const t0 = Date.now()
      elapsed = 0
      tick = setInterval(() => (elapsed = Math.floor((Date.now() - t0) / 1000)), 250)
      const take = await r.result
      clearInterval(tick)
      stopRec = null
      if (take.ms < 400 || !take.blob.size) { phase = mine ? 'compare' : 'ecoute'; return }
      const rec = await saveRecording(line.ref, take.blob, { peaks: peaks(take.levels, BARS), ms: take.ms })
      recs = new Map(recs).set(line.ref, rec)
      markSaid()
      phase = 'compare'
    } catch (e) {
      mic = micError(e)
      phase = 'ecoute'
    }
  }
  function stopRecording() {
    stopRec?.()
  }
  function markSaid() {
    if (!story) return
    if (!said.includes(line.ref)) said = [...said, line.ref]
    saveShadow(story.id, i, line.ref)
  }

  // ————— Navigation —————
  async function goTo(k: number) {
    if (!story) return
    halt()
    if (k >= lines.length) {
      await finishShadow(story.id)
      phase = 'fin'
      window.scrollTo(0, 0)
      return
    }
    i = Math.max(0, k)
    listens = 0
    showFr = false
    phase = recs.get(lines[i].ref) ? 'compare' : 'ecoute'
    saveShadow(story.id, i)
  }
  function saidWithoutMic() {
    markSaid()
    goTo(i + 1)
  }
  function restart() {
    goTo(0)
  }
  async function wipe() {
    if (!story) return
    halt()
    await deleteStoryRecordings(story.id)
    recs = new Map()
  }
  onDestroy(() => {
    halt()
    stopRec?.()
    clearInterval(tick)
  })

  let count = $derived(shadowCount(lines, said))
  const mmss = (s: number) => `0:${String(s).padStart(2, '0')}`
</script>

{#snippet wave(values: number[], cls: string, upto = -1)}
  <span class={`wave ${cls}`} aria-hidden="true">
    {#each values as v, k}<span class:off={upto >= 0 && k >= upto} style={`height: ${Math.max(3, Math.round(v * 100))}%`}></span>{/each}
  </span>
{/snippet}

{#snippet top()}
  <header class="top">
    <a href="#/lire/histoires" class="round" aria-label={t('lecteur.retourHistoires')}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
    </a>
    <div class="titles">
      <h1 lang={getTargetLang()}><Cible text={story?.title ?? ''} part="texte" /></h1>
      <span class="muted s12">{t('repeter.sousTitre', { n: i + 1, total: lines.length })}</span>
    </div>
  </header>
  <div class="progress" aria-hidden="true"><span style={`width: ${Math.round((100 * (i + 1)) / lines.length)}%`}></span></div>
{/snippet}

{#snippet card()}
  <div class="phrase">
    <div class="spk">
      {#if isAlly(line)}
        <img src={allySprite(line.who as never, playing === 'model' || playing === 'both' ? 'parle' : 'content')} alt="" width="40" height="43" />
      {:else}
        <span class="init" class:leo={line.who === 'leo'} aria-hidden="true">{speaker(line).slice(0, 1)}</span>
      {/if}
      <span class="col"><b class="s14">{speaker(line)}</b><span class="muted s12">{isAlly(line) ? t('repeter.voixDe', { nom: speaker(line).split(' ').pop() ?? '' }) : t('repeter.voixSynthese')}</span></span>
    </div>
    <p lang={getTargetLang()} class="ro"><Cible text={line.ro} cadre={nbHyphen} /></p>
    {#if showFr}
      <span class="fr">{#if line.fr}{frNb(line.fr)}{:else}<b class="frp">{t('repeter.toutParagraphe')}</b> {frNb(story?.blocks[line.block].fr ?? '')}{/if}</span>
    {/if}
  </div>
{/snippet}

{#if !story}
  <section class="card"><p>{t('lecteur.inexistante')}</p><a href="#/lire/histoires">{t('lecteur.retourHistoires')}</a></section>
{:else if phase === 'fin'}
  <section class="fin">
    <div class="b-head">
      <Cigogne humeur="contente" taille={72} />
      <div class="col">
        <span class="label">{t('repeter.terminee')}</span>
        <span class="b-t" lang={getTargetLang()}><Cible text={story.title} part="texte" /></span>
        <span class="muted s14">{t('repeter.repetees', { n: count.said, total: count.total })}</span>
      </div>
    </div>
    <div class="frise" aria-hidden="true"></div>
    <div class="list">
      <span class="label">{t('repeter.derniersEssais')}</span>
      {#each lines as l, k (l.ref)}
        {@const r = recs.get(l.ref)}
        <div class="lrow">
          <span lang={getTargetLang()} class="lro"><Cible text={l.ro} cadre={nbHyphen} /></span>
          {#if r}
            <button class="mini" aria-label={t('repeter.reecouterVoixAria', { n: k + 1 })} onclick={() => { halt(); const t = ++run; playing = 'me'; stopPlay = playBlob(r.audio, () => { if (t === run) playing = null }) }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--juste)" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>
            </button>
          {:else}
            <span class="muted s11 w40">{said.includes(l.ref) ? t('repeter.dite') : t('repeter.passee')}</span>
          {/if}
        </div>
      {/each}
      <span class="muted s12 note">{t('repeter.noteGarde')}</span>
      {#if recs.size}<button class="link left" onclick={wipe}>{t('repeter.effacer')}</button>{/if}
    </div>
    <span class="grow"></span>
    <button class="btn block big" onclick={() => go('lire', 'histoires')}>{t('lecteur.retourHistoires')}</button>
    <button class="link" onclick={restart}>{t('repeter.recommencer')}</button>
  </section>
{:else}
  <section class="rep">
    {@render top()}
    {@render card()}

    {#if phase === 'rec'}
      <div class="recz">
        <span class="live" role="status"><span class="dot" aria-hidden="true"></span>{t('repeter.enregistrement', { duree: mmss(elapsed) })}</span>
        {@render wave([...Array(Math.max(0, 40 - live.length)).fill(0.04), ...live], 'red big')}
        <div class="pulse">
          <span class="ring r1" aria-hidden="true"></span><span class="ring r2" aria-hidden="true"></span>
          <button class="stop" aria-label={t('repeter.arreterAria')} onclick={stopRecording}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>
          </button>
        </div>
        <span class="muted s13 c">{t('repeter.diteCarre')}<br />{t('repeter.arretAuto')}</span>
      </div>
    {:else}
      <div class="chips">
        <button class="chip" aria-pressed={!slow} onclick={() => (slow = false)}>1×</button>
        <button class="chip" aria-pressed={slow} onclick={() => (slow = true)}>0,8×</button>
        <span class="grow"></span>
        <button class="chip" aria-pressed={showFr} onclick={() => (showFr = !showFr)} aria-label={t('repeter.afficherFr')}>FR</button>
      </div>

      {#if phase === 'ecoute'}
        <div class="step">
          <span class="label">{t('repeter.etape1')}</span>
          {#if canSpeak()}
            <button class="listen" aria-label={playing ? t('repeter.arreter') : t('repeter.ecouterPhrase')} onclick={listen}>
              {#if playing}
                <svg width="28" height="28" viewBox="0 0 24 24" fill="var(--ocre)" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>
              {:else}
                <span style="color:var(--ocre);display:inline-flex"><SonIcone size={30} /></span>
              {/if}
            </button>
            <span class="muted s13">{listens ? t('repeter.ecoutee', { n: listens }) : t('repeter.ecouteUneFois')}</span>
          {:else}
            <span class="muted s13">{t('repeter.pasSynthese')}</span>
          {/if}
        </div>
        <span class="grow"></span>
        <div class="foot">
          <span class="label c">{t('repeter.etape2')}</span>
          {#if mic}
            <p class="warn s13" role="status">
              {mic === 'refuse' ? t('repeter.micRefuse') : mic === 'absent' ? t('repeter.micAbsent') : t('repeter.micPasDemarre')}
              {t('repeter.sansEnregistrer')}
            </p>
            <button class="btn block big" onclick={saidWithoutMic}>{t('repeter.jeLAiDite')}</button>
            {#if mic !== 'absent'}<button class="link" onclick={() => { mic = null; record() }}>{t('repeter.reessayerMicro')}</button>{/if}
          {:else}
            <button class="btn block big mic" onclick={record}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>
              {t('repeter.enregistrer')}
            </button>
          {/if}
          <div class="nav">
            <button class="link" disabled={i === 0} onclick={() => goTo(i - 1)}>{t('repeter.precedente')}</button>
            <button class="link" onclick={() => goTo(i + 1)}>{i < lines.length - 1 ? t('repeter.passer') : t('repeter.terminer')}</button>
          </div>
        </div>
      {:else if mine}
        <div class="cmp">
          <span class="label">{t('repeter.etape3')}</span>
          <div class="track" class:on={playing === 'model'}>
            <button class="tp model" aria-label={t('repeter.ecouterModeleAria')} onclick={listen}>
              {#if playing === 'model'}<svg width="18" height="18" viewBox="0 0 24 24" fill="#17120F" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>{:else}<span style="color:#17120F;display:inline-flex"><SonIcone size={20} /></span>{/if}
            </button>
            <span class="col"><span class="s14"><b>{t('repeter.modele')}</b> <span class="muted">{t('repeter.modeleDetail', { nom: speaker(line).split(' ').pop() ?? '', vitesse: slow ? '0,8×' : '1×' })}</span></span>{@render wave(modelBars(line.ro, BARS), 'ocre')}</span>
          </div>
          <div class="track me" class:on={playing === 'me'}>
            <button class="tp mine" aria-label={t('repeter.ecouterVoixAria')} onclick={playMine}>
              {#if playing === 'me'}<svg width="18" height="18" viewBox="0 0 24 24" fill="#17120F" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>{:else}<svg width="18" height="18" viewBox="0 0 24 24" fill="#17120F" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>{/if}
            </button>
            <span class="col"><span class="s14"><b>{t('repeter.toi')}</b> <span class="muted">{t('repeter.toiDetail', { n: mine.tries ?? 1, duree: mmss(Math.round((mine.ms ?? 0) / 1000)) })}</span></span>{@render wave(mine.peaks ?? Array(BARS).fill(0.3), 'vert')}</span>
          </div>
          <button class="both" onclick={playBoth}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--text)" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>
            {playing === 'both' ? t('repeter.arreter') : t('repeter.modelePuisToi')}
          </button>
          <span class="muted s13">{t('repeter.conseil')}</span>
        </div>
        <span class="grow"></span>
        <div class="row2">
          <button class="btn secondary again" onclick={record}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>
            {t('repeter.reessayer')}
          </button>
          <button class="btn big nextb" onclick={() => goTo(i + 1)}>{i < lines.length - 1 ? t('repeter.phraseSuivante') : t('repeter.terminerCourt')}</button>
        </div>
        <button class="link" disabled={i === 0} onclick={() => goTo(i - 1)}>{t('repeter.phrasePrecedente')}</button>
      {/if}
    {/if}
  </section>
{/if}

<style>
  .s11 { font-size: 11px; } .s12 { font-size: 12.5px; } .s13 { font-size: 13px; } .s14 { font-size: 14px; }
  .grow { flex: 1; }
  .c { text-align: center; }
  .col { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .label { font-size: 13px; font-weight: 700; color: var(--text-2); }
  .round { width: 44px; height: 44px; flex: none; display: grid; place-items: center; border-radius: 999px; background: var(--surface); border: 0; color: var(--text); text-decoration: none; }
  .top { display: flex; align-items: center; gap: 10px; }
  .titles { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .titles h1 { margin: 0; font-size: 20px; line-height: 1.2; }
  .progress { height: 5px; background: var(--surface); border-radius: 99px; overflow: hidden; margin-top: 8px; }
  .progress span { display: block; height: 100%; background: var(--ocre); border-radius: 99px; transition: width .3s; }

  .rep, .fin { display: flex; flex-direction: column; gap: 14px; min-height: calc(100dvh - 40px - env(safe-area-inset-top)); padding-bottom: calc(12px + env(safe-area-inset-bottom)); }
  .phrase { margin-top: 8px; background: var(--surface); border: 0; border-radius: 18px; padding: 16px 18px 18px; display: flex; flex-direction: column; gap: 12px; }
  .spk { display: flex; align-items: center; gap: 10px; }
  .spk img { image-rendering: pixelated; flex: none; }
  .init { width: 40px; height: 40px; flex: none; border-radius: 99px; background: var(--surface-2); border: 0; display: grid; place-items: center; font-weight: 700; }
  .init.leo { background: var(--accent-btn); border-color: var(--accent-btn); color: #fff; }
  .ro { margin: 0; font-family: 'Literata', Georgia, serif; font-size: 22px; line-height: 1.6; color: var(--text); }
  .frp { font-weight: 600; color: var(--text-2); }
  .fr { font-size: 14px; line-height: 1.45; color: var(--text-2); }

  .chips { display: flex; gap: 8px; align-items: center; }
  .chip { min-height: 36px; min-width: 44px; font-size: 13px; font-weight: 700; color: var(--text-2); background: none; border: 0; border-radius: 99px; padding: 0 12px; cursor: pointer; }
  .chip[aria-pressed='true'] { color: var(--text); background: var(--sel-bg); }

  .step { display: flex; flex-direction: column; align-items: center; gap: 8px; padding-top: 14px; }
  .listen { width: 72px; height: 72px; border-radius: 99px; background: var(--surface-2); border: 0; display: grid; place-items: center; cursor: pointer; }
  .foot { display: flex; flex-direction: column; gap: 10px; }
  .big { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; }
  .mic { display: flex; align-items: center; justify-content: center; gap: 10px; }
  .nav { display: flex; justify-content: space-between; }
  .link { background: none; border: 0; color: var(--text-2); font-size: 14px; padding: 10px 4px; text-decoration: underline; cursor: pointer; }
  .link:disabled { opacity: .4; cursor: default; }
  .link.left { align-self: flex-start; }
  .warn { margin: 0; background: var(--surface); border: 0; border-radius: 10px; padding: 10px 12px; color: var(--text-2); }

  .recz { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; }
  .live { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 700; color: var(--accent); }
  .dot { width: 10px; height: 10px; border-radius: 99px; background: var(--accent); }
  .pulse { position: relative; width: 112px; height: 112px; display: grid; place-items: center; }
  .ring { position: absolute; border-radius: 99px; background: var(--accent-btn); }
  .r1 { inset: 0; opacity: .18; animation: pulse 1.4s ease-in-out infinite; }
  .r2 { inset: 12px; opacity: .28; }
  @keyframes pulse { 50% { transform: scale(1.08); opacity: .1; } }
  :global(.reduce-motion) .r1 { animation: none; }
  @media (prefers-reduced-motion: reduce) { .r1 { animation: none; } }
  .stop { position: relative; width: 76px; height: 76px; border-radius: 99px; background: var(--accent-btn); border: 0; display: grid; place-items: center; cursor: pointer; }

  .wave { flex: none; width: 100%; height: 26px; display: flex; align-items: center; gap: 2.5px; }
  .wave.big { height: 46px; }
  .wave span { flex: 1; max-width: 4px; min-height: 3px; border-radius: 2px; }
  .wave.ocre span { background: var(--ocre); }
  .wave.vert span { background: var(--juste); }
  .wave.red span { background: var(--accent); }
  .wave span.off { background: var(--line); }

  .cmp { display: flex; flex-direction: column; gap: 10px; }
  .track { display: flex; align-items: center; gap: 12px; background: var(--surface); border: 0; border-radius: 18px; padding: 12px; }
  .track.on { background: var(--sel-bg); }
  .track.me.on { background: var(--juste-bg); }
  .tp { width: 48px; height: 48px; flex: none; border-radius: 99px; border: 0; display: grid; place-items: center; cursor: pointer; }
  .tp.model { background: var(--ocre); }
  .tp.mine { background: var(--juste); }
  .both { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; background: none; border: 0; border-radius: 10px; color: var(--text); font-size: 15px; font-weight: 600; cursor: pointer; }
  .row2 { display: flex; gap: 10px; }
  .again { flex: 1; min-height: 60px; display: flex; align-items: center; justify-content: center; gap: 8px; font-weight: 700; font-size: 16px; }
  .nextb { flex: 1.4; }

  .b-head { display: flex; gap: 14px; align-items: center; padding-top: 10px; }
  .b-t { font-family: var(--font-title); font-size: 22px; font-weight: 700; }
  .list { display: flex; flex-direction: column; }
  .lrow { display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--line); }
  .lro { flex: 1; font-size: 14.5px; line-height: 1.4; }
  .mini { width: 40px; height: 40px; flex: none; border-radius: 99px; background: var(--surface-2); border: 0; display: grid; place-items: center; cursor: pointer; }
  .w40 { width: 40px; flex: none; text-align: center; }
  .note { padding-top: 8px; }
</style>
