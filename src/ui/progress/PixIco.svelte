<script lang="ts" module>
  export type Name = 'stats' | 'err' | 'med' | 'rec' | 'faible' | 'cartes' | 'cal' | 'livre' | 'etoile' | 'info' | 'coche'
</script>

<script lang="ts">
  // Petites icônes pixel 8×8 (lot 20, étendues par l'audit UX/UI) : tout ce qui est un objet ou une idée est en pixel ;
  // le trait reste pour les commandes neutres (fermer, retour, haut-parleur).
  let { name, size = 28 }: { name: Name; size?: number } = $props()
  const MAPS = {
    stats: '........|......o.|......o.|...r..o.|...r..o.|.w.r..o.|.w.r..o.|kkkkkkkk',
    err: '........|.kkkkkk.|.kwwwwk.|.kwrrwk.|.kwwwwk.|.kwrrwk.|.kwwwwk.|.kkkkkk.',
    med: '.r....r.|..r..r..|...rr...|..oooo..|.oowwoo.|.owoowo.|.oowwoo.|..oooo..',
    rec: '........|.oooooo.|oowooooo|.oooooo.|..oooo..|...oo...|..bbbb..|.dddddd.',
    faible: '...oo...|...oo...|..okko..|..okko..|.ookkoo.|.oooooo.|oookkooo|oooooooo',
    cartes: '..kkkkkk|..koooko|kkkkkkko|kwwwwwko|kwrrwwko|kwwwwwkk|kwwrrwk.|kkkkkkk.',
    cal: '.r....r.|kkkkkkkk|krrrrrrk|kwwwwwwk|kwowwowk|kwwwwwwk|kwowwwwk|kkkkkkkk',
    livre: '........|.ww..ww.|wwwwwwww|wwwkwwww|wwwkwwww|wwwkwwww|bbbbbbbb|........',
    etoile: '...oo...|...oo...|oooooooo|.oooooo.|..oooo..|..oooo..|.oo..oo.|.o....o.',
    info: '..oooo..|.oowwoo.|oooooooo|oowwwooo|ooowwooo|ooowwooo|.owwwwo.|..oooo..',
    coche: '........|.......j|......jj|j....jj.|jj..jj..|.jjjj...|..jj....|........',
  }
  const PAL: Record<string, string> = { k: '#24160f', r: '#EF6A5C', o: '#E9B872', w: '#F6EEE4', b: '#8a5a3a', d: '#5b3a26', j: '#8fc489' }
  let rects = $derived(MAPS[name].split('|').flatMap((row, y) => [...row].flatMap((c, x) => (PAL[c] ? [{ x, y, c: PAL[c] }] : []))))
</script>

<svg width={size} height={size} viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">
  {#each rects as q}<rect x={q.x} y={q.y} width="1.04" height="1.04" fill={q.c} />{/each}
</svg>
