<script lang="ts">
  // Barza assis qui salue d'une aile : une bande de 18 images (scripts/compte-images.py). Animations réduites : première image.
  import bande from '../../assets/compte/salut.webp'
  import vue from '../../assets/compte/salut.json'
  const DUREE_IMAGE = 1000 / 24
</script>

<i
  class="salut"
  aria-hidden="true"
  style:aspect-ratio="{vue.largeur} / {vue.hauteur}"
  style:background-image="url({bande})"
  style:background-size="{vue.images * 100}% 100%"
  style:animation="salut {vue.images * DUREE_IMAGE}ms steps({vue.images}, jump-none) infinite"
></i>

<style>
  .salut { display: block; align-self: center; width: min(62vw, 34vh, 260px); background-repeat: no-repeat; background-position: 0 0; }
  @keyframes -global-salut { to { background-position: 100% 0; } }
</style>
