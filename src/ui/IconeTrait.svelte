<script lang="ts">
  // Icônes au trait (pages Réviser et Apprendre) : même dessin que la tuile « À revoir » de l'accueil (trait 2.2 dans un carré rouge à 14 %).
  export type Nom = 'nouveaux' | 'quiz' | 'faibles' | 'tableau' | 'jeu' | 'liste'
  let { nom }: { nom: Nom } = $props()
  const D: Record<Nom, string> = {
    nouveaux: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M4 16V6a2 2 0 0 1 2-2h10M14 11.500v5M11.500 14h5"/>',
    quiz: '<circle cx="12" cy="12" r="8.500"/><path d="M9.400 9.700a2.700 2.700 0 1 1 3.800 2.500c-.8.400-1.200.8-1.200 1.500M12 16.600v.1"/>',
    tableau: '<rect x="4" y="4.500" width="16" height="15" rx="2.500"/><path d="M4 9.500h16M10.500 9.500v10M4 14.500h16"/>',
    jeu: '<path d="M13 3L5 13.500h6L10 21l9-11.500h-6z"/>',
    liste: '<path d="M9 6h11M9 12h11M9 18h11M4.500 6v.1M4.500 12v.1M4.500 18v.1"/>',
    faibles: '<path d="M7 7v10M17 7v10M3.500 9.500v5M20.500 9.500v5M7 12h10"/>',
  }
  // Une teinte par icône, pour les repérer d'un coup d'œil (demande de Léo, 2026-12-25).
  const COULEUR: Record<Nom, string> = {
    nouveaux: '#3b7dd8', quiz: '#8a55d6', faibles: '#e08a2c', tableau: '#3f9a3f', jeu: '#d4a017', liste: '#1f9aa5',
  }
</script>

<span class="ic" style="--ic: {COULEUR[nom]}" aria-hidden="true">
  <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">{@html D[nom]}</svg>
</span>

<style>
  .ic { width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; background: color-mix(in srgb, var(--ic) 16%, transparent); color: var(--ic); }
</style>
