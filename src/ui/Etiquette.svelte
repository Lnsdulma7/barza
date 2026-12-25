<script lang="ts">
  // Petite étiquette violette (« IA » sur la tuile Parler de l'accueil, « Plus » partout où l'abonnement apparaît) :
  // un seul dessin pour les deux, demande de Léo du 2026-12-25.
  import type { Snippet } from 'svelte'
  let { taille, children }: { taille?: string; children: Snippet } = $props()
</script>

<span class="etiquette" style:font-size={taille}>{@render children()}</span>

<style>
  .etiquette {
    display: inline-block; padding: 2px 7px; border-radius: 6px; font-style: normal; font-weight: 800; line-height: 1.35;
    background: color-mix(in srgb, #7c4dcc 18%, transparent); color: color-mix(in srgb, #7c4dcc 65%, var(--text));
  }
</style>
