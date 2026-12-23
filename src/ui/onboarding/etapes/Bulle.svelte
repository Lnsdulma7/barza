<script lang="ts">
  // Barza et sa bulle : la question de l'écran est posée par la cigogne.
  import Cigogne from '../../Cigogne.svelte'
  import type { Humeur } from '../../Cigogne.svelte'

  let { texte, humeur = 'contente' }: { texte: string; humeur?: Humeur } = $props()
</script>

<div class="bulle-ligne">
  <Cigogne {humeur} taille={84} />
  <p class="bulle">{texte}</p>
</div>

<style>
  .bulle-ligne { display: flex; align-items: center; gap: 10px; margin: 12px 0; }
  .bulle { margin: 0; flex: 1; background: var(--surface); border: 1.5px solid var(--line); border-radius: 18px; padding: 11px 13px; font-size: 17px; font-weight: 700; line-height: 1.3; }
</style>
