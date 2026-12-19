<script lang="ts" module>
  export type Name = 'stats' | 'err' | 'med' | 'rec' | 'faible' | 'cartes' | 'cal' | 'livre' | 'etoile'
</script>

<script lang="ts">
  // Pictogrammes de l'interface en origami à facettes (v0.52.0) : ils remplacent les anciennes icônes pixel 8×8.
  // Le nom du composant est resté (PixIco) pour ne pas toucher tous les écrans ; dessins : scripts/origami/src/troupe2.js (SHOP, ui*).
  const FILE: Record<Name, string> = { stats: 'uistats', err: 'uierreurs', med: 'uimedaille', rec: 'uirecords', faible: 'uifaible', cartes: 'uicartes', cal: 'uical', livre: 'uilivre', etoile: 'uietoile' }
  const URLS = import.meta.glob('../../assets/icones/ui*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
  let { name, size = 28 }: { name: Name; size?: number } = $props()
  let src = $derived(URLS[`../../assets/icones/${FILE[name]}.svg`])
</script>

<img {src} alt="" width={size} height={size} style="display:block" />
