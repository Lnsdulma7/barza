<script lang="ts">
  // R4 · Fiche carte : traduction, note MD, exemples, historique, suspendre / réinitialiser.
  import { liveQuery } from 'dexie'
  import { itemHistory, itemStatus, nextDue, STATUS_LABELS } from '../../engine/cards-list'
  import { isCardItem, type CardItem } from '../../engine/packs'
  import { formatInterval, isDue } from '../../engine/srs'
  import { themeLabel } from '../../engine/quiz'
  import { loadItemDetail } from '../../db/cards-data'
  import { resetItem, setSuspended } from '../../db/reviews'
  import { canSpeak, speakRo } from '../speech'

  let { itemId }: { itemId: string } = $props()

  const detail = $derived(liveQuery(() => loadItemDetail(itemId)))

  let confirmReset = $state(false)
  let showAll = $state(false)

  let view = $derived.by(() => {
    const d = $detail
    if (!d) return null
    const found = d.pack?.items.find((it) => it.id === itemId)
    const item = found && isCardItem(found) ? (found as CardItem) : undefined
    if (!item) return { item: undefined } as const
    const now = new Date()
    const history = itemHistory(d.cards, d.log)
    const next = nextDue(d.cards)
    const suspended = d.cards.length > 0 && d.cards.every((c) => c.suspended)
    return {
      item,
      cards: d.cards,
      pack: d.pack!.pack,
      status: d.cards.length ? itemStatus(d.cards, now) : undefined,
      history,
      twoWays: history.some((h) => h.kind === 'review' && h.direction === 'fr-ro') || d.cards.some((c) => c.direction === 'fr-ro'),
      hasFrRo: d.cards.some((c) => c.direction === 'fr-ro'),
      suspended,
      next: suspended ? 'suspendue' : !next ? 'pas encore vue' : isDue({ due: next } as never, now) ? "aujourd'hui" : `dans ${formatInterval(now, next)}`,
    } as const
  })

  const GENRES = { m: 'masculin', f: 'féminin', n: 'neutre' } as const
  function describe(item: CardItem, packTitle: string): string {
    const parts: string[] = []
    if (item.type === 'vocab') {
      let pos: string = item.pos
      if (item.gender) pos += ' ' + GENRES[item.gender]
      if (item.forms && !item.forms.sg && !item.forms.sgDef && item.forms.plDef) pos += ' pluriel'
      parts.push(pos)
    } else {
      parts.push(item.register && item.register !== 'courant' ? `expression (${item.register})` : 'expression')
    }
    parts.push(item.level)
    const themes = item.tags.filter((t) => t.startsWith('theme:')).map((t) => themeLabel(t.slice(6)).toLowerCase())
    if (themes.length) parts.push(themes.join(', '))
    parts.push(`pack ${packTitle}`)
    return parts.join(' · ')
  }

  const fmtDate = (d: Date) => {
    const sameYear = d.getFullYear() === new Date().getFullYear()
    return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }) })
  }

  async function toggleSuspend() {
    if (!view?.item) return
    await setSuspended(view.cards.map((c) => c.id), !view.suspended)
  }
  async function doReset() {
    confirmReset = false
    await resetItem(itemId)
  }
</script>

<section>
  <div class="head">
    <a href="#/reviser/cartes" aria-label="Retour à Mes cartes" class="back">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
    </a>
    <h1>Fiche carte</h1>
  </div>
  <div class="frise" aria-hidden="true"></div>

  {#if view && !view.item}
    <div class="card center"><p class="m0">Cette carte n'existe plus dans les packs installés.</p></div>
  {:else if view?.item}
    {@const item = view.item}
    <div class="word">
      {#if canSpeak()}
        <button class="listen" aria-label="Écouter" onclick={() => speakRo(item.ro)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>
        </button>
      {/if}
      <div class="wt">
        <span lang="ro" class="ro">{item.ro}</span>
        <span class="fr">{item.fr}</span>
      </div>
      {#if view.status}<span class="pill st-{view.status}">{STATUS_LABELS[view.status]}</span>{/if}
    </div>
    <span class="meta">{describe(item, view.pack.title)}</span>
    {#if item.type === 'phrase' && item.literal}
      <span class="meta">Mot à mot : « {item.literal} »</span>
    {/if}

    {#if item.type === 'vocab' && item.alt?.length}
      <div class="card altbox">
        <span class="bold small13">On dit aussi</span>
        {#each item.alt as a}
          <span class="note"><b lang="ro">{a.ro}</b>{#if a.note} : {a.note}{/if}</span>
        {/each}
      </div>
    {/if}

    {#if item.md}
      <div class="card mdbox">
        <span class="mdhead"><span class="md">MD</span><span class="bold">Usage moldave</span></span>
        <span class="note">{item.md.note}</span>
        {#if item.review?.status === 'natif-requis'}
          <span class="muted small12">À faire confirmer par un locuteur natif.</span>
        {/if}
      </div>
    {:else if item.review?.status === 'doute'}
      <div class="card mdbox">
        <span class="bold small13">Formulation à vérifier</span>
        {#if item.review.note}<span class="note">{item.review.note}</span>{/if}
      </div>
    {/if}

    {#each item.examples as ex}
      <div class="ex">
        <span lang="ro" class="ex-ro">{ex.ro}</span>
        <span class="muted small13">{ex.fr}</span>
      </div>
    {/each}

    <div class="card hist">
      <div class="hist-head">
        <span class="kicker">Historique</span>
        <span class="muted small12">prochaine : {view.next}</span>
      </div>
      {#if view.history.length === 0}
        <span class="muted small13">Pas encore révisée.</span>
      {/if}
      {#each showAll ? view.history : view.history.slice(0, 8) as h}
        <div class="hrow">
          <span class="muted">{fmtDate(h.at)}</span>
          {#if h.kind === 'reset'}
            <span class="bold ocre">Réinitialisée</span>
          {:else}
            <span>
              {#if view.twoWays}<span class="dir">{h.direction === 'ro-fr' ? 'RO → FR' : 'FR → RO'}</span>{/if}
              {#if h.first}<span class="muted">1re fois · </span>{/if}
              <span class="bold" class:accent={h.rating === 1}>{h.label}</span>
            </span>
          {/if}
        </div>
      {/each}
      {#if !showAll && view.history.length > 8}
        <button class="more" onclick={() => (showAll = true)}>Tout afficher ({view.history.length})</button>
      {/if}
    </div>

    {#if view.cards.length}
      <div class="actions">
        <button class="btn secondary" onclick={toggleSuspend}>{view.suspended ? 'Réactiver' : 'Suspendre'}</button>
        <button class="btn secondary" onclick={() => (confirmReset = true)}>Réinitialiser</button>
      </div>
      <p class="muted small12 m0">
        {view.suspended
          ? 'Suspendue : hors des révisions, progression et historique gardés.'
          : 'Suspendre met la carte en pause sans rien perdre. Réinitialiser la fait repartir de zéro.'}
      </p>
    {/if}
  {/if}
</section>

{#if confirmReset && view?.item}
  <div class="scrim" role="presentation" onclick={() => (confirmReset = false)}></div>
  <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="reset-title">
    <div class="handle" aria-hidden="true"></div>
    <h1 id="reset-title">Réinitialiser « <span lang="ro">{view.item.ro}</span> » ?</h1>
    <p class="muted">
      La carte redevient nouvelle : sa progression repart de zéro.
      {#if view.hasFrRo}Le sens FR → RO est retiré et se redébloquera plus tard.{/if}
      L'historique reste visible.
    </p>
    <!-- svelte-ignore a11y_autofocus -->
    <button class="btn secondary block" autofocus onclick={() => (confirmReset = false)}>Annuler</button>
    <button class="btn block" onclick={doReset}>Réinitialiser</button>
  </div>
{/if}

<style>
  section { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }
  .head { display: flex; align-items: center; gap: 4px; margin-left: -8px; }
  .head h1 { margin: 0; font-size: 24px; font-weight: 700; }
  .back { width: 44px; height: 44px; display: grid; place-items: center; }
  .m0 { margin: 0; }
  .center { text-align: center; }
  .bold { font-weight: 700; }
  .ocre { color: var(--ocre); }
  .accent { color: var(--accent); }
  .small12 { font-size: 12px; }
  .small13 { font-size: 13px; }
  .word { display: flex; align-items: center; gap: 14px; margin-top: 4px; }
  .listen { flex: none; width: 52px; height: 52px; border-radius: 999px; background: var(--surface-2); border: 1px solid var(--line); display: grid; place-items: center; cursor: pointer; }
  .wt { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .ro { font-family: var(--font-title); font-size: 26px; font-weight: 700; line-height: 1.15; }
  .fr { font-size: 16px; color: var(--ocre); font-weight: 600; }
  .meta { font-size: 12px; color: var(--text-2); }
  .mdbox { border-color: var(--ocre); padding: 12px 14px; display: flex; flex-direction: column; gap: 6px; }
  .mdhead { display: flex; gap: 8px; align-items: center; font-size: 13px; }
  .md { font-size: 11px; font-weight: 700; color: var(--ocre); border: 1px solid var(--ocre); border-radius: 4px; padding: 0 4px; line-height: 16px; }
  .note { font-size: 13px; line-height: 1.45; }
  .altbox { padding: 12px 14px; display: flex; flex-direction: column; gap: 6px; }
  .ex { display: flex; flex-direction: column; gap: 4px; }
  .ex-ro { font-size: 15px; font-weight: 600; line-height: 1.4; }
  .hist { padding: 12px 14px; display: flex; flex-direction: column; gap: 2px; }
  .hist-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 4px; }
  .kicker { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
  .hrow { display: flex; justify-content: space-between; gap: 8px; font-size: 13px; padding: 3px 0; }
  .dir { font-size: 10px; font-weight: 700; color: var(--text-2); border: 1px solid var(--line); border-radius: 4px; padding: 0 4px; margin-right: 6px; }
  .more { background: none; border: 0; color: var(--ocre); font-size: 13px; font-weight: 600; padding: 8px 0 0; text-align: left; cursor: pointer; min-height: 36px; }
  .actions { display: flex; gap: 8px; }
  .actions .btn { flex: 1; min-height: 44px; font-size: 14px; border-radius: 8px; }
  .pill { flex: none; font-size: 11px; font-weight: 700; border: 1px solid var(--line); border-radius: 999px; padding: 2px 8px; white-space: nowrap; }
  .st-a-revoir, .st-point-faible { color: var(--accent); }
  /* Couleurs distinctes (2026-12-10) : en cours bleu lin, nouvelle turquoise, fond teinté. */
  .st-en-cours { color: var(--en-cours); border-color: color-mix(in srgb, var(--en-cours) 45%, transparent); background: color-mix(in srgb, var(--en-cours) 12%, transparent); }
  .st-maitrisee { color: var(--ocre); }
  .st-nouvelle { color: var(--nouvelle); border-color: color-mix(in srgb, var(--nouvelle) 45%, transparent); background: color-mix(in srgb, var(--nouvelle) 12%, transparent); }
  .st-suspendue { color: var(--text-2); }
  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 20; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 21; max-width: 560px; margin: 0 auto; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0; padding: 10px 20px calc(28px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 14px; }
  .sheet h1 { margin: 0; font-size: 24px; font-weight: 700; }
  .sheet p { margin: 0; font-size: 15px; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; }
</style>
