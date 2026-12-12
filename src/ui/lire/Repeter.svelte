<script lang="ts">
  // L8-L11 · Mode « Répéter » (shadowing, lot 19, v0.16.2) : phrase par phrase, écouter le modèle (voix de l'allié),
  // s'enregistrer (micro local, arrêt auto 15 s), comparer. Pas de note ni d'XP ; seul le dernier essai par phrase
  // est gardé, sur le téléphone, hors sauvegarde (choix de Léo, 2026-12-11). Étoiles : mon avis sur l'essai, à titre
  // indicatif, jamais compté dans la progression (demande de Léo, 2026-12-11).
  import { onDestroy } from 'svelte'
  import { deleteStoryRecordings, finishShadow, loadStoriesProgress, rateRecording, saveRecording, saveShadow, storyById, storyRecordings } from '../../db/histoires-data'
  import type { Recording } from '../../db/db'
  import { ALLIES } from '../../db/journey-data'
  import { frNb, modelBars, nbHyphen, peaks, shadowCount, shadowLines, STAR_LABELS, type ShadowLine, type Story } from '../../engine/histoires'
  import Cigogne from '../Cigogne.svelte'
  import { go } from '../router.svelte'
  import { canSpeak, speakRo, stopSpeech } from '../speech'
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

  const SHORT: Record<string, string> = { andrei: 'Vărul Andrei', bunica: 'Bunica Ileana', cumatra: 'Cumătra Tania', nicu: 'Nea Nicu', lilia: 'Doamna Lilia', nanas: 'Nașul Vasile', leo: 'Léo' }
  const speaker = (l: ShadowLine) => (!l.who ? 'Narrateur' : l.name ?? SHORT[l.who] ?? l.who)
  const isAlly = (l: ShadowLine) => !!l.who && l.who !== 'leo' && ALLIES.has(l.who as never)
  function voiceOf(l: ShadowLine) {
    const a = isAlly(l) ? ALLIES.get(l.who as never) : undefined
    return a?.voice ? { pitch: a.voice.pitch, rate: a.voice.rate, gender: a.voice.gender } : {}
  }

  // ————— Écoute du modèle —————
  async function speakModel(token: number) {
    const v = voiceOf(line)
    speakRo(line.ro, { ...v, rate: (v.rate ?? 1) * (slow ? 0.8 : 1) })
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

  async function rate(n: number) {
    if (!mine) return
    const v = await rateRecording(line.ref, n)
    recs = new Map(recs).set(line.ref, { ...mine, stars: v })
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
    <a href="#/lire/histoires" class="round" aria-label="Retour aux histoires">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
    </a>
    <div class="titles">
      <h1 lang="ro">{story?.title}</h1>
      <span class="muted s12">Répéter à voix haute · phrase {i + 1} sur {lines.length}</span>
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
      <span class="col"><b class="s14">{speaker(line)}</b><span class="muted s12">{isAlly(line) ? `Voix de ${speaker(line).split(' ').pop()}` : 'Voix de synthèse'} · roumain standard</span></span>
    </div>
    <p lang="ro" class="ro">{nbHyphen(line.ro)}</p>
    {#if showFr}
      <span class="fr">{#if line.fr}{frNb(line.fr)}{:else}<b class="frp">Tout le paragraphe :</b> {frNb(story?.blocks[line.block].fr ?? '')}{/if}</span>
    {/if}
  </div>
{/snippet}

{#if !story}
  <section class="card"><p>Cette histoire n’existe pas.</p><a href="#/lire/histoires">Retour aux histoires</a></section>
{:else if phase === 'fin'}
  <section class="fin">
    <div class="b-head">
      <Cigogne humeur="contente" taille={72} />
      <div class="col">
        <span class="label">Histoire répétée</span>
        <span class="b-t" lang="ro">{story.title}</span>
        <span class="muted s14">{count.said} phrase{count.said > 1 ? 's' : ''} répétée{count.said > 1 ? 's' : ''} sur {count.total}</span>
      </div>
    </div>
    <div class="frise" aria-hidden="true"></div>
    <div class="list">
      <span class="label">Tes derniers essais</span>
      {#each lines as l, k (l.ref)}
        {@const r = recs.get(l.ref)}
        <div class="lrow">
          <span lang="ro" class="lro">{nbHyphen(l.ro)}</span>
          {#if r?.stars}<span class="mstars" aria-label={`${r.stars} étoiles sur 5`}>★ {r.stars}</span>{/if}
          {#if r}
            <button class="mini" aria-label={`Réécouter ma voix : phrase ${k + 1}`} onclick={() => { halt(); const t = ++run; playing = 'me'; stopPlay = playBlob(r.audio, () => { if (t === run) playing = null }) }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--juste)" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>
            </button>
          {:else}
            <span class="muted s11 w40">{said.includes(l.ref) ? 'dite' : 'passée'}</span>
          {/if}
        </div>
      {/each}
      <span class="muted s12 note">Seul ton dernier essai par phrase est gardé, sur ce téléphone. Il n’est pas dans la sauvegarde exportée.</span>
      {#if recs.size}<button class="link left" onclick={wipe}>Effacer mes enregistrements de cette histoire</button>{/if}
    </div>
    <span class="grow"></span>
    <button class="btn block big" onclick={() => go('lire', 'histoires')}>Retour aux histoires</button>
    <button class="link" onclick={restart}>Recommencer depuis le début</button>
  </section>
{:else}
  <section class="rep">
    {@render top()}
    {@render card()}

    {#if phase === 'rec'}
      <div class="recz">
        <span class="live" role="status"><span class="dot" aria-hidden="true"></span>Enregistrement · {mmss(elapsed)}</span>
        {@render wave([...Array(Math.max(0, 40 - live.length)).fill(0.04), ...live], 'red big')}
        <div class="pulse">
          <span class="ring r1" aria-hidden="true"></span><span class="ring r2" aria-hidden="true"></span>
          <button class="stop" aria-label="Arrêter l’enregistrement" onclick={stopRecording}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>
          </button>
        </div>
        <span class="muted s13 c">Dis la phrase à voix haute, puis touche le carré.<br />Arrêt automatique après 15 secondes.</span>
      </div>
    {:else}
      <div class="chips">
        <button class="chip" aria-pressed={!slow} onclick={() => (slow = false)}>1×</button>
        <button class="chip" aria-pressed={slow} onclick={() => (slow = true)}>0,8×</button>
        <span class="grow"></span>
        <button class="chip" aria-pressed={showFr} onclick={() => (showFr = !showFr)} aria-label="Afficher le français">FR</button>
      </div>

      {#if phase === 'ecoute'}
        <div class="step">
          <span class="label">1 · Écoute</span>
          {#if canSpeak()}
            <button class="listen" aria-label={playing ? 'Arrêter' : 'Écouter la phrase'} onclick={listen}>
              {#if playing}
                <svg width="28" height="28" viewBox="0 0 24 24" fill="var(--ocre)" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>
              {:else}
                <svg width="30" height="30" viewBox="0 0 24 24" fill="var(--ocre)" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>
              {/if}
            </button>
            <span class="muted s13">{listens ? `Écoutée ${listens} fois` : 'Écoute-la une ou deux fois'}</span>
          {:else}
            <span class="muted s13">Pas de synthèse vocale sur cet appareil.</span>
          {/if}
        </div>
        <span class="grow"></span>
        <div class="foot">
          <span class="label c">2 · Répète</span>
          {#if mic}
            <p class="warn s13" role="status">
              {mic === 'refuse' ? 'Micro refusé : tu peux l’autoriser dans les réglages du site (cadenas de Chrome).' : mic === 'absent' ? 'Pas de micro disponible ici.' : 'Le micro n’a pas démarré.'}
              Tu peux répéter à voix haute sans t’enregistrer.
            </p>
            <button class="btn block big" onclick={saidWithoutMic}>Je l’ai dite · phrase suivante</button>
            {#if mic !== 'absent'}<button class="link" onclick={() => { mic = null; record() }}>Réessayer le micro</button>{/if}
          {:else}
            <button class="btn block big mic" onclick={record}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>
              Enregistrer ma voix
            </button>
          {/if}
          <div class="nav">
            <button class="link" disabled={i === 0} onclick={() => goTo(i - 1)}>‹ Précédente</button>
            <button class="link" onclick={() => goTo(i + 1)}>{i < lines.length - 1 ? 'Passer ›' : 'Terminer ›'}</button>
          </div>
        </div>
      {:else if mine}
        <div class="cmp">
          <span class="label">3 · Compare</span>
          <div class="track" class:on={playing === 'model'}>
            <button class="tp model" aria-label="Écouter le modèle" onclick={listen}>
              {#if playing === 'model'}<svg width="18" height="18" viewBox="0 0 24 24" fill="#17120F" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>{:else}<svg width="18" height="18" viewBox="0 0 24 24" fill="#17120F" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>{/if}
            </button>
            <span class="col"><span class="s14"><b>Modèle</b> <span class="muted">· {speaker(line).split(' ').pop()}, {slow ? '0,8×' : '1×'}</span></span>{@render wave(modelBars(line.ro, BARS), 'ocre')}</span>
          </div>
          <div class="track me" class:on={playing === 'me'}>
            <button class="tp mine" aria-label="Écouter ma voix" onclick={playMine}>
              {#if playing === 'me'}<svg width="18" height="18" viewBox="0 0 24 24" fill="#17120F" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>{:else}<svg width="18" height="18" viewBox="0 0 24 24" fill="#17120F" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>{/if}
            </button>
            <span class="col"><span class="s14"><b>Toi</b> <span class="muted">· essai {mine.tries ?? 1} · {mmss(Math.round((mine.ms ?? 0) / 1000))}</span></span>{@render wave(mine.peaks ?? Array(BARS).fill(0.3), 'vert')}</span>
          </div>
          <button class="both" onclick={playBoth}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--text)" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>
            {playing === 'both' ? 'Arrêter' : 'Modèle puis toi, à la suite'}
          </button>
          <span class="muted s13">Écoute surtout le rythme, les voyelles ă/â/î et la fin des mots.</span>
        </div>
        <div class="rate">
          <span class="label">4 · Ton avis sur cet essai</span>
          <div class="stars" role="radiogroup" aria-label="Ton avis, de 1 à 5 étoiles">
            {#each [1, 2, 3, 4, 5] as n}
              <button role="radio" aria-checked={mine.stars === n} aria-label={`${n} étoile${n > 1 ? 's' : ''} : ${STAR_LABELS[n]}`} class="star" class:on={(mine.stars ?? 0) >= n} onclick={() => rate(n)}>
                <svg width="38" height="38" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" stroke-width="1.6" stroke-linejoin="round" /></svg>
              </button>
            {/each}
          </div>
          <span class="s14 verdict" class:empty={!mine.stars}>{mine.stars ? STAR_LABELS[mine.stars] : 'Touche une étoile, à titre indicatif'}</span>
        </div>
        <div class="row2">
          <button class="btn secondary again" onclick={record}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>
            Réessayer
          </button>
          <button class="btn big nextb" onclick={() => goTo(i + 1)}>{i < lines.length - 1 ? 'Phrase suivante' : 'Terminer'}</button>
        </div>
        <button class="link" disabled={i === 0} onclick={() => goTo(i - 1)}>‹ Phrase précédente</button>
      {/if}
    {/if}
  </section>
{/if}

<style>
  .s11 { font-size: 11px; } .s12 { font-size: 12.5px; } .s13 { font-size: 13px; } .s14 { font-size: 14px; }
  .grow { flex: 1; }
  .c { text-align: center; }
  .col { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .label { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
  .round { width: 44px; height: 44px; flex: none; display: grid; place-items: center; border-radius: 999px; background: var(--surface); border: 0; color: var(--text); text-decoration: none; }
  .top { display: flex; align-items: center; gap: 10px; }
  .titles { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .titles h1 { margin: 0; font-size: 20px; line-height: 1.2; }
  .progress { height: 5px; background: var(--surface); border-radius: 99px; overflow: hidden; margin-top: 8px; }
  .progress span { display: block; height: 100%; background: var(--ocre); border-radius: 99px; transition: width .3s; }

  .rep, .fin { display: flex; flex-direction: column; gap: 14px; min-height: calc(100dvh - 40px - env(safe-area-inset-top)); padding-bottom: calc(12px + env(safe-area-inset-bottom)); }
  .phrase { margin-top: 8px; background: var(--surface); border: 1px solid var(--line); border-radius: 18px; padding: 16px 18px 18px; display: flex; flex-direction: column; gap: 12px; }
  .spk { display: flex; align-items: center; gap: 10px; }
  .spk img { image-rendering: pixelated; flex: none; }
  .init { width: 40px; height: 40px; flex: none; border-radius: 99px; background: var(--surface-2); border: 1px solid var(--line); display: grid; place-items: center; font-weight: 700; }
  .init.leo { background: var(--accent-btn); border-color: var(--accent-btn); color: #fff; }
  .ro { margin: 0; font-family: 'Literata', Georgia, serif; font-size: 22px; line-height: 1.6; color: #efe6da; }
  .frp { font-weight: 600; color: var(--text-2); }
  .fr { font-size: 14px; line-height: 1.45; color: var(--text-2); }

  .chips { display: flex; gap: 8px; align-items: center; }
  .chip { min-height: 36px; min-width: 44px; font-size: 13px; font-weight: 700; color: var(--text-2); background: none; border: 1px solid var(--line); border-radius: 99px; padding: 0 12px; cursor: pointer; }
  .chip[aria-pressed='true'] { color: var(--text); border-color: var(--ocre); background: var(--surface-2); }

  .step { display: flex; flex-direction: column; align-items: center; gap: 8px; padding-top: 14px; }
  .listen { width: 72px; height: 72px; border-radius: 99px; background: var(--surface-2); border: 2px solid var(--ocre); display: grid; place-items: center; cursor: pointer; }
  .foot { display: flex; flex-direction: column; gap: 10px; }
  .big { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; box-shadow: 0 4px 0 rgba(0, 0, 0, .35); }
  .mic { display: flex; align-items: center; justify-content: center; gap: 10px; }
  .nav { display: flex; justify-content: space-between; }
  .link { background: none; border: 0; color: var(--text-2); font-size: 14px; padding: 10px 4px; text-decoration: underline; cursor: pointer; }
  .link:disabled { opacity: .4; cursor: default; }
  .link.left { align-self: flex-start; }
  .warn { margin: 0; background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 10px 12px; color: var(--text-2); }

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
  .track { display: flex; align-items: center; gap: 12px; background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 12px; }
  .track.on { border-color: var(--ocre); }
  .track.me.on { border-color: var(--juste); }
  .tp { width: 48px; height: 48px; flex: none; border-radius: 99px; border: 0; display: grid; place-items: center; cursor: pointer; }
  .tp.model { background: var(--ocre); }
  .tp.mine { background: var(--juste); }
  .both { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; background: none; border: 1px solid var(--line); border-radius: 12px; color: var(--text); font-size: 15px; font-weight: 600; cursor: pointer; }
  .rate { flex: 1; min-height: 120px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; }
  .stars { display: flex; gap: 4px; }
  .star { width: 48px; height: 48px; display: grid; place-items: center; background: none; border: 0; padding: 0; cursor: pointer; }
  .star path { fill: none; stroke: var(--line); transition: fill .15s; }
  .star.on path { fill: var(--ocre); stroke: var(--ocre); }
  .verdict { font-weight: 600; color: var(--ocre); }
  .verdict.empty { color: var(--text-2); font-weight: 400; }
  .mstars { font-size: 12px; font-weight: 700; color: var(--ocre); flex: none; }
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
