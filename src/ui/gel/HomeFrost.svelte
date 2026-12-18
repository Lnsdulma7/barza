<script lang="ts">
  // Givre de bord de l'accueil (v0.41, redessiné en origami en v0.43) : entre le gel (page d'arrivée) et le dégel (100 XP), l'accueil
  // garde un liseré de givre fixe sur les bords, fait des mêmes facettes de papier et des mêmes fougères que la page Gel.
  // Aucune animation, jamais sur les textes ni sur la barre du bas (le calque s'arrête au-dessus d'elle).
  import { onMount } from 'svelte'
  import { bordSvg } from './glace'
  import './glace.css'

  let el = $state<HTMLElement>()
  let svg = $state('')
  onMount(() => {
    if (!el) return
    const r = el.getBoundingClientRect()
    svg = bordSvg(Math.max(1, Math.round(r.width)), Math.max(1, Math.round(r.height)))
  })
</script>

<div class="glace set bord" bind:this={el} aria-hidden="true">{@html svg}</div>

<style>
  .bord { position: fixed; left: 0; right: 0; top: 0; bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom)); z-index: 5; pointer-events: none; }
</style>
