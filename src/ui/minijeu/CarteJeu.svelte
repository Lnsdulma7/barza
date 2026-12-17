<script lang="ts">
  // Carte « Jeu du jour » de l'accueil (tuile vert vigne, lot 17) et bouton compact pendant la pause (H5).
  import { minigameAvailable } from '../../engine/hearts'
  import { gameOfDay, ruleOfDay } from '../../engine/minijeu'
  import { dayKey } from '../../engine/xp'
  import { heartsLive } from '../coeurs/store'
  import { vulpita } from './assets'
  import { invite as inviteAct } from '../invite'
  import { objetIcon } from '../coeurs/store'

  let { compact = false, invite = false, delay = 0 }: { compact?: boolean; invite?: boolean; delay?: number } = $props()
  const today = dayKey(new Date())
  const game = gameOfDay(today)
  const title = game === 'vendange' ? ruleOfDay(today).title : 'Rends la monnaie en lei'
  let h = $derived($heartsLive)
  let open = $derived(!h || minigameAvailable(h.state, today))
</script>

{#if compact}
  <a class="btn secondary block cmp" href="#/accueil/jeu" use:inviteAct={{ on: invite && open, delay }}>
    <span class="inv-chip" aria-hidden="true"><img src={objetIcon('coeur')} alt="" width="16" height="16" />+1</span>
    <img class="px" src={vulpita('contente')} alt="" width="26" height="28" />Jeu du jour · +1 cœur
  </a>
{:else}
  <a class="jeu" class:ferme={!open} href={open ? '#/accueil/jeu' : undefined} aria-disabled={!open} use:inviteAct={{ on: invite && open, delay }}>
    <span class="inv-chip" aria-hidden="true"><img src={objetIcon('coeur')} alt="" width="16" height="16" />+1</span>
    <span class="label">Jeu du jour · {game === 'vendange' ? 'Vendange' : 'Marché'}{open ? '' : ' · fait'}</span>
    <span class="t">{title}</span>
    <span class="s">{#if open}Un cœur à gagner par jour.{:else}<span class="ok">✓ Cœur gagné</span> · prochain jeu demain{/if}</span>
    <img class="px fox" src={vulpita(open ? 'contente' : 'fiere')} alt="Vulpița, mascotte du jeu du jour" width="44" height="47" />
  </a>
{/if}

<style>
  .jeu { position: relative; flex: 1.25; min-width: 0; display: flex; flex-direction: column; gap: 6px; padding: 12px 12px 12px 14px; min-height: 112px; box-sizing: border-box;
    background: var(--vigne-bg); border: 0; border-radius: 18px; color: var(--text); text-decoration: none; overflow: hidden; }
  .label { font-size: 13px; font-weight: 700; color: var(--vigne-label); }
  .t { font-size: 15px; font-weight: 700; line-height: 1.25; }
  .s { margin-top: auto; font-size: 12px; color: var(--vigne-text); padding-right: 46px; }
  .fox { position: absolute; right: 6px; bottom: 4px; }
  .cmp { position: relative; display: flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none; }
  .px { image-rendering: pixelated; flex: none; }
</style>
