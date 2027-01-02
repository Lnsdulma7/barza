<script lang="ts">
  import { getTargetLang } from '../../engine/langs'
  import { placementFor } from '../../engine/placement'
  import { BOOT_TARGET_LANG } from '../../engine/langs'
  import { liveQuery } from 'dexie'
  import { db } from '../../db/db'
  import { GIVRE, xpLive } from '../xp/store'
  import { onMount } from 'svelte'
  import { CANDO_GOALS, loadProgressContext, syncCanDo } from '../../db/progress-data'
  import { groupErrors, levelProgress, periodStart, wordsSeen } from '../../engine/progress'
  import { memoryStates } from '../../engine/progression'
  import { palierLabel } from '../../engine/rank'
  import { ALLIES } from '../../db/journey-data'
  import { journeyLive } from '../voyage/store'
  import { heartsLive, hhmm, objetIcon } from '../coeurs/store'
  import { skinIcon } from '../skins/store'
  import Icone from '../boutique/Icone.svelte'
  import { titreAffiche } from '../../engine/boutique'
  import PixIco from '../progress/PixIco.svelte'
  import { lookLive as look } from '../look'
  import { allySprite } from '../voyage/assets'
  import Cigogne from '../Cigogne.svelte'
  import BoutiqueVestiaire from '../boutique/BoutiqueVestiaire.svelte'
  import Etagere from '../trophees/Etagere.svelte'
  import { compte, prenomJoueur } from '../compte/etat.svelte'
  import Deconnexion from '../compte/Deconnexion.svelte'
  import Portrait from '../compte/Portrait.svelte'
  import Leu from '../lei/Leu.svelte'
  import LeiBareme from '../lei/LeiBareme.svelte'
  import { leiBalance, syncLeiBonuses } from '../../db/lei-data'
  import { openSeenWords } from '../cards-filter.svelte'
  import { t } from '../../i18n'
  import { regles } from '../../engine/hearts'
  import { localeOf } from '../../i18n/helpers'

  // Profil (audit UX/UI 2026-12-16) : trois parties nettes. En haut Barza, le rang et 3 chiffres ;
  // au milieu « Mon carnet » en liste simple ; réglages et sauvegarde sur un écran à part (roue dentée).
  // Boutique et Vestiaire restent sur l'accueil.
  let deconnexion = $state(false)
  const journey = journeyLive()
  const progress = liveQuery(() => loadProgressContext())
  onMount(() => { syncCanDo(); syncLeiBonuses() })
  const lei = liveQuery(() => leiBalance())
  let leiOpen = $state(false)
  let hub = $derived.by(() => {
    const c = $progress
    if (!c) return null
    const now = new Date()
    // Le test de niveau anglais (A1-B2) ne dit rien des objectifs CECR du roumain : l'onglet reste B1.
    const lvl = placementFor(c.profile, getTargetLang())?.level?.slice(0, 2)
    const level = (lvl === 'B2' || lvl === 'C1' ? lvl : 'B1') as 'B1' | 'B2' | 'C1'
    return {
      seen: wordsSeen(c.cards, c.liveItems),
      mastered: memoryStates(c.cards, c.liveItems, now).maitrisees,
      level,
      cando: levelProgress(CANDO_GOALS, c.canDo, level),
      errorPoints: groupErrors(c.attempts, c.items, periodStart('30j', now)).length,
    }
  })
  const profile = liveQuery(() => db.profile.get('me'))
  const xp = xpLive()
  let gels = $derived($xp ? $xp.streak.freezes + $xp.streak.boughtLeft : 0)
  import { PLUS_OUVERT } from '../../engine/offre'
  import { abonnement } from '../plus/actif.svelte'
</script>

{#snippet chevron()}
  <svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
{/snippet}

<section>
  <div class="top">
    <a class="gear" href="#/profil/reglages" aria-label={t('profil.reglagesAria')}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>
    </a>
  </div>

  <div class="ph">
    <div class="cadre-p" class:cadre-brode={$look.cadre === 'brode'} class:cadre-dore={$look.cadre === 'dore'} class:cadre-vigne={$look.cadre === 'vigne'}><Cigogne humeur="fiere" taille={112} touchable /></div>
    <h1>{prenomJoueur() ?? t('compte.monProfil')}</h1>
    {#if $profile?.look?.titre}{@const titre = titreAffiche($profile.look.titre)}<span class="tit" lang={titre.lang}>{titre.nom}</span>{/if}
    {#if $journey}
      <span class="rang">{palierLabel($journey.palier)}</span>
      {#if $journey.next}<span class="bar" aria-hidden="true"><span style:width="{Math.round($journey.next.ratio * 100)}%"></span></span>{/if}
    {/if}
  </div>

  {#if $xp}
    <div class="nums">
      <a href="#/profil/calendrier" aria-label={t('profil.serieAria', { jours: $xp.streak.streak, record: $xp.streak.record, n: gels })}>
        <b>{t('profil.jours', { n: $xp.streak.streak })}</b><span>{t('profil.serie')}</span>
        <span class="sub">{t('profil.record', { n: $xp.streak.record })}{#if gels} · <span style:color={GIVRE} data-gel role="button" tabindex="0">{t('profil.gels', { n: gels })}</span>{/if}</span>
      </a>
      <div><b>{$xp.total.toLocaleString(localeOf())}</b><span>{t('profil.xp')}</span></div>
      {#if hub}
        <a href="#/reviser/cartes" onclick={openSeenWords} aria-label={t('profil.motsVusAria', { vus: hub.seen, maitrises: hub.mastered })}>
          <b>{hub.seen}</b><span>{t('profil.motsVus')}</span><span class="sub">{t('profil.maitrises', { n: hub.mastered })}</span>
        </a>
      {/if}
    </div>
  {/if}

  {#if !compte.actif}
    <a class="card reg compte" href={compte.connus.length ? '#/profil/compte/retour' : '#/profil/compte/entree'}><Portrait taille={44} /><span class="grow"><b>{t('compte.profil.garder')}</b><span>{t('compte.profil.garderSous')}</span></span>{@render chevron()}</a>
  {/if}

  <label class="card reg prenom">
    <span class="grow"><b>{t('profil.prenom.titre')}</b><span>{t('profil.prenom.sous')}</span></span>
    <input type="text" maxlength="30" autocomplete="given-name" value={prenomJoueur() ?? ''} aria-label={t('profil.prenom.titre')}
      onchange={(e) => void db.profile.update('me', { prenom: e.currentTarget.value.trim() })} />
  </label>

  <BoutiqueVestiaire />

  {#if !PLUS_OUVERT && abonnement.actif}
    <a class="card reg" href="#/profil/suivi"><span class="grow"><b>{t('suivi.titre')}</b><span>{t('suivi.sous')}</span></span>{@render chevron()}</a>
  {/if}

  <h2>{t('profil.carnet')}</h2>
  <nav class="card list" aria-label={t('profil.carnet')}>
    <a href="#/profil/stats"><span class="gi"><PixIco name="stats" size={30} /></span><span class="grow"><b>{t('profil.stats.titre')}</b><span>{t('profil.stats.sous')}</span></span>{@render chevron()}</a>
    <a href="#/profil/cecr"><span class="gi"><Icone objet={{ icone: 'titre' }} size={30} /></span><span class="grow"><b>{t('profil.cecr.titre')}</b><span>{hub ? t('profil.cecr.sous', { done: hub.cando.done, total: hub.cando.total, niveau: hub.level }) : t('profil.cecr.sousVide')}</span></span>{@render chevron()}</a>
    <a href="#/profil/erreurs"><span class="gi"><PixIco name="err" size={30} /></span><span class="grow"><b>{t('profil.erreurs.titre')}</b><span>{hub ? (hub.errorPoints ? t('profil.erreurs.sous', { n: hub.errorPoints }) : t('profil.erreurs.rien')) : t('profil.erreurs.sousVide')}</span></span>{@render chevron()}</a>
    <a href="#/profil/succes"><span class="gi"><PixIco name="med" size={30} /></span><span class="grow"><b>{t('profil.succes.titre')}</b><span>{t('profil.succes.sous')}</span></span>{@render chevron()}</a>
    <a href="#/profil/records"><span class="gi"><PixIco name="rec" size={30} /></span><span class="grow"><b>{t('profil.records.titre')}</b><span>{t('profil.records.sous')}</span></span>{@render chevron()}</a>
    <a href="#/profil/carnet"><span class="gi"><img class="px" src={allySprite(BOOT_TARGET_LANG === 'en' ? 'peggy' : BOOT_TARGET_LANG === 'es' ? 'carmen' : BOOT_TARGET_LANG === 'de' ? 'greta' : BOOT_TARGET_LANG === 'it' ? 'tommaso' : BOOT_TARGET_LANG === 'ru' ? 'timofei' : BOOT_TARGET_LANG === 'pl' ? 'halina' : BOOT_TARGET_LANG === 'uk' ? 'oksana' : BOOT_TARGET_LANG === 'sw' ? 'neema' : BOOT_TARGET_LANG === 'el' ? 'eleni' : BOOT_TARGET_LANG === 'ja' ? 'tanaka' : BOOT_TARGET_LANG === 'zh' ? 'wang' : BOOT_TARGET_LANG === 'ko' ? 'park' : 'bunica')} alt="" width="24" height="26" /></span><span class="grow"><b>{t('profil.famille.titre')}</b><span>{$journey ? t('profil.famille.sous', { n: $journey.met.length, total: ALLIES.size }) : t('profil.famille.sousVide')}</span></span>{@render chevron()}</a>
    <a href="#/profil/fetes"><span class="gi"><Icone objet={{ icone: 'martisor' }} size={30} /></span><span class="grow"><b>{t('profil.fetes.titre')}</b><span>{t('profil.fetes.sous')}</span></span>{@render chevron()}</a>
    <a href="#/profil/album"><span class="gi"><img class="px" src={skinIcon('craciun:potion')} alt="" width="24" height="24" /></span><span class="grow"><b>{t('profil.album.titre')}</b><span>{t('profil.album.sous')}</span></span>{@render chevron()}</a>
    <a href="#/profil/coeurs"><span class="gi"><img class="px" src={objetIcon('coeur')} alt="" width="22" height="22" /></span><span class="grow"><b>{t('profil.coeurs.titre')}</b><span>{$heartsLive ? `${t('profil.coeurs.sous', { n: $heartsLive.count, base: regles().base })}${$heartsLive.nextAt ? t('profil.coeurs.prochain', { heure: hhmm($heartsLive.nextAt) }) : ''}` : t('profil.coeurs.sousVide')}</span></span>{@render chevron()}</a>
    <button onclick={() => (leiOpen = true)} aria-haspopup="dialog"><span class="gi"><Leu size={22} /></span><span class="grow"><b>{t('profil.lei.titre')}</b><span>{t('profil.lei.sous', { n: ($lei ?? 0).toLocaleString(localeOf()) })}</span></span>{@render chevron()}</button>
  </nav>

  <Etagere />

  <a class="card reg" href="#/profil/reglages">
    <span class="gi"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></span><span class="grow"><b>{t('profil.reglages.titre')}</b><span>{t('profil.reglages.sous')}</span></span>{@render chevron()}
  </a>
  {#if compte.actif}
    <a class="card reg compte" href="#/profil/compte"><Portrait taille={44} /><span class="grow"><b>{t('compte.profil.monCompte')}</b><span>{compte.actif.email}</span></span>{@render chevron()}</a>
    <button class="btn secondary block" onclick={() => (deconnexion = true)}>{t('compte.deconnecter')}</button>
  {/if}
</section>

{#if deconnexion}<Deconnexion onclose={() => (deconnexion = false)} />{/if}
{#if leiOpen}<LeiBareme onclose={() => (leiOpen = false)} />{/if}

<style>
  section { display: grid; gap: 14px; padding-bottom: 12px; }
  .top { display: flex; justify-content: flex-end; align-items: center; }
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
  .reg.compte { background: var(--surface); }
  .gi { width: 40px; height: 40px; flex: none; border-radius: 10px; background: var(--surface-2); display: grid; place-items: center; }
  .grow { flex: 1; display: flex; flex-direction: column; gap: 1px; }
  .grow b { font-size: 16px; font-weight: 700; }
  .grow > span { font-size: 13px; color: var(--text-2); line-height: 1.35; }
  .chev { flex: none; color: var(--text-2); }
  .px { image-rendering: pixelated; }
  .prenom { display: flex; align-items: center; gap: 12px; }
  .prenom input { width: 38%; min-width: 0; min-height: 44px; padding: 0 12px; border-radius: 12px; border: 1.5px solid var(--line); background: var(--bg); color: var(--text); font: inherit; }
</style>
