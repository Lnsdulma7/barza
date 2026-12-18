<script lang="ts">
  // Scène de Vulpița (v0.45, choix de Léo le 2026-12-18) : clairière très verte, vigne, étal du marché, ruisseau, lanternes, lucioles.
  // En tête de la page du Jeu du jour et en fond des pages « regagner un cœur » de Vulpița. Suit l'heure (jour, soir, nuit).
  // `ferme` : jeu du jour fait, Vulpița est rentrée au terrier (vigne vendangée, lanternes éteintes, panier et étal bâchés).
  import { momentAt } from '../../engine/moment'

  let { ferme = false, moment, ratio = 1.3 }: { ferme?: boolean; moment?: 'jour' | 'soir' | 'nuit'; ratio?: number } = $props()
  const loaders = import.meta.glob<string>('./scenes/*.svg', { query: '?raw', import: 'default' })
  const m = (() => { const x = moment ?? momentAt(); return x === 'aube' ? 'jour' : x })()
  let svg = $state('')
  $effect(() => {
    const key = ferme ? 'ferme' : m
    void loaders[`./scenes/${key}.svg`]?.().then((s) => { svg = s.replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%" ') })
  })
</script>

<div class="vscene" style="aspect-ratio: {ratio}" aria-hidden="true">{@html svg}</div>

<style>
  .vscene { width: 100%; line-height: 0; overflow: hidden; border-radius: 18px; background: #bfe3c6; }
  :global(.reduce-motion) .vscene :global(*) { animation: none !important; }
</style>
