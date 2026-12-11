<script lang="ts">
  // Barre d'objets pendant un exercice (maquettes B1, O1, O2). Rien n'apparaît si le sac ne contient aucun de ces objets.
  import { objetIcon } from '../coeurs/store'
  import { count } from '../../engine/objets'
  import { inventoryLive, type ObjetsSession } from './session.svelte'

  let { obj, qKey, started, lanternOk = true, onlantern }: {
    obj: ObjetsSession
    /** Question affichée (sans réponse encore) ; absente = pas de lanterne possible. */
    qKey?: string
    /** Une réponse a déjà été donnée : le bouclier ne se lève plus. */
    started: boolean
    lanternOk?: boolean
    onlantern?: () => void
  } = $props()

  let inv = $derived($inventoryLive)
  let nL = $derived(count(inv, 'lanterne'))
  let nB = $derived(count(inv, 'bouclier'))
  let nF = $derived(count(inv, 'fer'))
  let show = $derived(nL + nB + nF > 0 || obj.s.shield || obj.s.ferArmed)
  let lit = $derived(!!qKey && obj.s.lantern === qKey)

  async function lantern() {
    if (!qKey || lit || !lanternOk) return
    if (await obj.light(qKey)) onlantern?.()
  }
</script>

{#if show}
  <div class="bar" role="toolbar" aria-label="Objets">
    {#if lanternOk}
      <button class="it" class:on={lit} disabled={!qKey || lit || nL === 0} onclick={lantern} aria-label="Lanterne ({nL}) : un indice">
        <img src={objetIcon('lanterne')} alt="" width="26" height="26" /><span class="n">{nL}</span>
      </button>
    {/if}
    <button class="it" class:on={obj.s.shield} disabled={obj.s.shield || started || nB === 0} onclick={() => obj.raiseShield()} aria-label={obj.s.shield ? 'Bouclier levé' : `Lever le bouclier (${nB})`}>
      <img src={objetIcon('bouclier')} alt="" width="26" height="26" /><span class="n">{nB}</span>
    </button>
    <button class="it" class:on={obj.s.ferArmed} disabled={nF === 0 && !obj.s.ferArmed} onclick={() => obj.toggleFer()} aria-pressed={obj.s.ferArmed} aria-label="Fer à cheval ({nF}) : {obj.s.ferArmed ? 'armé' : 'armer'}">
      <img src={objetIcon('fer')} alt="" width="26" height="26" /><span class="n">{nF}</span>
    </button>
    <span class="hint muted">
      {#if obj.s.shield}Bouclier levé{:else if obj.s.ferArmed}Fer armé{:else if lit}Lanterne allumée{/if}
    </span>
  </div>
{/if}

<style>
  .bar { display: flex; gap: 8px; align-items: center; }
  .it { position: relative; width: 48px; height: 48px; display: grid; place-items: center; background: var(--surface); border: 1.5px solid var(--line); border-radius: var(--radius-s); cursor: pointer; padding: 0; }
  .it:disabled { opacity: .4; cursor: default; }
  .it.on { background: #3a2f1e; border-color: var(--ocre); opacity: 1; }
  .it img { image-rendering: pixelated; }
  .n { position: absolute; bottom: -6px; right: -6px; background: var(--surface-2); border: 1px solid var(--line); border-radius: 999px; font-size: 11px; font-weight: 700; padding: 0 5px; color: var(--text); }
  .hint { font-size: 12px; margin-left: 4px; }
  .muted { color: var(--text-2); }
</style>
