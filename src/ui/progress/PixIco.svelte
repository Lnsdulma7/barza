<script lang="ts">
  // Petites icônes pixel 8×8 des tuiles du Profil (lot 20) : statistiques, erreurs, succès, records.
  let { name, size = 28 }: { name: 'stats' | 'err' | 'med' | 'rec'; size?: number } = $props()
  const MAPS = {
    stats: '........|......o.|......o.|...r..o.|...r..o.|.w.r..o.|.w.r..o.|kkkkkkkk',
    err: '........|.kkkkkk.|.kwwwwk.|.kwrrwk.|.kwwwwk.|.kwrrwk.|.kwwwwk.|.kkkkkk.',
    med: '.r....r.|..r..r..|...rr...|..oooo..|.oowwoo.|.owoowo.|.oowwoo.|..oooo..',
    rec: '........|.oooooo.|oowooooo|.oooooo.|..oooo..|...oo...|..bbbb..|.dddddd.',
  }
  const PAL: Record<string, string> = { k: '#24160f', r: '#EF6A5C', o: '#E9B872', w: '#F6EEE4', b: '#8a5a3a', d: '#5b3a26' }
  let rects = $derived(MAPS[name].split('|').flatMap((row, y) => [...row].flatMap((c, x) => (PAL[c] ? [{ x, y, c: PAL[c] }] : []))))
</script>

<svg width={size} height={size} viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">
  {#each rects as q}<rect x={q.x} y={q.y} width="1.04" height="1.04" fill={q.c} />{/each}
</svg>
