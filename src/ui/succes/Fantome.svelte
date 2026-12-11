<script lang="ts">
  // Le fantôme (v0.15) : Barza en gris bleuté, à moitié transparent, sans accessoire.
  import Cigogne from '../Cigogne.svelte'
  let { taille = 56 }: { taille?: number } = $props()
</script>

<span class="ghost" style:width="{taille}px" aria-hidden="true"><Cigogne humeur="contente" {taille} accessoire={null} /></span>

<style>
  .ghost { display: inline-flex; flex: none; opacity: .6; filter: grayscale(1) brightness(1.9) sepia(.3) hue-rotate(170deg); }
  .ghost :global(svg *) { animation: none !important; }
</style>
