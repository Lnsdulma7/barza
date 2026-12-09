<script lang="ts">
  // S1 · Combo et XP de la dernière réponse (maquette validée, lot 8). La cigogne fière apparaît
  // brièvement à 5, 10 et 20 bonnes réponses d'affilée, avec une vibration courte.
  import Cigogne from '../Cigogne.svelte'
  import { feedback } from '../sfx'
  import { xpLive } from './store'

  let { since }: { since: Date } = $props()
  const xp = xpLive()
  let mine = $derived(($xp?.todayAwards ?? []).filter((a) => a.event.at.getTime() >= since.getTime()))
  let last = $derived(mine.at(-1))
  let combo = $derived(last?.combo ?? 0)

  let pop = $state<{ xp: number; id: number } | null>(null)
  let cheer = $state<string | null>(null)
  let seen = 0
  const CHEERS: Record<number, [string, string]> = { 5: ['Cinci la rând!', '5 d’affilée'], 10: ['Zece la rând!', '10 d’affilée'], 20: ['Douăzeci la rând!', '20 d’affilée'] }
  let cheerFr = $state('')
  let tPop: ReturnType<typeof setTimeout> | undefined
  let tCheer: ReturnType<typeof setTimeout> | undefined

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
    const c = CHEERS[a.combo]
    if (c && a.event.outcome === 'juste') {
      cheer = c[0]
      cheerFr = c[1]
      if (!crossed) feedback('combo')
      clearTimeout(tCheer)
      tCheer = setTimeout(() => (cheer = null), 2200)
    }
  })
</script>

{#if combo >= 2}
  <span class="chip" class:hot={combo >= 5} aria-label="Combo de {combo}">Combo ×{combo}{#if last && last.comboPct} · +{last.comboPct} %{/if}</span>
{/if}
{#if pop}
  {#key pop.id}<span class="pop" role="status">+{pop.xp} XP</span>{/key}
{/if}
{#if cheer}
  <div class="cheer" role="status">
    <Cigogne humeur="fiere" taille={64} />
    <div class="bubble"><span lang="ro" class="b">{cheer}</span> <span class="muted s13">{cheerFr}</span></div>
  </div>
{/if}

<style>
  .chip { font-size: 13px; font-weight: 700; color: var(--ocre); border: 1px solid var(--line); border-radius: 999px; padding: 3px 10px; white-space: nowrap; }
  .chip.hot { color: #1c140c; background: var(--ocre); border-color: var(--ocre); }
  .pop { position: fixed; right: 20px; top: calc(132px + env(safe-area-inset-top)); z-index: 6; font-family: var(--font-title); font-size: 20px; font-weight: 700; color: var(--ocre); pointer-events: none; animation: rise 1.4s ease-out forwards; }
  @keyframes rise { 0% { opacity: 0; transform: translateY(8px); } 15% { opacity: 1; transform: none; } 75% { opacity: 1; } 100% { opacity: 0; transform: translateY(-14px); } }
  .cheer { position: fixed; left: 16px; bottom: calc(150px + env(safe-area-inset-bottom)); z-index: 6; display: flex; align-items: flex-end; gap: 8px; pointer-events: none; animation: pop-in .25s ease-out; }
  .bubble { background: var(--surface-2); border-radius: 10px; padding: 8px 12px; margin-bottom: 18px; }
  .b { font-size: 14px; font-weight: 700; }
  .s13 { font-size: 13px; }
  @keyframes pop-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
</style>
