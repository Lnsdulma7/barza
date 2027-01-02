<script lang="ts">
  import Cible from '../Cible.svelte'
  import { getTargetLang } from '../../engine/langs'
  import { prenomJoueur } from '../compte/etat.svelte'
  import { t } from '../../i18n'
  import { allyShort } from '../../i18n/helpers'
  import { tx } from '../../engine/langs'
  // L3-L6 · Lecteur d'histoire (lot 18, VALIDÉ sur recos) : récit en Literata + bulles des alliés, page par page ;
  // écoute de la page (vitesse 1× ou 0,8×), français à la demande, mot touché = fiche et ajout aux révisions ;
  // puis 4 questions de compréhension et bilan (XP sur les bonnes réponses, lei à la 1re lecture, mots à ajouter).
  import { onDestroy, tick } from 'svelte'
  import { addStoryWords, finishStory, loadStoriesProgress, recordStoryAnswer, saveStoryPos, storyById, touchWord, wordStates, type WordState } from '../../db/histoires-data'
  import { collectEvents } from '../../db/xp-data'
  import { ALLIES } from '../../db/journey-data'
  import { oralOuvert } from '../../engine/offre'
  import { addableRefs, frNb, plain, prepareQuestions, sectionTitles, segments, shadowLines, wordCount, type Story, type StoryBlock } from '../../engine/histoires'
  import { startOfDay } from '../../engine/queue'
  import { scoreDay, dayKey } from '../../engine/xp'
  import { seededRng } from '../../engine/quiz'
  import Cigogne from '../Cigogne.svelte'
  import Leu from '../lei/Leu.svelte'
  import { go } from '../router.svelte'
  import { answerFeedback, feedback } from '../sfx'
  import { verdictTitle, type Title } from '../../engine/praise'
  import { canSpeak, speakTarget, stopSpeech } from '../speech'
  import { allySprite } from '../voyage/assets'
  import { rubyParts } from '../../engine/ruby-lookup'
  import { ALL_ITEMS, itemsReady } from './store'
  import { eclatPourTon } from '../../engine/verdict-fx'
  import { eclatVerdict } from '../fx/verdict'

  let { id: idRoute }: { id: string } = $props()
  // « id~v » : ouvert depuis une visite de Lire & parler, la flèche et le bouton final y ramènent.
  // svelte-ignore state_referenced_locally
  const [id, origine] = idRoute.split('~')
  const retourSub = origine === 'v' ? '' : 'histoires'
  const retourHref = origine === 'v' ? '#/lire' : '#/lire/histoires'

  // Les packs se chargent après le premier affichage : la fiche d'un mot attend qu'ils soient là.
  let itemsOk = $state(false)
  itemsReady.then(() => (itemsOk = true))
  // Un lecteur par histoire : App.svelte le recrée ({#key}) quand l'id change.
  // svelte-ignore state_referenced_locally
  const story: Story | undefined = storyById(id)

  // ————— Pages : un paragraphe de récit et les répliques qui le suivent —————
  const pages: number[][] = []
  story?.blocks.forEach((b, i) => {
    if (!b.who || !pages.length) pages.push([i])
    else pages[pages.length - 1].push(i)
  })

  let phase = $state<'lire' | 'questions' | 'bilan'>('lire')
  let page = $state(0)
  let showFr = $state(false)
  let slow = $state(false)
  let size = $state(Number(localStorage.getItem('barza.lire.taille') ?? 18))
  let touched = $state<string[]>([])
  let open = $state<{ key: string; block: number } | null>(null)
  let states = $state(new Map<string, WordState>())
  const learned = (ref?: string) => !!ref && states.get(ref) === 'apprise'
  let speaking = $state<number | null>(null)
  let playing = $state(false)
  let run = 0

  loadStoriesProgress().then(async (all) => {
    const p = story ? all[story.id] : undefined
    if (!story) return
    touched = p?.touched ?? []
    if (p && !p.doneAt && p.pos > 0) page = Math.min(pages.length - 1, pages.findIndex((g) => g.includes(Math.min(p.pos, story.blocks.length - 1))))
    states = await wordStates(Object.values(story.words).flatMap((w) => (w.ref ? [w.ref] : [])))
  })

  function cycleSize() {
    size = size >= 20 ? 16 : size + 2
    localStorage.setItem('barza.lire.taille', String(size))
  }

  // ————— Écoute —————
  function voiceOf(b: StoryBlock) {
    const a = b.who && b.who !== 'leo' ? ALLIES.get(b.who as never) : undefined
    return a?.voice ? { pitch: a.voice.pitch, rate: a.voice.rate, gender: a.voice.gender } : {}
  }
  async function waitEnd(mine: number) {
    await new Promise((r) => setTimeout(r, 400))
    while (mine === run && window.speechSynthesis?.speaking) await new Promise((r) => setTimeout(r, 150))
  }
  async function playPage() {
    if (!story) return
    if (playing) { stop(); return }
    const mine = ++run
    playing = true
    for (const i of pages[page]) {
      if (mine !== run) break
      speaking = i
      const v = voiceOf(story.blocks[i])
      speakTarget(plain(story.blocks[i].ro), { ...v, rate: (v.rate ?? 1) * (slow ? 0.8 : 1) })
      await waitEnd(mine)
      if (mine === run) await new Promise((r) => setTimeout(r, 300))
    }
    if (mine === run) { playing = false; speaking = null }
  }
  function stop() {
    run++
    playing = false
    speaking = null
    stopSpeech()
  }
  function replay() {
    stop()
    playPage()
  }
  onDestroy(stop)

  // ————— Mots touchés —————
  function tap(key: string, block: number) {
    open = { key, block }
    if (story && !touched.includes(key)) {
      touched = [...touched, key]
      touchWord(story.id, key)
    }
  }
  async function addNow(ref: string) {
    await addStoryWords([ref])
    states = new Map(states).set(ref, 'prioritaire')
    feedback('juste')
  }

  async function next() {
    if (!story) return
    stop()
    open = null
    if (page < pages.length - 1) {
      page++
      saveStoryPos(story.id, pages[page][0])
      await tick()
      document.getElementById(`p${page}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else {
      saveStoryPos(story.id, story.blocks.length)
      startQuestions()
    }
  }

  // ————— Questions (L5) —————
  let qs = $state<ReturnType<typeof prepareQuestions>>([])
  let qi = $state(0)
  let picked = $state<number | null>(null)
  let results = $state<boolean[]>([])
  let qTitle = $state<Title | undefined>()
  let qStreak = 0
  let since = new Date()
  let shownAt = Date.now()

  function startQuestions() {
    if (!story) return
    qs = prepareQuestions(story, seededRng(Date.now()))
    qi = 0
    picked = null
    results = []
    since = new Date()
    shownAt = Date.now()
    phase = 'questions'
    window.scrollTo(0, 0)
  }
  async function choose(i: number) {
    if (!story || picked !== null) return
    picked = i
    const q = qs[qi]
    const ok = i === q.answer
    results = [...results, ok]
    qStreak = ok ? qStreak + 1 : 0
    qTitle = verdictTitle(ok ? 'juste' : 'faux', qStreak)
    answerFeedback(ok ? 'juste' : 'faux', qTitle.tone)
    await recordStoryAnswer(story, qi, { correct: ok, answer: q.options[i], expected: q.options[q.answer], ms: Date.now() - shownAt })
  }
  async function nextQuestion() {
    if (qi < qs.length - 1) {
      qi++
      picked = null
      shownAt = Date.now()
      window.scrollTo(0, 0)
    } else await finish()
  }

  // ————— Bilan (L6) —————
  let xp = $state(0)
  let lei = $state(0)
  let choice = $state(new Set<string>())
  let added = $state(0)
  let good = $derived(results.filter(Boolean).length)
  let refs = $derived(story ? addableRefs(story, touched) : [])

  async function finish() {
    if (!story) return
    const r = await finishStory(story, good)
    lei = r.lei
    const day = dayKey(since)
    const awards = scoreDay((await collectEvents(undefined, startOfDay(since))).filter((e) => dayKey(e.at) === day))
    xp = awards.filter((a) => a.event.at >= since && a.event.exercise?.startsWith(`hist:${story.id}#`)).reduce((n, a) => n + a.xp, 0)
    states = await wordStates(refs)
    choice = new Set(refs.filter((r) => states.get(r) === 'aucune' || states.get(r) === 'nouvelle'))
    phase = 'bilan'
    feedback('fin')
    window.scrollTo(0, 0)
  }
  function toggle(ref: string) {
    const c = new Set(choice)
    if (c.has(ref)) c.delete(ref)
    else c.add(ref)
    choice = c
  }
  async function addChosen() {
    added = await addStoryWords([...choice])
    const m = new Map(states)
    for (const r of choice) m.set(r, 'prioritaire')
    states = m
    choice = new Set()
  }
  function reread() {
    page = 0
    phase = 'lire'
    window.scrollTo(0, 0)
  }
  const nameOf = (b: StoryBlock): string => b.name ?? (b.who === 'leo' ? (prenomJoueur() ?? t('profil.nom')) : allyShort(b.who ?? ''))
  // Titres calculés page par page : une page qui commence par des répliques rouvre une partie.
  const titles = new Map<number, string>()
  if (story) for (const g of pages) for (const [k, v] of sectionTitles(g.map((i) => story.blocks[i]), nameOf)) titles.set(g[k], v)
</script>

<!-- Texte d'un bloc : mots touchables, avec leurs furigana en japonais, puis le romaji du bloc entier. -->
{#snippet texte(b: StoryBlock, bi: number)}
  {@const segs = segments(b.ro)}
  {@const rubies = rubyParts(plain(b.ro), segs.map((x) => x.t))}
  {#each segs as seg, k}
    {#if seg.key}
      <button class="w" class:k={learned(story?.words[seg.key]?.ref)} class:open={open?.key === seg.key && open.block === bi} onclick={() => tap(seg.key!, bi)}><Cible text={seg.t} ruby={rubies[k]} part="texte" inline /></button>
    {:else}<Cible text={seg.t} ruby={rubies[k]} part="texte" inline />{/if}
  {/each}
  <Cible text={plain(b.ro)} part="romaji" />
{/snippet}

{#if !story}
  <section class="card"><p>{t('lecteur.inexistante')}</p><a href={retourHref}>{t('lecteur.retourHistoires')}</a></section>
{:else if phase === 'lire'}
  <section class="reader" style={`--read-size: ${size}px`}>
    <header class="top">
      <a href={retourHref} class="round" aria-label={t('lecteur.retourHistoires')}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
      </a>
      <div class="titles">
        <h1 lang={getTargetLang()}><Cible text={story.title} part="texte" inline /></h1>
        <span class="muted s12">{t('lecteur.sousTitre', { niveau: story.level, lieu: tx(story.where), n: page + 1, total: pages.length })}</span>
      </div>
      <button class="round aa" onclick={cycleSize} aria-label={t('lecteur.tailleAria', { n: size })}>{t('lecteur.aa')}</button>
    </header>
    <div class="progress" aria-hidden="true"><span style={`width: ${Math.round((100 * (page + 1)) / pages.length)}%`}></span></div>

    <div class="text">
      {#each pages.slice(0, page + 1) as g, pi}
        <div class="page" id={`p${pi}`}>
          {#each g as bi}
            {@const b = story.blocks[bi]}
            {#if titles.has(bi)}<h2 class="sec" class:talk={!!b.who}>{titles.get(bi)}</h2>{/if}
            {#if !b.who}
              <p lang={getTargetLang()} class="para" class:on={speaking === bi || (pi === page && speaking === null && pi > 0 && bi === g[0])}>
                {@render texte(b, bi)}
                {#if showFr}<span class="fr">{frNb(b.fr)}</span>{/if}
              </p>
            {:else}
              {@const right = b.who === 'leo'}
              <div class="line" class:right>
                <div class="who">
                  {#if b.who !== 'leo' && ALLIES.has(b.who as never)}
                    <img src={allySprite(b.who as never, speaking === bi ? 'parle' : b.mood ?? 'content')} alt="" width="38" height="41" />
                  {:else}
                    <span class="init" class:leo={b.who === 'leo'} aria-hidden="true">{nameOf(b).slice(0, 1)}</span>
                  {/if}
                  <span>{nameOf(b)}</span>
                </div>
                <div class="bubble" class:on={speaking === bi}>
                  <span lang={getTargetLang()}>
                    {@render texte(b, bi)}
                  </span>
                  {#if showFr}<span class="fr">{frNb(b.fr)}</span>{/if}
                </div>
              </div>
            {/if}
          {/each}
        </div>
      {/each}
      {#if page === 0}
        <p class="hint muted s13">{t('lecteur.indice')}</p>
      {/if}
      {#if story.region && page === pages.length - 1}
        <p class="md s13"><b>{story.region.code.toUpperCase()}</b> {tx(story.region.note)}</p>
      {/if}
    </div>

    <div class="player">
      {#if canSpeak()}
        <button class="ghost" onclick={replay} aria-label={t('lecteur.reecouterPage')}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
        </button>
        <button class="play" onclick={playPage} aria-label={playing ? t('lecteur.pause') : t('lecteur.ecouterPage')}>
          {#if playing}
            <svg width="22" height="22" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>
          {:else}
            <svg width="22" height="22" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>
          {/if}
        </button>
        <button class="chip" aria-pressed={slow} onclick={() => (slow = !slow)} aria-label={t('lecteur.vitesse')}>{slow ? '0,8×' : '1×'}</button>
      {/if}
      <span class="grow"></span>
      <button class="chip" aria-pressed={showFr} onclick={() => (showFr = !showFr)} aria-label={t('lecteur.afficherFr')}>FR</button>
      <button class="btn suite" onclick={next}>{page < pages.length - 1 ? t('lecteur.suite') : t('lecteur.questions')}</button>
    </div>
  </section>

  {#if open}
    {@const w = story.words[open.key]}
    {@const it = itemsOk && w?.ref ? ALL_ITEMS.get(w.ref) : undefined}
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <div class="veil" onclick={() => (open = null)}></div>
    <div class="sheet" role="dialog" aria-label={t('lecteur.motAria', { mot: open.key })}>
      <span class="grip" aria-hidden="true"></span>
      <div class="sh-head">
        <span class="sh-w" lang={getTargetLang()}><Cible text={segments(`[${open.key}]`)[0].t} ruby={w?.ruby} inline /></span>
        {#if canSpeak()}
          <button class="round" aria-label={t('commun.ecouter')} onclick={() => speakTarget(open!.key, { rate: slow ? 0.8 : 1 })}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>
          </button>
        {/if}
      </div>
      <span class="sh-fr">{frNb(w?.fr ?? '')}</span>
      {#if it}
        <div class="sh-base">
          <span class="label">{t('lecteur.formeBase')}</span>
          <span lang={getTargetLang()}><b><Cible text={it.text} inline /></b></span>
          <span class="muted s13">{frNb(it.fr)}</span>
          {#if it.region}<span class="s12"><b class="mdtag">MD</b> {tx(it.region.note)}</span>{/if}
        </div>
        {@const st = states.get(it.id) ?? 'aucune'}
        {#if st === 'apprise'}
          <span class="in">{t('lecteur.dejaRevisions')}</span>
        {:else if st === 'prioritaire'}
          <span class="in">{t('lecteur.ajoute')}</span>
        {:else}
          <button class="btn block big" onclick={() => addNow(it.id)}>{st === 'nouvelle' ? t('lecteur.reviserPriorite') : t('lecteur.ajouterRevisions')}</button>
          <span class="muted s12 c">{st === 'nouvelle' ? t('lecteur.attendDeja') : t('lecteur.ajouterFin')}</span>
        {/if}
      {:else}
        <span class="muted s12">{t('lecteur.sansCarte')}</span>
      {/if}
    </div>
  {/if}
{:else if phase === 'questions'}
  {@const q = qs[qi]}
  <section class="quest">
    <header class="top">
      <button class="round" aria-label={t('lecteur.revenirLecture')} onclick={() => (phase = 'lire')}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
      </button>
      <div class="titles"><h1 lang={getTargetLang()}><Cible text={story.title} part="texte" inline /></h1><span class="muted s12">{t('lecteur.questionN', { n: qi + 1, total: qs.length })}</span></div>
    </header>
    <div class="steps" aria-hidden="true">
      {#each qs as _, i}<span class:ok={results[i] === true} class:ko={results[i] === false} class:cur={i === qi && results[i] === undefined}></span>{/each}
    </div>
    <div class="ask">
      <img src={allySprite(story.ally, 'pensif')} alt="" width="56" height="60" />
      <div class="ask-b"><span lang={getTargetLang()} class="ask-q"><Cible text={q.q} inline /></span><span class="muted s13">{frNb(q.fr)}</span></div>
    </div>
    <div class="opts" role="radiogroup" aria-label={t('lecteur.reponsesAria')}>
      {#each q.options as o, i}
        <button role="radio" aria-checked={picked === i} class="opt" class:good={picked !== null && i === q.answer} class:bad={picked === i && i !== q.answer} disabled={picked !== null && picked !== i && i !== q.answer} onclick={() => choose(i)}>
          <span lang={getTargetLang()}><Cible text={o} inline /></span>
          {#if picked !== null && i === q.answer}<span class="tick" aria-hidden="true">✓</span>{/if}
        </button>
      {/each}
    </div>
    {#if picked !== null}
      <span class="grow"></span>
      <div class="feedback" class:faux={picked !== q.answer} class:excellent={picked === q.answer && qTitle?.tone === 'excellent'} role="status" use:eclatVerdict={eclatPourTon(picked === q.answer ? (qTitle?.tone ?? 'juste') : 'faux')}>
        <span class="v-title" lang={qTitle?.lang}>{qTitle?.text}</span>
        <span lang={getTargetLang()}><Cible text={q.proof} cadre={(s) => `« ${s} »`} inline /></span>
        <span class="muted s12">{t('lecteur.phraseProuve')}</span>
        <button class="btn block big" onclick={nextQuestion}>{qi < qs.length - 1 ? t('lecteur.continuer') : t('lecteur.voirBilan')}</button>
      </div>
    {/if}
  </section>
{:else}
  <section class="bilan">
    <div class="b-head">
      <Cigogne humeur={good === qs.length ? 'fiere' : good >= qs.length / 2 ? 'contente' : 'encourage'} taille={84} />
      <div class="col">
        <span class="label">{t('lecteur.terminee')}</span>
        <span class="b-t" lang={getTargetLang()}><Cible text={story.title} part="texte" inline /></span>
        <span class="muted s14">{t('lecteur.bilanQuestions', { n: good, total: qs.length, mots: wordCount(story) })}</span>
      </div>
    </div>
    <div class="frise" aria-hidden="true"></div>
    <div class="gains">
      <div class="gain"><span class="g-n xp">{t('lecteur.xp', { n: xp })}</span><span class="muted s12">{xp ? t('lecteur.xpBonnes') : t('lecteur.xpAucun')}</span></div>
      <div class="gain"><span class="g-n"><Leu size={22} /> {t('lecteur.lei', { n: lei })}</span><span class="muted s12">{lei ? t('lecteur.premiereLecture') : t('lecteur.dejaLue')}</span></div>
    </div>
    {#if oralOuvert()}
    <a class="rep" href={`#/lire/repeter/${encodeURIComponent(story.id)}`}>
      <span class="rmic" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg></span>
      <span class="col"><span class="r-t">{t('lecteur.repeter')}</span><span class="muted s13">{t('lecteur.repeterSous', { n: shadowLines(story).length })}</span><span class="muted s12">{t('lecteur.repeterPrive')}</span></span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
    </a>
    {/if}
    <div class="words">
      <span class="label">{t('lecteur.motsTouches', { n: touched.length })}</span>
      {#if !touched.length}
        <span class="muted s13">{t('lecteur.aucunMot')}</span>
      {/if}
      {#each touched as k}
        {@const w = story.words[k]}
        {@const it = itemsOk && w?.ref ? ALL_ITEMS.get(w.ref) : undefined}
        <div class="wrow">
          <span class="col"><b lang={getTargetLang()}><Cible text={it?.text ?? k} inline /></b><span class="muted s13">{it?.fr ?? w?.fr}</span></span>
          {#if !it}
            <span class="muted s12">{t('lecteur.sansCarteCourt')}</span>
          {:else if states.get(it.id) === 'apprise' || states.get(it.id) === 'prioritaire'}
            <span class="muted s12">{states.get(it.id) === 'apprise' ? t('lecteur.dansCartes') : t('lecteur.ajouteCourt')}</span>
          {:else}
            <button class="box" role="checkbox" aria-checked={choice.has(it.id)} aria-label={t('lecteur.ajouterAria', { mot: it.text })} onclick={() => toggle(it.id)}>{choice.has(it.id) ? '✓' : ''}</button>
          {/if}
        </div>
      {/each}
    </div>
    <span class="grow"></span>
    {#if added}<p class="in" role="status">{t('lecteur.ajoutes', { n: added })}</p>{/if}
    {#if choice.size}
      <button class="btn block big" onclick={addChosen}>{t('lecteur.ajouterN', { n: choice.size })}</button>
    {:else}
      <button class="btn block big" onclick={() => go('lire', retourSub)}>{t('lecteur.autres')}</button>
    {/if}
    <button class="link" onclick={reread}>{t('lecteur.relire')}</button>
  </section>
{/if}


<style>
  .s12 { font-size: 12.5px; } .s13 { font-size: 13px; } .s14 { font-size: 14px; }
  .grow { flex: 1; }
  .col { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .label { font-size: 13px; font-weight: 700; color: var(--text-2); }
  .round { width: 44px; height: 44px; flex: none; display: grid; place-items: center; border-radius: 999px; background: var(--surface); border: 0; color: var(--text); cursor: pointer; text-decoration: none; }
  .aa { font-size: 13px; font-weight: 700; color: var(--text-2); }
  .top { display: flex; align-items: center; gap: 10px; }
  .titles { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .titles h1 { margin: 0; font-size: 20px; line-height: 1.2; }
  .progress { height: 5px; background: var(--surface); border-radius: 99px; overflow: hidden; margin-top: 8px; }
  .progress span { display: block; height: 100%; background: var(--ocre); border-radius: 99px; transition: width .3s; }

  .reader { display: flex; flex-direction: column; min-height: calc(100dvh - 40px - env(safe-area-inset-top)); }
  .text { flex: 1; padding: 22px 2px 120px; display: flex; flex-direction: column; gap: 22px; }
  .page { display: flex; flex-direction: column; gap: 22px; scroll-margin-top: 12px; }
  .para { margin: 0; font-family: 'Literata', Georgia, serif; font-size: var(--read-size); line-height: 1.75; letter-spacing: .005em; color: var(--text); padding-left: 16px; }
  .para.on { padding: 6px 10px 6px 13px; background: rgba(233, 184, 114, .1); border-radius: 10px; }
  .fr { display: block; margin-top: 6px; font-family: var(--font-text); font-size: 14px; line-height: 1.45; color: var(--text-2); }
  .w { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; border-bottom: 1.5px dotted var(--text-2); }
  .w.k { color: var(--ocre); border-bottom-color: var(--ocre); }
  .w.open { background: var(--ocre); color: var(--bg); border-radius: 4px; border-bottom-color: transparent; padding: 0 3px; }
  .line { display: flex; gap: 8px; align-items: flex-start; }
  .line.right { flex-direction: row-reverse; }
  .who { width: 50px; flex: none; display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 10.5px; color: var(--text-2); text-align: center; }
  .who img { image-rendering: pixelated; }
  .init { width: 38px; height: 38px; border-radius: 99px; background: var(--surface-2); border: 0; display: grid; place-items: center; font-weight: 700; color: var(--text); }
  .init.leo { background: var(--accent-btn); border-color: var(--accent-btn); color: #fff; }
  .bubble { flex: 1; min-width: 0; background: var(--surface-2); border: 0; border-radius: 18px; padding: 10px 13px; font-size: 16px; line-height: 1.5; }
  .line.right .bubble { background: var(--surface); }
  .bubble.on { background: var(--sel-bg); }
  .hint { margin: 0; padding-left: 16px; }
  .sec { margin: 0 0 -10px; padding-left: 16px; font-family: var(--font-text); font-size: 13px; font-weight: 700; color: var(--text-2); display: flex; align-items: center; gap: 8px; }
  .sec::after { content: ''; flex: 1; height: 1px; background: var(--line); }
  .sec.talk { padding-left: 0; color: var(--ocre); }
  .md { margin: 0; padding: 10px 12px; background: var(--surface); border-radius: 10px; color: var(--text-2); }
  .md b, .mdtag { color: var(--ocre); font-size: 11px; letter-spacing: .04em; }
  .player { position: fixed; left: 12px; right: 12px; bottom: calc(10px + env(safe-area-inset-bottom)); max-width: 616px; margin: 0 auto; background: var(--surface); border: 0; border-radius: 18px; padding: 8px; display: flex; align-items: center; gap: 8px; box-shadow: 0 8px 24px rgba(0, 0, 0, .35); }
  .ghost { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; cursor: pointer; }
  .play { width: 52px; height: 52px; flex: none; display: grid; place-items: center; border-radius: 99px; background: var(--accent-btn); border: 0; cursor: pointer; box-shadow: none; transition: transform .08s ease; }
  .play:active { transform: scale(.94); }
  .chip { min-height: 36px; min-width: 44px; font-size: 13px; font-weight: 700; color: var(--text-2); background: none; border: 0; border-radius: 99px; padding: 0 10px; cursor: pointer; }
  .chip[aria-pressed='true'] { color: var(--text); background: var(--sel-bg); }
  .suite { min-height: 48px; padding: 0 16px; }

  .veil { position: fixed; inset: 0; background: rgba(10, 7, 5, .55); z-index: 20; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 21; max-width: 640px; margin: 0 auto; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 20px 0 0; padding: 10px 20px calc(22px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 12px; }
  .grip { width: 40px; height: 4px; border-radius: 99px; background: var(--line); align-self: center; }
  .sh-head { display: flex; align-items: center; gap: 10px; }
  .sh-w { flex: 1; font-family: var(--font-title); font-size: 26px; font-weight: 700; }
  .sh-fr { font-size: 17px; }
  .sh-base { background: var(--surface-2); border-radius: 10px; padding: 10px 12px; display: flex; flex-direction: column; gap: 3px; }
  .big { min-height: 56px; font-family: var(--font-title); font-size: 18px; font-weight: 700; }
  .c { text-align: center; }
  .in { margin: 0; font-size: 14px; font-weight: 600; color: var(--juste); text-align: center; }

  .quest, .bilan { display: flex; flex-direction: column; gap: 14px; min-height: calc(100dvh - 40px - env(safe-area-inset-top)); padding-bottom: env(safe-area-inset-bottom); }
  .steps { display: flex; gap: 6px; }
  .steps span { flex: 1; height: 6px; border-radius: 99px; background: var(--surface); }
  .steps .ok { background: var(--juste); } .steps .ko { background: var(--accent); } .steps .cur { background: var(--ocre); }
  .ask { display: flex; gap: 12px; align-items: flex-end; margin-top: 8px; }
  .ask img { image-rendering: pixelated; flex: none; }
  .ask-b { flex: 1; background: var(--surface-2); border-radius: 18px; padding: 12px 14px; display: flex; flex-direction: column; gap: 4px; }
  .ask-q { font-size: 18px; font-weight: 700; line-height: 1.35; }
  .opts { display: flex; flex-direction: column; gap: 10px; }
  .opt { display: flex; align-items: center; gap: 10px; text-align: left; min-height: 52px; background: var(--surface); border: 0; border-radius: 10px; padding: 12px 14px; font-size: 16px; cursor: pointer; color: var(--text); }
  .opt span:first-child { flex: 1; }
  .opt.good { border-color: transparent; background: color-mix(in srgb, var(--juste) 24%, var(--surface)); color: var(--juste); font-weight: 600; }
  .opt.bad { border-color: transparent; background: color-mix(in srgb, var(--accent) 22%, var(--surface)); color: var(--accent-soft); }
  .opt:disabled { opacity: .55; cursor: default; }
  .tick { width: 22px; height: 22px; border-radius: 99px; background: var(--juste); color: var(--bg); display: grid; place-items: center; font-size: 13px; font-weight: 800; }

  .b-head { display: flex; gap: 14px; align-items: center; padding-top: 10px; }
  .b-t { font-family: var(--font-title); font-size: 24px; font-weight: 700; }
  .gains { display: flex; gap: 10px; }
  .gain { flex: 1; background: var(--surface); border: 0; border-radius: 10px; padding: 12px; display: flex; flex-direction: column; }
  .g-n { font-family: var(--font-title); font-size: 24px; font-weight: 700; display: flex; align-items: center; gap: 6px; }
  .g-n.xp { color: var(--ocre); }
  .words { display: flex; flex-direction: column; }
  .wrow { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--line); }
  .box { width: 28px; height: 28px; flex: none; border-radius: 10px; border: 2px solid var(--line); background: none; color: var(--bg); font-weight: 800; cursor: pointer; }
  .box[aria-checked='true'] { background: var(--ocre); border-color: var(--ocre); }
  .link { background: none; border: 0; color: var(--text-2); font-size: 14px; padding: 10px; text-decoration: underline; cursor: pointer; }
  .rep { display: flex; align-items: center; gap: 12px; background: var(--surface-2); border: 0; border-radius: 18px; padding: 14px; color: var(--text); text-decoration: none; }
  .rmic { width: 48px; height: 48px; flex: none; border-radius: 99px; background: var(--accent-btn); display: grid; place-items: center; }
  .r-t { font-family: var(--font-title); font-size: 18px; font-weight: 700; }
</style>
