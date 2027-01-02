<script lang="ts">
  // S3 · Fin de session, partie XP (maquette validée, lot 8) : XP détaillée, objectif du jour, série.
  // Commune aux révisions, quiz, leçons et conjugaisons. `since` : début de la session.
  import { t } from '../../i18n'
  import { getTargetLang } from '../../engine/langs'
  import type { MessageKey } from '../../i18n'
  import { summarizeSession } from '../../engine/xp'
  import { declencher } from '../celebration/host.svelte'
  import Bareme from './Bareme.svelte'
  import NoteFin from '../lei/NoteFin.svelte'
  import { xpLive } from './store'

  let { since, cap }: { since: Date; cap?: import('../../engine/lei').Grade } = $props()
  const xp = xpLive()
  let showBareme = $state(false)
  let sum = $derived($xp ? summarizeSession($xp.todayAwards, since) : undefined)
  let bonus = $derived(($xp?.todayBonuses ?? []).filter((b) => b.at.getTime() >= since.getTime()).reduce((n, b) => n + b.amount, 0))
  let pct = $derived($xp ? Math.min(1, $xp.today / $xp.goal) : 0)

  // Pages de célébration (v0.28) : une fois par jour et par page, à la séance qui franchit le seuil de série ou l'objectif.
  // Elles s'ouvrent aussi si on quitte l'exercice avant la fin (voir CelebrationHost). Même porte d'entrée dans les deux cas.
  let decided = false
  $effect(() => {
    if (decided || !$xp || !sum) return
    decided = true
    void declencher($xp, Math.max(0, $xp.today - sum.total - bonus))
  })
</script>

<NoteFin {since} {cap} />

{#if $xp && sum}
  <div class="card xp">
    <span class="label">{t('xpFin.gagnee')}</span>
    {#each sum.lines as l}
      <div class="line"><span class="muted">{t('xpFin.categorie', { label: t(`xpCategorie.${l.category}` as MessageKey), n: l.count })}</span><span class="v">+{l.xp}</span></div>
    {/each}
    {#if bonus}<div class="line"><span class="muted">{t('xpFin.rappel')}</span><span class="v">+{bonus}</span></div>{/if}
    {#if sum.comboXp}<div class="line"><span class="muted">{t('xpFin.combo')}</span><span class="v">+{sum.comboXp}</span></div>{/if}
    {#if sum.boostXp}<div class="line"><span class="muted">{t(getTargetLang() === 'en' ? 'xpFin.moutarde' : getTargetLang() === 'es' ? 'xpFin.pimenton' : getTargetLang() === 'de' ? 'xpFin.raifort' : getTargetLang() === 'it' ? 'xpFin.huile' : getTargetLang() === 'ru' ? 'xpFin.sbiten' : getTargetLang() === 'pl' ? 'xpFin.cwikla' : getTargetLang() === 'uk' ? 'xpFin.ail' : getTargetLang() === 'sw' ? 'xpFin.achari' : getTargetLang() === 'ja' ? 'xpFin.yuzukosho' : getTargetLang() === 'zh' ? 'xpFin.lajiaoyou' : getTargetLang() === 'ko' ? 'xpFin.gochujang' : getTargetLang() === 'el' ? 'xpFin.tyrokafteri' : 'xpFin.piment')}</span><span class="v">+{sum.boostXp}</span></div>{/if}
    {#if sum.reduced.count}
      <div class="line"><span class="muted">{t('xpFin.reduite', { n: sum.reduced.count })}</span><span class="v dim">+{sum.reduced.xp}</span></div>
    {/if}
    {#if sum.errors}
      <div class="line"><span class="muted">{t('xpFin.erreurs', { n: sum.errors })}</span><span class="v dim">0</span></div>
    {/if}
    <div class="sep"></div>
    <div class="total"><span class="bold">{t('xpFin.total')}</span><span class="big">{t('xpFin.totalXp', { n: sum.total + bonus })}</span></div>
  </div>

  <div class="tiles">
    <div class="card tile">
      <span class="muted s12">{t('xpFin.objectif')}</span>
      <span class="bold">{t('xpFin.surGoal', { today: $xp.today, goal: $xp.goal })}</span>
      <div class="meter" role="progressbar" aria-label={t('xpFin.objectif')} aria-valuemin="0" aria-valuemax={$xp.goal} aria-valuenow={Math.min($xp.today, $xp.goal)}><div style:width="{pct * 100}%"></div></div>
    </div>
    <div class="card tile">
      <span class="muted s12">{t('xpFin.serie')}</span>
      <span class="bold streak">
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="var(--flamme)" d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z"/><path fill="var(--flamme-coeur)" d="M12 11c.6 2 3 3 3 6a3 3 0 0 1-6 0c0-1.5 1-2.5 1.5-3 .2 1 .8 1.5 1.5 1.5 0-2-.6-3 0-4.5z"/></svg>
        {t('xpFin.jours', { n: $xp.streak.streak })}
      </span>
      <span class="muted s12">{$xp.streak.todayValidated ? t('xpFin.validee') : t('xpFin.encore', { n: Math.max(0, $xp.streakMin - $xp.today) })}</span>
    </div>
  </div>
  <button class="link" onclick={() => (showBareme = true)}>{t('xpFin.comment')}</button>
  {#if showBareme}<Bareme onclose={() => (showBareme = false)} />{/if}
{/if}

<style>
  .xp { padding: 12px 14px; display: flex; flex-direction: column; }
  .label { font-size: 13px; font-weight: 700; color: var(--text-2); margin-bottom: 2px; }
  .line { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; font-size: 14px; padding: 4px 0; }
  .v { font-weight: 600; white-space: nowrap; }
  .v.dim { color: var(--text-2); }
  .sep { height: 1px; background: var(--line); margin: 6px 0; }
  .total { display: flex; justify-content: space-between; align-items: baseline; }
  .big { font-family: var(--font-title); font-size: 26px; font-weight: 700; color: var(--ocre); }
  .bold { font-weight: 700; }
  .s12 { font-size: 12px; }
  .tiles { display: flex; gap: 10px; }
  .tile { flex: 1; padding: 10px 12px; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
  .streak { display: flex; align-items: center; gap: 4px; }
  .meter { height: 8px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .meter div { height: 100%; background: var(--accent); }
  .link { align-self: flex-start; min-height: 44px; background: none; border: 0; padding: 0; color: var(--text); font-size: 14px; font-weight: 600; cursor: pointer; }
</style>
