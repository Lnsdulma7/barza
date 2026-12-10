<script lang="ts">
  // Pièce de 1 leu en pixel art (lot 12, gen-icones.py du dossier boutique).
  import leu from '../../assets/icones/leu.svg?raw'
  let { size = 18, label = '' }: { size?: number; label?: string } = $props()
  let svg = $derived(leu.replace('<svg ', `<svg width="${size}" height="${size}" `).replace(/role="img" aria-label="[^"]*"/, label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'))
</script>

<span class="leu" style:width="{size}px" style:height="{size}px">{@html svg}</span>

<style>
  .leu { display: inline-flex; flex: none; }
  .leu :global(svg) { display: block; }
</style>
