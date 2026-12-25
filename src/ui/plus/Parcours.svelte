<script lang="ts">
  // Aiguillage des pages d'abonnement. Tant que la vente est fermée (PLUS_OUVERT), seule la page « Abonnement » est montrée :
  // le reste du parcours est prêt mais caché, comme les autres offres Plus.
  import { PLUS_OUVERT } from '../../engine/offre'
  import Abonnement from './Abonnement.svelte'
  import Rappel from './Rappel.svelte'
  import Comparaison from './Comparaison.svelte'
  import Choix from './Choix.svelte'
  import Bienvenue from './Bienvenue.svelte'

  let { etape }: { /** Ce qui suit « plus » dans l'adresse : '', 'rappel', 'compare', 'choisir' ou 'bienvenue'. */ etape: string } = $props()
</script>

{#if !PLUS_OUVERT || etape === ''}
  <Abonnement />
{:else if etape === 'rappel'}
  <Rappel />
{:else if etape === 'compare'}
  <Comparaison />
{:else if etape === 'choisir'}
  <Choix />
{:else if etape === 'bienvenue'}
  <Bienvenue />
{:else}
  <Abonnement />
{/if}
