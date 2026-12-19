<script lang="ts">
  // Petites icônes en papier plié (facettes, lumière en haut à gauche) pour l'escalier et ses outils.
  export type PliName = 'cartes' | 'cartes2' | 'livre' | 'quiz' | 'boss' | 'faible' | 'cal' | 'son' | 'tableau' | 'eclair'
  let { name, size = 26 }: { name: PliName; size?: number } = $props()
  const R = '#c4402f', r = '#9e2f22', O = '#e09a35', o = '#b9741c', G = '#58a043', g = '#3f7a2c', B = '#5b8fc0', b = '#3d6d9a', P = '#8a55d6'
  const PATHS: Record<PliName, [string, string][]> = {
    cartes: [['M7 9l13-3 3 15-13 3z', o], ['M5 11h14v16H5z', O], ['M5 11h14L5 27z', '#f2c27a']],
    cartes2: [['M6 6h14v20H6z', B], ['M6 6h14L6 26z', '#8db8df'], ['M10 10h14v20H10z', b], ['M10 10h14L10 30z', B]],
    livre: [['M16 9L4 6v18l12 3z', R], ['M16 9l12-3v18l-12 3z', r], ['M4 6l12 3v18z', '#e0675a']],
    quiz: [['M4 6h24v16H14l-6 5v-5H4z', G], ['M4 6h24L4 22z', '#86c56f'], ['M14 22l-6 5v-5z', g]],
    boss: [['M16 3l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z', O], ['M16 3l4 9 9 1-13 3z', '#f2c27a'], ['M16 16l8 12-8-5-8 5z', o]],
    faible: [['M16 4l13 23H3z', O], ['M16 4l6 23H3z', '#f2c27a'], ['M14.6 12.4a1.4 1.4 0 0 1 2.8 0v6.2a1.4 1.4 0 0 1-2.8 0z', '#2a1d16'], ['M14.4 23.3a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0z', '#2a1d16']],
    cal: [['M4 8h24v19H4z', R], ['M4 8h24v6H4z', r], ['M6 15h20v10H6z', '#fff8ee'], ['M6 15h20L6 25z', '#fffdf8'], ['M9.2 20a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0z', R]],
    son: [['M5 12h5l7-6v20l-7-6H5z', B], ['M5 12h5l7-6v10z', '#8db8df'], ['M20 10.5l1.6-1.2a8 8 0 0 1 0 13.4L20 21.5a6 6 0 0 0 0-11z', b]],
    tableau: [['M4 5h24v22H4z', P], ['M4 5h24L4 27z', '#b48ce6'], ['M8 9h16v2H8zM8 14h16v2H8zM8 19h16v2H8z', '#fff']],
    eclair: [['M18 2L6 18h9l-2 12 13-17h-9z', O], ['M18 2L6 18h9z', '#f2c27a']],
  }
</script>

<svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
  {#each PATHS[name] as [d, fill]}<path {d} {fill} />{/each}
</svg>
