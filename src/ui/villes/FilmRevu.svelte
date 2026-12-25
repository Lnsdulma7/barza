<script lang="ts">
  // « Revoir l'histoire » : #/accueil/film/<étape>, ou #/accueil/film/<étape>/fin pour les retrouvailles. Seulement un film déjà vu.
  import { STAGES } from '../../db/journey-data'
  import { RETROUVAILLES } from '../../engine/films-ville'
  import { go } from '../router.svelte'
  import { journeyLive } from '../voyage/store'
  import FilmVille from './FilmVille.svelte'

  let { chemin }: { chemin: string } = $props()
  const j = journeyLive()
  let etape = $derived(chemin.split('/')[0])
  let fin = $derived(chemin.endsWith('/fin'))
  let film = $derived($j?.filmsVus.find((f) => f.etape === etape && (f.numero === RETROUVAILLES) === fin))
  let ville = $derived(STAGES.find((s) => s.id === etape)?.name ?? '')
  const retour = () => go('accueil', STAGES.some((s) => s.id === etape) ? `etape/${etape}` : 'voyage')
  $effect(() => { if ($j && !film) retour() })
</script>

{#if film}<FilmVille numero={film.numero} {ville} onfin={retour} onechec={retour} />{/if}
