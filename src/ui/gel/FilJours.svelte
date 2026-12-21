<script lang="ts">
  // Fil des 7 derniers jours (flammes et gels), le même que sur la page « La flamme » : une petite flamme origami par jour validé,
  // un flocon par jour gelé, aujourd'hui en dernier. Pendant le dégel, la case du jour reste éteinte (bleutée) jusqu'à `allume`.
  import { t } from '../../i18n'
  import { libelleJour, type WeekDay } from '../../engine/celebration'
  import { miniFlamme } from '../origami/flamme'
  import { cristalSvg } from './glace'

  let { week, allume = true }: { week: WeekDay[]; allume?: boolean } = $props()
  const MF = miniFlamme()
  const CR = cristalSvg()
</script>

<div class="wk" role="list" aria-label={t('filJours.aria')}>
  {#each week as d (d.key)}
    <span class="j {d.statut}" class:auj={d.aujourdhui} class:eteint={d.aujourdhui && !allume} role="listitem" aria-label={libelleJour(d, allume)}>
      <b aria-hidden="true">{d.lettre}</b>
      <i aria-hidden="true">{#if d.statut === 'gel'}{@html CR}{:else if d.statut === 'fait'}{@html MF}{/if}</i>
    </span>
  {/each}
</div>

<style>
  .wk { display: flex; gap: 6px; margin-top: 16px; justify-content: center; }
  .j { width: 38px; height: 52px; border-radius: 12px; background: var(--surface); display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 5px 0; color: var(--text-2); }
  .j b { font-size: 11px; font-weight: 800; }
  .j i { width: 22px; height: 24px; display: block; }
  .j i :global(svg) { width: 100%; height: 100%; display: block; }
  .j.gel { background: #1c2e3a; color: #bfe6fa; }
  .j.auj { box-shadow: 0 0 0 2px var(--flamme); color: var(--flamme); }
  .j.eteint i { opacity: .2; filter: hue-rotate(185deg) saturate(.5); }
  .j:not(.eteint).auj { animation: allume .4s cubic-bezier(.2, 1.6, .4, 1); }
  .j i { transition: opacity .3s, filter .3s; }
  :global(:root[data-theme='ivoire']) .j.gel { background: #d6ebf6; color: #2f6a8a; }
  @keyframes allume { 0% { transform: scale(.7); } 60% { transform: scale(1.15); } 100% { transform: none; } }
  @media (prefers-reduced-motion: reduce) { .j, .j i { animation: none; transition: none; } }
  :global(.reduce-motion) .j, :global(.reduce-motion) .j i { animation: none !important; transition: none !important; }
</style>
