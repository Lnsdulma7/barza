<script lang="ts">
  import Cible from '../Cible.svelte'
  import { prenomJoueur } from '../compte/etat.svelte'
  import { avecNom } from '../../engine/compte'
  import { getTargetLang } from '../../engine/langs'
  import { phrase } from '../../engine/phrases-langue'
  // Langue apprise : attribut `lang` du texte appris (lecteurs d'écran, correcteur du clavier).
  const langue = getTargetLang()
  import { t } from '../../i18n'
  import { formLabel, sens } from '../../i18n/helpers'
  import { getUiLang, tx } from '../../engine/langs'
  // R1 · Session de révision (recto / verso), S6 · confirmation de sortie, S3 · fin de session.
  import { onMount } from 'svelte'
  import { Rating } from 'ts-fsrs'
  import type { CardItem } from '../../engine/packs'
  import { themesAffiches } from '../../engine/themes'
  import {
    advanceSession, currentCardId, newStartedToday, startSession, todayQueue, type SessionState,
  } from '../../engine/queue'
  import { formatInterval, isNew, makeScheduler, previewDue, type Grade, type StoredCard } from '../../engine/srs'
  import { cartesFaciles } from '../../engine/arrivee'
  import { recallVerdict, suggestedGrade } from '../../engine/recall'
  import type { Verdict } from '../../engine/quiz'
  import { loadReviewContext } from '../../db/review-data'
  import { recordReview } from '../../db/reviews'
  import Cigogne from '../Cigogne.svelte'
  import { go } from '../router.svelte'
  import { canSpeak, speakTarget } from '../speech'
  import { answerFeedback, feedback } from '../sfx'
  import Combo from '../xp/Combo.svelte'
  import XpFin from '../xp/XpFin.svelte'
  import Stepper from '../jour/Stepper.svelte'

  // Session du jour : cartes retournées sur des cartes données (v0.26 : après les exercices), une seule reprise par carte ratée,
  // pas d'écran de fin (la session du jour enchaîne sur la scène). `pause` : une page est ouverte par-dessus, le clavier est à elle.
  // `source` : « dues » = seulement les cartes à revoir, « nouvelles » = seulement les nouvelles (page Réviser) ; absent = les deux.
  let { jour, douce = false, source }: { jour?: { ids: string[]; pause?: boolean; resume?: SessionState; onsave?: (s: SessionState) => void; onend: (r: { failed: string[]; total: number; firstTry: number }) => void; onquit: () => void }; douce?: boolean; source?: 'dues' | 'nouvelles' } = $props()

  let loading = $state(true)
  let cards = $state<Record<string, StoredCard>>({})
  let items = $state<Map<string, CardItem>>(new Map())
  let session = $state<SessionState>(startSession([]))
  let retention = $state(0.9)
  const since = new Date()
  let flipped = $state(false)
  let busy = $state(false)
  let confirmExit = $state(false)
  let toast = $state('')
  let shownAt = Date.now()
  // Rappel actif : on tape la réponse avant de la voir ; la note est suggérée, l'apprenant peut la changer.
  let recallOn = $state(true)
  let typed = $state('')
  let verdict = $state<Verdict | undefined>()
  let changing = $state(false)

  onMount(async () => {
    const ctx = await loadReviewContext()
    const now = new Date()
    let list: StoredCard[]
    if (jour) {
      const byId = new Map(ctx.cards.map((c) => [c.id, c]))
      list = jour.ids.map((id) => byId.get(id)).filter((c): c is StoredCard => !!c)
    } else if (douce) {
      // Retour doux (v0.40) : les 5 cartes les mieux connues parmi celles à revoir.
      list = cartesFaciles(ctx.cards, now, ctx.liveItems)
    } else {
      const { due, fresh } = todayQueue(ctx.cards, now, {
        newPerDay: ctx.settings.newPerDay,
        newStartedToday: newStartedToday(ctx.todayLog, now),
        liveItems: ctx.liveItems,
      })
      list = source === 'dues' ? due : source === 'nouvelles' ? fresh : [...due, ...fresh]
    }
    cards = Object.fromEntries(list.map((c) => [c.id, c]))
    items = ctx.items
    retention = ctx.settings.retention
    recallOn = ctx.settings.recall !== false
    // Session du jour reprise : on garde la file et les notes déjà données.
    const saved = jour?.resume
    session = saved ? { ...saved, queue: saved.queue.filter((id) => id in cards) } : startSession(list.map((c) => c.id))
    loading = false
    shownAt = Date.now()
  })

  let card = $derived.by(() => {
    const id = currentCardId(session)
    return id ? cards[id] : undefined
  })
  let item = $derived(card ? items.get(card.itemId) : undefined)
  let finished = $derived(!loading && !card)
  // Rappel actif seulement pour les mots : une phrase entière se corrige mal par comparaison exacte (on garde le retournement).
  let typing = $derived(recallOn && item?.type === 'vocab')
  // Son de victoire en fin de session (v0.12.1), une seule fois.
  let cheered = false
  let ended = false
  $effect(() => {
    if (jour && finished && !ended) {
      ended = true
      jour.onend({ failed: [...session.failed], total: session.total, firstTry: session.firstTrySuccess })
    }
  })
  $effect(() => {
    if (!jour && finished && session.total > 0 && !cheered) {
      cheered = true
      feedback('fin')
    }
  })
  let done = $derived(session.seen.length)
  let scheduler = $derived(makeScheduler(retention))
  let intervals = $derived.by(() => {
    if (!card || !flipped) return null
    const now = new Date()
    const p = previewDue(card, now, scheduler)
    return Object.fromEntries(([Rating.Again, Rating.Hard, Rating.Good, Rating.Easy] as Grade[]).map((g) => [g, formatInterval(now, p[g])]))
  })

  const GRADES: { g: Grade; label: string; cls: string }[] = [
    { g: Rating.Again, label: t('session.notes.again'), cls: 'again' },
    { g: Rating.Hard, label: t('session.notes.hard'), cls: 'hard' },
    { g: Rating.Good, label: t('session.notes.good'), cls: 'good' },
    { g: Rating.Easy, label: t('session.notes.easy'), cls: 'easy' },
  ]

  function formsLine(it: CardItem): string {
    if (it.type !== 'vocab' || !it.forms) return ''
    return Object.entries(it.forms).map(([k, v]) => `${formLabel(k)} : ${v}`).join(' · ')
  }

  // Toucher la carte la retourne (v0.12.1) : demi-tour du recto, puis le verso arrive.
  // Sans animation si « Réduire les animations » est actif (réglage ou système).
  let turning = $state(false)
  const reduceMotion = () =>
    document.documentElement.classList.contains('reduce-motion') || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  function flip() {
    if (!card || flipped || turning) return
    if (reduceMotion()) {
      flipped = true
      return
    }
    turning = true
    setTimeout(() => {
      flipped = true
      turning = false
    }, 160)
  }

  function check(dontKnow = false) {
    if (!card || !item || flipped || turning) return
    if (!dontKnow && !typed.trim()) return
    if (dontKnow) typed = ''
    verdict = dontKnow ? 'faux' : recallVerdict(card.direction, item, typed)
    flip()
  }

  async function grade(g: Grade) {
    if (!card || !flipped || busy) return
    busy = true
    const before = card
    const now = new Date()
    try {
      const r = await recordReview($state.snapshot(before) as StoredCard, g, { now, retention, durationMs: Date.now() - shownAt })
      cards[r.card.id] = r.card
      session = advanceSession(session, r.card, g === Rating.Again, now, { once: !!jour })
      jour?.onsave?.($state.snapshot(session) as SessionState)
      answerFeedback(g === Rating.Again ? 'faux' : 'juste')
      if (!before.leech && r.card.leech) showToast(t('session.toastFaible'))
      else if (r.unlocked) showToast(t('session.toastDebloquee', { source: getUiLang().toUpperCase(), cible: getTargetLang().toUpperCase() }))
    } finally {
      flipped = false
      typed = ''
      verdict = undefined
      changing = false
      busy = false
      shownAt = Date.now()
    }
  }

  let toastTimer: ReturnType<typeof setTimeout> | undefined
  function showToast(text: string) {
    toast = text
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => (toast = ''), 3000)
  }

  function onKey(e: KeyboardEvent) {
    if (confirmExit || finished || loading || jour?.pause) return
    if (!flipped && !typing && (e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault()
      flip()
    } else if (flipped && typing && verdict && !changing && e.key === 'Enter' && !e.repeat) {
      e.preventDefault()
      grade(suggestedGrade(verdict))
    } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) {
      grade(Number(e.key) as Grade)
    } else if (e.key === 'Escape') {
      confirmExit = true
    }
  }

  function quit() {
    if (jour) return jour.onquit()
    go('reviser')
  }

  let successRate = $derived(session.total ? session.firstTrySuccess / session.total : 0)
  let failedWords = $derived(
    session.failed.map((id) => {
      const c = cards[id]
      const it = c ? items.get(c.itemId) : undefined
      return it ? it.text : id
    }),
  )
</script>

<svelte:window onkeydown={onKey} />

{#if loading}
  <p class="muted center">{t('session.chargement')}</p>
{:else if finished && jour}
  <p class="muted center">…</p>
{:else if finished}
  <!-- S3 · Fin de session -->
  <section class="end">
    <div class="end-head">
      <Cigogne humeur={session.total === 0 ? 'endormie' : successRate >= 0.7 ? 'fiere' : 'encourage'} taille={104} />
      <div class="end-title">
        <span lang={langue} class="ocre bold small14">{session.total === 0 ? phrase('nimicAzi') : successRate >= 0.7 ? avecNom(phrase('bravo'), prenomJoueur()) : avecNom(phrase('bine'), prenomJoueur())}</span>
        <h1>{session.total === 0 ? t('session.finTitre.rien') : t('session.finTitre.terminee')}</h1>
        {#if session.total}
          <span class="muted small14">{t('session.reussites', { n: session.firstTrySuccess, total: session.total })}</span>
        {/if}
      </div>
    </div>
    <div class="frise" aria-hidden="true"></div>

    {#if session.total}
      <XpFin {since} />

      {#if failedWords.length}
        <div class="card errors">
          <span class="bold">{t('session.erreursARevoir', { n: failedWords.length })}</span>
          <span lang={langue} class="muted small12">{failedWords.join(' · ')}</span>
          <span class="muted small12">{t('session.reviennent')}</span>
        </div>
      {/if}
    {/if}

    <div class="spacer"></div>
    <button class="btn block big-btn" onclick={quit}>{t('commun.continuer')}</button>
  </section>
{:else if card && item}
  <!-- R1 · Session -->
  <section class="session gf" class:jour={!!jour}>
    {#if !jour}
    <div class="top">
      <div class="progress" role="progressbar" aria-label={t('commun.progression')} aria-valuemin="0" aria-valuemax={session.total} aria-valuenow={done}>
        <div style:width="{(done / Math.max(1, session.total)) * 100}%"></div>
      </div>
      <button class="icon" aria-label={t('session.quitterLabel')} onclick={() => (confirmExit = true)}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </div>
    {:else}
      <Stepper phase={5} name={t('stepper.cartes')} n={done} total={session.total} onquit={() => (confirmExit = true)} />
    {/if}
    <div class="meta">
      {#if card.leech}<span class="badge weak">{t('session.pointFaible')}</span>{/if}
      <span class="muted small12">
        {isNew(card) ? t('session.nouvelle') : t('session.aRevoir')} · {sens(card.direction)} · {item.level}{themesAffiches(item)[0] ? ` · ${themesAffiches(item)[0]}` : ''}
      </span>
      <span class="combo"><Combo {since} /></span>
    </div>

    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class="face" class:front={!flipped && !typing} class:turning class:revealed={flipped}
      role={flipped || typing ? undefined : 'button'} tabindex={flipped || typing ? undefined : 0}
      aria-label={flipped || typing ? undefined : t('session.retourner')} onclick={() => { if (!typing) flip() }}
      onkeydown={(e) => { if (!flipped && !typing && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); flip() } }}>
      {#if !flipped}
        <div class="spacer"></div>
        {#if card.direction === 'rec'}
          <span lang={langue} class="word"><Cible text={item.text} /></span>
          {#if canSpeak()}
            <button class="listen" aria-label={t('commun.ecouter')} onclick={(e) => { e.stopPropagation(); speakTarget(item.text) }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>
            </button>
          {/if}
        {:else}
          <span class="word fr">{item.fr}</span>
        {/if}
        <div class="spacer"></div>
        {#if typing}
          <span class="muted small13">{card.direction === 'rec' ? t('session.rappelRec') : t('session.rappelProd', { cible: langue.toUpperCase() })}</span>
          <!-- svelte-ignore a11y_autofocus -->
          <input class="recall-in" type="text" lang={card.direction === 'rec' ? getUiLang() : langue} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"
            aria-label={t('session.rappelAria')} bind:value={typed} autofocus
            onkeydown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); check() } }} />
        {:else}
          <span class="muted small13">
            {card.direction === 'rec' ? t('session.consigneRec') : t('session.consigneProd')}
          </span>
        {/if}
      {:else}
        <!-- Verso (audit UX/UI 2026-12-16) : tout centré, de haut en bas ; haut-parleur à côté du mot. -->
        <div class="spacer"></div>
        <div class="answer">
          <span lang={langue} class="word back"><Cible text={item.text} /></span>
          {#if canSpeak()}
            <button class="listen sm" aria-label={t('commun.ecouter')} onclick={() => speakTarget(item.text)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>
            </button>
          {/if}
        </div>
        <span class="fr-answer">{item.fr}</span>
        {#if typing && verdict}
          <div class="result {verdict}" role="status">
            {#if typed.trim() === ''}{t('session.rappelPasSu')}
            {:else if verdict === 'juste'}{t('session.rappelJuste', { reponse: typed.trim(), note: t('session.notes.good') })}
            {:else if verdict === 'presque'}{t('session.rappelPresque', { reponse: typed.trim(), note: t('session.notes.hard') })}
            {:else}{t('session.rappelFaux', { reponse: typed.trim() })}{/if}
          </div>
        {/if}
        {#if item.type === 'vocab' && item.gender}<span class="muted small12">{t('session.nom', { genre: t(`genre.${item.gender}`) })}</span>{/if}
        <div class="line"></div>
        {#each item.examples.slice(0, 2) as ex}
          <div class="example">
            <span lang={langue} class="ex-ro"><Cible text={ex.text} /></span>
            <span class="muted ex-fr">{ex.fr}</span>
          </div>
        {/each}
        {#if formsLine(item)}<div lang={langue} class="muted small12 left">{formsLine(item)}</div>{/if}
        {#if item.alt?.length}
          <div class="muted small12 left">{t('session.onDitAussi')} {#each item.alt as a, i}{i ? ' · ' : ''}<b lang={langue}>{a.text}</b>{/each}</div>
        {/if}
        {#if item.region}
          <div class="md"><span class="md-badge">MD</span><span class="small12">{tx(item.region.note)}</span></div>
        {/if}
        <div class="spacer"></div>
      {/if}
    </div>

    <div class="bottom">
      {#if !flipped && typing}
        <button class="btn block big-btn" disabled={!typed.trim()} onclick={() => check()}>{t('session.verifier')}</button>
        <button class="btn secondary block" onclick={() => check(true)}>{t('session.jeNeSaisPas')}</button>
      {:else if !flipped}
        <button class="btn block big-btn" onclick={flip}>{t('session.afficher')}</button>
      {:else if typing && verdict && !changing}
        <button class="btn block big-btn" disabled={busy} onclick={() => verdict && grade(suggestedGrade(verdict))}>{t('commun.continuer')}</button>
        <button class="btn secondary block" onclick={() => (changing = true)}>{t('session.changerNote')}</button>
      {:else}
        <span class="muted small12 center">{t('session.commentRetrouvee')}</span>
        <div class="grades">
          {#each GRADES as { g, label, cls }}
            <button class="grade {cls}" disabled={busy} onclick={() => grade(g)}>
              <span class="g-label">{label}</span>
              <span class="g-when">{intervals?.[g] ?? ''}</span>
            </button>
          {/each}
        </div>
      {/if}
    </div>

    {#if toast}<div class="toast" role="status">{toast}</div>{/if}
  </section>

  {#if confirmExit}
    <!-- S6 · Quitter la session ? -->
    <div class="scrim" role="presentation" onclick={() => (confirmExit = false)}></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="exit-title">
      <div class="handle" aria-hidden="true"></div>
      <h1 id="exit-title">{t('session.quitter.titre')}</h1>
      <p class="muted">
        {#if done}{t('session.quitter.gardees', { n: done })}{:else}{t('session.quitter.rienPerdu')}{/if}
        {jour ? t('session.quitter.reprendreJour') : t('session.quitter.reprendre')}
      </p>
      <!-- svelte-ignore a11y_autofocus -->
      <button class="btn block big-btn" autofocus onclick={() => (confirmExit = false)}>{t('session.quitter.continuer')}</button>
      <button class="btn secondary block" onclick={quit}>{t('commun.quitter')}</button>
    </div>
  {/if}
{/if}

<style>
  .center { text-align: center; }
  .bold { font-weight: 700; }
  .ocre { color: var(--ocre); }
  .small12 { font-size: 12px; }
  .small13 { font-size: 13px; }
  .small14 { font-size: 14px; }
  .left { text-align: center; width: 100%; }
  .spacer { flex: 1; }
  .big-btn { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; }

  .session { display: flex; flex-direction: column; gap: 10px; min-height: calc(100dvh - 40px - env(safe-area-inset-top)); }
  .top { display: flex; align-items: center; gap: 14px; }
  .progress { flex: 1; height: 10px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .progress div { height: 100%; background: var(--ocre); transition: width .3s ease; }
  .icon { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; padding: 0; cursor: pointer; }
  .meta { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .badge { font-size: 12px; font-weight: 700; border-radius: 999px; padding: 2px 9px; }
  .badge.weak { color: var(--faux-tx); background: var(--faux-bg); }
  .combo { margin-left: auto; }

  .face { flex: 1; position: relative; overflow: hidden; background: var(--surface); border: 0; border-radius: 18px; box-shadow: 0 1px 1px rgba(0,0,0,.2), 0 14px 28px -14px rgba(0,0,0,.7); padding: 24px 20px; display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center; margin-top: 6px; }
  .face.front { cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .face.front:active { transform: scale(.99); }
  .face.turning { animation: flip-out .16s ease-in forwards; }
  .face.revealed { animation: flip-in .2s ease-out; }
  @keyframes flip-out { to { transform: perspective(900px) rotateY(90deg); } }
  @keyframes flip-in { from { transform: perspective(900px) rotateY(-90deg); } to { transform: perspective(900px) rotateY(0); } }
  .word { font-family: var(--font-title); font-size: 34px; font-weight: 700; line-height: 1.15; overflow-wrap: anywhere; }
  .word.fr { font-size: 28px; }
  .word.back { font-size: 28px; }
  .listen { width: 52px; height: 52px; flex: none; border-radius: 999px; background: var(--surface-2); border: 0; display: grid; place-items: center; cursor: pointer; }
  .listen.sm { width: 44px; height: 44px; }
  .answer { display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap; }
  .fr-answer { font-size: 24px; font-weight: 700; line-height: 1.25; color: var(--ocre); overflow-wrap: anywhere; }
  .line { width: 48px; height: 2px; border-radius: 2px; background: var(--line); margin: 4px 0; }
  .example { display: flex; flex-direction: column; gap: 2px; text-align: center; width: 100%; }
  .ex-ro { font-size: 16px; font-weight: 600; }
  .ex-fr { font-size: 14px; }
  .md { display: flex; gap: 8px; align-items: flex-start; text-align: left; width: 100%; background: var(--surface-2); border-radius: 10px; padding: 8px 10px; }
  .md-badge { flex: none; font-size: 11px; font-weight: 700; color: var(--bg); background: var(--ocre); border-radius: 999px; padding: 1px 6px; }

  .bottom { display: flex; flex-direction: column; gap: 8px; padding: 8px 0 calc(8px + env(safe-area-inset-bottom)); }
  .bottom :global(.btn.secondary) { margin-top: 4px; }
  .grades { display: flex; gap: 8px; }
  /* Notation (audit UX) : fonds teintés pleins, sans contour, plats comme les boutons (Plat moderne). */
  .grade { flex: 1; min-width: 0; min-height: 64px; background: var(--surface-2); color: var(--text); border: 0; border-radius: 18px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; cursor: pointer;
    box-shadow: none; transition: transform .08s ease; }
  .grade:active { transform: scale(.96); }
  .grade.again { color: var(--faux-tx); background: var(--faux-bg); }
  .grade.hard { color: #ffbf80; background: #46301a; }
  .grade.good { color: var(--juste-tx); background: var(--juste-bg); }
  .grade.easy { color: var(--presque-tx); background: var(--presque-bg); }
  .g-label { font-size: 14px; font-weight: 700; }
  .g-when { font-size: 12px; opacity: .85; min-height: 1.2em; }

  .recall-in { width: 100%; max-width: 420px; min-height: 52px; border-radius: 12px; border: 1px solid var(--line); background: var(--bg); color: var(--text); font: inherit; font-size: 20px; padding: 0 14px; text-align: center; }
  .recall-in:focus { outline: none; border-color: var(--ocre); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ocre) 45%, transparent); }
  .result { width: 100%; border-radius: 10px; padding: 8px 10px; font-size: 14px; background: var(--surface-2); color: var(--text-2); }
  .result.juste { color: var(--juste-tx); background: var(--juste-bg); }
  .result.presque { color: var(--presque-tx); background: var(--presque-bg); }
  .result.faux { color: var(--faux-tx); background: var(--faux-bg); }

  .toast { position: fixed; left: 50%; bottom: calc(110px + env(safe-area-inset-bottom)); transform: translateX(-50%); background: var(--surface-2); border: 0; border-radius: 10px; padding: 10px 14px; font-size: 14px; max-width: 90vw; z-index: 5; }

  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 20; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 21; max-width: 560px; margin: 0 auto; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0; padding: 10px 20px calc(28px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 14px; }
  .sheet h1 { margin: 0; font-size: 24px; font-weight: 700; }
  .sheet p { margin: 0; font-size: 15px; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; }

  .end { display: flex; flex-direction: column; gap: 14px; min-height: calc(100dvh - 40px - env(safe-area-inset-top)); }
  .end-head { display: flex; align-items: center; gap: 14px; padding-top: 8px; }
  .end-title { display: flex; flex-direction: column; gap: 4px; }
  .end-title h1 { margin: 0; font-size: 26px; font-weight: 700; }
  .errors { display: flex; flex-direction: column; gap: 6px; padding: 12px 14px; }
</style>
