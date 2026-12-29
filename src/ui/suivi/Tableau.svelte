<script lang="ts">
  import { onDestroy } from 'svelte'
  import { getTargetLang, quoted } from '../../engine/langs'
  import { t } from '../../i18n'
  import { localeOf } from '../../i18n/helpers'
  import Cigogne from '../Cigogne.svelte'
  import SubHead from '../progress/SubHead.svelte'
  import { suivi } from './etat.svelte'
  import { phrase } from '../../engine/phrases-langue'
  import { ENFANTS, PAUSE, SEMAINE, TEMPS, type EnfantId } from './exemples'

  let { famille }: { famille: boolean } = $props()

  // Le message « rien n'a été envoyé » ne vaut qu'au retour d'un envoi.
  onDestroy(() => (suivi.envoye = false))
  const choisir = (id: EnfantId) => {
    suivi.enfant = id
    suivi.envoye = false
  }

  let ids = $derived<EnfantId[]>(famille ? ['lina', 'tom'] : ['lina'])
  let enfant = $derived(ENFANTS[famille ? suivi.enfant : 'lina'])
  let actifs = $derived(enfant.jours.filter(Boolean).length)
  let langue = $derived(t(`langues.${getTargetLang()}`))
  // Lundi 4 janvier 2021 : les initiales des jours dans la langue de l'interface.
  const initiales = Array.from({ length: 7 }, (_, i) => new Date(2021, 0, 4 + i).toLocaleDateString(localeOf(), { weekday: 'narrow' }))
  const total = TEMPS.reduce((n, [, m]) => n + m, 0)
  const duree = (min: number) => (min < 60 ? t('stats.minutes', { n: min }) : t('stats.heures', { h: Math.floor(min / 60), m: String(min % 60).padStart(2, '0') }))
  const faibles = ['verbes', 'questions', 'maison'] as const
</script>

<SubHead title={t('suivi.titre')} />

<div class="onglets">
  {#each ids as id (id)}
    <button class:on={enfant.id === id} aria-pressed={enfant.id === id} onclick={() => choisir(id)}>{ENFANTS[id].nom}</button>
  {/each}
  {#if famille}<a href="#/profil/suivi/ajouter" aria-label={t('suivi.ajouter.titre')}>+</a>{/if}
</div>

{#if suivi.envoye}<p class="apercu" role="status">{t('suivi.rienEnvoye')}</p>{/if}

<div class="hero">
  <h2>{actifs ? t('suivi.travaille', { nom: enfant.nom, n: actifs }) : t('suivi.pause', { nom: enfant.nom })}</h2>
  <Cigogne humeur={actifs ? 'fiere' : 'contente'} taille={96} accessoire={null} />
</div>

<div class="card bloc">
  <div class="jours" role="img" aria-label={t('stats.joursAria', { actifs, total: 7 })}>
    {#each enfant.jours as fait, i (i)}<span><i class:fait>{fait ? '✓' : ''}</i>{initiales[i]}</span>{/each}
  </div>
  {#if actifs}
    {#if actifs >= suivi.objectif}<p class="tenu">{t('suivi.tenu', { n: suivi.objectif })}</p>{/if}
    <span class="note">{langue} · <b>{SEMAINE.sessions}</b> {t('stats.sessions', { n: SEMAINE.sessions })}</span>
  {:else}
    <p class="note">{t('suivi.pauseTexte', { n: PAUSE.maitrises })}</p>
  {/if}
</div>

{#if actifs}
  <a class="btn block" href="#/profil/suivi/bravo">{t('suivi.bravo.titre')}</a>

  <div class="card bloc controle">
    <b class="petit">{t('stats.controleJours', { n: 5 })}</b>
    <b class="sujet">{t('suivi.sujet')}</b>
    <span class="petit">{t('suivi.notions', { n: SEMAINE.acquises, total: SEMAINE.notions })}</span>
  </div>

  <div class="chiffres">
    <div class="card bloc"><b class="grand">{SEMAINE.maitrises}</b><span class="note">{t('suivi.maitrises')}</span><small>{t('stats.gagnes', { n: SEMAINE.gagnes })}</small></div>
    <div class="card bloc"><b class="grand">{SEMAINE.retenus} %</b><span class="note">{t('suivi.retenus')}</span><small>{t('suivi.pointsDePlus', { n: SEMAINE.pointsDePlus })}</small></div>
  </div>

  <h2 class="titre">{t('suivi.temps')}</h2>
  <div class="card bloc">
    <span><b class="grand">{duree(total)}</b> {t('suivi.dontConversations', { n: SEMAINE.conversations })}</span>
    <div class="parts">
      {#each TEMPS as [activite, min] (activite)}
        <span>{activite === 'conversation' ? t('plus.compare.conversation') : t(`stats.activite.${activite}`)}</span>
        <span class="piste"><i style:width="{(min / TEMPS[0][1]) * 100}%"></i></span>
        <b>{duree(min)}</b>
      {/each}
    </div>
  </div>

  <div class="card bloc aide">
    <b class="petit">{t('suivi.aide')}</b>
    <b class="phrase" lang={getTargetLang()}>{quoted(phrase('journee'))}</b>
    <span class="note">{t('suivi.aideTexte', { nom: enfant.nom })}</span>
  </div>

  <h2 class="titre">{t('stats.renforcer')}</h2>
  <div class="card liste">
    {#each faibles as f (f)}<div class="ligne"><span><b>{t(`suivi.faibles.${f}`)}</b></span></div>{/each}
  </div>

  <div class="card liste">
    <a class="ligne" href="#/profil/suivi/objectif"><span><b>{t('suivi.objectif.ligne', { n: suivi.objectif })}</b><small>{suivi.propose ? t('suivi.objectif.attente', { n: suivi.propose, nom: enfant.nom }) : t('suivi.objectif.ensemble')}</small></span><span aria-hidden="true">›</span></a>
  </div>
{:else}
  <div class="card bloc">
    <b>{t('suivi.avant')}</b>
    <span class="note">{t('suivi.avantTexte', { n: PAUSE.jours, total: PAUSE.objectif, min: PAUSE.minutes })}</span>
  </div>
{/if}

<div class="card liste">
  <a class="ligne" href="#/profil/suivi/bilans"><span><b>{t('suivi.bilans.titre')}</b><small>{t('suivi.bilans.sous')}</small></span><span aria-hidden="true">›</span></a>
</div>
<p class="note">{t('suivi.prive', { nom: enfant.nom })}</p>

<style>
  .onglets { display: flex; gap: 8px; }
  .onglets > * {
    min-width: 48px; min-height: 48px; padding: 0 18px; border-radius: 999px; border: 0; background: var(--surface-2); color: var(--text);
    font: inherit; font-weight: 700; display: grid; place-items: center; text-decoration: none; cursor: pointer; box-sizing: border-box;
  }
  .onglets .on { background: var(--text); color: var(--bg); }
  .jours { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
  .jours span { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 12px; color: var(--text-2); }
  .jours i { width: 100%; max-width: 36px; aspect-ratio: 1; border-radius: 999px; background: var(--line); display: grid; place-items: center; font-style: normal; font-weight: 700; color: #fff; }
  .jours i.fait { background: #3f8d57; }
  .tenu { margin: 0; padding: 8px; border-radius: 10px; text-align: center; font-weight: 700; font-size: 14px; background: color-mix(in srgb, #3f8d57 18%, transparent); }
  .controle { background: var(--exam); border-color: var(--exam); color: var(--exam-on); }
  .petit { font-size: 12px; }
  .sujet { font-family: var(--font-title); font-size: 19px; }
  .chiffres { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .chiffres .bloc { gap: 4px; }
  .chiffres small { font-size: 12px; font-weight: 700; }
  .grand { font-family: var(--font-title); font-size: 26px; }
  .parts { display: grid; grid-template-columns: auto 1fr auto; gap: 8px 10px; align-items: center; font-size: 13px; }
  .parts b { text-align: right; white-space: nowrap; }
  .piste { height: 10px; border-radius: 999px; background: var(--surface-2); overflow: hidden; }
  .piste i { display: block; height: 100%; background: var(--ocre); }
  .aide { background: color-mix(in srgb, var(--ocre) 16%, var(--surface)); }
  .aide .phrase { font-family: var(--font-title); font-size: 19px; font-weight: 700; }
</style>
