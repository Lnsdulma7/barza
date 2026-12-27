<script lang="ts">
  // Conversation avec un allié (Barza v8) : 10 échanges dans un seul fil qui défile. Deux modes, même déroulé :
  // guidé (trois réponses à choisir, hors-ligne, toujours disponible) et libre (réponses écrites, jugées par l'IA, avec plafond du jour).
  // Choix du mode : engine/conversation.ts (chooseMode). L'IA est pour l'instant simulée (engine/conversation-ai.ts).
  import { onDestroy, onMount, tick } from 'svelte'
  import { t } from '../../i18n'
  import { allyShort } from '../../i18n/helpers'
  import { getTargetLang, getUiLang, tx } from '../../engine/langs'
  import { dayKey } from '../../engine/xp'
  import { diffWords, answer, answered, chooseMode, aiLeft, EXCHANGES, newConversation, rightCount, shuffledChoices, type ConvChoice, type ConvMode, type ConvState, type Quality } from '../../engine/conversation'
  import { simulatedProvider, type AiMessage } from '../../engine/conversation-ai'
  import { seededRng } from '../../engine/quiz'
  import { conversationById, countAiExchange, finishConversation, loadConvPrefs, setAiConsent, type ConvPrefs } from '../../db/conversation-data'
  import { go } from '../router.svelte'
  import { allySprite, speakAlly } from '../voyage/assets'
  import { canSpeak, stopSpeech } from '../speech'
  import { canDictate, startDictation, type Dictation, type DictationError } from '../../platform/dictee'
  import { feedback } from '../sfx'
  import { reducedMotion } from '../fx/confetti'
  import SonIcone from '../SonIcone.svelte'
  import { isAbort, pause, play, SPRING } from './anim'
  import Fin from './Fin.svelte'
  import InfoPage from './InfoPage.svelte'
  import Revue from './Revue.svelte'
  import { eclatPourTon } from '../../engine/verdict-fx'
  import { eclatVerdict } from '../fx/verdict'

  let { id }: { id: string } = $props()
  const conv = conversationById(id)
  const lang = getUiLang()
  /** Langue de la conversation (celle du monde actif) et traduction masquée si l'interface est dans cette langue. */
  const learned = getTargetLang()
  const gloss = (say: Parameters<typeof tx>[0]) => (lang === learned ? '' : tx(say, lang))
  const day = dayKey(new Date())
  const nom = conv ? allyShort(conv.ally) : ''
  const provider = simulatedProvider()

  type Entry = { kind: 'ally'; ro: string; fr: string } | { kind: 'me'; text: string } | { kind: 'fix'; text: string; good: boolean }
  type Verdict = { quality: Quality; fix?: string; note?: string; mine?: string }

  let phase = $state<'charge' | 'consent' | 'reseau' | 'plafond' | 'jeu' | 'fin' | 'revue'>('charge')
  let prefs = $state<ConvPrefs | null>(null)
  let mode = $state<'guide' | 'ia'>('guide')
  let total = $state(EXCHANGES)
  let conv_state = $state<ConvState>(newConversation())
  let log = $state<Entry[]>([])
  let verdict = $state<Verdict | null>(null)
  let busy = $state(false)
  let thinking = $state(false)
  let error = $state('')
  let draft = $state('')
  let dictable = $state(false)
  let mic = $state<'idle' | 'starting' | 'listening'>('idle')
  let listening = $derived(mic === 'listening')
  let dictation: Dictation | null = null
  let destroyed = false
  // Mode oral (Android) : Lilia parle d'elle-même et on répond au micro. « Je ne peux pas parler » revient au clavier jusqu'à la fin.
  let voiceOff = $state(false)
  let speaking = $state(false)
  let sayId = 0
  let sending = false
  let voice = $derived(mode === 'ia' && dictable && !voiceOff && !prefs?.silent)
  let heardSomething = $derived(draft.trim().length > 0 && mic === 'idle')
  let rects = $state<DOMRect[]>([])
  let finSeen = $state(false)
  let options = $state<ConvChoice[]>([])
  let review = $state<{ turn: number; text: string; quality: Quality; fix?: string; note?: string }[]>([])
  let segs: HTMLElement[] = $state([])
  let listEl: HTMLElement | undefined = $state()
  const ctl = new AbortController()
  const history: AiMessage[] = []
  let rng = seededRng(Date.now())
  let turn = $derived(conv_state.marks.length)
  let lastAlly = $derived(log.findLastIndex((e) => e.kind === 'ally'))

  onMount(async () => {
    if (!conv) return
    try { prefs = await loadConvPrefs() } catch { prefs = { progress: {}, usage: undefined, consent: undefined, sim: false, silent: false } as ConvPrefs }
    if (ctl.signal.aborted) return
    dictable = await canDictate().catch(() => false)
    if (ctl.signal.aborted) return
    const m: ConvMode = chooseMode({ aiAvailable: prefs.sim && prefs.consent !== false, consent: prefs.consent === true, online: navigator.onLine, usage: prefs.usage, day })
    if (m.mode === 'consent') phase = 'consent'
    else if (m.mode === 'guide' && m.why === 'offline') phase = 'reseau'
    else if (m.mode === 'guide' && m.why === 'quota') phase = 'plafond'
    else begin(m.mode === 'ia' ? 'ia' : 'guide')
  })
  onDestroy(() => { destroyed = true; ctl.abort(); dictation?.stop(false); stopSpeech() })

  /** Micro : le texte reconnu remplit le champ, qu'on relit et corrige avant d'envoyer. */
  async function toggleMic() {
    if (mic === 'starting') return
    if (mic === 'listening') { dictation?.stop(); return }
    error = ''
    mic = 'starting'
    const before = draft.trim()
    try {
      const d = await startDictation(
        (text) => { draft = before ? `${before} ${text}` : text },
        (why) => { mic = 'idle'; dictation = null; if (why === 'rien') error = t('conversation.micRien') },
      )
      // Quitté, ou « Recommencer » / clavier touché pendant le démarrage : on coupe tout de suite l'écoute qui vient de s'ouvrir.
      if (destroyed || mic !== 'starting') { d.stop(false); return }
      dictation = d
      mic = 'listening'
    } catch (e) {
      mic = 'idle'
      error = (e as DictationError) === 'refuse' ? t('conversation.micRefuse') : t('conversation.micErreur')
    }
  }

  /** Le champ grandit avec le texte (repli pour les WebView sans `field-sizing`). */
  function autogrow(el: HTMLTextAreaElement) {
    const fit = () => { el.style.height = 'auto'; el.style.height = `${Math.min(el.scrollHeight, 120)}px` }
    el.addEventListener('input', fit)
    $effect(() => { void draft; fit() })
    return { destroy: () => el.removeEventListener('input', fit) }
  }

  function quit() { go('lire') }

  function begin(m: 'guide' | 'ia') {
    if (!conv) return
    mode = m
    total = m === 'ia' ? aiLeft(prefs?.usage, day) : EXCHANGES
    conv_state = newConversation()
    log = []
    review = []
    history.length = 0
    phase = 'jeu'
    ask(0)
  }

  /** Bunica dit la réplique de l'échange `i` ; en mode guidé, les trois réponses apparaissent ensuite. */
  function ask(i: number) {
    const say = conv!.turns[i].say
    log.push({ kind: 'ally', ro: say.ro, fr: gloss(say) })
    history.push({ role: 'ally', text: say.ro })
    if (mode === 'guide') options = shuffledChoices(conv!.turns[i], rng)
    busy = false
    if (voice) void sayAloud(say.ro)
    void scroll()
  }

  /** Lilia dit sa réplique tout haut ; le micro reste grisé jusqu'à la fin de la voix. */
  async function sayAloud(ro: string) {
    if (!canSpeak()) return
    const mine = ++sayId
    speaking = true
    await speakAlly(conv!.ally, ro)
    await new Promise((res) => setTimeout(res, 400))
    // Plafond de 20 s : sur certains téléphones `speaking` reste vrai après la fin de la voix.
    const limit = Date.now() + 20_000
    while (!destroyed && mine === sayId && window.speechSynthesis?.speaking && Date.now() < limit) await new Promise((res) => setTimeout(res, 150))
    if (mine === sayId) speaking = false
  }
  function stopSaying() { sayId++; stopSpeech(); speaking = false }

  /** Un seul gros bouton : couper la voix de Lilia, démarrer l'écoute, ou envoyer ce qu'on vient de dire. */
  async function voiceTap() {
    if (busy) return
    if (speaking) { stopSaying(); return }
    if (mic === 'listening') {
      if (sending) return
      sending = true
      dictation?.stop()
      await new Promise((res) => setTimeout(res, 500))
      sending = false
      if (draft.trim() && !destroyed) await send(new Event('submit'))
      return
    }
    if (heardSomething) { await send(new Event('submit')); return }
    draft = ''
    await toggleMic()
  }
  function restart() { dictation?.stop(false); mic = 'idle'; draft = ''; error = '' }
  function keyboard() { stopSaying(); restart(); voiceOff = true }

  async function scroll() {
    await tick()
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }

  /** Verdict d'un échange : la barre se remplit, le son joue ; juste = on enchaîne, sinon bandeau de correction. */
  async function judge(v: Verdict, mine: string) {
    const i = turn
    conv_state = answer(conv_state, v.quality)
    void feedback(v.quality)
    if (v.quality !== 'juste') review.push({ turn: i, text: mine, ...v })
    await tick()
    const seg = segs[i]
    play(seg?.firstElementChild, [{ transform: 'scaleX(0)' }, { transform: 'none' }], 380)
    play(seg?.querySelector('svg'), [{ transform: 'scale(0) rotate(-60deg)' }, { transform: 'none' }], 420, { delay: 240, easing: SPRING })
    play(listEl?.querySelector('.ally.last img'), [{ transform: 'none' }, { transform: `translateY(${v.quality === 'juste' ? -16 : -4}px) scale(${v.quality === 'juste' ? 1.04 : 1})` }, { transform: 'none' }], 520, { fill: 'none', easing: 'ease-in-out' })
    try {
      if (v.quality === 'juste') { await pause(850, ctl.signal); next() } else { verdict = { ...v, mine }; await scroll() }
    } catch (e) { if (!isAbort(e)) throw e }
  }

  function next() {
    verdict = null
    if (answered(conv_state, total)) { void finish(); return }
    ask(turn)
  }

  function continuer() {
    const v = verdict
    if (v?.fix) log.push({ kind: 'fix', text: v.fix, good: v.quality === 'presque' })
    next()
  }

  async function finish() {
    rects = segs.map((s) => s.getBoundingClientRect())
    // Une conversation écourtée par le plafond ne compte pas dans « meilleure note » (pas comparable à 10 échanges).
    try { if (total === EXCHANGES) await finishConversation(conv!.id, rightCount(conv_state), day) } catch { /* la progression n'empêche pas d'afficher la fin */ }
    if (!ctl.signal.aborted) phase = 'fin'
  }

  async function pick(c: ConvChoice) {
    if (busy) return
    busy = true
    log.push({ kind: 'me', text: c.ro })
    void scroll()
    await judge({ quality: c.quality, fix: c.fix, note: c.note ? tx(c.note, lang) : undefined }, c.ro)
  }

  async function send(e: Event) {
    e.preventDefault()
    const text = draft.trim()
    if (busy || !text) return
    dictation?.stop(false)
    busy = true
    error = ''
    draft = ''
    log.push({ kind: 'me', text })
    history.push({ role: 'me', text })
    thinking = true
    void scroll()
    let r
    try {
      r = await provider.reply(conv!, turn, history, lang, ctl.signal)
      // Le plafond ne compte que les échanges réussis : un message qui n'est pas parti, ou une demande d'aide, ne coûte rien.
      if (!r.help) {
        const usage = await countAiExchange(day)
        if (prefs) prefs.usage = usage
      }
    } catch (err) {
      thinking = false
      if (isAbort(err)) return
      log.pop()
      history.pop()
      draft = text
      error = t('conversation.erreurReseau')
      busy = false
      return
    }
    thinking = false
    if (r.help) {
      // Question en français : Lilia aide, l'échange ne compte pas et la barre n'avance pas.
      log.push({ kind: 'ally', ro: r.help.ro, fr: r.help.fr })
      history.push({ role: 'ally', text: r.help.ro })
      busy = false
      void scroll()
      if (voice) void sayAloud(r.help.ro)
      return
    }
    await judge({ quality: r.verdict, fix: r.fix, note: r.note }, text)
  }

  async function accept() {
    await setAiConsent(true)
    if (prefs) prefs.consent = true
    begin('ia')
  }

  let hearing = false
  function hear(ro: string) {
    if (!canSpeak() || hearing) return
    stopSaying()
    hearing = true
    Promise.resolve(speakAlly(conv!.ally, ro)).finally(() => (hearing = false))
  }

  // Le champ disparaît (verdict, fin) : on coupe le micro.
  $effect(() => { if (!(phase === 'jeu' && !verdict)) dictation?.stop(false) })

  let mood = $derived<'content' | 'parle' | 'surpris' | 'pensif'>(thinking ? 'pensif' : speaking ? 'parle' : verdict?.quality === 'presque' || verdict?.quality === 'faux' ? 'surpris' : 'content')
  let titleVerdict = $derived(verdict?.quality === 'faux' ? t('conversation.faux') : t('conversation.presque'))
</script>

{#if !conv}
  <InfoPage ally="bunica" title={t('conversation.introuvable')} text="" cta={t('conversation.revue.retour')} onquit={quit} onconfirm={quit} />
{:else if phase === 'consent'}
  <InfoPage ally={conv.ally} mood="parle" title={t('conversation.consentement.titre', { nom })} text={t(prefs?.sim ? 'conversation.consentement.simule' : 'conversation.consentement.texte', { nom })} soft={prefs?.sim ? t('conversation.consentement.simulePlusTard', { nom }) : t('conversation.consentement.doux')}
    link={t('confidentialite.lien')} onlink={() => go('profil', 'confidentialite')} cta={t('conversation.consentement.accepter')} ctaGhost={t('conversation.consentement.plusTard')} onquit={quit} onconfirm={accept} onghost={() => begin('guide')} />
{:else if phase === 'reseau'}
  <InfoPage ally={conv.ally} title={t('conversation.reseau.titre')} text={t('conversation.reseau.texte', { nom })} soft={t('conversation.reseau.suite')}
    cta={t('conversation.reseau.cta', { nom })} ctaGhost={t('conversation.quitter')} onquit={quit} onconfirm={() => begin('guide')} />
{:else if phase === 'plafond'}
  <InfoPage ally={conv.ally} title={t('conversation.plafond.titre')} text={t('conversation.plafond.texte', { nom })}
    cta={t('conversation.plafond.cta', { nom })} ctaGhost={t('conversation.quitter')} onquit={quit} onconfirm={() => begin('guide')} />
{:else if phase === 'revue'}
  <Revue {conv} mine={review.map((r) => ({ ...r, fix: r.fix ?? '' }))} onback={() => (phase = 'fin')} />
{:else if phase === 'jeu' || phase === 'fin'}
  <section class="conv" inert={phase === 'fin'}>
    <div class="top">
      <button class="x" aria-label={t('conversation.quitter')} onclick={quit}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>
      </button>
      <div class="bar" role="img" aria-label={t('conversation.barreAria', { n: conv_state.marks.length, total })}>
        {#each Array.from({ length: total }, (_, i) => i) as i}
          {@const q = conv_state.marks[i]}
          <i bind:this={segs[i]} class:cur={q === undefined && i === turn}>
            {#if q}
              <b class={q === 'juste' ? 'g' : 'y'}></b>
              <svg viewBox="0 0 12 12" aria-hidden="true">{#if q === 'juste'}<path d="M2.5 6.3l2.4 2.4 4.6-5" />{:else}<path d="M6 2.2v4.2M6 9.4v.1" />{/if}</svg>
            {/if}
          </i>
        {/each}
      </div>
    </div>

    <div class="list" bind:this={listEl} role="log" aria-label={t('conversation.filAria', { nom })}>
      {#each log as e, i}
        {#if e.kind === 'ally'}
          <div class="ally" class:last={i === lastAlly}>
            <div class="gutter">{#if i === lastAlly}<img src={allySprite(conv.ally, mood)} alt="" width="104" height="117" />{/if}</div>
            <div class="bub">
              <p lang={learned}>{e.ro}</p>
              {#if e.fr}<small>{e.fr}</small>{/if}
              {#if canSpeak() && i === lastAlly}<button class="hear" aria-label={t('conversation.ecouter', { nom })} onclick={() => hear(e.ro)}>{#if speaking}<span class="ondes" aria-hidden="true"><i></i><i></i><i></i><i></i></span>{:else}<SonIcone size={18} />{/if}</button>{/if}
            </div>
          </div>
        {:else if e.kind === 'me'}
          <div class="me" lang={learned}>{e.text}</div>
        {:else}
          <div class="fix" class:good={e.good} lang={learned}>{e.text}</div>
        {/if}
      {/each}
      {#if voice && draft.trim() && !busy}<div class="me live" lang={learned}>{draft}</div>{/if}
      {#if thinking}<p class="think" role="status">{t('conversation.reflechit', { nom })}</p>{/if}
    </div>

    {#if phase === 'jeu' && !verdict}
      <div class="foot">
        {#if error}<p class="err" role="alert">{error}</p>{/if}
        {#if mode === 'guide'}
          <p class="choose">{t('conversation.choisis')}</p>
          {#each options as c (c.ro)}
            <button class="choice" disabled={busy} lang={learned} onclick={() => pick(c)}>{c.ro}</button>
          {/each}
        {:else if voice}
          <div class="oral">
            <button type="button" class="rond" class:on={listening} class:att={speaking} aria-label={heardSomething ? t('conversation.envoyer') : listening ? t('conversation.oral.envoyer') : t('conversation.oral.parler')} disabled={busy || mic === 'starting'} onclick={voiceTap}>
              {#if listening}
                <span class="gondes" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
              {:else if heardSomething}
                <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V4M5 11l7-7 7 7"/></svg>
              {:else}
                <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="2.5" width="6" height="12" rx="3" fill="currentColor" stroke="none"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5M8.5 21.5h7"/></svg>
              {/if}
            </button>
            <p class="etat" role="status">{speaking ? t('conversation.oral.parle', { nom }) : listening ? t('conversation.oral.envoyer') : heardSomething ? t('conversation.oral.pret') : t('conversation.oral.parler')}</p>
            {#if error}<p class="err" role="alert">{error}</p>{/if}
            <button type="button" class="ecrire" onclick={heardSomething || listening ? restart : keyboard}>{heardSomething || listening ? t('conversation.oral.recommencer') : t('conversation.oral.peuxPas')}</button>
          </div>
        {:else}
          <form class="field" onsubmit={send}>
            <textarea rows="1" bind:value={draft} use:autogrow lang={learned} readonly={listening} enterkeyhint="send" onkeydown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); void send(e) } }} placeholder={listening ? t('conversation.micEcoute') : t('conversation.ecris')} aria-label={t('conversation.ecris')} autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" disabled={busy}></textarea>
            {#if dictable}
              <button type="button" class="mic" class:on={listening} aria-pressed={listening} aria-label={t('conversation.micDicter')} disabled={busy || mic === 'starting'} onclick={toggleMic}>
                {#if listening}
                  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2.5" fill="currentColor" /></svg>
                {:else}
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="2.5" width="6" height="12" rx="3" fill="currentColor" stroke="none"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5M8.5 21.5h7"/></svg>
                {/if}
              </button>
            {/if}
            <button class="send" aria-label={t('conversation.envoyer')} disabled={busy || !draft.trim()}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V4M5 11l7-7 7 7"/></svg>
            </button>
          </form>
        {/if}
      </div>
    {/if}

    {#if verdict}
      <div class="feedback" class:presque={verdict.quality === 'presque'} class:faux={verdict.quality === 'faux'} role="status" use:eclatVerdict={eclatPourTon(verdict.quality)}>
        <span class="v-title">{titleVerdict}</span>
        {#if verdict.fix}<div class="explain fixline" lang={learned}><span>{#each diffWords(verdict.mine ?? '', verdict.fix) as w}{#if w.changed}<u>{w.text}</u>{:else}{w.text}{/if}{' '}{/each}</span>{#if voice && canSpeak()}<button class="hear fixhear" aria-label={t('conversation.oral.lireCorrection')} onclick={() => hear(verdict!.fix!)}><SonIcone size={20} /></button>{/if}</div>{/if}
        <p>{verdict.note ?? t('conversation.accents')}</p>
        <button class="btn block" onclick={continuer}>{t('conversation.continuer')}</button>
      </div>
    {/if}
  </section>
  {#if phase === 'fin'}
    <Fin ally={conv.ally} marks={conv_state.marks} {rects} onquit={quit} instant={finSeen} onreview={() => { finSeen = true; phase = 'revue' }} ondone={() => {}} />
  {/if}
{/if}

<style>
  .oral { display: flex; flex-direction: column; align-items: center; gap: 8px; padding-top: 10px; }
  .rond { width: 92px; height: 92px; border-radius: 50%; border: 0; background: var(--accent-btn); color: #fff; display: grid; place-items: center; cursor: pointer; }
  .rond:focus-visible { outline: 3px solid var(--text); outline-offset: 3px; }
  .rond.att, .rond:disabled { background: var(--surface-2); color: var(--text-2); cursor: default; }
  .rond.att { cursor: pointer; }
  .rond.on { box-shadow: 0 0 0 10px color-mix(in srgb, var(--accent-btn) 22%, transparent), 0 0 0 20px color-mix(in srgb, var(--accent-btn) 10%, transparent); margin: 14px 0 12px; }
  .etat { margin: 4px 0 0; font-size: 17px; font-weight: 700; text-align: center; }
  .ecrire { background: none; border: 0; min-height: 44px; padding: 0 12px; font: inherit; font-size: 15px; font-weight: 600; color: var(--text-2); text-decoration: underline; cursor: pointer; }
  .me.live { background: color-mix(in srgb, var(--accent-btn) 14%, var(--bg)); color: var(--text); border: 2px solid var(--accent-btn); }
  .ondes, .gondes { display: flex; align-items: center; gap: 2.5px; }
  .ondes i { width: 3px; border-radius: 2px; background: var(--accent-btn); animation: onde .8s ease-in-out infinite; }
  .ondes i:nth-child(1) { height: 7px; } .ondes i:nth-child(2) { height: 15px; animation-delay: .15s; } .ondes i:nth-child(3) { height: 10px; animation-delay: .3s; } .ondes i:nth-child(4) { height: 5px; animation-delay: .45s; }
  .gondes { gap: 5px; } .gondes i { width: 6px; border-radius: 3px; background: #fff; animation: onde .7s ease-in-out infinite; }
  .gondes i:nth-child(1) { height: 14px; } .gondes i:nth-child(2) { height: 30px; animation-delay: .1s; } .gondes i:nth-child(3) { height: 42px; animation-delay: .2s; } .gondes i:nth-child(4) { height: 24px; animation-delay: .3s; } .gondes i:nth-child(5) { height: 12px; animation-delay: .4s; }
  .fixline { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .fixhear { position: static; flex: none; color: var(--v-tx, var(--text-2)); }
  @keyframes onde { 50% { transform: scaleY(.55); } }
  .conv { display: flex; flex-direction: column; gap: 12px; flex: 1; min-height: calc(100dvh - 32px); }
  .top { position: sticky; top: 0; z-index: 3; display: flex; align-items: center; gap: 10px; padding: calc(4px + env(safe-area-inset-top)) 0 10px; margin-top: calc(-1 * env(safe-area-inset-top)); background: var(--bg); box-shadow: 0 10px 8px -6px var(--bg); }
  .x { width: 44px; height: 44px; margin-left: -9px; flex: none; display: grid; place-items: center; background: none; border: 0; padding: 0; cursor: pointer; }
  .bar { flex: 1; display: flex; gap: 5px; }
  .bar i { flex: 1; height: 18px; border-radius: 9px; background: color-mix(in srgb, var(--text-2) 28%, var(--bg)); position: relative; display: grid; place-items: center; overflow: hidden; }
  .bar i.cur { background: var(--text-2); }
  .bar b { position: absolute; inset: 0; border-radius: 9px; transform-origin: left; }
  .bar b.g { background: #3f8f2b; }
  .bar b.y { background: #f2b13a; }
  .bar svg { position: relative; width: 14px; height: 14px; stroke: #0e2a0b; stroke-width: 2; fill: none; stroke-linecap: round; stroke-linejoin: round; }
  .list { display: flex; flex-direction: column; gap: 14px; padding: 8px 0 18px; }
  .ally { display: flex; align-items: flex-start; gap: 0; animation: pop .42s cubic-bezier(.2, 1.4, .4, 1) both; transform-origin: left 40%; }
  .gutter { width: 96px; flex: none; }
  .gutter img { width: 104px; height: auto; margin: -22px 0 0 -10px; display: block; }
  .bub { position: relative; background: var(--surface); border: 1px solid var(--card-line, var(--surface-2)); border-radius: 18px; padding: 14px 16px; min-width: 0; }
  .bub p { margin: 0; font-size: 20px; font-weight: 700; line-height: 1.35; padding-right: 30px; }
  .bub small { display: block; margin-top: 6px; font-size: 15px; color: var(--text-2); font-weight: 500; line-height: 1.35; }
  .hear { position: absolute; top: 4px; right: 4px; width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; color: var(--text-2); cursor: pointer; }
  .me { align-self: flex-end; max-width: 78%; background: var(--accent-btn); color: #fff; font-size: 20px; font-weight: 700; line-height: 1.3; border-radius: 18px; padding: 13px 18px; animation: send .46s cubic-bezier(.2, 1.25, .4, 1) both; transform-origin: right bottom; }
  .fix { align-self: flex-end; max-width: 90%; margin-top: -6px; font-size: 16px; font-weight: 700; border-radius: 14px; padding: 7px 14px; background: #fff0c6; color: #7a4f00; animation: pop .3s ease-out both; }
  .think { margin: 0 0 0 96px; font-size: 16px; color: var(--text); animation: breathe 1.2s ease-in-out infinite; }
  .foot { margin-top: auto; display: flex; flex-direction: column; gap: 10px; position: sticky; bottom: 0; background: var(--bg); padding: 8px 0 4px; }
  .choose { margin: 0; font-size: 15px; font-weight: 700; }
  .choice { min-height: 60px; padding: 14px 18px; text-align: left; font-size: 19px; font-weight: 700; color: var(--text); background: var(--surface); border: 1px solid var(--card-line, var(--surface-2)); border-radius: 18px; cursor: pointer; }
  .choice:disabled { opacity: .6; }
  .err { margin: 0; font-size: 14px; color: var(--accent); }
  .field { display: flex; align-items: center; gap: 8px; min-height: 58px; background: var(--surface); border: 1px solid var(--card-line, var(--surface-2)); border-radius: 29px; padding: 6px 7px 6px 20px; }
  .field textarea { flex: 1; min-width: 0; resize: none; field-sizing: content; max-height: 120px; line-height: 1.35; padding: 0; border: 0; background: none; font: inherit; font-size: 17px; font-weight: 500; color: var(--text); outline: none; }
  .mic { width: 44px; height: 44px; flex: none; border: 0; border-radius: 50%; background: var(--surface-2); color: var(--text-2); display: grid; place-items: center; cursor: pointer; }
  .mic:focus-visible { outline: 2px solid var(--text); outline-offset: 2px; }
  .mic.on { background: var(--accent-btn); color: #fff; }
  .send { width: 44px; height: 44px; flex: none; border: 0; border-radius: 50%; background: var(--accent-btn); color: #fff; display: grid; place-items: center; cursor: pointer; }
  .send:disabled { background: var(--surface-2); color: var(--text-2); cursor: default; }
  .fixline { font-size: 21px; font-weight: 700; padding: 13px 16px; }
  @keyframes pop { from { opacity: 0; transform: scale(.6); } }
  @keyframes send { from { opacity: 0; transform: translateY(120px) scale(.5); } }
  @keyframes breathe { 50% { opacity: .75; } }
  @media (prefers-reduced-motion: reduce) { .ondes i, .gondes i { animation: none; } .ally, .me, .fix, .think { animation: none; } }
  :global(:root.reduce-motion) .ally, :global(:root.reduce-motion) .me, :global(:root.reduce-motion) .fix, :global(:root.reduce-motion) .think { animation: none; }
</style>
