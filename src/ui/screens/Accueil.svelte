<script lang="ts">
  // A0 · Accueil (maquettes validées A0-xp, A0-atteint, A0-gel du lot 8) : objectif du jour en XP,
  // série et gels (bleu givre), cigogne, « Session du jour ». v0.12 : étape du voyage (A0-voyage, lot 9).
  // v0.15.1 : accueil repensé, plus aéré (lot 17, proposition A « Le fil du jour » VALIDÉE) : Barza dans l'anneau,
  // chemin vertical dont l'étape en cours est le bouton, tuiles Jeu du jour (vert vigne) et Voyage en bas,
  // plus de ligne de cœurs (la pastille du haut reste, VALIDÉ).
  import { liveQuery } from 'dexie'
  import { newStartedToday, queueStats } from '../../engine/queue'
  import { loadReviewContext } from '../../db/review-data'
  import { dayKey, STREAK_MIN_XP } from '../../engine/xp'
  import { BONUS, bonusOfDay } from '../../engine/bonus'
  import { bonusDone } from '../../db/hearts-data'
  import { allySprite } from '../voyage/assets'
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
  import FilDuJour from '../jour/FilDuJour.svelte'
  import EncoreMots from '../jour/EncoreMots.svelte'
  import { cheminLive } from '../jour/store'
  import { doneScenes, SCENES } from '../../db/jour-data'
  import { pickScene } from '../../engine/jour'
  import { db } from '../../db/db'
  import { startApprendre } from '../jour/apprendre'
  import { JOUR_DUE_MAX, JOUR_NEW } from '../../engine/jour'
  import { onMount } from 'svelte'
  import { inventoryLive } from '../objets/session.svelte'
  import { drink, syncChests } from '../../db/objets-data'
  import { syncSucces } from '../../db/succes-data'
  import { count, PLUME_GAIN } from '../../engine/objets'
  import BoutiqueVestiaire from '../boutique/BoutiqueVestiaire.svelte'
  import { reveal } from '../reveal'
  import { lookLive } from '../look'
  import { decorSvg, type DecorId } from '../cosmetiques'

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
  // Jeu bonus du jour (lot 19) : un par jour, proposé quand les 3 étapes sont finies.
  const bonusInfo = BONUS[bonusOfDay(dayKey(new Date()))]
  let bonusFait = $state(false)
  $effect(() => { void $chemin; void bonusDone().then((d) => (bonusFait = d)) })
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

  // Anneau autour de Barza (maquette A0v2 : 120 px, trait 11).
  const R = 54
  const C = 2 * Math.PI * R
  let arc = $derived(Math.min(1, today / goal) * C)

  // Bulle de Barza : elle annonce l'étape suivante du chemin du jour (le bouton est dans le fil, juste dessous).
  let nudge = $derived<{ ro: string; fr: string } | null>(
    step === 'apprendre' && ($chemin?.state.apprendre ?? 0) >= 1 ? { ro: 'Bine! Acum, puțină conjugare?', fr: 'Bien ! Un peu de conjugaison, maintenant ?' }
    : step === 'apprendre' ? { ro: 'Bravo! Acum, puțină gramatică?', fr: 'Bravo ! Un peu de grammaire, maintenant ?' }
    : step === 'quiz' ? { ro: 'Un quiz scurt, ca să fixăm tot?', fr: 'Un petit quiz pour tout fixer ?' }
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
  // Allié de la prochaine scène, pour « Découvrir 5 nouveaux mots ? ».
  const nextScene = liveQuery(async () => {
    const [cards, done] = await Promise.all([db.cards.toArray(), doneScenes()])
    return pickScene(SCENES, cards, done)?.scene.lines[0]?.who ?? null
  })
  const encore = () => go('accueil', `jour/encore/${Date.now()}`)
  let jourCta = $derived({
    t: 'Session du jour',
    s: fete ? `Commence par ${fete.fete.ro} · puis ${jourSub}` : `${jourSub} · ≈ 9 min`,
    go: startSession,
  })
  function startSession() {
    // Fête en attente (v0.13) : la session du jour commence par elle.
    if (fete) go('accueil', `fete/${fete.key}`)
    else go('accueil', 'jour')
  }
</script>

{#snippet ruban()}
    <a class="ruban" use:reveal href={`#/profil/coffre/${encodeURIComponent(chest.key)}`}>
      <img src={objetIcon('coffre')} alt="" width="30" height="30" class="px" />
      <span class="r-txt"><b>{inv.coffres.length > 1 ? `${inv.coffres.length} coffres à ouvrir` : `${chest.label} à ouvrir`}</b> <span class="muted">· {chest.origin}</span></span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
    </a>
{/snippet}

<section class="home">
  <div class="head">
    <a class="avatar" class:cadre-brode={$lookLive.cadre === 'brode'} class:cadre-dore={$lookLive.cadre === 'dore'} class:cadre-vigne={$lookLive.cadre === 'vigne'} href="#/profil" aria-label="Profil"><Cigogne humeur="contente" taille={48} /></a>
    {#if streak}
      <div class="pills">
        <a class="pill" href="#/accueil/calendrier" class:hi={streak.todayValidated} aria-label="Série de {streak.streak} jour{streak.streak > 1 ? 's' : ''} : ouvrir le calendrier">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="var(--flamme)" d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z"/><path fill="var(--flamme-coeur)" d="M12 11c.6 2 3 3 3 6a3 3 0 0 1-6 0c0-1.5 1-2.5 1.5-3 .2 1 .8 1.5 1.5 1.5 0-2-.6-3 0-4.5z"/></svg>{streak.streak}
        </a>
        {#if h}
          <a class="pill" href="#/profil/coeurs" aria-label="{h.count} cœur{h.count > 1 ? 's' : ''}{h.nextAt ? `, +1 à ${hhmm(h.nextAt)}` : ''} : ouvrir le sac">
            <img src={objetIcon(h.count > 0 ? 'coeur' : 'coeur-vide')} alt="" width="16" height="16" class="px" />{h.count}
          </a>
        {/if}
      </div>
    {/if}
  </div>
  <div class="hello">
    <span class="muted s13">{dateLabel}</span>
    <h1 lang="ro">{greet}, Léo</h1>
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

  {#if fete}<FeteCard occ={fete} />{/if}

  {#if chest && pause}{@render ruban()}{/if}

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
    <div class="grow"></div>
    <button class="today" onclick={() => go('reviser', counts.due + counts.fresh > 0 ? 'session' : '')}>
      <span class="t-t">Faire mes révisions</span>
      <span class="t-s">{counts.due ? `${counts.due} à revoir · sans cœurs` : 'Les révisions ne coûtent jamais de cœur'}</span>
    </button>
    <CarteJeu compact />
  {:else}
    <div class="hero">
      <div class="ring">
        {#if $lookLive.decor && $lookLive.decor in {cricova: 1, soroca: 1, orhei: 1}}<span class="decor" aria-hidden="true">{@html decorSvg($lookLive.decor as DecorId)}</span>{/if}
        <svg width="120" height="120" viewBox="0 0 120 120" role="img" aria-label="Objectif du jour : {today} XP sur {goal}">
          <circle cx="60" cy="60" r={R} fill="none" stroke="var(--surface-2)" stroke-width="11" />
          {#if today > 0}
            <circle cx="60" cy="60" r={R} fill="none" stroke={reached ? 'var(--ocre)' : 'var(--accent)'} stroke-width="11" stroke-linecap="round" stroke-dasharray="{arc} {C}" transform="rotate(-90 60 60)" class="arc" />
          {/if}
        </svg>
        <div class="ring-in">
          <Cigogne humeur={step === 'fini' || reached ? 'endormie' : step !== 'jour' ? 'fiere' : 'encourage'} taille={76} touchable />
        </div>
      </div>
      <div class="h-txt">
        <div class="bubble" class:bulle-papier={$lookLive.bulle === 'papier'} class:bulle-brodee={$lookLive.bulle === 'brodee'} class:bulle-bois={$lookLive.bulle === 'bois'}><span lang="ro" class="b-ro">{bubble[0]}</span><span class="muted s13">{bubble[1]}</span></div>
        <span class="xp muted s13">
          {#if reached}<b class="xp-n atteint">Objectif du jour (XP) atteint.</b> Tes prochains succès comptent quand même dans ta progression.
          {:else}<b class="xp-n">{today} / {goal} XP</b> · {streak?.todayValidated ? 'série validée' : `série validée dès ${STREAK_MIN_XP}`}{/if}
        </span>
      </div>
    </div>

    {#if $chemin}
      <FilDuJour state={$chemin.state} {step} sub={jourSub} jour={jourCta}
        apprendre={startApprendre} quiz={() => go('reviser', 'quiz')}
        fini={{ t: 'Continuer quand même', s: 'Encore 5 mots · leçons · quiz', go: encore }}
        bonus={{ t: bonusInfo.title, s: `${bonusInfo.sub} · +1 cœur`, go: () => go('accueil', 'bonus'), done: bonusFait, ally: allySprite(bonusInfo.host, 'content') }} />
      {#if step === 'apprendre' || step === 'quiz'}
        <EncoreMots day={$chemin.state.day} jour={$chemin.state.jour} who={$nextScene ?? undefined} onclick={encore} />
      {/if}
    {/if}

    {#if paused}
      <a class="more" href={paused.route}>
        <span class="m-txt"><span class="m-t">Reprendre {pausedFem ? 'ta' : 'ton'} {paused.label}</span><span class="muted s13">{pausedFem ? 'gardée' : 'gardé'} à la question {paused.question}</span></span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
      </a>
    {/if}

    <span class="lab" use:reveal>Pour le plaisir</span>
    <div class="sec" use:reveal><CarteJeu /></div>
    <span class="lab" use:reveal>Ta route</span>
    <div class="sec" use:reveal><StageStrip tile /></div>
    {#if chest}{@render ruban()}{/if}
    <span class="lab" use:reveal>Ta garde-robe</span>
    <div class="sec" use:reveal><BoutiqueVestiaire /></div>
  {/if}
</section>

<style>
  /* Accueil A « Respiration » (lot 20, VALIDÉ le 2026-12-12) : plus d'espace, un petit titre par bloc, ~2 écrans. */
  .home { display: flex; flex-direction: column; gap: 14px; padding-bottom: 24px; min-height: calc(100dvh - var(--tabbar-h) - 48px - env(safe-area-inset-top)); }
  .head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 2px; min-height: 44px; }
  .avatar { width: 44px; height: 44px; flex: none; border-radius: 999px; background: var(--surface); border: 1.5px solid var(--ocre); display: grid; place-items: center; overflow: hidden; }
  .avatar :global(svg), .avatar :global(img) { margin-top: 12px; }
  .hello { display: flex; flex-direction: column; gap: 2px; min-width: 0; margin-top: 10px; }
  .frise { margin-bottom: 20px; }
  .lab { margin-top: 34px; margin-bottom: -4px; font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
  .sec { display: flex; flex-direction: column; }
  .home > .ruban { margin-top: 2px; }
  .home :global(.fil) { margin-top: 26px; }
  .hello h1 { margin: 0; font-size: 24px; font-weight: 700; }
  .pills { display: flex; gap: 8px; flex: none; }
  .pill { display: flex; align-items: center; gap: 4px; background: var(--surface); border: 1px solid var(--line); border-radius: 999px; padding: 6px 10px; font-weight: 700; font-size: 14px; }
  .pill.hi { border-color: var(--ocre); }
  a.pill { color: var(--text); text-decoration: none; min-height: 36px; box-sizing: border-box; }
  .s13 { font-size: 13px; line-height: 1.4; }
  .s14 { font-size: 14px; line-height: 1.45; }
  .notice { display: flex; gap: 12px; align-items: flex-start; background: var(--surface); border: 1px solid var(--line); border-left: 3px solid var(--ocre); border-radius: var(--radius-s); padding: 12px 14px; }
  .notice.gel { border-left-color: #8fcbea; background: #1d2328; }
  .notice svg { flex: none; margin-top: 2px; }
  .n-txt { display: flex; flex-direction: column; gap: 4px; }
  .n-t { font-size: 15px; font-weight: 700; }
  .n-close { margin-left: auto; width: 36px; height: 36px; flex: none; background: none; border: 0; color: var(--text-2); font-size: 20px; cursor: pointer; }
  .px { image-rendering: pixelated; }
  .grow { flex: 1; }
  /* Coffre à ouvrir : ruban doré plutôt qu'une carte de plus. */
  .ruban { display: flex; align-items: center; gap: 10px; padding: 8px 12px 8px 8px; min-height: 46px; box-sizing: border-box; border-radius: 999px; color: var(--text); text-decoration: none;
    background: linear-gradient(90deg, color-mix(in srgb, var(--ocre) 22%, transparent), color-mix(in srgb, var(--ocre) 4%, transparent)); border: 1px solid color-mix(in srgb, var(--ocre) 55%, transparent); }
  .r-txt { flex: 1; min-width: 0; font-size: 14px; }
  .plume img { image-rendering: pixelated; }
  .plume { display: flex; align-items: center; justify-content: center; gap: 8px; }
  .pause { display: flex; flex-direction: column; gap: 10px; padding: 14px; }
  .p-top { display: flex; gap: 14px; align-items: center; }
  .p-txt { display: flex; flex-direction: column; gap: 4px; }
  .p-big { font-family: var(--font-title); font-size: 22px; font-weight: 700; }
  .open { display: flex; flex-direction: column; gap: 6px; padding: 12px 14px; }
  .label { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
  /* Barza dans l'anneau de l'objectif, la bulle à côté : pas de cadre. */
  .hero { display: flex; align-items: center; gap: 14px; padding: 6px 0 6px; }
  .ring { position: relative; width: 120px; height: 120px; flex: none; }
  .arc { transition: stroke-dasharray .6s ease; }
  .decor { position: absolute; inset: 11px; border-radius: 50%; overflow: hidden; opacity: .9; }
  .decor :global(svg) { width: 100%; height: 100%; display: block; image-rendering: pixelated; }
  .ring-in { position: absolute; inset: 0; display: grid; place-items: center; }
  .h-txt { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 10px; }
  .bubble { position: relative; background: var(--surface-2); border-radius: 14px; padding: 11px 14px; display: flex; flex-direction: column; gap: 3px; }
  .bubble::before { content: ''; position: absolute; left: -7px; top: 20px; border-style: solid; border-width: 7px 8px 7px 0; border-color: transparent var(--surface-2) transparent transparent; }
  .b-ro { font-size: 16px; font-weight: 700; }
  .xp { padding-left: 4px; }
  .atteint { display: block; margin-bottom: 2px; }
  .xp-n { color: var(--text); font-family: var(--font-title); font-size: 17px; }
  .today { display: flex; flex-direction: column; gap: 4px; text-align: left; background: var(--accent-btn); color: #fff; border: 0; border-radius: var(--radius); padding: 18px 20px; box-shadow: 0 4px 0 rgba(0,0,0,.35); cursor: pointer; }
  .t-t { font-family: var(--font-title); font-size: 22px; font-weight: 700; }
  .t-s { font-size: 14px; font-weight: 600; opacity: .85; }
  a.more { text-decoration: none; }
  .more { display: flex; align-items: center; gap: 12px; text-align: left; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-s); padding: 14px; min-height: 44px; color: var(--text); cursor: pointer; }
  .m-txt { flex: 1; display: flex; flex-direction: column; gap: 2px; }
  .m-t { font-size: 15px; font-weight: 600; }
  /* En bas, à portée de pouce : Jeu du jour (vert vigne) et étape du voyage. */
</style>
