<script lang="ts">
  // S1 · Combo et XP de la dernière réponse (maquette validée, lot 8). v0.16.3 : la pastille rebondit et brille à
  // chaque bonne réponse de la série ; tous les 5 d'affilée, Barza surgit au centre (ComboFete) avec la vibration.
  import { t } from '../../i18n'
  import ComboFete from './ComboFete.svelte'
  import { isComboMilestone } from '../../engine/praise'
  import { feedback } from '../sfx'
  import { xpLive } from './store'

  let { since }: { since: Date } = $props()
  const xp = xpLive()
  let mine = $derived(($xp?.todayAwards ?? []).filter((a) => a.event.at.getTime() >= since.getTime()))
  let last = $derived(mine.at(-1))
  let combo = $derived(last?.combo ?? 0)

  let pop = $state<{ xp: number; id: number } | null>(null)
  let fire = $state<{ n: number; id: number } | null>(null)
  let seen = 0
  let tPop: ReturnType<typeof setTimeout> | undefined

  $effect(() => {
    const n = mine.length
    if (n <= seen) return
    seen = n
    const a = mine[n - 1]
    if (a.xp > 0) {
      pop = { xp: a.xp, id: n }
      clearTimeout(tPop)
      tPop = setTimeout(() => (pop = null), 1400)
    }
    // Objectif du jour franchi par cette réponse : son et vibration dédiés (prioritaires sur le combo).
    const today = $xp?.today ?? 0
    const goal = $xp?.goal ?? Infinity
    const crossed = a.xp > 0 && today >= goal && today - a.xp < goal
    if (crossed) feedback('objectif')
    if (isComboMilestone(a.combo) && a.event.outcome === 'juste') {
      fire = { n: a.combo, id: n }
      if (!crossed) feedback('combo')
    }
  })
</script>

{#if combo >= 2}
  {#key combo}
    <span class="chip" class:hot={combo >= 5} class:fete={isComboMilestone(combo)} aria-label={t('combo.aria', { n: combo })}>{last && last.comboPct ? t('combo.chipPct', { n: combo, pct: last.comboPct }) : t('combo.chip', { n: combo })}</span>
  {/key}
{/if}
{#if pop}
  {#key pop.id}<span class="pop" role="status">{t('combo.xp', { n: pop.xp })}</span>{/key}
{/if}
<ComboFete {fire} />

<style>
  .chip { font-size: 13px; font-weight: 700; color: var(--ocre); border: 0; border-radius: 999px; padding: 3px 10px; white-space: nowrap; }
  .chip.hot { color: #1c140c; background: var(--ocre); }
  /* Chaque bonne réponse de la série : la pastille rebondit et un reflet la traverse ; au palier, elle flambe. */
  .chip { position: relative; overflow: hidden; display: inline-block; animation: bump .42s cubic-bezier(.2, 1.7, .4, 1); }
  .chip::after { content: ''; position: absolute; inset: 0; background: linear-gradient(105deg, transparent 30%, rgba(255,255,255,.55) 50%, transparent 70%); transform: translateX(-120%); animation: shine .7s .1s ease-out; }
  .chip.fete { animation: bump .42s cubic-bezier(.2, 1.7, .4, 1), glow 1.4s ease-in-out 2; }
  @keyframes bump { 0% { transform: scale(.7); } 60% { transform: scale(1.28); } 100% { transform: scale(1); } }
  @keyframes shine { to { transform: translateX(120%); } }
  @keyframes glow { 0%, 100% { box-shadow: 0 0 0 rgba(255,140,26,0); } 50% { box-shadow: 0 0 16px 3px var(--flamme); } }
  @media (prefers-reduced-motion: reduce) { .chip, .chip::after { animation: none; } }
  :global(.reduce-motion) .chip, :global(.reduce-motion) .chip::after { animation: none; }
  .pop { position: fixed; right: 20px; top: calc(132px + env(safe-area-inset-top)); z-index: 6; font-family: var(--font-title); font-size: 20px; font-weight: 700; color: var(--ocre); pointer-events: none; animation: rise 1.4s ease-out forwards; }
  @keyframes rise { 0% { opacity: 0; transform: translateY(8px); } 15% { opacity: 1; transform: none; } 75% { opacity: 1; } 100% { opacity: 0; transform: translateY(-14px); } }
</style>
