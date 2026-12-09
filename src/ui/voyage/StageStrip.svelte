<script lang="ts">
  // A0 · bandeau de l'étape du voyage (maquette A0-voyage, lot 9) : ouvre la carte (A1).
  import { fmt, journeyLive } from './store'
  const j = journeyLive()
  let p = $derived($j?.journey)
</script>

{#if p}
  <a class="strip" href="#/accueil/voyage">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>
    <span class="txt">
      <span class="s13"><b>Étape {p.index + 1} · {p.stage.name}</b>
        <span class="muted">· {p.next ? `${fmt(p.toNext)} XP avant ${p.next.name}` : 'bout du voyage'}</span></span>
      <span class="bar" aria-hidden="true"><span style:width="{Math.round(p.ratio * 100)}%"></span></span>
    </span>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
  </a>
{/if}

<style>
  .strip { display: flex; align-items: center; gap: 12px; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); padding: 10px 14px; color: var(--text); text-decoration: none; min-height: 48px; }
  .txt { flex: 1; display: flex; flex-direction: column; gap: 5px; min-width: 0; }
  .s13 { font-size: 13px; }
  .bar { height: 6px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .bar span { display: block; height: 100%; background: var(--ocre); }
</style>
