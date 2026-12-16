<script lang="ts">
  // Barre des 5 temps de la session du jour (jeu, scène, exercices, cartes, bilan) : le segment en cours se remplit.
  let { phase, n = 0, total = 0, onquit }: { phase: 0 | 1 | 2 | 3 | 4; n?: number; total?: number; onquit: () => void } = $props()
  const NAMES = ['Jeu', 'Scène', 'Exercices', 'Cartes', 'Bilan']
  const FLEX = [3, 2, 3, 2, 2]
  const fill = (i: number) => (i < phase ? 100 : i === phase ? (total ? Math.min(100, (n / total) * 100) : phase === 4 ? 100 : 0) : 0)
</script>

<div class="top">
  <div class="segs" role="progressbar" aria-label="Session du jour : {NAMES[phase]}" aria-valuemin="0" aria-valuemax="5" aria-valuenow={phase + 1}>
    {#each NAMES as _, i}
      <div class="seg" style:flex={FLEX[i]}><div style:width="{fill(i)}%"></div></div>
    {/each}
  </div>
  <button class="icon" aria-label="Quitter la session du jour" onclick={onquit}>
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
  </button>
</div>
<div class="sub">
  <span class="name">{NAMES[phase]}</span>
  {#if total}<span>{Math.min(n, total)}/{total}</span>{/if}
</div>

<style>
  .top { display: flex; align-items: center; gap: 10px; }
  .segs { flex: 1; display: flex; gap: 5px; }
  .seg { height: 8px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .seg div { height: 100%; background: var(--ocre); transition: width .3s ease; }
  .icon { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; padding: 0; cursor: pointer; }
  .sub { display: flex; justify-content: space-between; font-size: 12px; color: var(--text-2); margin-top: -4px; }
  .name { font-weight: 700; color: var(--ocre); letter-spacing: .05em; text-transform: uppercase; }
</style>
