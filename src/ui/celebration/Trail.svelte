<script lang="ts">
  // Fil d'Ariane de la semaine de série : coffres des jours 2 à 6, puis le grand coffre du jour 7. Le jour d'aujourd'hui est cerclé.
  // Un jour raté remet le fil au début ; un gel le protège (dit sans reproche).
  import { objetIcon } from '../coeurs/store'

  /** `pos` : place d'aujourd'hui dans la semaine (2 à 7). `ouvert` : le coffre d'aujourd'hui est ouvert. */
  let { pos, ouvert = false }: { pos: number; ouvert?: boolean } = $props()
  const noeuds = [2, 3, 4, 5, 6, 7]
  const etat = (p: number) => (p < pos || (p === pos && ouvert) ? 'passe' : p === pos ? 'now' : 'fut')
  const label = (p: number) => (p === pos ? 'Auj.' : p === pos + 1 ? 'Demain' : `Jour ${p}`)
  const rempli = $derived(Math.max(0, Math.min(5, (ouvert ? pos : pos - 1) - 2)) / 5)
</script>

<div class="trail" role="list" aria-label="Les coffres de la semaine">
  <i class="rail"></i><i class="fill" style:width="{rempli * 84}%"></i>
  {#each noeuds as p}
    <div class="n {etat(p)}" class:big={p === 7} role="listitem">
      <div class="ic"><img class="px" src={objetIcon(etat(p) === 'passe' ? 'coffre-ouvert' : 'coffre')} alt="" /></div>
      <span>{label(p)}</span>
      <span class="star">{p === 6 ? 'rare sûr' : p === 7 ? 'grand' : ' '}</span>
    </div>
  {/each}
</div>
<p class="note">Un jour raté : le fil reprend au coffre 1. Un gel le protège.</p>

<style>
  .trail { position: relative; width: 100%; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); align-items: start; padding-top: 6px; }
  .rail, .fill { position: absolute; left: 8%; top: 27px; height: 4px; }
  .rail { right: 8%; background: repeating-linear-gradient(90deg, var(--line) 0 6px, transparent 6px 10px); }
  .fill { background: var(--ocre); transition: width .8s ease .3s; }
  .n { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 11.5px; font-weight: 700; line-height: 1.15; color: var(--text-2); }
  .ic { width: 42px; height: 42px; border-radius: 14px; background: var(--surface-2); display: grid; place-items: center; }
  .px { width: 30px; height: 30px; image-rendering: pixelated; }
  .n.big .px { width: 36px; height: 36px; }
  .n.big .ic { background: color-mix(in srgb, var(--ocre) 14%, var(--surface-2)); box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--ocre) 60%, transparent); }
  .n.passe .ic { background: color-mix(in srgb, var(--ocre) 22%, var(--surface-2)); }
  .n.now { color: var(--ocre); }
  .n.now .ic { background: color-mix(in srgb, var(--ocre) 35%, var(--surface-2)); box-shadow: 0 0 0 3px var(--ocre); animation: pulse 1.4s ease-in-out infinite; }
  .n.fut .px { opacity: .35; filter: grayscale(1); }
  .star { font-size: 12px; font-weight: 800; color: var(--ocre); }
  .note { margin: 10px 0 0; font-size: 13px; line-height: 1.35; color: var(--text-2); text-align: center; }
  @keyframes pulse { 50% { transform: scale(1.08); } }
  @media (prefers-reduced-motion: reduce) { .n.now .ic { animation: none; } .fill { transition: none; } }
  :global(.reduce-motion) .n.now .ic { animation: none; }
  :global(.reduce-motion) .fill { transition: none; }
</style>
