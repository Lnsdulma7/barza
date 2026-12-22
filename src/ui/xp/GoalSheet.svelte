<script lang="ts">
  // M6 · Objectif du jour en XP (maquette validée, lot 8). Feuille ouverte depuis Profil > Réglages.
  import { t } from '../../i18n'
  import { msg } from '../../i18n/lazy'
  import { tParts } from '../../i18n/helpers'
  import { saveDailyGoal } from '../../db/onboarding'
  import { GOAL_CHOICES, RECOMMENDED_GOAL } from '../../engine/placement'
  const NIVEAUX = new Set<number>(GOAL_CHOICES)

  let { current, converted, onclose }: { current: number; converted?: number; onclose: () => void } = $props()

  async function pick(g: number) {
    await saveDailyGoal(g)
    onclose()
  }
</script>

<div class="scrim" role="presentation" onclick={onclose}></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="goal-title">
  <div class="handle" aria-hidden="true"></div>
  <h1 id="goal-title">{t('goalSheet.titre')}</h1>
  {#if converted}
    <div class="note">{#each tParts('goalSheet.converti.phrase', { cartes: t('goalSheet.converti.cartes', { n: converted }), xp: t('goalSheet.converti.xp', { n: converted * 10 }) }) as p}{#if p.slot}<b>{p.text}</b>{:else}{p.text}{/if}{/each}</div>
  {/if}
  <div class="opts" role="radiogroup" aria-label={t('goalSheet.titre')}>
    {#each [...new Set([...GOAL_CHOICES, current])].sort((a, b) => a - b) as g}
      <button role="radio" aria-checked={g === current} class="opt" class:on={g === current} onclick={() => pick(g)}>
        <span class="xp">{t('goalSheet.xp', { n: g })}</span>
        <span class="eq">
          {#if NIVEAUX.has(g)}<b>{msg(`goalSheet.niveaux.${g}.nom`)}</b>{/if}
          <span class="muted">{#if NIVEAUX.has(g)}{msg(`goalSheet.niveaux.${g}.difficulte`)} · {/if}{t('goalSheet.equiv', { n: Math.round(g / 10) })}</span>
        </span>
        {#if g === RECOMMENDED_GOAL}<span class="reco">{t('goalSheet.conseille')}</span>{/if}
      </button>
    {/each}
  </div>
</div>

<style>
  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 30; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 31; max-width: 560px; margin: 0 auto; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0; padding: 10px 20px calc(24px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 12px; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; }
  h1 { margin: 0; font-size: 24px; font-weight: 700; }
  .note { background: var(--bg); border: 0; border-radius: var(--radius-s); padding: 10px 14px; font-size: 14px; line-height: 1.45; }
  .opts { display: flex; flex-direction: column; gap: 10px; }
  .opt { display: flex; align-items: center; gap: 12px; min-height: 60px; padding: 0 16px; background: var(--bg); border: 0; border-radius: var(--radius); color: var(--text); cursor: pointer; text-align: left; }
  .opt.on { background: var(--sel-bg); }
  .xp { font-family: var(--font-title); font-size: 22px; font-weight: 700; min-width: 86px; }
  .eq { flex: 1; display: flex; flex-direction: column; font-size: 14px; }
  .eq b { font-size: 16px; font-weight: 700; }
  .reco { font-size: 11px; font-weight: 700; color: #1c140c; background: var(--ocre); border-radius: 10px; padding: 1px 6px; }
</style>
