<script lang="ts">
  // Icône origami de la boutique (assets/icones, scripts/origami/gen.mjs), ou nuancier pour un thème.
  import type { Objet } from '../../engine/boutique'
  const URLS = import.meta.glob('../../assets/icones/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
  let { objet, size = 48 }: { objet: Pick<Objet, 'icone' | 'nuancier'>; size?: number } = $props()
  let src = $derived(objet.icone ? URLS[`../../assets/icones/${objet.icone}.svg`] : undefined)
</script>

{#if objet.nuancier}
  <span class="sw" style:width="{size}px" style:height="{size}px" aria-hidden="true">{#each objet.nuancier as c}<span style:background={c}></span>{/each}</span>
{:else}
  <span class="ic" style:width="{size}px" style:height="{size}px">{#if src}<img {src} alt="" width={size} height={size} />{/if}</span>
{/if}

<style>
  .ic { display: inline-flex; flex: none; }
  .ic img { display: block; }
  .sw { display: inline-flex; flex: none; border-radius: 10px; overflow: hidden; border: 1px solid var(--line); }
  .sw span { flex: 1; }
</style>
