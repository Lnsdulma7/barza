<script lang="ts">
  // A0 · Accueil (maquettes validées A0-xp, A0-atteint, A0-gel du lot 8) : objectif du jour en XP,
  // série et gels (bleu givre), cigogne, « Session du jour ». v0.12 : étape du voyage (A0-voyage, lot 9).
  import { liveQuery } from 'dexie'
  import { newStartedToday, queueStats } from '../../engine/queue'
  import { loadReviewContext } from '../../db/review-data'
  import { dayKey, STREAK_MIN_XP } from '../../engine/xp'
  import Cigogne from '../Cigogne.svelte'
  import { go } from '../router.svelte'
  import { GIVRE, xpLive } from '../xp/store'
  import StageStrip from '../voyage/StageStrip.svelte'
  import { feedback } from '../sfx'
  import FeteCard from '../fetes/FeteCard.svelte'
  import { fetesLive } from '../fetes/store'
  import CoeursLigne from '../coeurs/CoeursLigne.svelte'
  import { heartsLive, hhmm, objetIcon } from '../coeurs/store'
  import { readPaused } from '../coeurs/paused'
  import CarteJeu from '../minijeu/CarteJeu.svelte'
  import Chemin from '../jour/Chemin.svelte'
  import { cheminLive } from '../jour/store'
  import { JOUR_DUE_MAX, JOUR_NEW } from '../../engine/jour'
  import { onMount } from 'svelte'
  import { inventoryLive } from '../objets/session.svelte'
  import { drink, syncChests } from '../../db/objets-data'
  import { syncSucces } from '../../db/succes-data'
  import { count, PLUME_GAIN } from '../../engine/objets'

  const ctx = liveQuery(() => loadReviewContext())
  const xp = xpLive()
  const fetes = fetesLive()
  let fete = $derived($fetes?.pending)

  let counts = $derived.by(() => {
    const c = $ctx
    if (!c) return { due: 0, fresh: 0 }
    const now = new Date()
    const s = queueStats(c.cards, now, { newPerDay: c.settings.newPerDay, newStartedToday: newStartedToday(c.todayLog, now), liveItems: c.liveItems })
    return { due: s.due, fresh: s.newToday }
  })
  // Chemin du jour (maquettes G1-G4) : session du jour → 2 leçons → quiz mélangé.
  const chemin = cheminLive()
  let step = $derived($chemin?.step ?? 'jour')
  let jourSub = $derived([counts.due ? `${Math.min(counts.due, JOUR_DUE_MAX)} à revoir` : '', `${JOUR_NEW} mots`].filter(Boolean).join(' · '))
  let today = $derived($xp?.today ?? 0)
  let goal = $derived($xp?.goal ?? 400)
  let reached = $derived(today >= goal)
  let streak = $derived($xp?.streak)
  // Cœurs (v0.13, maquettes H0 et H5) : pause des exercices quand il n'y a plus de cœur ni d'essai de récupération.
  let h = $derived($heartsLive)
  let pause = $derived(!!h && h.count <= 0 && h.tries <= 0)
  const paused = readPaused()
  const pausedFem = paused?.label === 'leçon'
  // v0.14 : coffres à ouvrir (boss, étapes, 7 jours de série) et plume de résurrection pendant la pause.
  let inv = $derived($inventoryLive)
  let chest = $derived(inv.coffres[0])
  let plumes = $derived(count(inv, 'plume'))
  // v0.15 : badges déjà mérités donnés en silence à l'ouverture (la fin d'exercice ne montre que les nouveaux).
  onMount(() => { void syncChests().then(() => syncSucces()) })
  async function plume() {
    if ((await drink('plume')) !== undefined) feedback('objectif')
  }

  // Bandeau « gel utilisé » / « nouvelle série » : une fois par jour, refermable.
  const noticeKey = `barza.bandeau.${dayKey(new Date())}`
  let noticeClosed = $state(localStorage.getItem(noticeKey) === '1')
  let notice = $derived(!noticeClosed && streak && (streak.yesterday === 'gel' || streak.yesterday === 'perdue') ? streak.yesterday : null)
  function closeNotice() {
    // Son de givre au geste de l'utilisateur (le navigateur bloque le son à l'ouverture de l'app).
    if (notice === 'gel') feedback('gel')
    localStorage.setItem(noticeKey, '1')
    noticeClosed = true
  }

  const now = new Date()
  const greet = now.getHours() < 12 ? 'Bună dimineața' : now.getHours() < 18 ? 'Bună ziua' : 'Bună seara'
  const dateLabel = now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, (c) => c.toUpperCase())

  // Anneau (maquette : rayon 46, trait 12).
  const R = 46
  const C = 2 * Math.PI * R
  let arc = $derived(Math.min(1, today / goal) * C)

  // Bulle de Barza : elle guide vers l'étape suivante du chemin du jour, avec un bouton direct.
  let nudge = $derived<{ ro: string; fr: string; label: string; go: () => void } | null>(
    step === 'apprendre' ? { ro: 'Bravo! Acum, puțină gramatică?', fr: 'Bravo ! Un peu de grammaire, maintenant ?', label: 'Aller à Apprendre', go: () => go('apprendre') }
    : step === 'quiz' ? { ro: 'Un quiz scurt, ca să fixăm tot?', fr: 'Un petit quiz pour tout fixer ?', label: 'Lancer le quiz', go: () => go('reviser', 'quiz') }
    : null,
  )
  let bubble = $derived(
    step === 'fini' ? ['Gata pe azi! Ne vedem mâine.', 'C’est bon pour aujourd’hui ! À demain.']
    : nudge ? [nudge.ro, nudge.fr]
    : reached ? ['Gata pe azi!', 'C’est bon pour aujourd’hui !']
    : fete ? [`${fete.fete.salut.ro}`, fete.fete.salut.fr]
    : notice === 'perdue' ? ['Bine ai revenit!', 'Content de te revoir !']
    : today > 0 ? ['Hai, încă puțin!', 'Allez, encore un peu !']
    : ['Hai, începem!', 'Allez, on commence !'],
  )
  function startSession() {
    // Fête en attente (v0.13) : la session du jour commence par elle.
    if (fete) go('accueil', `fete/${fete.key}`)
    else go('accueil', 'jour')
  }
</script>

<section class="home">
  <div class="head">
    <div class="hello">
      <span class="muted s13">{dateLabel}</span>
      <h1 lang="ro">{greet}, Léo</h1>
    </div>
    {#if streak}
      <div class="pills">
        <a class="pill" href="#/accueil/calendrier" class:hi={streak.todayValidated} aria-label="Série de {streak.streak} jour{streak.streak > 1 ? 's' : ''} : ouvrir le calendrier">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="var(--flamme)" d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z"/><path fill="var(--flamme-coeur)" d="M12 11c.6 2 3 3 3 6a3 3 0 0 1-6 0c0-1.5 1-2.5 1.5-3 .2 1 .8 1.5 1.5 1.5 0-2-.6-3 0-4.5z"/></svg>{streak.streak}
        </a>
        {#if h}
          <a class="pill" href="#/profil/coeurs" aria-label="{h.count} cœur{h.count > 1 ? 's' : ''} : ouvrir le sac">
            <img src={objetIcon(h.count > 0 ? 'coeur' : 'coeur-vide')} alt="" width="16" height="16" class="px" />{h.count}
          </a>
        {/if}
      </div>
    {/if}
  </div>
  <div class="frise" aria-hidden="true"></div>

  {#if notice && streak}
    <div class="notice" class:gel={notice === 'gel'} role="status">
      {#if notice === 'gel'}
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={GIVRE} stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3 7l18 10M21 7L3 17"/></svg>
        <span class="n-txt"><span class="n-t">Un gel a protégé ta série</span>
          <span class="muted s13">Tu n’as pas pratiqué hier : un gel s’est utilisé tout seul. Ta série de {streak.streak} jour{streak.streak > 1 ? 's' : ''} continue. Il t’en reste {streak.freezes + streak.boughtLeft}.</span></span>
      {:else}
        <span class="n-txt"><span class="n-t">Nouvelle série, c’est reparti</span>
          <span class="muted s13">Ton record reste à {streak.record} jour{streak.record > 1 ? 's' : ''}. La série se valide dès {STREAK_MIN_XP} XP, et un gel se gagne au 7e jour.</span></span>
      {/if}
      <button class="n-close" aria-label="Fermer" onclick={closeNotice}>×</button>
    </div>
  {/if}

  {#if fete}<FeteCard occ={fete} />{:else}<StageStrip />{/if}

  {#if chest}
    <a class="card chest" href={`#/profil/coffre/${encodeURIComponent(chest.key)}`}>
      <img src={objetIcon('coffre')} alt="" width="36" height="36" />
      <span class="m-txt"><span class="m-t">{inv.coffres.length > 1 ? `${inv.coffres.length} coffres à ouvrir` : `${chest.label} à ouvrir`}</span><span class="muted s13">{chest.origin}</span></span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
    </a>
  {/if}

  {#if pause && h}
    <div class="card pause">
      <div class="p-top">
        <Cigogne humeur="triste" taille={72} />
        <div class="p-txt">
          <span class="label">Exercices en pause</span>
          <span class="p-big">{h.nextAt ? `Reprise à ${hhmm(h.nextAt)}` : 'Reprise bientôt'}</span>
          <span class="muted s13">+1 cœur toutes les 4 h</span>
        </div>
      </div>
      <span class="muted s14">Les 2 essais de récupération sont utilisés pour aujourd’hui.{paused ? ` ${pausedFem ? 'Ta' : 'Ton'} ${paused.label} reste ${pausedFem ? 'gardée' : 'gardé'} à la question ${paused.question}.` : ''}</span>
      <CoeursLigne count={0} size={16} />
      {#if plumes > 0}<button class="btn block plume" onclick={plume}><img src={objetIcon('plume')} alt="" width="22" height="22" />Utiliser une plume · +{PLUME_GAIN} cœurs</button>{/if}
    </div>
    <div class="card open">
      <span class="label">Toujours ouvert</span>
      <span class="s14">Révisions « À revoir » · Lecture des leçons · Mes cartes · Progression</span>
    </div>
  {:else}
  <div class="goal">
    <div class="ring">
      <svg width="112" height="112" viewBox="0 0 112 112" role="img" aria-label="Objectif du jour : {today} XP sur {goal}">
        <circle cx="56" cy="56" r={R} fill="none" stroke="var(--surface-2)" stroke-width="12" />
        {#if today > 0}
          <circle cx="56" cy="56" r={R} fill="none" stroke={reached ? 'var(--ocre)' : 'var(--accent)'} stroke-width="12" stroke-linecap="round" stroke-dasharray="{arc} {C}" transform="rotate(-90 56 56)" class="arc" />
        {/if}
      </svg>
      <div class="ring-n"><span class="num">{today}</span><span class="muted s12">sur {goal} XP</span></div>
    </div>
    <div class="goal-txt">
      <span class="label">Objectif du jour</span>
      {#if reached}
        <span class="g-big">Objectif atteint</span>
        <span class="muted s13">Ce que tu fais en plus compte quand même, sans pression.</span>
      {:else}
        <span class="g-big">Encore {goal - today} XP</span>
        <span class="muted s13">
          Environ {Math.ceil((goal - today) / 10)} révisions.
          {#if streak?.todayValidated}Ta série est déjà validée pour aujourd’hui.{:else}La série se valide dès {STREAK_MIN_XP} XP.{/if}
        </span>
      {/if}
    </div>
  </div>

  {#if $chemin}<Chemin state={$chemin.state} {step} sub={jourSub} />{/if}

  {#if h}
    <a class="hearts" href="#/profil/coeurs">
      <CoeursLigne count={h.count} size={16} />
      <span class="muted s13">{h.count > 5 ? `${h.count} cœurs, bonus compris` : `${h.count} sur 5`}{h.nextAt ? ` · +1 à ${hhmm(h.nextAt)}` : h.count > 5 ? '' : ' · +1 toutes les 4 h'}</span>
    </a>
  {/if}
  <CarteJeu />
  {/if}

  {#if !pause}
  <div class="stage">
    <Cigogne humeur={step === 'fini' || reached ? 'endormie' : step !== 'jour' ? 'fiere' : 'encourage'} taille={notice ? 76 : 88} touchable />
    <div class="bubble" class:nudge={!!nudge}><span lang="ro" class="b-ro">{bubble[0]}</span><span class="muted s13">{bubble[1]}</span>
      {#if nudge && !pause}<button class="b-go" onclick={nudge.go}>{nudge.label}<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>{/if}
    </div>
  </div>
  {:else}
  <div class="grow"></div>
  {/if}

  {#if paused && !pause}
    <a class="more" href={paused.route}>
      <span class="m-txt"><span class="m-t">Reprendre {pausedFem ? 'ta' : 'ton'} {paused.label}</span><span class="muted s13">{pausedFem ? 'gardée' : 'gardé'} à la question {paused.question}</span></span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
    </a>
  {/if}

  {#if pause}
    <button class="today" onclick={() => go('reviser', counts.due + counts.fresh > 0 ? 'session' : '')}>
      <span class="t-t">Faire mes révisions</span>
      <span class="t-s">{counts.due ? `${counts.due} à revoir · sans cœurs` : 'Les révisions ne coûtent jamais de cœur'}</span>
    </button>
    <CarteJeu compact />
  {:else if step === 'jour' && !reached}
    <button class="today" onclick={startSession}>
      <span class="t-t">Session du jour</span>
      <span class="t-s">{fete ? `Commence par ${fete.fete.ro} · puis ${jourSub}` : `${jourSub} · ≈ 9 min`}</span>
    </button>
  {:else}
    <button class="more" onclick={() => (step === 'jour' ? startSession() : go('accueil', `jour/encore/${Date.now()}`))}>
      <span class="m-txt">
        <span class="m-t">{step === 'jour' ? 'Session du jour' : step === 'fini' ? 'Continuer quand même' : 'Encore 5 mots'}</span>
        <span class="muted s13">{step === 'jour' ? jourSub : step === 'fini' ? 'Encore 5 mots · leçons · quiz' : 'Une nouvelle scène avec tes alliés'}</span>
      </span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
    </button>
  {/if}
</section>

<style>
  .home { display: flex; flex-direction: column; gap: 14px; min-height: calc(100dvh - var(--tabbar-h) - 48px - env(safe-area-inset-top)); }
  .head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 4px; }
  .hello { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .hello h1 { margin: 0; font-size: 24px; font-weight: 700; }
  .pills { display: flex; gap: 8px; flex: none; }
  .pill { display: flex; align-items: center; gap: 4px; background: var(--surface); border: 1px solid var(--line); border-radius: 999px; padding: 6px 10px; font-weight: 700; font-size: 14px; }
  .pill.hi { border-color: var(--ocre); }
  a.pill { color: var(--text); text-decoration: none; min-height: 36px; }
  .s12 { font-size: 12px; }
  .s13 { font-size: 13px; line-height: 1.4; }
  .notice { display: flex; gap: 12px; align-items: flex-start; background: var(--surface); border: 1px solid var(--line); border-left: 3px solid var(--ocre); border-radius: var(--radius-s); padding: 12px 14px; }
  .notice.gel { border-left-color: #8fcbea; background: #1d2328; }
  .notice svg { flex: none; margin-top: 2px; }
  .n-txt { display: flex; flex-direction: column; gap: 4px; }
  .n-t { font-size: 15px; font-weight: 700; }
  .n-close { margin-left: auto; width: 36px; height: 36px; flex: none; background: none; border: 0; color: var(--text-2); font-size: 20px; cursor: pointer; }
  .px { image-rendering: pixelated; }
  .grow { flex: 1; }
  .hearts { display: flex; align-items: center; gap: 10px; color: var(--text); text-decoration: none; min-height: 32px; }
  .chest { display: flex; align-items: center; gap: 12px; padding: 12px 14px; color: var(--text); text-decoration: none; border: 1px solid var(--ocre); }
  .chest img, .plume img { image-rendering: pixelated; }
  .plume { display: flex; align-items: center; justify-content: center; gap: 8px; }
  .pause { display: flex; flex-direction: column; gap: 10px; padding: 14px; }
  .p-top { display: flex; gap: 14px; align-items: center; }
  .p-txt { display: flex; flex-direction: column; gap: 4px; }
  .p-big { font-family: var(--font-title); font-size: 22px; font-weight: 700; }
  .s14 { font-size: 14px; line-height: 1.45; }
  .open { display: flex; flex-direction: column; gap: 6px; padding: 12px 14px; }
  a.more { text-decoration: none; }
  .goal { display: flex; gap: 16px; align-items: center; }
  .ring { position: relative; width: 112px; height: 112px; flex: none; }
  .arc { transition: stroke-dasharray .6s ease; }
  .ring-n { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .num { font-family: var(--font-title); font-size: 26px; font-weight: 700; line-height: 1; }
  .goal-txt { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
  .label { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
  .g-big { font-size: 16px; font-weight: 600; line-height: 1.3; }
  .stage { flex: 1; display: flex; align-items: flex-end; gap: 12px; min-height: 92px; }
  .bubble { background: var(--surface-2); border-radius: var(--radius-s); padding: 12px 14px; margin-bottom: 30px; display: flex; flex-direction: column; gap: 4px; }
  .b-ro { font-size: 16px; font-weight: 700; }
  .bubble.nudge { margin-bottom: 16px; }
  .b-go { margin-top: 6px; align-self: flex-start; display: flex; align-items: center; gap: 6px; min-height: 40px; padding: 0 14px; border-radius: 999px; background: var(--ocre); color: #1c140c; border: 0; font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; }
  .today { display: flex; flex-direction: column; gap: 4px; text-align: left; background: var(--accent-btn); color: #fff; border: 0; border-radius: var(--radius); padding: 18px 20px; box-shadow: 0 4px 0 rgba(0,0,0,.35); cursor: pointer; }
  .t-t { font-family: var(--font-title); font-size: 22px; font-weight: 700; }
  .t-s { font-size: 14px; font-weight: 600; opacity: .85; }
  .more { display: flex; align-items: center; gap: 12px; text-align: left; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-s); padding: 14px; min-height: 44px; color: var(--text); cursor: pointer; }
  .m-txt { flex: 1; display: flex; flex-direction: column; gap: 2px; }
  .m-t { font-size: 15px; font-weight: 600; }
</style>
