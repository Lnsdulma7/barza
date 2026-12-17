<script lang="ts">
  // Barre d'objets pendant un exercice (maquettes B1, O1, O2, N1). Rien n'apparaît si le sac ne contient aucun de ces
  // objets. v0.16.3 : épée (saute la question, jamais en boss) et bouton « Pimenter » (sablier et objets piment,
  // avant la 1re réponse).
  import { objetIcon } from '../coeurs/store'
  import { look } from '../skins/store'
  import { count } from '../../engine/objets'
  import { PIMENT_IDS, PIMENT_PLACES, type PimentId, type PimentPlace } from '../../engine/piment'
  import { inventoryLive, type ObjetsSession } from './session.svelte'
  import Pimenter from './Pimenter.svelte'
  import { absorb } from './absorb'

  let { obj, qKey, started, lanternOk = true, onlantern, onsword, place, onspice }: {
    obj: ObjetsSession
    /** Question affichée (sans réponse encore) ; absente = pas de lanterne ni d'épée possible. */
    qKey?: string
    /** Une réponse a déjà été donnée : le bouclier et les piments ne se choisissent plus. */
    started: boolean
    lanternOk?: boolean
    onlantern?: () => void
    /** Épée possible ici (absente en boss) : appelée quand la question est tranchée. */
    onsword?: () => void
    /** Exercice où les piments ont un sens ; absent = pas de bouton « Pimenter ». */
    place?: PimentPlace
    onspice?: (lit: PimentId[]) => void
  } = $props()

  let inv = $derived($inventoryLive)
  let nL = $derived(count(inv, 'lanterne'))
  let nB = $derived(count(inv, 'bouclier'))
  let nF = $derived(count(inv, 'fer'))
  let nE = $derived(onsword ? count(inv, 'epee') : 0)
  let nP = $derived(place ? PIMENT_IDS.filter((p) => PIMENT_PLACES[p].includes(place!)).reduce((n, p) => n + count(inv, p), 0) : 0)
  let spiced = $derived(obj.piments.length > 0)
  let show = $derived(nL + nB + nF + nE + nP > 0 || obj.s.shield || obj.s.ferArmed || spiced)
  let lit = $derived(!!qKey && obj.s.lantern === qKey)
  let sheet = $state(false)
  let cutting = false

  // Consommation d'un objet (v0.35) : animation « Absorption » vers ce qu'il change.
  const HEARTS = '.ligne'
  const QUESTION = '[role=radiogroup], .choices, .question, .prompt'
  let pimBtn = $state<HTMLElement>()

  async function lantern(e: Event) {
    if (!qKey || lit || !lanternOk) return
    const from = e.currentTarget as Element
    const src = $look('lanterne')
    if (await obj.light(qKey)) { void absorb('lanterne', from, QUESTION, src); onlantern?.() }
  }

  async function sword(e: Event) {
    if (!qKey || cutting || !onsword) return
    cutting = true
    const from = e.currentTarget as Element
    const src = $look('epee')
    if (await obj.sword()) { void absorb('epee', from, QUESTION, src); onsword() }
    cutting = false
  }

  async function shield(e: Event) {
    const from = e.currentTarget as Element
    const src = $look('bouclier')
    if (await obj.raiseShield()) void absorb('bouclier', from, HEARTS, src)
  }

  async function fer(e: Event) {
    const from = e.currentTarget as Element
    const arming = !obj.s.ferArmed
    await obj.toggleFer()
    const src = $look('fer')
    if (arming && obj.s.ferArmed) void absorb('fer', from, HEARTS, src)
  }
</script>

{#if show}
  <div class="bar" role="toolbar" aria-label="Objets">
    {#if lanternOk}
      <button class="it" class:on={lit} disabled={!qKey || lit || nL === 0} onclick={lantern} aria-label="Lanterne ({nL}) : un indice">
        <img src={$look('lanterne')} alt="" width="26" height="26" /><span class="n">{nL}</span>
      </button>
    {/if}
    <button class="it" class:on={obj.s.shield} disabled={obj.s.shield || started || nB === 0} onclick={shield} aria-label={obj.s.shield ? 'Bouclier levé' : `Lever le bouclier (${nB})`}>
      <img src={$look('bouclier')} alt="" width="26" height="26" /><span class="n">{nB}</span>
    </button>
    <button class="it" class:on={obj.s.ferArmed} disabled={nF === 0 && !obj.s.ferArmed} onclick={fer} aria-pressed={obj.s.ferArmed} aria-label="Fer à cheval ({nF}) : {obj.s.ferArmed ? 'armé' : 'armer'}">
      <img src={$look('fer')} alt="" width="26" height="26" /><span class="n">{nF}</span>
    </button>
    {#if onsword}
      <button class="it" disabled={!qKey || nE === 0} onclick={sword} aria-label="Épée ({nE}) : sauter cette question">
        <img src={$look('epee')} alt="" width="26" height="26" /><span class="n">{nE}</span>
      </button>
    {/if}
    {#if place}
      <span class="grow"></span>
      <button bind:this={pimBtn} class="pim" class:on={spiced} disabled={spiced || started || nP === 0} onclick={() => (sheet = true)} aria-label={spiced ? `Exercice pimenté : +${obj.boost} % d’XP` : 'Pimenter l’exercice'}>
        <img src={objetIcon('ardei')} alt="" width="22" height="22" />{spiced ? `+${obj.boost} %` : 'Pimenter'}
      </button>
    {:else}
      <span class="hint muted">
        {#if obj.s.shield}Bouclier levé{:else if obj.s.ferArmed}Fer armé{:else if lit}Lanterne allumée{/if}
      </span>
    {/if}
  </div>
{/if}
{#if sheet && place}
  <Pimenter {obj} {place} onclose={(l) => { sheet = false; if (l.length) { void absorb(l[0], pimBtn, pimBtn, $look(l[0])); onspice?.(l) } }} />
{/if}

<style>
  .bar { display: flex; gap: 8px; align-items: center; }
  .it { position: relative; width: 48px; height: 48px; flex: none; display: grid; place-items: center; background: var(--surface); border: 0; border-radius: var(--radius-s); cursor: pointer; padding: 0; }
  .it:disabled { opacity: .4; cursor: default; }
  .it.on { background: #3a2f1e; opacity: 1; }
  img { image-rendering: pixelated; flex: none; }
  .n { position: absolute; bottom: -6px; right: -6px; background: var(--surface-2); border: 0; border-radius: 999px; font-size: 11px; font-weight: 700; padding: 0 5px; color: var(--text); }
  .grow { flex: 1; }
  .pim { height: 48px; padding: 0 12px; display: flex; align-items: center; gap: 6px; background: var(--surface); border: 0; border-radius: var(--radius-s); color: var(--text); font-weight: 700; font-size: 14px; cursor: pointer; }
  .pim:disabled { opacity: .4; cursor: default; }
  .pim.on { opacity: 1; background: #3a1f1b; color: #ef6a5c; }
  .hint { font-size: 12px; margin-left: 4px; }
  .muted { color: var(--text-2); }
</style>
