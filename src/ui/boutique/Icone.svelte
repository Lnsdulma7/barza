<script lang="ts">
  // Icône pixel 16×16 de la boutique (assets/icones), ou nuancier pour un thème.
  import type { Objet } from '../../engine/boutique'
  const RAW = import.meta.glob('../../assets/icones/*.svg', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>
  let { objet, size = 48 }: { objet: Pick<Objet, 'icone' | 'nuancier'>; size?: number } = $props()
  let svg = $derived.by(() => {
    const raw = objet.icone ? RAW[`../../assets/icones/${objet.icone}.svg`] : undefined
    if (!raw) return ''
    return raw.replace(/(<svg[^>]*?) width="\d+" height="\d+"/, '$1').replace('<svg ', `<svg width="${size}" height="${size}" `).replace(/role="img" aria-label="[^"]*"/, 'aria-hidden="true"')
  })
</script>

{#if objet.nuancier}
  <span class="sw" style:width="{size}px" style:height="{size}px" aria-hidden="true">{#each objet.nuancier as c}<span style:background={c}></span>{/each}</span>
{:else}
  <span class="ic" style:width="{size}px" style:height="{size}px">{@html svg}</span>
{/if}

<style>
  .ic { display: inline-flex; flex: none; }
  .ic :global(svg) { display: block; }
  .sw { display: inline-flex; flex: none; border-radius: 10px; overflow: hidden; border: 1px solid var(--line); }
  .sw span { flex: 1; }
</style>
