<script lang="ts">
  // Une ligne d'une liste d'Apprendre : icône au trait (ou image), titre, sous-titre, flèche. Lien ou bouton.
  import type { Snippet } from 'svelte'
  import Icone, { type Nom } from '../IconeTrait.svelte'

  let { icone, titre, sous = '', href, onclick, ro = false, gauche, droite }: {
    icone?: Nom; titre: string; sous?: string; href?: string; onclick?: () => void; ro?: boolean; gauche?: Snippet; droite?: Snippet
  } = $props()
</script>

{#snippet corps()}
  {#if gauche}{@render gauche()}{:else if icone}<Icone nom={icone} />{/if}
  <span class="grow"><span class="t">{titre}</span>{#if sous}<span class="s" class:ro>{sous}</span>{/if}</span>
  {#if droite}{@render droite()}{/if}
  <svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
{/snippet}

{#if href}
  <a class="ligne" {href}>{@render corps()}</a>
{:else}
  <button class="ligne" {onclick}>{@render corps()}</button>
{/if}

<style>
  .ligne { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 64px; padding: 10px 14px; background: none; border: 0; font: inherit; color: var(--text); text-align: left; text-decoration: none; cursor: pointer; }
  .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .t { font-size: 16px; font-weight: 700; line-height: 1.3; }
  .s { font-size: 14px; line-height: 1.4; color: var(--text-2); overflow: hidden; text-overflow: ellipsis; }
  .s.ro { color: var(--ocre); font-weight: 600; white-space: nowrap; }
  .chev { flex: none; color: var(--text-2); }
</style>
