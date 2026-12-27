<script lang="ts">
  // Mini duel du jour (v0.35, VALIDÉ par Léo le 2026-12-17) : 5 questions relevées sur les mots du jour contre le mini boss
  // du jour, sans dialogue d'intro, musique « Hora espiègle » (tempo +12 % à la dernière question). 1 faute permise,
  // la 2e = perdu. Aucun cœur en jeu. XP pendant le duel, 15 lei à la victoire. Revanche illimitée, 5 nouvelles questions.
  import { t } from '../../i18n'
  import type { MessageKey } from '../../i18n'
  import { onDestroy, onMount } from 'svelte'
  import { loadReviewContext } from '../../db/review-data'
  import { beginDuel, loadDuelQuestions, readDuel, recordDuelAnswer, winDuel } from '../../db/duel-data'
  import { lossTrophee, winDuelTrophee, type TropheeUp } from '../../db/trophees-data'
  import TropheeGagne from '../trophees/TropheeGagne.svelte'
  import { DUEL_FAULTS, DUEL_QUESTIONS, duelXp, MINI_BOSS_BY_ID, type DuelQuestion } from '../../engine/duel'
  import { grade, normalize } from '../../engine/quiz'
  import { go } from '../router.svelte'
  import { answerFeedback, feedback } from '../sfx'
  import { canSpeak, speakTarget, stopSpeech } from '../speech'
  import { bossSprite, type BossMood } from '../voyage/assets'
  import { duckBossMusic, setBossRage, startBossMusic, stopBossMusic } from '../bossMusic'
  import { confetti, reducedMotion } from '../fx/confetti'
  import Cigogne from '../Cigogne.svelte'
  import { objetIcon } from '../coeurs/store'
  import Leu from '../lei/Leu.svelte'
  import { eclatPourTon } from '../../engine/verdict-fx'
  import { eclatVerdict } from '../fx/verdict'

  let round = $state(0)
  let boss = $state<{ id: string; name: string }>()
  let tomorrow = $state<string>()
  let qs = $state<DuelQuestion[]>([])
  let i = $state(0)
  let tryIndex = 0
  let faults = $state(0)
  let tropheeUps = $state<TropheeUp[]>()
  let streak = $state(0)
  let xp = $state(0)
  let lei = $state(0)
  let leiShown = $state(0)
  let marks = $state<('ok' | 'ko' | undefined)[]>([])
  let mood = $state<BossMood>('defi')
  let hit = $state(0)
  let flash = $state(0)
  let float = $state<{ n: number; id: number }>()
  let phase = $state<'load' | 'jeu' | 'gagne' | 'perdu' | 'vide'>('load')
  let typed = $state('')
  let placed = $state<number[]>([])
  let verdict = $state<'juste' | 'presque' | 'faux'>()
  let input = $state<HTMLInputElement>()
  let stamp = $state<HTMLElement>()

  let q = $derived<DuelQuestion | undefined>(qs[i])
  let hp = $derived(100 - (marks.filter((m) => m === 'ok').length / DUEL_QUESTIONS) * 100)

  async function start() {
    phase = 'load'
    const [ctx, s] = await Promise.all([loadReviewContext(), readDuel()])
    const b = MINI_BOSS_BY_ID.get(s.boss)
    if (!b) { phase = 'vide'; return }
    boss = b
    tomorrow = s.cycle[s.pos]
    if (s.won) { phase = 'gagne'; return }
    tryIndex = await beginDuel()
    qs = await loadDuelQuestions(ctx.items, new Set(ctx.cards.map((c) => c.itemId)))
    if (qs.length < DUEL_QUESTIONS) { phase = 'vide'; return }
    i = 0; faults = 0; streak = 0; xp = 0; marks = []; mood = 'defi'; verdict = undefined
    phase = 'jeu'
    round++
    void startBossMusic('apprendre')
    setBossRage(false)
    prep()
  }
  onMount(start)
  onDestroy(() => { stopBossMusic(); stopSpeech() })

  function prep() {
    typed = ''
    placed = []
    verdict = undefined
    const cur = qs[i]
    if (cur?.duel === 'dictee') setTimeout(() => { if (qs[i] === cur) listen() }, 350)
    if (i === DUEL_QUESTIONS - 1) setBossRage(true)
    setTimeout(() => input?.focus(), 50)
  }
  const listen = (slow = false) => { if (q) speakTarget(q.speak, { slower: slow }) }

  let ready = $derived(!!q && !verdict && (q.duel === 'ordre' ? placed.length > 0 : typed.trim().length > 0))

  async function validate() {
    if (!q || !ready) return
    const answer = q.duel === 'ordre' ? placed.map((k) => q!.tiles![k]).join(' ') : typed
    const v = q.duel === 'ordre' ? (normalize(answer) === normalize(q.answer) ? 'juste' : 'faux') : grade(q, answer)
    verdict = v
    const ok = v !== 'faux'
    marks[i] = ok ? 'ok' : 'ko'
    let gain = 0
    if (ok) {
      streak++
      gain = duelXp(streak, tryIndex)
      xp += gain
      mood = 'touche'
      hit++
      if (gain) float = { n: gain, id: i }
      setTimeout(() => { if (phase === 'jeu' && mood === 'touche') mood = 'defi' }, 700)
    } else {
      streak = 0
      faults++
      mood = 'moqueur'
      flash++
    }
    duckBossMusic()
    answerFeedback(v)
    await recordDuelAnswer(q, { correct: ok, presque: v === 'presque', answer, xp: gain })
  }

  async function next() {
    stopSpeech()
    if (faults > DUEL_FAULTS) return lose()
    if (i + 1 >= qs.length) return win()
    i++
    if (mood === 'moqueur') mood = 'defi'
    prep()
  }

  async function win() {
    stopBossMusic(0.3)
    mood = 'vaincu'
    lei = await winDuel()
    if (boss) tropheeUps = await winDuelTrophee(boss.id, faults)
    phase = 'gagne'
    feedback('victoire')
    leiShown = 0
    const step = () => { if (leiShown < lei) { leiShown++; setTimeout(step, reducedMotion() ? 0 : 45) } }
    setTimeout(step, 500)
    setTimeout(() => { if (!reducedMotion() && stamp) confetti(undefined, 90, ['#d63456', '#e9b872', '#f6eee4', '#8fc489']) }, 350)
  }
  function lose() {
    if (boss) void lossTrophee(boss.id)
    stopBossMusic(0.3)
    mood = 'moqueur'
    phase = 'perdu'
    feedback('echec')
  }
  const quit = () => go('accueil')

  function onKey(e: KeyboardEvent) {
    if (e.key !== 'Enter' || phase !== 'jeu') return
    e.preventDefault()
    if (verdict) next()
    else validate()
  }
  const kindLabel = (k: DuelQuestion['duel']) => t(`duel.kind.${k}` as MessageKey)
</script>

<svelte:window onkeydown={onKey} />

<section class="duel" class:gf={phase === 'jeu'}>
  {#if phase === 'jeu' && q && boss}
    <div class="top">
      <button class="close" aria-label={t('duel.quitter')} onclick={quit}>✕</button>
      <div class="pips" role="progressbar" aria-label={t('duel.questionAria', { n: i + 1, total: DUEL_QUESTIONS })} aria-valuemin="0" aria-valuemax={DUEL_QUESTIONS} aria-valuenow={i + 1}>
        {#each Array(DUEL_QUESTIONS) as _, k}<i class={marks[k] ?? ''} class:cur={k === i && !marks[k]}></i>{/each}
      </div>
      <div class="chances" aria-label={t('duel.chances', { n: DUEL_FAULTS + 1 - faults })}>
        {#each Array(DUEL_FAULTS + 1) as _, k}<b class:lost={k >= DUEL_FAULTS + 1 - faults}></b>{/each}
      </div>
    </div>

    <div class="arena">
      {#if streak >= 3}<span class="combo">{t('duel.combo', { n: streak })}</span>{/if}
      {#key hit}<img class="boss px" class:hit={hit > 0 && mood === 'touche'} src={bossSprite(boss.id, mood)} alt={boss.name} width="132" height="141" />{/key}
      {#if float}{#key float.id}<span class="float" aria-live="polite">{t('duel.xp', { n: float.n })}</span>{/key}{/if}
      <div class="hp" aria-hidden="true"><i style="width:{hp}%"></i></div>
      <span class="bname">{t('duel.nomDuel', { nom: boss.name })}</span>
    </div>
    {#key flash}<span class="edge" class:on={flash > 0}></span>{/key}

    {#key i}
      <div class="qcard">
        <span class="qk">{t(i === DUEL_QUESTIONS - 1 ? 'duel.questionDernier' : 'duel.question', { kind: kindLabel(q.duel), n: i + 1, total: DUEL_QUESTIONS })}</span>
        {#if q.duel === 'trous' && q.cloze}
          <p class="qp" lang="ro">{q.cloze.before}<span class="hole">{typed || ' '}</span>{q.cloze.after}</p>
          <span class="muted s13">{q.cloze.translation}</span>
        {:else if q.duel === 'dictee'}
          <div class="listen">
            {#if canSpeak()}
              <button class="big-listen" aria-label={t('duel.ecouter')} onclick={() => listen()}>
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>
              </button>
              <button class="slow" onclick={() => listen(true)}>{t('duel.lent')}</button>
            {:else}<p class="qp" lang="ro">{q.speak}</p>{/if}
          </div>
          {#if verdict}<span class="muted s13">{q.prompt}</span>{/if}
        {:else}
          <p class="qp">{q.prompt}</p>
        {/if}

        {#if q.duel === 'ordre'}
          <div class="line">
            {#each placed as k, pos}
              <button class="tile on" lang="ro" disabled={!!verdict} onclick={() => (placed = placed.filter((_, x) => x !== pos))}>{q.tiles![k]}</button>
            {:else}<span class="muted s13">{t('duel.touchezMots')}</span>{/each}
          </div>
          <div class="tiles">
            {#each q.tiles! as tile, k}<button class="tile" lang="ro" disabled={placed.includes(k) || !!verdict} onclick={() => (placed = [...placed, k])}>{tile}</button>{/each}
          </div>
        {:else}
          <input bind:this={input} class="inp" lang="ro" bind:value={typed} disabled={!!verdict} autocomplete="off" autocapitalize="off" spellcheck="false"
            placeholder={q.duel === 'dictee' ? t('duel.placeholderDictee') : t('duel.placeholderRo')} aria-label={t('duel.reponseAria')} />
        {/if}
      </div>
    {/key}

    <div class="grow"></div>
    {#if verdict}
      <div class="feedback {verdict}" role="status" use:eclatVerdict={eclatPourTon(verdict)}>
        <span class="v-title">{verdict === 'juste' ? t('duel.touche') : verdict === 'presque' ? t('duel.touchePresque') : faults > DUEL_FAULTS ? t('duel.deuxiemeFaute') : t('duel.faute')}</span>
        {#if verdict !== 'juste'}<span class="s14">{t('duel.reponse')} <b lang="ro">{q.answer}</b></span>{/if}
        <button class="btn block big" onclick={next}>{faults > DUEL_FAULTS || i + 1 >= qs.length ? t('duel.voirFin') : t('duel.continuer')}</button>
      </div>
    {:else}
      <button class="btn block big" disabled={!ready} onclick={validate}>{t('duel.valider')}</button>
    {/if}
  {:else if phase === 'gagne' && boss}
    <div class="end">
      <div class="duo">
        <span class="cg"><Cigogne humeur="hourra" taille={140} /></span>
        <img class="bs px" src={bossSprite(boss.id, 'vaincu')} alt={boss.name} width="130" height="139" />
        <span class="stamp" bind:this={stamp}>{t('duel.vaincu')}</span>
      </div>
      <h1>{t('duel.estVaincu', { nom: boss.name })}</h1>
      {#if xp || lei}
        <span class="muted">{faults ? t('duel.gagneAvec') : t('duel.gagneSans')}</span>
        <div class="rew">
          {#if xp}<span class="rw">{t('duel.xp', { n: xp })} <small>{t('duel.gagnesEnJouant')}</small></span>{/if}
          {#if lei}<span class="rw"><Leu size={24} />{t('duel.leiGagnes', { n: leiShown })}</span>{/if}
        </div>
      {:else}
        <span class="muted">{t('duel.dejaGagne')}</span>
      {/if}
      {#if tropheeUps?.length}<div class="tg-w"><TropheeGagne ups={tropheeUps} /></div>{/if}
      {#if tomorrow}
        <span class="tmrw muted s13"><img class="px sil" src={bossSprite(tomorrow)} alt="" width="30" height="32" />{t('duel.demain')}</span>
      {/if}
      <div class="grow"></div>
      <button class="btn block big" onclick={quit}>{t('duel.continuer')}</button>
    </div>
  {:else if phase === 'perdu' && boss}
    <div class="end">
      <div class="duo">
        <span class="cg"><Cigogne humeur="triste" taille={140} /></span>
        <img class="bs px" src={bossSprite(boss.id, 'moqueur')} alt={boss.name} width="130" height="139" />
      </div>
      <h1>{t('duel.emporte', { nom: boss.name })}</h1>
      <span class="muted">{xp ? `${t('duel.gardes', { n: xp })} ` : ''}{t('duel.revancheDonne')}</span>
      <span class="muted s13"><img class="px" src={objetIcon('coeur')} alt="" width="16" height="16" /> {t('duel.aucunCoeur')}</span>
      <div class="grow"></div>
      <button class="btn block big braise" onclick={start}>{t('duel.revanche')}</button>
      <button class="link" onclick={quit}>{t('duel.plusTard')}</button>
    </div>
  {:else if phase === 'vide'}
    <div class="end">
      <h1>{t('duel.videTitre')}</h1>
      <span class="muted">{t('duel.videTexte')}</span>
      <div class="grow"></div>
      <button class="btn block big" onclick={quit}>{t('duel.retour')}</button>
    </div>
  {/if}
</section>

<style>
  /* Palette « Fer du Zmeu » (VALIDÉE le 2026-12-17), sombre dans tous les thèmes. */
  .duel { --bg: #17120f; --surface: #221b17; --surface-2: #2d2420; --line: #3b302a; --text: #f6eee4; --text-2: #bbaa98;
    --d1: #3a1420; --d2: #1d0b10; --dk: #ff9db0; --dbar: #d63456;
    position: relative; display: flex; flex-direction: column; gap: 12px; color: var(--text);
    margin: -16px -16px calc(-1 * var(--focus-pb, 16px)); padding: 16px 16px calc(16px + var(--focus-pb, 0px)); min-height: 100dvh;
    background: radial-gradient(120% 60% at 50% 0%, var(--d1), var(--bg) 70%) var(--bg); }
  .top { display: flex; align-items: center; gap: 12px; }
  .close { width: 44px; height: 44px; border-radius: 999px; background: var(--surface); border: 0; color: var(--text-2); font-size: 18px; cursor: pointer; }
  .pips { flex: 1; display: flex; gap: 5px; }
  .pips i { flex: 1; height: 10px; border-radius: 5px; background: var(--surface-2); transition: background .25s; }
  .pips i.cur { box-shadow: inset 0 0 0 2px var(--ocre); }
  .pips i.ok { background: var(--juste); } .pips i.ko { background: var(--accent); }
  .chances { display: flex; gap: 5px; }
  .chances b { width: 18px; height: 18px; border-radius: 5px; background: var(--ocre); box-shadow: 0 2px 0 #7a5420; transition: transform .3s, background .3s; }
  .chances b.lost { background: var(--surface-2); box-shadow: none; transform: rotate(45deg) scale(.7); }
  .arena { position: relative; display: flex; flex-direction: column; align-items: center; padding-top: 4px; }
  .boss { image-rendering: pixelated; filter: drop-shadow(0 6px 0 rgba(0,0,0,.35)); }
  .boss.hit { animation: hit .4s; }
  @keyframes hit { 0% { filter: brightness(3); transform: translateX(0); } 30% { transform: translateX(-10px); } 60% { transform: translateX(8px); } 100% { filter: none; transform: none; } }
  .hp { width: 200px; height: 12px; background: #000; border: 2px solid #000; border-radius: 6px; overflow: hidden; margin-top: 6px; }
  .hp i { display: block; height: 100%; background: var(--dbar); transition: width .35s; }
  .bname { font-size: 13px; font-weight: 700; color: var(--dk); margin-top: 4px; }
  .combo { position: absolute; left: 4px; top: 24px; font-weight: 800; font-size: 18px; color: var(--ocre); transform: rotate(-8deg); }
  .float { position: absolute; top: 60px; font-weight: 800; font-size: 20px; color: var(--juste-tx, #a6e59b); animation: up .9s forwards; pointer-events: none; }
  @keyframes up { from { transform: translateY(0); opacity: 1; } to { transform: translateY(-50px); opacity: 0; } }
  .edge { position: fixed; inset: 0; pointer-events: none; z-index: 4; }
  .edge.on { animation: edge .5s; }
  @keyframes edge { 0%, 100% { box-shadow: inset 0 0 0 0 #ef5b4d; } 40% { box-shadow: inset 0 0 70px 12px #ef5b4d; } }
  .qcard { background: var(--surface); border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 10px; animation: qin .25s ease-out; }
  @keyframes qin { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
  .qk { font-size: 12px; font-weight: 700; color: var(--dk); text-transform: uppercase; letter-spacing: .04em; }
  .qp { margin: 0; font-family: var(--font-title); font-size: 21px; font-weight: 700; line-height: 1.35; }
  .hole { display: inline-block; min-width: 70px; border-bottom: 2px solid var(--ocre); color: var(--ocre); text-align: center; }
  .inp { width: 100%; box-sizing: border-box; background: var(--bg); border: 2px solid var(--line); color: var(--text); border-radius: 14px; padding: 14px; font: inherit; font-size: 17px; font-weight: 600; }
  .inp:focus { outline: none; border-color: var(--dk); }
  .listen { display: flex; gap: 12px; align-items: center; justify-content: center; }
  .big-listen { width: 72px; height: 72px; border-radius: 999px; background: var(--accent-btn); border: 0; display: grid; place-items: center; cursor: pointer; }
  .slow { width: 52px; height: 52px; border-radius: 999px; background: var(--surface-2); border: 0; color: var(--text-2); font-size: 12px; font-weight: 700; cursor: pointer; }
  .line { min-height: 54px; border-bottom: 2px dashed var(--line); display: flex; flex-wrap: wrap; gap: 6px; align-content: flex-start; padding-bottom: 8px; }
  .tiles { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
  .tile { min-height: 44px; padding: 0 13px; border-radius: 999px; background: transparent; color: var(--text); border: 1px solid var(--chip-line); font: inherit; font-size: 16px; font-weight: 600; cursor: pointer; }
  .tile.on { background: color-mix(in srgb, var(--dbar) 22%, var(--surface-2)); }
  .tile:disabled:not(.on) { opacity: .25; }
  .grow { flex: 1; }
  .big { min-height: 58px; font-size: 18px; }
  .feedback { margin: 0 -16px calc(-16px - var(--focus-pb, 0px)); padding-bottom: calc(16px + var(--focus-pb, 0px)); }
  .end { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 10px; min-height: calc(100dvh - 32px); padding-top: 24px; }
  .end h1 { margin: 6px 0 0; font-size: 28px; }
  .duo { position: relative; width: 300px; height: 180px; }
  .cg { position: absolute; left: 0; bottom: 0; }
  .bs { position: absolute; right: 6px; bottom: 0; image-rendering: pixelated; }
  .stamp { position: absolute; right: 0; top: 4px; font-weight: 800; font-size: 24px; color: var(--dbar); border: 4px solid var(--dbar); border-radius: 8px; padding: 2px 10px; transform: rotate(12deg); background: rgba(0,0,0,.35); animation: stamp .35s .35s both cubic-bezier(.3, 1.6, .5, 1); }
  @keyframes stamp { from { transform: rotate(12deg) scale(3); opacity: 0; } to { transform: rotate(12deg) scale(1); opacity: 1; } }
  .rew { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; margin: 6px 0; }
  .rw { display: inline-flex; align-items: center; gap: 8px; background: var(--surface); border-radius: 16px; padding: 12px 16px; font-weight: 800; font-size: 18px; }
  .rw small { font-weight: 500; font-size: 12px; color: var(--text-2); }
  .tmrw { display: inline-flex; align-items: center; gap: 8px; }
  .sil { filter: brightness(0) opacity(.55); }
  .px { image-rendering: pixelated; vertical-align: middle; }
  .link { min-height: 52px; background: none; border: 0; color: var(--text-2); font: inherit; font-size: 15px; cursor: pointer; }
  .muted { color: var(--text-2); } .s13 { font-size: 13px; } .s14 { font-size: 14px; }
  :global(.reduce-motion) .duel *, :global(.reduce-motion) .duel { animation: none !important; transition: none !important; }
  @media (prefers-reduced-motion: reduce) { .duel *, .duel { animation: none !important; transition: none !important; } }
</style>
