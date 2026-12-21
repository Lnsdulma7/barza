<script lang="ts">
  // Barre d'objets pendant un exercice (maquettes B1, O1, O2, N1). Rien n'apparaît si le sac ne contient aucun de ces
  // objets. v0.16.3 : épée (saute la question, jamais en boss) et bouton « Pimenter » (sablier et objets piment,
  // avant la 1re réponse).
  import { t } from '../../i18n'
  import { objetIcon } from '../coeurs/store'
  import { look } from '../skins/store'
  import { count, OBJETS, type ObjetId } from '../../engine/objets'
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

  // Toucher un objet ouvre d'abord une courte fiche (ce qu'il fait, « Utiliser », croix pour fermer) : pas d'usage par mégarde.
  type Usable = 'lanterne' | 'bouclier' | 'fer' | 'epee'
  let info = $state<{ id: Usable; from: Element } | null>(null)
  const ask = (id: Usable) => (e: Event) => { info = { id, from: e.currentTarget as Element } }
  let infoBtn = $state<HTMLButtonElement>()
  $effect(() => { if (info) infoBtn?.focus({ preventScroll: true }) })
  const closeInfo = () => (info = null)
  function useIt() {
    const i = info
    info = null
    if (!i) return
    if (i.id === 'lanterne') void lantern(i.from)
    else if (i.id === 'bouclier') void shield(i.from)
    else if (i.id === 'fer') void fer(i.from)
    else void sword(i.from)
  }

  async function lantern(from: Element) {
    if (!qKey || lit || !lanternOk) return
    const src = $look('lanterne')
    if (await obj.light(qKey)) { void absorb('lanterne', from, QUESTION, src); onlantern?.() }
  }

  async function sword(from: Element) {
    if (!qKey || cutting || !onsword) return
    cutting = true
    const src = $look('epee')
    if (await obj.sword()) { void absorb('epee', from, QUESTION, src); onsword() }
    cutting = false
  }

  async function shield(from: Element) {
    const src = $look('bouclier')
    if (await obj.raiseShield()) void absorb('bouclier', from, HEARTS, src)
  }

  // Le fer s'arme après la fiche ; un fer déjà armé se désarme d'un toucher, sans fiche.
  async function fer(from: Element) {
    const arming = !obj.s.ferArmed
    await obj.toggleFer()
    const src = $look('fer')
    if (arming && obj.s.ferArmed) void absorb('fer', from, HEARTS, src)
  }
  function ferTap(e: Event) {
    if (obj.s.ferArmed) void fer(e.currentTarget as Element)
    else info = { id: 'fer', from: e.currentTarget as Element }
  }
</script>

{#if show}
  <div class="bar" role="toolbar" aria-label={t('objetsBarre.barre')}>
    {#if lanternOk}
      <button class="it" class:on={lit} disabled={!qKey || lit || nL === 0} onclick={ask('lanterne')} aria-label={t('objetsBarre.lanterne', { n: nL })}>
        <img src={$look('lanterne')} alt="" width="26" height="26" /><span class="n">{nL}</span>
      </button>
    {/if}
    <button class="it" class:on={obj.s.shield} disabled={obj.s.shield || started || nB === 0} onclick={ask('bouclier')} aria-label={obj.s.shield ? t('objetsBarre.bouclierLeve') : t('objetsBarre.bouclier', { n: nB })}>
      <img src={$look('bouclier')} alt="" width="26" height="26" /><span class="n">{nB}</span>
    </button>
    <button class="it" class:on={obj.s.ferArmed} disabled={nF === 0 && !obj.s.ferArmed} onclick={ferTap} aria-pressed={obj.s.ferArmed} aria-label={t(obj.s.ferArmed ? 'objetsBarre.ferArme' : 'objetsBarre.ferArmer', { n: nF })}>
      <img src={$look('fer')} alt="" width="26" height="26" /><span class="n">{nF}</span>
    </button>
    {#if onsword}
      <button class="it" disabled={!qKey || nE === 0} onclick={ask('epee')} aria-label={t('objetsBarre.epee', { n: nE })}>
        <img src={$look('epee')} alt="" width="26" height="26" /><span class="n">{nE}</span>
      </button>
    {/if}
    {#if place}
      <span class="grow"></span>
      <button bind:this={pimBtn} class="pim" class:on={spiced} disabled={spiced || started || nP === 0} onclick={() => (sheet = true)} aria-label={spiced ? t('objetsBarre.pimenteAria', { n: obj.boost }) : t('objetsBarre.pimenter')}>
        <img src={objetIcon('ardei')} alt="" width="22" height="22" />{spiced ? t('objetsBarre.boost', { n: obj.boost }) : t('objetsBarre.pimenterCourt')}
      </button>
    {:else}
      <span class="hint muted">
        {#if obj.s.shield}{t('objetsBarre.hintBouclier')}{:else if obj.s.ferArmed}{t('objetsBarre.hintFer')}{:else if lit}{t('objetsBarre.hintLanterne')}{/if}
      </span>
    {/if}
  </div>
{/if}
{#if info}
  <div class="scrim" role="presentation" onclick={closeInfo}></div>
  <div class="info" role="dialog" aria-modal="true" aria-labelledby="objet-info-t" onkeydown={(e) => { if (e.key === 'Escape') closeInfo() }}>
    <button class="x" aria-label={t('objetsBarre.fermer')} onclick={closeInfo}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
    <img src={$look(info.id)} alt="" width="48" height="48" />
    <b id="objet-info-t">{OBJETS[info.id as ObjetId].nom}</b>
    <p>{OBJETS[info.id as ObjetId].effet}</p>
    <button class="btn block" bind:this={infoBtn} onclick={useIt}>{t('objetsBarre.utiliser')}</button>
  </div>
{/if}
{#if sheet && place}
  <Pimenter {obj} {place} onclose={(l) => { sheet = false; if (l.length) { void absorb(l[0], pimBtn, pimBtn, $look(l[0])); onspice?.(l) } }} />
{/if}

<style>
  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.5); z-index: 40; }
  .info { position: fixed; left: 16px; right: 16px; bottom: calc(24px + env(safe-area-inset-bottom)); z-index: 41; max-width: 420px; margin: 0 auto; background: var(--surface); border-radius: 18px; padding: 18px 18px 16px; display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; }
  .info img { image-rendering: pixelated; }
  .info b { font: 700 18px var(--font-title); }
  .info p { margin: 0 0 6px; font-size: 14px; line-height: 1.45; color: var(--text-2); }
  .info .x { position: absolute; top: 6px; right: 6px; width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; color: var(--text); cursor: pointer; }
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
