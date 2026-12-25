<script lang="ts">
  import { lookOf } from '../skins/store'
  import { t } from '../../i18n'
  // A0 · Accueil (maquettes validées A0-xp, A0-atteint, A0-gel du lot 8) : objectif du jour en XP,
  // série et gels (bleu givre), cigogne, « Session du jour ». v0.12 : étape du voyage (A0-voyage, lot 9).
  // v0.15.1 : accueil repensé, plus aéré (lot 17, proposition A « Le fil du jour » VALIDÉE) : Barza dans l'anneau,
  // chemin vertical dont l'étape en cours est le bouton, tuiles Jeu du jour (vert vigne) et Voyage en bas,
  // plus de ligne de cœurs (la pastille du haut reste, VALIDÉ).
  import { liveQuery } from 'dexie'
  import { newStartedToday, queueStats } from '../../engine/queue'
  import { loadReviewContext } from '../../db/review-data'
  import { dayKey } from '../../engine/xp'
  import { bossSprite } from '../voyage/assets'
  import { readDuel } from '../../db/duel-data'
  import { MINI_BOSS_BY_ID, type DuelState } from '../../engine/duel'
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
  import { readJour } from '../jour/reprise'
  import CarteJeu from '../minijeu/CarteJeu.svelte'
  import FilDuJour from '../jour/FilDuJour.svelte'
  import FeteFin from '../jour/FeteFin.svelte'
  import { cheminLive } from '../jour/store'
  import { db } from '../../db/db'
  import { startApprendre } from '../jour/apprendre'
  import { planMinutes } from '../../engine/minutes'
  import { onDestroy, onMount, tick } from 'svelte'
  import { inventoryLive } from '../objets/session.svelte'
  import { drink, syncChests } from '../../db/objets-data'
  import { absorb } from '../objets/absorb'
  import { syncSucces } from '../../db/succes-data'
  import { chestLabel, chestOrigin, count, PLUME_GAIN } from '../../engine/objets'
  import { reveal } from '../reveal'
  import { lookLive } from '../look'
  import Lettres from '../accueil/Lettres.svelte'
  import TestEnPause from '../accueil/TestEnPause.svelte'
  import TuileParler from '../accueil/TuileParler.svelte'
  import TonNiveau from '../accueil/TonNiveau.svelte'
  import { pair, phrase } from '../../engine/phrases-langue'
  import { getTargetLang } from '../../engine/langs'
  import ExamBadge from '../examen/ExamBadge.svelte'
  import ExamCard from '../examen/ExamCard.svelte'
  import ExamTile from '../examen/ExamTile.svelte'
  import { examLive } from '../../db/examen-data'
  import { examPhase } from '../../engine/examen'
  // Préparation d'examen : la session violette remplace le fil du jour (progression normale en pause) ; après la date, on demande des nouvelles.
  const exam = examLive()
  let examP = $derived(examPhase($exam?.state, dayKey(new Date())))
  let examOffert = $derived(!!$exam?.subjects.length && examP === 'aucun')
  let tuileExamen = $state<HTMLElement>()
  // Langue apprise et niveau affichés dans la pastille (B1 : niveau de Léo en roumain ; une langue neuve commence à A1).
  const cible = getTargetLang()
  const niveauCible = cible === 'ro' ? 'B1' : 'A1'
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
  let step = $derived($chemin?.step ?? 'jour')
  // Mini duel du jour : à la fin des 3 étapes il REMPLACE la carte de session (VALIDÉ le 2026-12-20).
  // Fête de fin (F1+) une fois par jour, au moment où les 3 étapes viennent d'être faites ; « Plus tard » ramène sur l'accueil avec la
  // transition « La jauge s'enroule » (H2).
  const day = dayKey(new Date())
  const lsGet = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
  const lsSet = (k: string) => { try { localStorage.setItem(k, '1') } catch { /* stockage indisponible */ } }
  let duelS = $state<DuelState>()
  $effect(() => { if (step === 'fini') void readDuel().then((s) => (duelS = s)) })
  let duel = $derived.by(() => {
    if (step !== 'fini' || !duelS) return undefined
    const b = MINI_BOSS_BY_ID.get(duelS.boss)
    if (!b) return undefined
    const state: 'dispo' | 'perdu' | 'gagne' = duelS.won ? 'gagne' : duelS.tries > 0 ? 'perdu' : 'dispo'
    return {
      name: b.name, state,
      sprite: bossSprite(b.id, state === 'gagne' ? 'vaincu' : state === 'perdu' ? 'moqueur' : 'defi'),
      go: () => go('accueil', 'duel'),
    }
  })
  // La fête n'a lieu que si on vient de finir la session (étape qui passe à « fini » pendant que l'accueil est ouvert, ou retour de la
  // dernière étape) et que le duel du jour est encore à jouer.
  let feteFin = $state(false)
  let feteVue = $state(lsGet(`barza.fete.fin.${day}`) === '1')
  let filRef = $state<{ playH2: () => Promise<void> }>()
  let h2 = $state(false)
  $effect(() => {
    if (feteVue || feteFin || step !== 'fini' || !duel || !$exam || examP !== 'aucun') return
    feteVue = true
    lsSet(`barza.fete.fin.${day}`)
    if (duel.state === 'dispo') feteFin = true
  })
  async function feteLater() {
    h2 = true
    feteFin = false
    await tick()
    await filRef?.playH2()
    h2 = false
  }
  function feteDuel() { feteFin = false; go('accueil', 'duel') }
  let jourPlan = $derived(planMinutes($xp?.minutes ?? 10))
  let jourSub = $derived(counts.due ? t('accueil.jour.motsARevoir', { n: Math.min(counts.due, jourPlan.due), nouveaux: jourPlan.fresh }) : t('accueil.jour.nouveauxMots', { nouveaux: jourPlan.fresh }))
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
  // Le libellé enregistré est français (« quiz », « rappel », « leçon ») : on le réduit à un type, la phrase vient du catalogue.
  const pausedType: 'quiz' | 'rappel' | 'lecon' = paused?.label === 'leçon' ? 'lecon' : paused?.label === 'rappel' ? 'rappel' : 'quiz'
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
        const cta = root.querySelector<HTMLElement>('.fil li.cur .cta:not(.duel)')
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
  const greet = phrase(now.getHours() < 12 ? 'salutMatin' : now.getHours() < 18 ? 'salutJour' : 'salutSoir')

  // Bulle de Barza : elle annonce l'étape suivante du chemin du jour (le bouton est dans le fil, juste dessous).
  let nudge = $derived<string[] | null>(
    // Phrases courtes : la bulle tient sur UNE ligne, même sur un écran de 360 px (voir FeuDeCamp).
    // Pendant une préparation d'examen, le chemin est en pause : pas d'annonce de son étape.
    examP !== 'aucun' ? null
    : step === 'apprendre' && ($chemin?.state.apprendre ?? 0) >= 1 ? pair('bulleConjugaison', t('accueil.bulle.conjugaison'))
    : step === 'apprendre' ? pair('bulleGrammaire', t('accueil.bulle.grammaire'))
    : step === 'quiz' ? pair('bulleQuiz', t('accueil.bulle.quiz'))
    : null,
  )
  let bubble = $derived(
    examP !== 'aucun' ? pair('bulleDebut', t('accueil.bulle.debut'))
    : step === 'fini' ? pair('bulleFini', t('accueil.bulle.fini'))
    : nudge ? nudge
    : reached ? pair('bulleFini', t('accueil.bulle.objectifAtteint'))
    : menu ? [`${menu.fete.salut.ro}`, menu.fete.salut.fr]
    : frost && today === 0 ? pair('bulleFlamme', t('accueil.bulle.flammeRepart', { xp: streakMin }))
    : notice === 'perdue' ? pair('bulleRetour', t('accueil.bulle.retour'))
    : today > 0 ? pair('bulleEncore', t('accueil.bulle.encore'))
    : pair('bulleDebut', t('accueil.bulle.debut')),
  )
  // Session quittée en cours de route : la carte propose de la reprendre.
  const enCours = !!readJour()
  // Allié de la prochaine scène, pour « Découvrir 5 nouveaux mots ? ».
  let jourCta = $derived({
    t: t('accueil.jour.vocabulaire'),
    s: enCours ? t('accueil.jour.reprendre') : jourSub,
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
      k: [t('menuFete.motsDeLaFete'), gramDone || !gram ? t('menuFete.apprendre') : t('menuFete.grammaireDeFete'), t('menuFete.quizDeFete')],
      t: [nom, !gramDone && gram ? gram.titre : undefined, t('titresSeance.quizFete', { nom })],
      s: [t('menuFete.fiche'), !gramDone && gram ? `« ${gram.ro} »` : undefined, t('menuFete.quizSous')],
      short: [t('menuFete.motsDe', { nom }), undefined, t('menuFete.quizCourt')],
    }
  })
  function startApprendreOuFete() {
    if (menu && FETE_GRAM[menu.fete.id] && ($chemin?.state.apprendre ?? 0) < 1) go('accueil', `fetegram/${menu.fete.id}`)
    else void startApprendre()
  }
  function startQuiz() {
    if (menu) {
      const pool = feteItems(menu.fete)
      practice.current = { title: t('titresSeance.quizFete', { nom: menu.fete.ro }), itemIds: [], kinds: [], pool, chemin: true }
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
      <span class="r-txt"><b>{inv.coffres.length > 1 ? t('accueil.coffre.plusieurs', { n: inv.coffres.length }) : t('accueil.coffre.unSeul', { label: chestLabel(chest) })}</b> <span class="muted">· {chestOrigin(chest)}</span></span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
    </a>
{/snippet}

<section class="home" bind:this={homeEl}>
  <div class="head">
    <span class="langue" aria-label={t('accueil.langueApprise', { langue: t(`langues.${cible}`), niveau: niveauCible })}>
      {#if cible === 'ro'}
        <svg width="22" height="16" viewBox="0 0 22 16" aria-hidden="true"><rect width="7.34" height="16" fill="#0b3d91"/><rect x="7.34" width="7.34" height="16" fill="#f4c20d"/><rect x="14.68" width="7.34" height="16" fill="#cc1126"/></svg>
      {:else}
        <!-- Pas de drapeau pour l'anglais (britannique ou américain ? la langue n'est pas un pays) : le code de langue. -->
        <svg width="22" height="16" viewBox="0 0 22 16" aria-hidden="true"><rect width="22" height="16" rx="3" fill="#2f4a7a"/><text x="11" y="11.6" text-anchor="middle" font-size="9" font-weight="700" fill="#fff" font-family="system-ui, sans-serif">{cible.toUpperCase()}</text></svg>
      {/if}
      <span class="niv">{niveauCible}</span>
    </span>
    <a class="avatar" class:cadre-brode={$lookLive.cadre === 'brode'} class:cadre-dore={$lookLive.cadre === 'dore'} class:cadre-vigne={$lookLive.cadre === 'vigne'} href="#/profil" aria-label={t('nav.profil')}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7"/></svg></a>
    {#if streak}
      <div class="pills">
        <a class="pill" href="#/accueil/calendrier" class:hi={streak.todayValidated} aria-label={t(frost ? 'accueil.serie.ouvrirGelee' : 'accueil.serie.ouvrir', { n: streak.streak })}>
          <svg class:gele={frost} width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="var(--flamme)" d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z"/><path fill="var(--flamme-coeur)" d="M12 11c.6 2 3 3 3 6a3 3 0 0 1-6 0c0-1.5 1-2.5 1.5-3 .2 1 .8 1.5 1.5 1.5 0-2-.6-3 0-4.5z"/></svg>{streak.streak}
        </a>
        {#if h}
          <a class="pill" href="#/profil/coeurs" aria-label={h.nextAt ? t('accueil.coeurs.ouvrirProchain', { n: h.count, heure: hhmm(h.nextAt) }) : t('accueil.coeurs.ouvrir', { n: h.count })}>
            <img src={objetIcon(h.count > 0 ? 'coeur' : 'coeur-vide')} alt="" width="16" height="16" class="px" />{h.count}
          </a>
        {/if}
        <button class="pill gelp" class:vide={gels === 0} data-gel type="button" aria-label={t('accueil.gels', { n: gels })}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={GIVRE} stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3 7l18 10M21 7L3 17"/></svg>{gels}
        </button>
      </div>
    {/if}
  </div>
  <div class="hello">
    <h1 lang={getTargetLang()} bind:this={greetEl}><span class="w1"><Lettres t="{greet}," /></span> <span class="name"><Lettres t="Léo" /></span></h1>
  </div>

  {#if notice && streak}
    <div class="notice" role="status">
      {#if notice === 'perdue'}
        <span class="n-txt"><span class="n-t">{t('accueil.bandeau.titre')}</span>
          <span class="muted s13">{t('accueil.bandeau.corps', { n: streak.record, xp: streakMin })}</span></span>
      {/if}
      <button class="n-close" aria-label={t('accueil.bandeau.fermer')} onclick={closeNotice}>×</button>
    </div>
  {/if}

  <TestEnPause />

  {#if frost}<HomeFrost />{/if}

  {#if fete && (!menu || examP !== 'aucun')}<FeteCard occ={fete} />{/if}

  {#if chest && pause}{@render ruban()}{/if}

  {#if pause && h}
    <div class="card pause">
      <div class="p-top">
        <Cigogne humeur="triste" taille={72} />
        <div class="p-txt">
          <span class="label">{t('accueil.pause.titre')}</span>
          <span class="p-big">{h.nextAt ? t('accueil.pause.reprise', { heure: hhmm(h.nextAt) }) : t('accueil.pause.repriseBientot')}</span>
          <span class="muted s13">{t('accueil.pause.coeurRegagne')}</span>
        </div>
      </div>
      <span class="muted s14">{t('accueil.pause.essaisUtilises')}{paused ? ` ${t(`accueil.pause.garde.${pausedType}`, { question: paused.question })}` : ''}</span>
      <CoeursLigne count={0} size={16} />
      {#if plumes > 0}<button class="btn block plume" onclick={plume}><img src={lookOf(inv, 'plume')} alt="" width="22" height="22" />{t('accueil.pause.plume', { n: PLUME_GAIN })}</button>{/if}
    </div>
    <div class="card open">
      <span class="label">{t('accueil.pause.toujoursOuvert')}</span>
      <span class="s14">{t('accueil.pause.toujoursOuvertListe')}</span>
    </div>
    <div class="grow"></div>
    <button class="today" onclick={() => go('reviser', counts.due + counts.fresh > 0 ? 'session' : '')}>
      <span class="t-t">{t('accueil.revisions.titre')}</span>
      <span class="t-s">{counts.due ? t('accueil.revisions.aRevoirSansCoeur', { n: counts.due }) : t('accueil.revisions.gratuites')}</span>
    </button>
    <CarteJeu compact />
  {:else}
    <!-- Accueil « bento » (VALIDÉ le 2026-12-20) : la session du jour d'abord, puis la scène (ciel vide rogné), puis le reste. -->
    {#if feteFin && duel}<FeteFin {duel} onduel={feteDuel} onlater={() => void feteLater()} />{/if}
    {#if examP !== 'aucun' && $exam?.state}
      <ExamCard ctx={$exam} state={$exam.state} phase={examP} />
    {:else if $chemin && $exam}
      <FilDuJour state={$chemin.state} {step} jour={jourCta} fete={menuFil}
        apprendre={startApprendreOuFete} quiz={startQuiz}
        {duel} hold={feteFin || h2 || (!feteVue && step === 'fini')} bind:this={filRef} />
    {/if}

    <div class="feuWrap"><FeuDeCamp {today} {goal} {reached} {bubble} festive={!!menu} streakText={streak?.todayValidated ? t('accueil.serie.validee') : t('accueil.serie.valideeDes', { xp: streakMin })} /></div>

    {#if paused}
      <a class="more" href={paused.route}>
        <span class="m-txt"><span class="m-t">{t(`accueil.reprendre.titre.${pausedType}`)}</span><span class="muted s13">{t(`accueil.reprendre.garde.${pausedType}`, { question: paused.question })}</span></span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
      </a>
    {/if}

    <!-- Offre avec IA (roumain seulement : Lilia et le niveau affiché sont ceux du roumain). -->
    {#if cible === 'ro'}<TuileParler />{/if}

    <div class="tiles" use:reveal>
      <button class="tile rev" onclick={() => go('reviser', counts.due + counts.fresh > 0 ? 'session' : '')}>
        <span class="t-lab">{t('accueil.tuile.aRevoir')}</span>
        <span class="t-big"><span class="t-ic" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/></svg></span>{t('accueil.tuile.mots', { n: counts.due })}</span>
        <span class="t-go">{t('accueil.tuile.reviser', { min: Math.max(1, Math.round(counts.due / 4)) })}</span>
      </button>
      <StageStrip tile />
    </div>
    <span class="lab" use:reveal>{t('accueil.pourLePlaisir')}</span>
    <div class="sec jeuSec" use:reveal><CarteJeu /></div>
    {#if cible === 'ro'}
      <TonNiveau />
    {:else}
      <!-- Bientôt (grisé, pas cliquable) : de quoi comprendre où va l'app, sans faux niveaux. -->
      <div class="soon" aria-label={t('accueil.bientotDisponible')}>
        <div class="soon-hd"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>{t('accueil.bientot')}</div>
        <div class="soon-box">
          <div class="soon-r"><span class="soon-ic" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.5 7.2L4 20l1-4.5A8 8 0 1 1 21 12z"/></svg></span><div><b>{t('accueil.parlerAvecLilia')}</b><small>{t('accueil.parlerAvecLiliaSous')}</small></div></div>
          <div class="soon-r"><span class="soon-ic" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg></span><div><b>{t('accueil.niveauParCompetence')}</b><small>{t('accueil.niveauParCompetenceSous')}</small></div></div>
        </div>
      </div>
    {/if}
    {#if chest}{@render ruban()}{/if}
    <ProchaineFete />
    {#if examOffert}
      <ExamTile bind:el={tuileExamen} />
      <ExamBadge tile={tuileExamen} />
    {/if}
  {/if}
</section>

<style>
  /* Accueil A « Respiration » (lot 20, VALIDÉ le 2026-12-12) : plus d'espace, un petit titre par bloc, ~2 écrans. */
  .home { display: flex; flex-direction: column; gap: 14px; padding-bottom: 24px; min-height: calc(100dvh - var(--tabbar-h) - 48px - env(safe-area-inset-top)); }
  .head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 2px; min-height: 44px; }
  .head .avatar { order: 3; }
  .avatar { width: 44px; height: 44px; flex: none; border-radius: 999px; background: transparent; border: 0; display: grid; place-items: center; transition: transform .08s, opacity .08s; }
  .avatar:active { transform: scale(.9); opacity: .7; }
  .hello { display: flex; flex-direction: column; gap: 2px; min-width: 0; margin: 14px 0 6px; }
  .lab { margin-top: 34px; margin-bottom: -4px; font-size: 17px; font-weight: 700; color: var(--text); }
  .sec { display: flex; flex-direction: column; }
  .jeuSec { overflow-x: clip; }
  .langue { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 12px; border-radius: 999px; background: var(--surface); color: var(--text); font-size: 15px; }
  .langue .niv { font-size: 12px; font-weight: 800; background: color-mix(in srgb, var(--juste) 18%, transparent); color: var(--juste); border-radius: 6px; padding: 2px 6px; }
  .tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 6px; }
  .tiles .tile { min-height: 108px; padding: 14px; display: flex; flex-direction: column; gap: 6px; box-sizing: border-box; border-radius: 18px; background: var(--surface); color: var(--text); text-align: left; border: 0; font: inherit; cursor: pointer; text-decoration: none; }
  .tiles :global(a.tile) { background: var(--surface); }
  .tile .t-lab { font-size: 12px; font-weight: 800; letter-spacing: .05em; text-transform: uppercase; color: var(--text-2); }
  .tile .t-big { display: flex; align-items: center; gap: 8px; font-size: 24px; font-weight: 800; }
  .tile .t-ic { width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; background: color-mix(in srgb, var(--accent-btn) 14%, transparent); color: var(--accent-btn); }
  .tile .t-go { margin-top: auto; font-size: 14px; font-weight: 800; }
  .soon { display: flex; flex-direction: column; gap: 8px; margin-top: 18px; }
  .soon-hd { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 800; letter-spacing: .05em; text-transform: uppercase; color: var(--text-2); }
  .soon-hd::after { content: ''; flex: 1; height: 1px; background: var(--line); }
  .soon-box { border: 1.5px dashed var(--line); border-radius: 18px; overflow: hidden; }
  .soon-r { display: flex; align-items: center; gap: 12px; padding: 12px 14px; color: var(--text-2); }
  .soon-r + .soon-r { border-top: 1.5px dashed var(--line); }
  .soon-r b { display: block; font-size: 15px; }
  .soon-r small { font-size: 13px; }
  .soon-ic { width: 40px; height: 40px; display: grid; place-items: center; color: var(--text-2); opacity: .7; }
  .home > .ruban { margin-top: 2px; }
  .home :global(.fil) { margin-top: 10px; }
  /* Le ciel vide au-dessus de Barza est rogné (la carte de session est juste au-dessus). */
  .feuWrap { overflow: clip; }
  /* Scène de l'étang (v0.64) : pleine image, plus de ciel vide à rogner au-dessus (l'ancienne scène du feu remontait de 16,4vw). */
  .feuWrap > :global(.scenes) { margin-top: 14px; }
  .hello h1 :global(.name) { display: inline-block; position: relative; transition: color .25s; }
  .hello h1 :global(.name.red) { color: var(--accent); }
  .hello h1 { margin: 0; font-size: clamp(26px, 8.4vw, 34px); line-height: 1.08; font-weight: 700; letter-spacing: -.01em; }
  /* Feu, cœur et glace collés au profil (à droite), la pastille de langue reste à gauche. */
  .pills { display: flex; gap: 8px; flex: none; margin-left: auto; }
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
