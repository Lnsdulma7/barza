<script lang="ts">
  // Illustrations pixel de la Boutique (étal du marché, tarabă) et du Vestiaire (armoire peinte, dulap), maquettes du
  // lot 20 VALIDÉES le 2026-12-12 : accueil (en bas, côte à côte) et Profil.
  let { kind }: { kind: 'boutique' | 'vestiaire' } = $props()
  const ICON = Object.fromEntries(Object.entries(import.meta.glob('../../assets/icones/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>)
    .map(([k, v]) => [k.replace(/^.*\/|\.svg$/g, ''), v]))
  const r = (x: number, y: number, w: number, h: number, c: string) => ({ x, y, w, h, c })
  const RED = '#C4402F', CREAM = '#F6EEE4', DARK = '#24160f', OCRE = '#E9B872', WOOD = '#6e452c', WOOD2 = '#8a5a3a', POST = '#5b3a26'
  function taraba() {
    const o = [r(5, 8, 2, 26, POST), r(41, 8, 2, 26, POST)]
    for (let i = 0; i < 10; i++) {
      const c = i % 2 ? CREAM : RED
      o.push(r(3 + i * 4.2, 4, 4.3, 6, c), r(3 + i * 4.2, 10, 4.3, 1.6, c), r(4 + i * 4.2, 11.6, 2.3, 1.2, c))
    }
    o.push(r(2, 3, 44, 1.2, DARK), r(4, 24, 40, 3, WOOD2), r(4, 27, 40, 7, WOOD), r(4, 24, 40, 0.8, OCRE))
    for (let i = 0; i < 4; i++) o.push(r(9 + i * 9, 29, 5, 0.8, OCRE))
    return o
  }
  function dulap() {
    const o = [r(12, 2, 24, 33, DARK), r(13, 3, 22, 31, WOOD), r(15, 6, 18, 25, '#2a1c14'), r(15, 8, 18, 1, WOOD2),
      r(3, 5, 10, 28, WOOD2), r(35, 5, 10, 28, WOOD2), r(3, 5, 10, 0.8, DARK), r(35, 5, 10, 0.8, DARK), r(13, 1, 22, 1.4, OCRE)]
    for (const [x, y] of [[8, 12], [8, 22], [40, 12], [40, 22]]) o.push(r(x - 1, y, 3, 1, RED), r(x, y - 1, 1, 3, RED), r(x, y, 1, 1, OCRE))
    return o
  }
  let rects = $derived(kind === 'boutique' ? taraba() : dulap())
  let imgs = $derived(kind === 'boutique'
    ? [{ k: 'raisin', x: 7, y: 14, w: 10, h: 10 }, { k: 'cozonac', x: 19, y: 15, w: 10, h: 9 }, { k: 'leu', x: 31, y: 14, w: 10, h: 10 }]
    : [{ k: 'ie', x: 15, y: 9, w: 10, h: 11 }, { k: 'tenue', x: 23.5, y: 9, w: 10, h: 11 }, { k: 'chapeau', x: 18, y: 22, w: 12, h: 9 }])
</script>

<svg viewBox="0 0 48 36" shape-rendering="crispEdges" aria-hidden="true">
  {#each rects as q}<rect x={q.x} y={q.y} width={q.w} height={q.h} fill={q.c} />{/each}
  {#each imgs as i}<image href={ICON[i.k]} x={i.x} y={i.y} width={i.w} height={i.h} />{/each}
</svg>

<style>
  svg { width: 100%; height: auto; display: block; image-rendering: pixelated; }
</style>
