<script lang="ts">
  // Givre de bord de l'accueil (v0.41) : entre le gel (page d'arrivée) et le dégel (100 XP), l'accueil garde un liseré de givre
  // fixe sur les bords. Aucune animation, jamais sur les textes ni sur la barre du bas (le canvas s'arrête au-dessus d'elle).
  import { onMount } from 'svelte'
  import { buildPane, paintEdgeFrost } from './ice'

  let cv = $state<HTMLCanvasElement>()
  onMount(() => {
    if (!cv) return
    const r = cv.getBoundingClientRect()
    const w = Math.max(1, Math.ceil(r.width / 2)), h = Math.max(1, Math.ceil(r.height / 2))
    cv.width = w; cv.height = h
    const ctx = cv.getContext('2d')
    if (!ctx) return
    paintEdgeFrost(ctx, ctx.createImageData(w, h), buildPane(w, h, 11))
  })
</script>

<canvas bind:this={cv} aria-hidden="true"></canvas>

<style>
  canvas { position: fixed; left: 0; right: 0; top: 0; bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom)); width: 100%; z-index: 5; pointer-events: none; image-rendering: pixelated; height: calc(100% - var(--tabbar-h) - env(safe-area-inset-bottom)); }
</style>
