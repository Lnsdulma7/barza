<script lang="ts">
  // X2 · Comment gagner des lei (maquette validée, lot 12). Feuille modale, même gabarit que X1.
  import { t } from '../../i18n'
  import { tParts } from '../../i18n/helpers'
  import { GRADES, GRADE_MIN, LEI_BONUS, LEI_PER_10 } from '../../engine/lei'
  import Leu from './Leu.svelte'
  let { onclose }: { onclose: () => void } = $props()
  const range = (i: number) => {
    const g = GRADES[i]
    if (g === 'S+') return t('lei.plusSansFaute', { min: GRADE_MIN['S+'] })
    if (g === 'D') return t('lei.moinsDe', { min: GRADE_MIN.C })
    return t('lei.deA', { min: GRADE_MIN[g], max: GRADE_MIN[GRADES[i + 1]] - 1 })
  }
  const others: [string, number, string?][] = [
    [t('lei.objectifAtteint'), LEI_BONUS.objectif],
    [t('lei.serie7'), LEI_BONUS.serie7],
    [t('lei.etape'), LEI_BONUS.etape],
    [t('lei.palier'), LEI_BONUS.palier],
    [t('lei.record'), LEI_BONUS.record, t('lei.recordSub')],
    [t('lei.boss'), LEI_BONUS.boss, t('lei.bossSub')],
    [t('lei.badge'), 10, t('lei.badgeSub')],
  ]
</script>

<div class="scrim" role="presentation" onclick={onclose}></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="lei-title">
  <div class="head">
    <button class="close" aria-label={t('lei.fermer')} onclick={onclose}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
    <h1 id="lei-title">{t('lei.baremeTitre')}</h1>
  </div>
  <div class="frise" aria-hidden="true"></div>
  <div class="body">
    <div class="card blk">
      <span class="label">{t('lei.noteFinTitre')}</span>
      <p class="intro"><b>{t('lei.introPrecision')}</b>{t('lei.introPrecisionSuite')}<b>{t('lei.introRythme')}</b>{t('lei.introRythmeSuite')}<b>{t('lei.introRattrapage')}</b>{t('lei.introRattrapageSuite')}</p>
      <p class="sub">{t('lei.pasDeChrono')}</p>
    </div>
    <div class="card blk">
      <span class="label">{t('lei.pour10')}</span>
      {#each [...GRADES].reverse() as g, k}
        <div class="row"><span><b>{g}</b> <span class="sub inline">{range(GRADES.length - 1 - k)}</span></span><span class="val">{LEI_PER_10[g]} <Leu size={14} /></span></div>
      {/each}
      <p class="sub">{t('lei.jusqua')}</p>
    </div>
    <div class="card blk">
      <span class="label">{t('lei.autresGains')}</span>
      {#each others as [lab, n, sub]}
        <div class="row"><span>{lab}{#if sub}<span class="sub">{sub}</span>{/if}</span><span class="val">{n} <Leu size={14} /></span></div>
      {/each}
    </div>
    <div class="card blk">
      <span class="label">{t('lei.memeContenu')}</span>
      <p class="intro">{#each tParts('lei.memeContenuTexte', { o2: t('lei.ordinal2'), o3: t('lei.ordinal3') }) as p}{#if p.slot}<sup>{p.text}</sup>{:else}{p.text}{/if}{/each}</p>
    </div>
  </div>
</div>

<style>
  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 30; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; top: 6vh; z-index: 31; max-width: 560px; margin: 0 auto; background: var(--bg); border: 0; border-radius: 18px 18px 0 0; display: flex; flex-direction: column; overflow: hidden; }
  .head { display: flex; align-items: center; gap: 4px; padding: 10px 12px 8px; }
  .head h1 { margin: 0; font-size: 22px; font-weight: 700; }
  .close { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; cursor: pointer; color: var(--text); }
  .frise { margin: 0 20px; }
  .body { overflow-y: auto; padding: 12px 20px calc(24px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 10px; }
  .intro { font-size: 14px; line-height: 1.45; margin: 0; }
  .blk { padding: 10px 14px; }
  .label { font-size: 13px; font-weight: 700; color: var(--text-2); }
  .row { display: flex; justify-content: space-between; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--line); font-size: 14px; }
  .row:last-child { border-bottom: 0; }
  .sub { display: block; font-size: 12px; color: var(--text-2); margin-top: 1px; }
  .val { font-weight: 700; color: var(--ocre); white-space: nowrap; }
  .inline { display: inline; }
  .val { display: inline-flex; align-items: center; gap: 4px; }
  .intro { margin: 6px 0 4px; }
</style>
