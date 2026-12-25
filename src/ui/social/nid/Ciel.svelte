<script lang="ts">
  // Fin de journée derrière le nid : dégradé, soleil et deux nuages de papier.
  const NUAGE = [
    ['#fff', 'M8 70L22 44 50 40 68 14 106 8 128 30 158 30 180 48 194 70z'],
    ['#edf5f8', 'M22 44L50 40 62 70 8 70zM106 8L128 30 118 70 88 44z'],
    ['#dfebf1', 'M128 30L158 30 150 70 118 70zM68 14L88 44 62 70 50 40z'],
  ]
</script>

{#snippet nuage(classe: string)}
  <svg class="nuage {classe}" viewBox="0 0 200 80" aria-hidden="true">
    {#each NUAGE as [couleur, trace] (trace)}<path fill={couleur} d={trace} />{/each}
  </svg>
{/snippet}

<div class="soir" aria-hidden="true">
  <div class="astre"></div>
  {@render nuage('gauche')}
  {@render nuage('droite')}
</div>
