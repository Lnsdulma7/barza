<script lang="ts">
  // Aiguillage des pages d'abonnement. Si le parcours n'est pas accessible, seule la page « Abonnement » est montrée.
  // En aperçu (vente fermée), toutes les étapes se parcourent sans paiement.
  import { PLUS_PARCOURS_ACCESSIBLE } from '../../engine/offre'
  import Abonnement from './Abonnement.svelte'
  import Rappel from './Rappel.svelte'
  import Comparaison from './Comparaison.svelte'
  import Choix from './Choix.svelte'
  import Bienvenue from './Bienvenue.svelte'

  let { etape }: { /** Ce qui suit « plus » dans l'adresse : '', 'rappel', 'compare', 'choisir' ou 'bienvenue'. */ etape: string } = $props()
</script>

{#if !PLUS_PARCOURS_ACCESSIBLE || etape === ''}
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
