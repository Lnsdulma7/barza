<script lang="ts">
  // R3 · Mes cartes : toutes les cartes, recherche (RO ou FR, sans diacritiques) et filtres.
  import { liveQuery } from 'dexie'
  import { tick } from 'svelte'
  import { buildRows, filterRows, isSeen, SEEN_LABEL, STATUS_LABELS, STATUS_ORDER, type CardStatus } from '../../engine/cards-list'
  import { themeLabel, themeSlugs } from '../../engine/quiz'
  import { loadCardsContext } from '../../db/cards-data'
  import { cardFilters as f, listView } from '../cards-filter.svelte'
  import PickSheet, { type PickOption } from '../PickSheet.svelte'

  const ctx = liveQuery(() => loadCardsContext())
  const LEVELS = ['B1', 'B1+', 'B2', 'B2+', 'C1'] as const

  let rows = $derived($ctx ? buildRows($ctx.packs, $ctx.cards, new Date()) : null)
  let found = $derived(rows ? filterRows(rows, f) : [])
  let options = $derived.by(() => {
    if (!rows || !$ctx) return null
    const levels = LEVELS.filter((l) => rows!.some((r) => r.item.level === l))
    const count = (s: CardStatus) => rows!.filter((r) => r.status === s).length
    return {
      levels,
      themes: themeSlugs(rows.map((r) => r.item)),
      packs: $ctx.packs.map((p) => ({ id: p.pack.id, title: p.pack.title })),
      statuses: STATUS_ORDER.map((s) => ({ s, n: count(s) })),
      seen: rows.filter(isSeen).length,
    }
  })
  // Filtres en feuilles « Broderie » (2026-12-10) au lieu des listes déroulantes natives.
  type FilterKey = 'level' | 'theme' | 'pack' | 'status'
  const FILTERS: FilterKey[] = ['level', 'theme', 'pack', 'status']
  const PLACEHOLDER: Record<FilterKey, string> = { level: 'Niveau', theme: 'Thème', pack: 'Pack', status: 'État' }
  const SHEET_TITLE: Record<FilterKey, string> = { level: 'Niveau', theme: 'Thème', pack: 'Pack', status: 'État des cartes' }
  let open = $state<FilterKey | null>(null)
  function choices(k: FilterKey): PickOption[] {
    if (!options) return []
    switch (k) {
      case 'level': return [{ value: '', label: 'Tous les niveaux' }, ...options.levels.map((l) => ({ value: l, label: l }))]
      case 'theme': return [{ value: '', label: 'Tous les thèmes' }, ...options.themes.map((t) => ({ value: t, label: themeLabel(t) }))]
      case 'pack': return [{ value: '', label: 'Tous les packs' }, ...options.packs.map((p) => ({ value: p.id, label: p.title }))]
      case 'status': return [{ value: '', label: 'Tous les états' }, { value: 'vus', label: SEEN_LABEL, count: options.seen }, ...options.statuses.map(({ s, n }) => ({ value: s, label: STATUS_LABELS[s], count: n }))]
    }
  }
  function current(k: FilterKey): string {
    return choices(k).find((o) => o.value === f[k])?.label ?? PLACEHOLDER[k]
  }
  let filtered = $derived(!!(f.query || f.level || f.theme || f.pack || f.status))

  // Revenir d'une fiche : on retrouve la position dans la liste.
  let restored = false
  $effect(() => {
    if (rows && !restored) {
      restored = true
      const y = listView.scrollY
      tick().then(() => window.scrollTo(0, y))
    }
  })
  function remember() {
    listView.scrollY = window.scrollY
  }
  function clear() {
    Object.assign(f, { query: '', level: '', theme: '', pack: '', status: '' })
  }

  const plural = (n: number, w: string) => `${n} ${w}${n > 1 ? 's' : ''}`
</script>

<section>
  <div class="head">
    <a href={listView.from === 'profil' ? '#/profil' : '#/reviser'} aria-label="Retour" class="back">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
    </a>
    <div>
      <h1>Mes cartes</h1>
      {#if rows}
        <span class="muted small12">{filtered ? `${found.length} sur ${plural(rows.length, 'mot')}` : plural(rows.length, 'mot')}</span>
      {/if}
    </div>
  </div>
  <div class="frise" aria-hidden="true"></div>

  <label class="search">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
    <input type="search" bind:value={f.query} placeholder="Chercher en roumain ou en français" aria-label="Chercher une carte"
      autocomplete="off" autocapitalize="off" spellcheck="false" />
  </label>

  {#if options}
    <div class="chips">
      {#snippet chip(label: string, on: boolean)}
        <span>{label}</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
        {#if on}<span class="sr">(filtre actif)</span>{/if}
      {/snippet}
      {#each FILTERS as k}
        {@const on = !!f[k]}
        <!-- Ouvert depuis « mots vus » du Profil : le filtre « Déjà vus » passe en tête, visible sans défiler. -->
        <button class="chip" class:on class:lead={k === 'status' && f.status === 'vus'} aria-haspopup="dialog" onclick={() => (open = k)}>
          {@render chip(on ? current(k) : PLACEHOLDER[k], on)}
        </button>
      {/each}
    </div>
  {/if}

  {#if rows && rows.length === 0}
    <div class="card center"><p class="m0">Aucune carte pour l'instant.</p></div>
  {:else if rows && found.length === 0}
    <div class="card center empty">
      <p class="m0">Aucune carte ne correspond.</p>
      <button class="btn secondary" onclick={clear}>Effacer la recherche et les filtres</button>
    </div>
  {:else if rows}
    <div class="card list">
      {#each found.slice(0, listView.shown) as r, i (r.item.id)}
        {#if i > 0}<div class="sep"></div>{/if}
        <a class="row" href="#/reviser/carte/{encodeURIComponent(r.item.id)}" onclick={remember}>
          <span class="txt">
            <span class="ro-line">
              <span lang="ro" class="ro">{r.item.ro}</span>
              {#if r.item.md}<span class="md">MD</span>{/if}
            </span>
            <span class="fr">{r.item.fr}</span>
          </span>
          <span class="pill st-{r.status}">{STATUS_LABELS[r.status]}</span>
        </a>
      {/each}
    </div>
    {#if found.length > listView.shown}
      <button class="btn secondary" onclick={() => (listView.shown += 100)}>
        Afficher plus ({found.length - listView.shown} restantes)
      </button>
    {/if}
  {/if}
</section>

{#if open}
  {@const k = open}
  <PickSheet title={SHEET_TITLE[k]} options={choices(k)} value={f[k]} onpick={(v) => (f[k] = v as never)} onclose={() => (open = null)} />
{/if}

<style>
  section { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }
  .head { display: flex; align-items: center; gap: 4px; margin-left: -8px; }
  .head h1 { margin: 0; font-size: 24px; font-weight: 700; }
  .back { width: 44px; height: 44px; display: grid; place-items: center; }
  .small12 { font-size: 12px; }
  .m0 { margin: 0; }
  .center { text-align: center; }
  .empty { display: grid; gap: 12px; }
  .search { display: flex; align-items: center; gap: 10px; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-s); padding: 0 12px; min-height: 48px; }
  .search input { flex: 1; min-width: 0; background: none; border: 0; color: var(--text); font: inherit; font-size: 16px; outline: none; }
  .search:focus-within { outline: 3px solid var(--ocre); outline-offset: 2px; }
  .chip.lead { order: -1; }
  .chips { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; margin: 0 -16px; padding: 0 16px; }
  .chip { position: relative; display: inline-flex; align-items: center; gap: 4px; min-height: 40px; padding: 0 12px; border-radius: 999px; font-size: 13px; font-weight: 600; background: var(--surface-2); color: var(--text); border: 1px solid var(--line); white-space: nowrap; flex: none; }
  .chip.on { background: var(--ocre); color: #1c140c; border-color: var(--ocre); }
  .chip { cursor: pointer; font-family: inherit; }
  .chip:focus-visible { outline: 3px solid var(--ocre); outline-offset: 2px; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  .list { padding: 0; }
  .row { display: flex; align-items: center; gap: 10px; padding: 12px 14px; min-height: 56px; color: var(--text); text-decoration: none; }
  .txt { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .ro-line { display: flex; gap: 6px; align-items: center; }
  .ro { font-size: 16px; font-weight: 600; }
  .fr { font-size: 13px; color: var(--text-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .md { font-size: 11px; font-weight: 700; color: var(--ocre); border: 1px solid var(--ocre); border-radius: 4px; padding: 0 4px; line-height: 16px; }
  .sep { height: 1px; background: var(--line); margin: 0 14px; }
  .pill { font-size: 11px; font-weight: 700; border: 1px solid var(--line); border-radius: 999px; padding: 2px 8px; white-space: nowrap; }
  .st-a-revoir, .st-point-faible { color: var(--accent); }
  /* Couleurs distinctes (2026-12-10) : en cours bleu lin, nouvelle turquoise, fond teinté. */
  .st-en-cours { color: var(--en-cours); border-color: color-mix(in srgb, var(--en-cours) 45%, transparent); background: color-mix(in srgb, var(--en-cours) 12%, transparent); }
  .st-maitrisee { color: var(--ocre); }
  .st-nouvelle { color: var(--nouvelle); border-color: color-mix(in srgb, var(--nouvelle) 45%, transparent); background: color-mix(in srgb, var(--nouvelle) 12%, transparent); }
  .st-suspendue { color: var(--text-2); }
</style>
