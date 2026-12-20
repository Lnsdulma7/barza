<script lang="ts">
  import { liveQuery } from 'dexie'
  import { db } from '../../db/db'
  import { GIVRE, xpLive } from '../xp/store'
  import { onMount } from 'svelte'
  import { CANDO_GOALS, loadProgressContext, syncCanDo } from '../../db/progress-data'
  import { groupErrors, levelProgress, periodStart, wordsSeen, cardsByState } from '../../engine/progress'
  import { palierLabel } from '../../engine/rank'
  import { ALLIES } from '../../db/journey-data'
  import { journeyLive } from '../voyage/store'
  import { heartsLive, hhmm, objetIcon } from '../coeurs/store'
  import { skinIcon } from '../skins/store'
  import Icone from '../boutique/Icone.svelte'
  import PixIco from '../progress/PixIco.svelte'
  import { lookLive as look } from '../look'
  import { allySprite } from '../voyage/assets'
  import Cigogne from '../Cigogne.svelte'
  import BoutiqueVestiaire from '../boutique/BoutiqueVestiaire.svelte'
  import Etagere from '../trophees/Etagere.svelte'
  import Leu from '../lei/Leu.svelte'
  import LeiBareme from '../lei/LeiBareme.svelte'
  import { leiBalance, syncLeiBonuses } from '../../db/lei-data'
  import { openSeenWords } from '../cards-filter.svelte'

  // Profil (audit UX/UI 2026-12-16) : trois parties nettes. En haut Barza, le rang et 3 chiffres ;
  // au milieu « Mon carnet » en liste simple ; réglages et sauvegarde sur un écran à part (roue dentée).
  // Boutique et Vestiaire restent sur l'accueil.
  const journey = journeyLive()
  const progress = liveQuery(() => loadProgressContext())
  onMount(() => { syncCanDo(); syncLeiBonuses() })
  const lei = liveQuery(() => leiBalance())
  let leiOpen = $state(false)
  let hub = $derived.by(() => {
    const c = $progress
    if (!c) return null
    const now = new Date()
    const lvl = c.profile.placement?.level?.slice(0, 2)
    const level = (lvl === 'B2' || lvl === 'C1' ? lvl : 'B1') as 'B1' | 'B2' | 'C1'
    return {
      seen: wordsSeen(c.cards, c.liveItems),
      mastered: cardsByState(c.cards, c.liveItems, now).maitrisees,
      level,
      cando: levelProgress(CANDO_GOALS, c.canDo, level),
      errorPoints: groupErrors(c.attempts, c.items, periodStart('30j', now)).length,
    }
  })
  const profile = liveQuery(() => db.profile.get('me'))
  const xp = xpLive()
  let gels = $derived($xp ? $xp.streak.freezes + $xp.streak.boughtLeft : 0)
  const s = (n: number) => (n > 1 ? 's' : '')
</script>

{#snippet chevron()}
  <svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
{/snippet}

<section>
  <div class="top">
    <a class="back" href="#/accueil"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>Accueil</a>
    <a class="gear" href="#/profil/reglages" aria-label="Réglages et sauvegarde">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>
    </a>
  </div>

  <div class="ph">
    <div class="cadre-p" class:cadre-brode={$look.cadre === 'brode'} class:cadre-dore={$look.cadre === 'dore'} class:cadre-vigne={$look.cadre === 'vigne'}><Cigogne humeur="fiere" taille={112} touchable /></div>
    <h1>Léo</h1>
    {#if $profile?.look?.titre}<span class="tit" lang="ro">« {$profile.look.titre} »</span>{/if}
    {#if $journey}
      <span class="rang">{palierLabel($journey.palier)}</span>
      {#if $journey.next}
        {@const n = $journey.next}
        <span class="bar" aria-hidden="true"><span style:width="{Math.round(n.ratio * 100)}%"></span></span>
        <span class="muted small">Prochain palier : {n.canDo ? `${n.canDo.needed} « je peux » ${n.canDo.level} et ` : ''}{n.xp.needed.toLocaleString('fr-FR')} XP</span>
      {:else}
        <span class="muted small">Dernier palier atteint</span>
      {/if}
    {/if}
  </div>

  {#if $xp}
    <div class="nums">
      <a href="#/profil/calendrier" aria-label="Série de {$xp.streak.streak} jours, record {$xp.streak.record}, {gels} gel{s(gels)} : ouvrir le calendrier">
        <b>{$xp.streak.streak} j</b><span>série</span>
        <span class="sub">record {$xp.streak.record}{#if gels} · <span style:color={GIVRE} data-gel role="button" tabindex="0">{gels} gel{s(gels)}</span>{/if}</span>
      </a>
      <div><b>{$xp.total.toLocaleString('fr-FR')}</b><span>XP</span></div>
      {#if hub}
        <a href="#/reviser/cartes" onclick={openSeenWords} aria-label="{hub.seen} mots vus, dont {hub.mastered} maîtrisés : voir la liste">
          <b>{hub.seen}</b><span>mots vus</span><span class="sub">{hub.mastered} maîtrisé{s(hub.mastered)}</span>
        </a>
      {/if}
    </div>
  {/if}

  <h2>Mon carnet</h2>
  <nav class="card list" aria-label="Mon carnet">
    <a href="#/profil/stats"><span class="gi"><PixIco name="stats" size={30} /></span><span class="grow"><b>Statistiques</b><span>Révisions, rétention, mots par état</span></span>{@render chevron()}</a>
    <a href="#/profil/cecr"><span class="gi"><Icone objet={{ icone: 'titre' }} size={30} /></span><span class="grow"><b>Objectifs CECR</b><span>{hub ? `${hub.cando.done} sur ${hub.cando.total} « je peux » en ${hub.level}` : 'Ce que je sais faire'}</span></span>{@render chevron()}</a>
    <a href="#/profil/erreurs"><span class="gi"><PixIco name="err" size={30} /></span><span class="grow"><b>Journal d’erreurs</b><span>{hub ? (hub.errorPoints ? `${hub.errorPoints} point${s(hub.errorPoints)} à retravailler` : 'Rien à retravailler sur 30 jours') : 'Erreurs, par point'}</span></span>{@render chevron()}</a>
    <a href="#/profil/succes"><span class="gi"><PixIco name="med" size={30} /></span><span class="grow"><b>Succès</b><span>Badges brodés, bronze, argent, or</span></span>{@render chevron()}</a>
    <a href="#/profil/records"><span class="gi"><PixIco name="rec" size={30} /></span><span class="grow"><b>Mes records</b><span>Ton fantôme, par exercice</span></span>{@render chevron()}</a>
    <a href="#/profil/carnet"><span class="gi"><img class="px" src={allySprite('bunica')} alt="" width="24" height="26" /></span><span class="grow"><b>Carnet de famille</b><span>{$journey ? `${$journey.met.length} allié${s($journey.met.length)} sur ${ALLIES.size}` : 'Les gens rencontrés en route'}</span></span>{@render chevron()}</a>
    <a href="#/profil/fetes"><span class="gi"><Icone objet={{ icone: 'martisor' }} size={30} /></span><span class="grow"><b>Fêtes</b><span>Calendrier et souvenirs</span></span>{@render chevron()}</a>
    <a href="#/profil/album"><span class="gi"><img class="px" src={skinIcon('craciun:potion')} alt="" width="24" height="24" /></span><span class="grow"><b>Album des fêtes</b><span>Skins de fête portés et à gagner</span></span>{@render chevron()}</a>
    <a href="#/profil/coeurs"><span class="gi"><img class="px" src={objetIcon('coeur')} alt="" width="22" height="22" /></span><span class="grow"><b>Cœurs et objets</b><span>{$heartsLive ? `${$heartsLive.count} cœur${s($heartsLive.count)} sur 5${$heartsLive.nextAt ? ` · +1 à ${hhmm($heartsLive.nextAt)}` : ''}` : 'Ton sac'}</span></span>{@render chevron()}</a>
    <button onclick={() => (leiOpen = true)} aria-haspopup="dialog"><span class="gi"><Leu size={22} /></span><span class="grow"><b>Mes lei</b><span>{($lei ?? 0).toLocaleString('fr-FR')} lei · comment en gagner</span></span>{@render chevron()}</button>
  </nav>

  <BoutiqueVestiaire />
  <Etagere />

  <a class="card reg" href="#/profil/reglages">
    <span class="gi"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></span><span class="grow"><b>Réglages et sauvegarde</b><span>Objectif, sons, rappels, export</span></span>{@render chevron()}
  </a>
</section>

{#if leiOpen}<LeiBareme onclose={() => (leiOpen = false)} />{/if}

<style>
  section { display: grid; gap: 14px; padding-bottom: 12px; }
  .top { display: flex; justify-content: space-between; align-items: center; }
  .back { display: inline-flex; align-items: center; gap: 6px; color: var(--text-2); font-size: 14px; text-decoration: none; min-height: 44px; }
  .gear { display: grid; place-items: center; width: 48px; height: 48px; margin-right: -8px; color: var(--text-2); border-radius: 999px; }
  .ph { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; }
  .cadre-p { padding: 6px 14px 0; border-radius: 18px; border: 3px solid transparent; }
  .ph h1 { margin: 0; font-size: 28px; font-weight: 700; }
  .tit { color: var(--ocre); font-size: 16px; }
  .rang { font-weight: 700; color: var(--ocre); }
  .bar { width: 100%; max-width: 260px; height: 8px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .bar span { display: block; height: 100%; background: var(--ocre); }
  .small { font-size: 13px; }
  .nums { display: grid; grid-template-columns: repeat(3, 1fr); margin-top: 6px; }
  .nums > * { display: flex; flex-direction: column; align-items: center; gap: 0; padding: 8px 4px; color: var(--text); text-decoration: none; text-align: center; border-radius: 18px; }
  .nums > * + * { box-shadow: -1px 0 0 var(--line); border-radius: 0; }
  .nums b { font-size: 24px; font-weight: 800; line-height: 1.2; }
  .nums span { font-size: 13px; color: var(--text-2); }
  .nums .sub { font-size: 12px; }
  h2 { margin: 14px 0 0; font-size: 1.15rem; font-weight: 700; }
  .list { padding: 4px 0; display: grid; }
  .list > a, .list > button, .reg { display: flex; align-items: center; gap: 14px; min-height: 64px; padding: 8px 16px; color: var(--text); text-decoration: none; background: none; border: 0; font: inherit; text-align: left; cursor: pointer; width: 100%; }
  .list > * + * { box-shadow: inset 0 1px 0 var(--line); }
  .reg { padding: 8px 16px; }
  .gi { width: 40px; height: 40px; flex: none; border-radius: 10px; background: var(--surface-2); display: grid; place-items: center; }
  .grow { flex: 1; display: flex; flex-direction: column; gap: 1px; }
  .grow b { font-size: 16px; font-weight: 700; }
  .grow > span { font-size: 13px; color: var(--text-2); line-height: 1.35; }
  .chev { flex: none; color: var(--text-2); }
  .px { image-rendering: pixelated; }
</style>
