<script lang="ts">
  // Trois lignes à pictogramme. Les tracés sont des constantes de l'écran, jamais du texte saisi.
  let { liste }: { liste: { couleur: string; trace: string; texte: string }[] } = $props()
</script>

<ul class="promesses">
  {#each liste as p (p.texte)}
    <li>
      <span class="ic" style:--k={p.couleur}>
        <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{@html p.trace}</svg>
      </span>
      <span>{p.texte}</span>
    </li>
  {/each}
</ul>
