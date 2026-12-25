<script lang="ts">
  // Barza animé : une bande d'images du même pas, jouée par `steps()`. Les animations réduites figent la première image.
  import type { Foulard } from '../../engine/social'
  import { bande, POSES, type Pose } from './images'

  let { pose, foulard = 'leo', decalage = 0 }: { pose: Pose; foulard?: Foulard; decalage?: number } = $props()

  /** Durée d'une image, en millisecondes : le vol bat plus vite que les poses au nid. */
  const CADENCE: Record<Pose, number> = { vol: 70, assis: 210, ravi: 210 }
  let p = $derived(POSES[pose])
  let duree = $derived(p.images * CADENCE[pose])
</script>

<i
  class="oiseau"
  aria-hidden="true"
  data-images={p.images}
  style:aspect-ratio="{p.largeur} / {p.hauteur}"
  style:background-image="url({bande(pose, foulard)})"
  style:background-size="{p.images * 100}% 100%"
  style:animation="oiseau {duree}ms steps({p.images}, jump-none) {-decalage * CADENCE[pose]}ms infinite"
></i>

<style>
  .oiseau { display: block; width: 100%; background-repeat: no-repeat; background-position: 0 0; }
  @keyframes -global-oiseau { to { background-position: 100% 0; } }
</style>
