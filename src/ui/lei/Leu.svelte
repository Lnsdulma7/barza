<script lang="ts">
  // Pièce de 1 leu en origami (scripts/origami/gen.mjs).
  import leu from '../../assets/icones/leu.svg?raw'
  let { size = 18, label = '' }: { size?: number; label?: string } = $props()
  let svg = $derived(leu.replace('<svg ', `<svg width="${size}" height="${size}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} `))
</script>

<span class="leu" style:width="{size}px" style:height="{size}px">{@html svg}</span>

<style>
  .leu { display: inline-flex; flex: none; }
  .leu :global(svg) { display: block; }
</style>
