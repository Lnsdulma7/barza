<script lang="ts">
  // Texte découpé lettre par lettre pour les animations de l'accueil (ui/accueil/anim.ts).
  // Les lecteurs d'écran lisent le texte entier (copie cachée à l'œil), pas les lettres.
  let { t }: { t: string } = $props()
</script>

<span class="vh">{t}</span><span class="lts" aria-hidden="true">{#each [...t] as ch}<span class="lt">{ch === ' ' ? '\u00a0' : ch}</span>{/each}</span>

<style>
  .lt { display: inline-block; will-change: transform; }
  .vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
</style>
