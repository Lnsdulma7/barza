<script lang="ts">
  // C5 · Préparer un entraînement (volet). Maquette validée le 2026-12-09.
  import { t } from '../../i18n'
  import { onMount } from 'svelte'
  import { loadConjContext, loadConjSettings, saveConjSettings, type ConjContext } from '../../db/conj-data'
  import { duePairs, filterVerbs, TENSES, VERB_SELECTIONS, type TenseId, type VerbSelection } from '../../engine/conj'
  import { go } from '../router.svelte'
  import { conjSession, MODES, type ConjMode } from './state.svelte'

  let { mode, onclose }: { mode: Exclude<ConjMode, 'boss'>; onclose: () => void } = $props()

  interface Prefs { selection: VerbSelection; chosen: string[]; tenses: TenseId[]; length: number }
  const LENGTHS: Record<typeof mode, number[]> = { tableau: [5, 10, 15], sprint: [], roulette: [10, 15, 20], choix: [5, 10, 15] }
  const UNIT: Record<typeof mode, string> = { tableau: t('conj.preparer.unites.tableau'), sprint: '', roulette: t('conj.preparer.unites.roulette'), choix: t('conj.preparer.unites.choix') }
  const defaults = (): Prefs => ({ selection: 'frequents', chosen: [], tenses: ['prezent', 'perfectCompus', 'imperfect'], length: LENGTHS[mode][1] ?? 10 })

  let ctx = $state<ConjContext | null>(null)
  let prefs = $state<Prefs>(defaults())
  let due = $derived(ctx ? duePairs([...ctx.skills.values()], new Date()) : [])

  onMount(async () => {
    const [c, p] = await Promise.all([loadConjContext(), loadConjSettings(mode, defaults())])
    ctx = c
    prefs = p
    if (prefs.selection === 'a-revoir' && (mode !== 'tableau' || !due.length)) prefs.selection = 'frequents'
  })

  let selections = $derived(VERB_SELECTIONS.filter((s) => s.id !== 'a-revoir' || (mode === 'tableau' && due.length)))
  let verbs = $derived(ctx && prefs.selection !== 'a-revoir' ? filterVerbs(ctx.verbs, prefs.selection, prefs.chosen) : [])
  let ready = $derived(
    prefs.selection === 'a-revoir' || (prefs.tenses.length > 0 && (mode === 'choix' || verbs.length > 0)),
  )

  function toggleTense(tn: TenseId) {
    prefs.tenses = prefs.tenses.includes(tn) ? prefs.tenses.filter((x) => x !== tn) : TENSES.map((x) => x.id).filter((x) => x === tn || prefs.tenses.includes(x))
  }
  function toggleVerb(id: string) {
    prefs.chosen = prefs.chosen.includes(id) ? prefs.chosen.filter((x) => x !== id) : [...prefs.chosen, id]
  }

  async function start() {
    if (!ready || !ctx) return
    await saveConjSettings(mode, $state.snapshot(prefs))
    const title = prefs.selection === 'a-revoir' ? t('conj.accueil.aRevoir') : MODES[mode].label
    conjSession.current = {
      mode, title,
      verbIds: verbs.map((v) => v.id),
      tenses: [...prefs.tenses],
      length: prefs.selection === 'a-revoir' ? Math.min(prefs.length, due.length) : prefs.length,
      pairs: prefs.selection === 'a-revoir' ? due.slice(0, prefs.length) : undefined,
    }
    go('apprendre', 'conjugaisons/session')
  }
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && onclose()} />
<div class="scrim" role="presentation" onclick={onclose}></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="prep-title">
  <div class="handle" aria-hidden="true"></div>
  <div class="title">
    <span class="cj-sub">{MODES[mode].label}{mode === 'sprint' ? t('conj.preparer.secondes') : ''}</span>
    <h1 id="prep-title">{t('conj.preparer.titre')}</h1>
  </div>

  {#if mode !== 'choix'}
    <div class="block">
      <span class="cj-label">{t('conj.preparer.verbes')}</span>
      <div class="cj-chips">
        {#each selections as s}
          <button class="cj-chip" aria-pressed={prefs.selection === s.id} onclick={() => (prefs.selection = s.id)}>
            {s.id === 'a-revoir' ? t('conj.preparer.aRevoir', { n: due.length }) : s.label}
          </button>
        {/each}
      </div>
      {#if prefs.selection === 'choisis' && ctx}
        <div class="verb-list" role="group" aria-label={t('conj.preparer.choisis')}>
          {#each ctx.verbs as v}
            <label class="check"><input type="checkbox" checked={prefs.chosen.includes(v.id)} onchange={() => toggleVerb(v.id)} /><span lang="ro">{v.inf}</span></label>
          {/each}
        </div>
      {/if}
    </div>
  {/if}

  {#if prefs.selection !== 'a-revoir' || mode !== 'tableau'}
    <div class="block">
      <span class="cj-label">{t('conj.temps.label')}</span>
      <div class="tenses">
        {#each TENSES as tn}
          <label class="check"><input type="checkbox" checked={prefs.tenses.includes(tn.id)} onchange={() => toggleTense(tn.id)} /><span>{tn.label}</span></label>
        {/each}
      </div>
    </div>
  {/if}

  {#if LENGTHS[mode].length}
    <div class="block">
      <span class="cj-label">{t('conj.preparer.longueur')}</span>
      <div class="seg" role="radiogroup" aria-label={t('conj.preparer.longueur')}>
        {#each LENGTHS[mode] as n, i}
          <button role="radio" aria-checked={prefs.length === n} onclick={() => (prefs.length = n)}>{i === 0 ? `${n} ${UNIT[mode]}` : n}</button>
        {/each}
      </div>
    </div>
  {/if}

  <button class="btn block cj-big braise" disabled={!ready} onclick={start}>{t('conj.preparer.commencer')}</button>
</div>

<style>
  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 20; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 21; max-width: 560px; margin: 0 auto; max-height: 92dvh; overflow-y: auto; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0; padding: 10px 20px calc(24px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 14px; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; }
  .title { display: flex; flex-direction: column; gap: 2px; }
  .title h1 { margin: 0; font-size: 24px; font-weight: 700; }
  .block { display: flex; flex-direction: column; gap: 8px; }
  .tenses { display: grid; grid-template-columns: 1fr 1fr; column-gap: 8px; }
  .check { display: flex; align-items: center; gap: 10px; min-height: 40px; font-size: 14px; cursor: pointer; }
  /* Case dessinée (audit UX/UI) au lieu de la case native du navigateur. */
  .check input { appearance: none; -webkit-appearance: none; width: 24px; height: 24px; margin: 0; flex: none; border-radius: 10px; background: var(--surface-2); box-shadow: inset 0 0 0 2px var(--line); cursor: pointer; display: grid; place-items: center; }
  .check input:checked { background: var(--accent-btn) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E") center / 16px no-repeat; box-shadow: none; }
  .check input:focus-visible { outline: 3px solid var(--ocre); outline-offset: 2px; }
  .verb-list { display: grid; grid-template-columns: 1fr 1fr; column-gap: 8px; max-height: 200px; overflow-y: auto; border: 0; border-radius: 10px; padding: 4px 10px; }
  .seg { display: flex; background: var(--surface-2); border-radius: 10px; padding: 4px; }
  .seg button { flex: 1; min-height: 40px; border: 0; border-radius: 10px; background: transparent; color: var(--text-2); font-size: 14px; font-weight: 600; cursor: pointer; }
  .seg button[aria-checked='true'] { background: var(--bg); color: var(--text); font-weight: 700; }
</style>
