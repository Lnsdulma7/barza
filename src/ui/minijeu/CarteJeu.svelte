<script lang="ts">
  // Carte « Jeu du jour » de l'accueil (maquette H0) et bouton compact pendant la pause (H5).
  import { minigameAvailable } from '../../engine/hearts'
  import { gameOfDay, ruleOfDay } from '../../engine/minijeu'
  import { dayKey } from '../../engine/xp'
  import { heartsLive } from '../coeurs/store'
  import { vulpita } from './assets'

  let { compact = false }: { compact?: boolean } = $props()
  const today = dayKey(new Date())
  const game = gameOfDay(today)
  const title = game === 'vendange' ? ruleOfDay(today).title : 'Rends la monnaie en lei'
  let h = $derived($heartsLive)
  let open = $derived(!h || minigameAvailable(h.state, today))
</script>

{#if compact}
  <a class="btn secondary block cmp" href="#/accueil/jeu">
    <img class="px" src={vulpita('contente')} alt="" width="26" height="28" />Jeu du jour · +1 cœur
  </a>
{:else}
  <a class="card jeu" href="#/accueil/jeu">
    <img class="px" src={vulpita(open ? 'contente' : 'fiere')} alt="Vulpița, mascotte du jeu du jour" width="56" height="60" />
    <span class="txt">
      <span class="label">Jeu du jour · {game === 'vendange' ? 'Vendange' : 'Marché'}</span>
      <span class="t">{title}</span>
      <span class="muted s13">{open ? (game === 'vendange' ? '60 s' : '8 clients') + ' · +1 cœur, même au-delà de 5' : 'Cœur du jour gagné · rejouer pour le plaisir'}</span>
    </span>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
  </a>
{/if}

<style>
  .jeu { display: flex; align-items: center; gap: 12px; padding: 12px 14px; color: var(--text); text-decoration: none; }
  .txt { flex: 1; display: flex; flex-direction: column; gap: 3px; min-width: 0; }
  .label { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
  .t { font-size: 15px; font-weight: 700; }
  .cmp { display: flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none; }
  .px { image-rendering: pixelated; flex: none; }
  .muted { color: var(--text-2); } .s13 { font-size: 13px; }
</style>
