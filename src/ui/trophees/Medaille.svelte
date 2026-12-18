<script lang="ts">
  // Une médaille frappée (forme T3) : voir medaille.ts.
  import type { Palier, TropheeDef } from '../../engine/trophees'
  import { medaille } from './medaille'
  let { def, palier, taille = 86 }: { def: TropheeDef; palier: Palier; taille?: number } = $props()
</script>

<span class="med">{@html medaille(def, palier, taille)}</span>

<style>
  .med { display: inline-block; line-height: 0; }
  .med :global(svg) { overflow: visible; display: block; }
  @keyframes tr-sheen { 0%, 62% { transform: translateX(-120px); } 100% { transform: translateX(140px); } }
  .med :global(.tr-sheen) { animation: tr-sheen 3.8s ease-in-out infinite; }
  @media (prefers-reduced-motion: reduce) { .med :global(.tr-sheen) { animation: none; opacity: 0; } }
  :global(.reduce-motion) .med :global(.tr-sheen) { animation: none; opacity: 0; }
</style>
