<script lang="ts">
  import Cible from '../Cible.svelte'
  // J3 (gagné, +2 cœurs) et J6 (raté, on rejoue) du lot 14.
  import { avecPrenom } from '../compte/etat.svelte'
  import { t } from '../../i18n'
  import { getTargetLang } from '../../engine/langs'
  import { MINIGAME_GAIN } from '../../engine/hearts'
  import CoeursLigne from '../coeurs/CoeursLigne.svelte'
  import { heartsLive } from '../coeurs/store'
  import { vulpita, type Retenir } from './assets'
  import type { TropheeUp } from '../../db/trophees-data'
  import TropheeGagne from '../trophees/TropheeGagne.svelte'

  let { ups = [], won, gained, label, sub, retenir, demain, onagain, onclose }: {
    /** Montées de palier des trophées (v0.47). */
    ups?: TropheeUp[]
    won: boolean
    /** +2 cœurs gagnés (première victoire du jour). */
    gained: boolean
    label: string
    sub: string
    retenir: Retenir[]
    demain: string
    onagain: () => void
    onclose: () => void
  } = $props()
  let h = $derived($heartsLive)
</script>

<section class="fin">
  <div class="grow"></div>
  <div class="top">
    <img src={vulpita(won ? 'fiere' : 'decue')} alt={won ? t('minijeuFin.fiere') : t('minijeuFin.decue')} width="130" height="141" />
    <span class="label">{label}</span>
    <h1>{won ? avecPrenom('minijeuFin.bravo') : t('minijeuFin.pasCetteFois')}</h1>
    <span class="muted s14">{sub}</span>
    {#if won && h}
      <span class="gain">
        <CoeursLigne count={h.count} size={22} />
        {#if gained}<b>+{MINIGAME_GAIN}</b>{/if}
      </span>
      {#if !gained}<span class="muted s13">{t('minijeuFin.dejaGagne')}</span>{/if}
    {/if}
  </div>
  {#if won && ups.length}<TropheeGagne {ups} />{/if}
  <div class="card ret">
    <span class="label">{t('minijeuFin.aRetenir')}</span>
    {#each retenir as r, k (k)}
      <span><b lang={getTargetLang()}><Cible text={r.ro} part="texte" /></b> <span class="muted">· {r.note}</span></span>
    {/each}
    <span class="muted s12">{won ? demain : t('minijeuFin.aucunCoeur')}</span>
  </div>
  <div class="grow"></div>
  {#if won}
    <button class="btn block" onclick={onclose}>{t('minijeuFin.continuer')}</button>
    <button class="link" onclick={onagain}>{t('minijeuFin.rejouer')}</button>
  {:else}
    <button class="btn block" onclick={onagain}>{t('minijeuFin.rejouer')}</button>
    <button class="link" onclick={onclose}>{t('minijeuFin.plusTard')}</button>
  {/if}
</section>

<style>
  .fin { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 32px - env(safe-area-inset-top)); }
  .grow { flex: 1; }
  .top { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; }
  .top img { margin-bottom: 6px; }
  h1 { margin: 0; font-size: 30px; font-weight: 700; }
  .gain { display: flex; align-items: center; gap: 8px; margin-top: 6px; }
  .gain b { font-family: var(--font-title); font-size: 22px; color: var(--accent); }
  .ret { display: flex; flex-direction: column; gap: 6px; padding: 10px 14px; font-size: 14px; }
  .label { font-size: 13px; font-weight: 700; color: var(--ocre); }
  .ret .label { color: var(--text-2); }
  .link { min-height: 52px; background: none; border: 0; color: var(--text-2); font: inherit; font-size: 15px; cursor: pointer; }
  .s14 { font-size: 14px; } .s13 { font-size: 13px; } .s12 { font-size: 12px; }
</style>
