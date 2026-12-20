<script lang="ts">
  import { lookOf } from '../skins/store'
  // A0 · Accueil (maquettes validées A0-xp, A0-atteint, A0-gel du lot 8) : objectif du jour en XP,
  // série et gels (bleu givre), cigogne, « Session du jour ». v0.12 : étape du voyage (A0-voyage, lot 9).
  // v0.15.1 : accueil repensé, plus aéré (lot 17, proposition A « Le fil du jour » VALIDÉE) : Barza dans l'anneau,
  // chemin vertical dont l'étape en cours est le bouton, tuiles Jeu du jour (vert vigne) et Voyage en bas,
  // plus de ligne de cœurs (la pastille du haut reste, VALIDÉ).
  import { liveQuery } from 'dexie'
  import { newStartedToday, queueStats } from '../../engine/queue'
  import { loadReviewContext } from '../../db/review-data'
  import { dayKey } from '../../engine/xp'
  import { BONUS, bonusOfDay } from '../../engine/bonus'
  import { bonusDone } from '../../db/hearts-data'
  import { allySprite, bossSprite } from '../voyage/assets'
  import { readDuel } from '../../db/duel-data'
  import { bonusApparition, duelApparition, MINI_BOSS_BY_ID, type BonusApparition, type DuelApparition, type DuelState } from '../../engine/duel'
  import Cigogne from '../Cigogne.svelte'
  import FeuDeCamp from '../home/FeuDeCamp.svelte'
  import HomeFrost from '../gel/HomeFrost.svelte'
  import ProchaineFete from '../home/ProchaineFete.svelte'
  import { go } from '../router.svelte'
  import { GIVRE, xpLive } from '../xp/store'
  import StageStrip from '../voyage/StageStrip.svelte'
  import { feedback } from '../sfx'
  import FeteCard from '../fetes/FeteCard.svelte'
  import { fetesLive, feteIcon } from '../fetes/store'
  import { couleursOf, FETE_COURT, FETE_GRAM } from '../../engine/fete-jour'
  import { feteItems } from '../../db/fetes-data'
  import { practice } from '../practice.svelte'
  import CoeursLigne from '../coeurs/CoeursLigne.svelte'
  import { heartsLive, hhmm, objetIcon } from '../coeurs/store'
  import { readPaused } from '../coeurs/paused'
  import CarteJeu from '../minijeu/CarteJeu.svelte'
  import FilDuJour from '../jour/FilDuJour.svelte'
  import { cheminLive } from '../jour/store'
  import { db } from '../../db/db'
  import { startApprendre } from '../jour/apprendre'
  import { JOUR_DUE_MAX, JOUR_NEW } from '../../engine/jour'
  import { onDestroy, onMount } from 'svelte'
  import { inventoryLive } from '../objets/session.svelte'
  import { drink, syncChests } from '../../db/objets-data'
  import { absorb } from '../objets/absorb'
  import { syncSucces } from '../../db/succes-data'
  import { count, PLUME_GAIN } from '../../engine/objets'
  import BoutiqueVestiaire from '../boutique/BoutiqueVestiaire.svelte'
  import Etagere from '../trophees/Etagere.svelte'
  import { reveal } from '../reveal'
  import { lookLive } from '../look'
  import Lettres from '../accueil/Lettres.svelte'
  import { apresPages, dejaVu, grosCta, premiereFois, quandVisible, salut, termine } from '../accueil/anim'

  const ctx = liveQuery(() => loadReviewContext())
  const xp = xpLive()
  const fetes = fetesLive()
  let fete = $derived($fetes?.pending)
  // Menu de fête (v0.36) : la fête en attente, ou celle faite aujourd'hui, habille les 3 étapes du fil.
  let menu = $derived($fetes?.menu)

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
  let bonusLoaded = $state(false)
  $effect(() => { void $chemin; void bonusDone().then((d) => { bonusFait = d; bonusLoaded = true }) })
  let step = $derived($chemin?.step ?? 'jour')
  // Mini duel du jour (v0.35) : 5e marche du fil, dès que le jeu bonus a été joué jusqu'au bout (gagné ou non).
  // Grande apparition une fois par jour (Irruption, Face-à-face, Sortie de l'ombre à tour de rôle), ensuite une secousse.
  // Le jeu bonus surgit aussi (Étoile filante ou Paquet-cadeau) la première fois qu'il se débloque dans la journée.
  const day = dayKey(new Date())
  const lsGet = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
  const lsSet = (k: string) => { try { localStorage.setItem(k, '1') } catch { /* stockage indisponible */ } }
  const bonusJoue = lsGet(`barza.bonus.joue.${day}`) === '1'
  let duelS = $state<DuelState>()
  $effect(() => { if (step === 'fini') void readDuel().then((s) => (duelS = s)) })
  let bonusAppear = $state<BonusApparition>()
  let duelAppear = $state<DuelApparition | 'secousse'>()
  let decided = false
  $effect(() => {
    if (decided || step !== 'fini' || !bonusLoaded) return
    if (!bonusFait && !bonusJoue) {
      decided = true
      if (!lsGet(`barza.bonus.vu.${day}`)) { lsSet(`barza.bonus.vu.${day}`); bonusAppear = bonusApparition(day) }
      return
    }
    if (!duelS) return
    decided = true
    if (duelS.won) return
    if (!lsGet(`barza.duel.vu.${day}`)) { lsSet(`barza.duel.vu.${day}`); duelAppear = duelApparition(day) }
    else duelAppear = 'secousse'
  })
  let duel = $derived.by(() => {
    if (step !== 'fini' || !bonusLoaded || !(bonusFait || bonusJoue) || !duelS) return undefined
    const b = MINI_BOSS_BY_ID.get(duelS.boss)
    if (!b) return undefined
    const state: 'dispo' | 'perdu' | 'gagne' = duelS.won ? 'gagne' : duelS.tries > 0 ? 'perdu' : 'dispo'
    return {
      name: b.name, state, defi: bossSprite(b.id),
      sprite: bossSprite(b.id, state === 'gagne' ? 'vaincu' : state === 'perdu' ? 'moqueur' : 'defi'),
      go: () => go('accueil', 'duel'), appear: duelAppear,
    }
  })
  let jourSub = $derived(counts.due ? `${Math.min(counts.due, JOUR_DUE_MAX)} mot${Math.min(counts.due, JOUR_DUE_MAX) > 1 ? 's' : ''} à revoir + ${JOUR_NEW} nouveaux` : `${JOUR_NEW} nouveaux mots`)
  let today = $derived($xp?.today ?? 0)
  let goal = $derived($xp?.goal ?? 400)
  let streakMin = $derived($xp?.streakMin ?? 200)
  let reached = $derived(today >= goal)
  let streak = $derived($xp?.streak)
  let gels = $derived(streak ? streak.freezes + streak.boughtLeft : 0)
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
  async function plume(e?: Event) {
    const from = e?.currentTarget as Element | undefined
    const src = lookOf(inv, 'plume')
    if ((await drink('plume')) !== undefined) { void absorb('plume', from, '.pills a[href="#/profil/coeurs"]', src); feedback('objectif') }
  }

  // Accueil animé (v0.45) : à chaque lancement de l'app (après les pages d'arrivée) le titre s'anime, puis le bouton du jour ;
  // Apprendre et Quiz reçoivent la même grosse animation la 1re fois de la journée où ils deviennent le bouton du jour ;
  // session finie : « terminée » se dore et Barza claque du bec, une fois.
  let homeEl = $state<HTMLElement>()
  let greetEl = $state<HTMLElement>()
  let cheminReady = $derived(!!$chemin)
  // Le chemin peut d'abord répondre avec l'ancienne valeur (retour d'une session : la base vient d'être mise à jour, l'écran
  // affiche un instant l'étape d'avant). On rejoue donc le déclenchement à chaque changement d'étape, en annulant l'essai précédent.
  $effect(() => {
    if (!homeEl || !greetEl || !cheminReady || pause) return
    const root = homeEl
    const st = step
    let cancelled = false
    void (async () => {
      await apresPages()
      if (off || cancelled) return
      let salue = false
      if (greetEl && premiereFois(`barza.accueil.salut.${day}`)) { salue = true; await salut(greetEl) }
      if (off || cancelled) return
      if (st === 'fini') {
        const label = root.querySelector<HTMLElement>('.fil .label')
        if (label && !dejaVu(`barza.accueil.fini.${day}`)) { await quandVisible(label); if (!off && !cancelled && premiereFois(`barza.accueil.fini.${day}`)) void termine(label) }
      } else if (premiereFois(`barza.accueil.cta.${day}.${st}`)) {
        const cta = root.querySelector<HTMLElement>('.fil li.cur .cta:not(.bonus):not(.duel)')
        if (cta) { if (!salue) await quandVisible(cta); if (!off && !cancelled) void grosCta(cta) }
      }
    })()
    return () => { cancelled = true }
  })
  let off = false
  onDestroy(() => { off = true })

  // Bandeau « nouvelle série » : une fois par jour, refermable. Le gel, lui, a sa page d'arrivée (v0.41) et le givre de l'accueil.
  const noticeKey = `barza.bandeau.${dayKey(new Date())}`
  let noticeClosed = $state(localStorage.getItem(noticeKey) === '1')
  let notice = $derived(!noticeClosed && streak && streak.yesterday === 'perdue' ? 'perdue' : null)
  function closeNotice() {
    localStorage.setItem(noticeKey, '1')
    noticeClosed = true
  }

  // Entre le gel et le dégel : la flamme dort sous la glace jusqu'aux 100 XP du jour.
  let frost = $derived(!!streak && streak.yesterday === 'gel' && !streak.todayValidated)

  const now = new Date()
  const greet = now.getHours() < 12 ? 'Bună dimineața' : now.getHours() < 18 ? 'Bună ziua' : 'Bună seara'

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
    : menu ? [`${menu.fete.salut.ro}`, menu.fete.salut.fr]
    : frost && today === 0 ? ['Flacăra doarme.', `${streakMin} XP et elle repart.`]
    : notice === 'perdue' ? ['Bine ai revenit!', 'Content de te revoir !']
    : today > 0 ? ['Hai, încă puțin!', 'Allez, encore un peu !']
    : ['Hai, începem!', 'Allez, on commence !'],
  )
  // Allié de la prochaine scène, pour « Découvrir 5 nouveaux mots ? ».
  let jourCta = $derived({
    t: 'Vocabulaire',
    s: jourSub,
    go: startSession,
  })
  const dark = (h: string, k: number) => { const n = parseInt(h.slice(1), 16); const f = (c: number) => Math.round(c * (1 - k)).toString(16).padStart(2, '0'); return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}` }
  let menuFil = $derived.by(() => {
    if (!menu) return undefined
    const f = menu.fete
    const cols = couleursOf(f.id)
    const nom = FETE_COURT[f.id] ?? f.fr
    const gram = FETE_GRAM[f.id]
    const gramDone = ($chemin?.state.apprendre ?? 0) >= 1
    return {
      icone: feteIcon(f.icone),
      vars: `--fc1:${cols[0]};--fc1d:${dark(cols[0], 0.3)};--fc2:${cols[1]};--fc3:${cols[2]}`,
      k: ['Les mots de la fête', gramDone || !gram ? 'Apprendre' : 'Grammaire de fête', 'Quiz de fête'],
      t: [nom, !gramDone && gram ? gram.titre : undefined, `Quiz de ${nom}`],
      s: ['Fiche culture + 12 exercices', !gramDone && gram ? `« ${gram.ro} »` : undefined, '10 questions · moitié fête, moitié révisions'],
      short: [`mots de ${nom}`, undefined, 'quiz de fête'],
    }
  })
  function startApprendreOuFete() {
    if (menu && FETE_GRAM[menu.fete.id] && ($chemin?.state.apprendre ?? 0) < 1) go('accueil', `fetegram/${menu.fete.id}`)
    else void startApprendre()
  }
  function startQuiz() {
    if (menu) {
      const pool = feteItems(menu.fete)
      practice.current = { title: `Quiz de ${menu.fete.ro}`, itemIds: [], kinds: [], pool, chemin: true }
    }
    go('reviser', 'quiz')
  }
  function startSession() {
    // Fête en attente (v0.13) : la session du jour commence par elle.
    if (menu) go('accueil', `fete/${menu.key}`)
    else go('accueil', 'jour')
  }
</script>

{#snippet ruban()}
    <a class="ruban braise" style="--braise: var(--ocre)" data-fx="recompense" use:reveal href={`#/profil/coffre/${encodeURIComponent(chest.key)}`}>
      <img src={objetIcon('coffre')} alt="" width="30" height="30" class="px" />
      <span class="r-txt"><b>{inv.coffres.length > 1 ? `${inv.coffres.length} coffres à ouvrir` : `${chest.label} à ouvrir`}</b> <span class="muted">· {chest.origin}</span></span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
    </a>
{/snippet}

<section class="home" bind:this={homeEl}>
  <div class="head">
    <a class="avatar" class:cadre-brode={$lookLive.cadre === 'brode'} class:cadre-dore={$lookLive.cadre === 'dore'} class:cadre-vigne={$lookLive.cadre === 'vigne'} href="#/profil" aria-label="Profil"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7"/></svg></a>
    {#if streak}
      <div class="pills">
        <a class="pill" href="#/accueil/calendrier" class:hi={streak.todayValidated} aria-label="Série de {streak.streak} jour{streak.streak > 1 ? 's' : ''}{frost ? ', gelée, protégée par un gel' : ''} : ouvrir le calendrier">
          <svg class:gele={frost} width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="var(--flamme)" d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z"/><path fill="var(--flamme-coeur)" d="M12 11c.6 2 3 3 3 6a3 3 0 0 1-6 0c0-1.5 1-2.5 1.5-3 .2 1 .8 1.5 1.5 1.5 0-2-.6-3 0-4.5z"/></svg>{streak.streak}
        </a>
        {#if h}
          <a class="pill" href="#/profil/coeurs" aria-label="{h.count} cœur{h.count > 1 ? 's' : ''}{h.nextAt ? `, +1 à ${hhmm(h.nextAt)}` : ''} : ouvrir le sac">
            <img src={objetIcon(h.count > 0 ? 'coeur' : 'coeur-vide')} alt="" width="16" height="16" class="px" />{h.count}
          </a>
        {/if}
        <button class="pill gelp" class:vide={gels === 0} data-gel type="button" aria-label="{gels} gel{gels > 1 ? 's' : ''} de série : voir à quoi ça sert">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={GIVRE} stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3 7l18 10M21 7L3 17"/></svg>{gels}
        </button>
      </div>
    {/if}
  </div>
  <div class="hello">
    <h1 lang="ro" bind:this={greetEl}><span class="w1"><Lettres t="{greet}," /></span> <span class="name"><Lettres t="Léo" /></span></h1>
  </div>

  {#if notice && streak}
    <div class="notice" role="status">
      {#if notice === 'perdue'}
        <span class="n-txt"><span class="n-t">Nouvelle série, c’est reparti</span>
          <span class="muted s13">Ton record reste à {streak.record} jour{streak.record > 1 ? 's' : ''}. La série se valide dès {streakMin} XP, et un gel se gagne au 7e jour.</span></span>
      {/if}
      <button class="n-close" aria-label="Fermer" onclick={closeNotice}>×</button>
    </div>
  {/if}

  {#if frost}<HomeFrost />{/if}

  {#if fete && !menu}<FeteCard occ={fete} />{/if}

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
      {#if plumes > 0}<button class="btn block plume" onclick={plume}><img src={lookOf(inv, 'plume')} alt="" width="22" height="22" />Utiliser une plume · +{PLUME_GAIN} cœurs</button>{/if}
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
    <!-- Accueil « bento » (VALIDÉ le 2026-12-20) : la session du jour d'abord, puis la scène (ciel vide rogné), puis le reste. -->
    {#if $chemin}
      <FilDuJour state={$chemin.state} {step} jour={jourCta} fete={menuFil}
        apprendre={startApprendreOuFete} quiz={startQuiz}
        bonus={{ t: bonusInfo.title, s: `${bonusInfo.sub} · +1 cœur`, go: () => go('accueil', 'bonus'), done: bonusFait, ally: allySprite(bonusInfo.host, 'content'), appear: bonusAppear }}
        {duel} />
    {/if}

    <div class="feuWrap"><FeuDeCamp {today} {goal} {reached} {bubble} festive={!!menu} streakText={streak?.todayValidated ? 'Série validée aujourd’hui' : `Série validée dès ${streakMin} XP`} /></div>

    {#if paused}
      <a class="more" href={paused.route}>
        <span class="m-txt"><span class="m-t">Reprendre {pausedFem ? 'ta' : 'ton'} {paused.label}</span><span class="muted s13">{pausedFem ? 'gardée' : 'gardé'} à la question {paused.question}</span></span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
      </a>
    {/if}

    <span class="lab" use:reveal>Pour le plaisir</span>
    <div class="sec jeuSec" use:reveal><CarteJeu /></div>
    <span class="lab" use:reveal>Ta route</span>
    <div class="sec" use:reveal><StageStrip tile /></div>
    {#if chest}{@render ruban()}{/if}
    <span class="lab" use:reveal>Ta garde-robe</span>
    <div class="sec" use:reveal><BoutiqueVestiaire /></div>
    <Etagere />
    <ProchaineFete />
  {/if}
</section>

<style>
  /* Accueil A « Respiration » (lot 20, VALIDÉ le 2026-12-12) : plus d'espace, un petit titre par bloc, ~2 écrans. */
  .home { display: flex; flex-direction: column; gap: 14px; padding-bottom: 24px; min-height: calc(100dvh - var(--tabbar-h) - 48px - env(safe-area-inset-top)); }
  .head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 2px; min-height: 44px; }
  .avatar { width: 44px; height: 44px; flex: none; border-radius: 999px; background: transparent; border: 0; display: grid; place-items: center; transition: transform .08s, opacity .08s; }
  .avatar:active { transform: scale(.9); opacity: .7; }
  .hello { display: flex; flex-direction: column; gap: 2px; min-width: 0; margin: 14px 0 6px; }
  .lab { margin-top: 34px; margin-bottom: -4px; font-size: 17px; font-weight: 700; color: var(--text); }
  .sec { display: flex; flex-direction: column; }
  .jeuSec { overflow-x: clip; }
  .home > .ruban { margin-top: 2px; }
  .home :global(.fil) { margin-top: 10px; }
  /* Le ciel vide au-dessus de Barza est rogné (la carte de session est juste au-dessus). */
  .feuWrap { overflow: clip; }
  .feuWrap > :global(.feu) { margin-top: calc(-16.4vw); }
  .hello h1 :global(.name) { display: inline-block; position: relative; transition: color .25s; }
  .hello h1 :global(.name.red) { color: #ef6a5c; }
  .hello h1 { margin: 0; font-size: clamp(26px, 8.4vw, 34px); line-height: 1.08; font-weight: 700; letter-spacing: -.01em; }
  .pills { display: flex; gap: 8px; flex: none; }
  .gelp { color: var(--text); font-family: inherit; cursor: pointer; }
  .gelp.vide { opacity: .5; }
  .pill svg.gele { filter: hue-rotate(170deg) saturate(.5) brightness(1.2); }
  .pill { display: flex; align-items: center; gap: 4px; background: transparent; border: 0; border-radius: 999px; padding: 6px 4px; font-weight: 700; font-size: 14px; }
    a.pill { color: var(--text); text-decoration: none; min-height: 36px; box-sizing: border-box; }
  .s13 { font-size: 13px; line-height: 1.4; }
  .s14 { font-size: 14px; line-height: 1.45; }
  .notice { display: flex; gap: 12px; align-items: flex-start; background: color-mix(in srgb, var(--ocre) 10%, var(--surface)); border: 0; border-radius: var(--radius-s); padding: 12px 14px; }
  .n-txt { display: flex; flex-direction: column; gap: 4px; }
  .n-t { font-size: 15px; font-weight: 700; }
  .n-close { margin-left: auto; width: 36px; height: 36px; flex: none; background: none; border: 0; color: var(--text-2); font-size: 20px; cursor: pointer; }
  .px { image-rendering: pixelated; }
  .grow { flex: 1; }
  /* Coffre à ouvrir : ruban doré plutôt qu'une carte de plus. */
  .ruban { display: flex; align-items: center; gap: 10px; padding: 8px 12px 8px 8px; min-height: 46px; box-sizing: border-box; border-radius: 999px; color: var(--text); text-decoration: none;
    background: linear-gradient(90deg, color-mix(in srgb, var(--ocre) 22%, transparent), color-mix(in srgb, var(--ocre) 4%, transparent)); border: 0; position: relative; overflow: hidden; }
  .r-txt { flex: 1; min-width: 0; font-size: 14px; }
  .plume img { image-rendering: pixelated; }
  .plume { display: flex; align-items: center; justify-content: center; gap: 8px; }
  .pause { display: flex; flex-direction: column; gap: 10px; padding: 14px; }
  .p-top { display: flex; gap: 14px; align-items: center; }
  .p-txt { display: flex; flex-direction: column; gap: 4px; }
  .p-big { font-family: var(--font-title); font-size: 22px; font-weight: 700; }
  .open { display: flex; flex-direction: column; gap: 6px; padding: 12px 14px; }
  .label { font-size: 13px; font-weight: 700; color: var(--text-2); }
  /* Barza dans l'anneau de l'objectif, la bulle à côté : pas de cadre. */
  .today { display: flex; flex-direction: column; gap: 4px; text-align: left; background: var(--accent-btn); color: #fff; border: 0; border-radius: 28px; padding: 18px 22px; box-shadow: none; cursor: pointer; }
  .today:active { filter: brightness(.92); }
  .t-t { font-family: var(--font-title); font-size: 22px; font-weight: 700; }
  .t-s { font-size: 14px; font-weight: 600; opacity: .85; }
  a.more { text-decoration: none; }
  .more { display: flex; align-items: center; gap: 12px; text-align: left; background: var(--surface); border: 0; border-radius: var(--radius-s); padding: 14px; min-height: 44px; color: var(--text); cursor: pointer; }
  .m-txt { flex: 1; display: flex; flex-direction: column; gap: 2px; }
  .m-t { font-size: 15px; font-weight: 600; }
  /* En bas, à portée de pouce : Jeu du jour (vert vigne) et étape du voyage. */
</style>
