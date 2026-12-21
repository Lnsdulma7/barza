<script lang="ts">
  // C1 · Tous les verbes : recherche, filtres par groupe, temps maîtrisés. Maquette validée le 2026-12-09.
  import { t } from '../../i18n'
  import { liveQuery } from 'dexie'
  import { loadConjContext } from '../../db/conj-data'
  import { groupLabel, masteredTenses, searchVerbs, tensesOf } from '../../engine/conj'
  import type { VerbItem } from '../../engine/content-types'
  import { go } from '../router.svelte'
  import './conj.css'

  const ctx = liveQuery(() => loadConjContext())
  let q = $state('')
  type Filter = 'tous' | 'a' | 'ea' | 'e' | 'i' | 'î' | 'ez-esc' | 'irreg'
  let filter = $state<Filter>('tous')
  const FILTERS: { id: Filter; label: string }[] = [
    { id: 'tous', label: t('conj.verbes.tous') }, { id: 'a', label: '-a' }, { id: 'ea', label: '-ea' }, { id: 'e', label: '-e' },
    { id: 'i', label: '-i' }, { id: 'î', label: '-î' }, { id: 'ez-esc', label: '-ez / -esc' }, { id: 'irreg', label: t('conj.verbes.irreguliers') },
  ]
  function keep(v: VerbItem): boolean {
    if (filter === 'tous') return true
    if (filter === 'irreg') return !!v.boss
    if (filter === 'ez-esc') return v.tags.some((tag) => /^gram:sous-groupe-/.test(tag))
    return v.group === filter
  }
  let list = $derived($ctx ? searchVerbs($ctx.verbs, q).filter(keep) : [])
</script>

<section>
  <div class="cj-back">
    <button class="cj-icon" aria-label={t('conj.retour')} onclick={() => go('apprendre', 'conjugaisons')}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
    </button>
    <div><span class="cj-sub">{t('conj.verbes.sous')}</span><h1>{t('conj.verbes.titre')}</h1></div>
  </div>

  <label class="search">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
    <span class="sr">{t('conj.verbes.rechercher')}</span>
    <input bind:value={q} placeholder={t('conj.verbes.placeholder')} autocomplete="off" spellcheck="false" />
  </label>
  <div class="cj-chips filters" role="group" aria-label={t('conj.verbes.filtrer')}>
    {#each FILTERS as f}
      <button class="cj-chip" aria-pressed={filter === f.id} onclick={() => (filter = f.id)}>{f.label}</button>
    {/each}
  </div>

  {#if $ctx}
    <div class="cj-card">
      {#each list as v, i (v.id)}
        {#if i}<div class="cj-sep"></div>{/if}
        {@const n = masteredTenses(v, $ctx.skills)}
        {@const total = tensesOf(v).length}
        <a class="cj-row" href="#/apprendre/conjugaisons/verbe/{encodeURIComponent(v.id)}">
          <span class="grow">
            <span class="name"><span lang="ro" class="inf">{v.inf}</span>{#if v.boss}<span class="cj-badge ocre">{t('conj.verbes.boss')}</span>{/if}</span>
            <span class="muted small">{v.fr} · {groupLabel(v)}</span>
          </span>
          <span class="cj-dots" role="img" aria-label={t('conj.verbes.maitrises', { n, total })}>
            {#each Array(total) as _, k}<span class:on={k < n}></span>{/each}
          </span>
        </a>
      {:else}
        <p class="muted none">{t('conj.verbes.aucun')}</p>
      {/each}
    </div>
    <p class="muted note">{t('conj.verbes.legende', { n: $ctx.verbs.length })}</p>
  {/if}
</section>

<style>
  .search { display: flex; align-items: center; gap: 10px; background: var(--surface); border: 0; border-radius: 10px; padding: 0 12px; min-height: 48px; margin-bottom: 10px; }
  .search input { flex: 1; background: none; border: 0; color: var(--text); font-size: 16px; min-height: 44px; outline: none; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  .filters { margin-bottom: 12px; }
  .grow { flex: 1; display: flex; flex-direction: column; min-width: 0; padding: 4px 0; }
  .name { display: flex; gap: 6px; align-items: center; }
  .inf { font-size: 15px; font-weight: 700; }
  .small { font-size: 12px; }
  .none { padding: 14px; margin: 0; }
  .note { font-size: 12px; margin-top: 10px; }
</style>
