<script lang="ts">
  import { t } from '../../i18n'
  // O5 : résultat du test de positionnement.
  import './onboarding.css'
  import Cigogne from '../Cigogne.svelte'
  import type { PlacementResult } from '../../engine/placement'

  let { result, dots, onNext, onSkip }: { result: PlacementResult; dots: number | null; onNext: () => void; onSkip: () => void } =
    $props()

  // Position sur l'échelle B1 palier 1 → C1 (7 crans).
  const LADDER: { level: string; tier?: number }[] = [
    { level: 'B1', tier: 1 }, { level: 'B1', tier: 2 }, { level: 'B1', tier: 3 },
    { level: 'B2', tier: 1 }, { level: 'B2', tier: 2 }, { level: 'B2', tier: 3 }, { level: 'C1' },
  ]
  const rungLabel = (r: { level: string; tier?: number }) => (r.tier ? t('voyageMoteur.palierRang', { niveau: r.level, n: r.tier }) : r.level)
  let pos = $derived(Math.max(0, LADDER.findIndex((r) => r.level === result.level && r.tier === result.tier)))
</script>

<div class="ob">
  <div class="ob-top">
    {#if dots !== null}
      <div class="ob-dots" role="img" aria-label={t('onboarding.etapeAria', { n: dots + 1 })}>
        {#each Array(6) as _, i}<span class:on={i <= dots} class:cur={i === dots}></span>{/each}
      </div>
      <button class="ob-skip" onclick={onSkip}>{t('onboarding.passer')}</button>
    {:else}
      <span></span>
    {/if}
  </div>

  <div class="hero">
    <Cigogne humeur="fiere" taille={110} />
    <div class="lv">
      <span class="ob-kicker">{t('placementResult.niveauEstime')}</span>
      <span class="label">{result.label}</span>
      <span class="muted small">{t('placementResult.bonnes', { n: result.correct, total: result.total })}</span>
    </div>
  </div>

  <div class="ladder" role="img" aria-label={t('placementResult.echelleAria', { label: result.label })}>
    {#each LADDER as r, i}<div class:on={i <= pos} title={rungLabel(r)}></div>{/each}
  </div>
  <div class="ends muted"><span>B1</span><span>B2</span><span>C1</span></div>

  {#if result.strengths.length}
    <div class="list">
      <span class="h">{t('placementResult.pointsForts')}</span>
      {#each result.strengths as s}<span class="it"><span class="dot good" aria-hidden="true"></span>{s}</span>{/each}
    </div>
  {/if}
  {#if result.weaknesses.length}
    <div class="list">
      <span class="h">{t('placementResult.aTravailler')}</span>
      {#each result.weaknesses as s}<span class="it"><span class="dot work" aria-hidden="true"></span>{s}</span>{/each}
    </div>
  {/if}
  {#if result.skippedBlocks.includes('ecoute')}
    <p class="muted small">{t('placementResult.ecouteNonCompte')}</p>
  {/if}

  <div class="ob-box next">
    <span class="h">{t('placementResult.etEnsuite')}</span>
    <span class="muted small">{t('placementResult.ensuiteTexte')}</span>
  </div>

  <div class="ob-fill"></div>
  <div class="ob-cta"><button class="btn block" onclick={onNext}>{t('placementResult.continuer')}</button></div>
</div>

<style>
  .hero { display: flex; align-items: center; gap: 16px; padding-top: 20px; }
  .lv { display: flex; flex-direction: column; gap: 4px; }
  .label { font-family: var(--font-title); font-size: 30px; font-weight: 700; line-height: 1.1; }
  .small { font-size: 14px; }
  .ladder { display: flex; gap: 4px; margin-top: 18px; }
  .ladder div { flex: 1; height: 10px; border-radius: 999px; background: var(--surface-2); }
  .ladder div.on { background: var(--ocre); }
  .ends { display: flex; justify-content: space-between; font-size: 12px; padding: 4px 2px 0; }
  .list { display: flex; flex-direction: column; gap: 8px; padding-top: 18px; }
  .h { font-size: 13px; font-weight: 700; color: var(--text-2); }
  .it { display: flex; align-items: center; gap: 10px; font-size: 15px; }
  .dot { width: 10px; height: 10px; flex: none; border-radius: 999px; }
  .dot.good { background: var(--ocre); }
  .dot.work { background: var(--accent); }
  .next { display: flex; flex-direction: column; gap: 6px; margin-top: 18px; }
</style>
